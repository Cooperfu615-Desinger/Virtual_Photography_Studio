import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyLocks, getLockControls } from '../../lib/engine.js';
import { keepPausedValues, selectControlValue } from './controlSelection.js';
import { fixedSceneOptionMatchesSet } from './sceneEditor.js';

const controls = getLockControls();
const control = key => controls.find(item => item.key === key);
const options = key => control(key).options.filter(item => !['全無', '隨機'].includes(item.zh));
const none = key => control(key).options.find(item => item.zh === '全無').id;
const pick = (locks, key, value) => selectControlValue(locks, control(key), value, controls);

test('an ordinary choice changes only its own field and never mutates the previous state', () => {
  const locks = Object.freeze({ ...createEmptyLocks(), headAccessoryId: none('headAccessoryId') });
  const id = options('headAccessoryId')[0].id;
  const next = pick(locks, 'headAccessoryId', id);
  assert.equal(next.headAccessoryId, id);
  const changed = Object.keys(next).filter(key => JSON.stringify(next[key]) !== JSON.stringify(locks[key]));
  assert.deepEqual(changed, ['headAccessoryId']);
});

test('a fixed scene replaces the location, imported scene and managed camera fields', () => {
  const strict = options('fixedCompositionSetId').find(item => item.allowsCameraVariation === false);
  const foreign = key => options(key).find(item => !fixedSceneOptionMatchesSet(item, strict)).id;
  const locks = { ...createEmptyLocks(), locationId: options('locationId')[0].id, importedWorldSceneMode: 'architecture',
    importedWorldSceneLabel: 'x', importedWorldSceneArchitectureText: 'y', fixedSetPositionId: foreign('fixedSetPositionId'), fixedSetBackgroundStateId: foreign('fixedSetBackgroundStateId') };
  const next = pick(locks, 'fixedCompositionSetId', strict.id);
  assert.equal(next.fixedCompositionSetId, strict.id);
  assert.deepEqual([next.locationId, next.sceneAttributeId, next.importedWorldSceneMode, next.importedWorldSceneLabel, next.importedWorldSceneArchitectureText],
    ['', '', 'none', '', '']);
  assert.deepEqual([next.angleId, next.orbitId], [none('angleId'), none('orbitId')]);
  assert.deepEqual([next.fixedSetPositionId, next.fixedSetBackgroundStateId], ['none', 'none']);
  const released = pick(next, 'fixedCompositionSetId', none('fixedCompositionSetId'));
  assert.deepEqual([released.fixedSetCaptureModeId, released.fixedSetPerformanceStateId], ['photographer-shot', 'model-natural']);
});

test('choosing a location releases the fixed or imported scene, but random does not', () => {
  const fixed = pick(createEmptyLocks(), 'fixedCompositionSetId', options('fixedCompositionSetId')[0].id);
  const next = pick({ ...fixed, importedWorldSceneMode: 'architecture' }, 'locationId', options('locationId')[0].id);
  assert.equal(next.fixedCompositionSetId, 'none');
  assert.equal(next.importedWorldSceneMode, 'none');
  assert.equal(pick(fixed, 'locationId', '').fixedCompositionSetId, fixed.fixedCompositionSetId);
});

test('a new headphone style drops the old color and a camera or prop choice leaves the capture preset', () => {
  const [first, second] = options('headphonesId');
  const colored = { ...createEmptyLocks(), headphonesId: first.id, headphonesColorId: 'kept', captureStyleId: 'phone' };
  assert.equal(pick(colored, 'headphonesId', first.id).headphonesColorId, 'kept');
  assert.equal(pick(colored, 'headphonesId', second.id).headphonesColorId, 'none');
  assert.equal(pick(colored, 'orbitId', options('orbitId')[0].id).captureStyleId, 'standard');
  assert.equal(pick(colored, 'headphonesId', first.id).captureStyleId, 'phone');
});

test('a section draw keeps paused clothing exactly as it was', () => {
  const next = { topId: 'new', dressId: 'new', shoesId: 'new' };
  assert.deepEqual(keepPausedValues({ topId: 'kept', shoesId: 'old' }, next, ['topId', 'dressId']), { topId: 'kept', shoesId: 'new' });
  assert.equal(next.topId, 'new');
});
