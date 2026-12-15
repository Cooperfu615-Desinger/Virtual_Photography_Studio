// Offline release acceptance. Requires full Git history. Read only the fixed
// Phase 0 commit in a temporary directory, never switch the current checkout.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as current from '../webapp/src/lib/engine.js';
import * as codec from '../webapp/src/features/saved-cards/cardCodec.js';
import { payloads } from './studio_flow_sample.mjs';
import { createPromptAuditPlan } from './validate_prompt_logic.mjs';
import { wardrobeMatrix, summarizeWardrobe, wardrobeAuditCases, summarizeWardrobeAudit } from './wardrobe_visibility_matrix.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const baseline = '3edf6155e1c7d6a6a2566beb49a24435c054b3c3';
const original = name => JSON.parse(readFileSync(join(root, 'Docs/projects/prompt-engine-v2', name + '-baseline.json')));
const readHistorical = (directory, path) => import(pathToFileURL(join(directory, path)).href);

function compareViews(old) {
  const before = old.wardrobeMatrix();
  const after = wardrobeMatrix();
  const reference = original('wardrobe');
  assert.deepEqual(old.summarizeWardrobe(before), reference);
  const summary = summarizeWardrobe(after);
  for (const key of ['shots', 'outputs', 'selections', 'randomDraws', 'front', 'reference']) {
    assert.equal(summary[key], reference[key], key);
  }
  let changed = 0;
  for (const [i, row] of after.entries()) {
    const expected = before[i];
    assert.equal(row.name, expected.name);
    assert.equal(row.degrees, expected.degrees);
    assert.deepEqual(row.draws, expected.draws);
    assert.deepEqual(row.selection, expected.selection);
    if (row.degrees < 90 || row.degrees > 270 || row.name === 'jeans') {
      assert.deepEqual(row.outputs, expected.outputs);
    } else {
      assert.notEqual(row.outputs.gpt, expected.outputs.gpt);
      assert.equal(row.outputs['full-body-character'], expected.outputs['full-body-character']);
      changed++;
    }
  }
  assert.equal(changed, 35);
  return { shots: summary.shots, outputs: summary.outputs, changed };
}

function generateBatch(engine, scenario) {
  const random = engine.createSeededRandom(scenario.seed);
  const draws = [];
  const prompts = engine.generatePrompts(scenario.count, { ...engine.createEmptyLocks(), ...scenario.locks }, [],
    { random() { const value = random(); draws.push(value); return value; } });
  return { draws, prompts };
}

// §7 jewelry v1 excludes two automatic choices. Verify the exact former
// selection and full-body prose at the five reviewed positions. Saved inputs
// still pass all original readback checks.
const cameoId = 'wardrobe:頸部-neck-accessories:復古浮雕墜飾頸鍊:8';
const boloId = 'wardrobe:頸部-neck-accessories:波洛領帶:19';
const cameo = 'vintage cameo pendant detail, subtle antique-inspired neck accent';
const bolo = 'bolo tie detail, slim cord necktie with small metal tips';
const stud = 'small metallic earring detail, subtle understated jewelry styling';
const necklaceChanges = new Map([
  ['audit 100', [cameoId, 'She wears '+cameo+'. ', '']],
  ['audit 197', [cameoId, stud+'; and '+cameo, 'and '+stud]],
  ['1700000000000-000109', [cameoId, 'She wears '+cameo+'. ', '']],
  ['1700000000000-000092', [cameoId, '; and '+cameo, '']],
  ['1700000000000-000063', [boloId, 'She wears '+bolo+'. ', '']],
]);
function expectedReference(label, text) {
  const change = necklaceChanges.get(label);
  if (!change) return text;
  const [,before,after] = change;
  assert.equal(text.split(before).length, 2, label);
  return text.replace(before,after);
}

function compareSelection(before, after, removed, label) {
  const expected = { ...before };
  if (necklaceChanges.has(label)) {
    assert.equal(before.neckAccessoryId,necklaceChanges.get(label)[0]);
    if (label.startsWith('audit ')) expected.neckAccessoryId = '';
    else delete expected.neckAccessoryId;
  }
  if (removed) {
    for (const key of [removed + 'Id', removed + 'ColorId']) {
      assert.ok(before[key], label + '/' + key);
      assert.ok(!after[key], label + '/' + key);
      if (Object.hasOwn(after, key)) expected[key] = '';
      else delete expected[key]; // compact records omit empty values
    }
  }
  assert.deepEqual(after, expected, label);
}

function compareAudit(old, matrix) {
  const before = matrix.wardrobeAuditCases();
  const after = wardrobeAuditCases();
  assert.deepEqual(matrix.summarizeWardrobeAudit(before), original('audit'));
  const summary = summarizeWardrobeAudit(after);
  assert.equal(summary.outputs, 1374);
  assert.deepEqual(summary.diagnostics, { twoShoes: [], alternatives: [], peplum: [] });
  const changes = new Map([[1, 'shoes'], [10, 'shoes'], [68, 'legwear'], [86, 'legwear'],
    [89, 'legwear'], [171, 'shoes'], [198, 'shoes']]);
  let count = 0, draws = 0;
  for (const scenario of createPromptAuditPlan(200, 'prompt-quality-baseline')) {
    const previous = generateBatch(old, scenario);
    const next = generateBatch(current, scenario);
    assert.deepEqual(next.draws, previous.draws);
    draws += next.draws.length;
    for (const [i, p] of previous.prompts.entries()) {
      const n = next.prompts[i];
      assert.deepEqual(p.selection, before[count].selection);
      assert.deepEqual(n.selection, after[count].selection);
      const slot = changes.get(++count);
      compareSelection(p.selection, n.selection, slot, 'audit ' + count);
      if (slot) {
        const key = slot + 'Id';
        assert.ok(!scenario.locks[key] || scenario.locks[key] === 'random');
        assert.equal(p.structured.Wardrobe.length, n.structured.Wardrobe.length + 1);
        assert.deepEqual(n.structured.Wardrobe, p.structured.Wardrobe.filter(o => o.id !== p.selection[key]));
      } else {
        const label = 'audit ' + count;
        const oldNeck = necklaceChanges.get(label)?.[0];
        if (oldNeck) assert.ok(!scenario.locks.neckAccessoryId);
        const expected = oldNeck ? p.structured.Wardrobe.filter(o=>o.id!==oldNeck) : p.structured.Wardrobe;
        assert.equal(p.structured.Wardrobe.length-expected.length,oldNeck ? 1 : 0);
        assert.deepEqual(n.structured.Wardrobe, expected);
        assert.equal(after[count - 1].outputs['full-body-character'], expectedReference(label,before[count - 1].outputs['full-body-character']));
      }
    }
  }
  assert.equal(count, 200);
  assert.equal(draws, 6107);
  return { count, outputs: summary.outputs, draws, changes: [...changes], diagnostics: summary.diagnostics };
}

function compareLibrary(old, oldCodec, previous) {
  const previousControls = old.getLockControls();
  const controls = current.getLockControls();
  const changes = new Map([[3, 'shoes'], [32, 'shoes'], [49, 'shoes'], [87, 'legwear'], [88, 'legwear'], [131, 'shoes']]);
  const counts = {};
  assert.equal(previous.digest, 'bd0f259d1daaa2856808954822762df2d011078bae7ed8221f437b72a481296b');
  assert.equal(previous.payloads.length, 150);
  assert.equal(payloads.length, previous.payloads.length);
  const withoutDate = prompt => ({ ...prompt, date: '' });
  for (const [i, card] of previous.payloads.entries()) {
    const id = card.i, fresh = payloads[i];
    const original = JSON.stringify(card);
    const pre = oldCodec.deserializeFavoritePrompt(JSON.parse(original));
    const restored = codec.deserializeFavoritePrompt(card);
    assert.deepEqual(restored, pre, id);
    assert.deepEqual(codec.serializeFavoritePrompt(restored), oldCodec.serializeFavoritePrompt(pre), id);
    assert.deepEqual(codec.buildRestoreLocks(restored.selection, controls),
      oldCodec.buildRestoreLocks(pre.selection, previousControls), id);
    const markdown = oldCodec.buildMarkdownExport(pre);
    const imported = codec.parseExportedMarkdownPrompt(markdown, controls, id);
    assert.deepEqual(withoutDate(imported),
      withoutDate(oldCodec.parseExportedMarkdownPrompt(markdown, previousControls, id)), id);
    for (const key of ['grokPrompt', 'zImagePrompt', 'midjourneyPrompt', 'nanoBananaPrompt', 'extraPrompts']) {
      assert.deepEqual(imported[key], pre[key], id + '/' + key);
    }
    assert.equal(JSON.stringify(card), original);
    assert.equal(fresh.i, id);
    assert.match(fresh.m, / --v 9 /);
    const slot = changes.get(Number(id.slice(-6)));
    compareSelection(card.l, fresh.l, slot, id);
    assert.deepEqual(fresh.e.map(item => item.id), card.e.map(item => item.id));
    const record = row => ({ gpt: row.g, grok: row.z, ai: row.m, 'nano-banana-2.1': row.nb,
      ...Object.fromEntries(row.e.map(item => [item.id, item.text])) });
    const oldText = record(card);
    const text = record(fresh);
    assert.equal(Object.keys(text).length, 7);
    for (const [key, value] of Object.entries(text)) {
      assert.ok(value.trim());
      assert.doesNotMatch(value, /,\s*,|, and ,|\bundefined\b|\[object Object\]/i);
      if (oldText[key] !== value) counts[key] = (counts[key] || 0) + 1;
    }
    if (!slot) assert.equal(text['full-body-character'], expectedReference(id,oldText['full-body-character']));
  }
  assert.equal(counts['full-body-character'], changes.size + 3);
  return { cards: payloads.length, outputs: payloads.length * 7, changes: [...changes], changedTexts: counts };
}

function checkSweep() {
  const summary = JSON.parse(execFileSync(process.execPath,
    [join(root, 'scripts/wardrobe_visibility_sweep.mjs')], { encoding: 'utf8' }));
  const reference = original('sweep');
  const additions = Object.keys(JSON.parse(readFileSync(join(root,'scripts/lib/jewelryCatalogHistory.json'),'utf8'))).length;
  assert.equal(summary.rows,reference.rows + 8 * additions);
  assert.equal(summary.outputCount,reference.outputCount + 104 * additions);
  assert.equal(summary.catalog,reference.catalog + additions);
  for (const key of ['rows', 'outputCount', 'selectionsAndRandom', 'catalog', 'profiles', 'counts']) {
    assert.deepEqual(summary.historical[key], reference[key], key);
  }
  return { cases: summary.rows, outputs: summary.outputCount, catalog: summary.catalog, profiles: summary.profiles };
}

const directory = mkdtempSync(join(tmpdir(), 'vps-wardrobe-acceptance-'));
try {
  const tar = execFileSync('git', ['-C', root, 'archive', baseline, 'webapp/src', 'webapp/package.json', 'functions/shared',
    'scripts/validate_prompt_logic.mjs', 'scripts/studio_flow_sample.mjs', 'scripts/wardrobe_visibility_matrix.mjs'],
  { maxBuffer: 128 * 1024 * 1024 });
  execFileSync('tar', ['-xf', '-', '-C', directory], { input: tar });
  const old = await readHistorical(directory, 'webapp/src/lib/engine.js');
  const oldCodec = await readHistorical(directory, 'webapp/src/features/saved-cards/cardCodec.js');
  const matrix = await readHistorical(directory, 'scripts/wardrobe_visibility_matrix.mjs');
  const previous = await readHistorical(directory, 'scripts/studio_flow_sample.mjs');
  console.log(JSON.stringify({ baseline, views: compareViews(matrix), audit: compareAudit(old, matrix),
    library: compareLibrary(old, oldCodec, previous), sweep: checkSweep() }, null, 2));
} finally {
  rmSync(directory, { recursive: true, force: true });
}
