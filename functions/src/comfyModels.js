const local = (key, textNode, textKey, latentNode, seedNode) => ({
  template: require(`./comfyWorkflows/${key}.json`),
  textNode, textKey, latentNode, seedNode, seedKey: 'seed', seedLimit: 2 ** 48 - 1,
  outputNode: key === 'qwenImage21' ? '461' : '9',
});

const krea = (key) => ({
  template: require(`./comfyWorkflows/${key}.json`),
  textNode: '1', textKey: 'prompt', seedNode: '1', seedKey: 'seed',
  seedLimit: 2 ** 31, outputNode: '2', partnerPricing: true,
  // Krea accepts a native ratio and 1K label, not an explicit pixel canvas.
  // Leave dimensions unknown until an upstream pixel mapping is verified.
  nativeAspectRatio: true,
});

// Official partner node size presets verified 2026-10-06. Unlike local
// diffusion, these APIs do not accept every calculated 8-pixel canvas.
const ideogramSizes = {
  '1k': { '1:1': [1024, 1024], '4:3': [1152, 864], '3:4': [864, 1152],
    '16:9': [1280, 720], '9:16': [720, 1280], '4:5': [896, 1120] },
  '2k': { '1:1': [2048, 2048], '4:3': [2304, 1728], '3:4': [1728, 2304],
    '16:9': [2560, 1440], '9:16': [1440, 2560], '4:5': [1792, 2240] },
};
const seedreamSizes = {
  '1k': { '1:1': [1024, 1024], '4:3': [1152, 864], '3:4': [864, 1152],
    '16:9': [1312, 736], '9:16': [736, 1312], '4:5': [1024, 1280] },
  '2k': { '1:1': [2048, 2048], '4:3': [2304, 1728], '3:4': [1728, 2304],
    '16:9': [2848, 1600], '9:16': [1600, 2848], '4:5': [1792, 2240] },
};
const models = {
  seedream55: { template: require('./comfyWorkflows/seedream55.json'), textNode: '1', textKey: 'prompt', seedNode: '1', seedKey: 'model.seed', seedLimit: 2 ** 31, outputNode: '2', sizes: require('../shared/seedream55Sizes.json'), partnerPricing: true },
  zImageTurbo: local('zImageTurbo', '57:27', 'text', '57:13', '57:3'),
  minimaxH3Image: { ...local('minimaxH3Image', '30', 'prompt', '30', '39'), outputNode: '34', sizes: require('../shared/minimaxH3ImageSizes.json') },
  zImageTurboNsfwV2Bf16: local('zImageTurboNsfwV2Bf16', '57:27', 'text', '57:13', '57:3'),
  qwenImage21: local('qwenImage21', '459:452', 'prompt', '459:456', '459:458'),
  zImageTurboInt8: local('zImageTurboInt8', '57:27', 'text', '57:13', '57:3'),
  ideogram45: { template: require('./comfyWorkflows/ideogram45.json'),
    textNode: '1', textKey: 'model.prompt', seedNode: '1', seedKey: 'model.seed',
    seedLimit: 2 ** 31, outputNode: '5', sizes: ideogramSizes, partnerPricing: true },
  seedream5Pro: { template: require('./comfyWorkflows/seedream5Pro.json'),
    textNode: '3', textKey: 'prompt', seedNode: '3', seedKey: 'model.seed',
    seedLimit: 2 ** 31, outputNode: '2', sizes: seedreamSizes, partnerPricing: true },
  krea3: { template: require('./comfyWorkflows/krea3.json'), textNode: '1', textKey: 'model.prompt',
    seedNode: '1', seedKey: 'model.seed', seedLimit: 2 ** 31, outputNode: '7',
    partnerPricing: true, nativeAspectRatio: true },
  krea2Medium: krea('krea2Medium'),
  krea2MediumTurbo: krea('krea2MediumTurbo'),
  krea2Large: krea('krea2Large'),
  krea2TurboNative: { ...local('krea2TurboNative', '30:6', 'text', '30:5', '30:3'), outputNode: '29' },
  flux3KleinBaseInt8: { ...local('flux3KleinBaseInt8', '18:4', 'text', '18:6', '18:7'), pixelMultiple: 16 },
  flux31Image: { template: require('./comfyWorkflows/flux31Image.json'), textNode: '1', textKey: 'prompt',
    seedNode: '1', seedKey: 'seed', seedLimit: 2 ** 32, outputNode: '2',
    partnerPricing: true, nativeAspectRatio: true, nativeRootInputs: true },
  mossImageSftInt8: { ...local('mossImageSftInt8', '18:4', 'text', '18:6', '18:7'), pixelMultiple: 16 },
  mossImageSftInt8Lora: { ...local('mossImageSftInt8Lora', '18:4', 'text', '18:6', '18:7'), pixelMultiple: 16 },
};

// Keep the existing 2000-step graph and its historical identity intact.
const moss1750 = { ...models.mossImageSftInt8Lora, template: structuredClone(models.mossImageSftInt8Lora.template) };
moss1750.template['18:25'].inputs.lora_name = 'axiomofmind__Moss-image-nsfw-uncensored-lora__MOSS-Image-NSFW-Uncensored-LoRA-ComfyUI.safetensors';
moss1750.template['18:25'].inputs.strength_model = 0.8;
models.mossImageSftInt8Lora1750 = moss1750;

// Derive from the unchanged BF16 template; only the verified adapter is added.
const asianMix = local('zImageTurbo', '57:27', 'text', '57:13', '57:3');
asianMix.template = structuredClone(asianMix.template);
asianMix.template['60'] = { class_type: 'LoraLoaderModelOnly', inputs: {
  model: ['57:28', 0],
  lora_name: 'hina_zImageTurbo_asianMix_v7.0-R-rev1_fp32.safetensors',
  strength_model: 1,
} };
asianMix.template['57:11'].inputs.model = ['60', 0];
models.zImageTurboAsianMix = { ...asianMix, loraNode: '60' };

// Radiance v2.0 was imported and tested with the same BF16 base in Cloud.
const radiance = local('zImageTurbo', '57:27', 'text', '57:13', '57:3');
radiance.template = structuredClone(radiance.template);
radiance.template['60'] = { class_type: 'LoraLoaderModelOnly', inputs: {
  model: ['57:28', 0],
  lora_name: 'AIImageStudio__RadianceChromeVoluptuous_z_image_turbo_v20__RadianceChromeVoluptuous_z-image_turbo_v2.0.safetensors',
  strength_model: 1,
} };
radiance.template['57:11'].inputs.model = ['60', 0];
models.zImageTurboRadiance = { ...radiance, loraNode: '60' };

// Noctaluna V4, HF revision a81b9af5. Keep the research checkpoint separate
// from stock Qwen and both adapter graphs. The author uses direct sampling.
const noctQ = structuredClone(models.qwenImage21);
const graph = noctQ.template;
graph['459:451'].inputs.unet_name = 'Noctaluna__Noct-Q-Uncensored-Qwen-Image-21__NoctQ_V4_int8_convrot.safetensors';
graph['459:452'].inputs.negative_prompt = 'artifacts, gpt-image, washed-out colors, low quality, low resolution, AI slop, deviantart, sloppy lines, rough sketch, blurry, indistinct, missing fingers, badly drawn hands, wrong number of fingers';
graph['459:458'].inputs.model = ['459:451', 0];
graph['459:458'].inputs.cfg = 3;
delete graph['459:480'];
graph['461'].inputs.filename_prefix = 'NoctQ_V4';
noctQ.sizes = { '1k': { '2:3': [1024, 1536] } };
models.noctQV4 = noctQ;

// Preserve Qwen's sampler, encoder, cache and output; inject only the adapter.
const qwenLora = local('qwenImage21', '459:452', 'prompt', '459:456', '459:458');
qwenLora.template = structuredClone(qwenLora.template);
qwenLora.template['600'] = { class_type: 'LoraLoaderModelOnly', inputs: {
  model: ['459:451', 0],
  lora_name: 'qwen2_1-femaledVaginus-nsfw-v1_3-fine_L22-31.safetensors',
  strength_model: 0.7,
} };
qwenLora.template['459:480'].inputs.model = ['600', 0];
models.qwenImage21Lora = { ...qwenLora, loraNode: '600' };

const qwenOmniLora = local('qwenImage21', '459:452', 'prompt', '459:456', '459:458');
qwenOmniLora.template = structuredClone(qwenOmniLora.template);
qwenOmniLora.template['600'] = { class_type: 'LoraLoaderModelOnly', inputs: {
  model: ['459:451', 0],
  lora_name: 'chatrlabs__Qwen-Image-21-Uncensored-Omni-LoRA-v01__chatrlabs-omni-lora-v0.1-bf16.safetensors',
  strength_model: 1,
} };
qwenOmniLora.template['459:480'].inputs.model = ['600', 0];
models.qwenImage21OmniLora = { ...qwenOmniLora, loraNode: '600' };

// Verified native Turbo adapter; keep the base graph untouched when disabled.
const kreaV5 = { ...models.krea2TurboNative, template: structuredClone(models.krea2TurboNative.template) };
kreaV5.template['40'] = { class_type: 'LoraLoaderModelOnly', inputs: {
  model: ['30:10', 0],
  lora_name: 'f23gg__Krea-2-NSFW-V5__Verite_realism.safetensors',
  strength_model: 1,
} };
kreaV5.template['30:3'].inputs.model = ['40', 0];
models.krea2TurboNativeV5Lora = { ...kreaV5, loraNode: '40' };

function getComfyModel(modelKey) {
  const model = Object.hasOwn(models, modelKey) && models[modelKey];
  if (!model) throw new Error('不支援的 Comfy Cloud 模型');
  return model;
}

module.exports = { getComfyModel };
