import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generatePrompts,getLockControls} from '../engine.js';
import {waistCatalog,waistSlots,projectWaist} from './jewelryWaist.js';
import {resolveLayers} from './jewelryLayers.js';
const items = getLockControls().find(c=>c.key==='waistAccessoryId').options;
const catalog = waistCatalog(items);
const choice = slug=>({id:'wardrobe:腰部配件-waist-accessories:'+slug});
test('belts have no width, fine metal waist chains have no bead or placement controls',()=>{
  assert.equal(catalog.filter(o=>o.slots[0]==='belt').length,10);
  assert.equal(catalog.filter(o=>o.slots[0]==='waist').length,22);
  assert.equal(catalog.filter(o=>o.slots[0]==='pants').length,10);
  for (const item of catalog){
    assert.ok(!item.controls.width);
    if (item.slots[0]==='waist') {
      assert.deepEqual(Object.keys(item.controls),['rise','fit']);
      if(!item.legacy) assert.deepEqual(item.materials,['metal']);
    }
  }
});
test('unverified clip points suppress trouser chains without dropping the choice',()=>{
  const single={pants:choice('thin-trouser-chain'),waist:choice('v-waist-chain')};
  for(const active of [false,true]){
    if(active) single.belt=choice('eyelet-belt');
    const [prompt]=generatePrompts(1,{jewelry:{single}},[],{random:()=>.42});
    assert.equal(prompt.grokPrompt.includes('trouser chain'),active);
    assert.equal(prompt.selection.jewelry.single.pants.id,single.pants.id);
    assert.match(prompt.grokPrompt,/waist chain/i);
  }
});
test('separate coverage of cincher and fine chain behind long coat',()=>{
  const {piece}=resolveLayers({belt:choice('multi-buckle-cincher'),waist:choice('v-waist-chain')},items,Math.random,[],waistSlots,catalog);
  const [result]=projectWaist([piece],{pelvis:{aspect:'rear'}},{outerwear:{meta:{outerwear:{defaultLength:'long'}}}});
  assert.match(result.en,/cincher/);
  assert.doesNotMatch(result.en,/waist chain/);
});
