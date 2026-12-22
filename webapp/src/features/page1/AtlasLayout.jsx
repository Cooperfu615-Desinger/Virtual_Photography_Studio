import {useLayoutEffect,useRef,useState} from 'react';
import {AtlasContext} from './atlasContext.js';

// The original fields own their data and callbacks. Only the navigator and
// the current gallery render into shared slots in this dialog.
export default function AtlasLayout({children,initialKey}) {
  const [rail,setRail]=useState(null);
  const [grid,setGrid]=useState(null);
  const [{id:selected,field},choose]=useState({id:'',field:''});
  const detail=useRef(null);
  useLayoutEffect(()=>{
    if(!rail)return;
    const first=()=> {
      const buttons=[...rail.querySelectorAll('button')];
      const match=buttons.find(b=>b.dataset.field===initialKey)||buttons[0];
      const active=rail.querySelector('[aria-pressed=true]');
      if (!active) match?.click();
      else if (active.dataset.field !== field) choose({id:active.dataset.target,field:active.dataset.field});
    };
    first();
    const observer=new MutationObserver(first);
    observer.observe(rail,{childList:true,subtree:true,attributeFilter:['data-field']});
    return ()=>observer.disconnect();
  },[rail,initialKey,field]);
  function select(id){
    const button=[...rail.children].find(entry=>entry.dataset.target===id);
    choose({id,field:button?.dataset.field});
    button?.scrollIntoView({block:'nearest',inline:'nearest'});
    requestAnimationFrame(()=>{
      const node=document.getElementById(id);
      if(!node||!detail.current)return;
      const tile = grid?.querySelector('.v5-tiles button[aria-pressed=true]');
      const tiles = tile?.closest('.v5-tiles');
      if (tiles) tiles.scrollTop += tile.getBoundingClientRect().top - tiles.getBoundingClientRect().top - 8;
      detail.current.scrollTop=0;
      const disclosure=node.closest('details');
      if(disclosure)disclosure.open=true;
      if (initialKey && grid?.childElementCount) grid.scrollIntoView({block:'nearest'});
    });
  }
  return <AtlasContext.Provider value={{rail,grid,selected,select,field}}>
    <div className="v5-layout">
      <nav className="v5-rail" ref={setRail} aria-label="選項分類"/>
      <div className="v5-grid" ref={setGrid}/>
      <div className="v5-details" data-current={field} ref={detail}>{children}</div>
    </div>
  </AtlasContext.Provider>;
}
