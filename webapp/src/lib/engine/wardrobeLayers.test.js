import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLockControls } from '../engine.js';
import database from '../../data/database.json' with { type: 'json' };
import { createGarmentIndex } from './garmentStructure.js';
import { resolveRearLayer, rearLayerProjection } from './wardrobeLayers.js';

const controls = getLockControls();
const item = (key, zh) => {
  const row = controls.find(c => c.key === key + 'Id').options.find(o => o.zh === zh);
  assert.ok(row, key + zh);
  return row;
};
const index = createGarmentIndex(Object.values(database.Wardrobe).flat());
const defaults = { outerwear: item('outerwear', '龐克風皮衣'), top: item('top', '坦克背心') };
function layer(values = {}, aspect = 'rear') {
  return resolveRearLayer({ ...defaults, ...values }, '', { torso: { aspect } }, index);
}

test('only reviewed rear coverage hides a standard tank', () => {
  assert.equal(layer().visibility, 'hidden');
  for (const aspect of ['front', 'front-quarter', 'profile', 'unknown']) assert.equal(layer({}, aspect), null);
  assert.equal(layer({}, 'rear-quarter').visibility, 'partial');
  for (const outerwear of ['薄紗輕薄披衣外套', '蕾絲罩衫']) assert.equal(layer({ outerwear: item('outerwear', outerwear) }), null);
  for (const key of ['top', 'outerwear']) assert.equal(layer({ [key]: { ...defaults[key], en: 'custom' } }), null);
  assert.equal(layer({ top: item('top', '高領針織上衣') }), null);
  assert.equal(layer({ outerwearOpening: item('outerwearOpening', '全扣上／全拉上') }), null);
});

test('length, hem, sleeve and shoulder evidence are independent', () => {
  assert.equal(layer({ topStyling: { id: 'wardrobe:上身穿法-top-styling:hem-overlap', en: 'overlap' } }).visibility, 'hem');
  assert.equal(layer({ topStyling: { id: 'wardrobe:上身穿法-top-styling:half-tucked' } }).visibility, 'partial');
  assert.equal(layer({ outerwearFit: item('outerwearFit', '短版合身') }).visibility, 'lower');
  assert.equal(layer({ top: item('top', '襯衫') }).visibility, 'collar');
  assert.equal(layer({ top: item('top', '長袖上衣') }).visibility, 'partial');
  for (const [style, visibility] of [['單肩露出', 'single'], ['雙肩露出', 'double']]) {
    assert.equal(layer({ outerwearStyling: item('outerwearStyling', style) }).visibility, visibility);
  }
  for (const style of ['披在單肩（不穿袖）', '披在雙肩（不穿袖）', '袖口捲至前臂']) {
    assert.equal(layer({ outerwearStyling: item('outerwearStyling', style) }), null);
  }
});

test('a second wearer cannot inherit the first wearer’s jacket or fit', () => {
  const slots = { ...defaults, topB: item('top', '短袖上衣') };
  const view = { torso: { aspect: 'rear' } };
  assert.equal(resolveRearLayer(slots, 'B', view, index), null);
  slots.outerwearB = { ...defaults.outerwear, id: defaults.outerwear.id + ':b' };
  slots.outerwearBStyling = item('outerwearStyling', '單肩露出');
  assert.equal(resolveRearLayer(slots, 'B', view, index).profile, 'short-sleeves');
  assert.equal(resolveRearLayer(slots, '', view, index).visibility, 'hidden');
});

test('rear descriptions preserve garment identity and separate shoulder geometry from straps', () => {
  for (const [top, detail] of [['坦克背心', 'wide shoulder bands'], ['棉質細肩背心', 'slim shoulder straps'],
    ['短袖上衣', 'short sleeves'], ['平口上衣', 'straight upper edge']]) {
    for (const style of ['單肩露出', '雙肩露出']) {
      const slots = { ...defaults, top: item('top', top), outerwearStyling: item('outerwearStyling', style) };
      const before = structuredClone(slots);
      const changes = rearLayerProjection(slots, { torso: { aspect: 'rear' } }, index);
      const coat = changes.get(slots.outerwear)(slots.outerwear);
      const inner = changes.get(slots.top)(slots.top);
      assert.ok(inner.en.includes(detail));
      assert.match(coat.meta.rearStyling, /both arms.*sleeves/);
      assert.match(coat.meta.rearStyling, style === '單肩露出' ? /diagonally/ : /both upper arms/);
      assert.match(coat.meta.rearStyling, /continuous back panel/);
      if (top === '平口上衣') assert.doesNotMatch(inner.en, /halter/);
      assert.deepEqual(slots, before);
    }
  }
});

test('hidden modifiers stay with their own layer and fragment names carry no full inner identity', () => {
  const slots = { ...defaults, topFit: { id: 'tight' }, topPattern: { id: 'pattern' } };
  const project = () => rearLayerProjection(slots, { torso: { aspect: 'rear' } }, index);
  const hidden = project();
  for (const row of [slots.top, slots.topFit, slots.topPattern]) assert.equal(hidden.get(row)(row), null);
  slots.top = item('top', '襯衫');
  const collar = project().get(slots.top)(slots.top);
  assert.match(collar.en, /collar/);
  assert.doesNotMatch(collar.en, /cuffs|placket/);
  assert.equal(collar.meta.projectedItemName, 'shirt collar');
  slots.top = { ...slots.top, meta: { underlayer: {} } };
  assert.equal(project().size, 0);
});
