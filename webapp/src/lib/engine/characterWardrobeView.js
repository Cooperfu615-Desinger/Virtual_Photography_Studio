import { CHARACTER_WARDROBE_SOURCES, getCharacterWardrobeText } from './characterWardrobeSources.js';

// Projection starts from the owning card's immutable layer recipe, never the
// assembled subject or a user override. A few profiles use different joining
// text from their individual layers. Those exceptions are explicit.
const frontDetails = {
  'character-48g': {
    bottom: { remove: [[' worn unbuttoned with the zipper slightly pulled down and', ' with']] },
    outerwear: { remove: ['zip ', ' worn open'], name: 'hooded jacket' },
  },
  'character-sakura': {
    top: { remove: [', front kangaroo pocket and white drawstrings'],
      profile: [', front kangaroo pocket, white drawstrings'] },
    headAccessory: { remove: [', cute black cartoon eyes, small pink nose', ', tiny white fang-like teeth along the hood opening'], head: true },
  },
  'character-hinata': { waistAccessory: { remove: [' with small silver buckle'] } },
  'character-rika': {
    top: { remove: [' with a small minimalist black line-art chest graphic'] },
    waistAccessory: { hidden: true },
  },
  'character-rin': {
    top: { remove: ['button-down ', ' with open collar'], name: 'shirt' },
    bottom: { remove: ['pressed front crease and '] },
    neckAccessory: { remove: [' with tiny pendant charms'], name: 'necklaces' },
  },
  'character-lily': { outerwear: { remove: [', deep V neckline'] } },
  'character-yuri': {
    top: { remove: ['small front buttons, vintage black graphic print across the chest and '],
      profile: ['small front buttons, vintage black graphic print across the chest, '] },
    waistAccessory: { remove: ['large oval western-style belt buckle and '] },
  },
  'character-sui': {
    outerwear: { remove: [', deep V open front, wooden buttons'] },
    neckAccessory: { remove: [' with a small red-orange oval pendant'], name: 'necklace' },
  },
  'character-yuna': { outerwear: { remove: ['zip ', ' worn open'], name: 'hoodie' } },
  'character-olivia': {
    outerwear: { remove: [' worn open'] },
    neckAccessory: { remove: [' with a small round pendant'], name: 'necklace' },
  },
  'character-jiwoo': { dress: { remove: [' with a clean sweetheart neckline'] } },
  'character-koto': { neckAccessory: { remove: [' with an ornate silver pendant'] } },
  'character-mei': { dress: { remove: [', an ornate black lace-and-beaded chest panel'] } },
  'character-rei': { outerwear: { remove: ['open ', 'zip '], profile: ['open ', 'zip '], name: 'hoodie' } },
  'character-amy': { top: { remove: [' with a front kangaroo pocket and matching drawstrings'], profile: [] } },
  'character-nana': { top: { remove: ['button-up ', ' with a navy plaid necktie'], name: 'short-sleeve shirt' } },
  'character-emily': { neckAccessory: { remove: [' with a silver cross pendant'], name: 'necklace' } },
  'character-manami': { outerwear: { remove: [' worn open'], profile: [] } },
  'character-miku': { neckAccessory: { hidden: true, profile: ['navy striped bow tie and '] } },
};

const obscured = part => ['rear', 'rear-quarter', 'profile'].includes(part.aspect);

function omit(source, details) {
  let text = source;
  for (const edit of details) {
    const [detail, replacement] = Array.isArray(edit) ? edit : [edit, ''];
    if (!text.includes(detail) || text.indexOf(detail) !== text.lastIndexOf(detail)) return source;
    text = text.replace(detail, replacement);
  }
  return text;
}

export function projectCharacterWardrobe(subject, view) {
  const rules = frontDetails[subject?.id];
  if (!view || !rules || !subject.profile) return subject;
  const owner = CHARACTER_WARDROBE_SOURCES[subject.id];
  const profile = { ...subject.profile };
  const layers = {};
  for (const [key, rule] of Object.entries(rules)) {
    const region = rule.head ? 'head' : ['bottom', 'waistAccessory'].includes(key) ? 'pelvis' : 'torso';
    if (!obscured(view[region])) continue;
    const source = owner.layers[key];
    const text = rule.hidden ? '' : omit(source, rule.remove);
    if (text === source) continue;
    layers[key] = { source, text, name: rule.name };
    for (const [field, recipe] of Object.entries(owner.profile)) {
      if (subject.profile[field] !== getCharacterWardrobeText(subject.id, field)) continue;
      if (recipe.some(part => part.layer === key)) {
        profile[field] = profile[field].replace(source, text).replace(/,\s*,/g, ',').replace(/^[,\s]+|[,\s]+$/g, '');
      } else if (rule.profile) profile[field] = omit(profile[field], rule.profile);
    }
  }
  return Object.keys(layers).length ? { ...subject, profile, projectedCardLayers: layers } : subject;
}

export function characterLayerForView(subject, key, text) {
  const projected = subject?.projectedCardLayers?.[key];
  return projected?.source === text ? projected.text : text;
}
