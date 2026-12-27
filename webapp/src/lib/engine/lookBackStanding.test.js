import assert from 'node:assert/strict';
import test from 'node:test';
import { createSeededRandom, generatePrompts } from '../engine.js';
import { buildPage1GenerationPromptCards } from '../page1PromptOutputs.js';
import { naturalFixtureLocks } from './midjourneyNaturalFixtures.js';

const actionId = 'specified-standing-front-kick-hand-up';
const upper = 'She stands with her back turned at a three-quarter angle and turns her head back over her left shoulder to face the viewer, both arms hanging naturally at her sides.';
const full = upper + ' Her weight rests on one leg, the other foot half a step behind with its toes on the ground.';

test('回眸看鏡頭 preserves the standing lock and both full and upper-body projections', () => {
  for (const [framing, pose] of [
    ['全身鏡頭 (Full Body Shot)', full],
    ['牛仔中景 (Cowboy Shot)', full],
    ['中景鏡頭 (Medium Shot)', upper],
    ['胸上特寫', upper],
  ]) {
    const locks = naturalFixtureLocks({ subjectCount: '1', specifiedActionId: actionId, framingId: { byZh: framing } });
    const [result] = generatePrompts(1, locks, [], { random: createSeededRandom('look-back') });
    const cards = Object.fromEntries(buildPage1GenerationPromptCards(result).map(card => [card.id, card.value]));
    assert.equal(result.selection.specifiedActionId, actionId);
    for (const id of ['gpt', 'grok', 'ai', 'nano-banana-2.1']) {
      assert.ok(cards[id].includes(pose), framing + '/' + id);
      assert.doesNotMatch(cards[id], /kicks forward and up|index finger pointing up/);
    }
    assert.ok(cards['chest-up-portrait'].includes(upper));
    assert.ok(cards['grok-imagine'].includes(full));
    assert.match(result.summary, /回眸看鏡頭/);
  }
});
