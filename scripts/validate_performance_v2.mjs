// Offline coverage sweep, no browser, storage or provider calls.
// Counts include suspended cases. They measure output integrity, not image quality.
import assert from 'node:assert/strict';
import {getLockControls,generatePrompts} from '../webapp/src/lib/engine.js';
import {catalogFor,changeModel} from '../webapp/src/lib/engine/performanceCatalog.js';
import {preparePerformance} from '../webapp/src/lib/engine/performanceProjection.js';
import {keys} from '../webapp/src/lib/engine/performanceState.js';

const controls=getLockControls();
const catalog=catalogFor(controls);
const actions=controls.find(x=>x.key==='specifiedActionId').options;
const expected={gesture:118,prop:59,expression:132,head:27,gaze:52};
const coverage={};
for(const part of keys){
  const row=coverage[part]={cases:0,paused:0,outputs:0};
  for(const item of catalog[part].filter(x=>x.code)){
    const pose=actions.find(a=>
      (a.orientationId===item.scope && item.scope?.startsWith('lying-')) ||
      (item.scope==='squatting' && a.family==='squatting'));
    const base={subjectCount:'1',specifiedActionId:pose?.id||'specified-standing-natural'};
    const levels=part==='expression'?['subtle','natural','pronounced']:[''];
    for(const strength of levels){
      const choice={id:item.id,...strength?{strength}:{}};
      const locks=changeModel(base,'single',{[part]:choice},catalog);
      const model=preparePerformance(locks,controls).single;
      row.cases++;
      if(model.paused[part])row.paused++;
      const [p]=generatePrompts(1,locks,[],{random:()=>.35});
      assert.ok(p,item.id);
      assert.equal(p.selection.performance.single[part].id,item.id);
      assert.deepEqual(p.selection.performance.resolved.single.paused,model.paused);
      const outputs=[p.grokPrompt,p.zImagePrompt,p.nanoBananaPrompt,p.midjourneyPrompt,...p.extraPrompts.map(o=>o.text)];
      assert.equal(outputs.length,6,item.id);
      for(const text of outputs){
        assert.ok(text?.trim(),item.id);
        assert.doesNotMatch(text,/undefined|NaN|(?:head|look|prop|gesture)-v2-|\[object Object\]|[\u4e00-\u9fff]/,item.id);
        row.outputs++;
      }
    }
  }
  assert.equal(row.cases,expected[part],part);
}
console.log(JSON.stringify(coverage,null,2));
