import { closedInnerLayerIsVisible, isFullyClosedOpening } from './outerwearClosure.js';
import { outerwearStylingKind } from './outerwearStyling.js';

const baseId = item => item?.id?.replace(/:[ab]$/, '');
const modifier = item => baseId(item)?.split(':').at(-1);
const styles = new Map([
  ['wardrobe:外套穿法-outerwear-styling:單肩露出:2', 'single'],
  ['wardrobe:外套穿法-outerwear-styling:雙肩露出:3', 'double'],
]);
const coveredNecklines = new Set(['tank', 'strapless']);

// Called only for resolved separates. A null decision retains the v2 projection.
// Pose, head direction, crop and the other wearer cannot supply missing coverage.
export function resolveRearLayer(slots, role, view, garmentById) {
  const aspect = view?.torso?.aspect;
  if (aspect !== 'rear' && aspect !== 'rear-quarter') return null;
  const coat = slots['outerwear' + role];
  const top = slots['top' + role];
  const model = coat?.meta?.outerwear;
  if (!top || !model || model.retired || closedInnerLayerIsVisible(coat)
    || isFullyClosedOpening(slots['outerwear' + role + 'Opening'])
    || top.meta?.characterCardLayer || coat.meta?.characterCardLayer) return null;
  const outer = garmentById(coat.id);
  const inner = garmentById(top.id);
  if (outer?.structure.construction !== 'solid-long-sleeves' || outer.source !== coat.en
    || !inner || inner.source !== top.en) return null;
  const profile = inner.structure.construction;
  if (!profile) return null;
  const style = slots['outerwear' + role + 'Styling'];
  const kind = outerwearStylingKind(style);
  if (kind && kind !== 'hem-overlap') return null;
  const decide = visibility => ({ coat, top, profile, visibility });
  const slip = styles.get(baseId(style));
  if (slip) return decide(slip);
  if (aspect === 'rear-quarter') return decide('partial');
  const length = slots['outerwear' + role + 'Fit']?.meta?.outerwearFit?.length || model.defaultLength;
  const cropped = length === 'cropped' || length === 'underbust-cropped';
  const topStyle = slots['topStyling' + role];
  const hem = modifier(topStyle);
  const fit = modifier(slots['topFit' + role]);
  if (cropped) {
    return decide(!top.meta?.effectiveUnderbustTop && ['tank', 'long-shirt', 'short-sleeves'].includes(profile)
      && !['knot-tied', 'half-tucked'].includes(hem) ? 'lower' : 'partial');
  }
  if (fit === 'oversized' || ['half-tucked', 'knot-tied', 'untucked'].includes(hem)) return decide('partial');
  if (hem === 'hem-overlap') {
    return decide(topStyle.en && !length && !kind && coveredNecklines.has(profile) ? 'hem' : 'partial');
  }
  if (profile === 'shirt-collar') return decide('collar');
  // Sleeve length or strap width alone cannot establish how high the inner neckline sits.
  return decide(coveredNecklines.has(profile) ? 'hidden' : 'partial');
}

const slippedInner = {
  tank: 'tank top with wide shoulder bands resting flat on the shoulders',
  'thin-straps': 'its slim shoulder straps staying in place',
  'short-sleeves': 'its short sleeves staying in place on the upper arms',
  'long-sleeves': 'its long sleeves staying in place beneath the outer sleeves',
  strapless: 'strapless tube top with a straight upper edge across the back',
};

function projectInner(item, { visibility, profile, top }) {
  const fragment = visibility === 'hem' ? 'inner hem' : visibility === 'collar' ? 'shirt collar' : '';
  if (fragment) {
    const en = visibility === 'hem' ? 'narrow band of fabric below the outer hem at the waist'
      : item === top ? 'shirt collar just visible above the outer neckline'
        : item.en + ', only the shirt collar showing above the outer neckline';
    return { ...item, en, meta: { ...item.meta, projectedItemName: fragment } };
  }
  if (visibility === 'lower') return { ...item, en: item.en + ', visible below the cropped outer layer' };
  const detail = slippedInner[profile];
  if (!detail || !['single', 'double'].includes(visibility)) return item;
  const en = profile === 'tank' || profile === 'strapless' ? detail : item.en + ', ' + detail;
  return { ...item, en };
}

const shoulderLines = {
  single: 'slipped down over one upper arm, with the neckline lowered on that side and the opposite shoulder still covered, the collar running diagonally across the back, both arms inside the long sleeves',
  double: 'slid down off both shoulders and hanging around both upper arms, both arms still in the sleeves, the folded neckline level across the mid-back',
};

function projectCoat(item, visibility) {
  const shoulder = shoulderLines[visibility];
  const meta = { ...item.meta, rearLayer: visibility };
  if (shoulder) {
    meta.rearStyling = shoulder + ', a continuous back panel from the lowered neckline to the hem';
    const name = meta.projectedItemName || item.en.split(',')[0];
    meta.projectedItemName = name + (visibility === 'single' ? ' slipped off one shoulder' : ' slipped off both shoulders');
  }
  if (visibility === 'hidden') {
    const long = text => 'long-sleeved ' + text;
    meta.outerwear = { ...meta.outerwear, baseEn: long(meta.outerwear.baseEn || item.en) };
    return { ...item, en: long(item.en), meta };
  }
  return { ...item, meta };
}

// Keys refer to resolved instances, never shared IDs. Apply after v2 surface filtering.
export function rearLayerProjection(slots, view, garmentById) {
  const changes = new Map();
  for (const role of ['', 'A', 'B']) {
    const layer = resolveRearLayer(slots, role, view.roles?.[role] || view, garmentById);
    if (!layer || layer.top.meta?.underlayer) continue;
    const { visibility, top, coat } = layer;
    changes.set(coat, item => projectCoat(item, visibility));
    if (['hidden', 'hem', 'collar'].includes(visibility)) {
      for (const key of ['topFit', 'topStyling', 'topPattern']) {
        const modifierItem = slots[key + role];
        if (modifierItem) changes.set(modifierItem, () => null);
      }
    }
    changes.set(top, item => visibility === 'hidden' ? null : projectInner(item, layer));
  }
  return changes;
}

// Only complete, identifiable forms are eligible for prose recovery. A hem
// cannot identify a top. A long sleeve does not prove which top was hidden.
export function rearProseForm(item, profile) {
  if (profile === 'solid-long-sleeves') return projectCoat(item, 'hidden');
  if (profile === 'tank' || profile === 'strapless') return projectInner(item, { profile, visibility: 'single' });
}

export function rearShoulderStyle(text) {
  const single = text.includes(shoulderLines.single);
  const double = text.includes(shoulderLines.double);
  if (single === double) return;
  return [...styles].find(([, style]) => style === (single ? 'single' : 'double'))[0];
}
