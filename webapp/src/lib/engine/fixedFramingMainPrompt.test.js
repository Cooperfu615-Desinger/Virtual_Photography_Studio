import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  createEmptyLocks,
  createSeededRandom,
  generatePrompts,
  getLockControls,
  getSceneDependentOptions,
  isCloseupModeFramingId,
  normalizeLocks,
} from '../engine.js';
import { buildPage1ControlGroups } from '../../features/page1/page1Selectors.js';
import {
  FIXED_FRAMING_MAIN_OPTION_POLICY,
  FULL_FACE_COMPOSITION_TARGET,
  HALF_FACE_COMPOSITION_TARGET,
} from './fixedFramingDerivedPromptContract.js';
import {
  FULL_FACE_COMPOSITION_REGRESSION_FIXTURES,
  HALF_FACE_COMPOSITION_REGRESSION_FIXTURES,
} from './fixedFramingDerivedPromptFixtures.js';

const controls = getLockControls();
const controlsByKey = new Map(controls.map((control) => [control.key, control]));

function optionId(key, zh) {
  const option = controlsByKey.get(key)?.options.find((entry) => entry.zh === zh);
  assert.ok(option, `Missing ${key} option ${zh}`);
  return option.id;
}

function getPage1FramingControl(locks) {
  const { coreLockControls } = buildPage1ControlGroups({
    lockControls: controls,
    locks,
    sceneDependentOptions: getSceneDependentOptions([], locks),
  });
  const framingControl = coreLockControls.find((control) => control.key === 'framingId');
  assert.ok(framingControl, 'Missing PAGE1 framing control');
  return framingControl;
}

function getCompositionBlock(promptText) {
  return (String(promptText || '').split(/\n\n+/)[1] || '')
    .replace(/^Composition:\n/i, '')
    .replace(/^(?:Square|Vertical portrait|Landscape|Wide landscape) composition at a \d+:\d+ aspect ratio,\s*/i, '');
}

test('phase-5 PAGE1 framing selector exposes only the approved main options', () => {
  const locks = createEmptyLocks();
  const framingControl = getPage1FramingControl(locks);

  assert.deepEqual(
    framingControl.options.map((option) => option.id),
    FIXED_FRAMING_MAIN_OPTION_POLICY.visible.map((option) => option.id),
  );
});

test('phase-5 legacy framing ids remain restorable but cannot become a new UI selection', () => {
  for (const legacy of FIXED_FRAMING_MAIN_OPTION_POLICY.legacyHidden) {
    const locks = normalizeLocks({
      ...createEmptyLocks(),
      framingId: legacy.id,
    }, controls);
    const framingControl = getPage1FramingControl(locks);
    const restoredOption = framingControl.options.find((option) => option.id === legacy.id);

    assert.equal(locks.framingId, legacy.id, legacy.zh);
    assert.ok(restoredOption, `${legacy.zh}: restored selection should remain readable`);
    assert.equal(restoredOption.disabled, true, `${legacy.zh}: restored selection should not be selectable again`);
    assert.deepEqual(
      framingControl.options.filter((option) => option.id !== legacy.id).map((option) => option.id),
      FIXED_FRAMING_MAIN_OPTION_POLICY.visible.map((option) => option.id),
      `${legacy.zh}: only the approved main options should remain selectable`,
    );

    const [prompt] = generatePrompts(1, locks, [], {
      random: createSeededRandom(`phase-5-legacy-restore-${legacy.id}`),
    });
    assert.equal(prompt.selection.framingId, legacy.id, `${legacy.zh}: generated selection`);
  }
});

test('phase-5 unlocked framing resolution excludes every legacy-only option', () => {
  const allowedIds = new Set(
    FIXED_FRAMING_MAIN_OPTION_POLICY.visible
      .filter((option) => option.randomCandidate)
      .map((option) => option.id),
  );
  const seenIds = new Set();
  const locks = {
    ...createEmptyLocks(),
    aspectRatio: '1:1',
    framingId: '',
  };

  for (let index = 0; index < 48; index += 1) {
    const [prompt] = generatePrompts(1, locks, [], {
      random: createSeededRandom(`phase-5-main-framing-random-${index}`),
    });
    assert.equal(allowedIds.has(prompt.selection.framingId), true, prompt.selection.framingId);
    seenIds.add(prompt.selection.framingId);
  }

  assert.deepEqual(seenIds, allowedIds);
});

test('phase-5 half-face framing resolves one edge placement shared by all primary prompts', () => {
  const framingId = optionId('framingId', HALF_FACE_COMPOSITION_TARGET.framingZh);
  const variantsById = new Map(
    HALF_FACE_COMPOSITION_TARGET.placementVariants.map((variant) => [variant.id, variant]),
  );

  for (const fixture of HALF_FACE_COMPOSITION_REGRESSION_FIXTURES) {
    const [prompt] = generatePrompts(1, {
      ...createEmptyLocks(),
      framingId,
    }, [], {
      random: createSeededRandom(fixture.seed),
    });
    const expectedVariant = variantsById.get(fixture.resolvedPlacementId);
    assert.ok(expectedVariant, fixture.id);
    const compositionBlock = getCompositionBlock(prompt.grokPrompt);

    assert.equal(
      compositionBlock.startsWith(expectedVariant.opening),
      true,
      `${fixture.id}: ${compositionBlock}`,
    );
    const expectedFramingOpening = compositionBlock.split(',')[0];
    assert.ok(prompt.zImagePrompt.includes(expectedFramingOpening), `${fixture.id}: Z-Image framing source`);
    assert.match(prompt.zImagePrompt, /camera sees only the (?:left|right) side of her (?:face|upper body|body)/i, `${fixture.id}: Z-Image side geometry`);
    assert.doesNotMatch(prompt.zImagePrompt, /(?:left|right) profile view/i, `${fixture.id}: retired ambiguous Z-Image label`);
    assert.ok(prompt.midjourneyPrompt.includes(compositionBlock), `${fixture.id}: AI composition`);
    assert.equal(compositionBlock.includes('left or right'), false, fixture.id);
    assert.equal(prompt.selection.framingId, framingId, `${fixture.id}: raw framing selection`);
  }
});

test('phase-5 half-face framing keeps selected upper clothing and does not trigger face-only UI suppression', () => {
  const framingId = optionId('framingId', HALF_FACE_COMPOSITION_TARGET.framingZh);
  const topId = optionId('topId', '領帶襯衫');
  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    orbitId: optionId('orbitId', '正面 0 度'),
    framingId,
    topId,
  }, [], {
    random: createSeededRandom('phase-5-half-face-upper-clothing'),
  });

  assert.equal(isCloseupModeFramingId(framingId, controls), false);
  for (const field of ['grokPrompt', 'zImagePrompt']) {
    assert.match(prompt[field], /collared shirt with a short soft black necktie/i, field);
  }
});

test('full-face framing resolves only left or right and shares the non-centered opening across primary prompts', () => {
  const framingId = optionId('framingId', FULL_FACE_COMPOSITION_TARGET.framingZh);
  const variantsById = new Map(
    FULL_FACE_COMPOSITION_TARGET.placementVariants.map((variant) => [variant.id, variant]),
  );

  for (const fixture of FULL_FACE_COMPOSITION_REGRESSION_FIXTURES) {
    const [prompt] = generatePrompts(1, {
      ...createEmptyLocks(),
      framingId,
    }, [], {
      random: () => fixture.randomValue,
    });
    const expectedVariant = variantsById.get(fixture.resolvedPlacementId);
    const compositionBlock = getCompositionBlock(prompt.grokPrompt);

    assert.ok(expectedVariant, fixture.id);
    assert.equal(compositionBlock.startsWith(expectedVariant.opening), true, `${fixture.id}: ${compositionBlock}`);
    assert.match(compositionBlock, /entire face.*fully inside the frame/i, fixture.id);
    assert.match(compositionBlock, /must not be centered/i, fixture.id);
    assert.ok(prompt.zImagePrompt.includes(expectedVariant.opening.split(',')[0]), `${fixture.id}: Z-Image composition`);
    assert.ok(prompt.midjourneyPrompt.includes(compositionBlock), `${fixture.id}: AI composition`);
    assert.equal(prompt.selection.framingId, framingId, `${fixture.id}: raw framing selection`);
  }
});

test('full-face framing coexists with half-face and keeps the head-shoulders wardrobe boundary', () => {
  const fullFaceId = optionId('framingId', FULL_FACE_COMPOSITION_TARGET.framingZh);
  const halfFaceId = optionId('framingId', HALF_FACE_COMPOSITION_TARGET.framingZh);
  const topId = optionId('topId', '領帶襯衫');

  assert.notEqual(fullFaceId, halfFaceId);
  const framingControl = getPage1FramingControl({ ...createEmptyLocks(), framingId: fullFaceId });
  assert.equal(framingControl.options.some((option) => option.id === fullFaceId), true);
  assert.equal(framingControl.options.some((option) => option.id === halfFaceId), true);

  const [prompt] = generatePrompts(1, {
    ...createEmptyLocks(),
    framingId: fullFaceId,
    topId,
  }, [], { random: () => 0 });
  assert.equal(isCloseupModeFramingId(fullFaceId, controls), false);
  for (const field of ['grokPrompt', 'zImagePrompt']) {
    assert.match(prompt[field], /collared shirt with a short soft black necktie/i, field);
  }
});
