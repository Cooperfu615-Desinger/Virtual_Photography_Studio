// 主畫面草圖的規則：抽一組、固定、放開。全部呼叫產品現有的引擎與分區規則，不改它們。
import { createEmptyLocks, generatePrompts, getLockControls } from '../../../webapp/src/lib/engine.js';
import { buildSection } from '../../../webapp/src/features/page1/sectionEditor.js';
import { selectControlValue } from '../../../webapp/src/features/page1/controlSelection.js';
import { transitionPage1Locks } from '../../../webapp/src/features/page1/lockTransitions.js';
import { randomizeLockKeys } from '../../../webapp/src/lib/page1SectionRandom.js';
import { buildAllNoneLocks } from '../../../webapp/src/features/page1/page1Selectors.js';
import { getSpecifiedAction } from '../../../webapp/src/lib/engine/specifiedActions.js';

export const controls = getLockControls([]);
export const empty = createEmptyLocks();
const byKey = new Map(controls.map(control => [control.key, control]));
const isNone = option => !option || ['全無', '無額外表情'].includes(option.zh) || option.id === 'none';
export const option = (key, id) => { const found = byKey.get(key)?.options?.find(item => item.id === id); return isNone(found) || found.id === 'random' || found.zh === '隨機' ? null : found; };
const noneId = key => byKey.get(key)?.options?.find(item => ['全無', '無額外表情'].includes(item.zh))?.id ?? 'none';

const row = (id, label, keys, details = [], more = {}) => ({ id, label, keys, details, ...more });
export const SECTIONS = [
  { id: 'A', name: '人物設定', rows: [row('characterProfileId', '角色卡', ['characterProfileId'], [], { manual: 1 }), row('specialSubjectId', '特殊角色', ['specialSubjectId'], [], { manual: 1 }),
    row('bodyType', '體態', ['bodyTypeId']), row('facialFeatures', '五官', ['facialFeaturesId']), row('skinDetails', '膚質', ['skinDetailsId']),
    row('hairstyle', '頭髮', ['hairstyleId'], ['hairColorId', 'hairStylingStateId'])] },
  { id: 'B', name: '神情姿態', rows: [row('specifiedActionId', '動作', ['specifiedActionId'], [], { manual: 1 }), row('gesture', '手勢', ['gestureId'], [], { manual: 1 }),
    row('prop', '道具', ['propId'], [], { manual: 1 }), row('expression', '表情', ['expressionId']), row('head', '頭部', ['headPostureId'], [], { manual: 1 }), row('gaze', '眼神', ['gazeId'], [], { manual: 1 })] },
  { id: 'C', name: '穿搭設定', rows: [
    row('special', '特殊穿搭', ['specialOutfitId'], [], { main: 1, quiet: 1 }),
    row('preset', '套裝', ['outfitPresetId'], ['outfitPresetPrimaryColorId', 'outfitPresetContrastColorId', 'outfitPresetLockedPaletteId'], { main: 1, quiet: 1 }),
    row('dress', '連身', ['dressId'], ['dressColorId'], { main: 1, quiet: 1 }),
    row('top', '上身', ['topId'], ['topColorId', 'topPatternId', 'topFitId', 'topStylingId'], { main: 1, quiet: 1 }),
    row('bottom', '下身', ['pantsId', 'skirtId'], ['bottomColorId', 'bottomPatternId', 'bottomFitId', 'bottomRiseId'], { main: 1, quiet: 1 }),
    row('outerwear', '外套', ['outerwearId'], ['outerwearColorId', 'outerwearPatternId', 'outerwearFitId', 'outerwearOpeningId', 'outerwearStylingId']),
    row('legwear', '襪類', ['legwearId'], ['legwearColorId']), row('shoes', '鞋款', ['shoesId'], ['shoesColorId']),
    ...[['headAccessory', '頭飾'], ['eyewear', '眼鏡'], ['earrings', '耳環'], ['neckAccessory', '頸飾'], ['waistAccessory', '腰飾']]
      .map(([id, label]) => row(id, label, [id + 'Id'], [id + 'ColorId', id + 'PlacementId'].filter(key => byKey.has(key)), { plain: 1 }))] },
  { id: 'D', name: '場景環境', rows: [row('scene', '場景', ['locationId'], [], { wide: 1 }), row('lightingId', '環境光', ['lightingId'], [], { wide: 1 }), row('lightDirectionId', '人物受光', ['lightDirectionId'], [], { wide: 1 })] },
  { id: 'E', name: '攝影成像', rows: [['framingId', '景別'], ['angleId', '俯仰角度'], ['orbitId', '環繞角度'], ['lensId', '焦段'], ['apertureId', '光圈景深'], ['shutterId', '快門動態'], ['opticalEffectId', '光學效果'], ['styleId', '攝影風格'], ['filmId', '底片與相機']]
    .map(([key, label]) => row(key, label, [key])) },
];
export const ROWS = SECTIONS.flatMap(section => section.rows.map(item => ({ ...item, section: section.id })));
const WARDROBE = ROWS.filter(item => item.section === 'C' && !item.plain);

const settle = (previous, next) => transitionPage1Locks({ previousLocks: previous, candidateLocks: next, lockControls: controls, activeLibrary: [] });
const context = locks => ({ controls, locks, role: '', duo: false, defaults: empty, dedicated: '', action: getSpecifiedAction(locks, { cameraControls: controls }), fixed: null,
  field: key => ({ control: byKey.get(key), value: locks[key], disabled: false }) });

// 這次抽到什麼：只列引擎真的用進這一組的項目（連身時選取資料仍帶有上身，但不會寫進 Prompt）。
export function readDraw(prompt) {
  const used = new Set(Object.values(prompt.structured || {}).flat().map(item => item?.id).filter(Boolean));
  const found = {};
  for (const item of ROWS) for (const key of item.keys) {
    const picked = option(key, prompt.selection[key]);
    if (!picked || !(used.has(picked.id) || item.section === 'B')) continue;
    found[item.id] = { key, id: picked.id, zh: picked.zh, en: picked.en, details: item.details.map(detail => ({ key: detail, value: prompt.selection[detail], item: option(detail, prompt.selection[detail]) })) };
  }
  // 連身、套裝、特殊穿搭是整套，底下的上下身只是候補。
  if (found.special || found.preset || found.dress) { delete found.top; delete found.bottom; }
  return found;
}
export const pinnedOf = locks => Object.fromEntries(ROWS.flatMap(item => { const key = item.keys.find(name => option(name, locks[name])); return key ? [[item.id, locks[key]]] : []; }));
// 使用者指定「不要」的項目（預設就是全無的不算）。
export const refusedOf = locks => ROWS.filter(item => !item.manual && !pinnedOf(locks)[item.id] && item.keys.every(key => locks[key] && locks[key] !== empty[key] && locks[key] === noneId(key))
  && !(item.main && Object.keys(pinnedOf(locks)).some(id => WARDROBE.some(other => other.main && other.id === id))));

export function draw(locks, previous) {
  const [prompt] = generatePrompts(1, locks, [], { writingVersions: true, excludePreviousSelection: previous || null });
  return { selection: prompt.selection, found: readDraw(prompt), text: { gpt: prompt.grokPrompt, z: prompt.zImagePrompt, mj: prompt.midjourneyPrompt } };
}
// 固定：連同這次抽到的顏色、版型一起留下。
export function pin(locks, id, found) {
  const item = ROWS.find(entry => entry.id === id), got = found[id];
  if (!got) return locks;
  // 手勢、道具要搭配動作；動作還在隨機時，連這組的動作一起固定。
  if (['gesture', 'prop'].includes(id) && found.specifiedActionId && !option('specifiedActionId', locks.specifiedActionId)) locks = pin(locks, 'specifiedActionId', found);
  let next;
  if (item.section === 'C' && !item.plain) next = buildSection('wardrobe', context(locks)).cats.find(cat => cat.id === id).pick(got.id).apply(locks);
  else if (id === 'expression') next = buildSection('pose', context(locks)).cats.find(cat => cat.id === id).pick(got.id).apply(locks);
  else next = selectControlValue(locks, byKey.get(got.key), got.id, controls);
  next = settle(locks, next);
  for (const detail of got.details) next = settle(next, { ...next, [detail.key]: detail.value || noneId(detail.key) }); // 沒有圖案也是結果的一部分
  return next;
}
export function unpin(locks, id) {
  const item = ROWS.find(entry => entry.id === id);
  const reset = keys => Object.fromEntries(keys.map(key => [key, empty[key] ?? '']));
  let next = { ...locks, ...reset([...item.keys, ...item.details]) };
  if (id === 'expression') next = buildSection('pose', context(locks)).cats.find(cat => cat.id === id).pick('@random').apply(locks);
  if (item.main) {
    // 沒有任何主要衣物被固定時，整套穿搭回到預設抽法。
    const rest = WARDROBE.filter(other => other.main && other.id !== id && other.keys.some(key => option(key, locks[key])));
    if (!rest.length) next = { ...next, ...reset(WARDROBE.filter(other => other.main).flatMap(other => [...other.keys, ...other.details])) };
    else next = { ...next, ...reset([...item.keys, ...item.details]) };
  }
  return settle(locks, next);
}
export const allNone = locks => settle(locks, { ...buildAllNoneLocks(controls, locks), captureMode: 'standard' });
export const allRandom = locks => settle(locks, randomizeLockKeys({ ...locks, captureMode: 'standard' }, controls.map(control => control.key), createEmptyLocks(), controls));
export function allow(locks, ids) {
  const refused = refusedOf(locks).filter(item => ids.includes(item.id));
  const next = { ...locks };
  for (const item of refused) for (const key of [...item.keys, ...item.details]) next[key] = empty[key] ?? '';
  return settle(locks, next);
}
