import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Copy, Dices, Lock, LockOpen, Plus, Trash2 } from 'lucide-react';
import { earPairs } from '../lib/engine/earrings.js';
import { PerformancePhoto } from '../features/visualAtlas/VisualAtlas.jsx';
import { withPicture } from '../features/visualAtlas/jewelry.js';
import { recallPlace, rememberPlace } from '../features/page1/atlasContext.js';
import * as wear from '../features/page1/wornAccessories.js';
import './AccessoryEditor.css';

const NAMES = { placement: '穿戴層次', rise: '高度', fit: '貼合', side: '側別', drop: '垂掛', pendant: '吊墜尺寸',
  chain: '鏈條粗細', width: '頸圈寬度', metal: '金屬色', finish: '表面', gem: '寶石色', pearl: '珍珠色',
  color: '其他配色', material: '材質', size: '尺寸' };
const EAR_MODES = [['same', '兩耳相同'], ['left', '只戴左'], ['right', '只戴右'], ['both', '左右不同']];
const MANAGED = '配件目前由完整造型管理，請先解除完整造型再調整。';
const ORIGINAL = { id: 'original', zh: '原款' };
const RANDOM = { id: 'random', zh: '隨機' };

function Photo({ item, large }) {
  return item ? <PerformancePhoto item={withPicture(item)} level={large ? 'preview' : 'thumb'}/>
    : <span className="va-photo acc-dice"><Dices aria-hidden="true"/></span>;
}

const Tile = memo(function Tile({ item, name, on, disabled, pick, second }) {
  return <button type="button" className="acc-tile" data-pick={pick} aria-pressed={on} disabled={disabled}>
    {second ? <span className="acc-two"><Photo item={item}/><Photo item={second}/></span> : <Photo item={item}/>}
    {name || item.zh}
  </button>;
});

function Chips({ label, options, value, disabled, swatch, onPick }) {
  return <div className="acc-field" role="group" aria-label={label}>
    <h5>{label}</h5>
    <div className="acc-chips">{options.map(option => {
      const color = swatch(option), on = option.id === value;
      return <button type="button" key={option.id} aria-pressed={on} disabled={disabled || option.disabled}
        title={color ? option.zh : undefined} aria-label={color ? option.zh : undefined} onClick={() => !on && onPick(option.id)}>
        {color && <i style={{ background: color }}/>}{(!color || on) && option.zh}
      </button>;
    })}</div>
  </div>;
}

function Overall({ model, edit, swatch, disabled, person }) {
  const { options } = model.catalog;
  const fields = wear.overallFields(model).filter(field => field !== 'metal');
  const apart = model.worn.filter(piece => piece.own).length;
  const set = (field, value) => edit(wear.setOverall, field, value);
  return <section className="acc-all" aria-label="整體設定">
    <Chips label={person + '整體金屬色'} options={[ORIGINAL, ...options.metal, RANDOM]} value={model.shared.metal || 'original'}
      swatch={swatch} disabled={disabled || wear.overallLocked(model, 'metal')} onPick={value => set('metal', value)}/>
    {fields.map(field => <label key={field}>{NAMES[field]}
      <select disabled={disabled || wear.overallLocked(model, field)} aria-label={'整體' + NAMES[field]} value={model.shared[field] || 'original'} onChange={event => set(field, event.target.value)}>
        {[ORIGINAL, ...options[field], RANDOM].map(option => <option key={option.id} value={option.id}>{option.zh}</option>)}
      </select></label>)}
    {model.shared.locked?.length > 0 && <button type="button" className="acc-unlock" disabled={disabled} onClick={() => edit(wear.unlockOverall)}><Lock size={14}/>解鎖整體設定</button>}
    {apart > 0 && <small>{apart} 件單獨設定，不跟著變</small>}
  </section>;
}

function Row({ piece, on, select, edit, disabled }) {
  const item = piece.item || piece.drawn;
  const name = item?.zh || '隨機';
  if (piece.barred) return <div className="acc-row acc-barred" data-slot={piece.slot}><span>{piece.label}</span>
    <button type="button" disabled={disabled} aria-label={'解鎖' + piece.label} onClick={() => edit(wear.toggleLock, piece.slot)}><Lock size={14}/>解鎖</button></div>;
  return <div className="acc-row" data-kind={piece.kind} data-slot={piece.slot} data-open={piece.open} data-current={on || undefined}>
    <button type="button" className="acc-go" aria-pressed={on} onClick={select}>
      <Photo item={item}/>
      <span><b>{name}</b><small>{[piece.label, !piece.item && piece.drawn && '本次抽到', piece.own && '單獨設定', piece.locked && '已鎖定'].filter(Boolean).join(' · ')}</small></span>
    </button>
    {piece.kind === 'jewelry' && <button type="button" className="acc-icon" aria-pressed={piece.locked} disabled={disabled}
      aria-label={(piece.locked ? '解鎖' : '鎖定') + name} title={piece.locked ? '解鎖' : '鎖定'}
      onClick={() => edit(wear.toggleLock, piece.slot)}>{piece.locked ? <Lock size={16}/> : <LockOpen size={16}/>}</button>}
    <button type="button" className="acc-icon" disabled={disabled || piece.locked} aria-label={(piece.open ? '不要' : '拿掉') + name}
      title={piece.open ? '這裡不戴' : '拿掉'} onClick={() => edit(wear.takeOff, piece.slot)}><Trash2 size={16}/></button>
  </div>;
}

function Detail({ model, piece, person, edit, swatch, locks, applyControl, copy, disabled, change, toAdd }) {
  if (!piece) return <section className="acc-detail" aria-label="這一件"><p className="acc-empty">{model.worn.length
    ? '點清單裡的一件，看它的設定。' : '還沒指定任何配件。按「加配件」挑圖，會自動戴到對的位置。'}</p></section>;
  const { catalog } = model;
  const { slot, item, drawn, value, locked } = piece;
  const shown = item || drawn;
  const off = disabled || locked;
  const ear = slot === 'left' || slot === 'right';
  const mode = ear && wear.earMode(model);
  const earsOff = disabled || wear.earsLocked(model);
  const seats = wear.places(model, slot);
  const wide = piece.covers?.filter(place => place !== slot) || [];
  const label = field => <Chips key={field} label={NAMES[field]} swatch={swatch} disabled={off}
    options={[...(value[field] === 'shared' ? [{ id: 'shared', zh: '跟著整體' }] : []), ORIGINAL, ...wear.fieldOptions(catalog, piece, field), RANDOM]}
    value={value[field] || 'original'} onPick={next => edit(wear.setField, slot, field, next)}/>;
  const following = field => NAMES[field] + ' ' + ([ORIGINAL, RANDOM, ...catalog.options[field]].find(option => option.id === model.shared[field]) || ORIGINAL).zh;
  const hidden = wear.hiddenBy(model, locks, slot);
  const belt = slot === 'pants' && wear.needsAnchor(model) && wear.anchorBelt(catalog);
  return <section className="acc-detail" aria-label="這一件">
    <div className="acc-head">
      <Photo item={shown} large/>
      <div>
        <h4>{shown?.zh || '隨機'}</h4>
        <p>{person}{piece.label}{wide.length > 0 && '，同時占用' + wide.map(place => wear.slotLabel(place)).join('、')}{slot === 'navel' && '，微型飾品'}
          {!item && drawn && ' · 本次抽到'}</p>
        <p>{piece.open ? '還沒指定款式，生成時可能抽到一款，也可能不戴。' : item ? item.desc : '每次生成時抽一款。'}</p>
        <div className="acc-actions">
          {piece.kind === 'jewelry' && <button type="button" aria-pressed={locked} disabled={disabled} onClick={() => edit(wear.toggleLock, slot)}>
            {locked ? <Lock size={14}/> : <LockOpen size={14}/>}{locked ? '已鎖定' : '鎖定這件'}</button>}
          {piece.open && drawn && <button type="button" disabled={off} onClick={() => toAdd(drawn.id, piece.kind === 'plain' ? slot : '')}>固定這款</button>}
          <button type="button" disabled={off} onClick={() => edit(wear.takeOff, slot)}>{piece.open ? '這裡不戴' : '拿掉'}</button>
          <button type="button" className="acc-phone" disabled={off} onClick={change}>{piece.open ? '選款式' : '換款式'}</button>
        </div>
      </div>
    </div>
    {hidden && <p className="acc-note" role="status">目前被{hidden}遮住，不會寫進 Prompt。</p>}
    {ear && !piece.open && <div className="acc-field" role="group" aria-label="戴法"><h5>戴法</h5>
      <div className="acc-chips">{EAR_MODES.map(([id, name]) => <button type="button" key={id} aria-pressed={mode === id} disabled={earsOff}
        onClick={() => mode !== id && edit(wear.setEars, slot, id)}>{name}</button>)}</div>
      {mode === 'both' && <div className="acc-chips">
        <button type="button" disabled={earsOff} onClick={() => edit(wear.setEars, slot, 'swap')}>左右交換</button>
        <button type="button" disabled={earsOff} onClick={() => edit(wear.setEars, slot, 'copy')}>{slot === 'right' ? '右邊複製到左邊' : '左邊複製到右邊'}</button>
      </div>}
    </div>}
    {seats.length > 0 && <div className="acc-field" role="group" aria-label="位置"><h5>位置</h5>
      <div className="acc-chips">{seats.map(seat => <button type="button" key={seat.slot} aria-pressed={seat.current}
        disabled={off || !seat.allowed} title={seat.allowed ? undefined : '那裡的飾品換不過來'}
        onClick={() => !seat.current && edit(wear.move, slot, seat.slot)}>{wear.slotLabel(seat.slot)}</button>)}</div></div>}
    {belt && <div className="acc-note" role="status">褲鏈要有掛點，需搭配「{belt.zh}」。
      <button type="button" disabled={disabled} onClick={() => toAdd(belt.id, 'belt')}>加上這條腰帶</button></div>}
    {piece.special?.map(label)}
    {piece.kind === 'plain' && !piece.open && catalog.plain[slot].extras.map(control => {
      const none = control.options.find(option => option.zh === '全無');
      const color = control.key.endsWith('ColorId');
      return <Chips key={control.key} label={color ? '配色' : '戴法'} swatch={swatch} disabled={off}
        options={[...(none ? [{ ...none, zh: color ? '原款' : '不指定' }] : []), { id: '', zh: '隨機' }, ...control.options.filter(option => option !== none && option.id)]}
        value={locks[control.key] ?? ''} onPick={next => applyControl(control, next)}/>;
    })}
    {piece.common?.length > 0 && <>
      <button type="button" className="acc-own" aria-pressed={piece.own} disabled={off} onClick={() => edit(wear.setOwn, slot, !piece.own)}>
        <span>這件單獨設定顏色與表面</span><span>{piece.own ? '開' : '關'}</span></button>
      {piece.own ? piece.common.map(label) : <p className="acc-muted">目前跟著整體：{piece.common.map(following).join('、')}</p>}
    </>}
    {item?.en && <details><summary>這款的 Prompt 原文</summary><p lang="en">{item.en}</p>
      <button type="button" onClick={() => copy(item.zh, item.en)}><Copy size={14}/>複製</button></details>}
  </section>;
}

const matches = (query, ...names) => !query || names.some(name => name?.toLowerCase().includes(query));

// Asks once: focus moves here when the question appears, and goes back to the
// button that raised it when the question closes.
function Ask({ ask, answer }) {
  const first = useRef(null);
  useLayoutEffect(() => {
    const opener = document.activeElement;
    first.current.focus({ preventScroll: true });
    const box = first.current.parentElement;
    return () => { if (box.contains(document.activeElement)) opener?.focus({ preventScroll: true }); };
  }, []);
  return <div className="acc-ask" role="alertdialog" aria-label="確認替換">
    <p>{ask.text}</p>
    {!ask.blocked && <button type="button" ref={first} onClick={() => answer(true)}>換掉</button>}
    <button type="button" ref={ask.blocked ? first : undefined} onClick={() => answer(false)}>{ask.blocked ? '知道了' : '取消'}</button>
  </div>;
}

function Gallery({ model, piece, mode, view, setView, act, disabled, close }) {
  const { catalog } = model;
  const list = useRef(null);
  const query = view.query.trim().toLowerCase();
  const changing = mode === 'change' && piece;
  const part = wear.PARTS.find(entry => entry.id === view.part);
  const offered = slot => wear.offered(catalog, slot);
  const present = wear.PARTS.map(entry => ({ ...entry, slots: entry.slots.filter(slot => catalog.styles[slot]) })).filter(entry => entry.slots.length);
  const key = [mode, changing ? piece.slot : '', view.part, view.sub].join('/');
  useEffect(() => { if (list.current) list.current.scrollTop = 0; }, [key]);
  const tile = (item, pick, on, off) => <Tile key={pick} item={item.id === 'random' ? undefined : item} name={item.zh} pick={pick} on={on} disabled={off}/>;
  let sections;
  if (changing) {
    const slot = piece.slot;
    const off = disabled || piece.locked;
    const { items, canRandom } = wear.choices(catalog, piece);
    sections = [{ id: slot, tiles: [
      ...(canRandom && matches(query, '隨機') ? [tile(RANDOM, 'random', !piece.item, off || !piece.item)] : []),
      ...items.filter(item => matches(query, item.zh, item.en)).map(item => tile(item, item.id, item.id === piece.id, off))] }];
  } else if (view.sub === 'pairs') {
    const [left, right] = ['left', 'right'].map(slot => wear.pieceAt(model, slot)?.id);
    sections = [{ id: 'pairs', tiles: earPairs.map((pair, index) => {
      const [a, b] = [pair.left, pair.right].map(id => catalog.styles.left.find(item => item.id === id));
      return matches(query, pair.zh, a?.zh, b?.zh) && <Tile key={pair.zh} item={a} second={b} name={pair.zh} pick={'pair|' + index}
        on={!model.pair && left === pair.left && right === pair.right} disabled={disabled}/>;
    }).filter(Boolean) }];
  } else {
    const seen = new Set();
    const slots = view.sub ? [view.sub] : (part ? present.filter(entry => entry.id === part.id) : present).flatMap(entry => entry.slots);
    sections = slots.filter(slot => catalog.styles[slot]).map(slot => {
      const now = wear.pieceAt(model, slot);
      const undecided = model.open.some(entry => entry.slot === slot);
      const items = offered(slot).filter(item => !seen.has(item.id) && seen.add(item.id));
      const canRandom = wear.canRandom(catalog, slot) && matches(query, '隨機');
      return { id: slot, title: wear.slotLabel(slot, true), tiles: [
        ...(canRandom ? [tile(RANDOM, 'add|random|' + slot, now?.id === 'random' || Boolean(catalog.plain[slot] && undecided), disabled)] : []),
        ...items.filter(item => matches(query, item.zh, item.en)).map(item => tile(item, 'add|' + item.id + '|' + view.sub,
          model.worn.some(entry => entry.id === item.id && (!view.sub || entry.slot === view.sub || entry.slot === 'right')), disabled))] };
    });
  }
  sections = sections.filter(section => section.tiles.length);
  const title = changing ? (piece.open ? '選「' + piece.label + '」的款式' : '換掉「' + (piece.item?.zh || '隨機') + '」') : '加配件';
  const chip = (patch, name, on) => <button type="button" key={name} aria-pressed={on} onClick={() => setView({ ...view, ...patch })}>{name}</button>;
  return <section className="acc-gallery" aria-label="選項圖片">
    <header>
      <button type="button" className="acc-phone" onClick={close}>‹ 返回</button>
      <h4>{title}</h4>
      <input type="search" placeholder="搜尋款式" aria-label="搜尋款式" value={view.query} onChange={event => setView({ ...view, query: event.target.value })}/>
    </header>
    {!changing && <div className="acc-chips acc-filters">
      {chip({ part: '', sub: '' }, '全部', !view.part)}
      {present.map(entry => chip({ part: entry.id, sub: '' }, entry.label, view.part === entry.id))}
      {part && part.slots.length > 1 && <><i/>{part.slots.filter(slot => catalog.styles[slot]).map(slot =>
        chip({ sub: view.sub === slot ? '' : slot }, wear.slotLabel(slot, true), view.sub === slot))}</>}
      {part?.id === 'ear' && <><i/>{chip({ sub: view.sub === 'pairs' ? '' : 'pairs' }, '左右搭配', view.sub === 'pairs')}</>}
    </div>}
    {changing && piece.locked && <p className="acc-note" role="status">這件已鎖定，先解鎖才能換款式。</p>}
    <div className="acc-list" ref={list} onClick={event => {
      const button = event.target.closest('[data-pick]');
      if (button && !button.disabled) act(button.dataset.pick);
    }}>
      {sections.map(section => <section key={section.id} aria-label={section.title}>
        {section.title && sections.length > 1 && <h5>{section.title}</h5>}
        <div className="acc-tiles">{section.tiles}</div>
      </section>)}
      {!sections.length && <p className="acc-empty">找不到符合的款式。</p>}
    </div>
  </section>;
}

// People are `[{role, label}]`: one for a single wearer or one tab, both
// for the side-by-side view, where the last touched list owns the detail.
export default function AccessoryEditor({ people, controls, allControls, locks, preview, updateLocks, isDisabled, swatch, onCopy, place, initialKey }) {
  const saved = recallPlace(place);
  const catalogs = useMemo(() => Object.fromEntries(['', 'A', 'B'].map(role =>
    [role, wear.accessoryCatalog(controls, allControls, role)])), [controls, allControls]);
  const models = Object.fromEntries(people.map(({ role }) => [role, wear.readAccessories(catalogs[role], locks, preview)]));
  const [current, setCurrent] = useState(() => {
    const start = people.find(entry => initialKey && entry.role && initialKey.includes(entry.role + 'Id')) || people.find(entry => entry.role === saved.role) || people[0];
    const slot = initialKey && wear.slotForKey(models[start.role], initialKey);
    return slot ? { role: start.role, slot, mode: 'change' } : { role: start.role, slot: saved.slot || '', mode: saved.mode || 'add' };
  });
  const [view, setView] = useState(() => ({ part: saved.part || '', sub: saved.sub || '', query: '' }));
  const [sheet, setSheet] = useState(false);
  const [question, setAsk] = useState(null);
  const editable = who => Object.keys(catalogs[who]?.styles || {}).length > 0;
  const role = (people.find(entry => entry.role === current.role && editable(entry.role))
    || people.find(entry => editable(entry.role)) || people[0]).role;
  const model = models[role], catalog = catalogs[role];
  const piece = wear.pieceAt(model, current.slot) || model.open.find(entry => entry.slot === current.slot);
  const mode = piece ? current.mode : 'add';
  const person = people.length > 1 ? people.find(entry => entry.role === role).label + ' ' : '';
  // A question belongs to the exact state it was asked about.
  const ask = question?.locks === locks && question.role === role ? question : null;
  useEffect(() => {
    rememberPlace(place, { role, slot: current.slot, mode, part: view.part, sub: view.sub });
  }, [place, role, current.slot, mode, view.part, view.sub]);

  const keyOff = (entry, slot) => {
    const plain = entry.plain[slot];
    if (plain) return isDisabled(plain.control);
    return Object.values(entry.groups).every(group => isDisabled(group.control));
  };
  const off = slot => keyOff(catalog, slot);
  const allOff = Object.keys(catalog.styles).every(off);
  // A removed or hidden button must not drop keyboard focus out of the editor.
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
  const showSheet = on => { moved.current = true; setSheet(on); };
  const editFor = who => (change, ...rest) => { moved.current = true; updateLocks(previous => change(catalogs[who], previous, ...rest)); };
  const edit = editFor(role);
  const go = patch => setCurrent({ role, slot: current.slot, mode, ...patch });
  const nameOf = slot => { const entry = wear.holderAt(model, slot); return entry?.barred ? entry.label + '不戴' : entry?.item?.zh || (entry?.label || '') + '（隨機）'; };

  function commit(plan) {
    edit(wear.wear, plan);
    // The slot is where the piece now sits; keep adding, or stay on the change.
    go({ slot: plan.slot });
    setAsk(null);
    if (plan.change) showSheet(false);
  }
  function propose(plan) {
    if (off(plan.slot)) return;
    if (!plan.ask && !plan.locked.length) return commit(plan);
    const style = plan.id === 'random' ? '隨機' : catalog.styles[plan.slot === 'right' ? 'left' : plan.slot].find(item => item.id === plan.id).zh;
    const list = names => '「' + names.map(nameOf).join('、') + '」';
    setAsk({ plan, locks, role, blocked: plan.locked.length > 0, text: plan.locked.length
      ? list(plan.locked) + '已鎖定，先解鎖才能戴「' + style + '」。' : '戴上「' + style + '」會換掉' + list(plan.drop) + '。' });
  }
  function toAdd(id, only) { propose(wear.planWear(model, id, only || undefined)); }
  function act(pick) {
    const [kind, id, only] = pick.split('|');
    setAsk(null);
    if (kind === 'pair') {
      if (wear.earsLocked(model)) {
        const held = ['left', 'right'].filter(slot => wear.holderAt(model, slot)?.locked);
        return setAsk({ locks, role, blocked: true, text: '「' + held.map(nameOf).join('、') + '」已鎖定，先解鎖才能換左右搭配。' });
      }
      const pair = earPairs[Number(id)];
      if (model.pair || wear.pieceAt(model, 'left')?.id !== pair.left || wear.pieceAt(model, 'right')?.id !== pair.right) edit(wear.wearPair, pair);
      return go({ slot: 'left' });
    }
    if (kind === 'add') {
      const on = model.worn.find(entry => entry.id === id && (!only || entry.slot === only || id !== 'random' && entry.slot === 'right'));
      if (on) return go({ slot: on.slot });
      if (id === 'random' && catalog.plain[only] && model.open.some(entry => entry.slot === only)) return go({ slot: only });
      return toAdd(id, only);
    }
    if (!piece || pick === piece.id) return undefined;
    return propose(wear.planChange(model, piece.slot, pick));
  }

  if (!editable(role)) return <p className="acc-note" role="status">{MANAGED}</p>;
  // Escape answers an open question first; without one it closes the dialog as usual.
  const escape = event => {
    if (event.key !== 'Escape' || !ask) return;
    event.preventDefault(); event.stopPropagation(); moved.current = true; setAsk(null);
  };
  return <div className="acc" ref={root} data-sheet={sheet || undefined} onKeyDown={escape}>
    <Overall model={model} edit={edit} swatch={swatch} disabled={off('left')} person={person}/>
    <div className="acc-body">
      <div className="acc-worn">{people.map(wearer => {
        const entry = models[wearer.role], mine = wearer.role === role, change = editFor(wearer.role);
        const none = !editable(wearer.role);
        const free = entry.worn.filter(item => !item.locked);
        const rows = list => list.map(item => <Row key={item.slot} piece={item} edit={change} disabled={keyOff(entry.catalog, item.slot)}
          on={mine && mode === 'change' && current.slot === item.slot}
          select={() => { setCurrent({ role: wearer.role, slot: item.slot, mode: 'change' }); setView({ ...view, query: '' }); showSheet(false); setAsk(null); }}/>);
        return <section key={wearer.role} className="acc-person" data-role={wearer.role || undefined} aria-label={wearer.label ? wearer.label + '已配戴' : '已配戴'}>
          {people.length > 1 && <h4>{wearer.label}</h4>}
          {none && <p className="acc-note">{MANAGED}</p>}
          {!none && <>
            <button type="button" className="acc-add" aria-pressed={mine && mode === 'add'} disabled={mine && allOff}
              onClick={() => { setCurrent({ role: wearer.role, slot: mine ? current.slot : '', mode: 'add' }); setView({ ...view, query: '' }); showSheet(true); setAsk(null); }}><Plus size={16}/>加配件</button>
            <h5>已配戴 {entry.worn.length} 件</h5>
            <div className="acc-rows">{rows(entry.worn)}</div>
            {entry.open.length > 0 && <><h5>還沒指定，可能隨機出現</h5><div className="acc-rows">{rows(entry.open)}</div></>}
            {entry.barred.length > 0 && <><h5>鎖定不戴</h5><div className="acc-rows">{rows(entry.barred)}</div></>}
            <div className="acc-foot">
              {entry.worn.length + entry.open.length + entry.barred.length === 0
                ? <button type="button" onClick={() => change(wear.leaveOpen)}>{wearer.role ? '頭飾、耳機、口罩交給隨機' : '整區交給隨機'}</button> : <>
                  <button type="button" disabled={!wear.canRandomize(entry)} onClick={() => change(wear.randomizeUnlocked)}>沒鎖的改隨機</button>
                  <button type="button" disabled={!free.length && !entry.open.length} onClick={() => change(wear.clearUnlocked)}>沒鎖的拿掉</button></>}
            </div>
          </>}
        </section>;
      })}</div>
      <Detail key={role + current.slot} model={model} person={person && person + '· '} piece={piece} edit={edit} swatch={swatch} locks={locks} copy={onCopy}
        disabled={piece ? off(piece.slot) : false} toAdd={toAdd} change={() => { go({ mode: 'change' }); showSheet(true); }}
        applyControl={(control, value) => edit(wear.setExtra, control, value)}/>
      <Gallery model={model} piece={piece} mode={mode} view={view} setView={setView} act={act}
        disabled={mode === 'change' && piece ? off(piece.slot) : allOff} close={() => { showSheet(false); setAsk(null); }}/>
      {ask && <Ask key={ask.text} ask={ask} answer={yes => { moved.current = true; if (yes) commit(ask.plan); else setAsk(null); }}/>}
    </div>
  </div>;
}
