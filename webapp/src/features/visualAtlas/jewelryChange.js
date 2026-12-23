import { layerOptions } from '../../lib/engine/jewelryLayers.js';
import { waistOptions } from '../../lib/engine/jewelryWaist.js';

const optional = Object.keys({ ...layerOptions, ...waistOptions });

// A new style keeps only the settings it supports.
export function changeJewelry(value, field, next, choices, shared) {
  const updated = { ...value, [field]: next };
  if (field !== 'id' || next === value.id) return updated;
  const shape = choices.find(option => option.id === next);
  if (!shape?.materials.includes(value.material) && !['random', 'original'].includes(value.material)) delete updated.material;
  for (const key of optional) {
    if (!shape?.controls?.[key]?.includes(value[key])) delete updated[key];
  }
  if (!shape?.sizes?.includes(value.size)) delete updated.size;
  if (shape) for (const key of shared) updated[key] ??= 'shared';
  return updated;
}
