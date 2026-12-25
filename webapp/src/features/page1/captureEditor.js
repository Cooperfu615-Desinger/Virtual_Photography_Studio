// One observation-capture moment as plain data: change one thing, disturb as little else as possible.
// Everything here returns a new profile; nothing touches the wardrobe, the person or the stored locks.
import { CAPTURE_CROWDS, CAPTURE_SCENE_PICTURES, CAPTURE_SHOTS } from '../../data/observationCaptureMoments.js';
import {
  CAPTURE_FRAMING_OPTIONS, CAPTURE_GROUPS, CAPTURE_MOMENT_KEYS, captureConflict, isCaptureActionSeated, normalizeCaptureProfile,
} from '../../lib/observationCaptureMode.js';

export { CAPTURE_CROWDS, CAPTURE_SHOTS };
export const CAPTURE_KEYS = CAPTURE_GROUPS.map(group => group.key);
export const CAPTURE_SHOT_KEYS = ['position', 'foreground', 'lens', 'texture'];
export const CAPTURE_LABELS = {
  person: '人物', scene: '場景', lighting: '光線與天氣', crowd: '人潮', action: '動作', discovery: '察覺鏡頭',
  shot: '拍法', position: '觀察位置', foreground: '前景遮擋', lens: '鏡頭', texture: '成像質感',
};
const SHARED_KEYS = CAPTURE_KEYS.filter(key => !CAPTURE_MOMENT_KEYS.includes(key));
// Copies, because foreground and texture share one "none" and the pair cache below tells entries apart by identity.
const OPTIONS = Object.fromEntries(CAPTURE_GROUPS.map(group => [group.key, group.options.map(option => ({ ...option }))]));
const BY_ID = Object.fromEntries(CAPTURE_KEYS.map(key => [key, new Map(OPTIONS[key].map(option => [option.id, option]))]));
export const captureOption = (key, id) => (key === 'crowd' ? CAPTURE_CROWDS.find(option => option.id === id) : BY_ID[key].get(id));
export const isCaptureSeated = selected => isCaptureActionSeated(captureOption('action', selected.action));

// The picture of a scene in the shared atlas; older scenes borrow a similar place.
export const captureScenePicture = id => ({ ...captureOption('scene', id), ...CAPTURE_SCENE_PICTURES[id] });

// The crop that will really be used, whether it is set here or in section E.
export function captureFramingId(profile, inherited = '') {
  if (profile.framing) return profile.framing;
  return CAPTURE_FRAMING_OPTIONS.find(option => option.id && {
    full: /全身鏡頭/, cowboy: /牛仔/, waist: /中景鏡頭/, chest: /胸上/ }[option.id].test(inherited))?.id || '';
}

// Limits between the eight entries and the settings around them.
export function captureFrameConflict(selected, { framing = '', crowd = '' } = {}) {
  if (selected.position === 'across-the-table' && framing === 'full') return '同桌對面拍不到全身';
  if (selected.foreground === 'passing-silhouette' && crowd === 'empty') return '選了空無一人，前方不會有路人經過';
  return '';
}

const COST = { scene: 9, action: 4, lighting: 2, position: 2, foreground: 1, lens: 1, texture: 1, discovery: 1 };
const ORDER = ['scene', 'action', 'position', 'lighting', 'foreground', 'lens', 'texture', 'discovery'];
const ANYWHERE = ['walking-through', 'turning-back', 'checking-phone', 'adjusting-hair', 'holding-drink', 'waiting-in-place', 'adjusting-clothing'];
// A draw prefers actions that belong to the place over ones that fit anywhere.
const SCENE_ACTION_WEIGHT = 3;
const SEARCH_LIMIT = 30000;

// Nearly every limit is between two entries. Asking each pair once keeps a full gallery quick on phones.
const pairs = new Map();
function pairFits(key, option, otherKey, other) {
  let known = pairs.get(option);
  if (!known) pairs.set(option, known = new Map());
  if (!known.has(other)) known.set(other, !captureConflict({ [key]: option, [otherKey]: other }));
  return known.get(other);
}
function fits(chosen, key, option) {
  for (const other in chosen) if (other !== key && !pairFits(key, option, other, chosen[other])) return false;
  // Only the reflection rule needs three entries at once.
  return !(CAPTURE_SHOT_KEYS.includes(key) && captureConflict({ position: chosen.position, foreground: chosen.foreground, texture: chosen.texture, [key]: option }));
}

// Apply `force`, keep `pins`, redraw `roll`, and let the rest move only when it has to.
export function solveCapture(selected, { force = {}, pins = [], roll = [], ban = [], extra = {}, random = Math.random } = {}) {
  const hard = { ...Object.fromEntries(pins.map(key => [key, selected[key]])), ...force };
  const items = values => Object.fromEntries(Object.entries(values).map(([key, id]) => [key, BY_ID[key].get(id)]));
  const hardItems = items(hard);
  if (Object.values(hardItems).includes(undefined) || captureConflict(hardItems) || captureFrameConflict(hard, extra)) return null;
  // What is already decided takes part in every check, so impossible branches end at once.
  const order = ORDER.filter(key => !hard[key]);
  const lists = order.map(key => {
    const weight = option => (key === 'action' && !ANYWHERE.includes(option.id) ? SCENE_ACTION_WEIGHT : 1);
    const shuffled = OPTIONS[key].filter(option => (key !== 'action' || !ban.includes(option.id)) && fits(hardItems, key, option))
      .map(option => [option, random() ** (1 / weight(option))]).sort((a, b) => b[1] - a[1]).map(([option]) => option);
    // A redraw takes the present choice only when nothing else is left.
    if (roll.includes(key)) return shuffled.map((option, index) => [option, (option.id === selected[key] ? 99 : 0) + index * .02]).sort((a, b) => a[1] - b[1]);
    const same = shuffled.filter(option => option.id === selected[key]).map(option => [option, 0]);
    return [...same, ...shuffled.filter(option => option.id !== selected[key]).map(option => [option, COST[key]])];
  });
  if (lists.some(list => !list.length)) return null;
  // The least the remaining entries can still add.
  const rest = lists.map((list, index) => lists.slice(index).reduce((sum, [[, price]]) => sum + price, 0)).concat(0);
  // Lists are already shuffled, so without a redraw equally cheap answers need no further comparing.
  const slack = roll.length ? 0 : .5;
  const chosen = { ...hardItems }, ids = { ...hard };
  let best = null, bestCost = Infinity, steps = 0;
  (function walk(index, cost) {
    if (cost >= bestCost || steps++ > SEARCH_LIMIT) return;
    if (index === order.length) { best = { ...ids }; bestCost = cost; return; }
    const key = order[index];
    for (const [option, price] of lists[index]) {
      if (cost + price + rest[index + 1] >= bestCost - slack) break;
      if (!fits(chosen, key, option)) continue;
      chosen[key] = option; ids[key] = option.id;
      if (!captureFrameConflict(ids, extra)) walk(index + 1, cost + price);
      delete chosen[key]; delete ids[key];
    }
  })(0, 0);
  return best && {
    selected: Object.fromEntries(CAPTURE_KEYS.map(key => [key, best[key]])),
    changed: CAPTURE_KEYS.filter(key => !(key in force) && best[key] !== selected[key]),
  };
}

const isMoment = (profile, moment) => CAPTURE_MOMENT_KEYS.every(key => moment[key] === profile.selected[key]);
export const captureMomentIndex = profile => (profile.burst ? profile.burst.findIndex(moment => isMoment(profile, moment)) : 0);
// Each of the three as its own complete profile.
export const captureMoments = profile => (profile.burst || []).map(moment => ({ ...profile, selected: { ...profile.selected, ...moment } }));
export const showCaptureMoment = (profile, index) => ({ ...profile, selected: { ...profile.selected, ...profile.burst[index] } });
export const endCaptureBurst = profile => normalizeCaptureProfile({ ...profile, burst: undefined });

const pinned = profile => CAPTURE_KEYS.filter(key => profile.fixed[key]);
// Action and discovery pins protect the first of three moments; the other two exist to differ.
const pinsFor = (profile, index) => pinned(profile).filter(key => !index || !CAPTURE_MOMENT_KEYS.includes(key));
const same = (a, b, keys) => keys.every(key => a[key] === b[key]);

const BURST_SHOT_TRIES = 12;
// Fit the other two moments around the one on screen. Null when three different actions are impossible.
function spread(profile, moments, index, extra, random) {
  const used = [profile.selected.action], next = [];
  next[index] = Object.fromEntries(CAPTURE_MOMENT_KEYS.map(key => [key, profile.selected[key]]));
  for (const other of [0, 1, 2]) {
    if (other === index) continue;
    const found = solveCapture({ ...profile.selected, ...moments[other] }, {
      pins: [...SHARED_KEYS, ...pinsFor(profile, other).filter(key => CAPTURE_MOMENT_KEYS.includes(key))], ban: used, extra, random });
    if (!found || used.includes(found.selected.action)) return null;
    used.push(found.selected.action);
    next[other] = { action: found.selected.action, discovery: found.selected.discovery };
  }
  return next;
}

const names = (keys, selected) => keys.map(key => `${CAPTURE_LABELS[key]}「${captureOption(key, selected[key]).zh}」`).join('、');

export function startCaptureBurst(profile, { extra = {}, random = Math.random } = {}) {
  const single = { ...profile, burst: undefined };
  const now = { action: profile.selected.action, discovery: profile.selected.discovery };
  const around = shot => spread(shot, [now, now, now], 0, extra, random);
  const burst = around(single);
  if (burst) return { profile: { ...profile, burst }, note: '' };
  // A few ways of shooting suit only one or two actions. Keep the place and the moment, and change the shot.
  for (let attempt = 0; attempt < BURST_SHOT_TRIES; attempt++) {
    const { profile: moved } = rollCapture(single, 'shot', { extra, random });
    if (!moved) break;
    if (!same(moved.selected, profile.selected, ['scene', ...CAPTURE_MOMENT_KEYS])) continue;
    const next = around(moved);
    if (next) {
      const changed = CAPTURE_KEYS.filter(key => moved.selected[key] !== profile.selected[key]);
      return { profile: { ...moved, burst: next }, note: `原本的拍法湊不出三個動作，一起換了${names(changed, moved.selected)}` };
    }
  }
  return { error: '這個場景和固定的項目湊不出三個不同的動作，換個場景或放開圖釘再試' };
}

function finish(profile, selected, note, { extra, random }) {
  if (!profile.burst) return { profile: { ...profile, selected }, note };
  const index = captureMomentIndex(profile), moved = { ...profile, selected };
  const moment = { action: selected.action, discovery: selected.discovery };
  if (same(selected, profile.selected, SHARED_KEYS) && !profile.burst.some((other, at) => at !== index && other.action === moment.action)) {
    return { profile: { ...moved, burst: profile.burst.map((old, at) => (at === index ? moment : old)) }, note };
  }
  const burst = spread(moved, profile.burst, index, extra, random);
  return burst ? { profile: { ...moved, burst }, note }
    : { profile: endCaptureBurst(moved), note: [note, '這個組合湊不出三個不同的動作，已改回一張'].filter(Boolean).join('。') };
}

// What choosing `force` would do, for the note on each card. Null when a pin stands in the way.
export function planCapture(profile, force, extra = {}, random = Math.random) {
  if (same(profile.selected, { ...profile.selected, ...force }, Object.keys(force))) return { selected: profile.selected, changed: [] };
  const index = captureMomentIndex(profile);
  const alone = index > 0 && Object.keys(force).every(key => CAPTURE_MOMENT_KEYS.includes(key));
  // Changing what she does in the second or third moment first tries to leave the shared place and shot alone.
  const pins = pinsFor(profile, index).filter(key => !(key in force));
  return alone && solveCapture(profile.selected, { force, pins: [...new Set([...pins, ...SHARED_KEYS])], extra, random })
    || solveCapture(profile.selected, { force, pins, extra, random });
}

export function pickCapture(profile, force, name, { extra = {}, random = Math.random } = {}) {
  const taken = force.action && profile.burst?.findIndex((moment, index) => index !== captureMomentIndex(profile) && moment.action === force.action);
  if (taken >= 0) return { error: `第 ${taken + 1} 張已經是這個動作` };
  const plan = planCapture(profile, force, extra, random);
  if (!plan) return { error: '和固定的項目不能一起用，先放開圖釘' };
  const note = plan.changed.length ? `「${name}」不能搭配原本的設定，一起換了${names(plan.changed, plan.selected)}` : '';
  return finish(profile, plan.selected, note, { extra, random });
}

export const captureShot = selected => CAPTURE_SHOTS.find(shot => same(shot.set, selected, CAPTURE_SHOT_KEYS));

export const CAPTURE_ROLLS = [
  { id: 'scene', label: '換場景', name: '場景', keys: ['scene'] },
  { id: 'action', label: '換動作', name: '動作', keys: ['action'] },
  { id: 'shot', label: '換拍法', name: '拍法', keys: CAPTURE_SHOT_KEYS },
  { id: 'all', label: '全部重抽', name: '全部', keys: CAPTURE_KEYS },
];
export const canRollCapture = (profile, { keys }) => keys.some(key => !pinsFor(profile, captureMomentIndex(profile)).includes(key));
// How often 換拍法 takes one of the ready-made shots instead of a free mix.
const READY_SHOT_CHANCE = .75;

export function rollCapture(profile, kind, { extra = {}, random = Math.random } = {}) {
  const { keys, name } = CAPTURE_ROLLS.find(roll => roll.id === kind);
  const index = captureMomentIndex(profile), pins = pinsFor(profile, index), free = keys.filter(key => !pins.includes(key));
  if (!free.length) return { error: '都固定了，沒有可以換的' };
  if (kind === 'action') {
    const ban = profile.burst ? profile.burst.filter((moment, at) => at !== index).map(moment => moment.action) : [];
    const shared = profile.burst ? SHARED_KEYS : [];
    const found = solveCapture(profile.selected, { pins: [...new Set([...pins, ...shared])], roll: ['action'], ban, extra, random });
    if (!found || found.selected.action === profile.selected.action) return { error: '這個場景和拍法沒有其他動作可以換了' };
    const also = found.changed.filter(key => key !== 'action');
    return finish(profile, found.selected, also.length ? `換動作時，一起換了${names(also, found.selected)}` : '', { extra, random });
  }
  let found = null;
  if (kind === 'shot' && random() < READY_SHOT_CHANCE) {
    const ready = CAPTURE_SHOTS.filter(shot => shot.id !== captureShot(profile.selected)?.id
      && CAPTURE_SHOT_KEYS.every(key => !pins.includes(key) || shot.set[key] === profile.selected[key]))
      .map(shot => [shot, random()]).sort((a, b) => a[1] - b[1]);
    for (const [shot] of ready) {
      const plan = solveCapture(profile.selected, { force: shot.set, pins: pins.filter(key => !(key in shot.set)), extra, random });
      if (plan && !plan.changed.length) { found = plan; break; }
    }
  }
  found ||= solveCapture(profile.selected, { pins, roll: free, extra, random });
  if (!found) return { error: '固定的項目太多，抽不出組合' };
  const also = CAPTURE_KEYS.filter(key => !keys.includes(key) && found.selected[key] !== profile.selected[key]);
  return finish(profile, found.selected, also.length ? `換${name}時，一起換了${names(also, found.selected)}` : '', { extra, random });
}

// `shot` stands for its four entries.
const pinKeys = key => (key === 'shot' ? CAPTURE_SHOT_KEYS : [key]);
export const isCapturePinned = (profile, key) => pinKeys(key).every(name => profile.fixed[name]);
export function toggleCapturePin(profile, key) {
  const on = !isCapturePinned(profile, key);
  return { ...profile, fixed: { ...profile.fixed, ...Object.fromEntries(pinKeys(key).map(name => [name, on])) } };
}

// Every choice for one entry, with what it would change. Actions made for the place come before ones that fit anywhere.
export function captureChoices(profile, key, extra = {}) {
  const options = key === 'shot' ? CAPTURE_SHOTS : OPTIONS[key];
  const general = option => key === 'action' && ANYWHERE.includes(option.id);
  return [...options.filter(option => !general(option)), ...options.filter(general)]
    .map(option => ({ option, plan: planCapture(profile, key === 'shot' ? option.set : { [key]: option.id }, extra) }));
}

// Cards in the order a person needs them: free to use first, then what it would cost.
export function captureSections(entries) {
  const kind = ({ plan }) => (!plan ? 3 : plan.changed.includes('scene') ? 2 : plan.changed.length ? 1 : 0);
  return ['直接可用', '會連帶換掉別的項目', '要換場景才能用', '被固定的項目擋住']
    .map((title, index) => ({ title, entries: entries.filter(entry => kind(entry) === index) })).filter(section => section.entries.length);
}
export function capturePlanNote(plan) {
  if (!plan) return '和固定的項目不能一起用';
  return plan.changed.length ? '會換：' + plan.changed.map(key => (key === 'scene' ? `場景（${captureOption('scene', plan.selected.scene).zh}）` : CAPTURE_LABELS[key])).join('、') : '';
}

export function captureSentence(profile) {
  const item = key => captureOption(key, profile.selected[key]), crowd = captureOption('crowd', profile.crowd);
  const optional = ['foreground', 'texture'].filter(key => profile.selected[key] !== 'none').map(key => '，' + item(key).zh).join('');
  return { scene: item('scene').zh, place: `，${item('lighting').zh}${crowd ? '，' + crowd.zh : ''}。她正在「`, action: item('action').zh,
    rest: `」，${item('discovery').zh}。${item('position').zh}，${item('lens').zh}${optional}。` };
}
