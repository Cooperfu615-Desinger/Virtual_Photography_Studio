import { useRef, useState } from 'react';
import atlas from '../features/page1/hairAtlas.json';
import './HairAtlas.css';

const images = import.meta.glob('../features/page1/hairAtlas/*.webp', { eager: true, import: 'default' });

const base = import.meta.env.BASE_URL + 'visual-atlas/hair-v1/';

export function HairPhoto({ id, detail = false, fallback, ...props }) {
  const file = atlas[id];
  const [attempt, setAttempt] = useState(0);
  const paths = [
    ...(detail ? [base + 'hd/' + file] : []),
    base + 'thumb/' + file,
    images[`../features/page1/hairAtlas/${file}`],
  ];
  return paths[attempt]
    ? <img {...props} loading="lazy" src={paths[attempt]} onError={() => setAttempt(attempt + 1)} />
    : <span>{fallback}</span>;
}

export default function HairAtlas({ control, value, disabled, onChange }) {
  const dialog = useRef(null);
  const [mode, setMode] = useState('');
  const selected = control.options.find(option => option.id === value && atlas[option.id]);
  const title = mode === 'zoom' ? selected?.zh : '髮型圖鑑';

  function open(next) {
    setMode(next);
    dialog.current.showModal();
    dialog.current.scrollTop = 0;
  }

  return (
    <div className="hair-atlas">
      {selected && (
        <button type="button" className="hair-swatch" aria-label={`放大${selected.zh}`} onClick={() => open('zoom')}>
          <HairPhoto key={value} id={value} fallback={selected.zh} alt="" width="72" height="72" />
        </button>
      )}
      <button type="button" className="secondary" disabled={disabled} onClick={() => open('browse')} aria-haspopup="dialog">髮型圖鑑</button>
      <dialog ref={dialog} aria-label={title} onClose={() => setMode('')} className={mode === 'zoom' ? 'hair-zoom' : ''}>
        <header>
          <strong>{title}</strong>
          <button type="button" className="secondary" onClick={() => dialog.current.close()}>關閉</button>
        </header>
        {mode === 'zoom' && selected && <HairPhoto key={value} id={value} detail fallback={selected.zh} alt={selected.zh} width="256" height="256" />}
        {mode === 'browse' && (
          <div className="hair-grid">
            {control.options.filter(option => atlas[option.id]).map(option => (
              <button key={option.id} type="button" className="secondary" disabled={disabled || option.disabled}
                aria-pressed={option.id === value} onClick={() => {
                  dialog.current.close();
                  onChange(option.id);
                }}>
                <HairPhoto id={option.id} alt="" width="112" height="112" />
                {option.zh}
              </button>
            ))}
          </div>
        )}
      </dialog>
    </div>
  );
}
