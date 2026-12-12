const { isDeepStrictEqual } = require('node:util');
const { createHash } = require('node:crypto');
const { buildComfyWorkflow } = require('./comfyCloud');
const { getComfyModel } = require('./comfyModels');

// Official Cloud rates verified 2026-10-05. This is an estimate, not billed cost.
const { seedream55Price } = require('../shared/seedream55.mjs');
const CREDITS_PER_USD = 211;
const CREDITS_PER_SECOND = 0.266;
const MIN_SAMPLES = 3;
const MAX_SAMPLES = 8;
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

function quotaSelection(payload = {}) {
  getComfyModel(payload.modelKey);
  if ((!['seedream55', 'minimaxH3Image', 'flux31Image'].includes(payload.modelKey) && !['1k', '2k'].includes(payload.resolution)) || !payload.aspectRatio) {
    throw new Error('不支援的 Comfy Cloud 額度查詢設定');
  }
  return buildComfyWorkflow({ modelKey: payload.modelKey, resolution: payload.resolution,
    aspectRatio: payload.aspectRatio, ...(payload.modelKey === 'seedream55' ? { customWidth: payload.customWidth, customHeight: payload.customHeight } : {}), loraStrength: payload.loraStrength, count: 1, prompt: 'quota reference' }, 0);
}

function normalizeWorkflow(workflow, modelKey) {
  if (!workflow || typeof workflow !== 'object' || Array.isArray(workflow)) return null;
  const copy = structuredClone(workflow);
  for (const node of Object.values(copy)) {
    if (!node || typeof node !== 'object') return null;
    delete node._meta;
  }
  const model = getComfyModel(modelKey);
  const text = copy[model.textNode]?.inputs;
  const sampler = copy[model.seedNode]?.inputs;
  if (!text || !sampler) return null;
  text[model.textKey] = '';
  sampler[model.seedKey] = 0;
  return copy;
}

function balanceCredits(body) {
  const balance = body?.summary?.balance;
  // This API's balance is cents despite the _micros suffix; missing is not zero.
  if (balance?.currency !== 'USD' || typeof balance.amount_micros !== 'number'
    || !Number.isFinite(balance.amount_micros)) return null;
  return balance.amount_micros / 100 * CREDITS_PER_USD;
}

async function readComfyQuota({ apiKey, payload, records, fetchImpl = fetch, now = Date.now, readBalance = load => load() }) {
  const { workflow, meta } = quotaSelection(payload);
  const partnerPrice = meta.modelKey === 'seedream55' ? seedream55Price(payload, payload.referenceCount ?? 0) : null;
  async function get(path, v2 = false) {
    const response = await fetchImpl(`https://cloud.comfy.org${path}`, {
      method: 'GET', redirect: 'error', signal: AbortSignal.timeout(6000),
      headers: v2 ? { Authorization: `Bearer ${apiKey}` } : { 'X-API-Key': apiKey },
    });
    if (!response.ok) throw new Error(`Comfy Cloud 查詢失敗（HTTP ${response.status}）`);
    return response.json();
  }
  const { credits, checkedAt } = await readBalance(async () => ({
    credits: balanceCredits(await get('/api/billing/usage/timeseries?months=1&group_by=product&granularity=month')),
    checkedAt: now(),
  }));
  if (partnerPrice !== null) {
    const creditsPerImage = partnerPrice * CREDITS_PER_USD;
    return { credits, creditsPerImage, estimatedImages: credits === null ? null : Math.floor(Math.max(0, credits) / creditsPerImage), sampleCount: 0, checkedAt, estimateSource: 'partnerPrice', rateDate: '2026-11-20' };
  }
  // Partner calls have per-image fees; execution time is not their billed cost.
  if (getComfyModel(meta.modelKey).partnerPricing) return {
    selection: { modelKey: meta.modelKey, resolution: meta.resolution, aspectRatio: meta.aspectRatio },
    credits, estimatedImages: null, creditsPerImage: null, sampleCount: 0,
    minimumSamples: MIN_SAMPLES, sampleReadFailed: false,
    estimateUnavailableReason: 'partnerPricing', checkedAt, rateDate: '2026-10-05',
  };
  const reference = normalizeWorkflow(workflow, meta.modelKey);
  const seen = new Set();
  const candidates = records.filter((r) => {
    if (!uuid.test(r.jobId) || seen.has(r.jobId) || r.meta?.modelKey !== meta.modelKey
      || r.meta?.resolution !== meta.resolution || r.meta?.aspectRatio !== meta.aspectRatio
      || r.meta?.width !== meta.width || r.meta?.height !== meta.height
      || r.meta?.loraStrength !== meta.loraStrength) return false;
    seen.add(r.jobId);
    return true;
  }).slice(0, MAX_SAMPLES);
  const times = [];
  let sampleReadFailed = false;
  for (let i = 0; i < candidates.length; i += 4) {
    await Promise.all(candidates.slice(i, i + 4).map(async ({ jobId }) => {
      try {
        const job = await get(`/api/v2/jobs/${jobId}`, true);
        const ms = job.metrics?.execution_ms;
        const outputNode = getComfyModel(meta.modelKey).outputNode;
        if (job.id !== jobId || job.status !== 'succeeded' || job.error
          || typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0 || ms > 3600000
          || !Array.isArray(job.outputs) || job.outputs.filter(o => o.type === 'image' && o.node_id === outputNode).length !== 1) return;
        const saved = await get(`/api/v2/jobs/${jobId}/workflow`, true);
        if (saved.format !== 'api' || !isDeepStrictEqual(normalizeWorkflow(saved.workflow, meta.modelKey), reference)) return;
        times.push(ms / 1000);
      } catch {
        sampleReadFailed = true;
      }
    }));
  }
  const meanSeconds = times.length ? times.reduce((a, b) => a + b, 0) / times.length : null;
  const creditsPerImage = meanSeconds === null ? null : meanSeconds * CREDITS_PER_SECOND;
  const estimatedImages = credits !== null && times.length >= MIN_SAMPLES && !sampleReadFailed
    ? Math.floor(Math.max(0, credits) / creditsPerImage) : null;
  return { selection: { modelKey: meta.modelKey, resolution: meta.resolution, aspectRatio: meta.aspectRatio,
    ...(meta.loraStrength !== undefined ? { loraStrength: meta.loraStrength } : {}) },
    credits, estimatedImages, sampleCount: times.length, minimumSamples: MIN_SAMPLES,
    creditsPerImage, sampleReadFailed, checkedAt, rateDate: '2026-10-05' };
}

// In-memory, bounded, per-user cache also coalesces simultaneous panel requests.
function createQuotaReader({ now = Date.now } = {}) {
  const cache = new Map();
  async function cached(key, load) {
    const previous = cache.get(key);
    if (previous && now() - previous.at < 30000) return previous.promise;
    if (cache.size >= 64) cache.delete(cache.keys().next().value);
    const entry = { at: now() };
    entry.promise = Promise.resolve().then(load);
    cache.set(key, entry);
    try { return await entry.promise; } catch (error) {
      if (cache.get(key) === entry) cache.delete(key);
      throw error;
    }
  }
  return async options => {
    const { meta } = quotaSelection(options.payload);
    const account = [options.uid, createHash('sha256').update(options.apiKey).digest('hex')];
    // Partner prices depend on the current dimensions and references. Only the
    // balance and its original timestamp may be shared between requests.
    if (getComfyModel(meta.modelKey).partnerPricing) {
      return readComfyQuota({ ...options, now, readBalance: load => cached(JSON.stringify(account), load) });
    }
    // GPU estimates depend on matching recent workflows, including LoRA settings.
    return cached(JSON.stringify([...account, meta]), async () =>
      readComfyQuota({ ...options, now, records: await options.listRecords() }));
  };
}

module.exports = { balanceCredits, normalizeWorkflow, quotaSelection, readComfyQuota, createQuotaReader };
