import { buildPage1LocksFromCharacterCardVariant, CHARACTER_CARD_LAYER_LABELS } from '../lib/characterCardLab.js';
import { normalizeLocks } from '../lib/engine.js';
import { normalizeCharacterCardLayerIds } from '../lib/page1WorkspaceSummary.js';
import { getSpecifiedActionEffectiveLocks } from '../lib/engine/specifiedActions.js';
import { fixedScenePoseLocks } from '../lib/engine/fixedScenePose.js';
import { isSupinePoseSelection } from '../lib/engine/poseScenePolicy.js';
import { getSceneEditorSource } from '../features/page1/sceneEditor.js';
import { transitionPage1Locks } from '../features/page1/lockTransitions.js';
import { retirePage1PoseComposerLocks } from '../features/page1/retiredPoseLocks.js';

function selectedLabel(control, value) {
  return control?.options?.find(option => option.id === value)?.zh || '';
}

export function workbenchContext(locks, controls) {
  if (!locks || !controls?.length) return null;
  const label = key => selectedLabel(controls.find(control => control.key === key), locks[key]);
  const effective = getSpecifiedActionEffectiveLocks(fixedScenePoseLocks(locks), { cameraControls: controls });
  const scene = getSceneEditorSource(locks, controls, isSupinePoseSelection(effective));
  const observation = locks.captureMode === 'observation';
  const imported = observation && locks.observationCapture?.personSource === 'full-body';
  const actor = imported ? (locks.observationCapture.importedPerson ? '抓拍匯入人物' : '抓拍人物待匯入') : locks.subjectCount === '2' ? '雙人'
    : locks.specialSubjectId && locks.specialSubjectId !== 'none' ? label('specialSubjectId') || '特殊角色'
    : locks.characterProfileId && locks.characterProfileId !== 'none' ? label('characterProfileId') || '角色卡' : '一般單人';
  const sceneNote = observation ? '觀察式抓拍接管場景，請返回一般拍攝後再套用。'
    : scene.id === 'surface' ? '目前由仰躺姿勢決定支撐表面，請先調整姿勢再套用場景。' : '';
  return {
    actor, imported, sceneNote,
    layers: normalizeCharacterCardLayerIds(locks.characterCardWardrobeLayerIds).map(id => CHARACTER_CARD_LAYER_LABELS[id]),
    scene: observation ? '觀察式抓拍' : scene.name,
    lighting: `環境光「${label('lightingId') || '隨機'}」、人物光「${label('lightDirectionId') || '隨機'}」`,
  };
}

// Project the existing import and workbench transitions without updating locks
// or drawing a new random prompt. Compare only fields with visible selections.
export function characterHandoff(locks, controls, profile, cards, dress = buildPage1LocksFromCharacterCardVariant) {
  const before = workbenchContext(locks, controls);
  if (!before) return null;
  const candidateLocks = normalizeLocks(dress(locks, profile, cards), controls);
  const next = retirePage1PoseComposerLocks(transitionPage1Locks({ previousLocks: locks, candidateLocks, lockControls: controls }));
  const after = workbenchContext(next, controls);
  const cleared = [];
  for (const control of controls) {
    if (control.section !== 'wardrobe') continue;
    const value = locks[control.key];
    const remaining = next[control.key];
    for (const id of Array.isArray(value) ? value : [value]) {
      if (!id || (Array.isArray(remaining) ? remaining.includes(id) : remaining === id)) continue;
      const previous = selectedLabel(control, id);
      if (previous && !['隨機', '全無'].includes(previous)) cleared.push(`${control.label}「${previous}」`);
    }
  }
  const kept = [];
  const changed = [];
  for (const key of ['scene', 'lighting']) {
    if (before[key] === after[key]) kept.push(before[key]);
    else changed.push(`${before[key]} → ${after[key]}`);
  }
  return { before, layers: after.layers, cleared, kept, changed };
}

// Mirror the workbench's existing scene import once to check whether the
// selected light options are still available after leaving a fixed location.
export function sceneHandoff(locks, controls, architecture) {
  const before = workbenchContext(locks, controls);
  if (!before || !architecture.text || before.sceneNote) return before;
  const candidateLocks = {
    ...locks,
    locationId: '',
    fixedCompositionSetId: 'none',
    fixedSetPositionId: 'none',
    fixedSetCaptureModeId: 'photographer-shot',
    fixedSetPerformanceStateId: 'model-natural',
    importedWorldSceneMode: 'architecture',
    importedWorldSceneLabel: architecture.label,
    importedWorldSceneArchitectureText: architecture.text,
  };
  const next = transitionPage1Locks({ previousLocks: locks, candidateLocks, lockControls: controls });
  const after = workbenchContext(next, controls);
  return { ...before, changedLight: after.lighting !== before.lighting ? after.lighting : '' };
}
