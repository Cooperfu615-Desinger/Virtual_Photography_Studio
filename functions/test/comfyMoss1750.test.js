const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildComfyWorkflow, submitComfyJob } = require('../src/comfyCloud');
const { getProviderModelContract } = require('../src/providerContract');
const { readComfyQuota } = require('../src/comfyQuota');

const base = 'mossImageSftInt8';
const old = 'mossImageSftInt8Lora';
const focused = 'mossImageSftInt8Lora1750';
const filename = 'axiomofmind__Moss-image-nsfw-uncensored-lora__MOSS-Image-NSFW-Uncensored-LoRA-ComfyUI.safetensors';
const prompt = 'A ceramic cup.\nSoft window light.';
const payload = modelKey => ({ modelKey, prompt, aspectRatio: '4:5', resolution: '1k', count: 1 });

test('focused MOSS adds only its own fixed LoRA while preserving the old version', () => {
  const original = buildComfyWorkflow(payload(old), 42);
  const newer = buildComfyWorkflow(payload(focused), 42);
  const expected = structuredClone(original.workflow);
  expected['18:25'].inputs.lora_name = filename;
  expected['18:25'].inputs.strength_model = 0.8;
  assert.deepEqual(newer.workflow, expected);
  assert.equal(newer.workflow['18:4'].inputs.text, `moss_xvstyle\n${prompt}`);
  assert.equal(newer.workflow['18:5'].inputs.text, '');
  assert.equal(original.workflow['18:25'].inputs.strength_model, 0.7);
  assert.notEqual(original.workflow['18:25'].inputs.lora_name, filename);
  assert.equal(newer.meta.modelKey, focused);
  assert.deepEqual(getProviderModelContract('comfyCloud', focused).model.aspectRatios,
    getProviderModelContract('comfyCloud', old).model.aspectRatios);
  assert.equal(buildComfyWorkflow({ ...payload(focused), prompt: `moss_xvstyle\n${prompt}` }, 42).workflow['18:4'].inputs.text, `moss_xvstyle\n${prompt}`);
  assert.equal(buildComfyWorkflow(payload(base), 42).workflow['18:4'].inputs.text, prompt);
  assert.throws(() => buildComfyWorkflow({ ...payload(focused), loraStrength: 0.5 }, 42), /不支援/);
  for (const aspectRatio of ['1:1', '4:3', '3:4', '16:9', '9:16', '4:5']) {
    const originalRatio = buildComfyWorkflow({ ...payload(old), aspectRatio }, 123);
    const focusedRatio = buildComfyWorkflow({ ...payload(focused), aspectRatio }, 123);
    assert.deepEqual(focusedRatio.workflow['18:6'], originalRatio.workflow['18:6']);
    assert.equal(focusedRatio.workflow['18:7'].inputs.seed, 123);
  }
  assert.throws(() => buildComfyWorkflow({ ...payload(focused), resolution: '2k' }, 42), /解析度/);
  assert.throws(() => buildComfyWorkflow({ ...payload(focused), count: 2 }, 42), /每個任務固定一張/);
});

test('focused MOSS is sent with its own fixed model and seed without accepting arbitrary overrides', async () => {
  const id = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  let record; let sent;
  const store = { claim: async (_, value) => { record = value; return { claimed: true }; },
    update: async (_, value) => { record = { ...record, ...value }; } };
  await submitComfyJob({ apiKey: 'secret', store, payload: { ...payload(focused), requestId: id, seed: 42,
    negativePrompt: 'untrusted', lora_name: 'untrusted.safetensors', strength_model: 9 },
  fetchImpl: async (_, options) => { sent = JSON.parse(options.body); return { ok: true, json: async () => ({ id, status: 'queued' }) }; } });
  assert.equal(sent.workflow['18:25'].inputs.lora_name, filename);
  assert.equal(sent.workflow['18:25'].inputs.strength_model, 0.8);
  assert.equal(sent.workflow['18:4'].inputs.text, `moss_xvstyle\n${prompt}`);
  assert.equal(sent.workflow['18:5'].inputs.text, '');
  assert.equal(sent.workflow['18:7'].inputs.seed, 42);
  assert.equal(record.meta.modelKey, focused);
});

test('quota samples for the old and focused MOSS variants stay separate', async () => {
  const built = [old, focused].map(modelKey => buildComfyWorkflow(payload(modelKey), 42));
  const ids = Array.from({ length: 6 }, (_, index) => `aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeee${index}`);
  const records = ids.map((jobId, index) => ({ jobId, meta: built[index < 3 ? 0 : 1].meta }));
  let requests = [];
  const fetchImpl = async url => {
    requests.push(url);
    const index = ids.findIndex(id => url.includes(id));
    const body = url.includes('/billing/') ? { summary: { balance: { currency: 'USD', amount_micros: 100 } } }
      : url.endsWith('/workflow') ? { format: 'api', workflow: built[index < 3 ? 0 : 1].workflow }
        : { id: ids[index], status: 'succeeded', metrics: { execution_ms: index < 3 ? 10000 : 20000 }, outputs: [{ type: 'image', node_id: '9' }] };
    return { ok: true, json: async () => body };
  };
  for (const [modelKey, expectedCredits] of [[old, 2.66], [focused, 5.32]]) {
    requests = [];
    const result = await readComfyQuota({ apiKey: 'fixture', payload: payload(modelKey), records, fetchImpl });
    assert.equal(result.sampleCount, 3);
    assert.equal(result.creditsPerImage, expectedCredits);
    const otherIds = modelKey === old ? ids.slice(3) : ids.slice(0, 3);
    assert.ok(!requests.some(url => otherIds.some(id => url.includes(id))));
  }
});
