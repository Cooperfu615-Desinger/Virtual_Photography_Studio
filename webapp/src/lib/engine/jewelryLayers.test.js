import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generatePrompts,getLockControls} from '../engine.js';
import {neckCatalog,neckSlots,resolveLayers} from './jewelryLayers.js';

const items = getLockControls().find(c=>c.key==='neckAccessoryId').options;
const catalog = neckCatalog(items);
const item = slug=>catalog.find(row=>row.id.endsWith(':'+slug));
test('61 necklaces selectable, two old IDs available only for restoration',()=>{
  assert.equal(catalog.filter(o=>!o.hidden).length,61);
  assert.deepEqual(catalog.filter(o=>o.hidden).map(o=>o.zh),['復古浮雕墜飾頸鍊','波洛領帶']);
  for (const shape of catalog) for(const material of shape.materials){
    const person = {[shape.slots[0]]:{id:shape.id,material}};
    const {piece,issues} = resolveLayers(person,items,Math.random,[],neckSlots,catalog);
    assert.deepEqual(issues,[]);
    assert.equal(piece.id,shape.id);
    assert.doesNotMatch(piece.en,/undefined/);
  }
});
test('locked double layer reserves collarbone and chest, headsets hide only high necklace',()=>{
  const person = {neck1:{id:item('plain-band').id},neck2:{id:item('triangle-drape').id,locked:['id']},neck3:{id:'random'}};
  const {issues,piece}=resolveLayers(person,items,Math.random,[],neckSlots,catalog,['neck1']);
  assert.deepEqual(issues.map(o=>o.slot),['neck3']);
  assert.equal(piece.id,person.neck2.id);
  assert.doesNotMatch(piece.en,/choker/);
});
test('shared random metal is resolved once across earrings and neckwear',()=>{
  const single = {left:{id:'wardrobe:耳環-earrings:disc-stud',metal:'shared'},pair:true,shared:{metal:'random'},
    neck2:{id:item('horizontal-bar').id,metal:'shared'}};
  const [p]=generatePrompts(1,{jewelry:{single}},[],{random:()=>0.42});
  const result=p.selection.jewelry.single;
  assert.equal(result.left.metal,result.neck2.metal);
  assert.equal(result.left.metal,result.shared.metal);
  assert.notEqual(result.left.metal,'random');
  assert.match(p.grokPrompt,/horizontal slender bar necklace/);
});
