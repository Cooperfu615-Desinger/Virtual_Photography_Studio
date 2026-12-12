// A preset can own shoes and legwear independently. A manually selected pair
// replaces just that part of the preset, including in the neutral reference.
const wearableKey = { footwear: 'shoes', legwear: 'legwear' };
const isWearable = item => item && item.zh !== '全無' && item.id !== 'none' && item.en !== 'none';

export function bundledWearables(preset, garmentById) {
  if (!preset) return [];
  const record = garmentById(preset.id);
  if (!record || record.source !== preset.en || record.structure.layer !== 'outfit') return [];
  return record.structure.features?.filter(part => Object.hasOwn(wearableKey, part.type)) ?? [];
}

function extraLayers(slots, garmentById, visit) {
  for (const suffix of ['', 'A', 'B']) {
    const preset = slots['outfitPreset' + suffix];
    for (const detail of bundledWearables(preset, garmentById)) {
      const key = wearableKey[detail.type] + suffix;
      const item = slots[key];
      if (isWearable(item)) visit({ preset, detail, key, item });
    }
  }
}

// Keep the same sequence of random draws (including color), then discard only
// redundant automatic additions before serializing the effective selection.
// Old, explicitly locked pairs retain their IDs, even when they match a preset.
export function resolveOutfitLayers(wardrobe, colors, slots, locks, garmentById) {
  const removed = new Set();
  const remainingColors = { ...colors };
  extraLayers(slots, garmentById, ({ key, item }) => {
    const lock = locks[key + 'Id'];
    if ((lock && lock !== 'random') || item.meta?.characterCardLayer) return;
    removed.add(item.id);
    remainingColors[key + 'Color'] = null;
  });
  if (!removed.size) return { wardrobe, colors };
  const retain = item => !removed.has(item.id);
  return { wardrobe: wardrobe.filter(retain), colors: remainingColors, retain };
}

export function replacedOutfitDetails(slots, garmentById) {
  const replaced = new Map();
  extraLayers(slots, garmentById, ({ preset, detail }) => {
    if (!replaced.has(preset)) replaced.set(preset, new Set());
    replaced.get(preset).add(detail);
  });
  return replaced;
}
