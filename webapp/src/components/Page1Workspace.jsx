import { presentOutputs } from '../features/page1/page1OutputPresentation.js';
import AtlasLayout from '../features/page1/AtlasLayout.jsx';
import '../features/page1/workbenchV5.css';
import { atlasKind } from '../features/visualAtlas/catalog.js';
import { PerformancePhoto } from '../features/visualAtlas/VisualAtlas.jsx';
import SectionEditor, { Chips, ControlChips } from './SectionEditor.jsx';
import PoseDetail, { StudioChips } from './PoseDetail.jsx';
import MidjourneySection from './MidjourneySection.jsx';
import { buildSection, overallPalette } from '../features/page1/sectionEditor.js';
import { cameraFields, readStudio } from '../lib/engine/duoStudio.js';
import IndoorSeatField from './IndoorSeatField.jsx';
import IndoorLeanField from './IndoorLeanField.jsx';
import IndoorKneelField from './IndoorKneelField.jsx';
import { applyJewelryPanelAction } from '../lib/engine/jewelryState.js';
import AccessoryEditor from './AccessoryEditor.jsx';
import DuoStudio from './DuoStudio.jsx';
import StudioDialog from './StudioDialog';
import { applyWritingVersions } from '../lib/promptWritingVersions.js';
import { indoorSeatingModel, indoorSeatLockId } from '../lib/engine/indoorSeating.js';
import { indoorLeaningModel } from '../lib/engine/indoorLeaning.js';
import { COVER_GESTURE_GARMENT_KEYS, coverGestureWardrobeActive } from '../lib/engine/coverGestureWardrobe.js';
import { isSkirtLiftGesture } from '../lib/engine/skirtUnderlayers.js';
import { THIGH_RISE, UNDERBUST_TEE_PAUSED_KEYS, WAISTBAND_LIFT_PAUSED_KEYS, adjustTopField, isRevealGesture, underbustTopField, underlayerField, waistbandLiftField } from '../lib/engine/manualUnderlayers.js';
import { indoorKneelingModel } from '../lib/engine/indoorKneeling.js';
import ObservationCapturePanel from './ObservationCapturePanel';
import { getLegacyDressPalette } from '../features/page1/page1WardrobeExclusivity.js';
import { CAPTURE_OWNED_KEYS, captureEligibility, resolveCapture } from '../lib/observationCaptureMode.js';
import { prepareBottomRiseControl } from '../lib/engine/bottomRiseCompatibility.js';
import { prepareHeadDominantAngleControl } from '../lib/engine/headDominantFraming.js';
import { isLyingAction, lyingSurfaceFor } from '../lib/engine/lyingSurface.js';
import { postureConflictsWithGaze } from '../lib/engine/headPosture.js';
import { ADJUST_TOP_GESTURE_ID, COVER_CHEST_GROIN_GESTURE_ID, UNDERBUST_TEE_GESTURE_ID, WAISTBAND_LIFT_GESTURE_ID, applicableGestureOptions, availableGazeOptions, authoredGazeHead, closedEyeGazeLabel, gazeForHeadPosture, gazeUsesHeadOnly, gestureWardrobeIssue, withAdjustedTop, withUnderbustTop, withWaistbandLift } from '../lib/engine/gazeGesture.js';
import { phoneCaptureStatus } from '../lib/engine/phoneCapture.js';
import { getSpecifiedAction, getSpecifiedActionEffectiveLocks, specifiedActionOwnsControl, getSpecifiedActionCameraConflict } from '../lib/engine/specifiedActions.js';
import { prepareAccessoryControl } from '../lib/engine/accessoryPolicy.js';
import { prepareOuterwearClosureControl } from '../lib/engine/outerwearClosure.js';
import { prepareUnderbustTopControl } from '../lib/engine/underbustTopFit.js';
import { fixedSetAllowsLensVariation, isStationFixedSet, stationSubjectFacingText } from '../lib/engine/stationFixedComposition.js';
import { isCarriageFixedSet, fixedSetAllowsFramingVariation, carriageOrbitAllowed, resolveCarriageOrbit, carriageCameraText } from '../lib/engine/carriageFixedComposition.js';
import { getFixedScenePosition, fixedScenePoseLocks, FIXED_SCENE_MANAGED_POSE_KEYS } from '../lib/engine/fixedScenePose.js';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { DUO_ROLES, getDuoEditorGroups, getDuoFieldRole } from '../features/page1/duoEditor.js';
import { getLayerControlHelp } from '../features/page1/wardrobeEditor.js';
import DllPicProPanel from './DllPicProPanel';
import LightingReferenceModal from './LightingReferenceModal';
import Page1GenerationOutputs from './Page1GenerationOutputs';
import PromptNotes from './PromptNotes';
import { PROMPT_APPENDICES } from '../lib/promptAppendices.js';
import { CLEARED_APPENDIX_FIELDS } from '../features/page1/promptAppendixPreferences.js';
import ZImageVisibleTextControls from './ZImageVisibleTextControls';
import { WALL_COLORS, isOutdoorWall, isVintageTileWall } from '../lib/engine/outdoorWalls.js';
import { buildPhotographyEditorModel, PHOTOGRAPHY_EDITOR_GROUPS, prepareCompanionOrbitControl } from '../features/page1/photographyEditor.js';
import {
  fixedSceneOptionMatchesSet,
  getSceneEditorSource,
  getFixedSceneCameraStatus,
} from '../features/page1/sceneEditor.js';
import {
  DRESS_COVERED_KEYS,
  OUTFIT_PRESET_A_COVERED_KEYS,
  OUTFIT_PRESET_B_COVERED_KEYS,
  OUTFIT_PRESET_COVERED_KEYS,
  buildPage1GenerationSummary,
  buildWorkspaceSummary,
  getControlOptionLabel,
  normalizeCharacterCardLayerIds,
  withLiftTopPreview,
} from '../lib/page1WorkspaceSummary.js';
import { FIXED_SET_STRICT_CAMERA_KEYS, selectControlValue } from '../features/page1/controlSelection.js';
import { SECTION_RANDOM_LABEL, WORKBENCH_RANDOM_LABEL } from '../features/page1/uiText.js';
import { performanceCards, galleryTarget } from '../features/page1/workbenchSelections.js';
import { getCharacterCardOptions, CHARACTER_CARD_LAYER_LABELS } from '../lib/characterCardLab.js';
import {
  buildPage1GenerationPromptCards,
  buildPage1DisplayOutputs,
} from '../lib/page1PromptOutputs.js';
import {
  randomizeLockKeys,
} from '../lib/page1SectionRandom.js';
import { createEmptyLocks } from '../lib/engine.js';
import {
  SINGLE_POSE_CONTROL_KEYS,
  SECTION_SUBPANELS,
  WORKSPACE_SECTIONS,
  getSectionKeys,
} from '../features/page1/page1Schema.js';
import { buildAllNoneLocks, isNoneSelected } from '../features/page1/page1Selectors.js';
import { isSupinePoseSelection } from '../lib/engine/poseScenePolicy.js';
import {
  buildMidjourneyParameterSummary,
  normalizeMidjourneyParameterDraft,
} from '../features/page1/midjourneyParameterUi.js';
import { createPromptGenerationLocks } from '../features/page1/midjourneyParameterState.js';
import { normalizeZImageVisibleTextSettings } from '../lib/engine/zImageVisibleText.js';
import '../features/page1/page1.css';

const UNDERLAYER_LABELS = {
  topUnderlayerId: '上身內搭',
  bottomUnderlayerId: '下身內搭',
  waistbandBottomId: '褲子',
  adjustTopId: '上身',
  underbustTopId: '上衣',
};

function underlayerColorControl(inner) {
  if (!inner?.item) return null;
  return {
    key: inner.colorKey,
    label: `${UNDERLAYER_LABELS[inner.itemKey]}配色`,
    options: inner.useWardrobe ? [{ id: 'none', zh: '沿用 C 區', en: '' }]
      : [{ id: 'none', zh: '無', en: '' }, ...inner.colors],
  };
}

function raisedHemColorControl(inner) {
  return {
    key: 'topColorId',
    label: '衣襬配色',
    options: [{ id: 'none', zh: '全無', en: '' }, ...inner.colors],
  };
}

const FIXED_SET_KEYS = ['fixedCompositionSetId', 'fixedSetPositionId', 'fixedSetBackgroundStateId', 'fixedSetCaptureModeId', 'fixedSetPerformanceStateId'];
const FIXED_SET_DEPENDENT_DISPLAY_NONE_KEYS = new Set(['fixedSetBackgroundStateId', 'fixedSetCaptureModeId', 'fixedSetPerformanceStateId']);
const FIXED_SET_LOCKED_KEYS = [
  'sceneAttributeId',
  'locationId',
  'framingId',
  'lensId',
  'opticalEffectId',
];
const SUPINE_SCENE_LOCKED_KEYS = new Set([
  'sceneAttributeId',
  'locationId',
  'fixedCompositionSetId',
  'fixedSetPositionId',
  'fixedSetBackgroundStateId',
  'fixedSetCaptureModeId',
  'fixedSetPerformanceStateId',
]);

const NAMED_COLOR_SWATCHES = {
  black: ['#111111'],
  white: ['#ffffff'],
  'off-white': ['#f4efe3'],
  'dark grey': ['#3f3f3f'],
  'light grey': ['#cfcfcf'],
  'dark brown': ['#4a2e21'],
  'light brown': ['#b8895f'],
  brown: ['#7a4f2f'],
  red: ['#c81e2c'],
  'bright red': ['#ff2a2a'],
  'neon red': ['#ff003c'],
  pink: ['#f6a7c8'],
  'neon pink': ['#ff4fd8'],
  'light blue': ['#9ed6ff'],
  'dark blue': ['#173d78'],
  'bright blue': ['#1c7cff'],
  blue: ['#2f6fd6'],
  'royal blue': ['#1748c8'],
  'neon blue': ['#00b7ff'],
  'tiffany aqua': ['#81d8d0'],
  'turquoise green': ['#40e0c0'],
  'light green': ['#a9d98d'],
  'dark green': ['#245c38'],
  green: ['#4b9a45'],
  'olive green': ['#687a3a'],
  'neon green': ['#39ff14'],
  'soft yellow': ['#f7dc72'],
  yellow: ['#f6d547'],
  'neon yellow': ['#eaff00'],
  orange: ['#f28c28'],
  'mint green': ['#98dbc2'],
  cyan: ['#35bfd0'],
  purple: ['#8955b8'],
  lavender: ['#c7a6d9'],
  beige: ['#d8c3a5'],
  coral: ['#ed7865'],
  burgundy: ['#800020'],
  silver: ['#c7c9cc'],
  'mirror-chrome-silver': ['#c7c9cc'],
  gold: ['#d6a84f'],
  'glossy black latex': ['#111111'],
  'glossy skin-tone latex': ['#d2a28a'],
  colorful: ['#f45b69', '#f7d154', '#4ecdc4'],
  'black and white': ['#111111', '#ffffff'],
  'black and red': ['#111111', '#c81e2c'],
  'white and red': ['#ffffff', '#c81e2c'],
  'black-white-cool': ['#111111', '#ffffff', '#9aa1a9'],
  'black-red-street': ['#111111', '#b7133f', '#5b0f18'],
  'deep-denim': ['#102f5f', '#315f92', '#d7d2c6'],
  'cream-neutral': ['#f4efe3', '#d8c3a5', '#8a7a68'],
  'pink-sweet-cool': ['#f6a7c8', '#111111', '#d7dce5'],
  'brown-vintage': ['#4a2e21', '#b8895f', '#ead7b7'],
  'silver-metallic': ['#c7c9cc', '#4d555c', '#f1f0e8'],
  'green-utility': ['#687a3a', '#a8b875', '#6f7472'],
  'yellow-orange-bright': ['#f6d547', '#e56b2f', '#ffffff'],
  'bold multicolored horizontal stripes, wide stripe bands, clearly separated random colors': ['#f45b69', '#f7d154', '#4ecdc4'],
};

const FIXED_SCENE_DETAIL_KEYS = ['fixedSetPositionId', 'fixedSetBackgroundStateId', 'fixedSetCaptureModeId', 'fixedSetPerformanceStateId'];

function countEffectiveSelections(sectionId, locks, controls) {
  const fixedScene = getControlOptionLabel(controls, 'fixedCompositionSetId', locks.fixedCompositionSetId);
  return Array.from(new Set(getSectionKeys(sectionId)))
    .filter((key) => fixedScene || !FIXED_SCENE_DETAIL_KEYS.includes(key))
    .filter((key) => locks.subjectCount !== '2' || !['character', 'wardrobe'].includes(sectionId) || getDuoFieldRole(key))
    .filter((key) => getControlOptionLabel(controls, key, locks[key]))
    .length;
}

function formatSelectionStatus(count) {
  return count > 0 ? `已選 ${count}` : '未設定';
}

function areLocksEqual(left, right) {
  const keys = new Set([...Object.keys(left || {}), ...Object.keys(right || {})]);
  return Array.from(keys).every((key) => JSON.stringify(left?.[key]) === JSON.stringify(right?.[key]));
}

function formatSectionStatus(sectionId, count, isCleared) {
  if (!isCleared) return formatSelectionStatus(count);
  if (sectionId === 'character') return '保留必要預設';
  if (sectionId === 'scene') return '隨機／保留預設';
  if (sectionId === 'photography') return '保留預設';
  return '隨機';
}

function findControlOption(control, value) {
  if (!value) return null;
  return control?.options?.find((option) => option.id === value) || null;
}

function getOptionSwatches(option) {
  const colorPairs = [option?.topColor, option?.bottomColor]
    .filter(Boolean)
    .map((color) => {
      const hex = color.hex || (color.en || '').match(/#[0-9a-fA-F]{6}/)?.[0] || NAMED_COLOR_SWATCHES[color.en]?.[0] || '';
      return hex ? { color: hex, label: color.zh } : null;
    })
    .filter(Boolean);
  if (colorPairs.length > 0) return colorPairs;

  const hexMatches = (option?.en || '').match(/#[0-9a-fA-F]{6}/g) || [];
  if (hexMatches.length > 0) {
    return Array.from(new Set(hexMatches)).slice(0, 3).map((color) => ({ color, label: color }));
  }

  const namedSwatches = NAMED_COLOR_SWATCHES[option?.en] || NAMED_COLOR_SWATCHES[option?.id];
  return (namedSwatches || []).slice(0, 3).map((color) => ({ color, label: option?.zh || color }));
}

function getSingleColorBackground(option, swatches) {
  const colors = swatches.map((swatch) => swatch.color);
  if (option?.id === 'multicolor-horizontal-stripes' && colors.length > 1) {
    return `linear-gradient(to bottom, ${colors[0]} 0 33.333%, ${colors[1]} 33.333% 66.666%, ${colors[2] || colors[0]} 66.666% 100%)`;
  }
  if (colors.length > 1) return `linear-gradient(135deg, ${colors.join(', ')})`;
  return colors[0] || 'transparent';
}

export default function Page1Workspace({ workspace, actions, importDialog, openScene = false, previewArchitecture }) {
  const editor = useRef(null);
  const output = useRef(null);
  const quick = useRef(null);
  const [reading,setReading]=useState('gpt');
  const sections = useRef(null);
  const [editing,setEditing] = useState(openScene);
  function jumpTo(node) {
    node?.focus({preventScroll:true});
    node?.scrollIntoView({block:'start',behavior:'instant'});
  }
  const {
    coreLockControls,
    characterLockControls,
    wardrobeLockControls,
    wardrobeLocks,
    locks,
    isCloseupMode,
    isWormEyeAngle,
    closeupAllowedKeys,
    lockControls,
    previewPrompt, versionedPreview, writingVersions, dllPromptSources, appendixPreferences,
    referenceAvailable, referencePrompt, fullWorkspacePromptSources,
  } = workspace;
  const {
    updateLocks:commitLocks,
    handleCopyText,
    handleGenerate, changeWritingVersion,
    changeAppendixPreferences,
    handleRerollPreview,
    handleApplyPreviewSelection,
    onApplyPage3WorldSceneArchitecture,
    showToast,
  } = actions;
  const {
    isOpen: isImportPromptOpen,
    setIsOpen: setIsImportPromptOpen,
    text: importPromptText,
    setText: setImportPromptText,
    handleApply: handleApplyImportedPrompt,
  } = importDialog;
  const [isLightingReferenceOpen, setIsLightingReferenceOpen] = useState(false);
  const appendixPanel = useRef(null);
  const customNoteRef = useRef(null);
  const focusCustomAppendix = () => requestAnimationFrame(() => customNoteRef.current?.focus());
  const { templateId: appendixId, customEnabled, customText, referenceRequested } = appendixPreferences;
  const referenceEnabled = Boolean(referencePrompt);
  const referenceStatus = referenceRequested ? (referenceAvailable ? '參考圖已啟用' : '參考圖暫停（目前模式不支援）') : '';
  const displayPrompt = useMemo(() => referencePrompt
    ? applyWritingVersions(referencePrompt, writingVersions) : versionedPreview, [referencePrompt, versionedPreview, writingVersions]);
  const [randomPool, setRandomPool] = useState('expanded');
  const [activeSection, setActiveSection] = useState(openScene ? 'scene' : locks.captureMode === 'observation' ? 'capture' : 'character');
  const captureActive = locks.captureMode === 'observation';
  const importedCaptureActive = captureActive && locks.observationCapture?.personSource === 'full-body';
  const captureResult = useMemo(() => resolveCapture(locks.observationCapture), [locks.observationCapture]);
  const captureEntryReason = captureEligibility({ ...locks, observationCapture: { ...locks.observationCapture, personSource: 'card' }, characterProfileId: lockControls.find(c => c.key === 'characterProfileId')?.options?.find(o => o.specialSubject === 'character-profile')?.id }, lockControls);
  const captureError = captureActive ? captureEligibility(locks, lockControls) || captureResult.error : '';
  const captureShowing = captureActive && activeSection === 'capture';
  if (!captureActive && activeSection === 'capture') setActiveSection('character');
  const [activeSubpanels, setActiveSubpanels] = useState({
    character: 'identity',
    pose: 'single',
    wardrobe: 'overall',
    scene: openScene ? 'imported' : getSceneEditorSource(locks, lockControls).id,
    photography: 'composition',
    midjourney: 'generation',
  });

  const clearedLocks = useMemo(() => createEmptyLocks(), []);
  const midjourneyParameterSettings = useMemo(
    () => normalizeMidjourneyParameterDraft(locks),
    [locks],
  );
  const isClearedLockState = areLocksEqual(
    createPromptGenerationLocks(locks),
    createPromptGenerationLocks(clearedLocks),
  );
  const fixedScenePosition = getFixedScenePosition(locks);
  const activeSpecifiedAction = captureActive ? null : getSpecifiedAction(locks, { cameraControls: lockControls });
  // Lying library P3: tell the user whether the chosen scene gives a lying action a surface.
  const LYING_SURFACE_LABELS = { bed: '床面', floor: '地板', tatami: '榻榻米', rug: '地毯', grass: '草地', sand: '沙地', ground: '地面', other: '表面' };
  const selectedLocationOption = lockControls.find((control) => control.key === 'locationId')?.options
    ?.find((option) => option.id === locks.locationId && option.zh !== '全無' && option.zh !== '隨機') || null;
  const indoorSeat = indoorSeatingModel(locks, selectedLocationOption, lockControls);
  const indoorLean = indoorLeaningModel(locks, selectedLocationOption, lockControls);
  const indoorKneel = indoorKneelingModel(locks, selectedLocationOption, lockControls);
  const previousKneelLocks = useRef(locks);
  useEffect(() => {
    const previous = previousKneelLocks.current;
    previousKneelLocks.current = locks;
    if (previous.indoorKneelId && !locks.indoorKneelId
        && (previous.locationId !== locks.locationId || previous.specifiedActionId !== locks.specifiedActionId)) {
      showToast('跪姿表面已回到未指定：目前的場景或姿勢不適用。');
    }
  }, [locks, showToast]);
  const previousLeanLocks = useRef(locks);
  useEffect(() => {
    const previous = previousLeanLocks.current;
    previousLeanLocks.current = locks;
    if (previous.indoorLeanId && !locks.indoorLeanId
        && (previous.locationId !== locks.locationId || previous.specifiedActionId !== locks.specifiedActionId)) {
      showToast('倚靠物件已回到未指定：目前的場景或姿勢不適用。');
    }
  }, [locks, showToast]);
  const previousSeatLocks = useRef(locks);
  useEffect(() => {
    const previous = previousSeatLocks.current;
    previousSeatLocks.current = locks;
    if (previous.indoorSeatId && !locks.indoorSeatId
        && (previous.locationId !== locks.locationId || previous.specifiedActionId !== locks.specifiedActionId)) {
      showToast('坐具已回到未指定：目前的場景或姿勢不適用。');
    }
  }, [locks, showToast]);
  const lyingSurfaceNote = !selectedLocationOption ? null : selectedLocationOption.lyingSurface
    ? { tone: 'ok', text: `可躺：${LYING_SURFACE_LABELS[selectedLocationOption.lyingSurface.type] || '表面'}（${selectedLocationOption.lyingSurface.en}）` }
    : { tone: 'warn', text: '沒有躺姿表面：隨機不抽躺姿；手動選的躺姿動作不寫表面。' };
  const lyingPoseSurface = lyingSurfaceFor(activeSpecifiedAction, selectedLocationOption);
  const lyingPoseNote = !selectedLocationOption
    ? '躺姿機位在 E 區；場景未指定，生成時若抽到可躺場景才會寫表面。'
    : lyingPoseSurface
      ? `躺姿機位在 E 區；表面：${lyingPoseSurface}（由 D 區場景提供）。`
      : selectedLocationOption.lyingSurface
        ? '躺姿機位在 E 區；這個動作的描述已寫明地面，不另加場景表面。'
        : '躺姿機位在 E 區；目前場景沒有躺姿表面，Prompt 不寫表面。';
  const selectedSpecifiedAction = captureActive ? null : getSpecifiedAction(locks, { ignoreOwners: true });
  const effectiveFixedSceneLocks = useMemo(() => getSpecifiedActionEffectiveLocks(fixedScenePoseLocks(locks), { cameraControls: lockControls }), [locks, lockControls]);
  const summaryLocks = useMemo(() => withLiftTopPreview(effectiveFixedSceneLocks, previewPrompt?.selection),
    [effectiveFixedSceneLocks, previewPrompt]);
  const workspaceSummary = useMemo(() => ({
    ...buildWorkspaceSummary(summaryLocks, lockControls),
    midjourney: buildMidjourneyParameterSummary(midjourneyParameterSettings),
  }), [summaryLocks, lockControls, midjourneyParameterSettings]);
  const generationSummary = useMemo(
    () => buildPage1GenerationSummary(locks, previewPrompt, lockControls),
    [locks, previewPrompt, lockControls]
  );
  const specialSubjectControl = lockControls.find((control) => control.key === 'specialSubjectId');
  const specialSubjectOption = specialSubjectControl?.options?.find((option) => option.id === locks.specialSubjectId);
  const characterProfileControl = lockControls.find((control) => control.key === 'characterProfileId');
  const characterProfileOption = characterProfileControl?.options?.find((option) => option.id === locks.characterProfileId);
  const isSpecialSubjectMode = Boolean(specialSubjectOption?.specialSubject);
  const isCharacterProfileMode = Boolean(characterProfileOption?.specialSubject);
  const isDedicatedSubjectMode = isSpecialSubjectMode || isCharacterProfileMode;
  const importedCharacterCardLayers = isCharacterProfileMode && !isSpecialSubjectMode
    ? normalizeCharacterCardLayerIds(locks.characterCardWardrobeLayerIds)
    : [];
  const isAndroidSubjectMode = specialSubjectOption?.specialSubject === 'android';
  const supineSurfaceOnly = isSupinePoseSelection(effectiveFixedSceneLocks);
  const isSingleOutfitPresetActive = Boolean(wardrobeLocks.outfitPresetId) && !isNoneSelected('outfitPresetId', wardrobeLocks.outfitPresetId, wardrobeLockControls);
  const isSingleDressActive = locks.subjectCount === '1'
    && Boolean(wardrobeLocks.dressId)
    && !isNoneSelected('dressId', wardrobeLocks.dressId, wardrobeLockControls);
  const isOutfitPresetAActive = Boolean(locks.outfitPresetAId) && !isNoneSelected('outfitPresetAId', locks.outfitPresetAId, wardrobeLockControls);
  const isOutfitPresetBActive = Boolean(locks.outfitPresetBId) && !isNoneSelected('outfitPresetBId', locks.outfitPresetBId, wardrobeLockControls);
  const isDuoMode = locks.subjectCount === '2';
  const isSpecialOutfitActive = locks.subjectCount === '2'
    ? (
        (Boolean(locks.specialOutfitAId) && !isNoneSelected('specialOutfitAId', locks.specialOutfitAId, wardrobeLockControls)) ||
        (Boolean(locks.specialOutfitBId) && !isNoneSelected('specialOutfitBId', locks.specialOutfitBId, wardrobeLockControls))
      )
    : Boolean(wardrobeLocks.specialOutfitId) && !isNoneSelected('specialOutfitId', wardrobeLocks.specialOutfitId, wardrobeLockControls);
  const isAnyOutfitPresetActive = isSingleOutfitPresetActive || isSingleDressActive || isOutfitPresetAActive || isOutfitPresetBActive
    || (isDuoMode && ['dressAId', 'dressBId'].some(key => getControlOptionLabel(lockControls, key, locks[key])));
  const importedWorldSceneActive = locks.importedWorldSceneMode === 'architecture' && Boolean(locks.importedWorldSceneArchitectureText);
  const fixedCompositionSetActive = locks.subjectCount !== '2'
    && Boolean(locks.fixedCompositionSetId)
    && !isNoneSelected('fixedCompositionSetId', locks.fixedCompositionSetId, lockControls);
  const selectedFixedCompositionSetId = fixedCompositionSetActive ? locks.fixedCompositionSetId : '';
  const fixedCompositionSetControl = lockControls.find((control) => control.key === 'fixedCompositionSetId');
  const getFixedCompositionSetOption = (id) => fixedCompositionSetControl?.options?.find((option) => option.id === id) || null;
  const selectedFixedCompositionSetOption = fixedCompositionSetActive ? getFixedCompositionSetOption(selectedFixedCompositionSetId) : null;
  const fixedSetPositionMatchesSet = fixedSceneOptionMatchesSet;
  const fixedSetBackgroundStateMatchesSet = fixedSceneOptionMatchesSet;
  const fixedSetAllowsCameraVariation = Boolean(selectedFixedCompositionSetOption) && selectedFixedCompositionSetOption.allowsCameraVariation !== false;
  const waistbandLift = waistbandLiftField(locks, lockControls, activeSpecifiedAction);
  const adjustedTop = adjustTopField(locks, lockControls, activeSpecifiedAction);
  const underbustTop = underbustTopField(summaryLocks, lockControls, activeSpecifiedAction);
  const gestureTop = underbustTop?.useWardrobe ? null : underbustTop || adjustedTop;
  const liftNotice = underbustTop?.pauseReason || (underbustTop?.stylingPaused
    ? '上拉時暫停套用 C 區的上身穿法，原設定會保留。' : '');
  const phoneCapture = phoneCaptureStatus(locks, activeSpecifiedAction);
  const selectedPoseActionLocksOrbit = !fixedScenePosition && !captureActive && phoneCapture.active;
  const coverGestureActive = wardrobeLocks !== locks;
  const pausedWardrobeKeys = coverGestureActive ? COVER_GESTURE_GARMENT_KEYS : gestureTop ? UNDERBUST_TEE_PAUSED_KEYS
    : waistbandLift ? WAISTBAND_LIFT_PAUSED_KEYS : [];
  const pausesWardrobeControl = key => pausedWardrobeKeys.includes(key);
  const specifiedActionCameraConflict = getSpecifiedActionCameraConflict(selectedSpecifiedAction, locks, lockControls);
  const specifiedActionDisabledReason = fixedScenePosition
    ? '固定場景人物位置接管中；離開後恢復指定動作。' : isSpecialSubjectMode ? '專用特殊角色使用其專屬姿態。' : '';
  const currentModeBadges = [
    isSpecialSubjectMode ? (specialSubjectOption?.zh || '特殊角色') : '',
    isCharacterProfileMode ? (characterProfileOption?.zh || '角色卡') : '',
    activeSpecifiedAction ? `指定動作：${activeSpecifiedAction.zh}` : '',
    isDuoMode ? '雙人' : '',
    isCloseupMode ? '特寫模式' : '',
    isWormEyeAngle ? '蟲眼視角' : '',
    isAnyOutfitPresetActive ? '套裝接管' : '',
    isSpecialOutfitActive ? '特殊穿搭' : '',
    fixedCompositionSetActive ? '固定構圖場景' : '',
    locks.zImageVisibleTextEnabled && locks.zImageVisibleTextContent ? 'Z-Image 畫面文字' : '',
  ].filter(Boolean);
  const sectionDiagnostics = {
    character: {
      status: isDedicatedSubjectMode ? '接管中' : formatSectionStatus('character', countEffectiveSelections('character', locks, isDuoMode ? characterLockControls.map(prepareDuoControl).filter(control => !control.disabled) : lockControls), isClearedLockState),
      chips: [
        isSpecialSubjectMode ? (specialSubjectOption?.zh || '特殊角色') : '',
        isCharacterProfileMode ? (characterProfileOption?.zh || '角色卡') : '',
        isDuoMode ? '雙人設定' : '',
      ].filter(Boolean),
    },
    pose: {
      status: fixedScenePosition ? '固定場景人物位置接管' : activeSpecifiedAction ? '指定動作接管' : formatSectionStatus('pose', countEffectiveSelections('pose', locks, lockControls), isClearedLockState),
      chips: [
        fixedScenePosition?.zh || '',
        activeSpecifiedAction ? activeSpecifiedAction.zh : '',
        selectedPoseActionLocksOrbit ? '自拍動作鎖定環繞' : '',
        isDuoMode ? '雙人姿態' : '',
        isCloseupMode ? '特寫收斂' : '',
      ].filter(Boolean),
    },
    wardrobe: {
      status: isSpecialSubjectMode ? '已停用' : (coverGestureActive || isAnyOutfitPresetActive || isSpecialOutfitActive || importedCharacterCardLayers.length > 0 ? '接管中' : formatSectionStatus('wardrobe', countEffectiveSelections('wardrobe', locks, isDuoMode ? wardrobeLockControls.map(prepareDuoControl).filter(control => !control.disabled) : lockControls), isClearedLockState)),
      chips: [
        coverGestureActive ? '手勢鎖定服裝' : '',
        isSpecialSubjectMode ? '特殊角色停用穿搭' : '',
        isCharacterProfileMode && importedCharacterCardLayers.length > 0 ? '角色卡服裝層' : '',
        isSpecialOutfitActive ? '特殊穿搭接管' : '',
        isAnyOutfitPresetActive ? '套裝接管單件' : '',
      ].filter(Boolean),
    },
    scene: {
      status: isCloseupMode ? '特寫中' : formatSectionStatus('scene', countEffectiveSelections('scene', locks, lockControls), isClearedLockState),
      chips: [
        fixedCompositionSetActive ? '固定構圖場景' : '',
        getControlOptionLabel(lockControls, 'locationId', locks.locationId) ? '場景錨點' : '',
        getControlOptionLabel(lockControls, 'lightingId', locks.lightingId) ? '環境光條件' : '',
        locks.zImageVisibleTextEnabled && locks.zImageVisibleTextContent ? '精確畫面文字' : '',
      ].filter(Boolean),
    },
    photography: {
      status: isCloseupMode ? '特寫中' : formatSectionStatus('photography', countEffectiveSelections('photography', locks, lockControls), isClearedLockState),
      chips: [
        fixedCompositionSetActive ? '固定場景接管構圖' : '',
        isCloseupMode ? '收斂構圖欄位' : '',
        getControlOptionLabel(lockControls, 'styleId', locks.styleId) ? '攝影風格' : '',
        getControlOptionLabel(lockControls, 'filmId', locks.filmId) ? '成像模擬' : '',
      ].filter(Boolean),
    },
    midjourney: {
      status: '獨立設定',
      chips: [],
    },
  };

  const buildPoseComposerControl = (control) => {
    if (control.key === 'orbitId') return prepareCompanionOrbitControl(control, locks, { fixedCompositionSetActive });
    if (fixedScenePosition && FIXED_SCENE_MANAGED_POSE_KEYS.includes(control.key)) {
      return { ...control, label: `${control.label}（場景位置接管）`, suppressDefaultRandomOption: true,
        options: control.options.filter(option => option.id === effectiveFixedSceneLocks[control.key]) };
    }
    if (specifiedActionOwnsControl(activeSpecifiedAction, control.key)) {
      // P5a: only 表情 and 視線 are still rendered among the keys an action can own.
      const label = control.key === 'expressionId' ? activeSpecifiedAction.expressionLabel
        : ['gazeId', 'headPostureId'].includes(control.key) ? activeSpecifiedAction.headLabel : '由指定動作決定';
      return {
        ...control,
        label: `${control.label}（指定動作接管）`,
        suppressDefaultRandomOption: true,
        closureDisplayValue: 'specified-action-owned',
        options: [{ id: 'specified-action-owned', zh: label, en: '' }],
      };
    }
    if (control.key === 'gazeId') {
      const headOnly = gazeUsesHeadOnly(locks, activeSpecifiedAction);
      const orbitOption = lockControls.find(c => c.key === 'orbitId')?.options?.find(o => o.id === locks.orbitId);
      const backView = !isLyingAction(activeSpecifiedAction) && Boolean(orbitOption?.meta?.tags?.includes('back_view'));
      const available = new Set(availableGazeOptions({ orientationId: activeSpecifiedAction?.orientationId, orbit: backView ? orbitOption : null }).map(o => o.id));
      const options = control.options.filter(o => ['none', 'random'].includes(o.id) || available.has(o.id) || o.id === locks.gazeId);
      return headOnly ? { ...control, helpText: '閉眼時只套用頭部方向。',
        options: options.map(option => ({ ...option, zh: closedEyeGazeLabel(option),
          en: available.has(option.id) ? authoredGazeHead(option.id, true)?.en || option.en : '' })) } : { ...control, options };
    }
    if (control.key === 'headPostureId') {
      // A lowered gaze already tips the head down: the two lifting postures are unavailable.
      const orbit = lockControls.find(c => c.key === 'orbitId')?.options?.find(o => o.id === locks.orbitId);
      const effectiveGaze = gazeForHeadPosture(locks, activeSpecifiedAction, orbit);
      return { ...control, options: control.options.map(o => postureConflictsWithGaze(o.id, effectiveGaze)
        ? { ...o, zh: `${o.zh}（低頭時不適用）`, disabled: true } : o) };
    }
    if (control.key === 'propId') {
      // A selected phone remains editable when its pose is incompatible.
      const phoneHelp = phoneCapture.selected
        ? fixedScenePosition ? '固定場景人物位置接管中，手機自拍暫不套用。'
          : phoneCapture.reason || '手機自拍管理拍攝方位，景別與俯仰角度可另外調整。'
        : ['selfie', 'mirror', 'companion'].includes(locks.captureStyleId)
          ? '這份舊設定保留了其他拍攝選擇；重新選擇道具或環繞角度可取代舊設定。' : '';
      const noEyewear = Boolean(locks.eyewearId) && locks.eyewearId !== 'random' && isNoneSelected('eyewearId', locks.eyewearId, wardrobeLockControls);
      return { ...control, helpText: phoneHelp, options: control.options.map(o => noEyewear && o.meta?.requiresWardrobeRole === 'eyewear'
        ? { ...o, zh: `${o.zh}（需要眼鏡）`, disabled: true } : o) };
    }
    if (control.key === 'gestureId') {
      if (selectedPoseActionLocksOrbit) return { ...control, disabled: true,
        helpText: '手機自拍使用手部，手勢暫不套用；取消手機道具後恢復。' };
      // Pose UI v2 (Cooper 2026-10-21): always shown; locked unless a hand-free action is chosen
      // (隨機 offers only 全無／隨機). The lock reason is the displayed value, not a note.
      const applicable = new Set(applicableGestureOptions(activeSpecifiedAction).map(o => o.id));
      // Wardrobe-gated hands (Cooper 2026-10-22): disabled with the missing item only when that
      // wardrobe lock is explicitly 全無; random or unset wardrobe stays selectable.
      const explicitNone = key => Boolean(locks[key]) && locks[key] !== 'random' && isNoneSelected(key, locks[key], wardrobeLockControls);
      const dressActive = Boolean(locks.dressId) && locks.dressId !== 'random' && !isNoneSelected('dressId', locks.dressId, wardrobeLockControls);
      const missingItem = { topHem: dressActive || explicitNone('topId') ? '非洋裝的上衣' : '', pants: explicitNone('pantsId') ? '褲裝' : '', outerwear: explicitNone('outerwearId') ? '外套' : '', eyewear: explicitNone('eyewearId') ? '眼鏡' : '',
        bottom: explicitNone('pantsId') && explicitNone('skirtId') ? '下身' : '' };
      if (applicable.size) {
        const wardrobeItem = key => findControlOption(lockControls.find(item => item.key === key), locks[key]);
        const gestureWardrobe = {
          pants: wardrobeItem('pantsId') || undefined,
          headphones: wardrobeItem('headphonesId'),
          faceCovering: wardrobeItem('faceCoveringId'),
        };
        const wardrobeIssue = option => gestureWardrobeIssue(option, gestureWardrobe);
        const selectedIssue = wardrobeIssue(findControlOption(control, locks.gestureId));
        const gestureNotice = liftNotice || (selectedIssue ? `手勢暫不套用：${selectedIssue}。` : '');
        return { ...control, ...(gestureNotice && { helpText: gestureNotice }),
          options: control.options.filter(o => ['none', 'random'].includes(o.id) || applicable.has(o.id))
          .map(o => isRevealGesture(o.id) && !underlayerField({...locks,gestureId:o.id},lockControls,'gestureId') ? {...o,disabled:true} : o)
          .map(o => {
            if (o.id === COVER_CHEST_GROIN_GESTURE_ID && !coverGestureWardrobeActive({ ...locks, gestureId: o.id }, lockControls, activeSpecifiedAction)) {
              return { ...o, disabled: true, zh: `${o.zh}（限一般單人）` };
            }
            if (o.id === UNDERBUST_TEE_GESTURE_ID) {
              const field = underbustTop || underbustTopField({ ...locks, gestureId: o.id }, lockControls, activeSpecifiedAction);
              if (!field) return { ...o, disabled: true };
              return field.pauseReason ? { ...o, en: '' } : withUnderbustTop(o, field.grip, field.item.en);
            }
            if (o.id === WAISTBAND_LIFT_GESTURE_ID) {
              const field = waistbandLift || waistbandLiftField({ ...locks, gestureId: o.id }, lockControls, activeSpecifiedAction);
              return field ? withWaistbandLift(o, field.profile.sides, field.item.en) : { ...o, disabled: true };
            }
            if (o.id === ADJUST_TOP_GESTURE_ID) {
              const field = adjustedTop || adjustTopField({ ...locks, gestureId: o.id }, lockControls, activeSpecifiedAction);
              return field ? withAdjustedTop(o, field.profile.action, field.item.en) : { ...o, disabled: true };
            }
            const issue = wardrobeIssue(o);
            if (issue) return { ...o, zh: `${o.zh}（${issue}）`, disabled: true };
            const missing = missingItem[o.meta?.requiresWardrobeRole];
            return missing ? { ...o, zh: `${o.zh}（需要${missing}）`, disabled: true } : o;
          }) };
      }
      if (activeSpecifiedAction?.id === 'random') return { ...control, options: control.options.filter(o => ['none', 'random'].includes(o.id)) };
      const reason = fixedScenePosition ? '由場景位置決定' : !activeSpecifiedAction ? '需先選擇動作'
        : activeSpecifiedAction.id === 'any' ? '由「任意」決定' : '由動作決定';
      return { ...control, disabled: true, suppressDefaultRandomOption: true, closureDisplayValue: 'gesture-locked',
        options: [{ id: 'gesture-locked', zh: reason, en: '' }] };
    }
    return control;
  };
  const buildFixedSetControl = (control) => {
    if (!['fixedSetPositionId', 'fixedSetBackgroundStateId'].includes(control.key)) return control;
    const matchesSelectedSet = control.key === 'fixedSetPositionId'
      ? fixedSetPositionMatchesSet
      : fixedSetBackgroundStateMatchesSet;
    return {
      ...control,
      options: control.options.filter((option) => matchesSelectedSet(option, selectedFixedCompositionSetOption)),
    };
  };
  function isControlDisabled(control) { return (
    (captureActive && CAPTURE_OWNED_KEYS.includes(control.key)) ||
    pausesWardrobeControl(control.key) ||
    specifiedActionOwnsControl(activeSpecifiedAction, control.key)
    || (control.key === 'specifiedActionId' && Boolean(specifiedActionDisabledReason))
    ||
    (Boolean(fixedScenePosition) && FIXED_SCENE_MANAGED_POSE_KEYS.includes(control.key))
    || (isCloseupMode && control.key !== 'specifiedActionId' && !closeupAllowedKeys.has(control.key))
    || (supineSurfaceOnly && SUPINE_SCENE_LOCKED_KEYS.has(control.key))
    || (isDedicatedSubjectMode && !isAndroidSubjectMode && [
      'hairstyleId', 'hairstyleAId', 'hairstyleBId',
      'hairStylingStateId', 'hairStylingStateAId', 'hairStylingStateBId',
      'hairColorId', 'hairColorAId', 'hairColorBId',
    ].includes(control.key))
    || (FIXED_SET_KEYS.includes(control.key) && locks.subjectCount === '2')
    || (FIXED_SET_DEPENDENT_DISPLAY_NONE_KEYS.has(control.key) && !fixedCompositionSetActive)
    || (fixedCompositionSetActive && FIXED_SET_LOCKED_KEYS.includes(control.key)
      && !(control.key === 'lensId' && fixedSetAllowsLensVariation(selectedFixedCompositionSetOption))
      && !(control.key === 'framingId' && fixedSetAllowsFramingVariation(selectedFixedCompositionSetOption)))
    || (control.key === 'orbitId' && selectedFixedCompositionSetOption?.orbitMode === 'bench-front')
    || (fixedCompositionSetActive && !fixedSetAllowsCameraVariation && FIXED_SET_STRICT_CAMERA_KEYS.includes(control.key))
    || (selectedPoseActionLocksOrbit && control.key === 'orbitId')
    || (control.key === 'captureStyleId' && (locks.subjectCount !== '1' || captureActive))
    || (SINGLE_POSE_CONTROL_KEYS.includes(control.key) && locks.subjectCount !== '1')
    || (['topColorId', 'bottomColorId'].includes(control.key) && Boolean(locks.topBottomPaletteId) && !isNoneSelected('topBottomPaletteId', locks.topBottomPaletteId, wardrobeLockControls))
    || (['topAColorId', 'bottomAColorId'].includes(control.key) && Boolean(locks.topBottomPaletteAId) && !isNoneSelected('topBottomPaletteAId', locks.topBottomPaletteAId, wardrobeLockControls))
    || (['topBColorId', 'bottomBColorId'].includes(control.key) && Boolean(locks.topBottomPaletteBId) && !isNoneSelected('topBottomPaletteBId', locks.topBottomPaletteBId, wardrobeLockControls))
    || (isSingleOutfitPresetActive && control.key !== 'dressId' && OUTFIT_PRESET_COVERED_KEYS.has(control.key))
    || (isSingleDressActive && DRESS_COVERED_KEYS.has(control.key))
    || (isDuoMode && ['A', 'B'].some(role => getControlOptionLabel(lockControls, `dress${role}Id`, locks[`dress${role}Id`]) && getDuoEditorGroups('garments', role).some(group => group.keys.includes(control.key))))
    || (isOutfitPresetAActive && OUTFIT_PRESET_A_COVERED_KEYS.has(control.key))
    || (isOutfitPresetBActive && OUTFIT_PRESET_B_COVERED_KEYS.has(control.key))
  ); }

  const applyControlValue = (control, value) => {
    if (captureActive && CAPTURE_OWNED_KEYS.includes(control.key)) return;
    if (pausesWardrobeControl(control.key)) return;
    updateLocks((prev) => selectControlValue(prev, control, value, lockControls));
  };

  function prepareDuoControl(control) {
    const prepared = prepareBottomRiseControl(prepareUnderbustTopControl(prepareOuterwearClosureControl(prepareAccessoryControl(control, locks), locks, lockControls), locks, lockControls), locks, lockControls);
    return { ...prepared, displayLabel: prepared.label.replace(/^人物\s*[12]\s*/, ''), disabled: isControlDisabled(prepared) || Boolean(prepared.closureDisabled) };
  }

  const prepareControlField = (rawControl) => {
    if (coverGestureActive && pausesWardrobeControl(rawControl.key)) {
      const none = { id: 'none', zh: '全無', en: '' };
      return { control: { ...rawControl, options: [none], suppressDefaultRandomOption: true },
        value: none.id, disabled: true };
    }
    if (captureActive && (CAPTURE_OWNED_KEYS.includes(rawControl.key) || ['gazeId', 'gestureId', 'propId'].includes(rawControl.key))) return { control: { ...rawControl, options: [{ id: 'capture-owned', zh: '由觀察式抓拍決定', en: '' }], suppressDefaultRandomOption: true }, value: 'capture-owned', disabled: true };
    if (rawControl.key === 'bottomRiseId' && !underlayerField({ ...locks, bottomRiseId: THIGH_RISE.id }, lockControls, 'bottomRiseId')) {
      rawControl = { ...rawControl, options: rawControl.options.filter(option => option.id !== THIGH_RISE.id),
        ...(locks.bottomRiseId === THIGH_RISE.id ? { closureDisplayValue: 'none' } : {}) };
    }
    if (captureActive && rawControl.key === 'framingId') rawControl = {
      ...rawControl,
      options: rawControl.options.map(option => ({ ...option, disabled: option.zh !== '全無' && !/全身鏡頭|中景鏡頭|牛仔/.test(option.zh) })),
      helpText: '「抓拍取景」選擇「沿用 E 區」時使用此景別。胸上請在「抓拍取景」中選擇。',
    };
    const preparedBaseControl = prepareHeadDominantAngleControl(prepareBottomRiseControl(prepareUnderbustTopControl(prepareOuterwearClosureControl(prepareAccessoryControl(buildFixedSetControl(buildPoseComposerControl(rawControl)), locks), locks, lockControls), locks, lockControls), locks, lockControls), locks, lockControls);
    const baseControl = activeSection === 'wardrobe'
      ? { ...preparedBaseControl, helpText: getLayerControlHelp(preparedBaseControl, locks, lockControls) } : preparedBaseControl;
    const preparedControl = baseControl.key === 'orbitId' && isCarriageFixedSet(selectedFixedCompositionSetOption)
      ? { ...baseControl, label: '相機拍攝方位',
          suppressDefaultRandomOption: selectedFixedCompositionSetOption.orbitMode !== 'camera-position',
          options: baseControl.options.filter(option => carriageOrbitAllowed(selectedFixedCompositionSetOption, option))
            .map(option => ({ ...option, en: carriageCameraText(option) })),
        }
      : baseControl.key === 'orbitId' && isStationFixedSet(selectedFixedCompositionSetOption)
      ? {
          ...baseControl,
          label: '人物面向（場景取景方向固定）',
          options: baseControl.options.map(option => ({ ...option, en: stationSubjectFacingText(option) })),
        }
      : baseControl;
    const control = supineSurfaceOnly && ['sceneAttributeId', 'locationId'].includes(preparedControl.key)
      ? {
          ...preparedControl,
          options: [{ id: 'none', zh: '全無', en: '', meta: { tags: ['none'] } }],
        }
      : preparedControl;
    const displayFixedSetDependentAsNone = FIXED_SET_DEPENDENT_DISPLAY_NONE_KEYS.has(control.key) && !fixedCompositionSetActive;
    const disabled = Boolean(control.disabled) || isControlDisabled(control) || Boolean(control.closureDisabled);
    const value = (fixedScenePosition && FIXED_SCENE_MANAGED_POSE_KEYS.includes(control.key)) ? effectiveFixedSceneLocks[control.key] : control.closureDisplayValue ?? (control.key === 'orbitId' && isCarriageFixedSet(selectedFixedCompositionSetOption)
      ? resolveCarriageOrbit(selectedFixedCompositionSetOption,
          baseControl.options.find(option => option.id === locks.orbitId), baseControl.options)?.id || locks.orbitId
      : supineSurfaceOnly && SUPINE_SCENE_LOCKED_KEYS.has(control.key)
      ? 'none'
      : displayFixedSetDependentAsNone ? 'none' : locks[control.key]);
    return { control, value, disabled };
  };

  const portraits = new Map(getCharacterCardOptions(lockControls).map(card => [card.id, card.primaryReferenceImage]));
  const [duoView,setDuoView]=useState('A');
  const accessoryPanel = activeSection === 'wardrobe' && !isDedicatedSubjectMode && activeSubpanels.wardrobe === 'accessories';
  const paletteSwatch = option => option.swatch || getSingleColorBackground(option, getOptionSwatches(option)).replace('transparent', '');
  const renderAccessories = () => {
    const roles = isDuoMode ? DUO_ROLES.filter(role => duoView === 'both' || duoView === role.id) : [{ id: '' }];
    return <>
      <nav className="v5-filters" aria-label="配件細節">
        <button type="button" onClick={() => { targetField(''); setActiveSubpanels(prev => ({ ...prev, wardrobe: 'overall' })); }}>‹ 回到衣物</button>
        {isDuoMode && DUO_ROLES.map(role => <button type="button" key={role.id} aria-pressed={duoView===role.id} onClick={() => setDuoView(role.id)}>{role.label}</button>)}
        {isDuoMode && <button type="button" aria-pressed={duoView==='both'} onClick={() => setDuoView('both')}>雙人對照</button>}
      </nav>
      <AccessoryEditor key={isDuoMode ? duoView : 'single'} place={'accessories-' + (isDuoMode ? duoView : 'single')} initialKey={initialKey}
        people={roles.map(role => ({ role: role.id, label: role.label }))}
        controls={wardrobeLockControls} allControls={lockControls} locks={wardrobeLocks} preview={previewPrompt?.selection}
        updateLocks={updateLocks} isDisabled={isControlDisabled} onCopy={(name, text) => handleCopyText(name + ' copied', text)}
        swatch={paletteSwatch}/>
    </>;
  };

  // The shared three-column editor. Its lists, pauses and replacements come from sectionEditor.js.
  const personal = ['character', 'pose', 'wardrobe'].includes(activeSection);
  const sectionPeople = isDuoMode && personal ? DUO_ROLES.filter(role => duoView === 'both' || duoView === role.id)
    .map(role => ({ role: role.id, label: role.label })) : [{ role: '', label: '' }];
  const fieldOf = key => {
    const stored = lockControls.find(control => control.key === key);
    if (pausesWardrobeControl(key)) return { control: stored, value: locks[key], disabled: true };
    const shown = [...coreLockControls, ...characterLockControls, ...wardrobeLockControls].find(control => control.key === key);
    return prepareControlField(shown || stored);
  };
  const buildCamera = () => {
    const previewSelection = previewPrompt?.selection;
    const previewLying = isLyingAction(getSpecifiedAction(previewSelection, { cameraControls: lockControls }));
    return buildPhotographyEditorModel(PHOTOGRAPHY_EDITOR_GROUPS.flatMap(group => group.keys)
      .map(key => coreLockControls.find(control => control.key === key)).filter(Boolean).map(prepareControlField), {
      fixedSet: selectedFixedCompositionSetOption,
      handLocksOrbit: selectedPoseActionLocksOrbit,
      lyingActionActive: isLyingAction(activeSpecifiedAction),
      subjectFraming: {
        locks,
        managed: captureActive || fixedCompositionSetActive || isDedicatedSubjectMode,
        previewSelection: previewLying ? { ...previewSelection, angleId: '' } : previewSelection,
      },
    });
  };
  const gestureOwner = id => coverGestureActive && !['legwear', 'shoes'].includes(id) ? '這個手勢鎖定服裝'
    : gestureTop && id === 'top' ? '由 B 區手勢的上身決定' : waistbandLift && id === 'bottom' ? '由 B 區手勢的褲子決定' : '';
  const sectionContext = role => ({
    controls: lockControls, portraits, visible: wardrobeLockControls, locks, role, duo: isDuoMode, field: fieldOf, defaults: clearedLocks,
    dedicated: isAndroidSubjectMode ? 'android' : isSpecialSubjectMode ? 'special' : isCharacterProfileMode ? 'card' : '',
    closeup: isCloseupMode, captured: captureActive, supine: supineSurfaceOnly, pool: randomPool, gestureOwner, isGesturePaused: pausesWardrobeControl,
    action: activeSpecifiedAction, fixed: fixedScenePosition, fixedSet: selectedFixedCompositionSetOption,
    actionLocked: specifiedActionDisabledReason,
    actionPause: selectedSpecifiedAction && (specifiedActionDisabledReason || specifiedActionCameraConflict),
    camera: activeSection === 'photography' ? buildCamera() : null,
  });
  const chipsFor = (key, label) => <ControlChips key={key} field={fieldOf(key)} label={label} apply={applyControlValue} swatch={paletteSwatch}/>;
  const openSection = (section, panel, field) => showEditor(section, panel, field);

  // Inner layers that a waistline or a gesture reveals.
  const renderInnerLayer = key => {
    const skirtGesture = !selectedPoseActionLocksOrbit && isSkirtLiftGesture(locks.gestureId) && underlayerField(locks, lockControls, 'gestureId');
    const owned = key === 'gestureId' ? underbustTop || adjustedTop || waistbandLift : null;
    const inner = !(key === 'bottomRiseId' && skirtGesture) && (owned || underlayerField(locks, lockControls, key));
    if (!inner) return null;
    const palette = underlayerColorControl(inner);
    const hem = inner.itemKey === 'topUnderlayerId' ? raisedHemColorControl(inner) : null;
    return <Fragment key={key}>
      {hem && <Chips label={hem.label} options={hem.options} value={inner.hemColor?.id || 'none'} swatch={paletteSwatch} onPick={id => applyControlValue(hem, id)}/>}
      <Chips label={UNDERLAYER_LABELS[inner.itemKey]} options={owned ? inner.items : [{ id: 'none', zh: '無' }, ...inner.items]}
        value={inner.item?.id || 'none'} onPick={id => updateLocks({ [inner.itemKey]: id })}/>
      {palette && <Chips label={palette.label} options={palette.options} value={inner.useWardrobe ? 'none' : inner.color?.id || 'none'} disabled={inner.useWardrobe}
        swatch={paletteSwatch} onPick={id => applyControlValue(palette, id)}/>}
    </Fragment>;
  };

  const renderWardrobeDetail = (row, role) => {
    const help = row.key && row.state !== 'paused' && fieldOf(row.key).control.helpText;
    const legacyPalette = !role && row.id === 'dress' ? getLegacyDressPalette(wardrobeLocks, lockControls) : null;
    return <>
      {help && <p className="acc-muted">{help}</p>}
      {row.id === 'top' && liftNotice && <p className="acc-note" role="status">{liftNotice}</p>}
      {legacyPalette && <div className="acc-note" role="status">保留的連身配色：{legacyPalette.zh}。上半部：{legacyPalette.topColor.zh}；下擺：{legacyPalette.bottomColor.zh}。改款式或連身配色時會解除。
        <button type="button" onClick={() => applyControlValue(lockControls.find(control => control.key === 'topBottomPaletteId'), 'none')}>解除連身舊配色</button></div>}
      {!role && row.state !== 'paused' && row.details?.map(renderInnerLayer)}
    </>;
  };

  const renderSceneDetail = row => {
    if (row.id === 'text') return <ZImageVisibleTextControls settings={locks} onChange={updateLocks}/>;
    if (['lightingId', 'lightDirectionId'].includes(row.id)) return <button type="button" className="acc-link" onClick={() => setIsLightingReferenceOpen(true)}>查看光線定位對照 ›</button>;
    if (row.id !== 'scene') return null;
    const name = selectedLocationOption?.zh;
    const cameraStatus = getFixedSceneCameraStatus(selectedFixedCompositionSetOption);
    return <div className="acc-slot">
      {row.kind === 'fixed' && <>
        {fixedScenePosition && <p className="acc-muted">姿勢、拍攝型態與演出狀態由人物位置管理。</p>}
        {cameraStatus && <p className="acc-muted">{cameraStatus}</p>}
        <button type="button" className="acc-link" onClick={() => openSection('photography')}>查看攝影設定 ›</button>
      </>}
      {row.kind === 'space' && <>
        {isOutdoorWall(locks.locationId) && <Chips label={isVintageTileWall(locks.locationId) ? '牆面主色系' : '牆面顏色'} value={locks.wallColorId || ''}
          options={[{ id: '', zh: '材質原色' }, ...WALL_COLORS]} onPick={wallColorId => updateLocks({ wallColorId })}/>}
        {!isDuoMode && ['室內：日本 Lawson 便利商店內', '戶外：日本 Lawson 便利商店門口'].includes(name) && <>
          <Chips label="人物位置安排" value={locks.lawsonPositionMode === 'free' ? 'free' : 'auto'} options={[{ id: 'auto', zh: '自動安排' }, { id: 'free', zh: '自由模式' }]}
            onPick={mode => updateLocks({ lawsonPositionMode: mode })}/>
          <p className="acc-muted">自動安排依姿勢選擇合適位置；手動姿勢、支撐物和道具保留。</p></>}
        {!indoorLean && !indoorKneel && (indoorSeat?.mode === 'pending' ? <p className="acc-muted">選擇坐姿後可指定坐在哪裡。</p>
          : <IndoorSeatField model={indoorSeat} onChange={id => updateLocks({ indoorSeatId: id })}/>)}
        <IndoorLeanField model={indoorLean} onChange={id => updateLocks({ indoorLeanId: id })}/>
        <IndoorKneelField model={indoorKneel} onChange={id => updateLocks({ indoorKneelId: id })}/>
        {lyingSurfaceNote && <p className="acc-muted">{lyingSurfaceNote.text}</p>}
      </>}
    </div>;
  };

  const renderDuoCamera = () => {
    const studio = readStudio(locks.duoStudio) || {};
    return <StudioChips fields={cameraFields} skip="layout" studio={studio} updateLocks={updateLocks}/>;
  };

  const renderPoseDetail = (row, role) => {
    const context = sectionContext(role);
    return <>
      {row.id === 'specifiedActionId' && <>
        {row.state === 'paused' && specifiedActionCameraConflict && !fixedScenePosition && <p className="acc-muted">{specifiedActionCameraConflict}。調整 E 區的鏡位後恢復，目前使用原本姿勢。</p>}
        {activeSpecifiedAction && (activeSpecifiedAction.orientationId === 'lying-supine' ? <p className="acc-muted">仰躺由地面承托，場景設定暫停，光線仍可調整。</p>
          : isLyingAction(activeSpecifiedAction) && <p className="acc-muted">{lyingPoseNote}</p>)}
      </>}
      {row.id === 'duoAction' && ['duoPoseId', 'duoPoseBaseId', 'duoExpressionId'].map(key => chipsFor(key))}
      {row.id === 'prop' && !role && phoneCapture.selected && <p className="acc-muted">{fixedScenePosition ? '固定場景人物位置接管中，手機自拍暫不套用。'
        : phoneCapture.reason || '手機自拍管理拍攝方位，景別與俯仰角度可另外調整。'}</p>}
      {row.id === 'prop' && !role && indoorSeat?.extraSeat && <Chips label="坐具" options={[{ id: '', zh: '未指定' }, { id: indoorSeat.extraSeat.id, zh: indoorSeat.extraSeat.label }]}
        value={indoorSeat.mode === 'portable' || indoorSeat.mode === 'paused' ? indoorSeatLockId(indoorSeat) : ''} onPick={id => updateLocks({ indoorSeatId: id })}/>}
      <PoseDetail key={row.id + role} row={row} context={context} updateLocks={updateLocks}/>
      {row.id === 'gesture' && !role && row.state !== 'paused' && renderInnerLayer('gestureId')}
      {row.id === 'gesture' && liftNotice && !role && <p className="acc-note" role="status">{liftNotice}</p>}
    </>;
  };

  const renderDetail = (row, role) => activeSection === 'wardrobe' ? renderWardrobeDetail(row, role) : activeSection === 'scene' ? renderSceneDetail(row)
    : activeSection === 'pose' ? renderPoseDetail(row, role) : row.id === 'duoComposition' ? renderDuoCamera()
      : row.id === 'framingId' && fixedCompositionSetActive ? <button type="button" className="acc-link" onClick={() => openSection('scene')}>查看固定構圖場景 ›</button> : null;
  const renderPanel = cat => cat.id === 'text' ? cat.reason ? null : <ZImageVisibleTextControls settings={locks} onChange={updateLocks}/>
    : <div className="acc-slot">
      {importedWorldSceneActive && <p>目前帶入：{locks.importedWorldSceneLabel || '未命名世界場景'}</p>}
      {previewArchitecture?.text ? <>
        <p>可以帶入「{previewArchitecture.label}」。帶入後會取代目前的場景。</p>
        <details><summary>查看場景與拍攝資訊</summary><p>{previewArchitecture.text}</p></details>
        <button type="button" className="acc-add" disabled={Boolean(cat.reason)} onClick={onApplyPage3WorldSceneArchitecture}>帶入這個場景</button>
      </> : <p className="acc-muted">請先到「場景建模」選好地點，再回來帶入。</p>}
    </div>;

  const renderOverall = () => {
    const wanted = sectionPeople.map(({ role, label }) => ({ role, label, key: activeSection === 'wardrobe' ? overallPalette(sectionContext(role)) : null }));
    return <>
      {activeSection === 'character' && <Chips label="人數" options={[{ id: '1', zh: '單人' }, { id: '2', zh: '雙人', disabled: isDedicatedSubjectMode || captureActive }]} value={locks.subjectCount} onPick={standard}/>}
      {isDuoMode && personal && <Chips label="設定對象" options={[...DUO_ROLES.map(role => ({ id: role.id, zh: role.label })), { id: 'both', zh: '兩人對照' }]} value={duoView} onPick={setDuoView}/>}
      {isDuoMode && !personal && <small>兩人共用</small>}
      {activeSection === 'wardrobe' && wanted.map(({ role, label, key }) => key ? <div key={role} className="acc-palette">{chipsFor(key, (label && label + ' ') + '整體配色')}</div>
        : <small key={role}>{label && label + '：'}{isDedicatedSubjectMode ? isCharacterProfileMode ? '穿搭由角色卡決定' : '穿搭由特殊角色決定' : '指定衣服後可以在這裡一次配色'}</small>)}
      {activeSection === 'wardrobe' && importedCharacterCardLayers.length > 0 && <small>角色卡的服裝：{importedCharacterCardLayers.map(key => CHARACTER_CARD_LAYER_LABELS[key]).join('、')}</small>}
      {activeSection === 'pose' && !isDuoMode && <Chips label="隨機範圍" options={[{ id: 'expanded', zh: '擴充' }, { id: 'classic', zh: '經典' }]} value={randomPool} onPick={setRandomPool}/>}
      {activeSection === 'pose' && fixedScenePosition && <small>固定場景的人物位置「{fixedScenePosition.zh}」決定姿勢與手部動作</small>}
      {activeSection === 'photography' && chipsFor('imageTypePresetId', '成品類型')}
      {activeSection === 'photography' && isLyingAction(activeSpecifiedAction) && <small>躺姿使用躺姿機位，俯仰與環繞角度會在取消躺姿後恢復</small>}
      {isCloseupMode && activeSection !== 'photography' && <small>目前是臉部特寫，用不到的項目會暫停</small>}
    </>;
  };

  const renderSectionEditor = () => <SectionEditor key={activeSection + duoView + locks.subjectCount} place={activeSection + (isDuoMode ? duoView : '')} initialKey={initialKey}
    people={sectionPeople} models={Object.fromEntries(sectionPeople.map(({ role }) => [role, buildSection(activeSection, sectionContext(role))]))}
    locks={locks} updateLocks={updateLocks} fieldOf={fieldOf} applyControl={applyControlValue} swatch={paletteSwatch}
    onCopy={(name, text) => handleCopyText(name + ' copied', text)} top={renderOverall()} detail={renderDetail} panel={renderPanel}
    foot={activeSection === 'wardrobe' && !isDedicatedSubjectMode && <button type="button" className="acc-link" onClick={() => { targetField(''); setActiveSubpanels(prev => ({ ...prev, wardrobe: 'accessories' })); }}>配件細節 ›</button>}/>;

  const renderEditorPanel = () => {
    if (activeSection === 'midjourney') {
      return (
        <MidjourneySection
          settings={midjourneyParameterSettings}
          prompt={previewPrompt?.midjourneyPrompt}
          onChange={(updater) => updateLocks((previousLocks) => {
            const currentSettings = normalizeMidjourneyParameterDraft(previousLocks);
            const nextSettings = typeof updater === 'function'
              ? updater(currentSettings)
              : updater;
            return {
              ...createPromptGenerationLocks(previousLocks),
              ...normalizeMidjourneyParameterDraft(nextSettings),
            };
          }, { midjourneyOnly: true })}
        />
      );
    }
    return accessoryPanel ? renderAccessories() : renderSectionEditor();
  };

  const originalPromptCards = buildPage1GenerationPromptCards(previewPrompt);
  const { cards: generationPromptCards } = buildPage1DisplayOutputs(
    displayPrompt, appendixId, { referencePerson: referenceEnabled, customEnabled, customText },
  );
  const hasPromptOutput = originalPromptCards.some((card) => card.value.trim());
  const activeAppendix = PROMPT_APPENDICES.find(({ id }) => id === appendixId);
  const appendixStatus = [
    referenceStatus,
    activeAppendix && `已附加：${activeAppendix.label}`,
    customEnabled && (customText.trim() ? '自訂附加已啟用' : '請輸入攝影備註'),
  ].filter(Boolean);

  const handleClearSelected = () => {
    updateLocks((previousLocks) => ({
      ...clearedLocks,
      ...normalizeMidjourneyParameterDraft(previousLocks),
      ...normalizeZImageVisibleTextSettings(previousLocks),
    }));
    showToast?.('已清除可選欄位，必要欄位保留預設值');
  };

  const handleSetAllNone = () => {
    updateLocks((previousLocks) => {
      const cleared = { ...buildAllNoneLocks(lockControls, previousLocks), captureMode: 'standard' };
      if (!previousLocks.jewelry) return cleared;
      return applyJewelryPanelAction({...cleared,jewelry:previousLocks.jewelry},lockControls.map(c=>c.key),false);
    }, {
      discardSupineSceneRestore: true,
    });
    showToast?.('一般選項已全部設為全無');
  };

  const [initialKey,targetField]=useState(openScene?'importedScene':'');
  const sectionTabs=useRef(null);
  useEffect(()=>{
    // Phones show three of the six sections; bring the current one into view.
    if(editing)sectionTabs.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
  },[editing,activeSection]);
  const [history,setHistory]=useState({past:[],next:[]});
  function updateLocks(patch,options){
    if(editing)setHistory(h=>({past:[...h.past.slice(-39),locks],next:[]}));
    commitLocks(patch,options);
  }
  function travel(redo){
    const from=redo?'next':'past', to=redo?'past':'next';
    const target=history[from].at(-1);
    if(!target)return;
    setHistory({...history,[from]:history[from].slice(0,-1),[to]:[...history[to],locks]});
    commitLocks(()=>target,{restoringSelection:true});
  }
  function showEditor(section,panel=activeSubpanels[section],field='') {
    targetField(field);
    if(getDuoFieldRole(field))setDuoView(getDuoFieldRole(field));
    if(!editing)setHistory({past:[],next:[]});
    setActiveSection(section);
    if(panel)setActiveSubpanels(prev=>({...prev,[section]:panel}));
    setEditing(true);
    if(editor.current)editor.current.scrollTop=0;
  }
  function standard(subjectCount){
    if(!captureActive && subjectCount===locks.subjectCount)return;
    updateLocks({subjectCount,captureMode:'standard'});
    setActiveSection('character');
  }
  const renderSectionBody = () => <>
    {isDuoMode && !captureActive && !accessoryPanel && ['character','wardrobe'].includes(activeSection) &&
      <DuoStudio key={activeSection} section={activeSection} locks={locks} updateLocks={updateLocks} />}
    {importedCaptureActive && ['character', 'wardrobe'].includes(activeSection) ? <p className="context-note">人物與穿搭使用已匯入的全身角色照。請回一般拍攝調整，再重新匯入。</p>
      : captureActive && ['pose','scene'].includes(activeSection) ? <p className="context-note">觀察式抓拍接管本區。切回一般拍攝後恢復原選值。</p> : renderEditorPanel()}
  </>;
  function chooseSection(section){
    const source=getSceneEditorSource(locks,lockControls,supineSurfaceOnly).id;
    showEditor(section.id,section.id==='scene'?(source==='surface'?'space':source):activeSubpanels[section.id]);
  }
  return (
    <>
      <div className="capture-mode-bar lock-panel v5-modes">
        <div className="v5-switch" role="group" aria-label="拍攝模式">
          <button aria-pressed={!captureActive&&!isDuoMode} onClick={()=>standard('1')}>單人</button>
          <button disabled={captureActive||Boolean(locks.specialSubjectId&&locks.specialSubjectId!=='none'||locks.characterProfileId&&locks.characterProfileId!=='none')} title="雙人拍攝須先解除角色卡或特殊角色，並離開抓拍" aria-pressed={!captureActive&&isDuoMode} onClick={()=>standard('2')}>雙人</button>
          <button aria-pressed={captureActive} disabled={!captureActive&&Boolean(captureEntryReason)} title={captureEntryReason}
            onClick={()=>{
              if(!captureActive)updateLocks({captureMode:'observation',observationCapture:captureResult.profile});
              showEditor('capture');
            }}>觀察式抓拍</button>
        </div>
        {captureActive || captureEntryReason ? <span className="capture-mode-hint">{captureActive ? '切回一般拍攝後恢復原設定' : captureEntryReason}</span> : null}
        <nav className="v5-jumps">
          <button onClick={()=>jumpTo(sections.current)}>拍攝設定</button>
          <button onClick={()=>jumpTo(output.current)}>Prompt 輸出</button>
          <button onClick={()=>jumpTo(quick.current)}>生成圖片</button>
        </nav>
      </div>
      <section className={`page1-workspace-shell v5-shell ${isDuoMode ? 'page1-workspace-duo' : ''}`}>
        <aside ref={sections} tabIndex={0} aria-label="工作台選區" className="page1-sidebar lock-panel">
          <div className="page1-sidebar-header">
            <strong>拍攝設定</strong>
            <button className="primary-copy-btn" onClick={()=>showEditor(captureActive?'capture':activeSection)}>編輯設定 ↗</button>
          </div>
          <small>{currentModeBadges.join(' · ')}</small>
          <details><summary>更多操作</summary>
          <p className="studio-hint">以下操作影響整個工作台。只改一組選項時，請使用編輯設定裡的「{SECTION_RANDOM_LABEL}」。</p>
          <div className="page1-sidebar-actions">
            <button className="secondary" onClick={handleApplyPreviewSelection} disabled={!previewPrompt?.selection}>套用目前預覽</button>
            <button
              className="secondary danger"
              title="清除可選欄位；人物數量、成品類型等必要欄位會保留預設值。"
              onClick={handleClearSelected}
            >
              清除可選欄位
            </button>
            <button
              className="secondary"
              title="只隨機化可隨機欄位；必要欄位與接管型欄位會保留預設狀態。"
              onClick={() => updateLocks((prev) => randomizeLockKeys(
                { ...prev, captureMode: 'standard' },
                lockControls.map((control) => control.key),
                createEmptyLocks(),
                lockControls,
              ))}
            >
              {WORKBENCH_RANDOM_LABEL}
            </button>
            <button
              className="secondary subtle-action"
              title="一般選項全部設為全無；人物數量、MJ 參數與畫面文字保留，成品類型回到寫實攝影。"
              onClick={handleSetAllNone}
            >
              全部全無
            </button>
            <button className="secondary" onClick={() => setIsImportPromptOpen(true)}>
              回填 Prompt
            </button>
          </div>
          </details>
          <div className="page1-section-nav">
            {captureActive&&<details open className="v5-block"><summary>觀察式抓拍</summary>
              <button className="v5-link" onClick={()=>showEditor('capture')}>{importedCaptureActive?'全身角色照':'角色卡'} · 拍攝人物 ↗</button>
              {Object.entries(captureResult.selections||{}).map(([key,item])=><button key={key} className="v5-link" onClick={()=>showEditor('capture','',key)}>{item?.zh} · {captureResult.profile.fixed[key]?'固定':'隨機'}</button>)}
            </details>}
            {WORKSPACE_SECTIONS.filter(x=>!captureActive||!['pose','scene'].includes(x.id)&&(!importedCaptureActive||!['character','wardrobe'].includes(x.id))).map(section=>{
              const snapshot=workspaceSummary[section.id];
              const panels=SECTION_SUBPANELS[section.id]||[];
              const cards=lockControls.flatMap(control=>{
                const panel=panels.find(item=>item.keys?.includes(control.key));
                if(!panel||control.compatibilityOnly||control.key==='subjectCount')return [];
                if(['character','wardrobe'].includes(section.id)&&Boolean(getDuoFieldRole(control.key))!==isDuoMode)return [];
                if(section.id==='pose' && (isDuoMode || control.key!=='specifiedActionId'))return [];
                if(!atlasKind(control.key)&&!['specifiedActionId','locationId','specialSubjectId','characterProfileId'].includes(control.key))return [];
                const item=control.options?.find(x=>x.id===locks[control.key]);
                if(!item||['全無','隨機'].includes(item.zh))return [];
                return [{control, panel, field:galleryTarget(control.key), role:getDuoFieldRole(control.key),
                  item:{...item,image:portraits.get(item.id)||item.meta?.referenceImage||item.image},
                  status:control.key==='specifiedActionId'&&!activeSpecifiedAction?'暫停':''}];
              });
              if(section.id==='pose')cards.push(...performanceCards(locks,lockControls,{action:activeSpecifiedAction,fixed:fixedScenePosition},isDuoMode));
              const status = sectionDiagnostics[section.id].status;
              const badge = cards.length && status === '未設定' ? '已選 ' + cards.length : status;
              return <details key={section.id} open className="v5-block">
                <summary>{section.label} <small>{badge}</small></summary>
                <button className="v5-link" onClick={()=>chooseSection(section)}>{cards.length? '編輯'+section.label.slice(2):snapshot.summary||'選擇設定'} ↗</button>
                <div className="v5-thumbs">{cards.map(({control,item,panel,field,role,status})=>
                  <button key={control.key} title={control.label} onClick={()=>{
                    if(isDuoMode && role)setDuoView(role);
                    showEditor(section.id,panel.id,field||control.key);
                  }}>
                    {control.key==='specifiedActionId'&&item.id.startsWith('specified-')?<img alt="" src={import.meta.env.BASE_URL+'reference/specified-actions/'+item.id+'.webp'}/>:<PerformancePhoto item={item}/>}
                    {status&&<strong>{status}</strong>}
                    <span>{isDuoMode&&role?(role==='A'?'① ':'② '):''}{item.zh}</span>
                  </button>)}</div>
              </details>;
            })}
          </div>
        </aside>
        {editing&&<StudioDialog className="v5-modal" label="拍攝設定" onClose={()=>setEditing(false)}>
          <div className="v5-tabs" ref={sectionTabs}>
            {captureActive&&<button aria-pressed={captureShowing} onClick={()=>showEditor('capture')}>抓拍</button>}
            {WORKSPACE_SECTIONS.map(section=><button key={section.id} aria-pressed={section.id===activeSection} disabled={captureActive&&(['pose','scene'].includes(section.id)||importedCaptureActive&&['character','wardrobe'].includes(section.id))} onClick={()=>chooseSection(section)}>{section.label}</button>)}
          </div>
          <main className="page1-center-column" onKeyDown={event=>{
            if(!(event.metaKey||event.ctrlKey)||event.key.toLowerCase()!=='z'||event.target.closest('input,textarea,[contenteditable=true]'))return;
            event.preventDefault();
            travel(event.shiftKey);
          }}>
          <section ref={editor} tabIndex={0} aria-label="編輯工作台選項"
            className="page1-editor lock-panel"
            data-active-section={activeSection}
            data-subject-count={locks.subjectCount}
          >
            {!captureShowing&&<div><div className="acc-frame">{renderSectionBody()}</div></div>}
            {captureShowing ? <AtlasLayout place="capture" initialKey={initialKey}><ObservationCapturePanel locks={locks} controls={lockControls} updateLocks={updateLocks} onWardrobe={() => setActiveSection('wardrobe')} onStandard={() => { updateLocks({ captureMode: 'standard' }); setActiveSection('character'); }} /></AtlasLayout> : null}
          </section>

        </main>
          <div className="v5-bottom">
          <button aria-label="關閉拍攝設定" onClick={()=>setEditing(false)}>關閉</button>
          <button disabled={!history.past.length} onClick={()=>travel(false)}>復原</button>
          <button disabled={!history.next.length} onClick={()=>travel(true)}>重做</button><button onClick={()=>{setEditing(false);requestAnimationFrame(()=>jumpTo(output.current))}}>查看 Prompt</button>
          <button className="primary-copy-btn" onClick={()=>setEditing(false)}>完成</button></div>
        </StudioDialog>}
        <div className="v5-right">
        <section ref={output} tabIndex={0} aria-label="預覽與輸出" className="page1-preview-panel page1-output-panel lock-panel reference-output-panel">
          <div className="prompt-preview-grid page1-generation-grid">
            <Page1GenerationOutputs selectedId={reading} setSelectedId={setReading}
              generation={previewPrompt?.structured||previewPrompt} cards={generationPromptCards} writingVersions={writingVersions}
              changeWritingVersion={changeWritingVersion} summary={generationSummary}>
              {captureError ? <div className="capture-error" role="alert">{captureError} 請回到抓拍設定調整。</div> : null}
              <div className="primary-action-row page1-generation-actions">
                <button className="secondary page1-random-generate-btn" onClick={handleRerollPreview} disabled={!previewPrompt || captureActive && Object.values(captureResult.profile.fixed).every(Boolean)}>
                  {captureActive ? '重抽隨機項目' : '隨機生成'}
                </button>
                <button className="secondary page1-save-current-btn" onClick={handleGenerate} disabled={!previewPrompt}>
                  加入最愛
                </button>
              </div>
            </Page1GenerationOutputs>
            <p className="studio-source-hint">預覽與複製包含已套用的附加。加入最愛及快速生成使用原始版本。</p>
            <div className="page1-appendix-and-notes">
              <details ref={appendixPanel} open>
                <summary>附加指令 <span role="status">{appendixStatus.join(' · ') || '尚未附加'}</span></summary>
                <div className="page1-appendix-toolbar" role="group" aria-label="附加指令">
                  <div className="page1-appendix-heading">
                    <button
                      type="button"
                      className="secondary danger page1-appendix-clear"
                      disabled={!appendixId && !customEnabled && !customText}
                      onClick={() => changeAppendixPreferences(CLEARED_APPENDIX_FIELDS)}
                    >清除附加</button>
                  </div>
                  <div className="page1-appendix-actions">
                    <button
                      type="button"
                      className="secondary"
                      aria-pressed={referenceEnabled}
                      disabled={!hasPromptOutput || !referenceAvailable}
                      onClick={() => changeAppendixPreferences({ referenceRequested: !referenceRequested })}
                    >參考圖人物與穿搭</button>
                    {PROMPT_APPENDICES.map((template) => (
                      <button
                        key={template.id}
                        type="button"
                        className="secondary"
                        aria-pressed={appendixId === template.id}
                        title={template.description}
                        disabled={!hasPromptOutput}
                        onClick={() => changeAppendixPreferences({ templateId: template.id })}
                      >
                        {template.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="secondary"
                      aria-pressed={customEnabled}
                      aria-expanded={customEnabled}
                      aria-controls="page1-custom-appendix"
                      disabled={!hasPromptOutput}
                      onClick={() => {
                        changeAppendixPreferences({ customEnabled: !customEnabled });
                        if (!customEnabled) focusCustomAppendix();
                      }}
                    >自訂附加</button>
                  </div>
                  {customEnabled && (
                    <label className="field page1-custom-appendix" id="page1-custom-appendix">
                      <span>自訂攝影備註</span>
                      <textarea
                        className="text-input"
                        rows={4}
                        value={customText}
                        ref={customNoteRef}
                        placeholder="補充構圖、光線、色調或背景，例如：柔和側光，背景保持簡潔。"
                        onChange={event => changeAppendixPreferences({ customText: event.target.value })}
                      />
                    </label>
                  )}
                </div>
              </details>
              <details open>
                <summary>工作台筆記</summary>
                <PromptNotes
                  customText={customText}
                  canApply={hasPromptOutput}
                  onCopy={handleCopyText}
                  onApply={patch => {
                    changeAppendixPreferences(patch);
                    appendixPanel.current.open = true;
                    focusCustomAppendix();
                  }}
                />
              </details>
            </div>
          </div>
        </section>

        <aside ref={quick} tabIndex={0} aria-label="快速生成設定" className="page1-preview-column">
          <DllPicProPanel handoff reading={presentOutputs(generationPromptCards, reading).selected?.id}
              workspaceId="Prompt 工作台"
            title="DLL_PIC Pro"
            description="使用目前 prompt 直接生成圖像預覽。"
            promptSources={dllPromptSources}
            writingVersions={writingVersions}
            onWritingChange={changeWritingVersion}
            fullWorkspacePromptSources={fullWorkspacePromptSources}
            defaultSourceId="gpt"
          />

        </aside>
        </div>
      </section>

      {isImportPromptOpen ? (
        <StudioDialog label="標準格式回填" className="prompt-import-modal" onClose={() => setIsImportPromptOpen(false)}>
            <div className="modal-header">
              <div>
                <div className="lock-title">標準格式回填</div>
                <p className="lock-subtitle">貼上本工具輸出的標準 Prompt，系統會盡可能回填到 PAGE1 主控台。</p>
              </div>
            </div>

            <label className="field">
              <span>Prompt 內容</span>
              <textarea
                data-initial-focus className="text-input prompt-import-textarea"
                value={importPromptText}
                onChange={(event) => setImportPromptText(event.target.value)}
                placeholder="貼上 AI、Gpt、Z-Image，或本工具匯出的標準格式內容"
              />
            </label>

            <div className="modal-actions">
              <button className="secondary" onClick={() => setIsImportPromptOpen(false)}>
                取消
              </button>
              <button className="primary-cta" onClick={handleApplyImportedPrompt} disabled={!importPromptText.trim()}>
                確認回填
              </button>
            </div>
        </StudioDialog>
      ) : null}

      <LightingReferenceModal open={isLightingReferenceOpen} onClose={() => setIsLightingReferenceOpen(false)} />
    </>
  );
}
