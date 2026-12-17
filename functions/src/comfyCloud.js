const { randomInt } = require('node:crypto');
const { getProviderModelContract, normalizeGenerationRequest } = require('./providerContract');
const { getComfyModel } = require('./comfyModels');
const { seedream55Settings } = require('../shared/seedream55.mjs');
const BASE = 'https://cloud.comfy.org/api/v2/jobs';

function validateRequestId(id) {
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(String(id || ''))) throw new Error('無效的任務識別碼');
  return id;
}

function assertExpectedComfyUid(payload, uid) {
  if (payload?.expectedUid !== undefined && payload.expectedUid !== uid) throw new Error('登入帳號已變更，請重新操作');
}

function generateComfySeed(seedLimit, previousSeed, randomIntImpl = randomInt) {
  if (!Number.isSafeInteger(previousSeed) || previousSeed < 0 || previousSeed >= seedLimit) return randomIntImpl(0, seedLimit);
  // Map the smaller random range around the excluded seed without retrying.
  const value = randomIntImpl(0, seedLimit - 1);
  return value >= previousSeed ? value + 1 : value;
}

function buildComfyWorkflow(payload, seed) {
  if (!['seedream55', 'minimaxH3Image', 'flux31Image'].includes(payload.modelKey) && payload.resolution && !['1k', '2k'].includes(payload.resolution)) throw new Error('不支援的 Comfy Cloud 解析度');
  const input = normalizeGenerationRequest('comfyCloud', payload);
  const model = getComfyModel(input.modelKey);
  if (input.modelKey === 'minimaxH3Image' && !payload.aspectRatio) input.aspectRatio = '1:1';
  const { model: limits } = getProviderModelContract('comfyCloud', input.modelKey);
  if (payload.aspectRatio && !limits.aspectRatios.includes(payload.aspectRatio)) throw new Error('不支援的 Comfy Cloud 比例');
  if (payload.resolution && !limits.resolutions.includes(payload.resolution)) throw new Error('不支援的 Comfy Cloud 解析度');
  const thinkingMode = input.modelKey === 'krea3' ? (payload.thinkingMode ?? 'fast') : undefined;
  if (input.modelKey === 'krea3' && !limits.thinkingModes.includes(thinkingMode)) throw new Error('不支援的 Krea 3 思考模式');
  if (input.modelKey !== 'krea3' && payload.thinkingMode !== undefined) throw new Error('此模型不支援 Krea 3 思考模式');
  const flux31Mode = input.modelKey === 'flux31Image' ? (payload.flux31Mode ?? 'quality') : undefined;
  if (input.modelKey === 'flux31Image' && !limits.generationModes.includes(flux31Mode)) throw new Error('不支援的 FLUX 3.1 生成模式');
  if (input.modelKey !== 'flux31Image' && payload.flux31Mode !== undefined) throw new Error('此模型不支援 FLUX 3.1 生成模式');
  seed ??= payload.seed ?? generateComfySeed(model.seedLimit, payload.previousSeed);
  if (!Number.isSafeInteger(seed) || seed < 0 || seed >= model.seedLimit) throw new Error('Seed 超出此模型的範圍');
  if (Number(payload.count ?? 1) !== 1) throw new Error('Comfy Cloud 每個任務固定一張，請以獨立任務序列生成多張');
  const [a, b] = input.aspectRatio === 'auto' ? [1, 1] : input.aspectRatio.split(':').map(Number);
  const multiple = model.pixelMultiple || 8;
  const unit = Math.max(1, Math.round(Math.sqrt((input.resolution === '2k' ? 4 : 1) * 1048576 / (a * b)) / multiple));
  const settings55 = input.modelKey === 'seedream55' ? seedream55Settings(input) : null;
  const [width, height] = settings55 ? [settings55.customWidth, settings55.customHeight] : model.nativeAspectRatio ? [null, null]
    : model.sizes?.[input.resolution]?.[input.aspectRatio] || [a * unit * multiple, b * unit * multiple];
  const workflow = structuredClone(model.template);
  // Apply the fixed LoRA trigger at submission; keep source prompts and saved drafts intact.
  const prompt = ['mossImageSftInt8Lora', 'mossImageSftInt8Lora1750'].includes(input.modelKey) && !/\bmoss_xvstyle\b/.test(input.prompt)
    ? `moss_xvstyle\n${input.prompt}` : input.prompt;
  workflow[model.textNode].inputs[model.textKey] = prompt;
  workflow[model.seedNode].inputs[model.seedKey] = seed;
  if (model.loraNode) workflow[model.loraNode].inputs.strength_model = input.loraStrength;
  if (settings55) {
    Object.assign(workflow['1'].inputs, { 'model.size_preset': 'Custom', 'model.width': width, 'model.height': height, 'model.background': settings55.background, 'model.watermark': settings55.watermark });
  } else if (model.nativeAspectRatio) {
    const inputs = workflow[model.textNode].inputs;
    inputs[model.nativeRootInputs ? 'aspect_ratio' : 'model.aspect_ratio'] = input.aspectRatio;
    inputs[model.nativeRootInputs ? 'resolution' : 'model.resolution'] = input.resolution.toUpperCase();
    if (input.modelKey === 'krea3') inputs['model.thinking_mode'] = thinkingMode;
    if (input.modelKey === 'flux31Image') inputs.mode = flux31Mode;
  } else if (model.latentNode) {
    workflow[model.latentNode].inputs.width = width;
    workflow[model.latentNode].inputs.height = height;
  } else if (input.modelKey === 'ideogram45') {
    workflow['1'].inputs['model.size'] = `(${input.resolution.toUpperCase()}) ${width}x${height} (${input.aspectRatio})`;
  } else {
    const inputs = workflow['3'].inputs;
    inputs['model.size_preset'] = input.aspectRatio === '4:5' ? 'Custom' : `(${input.resolution.toUpperCase()}) ${width}x${height} (${input.aspectRatio})`;
    // Inactive custom fields still have schema bounds (minimum 1024). Some
    // valid 1K presets have a shorter side, so only fill them for Custom.
    if (input.aspectRatio === '4:5') Object.assign(inputs, { 'model.width': width, 'model.height': height });
  }
  return { workflow, meta: { modelKey: input.modelKey, aspectRatio: input.aspectRatio, resolution: input.resolution, width, height, seed,
    ...(model.loraNode ? { loraStrength: input.loraStrength } : {}),
    ...(thinkingMode ? { thinkingMode } : {}), ...(flux31Mode ? { flux31Mode } : {}), ...(settings55 || {}) } };
}

function getJobUrl({ id }) {
  // Use a single opaque path segment for both new jobs and saved records.
  if (typeof id !== 'string' || !id.length || /[^A-Za-z0-9_-]/.test(id)) throw new Error('無效的 Comfy Cloud 任務識別碼');
  return `${BASE}/${id}`;
}

async function callComfy(apiKey, url = BASE, options = {}, fetchImpl = fetch) {
  const response = await fetchImpl(url, {
    ...options,
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', ...options.headers },
    signal: AbortSignal.timeout(45000), redirect: 'error',
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = String(body.error?.message || '').replaceAll(apiKey, '[redacted]').slice(0, 500);
    const error = new Error(`Comfy Cloud 請求失敗（HTTP ${response.status}）${detail ? `：${detail}` : ''}`);
    error.status = response.status;
    error.definitive = response.status >= 400 && response.status < 500 && ![408, 409].includes(response.status);
    throw error;
  }
  return body;
}

function parseComfyJob(job, meta) {
  if (!job?.id || !['queued', 'running', 'succeeded', 'canceling', 'canceled', 'failed', 'expired'].includes(job.status)) {
    throw new Error('Comfy Cloud 任務回應格式不符，請保留任務繼續查詢');
  }
  const outputNode = getComfyModel(meta.modelKey).outputNode;
  // Output.url is authenticated and must never be passed to a browser as src.
  // Cloud workers can leave MIME empty; retain final image assets for metadata lookup.
  const images = (job.outputs || []).filter((output) => output.type === 'image' && output.node_id === outputNode
    && (!output.content_type || output.content_type.startsWith('image/'))).map((output) => ({
    mimeType: output.content_type, assetId: output.id,
  }));
  return {
    jobId: job.id, status: job.status, queuePosition: job.queue_position ?? null,
    progress: job.progress ?? null, images,
    errors: job.error ? [String(job.error.message || job.error.code || 'Comfy Cloud 任務失敗')] : [],
    meta: { ...meta, provider: 'comfyCloud', jobId: job.id, expiresAt: job.expires_at ?? null },
  };
}

async function resolveComfyImages(job, meta, apiKey, fetchImpl) {
  const result = parseComfyJob(job, meta);
  result.errors = result.errors.map(message => message.replaceAll(apiKey, '[redacted]'));
  if (result.status !== 'succeeded') return { ...result, images: [] };
  if (!result.images.length) console.warn('Comfy Cloud output mismatch', JSON.stringify({
    jobId: job.id, modelKey: meta.modelKey,
    outputs: (job.outputs || []).slice(0, 10).map(({ node_id, type, content_type }) => ({ node_id, type, content_type })),
  }));
  result.images = await Promise.all(result.images.map(async (image) => {
    const id = validateRequestId(image.assetId);
    const asset = await callComfy(apiKey, `https://cloud.comfy.org/api/v2/assets/${id}`, { method: 'GET' }, fetchImpl);
    const url = new URL(asset.url);
    // Controlled final SaveImage nodes emit PNG. Live Cloud metadata can
    // omit MIME in both records; only infer it from the matching PNG asset path.
    const mimeType = asset.content_type || (/\.png$/i.test(asset.file_path || '') ? 'image/png' : null);
    if (asset.id !== id || !mimeType?.startsWith('image/') || url.protocol !== 'https:' || url.username || url.password
      || (url.origin === 'https://cloud.comfy.org' && url.pathname.startsWith('/api/v2/assets/'))) {
      console.warn('Comfy Cloud asset mismatch', JSON.stringify({ jobId: job.id, contentType: asset.content_type, urlOrigin: url.origin, urlPath: url.pathname, queryKeys: [...url.searchParams.keys()] }));
      throw new Error('Comfy Cloud 圖片下載網址格式不符，請保留任務繼續查詢');
    }
    return { ...image, src: url.href, mimeType, expiresAt: asset.url_expires_at ?? null };
  }));
  return result;
}

// The store claims a request transactionally before making a paid call. A lost
// response remains uncertain; neither a timeout nor a repeated callable reposts it.
async function submitComfyJob({ apiKey, payload, store, sourceStore, fetchImpl = fetch }) {
  const requestId = validateRequestId(payload.requestId);
  const { workflow, meta } = buildComfyWorkflow(payload);
  if (payload.faceSourceId !== undefined) {
    if (meta.modelKey !== 'seedream5Pro' || !sourceStore) throw new Error('此模型不支援臉部參考');
    if (await store.get(requestId)) return readComfyJob({ apiKey, requestId, store, fetchImpl });
    const source = await sourceStore.get(validateRequestId(payload.faceSourceId));
    if (source?.kind !== 'source' || !source.assetId) throw new Error('找不到此帳號的臉部參考圖');
    workflow['4'] = { class_type: 'LoadImage', inputs: { image: { __type: 'core/ASSET', info: { id: validateRequestId(source.assetId) } } } };
    const inputs = workflow['3'].inputs;
    inputs['model.images.image_1'] = ['4', 0];
    inputs['model.thinking'] = true;
    inputs.prompt = 'Use the face in the reference image for the subject’s identity. ' + inputs.prompt;
    meta.hasFaceReference = true;
  }
  if (payload.referenceSourceIds !== undefined) {
    if (!['seedream55', 'flux31Image'].includes(meta.modelKey) || !sourceStore || !Array.isArray(payload.referenceSourceIds) || payload.referenceSourceIds.length > 10) throw new Error('參考圖片設定不符');
    if (await store.get(requestId)) return readComfyJob({ apiKey, requestId, store, fetchImpl });
    for (const [index, id] of payload.referenceSourceIds.entries()) {
      const source = await sourceStore.get(validateRequestId(id));
      if (source?.kind !== 'source' || !source.assetId) throw new Error('找不到此帳號的參考圖片');
      const node = String(index + 10);
      workflow[node] = { class_type: 'LoadImage', inputs: { image: { __type: 'core/ASSET', info: { id: validateRequestId(source.assetId) } } } };
      const group = meta.modelKey === 'flux31Image' ? 'images' : 'model.images';
      workflow['1'].inputs[`${group}.image_${index + 1}`] = [node, 0];
    }
    meta.referenceCount = payload.referenceSourceIds.length;
  }
  const claim = await store.claim(requestId, { phase: 'submitting', meta, createdAt: Date.now() });
  if (!claim.claimed) return readComfyJob({ apiKey, requestId, store, fetchImpl });
  try {
    // Partner nodes need their credential forwarded to the worker separately
    // from HTTP authentication. Keep it out of workflows, records and responses.
    const body = { workflow };
    if (getComfyModel(meta.modelKey).partnerPricing) body.extra_data = { api_key_comfy_org: apiKey };
    const job = await callComfy(apiKey, BASE, {
      method: 'POST', headers: { 'Idempotency-Key': requestId }, body: JSON.stringify(body),
    }, fetchImpl);
    // Persist the ID before parsing output so malformed output cannot lose a job.
    if (!job?.id || typeof job.id !== 'string') throw new Error('Comfy Cloud 未回傳任務 ID');
    await store.update(requestId, { phase: 'submitted', jobId: job.id, self: getJobUrl(job) });
    return resolveComfyImages(job, meta, apiKey, fetchImpl);
  } catch (error) {
    await store.update(requestId, { phase: error.definitive ? 'rejected' : 'uncertain' });
    throw error;
  }
}

async function readComfyJob({ apiKey, requestId, store, fetchImpl = fetch }) {
  const record = await store.get(validateRequestId(requestId));
  if (!record) throw new Error('找不到此帳號的任務');
  if (!record.jobId) return {
    status: record.phase === 'rejected' ? 'rejected' : 'uncertain', images: [], errors: [], meta: record.meta,
  };
  let job;
  try {
    job = await callComfy(apiKey, getJobUrl({ id: record.jobId }), { method: 'GET' }, fetchImpl);
  } catch (error) {
    if (error.status === 410) return { status: 'expired', images: [], errors: ['Comfy Cloud 任務已到期，請至雲端確認保存的圖像'], meta: record.meta };
    throw error;
  }
  if (job.id !== record.jobId) throw new Error('Comfy Cloud 任務 ID 不一致');
  return resolveComfyImages(job, record.meta, apiKey, fetchImpl);
}

module.exports = { buildComfyWorkflow, parseComfyJob, submitComfyJob, readComfyJob, validateRequestId, generateComfySeed, assertExpectedComfyUid, callComfy, getJobUrl };
