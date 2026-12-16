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
test('prop families, two-hand conflict, contact and camera ownership',()=>{
  assert.equal(catalog.prop.length,61);
  const cup=set({prop:{id:'prop-v2-a08',use:'sipping through a straw'},expression:{id:catalog.expression[2].id}});
  assert.ok(resolve(cup).active.expression.mouthBusy);
  const two=set({prop:{use:'at chest level with both hands'}},set({gesture:{id:'gesture-v2-a02'}},cup));
  assert.ok(resolve(two).paused.gesture);
  const phone=set({prop:{id:'selfie-natural-right-arm'}},{subjectCount:'1',gestureId:'gesture-tuck-hair'});
  assert.ok(resolve(phone,{...action,id:'specified-standing-natural'}).paused.gesture);
  assert.ok(resolve(phone,{...action,id:'other'}).paused.prop);
});
import {expressionText} from './performanceExpressions.js';
test('44 expressions and 132 calibrated variants retain natural originals',()=>{
  const all=catalog.expression.slice(2);
  assert.equal(all.length,44);
  for(const o of all) {
    assert.equal(expressionText(o,{strength:'natural'}),o.en);
    for(const strength of ['subtle','pronounced'])assert.doesNotMatch(expressionText(o,{strength}),/undefined/);
    const face=resolve(set({expression:{id:o.id},gaze:{id:'gaze-camera'}}));
    assert.equal(!!face.paused.gaze,['G01','B09'].includes(o.code));
    assert.doesNotMatch(expressionText(o,{mouthBusy:true}),/teeth|tongue|lips/);
  }
});
test('mouth filters and closed eye restrictions do not mutate requests',()=>{
  for(const code of ['B04','B05','G01','B09']){
    const o=catalog.expression.find(e=>e.code===code);
    const only=fieldsFor('expression',o,{lips:'closed lips'});
    assert.equal(only.teeth,undefined);
    assert.ok(only.eyes[1].length<=3);
    assert.equal(expressionText(o,{eyes:'open eyes'}),o.en);
  }
});
import {quick,axes,frameSign,angles} from './performanceHead.js';
test('every supported 3D transform round-trips without retired angles',()=>{
  assert.equal(quick.length,22);
  const combos=new Set();
  for(const yaw of axes.yaw)for(const pitch of axes.pitch)for(const roll of axes.roll){
    const v={yaw,pitch,roll};
    assert.deepEqual(angles(null,v),v);
    const d=frameSign({orbitId:'orbit:1'});
    assert.equal(yaw*d*d,yaw);
    combos.add(JSON.stringify(v));
  }
  assert.equal(combos.size,225);
  assert.deepEqual(angles(null,{pitch:10,roll:-20}),{yaw:0,pitch:0,roll:0});
  assert.equal(frameSign({orbitId:'orbit:5'}),1);
});
import {pairs,gazeText} from './performanceGaze.js';
test('nine eye offsets, ten pairs, explicit targets, role limits and suspension',()=>{
  const free=catalog.gaze.filter(o=>o.eye);
  assert.equal(free.length,9);
  assert.equal(pairs.length,10);
  assert.match(gazeText(free[4],{}),/along her face/);
  assert.ok(resolve(set({gaze:{id:'look-v2-5-0'}})).paused.gaze);
  const coffee=set({gaze:{id:'look-v2-4-3'}});
  assert.ok(resolve(coffee).paused.gaze);
  assert.ok(resolve(set({prop:{id:'prop-v2-a05'}},coffee)).active.gaze);
  for(const p of pairs)assert.ok(resolve(set({head:p.head,gaze:p.gaze})).active.gaze);
});
