// The card codec is a display projection. Migration and cloud comparisons must
// keep the source object, including fields unknown to this version of the app.
export const SOURCE_KEYS = ['vps.favorites', 'vps.prompts', 'vps.viewMode', 'vps.savedCardsMigration'];
export const PERSISTENCE_MARKER = 'vps.savedCardsPersistence';

export function canonical(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string'
      || Number.isFinite(value)) return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + Array.from(value, canonical).join(',') + ']';
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) throw new Error('Invalid JSON value');
  return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}';
}

export async function digest(text) {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
}

export function readSource(storage) {
  return Object.fromEntries(SOURCE_KEYS.map(key => [key, storage.getItem(key)]));
}

export async function captureSource(raw) {
  const hashes = {};
  for (const key of SOURCE_KEYS) {
    if (raw[key] !== null && typeof raw[key] !== 'string') throw new Error('Missing source value');
    hashes[key] = raw[key] === null ? null : await digest(raw[key]);
  }
  return { raw, hashes };
}

function idOf(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  return Object.hasOwn(item, 'v') ? item.i : item.id;
}

export async function cardRecord(payload) {
  const cardId = idOf(payload);
  if (typeof cardId !== 'string' || !cardId) throw new Error('invalid-id');
  if (Object.hasOwn(payload, 'v') && ![2, 3, 4].includes(payload.v)) throw new Error('unknown-version');
  if (payload.i && payload.i !== cardId) throw new Error('mismatched-id');
  const notices = Object.hasOwn(payload, 'v') ? payload.an : payload.accessoryRestoreNotices;
  if (notices != null && !Array.isArray(notices)) throw new Error('invalid-notices');
  const payloadHash = await digest(canonical(payload));
  let cloudHash = payloadHash;
  if (Object.hasOwn(payload, 'cloudUpdatedAt')) {
    const body = { ...payload };
    delete body.cloudUpdatedAt;
    cloudHash = await digest(canonical(body));
  }
  return { cardId, payload, payloadHash, cloudHash };
}

export async function inspectSource({ raw }) {
  const issues = [];
  function rows(source) {
    if (raw[source] === null) return [];
    try {
      const arr = JSON.parse(raw[source]);
      if (Array.isArray(arr)) return arr.map((payload, index) => ({ source, index, payload }));
      issues.push({ source, reason: 'wrong-shape' });
    } catch {
      issues.push({ source, reason: 'invalid-json' });
    }
    return [];
  }
  if (raw['vps.favorites'] === null && raw['vps.prompts'] === null &&
      (raw['vps.viewMode'] !== null || raw['vps.savedCardsMigration'] !== null)) {
    issues.push({ source: 'storage', reason: 'marker-without-data' });
  } else if (raw['vps.savedCardsMigration'] !== null && raw['vps.savedCardsMigration'] !== 'feed-to-favorites-v1') {
    issues.push({ source: 'vps.savedCardsMigration', reason: 'unknown-migration' });
  }
  const favorites = rows('vps.favorites');
  const feed = rows('vps.prompts');
  const feedIds = new Set(feed.map(row => idOf(row.payload)));
  const wanted = new Set();
  for (const { source, index, payload } of favorites) {
    if (typeof payload !== 'string') continue;
    wanted.add(payload);
    if (!feedIds.has(payload)) issues.push({ source, index, cardId: payload, reason: 'missing-id-only' });
  }
  const candidates = [
    ...favorites.filter(row => typeof row.payload !== 'string'),
    ...feed.filter(row => wanted.has(idOf(row.payload))),
    ...feed.filter(row => !wanted.has(idOf(row.payload))),
  ];
  const seen = new Map();
  const records = [];
  for (const { source, index, payload } of candidates) {
    let row;
    try {
      row = await cardRecord(payload);
    } catch (error) {
      if (!['invalid-id', 'unknown-version', 'mismatched-id', 'invalid-notices'].includes(error.message)) throw error;
      issues.push({ source, index, reason: error.message });
      continue;
    }
    if (seen.has(row.cardId)) {
      if (seen.get(row.cardId) !== row.payloadHash) {
        issues.push({ source, index, cardId: row.cardId, reason: 'duplicate-conflict' });
      }
      continue;
    }
    seen.set(row.cardId, row.payloadHash);
    records.push({ ...row, orderKey: records.length, localRevision: 0, targetUid: null, legacy: true });
  }
  return { records, issues };
}

// Called inside each Firestore transaction, including retries. The expected
// hash belongs to this exact operation, never to a later UI projection.
export async function compareRemote(op, remote) {
  if (!op?.targetUid || !op.cardId || !['upsert', 'delete'].includes(op.type) ||
      !(op.expectedRemoteHash === null || /^[a-f0-9]{64}$/.test(op.expectedRemoteHash))) {
    throw new Error('Invalid sync operation');
  }
  const current = remote === null ? null : await cardRecord(remote);
  const target = op.type === 'delete' ? null : await cardRecord(op.payload);
  if ((current && current.cardId !== op.cardId) || (target && target.cardId !== op.cardId)) {
    throw new Error('Cloud card ID mismatch');
  }
  const remoteHash = current?.cloudHash ?? null;
  if (remoteHash === (target?.cloudHash ?? null)) return 'ack';
  // A missing new document after an uncertain dispatch is ambiguous: another
  // device could already have deleted it. Never recreate it on a blind retry.
  if (op.type === 'upsert' && op.hasPriorDispatch && remoteHash === null) return 'conflict';
  return remoteHash === op.expectedRemoteHash ? 'write' : 'conflict';
}
