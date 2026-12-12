import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultVideoDraft } from './comfyVideoClient.js';
import { createVideoController } from './videoWorkspaceController.js';

const source = { id: 'source-1', src: 'account-image' };
const account = { source, draft: { ...defaultVideoDraft(), motion: 'account' },
  results: [{ requestId: 'old-job', status: 'succeeded', sourceId: source.id }] };

async function signIn(data) {
  const calls = [], writes = [];
  let sequence = 0;
  const controller = createVideoController({
    uuid: () => 'source-' + (++sequence),
    locks: { request: (_name, _options, work) => work({}) },
    session: async () => ({ uid: 'first', call: async payload => {
      calls.push(payload.action);
      return { status: 'failed', requestId: payload.requestId };
    } }),
    storage: {
      load: async uid => uid === 'first' ? data : undefined,
      save: async (uid, state) => writes.push({ uid, state }),
      pending: () => null,
    },
  });
  await controller.setUser(null);
  controller.open({ src: 'guest-image' });
  controller.draft({ motion: 'guest' });
  await controller.setUser('first');
  return { controller, calls, writes };
}

test('signed-in draft wins until a decision, no paid submission and guest material never persists on cancel', async () => {
  const { controller, calls, writes } = await signIn(account);
  const state = controller.getSnapshot();
  assert.equal(state.incomingGuest.draft.motion, 'guest');
  assert.equal(state.source.src, 'account-image');
  assert.equal(state.draft.motion, 'account');
  await controller.generate();
  assert.deepEqual(calls, []);
  controller.draft({ camera: 'edited' });
  controller.resolveGuest(false);
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal(controller.getSnapshot().incomingGuest, null);
  assert.equal(controller.getSnapshot().draft.camera, 'edited');
  assert.equal(writes.length, 1);
  assert.doesNotMatch(JSON.stringify(writes), /guest/);
});

test('explicit guest import preserves existing history even when source IDs collide', async () => {
  const { controller, calls, writes } = await signIn(account);
  controller.resolveGuest(true);
  const state = controller.getSnapshot();
  assert.equal(state.incomingGuest, null);
  assert.equal(state.source.src, 'guest-image');
  assert.equal(state.draft.motion, 'guest');
  assert.notEqual(state.source.id, source.id);
  assert.equal(state.sources[state.results[0].sourceId].src, 'account-image');
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal(writes[0].state.source.src, 'guest-image');
  assert.equal(calls.length, 0);
});

test('empty accounts take the visitor draft, while switching accounts discards a previous visitor choice', async () => {
  const fresh = await signIn(undefined);
  assert.equal(fresh.controller.getSnapshot().incomingGuest, null);
  assert.equal(fresh.controller.getSnapshot().source.src, 'guest-image');
  const { controller, calls, writes } = await signIn(account);
  await controller.setUser('second');
  controller.resolveGuest(true);
  assert.equal(controller.getSnapshot().source, null);
  assert.equal(controller.getSnapshot().incomingGuest, null);
  assert.deepEqual(writes, []);
  assert.deepEqual(calls, []);
});

test('a guest draft does not prevent status-only recovery of an existing paid request', async () => {
  const { controller, calls } = await signIn({ ...account, results: [{ ...account.results[0], status: 'uncertain' }] });
  assert.deepEqual(calls, ['status']);
  assert.equal(controller.getSnapshot().pending, null);
  assert.equal(controller.getSnapshot().incomingGuest.draft.motion, 'guest');
  assert.equal(controller.getSnapshot().results[0].status, 'failed');
});
