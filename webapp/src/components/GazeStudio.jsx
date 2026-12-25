import {PerformancePhoto} from '../features/visualAtlas/VisualAtlas.jsx';
import {useState} from 'react';
import {directions,moodGroups,moods} from '../lib/engine/headGaze.js';

export default function GazeStudio({model,targets,apply,scale,photo,mutual,filter,search,query,group}){
  const {gaze}=model.state;
  const matches=moods.filter(m=>(!group||m.group===group)&&(m.code+m.zh+m.group).includes(query.trim().toUpperCase()));
  const select=o=>o.id==='look-mutual'?mutual():apply({gaze:{id:o.id}});
  const choice=(o,label=o.zh)=><button key={o.id} aria-pressed={gaze.id===o.id} disabled={!!o.reason}
    title={o.reason} onClick={()=>select(o)}>{label}{o.reason&&' · '+o.reason}</button>;
  return <fieldset disabled={!!gaze.locked}>
    <h4>注視方向</h4>
    <div className="hg-grid hg-dir">{directions.map((o,i)=>choice(scale<0&&[7,8].includes(i)?directions[15-i]:o,o.zh))}</div>
    {!!targets.length&&<><h4>看向特定目標</h4><div className="hg-wrap">{targets.map(o=>choice(o))}</div></>}
    <div className="hg-wrap"><h4>眼神氛圍</h4>
      <button aria-pressed={!gaze.moodId} onClick={()=>apply({gaze:{moodId:null}})}>自然決定</button>
      <button onClick={()=>apply({gaze:{id:'none',moodId:null}})}>清除眼神</button>
    </div>
    <input type="search" aria-label="搜尋眼神" value={query} placeholder="搜尋名稱或編號" onChange={e=>{filter('');search(e.target.value)}}/>
    <div className="hg-wrap">{['',...moodGroups].map(g=><button key={g} aria-pressed={group===g}
      onClick={()=>{filter(g);search('')}}>{g||'全部'}</button>)}</div>
    {!matches.length&&<button onClick={()=>{filter('');search('')}}>查無眼神 · 顯示全部</button>}
    <div className="hg-grid">{matches.map(m=><button key={m.id} aria-pressed={gaze.moodId===m.id}
      onClick={()=>apply({gaze:{moodId:m.id}})}>{photo(m.code,m.zh)}{m.zh}</button>)}</div>
  </fieldset>;
}

export function AtlasPhoto({code,label,level}){
  const [failed,setFailed]=useState(false);
  if (code.startsWith('head-')) return <PerformancePhoto level={level}
    item={{id:code.slice(5), image:'head-gaze/'+code+'.webp', zh:label || code}}/>;
  const mood=moods.find(m=>m.code===code);
  if(mood)return <span className="va-gaze"><PerformancePhoto item={mood}/></span>;
  return failed?<span>{label} · 圖片未載入</span>:<img alt={label||code} loading="lazy"
    src={import.meta.env.BASE_URL+'head-gaze/'+code+'.webp'} onError={()=>setFailed(true)}/>;
}
