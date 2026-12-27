import { catalogFor, modelFor } from '../../lib/engine/performanceCatalog.js';
import { keys, sections } from '../../lib/engine/performanceState.js';
import { directions, moodFor } from '../../lib/engine/headGaze.js';
import { headReferences, performancePicture } from '../visualAtlas/performance.js';
import { actions } from '../../lib/engine/duoActions.js';

// Display the requested choices, including suspended parts. A random draw
// belongs to the output preview and must never look like a manual selection.
export function performanceCards(locks, controls, context, duo) {
  const panel = { id: duo ? 'duo' : 'single' };
  const catalog = catalogFor(controls);
  const cards = [];
  const action = duo && actions.find(x => x.id === locks.duoStudio?.action);
  if (action) cards.push({ panel, control: { key: 'duoAction', label: '雙人指定動作' }, item: action });
  for (const role of duo ? ['A', 'B'] : ['single']) {
    const model = modelFor(locks, role, catalog, context);
    for (const part of keys) {
      const state = model.state[part];
      let item = model.item[part];
      if (part === 'gaze') item = moodFor(state) || directions.find(x => x.id === state.id);
      if (part === 'head' && state.id !== 'none') {
        const refs = headReferences(locks, context, model);
        item = refs.items.find(x => x.id === refs.value) || item;
      }
      if (!item || ['none', 'random', ''].includes(item.id)) continue;
      // A direct mannequin URL would override the atlas portrait and its fallback chain.
      const photo = part === 'expression' && item.code
        ? { atlasVariant: state.strength || 'natural', image: undefined }
        : item.image ? { image: item.image } : performancePicture(part, item, state);
      cards.push({
        panel, role, field: part, item: { ...item, ...photo },
        control: { key: role + '-' + part, label: sections[part] },
        status: model.paused[part] ? '暫停' : state.locked ? '鎖定' : '',
      });
    }
  }
  return cards;
}

export function galleryTarget(key) {
  if (key === 'locationId') return 'location';
  // A selected bottom uses its actual pants/skirt control. Only the mixed list uses bottomChoice.
  return key;
}
