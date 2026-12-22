// Build the external, standalone prototype from the approved V5.4 HTML.
import {build} from '../../webapp/node_modules/esbuild/lib/main.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const file=process.argv[2]
let html=readFileSync(file,'utf8')
if(!html.includes('V5.4 互動原型')||!html.includes('var lz=new WeakMap,cz=new WeakMap')) throw Error('Expected V5.4')
const result=await build({stdin:{resolveDir:resolve('webapp/src'),loader:'jsx',contents:`
import React from 'react'
import {createRoot} from 'react-dom/client'
import MJ from './components/MidjourneyParameterControls.jsx'
import {normalizeMidjourneyParameterDraft as normalize} from './features/page1/midjourneyParameterUi.js'
export {WRITING_VERSIONS,applyWritingVersions,registerWritingVersions} from './lib/promptWritingVersions.js'
export {appendOutputInstruction,PROMPT_APPENDICES} from './lib/promptAppendices.js'
export {parseLocksFromStandardPrompt} from './features/saved-cards/cardCodec.js'
export function mount(el,change){
 let root=createRoot(el),settings=normalize({})
 function draw(update){settings=normalize(typeof update==='function'?update(settings):update);root.render(<MJ settings={settings} onChange={draw}/>);change(settings)}
 draw(settings)
}`},jsx:'automatic',outfile:"offline.js",bundle:true,minify:true,write:false,globalName:'Proto',define:{'import.meta.env.BASE_URL':'"/"'}})
function replace(from,to){
 if(!html.includes(from))throw Error(from)
 html=html.replace(from,()=>to)
}
replace("V.generatePrompts(1,l)","V.generatePrompts(1,l,[],{writingVersions:true})")
replace('var lz=new WeakMap','var lz=window.writing55=new WeakMap')
replace('let t=cardsOut.find','Proto.registerWritingVersions(generated,writing55.get(generated.structured));let t=V.buildPage1GenerationPromptCards(Proto.applyWritingVersions(generated,versions55)).find')
replace("return t+(extraText&&o('appendix').value.trim()?'", "if(extraText)return Proto.appendOutputInstruction({id:ids55[i],value:t},o('temp55').value,{referencePerson:o('ref55').checked,customEnabled:true,customText:o('appendix').value});return t+(extraText&&o('appendix').value.trim()?'")
replace("l.mjStylize=+o('styleN').value","Object.assign(l,mj55)")
replace('prepared(by[key])',"prepared(by[state.duo&&key==='bottomRiseId'?'bottomRise'+state.role+'Id':key])")
replace('function paintPreview(){setSources();','function paintPreview(){setSources();writingMenu55();')
replace('<details class=sec><summary>F　MJ 參數設定</summary>', '<button onclick="o(\'mj55\').showModal()">F　MJ 參數設定 ↗</button><details hidden><summary>舊設定</summary>')
replace('<div id=summary>',`<details><summary>更多操作</summary><div class=wrap><button onclick="bulk55(true)">全部隨機</button><button onclick="bulk55(false)">全部全無</button><button onclick="bulk55(false,true)">清除可選欄位</button><button onclick="o('back55').showModal()">回填 Prompt</button></div></details><div id=summary>`)
replace('<div class=act54>', '<select id=write55 aria-label="寫法" onchange="versions55[ids55[v]]=this.value;preview()"></select><div class=act54>')
replace('<textarea id=appendix',`<label><input type=checkbox style="width:auto" id=ref55 onchange="preview()"> 參考圖人物與穿搭</label><select id=temp55 onchange="preview()"></select><button onclick="o('ref55').checked=false;o('temp55').value=o('appendix').value='';preview()">清除附加</button><textarea id=appendix`)
replace('<textarea rows=3 id=notes',`<div id=notes55 class=row></div><button onclick="copyText(o('notes').value)">複製筆記</button><textarea rows=3 id=notes`)
replace('<div class=line><label>比例',`<details><summary>模型設定 · 離線示範</summary><div id=advanced55></div><label>參考圖片<input type=file accept="image/*"></label><label>Seed<input type=number placeholder="隨機"></label><button onclick="view('完整版交接預覽',esc(promptFor(+o('source').value,true)))">預覽帶入完整版</button></details><div class=line><label>比例`)
replace('</main>',`</main><dialog id=mj55><button onclick="o('mj55').close()">完成</button><div id=mjRoot></div></dialog><dialog id=back55><h2>回填 Prompt · 單人欄位試用</h2><textarea id=paste55 rows=8></textarea><button onclick="o('back55').close()">取消</button><button onclick="import55()">套用可辨識欄位</button></dialog>`)
replace('</style>',`#mj55,#back55{padding:20px;overflow:auto;width:min(800px,95vw)}#mj55 button:first-child{margin-bottom:8px}#mj55 input{max-width:100%}.mj-parameter-option-active{background:#def;color:#0648ab}#mjRoot>*,#mjRoot details{margin:14px auto}#mjRoot summary{padding:10px;background:#f1f6ff}</style>`)
const i=html.lastIndexOf('<script>')
html=html.slice(0,i)+'<script>'+result.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>'+html.slice(i)
replace("o('source').innerHTML=outputs",readFileSync(new URL('./prototype-ui.js',import.meta.url),'utf8')+"\no('source').innerHTML=outputs")
writeFileSync(process.argv[3],html.replaceAll('V5.4','V5.5'))
