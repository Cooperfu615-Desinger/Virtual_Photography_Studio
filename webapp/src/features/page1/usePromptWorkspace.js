import { adoptWorkbenchPerson, prepareCaptureEntry } from '../../lib/observationCaptureImport.js';
import { captureMomentIndex, captureMoments } from './captureEditor.js';
import { followPair, pairBurstIndex, pairMoments } from './duoMoment.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { addDraw, current, editDraw, goTo, pinLocks, setLocks, startHistory } from './drawHistory.js';

import {
  createEmptyLocks,
  generatePrompts,
  getCloseupAllowedKeys,
  getLockControls,
  getSceneDependentOptions,
  isCloseupModeFramingId,
  isWormEyeAngleId,
  normalizeLocks,
  sanitizeLocksForCloseupMode,
} from '../../lib/engine.js';
import { getNewMidjourneyParameterSettings } from '../../lib/engine/midjourneyParameterContract.js';
import { loadJsonStorage, saveJsonStorage } from '../storage/browserStorage.js';
import { transitionPage1Locks } from './lockTransitions.js';
import { reconcilePage1SingleWardrobeLocks } from './page1WardrobeExclusivity.js';
import {
  isSupinePoseSelection,
  SUPINE_SCENE_RESTORE_KEYS,
} from '../../lib/engine/poseScenePolicy.js';
import {
  attachMidjourneySettingsToPrompt,
  carryMidjourneySettings,
  createPromptGenerationLocks,
} from './midjourneyParameterState.js';
import { buildPage1ControlGroups } from './page1Selectors.js';
import { getSpecifiedAction } from '../../lib/engine/specifiedActions.js';
import { retirePage1PoseComposerLocks } from './retiredPoseLocks.js';

export const LOCKS_STORAGE_KEY = 'vps.locks';
const EMPTY_LIBRARY = Object.freeze([]);
// Pins and the other takes of a pair are kept with the settings but never written into this prompt.
const signature = locks => JSON.stringify(createPromptGenerationLocks({ ...locks, duoMoment: undefined }));

function drawPrompt(locks, excludePreviousSelection = null) {
  const [prompt] = generatePrompts(1, JSON.parse(signature(locks)), EMPTY_LIBRARY, { writingVersions: true, excludePreviousSelection });
  return prompt || null;
}

export function usePromptWorkspace() {
  const activeLibrary = EMPTY_LIBRARY;
  const lockControls = useMemo(() => getLockControls(activeLibrary), [activeLibrary]);
  const [history, setHistory] = useState(() => {
    const emptyLocks = createEmptyLocks();
    const normalizedLocks = sanitizeLocksForCloseupMode(
      normalizeLocks(loadJsonStorage(LOCKS_STORAGE_KEY, { ...emptyLocks, ...getNewMidjourneyParameterSettings() })),
      lockControls,
    );
    const locks = followPair(null, retirePage1PoseComposerLocks(reconcilePage1SingleWardrobeLocks({
      previousLocks: emptyLocks,
      candidateLocks: normalizedLocks,
      lockControls,
      restoringSelection: true,
    })), { restoring: true });
    return startHistory(locks, drawPrompt(locks));
  });
  const { locks, prompt: previewPromptBase } = current(history);
  const supineSceneRestoreRef = useRef(null);

  const sceneDependentOptions = useMemo(
    () => getSceneDependentOptions(activeLibrary, locks),
    [activeLibrary, locks],
  );
  const isCloseupMode = useMemo(
    () => isCloseupModeFramingId(locks.framingId, lockControls),
    [lockControls, locks.framingId],
  );
  const isWormEyeAngle = useMemo(
    () => isWormEyeAngleId(locks.angleId, lockControls),
    [lockControls, locks.angleId],
  );
  const closeupAllowedKeys = useMemo(
    () => getCloseupAllowedKeys(locks.framingId, lockControls),
    [lockControls, locks.framingId],
  );
  const controlGroups = useMemo(
    () => buildPage1ControlGroups({ lockControls, locks, sceneDependentOptions }),
    [lockControls, locks, sceneDependentOptions],
  );
  const previewPrompt = useMemo(
    () => attachMidjourneySettingsToPrompt(previewPromptBase, locks),
    [locks, previewPromptBase],
  );

  // A capture of three moments shows one and has the other two ready to copy or generate.
  const burstPrompts = useMemo(() => {
    const others = (moments, shown, drawn) => moments.map((moment, index) => index === shown ? previewPrompt
      : attachMidjourneySettingsToPrompt(drawPrompt(drawn(moment)), locks));
    if (locks.captureMode !== 'observation' && locks.subjectCount === '2') return others(pairMoments(locks), pairBurstIndex(locks), moment => moment);
    const profile = locks.captureMode === 'observation' && previewPrompt?.selection?.observationCapture;
    if (!profile?.burst) return [];
    return others(captureMoments(profile), captureMomentIndex(profile), moment => ({ ...locks, observationCapture: moment }));
  }, [locks, previewPrompt]);

  useEffect(() => {
    saveJsonStorage(LOCKS_STORAGE_KEY, locks);
  }, [locks]);

  // `keepResult` changes what the next draw may touch and leaves this result alone.
  // `edit` marks one visit to the editor, which adds one group.
  const updateLocks = useCallback((updater, { restoringSelection = false, discardSupineSceneRestore = false, midjourneyOnly = false,
    keepResult = false, why = '', edit = 0 } = {}) => {
    setHistory((history) => {
      const { locks: previousLocks, prompt: previousPrompt } = current(history);
      if (midjourneyOnly) return setLocks(history, typeof updater === 'function' ? updater(previousLocks) : updater);
      let candidateLocks = typeof updater === 'function'
        ? updater(previousLocks)
        : { ...previousLocks, ...updater };

      // Pinning settles every step itself; running the rules once more over all of them could differ.
      if (keepResult && !restoringSelection) return pinLocks(history, retirePage1PoseComposerLocks(candidateLocks));

      if (!restoringSelection && previousLocks.captureMode !== 'observation' && candidateLocks.captureMode === 'observation') {
        const card = candidateLocks.characterProfileId;
        candidateLocks = { ...candidateLocks, observationCapture: adoptWorkbenchPerson(
          prepareCaptureEntry(candidateLocks.observationCapture, previousPrompt), Boolean(card && !['none', 'random'].includes(card))) };
      }

      candidateLocks = followPair(previousLocks, candidateLocks, { restoring: restoringSelection });

      // An explicit global clear must not recover the scene it just removed.
      if (discardSupineSceneRestore) supineSceneRestoreRef.current = null;

      const enteringSupine = !isSupinePoseSelection(previousLocks) && isSupinePoseSelection(candidateLocks);
      const leavingSupine = isSupinePoseSelection(previousLocks) && !isSupinePoseSelection(candidateLocks);
      const previousSpecifiedAction = getSpecifiedAction(previousLocks, { ignoreOwners: true });
      const candidateSpecifiedAction = getSpecifiedAction(candidateLocks, { ignoreOwners: true });
      const hasStoredSpecifiedAction = Boolean(previousSpecifiedAction || candidateSpecifiedAction);

      if (!restoringSelection && !previousSpecifiedAction && candidateSpecifiedAction
        && isSupinePoseSelection(previousLocks) && supineSceneRestoreRef.current) {
        candidateLocks = candidateSpecifiedAction.meta.supineGroundOnly
          ? { ...candidateLocks, specifiedActionSceneRestore: supineSceneRestoreRef.current }
          : { ...candidateLocks, ...supineSceneRestoreRef.current };
        supineSceneRestoreRef.current = null;
      }

      if (enteringSupine && !hasStoredSpecifiedAction) {
        supineSceneRestoreRef.current = Object.fromEntries(
          SUPINE_SCENE_RESTORE_KEYS.map((key) => [key, previousLocks[key]]),
        );
      }

      if (leavingSupine && supineSceneRestoreRef.current && !hasStoredSpecifiedAction) {
        candidateLocks = {
          ...candidateLocks,
          ...supineSceneRestoreRef.current,
        };
        supineSceneRestoreRef.current = null;
      }
      if (previousSpecifiedAction && !candidateSpecifiedAction
        && isSupinePoseSelection(candidateLocks)) {
        supineSceneRestoreRef.current = previousLocks.specifiedActionSceneRestore
          || Object.fromEntries(SUPINE_SCENE_RESTORE_KEYS.map(key => [key, previousLocks[key]]));
      }

      const next = retirePage1PoseComposerLocks(transitionPage1Locks({
        previousLocks,
        candidateLocks,
        lockControls,
        activeLibrary,
        restoringSelection,
      }));
      if (keepResult) return pinLocks(history, next);
      if (signature(next) === signature(previousLocks)) return setLocks(history, next);
      return editDraw(history, { locks: next, prompt: drawPrompt(next), why, edit });
    });
  }, [activeLibrary, lockControls]);

  const rerollPreview = useCallback(() => {
    setHistory((history) => {
      const { locks, prompt } = current(history);
      return addDraw(history, { locks, prompt: drawPrompt(locks, prompt?.selection) });
    });
  }, []);

  const showGroup = useCallback((no) => {
    supineSceneRestoreRef.current = null;
    setHistory((history) => goTo(history, no, carryMidjourneySettings));
  }, []);

  return {
    activeLibrary,
    locks,
    lockControls,
    coreLockControls: controlGroups.coreLockControls,
    characterLockControls: controlGroups.characterLockControls,
    wardrobeLockControls: controlGroups.wardrobeLockControls,
    wardrobeLocks: controlGroups.wardrobeLocks,
    isOutfitPresetActive: controlGroups.isOutfitPresetActive,
    isCloseupMode,
    isWormEyeAngle,
    closeupAllowedKeys,
    history,
    showGroup,
    previewPrompt,
    burstPrompts,
    updateLocks,
    rerollPreview,
  };
}
