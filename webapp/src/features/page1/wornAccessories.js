// Rules for the accessory editor: what is worn, where a style goes, what it
// replaces. Stored data stays locks.jewelry[role] plus the plain accessory locks.
import { neckCatalog, neckSlots, layerOptions } from '../../lib/engine/jewelryLayers.js';
import { waistCatalog, waistOptions, waistSlots } from '../../lib/engine/jewelryWaist.js';
import { earCatalog, earSizes } from '../../lib/engine/earrings.js';
import { jewelryFields, jewelryOptions } from '../../lib/engine/jewelryOptions.js';
import { blocksHeadWornAudio, isHeadWornAudio } from '../../lib/engine/accessoryPolicy.js';
import { randomizeLockKeys, setLockKeysToNone } from '../../lib/page1SectionRandom.js';
import { changeJewelry } from '../visualAtlas/jewelryChange.js';
import { selectControlValue } from './controlSelection.js';

export const SHARED_FIELDS = ['metal', 'finish', 'gem', 'pearl', 'color'];
export const PARTS = [
  { id: 'head', label: '頭', slots: ['headAccessory', 'headphones'] },
  { id: 'face', label: '臉', slots: ['eyewear', 'faceCovering', 'nosePiercing', 'lipPiercing'] },
  { id: 'ear', label: '耳', slots: ['left'] },
  { id: 'neck', label: '頸', slots: neckSlots },
  { id: 'waist', label: '腰與身體', slots: waistSlots },
];
const GROUPS = [
  { key: 'earrings', slots: ['left', 'right'], label: '耳環' },
  { key: 'neckAccessory', slots: neckSlots, label: '頸部飾品' },
  { key: 'waistAccessory', slots: waistSlots, label: '腰身飾品' },
];
const LABELS = {
  headAccessory: '頭飾', headphones: '耳機', eyewear: '眼鏡', faceCovering: '口罩面罩',
  nosePiercing: '鼻部穿孔', lipPiercing: '唇部穿孔', left: '左耳', right: '右耳',
  neck1: '貼頸', neck2: '鎖骨', neck3: '胸前',
  belt: '腰帶', waist: '腰鍊', pants: '褲鏈', navel: '肚臍', body: '身體鍊',
};
// Two-person prompts never write an unassigned pick for these, so leaving them
// empty means nothing is worn. Only the other plain places can still be drawn.
const DUO_ONLY_CHOSEN = ['eyewear'];
const PIERCINGS = ['nosePiercing', 'lipPiercing'];
const ORDER = PARTS.flatMap(part => part.slots).flatMap(slot => slot === 'left' ? ['left', 'right'] : [slot]);
export const byBody = (a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot);
const NONE = { id: 'none' };
const follow = Object.fromEntries(SHARED_FIELDS.map(field => [field, 'shared']));
// A field missing from older data generates as "original". It only counts as
// following the overall look while that look is itself original.
const settle = (value, shared = {}) => {
  const missing = SHARED_FIELDS.every(field => (shared[field] || 'original') === 'original') ? 'shared' : 'original';
  return { ...Object.fromEntries(SHARED_FIELDS.map(field => [field, missing])), ...value };
};
const randomPiece = { id: 'random', ...follow };

export const slotLabel = (slot, pair) => slot === 'left' && pair ? '耳環' : LABELS[slot];
export const groupOf = slot => GROUPS.find(group => group.slots.includes(slot));
const isNone = option => option?.zh === '全無';

// Static for one wearer: styles per slot and the options of each setting.
export function accessoryCatalog(controls, allControls = controls, role = '') {
  const find = key => controls.find(control => control.key === key);
  const styles = {}, plain = {}, groups = {};
  for (const slot of ['headAccessory', 'headphones', 'eyewear', 'faceCovering', ...(role ? [] : PIERCINGS)]) {
    const control = find(slot + role + 'Id');
    if (!control) continue;
    styles[slot] = control.options.filter(option => !isNone(option) && option.id && option.id !== 'random' && !option.random);
    plain[slot] = {
      control, none: control.options.find(isNone)?.id || 'none',
      canRandom: !PIERCINGS.includes(slot) && !(role && DUO_ONLY_CHOSEN.includes(slot)),
      extras: ['ColorId', 'PlacementId'].map(end => find(slot + role + end)).filter(Boolean),
    };
  }
  const read = { earrings: earCatalog, neckAccessory: neckCatalog, waistAccessory: waistCatalog };
  for (const group of GROUPS) {
    const control = find(group.key + role + 'Id');
    if (!control) continue;
    const catalog = read[group.key](control.options);
    groups[group.key] = { ...group, control, catalog };
    for (const slot of group.slots) styles[slot] = catalog.filter(item => item.slots.includes(slot));
  }
  const options = { ...jewelryOptions, size: earSizes,
    color: allControls.find(control => control.key === 'topColorId')?.options.filter(option => option.id !== 'none') || [] };
  for (const [field, list] of Object.entries({ ...layerOptions, ...waistOptions })) {
    options[field] = list.map((zh, index) => ({ zh, id: String(index + 1) }));
  }
  return { role, who: role || 'single', controls: allControls, styles, plain, groups, options };
}

const styleOf = (catalog, slot, id) => catalog.styles[slot]?.find(item => item.id === id);
const concrete = value => value && value !== 'none' && value !== 'random';

// Explicit slots own their whole group, exactly as in generation. A legacy
// single lock is used only while the group has no slot of its own.
function readGroup(catalog, locks, group) {
  const person = locks.jewelry?.[catalog.who] || {};
  const lock = locks[group.key + catalog.role + 'Id'];
  const explicit = group.slots.some(slot => person[slot]?.id);
  const legacy = !explicit && group.catalog.find(item => item.id === lock);
  const open = !explicit && !legacy && !lock;
  if (group.key === 'earrings') {
    if (!explicit) return { open, pair: true, values: { left: legacy ? { id: legacy.id } : NONE, right: NONE } };
    const left = person.left || NONE, right = person.right || NONE;
    const pair = person.pair ?? JSON.stringify(left) === JSON.stringify(right);
    return { open, pair, values: { left, right: pair ? NONE : right } };
  }
  return { open, values: Object.fromEntries(group.slots.map(slot =>
    [slot, person[slot] || (legacy && legacy.slots[0] === slot ? { id: legacy.id } : NONE)])) };
}

function describe(catalog, slot, value) {
  const item = styleOf(catalog, slot, value.id);
  if (!item) {
    // A random piece normally follows the overall look; older data may differ.
    const apart = SHARED_FIELDS.filter(field => value[field] && value[field] !== 'shared');
    return { item, common: apart, special: [], own: apart.length > 0 };
  }
  const material = item.materials.includes(value.material) ? value.material : item.materials[0];
  const fields = [...new Set([...jewelryFields(item, material), ...Object.keys(item.controls || {})])];
  const common = fields.filter(field => SHARED_FIELDS.includes(field));
  return { item, common, special: fields.filter(field => !SHARED_FIELDS.includes(field)),
    own: common.some(field => value[field] && value[field] !== 'shared') };
}

// Two-person generation draws undecided places only after someone has an
// accessory choice (hasDuoAccessoryLock in the engine; layered jewelry does not
// count). Before that its picks
// belong to nobody and are not written.
function duoDraws(locks) {
  return ['A', 'B'].some(role => {
    const value = name => locks[name + role + 'Id'];
    const chosen = id => Boolean(id) && !/(^|:)none$/.test(id);
    return ['headAccessory', 'eyewear', 'eyewearColor', 'eyewearPlacement', 'earrings', 'neckAccessory', 'waistAccessory'].some(name =>
      name === 'eyewearColor' || name === 'eyewearPlacement' ? Boolean(locks['eyewear' + role + name.slice(7) + 'Id']) : Boolean(value(name)))
      || ['headphones', 'faceCovering'].some(name => value(name) === '' || chosen(value(name)))
      || ['headAccessory', 'headphones', 'faceCovering'].some(name => chosen(locks[name + role + 'ColorId']));
  });
}

// `worn` is what the user chose. `open` has no choice yet: generation may add
// something there, so it is never presented as "nothing worn".
export function readAccessories(catalog, locks, preview) {
  const { role, who } = catalog;
  const worn = [], open = [], barred = [];
  const shared = locks.jewelry?.[who]?.shared || {};
  let pair = true;
  const draws = !role || duoDraws(locks);
  const resolved = preview?.jewelry?.[who] || {};
  for (const [slot, entry] of Object.entries(catalog.plain)) {
    const value = locks[entry.control.key];
    const item = styleOf(catalog, slot, value);
    if (item) worn.push({ slot, kind: 'plain', id: item.id, item, value, common: [], special: [], covers: [slot] });
    else if (draws && entry.canRandom && !concrete(value) && value !== entry.none && value !== 'none') {
      open.push({ slot, kind: 'plain', open: true, id: '', label: LABELS[slot],
        drawn: styleOf(catalog, slot, preview?.[entry.control.key]) });
    }
  }
  for (const group of Object.values(catalog.groups)) {
    const state = readGroup(catalog, locks, group);
    if (group.key === 'earrings') pair = state.pair;
    if (state.open && role) continue;
    if (state.open) {
      const id = preview?.[group.key + role + 'Id'];
      open.push({ slot: group.slots[0], kind: 'group', group: group.key, open: true, id: '', label: group.label,
        drawn: group.catalog.find(item => item.id === id) });
      continue;
    }
    for (const slot of group.slots) {
      if (!state.values[slot].id || state.values[slot].id === 'none') {
        // Older data can lock a place as "nothing here".
        if (state.values[slot].locked?.length) barred.push({ slot, kind: 'jewelry', group: group.key, id: 'none', barred: true,
          value: state.values[slot], locked: true, covers: [slot] });
        continue;
      }
      const value = settle(state.values[slot], shared);
      const facts = describe(catalog, slot, value);
      if (value.id !== 'random' && !facts.item) continue;
      worn.push({ slot, kind: 'jewelry', group: group.key, id: value.id, value, stored: state.values[slot], ...facts,
        drawn: value.id === 'random' ? group.catalog.find(item => item.id === resolved[slot]?.id) : undefined,
        locked: Boolean(value.locked?.length), covers: facts.item?.occupies || [slot] });
    }
  }
  for (const piece of [...worn, ...barred]) piece.label = slotLabel(piece.slot, pair);
  return { catalog, pair, worn: worn.sort(byBody), open: open.sort(byBody), barred: barred.sort(byBody), shared };
}

export const pieceAt = (model, slot) => model.worn.find(piece => piece.slot === slot);
// Same, but also finds a place locked as empty.
export const holderAt = (model, slot) => pieceAt(model, slot) || model.barred.find(piece => piece.slot === slot);
const lockedAt = (model, slot) => Boolean(holderAt(model, slot)?.locked);

// ---- writing ----

// One writer for every change. `changes` maps a slot to its new value;
// null takes the piece off. Pieces that are not named keep their stored value.
function write(catalog, locks, changes, pair) {
  let next = locks;
  for (const [slot, value] of Object.entries(changes)) {
    const entry = catalog.plain[slot];
    if (!entry) continue;
    const keys = [entry.control, ...entry.extras].map(control => control.key);
    if (value === null) next = setLockKeysToNone(next, keys, catalog.controls);
    else if (value.id === 'random') next = randomizeLockKeys(next, keys, {}, catalog.controls);
    else next = selectControlValue(next, entry.control, value.id, catalog.controls);
  }
  for (const group of Object.values(catalog.groups)) {
    const touched = group.slots.filter(slot => slot in changes);
    if (!touched.length && !(group.key === 'earrings' && pair !== undefined)) continue;
    const state = readGroup(catalog, next, group);
    const values = { ...state.values };
    for (const slot of touched) values[slot] = changes[slot] || NONE;
    if (group.key === 'earrings') {
      const both = values.left.id === 'none' && values.right.id === 'none';
      // Two empty ears are a pair again, unless one of them is locked as empty.
      const held = values.left.locked?.length || values.right.locked?.length;
      values.pair = (both && !held) || (pair ?? state.pair);
      if (values.pair) values.right = structuredClone(values.left);
    }
    next = { ...next, jewelry: { ...next.jewelry, [catalog.who]: { ...next.jewelry?.[catalog.who], ...values } } };
  }
  return next;
}

const covers = (catalog, slot, id) => styleOf(catalog, slot, id)?.occupies || [slot];

// Pieces that have to come off before `id` can be worn at `slot`.
export function clashes(model, slot, id) {
  const { catalog } = model;
  const mine = catalog.plain[slot] ? [slot] : covers(catalog, slot, id);
  const hit = [...model.worn, ...model.barred].filter(piece => piece.slot === slot || piece.covers.some(place => mine.includes(place))
    || (slot === 'left' && piece.slot === 'right')).map(piece => piece.slot);
  if (id !== 'random') {
    const add = name => { if (pieceAt(model, name)) hit.push(name); };
    if (!catalog.role) {
      if (slot === 'faceCovering') PIERCINGS.forEach(add);
      if (PIERCINGS.includes(slot)) add('faceCovering');
    }
    if (slot === 'headAccessory' && blocksHeadWornAudio(id) && isHeadWornAudio(pieceAt(model, 'headphones')?.id)) add('headphones');
    if (slot === 'headphones' && isHeadWornAudio(id) && blocksHeadWornAudio(pieceAt(model, 'headAccessory')?.id)) add('headAccessory');
  }
  return [...new Set(hit)];
}

// Retired styles stay readable in old data but are no longer offered.
export const offered = (catalog, slot) => (catalog.styles[slot] || []).filter(item => !item.hidden);
export const homes = (catalog, id) => ORDER.filter(slot => slot !== 'right' && styleOf(catalog, slot, id));

// The style decides where it goes: the first free place, or a question that
// names everything it would replace.
export function planWear(model, id, only) {
  const places = only ? [only] : homes(model.catalog, id);
  const free = places.find(slot => !clashes(model, slot, id).length);
  const slot = free || places[0];
  const drop = free ? [] : clashes(model, slot, id);
  return { slot, id, drop, locked: drop.filter(name => lockedAt(model, name)), ask: drop.length > 0 };
}

// What can take the place of a selected piece. A group without a choice yet has
// no place either, so every place of that group counts.
export function choices(catalog, piece) {
  const slots = piece.kind === 'group' ? groupOf(piece.slot).slots.filter(slot => slot !== 'right')
    : [piece.slot === 'right' ? 'left' : piece.slot];
  const items = [...new Map(slots.flatMap(slot => offered(catalog, slot)).map(item => [item.id, item])).values()];
  // A restored style may no longer be offered; keep it visible.
  if (piece.item && !items.includes(piece.item)) items.unshift(piece.item);
  return { items, canRandom: canRandom(catalog, piece.slot) };
}
export const canRandom = (catalog, slot) => !catalog.plain[slot] || catalog.plain[slot].canRandom;

// Swapping the style of a selected piece needs no question unless another piece goes.
export function planChange(model, slot, id) {
  const undecided = model.open.find(entry => entry.slot === slot);
  if (undecided) return { ...planWear(model, id, undecided.kind === 'plain' ? slot : undefined), change: true };
  const drop = clashes(model, slot, id).filter(name => name !== slot && !(slot === 'left' && name === 'right') && !(slot === 'right' && name === 'left'));
  const self = pieceAt(model, slot);
  return { slot, id, drop, locked: [...(self?.locked ? [slot] : []), ...drop.filter(name => lockedAt(model, name))],
    ask: drop.length > 0, change: true };
}

export function wear(catalog, locks, plan) {
  if (plan.locked.length) return locks;
  const model = readAccessories(catalog, locks);
  const old = pieceAt(model, plan.slot);
  const changes = Object.fromEntries(plan.drop.filter(slot => slot !== plan.slot).map(slot => [slot, null]));
  if (catalog.plain[plan.slot] || plan.id === 'random') changes[plan.slot] = plan.id === 'random' ? randomPiece : { id: plan.id };
  else {
    const kept = old && old.id !== 'random' ? changeJewelry(old.stored, 'id', plan.id, catalog.styles[plan.slot], SHARED_FIELDS) : { ...follow, id: plan.id };
    changes[plan.slot] = { ...kept, locked: [] };
  }
  const freshEars = plan.slot === 'left' && !plan.change;
  return write(catalog, locks, changes, freshEars ? true : undefined);
}

export function wearPair(catalog, locks, pair) {
  const model = readAccessories(catalog, locks);
  if (earsLocked(model)) return locks;
  return write(catalog, locks, { left: { ...follow, id: pair.left }, right: { ...follow, id: pair.right } }, false);
}

export function takeOff(catalog, locks, slot) {
  const model = readAccessories(catalog, locks);
  const piece = pieceAt(model, slot);
  if (piece) return piece.locked ? locks : write(catalog, locks, { [slot]: null });
  return decline(catalog, locks, model.open.filter(entry => entry.slot === slot));
}

// "Nothing here" for places that were still undecided.
function decline(catalog, locks, entries) {
  const keys = entries.flatMap(entry => entry.kind === 'group' ? [entry.group + catalog.role + 'Id']
    : [catalog.plain[entry.slot].control, ...catalog.plain[entry.slot].extras].map(control => control.key));
  return keys.length ? setLockKeysToNone(locks, keys, catalog.controls) : locks;
}

export function clearUnlocked(catalog, locks) {
  const model = readAccessories(catalog, locks);
  const next = write(catalog, locks, Object.fromEntries(model.worn.filter(piece => !piece.locked).map(piece => [piece.slot, null])));
  return decline(catalog, next, model.open);
}

export const canRandomize = model => model.worn.some(piece => !piece.locked && canRandom(model.catalog, piece.slot));

export function randomizeUnlocked(catalog, locks) {
  const model = readAccessories(catalog, locks);
  const free = model.worn.filter(piece => !piece.locked);
  let next = write(catalog, locks, Object.fromEntries(free.filter(piece => piece.kind === 'jewelry').map(piece => [piece.slot, randomPiece])));
  const keys = free.filter(piece => piece.kind === 'plain' && canRandom(catalog, piece.slot))
    .flatMap(piece => [catalog.plain[piece.slot].control, ...catalog.plain[piece.slot].extras].map(control => control.key));
  if (keys.length) next = randomizeLockKeys(next, keys, {}, catalog.controls);
  return next;
}

// Keep what a draw put here. `drawn` holds the result in the same shape as the settings.
export function keepPiece(catalog, locks, drawn, slot) {
  const plain = catalog.plain[slot];
  if (plain) {
    let next = locks;
    for (const control of [plain.control, ...plain.extras]) if (drawn[control.key]) next = selectControlValue(next, control, drawn[control.key], catalog.controls);
    return next;
  }
  const got = readAccessories(catalog, drawn), piece = pieceAt(got, slot);
  if (piece?.kind !== 'jewelry') return locks;
  const value = { ...piece.stored, locked: [] };
  const ears = slot === 'left' && got.pair;
  return write(catalog, locks, { [slot]: value }, ['left', 'right'].includes(slot) ? ears : undefined);
}

// Let generation decide this place again. A group of places reopens with its last piece.
export function release(catalog, locks, slot) {
  const plain = catalog.plain[slot];
  if (plain) {
    const keys = [plain.control, ...plain.extras].map(control => control.key);
    return plain.canRandom ? randomizeLockKeys(locks, keys, {}, catalog.controls) : setLockKeysToNone(locks, keys, catalog.controls);
  }
  const group = groupOf(slot), who = catalog.who;
  const next = write(catalog, locks, { [slot]: null });
  if (catalog.role || group.slots.some(name => ![undefined, 'none'].includes(next.jewelry?.[who]?.[name]?.id))) return next;
  const person = { ...next.jewelry?.[who] };
  for (const name of group.slots) delete person[name];
  if (group.key === 'earrings') delete person.pair;
  return { ...next, [group.key + 'Id']: '', ...(next.jewelry && { jewelry: { ...next.jewelry, [who]: person } }) };
}

// From an empty list back to "generation decides".
export function leaveOpen(catalog, locks) {
  const plainKeys = Object.values(catalog.plain).filter(entry => entry.canRandom)
    .flatMap(entry => [entry.control, ...entry.extras].map(control => control.key));
  const next = randomizeLockKeys(locks, plainKeys, {}, catalog.controls);
  if (catalog.role) return next;
  const person = { ...next.jewelry?.[catalog.who] };
  for (const group of Object.values(catalog.groups)) {
    next[group.key + catalog.role + 'Id'] = '';
    for (const slot of group.slots) delete person[slot];
  }
  delete person.pair;
  if (next.jewelry) next.jewelry = { ...next.jewelry, [catalog.who]: person };
  return next;
}

function editPiece(catalog, locks, slot, change) {
  const piece = holderAt(readAccessories(catalog, locks), slot);
  return piece?.kind === 'jewelry' ? write(catalog, locks, { [slot]: change(piece) }) : locks;
}

// One lock per piece. Older data may hold several field locks; they read as
// one, and unlocking clears them all.
export const toggleLock = (catalog, locks, slot) => editPiece(catalog, locks, slot,
  piece => ({ ...piece.value, locked: piece.locked ? [] : ['id'] }));

export const setExtra = (catalog, locks, control, value) => selectControlValue(locks, control, value, catalog.controls);

const overall = (model, field) => model.shared[field] || 'original';

export function setField(catalog, locks, slot, field, value) {
  const model = readAccessories(catalog, locks);
  return editPiece(catalog, locks, slot, piece => {
    if (piece.locked) return piece.value;
    const next = { ...piece.value, [field]: value };
    // A different material can bring in settings of its own; a piece that
    // stands apart starts them from the current overall value.
    if (field === 'material' && piece.own) for (const name of describe(catalog, slot, next).common) {
      if (!piece.common.includes(name)) next[name] = overall(model, name);
    }
    return next;
  });
}

export function setOwn(catalog, locks, slot, on) {
  const model = readAccessories(catalog, locks);
  return editPiece(catalog, locks, slot, piece => piece.locked ? piece.value : { ...piece.value, ...follow,
    ...(on ? Object.fromEntries(piece.common.map(field => [field, overall(model, field)])) : {}) });
}

// Older data may also lock an overall field.
export const overallLocked = (model, field) => Boolean(model.shared.locked?.includes(field));
export function unlockOverall(catalog, locks) {
  const person = locks.jewelry?.[catalog.who];
  if (!person?.shared?.locked?.length) return locks;
  return { ...locks, jewelry: { ...locks.jewelry, [catalog.who]: { ...person, shared: { ...person.shared, locked: [] } } } };
}

export function setOverall(catalog, locks, field, value) {
  const model = readAccessories(catalog, locks);
  if (overallLocked(model, field)) return locks;
  // Writing each worn piece also brings styles from old single locks along.
  // Locked pieces keep exactly what they have stored.
  const next = write(catalog, locks, Object.fromEntries(model.worn.filter(piece => piece.kind === 'jewelry' && !piece.locked).map(piece => [piece.slot, piece.value])));
  const person = next.jewelry?.[catalog.who];
  return { ...next, jewelry: { ...next.jewelry, [catalog.who]: { ...person, shared: { ...person?.shared, [field]: value } } } };
}

export function overallFields(model) {
  const jewelry = model.worn.filter(piece => piece.kind === 'jewelry');
  return SHARED_FIELDS.filter(field => ['metal', 'finish'].includes(field)
    || jewelry.some(piece => piece.id === 'random' || piece.common.includes(field)));
}

export function fieldOptions(catalog, piece, field) {
  const allowed = field === 'material' ? piece.item?.materials : field === 'size' ? piece.item?.sizes : piece.item?.controls?.[field];
  return catalog.options[field].filter(option => !allowed || allowed.includes(option.id));
}

// ---- positions ----
export function places(model, slot) {
  const piece = pieceAt(model, slot);
  if (piece?.kind !== 'jewelry' || !piece.item || ['left', 'right'].includes(slot)) return [];
  const list = homes(model.catalog, piece.id);
  if (list.length < 2) return [];
  return list.map(target => {
    if (target === slot) return { slot: target, current: true, allowed: true };
    const hit = clashes(model, target, piece.id).filter(name => name !== slot);
    const other = holderAt(model, target);
    // Two pieces trade places only when both fit; nothing may disappear here.
    const swap = hit.length === 1 && hit[0] === target && !other.locked && other.covers.length === 1
      && (other.id === 'random' || Boolean(styleOf(model.catalog, slot, other.id)));
    return { slot: target, current: false, allowed: !piece.locked && (!hit.length || swap) };
  });
}

export function move(catalog, locks, slot, target) {
  const model = readAccessories(catalog, locks);
  if (slot === target || !places(model, slot).some(place => place.slot === target && place.allowed)) return locks;
  return write(catalog, locks, { [slot]: pieceAt(model, target)?.value || null, [target]: pieceAt(model, slot).value });
}

// ---- ears ----
export const earsLocked = model => lockedAt(model, 'left') || lockedAt(model, 'right');
export function earMode(model) {
  if (model.pair) return 'same';
  return pieceAt(model, 'left') ? pieceAt(model, 'right') ? 'both' : 'left' : 'right';
}

export function setEars(catalog, locks, slot, mode) {
  const model = readAccessories(catalog, locks);
  const left = pieceAt(model, 'left')?.value, right = pieceAt(model, 'right')?.value;
  const me = slot === 'right' ? right : left;
  if (!me || earsLocked(model)) return locks;
  const [l, r] = { same: [me, null], left: [me, null], right: [null, me], both: [left || me, right || me],
    swap: [right || null, left || null], copy: [me, me] }[mode];
  return write(catalog, locks, { left: l, right: r }, mode === 'same');
}

// ---- jumping in from elsewhere ----
export function slotForKey(model, key) {
  const name = key.replace(/([AB])?(?:Color|Placement)?Id$/, '');
  if (model.catalog.plain[name]) return name;
  const group = GROUPS.find(entry => entry.key === name || entry.slots.includes(name));
  const pieces = group ? [...model.worn, ...model.open].filter(piece => group.slots.includes(piece.slot)) : [];
  return (pieces.find(piece => piece.slot === name) || pieces[0])?.slot || '';
}

// Generation leaves these pieces out while something covers them. The rules
// live in the engine; the test compares this notice with real output.
const HIGH_COLLARS = ['高領針織上衣:11', '高領連身上衣:12', '維多利亞高領蕾絲襯衫:24'].map(name => 'wardrobe:上身-tops:' + name);
const COMPLETE = ['dress', 'outfitPreset', 'specialOutfit'];
export function hiddenBy(model, locks, slot) {
  const piece = pieceAt(model, slot);
  if (piece?.kind !== 'jewelry') return '';
  const audio = pieceAt(model, 'headphones')?.id;
  if (piece.group === 'earrings') return isHeadWornAudio(audio) ? '頭戴式耳機' : '';
  if (!piece.covers.includes('neck1')) return '';
  if (/掛在脖子上/.test(audio || '')) return '掛頸耳機';
  // A complete garment replaces the top, whose stored choice can stay behind.
  const { role, controls } = model.catalog;
  const replaced = COMPLETE.some(name => {
    const key = name + role + 'Id', value = locks[key];
    return value && !isNone(controls.find(control => control.key === key)?.options.find(option => option.id === value) || { zh: '全無' });
  });
  return !replaced && HIGH_COLLARS.includes(locks['top' + role + 'Id']) ? '高領上衣' : '';
}

const ANCHOR = ':eyelet-belt';
export const anchorBelt = catalog => catalog.styles.belt?.find(item => item.id.endsWith(ANCHOR));
export const needsAnchor = model => Boolean(pieceAt(model, 'pants')) && !pieceAt(model, 'belt')?.id.endsWith(ANCHOR);
