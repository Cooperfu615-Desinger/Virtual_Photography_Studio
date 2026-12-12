import assert from 'node:assert/strict';
import baseline from './framingWardrobeSceneInverse.json' with { type: 'json' };
import { restorePreBodyTightFitOutputs } from './bodyTightFitTestSupport.js';

// Test-only, fixture-specific inverse captured by comparing the original HEAD
// with this revision. Original scene hashes remain unchanged and authoritative.
export function restoreSceneWardrobeBeforeRevision(outputs, fixtureId, fields = null) {
  const restored = restorePreBodyTightFitOutputs(outputs);
  // These three sealed profile/rear cases originally named the front buckle.
  // Verify the exact new phrase *before* reconstructing the old one. Front,
  // complete reference, MJ, other cases and all existing hashes stay intact.
  if (['R09-orbit-left', 'R09-orbit-right', 'R09-orbit-rear'].includes(fixtureId)) {
    for (const key of ['grokPrompt', 'zImagePrompt', 'chestUpPortraitPrompt']) {
      if (fields && !fields.includes(key)) continue;
      const belt = 'wide leather waist belt worn loosely around hips';
      assert.equal(restored[key].split(belt + '.').length - 1, 1, fixtureId + '/' + key);
      assert.doesNotMatch(restored[key], /off-center buckle/i);
      restored[key] = restored[key].replace(belt + '.', belt + ' with a structured off-center buckle.');
    }
  }
  for (const [field, { added, removed }] of Object.entries(baseline.cases[fixtureId] || {})) {
    if (fields && !fields.includes(field)) continue;
    assert.ok(added, `${fixtureId}/${field}: empty revision fragment`);
    assert.equal(restored[field].split(added).length - 1, 1, `${fixtureId}/${field}: exact revised fragment`);
    restored[field] = restored[field].replace(added, removed);
  }
  return restored;
}
