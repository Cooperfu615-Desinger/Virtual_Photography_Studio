import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Trash2, X, ZoomIn, ZoomOut } from 'lucide-react';
import DllDialog from './DllDialog.jsx';
import DllHistoryPreview from './DllHistoryPreview.jsx';
import { StarButton } from './DllGallery.jsx';

const limit = value => Math.max(.1, Math.min(8, value));

// Fit, drag, pinch, Ctrl + wheel and swipe for one picture.
function Picture({ image, src, onStep }) {
  const pane = useRef(null);
  const picture = useRef(null);
  const pointers = useRef(new Map());
  const start = useRef(null);
  const [zoom, setZoom] = useState(0);
  const [width, setWidth] = useState(0);
  const scale = () => zoom || picture.current.getBoundingClientRect().width / picture.current.naturalWidth;
  const toggle = () => {
    if (zoom) return setZoom(0);
    setZoom(limit(Math.max(1, scale() * 2)));
    requestAnimationFrame(() => {
      const box = pane.current;
      if (box) { box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; box.scrollTop = (box.scrollHeight - box.clientHeight) / 3; }
    });
  };
  useEffect(() => {
    const box = pane.current;
    const wheel = event => {
      if (!event.ctrlKey || !picture.current) return;
      event.preventDefault();
      setZoom(value => limit((value || picture.current.getBoundingClientRect().width / picture.current.naturalWidth) * (event.deltaY < 0 ? 1.15 : 1 / 1.15)));
    };
    box.addEventListener('wheel', wheel, { passive: false });
    return () => box.removeEventListener('wheel', wheel);
  }, []);
  const spread = () => { const [a, b] = [...pointers.current.values()]; return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)); };
  const down = event => {
    if (!src) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = pointers.current.size === 2 ? { pinch: spread(), zoom: scale() }
      : { x: event.clientX, y: event.clientY, left: pane.current.scrollLeft, top: pane.current.scrollTop, touch: event.pointerType === 'touch' };
  };
  const move = event => {
    if (!pointers.current.has(event.pointerId) || !start.current) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (start.current.pinch) { if (pointers.current.size === 2) setZoom(limit(start.current.zoom * spread() / start.current.pinch)); return; }
    if (!zoom) return;
    pane.current.scrollLeft = start.current.left - event.clientX + start.current.x;
    pane.current.scrollTop = start.current.top - event.clientY + start.current.y;
  };
  const up = event => {
    const from = start.current;
    if (!pointers.current.delete(event.pointerId)) return;
    start.current = null;
    if (event.type !== 'pointerup' || !from?.touch || zoom) return;
    const x = event.clientX - from.x;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(event.clientY - from.y)) onStep(x > 0 ? -1 : 1);
  };
  return <>
    <div className={`dll-picture-pane${zoom ? ' zoomed' : ''}`} ref={pane} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={src ? toggle : undefined}>
      {src ? <img ref={picture} src={src} alt={image.label} draggable={false} onLoad={event => setWidth(event.currentTarget.naturalWidth)}
        style={zoom ? { width: `${width * zoom}px` } : undefined} /> : <DllHistoryPreview image={image} size={640} />}
    </div>
    <button type="button" className="secondary dll-picture-zoom" disabled={!width} onClick={toggle}>{zoom ? <ZoomOut size={16} aria-hidden="true" /> : <ZoomIn size={16} aria-hidden="true" />}{zoom ? '符合畫面' : '放大'}</button>
  </>;
}

export default function DllPictureViewer({ image, position, total, group, load, actions, details, notice, error, onStep, onSelect, onStar, onDelete, onClose, canDelete }) {
  const [original, setOriginal] = useState(null);
  const [failure, setFailure] = useState(null);
  const latest = useRef({ load, image });
  useEffect(() => { latest.current = { load, image }; });
  useEffect(() => {
    let active = true;
    latest.current.load(latest.current.image).then(({ src }) => { if (active) setOriginal({ key: image.key, src }); })
      .catch(e => { if (active) setFailure({ key: image.key, message: e.message }); });
    return () => { active = false; };
  }, [image.key]);
  const step = useRef(onStep);
  useEffect(() => { step.current = onStep; });
  useEffect(() => {
    const key = event => {
      if (event.isComposing || !['ArrowLeft', 'ArrowRight'].includes(event.key) || event.target.closest?.('input, select, textarea')) return;
      if (document.querySelector('.dll-picture-viewer')?.closest('[inert]')) return;
      event.preventDefault();
      step.current(event.key === 'ArrowLeft' ? -1 : 1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  // Desktop opens the information. On a phone the picture needs the space.
  const [wide] = useState(() => window.innerWidth > 820);
  const src = image.src || (original?.key === image.key && original.src);
  const message = error || (failure?.key === image.key && failure.message);
  return <DllDialog label="檢視大圖" layer="dll-picture-viewer" onClose={onClose}>
    <header><strong role="status">{position + 1} / {total}</strong><div className="dll-row">
      <StarButton image={image} onStar={onStar} />
      <button type="button" className="secondary" aria-label="刪除" disabled={!canDelete} onClick={onDelete}><Trash2 size={18} aria-hidden="true" /></button>
      <button type="button" className="secondary" onClick={onClose}><X size={18} aria-hidden="true" />關閉</button>
    </div></header>
    {message && <p role="alert" className="dll-workspace-error">{message}</p>}
    <div className="dll-picture-body">
      <div className="dll-picture-stage">
        <Picture key={image.key} image={image} src={src} onStep={onStep} />
        <button type="button" className="secondary dll-picture-step previous" aria-label="上一張" disabled={!position} onClick={() => onStep(-1)}><ChevronLeft size={24} aria-hidden="true" /></button>
        <button type="button" className="secondary dll-picture-step next" aria-label="下一張" disabled={position + 1 >= total} onClick={() => onStep(1)}><ChevronRight size={24} aria-hidden="true" /></button>
      </div>
      <aside>
        <div className="dll-card-actions">{actions}</div>
        <details className="dll-picture-info" open={wide}><summary>圖片資訊</summary>
          {group.length > 1 && <div><p className="dll-help">同一次生成</p><div className="dll-recent">{group.map(item =>
            <button type="button" key={item.key} aria-pressed={item.key === image.key} aria-label={item.label} onClick={() => onSelect(item)}><DllHistoryPreview image={item} /></button>)}</div></div>}
          {details}
        </details>
      </aside>
    </div>
    {notice}
  </DllDialog>;
}
