import jewelry from '../../../../scripts/lib/jewelryCatalogHistory.json' with {type:'json'};
import { isOutdoorWall } from './outdoorWalls.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCompiledCatalogForTesting, getKnowledgeBaseSnapshot, getLockControls } from '../engine.js';
const compile = row => getCompiledCatalogForTesting({Locations:{'生活感室內 (Indoor & Lifestyle)':[row]}}).entries.locations['生活感室內 (Indoor & Lifestyle)'][0];
const item = () => ({zh:'測試室內',en:'small indoor room',desc:'test',stableId:'locations:fixture:test',legacyIds:[]});
test('semantic is authoritative even when text suggests different tags; no semantic container escapes', () => {
  const row={...item(),meta:{semantic:{tags:['outdoor'],family:'explicit'},family:'source',tags:['outdoor','controlled']}};
  const original=JSON.stringify(row),result=compile(row);
  assert.deepEqual(result.inferredMeta,{tags:['outdoor'],family:'explicit'});
  assert.deepEqual(result.meta,{tags:['outdoor','controlled'],family:'source'});
  assert.equal(Object.hasOwn(result.meta,'semantic'),false);assert.equal(JSON.stringify(row),original);
});
test('an explicitly empty semantic object does not invoke inference, while absent semantic retains legacy inference',()=>{
  assert.deepEqual(compile({...item(),meta:{semantic:{}}}).meta,{tags:[]});
  assert(compile(item()).meta.tags.includes('commercial'));
});
test('explicit source fields and ordered tag union keep the previous overwrite contract',()=>{
  const source={CameraLighting:{'光線表現 (Light Style)':[{
    zh:'fixture',en:'test',desc:'test',stableId:'camera:fixture:light',legacyIds:[],
    meta:{semantic:{tags:['a','shared'],archetype:null},tags:['shared','b'],outerwearFastenerRequirement:'inferred'},
    outerwearFastenerRequirement:'',subjectLight:{tags:['b','c'],independentKey:true},
  }]}};
  const out=getCompiledCatalogForTesting(source).entries.camera['光線表現 (Light Style)'][0];
  assert.deepEqual(out.meta.tags,['a','shared','b','c']);assert.equal(out.meta.archetype,null);
  assert.equal(out.meta.outerwearFastenerRequirement,'');assert.equal(out.meta.subjectLight.independentKey,true);
  assert.equal(Object.hasOwn(out.meta,'semantic'),false);
});
test('formal semantic covers all records, including Negative without tags, and leaves the cache isolated',()=>{
  const controls=getLockControls(),bytes=JSON.stringify(controls),source=getKnowledgeBaseSnapshot();
  const rows=Object.values(source).flatMap(cs=>Object.values(cs).flat());
  const added=rows.filter(row=>row.stableId==='wardrobe:套裝-outfit-presets:mai-shiranui-kunoichi');
  const companion=rows.filter(row=>row.stableId==='camera:拍攝方位-orbit-angle:companion-view');
  const reviewedEyes = ['eyes-closed-enjoyment', 'wink-toothy-smile', 'squinting-toothy-smile']
    .map(slug => rows.find(row => row.stableId === `character:表情-facial-expression:${slug}`));
  assert.ok(reviewedEyes.every(Boolean));
  for (const row of reviewedEyes) assert.deepEqual(row.meta.semantic.tags, ['manual_only']);
  const shirtIds = ['short', 'long'].map(sleeve => `wardrobe:上身-tops:open-button-${sleeve}-sleeve-shirt`);
  const shirts = shirtIds.map(id => rows.find(row => row.stableId === id));
  for (const shirt of shirts) assert.deepEqual(shirt?.meta.semantic, { family: 'neutral', tags: [] });
  const cropIds = ['portrait-headshot', 'intimate-facial-close-up'].map(slug => `camera:景別構圖-framing:${slug}`);
  const crops = cropIds.map(id => rows.find(row => row.stableId === id));
  assert.deepEqual(crops.map(row => row?.meta.semantic), [
    { visibility: 'portrait', tags: ['face_detail'] },
    { visibility: 'close', tags: ['face_detail', 'full_face_tight'] },
  ]);
  const walls = rows.filter(row => isOutdoorWall(row.stableId));
  assert.equal(walls.length, 5);
  for (const wall of walls) assert.deepEqual(wall.meta.semantic.tags, ['urban', 'outdoor']);
  const laceBlindfold = rows.filter(row => row.stableId === 'wardrobe:眼鏡-eyewear:lace-blindfold');
  assert.deepEqual(laceBlindfold.map(row => row.meta.semantic), [{ family: 'neutral', tags: ['accessory_small'] }]);
  const newItems = rows.filter(row=>Object.hasOwn(jewelry,row.stableId));
  assert.deepEqual(newItems.map(row=>row.stableId),Object.keys(jewelry));
  const performance = rows.filter(row=>row.stableId?.startsWith('character:表情-facial-expression:')).slice(19);
  assert.equal(performance.length,26);
  for (const row of performance) assert.deepEqual(row.meta.semantic.tags,['manual_only']);
  const embroidery = rows.filter(row=>row.stableId?.includes(':embroidery-'));
  assert.equal(embroidery.length,16);
  const special = rows.filter(row=>row.stableId?.startsWith('wardrobe:特殊穿搭-special-outfits:') && !/:\d+$/.test(row.stableId));
  assert.equal(special.length,13);
  assert.equal(added.length,1);assert.equal(companion.length,1);assert.equal(rows.filter(row => row.stableId?.endsWith('lawson-store') || row.stableId?.endsWith('lawson-storefront')).length,2);assert.equal(rows.length-added.length-companion.length-2-reviewedEyes.length-shirts.length-crops.length-walls.length-laceBlindfold.length-newItems.length-performance.length-embroidery.length-special.length,1050);
  assert(rows.every(r=>r.meta && Object.hasOwn(r.meta,'semantic')));
  for(const row of Object.values(source.Negative).flat()){assert(!Object.hasOwn(row.meta.semantic,'tags'));assert(Array.isArray(row.meta.semantic.conflictTags));assert(Array.isArray(row.meta.semantic.useTags));}
  source.Locations[Object.keys(source.Locations)[0]][0].meta.semantic.tags.push('fixture-only');
  getCompiledCatalogForTesting(source);assert.equal(getLockControls(),controls);assert.equal(JSON.stringify(controls),bytes);
});

test('invalid explicit semantic is rejected instead of silently inferring',()=>{
  for(const semantic of [null,[],false,'invalid'])assert.throws(()=>compile({...item(),meta:{semantic}}),/Invalid catalog semantic/);
});
