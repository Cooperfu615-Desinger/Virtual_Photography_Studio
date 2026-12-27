// 由 build.py 呼叫：node bundle.mjs <webapp> <輸出資料夾>。只讀正式程式。
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import {readFileSync,writeFileSync} from 'node:fs';
import * as C from './content.mjs';
const [web,out]=process.argv.slice(2);const {build}=createRequire(web+'/package.json')('esbuild');const load=p=>import(pathToFileURL(web+'/src/'+p).href);
const engine=await load('lib/engine.js'),scene=await load('lib/page3WorldScene.js');
const styles=engine.getPhotographyStyleOptions().map(({id,zh,en,meta})=>({id,zh,en,meta}));
const stub=`const S=${JSON.stringify(styles)},T=${JSON.stringify(Object.fromEntries(styles.map(s=>[s.id,engine.buildPhotographyStylePrompt(s)])))};
export const getPhotographyStyleOptions=()=>S;export const buildPhotographyStylePrompt=s=>s?.id?T[s.id]??'':'';`;
// 唯一的改寫：把新光線接進環境光清單。
const MARK="{ id: 'hazy-summer-heat', zh: '夏季霧熱空氣', en: 'hazy summer heat' },";
const source=()=>{const s=readFileSync(web+'/src/lib/page3WorldScene.js','utf8');if(s.split(MARK).length!==2)throw Error('改寫位置不唯一');
 return s.replace(MARK,()=>MARK+C.LIGHTS.map(({id,zh,en})=>JSON.stringify({id,zh,en})+',').join(''));};
await build({stdin:{contents:`export * from './lib/page3WorldScene.js';`,resolveDir:web+'/src'},bundle:true,minify:true,charset:'utf8',format:'iife',globalName:'Engine',outfile:out+'/engine.js',
 plugins:[{name:'stub',setup(b){b.onResolve({filter:/\/engine\.js$/},()=>({path:'engine',namespace:'stub'}));b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:stub}));b.onLoad({filter:/lib\/page3WorldScene\.js$/},()=>({contents:source(),resolveDir:web+'/src/lib'}));}}]});
// 人物資料：角色卡用原裝造型，工作台用固定種子的範例；兩者都不帶動作與表情。
const card=await load('lib/characterCardLab.js'),studio=await load('features/page2/characterStudio.js'),person=await load('lib/page3Person.js');
const cards=card.getCharacterCardOptions(engine.getLockControls()),empty=studio.normalizeStudio(null);
const CARDS=cards.map(c=>{const profile=card.normalizeCharacterCardVariant({...card.createEmptyCharacterCardVariant(cards),characterProfileId:c.id},cards);
 const {text,label}=card.buildCharacterCardScenePerson(studio.composeCharacter(cards,profile,studio.lookOf(empty,c.id)).bundle);
 return {id:c.id,label,text,image:c.primaryReferenceImage||''};});
const sample=engine.generatePrompts(1,engine.createEmptyLocks(),[],{random:engine.createSeededRandom(2)});
const WORKBENCH=person.readScenePersonSnapshot(sample.prompts?.[0]??sample[0]).text;
writeFileSync(out+'/cards.json',JSON.stringify(CARDS.map(c=>[c.id,c.image])));
const code=readFileSync(out+'/engine.js','utf8')+`;const C=${JSON.stringify(C)},CARDS=${JSON.stringify(CARDS.map(({image,...c})=>c))},WORKBENCH=${JSON.stringify(WORKBENCH)};`;writeFileSync(out+'/engine.js',code);
// 核對：沒選新光線時，打包後的 Prompt 與正式程式逐字相同（含人物）。
const P=new Function(code+';return Engine')(),names=['buildPage3WorldScenePrompt','buildPage3WorldSceneCinematicPrompt','buildPage3WorldSceneWorldPrompt'];let n=0;
for(const [key,list] of [['worldLocation',P.WORLD_SCENE_LOCATIONS],['specialLocation',P.SPECIAL_SCENE_LOCATIONS]])for(const l of list)for(const person of [undefined,{source:'default'}])for(const b of names){
 const p={...scene.createEmptyPage3WorldSceneProfile(),[key]:l.id,ambientLight:'golden-hour',person};n++;if(P[b](p)!==scene[b](p))throw Error('不一致 '+l.id);}
// 核對：新選項的地點 ID 都存在，新句子真的寫得進去。
const ids=new Set([...P.WORLD_SCENE_LOCATIONS,...P.SPECIAL_SCENE_LOCATIONS].map(l=>l.id));
for(const o of [...C.ACTIONS,...C.LIGHTS])for(const id of o.at||[])if(!ids.has(id))throw Error('沒有這個地點 '+id);
for(const a of C.ACTIONS){const t=P.buildPage3WorldScenePrompt({worldLocation:a.at?.[0]?.startsWith('special-')?'':a.at?.[0]||'taipei-dihua-arcade-red-brick',specialLocation:a.at?.[0]?.startsWith('special-')?a.at[0]:'',person:{source:'default',}, });if(!t)throw Error(a.id);}
for(const l of C.LIGHTS){const at=l.at?.[0];if(!P.buildPage3WorldScenePrompt({specialLocation:at||'',worldLocation:at?'':'taipei-dihua-arcade-red-brick',ambientLight:l.id}).toLowerCase().includes(l.en))throw Error('光線沒寫入 '+l.id);}
console.log('核對通過：現行輸出相同',n,'次；動作',C.ACTIONS.length,'光線',C.LIGHTS.length);
