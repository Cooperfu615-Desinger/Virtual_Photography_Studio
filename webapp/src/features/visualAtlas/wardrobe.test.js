import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { getLockControls } from '../../lib/engine.js';
import looks from './lookImages.json' with {type:'json'};
import { imagePlan, lookRoot } from './imageSources.js';
import { selectSource } from './catalog.js';

const controls = getLockControls();
const index = JSON.parse(readFileSync(new URL('../../../public/visual-atlas/v2.0.0/index.json',import.meta.url)));
function source(kind,suffix='',value='') {
  const control = controls.find(c => c.key===kind+suffix+'Id');
  return selectSource({control,value},assert.fail);
}

test('174 portrait looks share all tiers across roles and keep legacy artwork as fallback', () => {
  for (const role of ['', 'A', 'B']) {
    const items = ['specialOutfit','outfitPreset','dress'].flatMap(kind => source(kind,role).items);
    assert.equal(items.length,187);
    const pictured = items.filter(o => looks[o.id]);
    // 0102 批的 13 款特殊穿搭暫缺示意圖與參考照。
    const missing = items.filter(o => !looks[o.id]);
    assert.equal(missing.length,13);
    assert.ok(missing.every(o => !o.image && o.id.startsWith('wardrobe:特殊穿搭-special-outfits:')));
    assert.deepEqual(new Set(pictured.map(o => o.id)),new Set(Object.keys(looks)));
    for (const item of pictured) {
      const {thumb,preview,hd} = looks[item.id];
      const small = [lookRoot+thumb, ...(item.image ? [item.image] : [])];
      assert.deepEqual(imagePlan(item,null,null,'thumb'),{small,upgrades:[]});
      assert.deepEqual(imagePlan(item,null,null,'hd'),{small,upgrades:[lookRoot+hd,lookRoot+preview]});
    }
  }
});

test('Web complete looks keep 173 legacy references and restore IDs', () => {
  for (const role of ['','A','B']) {
    const photos = new Set();
    for (const [kind,count] of [['dress',24],['outfitPreset',59],['specialOutfit',90]]) {
      const row = source(kind,role);
      assert.equal(row.random,'random');
      assert.equal(row.items.filter(o => o.image).length,count);
      for (const {image} of row.items) if (image) {
        assert.ok(existsSync(new URL('../../../public/'+image,import.meta.url)));
        photos.add(image);
      }
    }
    assert.equal(photos.size,173);
    const dress = source('dress',role).items[0];
    const preset = source('outfitPreset',role,dress.id);
    assert.ok(!preset.items.some(o => o.id===dress.id));
    if (role==='') assert.equal(preset.legacy.id,dress.id);
  }
});
test('separate tops, skirts and trousers retain official ID order and per-role none', () => {
  for (const [kind,count] of [['top',47],['skirt',31],['pants',33]]) {
    for (const role of ['','A','B']) {
      const row=source(kind,role);
      assert.ok(row.none);
      assert.equal(row.items.length,count);
      assert.deepEqual(row.items.map(o => index[o.id].id),source(kind).items.map(o => o.id));
    }
  }
});

test('layers and accessory galleries honor retirement, legacy display, and barefoot as a real choice', () => {
  for (const [kind,count] of Object.entries({outerwear:18,legwear:11,shoes:35,headAccessory:13,
    headphones:3,faceCovering:2,eyewear:11,nosePiercing:4,lipPiercing:4})) {
    for (const role of kind.endsWith('Piercing') ? [''] : ['','A','B']) {
      const row=source(kind,role);
      assert.equal(row.items.length,count);
      for (const o of row.items) {
        if (o.zh==='赤腳') assert.notEqual(o.id,row.none);
        else assert.equal(index[o.id].id,o.id);
      }
    }
  }
  const retired = controls.find(c=>c.key==='outerwearId').options.filter(o=>o.meta?.outerwear?.retired);
  assert.equal(retired.length,4);
  for (const old of retired) {
    const row=source('outerwear','',old.id);
    assert.equal(row.legacy.id,old.id);
    assert.ok(!row.items.some(o=>o.id===old.id));
  }
});
