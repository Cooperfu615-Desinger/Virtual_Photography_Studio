import { LEGACY_FEED_STORAGE_KEY, SAVED_CARDS_MIGRATION_KEY, SAVED_CARDS_MIGRATION_VERSION,
  mergeLegacyFeedPrompts } from '../../lib/savedCardsMigration.js';
import { deserializeFavoritePromptCollection, sanitizeStoredPromptCollection } from './cardCodec.js';
import { FAVORITES_STORAGE_KEY, FAVORITES_STORAGE_BUDGET, estimateStorageBytes, serializeFavoriteCollection } from './localRepository.js';

export const PERSISTENCE_KEY = 'vps.savedCardsPersistence';
const keys = [FAVORITES_STORAGE_KEY, LEGACY_FEED_STORAGE_KEY, SAVED_CARDS_MIGRATION_KEY, PERSISTENCE_KEY];

function readArray(raw) {
  const rows = raw === null ? [] : JSON.parse(raw);
  if (!Array.isArray(rows)) throw new Error('invalid list');
  return rows;
}

function checkRows(rows, cards) {
  if (rows.length !== cards.length || new Set(cards.map(card => card.id)).size !== rows.length
    || rows.some(row => !row || !(row.id || (row.i && [2, 3, 4].includes(row.v))))) {
    throw new Error('unresolved card');
  }
}

// Never write while reading or mounting. An unreadable or changed snapshot is
// not permission to replace it. Keep untouched raw entries, including extensions.
export function openLocalLibrary({ storage, budget = FAVORITES_STORAGE_BUDGET } = {}) {
  let expected, cards, records;
  const read = () => keys.map(key => storage.getItem(key));
  const blocked = reason => ({ cards: [], error: reason, save: () => reason });
  try {
    storage ||= window.localStorage;
    expected = read();
    const [raw, legacy, migration, marker] = expected;
    if (marker !== null) return blocked('moved');
    if (migration !== null && migration !== SAVED_CARDS_MIGRATION_VERSION) return blocked('invalid');
    const rows = readArray(raw);
    const feed = readArray(legacy);
    const oldCards = sanitizeStoredPromptCollection(feed);
    checkRows(feed, oldCards);
    const idOnly = typeof rows[0] === 'string';
    const ids = new Set(rows);
    const current = idOnly ? oldCards.filter(card => ids.has(card.id)) : deserializeFavoritePromptCollection(rows);
    if (idOnly) {
      if (current.length !== ids.size || ids.size !== rows.length) return blocked('invalid');
    } else checkRows(rows, current);
    if (!idOnly && current.some(card => oldCards.some(old => old.id === card.id
      && JSON.stringify(old) !== JSON.stringify(card)))) return blocked('invalid');
    cards = mergeLegacyFeedPrompts(current, oldCards);
    records = new Map(current.map((card, index) => [card, idOnly ? null : rows[index]]));
    for (const [index, card] of oldCards.entries()) records.set(card, feed[index]);
  } catch { return blocked('invalid'); }

  function save(next, incoming) {
    try {
      const actual = read();
      if (actual.some((item, i) => item !== expected[i])) return 'changed';
      // Keep raw server extensions on newly hydrated cards. The map is keyed
      // by card object so it cannot replace a same-ID local version.
      const serialized = next.map(card => records.get(card) ?? incoming?.get(card) ?? serializeFavoriteCollection([card])[0]);
      if (serialized.some(item => !item) || new Set(next.map(card => card.id)).size !== next.length) return 'invalid';
      const raw = JSON.stringify(serialized);
      if (estimateStorageBytes(raw) > budget) return 'quota';
      if (raw !== expected[0]) storage.setItem(FAVORITES_STORAGE_KEY, raw);
      expected[0] = raw;
      if (storage.getItem(FAVORITES_STORAGE_KEY) !== raw) return 'changed';
      records = new Map(next.map((card, index) => [card, serialized[index]]));
      if (expected[1] !== null) {
        storage.setItem(SAVED_CARDS_MIGRATION_KEY, SAVED_CARDS_MIGRATION_VERSION);
        expected[2] = SAVED_CARDS_MIGRATION_VERSION;
        storage.removeItem(LEGACY_FEED_STORAGE_KEY);
        expected[1] = null;
      }
      return '';
    } catch { return 'quota'; }
  }
  function isCurrent() {
    try { return read().every((item, i) => item === expected[i]); }
    catch { return false; }
  }
  const payloadFor = card => records.get(card) ?? serializeFavoriteCollection([card])[0];
  return { cards, error: '', save, isCurrent, payloadFor };
}

export const storageWarnings = {
  invalid: '收藏讀取異常，已停止覆寫。請保留原始資料並備份本頁變更。',
  quota: '本機空間不足或無法寫入。請先下載全部收藏再離開，或釋放空間後重試。',
  changed: '其他分頁已變更收藏。請先下載本頁變更，再重新開啟核對。',
  moved: '收藏儲存位置已切換。請先備份本頁變更，再開啟新版工作台。',
};
