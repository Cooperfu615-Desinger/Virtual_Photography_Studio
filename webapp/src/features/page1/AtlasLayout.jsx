import {useLayoutEffect,useRef,useState} from 'react';
import {AtlasContext} from './atlasContext.js';

// The original fields own their data and callbacks. Only the navigator and
// the current gallery render into shared slots in this dialog.
export default function AtlasLayout({children,initialKey}) {
  const [rail,setRail]=useState(null);
  const [grid,setGrid]=useState(null);
  const [selected,choose]=useState('');
  const detail=useRef(null);
  useLayoutEffect(()=>{
    if(!rail)return;
    const first=()=> {
      const buttons=[...rail.querySelectorAll('button')];
      const match=buttons.find(b=>b.dataset.field===initialKey)||buttons[0];
      if(match&&!rail.querySelector('[aria-pressed=true]'))match.click();
    };
    first();
    const observer=new MutationObserver(first);
    observer.observe(rail,{childList:true});
    return ()=>observer.disconnect();
  },[rail,initialKey]);
  function select(id){
    choose(id);
    const button=[...rail.children].find(entry=>entry.dataset.target===id);
    button?.scrollIntoView({block:'nearest',inline:'nearest'});
    requestAnimationFrame(()=>{
      const node=document.getElementById(id);
      if(!node||!detail.current)return;
      const tile = grid?.querySelector('.v5-tiles button[aria-pressed=true]');
      const tiles = tile?.closest('.v5-tiles');
      if (tiles) tiles.scrollTop += tile.getBoundingClientRect().top - tiles.getBoundingClientRect().top - 8;
      if(!initialKey && id===rail.firstElementChild?.dataset.target){detail.current.scrollTop=0;return;}
      const target = node.closest('.wardrobe-editor-card--bottom') || node;
      const scroller = detail.current.scrollHeight > detail.current.clientHeight ? detail.current : null;
      if (scroller) scroller.scrollTop += target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 12;
      else if (initialKey) grid?.scrollIntoView({block:'nearest'});
    });
  }
  return <AtlasContext.Provider value={{rail,grid,selected,select}}>
    <div className="v5-layout">
      <nav className="v5-rail" ref={setRail} aria-label="選項分類"/>
      <div className="v5-grid" ref={setGrid}/>
      <div className="v5-details" ref={detail}>{children}</div>
    </div>
  </AtlasContext.Provider>;
}
