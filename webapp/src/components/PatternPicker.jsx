import { useState } from 'react';
import { Dices } from 'lucide-react';
import { patternUnfitReason } from '../lib/engine/patternFit.js';
import { readChoice } from '../features/page1/sectionEditor.js';
import { PatternIcon } from './PatternIcon.jsx';
import { patternFamily, patternPlace } from './patternInfo.js';
import './PatternPicker.css';

const FAMILIES = { embroidery: '日式刺繡', stripe: '條紋', punk: '龐克塗鴉', toon: '卡通塗鴉', slogan: '復古標語' };
const kindOf = key => /^outerwear/.test(key) ? 'outerwear' : /^bottom/.test(key) ? 'bottom' : 'top';

const REASONS = {
  sleeveless: '這件上衣沒有袖子', 'micro-top': '這件布料太少，放不下圖案', 'chest-print': '這件放不下胸前大圖',
  'no-trouser-leg': '側邊刺繡只能用在長褲', 'no-hem': '這件沒有下襬',
};
const unfit = (option, garment) => REASONS[patternUnfitReason(option, garment)] || '';

function read(field) {
  const { source, none, state } = readChoice(field);
  const value = state === 'random' ? source.random : state === 'off' ? none : field.value;
  return { source, value, item: source.items.find(option => option.id === value) };
}

// The one-line summary that stands where the dropdown used to be.
export function PatternRow({ field, garment, open, toggle }) {
  const { source, value, item } = read(field);
  const kind = kindOf(field.control.key), drawn = value === source.random;
  const note = item ? unfit(item, garment) : '';
  return <div className="acc-field" role="group" aria-label="圖案"><h5>圖案</h5>
    <button type="button" className="pat-row" aria-expanded={open} disabled={field.disabled} onClick={toggle}>
      <PatternIcon kind={kind} item={item}/>
      <span><b>{item?.zh || (drawn ? '隨機' : '不指定')}</b>{item && <small>{patternPlace(item)}</small>}</span>
      <em>{open ? '返回款式' : '更換 ›'}</em>
    </button>
    {note && <p className="acc-note" role="status">{note}，這次不會寫入；選擇會保留。</p>}
  </div>;
}

// Takes the gallery column while a pattern is being chosen.
export default function PatternGallery({ field, garment, title, apply, close }) {
  const [family, setFamily] = useState('all');
  const { source, value } = read(field);
  const kind = kindOf(field.control.key);
  const families = Object.keys(FAMILIES).filter(id => source.items.some(item => patternFamily(item) === id));
  const shown = family === 'all' ? families : families.filter(id => id === family);
  const card = (id, name, sub, icon, reason) => <button type="button" key={id} className="acc-tile pat-tile" aria-pressed={id === value}
    disabled={field.disabled || !!reason && id !== value} title={reason || undefined} onClick={() => id !== value && apply(field.control, id)}>
    {icon}<span>{name}</span><small>{reason || sub}</small></button>;
  return <section className="acc-gallery pat-gallery" aria-label="圖案選項">
    <header><h4>{title}</h4><button type="button" className="pat-back" onClick={close}>‹ 返回款式</button></header>
    <div className="acc-chips acc-filters">
      {['all', ...families].map(id => <button type="button" key={id} aria-pressed={family === id} onClick={() => setFamily(id)}>{FAMILIES[id] || '全部'}</button>)}
    </div>
    <div className="acc-list">
      <div className="acc-tiles">
        {source.random !== undefined && card(source.random, '隨機', '不抽刺繡', <span className="pat-icon"><Dices aria-hidden="true"/></span>)}
        {source.none !== undefined && card(source.none, '不指定', '素面', <PatternIcon kind={kind}/>)}
      </div>
      {shown.map(id => <section key={id} aria-label={FAMILIES[id]}><h5>{FAMILIES[id]}</h5>
        <div className="acc-tiles">{source.items.filter(item => patternFamily(item) === id)
          .map(item => card(item.id, item.zh, patternPlace(item), <PatternIcon kind={kind} item={item}/>, unfit(item, garment)))}</div>
      </section>)}
    </div>
  </section>;
}
