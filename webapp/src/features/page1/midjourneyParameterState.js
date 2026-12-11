import {
  MIDJOURNEY_PARAMETER_SELECTION_KEYS,
  normalizeMidjourneyParameterSettings,
} from '../../lib/engine/midjourneyParameterContract.js';
import {
  appendMidjourneyParameterTail,
  framingAspectRatioForSelection,
} from '../../lib/engine/midjourneyParameterTail.js';
import { getLockControls } from '../../lib/engine.js';

const MIDJOURNEY_PARAMETER_KEY_SET = new Set(MIDJOURNEY_PARAMETER_SELECTION_KEYS);

export function createPromptGenerationLocks(locks = {}) {
  return Object.fromEntries(
    Object.entries(locks).filter(([key]) => !MIDJOURNEY_PARAMETER_KEY_SET.has(key))
  );
}

export function attachMidjourneySettingsToPrompt(prompt, settings = {}) {
  if (!prompt) return null;
  const baseSelection = prompt.selection || {};
  const controls = getLockControls();
  const framingOptions = controls.find(control => control.key === 'framingId')?.options || [];
  const fixedSetOptions = controls.find(control => control.key === 'fixedCompositionSetId')?.options || [];
  const selection = {
    ...createPromptGenerationLocks(baseSelection),
    ...normalizeMidjourneyParameterSettings(settings),
  };
  // Keep the approved framing ratio when F follows PAGE1 after a live F change.
  const tailSelection = {
    ...selection,
    framingAspectRatio: framingAspectRatioForSelection(baseSelection, framingOptions, fixedSetOptions),
  };
  return {
    ...prompt,
    midjourneyPrompt: appendMidjourneyParameterTail(
      prompt.midjourneyPrompt,
      tailSelection,
    ),
    selection,
  };
}
