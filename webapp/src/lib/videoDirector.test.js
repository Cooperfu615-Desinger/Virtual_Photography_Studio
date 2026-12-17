import test from 'node:test';
import assert from 'node:assert/strict';
import {textPayload,snapshot,estimate} from './videoDirector.js';
const draft={modelKey:'wan3',duration:'5',motion:'walk',camera:'',referenceVideo:{name:'private'},character:'private'};
test('quick optimization is text-only and independent of PIC metadata',()=>{
  const p=textPayload(draft);
  assert.equal(p.intent,'保留原意');
  assert.equal(p.duration,5);
  assert.doesNotMatch(JSON.stringify(p),/private/);
  assert.ok(+estimate(p)<+estimate({...p,mode:'ideas'},2));
  assert.notEqual(snapshot({draft}),snapshot({draft:{...draft,camera:'move'}}));
});
import {plan,dimensions,defaults} from './videoDirector.js';
test('material opt-in, no upscaling and no implicit video or tail',()=>{
  const state={draft:{...draft,endFrame:{id:2}},source:{src:'start'},sources:{2:{src:'tail'}}};
  const prefs={prefs:defaults};
  assert.deepEqual(plan(state,prefs).frames,['start']);
  assert.deepEqual(plan(state,{...prefs,tail:true}).frames,['start','tail']);
  assert.deepEqual(plan(state,{...prefs,tail:true},true).frames,[]);
  assert.equal(plan(state,{...prefs,choice:'image'}).payload.motion,'');
  assert.equal(plan(state,{...prefs,choice:'ideas',useImage:true}).payload.motion,'');
  assert.ok(plan(state,{...prefs,choice:'ideas'}).issue);
  assert.deepEqual(dimensions(640,480),[640,480]);
  assert.deepEqual(dimensions(1080,2160),[512,1024]);
});
