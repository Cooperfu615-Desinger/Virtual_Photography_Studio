import { useRef, useState } from 'react';
import pictures from '../data/jewelryThumbnails.json';

function Picture({item,large=false}) {
  const [failed,setFailed] = useState(false);
  const filename = pictures[item?.id];
  const size=large?256:104;
  if (!filename || failed) return <span className="jewel-placeholder">{failed?'圖片暫缺':item?.id==='random'?'隨機待選':item?.id==='none'?'全無':'歷史款'}</span>;
  return <img alt={item.zh+' 原款示意'} loading="lazy" decoding="async" width={size} height={size}
    onError={()=>setFailed(true)} src={import.meta.env.BASE_URL+'jewelry/'+filename}/>;
}

export default function JewelryPreview({item,options,disabled,onSelect}) {
  const dialog = useRef(null);
  const [show,setShow] = useState('');
  function open(mode) {
    setShow(mode);
    dialog.current.showModal();
  }
  return <div className="jewel-preview">
    <button type="button" className="jewel-photo" disabled={!pictures[item?.id]} aria-label={'放大'+(item?.zh || '')}
      onClick={()=>open('zoom')}><Picture key={item?.id} item={item}/></button>
    <div><button type="button" disabled={disabled} onClick={()=>open('browse')}>款式圖鑑</button>
      <small>固定原款圖</small></div>
    <dialog className="jewel-dialog" ref={dialog} onClose={()=>setShow('')} aria-label={show==='zoom'?'原款放大':'款式圖鑑'}>
      <header><strong>{show==='zoom'?item?.zh:'款式圖鑑'}</strong>
        <button type="button" onClick={()=>dialog.current.close()}>關閉</button></header>
      {show==='zoom' && <Picture item={item} large/>}
      {show==='browse' && <div className="jewel-gallery">{options.filter(o=>pictures[o.id]).map(o=>
        <button key={o.id} type="button" aria-pressed={o.id===item?.id} onClick={()=>{
          dialog.current.close();
          onSelect(o.id);
        }}><Picture item={o}/>{o.zh}</button>)}</div>}
    </dialog>
  </div>;
}
