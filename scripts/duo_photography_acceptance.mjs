// Offline only. Run from the project root. No model or browser credentials.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const src = pathToFileURL(resolve('webapp/src')).href;
const { generatePrompts, getLockControls } = await import(src + '/lib/engine.js');
const { actions } = await import(src + '/lib/engine/duoActions.js');
const { applyWritingVersions, WRITING_VERSIONS } = await import(src + '/lib/promptWritingVersions.js');
const { getGrokImagineResult, withGrokImagineForSave } = await import(src + '/lib/grokImagineResult.js');
const { createSavedCardsArchive, parseSavedCardsArchive } = await import(src + '/features/saved-cards/savedCardArchive.js');
const controls = getLockControls();
const frames = controls.find(c => c.key === 'framingId').options;
const orbits = controls.find(c => c.key === 'orbitId').options.filter(o => o.zh.includes('度'));
assert.equal(orbits.length, 8);
const cards = new Map();
let outputs = 0;
for (const [i, action] of actions.entries()) {
  for (const lead of ['A', 'B']) {
    const frame = frames[i % frames.length];
    const orbit = orbits[i % orbits.length];
    const duoStudio = { action: action.id, lead, focus: 'A', faceB: 'smile', moment: 'mid', layout: 'thirds', variation: 'candid' };
    const locks = { subjectCount: '2', framingId: frame.id, orbitId: orbit.id, duoStudio };
    const [p] = generatePrompts(1, locks, [], { writingVersions: true, random: () => 0.35 });
    assert.deepEqual(p.selection.duoStudio, duoStudio);
    const entries = { gpt: p.grokPrompt, nano: p.nanoBananaPrompt };
    for (const [key, versions] of Object.entries(WRITING_VERSIONS)) {
      for (const [version] of versions) {
        const q = applyWritingVersions(p, { [key]: version });
        entries[key + version] = key === 'ai' ? q.midjourneyPrompt : key === 'grok' ? q.zImagePrompt : getGrokImagineResult(q);
      }
    }
    assert.equal(Object.keys(entries).length, 11);
    const expected = action.en.replaceAll('$1', lead === 'A' ? 'Woman 1' : 'Woman 2')
      .replaceAll('$2', lead === 'B' ? 'Woman 1' : 'Woman 2').toLowerCase();
    for (const [version, text] of Object.entries(entries)) {
      const label = [action.id, lead, version, frame.zh].join('/');
      assert.match(text, /focus on Woman 1/i, label);
      assert.ok(text.toLowerCase().includes(expected), label);
      assert.doesNotMatch(text, /\$[12]|\$other|undefined|\[object Object\]/, label);
      outputs++;
    }
    const key = action.group + lead;
    if (!cards.has(key)) cards.set(key, { ...withGrokImagineForSave(p), id: action.id + lead });
  }
}
for (const card of cards.values()) {
  const zip = await createSavedCardsArchive([card], 0, 'uint8array');
  const [restored] = await parseSavedCardsArchive(zip, controls);
  assert.deepEqual(restored.selection.duoStudio, card.selection.duoStudio);
  assert.equal(restored.grokPrompt, card.grokPrompt);
}
console.log({ actions: actions.length, outputs, archives: cards.size });

// No random draw, selection or writing differences when returning to single.
function sample(locks) {
  let draws = 0;
  const [prompt] = generatePrompts(1, locks, [], {
    writingVersions: true, random: () => (++draws * 0.317) % 1,
  });
  const saved = withGrokImagineForSave(prompt);
  const { id, date, ...stable } = saved;
  assert.ok(id && date);
  return { stable, draws };
}
const studio = { action: 'hair', lead: 'B', focus: 'A' };
assert.deepEqual(sample({ subjectCount: '1', duoStudio: studio }), sample({ subjectCount: '1' }));
assert.deepEqual(sample({ subjectCount: '2', duoStudio: { action: 'unknown' } }), sample({ subjectCount: '2' }));
const oldLocks = { subjectCount: '2', duoPoseId: 'model-natural', duoPoseBaseId: 'none', duoExpressionId: 'none' };
const cameraOnly = sample({ ...oldLocks, duoStudio: { focus: 'A' } });
assert.equal(cameraOnly.stable.selection.duoPoseId, oldLocks.duoPoseId);
assert.match(cameraOnly.stable.grokPrompt, /focus on Woman 1/i);
assert.match(cameraOnly.stable.grokPrompt, /spontaneous natural two-person moment/i);
console.log('Single, unknown action and legacy pose with camera-only selection passed');
