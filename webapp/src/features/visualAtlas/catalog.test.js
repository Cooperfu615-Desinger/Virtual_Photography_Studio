import { imagePlan } from './imageSources.js';
import { bottomPicker, garmentDetails, visibleWardrobeKeys } from './wardrobe.js';
import { getWardrobeEditorGroups } from '../page1/wardrobeEditor.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getLockControls } from '../../lib/engine.js';
import { locationPreview, locationSource, assetKey, levels, matches, performanceSources, selectSource, variants, worldSource } from './catalog.js';

const index = JSON.parse(readFileSync(new URL('../../../public/visual-atlas/v2.0.0/index.json', import.meta.url)));
const hair = JSON.parse(readFileSync(new URL('../page1/hairAtlas.json', import.meta.url)));
const controls = getLockControls();

test('each gallery resolves official IDs and all variants, independent of ordering', () => {
  for (const role of ['single','A','B']) {
    const {expression,gaze} = performanceSources({},role,controls,{},assert.fail);
    const sources = [expression,gaze,worldSource(),...['top','hairstyle'].map(key =>
      selectSource({control:controls.find(c => c.key===key+(role==='single'?'':role)+'Id')},assert.fail))];
    assert.deepEqual(sources.map(s => s.items.length),[44,48,54,47,31]);
    for (const {kind,items} of sources) for (const item of items) {
      for (const v of Object.keys(variants[kind] || {'':''})) assert.ok(index[assetKey(item.id,v)] || hair[item.id],item.id);
    }
  }
});
test('fallback and category/alias search', () => {
  assert.deepEqual(levels({hd:'h',preview:'p',thumb:'t',old:'o'},'hd'),
    ['visual-atlas/v2.0.0/h','visual-atlas/v2.0.0/p','visual-atlas/v2.0.0/t','o']);
  assert.deepEqual(levels(undefined,'thumb'),[]);
  assert.ok(matches({legacyIds:['Alias']},'','alias'));
  assert.ok(!matches({group:'自然'},'笑容','B01','B01'));
});
test('mood preserves gaze direction, expression intensity stays scoped to the role', () => {
  let locks = {performance:{version:2,A:{gaze:{id:'look-camera'}}}};
  const sources = () => performanceSources(locks,'A',controls,{},fn => { locks=fn(locks); });
  const {expression,gaze} = sources();
  assert.equal(expression.random,undefined);
  expression.apply(expression.items[1].id,'pronounced');
  gaze.apply('gaze-mood-001');
  assert.equal(locks.performance.A.gaze.id,'look-camera');
  assert.equal(sources().gaze.value,'gaze-mood-001');
  assert.equal(sources().expression.variant,'pronounced');
  assert.equal(locks.performance.B,undefined);
  sources().gaze.apply('');
  assert.equal(sources().gaze.value,'');
});

test('hair fields share the same official options for each person, styling has no none', () => {
  for (const suffix of ['', 'A', 'B']) {
    for (const [kind,count] of [['hairColor',13],['hairStylingState',4]]) {
      const control = controls.find(c => c.key === kind+suffix+'Id');
      const source = selectSource({control},assert.fail);
      assert.equal(source.kind,kind);
      assert.equal(source.items.length,count);
      assert.equal(source.none===undefined,kind==='hairStylingState');
      for (const item of source.items) assert.equal(index[item.id].id,item.id);
    }
  }
});

test('scene galleries respect prepared controls and dispatch original IDs only', () => {
  for (const [kind,count] of Object.entries({location:161,fixedCompositionSet:14,lighting:36,lightDirection:31})) {
    const control = controls.find(c => c.key === kind+'Id');
    let value;
    const source = kind === 'location' ? locationSource(control,'',false,id => {value=id;})
      : selectSource({control},(_,id) => {value=id;});
    assert.equal(source.kind,kind);
    assert.equal(source.items.length,count);
    assert.ok(source.items.every(o => index[o.id]));
    source.apply(source.items[0].id);
    assert.equal(value,source.items[0].id);
    source.apply(source.none);
    assert.equal(value,control.options.find(o => o.zh==='全無').id);
  }
});

test('photography galleries use the prepared optics and film pools without variants', () => {
  for (const [kind,count] of Object.entries({lens:12,aperture:5,shutter:6,opticalEffect:19,film:25})) {
    const control = controls.find(c => c.key === kind+'Id');
    const source = selectSource({control},assert.fail);
    assert.equal(source.kind,kind);
    assert.equal(source.items.length,count);
    assert.equal(variants[kind],undefined);
    assert.ok(source.items.every(o => index[o.id]));
    assert.equal(selectSource({control:{...control,options:source.items.slice(0,1)}},assert.fail).items.length,1);
  }
});

test('PAGE3 previews have no setter, random draw or import action', () => {
  const profile = Object.freeze({sceneMode:'cityscape',worldLocation:'none',specialLocation:''});
  for (const mode of ['world','special']) {
    const source = locationPreview(mode,profile);
    assert.equal(source.items.length,mode==='world' ? 54 : 27);
    assert.equal(source.apply,undefined);
    assert.equal(source.variant,mode==='world' ? 'cityscape' : undefined);
    for (const item of source.items) {
      for (const v of mode==='world' ? Object.keys(variants.world) : ['']) {
        const image = item.sourceLocationId || item.id;
        assert.equal(index[assetKey(image,v)].id,image);
      }
    }
  }
});

test('wearable details follow each role without hiding piercings or changing stored values', () => {
  for (const role of ['', 'A', 'B']) {
    const groups = ['layers','accessories'].flatMap(panel => getWardrobeEditorGroups(panel,role));
    for (const group of groups.filter(g => g.id !== 'jewelry')) {
      const [key] = group.keys;
      const options = controls.find(c => c.key === key).options;
      const independent = !role && group.id === 'face' ? ['nosePiercingId','lipPiercingId'] : [];
      const concrete = options.find(o => o.id && !['全無','隨機','赤腳'].includes(o.zh));
      for (const id of ['', 'random', ...options.filter(o => ['全無','赤腳'].includes(o.zh)).map(o => o.id)]) {
        const locks = Object.freeze({[key]:id, [group.keys[1]]:'saved'});
        assert.deepEqual(visibleWardrobeKeys(group,locks,controls,''),[key,...independent]);
      }
      assert.deepEqual(visibleWardrobeKeys(group,{[key]:concrete.id},controls,''),group.keys);
    }
  }
});

test('separate garment disclosures follow both selectors, role, restored locks and palette ownership', () => {
  for (const role of ['','A','B']) {
    for (const group of getWardrobeEditorGroups('garments',role).filter(g => g.id !== 'palette')) {
      const fields = group.keys.map(key => controls.find(c => c.key === key));
      const model = (locks,paired=false,managed=false) =>
        garmentDetails(group,fields,Object.freeze(locks),role,paired,managed);
      const {primary,secondary} = model({});
      assert.equal(primary.length,group.id === 'top' ? 1 : 2);
      assert.equal(secondary.length,4);
      const empty = Object.fromEntries(primary.map(c => [c.key,c.options.find(o => o.zh === '全無').id]));
      assert.equal(model(empty).mode,'hidden');
      for (const item of primary) {
        const locks = {...empty,[item.key]:'',[secondary[0].key]:'fitted',[secondary[2].key]:'black'};
        assert.equal(model(locks).mode,'optional');
        assert.equal(model(locks).summary,'合身 / 黑色');
        assert.equal(model(locks,true).summary,'合身');
        const restored = {...locks,[item.key]:item.options.find(o => o.zh !== '全無').id};
        assert.equal(model(restored).mode,'open');
        assert.equal(model(restored,true).secondary.length,3);
        assert.equal(model(restored,false,true).mode,'hidden');
      }
    }
  }
});

test('bottom categories round trip original locks without changing unrelated values', () => {
  for (const role of ['','A','B']) {
    const keys = ['pants','skirt'].map(kind => kind+role+'Id');
    const model = (locks={},last) => bottomPicker(keys.map(key => ({
      control:controls.find(c => c.key === key),value:locks[key]
    })),role,last);
    const all = model();
    const gallery = selectSource(all.field,assert.fail);
    assert.equal(gallery.items.length,64);
    assert.equal(new Set(gallery.items.map(o => o.id)).size,64);
    assert.deepEqual(all.patch('all'),{[keys[0]]:'',[keys[1]]:''});
    for (const kind of ['pants','skirt']) {
      const limited = model(all.patch(kind));
      assert.equal(limited.scope,kind);
      const item = selectSource(limited.field,assert.fail).items[0];
      const selected = model(all.patch('all',item.id));
      assert.equal(selected.scope,kind);
      assert.equal(selected.field.value,item.id);
      const cleared = selected.patch(kind,selectSource(selected.field,assert.fail).none);
      assert.equal(model(cleared,kind).scope,kind);
      assert.equal(model(cleared).scope,'all');
      assert.equal(model(cleared).field.value,gallery.none);
      assert.equal(model(selected.patch('all')).scope,'all');
    }
  }
});

test('appearance uses the same 17 official IDs for single and both roles', () => {
  const files = new Set();
  for (const [kind,count] of [['bodyType',6],['facialFeatures',6],['skinDetails',5]]) {
    for (const role of ['', 'A', 'B']) {
      const control = controls.find(c => c.key === kind + role + 'Id');
      const source = selectSource({control}, assert.fail);
      assert.equal(source.kind, kind);
      assert.equal(source.items.length, count);
      assert.ok(source.none);
      for (const item of source.items) {
        const {small, upgrades} = imagePlan(item, null, null, 'preview');
        assert.equal(small.length, 1);
        assert.equal(upgrades.length, 1);
        assert.deepEqual(imagePlan(item, null, null, 'thumb').upgrades, []);
        assert.equal(small[0].replace('/thumb/', '/hd/'), upgrades[0]);
        files.add(small[0]);
        for (const path of [...small,...upgrades]) {
          assert.equal(readFileSync(new URL('../../../public/' + path, import.meta.url)).toString('ascii',8,12), 'WEBP');
        }
      }
    }
  }
  assert.equal(files.size,17);
});
