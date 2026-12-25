// 由 build.py 呼叫：node bundle.mjs <webapp> <輸出資料夾>
import {createRequire} from 'node:module';import {pathToFileURL,fileURLToPath} from 'node:url';import {readFileSync,writeFileSync} from 'node:fs';import * as N from './new-content.mjs';
const [web,out]=process.argv.slice(2),{build}=createRequire(web+'/package.json')('esbuild'),here=fileURLToPath(new URL('.',import.meta.url));
const PATCH=[['export function captureConflict(s) {\n','export function captureConflict(s) {\n  if (globalThis.SKETCH?.checked) return \'\';\n'],
 ['const sceneText = s.scene.en + (','const sceneText = (globalThis.SKETCH?.scene?.(s.scene.en, s.scene.id) ?? s.scene.en) + ('],
 ['return (s.scene.chestEn || s.scene.en)\n','return (globalThis.SKETCH?.scene?.(s.scene.chestEn || s.scene.en, s.scene.id) ?? (s.scene.chestEn || s.scene.en))\n']];
const patched=()=>{let s=readFileSync(web+'/src/lib/observationCaptureMode.js','utf8');for(const [a,b] of PATCH){if(s.split(a).length!==2)throw Error('改寫位置不唯一：'+a);s=s.replace(a,()=>b)}return s};
await build({entryPoints:[here+'core.js'],bundle:true,minify:true,charset:'utf8',format:'iife',globalName:'Core',define:{'import.meta.env':'{}'},logLevel:'error',outfile:out+'/core.bundle.js',
 plugins:[{name:'patch',setup(b){b.onLoad({filter:/lib\/observationCaptureMode\.js$/},()=>({contents:patched(),resolveDir:web+'/src/lib'}))}}]});
let code=readFileSync(out+'/core.bundle.js','utf8');writeFileSync(out+'/core.bundle.js',code);
// 核對：沒有開啟草圖開關時，七種輸出與正式程式逐字相同。
const load=p=>import(pathToFileURL(web+'/src/'+p).href),e=await load('lib/engine.js'),o=await load('lib/page1PromptOutputs.js'),m=await load('lib/observationCaptureMode.js');
const Core=new Function(code+';return Core')();let prev=m.resolveCapture({seed:5}).profile,n=0;
for(let i=0;i<150;i++){prev=m.rerollCapture(prev).profile;const card=Core.CARDS[i%Core.CARDS.length].id,p={...prev,framing:['full','cowboy','waist','chest'][i%4],subjectSize:['','environment','large'][i%3]};
 const real=o.buildPage1GenerationPromptCards(e.generatePrompts(1,{...e.createEmptyLocks(),subjectCount:'1',characterProfileId:card,captureMode:'observation',observationCapture:p})[0]),mine=Core.cards(card,p);
 real.forEach((r,j)=>{n++;const clean=t=>t.replace(/--seed \d+/g,'');if(clean(r.value)!==clean(mine[j].value))throw Error('輸出不同 '+card+' '+r.id)})}
// 草圖自己的寫法（八項全部固定）也要和正式程式相同；只用現有內容、不選人潮。
for(let i=0;i<60;i++){prev=m.rerollCapture(prev).profile;const card=Core.CARDS[i%33].id;const real=o.buildPage1GenerationPromptCards(e.generatePrompts(1,{...e.createEmptyLocks(),subjectCount:'1',characterProfileId:card,captureMode:'observation',observationCapture:{...prev,framing:'full'}})[0]),mine=Core.prompts({card,sel:prev.selected,framing:'full'});
 if(Core.conflict(Core.toItems(prev.selected)))throw Error('草圖規則擋掉了現有組合');real.forEach((r,j)=>{n++;const clean=t=>t.replace(/--seed \d+/g,'');if(clean(r.value)!==clean(mine[j].value))throw Error('草圖輸出不同 '+r.id)})}
console.log('Prompt 核對',n,'份相同；bundle KB',code.length>>10);
const V='visual-atlas/v2.0.0/',index=JSON.parse(readFileSync(web+'/public/'+V+'index.json')),images={};
for(const s of m.CAPTURE_GROUPS[0].options){const k=s.sourceLocationId||N.BORROW[s.id];if(!index[k])throw Error('缺圖 '+s.id);images[s.id]=V+index[k].preview}
for(const c of Core.CARDS)images[c.id]=c.image;writeFileSync(out+'/images.json',JSON.stringify(images));
