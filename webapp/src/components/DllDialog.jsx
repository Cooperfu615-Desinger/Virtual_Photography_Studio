import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { isTopLayer, openModalLayer } from './modalLayer.js';

export default function DllDialog({ onClose, children, label = '提升解析度', layer = '' }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    const release = openModalLayer(ref.current);
    const key = event => {
      if (!isTopLayer(ref.current) || event.isComposing) return;
      if (event.key === 'Escape') close.current();
      if (event.key !== 'Tab') return;
      const items = [...ref.current.querySelectorAll('button:not(:disabled), select:not(:disabled), input:not(:disabled), summary, [tabindex="0"]')].filter(item => item.getClientRects().length);
      if (!items.length) { event.preventDefault(); return; }
      if (event.shiftKey && (document.activeElement === items[0] || document.activeElement === ref.current)) { event.preventDefault(); items.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus(); }
    };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); release(); };
  }, []);
  return createPortal(<div className={`dll-upscale-backdrop${layer ? ' dll-layer-backdrop' : ''}`} onClick={onClose}><section ref={ref} tabIndex={-1} className={layer ? `dll-layer ${layer}` : 'dll-upscale-dialog'} role="dialog" aria-modal="true" aria-label={label} onClick={event => event.stopPropagation()}>{children}</section></div>, document.body);
}
