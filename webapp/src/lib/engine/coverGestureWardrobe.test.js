import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls, normalizeLocks } from '../engine.js';
import { buildMarkdownExport, buildRestoreLocks, parseExportedMarkdownPrompt } from '../../features/saved-cards/cardCodec.js';
import { withGrokImagineForSave } from '../grokImagineResult.js';
import { applyWritingVersions, WRITING_VERSIONS } from '../promptWritingVersions.js';
import { buildPage1GenerationPromptCards } from '../page1PromptOutputs.js';
import { COVER_CHEST_GROIN_GESTURE_ID } from './gazeGesture.js';

const controls = getLockControls();
const item = (key, label) => controls.find(control => control.key === key).options
  .find(option => label ? option.zh === label : option.en && option.zh !== '全無' && option.id !== 'random');
const ordinary = {
  ...createEmptyLocks(), subjectCount: '1', specifiedActionId: 'specified-standing-natural',
  gestureId: COVER_CHEST_GROIN_GESTURE_ID, framingId: item('framingId', '全身鏡頭 (Full Body Shot)').id,
  topId: item('topId', '襯衫').id, pantsId: item('pantsId', '直筒牛仔褲').id, outerwearId: item('outerwearId', '西裝外套').id,
  legwearId: item('legwearId', '透膚絲襪').id, earringsId: item('earringsId', '小型金屬耳環').id,
  eyewearId: item('eyewearId', '粗框眼鏡').id, shoesId: item('shoesId', '樂福鞋').id, neckAccessoryId: item('neckAccessoryId', '金屬細頸圈').id,
};
const generate = (locks, seed = 'cover-garment-design') => generatePrompts(1, { ...ordinary, ...locks }, [], {
  random: createSeededRandom(seed), writingVersions: true,
})[0];
const garmentId = /^wardrobe:(?:上身|下身|外套|裙裝|褲裝|連身|套裝|特殊穿搭)/;

function assertGestureWardrobe(wardrobe) {
  assert.ok(!wardrobe.some(piece => garmentId.test(piece.id) && piece.en));
  for (const key of ['earringsId', 'eyewearId', 'legwearId', 'shoesId', 'neckAccessoryId']) {
    assert.ok(wardrobe.some(piece => piece.id === ordinary[key]), key);
  }
}

test('covered pose suppresses garment sources in six cards and keeps the dressed neutral reference', () => {
  const p = generate({});
  for (const card of buildPage1GenerationPromptCards(p)) {
    if (card.id === 'full-body-character') {
      assert.match(card.value, /shirt/i);
      assert.match(card.value, /straight-leg jeans/i);
      assert.doesNotMatch(card.value, /her groin/i);
    } else {
      assert.doesNotMatch(card.value, /shirt|straight-leg jeans|blazer/i, card.id);
      assert.match(card.value, /left forearm/i, card.id);
      if (card.id === 'chest-up-portrait') assert.doesNotMatch(card.value, /her groin/i);
      else assert.match(card.value, /right palm/i, card.id);
    }
  }
  assertGestureWardrobe(p.structured.Wardrobe);
  for (const key of ['topId', 'pantsId', 'outerwearId', 'gestureId']) assert.equal(p.selection[key], ordinary[key]);
});

test('explicit complete outfits and random clothing cannot displace the gesture or selected accessories', () => {
  for (const config of [{ dressId: item('dressId').id }, { outfitPresetId: item('outfitPresetId').id },
    { specialOutfitId: item('specialOutfitId').id }, { specialOutfitId: 'random', topId: 'random' },
    { topId: '', pantsId: '', outerwearId: '' }]) {
    const p = generate(config);
    const imagine = buildPage1GenerationPromptCards(p).find(c => c.id === 'grok-imagine');
    assert.match(imagine.value, /right palm/i);
    assertGestureWardrobe(p.structured.Wardrobe);
  }
});

test('owned hands release garment suppression, preserving the old gesture and phone behavior', () => {
  for (const paused of [{ propId: 'selfie-natural-right-arm' }, { specifiedActionId: 'specified-sitting-hug-knees' }]) {
    const p = generate(paused);
    assert.deepEqual(buildPage1GenerationPromptCards(p), buildPage1GenerationPromptCards(generate({ ...paused, gestureId: 'none' })));
  }
  assert.match(generate({ gestureId: 'gesture-legacy-arm-cover-chest' }).grokPrompt, /shirt/i);
});

test('the cropped pose and every alternate writing use effective wardrobe; Grok retains both hands', () => {
  for (const framing of ['中景鏡頭 (Medium Shot)', '全臉傾斜特寫']) {
    const p = generate({ framingId: item('framingId', framing).id });
    for (const [id, versions] of Object.entries(WRITING_VERSIONS)) {
      for (const [version] of versions) {
        const projected = applyWritingVersions(p, { [id]: version });
        const { value } = buildPage1GenerationPromptCards(projected).find(card => card.id === id);
        assert.doesNotMatch(value, /straight-leg jeans|shirt|blazer/i, id + version);
        if (id === 'grok-imagine') {
          assert.match(value, /left forearm/i);
          assert.match(value, /right palm/i);
        } else if (framing.includes('Medium')) {
          assert.match(value, /left forearm/i);
          assert.doesNotMatch(value, /right palm/i);
        }
      }
    }
    assert.match(p.extraPrompts.find(entry => entry.id === 'full-body-character').text, /shirt/i);
  }
});

test('Markdown restore releases the original garment locks when the gesture is cleared', () => {
  const color = item('topColorId', '紅色').id;
  const p = generate({ topColorId: color });
  const saved = withGrokImagineForSave({ ...p, source: 'page1' });
  const restored = normalizeLocks(buildRestoreLocks(parseExportedMarkdownPrompt(buildMarkdownExport(saved), controls).selection, controls), controls);
  for (const key of ['gestureId', 'topId', 'pantsId', 'outerwearId', 'earringsId', 'topColorId']) {
    assert.equal(restored[key], p.selection[key], key);
  }
  assert.match(generate({ ...restored, gestureId: 'none' }).grokPrompt, /red shirt/i);
  assert.doesNotMatch(generate(restored).grokPrompt, /red shirt/i);
});

test('the eligible stockings keep their own source without the automatic garter belt for a paused bikini', () => {
  const p = generate({ pantsId: item('pantsId', '比基尼下身').id, legwearId: item('legwearId', '膝上蕾絲吊帶襪').id });
  const stockings = p.structured.Wardrobe.find(i => i.id === p.selection.legwearId);
  assert.equal(stockings.meta.conditionalGarterBeltLayer, undefined);
  const main = buildPage1GenerationPromptCards(p).find(c => c.id === 'grok-imagine');
  assert.match(main.value, /stockings/i);
  assert.doesNotMatch(main.value, /worn over the bottoms/i);
});
