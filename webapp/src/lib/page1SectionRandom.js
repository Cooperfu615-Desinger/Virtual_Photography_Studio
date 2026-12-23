import { applyJewelryPanelAction } from './engine/jewelryState.js';
import { RETIRED_POSE_COMPOSER_KEYS } from '../features/page1/retiredPoseLocks.js';
import { SECTION_CLEAR_LABEL, SECTION_RANDOM_LABEL, SECTION_RESET_LABEL } from '../features/page1/uiText.js';
import {
  PAGE1_SINGLE_COMPLETE_LOOK_STATE_KEYS,
  PAGE1_SINGLE_SEPARATE_WARDROBE_KEYS,
  clearPage1WardrobeKeys,
} from '../features/page1/page1WardrobeExclusivity.js';

// expression-pose-v2 P2 (Cooper 2026-10-19): random sets the pose menu to 隨機
// (a library draw at generation); free-composer layers no longer randomize.
// P4 (Cooper 2026-10-20): gaze replaces the head layer and gestures join; the
// retired composer layers, props included, reset to 全無. 拍攝方式 is a mode and
// survives random. Menus whose own 隨機 option is the random value:
const EXPLICIT_RANDOM_KEYS = new Set(['specifiedActionId', 'lyingCameraId', 'gazeId', 'gestureId', 'headPostureId']);

const RESET_TO_DEFAULT_KEYS = new Set([
  'propId', // 道具 (2026-10-22): the panel's 隨機 never forces a prop; only its own 隨機 option draws one
  'specialSubjectId',
  'characterProfileId',
  'imageTypePresetId',
  'sceneAttributeId',
  'fixedCompositionSetId',
  'fixedSetPositionId',
  'fixedSetBackgroundStateId',
  'fixedSetCaptureModeId',
  'fixedSetPerformanceStateId',
  'completeLookPaletteId',
  'completeLookPaletteAId',
  'completeLookPaletteBId',
  'topBottomPaletteId',
  'topBottomPaletteAId',
  'topBottomPaletteBId',
]);

const PRESERVE_KEYS = new Set(['subjectCount', 'captureStyleId']);

function getControlByKey(controls, key) {
  return controls.find((control) => control.key === key) || null;
}

export function getPage1ControlActionMode(controlOrKey, controls = []) {
  const control = typeof controlOrKey === 'string'
    ? getControlByKey(controls, controlOrKey)
    : controlOrKey;
  const key = control?.key || controlOrKey;

  if (control?.section === 'midjourney' || control?.randomization === 'excluded') return 'preserve';
  if (control?.compatibilityOnly) return 'reset';
  if (PRESERVE_KEYS.has(key) || control?.required) return 'preserve';
  if (EXPLICIT_RANDOM_KEYS.has(key)) return 'random';
  if (RETIRED_POSE_COMPOSER_KEYS.includes(key)) return 'reset';
  if (RESET_TO_DEFAULT_KEYS.has(key) || control?.section === 'hidden') return 'reset';
  if (control?.suppressDefaultRandomOption) return 'reset';
  return 'random';
}

function getNoneOrDefaultValue(control, fallback = '') {
  const noneOption = control?.options?.find((option) => option.zh === '全無');
  if (noneOption) return noneOption.id;
  if (control?.defaultValue !== undefined) return control.defaultValue;
  return fallback;
}

export function getPage1SectionActionLabels(panel, controls = []) {
  const keys = Array.from(new Set(panel?.keys || []));
  const modes = keys.map((key) => getPage1ControlActionMode(key, controls));
  const randomCount = modes.filter((mode) => mode === 'random').length;

  return {
    random: panel?.randomActionLabel
      || (randomCount > 0 ? SECTION_RANDOM_LABEL : SECTION_RESET_LABEL),
    none: SECTION_CLEAR_LABEL,
  };
}

export function randomizeLockKeys(locks, keys, defaultLocks = {}, controls = []) {
  const next = { ...locks };
  if (keys.includes('specifiedActionId')) next.actionPoseCardId = '';
  const controlsByKey = new Map(controls.map((control) => [control.key, control]));

  Array.from(new Set(keys)).forEach((key) => {
    const control = controlsByKey.get(key);
    const mode = getPage1ControlActionMode(control || key, controls);
    if (mode === 'preserve') return;
    if (/^(headphones|faceCovering)[AB]?Id$/.test(key)) {
      next[key.replace(/Id$/, 'ColorId')] = 'none';
    }
    if (mode === 'reset') {
      next[key] = getNoneOrDefaultValue(control, defaultLocks[key] ?? '');
      return;
    }
    next[key] = EXPLICIT_RANDOM_KEYS.has(key)
      ? (control?.options?.find((option) => option.id === 'random')?.id || 'random')
      : '';
  });

  return applyJewelryPanelAction(next, keys, true);
}

export function randomizePage1WardrobePanelLocks(
  locks,
  panelId,
  keys,
  defaultLocks = {},
  controls = [],
) {
  let next = { ...locks };
  if (next.subjectCount === '1' && panelId === 'overall') {
    next = clearPage1WardrobeKeys(next, PAGE1_SINGLE_SEPARATE_WARDROBE_KEYS, controls);
  }
  if (next.subjectCount === '1' && panelId === 'garments') {
    next = clearPage1WardrobeKeys(next, PAGE1_SINGLE_COMPLETE_LOOK_STATE_KEYS, controls);
  }
  return randomizeLockKeys(next, keys, defaultLocks, controls);
}

export function setLockKeysToNone(locks, keys, controls = []) {
  const next = { ...locks };
  if (keys.includes('specifiedActionId')) next.actionPoseCardId = '';
  const controlsByKey = new Map(controls.map((control) => [control.key, control]));

  Array.from(new Set(keys)).forEach((key) => {
    if (key === 'subjectCount') return;
    const control = controlsByKey.get(key);
    const fallback = Array.isArray(next[key]) ? [] : '';
    next[key] = getNoneOrDefaultValue(control, fallback);
  });

  return applyJewelryPanelAction(next, keys, false);
}
