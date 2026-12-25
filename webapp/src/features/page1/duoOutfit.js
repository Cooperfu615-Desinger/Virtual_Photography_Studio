// What the two people of a pair wear: drawing a whole outfit, matching the two, and trading places.
// Every change is a plain locks => locks function. Picking single garments stays with sectionEditor.js
// and accessories with wornAccessories.js; both keep their own rules.
import { DUO_MATCH_COLORS, DUO_MATCH_TONES } from '../../data/duoMoments.js';
import { getLockControls } from '../../lib/engine.js';
import { available } from '../visualAtlas/wardrobe.js';
import { getDuoEditorGroups } from './duoEditor.js';
import { LAYERS, MAIN, garmentFields, garmentKeys } from './sectionEditor.js';
import { SHARED_ACCESSORY_KEYS } from './page1Schema.js';
import { accessoryCatalog, clearUnlocked, homes, planWear, readAccessories, wear } from './wornAccessories.js';

const isNone = option => !option || option.id === 'none' || option.zh === '全無';
export const controlOf = key => getLockControls().find(control => control.key === key);
export const optionOf = (key, id) => controlOf(key)?.options.find(option => option.id === id);
export const noneOf = key => controlOf(key)?.options.find(isNone)?.id ?? 'none';
export const isOpen = value => value === '' || value === undefined || value === 'random';
export const any = (list, random) => list[Math.floor(random() * list.length)];
export const shuffle = (list, random) => list.map(item => [random(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
export const otherRole = role => (role === 'A' ? 'B' : 'A');
export const ROLES = ['A', 'B'];

// Draws stay with everyday clothes. Everything else is still there to be picked by hand.
const HAND_ONLY = /女僕|診療袍|Cosplay|不知火舞|吊帶襪|束縛|乳膠|內衣|內褲|兔女郎|女高生|水手服|制服|比基尼|浴巾|膠帶|束帶|胸罩|睡衣|胸貼|丁字褲|三角褲|真理褲|泳裝|兔耳|透視|薄紗/;
const pools = new Map();
// `kind` is a menu name without its role, such as "top" or "pants".
export function drawPool(kind) {
  if (!pools.has(kind)) pools.set(kind, controlOf(kind + 'AId').options.filter(option => !isNone(option) && option.id && option.id !== 'random'
    && !option.random && !option.meta?.uiHidden && available(kind, option) && !HAND_ONLY.test(option.zh)));
  return pools.get(kind);
}

const COLOR_KEYS = { preset: role => `outfitPreset${role}PrimaryColorId`, dress: role => `dress${role}ColorId`,
  top: role => `top${role}ColorId`, bottom: role => `bottom${role}ColorId` };
const paletteKeys = role => ['completeLookPalette', 'topBottomPalette'].map(name => name + role + 'Id');

export function garmentOf(locks, role, id) {
  for (const key of garmentKeys(id, role)) {
    const item = optionOf(key, locks[key]);
    if (!isNone(item) && item.id !== 'random') return { key, item };
  }
  return null;
}
export const mainsOf = (locks, role) => MAIN.filter(id => garmentOf(locks, role, id));
const canColor = (locks, role, id) => Boolean(COLOR_KEYS[id]) && garmentOf(locks, role, id).item.meta?.colorMode !== 'fixed';
export const canPaint = (locks, role) => {
  const mains = mainsOf(locks, role);
  return mains.length > 0 && mains.every(id => canColor(locks, role, id));
};
export const colorOf = (locks, role) => {
  const [id] = mainsOf(locks, role), color = COLOR_KEYS[id] && locks[COLOR_KEYS[id](role)];
  return isOpen(color) || color === 'none' ? '' : color;
};
export function paint(locks, role, color) {
  const next = { ...locks };
  for (const id of mainsOf(locks, role)) if (canColor(locks, role, id)) next[COLOR_KEYS[id](role)] = color;
  for (const key of paletteKeys(role)) next[key] = noneOf(key);
  return next;
}

// Everything one person wears, in the order it is listed for both roles.
export const wornKeys = role => ['overall', 'garments', 'layers', 'accessories'].flatMap(panel => getDuoEditorGroups(panel, role).flatMap(group => group.keys));
// Older results can hold one accessory worn by both. It counts only while neither person has a choice of their own.
export const sharedAccessories = locks => SHARED_ACCESSORY_KEYS.filter(key => !/(Color|Placement)Id$/.test(key))
  .map(key => optionOf(key, locks[key])).filter(option => !isNone(option) && option.id !== 'random');
export const dropShared = locks => ({ ...locks, ...Object.fromEntries(SHARED_ACCESSORY_KEYS.map(key => [key, noneOf(key)])) });
const accessoryKeys = role => getDuoEditorGroups('accessories', role).flatMap(group => group.keys);
export const openWorn = (locks, role) => wornKeys(role).filter(key => isOpen(locks[key]) && !(sharedAccessories(locks).length && accessoryKeys(role).includes(key)));
function closed(locks, role) {
  const next = { ...locks };
  for (const key of openWorn(locks, role)) next[key] = noneOf(key);
  return next;
}

const catalogs = {};
export const accessoriesOf = role => (catalogs[role] ||= accessoryCatalog(getLockControls(), getLockControls(), role));

const garmentAll = role => [...MAIN, ...LAYERS].flatMap(id => [...garmentKeys(id, role), ...garmentFields(id, role)]).concat(paletteKeys(role));
function undress(locks, role) {
  const next = { ...locks };
  for (const key of garmentAll(role)) next[key] = noneOf(key);
  return clearUnlocked(accessoriesOf(role), next);
}
function putOn(locks, role, kind, option) {
  const next = { ...locks, [kind + role + 'Id']: option.id };
  for (const other of { pants: ['skirt'], skirt: ['pants'] }[kind] || []) next[other + role + 'Id'] = noneOf(other + role + 'Id');
  return next;
}
const EXTRAS = [['left', .35], ['neck1', .25], ['headAccessory', .12], ['eyewear', .12], ['belt', .1]];
const EVERYDAY = ['black', 'white', 'off-white', 'beige', 'light-grey', 'light-blue', 'dark-blue', 'pink', 'burgundy', 'dark-green', 'light-brown'];

// One whole outfit: always dressed and with shoes, the rest as often as people wear it.
// `kept` leaves an accessory both already wear where it is and adds none.
export function drawOutfit(locks, role, { needColor = false, kept = false, random = Math.random } = {}) {
  let next = undress(kept ? locks : dropShared(locks), role);
  const add = kind => { next = putOn(next, role, kind, any(drawPool(kind), random)); };
  const way = random();
  if (way < .2 && !needColor) { add('specialOutfit'); return closed(next, role); }
  if (way < .42) {
    const list = drawPool('outfitPreset').filter(option => !needColor || option.meta?.colorMode !== 'fixed');
    next = putOn(next, role, 'outfitPreset', any(list, random));
  } else if (way < .62) add('dress');
  else { add('top'); add(random() < .5 ? 'pants' : 'skirt'); }
  add('shoes');
  if (random() < .3) add('outerwear');
  if (random() < .3) add('legwear');
  for (const [slot, chance] of kept ? [] : EXTRAS) {
    if (random() >= chance) continue;
    const catalog = accessoriesOf(role), styles = catalog.styles[slot]?.filter(item => !item.hidden && !HAND_ONLY.test(item.zh));
    if (!styles?.length) continue;
    const plan = planWear(readAccessories(catalog, next), any(styles, random).id);
    if (!plan.ask) next = wear(catalog, next, plan);
  }
  if (!needColor) for (const id of mainsOf(next, role)) if (canColor(next, role, id) && random() < .6) next[COLOR_KEYS[id](role)] = any(EVERYDAY, random);
  return closed(next, role);
}

// Clothes left open are settled the way the generator reads them: a missing half is drawn, a missing extra is left off.
export function settleOutfit(locks, role, random = Math.random) {
  const menus = id => garmentKeys(id, role), open = id => menus(id).every(key => isOpen(locks[key]) || locks[key] === noneOf(key)) && menus(id).some(key => isOpen(locks[key]));
  const mains = mainsOf(locks, role);
  if (!mains.length && MAIN.some(open)) return drawOutfit(locks, role, { random, kept: sharedAccessories(locks).length > 0 });
  let next = { ...locks };
  const separate = mains.length === 1 && ['top', 'bottom'].includes(mains[0]);
  if (separate && mains[0] === 'top' && open('bottom')) next = putOn(next, role, ...pickHalf(random));
  if (separate && mains[0] === 'bottom' && open('top')) next = putOn(next, role, 'top', any(drawPool('top'), random));
  if (mains.length && !mains.includes('special') && open('shoes')) next = putOn(next, role, 'shoes', any(drawPool('shoes'), random));
  return closed(next, role);
}
function pickHalf(random) {
  const kind = random() < .5 ? 'pants' : 'skirt';
  return [kind, any(drawPool(kind), random)];
}
export function copyOutfit(locks, from, to) {
  const target = wornKeys(to), next = { ...locks };
  wornKeys(from).forEach((key, index) => { next[target[index]] = locks[key]; });
  if (locks.jewelry) next.jewelry = { ...locks.jewelry, [to]: structuredClone(locks.jewelry[from] || {}) };
  return next;
}
export function swapOutfits(locks) {
  const moved = copyOutfit(locks, 'A', 'B'), back = wornKeys('A'), from = wornKeys('B');
  back.forEach((key, index) => { moved[key] = locks[from[index]]; });
  if (locks.jewelry) moved.jewelry = { ...moved.jewelry, A: structuredClone(locks.jewelry.B || {}) };
  return moved;
}

const MATCHED = ['tone', 'bw', 'style', 'same'];
const piecesOf = (locks, role) => mainsOf(locks, role).map(id => garmentOf(locks, role, id).item.id).join();

// Dress the two to match. Clothes that cannot take a colour are changed first.
export function matchOutfits(locks, match, pins = [], random = Math.random) {
  const free = role => !pins.includes('outfit' + role), colored = MATCHED.includes(match);
  let next = locks;
  if (colored) for (const role of ROLES) if (free(role) && !canPaint(next, role)) next = drawOutfit(next, role, { needColor: true, random });
  if (match === 'style' || match === 'same') {
    if (free('B')) next = copyOutfit(next, 'A', 'B');
    else if (free('A')) next = copyOutfit(next, 'B', 'A');
  } else {
    const role = free('B') ? 'B' : free('A') ? 'A' : '';
    while (role && piecesOf(next, 'A') === piecesOf(next, 'B')) next = drawOutfit(next, role, { needColor: colored, random });
  }
  if (!colored) return next;
  let [a, b] = match === 'bw' ? ['black', 'white'] : match === 'tone' ? shuffle(any(DUO_MATCH_TONES, random), random) : shuffle(DUO_MATCH_COLORS, random);
  if (match === 'same') b = a;
  if (match === 'same' && !free('A')) b = colorOf(next, 'A') || b;
  if (match === 'same' && !free('B')) a = colorOf(next, 'B') || a;
  if (free('A') && canPaint(next, 'A')) next = paint(next, 'A', a);
  if (free('B') && canPaint(next, 'B')) next = paint(next, 'B', b);
  return next;
}
export function drawOutfits(locks, match, pins = [], random = Math.random) {
  let next = locks;
  for (const role of ROLES) if (!pins.includes('outfit' + role)) next = drawOutfit(next, role, { needColor: MATCHED.includes(match), random });
  return matchOutfits(next, match, pins, random);
}
// A match is only named while the two still wear it.
export function holdsMatch(locks, match) {
  const [a, b] = ROLES.map(role => colorOf(locks, role)), alike = piecesOf(locks, 'A') === piecesOf(locks, 'B');
  return match === 'bw' ? a === 'black' && b === 'white'
    : match === 'tone' ? DUO_MATCH_TONES.some(tone => tone.includes(a) && tone.includes(b) && a !== b)
      : match === 'style' ? alike && a !== b : match === 'same' ? alike && a === b : false;
}

// Accessories: a tab holds one place or several (three lengths of necklace, five places at the waist).
export const ACCESSORY_TABS = [['head', '頭飾', ['headAccessory']], ['eyewear', '眼鏡', ['eyewear']], ['ears', '耳環', ['left']], ['neck', '頸部', ['neck1', 'neck2', 'neck3']],
  ['waist', '腰部', ['belt', 'waist', 'pants', 'navel', 'body']], ['phones', '耳機', ['headphones']], ['mask', '口罩', ['faceCovering']]]
  .map(([id, label, slots]) => ({ id, label, slots }));
export function wearAccessory(locks, role, id, slots) {
  const catalog = accessoriesOf(role), slot = homes(catalog, id).find(home => slots.includes(home));
  if (!slot) return locks;
  const own = ROLES.reduce(closed, dropShared(locks));
  return wear(catalog, own, planWear(readAccessories(catalog, own), id, slot));
}
