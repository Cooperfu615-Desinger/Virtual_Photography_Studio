import { test } from 'node:test';
import { Buffer } from 'node:buffer';
import assert from 'node:assert/strict';
import { cardRecord } from './durableRecords.js';
import { openLocalLibrary } from './safeLocalLibrary.js';
import { drainChanges, planHydration } from './legacySync.js';

const row = i => ({ v: 3, i, g: '測試 📷', d: '2026-12-12', extension: { future: i } });
const stored = JSON.stringify([row('local'), row('shared')]);
function fixture(budget, error) {
  let current = stored;
  const storage = {
    getItem: key => key === 'vps.favorites' ? current : null,
    setItem(key, value) {
      if (error) throw new DOMException('blocked', error);
      current = value;
    },
  };
  const versions = new Map(['shared', 'remote'].map(id => [id, { ...row(id), cloudUpdatedAt: 'stamp' }]));
  const library = openLocalLibrary({ storage, budget });
  return { library, versions, current: () => current, allow: () => { error = null; } };
}

test('budget includes exact UTF-8 bytes and separators, rejected merge remains fully recoverable', () => {
  const total = Buffer.byteLength(JSON.stringify(['local', 'shared', 'remote'].map(row)));
  for (const budget of [total, total - 1]) {
    const { library, versions, current } = fixture(budget);
    const { cards, incoming, missing, conflicts } = planHydration(library.cards, versions, library.payloadFor);
    assert.deepEqual(missing.map(c => c.id), ['local']);
    assert.equal(conflicts, 0);
    assert.equal(library.save(cards, incoming), budget === total ? '' : 'quota');
    assert.equal(library.diagnostics.attemptBytes, total);
    assert.equal(library.diagnostics.cause, budget === total ? '' : 'budget');
    assert.equal(library.diagnostics.saved, budget === total ? 3 : 2);
    assert.deepEqual(cards.map(library.payloadFor), ['local', 'shared', 'remote'].map(row));
    if (budget < total) assert.equal(current(), stored);
  }
});

test('browser denial and quota are distinct and retry retains unknown cloud fields by object identity', () => {
  for (const [reason, cause] of [['SecurityError', 'denied'], ['QuotaExceededError', 'quota'], ['UnknownError', 'write']]) {
    const { library, versions, current, allow } = fixture(undefined, reason);
    const { cards, incoming } = planHydration(library.cards, versions, library.payloadFor);
    assert.ok(library.save(cards, incoming));
    assert.equal(library.diagnostics.cause, cause);
    assert.equal(current(), stored);
    allow();
    assert.equal(library.save(cards), '');
    assert.deepEqual(JSON.parse(current()), ['local', 'shared', 'remote'].map(row));
  }
});

test('mismatched versions, missing ID and pending changes never authorize silent repair', () => {
  const { library, versions } = fixture();
  versions.get('shared').extension.future = 'other';
  const result = planHydration(library.cards, versions, library.payloadFor, new Map([['local', {}]]));
  assert.equal(result.conflicts, 1);
  assert.deepEqual(result.missing, []);
  assert.deepEqual(result.cards.map(card => card.id), ['local', 'shared', 'remote']);
  assert.deepEqual(library.payloadFor(result.cards[1]), row('shared'));
  versions.set('bad', row('mismatch'));
  assert.throws(() => planHydration(library.cards, versions, library.payloadFor));
});

test('only pending changes are sent, retries keep uncertain creates guarded, and keep newer edits', async () => {
  const { versions } = fixture();
  const pending = new Map([['shared', { payload: null }], ['new', { payload: row('new') }]]);
  const attempts = [];
  const flush = sendRemote => drainChanges({ uid: 'A', versions, pending, sendRemote, current: () => true });
  await assert.rejects(flush(async (uid, op) => {
    attempts.push(op);
    assert.equal(op.targetUid, uid);
    if (op.cardId === 'new') throw new Error('offline');
    return { status: 'ack', remote: null };
  }));
  assert.equal(attempts[0].expectedRemoteHash, (await cardRecord({ ...row('shared'), cloudUpdatedAt: 'stamp' })).cloudHash);
  assert.equal(versions.has('shared'), false);
  assert.deepEqual([...pending.keys()], ['new']);
  await flush(async (uid, op) => {
    assert.equal(op.hasPriorDispatch, true);
    assert.equal(op.expectedRemoteHash, null);
    assert.equal(op.cloudUpdatedAt, attempts[1].cloudUpdatedAt);
    pending.set('new', { payload: null });
    return { status: 'ack', remote: row('new') };
  });
  assert.deepEqual(pending.get('new'), { payload: null });
  assert.deepEqual(versions.get('new'), row('new'));
});

test('conflict and account changes leave the old baseline and pending intent intact', async () => {
  for (const changeAccount of [false, true]) {
    let active = true;
    const { versions } = fixture();
    const pending = new Map([['shared', { payload: row('shared') }]]);
    await assert.rejects(drainChanges({ uid: 'A', pending, versions, current: () => active,
      sendRemote: async () => {
        if (changeAccount) active = false;
        return { status: changeAccount ? 'ack' : 'conflict', remote: row('shared') };
      } }));
    assert.equal(versions.get('shared').cloudUpdatedAt, 'stamp');
    assert.equal(pending.size, 1);
  }
});

test('one ambiguous creation goes to review without starving other IDs', async () => {
  const pending = new Map(['one', 'two'].map(id => [id, { payload: row(id) }]));
  const versions = new Map();
  const conflicts = [];
  await drainChanges({ uid: 'A', pending, versions, current: () => true,
    sendRemote: async (_, op) => op.cardId === 'one'
      ? { status: 'conflict', remote: null } : { status: 'ack', remote: op.payload },
    onConflict: id => conflicts.push(id) });
  assert.deepEqual(conflicts, ['one']);
  assert.equal(pending.size, 0);
  assert.deepEqual([...versions.keys()], ['two']);
});

test('cloud comparisons use the committed JSON even with optional nested fields', async () => {
  const { library, current } = fixture();
  const card = { id: 'example', source: 'page2', grokPrompt: 'test', profile: { style: undefined } };
  assert.equal(library.save([card]), '');
  assert.deepEqual(library.payloadFor(card), JSON.parse(current())[0]);
  assert.equal((await cardRecord(library.payloadFor(card))).cardId, card.id);
});
