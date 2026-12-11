import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyLocks, getLockControls, getSceneDependentOptions, normalizeLocks } from '../../lib/engine.js';
import { ADJUST_TOP_GESTURE_ID, UNDERBUST_TEE_GESTURE_ID, WAISTBAND_LIFT_GESTURE_ID } from '../../lib/engine/gazeGesture.js';
import { seatFixture, seatFramings } from '../../lib/engine/indoorSeatFixtures.js';
import { adjustTopField } from '../../lib/engine/manualUnderlayers.js';
import { buildRestoreLocks } from '../saved-cards/cardCodec.js';
import { buildPage1ControlGroups } from './page1Selectors.js';
import { retirePage1PoseComposerLocks } from './retiredPoseLocks.js';

const lockControls = getLockControls();
const options = key => lockControls.find(control => control.key === key).options;

test('PAGE1 hides only the adjust-top gesture and keeps its ID out of random draws', () => {
  const gestures = options('gestureId');
  const hidden = gestures.find(option => option.id === ADJUST_TOP_GESTURE_ID);
  assert.equal(hidden.zh, '拉下上身服裝整理');
  assert.equal(hidden.meta.randomEligible, false);
  const expected = gestures.filter(option => option !== hidden).map(option => option.id);
  for (const gestureId of ['none', 'random', UNDERBUST_TEE_GESTURE_ID, WAISTBAND_LIFT_GESTURE_ID]) {
    const locks = retirePage1PoseComposerLocks({ ...createEmptyLocks(), gestureId });
    assert.equal(locks.gestureId, gestureId);
    const { characterLockControls } = buildPage1ControlGroups({
      lockControls, locks, sceneDependentOptions: getSceneDependentOptions([], locks),
    });
    const gesture = characterLockControls.find(control => control.key === 'gestureId');
    assert.deepEqual(gesture.options.map(option => option.id), expected);
  }
});

test('opening an old selection releases the top in PAGE1 without rewriting saved wardrobe choices', () => {
  const top = zh => options('topId').find(item => item.zh === zh).id;
  const { prompt: { selection: saved } } = seatFixture('室內：精品飯店房間', '單腳重心', seatFramings.at(-1), {
    gestureId: ADJUST_TOP_GESTURE_ID,
    topId: top('落肩 T 恤'), topColorId: 'white',
    adjustTopId: top('比基尼上身'), adjustTopColorId: 'black',
  });
  const original = structuredClone(saved);
  const restored = normalizeLocks(buildRestoreLocks(saved, lockControls), lockControls);
  assert.equal(restored.gestureId, ADJUST_TOP_GESTURE_ID);
  assert.ok(adjustTopField(restored, lockControls));
  const expected = { ...restored, gestureId: 'none' };
  const editor = retirePage1PoseComposerLocks(restored);
  assert.deepEqual(editor, expected);
  assert.equal(adjustTopField(editor, lockControls), null);
  assert.equal(restored.gestureId, ADJUST_TOP_GESTURE_ID);
  assert.deepEqual(saved, original);
});
