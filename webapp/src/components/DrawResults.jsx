import { useEffect, useRef } from 'react';
import { Pin } from 'lucide-react';
import { Picture } from './SectionEditor.jsx';
import { StyleCaption } from '../features/visualAtlas/VisualAtlas.jsx';
import { withPicture } from '../features/visualAtlas/jewelry.js';
import { ALLOW_LABEL } from '../features/page1/uiText.js';
import './DrawResults.css';

const plain = name => (name || '').replace(/^(套裝|連身|室內|戶外|其他)：/, '').replace(/ \([A-Z].*\)$/, '');
const labels = (rows, duo) => [...new Set(rows.map(row => (duo && row.role ? (row.role === 'A' ? '① ' : '② ') : '') + row.label))].join('、');

function Tile({ row, duo, open, toggle, swatch }) {
  const pinned = row.state === 'pinned', name = (duo && row.role ? (row.role === 'A' ? '① ' : '② ') : '') + row.label;
  const note = row.state === 'paused' ? '暫停：' + row.reason : row.swapped ? '這組改用「' + plain(row.swapped) + '」' : row.idle ? '這組用不到' : '';
  const picture = row.accessory ? withPicture(row.item) : row.item;
  return <div className="draw-tile" data-row={row.role + row.id} data-pinned={pinned || undefined} data-idle={!!note || undefined} data-wide={['scene', 'photography'].includes(row.section) || undefined}>
    <button type="button" className="draw-picture" aria-label={'編輯' + name + ' ' + plain(row.name)} onClick={() => open(row)}>
      <Picture item={picture} glyph={row.glyph || row.label.slice(0, 1)} text={!picture || row.text || !!row.glyph}/></button>
    {!row.manual && row.state !== 'paused' && <button type="button" className="draw-pin" aria-pressed={pinned} aria-label={'固定' + name}
      title={pinned ? '已固定，按一下放開' : '固定這一項'} onClick={() => toggle(row)}><Pin aria-hidden="true"/></button>}
    <small>{name}</small><b>{row.id === 'styleId' ? <StyleCaption name={plain(row.name)}/> : plain(row.name)}</b>
    {(row.details.length > 0 || row.note) && <span className="draw-detail">{row.details.map(({ key, item }) => { const color = swatch(item);
      return <span key={key}>{color && <i style={{ background: color }}/>}{item.zh}</span>; })}{row.note && <span>{row.note}</span>}</span>}
    {note && <span className="draw-note">{note}</span>}
  </div>;
}

// What this draw holds in one section, and what the person has settled.
export function DrawSection({ label, data, duo, edit, open, toggle, pinAll, releaseAll, allow, swatch }) {
  const { shown, pinned, drawn, missing, unset, refused } = data;
  const free = pinned.filter(row => !row.manual);
  const limits = data.rows.filter(row => row.limit).map(row => row.label + row.limit);
  return <section className="draw-section" aria-label={label}>
    <header><h3>{label}</h3><small>{pinned.length > 0 && <b>固定 {pinned.length}</b>}{pinned.length > 0 && drawn.length > 0 && '・'}{drawn.length > 0 && '抽到 ' + drawn.length}</small></header>
    <div className="draw-links"><button type="button" onClick={edit}>編輯{label.slice(2)} ↗</button>
      {drawn.length > 0 ? <button type="button" onClick={() => pinAll(drawn)}>固定這一區</button>
        : free.length > 0 && <button type="button" onClick={() => releaseAll(free)}>放開這一區</button>}</div>
    {shown.length > 0 && <div className="draw-tiles">{shown.map(row => <Tile key={row.role + row.id} {...{ row, duo, open, toggle, swatch }}/>)}</div>}
    {limits.length > 0 && <p>{limits.join('、')}</p>}
    {missing.length > 0 && <p>這次沒抽到：{labels(missing, duo)}</p>}
    {unset.length > 0 && <p>沒有指定：{labels(unset, duo)}。這幾項不會自動抽。</p>}
    {refused.length > 0 && <p>已設為不要：{labels(refused, duo)}<button type="button" onClick={() => allow(refused)}>{ALLOW_LABEL}</button></p>}
  </section>;
}

// The last ten groups. Going to one shows exactly what it was.
export function DrawHistory({ history, faces, show, hint }) {
  const cells = useRef(null);
  const { groups, at } = history, group = groups[at];
  useEffect(() => {
    const box = cells.current, cell = box.querySelector('[aria-current=true]');
    if (cell) box.scrollLeft = cell.offsetLeft - box.offsetLeft - (box.clientWidth - cell.offsetWidth) / 2;
  }, [group.no]);
  return <section className="draw-history" aria-label="最近 10 組">
    <div className="draw-strip">
      <button type="button" aria-label="上一組" disabled={!at} onClick={() => show(groups[at - 1].no)}>‹</button>
      <div className="draw-cells" ref={cells}>{groups.map((item, index) => { const { look, scene, names } = faces[index];
        return <button type="button" key={item.no} aria-current={index === at} title={names.join('／')} aria-label={'第 ' + item.no + ' 組 ' + names.join('／')} onClick={() => show(item.no)}>
          <Picture item={look} glyph="－" text={!look}/><Picture item={scene} glyph="" text={!scene}/><u>{item.no}</u></button>; })}</div>
      <button type="button" aria-label="下一組" disabled={at === groups.length - 1} onClick={() => show(groups[at + 1].no)}>›</button>
    </div>
    <p role="status"><b>第 {group.no} 組</b>{group.why && '（' + group.why + '）'}・{hint}</p>
  </section>;
}

// Phones keep the three actions within reach of a thumb.
export function DrawDock({ history, show, draw, label, disabled, pinned }) {
  const { groups, at } = history;
  return <nav className="draw-dock" aria-label="生成">
    <button type="button" aria-label="上一組" disabled={!at} onClick={() => show(groups[at - 1].no)}>‹</button>
    <button type="button" className="primary-copy-btn" disabled={disabled} onClick={draw}>{label}<small>第 {groups[at].no} 組{pinned > 0 && '・固定 ' + pinned + ' 項'}</small></button>
    <button type="button" aria-label="下一組" disabled={at === groups.length - 1} onClick={() => show(groups[at + 1].no)}>›</button>
  </nav>;
}
