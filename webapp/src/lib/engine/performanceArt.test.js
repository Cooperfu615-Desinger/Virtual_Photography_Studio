import test from 'node:test';
import assert from 'node:assert/strict';
import {getLockControls} from '../engine.js';
import {keys} from './performanceState.js';
import {artwork,featureArt} from './performanceArt.js';
import {catalogFor,fieldsFor} from './performanceCatalog.js';

const c=catalogFor(getLockControls());
test('all public B2 cards have fixed wordless artwork; wardrobe colors do not recolor the asset',()=>{
  const counts={gesture:118,prop:59,expression:44,head:27,gaze:52};
  for(const k of keys){
    const items=c[k].slice(2);
    assert.equal(items.length,counts[k]);
    for(const o of items){
      const src=artwork(k,o);
      assert.ok(src.startsWith('data:image/svg+xml'),o.id);
      assert.doesNotMatch(decodeURIComponent(src),/undefined|NaN|<text|<image|<script|<filter/);
      assert.equal(artwork(k,{...o,color:'blue'}),src);
      if(k==='prop')assert.notEqual(artwork(k,o,true),src);
    }
  }
});
test('expression and feature studies, nine gaze directions, F01 hand count',()=>{
  for(const strength of ['subtle','natural','pronounced']){
    const plates=c.expression.slice(2).map(o=>artwork('expression',{...o,strength}));
    assert.equal(new Set(plates).size,44);
  }
  const fields=fieldsFor('expression',c.expression[2],{});
  for(const k of ['eyes','brow','lips','corner','teeth','tears']){
    for(const [,v] of fields[k][1])assert.ok(featureArt(k,v).includes('svg+xml'));
  }
  const f=c.gesture.find(o=>o.code==='F01');
  assert.notEqual(artwork('gesture',f),artwork('gesture',{...f,count:'both'}));
  assert.equal(new Set(c.gaze.filter(o=>o.eye).map(o=>artwork('gaze',o))).size,9);
});
