import jewelry from '../../../../scripts/lib/jewelryCatalogHistory.json' with {type:'json'};
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { wardrobeLocks, renderWardrobe, wardrobeAngles, wardrobeAuditCases, summarizeWardrobeAudit }
  from '../../../../scripts/wardrobe_visibility_matrix.mjs';
import { getLockControls } from '../engine.js';
import { getNewMidjourneyParameterSettings } from './midjourneyParameterContract.js';
import { buildDllWritingSources, WRITING_VERSIONS } from '../promptWritingVersions.js';
import { getLayerControlHelp } from '../../features/page1/wardrobeEditor.js';
import database from '../../data/database.json' with { type: 'json' };
import { CHARACTER_WARDROBE_SOURCES, getCharacterWardrobeText } from './characterWardrobeSources.js';
import { projectCharacterWardrobe, characterLayerForView } from './characterWardrobeView.js';

const reference = 'full-body-character';
const controls = getLockControls();
const sporty = '套裝：短版運動T熱褲';
const satin = '套裝：白襯衫緞面背心寬牛仔';

test('every selectable garment has a reviewed surface or is a dedicated fit, tint or placement control', () => {
  const dedicated = new Set(['外套版型', '眼鏡配色', '眼鏡配戴方式']);
  let active = 0;
  let structured = 0;
  for (const [category, rows] of Object.entries(database.Wardrobe)) {
    for (const row of rows) {
      if (row.zh === '全無' || row.outerwear?.retired) continue;
      active++;
      if (dedicated.has(category.split(' ')[0])) continue;
      assert.ok(row.garmentStructure?.region && row.garmentStructure.layer, row.stableId);
      structured++;
    }
  }
  assert.equal(active - Object.keys(jewelry).length, 516);
  assert.equal(structured - Object.keys(jewelry).length, 493);
});

test('front and modified card recipes stay intact, only exact rear layers are projected', () => {
  const view = aspect => ({ head: { aspect }, torso: { aspect }, pelvis: { aspect } });
  const changed = [];
  for (const [id, recipe] of Object.entries(CHARACTER_WARDROBE_SOURCES)) {
    const profile = Object.fromEntries(Object.keys(recipe.profile).map(k => [k, getCharacterWardrobeText(id, k)]));
    const subject = { id, profile };
    assert.equal(projectCharacterWardrobe(subject, view('front')), subject);
    const rear = projectCharacterWardrobe(subject, view('rear'));
    if (rear === subject) continue;
    changed.push(id);
    const custom = { id, profile: Object.fromEntries(Object.entries(profile).map(([k, v]) => [k, v + ' altered'])) };
    assert.deepEqual(projectCharacterWardrobe(custom, view('rear')).profile, custom.profile);
    for (const [key, source] of Object.entries(recipe.layers)) {
      assert.equal(characterLayerForView(rear, key, source + ' altered'), source + ' altered');
      if (rear.projectedCardLayers[key]) assert.notEqual(characterLayerForView(rear, key, source), source);
    }
    for (const [key, value] of Object.entries(profile)) {
      assert.equal(value, getCharacterWardrobeText(id, key));
      assert.doesNotMatch(rear.profile[key], /,\s*,|mini skirt visible|,\s*and\s*,/);
    }
  }
  assert.deepEqual(changed.sort(), ['48g', 'amy', 'emily', 'hinata', 'jiwoo', 'koto', 'lily', 'manami', 'mei',
    'miku', 'nana', 'olivia', 'rei', 'rika', 'rin', 'sakura', 'sui', 'yuna', 'yuri'].map(name => 'character-' + name));
});

function shoot(fields, degrees = 0, overrides = {}, seed = 'wardrobe-look-v2') {
  const locks = wardrobeLocks({ orbitId: wardrobeAngles[degrees / 45], topId: '全無', pantsId: '全無', ...fields },
    { ...getNewMidjourneyParameterSettings(), ...overrides });
  const { prompt, outputs, draws } = renderWardrobe(locks, seed, { writingVersions: true });
  const texts = { ...outputs };
  for (const row of buildDllWritingSources(prompt, {})) {
    for (const [v] of WRITING_VERSIONS[row.id]?.slice(1) ?? []) texts[row.id + '/' + v] = row.writingTexts[v];
  }
  if (locks.subjectCount === '1') assert.equal(Object.keys(texts).length, 13);
  return { locks, prompt, outputs, texts, draws };
}

test('front-only garment cuts, panels and ornaments stay with their surface in every version', () => {
  const cases = [
    ['specialOutfitId', '黃色皮革外套紅花洋裝銀靴造型', 'plunging', 'floral sleeveless dress'],
    ['specialOutfitId', '奶白蕾絲荷葉短裙高筒襪造型', 'sweetheart', 'lace-trim'],
    ['specialOutfitId', '粉色花朵抹胸洋裝草帽拖鞋造型', 'one large central rosette and two smaller side rosettes across the bust', 'strapless babydoll mini dress'],
    ['outfitPresetId', '套裝：泳裝度假', 'sliding triangle cups', 'triangle bikini swimwear set'],
    ['outfitPresetId', '套裝：短袖女高生水手服', 'soft ribbon tie', 'sailor blouse'],
    ['outfitPresetId', '套裝：長袖女高生水手服', 'soft ribbon tie', 'sailor blouse'],
    ['topId', '短版蕾絲背心', 'triangle cup bust panel', 'slim adjustable straps'],
    ['topId', '比基尼上身', 'minimal sliding triangle cups', 'triangle bikini top'],
    ['topId', '馬甲上衣', 'shaped cup seams', 'visible boning channels'],
    ['dressId', '連身：短版｜格紋吊帶荷葉迷你洋裝', 'ruched bust panel', 'plaid spaghetti-strap mini dress'],
    ['dressId', '連身：短版｜流蘇細肩帶抓皺迷你洋裝', 'soft bust cup shaping', 'fringed spaghetti-strap mini dress'],
  ];
  for (const [key, name, detail, anchor] of cases) {
    const variants = [{ [key]: name }];
    if (['短版蕾絲背心', '馬甲上衣'].includes(name)) variants.push({ [key]: name, topFitId: '短版合身' });
    for (const fields of variants) for (const [i, orbit] of wardrobeAngles.entries()) {
      const { texts, prompt, locks } = shoot(fields, i * 45);
      const label = name + ' / ' + orbit;
      assert.equal(prompt.selection[key], locks[key], label);
      assert.equal(prompt.selection.orbitId, locks.orbitId, label);
      assert.ok(prompt.structured.Wardrobe.some(item => item.en.includes(detail)), label);
      for (const [id, text] of Object.entries(texts)) {
        const lower = text.toLowerCase();
        const front = [0, 1, 7].includes(i);
        if (!front && id !== reference) assert.ok(!lower.includes(detail), label + ' / ' + id);
        if (id === 'gpt' || id === reference) {
          assert.ok(lower.includes(anchor), label + ' / ' + id);
          assert.equal(lower.includes(detail), front || id === reference, label + ' / ' + id);
        }
      }
    }
  }
});

test('phase-zero audits resolve both redundant pairs, six alternatives and the single peplum', () => {
  const rows = wardrobeAuditCases();
  const summary = summarizeWardrobeAudit(rows);
  assert.deepEqual(summary.diagnostics, { twoShoes: [], alternatives: [], peplum: [] });
  assert.equal(summary.outputs, 1374);
  for (const n of [93, 107, 126, 143, 179, 199]) {
    assert.match(rows[n - 1].outputs.ai, /skirt or trousers/i, String(n));
  }
  assert.match(rows[67].outputs.ai, /camisole.*pants/i);
  assert.match(rows[197].outputs.ai, /dolphin shorts.*T-shirt/i);
  assert.doesNotMatch(rows[197].outputs.ai, /\ba tee,.*T-shirt/i);
  for (const [number, keep, absent] of [[171, /heeled sandals/i, /lace-up boots/i], [198, /low-top sneakers/i, /loafers/i]]) {
    const { selection, outputs } = rows[number - 1];
    assert.equal(Object.keys(outputs).length, 7);
    for (const text of Object.values(outputs)) {
      assert.match(text, keep);
      assert.doesNotMatch(text, absent);
    }
    assert.ok(!selection.shoesId);
    assert.ok(!selection.shoesColorId);
  }
});

test('an explicit shoe or legwear replacement affects every renderer and survives replay', () => {
  for (const [outfitPresetId, embedded] of [[sporty, /low-top sneakers/i], [satin, /heeled sandals/i]]) {
    for (const angle of [0, 90, 180]) {
      const chosen = shoot({ outfitPresetId, shoesId: '樂福鞋', shoesColorId: '紅色' }, angle);
      assert.equal(chosen.prompt.selection.shoesId, chosen.locks.shoesId);
      assert.equal(chosen.prompt.selection.shoesColorId, chosen.locks.shoesColorId);
      assert.match(chosen.prompt.structured.Wardrobe.find(w => w.id === chosen.locks.outfitPresetId).en, embedded);
      for (const [key, text] of Object.entries(chosen.texts)) {
        assert.doesNotMatch(text, embedded, key);
        assert.match(text, /loafers/i, key);
      }
      assert.match(chosen.texts.gpt, /red classic loafers/i);
      const again = shoot({}, angle, chosen.prompt.selection);
      assert.match(again.texts.gpt, /red classic loafers/i);
      assert.doesNotMatch(again.texts[reference], embedded);
      for (const shoesId of ['全無', '隨機']) {
        const auto = shoot({ outfitPresetId }, angle, { shoesId: shoesId === '全無' ? wardrobeLocks({}).shoesId : 'random' });
        for (const [key, text] of Object.entries(auto.texts)) assert.match(text, embedded, key);
        assert.ok(!auto.prompt.structured.Wardrobe.some(x => x.zh !== '全無' && x.id.startsWith('wardrobe:鞋款-')));
      }
    }
  }
  const socks = shoot({ outfitPresetId: sporty, legwearId: '短襪', shoesId: '赤腳' });
  for (const [key, value] of Object.entries(socks.texts)) {
    assert.match(value, /ankle socks/i, key);
    assert.doesNotMatch(value, /knee-high athletic socks|low-top sneakers/i, key);
  }
});

test('the layer editor shows the bundled value, the selected replacement and how to undo it per person', () => {
  const fields = { outfitPresetAId: sporty, outfitPresetBId: satin, shoesBId: '樂福鞋' };
  const locks = wardrobeLocks(fields, { subjectCount: '2' });
  const help = key => getLayerControlHelp(controls.find(c => c.key === key), locks, controls);
  assert.match(help('shoesAId'), /low-top sneakers/);
  assert.doesNotMatch(help('shoesAId'), /樂福鞋/);
  assert.match(help('shoesBId'), /heeled sandals.*樂福鞋.*全無/);
  assert.match(help('legwearAId'), /knee-high athletic socks/);
  assert.equal(help('legwearBId'), undefined);
  const { outputs } = shoot(fields, 180, { subjectCount: '2' });
  for (const [id, text] of Object.entries(outputs)) {
    assert.match(text, /low-top sneakers[\s\S]*loafers/i, id);
    assert.doesNotMatch(text, /heeled sandals/i, id);
  }
});

test('alternatives and garment shape do not become independent items in MJ and tagged writing', () => {
  for (const [outfitPresetId, expected] of [
    ['套裝：空服員制服', /skirt or trousers/i],
    ['套裝：西裝長褲', /blouse or inner top/i],
    ['套裝：護士制服', /tunic or uniform dress/i],
  ]) {
    const { texts } = shoot({ outfitPresetId });
    for (const [key, text] of Object.entries(texts)) if (key.startsWith('ai')) assert.match(text, expected, key);
  }
  const look = shoot({ outfitPresetId: '套裝：運動外套荷葉七分褲' });
  assert.match(look.texts.gpt, /skirt-like peplum hem/);
  for (const [key, text] of Object.entries(look.texts)) {
    if (!key.startsWith('ai')) continue;
    assert.match(text, /camisole.*pants/i, key);
    assert.doesNotMatch(text, /\bskirt\b(?!-like)/i, key);
  }
});

test('all shooting versions agree on rear surfaces across fit and color variants', () => {
  const cases = [
    [{ topId: '領帶襯衫' }, /collared shirt/i, /placket|necktie/i],
    [{ topId: '開釦短袖襯衫', topFitId: '短版合身' }, /short-sleeve shirt/i, /button|placket/i],
    [{ topId: '長版襯衫', topFitId: '短版緊身' }, /dress shirt/i, /placket/i],
    [{ topId: '短袖上衣', outerwearId: '騎士風皮衣', outerwearFitId: '合身' }, /leather biker jacket/i, /front zipper/i],
    [{ topId: '短袖上衣', outerwearId: '風衣', outerwearFitId: '長版合身' }, /trench coat/i, /lapel/i],
    [{ topId: '短袖上衣', outerwearId: '長版襯衫', outerwearFitId: '合身' }, /cotton-poplin shirt/i, /button-up/i],
    [{ topId: '短袖上衣', outerwearId: '愛迪達立領三線外套', outerwearColorId: '紅色' }, /adidas track jacket/i, /zip-front/i],
    [{ dressId: '連身：短版｜亮面乳膠拉鏈洋裝' }, /latex collared short-sleeve mini dress/i, /zipper|front opening/i],
    [{ dressId: '連身：短版｜蝴蝶結抹胸蕾絲荷葉迷你洋裝' }, /lace mini dress/i, /bow-front|chest bow/i],
    [{ outfitPresetId: '套裝：開扣短袖襯衫熱褲', outfitPresetPrimaryColorId: '粉紅色' }, /black hot pants/i, /button|placket/i],
    [{ outfitPresetId: '套裝：亮面乳膠束帶', outfitPresetContrastColorId: '紅色' }, /latex full-body catsuit/i, /zipper/i],
    [{ topId: '短袖上衣', pantsId: '真理褲', shoesId: 'Dr. Martens 1461 Bex' }, /dolphin micro shorts/i, /front drawstring|lace-up front/i],
  ];
  for (const [fields, keep, blocked] of cases) {
    const shot = shoot(fields, 180);
    const front = shoot(fields);
    assert.match(shot.outputs.gpt, keep, JSON.stringify(fields));
    assert.match(front.outputs.gpt, blocked, JSON.stringify(fields));
    assert.match(shot.outputs[reference], blocked, JSON.stringify(fields));
    assert.equal(shot.outputs[reference], front.outputs[reference]);
    for (const [id, text] of Object.entries(shot.texts)) {
      if (id !== reference) assert.doesNotMatch(text, blocked, JSON.stringify([id, fields]));
    }
  }
});

test('opposed fasteners survive only on their own side and coexist on the complete reference', () => {
  const fields = { outfitPresetId: '套裝：皮革馬甲束腰' };
  for (const angle of [0, 45, 90, 135, 180, 225, 270, 315]) {
    const { texts } = shoot(fields, angle);
    assert.match(texts[reference], /front busk and rear lace-up closure/i);
    assert.equal(texts.gpt.includes('front busk'), [0, 45, 315].includes(angle));
    assert.equal(texts.gpt.includes('rear lace-up closure'), [135, 180, 225].includes(angle));
    assert.doesNotMatch(texts.gpt, /, and ,|, and rear|busk and,|,\s*,/i);
  }
});

test('the visible hem and waistband agree with the projected shirt and jeans', () => {
  for (const topStylingId of ['半紮', '下擺打結']) {
    const fields = { topId: '襯衫', pantsId: '直筒牛仔褲', topStylingId,
      bottomRiseId: '扣子解開拉鏈微開', neckAccessoryId: '復古浮雕墜飾頸鍊' };
    const front = shoot(fields);
    for (const heading of [90, 135, 180, 225, 270]) {
      const shot = shoot(fields, heading);
      for (const name of ['topStylingId', 'bottomRiseId', 'neckAccessoryId']) {
        assert.equal(shot.prompt.selection[name], front.locks[name]);
      }
      assert.deepEqual(shot.prompt.structured.Wardrobe, front.prompt.structured.Wardrobe);
      for (const text of [front.texts.gpt, shot.texts[reference]]) {
        assert.match(text, /front hem/);
        assert.match(text, /waist button undone and front zipper slightly lowered/i);
        assert.match(text, /vintage cameo pendant/i);
      }
      assert.match(shot.texts.gpt, /relaxed loosened waistband styling/);
      assert.match(shot.texts.gpt, /antique-inspired neck accent/);
      for (const [key, text] of Object.entries(shot.texts)) {
        if (key !== reference) assert.doesNotMatch(text, /waist button|front zipper|front hem|cameo pendant/i, key);
      }
    }
  }
});

test('all bundled pairs can be replaced independently, without stale palette targets or punctuation', () => {
  const totals = { footwear: 0, legwear: 0 };
  for (const row of database.Wardrobe['套裝 (Outfit Presets)']) {
    const pairs = row.garmentStructure.features?.filter(f => Object.hasOwn(totals, f.type)) ?? [];
    for (const pair of pairs) {
      totals[pair.type]++;
      const shoes = pair.type === 'footwear';
      const key = shoes ? 'shoesId' : 'legwearId';
      const changed = shoot({ [key]: shoes ? '芭蕾平底鞋' : '短襪', outfitPresetPrimaryColorId: '紅色' },
        180, { outfitPresetId: row.stableId });
      assert.equal(changed.prompt.selection[key], changed.locks[key], row.zh);
      for (const [name, text] of Object.entries(changed.texts)) {
        const context = [row.zh, pair.type, name].join('/');
        assert.ok(!text.toLowerCase().includes(pair.text.toLowerCase()), context);
        assert.doesNotMatch(text, /,\s*,|, and ,|all fabric garments and boots/i, context);
        if (name === 'gpt' || name === reference) {
          assert.match(text, shoes ? /ballet flats/i : /ankle socks/i, context);
          for (const other of pairs) {
            if (other !== pair) assert.ok(text.toLowerCase().includes(other.text.toLowerCase()), context);
          }
        }
      }
    }
  }
  assert.deepEqual(totals, { footwear: 24, legwear: 6 });
});

test('rear-quarter shots keep a covered chain or front-only card accessory in the stored outfit', () => {
  const fields = { topId: '棉質細肩背心', pantsId: '直筒牛仔褲', waistAccessoryId: '雙層銀鏈水晶腰鍊',
    outerwearId: '風衣', outerwearOpeningId: '敞開穿', outerwearStylingId: '正常穿著' };
  const covered = shoot(fields, 225);
  assert.equal(covered.prompt.selection.waistAccessoryId, covered.locks.waistAccessoryId);
  assert.match(covered.texts[reference], /two-layer silver waist chain/i);
  assert.doesNotMatch(covered.texts.gpt, /silver waist chain/i);
  assert.match(shoot({ ...fields, outerwearId: '全無' }, 225).texts.gpt, /two-layer silver waist chain/i);
  for (const [characterProfileId, blocked] of [['character-rika', /ring keychain/i], ['character-yuri', /belt buckle/i]]) {
    const card = { characterProfileId, characterCardWardrobeMode: 'selected-layers',
      characterCardWardrobeLayerIds: ['waistAccessory'] };
    const rear = shoot({}, 135, card);
    assert.deepEqual(rear.prompt.selection.characterCardWardrobeLayerIds, ['waistAccessory']);
    assert.match(rear.texts[reference], blocked);
    for (const [name, text] of Object.entries(rear.texts)) {
      if (name !== reference) assert.doesNotMatch(text, blocked, name);
    }
  }
});

test('a turned head can reveal a piercing without bringing the front of the shirt back', () => {
  const fields = { topId: '領帶襯衫', nosePiercingId: '鼻中隔細環', lipPiercingId: '右側下唇雙珠開口環' };
  const rear = shoot(fields, 180);
  const turn = shoot(fields, 180, { specifiedActionId: 'specified-standing-natural', gazeId: 'gaze-back' });
  for (const [key, text] of Object.entries(rear.texts)) {
    if (key !== reference) assert.doesNotMatch(text, /septum|lip ring|necktie|placket/i, key);
  }
  assert.match(turn.texts.gpt, /septum ring/i);
  assert.match(turn.texts.gpt, /lip ring/i);
  assert.doesNotMatch(turn.texts.gpt, /necktie|placket/i);
  assert.match(shoot(fields, 270).texts.gpt, /lip ring/i);
  assert.doesNotMatch(shoot(fields, 90).texts.gpt, /lip ring/i);
});

test('special looks keep their source-defined layers, alternatives and front-only decoration', () => {
  const cases = [
    ['白色字母短T條紋蕾絲裙靴造型', /block-letter chest graphic/i, /mini skirt or micro shorts/i],
    ['黑皮革騎士外套鉛筆裙套裝造型', /asymmetrical zipper|silver buckle/i, /black leather moto jacket.*black waist belt/i],
    ['紫橘籃球球衣球鞋造型', /varsity lettering|number graphic on the front/i, /basketball jersey/i],
    ['白色短袖背心格紋迷你裙白蕾絲襪造型', /chest buttons|bottom button/i, /short-sleeve shirt/i],
  ];
  for (const [specialOutfitId, hidden, visible] of cases) {
    const front = shoot({ specialOutfitId });
    const rear = shoot({ specialOutfitId }, 180);
    assert.match(front.texts.gpt, hidden);
    assert.match(rear.texts[reference], hidden);
    assert.match(rear.texts.gpt, visible);
    for (const [id, text] of Object.entries(rear.texts)) {
      if (id !== reference) assert.doesNotMatch(text, hidden, id);
    }
    if (specialOutfitId === cases[0][0]) assert.match(rear.texts.ai, /mini skirt or micro shorts/i);
  }
});

test('character default recipes and selected layers share visibility without changing the original card', () => {
  for (const [characterProfileId, layer, identity, hidden] of [
    ['character-rika', 'top', /baby tee/i, /chest graphic|front belt loop|ring keychain/i],
    ['character-yuri', 'top', /off-shoulder cropped/i, /front buttons|print across the chest|belt buckle/i],
    ['character-sakura', 'top', /pullover hoodie/i, /front kangaroo pocket|white drawstrings/i],
    ['character-sui', 'outerwear', /knit cardigan/i, /wooden buttons|deep V open front|pendant/i],
    ['character-48g', 'outerwear', /hooded jacket/i, /zip jacket|unbuttoned|zipper slightly/i],
    ['character-rin', 'top', /crisp white oversized shirt/i, /button-down|front crease|pendant/i],
    ['character-nana', 'top', /short-sleeve shirt/i, /button-up|necktie/i],
  ]) {
    for (const mode of ['selected-layers', 'full-default']) {
      const state = { characterProfileId, characterCardWardrobeMode: mode, characterCardWardrobeLayerIds: [layer] };
      const rear = shoot({}, 180, state);
      const front = shoot({}, 0, state);
      assert.match(front.texts.gpt, hidden, characterProfileId + mode);
      assert.match(rear.texts.gpt, identity, characterProfileId + mode);
      assert.match(rear.texts[reference], hidden, characterProfileId + mode);
      assert.equal(rear.texts[reference], front.texts[reference]);
      assert.deepEqual(rear.prompt.structured.Wardrobe, front.prompt.structured.Wardrobe);
      for (const [key, text] of Object.entries(rear.texts)) {
        if (key !== reference) assert.doesNotMatch(text, hidden, [characterProfileId, mode, key].join('/'));
      }
    }
  }
});
