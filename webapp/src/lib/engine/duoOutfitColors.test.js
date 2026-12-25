import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls } from '../engine.js';
import { buildPage1GenerationPromptCards } from '../page1PromptOutputs.js';

const controls = getLockControls();
const id = (key, zh) => controls.find(control => control.key === key).options.find(option => option.zh.includes(zh)).id;
const base = { ...createEmptyLocks(), subjectCount: '2', duoStudio: { action: 'stand' }, framingId: id('framingId', '全身鏡頭') };
const outputs = locks => buildPage1GenerationPromptCards(generatePrompts(1, { ...base, ...locks }, [], { random: createSeededRandom('colours') })[0]);
const other = { A: 'B', B: 'A' };
const preset = controls.find(control => control.key === 'outfitPresetAId').options.find(option => option.zh.startsWith('套裝：')).id;
const pieces = {
  separates: role => ({ [`top${role}Id`]: id('topAId', '襯衫'), [`top${role}ColorId`]: 'mint-green', [`skirt${role}Id`]: id('skirtAId', 'A 字長裙'), [`bottom${role}ColorId`]: 'burgundy' }),
  dress: role => ({ [`dress${role}Id`]: id('dressAId', '針織長洋裝'), [`dress${role}ColorId`]: 'mint-green' }),
};
const wanted = { separates: ['mint', 'burgundy'], dress: ['mint'] };

for (const role of ['A', 'B']) for (const kind of ['separates', 'dress']) {
  test(`person ${role} keeps the ${kind} colours while the other one wears a set`, () => {
    // Compact outputs may leave colours out; what they write must not depend on the other person.
    const plain = outputs({ ...pieces[kind](role), ...pieces.dress(other[role]), [`dress${other[role]}ColorId`]: 'white' });
    const withSet = outputs({ ...pieces[kind](role), [`outfitPreset${other[role]}Id`]: preset });
    let checked = 0;
    withSet.forEach(({ title, value }, index) => {
      for (const colour of wanted[kind]) {
        if (!new RegExp(colour, 'i').test(plain[index].value)) continue;
        checked += 1;
        assert.match(value, new RegExp(colour, 'i'), `${title}: ${colour}`);
      }
    });
    assert.ok(checked >= 2 * wanted[kind].length, `only ${checked} places name a colour`);
  });
}

test('a set still decides the colours of the person who wears it', () => {
  const [{ value }] = outputs({ ...pieces.separates('A'), outfitPresetAId: preset, outfitPresetBId: preset });
  assert.doesNotMatch(value, /mint|burgundy/i);
});
