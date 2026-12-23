import assert from 'node:assert/strict';
import test from 'node:test';
import { galleryState } from './galleryState.js';

const on = { id: 'a', group: '一' }, off = { id: 'b', group: '二', disabled: true };
const state = patch => galleryState({ field: 'gesture', items: [on, off], matches: [on, off], value: 'none', none: 'none', ...patch });

test('an incompatible category keeps its filters while other gestures are usable', () => {
  assert.deepEqual(state({ matches: [off] }), { unavailable: true, waiting: false, idle: false });
});

test('gestures wait only when no gesture at all is usable', () => {
  assert.deepEqual(state({ items: [off], matches: [off] }), { unavailable: true, waiting: true, idle: true });
  assert.equal(state({ field: 'prop', items: [off], matches: [off] }).waiting, false);
  assert.equal(state({ items: [], matches: [] }).waiting, false);
});

test('a kept or locked gesture can still be cleared and unlocked while waiting', () => {
  assert.equal(state({ items: [off], matches: [off], value: 'random' }).idle, false);
  assert.equal(state({ items: [off], matches: [off], reason: '已鎖定' }).idle, false);
});
