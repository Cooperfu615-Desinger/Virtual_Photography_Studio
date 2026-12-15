import test from 'node:test';
import assert from 'node:assert/strict';
import { cameraText, pairViews } from './duoCamera.js';
test('close worm geometry and opposing wardrobe views',()=>{
  assert.match(cameraText('蟲眼視角鏡頭','mediumWaist'),/almost touching/);
  assert.doesNotMatch(cameraText('蟲眼視角鏡頭','fullBody'),/almost touching/);
  const views=pairViews({action:'reverse',lead:'B'});
  assert.equal(views.B.torso.aspect,'front');
  assert.equal(views.A.pelvis.aspect,'rear');
  assert.equal(pairViews({action:'stand'}),undefined);
});
