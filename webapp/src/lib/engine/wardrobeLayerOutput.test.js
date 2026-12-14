import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wardrobeAngles, wardrobeLocks, renderWardrobe } from '../../../../scripts/wardrobe_visibility_matrix.mjs';

const outfit = { framingId: '牛仔中景 (Cowboy Shot)', orbitId: wardrobeAngles[4], outerwearId: '龐克風皮衣',
  outerwearFitId: '合身', topId: '坦克背心', topColorId: '淺灰色' };
function render(fields) {
  const locks = wardrobeLocks({ ...outfit, ...fields });
  const { prompt, outputs, draws } = renderWardrobe(locks, 'wardrobe-v21');
  for (const key of ['topId', 'outerwearId', 'topColorId', 'orbitId']) assert.equal(prompt.selection[key], locks[key]);
  assert.equal(Object.keys(outputs).length, 7);
  assert.equal(draws.length, 1);
  return outputs;
}

test('rear coverage is independent of framing and keeps the neutral reference intact', () => {
  for (const framingId of ['全身鏡頭 (Full Body Shot)', '中景鏡頭 (Medium Shot)', outfit.framingId]) {
    const rear = render({ framingId });
    const front = render({ framingId, orbitId: wardrobeAngles[0] });
    assert.equal(rear['full-body-character'], front['full-body-character']);
    assert.match(rear['full-body-character'], /light grey tank top/i);
    for (const [id, text] of Object.entries(rear)) {
      if (id === 'full-body-character') continue;
      assert.match(text, /punk leather jacket/i, id);
      assert.doesNotMatch(text, /tank top|sleeveless casual|prominent zipper|light grey/i, id);
    }
  }
});

test('only a direct rear view hides the standard tank, and lowered shoulders reveal it', () => {
  for (const orbitId of wardrobeAngles) {
    assert.equal(/tank top/i.test(render({ orbitId }).gpt), orbitId !== wardrobeAngles[4]);
  }
  for (const [outerwearStylingId, shape] of [['單肩露出', /diagonally/], ['雙肩露出', /both upper arms/]]) {
    const outputs = render({ outerwearStylingId });
    for (const id of ['gpt', 'grok', 'nano-banana-2.1', 'chest-up-portrait', 'grok-imagine']) {
      assert.match(outputs[id], shape, id);
      assert.match(outputs[id], /layered over light grey tank top with wide shoulder bands/i, id);
    }
  }
});

test('duo rear view keeps the lowered layer with its wearer', () => {
  const locks = wardrobeLocks({ orbitId: wardrobeAngles[4], outerwearAId: '龐克風皮衣', topAId: '坦克背心',
    outerwearBId: '丹寧外套', outerwearBStylingId: '雙肩露出', topBId: '短袖上衣' }, { subjectCount: '2' });
  const { outputs } = renderWardrobe(locks, 'wardrobe-v21');
  assert.equal(Object.keys(outputs).length, 5);
  const [a, b] = outputs.gpt.split('Woman 2:');
  assert.match(a, /long-sleeved punk leather jacket/);
  assert.doesNotMatch(a, /short-sleeve top|tank top|upper arms/);
  assert.match(b, /short-sleeve top.*denim jacket.*both upper arms/);
  for (const text of Object.values(outputs)) assert.doesNotMatch(text, /tank top/i);
});

test('a visible collar keeps its material, a hem keeps color, and a short jacket exposes the lower layer', () => {
  const shirt = render({ topId: '襯衫' }).gpt;
  assert.match(shirt, /light grey shirt, crisp cotton poplin, balanced collar line, only the shirt collar/i);
  assert.doesNotMatch(shirt, /placket|cuffs/);
  const hem = render({ topStylingId: '衣襬遮住部分下身' }).gpt;
  assert.match(hem, /light grey narrow band of fabric below the outer hem/i);
  assert.doesNotMatch(hem, /tank top/i);
  assert.match(render({ outerwearFitId: '短版合身' }).gpt, /underbust-cropped.*tank top.*visible below the cropped outer layer/i);
});

test('rear-quarter denim keeps the existing shoulder wording in both detailed formats', () => {
  for (const orbitId of wardrobeAngles.slice(3, 6)) {
    const outputs = render({ orbitId, topId: '襯衫', outerwearId: '丹寧外套', outerwearStylingId: '雙肩露出',
      outerwearOpeningId: '敞開穿', framingId: '全身鏡頭 (Full Body Shot)' });
    for (const text of [outputs.gpt, outputs.grok]) {
      assert.match(text, /slid down off both shoulders and hanging around both upper arms, both arms still in the sleeves/);
      assert.match(text, /continuous back panel/);
    }
  }
});

test('strap width alone does not establish a hidden neckline', () => {
  const outputs = render({ outerwearId: '賽博反光科技風衣', outerwearFitId: '長版合身', topId: '蕾絲胸罩' });
  for (const key of ['gpt', 'grok']) assert.match(outputs[key], /layered over light grey lace bra top/i);
});
