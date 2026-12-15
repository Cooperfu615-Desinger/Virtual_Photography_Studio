import test from 'node:test';
import assert from 'node:assert/strict';
import { perform } from './duoPerformance.js';
test('hands and eyes resume after interaction',()=>{
  const s={action:'eyes',handA:'wave',gazeB:'other',faceA:'laugh',headB:'up'};
  const p=perform(s);
  assert.deepEqual(p.paused,['handA','gazeB']);
  assert.match(p.text,/Woman 1 laughs/);
  assert.match(p.text,/Woman 2 lifts/);
  assert.match(perform({...s,action:'stand'}).text,/waves.*looks at Woman 1/);
});
