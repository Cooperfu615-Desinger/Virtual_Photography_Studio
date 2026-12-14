import test from 'node:test';
import assert from 'node:assert/strict';
import { getLockControls } from '../../lib/engine.js';
import { buildMarkdownExport, buildRestoreLocks, deserializeFavoritePrompt, parseExportedMarkdownPrompt,
  parseLocksFromStandardPrompt, serializeFavoritePrompt } from './cardCodec.js';
import { wardrobeAngles, wardrobeExamples, wardrobeLocks, renderWardrobe } from '../../../../scripts/wardrobe_visibility_matrix.mjs';

const controls = getLockControls();
const option = (key, label) => controls.find(c => c.key === key).options.find(o => o.zh === label);
const parse = text => parseLocksFromStandardPrompt(text, controls);
function shot(fields, angle, overrides = {}) {
  return renderWardrobe(wardrobeLocks({ ...fields, orbitId: wardrobeAngles[angle / 45] }, overrides), 'v2-prose-recovery');
}

test('projected prose retains the coat, shirt, fit, wearer colors and waist belt without guessing hidden hardware', () => {
  const fields = { ...wardrobeExamples.punk, topId: '襯衫', topColorId: '白色', outerwearColorId: '黑色', ...wardrobeExamples.belt };
  for (const angle of [90, 135, 180, 225, 270]) {
    const { prompt, outputs } = shot(fields, angle);
    for (const text of [outputs.gpt, outputs.grok, outputs['nano-banana-2.1']]) {
      const { locks, matchedControls } = parse(text);
      for (const key of ['topId', 'outerwearId', 'outerwearFitId', 'topColorId', 'outerwearColorId', 'waistAccessoryId']) {
        assert.equal(locks[key], prompt.selection[key], key + '/' + angle);
        assert.deepEqual(matchedControls.filter(c => c.key === key).map(c => c.option.id), [locks[key]]);
      }
      for (const key of ['outerwearOpeningId', 'topPatternId']) assert.equal(locks[key], '', key);
    }
  }
});

test('a pasted compact camera clause preserves the orbit so regeneration does not put the fasteners back', () => {
  for (const [i, orbit] of wardrobeAngles.entries()) {
    const { outputs, prompt } = shot({ ...wardrobeExamples.punk, ...wardrobeExamples.belt, topId: '襯衫' }, i * 45);
    for (const key of ['gpt', 'grok', 'ai', 'nano-banana-2.1', 'chest-up-portrait', 'grok-imagine']) {
      const { locks, matchedControls } = parse(outputs[key]);
      assert.equal(locks.orbitId, prompt.selection.orbitId, orbit + '/' + key);
      assert.equal(matchedControls.filter(c => c.key === 'orbitId').length, 1);
      if (key === 'ai') continue; // Compact names alone cannot prove a garment selection.
      const regenerated = renderWardrobe(buildRestoreLocks(locks, controls), 'v2-reapply').outputs.gpt;
      assert.match(regenerated, /punk leather jacket with metal studs/i);
      if ([0, 1, 7].includes(i)) assert.match(regenerated, /prominent zipper hardware/i);
      else assert.doesNotMatch(regenerated, /zipper|off-center buckle|placket construction|chest graphic/i);
    }
    assert.equal(parse(outputs['full-body-character']).locks.orbitId, '');
  }
  for (const text of ['Back view.', 'Wardrobe: shirt, back view.', 'Scene: Full-body portrait, back view.',
    'Composition: front view, back view.', 'Subject: Her back view.', 'Lighting: left profile view.']) {
    assert.equal(parse(text).locks.orbitId, '', text);
  }
});

test('closed coat is recovered only with explicit closure evidence on the same wearer', () => {
  for (const angle of [0, 90, 180]) {
    const { outputs, prompt } = shot(wardrobeExamples.hoodie, angle);
    const { locks } = parse(outputs.gpt);
    for (const key of ['outerwearId', 'outerwearFitId', 'outerwearOpeningId']) {
      assert.equal(locks[key], prompt.selection[key], key + '/' + angle);
    }
  }
  const partial = shot(wardrobeExamples.punk, 180).outputs.gpt;
  assert.equal(parse(partial + '\n\nScene: a different jacket, worn closed.').locks.outerwearOpeningId, '');
  assert.equal(parse('Wardrobe: worn closed.').locks.outerwearOpeningId, '');
});

test('rear dress prose stays on the dress channel, with swatch or ordered palette, in either menu', () => {
  const label = '連身：短版｜亮面乳膠拉鏈洋裝';
  const palette = controls.find(c => c.key === 'topBottomPaletteId').options.find(o => o.topColor && o.bottomColor);
  for (const source of ['dressId', 'outfitPresetId']) {
    for (const extra of [{ dressColorId: 'red' }, { topBottomPaletteId: palette.id }]) {
      const { outputs } = shot({ [source]: label, topId: '全無', pantsId: '全無' }, 180, extra);
      assert.doesNotMatch(outputs.gpt, /center-front zipper/);
      const { locks, matchedControls } = parse(outputs.gpt);
      assert.equal(locks.dressId, option('dressId', label).id);
      assert.equal(locks.outfitPresetId, '');
      assert.ok(!matchedControls.some(c => c.key.startsWith('outfitPreset')));
      assert.equal(locks.dressColorId, extra.dressColorId || '');
      assert.equal(locks.topBottomPaletteId, extra.topBottomPaletteId || 'none');
      const original = shot({ [source]: label, topId: '全無', pantsId: '全無' }, 0, extra);
      const front = parse(original.outputs.gpt).locks;
      for (const key of ['dressId', 'outfitPresetId', 'dressColorId', 'topBottomPaletteId']) assert.equal(locks[key], front[key]);
      assert.equal(locks.dressAId, '');
      assert.equal(locks.dressBId, '');
    }
  }
});

test('cropped shirts retain an explicit hem and do not infer one from another role', () => {
  const fields = { topId: '襯衫', topFitId: '短版緊身', topStylingId: '自然放出', topColorId: '白色' };
  const { outputs, prompt } = shot(fields, 180);
  for (const text of [outputs.gpt, outputs.grok, outputs['nano-banana-2.1']]) {
    const { locks } = parse(text);
    for (const key of Object.keys(fields)) assert.equal(locks[key], prompt.selection[key], key);
  }
  const hem = option('topStylingId', '衣襬遮住部分下身');
  const pair = parse('Woman 1: ' + hem.en + '. Woman 2: plain clothing.').locks;
  assert.equal(pair.topStylingAId, hem.id);
  assert.equal(pair.outerwearAStylingId, '');
  assert.equal(pair.topStylingBId, '');
  assert.equal(pair.outerwearBStylingId, '');
});

test('explicit woman sections keep the two sets of accessories, opening controls and colors separate', () => {
  for (const [a, b] of [['A','B'], ['B','A']]) {
    const fields = {
      [`top${a}Id`]: '襯衫', [`top${b}Id`]: '短袖上衣',
      [`outerwear${a}Id`]: '龐克風皮衣', [`outerwear${a}OpeningId`]: '拉鏈拉一半',
      [`outerwear${b}Id`]: '西裝外套', [`outerwear${b}OpeningId`]: '扣子扣一半',
      [`outerwear${a}ColorId`]: '紅色', [`outerwear${b}ColorId`]: '白色',
      [`waistAccessory${a}Id`]: '鉚釘皮革腰帶', [`waistAccessory${b}Id`]: '寬版皮革腰帶',
    };
    for (const angle of [0, 135, 180, 270]) {
      const { outputs, prompt } = shot(fields, angle, { subjectCount: '2' });
      for (const text of [outputs.gpt, outputs['nano-banana-2.1']]) {
        const { locks } = parse(text);
        assert.equal(locks.subjectCount, '2');
        for (const key of Object.keys(fields)) {
          assert.equal(locks[key], angle && key.endsWith('OpeningId') ? '' : prompt.selection[key], key + '/' + angle);
        }
      }
    }
  }
  const unlabeled = parse('Two adult women. ' + option('waistAccessoryAId', '鉚釘皮革腰帶').en).locks;
  assert.equal(unlabeled.waistAccessoryAId, '');
  assert.equal(unlabeled.waistAccessoryBId, '');
});

test('prose recovery keeps exact historical aliases and does not guess from a word, another subject or scene', () => {
  const punk = option('outerwearId', '龐克風皮衣');
  const before = structuredClone(punk);
  const legacy = punk.meta.legacyPromptAliases[0];
  assert.equal(parse('Wardrobe: ' + legacy).locks.outerwearId, punk.id);
  for (const text of ['Metal studs. Fitted sleeves.', 'Wardrobe: leather jacket.',
    'Wardrobe: a shirt. Scene: fitted punk leather jacket with metal studs.',
    'Wardrobe: punk leather jacket with metal studsong.']) {
    assert.notEqual(parse(text).locks.outerwearId, punk.id, text);
  }
  assert.deepEqual(punk, before);
  const card = shot({ characterProfileId: '30_Kaori', topId: '全無', pantsId: '全無' }, 0);
  assert.match(card.outputs.gpt, /Black leather biker jacket/i);
  assert.equal(parse(card.outputs.gpt).locks.outerwearId, '');
});

test('Saved Cards and Markdown retain the original shooting text and even omitted front selections', () => {
  for (const fields of [wardrobeExamples.punk, wardrobeExamples.hoodie, { ...wardrobeExamples.shirt, ...wardrobeExamples.belt }]) {
    const { prompt } = shot(fields, 180);
    const frozen = JSON.stringify(prompt);
    const json = deserializeFavoritePrompt(JSON.parse(JSON.stringify(serializeFavoritePrompt(prompt))));
    const md = parseExportedMarkdownPrompt(buildMarkdownExport(prompt), controls, 'v2-restore');
    for (const item of [json, md]) {
      for (const field of ['grokPrompt', 'zImagePrompt', 'midjourneyPrompt', 'nanoBananaPrompt']) assert.equal(item[field], prompt[field]);
      const restored = buildRestoreLocks(item.selection, controls);
      for (const key of [...Object.keys(fields), 'orbitId']) assert.equal(restored[key], prompt.selection[key], key);
      const regenerated = renderWardrobe(restored, 'v2-prose-recovery').outputs.gpt;
      assert.doesNotMatch(regenerated, /prominent zipper hardware|placket construction|off-center buckle/);
      const front = renderWardrobe({ ...restored, orbitId: option('orbitId', '正面 0 度').id }, 'v2-prose-recovery').outputs.gpt;
      assert.match(front, /prominent zipper hardware|placket construction|front zipper fully zipped/);
    }
    assert.equal(JSON.stringify(prompt), frozen);
  }
});

test('rear selections survive storage while bare prose restores only visible layers', () => {
  for (const topId of ['坦克背心', '平口上衣']) for (const outerwearStylingId of ['全無', '單肩露出', '雙肩露出']) {
    const fields = { topId, topColorId: '淺灰色', outerwearId: '龐克風皮衣', outerwearColorId: '黑色',
      outerwearFitId: '合身', outerwearStylingId, framingId: '牛仔中景 (Cowboy Shot)' };
    const { prompt, outputs } = shot(fields, 180);
    const original = JSON.stringify(prompt);
    for (const stored of [deserializeFavoritePrompt(JSON.parse(JSON.stringify(serializeFavoritePrompt(prompt)))),
      parseExportedMarkdownPrompt(buildMarkdownExport(prompt), controls, 'rear-layer')]) {
      assert.equal(stored.grokPrompt, outputs.gpt);
      const restored = buildRestoreLocks(stored.selection, controls);
      for (const key of Object.keys(fields)) assert.equal(restored[key], prompt.selection[key], key);
      const front = renderWardrobe({ ...restored, orbitId: option('orbitId', wardrobeAngles[0]).id }, 'v2-prose-recovery');
      assert.ok(front.outputs.gpt.includes(option('topId', topId).en));
    }
    assert.equal(JSON.stringify(prompt), original);
    for (const text of [outputs.gpt, outputs.grok, outputs['nano-banana-2.1']]) {
      const { locks } = parse(text);
      for (const key of ['outerwearId', 'outerwearColorId', 'outerwearFitId', 'topId', 'topColorId', 'outerwearStylingId']) {
        const hidden = outerwearStylingId === '全無' && ['topId', 'topColorId', 'outerwearStylingId'].includes(key);
        assert.equal(locks[key], hidden ? '' : prompt.selection[key], topId + '/' + outerwearStylingId + '/' + key);
      }
    }
  }
  const hem = shot({ topId: '坦克背心', topStylingId: '衣襬遮住部分下身', outerwearId: '龐克風皮衣' }, 180);
  assert.equal(parse(hem.outputs.gpt).locks.topId, '');
});
