import test from 'node:test';
import assert from 'node:assert/strict';
import { presentOutputs } from './page1OutputPresentation.js';

const cards = ['full-body-character', 'nano-banana-2.1', 'ai', 'grok', 'chest-up-portrait', 'grok-imagine', 'gpt']
  .map(id => Object.freeze({ id, value: '  ' + id + '\n', title: id }));

test('PAGE1 projects five main and two portrait choices without editing source text', () => {
  const { available, selected } = presentOutputs(cards);
  assert.deepEqual(available.map(item => item.title), [
    'GPT Image', 'Z-Image', 'Midjourney', 'Grok Imagine', 'NanoBanana', '胸上特寫照', '全身照',
  ]);
  assert.deepEqual(available.map(item => item.row), [1, 1, 1, 1, 1, 2, 2]);
  assert.equal(selected.id, 'gpt');
  for (const card of cards) assert.equal(presentOutputs(cards, card.id).selected.value, card.value);
});

test('invalid selections fall back, portrait-only and empty modes cannot display stale text', () => {
  const { selected } = presentOutputs([cards[0], {id:'gpt', value:'  '}], 'gpt');
  assert.equal(selected.row, 2);
  assert.equal(selected.id, 'full-body-character');
  assert.equal(presentOutputs([], 'ai').selected, undefined);
});
