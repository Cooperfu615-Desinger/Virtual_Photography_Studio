// 角色建模的選取規則：每位角色各記各的設定、造型衣櫃，以及造型怎麼接到角色輸出與工作台。
// 衣服的相容與取代沿用工作台（sectionEditor.js、wornAccessories.js），單品文字由正式引擎產生。
import {
  CHARACTER_CARD_LAYER_KEYS, CHARACTER_CARD_LAYER_LABELS, buildCharacterCardPromptBundle,
  buildCharacterCardSavedCard, buildPage1LocksFromCharacterCardVariant, getEffectiveCharacterCardWardrobeLayers,
  normalizeCharacterCardVariant, resolveCharacterCard,
} from '../../lib/characterCardLab.js';
import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls } from '../../lib/engine.js';
import { HAIR_NOTES, OUTFIT_NAMES } from './characterNames.js';
import { selectControlValue } from '../page1/controlSelection.js';
import { ACCESSORY_TABS } from '../page1/duoOutfit.js';
import { buildSection, overallPalette, readChoice } from '../page1/sectionEditor.js';
import { accessoryCatalog, offered, planWear, readAccessories, takeOff, wear } from '../page1/wornAccessories.js';

export { ACCESSORY_TABS, HAIR_NOTES };
// 原裝單品的中文名；沒有對到的層退回層別。
export function originalName(card, layer) {
  const at = Object.keys(card.defaultWardrobeLayers).indexOf(layer);
  return (at >= 0 && OUTFIT_NAMES[card.label]?.split('|')[at]) || (layer === 'eyewear' ? '細框眼鏡' : CHARACTER_CARD_LAYER_LABELS[layer]);
}
export const GARMENTS = ['special', 'preset', 'dress', 'top', 'bottom', 'outerwear', 'legwear', 'shoes'];
const RECENT_LIMIT = 8;
let sharedCatalog;
const catalog = () => (sharedCatalog ||= accessoryCatalog(getLockControls(), getLockControls(), ''));

const controls = () => getLockControls();
const controlOf = key => controls().find(control => control.key === key);
export const wardrobeControls = () => controls().filter(control => control.section === 'wardrobe');
const noneOf = control => control.options.find(option => option.id === 'none' || option.zh === '全無')?.id ?? '';
let emptyWardrobe;
const nothingWorn = () => (emptyWardrobe ||= Object.fromEntries(wardrobeControls().map(control => [control.key, noneOf(control)])));
const chosen = (key, value) => Boolean(value) && value !== 'random' && value !== nothingWorn()[key];

// ---- 造型 ----
// 造型只存有選的衣櫃欄位、飾品細節與脫掉的原裝；其餘一律是「沒穿」，不抽隨機。
export const emptyLook = (id, name) => ({ id, name, locks: {}, gone: [] });
export function lookLocks(look) {
  return { ...createEmptyLocks(), ...nothingWorn(), ...look.locks, ...(look.jewelry && { jewelry: structuredClone(look.jewelry) }) };
}
export function storeLook(look, locks) {
  const kept = Object.fromEntries(Object.keys(nothingWorn()).filter(key => chosen(key, locks[key])).map(key => [key, locks[key]]));
  const jewelry = locks.jewelry && Object.keys(locks.jewelry).length ? structuredClone(locks.jewelry) : undefined;
  const next = { ...look, locks: kept, jewelry };
  if (!jewelry) delete next.jewelry;
  return next;
}

// ---- 衣櫃畫面用的模型 ----
export function closetModel(look) {
  const all = controls(), locks = lookLocks(look), visible = wardrobeControls();
  const field = key => ({ control: all.find(control => control.key === key), value: locks[key], disabled: false });
  const ctx = { controls: all, visible, locks, role: '', duo: false, field, defaults: nothingWorn(), dedicated: '', gestureOwner: () => '' };
  const model = buildSection('wardrobe', ctx);
  return { locks, field, rows: model.rows, cats: model.cats, palette: overallPalette(ctx), catalog: catalog(), worn: readAccessories(catalog(), locks).worn };
}
export function detailOptions(model, name) {
  const control = controlOf(name), field = model.field(name);
  const { source, item, none } = readChoice(field);
  return { key: name, label: control.label, value: item?.id || none, options: [{ id: none, zh: '不指定' }, ...source.items] };
}
export function accessoryItems(model, tabId) {
  const slots = ACCESSORY_TABS.find(tab => tab.id === tabId).slots;
  return [...new Map(slots.flatMap(slot => offered(model.catalog, slot)).map(item => [item.id, item])).values()];
}
export const wornInTab = (model, tabId) => {
  const slots = ACCESSORY_TABS.find(tab => tab.id === tabId).slots;
  return model.worn.filter(piece => slots.includes(piece.slot));
};
export function pickGarment(look, catId, value) {
  const model = closetModel(look), cat = model.cats.find(item => item.id === catId);
  const { apply } = cat.pick(value);
  return storeLook(look, apply(model.locks));
}
export function removeGarment(look, catId) {
  const model = closetModel(look), row = model.rows.find(item => item.id === catId);
  return row ? storeLook(look, row.remove(model.locks)) : look;
}
export function setDetail(look, key, value) {
  return storeLook(look, selectControlValue(lookLocks(look), controlOf(key), value, controls()));
}
export function pickAccessory(look, tabId, id) {
  const model = closetModel(look), slots = ACCESSORY_TABS.find(tab => tab.id === tabId).slots;
  const slot = slots.find(name => offered(model.catalog, name).some(item => item.id === id));
  if (!slot) return look;
  return storeLook(look, wear(model.catalog, model.locks, planWear(readAccessories(model.catalog, model.locks), id, slot)));
}
export function removeAccessory(look, slot) {
  const model = closetModel(look);
  return storeLook(look, takeOff(model.catalog, model.locks, slot));
}

// ---- 造型對到角色卡的哪一層 ----
const JEWELRY_LAYER = { left: 'earrings', right: 'earrings', neck1: 'neckAccessory', neck2: 'neckAccessory', neck3: 'neckAccessory',
  belt: 'waistAccessory', waist: 'waistAccessory', pants: 'waistAccessory', navel: 'waistAccessory', body: 'waistAccessory' };
// 每一層要送進引擎的欄位。襪類併在鞋子、耳機與口罩併在頭飾、穿環併在耳環。
const LAYER_KEYS = {
  dress: /^(specialOutfit|completeLookPalette|outfitPreset|dress)/,
  top: /^(top(?!BottomPalette)|topBottomPalette)/,
  bottom: /^(pants|skirt|bottom|topBottomPalette)/,
  outerwear: /^outerwear/,
  shoes: /^(shoes|legwear)/,
  headAccessory: /^(headAccessory|headphones|faceCovering)/,
  eyewear: /^eyewear/,
  earrings: /^(earrings|nosePiercing|lipPiercing)/,
  neckAccessory: /^neckAccessory/,
  waistAccessory: /^waistAccessory/,
};
const MAIN_KEY = {
  dress: /^(specialOutfitId|outfitPresetId|dressId)$/, top: /^topId$/, bottom: /^(pantsId|skirtId)$/, outerwear: /^outerwearId$/,
  shoes: /^(shoesId|legwearId)$/, headAccessory: /^(headAccessoryId|headphonesId|faceCoveringId)$/, eyewear: /^eyewearId$/,
  earrings: /^(earringsId|nosePiercingId|lipPiercingId)$/, neckAccessory: /^neckAccessoryId$/, waistAccessory: /^waistAccessoryId$/,
};
const FOOTWEAR = /\b(shoes?|heels?|boots?|sneakers?|sandals?|loafers?|pumps?|mules?|flats|slippers?)\b/i;
const jewelryOf = (look, layer) => Object.entries(look.jewelry?.single || {})
  .filter(([slot, value]) => JEWELRY_LAYER[slot] === layer && value?.id);
const picked = (look, layer) => Boolean(MAIN_KEY[layer]) && (Object.keys(look.locks).some(key => MAIN_KEY[layer].test(key)) || jewelryOf(look, layer).length > 0);
const presetHasShoes = look => FOOTWEAR.test(controlOf('outfitPresetId').options.find(option => option.id === look.locks.outfitPresetId)?.en || '');

// 哪些原裝層被這套造型取代或脫掉。
export function coveredLayers(look) {
  if (!look) return new Set();
  const covered = new Set(look.gone), has = key => Boolean(look.locks[key]);
  const cover = (...layers) => layers.forEach(layer => covered.add(layer));
  if (has('specialOutfitId')) return new Set(CHARACTER_CARD_LAYER_KEYS);
  if (has('outfitPresetId') || has('dressId')) cover('dress', 'top', 'bottom');
  if (has('outfitPresetId') && presetHasShoes(look)) cover('shoes');
  if (has('topId')) cover('top', 'dress');
  if (has('pantsId') || has('skirtId')) cover('bottom', 'dress');
  if (has('outerwearId')) cover('outerwear');
  if (has('shoesId')) cover('shoes');
  for (const layer of ['headAccessory', 'eyewear', 'earrings', 'neckAccessory', 'waistAccessory']) {
    const own = layer === 'headAccessory' ? has('headAccessoryId') : layer === 'earrings' ? has('earringsId') || jewelryOf(look, layer).length > 0 : picked(look, layer);
    if (own) cover(layer);
  }
  return covered;
}

let fixedShot;
function shot() {
  const find = (key, test) => controlOf(key).options.find(test)?.id || '';
  return (fixedShot ||= { framingId: find('framingId', o => /全身鏡頭/.test(o.zh)), angleId: find('angleId', o => /平視/.test(o.zh)),
    orbitId: find('orbitId', o => /正面 0/.test(o.zh)) });
}
const textCache = new Map();
// 一層的英文：只穿這幾件交給引擎組句，取它的 Wardrobe 段落。鏡位固定為正面全身，不受抽選影響。
function wardrobeSentence(locks, jewelry) {
  const signature = JSON.stringify([locks, jewelry]);
  if (!textCache.has(signature)) {
    const full = { ...createEmptyLocks(), ...nothingWorn(), ...shot(), subjectCount: '1', ...locks, ...(jewelry && { jewelry }) };
    const [result] = generatePrompts(1, full, [], { random: createSeededRandom('character-look') });
    // 有衣服時在 Wardrobe 段落；只有配件時引擎併進 Subject 的「She wears …」。
    const block = result.grokPrompt.match(/\nWardrobe:\n([\s\S]*?)(?:\n\n[A-Z][^\n]*:\n|$)/)?.[1]
      || result.grokPrompt.match(/\bShe wears [^\n]*?(?=\. [A-Z]|\.?\n|\.?$)/)?.[0] || '';
    textCache.set(signature, block.trim().replace(/^(Full outfit:\s*)?She wears\s+/i, '').replace(/\n+/g, ' ').replace(/\.$/, ''));
    if (textCache.size > 300) textCache.delete(textCache.keys().next().value);
  }
  return textCache.get(signature);
}
export function lookLayerText(look, layer) {
  if (!picked(look, layer)) return '';
  const locks = Object.fromEntries(Object.entries(look.locks).filter(([key]) => LAYER_KEYS[layer].test(key)));
  const jewelry = jewelryOf(look, layer);
  // 正面全身看不到或需要下身才成立的飾品（褲鏈、背鍊），引擎不寫；改用單品自己的英文，選了就不漏掉。
  return wardrobeSentence(locks, jewelry.length ? { single: Object.fromEntries(jewelry) } : undefined)
    || jewelry.map(([slot, value]) => catalog().styles[slot]?.find(item => item.id === value.id)?.en).filter(Boolean).join(', ');
}
// 造型裡每一層換上的單品中文名。
export function lookLayerName(look, layer) {
  const names = Object.entries(look.locks).filter(([key]) => MAIN_KEY[layer].test(key))
    .map(([key, id]) => controlOf(key).options.find(option => option.id === id)?.zh.replace(/^(套裝|連身)：((短版|長版)｜)?/, ''));
  if (jewelryOf(look, layer).length) {
    names.push(...jewelryOf(look, layer).map(([slot, value]) => catalog().styles[slot]?.find(item => item.id === value.id)?.zh));
  }
  return [...new Set(names.filter(Boolean))].join('、');
}

// ---- 角色與造型合成 ----
// 把造型寫進角色卡的服裝層，再交給既有的角色卡組裝；沒有造型時原樣通過。
export function composeCharacter(cards, profile, look) {
  const variant = normalizeCharacterCardVariant(profile, cards);
  const card = resolveCharacterCard(cards, variant.characterProfileId);
  if (!card) return { cards, variant, bundle: buildCharacterCardPromptBundle(cards, variant), pieces: [] };
  const original = getEffectiveCharacterCardWardrobeLayers(card, variant);
  const covered = coveredLayers(look);
  const layers = {}, pieces = [], included = [];
  const wantsOriginal = new Set(variant.includedWardrobeLayers);
  for (const key of CHARACTER_CARD_LAYER_KEYS) {
    const keep = original[key] && !covered.has(key) ? original[key] : null;
    const added = look ? lookLayerText(look, key) : '';
    if (keep) pieces.push({ layer: key, label: keep.label, zh: originalName(card, key), prompt: keep.prompt, included: wantsOriginal.has(key) });
    if (added) pieces.push({ layer: key, label: CHARACTER_CARD_LAYER_LABELS[key], zh: lookLayerName(look, key), prompt: added, changed: true, included: true });
    const parts = [keep && wantsOriginal.has(key) ? keep.prompt : '', added].filter(Boolean);
    if (keep || added) layers[key] = { key, label: CHARACTER_CARD_LAYER_LABELS[key], prompt: parts.join(', ') || keep.prompt };
    if (parts.length) included.push(key);
  }
  if (!look) return { cards, variant, bundle: buildCharacterCardPromptBundle(cards, variant), pieces };
  const dressed = cards.map(entry => entry.id === card.id ? { ...entry, defaultWardrobeLayers: layers } : entry);
  const bundle = buildCharacterCardPromptBundle(dressed, { ...variant, eyewearMode: included.includes('eyewear') ? 'default' : 'glasses-off',
    includedWardrobeLayers: included, outputMode: included.length ? 'included-wardrobe' : 'pure-character' });
  return { cards: dressed, variant, bundle, pieces };
}

export function buildCharacterSavedCard(cards, profile, look) {
  const composed = composeCharacter(cards, profile, look);
  const saved = buildCharacterCardSavedCard(composed.cards, composed.bundle.variant, composed.bundle);
  return look ? { ...saved, summary: `${saved.summary} / ${look.name}`, profile: { ...composed.variant, look: structuredClone(look) } } : saved;
}

// 帶回工作台：保留的原裝沿用角色卡服裝層，換上的衣服寫進工作台自己的衣櫃欄位。
export function characterWorkbenchLocks(previous, profile, look, cards) {
  if (!look) return buildPage1LocksFromCharacterCardVariant(previous, profile, cards);
  const variant = normalizeCharacterCardVariant(profile, cards), covered = coveredLayers(look);
  const kept = variant.includedWardrobeLayers.filter(key => !covered.has(key));
  const next = buildPage1LocksFromCharacterCardVariant(previous, { ...variant, includedWardrobeLayers: kept,
    outputMode: kept.length ? 'included-wardrobe' : 'pure-character' }, cards);
  const clothes = lookLocks(look);
  for (const key of Object.keys(nothingWorn())) next[key] = clothes[key];
  const jewelry = { ...(next.jewelry || {}) };
  delete jewelry.single;
  if (look.jewelry?.single) jewelry.single = structuredClone(look.jewelry.single);
  if (Object.keys(jewelry).length) next.jewelry = jewelry; else delete next.jewelry;
  return next;
}

// ---- 每位角色各記各的 ----
const REMEMBERED = ['hairVariantId', 'eyewearMode', 'includedWardrobeLayers', 'promptOverrideText', 'outputMode', 'scenePoseId', 'sceneExpressionId'];
const isObject = value => value && typeof value === 'object' && !Array.isArray(value);
const texts = value => Array.isArray(value) ? [...new Set(value.filter(item => typeof item === 'string' && item))] : [];

export function normalizeStudio(raw) {
  const byId = {};
  for (const [id, entry] of Object.entries(isObject(raw?.byId) ? raw.byId : {})) {
    if (!isObject(entry)) continue;
    const looks = (Array.isArray(entry.looks) ? entry.looks : []).filter(look => isObject(look) && typeof look.id === 'string' && isObject(look.locks))
      .map(look => ({ id: look.id, name: String(look.name || '造型').slice(0, 20), locks: { ...look.locks }, gone: texts(look.gone),
        ...(isObject(look.jewelry) && { jewelry: structuredClone(look.jewelry) }) }));
    byId[id] = { settings: isObject(entry.settings) ? entry.settings : null, looks,
      lookId: looks.some(look => look.id === entry.lookId) ? entry.lookId : '' };
  }
  return { byId, favorites: texts(raw?.favorites), recent: texts(raw?.recent).slice(0, RECENT_LIMIT) };
}
export const entryOf = (studio, id) => studio.byId[id] || { settings: null, looks: [], lookId: '' };
export const lookOf = (studio, id) => entryOf(studio, id).looks.find(look => look.id === entryOf(studio, id).lookId) || null;
const withEntry = (studio, id, patch) => ({ ...studio, byId: { ...studio.byId, [id]: { ...entryOf(studio, id), ...patch } } });
export const chooseLook = (studio, id, lookId) => withEntry(studio, id, { lookId });
export function addLook(studio, id, now = Date.now()) {
  const entry = entryOf(studio, id), from = lookOf(studio, id);
  let number = entry.looks.length + 1;
  while (entry.looks.some(look => look.name === '造型 ' + number)) number += 1;
  const look = { ...(from ? structuredClone(from) : { locks: {}, gone: [] }), id: 'look-' + now.toString(36) + '-' + number, name: '造型 ' + number };
  return withEntry(studio, id, { looks: [...entry.looks, look], lookId: look.id });
}
export const updateLook = (studio, id, look) => withEntry(studio, id, { looks: entryOf(studio, id).looks.map(item => item.id === look.id ? look : item) });
export const dropLook = (studio, id, lookId) => withEntry(studio, id, { looks: entryOf(studio, id).looks.filter(look => look.id !== lookId), lookId: '' });
export const toggleFavorite = (studio, id) => ({ ...studio,
  favorites: studio.favorites.includes(id) ? studio.favorites.filter(item => item !== id) : [...studio.favorites, id] });

function freshProfile(card) {
  const layers = CHARACTER_CARD_LAYER_KEYS.filter(key => card.defaultWardrobeLayers[key]);
  return { characterProfileId: card.id, hairVariantId: 'default', eyewearMode: 'default', promptOverrideText: '',
    includedWardrobeLayers: layers, outputMode: layers.length ? 'included-wardrobe' : 'pure-character' };
}
// 換角色：收起目前角色的設定，載入另一位上次的設定；沒設定過就是原樣。
export function switchCharacter(studio, profile, id, cards) {
  if (resolveCharacterCard(cards, id).id === profile.characterProfileId) return { studio, profile };
  const settings = Object.fromEntries(REMEMBERED.filter(key => profile[key] !== undefined).map(key => [key, profile[key]]));
  const card = resolveCharacterCard(cards, id);
  id = card.id;
  const next = normalizeCharacterCardVariant({ ...freshProfile(card), ...entryOf(studio, id).settings, characterProfileId: id }, cards);
  return { studio: { ...withEntry(studio, profile.characterProfileId, { settings }),
    recent: [id, ...studio.recent.filter(item => item !== id)].slice(0, RECENT_LIMIT) }, profile: next };
}
