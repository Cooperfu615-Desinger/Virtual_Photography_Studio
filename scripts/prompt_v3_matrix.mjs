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
  const indices=['cheeks puffed','chin lowered','eyes looking','magnetic','left hand forming a v','skull'].map(token=>text.toLowerCase().indexOf(token))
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
  assert.equal(text.match(/left hand forming a V/gi)?.length,1,key)
  assert.doesNotMatch(text,/skull pendant/i)
})
for(const position of ['left','right']){
  const duo=changeModel(changeModel({subjectCount:'2',duoStudio:{position}},'A',{gesture:{id:'gesture-v2-d01',placeSign:'by her face'}},c),'B',{head:{id:'head-v2-7'}},c)
  const {prompt}=renderWardrobe(duo,'v3-duo',{writingVersions:true})
  checkVersions(prompt,11,(text,key)=>{
    assert.match(text,/Woman 1: her left hand forming a V/i,key)
    assert.match(text,/Woman 2: head turned 35/i,key)
    assert.equal(text.match(/forming a V/gi)?.length,1,key)
  })
}

import {serializeFavoritePrompt,deserializeFavoritePrompt} from '../webapp/src/features/saved-cards/cardCodec.js'
import {buildLocksFromPrompt} from '../webapp/src/lib/engine.js'
const [,coffee,source]=run({...patch,gesture:{id:'gesture-v2-g01'},prop:{id:'hand-hold-iced-coffee',use:'at her hip'}},{jewelry:{single:{...j.jewelry.single,left:{id:'wardrobe:耳環-earrings:butterfly-stud'},right:{id:'none'}}}})
for(const [key,text] of Object.entries(coffee)){
  assert.equal(text.match(/tip of her left index finger lightly touching/gi)?.length,1,key)
  if(key==='chest-up-portrait')assert.doesNotMatch(text,/iced coffee/i)
  else assert.equal(text.match(/right hand holding a clear cup of iced coffee/gi)?.length,1,key)
  assert.ok(text.toLowerCase().indexOf('tip of her left index finger')<text.toLowerCase().indexOf('skull'),key)
}
const restored=deserializeFavoritePrompt(serializeFavoritePrompt(source))
assert.equal(restored.grokPrompt,source.grokPrompt)
assert.equal(buildLocksFromPrompt(restored).performance.single.prop.id,'hand-hold-iced-coffee')

const targets={
  topId:'wardrobe:上身-tops:襯衫:1',outerwearId:'wardrobe:外套-outerwear:連帽外套:2',
  eyewearId:'wardrobe:眼鏡-eyewear:粗框眼鏡:1',
  jewelry:{single:{...j.jewelry.single,left:{id:'wardrobe:耳環-earrings:butterfly-stud'},
    neck1:{id:'wardrobe:頸部-neck-accessories:金屬細頸圈:1'},
    neck3:{id:'wardrobe:頸部-neck-accessories:多條層疊的金項鏈:3'},
    belt:{id:'wardrobe:腰部配件-waist-accessories:eyelet-belt'},
    waist:{id:'wardrobe:腰部配件-waist-accessories:雙層銀鏈水晶腰鍊:3'},
    pants:{id:'wardrobe:腰部配件-waist-accessories:thin-trouser-chain'},
    body:{id:'wardrobe:腰部配件-waist-accessories:fine-y-body'}}}
}
for(const o of c.gesture.filter(x=>x.id.startsWith('gesture-v2-'))){
  const extra={...targets}
  if(o.code==='F02')extra.outerwearId='wardrobe:外套-outerwear:龐克皮衣:3'
  if(o.code==='F03')extra.topId=base.topId
  if(o.code==='F05')Object.assign(extra,{pantsId:'none',skirtId:'wardrobe:裙裝-skirts:百褶短裙:5'})
  if(o.code==='F08')extra.topId='wardrobe:上身-tops:棉質細肩背心:7'
  if(o.scope?.startsWith('lying-'))extra.specifiedActionId=controls.find(x=>x.key==='specifiedActionId').options.find(x=>x.orientationId===o.scope)?.id
  const [model,outputs]=run({gesture:{id:o.id}},extra)

  if(['H01','H02','H03','H04'].includes(o.code)){
    assert.ok(model.paused.gesture,o.id)
    assert.equal(model.fragments.gesture,undefined)
    continue
  }
  assert.ok(model.fragments.gesture,o.id)
  for(const [key,value] of Object.entries(outputs)){
    const cropped=key==='chest-up-portrait'&&['A01','A02','A03','A07','A08','F05','G07','G08','G09','G10'].includes(o.code)
    const occurrences=value.toLowerCase().split(model.fragments.gesture.toLowerCase()).length-1
    assert.equal(occurrences,cropped?0:1,o.id+' '+key)
  }
}
for(const item of c.expression.filter(x=>x.code&&!x.original)){
  const [,outputs]=run({expression:{id:item.id}})
  for(const [key,value] of Object.entries(outputs)){
    assert.ok(value.toLowerCase().includes(item.en.toLowerCase().replace(/\.$/,'')),item.id+' '+key)
  }
}
