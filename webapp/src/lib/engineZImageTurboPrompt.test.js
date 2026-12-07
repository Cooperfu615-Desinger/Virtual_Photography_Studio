import assert from 'node:assert/strict';
import { assertZImagePoseProjection } from './engine/sceneIntegratedAssemblyTestSupport.js';
import { test } from 'node:test';

import {
  createEmptyLocks,
  createSeededRandom,
  generatePrompts,
  getLockControls,
} from './engine.js';
import { buildPage1GenerationPromptCards } from './page1PromptOutputs.js';
import { buildCharacterCardPromptBundle, getCharacterCardOptions } from './characterCardLab.js';
import { validatePromptOutputContract } from './engine/promptOutputContracts.js';

const controls = getLockControls();

function optionId(controlKey, zh) {
  const control = controls.find((entry) => entry.key === controlKey);
  assert.ok(control, `Expected control ${controlKey}`);
  const option = control.options.find((entry) => entry.zh === zh);
  assert.ok(option, `Expected option ${zh} in ${controlKey}`);
  return option.id;
}

function createAllNoneLocks() {
  const locks = { ...createEmptyLocks() };
  for (const control of controls) {
    // Keep the original fixture inputs; new silence options are covered separately.
    if (/^(bodyType|hairStylingState)[AB]?Id$|^outerwear[AB]?OpeningId$|^eyewear[AB]?PlacementId$|^sceneAttributeId$/.test(control.key)) continue;
    if (control.multi) {
      locks[control.key] = [];
      continue;
    }
    const noneOption = control.options?.find((entry) => entry.zh === '全無' || entry.id === 'none');
    if (noneOption) locks[control.key] = noneOption.id;
  }
  locks.subjectCount = '1';
  return locks;
}

function generate(locks, seed) {
  return generatePrompts(1, locks, [], { random: createSeededRandom(seed) })[0];
}

function countMatches(value, pattern) {
  return [...String(value || '').matchAll(pattern)].length;
}

test('Z-Image Turbo keeps the historical zImagePrompt field while PAGE1 displays Z-Image', () => {
  const prompt = generate(createAllNoneLocks(), 'z-image-turbo-ui-label');
  const cards = buildPage1GenerationPromptCards(prompt);
  const zImageCard = cards.find((entry) => entry.id === 'grok');

  assert.ok(prompt.zImagePrompt);
  assert.equal(zImageCard?.title, 'Z-Image');
  assert.equal(zImageCard?.value, prompt.zImagePrompt);
});

test('Z-Image exact visible text is opt-in, source-exact, and isolated from other outputs', () => {
  const baselineLocks = createAllNoneLocks();
  const baseline = generate(baselineLocks, 'z-image-visible-text-baseline');
  const disabled = generate({
    ...baselineLocks,
    zImageVisibleTextEnabled: false,
    zImageVisibleTextContent: '美華冰室',
  }, 'z-image-visible-text-baseline');

  assert.equal(disabled.zImagePrompt, baseline.zImagePrompt);
  assert.equal(disabled.grokPrompt, baseline.grokPrompt);
  assert.equal(disabled.midjourneyPrompt, baseline.midjourneyPrompt);

  const enabled = generate({
    ...baselineLocks,
    zImageVisibleTextEnabled: true,
    zImageVisibleTextContent: '美華冰室',
    zImageVisibleTextLanguage: 'traditional-chinese',
    zImageVisibleTextPlacement: 'background-storefront-sign',
  }, 'z-image-visible-text-baseline');
  const exactSentence = 'A background storefront sign clearly displays the exact Traditional Chinese text "美華冰室".';

  assert.equal(enabled.zImagePrompt.split(exactSentence).length - 1, 1);
  assert.equal(enabled.grokPrompt.includes('美華冰室'), false);
  assert.equal(enabled.midjourneyPrompt.includes('美華冰室'), false);
  assert.equal(enabled.extraPrompts.some((entry) => entry.text.includes('美華冰室')), false);
  assert.equal(enabled.selection.zImageVisibleTextEnabled, true);
  assert.equal(enabled.selection.zImageVisibleTextContent, '美華冰室');
  assert.equal(enabled.selection.zImageVisibleTextLanguage, 'traditional-chinese');
  assert.equal(enabled.selection.zImageVisibleTextPlacement, 'background-storefront-sign');
  assert.deepEqual(
    validatePromptOutputContract('zImagePrompt', enabled.zImagePrompt, {
      mode: 'single',
      allowedLanguageLiterals: [enabled.selection.zImageVisibleTextContent],
    }),
    [],
  );
});

test('Z-Image Turbo single prompt uses direct visual paragraphs in priority order', () => {
  const prompt = generate({
    ...createAllNoneLocks(),
    imageTypePresetId: 'photorealistic-photo',
    framingId: optionId('framingId', '全身鏡頭 (Full Body Shot)'),
    angleId: optionId('angleId', '平視高度鏡頭'),
    orbitId: optionId('orbitId', '右側 270 度'),
    bodyTypeId: optionId('bodyTypeId', '性感曲線身形'),
    topId: optionId('topId', '棉質細肩背心'),
    pantsId: optionId('pantsId', '直筒牛仔褲'),
    poseBaseId: optionId('poseBaseId', '站姿'),
    poseArrangementId: optionId('poseArrangementId', '自然站姿'),
    locationId: optionId('locationId', '室內：廢棄水泥工廠攪拌槽旁'),
    lightingId: optionId('lightingId', '室內低照度暖色夜景'),
    lightDirectionId: optionId('lightDirectionId', '混合色溫光'),
    styleId: optionId('styleId', '蜷川實花｜濃烈色彩戲劇感'),
    lensId: optionId('lensId', '變形寬銀幕鏡頭 Anamorphic'),
    apertureId: optionId('apertureId', 'f/2.8 淺景深'),
    filmId: optionId('filmId', '柯達 Portra 暖膚底片'),
  }, 'z-image-turbo-direct-single');
  const text = prompt.zImagePrompt;

  assert.match(text, /^Photorealistic editorial portrait(?: of one young adult woman)?\./);
  assert.doesNotMatch(text, /[\u3400-\u9fff]/u);
  assert.doesNotMatch(text, /\bCreate (?:a|an)\b|^(?:Image Type|Subject|Wardrobe|Lighting|Camera Look):/m);
  assert.match(text, /Full-body portrait, eye-level view\./);
  assert.doesNotMatch(text, /right profile view/i);
  assert.match(text, /The setting is cement-mixer tank side area, large cylindrical mixing tank, concrete dust\./i);
  assert.match(text, /large cylindrical mixing tank, concrete dust\./i);
  assert.match(text, /Indoor low-light warm night ambience[\s\S]*mixed warm and cool subject light(?:ing)?/i);

  const ordered = [
    'Photorealistic editorial portrait',
    'The setting is cement-mixer tank side area',
    'large cylindrical mixing tank',
    'Indoor low-light warm night ambience',
    'Full-body portrait, eye-level view',
    'She is positioned completely sideways, facing the left edge of the image',
    'A 20s seductive stunning adult Japanese or Korean woman',
    'She wears',
    'Mika Ninagawa',
    'anamorphic lens',
    'Kodak Portra',
  ];
  let previousIndex = -1;
  for (const fragment of ordered) {
    const index = text.indexOf(fragment);
    assert.ok(index > previousIndex, `${fragment} should follow the previous priority section`);
    previousIndex = index;
  }
});

test('Z-Image Turbo keeps a strict right-side seated body when the canonical head turns to camera', () => {
  const prompt = generate({
    ...createAllNoneLocks(),
    imageTypePresetId: 'photorealistic-photo',
    framingId: optionId('framingId', '全身鏡頭 (Full Body Shot)'),
    angleId: optionId('angleId', '平視高度鏡頭'),
    orbitId: optionId('orbitId', '右側 270 度'),
    poseBaseId: optionId('poseBaseId', '坐姿'),
    poseArrangementId: optionId('poseArrangementId', '翹二郎腿'),
    poseHandId: optionId('poseHandId', '任意'),
    poseHeadId: optionId('poseHeadId', '頭部自然朝向鏡頭'),
    poseAnchorId: optionId('poseAnchorId', '坐在單人雕花絨布椅'),
  }, 'z-image-turbo-right-profile-head-camera');
  const canonicalPose = prompt.grokPrompt.match(/Pose and Composition:\n([\s\S]*?)(?=\n\n(?:Scene|Lighting|Camera Look):|\n\nmulti-cut sequence n=2|$)/)?.[1] || '';

  assert.match(prompt.zImagePrompt, /Full-body portrait, eye-level view\./);
  assert.match(prompt.zImagePrompt, /sits completely sideways, facing the left edge/i);
  assert.match(prompt.zImagePrompt, /camera sees only the right side of her body/i);
  assert.match(prompt.zImagePrompt, /right shoulder fully hides her left shoulder[\s\S]*right hip fully hides her left hip/i);
  assert.match(prompt.zImagePrompt, /strict 90-degree lateral body view/i);
  assert.doesNotMatch(prompt.zImagePrompt, /right profile view|visually overlaps the far left/i);
  assert.match(canonicalPose, /head naturally facing the camera/i);
  assert.match(canonicalPose, /leg-cross seated pose/i);
  assert.match(canonicalPose, /ornate single velvet armchair/i);
  assert.match(prompt.zImagePrompt, /ornate single velvet armchair/i);
  assertZImagePoseProjection(prompt);
  assert.equal(prompt.midjourneyPrompt.includes(canonicalPose), true);
  assert.doesNotMatch(prompt.grokPrompt, /camera sees only the right side of her body/i);
  assert.doesNotMatch(prompt.midjourneyPrompt, /camera sees only the right side of her body/i);
});

test('Z-Image Turbo retains the ornate velvet armchair across every explicit shoe choice', () => {
  const shoeOptions = controls.find((entry) => entry.key === 'shoesId')?.options
    .filter((entry) => !['隨機', '全無'].includes(entry.zh)) || [];
  assert.ok(shoeOptions.length > 0);

  for (const shoe of shoeOptions) {
    const prompt = generate({
      ...createAllNoneLocks(),
      imageTypePresetId: 'photorealistic-photo',
      framingId: optionId('framingId', '全身鏡頭 (Full Body Shot)'),
      angleId: optionId('angleId', '地面高度鏡頭'),
      orbitId: optionId('orbitId', '正面 0 度'),
      poseBaseId: optionId('poseBaseId', '坐姿'),
      poseArrangementId: optionId('poseArrangementId', '隨性癱坐'),
      poseHandId: optionId('poseHandId', '任意'),
      poseHeadId: optionId('poseHeadId', '下巴微抬'),
      poseAnchorId: optionId('poseAnchorId', '坐在單人雕花絨布椅'),
      topId: optionId('topId', '長版寬鬆麻花針織毛衣'),
      topFitId: optionId('topFitId', '緊身'),
      legwearId: optionId('legwearId', '長筒襪'),
      shoesId: shoe.id,
    }, `z-image-ornate-chair-${shoe.id}`);

    assert.match(prompt.zImagePrompt, /ornate single velvet armchair/i, shoe.zh);
  }
});

test('Z-Image and Midjourney preserve explicitly selected clothing fit anchors', () => {
  const cases = [
    {
      lockKey: 'topFitId',
      garmentKey: 'topId',
      garment: '長版寬鬆麻花針織毛衣',
      fit: '緊身',
    },
    {
      lockKey: 'bottomFitId',
      garmentKey: 'pantsId',
      garment: '皮革長褲',
      fit: '緊身',
    },
    {
      lockKey: 'outerwearFitId',
      garmentKey: 'outerwearId',
      garment: '長版襯衫',
      fit: 'Oversize',
    },
  ];

  for (const { lockKey, garmentKey, garment, fit } of cases) {
    const fitId = optionId(lockKey, fit);
    const prompt = generate({
      ...createAllNoneLocks(),
      [garmentKey]: optionId(garmentKey, garment),
      [lockKey]: fitId,
      framingId: optionId('framingId', '全身鏡頭 (Full Body Shot)'),
    }, `explicit-fit-${lockKey}`);
    const fitText = lockKey === 'outerwearFitId' ? 'oversized longline cotton-poplin button-up shirt' : controls
      .find((control) => control.key === lockKey)
      .options.find((option) => option.id === fitId).en;
    const escapedFitText = fitText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    assert.match(prompt.zImagePrompt, new RegExp(escapedFitText, 'i'), `${lockKey} should survive Z-Image compaction`);
    assert.doesNotMatch(prompt.midjourneyPrompt, new RegExp(escapedFitText, 'i'), `${lockKey} is omitted by main MJ name-only wardrobe`);
  }
});

test('Z-Image and Midjourney do not invent a fit anchor when the fit is explicitly unset', () => {
  const locks = {
    ...createAllNoneLocks(),
    topId: optionId('topId', '長版寬鬆麻花針織毛衣'),
    topFitId: optionId('topFitId', '全無'),
    pantsId: optionId('pantsId', '皮革長褲'),
    bottomFitId: optionId('bottomFitId', '全無'),
    outerwearId: optionId('outerwearId', '長版襯衫'),
    outerwearFitId: optionId('outerwearFitId', '全無'),
    framingId: optionId('framingId', '全身鏡頭 (Full Body Shot)'),
  };
  const prompt = generate(locks, 'unset-fit-anchors');

  assert.doesNotMatch(prompt.zImagePrompt, /tight body-skimming (?:upper-body|lower-body|outerwear) fit|oversized outerwear proportion/i);
  assert.doesNotMatch(prompt.midjourneyPrompt, /tight body-skimming (?:upper-body|lower-body|outerwear) fit|oversized outerwear proportion/i);
});

test('Z-Image Turbo adds side-view depth for the tested two-hand waistband action without rewriting the canonical pose', () => {
  const locks = {
    ...createAllNoneLocks(),
    imageTypePresetId: 'photorealistic-photo',
    framingId: optionId('framingId', '牛仔中景 (Cowboy Shot)'),
    angleId: optionId('angleId', '高位俯視鏡頭'),
    orbitId: optionId('orbitId', '右側 270 度'),
    poseBaseId: optionId('poseBaseId', '站姿'),
    poseArrangementId: optionId('poseArrangementId', '自然站姿'),
    poseHandId: optionId('poseHandId', '雙手抓住褲腰'),
    poseHeadId: optionId('poseHeadId', '低頭看向手部'),
  };
  const prompt = generate(locks, 'z-image-turbo-side-waistband-depth');
  const canonicalPose = prompt.grokPrompt.match(/Pose and Composition:\n([\s\S]*?)(?=\n\n(?:Scene|Lighting|Camera Look):|\n\nmulti-cut sequence n=2|$)/)?.[1] || '';

  assert.match(canonicalPose, /head lowered toward the hands/i);
  assert.match(canonicalPose, /both hands gripping the front waistband or belt loops, elbows angled outward/i);
  assert.equal(prompt.zImagePrompt.split(canonicalPose).length - 1, 1);
  assert.equal(prompt.midjourneyPrompt.split(canonicalPose).length - 1, 1);
  assert.match(prompt.zImagePrompt, /Keeping her torso completely sideways, both hands meet at the front waistband and overlap in depth from this side view, with one elbow nearer the camera and the other positioned behind it\./i);
  assert.doesNotMatch(prompt.grokPrompt, /overlap in depth from this side view/i);
  assert.doesNotMatch(prompt.midjourneyPrompt, /overlap in depth from this side view/i);
});

test('Z-Image Turbo keeps the upward waist adjustment garment-neutral in canonical and side-depth text', () => {
  const prompt = generate({
    ...createAllNoneLocks(),
    imageTypePresetId: 'photorealistic-photo',
    framingId: optionId('framingId', '牛仔中景 (Cowboy Shot)'),
    angleId: optionId('angleId', '平視高度鏡頭'),
    orbitId: optionId('orbitId', '右側 270 度'),
    pantsId: optionId('pantsId', '直筒牛仔褲'),
    poseBaseId: optionId('poseBaseId', '站姿'),
    poseArrangementId: optionId('poseArrangementId', '自然站姿'),
    poseHandId: optionId('poseHandId', '雙手把褲子或裙子的褲頭往上拉'),
  }, 'z-image-turbo-side-upward-waist-adjustment');
  const canonicalPose = prompt.grokPrompt.match(/Pose and Composition:\n([\s\S]*?)(?=\n\n(?:Scene|Lighting|Camera Look):|\n\nmulti-cut sequence n=2|$)/)?.[1] || '';

  assert.match(canonicalPose, /both hands lightly gripping the garment at both sides of the waist.*small upward adjustment.*settle it naturally into place/i);
  assert.doesNotMatch(canonicalPose, /pants or skirt|belt loops|lowering|removing/i);
  assert.equal(prompt.zImagePrompt.split(canonicalPose).length - 1, 1);
  assert.equal(prompt.midjourneyPrompt.split(canonicalPose).length - 1, 1);
  assert.match(prompt.zImagePrompt, /both hands meet at the garment's waistline and overlap in depth from this side view/i);
  assert.doesNotMatch(prompt.zImagePrompt, /both hands meet at the front waistband/i);
  assert.doesNotMatch(prompt.grokPrompt, /overlap in depth from this side view/i);
  assert.doesNotMatch(prompt.midjourneyPrompt, /overlap in depth from this side view/i);
});

test('Z-Image Turbo uses neutral camera geometry for a dedicated special subject', () => {
  const prompt = generate({
    ...createAllNoneLocks(),
    specialSubjectId: 'white-skeleton',
    imageTypePresetId: 'photorealistic-photo',
    framingId: optionId('framingId', '全身鏡頭 (Full Body Shot)'),
    angleId: optionId('angleId', '平視高度鏡頭'),
    orbitId: optionId('orbitId', '右側 270 度'),
  }, 'z-image-turbo-special-subject-right-profile');

  assert.match(prompt.zImagePrompt, /The subject is positioned completely sideways, facing the left edge/i);
  assert.match(prompt.zImagePrompt, /camera sees only the right side of the subject's body/i);
  assert.match(prompt.zImagePrompt, /subject's right shoulder fully hides the subject's left shoulder[\s\S]*subject's right hip fully hides the subject's left hip/i);
  assert.doesNotMatch(prompt.zImagePrompt, /\bwoman\b|\bher\b/i);
});

test('Z-Image Turbo duo prompt removes Grok-style labels and internal control wording', () => {
  const prompt = generate({
    ...createAllNoneLocks(),
    subjectCount: '2',
    framingId: optionId('framingId', '全身鏡頭 (Full Body Shot)'),
    locationId: optionId('locationId', '戶外：社區自動販賣機旁'),
    outfitPresetAId: optionId('outfitPresetAId', '套裝：深灰短背心氣球寬褲'),
    outfitPresetBId: optionId('outfitPresetBId', '套裝：網紗掛脖背心牛仔迷你裙'),
    duoPoseId: optionId('duoPoseId', '時尚雜誌雙人模特兒'),
  }, 'z-image-turbo-direct-duo');
  const text = prompt.zImagePrompt;

  assert.match(text, /^Photorealistic editorial portrait(?: of one young adult woman)?\./);
  assert.match(text, /Two stunning seductive 20-year-old adult Japanese women\./);
  assert.match(text, /Woman 1 has [^.]+\. She wears /);
  assert.match(text, /Woman 2 has [^.]+\. She wears /);
  assert.doesNotMatch(text, /^(?:Image Type|Subject|Woman 1|Woman 2|Shared Expression|Pose and Composition|Scene|Lighting|Camera Look):/m);
  assert.doesNotMatch(text, /body posture base|model-decided|controlled by|Keep |Vary only/i);
});

test('Z-Image Turbo character cards use the four permanent anchors once without lock language', () => {
  const prompt = generate({
    ...createAllNoneLocks(),
    characterProfileId: 'character-rika',
    characterCardWardrobeMode: 'full-default',
    framingId: optionId('framingId', '全身鏡頭 (Full Body Shot)'),
  }, 'z-image-turbo-character-card');
  const text = prompt.zImagePrompt;
  const anchors = [
    'petite oval face with full cheeks',
    'large slightly close-set round gray-brown eyes',
    'tiny beauty mark near the outer cheek',
    'cushioned slightly parted rose lips',
  ];

  for (const anchor of anchors) {
    assert.equal(countMatches(text, new RegExp(anchor, 'gi')), 1, `${anchor} should appear once`);
  }
  assert.match(text, /She wears fitted cropped white short-sleeve baby tee/i);
  assert.doesNotMatch(text, /signature outfit locked as|permanent identity anchors|selected character-card outfit layer/i);
});

test('PAGE2 exposes the Z-Image name and direct Character Card prompt', () => {
  const cards = getCharacterCardOptions(controls);
  const bundle = buildCharacterCardPromptBundle(cards, {
    characterProfileId: 'character-rika',
    outputMode: 'pure-character',
  });
  const output = bundle.outputs.find((entry) => entry.id === 'grok-z-image');

  assert.equal(output?.label, 'Z-Image Prompt');
  assert.match(output?.value || '', /^Natural photorealistic character reference/);
  assert.doesNotMatch(output?.value || '', /Create a|permanent identity anchors|no clothing layers included/i);
});

test('Z-Image Turbo fixed composition becomes concrete spatial description without instruction guards', () => {
  const prompt = generate({
    ...createAllNoneLocks(),
    fixedCompositionSetId: optionId('fixedCompositionSetId', '清水模牆面沙發棚'),
    fixedSetPositionId: optionId('fixedSetPositionId', '自由場景互動'),
    fixedSetCaptureModeId: optionId('fixedSetCaptureModeId', '自然自拍感'),
    fixedSetPerformanceStateId: optionId('fixedSetPerformanceStateId', '慵懶無力感'),
    angleId: optionId('angleId', '肩部高度鏡頭'),
    orbitId: optionId('orbitId', '右前 315 度'),
  }, 'z-image-turbo-fixed-composition');
  const text = prompt.zImagePrompt;

  assert.match(text, /raw concrete wall[\s\S]*brown vintage Chesterfield leather sofa[\s\S]*low coffee table/i);
  assert.match(text, /off-center primary zone near the sofa/i);
  assert.match(text, /Close-lens self-shot framing/i);
  assert.match(text, /lazy drained presence/i);
  assert.doesNotMatch(text, /\bKeep\b|Vary only|can interact|\ballow\b|model-decided|without specifying|fixed-set rule/i);
});
