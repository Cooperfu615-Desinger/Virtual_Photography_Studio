const test = require('node:test');
const assert = require('node:assert/strict');
const { buildComfyWorkflow, parseComfyJob, submitComfyJob } = require('../src/comfyCloud');
const { readComfyQuota } = require('../src/comfyQuota');

const input = (extra = {}) => ({ modelKey: 'flux31Image', prompt: 'A ceramic cup', aspectRatio: '9:16', resolution: '1k', count: 1, ...extra });

test('FLUX 3.1 uses the exported partner graph and keeps its model parameters separate', () => {
  const { workflow, meta } = buildComfyWorkflow(input(), 42);
  assert.equal(workflow['1'].class_type, 'Flux31ImageNode');
  assert.deepEqual(workflow['1'].inputs, { prompt: 'A ceramic cup', mode: 'quality', aspect_ratio: '9:16',
    resolution: '1K', grounding: 'auto', seed: 42, safety_tolerance: 4 });
  assert.equal(workflow['2'].class_type, 'SaveImageAdvanced');
  assert.deepEqual(workflow['2'].inputs.images, ['1', 0]);
  assert.equal(meta.width, null);
  assert.equal(meta.height, null);
  const result = parseComfyJob({ id: 'job', status: 'succeeded', outputs: [
    { type: 'image', node_id: '2', id: 'final', content_type: 'image/png' },
    { type: 'image', node_id: '1', id: 'other', content_type: 'image/png' },
  ] }, meta);
  assert.deepEqual(result.images.map(image => image.assetId), ['final']);
});

test('all text-to-image sizes, ratios and modes map to the partner node', () => {
  const ratios = ['auto', '21:9', '2:1', '16:9', '3:2', '7:5', '4:3', '5:4', '1:1', '4:5', '3:4', '5:7', '2:3', '9:16', '1:2', '9:21'];
  for (const aspectRatio of ratios) for (const resolution of ['1k', '1.5k', '2k', '2.5k', '3.5k', '4k']) {
    for (const flux31Mode of ['quality', 'fast']) {
      const { workflow, meta } = buildComfyWorkflow(input({ aspectRatio, resolution, flux31Mode }), 4294967295);
      assert.equal(workflow['1'].inputs.aspect_ratio, aspectRatio);
      assert.equal(workflow['1'].inputs.resolution, resolution.toUpperCase());
      assert.equal(workflow['1'].inputs.mode, flux31Mode);
      assert.equal(workflow['1'].inputs.seed, 4294967295);
      assert.equal(meta.flux31Mode, flux31Mode);
      assert.equal(meta.width, null);
      assert.equal(meta.height, null);
    }
  }
});

test('invalid FLUX 3.1 requests are rejected before claiming or submitting a job', async () => {
  let claimed = false;
  for (const values of [{ aspectRatio: '7:9' }, { aspectRatio: 'match image 1' }, { resolution: '8k' },
    { flux31Mode: 'high' }, { seed: 4294967296 }]) {
    await assert.rejects(submitComfyJob({ apiKey: 'unused', payload: { ...input(values),
      requestId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' }, store: { claim: () => { claimed = true; } } }));
  }
  assert.equal(claimed, false);
  assert.throws(() => buildComfyWorkflow(input({ modelKey: 'krea3', flux31Mode: 'fast' }), 42), /FLUX 3.1/);
});

test('FLUX 3.1 uses partner pricing without inferring a cost from GPU time', async () => {
  const quota = await readComfyQuota({ apiKey: 'unused', payload: input(), records: [],
    fetchImpl: async () => ({ ok: true, json: async () => ({ summary: { balance: { currency: 'USD', amount_micros: 100 } } }) }) });
  assert.equal(quota.estimatedImages, null);
  assert.equal(quota.estimateUnavailableReason, 'partnerPricing');
});

test('FLUX references use root-level image slots, owned sources and the original order', async () => {
  const ids = Array.from({ length: 10 }, (_, i) => i + 'aaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee');
  const store = { get: async () => null, claim: async () => ({ claimed: true }), update: async () => {} };
  const sourceStore = { get: async id => ({ kind: 'source', assetId: id }) };
  const payload = input({ requestId: ids[0], referenceSourceIds: ids });
  let body;
  const args = { apiKey: 'mock', store, sourceStore, payload, fetchImpl: async (_, opts) => {
    body = JSON.parse(opts.body);
    return { ok: true, json: async () => ({ id: ids[1], status: 'queued' }) };
  } };
  await submitComfyJob(args);
  for (const [i, id] of ids.entries()) {
    const key = String(i + 10);
    assert.deepEqual(body.workflow['1'].inputs['images.image_' + (i + 1)], [key, 0]);
    assert.equal(body.workflow[key].inputs.image.info.id, id);
  }
  await assert.rejects(submitComfyJob({ ...args, sourceStore: { get: async () => null } }), /找不到/);
  await assert.rejects(submitComfyJob({ ...args, payload: { ...payload, referenceSourceIds: [...ids, ids[0]] } }), /參考圖片/);
});
