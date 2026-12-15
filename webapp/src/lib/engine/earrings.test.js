import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generatePrompts,getLockControls,buildLocksFromPrompt} from '../engine.js';
import {earCatalog,earPairs,projectEars,resolveEars} from './earrings.js';
const items = getLockControls().find(o=>o.key==='earringsId').options;
const catalog = earCatalog(items);
test('39 earring styles and 12 ordered pairs resolve all supported materials',()=>{
  assert.equal(catalog.length,39);
  assert.equal(earPairs.length,12);
  for(const pair of earPairs) for(const id of [pair.left,pair.right]) assert.ok(catalog.some(o=>o.id===id));
  for(const item of catalog) for(const material of item.materials){
    const {piece,issues}=resolveEars({left:{id:item.id,material},pair:true},items,Math.random,[]);
    assert.deepEqual(issues,[]);
    assert.equal(piece.id,item.id);
    assert.doesNotMatch(piece.en,/undefined/);
  }
});
test('shared metal, gem and material survive selection and public prompts',()=>{
  const person={left:{id:earPairs[6].left,material:'crystal',gem:'ice',metal:'shared'},shared:{metal:'rose-gold'},pair:true};
  const [prompt]=generatePrompts(1,{jewelry:{single:person}},[],{random:()=>0.42});
  for(const key of ['grokPrompt','zImagePrompt','midjourneyPrompt','nanoBananaPrompt']){
    assert.match(prompt[key],/rose gold metalwork and icy blue faceted crystal/i,key);
  }
  assert.equal(buildLocksFromPrompt(prompt).jewelry.single.right.id,person.left.id);
});
test('ear cups hide earrings without dropping the selection, neck headphones do not',()=>{
  const jewelry={single:{left:{id:earPairs[6].left},pair:true}};
  for(const [index,visible] of [[1,false],[2,true]]){
    const headphonesId=getLockControls().find(c=>c.key==='headphonesId').options[index].id;
    const [p]=generatePrompts(1,{jewelry,headphonesId},[],{random:()=>0.42});
    assert.equal(p.grokPrompt.includes('butterfly stud'),visible);
    assert.equal(p.selection.jewelry.single.left.id,jewelry.single.left.id);
  }
});

test('eight head views project independent earrings and preserve both original sides',()=>{
  const {piece}=resolveEars({left:{id:earPairs[6].left},right:{id:earPairs[6].right}},items,Math.random,[]);
  for(const side of ['','left','left','left','','right','right','right']){
    const [visible] = projectEars([piece],{head:{side,aspect:side?'profile':'front'}});
    assert.equal(visible.en.includes('left ear'),side!=='right');
    assert.equal(visible.en.includes('right ear'),side!=='left');
  }
  assert.equal(projectEars([piece],null)[0],piece);
});
