import {randomPerformance} from '../lib/engine/performanceProjection.js';
import {pairs} from '../lib/engine/performanceGaze.js';
import HeadPreview from './HeadPreview.jsx'; import {useState,useEffect,useRef} from 'react';
import {sections,keys,swapPerformance} from '../lib/engine/performanceState.js';
import {catalogFor,fieldsFor,modelFor,changeModel} from '../lib/engine/performanceCatalog.js';
import './performance.css';

function Preview({option}) {
  return <span className="bp-art" role="img" aria-label={option?.zh || '未選擇'}>{option?.code || '—'}</span>;
}

export default function PerformanceEditor({locks,controls,duo,context,updateLocks,wardrobe,back}) {
  const [person,setPerson]=useState(back?.role || 'A');
  const role=duo ? person==='B'?'B':'A' : 'single';
  const [part,setPart]=useState(back?.part || '');
  const [query,search]=useState(back?.query || '');
  const [group,filter]=useState(back?.group || '');
  const [all,showAll]=useState(false);
  const [message,notice]=useState('');
  const [zoom,enlarge]=useState(null);
  const dialog=useRef(), grid=useRef();
  const catalog=catalogFor(controls);
  const model=modelFor(locks,role,catalog,context);
  const {state,item,active,paused,notes,rules}=model;
  const apply=(patch,pool)=>updateLocks(prev=>changeModel(prev,role,patch,catalog,pool));
  const choose=(k)=>{notice('');setPart(k);search('');filter('');enlarge(null)};
  const toggle=k=><button type="button" aria-label={sections[k]+'鎖定'} aria-pressed={!!state[k].locked} onClick={()=>apply({[k]:{locked:!state[k].locked}})}>{state[k].locked?'已鎖定':'鎖定'}</button>;
  const tabs=duo && <div className="bp-tabs">{['A','B'].map((r,i)=><button type="button" key={r} aria-pressed={r===role} onClick={()=>setPerson(r)}>人物 {i+1}</button>)}</div>;
  const details=part && state[part];
  const edit=delta=>apply({[part]:delta});
  const swap=swapPerformance(state,rules);
  const opened=!!part;
  useEffect(()=>{
    const d=dialog.current;
    if (!opened) return;
    d.showModal();
    if(grid.current) grid.current.scrollTop=back?.scroll || 0;
    return ()=>d.close();
  },[opened,back]);
  const count=Object.keys(paused).length;
  const summary=k=>paused[k] ? '暫停 · '+paused[k] : notes[k] || ({left:'左手',right:'右手',both:'雙手'}[active[k]?.used] || '正常使用');
  const listing=part && catalog[part].filter(o=>(!group||group===o.group) && (o.zh+o.code+o.group).toLowerCase().includes(query.toLowerCase())).map(o=>{
    const candidate={...locks,performance:{version:2,[role]:{...state,[part]:{id:o.id}}}};
    return {...o,reason:o.id!=='none' && modelFor(candidate,role,catalog,context).rules[part].reason};
  }).filter(o=>all||!o.reason||o.id===details.id);
  return <section className="bp">
    {tabs}
    {keys.map(k=><div key={k} className="bp-row"><button type="button" onClick={()=>choose(k)}>
      <Preview option={item[k]}/><span><b>{sections[k]} · {item[k]?.zh || '原設定'}</b><small data-paused={!!paused[k]}>{summary(k)}</small></span></button>{toggle(k)}</div>)}
    {!!count && <button type="button" onClick={()=>choose(Object.keys(paused)[0])}>查看 {count} 項暫停</button>}
    <dialog ref={dialog} aria-label="神情姿態編輯" onCancel={e=>{e.preventDefault();if(zoom)enlarge(null);else choose('')}}>
      {part && <><header><strong>神情姿態 / {sections[part]}</strong><button type="button" onClick={()=>choose('')}>完成</button></header>
      <div className="bp-main">
        <nav>{tabs}{keys.map(k=><button type="button" key={k} aria-pressed={part===k} onClick={()=>choose(k)}>{sections[k]}{paused[k]?' · 暫停':''}</button>)}
          {role==='single' && <button type="button" onClick={()=>apply(Object.fromEntries(keys.filter(k=>!state[k].locked).map(k=>[k,{id:'random'}])),'classic')}>經典隨機</button>}
          <button type="button" onClick={()=>{
            const next=randomPerformance(locks,role,catalog,context);
            updateLocks(()=>next);
          }}>擴充隨機</button>
          <button type="button" onClick={()=>apply(Object.fromEntries(keys.filter(k=>!state[k].locked).map(k=>[k,{id:'none'}])))}>清除未鎖定</button></nav>
        <section ref={grid} key={part}>
          <div className="bp-tools"><input type="search" placeholder="搜尋名稱或編號" aria-label="搜尋圖鑑" value={query} onChange={e=>search(e.target.value)}/>
          <select aria-label="分類" value={group} onChange={e=>filter(e.target.value)}><option value="">全部分類</option>{[...new Set(catalog[part].map(o=>o.group))].map(g=><option key={g}>{g}</option>)}</select>
          <label><input type="checkbox" checked={all} onChange={()=>showAll(!all)}/>顯示全部</label></div>
          {['head','gaze'].includes(part) && <div className="bp-pairs">
            <select aria-label="頭眼搭配" value="" onChange={e=>{
              const pair=pairs[e.target.value];
              if(pair){
                const parts=['head','gaze'].filter(k=>!state[k].locked);
                notice(parts.length?'已套用 '+parts.map(k=>sections[k]).join('、'):'兩項皆已鎖定');
                if(parts.length)apply({head:pair.head,gaze:pair.gaze});
              }
            }}><option value="">頭眼快速搭配</option>{pairs.map((p,i)=><option key={p.zh} value={i}>Q{String(i+1).padStart(2,'0')} {p.zh}</option>)}</select>
            <small aria-live="polite">{message}</small>{(state.head.locked||state.gaze.locked)&&<small>已鎖定項目將略過</small>}
          </div>}
          <div className={'bp-grid '+(part==='gaze'&&(!group||group==='自由方向')?'bp-nine':'')}>{listing.map(o=><div key={o.id}>
            <button type="button" aria-pressed={o.id===details.id} disabled={!!details.locked} onClick={()=>edit({id:o.id})}><Preview option={o}/>{o.code} {o.zh}{o.reason && <small data-paused="true">{o.reason}</small>}</button>
            <button type="button" aria-label={'放大'+o.zh} onClick={()=>enlarge(o)}>＋</button>
          </div>)}</div>{!listing.length && <p>沒有符合的項目，請更換分類或顯示全部。</p>}
        </section>
        <aside><h3>{item[part]?.zh || '原設定'}</h3>{toggle(part)}
          <small aria-live="polite" data-paused={!!paused[part]}>{summary(part)}</small>
          {['head','gaze'].includes(part) && <HeadPreview model={model} locks={locks} context={context} apply={apply} part={part}/>}
          <fieldset disabled={!!details.locked}>
          {part==='expression' && item.expression?.code && <div className="bp-levels">{fieldsFor(part,item.expression,details).strength[1].map(([zh,en])=>
            <button type="button" key={en} aria-pressed={(details.strength||'natural')===en} onClick={()=>edit({strength:en})}>
              <Preview option={{...item.expression,strength:en}}/>{zh}
            </button>)}</div>}
          {Object.entries(fieldsFor(part,item[part],details)).filter(([key])=>key!=='strength'||part!=='expression').map(([key,[label,options]])=>
            <label key={key}>{label}<select value={details[key]||''} onChange={e=>edit({[key]:e.target.value})}>
            <option value="">原款</option>{options.map(([zh,en])=><option key={en} value={en}>{zh}</option>)}</select></label>)}
          <button type="button" onClick={()=>edit({id:details.id})}>恢復原款</button>
          <button type="button" onClick={()=>edit({id:'none'})}>清除</button>
          </fieldset>
          {swap && <button type="button" onClick={()=>apply(swap)}>交換左右手</button>}
          <button type="button" onClick={()=>wardrobe({part,role,query,group,scroll:grid.current.scrollTop})}>前往 C 穿搭設定</button>
        </aside>
      </div>{zoom && <button type="button" className="bp-zoom" onClick={()=>enlarge(null)}><Preview option={zoom}/>{zoom.zh} · 返回圖鑑</button>}</>}
    </dialog>
  </section>;
}
