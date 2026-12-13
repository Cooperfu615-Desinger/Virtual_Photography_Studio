import { canonical, captureSource, digest, inspectSource, PERSISTENCE_MARKER, readSource, SOURCE_KEYS } from './durableRecords.js';

export const DATABASE = 'vps_saved_cards';
export const STORES = ['cards', 'syncOutbox', 'syncBaselines', 'tombstones', 'snapshots', 'meta'];

export function openDatabase(name, onClose) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(new Error('database-blocked'));
    };
    request.onupgradeneeded = () => {
      if (blocked) return request.transaction.abort();
      for (const store of STORES) {
        const objectStore = request.result.createObjectStore(store);
        if (store === 'syncOutbox') objectStore.createIndex('card', ['generation', 'cardId']);
      }
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) return db.close();
      db.onversionchange = db.onclose = () => {
        db.close();
        onClose?.();
      };
      resolve(db);
    };
  });
}

export function result(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Only await requests from this transaction inside work. Hashing and network
// calls belong outside it. A successful request alone is not a commit.
export async function transact(db, stores, mode, work) {
  const tx = db.transaction(stores, mode, { durability: 'strict' });
  const done = new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error || new DOMException('Transaction aborted', 'AbortError'));
  });
  try {
    const value = await work(Object.fromEntries(stores.map(key => [key, tx.objectStore(key)])));
    await done;
    return value;
  } catch (error) {
    try { tx.abort(); } catch { /* Already aborted by IndexedDB. */ }
    await done.catch(() => {});
    throw error;
  }
}

const leaseKey = name => 'lease:' + name;
const LEASE_MS = 60_000;

export async function checkLease(meta, lease) {
  const current = await result(meta.get(lease.key));
  if (!current || current.owner !== lease.owner || current.fence !== lease.fence || current.expiresAt <= Date.now()) {
    throw new Error('stale-lease');
  }
  meta.put({ ...current, expiresAt: Date.now() + LEASE_MS }, lease.key);
}

// The IDB fence protects an expired sender's late response, including on
// browsers without Web Locks. A closed tab need not release its lease.
export async function withLease(db, name, work) {
  const key = leaseKey(name);
  const locks = globalThis.navigator?.locks;
  async function run() {
    const lease = await transact(db, ['meta'], 'readwrite', async ({ meta }) => {
      const old = await result(meta.get(key));
      // A new exclusive Web Lock proves a previous holder using the same
      // protocol has gone away, even if a crash left its durable lease behind.
      if (old?.expiresAt > Date.now() && !(locks && old.webLock)) throw new Error('busy');
      const next = { key, webLock: Boolean(locks), fence: (old?.fence ?? 0) + 1,
        owner: crypto.randomUUID(), expiresAt: Date.now() + LEASE_MS };
      meta.put(next, key);
      return next;
    });
    try {
      return await work(lease);
    } finally {
      await transact(db, ['meta'], 'readwrite', async ({ meta }) => {
        const current = await result(meta.get(key));
        if (current?.owner === lease.owner) meta.put({ ...current, owner: null, expiresAt: 0 }, key);
      }).catch(() => {}); // A closed connection's lease expires independently.
    }
  }
  return locks ? locks.request(DATABASE + ':' + name, run) : run();
}

export function sourceMatches(storage, raw) {
  return SOURCE_KEYS.every(key => storage.getItem(key) === raw[key]);
}

export async function freezeSource(db, storage, changed) {
  let snapshot;
  try {
    snapshot = await captureSource({ ...readSource(storage), ...changed });
  } catch (error) {
    snapshot = { readError: error.name };
  }
  const id = 'diverged:' + await digest(canonical(snapshot));
  await transact(db, ['meta', 'snapshots'], 'readwrite', async ({ snapshots, meta }) => {
    const prior = await result(meta.get('library'));
    if (!prior) throw new Error('missing-library');
    if (await result(snapshots.getKey(id)) === undefined) snapshots.add(snapshot, id);
    if (prior.status !== 'legacy-diverged') {
      meta.put({ ...prior, status: 'legacy-diverged', issues: [...prior.issues, { reason: 'legacy-diverged' }] }, 'library');
    }
  });
}

// A committed local mutation describes exactly one revision. Never apply its
// delta across a missed peer write. Startup and migration always read all rows.
async function readCards(cards, library, previous, delta) {
  if (library.status === 'ready' && previous?.generation === library.generation &&
      await result(cards.count()) === library.count) {
    if (library.revision === previous.revision) return previous.rows;
    if (delta?.revision === library.revision && delta.revision === previous.revision + 1 &&
        delta.ids.length <= 64) {
      const ids = new Set(delta.ids);
      const changed = await Promise.all([...ids].map(id => result(cards.get([library.generation, id]))));
      const rows = previous.rows.filter(row => !ids.has(row.cardId));
      return rows.concat(changed.filter(Boolean)).sort((a, b) => a.orderKey - b.orderKey);
    }
  }
  return (await result(cards.getAll())).filter(row => row.generation === library.generation)
    .sort((a, b) => a.orderKey - b.orderKey);
}

export function readLibrary(db, includeCards = true, previous, delta) {
  return transact(db, ['meta', 'cards', 'syncOutbox'], 'readonly', async ({ meta, cards, syncOutbox }) => {
    const library = await result(meta.get('library'));
    const rows = includeCards ? await readCards(cards, library, previous, delta) : null;
    if (rows && rows.length !== library.count) throw new Error('card-count-mismatch');
    const ops = (await result(syncOutbox.getAll())).filter(op => op.generation === library.generation);
    return { library, rows, ops };
  });
}

async function beginMigration(db, storage, lease) {
  const marker = storage.getItem(PERSISTENCE_MARKER);
  const raw = readSource(storage);
  const existing = await transact(db, ['meta', 'snapshots'], 'readonly', async ({ meta, snapshots }) => {
    const library = await result(meta.get('library'));
    const active = await result(meta.get('activeGeneration'));
    if (!library) {
      if (active || marker !== null) throw new Error('missing-database');
      return null;
    }
    if (library.version !== 1 || !['snapshot', 'staged', 'unresolved', 'ready', 'legacy-diverged'].includes(library.status) ||
        (library.status === 'ready' && active !== library.generation) ||
        (active && library.generation !== active)) throw new Error('invalid-generation');
    if (marker !== null) {
      const value = JSON.parse(marker);
      if (value?.version !== 1 || value.generation !== active || value.state !== 'ready' ||
          canonical(value.sourceHashes) !== canonical(library.hashes)) throw new Error('marker-mismatch');
    }
    return { library, snapshot: await result(snapshots.get(library.snapshotId)) };
  });
  if (existing) {
    const { snapshot, library } = existing;
    if (!snapshot || canonical((await captureSource(snapshot.raw)).hashes) !== canonical(library.hashes)
        || canonical(snapshot.hashes) !== canonical(library.hashes)) throw new Error('snapshot-mismatch');
    if (!sourceMatches(storage, snapshot.raw)) {
      await freezeSource(db, storage);
      library.status = 'legacy-diverged';
    }
    return existing;
  }
  const snapshot = await captureSource(raw);
  const generation = crypto.randomUUID();
  const library = {
    version: 1, generation, revision: 0, count: 0, firstOrder: 0, nextOrder: 0,
    status: 'snapshot', issues: [], hashes: snapshot.hashes, snapshotId: 'source:' + generation,
  };
  await transact(db, STORES, 'readwrite', async stores => {
    await checkLease(stores.meta, lease);
    for (const key of STORES.filter(name => name !== 'meta')) {
      if (await result(stores[key].count())) throw new Error('orphaned-database');
    }
    stores.snapshots.add(snapshot, library.snapshotId);
    stores.meta.add(library, 'library');
  });
  return { library, snapshot };
}

export function initialize(db, storage) {
  return withLease(db, 'migration', async lease => {
    const { snapshot, library } = await beginMigration(db, storage, lease);
    const { generation, snapshotId, hashes } = library;
    if (['snapshot', 'staged'].includes(library.status)) {
      const { records, issues } = await inspectSource(snapshot);
      const rows = records.map(record => ({ ...record, generation }));
      if (library.status === 'snapshot') {
        await transact(db, ['cards', 'meta'], 'readwrite', async ({ cards, meta }) => {
          await checkLease(meta, lease);
          const current = await result(meta.get('library'));
          if (current.status !== 'snapshot' || current.generation !== generation) throw new Error('stale-migration');
          for (const row of rows) cards.add(row, [generation, row.cardId]);
          meta.put({ ...library, status: 'staged', issues, nextOrder: rows.length, count: rows.length }, 'library');
        });
      }
      // Compare entire payloads as well as hashes. A count alone misses both
      // changed selections and order differences in otherwise valid cards.
      const staged = await readLibrary(db);
      const saved = await transact(db, ['snapshots'], 'readonly', ({ snapshots }) => result(snapshots.get(snapshotId)));
      if (canonical(saved) !== canonical(snapshot) || canonical(staged.rows) !== canonical(rows)
          || canonical(staged.library.issues) !== canonical(issues) || staged.ops.length) {
        throw new Error('migration-readback-failed');
      }
      if (!sourceMatches(storage, snapshot.raw)) {
        await freezeSource(db, storage);
      } else {
        await transact(db, ['meta'], 'readwrite', async ({ meta }) => {
          await checkLease(meta, lease);
          const current = await result(meta.get('library'));
          if (current.status !== 'staged' || current.generation !== generation) throw new Error('stale-migration');
          meta.put({ ...current, status: issues.length ? 'unresolved' : 'ready' }, 'library');
          if (!issues.length) meta.add(generation, 'activeGeneration');
        });
      }
    }
    if (!sourceMatches(storage, snapshot.raw)) await freezeSource(db, storage);
    const state = await readLibrary(db);
    if (state.library.status === 'ready') {
      const marker = JSON.stringify({ version: 1, generation, state: 'ready', sourceHashes: hashes });
      try {
        if (storage.getItem(PERSISTENCE_MARKER) !== marker) storage.setItem(PERSISTENCE_MARKER, marker);
      } catch { /* Auxiliary only. Never re-import an active generation. */ }
    }
    return { state, raw: snapshot.raw };
  });
}
