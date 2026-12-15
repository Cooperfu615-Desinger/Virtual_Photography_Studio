import {useState} from 'react';
import {getLockControls} from '../lib/engine.js';
import {actions} from '../lib/engine/duoActions.js';
import {alternative,ownsPerformance,readStudio,resolveStudio,stageFields,cameraFields,personFields} from '../lib/engine/duoStudio.js';
import {transferPair} from '../features/page1/duoTransfer.js';
import './duoStudio.css';

const pairLooks = [
  ['相視而笑','smile','laugh','other','other'],
  ['說話與聆聽','speak','smile','other','other'],
  ['只有人物 1 看鏡頭','smile','grin','camera','other'],
  ['各自望向畫外','serious','serious','away','away'],
  ['一起笑看鏡頭','grin','laugh','camera','camera'],
];
const palettes = [
  ['黑白對比','黑色','白色'],
  ['灰階呼應','深灰色','淺灰色'],
  ['同色白系','白色','白色'],
];

function fillUnsetColors(locks, colors) {
  const changes = {};
  for (const control of getLockControls()) {
    const role = control.key.match(/^(?:top|bottom|dress|outerwear)([AB])ColorId$/)?.[1];
    const previous = locks[control.key];
    if (!role || (previous && previous !== 'random')) continue;
    const choice = control.options.find(o => o.zh === colors[role === 'A' ? 0 : 1]);
    if (choice) changes[control.key] = choice.id;
  }
  return changes;
}
const groups=[...new Set(actions.map(a=>a.group))];
export default function DuoStudio({locks,updateLocks,section}) {
  const s=readStudio(locks.duoStudio)||{};
  const [filter,setFilter]=useState('');
  const [undo,setUndo]=useState(null);
  const set=patch=>updateLocks({duoStudio:readStudio({...s,...patch})});
  if (section==='character'||section==='wardrobe') {
    const name=section==='character'?'外貌':'穿搭';
    function apply(changes){
      setUndo(Object.fromEntries(Object.keys(changes).map(k=>[k,locks[k]])));
      updateLocks(changes);
    }
    return <details className="pair-tools"><summary>複製與交換{name}</summary>
      <p>以目前指定值取代目標人物的設定。要保留隨機結果，請先套用目前預覽。</p>
      <div className="pair-actions">{Object.entries({A:'人物 1 → 2',B:'人物 2 → 1',swap:'交換'+name,...(section==='wardrobe'?{style:'同款保留配色 1 → 2',color:'只複製配色 1 → 2'}:{})}).map(([k,label])=><button type="button" className="secondary" key={k} onClick={()=>apply(transferPair(locks,section,k))}>{label}</button>)}
      {section==='wardrobe' && <><small>只補上身、下身、連身與外套的隨機色。指定色與全無保留。</small>
        {palettes.map(([name,...colors])=>{
          const patch=fillUnsetColors(locks,colors);
          return <button key={name} className="secondary" type="button" disabled={!Object.keys(patch).length} onClick={()=>apply(patch)}>{name}</button>;
        })}</>}
      {undo&&<button type="button" className="secondary" onClick={()=>{updateLocks(undo);setUndo(null);}}>復原上次操作</button>}</div></details>;
  }
  const pose=section==='pose';
  const fields=pose?stageFields:cameraFields;
  const result=resolveStudio(s);
  const field=([key,[label,options]])=><label key={key}>{label}
    <select value={s[key]||''} onChange={e=>set({[key]:e.target.value})}>
      <option value="">{key==='lead'?'人物 1（預設）':'未指定'}</option>
      {Object.entries(options).map(([id,[zh]])=><option key={id} value={id}>{zh}</option>)}
    </select></label>;
  const pool=actions.filter(a=>!filter||a.group===filter);
  const randomAction=()=>{
    set({action:alternative(pool.map(a=>a.id),s.action)});
  };
  return <div className="pair-tools">
    <strong>{pose?'雙人互動':'雙人構圖與抓拍'}</strong>
    <div className="pair-grid">
      {pose&&<><label>動作分類<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">全部動作</option>{groups.map(g=><option key={g}>{g}</option>)}</select></label>
      <label>雙人指定動作<select value={s.action||''} onChange={e=>set({action:e.target.value})}>
        <option value="">未指定</option>
        {groups.map(g=><optgroup label={g} key={g}>{actions.filter(a=>a.group===g&&(!filter||filter===g||s.action===a.id)).map(a=><option key={a.id} value={a.id}>{a.zh}</option>)}</optgroup>)}
      </select></label></>}
      {Object.entries(fields).filter(([k])=>k!=='action').map(field)}
    </div>
    {pose&&<details><summary>分別調整人物神情、視線、頭部與手部</summary>
      <div className="pair-actions">{pairLooks.map(([label,faceA,faceB,gazeA,gazeB])=>
        <button type="button" className="secondary" key={label} onClick={()=>set({faceA,faceB,gazeA,gazeB})}>{label}</button>)}</div>
      {['A','B'].map(role=><div className="pair-grid" key={role}>{Object.entries(personFields).filter(([k])=>k.endsWith(role)).map(field)}</div>)}</details>}
    <div className="pair-actions">
      {pose&&<><button type="button" className="secondary" onClick={randomAction}>隨機此類動作</button>
      <button type="button" className="secondary" onClick={()=>set({lead:s.lead==='B'?'A':'B'})}>交換互動角色</button>
      <button type="button" className="secondary" onClick={()=>set({position:({left:'right',right:'left',front:'behind',behind:'front'})[s.position]||'left'})}>交換畫面位置</button></>}
      {pose?<button type="button" className="secondary" onClick={()=>set({faceA:alternative(Object.keys(personFields.faceA[1]),s.faceA),faceB:alternative(Object.keys(personFields.faceB[1]),s.faceB)})}>換一組神情</button>
        :<button type="button" className="secondary" onClick={()=>set({layout:alternative(Object.keys(cameraFields.layout[1]),s.layout)})}>換一種構圖</button>}
      <button type="button" className="secondary" disabled={!Object.keys(s).length} onClick={()=>updateLocks({duoStudio:undefined})}>解除雙人互動與構圖</button>
    </div>
    {result.label&&<p aria-live="polite">{result.label}</p>}
    {result.paused.length>0&&<p className="context-note">目前暫停並保留設定 · {result.paused.join('、')}</p>}
    {ownsPerformance(s)&&<small>雙人互動與構圖已接管原雙人動作、姿態與神情。解除後恢復。</small>}
  </div>;
}
