import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Columns2, Download, Star, Trash2 } from 'lucide-react';
import DllDialog from './DllDialog.jsx';
import DllHistoryPreview from './DllHistoryPreview.jsx';
import { groupByDay, imageRatio } from '../lib/dllGallery.js';
import { DLL_TASK_LABELS, taskNeedsAttention } from '../lib/dllWorkspaceController.js';
import '../styles/dllGallery.css';

const SIZES = [['s', '小'], ['m', '中'], ['l', '大']];
// Remembered while the page is open. Not a saved setting.
let lastSize = 'm';
const settled = task => task.status !== 'waiting' && !taskNeedsAttention(task);

export function StarButton({ image, onStar }) {
  return <button type="button" className="dll-star" data-star={image.key} disabled={!settled(image.task)} aria-pressed={Boolean(image.starred)}
    aria-label={image.starred ? '取消星號' : '加星號'} onClick={onStar && (() => onStar(image))}><Star size={18} aria-hidden="true" /></button>;
}

// Only tiles near the visible area hold a thumbnail, so a long history stays light.
const Tile = memo(function Tile({ image, watch, size, picking, picked, last, tag }) {
  const element = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => watch(element.current, setNear), [watch]);
  return <div ref={element} className={`dll-tile${picked ? ' picked' : ''}${last ? ' last' : ''}`} style={{ '--ratio': imageRatio(image) }} data-tile={image.key}>
    <button type="button" className="dll-tile-open" data-open={image.key} aria-label={picking ? `選取 ${image.label}` : `檢視 ${image.label}`} aria-pressed={picking ? picked : undefined}>
      {near && <DllHistoryPreview image={image} size={size === 's' ? 320 : 640} />}
    </button>
    {tag && <span className="dll-tile-tag">{tag}</span>}
    {!picking && <StarButton image={image} />}
  </div>;
}, (a, b) => a.image.task === b.image.task && a.image.key === b.image.key
  && ['watch', 'size', 'picking', 'picked', 'last', 'tag'].every(key => a[key] === b[key]));

export default function DllGallery({ images, unfinished, lastKey, notice, error, onClose, onOpen, onStar, onDelete, onDownload, onCompare, onReuse, onShow, onDeleteRecord }) {
  const wall = useRef(null);
  const [size, setSize] = useState(lastSize);
  const [starred, setStarred] = useState(false);
  const [showUnfinished, setShowUnfinished] = useState(false);
  const [picked, setPicked] = useState(null);
  const [day, setDay] = useState(null);
  const shown = useMemo(() => starred ? images.filter(image => image.starred) : images, [images, starred]);
  const groups = useMemo(() => starred ? (shown.length ? [{ day: 'starred', label: '已加星號', images: shown }] : []) : groupByDay(shown), [shown, starred]);
  const tags = useMemo(() => {
    const result = new Map();
    for (const keys of Map.groupBy(images.map(image => image.key), key => key.slice(0, key.lastIndexOf(':'))).values()) {
      if (keys.length > 1) keys.forEach((key, i) => result.set(key, `${i + 1}/${keys.length}`));
    }
    return result;
  }, [images]);
  const selection = picked ? images.filter(image => picked.includes(image.key)) : [];
  const deletable = selection.length > 0 && selection.every(image => settled(image.task));

  const observer = useRef(null);
  const watchers = useRef(new WeakMap());
  const watch = useCallback((element, notify) => {
    observer.current ??= new IntersectionObserver(entries => {
      for (const entry of entries) watchers.current.get(entry.target)?.(entry.isIntersecting);
    }, { root: wall.current, rootMargin: '600px 0px' });
    watchers.current.set(element, notify);
    observer.current.observe(element);
    return () => observer.current.unobserve(element);
  }, []);

  useEffect(() => { wall.current.focus({ preventScroll: true }); }, []);
  // Coming back from the large view: keep the place, unless the image changed there.
  useEffect(() => {
    if (!lastKey) return;
    const frame = requestAnimationFrame(() => {
      const tile = wall.current?.querySelector(`[data-tile="${CSS.escape(lastKey)}"]`);
      if (!tile) return;
      const area = wall.current.getBoundingClientRect(), box = tile.getBoundingClientRect();
      if (box.top < area.top + 40 || box.bottom > area.bottom) tile.scrollIntoView({ block: 'center' });
      tile.querySelector('.dll-tile-open').focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [lastKey]);

  const spy = () => {
    let current = null;
    for (const section of wall.current.querySelectorAll('[data-day]')) {
      if (current === null || section.offsetTop <= wall.current.scrollTop + 60) current = section.dataset.day;
    }
    setDay(current);
  };
  const toTop = () => { wall.current.scrollTop = 0; setDay(null); };
  const jump = value => { const section = wall.current.querySelector(`[data-day="${value}"]`); if (section) wall.current.scrollTop = section.offsetTop; };
  const click = event => {
    const button = event.target.closest('button');
    const key = button?.dataset.open || button?.dataset.star;
    const image = key && images.find(item => item.key === key);
    if (!image) return;
    if (button.dataset.star) onStar(image);
    else if (picked) setPicked(picked.includes(key) ? picked.filter(item => item !== key) : [...picked, key]);
    else onOpen(image, shown);
  };
  const active = groups.some(group => group.day === day) ? day : groups[0]?.day;
  const unfinishedButton = className => unfinished.length > 0 && <button type="button" className={`secondary ${className}`} aria-pressed={showUnfinished}
    onClick={() => { setShowUnfinished(value => !value); toTop(); }}>未完成 {unfinished.length}</button>;

  return <DllDialog label="圖庫" layer="dll-gallery" onClose={() => picked ? setPicked(null) : onClose()}>
    <header className="dll-gallery-bar">
      <button type="button" className="secondary" aria-label="返回" onClick={onClose}><ChevronLeft size={18} aria-hidden="true" /><span className="wide-only">返回</span></button>
      <h2 className="wide-only">圖庫</h2>
      <span className="dll-gallery-count" role="status">{shown.length} 張</span>
      <button type="button" className="secondary" aria-pressed={starred} aria-label="只看星號" onClick={() => { setStarred(value => !value); toTop(); }}><Star size={16} aria-hidden="true" /><span className="wide-only">星號</span></button>
      <select className="narrow-only" aria-label="跳到日期" value="" disabled={starred} onChange={event => jump(event.target.value)}>
        <option value="">日期</option>{!starred && groups.map(group => <option key={group.day} value={group.day}>{group.label}</option>)}
      </select>
      <div className="dll-segments" role="group" aria-label="縮圖大小">{SIZES.map(([id, name]) =>
        <button type="button" key={id} className="secondary" aria-pressed={size === id} onClick={() => { lastSize = id; setSize(id); }}>{name}</button>)}</div>
      {unfinishedButton('wide-only')}
      <button type="button" className="secondary" aria-pressed={Boolean(picked)} disabled={!images.length} onClick={() => setPicked(picked ? null : [])}>選取</button>
    </header>
    {error && <p role="alert" className="dll-workspace-error">{error}</p>}
    <div className={`dll-gallery-body${starred || !groups.length ? ' flat' : ''}`}>
      {!starred && groups.length > 0 && <nav className="dll-gallery-days" aria-label="日期">{groups.map(group =>
        <button type="button" key={group.day} aria-current={group.day === active} onClick={() => jump(group.day)}>{group.label}<small>{group.images.length}</small></button>)}</nav>}
      <div className={`dll-gallery-wall${picked ? ' picking' : ''}`} ref={wall} tabIndex={-1} onScroll={spy} onClick={click}>
        {showUnfinished && unfinished.length > 0 && <section className="dll-unfinished" aria-label="未完成">{unfinished.map(task => <div key={task.id}>
          <button type="button" className="dll-text-button" onClick={() => onShow(task)}>{task.snapshot.prompt?.slice(0, 80) || task.snapshot.sourceLabel || '沒有保存 Prompt'}</button>
          <small>{new Date(task.createdAt).toLocaleString('zh-TW')} · {DLL_TASK_LABELS[task.status]}{task.message && ` · ${task.message}`}</small>
          <span className="dll-row"><button type="button" className="dll-text-button" disabled={!task.snapshot.prompt} onClick={() => onReuse(task)}>沿用設定</button>
            <button type="button" className="dll-text-button" onClick={() => onDeleteRecord(task)}>刪除</button></span>
        </div>)}</section>}
        {!shown.length && <div className="dll-empty"><h2>{starred ? '還沒有加星號的圖片' : '還沒有圖片'}</h2>
          <p>{starred ? '在圖片右上角點星號，就會收在這裡。' : '生成後會依日期收在這裡。'}</p>
          {starred && <button type="button" className="secondary" onClick={() => setStarred(false)}>看全部</button>}</div>}
        {groups.map(group => <section key={group.day} data-day={group.day}><h3>{group.label}<small>{group.images.length} 張</small></h3>
          <div className={`dll-tiles size-${size}`}>{group.images.map(image => <Tile key={image.key} image={image} watch={watch} size={size}
            picking={Boolean(picked)} picked={Boolean(picked?.includes(image.key))} last={lastKey === image.key} tag={tags.get(image.key)} />)}</div>
        </section>)}
        {unfinishedButton('narrow-only')}
      </div>
    </div>
    {picked && <div className="dll-pick-bar" role="group" aria-label="已選圖片">
      <strong role="status">已選 {selection.length}</strong>
      <button type="button" className="secondary" disabled={selection.length !== 2} title="選 2 張可以比較" onClick={() => onCompare(selection)}><Columns2 size={16} aria-hidden="true" />比較</button>
      <button type="button" className="secondary" disabled={!selection.length} onClick={() => onDownload(selection)}><Download size={16} aria-hidden="true" />下載</button>
      <button type="button" className="secondary danger" disabled={!deletable} onClick={() => { onDelete(selection); setPicked([]); }}><Trash2 size={16} aria-hidden="true" />刪除</button>
      <button type="button" className="secondary" onClick={() => setPicked(null)}>完成</button>
    </div>}
    {notice}
  </DllDialog>;
}
