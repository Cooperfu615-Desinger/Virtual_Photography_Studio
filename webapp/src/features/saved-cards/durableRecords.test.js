import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fixture, hashBytes, payloadHash,
} from '../../../../scripts/lib/savedCardsPersistenceFixtures.mjs';
import {
  inspectSource, captureSource, canonical, cardRecord, compareRemote,
} from './durableRecords.js';

const source = (favorites, feed = null) => captureSource({
  'vps.favorites': favorites,
  'vps.prompts': feed,
  'vps.viewMode': null,
  'vps.savedCardsMigration': null,
});

test('A compatibility fixtures retain payloads, all versions, unknown fields and exact source bytes', async () => {
  const payloads = fixture.records.map(row => row.payload);
  const raw = JSON.stringify(payloads, null, 1);
  const snapshot = await source(raw);
  assert.equal(snapshot.hashes['vps.favorites'], hashBytes(raw));
  const { records, issues } = await inspectSource(snapshot);
  assert.deepEqual(issues.map(item => item.reason), ['unknown-version', 'invalid-id']);
  assert.deepEqual(records.map(row => row.payload), payloads.slice(0, -2));
  for (const row of records) assert.equal(row.payloadHash, payloadHash(row.payload));
});

test('legacy ID-only restore uses feed order, preserves duplicate evidence and never guesses missing IDs', async () => {
  const feed = [{ id: 'a', grokPrompt: '相同' }, { id: 'b', grokPrompt: 'B' }];
  const snapshot = await source('["b","missing","a"]', JSON.stringify([...feed, ...feed, { ...feed[0], grokPrompt: '不同' }]));
  const result = await inspectSource(snapshot);
  assert.deepEqual(result.records.map(row => row.payload), feed);
  assert.deepEqual(result.issues.map(row => row.reason), ['missing-id-only', 'duplicate-conflict']);
  assert.equal(result.issues[1].index, 4);
});

test('missing, malformed and non-array sources differ from an intentionally empty collection', async () => {
  for (const raw of [null, '[]']) assert.deepEqual((await inspectSource(await source(raw))).issues, []);
  for (const raw of ['', '{', 'null', '{}']) assert.equal((await inspectSource(await source(raw))).issues.length, 1);
  const snapshot = await source(null);
  snapshot.raw['vps.savedCardsMigration'] = 'feed-to-favorites-v1';
  assert.equal((await inspectSource(snapshot)).issues[0].reason, 'marker-without-data');
});

test('cloud comparison ignores only transport time and protects a remotely deleted known card', async () => {
  const payload = { v: 3, i: 'a', g: ' \n', extra: { cloudUpdatedAt: 1 } };
  const card = await cardRecord(payload);
  const op = { cardId: 'a', targetUid: 'u', type: 'upsert', payload, expectedRemoteHash: null };
  assert.equal(await compareRemote(op, null), 'write');
  assert.equal(await compareRemote(op, { ...payload, cloudUpdatedAt: 'new' }), 'ack');
  assert.equal(await compareRemote(op, { ...payload, extra: { cloudUpdatedAt: 2 } }), 'conflict');
  const edit = { ...op, expectedRemoteHash: card.cloudHash, payload: { ...payload, g: '' } };
  assert.equal(await compareRemote(edit, null), 'conflict');
  assert.equal(await compareRemote(edit, payload), 'write');
  assert.equal(await compareRemote({ ...edit, type: 'delete' }, null), 'ack');
  assert.equal(await compareRemote({ ...edit, type: 'delete' }, payload), 'write');
  await assert.rejects(compareRemote({ ...op, targetUid: null }, null));
  await assert.rejects(compareRemote(op, { ...payload, i: 'b' }));
  await assert.rejects(compareRemote({ ...op, cardId: 'b' }, null));
});

test('canonical JSON rejects non-round-trippable values, honors key order equivalence and preserves array order', () => {
  assert.equal(canonical({ b: 1, a: 2 }), canonical({ a: 2, b: 1 }));
  assert.notEqual(canonical([1, 2]), canonical([2, 1]));
  for (const value of [NaN, new Date(), [undefined], Array(1)]) assert.throws(() => canonical(value));
});

test('a lost create response followed by another device deleting the document needs human review', async () => {
  const payload = { v: 3, i: 'new', g: 'test' };
  const op = { targetUid: 'A', cardId: 'new', type: 'upsert', expectedRemoteHash: null, payload, hasPriorDispatch: true };
  assert.equal(await compareRemote(op, null), 'conflict');
  assert.equal(await compareRemote(op, payload), 'ack');
  assert.equal(await compareRemote({ ...op, hasPriorDispatch: false }, null), 'write');
  assert.equal(await compareRemote({ ...op, type: 'delete' }, null), 'ack');
});
