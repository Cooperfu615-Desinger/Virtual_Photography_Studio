import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyLocks, getLockControls, getSceneDependentOptions } from '../../lib/engine.js';
import { buildPage1ControlGroups } from './page1Selectors.js';
import { transitionPage1Locks } from './lockTransitions.js';
import { buildWorkspaceSummary } from '../../lib/page1WorkspaceSummary.js';

const controls = getLockControls();
const concrete = key => controls.find(control => control.key === key).options.find(option => option.en && option.en !== 'none' && option.zh !== '全無' && !option.random && option.id !== 'random').id;
const none = key => controls.find(control => control.key === key).options.find(option => option.zh === '全無').id;
const initial = { ...createEmptyLocks(), subjectCount: '1', specifiedActionId: 'specified-standing-natural' };
const gestureId = 'gesture-left-arm-right-palm-cover';
const transition = (previousLocks, update) => transitionPage1Locks({
  previousLocks, candidateLocks: { ...previousLocks, ...update }, lockControls: controls,
});
const groups = locks => buildPage1ControlGroups({
  locks, lockControls: controls, sceneDependentOptions: getSceneDependentOptions([], locks),
});

test('a paused special outfit releases shoes and accessories while cover gesture is active', () => {
  const outfit = transition(initial, { specialOutfitId: concrete('specialOutfitId') });
  assert.ok(!groups(outfit).wardrobeLockControls.some(control => control.key === 'shoesId'));
  const covered = transition(outfit, { gestureId });
  const available = groups(covered).wardrobeLockControls.map(control => control.key);
  for (const key of ['shoesId', 'legwearId', 'eyewearId', 'earringsId', 'neckAccessoryId']) {
    assert.ok(available.includes(key), key);
  }
  const shoesId = concrete('shoesId');
  const edited = transition(covered, { shoesId });
  assert.equal(edited.shoesId, shoesId);
  assert.equal(edited.specialOutfitId, outfit.specialOutfitId);
  const summary = buildWorkspaceSummary(edited, controls).wardrobe.summary;
  const outfitLabel = controls.find(control => control.key === 'specialOutfitId').options.find(option => option.id === outfit.specialOutfitId).zh;
  assert.ok(!summary.includes(outfitLabel));
  assert.equal(transition(edited, { gestureId: 'none' }).specialOutfitId, outfit.specialOutfitId);
});

test('garment lock values survive attempted edits and are restored when the gesture is changed', () => {
  const topId = concrete('topId'), pantsId = concrete('pantsId'), outerwearId = concrete('outerwearId');
  const outfit = transition(initial, { topId, pantsId, outerwearId });
  const covered = transition(outfit, { gestureId });
  const edited = transition(covered, { topId: none('topId'), pantsId: '', outerwearId: none('outerwearId'), legwearId: concrete('legwearId') });
  assert.equal(edited.legwearId, concrete('legwearId'));
  const restored = transition(edited, { gestureId: 'gesture-legacy-arm-cover-chest' });
  assert.deepEqual([restored.topId, restored.pantsId, restored.outerwearId], [topId, pantsId, outerwearId]);
});

test('the previous hem color survives covering and returning to the raised-hem gesture with a paired palette', () => {
  const topBottomPaletteId = controls.find(control => control.key === 'topBottomPaletteId').options.find(option => option.topColor && option.bottomColor).id;
  const original = transition(initial, { gestureId: 'gesture-hold-hem-teeth', topId: concrete('topId'), topColorId: 'white', topBottomPaletteId });
  assert.equal(original.topColorId, 'white');
  const covered = transition(original, { gestureId });
  const restored = transition(covered, { gestureId: original.gestureId });
  assert.equal(restored.topColorId, original.topColorId);
  assert.equal(restored.topBottomPaletteId, topBottomPaletteId);
});
