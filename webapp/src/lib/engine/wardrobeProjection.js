import { detailVisibility } from './wardrobeView.js';
import { isFullyClosedOpening, fullyClosedOuterwearText, closedInnerLayerIsVisible } from './outerwearClosure.js';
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
    if (structure.layer === 'pattern') return null;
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

// Called after the physical closure and crop rules. Only renderer-owned copies
// change. A neutral full-body reference and the persisted model use the source.
export function projectWardrobeForView(wardrobe, { wardrobeView, garmentById }) {
  if (!wardrobeView || !garmentById) return wardrobe;
  return wardrobe.map(item => projectItem(item, garmentById(item.id), wardrobeView)).filter(Boolean);
}
