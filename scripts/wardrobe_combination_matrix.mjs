// Extended, offline stress cases for the currently selectable camera, garments
// and writing versions. Use the resolved orbit, since some framings correct it.
import assert from 'node:assert/strict';
import database from '../webapp/src/data/database.json' with { type: 'json' };
import { getLockControls } from '../webapp/src/lib/engine.js';
import { getNewMidjourneyParameterSettings } from '../webapp/src/lib/engine/midjourneyParameterContract.js';
import { buildDllWritingSources } from '../webapp/src/lib/promptWritingVersions.js';
import { renderWardrobe, wardrobeAngles, wardrobeExamples, wardrobeLocks } from './wardrobe_visibility_matrix.mjs';

const controls = getLockControls();
const choices = key => controls.find(c => c.key === key).options.filter(o => o.id && o.zh !== '全無' && o.zh !== '隨機');
const settings = getNewMidjourneyParameterSettings();
const reference = 'full-body-character';

function everyVersion(prompt, label, check) {
  let count = 0;
  for (const { id, value, writingTexts } of buildDllWritingSources(prompt, {})) {
    const variants = writingTexts || { default: value };
    assert.ok(Object.values(variants).includes(value), label + ' / ' + id);
    for (const [version, text] of Object.entries(variants)) {
      const context = [label, id, version].join(' / ');
      assert.ok(text?.trim(), context);
      assert.doesNotMatch(text, /,\s*,|, and ,|\bundefined\b|\[object Object\]|garmentStructure|hiddenFastener|whenHidden/i, context);
      check(text, id, context);
      count++;
    }
  }
  assert.equal(count, prompt.selection.subjectCount === '2' ? 11 : 13, label);
  return count;
}

function cameraCases() {
  const orbits = wardrobeAngles.map(zh => choices('orbitId').find(o => o.zh === zh).id);
  const framing = choices('framingId'), angles = choices('angleId');
  const total = { framings: framing.length, angles: angles.length, shots: 0, versions: 0, corrected: 0, hidden: 0 };
  const jacket = { ...wardrobeExamples.punk, ...wardrobeExamples.shirt, ...wardrobeExamples.belt,
    outerwearColorId: '黑色', topColorId: '白色' };
  const hardware = ['prominent zipper hardware', 'zipped halfway up', 'off-center buckle',
    'placket construction', 'cartoon doodle chest graphic'];
  for (const crop of framing) for (const angle of angles) for (const orbitId of orbits) {
    const locks = wardrobeLocks(jacket, { ...settings, framingId: crop.id, angleId: angle.id, orbitId,
      specifiedActionId: 'specified-standing-natural' });
    const label = [crop.zh, angle.zh, orbitId].join(' / ');
    const { prompt, outputs } = renderWardrobe(locks, 'v2-all-camera', { writingVersions: true });
    const actual = orbits.indexOf(prompt.selection.orbitId);
    assert.ok(actual >= 0, label);
    assert.equal(prompt.selection.framingId, crop.id, label);
    for (const key of Object.keys(jacket)) assert.equal(prompt.selection[key], locks[key], label + ' / ' + key);
    if (prompt.selection.orbitId !== orbitId) total.corrected++;
    const hidden = actual >= 2 && actual <= 6;
    if (hidden) total.hidden++;
    total.versions += everyVersion(prompt, label, (text, id, context) => {
      if (id === reference) {
        assert.match(text, /9:16/);
        for (const phrase of hardware) assert.ok(text.includes(phrase), context + ' / ' + phrase);
      } else if (hidden) {
        for (const phrase of hardware) assert.ok(!text.includes(phrase), context + ' / ' + phrase);
        assert.doesNotMatch(text, /open above the zipper|single playful illustrated front print|centered on the chest/i, context);
      }
    });
    // Crops can omit garments. The full-length shot must show both layers.
    if (crop.zh === '全身鏡頭 (Full Body Shot)') {
      assert.match(outputs.gpt, /black fitted punk leather jacket with metal studs/i, label);
      assert.match(outputs.gpt, /white shirt, crisp cotton poplin/i, label);
      assert.match(outputs.gpt, /studded leather waist belt/i, label);
      if (!hidden) for (const phrase of hardware) assert.ok(outputs.gpt.includes(phrase), label + ' / ' + phrase);
    }
    total.shots++;
  }
  assert.equal(total.shots, 960);
  return total;
}

function bundledCases() {
  const total = { footwear: 0, legwear: 0, shots: 0, versions: 0 };
  for (const row of database.Wardrobe['套裝 (Outfit Presets)']) {
    for (const part of row.garmentStructure?.features || []) {
      if (!['footwear', 'legwear'].includes(part.type)) continue;
      total[part.type]++;
      const shoes = part.type === 'footwear';
      for (const role of ['', 'A', 'B']) {
        const key = (shoes ? 'shoes' : 'legwear') + role + 'Id';
        const field = 'outfitPreset' + role + 'Id';
        const other = role === 'A' ? 'B' : 'A';
        const base = { topId: '全無', pantsId: '全無',
          ...(role ? { ['top' + other + 'Id']: '短袖上衣', ['pants' + other + 'Id']: '直筒牛仔褲' } : {}) };
        for (const state of ['none', 'random', 'explicit']) {
          let previous;
          for (const orbitId of wardrobeAngles) {
            const fields = { ...base, orbitId, ...(state === 'explicit' ? { [key]: shoes ? '芭蕾平底鞋' : '短襪' } : {}) };
            const locks = wardrobeLocks(fields, { ...settings, [field]: row.stableId, subjectCount: role ? '2' : '1',
              ...(state === 'random' ? { [key]: '' } : {}) });
            const label = [row.zh, key, orbitId, state].join(' / ');
            const { prompt, outputs, draws } = renderWardrobe(locks, 'pairs-v2/' + row.stableId + '/' + role,
              { writingVersions: true });
            assert.equal(prompt.selection[field], row.stableId, label);
            assert.equal(prompt.selection.orbitId, locks.orbitId, label);
            if (state === 'explicit') assert.equal(prompt.selection[key], locks[key], label);
            else assert.ok(!prompt.selection[key] || prompt.selection[key].includes('全無'), label);
            const stable = { source: prompt.structured.Wardrobe, draws, reference: outputs[reference] };
            if (previous) assert.deepEqual(stable, previous, label);
            previous = stable;
            total.versions += everyVersion(prompt, label, (text, id, context) => {
              const embedded = text.toLowerCase().includes(part.text.toLowerCase());
              if (state === 'explicit') assert.equal(embedded, false, context);
              if (id !== 'gpt' && id !== reference) return;
              if (state === 'explicit') assert.match(text, shoes ? /ballet flats/i : /ankle socks/i, context);
              else assert.ok(embedded, context);
            });
            total.shots++;
          }
        }
      }
    }
  }
  assert.equal(total.footwear, 24);
  assert.equal(total.legwear, 6);
  assert.equal(total.shots, 2160);
  assert.equal(total.versions, 25200);
  return total;
}

console.log(JSON.stringify({ camera: cameraCases(), bundled: bundledCases() }, null, 2));
