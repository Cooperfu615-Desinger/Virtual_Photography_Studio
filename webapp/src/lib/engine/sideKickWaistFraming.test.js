import assert from 'node:assert/strict';
import test from 'node:test';
import { createSeededRandom, generatePrompts } from '../engine.js';
import { buildPage1GenerationPromptCards } from '../page1PromptOutputs.js';
import { naturalFixtureLocks } from './midjourneyNaturalFixtures.js';

const actionId = 'specified-standing-side-kick-fists';
const upper = 'She stands on one leg in a playful pose, both hands curled into loose fists in front of her chest.';
const full = upper + ' Her other leg kicks out to the side with the knee bent and the foot raised well off the ground.';
const waist = 'She balances on one leg, her weight shifted over the supporting hip. Her free thigh angles slightly out to the side, with the knee bent and the heel drawn back behind her. Both hands form loose fists in front of her chest.';

test('side kick keeps the bent leg and chest-level fists only in its revised waist-up projection', () => {
  for (const [framing, pose] of [
    ['全身鏡頭 (Full Body Shot)', full],
    ['牛仔中景 (Cowboy Shot)', full],
    ['中景鏡頭 (Medium Shot)', waist],
    ['胸上特寫', upper],
  ]) {
    const locks = naturalFixtureLocks({ subjectCount: '1', specifiedActionId: actionId, framingId: { byZh: framing } });
    const [result] = generatePrompts(1, locks, [], { random: createSeededRandom('side-kick-waist') });
    const cards = Object.fromEntries(buildPage1GenerationPromptCards(result).map(card => [card.id, card.value]));
    assert.equal(result.selection.specifiedActionId, actionId);
    for (const id of ['gpt', 'grok', 'ai', 'nano-banana-2.1']) {
      assert.ok(cards[id].includes(pose), framing + '/' + id);
      if (pose === waist) assert.ok(!cards[id].includes(upper), id);
    }
    assert.ok(cards['chest-up-portrait'].includes(upper));
    assert.ok(cards['grok-imagine'].includes(full));
    for (const id of ['full-body-character', 'chest-up-portrait', 'grok-imagine']) assert.ok(!cards[id].includes(waist), id);
  }
});
