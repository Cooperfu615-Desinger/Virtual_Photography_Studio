import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createEmptyLocks, generatePrompts, getLockControls, normalizeLocks } from './engine.js';
import { expectedSubjectText } from './engine/defaultEthnicityTestSupport.js';

const controlOptions = (key) => getLockControls().find((control) => control.key === key).options;
const optionLabels = (key) => controlOptions(key).map((option) => option.zh);
const optionByLabel = (key, label) => {
  const option = controlOptions(key).find((item) => item.zh === label);
  assert.ok(option, `Missing option ${label} for ${key}`);
  return option;
};

test('identity base exposes approved body and facial feature options', () => {
  assert.deepEqual(
    optionLabels('bodyTypeId'),
    [
      '高挑時裝模特',
      '柔和沙漏身形',
      '性感曲線身形',
      '運動緊實身形',
      '小隻精緻身形',
      '全無',
      '豐胸纖腰沙漏身形',
    ]
  );

  assert.deepEqual(
    optionLabels('facialFeaturesId'),
    [
      '全無',
      '韓系偶像臉',
      '日系清透臉',
      '甜美可愛臉',
      '冷感高級臉',
      '成熟性感臉',
      '混血立體臉',
    ]
  );
});

test('identity base exposes reduced hairstyle and hair color options', () => {
  assert.deepEqual(
    optionLabels('hairstyleId'),
    [
      '全無',
      '帥氣後梳短髮',
      '乾淨短鮑伯',
      '齊瀏海圓弧鮑伯',
      '不對稱短鮑伯',
      '復古外翹短髮',
      '自然層次鎖骨髮',
      '韓系柔順中長髮',
      '側分柔波中長髮',
      '自然中長髮',
      '直髮：中分',
      '直髮：旁分',
      '直髮：日式瀏海',
      '中長直髮',
      '自然微彎：中分',
      '自然微彎：深側分',
      '自然微彎：瀏海',
      '自然微彎中長髮',
      '柔波：中分',
      '柔波：深側分',
      '柔波：瀏海',
      '柔波長髮',
      '高位雙馬尾',
      '蓬鬆高馬尾',
      '低馬尾',
      '低包頭盤髮',
      '半綁公主頭',
      '柔和編髮造型',
      '輕透齊瀏海內彎鮑伯',
      '韓系蓬鬆鎖骨柔波髮',
      '輕透瀏海自然微彎長髮',
      '雙包子頭',
    ]
  );
  assert.ok(!optionLabels('hairstyleId').includes('短髮｜精靈短髮'));
  assert.ok(!optionLabels('hairstyleId').includes('長髮（放髮）｜姬髮式長直髮'));

  assert.deepEqual(
    optionLabels('hairColorId'),
    [
      '全無',
      '自然黑',
      '柔霧黑茶',
      '深咖啡棕',
      '栗子棕',
      '奶茶棕',
      '亞麻米棕',
      '蜂蜜焦糖棕',
      '玫瑰可可棕',
      '淺金髮',
      '銀灰白',
      '亮桃粉',
      '寶石藍',
      '深森林綠',
    ]
  );
  ['亮綠色', '亮黃色', '亮紫色', '銅紅髮', '霧感橄欖棕', '霧灰棕'].forEach((label) => {
    assert.ok(!optionLabels('hairColorId').includes(label), `Removed hair color should not appear: ${label}`);
  });
  assert.deepEqual(
    optionLabels('hairStylingStateId'),
    ['柔順自然', '濕髮分束', '微風吹拂', '強烈風感', '全無']
  );
});

test('hairstyle prompt supports twin buns with two fixed red ribbons', () => {
  const twinBuns = optionByLabel('hairstyleId', '雙包子頭');

  assert.match(twinBuns.en, /Chinese-inspired twin buns/);
  assert.match(twinBuns.en, /two rounded high buns/);
  assert.match(twinBuns.en, /two red fabric ribbons, one tied around each bun/);
  assert.doesNotMatch(twinBuns.en, /\bblack\b|\bbrown\b|\bblonde\b|hair color/i);

  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    subjectCount: '1',
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    specialOutfitId: optionByLabel('specialOutfitId', '全無').id,
    hairstyleId: twinBuns.id,
    hairColorId: optionByLabel('hairColorId', '自然黑').id,
  });

  const promptText = [prompt.grokPrompt, prompt.zImagePrompt].join('\n');
  assert.match(promptText, /Chinese-inspired twin buns/);
  assert.match(promptText, /two red fabric ribbons, one tied around each bun/);
  assert.equal(prompt.selection.hairstyleId, twinBuns.id);
  assert.equal(prompt.selection.hairColorId, optionByLabel('hairColorId', '自然黑').id);
});

test('hairstyle prompt supports airy inward bob with see-through bangs', () => {
  const airyBob = optionByLabel('hairstyleId', '輕透齊瀏海內彎鮑伯');

  assert.match(airyBob.en, /chin-length inward-curved bob/);
  assert.match(airyBob.en, /airy straight bangs/);
  assert.match(airyBob.en, /face-framing rounded ends/);
  assert.doesNotMatch(airyBob.en, /\bblack\b|\bbrown\b|\bblonde\b|\bhair color\b/i);

  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    subjectCount: '1',
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    specialOutfitId: optionByLabel('specialOutfitId', '全無').id,
    hairstyleId: airyBob.id,
  });

  const promptText = [prompt.grokPrompt, prompt.zImagePrompt].join('\n');
  assert.match(promptText, /chin-length inward-curved bob/);
  assert.match(promptText, /airy straight bangs/);
  assert.equal(prompt.selection.hairstyleId, airyBob.id);
});

test('hairstyle prompt supports referenced soft-wave and airy-bang long hair options', () => {
  const koreanWaves = optionByLabel('hairstyleId', '韓系蓬鬆鎖骨柔波髮');
  const airyLongHair = optionByLabel('hairstyleId', '輕透瀏海自然微彎長髮');

  assert.match(koreanWaves.en, /Korean collarbone-length soft waves/);
  assert.match(koreanWaves.en, /defined layered shape/);
  assert.match(koreanWaves.en, /clean face-framing ends/);
  assert.match(airyLongHair.en, /long naturally slightly wavy hair/);
  assert.match(airyLongHair.en, /airy see-through bangs/);
  assert.match(airyLongHair.en, /soft side-draped face-framing strands/);
  assert.doesNotMatch([koreanWaves.en, airyLongHair.en].join(' '), /\bblack\b|\bbrown\b|\bblonde\b|\bhair color\b/i);

  const [wavePrompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    subjectCount: '1',
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    specialOutfitId: optionByLabel('specialOutfitId', '全無').id,
    hairstyleId: koreanWaves.id,
  });
  const [longHairPrompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    subjectCount: '1',
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    specialOutfitId: optionByLabel('specialOutfitId', '全無').id,
    hairstyleId: airyLongHair.id,
  });

  const wavePromptText = [wavePrompt.grokPrompt, wavePrompt.zImagePrompt].join('\n');
  const longHairPromptText = [longHairPrompt.grokPrompt, longHairPrompt.zImagePrompt].join('\n');
  assert.match(wavePromptText, /Korean collarbone-length soft waves/);
  assert.match(longHairPromptText, /long (?:naturally )?slightly wavy hair/);
  assert.equal(wavePrompt.selection.hairstyleId, koreanWaves.id);
  assert.equal(longHairPrompt.selection.hairstyleId, airyLongHair.id);
});

test('hairstyle prompt exposes straight wet and subtle bend options without over-curl wording', () => {
  const subtleBend = optionByLabel('hairstyleId', '自然微彎：深側分');
  const straightWet = optionByLabel('hairstyleId', '中長直髮');

  assert.match(subtleBend.en, /subtle natural bends/);
  assert.match(subtleBend.en, /asymmetric face-framing shape/);
  assert.doesNotMatch(subtleBend.en, /\bcurl|\bcurls|\bcurly/i);
  assert.match(straightWet.en, /clean vertical lengths/);
  assert.match(straightWet.en, /compact natural silhouette/);

  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    subjectCount: '1',
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    specialOutfitId: optionByLabel('specialOutfitId', '全無').id,
    hairstyleId: subtleBend.id,
  });
  assert.match(prompt.grokPrompt, /subtle natural bends/);
  assert.match(prompt.zImagePrompt, /asymmetric face-framing shape/);
  assert.equal(prompt.selection.hairstyleId, subtleBend.id);
});

test('hair styling state is a separate shared prompt control', () => {
  const hairstyle = optionByLabel('hairstyleId', '直髮：中分');
  const stylingState = optionByLabel('hairStylingStateId', '強烈風感');
  const hairColor = optionByLabel('hairColorId', '深咖啡棕');
  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    subjectCount: '1',
    framingId: optionByLabel('framingId', '中景鏡頭 (Medium Shot)').id,
    specialOutfitId: optionByLabel('specialOutfitId', '全無').id,
    hairstyleId: hairstyle.id,
    hairStylingStateId: stylingState.id,
    hairColorId: hairColor.id,
  });

  assert.equal(prompt.selection.hairstyleId, hairstyle.id);
  assert.equal(prompt.selection.hairStylingStateId, stylingState.id);
  assert.match(prompt.grokPrompt, /Strong directional wind/);
  assert.match(prompt.zImagePrompt, /strong directional wind/);
  assert.match(prompt.midjourneyPrompt, /strong directional wind/);
  assert.doesNotMatch(prompt.midjourneyPrompt, /wet-look|damp separated strands/i);
});

test('identity base prompt wording is controlled by selected DNA options', () => {
  const bodyType = optionByLabel('bodyTypeId', '性感曲線身形');
  const facialFeatures = optionByLabel('facialFeaturesId', '成熟性感臉');
  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    bodyTypeId: bodyType.id,
    facialFeaturesId: facialFeatures.id,
    hairstyleId: optionByLabel('hairstyleId', '柔波：深側分').id,
    hairColorId: optionByLabel('hairColorId', '亮桃粉').id,
  });

  const promptText = [
    prompt.grokPrompt,
    prompt.zImagePrompt,
    prompt.summary,
  ].join('\n');

  assert.match(promptText, /A 20s seductive stunning adult Japanese or Korean woman/);
  assert.doesNotMatch(promptText, /adult Japanese or Korean female portrait subject/);
  assert.doesNotMatch(promptText, /seductive stunning & beautiful/);
  assert.doesNotMatch(bodyType.en, /\bmature\b|\bolder\b|\bage\b/i);
  assert.match(bodyType.en, /168-173 cm|53-58 kg|F-to-G-cup|bust-waist-hip|rounded hips/);
  assert.doesNotMatch(facialFeatures.en, /\bmature\b/i);
  assert.match(facialFeatures.en, /alluring|seductive|magnetic|sensual/);
  assert.match(promptText, /curvy silhouette|bust-waist-hip|fuller bust|rounded hips|alluring Korean beauty face|deep side-parted long soft waves|hot-pink fashion hair/);
  assert.equal(prompt.selection.bodyTypeId, bodyType.id);
  assert.equal(prompt.selection.facialFeaturesId, facialFeatures.id);
  assert.equal(prompt.selection.hairstyleId, optionByLabel('hairstyleId', '柔波：深側分').id);
  assert.equal(prompt.selection.hairColorId, optionByLabel('hairColorId', '亮桃粉').id);
});

test('duo identity base supports separate body type and skin details per woman', () => {
  const controls = getLockControls();
  const bodyAControl = controls.find((control) => control.key === 'bodyTypeAId');
  const bodyBControl = controls.find((control) => control.key === 'bodyTypeBId');
  const skinAControl = controls.find((control) => control.key === 'skinDetailsAId');
  const skinBControl = controls.find((control) => control.key === 'skinDetailsBId');

  assert.ok(bodyAControl, 'Expected woman 1 body type control');
  assert.ok(bodyBControl, 'Expected woman 2 body type control');
  assert.ok(skinAControl, 'Expected woman 1 skin details control');
  assert.ok(skinBControl, 'Expected woman 2 skin details control');
  assert.deepEqual(bodyAControl.options.map((option) => option.zh), optionLabels('bodyTypeId'));
  assert.deepEqual(bodyBControl.options.map((option) => option.zh), optionLabels('bodyTypeId'));
  assert.deepEqual(skinAControl.options.map((option) => option.zh), optionLabels('skinDetailsId'));
  assert.deepEqual(skinBControl.options.map((option) => option.zh), optionLabels('skinDetailsId'));

  const bodyA = optionByLabel('bodyTypeAId', '高挑時裝模特');
  const bodyB = optionByLabel('bodyTypeBId', '運動緊實身形');
  const skinA = optionByLabel('skinDetailsAId', '玻璃水光肌');
  const skinB = optionByLabel('skinDetailsBId', '自然雀斑');
  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    subjectCount: '2',
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    bodyTypeAId: bodyA.id,
    bodyTypeBId: bodyB.id,
    skinDetailsAId: skinA.id,
    skinDetailsBId: skinB.id,
  });

  const promptText = prompt.grokPrompt;
  assert.ok(!promptText.includes(bodyA.en));
  assert.ok(!promptText.includes(bodyB.en));
  // Facial Features are drawn at random here; the shared sentence follows the
  // 2026-10-17 Japanese default only when both drawn faces are none.
  assert.ok(promptText.includes(expectedSubjectText(prompt, 'Two 20-year-old adult women')), promptText);
  assert.match(promptText, new RegExp(`Woman 1:\\nHas [\\s\\S]*${skinA.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'));
  assert.match(promptText, new RegExp(`Woman 2:\\nHas [\\s\\S]*${skinB.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'));
  assert.ok(prompt.zImagePrompt.includes(expectedSubjectText(prompt, 'Two stunning seductive 20-year-old adult women.')), prompt.zImagePrompt);
  assert.match(prompt.zImagePrompt, /Woman 1 has A–B cup bust[\s\S]*80–58–88 cm, glass skin, dewy luminous skin texture/i);
  assert.match(prompt.zImagePrompt, /Woman 2 has moderate bust[\s\S]*natural freckles across nose and cheeks, sun-kissed freckles/i);
  assert.doesNotMatch(prompt.zImagePrompt, /clean editorial silhouette|hydrated reflective complexion|authentic skin detail/i);
  assert.match(prompt.midjourneyPrompt, /^Photorealistic editorial portrait\./);
  assert.doesNotMatch(prompt.midjourneyPrompt, /The main characters are two stunning seductive 20-year-old adult women/i);
  assert.doesNotMatch(prompt.midjourneyPrompt, /\bwoman [12] has\b/i);
  assert.doesNotMatch(prompt.midjourneyPrompt, /First woman, A–B cup bust, narrow ribcage/i);
  assert.doesNotMatch(prompt.midjourneyPrompt, /moderate bust|level shoulders|cup bust/i);
  assert.doesNotMatch(prompt.midjourneyPrompt, /visual height|visual weight|body proportion anchor|torso-to-leg|\b\d{2,3}-\d{2,3}-\d{2,3}\b/i);
  assert.equal(prompt.selection.bodyTypeAId, bodyA.id);
  assert.equal(prompt.selection.bodyTypeBId, bodyB.id);
  assert.equal(prompt.selection.skinDetailsAId, skinA.id);
  assert.equal(prompt.selection.skinDetailsBId, skinB.id);
  assert.equal(prompt.selection.bodyTypeId, '');
  assert.equal(prompt.selection.skinDetailsId, '');
});

test('legacy identity base locks migrate into the merged options', () => {
  const locks = createEmptyLocks();

  assert.equal(
    normalizeLocks({ ...locks, hairstyleId: 'character:髮型-hairstyle:短髮-齊耳法式短鮑伯:3' }).hairstyleId,
    optionByLabel('hairstyleId', '乾淨短鮑伯').id
  );
  // Old data has no styling state of its own.
  const beforeStylingState = { ...locks };
  delete beforeStylingState.hairStylingStateId;
  const wetStyle = 'character:髮型-hairstyle:直髮-濕感:13';
  assert.equal(
    normalizeLocks({ ...beforeStylingState, hairstyleId: wetStyle }).hairStylingStateId,
    optionByLabel('hairStylingStateId', '濕髮分束').id
  );
  // A state that is there was chosen, 柔順自然 included.
  assert.equal(
    normalizeLocks({ ...locks, hairstyleId: wetStyle }).hairStylingStateId,
    locks.hairStylingStateId
  );
  assert.equal(
    normalizeLocks({ ...locks, hairstyleId: 'character:髮型-hairstyle:長髮-放髮-姬髮式長直髮:17' }).hairstyleId,
    optionByLabel('hairstyleId', '直髮：日式瀏海').id
  );
  assert.equal(
    normalizeLocks({ ...locks, hairstyleId: 'character:髮型-hairstyle:長髮-綁髮-高級感低盤髮:26' }).hairstyleId,
    optionByLabel('hairstyleId', '低包頭盤髮').id
  );
  assert.equal(
    normalizeLocks({ ...locks, hairColorId: 'character:髮色-hair-color:亮紫色:16' }).hairColorId,
    optionByLabel('hairColorId', '亮桃粉').id
  );
  assert.equal(
    normalizeLocks({ ...locks, bodyTypeId: 'character:體態-body-type:模特兒:0' }).bodyTypeId,
    optionByLabel('bodyTypeId', '高挑時裝模特').id
  );
  assert.equal(
    normalizeLocks({ ...locks, bodyTypeId: 'character:體態-body-type:優雅曲線模特:1' }).bodyTypeId,
    optionByLabel('bodyTypeId', '柔和沙漏身形').id
  );
  assert.equal(
    normalizeLocks({ ...locks, facialFeaturesId: 'character:五官特徵-facial-features:kpop:1' }).facialFeaturesId,
    optionByLabel('facialFeaturesId', '韓系偶像臉').id
  );
});
