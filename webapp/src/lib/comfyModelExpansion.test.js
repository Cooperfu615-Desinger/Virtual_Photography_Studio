import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDllPicSelectableModelEntries, generateDllPicImages, getDllPicModelConfig, isDllPicAspectRatioSupported, normalizeDllPicModelKey } from './dllPicProClient.js';
import { normalizeProviderGenerationRequest } from './providerContract.js';

test('selectable Comfy models are distinct without reviving hidden providers or duplicating LoRA variants', () => {
  const entries = getDllPicSelectableModelEntries();
  const expected = ['comfyZImageTurbo', 'comfyMinimaxH3Image', 'comfyZImageTurboNsfwV2Bf16', 'comfyQwenImage21', 'comfyNoctQV4', 'comfyZImageTurboInt8', 'comfyIdeogram45', 'comfySeedream55', 'comfySeedream5Pro',
    'comfyKrea3',
    'comfyKrea2Medium', 'comfyKrea2MediumTurbo', 'comfyKrea2Large', 'comfyKrea2TurboNative', 'comfyFlux3KleinBaseInt8', 'comfyFlux31Image', 'comfyMossImageSftInt8'];
  assert.deepEqual(entries.filter(([, m]) => m.provider === 'comfyCloud').map(([key]) => key), expected);
  assert.equal(new Set(entries.map(([, m]) => m.label)).size, entries.length);
  assert.equal(entries.some(([, m]) => ['byteplus', 'magnific'].includes(m.provider)), false);
  for (const key of expected) {
    assert.equal(normalizeDllPicModelKey(key), key);
    assert.equal(isDllPicAspectRatioSupported(key, '4:5'), key !== 'comfyMinimaxH3Image');
    assert.deepEqual(getDllPicModelConfig(key).resolutionOptions, key === 'comfySeedream55' ? ['1k', '1.5k', '2k', 'custom'] : key === 'comfyMinimaxH3Image' ? ['2k', '8mp', '16mp'] : key === 'comfyFlux31Image' ? ['1k', '1.5k', '2k', '2.5k', '3.5k', '4k'] : key.startsWith('comfyKrea2') || key === 'comfyMossImageSftInt8' ? ['1k'] : ['1k', '2k']);
    assert.equal(getDllPicModelConfig(key).maxCount, 2);
    if (getDllPicModelConfig(key).partnerPricing && key.startsWith('comfyKrea2')) {
      assert.equal(isDllPicAspectRatioSupported(key, '3:4'), false);
      assert.equal(getDllPicModelConfig(key).partnerPricing, true);
    }
  }
});

test('new models use the Comfy proxy and preserve selected prompt, ratio and two-image total limit', async () => {
  for (const [modelKey, backend] of [['comfyNoctQV4', 'noctQV4'], ['comfyZImageTurboNsfwV2Bf16', 'zImageTurboNsfwV2Bf16'], ['comfyZImageTurboInt8', 'zImageTurboInt8'], ['comfyIdeogram45', 'ideogram45'], ['comfySeedream5Pro', 'seedream5Pro'],
    ['comfyKrea2Medium', 'krea2Medium'], ['comfyKrea2MediumTurbo', 'krea2MediumTurbo'], ['comfyKrea2Large', 'krea2Large'], ['comfyKrea2TurboNative', 'krea2TurboNative'], ['comfyFlux3KleinBaseInt8', 'flux3KleinBaseInt8']]) {
    let sent;
    const prompt = 'A red mug.\n--ar 4:5';
    const resolution = modelKey.startsWith('comfyKrea2') ? '1k' : '2k';
    const result = await generateDllPicImages({ modelKey, prompt, resolution, aspectRatio: '4:5', count: 4,
      comfyGenerate: async payload => { sent = payload; return { images: [{ src: 'https://example.test/image.png', mimeType: 'image/png' }], meta: { seed: 42, modelKey: backend } }; } });
    assert.equal(sent.modelKey, backend); assert.equal(sent.prompt, prompt);
    assert.equal(sent.aspectRatio, '4:5'); assert.equal(sent.resolution, resolution); assert.equal(sent.count, 2);
    assert.equal(result.meta.seed, 42);
  }
});

test('Ideogram length limit is validated locally without truncating source', () => {
  assert.throws(() => normalizeProviderGenerationRequest('comfyCloud', { modelKey: 'ideogram45', prompt: 'x'.repeat(10001) }), /10000/);
  assert.equal(normalizeProviderGenerationRequest('comfyCloud', { modelKey: 'seedream5Pro', prompt: 'x'.repeat(10001) }).prompt.length, 10001);
});
