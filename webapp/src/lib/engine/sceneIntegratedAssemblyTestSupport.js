import { isOutdoorWall } from './outdoorWalls.js';
// Node-only regression tooling, never a production import.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createEmptyLocks, createSeededRandom, generatePrompts, getKnowledgeBaseSnapshot, getLockControls } from '../engine.js';
import { PROMPT_OUTPUT_CONTRACTS } from './promptOutputContracts.js';
import { POSE_COMPOSER_ANCHOR_OPTIONS, POSE_COMPOSER_HAND_OPTIONS, POSE_COMPOSER_PROP_OPTIONS } from './poseComposerOptions.js';
import { normalizeZImageOnLocationForLegacy } from './zImageOnLocationTestSupport.js';
import { LEGACY_BODY_CATALOG_ITEMS, generateLegacyBodyPrompts } from './bodyTypeLegacyTestSupport.js';
import { normalizeShibuyaPromptForLegacy } from './shibuyaSceneTestSupport.js';
import { prepareImmutableRuntimeLibrary } from './runtimeCache.js';
import { createHistoricalFixtureMemo } from './historicalFixtureMemoTestSupport.js';

// These immutable pre-Nano baselines own the six historical outputs. New
// optional outputs have their own baseline, rather than rewriting old hashes.
export const OUTPUT_FIELDS = Object.freeze(Object.keys(PROMPT_OUTPUT_CONTRACTS).filter(field => field !== 'nanoBananaPrompt'));

// Freeze the pre-extension body pool for immutable legacy random/selection hashes.
// Current behavior and the new option remain covered by live-catalog tests.
export const PRE_HOURGLASS_BODY_CATALOG = getKnowledgeBaseSnapshot();
// Historical random-pool baselines predate both Lawson scenes.
for (const [category, items] of Object.entries(PRE_HOURGLASS_BODY_CATALOG.Locations)) {
  PRE_HOURGLASS_BODY_CATALOG.Locations[category] = items.filter(item => !item.zh.includes('日本 Lawson 便利商店') && !isOutdoorWall(item.stableId));
}
PRE_HOURGLASS_BODY_CATALOG.Character['體態 (Body Type)'] = LEGACY_BODY_CATALOG_ITEMS
  .filter((item) => item.zh !== '豐胸纖腰沙漏身形');
prepareImmutableRuntimeLibrary(PRE_HOURGLASS_BODY_CATALOG);

export function stableValue(value) {
  if (Array.isArray(value)) return value.map(stableValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().filter((key) => value[key] !== undefined)
      .map((key) => [key, stableValue(value[key])]));
  }
  return value;
}

export function digest(value) {
  return createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(stableValue(value))).digest('hex');
}

export function materializeSceneFixture(fixture, controls = getLockControls()) {
  const locks = createHistoricalNoneLocks(controls);
  // Historical fixtures used the old empty-valued scene preference.
  for (const [key, selector] of Object.entries(fixture.locks)) {
    if (key === 'sceneAttributeId' && (selector?.byZh === '未指定' || selector === '')) {
      locks[key] = '';
      continue;
    }
    const control = controls.find((item) => item.key === key);
    assert.ok(control, `${fixture.id}: unknown control ${key}`);
    if (selector && typeof selector === 'object' && !Array.isArray(selector)) {
      assert.equal(typeof selector.byZh, 'string', `${fixture.id}.${key}: expected byZh`);
      const matches = control.options?.filter((item) => item.zh === selector.byZh) || [];
      assert.equal(matches.length, 1, `${fixture.id}.${key}: ambiguous/missing ${selector.byZh}`);
      locks[key] = matches[0].id;
    } else {
      if (control.options?.length && typeof selector === 'string' && selector !== 'random') {
        assert.equal(control.options.filter((item) => item.id === selector).length, 1,
          `${fixture.id}.${key}: unknown raw id ${selector}`);
      }
      locks[key] = Array.isArray(selector) ? [...selector] : selector;
    }
  }
  return locks;
}

// Freeze historical inputs, not the evolving meaning of "all none". New silence
// options have their own explicit regression matrix in engineOptionalSilence.test.
export function createHistoricalNoneLocks(controls = getLockControls()) {
  const locks = { ...createEmptyLocks() };
  for (const control of controls) {
    if (/^(bodyType|hairStylingState)[AB]?Id$|^outerwear[AB]?OpeningId$|^eyewear[AB]?PlacementId$|^sceneAttributeId$/.test(control.key)) continue;
    const option = control.options?.find((item) => item.zh === '全無' || item.zh === '無額外表情');
    if (option) locks[control.key] = option.id;
  }
  return locks;
}

export function readSceneOutputs(prompt) {
  return Object.fromEntries(OUTPUT_FIELDS.map((field) => {
    const source = PROMPT_OUTPUT_CONTRACTS[field].source;
    const value = source.kind === 'field' ? prompt[source.key]
      : prompt.extraPrompts?.find((entry) => entry.id === source.id)?.text;
    return [field, value || ''];
  }));
}

export function runSceneFixture(fixture, customLibrary = []) {
  const locks = materializeSceneFixture(fixture);
  const before = structuredClone(locks);
  const random = createSeededRandom(fixture.seed);
  let randomDraws = 0;
  const generator = customLibrary === PRE_HOURGLASS_BODY_CATALOG ? generateLegacyBodyPrompts : generatePrompts;
  const prompt = generator(1, locks, customLibrary, { random: () => { randomDraws += 1; return random(); } })[0];
  assert.deepEqual(locks, before, `${fixture.id}: generator mutated input locks`);
  // Historical scene baselines predate these opt-in controls. Ignore only their
  // empty/none defaults; a concrete selection must remain observable.
  const legacySelection = (selection) => Object.fromEntries(Object.entries(selection).filter(([key, value]) => (
    (key === 'captureMode' ? value === 'observation'
      : key === 'observationCapture' ? Boolean(value)
      : key === 'specifiedActionId' ? Boolean(value && value !== 'none')
      : key === 'lyingCameraId' ? Boolean(value && value !== 'none') // lying camera (P3, 2026-10-19)
      : ['gazeId', 'gestureId', 'propId', 'headPostureId'].includes(key) ? Boolean(value && value !== 'none') // gaze and gesture (P4, 2026-10-20)
      : key === 'captureStyleId' ? Boolean(value && value !== 'standard') // 拍攝方式 (P4, 2026-10-20)
      : key === 'specifiedActionSceneRestore' ? Boolean(value)
      : /^(headphones|faceCovering)[AB]?(Color)?Id$/.test(key)
      ? Boolean(value && value !== 'none' && !String(value).endsWith(':none'))
      : !['nosePiercingId', 'lipPiercingId'].includes(key) || (value && !String(value).endsWith(':全無:0')))
  )));
  return {
    prompt, outputs: readSceneOutputs(prompt), selection: stableValue(legacySelection(prompt.selection)), randomDraws,
    inputHash: digest({ locks: legacySelection(before), seed: fixture.seed }),
  };
}

export function restoreBaselineSelection(baseline, entry) {
  const selection = { ...baseline.selectionBase, ...entry.selectionDelta };
  for (const key of entry.removedSelectionKeys) delete selection[key];
  return selection;
}

// Historical test matrices may reverse only this rollout's layout before
// applying their original exact-source assertions. Current behavior and five
// byte-exact protected outputs are checked in zImageOnLocationCapture.test.js.
function runLegacySceneFixtureUncached(fixture) {
  const result = runSceneFixture(fixture, PRE_HOURGLASS_BODY_CATALOG);
  // Frozen matrices predate the mirror action's category-only relocation.
  // Reverse only that exact migration for selection hashes, never public text.
  const legacySelection = result.selection.posePropId === 'selfie-mirror-phone-visible'
    && result.selection.poseHandId === 'none'
    ? stableValue({ ...result.selection, poseHandId: 'selfie-mirror-phone-visible', posePropId: 'none' })
    : result.selection;
  const outputs = Object.fromEntries(Object.entries(result.outputs).map(([field, text]) =>
    [field, normalizeShibuyaPromptForLegacy(text, field, result.selection)]));
  const zImagePrompt = normalizeZImageOnLocationForLegacy(outputs.zImagePrompt);
  return { ...result, selection: legacySelection, outputs: { ...outputs, zImagePrompt }, prompt: { ...result.prompt, zImagePrompt } };
}

let historicalSceneMemo = null;

// Only the combined matrix entry enables reuse, for this process/run alone.
// Direct focused tests keep generating fresh results with the same assertions.
export function enableHistoricalSceneFixtureMemoization() {
  const previous = historicalSceneMemo;
  const memo = createHistoricalFixtureMemo(runLegacySceneFixtureUncached);
  historicalSceneMemo = memo;
  const stop = () => {
    if (historicalSceneMemo === memo) historicalSceneMemo = previous;
  };
  stop.statistics = memo.statistics;
  return stop;
}

export function runLegacySceneFixture(fixture) {
  return historicalSceneMemo ? historicalSceneMemo.run(fixture) : runLegacySceneFixtureUncached(fixture);
}

// Independent oracle: the unchanged GPT projection renders the same resolved
// choices with only the permitted source roles removed. Never strip substrings
// from a completed canonical pose or call the new Z renderer to get expectations.
export function assertZImagePoseProjection(prompt) {
  const canonical = (p) => p.grokPrompt.match(/Pose and Composition:\n([^\n]+)/)?.[1] || '';
  const s = prompt.selection;
  const active = (id) => Boolean(id && !['none', 'random'].includes(id));
  const anchor = POSE_COMPOSER_ANCHOR_OPTIONS.find((o) => o.id === s.poseAnchorId);
  const excluded = s.subjectCount !== '1' || active(s.fixedCompositionSetId)
    || active(s.specialSubjectId) || active(s.characterProfileId)
    || (s.poseBaseId === 'lying' && s.poseOrientationId === 'lying-supine' && anchor?.meta?.supineSurfaceLed);
  const hand = s.posePropId === 'selfie-mirror-phone-visible'
    ? POSE_COMPOSER_PROP_OPTIONS.find((o) => o.id === s.posePropId)
    : POSE_COMPOSER_HAND_OPTIONS.find((o) => o.id === s.poseHandId);
  const visibleCapture = !excluded && hand?.meta?.tags?.includes('selfie_hand_pose')
    && canonical(prompt).toLowerCase().includes(hand.en.toLowerCase());
  const preserveAnchor = !excluded && anchor?.meta?.preserveInSceneIntegratedZ === true;
  const expected = excluded ? canonical(prompt) : canonical(generatePrompts(1, {
    ...s,
    ...(!preserveAnchor ? { poseAnchorId: 'none' } : {}),
    ...(visibleCapture ? { poseHandId: 'none', ...(s.posePropId === 'selfie-mirror-phone-visible' ? { posePropId: 'none' } : {}) } : {}),
  }, [], { random: createSeededRandom('z-projection-independent-gpt-oracle') })[0]);
  if (expected) assert.ok(prompt.zImagePrompt.includes(expected), `Z must preserve the projected pose source: ${expected}`);
  if (visibleCapture) {
    assert.equal(prompt.zImagePrompt.toLowerCase().split(hand.en.toLowerCase()).length - 1, 1,
      'visible capture source must occur exactly once');
    assert.ok(prompt.zImagePrompt.split('\n\n')[1].toLowerCase().includes(hand.en.toLowerCase()),
      'capture source belongs before the subject');
  }
  return expected;
}
