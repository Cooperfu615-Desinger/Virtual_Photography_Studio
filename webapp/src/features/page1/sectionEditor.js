// What each editor section lists, and what one pick replaces.
// Selection behaviour lives here, not in the component, so interface-only
// validation cannot skip it. Every change is a plain (locks) => locks function.
import { selectControlValue } from './controlSelection.js';
import { getCompleteLookOwner } from './wardrobeEditor.js';
import { visibleWardrobeKeys } from '../visualAtlas/wardrobe.js';
import { getSceneEditorSource, getFixedSceneDetailKeys } from './sceneEditor.js';
import { locationSource, selectSource } from '../visualAtlas/catalog.js';
import { headReferences, performancePicture } from '../visualAtlas/performance.js';
import { randomizeLockKeys, setLockKeysToNone } from '../../lib/page1SectionRandom.js';
import { getCameraControlDisplayLabel } from '../../lib/page1CameraLabels.js';
import { catalogFor, changeModel, modelFor, mutualGaze } from '../../lib/engine/performanceCatalog.js';
import { selectedGesturePhrase } from '../../lib/engine/performanceGestures.js';
import { ADJUST_TOP_GESTURE_ID, withAdjustedTop } from '../../lib/engine/gazeGesture.js';
import { adjustTopField, underlayerField, describeRevealGesture } from '../../lib/engine/manualUnderlayers.js';
import { isSkirtLiftGesture } from '../../lib/engine/skirtUnderlayers.js';
import { randomPerformance } from '../../lib/engine/performanceProjection.js';
import { keys as PARTS } from '../../lib/engine/performanceState.js';
import { directions, extras, moodFor, moods } from '../../lib/engine/headGaze.js';
import { headCards } from '../../lib/engine/headCards.js';
import { frameSign, quick } from '../../lib/engine/performanceHead.js';
import { getSpecifiedAction } from '../../lib/engine/specifiedActions.js';
import { actions as duoActions } from '../../lib/engine/duoActions.js';
import { colorOutdoorWall, resolveWallColor } from '../../lib/engine/outdoorWalls.js';
import { readStudio, alternative, cameraFields } from '../../lib/engine/duoStudio.js';
import { SUBJECT_FRAMING_CONTROLS } from '../../lib/engine/subjectFraming.js';
import { withAccessoryPoses } from './accessoryPoseEditor.js';

export const STANDING = 'specified-standing-natural';
const RANDOM = '@random';
const SCENE_RANDOM = { '@indoor': 'indoor', '@outdoor': 'outdoor', '@other': 'other' };
const SCENE_NAMES = { indoor: '室內', outdoor: '戶外', other: '其他場景' };
const quote = names => '「' + names.join('、') + '」';
const find = (controls, key) => controls.find(control => control.key === key);
const noneOf = control => control?.options?.find(option => option.zh === '全無')?.id ?? 'none';
const set = (controls, key, value) => previous => selectControlValue(previous, find(controls, key), value, controls);
const clear = (controls, keys) => Object.fromEntries(keys.map(key => [key, noneOf(find(controls, key))]));

// One control as a list entry: chosen, drawn when generating, or not in use.
export function readChoice(field) {
  const source = selectSource(field, () => {});
  const none = noneOf(field.control);
  const item = source.items.find(option => option.id === field.value) || source.legacy;
  const random = source.random !== undefined
    && (field.value === source.random || field.value === 'random' || !field.value && source.random === '');
  return { source, none, item, random: source.random, state: item ? 'on' : random ? 'random' : 'off' };
}

// Paused entries keep the stored choice; anything else that is disabled is simply not listed.
function entry(field, base) {
  const read = readChoice(field);
  const paused = Boolean(field.disabled);
  const state = !paused ? read.state : read.item || base.name ? 'paused' : 'off';
  return { ...base, state, item: read.item, name: base.name || read.item?.zh || '隨機', value: field.value,
    reason: paused ? base.reason || '目前的設定用不到' : '', canRandom: read.random !== undefined };
}
function gallery(field, base) {
  const { source, item } = readChoice(field);
  return { items: source.items, value: item?.id ?? '', randoms: source.random === undefined ? [] : [{ id: RANDOM, zh: '隨機' }],
    reason: field.disabled ? base.reason || '目前的設定用不到' : '', ...base };
}
const simplePick = (ctx, row, key) => id => ({ row, apply: set(ctx.controls, key, id === RANDOM
  ? readChoice(ctx.field(key)).random : id) });

// ---- A 人物 ----
const PERSON = [['bodyType', '體態'], ['facialFeatures', '五官'], ['skinDetails', '膚質'], ['hairstyle', '頭髮']];
const SUBJECTS = [['characterProfileId', '角色卡'], ['specialSubjectId', '特殊角色']];
function character(ctx) {
  const { controls, role, duo, dedicated } = ctx;
  const reason = dedicated === 'card' ? '由角色卡決定' : dedicated ? '由特殊角色決定' : ctx.closeup ? '臉部特寫時用不到' : '';
  const rows = [], cats = [];
  if (!duo) for (const [key, label] of SUBJECTS) {
    const stored = ctx.field(key), field = key === 'characterProfileId' && ctx.portraits ? { ...stored, control: { ...stored.control,
      options: stored.control.options.map(option => ({ ...option, image: ctx.portraits.get(option.id) })) } } : stored;
    const other = SUBJECTS.find(([id]) => id !== key)[0];
    rows.push({ ...entry(field, { id: key, label }), canRandom: false, remove: set(controls, key, 'none') });
    cats.push(gallery(field, { id: key, label, row: key, text: key === 'specialSubjectId', tall: true, randoms: [], pick: id => {
      const held = readChoice(ctx.field(other)).item;
      return { row: key, ask: held && '用' + quote([ctx.itemName(key, id)]) + '會拿掉' + quote([held.zh]) + '。',
        apply: previous => ({ ...set(controls, key, id)(previous), [other]: 'none' }) };
    } }));
  }
  for (const [prefix, label] of PERSON) {
    const key = prefix + role + 'Id', stored = ctx.field(key);
    const field = { ...stored, disabled: stored.disabled || Boolean(dedicated) && !(dedicated === 'android' && prefix === 'hairstyle') };
    const details = prefix === 'hairstyle' ? ['hairColor', 'hairStylingState'].map(name => name + role + 'Id') : [];
    const color = details.length && readChoice(ctx.field(details[0]));
    rows.push({ ...entry(field, { id: key, label, reason }), details, note: color?.item?.zh,
      remove: set(controls, key, noneOf(find(controls, key))), random: set(controls, key, '') });
    cats.push(gallery(field, { id: key, label, row: key, reason: field.disabled ? reason : '', pick: simplePick(ctx, key, key) }));
  }
  // Subjects come first in the list, last among the pictures: they replace the rest.
  return { rows, cats: [...cats.slice(duo ? 0 : 2), ...cats.slice(0, duo ? 0 : 2)], name: '加人物設定', bulk: bulkFor(ctx,
    PERSON.map(([prefix]) => prefix + role + 'Id').concat(['hairColor', 'hairStylingState'].map(name => name + role + 'Id')),
    duo ? [] : SUBJECTS.map(([key]) => key)) };
}

function bulkFor(ctx, keys, cleared = []) {
  const { controls, defaults } = ctx;
  const open = () => keys.filter(key => !ctx.field(key).disabled);
  return [
    { label: '全部改隨機', apply: previous => ({ ...randomizeLockKeys(previous, open(), defaults, controls), ...clear(controls, cleared) }) },
    { label: '全部拿掉', apply: previous => ({ ...setLockKeysToNone(previous, open(), controls), ...clear(controls, cleared) }) },
  ];
}

// ---- C 穿搭 ----
const WHOLE = ['special', 'preset', 'dress'];
export const MAIN = [...WHOLE, 'top', 'bottom'];
export const LAYERS = ['outerwear', 'legwear', 'shoes'];
const GARMENTS = { special: ['特殊穿搭', 'specialOutfit'], preset: ['套裝', 'outfitPreset'], dress: ['連身', 'dress'],
  top: ['上身', 'top'], bottom: ['下身', 'pants', 'skirt'], outerwear: ['外套', 'outerwear'], legwear: ['襪類', 'legwear'], shoes: ['鞋款', 'shoes'] };
export const garmentKeys = (id, role) => GARMENTS[id].slice(1).map(prefix => prefix + role + 'Id');
export const garmentFields = (id, role) => ({
  preset: ['PrimaryColor', 'ContrastColor', 'LockedPalette'].map(part => 'outfitPreset' + role + part + 'Id'),
  dress: ['dress' + role + 'ColorId'],
  top: ['ColorId', 'PatternId'].map(part => 'top' + role + part).concat(['topFit' + role + 'Id', 'topStyling' + role + 'Id']),
  bottom: ['ColorId', 'PatternId'].map(part => 'bottom' + role + part).concat(['bottomFit' + role + 'Id', 'bottomRise' + role + 'Id']),
  outerwear: ['Color', 'Pattern', 'Fit', 'Opening', 'Styling'].map(part => 'outerwear' + role + part + 'Id'),
  legwear: ['legwear' + role + 'ColorId'], shoes: ['shoes' + role + 'ColorId'],
}[id] || []);

function readGarments(ctx) {
  const { role, duo } = ctx, read = {};
  for (const id of [...MAIN, ...LAYERS]) {
    const fields = garmentKeys(id, role).map(ctx.field), picks = fields.map(readChoice);
    const at = picks.findIndex(pick => pick.item);
    // An empty field is an open one here, even in menus that also own a 隨機 entry.
    const drawn = picks.map((pick, index) => (pick.state === 'random' || !pick.item && !fields[index].value) && index).filter(index => index !== false);
    let state = at >= 0 ? 'on' : drawn.length ? 'random' : 'off';
    // An empty special outfit never draws one, and neither does an empty preset for two people.
    if (state === 'random' && (id === 'special' || id === 'preset' && duo) && fields[0].value !== 'random') state = 'off';
    read[id] = { id, label: GARMENTS[id][0], fields, state, item: picks[at]?.item, key: fields[Math.max(at, 0)].control.key,
      value: fields[Math.max(at, 0)].value, disabled: Boolean(ctx.dedicated) || fields.every(field => field.disabled), drawn: drawn.length === 1 ? drawn[0] : -1 };
  }
  // Which of the drawn kinds the generator really uses (measured in sectionEditor.test.js).
  const chosen = id => read[id].state === 'on';
  const separate = chosen('top') || chosen('bottom');
  const drawn = id => read[id].state === 'random';
  let whole = false;
  if (!WHOLE.some(chosen) && !drawn('special')) {
    const open = duo ? drawn('dress') && !separate && !drawn('preset') : drawn('preset') && read.preset.value !== 'random' && !separate;
    if (open) { whole = true; for (const id of MAIN) if (drawn(id)) read[id].state = 'off'; }
  }
  const lead = WHOLE.find(id => chosen(id)) || WHOLE.find(id => drawn(id) && !separate);
  if (lead) for (const id of MAIN) if (id !== lead && drawn(id)) read[id].state = 'off';
  if (separate) for (const id of WHOLE) if (drawn(id)) read[id].state = 'off';
  if (chosen('special') || drawn('special')) for (const id of LAYERS) if (drawn(id)) read[id].state = 'off';
  return { read, whole };
}

function wearing(ctx, id) {
  const { read } = readGarments(ctx);
  const held = list => list.filter(other => other !== id && read[other].state === 'on' && !read[other].disabled).map(other => read[other]);
  return id === 'special' ? held([...MAIN, ...LAYERS]) : ['preset', 'dress'].includes(id) ? held(MAIN)
    : LAYERS.includes(id) ? held(['special']) : held(WHOLE);
}

function putOn(ctx, id, value) {
  const { controls, role } = ctx;
  const keysOf = ids => ids.flatMap(other => garmentKeys(other, role));
  return previous => {
    const owner = getCompleteLookOwner(previous, controls, role) || previous[garmentKeys('special', role)[0]] === 'random' && 'special';
    let next = { ...previous };
    // Leaving a whole look hands the freed places back to random, so nobody ends up half dressed.
    const free = keys => { for (const key of keys) next[key] = ''; };
    if (LAYERS.includes(id)) {
      if (owner === 'special') { Object.assign(next, clear(controls, keysOf(['special']))); free(keysOf([...MAIN.slice(1), ...LAYERS.filter(other => other !== id)])); }
    } else {
      const others = id === 'special' ? [...MAIN, ...LAYERS] : id === 'top' || id === 'bottom' ? WHOLE : MAIN;
      Object.assign(next, clear(controls, keysOf(others.filter(other => other !== id))));
      if (owner && (id === 'top' || id === 'bottom')) free(keysOf([id === 'top' ? 'bottom' : 'top']));
      if (owner === 'special' && id !== 'special') free(keysOf(LAYERS));
    }
    const keys = garmentKeys(id, role);
    const only = { '@pants': 0, '@skirt': 1 }[value];
    if (value === RANDOM || only !== undefined) {
      keys.forEach((key, index) => { next[key] = only !== undefined && index !== only ? noneOf(find(controls, key)) : id === 'special' || id === 'preset' ? 'random' : ''; });
      return next;
    }
    const key = keys.find(name => find(controls, name).options.some(option => option.id === value));
    if (!key) return previous;
    for (const other of keys) if (other !== key) next[other] = noneOf(find(controls, other));
    return selectControlValue(next, find(controls, key), value, controls);
  };
}

function wardrobe(ctx) {
  const { controls, role, duo, dedicated, locks } = ctx;
  const { read, whole } = readGarments(ctx);
  const owner = getCompleteLookOwner(locks, controls, role);
  const why = id => dedicated === 'card' ? '由角色卡決定' : dedicated ? '由特殊角色決定' : ctx.gestureOwner?.(id)
    || (owner && owner !== id ? '由' + GARMENTS[owner][0] + '決定' : ctx.closeup ? '臉部特寫時用不到' : '目前的設定用不到');
  const rows = [];
  if (whole && !read.preset.disabled && !read.dress.disabled) rows.push({ id: 'whole', label: '整套穿搭', state: 'random', name: '隨機',
    note: duo ? '抽一款連身' : '從套裝和連身抽一款', hint: (duo ? '預設狀態會抽一款連身。' : '預設狀態會從套裝和連身裡抽一款。') + '想要上下身或特殊穿搭，請直接點圖指定。',
    remove: previous => ({ ...previous, ...clear(controls, MAIN.flatMap(id => garmentKeys(id, role))) }) });
  const cats = [];
  const pairKey = 'topBottomPalette' + role + 'Id';
  const palette = (read.top.state !== 'off' || read.bottom.state !== 'off') && locks[pairKey] && locks[pairKey] !== noneOf(find(controls, pairKey))
    ? find(controls, pairKey).options.find(option => option.id === locks[pairKey])?.zh || '隨機' : '';
  for (const id of [...MAIN, ...LAYERS]) {
    const garment = read[id], keys = garmentKeys(id, role);
    const state = garment.disabled ? garment.item ? 'paused' : 'off' : garment.state;
    const group = { id, keys: [...keys, ...garmentFields(id, role)] };
    const shown = visibleWardrobeKeys(group, locks, controls, owner);
    const details = state === 'off' ? [] : garmentFields(id, role).filter(key => (state === 'random' || shown.includes(key))
      && find(ctx.visible || controls, key) && !(palette && /^(top|bottom)[AB]?ColorId$/.test(key)));
    const presetDraw = id === 'preset' && !duo;
    rows.push({ id, label: garment.label, state, item: garment.item, key: garment.key, value: garment.value, name: garment.item?.zh || '隨機',
      note: state === 'random' && garment.drawn >= 0 && keys.length > 1 ? ['只抽褲裝', '只抽裙裝'][garment.drawn] : presetDraw && state === 'random' ? '套裝或連身' : '',
      hint: state === 'random' ? presetDraw ? '每次生成時從套裝和連身裡抽一款。' : '每次生成時抽一款。' : '',
      reason: garment.disabled ? why(id) : '', details, canRandom: true,
      follows: palette && ['top', 'bottom'].includes(id) && state !== 'off' ? palette : '',
      fixedColor: id === 'preset' && garment.item?.meta?.colorMode === 'fixed',
      remove: previous => ({ ...previous, ...clear(controls, keys) }), random: putOn(ctx, id, RANDOM) });
    const sources = garment.fields.map(field => selectSource(field, () => {}));
    const items = sources.flatMap((source, index) => source.items.map(item => keys.length > 1
      ? { ...item, group: ['褲裝', '裙裝'][index] } : item));
    cats.push({ id, label: garment.label, row: id, items, value: garment.state === 'on' ? garment.item?.id : '',
      // A garment covered by a whole look can still be picked: that pick replaces the look.
      reason: garment.disabled && (dedicated || ctx.gestureOwner?.(id) || ctx.closeup || !owner || owner === id) ? why(id) : '',
      randoms: [{ id: RANDOM, zh: '隨機' }, ...(id === 'bottom' ? [{ id: '@pants', zh: '褲裝隨機' }, { id: '@skirt', zh: '裙裝隨機' }] : [])],
      randomOn: garment.state !== 'random' ? '' : id === 'bottom' && garment.drawn >= 0 ? ['@pants', '@skirt'][garment.drawn] : RANDOM,
      pick: value => {
        const drop = wearing(ctx, id);
        const name = items.find(item => item.id === value)?.zh || garment.label + '隨機';
        return { row: id, ask: drop.length ? '用' + quote([name]) + '會拿掉' + quote(drop.map(other => other.item.zh)) + '。' : '', apply: putOn(ctx, id, value) };
      } });
  }
  const all = [...MAIN, ...LAYERS].flatMap(id => [...garmentKeys(id, role), ...garmentFields(id, role)])
    .concat(['completeLookPalette', 'topBottomPalette'].map(name => name + role + 'Id'));
  const open = () => all.filter(key => find(controls, key) && !ctx.isGesturePaused?.(key));
  const blocked = Boolean(dedicated);
  return { rows, cats, name: '加衣物', bulk: [
    { label: '全部改隨機', disabled: blocked, apply: previous => ({ ...previous, ...Object.fromEntries(open().map(key => [key, ctx.defaults[key] ?? ''])) }) },
    { label: '全部拿掉', disabled: blocked, apply: previous => setLockKeysToNone(previous, open(), controls) },
  ] };
}

// The one overall palette that applies to what is worn now.
export function overallPalette(ctx) {
  const { controls, role, locks, dedicated } = ctx;
  if (dedicated) return null;
  const { read } = readGarments(ctx);
  if (read.top.state === 'on' || read.bottom.state === 'on') return 'topBottomPalette' + role + 'Id';
  const owner = getCompleteLookOwner(locks, controls, role);
  if (!owner || owner === 'special' || owner === 'preset' && read.preset.item?.meta?.colorMode === 'fixed') return null;
  return 'completeLookPalette' + role + 'Id';
}

// ---- D 場景 ----
const noImport = { importedWorldSceneMode: 'none', importedWorldSceneLabel: '', importedWorldSceneArchitectureText: '' };
// Choosing a fixed composition empties these; leaving it opens them again.
const FIXED_CAMERA = ['framingId', 'lensId', 'opticalEffectId', 'angleId', 'orbitId'];
function leaveScene(ctx, previous) {
  const { controls } = ctx;
  const fixed = readChoice({ control: find(controls, 'fixedCompositionSetId'), value: previous.fixedCompositionSetId }).item;
  // Ask the real rule which ones this composition owns: sets differ.
  const marked = fixed && set(controls, 'fixedCompositionSetId', fixed.id)({ ...previous, ...Object.fromEntries(FIXED_CAMERA.map(key => [key, 'kept'])) });
  const reopened = fixed ? FIXED_CAMERA.filter(key => marked[key] !== 'kept' && previous[key] === noneOf(find(controls, key))) : [];
  return { ...set(controls, 'fixedCompositionSetId', 'none')(previous), ...noImport, ...Object.fromEntries(reopened.map(key => [key, ''])), sceneAttributeId: '', locationId: noneOf(find(controls, 'locationId')) };
}
export function pickScene(ctx, id) {
  const { controls } = ctx;
  return previous => {
    const left = leaveScene(ctx, previous);
    if (id === RANDOM || SCENE_RANDOM[id]) return { ...left, locationId: '', sceneAttributeId: SCENE_RANDOM[id] || '' };
    if (find(controls, 'fixedCompositionSetId').options.some(option => option.id === id)) {
      // Keep position and background state when they still belong to the new set.
      return set(controls, 'fixedCompositionSetId', id)({ ...previous, ...noImport });
    }
    return set(controls, 'locationId', id)(left);
  };
}
const placeOf = item => ({ 室內: 'indoor', 戶外: 'outdoor', 其他: 'other' })[item.zh.split('：')[0]] || 'other';
const placeName = zh => zh.replace(/^(室內|戶外|其他)：/, '');
function scene(ctx) {
  const { controls, locks, duo, supine } = ctx;
  const source = getSceneEditorSource(locks, controls, supine);
  const locations = locationSource(find(controls, 'locationId'), locks.locationId, false, () => {});
  const fixed = find(controls, 'fixedCompositionSetId');
  const reason = supine ? '由仰躺的支撐面決定' : ctx.captured ? '由觀察式抓拍決定' : '';
  const place = locations.items.find(item => item.id === locks.locationId);
  const row = { id: 'scene', label: '場景', kind: source.id, canRandom: true, reason,
    remove: previous => leaveScene(ctx, previous), random: pickScene(ctx, RANDOM) };
  if (source.id === 'fixed') Object.assign(row, { label: '固定構圖場景', state: 'on', name: source.name, item: fixed.options.find(item => item.id === locks.fixedCompositionSetId),
    details: getFixedSceneDetailKeys(ctx.fixedSet, controls, Boolean(ctx.fixed)) });
  else if (source.id === 'imported') Object.assign(row, { label: '場景建模', state: 'on', name: source.name });
  else if (place) Object.assign(row, { state: 'on', name: placeName(place.zh), item: colorOutdoorWall(place, resolveWallColor(locks)), label: SCENE_NAMES[placeOf(place)] });
  else if (locks.locationId && locks.locationId !== 'random') Object.assign(row, { state: 'off', name: '' });
  else Object.assign(row, { state: 'random', name: '隨機', note: SCENE_NAMES[locks.sceneAttributeId] ? '只抽' + SCENE_NAMES[locks.sceneAttributeId] : '', hint: '每次生成時抽一個地點。' });
  if (reason) row.state = row.state === 'on' ? 'paused' : 'off';
  const rows = [row];
  const ordinary = source.id === 'space' ? place?.id : '';
  const drawn = row.state === 'random';
  const cats = Object.entries(SCENE_NAMES).map(([id, label]) => ({ id, label, row: 'scene', wide: true, reason, value: ordinary,
    items: locations.items.filter(item => placeOf(item) === id).map(item => ({ ...item, zh: placeName(item.zh) })),
    randoms: [{ id: '@' + id, zh: label + '隨機' }], randomOn: drawn && locks.sceneAttributeId === id ? '@' + id : '',
    pick: value => ({ row: 'scene', apply: pickScene(ctx, value) }) }));
  if (!duo) cats.push({ id: 'fixed', label: '固定構圖場景', row: 'scene', wide: true, reason, value: source.id === 'fixed' ? locks.fixedCompositionSetId : '',
    items: fixed.options.filter(item => item.zh !== '全無'), randoms: [], pick: value => ({ row: 'scene', apply: pickScene(ctx, value) }) });
  cats.push({ id: 'world', label: '場景建模', row: 'scene', reason, items: [], randoms: [], panel: 'world', value: '' });
  const light = [['lightingId', '環境光'], ['lightDirectionId', '人物受光']];
  for (const [key, label] of light) {
    const field = ctx.field(key);
    rows.push({ ...entry(field, { id: key, label }), remove: set(controls, key, noneOf(find(controls, key))), random: set(controls, key, '') });
    cats.push(gallery(field, { id: key, label, row: key, wide: true, pick: simplePick(ctx, key, key) }));
  }
  const text = locks.zImageVisibleTextEnabled && locks.zImageVisibleTextContent;
  rows.push({ id: 'text', label: '畫面文字', state: text ? supine ? 'paused' : 'on' : 'off', name: text || '', glyph: '字', canRandom: false,
    reason: supine ? '仰躺構圖用不到' : '', note: '只寫進 Z-Image', remove: previous => ({ ...previous, zImageVisibleTextEnabled: false }) });
  cats.push({ id: 'text', label: '畫面文字', row: 'text', items: [], randoms: [], panel: 'text', reason: supine ? '仰躺構圖目前不使用畫面文字，原設定保留。' : '' });
  const lights = () => light.map(([key]) => key).filter(key => !ctx.field(key).disabled);
  return { rows, cats, name: '加場景或光線', bulk: [
    { label: '全部改隨機', apply: previous => ({ ...(reason ? previous : pickScene(ctx, RANDOM)(previous)), ...Object.fromEntries(lights().map(key => [key, ''])) }) },
    { label: '全部拿掉', apply: previous => ({ ...(reason ? previous : leaveScene(ctx, previous)), ...clear(controls, lights()) }) },
  ] };
}

// ---- E 攝影 ----
export const CAMERA = { framingId: '景別', angleId: '俯仰角度', orbitId: '環繞角度', lyingCameraId: '躺姿機位', lensId: '焦段', apertureId: '光圈景深',
  shutterId: '快門動態', opticalEffectId: '光學效果', styleId: '攝影風格', filmId: '底片與相機' };
function photography(ctx) {
  const { controls, camera, duo } = ctx;
  const fields = camera.groups.flatMap(group => group.fields.map(field => ({ ...field, group: group.id })));
  const rows = [], cats = [];
  for (const field of fields) {
    const key = field.control.key;
    if (!CAMERA[key]) continue;
    const label = CAMERA[key], managed = field.management;
    const named = item => ({ ...item, zh: getCameraControlDisplayLabel(key, item) + (item.meta?.caution ? ' △' : '') });
    const extra = key === 'framingId' ? fields.filter(other => other.subjectFraming) : [];
    const why = managed?.reason?.replace(/。$/, '') || (ctx.closeup ? '臉部特寫時用不到' : ctx.captured ? '由觀察式抓拍決定' : '目前的設定用不到');
    // A managed field shows a neutral value; keep the person's own pick on its paused row.
    const kept = managed && readChoice({ control: find(controls, key), value: ctx.locks[key] }).item;
    const row = entry(field, { id: key, label, name: managed && (kept?.zh || (managed.value === '全無' ? '不使用' : managed.value)), reason: why });
    const item = managed ? kept : row.item;
    rows.push({ ...row, after: managed && ctx.fixedSet && !kept ? '換成其他場景後會回到隨機。' : '', item: item && named(item), name: item ? named(item).zh : row.name, extra: field.disabled ? [] : extra,
      glyph: key === 'styleId' && item?.id === 'capture-owned' ? '攝' : undefined,
      note: extra.filter(other => !other.disabled && other.value).map(other => other.control.options.find(option => option.id === other.value)?.zh).filter(Boolean).join('・'),
      hint: field.control.helpText, remove: set(controls, key, noneOf(find(controls, key))), random: set(controls, key, readChoice(field).random ?? '') });
    const cat = gallery(field, { id: key, label, row: key, text: key === 'lyingCameraId', reason: field.disabled ? why : '', pick: simplePick(ctx, key, key) });
    cats.push({ ...cat, items: cat.items.map(named) });
  }
  if (duo) {
    const studio = readStudio(ctx.locks.duoStudio) || {};
    const used = Object.keys(cameraFields).filter(key => studio[key]);
    const layout = cameraFields.layout[1][studio.layout];
    const drop = previous => {
      const rest = readStudio(Object.fromEntries(Object.entries(readStudio(previous.duoStudio) || {}).filter(([key]) => !Object.hasOwn(cameraFields, key))));
      return { ...previous, duoStudio: rest };
    };
    rows.unshift({ id: 'duoComposition', label: '雙人構圖', glyph: '構', state: used.length ? ctx.captured ? 'paused' : 'on' : 'off', canRandom: false, studio: true,
      name: layout?.[0] || used.map(key => cameraFields[key][1][studio[key]][0]).join('・'), reason: ctx.captured ? '由觀察式抓拍決定' : '', remove: drop });
    cats.unshift({ id: 'duoComposition', label: '雙人構圖', row: 'duoComposition', text: true, randoms: [], value: studio.layout,
      items: Object.entries(cameraFields.layout[1]).map(([id, [zh, en]]) => ({ id, zh, en })),
      pick: id => ({ row: 'duoComposition', apply: previous => ({ ...previous, duoStudio: readStudio({ ...previous.duoStudio, layout: id }) }) }) });
  }
  const framing = SUBJECT_FRAMING_CONTROLS.map(control => control.key);
  const act = (ids, none) => previous => {
    const keys = camera.groups.filter(group => ids.includes(group.id)).flatMap(group => group.actionKeys).filter(key => CAMERA[key]);
    return none ? setLockKeysToNone(previous, ids.includes('composition') ? [...keys, ...framing] : keys, controls)
      : randomizeLockKeys(previous, keys, ctx.defaults, controls);
  };
  return { rows, cats, name: '加攝影設定', bulk: [['全部', ['composition', 'optics', 'look']], ['構圖', ['composition']], ['鏡頭', ['optics']]].flatMap(([label, ids]) =>
    [{ label: label + '改隨機', apply: act(ids) }, { label: label + '拿掉', apply: act(ids, true) }]) };
}

// ---- B 姿態 ----
const POSES = { standing: '站姿', squatting: '蹲姿', sitting: '坐姿', kneeling: '跪姿', lying: '躺姿', none: '上身互動' };
const PART_NAMES = { gesture: '手勢', prop: '道具', expression: '表情', head: '頭部', gaze: '眼神' };
const headPick = (ctx, model, code) => {
  const card = headCards.find(item => item.code === code), { head, gaze } = model.state;
  return { ...(!head.locked && { head: { id: quick[0].id, ...card.pose(frameSign(ctx.locks, ctx.action) || -1), reference: code, studio: true } }),
    ...(card.eye != null && !gaze.locked && { gaze: { id: directions[card.eye].id, studio: true } }) };
};
export function performanceOf(ctx) {
  const role = ctx.role || 'single', catalog = catalogFor(ctx.controls);
  return { role, catalog, model: modelFor(ctx.locks, role, catalog, { action: ctx.action, fixed: ctx.fixed }) };
}
// The detail panel copies source text. Resolve the selected variant before
// displaying it, without drawing a new outfit, color or free hand.
function gestureDetail(ctx, model) {
  const option = model.item.gesture;
  const selected = model.active.gesture;
  if (!selected || !option?.code) return option;
  if (!option.original) {
    const en = selectedGesturePhrase(option, selected, model.rules.gesture);
    const zh = option.code === 'B05' && selected.cheekSide === 'palm' ? '掌心貼臉頰' : option.zh;
    return en ? { ...option, zh, en } : option;
  }
  if (!ctx.duo && option.id === ADJUST_TOP_GESTURE_ID) {
    const field = adjustTopField(ctx.locks, ctx.controls, ctx.action);
    if (field) return withAdjustedTop(option, field.profile.action, field.item.en);
  }
  if (!ctx.duo && isSkirtLiftGesture(option.id)) {
    const field = underlayerField(ctx.locks, ctx.controls, 'gestureId');
    if (field) return describeRevealGesture(option, field.item, field.host);
  }
  return option;
}

function pose(ctx) {
  const { controls, locks, duo } = ctx;
  const { role, catalog, model } = performanceOf(ctx);
  const { state, item, paused, rules } = model;
  const context = { action: ctx.action, fixed: ctx.fixed };
  const change = patch => previous => changeModel(previous, role, patch, catalog);
  const rows = [], cats = [];
  if (duo) {
    const studio = readStudio(locks.duoStudio) || {}, action = duoActions.find(entry => entry.id === studio.action);
    const update = patch => previous => ({ ...previous, duoStudio: readStudio({ ...previous.duoStudio, ...patch }) });
    rows.push({ id: 'duoAction', label: '雙人動作', shared: true, studio: true, glyph: '雙', state: action ? 'on' : 'off', item: action, name: action?.zh || '', note: '兩人共用',
      canRandom: true, randomLabel: '換一個', remove: update({ action: '' }), random: update({ action: alternative(duoActions.map(entry => entry.id), studio.action) }) });
    cats.push({ id: 'duoAction', label: '雙人動作', row: 'duoAction', shared: true, text: true, items: duoActions, randoms: [], value: studio.action, pick: id => ({ row: 'duoAction', apply: update({ action: id }) }) });
  } else {
    const field = ctx.field('specifiedActionId');
    const chosen = field.control.options.find(option => option.id === locks.specifiedActionId && !['none', 'random'].includes(option.id));
    const reason = ctx.actionPause || '';
    rows.push({ id: 'specifiedActionId', label: '動作', item: chosen, name: chosen?.zh || '隨機', reason, canRandom: true, hint: chosen ? chosen.descriptionZh : '每次生成時抽一款。',
      state: locks.specifiedActionId === 'random' ? reason ? 'off' : 'random' : chosen ? reason ? 'paused' : 'on' : 'off',
      remove: previous => ({ ...set(controls, 'specifiedActionId', 'none')(previous), actionPoseCardId: '' }), random: set(controls, 'specifiedActionId', 'random') });
    cats.push({ id: 'specifiedActionId', label: '動作', row: 'specifiedActionId', tall: true, reason: ctx.actionLocked || '', value: chosen?.id,
      items: field.control.options.filter(option => option.id.startsWith('specified-')).map(option => ({ ...option, group: POSES[option.baseId] })),
      randoms: [{ id: RANDOM, zh: '隨機' }, ...(field.control.options.some(option => option.id === 'any') ? [{ id: 'any', zh: '任意' }] : [])],
      randomOn: locks.specifiedActionId === 'random' ? RANDOM : locks.specifiedActionId === 'any' ? 'any' : '',
      pick: id => ({ row: 'specifiedActionId', apply: set(controls, 'specifiedActionId', id === RANDOM ? 'random' : id) }) });
  }
  // A gesture needs a pose with a free hand; without one, offer it with the standing pose.
  const needsPose = !duo && !ctx.fixed && !ctx.actionPause && (!locks.specifiedActionId || locks.specifiedActionId === 'none');
  const standing = needsPose && getSpecifiedAction({ ...locks, specifiedActionId: STANDING }, { cameraControls: controls });
  const reasonFor = (part, id) => {
    const locked = { ...locks, ...(part === 'gesture' && standing && { specifiedActionId: STANDING }), performance: { version: 2, [role]: { ...state, [part]: { id } } } };
    return modelFor(locked, role, catalog, part === 'gesture' && standing ? { ...context, action: standing } : context).rules[part].reason || '';
  };
  const mood = moodFor(state.gaze), direction = directions.find(entry => entry.id === state.gaze.id);
  const heads = headReferences(locks, context, model);
  for (const part of PARTS) {
    const own = state[part], locked = Boolean(own.locked);
    let picture = part === 'gesture' ? gestureDetail(ctx, model) : item[part], name = picture?.zh;
    if (part === 'gaze') { picture = mood; name = [mood?.zh, direction?.zh || !['none', 'random', ''].includes(own.id) && item.gaze?.zh].filter(Boolean).join('・'); }
    if (part === 'head') picture = heads.items.find(entry => entry.id === heads.value) || picture;
    if (['gesture', 'prop'].includes(part) && picture) picture = { ...picture, ...performancePicture(part, picture, own) };
    if (part === 'expression' && picture?.code) picture = { ...picture, image: undefined, atlasVariant: own.strength || 'natural' };
    const drawn = own.id === 'random' && !(part === 'gaze' && mood), empty = part === 'gaze' ? own.id === 'none' && !mood : !own.id || own.id === 'none';
    const blocked = paused[part];
    const canRandom = part !== 'gaze' && (role === 'single' || part !== 'expression');
    rows.push({ id: part, label: PART_NAMES[part], part, item: empty || drawn ? undefined : picture, name: drawn ? '隨機' : part === 'head' && picture?.zh || name || '自訂',
      state: empty ? 'off' : blocked ? 'paused' : drawn ? 'random' : 'on', reason: blocked || '', locked, lockable: true, canRandom, hint: drawn ? '每次生成時抽一款。' : '',
      lock: change({ [part]: { locked: !locked } }), remove: change({ [part]: part === 'gaze' ? { id: 'none', moodId: null } : { id: 'none' } }), random: change({ [part]: { id: 'random', ...(part === 'gaze' && { moodId: null }) } }) });
    const base = { id: part, label: PART_NAMES[part], row: part, part, value: '', randoms: canRandom ? [{ id: RANDOM, zh: '隨機' }] : [], randomOn: drawn ? RANDOM : '',
      lockedName: locked && !empty ? name : '' };
    const managed = ['由動作決定', '雙人互動已指定此部位'].includes(rules[part].reason) ? rules[part].reason : '';
    if (part === 'head') Object.assign(base, { items: heads.items, value: heads.value, lockedName: locked && state.gaze.locked ? name : '' });
    else if (part === 'gaze') Object.assign(base, { items: moods, value: own.moodId || '', gaze: true });
    else Object.assign(base, { value: own.id, items: catalog[part].filter(option => !['none', 'random'].includes(option.id)).map(option => {
      const reason = managed ? '' : reasonFor(part, option.id);
      return { ...option, ...(part === 'expression' && option.code ? { image: undefined, atlasVariant: option.id === own.id && own.strength || 'natural' } : performancePicture(part, option, own)), reason };
    }) });
    base.reason = managed;
    base.pick = id => {
      if (base.lockedName) return { row: part, blocked: '「' + base.lockedName + '」已鎖定，先解鎖才能換。' };
      const drop = id === RANDOM;
      const patch = drop ? { [part]: { id: 'random', ...(part === 'gaze' && { moodId: null }) } } : part === 'gaze' ? { gaze: { moodId: id, studio: true } }
        : part === 'head' ? headPick(ctx, model, id) : { [part]: { id } };
      const apply = change(patch);
      if (part === 'gesture' && standing && !drop) return { row: part, ask: '手勢要搭配動作。一起加上「自然站姿」嗎？', yes: '一起加上',
        apply: previous => apply(set(controls, 'specifiedActionId', STANDING)(previous)) };
      return { row: part, apply };
    };
    cats.push(base);
  }
  const open = PARTS.filter(part => !state[part].locked);
  const built = { rows, cats, name: '加動作或神情', bulk: [
    { label: '沒鎖的改隨機', apply: previous => {
      if (ctx.pool === 'classic' && role === 'single') return changeModel(previous, role, Object.fromEntries(open.map(part => [part, { id: 'random' }])), catalog, 'classic');
      return randomPerformance(previous, role, catalog, context);
    } },
    { label: '沒鎖的拿掉', apply: change(Object.fromEntries(open.map(part => [part, part === 'gaze' ? { id: 'none', moodId: null } : { id: 'none' }]))) },
  ] };
  // 特殊穿搭的配件互動併在道具欄;雙人、專屬角色、固定場景與抓拍不提供。
  if (duo || ctx.fixed || ctx.captured || ctx.dedicated) return built;
  return withAccessoryPoses(ctx, built, { clearProp: change({ prop: { id: 'none' } }),
    addStanding: (previous, id) => set(controls, 'specifiedActionId', id)(previous) });
}

const BUILD = { character, wardrobe, scene, photography, pose };
export function buildSection(section, ctx) {
  const context = { ...ctx, itemName: (key, id) => find(ctx.controls, key)?.options.find(option => option.id === id)?.zh || '' };
  const model = BUILD[section](context);
  const listed = model.rows.filter(row => row.state !== 'off');
  return { ...model, rows: model.rows, listed, unused: model.rows.filter(row => row.state === 'off') };
}

// Where a sidebar thumbnail or an old field key opens the editor.
export function rowForKey(model, key) {
  if (!key) return '';
  const known = model.rows.find(row => row.id === key || row.key === key || row.details?.includes(key));
  if (known) return known.id;
  if (['location', 'locationId', 'fixedCompositionSetId', 'importedScene'].includes(key)) return model.rows.some(row => row.id === 'scene') ? 'scene' : '';
  const garment = Object.keys(GARMENTS).find(id => GARMENTS[id].slice(1).some(prefix => new RegExp('^' + prefix + '[AB]?Id$').test(key)));
  return garment && model.rows.some(row => row.id === garment) ? garment : '';
}

// Directions and targets a gaze can take now, tried against the real rules.
export function gazeTargets(ctx) {
  const { role, catalog, model } = performanceOf(ctx), context = { action: ctx.action, fixed: ctx.fixed };
  const targets = [];
  if (model.state.gaze.locked) return targets;
  for (const option of [...catalog.gaze, ...extras]) {
    if (!/^(X0[1-6]|Y0[1-7]|Z0[13456]|P0[12])$/.test(option.code)) continue;
    if (option.code === 'P01' && targets.some(target => target.code.startsWith('Y'))) continue;
    const tried = changeModel(ctx.locks, role, { gaze: { id: option.id } }, catalog);
    if (!modelFor(tried, role, catalog, context).paused.gaze) targets.push({ ...option, zh: option.code === 'Z01' ? '看向對方' : option.zh });
  }
  if (role !== 'single') targets.push({ ...extras.find(option => option.code === 'P03'), disabled: mutualGaze(ctx.locks, catalog, context) === ctx.locks });
  return targets;
}
export const lookAt = (ctx, id) => {
  const { role, catalog, model } = performanceOf(ctx);
  return id === 'look-mutual' ? previous => mutualGaze(previous, catalog, { action: ctx.action, fixed: ctx.fixed })
    : previous => changeModel(previous, role, { gaze: { id, studio: true, ...(id === 'look-held' && { targetId: model.state.prop.id }) } }, catalog);
};
// Any other detail of one performance part.
export const tunePart = (ctx, patch) => {
  const { role, catalog } = performanceOf(ctx);
  return previous => changeModel(previous, role, patch, catalog);
};
export function headPose(ctx, axis, value) {
  const { model } = performanceOf(ctx);
  return { head: { ...(model.rules.head.angles ? {} : { id: quick[0].id }), [axis]: value, reference: null, studio: true } };
}
export function headPair(ctx, pair) {
  const { state } = performanceOf(ctx).model;
  return { ...(!state.head.locked && { head: { ...pair.head, studio: true } }), ...(!state.gaze.locked && { gaze: { ...pair.gaze, studio: true } }) };
}
