// 草圖核心：Prompt 由正式引擎產生，相容規則沿用正式規則，再補上新增內容的規則。
// bundle.mjs 只替抓拍模組加上三個開關；開關沒開時，輸出與正式程式相同。
import {createEmptyLocks,generatePrompts,getLockControls} from '../../../webapp/src/lib/engine.js';
import {buildPage1GenerationPromptCards} from '../../../webapp/src/lib/page1PromptOutputs.js';
import {getCharacterCardOptions} from '../../../webapp/src/lib/characterCardLab.js';
import {PAGE3_SCENE_CONDITION_OPTIONS} from '../../../webapp/src/lib/page3WorldScene.js';
import * as capture from '../../../webapp/src/lib/observationCaptureMode.js';
import {ACTIONS,LIGHTS,POSITIONS,DISCOVERIES,PEOPLE_TEXT,SHOTS} from './new-content.mjs';
export {SHOTS};
export const CARDS=getCharacterCardOptions(getLockControls()).map(c=>({id:c.id,zh:c.label,image:c.primaryReferenceImage}));
export const CROWDS=PAGE3_SCENE_CONDITION_OPTIONS.crowd.filter(c=>c.id);
export const FRAMINGS=capture.CAPTURE_FRAMING_OPTIONS.filter(o=>o.id),SIZES=capture.CAPTURE_SUBJECT_SIZE_OPTIONS;
const FRESH={action:ACTIONS,lighting:LIGHTS,position:POSITIONS,discovery:DISCOVERIES};
export const OPT={};
for(const g of capture.CAPTURE_GROUPS){const add=(FRESH[g.key]||[]).map(o=>({...o,fresh:true}));if(add.length)g.options=g.key==='action'?[...add,...g.options]:[...g.options,...add];OPT[g.key]=g.options}
export const KEYS=Object.keys(OPT),get=(k,id)=>OPT[k].find(o=>o.id===id);
const OUTDOOR_SEAT=['park-bench-reading','park-bench-sandwich'],MOVING=['walking-through','turning-back'];
const seated=a=>a.seated||a.id.startsWith('seated-'),moving=a=>a.moving||MOVING.includes(a.id);
const focusedOld=['checking-phone','browsing-shelf','leaning-on-rail'],focused=a=>a.focused||focusedOld.includes(a.id);
const no=(o,list)=>o&&!list.includes(o.id);
// 新增內容的規則。s 是選項物件，可以只有一部分。
function freshConflict({scene,action,discovery,position,foreground,lens,lighting,texture}){
 for(const [o,label] of [[action,'動作'],[position,'位置'],[lighting,'光線']])if(o?.fresh&&scene&&!o.scenes.includes(scene.id))return `「${scene.zh}」不適合這個${label}`;
 if(action&&discovery&&focused(action)&&discovery.id!=='unaware'&&(action.fresh||discovery.fresh))return '這個動作要專心做，不適合注意到鏡頭';
 if(action?.lights&&no(lighting,action.lights))return '撐傘要搭配雨天或雨後的光線';
 if(lighting?.id==='rainy-daylight'&&action&&OUTDOOR_SEAT.includes(action.id))return '雨天不適合坐在戶外長椅';
 if(position?.fresh){
  if(no(lens,position.lenses))return '這個位置不適合這顆鏡頭';
  if(no(foreground,position.foregrounds||['none','passing-silhouette']))return '這個位置前面不會有這種遮擋';
  if(texture?.id==='reflection-interference')return '這個位置沒有玻璃反射';
  if(position.moving&&action&&!moving(action))return '並肩同行要搭配走動的動作';
  if(position.seated&&action&&!seated(action))return '同桌對面要搭配坐著的動作';
 }
 if(texture?.id==='minor-motion-blur'&&action?.fresh&&!action.moving)return '動態模糊要搭配走動或整理的動作';
 return '';
}
export function conflict(s){const old={...s};for(const k in old)if(old[k]?.fresh)delete old[k];return freshConflict(s)||capture.captureConflict(old)}
export const toItems=sel=>Object.fromEntries(Object.entries(sel).map(([k,id])=>[k,get(k,id)]));
// 景別、人潮與八個欄位之間的限制。
export function extraConflict(sel,{framing,crowd}={}){
 if(sel.position==='across-the-table'&&framing==='full')return '同桌對面拍不到全身';
 if(sel.foreground==='passing-silhouette'&&crowd==='empty')return '沒有其他人時，不會有路人經過';
 return '';
}
const COST={scene:9,action:4,lighting:2,position:2,foreground:1,lens:1,texture:1,discovery:1};
const ORDER=['scene','action','position','lighting','foreground','lens','texture','discovery'];
// 套用 force，其他項目盡量不動；cost 是被迫更換的代價。roll 裡的欄位改為隨機抽，而且盡量抽到不同的。
export function solve(sel,force={},pins=[],{roll=[],extra={},random=Math.random}={}){
 const hard={...Object.fromEntries(pins.map(k=>[k,sel[k]])),...force},chosen={};let best=null,bestCost=Infinity;
 if(conflict(toItems(hard))||extraConflict(hard,extra))return null;
 const lists=Object.fromEntries(ORDER.map(k=>{
  if(hard[k])return [k,[[get(k,hard[k]),0]]];
  const weight=o=>k==='action'&&!MOVING.includes(o.id)&&(o.fresh||!['checking-phone','adjusting-hair','holding-drink','waiting-in-place','adjusting-clothing'].includes(o.id))?3:1;
  const shuffled=OPT[k].map(o=>[o,random()**(1/weight(o))]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  if(roll.includes(k))return [k,shuffled.map((o,i)=>[o,(o.id===sel[k]?99:0)+i*.02])];
  return [k,[...shuffled.filter(o=>o.id===sel[k]).map(o=>[o,0]),...shuffled.filter(o=>o.id!==sel[k]).map((o,i)=>[o,COST[k]+i*.0001])]];
 }));
 let steps=0;
 (function walk(i,cost){
  if(cost>=bestCost||steps++>30000)return;
  if(i===ORDER.length){best=Object.fromEntries(ORDER.map(k=>[k,chosen[k].id]));bestCost=cost;return}
  const k=ORDER[i];
  for(const [o,c] of lists[k]){if(cost+c>=bestCost)break;chosen[k]=o;if(!conflict(chosen)&&!extraConflict(Object.fromEntries(Object.entries(chosen).map(([a,b])=>[a,b.id])),extra))walk(i+1,cost+c);delete chosen[k]}
 })(0,0);
 return best&&{sel:Object.fromEntries(KEYS.map(k=>[k,best[k]])),changed:KEYS.filter(k=>!(k in force)&&best[k]!==sel[k])};
}
export function cards(card,profile){const p=generatePrompts(1,{...createEmptyLocks(),subjectCount:'1',characterProfileId:card,captureMode:'observation',observationCapture:{version:1,seed:1,...profile}})[0];return buildPage1GenerationPromptCards(p).map(({id,title,value})=>({id,title,value}))}
export function prompts({card,sel,framing='',size='',crowd=''}){
 const c=CROWDS.find(o=>o.id===crowd),people=c&&(c.withPerson||c.en);
 // Z-Image 只保留場景前幾個片段，所以人潮緊接在場景名稱後面。
 globalThis.SKETCH={checked:true,scene:c?(text,id)=>{for(const cut of PEOPLE_TEXT[id]||[])text=text.replace(cut,'');return /^[^,]* with /.test(text)?text.replace(' with ',` with ${people}, `):text.replace(', ',` with ${people}, `)}:undefined};
 try{return cards(card,{selected:sel,fixed:Object.fromEntries(KEYS.map(k=>[k,true])),framing,subjectSize:size})}finally{globalThis.SKETCH=undefined}
}
