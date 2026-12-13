import assert from 'node:assert/strict';
import test from 'node:test';
import { deleteApp, initializeApp } from 'firebase/app';
import { initializeFirestore } from 'firebase/firestore';
import { createFavoriteGateway } from './favoriteTransactions.js';

const current = () => true;
const uid = 'owner';
const path = id => 'users/owner/favorites/' + encodeURIComponent(id);
const target = cardId => ({ cardId, expected: {
  v: 4, i: cardId, g: ' 測試\n', cloudUpdatedAt: '2026-12-13T00:01:02.345Z', unknown: { values: [1, 2] },
} });

// Use actual SDK document references, but exercise transactions entirely in memory.
const app = initializeApp({ projectId: 'demo-clear' }, 'mock-clear');
const db = initializeFirestore(app, { host: '127.0.0.1:1', ssl: false });
test.after(() => deleteApp(app));

function fixture(cards, { onRead, beforeCommit, metadata = {} } = {}) {
  const data = new Map(cards.map(({ cardId, expected }) => [path(cardId), structuredClone(expected)]));
  const reads = [], deletes = [];
  let calls = 0;
  const gateway = createFavoriteGateway(db, async (_, update) => {
    const pending = [];
    const transaction = {
      async get(ref) {
        assert.equal(pending.length, 0, 'all reads must precede writes');
        reads.push(ref.path);
        onRead?.();
        const value = data.get(ref.path);
        return { id: ref.id, metadata, exists: () => value != null, data: () => value };
      },
      delete(ref) { pending.push(ref.path); },
    };
    await update(transaction);
    await beforeCommit?.(++calls, pending, data);
    for (const key of pending) data.delete(key);
    deletes.push(...pending);
  });
  return { clear: (targets, guard = current, user = uid) => gateway.clearConfirmed(user, targets, guard), data, reads, deletes };
}

test('clear reads only confirmed paths, verifies known absence and freezes the request before async work', async () => {
  const a = target('中/雪 %2F'), b = { cardId: 'legacy', expected: { id: 'legacy', extra: 'kept' } };
  const targets = [a, b, { cardId: 'missing', expected: null }];
  const { clear, reads, deletes, data } = fixture([a, b, target('later')]);
  data.set(path('legacy'), { extra: 'kept', id: 'legacy' });
  const pending = clear(targets);
  a.expected.g = 'changed after submission';
  targets.push(target('later'));
  assert.deepEqual(await pending, { removedIds: [a.cardId, b.cardId, 'missing'], reason: null });
  assert.deepEqual(reads, [path(a.cardId), path(b.cardId), path('missing')]);
  assert.deepEqual(deletes, [path(a.cardId), path(b.cardId)]);
  assert.deepEqual([...data.keys()], [path('later')]);
});

test('clear rejects invalid paths, duplicates and incomplete snapshots before writing any groups', async () => {
  const cards = Array.from({ length: 205 }, (_, i) => target(String(i)));
  const { clear, reads } = fixture(cards);
  for (const bad of [null, [], [target('')], [target('..')], [target('__bad__')], [target('\ud800')],
    [{ cardId: 'a' }], [{ cardId: 'a', expected: target('b').expected }],
    [{ cardId: 'a', expected: { v: 4, i: 'a', id: 'b' } }], [{ cardId: 'a', expected: { v: 30, i: 'a' } }],
    [...cards, cards[0]]]) {
    assert.deepEqual(await clear(bad), { removedIds: [], reason: 'error' });
  }
  assert.deepEqual(await clear(cards, current, 'other/user'), { removedIds: [], reason: 'error' });
  assert.deepEqual(await clear(cards, () => false), { removedIds: [], reason: 'stale' });
  assert.deepEqual(reads, []);
});

test('large card groups are bounded by UTF-8 bytes as well as count', async () => {
  const cards = Array.from({ length: 4 }, (_, index) => {
    const row = target(String(index));
    row.expected.g = '中'.repeat(250000);
    return row;
  });
  const counts = [];
  const { clear } = fixture(cards, { beforeCommit: (_, pending) => counts.push(pending.length) });
  assert.deepEqual(await clear(cards), { removedIds: ['0', '1', '2', '3'], reason: null });
  assert.deepEqual(counts, [3, 1]);
});

test('cloud revision, unknown fields, concurrent arrival and disappearance protect the whole transaction', async () => {
  const a = target('a'), b = target('b');
  for (const value of [null, { ...b.expected, g: 'edited' }, { ...b.expected, cloudUpdatedAt: 'later' },
    { ...b.expected, unknown: { values: [2, 1] } }, { ...b.expected, newField: true }, b.expected]) {
    const { clear, deletes } = fixture([a, { ...b, expected: value }]);
    const expected = value === b.expected ? null : b.expected;
    assert.deepEqual(await clear([a, { ...b, expected }]), { removedIds: [], reason: 'conflict' });
    assert.deepEqual(deletes, []);
  }
});

test('clear stops on stale owner, unconfirmed reads, identity mismatch and failed commit', async () => {
  const cards = [target('a')];
  for (const metadata of [{ fromCache: true }, { hasPendingWrites: true }]) {
    const { clear, deletes } = fixture(cards, { metadata });
    assert.deepEqual(await clear(cards), { removedIds: [], reason: 'error' });
    assert.deepEqual(deletes, []);
  }
  const wrong = fixture(cards);
  wrong.data.set(path('a'), target('other').expected);
  assert.deepEqual(await wrong.clear(cards), { removedIds: [], reason: 'error' });
  let valid = true;
  const stale = fixture(cards, { onRead: () => { valid = false; } });
  assert.deepEqual(await stale.clear(cards, () => valid), { removedIds: [], reason: 'stale' });
  assert.deepEqual(stale.deletes, []);
  const failed = fixture(cards, { beforeCommit: () => { throw Error('unavailable'); } });
  assert.deepEqual(await failed.clear(cards), { removedIds: [], reason: 'error' });
  assert.deepEqual(failed.deletes, []);
});

test('on a partial clear only the positively committed group is acknowledged', async () => {
  const cards = Array.from({ length: 1000 }, (_, i) => target('card-' + i));
  for (const reason of ['error', 'conflict', 'stale']) {
    let valid = true;
    const { clear, deletes, data } = fixture(cards, {
      beforeCommit(group, pending, remote) {
        if (reason === 'error' && group === 2) throw Error('unavailable');
        if (reason === 'conflict') remote.set(path('card-' + pending.length), null);
        if (reason === 'stale') valid = false;
      },
    });
    const result = await clear(cards, () => valid);
    assert.equal(result.reason, reason);
    assert.equal(result.removedIds.length, 200);
    assert.deepEqual(deletes, result.removedIds.map(path));
    assert.equal(data.size, 800);
  }
});
