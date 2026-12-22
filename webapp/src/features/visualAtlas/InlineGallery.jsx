import {createPortal} from 'react-dom';
import {useState} from 'react';
export default function InlineGallery({layout,id,field,label,source,photo,copy}) {
  const [group,setGroup]=useState('');
  const [all,showAll]=useState(false);
  const {items,value,none,random,apply,disabled,reason}=source;
  const current=items.find(x=>x.id===value)||source.legacy;
  const groups=[...new Set(items.map(x=>x.group).filter(Boolean))];
  const active=layout.selected===id;
  const blocked=disabled||!!reason||!apply;
  const matches=items.filter(x=>!group||!groups.includes(group)||x.group===group);
  const list=matches.some(x=>!x.disabled)?matches.filter(x=>all||!x.disabled||x.id===value):matches;
  const name=current?.zh||(value==='any'?'任意':'')||(value===none?'全無':'隨機');
  return <div id={id} className="v5-choice">
    {layout.rail&&createPortal(<button data-target={id} data-field={field} aria-pressed={active} onClick={()=>{layout.select(id);source.onFocus?.()}}>
      {label}<small>{blocked?'暫停 · ':''}{name}</small>
    </button>,layout.rail)}
    <strong>{label}</strong>
    <button className="v5-link" onClick={()=>{layout.select(id);source.onFocus?.()}}>{current&&photo(current)}{name}</button>
    <div className="va-row">
      {none!==undefined&&<button disabled={blocked} onClick={()=>apply(none)}>全無</button>}
      {random!==undefined&&<button disabled={blocked} onClick={()=>apply(random)}>隨機</button>}
      {source.any&&<button disabled={blocked} onClick={()=>apply(source.any)}>任意</button>}
      {copy&&current?.en&&<button onClick={()=>copy(current.en)}>複製</button>}
    </div>
    <small>{reason||current?.descriptionZh||current?.desc}</small>
    {active&&layout.grid&&createPortal(<>
      <div className="v5-filters">
        {groups.length>1&&['',...groups].map(g=><button key={g} aria-pressed={g===group} onClick={()=>{setGroup(g);source.onGroup?.(g)}}>{g||'全部'}</button>)}
        {items.some(x=>x.disabled)&&<button aria-pressed={all} onClick={()=>showAll(!all)}>{all?'只看相容':'顯示全部'}</button>}
      </div>
      <div className="v5-tiles" key={group}>
        {list.map(x=><button key={x.id} aria-pressed={x.id===value} disabled={blocked||x.disabled} onClick={()=>{apply(x.id,source.variant);source.onFocus?.()}}>
          {photo(x)}{x.zh}{x.disabled&&<small>{x.reason||'目前不適用'}</small>}
        </button>)}
        {!list.length&&<p>沒有符合的選項，請調整分類或顯示全部。</p>}
      </div>
    </>,layout.grid)}
  </div>;
}
