import { rearShoulderStyle } from '../../lib/engine/wardrobeLayers.js';
import { projectedGarmentForms, projectedClosureText } from '../../lib/engine/wardrobeProjection.js';
import { resolveOuterwearBase } from '../../lib/engine/outerwearModel.js';
import { isFullyClosedOpening } from '../../lib/engine/outerwearClosure.js';
import { isUnderbustTopFit, UNDERBUST_UNTUCKED_SOURCE } from '../../lib/engine/underbustTopFit.js';

const indexes = new WeakMap();
const itemKey = /^(specialOutfit|outfitPreset|top|pants|skirt|dress|shoes|outerwear|headAccessory|neckAccessory|waistAccessory)([AB]?)Id$/;
const normalize = text => text.toLowerCase().replace(/\s+/g, ' ').trim();

function indexFor(controls, map) {
  if (indexes.has(controls)) return indexes.get(controls);
  const index = [];
  for (const { key, options } of controls) {
    const parts = key.match(itemKey);
    if (!parts) continue;
    const [, category, role] = parts;
    const fits = category === 'outerwear' ? map.get(`outerwear${role}FitId`)?.options?.filter(o => o.meta?.outerwearFit) : [];
    const forms = new Map();
    for (const item of options) {
      if (category === 'outfitPreset' && map.get(`dress${role}Id`)?.options.some(d => d.id === item.id)) continue;
      for (const visible of projectedGarmentForms(controls, item)) {
        for (const fit of [null, ...(fits || [])]) {
          const en = resolveOuterwearBase(visible, fit) || visible.en;
          const phrase = normalize(en);
          if (!phrase) continue;
          // If two distinct items reduce to identical prose, neither is proof.
          if (!forms.has(phrase)) forms.set(phrase, { item, visible: { ...visible, en }, fit, phrase });
          else if (forms.get(phrase)?.item.id !== item.id) forms.set(phrase, null);
        }
      }
    }
    index.push({ key, role, category, forms: [...forms.values()].filter(Boolean).sort((a, b) => b.phrase.length - a.phrase.length) });
  }
  indexes.set(controls, index);
  return index;
}

function containsPhrase(text, phrase) {
  for (let i = text.indexOf(phrase); i >= 0; i = text.indexOf(phrase, i + 1)) {
    if (!/[a-z0-9-]/.test(text[i - 1] || '') && !/[a-z0-9-]/.test(text[i + phrase.length] || '')) return true;
  }
  return false;
}

// Apply only to prose imports. Snapshot decoders retain their own raw selection.
// Keep the original option in matchedControls, and the projected phrase solely
// for the ownership checks used by color recovery.
export function recoverProjectedWardrobe({ controls, map, locks, context, normalizedPrompt }) {
  const matches = new Map();
  const displayed = new Map();
  // Character Profile Card outfits have an independent source. A matching
  // fragment does not imply an override of the main wardrobe controls.
  if (!context.duo && /\bcharacter profile card:/.test(context.single)) return { matches, displayed };
  const subject = normalizedPrompt.match(/\bsubject:\s*(.*?)(?=\b(?:wardrobe|pose and composition|scene|lighting|camera look):|$)/)?.[1];
  const selected = key => map.get(key)?.options?.find(o => o.id === locks[key] && o.zh !== '全無');
  if (context.duo && context.roles.A && context.roles.B && locks.subjectCount !== '2') {
    const duo = map.get('subjectCount')?.options?.find(o => o.id === '2');
    if (duo) matches.set('subjectCount', duo);
  }
  for (const { key, role, category, forms } of indexFor(controls, map)) {
    if (Boolean(role) !== context.duo || (selected(key) && category !== 'outerwear')) continue;
    const source = ['headAccessory', 'neckAccessory'].includes(category) && subject ? subject : context.single;
    const text = role ? context.roles[role] : source;
    if (!text) continue;
    const hits = forms.filter(({ phrase, visible }) => containsPhrase(text, phrase)
      && (!visible.meta?.effectiveUnderbustTop || isUnderbustTopFit(selected(`topFit${role}Id`))));
    if (!hits.length || hits.some(hit => hit.item.id !== hits[0].item.id)) continue;
    const { item, visible, fit } = hits[0];
    if (selected(key) && (selected(key).id !== item.id || visible.meta?.rearLayer !== 'hidden')) continue;
    matches.set(key, item);
    displayed.set(key, visible);
    if (fit && !selected(`outerwear${role}FitId`)) matches.set(`outerwear${role}FitId`, fit);
    if (category === 'top' && isUnderbustTopFit(selected(`topFit${role}Id`))
      && containsPhrase(text, UNDERBUST_UNTUCKED_SOURCE)) {
      const style = `topStyling${role}Id`;
      const loose = map.get(style)?.options.find(o => o.id === 'untucked');
      if (loose && !selected(style)) matches.set(style, loose);
    }
  }
  for (const role of context.duo ? ['A','B'] : ['']) {
    const key = `outerwear${role}Id`;
    const coat = displayed.get(key) || selected(key);
    if (!coat) continue;
    const text = role ? context.roles[role] : context.single;
    const fitKey = `outerwear${role}FitId`;
    const name = normalize(displayed.get(key)?.en || resolveOuterwearBase(coat, selected(fitKey)) || coat.en);
    const styleKey = `outerwear${role}StylingId`;
    const style = rearShoulderStyle(text);
    if (style && !selected(styleKey)) {
      const option = map.get(styleKey)?.options.find(o => o.id.replace(/:[ab]$/, '') === style);
      if (option) matches.set(styleKey, option);
    }
    const openingKey = `outerwear${role}OpeningId`;
    const closed = map.get(openingKey)?.options?.find(isFullyClosedOpening);
    if (!closed || selected(openingKey)) continue;
    const variants = [closed, { ...closed, meta: { ...closed.meta, hiddenFastener: true }, en: 'worn closed' }];
    if (variants.some(value => containsPhrase(text, `${name}, ${normalize(projectedClosureText(coat, value))}`))) {
      matches.set(openingKey, closed);
    }
  }
  return { matches, displayed };
}
