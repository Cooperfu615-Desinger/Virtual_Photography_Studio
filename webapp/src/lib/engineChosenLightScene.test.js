import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyLocks, generatePrompts, getLockControls, getSceneDependentOptions } from './engine.js';

// A chosen light used to be combined with any place at all, such as a sunset in a windowless room.
test('a place is drawn to suit the ambient light that was chosen', () => {
  const empty = createEmptyLocks(), controls = getLockControls([]);
  const lights = controls.find(control => control.key === 'lightingId').options.filter(option => !['none', 'random'].includes(option.id) && option.zh !== '全無');
  const suits = new Map();
  const allowed = locationId => {
    if (!suits.has(locationId)) suits.set(locationId, new Set(getSceneDependentOptions([], { ...empty, locationId }).lightingOptions.map(option => option.id)));
    return suits.get(locationId);
  };
  const random = Math.random;
  let seed = 21, placed = 0;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  try {
    for (const light of lights) for (let round = 0; round < 3; round += 1) {
      const { selection } = generatePrompts(1, { ...empty, lightingId: light.id })[0];
      assert.equal(selection.lightingId, light.id, light.zh);
      if (!selection.locationId) continue;
      placed += 1;
      assert.ok(allowed(selection.locationId).has(light.id), light.zh + ' at ' + selection.locationId);
    }
  } finally { Math.random = random; }
  assert.ok(placed > lights.length);
});
