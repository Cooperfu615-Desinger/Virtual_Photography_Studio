// What the main screen lists for one draw, and what pinning or releasing one
// entry writes. The rows, names and replacements are the editor's own
// (sectionEditor.js); this file only compares the settings with the result.
import { selectControlValue } from './controlSelection.js';
import { transitionPage1Locks } from './lockTransitions.js';
import { accessoryCatalog, byBody, keepPiece, readAccessories, release as releasePiece } from './wornAccessories.js';
import { CAMERA, MAIN, LAYERS, buildSection, garmentFields, garmentKeys, performanceOf, pickScene, readChoice, tunePart } from './sectionEditor.js';
import { buildRestoreLocks } from '../saved-cards/cardCodec.js';
import { normalizeLocks } from '../../lib/engine.js';
import { getFixedScenePosition } from '../../lib/engine/fixedScenePose.js';
import { keyFor, keys as PARTS } from '../../lib/engine/performanceState.js';
import { getSpecifiedAction } from '../../lib/engine/specifiedActions.js';

const DUO_SHARED = [['duoPoseId', '雙人情境'], ['duoPoseBaseId', '姿態基底'], ['duoExpressionId', '互動神情']];
const PLAIN_FIT = ['正常', '正常穿著', '自然放出', '柔順自然'];
const SECTIONS = ['character', 'pose', 'wardrobe', 'scene', 'photography'];
const PERSONAL = ['character', 'pose', 'wardrobe'];
// A drawn garment is usually absent: these are named only when they are in use.
const QUIET = [...MAIN, 'whole', 'text', 'duoComposition', 'characterProfileId', 'specialSubjectId', 'lyingCameraId'];

const SUBJECTS = ['characterProfileId', 'specialSubjectId'];
const find = (controls, key) => controls.find(control => control.key === key);
const isNone = option => !option || option.id === 'none' || ['全無', '無額外表情'].includes(option.zh);
const noneId = control => control?.options?.find(option => isNone(option))?.id ?? 'none';
const optionAt = (controls, key, id) => {
  const option = find(controls, key)?.options?.find(item => item.id === id);
  return isNone(option) || option.id === 'random' || option.zh === '隨機' ? undefined : option;
};

// The result as settings, so that the same rules can read it.
export function readDraw(prompt, controls) {
  if (!prompt?.selection) return null;
  const locks = normalizeLocks(buildRestoreLocks(prompt.selection, controls));
  const used = new Set(Object.values(prompt.structured || {}).flat().map(item => item?.id?.replace(/:[ab]$/, '')).filter(Boolean));
  return { locks, used, action: getSpecifiedAction(locks, { cameraControls: controls }), fixed: getFixedScenePosition(locks) };
}

// The editor names a chosen place by its kind; here the card keeps one name.
const SCENE_LABELS = ['室內', '戶外', '其他場景'];
const cameraOf = (controls, locks) => ({ groups: [{ id: 'result', actionKeys: [], fields: Object.keys(CAMERA)
  .map(key => ({ control: find(controls, key), value: locks[key] })).filter(field => field.control) }] });
const resultContext = (ctx, draw) => ({ ...ctx, locks: draw.locks, action: draw.action, fixed: draw.fixed, camera: cameraOf(ctx.controls, draw.locks),
  field: key => ({ control: find(ctx.controls, key), value: draw.locks[key], disabled: false }) });

// The editor marks entries it no longer offers; a draw may still use them.
const plain = name => name?.replace('（舊設定）', '');
const settle = (ctx, previous, next) => transitionPage1Locks({ previousLocks: previous, candidateLocks: next, lockControls: ctx.controls, activeLibrary: [] });
const selectKey = (ctx, key, id) => previous => settle(ctx, previous, selectControlValue(previous, find(ctx.controls, key), id, ctx.controls));
const isGarment = (section, id) => section === 'wardrobe' && [...MAIN, ...LAYERS].includes(id);
const keysOf = (section, row, role) => section === 'scene' && row.id === 'scene' ? ['locationId'] : isGarment(section, row.id) ? garmentKeys(row.id, role)
  : /Id$/.test(row.id) ? [row.id] : [];
const detailKeys = (section, row, role) => isGarment(section, row.id) ? garmentFields(row.id, role) : section === 'character' ? row.details || [] : [];

function describeDetails(ctx, section, row, draw) {
  return detailKeys(section, row, ctx.role).map(key => ({ key, item: optionAt(ctx.controls, key, draw.locks[key]) }))
    .filter(({ item }) => item && !PLAIN_FIT.includes(item.zh));
}

// The editor leaves out a camera choice that the shot or a lying pose cannot use.
// It is still set and counts again later, so its card has to stay.
function withUnusedCamera(ctx, rows) {
  const list = [...rows];
  for (const key of ['angleId', 'orbitId', 'lyingCameraId']) {
    const control = find(ctx.controls, key), item = optionAt(ctx.controls, key, ctx.locks[key]), at = list.findIndex(row => row.id === key);
    if (!item || isNone(item) || ['on', 'paused'].includes(list[at]?.state)) continue;
    const row = { id: key, key, label: control.label, ...list[at], state: 'on', name: item.zh, item };
    if (at < 0) list.push(row); else list[at] = row;
  }
  return list;
}

// One person's part of a section: what is pinned, what this draw added, and
// what is missing. `state` is "pinned", "drawn", "paused" or "missing".
function rowsFor(ctx, section, draw) {
  const settings = section === 'photography' ? withUnusedCamera(ctx, buildSection(section, ctx).rows) : buildSection(section, ctx).rows;
  const results = new Map(buildSection(section, resultContext(ctx, draw)).rows.map(row => [row.id, row]));
  const whole = MAIN.slice(0, 3).some(id => results.get(id)?.state === 'on' && draw.used.has(results.get(id).item?.id));
  const list = settings.map(row => {
    const got = results.get(row.id), keys = keysOf(section, row, ctx.role);
    // The selection keeps candidates that were never written; only used ones are results.
    const performed = section === 'pose' && PARTS.includes(row.id);
    const drawn = got?.item && !(section === 'wardrobe' && whole && ['top', 'bottom'].includes(row.id))
      && (performed || draw.used.has(got.item.id) || row.id === 'specifiedActionId' || row.id === 'scene' && got.kind === 'fixed') ? got.item : undefined;
    const details = drawn ? describeDetails(ctx, section, row, draw) : [];
    const base = { id: row.id, key: row.key, role: ctx.role, section, label: SCENE_LABELS.includes(row.label) ? '場景' : row.label, details, quiet: QUIET.includes(row.id), keys,
      // Set by hand and never drawn: there is nothing to give back to the draw.
      manual: ['text', 'duoComposition', 'duoAction'].includes(row.id) || row.kind === 'imported' };
    if (row.state === 'paused') return { ...base, state: 'paused', item: row.item, name: row.name, glyph: row.glyph, reason: row.reason };
    if (row.state === 'on') {
      const swapped = !performed && row.item && drawn && drawn.id !== row.item.id ? got.name : '';
      const idle = row.item && !drawn && !performed && keys.length > 0 && !row.kind && !SUBJECTS.includes(row.id);
      return { ...base, state: 'pinned', item: row.item, name: plain(row.name), glyph: row.glyph, note: row.note, swapped, idle, held: row.locked };
    }
    if (row.state !== 'off' && row.note?.startsWith('只抽')) base.limit = row.note;
    if (drawn) return { ...base, state: 'drawn', item: drawn, name: plain(got.name), open: row.state === 'random' };
    const value = keys.length && keys.every(key => ctx.locks[key] && ctx.locks[key] !== (ctx.defaults[key] ?? '') && ctx.locks[key] === noneId(find(ctx.controls, key)));
    const covered = MAIN.includes(row.id) && settings.some(other => MAIN.includes(other.id) && other.state === 'on');
    return { ...base, state: 'missing', refused: Boolean(value) && !covered, open: row.state === 'random' };
  }).filter(row => row.id !== 'whole');
  if (section === 'pose' && ctx.duo && ctx.role === 'A') for (const [key, label] of DUO_SHARED) {
    const base = { id: key, key, role: '', section, label, details: [], keys: [key], text: true };
    const held = optionAt(ctx.controls, key, ctx.locks[key]), got = optionAt(ctx.controls, key, draw.locks[key]);
    if (held) list.push({ ...base, state: 'pinned', item: held, name: held.zh, idle: !draw.used.has(held.id) });
    else if (got && draw.used.has(got.id)) list.push({ ...base, state: 'drawn', item: got, name: got.zh, open: true });
  }
  return section === 'wardrobe' && !ctx.dedicated ? [...list, ...accessoryRows(ctx, draw)] : list;
}

function accessoryRows(ctx, draw) {
  const catalog = accessoryCatalog(ctx.visible || ctx.controls, ctx.controls, ctx.role);
  const settings = readAccessories(catalog, ctx.locks, draw.locks), result = readAccessories(catalog, draw.locks);
  const base = piece => ({ id: 'accessory-' + piece.slot, key: piece.slot + ctx.role + 'Id', slot: piece.slot, role: ctx.role, section: 'wardrobe', label: piece.label, details: [], keys: [], accessory: true });
  const extras = piece => (catalog.plain[piece.slot]?.extras || []).map(control => ({ key: control.key, item: optionAt(ctx.controls, control.key, draw.locks[control.key]) }))
    .filter(({ item }) => item && !item.zh.startsWith('正常'));
  const rows = settings.worn.filter(piece => piece.id !== 'random' && !(settings.pair && piece.slot === 'right'))
    .map(piece => ({ ...base(piece), state: 'pinned', item: piece.item, name: piece.item.zh, held: piece.locked, details: extras(piece) }));
  for (const piece of settings.worn.filter(piece => piece.id === 'random')) {
    const got = piece.kind === 'plain' ? undefined : piece.drawn;
    rows.push(got ? { ...base(piece), state: 'drawn', item: got, name: got.zh, open: true } : { ...base(piece), state: 'missing', open: true });
  }
  for (const piece of settings.open) {
    const got = result.worn.find(other => piece.kind === 'group' ? other.group === piece.group : other.slot === piece.slot);
    const used = got?.item && [got.item.id, piece.drawn?.id].some(id => draw.used.has(id));
    rows.push(used ? { ...base(got), state: 'drawn', item: got.item, name: got.item.zh, open: true, details: extras(got) }
      : { ...base(piece), state: 'missing', open: true });
  }
  // Pinning must not move the card out from under the pointer.
  return rows.sort(byBody);
}

// Every section of the main screen for this draw.
export function readSections(contextFor, draw, { duo, sections = SECTIONS } = {}) {
  return Object.fromEntries(sections.map(section => {
    const roles = duo && PERSONAL.includes(section) ? ['A', 'B'] : [''];
    const rows = roles.flatMap(role => rowsFor(contextFor(role), section, draw)
      .filter(row => !(role === 'B' && row.id === 'duoAction')).map(row => row.id === 'duoAction' ? { ...row, role: '' } : row));
    const shown = rows.filter(row => row.state !== 'missing');
    const missing = rows.filter(row => row.state === 'missing' && !row.refused);
    return [section, { rows, shown, pinned: shown.filter(row => row.state === 'pinned'), drawn: shown.filter(row => row.state === 'drawn'),
      refused: rows.filter(row => row.refused),
      missing: missing.filter(row => row.open && !row.quiet && !row.accessory),
      // Nothing draws these until the person asks for it.
      unset: section === 'pose' ? missing.filter(row => !row.open) : [] }];
  }));
}

// Keep this result: the style together with the colours and fit it was drawn with.
export function pin(ctx, row, draw) {
  const { controls, role } = ctx;
  if (row.state !== 'drawn') return previous => previous;
  if (row.accessory) return previous => settle(ctx, previous, keepPiece(accessoryCatalog(ctx.visible || controls, controls, role), previous, draw.locks, row.slot));
  if (row.section === 'pose' && PARTS.includes(row.id)) return previous => {
    let next = previous;
    // Hands need the action they were drawn with; an action still open would drop them.
    if (!ctx.duo && ['gesture', 'prop'].includes(row.id) && draw.action && !optionAt(controls, 'specifiedActionId', next.specifiedActionId)) {
      next = selectKey(ctx, 'specifiedActionId', draw.locks.specifiedActionId)(next);
    }
    // A patch that carries `locked` changes the lock and nothing else.
    const state = { ...performanceOf(resultContext(ctx, draw)).model.state[row.id] };
    delete state.locked;
    return settle(ctx, next, tunePart(ctx, { [row.id]: state })(next));
  };
  if (isGarment(row.section, row.id)) return previous => {
    const pick = buildSection('wardrobe', { ...ctx, locks: previous, field: key => ({ control: find(controls, key), value: previous[key], disabled: false }) })
      .cats.find(cat => cat.id === row.id).pick(row.item.id);
    return keepDetails(ctx, settle(ctx, previous, pick.apply(previous)), row, draw);
  };
  const key = row.id === 'scene' ? 'locationId' : row.id;
  return previous => keepDetails(ctx, selectKey(ctx, key, row.item.id)(previous), row, draw);
}
// "No pattern" is part of the result too.
function keepDetails(ctx, locks, row, draw) {
  return detailKeys(row.section, row.section === 'character' && row.id.startsWith('hairstyle')
    ? { details: ['hairColor', 'hairStylingState'].map(name => name + ctx.role + 'Id') } : row, ctx.role)
    .reduce((next, key) => settle(ctx, next, { ...next, [key]: draw.locks[key] || noneId(find(ctx.controls, key)) }), locks);
}

// Back to how it was before it was pinned, or how an untouched workbench treats it.
export function release(ctx, row, origins = {}) {
  const { controls, role, defaults } = ctx;
  const reset = keys => Object.fromEntries(keys.map(key => [key, origins[key] ?? defaults[key] ?? '']));
  if (row.accessory) return previous => settle(ctx, previous, releasePiece(accessoryCatalog(ctx.visible || controls, controls, role), previous, row.slot));
  if (row.section === 'pose' && PARTS.includes(row.id)) {
    const drawn = !role && (row.id === 'expression' || origins[keyFor(row.id, 'single')] === 'random');
    const patch = { id: drawn ? 'random' : 'none', ...(row.id === 'gaze' && { moodId: null }) };
    return previous => settle(ctx, previous, tunePart(ctx, { [row.id]: patch })(tunePart(ctx, { [row.id]: { locked: false } })(previous)));
  }
  if (row.id === 'scene') return previous => settle(ctx, previous, row.item && optionAt(controls, 'locationId', previous.locationId)
    ? { ...previous, locationId: '' } : pickScene(ctx, '@random')(previous));
  if (isGarment(row.section, row.id)) return previous => {
    const main = MAIN.filter(id => id !== row.id && garmentKeys(id, role).some(key => optionAt(controls, key, previous[key])));
    // With no main garment left, the whole outfit is drawn as usual again.
    const freed = MAIN.includes(row.id) && !main.length ? MAIN : [row.id];
    return settle(ctx, previous, { ...previous, ...reset(freed.flatMap(id => [...garmentKeys(id, role), ...garmentFields(id, role)])) });
  };
  const known = buildSection(row.section, { ...ctx, camera: ctx.camera || cameraOf(controls, ctx.locks) }).rows.find(item => item.id === row.id);
  if (!row.keys.length) return previous => settle(ctx, previous, known?.remove ? known.remove(previous) : previous);
  const details = row.id.startsWith('hairstyle') ? ['hairColor', 'hairStylingState'].map(name => name + role + 'Id') : [];
  if (row.id === 'specifiedActionId') return previous => {
    const next = settle(ctx, previous, { ...previous, ...reset(row.keys), actionPoseCardId: '' });
    // Some actions take the hands; give a gesture that was open back.
    return origins.gestureId === 'random' && isNone(find(controls, 'gestureId').options.find(option => option.id === next.gestureId))
      ? settle(ctx, next, tunePart(ctx, { gesture: { id: 'random' } })(next)) : next;
  };
  return previous => settle(ctx, previous, { ...previous, ...reset([...row.keys, ...details]) });
}

// Pin several at once. The pose goes first: hands depend on it.
export function pinRows(ctxFor, rows, draw, locks) {
  const order = row => row.id === 'specifiedActionId' ? 0 : 1;
  return [...rows].sort((a, b) => order(a) - order(b)).reduce((next, row) => pin(atLocks(ctxFor(row.role), next), row, draw)(next), locks);
}

// "Not wanted" becomes undecided again.
export const allowAgain = (ctxFor, rows) => previous => rows.reduce((next, row) => {
  const ctx = ctxFor(row.role);
  return settle(ctx, next, { ...next, ...Object.fromEntries([...row.keys, ...detailKeys(row.section, row, row.role)].map(key => [key, ctx.defaults[key] ?? ''])) });
}, previous);

// The same rules asked about other settings, for example right after pinning.
export function atLocks(ctx, locks) {
  const { controls } = ctx;
  return { ...ctx, locks, action: getSpecifiedAction(locks, { cameraControls: controls }), fixed: getFixedScenePosition(locks), camera: cameraOf(controls, locks),
    field: key => ({ control: find(controls, key), value: locks[key], disabled: false }) };
}

const HANDS = ['gesture', 'prop'];
const names = rows => '「' + [...new Set(rows.map(row => row.label))].join('、') + '」';
// Pin entries of this draw and say so when the rules changed something else too.
export function planPin(ctxFor, rows, draw, locks, options) {
  const read = at => Object.values(readSections(role => atLocks(ctxFor(role), at), draw, options)).flatMap(section => section.pinned);
  const has = (list, row) => list.some(other => other.id === row.id && other.role === row.role && other.item?.id === row.item?.id);
  const before = read(locks), next = pinRows(ctxFor, rows, draw, locks), after = read(next);
  const missed = rows.filter(row => !has(after, row)), dropped = before.filter(row => !has(after, row));
  const action = after.find(row => row.id === 'specifiedActionId');
  const notice = missed.length ? names(missed) + '和已固定的項目不合，沒有固定'
    : dropped.length ? names(dropped) + '不能和這一項一起用，已放開'
      : rows.length === 1 && HANDS.includes(rows[0].id) && action && !has(before, action) ? rows[0].label + '要搭配動作，已一起固定' : '';
  return { locks: next, notice };
}
// The whole group: what was not drawn is settled as "nothing". Says what the rules left open.
export function planKeepAll(ctxFor, selection, draw, locks, options) {
  const { controls } = ctxFor('');
  const next = transitionPage1Locks({ previousLocks: locks, candidateLocks: normalizeLocks(buildRestoreLocks(selection, controls)), lockControls: controls, activeLibrary: [], restoringSelection: true });
  const read = (at, name) => Object.values(readSections(role => atLocks(ctxFor(role), at), draw, options)).flatMap(section => section[name]);
  const left = read(next, 'shown').filter(row => row.state === 'drawn' && read(locks, 'shown').some(other => other.id === row.id && other.role === row.role));
  return { locks: next, notice: left.length ? names(left) + '和這組其他項目不合，沒有固定' : '這組已全部固定' };
}

// Hands go together with their action; say so when they are let go as well.
export function planRelease(ctxFor, rows, origins, draw, locks, options) {
  const read = at => Object.values(readSections(role => atLocks(ctxFor(role), at), draw, options)).flatMap(section => section.pinned);
  const next = releaseRows(ctxFor, rows, origins, locks), after = read(next);
  const lost = read(locks).filter(row => HANDS.includes(row.id) && !rows.some(other => other.id === row.id && other.role === row.role)
    && !after.some(other => other.id === row.id && other.role === row.role));
  return { locks: next, notice: lost.length ? names(lost) + '要搭配動作，已一起放開' : '' };
}
export const releaseRows = (ctxFor, rows, origins, locks) => rows.reduce((next, row) => release(atLocks(ctxFor(row.role), next), row, origins)(next), locks);

// The two pictures that stand for one group in the history strip.
const LOOK = ['specialOutfit', 'outfitPreset', 'dress', 'top', 'outerwear', 'hairstyle', 'facialFeatures', 'expression'];
export function groupFace(prompt, controls) {
  const draw = readDraw(prompt, controls);
  if (!draw) return { names: [] };
  const { locks, used } = draw, role = locks.subjectCount === '2' ? 'A' : '';
  // The editor's own entries carry the picture.
  const at = key => { const { item } = readChoice({ control: find(controls, key), value: locks[key] }); return item && used.has(item.id) ? item : undefined; };
  const subject = SUBJECTS.map(key => optionAt(controls, key, locks[key])).find(Boolean);
  const look = subject || LOOK.map(prefix => at(prefix + role + 'Id')).find(Boolean);
  const scene = optionAt(controls, 'fixedCompositionSetId', locks.fixedCompositionSetId) || at('locationId');
  return { look, scene, names: [look?.zh, scene?.zh || locks.importedWorldSceneLabel].filter(Boolean) };
}

export function drawHint(sections) {
  const count = name => Object.values(sections).reduce((sum, section) => sum + section[name].length, 0);
  const pinned = count('pinned'), refused = count('refused');
  if (refused) return (pinned ? '固定 ' + pinned + ' 項，' : '') + '不要 ' + refused + ' 項，隨機生成只抽其他的';
  return pinned ? '隨機生成會留下固定的 ' + pinned + ' 項，其餘重抽' : '還沒有固定任何項目，隨機生成會全部重抽';
}
