import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateDllPicImages, getDllPicResolutionOptions, isDllPicAspectRatioSupported } from './dllPicProClient.js';
import { generationSnapshot } from './dllWorkspaceController.js';
import { formatDllPicGenerationMessage, getComfyGenerationNote } from './dllPicGenerationPresentation.js';
import { generateComfyViaFirebase } from './comfyCloudProxyClient.js';

const input = (extra = {}) => ({ modelKey: 'comfyFlux31Image', prompt: 'A ceramic cup', aspectRatio: '9:16', resolution: '1k', count: 1, ...extra });

test('FLUX 3.1 exposes its text-to-image resolutions and ratios without reference-only options', () => {
  assert.deepEqual(getDllPicResolutionOptions('comfyFlux31Image').map(option => option.value), ['1k', '1.5k', '2k', '2.5k', '3.5k', '4k']);
  for (const ratio of ['auto', '21:9', '2:1', '16:9', '3:2', '7:5', '4:3', '5:4', '1:1', '4:5', '3:4', '5:7', '2:3', '9:16', '1:2', '9:21']) {
    assert.equal(isDllPicAspectRatioSupported('comfyFlux31Image', ratio), true, ratio);
  }
  assert.equal(isDllPicAspectRatioSupported('comfyFlux31Image', 'match image 1'), false);
});

test('the selected mode is preserved in the task snapshot and proxy request, without a reproducible seed', async () => {
  const snapshot = generationSnapshot(input({ resolution: '3.5k', aspectRatio: '7:5', flux31Mode: 'fast', seed: 123 }));
  assert.equal(snapshot.flux31Mode, 'fast');
  assert.equal(snapshot.seed, '');
  let sent;
  await generateDllPicImages({ ...snapshot, comfyGenerate: async payload => {
    sent = payload;
    return { images: [{ src: 'https://example.test/image.png', mimeType: 'image/png' }], errors: [] };
  } });
  assert.equal(sent.modelKey, 'flux31Image');
  assert.equal(sent.flux31Mode, 'fast');
  assert.equal(sent.resolution, '3.5k');
  assert.equal(sent.aspectRatio, '7:5');
  assert.equal(Object.hasOwn(sent, 'seed'), false);
  assert.equal(generationSnapshot(input()).flux31Mode, 'quality');
  assert.throws(() => generationSnapshot(input({ flux31Mode: 'invalid' })), /FLUX 3.1/);
});

test('the cache-control seed is not described as an image seed', () => {
  const message = formatDllPicGenerationMessage({ images: [{}], errors: [], meta: {
    provider: 'comfyCloud', modelKey: 'flux31Image', width: null, height: null, resolution: '2k', aspectRatio: '9:16', seed: 42,
  } });
  assert.doesNotMatch(message, /Seed 42/);
  assert.match(getComfyGenerationNote({ comfyModel: 'flux31Image', partnerPricing: true }), /Seed/);
});

test('two mocked jobs carry the selected mode and submit sequentially without a user seed', async () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  const calls = [];
  const session = { uid: 'fixture-user', call: async (name, payload) => {
    calls.push({ name, payload });
    return { status: 'succeeded', images: [{ src: 'https://example.test/image.png', mimeType: 'image/png' }],
      meta: { modelKey: 'flux31Image', seed: 100 + calls.length, flux31Mode: payload.flux31Mode } };
  } };
  const result = await generateComfyViaFirebase({ modelKey: 'flux31Image', prompt: 'A ceramic cup', aspectRatio: '7:5',
    resolution: '4k', count: 2, flux31Mode: 'fast', requestId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' }, { session, storage, sleep: async () => {} });
  assert.equal(result.images.length, 2);
  assert.deepEqual(calls.map(call => call.name), ['comfyCloudSubmit', 'comfyCloudSubmit']);
  for (const { payload } of calls) {
    assert.equal(payload.flux31Mode, 'fast');
    assert.equal(payload.aspectRatio, '7:5');
    assert.equal(payload.resolution, '4k');
    assert.equal(Object.hasOwn(payload, 'seed'), false);
  }
  assert.equal(calls[1].payload.previousSeed, 101);
});
