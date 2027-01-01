import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createEmptyLocks, generatePrompts, getLockControls } from './engine.js';
import { getSectionKeys } from '../features/page1/page1Schema.js';
import { buildAllNoneLocks } from '../features/page1/page1Selectors.js';
import {
  buildPage1GenerationSummary,
  buildWardrobeLayerInsights,
  buildWorkspaceSummary,
  getControlOptionLabel,
  withLiftTopPreview,
} from './page1WorkspaceSummary.js';

const controls = getLockControls();

const optionId = (key, zh) => {
  const control = controls.find((item) => item.key === key);
  const option = control?.options?.find((item) => item.zh === zh);
  assert.ok(option, `Missing ${zh} for ${key}`);
  return option.id;
};

test('the lifted top summary follows B or C without leaking the paused color and styling', () => {
  const locks = {
    ...createEmptyLocks(), subjectCount: '1', specifiedActionId: optionId('specifiedActionId', '單腳重心'),
    gestureId: 'gesture-legacy-lift-top-underbust',
    topId: optionId('topId', '襯衫'), topFitId: 'tight', topColorId: 'white', topStylingId: 'tucked',
    underbustTopId: optionId('topId', '短袖上衣'), underbustTopColorId: 'black',
  };
  const summary = overrides => buildWorkspaceSummary({ ...locks, ...overrides }, controls);
  const fixed = summary({}).wardrobe.summary;
  assert.match(fixed, /黑色｜短袖緊身上衣/);
  assert.doesNotMatch(fixed, /白色|襯衫|紮入/);
  const fromC = summary({ underbustTopId: 'wardrobe' }).wardrobe.summary;
  assert.match(fromC, /白色｜襯衫/);
  assert.match(fromC, /緊身/);
  assert.doesNotMatch(fromC, /黑色|短袖|紮入/);
  const paired = summary({ underbustTopId: 'wardrobe', topBottomPaletteId: 'cherry-blossom-cream', topStylingId: 'standard' });
  assert.match(paired.wardrobe.summary, /櫻花粉｜襯衫/);
  assert.match(paired.wardrobe.summary, /正常穿著/);
  assert.doesNotMatch(paired.wardrobe.summary, /黑色|白色/);
  const paused = summary({ underbustTopId: 'wardrobe', topId: optionId('topId', '全無') });
  assert.match(paused.pose.summary, /暫停/);
  assert.doesNotMatch(paused.wardrobe.summary, /黑色|白色|短袖|緊身|紮入/);
  assert.match(summary({ gestureId: 'none' }).wardrobe.summary, /紮入下身/);
});

test('a random C top uses the matching preview to signal a pause without changing the editor selection', () => {
  const locks = {
    ...createEmptyLocks(), subjectCount: '1', specifiedActionId: optionId('specifiedActionId', '單腳重心'),
    gestureId: 'gesture-legacy-lift-top-underbust', underbustTopId: 'wardrobe', topId: 'random',
  };
  const preview = { ...locks, topId: optionId('topId', 'X形胸貼') };
  const displayed = withLiftTopPreview(locks, preview);
  assert.match(buildWorkspaceSummary(displayed, controls).pose.summary, /暫停/);
  assert.equal(locks.topId, 'random');
  assert.equal(withLiftTopPreview(locks, { ...preview, gestureId: 'none' }), locks);
  assert.equal(withLiftTopPreview(locks, { ...preview, underbustTopId: 'tee' }), locks);
  const explicit = { ...locks, topId: optionId('topId', '襯衫') };
  assert.equal(withLiftTopPreview(explicit, preview), explicit);
});

test('workspace wardrobe summary hides granular top and bottom selections when an outfit preset is active', () => {
  const locks = {
    ...createEmptyLocks(),
    outfitPresetId: optionId('outfitPresetId', '套裝：空服員制服'),
    topId: optionId('topId', '比基尼上身'),
    pantsId: optionId('pantsId', '比基尼下身'),
    topFitId: optionId('topFitId', '緊身'),
    bottomFitId: optionId('bottomFitId', '緊身'),
    bottomRiseId: optionId('bottomRiseId', '超低腰'),
  };

  const summary = buildWorkspaceSummary(locks, controls);
  const insights = buildWardrobeLayerInsights(locks, controls, false, true);

  assert.match(summary.wardrobe.summary, /套裝：空服員制服/);
  assert.doesNotMatch(summary.wardrobe.summary, /比基尼上身|比基尼下身|緊身|超低腰/);
  assert.deepEqual(insights.main, ['套裝：空服員制服']);
});

test('workspace wardrobe summary hides stale separates when a dress is active', () => {
  const locks = {
    ...createEmptyLocks(),
    dressId: optionId('dressId', '連身：短版｜一字領哥德迷你洋裝'),
    topId: optionId('topId', '襯衫'),
    skirtId: optionId('skirtId', '百褶短裙'),
    topFitId: optionId('topFitId', '緊身'),
    topStylingId: optionId('topStylingId', '正常穿著'),
  };

  const summary = buildWorkspaceSummary(locks, controls);
  const insights = buildWardrobeLayerInsights(locks, controls, false, true);

  assert.match(summary.wardrobe.summary, /連身：短版｜一字領哥德迷你洋裝/);
  assert.doesNotMatch(summary.wardrobe.summary, /襯衫|百褶短裙|緊身|正常穿著/);
  assert.deepEqual(insights.main, ['連身：短版｜一字領哥德迷你洋裝']);
});

test('workspace and generation summaries trace selected outerwear and its explicit styling', () => {
  const locks = {
    ...createEmptyLocks(),
    outfitPresetId: optionId('outfitPresetId', '全無'),
    dressId: optionId('dressId', '全無'),
    outerwearId: optionId('outerwearId', '長版襯衫'),
    outerwearFitId: optionId('outerwearFitId', 'Oversize'),
    outerwearColorId: optionId('outerwearColorId', '白色'),
    outerwearOpeningId: optionId('outerwearOpeningId', '敞開穿'),
    outerwearStylingId: optionId('outerwearStylingId', '雙肩露出'),
  };
  const [prompt] = generatePrompts(1, locks, [], { random: () => 0.5 });
  const workspaceSummary = buildWorkspaceSummary(locks, controls).wardrobe.summary;
  const generationSummary = buildPage1GenerationSummary(locks, prompt, controls);

  for (const label of ['長版襯衫', 'Oversize', '白色', '敞開穿', '雙肩露出']) {
    assert.match(workspaceSummary, new RegExp(label));
    assert.match(generationSummary, new RegExp(label));
  }
  for (const label of ['長版襯衫', 'Oversize', '敞開穿', '雙肩露出']) {
    assert.match(prompt.summaryFields.wardrobe, new RegExp(label));
  }
});

test('workspace scene summary shows imported PAGE3 world-scene architecture label', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    importedWorldSceneMode: 'architecture',
    importedWorldSceneLabel: '東京｜澀谷 Scramble Crossing',
    importedWorldSceneArchitectureText: 'world-scene architecture for the portrait',
  }, controls);

  assert.match(summary.scene.summary, /PAGE3：東京｜澀谷 Scramble Crossing/);
});

test('workspace pose summary is separate from character identity summary', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    bodyTypeId: optionId('bodyTypeId', '性感曲線身形'),
    expressionId: optionId('expressionId', '平靜淡然'),
    poseBaseId: 'standing',
    poseHandId: 'one-hand-waist-one-down',
  }, controls);

  assert.match(summary.character.summary, /性感曲線身形/);
  assert.doesNotMatch(summary.character.summary, /平靜淡然|站姿|一手扶腰一手自然放下/);
  assert.match(summary.pose.summary, /平靜淡然|站姿|一手扶腰一手自然放下/);
});

for (const subjectCount of ['1', '2']) {
  test(`global none leaves no effective B selections or no-extra-expression summary in ${subjectCount}-person mode`, () => {
    const locks = buildAllNoneLocks(controls, { ...createEmptyLocks(), subjectCount });
    const selectedCount = [...new Set(getSectionKeys('pose'))]
      .filter((key) => getControlOptionLabel(controls, key, locks[key])).length;

    assert.equal(selectedCount, 0, 'the sidebar must not count a semantic none expression');
    assert.equal(buildWorkspaceSummary(locks, controls).pose.summary, '尚未形成明確選項');
    assert.doesNotMatch(buildPage1GenerationSummary(locks, { selection: locks }, controls), /無額外表情/);
    for (const key of ['expressionId', 'expressionAId', 'expressionBId']) {
      assert.equal(getControlOptionLabel(controls, key, locks[key]), '');
    }
  });
}

test('workspace expression labels and summaries retain effective single and duo selections', () => {
  for (const { subjectCount, key, label } of [
    { subjectCount: '1', key: 'expressionId', label: '平靜淡然' },
    { subjectCount: '2', key: 'duoExpressionId', label: '兩人相互凝視｜安靜親密' },
  ]) {
    const locks = {
      ...buildAllNoneLocks(controls, { ...createEmptyLocks(), subjectCount }),
      [key]: optionId(key, label),
    };
    const selectedCount = [...new Set(getSectionKeys('pose'))]
      .filter((controlKey) => getControlOptionLabel(controls, controlKey, locks[controlKey])).length;

    assert.equal(selectedCount, 1);
    assert.equal(getControlOptionLabel(controls, key, locks[key]), label);
    assert.equal(buildWorkspaceSummary(locks, controls).pose.summary, label);
    assert.match(buildPage1GenerationSummary(locks, { selection: locks }, controls), new RegExp(label));
  }
});

test('workspace summaries name phone selfies in the pose section and skip retired composer layers', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    subjectCount: '1',
    posePropId: optionId('posePropId', '手持冰咖啡'),
    propId: 'selfie-natural-right-arm',
  }, controls);

  assert.doesNotMatch(summary.pose.summary, /手持冰咖啡/);
  assert.match(summary.pose.summary, /手機自拍/);
  assert.doesNotMatch(summary.photography.summary, /自拍/);
});

test('generation summary follows the resolved preview selection instead of conflicting raw locks', () => {
  const locks = {
    ...createEmptyLocks(),
    subjectCount: '1',
    orbitId: optionId('orbitId', '背面 180 度'),
    propId: 'selfie-natural-right-arm',
    gazeId: 'random',
  };
  const previewPrompt = {
    selection: {
      ...locks,
      orbitId: optionId('orbitId', '全無'),
      gazeId: 'gaze-camera',
    },
  };

  const resolvedSummary = buildPage1GenerationSummary(locks, previewPrompt, controls);
  assert.match(resolvedSummary, /自拍/);
  assert.match(resolvedSummary, /看鏡頭/);
  assert.doesNotMatch(resolvedSummary, /背面/);
  assert.match(buildPage1GenerationSummary(locks, null, controls), /背面/);
});

test('generation summary traces the resolved waist accessory selection', () => {
  const locks = {
    ...createEmptyLocks(),
    waistAccessoryId: optionId('waistAccessoryId', '細版皮革腰帶'),
  };
  const previewPrompt = {
    selection: {
      ...locks,
      waistAccessoryId: optionId('waistAccessoryId', '肚臍環'),
    },
  };

  const resolvedSummary = buildPage1GenerationSummary(locks, previewPrompt, controls);
  assert.match(resolvedSummary, /肚臍環/);
});

test('workspace and generation summaries trace every resolved single accessory', () => {
  const locks = {
    ...createEmptyLocks(),
    framingId: optionId('framingId', '全身鏡頭 (Full Body Shot)'),
    outfitPresetId: optionId('outfitPresetId', '套裝：粉針織罩衫寬牛仔'),
    headAccessoryId: optionId('headAccessoryId', '毛帽'),
    headAccessoryColorId: optionId('headAccessoryColorId', '淺灰色'),
    headphonesId: optionId('headphonesId', '有線耳機'),
    faceCoveringId: optionId('faceCoveringId', '黑色口罩'),
    eyewearId: optionId('eyewearId', '細框眼鏡'),
    eyewearColorId: optionId('eyewearColorId', '黑色'),
    eyewearPlacementId: optionId('eyewearPlacementId', '正常戴在臉上'),
    earringsId: optionId('earringsId', '珍珠耳釘'),
    neckAccessoryId: optionId('neckAccessoryId', '多條層疊的水晶項鍊與頸鏈'),
    waistAccessoryId: optionId('waistAccessoryId', '細版皮革腰帶'),
  };
  const workspaceSummary = buildWorkspaceSummary(locks, controls).wardrobe.summary;
  const insights = buildWardrobeLayerInsights(locks, controls, false, true);
  const [prompt] = generatePrompts(1, locks, [], { random: () => 0.5 });
  const generationSummary = buildPage1GenerationSummary(locks, prompt, controls);

  const expected = [
    '毛帽',
    '淺灰色',
    '有線耳機',
    '黑色口罩',
    '細框眼鏡',
    '黑色',
    '正常戴在臉上',
    '珍珠耳釘',
    '多條層疊的水晶項鍊與頸鏈',
    '細版皮革腰帶',
  ];

  for (const label of expected) {
    assert.match(workspaceSummary, new RegExp(label));
    assert.match(generationSummary, new RegExp(label));
    assert.match(prompt.summaryFields.wardrobe, new RegExp(label));
  }
  assert.deepEqual(insights.accessories, expected);
  assert.equal((prompt.summaryFields.wardrobe.match(/細版皮革腰帶/g) || []).length, 1);
});

test('workspace pose summary shows the active single action pose card as the B pose override', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    actionPoseCardId: 'bratty-frustration-mock-kick',
    expressionId: optionId('expressionId', '平靜淡然'),
    poseBaseId: 'standing',
    poseHandId: 'one-hand-waist-one-down',
  }, controls);

  assert.equal(summary.pose.summary, '不悅、噘嘴、倔強 / 指定動作：不爽發洩踢擊');
  assert.doesNotMatch(summary.pose.summary, /平靜淡然|站姿|一手扶腰一手自然放下/);
});

test('workspace summary treats legacy reference subject count as single mode', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    subjectCount: 'reference',
  }, controls);

  assert.doesNotMatch(summary.character.summary, /上傳人物|附圖人物/);
});

test('workspace pose summary uses duo action scenario and posture base controls', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    subjectCount: '2',
    duoPoseId: optionId('duoPoseId', '購物逛街'),
    duoPoseBaseId: optionId('duoPoseBaseId', '行走中'),
    duoInteractionId: optionId('duoInteractionId', '親密'),
  }, controls);

  assert.match(summary.pose.summary, /購物逛街/);
  assert.match(summary.pose.summary, /行走中/);
  assert.doesNotMatch(summary.pose.summary, /親密/);
});

test('workspace pose summary uses the merged duo expression control', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    subjectCount: '2',
    duoExpressionId: optionId('duoExpressionId', '兩人相互凝視｜安靜親密'),
    expressionAId: optionId('expressionAId', '柔和微笑'),
    expressionBId: optionId('expressionBId', '自然喜悅'),
  }, controls);

  assert.match(summary.pose.summary, /兩人相互凝視｜安靜親密/);
  assert.doesNotMatch(summary.pose.summary, /柔和微笑|自然喜悅/);
});

test('workspace summary omits PAGE1 aspect ratio from scene and photography summaries', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    sceneAttributeId: 'indoor',
    aspectRatio: '9:16',
    framingId: optionId('framingId', '全身鏡頭 (Full Body Shot)'),
  }, controls);

  assert.doesNotMatch(summary.scene.summary, /9:16|portrait vertical/);
  assert.doesNotMatch(summary.photography.summary, /9:16|portrait vertical/);
  assert.match(summary.photography.summary, /全身鏡頭/);
});

test('workspace wardrobe summary and palette insights include complete look palette', () => {
  const locks = {
    ...createEmptyLocks(),
    specialOutfitId: optionId('specialOutfitId', '粉紫蕾絲豹紋低腰喇叭褲造型'),
    completeLookPaletteId: optionId('completeLookPaletteId', '黑紅街頭'),
  };

  const summary = buildWorkspaceSummary(locks, controls);
  const insights = buildWardrobeLayerInsights(locks, controls, true, false);

  assert.match(summary.wardrobe.summary, /粉紫蕾絲豹紋低腰喇叭褲造型/);
  // 2027-01-01 起特殊穿搭不接色系,摘要也不列;連身照舊。
  assert.doesNotMatch(summary.wardrobe.summary, /黑紅街頭/);
  assert.deepEqual(insights.palette, []);

  const dressLocks = { ...createEmptyLocks(), dressId: optionId('dressId', '連身：短版｜亮面乳膠迷你洋裝'), completeLookPaletteId: locks.completeLookPaletteId };
  assert.match(buildWorkspaceSummary(dressLocks, controls).wardrobe.summary, /黑紅街頭/);
  const dressInsights = buildWardrobeLayerInsights(dressLocks, controls, false, true);
  assert.deepEqual(dressInsights.palette, ['黑紅街頭']);
  assert.match(dressInsights.notes.join('\n'), /完整造型色系只調整/);
});

test('workspace wardrobe summary includes imported character-card layers when character profile is active', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    characterProfileId: 'character-rika',
    characterCardWardrobeLayerIds: ['top', 'shoes'],
  }, controls);

  assert.equal(summary.wardrobe.summary, '角色卡上身 / 角色卡鞋子');
});

test('workspace wardrobe summary ignores stale character-card layers outside character profile mode', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    characterCardWardrobeLayerIds: ['top', 'bottom'],
  }, controls);

  assert.equal(summary.wardrobe.summary, '尚未形成明確選項');
});

test('workspace wardrobe summary suppresses character-card layers for true special subjects', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    specialSubjectId: 'white-skeleton',
    characterProfileId: 'character-rika',
    characterCardWardrobeLayerIds: ['top', 'bottom'],
  }, controls);

  assert.equal(summary.wardrobe.summary, '');
});

test('workspace wardrobe summary dedupes valid character-card layers in canonical order', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    characterProfileId: 'character-rika',
    characterCardWardrobeLayerIds: ['bottom', 'unknown-layer', 'top', 'bottom', 'eyewear'],
  }, controls);

  assert.equal(summary.wardrobe.summary, '角色卡上身 / 角色卡下身 / 角色卡眼鏡');
});

test('workspace scene summary includes fixed composition set controls', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    fixedCompositionSetId: optionId('fixedCompositionSetId', '復古磁磚浴室浴缸'),
    fixedSetPositionId: optionId('fixedSetPositionId', '浴缸前景遮擋'),
    fixedSetCaptureModeId: optionId('fixedSetCaptureModeId', '失控自拍感'),
    fixedSetPerformanceStateId: optionId('fixedSetPerformanceStateId', '慵懶無力感'),
  }, controls);

  assert.match(summary.scene.summary, /復古磁磚浴室浴缸/);
  assert.match(summary.scene.summary, /浴缸前景遮擋/);
  assert.match(summary.scene.summary, /失控自拍感/);
  assert.match(summary.scene.summary, /慵懶無力感/);
});

test('workspace scene summary includes outdoor fixed background state', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    fixedCompositionSetId: optionId('fixedCompositionSetId', '海邊坡道平交道'),
    fixedSetPositionId: optionId('fixedSetPositionId', '坡道平交道旁'),
    fixedSetBackgroundStateId: optionId('fixedSetBackgroundStateId', '電車經過中'),
  }, controls);

  assert.match(summary.scene.summary, /海邊坡道平交道/);
  assert.match(summary.scene.summary, /坡道平交道旁/);
  assert.match(summary.scene.summary, /電車經過中/);
});

test('workspace scene summary ignores fixed set dependent controls when fixed composition is none', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    fixedCompositionSetId: optionId('fixedCompositionSetId', '全無'),
    fixedSetPositionId: optionId('fixedSetPositionId', '全無'),
    fixedSetBackgroundStateId: optionId('fixedSetBackgroundStateId', '電車經過中'),
    fixedSetCaptureModeId: optionId('fixedSetCaptureModeId', '自然自拍感'),
    fixedSetPerformanceStateId: optionId('fixedSetPerformanceStateId', '模型自然發揮'),
  }, controls);

  assert.doesNotMatch(summary.scene.summary, /電車經過中|自然自拍感|模型自然發揮/);
});

test('fixed composition set leaves PAGE1 aspect ratio out of photography summary', () => {
  const summary = buildWorkspaceSummary({
    ...createEmptyLocks(),
    fixedCompositionSetId: optionId('fixedCompositionSetId', '清水模牆面沙發棚'),
    aspectRatio: optionId('aspectRatio', '16:9 寬螢幕'),
    styleId: optionId('styleId', '森山大道｜噪訊黑白暗調'),
    filmId: optionId('filmId', '高銳利快照黑位'),
  }, controls);

  assert.match(summary.scene.summary, /清水模牆面沙發棚/);
  assert.doesNotMatch(summary.photography.summary, /16:9/);
  assert.match(summary.photography.summary, /森山大道｜噪訊黑白暗調/);
  assert.match(summary.photography.summary, /高銳利快照黑位/);
});
