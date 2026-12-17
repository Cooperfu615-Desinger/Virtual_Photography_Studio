import { seedream55Settings } from './seedream55.js';
import { imageCountOptions, isOpenAI26, openAI26Settings } from './openaiImage26.js';
import { DLL_PIC_MODEL_CONFIG, getDllPicLoraSettings, getDllPicModelConfig, getDllPicResolutionOption,
  getDllPicSelectableModelEntries, isDllPicAspectRatioSupported, XAI_QUALITY_REQUEST } from './dllPicProClient.js';
import { IMAGE_PROVIDER_CONTRACT, normalizeProviderGenerationRequest } from './providerContract.js';
import { promptContext, promptNotes } from './dllPromptReview.js';
import { REFERENCE_ROLES, seedreamPrompt } from './dllReferenceRoles.js';

export const compatibleModels = ratio => getDllPicSelectableModelEntries()
  .filter(([key]) => isDllPicAspectRatioSupported(key, ratio)).map(([, model]) => model.label);

function readDraft(input, forQueue = false) {
  const { modelKey, prompt = '', aspectRatio = '9:16', resolution = getDllPicResolutionOption(modelKey, '').value, count = 1, seed = '',
    sourceId = 'custom', sourceLabel = '自訂', workspace = '完整版', lockAspectRatio = false,
    kind = 'generate', parentId = null, sourceImage = null, scale = 2, quality = 'medium' } = input;
  if (!['generate', 'upscale'].includes(kind)) throw new Error('不支援的任務類型');
  if (kind === 'generate' && (typeof prompt !== 'string' || !prompt.trim())) throw new Error('請先選擇或輸入 Prompt');
  const counts = imageCountOptions(kind === 'generate' ? modelKey : null, input.outputFormat);
  if (!counts.includes(Number(count))) throw new Error(`每筆可生成 ${counts.join('、')} 張`);
  if (seed !== '' && (!Number.isSafeInteger(Number(seed)) || Number(seed) < 0)) throw new Error('Seed 需為非負整數');
  if (['comfySeedream55', 'comfyFlux31Image'].includes(modelKey) && (!Array.isArray(input.referenceImages ?? []) || (input.referenceImages ?? []).length > 10)) throw new Error('最多 10 張參考圖片');
  if (modelKey === 'comfyKrea3' && !['fast', 'high'].includes(input.thinkingMode ?? 'fast')) throw new Error('不支援的 Krea 3 思考模式');
  if (modelKey === 'comfyFlux31Image' && !['quality', 'fast'].includes(input.flux31Mode ?? 'quality')) throw new Error('不支援的 FLUX 3.1 生成模式');
  if (modelKey === 'openaiImage2' && !['low', 'medium', 'high'].includes(quality)) throw new Error('不支援的畫質');
  const draft = {
    ...(modelKey === 'comfySeedream55' ? { ...seedream55Settings({ ...input, resolution }), referenceImages: input.referenceImages || [] } : {}),
    modelKey, prompt, aspectRatio, resolution, count: Number(count), seed: modelKey === 'comfyFlux31Image' ? '' : seed,
    ...(kind === 'generate' && modelKey === 'comfySeedream5Pro' && input.faceReference ? { faceReference: input.faceReference } : {}),
    ...(modelKey === 'openaiImage2' ? { quality } : {}),
    ...(kind === 'generate' && isOpenAI26(modelKey) ? openAI26Settings(input) : {}),
    ...(modelKey === 'comfyKrea3' ? { thinkingMode: input.thinkingMode ?? 'fast' } : {}),
    ...(modelKey === 'comfyFlux31Image' ? { flux31Mode: input.flux31Mode ?? 'quality' } : {}),
    ...(kind === 'generate' ? getDllPicLoraSettings(modelKey, input.loraStrength) : {}),
    sourceId, sourceLabel, workspace, lockAspectRatio, kind, parentId, sourceImage, scale,
    ...(kind === 'upscale' && input.sourceKind === 'upload' ? { sourceKind: 'upload' } : {}) };
  if (kind === 'upscale') return draft;
  if (modelKey === 'comfyFlux31Image' && input.referenceImages?.length) draft.referenceImages = input.referenceImages;
  return prepareRequest(draft, input, forQueue);
}

function referenceMode(draft, roles) {
  const refs = draft.referenceImages || [];
  if (refs.some(src => typeof src !== 'string' || !src.trim())
    || (draft.imageMode === 'edit' && !draft.referenceImage?.trim())
    || (draft.faceReference && !draft.faceReference.trim())) throw new Error('請重新選擇有效的參考圖片');
  if (['comfySeedream55', 'comfyFlux31Image'].includes(draft.modelKey) && roles !== undefined) {
    if (!Array.isArray(roles) || roles.length !== refs.length
      || roles.some(role => typeof role !== 'string' || !Object.hasOwn(REFERENCE_ROLES, role))) throw new Error('請核對參考圖順序與用途');
    draft.referenceRoles = [...roles];
  }
  if (draft.imageMode === 'edit') return 'edit';
  if (refs.length) return 'ordered';
  return draft.faceReference ? 'face' : 'text';
}

function prepareRequest(draft, input, forQueue) {
  const { modelKey, aspectRatio, resolution, count, prompt } = draft;
  if (!Object.hasOwn(DLL_PIC_MODEL_CONFIG, modelKey)) throw new Error('找不到指定模型，請重新選擇。');
  const model = getDllPicModelConfig(modelKey);
  const { provider, generationModel } = model;
  if (!generationModel) throw new Error('此模型暫時無法生成，請切換模型。');
  const inputMode = referenceMode(draft, input.referenceRoles);
  const context = promptContext(input.promptContext);
  if (context.referencePerson && !(inputMode === 'edit' || inputMode === 'ordered')) {
    throw new Error('參考人物需要人物與服裝圖片。請使用 Seedream 5.5 或 FLUX 3.1 Image 加入參考圖，或以 GPT Image 2.6 編輯圖片。');
  }
  if (provider === 'comfyCloud' && draft.seed !== '') {
    // Current partner workflows and local graphs have different exclusive
    // upper bounds. Contract tests compare every seeded graph to the server.
    const limit = model.partnerPricing ? 2 ** 31 : 2 ** 48 - 1;
    if (Number(draft.seed) + count - 1 >= limit) throw new Error(`Seed 超出支援範圍，${count} 張時最大為 ${limit - count}。`);
  }
  const text = seedreamPrompt(prompt, draft.referenceRoles);
  const requestInfo = {
    provider, model: generationModel, inputMode, characters: text.trim().length,
    referenceCount: draft.referenceImages?.length || (inputMode === 'text' ? 0 : 1),
    ...(modelKey === 'xaiGrokImagineQuality' ? XAI_QUALITY_REQUEST : {}),
    ...(['mossImageSftInt8Lora', 'mossImageSftInt8Lora1750'].includes(model.comfyModel)
      && !/\bmoss_xvstyle\b/.test(prompt) ? { trigger: 'moss_xvstyle' } : {}),
  };
  // Match the local callable's trimmed UTF-16 units. Browser-direct Google and
  // xAI routes have no such proxy minimum. Do not infer any tokenizer limit.
  if (provider === 'openai' && (requestInfo.characters < 3 || requestInfo.characters > 30000)) {
    throw new Error('Prompt 長度需為 3 至 30000 字元');
  }
  if (Object.hasOwn(IMAGE_PROVIDER_CONTRACT.providers, provider)) {
    const key = model.comfyModel || model.byteplusModel || model.magnificModel;
    const checked = normalizeProviderGenerationRequest(provider, {
      modelKey: key, prompt: text, aspectRatio, resolution, count: provider === 'comfyCloud' ? count : 1,
      loraStrength: draft.loraStrength,
    });
    // Serializers also support restoring incomplete, cross-model settings.
    // Actual queue entry checks ratios separately, before any task is persisted.
    if (forQueue && checked.aspectRatio !== aspectRatio) throw new Error(`此模型不支援 ${aspectRatio} 比例。`);
    if (checked.resolution !== resolution) throw new Error('此模型不支援所選解析度。');
    if (checked.count !== (provider === 'comfyCloud' ? count : 1)) throw new Error('此模型不支援所選張數。');
  }
  return { ...draft, promptContext: context, requestInfo };
}

function checkedDraft(input) {
  const draft = readDraft(input, true);
  if (draft.kind === 'upscale') return draft;
  const { modelKey, aspectRatio, lockAspectRatio, sourceId, resolution, outputFormat } = draft;
  if (!isDllPicAspectRatioSupported(modelKey, aspectRatio)) throw new Error(`此模型不支援 ${aspectRatio} 比例。請核對相容模型。`);
  if (getDllPicResolutionOption(modelKey, resolution).value !== resolution) throw new Error('此模型不支援所選解析度。');
  if (lockAspectRatio) {
    if (['auto', 'custom'].includes(resolution) || outputFormat === 'gif') throw new Error('來源已固定比例，請選擇符合比例的靜態圖片。');
    const fixed = sourceId === 'chest-up-portrait' ? '4:5' : sourceId === 'full-body-character' ? '9:16' : '';
    if (fixed && fixed !== aspectRatio) throw new Error(`來源已固定 ${fixed} 比例，請重新帶入。`);
  }
  return draft;
}

export const generationSnapshot = input => structuredClone(readDraft(input));
// Detect reordered or replaced media without duplicating full PNG data in task summaries.
function fluxOrder(draft) {
  return JSON.stringify(draft.referenceImages.map((src, index) => {
    let hash = 2166136261;
    for (let i = 0; i < src.length; i++) hash = Math.imul(hash ^ src.charCodeAt(i), 16777619);
    return [hash, src.length, draft.referenceRoles?.[index] || ''];
  }));
}

export function snapshotForQueue(input) {
  const draft = structuredClone(checkedDraft(input));
  if (draft.modelKey === 'comfyFlux31Image' && draft.referenceImages?.length) draft.requestInfo.fluxOrder = fluxOrder(draft);
  return draft;
}

export function validateWaitingSnapshot(input) {
  const draft = checkedDraft(input);
  if (input.requestInfo?.fluxOrder && (!draft.referenceImages?.length || input.requestInfo.fluxOrder !== fluxOrder(draft))) {
    throw new Error('參考圖順序或用途已改變，請重新排入。');
  }
  // No silent reroute if the catalog has changed since this job was queued.
  // Older records have no requestInfo and still use the original adapter path.
  if (input.requestInfo && ['provider', 'model', 'quality', 'inputMode', 'referenceCount', 'characters']
    .some(key => input.requestInfo[key] !== draft.requestInfo?.[key])) throw new Error('排入時的設定已改變，請核對後再加入清單。');
}

export function reviewGeneration(input) {
  try {
    const draft = checkedDraft(input);
    return { error: '', notes: promptNotes(draft), info: draft.requestInfo };
  } catch (error) {
    const characters = typeof input.prompt === 'string' ? input.prompt.trim().length : 0;
    const notes = input.promptContext?.templateId
      ? promptNotes({ ...input, promptContext: promptContext(input.promptContext), requestInfo: {} }) : [];
    const detail = /字元/.test(error.message) ? `（原稿去除頭尾空白後為 ${characters} 個 UTF-16 字元）` : '';
    return { error: error.message + detail, notes, info: null };
  }
}
