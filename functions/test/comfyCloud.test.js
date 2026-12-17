const assert = require('node:assert/strict');
const { test } = require('node:test');
const { buildComfyWorkflow, parseComfyJob, submitComfyJob, readComfyJob } = require('../src/comfyCloud');
const requestId = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
const payload = { requestId, modelKey: 'zImageTurbo', prompt: 'Exact prompt\n--ar 4:5', aspectRatio: '4:5', count: 1, resolution: '1k' };
const response = (body, status = 201) => ({ ok: status < 400, status, json: async () => body });
function makeStore() {
  const records = new Map();
  return {
    claim: async (id, record) => { if (records.has(id)) return { claimed: false }; records.set(id, record); return { claimed: true }; },
    update: async (id, record) => records.set(id, { ...records.get(id), ...record }),
    get: async (id) => records.get(id),
  };
}

test('both exported workflows retain sampling and model settings, bypass rewriting and LoRA', () => {
  for (const modelKey of ['zImageTurbo', 'qwenImage21']) {
    for (const aspectRatio of ['1:1', '4:3', '3:4', '16:9', '9:16', '4:5']) {
      for (const resolution of ['1k', '2k']) {
        const { workflow, meta } = buildComfyWorkflow({ ...payload, modelKey, aspectRatio, resolution }, 12345);
        const [a, b] = aspectRatio.split(':').map(Number);
        assert.equal(meta.width / meta.height, a / b);
        assert.equal(meta.width % 8, 0); assert.equal(meta.height % 8, 0);
        assert.ok(Math.abs(meta.width * meta.height / (resolution === '2k' ? 4194304 : 1048576) - 1) < 0.13);
        assert.ok(!Object.values(workflow).some((node) => /Lora|TextGenerate|Switch/.test(node.class_type)));
        const z = modelKey === 'zImageTurbo';
        assert.equal(workflow[z ? '57:27' : '459:452'].inputs[z ? 'text' : 'prompt'], payload.prompt);
        assert.equal(workflow[z ? '57:3' : '459:458'].inputs.steps, z ? 8 : 25);
        assert.equal(workflow[z ? '57:3' : '459:458'].inputs.seed, 12345);
        for (const node of Object.values(workflow)) for (const value of Object.values(node.inputs)) {
          if (Array.isArray(value)) assert.ok(workflow[value[0]], `missing link ${value[0]}`);
        }
      }
    }
  }
  assert.throws(() => buildComfyWorkflow({ ...payload, count: 2 }), /一張/);
  assert.throws(() => buildComfyWorkflow({ ...payload, aspectRatio: 'unknown' }), /比例/);
});

test('paid submission has one claim and duplicate requests only query the same job', async () => {
  const store = makeStore(); const calls = [];
  const fetchImpl = async (url, options) => { calls.push({ url, options }); return response({ id: 'job1', status: 'queued', urls: { self: 'http://cloud.comfy.org/api/v2/jobs/job1' } }); };
  const first = await submitComfyJob({ apiKey: 'test-secret', payload, store, fetchImpl });
  await submitComfyJob({ apiKey: 'test-secret', payload, store, fetchImpl });
  assert.equal(first.jobId, 'job1');
  assert.deepEqual(calls.map((call) => call.options.method), ['POST', 'GET']);
  assert.equal(calls[1].url, 'https://cloud.comfy.org/api/v2/jobs/job1');
  assert.equal((await store.get(requestId)).self, calls[1].url);
  assert.equal(calls[0].options.headers['Idempotency-Key'], requestId);
  assert.equal(calls[0].options.headers.Authorization, 'Bearer test-secret');
  assert.deepEqual(Object.keys(JSON.parse(calls[0].options.body)), ['workflow']);
});

test('lost submission response remains uncertain and never reposts', async () => {
  const store = makeStore(); let calls = 0;
  const fetchImpl = async () => { calls += 1; throw new Error('timeout'); };
  await assert.rejects(submitComfyJob({ apiKey: 'key', payload, store, fetchImpl }), /timeout/);
  const result = await submitComfyJob({ apiKey: 'key', payload, store, fetchImpl });
  assert.equal(result.status, 'uncertain'); assert.equal(calls, 1);
  await assert.rejects(readComfyJob({ apiKey: 'key', requestId, store: makeStore(), fetchImpl }), /找不到/);
});

test('output parsing keeps final asset identity and diagnostics without exposing content URLs or retention as signed expiry', () => {
  const output = { type: 'image', node_id: '461', url: 'https://assets.example/image.png', content_type: 'image/png', id: 'asset1', url_expires_at: '2026-10-05T00:00:00Z' };
  const result = parseComfyJob({ id: 'job1', status: 'succeeded', outputs: [output, { ...output, node_id: 'other' }, { ...output, url: 'http://unsafe' }], error: null }, { modelKey: 'qwenImage21' });
  assert.equal(result.images.length, 2); assert.equal(result.images[0].assetId, 'asset1');
  assert.equal(result.images[0].src, undefined);
  assert.equal(result.images[0].expiresAt, undefined);
  assert.equal(parseComfyJob({ id: 'job1', status: 'failed', error: { message: 'Node failed' } }, { modelKey: 'qwenImage21' }).errors[0], 'Node failed');
});

test('recovery ignores a legacy self link and sends the credential only to the fixed HTTPS job endpoint', async () => {
  for (const self of ['http://cloud.comfy.org/api/v2/jobs/job1', 'https://evil.example/jobs/1']) {
    const store = makeStore();
    await store.claim(requestId, { jobId: 'job1', self, meta: { modelKey: 'zImageTurbo' } });
    const result = await readComfyJob({ apiKey: 'key', requestId, store, fetchImpl: async (url, options) => {
      assert.equal(url, 'https://cloud.comfy.org/api/v2/jobs/job1');
      assert.equal(options.method, 'GET');
      assert.equal(options.redirect, 'error');
      return response({ id: 'job1', status: 'running' });
    } });
    assert.equal(result.status, 'running');
  }
});

test('malformed stored IDs cannot redirect authenticated requests', async () => {
  for (const jobId of ['..', 'a/b', '%2e%2e', 'id?query', 'id#fragment', ['job1']]) {
    const store = makeStore();
    await store.claim(requestId, { jobId });
    await assert.rejects(readComfyJob({ apiKey: 'key', requestId, store, fetchImpl: assert.fail }), /任務識別碼/);
  }
});

test('definitive HTTP errors finish tracking without retrying', async () => {
  const rejectedStore = makeStore();
  await assert.rejects(submitComfyJob({ apiKey: 'key', payload, store: rejectedStore, fetchImpl: async () => response({}, 422) }), /422/);
  assert.equal((await readComfyJob({ apiKey: 'key', requestId, store: rejectedStore })).status, 'rejected');
});

test('expired jobs finish tracking and GET uses only the stored provider job', async () => {
  const store = makeStore();
  await store.claim(requestId, { jobId: 'job1', self: 'https://cloud.comfy.org/api/v2/jobs/job1', meta: { seed: 7 } });
  const result = await readComfyJob({ apiKey: 'key', requestId, store, fetchImpl: async () => response({}, 410) });
  assert.equal(result.status, 'expired'); assert.equal(result.meta.seed, 7);
  await assert.rejects(readComfyJob({ apiKey: 'key', requestId, store, fetchImpl: async () => response({ id: 'other', status: 'queued' }) }), /ID 不一致/);
});

test('successful jobs resolve asset metadata to fresh signed URLs without exposing authenticated content routes', async () => {
  const store = makeStore(); const calls = [];
  const id = '11111111-2222-3333-4444-555555555555';
  await store.claim(requestId, { jobId: 'job1', meta: { modelKey: 'zImageTurbo' } });
  const job = { id: 'job1', status: 'succeeded', outputs: [{ id, node_id: '9', type: 'image', content_type: 'image/png', url: `https://cloud.comfy.org/api/v2/assets/${id}/content`, url_expires_at: '2026-11-04T00:00:00Z' }] };
  const asset = { id, url: 'https://storage.example/image.png?signature=temporary', content_type: 'image/png', url_expires_at: '2026-10-05T01:00:00Z' };
  const fetchImpl = async (url, options) => { calls.push({ url, options }); return response(url.includes('/assets/') ? asset : job); };
  const result = await readComfyJob({ apiKey: 'test-key', requestId, store, fetchImpl });
  assert.equal(result.images[0].src, asset.url);
  assert.equal(result.images[0].expiresAt, asset.url_expires_at);
  assert.equal(calls[1].url, `https://cloud.comfy.org/api/v2/assets/${id}`);
  assert.equal(calls[1].options.headers.Authorization, 'Bearer test-key');
  asset.url = job.outputs[0].url;
  await assert.rejects(readComfyJob({ apiKey: 'test-key', requestId, store, fetchImpl }), /下載網址/);
  asset.url = 'http://unsafe.example/image.png';
  await assert.rejects(readComfyJob({ apiKey: 'test-key', requestId, store, fetchImpl }), /下載網址/);
  assert.equal((await store.get(requestId)).jobId, 'job1');
});

test('a download URL lookup failure retains the paid job and recovery never resubmits', async () => {
  const store = makeStore(); const calls = [];
  const id = '11111111-2222-3333-4444-555555555555';
  const job = { id: 'job1', status: 'succeeded', outputs: [{ id, node_id: '9', type: 'image', content_type: 'image/png' }] };
  let failAsset = true;
  const fetchImpl = async (url, options) => {
    calls.push(options.method);
    if (!url.includes('/assets/')) return response(job);
    return failAsset ? response({}, 503) : response({ id, content_type: 'image/png', url: 'https://storage.example/image.png', url_expires_at: null });
  };
  await assert.rejects(submitComfyJob({ apiKey: 'key', payload, store, fetchImpl }), /503/);
  assert.equal((await store.get(requestId)).phase, 'submitted');
  failAsset = false;
  const result = await submitComfyJob({ apiKey: 'key', payload, store, fetchImpl });
  assert.equal(result.images[0].src, 'https://storage.example/image.png');
  assert.equal(calls.filter((method) => method === 'POST').length, 1);
});

test('live Cloud image output may omit MIME; final node and Asset metadata still identify the image', async () => {
  const id = '11111111-2222-3333-4444-555555555555';
  const output = { id, node_id: '9', type: 'image', content_type: '' };
  const job = { id: 'job1', status: 'succeeded', outputs: [output] };
  assert.equal(parseComfyJob(job, { modelKey: 'zImageTurbo' }).images.length, 1);
  assert.equal(parseComfyJob({ ...job, outputs: [{ ...output, node_id: 'preview' }] }, { modelKey: 'zImageTurbo' }).images.length, 0);
  assert.equal(parseComfyJob({ ...job, outputs: [{ ...output, content_type: 'text/plain' }] }, { modelKey: 'zImageTurbo' }).images.length, 0);
  const store = makeStore();
  await store.claim(requestId, { jobId: 'job1', meta: { modelKey: 'zImageTurbo' } });
  const asset = { id, content_type: '', file_path: 'output/z-image-turbo_00001_.png', url: 'https://storage.example/image.png' };
  const fetchImpl = async (url) => response(url.includes('/assets/') ? asset : job);
  const result = await readComfyJob({ apiKey: 'key', requestId, store, fetchImpl });
  assert.equal(result.images[0].mimeType, 'image/png');
  asset.content_type = 'text/plain';
  await assert.rejects(readComfyJob({ apiKey: 'key', requestId, store, fetchImpl }), /下載網址/);
  asset.content_type = ''; asset.file_path = 'output/unknown.bin';
  await assert.rejects(readComfyJob({ apiKey: 'key', requestId, store, fetchImpl }), /下載網址/);
});

test('Seedream binds an owned face source once and replay does not reupload or resubmit', async () => {
  const store = makeStore();
  const sourceStore = makeStore();
  const faceSourceId = 'bbbbbbbb-cccc-dddd-eeee-ffffffffffff';
  const input = { ...payload, modelKey: 'seedream5Pro', faceSourceId };
  const calls = [];
  const fetchImpl = async (_url, options) => {
    calls.push(options);
    return response({ id: 'face-job', status: 'queued' });
  };
  const submit = () => submitComfyJob({ apiKey: 'key', store, sourceStore, fetchImpl, payload: input });
  await assert.rejects(submit(), /找不到此帳號/);
  assert.equal(calls.length, 0);
  await sourceStore.claim(faceSourceId, { kind: 'source', assetId: requestId });
  await submit();
  const graph = JSON.parse(calls[0].body).workflow;
  assert.deepEqual(graph['3'].inputs['model.images.image_1'], ['4', 0]);
  assert.equal(graph['3'].inputs['model.thinking'], true);
  assert.equal(graph['4'].inputs.image.info.id, requestId);
  assert.ok(graph['3'].inputs.prompt.endsWith(payload.prompt));
  await submit();
  assert.deepEqual(calls.map(call => call.method), ['POST', 'GET']);
});

test('Noct Q V4 uses the imported research checkpoint independently of Qwen and its adapters', () => {
  const input = { ...payload, modelKey: 'noctQV4', aspectRatio: '2:3' };
  const { workflow, meta } = buildComfyWorkflow(input, 123);
  assert.deepEqual([meta.modelKey, meta.width, meta.height, meta.seed], ['noctQV4', 1024, 1536, 123]);
  assert.equal(workflow['459:451'].inputs.unet_name, 'Noctaluna__Noct-Q-Uncensored-Qwen-Image-21__NoctQ_V4_int8_convrot.safetensors');
  assert.equal(workflow['459:452'].inputs.prompt, input.prompt);
  assert.ok(workflow['459:452'].inputs.negative_prompt);
  const sampler = workflow['459:458'].inputs;
  assert.deepEqual(sampler.model, ['459:451', 0]);
  assert.deepEqual([sampler.cfg, sampler.steps, sampler.sampler_name, sampler.scheduler], [3, 25, 'euler', 'simple']);
  assert.ok(!Object.values(workflow).some(node => /Cache|Lora|LoadImage/.test(node.class_type)));
  assert.throws(() => buildComfyWorkflow({ ...input, loraStrength: 0.7 }));
  assert.throws(() => buildComfyWorkflow({ ...input, aspectRatio: '21:9' }));
  const stock = buildComfyWorkflow({ ...payload, modelKey: 'qwenImage21' }, 123).workflow;
  assert.equal(stock['459:458'].inputs.cfg, 1);
  assert.equal(stock['459:452'].inputs.negative_prompt, '');
  assert.ok(stock['459:480']);
});
