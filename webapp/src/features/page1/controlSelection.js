import { syncClassic } from '../../lib/engine/performanceCatalog.js';
import { fixedSetAllowsLensVariation } from '../../lib/engine/stationFixedComposition.js';
import { fixedSetAllowsFramingVariation } from '../../lib/engine/carriageFixedComposition.js';
import { getLegacyDressPalette } from './page1WardrobeExclusivity.js';
import { isNoneSelected } from './page1Selectors.js';
import { fixedSceneOptionMatchesSet } from './sceneEditor.js';

export const FIXED_SET_STRICT_CAMERA_KEYS = ['angleId', 'orbitId'];

// One manual choice and every setting it replaces. This is selection behavior:
// keep it out of the component so interface-only validation cannot skip it.
export function selectControlValue(prev, control, value, lockControls) {
  const getFixedCompositionSetOption = (id) => lockControls.find((item) => item.key === 'fixedCompositionSetId')
    ?.options?.find((option) => option.id === id) || null;
  const next = syncClassic(prev,{ ...prev, [control.key]: value },[control.key],lockControls);
  if (['propId', 'orbitId'].includes(control.key)) next.captureStyleId = 'standard';
  // Choosing even the same dress/color is an explicit replacement of the legacy pair.
  if (['dressId', 'dressColorId'].includes(control.key) && getLegacyDressPalette(prev, lockControls)) {
    next.topBottomPaletteId = 'none';
  }
  if (/^(headphones|faceCovering)[AB]?Id$/.test(control.key) && prev[control.key] !== value) {
    next[control.key.replace(/Id$/, 'ColorId')] = 'none';
  }
  if (control.key === 'fixedCompositionSetId') {
    const nextFixedSetActive = Boolean(value) && !isNoneSelected('fixedCompositionSetId', value, lockControls);
    const nextFixedSetOption = getFixedCompositionSetOption(value);
    if (nextFixedSetActive) {
      next.sceneAttributeId = '';
      next.locationId = '';
      next.importedWorldSceneMode = 'none';
      next.importedWorldSceneLabel = '';
      next.importedWorldSceneArchitectureText = '';
      ['framingId', 'lensId', 'opticalEffectId'].filter(key =>
        !(key === 'lensId' && fixedSetAllowsLensVariation(nextFixedSetOption))
        && !(key === 'framingId' && fixedSetAllowsFramingVariation(nextFixedSetOption))).forEach((key) => {
        const noneOption = lockControls.find((item) => item.key === key)?.options?.find((option) => option.zh === '全無');
        next[key] = noneOption?.id || '';
      });
      if (nextFixedSetOption?.allowsCameraVariation === false) {
        FIXED_SET_STRICT_CAMERA_KEYS.forEach((key) => {
          const noneOption = lockControls.find((item) => item.key === key)?.options?.find((option) => option.zh === '全無');
          next[key] = noneOption?.id || '';
        });
      }
      const selectedPosition = lockControls.find((item) => item.key === 'fixedSetPositionId')?.options?.find((option) => option.id === prev.fixedSetPositionId);
      if (!fixedSceneOptionMatchesSet(selectedPosition, nextFixedSetOption)) {
        next.fixedSetPositionId = 'none';
      }
      const selectedBackgroundState = lockControls.find((item) => item.key === 'fixedSetBackgroundStateId')?.options?.find((option) => option.id === prev.fixedSetBackgroundStateId);
      if (!fixedSceneOptionMatchesSet(selectedBackgroundState, nextFixedSetOption)) {
        next.fixedSetBackgroundStateId = 'none';
      }
    } else {
      next.fixedSetPositionId = 'none';
      next.fixedSetBackgroundStateId = 'none';
      next.fixedSetCaptureModeId = 'photographer-shot';
      next.fixedSetPerformanceStateId = 'model-natural';
    }
  }
  if (control.key === 'fixedSetPositionId') {
    const selectedPosition = lockControls.find((item) => item.key === 'fixedSetPositionId')?.options?.find((option) => option.id === value);
    if (!fixedSceneOptionMatchesSet(selectedPosition, getFixedCompositionSetOption(prev.fixedCompositionSetId))) {
      next.fixedSetPositionId = 'none';
    }
  }
  if (control.key === 'fixedSetBackgroundStateId') {
    const selectedBackgroundState = lockControls.find((item) => item.key === 'fixedSetBackgroundStateId')?.options?.find((option) => option.id === value);
    if (!fixedSceneOptionMatchesSet(selectedBackgroundState, getFixedCompositionSetOption(prev.fixedCompositionSetId))) {
      next.fixedSetBackgroundStateId = 'none';
    }
  }
  if (control.key === 'locationId' && value) {
    next.importedWorldSceneMode = 'none';
    next.importedWorldSceneLabel = '';
    next.importedWorldSceneArchitectureText = '';
    next.fixedCompositionSetId = 'none';
    next.fixedSetPositionId = 'none';
    next.fixedSetBackgroundStateId = 'none';
    next.fixedSetCaptureModeId = 'photographer-shot';
    next.fixedSetPerformanceStateId = 'model-natural';
  }
  return next;
}

// A section draw must not touch clothing that another choice has paused.
export function keepPausedValues(prev, next, pausedKeys) {
  const result = { ...next };
  for (const key of pausedKeys) {
    if (Object.hasOwn(prev, key)) result[key] = prev[key];
    else delete result[key];
  }
  return result;
}
