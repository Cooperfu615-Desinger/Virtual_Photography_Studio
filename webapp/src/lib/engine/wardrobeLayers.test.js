import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLockControls } from '../engine.js';
import database from '../../data/database.json' with { type: 'json' };
import { createGarmentIndex } from './garmentStructure.js';
import { resolveRearLayer } from './wardrobeLayers.js';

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
