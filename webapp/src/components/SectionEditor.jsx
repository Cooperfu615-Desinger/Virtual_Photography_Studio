import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Copy, Dices, Lock, LockOpen, Plus, Trash2 } from 'lucide-react';
import { PerformancePhoto, StyleCaption, StyleZoom } from '../features/visualAtlas/VisualAtlas.jsx';
import { hasActionImage, squarePhotoKind, hasLookImage, hasStyleImage } from '../features/visualAtlas/imageSources.js';
import { recallPlace, rememberPlace } from '../features/page1/atlasContext.js';
import { readChoice, rowForKey } from '../features/page1/sectionEditor.js';
import PatternGallery, { PatternRow } from './PatternPicker.jsx';
import { isPatternKey } from './patternInfo.js';
import atlas from '../features/page1/photographyAtlas.json';
import './AccessoryEditor.css';
import './SectionEditor.css';

const thumbnails = import.meta.glob('../features/page1/photographyAtlas/*.webp', { eager: true, import: 'default' });
const RANDOM = '@random';
// Two full rows on a desktop, with the random tile in front.
const SHOWN = 9, SHOWN_WIDE = 7;
const LONG = 14;

export function Picture({ item, large, glyph, text }) {
  const url = atlas[item?.id] && thumbnails['../features/page1/photographyAtlas/' + atlas[item.id]];
  if (squarePhotoKind(item)) return <PerformancePhoto item={item} legacy={url} level={large ? 'preview' : 'thumb'}/>;
  if (url) return <span className="va-photo"><img src={url} alt="" loading="lazy" decoding="async"/></span>;
  if (!item || text || item.glyph) return <span className="va-photo acc-dice">{glyph || item?.glyph || (item ? item.zh.slice(0, 1) : <Dices aria-hidden="true"/>)}</span>;
  return <PerformancePhoto item={item} variant={item.atlasVariant} level={large ? 'preview' : 'thumb'}/>;
}

const Tile = memo(function Tile({ item, text, on, disabled, pick, styleCard }) {
  const drawn = !item;
  return <button type="button" className={'acc-tile' + (text || drawn && pick.startsWith('text|') ? ' acc-text' : '')} data-pick={pick} aria-pressed={on} disabled={disabled} title={disabled ? item?.reason : undefined}>
    {!text && <Picture item={item} large={styleCard || hasLookImage(item?.id)}/>}
    {styleCard ? <StyleCaption name={item.zh}/> : item?.zh || pick.split('|')[3]}
  </button>;
});

export function Chips({ label, options, value, disabled, swatch = () => '', onPick }) {
  if (options.length > LONG && !options.some(option => swatch(option))) return <label className="acc-field acc-select"><h5>{label}</h5>
    <select value={value} disabled={disabled} aria-label={label} onChange={event => onPick(event.target.value)}>
      {options.map(option => <option key={option.id} value={option.id} disabled={option.disabled}>{option.zh}</option>)}
    </select></label>;
  return <div className="acc-field" role="group" aria-label={label}><h5>{label}</h5>
    <div className="acc-chips">{options.map(option => {
      const color = swatch(option), on = option.id === value;
      return <button type="button" key={option.id} aria-pressed={on} disabled={disabled || option.disabled}
        title={color ? option.zh : undefined} aria-label={color ? option.zh : undefined} onClick={() => !on && onPick(option.id)}>
        {color && <i style={{ background: color }}/>}{(!color || on) && option.zh}</button>;
    })}</div></div>;
}

// One stored control as chips: unset, drawn, then every style.
export function ControlChips({ field, label, apply, swatch }) {
  const { source, none, state } = readChoice(field);
  const options = [...(source.none === undefined ? [] : [{ id: source.none, zh: '不指定' }]),
    ...(source.random === undefined ? [] : [{ id: source.random, zh: '隨機' }]), ...source.items];
  const value = state === 'random' ? source.random : state === 'off' ? none : field.value;
  return <><Chips label={label || (field.control.displayLabel || field.control.label).replace(/^人物\s*[12]\s*/, '')} options={options}
    value={value} disabled={field.disabled} swatch={swatch} onPick={id => apply(field.control, id)}/>
  {field.control.helpText && <p className="acc-muted">{field.control.helpText}</p>}</>;
}

function Row({ row, on, select, edit }) {
  const state = row.state === 'paused' ? '暫停：' + row.reason : row.note;
  return <div className="acc-row" data-row={row.id} data-kind={row.lockable ? undefined : 'plain'} data-paused={row.state === 'paused' || undefined}
    data-drawn={row.state === 'random' || undefined} data-current={on || undefined}>
    <button type="button" className="acc-go" aria-pressed={on} onClick={select}>
      <Picture item={row.item} glyph={row.glyph} text={!!row.glyph}/>
      <span><b>{row.id === 'styleId' ? <StyleCaption name={row.name}/> : row.name}</b><small>{[row.label, state, row.locked && '已鎖定'].filter(Boolean).join(' · ')}</small></span>
    </button>
    {row.lockable && <button type="button" className="acc-icon" aria-pressed={row.locked} aria-label={(row.locked ? '解鎖' : '鎖定') + row.label}
      title={row.locked ? '解鎖' : '鎖定'} onClick={() => edit(row.lock)}>{row.locked ? <Lock size={16}/> : <LockOpen size={16}/>}</button>}
    <button type="button" className="acc-icon" disabled={row.locked} aria-label={'拿掉' + row.label} title="拿掉" onClick={() => edit(row.remove)}><Trash2 size={16}/></button>
  </div>;
}

function Detail({ row, styles, person, edit, change, copy, field, applyControl, swatch, more, empty, pattern, togglePattern }) {
  if (!row) return <section className="acc-detail" aria-label="這一項"><p className="acc-empty">{empty}</p></section>;
  const drawn = row.state === 'random', off = row.state === 'off';
  const details = !!row.details?.length && row.details.map(key => isPatternKey(key)
    ? <PatternRow key={key} field={field(key)} garment={drawn ? undefined : row.item} open={pattern === key} toggle={() => togglePattern(key)}/>
    : <ControlChips key={key} field={field(key)} apply={applyControl} swatch={swatch}/>);
  return <section className="acc-detail" aria-label="這一項">
    <div className="acc-head" data-square-photo={squarePhotoKind(row.item) || undefined}>
      <Picture item={row.item} glyph={row.glyph} text={!!row.glyph} large/>
      <div>
        <h4>{off ? row.label : styles && !hasLookImage(row.item?.id) ? <StyleCaption name={row.name}/> : row.name}</h4>
        <p>{!row.shared && person}{off ? '還沒有用到' : row.label}{row.note && ' · ' + row.note}</p>
        {row.hint && !off && <p>{row.hint}</p>}
        <div className="acc-actions">
          {styles && row.item && <StyleZoom item={row.item} items={styles}/>}
          {row.lockable && <button type="button" aria-pressed={row.locked} onClick={() => edit(row.lock)}>{row.locked ? <Lock size={14}/> : <LockOpen size={14}/>}{row.locked ? '已鎖定' : '鎖定'}</button>}
          {row.canRandom && (!drawn || row.randomLabel) && row.state !== 'paused' && <button type="button" disabled={row.locked} onClick={() => edit(row.random)}>{row.randomLabel || '改隨機'}</button>}
          {!off && <button type="button" disabled={row.locked} onClick={() => edit(row.remove)}>拿掉</button>}
          <button type="button" className="acc-phone" onClick={change}>{drawn || off ? '選款式' : '換款式'}</button>
        </div>
      </div>
    </div>
    {row.state === 'paused' && <p className="acc-note" role="status">暫停：{row.reason}。{row.after || '這裡的選擇會保留，那個設定拿掉後就會恢復。'}</p>}
    {row.fixedColor && <p className="acc-muted">這款的顏色是固定的。</p>}
    {row.follows && <p className="acc-muted">顏色跟著整體配色：{row.follows}</p>}
    {row.extra?.map(extra => <Chips key={extra.control.key} label={extra.control.label} value={extra.value} disabled={extra.disabled}
      options={[...(extra.control.options.some(option => option.id === '') ? [] : [{ id: '', zh: '不指定' }]), ...extra.control.options]} onPick={id => applyControl(extra.control, id)}/>)}
    {row.extra?.[0]?.control.helpText && <p className="acc-muted">{row.extra[0].control.helpText}</p>}
    {row.state !== 'paused' && details && (drawn ? <details><summary>也可以先指定顏色與版型</summary>{details}</details> : details)}
    {more}
    {row.item?.en && !drawn && <details><summary>這款的 Prompt 原文</summary><p lang="en">{row.item.en}</p>
      <button type="button" onClick={() => copy(row.item.zh, row.item.en)}><Copy size={14}/>複製</button></details>}
  </section>;
}

// Asks once: focus moves here, and returns to the button that raised it.
function Ask({ ask, answer }) {
  const first = useRef(null);
  useLayoutEffect(() => {
    const opener = document.activeElement;
    first.current.focus({ preventScroll: true });
    const box = first.current.parentElement;
    return () => { if (box.contains(document.activeElement)) opener?.focus({ preventScroll: true }); };
  }, []);
  return <div className="acc-ask" role="alertdialog" aria-label="確認">
    <p>{ask.blocked || ask.ask}</p>
    {!ask.blocked && <button type="button" ref={first} onClick={() => answer(true)}>{ask.yes || '換掉'}</button>}
    <button type="button" ref={ask.blocked ? first : undefined} onClick={() => answer(false)}>{ask.blocked ? '知道了' : '取消'}</button>
  </div>;
}

const hit = (query, item) => !query || [item.zh, item.en, item.group, item.code].some(text => text?.toLowerCase().includes(query));

function Gallery({ model, view, setView, act, title, person, close, panel }) {
  const list = useRef(null);
  const query = view.query.trim().toLowerCase();
  const cat = model.cats.find(entry => entry.id === view.cat);
  const groups = cat ? [...new Set(cat.items.map(item => item.group).filter(Boolean))] : [];
  useEffect(() => {
    if (!list.current) return;
    list.current.scrollTop = 0;
    for (const bar of list.current.parentElement.querySelectorAll('.acc-filters')) {
      const on = bar.querySelector('[aria-pressed=true]');
      if (on) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
    }
  }, [view.cat, view.sub]);
  const tiles = entry => {
    const { items, value, randoms = [], reason } = entry;
    const wanted = items.filter(item => hit(query, item) && (!cat || !view.sub || item.group === view.sub));
    const fit = wanted.filter(item => !item.reason || item.id === value), barred = wanted.filter(item => item.reason && item.id !== value);
    const chosen = fit.find(item => item.id === value), limit = entry.wide || entry.gaze ? SHOWN_WIDE : SHOWN;
    const shown = cat || query ? fit : fit.slice(0, limit).includes(chosen) || !chosen ? fit.slice(0, limit) : [chosen, ...fit.slice(0, limit - 1)];
    const tile = item => {
      const look = hasLookImage(item.id);
      const styleCard = (entry.id === 'styleId' && hasStyleImage(item.id)) || squarePhotoKind(item);
      const button = <Tile key={item.id} item={item} text={entry.text || entry.id === 'styleId' && !styleCard} styleCard={styleCard} on={item.id === value}
        disabled={!!reason || item.disabled || !!item.reason && item.id !== value} pick={['pick', entry.id, item.id].join('|')}/>;
      return styleCard || look || hasActionImage(item.id) ? <div key={item.id} className="sec-style-card">
        {button}<StyleZoom item={item} items={wanted}/>
      </div> : button;
    };
    const draws = view.sub ? [] : (cat || query ? randoms : randoms.slice(0, 1)).filter(item => hit(query, item));
    if (!shown.length && !draws.length && !barred.length && !(entry.panel && !query)) return null;
    return <section key={entry.id} aria-label={entry.label} data-cat={entry.id}>
      {!cat && <h5>{entry.label}</h5>}
      {reason && <p className="acc-note" role="status">{reason}{/[。]$/.test(reason) ? '' : '，目前不能選。'}</p>}
      {entry.panel && (cat ? panel(entry) : <button type="button" className="acc-more" onClick={() => setView({ ...view, cat: entry.id, sub: '' })}>開啟{entry.label} ›</button>)}
      {(shown.length > 0 || draws.length > 0) && <div className={'acc-tiles' + (entry.gaze ? ' acc-eyes' : entry.wide ? ' acc-wide' : entry.tall ? ' acc-tall' : '')}>
        {draws.map(item => <Tile key={item.id} on={entry.randomOn === item.id} disabled={!!reason} text={entry.text} pick={['pick', entry.id, item.id, item.zh].join('|')}/>)}
        {shown.map(tile)}</div>}
      {!cat && !query && fit.length > limit && <button type="button" className="acc-more" onClick={() => setView({ ...view, cat: entry.id, sub: '' })}>看全部 {items.length} 款 ›</button>}
      {barred.length > 0 && (cat || query) && <details className="acc-barred-list"><summary>另外 {barred.length} 款和目前的設定不能一起用</summary>
        {[...new Set(barred.map(item => item.reason))].map(why => <section key={why}><h5>{why}</h5><div className="acc-tiles">{barred.filter(item => item.reason === why).map(tile)}</div></section>)}
      </details>}
    </section>;
  };
  const sections = (cat ? [cat] : model.cats).map(tiles).filter(Boolean);
  const chip = (patch, name, on) => <button type="button" key={name} aria-pressed={on} onClick={() => setView({ ...view, ...patch })}>{name}</button>;
  return <section className="acc-gallery" aria-label="選項圖片">
    <header>
      <button type="button" className="acc-phone" onClick={close}>‹ 返回</button>
      <h4>{title}{person && !cat?.shared && <small> 給{person}</small>}</h4>
      <input type="search" placeholder="搜尋款式" aria-label="搜尋款式" value={view.query} onChange={event => setView({ ...view, query: event.target.value })}/>
    </header>
    <div className="acc-chips acc-filters">
      {chip({ cat: '', sub: '' }, '全部', !cat)}
      {model.cats.map(entry => chip({ cat: entry.id, sub: '' }, entry.label, cat === entry))}
    </div>
    {groups.length > 1 && <div className="acc-chips acc-filters acc-subs">{groups.map(group => chip({ sub: view.sub === group ? '' : group }, group, view.sub === group))}</div>}
    <div className="acc-list" ref={list} onClick={event => {
      const button = event.target.closest('[data-pick]');
      if (button && !button.disabled) act(button.dataset.pick.split('|'));
    }}>
      {sections}
      {!sections.length && <p className="acc-empty">找不到符合的款式。</p>}
    </div>
  </section>;
}

// The shared three columns of the shooting settings: what is in use, the
// chosen item, and pictures. Rules come from sectionEditor.js as `models`.
export default function SectionEditor({ place, initialKey, people, models, locks, top, foot, updateLocks, fieldOf, applyControl, swatch, onCopy, detail, panel }) {
  const saved = recallPlace(place);
  // Coming back from 場景建模 lands on its own panel, ready to bring the place in.
  const world = initialKey === 'importedScene';
  const catOf = (model, id) => {
    const row = model.rows.find(entry => entry.id === id);
    return (model.cats.find(entry => entry.row === id && (entry.value || entry.randomOn)) || model.cats.find(entry => entry.row === id) || (row && { id: '' }))?.id || '';
  };
  const [current, setCurrent] = useState(() => {
    const start = people.find(entry => initialKey && entry.role && initialKey.includes(entry.role + 'Id')) || people.find(entry => entry.role === saved.role) || people[0];
    return { role: start.role, id: rowForKey(models[start.role], initialKey) || saved.id || '' };
  });
  const role = models[current.role] ? current.role : people[0].role;
  const model = models[role];
  const [view, setView] = useState(() => initialKey && rowForKey(model, initialKey)
    ? { cat: world ? 'world' : catOf(model, rowForKey(model, initialKey)), sub: '', query: '' } : { cat: saved.cat || '', sub: saved.sub || '', query: '' });
  const [sheet, setSheet] = useState(world);
  const [question, setQuestion] = useState(null);
  const chosen = model.rows.find(entry => entry.id === current.id && (entry.state !== 'off' || view.cat && model.cats.some(cat => cat.id === view.cat && cat.row === entry.id)));
  const adding = !chosen;
  const person = people.length > 1 || people[0].label ? people.find(entry => entry.role === role).label : '';
  // A question belongs to the exact settings it was asked about.
  const ask = question?.locks === locks && question.role === role ? question : null;
  const shownCat = model.cats.some(cat => cat.id === view.cat) ? view.cat : '';
  useEffect(() => { rememberPlace(place, { role, id: current.id, cat: shownCat, sub: view.sub }); }, [place, role, current.id, shownCat, view.sub]);

  const root = useRef(null), moved = useRef(false);
  useLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const now = document.activeElement;
    if (now && now !== document.body && now.tagName !== 'DIALOG' && !now.disabled && now.getClientRects().length) return;
    const wearer = '.acc-person' + (role ? '[data-role=' + role + '] ' : ' ');
    const next = ['.acc-gallery header .acc-phone', wearer + '.acc-row[data-current] .acc-go', wearer + '.acc-add']
      .map(selector => root.current?.querySelector(selector)).find(node => node?.getClientRects().length);
    next?.focus({ preventScroll: true });
  });
  const edit = change => { moved.current = true; setQuestion(null); updateLocks(change); };
  const showSheet = on => { moved.current = true; setSheet(on); };
  const select = (who, id, open = false) => {
    setCurrent({ role: who, id });
    setView({ cat: id ? catOf(models[who], id) : '', sub: '', query: '' });
    showSheet(open);
    setQuestion(null);
  };
  function commit(plan) {
    edit(plan.apply);
    setCurrent({ role, id: plan.row });
    if (!plan.stay) showSheet(false);
  }
  function act([, catId, id]) {
    const cat = model.cats.find(entry => entry.id === catId);
    if (cat.randomOn === id || cat.value === id) return setCurrent({ role, id: cat.row });
    const plan = cat.pick(id);
    if (plan.ask || plan.blocked) return setQuestion({ ...plan, locks, role });
    return commit(plan);
  }
  const answer = yes => {
    if (yes) return commit(ask);
    moved.current = true;
    return setQuestion(null);
  };
  const escape = event => {
    if (event.key !== 'Escape' || !ask) return;
    event.preventDefault(); event.stopPropagation(); answer(false);
  };
  // The pattern grid takes the pictures column until the item or category changes.
  const patternKey = chosen?.details?.includes(view.pattern) ? view.pattern : '';
  const togglePattern = key => {
    const open = patternKey !== key;
    setView({ ...view, pattern: open ? key : '' });
    showSheet(open);
  };
  return <div className="acc sec" ref={root} data-sheet={sheet || undefined} onKeyDown={escape}>
    {top && <section className="acc-all" aria-label="整體設定">{top}</section>}
    <div className="acc-body">
      <div className="acc-worn">{people.map((who, index) => {
        const own = models[who.role], mine = who.role === role;
        const rows = own.listed.filter(row => !row.shared || !index), unused = own.unused.filter(row => !row.shared || !index);
        const part = (title, list) => list.length > 0 && <><h5>{title}</h5><div className="acc-rows">{list.map(row => <Row key={row.id} row={row} edit={edit}
          on={mine && current.id === row.id} select={() => select(who.role, row.id)}/>)}</div></>;
        return <section key={who.role} className="acc-person" data-role={who.role || undefined} aria-label={(who.label || '') + '目前用到的'}>
          {people.length > 1 && <h4>{who.label}</h4>}
          <button type="button" className="acc-add" aria-pressed={mine && adding} onClick={() => select(who.role, '', true)}><Plus size={16}/>{own.name}</button>
          {part('已指定', rows.filter(row => row.state === 'on'))}
          {part('生成時隨機', rows.filter(row => row.state === 'random'))}
          {part('暫停', rows.filter(row => row.state === 'paused'))}
          {unused.length > 0 && <><h5>沒有用到</h5><div className="acc-chips acc-unused">{unused.map(row =>
            <button type="button" key={row.id} aria-pressed={mine && current.id === row.id} onClick={() => select(who.role, row.id, true)}><Plus size={13}/>{row.label}</button>)}</div></>}
          <div className="acc-foot">{own.bulk.map(action => <button type="button" key={action.label} disabled={action.disabled} onClick={() => edit(action.apply)}>{action.label}</button>)}</div>
        </section>;
      })}{foot}</div>
      <Detail row={chosen} person={person && person + ' '} edit={edit} field={fieldOf} applyControl={applyControl} swatch={swatch} copy={onCopy}
        styles={(hasActionImage(chosen?.item?.id) || hasLookImage(chosen?.item?.id) || squarePhotoKind(chosen?.item) || hasStyleImage(chosen?.item?.id)) && model.cats.find(cat => cat.id === chosen.id)?.items}
        change={() => { setView({ cat: catOf(model, chosen.id), sub: '', query: '' }); showSheet(true); }} more={chosen && detail?.(chosen, role, model)}
        empty="點一項看它的設定，或直接點圖挑選。" pattern={patternKey} togglePattern={togglePattern}/>
      {patternKey ? <PatternGallery key={role + patternKey} field={fieldOf(patternKey)} garment={chosen.state === 'random' ? undefined : chosen.item}
        title={(person ? person + ' · ' : '') + chosen.label + '圖案'} apply={applyControl} close={() => togglePattern(patternKey)}/>
      : <Gallery model={model} view={{ ...view, cat: shownCat }} setView={setView} act={act} person={person} close={() => showSheet(false)} panel={panel}
        title={shownCat ? model.cats.find(cat => cat.id === shownCat).label : model.name}/>}
      {ask && <Ask key={ask.ask || ask.blocked} ask={ask} answer={answer}/>}
    </div>
  </div>;
}
