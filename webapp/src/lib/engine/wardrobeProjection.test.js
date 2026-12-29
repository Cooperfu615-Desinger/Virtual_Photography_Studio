import assert from 'node:assert/strict';
import { test } from 'node:test';
import baseline from '../../../../Docs/projects/prompt-engine-v2/wardrobe-baseline.json' with { type: 'json' };
import { wardrobeExamples, wardrobeAngles, wardrobeLocks, renderWardrobe,
  summarizeWardrobe, wardrobeMatrix } from '../../../../scripts/wardrobe_visibility_matrix.mjs';
import { getNewMidjourneyParameterSettings } from './midjourneyParameterContract.js';
import { buildDllWritingSources, WRITING_VERSIONS } from '../promptWritingVersions.js';

const reference = 'full-body-character';
const blocked = {
  punk: /zipper|zipped|cartoon doodle|front print|centered on the chest/i,
  hoodie: /zip-up|zipper|fully zipped|front fully fastened/i,
  shirt: /placket/i,
  blazer: /partially buttoned|buttoned at the front/i,
  denim: /open at the front|buckle/i,
  belt: /off-center buckle/i,
  print: /punk graffiti|chest graphic|front print/i,
};
const visible = {
  punk: /punk leather jacket with metal studs/i, hoodie: /sport hoodie in performance knit/i,
  shirt: /shirt, crisp cotton poplin, balanced collar line/i, blazer: /blazer in suiting fabric/i,
  denim: /washed denim jacket/i, belt: /studded leather waist belt worn loosely around hips with metal studs/i,
  print: /short-sleeve top/i, jeans: /classic five-pocket construction/i,
};

function render(fields, degrees, overrides = {}) {
  const locks = wardrobeLocks({ ...fields, orbitId: wardrobeAngles[degrees / 45] },
    { ...getNewMidjourneyParameterSettings(), ...overrides });
  const result = renderWardrobe(locks, 'v2-wardrobe-surfaces', { writingVersions: true });
  const texts = {};
  for (const row of buildDllWritingSources(result.prompt, {})) {
    texts[row.id] = row.value;
    for (const [v] of WRITING_VERSIONS[row.id]?.slice(1) ?? []) texts[row.id + '/' + v] = row.writingTexts[v];
  }
  assert.equal(Object.keys(texts).length, 13);
  return { ...result, texts, locks };
}

test('phase zero selections, random draws, frontal output and complete references remain byte-identical', () => {
  const after = summarizeWardrobe(wardrobeMatrix());
  for (const field of ['shots', 'outputs', 'selections', 'randomDraws', 'front', 'reference']) {
    assert.equal(after[field], baseline[field], field);
  }
  assert.notEqual(after.all, baseline.all);
});

test('profile and rear shots keep clothing but omit front surfaces in every shooting text', () => {
  for (const [name, fields] of Object.entries(wardrobeExamples)) {
    for (const angle of [90, 135, 180, 225, 270]) {
      const { texts, prompt, locks } = render(fields, angle);
      for (const [key, value] of Object.entries(texts)) {
        const label = [name, angle, key].join('/');
        assert.ok(value.trim(), label);
        assert.doesNotMatch(value, /garmentStructure|whenHidden|hiddenFastener|,\s*,/i, label);
        if (key === reference || !blocked[name]) continue;
        assert.doesNotMatch(value, blocked[name], label);
      }
      assert.match(texts.gpt, visible[name], name);
      if (blocked[name]) assert.match(texts[reference], blocked[name], name);
      for (const key of Object.keys(fields)) assert.equal(prompt.selection[key], locks[key]);
    }
  }
});

test('a rear turn keeps camera, outfit fit and color without moving hardware to the back', () => {
  const fields = { ...wardrobeExamples.punk, outerwearColorId: '黑色', topColorId: '白色',
    outerwearPatternId: '胸前龐克塗鴉印花', waistAccessoryId: '寬版皮革腰帶' };
  const { texts, prompt } = render(fields, 180, { specifiedActionId: 'specified-standing-natural', gazeId: 'gaze-back' });
  assert.match(texts.gpt, /head turned back toward the camera/i);
  assert.match(texts.gpt, /black fitted punk leather jacket with metal studs/i);
  assert.match(texts.gpt, /wide leather waist belt/i);
  assert.doesNotMatch(texts.gpt, /zipper|punk graffiti|cartoon doodle|buckle/i);
  const sources = prompt.structured.Wardrobe.map(item => item.en).join(' ');
  assert.match(sources, /prominent zipper hardware/i);
  assert.match(sources, /cartoon doodle/i);
  assert.match(sources, /punk graffiti/i);
  assert.match(sources, /off-center buckle/i);
  for (const front of [0, 45, 315]) {
    const result = render(fields, front);
    assert.match(result.outputs.gpt, /prominent zipper hardware/i);
    assert.match(result.outputs.gpt, /zipped halfway up/i);
    assert.match(result.outputs.gpt, /off-center buckle/i);
    assert.match(result.outputs.gpt, /punk graffiti/i);
  }
});

test('closure remains effective, including transparent coats and chest derivatives', () => {
  const fields = { ...wardrobeExamples.hoodie, topId: '襯衫' };
  for (const angle of [135, 180, 225]) {
    const closed = render(fields, angle);
    const sheer = render({ ...fields, outerwearId: '薄紗輕薄披衣外套' }, angle);
    for (const key of ['gpt', 'nano-banana-2.1', 'chest-up-portrait', 'grok-imagine']) {
      assert.doesNotMatch(closed.texts[key], /placket|crisp cotton poplin|front zipper|zip-up/i);
      assert.match(closed.texts[key], /hoodie/i);
      assert.match(sheer.texts[key], /through the closed translucent fabric/i);
      assert.match(sheer.texts[key], /crisp cotton poplin/i);
      assert.doesNotMatch(sheer.texts[key], /placket|front (?:fully|zipper|buttons)/i);
    }
  }
});

test('reprojection is deterministic and full-body reference, stored wardrobe and front view do not inherit it', () => {
  const first = render(wardrobeExamples.punk, 0);
  const rear = render(wardrobeExamples.punk, 180);
  const last = render(wardrobeExamples.punk, 0);
  assert.deepEqual(first.texts, last.texts);
  assert.equal(first.texts[reference], rear.texts[reference]);
  assert.deepEqual(first.prompt.structured.Wardrobe, rear.prompt.structured.Wardrobe);
  assert.deepEqual(first.draws, rear.draws);
  assert.doesNotMatch(JSON.stringify(rear.prompt.structured), /hiddenFastener|garmentStructure|projectedItemName/);
});

test('the three belts, shoulder styling and hoodie over a coordinated outfit cover all eight views', () => {
  const belts = [
    ['細版皮革腰帶', 'slim', 'with a simple off-center buckle'],
    ['寬版皮革腰帶', 'wide', 'with a structured off-center buckle'],
    ['鉚釘皮革腰帶', 'studded', 'with metal studs and compact off-center buckle'],
  ];
  for (const angle of [0, 45, 90, 135, 180, 225, 270, 315]) {
    const front = [0, 45, 315].includes(angle);
    for (const [waistAccessoryId, shape, hardware] of belts) {
      const { texts } = render({ waistAccessoryId }, angle);
      for (const key of ['gpt', 'grok', 'chest-up-portrait', 'nano-banana-2.1', 'grok-imagine', reference]) {
        assert.ok(texts[key].includes(shape + ' leather waist belt worn loosely around hips'), key);
        assert.equal(texts[key].includes(hardware), front || key === reference, key);
        if (shape === 'studded') assert.match(texts[key], /with metal studs/);
      }
    }
    const denim = render({ ...wardrobeExamples.denim, outerwearStylingId: '單肩露出',
      outerwearFitId: '短版 Oversize', outerwearPatternId: '粗橫條紋' }, angle);
    const layers = render({ topId: '全無', pantsId: '全無', outfitPresetId: '套裝：春日巴黎亞麻長褲',
      outfitPresetPrimaryColorId: '粉紅色', outerwearId: '連帽外套', outerwearColorId: '白色',
      outerwearOpeningId: '正常', outerwearStylingId: '正常穿著' }, angle);
    for (const key of ['gpt', 'grok']) {
      assert.match(denim.texts[key], /underbust-cropped oversized washed denim jacket.*horizontal stripes.*slipped down over one upper arm/i);
      assert.equal(denim.texts[key].includes('worn open at the front'), front);
      assert.match(layers.texts[key], key === 'gpt'
        ? /white sport (?:zip-up )?hoodie.*both shoulders\. Pink Parisian linen trouser outfit/
        : /white sport (?:zip-up )?hoodie.*layered over pink Parisian linen trouser outfit/i);
      assert.equal(layers.texts[key].includes('zip-up hoodie'), front);
    }
  }
});

const winterLook = {
  outerwearId: '毛呢大衣', outerwearOpeningId: '敞開穿', topPatternId: '滿版卡通塗鴉印花',
  outerwearPatternId: '滿版龐克塗鴉印花', waistAccessoryId: '雙層銀鏈愛心腰鍊',
};

test('an opaque long coat covers inner graphics and hip jewelry by wearer and camera surface', () => {
  for (const angle of [0, 45, 90, 135, 180, 225, 270, 315]) {
    const { texts, prompt, locks } = render(winterLook, angle);
    const covered = ![0, 45, 315].includes(angle);
    for (const [key, text] of Object.entries(texts)) {
      assert.match(text, /wool coat/i);
      if (covered && key !== reference) {
        assert.doesNotMatch(text, /cartoon doodle|silver waist chain|heart charm|round bead/i, key);
      }
    }
    for (const key of ['gpt', 'grok', 'nano-banana-2.1', 'chest-up-portrait', 'grok-imagine', reference]) {
      const value = texts[key];
      assert.match(value, /all-over punk graffiti print/i);
      assert.match(value, /short-sleeve top/i);
      assert.equal(/cartoon doodle/i.test(value), !covered || key === reference, key);
      assert.equal(/small centered heart charm/i.test(value), !covered || key === reference, key);
    }
    assert.ok(prompt.structured.Wardrobe.some(w => w.en.includes('centered heart charm')));
    for (const key of Object.keys(winterLook)) assert.equal(prompt.selection[key], locks[key]);
  }
});

test('closure, material, exposed shoulders, hem length and over-clothing styling determine coverage', () => {
  const closed = { ...winterLook, outerwearOpeningId: '全扣上／全拉上' };
  for (const angle of [0, 180]) {
    const { texts } = render(closed, angle);
    for (const [key, text] of Object.entries(texts)) {
      if (key !== reference) assert.doesNotMatch(text, /silver waist chain|cartoon doodle|short-sleeve top/i);
    }
    assert.match(texts[reference], /silver waist chain/i);
    const lace = render({ ...closed, outerwearId: '蕾絲罩衫' }, angle);
    assert.match(lace.texts.gpt, /through the closed translucent fabric/i);
    assert.match(lace.texts.gpt, /cartoon doodle/i);
    assert.match(lace.texts.gpt, /silver waist chain/i);
    const short = render({ ...closed, outerwearFitId: '短版合身' }, angle);
    assert.match(short.texts.gpt, /underbust-cropped fitted wool coat/i);
    assert.match(short.texts.gpt, /silver waist chain/i);
  }
  for (const outerwearStylingId of ['單肩露出', '雙肩露出', '披在單肩（不穿袖）']) {
    const { texts } = render({ ...winterLook, outerwearStylingId }, 180);
    assert.match(texts.gpt, /cartoon doodle/i);
    assert.match(texts.gpt, /silver waist chain/i);
    assert.doesNotMatch(texts.gpt, /small centered heart charm/i);
  }
  const partial = render({ ...winterLook, outerwearFitId: '長版合身', outerwearStylingId: '衣襬遮住部分下身' }, 180);
  assert.match(partial.texts.gpt, /partially concealing/i);
  assert.match(partial.texts.gpt, /silver waist chain/i);
  const over = render({ ...closed, waistAccessoryId: '馬甲束腰' }, 180);
  assert.match(over.texts.gpt, /waist cincher, structured boning, worn over clothing/i);
  assert.doesNotMatch(over.texts.gpt, /front lace-up|silver buckle/i);
});

test('centered jewelry and all remaining chest graphics stay on the wearer’s front', () => {
  for (const [waistAccessoryId, hidden] of [
    ['肚臍環', /navel piercing|belly button/i],
    ['愛心垂墜銀腰鍊', /heart-charm|open heart motifs|heart pendant/i],
    ['雙層銀鏈愛心腰鍊', /centered heart charm/i],
  ]) {
    const fields = { waistAccessoryId, topPatternId: '胸前黑白龐克標語塗鴉',
      outerwearId: '西裝外套', outerwearPatternId: '胸前復古標語印花', outerwearOpeningId: '敞開穿' };
    const { texts } = render(fields, 180);
    for (const [key, value] of Object.entries(texts)) {
      if (key === reference) continue;
      assert.doesNotMatch(value, hidden, key);
      assert.doesNotMatch(value, /slogan|chest graphic/i, key);
    }
    if (waistAccessoryId !== '肚臍環') assert.match(texts.gpt, /silver waist chain/i);
    const front = render(fields, 0).texts.gpt;
    for (const value of [front, texts[reference]]) {
      assert.match(value, hidden);
      assert.match(value, /punk slogan chest graphic/i);
      assert.match(value, /vintage slogan graphic/i);
    }
  }
});

test('duo projections retain the other wearer’s prints and belt on either side', () => {
  for (const [coat, open] of [['A', 'B'], ['B', 'A']]) {
    const fields = {
      orbitId: '背面 180 度', topAId: '短袖上衣', topBId: '襯衫', pantsAId: '直筒牛仔褲', pantsBId: '直筒牛仔褲',
      ['outerwear' + coat + 'Id']: '毛呢大衣', ['outerwear' + coat + 'OpeningId']: '敞開穿',
      ['top' + coat + 'PatternId']: '滿版卡通塗鴉印花', ['outerwear' + coat + 'PatternId']: '滿版龐克塗鴉印花',
      ['waistAccessory' + coat + 'Id']: '雙層銀鏈愛心腰鍊', ['waistAccessory' + open + 'Id']: '寬版皮革腰帶',
      ['top' + open + 'PatternId']: '粗橫條紋', ['bottom' + open + 'PatternId']: '細直條紋',
    };
    const locks = wardrobeLocks(fields, { subjectCount: '2' });
    const { prompt, outputs } = renderWardrobe(locks, 'v2-wardrobe-surfaces');
    for (const key of Object.keys(fields)) assert.equal(prompt.selection[key], locks[key], key);
    for (const [key, text] of Object.entries(outputs)) {
      assert.doesNotMatch(text, /cartoon doodle|silver waist chain|off-center buckle|placket/i);
      assert.match(text, coat === 'A' ? /wool coat[\s\S]*wide leather waist belt/i
        : /wide leather waist belt[\s\S]*wool coat/i);
      if (key === 'ai') continue;
      assert.match(text, /all-over punk graffiti print/i);
      assert.match(text, /bold horizontal stripe pattern/i);
      assert.match(text, /vertical stripe pattern running through the lower garment/i);
    }
  }
});
