import test from 'node:test';
import assert from 'node:assert/strict';
import { readVideoImage, videoImageChoices } from '../components/videoImageSource.js';
import { videoBlocker } from '../components/generationUi.js';
import { createVideoController } from './videoWorkspaceController.js';

const task = { id: 'one', owner: 'a', summaryOnly: true, snapshot: { sourceLabel: 'Gpt', prompt: 'private text' },
  images: [{ mimeType: 'image/gif' }, { mimeType: 'image/png' }, { mimeType: 'image/svg+xml' }] };
const records = { ready: true, owner: 'a', tasks: [task] };
const original = { ...task, images: [{}, { src: 'data:image/png;base64,AA==', width: 600, height: 800 }, {}] };
const workspace = { readTask: async () => original, getSnapshot: () => records };

test('video picker ignores absent, incompatible and cross-account images and lists latest eligible results first', () => {
  assert.deepEqual(videoImageChoices({ ...records, tasks: [] }, 'a'), []);
  assert.deepEqual(videoImageChoices(records, 'b'), []);
  assert.deepEqual(videoImageChoices({ ...records, ready: false }, 'a'), []);
  const other = { ...task, owner: 'b' };
  const upscale = { ...task, id: 'two', snapshot: { kind: 'upscale', scale: 2 } };
  const choices = videoImageChoices({ ...records, tasks: [task, other, upscale] }, 'a');
  assert.deepEqual(choices.map(image => image.key), ['two:1', 'one:1']);
  assert.match(choices[0].label, /放大版本/);
  assert.match(choices[1].label, /第 2 張/);
});

test('transferring a selected local result keeps motion, camera and model without copying task data or generating', async () => {
  const [choice] = videoImageChoices(records, 'a');
  const controller = createVideoController({
    storage: { load: async () => null, pending: () => null, save: async () => {} },
    session: () => assert.fail('opening a result must not call a generation service'),
    uuid: () => 'source'
  });
  await controller.setUser('a');
  controller.draft({ modelKey: 'seedance25' });
  controller.draft({ motion: 'move', camera: 'rotate' });
  const before = controller.getSnapshot();
  assert.equal(before.source, null);
  const selected = await readVideoImage(choice, workspace);
  assert.deepEqual(selected, { src: original.images[1].src, width: 600, height: 800, name: choice.label, origin: 'DLL_PIC Pro', index: 2 });
  assert.strictEqual(controller.getSnapshot(), before, 'canceling before confirm must leave the draft unchanged');
  controller.open(selected);
  assert.deepEqual(controller.getSnapshot().draft, before.draft);
  assert.equal(controller.getSnapshot().source.src, original.images[1].src);
  assert.equal(controller.getSnapshot().pending, null);
  assert.equal(controller.getSnapshot().tab, 'source');
  assert.match(videoBlocker({ ...controller.getSnapshot(), incomingGuest: {} }), /訪客設定/);
});

test('account change, deleted task or missing original during selection cannot hand off another source', async () => {
  const [choice] = videoImageChoices(records, 'a');
  for (const change of [{ owner: 'b' }, { tasks: [] }, { ready: false }]) {
    await assert.rejects(readVideoImage(choice, { ...workspace, getSnapshot: () => ({ ...records, ...change }) }), /重新選圖/);
  }
  await assert.rejects(readVideoImage(choice, { ...workspace, readTask: async () => task }), /無法讀取/);
});
