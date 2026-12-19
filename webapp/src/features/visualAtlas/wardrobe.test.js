import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { getLockControls } from '../../lib/engine.js';
import { selectSource } from './catalog.js';

const controls = getLockControls();
const index = JSON.parse(readFileSync(new URL('../../../public/visual-atlas/v2.0.0/index.json',import.meta.url)));
function source(kind,suffix='',value='') {
  const control = controls.find(c => c.key===kind+suffix+'Id');
  return selectSource({control,value},assert.fail);
}

test('Web complete looks use the original 173 images, keeping text-only presets and restore IDs', () => {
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
