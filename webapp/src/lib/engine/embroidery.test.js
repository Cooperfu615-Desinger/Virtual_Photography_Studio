import test from 'node:test';
import assert from 'node:assert/strict';
import database from '../../data/database.json' with { type: 'json' };
import { createSeededRandom, generatePrompts, getLockControls } from '../engine.js';
import { parseLocksFromStandardPrompt } from '../../features/saved-cards/cardCodec.js';
import { patternUnfitReason, withoutUnfitPatterns } from './patternFit.js';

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

const pattern = (category, zh) => rows.find(row => row.zh === zh && row.stableId.includes(category));
const garment = zh => ({ ...rows.find(row => row.zh === zh), id: id(zh) });
const reason = (category, name, wear) => {
  const row = pattern(category, name);
  return patternUnfitReason({ ...row, id: row.stableId }, garment(wear));
};

test('embroidery only goes where the garment has room for it', () => {
  assert.equal(reason('上身圖案', '雙袖櫻花刺繡', '坦克背心'), 'sleeveless');
  assert.equal(reason('上身圖案', '雙袖櫻花刺繡', '高領連身上衣'), 'sleeveless');
  assert.equal(reason('上身圖案', '雙袖櫻花刺繡', '襯衫'), '');
  assert.equal(reason('下身圖案', '側邊昇龍刺繡', '西裝長褲'), '');
  for (const wear of ['迷你裙', '牛仔短褲', '七分褲', '比基尼下身']) assert.equal(reason('下身圖案', '側邊昇龍刺繡', wear), 'no-trouser-leg', wear);
  assert.equal(reason('下身圖案', '下襬櫻花刺繡', '蕾絲丁字褲'), 'no-hem');
  assert.equal(reason('下身圖案', '下襬櫻花刺繡', '短褲'), '');
});

test('pasties take no print and bras take no large chest graphic', () => {
  for (const wear of ['X形胸貼', '創可貼造型胸貼', '小三角細繩比基尼上身']) assert.equal(reason('上身圖案', '粗橫條紋', wear), 'micro-top', wear);
  for (const wear of ['蕾絲胸罩', '比基尼上身']) {
    assert.equal(reason('上身圖案', '胸前復古標語印花', wear), 'chest-print', wear);
    assert.equal(reason('上身圖案', '粗橫條紋', wear), '');
    assert.equal(reason('上身圖案', '左胸櫻花小繡', wear), '');
  }
  const print = pattern('上身圖案', '胸前龐克塗鴉印花');
  const chosen = { ...print, id: print.stableId };
  assert.deepEqual(withoutUnfitPatterns([chosen], { topPatternB: chosen, topB: garment('X形胸貼') }), []);
});

test('an unfit print never reaches any public output', () => {
  const print = pattern('上身圖案', '胸前龐克塗鴉印花');
  const outputs = generate({ topId: id('X形胸貼'), topPatternId: print.stableId });
  const prompts = Object.entries(outputs).filter(([key]) => key.endsWith('Prompt'));
  assert.ok(prompts.length >= 3);
  for (const [key, text] of prompts) assert.ok(!text.includes(print.en), key);
});

test('rewritten prints keep their previous English for restore', () => {
  const changed = ['上身圖案:粗橫條紋', '上身圖案:細橫條紋', '上身圖案:粗直條紋', '上身圖案:胸前復古標語印花', '外套圖案:背面狐面刺繡']
    .map(key => pattern(...key.split(':')));
  for (const row of changed) {
    const [previous] = row.legacyPromptAliases;
    assert.notEqual(previous, row.en);
    assert.equal(rows.filter(other => other !== row && [other.en, ...(other.legacyPromptAliases ?? [])].includes(previous)).length, 0, row.zh);
  }
  assert.ok(changed.every(row => !/stripe top|t-shirt styling|vermilion|into the wool/.test(row.en)));
  const controls = getLockControls();
  const back = controls.find(c => c.key === 'orbitId').options.find(o => o.zh.startsWith('背面')).id;
  for (const row of changed) {
    const top = row.stableId.includes(':上身圖案-');
    const key = top ? 'topPatternId' : 'outerwearPatternId';
    const result = generate({ ...(top ? { topId: id('襯衫') } : { outerwearId: id('毛呢大衣') }), [key]: row.stableId, orbitId: row.zh.startsWith('背面') ? back : 'none' });
    const current = result.grokPrompt.match(new RegExp(row.en.replace(/[.*+?${}()|[\]\\]/g, '\\$&'), 'i'))?.[0];
    assert.ok(current, row.zh);
    for (const text of [result.grokPrompt, result.grokPrompt.replace(current, row.legacyPromptAliases[0])]) {
      assert.equal(parseLocksFromStandardPrompt(text, controls).locks[key], row.stableId, row.zh);
    }
  }
});
