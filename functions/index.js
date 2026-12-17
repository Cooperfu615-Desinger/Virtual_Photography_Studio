const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const {
  buildMagnificClassicRequest,
  generateMagnificModelImages,
  parseMagnificError,
  parseMagnificClassicResponse,
} = require('./src/magnificGeneration');
const {
  generateBytePlusImages,
} = require('./src/byteplusGeneration');
const { downloadRemoteImageAsDataUrl } = require('./src/imageDownloadProxy');
const { normalizeGenerationRequest } = require('./src/providerContract');

const magnificApiKey = defineSecret('MAGNIFIC_API_KEY');
const bytePlusArkApiKey = defineSecret('BYTEPLUS_ARK_API_KEY');
const comfyCloudApiKey = defineSecret('COMFY_CLOUD_API_KEY');
const { getApps, initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { submitComfyJob, readComfyJob, assertExpectedComfyUid } = require('./src/comfyCloud');
const { createQuotaReader } = require('./src/comfyQuota');
const readQuota = createQuotaReader();
const DEFAULT_ALLOWED_EMAILS = 'cooperfu.615@gmail.com,nailai7981.ai@gmail.com';
const MAGNIFIC_API_BASE_URL = 'https://api.magnific.com';

function getAllowedEmails() {
  return String(process.env.ALLOWED_FIREBASE_EMAILS || DEFAULT_ALLOWED_EMAILS)
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

function assertAllowedUser(request, serviceLabel = 'image generation proxy') {
  const email = request.auth?.token?.email;
  if (!email) {
    throw new HttpsError('unauthenticated', `請先登入 Firebase 後再使用 ${serviceLabel}`);
  }

  const allowedEmails = getAllowedEmails();
  if (!allowedEmails.includes(String(email).toLowerCase())) {
    throw new HttpsError('permission-denied', `此帳號沒有使用 ${serviceLabel} 的權限`);
  }
}

function normalizeCallableGenerationRequest(providerKey, data) {
  try {
    return normalizeGenerationRequest(providerKey, data || {});
  } catch (error) {
    throw new HttpsError('invalid-argument', error?.message || '生圖請求格式錯誤');
  }
}

function comfyStore(uid, collectionName = 'comfyCloudJobs') {
  if (!getApps().some((app) => app.name === '[DEFAULT]')) initializeApp();
  const db = getFirestore();
  const collection = db.collection(collectionName).doc(uid).collection('requests');
  return {
    claim: (id, record) => db.runTransaction(async (transaction) => {
      const ref = collection.doc(id);
      const snapshot = await transaction.get(ref);
      if (snapshot.exists) return { claimed: false };
      transaction.create(ref, record);
      return { claimed: true };
    }),
    get: async (id) => (await collection.doc(id).get()).data(),
    update: (id, record) => collection.doc(id).update(record),
    listRecent: async () => (await collection.orderBy('createdAt', 'desc').limit(50).get()).docs.map(doc => doc.data()),
  };
}

Object.assign(exports, require('./src/comfyVideoFunctions')({
  onCall, HttpsError, assertAllowedUser, apiKey: comfyCloudApiKey,
  storeFor: uid => comfyStore(uid, 'comfyCloudVideoJobs'),
}));

for (const [name, operation] of [['comfyCloudSubmit', submitComfyJob], ['comfyCloudStatus', readComfyJob]]) {
  exports[name] = onCall({
    region: 'us-central1', secrets: [comfyCloudApiKey], timeoutSeconds: 60,
    memory: '256MiB', maxInstances: 2,
  }, async (request) => {
    assertAllowedUser(request, 'Comfy Cloud');
    if (!comfyCloudApiKey.value()) throw new HttpsError('failed-precondition', 'Comfy Cloud API Key 尚未設定');
    try {
      assertExpectedComfyUid(request.data, request.auth.uid);
      return await operation({ apiKey: comfyCloudApiKey.value(), payload: request.data || {},
        requestId: request.data?.requestId, store: comfyStore(request.auth.uid) });
    } catch (error) {
      throw new HttpsError('failed-precondition', error.message || 'Comfy Cloud 請求失敗');
    }
  });
}

// New callable keeps seeded requests distinguishable from older deployed handlers.
exports.comfyCloudWorkspaceSubmit = onCall({ region: 'us-central1', secrets: [comfyCloudApiKey], timeoutSeconds: 60, memory: '256MiB', maxInstances: 2 }, async request => {
  assertAllowedUser(request, 'DLL_PIC Pro');
  try {
    assertExpectedComfyUid(request.data, request.auth.uid);
    if (!comfyCloudApiKey.value()) throw new Error('Comfy Cloud API Key 尚未設定');
    return await submitComfyJob({ apiKey: comfyCloudApiKey.value(), payload: request.data || {}, store: comfyStore(request.auth.uid),
      sourceStore: comfyStore(request.auth.uid, 'comfyCloudUpscaleJobs') });
  } catch (error) { throw new HttpsError('failed-precondition', error.message || '生成操作失敗'); }
});
exports.comfyCloudImageWorkspace = onCall({ region: 'us-central1', secrets: [comfyCloudApiKey], timeoutSeconds: 120, memory: '512MiB', maxInstances: 2 }, async request => {
  assertAllowedUser(request, 'DLL_PIC Pro');
  try {
    assertExpectedComfyUid(request.data, request.auth.uid);
    if (!comfyCloudApiKey.value()) throw new Error('Comfy Cloud API Key 尚未設定');
    return await require('./src/comfyImageWorkspace').imageWorkspaceOperation({ apiKey: comfyCloudApiKey.value(), payload: request.data || {},
      store: comfyStore(request.auth.uid, 'comfyCloudUpscaleJobs'), imageStore: comfyStore(request.auth.uid) });
  } catch (error) { throw new HttpsError('failed-precondition', error.message || '圖片操作失敗'); }
});

exports.comfyCloudQuota = onCall({
  region: 'us-central1', secrets: [comfyCloudApiKey], timeoutSeconds: 60,
  memory: '256MiB', maxInstances: 2,
}, async (request) => {
  assertAllowedUser(request, 'Comfy Cloud');
  if (request.data?.expectedUid !== undefined && request.data.expectedUid !== request.auth.uid) {
    throw new HttpsError('permission-denied', '登入帳號已變更，請重新操作');
  }
  // The UI may check managed-generation access without a provider or Firestore read.
  if (request.data?.action === 'access') return { canGenerate: true };
  if (!comfyCloudApiKey.value()) throw new HttpsError('failed-precondition', 'Comfy Cloud API Key 尚未設定');
  try {
    return await readQuota({ uid: request.auth.uid, apiKey: comfyCloudApiKey.value(),
      payload: request.data || {}, listRecords: () => comfyStore(request.auth.uid).listRecent() });
  } catch {
    throw new HttpsError('failed-precondition', 'Comfy Cloud 額度查詢失敗，請稍後重新整理');
  }
});

exports.magnificGenerateClassic = onCall({
  region: 'us-central1',
  secrets: [magnificApiKey],
  timeoutSeconds: 120,
  memory: '512MiB',
  maxInstances: 2,
}, async (request) => {
  assertAllowedUser(request, 'Magnific proxy');

  const payload = normalizeCallableGenerationRequest('magnific', {
    ...(request.data || {}),
    modelKey: 'classic',
  });
  const body = buildMagnificClassicRequest(payload);

  const apiKey = magnificApiKey.value();
  if (!apiKey) {
    throw new HttpsError('failed-precondition', 'Magnific API Key 尚未設定');
  }

  const response = await fetch(`${MAGNIFIC_API_BASE_URL}/v1/ai/text-to-image`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-magnific-api-key': apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const message = await parseMagnificError(response);
    logger.warn('Magnific Classic generation failed', {
      status: response.status,
      imageSize: body.image?.size,
      numImages: body.num_images,
    });
    throw new HttpsError('internal', message);
  }

  const responsePayload = await response.json();
  const result = parseMagnificClassicResponse(responsePayload);

  if (result.images.length === 0) {
    throw new HttpsError('internal', 'Magnific API 回應中未包含圖像資料');
  }

  logger.info('Magnific Classic generation succeeded', {
    imageSize: body.image?.size,
    numImages: result.images.length,
    mimeTypes: result.images.map((image) => image.mimeType),
    nsfwCount: result.images.filter((image) => image.hasNsfw).length,
  });

  return result;
});

exports.magnificGenerate = onCall({
  region: 'us-central1',
  secrets: [magnificApiKey],
  timeoutSeconds: 240,
  memory: '512MiB',
  maxInstances: 2,
}, async (request) => {
  assertAllowedUser(request, 'Magnific proxy');

  const payload = normalizeCallableGenerationRequest('magnific', request.data);

  const apiKey = magnificApiKey.value();
  if (!apiKey) {
    throw new HttpsError('failed-precondition', 'Magnific API Key 尚未設定');
  }

  try {
    const result = await generateMagnificModelImages({
      apiKey,
      payload,
    });

    if (result.images.length === 0) {
      throw new HttpsError('internal', 'Magnific API 回應中未包含圖像資料');
    }

    logger.info('Magnific generation succeeded', {
      modelKey: payload.modelKey || 'classic',
      numImages: result.images.length,
      mimeTypes: result.images.map((image) => image.mimeType),
      nsfwCount: result.images.filter((image) => image.hasNsfw).length,
      taskCount: result.meta?.taskIds?.length || 0,
    });

    return result;
  } catch (error) {
    if (error instanceof HttpsError) throw error;

    logger.warn('Magnific generation failed', {
      modelKey: payload.modelKey || 'classic',
      message: error?.message || String(error),
    });
    throw new HttpsError('internal', error?.message || 'Magnific 生成失敗');
  }
});

exports.bytePlusGenerate = onCall({
  region: 'us-central1',
  secrets: [bytePlusArkApiKey],
  timeoutSeconds: 240,
  memory: '512MiB',
  maxInstances: 2,
}, async (request) => {
  assertAllowedUser(request, 'BytePlus proxy');

  const payload = normalizeCallableGenerationRequest('byteplus', request.data);

  const apiKey = bytePlusArkApiKey.value();
  if (!apiKey) {
    throw new HttpsError('failed-precondition', 'BytePlus ARK API Key 尚未設定');
  }

  try {
    const result = await generateBytePlusImages({
      apiKey,
      payload,
    });

    if (result.images.length === 0) {
      throw new HttpsError('internal', 'BytePlus API 回應中未包含圖像資料');
    }

    logger.info('BytePlus generation succeeded', {
      modelKey: payload.modelKey || 'seedream5Pro',
      numImages: result.images.length,
      mimeTypes: result.images.map((image) => image.mimeType),
      models: result.meta?.models || [],
    });

    return result;
  } catch (error) {
    if (error instanceof HttpsError) throw error;

    logger.warn('BytePlus generation failed', {
      modelKey: payload.modelKey || 'seedream5Pro',
      message: error?.message || String(error),
    });
    throw new HttpsError('internal', error?.message || 'BytePlus 生成失敗');
  }
});

exports.magnificDownloadImage = onCall({
  region: 'us-central1',
  timeoutSeconds: 120,
  memory: '512MiB',
  maxInstances: 2,
}, async (request) => {
  assertAllowedUser(request, 'image download proxy');

  const imageUrl = String(request.data?.imageUrl || '').trim();
  if (!imageUrl) {
    throw new HttpsError('invalid-argument', '請提供要下載的圖片網址');
  }

  try {
    const result = await downloadRemoteImageAsDataUrl({ imageUrl });
    logger.info('Remote generated image downloaded', {
      mimeType: result.mimeType,
      bytes: result.bytes,
    });
    return result;
  } catch (error) {
    logger.warn('Remote generated image download failed', {
      message: error?.message || String(error),
    });
    throw new HttpsError('internal', error?.message || '圖片下載失敗');
  }
});

const openAIImageApiKey = defineSecret('OPENAI_API_KEY');
exports.openAIImageGenerate = onCall({ region: 'us-central1', secrets: [openAIImageApiKey], timeoutSeconds: 300, memory: '512MiB', maxInstances: 2 }, async request => {
  assertAllowedUser(request, 'OpenAI 圖片生成');
  const { buildOpenAIImageRequest, submitOpenAIImage, reportOpenAIImageFailure } = require('./src/openaiImageGeneration');
  const payload = request.data || {};
  if (payload.expectedUid !== request.auth.uid) throw new HttpsError('permission-denied', '登入帳號已變更');
  if (typeof payload.requestId !== 'string' || !/^[a-zA-Z0-9_-]{1,120}$/.test(payload.requestId)) throw new HttpsError('invalid-argument', '無效的請求識別碼');
  try { buildOpenAIImageRequest(payload); } catch (error) { throw new HttpsError('invalid-argument', error.message); }
  if (!openAIImageApiKey.value()) throw new HttpsError('failed-precondition', 'OpenAI API Key 尚未設定');
  const store = comfyStore(request.auth.uid, 'openAIImageJobs');
  try {
    return await submitOpenAIImage({ apiKey: openAIImageApiKey.value(), input: payload, requestId: payload.requestId, store });
  } catch (error) {
    if (error.duplicate) throw new HttpsError('already-exists', error.message);
    const failure = reportOpenAIImageFailure(error, (message, details) => logger.warn(message, details));
    throw new HttpsError(failure.functionCode, failure.message, failure.classification);
  }
});

const { direct } = require('./src/videoDirector');
exports.openAIVideoDirector = onCall({
  region: 'us-central1', secrets: [openAIImageApiKey], timeoutSeconds: 120, memory: '512MiB', maxInstances: 2,
}, request => {
  assertAllowedUser(request, 'AI 導演助手');
  let db;
  try {
    if (!getApps().some(app => app.name === '[DEFAULT]')) initializeApp();
    db = getFirestore();
  } catch {
    throw new HttpsError('unavailable', '導演助手初始化失敗', { status: 'initialization' });
  }
  return direct({ db, uid: request.auth.uid, key: openAIImageApiKey.value(), data: request.data, Fail: HttpsError });
});
