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
