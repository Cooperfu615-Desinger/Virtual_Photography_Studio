// Names and places for the pattern picker; no selection rules.
export const patternSlug = item => String(item?.id ?? '').split(':embroidery-')[1] || '';
const PLACES = { 'sleeve-sakura': '雙袖', 'back-crane': '背面', 'back-dragon': '背面', 'back-fox': '背面', 'sleeve-seigaiha': '雙袖',
  'sleeve-goldfish': '雙袖', 'chest-chrysanthemum': '左胸', 'hem-peony': '下襬', 'chest-sakura': '左胸', 'chest-goldfish': '左胸',
  'hem-sakura': '下襬', 'hem-seigaiha': '下襬', 'side-dragon': '褲管側邊', 'side-peony': '褲管側邊' };
export const patternFamily = item => patternSlug(item) ? 'embroidery' : /條紋/.test(item.zh) ? 'stripe'
  : /標語印花/.test(item.zh) ? 'slogan' : /龐克/.test(item.zh) ? 'punk' : 'toon';
export const patternPlace = item => patternSlug(item) ? '刺繡 · ' + PLACES[patternSlug(item)]
  : /^胸前/.test(item.zh) ? '胸前' : /條紋/.test(item.zh) ? '整件' : '滿版';

export const isPatternKey = key => /PatternId$/.test(key || '');
