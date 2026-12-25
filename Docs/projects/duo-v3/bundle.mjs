// 由 build.py 呼叫：node bundle.mjs <webapp> <輸出資料夾>
import {createRequire} from 'node:module';import {pathToFileURL,fileURLToPath} from 'node:url';import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const [web,out]=process.argv.slice(2),{build}=createRequire(web+'/package.json')('esbuild'),here=fileURLToPath(new URL('.',import.meta.url));
// 示範修正：正式引擎用「任何一人穿套裝」判斷兩個人，另一人的衣服顏色會消失。這裡改成各看各的，只影響草圖。
const fixed=()=>{let t=readFileSync(web+'/src/lib/engine.js','utf8');for(const r of ['A','B'])for(const [a,b] of [['top','wardrobeSlots.top'+r],['dress','wardrobeSlots.dress'+r],['bottom','hasBottom'+r]]){const from=`const ${a}${r}Color = !hasOutfitPreset && ${b}`;if(t.split(from).length!==2)throw Error('修正位置不唯一：'+from);t=t.replace(from,()=>`const ${a}${r}Color = !(wardrobeSlots.outfitPreset${r} && !isNoneLikeItem(wardrobeSlots.outfitPreset${r})) && ${b}`)}return t};
await build({plugins:[{name:'fix',setup(b){b.onLoad({filter:/src\/lib\/engine\.js$/},()=>({contents:fixed(),resolveDir:web+'/src/lib'}))}}],entryPoints:[here+'core.js'],bundle:true,minify:true,charset:'utf8',format:'iife',globalName:'Core',define:{'import.meta.env':'{}'},logLevel:'error',outfile:out+'/core.bundle.js'});
const code=readFileSync(out+'/core.bundle.js','utf8'),Core=new Function(code+';return Core')();
const effect=Core.findEffect();Core.W.setEffect(effect);writeFileSync(out+'/effect.json',JSON.stringify(effect));
// 核對：同一份設定，草圖打包後的引擎與正式程式逐字相同（隨機雙人、以及草圖自己的設定）。
const load=p=>import(pathToFileURL(web+'/src/'+p).href),e=await load('lib/engine.js'),o=await load('lib/page1PromptOutputs.js'),{actions}=await load('lib/engine/duoActions.js');
const real=l=>o.buildPage1GenerationPromptCards(e.generatePrompts(1,l,[],{writingVersions:true,random:e.createSeededRandom('duo')})[0]);let n=0;
const same=(l,why)=>{const mine=Core.cards(l);real(l).forEach((r,i)=>{n++;if(r.value!==mine[i].value)throw Error('輸出不同 '+why+' '+r.id)})};
for(const a of actions)same({...e.createEmptyLocks(),subjectCount:'2',duoStudio:{action:a.id,lead:n%2?'A':'B'}},a.id);
let s={p:{A:{},B:{}},action:'stand',lead:'A',position:'',look:'together',fine:{},scene:Core.sceneId('white'),light:Core.lightId(34),...Core.SHOTS[0].set};for(const r of 'AB')s.p[r]={face:Core.OPT.face[0].id,body:Core.OPT.body[0].id,hair:Core.OPT.hair[0].id,hairColor:Core.OPT.hairColor[0].id,w:{}};
const old=t=>!Core.get('action',t.action).fresh&&!Core.get('look',t.look).fresh&&!Core.get('layout',t.layout)?.fresh;let own=0;
while(own<60){s={...s,p:Core.rollOutfits(Core.rollPeople(s.p),'tone'),...Core.roll(s,['action','look','scene','light','framing']).s};const preset=r=>!!Core.W.worn(s.p[r].w,'preset');if(old(s)&&preset('A')===preset('B')){same(Core.locksOf(s),'草圖設定');own++}}
console.log('Prompt 核對',n,'份相同；單品',Core.W.SLOTS.reduce((n,s)=>n+s.items.length,0),'略過',Core.W.SKIPPED,'；bundle KB',code.length>>10);
// 圖片：依正式圖庫的來源順序找。
const j2=f=>JSON.parse(readFileSync(web+'/src/'+f)),j=f=>JSON.parse(readFileSync(web+'/src/features/visualAtlas/'+f+'.json')),V='visual-atlas/',ap=j('appearance'),lk=j('lookImages'),index=JSON.parse(readFileSync(web+'/public/'+V+'v2.0.0/index.json')),hairFiles=JSON.parse(readFileSync(web+'/src/features/page1/hairAtlas.json')),images={};
const natural=id=>index[id]||index[id+'/natural'];const jewel=j2('data/jewelryThumbnails.json'),pool=[...['face','body','skin','hair','hairState','hairColor','scene','light'].flatMap(k=>Core.OPT[k].map(x=>[k,x])),...Core.W.SLOTS.flatMap(s=>s.items.map(x=>[s.id,x])),...Object.values(Core.FACE).map(id=>['face',{id,zh:id}])];const lost=[];
for(const [k,x] of pool){const p=jewel[x.id]?'jewelry/'+jewel[x.id]:ap[x.id]?V+'appearance-v1/hd/'+ap[x.id]+'.webp':lk[x.id]?V+'looks-v1/'+lk[x.id].preview:natural(x.id)?V+'v2.0.0/'+natural(x.id).preview:hairFiles?.[x.id]?V+'hair-v1/hd/'+hairFiles[x.id]:'';if(!p||!existsSync(web+'/public/'+p)){lost.push(k+' '+x.zh);continue}images[x.id]=p}
if(lost.length)console.log('正式版也沒有圖：',lost.join('、'));
writeFileSync(out+'/images.json',JSON.stringify(images));
