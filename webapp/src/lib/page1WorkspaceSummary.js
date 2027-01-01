import { activeImportedPerson, importedPersonLocks } from './observationCaptureImport.js';
import { CAPTURE_GROUPS, captureCompositionLabel, resolveCapture } from './observationCaptureMode.js';
import { DUO_ROLES, getDuoRoleSummary } from '../features/page1/duoEditor.js';
import { coverGestureWardrobeActive, withoutCoverGestureGarments } from './engine/coverGestureWardrobe.js';
import { getSpecifiedAction } from './engine/specifiedActions.js';
import { UNDERBUST_TEE_GESTURE_ID, applicableGestureOptions, closedEyeGazeLabel, gazeUsesHeadOnly, isRaisedTopHemGesture } from './engine/gazeGesture.js';
import { isPhoneProp, phoneCaptureStatus } from './engine/phoneCapture.js';
import { ACCESSORY_POSES, ACCESSORY_RANDOM_ID, parseAccessoryPose } from './engine/accessoryPose.js';
import { adjustTopField, underbustTopField, underlayerField, waistbandLiftField } from './engine/manualUnderlayers.js';
import { bottomRiseConflict, bottomRiseControlContext } from './engine/bottomRiseCompatibility.js';
import { isHeadDominantFraming, headDominantAngleAllowed } from './engine/headDominantFraming.js';
import { CHARACTER_CARD_LAYER_KEYS, CHARACTER_CARD_LAYER_LABELS } from './characterCardLab.js';
import { isFullyClosedOpening } from './engine/outerwearClosure.js';
import { isUnderbustTopFit, isUnderbustIncompatibleStyle, underbustTopConflict, underbustTopControlContext } from './engine/underbustTopFit.js';
import { isNewOuterwearStyling, outerwearStylingAllowsClosed, outerwearStylingConflict, outerwearStylingControlContext } from './engine/outerwearStyling.js';
import { buildAccessorySummaryEntries } from './accessorySummary.js';
import { getCameraControlDisplayLabel } from './page1CameraLabels.js';
import { PAGE1_SINGLE_SEPARATE_WARDROBE_KEYS, getLegacyDressPalette } from '../features/page1/page1WardrobeExclusivity.js';
import {
  CONDITIONAL_GARTER_BELT_SUMMARY_LABEL,
  hasConditionalGarterBeltLabels,
} from './engine/conditionalGarterBelt.js';

export const OUTFIT_PRESET_COVERED_KEYS = new Set([
  ...PAGE1_SINGLE_SEPARATE_WARDROBE_KEYS,
  'dressId',
  'dressColorId',
]);

export const DRESS_COVERED_KEYS = new Set(PAGE1_SINGLE_SEPARATE_WARDROBE_KEYS);

const SINGLE_ACCESSORY_SUMMARY_KEYS = [
  'headAccessoryId',
  'headAccessoryColorId',
  'headphonesId', 'faceCoveringId',
  'eyewearId',
  'eyewearColorId',
  'eyewearPlacementId',
  'earringsId',
  'nosePiercingId',
  'lipPiercingId',
  'neckAccessoryId',
  'waistAccessoryId',
];

const ACCESSORY_SUMMARY_KEYS = [
  ...SINGLE_ACCESSORY_SUMMARY_KEYS,
  'headAccessoryAId',
  'headAccessoryAColorId',
  'headphonesAId', 'faceCoveringAId',
  'eyewearAId',
  'eyewearAColorId',
  'eyewearAPlacementId',
  'earringsAId',
  'neckAccessoryAId',
  'waistAccessoryAId',
  'headAccessoryBId',
  'headAccessoryBColorId',
  'headphonesBId', 'faceCoveringBId',
  'eyewearBId',
  'eyewearBColorId',
  'eyewearBPlacementId',
  'earringsBId',
  'neckAccessoryBId',
  'waistAccessoryBId',
];

export const OUTFIT_PRESET_A_COVERED_KEYS = new Set([
  'topAId',
  'topFitAId',
  'topStylingAId',
  'topAColorId',
  'topAPatternId',
  'dressAId',
  'dressAColorId',
  'pantsAId',
  'skirtAId',
  'bottomFitAId',
  'bottomRiseAId',
  'bottomAColorId',
  'bottomAPatternId',
]);

export const OUTFIT_PRESET_B_COVERED_KEYS = new Set([
  'topBId',
  'topFitBId',
  'topStylingBId',
  'topBColorId',
  'topBPatternId',
  'dressBId',
  'dressBColorId',
  'pantsBId',
  'skirtBId',
  'bottomFitBId',
  'bottomRiseBId',
  'bottomBColorId',
  'bottomBPatternId',
]);

export function getControlOptionLabel(controls, key, value) {
  if (!value) return '';
  const control = controls.find((item) => item.key === key);
  const option = control?.options?.find((item) => item.id === value);
  if (!option || option.zh === '全無' || option.zh === '隨機' || option.en === 'none') return '';
  return getCameraControlDisplayLabel(key, option);
}

function buildSummaryText(parts) {
  const filtered = parts.filter(Boolean);
  return filtered.length > 0 ? filtered.join(' / ') : '尚未形成明確選項';
}

function isFixedCompositionSetActive(locks, controls) {
  return Boolean(getControlOptionLabel(controls, 'fixedCompositionSetId', locks.fixedCompositionSetId));
}

function isOutfitPresetActive(locks, controls, key) {
  return Boolean(getControlOptionLabel(controls, key, locks[key]));
}

function isCoveredByOutfitPreset(key, activePresets) {
  return (
    (activePresets.single && OUTFIT_PRESET_COVERED_KEYS.has(key))
    || (activePresets.dress && DRESS_COVERED_KEYS.has(key))
    || (activePresets.a && OUTFIT_PRESET_A_COVERED_KEYS.has(key))
    || (activePresets.b && OUTFIT_PRESET_B_COVERED_KEYS.has(key))
  );
}

function getEffectiveWardrobeOptionLabel(controls, locks, key, activePresets) {
  const riseControl = key.match(/^bottomRise([AB]?)Id$/);
  if (riseControl) {
    const { pants, rise } = bottomRiseControlContext(controls, locks, riseControl[1]);
    if (bottomRiseConflict(pants, rise)) return '';
  }
  const topControl = key.match(/^top(?:Fit|Styling)([AB]?)Id$/);
  if (topControl) {
    const { top, fit } = underbustTopControlContext(controls, locks, topControl[1]);
    if (isUnderbustTopFit(fit)) {
      if (key.startsWith('topFit') && underbustTopConflict(top)) return '';
      const styling = controls.find(c => c.key === key)?.options.find(o => o.id === locks[key]);
      if (!underbustTopConflict(top) && key.startsWith('topStyling') && isUnderbustIncompatibleStyle(styling)) return '';
    }
  }
  const styling = key.match(/^outerwear([AB]?)StylingId$/);
  if (styling) {
    const item = controls.find(c => c.key === key)?.options.find(o => o.id === locks[key]);
    const fullyClosed = isFullyClosedOpening(locks[`outerwear${styling[1]}OpeningId`]);
    if (fullyClosed && !outerwearStylingAllowsClosed(item)) return '';
    if (isNewOuterwearStyling(item) && outerwearStylingConflict(item, { ...outerwearStylingControlContext(controls, locks, styling[1]), fullyClosed })) return '';
  }
  if (isCoveredByOutfitPreset(key, activePresets)) return '';
  return getControlOptionLabel(controls, key, locks[key]);
}

function buildWardrobeAccessoryLabels(keys, controls, locks, activeOutfitPresets) {
  return buildAccessorySummaryEntries(
    keys.map((key) => ({
      key,
      text: getEffectiveWardrobeOptionLabel(controls, locks, key, activeOutfitPresets),
    }))
  ).map((entry) => entry.text);
}

function getActiveOutfitPresets(locks, controls) {
  return {
    single: isOutfitPresetActive(locks, controls, 'outfitPresetId'),
    dress: isOutfitPresetActive(locks, controls, 'dressId'),
    a: isOutfitPresetActive(locks, controls, 'outfitPresetAId'),
    b: isOutfitPresetActive(locks, controls, 'outfitPresetBId'),
  };
}

export function normalizeCharacterCardLayerIds(layerIds) {
  if (!Array.isArray(layerIds)) return [];
  const selectedLayers = new Set(layerIds);
  return CHARACTER_CARD_LAYER_KEYS.filter((key) => selectedLayers.has(key));
}

// Show the grip and availability for this draw without locking a random garment.
export function withLiftTopPreview(locks, selection) {
  if (locks.gestureId !== UNDERBUST_TEE_GESTURE_ID || locks.underbustTopId !== 'wardrobe'
    || selection?.gestureId !== locks.gestureId || selection.underbustTopId !== locks.underbustTopId
    || selection.specifiedActionId !== locks.specifiedActionId) return locks;
  const randomTop = !locks.topId || locks.topId === 'random';
  if (!randomTop && locks.topId !== selection.topId) return locks;
  return {
    ...locks,
    topId: randomTop ? selection.topId : locks.topId,
    topStylingId: !locks.topStylingId || locks.topStylingId === 'random' ? selection.topStylingId : locks.topStylingId,
  };
}

export function buildWorkspaceSummary(sourceLocks, controls, { groupDuo = true } = {}) {
  const locks = coverGestureWardrobeActive(sourceLocks, controls) ? withoutCoverGestureGarments(sourceLocks, controls) : sourceLocks;
  const person = activeImportedPerson(locks);
  const importedSummary = person ? buildWorkspaceSummary(importedPersonLocks(person), controls) : null;
  const specialSubjectControl = controls.find((control) => control.key === 'specialSubjectId');
  const specialSubjectOption = specialSubjectControl?.options?.find((option) => option.id === locks.specialSubjectId);
  const characterProfileControl = controls.find((control) => control.key === 'characterProfileId');
  const characterProfileOption = characterProfileControl?.options?.find((option) => option.id === locks.characterProfileId);
  const isSpecialSubjectMode = Boolean(specialSubjectOption?.specialSubject);
  const isCharacterProfileMode = Boolean(characterProfileOption?.specialSubject);
  const activeOutfitPresets = getActiveOutfitPresets(locks, controls);
  const wardrobeLabel = (key) => getEffectiveWardrobeOptionLabel(controls, locks, key, activeOutfitPresets);
  const waistbandLift = waistbandLiftField(locks, controls);
  const singleAccessoryLabels = buildWardrobeAccessoryLabels(
    SINGLE_ACCESSORY_SUMMARY_KEYS,
    controls,
    locks,
    activeOutfitPresets,
  );
  const automaticGarterBeltLabels = [];
  if (!isSpecialSubjectMode && !isCharacterProfileMode) {
    const sharedSpecialOutfitActive = Boolean(wardrobeLabel('specialOutfitId'));
    if (!sharedSpecialOutfitActive) {
      if (hasConditionalGarterBeltLabels(
        waistbandLift?.catalogItem.zh || wardrobeLabel('pantsId'),
        wardrobeLabel('legwearId'),
      )) {
        automaticGarterBeltLabels.push(CONDITIONAL_GARTER_BELT_SUMMARY_LABEL);
      }

      if (locks.subjectCount === '2') {
        for (const [suffix, roleLabel] of [['A', '人物 1'], ['B', '人物 2']]) {
          if (wardrobeLabel(`specialOutfit${suffix}Id`)) continue;
          if (hasConditionalGarterBeltLabels(
            wardrobeLabel(`pants${suffix}Id`),
            wardrobeLabel(`legwear${suffix}Id`),
          )) {
            automaticGarterBeltLabels.push(`${roleLabel}：${CONDITIONAL_GARTER_BELT_SUMMARY_LABEL}`);
          }
        }
      }
    }
  }
  const importedCharacterCardWardrobe = isCharacterProfileMode && !isSpecialSubjectMode
    ? normalizeCharacterCardLayerIds(locks.characterCardWardrobeLayerIds).map((key) => `角色卡${CHARACTER_CARD_LAYER_LABELS[key]}`)
    : [];

  const characterSummary = isSpecialSubjectMode
    ? specialSubjectOption?.zh || '特殊角色'
    : isCharacterProfileMode
      ? characterProfileOption?.zh || '角色卡'
      : buildSummaryText([
        getControlOptionLabel(controls, 'bodyTypeId', locks.bodyTypeId),
        getControlOptionLabel(controls, 'bodyTypeAId', locks.bodyTypeAId),
        getControlOptionLabel(controls, 'bodyTypeBId', locks.bodyTypeBId),
        getControlOptionLabel(controls, 'facialFeaturesId', locks.facialFeaturesId),
        getControlOptionLabel(controls, 'facialFeaturesAId', locks.facialFeaturesAId),
        getControlOptionLabel(controls, 'facialFeaturesBId', locks.facialFeaturesBId),
        getControlOptionLabel(controls, 'skinDetailsId', locks.skinDetailsId),
        getControlOptionLabel(controls, 'skinDetailsAId', locks.skinDetailsAId),
        getControlOptionLabel(controls, 'skinDetailsBId', locks.skinDetailsBId),
        getControlOptionLabel(controls, 'hairstyleId', locks.hairstyleId),
        getControlOptionLabel(controls, 'hairstyleAId', locks.hairstyleAId),
        getControlOptionLabel(controls, 'hairstyleBId', locks.hairstyleBId),
        getControlOptionLabel(controls, 'hairStylingStateId', locks.hairStylingStateId),
        getControlOptionLabel(controls, 'hairStylingStateAId', locks.hairStylingStateAId),
        getControlOptionLabel(controls, 'hairStylingStateBId', locks.hairStylingStateBId),
        getControlOptionLabel(controls, 'hairColorId', locks.hairColorId),
        getControlOptionLabel(controls, 'hairColorAId', locks.hairColorAId),
        getControlOptionLabel(controls, 'hairColorBId', locks.hairColorBId),
  ]);
  const specifiedAction = getSpecifiedAction(locks, { cameraControls: controls });
  const underbustTop = underbustTopField(locks, controls, specifiedAction);
  const phonePropLabel = locks.subjectCount === '1' && isPhoneProp(locks.propId)
    ? getControlOptionLabel(controls, 'propId', locks.propId) : '';
  const gazeLabel = gazeUsesHeadOnly(locks, specifiedAction) && locks.gazeId && locks.gazeId !== 'none' && locks.gazeId !== 'random'
    ? closedEyeGazeLabel({ id: locks.gazeId, zh: getControlOptionLabel(controls, 'gazeId', locks.gazeId) })
    : getControlOptionLabel(controls, 'gazeId', locks.gazeId);
  // 特殊穿搭的配件互動併在道具欄,摘要跟著列出。
  const accessoryId = ['', 'none', undefined].includes(locks.propId) ? parseAccessoryPose(locks.accessoryPose)?.id : '';
  const accessoryZh = accessoryId === ACCESSORY_RANDOM_ID ? '配件隨機' : ACCESSORY_POSES.find(item => item.id === accessoryId)?.zh;
  const poseSummary = specifiedAction ? buildSummaryText([
      specifiedAction.ownsExpression ? specifiedAction.expressionLabel : getControlOptionLabel(controls, 'expressionId', locks.expressionId),
      `指定動作：${specifiedAction.zh}`,
      phonePropLabel,
      accessoryZh ? `配件：${accessoryZh}` : '',
      // expression-pose-v2 P4: gesture and gaze replace the free composer layers.
      applicableGestureOptions(specifiedAction).some(option => option.id === locks.gestureId)
        ? getControlOptionLabel(controls, 'gestureId', locks.gestureId) + (underbustTop?.pauseReason ? '（暫停）' : '') : '',
      specifiedAction.ownsHead ? specifiedAction.headLabel
        : [getControlOptionLabel(controls, 'headPostureId', locks.headPostureId), gazeLabel].filter(Boolean).join(' / '),
    ])
    : buildSummaryText([
      getControlOptionLabel(controls, 'expressionId', locks.expressionId),
      getControlOptionLabel(controls, 'duoExpressionId', locks.duoExpressionId),
      getControlOptionLabel(controls, 'duoPoseId', locks.duoPoseId),
      getControlOptionLabel(controls, 'duoPoseBaseId', locks.duoPoseBaseId),
      phonePropLabel,
      // P5a: the retired free-composer layers are always 全無 in workspace state.
      locks.subjectCount === '1' ? getControlOptionLabel(controls, 'headPostureId', locks.headPostureId) : '',
      locks.subjectCount === '1' ? gazeLabel : '',
    ]);
  const legacyDressPalette = getLegacyDressPalette(locks, controls);
  const gestureTop = underbustTop?.useWardrobe ? null : underbustTop || adjustTopField(locks, controls, specifiedAction);
  const wardrobeTop = wardrobeLabel('topId');
  const liftedTopColor = underbustTop?.useWardrobe && wardrobeTop
    ? controls.find(c => c.key === 'topBottomPaletteId')?.options.find(o => o.id === locks.topBottomPaletteId)?.topColor?.zh
      || wardrobeLabel('topColorId') : '';
  const raisedHem = isRaisedTopHemGesture(locks.gestureId) && !phoneCaptureStatus(locks, specifiedAction).active
    ? underlayerField(locks, controls, 'gestureId') : null;
  const hideTopDetails = gestureTop || raisedHem || (underbustTop?.pauseReason && !wardrobeTop);
  const wardrobeSummary = isSpecialSubjectMode ? '' : buildSummaryText([
    ...importedCharacterCardWardrobe,
    wardrobeLabel('specialOutfitId'),
    wardrobeLabel('specialOutfitAId'),
    wardrobeLabel('specialOutfitBId'),
    wardrobeLabel('outfitPresetId'),
    wardrobeLabel('outfitPresetAId'),
    wardrobeLabel('outfitPresetBId'),
    wardrobeLabel('specialOutfitId') ? '' : wardrobeLabel('completeLookPaletteId'),
    wardrobeLabel('specialOutfitAId') ? '' : wardrobeLabel('completeLookPaletteAId'),
    wardrobeLabel('specialOutfitBId') ? '' : wardrobeLabel('completeLookPaletteBId'),
    wardrobeLabel('dressId'),
    legacyDressPalette ? `連身配色：${legacyDressPalette.zh}` : '',
    wardrobeLabel('dressAId'),
    wardrobeLabel('dressBId'),
    gestureTop ? [gestureTop.color?.zh, gestureTop.item.zh].filter(Boolean).join('｜') : raisedHem
      ? raisedHem.hemColor ? `衣襬配色：${raisedHem.hemColor.zh}` : ''
      : [liftedTopColor, wardrobeTop].filter(Boolean).join('｜'),
    raisedHem?.item ? `上身內搭：${[raisedHem.color?.zh, raisedHem.item.zh].filter(Boolean).join('｜')}` : '',
    wardrobeLabel('topAId'),
    wardrobeLabel('topBId'),
    hideTopDetails ? '' : wardrobeLabel('topFitId'),
    hideTopDetails || underbustTop?.stylingPaused ? '' : wardrobeLabel('topStylingId'),
    wardrobeLabel('outerwearId'),
    wardrobeLabel('outerwearFitId'),
    wardrobeLabel('outerwearColorId'),
    wardrobeLabel('outerwearPatternId'),
    wardrobeLabel('outerwearOpeningId'),
    wardrobeLabel('outerwearStylingId'),
    wardrobeLabel('outerwearAId'),
    wardrobeLabel('outerwearAFitId'),
    wardrobeLabel('outerwearAColorId'),
    wardrobeLabel('outerwearAPatternId'),
    wardrobeLabel('outerwearAOpeningId'),
    wardrobeLabel('outerwearAStylingId'),
    wardrobeLabel('outerwearBId'),
    wardrobeLabel('outerwearBFitId'),
    wardrobeLabel('outerwearBColorId'),
    wardrobeLabel('outerwearBPatternId'),
    wardrobeLabel('outerwearBOpeningId'),
    wardrobeLabel('outerwearBStylingId'),
    waistbandLift ? [waistbandLift.color?.zh, waistbandLift.item.zh].filter(Boolean).join('｜') : wardrobeLabel('pantsId'),
    wardrobeLabel('pantsAId'),
    wardrobeLabel('pantsBId'),
    waistbandLift ? '' : wardrobeLabel('skirtId'),
    wardrobeLabel('skirtAId'),
    wardrobeLabel('skirtBId'),
    waistbandLift ? '' : wardrobeLabel('bottomFitId'),
    waistbandLift ? '' : wardrobeLabel('bottomRiseId'),
    wardrobeLabel('legwearId'),
    ...automaticGarterBeltLabels,
    wardrobeLabel('shoesId'),
    ...singleAccessoryLabels,
    wardrobeLabel('legwearAId'),
    wardrobeLabel('shoesAId'),
    wardrobeLabel('headAccessoryAId'),
    wardrobeLabel('headAccessoryAColorId'),
    wardrobeLabel('headphonesAId'), wardrobeLabel('faceCoveringAId'),
    wardrobeLabel('eyewearAId'),
    wardrobeLabel('eyewearAColorId'),
    wardrobeLabel('eyewearAPlacementId'),
    wardrobeLabel('earringsAId'),
    wardrobeLabel('neckAccessoryAId'),
    wardrobeLabel('waistAccessoryAId'),
    wardrobeLabel('legwearBId'),
    wardrobeLabel('shoesBId'),
    wardrobeLabel('headAccessoryBId'),
    wardrobeLabel('headAccessoryBColorId'),
    wardrobeLabel('headphonesBId'), wardrobeLabel('faceCoveringBId'),
    wardrobeLabel('eyewearBId'),
    wardrobeLabel('eyewearBColorId'),
    wardrobeLabel('eyewearBPlacementId'),
    wardrobeLabel('earringsBId'),
    wardrobeLabel('neckAccessoryBId'),
    wardrobeLabel('waistAccessoryBId'),
  ]);
  const importedWorldSceneLabel = locks.importedWorldSceneMode === 'architecture' && locks.importedWorldSceneLabel
    ? `PAGE3：${locks.importedWorldSceneLabel}`
    : '';
  const fixedCompositionSetActive = isFixedCompositionSetActive(locks, controls);
  const visibleTextLabel = locks.zImageVisibleTextEnabled && locks.zImageVisibleTextContent
    ? `畫面文字：${locks.zImageVisibleTextContent}`
    : '';
  const sceneSummary = buildSummaryText([
    getControlOptionLabel(controls, 'sceneAttributeId', locks.sceneAttributeId),
    importedWorldSceneLabel,
    getControlOptionLabel(controls, 'fixedCompositionSetId', locks.fixedCompositionSetId),
    fixedCompositionSetActive ? getControlOptionLabel(controls, 'fixedSetPositionId', locks.fixedSetPositionId) : '',
    fixedCompositionSetActive ? getControlOptionLabel(controls, 'fixedSetBackgroundStateId', locks.fixedSetBackgroundStateId) : '',
    fixedCompositionSetActive ? getControlOptionLabel(controls, 'fixedSetCaptureModeId', locks.fixedSetCaptureModeId) : '',
    fixedCompositionSetActive ? getControlOptionLabel(controls, 'fixedSetPerformanceStateId', locks.fixedSetPerformanceStateId) : '',
    getControlOptionLabel(controls, 'locationId', locks.locationId),
    getControlOptionLabel(controls, 'lightingId', locks.lightingId),
    getControlOptionLabel(controls, 'lightDirectionId', locks.lightDirectionId),
    visibleTextLabel,
  ]);
  const photographySummary = buildSummaryText([
    getControlOptionLabel(controls, 'imageTypePresetId', locks.imageTypePresetId),
    getControlOptionLabel(controls, 'framingId', locks.framingId),
    isHeadDominantFraming(controls.find(c => c.key === 'framingId')?.options.find(o => o.id === locks.framingId))
      && !headDominantAngleAllowed(controls.find(c => c.key === 'angleId')?.options.find(o => o.id === locks.angleId))
      ? '' : getControlOptionLabel(controls, 'angleId', locks.angleId),
    getControlOptionLabel(controls, 'orbitId', locks.orbitId),
    getControlOptionLabel(controls, 'styleId', locks.styleId),
    getControlOptionLabel(controls, 'lensId', locks.lensId),
    getControlOptionLabel(controls, 'apertureId', locks.apertureId),
    getControlOptionLabel(controls, 'shutterId', locks.shutterId),
    getControlOptionLabel(controls, 'opticalEffectId', locks.opticalEffectId),
    getControlOptionLabel(controls, 'filmId', locks.filmId),
  ]);

  const duoSummaries = groupDuo && locks.subjectCount === '2' && !isSpecialSubjectMode && !isCharacterProfileMode
    ? Object.fromEntries(['character', 'wardrobe'].map(section => [section, DUO_ROLES.map(role => ({ ...role, summary: getDuoRoleSummary(section, role.id, locks, controls) }))]))
    : null;
  return {
    character: {
      roles: duoSummaries?.character,
      summary: importedSummary?.character.summary || (duoSummaries ? duoSummaries.character.map(role => `${role.label}：${role.summary}`).join('；') : characterSummary),
      meta: '',
    },
    pose: {
      summary: poseSummary,
      meta: '',
    },
    wardrobe: {
      roles: duoSummaries?.wardrobe,
      summary: importedSummary?.wardrobe.summary || (duoSummaries ? duoSummaries.wardrobe.map(role => `${role.label}：${role.summary}`).join('；') : wardrobeSummary),
      meta: '',
    },
    scene: {
      summary: sceneSummary,
      meta: '',
    },
    photography: {
      summary: photographySummary,
      meta: '',
    },
  };
}

export function buildPage1GenerationSummary(locks, previewPrompt, controls) {
  const resolvedLocks = previewPrompt?.selection || locks;
  const summary = buildWorkspaceSummary(resolvedLocks, controls, { groupDuo: false });
  if (resolvedLocks.captureMode === 'observation') {
    const capture = resolveCapture(resolvedLocks.observationCapture);
    const framing = captureCompositionLabel(capture.profile, getControlOptionLabel(controls, 'framingId', resolvedLocks.framingId));
    return [
      summary.character.summary, '觀察式抓拍', framing,
      capture.error || [...CAPTURE_GROUPS.map(g => capture.selections[g.key].zh), capture.selections.crowd?.zh].filter(Boolean).join(' / '),
    ].filter(Boolean).join(' / ');
  }
  return [
    summary.character.summary,
    summary.pose.summary,
    summary.wardrobe.summary,
    summary.scene.summary,
    summary.photography.summary,
  ].filter(Boolean).join(' / ');
}

export function buildWardrobeLayerInsights(locks, controls, isSpecialOutfitActive, isAnyOutfitPresetActive) {
  const activeOutfitPresets = getActiveOutfitPresets(locks, controls);
  const selected = (key) => getEffectiveWardrobeOptionLabel(controls, locks, key, activeOutfitPresets);
  const hasAny = (keys) => keys.some((key) => selected(key));
  const mainOutfitLabels = [
    selected('specialOutfitId'),
    selected('specialOutfitAId'),
    selected('specialOutfitBId'),
    selected('outfitPresetId'),
    selected('outfitPresetAId'),
    selected('outfitPresetBId'),
    selected('dressId'),
    selected('dressAId'),
    selected('dressBId'),
    selected('topId'),
    selected('topAId'),
    selected('topBId'),
    selected('pantsId'),
    selected('pantsAId'),
    selected('pantsBId'),
    selected('skirtId'),
    selected('skirtAId'),
    selected('skirtBId'),
  ].filter(Boolean);
  const paletteLabels = [
    selected('specialOutfitId') ? '' : selected('completeLookPaletteId'),
    selected('specialOutfitAId') ? '' : selected('completeLookPaletteAId'),
    selected('specialOutfitBId') ? '' : selected('completeLookPaletteBId'),
    selected('outfitPresetPrimaryColorId'),
    selected('outfitPresetContrastColorId'),
    selected('outfitPresetLockedPaletteId'),
    selected('outfitPresetAPrimaryColorId'),
    selected('outfitPresetAContrastColorId'),
    selected('outfitPresetALockedPaletteId'),
    selected('outfitPresetBPrimaryColorId'),
    selected('outfitPresetBContrastColorId'),
    selected('outfitPresetBLockedPaletteId'),
    selected('topBottomPaletteId'),
    selected('topBottomPaletteAId'),
    selected('topBottomPaletteBId'),
  ].filter(Boolean);
  const layerLabels = [
    selected('outerwearId'),
    selected('outerwearAId'),
    selected('outerwearBId'),
    selected('legwearId'),
    selected('legwearAId'),
    selected('legwearBId'),
    selected('shoesId'),
    selected('shoesAId'),
    selected('shoesBId'),
  ].filter(Boolean);
  const accessoryLabels = buildWardrobeAccessoryLabels(
    ACCESSORY_SUMMARY_KEYS,
    controls,
    locks,
    activeOutfitPresets,
  );

  const notes = [];
  if (isSpecialOutfitActive) {
    notes.push('特殊穿搭維持完整造型描述，不再額外改寫服裝結構。');
  }
  if (isAnyOutfitPresetActive && hasAny(['outerwearId', 'outerwearAId', 'outerwearBId'])) {
    notes.push('套裝/連身會被視為主體輪廓，外套固定作為完整最外層，避免西裝或罩衫被模型拆成奇怪形狀。');
  }
  if (isAnyOutfitPresetActive && hasAny(['legwearId', 'legwearAId', 'legwearBId'])) {
    notes.push('襪類只作為露出的腿部或邊緣細節，不要求模型為了看見襪子而破壞長褲、長裙或連身洋裝。');
  }
  if (isAnyOutfitPresetActive && paletteLabels.length > 0) {
    notes.push('套裝/連身配色會套用在主體服裝上，不會強迫拆成獨立上身與下身版型。');
  }
  if (paletteLabels.some((label) => /黑白灰冷調|黑紅街頭|深藍丹寧|奶油米白|粉色甜酷|棕色復古|銀灰金屬|綠灰工裝|黃橘亮色/.test(label))) {
    notes.push('完整造型色系只調整套裝/連身或連身裙的整體色彩方向，保留材質差異與配件分層。');
  }
  if (mainOutfitLabels.length === 0) {
    notes.push('先選整體穿搭或上下身單件後，這裡會顯示更明確的疊穿順序。');
  }

  return {
    main: mainOutfitLabels.slice(0, 3),
    palette: paletteLabels.slice(0, 3),
    layers: layerLabels.slice(0, 4),
    accessories: accessoryLabels,
    notes,
  };
}
