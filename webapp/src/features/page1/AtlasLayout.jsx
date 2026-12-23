import {useLayoutEffect,useRef,useState} from 'react';
import {AtlasContext,recallPlace,rememberPlace} from './atlasContext.js';

// Portals append in mount order. Keep the navigator in the order of its fields.
function orderRail(rail){
  const target=button=>document.getElementById(button.dataset.target);
  const ordered=[...rail.children].sort((a,b)=>{
    const from=target(a), to=target(b);
    if(!from||!to)return 0;
    return from.compareDocumentPosition(to)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1;
  });
  ordered.forEach((button,index)=>{if(rail.children[index]!==button)rail.insertBefore(button,rail.children[index]);});
}

// The original fields own their data and callbacks. Only the navigator and
// the current gallery render into shared slots in this dialog.
export default function AtlasLayout({children,initialKey,place}) {
  const [rail,setRail]=useState(null);
  const [grid,setGrid]=useState(null);
  const [{id:selected,field},choose]=useState({id:'',field:''});
  const detail=useRef(null);
  useLayoutEffect(()=>{
    if(!rail)return;
    const first=()=> {
      orderRail(rail);
      const buttons=[...rail.querySelectorAll('button:not(:disabled)')];
      const last=recallPlace(place);
      const match=initialKey ? buttons.find(b=>b.dataset.field===initialKey)
        : buttons.find(b=>b.dataset.field===last.field&&b.dataset.label===last.label);
      const active=rail.querySelector('[aria-pressed=true]');
      if (!active) (match||buttons[0])?.click();
      else if (active.dataset.field !== field) choose({id:active.dataset.target,field:active.dataset.field});
    };
    first();
    const observer=new MutationObserver(first);
    observer.observe(rail,{childList:true,subtree:true,attributeFilter:['data-field']});
    return ()=>observer.disconnect();
  },[rail,initialKey,field,place]);
  function select(id){
    const button=[...rail.children].find(entry=>entry.dataset.target===id);
    choose({id,field:button?.dataset.field});
    if(button)rememberPlace(place,{field:button.dataset.field,label:button.dataset.label});
    button?.scrollIntoView({block:'nearest',inline:'nearest'});
    requestAnimationFrame(()=>{
      const node=document.getElementById(id);
      if(!node||!detail.current)return;
      detail.current.scrollTop=0;
      const disclosure=node.closest('details');
      if(disclosure)disclosure.open=true;
      if (initialKey && grid?.childElementCount) grid.scrollIntoView({block:'nearest'});
    });
  }
  return <AtlasContext.Provider value={{rail,grid,selected,select,field,place}}>
    <div className="v5-layout">
      <nav className="v5-rail" ref={setRail} aria-label="選項分類"/>
      <div className="v5-grid" ref={setGrid}/>
      <div className="v5-details" data-current={field} ref={detail}>{children}</div>
    </div>
  </AtlasContext.Provider>;
}
