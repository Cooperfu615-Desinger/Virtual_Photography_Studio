import {
  clearPage1WardrobeKeys, PAGE1_SINGLE_COMPLETE_LOOK_STATE_KEYS, PAGE1_SINGLE_SEPARATE_WARDROBE_KEYS,
} from '../../features/page1/page1WardrobeExclusivity.js';
import { COVER_CHEST_GROIN_GESTURE_ID, gestureFitsAction, GESTURE_OPTIONS } from './gazeGesture.js';
import { phoneCaptureStatus } from './phoneCapture.js';
import { getSpecifiedAction } from './specifiedActions.js';

export const COVER_GESTURE_GARMENT_KEYS = Object.freeze([
  ...PAGE1_SINGLE_COMPLETE_LOOK_STATE_KEYS, ...PAGE1_SINGLE_SEPARATE_WARDROBE_KEYS,
  'outerwearId', 'outerwearFitId', 'outerwearColorId', 'outerwearPatternId', 'outerwearOpeningId', 'outerwearStylingId',
  'topUnderlayerId', 'topUnderlayerColorId', 'bottomUnderlayerId', 'bottomUnderlayerColorId',
]);

const coveringGesture = GESTURE_OPTIONS.find(option => option.id === COVER_CHEST_GROIN_GESTURE_ID);

export function coverGestureWardrobeActive(locks, controls, action) {
  if (locks.gestureId !== COVER_CHEST_GROIN_GESTURE_ID || locks.subjectCount !== '1' || locks.captureMode === 'observation'
    || [locks.specialSubjectId, locks.characterProfileId, locks.fixedCompositionSetId].some(id => id && id !== 'none')) return false;
  const activeAction = action === undefined ? getSpecifiedAction(locks, { cameraControls: controls }) : action;
  return gestureFitsAction(coveringGesture, activeAction) && !phoneCaptureStatus(locks, activeAction).active;
}

export function withoutCoverGestureGarments(locks, controls) {
  return clearPage1WardrobeKeys(locks, COVER_GESTURE_GARMENT_KEYS, controls);
}
