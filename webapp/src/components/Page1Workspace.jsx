import AtlasLayout from '../features/page1/AtlasLayout.jsx';
import '../features/page1/workbenchV5.css';
import { bottomPicker, garmentDetails, visibleWardrobeKeys } from '../features/visualAtlas/wardrobe.js';
import {syncClassic} from '../lib/engine/performanceCatalog.js';
import { atlasKind } from '../features/visualAtlas/catalog.js';
import { AtlasField, PerformancePhoto } from '../features/visualAtlas/VisualAtlas.jsx';
import PerformanceEditor from './PerformanceEditor.jsx';
import { applyJewelryPanelAction } from '../lib/engine/jewelryState.js';
import JewelryEditor from './JewelryEditor.jsx';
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
import { DUO_ROLES, getDuoEditorGroups, getDuoRoleActionKeys, getDuoRoleSummary, getDuoFieldRole } from '../features/page1/duoEditor.js';
import { getWardrobeEditorGroups, getWardrobePanelKeys, getCompleteLookOwner, getLayerControlHelp } from '../features/page1/wardrobeEditor.js';
import { Check, Copy } from 'lucide-react';
import DllPicProPanel from './DllPicProPanel';
import SelectControlField from './SelectControlField';
import LightingReferenceModal from './LightingReferenceModal';
import MidjourneyParameterControls from './MidjourneyParameterControls';
import Page1GenerationOutputs from './Page1GenerationOutputs';
import PromptNotes from './PromptNotes';
import { PROMPT_APPENDICES } from '../lib/promptAppendices.js';
import { CLEARED_APPENDIX_FIELDS } from '../features/page1/promptAppendixPreferences.js';
import ZImageVisibleTextControls from './ZImageVisibleTextControls';
import { isOutdoorWall, isVintageTileWall, resolveWallColor } from '../lib/engine/outdoorWalls.js';
import SceneEnvironmentControls from './SceneEnvironmentControls';
import PhotographyControls from './PhotographyControls';
import { SUBJECT_FRAMING_CONTROLS } from '../lib/engine/subjectFraming.js';
import SceneLocationField from './SceneLocationField';
import SpecifiedActionPicker from './SpecifiedActionPicker';
import { buildPhotographyEditorModel, PHOTOGRAPHY_EDITOR_GROUPS, prepareCompanionOrbitControl } from '../features/page1/photographyEditor.js';
import {
  SCENE_EDITOR_FIELD_LABELS,
  getSceneEditorActionKeys,
  fixedSceneOptionMatchesSet,
  getSceneEditorSource,
  getFixedSceneDetailKeys,
  getFixedSceneCameraStatus,
} from '../features/page1/sceneEditor.js';
import {
  DRESS_COVERED_KEYS,
  OUTFIT_PRESET_A_COVERED_KEYS,
  OUTFIT_PRESET_B_COVERED_KEYS,
  OUTFIT_PRESET_COVERED_KEYS,
  buildPage1GenerationSummary,
  buildWardrobeLayerInsights,
  buildWorkspaceSummary,
  getControlOptionLabel,
  normalizeCharacterCardLayerIds,
  withLiftTopPreview,
} from '../lib/page1WorkspaceSummary.js';
import { performanceCards, galleryTarget } from '../features/page1/workbenchSelections.js';
import { getCharacterCardOptions, CHARACTER_CARD_LAYER_LABELS } from '../lib/characterCardLab.js';
import {
  isPage1PoseSubpanelDisabled,
  resolvePage1ActiveSubpanel,
} from '../lib/page1WorkspacePanels.js';
import {
  buildPage1GenerationPromptCards,
  buildPage1DisplayOutputs,
} from '../lib/page1PromptOutputs.js';
import {
  getPage1SectionActionLabels,
  randomizePage1WardrobePanelLocks,
  randomizeLockKeys,
  setLockKeysToNone,
} from '../lib/page1SectionRandom.js';
import { createEmptyLocks } from '../lib/engine.js';
import {
  SINGLE_POSE_CONTROL_KEYS,
  SINGLE_IDENTITY_GROUPS,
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
import { parseMidjourneyParameterTail } from '../lib/engine/midjourneyParameterTail.js';
import { createPromptGenerationLocks } from '../features/page1/midjourneyParameterState.js';
import { normalizeZImageVisibleTextSettings } from '../lib/engine/zImageVisibleText.js';
import '../features/page1/page1.css';

const WARDROBE_PICKER_KEYS = new Set([
  'headAccessoryColorId', 'headAccessoryAColorId', 'headAccessoryBColorId',
  'headphonesColorId', 'headphonesAColorId', 'headphonesBColorId',
  'faceCoveringColorId', 'faceCoveringAColorId', 'faceCoveringBColorId',
  'characterProfileId',
  'specialOutfitId',
  'specialOutfitAId',
  'specialOutfitBId',
  'completeLookPaletteId',
  'completeLookPaletteAId',
  'completeLookPaletteBId',
  'outfitPresetId',
  'outfitPresetAId',
  'outfitPresetBId',
  'dressId',
  'dressAId',
  'dressBId',
  'dressColorId',
  'dressAColorId',
  'dressBColorId',
  'outfitPresetPrimaryColorId',
  'outfitPresetContrastColorId',
  'outfitPresetLockedPaletteId',
  'outfitPresetAPrimaryColorId',
  'outfitPresetAContrastColorId',
  'outfitPresetALockedPaletteId',
  'outfitPresetBPrimaryColorId',
  'outfitPresetBContrastColorId',
  'outfitPresetBLockedPaletteId',
  'topBottomPaletteId',
  'topBottomPaletteAId',
  'topBottomPaletteBId',
  'topColorId',
  'topAColorId',
  'topBColorId',
  'bottomColorId',
  'bottomAColorId',
  'bottomBColorId',
  'outerwearColorId',
  'outerwearAColorId',
  'outerwearBColorId',
  'legwearColorId',
  'legwearAColorId',
  'legwearBColorId',
  'shoesColorId',
  'shoesAColorId',
  'shoesBColorId',
]);

const UNDERLAYER_PALETTE_TRIGGERS = {
  topUnderlayerColorId: 'gestureId',
  bottomUnderlayerColorId: 'bottomRiseId',
  waistbandBottomColorId: 'gestureId',
  adjustTopColorId: 'gestureId',
  underbustTopColorId: 'gestureId',
};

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

const WARDROBE_SINGLE_COLOR_PICKER_KEYS = new Set([
  ...Object.keys(UNDERLAYER_PALETTE_TRIGGERS),
  'headAccessoryColorId', 'headAccessoryAColorId', 'headAccessoryBColorId',
  'headphonesColorId', 'headphonesAColorId', 'headphonesBColorId',
  'faceCoveringColorId', 'faceCoveringAColorId', 'faceCoveringBColorId',
  'topColorId', 'topAColorId', 'topBColorId',
  'dressColorId', 'dressAColorId', 'dressBColorId',
  'bottomColorId', 'bottomAColorId', 'bottomBColorId',
  'outerwearColorId', 'outerwearAColorId', 'outerwearBColorId',
  'legwearColorId', 'legwearAColorId', 'legwearBColorId',
  'shoesColorId', 'shoesAColorId', 'shoesBColorId',
]);

const WARDROBE_PAIRED_COLOR_PICKER_KEYS = new Set([
  'topBottomPaletteId',
  'topBottomPaletteAId',
  'topBottomPaletteBId',
]);

const COLOR_FILTERS = [
  { id: 'all', label: '全部' },
  { id: 'neutral', label: '中性色' },
  { id: 'red-pink', label: '紅／粉／橘' },
  { id: 'yellow-green', label: '黃／綠' },
  { id: 'blue-purple', label: '藍／紫' },
  { id: 'metallic', label: '金屬色' },
  { id: 'multicolor', label: '多色' },
];

const WARDROBE_IMAGE_ONLY_PICKER_KEYS = new Set([
  'characterProfileId',
  'outfitPresetId',
  'outfitPresetAId',
  'outfitPresetBId',
  'dressId',
  'dressAId',
  'dressBId',
]);

const WARDROBE_OUTFIT_PICKER_KEYS = new Set(['outfitPresetId', 'outfitPresetAId', 'outfitPresetBId']);
const WARDROBE_DRESS_PICKER_KEYS = new Set(['dressId', 'dressAId', 'dressBId']);

const FIXED_SET_KEYS = ['fixedCompositionSetId', 'fixedSetPositionId', 'fixedSetBackgroundStateId', 'fixedSetCaptureModeId', 'fixedSetPerformanceStateId'];
const FIXED_SET_DEPENDENT_DISPLAY_NONE_KEYS = new Set(['fixedSetBackgroundStateId', 'fixedSetCaptureModeId', 'fixedSetPerformanceStateId']);
const FIXED_SET_LOCKED_KEYS = [
  'sceneAttributeId',
  'locationId',
  'framingId',
  'lensId',
  'opticalEffectId',
];
const FIXED_SET_STRICT_CAMERA_KEYS = ['angleId', 'orbitId'];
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

const WARDROBE_GARMENT_CONTROL_DIVIDERS = {
  topId: '上身單品',
  topAId: '上身單品',
  pantsId: '下身單品',
  pantsAId: '下身單品',
};

function filterControlsByKeys(controls, keys) {
  const keySet = new Set(keys);
  return controls.filter((control) => keySet.has(control.key));
}

function countEffectiveSelections(sectionId, locks, controls) {
  return Array.from(new Set(getSectionKeys(sectionId)))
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

function getSelectedPromptText(control, value) {
  const selectedOption = findControlOption(control, value);
  if (!selectedOption || selectedOption.zh === '全無') return '';
  return selectedOption.en || '';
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

function getSingleColorGroup(option) {
  const id = option?.id || '';
  if (['black', 'white', 'off-white', 'beige', 'dark-grey', 'light-grey', 'dark-brown', 'light-brown', 'brown'].includes(id)) return 'neutral';
  if (['red', 'bright-red', 'neon-red', 'pink', 'neon-pink', 'coral', 'orange', 'burgundy'].includes(id)) return 'red-pink';
  if (['goose-yellow', 'yellow', 'neon-yellow', 'green', 'light-green', 'dark-green', 'olive-green', 'neon-green', 'mint-green'].includes(id)) return 'yellow-green';
  if (['blue', 'light-blue', 'dark-blue', 'bright-blue', 'royal-blue', 'neon-blue', 'cyan', 'tiffany-aqua', 'turquoise-green', 'purple', 'lavender'].includes(id)) return 'blue-purple';
  if (['silver', 'mirror-chrome-silver', 'gold'].includes(id)) return 'metallic';
  if (['colorful', 'multicolor-horizontal-stripes'].includes(id)) return 'multicolor';
  return 'neutral';
}

function getSingleColorBackground(option, swatches) {
  const colors = swatches.map((swatch) => swatch.color);
  if (option?.id === 'multicolor-horizontal-stripes' && colors.length > 1) {
    return `linear-gradient(to bottom, ${colors[0]} 0 33.333%, ${colors[1]} 33.333% 66.666%, ${colors[2] || colors[0]} 66.666% 100%)`;
  }
  if (colors.length > 1) return `linear-gradient(135deg, ${colors.join(', ')})`;
  return colors[0] || 'transparent';
}

function getOptionCategory(option, control) {
  const label = option?.zh || '';
  if (control?.label?.includes('配色') || control?.label?.includes('色')) return '配色';
  if (label.includes('全無')) return '全無';
  if (control?.key === 'characterProfileId') return '角色卡';
  if (label.startsWith('套裝：')) return '套裝';
  if (label.startsWith('連身：')) return '連身';
  if (label.includes('配色') || option?.topColor || option?.bottomColor) return '配色';
  if (label.includes('特殊') || label.includes('風格') || label.includes('造型')) return '造型';
  return '選項';
}

function getReferenceImageUrl(option) {
  const referenceImage = option?.meta?.referenceImage;
  if (!referenceImage) return '';
  if (/^https?:\/\//.test(referenceImage) || referenceImage.startsWith('/')) return referenceImage;
  return `${import.meta.env.BASE_URL}${referenceImage}`;
}

function isWardrobeImagePickerOption(option, control) {
  const label = option?.zh || '';
  if (option?.zh === '全無' || option?.id === 'none' || option?.id === 'random' || option?.random) return true;
  if (WARDROBE_OUTFIT_PICKER_KEYS.has(control.key)) return label.startsWith('套裝：');
  if (WARDROBE_DRESS_PICKER_KEYS.has(control.key)) return label.startsWith('連身：');
  if (!getReferenceImageUrl(option)) return false;
  return true;
}

function WardrobePickerField({ control, value, disabled, onOpen, onChange, onCopy }) {
  const selectedOption = findControlOption(control, value);
  const selectedLabel = selectedOption?.zh || '隨機';
  const copyText = getSelectedPromptText(control, value);
  const swatches = getOptionSwatches(selectedOption);
  const isMuted = !selectedOption || selectedOption.zh === '全無';

  return (
    <label className={`field wardrobe-picker-field ${control.key.startsWith('completeLookPalette') ? 'wardrobe-complete-palette-field' : ''} ${disabled ? 'field-disabled' : ''}`}>
      <div className="field-heading-row">
        <span>{control.displayLabel || control.label}</span>
        <button
          type="button"
          className="icon-btn control-copy-icon-btn"
          disabled={disabled || !copyText}
          onClick={() => onCopy(copyText)}
          title={`Copy ${control.label} prompt`}
          aria-label={`Copy ${control.label} prompt`}
        >
          <Copy size={14} />
        </button>
      </div>
      <button
        type="button"
        aria-label={`${control.label}：${selectedLabel}`}
        className={`wardrobe-picker-trigger ${isMuted ? 'wardrobe-picker-trigger-muted' : ''}`}
        disabled={disabled}
        onClick={onOpen}
      >
        <span className="wardrobe-picker-trigger-main">{selectedLabel}</span>
        {swatches.length > 0 ? (
          <span className="wardrobe-picker-swatches" aria-hidden="true">
            {swatches.map((swatch) => (
              <span key={`${swatch.color}-${swatch.label}`} className="wardrobe-picker-swatch" style={{ background: swatch.color }} />
            ))}
          </span>
        ) : null}
        <span className="wardrobe-picker-open">選擇</span>
      </button>
      {value && onChange ? (
        <button className="wardrobe-picker-clear" type="button" disabled={disabled} onClick={() => onChange('')}>
          回到隨機
        </button>
      ) : null}
    </label>
  );
}

function WardrobePickerModal({ control, contextLabel, value, query, onQueryChange, onClose, onSelect }) {
  const [activeColorFilter, setActiveColorFilter] = useState('all');
  const selectedOption = findControlOption(control, value);
  const normalizedQuery = query.trim().toLowerCase();
  const imageOnly = WARDROBE_IMAGE_ONLY_PICKER_KEYS.has(control.key);
  const singleColorMode = WARDROBE_SINGLE_COLOR_PICKER_KEYS.has(control.key);
  const pairedColorMode = WARDROBE_PAIRED_COLOR_PICKER_KEYS.has(control.key);
  const baseOptions = imageOnly ? control.options.filter((option) => isWardrobeImagePickerOption(option, control)) : control.options;
  const noneOption = baseOptions.find((option) => option.id === 'none' || option.zh === '全無');
  const randomOption = pairedColorMode ? baseOptions.find((option) => option.random || option.id === 'random') : null;
  const visibleOptions = baseOptions.filter((option) => {
    if (option.meta?.outerwear?.retired) return false;
    if ((singleColorMode || pairedColorMode) && (option === noneOption || option === randomOption)) return false;
    if (singleColorMode && activeColorFilter !== 'all' && getSingleColorGroup(option) !== activeColorFilter) return false;
    if (!normalizedQuery) return true;
    const pairSearchText = [option.topColor?.zh, option.topColor?.en, option.bottomColor?.zh, option.bottomColor?.en].filter(Boolean).join(' ');
    return `${option.zh} ${option.en || ''} ${pairSearchText}`.toLowerCase().includes(normalizedQuery);
  });
  const hasReferenceImageOptions = visibleOptions.some((option) => getReferenceImageUrl(option));
  const categories = Array.from(new Set(baseOptions.map((option) => getOptionCategory(option, control))));
  const searchPlaceholder = singleColorMode || pairedColorMode
    ? '搜尋中文或英文顏色名稱'
    : imageOnly
      ? `搜尋${control.label}預覽圖或 prompt 關鍵字`
      : '搜尋套裝、連身、配色或 prompt 關鍵字';
  const modalClassName = [
    'wardrobe-picker-modal',
    singleColorMode ? 'wardrobe-picker-modal--colors' : '',
    pairedColorMode ? 'wardrobe-picker-modal--paired-colors' : '',
    UNDERLAYER_PALETTE_TRIGGERS[control.key] ? 'wardrobe-picker-modal--underlayer' : '',
  ].filter(Boolean).join(' ');

  return (
    <StudioDialog className={modalClassName} label={contextLabel || control.label} onClose={onClose}>
        <div className="modal-header">
          <div>
            <div className="lock-title">{contextLabel || control.label}</div>
            {!singleColorMode && !pairedColorMode ? (
              <p className="lock-subtitle">搜尋中文名稱、英文 prompt 或配色關鍵字，適合資料庫持續增加時快速定位。</p>
            ) : null}
          </div>
          <button className="secondary" type="button" onClick={onClose}>關閉</button>
        </div>

        <div className="wardrobe-picker-toolbar">
          <input
            className="text-input wardrobe-picker-search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={searchPlaceholder}
            data-initial-focus
          />
        </div>

        {singleColorMode ? (
          <div className="wardrobe-picker-color-toolbar">
            <div className="wardrobe-picker-color-filters" role="group" aria-label="依色系篩選">
              {COLOR_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  className={`wardrobe-picker-filter${activeColorFilter === filter.id ? ' wardrobe-picker-filter-active' : ''}`}
                  type="button"
                  aria-pressed={activeColorFilter === filter.id}
                  onClick={() => setActiveColorFilter(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <span className="wardrobe-picker-count">{visibleOptions.length} 色票</span>
            {noneOption ? (
              <button
                className={`wardrobe-picker-color-action${selectedOption?.id === noneOption.id ? ' wardrobe-picker-color-action-active' : ''}`}
                type="button"
                aria-pressed={selectedOption?.id === noneOption.id}
                onClick={() => onSelect(noneOption.id)}
              >
                {selectedOption?.id === noneOption.id ? <Check size={14} aria-hidden="true" /> : null}
                全無
              </button>
            ) : null}
          </div>
        ) : pairedColorMode ? (
          <div className="wardrobe-picker-pair-toolbar">
            <div className="wardrobe-picker-color-actions" role="group" aria-label="配色狀態">
              {randomOption ? (
                <button
                  className={`wardrobe-picker-color-action${selectedOption?.id === randomOption.id ? ' wardrobe-picker-color-action-active' : ''}`}
                  type="button"
                  aria-pressed={selectedOption?.id === randomOption.id}
                  onClick={() => onSelect(randomOption.id)}
                >
                  {selectedOption?.id === randomOption.id ? <Check size={14} aria-hidden="true" /> : null}
                  隨機
                </button>
              ) : null}
              {noneOption ? (
                <button
                  className={`wardrobe-picker-color-action${selectedOption?.id === noneOption.id ? ' wardrobe-picker-color-action-active' : ''}`}
                  type="button"
                  aria-pressed={selectedOption?.id === noneOption.id}
                  onClick={() => onSelect(noneOption.id)}
                >
                  {selectedOption?.id === noneOption.id ? <Check size={14} aria-hidden="true" /> : null}
                  全無
                </button>
              ) : null}
            </div>
            <span className="wardrobe-picker-count">{visibleOptions.length} 組配色</span>
          </div>
        ) : (
          <div className="wardrobe-picker-category-row">
            {categories.map((category) => (
              <span key={category} className="wardrobe-picker-category">{category}</span>
            ))}
            <span className="wardrobe-picker-count">{visibleOptions.length} options</span>
          </div>
        )}

        <div className={`wardrobe-picker-option-grid ${hasReferenceImageOptions ? 'wardrobe-picker-option-grid-image' : ''} ${singleColorMode ? 'wardrobe-picker-color-grid' : ''} ${pairedColorMode ? 'wardrobe-picker-pair-grid' : ''}`}>
          {visibleOptions.map((option) => {
            const swatches = getOptionSwatches(option);
            const isActive = selectedOption?.id === option.id;
            if (singleColorMode) {
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`wardrobe-picker-color-swatch${isActive ? ' wardrobe-picker-color-swatch-active' : ''}`}
                  aria-label={`${option.zh} (${option.en || ''})`}
                  aria-pressed={isActive}
                  title={`${option.zh} · ${option.en || ''}`}
                  disabled={option.disabled}
                  onClick={() => onSelect(option.id)}
                >
                  <span className={`wardrobe-picker-color-tile${option.id === 'multicolor-horizontal-stripes' ? ' wardrobe-picker-color-tile-striped' : ''}`} style={{ background: getSingleColorBackground(option, swatches) }} />
                  {isActive ? <Check className="wardrobe-picker-color-check" size={18} aria-hidden="true" /> : null}
                </button>
              );
            }
            if (pairedColorMode && option.topColor && option.bottomColor) {
              const [topSwatch, bottomSwatch] = swatches;
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`wardrobe-picker-pair-option${isActive ? ' wardrobe-picker-pair-option-active' : ''}`}
                  aria-label="特殊上下身配色：上身色塊在上方，下身色塊在下方"
                  aria-pressed={isActive}
                  disabled={option.disabled}
                  onClick={() => onSelect(option.id)}
                >
                  <span className="wardrobe-picker-pair-color">
                    <span className="wardrobe-picker-pair-label">上身</span>
                    <span className="wardrobe-picker-pair-swatch" style={{ background: topSwatch?.color || 'transparent' }} />
                  </span>
                  <span className="wardrobe-picker-pair-color">
                    <span className="wardrobe-picker-pair-label">下身</span>
                    <span className="wardrobe-picker-pair-swatch" style={{ background: bottomSwatch?.color || 'transparent' }} />
                  </span>
                  {isActive ? <Check className="wardrobe-picker-pair-check" size={16} aria-hidden="true" /> : null}
                </button>
              );
            }
            const isColorOption = swatches.length > 0;
            const isNoneOption = option.zh === '全無' || option.id === 'none';
            const isRandomOption = Boolean(option.random) || option.id === 'random';
            const referenceImageUrl = getReferenceImageUrl(option);
            const hasReferenceImage = Boolean(referenceImageUrl);
            const useColorCardStyle = isColorOption || isNoneOption || isRandomOption;
            return (
              <button
                key={option.id}
                type="button"
                className={`wardrobe-picker-option ${useColorCardStyle ? 'wardrobe-picker-option-color' : ''} ${hasReferenceImage ? 'wardrobe-picker-option-image' : ''} ${isNoneOption ? 'wardrobe-picker-option-none' : ''} ${isActive ? 'wardrobe-picker-option-active' : ''}`}
                disabled={option.disabled}
                onClick={() => onSelect(option.id)}
              >
                {hasReferenceImage ? (
                  <span className="wardrobe-picker-option-image-frame" aria-hidden="true">
                    <img src={referenceImageUrl} alt="" loading="lazy" decoding="async" />
                  </span>
                ) : null}
                <span className="wardrobe-picker-option-topline">
                  <strong>{useColorCardStyle ? (option.en || option.zh) : option.zh}</strong>
                  {!useColorCardStyle ? <span>{getOptionCategory(option, control)}</span> : null}
                </span>
                {swatches.length > 0 ? (
                  <span className="wardrobe-picker-swatches wardrobe-picker-option-swatches" aria-hidden="true">
                    {swatches.map((swatch) => (
                      <span key={`${option.id}-${swatch.color}-${swatch.label}`} className="wardrobe-picker-swatch" style={{ background: swatch.color }} />
                    ))}
                  </span>
                ) : null}
                {option.en && !useColorCardStyle && !hasReferenceImage ? <span className="wardrobe-picker-option-copy">{option.en}</span> : null}
              </button>
            );
          })}
        </div>
    </StudioDialog>
  );
}

function WardrobeLayerPanel({ insights }) {
  const rows = [
    { label: '主體', values: insights.main },
    { label: '配色', values: insights.palette },
    { label: '外層鞋襪', values: insights.layers },
    { label: '配件', values: insights.accessories },
  ];

  return (
    <div className="wardrobe-layer-panel">
      <div className="wardrobe-layer-grid">
        {rows.map((row) => (
          <div key={row.label} className="wardrobe-layer-row">
            <span>{row.label}</span>
            <strong>{row.values.length > 0 ? row.values.join(' / ') : '未設定'}</strong>
          </div>
        ))}
      </div>
      {insights.notes.length > 0 ? (
        <div className="wardrobe-layer-notes">
          {insights.notes.map((note) => (
            <span key={note}>{note}</span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function Page1Workspace({ workspace, actions, importDialog, openScene = false, previewArchitecture }) {
  const editor = useRef(null);
  const output = useRef(null);
  const quick = useRef(null);
  const handoff = useRef(null);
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
    isOutfitPresetActive,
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
  const wardrobePickerTriggerRef = useRef(null);
  const [bottomScopes, setBottomScopes] = useState({});
  const [activeWardrobePickerKey, setActiveWardrobePickerKey] = useState('');
  const [wardrobePickerQuery, setWardrobePickerQuery] = useState('');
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
  const activeSectionConfig = WORKSPACE_SECTIONS.find((section) => section.id === activeSection) || WORKSPACE_SECTIONS[0];
  const sectionSubpanels = SECTION_SUBPANELS[activeSection] || [];
  const activeSubpanelId = activeSubpanels[activeSection] || sectionSubpanels[0]?.id || '';
  const activeSubpanel = sectionSubpanels.find((panel) => panel.id === activeSubpanelId) || sectionSubpanels[0] || null;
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
  const resolvedActiveSubpanelBase = resolvePage1ActiveSubpanel(activeSection, activeSubpanel, { subjectCount: locks.subjectCount });
  const resolvedActiveSubpanel = supineSurfaceOnly
    && activeSection === 'scene'
    && resolvedActiveSubpanelBase?.id === 'visible-text'
    ? sectionSubpanels.find((panel) => panel.id === 'light') || resolvedActiveSubpanelBase
    : resolvedActiveSubpanelBase;
  const activeSubpanelKeys = resolvedActiveSubpanel?.keys || getSectionKeys(activeSection);
  const isSingleOutfitPresetActive = Boolean(wardrobeLocks.outfitPresetId) && !isNoneSelected('outfitPresetId', wardrobeLocks.outfitPresetId, wardrobeLockControls);
  const isSingleDressActive = locks.subjectCount === '1'
    && Boolean(wardrobeLocks.dressId)
    && !isNoneSelected('dressId', wardrobeLocks.dressId, wardrobeLockControls);
  const isOutfitPresetAActive = Boolean(locks.outfitPresetAId) && !isNoneSelected('outfitPresetAId', locks.outfitPresetAId, wardrobeLockControls);
  const isOutfitPresetBActive = Boolean(locks.outfitPresetBId) && !isNoneSelected('outfitPresetBId', locks.outfitPresetBId, wardrobeLockControls);
  const isDuoMode = locks.subjectCount === '2';
  const activeDuoSpecialOutfitRoles = isDuoMode
    ? ['A', 'B'].filter((role) => {
      const key = `specialOutfit${role}Id`;
      return Boolean(locks[key]) && !isNoneSelected(key, locks[key], wardrobeLockControls);
    })
    : [];
  const isSpecialOutfitActive = locks.subjectCount === '2'
    ? (
        (Boolean(locks.specialOutfitAId) && !isNoneSelected('specialOutfitAId', locks.specialOutfitAId, wardrobeLockControls)) ||
        (Boolean(locks.specialOutfitBId) && !isNoneSelected('specialOutfitBId', locks.specialOutfitBId, wardrobeLockControls))
      )
    : Boolean(wardrobeLocks.specialOutfitId) && !isNoneSelected('specialOutfitId', wardrobeLocks.specialOutfitId, wardrobeLockControls);
  const specialOutfitScopeLabel = !isDuoMode
    ? ''
    : activeDuoSpecialOutfitRoles.length === 2
      ? '兩位人物'
      : activeDuoSpecialOutfitRoles[0] === 'A'
        ? '人物 1'
        : '人物 2';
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
  const wardrobeLayerInsights = useMemo(
    () => buildWardrobeLayerInsights(wardrobeLocks, wardrobeLockControls, isSpecialOutfitActive, isAnyOutfitPresetActive),
    [wardrobeLocks, wardrobeLockControls, isSpecialOutfitActive, isAnyOutfitPresetActive],
  );
  const underlayerTrigger = UNDERLAYER_PALETTE_TRIGGERS[activeWardrobePickerKey];
  const waistbandLift = waistbandLiftField(locks, lockControls, activeSpecifiedAction);
  const adjustedTop = adjustTopField(locks, lockControls, activeSpecifiedAction);
  const underbustTop = underbustTopField(summaryLocks, lockControls, activeSpecifiedAction);
  const gestureTop = underbustTop?.useWardrobe ? null : underbustTop || adjustedTop;
  const gestureColorField = [gestureTop, waistbandLift].find(field => field?.colorKey === activeWardrobePickerKey);
  const liftNotice = underbustTop?.pauseReason || (underbustTop?.stylingPaused
    ? '上拉時暫停套用 C 區的上身穿法，原設定會保留。' : '');
  const raisedHemPickerField = activeWardrobePickerKey === 'raisedHemColor'
    ? underlayerField(locks, lockControls, 'gestureId') : null;
  const activeWardrobePickerControl = gestureColorField ? underlayerColorControl(gestureColorField)
    : raisedHemPickerField ? raisedHemColorControl(raisedHemPickerField) : underlayerTrigger
    ? underlayerColorControl(underlayerField(locks, lockControls, underlayerTrigger)
      || (underlayerTrigger === 'bottomRiseId' && isSkirtLiftGesture(locks.gestureId) ? underlayerField(locks, lockControls, 'gestureId') : null))
    : [...characterLockControls, ...wardrobeLockControls].find(control => control.key === activeWardrobePickerKey);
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
    updateLocks((prev) => {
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
          if (!fixedSetPositionMatchesSet(selectedPosition, nextFixedSetOption)) {
            next.fixedSetPositionId = 'none';
          }
          const selectedBackgroundState = lockControls.find((item) => item.key === 'fixedSetBackgroundStateId')?.options?.find((option) => option.id === prev.fixedSetBackgroundStateId);
          if (!fixedSetBackgroundStateMatchesSet(selectedBackgroundState, nextFixedSetOption)) {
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
        if (!fixedSetPositionMatchesSet(selectedPosition, getFixedCompositionSetOption(prev.fixedCompositionSetId))) {
          next.fixedSetPositionId = 'none';
        }
      }
      if (control.key === 'fixedSetBackgroundStateId') {
        const selectedBackgroundState = lockControls.find((item) => item.key === 'fixedSetBackgroundStateId')?.options?.find((option) => option.id === value);
        if (!fixedSetBackgroundStateMatchesSet(selectedBackgroundState, getFixedCompositionSetOption(prev.fixedCompositionSetId))) {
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
    });
  };

  const handleRandomizeActiveSection = () => {
    updateLocks((prev) => {
      if (activeSection !== 'wardrobe') {
        const editable=activeSubpanelKeys.filter(key=>!fixedScenePosition||!FIXED_SCENE_MANAGED_POSE_KEYS.includes(key));
        return syncClassic(prev,randomizeLockKeys(prev,editable,createEmptyLocks(),lockControls),editable,lockControls);
      }
      const panel = resolvedActiveSubpanel?.id;
      const keys = locks.subjectCount === '1' && ['overall', 'garments', 'layers', 'accessories'].includes(panel)
        ? getWardrobePanelKeys(panel, '') : activeSubpanelKeys;
      const next = randomizePage1WardrobePanelLocks(prev, panel, keys.filter(key => !pausesWardrobeControl(key)), createEmptyLocks(), lockControls);
      for (const key of pausedWardrobeKeys) {
        if (Object.hasOwn(prev, key)) next[key] = prev[key];
        else delete next[key];
      }
      return next;
    });
  };

  const clearImportedWorldSceneArchitecture = () => {
    updateLocks((prev) => ({
      ...prev,
      importedWorldSceneMode: 'none',
      importedWorldSceneLabel: '',
      importedWorldSceneArchitectureText: '',
    }));
  };

  const activeSectionActionLabels = getPage1SectionActionLabels(resolvedActiveSubpanel, lockControls);

  const renderSectionRandomButton = ({ disabled = false } = {}) => (
    <button
      className="secondary page1-section-random-btn"
      type="button"
      disabled={disabled}
      title="只隨機化可隨機欄位；必要欄位與接管型欄位會保留預設狀態。"
      onClick={handleRandomizeActiveSection}
    >
      {activeSectionActionLabels.random}
    </button>
  );

  const renderSectionActionButtons = ({ disabled = false } = {}) => (
    <div className="page1-section-header-actions">
      {renderSectionRandomButton({ disabled })}
    </div>
  );

  const closeWardrobePicker = () => {
    setActiveWardrobePickerKey('');
    requestAnimationFrame(() => wardrobePickerTriggerRef.current?.isConnected && wardrobePickerTriggerRef.current.focus({ preventScroll: true }));
  };
  const openWardrobePicker = (control, pickerKey = control.key) => {
    wardrobePickerTriggerRef.current = document.activeElement;
    setActiveWardrobePickerKey(pickerKey);
    setWardrobePickerQuery('');
  };

  function prepareDuoControl(control) {
    const prepared = prepareBottomRiseControl(prepareUnderbustTopControl(prepareOuterwearClosureControl(prepareAccessoryControl(control, locks), locks, lockControls), locks, lockControls), locks, lockControls);
    return { ...prepared, displayLabel: prepared.label.replace(/^人物\s*[12]\s*/, ''), disabled: isControlDisabled(prepared) || Boolean(prepared.closureDisabled) };
  }

  const prepareControlField = (rawControl, inDuoGroup = false) => {
    if (coverGestureActive && pausesWardrobeControl(rawControl.key)) {
      const none = { id: 'none', zh: '全無', en: '' };
      return { control: { ...rawControl, options: [none], suppressDefaultRandomOption: true },
        value: none.id, disabled: true, dividerLabel: '' };
    }
    if (captureActive && (CAPTURE_OWNED_KEYS.includes(rawControl.key) || ['gazeId', 'gestureId', 'propId'].includes(rawControl.key))) return { control: { ...rawControl, options: [{ id: 'capture-owned', zh: '由觀察式抓拍決定', en: '' }], suppressDefaultRandomOption: true }, value: 'capture-owned', disabled: true, dividerLabel: '' };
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
    const baseControl = activeSection === 'wardrobe' && resolvedActiveSubpanel?.id === 'layers'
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
    const dividerLabel = !inDuoGroup && activeSection === 'wardrobe' && activeSubpanel?.id === 'garments'
      ? WARDROBE_GARMENT_CONTROL_DIVIDERS[control.key]
      : '';
    return { control, value, disabled, dividerLabel };
  };

  const portraits = new Map(getCharacterCardOptions(lockControls).map(card => [card.id, card.primaryReferenceImage]));
  const renderControlGrid = (controls, inDuoGroup = false) => (
    <div className="lock-grid detail-lock-grid">
      {controls.map((rawControl) => {
        const { control, value, disabled, dividerLabel } = prepareControlField(rawControl, inDuoGroup);
        const portrait = control.key === 'characterProfileId';
        const atlas = portrait || control.key === 'specialSubjectId' || atlasKind(control.key);
        const visualControl = portrait ? { ...control, options: control.options.map(o => ({...o, image: portraits.get(o.id)})) } : control;
        const input = atlas ? (
          <AtlasField field={{control:visualControl,value,disabled}} onChange={applyControlValue}
            onCopy={(text) => handleCopyText(`${control.label} copied`, text)} />
        ) : control.key === 'specifiedActionId' ? (
          <SpecifiedActionPicker
            control={control}
            value={selectedSpecifiedAction?.id || value}
            disabled={disabled}
            disabledReason={specifiedActionDisabledReason}
            onChange={(value) => applyControlValue(control, value)}
            onCopy={(text) => handleCopyText(`${control.label} copied`, text)}
          />
        ) : WARDROBE_PICKER_KEYS.has(control.key) ? (
          <WardrobePickerField
            control={control}
            value={value}
            disabled={disabled}
            onOpen={() => openWardrobePicker(control)}
            onChange={(value) => applyControlValue(control, value)}
            onCopy={(text) => handleCopyText(`${control.label} copied`, text)}
          />
        ) : activeSection === 'scene' && control.key === 'locationId' ? (
          <SceneLocationField
            wallColor={resolveWallColor(locks)}
            control={control}
            value={value}
            disabled={disabled}
            onChange={(value) => applyControlValue(control, value)}
            onCopy={(text) => handleCopyText(`${control.label} copied`, text)}
          />
        ) : (
          <SelectControlField
            control={control}
            value={value}
            disabled={disabled}
            onChange={(value) => applyControlValue(control, value)}
            onCopy={(text) => handleCopyText(`${control.label} copied`, text)}
          />
        );

        if(activeSection==='wardrobe' && /(?:Color|Styling|Pattern|Fit|Rise|Opening|Placement)[AB]?Id$/.test(control.key)
          && !control.key.startsWith('bottomRise')){
          const chosen=control.options.find(x=>x.id===value);
          return <details key={control.key}>
            <summary>{control.label}<small>{chosen?.zh||'隨機'}</small></summary>
            {control.helpText&&<small>{control.helpText}</small>}
            <div className="v5-swatch-list">
              {!control.required&&!control.suppressDefaultRandomOption&&!control.options.some(x=>x.zh==='隨機')&&
                <button disabled={disabled} onClick={()=>applyControlValue(control,'')}>隨機</button>}
              {control.options.map(x=>{
                const colors=getOptionSwatches(x);
                return <button key={x.id} disabled={disabled||x.disabled} aria-pressed={value===x.id} onClick={()=>applyControlValue(control,x.id)}>
                  {colors.length>0&&<i style={{background:getSingleColorBackground(x,colors)}}/>}{x.zh}
                </button>;
              })}
              <button disabled={!chosen?.en} onClick={()=>handleCopyText(control.label,chosen.en)}>複製</button>
            </div>
          </details>;
        }
        const none = !atlas && ['character','pose','wardrobe'].includes(activeSection) &&
          !['subjectCount','specifiedActionId'].includes(control.key) && !control.required && control.options.find(o => o.zh === '全無');
        const legacyPart = activeSection === 'pose' && ['gestureId','propId','headPostureId','expressionId','gazeId'].includes(control.key);
        const originalField = none ? (
          <div className="va-clearable">
            {input}
            <button type="button" className="secondary" aria-label={control.label + '全無'}
              disabled={disabled || none.disabled || value === none.id}
              onClick={() => applyControlValue(control, none.id)}>全無</button>
          </div>
        ) : input;
        const field = legacyPart ? <details className="v5-classic">
          <summary>{control.label} · 經典選項</summary>{originalField}
        </details> : originalField;
        if (control.key === 'propId' && activeSection === 'pose' && indoorSeat?.extraSeat) {
          const { extraSeat } = indoorSeat;
          return <div key={control.key}>
            {field}
            <SelectControlField
              control={{
                key: 'indoorSeatId', label: '坐具', suppressDefaultRandomOption: true,
                options: [{ id: '', zh: '未指定' }, { id: extraSeat.id, zh: extraSeat.label, en: extraSeat.phrase }],
                helpText: indoorSeat.mode === 'paused' ? '目前鏡位暫停了坐姿。可先選坐具，調整鏡位後會套用。' : '',
              }}
              value={indoorSeat.mode === 'portable' || indoorSeat.mode === 'paused' ? indoorSeatLockId(indoorSeat) : ''}
              onChange={id => updateLocks({ indoorSeatId: id })}
              onCopy={text => handleCopyText('坐具 copied', text)}
            />
          </div>;
        }
        const skirtGestureField = !selectedPoseActionLocksOrbit && isSkirtLiftGesture(locks.gestureId) && underlayerField(locks, lockControls, 'gestureId');
        const gestureGarment = control.key === 'gestureId' ? underbustTop || adjustedTop || waistbandLift : null;
        const inner = !disabled && !(control.key === 'bottomRiseId' && skirtGestureField)
          && (gestureGarment || underlayerField(locks, lockControls, control.key));
        if (inner) {
          const isUpper = inner.itemKey === 'topUnderlayerId';
          const label = UNDERLAYER_LABELS[inner.itemKey];
          const palette = underlayerColorControl(inner);
          const hemPalette = isUpper ? raisedHemColorControl(inner) : null;
          const pair = (
            <div className="manual-underlayer-pair">
              <SelectControlField
                control={{ key: inner.itemKey, label, suppressDefaultRandomOption: true,
                  options: gestureGarment ? inner.items : [{ id: 'none', zh: '無', en: '' }, ...inner.items] }}
                value={inner.item?.id || 'none'}
                onChange={id => updateLocks({ [inner.itemKey]: id })}
                onCopy={text => handleCopyText(label, text)}
              />
              {palette && (
                <WardrobePickerField
                  control={palette}
                  disabled={inner.useWardrobe}
                  value={inner.useWardrobe ? 'none' : inner.color?.id || 'none'}
                  onOpen={() => openWardrobePicker(palette)}
                  onCopy={text => handleCopyText(palette.label, text)}
                />
              )}
            </div>
          );
          if (hemPalette) {
            return (
              <div key={control.key} className="manual-underlayer-fields">
                <div className="manual-underlayer-pair">
                  {field}
                  <WardrobePickerField
                    control={hemPalette}
                    value={inner.hemColor?.id || 'none'}
                    onOpen={() => openWardrobePicker(hemPalette, 'raisedHemColor')}
                    onCopy={text => handleCopyText(hemPalette.label, text)}
                  />
                </div>
                {pair}
              </div>
            );
          }
          return control.key === 'gestureId'
            ? <div key={control.key} className="manual-underlayer-fields">{field}{pair}</div>
            : <Fragment key={control.key}>{field}{pair}</Fragment>;
        }
        if (dividerLabel) {
          return (
            <Fragment key={control.key}>
              <div className="control-grid-divider">
                <span>{dividerLabel}</span>
              </div>
              {field}
            </Fragment>
          );
        }

        return <Fragment key={control.key}>{field}</Fragment>;
      })}
    </div>
  );

  const renderSceneActions = (scope, disabled = false) => {
    const keys = getSceneEditorActionKeys(scope, Boolean(fixedScenePosition));
    const panel = SECTION_SUBPANELS.scene.find(item => item.id === scope);
    const labels = getPage1SectionActionLabels(panel, lockControls);
    return <div className="page1-section-header-actions">
      <button type="button" className="secondary page1-section-random-btn" disabled={disabled}
        title="只隨機化這組欄位；必要欄位與接管型欄位會保留預設狀態。"
        onClick={() => updateLocks(prev => randomizeLockKeys(prev, keys, createEmptyLocks(), lockControls))}>{labels.random}</button>
      {scope === 'fixed' && <button type="button" className="secondary subtle-action page1-section-random-btn" disabled={disabled}
        title="清空這組可清除欄位；必要欄位會保留預設值。"
        onClick={() => updateLocks(prev => setLockKeysToNone(prev, keys, lockControls))}>{labels.none}</button>}
    </div>;
  };

  const renderSceneControls = () => {
    const source = getSceneEditorSource(locks, lockControls, supineSurfaceOnly);
    const panelId = ['space', 'fixed', 'imported'].includes(activeSubpanels.scene) ? activeSubpanels.scene : 'space';
    return <SceneEnvironmentControls
      indoorSeat={indoorSeat}
      onSeatChange={id => updateLocks({ indoorSeatId: id })}
      indoorKneel={indoorKneel}
      onKneelChange={id => updateLocks({ indoorKneelId: id })}
      indoorLean={indoorLean}
      onLeanChange={id => updateLocks({ indoorLeanId: id })}
      lyingSurfaceNote={lyingSurfaceNote}
      panelId={panelId}
      previewArchitecture={previewArchitecture}
      onPanelChange={id => setActiveSubpanels(prev => ({ ...prev, scene: id }))}
      sourceLabel={source.label}
      sourceName={source.name}
      isDuoMode={isDuoMode}
      supineSurfaceOnly={supineSurfaceOnly}
      fixedActive={fixedCompositionSetActive}
      onReleaseFixed={() => applyControlValue(fixedCompositionSetControl, 'none')}
      fixedDetails={getFixedSceneDetailKeys(selectedFixedCompositionSetOption, lockControls, Boolean(fixedScenePosition))}
      cameraStatus={getFixedSceneCameraStatus(selectedFixedCompositionSetOption)}
      poseStatus={fixedScenePosition ? '姿勢、拍攝型態與演出狀態由人物位置管理。' : ''}
      renderFields={keys => renderControlGrid(filterControlsByKeys(coreLockControls, keys).map(control => ({
        ...control, displayLabel: ({lightingId:'環境光', lightDirectionId:'人物光線'})[control.key]
          || SCENE_EDITOR_FIELD_LABELS[control.key] || control.label,
      })))}
      renderActions={renderSceneActions}
      wallColorVisible={source.id === 'space' && isOutdoorWall(locks.locationId)}
      wallColorLabel={isVintageTileWall(locks.locationId) ? '牆面主色系' : '牆面顏色'}
      wallColorId={locks.wallColorId || ''}
      onWallColorChange={wallColorId => updateLocks({ wallColorId })}
      lawsonPositionVisible={source.id === 'space' && !isDuoMode && !fixedCompositionSetActive && ['室內：日本 Lawson 便利商店內', '戶外：日本 Lawson 便利商店門口'].includes(source.name)}
      lawsonPositionMode={locks.lawsonPositionMode}
      onLawsonPositionModeChange={mode => updateLocks(prev => ({ ...prev, lawsonPositionMode: mode }))}
      onShowLightingReference={() => setIsLightingReferenceOpen(true)}
      onShowPhotography={() => {
        setActiveSection('photography');
        setActiveSubpanels(prev => ({ ...prev, photography: 'composition' }));
      }}
      importedActive={importedWorldSceneActive}
      importedEffective={source.id === 'imported'}
      importedLabel={locks.importedWorldSceneLabel}
      onApplyImported={onApplyPage3WorldSceneArchitecture}
      onClearImported={clearImportedWorldSceneArchitecture}
      visibleTextEnabled={locks.zImageVisibleTextEnabled}
      renderVisibleText={() => <ZImageVisibleTextControls settings={locks} onChange={updateLocks} />}
    />;
  };

  const renderPhotographyControls = () => {
    const fields = filterControlsByKeys(coreLockControls, PHOTOGRAPHY_EDITOR_GROUPS.flatMap(group => group.keys))
      .map(control => prepareControlField(control));
    const previewSelection = previewPrompt?.selection;
    const previewLying = isLyingAction(getSpecifiedAction(previewSelection, { cameraControls: lockControls }));
    const model = buildPhotographyEditorModel(fields, {
      fixedSet: selectedFixedCompositionSetOption,
      handLocksOrbit: selectedPoseActionLocksOrbit,
      lyingActionActive: isLyingAction(activeSpecifiedAction),
      subjectFraming: {
        locks,
        managed: captureActive || fixedCompositionSetActive || isDedicatedSubjectMode,
        previewSelection: previewLying ? { ...previewSelection, angleId: '' } : previewSelection,
      },
    });
    return <PhotographyControls
      model={model}
      onChange={applyControlValue}
      onCopy={(control, text) => handleCopyText(`${control.label} copied`, text)}
      onAction={(groupId, action) => {
        const keys = (model.groups.find(group => group.id === groupId)?.actionKeys || []).filter(key => !captureActive || !CAPTURE_OWNED_KEYS.includes(key));
        if (!keys.length) return;
        updateLocks(prev => action === 'reset'
          ? { ...prev, ...Object.fromEntries(keys.map(key => [key, clearedLocks[key]])) }
          : action === 'none'
          ? setLockKeysToNone(prev, groupId === 'composition'
            ? [...keys, ...SUBJECT_FRAMING_CONTROLS.map(control => control.key)] : keys, lockControls)
          : randomizeLockKeys(prev, keys, clearedLocks, lockControls));
      }}
      onShowScene={() => {
        setActiveSection('scene');
        setActiveSubpanels(prev => ({ ...prev, scene: 'fixed' }));
      }}
    />;
  };

  const renderBottom = (primary, role, prefix) => {
    if (primary.length !== 2) return renderControlGrid(primary, true);
    const {scope,field,patch} = bottomPicker(primary.map(c => prepareControlField(c,true)),role,bottomScopes[role]);
    const change = (target,id) => {
      const values = patch(target,id);
      if (!values) return;
      setBottomScopes(previous => ({...previous,[role]:target}));
      updateLocks(previous => syncClassic(previous,{...previous,...values},Object.keys(values),lockControls));
    };
    return <div className="lock-grid detail-lock-grid">
      <div className="va-bottom-tabs" role="group" aria-label={prefix+'下身分類'}>
        {Object.entries({all:'不限',pants:'褲裝',skirt:'裙裝'}).map(([key,label]) =>
          <button key={key} type="button" aria-pressed={scope === key} disabled={field.disabled}
            onClick={() => { if (scope !== key) change(key); }}>{label}</button>)}
      </div>
      <AtlasField field={field} onChange={(_,id) => change(scope,id)}
        onCopy={text => handleCopyText(field.control.label+' copied',text)} />
    </div>;
  };

  const renderWardrobeGroup = (group, prepared, role = '') => {
    const prefix = role ? `人物${role === 'A' ? 1 : 2}・` : '';
    const owner = getCompleteLookOwner(wardrobeLocks, lockControls, role);
    const fields = visibleWardrobeKeys(group, wardrobeLocks, lockControls, owner)
      .map(key => prepared.find(control => control.key === key)).filter(Boolean);
    const allDisabled = fields.length === 0 || fields.every(control => control.disabled || isControlDisabled(control));
    const active = resolvedActiveSubpanel.id === 'overall' && group.id === owner;
    const selected = ['jewelry', 'face'].includes(group.id) ? '' : getControlOptionLabel(lockControls, group.keys[0], wardrobeLocks[group.keys[0]]);
    if (group.id === 'palette') {
      const control = fields[0];
      const pairs = control?.options.filter(option => option.topColor && option.bottomColor) || [];
      const chosen = pairs.find(option => option.id === wardrobeLocks[control?.key]);
      const paletteName = wardrobeLocks[control?.key] === 'random' ? '隨機' : chosen?.zh || '未套用';
      const previews = chosen && !pairs.slice(0, 8).includes(chosen) ? [...pairs.slice(0, 7), chosen] : pairs.slice(0, 8);
      return <section key={group.id} className="wardrobe-editor-card wardrobe-editor-card--palette" aria-label={`${prefix}${group.label}`}>
        <details className="garment-disclosure">
          <summary><strong>{group.label}</strong><span>{coverGestureActive ? '全無' : allDisabled ? '暫不適用' : paletteName}</span></summary>
          {control ? <>
            <div className="wardrobe-palette-preview-row">
              {previews.map(option => {
                const colors = getOptionSwatches(option);
                return <button key={option.id} type="button" className="wardrobe-palette-preview" aria-label={`${prefix}${option.zh}`} title={option.zh}
                  aria-pressed={chosen?.id === option.id} disabled={allDisabled || option.disabled} onClick={() => applyControlValue(control, option.id)}>
                  {colors.slice(0, 2).map((color, index) => <span key={index} style={{ backgroundColor: color.color }} />)}
                  {chosen?.id === option.id ? <Check size={14} aria-hidden="true" /> : null}
                </button>;
              })}
            </div>
            <div className="wardrobe-palette-actions">
              <button type="button" className="secondary" disabled={allDisabled || (!chosen && wardrobeLocks[control.key] !== 'random')} onClick={() => applyControlValue(control, control.options.find(option => option.zh === '全無')?.id || 'none')}>解除配色</button>
              <button type="button" className="secondary" aria-label={`${prefix}選擇特殊上下身配色`} disabled={allDisabled} onClick={() => openWardrobePicker(control)}>選擇配色</button>
            </div>
          </> : <p className="wardrobe-card-note">目前由完整造型管理。</p>}
        </details>
      </section>;
    }
    const fixedPresetPalette = group.id === 'preset' && lockControls.find(control => control.key === `outfitPreset${role}Id`)
      ?.options.find(option => option.id === wardrobeLocks[`outfitPreset${role}Id`])?.meta?.colorMode === 'fixed';
    const legacyDressPalette = !role && group.id === 'dress' ? getLegacyDressPalette(wardrobeLocks, lockControls) : null;
    const paletteKey = `topBottomPalette${role}Id`;
    const gestureOwnsTop = !role && group.id === 'top' && gestureTop;
    const gestureOwnsBottom = !role && group.id === 'bottom' && waistbandLift;
    const separate = group.id === 'top' || group.id === 'bottom';
    const managed = allDisabled || coverGestureActive || gestureOwnsTop || gestureOwnsBottom;
    const paired = separate && !managed && wardrobeLocks[paletteKey] &&
      !isNoneSelected(paletteKey, wardrobeLocks[paletteKey], wardrobeLockControls);
    const detail = separate && garmentDetails(group, fields, wardrobeLocks, role, paired, managed);
    const title = detail ? detail.name : selected;
    return <section key={group.id} className={`wardrobe-editor-card wardrobe-editor-card--${group.id}${active ? ' wardrobe-editor-card-active' : ''}`} aria-label={`${prefix}${group.label}`}>
      <h4>{group.label}{title ? <span> · {title}</span> : null}</h4>
      {group.id === 'jewelry' && fields.some(c=>c.key==='earrings'+role+'Id') &&
        <JewelryEditor preview={previewPrompt?.selection} locks={wardrobeLocks} controls={lockControls} role={role} updateLocks={updateLocks} disabled={allDisabled}/>}
      {!fields.length ? <p className="wardrobe-card-note">目前由完整造型管理，請先解除完整造型再調整。</p>
        : detail ? <>
          {group.id === 'bottom' ? renderBottom(detail.primary,role,prefix) : renderControlGrid(detail.primary, true)}
          {detail.mode === 'open' && renderControlGrid(detail.secondary, true)}
          {detail.mode === 'optional' && <details className="garment-disclosure">
            <summary><strong>細節設定</strong><span>{detail.summary}</span></summary>
            {renderControlGrid(detail.secondary, true)}
          </details>}
        </> : group.id !== 'jewelry' && renderControlGrid(fields, true)}
      {legacyDressPalette ? <div className="legacy-dress-palette">
        <p className="wardrobe-card-note" role="status">保留的連身配色：{legacyDressPalette.zh}。上半部：{legacyDressPalette.topColor.zh}；下擺：{legacyDressPalette.bottomColor.zh}。</p>
        <p className="wardrobe-card-note">此配色優先於連身配色；改款式或連身配色時會解除。</p>
        <div className="wardrobe-palette-actions">
          <button type="button" className="secondary" disabled={allDisabled}
            onClick={() => applyControlValue(lockControls.find(control => control.key === 'topBottomPaletteId'), 'none')}>解除連身舊配色</button>
        </div>
      </div> : null}
      {paired && detail.mode !== 'hidden' ? <p className="wardrobe-card-note">配色由「特殊上下身配色」控制。</p> : null}
      {!role && group.id === 'top' && liftNotice ? <p className="wardrobe-card-note" role="status">{liftNotice}</p> : null}
      {fields.length > 0 && allDisabled && !coverGestureActive ? <p className="wardrobe-card-note">{gestureOwnsTop
        ? '此手勢使用 B 區的上身與配色，取消手勢後恢復上身設定。'
        : gestureOwnsBottom ? '此手勢使用 B 區的褲子與配色，取消手勢後恢復下身設定。'
          : '目前設定下暫不適用，原設定保留。'}</p> : null}
      {!coverGestureActive && group.id === 'special' && !fields.some(control => control.key === `completeLookPalette${role}Id`) ? <p className="wardrobe-card-note">選擇特殊穿搭後，可在此調整對應色系。</p> : null}
      {!coverGestureActive && group.id === 'preset' && !fields.some(control => control.key === `outfitPreset${role}PrimaryColorId`) ? <p className="wardrobe-card-note" role="status">{fixedPresetPalette ? '此套裝保留原有配色；改選可配色套裝後可調整主色與色系。' : '配色欄位依所選套裝顯示。'}</p> : null}
    </section>;
  };

  const renderSingleWardrobeEditor = () => {
    const panel = resolvedActiveSubpanel.id;
    const prepared = wardrobeLockControls.map(prepareDuoControl);
    const groups = getWardrobeEditorGroups(panel, '', getCompleteLookOwner(wardrobeLocks, lockControls));
    return <div className={`wardrobe-single-grid wardrobe-single-grid--${panel}`}>
      {groups.map(group => renderWardrobeGroup(group, prepared))}
    </div>;
  };

  const [duoView,setDuoView]=useState('A');
  const renderDuoEditor = (controls) => {
    const panelId = resolvedActiveSubpanel.id;
    const prepared = controls.map(prepareDuoControl);
    const integratedWardrobe = activeSection === 'wardrobe' && ['overall', 'garments', 'layers', 'accessories'].includes(panelId);
    const groups = getDuoEditorGroups(panelId, 'A').filter((group, index) => integratedWardrobe || DUO_ROLES.some(role =>
      getDuoEditorGroups(panelId, role.id)[index].keys.some(key => prepared.some(control => control.key === key))));
    const focusRole = role => {
      setDuoView(role);
      const heading = document.getElementById(`duo-${activeSection}-${role}`);
      heading?.focus({ preventScroll: true });
      heading?.closest('.duo-person')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    return (
      <>
        <nav className="v5-filters" aria-label="人物選擇">
          {DUO_ROLES.map(role=><button key={role.id} aria-pressed={duoView===role.id} onClick={()=>focusRole(role.id)}>{role.label}</button>)}
          <button aria-pressed={duoView==='both'} onClick={()=>setDuoView('both')}>雙人對照</button>
        </nav>
        <div className="duo-editor-grid" style={{ '--duo-rows': Math.max(1, groups.length) + 1 }}>
          {DUO_ROLES.filter(role=>duoView==='both'||duoView===role.id).map(role => {
            const allGroups = getDuoEditorGroups(panelId, role.id, getCompleteLookOwner(locks, lockControls, role.id));
            const roleKeys = getDuoRoleActionKeys(panelId, role.id, prepared);
            const randomizeRole = () => updateLocks(previous =>
              randomizeLockKeys(previous, roleKeys, createEmptyLocks(), lockControls));
            const complete = ['specialOutfit', 'outfitPreset', 'dress'].map(prefix => getControlOptionLabel(lockControls, `${prefix}${role.id}Id`, locks[`${prefix}${role.id}Id`])).find(Boolean);
            return (
              <section key={role.id} className="duo-person" data-role={role.id} aria-labelledby={`duo-${activeSection}-${role.id}`}>
                <header className="duo-person-header">
                  <div className="duo-person-heading"><h3 id={`duo-${activeSection}-${role.id}`} tabIndex={-1}><span className="duo-person-number">{role.number}</span>{role.label}</h3><button type="button" className="secondary duo-mobile-switch" onClick={() => focusRole(role.id === 'A' ? 'B' : 'A')}>切換至人物{role.id === 'A' ? 2 : 1}</button></div>
                  <p className="duo-person-summary">{getDuoRoleSummary(activeSection, role.id, locks, prepared.filter(control => !control.disabled))}</p>
                  <div className="duo-person-actions">
                    <button type="button" className="secondary" disabled={!roleKeys.length} aria-label={`${role.label}本頁設為隨機`} onClick={randomizeRole}>本頁設為隨機</button>
                    <button className="secondary" disabled={!roleKeys.length} onClick={()=>updateLocks(prev=>setLockKeysToNone(prev,roleKeys,lockControls))}>清空可清除項目</button>
                  </div>
                  {activeSection === 'wardrobe' && complete ? <p className="duo-takeover">目前造型：{complete}</p> : null}
                </header>
                {groups.map(group => {
                  const roleGroup = allGroups.find(item => item.id === group.id);
                  if (integratedWardrobe) return renderWardrobeGroup(roleGroup, prepared, role.id);
                  const keys = roleGroup.keys;
                  const fields = keys.map(key => prepared.find(control => control.key === key)).filter(Boolean);
                  const selected = fields.length > 0 && fields.every(control => control.disabled) ? '暫不適用' : getControlOptionLabel(prepared, keys[0], locks[keys[0]]);
                  return <section key={group.id} className="duo-item" aria-label={`${role.label}・${group.label}`}>
                    <h4>{group.label}{selected ? <span> · {selected}</span> : null}</h4>
                    {fields.length ? renderControlGrid(fields, true) : <p className="duo-empty">{complete ? `由「${complete}」管理，本區目前不適用。` : '選擇適用的造型後，即可設定。'}</p>}
                    {fields.length > 0 && fields.every(control => control.disabled) ? <p className="duo-empty">{complete ? `由「${complete}」管理，原設定保留。` : '目前模式下暫不適用，原設定保留。'}</p> : null}
                  </section>;
                })}
                {groups.length === 0 ? <p className="duo-empty">{complete ? `由「${complete}」管理，本頁目前不適用。` : '目前模式沒有可調整項目。'}</p> : null}
              </section>
            );
          })}
        </div>
      </>
    );
  };

  const renderSingleIdentity = () => (
    <div className="single-identity-editor">
      {renderControlGrid(filterControlsByKeys(characterLockControls, ['subjectCount']))}
      <div className="single-identity-grid">
        {SINGLE_IDENTITY_GROUPS.map(group => {
          const controls = filterControlsByKeys(characterLockControls, group.keys);
          const summary = group.keys.map(key => getControlOptionLabel(controls, key, locks[key])).filter(Boolean).join(' / ');
          return <section key={group.id} className="single-identity-card" aria-labelledby={`single-identity-${group.id}`}>
            <header>
              <h3 id={`single-identity-${group.id}`}>{group.label}</h3>
              <p>{summary || `尚未指定${group.label}`}</p>
            </header>
            {renderControlGrid(controls)}
          </section>;
        })}
      </div>
    </div>
  );

  const renderCharacterControls = () => (
    <div className={`control-section ${!isDuoMode && !isDedicatedSubjectMode && resolvedActiveSubpanel?.id === 'identity' ? 'single-identity-section' : ''}`}>
      <div className="control-section-header">
        <div>
          <div className="control-section-title">Character Setup</div>
          <p className="workspace-panel-copy">{resolvedActiveSubpanel?.description || '把人物身份與特殊角色先固定下來，後面換神情、穿搭與場景會更穩定。'}</p>
        </div>
        {!(isDuoMode && !isDedicatedSubjectMode && resolvedActiveSubpanel?.id === 'identity') && renderSectionActionButtons()}
      </div>
      {isSpecialSubjectMode ? (
        <div className="context-note">
          {isAndroidSubjectMode
            ? '女性人形機器人會接管人物主體，但仍可套用髮型輪廓、整理狀態、髮色、表情、姿勢動作與特殊動作；身份基底中的五官、體態與 B 穿搭設定會暫時停用。'
            : '特殊角色會接管人物主體，只保留表情、姿勢動作與特殊動作；身份基底中的五官、體態、髮型輪廓、整理狀態、髮色與 B 穿搭設定會暫時停用。'}
        </div>
      ) : null}
      {isCharacterProfileMode ? (
        <div className="context-note">
          角色卡會接管人物身份與固定穿搭，只保留表情、姿勢動作與特殊動作；身份基底中的五官、體態、髮型輪廓、整理狀態、髮色與 B 穿搭設定會暫時停用。
        </div>
      ) : null}
      {isCloseupMode ? (
        <div className="context-note">
          目前為特寫模式，系統會自動收斂不必要欄位，保留與人物、主要服裝輪廓與構圖相關的設定，讓 prompt 更聚焦。
        </div>
      ) : null}
      {isDuoMode && !isDedicatedSubjectMode && resolvedActiveSubpanel?.id === 'identity' ? <>
        {renderControlGrid(filterControlsByKeys(characterLockControls, ['subjectCount']))}
        {renderDuoEditor(characterLockControls)}
      </> : !isDuoMode && !isDedicatedSubjectMode && resolvedActiveSubpanel?.id === 'identity'
        ? renderSingleIdentity()
        : renderControlGrid(filterControlsByKeys(characterLockControls, resolvedActiveSubpanel?.keys || []))}
    </div>
  );

  const [performanceReturn,setPerformanceReturn]=useState(null);
  const renderPoseControls = () => (
    <div className="control-section page1-pose-controls">
      <div className="control-section-header">
        <div>
          <div className="control-section-title">Expression & Pose</div>
          <p className="workspace-panel-copy">{resolvedActiveSubpanel?.description || '在這裡整理表情、姿勢動作與 Pose Composer。'}</p>
        </div>
        {renderSectionActionButtons()}
      </div>
      {fixedScenePosition ? <div className="context-note">固定場景人物位置「{fixedScenePosition.zh}」接管姿勢與手部動作。表情與頭部動作仍可調整；選回全無或離開此場景後恢復原設定。</div> : null}
      {!isDuoMode ? renderControlGrid(filterControlsByKeys(characterLockControls, ['specifiedActionId'])) : null}
      {activeSpecifiedAction && (activeSpecifiedAction.orientationId === 'lying-supine' || isLyingAction(activeSpecifiedAction)) ? (
        // Scene facts only; the action text and field hints now live on the picker card and locked fields.
        <div className="context-note specified-action-context-note">
          <span>{activeSpecifiedAction.orientationId === 'lying-supine' ? '仰躺由地面承托，場景設定暫停，光線仍可調整。'
            : lyingPoseNote}</span>
        </div>
      ) : selectedSpecifiedAction && fixedScenePosition ? (
        <div className="context-note">指定動作「{selectedSpecifiedAction.zh}」已保留，暫由固定場景人物位置接管；取消接管後恢復。</div>
      ) : null}
      {selectedSpecifiedAction && !fixedScenePosition && specifiedActionCameraConflict ? <div className="context-note specified-action-context-note"><span>指定動作「{selectedSpecifiedAction.zh}」暫停：{specifiedActionCameraConflict}。E 區選值已保留；調整鏡位後恢復動作，目前使用原本姿勢。</span><button type="button" className="secondary" onClick={() => updateLocks(prev => ({...prev, specifiedActionId: 'none', actionPoseCardId: ''}))}>取消指定動作</button></div> : null}
      <PerformanceEditor locks={locks} controls={lockControls} duo={isDuoMode} context={{action:activeSpecifiedAction,fixed:fixedScenePosition}} updateLocks={updateLocks}
        back={initialKey ? {role:duoView} : performanceReturn} wardrobe={info=>{setPerformanceReturn(info);setActiveSection('wardrobe');setActiveSubpanels(p=>({...p,wardrobe:'accessories'}))}}/>
      {renderControlGrid((resolvedActiveSubpanel?.keys || []).filter(key => key !== 'specifiedActionId')
        .map(key => characterLockControls.find(control => control.key === key)).filter(Boolean))}
    </div>
  );

  const renderWardrobeControls = () => (
    <div className={`control-section ${['overall', 'garments', 'layers', 'accessories'].includes(resolvedActiveSubpanel?.id) ? 'wardrobe-integrated-section' : ''}`}>
      <div className="control-section-header">
        <div>
          <div className="control-section-title">Style & Wardrobe</div>
          <p className="workspace-panel-copy">{resolvedActiveSubpanel?.description || '在這裡分段處理整體造型、單件、鞋襪與配件。'}</p>
        </div>
        {!isDuoMode && renderSectionActionButtons({ disabled: coverGestureActive && ['overall', 'garments'].includes(resolvedActiveSubpanel?.id) })}
      </div>
      {coverGestureActive && <div className="context-note">此手勢鎖定服裝，鞋襪與配件仍可選。切換手勢後恢復原穿搭。</div>}
      {isOutfitPresetActive && !isDuoMode ? (
        <div className="context-note">
          套裝或連身已接管主要服裝輪廓，和它重疊的上身、下身單件欄位會自動停用，避免 prompt 互相打架。
        </div>
      ) : null}
      {isSpecialOutfitActive && !isDuoMode ? (
        <div className="context-note">
          特殊穿搭是完整從頭到腳造型，已接管{isDuoMode ? `${specialOutfitScopeLabel}的` : ''}服裝、鞋襪與配件欄位。
          {isDuoMode && activeDuoSpecialOutfitRoles.length === 1 ? '另一位人物仍可獨立設定穿搭。' : ''}
        </div>
      ) : null}
      {isSpecialSubjectMode ? (
        <div className="context-note">
          特殊角色目前不使用服裝、鞋襪或配件欄位，這一區已暫時停用，請改用角色本身、場景、鏡頭、光線與風格去塑造作品氣氛。
        </div>
      ) : null}
      {!isDuoMode && isDedicatedSubjectMode && resolvedActiveSubpanel?.id === 'accessories' && <WardrobeLayerPanel insights={wardrobeLayerInsights} />}
      {activeSection === 'wardrobe' && importedCharacterCardLayers.length > 0 ? (
        <div className="character-card-imported-layers" aria-label="來自角色卡的穿搭層">
          {importedCharacterCardLayers.map((layerKey) => (
            <span key={layerKey} className="character-card-imported-layer">
              來自角色卡｜{CHARACTER_CARD_LAYER_LABELS[layerKey]}
            </span>
          ))}
        </div>
      ) : null}
      {isDuoMode && !isDedicatedSubjectMode ? renderDuoEditor(wardrobeLockControls) : !isDedicatedSubjectMode && ['overall', 'garments', 'layers', 'accessories'].includes(resolvedActiveSubpanel?.id) ? renderSingleWardrobeEditor() : renderControlGrid(filterControlsByKeys(wardrobeLockControls, resolvedActiveSubpanel?.keys || []))}
    </div>
  );

  const pickerRole = getDuoFieldRole(activeWardrobePickerControl?.key);
  const pickerGroup = pickerRole ? ['overall', 'garments', 'layers', 'accessories'].flatMap(panel => getDuoEditorGroups(panel, pickerRole, getCompleteLookOwner(locks, lockControls, pickerRole))).find(group => group.keys.includes(activeWardrobePickerControl.key)) : null;
  const pickerItem = pickerGroup ? getControlOptionLabel(lockControls, pickerGroup.keys[0], locks[pickerGroup.keys[0]]) : '';
  const pickerContext = isDuoMode && pickerRole && pickerGroup
    ? `${DUO_ROLES.find(role => role.id === pickerRole).label} › ${activeWardrobePickerControl.label.replace(/^人物\s*[12]\s*/, '')}${pickerItem && activeWardrobePickerControl.key !== pickerGroup.keys[0] ? ` · ${pickerItem}` : ''}`
    : !isDuoMode && activeWardrobePickerControl ? (() => {
      const group = ['overall', 'garments', 'layers', 'accessories'].flatMap(panel => getWardrobeEditorGroups(panel, '', getCompleteLookOwner(wardrobeLocks, lockControls))).find(item => item.keys.includes(activeWardrobePickerControl.key));
      const item = group && getControlOptionLabel(lockControls, group.keys[0], wardrobeLocks[group.keys[0]]);
      return item && activeWardrobePickerControl.key !== group.keys[0] ? `${activeWardrobePickerControl.label} · ${item}` : '';
    })() : '';

  const renderEditorPanel = () => {
    if (activeSection === 'midjourney') {
      return (
        <MidjourneyParameterControls
          settings={midjourneyParameterSettings}
          resolvedAspectRatio={parseMidjourneyParameterTail(previewPrompt?.midjourneyPrompt).aspectRatio}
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
    if (activeSection === 'photography') return renderPhotographyControls();
    if (activeSection === 'scene') return renderSceneControls();
    if (activeSection === 'wardrobe') return renderWardrobeControls();
    if (activeSection === 'pose') return renderPoseControls();
    return renderCharacterControls();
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

  const [initialKey,targetField]=useState('');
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
          <details><summary>更多操作</summary>
          <p className="studio-hint">以下操作影響整個工作台。只改一組選項時，請使用該組的隨機按鈕。</p>
          <div className="page1-sidebar-actions">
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
              全部隨機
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
        </aside>
        {editing&&<StudioDialog className="v5-modal" label="拍攝設定" onClose={()=>setEditing(false)}>
          <div className="v5-tabs">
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
            {!captureShowing&&<div><div className="page1-editor-header">
              <div>
                <div className="lock-title">{activeSectionConfig.label} {activeSection === 'photography' ? <span className="page1-section-chip">{fixedCompositionSetActive ? '固定構圖' : '一般場景'}</span> : null} {isDuoMode && ['pose', 'scene', 'photography'].includes(activeSection) ? <span className="page1-section-chip">雙人共用</span> : null}</div>
              </div>
            </div>

            {!['scene', 'photography'].includes(activeSection) ? <div className="page1-subpanel-tabs">
              {sectionSubpanels.map((panel) => {
                const disabled = (activeSection === 'pose' && isPage1PoseSubpanelDisabled(panel, locks.subjectCount))
                  || (activeSection === 'scene' && supineSurfaceOnly && panel.id === 'visible-text');
                const isActive = resolvedActiveSubpanel?.id === panel.id;
                return (
                  <button
                    key={panel.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`page1-subpanel-tab ${isActive ? 'page1-subpanel-tab-active' : ''} ${disabled ? 'page1-subpanel-tab-disabled' : ''}`}
                    disabled={disabled}
                    onClick={() => setActiveSubpanels((prev) => ({ ...prev, [activeSection]: panel.id }))}
                  >
                    <span className="page1-subpanel-label">{panel.label}</span>
                  </button>
                );
              })}
            </div> : null}
            <AtlasLayout key={activeSection+activeSubpanelId+duoView} initialKey={initialKey}>
            {isDuoMode && !captureActive && !fixedCompositionSetActive && ['pose','photography','character','wardrobe'].includes(activeSection) &&
              <DuoStudio key={activeSection} section={activeSection} locks={locks} updateLocks={updateLocks} />}
            {performanceReturn && activeSection==='wardrobe' && <button type="button" className="secondary" onClick={()=>{setDuoView(performanceReturn.role);showEditor('pose',isDuoMode?'duo':'single',performanceReturn.part)}}>返回神情姿態搭配</button>}
            {captureActive && ['pose','scene','photography'].includes(activeSection) ? <p className="context-note">觀察式抓拍接管本區的有效輸出；以下原選值保留，切回一般拍攝後恢復。</p> : null}
            {importedCaptureActive && ['character', 'wardrobe'].includes(activeSection) ? <p className="context-note">人物與穿搭使用已匯入的全身角色照。請回一般拍攝調整，再重新匯入。</p> : null}
            {captureActive && ['pose','scene'].includes(activeSection) || importedCaptureActive && ['character', 'wardrobe'].includes(activeSection) ? <fieldset className="capture-owned-fields" disabled>{renderEditorPanel()}</fieldset> : renderEditorPanel()}
            </AtlasLayout></div>}
            {captureShowing ? <AtlasLayout initialKey={initialKey}><ObservationCapturePanel locks={locks} controls={lockControls} updateLocks={updateLocks} onWardrobe={() => setActiveSection('wardrobe')} onStandard={() => { updateLocks({ captureMode: 'standard' }); setActiveSection('character'); }} /></AtlasLayout> : null}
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
          <div className="reference-output-header">
            <div>
              <div className="control-section-title">Generation Outputs</div>
              <p className="workspace-panel-copy">隨機生成只重抽未固定的項目。套用目前預覽會把抽選結果填回設定。</p>
            </div>
          </div>

          {captureError ? <div className="capture-error" role="alert">{captureError} 請回到抓拍設定調整。</div> : null}
          <div className="primary-action-row page1-generation-actions">
            <button className="primary-copy-btn page1-random-generate-btn" onClick={handleRerollPreview} disabled={!previewPrompt || captureActive && Object.values(captureResult.profile.fixed).every(Boolean)}>
              {captureActive ? '重抽隨機項目' : '隨機生成'}
            </button>
            <button className="secondary primary-copy-btn" onClick={handleApplyPreviewSelection} disabled={!previewPrompt?.selection}>
              套用目前預覽
            </button>
            <button className="primary-copy-btn page1-save-current-btn" onClick={handleGenerate} disabled={!previewPrompt}>
              加入最愛
            </button>
          </div>

          <div className="prompt-preview-grid page1-generation-grid">
            <details className="output-summary" open>
              <summary>生成摘要</summary>
              <div className="prompt-preview-summary-box">{generationSummary || '尚未形成明確選項。'}</div>
            </details>
            <Page1GenerationOutputs selectedId={reading} setSelectedId={setReading} send={id=>{
              if(!handoff.current?.select(id)){showToast('目前無法更換生成來源，請確認任務或原稿。');return;}
              quick.current.scrollTop=0;
              jumpTo(quick.current);
            }} generation={previewPrompt?.structured||previewPrompt} cards={generationPromptCards} writingVersions={writingVersions}
              changeWritingVersion={changeWritingVersion} status={appendixStatus.join(' · ')} />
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
          <DllPicProPanel handoff={handoff} reading={generationPromptCards.find(x=>x.id===reading&&x.value?.trim())?.id||generationPromptCards.find(x=>x.value?.trim())?.id}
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
      {activeWardrobePickerControl ? (
        <WardrobePickerModal
          control={activeWardrobePickerControl}
          contextLabel={pickerContext}
          value={locks[activeWardrobePickerControl.key] || (underlayerTrigger || raisedHemPickerField ? 'none' : '')}
          query={wardrobePickerQuery}
          onQueryChange={setWardrobePickerQuery}
          onClose={closeWardrobePicker}
          onSelect={(value) => {
            applyControlValue(activeWardrobePickerControl, value);
            closeWardrobePicker();
          }}
        />
      ) : null}
    </>
  );
}
