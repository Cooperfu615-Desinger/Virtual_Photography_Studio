// Read-only. An option without artwork is a planning item; a broken published reference is a failure.
import {readFileSync, readdirSync} from 'node:fs';
import {resolve, relative} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {getLockControls} from '../webapp/src/lib/engine.js';
import {catalogFor} from '../webapp/src/lib/engine/performanceCatalog.js';
import {actions} from '../webapp/src/lib/engine/duoActions.js';
import {CAPTURE_GROUPS} from '../webapp/src/lib/observationCaptureMode.js';
import {getCharacterCardOptions} from '../webapp/src/lib/characterCardLab.js';
import {atlasKind, selectSource, locationSource, performanceSources, variants, worldSource, locationPreview} from '../webapp/src/features/visualAtlas/catalog.js';
import {assetKey, bundle, indexPath, localPath, hairRoot, framingRoot, orbitRoot, angleRoot, actionRoot, gestureRoot, propRoot, headRoot, lookRoot, styleRoot, targetsKiB} from '../webapp/src/features/visualAtlas/imageSources.js';
import looks from '../webapp/src/features/visualAtlas/lookImages.json' with {type:'json'};
import specifiedActions from '../webapp/src/features/visualAtlas/actionImages.json' with {type:'json'};
import props from '../webapp/src/features/visualAtlas/propImages.json' with {type:'json'};
import accessories from '../webapp/src/features/visualAtlas/accessoryImages.json' with {type:'json'};
import {ACCESSORY_POSES} from '../webapp/src/lib/engine/accessoryPose.js';
import gestures from '../webapp/src/features/visualAtlas/gestureImages.json' with {type:'json'};
import heads from '../webapp/src/features/visualAtlas/headImages.json' with {type:'json'};
import angles from '../webapp/src/features/visualAtlas/angleImages.json' with {type:'json'};
import orbits from '../webapp/src/features/visualAtlas/orbitImages.json' with {type:'json'};
import frames from '../webapp/src/features/visualAtlas/framingImages.json' with {type:'json'};
import styles from '../webapp/src/features/visualAtlas/styleImages.json' with {type:'json'};
import hair from '../webapp/src/features/page1/hairAtlas.json' with {type:'json'};
import jewelry from '../webapp/src/data/jewelryThumbnails.json' with {type:'json'};
import performance from '../webapp/src/components/performanceAtlas.json' with {type:'json'};
import {headCards} from '../webapp/src/lib/engine/headCards.js';

const root = fileURLToPath(new URL('../webapp/public/', import.meta.url));
const hash = data => createHash('sha256').update(data).digest('hex');

export function inventory(directory = root) {
  const files = new Map(), referenced = new Set(), usedKeys = new Set(), hashes = new Map();
  const errors = [], missing = [], oversized = [], totals = {};
  for (const file of readdirSync(directory,{recursive:true,withFileTypes:true})) {
    if (!file.isFile() || !/\.(webp|avif|png|jpe?g|gif|svg)$/i.test(file.name)) continue;
    const path = resolve(file.parentPath,file.name);
    const name = relative(directory,path).replaceAll('\\','/');
    const data = readFileSync(path);
    const digest = hash(data);
    files.set(name,{bytes:data.length,digest});
    if (!hashes.has(digest)) hashes.set(digest,[]);
    hashes.get(digest).push(name);
  }
  function reference(name, owner, tier) {
    referenced.add(name);
    const file = files.get(name);
    if (!localPath(name) || !file?.bytes) {
      errors.push({owner,name,reason:'missing or invalid file'});
      return;
    }
    if (tier) {
      const bucket = totals[tier] ??= {count:0, bytes:0};
      bucket.count++;
      bucket.bytes += file.bytes;
      if (file.bytes > targetsKiB[tier]*1024) oversized.push({owner,name,tier,bytes:file.bytes});
    }
  }
  function checkTiers(key,row,root) {
    for (const tier of ['thumb','preview','hd']) {
      if (root===bundle && tier==='hd' && !row.hd) continue;
      const path = root+row[tier];
      reference(path,key,tier);
      const file = files.get(path);
      const prefix = root!==bundle ? tier+'/' : '';
      if (file && row[tier]!==prefix+file.digest.slice(0,24)+(tier==='thumb'?'.webp':'.avif'))
        errors.push({key,path,reason:'content hash or format mismatch'});
    }
  }
  const index = JSON.parse(readFileSync(resolve(directory,indexPath),'utf8'));
  for (const [key,row] of Object.entries(index)) {
    if (!row.id || key!==assetKey(row.id,row.variant)) errors.push({key,reason:'ID or variant mismatch'});
    checkTiers(key,row,bundle);
    if (row.old) reference(row.old,key);
  }
  for (const [id,row] of Object.entries(frames)) checkTiers(id,row,framingRoot);
  for (const [id,row] of Object.entries(orbits)) checkTiers(id,row,orbitRoot);
  for (const [id,row] of Object.entries(gestures)) checkTiers(id,row,gestureRoot);
  for (const [id,row] of Object.entries(heads)) checkTiers(id,row,headRoot);
  for (const [id,row] of Object.entries(angles)) checkTiers(id,row,angleRoot);
  for (const [id,row] of Object.entries(looks)) checkTiers(id,row,lookRoot);
  const controls = getLockControls();
  const propIds = new Set(catalogFor(controls).prop.filter(o=>o.code).map(o=>o.id));
  for (const id of Object.keys(props)) if (!propIds.has(id)) errors.push({id,reason:'unknown prop'});
  for (const id of propIds) {
    if (!Object.hasOwn(props,id)) errors.push({id,reason:'missing prop'});
    else checkTiers(id,props[id],propRoot);
  }
  const accessoryIds = new Set(ACCESSORY_POSES.map(o=>o.id));
  for (const id of Object.keys(accessories)) if (!accessoryIds.has(id)) errors.push({id,reason:'unknown accessory pose'});
  for (const id of accessoryIds) {
    if (!Object.hasOwn(accessories,id)) errors.push({id,reason:'missing accessory pose'});
    else checkTiers(id,accessories[id],propRoot);
  }
  function check(field, items, variant) {
    if (field==='styleId') {
      const ids = new Set(items.map(item=>item.id));
      for (const id of Object.keys(styles)) if (!ids.has(id)) errors.push({id,reason:'unknown photography style'});
      for (const id of ids) {
        if (!Object.hasOwn(styles,id)) errors.push({id,reason:'missing photography style'});
        else checkTiers(id,styles[id],styleRoot);
      }
      return;
    }
    for (const item of items) {
      const key = assetKey(item.sourceLocationId || item.id,variant);
      if (Object.hasOwn(hair,item.id)) continue;
      if (item.image) reference(item.image,key);
      else if (Object.hasOwn(looks,item.id)) continue;
      else if (Object.hasOwn(index,key)) usedKeys.add(key);
      else missing.push({field,id:item.id,label:item.zh,group:item.group,variant});
    }
  }
  for (const control of controls) {
    const key = control.key;
    if (/[AB]Id$/.test(key)) continue;
    if (key==='locationId') check(key,locationSource(control,'',false,()=>{}).items);
    else if (key==='specifiedActionId') {
      const ids = new Set(control.options.map(item=>item.id).filter(id=>id?.startsWith('specified-')));
      for (const id of Object.keys(specifiedActions)) if (!ids.has(id)) errors.push({id,reason:'unknown specified action'});
      for (const id of ids) {
        // 「走路」沒有舊的木偶參考圖,只有 action-v1。
        if (id !== 'specified-walking') reference('reference/specified-actions/'+id+'.webp',id);
        if (!Object.hasOwn(specifiedActions,id)) errors.push({id,reason:'missing specified action'});
        else checkTiers(id,specifiedActions[id],actionRoot);
      }
    } else if (atlasKind(key) || key==='specialSubjectId') check(key,selectSource({control},()=>{}).items);
  }
  for (const [id,file] of Object.entries(hair)) {
    for (const tier of ['thumb','hd']) reference(hairRoot+tier+'/'+file,id,tier);
  }
  for (const [id,file] of Object.entries(jewelry)) reference('jewelry/'+file,id);
  for (const [sheet,ids] of Object.entries(performance))
    ids.forEach((id,i)=>reference('performance-atlas/'+sheet+String(i+1).padStart(2,'0')+'.webp',id));
  for (const card of headCards) reference('head-gaze/head-'+card.code+'.webp',card.code);
  for (const card of getCharacterCardOptions(controls)) reference(card.primaryReferenceImage,card.id);
  const {expression,gaze} = performanceSources({},'single',controls,{},()=>{});
  for (const v of Object.keys(variants.expression)) check('expression',expression.items,v);
  check('gaze',gaze.items);
  for (const v of Object.keys(variants.world)) check('world',worldSource().items,v);
  check('special',locationPreview('special',{}).items);
  check('duoAction', actions);
  for (const g of CAPTURE_GROUPS) check('capture.'+g.key,g.options);
  return {images:files.size, indexed:Object.keys(index).length, looks:Object.keys(looks).length, gestures:Object.keys(gestures).length, props:Object.keys(props).length, accessories:Object.keys(accessories).length, specifiedActions:Object.keys(specifiedActions).length, heads:Object.keys(heads).length, angles:Object.keys(angles).length, orbits:Object.keys(orbits).length, frames:Object.keys(frames).length, styles:Object.keys(styles).length, totals, errors, missing, oversized,
    duplicates:[...hashes.values()].filter(group=>group.length>1),
    unlinkedFiles:[...files.keys()].filter(name=>!referenced.has(name)).sort(),
    unlinkedKeys:Object.keys(index).filter(key=>!usedKeys.has(key))};
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const report = inventory();
  if (process.argv.includes('--json')) console.log(JSON.stringify(report,null,2));
  else {
  console.log('公開圖片',report.images,'圖鑑鍵',report.indexed,'攝影風格',report.styles,'景別',report.frames,'環繞角度',report.orbits,'手勢',report.gestures,'道具',report.props,'配件互動',report.accessories,'指定動作',report.specifiedActions,'頭部姿態',report.heads,'俯仰角度',report.angles,'完整造型',report.looks);
    console.table(report.totals);
    for (const name of ['errors','missing','oversized','duplicates','unlinkedFiles','unlinkedKeys']) {
      console.log(name, report[name].length);
      for (const row of report[name]) console.log(JSON.stringify(row));
    }
  }
  if (report.errors.length) process.exitCode=1;
}
