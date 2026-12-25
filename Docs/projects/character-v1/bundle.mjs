// 由 build.py 呼叫：node bundle.mjs <webapp> <輸出資料夾>
import {createRequire} from 'node:module';import {pathToFileURL,fileURLToPath} from 'node:url';import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {NAMES,HAIR_NOTE} from './names.mjs';
const [web,out]=process.argv.slice(2),{build}=createRequire(web+'/package.json')('esbuild');
const load=p=>import(pathToFileURL(web+'/src/'+p).href),L=await load('lib/characterCardLab.js'),E=await load('lib/engine.js');
await build({stdin:{contents:`export {buildCharacterCardPromptBundle} from './characterCardLab.js';
export * as W from '../../../Docs/projects/duo-v3/wear.js';
import {getLockControls} from './engine.js';
const list=getLockControls(),ctl=k=>list.find(c=>c.key===k.replace('@','A'));
export const opt=(k,id)=>ctl(k)?.options.find(o=>o.id===id);`,resolveDir:web+'/src/lib'},bundle:true,minify:true,charset:'utf8',format:'iife',globalName:'Core',outfile:out+'/core.bundle.js',logLevel:'error'});
const controls=E.getLockControls(),cards=L.getCharacterCardOptions(controls).filter(c=>c.id!=='none');
const index=JSON.parse(readFileSync(web+'/public/visual-atlas/v2.0.0/index.json')),files={},pick=(key,path)=>{if(existsSync(web+'/public/'+path)){files[key]=path;return true}return false};
const data={cards:cards.map(c=>{
  const names=(NAMES[c.label]||'').split('|'),layers=Object.values(c.defaultWardrobeLayers);
  if(names.length!==layers.length)throw Error('中文名數量不符 '+c.label+' '+names.length+'/'+layers.length);
  pick(c.id,c.primaryReferenceImage);const {sourceOption,...rest}=c;
  return {card:rest,zh:Object.fromEntries(layers.map((l,i)=>[l.key,names[i]])),hairs:L.getCompatibleHairVariants(c).map(h=>({id:h.id,zh:h.label,note:HAIR_NOTE[h.id]}))};
}),
poses:L.CHARACTER_CARD_SCENE_POSES.map(a=>({id:a.id,zh:a.zh,desc:a.descriptionZh||'',family:a.family})),
exprs:L.getCharacterCardSceneExpressions(controls).map(o=>{const p=index[o.id]||index[o.id+'/natural'];if(p)pick(o.id,'visual-atlas/v2.0.0/'+(p.thumb||p.preview).split('/').pop());return {id:o.id,zh:o.zh,en:o.en}}),
eyewear:L.EYEWEAR_MODE_OPTIONS,layerLabels:L.CHARACTER_CARD_LAYER_LABELS};
// 衣櫃單品圖片：依正式圖庫的來源順序找。
const Core=new Function(readFileSync(out+'/core.bundle.js','utf8')+';return Core')(),json=f=>JSON.parse(readFileSync(web+'/src/'+f)),atlas=f=>json('features/visualAtlas/'+f+'.json');
const ap=atlas('appearance'),lk=atlas('lookImages'),jewel=json('data/jewelryThumbnails.json');let lost=0;
for(const x of Core.W.SLOTS.flatMap(s=>s.items)){const n=index[x.id]||index[x.id+'/natural'],name=v=>(v.thumb||v.preview).split('/').pop();
  const path=jewel[x.id]?'jewelry/'+jewel[x.id]:ap[x.id]?'visual-atlas/appearance-v1/hd/'+ap[x.id]+'.webp':lk[x.id]?'visual-atlas/looks-v1/'+lk[x.id].preview:n?'visual-atlas/v2.0.0/'+name(n):null;
  if(!path||!pick(x.id,path))lost++}
console.log('單品',Core.W.SLOTS.reduce((n,s)=>n+s.items.length,0),'缺圖',lost);
writeFileSync(out+'/data.json',JSON.stringify(data));writeFileSync(out+'/images.json',JSON.stringify(files));
const missing=data.exprs.filter(e=>!files[e.id]).length;console.log('角色',cards.length,'姿勢',data.poses.length,'表情',data.exprs.length,'表情缺圖',missing,'姿勢分類',[...new Set(data.poses.map(p=>p.family))].join(','));
