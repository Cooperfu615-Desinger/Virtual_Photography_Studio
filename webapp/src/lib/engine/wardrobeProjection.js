import { rearLayerProjection, rearProseForm } from './wardrobeLayers.js';
import { detailVisibility } from './wardrobeView.js';
import { isFullyClosedOpening, fullyClosedOuterwearText, closedInnerLayerIsVisible } from './outerwearClosure.js';
import { outerwearStylingKind } from './outerwearStyling.js';
import { midjourneyItemName } from './midjourneyNaturalPrompt.js';
import { replacedOutfitDetails } from './outfitLayers.js';
import { withoutUnfitEmbroidery } from './embroidery.js';
import { characterLayerForView } from './characterWardrobeView.js';

function omitSurface(view, feature, region) {
  const at = feature.region ?? region;
  // Side views can show a nose ring or a near-side lip stud. A turned head
  // can show both even while the torso faces away.
  if (feature.layer === 'accessory' && at === 'head') {
    if (['rear', 'rear-quarter'].includes(view.head.aspect)) return true;
    if (view.head.aspect === 'profile' && feature.location === 'front') return false;
  }
  const state = detailVisibility(view, { location: feature.location, region: at });
  if (state === 'hidden') return true;
  // A strict profile gives no usable area for a centered graphic or placket.
  if (state === 'partial') return feature.location === 'front' || feature.location === 'back';
  // Off-center is not left or right. Keep the strap and any wraparound studs,
  // without asking for the clasp to be visible on a rear or profile shot.
  return feature.type === 'buckle' && feature.location === 'unspecified'
    && fromBehindOrSide(at === 'pelvis' ? view.pelvis : view.torso);
}

function joinParts(value) {
  return value.replace(/\s+/g, ' ').replace(/\s*([,;])(?:\s*[,;])*/g, '$1')
    .replace(/^[\s,;]+|[\s,;]+$/g, '').trim();
}

// Keep secondary target phrases from restoring a removed detail or coloring
// a manually selected replacement. The source color controls stay unchanged.
function projectDetailColors(meta, hidden) {
  const omitted = new Set();
  const bindings = new Map();
  for (const { text, type } of hidden) {
    if (text === 'short center-front zipper') {
      omitted.add('center_front_zipper_trim');
      omitted.add('zipper_pull');
    }
    if (text === 'lace-up front') omitted.add('lace_up_ribbon');
    if (text === 'with metal cross pendant') omitted.add('metal_cross_pendant');
    if (text === 'tall lace-up boots' && type === 'footwear') {
      omitted.add('tall_lace_up_boots');
      bindings.set('all fabric garments and boots', 'all fabric garments');
    }
    if (type === 'legwear') omitted.add('garter_lace_thigh_high_stockings');
    if (text.startsWith('front center lace-up cord')) {
      for (const target of ['front_lace_up_cord', 'eyelets', 'lower_lacing_bow', 'lace_bust_trim']) omitted.add(target);
      bindings.set('lace cord eyelet and bow details', 'lace details');
    }
  }
  if (meta.colorTargets && omitted.size) {
    meta.colorTargets = Object.fromEntries(Object.entries(meta.colorTargets)
      .map(([key, targets]) => [key, targets.filter(target => !omitted.has(target))]));
  }
  if (meta.colorTextBindings && bindings.size) {
    meta.colorTextBindings = meta.colorTextBindings.map(b => bindings.has(b.target)
      ? { ...b, target: bindings.get(b.target) } : b);
  }
}

function survivingText(parts, hidden) {
  return joinParts(parts.map(({ text, feature }, i) => {
    if (hidden.includes(feature)) return feature.whenHidden ?? '';
    if (text.trim() === 'and'
      && (hidden.includes(parts[i - 1]?.feature) || hidden.includes(parts[i + 1]?.feature))) return '';
    return text;
  }).join(''));
}

function compactNameForView(name, hidden) {
  let result = name;
  for (const feature of hidden) {
    result = result.replace(feature.text, feature.whenHidden ?? '');
    if (feature.text.includes('center-front zipper') && name === 'latex zipper mini dress') {
      result = 'latex mini dress';
    }
    if (feature.text.includes('necktie fastened') && name === 'collared shirt and necktie') result = 'collared shirt';
    if (feature.text === 'vintage cameo pendant detail' && name === 'vintage cameo pendant') result = 'neck accent';
    if (feature.type === 'pendant' && /\bpendant necklace$/i.test(result)) {
      result = result.replace(/(?:teardrop|lock|crystal|clover|whale-tail|key) pendant necklace$/i, 'necklace');
    }
  }
  return joinParts(result);
}

function projectItem(item, original, view, replaced) {
  // An ID by itself is not enough. A custom or derived description must never
  // receive edits belonging to different source bytes.
  const record = item.meta?.effectiveUnderbustTop && original?.cropped ? original.cropped : original;
  if (!record || item.en !== record.source) return item;
  const { structure, parts } = record;
  if (view && structure.location && omitSurface(view, structure, structure.region)) {
    if (['pattern', 'accessory', 'styling'].includes(structure.layer)) return null;
    if (structure.layer === 'opening') {
      if (!isFullyClosedOpening(item)) return null;
      // Keep the ID for opaque/transparent inner-layer ownership and for the
      // renderer's existing closure/styling compatibility decisions.
      return { ...item, en: 'worn closed', meta: { ...item.meta, hiddenFastener: true } };
    }
  }
  if (!structure.features?.length) return item;
  const hidden = structure.features.filter(feature => replaced?.has(feature)
    || (view && omitSurface(view, feature, structure.region)));
  if (!hidden.length) return item;
  const en = survivingText(parts, hidden);
  if (!en) return item;
  const meta = { ...item.meta };
  if (structure.layer === 'outfit') projectDetailColors(meta, hidden);
  if (meta.outerwear?.baseEn === record.source) meta.outerwear = { ...meta.outerwear, baseEn: en };
  else if (record.coat && meta.outerwear?.baseEn === record.coat.source) {
    const details = record.coat.structure.features.filter((_, index) => hidden.includes(structure.features[index]));
    meta.outerwear = { ...meta.outerwear, baseEn: survivingText(record.coat.parts, details) };
  }
  if (meta.topUnderbust?.baseEn === record.source) meta.topUnderbust = { ...meta.topUnderbust, baseEn: en };
  // Reviewed MJ names are an independent source. An exact descriptor such
  // as "zip-up" in a name must agree with the projected garment as well.
  const name = midjourneyItemName(item);
  const projected = compactNameForView(name, hidden);
  if (projected && name !== projected) meta.projectedItemName = projected;
  return { ...item, en, meta };
}

// Keep each immutable control set tied to its own catalog. Prose recovery
// is lazy, and never adds aliases or view metadata to a control or a card.
const proseSources = new WeakMap();
export function registerWardrobeProseSources(controls, garmentById) {
  proseSources.set(controls, garmentById);
}

const proseViews = [
  ['front'], ['front-quarter', 'left'], ['front-quarter', 'right'],
  ['profile', 'left'], ['profile', 'right'], ['rear-quarter', 'left'], ['rear-quarter', 'right'], ['rear'],
].map(([aspect, side = '']) => {
  const part = { aspect, side };
  return { head: part, torso: part, pelvis: part };
});

export function* projectedGarmentForms(controls, item) {
  const record = proseSources.get(controls)?.(item.id);
  if (!record || item.en !== record.source || item.meta?.outerwear?.retired) return;
  const profile = record.structure.construction;
  if (profile) {
    const rear = projectItem(item, record, proseViews.at(-1));
    const form = rear && rearProseForm(rear, profile);
    if (form) yield form;
  }
  if (!record.structure.features?.length) return;
  const bases = [item];
  if (record.cropped) bases.push({ ...item, en: record.cropped.source, meta: { ...item.meta, effectiveUnderbustTop: true } });
  const replacements = [new Set()];
  for (const part of record.structure.features) {
    if (['footwear', 'legwear'].includes(part.type)) {
      replacements.push(...replacements.map(set => new Set([...set, part])));
    }
  }
  const seen = new Set();
  for (const base of bases) for (const view of proseViews) for (const replaced of replacements) {
    const projected = projectItem(base, record, view, replaced);
    if (!projected || projected === base || seen.has(projected.en)) continue;
    seen.add(projected.en);
    yield projected;
  }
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
function coveredItems(slots, sharedView, garmentById) {
  const covered = new Set();
  for (const role of ['', 'A', 'B']) {
    const view = sharedView.roles?.[role] || sharedView;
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
// change. A neutral full-body reference retains all surfaces of the effective outfit.
export function projectWardrobeForView(wardrobe, { wardrobeView, garmentById, subject, preserveInnerLayer }, slots, neutral = false) {
  wardrobe = withoutUnfitEmbroidery(wardrobe, slots);
  if (!garmentById) return wardrobe;
  const view = neutral ? null : wardrobeView;
  const replaced = replacedOutfitDetails(slots, garmentById);
  if (!view && !replaced.size) return wardrobe;
  const layers = view && !preserveInnerLayer ? rearLayerProjection(slots, view, garmentById) : null;
  const covered = view && coveredItems(slots, view, garmentById);
  return wardrobe.map(item => {
    if (covered?.has(item)) return null;
    if (view && item.meta?.characterCardLayer) {
      const en = characterLayerForView(subject, item.meta.characterCardLayer, item.en);
      if (en !== item.en) return en ? { ...item, en } : null;
    }
    const role = view?.roles && item.id?.match(/:([ab])$/)?.[1].toUpperCase();
    const projected = projectItem(item, garmentById(item.id), view?.roles?.[role] || view, replaced.get(item));
    const apply = layers?.get(item);
    return projected && apply ? apply(projected) : projected;
  }).filter(Boolean);
}
