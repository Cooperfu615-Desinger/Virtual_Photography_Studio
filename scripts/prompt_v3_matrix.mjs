import {catalogFor,changeModel} from '../webapp/src/lib/engine/performanceCatalog.js'
import {preparePerformance} from '../webapp/src/lib/engine/performanceProjection.js'
import {getLockControls} from '../webapp/src/lib/engine.js'
import {buildDllWritingSources,WRITING_VERSIONS} from '../webapp/src/lib/promptWritingVersions.js'
import {wardrobeLocks,renderWardrobe} from './wardrobe_visibility_matrix.mjs'
const controls=getLockControls(),c=catalogFor(controls),base=wardrobeLocks({framingId:'中景鏡頭 (Medium Shot)',orbitId:'正面 0 度'},{specifiedActionId:'specified-standing-natural'})
function run(patch,extra={}){
const l=changeModel({...base,...extra},'single',patch,c),m=preparePerformance(l,controls).single
const {prompt}=renderWardrobe(l,'b-position-review-20261217',{writingVersions:true})
let t={}
for(const r of buildDllWritingSources(prompt,{})){t[r.id]=r.value;for(const [v] of WRITING_VERSIONS[r.id]?.slice(1)||[])t[r.id+v]=r.writingTexts[v]}
return [m,t,prompt]}

const patch={expression:{id:'character:表情-facial-expression:puffed-cheeks'},head:{id:'head-v2-5',pitch:40,studio:true},gaze:{id:'look-v2-0-1',moodId:'gaze-mood-022',studio:true}}
const j={jewelry:{single:{neck2:{id:'wardrobe:頸部-neck-accessories:skull-charm'}}}}
const [m,t]=run({...patch,gesture:{id:'gesture-v2-d01',placeSign:'by her face'}},j),[,b]=run(patch,j)

import assert from 'node:assert/strict'
assert.ok(m.active.gesture)
assert.equal(Object.keys(t).length,13)
const missing=[],misplaced=[]
for(const [key,text] of Object.entries(t)){
  assert.ok(text,key)
  const indices=['cheeks puffed','chin lowered','eyes looking','magnetic','left hand making a v sign','skull'].map(token=>text.toLowerCase().indexOf(token))
  if(text===b[key])missing.push(key)
  if(indices.some((pos,i)=>pos<0||i&&pos<=indices[i-1]))misplaced.push(key)
}
console.log({missing,misplaced})
if(!process.argv.includes('--diagnose')){
  assert.deepEqual(missing,[])
  assert.deepEqual(misplaced,[])
}

import {getReferencePersonPreview} from '../webapp/src/lib/referencePersonPreview.js'
function checkVersions(prompt,count,check){
  let n=0
  for(const r of buildDllWritingSources(prompt,{})){
    for(const [v] of WRITING_VERSIONS[r.id]||[['default']]){
      const value=v==='default'?r.value:r.writingTexts[v]
      check(value,r.id+v)
      n++
    }
  }
  assert.equal(n,count)
}
const [, ,original]=run({gesture:{id:'gesture-v2-d01',placeSign:'by her face'}},j)
checkVersions(getReferencePersonPreview(original),13,(text,key)=>{
  assert.equal(text.match(/left hand making a V sign/gi)?.length,1,key)
  assert.doesNotMatch(text,/skull pendant/i)
})
for(const position of ['left','right']){
  const duo=changeModel(changeModel({subjectCount:'2',duoStudio:{position}},'A',{gesture:{id:'gesture-v2-d01',placeSign:'by her face'}},c),'B',{head:{id:'head-v2-7'}},c)
  const {prompt}=renderWardrobe(duo,'v3-duo',{writingVersions:true})
  checkVersions(prompt,11,(text,key)=>{
    assert.match(text,/Woman 1: her left hand making a V sign/i,key)
    assert.match(text,/Woman 2: head turned 35/i,key)
    assert.equal(text.match(/making a V sign/gi)?.length,1,key)
  })
}

import {serializeFavoritePrompt,deserializeFavoritePrompt} from '../webapp/src/features/saved-cards/cardCodec.js'
import {buildLocksFromPrompt} from '../webapp/src/lib/engine.js'
const [,coffee,source]=run({...patch,gesture:{id:'gesture-v2-g01'},prop:{id:'hand-hold-iced-coffee',use:'at her hip'}},{jewelry:{single:{...j.jewelry.single,left:{id:'wardrobe:耳環-earrings:butterfly-stud'},right:{id:'none'}}}})
for(const [key,text] of Object.entries(coffee)){
  assert.equal(text.match(/left hand lightly touching/gi)?.length,1,key)
  if(key==='chest-up-portrait')assert.doesNotMatch(text,/iced coffee/i)
  else assert.equal(text.match(/right hand holding a clear cup of iced coffee/gi)?.length,1,key)
  assert.ok(text.toLowerCase().indexOf('left hand')<text.toLowerCase().indexOf('skull'),key)
}
const restored=deserializeFavoritePrompt(serializeFavoritePrompt(source))
assert.equal(restored.grokPrompt,source.grokPrompt)
assert.equal(buildLocksFromPrompt(restored).performance.single.prop.id,'hand-hold-iced-coffee')
