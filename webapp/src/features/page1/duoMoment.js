// The two-person workbench as plain data: read the settings that make one moment, change one thing, and move
// as little else as possible. Every action returns { locks, note } or { error }; nothing here draws a prompt.
import {
  DUO_CROPS, DUO_DRAWN_LIGHTS, DUO_FACE_PHOTOS, DUO_FIGURES, DUO_LEVEL_ANGLE, DUO_LOOKS, DUO_MATCHES, DUO_NEEDS, DUO_ORBITS, DUO_RAIN_LIGHTS,
  DUO_SCENE_USES, DUO_SHOTS, DUO_STORIES,
} from '../../data/duoMoments.js';
import { getSceneDependentOptions } from '../../lib/engine.js';
import { actions } from '../../lib/engine/duoActions.js';
import { cameraFields, ownsPerformance, personFields, readStudio, resolveStudio } from '../../lib/engine/duoStudio.js';
import {
  ROLES, any, controlOf, drawOutfits, holdsMatch, isOpen, matchOutfits, noneOf, openWorn, optionOf, otherRole, settleOutfit, shuffle, swapOutfits,
} from './duoOutfit.js';
import { SHARED_ACCESSORY_KEYS } from './page1Schema.js';

export { DUO_FACE_PHOTOS, DUO_LOOKS, DUO_MATCHES, DUO_ORBITS, DUO_SHOTS, DUO_STORIES, ROLES };

export const PAIR_LABELS = { story: '情境', personA: '人物 1', personB: '人物 2', outfitA: '人物 1 穿搭', outfitB: '人物 2 穿搭', match: '穿搭搭配', action: '雙人動作',
  look: '神情與視線', scene: '場景', light: '光線', shot: '拍法', framing: '景別', orbit: '拍攝方位', lens: '鏡頭', angle: '俯仰角度', layout: '雙人構圖', source: '誰在拍',
  moment: '抓拍時機', lead: '主動的人', position: '站位' };
export const PERSON_PARTS = { facialFeatures: '五官', hairstyle: '髮型', hairColor: '髮色', hairStylingState: '頭髮狀態', bodyType: '體態', skinDetails: '膚質' };
export const SHOT_KEYS = ['framing', 'orbit', 'lens', 'layout', 'source', 'moment'];
export const PAIR_PINS = ['personA', 'personB', 'outfitA', 'outfitB', 'action', 'look', 'scene', 'light', 'shot'];
const FIELDS = ['action', 'look', 'scene', 'light', ...SHOT_KEYS, 'lead', 'position'];
const LOCK_KEYS = { scene: 'locationId', light: 'lightingId', framing: 'framingId', orbit: 'orbitId', lens: 'lensId', angle: 'angleId' };
const STUDIO_KEYS = ['action', 'lead', 'position', 'variation', 'layout', 'source', 'moment'];
const LEGACY_KEYS = ['duoPoseId', 'duoPoseBaseId', 'duoExpressionId'];
const PERSON_KEYS = Object.keys(personFields);
const SHOT_LOCKS = ['framingId', 'orbitId', 'lensId'];
const shotSet = shot => Object.fromEntries(Object.entries(shot.set).map(([key, value]) => [key.replace(/Id$/, ''), value]));
const SHOTS = DUO_SHOTS.map(shot => ({ ...shot, set: shotSet(shot) }));
const ACTIONS = new Map(actions.map(action => [action.id, action]));
export const ACTION_GROUPS = [...new Set(actions.map(action => action.group))];

const real = (key, id) => { const item = optionOf(key, id); return !item || item.id === 'none' || item.zh === '全無' || item.id === 'random' ? undefined : item; };
const listed = key => controlOf(key).options.filter(option => real(key, option.id) && !option.meta?.uiHidden);
const studioOptions = key => [{ id: '', zh: '不指定' }, ...Object.entries(cameraFields[key][1]).map(([id, [zh]]) => ({ id, zh }))];
const LISTS = {};
const list = key => (LISTS[key] ||= key === 'action' ? actions : key === 'look' ? DUO_LOOKS
  : key === 'framing' ? Object.keys(DUO_CROPS).slice(0, 4).map(id => optionOf('framingId', id))
    : key === 'orbit' ? DUO_ORBITS.map(id => optionOf('orbitId', id))
      : LOCK_KEYS[key] ? listed(LOCK_KEYS[key]) : studioOptions(key));
export const pairOption = (key, id) => key === 'action' ? ACTIONS.get(id) : LOCK_KEYS[key] ? real(LOCK_KEYS[key], id) : list(key).find(option => option.id === id);

// Everything that can be picked by hand; draws use less.
export const pairList = key => key === 'framing' ? Object.keys(DUO_CROPS).map(id => optionOf('framingId', id)) : list(key);
export const lightChoices = locks => { const { scene } = readPair(locks); return scene ? lightsAt(scene).all : listed('lightingId'); };

// ---- what a place offers ----

const lightCache = new Map();
export function lightsAt(scene) {
  if (!lightCache.has(scene)) {
    const all = getSceneDependentOptions([], { subjectCount: '2', locationId: scene }).lightingOptions.filter(option => real('lightingId', option.id));
    const ids = new Set(all.map(option => option.id));
    const kind = ids.has(DUO_DRAWN_LIGHTS.studio[0]) ? 'studio' : ids.has(DUO_DRAWN_LIGHTS.out[0]) ? 'out' : 'in';
    lightCache.set(scene, { all, ids, kind, drawn: DUO_DRAWN_LIGHTS[kind].filter(id => ids.has(id)).map(id => optionOf('lightingId', id)) });
  }
  return lightCache.get(scene);
}
const usesOf = scene => DUO_SCENE_USES[scene] && [...DUO_SCENE_USES[scene].split(' '), ...(lightsAt(scene).kind === 'out' ? ['out'] : [])];
const uses = new Map();
const allows = (scene, need) => {
  if (!uses.has(scene)) uses.set(scene, usesOf(scene));
  return !uses.get(scene) || uses.get(scene).includes(need);
};

// ---- one moment, read from the settings ----

const byRole = (action, lead) => (action?.owns || []).map(key => key.replace(/[12]$/, n => (lead === 'B' ? ['B', 'A'] : ['A', 'B'])[n - 1]));
// The parts of a look that the action leaves to the look.
const seen = (fine, action, lead) => { const owned = byRole(ACTIONS.get(action), lead); return Object.fromEntries(PERSON_KEYS.filter(key => fine[key] && !owned.includes(key)).map(key => [key, fine[key]])); };
const same = (a, b, keys) => keys.every(key => (a[key] || '') === (b[key] || ''));
export const lookOf = s => DUO_LOOKS.find(look => same(seen(look.set, s.action, s.lead), seen(s.fine, s.action, s.lead), PERSON_KEYS));

export function readPair(locks) {
  const studio = readStudio(locks.duoStudio) || {}, s = { fine: {} };
  for (const key of STUDIO_KEYS) s[key] = studio[key] || '';
  s.lead ||= 'A';
  for (const key of PERSON_KEYS) if (studio[key]) s.fine[key] = studio[key];
  for (const [key, lock] of Object.entries(LOCK_KEYS)) s[key] = real(lock, locks[lock])?.id || '';
  if (isImported(locks)) s.scene = '';
  s.look = lookOf(s)?.id || '';
  return s;
}
export function writePair(locks, s) {
  const next = { ...locks }, before = readStudio(locks.duoStudio) || {};
  for (const [key, lock] of Object.entries(LOCK_KEYS)) if (s[key]) next[lock] = s[key];
  if (s.scene) Object.assign(next, { sceneAttributeId: '', importedWorldSceneMode: 'none', importedWorldSceneLabel: '', importedWorldSceneArchitectureText: '' });
  const rest = Object.fromEntries(Object.entries(before).filter(([key]) => !STUDIO_KEYS.includes(key) && !PERSON_KEYS.includes(key)));
  next.duoStudio = readStudio({ ...rest, ...Object.fromEntries(STUDIO_KEYS.map(key => [key, s[key]])), ...s.fine });
  if (s.action) for (const key of LEGACY_KEYS) next[key] = 'none';
  return next;
}

// ---- what does not go together, and what could be changed about it ----

const BEHIND = [3, 4, 5].map(at => DUO_ORBITS[at]), [FRONT, , , , BACK] = DUO_ORBITS;
// These actions already say how the two are seen.
const FRONT_ONLY = ['reverse', 'profile', 'parallel', 'silhouette', 'turn', 'sitback'];
const FACTS = Object.fromEntries(Object.entries(DUO_FIGURES).map(([id, figure]) => { const both = figure.left + figure.right; return [id, { ...figure,
  facing: />/.test(figure.left) && /</.test(figure.right), upright: !figure.props.length && !/sit|floor|cross|kneel|crouch/.test(both), busy: /walk|run|lie|prone|recl/.test(both),
  ground: figure.props.includes('stack') || figure.need === 'floor', watched: ACTIONS.get(id).owns.some(key => /gaze|head/.test(key)) }]; }));
const LAYOUT_FITS = { faces: (s, crop) => crop === 1, wide: (s, crop) => crop === 4, back: s => s.orbit === BACK, overhead: (s, crop, facts) => !facts || facts.ground };
const cropName = level => list('framing')[level - 1].zh.replace(/ \(.*\)$/, '');
const pausedCache = new Map();
function paused(s) {
  const { action, lead, source } = s, { handA, handB } = s.fine, key = [action, lead, source, handA, handB].join('|');
  if (!pausedCache.has(key)) pausedCache.set(key, resolveStudio(readStudio({ action, lead, source, handA, handB })).paused);
  return pausedCache.get(key);
}
export function pairProblems(s) {
  const action = ACTIONS.get(s.action), facts = FACTS[s.action], crop = DUO_CROPS[s.framing] || 0, out = [];
  const add = (why, ...keys) => out.push({ why, keys });
  if (facts) {
    if (facts.need && s.scene && !allows(s.scene, facts.need)) add(`「${action.zh}」需要${DUO_NEEDS[facts.need]}`, 'scene', 'action');
    if (crop && crop < facts.crop) add(`「${action.zh}」要拍到${cropName(facts.crop)}才看得出來`, 'framing', 'action');
    if (['umbrella', 'rain'].includes(s.action) && s.light && !DUO_RAIN_LIGHTS.includes(s.light)) add(`「${action.zh}」要搭配雨天`, 'light', 'action');
    if (FRONT_ONLY.includes(s.action) && s.orbit && s.orbit !== FRONT) add(`「${action.zh}」要從正面拍`, 'orbit', 'layout', 'action');
    if (['shoulder', 'side'].includes(s.layout) && !facts.facing) add(`「${pairOption('layout', s.layout).zh}」要兩人面對面`, 'layout', 'action');
    if (s.layout === 'back' && (!facts.upright || facts.watched)) add('背影構圖適合站著或走路的動作', 'layout', 'action');
    if (s.source === 'self' && facts.busy) add('這個動作不適合手持自拍', 'source', 'action');
  }
  if (s.light && s.scene && !lightsAt(s.scene).ids.has(s.light)) add(`這個光線不適合「${sceneName(s.scene)}」`, 'light', 'scene');
  if (s.orbit === BACK && s.layout !== 'back') add('從背後拍要搭配「背影同行」構圖', 'orbit', 'layout');
  if (BEHIND.includes(s.orbit)) {
    const eyes = seen(s.fine, s.action, s.lead);
    if (eyes.gazeA === 'camera' || eyes.gazeB === 'camera') add('從背後拍看不到她們看鏡頭', 'orbit', 'look');
    if (['self', 'mirror'].includes(s.source)) add('自拍不會從背後拍', 'source', 'orbit');
  }
  if (s.layout && LAYOUT_FITS[s.layout] && !LAYOUT_FITS[s.layout](s, crop, facts)) add(`「${pairOption('layout', s.layout).zh}」不適合目前的景別、方位或動作`,
    'layout', ...(s.layout === 'back' ? ['orbit'] : s.layout === 'overhead' ? ['action'] : ['framing']));
  if (['self', 'mirror'].includes(s.source) && crop === 4) add('手持自拍拍不到全身', 'source', 'framing', 'action');
  if (s.source === 'mirror' && s.scene && !allows(s.scene, 'mirror')) add('鏡面自拍需要有鏡子的場景', 'source', 'scene');
  if (s.action && s.source && paused(s).includes('拍攝來源')) add(`「${action.zh}」的手有別的事要做，不能同時自拍`, 'source', 'action');
  return out;
}
export const sceneName = id => pairOption('scene', id)?.zh.replace(/^(室內|戶外|其他)：/, '') || '';

// ---- the smallest change that fits ----

const COST = { source: 1, layout: 1, orbit: 2, framing: 3, light: 3, look: 4, scene: 9, action: 12 };
const set = (s, key, value) => key === 'look' ? { ...s, look: value, fine: { ...DUO_LOOKS.find(look => look.id === value).set } } : { ...s, [key]: value };
const setAll = (s, force) => Object.entries(force).reduce((next, [key, value]) => set(next, key, value), s);
const changedBetween = (before, after, force = {}) => FIELDS.filter(key => !(key in force) && before[key] !== after[key]);
// Lights are only ever replaced by ones that suit the place.
const candidates = (key, s) => key === 'light' ? (s.scene ? lightsAt(s.scene).drawn : []) : list(key);

function repair(state, force, pins, free, noise, random) {
  let s = setAll(state, force);
  const held = key => key in force || pins.includes(key) || Boolean(free) && !free.includes(key);
  for (let step = 0; step < 14; step++) {
    const now = pairProblems(s);
    if (!now.length) return s;
    let best = null;
    for (const key of new Set(now.flatMap(problem => problem.keys))) {
      if (held(key)) continue;
      for (const option of shuffle(candidates(key, s), random)) {
        if (option.id === s[key]) continue;
        const next = set(s, key, option.id);
        let score = COST[key] + random() * noise * 3 + (['layout', 'source'].includes(key) && option.id ? .5 : 0);
        if (key === 'framing') score += Math.abs(DUO_CROPS[option.id] - DUO_CROPS[s.framing]) * .2;
        if (key === 'action' && option.group !== ACTIONS.get(s.action)?.group) score += .5;
        if (best && score >= best.score) continue;
        for (const problem of pairProblems(next)) score += 20 + (now.some(old => old.why === problem.why) ? 45 : 0) + (problem.keys.every(held) ? 200 : 0);
        if (!best || score < best.score) best = { score, next };
      }
    }
    if (!best || best.score >= 200) return null;
    s = best.next;
  }
  return null;
}

// Apply `force` and keep `pins`. Null when nothing can give way.
export function solvePair(state, { force = {}, pins = [], free, random = Math.random } = {}) {
  const answer = s => s && { s, changed: changedBetween(state, s, force) };
  for (let round = 0; round < 12; round++) {
    const found = repair(state, force, pins, free, round, random);
    if (found) return answer(found);
  }
  // Still stuck: start again from another action or place.
  const open = ['action', 'scene'].filter(key => !(key in force) && !pins.includes(key) && (!free || free.includes(key)) && state[key]);
  for (let round = 0; open.length && round < 20; round++) {
    const found = repair(open.reduce((s, key) => set(s, key, any(list(key), random).id), state), force, pins, free, round % 4, random);
    if (found) return answer(found);
  }
  return null;
}

export const shotOf = s => SHOTS.find(shot => SHOT_KEYS.every(key => shot.set[key] === s[key]));

// Draw `keys` and fit them together; what was not asked for moves only when it must.
export function rollPair(state, keys, { pins = [], ban = [], random = Math.random } = {}) {
  const mine = keys.filter(key => !pins.includes(key));
  let backup = null;
  for (let round = 0; round < 40; round++) {
    let s = state;
    if (mine.includes('action')) {
      const group = any(ACTION_GROUPS, random), pool = actions.filter(action => action.group === group && action.id !== state.action && !ban.includes(action.id));
      if (pool.length) s = set(s, 'action', any(pool, random).id);
    }
    if (mine.includes('scene')) {
      // The action comes first and the place suits it; two separate draws would hardly ever meet at a stove or a bench.
      const need = FACTS[s.action]?.need, scenes = list('scene').filter(option => option.id !== state.scene && (!need || allows(option.id, need)));
      if (scenes.length) s = set(s, 'scene', any(scenes, random).id);
    }
    if (mine.includes('look')) s = set(s, 'look', any(DUO_LOOKS.filter(look => look.id !== state.look), random).id);
    if (mine.includes('light') && s.scene) s = set(s, 'light', any(lightsAt(s.scene).drawn, random).id);
    if (mine.includes('framing')) {
      const shot = any(SHOTS.filter(item => item !== shotOf(state)), random);
      for (const key of SHOT_KEYS) if (mine.includes(key)) s = set(s, key, shot.set[key]);
    }
    const lead = round < 28 ? ['action', 'scene'].filter(key => mine.includes(key)) : [];
    const narrow = round < 20 ? [...mine, ...(mine.includes('scene') ? ['light'] : [])] : undefined;
    const found = repair(s, Object.fromEntries(lead.map(key => [key, s[key]])), pins, narrow, round % 4, random);
    if (!found || ban.includes(found.action)) continue;
    const result = { s: found, changed: changedBetween(state, found) };
    const stale = mine.includes('action') && found.action === state.action || mine.includes('scene') && found.scene === state.scene
      || mine.includes('framing') && !result.changed.some(key => SHOT_KEYS.includes(key));
    if (!stale) return result;
    backup ||= result;
  }
  return backup;
}

// ---- pins, three moments and the settings around them (locks.duoMoment) ----

export const momentOf = locks => locks.duoMoment || {};
const withMoment = (locks, patch) => {
  const next = Object.fromEntries(Object.entries({ ...momentOf(locks), ...patch }).filter(([, value]) => value !== undefined));
  return { ...locks, duoMoment: next };
};
export const pairPins = locks => momentOf(locks).pins || [];
export const isPairPinned = (locks, key) => pairPins(locks).includes(key);
export const togglePairPin = (locks, key) => withMoment(locks, { pins: isPairPinned(locks, key) ? pairPins(locks).filter(pin => pin !== key) : [...pairPins(locks), key] });
export const releasePairPins = locks => withMoment(locks, { pins: [] });
const pinnedFields = locks => pairPins(locks).flatMap(pin => pin === 'shot' ? SHOT_KEYS : [pin]);
export const matchOf = locks => holdsMatch(locks, momentOf(locks).match) ? momentOf(locks).match : 'own';

const MOMENT_KEYS = ['action', 'look'], SHARED = FIELDS.filter(key => !MOMENT_KEYS.includes(key));
const takeOf = s => ({ action: s.action, fine: s.fine });
export const pairBurst = locks => { const takes = momentOf(locks).burst; return takes?.some(take => take.action === readStudio(locks.duoStudio)?.action) ? takes : null; };
export const pairBurstIndex = locks => Math.max(0, pairBurst(locks)?.findIndex(take => take.action === readPair(locks).action) ?? 0);
const showTake = (s, take) => { const next = { ...s, ...take }; return { ...next, look: lookOf(next)?.id || '' }; };
export const pairMoments = locks => (pairBurst(locks) || []).map(take => writePair(locks, showTake(readPair(locks), take)));
export const showPairMoment = (locks, index) => pairMoments(locks)[index] || locks;
export const endPairBurst = locks => withMoment(locks, { burst: undefined });

// Fit the other two around the one on screen; each needs an action of its own.
function spread(s, takes, index, random) {
  const next = [], used = [s.action], group = ACTIONS.get(s.action)?.group;
  next[index] = takeOf(s);
  for (const at of [0, 1, 2]) {
    if (at === index) continue;
    const base = showTake(s, takes[at]);
    let found = !used.includes(base.action) && solvePair(base, { force: { action: base.action }, pins: SHARED, random });
    if (!found) for (const action of shuffle(actions, random).sort((a, b) => (b.group === group) - (a.group === group))) {
      if (used.includes(action.id)) continue;
      found = repair(base, { action: action.id }, SHARED, undefined, 0, random);
      if (found) { found = { s: found }; break; }
    }
    if (!found) return null;
    used.push(found.s.action);
    next[at] = takeOf(found.s);
  }
  return next;
}

const valueOf = (key, s) => key === 'shot' ? shotOf(s)?.zh : key === 'scene' ? sceneName(s.scene) : key === 'lead' ? PAIR_LABELS['person' + s.lead]
  : key === 'position' ? '' : pairOption(key, s[key])?.zh || '不指定';
export function changeNames(keys, s) {
  const ready = shotOf(s) && keys.some(key => SHOT_KEYS.includes(key));
  const names = [...new Set(keys.map(key => ready && SHOT_KEYS.includes(key) ? 'shot' : key))];
  return names.map(key => `${PAIR_LABELS[key]}「${valueOf(key, s)}」`).join('、');
}

function finish(locks, s, note, random) {
  const moved = writePair(locks, s), takes = pairBurst(locks);
  if (!takes) return { locks: moved, note };
  const index = pairBurstIndex(locks), before = readPair(locks);
  if (same(before, s, SHARED) && !takes.some((take, at) => at !== index && take.action === s.action)) {
    return { locks: withMoment(moved, { burst: takes.map((take, at) => at === index ? takeOf(s) : take) }), note };
  }
  const burst = s.action && spread(s, takes, index, random);
  return burst ? { locks: withMoment(moved, { burst }), note }
    : { locks: endPairBurst(moved), note: [note, '這個組合湊不出三個不同的動作，已改回一張'].filter(Boolean).join('。') };
}

export function startPairBurst(locks, random = Math.random) {
  const s = readPair(locks), take = takeOf(s), burst = s.action && spread(s, [take, take, take], 0, random);
  return burst ? { locks: withMoment(locks, { burst }), note: '' } : { error: s.action ? '這個場景和拍法湊不出三個不同的動作，換個拍法再試' : '先選一個雙人動作，才能連拍' };
}

// ---- picking ----

// What choosing `force` would do, for the note on each card. Null when a pin stands in the way.
export function planPair(locks, force, random = Math.random) {
  const s = readPair(locks), index = pairBurst(locks) ? pairBurstIndex(locks) : 0;
  const alone = index > 0 && Object.keys(force).every(key => MOMENT_KEYS.includes(key));
  const pins = pinnedFields(locks).filter(key => !(key in force));
  if (!pairProblems(setAll(s, force)).length) return { s: setAll(s, force), changed: [] };
  // What she does in the second or third moment leaves the shared place and shot alone.
  return solvePair(s, { force, pins: alone ? [...new Set([...pins.filter(key => !MOMENT_KEYS.includes(key)), ...SHARED])] : pins, random });
}
export function pickPair(locks, force, name, { plan, random = Math.random } = {}) {
  const takes = pairBurst(locks), index = takes ? pairBurstIndex(locks) : 0;
  if (force.action && takes?.some((take, at) => at !== index && take.action === force.action)) return { error: '另一張已經是這個動作' };
  const found = plan || planPair(locks, force, random);
  if (!found) return { error: '和固定的項目不能一起用，先放開圖釘' };
  return finish(locks, found.s, found.changed.length ? `「${name}」不能搭配原本的設定，一起換了${changeNames(found.changed, found.s)}` : '', random);
}
export const shotForce = shot => SHOTS.find(item => item.id === shot).set;

// One look, one hand or one gaze of one person.
export function setFine(locks, key, value, random = Math.random) {
  const before = readPair(locks), fine = { ...before.fine };
  if (value) fine[key] = value; else delete fine[key];
  const s = { ...before, fine };
  s.look = lookOf(s)?.id || '';
  const known = pairProblems(before).map(problem => problem.why), bad = pairProblems(s).find(problem => !known.includes(problem.why));
  return bad ? { error: bad.why } : finish(locks, s, '', random);
}
export const isOwned = (s, key) => byRole(ACTIONS.get(s.action), s.lead).includes(key);
export const pairPosition = (locks, position) => finish(locks, { ...readPair(locks), position }, '', Math.random);
export const isMirrored = s => !ACTIONS.get(s.action)?.fixed && (s.position === 'right' ? 'B' : 'A') !== s.lead;
export const flipSides = locks => pairPosition(locks, readPair(locks).position === 'right' ? 'left' : 'right');

// An older whole-scene description. It replaces the shared action, and is never drawn.
export const LEGACY_SOURCES = LEGACY_KEYS.map((key, at) => ({ key, label: ['整體情境', '姿態基底', '互動神情'][at] }));
export const legacyOptions = key => listed(key);
export function pickLegacy(locks, key, id) {
  const s = readPair(locks), next = endPairBurst(writePair(locks, { ...s, action: '', fine: {} }));
  for (const other of LEGACY_KEYS) if (isOpen(next[other])) next[other] = noneOf(other);
  next[key] = next[key] === id ? noneOf(key) : id;
  return { locks: next, note: '' };
}
export const legacyNames = locks => ownsPerformance(readStudio(locks.duoStudio)) ? [] : LEGACY_KEYS.map(key => real(key, locks[key])?.zh).filter(Boolean);

// ---- stories ----

const storyState = (s, story) => ({ ...setAll({ ...s, lead: 'A', position: '', variation: '' }, { action: story.action, look: story.look, scene: story.scene, light: story.light }), ...shotForce(story.shot) });
export const storyOf = locks => { const s = readPair(locks); return DUO_STORIES.find(story => same(storyState(s, story), s, ['action', 'look', 'scene', 'light', ...SHOT_KEYS]) && (story.match === 'own' || matchOf(locks) === story.match)); };
export const storyPreview = (s, story) => storyState(s, story);
export function pickStory(locks, id, random = Math.random) {
  const story = DUO_STORIES.find(item => item.id === id), before = readPair(locks), s = storyState(before, story);
  const stuck = pairPins(locks).filter(pin => (pin === 'shot' ? SHOT_KEYS : [pin]).some(key => FIELDS.includes(key) && s[key] !== before[key]));
  if (stuck.length) return { error: `先放開${stuck.map(pin => PAIR_LABELS[pin]).join('、')}的圖釘` };
  return pickMatch(endPairBurst(writePair(locks, s)), story.match, random);
}

// ---- the two people ----

export const partKey = (part, role) => part + role + 'Id';
export const partOptions = part => listed(partKey(part, 'A'));
const DISTINCT = ['facialFeatures', 'bodyType', 'hairstyle', 'hairColor'];
export function rollPeople(locks, pins = [], random = Math.random, only = () => true) {
  const next = { ...locks };
  for (const role of ROLES) {
    if (pins.includes('person' + role)) continue;
    for (const part of Object.keys(PERSON_PARTS)) {
      const key = partKey(part, role);
      if (!only(key)) continue;
      const other = next[partKey(part, otherRole(role))];
      const pool = partOptions(part).filter(option => !DISTINCT.includes(part) || option.id !== other && option.id !== locks[key]);
      next[key] = any(pool, random).id;
    }
  }
  return next;
}
export function swapPeople(locks) {
  const next = { ...locks };
  for (const part of Object.keys(PERSON_PARTS)) for (const role of ROLES) next[partKey(part, role)] = locks[partKey(part, otherRole(role))];
  return { locks: next, note: '' };
}
export const swapClothes = locks => ({ locks: swapOutfits(locks), note: '' });
export const pickMatch = (locks, match, random = Math.random) => ({ locks: withMoment(matchOutfits(locks, match, pairPins(locks), random), { match }), note: '' });

// ---- drawing ----

export const PAIR_ROLLS = [['action', '換動作', ['action', 'look']], ['people', '換兩個人', []], ['scene', '換場景', ['scene', 'light']], ['shot', '換拍法', SHOT_KEYS],
  ['all', '全部重抽', ['action', 'look', 'scene', 'light', ...SHOT_KEYS]]].map(([id, label, keys]) => ({ id, label, keys }));
const PEOPLE_PINS = PAIR_PINS.slice(0, 4);
export const canRollPair = (locks, id) => {
  const pins = pairPins(locks), free = pin => !pins.includes(pin);
  return id === 'people' ? PEOPLE_PINS.some(free) : id === 'all' ? PAIR_PINS.some(free) : free(id);
};
const newPeople = (locks, random) => drawOutfits(rollPeople(locks, pairPins(locks), random), matchOf(locks), pairPins(locks), random);

export function drawPair(locks, id, random = Math.random) {
  if (id === 'people') return { locks: newPeople(locks, random), note: '' };
  const { keys, label } = PAIR_ROLLS.find(roll => roll.id === id), before = readPair(locks), pins = pinnedFields(locks), takes = pairBurst(locks);
  if (id === 'action' && takes) {
    const index = pairBurstIndex(locks), ban = takes.map(take => take.action);
    const found = rollPair(before, keys, { pins: [...new Set([...pins.filter(key => key !== 'action'), ...SHARED])], ban, random });
    return found ? finish(locks, found.s, '', random) : { error: `這個場景和拍法沒有其他動作可以換了（第 ${index + 1} 張）` };
  }
  const found = rollPair(before, keys, { pins, random });
  if (!found) return { error: '固定的項目太多，抽不出組合' };
  const base = id === 'all' ? newPeople(locks, random) : locks, also = found.changed.filter(key => !keys.includes(key));
  return finish(base, found.s, also.length ? `${label}時，一起換了${changeNames(also, found.s)}` : '', random);
}

// ---- entering, leaving and older data ----

// Settings the two-person screen shares with a single portrait. What it fills in is opened again on the way out.
const LEVEL = { angleId: DUO_LEVEL_ANGLE };
const QUIET = ['styleId', 'cameraSystemId', 'filmId', 'apertureId', 'shutterId', 'opticalEffectId', 'lightDirectionId'];
const PAIR_LOCKS = ['locationId', 'lightingId', ...SHOT_LOCKS, 'angleId'];

// Two people always have concrete settings, so the picture on screen is exactly what the prompt says.
export function settlePair(locks, { fresh = false, random = Math.random } = {}) {
  const entering = !locks.duoMoment || Boolean(momentOf(locks).away), kept = momentOf(locks).away || {};
  const imported = isImported(locks), filled = {};
  let next = { ...locks };
  const fill = (key, value) => { filled[key] = locks[key] ?? ''; next[key] = value; };
  for (const key of PAIR_LOCKS) if (isOpen(locks[key]) && !(imported && key === 'locationId')) fill(key, kept[key] || LEVEL[key] || '');
  if (entering) {
    for (const key of QUIET) if (isOpen(locks[key])) fill(key, kept[key] || noneOf(key));
    // Accessories of a single portrait would be worn by both without showing on this screen.
    for (const key of SHARED_ACCESSORY_KEYS) if (locks[key] !== noneOf(key) && (fresh || isOpen(locks[key]))) fill(key, noneOf(key));
  }
  next = rollPeople(next, [], random, key => isOpen(locks[key]));
  for (const role of ROLES) next = settleOutfit(next, role, random);
  const studio = readStudio(next.duoStudio), told = LEGACY_KEYS.some(key => real(key, next[key]));
  const act = !ownsPerformance(studio) && !told && LEGACY_KEYS.some(key => isOpen(next[key]));
  for (const key of LEGACY_KEYS) if (isOpen(next[key])) next[key] = noneOf(key);
  const empty = PAIR_LOCKS.filter(key => isOpen(next[key]) && !(imported && key === 'locationId'));
  if (act || empty.length) {
    const names = Object.fromEntries(Object.entries(LOCK_KEYS).map(([key, lock]) => [lock, key])), s = readPair(next);
    const keys = [...(act ? ['action', 'look', ...['layout', 'source', 'moment'].filter(key => !s[key])] : []), ...empty.map(key => names[key])];
    const pins = FIELDS.filter(key => !keys.includes(key));
    let start = s;
    if (keys.includes('scene')) start = set(start, 'scene', any(list('scene'), random).id);
    if (keys.includes('light')) start = set(start, 'light', start.scene ? any(lightsAt(start.scene).drawn, random).id : any(listed('lightingId'), random).id);
    if (keys.includes('action')) start = set(set(start, 'action', any(actions, random).id), 'look', any(DUO_LOOKS, random).id);
    const shot = any(SHOTS, random).set;
    for (const key of SHOT_KEYS) if (keys.includes(key)) start = set(start, key, shot[key]);
    // Older choices may not go together at all; they stay as they are and the screen says so.
    next = writePair(next, (rollPair(start, keys, { pins, random }) || solvePair(start, { pins, random }) || { s: start }).s);
  }
  return withMoment(next, { away: undefined, ...(entering ? { filled } : {}) });
}
const isImported = locks => Boolean(locks.importedWorldSceneMode) && locks.importedWorldSceneMode !== 'none';
export const needsSettling = locks => !locks.duoMoment || Boolean(momentOf(locks).away)
  || PAIR_LOCKS.some(key => isOpen(locks[key]) && !(key === 'locationId' && isImported(locks)))
  || [...ROLES.flatMap(role => Object.keys(PERSON_PARTS).map(part => partKey(part, role))), ...LEGACY_KEYS].some(key => isOpen(locks[key]))
  || ROLES.some(role => openWorn(locks, role).length);

// Back to one person: what was open before opens again, and the pair finds its place and shot on return.
export function leavePair(locks) {
  const { filled = {} } = momentOf(locks);
  return withMoment({ ...locks, ...filled }, { filled: undefined, away: Object.fromEntries(Object.keys(filled).filter(key => !SHARED_ACCESSORY_KEYS.includes(key)).map(key => [key, locks[key]])) });
}
const isPair = locks => locks?.subjectCount === '2' && locks.captureMode !== 'observation';
export function followPair(previous, next, { restoring = false, random = Math.random } = {}) {
  if (isPair(next)) return needsSettling(next) ? settlePair(next, { fresh: !restoring && !isPair(previous), random }) : next;
  return !restoring && isPair(previous) && momentOf(next).filled ? leavePair(next) : next;
}
