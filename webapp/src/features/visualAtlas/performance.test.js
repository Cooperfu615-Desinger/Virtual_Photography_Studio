import gestures from './gestureImages.json' with {type:'json'};
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { getLockControls } from '../../lib/engine.js';
import { catalogFor, modelFor } from '../../lib/engine/performanceCatalog.js';
import { partSource, headReferences, performanceImage } from './performance.js';
import { performanceCards } from '../page1/workbenchSelections.js';
import { bundle, imagePlan } from './imageSources.js';
import index from '../../../public/visual-atlas/v2.0.0/index.json' with {type:'json'};
import { performanceSources, variants } from './catalog.js';

const controls = getLockControls();
const catalog = catalogFor(controls);
const file = name => assert.ok(existsSync(new URL('../../../public/'+name,import.meta.url)),name);

test('performance references preserve every existing mannequin, including both F01 variants', () => {
  const model = modelFor({},'single',catalog,{});
  const refs = headReferences({},{},model);
  assert.equal(refs.apply,undefined);
  const images = new Set(refs.items.map(o => o.image));
  assert.equal(images.size,27);
  for (const part of ['gesture','prop']) {
    const source = partSource(part,model,catalog,assert.fail);
    assert.equal(source.items.length,part==='gesture'?118:59);
    source.items.forEach(o => images.add(o.image));
  }
  images.add(performanceImage('gesture',{id:'gesture-v2-f01',count:'both'}));
  assert.equal(images.size,205);
  images.forEach(file);
});

test('lock and action ownership keep the affected entries read only', () => {
  const locks = {performance:{version:2,A:{prop:{id:'none',locked:true},expression:{id:'none',locked:true}}}};
  const model = modelFor(locks,'A',catalog,{});
  assert.equal(partSource('prop',model,catalog,assert.fail).reason,'已鎖定');
  assert.equal(performanceSources(locks,'A',controls,{},assert.fail).expression.reason,'已鎖定');
  const sources = performanceSources({},'single',controls,{action:{ownsHead:true}},assert.fail);
  assert.equal(sources.gaze.reason,'由動作決定');
});

test('summary uses the gallery portrait and its legacy fallback for all strengths and roles', () => {
  const items = performanceSources({},'single',controls,{},assert.fail).expression.items;
  assert.equal(items.length,44);
  for (const role of ['single','A','B']) {
    for (const item of items) for (const strength of Object.keys(variants.expression)) {
      const expression = {id:item.id,strength,locked:true};
      const locks = {performance:{version:2,[role]:{expression}}};
      const source = performanceSources(locks,role,controls,{},assert.fail).expression;
      const card = performanceCards(locks,controls,{},role!=='single')
        .find(c=>c.role===role && c.field==='expression');
      assert.equal(card.item.atlasVariant,source.variant);
      assert.equal(card.status,'鎖定');
      const row = index[item.id+'/'+strength];
      const plan = imagePlan(card.item,index,undefined,'thumb');
      assert.deepEqual(plan.small,[bundle+row.thumb,row.old]);
      assert.deepEqual(plan.upgrades,[]);
    }
  }
  const [legacy] = performanceCards({expressionId:items[0].id},controls,{},false);
  assert.equal(legacy.item.atlasVariant,'natural');
});

test('gesture tiers cover 108 IDs, B05 and F01 variants, preserving the ten deferred mannequins', () => {
  const deferred = new Set(['L27','L35','L36','L37','L38','L39','H01','H02','H03','H04']);
  const keys = new Set();
  for (const option of catalog.gesture.filter(o => o.code)) {
    const { id, code } = option;
    const variants = code === 'B05' ? [{cheekSide:'back'}, {cheekSide:'palm'}]
      : code === 'F01' ? [{count:'one'}, {count:'both'}] : [{}];
    for (const variant of variants) {
      const image = performanceImage('gesture', {id,...variant});
      const plan = level => imagePlan({id, image, ...variant}, {}, undefined, level, {base:'/studio/'});
      if (deferred.has(code)) {
        assert.deepEqual(plan('hd'), { small:['/studio/'+image], upgrades:[] });
        continue;
      }
      const key = id + (variant.count || variant.cheekSide ? '/' + (variant.count || variant.cheekSide) : '');
      keys.add(key);
      const url = tier => '/studio/visual-atlas/gesture-v1/' + gestures[key][tier];
      assert.deepEqual(plan('thumb'), {small:[url('thumb'),'/studio/'+image],upgrades:[]});
      assert.deepEqual(plan('preview').upgrades, [url('preview')]);
      assert.deepEqual(plan('hd').upgrades, [url('hd'),url('preview')]);
    }
  }
  assert.equal(keys.size,110);
  assert.deepEqual(new Set(Object.keys(gestures)),keys);
});

test('gesture cards use the current role and selected variant without changing selection', () => {
  for (const [id,field,values] of [['gesture-v2-b05','cheekSide',['back','palm']],['gesture-v2-f01','count',['one','both']]]) {
    const locks = {performance:{version:2,A:{gesture:{id}},B:{gesture:{id,[field]:values[1]}}}};
    const before = structuredClone(locks);
    const cards = performanceCards(locks,controls,{},true).filter(c=>c.field==='gesture');
    for (const [i,role] of ['A','B'].entries()) {
      const model = modelFor(locks,role,catalog,{});
      const source = partSource('gesture',model,catalog,assert.fail);
      const expected = gestures[id+'/'+values[i]].thumb;
      for (const item of [cards.find(c=>c.role===role).item,source.items.find(o=>o.id===id)]) {
        assert.equal(imagePlan(item,{},undefined,'thumb').small[0],'visual-atlas/gesture-v1/'+expected);
      }
    }
    assert.deepEqual(locks,before);
  }
});
