// Manual underlayers reference existing wardrobe IDs, including their historical names.
import { midjourneyItemName } from './midjourneyNaturalPrompt.js';
import { bottomRiseConflict } from './bottomRiseCompatibility.js';
import { isFullyClosedOpening, closedInnerLayerIsVisible } from './outerwearClosure.js';
import { getSpecifiedAction } from './specifiedActions.js';
import { ADJUST_TOP_GESTURE_ID, applicableGestureOptions, isRaisedTopHemGesture, raisedTopHemText, UNDERBUST_TEE_GESTURE_ID, UNDERBUST_TEE_LABEL, UNDERBUST_TEE_NAME, WAISTBAND_LIFT_GESTURE_ID } from './gazeGesture.js';
import { isUnderbustIncompatibleStyle } from './underbustTopFit.js';
import { phoneCaptureStatus } from './phoneCapture.js';
import { isSkirtLiftGesture, skirtLiftText, skirtUnderlayerProfile } from './skirtUnderlayers.js';

export const THIGH_RISE = Object.freeze({
  id: 'lowered-to-thighs', zh: '外褲褪至大腿',
  en: 'pulled down with the entire outer waistband resting at mid-thigh, halfway between her hips and knees',
  meta: { randomEligible: false },
});

// Describe the visible fronts in the raised-hem state. The catalog continues
// to describe the complete items for ordinary wardrobe and character reference.
const upperFronts = new Map(Object.entries({
  '比基尼上身:30': 'triangular bikini cups in smooth swim fabric',
  '運動型內衣:32': 'sports bra front in smooth stretch jersey with an elastic underband',
  '蕾絲胸罩:31': 'lace bra cups with floral lace and scalloped edges',
  '小三角細繩比基尼上身:44': 'small triangular bikini cups in smooth swim fabric',
  '小罩杯細帶蕾絲胸罩:43': 'paired X-shaped pasties made of crossed opaque fabric strips',
  '創可貼造型胸貼:45': 'paired small bandage-shaped fabric pasties',
  '棉質細肩背心:7': 'ribbed cotton camisole fabric across her chest',
}).map(([id, text]) => ['wardrobe:上身-tops:' + id, text]));
const upper = {
  itemKey: 'topUnderlayerId', colorKey: 'topUnderlayerColorId', hostKey: 'topId', paletteKey: 'topColorId',
  ids: [...upperFronts.keys()],
};
export const upperUnderlayerFront = item => upperFronts.get(item?.id) || '';
const lower = {
  itemKey: 'bottomUnderlayerId', colorKey: 'bottomUnderlayerColorId', hostKey: 'pantsId', paletteKey: 'bottomColorId',
  ids: ['比基尼下身:23','蕾絲丁字褲:8','蕾絲內褲:7','窄前片細繩蕾絲丁字褲:31','窄前片細繩比基尼下身:32']
    .map(id => 'wardrobe:褲裝-pants:' + id),
};
const waistbandBottoms = new Map([
  ['wardrobe:褲裝-pants:比基尼下身:23', { zh: '比基尼', name: 'string-tie bikini bottoms', sides: 'thin side strings' }],
  ['wardrobe:褲裝-pants:蕾絲丁字褲:8', { zh: '蕾絲丁字褲', name: 'lace string thong bottoms', sides: 'thin side strings' }],
  ['wardrobe:褲裝-pants:蕾絲內褲:7', { zh: '內褲', name: 'cotton briefs', sides: 'sides of the waistband' }],
]);
const waistband = {
  itemKey: 'waistbandBottomId', colorKey: 'waistbandBottomColorId',
  hostKey: 'pantsId', paletteKey: 'bottomColorId', ids: [...waistbandBottoms.keys()],
};
const adjustableTops = new Map([
  ['wardrobe:上身-tops:比基尼上身:30', { zh: '比基尼', name: 'triangle bikini top', action: 'With one hand she pinches the edge of one triangular cup and shifts it into place on her' }],
  ['wardrobe:上身-tops:運動型內衣:32', { zh: '內衣', name: 'sports bra', action: 'With one hand she gently smooths the fabric over one cup of her' }],
  ['wardrobe:上身-tops:蕾絲胸罩:31', { zh: '胸罩', name: 'lace bra', action: 'With one hand she draws a single strap down from her shoulder while adjusting her' }],
]);
const adjustTop = {
  itemKey: 'adjustTopId', colorKey: 'adjustTopColorId',
  hostKey: 'topId', paletteKey: 'topColorId', ids: [...adjustableTops.keys()],
};
// Only the original tee and the instruction to use C are local choices.
// The other four point to existing garments, with short names for the pose.
const underbustTops = new Map([
  ['tee', { zh: UNDERBUST_TEE_LABEL, name: UNDERBUST_TEE_NAME, local: true }],
  ['wardrobe:上身-tops:短袖上衣:4', { zh: '短袖緊身上衣', name: 'tight-fitting short-sleeved top', grip: 'fitted-hem' }],
  ['wardrobe:上身-tops:坦克背心:10', { zh: '坦克背心', name: 'tank top' }],
  ['wardrobe:上身-tops:蕾絲胸罩:31', { zh: '蕾絲胸罩', name: 'lace bra', grip: 'band' }],
  ['wardrobe:上身-tops:比基尼上身:30', { zh: '比基尼', name: 'triangle bikini top', grip: 'cups' }],
  ['wardrobe', { zh: '不指定', name: 'top', local: true }],
]);
const underbustTop = {
  itemKey: 'underbustTopId', colorKey: 'underbustTopColorId',
  hostKey: 'topId', paletteKey: 'topColorId', ids: [...underbustTops.keys()],
};
const slots = [upper, lower, waistband, adjustTop, underbustTop];
export const underlayerKeys = slots.flatMap(slot => [slot.itemKey, slot.colorKey]);
export const isRevealGesture = id => isRaisedTopHemGesture(id) || isSkirtLiftGesture(id);
const options = (controls, key) => controls.find(c => c.key === key)?.options || [];
const selected = (controls, key, id) => options(controls, key).find(o => o.id === id);
function hasGarmentOwner(locks, controls, key) {
  if (locks[key] === 'random') return true;
  const item = selected(controls, key, locks[key]);
  return Boolean(item?.en && item.zh !== '全無');
}
function allowsManualGarmentGesture(locks, controls) {
  return locks.subjectCount === '1' && locks.captureMode !== 'observation'
    && ![locks.characterProfileId, locks.specialSubjectId, locks.fixedCompositionSetId].some(id => id && id !== 'none')
    && !['dressId', 'outfitPresetId', 'specialOutfitId'].some(key => hasGarmentOwner(locks, controls, key));
}

function closedOuterwearHidesTop(locks, controls) {
  const outerwear = selected(controls, 'outerwearId', locks.outerwearId);
  return isFullyClosedOpening(locks.outerwearOpeningId) && outerwear?.zh !== '全無'
    && !closedInnerLayerIsVisible(outerwear);
}

export const UNDERBUST_TEE_PAUSED_KEYS = Object.freeze(['topId', 'topFitId', 'topStylingId', 'topColorId', 'topPatternId']);

export function wardrobeLiftGrip(top) {
  // Undefined is an unresolved random choice in the editor; null is an absent garment.
  if (top === null || top?.zh === '全無' || ['wardrobe:上身-tops:小罩杯細帶蕾絲胸罩:43',
    'wardrobe:上身-tops:創可貼造型胸貼:45', 'wardrobe:上身-tops:高領連身上衣:12'].includes(top?.id)) return '';
  if (['wardrobe:上身-tops:比基尼上身:30', 'wardrobe:上身-tops:小三角細繩比基尼上身:44'].includes(top?.id)) return 'cups';
  if (['wardrobe:上身-tops:蕾絲胸罩:31', 'wardrobe:上身-tops:運動型內衣:32'].includes(top?.id)) return 'band';
  return 'hem';
}

export function liftConflictsWithStyling(style) {
  return isUnderbustIncompatibleStyle(style) || style?.id?.split(':').at(-1) === 'untucked';
}

export function underbustTopField(locks, controls, action) {
  if (locks.gestureId !== UNDERBUST_TEE_GESTURE_ID || closedOuterwearHidesTop(locks, controls)) return null;
  const field = boundGarmentField(locks, controls, action, UNDERBUST_TEE_GESTURE_ID, underbustTop, underbustTops);
  if (!field) return null;
  const useWardrobe = field.item.id === 'wardrobe';
  const top = selected(controls, 'topId', locks.topId);
  const grip = useWardrobe ? wardrobeLiftGrip(top) : field.profile.grip || 'hem';
  const pauseReason = grip ? '' : '手勢暫停，請在 C 區選擇可上拉的上衣。';
  const stylingPaused = useWardrobe && !!grip && liftConflictsWithStyling({ id: locks.topStylingId });
  return { ...field, useWardrobe, grip, pauseReason, stylingPaused };
}

export const WAISTBAND_LIFT_PAUSED_KEYS = Object.freeze([
  'pantsId', 'skirtId', 'bottomFitId', 'bottomRiseId', 'bottomColorId', 'bottomPatternId',
]);

export function waistbandLiftField(locks, controls, action) {
  return boundGarmentField(locks, controls, action, WAISTBAND_LIFT_GESTURE_ID, waistband, waistbandBottoms);
}

export function adjustTopField(locks, controls, action) {
  if (locks.gestureId !== ADJUST_TOP_GESTURE_ID || closedOuterwearHidesTop(locks, controls)) return null;
  return boundGarmentField(locks, controls, action, ADJUST_TOP_GESTURE_ID, adjustTop, adjustableTops);
}

function boundGarmentField(locks, controls, action, gestureId, slot, profiles) {
  if (locks.gestureId !== gestureId || !allowsManualGarmentGesture(locks, controls)) return null;
  const activeAction = action === undefined ? getSpecifiedAction(locks, { cameraControls: controls }) : action;
  if (!applicableGestureOptions(activeAction).some(option => option.id === gestureId)
    || phoneCaptureStatus(locks, activeAction).active) return null;
  const items = slot.ids.map(id => {
    const profile = profiles.get(id);
    const item = profile.local ? { id } : selected(controls, slot.hostKey, id);
    return item ? { ...item, zh: profile.zh, en: profile.name } : null;
  }).filter(Boolean);
  const item = items.find(option => option.id === locks[slot.itemKey]) || items[0];
  if (!item) return null;
  const colors = options(controls, slot.paletteKey).filter(option => option.en && option.id !== 'none');
  const color = colors.find(option => option.id === locks[slot.colorKey]);
  const catalogItem = selected(controls, slot.hostKey, item.id);
  return { ...slot, items, item, catalogItem, colors, color, profile: profiles.get(item.id) };
}

const isWaistTrigger = id => ['ultra-low-rise','unbuttoned-slightly-unzipped', THIGH_RISE.id].includes(id);
export function normalizeUnderlayers(locks, controls) {
  const result = {};
  for (const slot of slots) {
    const id = locks[slot.itemKey];
    const hasItem = slot.ids.includes(id) && ((slot === underbustTop && underbustTops.get(id)?.local)
      || selected(controls, slot.hostKey, id));
    if (!hasItem && (slot === upper || slot === lower)) continue;
    if (hasItem) result[slot.itemKey] = id;
    if (!locks[slot.colorKey]) continue;
    const color = selected(controls, slot.paletteKey,locks[slot.colorKey]);
    if (color?.en && color.id !== 'none') result[slot.colorKey] = color.id;
  }
  return result;
}

function hostFits(item, slot, rise) {
  if (!item || item.zh === '全無' || slot.ids.includes(item.id)) return false;
  if (rise === THIGH_RISE.id) return !['wardrobe:褲裝-pants:丹寧吊帶長褲:25', 'wardrobe:褲裝-pants:丹寧吊帶短褲:26'].includes(item.id);
  if (rise !== 'unbuttoned-slightly-unzipped') return true;
  return !bottomRiseConflict(item,{id:rise}) && !['運動棉褲','超短運動短褲','真理褲','韻律緊身短褲','leggings'].includes(item.zh);
}

// Both the editor and generation use the same explicit triggers and garment owners.
export function underlayerField(locks, controls, trigger) {
  const skirtLift = trigger === 'gestureId' && isSkirtLiftGesture(locks.gestureId);
  const top = trigger === 'gestureId' && !skirtLift;
  if (!top && !skirtLift && trigger !== 'bottomRiseId') return null;
  if (trigger === 'gestureId' ? !isRevealGesture(locks.gestureId) : !isWaistTrigger(locks.bottomRiseId)) return null;
  if (!allowsManualGarmentGesture(locks, controls)) return null;
  const skirt = !top && selected(controls, 'skirtId', locks.skirtId);
  const skirtActive = !top && hasGarmentOwner(locks, controls, 'skirtId');
  if (skirtActive && (!skirtUnderlayerProfile(skirt) || (skirtLift ? !skirtLiftText(skirt) : locks.bottomRiseId !== 'ultra-low-rise'))) return null;
  if (skirtLift && !skirtActive) return null;
  if (top && closedOuterwearHidesTop(locks, controls)) return null;
  if (trigger === 'gestureId' && !applicableGestureOptions(getSpecifiedAction(locks,{cameraControls:controls})).some(option => option.id === locks.gestureId)) return null;
  const slot = top ? upper : lower;
  const hostKey = skirtActive ? 'skirtId' : slot.hostKey;
  const host = selected(controls, hostKey,locks[hostKey]);
  const hosts = top ? [] : skirtActive ? [skirt] : options(controls,slot.hostKey).filter(item => hostFits(item, slot, locks.bottomRiseId));
  if (!top && host && !hosts.includes(host)) return null;
  const items = slot.ids.map(id => selected(controls, slot.hostKey,id)).filter(Boolean);
  const item = items.find(option => option.id === locks[slot.itemKey]);
  const colors = options(controls,slot.paletteKey).filter(option => option.en && option.id !== 'none');
  const color = colors.find(option => option.id === locks[slot.colorKey]);
  const hemColor = top ? colors.find(option => option.id === locks.topColorId) : undefined;
  return { ...slot, hostKey, host, hosts, items, colors, item, color, hemColor };
}

export function prepareUnderlayerHosts(locks, controls, random) {
  for (const trigger of ['gestureId','bottomRiseId']) {
    const loweredPants = trigger === 'bottomRiseId' && locks.bottomRiseId === THIGH_RISE.id;
    if (trigger === 'bottomRiseId' && !loweredPants && !locks.bottomUnderlayerId) continue;
    const field = underlayerField(locks, controls, trigger);
    if (!field) {
      if (loweredPants) locks.bottomRiseId = 'none';
      if (trigger === 'gestureId' && isRevealGesture(locks.gestureId)) locks.gestureId = 'none';
      continue;
    }
    if (!field.host && field.hosts.length) locks[field.hostKey] = field.hosts[Math.floor(random()*field.hosts.length)].id;
  }
}

function lowerLayerVisibility(item, rise) {
  if (rise === 'unbuttoned-slightly-unzipped') return 'a glimpse of the inner fabric through the open waistband';
  const edge = {
    'wardrobe:褲裝-pants:蕾絲內褲:7': 'the upper edge of the briefs',
    'wardrobe:褲裝-pants:蕾絲丁字褲:8': 'the thin side straps',
  }[item.id] || 'the side ties';
  return edge + ' visible above the outer waistband';
}

export function attachUnderlayers(wardrobe, locks, controls, gestureId) {
  if (!locks.topUnderlayerId && !locks.bottomUnderlayerId) return wardrobe;
  const byHost = new Map();
  for (const trigger of ['gestureId','bottomRiseId']) {
    if (trigger === 'gestureId' && (!isRevealGesture(gestureId) || gestureId !== locks.gestureId)) continue;
    const field = underlayerField(locks, controls, trigger);
    if (!field?.item || !field.host) continue;
    if (field.host.id === field.item.id) continue;
    if (byHost.has(field.host.id)) continue;
    if (trigger === 'bottomRiseId' && locks.bottomRiseId === THIGH_RISE.id) {
      byHost.set(field.host.id, { item: field.item, color: field.color, loweredOuter: true });
      continue;
    }
    const relation = trigger === 'gestureId'
      ? isSkirtLiftGesture(gestureId) ? 'the inner garment fully visible beneath the raised skirt' : ''
      : lowerLayerVisibility(field.item, locks.bottomRiseId);
    byHost.set(field.host.id, { item: field.item, color: field.color, relation });
  }
  if (!byHost.size) return wardrobe;
  return wardrobe.map(item => byHost.has(item.id)
    ? {...item,meta:{...item.meta,underlayer:byHost.get(item.id)}} : item);
}

export function describeRevealGesture(gesture, item, skirt, raisedHem) {
  if (!gesture || !isRevealGesture(gesture.id)) return gesture || null;
  if (isSkirtLiftGesture(gesture.id)) return { ...gesture, en: skirtLiftText(skirt) + (item ? ', fully revealing the front of the ' + midjourneyItemName(item) + ' underneath' : '') };
  return raisedHem ? { ...gesture, en: raisedTopHemText(gesture.id, raisedHem.top, raisedHem.inner) } : gesture;
}
