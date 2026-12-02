import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls, normalizeLocks } from './engine.js';
import { getGrokImagineResult } from './grokImagineResult.js';
import { randomizeLockKeys } from './page1SectionRandom.js';
import { buildMarkdownExport, buildRestoreLocks, deserializeFavoritePrompt, parseExportedMarkdownPrompt, parseLocksFromStandardPrompt, serializeFavoritePrompt } from '../features/saved-cards/cardCodec.js';
import { createSavedCardsArchive, parseSavedCardsArchive } from '../features/saved-cards/savedCardArchive.js';

const controlOptions = (key) => getLockControls().find((control) => control.key === key).options;
const optionLabels = (key) => controlOptions(key).map((option) => option.zh);
const optionIds = (key) => controlOptions(key).map((option) => option.id);
const optionByLabel = (key, label) => {
  const option = controlOptions(key).find((item) => item.zh === label);
  assert.ok(option, `Missing option ${label} for ${key}`);
  return option;
};

test('headphones use black Marshall Major V for both wearing placements', () => {
  const headOptions = controlOptions('headphonesId');
  const onHead = headOptions.find((item) => item.zh === '耳罩式耳機（戴在頭上）');
  const aroundNeck = headOptions.find((item) => item.zh === '耳罩式耳機（掛在脖子上）');

  assert.ok(onHead);
  assert.ok(aroundNeck);
  assert.match(onHead.en, /black Marshall Major V/);
  assert.match(aroundNeck.en, /black Marshall Major V/);
  const retiredHeadphonePattern = new RegExp(`${'AirPods'} ${'Max'}|silver`, 'i');
  assert.doesNotMatch([onHead.en, aroundNeck.en, onHead.desc, aroundNeck.desc].join(' '), retiredHeadphonePattern);
});

test('face-covering head accessories keep their defining construction in all single-subject outputs', () => {
  const blackMask = optionByLabel('faceCoveringId', '黑色口罩');
  const respirator = optionByLabel('faceCoveringId', '防毒面具（3M 6200）');

  assert.match(blackMask.en, /black disposable pleated face mask/i);
  assert.match(blackMask.en, /covering the nose and mouth/i);
  assert.match(respirator.en, /grey 3M 6200 reusable half-face respirator/i);
  assert.match(respirator.en, /twin side filter cartridges/i);

  for (const [label, expectedPattern] of [
    ['黑色口罩', /black disposable pleated face mask/i],
    ['防毒面具（3M 6200）', /grey 3M 6200 reusable half-face respirator/i],
  ]) {
    const [prompt] = generatePrompts(1, {
      ...createEmptyLocks(),
      subjectCount: '1',
      framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
      headAccessoryId: optionByLabel('faceCoveringId', label).id,
    });
    const fixedOutputs = ['chest-up-portrait', 'full-body-character']
      .map((id) => prompt.extraPrompts.find((entry) => entry.id === id)?.text || '');

    for (const text of [prompt.grokPrompt, prompt.zImagePrompt, ...fixedOutputs]) {
      assert.match(text, expectedPattern, `${label} should remain visible in every single-subject output`);
    }
  }
});

test('crown color targets only the red velvet body and preserves fixed ornament details', () => {
  const crown = optionByLabel('headAccessoryId', '紅絨金飾水鑽皇冠');
  const selectedColor = optionByLabel('headAccessoryColorId', '寶藍色');

  assert.equal(crown.headAccessoryColorTarget, 'red velvet crown body');
  assert.match(crown.en, /red velvet crown body/i);
  assert.match(crown.en, /gold filigree arches/i);
  assert.match(crown.en, /crystal rhinestones/i);
  assert.match(crown.en, /central cross finial/i);
  assert.match(crown.en, /red gemstone accents/i);

  const [uncoloredPrompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    subjectCount: '1',
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    headAccessoryId: crown.id,
  });
  assert.match(uncoloredPrompt.grokPrompt, /red velvet crown body/i);

  const [coloredPrompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    subjectCount: '1',
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    headAccessoryId: crown.id,
    headAccessoryColorId: selectedColor.id,
  });
  const outputs = [
    coloredPrompt.grokPrompt,
    coloredPrompt.zImagePrompt,
    ...coloredPrompt.extraPrompts.map((entry) => entry.text),
  ];

  for (const text of outputs) {
    assert.match(text, /royal blue velvet crown body/i);
    assert.doesNotMatch(text, /red velvet crown body/i);
    assert.match(text, /gold filigree arches/i);
    assert.match(text, /crystal rhinestones/i);
    assert.match(text, /central cross finial/i);
    assert.match(text, /red gemstone accents/i);
  }
});

test('head accessory colors reuse the garment palette and replace authored colors consistently', () => {
  assert.deepEqual(optionLabels('headAccessoryColorId'), optionLabels('topColorId'));
  assert.deepEqual(optionLabels('headAccessoryAColorId'), optionLabels('topAColorId'));
  assert.deepEqual(optionLabels('headAccessoryBColorId'), optionLabels('topBColorId'));

  const selectedCases = [
    {
      accessory: '黑色口罩',
      color: '紅色',
      expected: /red disposable pleated face mask/i,
      retired: /black disposable pleated face mask/i,
    },
    {
      accessory: '防毒面具（3M 6200）',
      color: '亮紅色',
      expected: /bright red 3M 6200 reusable half-face respirator/i,
      retired: /grey 3M 6200 reusable half-face respirator/i,
    },
    {
      accessory: '黑色口罩',
      color: '彩色橫條紋',
      expected: /disposable pleated face mask with bold multicolored horizontal stripes, wide stripe bands, and clearly separated random colors/i,
      retired: /black disposable pleated face mask|random colors disposable pleated face mask/i,
    },
  ];

  for (const { accessory, color, expected, retired } of selectedCases) {
    const [prompt] = generatePrompts(1, {
      ...createEmptyLocks(),
      subjectCount: '1',
      framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
      headAccessoryId: optionByLabel('faceCoveringId', accessory).id,
      headAccessoryColorId: optionByLabel('headAccessoryColorId', color).id,
    });
    const outputs = [
      prompt.grokPrompt,
      prompt.zImagePrompt,
      ...prompt.extraPrompts.map((entry) => entry.text),
    ];

    for (const text of outputs) {
      assert.match(text, expected, `${accessory} should carry the selected ${color} color`);
      assert.doesNotMatch(text, retired, `${accessory} should not retain its authored color after override`);
    }
  }
});

test('garment, accessory, dress, sock, and shoe colors share one palette while eyewear stays independent', () => {
  const sharedIds = optionIds('topColorId');
  const sharedColorKeys = [
    'topAColorId', 'topBColorId',
    'bottomColorId', 'bottomAColorId', 'bottomBColorId',
    'outerwearColorId', 'outerwearAColorId', 'outerwearBColorId',
    'dressColorId', 'dressAColorId', 'dressBColorId',
    'legwearColorId', 'legwearAColorId', 'legwearBColorId',
    'shoesColorId', 'shoesAColorId', 'shoesBColorId',
    'headAccessoryColorId', 'headAccessoryAColorId', 'headAccessoryBColorId',
    'headphonesColorId', 'headphonesAColorId', 'headphonesBColorId',
    'faceCoveringColorId', 'faceCoveringAColorId', 'faceCoveringBColorId',
  ];

  assert.equal(sharedIds.filter((id) => id !== 'none').length, 40);
  for (const key of sharedColorKeys) assert.deepEqual(optionIds(key), sharedIds, `${key} should use the common palette`);
  for (const id of ['orange', 'mint-green', 'cyan', 'purple', 'lavender', 'beige', 'coral']) {
    assert.ok(sharedIds.includes(id), `${id} should be available in the common palette`);
  }
  assert.notDeepEqual(optionIds('eyewearColorId'), sharedIds);
});

test('random head accessory color resolves a concrete palette color and keeps the selected accessory', () => {
  const controls = getLockControls();
  const mask = optionByLabel('faceCoveringId', '黑色口罩');
  const randomized = randomizeLockKeys(
    { ...createEmptyLocks(), headAccessoryId: mask.id },
    ['headAccessoryColorId'],
    createEmptyLocks(),
    controls,
  );

  assert.equal(randomized.headAccessoryColorId, '');

  const [prompt] = generatePrompts(1, randomized, [], { random: () => 0 });
  assert.equal(prompt.selection.faceCoveringId, mask.id);
  assert.equal(prompt.selection.faceCoveringColorId, 'black');
  assert.match(prompt.midjourneyPrompt, /disposable face mask/i);
});

test('duo AI output retains independently selected face coverings for both women', () => {
  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    subjectCount: '2',
    headAccessoryAId: optionByLabel('faceCoveringAId', '黑色口罩').id,
    headAccessoryBId: optionByLabel('faceCoveringBId', '防毒面具（3M 6200）').id,
  });

  for (const text of [prompt.grokPrompt, prompt.zImagePrompt]) {
    assert.match(text, /black disposable pleated face mask/i);
    assert.match(text, /grey 3M 6200 reusable half-face respirator/i);
  }
});

test('eyewear controls split frame, color, and placement dimensions', () => {
  assert.deepEqual(optionLabels('eyewearId'), [
    '全無',
    '粗框眼鏡',
    '細框眼鏡',
    '復古圓框眼鏡',
    '窄版橢圓眼鏡',
    '太陽眼鏡',
    '矩形眼鏡',
    '飛行員眼鏡',
    '貓眼眼鏡',
    '無框眼鏡',
    '眼布',
    '蕾絲眼布',
  ]);

  assert.deepEqual(optionLabels('eyewearColorId'), [
    '全無',
    '黑色',
    '白色',
    '玳瑁色',
    '金屬銀',
    '金屬金',
    '透明框',
    '棕色',
    '琥珀色',
    '藍色',
    '紅色',
    '紫色',
    '粉色',
  ]);

  assert.deepEqual(optionLabels('eyewearPlacementId'), ['正常戴在臉上', '戴在頭頂', '全無']);

  ['黑框眼鏡', '白色鏡框眼鏡', '玳瑁色鏡框眼鏡', '眼鏡戴在頭頂'].forEach((label) => {
    assert.ok(!optionLabels('eyewearId').includes(label), `Merged eyewear option should not remain: ${label}`);
  });
});

test('legacy eyewear locks migrate into frame color and placement controls', () => {
  const legacyWhiteFrame = 'wardrobe:眼鏡-eyewear:白色鏡框眼鏡:2';
  const legacyHeadTop = 'wardrobe:眼鏡-eyewear:眼鏡戴在頭頂:7';

  const normalizedWhite = normalizeLocks({ ...createEmptyLocks(), eyewearId: legacyWhiteFrame });
  assert.equal(normalizedWhite.eyewearId, optionByLabel('eyewearId', '粗框眼鏡').id);
  assert.equal(normalizedWhite.eyewearColorId, optionByLabel('eyewearColorId', '白色').id);
  assert.equal(normalizedWhite.eyewearPlacementId, optionByLabel('eyewearPlacementId', '正常戴在臉上').id);

  const normalizedHeadTop = normalizeLocks({ ...createEmptyLocks(), eyewearId: legacyHeadTop });
  assert.equal(normalizedHeadTop.eyewearId, optionByLabel('eyewearId', '細框眼鏡').id);
  assert.equal(normalizedHeadTop.eyewearPlacementId, optionByLabel('eyewearPlacementId', '戴在頭頂').id);
});

test('eyewear prompt composes frame color and placement', () => {
  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    eyewearId: optionByLabel('eyewearId', '粗框眼鏡').id,
    eyewearColorId: optionByLabel('eyewearColorId', '玳瑁色').id,
    eyewearPlacementId: optionByLabel('eyewearPlacementId', '戴在頭頂').id,
  });

  const text = [prompt.grokPrompt, prompt.zImagePrompt].join('\n');
  assert.match(text, /bold thick-frame glasses, tortoiseshell frame, resting on top of the head/);
  assert.match(text, /eyes unobstructed/);
});

test('eye cloth uses the eyewear layer, preserves hair, and ignores head-top placement', () => {
  const eyeCloth = optionByLabel('eyewearId', '眼布');
  const headAccessory = optionByLabel('headAccessoryId', '棒球帽');
  const red = optionByLabel('eyewearColorId', '紅色');
  const headTop = optionByLabel('eyewearPlacementId', '戴在頭頂');

  assert.equal(eyeCloth.eyewearColorTarget, 'black elastic stretch-fabric eye covering');
  assert.equal(eyeCloth.eyewearPlacementMode, 'fixed-face');
  assert.ok(!optionLabels('headAccessoryId').includes('眼布'));
  assert.match(eyeCloth.en, /directly over both eyes/i);
  assert.match(eyeCloth.en, /hair fully visible and hairstyle preserved/i);

  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    subjectCount: '1',
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    headAccessoryId: headAccessory.id,
    eyewearId: eyeCloth.id,
    eyewearColorId: red.id,
    eyewearPlacementId: headTop.id,
  });
  const outputs = [
    prompt.grokPrompt,
    prompt.zImagePrompt,
    ...prompt.extraPrompts.map((entry) => entry.text),
  ];

  for (const text of outputs) {
    assert.match(text, /red elastic stretch-fabric eye covering fitted directly over both eyes/i);
    assert.match(text, /hair fully visible and hairstyle preserved/i);
    assert.match(text, /baseball cap/i);
    assert.doesNotMatch(text, /resting on top of the head|lenses aligned over the eyes/i);
    assert.doesNotMatch(text, /black elastic stretch-fabric eye covering/i);
  }
});

test('lace eyewear keeps the rear tie across all seven outputs and its full geometry outside compact MJ', () => {
  const eyewearId = optionByLabel('eyewearId', '蕾絲眼布').id;
  const eyewearPlacementId = optionByLabel('eyewearPlacementId', '戴在頭頂').id;
  for (const [colorLabel, color] of [['全無', 'white'], ['紅色', 'red']]) {
    for (const framing of ['全身鏡頭 (Full Body Shot)', '頭部主導近景']) {
      const [prompt] = generatePrompts(1, {
        ...createEmptyLocks(), subjectCount: '1', eyewearId, eyewearPlacementId,
        eyewearColorId: optionByLabel('eyewearColorId', colorLabel).id,
        framingId: optionByLabel('framingId', framing).id,
      }, [], { random: createSeededRandom('lace-eyewear-20261129') });
      const outputs = [prompt.grokPrompt, prompt.zImagePrompt,
        prompt.nanoBananaPrompt, ...prompt.extraPrompts.map(({ text }) => text), getGrokImagineResult(prompt)];
      assert.equal(outputs.length, 6);
      assert.match(prompt.midjourneyPrompt, /slightly translucent tie-back fabric blindfold patterned in floral lace/i);
      for (const text of outputs) {
        assert.match(text, new RegExp(`slightly translucent ${color} fabric band with a simple floral lace pattern, covering her eyes`, 'i'));
        assert.match(text, /tied at the back of her head, with long ends hanging behind her hair/i);
        assert.doesNotMatch(text, /she wears a [^.]* covers her eyes|resting on top of the head|lenses aligned over the eyes/i);
      }
      assert.equal(prompt.selection.eyewearId, eyewearId);
    }
  }
});

test('lace eyewear stays attached to the selected duo role and survives all structured restore paths', async () => {
  const controls = getLockControls();
  const eyewearId = optionByLabel('eyewearId', '蕾絲眼布').id;
  const eyewearColorId = optionByLabel('eyewearColorId', '紅色').id;
  const natural = optionByLabel('eyewearBId', '細框眼鏡').id;
  const generate = locks => generatePrompts(1, { ...createEmptyLocks(), ...locks }, [],
    { random: createSeededRandom('lace-eyewear-restore') })[0];
  const duo = generate({ subjectCount: '2', eyewearAId: eyewearId, eyewearAColorId: eyewearColorId, eyewearBId: natural });
  assert.equal(duo.selection.eyewearAId, eyewearId);
  assert.equal(duo.selection.eyewearBId, natural);
  const piece = duo.structured.Wardrobe.find(item => item.id === `${eyewearId}:a`);
  assert.equal(piece?.meta.wardrobeRole, 'a');
  assert.match(duo.grokPrompt, /slightly translucent red fabric band with a simple floral lace pattern/i);
  assert.match(duo.grokPrompt, /thin-frame glasses/i);

  const source = generate({ subjectCount: '1', eyewearId, eyewearColorId });
  const records = [deserializeFavoritePrompt(serializeFavoritePrompt(source)),
    parseExportedMarkdownPrompt(buildMarkdownExport(source), controls, 'lace-eyewear'),
    ...(await parseSavedCardsArchive(await createSavedCardsArchive([source], 0, 'uint8array'), controls))];
  for (const record of records) {
    assert.equal(record.grokPrompt, source.grokPrompt);
    assert.equal(record.selection.eyewearId, eyewearId);
    assert.equal(record.selection.eyewearColorId, eyewearColorId);
    const restored = generate(buildRestoreLocks(record.selection, controls));
    assert.match(restored.grokPrompt, /slightly translucent red fabric band with a simple floral lace pattern/i);
  }
});

test('both lace blindfold descriptions restore the same eyewear and preserve the saved text', () => {
  const controls = getLockControls();
  const item = optionByLabel('eyewearId', '蕾絲眼布');
  const previous = 'white floral lace blindfold, a wide openwork band wrapped horizontally over both eyes and tied at the back of the head, with long lace tails draping behind her hair, nose and mouth uncovered';
  assert.deepEqual(item.meta.legacyPromptAliases, [previous]);
  for (const source of [previous, item.en]) {
    const { locks } = parseLocksFromStandardPrompt(source, controls);
    assert.equal(locks.eyewearId, item.id);
    const favorite = deserializeFavoritePrompt(serializeFavoritePrompt({
      id: 'lace-blindfold', grokPrompt: source, selection: locks,
    }));
    assert.equal(favorite.grokPrompt, source);
    assert.equal(favorite.selection.eyewearId, item.id);
  }
});

test('lace eyewear is manual only for both single and shared duo random eyewear', () => {
  const eyewearId = optionByLabel('eyewearId', '蕾絲眼布').id;
  for (const subjectCount of ['1', '2']) {
    for (let index = 0; index < 120; index++) {
      const [prompt] = generatePrompts(1, { subjectCount }, [],
        { random: createSeededRandom(`lace-eyewear-random:${index}`) });
      assert.notEqual(prompt.selection.eyewearId, eyewearId);
    }
  }
});
