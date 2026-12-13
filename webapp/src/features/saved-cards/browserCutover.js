import {
  canonical, captureSource, inspectSource, PERSISTENCE_MARKER, readSource, SOURCE_KEYS,
} from './durableRecords.js';
import { DATABASE, initialize, openDatabase, sourceMatches } from './durableStore.js';
import { chooseLibraryMode } from './storageMode.js';

function requireMatch(ok) {
  if (!ok) throw new Error('cutover-check-failed');
}

// The file is evidence, never an import. Read every payload from the original
// browser and compare the exact raw strings (including absent keys).
export async function verifyCutover(file, environment = globalThis) {
  const { localStorage: storage, indexedDB, location } = environment;
  const keys = [...SOURCE_KEYS, PERSISTENCE_MARKER];
  requireMatch(file?.format === 'vps-local-backup-v1' && file.origin === location.origin &&
    typeof file.exportedAt === 'string' && Number.isFinite(Date.parse(file.exportedAt)) &&
    Array.isArray(file.entries) && file.entries.length === keys.length);
  const raw = readSource(storage);
  const snapshot = await captureSource(raw);
  const encoder = new TextEncoder();
  for (const [i, key] of keys.entries()) {
    const entry = file.entries[i];
    const value = raw[key] ?? null;
    requireMatch(entry?.key === key && entry.raw === value &&
      entry.bytes === encoder.encode(value ?? '').length && entry.sha256 === (snapshot.hashes[key] ?? null));
  }
  // More complex historical sources need a separate review. In particular
  // never silently collapse duplicate rows or add unselected legacy feed items.
  const favorites = JSON.parse(raw['vps.favorites']);
  const feed = JSON.parse(raw['vps.prompts'] ?? '[]');
  requireMatch(Array.isArray(favorites) && favorites.length && Array.isArray(feed) && !feed.length);
  const { records, issues } = await inspectSource(snapshot);
  requireMatch(!issues.length && records.length === favorites.length);
  requireMatch(typeof indexedDB?.databases === 'function' &&
    await chooseLibraryMode({ environment }) === 'legacy' &&
    storage.getItem(PERSISTENCE_MARKER) === null && sourceMatches(storage, raw));
  return { raw, count: records.length };
}

// Serialize opt-in pages before the first open. initialize() takes the usual
// migration lease and verifies the staged rows before activating a generation.
export function activateCutover(file) {
  return navigator.locks.request(DATABASE + ':opt-in', async () => {
    const { raw, count } = await verifyCutover(file);
    const storage = {
      getItem(key) {
        const value = localStorage.getItem(key);
        requireMatch(key === PERSISTENCE_MARKER || value === raw[key]);
        return value;
      },
      setItem(key, value) {
        requireMatch(key === PERSISTENCE_MARKER && localStorage.getItem(key) === null &&
          sourceMatches(localStorage, raw));
        localStorage.setItem(key, value);
      },
    };
    const db = await openDatabase(DATABASE);
    try {
      const { state, raw: saved } = await initialize(db, storage);
      const { library } = state;
      const marker = JSON.parse(localStorage.getItem(PERSISTENCE_MARKER));
      requireMatch(library.status === 'ready' && library.count === count && !state.ops.length &&
        marker?.version === 1 && marker.state === 'ready' && marker.generation === library.generation &&
        canonical(marker.sourceHashes) === canonical(library.hashes) &&
        canonical(saved) === canonical(raw) && sourceMatches(localStorage, raw));
      return count;
    } finally {
      db.close();
    }
  });
}
