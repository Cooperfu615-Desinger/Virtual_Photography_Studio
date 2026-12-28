import { createPortal } from 'react-dom';
import InlineGallery from './InlineGallery.jsx';
import {AtlasContext} from '../page1/atlasContext.js';
import { useContext,useId,useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Copy, X, ZoomIn } from 'lucide-react';
import StudioDialog from '../../components/StudioDialog.jsx';
import { HairPhoto } from '../../components/HairAtlas.jsx';
import hair from '../page1/hairAtlas.json';
import { assetKey, fieldLabel, labels, matches, variants, selectSource, worldSource, performanceSources } from './catalog.js';
import TieredImage from './TieredImage.jsx';
import { hasActionImage, appearanceFile, squarePhotoKind, hasLookImage, hasStyleImage, imagePlan, indexPath } from './imageSources.js';
import './visualAtlas.css';

const delivery = { base: import.meta.env.BASE_URL };
let pending;
function useIndex() {
  const [index,set] = useState(null);
  useEffect(() => {
    pending ??= fetch(delivery.base + indexPath).then(response => {
      if (!response.ok) throw Error('index');
      return response.json();
    }).catch(() => { pending = undefined; return {}; });
    let active = true;
    pending.then(index => { if (active) set(index); });
    return () => { active = false; };
  }, []);
  return index;
}
function Photo({legacy,index,item,variant,level='thumb',fallback}) {
  if (hair[item?.id]) {
    const detail = level !== 'thumb';
    return <span className="va-photo"><HairPhoto key={item.id + detail} id={item.id}
      detail={detail} alt="" fallback={fallback || item.zh} /></span>;
  }
  const file = appearanceFile(item?.id);
  const plan = imagePlan(item, index, variant, level, delivery);
  if (legacy) plan.small.push(legacy);
  const kind = squarePhotoKind(item);
  return <span className="va-photo" data-head={kind === 'head' || undefined} data-gesture={kind === 'gesture' || undefined} data-prop={kind === 'prop' || undefined} data-look={hasLookImage(item?.id) || undefined} data-appearance={file?.split('-')[0]}><TieredImage {...plan} alt="" fallback={fallback || item?.zh}/></span>;
}
export function PerformancePhoto({legacy,item,variant,level='thumb'}) {
  const index = useIndex();
  return <Photo legacy={legacy} index={index} item={item} variant={variant} level={level}/>;
}

export function StyleCaption({name}) {
  const [artist, description] = name.split('｜');
  return description ? <span className="va-style-caption">{artist}<span>{description}</span></span> : name;
}

// A separate button keeps browsing out of the editor's delegated pick handler.
export function StyleZoom({item,items}) {
  const kind = hasActionImage(item.id) ? 'action' : hasLookImage(item.id) ? 'look' : squarePhotoKind(item) || 'style';
  const match = o => kind === 'action' ? hasActionImage(o.id) : kind === 'look' ? hasLookImage(o.id) : kind === 'style' ? hasStyleImage(o.id) : squarePhotoKind(o) === kind;
  const [open,setOpen] = useState(false);
  return <>
    <button type="button" className="va-style-open" aria-label={'放大' + item.zh} aria-haspopup="dialog"
      onClick={() => setOpen(true)}><ZoomIn size={15} aria-hidden="true"/>放大</button>
    {open && createPortal(<Gallery source={{kind,items:items.filter(match)}}
      zoom={item} close={() => setOpen(false)}/>,document.body)}
  </>;
}

// Look at one place at full size without changing the selection.
export function SourceZoom({source,item}) {
  const index = useIndex();
  const [open,setOpen] = useState(false);
  return <>
    <button type="button" className="va-source-zoom" aria-label={'放大' + item.zh} aria-haspopup="dialog"
      onClick={() => setOpen(true)}><ZoomIn size={15} aria-hidden="true"/>放大</button>
    {open && createPortal(<Gallery source={source} index={index} zoom={item} close={() => setOpen(false)}/>,document.body)}
  </>;
}

function Gallery({source,index,close,zoom}) {
  const {items,kind,value,none,random,reason,disabled,apply} = source;
  const [query,search] = useState('');
  const [group,filter] = useState('');
  const [variant,choose] = useState(source.variant);
  const [large,enlarge] = useState(false);
  const [stack,setStack] = useState(zoom ? [{item:zoom}] : []);
  const list = useRef(), body = useRef(), backButton = useRef(), restore = useRef();
  const current = stack.at(-1);
  const choices = Object.entries(variants[kind] || {});
  const filtered = items.filter(o => matches(o,group,query,index?.[assetKey(o.id,variant)]?.code || hair[o.id]));
  const selected = items.find(o => o.id === value);
  const photography = kind==='action' || kind==='style' || kind==='framing' || kind==='orbit' || kind==='angle' || kind==='head' || kind==='gesture' || kind==='prop';
  const readonly = disabled || !!reason || !apply;
  const blocked = item => readonly || item.disabled;
  const show = (opener,item,compare=false) => {
    enlarge(false);
    setStack([...stack,{item,compare,opener,trigger:opener.textContent,scroll:body.current.scrollTop}]);
  };
  const back = () => {
    if (!current?.opener) return close();
    restore.current = current;
    enlarge(false);
    setStack(stack.slice(0,-1));
  };
  useLayoutEffect(() => {
    if (restore.current) {
      const {opener,scroll,trigger} = restore.current;
      restore.current = null;
      body.current.scrollTop = scroll;
      const target = opener.isConnected ? opener : [...body.current.closest('.va-shell').querySelectorAll('.va-compare button,.va-variants button')]
        .find(button => button.textContent === trigger);
      (target || backButton.current)?.focus({preventScroll:true});
    } else if (current) {
      body.current.scrollTop = 0;
      body.current.scrollLeft = 0;
      backButton.current.focus({preventScroll:true});
    }
  },[current]);
  const move = step => {
    const i = filtered.findIndex(o => o.id === current.item.id);
    enlarge(false);
    setStack([...stack.slice(0,-1),{...current,item:filtered[(i+step+filtered.length)%filtered.length]}]);
  };
  const commit = id => { apply(id,variant); close(); };
  const groups = [...new Set(items.map(o => o.group).filter(Boolean))];
  return <StudioDialog className="va-dialog" label={(kind==='look'?'完整造型':fieldLabel(kind))+'圖鑑'} onClose={back}>
    <div className={'va-shell va-'+kind} onKeyDown={e => {
      if (photography && (e.ctrlKey || e.metaKey)) e.stopPropagation();
      if (e.key==='Escape') {
        e.preventDefault();
        back();
      }
      if (current && ['ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        move(e.key==='ArrowLeft' ? -1 : 1);
      }
    }}>
      <div className="va-bar">
        {current && <button ref={backButton} onClick={back}>返回</button>}
        <div className="va-title"><small>共用圖鑑</small><h2>{current?.item.zh || fieldLabel(kind)+'圖鑑'}</h2></div>
        <button aria-label="關閉" onClick={close}><X size={18}/></button>
      </div>
      <div className="va-tools" hidden={!!current}>
        {groups.length > 1 && <div className="va-row" role="group" aria-label="分類">
          {['',...groups].map(g => <button key={g} aria-pressed={group===g} onClick={() => {filter(g); list.current.scrollTop=0;}}>{g||'全部分類'}</button>)}
        </div>}
        <div className="va-row va-search">
          <input type="search" aria-label="搜尋圖鑑" placeholder="名稱、英文、別名或編號" onChange={e => {search(e.target.value); list.current.scrollTop=0;}} value={query}/>
          <button onClick={() => {search('');filter('');list.current.scrollTop=0;}}>清除</button>
        </div>
      </div>
      {choices.length>0 && !current?.compare && <div className="va-row va-variants">
        {choices.map(([v,name]) => <button key={v} aria-pressed={variant===v} onClick={() => {choose(v);enlarge(false);}}>{name}</button>)}
        {current && <button onClick={e => stack.at(-2)?.compare ? back() : show(e.currentTarget,current.item,true)}>比較</button>}
      </div>}
      {index && !Object.keys(index).length && kind!=='hairstyle' && <span role="status">圖片索引暫時無法載入，仍可使用文字選項。</span>}
      <div className="va-list" ref={list} hidden={!!current}>
        {!zoom && filtered.map(o => <article key={o.id} className={o.id===value?'va-selected':''}>
          <button className="va-card" aria-current={o.id===value ? 'true' : undefined} disabled={apply && blocked(o)} onClick={e => apply ? commit(o.id) : show(e.currentTarget,o)}>
            <Photo index={index} item={o} variant={variant}/><strong>{o.zh}</strong>
          </button>
          <div className="va-row"><button onClick={e => show(e.currentTarget,o)}><ZoomIn size={15}/>放大</button>
            {!!choices.length && <button onClick={e => show(e.currentTarget,o,true)}>比較</button>}</div>
        </article>)}
        {!filtered.length && <p>沒有符合的項目</p>}
      </div>
      <div className="va-view" ref={body} hidden={!current}>
        {current && (current.compare ? <div className="va-compare">{choices.map(([v,name]) =>
          <button key={v} onClick={e => {choose(v);show(e.currentTarget,current.item);}}>
            <Photo index={index} item={current.item} variant={v} level="preview"/>{name}
          </button>)}</div> :
          <button className="va-zoom" aria-label={large?'縮小':'放大細節'} aria-pressed={large} onClick={() => enlarge(!large)}>
            <Photo index={index} item={current.item} variant={variant} level={large || photography || hasLookImage(current.item.id)?'hd':'preview'}/>
          </button>)}
      </div>
      <div className="va-bar">
        {current ? <>
          <button onClick={() => move(-1)} disabled={filtered.length<2}>上一張</button>
          <button onClick={() => move(1)} disabled={filtered.length<2}>下一張</button>
          {!current.compare && !readonly && <button className="va-primary" disabled={current.item.disabled} onClick={() => commit(current.item.id)}>套用</button>}
        </> : <>
          <span>{reason || selected?.zh || (value===none?'全無':source.options && random==='random' && !value?'未指定':apply?'隨機':'僅供預覽')}</span>
          {!readonly && random!==undefined && <button onClick={() => commit(random)}>隨機</button>}
          {!readonly && none!==undefined && <button disabled={value===none} onClick={() => commit(none)}>全無</button>}
          <button onClick={close}>取消</button>
        </>}
      </div>
    </div>
  </StudioDialog>;
}

export function AtlasField({field,onChange,onCopy}) {
  const index = useIndex();
  const {control} = field;
  const source = selectSource(field,onChange);
  return <VisualChoice source={source} index={index} control={control} onCopy={onCopy}/>;
}

export function SourceChoice({source,children}) {
  const index = useIndex();
  return <VisualChoice source={source} index={index} controlSlot={children}/>;
}

function VisualChoice({source,index,control,onCopy,controlSlot}) {
  const {kind,items,value,none,random,reason} = source;
  const disabled = source.disabled || !!reason;
  const label = source.label || control?.label || (kind==='duoAction'?'雙人指定動作':fieldLabel(kind));
  const id = 'va-'+(control?.key || kind);
  const options = source.options || [...(none!==undefined ? [{id:none,zh:'全無'}] : []),...items];
  const selected = source.preview || items.find(o => o.id===value) || source.legacy;
  const [open,set] = useState('');
  const layout=useContext(AtlasContext);
  const uid=useId();
  const appearance = items.some(item => appearanceFile(item.id));
  if(layout&&source.apply)return <>
    <InlineGallery layout={layout} id={uid} field={control?.key||kind} label={label} source={source} copy={onCopy}
      zoom={appearance ? set : undefined}
      photo={(item,preview)=><Photo item={item} index={index} level={preview && !appearance && !hair[item.id] ? 'preview' : 'thumb'} variant={source.variant}/>}/>
    {appearance && open && createPortal(
      <Gallery source={source} index={index} zoom={open} close={()=>set('')}/>, document.body)}
  </>;
  return <div className={'field va-field'+(disabled?' field-disabled':'')}>
    {control && <div className="field-heading-row"><label htmlFor={id}>{control.displayLabel || control.label}</label>
      <button className="icon-btn control-copy-icon-btn" disabled={disabled || !selected?.en} aria-label={'Copy '+control.label+' prompt'} onClick={() => onCopy(selected.en)}><Copy size={14}/></button></div>}
    <div className="va-pick">
      <button disabled={source.disabled} aria-label={'開啟'+fieldLabel(kind)+'圖鑑'} onClick={() => set('list')}>
        <Photo index={index} item={selected} variant={source.variant} fallback={selected?.zh || (value===none?'全無':control && random==='random' && !value?'未指定':source.apply?'隨機':'參照')}/>
      </button>
      <div>
        {source.externalSelect ? controlSlot : source.apply ? <select id={id} aria-label={label} disabled={disabled} value={value ?? ''} onChange={e => source.apply(e.target.value,source.variant)}>
          {control && random==='random' && <option value="">未指定</option>}
          {random!==undefined && <option value={random}>隨機</option>}
          {source.legacy && <option value={source.legacy.id} disabled>{source.legacy.zh}</option>}
          {options.map(o => <option key={o.id} disabled={o.disabled} value={o.id}>{o.zh}</option>)}
        </select> : <strong>{selected?.zh || label}</strong>}
        <div className="va-row">
          {none!==undefined && <button disabled={disabled || value===none} onClick={() => source.apply(none)}>全無</button>}
          <button className="secondary" disabled={source.disabled} onClick={() => set('list')}>圖鑑</button>
          <button disabled={source.disabled || !selected || !!source.legacy} onClick={() => set('zoom')}>放大</button>
        </div>
      </div>
    </div>
    {kind==='hairStylingState' && <div className="va-styles">
      {items.map(item => <button key={item.id} type="button" aria-pressed={item.id===value}
        disabled={disabled || item.disabled} onClick={() => source.apply(item.id)}>
        <Photo index={index} item={item}/>{item.zh}
      </button>)}
    </div>}
    {control?.helpText && <small className="field-help">{control.helpText}</small>}
    {open && createPortal(<Gallery index={index} source={source} close={() => set('')} zoom={open==='zoom' && selected}/>,document.body)}
  </div>;
}

export function AtlasShortcuts({duo,locks,controls,context,updateLocks,fieldFor,onChange,world,capture,imported}) {
  const index = useIndex();
  const [open,set] = useState('');
  const [person,switchRole] = useState('A');
  const role = duo ? person : 'single';
  const sources = {...performanceSources(locks,role,controls,context,updateLocks),world:worldSource(world?.worldLocation)};
  if (variants.world[world?.sceneMode]) sources.world.variant = world.sceneMode;
  for (const kind of ['top','hairstyle']) {
    const field = fieldFor(kind+(duo?role:'')+'Id');
    if (field) sources[kind] = selectSource(field,onChange);
  }
  return <div className="workbench-shortcuts" role="group" aria-label="圖鑑快捷入口">
    {duo && ['A','B'].map((r,i) => <button key={r} className="secondary" aria-pressed={person===r} onClick={() => switchRole(r)}>人物 {i+1}</button>)}
    {Object.entries(labels).map(([kind,label]) => {
      const s = sources[kind];
      const off = !s || s.disabled || (kind!=='world' && (imported || (capture && ['expression','gaze'].includes(kind))));
      const item = s?.items.find(o => o.id===s.value) || s?.items[0];
      return <button key={kind} className={'secondary va-'+kind} disabled={off} aria-haspopup="dialog" aria-label={label} onClick={() => set(kind)}>
        <Photo index={index} item={item} variant={s?.variant}/>{label}
      </button>;
    })}
    {open && <Gallery source={sources[open]} index={index} close={() => set('')}/>}
  </div>;
}
