import test from 'node:test';
import assert from 'node:assert/strict';
import {composePair} from './duoComposition.js';
test('explicit crop protection pauses incompatible framing',()=>{
  assert.match(composePair({layout:'shoulder',focus:'B'}).text,/shoulder.*Woman 2/);
  const p=composePair({layout:'shoulder',protect:'both'});
  assert.deepEqual(p.paused,['layout']);
  assert.doesNotMatch(p.text,/shoulder/);
});
