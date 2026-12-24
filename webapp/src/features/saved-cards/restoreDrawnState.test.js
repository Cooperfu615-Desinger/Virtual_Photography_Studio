import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyLocks, generatePrompts, getLockControls } from '../../lib/engine.js';
import { transitionPage1Locks } from '../page1/lockTransitions.js';
import { buildRestoreLocks, deserializeFavoritePrompt, sanitizeStoredPrompt, serializeFavoritePrompt } from './cardCodec.js';

const lockOption = (key, zh) => getLockControls([]).find(control => control.key === key).options.find(option => option.zh === zh);

test('a card keeps 柔順自然 on a hairstyle that once meant wet hair; a card without the field still becomes wet', () => {
  const controls = getLockControls([]), plain = createEmptyLocks().hairStylingStateId, wet = lockOption('hairStylingStateId', '濕髮分束').id;
  const styles = controls.find(control => control.key === 'hairstyleId').options
    .filter(option => buildRestoreLocks({ hairstyleId: option.id }, controls).hairStylingStateId === wet);
  assert.ok(styles.length > 0);
  for (const { id, zh } of styles) {
    const prompt = generatePrompts(1, { ...createEmptyLocks(), hairstyleId: id })[0];
    assert.equal(prompt.selection.hairStylingStateId, plain, zh);
    const stored = JSON.parse(JSON.stringify(deserializeFavoritePrompt(serializeFavoritePrompt(prompt))));
    assert.equal(buildRestoreLocks(stored.selection, controls).hairStylingStateId, plain, zh);
    assert.equal(sanitizeStoredPrompt(stored).selection.hairStylingStateId, plain, zh);
    const old = { ...prompt.selection };
    delete old.hairStylingStateId;
    assert.equal(sanitizeStoredPrompt({ ...prompt, selection: old }).selection.hairStylingStateId, wet, zh);
  }
});

test('restoring a draw of two people keeps the accessory they share and their hair state', () => {
  const controls = getLockControls([]);
  const random = Math.random;
  let seed = 7;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  try {
    let shared = 0;
    for (let index = 0; index < 60; index += 1) {
      const [prompt] = generatePrompts(1, { ...createEmptyLocks(), subjectCount: '2' });
      const locks = transitionPage1Locks({ previousLocks: createEmptyLocks(), candidateLocks: buildRestoreLocks(prompt.selection, controls), lockControls: controls, activeLibrary: [], restoringSelection: true });
      const [again] = generatePrompts(1, locks);
      // 全無 writes nothing, so it may join the list.
      const written = part => JSON.stringify(part.filter(item => item.zh !== '全無').map(item => [item.id, item.en]));
      for (const part of ['Character', 'Wardrobe']) assert.equal(written(again.structured[part]), written(prompt.structured[part]));
      const wardrobe = written(prompt.structured.Wardrobe);
      if (['headAccessoryId', 'eyewearId', 'earringsId', 'neckAccessoryId', 'waistAccessoryId'].some(key => prompt.selection[key] && wardrobe.includes(prompt.selection[key]))) shared += 1;
    }
    assert.ok(shared > 0);
  } finally { Math.random = random; }
});
