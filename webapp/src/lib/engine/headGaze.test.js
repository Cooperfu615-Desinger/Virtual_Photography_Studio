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
