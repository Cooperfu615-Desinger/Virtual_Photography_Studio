import assert from 'node:assert/strict';
import {test} from 'node:test';
import {generatePrompts,buildLocksFromPrompt,getLockControls,createSeededRandom} from '../engine.js';
import {serializeFavoritePrompt,deserializeFavoritePrompt} from '../../features/saved-cards/cardCodec.js';
import {randomizeLockKeys,setLockKeysToNone} from '../page1SectionRandom.js';
import {historicalNeckOnly} from './jewelryLayers.js';
const controls=getLockControls();
const jewelry={
  A:{left:{id:'wardrobe:耳環-earrings:butterfly-stud',metal:'gold',locked:['metal']},pair:true},
  B:{neck2:{id:'wardrobe:頸部-neck-accessories:skull-charm',metal:'silver'}},
};

test('duo jewelry survives in-memory card round trip without mutating the imported text',()=>{
  const [p]=generatePrompts(1,{subjectCount:'2',jewelry},[],{random:()=>.42});
  for(const key of ['grokPrompt','zImagePrompt','midjourneyPrompt','nanoBananaPrompt']){
    assert.match(p[key],/butterfly stud.*yellow gold/i);
    assert.match(p[key],/skull pendant.*silver/i);
    assert.doesNotMatch(p[key],/Has with |\[object Object\]/i);
  }
  const card=serializeFavoritePrompt(p);
  const before=JSON.stringify(card);
  const loaded=deserializeFavoritePrompt(card);
  assert.deepEqual(buildLocksFromPrompt(loaded).jewelry,p.selection.jewelry);
  assert.equal(loaded.grokPrompt,p.grokPrompt);
  assert.equal(before,JSON.stringify(card));
});

test('bulk actions preserve protected jewelry and only target selected wearers',()=>{
  const next=randomizeLockKeys({jewelry},['earringsAId','neckAccessoryBId'],{},controls);
  assert.deepEqual(next.jewelry.A,jewelry.A);
  assert.equal(next.jewelry.B.neck2.id,'random');
  const cleared=setLockKeysToNone({jewelry},['neckAccessoryBId'],controls);
  assert.equal(cleared.jewelry.B.neck2.id,'none');
  assert.deepEqual(cleared.jewelry.A,jewelry.A);
  assert.notEqual(jewelry.B.neck2.id,'none');
});

test('retained necklaces restore by ID and never appear as automatic picks',()=>{
  const old=controls.find(c=>c.key==='neckAccessoryId').options.filter(o=>historicalNeckOnly(o.id));
  assert.equal(old.length,2);
  for(const {id} of old){
    const [p]=generatePrompts(1,{neckAccessoryId:id},[],{random:()=>.42});
    assert.equal(p.selection.neckAccessoryId,id);
  }
  for(const p of generatePrompts(80,{},[],{random:createSeededRandom('neck-jewelry')})){
    assert.ok(!historicalNeckOnly(p.selection.neckAccessoryId));
  }
});
