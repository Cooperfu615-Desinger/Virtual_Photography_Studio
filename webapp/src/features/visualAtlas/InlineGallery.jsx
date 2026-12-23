import {createPortal} from 'react-dom';
import {useLayoutEffect,useRef,useState} from 'react';
import {recallPlace,rememberPlace} from '../page1/atlasContext.js';
import {galleryState} from './galleryState.js';

export default function InlineGallery({layout,id,field,label,source,photo,copy,zoom}) {
  const place=[layout.place,field,label].join('/');
  const [group,setGroup]=useState(()=>recallPlace(place).group||'');
  const [all,showAll]=useState(()=>!!recallPlace(place).all);
  const tiles=useRef(null);
  const {items,value,none,random,apply,disabled,reason}=source;
  const current=items.find(x=>x.id===value)||source.legacy;
  const groups=[...new Set(items.map(x=>x.group).filter(Boolean))];
  const active=layout.selected===id;
  const blocked=disabled||!!reason||!apply;
  const matches=items.filter(x=>!group||!groups.includes(group)||x.group===group);
  const list=matches.some(x=>!x.disabled)?matches.filter(x=>all||!x.disabled||x.id===value):matches;
  const {unavailable,waiting,idle}=galleryState({field,items,matches,value,none,reason});
  const chosen=current?'item':value==='any'?'any':value===none?'none':'random';
  const name=current?.zh||(value==='any'?'任意':'')||(value===none?'全無':'隨機');
  const scenePreview=!!current && ['location','lightingId','lightDirectionId'].includes(field);
  const grid=layout.grid;
  useLayoutEffect(()=>{
    const list=tiles.current;
    if(!active||!grid||!list)return;
    const saved=recallPlace(place);
    if(saved.value===value&&saved.scrollGroup===group&&saved.scroll!==undefined){list.scrollTop=saved.scroll;return;}
    const tile=list.querySelector('button[aria-pressed=true]');
    if(tile)list.scrollTop+=tile.getBoundingClientRect().top-list.getBoundingClientRect().top-8;
    // Choosing a picture must not move the list under the pointer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[active,grid,group,place]);
  return <div id={id} className="v5-choice" data-detail-active={active} data-choice={field} data-scene-preview={scenePreview || undefined}>
    {layout.rail&&createPortal(<button data-target={id} data-field={field} data-label={label} title={`${label} · ${name}`} aria-pressed={active} onClick={()=>{layout.select(id);source.onFocus?.()}}>
      {label}<small>{blocked?'暫停 · ':''}{name}</small>
    </button>,layout.rail)}
    <strong>{scenePreview ? name : label}</strong>
    {current&&<button className="v5-link" aria-label={scenePreview ? name : undefined} onClick={()=>{layout.select(id);source.onFocus?.()}}>
      {photo(current, active)}{!scenePreview&&name}
    </button>}
    {!idle&&<div className="va-row" role="group" aria-label={label+'快速選擇'}>
      {none!==undefined&&<button aria-pressed={chosen==='none'} disabled={blocked} onClick={()=>apply(none)}>全無</button>}
      {random!==undefined&&<button aria-pressed={chosen==='random'} disabled={blocked} onClick={()=>apply(random)}>隨機</button>}
      {source.any&&<button aria-pressed={chosen==='any'} disabled={blocked} onClick={()=>apply(source.any)}>任意</button>}
      {copy&&current?.en&&<button onClick={()=>copy(current.en)}>複製</button>}
    </div>}
    <small>{reason||source.description||current?.descriptionZh||current?.desc}</small>
    {active&&layout.grid&&createPortal(<>
      {!waiting&&<div className="v5-filters">
        {groups.length>1&&['',...groups].map(g=><button key={g} aria-pressed={g===group} onClick={()=>{setGroup(g);rememberPlace(place,{group:g});source.onGroup?.(g)}}>{g||'全部'}</button>)}
        {items.some(x=>x.disabled)&&<button aria-pressed={all} onClick={()=>{showAll(!all);rememberPlace(place,{all:!all})}}>{all?'只看相容':'顯示全部'}</button>}
      </div>}
      {(blocked||unavailable)&&<div role="status" className="v5-reason" data-waiting={idle||undefined}>
        {reason || (waiting ? '請先選擇支援手勢的指定動作。' : matches[0]?.reason || '目前設定由其他選項接管。')}
        {waiting&&layout.rail?.querySelector('[data-field="specifiedActionId"]')&&
          <button type="button" onClick={()=>layout.rail.querySelector('[data-field="specifiedActionId"]').click()}>選擇指定動作</button>}
      </div>}
      {!waiting&&<div className="v5-tiles" key={group} ref={tiles}
        onScroll={event=>rememberPlace(place,{scroll:event.currentTarget.scrollTop,scrollGroup:group,value})}>
        {list.map(x=>{
          const tile = <button key={x.id} aria-pressed={x.id===value} disabled={blocked||x.disabled} onClick={()=>{apply(x.id,source.variant);source.onFocus?.()}}>
            {photo(x, true)}{x.zh}{x.disabled&&<small>{x.reason||'目前不適用'}</small>}
          </button>;
          return zoom ? <div className="va-appearance-tile" key={x.id}>
            {tile}
            <button type="button" aria-label={'放大'+x.zh} onClick={()=>zoom(x)}>放大</button>
          </div> : tile;
        })}
        {!list.length&&<p>沒有符合的選項，請調整分類或顯示全部。</p>}
      </div>}
    </>,layout.grid)}
  </div>;
}
