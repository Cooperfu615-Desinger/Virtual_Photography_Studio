const ids55=['gpt','grok','ai','grok-imagine','nano-banana-2.1','chest-up-portrait','full-body-character']
const versions55={},notes55=['','','']
let mj55={},note55=0
const cheeks=cat.gesture.filter(x=>x.zh==='雙手托腮')
D.手勢.filter(x=>x.n==='雙手托腮').forEach((x,i)=>x.id=cheeks[i].id)
function writingMenu55(){
 const key=ids55[v],list=Proto.WRITING_VERSIONS[key],select=o('write55')
 select.hidden=!list
 select.replaceChildren(...(list||[]).map(([id,n])=>new Option('V'+id+' · '+n,id)))
 if(versions55[key])select.value=versions55[key]
}
function bulk55(random,clear){
 if(state.capture)return releaseCap()
 for(let k of fields.flat()){
  if(locks[k]||['成品類型','畫面文字'].includes(k))continue
  resetSub(k)
  state[k]=random&&keys[k]&&!['角色卡','特殊角色','固定構圖場景','完整造型色系','特殊上下身配色'].includes(k)?-2:-1
  if(k==='飾品')delete state.J
 }
 if(!clear&&!locks.成品類型)state.成品類型=0
 draft=null;sync()
}
function import55(){
 const {matchedControls}=Proto.parseLocksFromStandardPrompt(o('paste55').value,C)
 let n=0
 for(const {key,option} of matchedControls){
  const k=['skirtId','pantsId'].includes(key)?'下身':Object.keys(keys).find(x=>keys[x]+'Id'===key)
  const i=D[k]?.findIndex(x=>x.id===option?.id)
  if(i>=0&&!locks[k]){state[k]=i;resetSub(k);n++}
 }
 o('back55').close();draft=null;sync();say('已帶入 '+n+' 項')
}
o('temp55').replaceChildren(new Option('不使用模板',''),...Proto.PROMPT_APPENDICES.map(x=>new Option(x.label,x.id)))
function switchNote55(i){
 notes55[note55]=o('notes').value;note55=i;o('notes').value=notes55[i]
 o('notes55').innerHTML=notes55.map((_,j)=>btn('筆記 '+(j+1),'switchNote55('+j+')',j===i)).join('')
}
switchNote55(0)
o('model').onchange=()=>o('advanced55').innerHTML=['畫質<select><option>自動</option><option>高</option></select>','解析度<select><option>2K</option><option>4K</option></select>','生成模式<select><option>一般</option><option>快速</option></select>'][o('model').selectedIndex]
o('model').onchange()
Proto.mount(o('mjRoot'),next=>{mj55=next;if(o('source').options.length)preview()})
// Keep imported and camera-specific context reachable in the capture dialog.
const paintBase55=paintCap
paintCap=function(...args){
 paintBase55(...args)
 if(ck==='framing'){
 const side=o('capSide')
 if(V.captureCompositionSettings(state.cp).grokOnly)side.insertAdjacentHTML('beforeend',btn('套用到五個主輸出','capPick(cf.findIndex(x=>x.id===V.captureCompositionSettings(state.cp).framing))'))
 if(!V.captureCompositionSettings(state.cp).framing||V.captureCompositionSettings(state.cp).framing===cf[0].id)
 side.insertAdjacentHTML('beforeend','<h3>沿用 E 區</h3>'+D.構圖景別.map((x,i)=>/全身鏡頭|牛仔|中景鏡頭/.test(x.n)?btn(x.n,'state.構圖景別='+i+';paintCap()',state.構圖景別===i):'').join(''))
 }
}
