import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls } from './engine.js';
import { applyWritingVersions, buildDllWritingSources, restoreDllWritingSource } from './promptWritingVersions.js';
import { buildPage1DisplayOutputs } from './page1PromptOutputs.js';
import { getGrokImagineResult, withGrokImagineForSave } from './grokImagineResult.js';
import { getReferencePersonPreview } from './referencePersonPreview.js';
import { attachMidjourneySettingsToPrompt } from '../features/page1/midjourneyParameterState.js';
import { serializeFavoritePrompt, deserializeFavoritePrompt } from '../features/saved-cards/cardCodec.js';

function bookshop() {
  const locks = createEmptyLocks();
  const choices = {
    imageTypePresetId: '寫實攝影', aspectRatio: '3:4 直向人像', framingId: '中景鏡頭 (Medium Shot)',
    angleId: '平視高度鏡頭', orbitId: '左前 45 度', lensId: '20mm 超廣角', apertureId: 'f/5.6 中等景深',
    facialFeaturesId: '日系清透臉', skinDetailsId: '自然雀斑', bodyTypeId: '運動緊實身形',
    hairstyleId: '柔波長髮', hairColorId: '自然黑', gazeId: '看鏡頭', specifiedActionId: '交叉腿站姿',
    topId: '襯衫', topColorId: '白色', pantsId: '直筒牛仔褲', bottomColorId: '深藍色',
    shoesId: '樂福鞋', shoesColorId: '黑色', locationId: '室內：古書二手書店',
    lightingId: '室內午後柔亮日光', lightDirectionId: '側向柔光', filmId: '富士 Classic Chrome 低彩編輯感',
    mjAspectRatio: '跟隨 PAGE1',
  };
  for (const control of getLockControls()) {
    const option = choices[control.key]
      ? control.options.find(item => item.zh === choices[control.key])
      : control.options.find(item => ['全無', '無額外表情'].includes(item.zh));
    if (option) locks[control.key] = option.id;
  }
  return { ...locks, subjectCount: '1', subjectSizeId: 'small', subjectPlacementId: 'left-low' };
}

test('bookshop writing versions reuse one selection across previews, DLL and saved text', () => {
  const generate = writingVersions => generatePrompts(1, bookshop(), [], {
    random: createSeededRandom('page1-seven-bookshop-v1'), writingVersions,
  })[0];
  const prompt = generate(true);
  const defaults = generate(false);
  assert.equal(applyWritingVersions(prompt, {}), prompt);
  assert.deepEqual(buildPage1DisplayOutputs(prompt), buildPage1DisplayOutputs(defaults));
  assert.deepEqual(prompt.selection, defaults.selection);
  for (const [id, versions] of Object.entries({ 'grok-imagine': ['1.0','1.1'], grok: ['1.0'], ai: ['1.0','1.1'] })) {
    for (const version of versions) {
      const selected = applyWritingVersions(prompt, { [id]: version });
      const { cards, dllSources } = buildPage1DisplayOutputs(selected);
      const saved = deserializeFavoritePrompt(serializeFavoritePrompt(withGrokImagineForSave(selected)));
      const value = cards.find(card => card.id === id).value;
      assert.notEqual(value, buildPage1DisplayOutputs(prompt).cards.find(card => card.id === id).value);
      assert.equal(selected.selection, prompt.selection);
      assert.equal(dllSources.find(source => source.id === id).value, value);
      assert.equal(buildPage1DisplayOutputs(saved).cards.find(card => card.id === id).value, value);
      assert.match(value, /one-third/);
      assert.match(value, /lower left/);
      assert.match(value, /antique used-book shop/i);
      if (id === 'grok-imagine') assert.match(value, /legs naturally crossed/i);
      if (id === 'ai') assert.ok(value.endsWith(prompt.midjourneyPrompt.match(/--v .*$/)[0]));
    }
  }
  const selected = applyWritingVersions(attachMidjourneySettingsToPrompt(prompt, {mjStylize: 321}), {ai:'1.1'});
  assert.match(selected.midjourneyPrompt, /--s 321/);
  const wide = applyWritingVersions(attachMidjourneySettingsToPrompt(prompt, {mjAspectRatio: '16:9'}), {ai:'1.0'});
  assert.match(wide.midjourneyPrompt, /Aspect Ratio\n16:9\b/);
  assert.match(wide.midjourneyPrompt, /--ar 16:9\b/);
  const reference = applyWritingVersions(getReferencePersonPreview(prompt), {ai:'1.1', grok:'1.0', 'grok-imagine':'1.0'});
  for (const value of [reference.midjourneyPrompt, reference.zImagePrompt, getGrokImagineResult(reference)]) {
    assert.match(value, /attached reference image/);
    assert.doesNotMatch(value, /straight-leg jeans/);
  }
});

test('DLL draft keeps every bookshop writing version with its transferred reference and appendix', () => {
  const [prompt] = generatePrompts(1, bookshop(), [], { random: createSeededRandom('page1-seven-bookshop-v1'), writingVersions: true });
  const source = getReferencePersonPreview(prompt);
  const options = { referencePerson: true, customEnabled: true, customText: 'Keep the aged books visible.' };
  const sources = structuredClone(buildDllWritingSources(source, {}, 'everyday-snapshots', options));
  for (const entry of sources) {
    if (!['ai', 'grok', 'grok-imagine'].includes(entry.id)) {
      assert.equal(entry.writingTexts, undefined);
      continue;
    }
    assert.equal(entry.value, entry.writingTexts['2.0']);
    for (const [version, value] of Object.entries(entry.writingTexts)) {
      const displayed = buildPage1DisplayOutputs(applyWritingVersions(source, { [entry.id]: version }), 'everyday-snapshots', options);
      assert.equal(value, displayed.cards.find(card => card.id === entry.id).value);
    }
    const old = { id: entry.id, value: entry.writingTexts['1.0'] };
    assert.equal(restoreDllWritingSource(old, sources).writingTexts, entry.writingTexts);
    const edited = { ...old, value: 'A previously saved scene.' };
    assert.equal(restoreDllWritingSource(edited, sources), edited);
  }
});

test('classic Grok prints selected eyewear and neck accessory as individual fields', () => {
  const locks = bookshop();
  for (const [key, label] of [['eyewearId', '粗框眼鏡'], ['neckAccessoryId', '金屬細頸圈']]) {
    locks[key] = getLockControls().find(control => control.key === key)
      .options.find(option => option.zh === label).id;
  }
  const [prompt] = generatePrompts(1, locks, [], { random: createSeededRandom('page1-seven-bookshop-v1'), writingVersions: true });
  const text = getGrokImagineResult(applyWritingVersions(prompt, { 'grok-imagine':'1.1' }));
  assert.equal(text.match(/^Eyewear: .+/gm)?.length, 1);
  assert.equal(text.match(/^Neck Accessory: .+/gm)?.length, 1);
});
