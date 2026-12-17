import test from 'node:test';
import assert from 'node:assert/strict';
import {directions,extras,moods,moodGroups} from './headGaze.js';
import {gazes} from './performanceGaze.js';

test('manual gaze keys and 8 groups stay distinct',()=>{
  const ids=[...gazes([]),...extras,...moods].map(o=>o.id);
  assert.equal(new Set(ids).size,ids.length);
  assert.equal(directions.length,16);
  assert.equal(moods.length,48);
  for(const g of moodGroups) assert.equal(moods.filter(m=>m.group===g).length,6);
  for(const d of directions) assert.ok(d.id==='none'||ids.includes(d.id));
});

import {changePerformance,readPerformance} from './performanceState.js';
test('changing direction preserves mood, not fine offsets; reset respects role locks',()=>{
  for(const {id:moodId} of moods) for(const {id} of directions){
    const edit=(l,gaze)=>changePerformance(l,'A',{gaze});
    const a=edit({}, {id:'none',moodId,offset:'slightly'});
    const b=edit(a,{id});
    const g=readPerformance(JSON.parse(JSON.stringify(b)),'A').gaze;
    assert.equal(g.moodId,moodId);
    assert.equal(g.offset,undefined);
    assert.equal(g.id,id);
    const locked=edit(b,{locked:true});
    assert.deepEqual(edit(locked,{id:'none',moodId:null}),locked);
    assert.equal(edit(b,{moodId:null}).performance.A.gaze.moodId,undefined);
    assert.equal(readPerformance(b,'B').gaze.moodId,undefined);
  }
});

import {headCards,referenceFor} from './headCards.js';
import {axes} from './performanceHead.js';
test('both frame bases resolve every pose without mutating angles',()=>{
  for(const sign of [-1,1]){
    for(const c of headCards)assert.equal(referenceFor({reference:c.code},c.pose(sign),sign),c.code);
    for(const yaw of axes.yaw)for(const pitch of axes.pitch)for(const roll of axes.roll)
      assert.ok(referenceFor({},Object.freeze({yaw,pitch,roll}),sign));
  }
});

import {getLockControls} from '../engine.js';
import {catalogFor,modelFor,changeModel,mutualGaze} from './performanceCatalog.js';
const catalog=catalogFor(getLockControls());
test('mood survives absent target but rests when eyes close',()=>{
  const moodId=moods[12].id;
  const set=(patch,l={})=>changeModel(l,'single',patch,catalog);
  const model=l=>modelFor(l,'single',catalog);
  const l=set({gaze:{id:'look-v2-4-3',moodId}});
  assert.equal(model(l).active.gaze.id,'none');
  const withCup=set({prop:{id:'prop-v2-a05'}},l);
  assert.equal(model(withCup).active.gaze.id,'look-v2-4-3');
  assert.equal(model(set({gaze:{id:'look-closed'}},l)).active.gaze.moodId,undefined);
  const closed=catalog.expression.find(o=>o.code==='G01');
  assert.ok(!model(set({expression:{id:closed.id}},l)).active.gaze);
  assert.equal(model(l).active.gaze.moodId,moodId);
});
test('mutual changes are atomic',()=>{
  const l={subjectCount:'2'};
  const locked=changeModel(l,'B',{gaze:{locked:true}},catalog);
  assert.equal(mutualGaze(locked,catalog),locked);
  const pair=mutualGaze(l,catalog);
  for(const role of ['A','B'])assert.equal(modelFor(pair,role,catalog).active.gaze.id,'look-mutual');
});

import {generatePrompts} from '../engine.js';
import {preparePerformance} from './performanceProjection.js';
test('all 768 combinations project effective gaze without leaking labels',()=>{
  for(const mood of moods)for(const {id} of directions){
    const locks=changeModel({},'single',{gaze:{id,moodId:mood.id}},catalog);
    const {fragments}=preparePerformance(locks,catalog.controls).single;
    assert.equal(fragments.mood===mood.en,id!=='look-closed');
    assert.ok(!fragments.gaze?.includes('undefined'));
    if(id==='none')assert.equal(fragments.gaze,undefined);
  }
});
test('mood alone survives all six public projections exactly once',()=>{
  const locks=changeModel({subjectCount:'1',specifiedActionId:'specified-standing-natural'},'single',
    {head:{id:'head-v2-3'},gaze:{id:'none',moodId:moods[12].id}},catalog);
  const p=generatePrompts(1,locks,[],{random:()=>.35})[0];
  const outputs=[p.grokPrompt,p.zImagePrompt,p.nanoBananaPrompt,p.midjourneyPrompt,...p.extraPrompts.map(e=>e.text)];
  assert.equal(outputs.length,6);
  for(const t of outputs)assert.equal(t.toLowerCase().split(moods[12].en).length,2);
});

import {applyWritingVersions,WRITING_VERSIONS} from '../promptWritingVersions.js';
import {getGrokImagineResult} from '../grokImagineResult.js';
import {buildRestoreLocks,deserializeFavoritePrompt,serializeFavoritePrompt} from '../../features/saved-cards/cardCodec.js';
test('each writing version and compact saved selection retains the requested mood once',()=>{
  for(const subjectCount of ['1','2']){
    const role=subjectCount==='1'?'single':'A';
    const locks=changeModel({subjectCount},role,{gaze:{id:'look-v2-1-0',moodId:moods[12].id}},catalog);
    const [p]=generatePrompts(1,locks,[],{random:()=>.35,writingVersions:true});
    const saved=deserializeFavoritePrompt(JSON.parse(JSON.stringify(serializeFavoritePrompt(p))));
    const restored=buildRestoreLocks(saved.selection,catalog.controls);
    assert.equal(readPerformance(restored,role).gaze.moodId,moods[12].id);
    for(const [key,list] of Object.entries(WRITING_VERSIONS))for(const [version] of list){
      const projected=applyWritingVersions(p,{schemaVersion:1,[key]:version});
      const text=key==='grok-imagine'?getGrokImagineResult(projected):key==='ai'?projected.midjourneyPrompt:projected.zImagePrompt;
      assert.equal(text.toLowerCase().split(moods[12].en).length,2,role+' '+key+' '+version);
    }
  }
});

test('wide eyes, wink, closed and soft gaze recover on expression change',()=>{
  for(const code of ['F01','B04','G01']){
    const expression={id:catalog.expression.find(o=>o.code===code).id};
    const l=changeModel({},'single',{expression,gaze:{id:'look-closed',moodId:moods[12].id}},catalog);
    const eye=modelFor(l,'single',catalog);
    assert.ok(eye.paused.gaze);
    const cleared=changeModel(l,'single',{expression:{id:'none'},gaze:{id:'none'}},catalog);
    assert.equal(modelFor(cleared,'single',catalog).active.gaze.moodId,moods[12].id);
  }
});
test('legacy requests round-trip without inventing moods or moving IDs',()=>{
  for(const k of ['head','gaze']){
    const items=catalog[k].filter(o=>o.code);
    assert.equal(items.length,k==='head'?27:52);
    for(const {id} of items){
      const legacy={[k==='head'?'headPostureId':'gazeId']:id};
      const saved=changeModel(legacy,'single',{expression:{id:'none'}},catalog);
      const state=readPerformance(JSON.parse(JSON.stringify(saved)));
      assert.equal(state[k].id,id);
      assert.equal(state.gaze.moodId,undefined);
    }
  }
});

test('mutual gaze pauses both sides even when peer retains mood',()=>{
  const l=mutualGaze({subjectCount:'2'},catalog);
  const withMood=changeModel(l,'B',{gaze:{moodId:moods[0].id}},catalog);
  const interrupted={...withMood,duoStudio:{gazeB:'away'}};
  assert.notEqual(modelFor(interrupted,'A',catalog).active.gaze?.id,'look-mutual');
  assert.equal(modelFor(withMood,'A',catalog).active.gaze.id,'look-mutual');
});
