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
import {directorError} from './videoDirector.js';
test('only confirmed pre-send failures promise no GPT request',()=>{
  const msg=status=>directorError({details:{status,cost:0.01}});
  for(const status of ['initialization','reservation']) assert.match(msg(status),/尚未送出/);
  for(const status of ['settlement','unknown','invalid','rateLimit','providerQuota','rejected']) {
    assert.doesNotMatch(msg(status),/尚未送出/);
    assert.match(msg(status),/未自動重送/);
  }
  assert.match(msg('invalid'),/0.01/);
  assert.match(directorError({code:'functions/deadline-exceeded'}),/勿立即/);
});
