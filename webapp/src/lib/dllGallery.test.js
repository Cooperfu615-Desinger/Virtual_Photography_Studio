import test from 'node:test';
import assert from 'node:assert/strict';
import { dayLabel, deletionsByTask, galleryImages, groupByDay, imageRatio, nextKeyAfter } from './dllGallery.js';
import { createDllWorkspaceController } from './dllWorkspaceController.js';
import { videoImageChoices } from '../components/videoImageSource.js';
import { isTopLayer, openModalLayer } from '../components/modalLayer.js';

const at = (...parts) => new Date(...parts).getTime();
const now = at(2026, 11, 25, 9);
const task = (id, createdAt, images, extra = {}) => ({ id, owner: 'u', createdAt, status: 'succeeded', images, snapshot: { sourceLabel: 'Gpt', prompt: 'text' }, ...extra });

test('gallery days use the calendar, not 24-hour periods, and add the year only when it differs', () => {
  assert.equal(dayLabel(at(2026, 11, 25, 0, 1), now), '今天');
  assert.equal(dayLabel(at(2026, 11, 24, 23, 59), now), '昨天');
  assert.equal(dayLabel(at(2026, 11, 23, 12), now), '12/23（三）');
  assert.equal(dayLabel(at(2025, 11, 31, 12), now), '2025/12/31（三）');
});
test('gallery lists every picture once and keeps the index after a deletion', () => {
  const tasks = [task('b', at(2026, 11, 25, 8), [{ width: 2, height: 1 }, { deleted: true }, {}]), task('failed', at(2026, 11, 25), []), task('a', at(2026, 11, 24), [{}])];
  assert.deepEqual(galleryImages(tasks).map(image => image.key), ['b:0', 'b:2', 'a:0']);
  assert.equal(galleryImages(tasks)[1].label, 'Gpt · 第 3 張');
  const visible = galleryImages(tasks, new Set(['b:0']));
  assert.deepEqual(groupByDay(visible, now).map(({ label, images }) => [label, images.length]), [['今天', 1], ['昨天', 1]]);
});
test('missing or odd sizes still give a usable tile', () => {
  const image = (extra, aspectRatio) => ({ ...extra, task: { snapshot: { aspectRatio } } });
  assert.equal(imageRatio(image({ width: 300, height: 200 }, '1:1')), 1.5);
  assert.equal(imageRatio(image({}, '9:16')), 9 / 16);
  for (const ratio of ['auto', undefined, '1:0']) assert.equal(imageRatio(image({}, ratio)), 1);
  assert.equal(imageRatio(image({ width: 9000, height: 10 })), 4);
});
test('the viewer moves to a neighbour after a deletion', () => {
  assert.equal(nextKeyAfter(['a', 'b', 'c'], 'b'), 'c');
  assert.equal(nextKeyAfter(['a', 'b', 'c'], 'c'), 'b');
  assert.equal(nextKeyAfter(['a'], 'a'), null);
});
test('selected pictures become one deletion for each record', () => {
  const [a, b] = [task('a', 1, []), task('b', 1, [])];
  assert.deepEqual(deletionsByTask([{ task: a, index: 1 }, { task: b, index: 0 }, { task: a, index: 0 }]),
    [{ id: 'a', indexes: [1, 0] }, { id: 'b', indexes: [0] }]);
});

async function workspace(tasks) {
  const saved = new Map(tasks.map(item => [item.id, structuredClone(item)]));
  const controller = createDllWorkspaceController({ locks: { request: () => assert.fail('finished records need no execution lock') }, storage: {
    load: async () => ({ tasks: [...saved.values()].map(item => structuredClone(item)) }),
    editTask: async (_, id, change) => {
      const next = saved.has(id) ? change(structuredClone(saved.get(id))) : null;
      if (next === null) saved.delete(id); else if (next) saved.set(id, next);
      return next;
    },
  } });
  await controller.setUser('u');
  return { controller, saved };
}
test('a star is optional metadata and leaves the other pictures and settings unchanged', async () => {
  const original = task('a', 1, [{ src: 'one', meta: { seed: 3 } }, { src: 'two' }]);
  const { controller, saved } = await workspace([original]);
  await controller.star('u', 'a', 1, true);
  assert.deepEqual(saved.get('a'), { ...original, images: [original.images[0], { src: 'two', starred: true }] });
  await controller.star('u', 'a', 1, false);
  assert.equal(controller.getSnapshot().tasks[0].images[1].starred, false);
});
test('deleting one picture drops its data and keeps positions; the last one removes the record', async () => {
  const { controller, saved } = await workspace([task('a', 1, [{ src: 'one' }, { src: 'two', starred: true }]), task('failed', 2, [])]);
  await controller.discard('u', 'a', [0]);
  assert.deepEqual(saved.get('a').images, [{ deleted: true }, { src: 'two', starred: true }]);
  await controller.discard('u', 'a', [1]);
  await controller.discard('u', 'failed', []);
  assert.equal(saved.size, 0);
  assert.equal(controller.getSnapshot().tasks.length, 0);
});
test('waiting, running and unconfirmed records cannot be starred or deleted', async () => {
  for (const status of ['waiting', 'uncertain']) {
    const { controller, saved } = await workspace([task('a', 1, [{ src: 'one' }], { status, snapshot: { kind: 'generate', modelKey: 'openaiImage2' } })]);
    // A tab with an old view must follow the stored status.
    saved.get('a').status = status === 'waiting' ? 'running' : status;
    await assert.rejects(controller.discard('u', 'a', [0]), /未完成任務/);
    await assert.rejects(controller.star('u', 'a', 0, true), /未完成任務/);
    assert.deepEqual(saved.get('a').images, [{ src: 'one' }]);
  }
});
test('a late deletion for the previous account does not change the current list', async () => {
  const { controller, saved } = await workspace([task('a', 1, [{ src: 'one' }])]);
  await controller.discard('other', 'missing', [0]);
  assert.equal(controller.getSnapshot().tasks.length, 1);
  assert.equal(saved.size, 1);
});
test('the video picker skips deleted pictures', () => {
  const choices = videoImageChoices({ ready: true, owner: 'u', tasks: [task('a', 1, [{ deleted: true }, {}])] }, 'u');
  assert.deepEqual(choices.map(choice => choice.key), ['a:1']);
});

test('stacked dialogs lock the page once and release it even when they close together', () => {
  const element = name => ({ name, inert: false, isConnected: true, contains(other) { return other === this; }, focus() { document.activeElement = this; } });
  const [page, blocked, gallery, viewer] = ['page', 'blocked', 'gallery', 'viewer'].map(element);
  blocked.inert = true;
  const body = { style: { overflow: 'auto' }, children: [page, blocked] };
  const document = { body, activeElement: page };
  body.children.push(gallery);
  const closeGallery = openModalLayer(gallery, document);
  assert.deepEqual([page.inert, gallery.inert, body.style.overflow], [true, false, 'hidden']);
  body.children.push(viewer);
  const closeViewer = openModalLayer(viewer, document);
  assert.deepEqual([gallery.inert, viewer.inert, isTopLayer(viewer), isTopLayer(gallery)], [true, false, true, false]);
  // React detaches both nodes, then runs the cleanups from the oldest.
  gallery.isConnected = viewer.isConnected = false;
  body.children.length = 2;
  closeGallery(); closeViewer();
  assert.deepEqual([page.inert, blocked.inert, body.style.overflow], [false, true, 'auto']);
});
