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
  } catch (error) { return blocked(error?.name === 'SecurityError' ? 'denied' : 'invalid'); }

  // Keep the unmodified source of a failed hydration for retry and export.
  // A same-ID replacement must not pick up another object's payload.
  const received = new WeakMap();
  const payloadFor = card => records.get(card) ?? received.get(card) ?? serializeFavoriteCollection([card])[0];
  const diagnostics = { budget, saved: cards.length, storedBytes: estimateStorageBytes(expected[0] ?? ''),
    attemptBytes: null, cause: '' };

  function save(next, incoming) {
    diagnostics.cause = '';
    diagnostics.attemptBytes = null;
    let writing = false;
    try {
      incoming?.forEach((raw, card) => received.set(card, raw));
      const actual = read();
      if (actual.some((item, i) => item !== expected[i])) return 'changed';
      const serialized = next.map(payloadFor);
      if (serialized.some(item => !item) || new Set(next.map(card => card.id)).size !== next.length) return 'invalid';
      const raw = JSON.stringify(serialized);
      diagnostics.attemptBytes = estimateStorageBytes(raw);
      if (diagnostics.attemptBytes > budget) {
        diagnostics.cause = 'budget';
        return 'quota';
      }
      writing = true;
      if (raw !== expected[0]) storage.setItem(FAVORITES_STORAGE_KEY, raw);
      expected[0] = raw;
      if (storage.getItem(FAVORITES_STORAGE_KEY) !== raw) return 'changed';
      // The codec may emit nested optional properties with undefined values.
      // Cloud comparisons must use the same JSON that passed readback.
      const persisted = JSON.parse(raw);
      records = new Map(next.map((card, index) => [card, persisted[index]]));
      diagnostics.saved = next.length;
      diagnostics.storedBytes = diagnostics.attemptBytes;
      if (expected[1] !== null) {
        storage.setItem(SAVED_CARDS_MIGRATION_KEY, SAVED_CARDS_MIGRATION_VERSION);
        expected[2] = SAVED_CARDS_MIGRATION_VERSION;
        storage.removeItem(LEGACY_FEED_STORAGE_KEY);
        expected[1] = null;
      }
      return '';
    } catch (error) {
      diagnostics.cause = error?.name === 'QuotaExceededError' ? 'quota'
        : error?.name === 'SecurityError' ? 'denied' : writing ? 'write' : 'invalid';
      return diagnostics.cause;
    }
  }
  function isCurrent() {
    try { return read().every((item, i) => item === expected[i]); }
    catch { return false; }
  }
  return { cards, error: '', save, isCurrent, payloadFor, diagnostics };
}

export function localWarning(error, diagnostics) {
  if (error === 'quota' && diagnostics?.cause === 'budget') {
    const format = n => n.toLocaleString('zh-TW');
    const { attemptBytes, budget } = diagnostics;
    return '本頁需要 ' + format(attemptBytes) + ' bytes，超過舊版本機上限 ' + format(budget)
      + ' bytes。原清單已保留，請先下載本頁全部收藏。';
  }
  return storageWarnings[error];
}

export const storageWarnings = {
  invalid: '收藏讀取異常，已停止覆寫。請保留原始資料並備份本頁變更。',
  quota: '瀏覽器儲存空間不足。請先下載本頁全部收藏，再確認可用空間後重試。',
  denied: '瀏覽器拒絕存取本機收藏。請先備份，再檢查網站儲存權限。',
  write: '無法確認本機寫入結果。請保留本頁，先下載備份再核對。',
  changed: '其他分頁已變更收藏。請先下載本頁變更，再重新開啟核對。',
  moved: '收藏儲存位置已切換。請先備份本頁變更，再開啟新版工作台。',
};
