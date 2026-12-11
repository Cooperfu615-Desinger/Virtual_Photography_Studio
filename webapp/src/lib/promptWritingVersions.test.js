import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls } from './engine.js';
import { applyWritingVersions, buildDllWritingSources, normalizeWritingVersions, restoreDllWritingSource, WRITING_VERSIONS } from './promptWritingVersions.js';
import { buildPage1DisplayOutputs } from './page1PromptOutputs.js';
import { parseMidjourneyParameterTail } from './engine/midjourneyParameterTail.js';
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
  for (const [id, versions] of Object.entries({ 'grok-imagine': ['1.0','1.1'], grok: ['1.0'], ai: ['0.5','1.0','1.1'] })) {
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
  const wide = applyWritingVersions(attachMidjourneySettingsToPrompt(prompt, {mjAspectRatio: '16:9'}), {ai:'0.5'});
  assert.match(wide.midjourneyPrompt, /Aspect Ratio\n16:9\b/);
  assert.match(wide.midjourneyPrompt, /--ar 16:9\b/);
  const tagged = applyWritingVersions(attachMidjourneySettingsToPrompt(prompt, {mjAspectRatio:'16:9', mjStylize:321}), {ai:'1.0'}).midjourneyPrompt;
  assert.match(tagged, /She wears a white shirt.*crisp cotton poplin.*dark blue straight-leg jeans.*black classic loafers/i);
  assert.match(tagged, /setting: .*antique used-book shop.*camera: 16:9.*20mm.*f\/5\.6.*lighting: .*atmosphere: .*Classic Chrome/i);
  assert.match(tagged, /--ar 16:9\b/);
  assert.match(tagged, /--s 321\b/);
  assert.doesNotMatch(tagged, /\n|black black|She wearing|\bnone\b/i);
  const refTags = applyWritingVersions(getReferencePersonPreview(prompt), {ai:'1.0'}).midjourneyPrompt;
  assert.match(refTags, /attached reference image/);
  assert.doesNotMatch(refTags, /straight-leg jeans/);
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
      if (entry.id === 'ai') {
        const { content, tail } = parseMidjourneyParameterTail(value);
        assert.ok(content.endsWith(options.customText));
        assert.match(content, /same person and outfit from the attached reference image/);
        assert.equal(tail, parseMidjourneyParameterTail(source.midjourneyPrompt).tail);
      } else {
        assert.ok(value.endsWith(options.customText));
      }
    }
    const old = { id: entry.id, value: entry.writingTexts['1.0'] };
    assert.equal(restoreDllWritingSource(old, sources).writingTexts, entry.writingTexts);
    const edited = { ...old, value: 'A previously saved scene.' };
    assert.equal(restoreDllWritingSource(edited, sources), edited);
  }
});

test('MJ image URLs precede each writing, reference instructions and notes, with a single ratio permutation', () => {
  const urls = 'https://example.com/shop.jpg https://example.com/book.png';
  const options = { customEnabled: true, customText: 'Keep book titles legible.\nRetain the warm light.' };
  const originalUrl = 'https://example.com/original.png';
  const [prompt] = generatePrompts(1, { ...bookshop(), mjImageUrls: originalUrl }, [], {
    random: createSeededRandom('page1-seven-bookshop-v1'), writingVersions: true,
  });
  assert.ok(getReferencePersonPreview(prompt).midjourneyPrompt.startsWith(originalUrl + ' Use the attached reference image'));
  for (const [mjVersionId, selector] of [['v9', '--v 9'], ['niji-8', '--niji 8']]) {
    const current = attachMidjourneySettingsToPrompt(prompt, { mjVersionId, mjImageUrls: urls, mjRatios: '3:4 4:5' });
    for (const source of [current, getReferencePersonPreview(current)]) {
      const transferred = buildDllWritingSources(source, { ai: '1.1' }, '', options).find(item => item.id === 'ai');
      assert.equal(transferred.value, transferred.writingTexts['1.1']);
      for (const [ai] of WRITING_VERSIONS.ai) {
        const projected = applyWritingVersions(source, { ai });
        const displayed = buildPage1DisplayOutputs(projected, '', options).cards.find(card => card.id === 'ai').value;
        assert.equal(transferred.writingTexts[ai], displayed);
        assert.ok(displayed.startsWith(urls + ' '));
        assert.ok(!displayed.includes(originalUrl));
        assert.equal(displayed.split(urls).length, 2);
        if (source !== current) assert.ok(displayed.startsWith(urls + ' Use the attached reference image'));
        assert.ok(displayed.includes(options.customText + ' ' + selector + ' --ar {'));
        assert.equal(displayed.match(/\{/g)?.length, 1);
        assert.equal(parseMidjourneyParameterTail(displayed).tail, parseMidjourneyParameterTail(current.midjourneyPrompt).tail);
      }
    }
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

test('MJ numbering restores the original sectioned preference and frozen DLL text', () => {
  assert.deepEqual(WRITING_VERSIONS.ai.map(([id]) => id), ['2.0', '1.1', '1.0', '0.5']);
  assert.equal(normalizeWritingVersions({}).ai, '2.0');
  const old = normalizeWritingVersions({ai:'1.0', grok:'1.0'});
  assert.equal(old.ai, '0.5');
  assert.equal(old.grok, '1.0');
  assert.equal(normalizeWritingVersions({ schemaVersion: 2, ai:'1.0' }).ai, '1.0');
  const draft = { id:'ai', value:'archived sections', writingTexts:{ '2.0':'natural', '1.1':'sentence', '1.0':'archived sections' } };
  const restored = restoreDllWritingSource(draft, []);
  assert.deepEqual(restored.writingTexts, { '2.0':'natural', '1.1':'sentence', '0.5':'archived sections' });
  assert.equal(restored.value, draft.value);
  assert.equal(restoreDllWritingSource(restored, []), restored);
});

test('compact MJ retains projected pose, preset color bindings and independent duo colors', () => {
  const generate = locks => applyWritingVersions(generatePrompts(1, locks, [], {
    random: createSeededRandom('page1-seven-bookshop-v1'), writingVersions: true,
  })[0], { ai: '1.0' }).midjourneyPrompt;
  const option = (key, zh) => getLockControls().find(c => c.key === key).options.find(o => o.zh === zh).id;
  const locks = { ...bookshop(), framingId: option('framingId', '全身鏡頭 (Full Body Shot)') };
  const outfit = generate({ ...locks, outfitPresetId: option('outfitPresetId', '套裝：蘿莉塔'),
    outfitPresetPrimaryColorId:'black', outfitPresetContrastColorId:'red' });
  assert.match(outfit, /legs naturally crossed/);
  assert.match(outfit, /Lolita-inspired outfit.*bell-shaped skirt.*fabric color set to black.*hem trim in red/);
  const duo = generate({ ...locks, subjectCount:'2', topAId:locks.topId, topBId:locks.topId,
    topAColorId:'white', topBColorId:'red' });
  assert.match(duo, /first woman wears a white shirt/i);
  assert.match(duo, /second woman wears a red shirt/i);
});

test('all 13 published single-person writings use the same identity and retain the selected face', () => {
  const identity = 'A 20s seductive stunning adult Japanese or Korean woman';
  const faces = getLockControls().find(control => control.key === 'facialFeaturesId').options;
  for (const [zh, face] of [['混血立體臉', /mixed editorial face|dimensional elongated oval face/i],
    ['成熟性感臉', /Korean (?:beauty )?face/i], ['全無', null]]) {
    const facialFeaturesId = faces.find(option => option.zh === zh).id;
    const [prompt] = generatePrompts(1, { ...bookshop(), facialFeaturesId }, [], {
      random: createSeededRandom('page1-seven-bookshop-v1'), writingVersions: true,
    });
    for (const card of buildPage1DisplayOutputs(prompt).cards) {
      for (const [version] of WRITING_VERSIONS[card.id] || [['']]) {
        const projected = applyWritingVersions(prompt, { [card.id]: version });
        const value = buildPage1DisplayOutputs(projected).cards.find(c => c.id === card.id).value;
        assert.equal(value.toLowerCase().split(identity.toLowerCase()).length, 2, zh + '/' + card.id + '/' + version);
        assert.doesNotMatch(value, /The subject is one 20-year-old adult|The subject is a 20s/i);
        if (face) assert.match(value.slice(value.toLowerCase().indexOf(identity.toLowerCase()) + identity.length), face);
        else assert.doesNotMatch(value, /Japanese facial features|Korean beauty face|mixed editorial face/i);
      }
    }
  }
});
