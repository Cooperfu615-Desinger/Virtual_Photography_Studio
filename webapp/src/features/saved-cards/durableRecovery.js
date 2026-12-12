import { canonical, cardRecord, captureSource, digest, readSource } from './durableRecords.js';
import { openDatabase, result, STORES, transact } from './durableStore.js';

const FORMAT = 'vps-saved-cards-recovery';
const RESTORE_PREFIX = 'vps-saved-cards-recovery-test-';

async function readEntries(db) {
  return transact(db, STORES, 'readonly', async stores => {
    const entries = {};
    for (const name of STORES) {
      const keys = await result(stores[name].getAllKeys());
      const values = await result(stores[name].getAll());
      entries[name] = keys.flatMap((key, index) => {
        // Leases are process lifetime coordination, never data to replay.
        if (name === 'meta' && String(key).startsWith('lease:')) return [];
        return [[key, values[index]]];
      });
    }
    return entries;
  });
}

export async function recoveryBlob(db, storage, drafts, lastRead) {
  const data = {
    format: FORMAT, version: 1, restoreStatus: 'backup-only',
    drafts: JSON.parse(JSON.stringify(drafts)), entries: null,
  };
  try {
    data.source = await captureSource(readSource(storage));
  } catch (error) {
    data.sourceError = error.name;
  }
  if (db) {
    try { data.entries = await readEntries(db); }
    catch (error) { data.databaseError = error.name; }
  }
  if (!data.entries) data.lastRead = lastRead;
  const sha256 = await digest(canonical(data));
  return new Blob([JSON.stringify({ ...data, sha256 })], { type: 'application/json;charset=utf-8' });
}

export async function verifyRecovery(blob) {
  const { sha256, ...data } = JSON.parse(await blob.text());
  if (data.format !== FORMAT || data.version !== 1 || data.restoreStatus !== 'backup-only'
      || await digest(canonical(data)) !== sha256) throw new Error('Recovery checksum mismatch');
  if (!data.entries) return data; // Diagnostic-only package when IDB was inaccessible.
  const entries = data.entries;
  for (const name of STORES) {
    if (!Array.isArray(entries[name])) throw new Error('Missing recovery store');
  }
  const meta = new Map(entries.meta);
  const library = meta.get('library');
  if (!library && !STORES.some(key => entries[key].length)) return data;
  if (!library?.generation || library.version !== 1 ||
      (library.status === 'ready' && meta.get('activeGeneration') !== library.generation) ||
      [...meta.keys()].some(key => String(key).startsWith('lease:'))) throw new Error('Invalid recovery metadata');
  const { generation, count, snapshotId, hashes } = library;
  const source = new Map(entries.snapshots).get(snapshotId);
  if (!source || canonical(source.hashes) !== canonical(hashes)
      || canonical((await captureSource(source.raw)).hashes) !== canonical(hashes)) throw new Error('Invalid recovery snapshot');
  if (entries.cards.length !== count) throw new Error('Invalid recovery count');
  for (const name of ['cards', 'tombstones', 'syncBaselines', 'syncOutbox']) {
    for (const [key, row] of entries[name]) {
      if (row.generation !== generation || !row.cardId) throw new Error('Invalid recovery generation');
      const expectedKey = name === 'syncOutbox' ? row.opId :
        name === 'syncBaselines' ? [generation, row.targetUid, row.cardId] : [generation, row.cardId];
      if (canonical(key) !== canonical(expectedKey)) throw new Error('Invalid recovery key');
      if (['cards', 'tombstones'].includes(name) || (name === 'syncOutbox' && row.type === 'upsert')) {
        const check = await cardRecord(row.payload);
        if (row.payloadHash !== check.payloadHash || row.cardId !== check.cardId || row.cloudHash !== check.cloudHash) {
          throw new Error('Invalid recovery payload');
        }
      }
    }
  }
  return data;
}

// Explicit maintenance rehearsal only. Never overwrite the active origin DB,
// import into the UI, resume leases, or start a cloud sender here.
export async function restoreIsolatedRecovery(blob, name) {
  if (typeof name !== 'string' || !name.startsWith(RESTORE_PREFIX) || name.length === RESTORE_PREFIX.length) {
    throw new Error('Isolated recovery database required');
  }
  const data = await verifyRecovery(blob);
  if (!data.entries || !new Map(data.entries.meta).has('library')) throw new Error('Diagnostic only');
  const db = await openDatabase(name);
  try {
    await transact(db, STORES, 'readwrite', async stores => {
      for (const key of STORES) {
        if (await result(stores[key].count())) throw new Error('Recovery destination must be empty');
        for (const [id, value] of data.entries[key]) stores[key].add(value, id);
      }
    });
    const entries = await readEntries(db);
    if (canonical(entries) !== canonical(data.entries)) throw new Error('Recovery readback mismatch');
    return { ...data, entries };
  } finally {
    db.close();
  }
}
