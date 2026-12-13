// Run with Node 22 after npm ci inside webapp. Set FIRESTORE_EMULATOR_JAR if the
// Firebase CLI's emulator is outside ~/.cache/firebase/emulators.
// Starts a disposable local JVM, uses mock identities, never loads .env or
// a production Firebase app. No data import/export, network install or deploy.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:net';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { mock } from 'node:test';
import { initializeApp, deleteApp, FirebaseError } from '../webapp/node_modules/firebase/app/dist/index.mjs';
import {
  connectFirestoreEmulator, deleteDoc, disableNetwork, doc, enableNetwork,
  getDocFromServer, initializeFirestore, setDoc, setLogLevel, Transaction, writeBatch,
} from '../webapp/node_modules/firebase/firestore/dist/index.mjs';
import { createFavoriteGateway } from '../webapp/src/lib/favoriteTransactions.js';
import { cardRecord } from '../webapp/src/features/saved-cards/durableRecords.js';

const rules = fileURLToPath(new URL('../firestore.rules', import.meta.url));
const permitted = (await readFile(rules, 'utf8')).match(/request\.auth\.token\.email\s*==\s*"([^"]+)"/)?.[1];
assert.ok(permitted, 'Review the authorization fixtures when the rules change');
const host = '127.0.0.1';
const projectId = 'demo-vps-sync-' + randomUUID().slice(0, 8);
const uid = 'fixture-owner';
const apps = [];
setLogLevel('silent');

async function emulatorJar() {
  if (process.env.FIRESTORE_EMULATOR_JAR) return process.env.FIRESTORE_EMULATOR_JAR;
  const folder = join(homedir(), '.cache/firebase/emulators');
  const names = (await readdir(folder)).filter(name => /^cloud-firestore-emulator-v[\d.]+\.jar$/.test(name));
  assert.ok(names.length, 'Install the Firestore emulator or set FIRESTORE_EMULATOR_JAR');
  return join(folder, names.sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1));
}

const jar = await emulatorJar();
const server = createServer();
server.listen(0, host);
await once(server, 'listening');
const { port } = server.address();
server.close();
await once(server, 'close');
const emulator = spawn('java', [
  '-jar', jar, '--host', host, '--port', String(port), '--rules', rules,
  '--project_id', projectId, '--single_project_mode', '--single_project_mode_error',
], { stdio: ['ignore', 'pipe', 'pipe'] });

function waitForEmulator() {
  return new Promise((resolve, reject) => {
    let output = '';
    const timeout = setTimeout(() => reject(new Error('Emulator startup timeout: ' + output)), 25000);
    const read = chunk => {
      output = (output + chunk).slice(-1800);
      if (output.includes('Dev App Server is now running')) {
        clearTimeout(timeout);
        resolve();
      }
    };
    emulator.stdout.on('data', read);
    emulator.stderr.on('data', read);
    emulator.once('error', error => { clearTimeout(timeout); reject(error); });
    emulator.once('exit', () => { clearTimeout(timeout); reject(new Error('Emulator stopped: ' + output)); });
  });
}

function client(name, token) {
  const app = initializeApp({ projectId }, name);
  apps.push(app);
  // Bind even the initial SDK settings to loopback before installing a token.
  const db = initializeFirestore(app, { host: host + ':' + port, ssl: false });
  connectFirestoreEmulator(db, host, port, token ? { mockUserToken: token } : {});
  return { db, ...createFavoriteGateway(db) };
}

const card = (i, g = i) => ({ v: 3, i, g, unknown: { text: ' 測試\n', ordered: [3, 1] } });
const current = () => true;
const operation = (payload, expectedRemoteHash = null, type = 'upsert') => ({
  type, cardId: payload.i ?? payload.id, targetUid: uid, expectedRemoteHash, payload,
  cloudUpdatedAt: '2026-12-12T00:00:00.000Z',
});
const denied = { code: 'permission-denied' };
const invalid = { code: 'invalid-argument' };

async function testGateway() {
  const owner = client('owner', { sub: uid, email: permitted });
  const peer = client('second-device', { sub: uid, email: permitted });
  const guest = client('guest');
  const other = client('unlisted', { sub: uid, email: 'unlisted@example.test' });
  const foreign = client('different-owner', { sub: 'not-owner', email: permitted });
  const ref = id => doc(owner.db, 'users', uid, 'favorites', encodeURIComponent(id));
  const send = (op, check = current) => owner.sendRemote(uid, op, check);
  const payload = card('x/雪 %2F', '一\n二 ');
  const insert = operation(payload);
  for (const caller of [guest, other, foreign]) {
    await assert.rejects(caller.loadRemote(uid), denied);
    await assert.rejects(caller.sendRemote(uid, insert, current), denied);
    await assert.rejects(setDoc(doc(caller.db, ref('denied').path), card('denied')), denied);
  }
  await assert.rejects(getDocFromServer(doc(owner.db, 'comfyCloudJobs', uid, 'requests', 'example')), denied);
  await assert.rejects(send({ ...insert, targetUid: 'other' }), invalid);
  await assert.rejects(owner.loadRemote('wrong/id'), invalid);
  await assert.rejects(send({ ...insert, cardId: 'wrong' }), invalid);
  await assert.rejects(send({ ...insert, cloudUpdatedAt: null }), invalid);
  await assert.rejects(send(operation(card('..'))), invalid);
  await assert.rejects(send(insert, () => false), { code: 'unauthenticated' });
  let checks = 0;
  await assert.rejects(send(insert, () => ++checks < 3), { code: 'unauthenticated' });
  assert.deepEqual(await owner.loadRemote(uid), []);
  console.log('PASS rules, identity, bad IDs, account change before commit');

  const written = { ...payload, cloudUpdatedAt: insert.cloudUpdatedAt };
  assert.deepEqual(await send(insert), { status: 'ack', remote: written });
  assert.deepEqual(await peer.loadRemote(uid), [written]);
  const later = '2026-12-12T02:00:00.000Z';
  assert.deepEqual(await send({ ...insert, cloudUpdatedAt: later }), { status: 'ack', remote: written });
  const changed = card(payload.i, 'local edit');
  assert.deepEqual(await send(operation(changed)), { status: 'conflict', remote: written });
  const originalHash = (await cardRecord(payload)).cloudHash;
  await assert.rejects(send({ ...operation(payload, originalHash, 'delete'), payload: card('unrelated') }), invalid);
  const edits = await Promise.all([
    send(operation(changed, originalHash)),
    peer.sendRemote(uid, operation(card(payload.i, 'concurrent edit'), originalHash), current),
  ]);
  assert.deepEqual(edits.map(item => item.status).sort(), ['ack', 'conflict']);
  const winner = edits.find(item => item.status === 'ack').remote;
  assert.deepEqual(edits.find(item => item.status === 'conflict').remote, winner);
  assert.deepEqual(await send(operation(payload, originalHash, 'delete')), { status: 'conflict', remote: winner });
  const winnerHash = (await cardRecord(winner)).cloudHash;
  const deletion = operation(winner, winnerHash, 'delete');
  for (let i = 0; i < 2; i++) assert.deepEqual(await send(deletion), { status: 'ack', remote: null });
  assert.deepEqual(await send(operation(changed, originalHash)), { status: 'conflict', remote: null });
  assert.deepEqual(await owner.loadRemote(uid), []);
  console.log('PASS encoded ID, concurrent writers, conditional delete, retries and no resurrection');

  checks = 0;
  await assert.rejects(send(insert, () => ++checks < 4), { code: 'unauthenticated' });
  const replay = { ...insert, hasPriorDispatch: true };
  assert.deepEqual(await send(replay), { status: 'ack', remote: written });
  await peer.sendRemote(uid, operation(payload, originalHash, 'delete'), current);

  // A previous create reached Firestore, but the client lost its receipt.
  // This time the peer deletes it before the original device comes back.
  checks = 0;
  await assert.rejects(send(insert, () => ++checks < 4), { code: 'unauthenticated' });
  assert.deepEqual(await peer.loadRemote(uid), [written]);
  assert.deepEqual(await peer.sendRemote(uid, operation(payload, originalHash, 'delete'), current),
    { status: 'ack', remote: null });
  assert.deepEqual(await send(replay), { status: 'conflict', remote: null });
  assert.deepEqual(await peer.loadRemote(uid), []);
  console.log('PASS lost receipt, matching replay acknowledged and peer deletion preserved on replay');

  // Trigger an SDK-internal retry after queuing a write, before that callback
  // can return. Both reads use the emulator. No second outbox send is involved.
  async function retryInsideSdk(op, expectedSets) {
    const set = Transaction.prototype.set;
    let queued = 0;
    const stub = mock.method(Transaction.prototype, 'set', function (...args) {
      const result = set.apply(this, args);
      if (++queued === 1) throw new FirebaseError('unavailable', 'Injected retry after transaction.set');
      return result;
    });
    try {
      const response = await send(op);
      assert.equal(queued, expectedSets);
      return response;
    } finally { stub.mock.restore(); }
  }
  assert.deepEqual(await retryInsideSdk(insert, 1), { status: 'conflict', remote: null });
  assert.deepEqual(await peer.loadRemote(uid), []);
  await send(insert);
  const edited = { ...changed, cloudUpdatedAt: insert.cloudUpdatedAt };
  assert.deepEqual(await retryInsideSdk(operation(changed, originalHash), 2), { status: 'ack', remote: edited });
  assert.deepEqual(await send({ ...operation(payload, originalHash), hasPriorDispatch: true }),
    { status: 'conflict', remote: edited });
  assert.deepEqual(await peer.loadRemote(uid), [edited]);
  await deleteDoc(ref(payload.i));
  console.log('PASS SDK retries guard ambiguous creates, permit baseline-matched edits and reject stale edits');

  await send(insert);
  await disableNetwork(owner.db);
  try { await assert.rejects(owner.loadRemote(uid), { code: 'unavailable' }); }
  finally { await enableNetwork(owner.db); }
  await setDoc(ref('bad'), card('different'));
  await assert.rejects(owner.loadRemote(uid), invalid);
  await assert.rejects(send(operation(card('bad'))), invalid);
  assert.deepEqual((await getDocFromServer(ref('bad'))).data(), card('different'));
  await deleteDoc(ref('bad'));
  await deleteDoc(ref(payload.i));
  console.log('PASS server-only read, malformed remote remains untouched');

  // Keep the existing time and unknown fields of every non-target record.
  const expected = Array.from({ length: 1000 }, (_, n) => ({
    ...card('untouched-' + n), cloudUpdatedAt: '2026-12-01T00:00:00.000Z',
  }));
  for (let start = 0; start < expected.length; start += 400) {
    const batch = writeBatch(owner.db);
    for (const row of expected.slice(start, start + 400)) batch.set(ref(row.i), row);
    await batch.commit();
  }
  assert.equal((await owner.loadRemote(uid)).length, 1000);
  const legacy = { id: 'one-more', grokPrompt: '保留\n原始欄位' };
  const sets = mock.method(Transaction.prototype, 'set');
  const deletes = mock.method(Transaction.prototype, 'delete');
  try {
    const add = operation(legacy);
    assert.equal((await send(add)).status, 'ack');
    assert.equal((await send(add)).status, 'ack');
    assert.deepEqual(sets.mock.calls.map(call => call.arguments[0].path), [ref(legacy.id).path]);
    assert.equal(deletes.mock.callCount(), 0);
  } finally {
    sets.mock.restore();
    deletes.mock.restore();
  }
  const final = await peer.loadRemote(uid);
  assert.equal(final.length, 1001);
  const byId = new Map(final.map(row => [row.i ?? row.id, row]));
  for (const row of expected) assert.deepEqual(byId.get(row.i), row);
  assert.deepEqual(byId.get(legacy.id), { ...legacy, cloudUpdatedAt: insert.cloudUpdatedAt });
  console.log('PASS 1,000 unchanged, one legacy insert and one retry: one transaction.set, zero deletes');
}

async function testConfirmedClear() {
  const user = 'clear-owner';
  const owner = client('clear', { sub: user, email: permitted });
  const peer = client('clear-peer', { sub: user, email: permitted });
  const foreign = client('clear-other', { sub: 'other-owner', email: permitted });
  const ref = id => doc(peer.db, 'users', user, 'favorites', encodeURIComponent(id));
  const target = expected => ({ cardId: expected.i ?? expected.id, expected });
  const clear = (targets, guard = current) => owner.clearConfirmed(user, targets, guard);
  const conflict = { removedIds: [], reason: 'conflict' };
  const one = { ...card('雪/%2F'), cloudUpdatedAt: '2026-12-12T03:00:00.000Z' };
  const two = { id: 'legacy', grokPrompt: 'first version' };
  const missing = { cardId: 'local-only', expected: null };
  const confirmed = [target(one), target(two), missing];
  const later = card('not-in-snapshot');
  await setDoc(ref(one.i), one);
  await setDoc(ref(two.id), two);
  await setDoc(ref(later.i), later);
  assert.deepEqual(await foreign.clearConfirmed(user, confirmed, current), { removedIds: [], reason: 'error' });
  let guardChecks = 0;
  assert.deepEqual(await clear(confirmed, () => ++guardChecks < 3), { removedIds: [], reason: 'stale' });
  await setDoc(ref(missing.cardId), card(missing.cardId));
  assert.deepEqual(await clear(confirmed), conflict);
  assert.equal((await peer.loadRemote(user)).length, 4);
  await deleteDoc(ref(missing.cardId));

  // Change only the timestamp between the first transaction read and commit.
  // The SDK must retry and compare against the same original confirmation.
  const changed = { ...one, cloudUpdatedAt: '2026-12-12T03:01:00.000Z' };
  const get = Transaction.prototype.get;
  let reads = 0;
  const stub = mock.method(Transaction.prototype, 'get', async function (reference) {
    const snapshot = await get.call(this, reference);
    if (reference.path === ref(one.i).path && ++reads === 1) await setDoc(ref(one.i), changed);
    return snapshot;
  });
  try {
    assert.deepEqual(await clear(confirmed), conflict);
    assert.ok(reads > 1);
  } finally { stub.mock.restore(); }
  assert.deepEqual((await getDocFromServer(ref(two.id))).data(), two);
  assert.deepEqual((await getDocFromServer(ref(one.i))).data(), changed);
  const next = [target(changed), target(two), missing];
  assert.deepEqual(await clear(next), { removedIds: next.map(row => row.cardId), reason: null });
  assert.deepEqual(await peer.loadRemote(user), [later]);
  console.log('PASS scoped clear, known absence, UID guard, concurrent revision on SDK retry and unrelated arrival');

  const rows = Array.from({ length: 451 }, (_, i) => card('clear-' + i));
  for (let start = 0; start < rows.length; start += 250) {
    const batch = writeBatch(peer.db);
    for (const row of rows.slice(start, start + 250)) batch.set(ref(row.i), row);
    await batch.commit();
  }
  const edited = { ...rows[255], extra: 'changed' };
  await setDoc(ref(edited.i), edited);
  const cleared = await clear(rows.map(target));
  assert.deepEqual(cleared, { removedIds: rows.slice(0, 200).map(row => row.i), reason: 'conflict' });
  const survivors = await peer.loadRemote(user);
  assert.equal(survivors.length, 252);
  assert.deepEqual(survivors.find(row => row.i === edited.i), edited);
  const retry = survivors.filter(row => row.i !== later.i);
  assert.deepEqual(await clear(retry.map(target)), { removedIds: retry.map(row => row.i), reason: null });
  assert.deepEqual(await peer.loadRemote(user), [later]);
  console.log('PASS 451 scoped cards, second transaction conflict, exact partial receipts and fresh confirmation');
}

try {
  await waitForEmulator();
  await testGateway();
  await testConfirmedClear();
  if (process.argv.includes('--browser')) {
    const { checkCloudClear } = await import('./saved_cards_cloud_clear_browser.mjs');
    await checkCloudClear({ projectId, port, permitted, client });
  }
} finally {
  try { await Promise.all(apps.map(app => deleteApp(app))); }
  finally {
    if (emulator.exitCode === null && emulator.kill()) await once(emulator, 'exit');
  }
}
