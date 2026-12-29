import test from 'node:test';
import assert from 'node:assert/strict';
import database from '../../data/database.json' with { type: 'json' };
import { createSeededRandom, generatePrompts } from '../engine.js';
import { embroideryFits, withoutUnfitEmbroidery } from './embroidery.js';

const rows = Object.values(database.Wardrobe).flat();
const added = rows.filter(row => row.stableId.includes(':embroidery-'));
const id = zh => rows.find(row => row.zh === zh).stableId;
const find = (category, slug) => added.find(row => row.stableId === `wardrobe:${category}:embroidery-${slug}`);
const generate = (locks, seed = 'embroidery') => generatePrompts(1, locks, [], { random: createSeededRandom(seed) })[0];
const all = value => JSON.stringify(value);

test('sixteen embroidery patterns exist and are never drawn at random', () => {
  assert.equal(added.length, 16);
  assert.ok(added.every(row => row.randomEligible === false));
  for (let seed = 0; seed < 300; seed += 1) {
    const text = all(generate({ topPatternId: 'random', outerwearPatternId: 'random', bottomPatternId: 'random' }, 'random-' + seed));
    assert.ok(added.every(row => !text.includes(row.en)), 'seed ' + seed);
  }
});

test('a chosen embroidery reaches the prompt', () => {
  const sleeve = find('外套圖案-outerwear-surface-design', 'sleeve-sakura');
  const result = generate({ outerwearId: id('毛呢大衣'), outerwearPatternId: sleeve.stableId });
  assert.ok(all(result).includes(sleeve.en));
});

test('sleeve embroidery needs sleeves and side embroidery needs trousers', () => {
  const pattern = slug => ({ id: `wardrobe:上身圖案-top-surface-design:embroidery-${slug}` });
  assert.equal(embroideryFits(pattern('sleeve-sakura'), { zh: '坦克背心' }), false);
  assert.equal(embroideryFits(pattern('sleeve-sakura'), { zh: '襯衫' }), true);
  assert.equal(embroideryFits(pattern('side-dragon'), { id: 'wardrobe:裙裝-skirts:x' }), false);
  assert.equal(embroideryFits(pattern('side-dragon'), { id: 'wardrobe:褲裝-pants:x' }), true);
  const items = [pattern('sleeve-sakura')];
  assert.deepEqual(withoutUnfitEmbroidery(items, { topPattern: items[0], top: { zh: '坦克背心' } }), []);
});
