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

test('ten fixed-scale navel settings retain miniature cues across applicable public versions',()=>{
  const studs=catalog.filter(item=>item.slots[0]==='navel');
  assert.equal(studs.length,10);
  const orbitId=getLockControls().find(c=>c.key==='orbitId').options[1].id;
  for (const stud of studs) {
    assert.equal(stud.controls.size,undefined);
    const [prompt]=generatePrompts(1,{orbitId,jewelry:{single:{navel:{id:stud.id}}}},[],{random:()=>.42});
    assert.equal(prompt.selection.jewelry.single.navel.id,stud.id);
    for(const text of [prompt.grokPrompt,prompt.zImagePrompt,prompt.midjourneyPrompt,prompt.nanoBananaPrompt,
      prompt.extraPrompts.find(x=>x.id==='full-body-character').text]){
      assert.match(text,/(tiny|miniature)[^.;]{0,95}navel/i,stud.id);
    }
  }
});
test('rear and high waist cover the navel without removing the front selection',()=>{
  const {piece}=resolveLayers({navel:choice('肚臍環:9')},items,Math.random,[],waistSlots,catalog);
  assert.match(piece.en,/tiny round-cut clear diamond navel piercing in a slim polished metal ring setting/);
  assert.deepEqual(projectWaist([piece],{pelvis:{aspect:'rear'}}),[]);
  assert.deepEqual(projectWaist([piece],null,{bottomRise:{id:'wardrobe:下身腰線-bottom-rise:high-rise'}}),[]);
  assert.equal(projectWaist([piece],null)[0].en,piece.en);
  assert.equal(items.find(o=>o.id===piece.id).en,'round-cut diamond navel piercing at the belly button, clear circular gemstone, slim polished metal ring setting');
});

test('six pilot body chains respect torso and pelvis direction independently',()=>{
  const facing=aspect=>({aspect});
  const front={torso:facing('front'),pelvis:facing('front')};
  const back={torso:facing('rear'),pelvis:facing('rear')};
  for (const slug of ['fine-y-body','center-ring-body','x-body','diagonal-body','hip-thigh-body','rear-y-body']){
    const {piece}=resolveLayers({body:choice(slug)},items,Math.random,[],waistSlots,catalog);
    assert.equal(projectWaist([piece],front).length,slug==='rear-y-body'?0:1);
    assert.equal(projectWaist([piece],null)[0].en,piece.en);
    if (slug==='rear-y-body') assert.equal(projectWaist([piece],back).length,1);
    if (slug==='fine-y-body') {
      assert.equal(projectWaist([piece],back).length,0);
      const [partial]=projectWaist([piece],{...front,pelvis:back.pelvis});
      assert.match(partial.en,/neckline and torso/);
      assert.doesNotMatch(partial.en,/waist/);
    }
  }
});

test('all body chains support two wearing modes, compatible sides and selected finishes',()=>{
  const styles=catalog.filter(row=>row.slots[0]==='body');
  assert.equal(styles.length,18);
  for (const shape of styles) for (const placement of ['1','2']){
    const body={id:shape.id,placement,metal:'silver',finish:'polished',side:'random',fit:'random'};
    const {piece,result,issues}=resolveLayers({body},items,()=>.99,[],waistSlots,catalog);
    assert.deepEqual(issues,[]);
    assert.equal(result.body.side,shape.controls.side?'2':undefined);
    assert.match(piece.en,/highly polished silver/);
    assert.match(piece.en,placement==='2'?/over the clothing/:/against the skin/);
    assert.doesNotMatch(piece.en,/pearl|undefined|random/);
  }
});
