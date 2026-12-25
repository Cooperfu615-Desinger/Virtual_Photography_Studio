import { useDeferredValue, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Copy, Dices, Pin, Redo2, Undo2 } from 'lucide-react';
import DllPicProPanel from './DllPicProPanel';
import { Chips } from './SectionEditor.jsx';
import { PerformancePhoto } from '../features/visualAtlas/VisualAtlas.jsx';
import '../styles/sceneBuilder.css';
import '../styles/captureWorkspace.css';
import '../styles/duoWorkspace.css';
import * as Pair from '../features/page1/duoMoment.js';
import { ACCESSORY_TABS, accessoriesOf, controlOf, dropShared, optionOf, otherRole, sharedAccessories, wearAccessory } from '../features/page1/duoOutfit.js';
import { figureStage, figureThumb } from '../features/page1/duoFigure.js';
import { offered, readAccessories, takeOff } from '../features/page1/wornAccessories.js';
import { selectControlValue } from '../features/page1/controlSelection.js';
import { readChoice } from '../features/page1/sectionEditor.js';
import { personFields } from '../lib/engine/duoStudio.js';

const { PAIR_LABELS: LABELS, ROLES, SHOT_KEYS } = Pair;
const PERSON = { A: '人物 1', B: '人物 2' };
const VIEWS = [['set', '設定'], ['out', 'Prompt 與生成']];
const SHOT_TABS = [['shot', '現成拍法'], ...['framing', 'orbit', 'lens', 'angle', 'layout', 'source', 'moment'].map(key => [key, LABELS[key]])];
const FINE = [['face', '神情'], ['gaze', '視線'], ['head', '頭部'], ['hand', '手部']];
const GARMENTS = ['special', 'preset', 'dress', 'top', 'bottom', 'outerwear', 'legwear', 'shoes'];
const plainName = zh => zh?.replace(/ \(.*\)$/, '').replace(/^(套裝|連身)：((短版|長版)｜)?/, '') || '';
const placeKind = zh => /^室內/.test(zh) ? 'in' : /^戶外/.test(zh) ? 'out' : 'other';

const Photo = ({ item, level }) => item ? <PerformancePhoto item={item} variant={item.atlasVariant} level={level} /> : <span className="va-photo" />;
const Badge = ({ role }) => <i className="duo-badge" data-role={role}>{role === 'A' ? 1 : 2}</i>;
const Drawing = ({ svg, view, children }) => <svg className="duo-figures" viewBox={view} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <g dangerouslySetInnerHTML={{ __html: svg }} />{children}</svg>;

// Where the two are and how they are posed, never a preview of the result.
function Stage({ s, level, numbered }) {
  const stage = figureStage(s);
  return <span className="capture-diagram duo-stage">
    <span className="capture-place" style={{ transform: `scale(${stage.zoom})` }}><Photo item={Pair.pairOption('scene', s.scene)} level={level} /></span>
    <Drawing svg={stage.svg} view={stage.view}>{numbered && stage.tags.map(({ role, x, y, size }) => <g key={role} className="duo-tag" data-role={role}>
      <circle cx={x} cy={y} r={3.8 * size} /><text x={x} y={y} fontSize={5.4 * size} dy=".36em">{role === 'A' ? 1 : 2}</text></g>)}</Drawing>
  </span>;
}
function Pose({ action, lead, scene }) {
  const figure = figureThumb(action, lead);
  return <span className="duo-pose"><Photo item={Pair.pairOption('scene', scene)} />{figure && <Drawing {...figure} />}</span>;
}
function Dial({ orbit }) {
  const at = Pair.DUO_ORBITS.indexOf(orbit) * 45 * Math.PI / 180;
  return <svg className="duo-dial" viewBox="0 0 120 92" aria-hidden="true"><circle className="duo-ring" cx="60" cy="44" r="34" />
    <circle cx="54" cy="44" r="5.5" data-role="A" /><circle cx="66" cy="44" r="5.5" data-role="B" /><path d="M54 52v4M66 52v4" />
    {orbit && <circle className="duo-camera" cx={60 - Math.sin(at) * 34} cy={44 + Math.cos(at) * 34} r="6" />}</svg>;
}
const Faces = ({ fine }) => <span className="duo-faces">{ROLES.map(role => {
  const photo = Pair.DUO_FACE_PHOTOS[fine['face' + role]];
  return photo ? <PerformancePhoto key={role} item={optionOf('expressionAId', photo)} variant="natural" /> : <span key={role} className="va-photo duo-blank">不指定</span>;
})}</span>;

export default function DuoWorkspace({ locks, controls, prompt, wardrobe, fieldOf, swatch, update, undo, redo, notify, copyText, copyMoments, save, openSection,
  output, history, extras, more, generation }) {
  const [field, setField] = useState('action');
  const [part, setPart] = useState('facialFeatures');
  const [garment, setGarment] = useState('');
  const [group, setGroup] = useState('');
  const [tab, setTab] = useState('shot');
  const [view, setView] = useState('set');
  const [note, setNote] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [resultCount, setResultCount] = useState(0);
  const [resultRegion, setResultRegion] = useState(null);
  const gallery = useRef(null);
  const tiles = useRef(null);
  const scrolls = useRef({});

  const s = useMemo(() => Pair.readPair(locks), [locks]);
  const moments = useMemo(() => Pair.pairMoments(locks), [locks]);
  const index = Pair.pairBurstIndex(locks);
  const problems = Pair.pairProblems(s);
  const legacy = Pair.legacyNames(locks);
  const models = useMemo(() => ({ A: wardrobe('A'), B: wardrobe('B') }), [wardrobe]);
  const worn = useMemo(() => Object.fromEntries(ROLES.map(role => [role, readAccessories(accessoriesOf(role), locks)])), [locks]);
  const shared = sharedAccessories(locks);
  const role = field.at(-1);
  const isPerson = /^person/.test(field), isOutfit = /^outfit/.test(field), key = field === 'shot' ? tab : field;

  const commit = (next, { message = '', why = '改了設定', fresh = false } = {}) => {
    update(next, { why, fresh });
    setNote(message);
    setShowResult(false);
  };
  const apply = (outcome, options) => outcome.error ? notify(outcome.error) : commit(outcome.locks, { ...options, message: outcome.note });
  const step = direction => { direction(); setNote(''); setShowResult(false); };
  const roll = ({ id, label }) => apply(Pair.drawPair(locks, id), { fresh: true, why: label });
  const setBurst = on => on !== moments.length > 0 && apply(on ? Pair.startPairBurst(locks) : { locks: Pair.endPairBurst(locks), note: '' }, { why: on ? '連拍 3 張' : '改回一張' });

  const place = [field, part, garment, group, tab].join('|');
  function openField(next) {
    if (next === field) return;
    if (!(/^outfit/.test(next) && isOutfit)) setGarment('');
    setField(next); setGroup(''); setTab('shot'); setNote('');
    if (window.matchMedia('(max-width: 959px)').matches && !/^(person|outfit)/.test(next + field)) requestAnimationFrame(() => gallery.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  }
  useLayoutEffect(() => {
    const list = tiles.current, chosen = list?.querySelector('[aria-pressed=true]');
    if (list) list.scrollTop = scrolls.current[place] ?? (chosen && !isOutfit ? chosen.offsetTop - list.offsetTop - 30 : 0);
  }, [place, isOutfit]);

  // ---- names in the settings column ----
  const mains = Object.fromEntries(ROLES.map(who => [who, models[who].rows.filter(row => GARMENTS.slice(0, 5).includes(row.id) && row.state === 'on')]));
  const colorName = row => { const color = row.details?.map(name => [name, optionOf(name, locks[name])]).find(([name, item]) => /(Primary)?ColorId$/.test(name) && !/Contrast/.test(name) && item && item.zh !== '全無'); return color ? color[1].zh + ' ' : ''; };
  const pieceName = row => colorName(row) + plainName(row.item?.zh);
  const outfitName = who => mains[who].map(pieceName).join('＋') || '還沒選衣服';
  const extraNames = who => [...models[who].rows.filter(row => GARMENTS.slice(5).includes(row.id) && row.state === 'on').map(pieceName), ...worn[who].worn.map(piece => piece.item?.zh)].filter(Boolean);
  const nameOf = name => name === 'story' ? Pair.storyOf(locks)?.zh || '自己搭配' : name === 'match' ? Pair.DUO_MATCHES.find(item => item.id === Pair.matchOf(locks)).zh
    : name === 'action' ? Pair.pairOption('action', s.action)?.zh || legacy.join('・') || '還沒選動作' : name === 'look' ? s.look ? Pair.pairOption('look', s.look).zh : Object.keys(s.fine).length ? '自己調整的組合' : '不指定'
      : name === 'scene' ? Pair.sceneName(s.scene) || (locks.importedWorldSceneMode !== 'none' && locks.importedWorldSceneLabel) || '不指定' : name === 'shot' ? Pair.shotOf(s)?.zh || nameOf('framing') : plainName(Pair.pairOption(name, s[name])?.zh) || '不指定';
  const partItem = (name, who) => optionOf(Pair.partKey(name, who), locks[Pair.partKey(name, who)]);
  const partNames = (names, who) => names.map(name => partItem(name, who)?.zh).filter(zh => zh && zh !== '全無').join('・');

  const row = (name, { picture, title = nameOf(name), sub = LABELS[name], pin = true } = {}) => {
    const pinned = pin && Pair.isPairPinned(locks, name);
    return <div key={name} className="scene-item" data-current={field === name || undefined}>
      <button type="button" className="scene-go" title={title} onClick={() => openField(name)}>{picture}<span><b>{title}</b><small>{sub}</small></span></button>
      {pin && <button type="button" className="scene-icon scene-pin" aria-pressed={pinned} title="固定後，抽選不會動到它" aria-label={(pinned ? '放開' : '固定') + LABELS[name]}
        onClick={() => update(Pair.togglePairPin(locks, name), { why: '改了設定' })}><Pin size={15} /></button>}
    </div>;
  };
  const block = (title, body, props = {}) => <div className="duo-block" {...props}><span className="scene-muted">{title}</span>{body}</div>;
  const rolls = Pair.PAIR_ROLLS.map(item => <button type="button" key={item.id} disabled={!Pair.canRollPair(locks, item.id)} onClick={() => roll(item)}><Dices size={15} />{item.label}</button>);
  const filters = (list, value, pick, label) => <div className="scene-filters" role="group" aria-label={label}>{list.map(([id, zh, has]) => <button type="button" key={id} aria-pressed={value === id}
    data-has={has || undefined} onClick={() => pick(id)}>{zh}</button>)}</div>;
  const people = name => <span className="scene-seg" role="group" aria-label="人物">{ROLES.map(who => <button type="button" key={who} aria-pressed={role === who}
    onClick={() => openField(name + who)}><Badge role={who} />{PERSON[who]}</button>)}</span>;
  const tile = (id, on, pick, body, name, { small, disabled } = {}) => <button type="button" key={id} className="scene-tile" aria-pressed={on} disabled={disabled} onClick={pick}>
    {body}<span>{name}{small && <small>{small}</small>}</span></button>;

  // ---- what each choice would take along ----
  // The settings respond at once; a long gallery may follow a moment later.
  const settled = useDeferredValue(locks);
  const choices = useMemo(() => {
    const options = { action: Pair.pairList('action'), look: Pair.DUO_LOOKS, scene: Pair.pairList('scene'), light: Pair.lightChoices(settled), shot: Pair.DUO_SHOTS }[key]
      || (SHOT_TABS.some(([id]) => id === key) && field === 'shot' ? Pair.pairList(key) : []);
    return options.map(option => ({ option, plan: Pair.planPair(settled, key === 'shot' ? Pair.shotForce(option.id) : { [key]: option.id }) }));
  }, [settled, key, field]);
  const legacyTab = key === 'action' && group === '@legacy';
  const listed = choices.filter(({ option }) => !group || (key === 'action' ? option.group === group : key === 'scene' ? placeKind(option.zh) === group : true));
  const chosen = key === 'shot' ? Pair.shotOf(s)?.id : s[key];
  const cost = plan => !plan ? '和固定的項目不能一起用' : plan.changed.length ? '會換：' + [...new Set(plan.changed.map(name => SHOT_KEYS.includes(name) ? '拍法' : LABELS[name]))].join('、') : '';
  const picture = (option, plan) => key === 'action' ? <Pose action={option.id} lead={s.lead} scene={(plan?.s || s).scene} /> : key === 'look' ? <Faces fine={option.set} />
    : ['scene', 'light', 'angle'].includes(key) ? <Photo item={option} /> : key === 'shot' ? <Stage s={plan?.s || { ...s, ...Pair.shotForce(option.id) }} />
      : key === 'framing' ? <Stage s={{ ...s, framing: option.id, layout: '' }} /> : key === 'orbit' ? <span className="duo-pose"><Dial orbit={option.id} /></span> : null;
  const choiceTiles = () => [['直接可用', ({ plan }) => plan && !plan.changed.length], ['會一起換掉其他設定', ({ plan }) => plan?.changed.length > 0], ['被固定的項目擋住', ({ plan }) => !plan]]
    .map(([title, fits]) => [title, listed.filter(entry => fits(entry))]).filter(([, entries]) => entries.length).map(([title, entries]) => <div key={title} className="capture-section">
      <h3>{title}（{entries.length}）</h3>
      {entries.map(({ option, plan }) => tile(option.id || 'none', chosen === option.id, () => apply(Pair.pickPair(locks, key === 'shot' ? Pair.shotForce(option.id) : { [key]: option.id }, plainName(option.zh), { plan: settled === locks ? plan : undefined })),
        picture(option, plan), key === 'scene' ? Pair.sceneName(option.id) : plainName(option.zh), { small: [option.note, cost(plan)].filter(Boolean).join('。'), disabled: !plan }))}
    </div>);

  // ---- clothes ----
  const changeWear = (change, message = '') => commit(change, { message });
  function outfitGallery() {
    const model = models[role], main = mains[role][0]?.id || 'dress', current = garment || main;
    const cat = model.cats.find(item => item.id === current), extra = ACCESSORY_TABS.find(item => item.id === current);
    const complete = main === 'special', rowNow = cat && model.rows.find(item => item.id === current && item.state === 'on');
    const pieces = extra ? worn[role].worn.filter(piece => extra.slots.includes(piece.slot)) : [];
    const catalog = accessoriesOf(role), base = extra ? [...new Map(extra.slots.flatMap(slot => offered(catalog, slot)).map(item => [item.id, item])).values()] : cat?.items || [];
    const groups = [...new Set(base.map(item => item.group).filter(Boolean))], list = base.filter(item => !groups.includes(group) || item.group === group);
    const chip = (name, pick) => {
      const control = controlOf(name), { source, item, none } = readChoice({ ...fieldOf(name), control: fieldOf(name).control || control });
      return <Chips key={name} label={control.label.replace(/^人物\s*[12]\s*/, '')} options={[{ id: none, zh: '不指定' }, ...source.items]} value={item?.id || none} disabled={fieldOf(name).disabled} swatch={swatch}
        onPick={id => changeWear(pick ? pick(id) : selectControlValue(locks, control, id, controls))} />;
    };
    const line = (item, name, take, details) => <div key={name} className="duo-now"><Photo item={item} /><div><p><b>{plainName(name)}</b><button type="button" className="scene-link" onClick={take}>拿掉</button></p>{details}</div></div>;
    return <>
      <div className="scene-head"><h2>穿搭</h2>{people('outfit')}</div>
      {filters(GARMENTS.map(id => [id, model.cats.find(item => item.id === id).label, model.rows.some(item => item.id === id && item.state === 'on')]), current, id => { setGarment(id); setGroup(''); }, '衣服')}
      {filters(ACCESSORY_TABS.map(item => [item.id, item.label, worn[role].worn.some(piece => item.slots.includes(piece.slot))]), current, id => { setGarment(id); setGroup(''); }, '配件')}
      {groups.length > 1 && base.length > 12 && filters([['', '全部'], ...groups.map(name => [name, name])], groups.includes(group) ? group : '', setGroup, '分類')}
      <div className="scene-tiles duo-tall" ref={tiles} onScroll={event => { scrolls.current[place] = event.currentTarget.scrollTop; }}>
        <div className="duo-worn">
          {shared.length > 0 && <div className="duo-hint"><span>兩人共同配戴：{shared.map(item => item.zh).join('、')}（舊設定）</span><button type="button" onClick={() => changeWear(dropShared(locks))}>拿掉</button></div>}
          {rowNow && line(rowNow.item, rowNow.item.zh, () => changeWear(rowNow.remove(locks)), <>
            {rowNow.fixedColor && <p className="scene-muted">這款是固定配色。</p>}
            {model.palette && GARMENTS.slice(0, 5).includes(current) && chip(model.palette)}
            {rowNow.details?.map(name => chip(name))}</>)}
          {pieces.map(piece => line(piece.item, piece.item?.zh || '隨機', () => changeWear(takeOff(catalog, locks, piece.slot)), catalog.plain[piece.slot]?.extras.map(control => chip(control.key))))}
          {extra && !complete && <button type="button" className="scene-link" onClick={() => openSection('wardrobe', 'accessories', 'earrings' + role + 'Id')}>金屬、寶石、尺寸與左右耳 ↗</button>}
          {complete && current !== 'special' && <p className="duo-hint">{extra ? '特殊穿搭已經包含配件。要另外加，請先換成一般衣服。' : '目前穿的是特殊穿搭，選這裡的衣服會換掉整套。'}</p>}
        </div>
        {list.map(item => tile(item.id, extra ? pieces.some(piece => piece.id === item.id) : cat.value === item.id, () => {
          if (extra) return changeWear(wearAccessory(locks, role, item.id, extra.slots));
          const { ask, apply: wear } = cat.pick(item.id);
          return changeWear(wear(dropShared(locks)), ask ? ask.replace('會拿掉', '取代了').replace(/。$/, '') : '');
        }, <Photo item={item} />, plainName(item.zh), { disabled: Boolean(extra && complete) }))}
      </div>
    </>;
  }

  function otherGallery() {
    const count = { story: Pair.DUO_STORIES.length, match: Pair.DUO_MATCHES.length }[key] ?? (isPerson ? Pair.partOptions(part).length : legacyTab ? '' : listed.length);
    const text = ['match', 'lens', 'layout', 'source', 'moment'].includes(key) || legacyTab, action = Pair.pairOption('action', s.action);
    return <>
      <div className="scene-head"><h2>{isPerson ? '人物' : LABELS[field]}</h2>{count !== '' && <span className="scene-muted">{count} 款</span>}{isPerson && people('person')}</div>
      {isPerson && filters(Object.entries(Pair.PERSON_PARTS), part, setPart, '人物項目')}
      {field === 'shot' && filters(SHOT_TABS, tab, setTab, '拍法項目')}
      {key === 'scene' && filters([['', '全部'], ['in', '室內'], ['out', '戶外'], ['other', '其他']], group, setGroup, '場景分類')}
      {key === 'action' && <>
        {filters([['', '全部'], ...Pair.ACTION_GROUPS.map(name => [name, name]), ['@legacy', '整體情境']], group, setGroup, '動作分類')}
        {action && !legacyTab && <div className="duo-tools">
          <button type="button" onClick={() => apply(Pair.pickPair(locks, { lead: otherRole(s.lead) }, '換人主動'))}><ArrowLeftRight size={14} />換人主動</button>
          <button type="button" disabled={action.fixed} onClick={() => apply(Pair.flipSides(locks))}><ArrowLeftRight size={14} />左右對調</button>
          <span className="scene-seg" role="group" aria-label="前後">{[['', '前後一樣'], ['front', '1 在前'], ['behind', '2 在前']].map(([id, zh]) => <button type="button" key={id} disabled={action.fixed}
            aria-pressed={(['front', 'behind'].includes(s.position) ? s.position : '') === id} onClick={() => apply(Pair.pairPosition(locks, id))}>{zh}</button>)}</span></div>}
      </>}
      {legacyTab && <p className="scene-muted">只給一個大方向，姿勢交給模型決定。選了會取代雙人動作，抽選不會抽到這裡。</p>}
      <div className="scene-tiles" ref={tiles} data-text={text || undefined} data-field={key} onScroll={event => { scrolls.current[place] = event.currentTarget.scrollTop; }}>
        {key === 'story' && Pair.DUO_STORIES.map(story => tile(story.id, Pair.storyOf(locks)?.id === story.id, () => apply(Pair.pickStory(locks, story.id)), <Stage s={Pair.storyPreview(s, story)} />, story.zh, { small: story.note }))}
        {isPerson && Pair.partOptions(part).map(item => tile(item.id, partItem(part, role)?.id === item.id, () => commit({ ...locks, [Pair.partKey(part, role)]: item.id }), <Photo item={item} />, item.zh,
          { small: partItem(part, otherRole(role))?.id === item.id && PERSON[otherRole(role)] + '也是這個' }))}
        {key === 'match' && Pair.DUO_MATCHES.map(item => tile(item.id, Pair.matchOf(locks) === item.id, () => apply(Pair.pickMatch(locks, item.id)), null, item.zh, { small: item.note }))}
        {legacyTab && Pair.LEGACY_SOURCES.map(source => <div key={source.key} className="capture-section"><h3>{source.label}</h3>{Pair.legacyOptions(source.key).map(item =>
          tile(item.id, !s.action && locks[source.key] === item.id, () => apply(Pair.pickLegacy(locks, source.key, item.id)), null, item.zh))}</div>)}
        {!legacyTab && choices.length > 0 && choiceTiles()}
        {key === 'look' && <div className="duo-fine">{ROLES.map(who => <fieldset key={who} data-role={who}><legend><Badge role={who} />{PERSON[who]}</legend>{FINE.map(([name, label]) => {
          const id = name + who, owned = Pair.isOwned(s, id);
          return <label key={id}>{label}<select disabled={owned} value={owned ? '' : s.fine[id] || ''} onChange={event => apply(Pair.setFine(locks, id, event.target.value))}>
            <option value="">{owned ? '由動作決定' : '不指定'}</option>{Object.entries(personFields[id][1]).map(([value, [zh]]) => <option key={value} value={value}>{zh}</option>)}</select></label>;
        })}</fieldset>)}<button type="button" className="scene-link" onClick={() => openSection('pose')}>更多神情、手勢與道具 ↗</button></div>}
      </div>
    </>;
  }

  const hair = who => <Photo item={partItem('hairstyle', who)} />;
  return <section className="scene-shell capture-shell duo-shell" data-view={view}>
    <svg className="duo-defs" width="0" height="0" aria-hidden="true"><defs>
      {['wood', 'far'].map(name => <linearGradient key={name} id={'duo-' + name} x1="0" y1="0" x2="1" y2=".25"><stop offset="0" className={`duo-${name}-light`} /><stop offset=".5" className={`duo-${name}-mid`} /><stop offset="1" className={`duo-${name}-dark`} /></linearGradient>)}
      <radialGradient id="duo-joint" cx=".36" cy=".32" r=".75"><stop offset="0" className="duo-wood-mid" /><stop offset="1" className="duo-joint-dark" /></radialGradient></defs></svg>
    <aside className="scene-rail" aria-label="設定">
      <div className="scene-head">
        <h2>設定</h2>
        <button type="button" className="scene-icon" aria-label="復原" title="復原" disabled={!undo} onClick={() => step(undo)}><Undo2 size={17} /></button>
        <button type="button" className="scene-icon" aria-label="重做" title="重做" disabled={!redo} onClick={() => step(redo)}><Redo2 size={17} /></button>
      </div>
      <div className="duo-blocks">
        {block('情境', row('story', { pin: false, sub: '一次配好動作、場景與拍法' }))}
        {ROLES.map(who => <div key={who} className="duo-block duo-role" data-role={who}><span className="duo-name"><Badge role={who} />{PERSON[who]}</span>
          {row('person' + who, { picture: hair(who), title: partNames(['facialFeatures', 'bodyType'], who) || '還沒指定外貌', sub: partNames(['hairstyle', 'hairColor', 'skinDetails'], who) || '髮型與膚質不指定' })}
          {row('outfit' + who, { picture: <Photo item={mains[who][0]?.item} />, title: outfitName(who), sub: extraNames(who).join('、') || (mains[who][0]?.id === 'special' ? '整套，已含鞋子與配件' : '還沒加其他單品') })}</div>)}
        {block('兩人搭配', <div className="duo-pairing">{row('match', { pin: false })}
          <button type="button" onClick={() => apply(Pair.swapPeople(locks))}>交換人物</button><button type="button" onClick={() => apply(Pair.swapClothes(locks))}>交換穿搭</button></div>)}
        {block('做什麼', <>{row('action', { picture: <Pose action={s.action} lead={s.lead} scene={s.scene} /> })}{row('look', { picture: <Faces fine={s.fine} /> })}</>, { 'data-wide': true })}
        {block('在哪裡', <>{row('scene', { picture: <Photo item={Pair.pairOption('scene', s.scene)} /> })}{row('light', { picture: <Photo item={Pair.pairOption('light', s.light)} /> })}</>, { 'data-wide': true })}
        {block('怎麼拍', row('shot', { picture: <span className="duo-pose"><Dial orbit={s.orbit} /></span>, sub: (Pair.shotOf(s) ? ['framing', 'orbit', 'lens'] : ['orbit', 'lens', 'layout']).map(nameOf).filter(name => name !== '不指定').join('・') || '景別、方位、鏡頭不指定' }))}
        <details className="capture-more"><summary>其他設定</summary>
          <button type="button" className="scene-link" onClick={() => openSection('photography')}>E 攝影成像（比例、風格、底片） ↗</button>
          <button type="button" className="scene-link" onClick={() => openSection('midjourney')}>F Midjourney ↗</button>
          <button type="button" className="scene-link" onClick={() => openSection('scene')}>D 場景細節（畫面文字、人物受光） ↗</button>
          <button type="button" className="scene-link" disabled={!Pair.pairPins(locks).length} onClick={() => update(Pair.releasePairPins(locks), { why: '改了設定' })}>放開所有圖釘</button>
          {more}
        </details>
      </div>
      <div className="scene-random duo-rolls"><span className="scene-muted">抽選（固定的不會換）</span>{rolls}</div>
    </aside>

    <section className="scene-gallery" ref={gallery} aria-label="選項圖庫">
      {note && <div className="capture-did" role="status"><span>{note}。</span><button type="button" disabled={!undo} onClick={() => step(undo)}>復原</button></div>}
      {isOutfit ? outfitGallery() : otherGallery()}
    </section>

    <section className="scene-center duo-side" aria-label="示意與生成">
      <div className="duo-card duo-preview">
        <div className="scene-head"><h2>示意</h2><span className="scene-seg" role="group" aria-label="示意方式"><button type="button" aria-pressed={!moments.length} onClick={() => setBurst(false)}>單張</button>
          <button type="button" aria-pressed={moments.length > 0} disabled={!s.action} title={s.action ? undefined : '先選一個雙人動作'} onClick={() => setBurst(true)}>連拍 3 張</button></span></div>
        <div className="scene-frame" data-result={showResult || undefined}>
          <Stage s={s} level="preview" numbered />
          <div className="scene-result" ref={setResultRegion} hidden={!showResult} />
          {(resultCount > 0 || showResult) && <div className="scene-frame-tabs" role="group" aria-label="切換圖片">
            <button type="button" aria-pressed={!showResult} onClick={() => setShowResult(false)}>示意圖</button>
            <button type="button" aria-pressed={showResult} onClick={() => setShowResult(true)}>生成結果</button></div>}
        </div>
        {moments.length > 0 && <div className="scene-seg duo-takes" role="group" aria-label="連拍">{moments.map((moment, at) => <button type="button" key={moment.duoStudio.action} aria-pressed={at === index}
          onClick={() => { update(Pair.showPairMoment(locks, at), { look: true }); setNote(''); }}>{at + 1}. {Pair.pairOption('action', moment.duoStudio.action).zh}</button>)}</div>}
        {problems.length > 0 && <div className="capture-error" role="alert">{problems[0].why}。<button type="button" onClick={() => {
          const found = Pair.solvePair(s, { pins: Pair.pairPins(locks) }) || Pair.solvePair(s);
          if (found) commit(Pair.writePair(locks, found.s), { message: '一起換了' + Pair.changeNames(found.changed, found.s) });
        }}>改用可以搭配的組合</button></div>}
        <p className="duo-say"><b>{nameOf('action')}</b>・{nameOf('look')}<br /><span className="scene-muted">{nameOf('scene')}・{nameOf('framing')}</span></p>
      </div>
      <div className="scene-views scene-seg" role="group" aria-label="切換內容">{VIEWS.map(([id, label]) => <button type="button" key={id} aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}</div>
      <div className="duo-card duo-make">
        <div className="scene-output">
          <div className="scene-actions">
            <button type="button" disabled={!prompt} onClick={copyText}><Copy size={15} />複製</button>
            {moments.length > 0 && <button type="button" onClick={copyMoments}><Copy size={15} />三張一起複製</button>}
            <button type="button" disabled={!prompt} onClick={save}>加入最愛{moments.length > 0 && '（這一張）'}</button>
          </div>
          {output}{history}{extras}
        </div>
        <div className="scene-generate"><DllPicProPanel brief handoff {...generation} resultRegion={resultRegion} onGenerate={() => setShowResult(true)} onResultCount={setResultCount} /></div>
      </div>
    </section>
    <div className="capture-dock duo-dock" role="group" aria-label="抽選">{rolls}</div>
  </section>;
}
