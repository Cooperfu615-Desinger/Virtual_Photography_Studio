import {useState,useRef,useEffect} from 'react';
import {directions,moodFor,moods,extras} from '../lib/engine/headGaze.js';
import {frameSign} from '../lib/engine/performanceHead.js';
import {headCards,referenceFor} from '../lib/engine/headCards.js';
import {modelFor,changeModel,mutualGaze} from '../lib/engine/performanceCatalog.js';
import HeadStudio from './HeadStudio.jsx';
import GazeStudio,{AtlasPhoto} from './GazeStudio.jsx';
import './headGaze.css';

function Viewer({list,start,close}){
  const dialog=useRef(null);
  const [index,set]=useState(start);
  const [retry,reload]=useState(0);
  useEffect(()=>{
    const d=dialog.current;
    d.showModal();
    return ()=>d.close();
  },[]);
  const step=n=>set(i=>(i+n+list.length)%list.length);
  const m=list[index];
  return <dialog className="hg-zoom" ref={dialog} aria-label="放大參照" onCancel={e=>{e.preventDefault();e.stopPropagation();close()}}
    onKeyDown={e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}}>
    <AtlasPhoto key={m.code+retry} code={m.code} label={m.zh}/>
    <p aria-live="polite">{m.code} {m.zh} · {index+1} / {list.length}</p>
    <div className="hg-wrap"><button onClick={()=>step(-1)}>上一張</button><button onClick={()=>step(1)}>下一張</button>
      <button onClick={()=>reload(retry+1)}>重試</button><button onClick={close}>返回圖鑑</button></div>
  </dialog>;
}
const photos=headCards.map(c=>({...c,code:'head-'+c.code}));
const photo=(code,label)=><AtlasPhoto key={code} code={code} label={label}/>;
export default function HeadGazeStudio({model,locks,context,role,catalog,part,apply,toggle,choose,updateLocks,...filters}){
  const {state,item,paused,notes,rules}=model;
  const [screen,switchFrame]=useState(false);
  const [viewer,view]=useState(null);
  const sign=frameSign(locks,context?.action);
  const scale=screen&&sign?sign:1;
  const mood=moodFor(state.gaze);
  const card=referenceFor(state.head,rules.head.angles,sign);
  const pair=headCards.find(c=>c.code===card);
  const selectedDirection=directions.findIndex(d=>d.id===state.gaze.id);
  const displayed=scale<0&&[7,8].includes(selectedDirection)?15-selectedDirection:selectedDirection;
  const heading=directions[displayed]?.zh||item.gaze?.zh||'原設定';
  const angle=rules.head.angles;
  const pose=angle?[angle.yaw*scale,angle.pitch,angle.roll*scale].join('° / ')+'°':item.head?.zh;
  const matches=moods.filter(m=>(!filters.group||filters.group===m.group)&&(m.code+m.zh+m.group).includes(filters.query.trim().toUpperCase()));
  const open=(list,code)=>view({list,start:list.findIndex(m=>m.code===code)});
  const mutual=()=>updateLocks(prev=>mutualGaze(prev,catalog,context));
  const targets=[];
  if(part==='gaze'){
    for(const o of [...catalog.gaze,...extras]){
      if(!/^(X0[1-6]|Y0[1-7]|Z0[13456]|P0[12])$/.test(o.code))continue;
      if(o.code==='P01'&&targets.some(t=>t.code.startsWith('Y')))continue;
      const candidate=changeModel(locks,role,{gaze:{id:o.id}},catalog);
      if(!state.gaze.locked&&!modelFor(candidate,role,catalog,context).paused.gaze)targets.push({...o,zh:o.code==='Z01'?'看向對方':o.zh});
    }
    if(role!=='single')targets.push({...extras.find(o=>o.code==='P03'),reason:mutualGaze(locks,catalog,context)===locks?'請確認雙方鎖定及眼睛狀態':''});
  }
  const edit=patch=>apply(Object.fromEntries(Object.entries(patch).map(([key,value])=>[key,{
    ...value,...(value.id!=='none'&&{studio:true}),
    ...(value.id==='look-held'&&{targetId:state.prop.id})
  }])));
  return <div className="hg-body">
    <aside>
      <div><b>頭部 · 參照 {card}</b>
        {card&&<button aria-label="放大頭部" onClick={()=>open(photos,'head-'+card)}>{photo('head-'+card,card)}</button>}
        <small>{pose}</small><button onClick={()=>choose('head')}>調整頭部</button>
        {pair?.eye!=null&&directions[pair.eye].id!==state.gaze.id&&<small>搭配圖保留原視線，實際設定以注視欄為準</small>}</div>
      <div><b>眼神 · {mood?.group||'自然決定'}</b>
        {mood&&<button aria-label="放大眼神" onClick={()=>open(matches.includes(mood)?matches:moods,mood.code)}>{photo(mood.code,mood.zh)}{mood.code} · {mood.zh}</button>}
        <small>{heading} · {rules.expression.closed||model.active.gaze?.id==='look-closed'?'閉眼':rules.expression.wink?'單眼':'自然開合'}</small>
        <button onClick={()=>choose('gaze')}>調整眼神</button></div>
    </aside>
    <div style={{minWidth:0}}>
      <div className="hg-current" aria-live="polite">
        <div className="hg-wrap">{toggle(part)}<button disabled={!sign} onClick={()=>switchFrame(!screen)}>{screen&&sign?'畫面':'人物'}左右</button>
          {mood&&<button onClick={()=>open(matches.includes(mood)?matches:moods,mood.code)}>放大 · {mood.zh}</button>}</div>
        <small>{pose} · {heading} · {mood?.zh||'自然決定'}</small>
        {!sign&&<small>機位未確定，依人物左右及正面參照</small>}
        {['head','gaze'].map(k=><small key={k} data-paused={!!paused[k]}>{[paused[k],notes[k]].filter(Boolean).join(' · ')}</small>)}
      </div>
      {part==='head'?<HeadStudio {...{model,apply:edit,sign,scale,photo}}/>:
        <GazeStudio {...{model,targets,apply:edit,scale,photo,mutual,...filters}}/>}
    </div>
    {viewer&&<Viewer {...viewer} close={()=>view(null)}/>}
  </div>;
}
