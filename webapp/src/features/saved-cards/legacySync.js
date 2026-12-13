import { deserializeFavoritePrompt } from './cardCodec.js';
import { sameCard } from './confirmedClear.js';
import { cardRecord } from './durableRecords.js';

// The server collection is evidence about this account, never a replacement
// for a local card. Only the exact rows confirmed by the server participate.
export function planHydration(local, versions, payloadFor, pending = new Map()) {
  const byId = new Map(local.map(card => [card.id, card]));
  const cards = [...local];
  const incoming = new Map();
  let conflicts = 0;
  for (const [id, raw] of versions) {
    const card = deserializeFavoritePrompt(raw);
    if (!card || card.id !== id) throw new Error('Unresolved server record');
    if (byId.has(id)) {
      if (!sameCard(payloadFor(byId.get(id)), raw)) conflicts++;
    } else {
      const payload = { ...raw };
      delete payload.cloudUpdatedAt;
      incoming.set(card, payload);
      cards.push(card);
    }
  }
  const missing = local.filter(card => !versions.has(card.id) && !pending.has(card.id));
  return { cards, incoming, missing, conflicts };
}

// Legacy mode has an in-memory queue. Each receipt advances just that ID.
// Newer intents and the unconfirmed suffix survive a partial response.
export async function drainChanges({ uid, pending, versions, sendRemote, current, onConflict }) {
  const guard = () => {
    if (!current()) throw new Error('Stale sync');
  };
  for (const [cardId, item] of [...pending]) {
    guard();
    if (pending.get(cardId) !== item) continue;
    const expected = versions.get(cardId);
    const expectedRemoteHash = expected ? (await cardRecord(expected)).cloudHash : null;
    guard();
    if (pending.get(cardId) !== item) continue;
    item.cloudUpdatedAt ||= new Date().toISOString();
    const operation = {
      cardId, targetUid: uid, type: item.payload ? 'upsert' : 'delete',
      payload: item.payload, expectedRemoteHash, hasPriorDispatch: Boolean(item.dispatched),
      cloudUpdatedAt: item.cloudUpdatedAt,
    };
    item.dispatched = true;
    const response = await sendRemote(uid, operation, current);
    guard();
    if (response?.status === 'conflict' && onConflict) {
      // Do not retry an ambiguous creation, even if a newer edit to this ID
      // arrived in flight. Reconcile it on a fresh, user-requested read.
      onConflict(cardId);
      pending.delete(cardId);
      continue;
    }
    if (response?.status !== 'ack') throw new Error('Unconfirmed cloud change');
    if (item.payload) {
      if (!response.remote || !sameCard(item.payload, response.remote)) throw new Error('Missing receipt');
      versions.set(cardId, response.remote);
    } else {
      if (response.remote !== null) throw new Error('Missing delete receipt');
      versions.delete(cardId);
    }
    if (pending.get(cardId) === item) pending.delete(cardId);
  }
}
