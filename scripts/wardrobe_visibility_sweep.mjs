// Extended LOCAL audit. Pass --rows for JSONL output, with summary on stderr.
// Includes the combined preset/dress menu as well as the historic dress key.
import jewelry from './lib/jewelryCatalogHistory.json' with {type:'json'};
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { getLockControls } from '../webapp/src/lib/engine.js';
import { getNewMidjourneyParameterSettings } from '../webapp/src/lib/engine/midjourneyParameterContract.js';
import { buildDllWritingSources, WRITING_VERSIONS } from '../webapp/src/lib/promptWritingVersions.js';
import { wardrobeLocks, wardrobeAngles, renderWardrobe } from './wardrobe_visibility_matrix.mjs';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const read = path => JSON.parse(readFileSync(new URL('../knowledge_base/catalog/' + path, import.meta.url), 'utf8'));
const { categories } = read('index.json').sections.find(section => section.name === 'Wardrobe');
const catalog = new Map(categories.flatMap(c => read(c.path).entries.map(item => [item.id, item])));
const targets = new Set([...catalog.values()].filter(item => item.zh !== '全無' && !item.outerwear?.retired).map(item => item.id));
const profiles = new Set();
const covered = new Set();
const counts = {};
const historicalCounts = {};
const additions = new Set();
const draws = [];
const texts = createHash('sha256');
let outputCount = 0;
const detailed = process.argv.includes('--rows');

function matchingFields(key, option) {
  const fields = {};
  if (['specialOutfitId', 'dressId', 'outfitPresetId', 'characterProfileId'].includes(key)) {
    Object.assign(fields, { topId: '全無', pantsId: '全無' });
  }
  if (key === 'skirtId') fields.pantsId = '全無';
  if (key.startsWith('outerwear')) {
    fields.outerwearId = option.zh === '扣子扣一半' ? '丹寧外套' : '龐克風皮衣';
    fields.outerwearOpeningId = '正常';
    fields.outerwearStylingId = '正常穿著';
  }
  if (['eyewearColorId', 'eyewearPlacementId'].includes(key)) fields.eyewearId = '粗框眼鏡';
  return fields;
}

for (const { key, options } of getLockControls()) {
  if (/[AB](?:Color|Opening|Fit|Pattern|Styling|Placement)?Id$/.test(key)) continue;
  for (const option of options || []) {
    const id = option.id;
    if (!id || ['隨機', '全無'].includes(option.zh)) continue;
    if (key !== 'characterProfileId' && !targets.has(id)) continue;
    const fields = matchingFields(key, option);
    for (const [index, orbitId] of wardrobeAngles.entries()) {
      const locks = wardrobeLocks({ ...fields, orbitId }, { ...getNewMidjourneyParameterSettings(), [key]: id });
      const { prompt, draws: random } = renderWardrobe(locks, 'wardrobe-catalog-v2/' + id, { writingVersions: true });
      assert.equal(prompt.selection.orbitId, locks.orbitId, key + '/' + id);
      const outputs = {};
      for (const source of buildDllWritingSources(prompt, {})) {
        outputs[source.id] = source.value;
        for (const [version] of WRITING_VERSIONS[source.id]?.slice(1) || []) {
          outputs[source.id + '/' + version] = source.writingTexts?.[version];
        }
      }
      assert.equal(Object.keys(outputs).length, 13, id);
      for (const [out, text] of Object.entries(outputs)) assert.ok(text?.trim(), id + '/' + out);
      if (prompt.selection[key] === id) (key === 'characterProfileId' ? profiles : covered).add(id);
      const row = { key, id, d: index * 45, selection: hash(prompt.selection), rng: hash(random), outputs };
      draws.push([id, row.d, row.selection, row.rng]);
      texts.update(JSON.stringify(outputs));
      counts[key] = (counts[key] || 0) + 1;
      if (Object.hasOwn(jewelry,id)) additions.add(id);
      else historicalCounts[key] = (historicalCounts[key] || 0) + 1;
      outputCount += Object.keys(outputs).length;
      if (detailed) console.log(JSON.stringify(row));
    }
  }
}
assert.deepEqual([...targets].filter(id => !covered.has(id)), [], 'Unexercised active wardrobe IDs');
assert.deepEqual([...additions].sort(), Object.keys(jewelry).sort());
const previous = draws.filter(([id])=>!additions.has(id));
const historical = {rows:previous.length, outputCount:previous.length*13, selectionsAndRandom:hash(previous),
  catalog:covered.size-additions.size, profiles:profiles.size, counts:historicalCounts};
const report = { rows: draws.length, outputCount, selectionsAndRandom: hash(draws), texts: texts.digest('hex'),
  catalog: covered.size, profiles: profiles.size, counts, historical };
(detailed ? console.error : console.log)(JSON.stringify(report, null, 2));
