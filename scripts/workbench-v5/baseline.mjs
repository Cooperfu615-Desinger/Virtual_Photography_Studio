import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {createEmptyLocks,getLockControls,generatePrompts,createSeededRandom} from '../../webapp/src/lib/engine.js'
import {buildPage1GenerationPromptCards} from '../../webapp/src/lib/page1PromptOutputs.js'
import {WRITING_VERSIONS,applyWritingVersions} from '../../webapp/src/lib/promptWritingVersions.js'
import {CAPTURE_GROUPS,resolveCapture} from '../../webapp/src/lib/observationCaptureMode.js'
import {actions} from '../../webapp/src/lib/engine/duoActions.js'
const digest=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex')
const controls=getLockControls()
const base=createEmptyLocks()
const data={controls:digest(controls.map(c=>[c.key,c.options?.map(o=>o.id)])),actions:digest(actions),captureGroups:digest(CAPTURE_GROUPS)}
Math.random=createSeededRandom('capture-v5')
const fixed=Object.fromEntries(CAPTURE_GROUPS.map(g=>[g.key,true]))
const selected=resolveCapture({selected:{scene:'cafe-corner',action:'holding-drink'},fixed:{scene:true,action:true}}).profile.selected
const characterProfileId=controls.find(c=>c.key==='characterProfileId').options.find(x=>x.zh!=='全無'&&x.id!=='random').id
for(const [name,settings] of Object.entries({single:{},duo:{subjectCount:'2'},capture:{captureMode:'observation',characterProfileId,observationCapture:{fixed,selected}}})){
 const random=createSeededRandom('workbench-v5-'+name)
 const [p]=generatePrompts(1,{...base,...settings},[],{random,writingVersions:true})
 const cards=buildPage1GenerationPromptCards(p).filter(x=>x.value)
 console.error(name,cards.length);assert.ok(cards.length>=5)
 data[name]=Object.fromEntries(cards.map(x=>[x.id,digest(x.value)]))
 for(const [id,versions] of Object.entries(WRITING_VERSIONS))for(const [v] of versions){
 const card=buildPage1GenerationPromptCards(applyWritingVersions(p,{[id]:v})).find(x=>x.id===id)
 assert.ok(card.value)
 data[name][id+v]=digest(card.value)
 }
}
if(process.argv.includes('--print'))console.log(JSON.stringify(data,null,2))
else assert.deepEqual(data,JSON.parse(readFileSync(new URL('./baseline.json',import.meta.url))))
