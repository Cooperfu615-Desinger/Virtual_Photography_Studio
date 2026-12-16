import test from 'node:test';
import assert from 'node:assert/strict';
import {buildLocksFromPrompt,generatePrompts,getLockControls,normalizeLocks} from '../engine.js';
import {buildRestoreLocks,deserializeFavoritePrompt,serializeFavoritePrompt,parseLocksFromStandardPrompt} from '../../features/saved-cards/cardCodec.js';
import {catalogFor,changeModel} from './performanceCatalog.js';
import {preparePerformance} from './performanceProjection.js';

const controls=getLockControls();
const catalog=catalogFor(controls);
const change=(locks,patch,role='single')=>changeModel(locks,role,patch,catalog);
const draw=locks=>generatePrompts(1,locks,[],{random:()=>.35})[0];
const roundTrip=p=>deserializeFavoritePrompt(JSON.parse(JSON.stringify(serializeFavoritePrompt(p))));
const base={subjectCount:'1',specifiedActionId:'specified-standing-natural'};
const closed=change(base,{
  gesture:{id:'gesture-v2-a04'},prop:{id:'prop-v2-a06',color:'blue'},
  expression:{id:catalog.expression.find(o=>o.code==='G01').id},
  gaze:{id:'look-v2-1-0'},head:{id:'head-v2-7',yaw:-35}
});

test('synthetic compact card, six output snapshots and reactivation after restore',()=>{
  const locks=change(change(closed,{gesture:{id:'gesture-v2-a04'}}),{head:{locked:true}});
  const p=draw(locks),stored=roundTrip(p);
  assert.ok(p.selection.performance.resolved.single.paused.prop);
  assert.ok(p.selection.performance.resolved.single.paused.gaze);
  for(const name of ['grokPrompt','midjourneyPrompt','zImagePrompt','nanoBananaPrompt','extraPrompts'])assert.deepEqual(stored[name],p[name]);
  assert.deepEqual(stored.selection.performance,p.selection.performance);
  const restored=normalizeLocks(buildRestoreLocks(stored.selection,controls));
  const next=change(restored,{gesture:{id:'gesture-v2-a02'},expression:{id:'none'}});
  const after=draw(next);
  assert.match(after.grokPrompt,/ceramic mug/i);
  assert.match(after.grokPrompt,/looking into the camera/i);
  assert.ok(next.performance.single.head.locked);
  assert.equal(next.performance.single.head.yaw,-35);
  assert.equal(next.performance.single.prop.color,'blue');
  const duplicate=buildLocksFromPrompt(stored);
  duplicate.performance.single.head.yaw=0;
  assert.equal(stored.selection.performance.single.head.yaw,-35);
});

test('archived facial output and legacy head IDs stay untouched with no v2 defaults',()=>{
  for(const headPostureId of ['chin-slightly-raised','chin-slightly-lowered']){
    const p=draw({...base,headPostureId});
    p.extraPrompts.push({id:'facial-closeup-portrait',label:'五官特寫照',text:'Historical portrait'});
    const stored=roundTrip(p);
    assert.equal(stored.selection.headPostureId,headPostureId);
    assert.equal(stored.selection.performance,undefined);
    assert.equal(stored.extraPrompts.at(-1).text,'Historical portrait');
    assert.equal(stored.grokPrompt,p.grokPrompt);
  }
});

test('duo restoration remains bound to people under position and lead swap',()=>{
  const one=change({subjectCount:'2'},{expression:{id:catalog.expression.find(o=>o.code==='C01').id}},'A');
  const two=change(one,{prop:{id:'prop-v2-f03',hand:'right'}},'B');
  const saved=roundTrip(draw(two));
  const copy=buildRestoreLocks(saved.selection,controls);
  const m=preparePerformance({...copy,duoStudio:{position:'right',lead:'B'}},controls);
  assert.equal(m.B.active.prop.used,'right');
  assert.equal(m.A.active.prop,undefined);
  assert.equal(m.A.item.expression.code,'C01');
  assert.ok(saved.selection.performance.resolved.B);
});

test('plain prompt import never fabricates hidden state or locks',()=>{
  const parsed=parseLocksFromStandardPrompt(draw(closed).grokPrompt,controls);
  assert.equal(parsed.locks?.performance,undefined);
});

test('a character card preserves its identity anchors alongside a saved B choice',()=>{
  const profile=controls.find(c=>c.key==='characterProfileId')?.options.find(o=>o.id.startsWith('character-'));
  assert.ok(profile);
  const p=draw({...closed,characterProfileId:profile.id});
  const copy=roundTrip(p);
  assert.equal(copy.selection.characterProfileId,profile.id);
  assert.equal(copy.grokPrompt,p.grokPrompt);
  assert.ok(copy.selection.performance.single);
});

test('legacy unset and random pools do not acquire extra RNG draws on replay',()=>{
  const raw=base,alternate={...base,performance:{version:2,A:{}}};
  const run=x=>{
    let calls=0;
    const p=generatePrompts(1,x,[],{random:()=>{calls++;return .37}})[0];
    return {calls,gpt:p.grokPrompt,z:p.zImagePrompt,mj:p.midjourneyPrompt};
  };
  assert.deepEqual(run(raw),run(alternate));
});
