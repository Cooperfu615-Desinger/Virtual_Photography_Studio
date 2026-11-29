const prefix = 'locations:城市與社群感-urban-social-snapshots:';
const wallIds = new Set(['cast-concrete-wall', 'painted-brick-wall', 'rough-plaster-wall', 'cement-rendered-wall', 'vintage-european-tile-wall'].map(slug => prefix + slug));
export const isVintageTileWall = id => id === prefix + 'vintage-european-tile-wall';
export const isOutdoorWall = id => wallIds.has(id);

export const WALL_COLORS = [
  { id: 'charcoal', zh: '炭灰', en: 'charcoal gray' },
  { id: 'sand', zh: '沙色', en: 'sand beige' },
  { id: 'terracotta', zh: '陶土紅', en: 'terracotta red' },
  { id: 'dusty-pink', zh: '霧粉', en: 'dusty pink' },
  { id: 'sage-green', zh: '鼠尾草綠', en: 'sage green' },
  { id: 'slate-blue', zh: '灰藍', en: 'slate blue' },
];

export function resolveWallColor(locks) {
  const imported = locks.importedWorldSceneMode === 'architecture' && locks.importedWorldSceneArchitectureText;
  if (!isOutdoorWall(locks.locationId) || imported
      || (locks.subjectCount !== '2' && locks.fixedCompositionSetId && locks.fixedCompositionSetId !== 'none')) return undefined;
  return WALL_COLORS.find(color => color.id === locks.wallColorId);
}

// The first catalog clause names the material and its original color. Both the
// renderer and the text-only importer use that same source.
export function colorOutdoorWall(location, color) {
  if (!color || !isOutdoorWall(location?.id)) return location;
  return { ...location, en: location.en.replace(/ in (predominantly )?[^,]+,/, (_, qualifier = '') => ' in ' + qualifier + color.en + ',') };
}

const tileMotifs = [
  'floral rosettes', 'eight-pointed stars', 'scrolling leaves',
  'interlocking diamonds', 'scalloped fans', 'quatrefoils',
];

export function resolveOutdoorWall(location, color, random) {
  const colored = colorOutdoorWall(location, color);
  if (!isVintageTileWall(location?.id)) return colored;
  const first = tileMotifs[Math.floor(random() * tileMotifs.length)];
  const remaining = tileMotifs.filter(motif => motif !== first);
  const second = remaining[Math.floor(random() * remaining.length)];
  return { ...colored, en: colored.en + ' of ' + first + ' and ' + second };
}

export function recoverOutdoorWall(text, locations) {
  if (!text.includes('exterior') || !text.includes('wall in ')) return null;
  for (const location of locations.filter(option => isOutdoorWall(option.id))) {
    for (const color of WALL_COLORS) {
      const opening = colorOutdoorWall(location, color).en.split(',')[0].toLowerCase();
      if (text.includes(opening)) return { location, color };
    }
  }
  return null;
}
