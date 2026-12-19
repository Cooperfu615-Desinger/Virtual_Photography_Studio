import {randomPerformance} from '../lib/engine/performanceProjection.js';
import HeadGazeStudio from './HeadGazeStudio.jsx';
import {AtlasPhoto} from './GazeStudio.jsx';
import {moodFor,directions} from '../lib/engine/headGaze.js';
import {referenceFor} from '../lib/engine/headCards.js';
import {frameSign} from '../lib/engine/performanceHead.js';
import {artwork,featureArt} from '../lib/engine/performanceArt.js';
import {useState,useEffect,useRef} from 'react';
import {sections as labels,keys,swapPerformance} from '../lib/engine/performanceState.js';
import {catalogFor,fieldsFor,modelFor,changeModel} from '../lib/engine/performanceCatalog.js';
import atlas from './performanceAtlas.json';
import './performance.css';

const sections={...labels,gaze:'眼神'};
const photos=new Map(Object.entries(atlas).flatMap(([sheet,keys])=>
  keys.map((key,i)=>[key,import.meta.env.BASE_URL+'performance-atlas/'+sheet+String(i+1).padStart(2,'0')+'.webp'])));
function photo(part,option){
  const id=option?.id;
  if(part==='expression') return photos.get(id+'/'+(option?.strength||'natural'));
  if(id==='gesture-v2-f01') return photos.get(id+'/'+(option.count||'one'));
  return photos.get(id);
}

function Preview({option,part,grip=false}) {
  const [failed,setFailed]=useState('');
  const [broken,setBroken]=useState('');
  const url=!grip && photo(part,option);
  const src=url && url!==broken ? url : artwork(part,option,grip);
  return <span className="bp-art">
    {!src||failed===src ? <span>{option?.code || (option?.id==='random'?'↻':'—')}</span> :
      <img loading="lazy" decoding="async" alt={option.zh+(grip?'持握示意':'')} width="160" height="160"
        src={src} onError={()=>src===url?setBroken(src):setFailed(src)}/>}
  </span>;
}

function DetailChoice({field,label,options,details,edit}){
  const value=details[field]||'';
  const src=featureArt(field,value);
  return <div className="bp-choice">
    <label>{label}<select value={options.some(([,en])=>en===value)?value:''} onChange={e=>edit({[field]:e.target.value})}>
      <option value="">原款</option>
      {options.map(([zh,en])=><option key={en} value={en}>{zh}</option>)}
    </select></label>
    {src && <img alt={label+'局部示意'} src={src} width="140" height="70"/>}
    {['color','accent','liquid'].includes(field)&&<div className="bp-swatches">
      {options.map(([zh,en])=><button type="button" key={en} style={{backgroundColor:en==='cream'?'#f8edd5':en}}
        aria-label={label+' · '+zh} title={zh} aria-pressed={value===en} onClick={()=>edit({[field]:en})}/>)}
    </div>}
  </div>;
}

export default function PerformanceEditor({locks,controls,duo,context,updateLocks,wardrobe,back}) {
  const [person,setPerson]=useState(back?.role || 'A');
  const role=duo ? person==='B'?'B':'A' : 'single';
  const [part,setPart]=useState(back?.part || '');
  const [query,search]=useState(back?.query || '');
  const [group,filter]=useState(back?.group || '');
  const [all,showAll]=useState(!!back?.all);
  const studio=['head','gaze'].includes(part);
  const [zoom,enlarge]=useState(null);
  const dialog=useRef(), grid=useRef(), cards=useRef();
  const catalog=catalogFor(controls);
  const model=modelFor(locks,role,catalog,context);
  const {state,item,active,paused,notes,rules}=model;
  const apply=(patch,pool)=>updateLocks(prev=>changeModel(prev,role,patch,catalog,pool));
  const choose=(k)=>{setPart(k);search('');filter('');enlarge(null)};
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
    if(cards.current) cards.current.scrollTop=back?.cardScroll || 0;
    return ()=>d.close();
  },[opened,back]);
  const count=Object.keys(paused).length;
  const mood=moodFor(state.gaze);
  const headCard=referenceFor(state.head,rules.head.angles,frameSign(locks,context?.action));
  const detailSummary=k=>{
    if(k==='gaze')return mood?.zh||'自然決定';
    const selected=state[k];
    const names=Object.entries(fieldsFor(k,item[k],selected)).map(([key,[,options]])=>
      options.find(([,v])=>v===selected[key])?.[0]).filter(Boolean);
    if(k==='head'&&rules.head.angles) names.push(Object.values(rules.head.angles).map(a=>a+'°').join(' / '));
    return names.join(' · ');
  };
  const summary=k=>paused[k] ? '暫停 · '+paused[k] : notes[k] || ({left:'左手',right:'右手',both:'雙手'}[active[k]?.used] || '正常使用');
  const listing=part && !studio && catalog[part].filter(o=>(group==='@atlas'?photo(part,o):!group||group===o.group) && (o.zh+o.code+o.group).toLowerCase().includes(query.toLowerCase())).map(o=>{
    const candidate={...locks,performance:{version:2,[role]:{...state,[part]:{id:o.id}}}};
    return {...o,...(o.id===details.id?{count:details.count,strength:details.strength}:{}),reason:o.id!=='none' && modelFor(candidate,role,catalog,context).rules[part].reason};
  }).filter(o=>group==='@atlas'||all||!o.reason||o.id===details.id);
  return <section className="bp">
    {tabs}
    {keys.map(k=><div key={k} className="bp-row"><button type="button" data-performance-part={k} onClick={()=>choose(k)}>
       {k==='head'&&headCard||k==='gaze'&&mood?<span className="hg-summary"><AtlasPhoto key={k==='head'?headCard:mood.code} code={k==='head'?'head-'+headCard:mood.code} label={k==='head'?headCard:mood.zh}/></span>:<Preview part={k} option={item[k] && {...item[k],count:state[k].count,strength:state[k].strength}}/>}<span><b>{sections[k]} · {k==='gaze'&&directions.find(o=>o.id===state.gaze.id)?.zh||item[k]?.zh||'原設定'}</b><span className="bp-detail">{detailSummary(k)}</span><small data-paused={!!paused[k]}>{summary(k)}</small></span></button>{toggle(k)}</div>)}
    {!!count && <button type="button" onClick={()=>choose(Object.keys(paused)[0])}>查看 {count} 項暫停</button>}
    <dialog ref={dialog} aria-label="神情姿態編輯" onCancel={e=>{e.preventDefault();if(zoom)enlarge(null);else choose('')}}>
      {part && <><header><strong>神情姿態 / {sections[part]}</strong><button type="button" onClick={()=>choose('')}>完成</button></header>
      <div className={'bp-main'+(studio?' hg-layout':'')}>
        <nav>{tabs}{keys.map(k=><button type="button" key={k} aria-pressed={part===k} onClick={()=>choose(k)}>{sections[k]}{paused[k]?' · 暫停':''}</button>)}
          {role==='single' && <button type="button" onClick={()=>apply(Object.fromEntries(keys.filter(k=>!state[k].locked).map(k=>[k,{id:'random'}])),'classic')}>經典隨機</button>}
          <button type="button" onClick={()=>{
            const next=randomPerformance(locks,role,catalog,context);
            updateLocks(()=>next);
          }}>擴充隨機</button>
          <button type="button" onClick={()=>apply(Object.fromEntries(keys.filter(k=>!state[k].locked).map(k=>[k,k==='gaze'?{id:'none',moodId:null}:{id:'none'}])))}>清除未鎖定</button></nav>
        {studio?<HeadGazeStudio key={role+part} {...{model,locks,context,role,catalog,part,apply,toggle,choose,updateLocks,filter,search,query,group}}/>:<>
        <section ref={grid} key={part}>
          <div className="bp-tools"><input type="search" placeholder="搜尋名稱或編號" aria-label="搜尋圖鑑" value={query} onChange={e=>search(e.target.value)}/>
          <select aria-label="分類" value={group} onChange={e=>filter(e.target.value)}><option value="">全部分類</option>
            {['gesture','prop','expression'].includes(part)&&<option value="@atlas">灰白圖鑑（含暫停）</option>}
            {[...new Set(catalog[part].map(o=>o.group))].map(g=><option key={g}>{g}</option>)}</select>
          <label><input type="checkbox" checked={all} onChange={()=>showAll(!all)}/>顯示全部</label></div>
          <div ref={cards} className={'bp-grid '+(part==='gaze'&&(!group||group==='自由方向')?'bp-nine':'')}>{listing.map(o=><div key={o.id}>
            <button type="button" aria-pressed={o.id===details.id} disabled={!!details.locked} onClick={()=>edit({id:o.id})}><Preview part={part} option={o}/>{o.code} {o.zh}{o.reason && <small data-paused="true">{o.reason}</small>}</button>
            <button type="button" aria-label={'放大'+o.zh} onClick={()=>enlarge(o)}>＋</button>
          </div>)}</div>{!listing.length && <p>沒有符合的項目，請更換分類或顯示全部。</p>}
        </section>
        <aside><h3>{item[part]?.zh || '原設定'}</h3>{toggle(part)}
          <small aria-live="polite" data-paused={!!paused[part]}>{summary(part)}</small>
          {part==='prop' && item.prop?.code && <div className="bp-grip"><Preview part="prop" option={{...item.prop,use:details.use}} grip/>持握示意</div>}
          {part==='gesture' && item.gesture?.code==='F01' && <Preview part="gesture" option={{...item.gesture,count:details.count}}/>}
          <fieldset disabled={!!details.locked}>
          {part==='expression' && item.expression?.code && <div className="bp-levels">{fieldsFor(part,item.expression,details).strength[1].map(([zh,en])=>
            <button type="button" key={en} aria-pressed={(details.strength||'natural')===en} onClick={()=>edit({strength:en})}>
              <Preview part="expression" option={{...item.expression,strength:en}}/>{zh}
            </button>)}</div>}
          {Object.entries(fieldsFor(part,item[part],details)).filter(([key])=>key!=='strength'||part!=='expression').map(([key,[label,options]])=>
            <DetailChoice key={key} field={key} label={label} options={options} details={details} edit={edit}/>)}
          <button type="button" onClick={()=>edit({id:details.id})}>恢復原款</button>
          <button type="button" onClick={()=>edit({id:'none'})}>清除</button>
          </fieldset>
          {swap && <button type="button" onClick={()=>apply(swap)}>交換左右手</button>}
          <button type="button" onClick={()=>wardrobe({part,role,query,group,all,scroll:grid.current.scrollTop,cardScroll:cards.current.scrollTop})}>前往 C 穿搭設定</button>
        </aside></>}
      </div>{zoom && <button type="button" className="bp-zoom" onClick={()=>enlarge(null)}><Preview part={part} option={zoom}/>{zoom.zh} · 返回圖鑑</button>}</>}
    </dialog>
  </section>;
}
