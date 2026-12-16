import test from 'node:test';
import assert from 'node:assert/strict';
import {changePerformance as set,readPerformance as read,resolvePerformance as solve,swapPerformance} from './performanceState.js';

test('roles and legacy values are independent, lock survives clear',()=>{
  const old = {expressionAId:'original'};
  const a = set(old,'A',{expression:{locked:true}});
  const b = set(set(a,'B',{expression:{id:'new'}}),'A',{expression:{id:'none'}});
  assert.equal(read(b,'A').expression.id,'original');
  assert.equal(read(b,'B').expression.id,'new');
  assert.deepEqual(old,{expressionAId:'original'});
});
test('priority reverses, constraints release and hand swaps are atomic',()=>{
  const g = {gesture:{id:'touch'}}, p = {prop:{id:'coffee'}};
  for (const [x,y] of [[g,p],[p,g]]) {
    const s = read(set(set({},'single',x),'single',y));
    assert.ok(solve(s,{gesture:{both:true}}).paused[Object.keys(x)[0]]);
    assert.equal(solve(s,{gesture:{side:'left'}}).active.prop.used,'right');
    assert.equal(swapPerformance(s,{gesture:{side:'left'}}),null);
    assert.ok(swapPerformance(s,{}));
    assert.ok(solve(s,{gesture:{reason:'missing'}}).active.prop);
    assert.equal(Object.keys(solve(s).active).length,2);
  }
});
test('closed eyes and contact only suspend effective parts',()=>{
  const s=read({expressionId:'e',gazeId:'g',propId:'cup'});
  const r=solve(s,{expression:{closed:true},prop:{contact:'mouth'}});
  assert.ok(r.paused.gaze && r.active.expression.mouthBusy);
  assert.ok(solve(s).active.gaze && !s.expression.mouthBusy);
});
