import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSeededRandom } from '../../lib/engineRandom.js';
import { createEmptyLocks, generatePrompts, getLockControls, normalizeLocks } from '../../lib/engine.js';
import { PROMPT_OUTPUT_CONTRACTS, validatePromptOutputContract } from '../../lib/engine/promptOutputContracts.js';
import { getGrokImagineResult, withGrokImagineForSave } from '../../lib/grokImagineResult.js';
import { CAPTURE_GROUPS, resolveCapture } from '../../lib/observationCaptureMode.js';
import { adoptWorkbenchPerson, prepareCaptureEntry } from '../../lib/observationCaptureImport.js';
import { PAGE3_SCENE_CONDITION_OPTIONS } from '../../lib/page3WorldScene.js';
import { CAPTURE_CROWDS, CAPTURE_SCENE_PEOPLE } from '../../data/observationCaptureMoments.js';
import { buildRestoreLocks, buildMarkdownExport, deserializeFavoritePrompt, parseExportedMarkdownPrompt, serializeFavoritePrompt } from '../saved-cards/cardCodec.js';
import { captureFrameConflict, captureMoments, pickCapture, startCaptureBurst } from './captureEditor.js';

const controls = getLockControls();
const card = controls.find(control => control.key === 'characterProfileId').options.find(option => option.specialSubject === 'character-profile');
const base = { ...createEmptyLocks(), subjectCount: '1', characterProfileId: card.id, captureMode: 'observation' };
const begin = resolveCapture({ seed: 5 }).profile;
const pick = force => pickCapture(begin, force, '', { random: createSeededRandom('capture-output') }).profile;
const make = profile => generatePrompts(1, { ...base, observationCapture: profile }, [], { random: createSeededRandom('capture-output') })[0];
const chestOf = prompt => prompt.extraPrompts.find(entry => entry.id === 'chest-up-portrait').text;
const texts = prompt => [prompt.grokPrompt, prompt.zImagePrompt, prompt.midjourneyPrompt, prompt.nanoBananaPrompt, getGrokImagineResult(prompt), chestOf(prompt)];
const has = (text, part) => text.toLowerCase().includes(part.toLowerCase());
const fields = ['grokPrompt', 'zImagePrompt', 'midjourneyPrompt', 'nanoBananaPrompt', 'extraPrompts'];

test('crowd wording matches the scene builder', () => {
  const { crowd } = PAGE3_SCENE_CONDITION_OPTIONS;
  const plain = options => options.filter(option => option.id).map(({ id, zh, en, withPerson }) => ({ id, zh, en, withPerson }));
  assert.deepEqual(plain(CAPTURE_CROWDS), plain(crowd).filter(option => CAPTURE_CROWDS.some(own => own.id === option.id)));
  assert.equal(CAPTURE_CROWDS.length, 4);
});

test('a crowd replaces the passers-by a place already names, in every output and framing', () => {
  let checked = 0;
  for (const scene of CAPTURE_GROUPS[0].options) for (const crowd of CAPTURE_CROWDS) for (const framing of ['full', 'waist', 'chest']) {
    const profile = { ...pick({ scene: scene.id, foreground: 'none' }), crowd: crowd.id, framing };
    if (captureFrameConflict(profile.selected, { crowd: crowd.id, framing })) continue;
    for (const [index, text] of texts(make(profile)).entries()) {
      const where = [scene.id, crowd.id, framing, index].join('/');
      assert.ok(has(text, crowd.withPerson || crowd.en), where);
      for (const people of CAPTURE_SCENE_PEOPLE[scene.id] || []) assert.ok(!has(text, people), where + ' keeps ' + people);
      checked++;
    }
  }
  assert.ok(checked > 1000, String(checked));
});

test('every later addition reaches the outputs, keeps the contracts and comes back from a saved card', () => {
  const additions = CAPTURE_GROUPS.flatMap(({ key, options }) => options.filter(option => option.fresh).map(option => [key, option]));
  assert.equal(additions.length, 42);
  for (const [key, option] of additions) for (const framing of ['full', 'waist', 'chest']) {
    const profile = { ...pick({ [key]: option.id }), framing, crowd: 'few' };
    if (captureFrameConflict(profile.selected, { framing, crowd: 'few' })) continue;
    const where = option.id + '/' + framing, prompt = make(profile);
    assert.ok(prompt, where);
    assert.equal(prompt.selection.observationCapture.selected[key], option.id, where);
    if (framing !== 'chest') assert.ok(has(prompt.grokPrompt, option.en), where);
    if (key === 'action') assert.ok(has(chestOf(prompt), option.chestEn), where + ' chest');
    for (const text of texts(prompt)) assert.doesNotMatch(text, /undefined|\[object/, where);
    for (const [field, contract] of Object.entries(PROMPT_OUTPUT_CONTRACTS)) {
      const text = contract.source.kind === 'field' ? prompt[contract.source.key] : prompt.extraPrompts.find(entry => entry.id === contract.source.id)?.text;
      assert.deepEqual(validatePromptOutputContract(field, text || '', { mode: 'single' }), [], where + '/' + field);
    }
  }
});

test('crowd and three moments survive a saved card and a Markdown file', () => {
  const profile = startCaptureBurst({ ...pick({ scene: 'cafe-corner', foreground: 'none' }), crowd: 'empty' }, { random: createSeededRandom('three') }).profile;
  assert.equal(profile.burst.length, 3);
  const prompt = make(profile), saved = withGrokImagineForSave(prompt);
  for (const restored of [deserializeFavoritePrompt(serializeFavoritePrompt(saved)), parseExportedMarkdownPrompt(buildMarkdownExport(saved), controls, 'capture')]) {
    const locks = normalizeLocks(buildRestoreLocks(restored.selection, controls));
    assert.equal(locks.observationCapture.crowd, 'empty');
    assert.deepEqual(locks.observationCapture.burst, profile.burst);
    const [again] = generatePrompts(1, locks);
    for (const field of fields) assert.deepEqual(again[field], prompt[field], field);
  }
});

test('three moments share the person, the outfit and the place', () => {
  const profile = startCaptureBurst(begin, { random: createSeededRandom('same') }).profile;
  const prompts = captureMoments(profile).map(make);
  assert.equal(new Set(prompts.map(prompt => prompt.grokPrompt)).size, 3);
  const shared = ({ structured }) => ({ wardrobe: structured.Wardrobe, scene: structured.Scene, lighting: structured.Lighting,
    person: structured.Character.filter(entry => !entry.id.includes('pose-composer')) });
  assert.ok(shared(prompts[0]).person.length);
  for (const prompt of prompts) assert.deepEqual(shared(prompt), shared(prompts[0]));
});

test('entering capture keeps the person on the workbench, or its character card', () => {
  const ordinary = { ...createEmptyLocks(), subjectCount: '1', characterProfileId: 'none', specialSubjectId: 'none', fixedCompositionSetId: 'none' };
  const [prompt] = generatePrompts(1, ordinary, [], { random: createSeededRandom('person') });
  const person = adoptWorkbenchPerson(prepareCaptureEntry(begin, prompt), false);
  assert.equal(person.personSource, 'full-body');
  const [captured] = generatePrompts(1, { ...ordinary, captureMode: 'observation', observationCapture: person });
  assert.deepEqual(captured.structured.Wardrobe, prompt.structured.Wardrobe);
  // A newer person replaces the one brought in last time.
  const [next] = generatePrompts(1, ordinary, [], { random: createSeededRandom('another') });
  const newer = adoptWorkbenchPerson(prepareCaptureEntry(person, next), false);
  assert.notDeepEqual(newer.importedPerson, person.importedPerson);
  assert.equal(adoptWorkbenchPerson({ ...begin, availablePerson: null }, true).personSource, 'card');
  const none = { ...begin, availablePerson: null };
  assert.equal(adoptWorkbenchPerson(none, false), none);
});
