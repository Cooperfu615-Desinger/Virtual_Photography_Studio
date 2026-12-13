import { FAVORITES_STORAGE_VERSION, deserializeFavoritePrompt, serializeFavoritePrompt } from './cardCodec.js';
import { canonical } from './durableRecords.js';

// Always start with the entire library. Pagination only controls rendering.
export function clearScope(cards, source, removable) {
  return cards.filter(card => (source === 'all' || (card.source || 'page1') === source)
    && (!removable || removable.has(card.id)));
}

export function confirmedTargets(snapshot, ids) {
  if (!Array.isArray(ids) || !ids.length) return null;
  const available = new Map(snapshot.map(card => [card.id, card]));
  if (available.size !== snapshot.length) return null;
  const targets = [];
  for (const id of ids) {
    // The ZIP exporter skips whitespace-only IDs. Never confirm a scope
    // which could be larger than the corresponding backup.
    if (typeof id !== 'string' || !id.trim() || !available.has(id)) return null;
    targets.push(available.get(id));
    available.delete(id);
  }
  return targets;
}

// Ignore only the server stamp when matching a local copy. The transaction
// itself still checks the original, stamped payload, including all extensions.
function content(row) {
  const body = { ...row };
  delete body.cloudUpdatedAt;
  return body;
}

function preservesFields(source, copy) {
  if (source === copy) return true;
  if (!source || !copy || typeof source !== 'object' || typeof copy !== 'object') return false;
  if (Array.isArray(source) !== Array.isArray(copy) || (Array.isArray(source) && source.length !== copy.length)) return false;
  return Object.keys(source).every(key => Object.hasOwn(copy, key) && preservesFields(source[key], copy[key]));
}

export function sameCard(local, expected) {
  const remote = content(expected);
  const saved = content(local);
  if (canonical(remote) === canonical(saved)) return true;
  // Older clients expanded defaults on load. Accept that exact projection
  // only if it retained every original value, including unrecognized fields.
  if (![2, 3, 4].includes(remote.v) || saved.v !== FAVORITES_STORAGE_VERSION) return false;
  const card = deserializeFavoritePrompt(remote);
  if (!card) return false;
  if (!remote.d) card.date = saved.d;
  return preservesFields({ ...remote, v: FAVORITES_STORAGE_VERSION }, saved)
    && canonical(serializeFavoritePrompt(card)) === canonical(saved);
}

export function cloudTargets(cards, versions, missing, payloadFor) {
  if (!versions) return null;
  const localOnly = new Set(missing);
  const targets = [];
  for (const card of cards) {
    const expected = versions.get(card.id);
    if (expected) {
      if ((expected.v ? expected.i : expected.id) !== card.id || localOnly.has(card)
          || !sameCard(payloadFor(card), expected)) return null;
    } else if (!localOnly.has(card)) return null;
    targets.push({ cardId: card.id, expected: expected ?? null });
  }
  return targets;
}
