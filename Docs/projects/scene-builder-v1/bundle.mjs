// 由 build.py 呼叫：node bundle.mjs <webapp> <輸出資料夾>
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import {readFileSync,writeFileSync} from 'node:fs';import {POSITION_ZH,NEW_FIELDS,NEW_PLACES} from './new-content.mjs';
const [web,out]=process.argv.slice(2);const {build}=createRequire(web+'/package.json')('esbuild');const load=p=>import(pathToFileURL(web+'/src/'+p).href);
const engine=await load('lib/engine.js'),scene=await load('lib/page3WorldScene.js'),{worldSource}=await load('features/visualAtlas/catalog.js');
const styles=engine.getPhotographyStyleOptions().map(({id,zh,en,meta})=>({id,zh,en,meta}));
// 只用到風格清單與風格文字，所以用預先算好的結果取代整個引擎。
const stub=`const S=${JSON.stringify(styles)},T=${JSON.stringify(Object.fromEntries(styles.map(s=>[s.id,engine.buildPhotographyStylePrompt(s)])))},D=${JSON.stringify(engine.buildPhotographyStylePrompt({id:'',zh:'未指定',en:''}))};
export const getPhotographyStyleOptions=()=>S;export const buildPhotographyStylePrompt=s=>!s?'':s.id?T[s.id]??'':D;`;
// 草圖用的改寫：讀 globalThis.SKETCH 的位置、天氣、季節、人潮；沒有設定時輸出必須與正式程式逐字相同。
const X='globalThis.SKETCH?.',PATCH=[
 ["return location[mode.positionKey]?.[0] || '';",`return location[mode.positionKey]?.[${X}position ?? 0] || location[mode.positionKey]?.[0] || '';`],
 ['const rendering = cleanJoin([imagingStyle?.en, ambientLight?.en]);',`const rendering = cleanJoin([imagingStyle?.en, ambientLight?.en, ${X}season, ${X}weather]);`],
 ["    if (ruin && note.startsWith('incidental pedestrians')) return [];",`    if ((ruin || ${X}crowd) && note.startsWith('incidental pedestrians')) return [];`],
 ['  if (location?.framing) {\n    if (location.framing.incidentalWalkers',`  if (${X}crowd) notes.push(person ? ${X}crowdWithPerson : ${X}crowd);\n  else if (location?.framing) {\n    if (location.framing.incidentalWalkers`],
 ['    imagingStyle?.en,\n    ambientLight?.en,\n  ]);',`    imagingStyle?.en,\n    ambientLight?.en,\n    ${X}season,\n    ${X}weather,\n    ${X}crowdWithPerson,\n  ]);`],
];
const patched=()=>{let s=readFileSync(web+'/src/lib/page3WorldScene.js','utf8');for(const [a,b] of PATCH){if(s.split(a).length!==2)throw Error('改寫位置不唯一：'+a);s=s.replace(a,()=>b)}return s};
await build({stdin:{contents:`export * from './lib/page3WorldScene.js';`,resolveDir:web+'/src'},bundle:true,minify:true,charset:'utf8',format:'iife',globalName:'Engine',outfile:out+'/scene.bundle.js',
 plugins:[{name:'stub',setup(b){b.onResolve({filter:/\/engine\.js$/},()=>({path:'engine',namespace:'stub'}));b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:stub}));b.onLoad({filter:/lib\/page3WorldScene\.js$/},()=>({contents:patched(),resolveDir:web+'/src/lib'}));b.onLoad({filter:/data\/page3WorldScenes\.js$/},()=>({contents:readFileSync(web+'/src/data/page3WorldScenes.js','utf8')+`\nSPECIAL_SCENE_LOCATIONS.push(...${JSON.stringify(NEW_PLACES.map(p=>p.data))});`,resolveDir:web+'/src/data'}))}}]});
let code=readFileSync(out+'/scene.bundle.js','utf8');const groups=Object.fromEntries(worldSource('').items.map(i=>[i.id,i.group]));code+=`;const COUNTRY=${JSON.stringify(groups)},POSITION_ZH=${JSON.stringify(POSITION_ZH)},NEW_FIELDS=${JSON.stringify(NEW_FIELDS)},NEW_PLACES=${JSON.stringify(NEW_PLACES.map(p=>p.data.id))};`;writeFileSync(out+'/scene.bundle.js',code);
// 核對：打包後的 Prompt 與正式程式逐字相同。
const packed=new Function(code+';return Engine')();const O=scene.PAGE3_WORLD_SCENE_FIELD_OPTIONS,empty=scene.createEmptyPage3WorldSceneProfile(),builders=Object.keys(scene).filter(k=>k.startsWith('build'));let n=0;
for(let i=0;i<600;i++){const p={...empty};for(const k of Object.keys(empty)){const o=O[k];if((i+k.length)%3)p[k]=o[(i*7+k.charCodeAt(0)*(i+3))%o.length].id}if(p.worldLocation&&p.specialLocation)p[i%2?'worldLocation':'specialLocation']='';
 for(const b of builders){n++;if(JSON.stringify(scene[b](p))!==JSON.stringify(packed[b](p)))throw Error(b+JSON.stringify(p))}}
// 核對：每個中文位置都對得到英文原文，而且選了真的會寫進三種 Prompt。
let positions=0;for(const l of [...packed.WORLD_SCENE_LOCATIONS,...packed.SPECIAL_SCENE_LOCATIONS])for(const [m,k] of [['street-only','streetPositions'],['cityscape','cityscapePositions']]){const zh=POSITION_ZH[l.id]?.[m]||[];if(l[k].length>1&&zh.length!==l[k].length||new Set(zh).size!==zh.length)throw Error('位置中文數量不符 '+l.id+m);
 const p={...empty,sceneMode:m,[l.id.startsWith('special-')?'specialLocation':'worldLocation']:l.id};if(zh.length)for(const b of ['buildPage3WorldScenePrompt','buildPage3WorldSceneCinematicPrompt','buildPage3WorldSceneWorldPrompt','buildPage1WorldSceneArchitecture']){const seen=new Set(l[k].map((_,i)=>{globalThis.SKETCH={position:i};return JSON.stringify(packed[b](p))}));globalThis.SKETCH=undefined;if(seen.size!==l[k].length)throw Error('位置沒有作用 '+l.id+b)}positions+=zh.length}
console.log('位置核對',positions,'個');
const V='visual-atlas/v2.0.0/',index=JSON.parse(readFileSync(web+'/public/'+V+'index.json')),styleImages=JSON.parse(readFileSync(web+'/src/features/visualAtlas/styleImages.json')),images={};
for(const l of O.worldLocation.slice(2))for(const m of ['street-only','cityscape','aerial-high-view'])images[l.id+'/'+m]=V+index[l.id+'/'+m].preview;
for(const l of O.specialLocation.slice(2))images[l.id]=V+index[l.id].preview;for(const p of NEW_PLACES)images[p.data.id]=V+index[p.image].preview;
for(const s of styles)if(styleImages[s.id])images[s.id]='visual-atlas/photography-v1/'+styleImages[s.id].preview;
writeFileSync(out+'/images.json',JSON.stringify(images));console.log('Prompt 核對',n,'次相同；bundle KB',code.length>>10);
