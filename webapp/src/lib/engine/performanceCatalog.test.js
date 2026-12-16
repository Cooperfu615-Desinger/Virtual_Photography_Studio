import test from 'node:test';
import assert from 'node:assert/strict';
import {getLockControls} from '../engine.js';
import {catalogFor,modelFor,changeModel,fieldsFor} from './performanceCatalog.js';
import {concepts} from './performanceGestures.js';

const catalog=catalogFor(getLockControls());
const set=(patch,locks={})=>changeModel(locks,'single',patch,catalog);
const action={hands:{mode:'free'},clauses:{}};
const resolve=(locks,a=action)=>modelFor(locks,'single',catalog,{action:a});

test('gesture inventory and posture restrictions',()=>{
  assert.equal(concepts.length,67);
  assert.equal(catalog.gesture.filter(o=>o.original).length,52);
  assert.equal(new Set(catalog.gesture.map(o=>o.id)).size,120);
  for(const g of concepts) assert.ok(g.en);
  const locks=set({gesture:{id:'gesture-v2-h01'}});
  assert.ok(resolve(locks).paused.gesture);
  assert.ok(resolve(locks,{...action,orientationId:'lying-supine'}).active.gesture);
});
test('single earring, side mismatch, collar and hand occupancy',()=>{
  const base={jewelry:{single:{left:{id:'hoop'},right:{id:'none'}}}};
  const left=set({gesture:{id:'gesture-v2-g01'}},base);
  assert.equal(resolve(left).active.gesture.used,'left');
  assert.ok(resolve(set({gesture:{hand:'right'}},left)).paused.gesture);
  const collar=set({gesture:{id:'gesture-v2-f01',count:'both'}},{topId:'shirt'});
  assert.equal(resolve(collar).active.gesture.used,'both');
  assert.ok(!resolve({...collar,topId:'none',dressId:'none',outerwearId:'none'}).active.gesture);
});
test('every detail has reviewed labels and values',()=>{
  for(const [key,items] of Object.entries(catalog)) if(key!=='controls') for(const o of items)
    for(const [,options] of Object.values(fieldsFor(key,o,{}))) for(const [zh,en] of options) assert.ok(zh&&en,o.id);
});
