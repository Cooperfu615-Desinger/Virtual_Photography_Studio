import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls, normalizeLocks } from './engine.js';

const EXPECTED_TOP_LABELS = [
  '全無',
  '襯衫',
  '長版襯衫',
  '領帶襯衫',
  '短袖上衣',
  '落肩 T 恤',
  '短版 T 恤',
  '棉質細肩背心',
  '絲質細肩帶上衣',
  '削肩針織上衣',
  '坦克背心',
  '高領針織上衣',
  '高領連身上衣',
  '長版寬鬆麻花針織毛衣',
  '短版針織背心',
  '短版蕾絲背心',
  '平口上衣',
  '一字領上衣',
  '絲綢緞面襯衫',
  '透膚刺繡襯衫',
  '網紗透視上衣',
  '短版吊帶背心',
  '短版帽T',
  '球衣 / 運動 jersey',
  '維多利亞高領蕾絲襯衫',
  '雪紡荷葉蝴蝶結襯衫',
  '素色緞面旗袍上衣',
  '精緻刺繡旗袍上衣',
  '和服式上衣',
  '浴衣式上衣',
  '比基尼上身',
  '蕾絲胸罩',
  '運動型內衣',
  '蕾絲睡衣上身',
  '波西米亞風上衣',
  '長袖上衣',
  '馬甲上衣',
  '掛脖上衣',
  '泡袖上衣',
  '針織背心',
  '帽T',
  '短袖水手服',
  '長袖水手服',
  'X形胸貼',
  '小三角細繩比基尼上身',
  '創可貼造型胸貼',
  '開釦短袖襯衫',
  '開釦長袖襯衫',
];

const controlOptions = (key) => getLockControls().find((control) => control.key === key).options;
const optionLabels = (key) => controlOptions(key).map((option) => option.zh);
const optionByLabel = (key, label) => {
  const option = controlOptions(key).find((item) => item.zh === label);
  assert.ok(option, `Missing option ${label} for ${key}`);
  return option;
};

test('top controls expose the simplified upper-body garment set', () => {
  assert.deepEqual(optionLabels('topId'), EXPECTED_TOP_LABELS);

  [
    '細肩帶上衣',
    '羅紋高領連身上衣',
    '鬆領帶襯衫',
    '長版落肩 T 恤',
    '削肩平口連身上衣',
    '荷葉袖絲綢襯衫',
    '柔垂透膚刺繡襯衫',
    '裝飾網紗上衣',
    '漢服式上衣',
    '改良漢服式上衣',
    '透膚蕾絲連身上衣',
    '細肩帶蕾絲胸罩',
    '蕾絲緊身睡衣',
    '蕾絲寬鬆睡衣',
    '無肩帶蕾絲胸罩',
  ].forEach((label) => {
    assert.ok(!optionLabels('topId').includes(label), `Merged top option should not remain: ${label}`);
  });
});

test('legacy top locks migrate into the simplified options', () => {
  const locks = createEmptyLocks();

  assert.equal(
    normalizeLocks({ ...locks, topId: 'wardrobe:上身-tops:細肩帶上衣:6' }).topId,
    optionByLabel('topId', '棉質細肩背心').id
  );
  assert.equal(
    normalizeLocks({ ...locks, topId: 'wardrobe:上身-tops:鬆領帶襯衫:13' }).topId,
    optionByLabel('topId', '領帶襯衫').id
  );
  assert.equal(
    normalizeLocks({ ...locks, topId: 'wardrobe:上身-tops:透膚蕾絲連身上衣:40' }).topId,
    optionByLabel('topId', '網紗透視上衣').id
  );
  assert.equal(
    normalizeLocks({ ...locks, topId: 'wardrobe:上身-tops:無肩帶蕾絲胸罩:47' }).topId,
    optionByLabel('topId', '蕾絲胸罩').id
  );
  assert.equal(
    normalizeLocks({ ...locks, topId: 'wardrobe:上身-tops:漢服式上衣:38' }).topId,
    optionByLabel('topId', '全無').id
  );
});

test('simplified top prompts remain compact and usable in generated wardrobe output', () => {
  const top = optionByLabel('topId', '蕾絲胸罩');
  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    topId: top.id,
  });

  assert.match(prompt.grokPrompt, /Wardrobe:\n[\s\S]*lace bra top/);
  assert.match(prompt.zImagePrompt, /lace bra top/);
  assert.ok(top.en.split(/\s+/).length <= 24);
});

function laceCamisoleAt(top, view) {
  const orbitId = optionByLabel('orbitId', view).id;
  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    angleId: optionByLabel('angleId', '平視高度鏡頭').id,
    orbitId,
    topId: top.id,
  }, [], { random: createSeededRandom('lace-camisole-view') });
  assert.equal(prompt.selection.orbitId, orbitId, view);
  assert.equal(prompt.selection.topId, top.id, view);
  return prompt;
}

test('cropped lace camisole matches the LENY-style lace cami construction', () => {
  const top = optionByLabel('topId', '短版蕾絲背心');
  const prompt = laceCamisoleAt(top, '正面 0 度');

  [
    /sheer floral lace/i,
    /slim adjustable straps/i,
    /triangle cup/i,
    /scalloped lace hem/i,
  ].forEach((pattern) => {
    assert.match(top.en, pattern);
    assert.match(prompt.grokPrompt, pattern);
    assert.match(prompt.zImagePrompt, pattern);
  });

  assert.ok(top.en.split(/\s+/).length <= 24);
});

test('camisole construction is intact in the reference and only the visible panel faces the camera', () => {
  const top = optionByLabel('topId', '短版蕾絲背心');
  const front = ['正面 0 度', '左前 45 度', '右前 315 度'];
  const sideAndRear = ['左側 90 度', '左後 135 度', '背面 180 度', '右後 225 度', '右側 270 度'];
  for (const view of [...front, ...sideAndRear]) {
    const prompt = laceCamisoleAt(top, view);
    const reference = prompt.extraPrompts.find(item => item.id === 'full-body-character').text;
    assert.match(reference, /triangle cup bust panel/i, view);
    for (const text of [prompt.grokPrompt, prompt.zImagePrompt, reference]) {
      assert.match(text, /sheer floral lace/i, view);
      assert.match(text, /slim adjustable straps/i, view);
      assert.match(text, /scalloped lace hem/i, view);
    }
    for (const text of [prompt.grokPrompt, prompt.zImagePrompt]) {
      if (front.includes(view)) assert.match(text, /triangle cup bust panel/i, view);
      else assert.doesNotMatch(text, /triangle cup/i, view);
    }
  }
});

test('regular hoodie stays distinct from the cropped hoodie and uses shared top styling controls', () => {
  const top = optionByLabel('topId', '帽T');
  const color = optionByLabel('topColorId', '黑色');
  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    framingId: optionByLabel('framingId', '全身鏡頭 (Full Body Shot)').id,
    topId: top.id,
    topColorId: color.id,
  });

  [
    /regular-length pullover hoodie/i,
    /drawstring hood/i,
    /ribbed cuffs and hem/i,
    /relaxed casual streetwear silhouette/i,
  ].forEach((pattern) => {
    assert.match(top.en, pattern);
    assert.match(prompt.grokPrompt, pattern);
    assert.match(prompt.zImagePrompt, pattern);
  });

  assert.match(prompt.grokPrompt, /black regular-length pullover hoodie/i);
  assert.match(prompt.zImagePrompt, /black regular-length pullover hoodie/i);
  assert.doesNotMatch(top.en, /cropped|cinched waist hem/i);
  assert.doesNotMatch(prompt.grokPrompt, /cropped hoodie|cinched waist hem/i);
  assert.doesNotMatch(prompt.zImagePrompt, /cropped hoodie|cinched waist hem/i);
  assert.ok(top.en.split(/\s+/).length <= 24);
});
