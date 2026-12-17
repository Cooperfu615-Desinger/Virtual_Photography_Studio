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
