import test from 'node:test';
import assert from 'node:assert/strict';
import {generatePrompts,getLockControls} from '../engine.js';
import {catalogFor,changeModel,modelFor} from './performanceCatalog.js';
import {preparePerformance,randomPerformance,projectHead} from './performanceProjection.js';
import {getSpecifiedAction} from './specifiedActions.js';
const catalog=catalogFor(getLockControls());
const set=(base,patch,role='single')=>changeModel(base,role,patch,catalog);
const base={subjectCount:'1',specifiedActionId:'specified-standing-natural',jewelry:{single:{left:{id:catalog.controls.find(c=>c.key==='earringsId').options[1].id},right:{id:'none'}}}};
const locks=set(base,{gesture:{id:'gesture-v2-g01'},prop:{id:'hand-hold-iced-coffee',use:'at her hip'},expression:{id:catalog.expression.find(o=>o.code==='C02').id,strength:'subtle',lips:'closed lips'},head:{id:'head-v2-7',yaw:-35},gaze:{id:'look-v2-1-0'}});
const draw=l=>generatePrompts(1,l,[],{random:()=>.35})[0];
test('one hand per side, six public projections and cropped cup',()=>{
  const p=draw(locks);
  const outputs=[p.grokPrompt,p.zImagePrompt,p.nanoBananaPrompt,p.midjourneyPrompt,...p.extraPrompts.map(e=>e.text)];
  assert.equal(outputs.length,6);
  for(const [i,t] of outputs.entries()){
    assert.match(t,/confident expression/i);
    assert.match(t,/tip of her left index finger lightly touching/i);
    assert.match(t,/35 degrees to her left/);
    assert.match(t,/into the camera/);
    if(i===4)assert.doesNotMatch(t,/iced coffee/);
    else assert.match(t,/right hand holding a clear cup of iced coffee/);
    assert.doesNotMatch(t,/gesture-v2|look-v2|undefined|暫停/);
  }
  const cross=set(locks,{gesture:{id:'gesture-v2-a04'}});
  assert.doesNotMatch(draw(cross).grokPrompt,/iced coffee/);
  assert.match(draw(set(cross,{gesture:{id:'gesture-v2-g01'}})).grokPrompt,/iced coffee/);
  assert.doesNotMatch(draw(set(locks,{expression:{eyes:'gently closed eyes'}})).grokPrompt,/into the camera/);
});
test('independent duo actors, stable labels under side reversal',()=>{
  const duo=set(set({subjectCount:'2'},{head:{id:'head-v2-7'}},'A'),{gaze:{id:'look-v2-5-1'}},'B');
  for(const position of ['left','right']){
    const p=draw({...duo,duoStudio:{position}});
    assert.match(p.grokPrompt,/Woman 1: head turned 35/i);
    assert.match(p.grokPrompt,/Woman 2: eyes looking/i);
  }
});
test('expanded pool draws once per unlocked field, no selfie and no locked replacement',()=>{
  const l=set(locks,{head:{locked:true}});
  let n=0;
  const a=randomPerformance(l,'single',catalog,{action:getSpecifiedAction(l)},()=>{n++;return .4});
  assert.equal(n,4);
  assert.deepEqual(a.performance.single.head,l.performance.single.head);
  assert.doesNotMatch(a.performance.single.prop.id,/selfie/);
  assert.ok(preparePerformance(a,catalog.controls).single.active.head);
});
test('head projection leaves torso and pelvis intact in eight views',()=>{
  const m=modelFor(locks,'single',catalog);
  for(const aspect of ['front','front-quarter','profile','rear-quarter','rear'])for(const side of ['left','right']){
    const view={head:{aspect,side},torso:{aspect},pelvis:{aspect}};
    const output=projectHead(view,m);
    assert.equal(output.torso,view.torso);assert.equal(output.pelvis,view.pelvis);
  }
});
test('two locked incompatible requests retain previous viable hand allocation',()=>{
  const before=set(locks,{prop:{locked:true}});
  const conflict=set(set(before,{gesture:{id:'gesture-v2-a04'}}),{gesture:{locked:true}});
  const m=preparePerformance(conflict,catalog.controls).single;
  assert.ok(m.active.prop);
  assert.match(m.paused.gesture,/需要處理/);
  assert.equal(m.state.gesture.id,'gesture-v2-a04');
});
test('invalid custom values never enter public direction strings',()=>{
  const bad=set(locks,{prop:{color:'INTERNAL_MARKER'},head:{yaw:'INTERNAL_MARKER'},expression:{eyes:'INTERNAL_MARKER'}});
  assert.doesNotMatch(draw(bad).grokPrompt,/INTERNAL_MARKER/);
});
test('classic free-arm clauses yield to an actual second object only for authored variants',()=>{
  const l=set(locks,{gesture:{id:'gesture-legacy-finger-heart'}});
  const p=draw(l);
  assert.match(p.grokPrompt,/finger heart/i);
  assert.match(p.grokPrompt,/iced coffee/i);
  assert.doesNotMatch(p.grokPrompt,/other hand resting naturally/);
});
test('performance rows preserve resolved hand ownership and exclude native expression',()=>{
  const {single}=preparePerformance(locks,catalog.controls);
  assert.deepEqual(single.rows.map(row=>row.kind),['head','gaze','gesture','prop']);
  for(const row of single.rows){
    assert.equal(row.role,'single');
    assert.equal(row.text,single.fragments[row.kind]);
    assert.equal(row.hand,single.active[row.kind].used);
  }
});
