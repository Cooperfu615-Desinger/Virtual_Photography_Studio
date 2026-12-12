import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDllWorkspaceController } from './dllWorkspaceController.js';
import { createVideoController } from './videoWorkspaceController.js';
import { prepareVideoWrite } from './videoWorkspaceStorage.js';

const locks = { request: (_name, _options, work) => work({}) };
const terminal = { status: 'succeeded', video: { mimeType: 'video/mp4', src: 'https://example.org/result.mp4' } };

test('video media is separate, written once on commit and retried on abort without crossing owners', async () => {
  const source = { id: 'image', name: 'A', src: 'FULL IMAGE', originalSrc: 'ORIGINAL' };
  const ref = { id: 'ref', blob: new Blob(['video']) };
  const state = { source, sources: { image: source }, referenceVideo: ref, draft: { motion: 'move' }, results: [] };
  const preview = async () => 'tiny';
  const failed = await prepareVideoWrite('u', state, preview);
  assert.equal(failed.changed.length, 2);
  assert.equal(failed.record.referenceVideo, undefined);
  assert.equal(failed.record.referenceId, 'ref');
  assert.equal(failed.record.sources.image.src, 'tiny');
  assert.doesNotMatch(JSON.stringify(failed.record), /FULL IMAGE|ORIGINAL/);
  const retry = await prepareVideoWrite('u', state, preview);
  assert.deepEqual(retry.changed.map(row => row.key), [['u', 'image', 'image'], ['u', 'reference']]);
  retry.committed();
  const next = await prepareVideoWrite('u', { ...state, results: [{ status: 'running' }] }, preview);
  assert.equal(next.record.results[0].status, 'running');
  assert.equal(next.changed.length, 0);
  assert.equal((await prepareVideoWrite('other', state, preview)).changed.length, 2);
  assert.equal((await prepareVideoWrite('u', { ...state, sources: { image: { ...source, src: 'changed' } } }, preview)).changed.length, 1);
});

function videoFixture(workspace, responses, overrides = {}) {
  const calls = [], writes = [];
  let marker;
  const storage = {
    load: async () => workspace, save: async (_, record) => writes.push(record),
    pending: () => marker, setPending: (_, value) => { marker = value; }, ...overrides,
  };
  const session = async () => ({ uid: 'u', call: async payload => {
    calls.push(payload);
    if (payload.action === 'prepare') return { sourceId: 'asset' };
    if (!responses.length) throw new Error('unexpected call');
    return responses.shift();
  } });
  const controller = createVideoController({ locks, session, storage, sleep: async () => {},
    prepare: async src => ({ src, width: 512, height: 512 }) });
  return { controller, calls, writes };
}

test('lost pending marker recovers a submitted request through status only, skipping unchanged polls', async () => {
  const record = { requestId: 'paid', sourceId: 'src', status: 'submitting', createdAt: 123, draft: { motion: 'immutable' } };
  const f = videoFixture({ results: [record] }, [
    { status: 'queued', queuePosition: 1 }, { status: 'queued', queuePosition: 1 },
    { status: 'running' }, { status: 'running' }, terminal,
  ]);
  await f.controller.setUser('u');
  assert.deepEqual(f.calls, Array.from({ length: 5 }, () => ({ action: 'status', requestId: 'paid' })));
  assert.deepEqual(f.writes.map(w => w.results[0].status), ['queued', 'running', 'succeeded']);
  assert.equal(f.controller.getSnapshot().results[0].draft.motion, 'immutable');
  assert.equal(f.controller.getSnapshot().pending, null);
});

test('late status for a different request never clears the real video marker or permits another paid submit', async () => {
  const f = videoFixture({ results: [{ requestId: 'original', status: 'uncertain' }] },
    [{ ...terminal, requestId: 'different' }, { ...terminal, requestId: 'original' }]);
  await f.controller.setUser('u');
  assert.equal(f.controller.getSnapshot().pending.requestId, 'original');
  assert.match(f.controller.getSnapshot().error, /識別碼不符/);
  await f.controller.generate();
  assert.deepEqual(f.calls.map(call => call.action), ['status', 'status']);
  assert.equal(f.controller.getSnapshot().pending, null);
});

test('video history never submits a preview and late media reads cannot replace another account’s draft', async () => {
  const summary = { id: 'old', name: 'A', src: 'tiny', summaryOnly: true };
  const workspace = { sources: { old: summary }, results: [{ requestId: 'one', sourceId: 'old',
    status: 'succeeded', draft: { motion: 'old settings' } }] };
  let finish;
  const f = videoFixture(workspace, [], {
    load: async uid => uid === 'u' ? workspace : undefined,
    readSource: () => new Promise(resolve => { finish = resolve; }),
  });
  await f.controller.setUser('u');
  const reuse = f.controller.reuse('one');
  await f.controller.setUser('other');
  finish({ id: 'old', src: 'full' });
  await reuse;
  assert.equal(f.controller.getSnapshot().source, null);
  assert.equal(f.controller.getSnapshot().draft.motion, '');
  await f.controller.setUser('u');
  const retry = f.controller.reuse('one');
  finish({ id: 'old', src: 'full' });
  await retry;
  assert.equal(f.controller.getSnapshot().source.src, 'full');
  assert.equal(f.controller.getSnapshot().draft.motion, 'old settings');
  assert.equal(f.calls.length, 0);
});

test('image polling only saves changed lightweight progress, and a stale resume cannot regress a completed task', async () => {
  const full = [], progress = [];
  let latest;
  const storage = {
    load: async () => ({ tasks: latest ? [latest] : [] }),
    saveTask: async task => { full.push(task.status); latest = task; },
    saveProgress: async task => { progress.push(task.status); latest = task; },
  };
  let queries = 0;
  const controller = createDllWorkspaceController({ storage, locks, materialize: async image => image,
    resume: async () => { queries++; }, execute: async (_, observers) => {
      for (const status of ['queued', 'queued', 'running', 'running']) {
        await observers.onProgress({ status, requestId: 'second', sequenceIndex: 2 });
      }
      await observers.onImages([{ src: 'image' }]);
      return { status: 'succeeded' };
    } });
  await controller.setUser('u');
  const id = await controller.enqueue({ modelKey: 'comfyZImageTurbo', prompt: 'fixture' });
  assert.equal(latest.status, 'waiting');
  await controller.start();
  assert.deepEqual(full, ['waiting', 'submitting', 'running', 'succeeded']);
  assert.deepEqual(progress, ['queued', 'running']);
  assert.equal(latest.requestId, 'second');
  await controller.resume(id);
  assert.equal(queries, 0);
  assert.equal(latest.status, 'succeeded');
});
