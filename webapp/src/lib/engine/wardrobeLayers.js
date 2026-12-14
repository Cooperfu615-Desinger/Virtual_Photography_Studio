import { closedInnerLayerIsVisible, isFullyClosedOpening } from './outerwearClosure.js';
import { outerwearStylingKind } from './outerwearStyling.js';

const baseId = item => item?.id?.replace(/:[ab]$/, '');
const modifier = item => baseId(item)?.split(':').at(-1);
const styles = new Map([
  ['wardrobe:外套穿法-outerwear-styling:單肩露出:2', 'single'],
  ['wardrobe:外套穿法-outerwear-styling:雙肩露出:3', 'double'],
]);
const lowNeck = new Set(['tank', 'thin-straps', 'strapless', 'short-sleeves']);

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
    return decide(topStyle.en && !length && !kind && lowNeck.has(profile) ? 'hem' : 'partial');
  }
  if (profile === 'shirt-collar') return decide('collar');
  return decide(lowNeck.has(profile) ? 'hidden' : 'partial');
}
