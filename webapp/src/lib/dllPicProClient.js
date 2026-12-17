import { getProviderContract, normalizeProviderLoraStrength } from './providerContract.js';
import { seedreamPrompt } from './dllReferenceRoles.js';

// xAI's November 2026 migration keeps the old Quality slug at 2.0 low.
// Only new queue snapshots opt in to the explicit request fields.
export const XAI_QUALITY_REQUEST = Object.freeze({ model: 'grok-imagine-image-2.0', quality: 'low' });

const MAGNIFIC_CONTRACT = getProviderContract('magnific');
const BYTEPLUS_CONTRACT = getProviderContract('byteplus');
const COMFY_CONTRACT = getProviderContract('comfyCloud');

// Fixed variants keep each job, restored setting and quota sample immutable.
export const DLL_MOSS_MODEL_KEYS = Object.freeze({
  base: 'comfyMossImageSftInt8',
  lora: 'comfyMossImageSftInt8Lora',
  focused: 'comfyMossImageSftInt8Lora1750',
});
export const DLL_ASIAN_MIX_MODEL_KEYS = Object.freeze({
  base: 'comfyZImageTurbo', lora: 'comfyZImageTurboAsianMix', radiance: 'comfyZImageTurboRadiance',
});
export const DLL_KREA_V5_MODEL_KEYS = Object.freeze({
  base: 'comfyKrea2TurboNative', lora: 'comfyKrea2TurboNativeV5Lora',
});
export const DLL_QWEN_MODEL_KEYS = Object.freeze({
  base: 'comfyQwenImage21', lora: 'comfyQwenImage21Lora', omni: 'comfyQwenImage21OmniLora',
});

export const DLL_PIC_STORAGE_KEYS = {
  apiKey: 'dll_pic_pro_api_key',
  googleApiKey: 'dll_pic_pro_google_api_key',
  xaiApiKey: 'dll_pic_pro_xai_api_key',
  model: 'dll_pic_pro_model',
  resolution: 'dll_pic_pro_resolution',
  asianMixStrength: 'dll_pic_pro_asian_mix_strength',
  kreaV5Strength: 'dll_pic_pro_krea_v5_strength',
  radianceStrength: 'dll_pic_pro_z_radiance_strength',
  qwenLoraStrength: 'dll_pic_pro_qwen_v13b_strength',
  qwenOmniLoraStrength: 'dll_pic_pro_qwen_omni_strength',
};

export const DLL_PIC_MODEL_CONFIG = {
  openaiImage2: { label: 'OpenAI · GPT Image 2', provider: 'openai', generationModel: 'gpt-image-2', usesServerProxy: true, supportsResolution: true, defaultResolution: '1k', resolutionOptions: ['1k', '2k'], hidden: true, aspectRatios: ['1:1', '4:3', '3:4', '16:9', '9:16', '4:5'] },
  openaiImage26Flare: { label: 'OpenAI · GPT Image 2.6 Flare', provider: 'openai', generationModel: 'gpt-image-2.6-flare', usesServerProxy: true, supportsResolution: true, defaultResolution: '1k', resolutionOptions: ['1k', '2k', 'auto', 'custom'], aspectRatios: ['1:1', '4:3', '3:4', '16:9', '9:16', '4:5'] },
  openaiImage26Sunburst: { label: 'OpenAI · GPT Image 2.6 Sunburst', provider: 'openai', generationModel: 'gpt-image-2.6-sunburst', usesServerProxy: true, supportsResolution: true, defaultResolution: '1k', resolutionOptions: ['1k', '2k', 'auto', 'custom'], aspectRatios: ['1:1', '4:3', '3:4', '16:9', '9:16', '4:5'] },
  google: {
    label: 'Google Gemini',
    provider: 'google',
    generationModel: 'gemini-2.5-flash-image',
    analysisModel: 'gemini-2.5-flash',
    apiKeyStorageKey: DLL_PIC_STORAGE_KEYS.googleApiKey,
    legacyApiKeyStorageKey: DLL_PIC_STORAGE_KEYS.apiKey,
    apiKeyPlaceholder: '貼上 Google Gemini API Key',
    hidden: true,
    redirectModelKey: 'google31FlashLiteImage',
  },
  google31image: {
    label: 'Google Gemini (實驗)',
    provider: 'google',
    generationModel: 'gemini-3.1-flash-image-preview',
    analysisModel: 'gemini-2.5-flash',
    apiKeyStorageKey: DLL_PIC_STORAGE_KEYS.googleApiKey,
    legacyApiKeyStorageKey: DLL_PIC_STORAGE_KEYS.apiKey,
    apiKeyPlaceholder: '貼上 Google Gemini API Key',
    hidden: true,
    redirectModelKey: 'google31FlashLiteImage',
  },
  google31FlashLiteImage: {
    label: 'Google Gemini Nano Banana 2 Lite',
    provider: 'google',
    generationModel: 'gemini-3.1-flash-lite-image',
    analysisModel: 'gemini-2.5-flash',
    apiVersion: 'v1',
    apiKeyStorageKey: DLL_PIC_STORAGE_KEYS.googleApiKey,
    legacyApiKeyStorageKey: DLL_PIC_STORAGE_KEYS.apiKey,
    apiKeyPlaceholder: '貼上 Google Gemini API Key',
    imageSize: '1K',
  },
  xaiGrokImagine: {
    label: 'xAI Grok',
    provider: 'xai',
    generationModel: 'grok-imagine-image',
    analysisModel: '',
    apiKeyStorageKey: DLL_PIC_STORAGE_KEYS.xaiApiKey,
    apiKeyPlaceholder: '貼上 xAI API Key',
    supportsResolution: true,
    defaultResolution: '1k',
  },
  xaiGrokImagineQuality: {
    label: 'xAI Grok Quality',
    provider: 'xai',
    generationModel: 'grok-imagine-image-quality',
    analysisModel: '',
    apiKeyStorageKey: DLL_PIC_STORAGE_KEYS.xaiApiKey,
    apiKeyPlaceholder: '貼上 xAI API Key',
    supportsResolution: true,
    defaultResolution: '1k',
  },
  byteplusSeedream5Pro: {
    hidden: true,
    label: 'BytePlus Seedream 5.0 Pro',
    provider: 'byteplus',
    generationModel: 'dola-seedream-5-0-pro-260628',
    byteplusModel: 'seedream5Pro',
    analysisModel: '',
    usesServerProxy: true,
    supportsResolution: true,
    defaultResolution: BYTEPLUS_CONTRACT.models.seedream5Pro.defaultResolution,
    resolutionOptions: BYTEPLUS_CONTRACT.models.seedream5Pro.resolutions,
    apiKeyPlaceholder: 'Firebase Proxy 會使用伺服端 BytePlus ARK Secret',
  },
  byteplusSeedream5Lite: {
    hidden: true,
    label: 'BytePlus Seedream 5.0 Lite',
    provider: 'byteplus',
    generationModel: 'seedream-5-0-260128',
    byteplusModel: 'seedream5Lite',
    analysisModel: '',
    usesServerProxy: true,
    supportsResolution: true,
    defaultResolution: BYTEPLUS_CONTRACT.models.seedream5Lite.defaultResolution,
    resolutionOptions: BYTEPLUS_CONTRACT.models.seedream5Lite.resolutions,
    apiKeyPlaceholder: 'Firebase Proxy 會使用伺服端 BytePlus ARK Secret',
  },
  magnificClassic: {
    hidden: true,
    label: 'Magnific Classic',
    provider: 'magnific',
    generationModel: 'text-to-image',
    magnificModel: 'classic',
    analysisModel: '',
    usesServerProxy: true,
    apiKeyPlaceholder: 'Firebase Proxy 會使用伺服端 Magnific Secret',
  },
  magnificZImageTurbo: {
    hidden: true,
    label: 'Magnific Z-Image Turbo',
    provider: 'magnific',
    generationModel: 'z-image-turbo',
    magnificModel: 'zImageTurbo',
    analysisModel: '',
    usesServerProxy: true,
    apiKeyPlaceholder: 'Firebase Proxy 會使用伺服端 Magnific Secret',
  },
  magnificMystic: {
    hidden: true,
    label: 'Magnific Mystic',
    provider: 'magnific',
    generationModel: 'mystic',
    magnificModel: 'mystic',
    analysisModel: '',
    usesServerProxy: true,
    supportsResolution: true,
    defaultResolution: MAGNIFIC_CONTRACT.models.mystic.defaultResolution,
    resolutionOptions: MAGNIFIC_CONTRACT.models.mystic.resolutions,
    apiKeyPlaceholder: 'Firebase Proxy 會使用伺服端 Magnific Secret',
  },
  magnificNanoBananaProFlash: {
    hidden: true,
    label: 'Magnific Nano Banana Pro Flash',
    provider: 'magnific',
    generationModel: 'nano-banana-pro-flash',
    magnificModel: 'nanoBananaProFlash',
    analysisModel: '',
    usesServerProxy: true,
    supportsResolution: true,
    defaultResolution: MAGNIFIC_CONTRACT.models.nanoBananaProFlash.defaultResolution,
    resolutionOptions: MAGNIFIC_CONTRACT.models.nanoBananaProFlash.resolutions,
    apiKeyPlaceholder: 'Firebase Proxy 會使用伺服端 Magnific Secret',
  },
  magnificGemini25FlashImagePreview: {
    hidden: true,
    label: 'Magnific Gemini 2.5 Flash Image Preview',
    provider: 'magnific',
    generationModel: 'gemini-2.5-flash-image-preview',
    magnificModel: 'gemini25FlashImagePreview',
    analysisModel: '',
    usesServerProxy: true,
    apiKeyPlaceholder: 'Firebase Proxy 會使用伺服端 Magnific Secret',
  },
  magnificSeedreamV5Lite: {
    hidden: true,
    label: 'Magnific Seedream V5 Lite',
    provider: 'magnific',
    generationModel: 'seedream-v5-lite',
    magnificModel: 'seedreamV5Lite',
    analysisModel: '',
    usesServerProxy: true,
    apiKeyPlaceholder: 'Firebase Proxy 會使用伺服端 Magnific Secret',
  },
  grok: {
    label: 'xAI Grok Quality',
    provider: 'xai',
    generationModel: 'grok-imagine-image-quality',
    analysisModel: '',
    apiKeyStorageKey: DLL_PIC_STORAGE_KEYS.xaiApiKey,
    apiKeyPlaceholder: '貼上 xAI API Key',
    supportsResolution: true,
    defaultResolution: '1k',
    hidden: true,
  },
  ...Object.fromEntries(Object.entries(COMFY_CONTRACT.models).map(([key, model]) => [
    `comfy${key[0].toUpperCase()}${key.slice(1)}`,
    { label: `Comfy Cloud · ${model.label}`,
      provider: 'comfyCloud', comfyModel: key, generationModel: key,
      analysisModel: '', usesServerProxy: true, supportsResolution: true,
      defaultResolution: model.defaultResolution, resolutionOptions: model.resolutions, resolutionLabels: model.resolutionLabels,
      maxCount: model.maxCount, aspectRatios: model.aspectRatios,
      partnerPricing: Boolean(model.partnerPricing),
      ...(model.loraStrength ? { loraStrength: model.loraStrength } : {}),
      ...(['krea2TurboNativeV5Lora', 'mossImageSftInt8Lora', 'mossImageSftInt8Lora1750', 'zImageTurboAsianMix', 'zImageTurboRadiance', 'qwenImage21Lora', 'qwenImage21OmniLora'].includes(key) ? { hidden: true } : {}) },
  ])),
};

export const DLL_PIC_RESOLUTIONS = [
  { value: '1k', label: '1K' },
  { value: '1.5k', label: '1.5K' },
  { value: '2k', label: '2K' },
  { value: '2.5k', label: '2.5K' },
  { value: '3k', label: '3K' },
  { value: '3.5k', label: '3.5K' },
  { value: '4k', label: '4K' },
  { value: 'auto', label: '自動' },
  { value: 'custom', label: '自訂尺寸' },
];

const DEFAULT_DLL_PIC_RESOLUTION_VALUES = ['1k', '2k'];

export const DLL_PIC_ASPECT_RATIOS = [
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '1:1', label: '1:1' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
  { value: '4:5', label: '4:5' },
];

export const KREA3_EXTRA_ASPECT_RATIOS = [
  { value: 'auto', label: '自動' }, { value: '2:3', label: '2:3' },
  { value: '5:4', label: '5:4' }, { value: '3:2', label: '3:2' }, { value: '21:9', label: '21:9' },
];

function buildGoogleApiUrl(modelName, apiKey, apiVersion = 'v1beta') {
  return `https://generativelanguage.googleapis.com/${apiVersion}/models/${modelName}:generateContent?key=${apiKey}`;
}

function buildXaiImageGenerationBody({ modelName, quality, prompt, aspectRatio, count, resolution }) {
  return JSON.stringify({
    model: modelName,
    ...(quality ? { quality } : {}),
    prompt: prompt.trim(),
    n: count,
    aspect_ratio: aspectRatio,
    resolution,
    response_format: 'b64_json',
  });
}

function buildGeminiImageGenerationConfig({ modelConfig, aspectRatio }) {
  const image = {
    aspectRatio,
  };

  if (modelConfig.imageSize) {
    image.imageSize = modelConfig.imageSize;
    return {
      responseModalities: ['TEXT', 'IMAGE'],
      responseFormat: {
        image,
      },
    };
  }

  return {
    responseModalities: ['TEXT', 'IMAGE'],
    imageConfig: {
      aspectRatio,
    },
  };
}

async function fetchWithTimeout(url, options, timeoutMs = 90000) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function parseDllPicApiError(response) {
  let payload = null;

  try {
    payload = await response.json();
  } catch {
    // Fall through to status text.
  }

  const apiMessage = payload?.error?.message;
  const promptBlockReason = payload?.promptFeedback?.blockReason;
  const finishReason = payload?.candidates?.[0]?.finishReason;

  if (apiMessage) return `API 錯誤 (${response.status}): ${apiMessage}`;
  if (promptBlockReason) return `請求被模型阻擋：${promptBlockReason}`;
  if (finishReason === 'SAFETY') return '請求被安全機制阻擋，請改寫 Prompt 後重試';
  return `API 請求失敗 (${response.status}${response.statusText ? ` ${response.statusText}` : ''})`;
}

export function getDllPicModelConfig(modelKey) {
  if (modelKey === 'grok') return DLL_PIC_MODEL_CONFIG.xaiGrokImagineQuality;
  const modelConfig = DLL_PIC_MODEL_CONFIG[modelKey];
  if (modelConfig?.redirectModelKey) return DLL_PIC_MODEL_CONFIG[modelConfig.redirectModelKey];
  return modelConfig || DLL_PIC_MODEL_CONFIG.google31FlashLiteImage;
}

export function normalizeDllPicModelKey(modelKey, fallback = 'google31FlashLiteImage') {
  if (modelKey === 'openaiImage2') return 'openaiImage26Flare';
  if (modelKey === 'grok') return 'xaiGrokImagineQuality';
  const modelConfig = DLL_PIC_MODEL_CONFIG[modelKey];
  if (modelConfig?.redirectModelKey) return modelConfig.redirectModelKey;
  return modelConfig && (!modelConfig.hidden || [DLL_KREA_V5_MODEL_KEYS.lora, DLL_MOSS_MODEL_KEYS.lora, DLL_MOSS_MODEL_KEYS.focused, DLL_ASIAN_MIX_MODEL_KEYS.lora, DLL_ASIAN_MIX_MODEL_KEYS.radiance, DLL_QWEN_MODEL_KEYS.lora, DLL_QWEN_MODEL_KEYS.omni].includes(modelKey)) ? modelKey : fallback;
}

export function getDllPicLoraSelection(modelKey) {
  if (Object.values(DLL_KREA_V5_MODEL_KEYS).includes(modelKey)) {
    return { modelKey: DLL_KREA_V5_MODEL_KEYS.base, supported: true, enabled: modelKey === DLL_KREA_V5_MODEL_KEYS.lora,
      adjustable: true, strength: COMFY_CONTRACT.models.krea2TurboNativeV5Lora.loraStrength.default,
      label: 'Krea 2 NSFW V5 LoRA', strengthLabel: 'LoRA 強度',
      loraModelKey: DLL_KREA_V5_MODEL_KEYS.lora, storageKey: DLL_PIC_STORAGE_KEYS.kreaV5Strength,
      hint: '直接使用目前 Prompt，不自動加入觸發詞。' };
  }
  if (Object.values(DLL_ASIAN_MIX_MODEL_KEYS).includes(modelKey)) {
    const radiance = modelKey === DLL_ASIAN_MIX_MODEL_KEYS.radiance;
    return { modelKey: DLL_ASIAN_MIX_MODEL_KEYS.base, supported: true, enabled: modelKey !== DLL_ASIAN_MIX_MODEL_KEYS.base,
      adjustable: true, strength: (radiance ? COMFY_CONTRACT.models.zImageTurboRadiance : COMFY_CONTRACT.models.zImageTurboAsianMix).loraStrength.default,
      label: radiance ? 'Radiance LoRA' : 'Asian Mix LoKr', strengthLabel: radiance ? 'LoRA 強度' : 'LoKr 強度',
      loraModelKey: radiance ? DLL_ASIAN_MIX_MODEL_KEYS.radiance : DLL_ASIAN_MIX_MODEL_KEYS.lora,
      storageKey: radiance ? DLL_PIC_STORAGE_KEYS.radianceStrength : DLL_PIC_STORAGE_KEYS.asianMixStrength,
      hint: radiance ? '直接使用目前 Prompt。' : '需要時可在提示詞加入 asian woman。' };
  }
  if (Object.values(DLL_QWEN_MODEL_KEYS).includes(modelKey)) {
    const omni = modelKey === DLL_QWEN_MODEL_KEYS.omni;
    return { modelKey: DLL_QWEN_MODEL_KEYS.base, supported: true, enabled: modelKey !== DLL_QWEN_MODEL_KEYS.base,
      adjustable: true, strength: (omni ? COMFY_CONTRACT.models.qwenImage21OmniLora : COMFY_CONTRACT.models.qwenImage21Lora).loraStrength.default,
      label: omni ? 'Omni LoRA' : 'v1.3b LoRA', strengthLabel: 'LoRA 強度',
      loraModelKey: omni ? DLL_QWEN_MODEL_KEYS.omni : DLL_QWEN_MODEL_KEYS.lora,
      storageKey: omni ? DLL_PIC_STORAGE_KEYS.qwenOmniLoraStrength : DLL_PIC_STORAGE_KEYS.qwenLoraStrength,
      hint: '直接使用目前 Prompt。' };
  }
  const supported = Object.values(DLL_MOSS_MODEL_KEYS).includes(modelKey);
  const focused = modelKey === DLL_MOSS_MODEL_KEYS.focused;
  return { modelKey: supported ? DLL_MOSS_MODEL_KEYS.base : modelKey,
    supported, enabled: supported && modelKey !== DLL_MOSS_MODEL_KEYS.base, strength: supported ? (focused ? 0.8 : 0.7) : null,
    ...(focused ? { label: 'MOSS LoRA 新版（1750）' } : {}) };
}

export function getDllPicLoraModelKey(modelKey, enabled) {
  const selection = getDllPicLoraSelection(modelKey);
  if (!selection.supported) return modelKey;
  if (selection.adjustable) {
    return enabled === true ? selection.loraModelKey : selection.modelKey;
  }
  return enabled === true ? (modelKey === DLL_MOSS_MODEL_KEYS.focused ? modelKey : DLL_MOSS_MODEL_KEYS.lora) : DLL_MOSS_MODEL_KEYS.base;
}

export function getDllPicLoraSettings(modelKey, strength) {
  const model = getDllPicModelConfig(modelKey);
  return model.loraStrength ? normalizeProviderLoraStrength(model, strength) : {};
}

export function readDllPicLoraStrength(modelKey, readValue) {
  const selection = getDllPicLoraSelection(modelKey);
  if (!selection.adjustable) return selection.strength;
  try {
    const stored = readValue(selection.storageKey);
    const value = stored == null || String(stored).trim() === '' ? undefined : Number(stored);
    return getDllPicLoraSettings(selection.loraModelKey, value).loraStrength;
  } catch {
    return selection.strength;
  }
}

export function isDllPicAspectRatioSupported(modelKey, aspectRatio) {
  const model = getDllPicModelConfig(modelKey);
  if (model.aspectRatios) return model.aspectRatios.includes(aspectRatio);
  if (!DLL_PIC_ASPECT_RATIOS.some((option) => option.value === aspectRatio)) return false;
  if (aspectRatio !== '4:5') return true;
  return model === DLL_PIC_MODEL_CONFIG.google31FlashLiteImage;
}

export function getDllPicSelectableModelEntries({ includeAnalysisOnly = false } = {}) {
  return Object.entries(DLL_PIC_MODEL_CONFIG).filter(([, model]) => (
    !model.hidden && (!includeAnalysisOnly || model.analysisModel)
  ));
}

export function getDllPicApiKeyStorageKeys(modelKey) {
  const modelConfig = getDllPicModelConfig(modelKey);
  return [
    modelConfig.apiKeyStorageKey,
    modelConfig.legacyApiKeyStorageKey,
  ].filter(Boolean);
}

export function getDllPicApiKeyForModel(modelKey, providerApiKeys = {}) {
  const modelConfig = getDllPicModelConfig(modelKey);
  return (providerApiKeys[modelConfig.provider] || '').trim();
}

export function getDllPicResolutionOptions(modelKey) {
  const modelConfig = getDllPicModelConfig(modelKey);
  const allowedValues = modelConfig.resolutionOptions || DEFAULT_DLL_PIC_RESOLUTION_VALUES;
  if (modelConfig.comfyModel === 'minimaxH3Image') return allowedValues.map(value => ({ value, label: modelConfig.resolutionLabels[value] }));
  return DLL_PIC_RESOLUTIONS.filter((option) => allowedValues.includes(option.value))
    .map((option) => ({ ...option, label: modelConfig.resolutionLabels?.[option.value] || option.label }));
}

export function getDllPicResolutionOption(modelKeyOrResolution, resolution) {
  const hasModelKey = resolution !== undefined;
  const modelKey = hasModelKey ? modelKeyOrResolution : null;
  const targetResolution = hasModelKey ? resolution : modelKeyOrResolution;
  const fallbackModelKey = hasModelKey ? modelKey : 'google31FlashLiteImage';
  const modelConfig = getDllPicModelConfig(fallbackModelKey);
  const options = getDllPicResolutionOptions(fallbackModelKey);
  const defaultResolution = modelConfig.defaultResolution || options[0]?.value;
  return options.find((option) => option.value === targetResolution)
    || options.find((option) => option.value === defaultResolution)
    || options[0];
}

export function normalizeDllPicImageCount(count = 1) {
  const parsedCount = Number(count);
  return Number.isFinite(parsedCount) ? Math.max(1, Math.min(2, Math.floor(parsedCount))) : 1;
}

async function notifyDllPicObserver(callback, payload, images) {
  try {
    await callback?.(payload);
  } catch (error) {
    const observerError = error instanceof Error ? error : new Error(String(error));
    observerError.images = [...images];
    throw observerError;
  }
}

async function generateGeminiImages({
  apiKey,
  modelConfig,
  prompt,
  aspectRatio,
  count,
}) {
  const body = JSON.stringify({
    contents: [{
      parts: [{ text: prompt.trim() }],
    }],
    generationConfig: buildGeminiImageGenerationConfig({ modelConfig, aspectRatio }),
  });

  const responses = await Promise.all(Array.from({ length: count }, () => (
    fetchWithTimeout(buildGoogleApiUrl(modelConfig.generationModel, apiKey, modelConfig.apiVersion), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
  )));

  const images = [];
  const errors = [];

  for (const response of responses) {
    if (!response.ok) {
      errors.push(await parseDllPicApiError(response));
      continue;
    }

    const data = await response.json();
    const parts = data.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((part) => part.inlineData?.mimeType?.startsWith('image/'));
    const textPart = parts.find((part) => part.text);

    if (imagePart) {
      images.push({
        src: `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`,
        mimeType: imagePart.inlineData.mimeType,
        ...(typeof data.modelVersion === 'string' && data.modelVersion ? { meta: { reportedModel: data.modelVersion } } : {}),
      });
    } else if (textPart?.text) {
      errors.push(`模型回應: ${textPart.text}`);
    } else if (data.promptFeedback?.blockReason) {
      errors.push(`請求被模型阻擋：${data.promptFeedback.blockReason}`);
    }
  }

  return { images, errors };
}

async function generateXaiImages({
  apiKey,
  qualityRequest,
  modelConfig,
  prompt,
  aspectRatio = '9:16',
  count = 1,
  resolution = '1k',
}) {
  const response = await fetchWithTimeout('https://api.x.ai/v1/images/generations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: buildXaiImageGenerationBody({
      modelName: qualityRequest?.model || modelConfig.generationModel,
      quality: qualityRequest?.quality,
      prompt,
      aspectRatio,
      count,
      resolution,
    }),
  });

  if (!response.ok) {
    throw new Error(await parseDllPicApiError(response));
  }

  const data = await response.json();
  const images = (data.data || []).flatMap(image => {
    const mimeType = image.mime_type || 'image/jpeg';
    const src = image.b64_json ? `data:${mimeType};base64,${image.b64_json}` : image.url;
    if (!src) return [];
    const meta = {};
    if (typeof data.model === 'string' && data.model) meta.reportedModel = data.model;
    if (typeof image.revised_prompt === 'string' && image.revised_prompt.trim() && image.revised_prompt !== prompt.trim()) {
      meta.revisedPrompt = image.revised_prompt;
    }
    return [{ src, mimeType, ...(Object.keys(meta).length ? { meta } : {}) }];
  });
  return { images, errors: [] };
}

async function generateMagnificImages({
  magnificGenerate,
  modelConfig,
  prompt,
  aspectRatio = '9:16',
  count = 1,
  resolution = '1k',
}) {
  if (!magnificGenerate) throw new Error('Magnific Firebase Proxy 尚未接入');

  const result = await magnificGenerate({
    modelKey: modelConfig.magnificModel || 'classic',
    prompt: prompt.trim(),
    aspectRatio,
    count,
    resolution,
  });

  return {
    images: result?.images || [],
    errors: result?.errors || [],
    meta: result?.meta || null,
  };
}

async function generateBytePlusImages({
  bytePlusGenerate,
  modelConfig,
  prompt,
  aspectRatio = '9:16',
  count = 1,
  resolution = '2k',
}) {
  if (!bytePlusGenerate) throw new Error('BytePlus Firebase Proxy 尚未接入');

  const result = await bytePlusGenerate({
    modelKey: modelConfig.byteplusModel || 'seedream5Pro',
    prompt: prompt.trim(),
    aspectRatio,
    count,
    resolution,
  });

  return {
    images: result?.images || [],
    errors: result?.errors || [],
    meta: result?.meta || null,
  };
}

export async function generateDllPicImages({
  apiKey,
  modelKey = 'google',
  prompt,
  requestInfo,
  referenceRoles,
  aspectRatio = '9:16',
  count = 1,
  resolution = '1k',
  magnificGenerate = null,
  bytePlusGenerate = null,
  comfyGenerate = null,
  seed, requestId, loraStrength, thinkingMode, flux31Mode, faceSourceId, background, watermark, customWidth, customHeight, referenceSourceIds,
  onProgress,
  onImages,
}) {
  const modelConfig = getDllPicModelConfig(modelKey);
  if (!apiKey && !modelConfig.usesServerProxy) throw new Error('請先設定 DLL_PIC Pro API Key');
  if (!prompt?.trim()) throw new Error('請先選擇或輸入 Prompt');
  if (!modelConfig.generationModel) throw new Error(`${modelConfig.label} 目前尚未接入生圖功能`);

  const normalizedResolution = getDllPicResolutionOption(modelKey, resolution).value;
  const normalizedCount = normalizeDllPicImageCount(count);
  if (modelConfig.provider === 'comfyCloud' && !comfyGenerate) throw new Error('Comfy Cloud Firebase Proxy 尚未接入');
  if (modelConfig.provider === 'comfyCloud') {
    if (!modelConfig.resolutionOptions.includes(resolution)) throw new Error(`${modelConfig.label} 不支援 ${resolution} 解析度`);
    const result = await comfyGenerate({
      modelKey: modelConfig.comfyModel, aspectRatio, count: normalizedCount, resolution,
      prompt: ['seedream55', 'flux31Image'].includes(modelConfig.comfyModel) ? seedreamPrompt(prompt, referenceRoles) : prompt,
      ...(modelConfig.comfyModel === 'seedream55' ? { background, watermark, customWidth, customHeight, referenceSourceIds } : {}),
      ...(modelConfig.comfyModel === 'seedream5Pro' && faceSourceId ? { faceSourceId } : {}),
      ...getDllPicLoraSettings(modelKey, loraStrength),
      ...(modelConfig.comfyModel === 'krea3' ? { thinkingMode: thinkingMode ?? 'fast' } : {}),
      ...(modelConfig.comfyModel === 'flux31Image' ? { flux31Mode: flux31Mode ?? 'quality', ...(referenceSourceIds?.length ? { referenceSourceIds } : {}) } : {}),
      ...(modelConfig.comfyModel !== 'flux31Image' && seed !== undefined ? { seed } : {}), ...(requestId ? { requestId } : {}),
    }, { onProgress, onImages });
    if (result.images.length === 0) throw new Error(result.errors[0] || 'API 回應中未包含圖像資料。');
    return result;
  }

  const images = [];
  const errors = [];
  let lastResult;
  for (let sequenceIndex = 1; sequenceIndex <= normalizedCount; sequenceIndex += 1) {
    await notifyDllPicObserver(onProgress, { status: 'running', sequenceIndex, sequenceTotal: normalizedCount, images: [...images] }, images);
    let result;
    try {
      result = modelConfig.provider === 'magnific'
        ? await generateMagnificImages({ magnificGenerate, modelConfig, prompt, aspectRatio, count: 1, resolution: normalizedResolution })
        : modelConfig.provider === 'byteplus'
          ? await generateBytePlusImages({ bytePlusGenerate, modelConfig, prompt, aspectRatio, count: 1, resolution: normalizedResolution })
          : modelConfig.provider === 'xai'
            ? await generateXaiImages({ apiKey, modelConfig, prompt, aspectRatio, count: 1, resolution: normalizedResolution,
              qualityRequest: modelKey === 'xaiGrokImagineQuality' && requestInfo?.model === XAI_QUALITY_REQUEST.model
                && requestInfo.quality === XAI_QUALITY_REQUEST.quality ? XAI_QUALITY_REQUEST : undefined })
            : await generateGeminiImages({ apiKey, modelConfig, prompt, aspectRatio, count: 1 });
      if (result.images.length === 0) throw new Error(result.errors[0] || 'API 回應中未包含圖像資料。');
    } catch (error) {
      if (images.length === 0) throw error;
      const message = typeof error === 'string' ? error : error?.message || error?.details || error?.code || '生成失敗';
      errors.push(`第 ${sequenceIndex} 張生成失敗：${message}`);
      break;
    }
    images.push(...result.images);
    errors.push(...(result.errors || []).map((error) => `第 ${sequenceIndex} 張：${error}`));
    lastResult = result;
    await notifyDllPicObserver(onImages, [...images], images);
    if (normalizedCount === 1) return result;
  }
  return {
    images,
    errors,
    meta: { ...lastResult?.meta, requestedCount: normalizedCount, completedCount: images.length, partial: images.length < normalizedCount },
  };
}

function normalizeJsonText(text = '') {
  const trimmed = text.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return fencedMatch ? fencedMatch[1].trim() : trimmed;
}

function formatStructuredAnalysis(structuredAnalysis) {
  if (!structuredAnalysis || typeof structuredAnalysis !== 'object') return '';

  const fieldLabels = {
    subject: 'Subject',
    style: 'Style',
    composition: 'Composition',
    lighting: 'Lighting',
    color: 'Color',
    mood: 'Mood',
    camera: 'Camera',
    wardrobe: 'Wardrobe',
    keyDetails: 'Key Details',
  };

  return Object.entries(fieldLabels)
    .map(([key, label]) => {
      const value = structuredAnalysis[key];
      return value ? `${label}: ${value}` : null;
    })
    .filter(Boolean)
    .join('\n');
}

export function parseDllPicAnalysisResponse(text = '') {
  const normalizedText = normalizeJsonText(text);

  try {
    const parsed = JSON.parse(normalizedText);
    return {
      shortPrompt: parsed.shortPrompt?.trim() || '',
      detailedPrompt: parsed.detailedPrompt?.trim() || '',
      structuredPrompt: formatStructuredAnalysis(parsed.structuredAnalysis) || parsed.structuredPrompt?.trim() || '',
    };
  } catch {
    return {
      shortPrompt: text.trim(),
      detailedPrompt: text.trim(),
      structuredPrompt: '',
    };
  }
}

export async function analyzeImageToPrompt({
  apiKey,
  modelKey = 'google',
  imageDataUrl,
  instruction = '',
}) {
  const modelConfig = getDllPicModelConfig(modelKey);
  if (!apiKey) throw new Error('請先設定 DLL_PIC Pro API Key');
  if (!imageDataUrl) throw new Error('請先上傳圖片');
  if (!modelConfig.analysisModel) throw new Error(`${modelConfig.label} 目前尚未接入圖片分析功能`);

  const base64Data = imageDataUrl.split(',')[1];
  const mimeType = imageDataUrl.split(';')[0].split(':')[1];
  const extraInstruction = instruction.trim() ? ` Additional instruction: ${instruction.trim()}` : '';
  const analysisInstruction = `Analyze this image and return valid JSON only. Generate three outputs in English for AI image generation:
1. shortPrompt: one concise prompt for quick testing
2. detailedPrompt: one richer production-ready prompt in the current GPT image prompt style
3. structuredAnalysis: an object with keys subject, style, composition, lighting, color, mood, camera, wardrobe, keyDetails

Do not include markdown, code fences, or commentary.${extraInstruction}`;

  const response = await fetchWithTimeout(
    buildGoogleApiUrl(modelConfig.analysisModel, apiKey),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            { text: analysisInstruction },
          ],
        }],
      }),
    }
  );

  if (!response.ok) {
    throw new Error(await parseDllPicApiError(response));
  }

  const data = await response.json();
  const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!responseText) throw new Error('無法解析 API 回應');
  return parseDllPicAnalysisResponse(responseText);
}
