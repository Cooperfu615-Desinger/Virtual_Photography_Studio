import test from 'node:test';
import assert from 'node:assert/strict';
import {capturePair} from './duoCapture.js';
test('selfie device and external view are distinct',()=>{
  assert.match(capturePair({source:'self',lead:'B'}).text,/Woman 2/);
  assert.match(capturePair({source:'friend',action:'self'}).text,/phone visible/);
  assert.deepEqual(capturePair({source:'self',action:'eyes',awareness:'none'}).paused,['source','awareness']);
});
