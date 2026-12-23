import {quick,frameSign} from '../lib/engine/performanceHead.js';
import {headCards} from '../lib/engine/headCards.js';
import {randomPerformance} from '../lib/engine/performanceProjection.js';
import HeadGazeStudio from './HeadGazeStudio.jsx';
import {SourceChoice,PerformancePhoto} from '../features/visualAtlas/VisualAtlas.jsx';
import {performanceSources} from '../features/visualAtlas/catalog.js';
import {performanceImage,headReferences,partSource} from '../features/visualAtlas/performance.js';
import {moodFor,directions} from '../lib/engine/headGaze.js';
import {artwork,featureArt} from '../lib/engine/performanceArt.js';
import {AtlasContext} from '../features/page1/atlasContext.js';
import {useContext,useState} from 'react';
import {sections as labels,keys,swapPerformance} from '../lib/engine/performanceState.js';
import {catalogFor,fieldsFor,modelFor,changeModel} from '../lib/engine/performanceCatalog.js';
import './performance.css';

const sections={...labels,gaze:'眼神'};
function Preview({option,part,grip=false,level}) {
  const [failed,setFailed]=useState('');
  const [broken,setBroken]=useState('');
  if(part==='expression' && option?.code) return <span className="bp-art">
    <PerformancePhoto item={option} variant={option.strength || 'natural'} level={level}/>
  </span>;
  const file=!grip && performanceImage(part,option);
  const url=file && import.meta.env.BASE_URL+file;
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
  const layout=useContext(AtlasContext);
  const [localPart,setPart]=useState(back?.part || '');
  const part=layout ? (keys.includes(layout.field) ? layout.field : '') : localPart;
  const [query,search]=useState(back?.query || '');
  const [group,filter]=useState(back?.group || '');
  const [all]=useState(!!back?.all);
  const studio=['head','gaze'].includes(part);

  const catalog=catalogFor(controls);
  const model=modelFor(locks,role,catalog,context);
  const {state,item,active,paused,notes,rules}=model;
  const apply=(patch,pool)=>updateLocks(prev=>changeModel(prev,role,patch,catalog,pool));
  const choose=k=>{
    if(layout) layout.rail?.querySelector(`[data-field="${k}"]`)?.click();
    else setPart(k);
    search('');filter('');
  };
  const toggle=k=><button type="button" aria-label={sections[k]+'鎖定'} aria-pressed={!!state[k].locked} onClick={()=>apply({[k]:{locked:!state[k].locked}})}>{state[k].locked?'已鎖定':'鎖定'}</button>;
  const tabs=duo && <div className="bp-tabs">{['A','B'].map((r,i)=><button type="button" key={r} aria-pressed={r===role} onClick={()=>setPerson(r)}>人物 {i+1}</button>)}</div>;
  const details=part && state[part];
  const edit=delta=>apply({[part]:delta});
  const swap=swapPerformance(state,rules);
  const count=Object.keys(paused).length;
  const mood=moodFor(state.gaze);
  const sources=performanceSources(locks,role,controls,context,updateLocks);
  sources.head=headReferences(locks,context,model);
  for(const key of ['gesture','prop']) sources[key]=partSource(key,model,catalog,apply);
  const detailSummary=k=>{
    if(k==='gaze')return mood?.zh||'自然決定';
    const selected=state[k];
    const names=Object.entries(fieldsFor(k,item[k],selected)).map(([key,[,options]])=>
      options.find(([,v])=>v===selected[key])?.[0]).filter(Boolean);
    if(k==='head'&&rules.head.angles) names.push(Object.values(rules.head.angles).map(a=>a+'°').join(' / '));
    return names.join(' · ');
  };
  const summary=k=>paused[k] ? '暫停 · '+paused[k] : notes[k] || ({left:'左手',right:'右手',both:'雙手'}[active[k]?.used] || '正常使用');
  sources.head.apply=code=>{
    const card=headCards.find(c=>c.code===code);
    apply({ ...(!state.head.locked&&{head:{id:quick[0].id,...card.pose(frameSign(locks,context?.action)||-1),reference:code}}),
      ...(card.eye!=null&&!state.gaze.locked&&{gaze:{id:directions[card.eye].id}})});
  };
  sources.head.disabled=state.head.locked&&state.gaze.locked;
  for(const key of keys)sources[key].onFocus=()=>{
    search('');filter('');
  };
  for(const key of ['gesture','expression','prop']){
    const src=sources[key];
    const images=new Map(src.items.map(o=>[o.id,o.image]));
    src.items=catalog[key].filter(o=>!['none','random'].includes(o.id)).map(o=>{
      const candidate={...locks,performance:{version:2,[role]:{...state,[key]:{id:o.id}}}};
      const reason=modelFor(candidate,role,catalog,context).rules[key].reason;
      return {...o,image:images.get(o.id),reason,disabled:!!reason&&o.id!==state[key].id};
    });
  }
  return <section className="bp">
    {tabs}
    {keys.map(k=><div className="va-part" key={k}>
      {!layout && <div className="bp-row">
        <button type="button" data-performance-part={k} onClick={()=>choose(k)}>
          <span><b>{sections[k]} · {k==='gaze'&&directions.find(o=>o.id===state.gaze.id)?.zh||item[k]?.zh||'原設定'}</b>
            <span className="bp-detail">{detailSummary(k)}</span><small data-paused={!!paused[k]}>{summary(k)}</small>
          </span>
        </button>
        {toggle(k)}
      </div>}
      <SourceChoice source={sources[k]}/>
      <button className="va-edit" type="button" onClick={()=>choose(k)}>調整{sections[k]}細節</button>
    </div>)}
    {!!count && <button type="button" onClick={()=>choose(Object.keys(paused)[0])}>查看 {count} 項暫停</button>}
    {part&&<section className="v5-performance"><strong>{sections[part]}細節</strong>
      <div className={'bp-main'+(studio?' hg-layout':'')}>
        <nav>{!layout && tabs}{!layout && keys.map(k=><button type="button" key={k} aria-pressed={part===k} onClick={()=>choose(k)}>{sections[k]}{paused[k]?' · 暫停':''}</button>)}
          {role==='single' && <button type="button" onClick={()=>apply(Object.fromEntries(keys.filter(k=>!state[k].locked).map(k=>[k,{id:'random'}])),'classic')}>經典隨機</button>}
          <button type="button" onClick={()=>{
            const next=randomPerformance(locks,role,catalog,context);
            updateLocks(()=>next);
          }}>擴充隨機</button>
          <button type="button" onClick={()=>apply(Object.fromEntries(keys.filter(k=>!state[k].locked).map(k=>[k,k==='gaze'?{id:'none',moodId:null}:{id:'none'}])))}>清除未鎖定</button></nav>
        {studio?<HeadGazeStudio key={role+part} {...{model,locks,context,role,catalog,part,apply,toggle,choose,updateLocks,filter,search,query,group}}/>:<>
        <aside>{!layout && <h3>{item[part]?.zh || '原設定'}</h3>}{toggle(part)}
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
          <button type="button" onClick={()=>wardrobe({part,role,query,group,all,scroll:0,cardScroll:0})}>前往 C 穿搭設定</button>
        </aside></>}
      </div></section>}
  </section>;
}
