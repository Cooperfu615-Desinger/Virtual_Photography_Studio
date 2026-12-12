import { detailVisibility } from './wardrobeView.js';
import { isFullyClosedOpening, fullyClosedOuterwearText, closedInnerLayerIsVisible } from './outerwearClosure.js';
import { outerwearStylingKind } from './outerwearStyling.js';
import { midjourneyItemName } from './midjourneyNaturalPrompt.js';

function omitSurface(view, feature, region) {
  const at = feature.region ?? region;
  const state = detailVisibility(view, { location: feature.location, region: at });
  if (state === 'hidden') return true;
  // A strict profile gives no usable area for a centered graphic or placket.
  if (state === 'partial') return feature.location === 'front' || feature.location === 'back';
  // Off-center is not left or right. Keep the strap and any wraparound studs,
  // without asking for the clasp to be visible on a rear or profile shot.
  return feature.type === 'buckle' && feature.location === 'unspecified'
    && ['rear', 'rear-quarter', 'profile'].includes(view.pelvis.aspect);
}

function joinParts(value) {
  return value.replace(/\s+/g, ' ').replace(/\s*([,;])(?:\s*[,;])*/g, '$1')
    .replace(/^[\s,;]+|[\s,;]+$/g, '').trim();
}

function projectItem(item, record, view) {
  // An ID by itself is not enough. A custom or derived description must never
  // receive edits belonging to different source bytes.
  if (!record || item.en !== record.source) return item;
  const { structure, parts } = record;
  if (structure.location && omitSurface(view, structure, structure.region)) {
    if (structure.layer === 'pattern' || structure.layer === 'accessory') return null;
    if (structure.layer === 'opening') {
      if (!isFullyClosedOpening(item)) return null;
      // Keep the ID for opaque/transparent inner-layer ownership and for the
      // renderer's existing closure/styling compatibility decisions.
      return { ...item, en: 'worn closed', meta: { ...item.meta, hiddenFastener: true } };
    }
  }
  if (!structure.features?.length) return item;
  const hidden = structure.features.filter(feature => omitSurface(view, feature, structure.region));
  if (!hidden.length) return item;
  const en = joinParts(parts.map(({ text, feature }) =>
    hidden.includes(feature) ? feature.whenHidden ?? '' : text).join(''));
  if (!en) return item;
  const meta = { ...item.meta };
  if (meta.outerwear?.baseEn === record.source) meta.outerwear = { ...meta.outerwear, baseEn: en };
  if (meta.topUnderbust?.baseEn === record.source) meta.topUnderbust = { ...meta.topUnderbust, baseEn: en };
  // Reviewed MJ names are an independent source. An exact descriptor such
  // as "zip-up" in a name must agree with the projected garment as well.
  const name = midjourneyItemName(item);
  const projected = hidden.reduce((text, feature) => text.replace(feature.text, feature.whenHidden ?? ''), name);
  if (name !== projected) meta.projectedItemName = joinParts(projected);
  return { ...item, en, meta };
}

export function projectedItemName(item) {
  return item?.meta?.projectedItemName ?? midjourneyItemName(item);
}

export function projectedClosureText(outerwear, opening) {
  if (!opening?.meta?.hiddenFastener) return fullyClosedOuterwearText(outerwear);
  return closedInnerLayerIsVisible(outerwear)
    ? 'inner layer visible through the closed translucent fabric' : opening.en;
}

const offShoulder = new Set([
  'wardrobe:外套穿法-outerwear-styling:單肩露出:2',
  'wardrobe:外套穿法-outerwear-styling:雙肩露出:3',
]);
const overClothing = 'wardrobe:腰部配件-waist-accessories:馬甲束腰:10';
const baseId = item => item?.id?.replace(/:[ab]$/, '');
const fromBehindOrSide = part => ['rear', 'rear-quarter', 'profile'].includes(part.aspect);

// Work with the selected wearer's resolved layers. Partial overlap is not
// enough to remove an entire accessory or a print from an exposed shoulder.
function coveredItems(slots, view, garmentById) {
  const covered = new Set();
  for (const role of ['', 'A', 'B']) {
    const coat = slots[`outerwear${role}`];
    const model = coat?.meta?.outerwear;
    if (!model || model.retired || closedInnerLayerIsVisible(coat)) continue;
    const styling = slots[`outerwear${role}Styling`];
    if (offShoulder.has(baseId(styling)) || outerwearStylingKind(styling) === 'drape-one') continue;
    const length = slots[`outerwear${role}Fit`]?.meta?.outerwearFit?.length || model.defaultLength;
    if (length === 'underbust-cropped' || length === 'cropped') continue;
    const pattern = slots[`topPattern${role}`];
    if (pattern && fromBehindOrSide(view.torso) && garmentById(pattern.id)?.source === pattern.en) {
      covered.add(pattern);
    }
    if (length !== 'long' && length !== 'longline') continue;
    const waist = slots[`waistAccessory${role}`];
    if (!waist || baseId(waist) === overClothing || garmentById(waist.id)?.source !== waist.en) continue;
    if (fromBehindOrSide(view.pelvis) || isFullyClosedOpening(slots[`outerwear${role}Opening`])) {
      covered.add(waist);
    }
  }
  return covered;
}

// Called after the physical closure and crop rules. Only renderer-owned copies
// change. A neutral full-body reference and the persisted model use the source.
export function projectWardrobeForView(wardrobe, { wardrobeView, garmentById }, slots) {
  if (!wardrobeView || !garmentById) return wardrobe;
  const covered = coveredItems(slots, wardrobeView, garmentById);
  return wardrobe.map(item => covered.has(item) ? null
    : projectItem(item, garmentById(item.id), wardrobeView)).filter(Boolean);
}
