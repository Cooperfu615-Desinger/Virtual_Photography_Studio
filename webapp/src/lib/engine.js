import {subjectPerformance,preparePerformance,snapshotPerformance,projectedDirection,projectHead} from './engine/performanceProjection.js';
import { newWaist, projectWaist, waistCatalog, waistSlots } from './engine/jewelryWaist.js';
import { jewelryOptions } from './engine/jewelryOptions.js';
import { historicalNeckOnly, neckCatalog, neckSlots, newNeck, resolveLayers } from './engine/jewelryLayers.js';
import { newEarring, projectEars, resolveEars } from './engine/earrings.js';
import {readMoment,readStudio,resolveStudio,ownsPerformance} from './engine/duoStudio.js';
import {pairViews,cameraText} from './engine/duoCamera.js';
import { isPhoneProp, phoneCaptureStatus, migratePhoneCaptureLocks, COMPANION_ORBIT_ID } from './engine/phoneCapture.js';
import { createGarmentIndex } from './engine/garmentStructure.js';
import { resolveOutfitLayers } from './engine/outfitLayers.js';
import { characterLayerForView, projectCharacterWardrobe } from './engine/characterWardrobeView.js';
import { resolveWardrobeView } from './engine/wardrobeView.js';
import { projectWardrobeForView, projectedItemName, projectedClosureText, registerWardrobeProseSources } from './engine/wardrobeProjection.js';
import { applyIndoorSeat, indoorSeatingModel, indoorSeatLockId, isIndoorSeatId, projectIndoorSeatUpperBody } from './engine/indoorSeating.js';
import { applyIndoorLean, indoorLeaningModel, isIndoorLeanId } from './engine/indoorLeaning.js';
import { isSkirtLiftGesture } from './engine/skirtUnderlayers.js';
import { COVER_GESTURE_GARMENT_KEYS, coverGestureWardrobeActive, withoutCoverGestureGarments } from './engine/coverGestureWardrobe.js';
import { THIGH_RISE, UNDERBUST_TEE_PAUSED_KEYS, WAISTBAND_LIFT_PAUSED_KEYS, adjustTopField, attachUnderlayers, describeRevealGesture, normalizeUnderlayers, prepareUnderlayerHosts, liftConflictsWithStyling, underbustTopField, underlayerField, upperUnderlayerFront, waistbandLiftField, wardrobeLiftGrip } from './engine/manualUnderlayers.js';
import { applyIndoorKneel, indoorKneelingModel, isIndoorKneelId } from './engine/indoorKneeling.js';
import { registerWritingVersions, renderSubjectFirstZ, renderWritingGrok, renderWritingMj } from './promptWritingVersions.js';
import { registerGrokImagineResult } from './grokImagineResult.js';
import { seasonAllowsAmbient, styleAllowsLocation, styleAllowsAmbient, styleAllowsSubject, styleAllowsShutter } from './engine/captureCompatibility.js';
import { pickColorCompatibleStyle, pickColorCompatibleFilm } from './engine/imagingColorCompatibility.js';
import { nightPartyAllowsRandomAmbient } from './engine/nightPartyLighting.js';
import { projectCharacterPhotographicDirection } from './engine/characterPhotographicDirection.js';
import legacyMappings from '../data/legacyMappings.json' with { type: 'json' };
import { activeImportedPerson, isImportedPersonKey, registerFullBodyImportSource } from './observationCaptureImport.js';
import { getScenePersonActionSupport, registerScenePersonAppearance } from './page3Person.js';
import {
  CAPTURE_OWNED_KEYS, captureEligibility, resolveCapture, normalizeCaptureProfile, captureEffectiveLocks,
  captureContext, capturePoseText, capturePoseItem, captureChestScene, resolveCaptureComposition, captureCompositionLabel,
} from './observationCaptureMode.js';
import { registerReferencePersonPreview, REFERENCE_PERSON_INSTRUCTION } from './referencePersonPreview.js';
import { MIDJOURNEY_CARD_ITEM_NAMES } from './engine/midjourneyCardItemNames.js';
import { bottomRiseConflict, resolveBottomRiseCompatibility } from './engine/bottomRiseCompatibility.js';
import { isDistressedDenimOveralls, isLowSlungDenimOveralls, OVERALLS_STRAPS, LOW_SLUNG_OVERALLS_WEARING } from './engine/denimOveralls.js';
import { splitNaturalWardrobeItems } from './engine/midjourneyNaturalPrompt.js';
import { extractMidjourneyItemNames, naturalIdentity, naturalSentence, naturalWardrobeSentence, renderNaturalMidjourney, uniqueNames } from './engine/midjourneyNaturalPrompt.js';
import { midjourneyBodyDescription } from './engine/midjourneyBodyDescriptions.js';
import { SPECIFIED_ACTION_OPTIONS, getSpecifiedAction, getSpecifiedActionEffectiveLocks, resolveRandomSpecifiedAction, specifiedActionSupportsCamera } from './engine/specifiedActions.js';
import { LYING_CAMERA_OPTIONS, isLyingAction, lyingSurfaceFor, resolveLyingCamera, withLyingSurface } from './engine/lyingSurface.js';
import { HEAD_POSTURE_OPTIONS, headPostureById, mergeHeadPosture, resolveHeadPosture } from './engine/headPosture.js';
import { ADJUST_TOP_GESTURE_ID, CAPTURE_STYLE_OPTIONS, COVER_CHEST_GROIN_GESTURE_ID, GAZE_OPTIONS, GESTURE_OPTIONS, PROP_OPTIONS, UNDERBUST_TEE_GESTURE_ID, WAISTBAND_LIFT_GESTURE_ID, actionTextWithGesture, applyCaptureStyleLocks, authoredGazeHead, expressionHasReviewedEyesAndMouth, gazeAvoidsBackView, gazeUsesHeadOnly, gestureWardrobeIssue, isBackViewOrbit, isRaisedTopHemGesture, raisedTopHemGarmentName, resolveGaze, resolveGesture, resolveProp, withAdjustedTop, withUnderbustTop, withWaistbandLift } from './engine/gazeGesture.js';
import { ACCESSORY_RANDOM_ID, applyAccessoryToPose, formatAccessoryPose, isAccessoryPoseValue, parseAccessoryPose, removeMovedAccessories, resolveAccessoryPose } from './engine/accessoryPose.js';
import { applyDefaultEthnicity, applyDefaultEthnicityToCharacter, resolveDefaultEthnicity } from './engine/defaultEthnicity.js';
import { renderNanoBananaNarrative } from './engine/nanoBananaPrompt.js';
import { polishPublicPromptText } from './engine/publicPromptPolish.js';
import { nanoBananaFacialDescription } from './engine/nanoBananaFacialFeatures.js';
import { isHeadDominantFraming, headDominantAngleAllowed, headDominantCameraText } from './engine/headDominantFraming.js';
import { DEFAULT_KNEELING_SUPPORT_HAND_ID, isFourPointKneeling, isKneelingSupportHand, resolveKneelingSupportArrangement } from './engine/kneelingSupport.js';
import { ACCESSORY_CATEGORIES, accessoryNoneId, isConcreteAccessory, isHeadWornAudio, blocksHeadWornAudio, splitAccessoryCatalog, migrateAccessoryLocks, normalizeAccessoryConflicts, projectAudioForFraming } from './engine/accessoryPolicy.js';
import database from '../data/database.json' with { type: 'json' };
import { isMinimalCoverageGarmentSource, isMinimalCoverageTop } from './engine/minimalCoverageWardrobe.js';
import { isUnderbustTopFit, resolveUnderbustTopFit, projectUnderbustTopFit } from './engine/underbustTopFit.js';
import { isRetiredOuterwear, resolveOuterwearBase, outerwearFasteners } from './engine/outerwearModel.js';
import { isNewOuterwearStyling, outerwearStylingKind, outerwearStylingAllowsClosed, outerwearStylingConflict, resolveOuterwearStylingSource, projectOuterwearStyling } from './engine/outerwearStyling.js';
import { isFullyClosedOpening, closedInnerLayerIsVisible, PULL_OPEN_HAND_ID } from './engine/outerwearClosure.js';
import { getActionPoseCardById } from '../data/actionPoseCards.js';
import {
  CHARACTER_CARD_LAYER_KEYS,
  getEffectiveCharacterCardWardrobeLayers,
  getCharacterCardOptions,
  getCompatibleHairVariants,
  normalizeCharacterCardVariant,
} from './characterCardLab.js';
import { normalizeRandom } from './engineRandom.js';
import { getCameraControlDisplayLabel } from './page1CameraLabels.js';
import { buildAccessorySummaryText } from './accessorySummary.js';
import {
  addConditionalGarterBeltLayer,
  CONDITIONAL_GARTER_BELT_SUMMARY_LABEL,
  hasConditionalGarterBeltLabels,
} from './engine/conditionalGarterBelt.js';
import {
  COMPOSITION_VISIBILITY_BUCKETS,
  COMPOSITION_VISIBILITY_CONTRACT,
  createCompositionVisibilityProjection,
  shouldProjectPosePart,
  shouldProjectWardrobeRole,
} from './engine/compositionVisibilityContract.js';
import { buildMidjourneyFramingPoseAdaptation } from './engine/midjourneyFramingPoseAdaptation.js';
import {
  projectCharacterProfileSubject,
  projectNormalBodyTypeItem,
  projectSpecialOutfitPersonFragment,
} from './engine/compositionBodyProjection.js';
import {
  createAiPromptSectionModel,
  renderAiPromptSectionModel,
  resolveAiPromptPolicyKey,
} from './engine/aiPromptBudget.js';
import {
  dedupeExactPromptText,
  dedupeRepeatedCommaFragments,
  materializeOutfitColorControls,
} from './engine/promptTextDeduplication.js';
import { materializeOutfitColorBindings } from './engine/outfitColorBindings.js';
import {
  MIDJOURNEY_PARAMETER_CONTRACT,
  normalizeMidjourneyParameterSettings,
} from './engine/midjourneyParameterContract.js';
import { MIDJOURNEY_DESCRIPTION_CONTRACT } from './engine/midjourneyDescriptionContract.js';
import { appendMidjourneyParameterTail, midjourneyFramingAspectRatio, stripMidjourneyParameterTail } from './engine/midjourneyParameterTail.js';
import { CHARACTER_PROFILE_OPTIONS } from './engine/characterProfiles.js';
import {
  DUO_EXPRESSION_OPTIONS,
  DUO_INTERACTION_OPTIONS,
  DUO_POSE_BASE_OPTIONS,
  DUO_POSE_OPTIONS,
} from './engine/duoOptions.js';
import {
  FIXED_COMPOSITION_SHARED_STRUCTURE_EN,
  FIXED_COMPOSITION_SET_OPTIONS,
  FIXED_SET_BACKGROUND_STATE_OPTIONS,
  FIXED_SET_CAPTURE_MODE_OPTIONS,
  FIXED_SET_PERFORMANCE_STATE_OPTIONS,
  FIXED_SET_POSITION_OPTIONS,
  OUTDOOR_FIXED_SET_GROUP_ID,
} from './engine/fixedCompositionOptions.js';
import { createFixedCompositionPromptProjection } from './engine/fixedCompositionPromptProjection.js';
import {
  fixedSetAllowsLensVariation, isStationFixedSet, stationSceneText,
  stationSubjectFacingText, stationViewText,
} from './engine/stationFixedComposition.js';
import {
  isCarriageFixedSet, fixedSetAllowsFramingVariation, resolveCarriageOrbit,
  carriageCameraText, carriageSceneText,
} from './engine/carriageFixedComposition.js';
import { fixedScenePoseLocks } from './engine/fixedScenePose.js';
import {
  createFixedFramingDerivedContext,
  FIXED_FRAMING_DERIVED_PROMPT_PRESETS,
} from './engine/fixedFramingDerivedPrompt.js';
import {
  getRandomMainFramingOptions,
  resolveEdgePortraitCompositionOpening,
} from './engine/fixedFramingMainPrompt.js';
import {
  getRandomOpticalEffectOptions,
} from './engine/opticalEffectMainPrompt.js';
import {
  POSE_COMPOSER_ANCHOR_OPTIONS,
  POSE_COMPOSER_ARRANGEMENT_OPTIONS,
  POSE_COMPOSER_BASE_OPTIONS,
  POSE_COMPOSER_HAND_OPTIONS,
  POSE_COMPOSER_HEAD_OPTIONS,
  POSE_COMPOSER_ORIENTATION_OPTIONS,
  POSE_COMPOSER_PROP_OPTIONS,
} from './engine/poseComposerOptions.js';
import {
  getPoseComposerProjection,
  POSE_COMPOSER_PROJECTION_MODES,
} from './engine/poseComposerProjection.js';
import {
  createPoseComposerCompatibilityContext,
  poseComposerArrangementSupportsRandomContext,
  poseComposerBaseSupportsRandomContext,
  poseComposerHandSupportsRandomContext,
  poseComposerHeadSupportsRandomContext,
  poseComposerOptionRandomEligibleForBase,
  poseComposerOptionRandomEligibleForOrientation,
  poseComposerPropSupportsRandomContext,
  poseComposerOptionVisibleForOrientation,
} from './engine/poseComposerCompatibility.js';
import {
  applySupineSceneOverride,
  isSupinePoseSelection,
  normalizeSpecifiedActionSceneRestore,
} from './engine/poseScenePolicy.js';
import { createPromptSectionModel } from './engine/promptModel.js';
import { createEngineRuntimeResolver, deepFreezeRuntime } from './engine/runtimeCache.js';
import { createSelectionSnapshot } from './engine/selectionSchema.js';
import { effectiveSubjectFraming, isSubjectFramingAvailable, isSubjectSizePausedForCloseWormEye, normalizeSubjectFraming, subjectFramingPrompt } from './engine/subjectFraming.js';
import { resolveOutdoorWall, isOutdoorWall, resolveWallColor } from './engine/outdoorWalls.js';
import { isLawsonLocation, lawsonPositionClause, resolveLawsonScenePosition } from './engine/lawsonScenePosition.js';
import { createZImageTurboPromptSectionModel } from './engine/zImageTurboPromptContract.js';
import { buildZImageOnLocationCapture } from './engine/zImageOnLocationCapture.js';
import {
  buildZImageVisibleTextSentence,
  normalizeZImageVisibleTextSettings,
} from './engine/zImageVisibleText.js';
import {
  buildZImageTurboCameraGeometry,
  buildZImageTurboSidePoseDepth,
  getZImageTurboCameraProjectionFlags,
} from './engine/zImageTurboCameraGeometry.js';
import { projectZImageDirectionalSource } from './engine/zImageSceneDirection.js';
import { appendZImageUpperScene } from './engine/zImageUpperScene.js';
import { selectZImageSceneDetails } from './engine/zImageSceneDetailPriority.js';
import { resolveAmbientLightDescription, renderAmbientLightDescription } from './engine/ambientLightDescriptions.js';
import { buildWeatherAmbientText, resolveWeatherStateId } from './engine/weatherState.js';
import { projectGptSceneLightingModel } from './engine/gptSceneVisibility.js';
import { buildZImageFullBodyCamera } from './engine/zImageFullBodyCamera.js';
import { buildCloseWormEyeText } from './engine/closeWormEye.js';
import { composeGptCameraSpatial } from './engine/gptCameraSpatial.js';
import { buildBathroomVanityMirrorReflectionText } from './engine/bathroomVanityMirrorReflection.js';

export { createSeededRandom } from './engineRandom.js';

const ORDINARY_SINGLE_IDENTITY = 'A 20s seductive stunning adult Japanese or Korean woman';

const SUBJECT_COUNT_OPTIONS = [
  // 2026-10-14: ethnicity moved to Facial Features; old text stays importable.
  // 2026-10-17: an unset face renders the Japanese default (engine/defaultEthnicity.js).
  { id: '1', zh: '1 位', en: 'one 20-year-old adult woman', count: 1, meta: { legacyPromptAliases: ['one 20-year-old Japanese or Korean female portrait subject', 'one 20-year-old adult Japanese woman', ORDINARY_SINGLE_IDENTITY] } },
  { id: '2', zh: '2 位', en: 'two 20-year-old adult women', count: 2, meta: { legacyPromptAliases: ['two 20-year-old Japanese or Korean female portrait subjects', 'two 20-year-old adult Japanese women'] } },
];

const CHARACTER_EXPRESSION_CATEGORY = '表情 (Facial Expression)';
const LEGACY_CHARACTER_EXPRESSION_CATEGORY = legacyMappings.constants.LEGACY_CHARACTER_EXPRESSION_CATEGORY.value;
const HAIR_STYLING_STATE_CATEGORY = '髮絲整理狀態 (Hair Styling State)';
const HAIR_STYLING_STATE_DEFAULT_ID = 'character:髮絲整理狀態-hair-styling-state:柔順自然:0';

function ordinarySingleIdentity(context) {
  return shouldUseFixedNormalSingleSubjectLead(context) && !context.characterProfilePrompt
    && !context.importedCapturePerson ? ORDINARY_SINGLE_IDENTITY : '';
}

const FIXED_SINGLE_NORMAL_SUBJECT_SENTENCE = 'A 20-year-old seductive stunning adult woman.';
const MIDJOURNEY_FIXED_SINGLE_NORMAL_SUBJECT_LEAD = 'A 20-year-old seductive stunning adult woman.';

const IMAGE_TYPE_PRESET_OPTIONS = [
  {
    id: 'photorealistic-photo',
    zh: '寫實攝影',
    en: 'Create a photorealistic editorial portrait',
    gptDuo: 'Create a photorealistic editorial portrait of two women in a real-world photography style',
    zImageLead: 'Create a photorealistic editorial portrait of',
    zImageDuo: 'Create a photorealistic editorial portrait of two women in a real-world photography style',
    aiLead: '',
    aiDuo: 'Create a photorealistic editorial portrait in a real-world photography style. The main characters are two stunning seductive 20-year-old adult women.',
  },
  {
    id: 'fashion-advertising',
    zh: '時尚廣告',
    en: 'Create a premium fashion advertising image with modern luxury art direction, refined styling presence, and polished commercial fashion finish',
    gptDuo: 'Create a premium fashion advertising image of two women with modern luxury art direction, refined styling presence, and polished commercial fashion finish',
    zImageLead: 'Create a premium fashion advertising image of',
    zImageDuo: 'Create a premium fashion advertising image of two women with modern luxury art direction and polished commercial fashion finish',
    aiLead: 'premium fashion advertising image',
    aiDuo: 'Create a premium fashion advertising image in a polished commercial fashion style. The main characters are two stunning seductive 20-year-old adult women.',
  },
  {
    id: 'watercolor-illustration',
    zh: '水彩插畫',
    en: 'Create a watercolor portrait illustration with soft hand-painted washes, delicate pigment texture, refined editorial character styling, and finished illustration direction',
    gptDuo: 'Create a watercolor portrait illustration of two women with soft hand-painted washes, delicate pigment texture, refined editorial character styling, and finished illustration direction',
    zImageLead: 'Create a watercolor portrait illustration of',
    zImageDuo: 'Create a watercolor portrait illustration of two women with soft hand-painted washes and refined editorial character styling',
    aiLead: 'watercolor portrait illustration',
    aiDuo: 'Create a watercolor portrait illustration with soft hand-painted washes. The main characters are two stunning seductive 20-year-old adult women.',
  },
  {
    id: 'oil-painting',
    zh: '油畫肖像',
    en: 'Create an oil painting portrait with layered brushwork, tactile painted surface, refined portrait styling, and gallery-quality finished image direction',
    gptDuo: 'Create an oil painting portrait of two women with layered brushwork, tactile painted surface, refined portrait styling, and gallery-quality finished image direction',
    zImageLead: 'Create an oil painting portrait of',
    zImageDuo: 'Create an oil painting portrait of two women with layered brushwork and gallery-quality finished image direction',
    aiLead: 'oil painting portrait',
    aiDuo: 'Create an oil painting portrait with layered brushwork and tactile painted surface. The main characters are two stunning seductive 20-year-old adult women.',
  },
  {
    id: 'fashion-illustration',
    zh: '時尚插畫',
    en: 'Create a fashion illustration with elegant drawn lines, stylized editorial proportions, refined clothing presentation, and polished magazine illustration direction',
    gptDuo: 'Create a fashion illustration of two women with elegant drawn lines, stylized editorial proportions, refined clothing presentation, and polished magazine illustration direction',
    zImageLead: 'Create a fashion illustration of',
    zImageDuo: 'Create a fashion illustration of two women with elegant drawn lines and refined clothing presentation',
    aiLead: 'fashion illustration',
    aiDuo: 'Create a fashion illustration with elegant drawn lines and refined clothing presentation. The main characters are two stunning seductive 20-year-old adult women.',
  },
  {
    id: 'pastel-illustration',
    zh: '粉彩插畫',
    en: 'Create a pastel illustration portrait with soft powdery color texture, gentle blended edges, delicate hand-rendered surface, and refined romantic character styling',
    gptDuo: 'Create a pastel illustration portrait of two women with soft powdery color texture, gentle blended edges, delicate hand-rendered surface, and refined romantic character styling',
    zImageLead: 'Create a pastel illustration portrait of',
    zImageDuo: 'Create a pastel illustration portrait of two women with soft powdery color texture and refined romantic character styling',
    aiLead: 'pastel illustration portrait',
    aiDuo: 'Create a pastel illustration portrait with soft powdery color texture. The main characters are two stunning seductive 20-year-old adult women.',
  },
];

const EUROPEAN_KNIGHT_MJ_PROMPT_BY_BUCKET = Object.freeze({
  [COMPOSITION_VISIBILITY_BUCKETS.UNCONSTRAINED]: 'a realistic female medieval European knight, articulated polished plate armor over chainmail, sculpted breastplate and armored waist, curved hip faulds, fitted armored sleeves, worn steel surfaces, leather straps, padded gambeson edges, simple cloak, longsword at the side, practical plate construction, documentary-real material detail, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.FIXED_COMPOSITION]: 'a realistic female medieval European knight, articulated polished plate armor over chainmail, sculpted breastplate and armored waist, curved hip faulds, fitted armored sleeves, worn steel surfaces, leather straps, padded gambeson edges, simple cloak, longsword at the side, practical plate construction, documentary-real material detail, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.FACE_DETAIL]: 'a realistic female medieval European knight, realistic human face, polished plate armor over chainmail at the shoulders, documentary-real material detail, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.HEAD_SHOULDERS]: 'a realistic female medieval European knight, realistic human face, polished plate armor over chainmail at the shoulders, fitted armored sleeves, worn steel surfaces, documentary-real material detail, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP]: 'a realistic female medieval European knight, polished plate armor over chainmail, sculpted breastplate with clear torso contour, fitted armored sleeves, worn steel surfaces, leather straps, documentary-real material detail, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST]: 'a realistic female medieval European knight, polished plate armor over chainmail, sculpted breastplate, narrowed armored waist, curved hip faulds, fitted armored sleeves, worn steel surfaces, leather straps, documentary-real material detail, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.COWBOY_KNEE]: 'a realistic female medieval European knight, articulated polished plate armor over chainmail, sculpted breastplate and armored waist, curved hip faulds, fitted armored sleeves, worn steel surfaces, leather straps, padded gambeson edges, longsword at the side, practical plate construction, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.FULL_BODY]: 'a realistic female medieval European knight, articulated polished plate armor over chainmail, sculpted breastplate and armored waist, curved hip faulds, fitted armored sleeves, worn steel surfaces, leather straps, padded gambeson edges, simple cloak, longsword at the side, practical plate construction, documentary-real material detail, live-action photographic realism',
});

const createSkeletonMjPromptByBucket = ({ tone, material, presence }) => Object.freeze({
  [COMPOSITION_VISIBILITY_BUCKETS.UNCONSTRAINED]: `an unknown skeletal figure, complete human skeleton with realistic anatomical proportions, visible skull, ribcage, spine, pelvis, hands, and feet, articulated joints, realistic joint spacing, ${tone}, ${material}, human-scale physical photographic presence, ${presence}`,
  [COMPOSITION_VISIBILITY_BUCKETS.FIXED_COMPOSITION]: `an unknown skeletal figure, complete human skeleton with realistic anatomical proportions, visible skull, ribcage, spine, pelvis, hands, and feet, articulated joints, realistic joint spacing, ${tone}, ${material}, human-scale physical photographic presence, ${presence}`,
  [COMPOSITION_VISIBILITY_BUCKETS.FACE_DETAIL]: `an unknown skeletal figure, anatomically realistic human skull with natural proportions, ${tone}, ${material}, ${presence}`,
  [COMPOSITION_VISIBILITY_BUCKETS.HEAD_SHOULDERS]: `an unknown skeletal figure, anatomically realistic skull with articulated shoulder bones, ${tone}, ${material}, ${presence}`,
  [COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP]: `an unknown skeletal figure, anatomically realistic skull, upper ribcage, and articulated shoulder joints, ${tone}, ${material}, ${presence}`,
  [COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST]: `an unknown skeletal figure, anatomically realistic skull, ribcage, spine, and pelvis, articulated joints, ${tone}, ${material}, ${presence}`,
  [COMPOSITION_VISIBILITY_BUCKETS.COWBOY_KNEE]: `an unknown skeletal figure, anatomically realistic skull, ribcage, spine, pelvis, and knee joints, articulated joints, ${tone}, ${material}, ${presence}`,
  [COMPOSITION_VISIBILITY_BUCKETS.FULL_BODY]: `an unknown skeletal figure, complete human skeleton with realistic anatomical proportions, visible skull, ribcage, spine, pelvis, hands, and feet, articulated joints, realistic joint spacing, ${tone}, ${material}, human-scale physical photographic presence, ${presence}`,
});

const BLACK_SKELETON_MJ_PROMPT_BY_BUCKET = createSkeletonMjPromptByBucket({
  tone: 'dark blue-black bone tone with subtle cool blue highlights',
  material: 'dry matte porous bone surface',
  presence: 'surreal but grounded live-action realism',
});

const WHITE_SKELETON_MJ_PROMPT_BY_BUCKET = createSkeletonMjPromptByBucket({
  tone: 'warm ivory bone tone with aged off-white bone surface and subtle beige porous texture',
  material: 'dry matte material finish',
  presence: 'quiet anomalous physical presence, grounded live-action realism',
});

const SENGOKU_SAMURAI_MJ_PROMPT_BY_BUCKET = Object.freeze({
  [COMPOSITION_VISIBILITY_BUCKETS.UNCONSTRAINED]: 'a refined female Japanese Sengoku-era samurai warrior, vivid polished lacquered lamellar armor with fine cord lacing, sculpted cuirass, narrowed waist plates, layered kusazuri armor skirt, shoulder guards, wearing an elegant kabuto helmet, sheathed katana and wakizashi, documentary-real material detail, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.FIXED_COMPOSITION]: 'a refined female Japanese Sengoku-era samurai warrior, vivid polished lacquered lamellar armor with fine cord lacing, sculpted cuirass, narrowed waist plates, layered kusazuri armor skirt, shoulder guards, wearing an elegant kabuto helmet, sheathed katana and wakizashi, documentary-real material detail, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.FACE_DETAIL]: 'a refined female Japanese Sengoku-era samurai warrior, noble bearing, vivid polished lacquered lamellar armor, sculpted upper cuirass, wearing an elegant kabuto helmet, refined metal fittings, documentary-real live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.HEAD_SHOULDERS]: 'a refined female Japanese Sengoku-era samurai warrior, noble bearing, vivid polished lacquered lamellar armor, sculpted upper cuirass, wearing an elegant kabuto helmet, refined metal fittings, documentary-real live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP]: 'a refined female Japanese Sengoku-era samurai warrior, vivid polished lacquered lamellar armor with fine cord lacing, sculpted upper cuirass, shoulder guards, wearing an elegant kabuto helmet, refined clan-quality metal fittings, documentary-real live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST]: 'a refined female Japanese Sengoku-era samurai warrior, vivid polished lacquered lamellar armor with fine cord lacing, sculpted cuirass, narrowed waist plates, shoulder guards, wearing an elegant kabuto helmet, sheathed katana, documentary-real material detail, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.COWBOY_KNEE]: 'a refined female Japanese Sengoku-era samurai warrior, vivid polished lacquered lamellar armor with fine cord lacing, sculpted cuirass, narrowed waist plates, layered kusazuri armor skirt, shoulder guards, wearing an elegant kabuto helmet, sheathed katana, documentary-real material detail, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.FULL_BODY]: 'a refined female Japanese Sengoku-era samurai warrior, vivid polished lacquered lamellar armor with fine cord lacing, sculpted cuirass, narrowed waist plates, layered kusazuri armor skirt, shoulder guards, wearing an elegant kabuto helmet, sheathed katana and wakizashi, documentary-real material detail, live-action photographic realism',
});

const FEMALE_ANDROID_MJ_PROMPT_BY_BUCKET = Object.freeze({
  [COMPOSITION_VISIBILITY_BUCKETS.UNCONSTRAINED]: 'a near-human female android, realistic human face with subtle facial panel seams, pale synthetic skin-like shell, glossy white and champagne-gold mechanical plates, elegant mechanical linework, black precision joints, fine micro-panel divisions, selective luminous circuit accents, sensual high-fashion cyborg presence, realistic robotics and live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.FIXED_COMPOSITION]: 'a near-human female android, realistic human face with subtle facial panel seams, pale synthetic skin-like shell, glossy white and champagne-gold mechanical plates, elegant mechanical linework, black precision joints, fine micro-panel divisions, selective luminous circuit accents, sensual high-fashion cyborg presence, realistic robotics and live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.FACE_DETAIL]: 'a near-human female android, realistic human face with subtle facial panel seams across the cheeks and temples, pale synthetic skin-like shell, refined white and champagne-gold facial and neck details, realistic robotics and live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.HEAD_SHOULDERS]: 'a near-human female android, realistic human face with subtle facial panel seams, pale synthetic skin-like shell, glossy white and champagne-gold shoulder plates, black precision shoulder joints, refined mechanical linework, high-fashion cyborg presence, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP]: 'a near-human female android, realistic human face with subtle facial panel seams, pale synthetic skin-like shell, glossy white and champagne-gold shoulder and chest plates, black precision joints at the shoulders and elbows, refined mechanical linework, selective luminous circuit accents, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST]: 'a near-human female android, realistic human face with subtle facial panel seams, pale synthetic skin-like shell, glossy white and champagne-gold torso plates, black precision joints at the shoulders, elbows, and waist, fine micro-panel divisions, selective luminous circuit accents, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.COWBOY_KNEE]: 'a near-human female android, realistic human face with subtle facial panel seams, pale synthetic skin-like shell, glossy white and champagne-gold torso and hip plates, black precision joints at the shoulders, elbows, waist, hips, and knees, fine micro-panel divisions, selective luminous circuit accents, live-action photographic realism',
  [COMPOSITION_VISIBILITY_BUCKETS.FULL_BODY]: 'a near-human female android, realistic human face with subtle facial panel seams, pale synthetic skin-like shell, glossy white and champagne-gold mechanical plates, elegant mechanical linework, black precision joints from neck to ankles, fine micro-panel divisions, selective luminous circuit accents, sensual high-fashion cyborg presence, realistic robotics and live-action photographic realism',
});

const SPECIAL_SUBJECT_OPTIONS = [
  {
    id: 'none',
    zh: '全無',
    en: '',
    desc: 'Use the normal character setup instead of a dedicated special subject.',
    meta: { tags: ['none'] },
  },
  {
    id: 'skeleton',
    zh: '黑骷髏',
    en: 'a full-body unknown skeletal figure, complete human skeleton with realistic anatomical proportions, visible skull ribcage spine pelvis hands and feet, articulated joints, realistic joint spacing, dark blue-black bone tone, subtle cool blue highlights, dry matte porous bone surface, human-scale physical photographic presence, surreal but grounded live-action realism',
    count: 1,
    specialSubject: 'skeleton',
    skeletonToneZh: '深藍黑骨色',
    mjPromptByBucket: BLACK_SKELETON_MJ_PROMPT_BY_BUCKET,
  },
  {
    id: 'white-skeleton',
    zh: '白骷髏',
    en: 'a full-body unknown skeletal figure, complete human skeleton with realistic anatomical proportions, visible skull ribcage spine pelvis hands and feet, articulated joints, realistic joint spacing, warm ivory bone tone, aged off-white bone surface, subtle beige porous texture, dry matte material finish, quiet anomalous physical photographic presence',
    count: 1,
    specialSubject: 'skeleton',
    skeletonToneZh: '米白骨色',
    mjPromptByBucket: WHITE_SKELETON_MJ_PROMPT_BY_BUCKET,
  },
  {
    id: 'sengoku-samurai',
    zh: '日本戰國武士',
    en: 'a refined female Japanese Sengoku-era samurai warrior from a noble aristocratic house as the single main subject, well-groomed noble bearing, clean polished layered lamellar armor reshaped for a feminine bust-waist-hip silhouette, one model-decided vivid main armor color chosen from brilliant red, royal blue, pure white, emerald green, or glossy reflective lacquer black, glossy lacquered plates with fine cord lacing, sculpted cuirass, narrowed waist plates, hip-aware kusazuri armor skirt, shoulder guards, armored sleeves, pristine silk lacing, elegant period waist sash, kabuto helmet either worn on the head or held in one hand, let the image model decide the helmet placement, sheathed katana and wakizashi, ornate clan-quality metal fittings, meticulously maintained materials, practical physical construction, documentary-real armor detail, live-action photographic realism, a noble historical warrior standing naturally in the present-day world',
    count: 1,
    specialSubject: 'historical-warrior',
    specialToneZh: '名門戰國女武士甲冑',
    mjPromptByBucket: SENGOKU_SAMURAI_MJ_PROMPT_BY_BUCKET,
  },
  {
    id: 'european-knight',
    zh: '歐洲騎士',
    en: 'a realistic female medieval European knight as the single main subject, articulated polished plate armor over chainmail reshaped for a feminine bust-waist-hip silhouette, sculpted breastplate with clear torso contour, narrowed armored waist, curved hip faulds, fitted armored sleeves, worn steel surfaces, leather straps, padded gambeson edges, simple cloak, longsword at the side, practical plate construction, documentary-real material detail, live-action photographic realism, a medieval knight standing naturally in the present-day world',
    count: 1,
    specialSubject: 'historical-warrior',
    specialToneZh: '中世紀女騎士板甲',
    mjPromptByBucket: EUROPEAN_KNIGHT_MJ_PROMPT_BY_BUCKET,
  },
  {
    id: 'female-android',
    zh: '女性人形機器人',
    en: 'a near-human female android as the single main subject, realistic human female head and face, natural facial proportions with subtle facial panel lines and small embedded mechanical seams across the cheeks and temples, elegant feminine body proportions with sculpted bust-waist-hip contours, smooth pale synthetic skin-like shell mixed with glossy white and champagne-gold mechanical plates, elegant mechanical linework and block-like armor structures across the body, black precision mechanical joint structures at the neck shoulders elbows wrists waist hips knees and ankles, fine actuator seams and micro-panel divisions following the torso arms and legs, refined luminous circuit accents in selected seams, realistic robotics and synthetic material construction, sensual high-fashion cyborg presence, human-scale physical realism',
    count: 1,
    specialSubject: 'android',
    specialToneZh: '近真人機械女性',
    mjPromptByBucket: FEMALE_ANDROID_MJ_PROMPT_BY_BUCKET,
  },
];


const CHARACTER_PROFILE_CONTROL_ORDER = [
  'character-rika',
  'character-48g',
  'character-philippa',
  'character-lily',
  'character-hinata',
  'character-rin',
  'character-sakura',
  'character-sui',
  'character-yuri',
  'character-hina',
  'character-yuna',
  'character-eleanor',
  'character-olivia',
  'character-jiwoo',
  'character-chihiro',
  'character-koto',
  'character-mei',
  'character-rei',
  'character-amy',
  'character-jiyoo',
  'character-yui',
  'character-nana',
  'character-emily',
  'character-shiori',
  'character-natsuki',
  'character-minji',
  'character-manami',
  'character-grace',
  'character-kaori',
  'character-soyeon',
  'character-bora',
  'character-seulgi',
  'character-miku',
];

const CHARACTER_PROFILE_CONTROL_OPTIONS = [
  CHARACTER_PROFILE_OPTIONS.find((option) => option.id === 'none'),
  ...CHARACTER_PROFILE_CONTROL_ORDER
    .map((id) => CHARACTER_PROFILE_OPTIONS.find((option) => option.id === id))
    .filter(Boolean),
].filter(Boolean);

const ALL_DEDICATED_SUBJECT_OPTIONS = [
  ...SPECIAL_SUBJECT_OPTIONS,
  ...CHARACTER_PROFILE_OPTIONS.filter((option) => option.id !== 'none'),
];

const ASPECT_RATIO_POOL = [
  { id: '1:1', zh: '1:1 正方形', en: '1:1' },
  { id: '4:5', zh: '4:5 社群貼文', en: '4:5' },
  { id: '3:4', zh: '3:4 直向人像', en: '3:4', legacyIds: ['2:3'] },
  { id: '9:16', zh: '9:16 手機直式', en: '9:16' },
  { id: '4:3', zh: '4:3 Classic', en: '4:3' },
  { id: '16:9', zh: '16:9 寬螢幕', en: '16:9' },
];
const DEFAULT_ASPECT_RATIO = ASPECT_RATIO_POOL[1];
const ASPECT_RATIO_OPTIONS = [
  { id: 'random', zh: '隨機', en: 'random aspect ratio', random: true },
  { id: 'none', zh: '全無', en: '', meta: { tags: ['none'] } },
  ...ASPECT_RATIO_POOL,
];


const GARMENT_COLOR_OPTIONS = [
  { id: 'none', zh: '全無', en: 'none' },
  { id: 'black', zh: '黑色', en: 'black' },
  { id: 'white', zh: '白色', en: 'white' },
  { id: 'dark-grey', zh: '深灰色', en: 'dark grey' },
  { id: 'light-grey', zh: '淺灰色', en: 'light grey' },
  { id: 'off-white', zh: '米白色', en: 'off-white' },
  { id: 'dark-brown', zh: '深棕色', en: 'dark brown' },
  { id: 'light-brown', zh: '淺棕色', en: 'light brown' },
  { id: 'red', zh: '紅色', en: 'red' },
  { id: 'bright-red', zh: '亮紅色', en: 'bright red' },
  { id: 'neon-red', zh: '螢光紅色', en: 'neon red' },
  { id: 'pink', zh: '粉紅色', en: 'pink' },
  { id: 'light-blue', zh: '淡藍色', en: 'light blue' },
  { id: 'dark-blue', zh: '深藍色', en: 'dark blue' },
  { id: 'royal-blue', zh: '寶藍色', en: 'royal blue' },
  { id: 'neon-blue', zh: '螢光藍色', en: 'neon blue' },
  { id: 'light-green', zh: '淺綠色', en: 'light green' },
  { id: 'dark-green', zh: '深綠色', en: 'dark green' },
  { id: 'olive-green', zh: '軍綠色', en: 'olive green' },
  { id: 'neon-green', zh: '螢光綠色', en: 'neon green' },
  { id: 'goose-yellow', zh: '鵝黃色', en: 'soft yellow' },
  { id: 'neon-yellow', zh: '螢光黃色', en: 'neon yellow' },
  {
    id: 'multicolor-horizontal-stripes',
    zh: '彩色橫條紋',
    en: 'bold multicolored horizontal stripes, wide stripe bands, clearly separated random colors',
    meta: {
      legacyPromptAliases: [
        'bold multicolored horizontal stripes, wide stripe bands, and clearly separated random colors',
      ],
      wearableColorSyntax: {
        placement: 'suffix',
        relation: 'patterned with',
        detail: 'bold multicolored horizontal stripes, wide stripe bands, and clearly separated random colors',
      },
    },
  },
  { id: 'silver', zh: '銀色', en: 'silver' },
  {
    id: 'mirror-chrome-silver',
    zh: '鏡面鉻銀',
    en: 'mirror-chrome silver, highly polished scene-reflective surface with crisp environment reflections',
    meta: {
      legacyPromptAliases: [
        'mirror-chrome silver with a highly polished scene-reflective surface and crisp environment reflections',
      ],
      wearableColorSyntax: {
        placement: 'suffix',
        relation: 'finished in',
        prefix: 'mirror-chrome silver',
        detail: 'a highly polished scene-reflective surface and crisp environment reflections',
      },
    },
  },
  { id: 'gold', zh: '金色', en: 'gold' },
];

const LAYER_COLOR_OPTIONS = [
  { id: 'none', zh: '全無', en: 'none' },
  { id: 'black', zh: '黑色', en: 'black' },
  { id: 'white', zh: '白色', en: 'white' },
  { id: 'off-white', zh: '米白色', en: 'off-white' },
  { id: 'dark-grey', zh: '深灰色', en: 'dark grey' },
  { id: 'light-grey', zh: '淺灰色', en: 'light grey' },
  { id: 'dark-brown', zh: '深棕色', en: 'dark brown' },
  { id: 'light-brown', zh: '淺棕色', en: 'light brown' },
  { id: 'dark-blue', zh: '深藍色', en: 'dark blue' },
  { id: 'bright-blue', zh: '亮藍色', en: 'bright blue' },
  { id: 'burgundy', zh: '酒紅色', en: 'burgundy' },
  { id: 'red', zh: '紅色', en: 'red' },
  { id: 'bright-red', zh: '亮紅色', en: 'bright red' },
  { id: 'neon-red', zh: '螢光紅色', en: 'neon red' },
  { id: 'tiffany-aqua', zh: '蒂芬妮綠', en: 'tiffany aqua' },
  { id: 'neon-green', zh: '螢光綠色', en: 'neon green' },
  { id: 'neon-pink', zh: '螢光粉紅色', en: 'neon pink' },
  { id: 'neon-blue', zh: '螢光藍色', en: 'neon blue' },
  { id: 'neon-yellow', zh: '螢光黃色', en: 'neon yellow' },
  { id: 'silver', zh: '銀色', en: 'silver' },
  { id: 'gold', zh: '金色', en: 'gold' },
];

const TOP_FIT_OPTIONS = [
  { id: 'none', zh: '全無', en: '', meta: { tags: ['none'] } },
  { id: 'standard', zh: '正常', en: 'standard upper-body cut' },
  { id: 'fitted', zh: '合身', en: 'fitted upper-body cut following the garment shape' },
  { id: 'tight', zh: '緊身', en: 'tight body-skimming upper-body fit' },
  { id: 'oversized', zh: 'oversize', en: 'oversized upper-body proportion with roomy shoulders and body' },
  { id: 'underbust-tight', zh: '短版緊身', en: 'underbust-cropped tight fit, hem ending just below the bust', meta: { randomEligible: false, topFit: { length: 'underbust', fit: 'tight' } } },
  { id: 'underbust-fitted', zh: '短版合身', en: 'underbust-cropped fitted cut, hem ending just below the bust', meta: { randomEligible: false, topFit: { length: 'underbust', fit: 'fitted' } } },
];

const TOP_STYLING_OPTIONS = [
  { id: 'none', zh: '全無', en: '', meta: { tags: ['none'] } },
  { id: 'standard', zh: '正常穿著', en: 'top worn in a standard natural position' },
  { id: 'tucked', zh: '紮入下身', en: 'top hem tucked neatly into the bottoms' },
  { id: 'half-tucked', zh: '半紮', en: 'front hem half-tucked into the bottoms' },
  { id: 'untucked', zh: '自然放出', en: 'top hem worn naturally loose over the waistband' },
  { id: 'knot-tied', zh: '下擺打結', en: 'front hem tied into a compact knot below the waist' },
  { id: 'hem-overlap', zh: '衣襬遮住部分下身', en: 'worn untucked, its hem draping naturally over the waistband and upper portion of the lower garment, partially concealing it while leaving the remaining fabric visible below', meta: { randomEligible: false } },
];

const BOTTOM_FIT_OPTIONS = [
  { id: 'none', zh: '全無', en: '', meta: { tags: ['none'] } },
  { id: 'standard', zh: '正常', en: 'standard lower-body proportion' },
  { id: 'fitted', zh: '合身', en: 'fitted lower-body line following the garment shape' },
  { id: 'tight', zh: '緊身', en: 'tight body-skimming lower-body fit' },
  { id: 'wide', zh: '寬版', en: 'wide-leg volume with a broad lower-body opening' },
];

const FRONT_WAIST_OPENING = 'waist button undone and front zipper slightly lowered';
const BOTTOM_RISE_OPTIONS = [
  { id: 'none', zh: '全無', en: '', meta: { tags: ['none'] } },
  { id: 'high-rise', zh: '高腰', en: 'high-rise waistband sitting above the natural waist' },
  { id: 'mid-rise', zh: '正常腰線', en: 'mid-rise waistband sitting at the natural waist' },
  { id: 'low-rise', zh: '低腰', en: 'low-rise waistband sitting on the hips' },
  { id: 'ultra-low-rise', zh: '超低腰', en: 'ultra-low-rise waistband sitting very low on the hips' },
  { id: 'unbuttoned-slightly-unzipped', zh: '扣子解開拉鏈微開', en: `${FRONT_WAIST_OPENING}, relaxed loosened waistband styling, still worn securely on the hips` },
];

// These three synthetic controls have no catalog row. Bind the projection
// directly to their owning English text, leaving the controls unchanged.
const stylingSources = [
  ...TOP_STYLING_OPTIONS.filter(({ id }) => ['half-tucked', 'knot-tied'].includes(id)).map(({ id, en }) => ({
    stableId: 'wardrobe:上身穿法-top-styling:' + id, en,
    garmentStructure: { layer: 'styling', region: 'torso', location: 'front' },
  })),
  ...BOTTOM_RISE_OPTIONS.filter(({ id }) => id === 'unbuttoned-slightly-unzipped').map(({ id, en }) => ({
    stableId: 'wardrobe:下身腰線-bottom-rise:' + id, en,
    garmentStructure: { layer: 'rise', region: 'pelvis',
      features: [{ type: 'fastener', location: 'front', text: FRONT_WAIST_OPENING }] },
  })),
];

const LEGWEAR_COLOR_OPTIONS = [
  { id: 'none', zh: '全無', en: 'none' },
  { id: 'black', zh: '黑色', en: 'black' },
  { id: 'white', zh: '白色', en: 'white' },
  { id: 'off-white', zh: '米白色', en: 'off-white' },
  { id: 'dark-grey', zh: '深灰色', en: 'dark grey' },
  { id: 'light-grey', zh: '淺灰色', en: 'light grey' },
  { id: 'dark-brown', zh: '深棕色', en: 'dark brown' },
  { id: 'light-brown', zh: '淺棕色', en: 'light brown' },
  { id: 'dark-blue', zh: '深藍色', en: 'dark blue' },
  { id: 'red', zh: '紅色', en: 'red' },
  { id: 'pink', zh: '粉紅色', en: 'pink' },
  { id: 'colorful', zh: '彩色', en: 'colorful' },
];

const ADDITIONAL_SHARED_COLOR_OPTIONS = [
  { id: 'blue', zh: '藍色', en: 'blue' },
  { id: 'orange', zh: '橘色', en: 'orange' },
  { id: 'yellow', zh: '黃色', en: 'yellow' },
  { id: 'green', zh: '綠色', en: 'green' },
  { id: 'mint-green', zh: '薄荷綠', en: 'mint green' },
  { id: 'cyan', zh: '青色', en: 'cyan' },
  { id: 'purple', zh: '紫色', en: 'purple' },
  { id: 'lavender', zh: '淡紫色', en: 'lavender' },
  { id: 'beige', zh: '米色', en: 'beige' },
  { id: 'coral', zh: '珊瑚色', en: 'coral' },
];

const SHARED_COLOR_OPTIONS = Array.from(new Map([
  ...GARMENT_COLOR_OPTIONS,
  ...LAYER_COLOR_OPTIONS,
  ...LEGWEAR_COLOR_OPTIONS,
  ...ADDITIONAL_SHARED_COLOR_OPTIONS,
].map((option) => [option.id, option])).values());

const OUTFIT_PRESET_EXTRA_COLOR_OPTIONS = [
  { id: 'black-white', zh: '黑白', en: 'black and white' },
  { id: 'black-red', zh: '黑紅', en: 'black and red' },
  { id: 'white-red', zh: '白紅', en: 'white and red' },
];

const OUTFIT_PRESET_PRIMARY_MATERIAL_OPTIONS = [
  {
    id: 'glossy-black-latex',
    zh: '亮面黑色乳膠',
    en: 'glossy black latex',
    meta: { primaryMaterial: true, primaryOnly: true },
  },
  {
    id: 'glossy-skin-tone-latex',
    zh: '亮面膚色乳膠',
    en: 'glossy skin-tone latex',
    meta: { primaryMaterial: true, primaryOnly: true },
  },
];

const OUTFIT_PRESET_COLOR_OPTIONS = [
  ...SHARED_COLOR_OPTIONS,
  ...OUTFIT_PRESET_EXTRA_COLOR_OPTIONS,
  ...OUTFIT_PRESET_PRIMARY_MATERIAL_OPTIONS,
];

const OUTFIT_PRESET_CONTRAST_COLOR_OPTIONS = OUTFIT_PRESET_COLOR_OPTIONS.filter(
  (option) => option.meta?.primaryOnly !== true,
);

const OUTFIT_PRESET_LOCKED_PALETTE_OPTIONS = [
  { id: 'none', zh: '全無', en: 'none' },
  { id: 'metallic-gold', zh: '金屬金', en: 'metallic gold' },
  { id: 'metallic-silver', zh: '金屬銀', en: 'metallic silver' },
  { id: 'classic-black-trim', zh: '經典黑色細節', en: 'classic black trim' },
  { id: 'classic-white-apron', zh: '經典白圍裙', en: 'classic white apron' },
  { id: 'classic-white-cuff-collar', zh: '經典白領圈袖口', en: 'classic white cuffs and collar' },
  { id: 'classic-school-navy-trim', zh: '經典制服深藍飾線', en: 'classic school navy trim' },
];

const COMPLETE_LOOK_PALETTE_OPTIONS = [
  { id: 'none', zh: '全無', en: 'none' },
  { id: 'black-white-cool', zh: '黑白灰冷調', en: 'black, white, and cool gray color family' },
  { id: 'black-red-street', zh: '黑紅街頭', en: 'black-and-red street color family' },
  { id: 'deep-denim', zh: '深藍丹寧', en: 'deep indigo denim color family' },
  { id: 'cream-neutral', zh: '奶油米白', en: 'cream, ivory, and soft neutral color family' },
  { id: 'pink-sweet-cool', zh: '粉色甜酷', en: 'soft pink sweet-cool color family with dark accent balance' },
  { id: 'brown-vintage', zh: '棕色復古', en: 'brown, camel, and vintage tan color family' },
  { id: 'silver-metallic', zh: '銀灰金屬', en: 'silver, graphite, and metallic gray color family' },
  { id: 'green-utility', zh: '綠灰工裝', en: 'olive green, sage, and utility gray color family' },
  { id: 'yellow-orange-bright', zh: '黃橘亮色', en: 'yellow, orange, and bright warm color family' },
];

const TOP_BOTTOM_PALETTE_SWATCH_HEX = {
  'arctic knight': '#f1f0e8',
  'berry red': '#b7133f',
  black: '#000000',
  'black noir': '#151217',
  'black wave': '#18141d',
  'blackwater core': '#111719',
  blush: '#f4a9ad',
  'blue grey': '#8a9aac',
  brown: '#7a4f2f',
  burgundy: '#800020',
  champagne: '#ead7b7',
  chartreuse: '#b9d624',
  'cherry blossom pink': '#f7b7c8',
  claret: '#7f1734',
  'coffee bean': '#34231d',
  'cosmic harbor': '#244f8f',
  'cotton rose': '#f2c0c8',
  cream: '#fff0d0',
  'cream yellow': '#f6e3a1',
  'crystal lagoon': '#63c6cf',
  'dark graphite': '#2f3236',
  'dark purple': '#382348',
  'darkstar empress': '#4a173d',
  'deep mocha': '#4a2e25',
  'dragon fire': '#e56b2f',
  'dune pearl': '#e6d6bd',
  'eclipse violet': '#4d3167',
  'electric rose': '#f0298f',
  'espresso': '#3b261e',
  'ethereal dawn': '#f0dfc6',
  'fresh cabbage': '#8fbf5a',
  'frosted mint': '#bfe5d1',
  green: '#4b9a45',
  gunmetal: '#4d555c',
  'hot chocolate': '#5a3528',
  'hot fuchsia': '#e31c79',
  'hunter green': '#315c3b',
  'icy blue': '#b8dceb',
  indigo: '#394b83',
  'jasmine yellow': '#f2d66d',
  'lemon chiffon': '#f9e89a',
  'light blue': '#9ed6ff',
  lilac: '#c7a6d9',
  'lime cream': '#dce989',
  'lime whisper': '#d7ef8f',
  'matcha cream': '#a8b875',
  'midnight lavender': '#4c416f',
  'midnight tide': '#1e3f5b',
  'milky honey': '#f1dfb4',
  'mocha berry': '#70435a',
  'morning butter': '#f4d77a',
  'moon knight silver': '#c9c5bd',
  'moonveil sand': '#d7c3a1',
  navy: '#173d78',
  peony: '#e59bae',
  pink: '#f6a7c8',
  'phoenix core': '#c96a32',
  'pikachu yellow': '#f6d51b',
  'raspberry red': '#b91f45',
  'regal navy': '#1b2f68',
  'sand dune': '#d8c19a',
  'sandy clay': '#b98b6d',
  'shadow grey': '#5b5b5f',
  'shadow wood': '#5d4635',
  'sky blue': '#8fc8ee',
  'soft linen': '#d9c8a8',
  'soft vanilla': '#f3e3bd',
  'softlight halo': '#f3e7d0',
  'solar veil': '#f6e7b8',
  thistle: '#c8a8c8',
  'turquoise green': '#40bfb0',
  'vintage grape': '#6e4b7e',
  'void current': '#202332',
  white: '#ffffff',
  xanthous: '#f1c94a',
  'xanthous yellow': '#f1c94a',
  yellow: '#f6d547',
};

function withTopBottomPaletteSwatches(option) {
  if (!option.topColor || !option.bottomColor) return option;
  return {
    ...option,
    topColor: {
      ...option.topColor,
      hex: TOP_BOTTOM_PALETTE_SWATCH_HEX[option.topColor.en],
    },
    bottomColor: {
      ...option.bottomColor,
      hex: TOP_BOTTOM_PALETTE_SWATCH_HEX[option.bottomColor.en],
    },
  };
}

const TOP_BOTTOM_PALETTE_OPTIONS = [
  { id: 'random', zh: '隨機', en: 'random top and bottom palette', random: true },
  { id: 'none', zh: '全無', en: 'none', meta: { tags: ['none'] } },
  {
    id: 'cherry-blossom-cream',
    zh: '櫻花粉 × 奶油黃',
    en: 'cherry blossom pink top with cream yellow bottom',
    topColor: { zh: '櫻花粉', en: 'cherry blossom pink' },
    bottomColor: { zh: '奶油黃', en: 'cream yellow' },
  },
  {
    id: 'regal-navy-lemon-chiffon',
    zh: '皇家海軍藍 × 檸檬雪紡',
    en: 'regal navy top with lemon chiffon bottom',
    topColor: { zh: '皇家海軍藍', en: 'regal navy' },
    bottomColor: { zh: '檸檬雪紡', en: 'lemon chiffon' },
  },
  {
    id: 'shadow-grey-sandy-clay',
    zh: '暗影灰 × 沙陶棕',
    en: 'shadow grey top with sandy clay bottom',
    topColor: { zh: '暗影灰', en: 'shadow grey' },
    bottomColor: { zh: '沙陶棕', en: 'sandy clay' },
  },
  {
    id: 'soft-linen-cherry-blossom',
    zh: '柔亞麻 × 櫻花粉',
    en: 'soft linen top with cherry blossom pink bottom',
    topColor: { zh: '柔亞麻', en: 'soft linen' },
    bottomColor: { zh: '櫻花粉', en: 'cherry blossom pink' },
  },
  {
    id: 'blue-grey-morning-butter',
    zh: '藍灰 × 晨光奶油黃',
    en: 'blue grey top with morning butter bottom',
    topColor: { zh: '藍灰', en: 'blue grey' },
    bottomColor: { zh: '晨光奶油黃', en: 'morning butter' },
  },
  {
    id: 'midnight-tide-dune-pearl',
    zh: '午夜潮汐藍 × 沙丘珍珠',
    en: 'midnight tide top with dune pearl bottom',
    topColor: { zh: '午夜潮汐藍', en: 'midnight tide' },
    bottomColor: { zh: '沙丘珍珠', en: 'dune pearl' },
  },
  {
    id: 'solar-veil-phoenix-core',
    zh: '日光薄紗 × 鳳凰陶橘',
    en: 'solar veil top with phoenix core bottom',
    topColor: { zh: '日光薄紗', en: 'solar veil' },
    bottomColor: { zh: '鳳凰陶橘', en: 'phoenix core' },
  },
  {
    id: 'moon-knight-silver-black-noir',
    zh: '月騎士銀 × 黑色夜幕',
    en: 'moon knight silver top with black noir bottom',
    topColor: { zh: '月騎士銀', en: 'moon knight silver' },
    bottomColor: { zh: '黑色夜幕', en: 'black noir' },
  },
  {
    id: 'burgundy-champagne',
    zh: '酒紅 × 香檳米',
    en: 'burgundy top with champagne bottom',
    topColor: { zh: '酒紅', en: 'burgundy' },
    bottomColor: { zh: '香檳米', en: 'champagne' },
  },
  {
    id: 'thistle-deep-mocha',
    zh: '薊花淡紫 × 深摩卡',
    en: 'thistle top with deep mocha bottom',
    topColor: { zh: '薊花淡紫', en: 'thistle' },
    bottomColor: { zh: '深摩卡', en: 'deep mocha' },
  },
  {
    id: 'hunter-green-sand-dune',
    zh: '獵人綠 × 沙丘米',
    en: 'hunter green top with sand dune bottom',
    topColor: { zh: '獵人綠', en: 'hunter green' },
    bottomColor: { zh: '沙丘米', en: 'sand dune' },
  },
  {
    id: 'lime-cream-vintage-grape',
    zh: '萊姆奶油 × 復古葡萄紫',
    en: 'lime cream top with vintage grape bottom',
    topColor: { zh: '萊姆奶油', en: 'lime cream' },
    bottomColor: { zh: '復古葡萄紫', en: 'vintage grape' },
  },
  {
    id: 'electric-rose-chartreuse',
    zh: '電光玫瑰 × 查特酒綠',
    en: 'electric rose top with chartreuse bottom',
    topColor: { zh: '電光玫瑰', en: 'electric rose' },
    bottomColor: { zh: '查特酒綠', en: 'chartreuse' },
  },
  {
    id: 'hot-fuchsia-cotton-rose',
    zh: '熱情桃紅 × 棉花玫瑰',
    en: 'hot fuchsia top with cotton rose bottom',
    topColor: { zh: '熱情桃紅', en: 'hot fuchsia' },
    bottomColor: { zh: '棉花玫瑰', en: 'cotton rose' },
  },
  {
    id: 'coffee-bean-raspberry-red',
    zh: '咖啡豆棕黑 × 覆盆莓紅',
    en: 'coffee bean top with raspberry red bottom',
    topColor: { zh: '咖啡豆棕黑', en: 'coffee bean' },
    bottomColor: { zh: '覆盆莓紅', en: 'raspberry red' },
  },
  {
    id: 'lilac-cream',
    zh: '丁香紫 × 奶油白',
    en: 'lilac top with cream bottom',
    topColor: { zh: '丁香紫', en: 'lilac' },
    bottomColor: { zh: '奶油白', en: 'cream' },
  },
  {
    id: 'icy-blue-gunmetal',
    zh: '冰藍 × 鎗灰',
    en: 'icy blue top with gunmetal bottom',
    topColor: { zh: '冰藍', en: 'icy blue' },
    bottomColor: { zh: '鎗灰', en: 'gunmetal' },
  },
  {
    id: 'blush-morning-butter',
    zh: '腮紅粉 × 晨光奶油黃',
    en: 'blush top with morning butter bottom',
    topColor: { zh: '腮紅粉', en: 'blush' },
    bottomColor: { zh: '晨光奶油黃', en: 'morning butter' },
  },
  {
    id: 'espresso-peony',
    zh: '濃縮咖啡棕 × 牡丹粉',
    en: 'espresso top with peony bottom',
    topColor: { zh: '濃縮咖啡棕', en: 'espresso' },
    bottomColor: { zh: '牡丹粉', en: 'peony' },
  },
  {
    id: 'softlight-halo-dragon-fire',
    zh: '柔光光暈 × 龍焰橘',
    en: 'softlight halo top with dragon fire bottom',
    topColor: { zh: '柔光光暈', en: 'softlight halo' },
    bottomColor: { zh: '龍焰橘', en: 'dragon fire' },
  },
  {
    id: 'eclipse-violet-lime-whisper',
    zh: '日蝕紫 × 萊姆低語',
    en: 'eclipse violet top with lime whisper bottom',
    topColor: { zh: '日蝕紫', en: 'eclipse violet' },
    bottomColor: { zh: '萊姆低語', en: 'lime whisper' },
  },
  {
    id: 'shadow-wood-moonveil-sand',
    zh: '暗影木棕 × 月紗沙色',
    en: 'shadow wood top with moonveil sand bottom',
    topColor: { zh: '暗影木棕', en: 'shadow wood' },
    bottomColor: { zh: '月紗沙色', en: 'moonveil sand' },
  },
  {
    id: 'icy-blue-berry-red',
    zh: '冰藍 × 莓果紅',
    en: 'icy blue top with berry red bottom',
    topColor: { zh: '冰藍', en: 'icy blue' },
    bottomColor: { zh: '莓果紅', en: 'berry red' },
  },
  {
    id: 'midnight-lavender-black-wave',
    zh: '午夜薰衣草紫 × 黑浪',
    en: 'midnight lavender top with black wave bottom',
    topColor: { zh: '午夜薰衣草紫', en: 'midnight lavender' },
    bottomColor: { zh: '黑浪', en: 'black wave' },
  },
  {
    id: 'arctic-knight-darkstar-empress',
    zh: '北極騎士白 × 暗星莓紫',
    en: 'arctic knight top with darkstar empress bottom',
    topColor: { zh: '北極騎士白', en: 'arctic knight' },
    bottomColor: { zh: '暗星莓紫', en: 'darkstar empress' },
  },
  {
    id: 'crystal-lagoon-ethereal-dawn',
    zh: '水晶潟湖藍 × 空靈晨曦',
    en: 'crystal lagoon top with ethereal dawn bottom',
    topColor: { zh: '水晶潟湖藍', en: 'crystal lagoon' },
    bottomColor: { zh: '空靈晨曦', en: 'ethereal dawn' },
  },
  {
    id: 'cosmic-harbor-cherry-blossom',
    zh: '宇宙港灣藍 × 櫻花粉',
    en: 'cosmic harbor top with cherry blossom pink bottom',
    topColor: { zh: '宇宙港灣藍', en: 'cosmic harbor' },
    bottomColor: { zh: '櫻花粉', en: 'cherry blossom pink' },
  },
  {
    id: 'void-current-pikachu-yellow',
    zh: '虛空暗流 × 皮卡丘黃',
    en: 'void current top with pikachu yellow bottom',
    topColor: { zh: '虛空暗流', en: 'void current' },
    bottomColor: { zh: '皮卡丘黃', en: 'pikachu yellow' },
  },
  {
    id: 'frosted-mint-blackwater-core',
    zh: '霜薄荷 × 黑水核心',
    en: 'frosted mint top with blackwater core bottom',
    topColor: { zh: '霜薄荷', en: 'frosted mint' },
    bottomColor: { zh: '黑水核心', en: 'blackwater core' },
  },
  {
    id: 'mocha-berry-soft-vanilla',
    zh: '摩卡莓果 × 柔香草',
    en: 'mocha berry top with soft vanilla bottom',
    topColor: { zh: '摩卡莓果', en: 'mocha berry' },
    bottomColor: { zh: '柔香草', en: 'soft vanilla' },
  },
  {
    id: 'jasmine-dark-graphite',
    zh: '茉莉黃 × 暗石墨',
    en: 'jasmine yellow top with dark graphite bottom',
    topColor: { zh: '茉莉黃', en: 'jasmine yellow' },
    bottomColor: { zh: '暗石墨', en: 'dark graphite' },
  },
  {
    id: 'matcha-cream-milky-honey',
    zh: '抹茶奶霜 × 蜜乳白',
    en: 'matcha cream top with milky honey bottom',
    topColor: { zh: '抹茶奶霜', en: 'matcha cream' },
    bottomColor: { zh: '蜜乳白', en: 'milky honey' },
  },
  {
    id: 'hot-chocolate-fresh-cabbage',
    zh: '熱巧克力 × 新鮮高麗菜',
    en: 'hot chocolate top with fresh cabbage bottom',
    topColor: { zh: '熱巧克力', en: 'hot chocolate' },
    bottomColor: { zh: '新鮮高麗菜', en: 'fresh cabbage' },
  },
  {
    id: 'sky-blue-navy',
    zh: '天藍 × 海軍藍',
    en: 'sky blue top with navy bottom',
    topColor: { zh: '天藍', en: 'sky blue' },
    bottomColor: { zh: '海軍藍', en: 'navy' },
  },
  {
    id: 'white-indigo',
    zh: '白色 × 靛藍',
    en: 'white top with indigo bottom',
    topColor: { zh: '白色', en: 'white' },
    bottomColor: { zh: '靛藍', en: 'indigo' },
  },
  {
    id: 'white-black',
    zh: '白色 × 黑色',
    en: 'white top with black bottom',
    topColor: { zh: '白色', en: 'white' },
    bottomColor: { zh: '黑色', en: 'black' },
  },
  {
    id: 'light-blue-white',
    zh: '淡藍 × 白色',
    en: 'light blue top with white bottom',
    topColor: { zh: '淡藍', en: 'light blue' },
    bottomColor: { zh: '白色', en: 'white' },
  },
  {
    id: 'green-brown',
    zh: '綠色 × 棕色',
    en: 'green top with brown bottom',
    topColor: { zh: '綠色', en: 'green' },
    bottomColor: { zh: '棕色', en: 'brown' },
  },
  {
    id: 'yellow-turquoise-green',
    zh: '黃色 × 藍綠',
    en: 'yellow top with turquoise green bottom',
    topColor: { zh: '黃色', en: 'yellow' },
    bottomColor: { zh: '藍綠', en: 'turquoise green' },
  },
  {
    id: 'pink-brown',
    zh: '粉紅 × 棕色',
    en: 'pink top with brown bottom',
    topColor: { zh: '粉紅', en: 'pink' },
    bottomColor: { zh: '棕色', en: 'brown' },
  },
  {
    id: 'xanthous-burgundy',
    zh: '藤黃 × 勃艮第紅',
    en: 'xanthous yellow top with burgundy bottom',
    topColor: { zh: '藤黃', en: 'xanthous yellow' },
    bottomColor: { zh: '勃艮第紅', en: 'burgundy' },
  },
  {
    id: 'claret-dark-purple',
    zh: '深紅酒 × 暗紫',
    en: 'claret top with dark purple bottom',
    topColor: { zh: '深紅酒', en: 'claret' },
    bottomColor: { zh: '暗紫', en: 'dark purple' },
  },
].map(withTopBottomPaletteSwatches);
const TOP_BOTTOM_PALETTE_POOL = TOP_BOTTOM_PALETTE_OPTIONS.filter((option) => option.topColor && option.bottomColor);

const STYLE_NONE_OPTION = {
  id: 'style-none',
  zh: '全無',
  en: 'none',
  desc: 'Explicitly disable photography style so no photographer-inspired style language is added.',
  meta: { tags: ['none', 'no_style'] },
};

const OUTFIT_PRESET_NONE_OPTION = {
  id: 'outfit-preset-none',
  zh: '全無',
  en: 'none',
  desc: 'Explicitly disable outfit presets so granular wardrobe selections remain active.',
  meta: { tags: ['none', 'no_outfit_preset'] },
};

const AMBIENT_LIGHT_CONDITIONS_CATEGORY = '環境光條件 (Ambient Light Conditions)';
const LEGACY_ENVIRONMENT_MOOD_CATEGORY = legacyMappings.constants.LEGACY_ENVIRONMENT_MOOD_CATEGORY.value;
const ENVIRONMENT_LIGHT_CATEGORIES = [AMBIENT_LIGHT_CONDITIONS_CATEGORY, LEGACY_ENVIRONMENT_MOOD_CATEGORY];
const LIGHT_STYLE_CATEGORY = '光線表現 (Light Style)';
const FOCAL_LENGTH_CATEGORY = '鏡頭焦段 (Focal Length)';
const APERTURE_CATEGORY = '光圈 / 景深 (Aperture & Depth of Field)';
const SHUTTER_CATEGORY = '快門 / 動態殘影 (Shutter & Motion Blur)';
const OPTICAL_EFFECTS_CATEGORY = '光學效果 (Optical Effects)';
const CAMERA_SYSTEM_OPTIONS = [
  { id: 'none', zh: '全無', en: 'none', desc: '不指定相機系統，讓模型自行決定。', meta: { tags: ['none'] } },
  { id: 'leica-m-rangefinder', zh: '相機｜Leica M 旁軸', en: 'Leica M rangefinder camera profile, compact manual-focus body, 35mm or 50mm prime-lens pairing, crisp microcontrast, discreet optical immediacy', desc: '以旁軸相機的緊湊手動對焦、35mm 或 50mm 定焦搭配、清楚微對比與低干擾拍攝反應為核心。', meta: { tags: ['rangefinder', 'compact_camera', 'micro_contrast'] } },
  { id: 'ricoh-gr-snapshot', zh: '相機｜Ricoh GR 快拍', en: 'Ricoh GR compact APS-C camera profile, 28mm-equivalent snap perspective, fast street-snapshot response, high-acutance detail, pocket-camera immediacy', desc: '強調 Ricoh GR 的小型 APS-C 機身、28mm 等效快拍視角、snap 反應、高銳利細節與隨身相機即時感。', meta: { tags: ['compact', 'snapshot', 'high_acutance'] } },
  { id: 'fujifilm-x100', zh: '相機｜Fujifilm X100', en: 'Fujifilm X100 fixed-lens camera profile, 35mm-equivalent prime perspective, hybrid-viewfinder shooting feel, compact leaf-shutter clarity, refined Fuji response', desc: '以 X100 系列固定鏡頭機身、35mm 等效視角、混合觀景器拍攝感、葉片快門與富士反應為核心。', meta: { tags: ['fixed_lens', 'fuji_color', 'compact_camera'] } },
  { id: 'sony-full-frame-mirrorless', zh: '相機｜Sony 全片幅無反', en: 'Sony full-frame mirrorless camera profile, interchangeable-lens flexibility, precise autofocus response, clean high-resolution capture, broad dynamic range', desc: '強調現代全片幅無反的鏡頭彈性、準確自動對焦、高解析捕捉與寬動態範圍。', meta: { tags: ['full_frame', 'mirrorless', 'clean_digital'] } },
  { id: 'canon-nikon-dslr', zh: '相機｜Canon / Nikon DSLR', en: 'Canon or Nikon DSLR camera profile, optical-viewfinder shooting feel, classic full-frame lens behavior, reliable autofocus, firm digital capture', desc: '保留傳統 DSLR 的光學觀景器拍攝感、全片幅鏡頭反應、可靠對焦與穩定數位捕捉。', meta: { tags: ['dslr', 'classic_digital'] } },
  { id: 'digital-medium-format', zh: '相機｜中片幅數位', en: 'digital medium-format camera profile, large-sensor perspective, high-resolution capture, broad tonal latitude, smooth depth and detail rendering', desc: '以中片幅數位的大感光元件、高解析捕捉、寬階調容忍度與更平滑的空間細節為核心。', meta: { tags: ['medium_format', 'detail_heavy', 'editorial'] } },
  { id: 'drone-camera', zh: '相機｜空拍機小型感光元件', en: 'drone-camera profile, stabilized small-sensor capture, high-view perspective, deep-focus distant detail, crisp aerial digital response', desc: '保留空拍機小型感光元件的穩定、高視角、深焦遠距細節與偏數位銳利的捕捉反應。', meta: { tags: ['drone', 'aerial', 'deep_focus'] } },
  { id: 'smartphone-documentary', zh: '相機｜手機紀實直出', en: 'smartphone camera profile, computational capture response, automatic exposure behavior, wide everyday lens feel, casual handheld immediacy', desc: '強調手機運算攝影、自動曝光、日常廣角視覺與隨手拍的即時反應。', meta: { tags: ['smartphone', 'documentary', 'computational'] } },
];
const CAMERA_PROFILE_OPTION_IDS = new Set(CAMERA_SYSTEM_OPTIONS.filter((option) => option.id !== 'none').map((option) => option.id));
const SCENE_ATTRIBUTE_OPTIONS = [
  { id: 'none', zh: '全無', en: '', meta: { tags: ['none'] } },
  { id: 'indoor', zh: '室內', en: 'indoor setting' },
  { id: 'outdoor', zh: '戶外', en: 'outdoor setting' },
  { id: 'other', zh: '其他', en: 'other dedicated setting' },
];
const SCENE_NONE_LOCATION_OPTION = Object.freeze({
  id: 'none',
  zh: '全無',
  en: '',
  meta: { tags: ['none'] },
});

const MIDJOURNEY_PARAMETER_LOCK_DEFINITIONS = Object.entries(
  MIDJOURNEY_PARAMETER_CONTRACT.controls
).map(([controlId, control]) => ({
  key: control.selectionKey,
  label: `MJ ${controlId}`,
  defaultValue: control.defaultValue,
  options: control.type === 'enum'
    ? control.options.map((option) => ({
      id: option.id,
      zh: option.label,
      en: '',
    }))
    : [],
  section: 'midjourney',
  randomization: 'excluded',
}));

const LOCK_DEFINITIONS = [
  { key: 'captureMode', label: '拍攝模式', defaultValue: 'standard', section: 'hidden' },
  { key: 'observationCapture', label: '觀察式抓拍', defaultValue: null, section: 'hidden' },
  { key: 'subjectCount', label: '人物數量', options: SUBJECT_COUNT_OPTIONS, required: true, defaultValue: '1', section: 'core' },
  { key: 'specialSubjectId', label: '特殊角色', options: SPECIAL_SUBJECT_OPTIONS, defaultValue: 'none', section: 'character' },
  { key: 'characterProfileId', label: '角色卡', options: CHARACTER_PROFILE_CONTROL_OPTIONS, defaultValue: 'none', section: 'character' },
  { key: 'characterCardHairVariantId', label: '角色卡髮型變化', defaultValue: 'default', section: 'hidden' },
  { key: 'characterCardEyewearMode', label: '角色卡眼鏡模式', defaultValue: 'default', section: 'hidden' },
  { key: 'characterCardWardrobeMode', label: '角色卡服裝模式', defaultValue: 'full-default', section: 'hidden' },
  { key: 'characterCardWardrobeLayerIds', label: '角色卡服裝層', defaultValue: [], multi: true, section: 'hidden' },
  { key: 'characterCardPromptOverride', label: '角色卡臨時覆寫', defaultValue: '', section: 'hidden' },
  // Retained only for reading historical selections; new PAGE1 generation owns no ratio.
  { key: 'aspectRatio', label: '舊畫面比例', options: ASPECT_RATIO_OPTIONS, defaultValue: 'none', section: 'hidden', randomization: 'excluded' },
  ...MIDJOURNEY_PARAMETER_LOCK_DEFINITIONS,
  { key: 'imageTypePresetId', label: '成品類型', options: IMAGE_TYPE_PRESET_OPTIONS, defaultValue: 'photorealistic-photo', suppressDefaultRandomOption: true, section: 'core' },
  { key: 'styleId', label: '攝影風格', category: '攝影風格', section: 'core' },
  { key: 'cameraSystemId', label: '舊相機', options: CAMERA_SYSTEM_OPTIONS, section: 'hidden' },
  { key: 'sceneAttributeId', label: '場景屬性', options: SCENE_ATTRIBUTE_OPTIONS, section: 'core' },
  { key: 'locationId', label: '場景', category: null, section: 'core' },
  { key: 'importedWorldSceneMode', label: '匯入世界場景模式', defaultValue: 'none', section: 'hidden' },
  { key: 'importedWorldSceneLabel', label: '匯入世界場景標籤', section: 'hidden' },
  { key: 'importedWorldSceneArchitectureText', label: '匯入世界場景架構', section: 'hidden' },
  { key: 'zImageVisibleTextEnabled', label: 'Z-Image 精確畫面文字', defaultValue: false, section: 'z-image', randomization: 'excluded' },
  { key: 'zImageVisibleTextContent', label: 'Z-Image 畫面文字內容', defaultValue: '', section: 'z-image', randomization: 'excluded' },
  { key: 'zImageVisibleTextLanguage', label: 'Z-Image 畫面文字語言', defaultValue: 'traditional-chinese', section: 'z-image', randomization: 'excluded' },
  { key: 'zImageVisibleTextPlacement', label: 'Z-Image 畫面文字位置', defaultValue: 'background-storefront-sign', section: 'z-image', randomization: 'excluded' },
  { key: 'fixedCompositionSetId', label: '固定構圖場景', options: FIXED_COMPOSITION_SET_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'core' },
  { key: 'fixedSetPositionId', label: '固定場景人物位置', options: FIXED_SET_POSITION_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'core' },
  { key: 'fixedSetBackgroundStateId', label: '固定場景背景狀態', options: FIXED_SET_BACKGROUND_STATE_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'core' },
  { key: 'fixedSetCaptureModeId', label: '固定場景拍攝型態', options: FIXED_SET_CAPTURE_MODE_OPTIONS, defaultValue: 'photographer-shot', suppressDefaultRandomOption: true, section: 'core' },
  { key: 'fixedSetPerformanceStateId', label: '固定場景演出狀態', options: FIXED_SET_PERFORMANCE_STATE_OPTIONS, defaultValue: 'model-natural', suppressDefaultRandomOption: true, section: 'core' },
  { key: 'framingId', label: '構圖景別', category: '景別構圖 (Framing)', section: 'core' },
  { key: 'angleId', label: '俯仰角度', category: '相機視角 (Angle)', section: 'core' },
  { key: 'orbitId', label: '環繞角度', category: '拍攝方位 (Orbit Angle)', section: 'core' },
  // Lying library P3: replaces angle and orbit while a lying action is active.
  { key: 'lyingCameraId', label: '躺姿機位', options: LYING_CAMERA_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'core' },
  // expression-pose-v2 P4: selfie styles map onto the existing selfie hand and prop options.
  { key: 'captureStyleId', label: '拍攝方式', options: CAPTURE_STYLE_OPTIONS, defaultValue: 'standard', suppressDefaultRandomOption: true, section: 'core' },
  { key: 'lensId', label: '鏡頭焦段', category: FOCAL_LENGTH_CATEGORY, section: 'core' },
  { key: 'apertureId', label: '光圈 / 景深', category: APERTURE_CATEGORY, section: 'core' },
  { key: 'shutterId', label: '快門 / 動態殘影', category: SHUTTER_CATEGORY, section: 'core' },
  { key: 'opticalEffectId', label: '光學效果', category: OPTICAL_EFFECTS_CATEGORY, section: 'core' },
  { key: 'lightingId', label: '環境光條件', category: AMBIENT_LIGHT_CONDITIONS_CATEGORY, section: 'core' },
  { key: 'lightDirectionId', label: '光線表現', category: LIGHT_STYLE_CATEGORY, section: 'core' },
  { key: 'filmId', label: '成像模擬 / 調色', category: '底片與相機模擬 (Camera & Film Simulation)', section: 'core' },
  { key: 'bodyTypeId', label: '體態', category: '體態 (Body Type)', section: 'character' },
  { key: 'bodyTypeAId', label: '人物 1 體態', category: '體態 (Body Type)', section: 'character' },
  { key: 'bodyTypeBId', label: '人物 2 體態', category: '體態 (Body Type)', section: 'character' },
  { key: 'facialFeaturesId', label: '五官特徵', category: '五官特徵 (Facial Features)', section: 'character' },
  { key: 'facialFeaturesAId', label: '人物 1 五官', category: '五官特徵 (Facial Features)', section: 'character' },
  { key: 'facialFeaturesBId', label: '人物 2 五官', category: '五官特徵 (Facial Features)', section: 'character' },
  { key: 'skinDetailsId', label: '膚質特徵', category: '膚質特徵 (Skin Details)', section: 'character' },
  { key: 'skinDetailsAId', label: '人物 1 膚質', category: '膚質特徵 (Skin Details)', section: 'character' },
  { key: 'skinDetailsBId', label: '人物 2 膚質', category: '膚質特徵 (Skin Details)', section: 'character' },
  { key: 'hairstyleId', label: '髮型輪廓', category: '髮型 (Hairstyle)', section: 'character' },
  { key: 'hairstyleAId', label: '人物 1 髮型輪廓', category: '髮型 (Hairstyle)', section: 'character' },
  { key: 'hairstyleBId', label: '人物 2 髮型輪廓', category: '髮型 (Hairstyle)', section: 'character' },
  { key: 'hairStylingStateId', label: '整理狀態', category: HAIR_STYLING_STATE_CATEGORY, defaultValue: HAIR_STYLING_STATE_DEFAULT_ID, section: 'character' },
  { key: 'hairStylingStateAId', label: '人物 1 整理狀態', category: HAIR_STYLING_STATE_CATEGORY, defaultValue: HAIR_STYLING_STATE_DEFAULT_ID, section: 'character' },
  { key: 'hairStylingStateBId', label: '人物 2 整理狀態', category: HAIR_STYLING_STATE_CATEGORY, defaultValue: HAIR_STYLING_STATE_DEFAULT_ID, section: 'character' },
  { key: 'hairColorId', label: '髮色', category: '髮色 (Hair Color)', section: 'character' },
  { key: 'hairColorAId', label: '人物 1 髮色', category: '髮色 (Hair Color)', section: 'character' },
  { key: 'hairColorBId', label: '人物 2 髮色', category: '髮色 (Hair Color)', section: 'character' },
  { key: 'duoInteractionId', label: '雙人互動', options: DUO_INTERACTION_OPTIONS, section: 'hidden' },
  { key: 'duoPoseId', label: '雙人動作情境', options: DUO_POSE_OPTIONS, section: 'character' },
  { key: 'duoPoseBaseId', label: '雙人姿態基底', options: DUO_POSE_BASE_OPTIONS, section: 'character' },
  { key: 'duoExpressionId', label: '雙人互動神情', options: DUO_EXPRESSION_OPTIONS, section: 'character' },
  { key: 'expressionId', label: '表情', category: CHARACTER_EXPRESSION_CATEGORY, section: 'character' },
  { key: 'expressionAId', label: '人物 1 表情', category: CHARACTER_EXPRESSION_CATEGORY, section: 'hidden' },
  { key: 'expressionBId', label: '人物 2 表情', category: CHARACTER_EXPRESSION_CATEGORY, section: 'hidden' },
  { key: 'poseId', label: '姿勢動作', category: '姿勢與肢體語言 (Pose & Body Language)', section: 'character' },
  { key: 'specialActionId', label: '特殊動作', category: '特殊動作 (Special Actions)', section: 'character' },
  { key: 'actionPoseCardId', label: '動作姿勢卡', section: 'hidden' },
  { key: 'poseBaseId', label: '姿勢基底', options: POSE_COMPOSER_BASE_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  { key: 'specifiedActionId', label: '指定動作', options: SPECIFIED_ACTION_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  { key: 'specifiedActionSceneRestore', label: '指定動作場景還原', defaultValue: null, section: 'hidden' },
  { key: 'poseOrientationId', label: '主要躺姿', options: POSE_COMPOSER_ORIENTATION_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  { key: 'poseArrangementId', label: '肢體變化', options: POSE_COMPOSER_ARRANGEMENT_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  { key: 'poseHandId', label: '手部動作', options: POSE_COMPOSER_HAND_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  { key: 'posePropId', label: '道具動作', options: POSE_COMPOSER_PROP_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  { key: 'poseHeadId', label: '頭部方向', options: POSE_COMPOSER_HEAD_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  { key: 'poseAnchorId', label: '接觸 / 支撐', options: POSE_COMPOSER_ANCHOR_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  // expression-pose-v2 P4: gaze replaces the head layer; gestures fill free-hand actions.
  { key: 'gestureId', label: '手勢', options: GESTURE_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  { key: 'propId', label: '道具', options: PROP_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  { key: 'headPostureId', label: '頭部', options: HEAD_POSTURE_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  { key: 'gazeId', label: '視線', options: GAZE_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'character' },
  { key: 'specialOutfitId', label: '特殊穿搭', category: '特殊穿搭 (Special Outfits)', section: 'wardrobe' },
  { key: 'specialOutfitAId', label: '人物 1 特殊穿搭', category: '特殊穿搭 (Special Outfits)', section: 'wardrobe' },
  { key: 'specialOutfitBId', label: '人物 2 特殊穿搭', category: '特殊穿搭 (Special Outfits)', section: 'wardrobe' },
  { key: 'completeLookPaletteId', label: '完整造型色系', options: COMPLETE_LOOK_PALETTE_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'wardrobe' },
  { key: 'completeLookPaletteAId', label: '人物 1 完整造型色系', options: COMPLETE_LOOK_PALETTE_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'wardrobe' },
  { key: 'completeLookPaletteBId', label: '人物 2 完整造型色系', options: COMPLETE_LOOK_PALETTE_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'wardrobe' },
  { key: 'outfitPresetId', label: '套裝', category: '套裝 (Outfit Presets)', section: 'wardrobe' },
  { key: 'outfitPresetColorId', label: '套裝配色', options: OUTFIT_PRESET_COLOR_OPTIONS, section: 'hidden' },
  { key: 'outfitPresetAId', label: '人物 1 套裝', category: '套裝 (Outfit Presets)', section: 'wardrobe' },
  { key: 'outfitPresetAColorId', label: '人物 1 套裝配色', options: OUTFIT_PRESET_COLOR_OPTIONS, section: 'hidden' },
  { key: 'outfitPresetBId', label: '人物 2 套裝', category: '套裝 (Outfit Presets)', section: 'wardrobe' },
  { key: 'outfitPresetBColorId', label: '人物 2 套裝配色', options: OUTFIT_PRESET_COLOR_OPTIONS, section: 'hidden' },
  { key: 'outfitPresetPrimaryColorId', label: '套裝主色', options: OUTFIT_PRESET_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'outfitPresetContrastColorId', label: '套裝對比色', options: OUTFIT_PRESET_CONTRAST_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'outfitPresetLockedPaletteId', label: '套裝鎖定色方案', options: OUTFIT_PRESET_LOCKED_PALETTE_OPTIONS, section: 'wardrobe' },
  { key: 'outfitPresetAPrimaryColorId', label: '人物 1 套裝主色', options: OUTFIT_PRESET_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'outfitPresetAContrastColorId', label: '人物 1 套裝對比色', options: OUTFIT_PRESET_CONTRAST_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'outfitPresetALockedPaletteId', label: '人物 1 套裝鎖定色方案', options: OUTFIT_PRESET_LOCKED_PALETTE_OPTIONS, section: 'wardrobe' },
  { key: 'outfitPresetBPrimaryColorId', label: '人物 2 套裝主色', options: OUTFIT_PRESET_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'outfitPresetBContrastColorId', label: '人物 2 套裝對比色', options: OUTFIT_PRESET_CONTRAST_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'outfitPresetBLockedPaletteId', label: '人物 2 套裝鎖定色方案', options: OUTFIT_PRESET_LOCKED_PALETTE_OPTIONS, section: 'wardrobe' },
  { key: 'topId', label: '上身', category: '上身 (Tops)', section: 'wardrobe' },
  { key: 'topAId', label: '人物 1 上身', category: '上身 (Tops)', section: 'wardrobe' },
  { key: 'topBId', label: '人物 2 上身', category: '上身 (Tops)', section: 'wardrobe' },
  { key: 'topFitId', label: '上身版型', options: TOP_FIT_OPTIONS, section: 'wardrobe' },
  { key: 'topFitAId', label: '人物 1 上身版型', options: TOP_FIT_OPTIONS, section: 'wardrobe' },
  { key: 'topFitBId', label: '人物 2 上身版型', options: TOP_FIT_OPTIONS, section: 'wardrobe' },
  { key: 'topStylingId', label: '上身穿法', options: TOP_STYLING_OPTIONS, section: 'wardrobe' },
  { key: 'topStylingAId', label: '人物 1 上身穿法', options: TOP_STYLING_OPTIONS, section: 'wardrobe' },
  { key: 'topStylingBId', label: '人物 2 上身穿法', options: TOP_STYLING_OPTIONS, section: 'wardrobe' },
  { key: 'topBottomPaletteId', label: '特殊上下身配色', options: TOP_BOTTOM_PALETTE_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'wardrobe' },
  { key: 'topBottomPaletteAId', label: '人物 1 特殊上下身配色', options: TOP_BOTTOM_PALETTE_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'wardrobe' },
  { key: 'topBottomPaletteBId', label: '人物 2 特殊上下身配色', options: TOP_BOTTOM_PALETTE_OPTIONS, defaultValue: 'none', suppressDefaultRandomOption: true, section: 'wardrobe' },
  { key: 'topColorId', label: '上身配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'topAColorId', label: '人物 1 上身配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'topBColorId', label: '人物 2 上身配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'topPatternId', label: '上身圖案', category: '上身圖案 (Top Surface Design)', section: 'wardrobe' },
  { key: 'topAPatternId', label: '人物 1 上身圖案', category: '上身圖案 (Top Surface Design)', section: 'wardrobe' },
  { key: 'topBPatternId', label: '人物 2 上身圖案', category: '上身圖案 (Top Surface Design)', section: 'wardrobe' },
  { key: 'dressId', label: '連身', category: '連身 (Dresses)', section: 'wardrobe' },
  { key: 'dressAId', label: '人物 1 連身', category: '連身 (Dresses)', section: 'wardrobe' },
  { key: 'dressBId', label: '人物 2 連身', category: '連身 (Dresses)', section: 'wardrobe' },
  { key: 'dressColorId', label: '連身配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'dressAColorId', label: '人物 1 連身配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'dressBColorId', label: '人物 2 連身配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'pantsId', label: '褲裝', category: '褲裝 (Pants)', section: 'wardrobe' },
  { key: 'pantsAId', label: '人物 1 褲裝', category: '褲裝 (Pants)', section: 'wardrobe' },
  { key: 'pantsBId', label: '人物 2 褲裝', category: '褲裝 (Pants)', section: 'wardrobe' },
  { key: 'skirtId', label: '裙裝', category: '裙裝 (Skirts)', section: 'wardrobe' },
  { key: 'skirtAId', label: '人物 1 裙裝', category: '裙裝 (Skirts)', section: 'wardrobe' },
  { key: 'skirtBId', label: '人物 2 裙裝', category: '裙裝 (Skirts)', section: 'wardrobe' },
  { key: 'bottomFitId', label: '下身版型', options: BOTTOM_FIT_OPTIONS, section: 'wardrobe' },
  { key: 'bottomFitAId', label: '人物 1 下身版型', options: BOTTOM_FIT_OPTIONS, section: 'wardrobe' },
  { key: 'bottomFitBId', label: '人物 2 下身版型', options: BOTTOM_FIT_OPTIONS, section: 'wardrobe' },
  { key: 'bottomRiseId', label: '下身腰線', options: [...BOTTOM_RISE_OPTIONS, THIGH_RISE], section: 'wardrobe' },
  { key: 'bottomRiseAId', label: '人物 1 下身腰線', options: BOTTOM_RISE_OPTIONS, section: 'wardrobe' },
  { key: 'bottomRiseBId', label: '人物 2 下身腰線', options: BOTTOM_RISE_OPTIONS, section: 'wardrobe' },
  { key: 'bottomColorId', label: '下身配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'bottomAColorId', label: '人物 1 下身配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'bottomBColorId', label: '人物 2 下身配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'bottomPatternId', label: '下身圖案', category: '下身圖案 (Bottom Surface Design)', section: 'wardrobe' },
  { key: 'bottomAPatternId', label: '人物 1 下身圖案', category: '下身圖案 (Bottom Surface Design)', section: 'wardrobe' },
  { key: 'bottomBPatternId', label: '人物 2 下身圖案', category: '下身圖案 (Bottom Surface Design)', section: 'wardrobe' },
  { key: 'outerwearId', label: '外套', category: '外套 (Outerwear)', section: 'wardrobe' },
  { key: 'outerwearFitId', label: '外套版型', category: '外套版型 (Outerwear Fit)', section: 'wardrobe' },
  { key: 'outerwearColorId', label: '外套配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'outerwearPatternId', label: '外套圖案', category: '外套圖案 (Outerwear Surface Design)', section: 'wardrobe' },
  { key: 'outerwearOpeningId', label: '外套開合', category: '外套開合 (Outerwear Opening)', section: 'wardrobe' },
  { key: 'outerwearStylingId', label: '外套穿法', category: '外套穿法 (Outerwear Styling)', section: 'wardrobe' },
  { key: 'legwearId', label: '襪類', category: '襪類 (Legwear)', section: 'wardrobe' },
  { key: 'legwearColorId', label: '襪類配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'shoesId', label: '鞋款', category: '鞋款 (Shoes)', section: 'wardrobe' },
  { key: 'shoesColorId', label: '鞋款配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'outerwearAId', label: '人物 1 外套', category: '外套 (Outerwear)', section: 'wardrobe' },
  { key: 'outerwearAFitId', label: '人物 1 外套版型', category: '外套版型 (Outerwear Fit)', section: 'wardrobe' },
  { key: 'outerwearAColorId', label: '人物 1 外套配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'outerwearAPatternId', label: '人物 1 外套圖案', category: '外套圖案 (Outerwear Surface Design)', section: 'wardrobe' },
  { key: 'outerwearAOpeningId', label: '人物 1 外套開合', category: '外套開合 (Outerwear Opening)', section: 'wardrobe' },
  { key: 'outerwearAStylingId', label: '人物 1 外套穿法', category: '外套穿法 (Outerwear Styling)', section: 'wardrobe' },
  { key: 'legwearAId', label: '人物 1 襪類', category: '襪類 (Legwear)', section: 'wardrobe' },
  { key: 'legwearAColorId', label: '人物 1 襪類配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'shoesAId', label: '人物 1 鞋款', category: '鞋款 (Shoes)', section: 'wardrobe' },
  { key: 'shoesAColorId', label: '人物 1 鞋款配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'outerwearBId', label: '人物 2 外套', category: '外套 (Outerwear)', section: 'wardrobe' },
  { key: 'outerwearBFitId', label: '人物 2 外套版型', category: '外套版型 (Outerwear Fit)', section: 'wardrobe' },
  { key: 'outerwearBColorId', label: '人物 2 外套配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'outerwearBPatternId', label: '人物 2 外套圖案', category: '外套圖案 (Outerwear Surface Design)', section: 'wardrobe' },
  { key: 'outerwearBOpeningId', label: '人物 2 外套開合', category: '外套開合 (Outerwear Opening)', section: 'wardrobe' },
  { key: 'outerwearBStylingId', label: '人物 2 外套穿法', category: '外套穿法 (Outerwear Styling)', section: 'wardrobe' },
  { key: 'legwearBId', label: '人物 2 襪類', category: '襪類 (Legwear)', section: 'wardrobe' },
  { key: 'legwearBColorId', label: '人物 2 襪類配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'shoesBId', label: '人物 2 鞋款', category: '鞋款 (Shoes)', section: 'wardrobe' },
  { key: 'shoesBColorId', label: '人物 2 鞋款配色', options: SHARED_COLOR_OPTIONS, section: 'wardrobe' },
  { key: 'headphonesId', label: '耳機', category: ACCESSORY_CATEGORIES.headphones, defaultValue: accessoryNoneId('headphones'), section: 'wardrobe' },
  { key: 'headphonesColorId', label: '耳機配色', options: SHARED_COLOR_OPTIONS, defaultValue: 'none', section: 'wardrobe' },
  { key: 'faceCoveringId', label: '口鼻遮擋', category: ACCESSORY_CATEGORIES.faceCovering, defaultValue: accessoryNoneId('faceCovering'), section: 'wardrobe' },
  { key: 'faceCoveringColorId', label: '遮擋配色', options: SHARED_COLOR_OPTIONS, defaultValue: 'none', section: 'wardrobe' },
  { key: 'headAccessoryId', label: '頭部配件', category: '頭部配件 (Head Accessories)', section: 'wardrobe' },
  { key: 'headAccessoryColorId', label: '頭部配件配色', options: SHARED_COLOR_OPTIONS, defaultValue: 'none', section: 'wardrobe' },
  { key: 'eyewearId', label: '眼鏡本體', category: '眼鏡 (Eyewear)', section: 'wardrobe' },
  { key: 'eyewearColorId', label: '眼鏡配色', category: '眼鏡配色 (Eyewear Color)', section: 'wardrobe' },
  { key: 'eyewearPlacementId', label: '眼鏡配戴方式', category: '眼鏡配戴方式 (Eyewear Placement)', section: 'wardrobe' },
  { key: 'earringsId', label: '耳環', category: '耳環 (Earrings)', section: 'wardrobe' },
  { key: 'nosePiercingId', label: '鼻部穿孔', category: '鼻部穿孔 (Nose Piercings)', defaultValue: 'wardrobe:鼻部穿孔-nose-piercings:全無:0', suppressDefaultRandomOption: true, section: 'wardrobe' },
  { key: 'lipPiercingId', label: '唇部穿孔', category: '唇部穿孔 (Lip Piercings)', defaultValue: 'wardrobe:唇部穿孔-lip-piercings:全無:0', suppressDefaultRandomOption: true, section: 'wardrobe' },
  { key: 'neckAccessoryId', label: '頸部', category: '頸部 (Neck Accessories)', section: 'wardrobe' },
  { key: 'waistAccessoryId', label: '腰部', category: '腰部配件 (Waist Accessories)', section: 'wardrobe' },
  { key: 'headphonesAId', label: '人物 1 耳機', category: ACCESSORY_CATEGORIES.headphones, defaultValue: accessoryNoneId('headphones'), section: 'wardrobe' },
  { key: 'headphonesAColorId', label: '人物 1 耳機配色', options: SHARED_COLOR_OPTIONS, defaultValue: 'none', section: 'wardrobe' },
  { key: 'faceCoveringAId', label: '人物 1 口鼻遮擋', category: ACCESSORY_CATEGORIES.faceCovering, defaultValue: accessoryNoneId('faceCovering'), section: 'wardrobe' },
  { key: 'faceCoveringAColorId', label: '人物 1 遮擋配色', options: SHARED_COLOR_OPTIONS, defaultValue: 'none', section: 'wardrobe' },
  { key: 'headAccessoryAId', label: '人物 1 頭部配件', category: '頭部配件 (Head Accessories)', section: 'wardrobe' },
  { key: 'headAccessoryAColorId', label: '人物 1 頭部配件配色', options: SHARED_COLOR_OPTIONS, defaultValue: 'none', section: 'wardrobe' },
  { key: 'eyewearAId', label: '人物 1 眼鏡本體', category: '眼鏡 (Eyewear)', section: 'wardrobe' },
  { key: 'eyewearAColorId', label: '人物 1 眼鏡配色', category: '眼鏡配色 (Eyewear Color)', section: 'wardrobe' },
  { key: 'eyewearAPlacementId', label: '人物 1 眼鏡配戴方式', category: '眼鏡配戴方式 (Eyewear Placement)', section: 'wardrobe' },
  { key: 'earringsAId', label: '人物 1 耳環', category: '耳環 (Earrings)', section: 'wardrobe' },
  { key: 'neckAccessoryAId', label: '人物 1 頸部', category: '頸部 (Neck Accessories)', section: 'wardrobe' },
  { key: 'waistAccessoryAId', label: '人物 1 腰部', category: '腰部配件 (Waist Accessories)', section: 'wardrobe' },
  { key: 'headphonesBId', label: '人物 2 耳機', category: ACCESSORY_CATEGORIES.headphones, defaultValue: accessoryNoneId('headphones'), section: 'wardrobe' },
  { key: 'headphonesBColorId', label: '人物 2 耳機配色', options: SHARED_COLOR_OPTIONS, defaultValue: 'none', section: 'wardrobe' },
  { key: 'faceCoveringBId', label: '人物 2 口鼻遮擋', category: ACCESSORY_CATEGORIES.faceCovering, defaultValue: accessoryNoneId('faceCovering'), section: 'wardrobe' },
  { key: 'faceCoveringBColorId', label: '人物 2 遮擋配色', options: SHARED_COLOR_OPTIONS, defaultValue: 'none', section: 'wardrobe' },
  { key: 'headAccessoryBId', label: '人物 2 頭部配件', category: '頭部配件 (Head Accessories)', section: 'wardrobe' },
  { key: 'headAccessoryBColorId', label: '人物 2 頭部配件配色', options: SHARED_COLOR_OPTIONS, defaultValue: 'none', section: 'wardrobe' },
  { key: 'eyewearBId', label: '人物 2 眼鏡本體', category: '眼鏡 (Eyewear)', section: 'wardrobe' },
  { key: 'eyewearBColorId', label: '人物 2 眼鏡配色', category: '眼鏡配色 (Eyewear Color)', section: 'wardrobe' },
  { key: 'eyewearBPlacementId', label: '人物 2 眼鏡配戴方式', category: '眼鏡配戴方式 (Eyewear Placement)', section: 'wardrobe' },
  { key: 'earringsBId', label: '人物 2 耳環', category: '耳環 (Earrings)', section: 'wardrobe' },
  { key: 'neckAccessoryBId', label: '人物 2 頸部', category: '頸部 (Neck Accessories)', section: 'wardrobe' },
  { key: 'waistAccessoryBId', label: '人物 2 腰部', category: '腰部配件 (Waist Accessories)', section: 'wardrobe' },
];

const REQUIRED_LOCK_KEYS = LOCK_DEFINITIONS.filter((definition) => definition.required).map((definition) => definition.key);
const LOCK_KEYS = new Set(LOCK_DEFINITIONS.map((definition) => definition.key));

const PARTIAL_REROLL_OPTIONS = [
  { key: 'styleId', label: 'Style' },
  { key: 'sceneAttributeId', label: 'Scene Attribute' },
  { key: 'locationId', label: 'Location' },
  { key: 'fixedCompositionSetId', label: 'Fixed Composition Set' },
  { key: 'fixedSetPositionId', label: 'Fixed Set Position' },
  { key: 'fixedSetBackgroundStateId', label: 'Fixed Set Background State' },
  { key: 'fixedSetCaptureModeId', label: 'Fixed Set Capture Mode' },
  { key: 'fixedSetPerformanceStateId', label: 'Fixed Set Performance State' },
  { key: 'framingId', label: 'Framing' },
  { key: 'angleId', label: 'Angle' },
  { key: 'orbitId', label: 'Orbit' },
  { key: 'lensId', label: 'Lens' },
  { key: 'apertureId', label: 'Aperture / Depth of Field' },
  { key: 'shutterId', label: 'Shutter / Motion Blur' },
  { key: 'opticalEffectId', label: 'Optical Effect' },
  { key: 'lightingId', label: 'Ambient Light Conditions' },
  { key: 'lightDirectionId', label: 'Subject Light Style' },
  { key: 'filmId', label: 'Rendering / Color Grade' },
  { key: 'outfitPresetId', label: 'Outfit Preset' },
  { key: 'specialSubjectId', label: 'Special Subject' },
  { key: 'characterProfileId', label: 'Character Profile Card' },
  { key: 'bodyTypeId', label: 'Body Type' },
  { key: 'bodyTypeAId', label: 'Woman 1 Body Type' },
  { key: 'bodyTypeBId', label: 'Woman 2 Body Type' },
  { key: 'facialFeaturesId', label: 'Face' },
  { key: 'facialFeaturesAId', label: 'Woman 1 Facial Features' },
  { key: 'facialFeaturesBId', label: 'Woman 2 Facial Features' },
  { key: 'skinDetailsId', label: 'Skin' },
  { key: 'skinDetailsAId', label: 'Woman 1 Skin' },
  { key: 'skinDetailsBId', label: 'Woman 2 Skin' },
  { key: 'hairstyleId', label: 'Hairstyle Silhouette' },
  { key: 'hairstyleAId', label: 'Woman 1 Hairstyle Silhouette' },
  { key: 'hairstyleBId', label: 'Woman 2 Hairstyle Silhouette' },
  { key: 'hairStylingStateId', label: 'Hair Styling State' },
  { key: 'hairStylingStateAId', label: 'Woman 1 Hair Styling State' },
  { key: 'hairStylingStateBId', label: 'Woman 2 Hair Styling State' },
  { key: 'hairColorId', label: 'Hair Color' },
  { key: 'hairColorAId', label: 'Woman 1 Hair Color' },
  { key: 'hairColorBId', label: 'Woman 2 Hair Color' },
  { key: 'duoPoseId', label: 'Duo Action Scenario' },
  { key: 'duoPoseBaseId', label: 'Duo Posture Base' },
  { key: 'duoExpressionId', label: 'Duo Expression' },
  { key: 'expressionId', label: 'Expression' },
  { key: 'poseId', label: 'Pose' },
  { key: 'specialActionId', label: 'Special Action' },
  { key: 'specialOutfitId', label: 'Special Outfit' },
  { key: 'completeLookPaletteId', label: 'Complete Look Palette' },
  { key: 'outfitPresetId', label: 'Outfit Preset' },
  { key: 'outfitPresetColorId', label: 'Outfit Preset Color' },
  { key: 'outfitPresetPrimaryColorId', label: 'Outfit Preset Primary Color' },
  { key: 'outfitPresetContrastColorId', label: 'Outfit Preset Contrast Color' },
  { key: 'outfitPresetLockedPaletteId', label: 'Outfit Preset Locked Palette' },
  { key: 'specialOutfitAId', label: 'Woman 1 Special Outfit' },
  { key: 'completeLookPaletteAId', label: 'Woman 1 Complete Look Palette' },
  { key: 'outfitPresetAId', label: 'Woman 1 Outfit Preset' },
  { key: 'outfitPresetAColorId', label: 'Woman 1 Outfit Preset Color' },
  { key: 'outfitPresetAPrimaryColorId', label: 'Woman 1 Outfit Preset Primary Color' },
  { key: 'outfitPresetAContrastColorId', label: 'Woman 1 Outfit Preset Contrast Color' },
  { key: 'outfitPresetALockedPaletteId', label: 'Woman 1 Outfit Preset Locked Palette' },
  { key: 'specialOutfitBId', label: 'Woman 2 Special Outfit' },
  { key: 'completeLookPaletteBId', label: 'Woman 2 Complete Look Palette' },
  { key: 'outfitPresetBId', label: 'Woman 2 Outfit Preset' },
  { key: 'outfitPresetBColorId', label: 'Woman 2 Outfit Preset Color' },
  { key: 'outfitPresetBPrimaryColorId', label: 'Woman 2 Outfit Preset Primary Color' },
  { key: 'outfitPresetBContrastColorId', label: 'Woman 2 Outfit Preset Contrast Color' },
  { key: 'outfitPresetBLockedPaletteId', label: 'Woman 2 Outfit Preset Locked Palette' },
  { key: 'topId', label: 'Top' },
  { key: 'topAId', label: 'Woman 1 Top' },
  { key: 'topBId', label: 'Woman 2 Top' },
  { key: 'topFitId', label: 'Top Fit' },
  { key: 'topFitAId', label: 'Woman 1 Top Fit' },
  { key: 'topFitBId', label: 'Woman 2 Top Fit' },
  { key: 'topStylingId', label: 'Top Styling' },
  { key: 'topStylingAId', label: 'Woman 1 Top Styling' },
  { key: 'topStylingBId', label: 'Woman 2 Top Styling' },
  { key: 'topBottomPaletteId', label: 'Special Top/Bottom Palette' },
  { key: 'topBottomPaletteAId', label: 'Woman 1 Special Top/Bottom Palette' },
  { key: 'topBottomPaletteBId', label: 'Woman 2 Special Top/Bottom Palette' },
  { key: 'topColorId', label: 'Top Color' },
  { key: 'topAColorId', label: 'Woman 1 Top Color' },
  { key: 'topBColorId', label: 'Woman 2 Top Color' },
  { key: 'topPatternId', label: 'Top Surface Design' },
  { key: 'topAPatternId', label: 'Woman 1 Top Surface Design' },
  { key: 'topBPatternId', label: 'Woman 2 Top Surface Design' },
  { key: 'dressId', label: 'Dress' },
  { key: 'dressAId', label: 'Woman 1 Dress' },
  { key: 'dressBId', label: 'Woman 2 Dress' },
  { key: 'dressColorId', label: 'Dress Color' },
  { key: 'dressAColorId', label: 'Woman 1 Dress Color' },
  { key: 'dressBColorId', label: 'Woman 2 Dress Color' },
  { key: 'pantsId', label: 'Pants' },
  { key: 'pantsAId', label: 'Woman 1 Pants' },
  { key: 'pantsBId', label: 'Woman 2 Pants' },
  { key: 'skirtId', label: 'Skirt' },
  { key: 'skirtAId', label: 'Woman 1 Skirt' },
  { key: 'skirtBId', label: 'Woman 2 Skirt' },
  { key: 'bottomFitId', label: 'Bottom Fit' },
  { key: 'bottomFitAId', label: 'Woman 1 Bottom Fit' },
  { key: 'bottomFitBId', label: 'Woman 2 Bottom Fit' },
  { key: 'bottomRiseId', label: 'Bottom Rise' },
  { key: 'bottomRiseAId', label: 'Woman 1 Bottom Rise' },
  { key: 'bottomRiseBId', label: 'Woman 2 Bottom Rise' },
  { key: 'bottomColorId', label: 'Bottom Color' },
  { key: 'bottomAColorId', label: 'Woman 1 Bottom Color' },
  { key: 'bottomBColorId', label: 'Woman 2 Bottom Color' },
  { key: 'bottomPatternId', label: 'Bottom Surface Design' },
  { key: 'bottomAPatternId', label: 'Woman 1 Bottom Surface Design' },
  { key: 'bottomBPatternId', label: 'Woman 2 Bottom Surface Design' },
  { key: 'outerwearId', label: 'Outerwear' },
  { key: 'outerwearFitId', label: 'Outerwear Fit' },
  { key: 'outerwearColorId', label: 'Outerwear Color' },
  { key: 'outerwearPatternId', label: 'Outerwear Surface Design' },
  { key: 'outerwearOpeningId', label: 'Outerwear Opening' },
  { key: 'outerwearStylingId', label: 'Outerwear Styling' },
  { key: 'legwearId', label: 'Legwear' },
  { key: 'legwearColorId', label: 'Legwear Color' },
  { key: 'shoesId', label: 'Shoes' },
  { key: 'shoesColorId', label: 'Shoes Color' },
  { key: 'outerwearAId', label: 'Woman 1 Outerwear' },
  { key: 'outerwearAFitId', label: 'Woman 1 Outerwear Fit' },
  { key: 'outerwearAColorId', label: 'Woman 1 Outerwear Color' },
  { key: 'outerwearAPatternId', label: 'Woman 1 Outerwear Surface Design' },
  { key: 'outerwearAOpeningId', label: 'Woman 1 Outerwear Opening' },
  { key: 'outerwearAStylingId', label: 'Woman 1 Outerwear Styling' },
  { key: 'legwearAId', label: 'Woman 1 Legwear' },
  { key: 'legwearAColorId', label: 'Woman 1 Legwear Color' },
  { key: 'shoesAId', label: 'Woman 1 Shoes' },
  { key: 'shoesAColorId', label: 'Woman 1 Shoes Color' },
  { key: 'outerwearBId', label: 'Woman 2 Outerwear' },
  { key: 'outerwearBFitId', label: 'Woman 2 Outerwear Fit' },
  { key: 'outerwearBColorId', label: 'Woman 2 Outerwear Color' },
  { key: 'outerwearBPatternId', label: 'Woman 2 Outerwear Surface Design' },
  { key: 'outerwearBOpeningId', label: 'Woman 2 Outerwear Opening' },
  { key: 'outerwearBStylingId', label: 'Woman 2 Outerwear Styling' },
  { key: 'legwearBId', label: 'Woman 2 Legwear' },
  { key: 'legwearBColorId', label: 'Woman 2 Legwear Color' },
  { key: 'shoesBId', label: 'Woman 2 Shoes' },
  { key: 'shoesBColorId', label: 'Woman 2 Shoes Color' },
  { key: 'headphonesId', label: 'Headphones' },
  { key: 'headphonesColorId', label: 'Headphones Color' },
  { key: 'faceCoveringId', label: 'Face Covering' },
  { key: 'faceCoveringColorId', label: 'Face Covering Color' },
  { key: 'headAccessoryId', label: 'Head Accessory' },
  { key: 'headAccessoryColorId', label: 'Head Accessory Color' },
  { key: 'eyewearId', label: 'Eyewear Frame' },
  { key: 'eyewearColorId', label: 'Eyewear Color' },
  { key: 'eyewearPlacementId', label: 'Eyewear Placement' },
  { key: 'earringsId', label: 'Earrings' },
  { key: 'nosePiercingId', label: 'Nose Piercing' },
  { key: 'lipPiercingId', label: 'Lip Piercing' },
  { key: 'neckAccessoryId', label: 'Neck Accessory' },
  { key: 'waistAccessoryId', label: 'Waist Accessory' },
  { key: 'headphonesAId', label: 'Woman 1 Headphones' },
  { key: 'headphonesAColorId', label: 'Woman 1 Headphones Color' },
  { key: 'faceCoveringAId', label: 'Woman 1 Face Covering' },
  { key: 'faceCoveringAColorId', label: 'Woman 1 Face Covering Color' },
  { key: 'headAccessoryAId', label: 'Woman 1 Head Accessory' },
  { key: 'headAccessoryAColorId', label: 'Woman 1 Head Accessory Color' },
  { key: 'eyewearAId', label: 'Woman 1 Eyewear Frame' },
  { key: 'eyewearAColorId', label: 'Woman 1 Eyewear Color' },
  { key: 'eyewearAPlacementId', label: 'Woman 1 Eyewear Placement' },
  { key: 'earringsAId', label: 'Woman 1 Earrings' },
  { key: 'neckAccessoryAId', label: 'Woman 1 Neck Accessory' },
  { key: 'waistAccessoryAId', label: 'Woman 1 Waist Accessory' },
  { key: 'headphonesBId', label: 'Woman 2 Headphones' },
  { key: 'headphonesBColorId', label: 'Woman 2 Headphones Color' },
  { key: 'faceCoveringBId', label: 'Woman 2 Face Covering' },
  { key: 'faceCoveringBColorId', label: 'Woman 2 Face Covering Color' },
  { key: 'headAccessoryBId', label: 'Woman 2 Head Accessory' },
  { key: 'headAccessoryBColorId', label: 'Woman 2 Head Accessory Color' },
  { key: 'eyewearBId', label: 'Woman 2 Eyewear Frame' },
  { key: 'eyewearBColorId', label: 'Woman 2 Eyewear Color' },
  { key: 'eyewearBPlacementId', label: 'Woman 2 Eyewear Placement' },
  { key: 'earringsBId', label: 'Woman 2 Earrings' },
  { key: 'neckAccessoryBId', label: 'Woman 2 Neck Accessory' },
  { key: 'waistAccessoryBId', label: 'Woman 2 Waist Accessory' },
];

const CUSTOM_GROUP_OPTIONS = [
  { value: 'Regional', label: 'Photography Style' },
  { value: 'Locations', label: 'Location' },
  { value: 'Wardrobe', label: 'Wardrobe' },
  { value: 'Character', label: 'Character' },
  { value: 'CameraLighting', label: 'Camera & Lighting' },
];

const VISIBILITY_ORDER = {
  wide: 0,
  full: 1,
  medium: 2,
  portrait: 3,
  close: 4,
};

const stripMarkdown = (text = '') => text.replace(/[`*]/g, '').replace(/\s+/g, ' ').trim();

const slugify = (text = '') =>
  stripMarkdown(text)
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
    .replace(/^-+|-+$/g, '');

const sample = (arr, random = Math.random) => arr[Math.floor(random() * arr.length)];
const sampleNonNone = (arr, random = Math.random) => {
  const nonNone = arr.filter((item) => !isNoneLikeItem(item));
  return sample(nonNone.length > 0 ? nonNone : arr, random);
};
const isRandomOption = (item) => item?.id === 'random';
const isRandomLockValue = (value) => value === 'random';

function normalizePreviewExclusionId(value) {
  if (typeof value !== 'string') return '';
  const normalized = value.trim().replace(/:[ab]$/g, '');
  if (!normalized || normalized === 'none' || normalized === 'random') return '';
  return normalized;
}

function buildPreviewRerollExclusions(selection = null) {
  const idByKey = new Map();

  Object.entries(selection || {}).forEach(([key, value]) => {
    const values = Array.isArray(value) ? value : [value];
    const ids = values.map(normalizePreviewExclusionId).filter(Boolean);
    if (ids.length > 0) idByKey.set(key, new Set(ids));
  });

  const getIds = (keys = []) => {
    const ids = new Set();
    keys.forEach((key) => {
      idByKey.get(key)?.forEach((id) => ids.add(id));
    });
    return ids;
  };

  const excludes = (keys = [], itemOrId = null) => {
    const ids = getIds(keys);
    if (ids.size === 0) return false;
    const normalizedId = normalizePreviewExclusionId(typeof itemOrId === 'string' ? itemOrId : itemOrId?.id);
    if (normalizedId && ids.has(normalizedId)) return true;
    const baseId = typeof itemOrId === 'string'
      ? normalizePreviewExclusionId(itemOrId)
      : normalizePreviewExclusionId(getBaseWardrobeItemId(itemOrId));
    return Boolean(baseId && ids.has(baseId));
  };

  const filterCandidates = (candidates = [], keys = []) => {
    const filtered = candidates.filter((item) => !excludes(keys, item));
    return filtered.length > 0 ? filtered : candidates;
  };

  return { excludes, filterCandidates, getIds };
}

const EMPTY_PREVIEW_REROLL_EXCLUSIONS = buildPreviewRerollExclusions();

const WARDROBE_RANDOM_OPTIONS = {
  specialOutfit: {
    id: 'random',
    zh: '隨機',
    en: 'random special outfit',
    desc: 'Randomly select one non-empty special outfit when generating.',
    random: true,
    meta: { tags: ['random'] },
  },
  outfitPreset: {
    id: 'random',
    zh: '隨機',
    en: 'random outfit preset',
    desc: 'Randomly select one non-empty outfit preset when generating.',
    random: true,
    meta: { tags: ['random'] },
  },
  dress: {
    id: 'random',
    zh: '隨機',
    en: 'random dress',
    desc: 'Randomly select one non-empty dress when generating.',
    random: true,
    meta: { tags: ['random'] },
  },
};

const prependRandomOption = (options, randomOption) => {
  const withoutRandom = (options || []).filter((option) => option.id !== randomOption.id);
  return [randomOption, ...withoutRandom];
};

const withTags = (...parts) =>
  Array.from(
    new Set(
      parts
        .flat()
        .filter(Boolean)
        .map((tag) => String(tag))
    )
  );

const toHaystack = (...parts) => stripMarkdown(parts.filter(Boolean).join(' | ')).toLowerCase();

const hasAny = (text, keywords) => keywords.some((keyword) => text.includes(keyword));

const DUO_WARDROBE_DIFFERENTIATION_PROMPT = 'coordinated but clearly distinct outfits, avoid identical garment colors, avoid matching top colors, keep each woman styling visually separate';

function getDuoWardrobeColorFamily(color) {
  if (!color || isNoneLikeItem(color)) return '';
  const haystack = toHaystack(color.id, color.zh, color.en);

  if (hasAny(haystack, ['multicolor', 'colorful', 'stripe', '彩色'])) return 'multi';
  if (hasAny(haystack, ['black', 'noir', 'void', 'graphite', 'blackwater', '黑'])) return 'black';
  if (hasAny(haystack, ['white', 'off-white', 'cream', 'ivory', 'vanilla', 'arctic', 'ethereal dawn', '白', '米白', '奶油'])) return 'light-neutral';
  if (hasAny(haystack, ['grey', 'gray', 'silver', 'chrome', 'gunmetal', '灰', '銀'])) return 'grey-metal';
  if (hasAny(haystack, ['brown', 'mocha', 'espresso', 'chocolate', 'coffee', 'clay', 'wood', 'dune', 'sand', '棕', '咖啡', '陶', '沙'])) return 'brown';
  if (hasAny(haystack, ['blue', 'navy', 'indigo', 'lagoon', 'harbor', 'tide', '藍', '靛'])) return 'blue';
  if (hasAny(haystack, ['red', 'raspberry', 'berry', 'burgundy', 'claret', '紅', '莓', '酒'])) return 'red';
  if (hasAny(haystack, ['pink', 'rose', 'fuchsia', 'blush', 'peony', 'cherry blossom', '粉', '玫瑰', '櫻花'])) return 'pink';
  if (hasAny(haystack, ['green', 'lime', 'chartreuse', 'mint', 'matcha', 'hunter', 'cabbage', 'turquoise', '綠', '萊姆', '薄荷', '抹茶'])) return 'green';
  if (hasAny(haystack, ['yellow', 'butter', 'lemon', 'pikachu', 'jasmine', 'xanthous', 'goose', '黃'])) return 'yellow';
  if (hasAny(haystack, ['purple', 'violet', 'lilac', 'lavender', 'grape', 'thistle', 'empress', '紫', '丁香', '薰衣草'])) return 'purple';
  if (hasAny(haystack, ['orange', 'phoenix', 'dragon fire', '橘', '橙'])) return 'orange';
  if (hasAny(haystack, ['gold', '金'])) return 'gold';

  return haystack;
}

function duoWardrobeColorsConflict(color, compareColor) {
  if (!color || !compareColor || isNoneLikeItem(color) || isNoneLikeItem(compareColor)) return false;
  if (color.id && compareColor.id && color.id === compareColor.id) return true;
  const colorLabel = stripMarkdown(color.en || color.zh || '').toLowerCase();
  const compareLabel = stripMarkdown(compareColor.en || compareColor.zh || '').toLowerCase();
  if (colorLabel && compareLabel && colorLabel === compareLabel) return true;

  const family = getDuoWardrobeColorFamily(color);
  const compareFamily = getDuoWardrobeColorFamily(compareColor);
  return Boolean(family && compareFamily && family === compareFamily);
}

function sampleColorAvoiding(options, avoidColors = [], colorGetter = (item) => item, random = Math.random) {
  const nonNone = options.filter((item) => !isNoneLikeItem(item));
  const safeCandidates = nonNone.filter((item) => !avoidColors.some((color) => duoWardrobeColorsConflict(colorGetter(item), color)));
  return sample(safeCandidates.length > 0 ? safeCandidates : nonNone.length > 0 ? nonNone : options, random);
}

function getBaseWardrobeItemId(item) {
  return item?.id?.replace(/:[ab]$/g, '') || '';
}

function hasDuoRoleMainWardrobe(wardrobeSlots) {
  return Boolean(
    wardrobeSlots.outfitPresetA || wardrobeSlots.outfitPresetB ||
    wardrobeSlots.dressA || wardrobeSlots.dressB ||
    wardrobeSlots.topA || wardrobeSlots.topB ||
    wardrobeSlots.pantsA || wardrobeSlots.pantsB ||
    wardrobeSlots.skirtA || wardrobeSlots.skirtB
  );
}

function shouldAddDuoWardrobeDifferentiationPrompt(context, wardrobeSlots) {
  if (context?.subject?.count !== 2 || !hasDuoRoleMainWardrobe(wardrobeSlots)) return false;
  const locks = context.locks || {};
  const explicitSameTopColor = Boolean(locks.topAColorId && locks.topBColorId && locks.topAColorId === locks.topBColorId);
  const explicitSamePalette = Boolean(
    locks.topBottomPaletteAId &&
    locks.topBottomPaletteBId &&
    locks.topBottomPaletteAId === locks.topBottomPaletteBId &&
    !['none', 'random'].includes(locks.topBottomPaletteAId)
  );

  return !explicitSameTopColor && !explicitSamePalette;
}

const getByKey = (obj, key) => obj[key] || [];
const getByKeys = (obj, keys) => keys.flatMap((key) => getByKey(obj, key));

function inferFamily(category, item) {
  const haystack = toHaystack(category, item.zh, item.en, item.desc);

  if (hasAny(haystack, ['cyberpunk', '賽博'])) return 'cyberpunk';
  if (hasAny(haystack, ['techwear', '機能'])) return 'techwear';
  if (hasAny(haystack, ['streetwear', 'harajuku', '日系街頭'])) return 'streetwear';
  if (hasAny(haystack, ['y2k', '千禧'])) return 'y2k';
  if (hasAny(haystack, ['quiet luxury', 'minimalist', '極簡高級'])) return 'minimal';
  if (hasAny(haystack, ['parisian', '法式'])) return 'parisian';
  if (hasAny(haystack, ['punk', '龐克'])) return 'punk';
  if (hasAny(haystack, ['bohemian', 'ethnic', '民俗'])) return 'bohemian';
  if (hasAny(haystack, ['bdsm', 'bondage', '乳膠', 'latex', '束縛'])) return 'bdsm';
  if (hasAny(haystack, ['baroque', '巴洛克'])) return 'baroque';
  if (hasAny(haystack, ['victorian', '維多利亞'])) return 'victorian';
  if (hasAny(haystack, ['lolita', '蘿莉塔'])) return 'lolita';
  if (hasAny(haystack, ['jk uniform', 'schoolgirl', '水手服', '高校'])) return 'schoolgirl';
  if (hasAny(haystack, ['lingerie', '內衣', 'boudoir'])) return 'lingerie';
  if (hasAny(haystack, ['swimwear', '泳裝', 'bikini'])) return 'swimwear';
  if (hasAny(haystack, ['military', '軍裝', 'camouflage'])) return 'military';
  if (hasAny(haystack, ['industrial', '工業'])) return 'industrial';
  if (hasAny(haystack, ['vintage', 'retro', '復古'])) return 'retro';

  return 'neutral';
}

function inferStyleMeta(_category, item) {
  const haystack = toHaystack(item.zh, item.en, item.desc);
  const tags = [];

  if (hasAny(haystack, ['mika ninagawa', '蜷川實花', 'hyper-saturated theatrical'])) tags.push('high_saturation', 'dreamlike', 'artificial_light', 'controlled');
  if (hasAny(haystack, ['yoshihiko ueda', '上田義彥', 'low-key tonal calm'])) tags.push('moody', 'cool_grade', 'dramatic', 'natural_light_bias', 'low_key_bias');
  if (hasAny(haystack, ['osamu yokonami', '橫浪修', 'structured spacing'])) tags.push('minimal', 'structured', 'conceptual', 'soft_grade');
  if (hasAny(haystack, ['rinko kawauchi', '川內倫子', 'fragile quiet details'])) tags.push('soft_grade', 'natural_light_bias', 'high_key');
  if (hasAny(haystack, ['masumi ishida', '石田真澄', 'summer-color brightness'])) tags.push('soft_grade', 'natural_light_bias', 'film', 'lively');
  if (hasAny(haystack, ['orie ichihashi', '市橋織江', 'transparent natural-light quality'])) tags.push('soft_grade', 'natural_light_bias', 'film', 'cool_grade');
  if (hasAny(haystack, ['yoko takahashi', '高橋ヨーコ', 'sun-bleached portraiture'])) tags.push('soft_grade', 'natural_light_bias', 'bright_grade');
  if (hasAny(haystack, ['paolo roversi', '保羅・羅韋爾西', 'soft haze couture'])) tags.push('soft_grade', 'moody', 'elegant', 'controlled');
  if (hasAny(haystack, ['ellen von unwerth', '艾倫・馮・昂沃斯', 'playful editorial'])) tags.push('artificial_light', 'flash_bias', 'lively', 'editorial');
  if (hasAny(haystack, ['nan goldin', '南・戈爾丁', 'intimate diaristic'])) tags.push('film', 'warm_grade', 'raw', 'intimate');
  if (hasAny(haystack, ['juergen teller', '尤爾根・特勒', 'raw direct-flash'])) tags.push('artificial_light', 'flash_bias', 'raw', 'editorial');
  if (hasAny(haystack, ['richard avedon', '理察・阿維頓', 'clean negative space'])) tags.push('minimal', 'controlled', 'editorial', 'clean_grade');
  if (hasAny(haystack, ['alec soth', '亞歷克・索斯', 'spacious documentary'])) tags.push('natural_light_bias', 'documentary', 'soft_grade', 'minimal');
  if (hasAny(haystack, ['sally mann', '莎莉・曼', 'wet-plate portraiture'])) tags.push('monochrome', 'moody', 'heritage_style', 'low_frequency_style');
  if (hasAny(haystack, ['wolfgang tillmans', '沃夫岡・提爾曼斯', 'informal framing'])) tags.push('natural_light_bias', 'documentary', 'lively', 'raw');
  if (hasAny(haystack, ['daido moriyama', '森山大道', 'high-contrast monochrome'])) tags.push('monochrome', 'high_contrast', 'raw', 'low_frequency_style');
  if (hasAny(haystack, ['nobuyoshi araki', '荒木經惟', 'raw intimate diaristic'])) tags.push('film', 'flash_bias', 'raw', 'intimate');
  if (hasAny(haystack, ['kishin shinoyama', '篠山紀信', 'polished japanese gravure'])) tags.push('clean_grade', 'beauty', 'controlled', 'editorial');
  if (hasAny(haystack, ['chikashi suzuki', '鈴木親', 'relaxed fashion editorial'])) tags.push('natural_light_bias', 'film', 'soft_grade', 'editorial');
  if (hasAny(haystack, ['yuki aoyama', '青山裕企', 'simple subject distance'])) tags.push('natural_light_bias', 'lively', 'clean_grade');
  if (hasAny(haystack, ['yuhki toyama', '奧山由之', 'coming-of-age atmosphere'])) tags.push('natural_light_bias', 'soft_grade', 'cinematic');
  if (hasAny(haystack, ['leslie kee', 'レスリー・キー', 'star portrait photography'])) tags.push('clean_grade', 'beauty', 'controlled', 'editorial');
  if (hasAny(haystack, ['eikoh hosoe', '細江英公', 'dramatic monochrome art'])) tags.push('monochrome', 'dramatic', 'controlled', 'low_frequency_style');
  if (hasAny(haystack, ['guy bourdin', '蓋・布爾丁', 'bold narrative fashion'])) tags.push('dramatic', 'high_saturation', 'editorial', 'controlled');
  if (hasAny(haystack, ['miles aldridge', '邁爾斯・奧爾德里奇', 'hyper-stylized fashion'])) tags.push('high_saturation', 'artificial_light', 'controlled', 'editorial');
  if (hasAny(haystack, ['elsa bleda', '艾爾莎·布萊達', 'nocturnal neon'])) tags.push('neon', 'artificial_light', 'night_bias', 'moody');

  return { tags: withTags(tags) };
}

function inferLocationMeta(category, item) {
  const haystack = toHaystack(category, item.zh, item.en, item.desc);
  const itemHaystack = toHaystack(item.zh, item.en, item.desc);
  const itemPromptHaystack = toHaystack(item.zh, item.en);
  const tags = [];

  if (hasAny(haystack, ['studio sets', '攝影棚與背景'])) tags.push('indoor', 'set', 'controlled', 'studio');
  if (hasAny(haystack, ['urban & social snapshots', '城市與社群感'])) tags.push('urban');
  if (hasAny(haystack, ['indoor & lifestyle', '生活感室內'])) tags.push('indoor');
  if (hasAny(haystack, ['nature & outdoors', '自然與戶外'])) tags.push('outdoor', 'natural');
  if (hasAny(haystack, ['abandoned & underground', '地下與廢墟風格'])) tags.push('ruin');
  if (hasAny(haystack, ['other dedicated scenes', '其他專屬場景'])) tags.push('other_scene');

  if (hasAny(haystack, ['hotel', 'boutique hotel', '旅館', '飯店'])) tags.push('hospitality', 'indoor');
  if (hasAny(haystack, ['apartment', 'bedroom', 'living room', 'home kitchen', 'domestic kitchen', '臥室', '公寓', '客廳', '住宅廚房'])) tags.push('residential', 'indoor');
  if (hasAny(haystack, ['interior', 'inside', 'room', 'hallway', 'corridor', 'stairwell', 'stairwell shaft', 'seating', 'dining aisle', 'bathroom', 'vanity', 'mirror', 'store interior', 'kitchen', '店內', '室內', '房間', '浴室', '鏡前', '樓梯井', '長椅區', '廚房'])) {
    tags.push('indoor');
  }
  if (hasAny(haystack, ['ryokan', 'engawa', 'wooden deck', 'veranda', '緣側', '木廊'])) tags.push('outdoor');
  if (hasAny(haystack, ['plaza', 'pedestrian', 'crosswalk', 'sidewalk', 'street', 'streetfront', 'square', 'lawn edge', 'outdoor', 'shoreline', 'beach', 'park', 'deck', 'avenue', 'station front', '廣場', '行人區', '人行道', '街頭', '街角', '穿越口', '草地邊', '海灘', '岩岸', '公園', '木棧道', '戶外'])) {
    tags.push('outdoor');
  }
  if (hasAny(haystack, ['café', 'bar entrance', 'storefront', 'shopfront', 'night market', 'mall', 'laundromat', '咖啡', '夜市', '商場'])) {
    tags.push('commercial');
  }
  if (hasAny(haystack, ['bookstore', 'bookshop', 'used-book', 'used book shop', 'antique book', '古書', '二手書店', '書店'])) {
    tags.push('commercial', 'heritage', 'indoor');
  }
  if (hasAny(haystack, ['subway', 'platform', 'station', 'train car', 'commuter train', 'carriage', 'railway carriage', 'grab poles', 'hand straps', '地鐵', '月台', '電車', '車廂', '吊環', '扶手柱'])) tags.push('transit', 'urban');
  if (hasAny(haystack, ['factory', 'control room', 'train yard', 'scaffolding', 'construction', '工廠', '工地', '機房'])) tags.push('industrial');
  if (hasAny(haystack, ['hospital', 'operating room', 'ward', 'classroom', 'music room', 'school', '病房', '診療室', '教室'])) {
    tags.push('institutional', 'indoor');
  }
  if (hasAny(haystack, ['opera house', 'mansion', 'library', 'old town', 'townhouse', '洋房', '歌劇院', '大宅', '老城'])) {
    tags.push('heritage');
  }
  if (hasAny(haystack, ['british vintage', 'sash window', 'framed paintings', 'porcelain trinkets', '英倫復古', '古董鐘'])) {
    tags.push('heritage', 'indoor');
  }
  if (hasAny(haystack, ['ryokan', 'engawa', 'traditional japanese', 'washitsu', '緣側', '和室', '日式旅館'])) {
    tags.push('heritage');
  }
  if (hasAny(haystack, ['beach', 'shoreline', 'coastline', 'lake', 'lakeside', 'marina', 'harbor', 'waterfront', 'dockside', 'yacht', 'sailboat', 'pier', 'sand dune', '沙丘', '海灘', '湖邊', '岩岸', '碼頭', '港灣', '水岸', '遊艇', '帆船'])) {
    tags.push('waterfront', 'outdoor', 'natural');
  }
  if (hasAny(haystack, ['poolside', 'swimming pool', 'resort pool', '泳池'])) {
    tags.push('waterfront', 'outdoor');
  }
  if (hasAny(haystack, ['river-view', 'riverside', 'river channel', 'river below', 'riverbank', 'canal water', '河流', '河景', '河道'])) {
    tags.push('waterfront', 'outdoor');
  }
  if (hasAny(haystack, ['forest', 'grass', 'sunflower', 'park', 'garden greenery', '庭院', '樹影', '森林', '草地', '花田', '公園'])) {
    tags.push('green_space');
  }
  if (hasAny(itemHaystack, ['bunker', 'drainage', 'tunnel', '地下', '排洪道'])) tags.push('subterranean');
  if (hasAny(itemPromptHaystack, ['white background', 'grey seamless', 'paper roll', 'backdrop', '白幕', '黑幕', '背景'])) tags.push('studio');
  if (hasAny(haystack, ['鏡面地板攝影棚', 'five-sided mirror chamber studio'])) {
    tags.push('mirror_studio', 'studio_lighting_scene');
  }
  if (hasAny(haystack, [
    '純潔白幕',
    '深邃黑幕',
    '莫蘭迪灰背景',
    '純藍背景',
    '純橘背景',
    '純紅背景',
    '純黃背景',
    '純紫背景',
    '純綠背景',
    '鮮豔撞色背景',
    'infinite white background',
    'infinite black background',
    'infinite muted grey background',
    'infinite solid blue background',
    'infinite solid orange background',
    'infinite solid red background',
    'infinite solid yellow background',
    'infinite solid purple background',
    'infinite solid green background',
    'infinite vibrant solid-color background',
  ])) {
    tags.push('solid_color_studio', 'studio_lighting_scene');
  }
  if (hasAny(haystack, ['CRT 電視牆攝影棚', 'retro cathode-ray display wall', 'seamless desaturated blue-grey floor and backdrop'])) {
    tags.push('studio_lighting_scene');
  }

  return { tags: withTags(tags) };
}

function inferFramingMeta(_category, item) {
  const haystack = toHaystack(item.zh, item.en, item.desc);

  if (isHeadDominantFraming(item)) return { visibility: 'portrait', tags: ['face_detail', 'upper_body_focus'] };
  if (hasAny(haystack, ['partial facial features', '局部五官特寫'])) return { visibility: 'close', tags: ['face_detail', 'partial_face'] };
  if (hasAny(haystack, ['only one half of the face', '半臉傾斜特寫'])) return { visibility: 'close', tags: ['face_detail', 'partial_face', 'dutch_bias'] };
  if (hasAny(haystack, ['entire face visible', '全臉傾斜特寫'])) return { visibility: 'close', tags: ['face_detail', 'full_face_offset', 'dutch_bias'] };
  if (hasAny(haystack, ['entire face filling almost the whole frame', '臉部特寫'])) return { visibility: 'close', tags: ['face_detail', 'full_face_tight'] };
  if (hasAny(haystack, ['tight bust-up portrait', '胸上特寫'])) return { visibility: 'portrait', tags: ['eye_contact_ok', 'face_detail', 'upper_body_focus'] };
  if (hasAny(haystack, ['extreme close-up', 'macro'])) return { visibility: 'close', tags: ['face_detail'] };
  if (hasAny(haystack, ['close-up', 'head and shoulders'])) return { visibility: 'portrait', tags: ['eye_contact_ok', 'face_detail'] };
  if (hasAny(haystack, ['medium shot', 'waist up'])) return { visibility: 'medium', tags: ['eye_contact_ok'] };
  if (hasAny(haystack, ['cowboy shot', 'knee up'])) return { visibility: 'medium', tags: ['pose_focus'] };
  if (hasAny(haystack, ['full body', 'full length'])) return { visibility: 'full', tags: ['outfit_focus'] };
  if (hasAny(haystack, ['wide shot', 'small figure', 'environmental portrait'])) return { visibility: 'wide', tags: ['environment_focus'] };

  return { visibility: 'medium', tags: [] };
}

function inferAngleMeta(_category, item) {
  const haystack = toHaystack(item.zh, item.en, item.desc);

  if (hasAny(haystack, ['high camera position', '高位俯視'])) return { tags: ['high_angle'] };
  if (hasAny(haystack, ['bird', 'top-down', 'zenith', 'overhead', '正上方俯視', '鳥瞰'])) return { tags: ['aerial', 'no_eye_contact', 'low_frequency_angle'] };
  if (hasAny(haystack, ['worm', '蟲眼視角'])) return { tags: ['low_angle', 'low_camera_height', 'near_foreground_perspective', 'low_frequency_angle'] };
  if (hasAny(haystack, ['floor-level', 'ground-level', '地面高度'])) return { tags: ['low_angle', 'low_camera_height', 'low_frequency_angle'] };
  if (hasAny(haystack, ['knee-level', '膝蓋高度'])) return { tags: ['low_camera_height', 'low_frequency_angle'] };
  if (hasAny(haystack, ['waist-level', 'hip-level', '腰部高度'])) return { tags: ['low_camera_height'] };
  if (hasAny(haystack, ['high angle'])) return { tags: ['high_angle'] };
  if (hasAny(haystack, ['low angle'])) return { tags: ['low_angle'] };
  if (hasAny(haystack, ['dutch angle'])) return { tags: ['dynamic', 'low_frequency_angle'] };

  return { tags: ['eye_contact_ok'] };
}

function inferOrbitMeta(_category, item) {
  const haystack = toHaystack(item.zh, item.en, item.desc);
  const tags = [];

  if (hasAny(haystack, ['front-facing', 'straight-on', '正面'])) tags.push('front_view', 'eye_contact_ok');
  if (hasAny(haystack, ['front three-quarter', 'slightly angled toward camera', 'softly turned toward camera', '45-degree', '315'])) {
    tags.push('front_three_quarter', 'three_quarter', 'eye_contact_ok');
  }
  if (hasAny(haystack, ['profile', '90-degree', '270'])) tags.push('profile_view');
  if (hasAny(haystack, ['rear three-quarter', 'partially turned away', 'body turned away', 'partial shoulder reveal', '135', '225'])) {
    tags.push('rear_three_quarter', 'three_quarter');
  }
  if (hasAny(haystack, ['back view', 'facing away', 'rear'])) tags.push('back_view', 'no_eye_contact');

  return { tags: withTags(tags) };
}

function getGarmentColorOption(id) {
  return SHARED_COLOR_OPTIONS.find((option) => option.id === id) || null;
}

function getLayerColorOption(id) {
  return SHARED_COLOR_OPTIONS.find((option) => option.id === id) || null;
}

function getLegwearColorOption(id) {
  return SHARED_COLOR_OPTIONS.find((option) => option.id === id) || null;
}

function getOutfitPresetColorOption(id) {
  return OUTFIT_PRESET_COLOR_OPTIONS.find((option) => option.id === id) || null;
}

function getOutfitPresetLockedPaletteOption(id) {
  return OUTFIT_PRESET_LOCKED_PALETTE_OPTIONS.find((option) => option.id === id) || null;
}

function getCompleteLookPaletteOption(id) {
  const option = COMPLETE_LOOK_PALETTE_OPTIONS.find((item) => item.id === id) || null;
  return option && option.id !== 'none' ? option : null;
}

function buildCompleteLookPaletteDirection(palette) {
  if (!palette || isNoneLikeItem(palette)) return '';
  const paletteText = stripMarkdown(palette.en || '').replace(/\s+/g, ' ').trim();
  if (!paletteText || paletteText === 'none') return '';
  return `outfit palette: ${paletteText}`;
}

function appendCompleteLookPaletteDirection(text, palette) {
  const base = stripMarkdown(text || '').replace(/\s+/g, ' ').trim();
  const paletteText = buildCompleteLookPaletteDirection(palette);
  if (!base) return paletteText;
  return paletteText ? `${base}, ${paletteText}` : base;
}

function normalizeLegacyOutfitPresetColors(locks = {}) {
  const next = { ...locks };
  const mappings = [
    ['outfitPresetColorId', 'outfitPresetPrimaryColorId'],
    ['outfitPresetAColorId', 'outfitPresetAPrimaryColorId'],
    ['outfitPresetBColorId', 'outfitPresetBPrimaryColorId'],
  ];

  mappings.forEach(([legacyKey, primaryKey]) => {
    const legacyValue = next[legacyKey] || '';
    const primaryValue = next[primaryKey] || '';

    if (!primaryValue && legacyValue) {
      next[primaryKey] = legacyValue;
    }
    if (!legacyValue && primaryValue) {
      next[legacyKey] = primaryValue;
    }
  });

  return next;
}

function getTopBottomPaletteOption(id, avoid = {}, random = Math.random) {
  const option = TOP_BOTTOM_PALETTE_OPTIONS.find((item) => item.id === id) || null;
  if (!option || option.id === 'none') return null;
  if (option.random) {
    const topColors = avoid.topColors || [];
    const bottomColors = avoid.bottomColors || [];
    const safeCandidates = TOP_BOTTOM_PALETTE_POOL.filter((palette) => (
      !topColors.some((color) => duoWardrobeColorsConflict(palette.topColor, color)) &&
      !bottomColors.some((color) => duoWardrobeColorsConflict(palette.bottomColor, color))
    ));
    return sample(safeCandidates.length > 0 ? safeCandidates : TOP_BOTTOM_PALETTE_POOL, random);
  }
  return option.topColor && option.bottomColor ? option : null;
}

function inferLightingMeta(category, item) {
  const haystack = toHaystack(category, item.zh, item.en, item.desc);
  const tags = [];
  const isLightStyleCategory = category === LIGHT_STYLE_CATEGORY;
  const isEnvironmentCategory = ENVIRONMENT_LIGHT_CATEGORIES.includes(category);

  if (isEnvironmentCategory) {
    if (hasAny(haystack, ['晴朗白日', 'clear daylight'])) {
      tags.push('natural_light', 'sunlight', 'day', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['藍天白雲', 'clear blue sky'])) {
      tags.push('natural_light', 'sunlight', 'day', 'clean_sky', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['夏日深藍積雲', 'deep azure summer sky', 'towering luminous white cumulus'])) {
      tags.push('natural_light', 'sunlight', 'day', 'clean_sky', 'summer_sky', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['雨前灰黑天空', 'charcoal-gray pre-rain sky', 'gray-black cloud mass'])) {
      tags.push('natural_light', 'cloudy', 'dark', 'dramatic', 'pre_rain_sky', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['正午烈日', 'harsh midday sun'])) {
      tags.push('natural_light', 'sunlight', 'day', 'harsh', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['陰天漫射', 'overcast sky'])) {
      tags.push('natural_light', 'diffused', 'cloudy', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['清晨薄霧', 'misty morning'])) {
      tags.push('natural_light', 'diffused', 'mist', 'cool', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['晨光日出', 'sunrise conditions'])) {
      tags.push('natural_light', 'sunlight', 'day', 'warm', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['黃昏夕陽', 'golden sunset'])) {
      tags.push('natural_light', 'sunlight', 'warm', 'dusk', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['藍調傍晚', 'blue hour'])) {
      tags.push('natural_light', 'dusk', 'cool', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['城市夜間混合光', '夜晚街燈', 'urban night ambience', 'warm-cool mixed city glow'])) {
      tags.push('artificial_light', 'dark', 'night_ambient', 'requires_urban_context', 'supports_outdoor', 'supports_urban', 'supports_commercial', 'supports_subterranean');
    }
    if (hasAny(haystack, ['月光夜色', 'moonlit night'])) {
      tags.push('natural_light', 'dark', 'cool', 'night_ambient', 'supports_outdoor', 'supports_natural', 'supports_urban');
    }
    if (item.zh === '城市高彩度夜色' || item.zh === '霓虹夜色' || hasAny(haystack, ['saturated-color urban night ambience', 'neon night conditions'])) {
      tags.push('artificial_light', 'neon', 'dark', 'requires_urban_context', 'supports_outdoor', 'supports_urban', 'supports_commercial', 'supports_subterranean');
    }
    if (hasAny(haystack, ['陰雨將至', 'storm-brewing conditions'])) {
      tags.push('natural_light', 'cloudy', 'dark', 'dramatic', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['雨天陰濕', 'rainy conditions'])) {
      tags.push('natural_light', 'rain', 'diffused', 'dark', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['雨後反光', 'post-rain'])) {
      tags.push('natural_light', 'rain', 'reflective', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['雪地冷光', 'snow-bright'])) {
      tags.push('natural_light', 'snow', 'cool', 'reflective', 'supports_outdoor', 'supports_natural', 'supports_urban');
    }
    if (hasAny(haystack, ['冬季灰冷', 'cold winter overcast conditions'])) {
      tags.push('natural_light', 'cloudy', 'cool', 'supports_outdoor', 'supports_natural', 'supports_urban');
    }
    if (hasAny(haystack, ['室內窗邊日光', 'indoor daylight by the window'])) {
      tags.push('window_light', 'natural_light', 'indoor', 'day', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['室內清晨冷白日光', 'indoor early-morning daylight'])) {
      tags.push('window_light', 'natural_light', 'indoor', 'day', 'cool', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['室內午後柔亮日光', 'indoor late-afternoon daylight'])) {
      tags.push('window_light', 'natural_light', 'indoor', 'day', 'soft_light', 'warm', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['室內陰影日光', 'indoor dim daylight'])) {
      tags.push('window_light', 'natural_light', 'indoor', 'diffused', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['室內陰雨昏暗天光', 'indoor rainy-day daylight'])) {
      tags.push('window_light', 'natural_light', 'indoor', 'rain', 'cloudy', 'diffused', 'dark', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['室內黃昏微暖餘光', 'indoor dusk afterglow'])) {
      tags.push('window_light', 'natural_light', 'indoor', 'dusk', 'warm', 'dark', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['室內暖色夜景', '室內暖光夜景', 'indoor warm night'])) {
      tags.push('artificial_light', 'indoor', 'warm', 'dark', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_commercial', 'supports_heritage');
    }
    if (hasAny(haystack, ['室內低照度暖色夜景', '室內夜晚低照度暖光', 'indoor low-light warm night ambience'])) {
      tags.push('artificial_light', 'indoor', 'warm', 'dark', 'soft_light', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['室內社交暖色夜景', '室內派對暖光夜景', 'warm low-light social interior ambience'])) {
      tags.push('artificial_light', 'indoor', 'warm', 'dark', 'soft_light', 'supports_indoor', 'supports_residential');
    }
    if (hasAny(haystack, ['室內極暖低照度', '室內燭光', 'very warm low-light interior ambience'])) {
      tags.push('artificial_light', 'indoor', 'warm', 'dark', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['室內冷白環境光', '室內冷色人造光', 'indoor cool artificial'])) {
      tags.push('artificial_light', 'indoor', 'cool', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_commercial', 'supports_heritage', 'supports_subterranean');
    }
    if (hasAny(haystack, ['室內冷白高亮日常', '室內冷白螢光日常', 'cool-white everyday interior ambience'])) {
      tags.push('artificial_light', 'indoor', 'cool', 'controlled', 'supports_indoor', 'supports_residential', 'supports_commercial', 'supports_hospitality', 'supports_subterranean');
    }
    if (hasAny(haystack, ['室內外光滲入微暗空間', 'dim interior lit mostly by exterior spill light'])) {
      tags.push('window_light', 'natural_light', 'indoor', 'dark', 'diffused', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['室內深夜冷暗微光', 'very dark late-night interior'])) {
      tags.push('window_light', 'natural_light', 'indoor', 'dark', 'cool', 'night_ambient', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage', 'supports_subterranean');
    }
    if (hasAny(haystack, ['室內高彩度色光夜景', '室內霓虹夜色', 'indoor saturated-color night ambience'])) {
      tags.push('artificial_light', 'indoor', 'neon', 'dark', 'supports_indoor', 'supports_commercial', 'supports_hospitality', 'supports_subterranean');
    }
    if (hasAny(haystack, ['高調純白攝影棚', 'high-key white studio lighting'])) {
      tags.push('artificial_light', 'indoor', 'studio_light', 'studio_scene_only', 'controlled', 'soft_light', 'supports_indoor', 'supports_studio', 'supports_commercial');
    }
    if (hasAny(haystack, ['柔霧美妝攝影棚', 'soft beauty studio lighting'])) {
      tags.push('artificial_light', 'indoor', 'studio_light', 'studio_scene_only', 'controlled', 'soft_light', 'portrait_light', 'supports_indoor', 'supports_studio', 'supports_commercial');
    }
    if (hasAny(haystack, ['舞台演出燈光', 'stage-inspired studio lighting'])) {
      tags.push('artificial_light', 'stage_light', 'studio_scene_only', 'dramatic', 'supports_indoor', 'supports_commercial', 'supports_studio');
    }
  }

  if (isEnvironmentCategory && !isNoneLikeItem(item)) {
    if (/(攝影棚|舞台)/.test(item.zh || '')) {
      tags.push('ambient_studio', 'ambient_indoor');
    } else if (String(item.zh || '').startsWith('室內')) {
      tags.push('ambient_indoor');
    } else {
      tags.push('ambient_outdoor');
    }
  }

  if (isLightStyleCategory) {
    if (hasAny(haystack, ['柔和順光', 'soft frontal key light', 'soft frontal subject light'])) {
      tags.push('soft_light', 'portrait_light', 'supports_indoor', 'supports_outdoor', 'supports_studio', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['均勻平光', 'flat even subject lighting'])) {
      tags.push('soft_light', 'controlled', 'supports_indoor', 'supports_outdoor', 'supports_studio', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['側向柔光', 'soft side key light', 'soft side light across the subject'])) {
      tags.push('soft_light', 'portrait_light', 'supports_indoor', 'supports_outdoor', 'supports_studio');
    }
    if (hasAny(haystack, ['側向硬光', 'hard side key light', 'hard side light across the subject'])) {
      tags.push('portrait_light', 'harsh', 'supports_indoor', 'supports_outdoor', 'supports_studio');
    }
    if (hasAny(haystack, ['側逆光', 'diagonal rear-side light'])) {
      tags.push('backlight', 'supports_indoor', 'supports_outdoor', 'supports_studio');
    }
    if (hasAny(haystack, ['逆光輪廓光', 'strong back rim light'])) {
      tags.push('backlight', 'supports_indoor', 'supports_outdoor', 'supports_studio');
    }
    if (hasAny(haystack, ['頂部照明', 'overhead top light', 'overhead subject light'])) {
      tags.push('overhead', 'supports_indoor', 'supports_outdoor', 'supports_studio');
    }
    if (hasAny(haystack, ['下方反射光', 'upward bounce fill', 'upward reflected fill'])) {
      tags.push('soft_light', 'portrait_light', 'reflective', 'supports_indoor', 'supports_outdoor');
    }
    if (hasAny(haystack, ['漫射霧光', 'diffused light wrapping around the subject', 'diffused wraparound light'])) {
      tags.push('soft_light', 'diffused', 'mist', 'supports_indoor', 'supports_outdoor');
    }
    if (hasAny(haystack, ['硬質晴光', 'hard direct sunlight'])) {
      tags.push('sunlight', 'harsh', 'hard_direct_sun', 'supports_outdoor', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['低光高反差', 'low-key subject lighting'])) {
      tags.push('dark', 'dramatic', 'artificial_light', 'low_key_subject', 'supports_indoor', 'supports_outdoor', 'supports_studio');
    }
    if (hasAny(haystack, ['高調亮光', 'high-key subject lighting'])) {
      tags.push('soft_light', 'studio_light', 'controlled', 'high_key_subject', 'supports_indoor', 'supports_outdoor', 'supports_studio');
    }
    if (hasAny(haystack, ['暖金黃昏色溫', 'warm golden-amber subject light color', 'warm golden-amber subject color'])) {
      tags.push('soft_light', 'warm', 'color_temperature', 'supports_indoor', 'supports_outdoor', 'supports_studio', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['冷白日光色溫', 'cool clean daylight color cast on the subject', 'cool clean daylight subject color'])) {
      tags.push('soft_light', 'cool', 'color_temperature', 'supports_indoor', 'supports_outdoor', 'supports_studio', 'supports_urban', 'supports_natural');
    }
    if (hasAny(haystack, ['室內暖白燈色溫', 'warm-white practical-lamp color cast on the subject', 'warm-white indoor subject color'])) {
      tags.push('soft_light', 'warm', 'color_temperature', 'indoor', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_commercial', 'supports_studio');
    }
    if (hasAny(haystack, ['冷藍夜色光', 'cool blue night-toned subject light'])) {
      tags.push('cool', 'dark', 'color_temperature', 'night_subject', 'supports_indoor', 'supports_outdoor', 'supports_studio', 'supports_urban', 'supports_subterranean');
    }
    if (hasAny(haystack, ['混合色溫光', 'mixed warm and cool subject lighting', 'mixed warm and cool subject light'])) {
      tags.push('artificial_light', 'mixed_color', 'supports_indoor', 'supports_outdoor', 'supports_commercial', 'supports_urban', 'supports_subterranean');
    }
    if (hasAny(haystack, ['霓虹染色光', 'neon color spill'])) {
      tags.push('artificial_light', 'neon', 'neon_subject', 'supports_indoor', 'supports_outdoor', 'supports_commercial', 'supports_urban', 'supports_subterranean');
    }
    if (hasAny(haystack, ['窗格投影光', 'window-frame pattern light'])) {
      tags.push('window_light', 'window_projection', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['百葉窗條紋投影光', 'window-blind stripe light'])) {
      tags.push('window_light', 'portrait_light', 'window_projection', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['冷調窗邊輪廓光', 'cool window-side rim light', 'cool window-side edge light'])) {
      tags.push('backlight', 'portrait_light', 'cool', 'indoor', 'supports_indoor', 'supports_residential', 'supports_hospitality', 'supports_heritage');
    }
    if (hasAny(haystack, ['斑駁樹影光', 'dappled leaf-shadow light'])) {
      tags.push('natural_light', 'sunlight', 'dappled_subject_light', 'supports_outdoor', 'supports_natural', 'supports_urban');
    }
    if (hasAny(haystack, ['潮濕反射光', 'wet-surface reflected fill light', 'wet-surface reflected fill'])) {
      tags.push('reflective', 'wet_surface', 'outdoor_only', 'supports_outdoor', 'supports_urban');
    }
    if (hasAny(haystack, ['局部暖光', 'local warm practical-light pool', 'localized warm subject light'])) {
      tags.push('artificial_light', 'warm', 'supports_indoor', 'supports_hospitality', 'supports_residential', 'supports_commercial');
    }
    if (hasAny(haystack, ['深夜邊緣微光', 'minimal nocturnal rim light', 'minimal nocturnal subject rim light'])) {
      tags.push('backlight', 'dark', 'cool', 'night_subject', 'supports_indoor', 'supports_outdoor', 'supports_studio', 'supports_urban', 'supports_subterranean');
    }
  }

  return { tags: withTags(tags) };
}

function inferCharacterMeta(category, item) {
  const haystack = toHaystack(category, item.zh, item.en, item.desc);
  let minVisibility = 'full';
  const tags = [];
  let archetype = null;

  if (category.includes('Body Type')) minVisibility = 'full';
  if (category.includes('Facial Features')) minVisibility = 'medium';
  if (category.includes('Skin Details')) minVisibility = 'portrait';
  if (category.includes('Hairstyle')) minVisibility = 'medium';
  if (category.includes('Hair Styling State')) minVisibility = 'medium';
  if (category.includes('Hair Color')) minVisibility = 'medium';
  if (category.includes('Expression')) minVisibility = 'full';
  if (category.includes('Pose')) minVisibility = 'full';
  if (category.includes('Special Actions')) minVisibility = 'medium';
  if (category.includes('Expression') && item.zh === '龐克挑釁吐舌') tags.push('manual_only');
  if (item.zh === '全無' && (category.includes('Body Type') || category.includes('Hair Styling State'))) tags.push('manual_only', 'optional_silence');

  if (hasAny(haystack, ['freckles', '雀斑', 'eyelashes', 'lip', 'nose', '瞳', 'gaze', 'eye contact'])) {
    if (!category.includes('Expression')) {
      minVisibility = 'portrait';
      tags.push('fine_detail');
    }
  }

  if (category.includes('Skin Details')) tags.push('skin_detail');

  if (category.includes('Hair Color')) {
    if (hasAny(haystack, [
      '內層染',
      '挑染',
      '分色',
      '漸層',
      '耳圈染',
      '亮綠',
      '深綠',
      '桃紅',
      '寶藍',
      '亮黃',
      '亮紫',
      'neon green',
      'forest green',
      'hot pink',
      'cobalt blue',
      'bright lemon yellow',
      'electric purple',
      'highlights',
      'split dye',
      'gradient',
      'inner layer',
      'face-framing',
      'statement color',
      'fashion color',
      'fantasy color',
      'solid dye',
    ])) {
      tags.push('special_hair_color');
    } else {
      tags.push('mainstream_hair_color');
    }
  }

  if (hasAny(haystack, ['top-down', 'aerial view', '俯拍'])) tags.push('requires_aerial');
  if (category.includes('Special Actions')) {
    tags.push('special_action');
    if (hasAny(haystack, ['social-media self-portrait', 'self-portrait energy', 'mirror selfie', 'boyfriend-perspective', 'best-friend-perspective', '自然自拍', '鏡子自拍', '男友視角', '閨蜜視角'])) {
      minVisibility = 'medium';
      tags.push('social_shooting_action');
    }
    if (hasAny(haystack, ['lipstick', '口紅', 'coffee', '咖啡', 'lollipop', '棒棒糖', 'cigarette', '抽煙'])) {
      minVisibility = 'medium';
      tags.push('prop_action', 'face_action');
    }
    if (hasAny(haystack, ['stocking', '絲襪', 'hosiery'])) {
      minVisibility = 'full';
      tags.push('prop_action', 'leg_focus_action');
    }
    if (hasAny(haystack, ['armchair', '沙發', 'ornate carved'])) {
      minVisibility = 'full';
      tags.push('scene_override', 'large_prop_action');
    }
    if (hasAny(haystack, ['one shoulder', '肩線', 'pulling the top partially off'])) {
      minVisibility = 'medium';
      tags.push('wardrobe_action');
    }
    if (hasAny(haystack, ['stomach', '俯臥', '趴臥', 'reclining', '斜躺', 'all fours', '四足', 'knees on the ground', 'large pillow', '抱枕', 'kneeling', '跪姿', '跪坐', 'feet tucked under'])) {
      minVisibility = 'full';
      tags.push('full_body_action');
    }
  }
  if (hasAny(haystack, ['korean', 'idol'])) archetype = 'korean';
  if (hasAny(haystack, ['nordic', 'scandinavian'])) archetype = 'nordic';
  if (hasAny(haystack, ['east asian', 'asian'])) archetype = 'east_asian';
  if (hasAny(haystack, ['western', 'hollywood', 'american'])) archetype = 'western';
  if (hasAny(haystack, ['french'])) archetype = 'french';

  return { minVisibility, tags: withTags(tags), archetype };
}

function inferWardrobeMeta(category, item) {
  const family = inferFamily(category, item);
  const haystack = toHaystack(category, item.zh, item.en, item.desc);
  const tags = [];

  if (item.zh === '全無' && (category.includes('Outerwear Opening') || category.includes('Eyewear Placement'))) tags.push('optional_silence');
  if (hasAny(haystack, ['latex', 'glossy', 'sheer', 'lingerie', 'bikini'])) tags.push('revealing');
  if (hasAny(haystack, ['utility', 'tactical', 'combat'])) tags.push('utilitarian');
  if (hasAny(haystack, ['lace', 'corset', 'victorian'])) tags.push('ornate');
  if (hasAny(haystack, ['oversized', 'streetwear'])) tags.push('streetwear');
  if (hasAny(haystack, ['swimwear', 'beach'])) tags.push('outdoor_bias');
  if (category.includes('連身') || category.includes('Dresses')) tags.push('dress');
  if (category.includes('褲裝') || category.includes('Pants')) tags.push('pants');
  if (category.includes('裙裝') || category.includes('Skirts')) tags.push('skirt');
  if (category.includes('襪類') || category.includes('Legwear')) tags.push('legwear');
  if (
    category.includes('眼鏡')
    || category.includes('耳環')
    || category.includes('頸部')
    || category.includes('Eyewear')
    || category.includes('Earrings')
    || category.includes('Neck Accessories')
    || category.includes('Nose Piercings')
    || category.includes('Lip Piercings')
  ) tags.push('accessory_small');
  if (hasAny(haystack, ['no head accessories', 'no eyewear', 'no earrings', 'no nose piercing', 'no lip piercing', 'no neck accessories', 'no waist accessories', '全無'])) tags.push('no_accessory');
  if (hasAny(haystack, ['choker', '頸圈', '頸鍊', '扣環頸鏈'])) tags.push('edgy_accessory');
  if (hasAny(haystack, ['tailored', 'blazer', 'loafers', 'pencil skirt', 'silk maxi skirt', '細帶高跟', '西裝'])) tags.push('elegant');
  if (hasAny(haystack, ['pleated', 'sailor', 'over-knee socks', 'jk', 'mary jane', '百褶', '膝上襪'])) tags.push('uniform');
  if (hasAny(haystack, ['lolita', 'ruffled', 'lace', 'bell-shaped', '鐘形'])) tags.push('romantic');
  if (hasAny(haystack, ['combat boots', 'cargo', 'biker', 'punk', 'fishnet', '軍靴', '工裝'])) tags.push('edgy');
  if (hasAny(haystack, ['sneakers', 't-shirt', 'jeans', 'ankle socks', '球鞋', '牛仔', '短襪'])) tags.push('casual');
  if (hasAny(haystack, ['metallic', 'techwear', 'reflective', 'cyber', '金屬', '反光'])) tags.push('futuristic');
  if (hasAny(haystack, ['victorian', 'baroque', 'cape', 'brocade', '花呢', '蕾絲'])) tags.push('heritage');

  return { family, tags: withTags(tags) };
}

function inferFilmMeta(_category, item) {
  const haystack = toHaystack(item.zh, item.en, item.desc);
  const tags = [];

  if (hasAny(haystack, ['polaroid', 'vhs'])) tags.push('retro');
  if (hasAny(haystack, ['kodak', 'portra', 'superia'])) tags.push('film');
  if (hasAny(haystack, ['black and white', 'ilford'])) tags.push('monochrome');
  if (hasAny(haystack, ['medium format'])) tags.push('detail_heavy');
  if (hasAny(haystack, ['vhs'])) tags.push('low_frequency_film');
  if (hasAny(haystack, ['high-acutance', 'snap-focus', 'contrasty black levels', 'high-contrast black levels'])) {
    tags.push('high_acutance', 'hard_black_levels');
  }

  return { tags: withTags(tags) };
}

const FACE_ONLY_CLOSEUP_ZH_LABELS = new Set(['臉部特寫', '局部五官特寫']);
const WORM_EYE_ANGLE_LABEL = '蟲眼視角鏡頭';
const EFFECTIVE_WARDROBE_LOCK_KEYS = new Set([
  'specialOutfitId',
  'specialOutfitAId',
  'specialOutfitBId',
  'outfitPresetId',
  'outfitPresetAId',
  'outfitPresetBId',
  'dressId',
  'dressAId',
  'dressBId',
  'topId',
  'topAId',
  'topBId',
  'pantsId',
  'pantsAId',
  'pantsBId',
  'skirtId',
  'skirtAId',
  'skirtBId',
  'legwearId',
  'legwearAId',
  'legwearBId',
  'outerwearId',
  'outerwearFitId',
  'outerwearOpeningId',
  'outerwearAId',
  'outerwearAFitId',
  'outerwearAOpeningId',
  'outerwearBId',
  'outerwearBFitId',
  'outerwearBOpeningId',
  'shoesId',
  'shoesAId',
  'shoesBId',
  'headphonesId', 'headphonesColorId', 'faceCoveringId', 'faceCoveringColorId',
  'headAccessoryId',
  'headAccessoryColorId',
  'headphonesAId', 'headphonesAColorId', 'faceCoveringAId', 'faceCoveringAColorId',
  'headAccessoryAId',
  'headAccessoryAColorId',
  'headphonesBId', 'headphonesBColorId', 'faceCoveringBId', 'faceCoveringBColorId',
  'headAccessoryBId',
  'headAccessoryBColorId',
  'eyewearId',
  'eyewearColorId',
  'eyewearPlacementId',
  'eyewearAId',
  'eyewearAColorId',
  'eyewearAPlacementId',
  'eyewearBId',
  'eyewearBColorId',
  'eyewearBPlacementId',
  'earringsId',
  'nosePiercingId',
  'lipPiercingId',
  'earringsAId',
  'earringsBId',
  'neckAccessoryId',
  'neckAccessoryAId',
  'neckAccessoryBId',
  'waistAccessoryId',
  'waistAccessoryAId',
  'waistAccessoryBId',
]);
const CLOSEUP_ALWAYS_ALLOWED_KEYS = new Set([
  'subjectCount',
  'aspectRatio',
  'imageTypePresetId',
  'styleId',
  'cameraSystemId',
  'framingId',
  'angleId',
  'orbitId',
  'lensId',
  'apertureId',
  'shutterId',
  'opticalEffectId',
  'lightingId',
  'lightDirectionId',
  'filmId',
  'facialFeaturesId',
  'facialFeaturesAId',
  'facialFeaturesBId',
  'skinDetailsId',
  'skinDetailsAId',
  'skinDetailsBId',
  'hairstyleId',
  'hairstyleAId',
  'hairstyleBId',
  'hairStylingStateId',
  'hairStylingStateAId',
  'hairStylingStateBId',
  'hairColorId',
  'hairColorAId',
  'hairColorBId',
  'duoExpressionId',
  'expressionId',
  'expressionAId',
  'expressionBId',
  'duoPoseId',
  'duoPoseBaseId',
  'duoInteractionId',
  'poseBaseId',
  'specifiedActionId',
  'poseOrientationId',
  'poseArrangementId',
  'poseHandId',
  'posePropId',
  'poseHeadId',
  'poseAnchorId',
  'headphonesId', 'headphonesColorId', 'faceCoveringId', 'faceCoveringColorId',
  'headAccessoryId',
  'headAccessoryColorId',
  'eyewearId',
  'eyewearColorId',
  'eyewearPlacementId',
  'earringsId',
  'nosePiercingId',
  'lipPiercingId',
  'headphonesAId', 'headphonesAColorId', 'faceCoveringAId', 'faceCoveringAColorId',
  'headAccessoryAId',
  'headAccessoryAColorId',
  'eyewearAId',
  'eyewearAColorId',
  'eyewearAPlacementId',
  'earringsAId',
  'headphonesBId', 'headphonesBColorId', 'faceCoveringBId', 'faceCoveringBColorId',
  'headAccessoryBId',
  'headAccessoryBColorId',
  'eyewearBId',
  'eyewearBColorId',
  'eyewearBPlacementId',
  'earringsBId',
]);
const FACE_ONLY_CLOSEUP_ALLOWED_KEYS = new Set([
  'locationId',
  'specialOutfitId',
  'specialOutfitAId',
  'specialOutfitBId',
  'completeLookPaletteId',
  'completeLookPaletteAId',
  'completeLookPaletteBId',
  'outfitPresetId',
  'outfitPresetColorId',
  'outfitPresetPrimaryColorId',
  'outfitPresetContrastColorId',
  'outfitPresetLockedPaletteId',
  'outfitPresetAId',
  'outfitPresetAColorId',
  'outfitPresetAPrimaryColorId',
  'outfitPresetAContrastColorId',
  'outfitPresetALockedPaletteId',
  'outfitPresetBId',
  'outfitPresetBColorId',
  'outfitPresetBPrimaryColorId',
  'outfitPresetBContrastColorId',
  'outfitPresetBLockedPaletteId',
]);

function isCloseupModeFramingItem(framing) {
  return Boolean(framing?.zh && FACE_ONLY_CLOSEUP_ZH_LABELS.has(framing.zh));
}

function isFaceOnlyCloseupFramingItem(framing) {
  return Boolean(framing?.zh && FACE_ONLY_CLOSEUP_ZH_LABELS.has(framing.zh));
}

function isWormEyeAngleItem(angle) {
  return angle?.zh === WORM_EYE_ANGLE_LABEL;
}

function isWardrobeIncompatibleCloseupFramingItem() {
  return false;
}

function resolveLockControls(controlsOrCustomLibrary = []) {
  const looksLikeControls = Array.isArray(controlsOrCustomLibrary)
    && controlsOrCustomLibrary.length > 0
    && controlsOrCustomLibrary.every((control) => control && typeof control.key === 'string' && Array.isArray(control.options));
  return looksLikeControls ? controlsOrCustomLibrary : getLockControls(controlsOrCustomLibrary);
}

export function isWardrobeIncompatibleCloseupFramingId(framingId, controlsOrCustomLibrary = []) {
  if (!framingId) return false;
  const controls = resolveLockControls(controlsOrCustomLibrary);
  const framingControl = controls.find((control) => control.key === 'framingId');
  const framing = findById(framingControl?.options || [], framingId);
  return isWardrobeIncompatibleCloseupFramingItem(framing);
}

function hasEffectiveWardrobeLockValues(locks, controls) {
  return [...EFFECTIVE_WARDROBE_LOCK_KEYS].some((key) => {
    const value = locks[key];
    if (Array.isArray(value)) {
      return value.some((item) => {
        const control = controls.find((entry) => entry.key === key);
        const selected = control?.options?.find((option) => option.id === item);
        return Boolean(selected && !isNoneLikeItem(selected));
      });
    }
    if (!value) return false;
    const control = controls.find((entry) => entry.key === key);
    const selected = control?.options?.find((option) => option.id === value);
    return Boolean(selected && !isNoneLikeItem(selected));
  });
}

export function hasEffectiveWardrobeLocks(rawLocks = {}, controlsOrCustomLibrary = []) {
  const controls = resolveLockControls(controlsOrCustomLibrary);
  return hasEffectiveWardrobeLockValues(normalizeLocks(rawLocks, controls), controls);
}

export function isCloseupModeFramingId(framingId, controlsOrCustomLibrary = []) {
  if (!framingId) return false;
  const controls = resolveLockControls(controlsOrCustomLibrary);
  const framingControl = controls.find((control) => control.key === 'framingId');
  const framing = findById(framingControl?.options || [], framingId);
  return isCloseupModeFramingItem(framing);
}

export function isWormEyeAngleId(angleId, controlsOrCustomLibrary = []) {
  if (!angleId) return false;
  const controls = resolveLockControls(controlsOrCustomLibrary);
  const angleControl = controls.find((control) => control.key === 'angleId');
  const angle = findById(angleControl?.options || [], angleId);
  return isWormEyeAngleItem(angle);
}

export function getCloseupAllowedKeys(framingId, controlsOrCustomLibrary = []) {
  const controls = resolveLockControls(controlsOrCustomLibrary);
  const framingControl = controls.find((control) => control.key === 'framingId');
  const framing = findById(framingControl?.options || [], framingId);
  const allowed = new Set(CLOSEUP_ALWAYS_ALLOWED_KEYS);
  if (isFaceOnlyCloseupFramingItem(framing)) {
    FACE_ONLY_CLOSEUP_ALLOWED_KEYS.forEach((key) => allowed.add(key));
  }
  return allowed;
}

function inferLensMeta(_category, item) {
  const haystack = toHaystack(item.zh, item.en, item.desc);
  const tags = [];

  if (hasAny(haystack, ['20mm', '24mm', '28mm', '35mm', 'wide-angle', 'ultra-wide'])) tags.push('wide_lens');
  if (hasAny(haystack, ['50mm', 'standard'])) tags.push('standard_lens');
  if (hasAny(haystack, ['85mm', '105mm', '135mm', 'telephoto', 'compression'])) tags.push('telephoto_lens');
  if (hasAny(haystack, ['macro'])) tags.push('macro_lens');
  if (hasAny(haystack, ['fisheye'])) tags.push('fisheye_lens');
  if (hasAny(haystack, ['tilt-shift'])) tags.push('tilt_shift_lens');
  if (hasAny(haystack, ['anamorphic'])) tags.push('anamorphic_lens');

  return { tags: withTags(tags) };
}

function inferEffectMeta(_category, item) {
  const haystack = toHaystack(item.zh, item.en, item.desc);
  const tags = [];

  if (hasAny(haystack, ['swirly bokeh', 'cat-eye bokeh', 'soap-bubble bokeh', '重散景光斑', '旋渦散景', '貓眼散景', '肥皂泡散景'])) tags.push('bokeh');
  if (hasAny(haystack, ['foreground occlusion', 'foreground obstruction', 'near-field bokeh', '前景遮擋'])) tags.push('foreground_occlusion', 'depth_layering');
  if (hasAny(haystack, ['glass refraction', 'prism refraction', 'split-image', 'refracted', '玻璃前景折射', '稜鏡折射'])) tags.push('refraction_artifact');
  if (hasAny(haystack, ['starburst', 'diffraction spikes', 'highlight stars', '星芒光圈'])) tags.push('light_artifact', 'starburst');
  if (hasAny(haystack, ['lens flare', 'veiling flare', 'ghosting', 'internal lens reflections', '鏡頭光斑'])) tags.push('light_artifact', 'flare_artifact');
  if (hasAny(haystack, ['anamorphic lens flare', 'cylindrical lens', 'horizontal flare', '變形鏡頭光斑'])) tags.push('light_artifact', 'anamorphic_artifact');
  if (hasAny(haystack, ['localized veiling flare', 'matte glare bloom', '局部炫光霧面反差'])) tags.push('light_artifact', 'flare_artifact', 'optical_haze');
  if (hasAny(haystack, ['light leak', 'film-gate leaks', 'exposure burns', '漏光'])) tags.push('analog_artifact', 'light_leak');
  if (hasAny(haystack, ['soft focus', 'diffusion filter', 'lowered microcontrast', '柔焦'])) tags.push('soft_focus', 'diffusion_filter');
  if (hasAny(haystack, ['highlight bloom', 'halation', 'luminance bleeding', '霧化高光'])) tags.push('bloom', 'halation');
  if (hasAny(haystack, ['vignette', 'vignetting', 'frame corners', '暗角'])) tags.push('vignette');
  if (hasAny(haystack, ['chromatic aberration', 'rgb edge fringing', 'color separation', '色差'])) tags.push('chromatic_aberration');
  if (hasAny(haystack, ['edge blur', 'peripheral edge blur', 'field curvature', '邊緣模糊', 'smeared frame edges', 'radial edge stretching', '中央清晰邊緣拉抹'])) tags.push('edge_blur');
  if (hasAny(haystack, ['optical haze', 'lens mist', 'veiling glare', '光學朦朧'])) tags.push('optical_haze', 'diffusion_filter', 'softened_black_levels');
  if (hasAny(haystack, ['motion blur', 'light trails'])) tags.push('motion');
  if (hasAny(haystack, ['double exposure'])) tags.push('surreal');
  if (hasAny(haystack, ['bokeh', 'blur circles', 'out-of-focus highlight'])) tags.push('bokeh');

  return { tags: withTags(tags) };
}

function inferNegativeMeta(_category, item) {
  const haystack = toHaystack(item.zh, item.en, item.desc);
  const conflictTags = [];
  const useTags = [];

  if (hasAny(haystack, ['artificial light', 'studio light', 'flash'])) conflictTags.push('artificial_light');
  if (hasAny(haystack, ['unnatural colors', 'oversaturated'])) conflictTags.push('neon');
  if (hasAny(haystack, ['modern technology', 'smartphone', 'led lights'])) useTags.push('period_piece');
  if (hasAny(haystack, ['horror', 'gore', 'zombie'])) useTags.push('avoid_horror');
  if (hasAny(haystack, ['nsfw', 'explicit', 'nude'])) useTags.push('avoid_nsfw');
  if (hasAny(haystack, ['messy background', 'cluttered'])) useTags.push('clean_background');

  return { conflictTags: withTags(conflictTags), useTags: withTags(useTags) };
}

function inferCameraMeta(category, item) {
  if (category === '景別構圖 (Framing)') return inferFramingMeta(category, item);
  if (category === '相機視角 (Angle)') return inferAngleMeta(category, item);
  if (category === '拍攝方位 (Orbit Angle)') return inferOrbitMeta(category, item);
  if (category === FOCAL_LENGTH_CATEGORY) return inferLensMeta(category, item);
  if (category === APERTURE_CATEGORY || category === SHUTTER_CATEGORY) return inferEffectMeta(category, item);
  if (ENVIRONMENT_LIGHT_CATEGORIES.includes(category) || category === LIGHT_STYLE_CATEGORY) {
    return inferLightingMeta(category, item);
  }
  if (category === CAMERA_FILM_CATEGORY) return inferFilmMeta(category, item);
  if (category === OPTICAL_EFFECTS_CATEGORY || category === '特殊效果 (Special Effects)') return inferEffectMeta(category, item);
  return { tags: [] };
}

function stripLeadingColorWords(text = '') {
  return String(text).replace(/^(象牙白|玫瑰粉|酒紅|全黑|黑色|銀色|紅色|棕色|白色|粉色|青綠色|深色|亮面玫瑰粉)/, '');
}

function formatWardrobeOptionDisplayName(category, rawZh) {
  if (!rawZh || rawZh === '全無') return rawZh || '';

  if (category === '套裝 (Outfit Presets)') {
    if (rawZh === '不知火舞風女忍者套裝') return `套裝：${rawZh}`;
    const name = stripLeadingColorWords(rawZh)
      .replace(/套裝$/g, '')
      .replace(/造型$/g, '')
      .trim();
    return `套裝：${name}`;
  }

  if (category === '連身 (Dresses)') {
    const name = stripLeadingColorWords(rawZh)
      .replace(/連身洋裝/g, '洋裝')
      .replace(/連身造型/g, '造型')
      .trim();
    return `連身：${name}`;
  }

  return rawZh;
}

const WARDROBE_OUTFIT_PRESET_CATEGORY = '套裝 (Outfit Presets)';
const WARDROBE_DRESS_CATEGORY = '連身 (Dresses)';
const WARDROBE_TOP_CATEGORY = '上身 (Tops)';
const WARDROBE_OUTERWEAR_CATEGORY = '外套 (Outerwear)';
const WARDROBE_OUTERWEAR_FIT_CATEGORY = '外套版型 (Outerwear Fit)';
const WARDROBE_OUTERWEAR_OPENING_CATEGORY = '外套開合 (Outerwear Opening)';
const WARDROBE_OUTERWEAR_STYLING_CATEGORY = '外套穿法 (Outerwear Styling)';
const WARDROBE_EYEWEAR_CATEGORY = '眼鏡 (Eyewear)';
const LACE_BLINDFOLD_ID = 'wardrobe:眼鏡-eyewear:lace-blindfold';
const WARDROBE_EYEWEAR_COLOR_CATEGORY = '眼鏡配色 (Eyewear Color)';
const WARDROBE_EYEWEAR_PLACEMENT_CATEGORY = '眼鏡配戴方式 (Eyewear Placement)';
const REGIONAL_STYLE_CATEGORY = '攝影風格';
const CAMERA_FRAMING_CATEGORY = '景別構圖 (Framing)';
const CAMERA_ANGLE_CATEGORY = '相機視角 (Angle)';
const CAMERA_ORBIT_CATEGORY = '拍攝方位 (Orbit Angle)';
const CAMERA_FILM_CATEGORY = '底片與相機模擬 (Camera & Film Simulation)';

const REGIONAL_STYLE_LEGACY_OPTION_MAP = legacyMappings.tables.REGIONAL_STYLE_LEGACY_OPTION_MAP.source;

const CAMERA_FRAMING_LEGACY_OPTION_MAP = legacyMappings.tables.CAMERA_FRAMING_LEGACY_OPTION_MAP.source;

const CAMERA_ANGLE_LEGACY_OPTION_MAP = legacyMappings.tables.CAMERA_ANGLE_LEGACY_OPTION_MAP.source;

const CAMERA_ORBIT_LEGACY_OPTION_MAP = legacyMappings.tables.CAMERA_ORBIT_LEGACY_OPTION_MAP.source;

const CAMERA_AMBIENT_LIGHT_RENAME_LEGACY_OPTION_MAP = legacyMappings.tables.CAMERA_AMBIENT_LIGHT_RENAME_LEGACY_OPTION_MAP.source;

const CAMERA_FILM_LEGACY_OPTION_MAP = legacyMappings.tables.CAMERA_FILM_LEGACY_OPTION_MAP.source;

const CAMERA_PROFILE_RENDERING_MIGRATIONS = legacyMappings.tables.CAMERA_PROFILE_RENDERING_MIGRATIONS.source;

const CHARACTER_IDENTITY_LEGACY_OPTION_MAP = legacyMappings.tables.CHARACTER_IDENTITY_LEGACY_OPTION_MAP.source;

const CHARACTER_EXPRESSION_POSE_LEGACY_OPTION_MAP = legacyMappings.tables.CHARACTER_EXPRESSION_POSE_LEGACY_OPTION_MAP.source;

const CHARACTER_EXPRESSION_POSE_LEGACY_SOCIAL_POSE_MIGRATIONS = legacyMappings.tables.CHARACTER_EXPRESSION_POSE_LEGACY_SOCIAL_POSE_MIGRATIONS.source.map((entry) => ({
  ...entry,
  legacyId: `character:${slugify('姿勢與肢體語言 (Pose & Body Language)')}:${slugify(entry.legacy[0])}:${entry.legacy[1]}`,
}));

const CHARACTER_LEGACY_SELFIE_SPECIAL_ACTION_MIGRATIONS = legacyMappings.tables.CHARACTER_LEGACY_SELFIE_SPECIAL_ACTION_MIGRATIONS.source.map((entry, index) => ({
  ...entry,
  legacyId: `character:${slugify('特殊動作 (Special Actions)')}:${slugify(entry.label)}:${index + 24}`,
}));

const CHARACTER_SPECIAL_ACTION_TO_POSE_COMPOSER_MIGRATIONS = legacyMappings.tables.CHARACTER_SPECIAL_ACTION_TO_POSE_COMPOSER_MIGRATIONS.source;

const LEGACY_POSE_HAND_TO_PROP_ID = new Map(legacyMappings.tables.LEGACY_POSE_HAND_TO_PROP_ID.source);

const CHARACTER_POSE_TO_POSE_COMPOSER_MIGRATIONS = legacyMappings.tables.CHARACTER_POSE_TO_POSE_COMPOSER_MIGRATIONS.source;

const POSE_COMPOSER_ARRANGEMENT_TO_ANCHOR_MIGRATIONS = legacyMappings.tables.POSE_COMPOSER_ARRANGEMENT_TO_ANCHOR_MIGRATIONS.source;

const WARDROBE_LEGACY_OPTION_MAP = legacyMappings.tables.WARDROBE_LEGACY_OPTION_MAP.source;

const WARDROBE_LEGACY_PROMPT_ALIASES = legacyMappings.tables.WARDROBE_LEGACY_PROMPT_ALIASES.source;

const LOCATION_LEGACY_PROMPT_ALIASES = legacyMappings.tables.LOCATION_LEGACY_PROMPT_ALIASES.source;

const WARDROBE_OUTFIT_TO_DRESS_LEGACY_LOCK_MIGRATIONS = legacyMappings.tables.WARDROBE_OUTFIT_TO_DRESS_LEGACY_LOCK_MIGRATIONS.source.map((entry) => ({
  ...entry,
  legacyIds: buildWardrobeLegacyIds(WARDROBE_OUTFIT_PRESET_CATEGORY, [entry.legacy]),
}));

function buildWardrobeLegacyIds(category, legacy) {
  return Array.from(new Set(
    legacy.flatMap(([label, index]) => {
      const rawId = `wardrobe:${slugify(category)}:${slugify(label)}:${index}`;
      const displayId = `wardrobe:${slugify(category)}:${slugify(formatWardrobeOptionDisplayName(category, label))}:${index}`;
      return [rawId, displayId];
    })
  ));
}

function buildRegionalLegacyIds(category, legacy) {
  return legacy.map(([label, index]) => `regional:${slugify(category)}:${slugify(label)}:${index}`);
}

function buildCharacterLegacyIds(category, legacy, legacyCategory = category) {
  return legacy.map(([label, index]) => `character:${slugify(legacyCategory)}:${slugify(label)}:${index}`);
}

function buildCameraLegacyIds(category, legacy) {
  return legacy.map(([label, index]) => `camera:${slugify(category)}:${slugify(label)}:${index}`);
}

function applyWardrobeLegacyOptionIds(catalog) {
  WARDROBE_LEGACY_OPTION_MAP.forEach(({ category, targetZh, legacy }) => {
    const target = getByKey(catalog.wardrobe, category).find((item) => item.zh === targetZh);
    if (!target) return;

    target.legacyIds = Array.from(new Set([
      ...(target.legacyIds || []),
      ...buildWardrobeLegacyIds(category, legacy),
    ]));
  });
}

function applyWardrobeLegacyPromptAliases(catalog) {
  WARDROBE_LEGACY_PROMPT_ALIASES.forEach(({ category, targetZh, prompts }) => {
    const target = getByKey(catalog.wardrobe, category).find((item) => item.zh === targetZh);
    if (!target) return;

    target.meta = {
      ...(target.meta || {}),
      legacyPromptAliases: Array.from(new Set([
        ...(target.meta?.legacyPromptAliases || []),
        ...prompts,
      ])),
    };
  });
}

function applyLocationLegacyPromptAliases(catalog) {
  LOCATION_LEGACY_PROMPT_ALIASES.forEach(({ category, targetZh, prompts }) => {
    const target = getByKey(catalog.locations, category).find((item) => item.zh === targetZh);
    if (!target) return;

    target.meta = {
      ...(target.meta || {}),
      legacyPromptAliases: Array.from(new Set([
        ...(target.meta?.legacyPromptAliases || []),
        ...prompts,
      ])),
    };
  });
}

function applyRegionalLegacyOptionIds(catalog) {
  REGIONAL_STYLE_LEGACY_OPTION_MAP.forEach(({ category, targetZh, legacy }) => {
    const target = getByKey(catalog.regional, category).find((item) => item.zh === targetZh);
    if (!target) return;

    target.legacyIds = Array.from(new Set([...(target.legacyIds || []), ...buildRegionalLegacyIds(category, legacy)]));
  });
}

function applyCharacterLegacyOptionIds(catalog, legacyMap) {
  legacyMap.forEach(({ category, targetZh, legacy, legacyCategory }) => {
    const target = getByKey(catalog.character, category).find((item) => item.zh === targetZh);
    if (!target) return;

    target.legacyIds = Array.from(new Set([
      ...(target.legacyIds || []),
      ...buildCharacterLegacyIds(category, legacy, legacyCategory),
    ]));
  });
}

function applyCameraLegacyOptionIds(catalog) {
  [
    ...CAMERA_FRAMING_LEGACY_OPTION_MAP,
    ...CAMERA_ANGLE_LEGACY_OPTION_MAP,
    ...CAMERA_ORBIT_LEGACY_OPTION_MAP,
    ...CAMERA_AMBIENT_LIGHT_RENAME_LEGACY_OPTION_MAP,
  ].forEach(({ category, targetZh, legacy }) => {
    const target = getByKey(catalog.camera, category).find((item) => item.zh === targetZh);
    if (!target) return;

    target.legacyIds = Array.from(new Set([...(target.legacyIds || []), ...buildCameraLegacyIds(category, legacy)]));
  });

  CAMERA_FILM_LEGACY_OPTION_MAP.forEach(({ category, targetZh, legacy }) => {
    const target = getByKey(catalog.camera, category).find((item) => item.zh === targetZh);
    if (!target) return;

    target.legacyIds = Array.from(new Set([...(target.legacyIds || []), ...buildCameraLegacyIds(category, legacy)]));
  });
}

function applyCharacterIdentityLegacyOptionIds(catalog) {
  applyCharacterLegacyOptionIds(catalog, CHARACTER_IDENTITY_LEGACY_OPTION_MAP);
}

function applyCharacterExpressionPoseLegacyOptionIds(catalog) {
  applyCharacterLegacyOptionIds(catalog, CHARACTER_EXPRESSION_POSE_LEGACY_OPTION_MAP);
}

function buildEntries(groupName, groupedData, inferMeta, captureInference = false, garmentSources = null) {
  return Object.entries(groupedData).reduce((acc, [category, items]) => {
    acc[category] = items.map((item, index) => {
      const rawZh = stripMarkdown(item.zh);
      const displayZh = formatWardrobeOptionDisplayName(category, rawZh);
      const legacyId = `${groupName}:${slugify(category)}:${slugify(rawZh || item.en || String(index))}:${index}`;
      const ambientLightLegacyIds = groupName === 'camera' && category === AMBIENT_LIGHT_CONDITIONS_CATEGORY
        ? [`${groupName}:${slugify(LEGACY_ENVIRONMENT_MOOD_CATEGORY)}:${slugify(rawZh || item.en || String(index))}:${index}`]
        : [];
      const normalized = {
        id: item.stableId || `${groupName}:${slugify(category)}:${slugify(displayZh || item.en || String(index))}:${index}`,
        zh: displayZh,
        en: stripMarkdown(item.en),
        desc: stripMarkdown(item.desc),
        ...(item.mj && typeof item.mj === 'object' && !Array.isArray(item.mj)
          ? { mj: { ...item.mj } }
          : {}),
        ...(item.headAccessoryColorTarget
          ? { headAccessoryColorTarget: item.headAccessoryColorTarget }
          : {}),
        ...(item.eyewearColorTarget
          ? { eyewearColorTarget: item.eyewearColorTarget }
          : {}),
        ...(item.eyewearPlacementMode
          ? { eyewearPlacementMode: item.eyewearPlacementMode }
          : {}),
        ...(item.lyingSurface && typeof item.lyingSurface === 'object'
          ? { lyingSurface: { ...item.lyingSurface } }
          : {}),
        legacyIds: item.stableId && Array.isArray(item.legacyIds)
          ? [...item.legacyIds]
          : Array.from(new Set([
          ...(Array.isArray(item.legacyIds) ? item.legacyIds : []),
          ...ambientLightLegacyIds,
          legacyId,
        ])),
      };

      // Collect a separate view of the source, never extra lock or card fields.
      garmentSources?.push({ stableId: item.stableId, en: normalized.en, garmentStructure: item.garmentStructure,
        topUnderbust: item.topUnderbust, outerwear: item.outerwear });
      const rawSourceMeta = item.meta && typeof item.meta === 'object' && !Array.isArray(item.meta)
        ? item.meta
        : {};
      const { semantic, ...sourceMeta } = rawSourceMeta;
      const hasSemantic = Object.hasOwn(rawSourceMeta, 'semantic');
      if (hasSemantic && (!semantic || typeof semantic !== 'object' || Array.isArray(semantic))) {
        throw new TypeError(`Invalid catalog semantic object: ${normalized.id}`);
      }
      // Formal sources own semantics; legacy/custom libraries retain text inference.
      const inferredMeta = hasSemantic ? semantic : inferMeta(category, normalized);
      const sourceTags = Array.isArray(sourceMeta.tags) ? sourceMeta.tags : [];
      const inferredTags = Array.isArray(inferredMeta.tags) ? inferredMeta.tags : [];
      const subjectLight = groupName === 'camera' && category === LIGHT_STYLE_CATEGORY
        && item.subjectLight && typeof item.subjectLight === 'object' && !Array.isArray(item.subjectLight)
        ? item.subjectLight : null;
      const subjectLightTags = Array.isArray(subjectLight?.tags) ? subjectLight.tags : [];

      return {
        ...normalized,
        ...(captureInference ? { inferredMeta: structuredClone(inferredMeta) } : {}),
        meta: {
          ...inferredMeta,
          ...sourceMeta,
          ...(item.outerwear ? { outerwear: item.outerwear } : {}),
          ...(item.bottomWaist ? { bottomWaist: item.bottomWaist } : {}),
          ...(item.topUnderbust ? { topUnderbust: item.topUnderbust } : {}),
          ...(item.wearableColorTarget ? { wearableColorTarget: item.wearableColorTarget } : {}),
          ...(item.outerwearFit ? { outerwearFit: item.outerwearFit } : {}),
          ...(item.outerwearStyling ? { outerwearStyling: item.outerwearStyling, randomEligible: item.randomEligible } : {}),
          ...(item.randomEligible === false ? { randomEligible: false } : {}),
          ...(item.outerwearFastenerRequirement !== undefined ? { outerwearFastenerRequirement: item.outerwearFastenerRequirement } : {}),
          ...(item.legacyPromptAliases ? { legacyPromptAliases: item.legacyPromptAliases } : {}),
          ...(item.legacyLabels ? { legacyLabels: item.legacyLabels } : {}),
          ...(subjectLight ? { subjectLight } : {}),
          tags: withTags([...inferredTags, ...sourceTags, ...subjectLightTags]),
        },
      };
    });
    return acc;
  }, {});
}

function cloneDatabase(rawDatabase) {
  return JSON.parse(JSON.stringify(rawDatabase));
}

function mergeCustomLibrary(customLibrary = []) {
  if (customLibrary && !Array.isArray(customLibrary) && typeof customLibrary === 'object') {
    return cloneDatabase(customLibrary);
  }

  const merged = cloneDatabase(database);

  customLibrary.forEach((entry) => {
    const group = entry.group;
    const category = stripMarkdown(entry.category);

    if (!group || !merged[group] || !category) return;

    if (!Array.isArray(merged[group][category])) {
      merged[group][category] = [];
    }

    merged[group][category].push({
      zh: stripMarkdown(entry.zh),
      en: stripMarkdown(entry.en),
      desc: stripMarkdown(entry.desc),
    });
  });

  return merged;
}

function buildCatalog(customLibrary = [], captureEntries = null) {
  const mergedDatabase = mergeCustomLibrary(customLibrary);
  const garmentSources = [];

  const catalog = {
    regional: buildEntries('regional', mergedDatabase.Regional || {}, inferStyleMeta, Boolean(captureEntries)),
    wardrobe: buildEntries('wardrobe', mergedDatabase.Wardrobe || {}, inferWardrobeMeta, Boolean(captureEntries), garmentSources),
    camera: buildEntries('camera', mergedDatabase.CameraLighting || {}, inferCameraMeta, Boolean(captureEntries)),
    locations: buildEntries('locations', mergedDatabase.Locations || {}, inferLocationMeta, Boolean(captureEntries)),
    character: buildEntries('character', mergedDatabase.Character || {}, inferCharacterMeta, Boolean(captureEntries)),
    negative: buildEntries('negative', mergedDatabase.Negative || {}, inferNegativeMeta, Boolean(captureEntries)),
  };
  if (captureEntries) {
    // Snapshot before aliases mutate entries and accessory categories move them.
    captureEntries(structuredClone(catalog));
    for (const categories of Object.values(catalog)) {
      for (const items of Object.values(categories)) {
        for (const item of items) delete item.inferredMeta;
      }
    }
  }
  applyRegionalLegacyOptionIds(catalog);
  applyWardrobeLegacyOptionIds(catalog);
  applyWardrobeLegacyPromptAliases(catalog);
  splitAccessoryCatalog(catalog.wardrobe);
  applyLocationLegacyPromptAliases(catalog);
  applyCharacterIdentityLegacyOptionIds(catalog);
  applyCharacterExpressionPoseLegacyOptionIds(catalog);
  applyCameraLegacyOptionIds(catalog);

  const flatten = (group) => Object.values(group).flat();

  return {
    catalog,
    flatCatalog: {
      regional: [STYLE_NONE_OPTION, ...flatten(catalog.regional)],
      locations: flatten(catalog.locations),
      framing: getByKey(catalog.camera, CAMERA_FRAMING_CATEGORY),
      angle: getByKey(catalog.camera, '相機視角 (Angle)'),
      orbit: getByKey(catalog.camera, '拍攝方位 (Orbit Angle)'),
      lens: getByKey(catalog.camera, FOCAL_LENGTH_CATEGORY),
      aperture: getByKey(catalog.camera, APERTURE_CATEGORY),
      shutter: getByKey(catalog.camera, SHUTTER_CATEGORY),
      lighting: getByKeys(catalog.camera, ENVIRONMENT_LIGHT_CATEGORIES),
      lightDirection: getByKey(catalog.camera, LIGHT_STYLE_CATEGORY),
      film: buildImagingSimulationOptions(getByKey(catalog.camera, CAMERA_FILM_CATEGORY)),
      effects: getByKey(catalog.camera, OPTICAL_EFFECTS_CATEGORY).length > 0 ? getByKey(catalog.camera, OPTICAL_EFFECTS_CATEGORY) : getByKey(catalog.camera, '特殊效果 (Special Effects)'),
      specialOutfits: getByKey(catalog.wardrobe, '特殊穿搭 (Special Outfits)'),
      outfitPresets: [
        OUTFIT_PRESET_NONE_OPTION,
        ...getByKey(catalog.wardrobe, '套裝 (Outfit Presets)'),
        ...getByKey(catalog.wardrobe, '連身 (Dresses)').filter((item) => !isNoneLikeItem(item)),
      ],
    },
    mergedDatabase,
    garmentById: createGarmentIndex([...garmentSources, ...stylingSources]),
  };
}

// Test/tool-only: deliberately bypass the shared runtime cache.
export function getCompiledCatalogForTesting(sourceDatabase) {
  if (sourceDatabase !== undefined && (!sourceDatabase || typeof sourceDatabase !== 'object' || Array.isArray(sourceDatabase))) {
    throw new TypeError('Expected a database object');
  }
  let entries;
  const { catalog } = buildCatalog(sourceDatabase ?? [], snapshot => { entries = snapshot; });
  return { entries, catalog };
}

function compileEngineRuntime(customLibrary = []) {
  const catalogRuntime = buildCatalog(customLibrary);
  const controls = buildLockControls(catalogRuntime);
  registerWardrobeProseSources(controls, catalogRuntime.garmentById);
  return deepFreezeRuntime({ ...catalogRuntime, controls });
}

const getEngineRuntime = createEngineRuntimeResolver(compileEngineRuntime);

export function getKnowledgeBaseOptions(customLibrary = []) {
  const { mergedDatabase } = getEngineRuntime(customLibrary);

  return CUSTOM_GROUP_OPTIONS.map((groupOption) => ({
    ...groupOption,
    categories: Object.keys(mergedDatabase[groupOption.value] || {}).sort(),
  }));
}

export function getKnowledgeBaseSnapshot(customLibrary = []) {
  const { mergedDatabase } = getEngineRuntime(customLibrary);
  return cloneDatabase(mergedDatabase);
}

export function createEmptyLocks() {
  return Object.fromEntries(
    LOCK_DEFINITIONS.map((definition) => [definition.key, definition.defaultValue ?? (definition.multi ? [] : '')])
  );
}

function getControlOptionByZh(controls, key, zh) {
  return controls.find((control) => control.key === key)?.options?.find((option) => option.zh === zh) || null;
}

function getControlOptionById(controls, key, id) {
  if (!id) return null;
  return controls.find((control) => control.key === key)?.options?.find((option) => option.id === id) || null;
}

function setControlOptionByZhIfInactive(normalizedLocks, controls, key, zh) {
  const option = getControlOptionByZh(controls, key, zh);
  if (!option) return;

  const current = getControlOptionById(controls, key, normalizedLocks[key]);
  if (!normalizedLocks[key] || isNoneLikeItem(current)) {
    normalizedLocks[key] = option.id;
  }
}

function setControlToNone(normalizedLocks, controls, key) {
  const noneOption = getControlOptionByZh(controls, key, '全無');
  normalizedLocks[key] = noneOption?.id || '';
}

const LEGACY_HAIR_STYLING_STATE_MIGRATIONS = legacyMappings.tables.LEGACY_HAIR_STYLING_STATE_MIGRATIONS.source;

function applyLegacyHairStylingStateMigration(normalizedLocks, rawLocks, controls) {
  const legacyStyleIds = new Map(
    LEGACY_HAIR_STYLING_STATE_MIGRATIONS.flatMap((entry) => entry.legacy.map(([label, index]) => [
      `character:${slugify('髮型 (Hairstyle)')}:${slugify(label)}:${index}`,
      entry.stateZh,
    ])),
  );
  const apply = (styleKey, stateKey) => {
    // Six current hairstyles still use an old "wet" ID. Only data without its own
    // state may be migrated; a stored 柔順自然 is a real choice.
    if (Object.hasOwn(rawLocks || {}, stateKey)) return;
    const stateZh = legacyStyleIds.get(rawLocks?.[styleKey]);
    if (!stateZh) return;
    const state = getControlOptionByZh(controls, stateKey, stateZh);
    if (state) normalizedLocks[stateKey] = state.id;
  };

  apply('hairstyleId', 'hairStylingStateId');
  apply('hairstyleAId', 'hairStylingStateAId');
  apply('hairstyleBId', 'hairStylingStateBId');
}

function applyDuoInteractionLegacyLockMigration(normalizedLocks, rawLocks, controls) {
  if (normalizedLocks.subjectCount !== '2') return;

  const currentDuoLayout = getControlOptionById(controls, 'duoPoseId', normalizedLocks.duoPoseId);
  if (currentDuoLayout && !isNoneLikeItem(currentDuoLayout)) return;

  const legacyInteractionToLayout = {
    editorial: '時尚雜誌雙人模特兒',
    natural: '日常生活紀錄拍照',
    distance: '相互不認識的兩人擦肩而過',
    'shoulder-lean': '好朋友之間的親密自拍',
    intimate: '親密性感互動',
    'sensual-embrace': '充滿情慾的時尚寫真',
    'leaning-shoulders': '好朋友之間的親密自拍',
    'arm-around-close': '親密性感互動',
    'whispering-close': '親密性感互動',
    'intimate-eye-contact': '親密性感互動',
    'lying-on-back-together': '親密性感互動',
  };
  const targetZh = legacyInteractionToLayout[rawLocks?.duoInteractionId];
  if (!targetZh) return;

  const targetLayout = getControlOptionByZh(controls, 'duoPoseId', targetZh);
  if (targetLayout) normalizedLocks.duoPoseId = targetLayout.id;
}

function applyDuoExpressionLegacyLockMigration(normalizedLocks, rawLocks, controls) {
  if (normalizedLocks.subjectCount !== '2') return;

  const currentDuoExpression = getControlOptionById(controls, 'duoExpressionId', normalizedLocks.duoExpressionId);
  if (currentDuoExpression && !isNoneLikeItem(currentDuoExpression)) return;

  const oldExpressions = [
    getControlOptionById(controls, 'expressionAId', rawLocks?.expressionAId),
    getControlOptionById(controls, 'expressionBId', rawLocks?.expressionBId),
    getControlOptionById(controls, 'expressionId', rawLocks?.expressionId),
  ].filter((item) => item && !isNoneLikeItem(item));
  if (oldExpressions.length === 0) return;

  const oldLabels = oldExpressions.map((item) => item.zh).join(' ');
  const directCount = oldExpressions.filter((item) => item.zh.includes('直視鏡頭')).length;
  let targetZh = '兩人同向離鏡｜沉浸感';

  if (/大笑/.test(oldLabels)) {
    targetZh = '彼此大笑｜自然開心';
  } else if (/微笑|抿唇忍笑|俏皮/.test(oldLabels)) {
    targetZh = '彼此微笑｜柔和默契';
  } else if (/低頭|向下視線|閉眼/.test(oldLabels)) {
    targetZh = '低眼神互動｜慵懶性感';
  } else if (directCount === oldExpressions.length) {
    targetZh = '兩人直視鏡頭｜平靜自然';
  } else if (directCount > 0) {
    targetZh = '一人看鏡頭｜一人隨性離鏡';
  }

  const targetExpression = getControlOptionByZh(controls, 'duoExpressionId', targetZh);
  if (targetExpression) normalizedLocks.duoExpressionId = targetExpression.id;
}

function applyExpressionPoseLegacySocialLockMigration(normalizedLocks, rawLocks, controls) {
  const migration = CHARACTER_EXPRESSION_POSE_LEGACY_SOCIAL_POSE_MIGRATIONS.find((entry) => entry.legacyId === rawLocks?.poseId);
  if (!migration) return;

  setControlToNone(normalizedLocks, controls, 'poseId');
  setControlToNone(normalizedLocks, controls, 'specialActionId');
  setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseBaseId', migration.baseZh);
  setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseArrangementId', migration.arrangementZh);
  setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseHandId', migration.handZh);
  if (migration.propZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'posePropId', migration.propZh);
}

function inferPoseComposerBaseZhFromLegacyPose(normalizedLocks, rawLocks, controls) {
  const pose = getControlOptionById(controls, 'poseId', normalizedLocks.poseId)
    || getControlOptionById(controls, 'poseId', rawLocks?.poseId);
  const label = pose?.zh || '';

  if (label.includes('坐姿')) return '坐姿';
  if (label.includes('半躺') || label.includes('躺')) return '躺姿';
  if (label.includes('蹲姿')) return '蹲姿';
  if (label.includes('跪')) return '跪姿';
  return '站姿';
}

function applyLegacySelfieSpecialActionMigration(normalizedLocks, rawLocks, controls) {
  const rawSpecialActionId = rawLocks?.specialActionId || '';
  const migration = CHARACTER_LEGACY_SELFIE_SPECIAL_ACTION_MIGRATIONS.find((entry) => (
    entry.legacyId === rawSpecialActionId || rawSpecialActionId.includes(entry.label)
  ));
  if (!migration) return;

  setControlToNone(normalizedLocks, controls, 'specialActionId');
  setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseBaseId', inferPoseComposerBaseZhFromLegacyPose(normalizedLocks, rawLocks, controls));
  setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseHandId', migration.handZh);
  if (migration.propZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'posePropId', migration.propZh);
}

function applyPoseArrangementAnchorMigration(normalizedLocks, rawLocks, controls) {
  const migration = POSE_COMPOSER_ARRANGEMENT_TO_ANCHOR_MIGRATIONS.find((entry) => entry.arrangementId === rawLocks?.poseArrangementId);
  if (!migration) return;

  setControlToNone(normalizedLocks, controls, 'poseArrangementId');
  if (migration.baseZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseBaseId', migration.baseZh);
  if (migration.arrangementZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseArrangementId', migration.arrangementZh);
  if (migration.anchorZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseAnchorId', migration.anchorZh);
}

function applySpecialActionPoseComposerMigration(normalizedLocks, rawLocks, controls) {
  const specialAction = getControlOptionById(controls, 'specialActionId', normalizedLocks.specialActionId)
    || getControlOptionById(controls, 'specialActionId', rawLocks?.specialActionId);
  if (!specialAction || isNoneLikeItem(specialAction)) return;

  const migration = CHARACTER_SPECIAL_ACTION_TO_POSE_COMPOSER_MIGRATIONS.find((entry) => entry.label === specialAction.zh);
  setControlToNone(normalizedLocks, controls, 'specialActionId');
  setControlToNone(normalizedLocks, controls, 'poseId');

  if (!migration) return;
  const poseComposerAlreadyActive = [
    'poseArrangementId',
    'poseHandId',
    'posePropId',
    'poseHeadId',
    'poseAnchorId',
  ].some((key) => isActivePoseComposerOption(getControlOptionById(controls, key, normalizedLocks[key])));
  if (poseComposerAlreadyActive) return;

  if (migration.baseZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseBaseId', migration.baseZh);
  if (migration.arrangementZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseArrangementId', migration.arrangementZh);
  if (migration.handZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseHandId', migration.handZh);
  if (migration.propZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'posePropId', migration.propZh);
  if (migration.headZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseHeadId', migration.headZh);
  if (migration.anchorZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseAnchorId', migration.anchorZh);
}

function applyLegacyPoseHandPropMigration(normalizedLocks, rawLocks, controls) {
  const targetPropId = LEGACY_POSE_HAND_TO_PROP_ID.get(rawLocks?.poseHandId);
  if (!targetPropId) return;

  const selectedProp = getControlOptionById(controls, 'posePropId', normalizedLocks.posePropId);
  if (!isActivePoseComposerOption(selectedProp)) {
    const targetProp = getControlOptionById(controls, 'posePropId', targetPropId);
    if (targetProp) normalizedLocks.posePropId = targetProp.id;
  }
  setControlToNone(normalizedLocks, controls, 'poseHandId');
}

function applyPosePropHandExclusivity(normalizedLocks, controls) {
  const selectedProp = getControlOptionById(controls, 'posePropId', normalizedLocks.posePropId);
  if (!isActivePoseComposerOption(selectedProp)) return;
  if (isFourPointKneeling(normalizedLocks) && isRandomOption(selectedProp)) return;
  setControlToNone(normalizedLocks, controls, 'poseHandId');
}

function applyPoseIdPoseComposerMigration(normalizedLocks, rawLocks, controls) {
  const pose = getControlOptionById(controls, 'poseId', normalizedLocks.poseId)
    || getControlOptionById(controls, 'poseId', rawLocks?.poseId);
  if (!pose || isNoneLikeItem(pose)) return;

  setControlToNone(normalizedLocks, controls, 'poseId');

  if (normalizedLocks.subjectCount !== '1') return;

  const migration = CHARACTER_POSE_TO_POSE_COMPOSER_MIGRATIONS.find((entry) => entry.label === pose.zh);
  if (!migration) return;

  if (migration.baseZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseBaseId', migration.baseZh);
  if (migration.arrangementZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseArrangementId', migration.arrangementZh);
  if (migration.handZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseHandId', migration.handZh);
  if (migration.headZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseHeadId', migration.headZh);
  if (migration.anchorZh) setControlOptionByZhIfInactive(normalizedLocks, controls, 'poseAnchorId', migration.anchorZh);
}

function isSelfiePoseHandOption(option) {
  return Boolean(option?.meta?.tags?.includes('selfie_hand_pose'));
}

function getPoseComposerActiveAction(handId, propId) {
  const prop = PROP_OPTIONS.find(o=>isPhoneProp(o.id)&&o.id===propId) || getPoseComposerOption(POSE_COMPOSER_PROP_OPTIONS, propId);
  return isActivePoseComposerOption(prop)
    ? prop : getPoseComposerOption(POSE_COMPOSER_HAND_OPTIONS, handId);
}

function applySelfiePoseHandOrbitLock(normalizedLocks, controls) {
  const action = getPoseComposerActiveAction(normalizedLocks.poseHandId, normalizedLocks.posePropId);
  if (!isSelfiePoseHandOption(action)) return;

  setControlToNone(normalizedLocks, controls, 'orbitId');
}

function characterUsesResolvedSelfiePoseHand(character = []) {
  const poseComposer = character.find((item) => item?.meta?.tags?.includes('pose_composer'));
  const action = getPoseComposerActiveAction(poseComposer?.meta?.poseHandId, poseComposer?.meta?.posePropId);
  return isSelfiePoseHandOption(action);
}

function applyOutfitPresetToDressLegacyLockMigration(normalizedLocks, rawLocks, controls) {
  const mappings = [
    { outfitKey: 'outfitPresetId', dressKey: 'dressId' },
    { outfitKey: 'outfitPresetAId', dressKey: 'dressAId' },
    { outfitKey: 'outfitPresetBId', dressKey: 'dressBId' },
  ];

  mappings.forEach(({ outfitKey, dressKey }) => {
    const rawValue = rawLocks?.[outfitKey];
    const migration = WARDROBE_OUTFIT_TO_DRESS_LEGACY_LOCK_MIGRATIONS.find((entry) => entry.legacyIds.includes(rawValue));
    if (!migration) return;

    const outfitNone = getControlOptionByZh(controls, outfitKey, '全無');
    if (outfitNone) normalizedLocks[outfitKey] = outfitNone.id;

    const targetDress = getControlOptionByZh(controls, dressKey, migration.dressZh);
    const currentDress = getControlOptionById(controls, dressKey, normalizedLocks[dressKey]);
    if (targetDress && (!normalizedLocks[dressKey] || isNoneLikeItem(currentDress))) {
      normalizedLocks[dressKey] = targetDress.id;
    }
  });
}

const LEGACY_EYEWEAR_LOCK_MIGRATIONS = legacyMappings.tables.LEGACY_EYEWEAR_LOCK_MIGRATIONS.source.map((entry) => ({
  ...entry,
  legacyIds: buildWardrobeLegacyIds(WARDROBE_EYEWEAR_CATEGORY, [entry.legacy]),
}));

function applyEyewearLegacyLockMigration(normalizedLocks, rawLocks, controls) {
  const mappings = [
    { frameKey: 'eyewearId', colorKey: 'eyewearColorId', placementKey: 'eyewearPlacementId' },
    { frameKey: 'eyewearAId', colorKey: 'eyewearAColorId', placementKey: 'eyewearAPlacementId' },
    { frameKey: 'eyewearBId', colorKey: 'eyewearBColorId', placementKey: 'eyewearBPlacementId' },
  ];

  mappings.forEach(({ frameKey, colorKey, placementKey }) => {
    const rawValue = rawLocks?.[frameKey];
    const migration = LEGACY_EYEWEAR_LOCK_MIGRATIONS.find((entry) => entry.legacyIds.includes(rawValue));
    if (!migration) return;

    const frame = getControlOptionByZh(controls, frameKey, migration.frameZh);
    if (frame) normalizedLocks[frameKey] = frame.id;

    const color = migration.colorZh ? getControlOptionByZh(controls, colorKey, migration.colorZh) : null;
    if (color) normalizedLocks[colorKey] = color.id;

    const placement = getControlOptionByZh(controls, placementKey, migration.placementZh);
    const explicitPlacement = getControlOptionById(controls, placementKey, rawLocks?.[placementKey]);
    if (placement && !(explicitPlacement && isNoneLikeItem(explicitPlacement))) normalizedLocks[placementKey] = placement.id;
  });
}

const LEGACY_OUTERWEAR_OPENING_LOCK_MIGRATIONS = legacyMappings.tables.LEGACY_OUTERWEAR_OPENING_LOCK_MIGRATIONS.source.map((entry) => ({
  ...entry,
  legacyIds: buildWardrobeLegacyIds(WARDROBE_OUTERWEAR_CATEGORY, [entry.legacy]),
}));

function applyOuterwearOpeningLegacyLockMigration(normalizedLocks, rawLocks, controls) {
  const mappings = [
    { outerwearKey: 'outerwearId', openingKey: 'outerwearOpeningId' },
    { outerwearKey: 'outerwearAId', openingKey: 'outerwearAOpeningId' },
    { outerwearKey: 'outerwearBId', openingKey: 'outerwearBOpeningId' },
  ];

  mappings.forEach(({ outerwearKey, openingKey }) => {
    const rawValue = rawLocks?.[outerwearKey];
    const migration = LEGACY_OUTERWEAR_OPENING_LOCK_MIGRATIONS.find((entry) => entry.legacyIds.includes(rawValue));
    if (!migration) return;

    const opening = getControlOptionByZh(controls, openingKey, migration.openingZh);
    const currentOpening = getControlOptionById(controls, openingKey, normalizedLocks[openingKey]);
    if (opening && !currentOpening && !normalizedLocks[openingKey]) {
      normalizedLocks[openingKey] = opening.id;
    }
  });
}

export function normalizeLocks(rawLocks = {}, controls = getLockControls()) {
  const normalized = createEmptyLocks();
  if (rawLocks?.performance?.version === 2) normalized.performance = structuredClone(rawLocks.performance);
  if (rawLocks?.jewelry) normalized.jewelry = structuredClone(rawLocks.jewelry);

  Object.entries(rawLocks || {}).forEach(([key, value]) => {
    if (!LOCK_KEYS.has(key)) return;
    normalized[key] = value;
  });
  const wallColor = resolveWallColor(rawLocks);
  if (wallColor) normalized.wallColorId = wallColor.id;
  if (['auto', 'free'].includes(rawLocks.lawsonPositionMode)) normalized.lawsonPositionMode = rawLocks.lawsonPositionMode;
  normalized.captureMode = rawLocks.captureMode === 'observation' ? 'observation' : 'standard';
  normalized.observationCapture = rawLocks.observationCapture ? normalizeCaptureProfile(rawLocks.observationCapture) : null;
  normalized.specifiedActionSceneRestore = normalizeSpecifiedActionSceneRestore(normalized.specifiedActionSceneRestore);

  if (!normalized.aspectRatio || normalized.aspectRatio === 'random') normalized.aspectRatio = 'none';

  const legacyDedicatedSubject = ALL_DEDICATED_SUBJECT_OPTIONS.find((option) => option.id === rawLocks?.subjectCount && !isNoneLikeItem(option));
  if (legacyDedicatedSubject) {
    if (legacyDedicatedSubject.specialSubject === 'character-profile') {
      normalized.characterProfileId = legacyDedicatedSubject.id;
      normalized.specialSubjectId = 'none';
    } else {
      normalized.specialSubjectId = legacyDedicatedSubject.id;
      normalized.characterProfileId = 'none';
    }
    normalized.subjectCount = '1';
  }

  const legacyCharacterProfile = getCharacterProfileOption(rawLocks?.specialSubjectId);
  if (legacyCharacterProfile) {
    normalized.characterProfileId = legacyCharacterProfile.id;
    normalized.specialSubjectId = 'none';
    normalized.subjectCount = '1';
  }

  if (!normalized.filmId && normalized.cameraSystemId && CAMERA_PROFILE_OPTION_IDS.has(normalized.cameraSystemId)) {
    normalized.filmId = normalized.cameraSystemId;
  }

  const migrateCameraProfileToRendering = (profileId) => {
    const targetZh = CAMERA_PROFILE_RENDERING_MIGRATIONS[profileId];
    return targetZh ? getControlOptionByZh(controls, 'filmId', targetZh) : null;
  };
  const migratedRendering = migrateCameraProfileToRendering(normalized.filmId);
  if (migratedRendering) {
    normalized.filmId = migratedRendering.id;
    normalized.cameraSystemId = '';
  }

  const legacyJewelry = Array.isArray(rawLocks?.jewelryIds)
    ? rawLocks.jewelryIds.filter(Boolean)
    : rawLocks?.jewelryId
      ? [rawLocks.jewelryId]
      : [];

  if (legacyJewelry.length > 0) {
    const legacyMap = {
      '黑框眼鏡': 'eyewearId',
      '細框眼鏡': 'eyewearId',
      '太陽眼鏡': 'eyewearId',
      '耳罩式耳機（戴在頭上）': 'headAccessoryId',
      '耳罩式耳機（掛在脖子上）': 'headAccessoryId',
      '有線耳機': 'headAccessoryId',
      '小型金屬耳環': 'earringsId',
      '金屬頸鍊': 'neckAccessoryId',
      '金屬細頸圈': 'neckAccessoryId',
      '多條層疊的金項鏈': 'neckAccessoryId',
      '多條層疊的金項鍊': 'neckAccessoryId',
      '多條層疊的水晶頸鏈與項鍊': 'neckAccessoryId',
      '多條層疊的水晶項鍊與頸鏈': 'neckAccessoryId',
      '皮質扣環頸鏈': 'neckAccessoryId',
      '緞帶頸圈': 'neckAccessoryId',
      '蕾絲緞帶頸圈': 'neckAccessoryId',
      '鎖骨細金屬鏈': 'neckAccessoryId',
      '刺繡絲巾': 'neckAccessoryId',
      '薄長圍巾': 'neckAccessoryId',
      '厚長圍巾': 'neckAccessoryId',
      '街頭風格金項鏈': 'neckAccessoryId',
      '街頭風格金項鍊': 'neckAccessoryId',
    };
    const { catalog } = getEngineRuntime();
    legacyJewelry.forEach((legacyId) => {
      const legacyItem = Object.values(catalog.wardrobe).flat().find((item) => item.id === legacyId);
      const targetKey = legacyMap[legacyItem?.zh];
      if (!targetKey || normalized[targetKey]) return;
      normalized[targetKey] = legacyId;
    });
  }

  migrateAccessoryLocks(normalized, controls);
  const normalizedWithLegacyColors = normalizeLegacyOutfitPresetColors(normalized);
  controls.forEach((control) => {
    if (!Array.isArray(control.options) || control.options.length === 0) return;
    const optionIds = new Set(control.options.map((option) => option.id));
    const currentValue = normalizedWithLegacyColors[control.key];

    if (control.multi) {
      normalizedWithLegacyColors[control.key] = Array.isArray(currentValue)
        ? currentValue.filter((item) => optionIds.has(item))
        : [];
      return;
    }

    if (!currentValue || optionIds.has(currentValue)) return;

    const legacyMatchedOption = control.options.find((option) => Array.isArray(option.legacyIds) && option.legacyIds.includes(currentValue));
    if (legacyMatchedOption) {
      normalizedWithLegacyColors[control.key] = legacyMatchedOption.id;
      return;
    }

    const noneOption = control.options.find((option) => option.zh === '全無' || option.zh === '無額外表情');
    normalizedWithLegacyColors[control.key] = noneOption
      ? noneOption.id
      : (control.defaultValue ?? '');
  });

  applyLegacyHairStylingStateMigration(normalizedWithLegacyColors, rawLocks, controls);
  applyDuoInteractionLegacyLockMigration(normalizedWithLegacyColors, rawLocks, controls);
  applyDuoExpressionLegacyLockMigration(normalizedWithLegacyColors, rawLocks, controls);
  applyExpressionPoseLegacySocialLockMigration(normalizedWithLegacyColors, rawLocks, controls);
  // A specified action temporarily owns pose geometry. Its dormant free-pose
  // choices must survive normalization, storage, and higher-priority owners.
  const hasStoredSpecifiedAction = Boolean(getSpecifiedAction(normalizedWithLegacyColors, { ignoreOwners: true }));
  if (!hasStoredSpecifiedAction) {
    applyLegacySelfieSpecialActionMigration(normalizedWithLegacyColors, rawLocks, controls);
    applyPoseArrangementAnchorMigration(normalizedWithLegacyColors, rawLocks, controls);
    applySpecialActionPoseComposerMigration(normalizedWithLegacyColors, rawLocks, controls);
    applyPoseIdPoseComposerMigration(normalizedWithLegacyColors, rawLocks, controls);
    applyLegacyPoseHandPropMigration(normalizedWithLegacyColors, rawLocks, controls);
    applyPosePropHandExclusivity(normalizedWithLegacyColors, controls);
  }
  applyOutfitPresetToDressLegacyLockMigration(normalizedWithLegacyColors, rawLocks, controls);
  applyEyewearLegacyLockMigration(normalizedWithLegacyColors, rawLocks, controls);
  applyOuterwearOpeningLegacyLockMigration(normalizedWithLegacyColors, rawLocks, controls);
  if (!hasStoredSpecifiedAction) applySelfiePoseHandOrbitLock(normalizedWithLegacyColors, controls);
  Object.assign(
    normalizedWithLegacyColors,
    normalizeMidjourneyParameterSettings(rawLocks),
  );
  Object.assign(
    normalizedWithLegacyColors,
    normalizeZImageVisibleTextSettings(normalizedWithLegacyColors),
  );

  Object.assign(
    normalizedWithLegacyColors,
    applySupineSceneOverride(normalizedWithLegacyColors),
  );
  if (!hasStoredSpecifiedAction && isSupinePoseSelection(normalizedWithLegacyColors)) {
    const supineAnchor = getControlOptionById(controls, 'poseAnchorId', normalizedWithLegacyColors.poseAnchorId);
    if (supineAnchor && !['none', 'random'].includes(supineAnchor.id) && supineAnchor.meta?.supineSurfaceLed !== true) {
      setControlToNone(normalizedWithLegacyColors, controls, 'poseAnchorId');
    }
  }

  if (rawLocks.captureMode === 'observation') {
    for (const key of [...CAPTURE_OWNED_KEYS, 'specifiedActionSceneRestore']) {
      if (key in rawLocks) normalizedWithLegacyColors[key] = rawLocks[key];
    }
  }
  // 特殊穿搭配件互動:非控制項欄位,有選才存在。
  if (isAccessoryPoseValue(rawLocks.accessoryPose)) normalizedWithLegacyColors.accessoryPose = rawLocks.accessoryPose;
  if (isIndoorSeatId(rawLocks.indoorSeatId)) {
    const location = getControlOptionById(controls, 'locationId', normalizedWithLegacyColors.locationId);
    const choice = { ...normalizedWithLegacyColors, indoorSeatId: rawLocks.indoorSeatId };
    // Capture and incompatible cat-pose cameras can temporarily pause a manual seat.
    if (choice.captureMode === 'observation' || indoorSeatLockId(indoorSeatingModel(choice, location, controls)))
      normalizedWithLegacyColors.indoorSeatId = rawLocks.indoorSeatId;
  }
  if (isIndoorLeanId(rawLocks.indoorLeanId)) {
    const location = getControlOptionById(controls, 'locationId', normalizedWithLegacyColors.locationId);
    const choice = { ...normalizedWithLegacyColors, indoorLeanId: rawLocks.indoorLeanId };
    if (choice.captureMode === 'observation' || indoorLeaningModel(choice, location, controls)?.selectedId)
      normalizedWithLegacyColors.indoorLeanId = rawLocks.indoorLeanId;
  }
  if (isIndoorKneelId(rawLocks.indoorKneelId)) {
    const location = getControlOptionById(controls, 'locationId', normalizedWithLegacyColors.locationId);
    const choice = { ...normalizedWithLegacyColors, indoorKneelId: rawLocks.indoorKneelId };
    if (choice.captureMode === 'observation' || indoorKneelingModel(choice, location, controls)?.selectedId)
      normalizedWithLegacyColors.indoorKneelId = rawLocks.indoorKneelId;
  }
  Object.assign(normalizedWithLegacyColors, normalizeUnderlayers(rawLocks, controls));
  Object.assign(normalizedWithLegacyColors, normalizeSubjectFraming(rawLocks));
  const studio = readStudio(rawLocks.duoStudio);
  if (studio) normalizedWithLegacyColors.duoStudio = studio;
  if (rawLocks.weatherStateId) normalizedWithLegacyColors.weatherStateId = resolveWeatherStateId(rawLocks.weatherStateId);
  const duoMoment = readMoment(rawLocks.duoMoment);
  if (duoMoment) normalizedWithLegacyColors.duoMoment = duoMoment;
  return normalizeAccessoryConflicts(normalizedWithLegacyColors, controls);
}

export function sanitizeLocksForCloseupMode(rawLocks = {}, controls = []) {
  const activeControls = controls.length > 0 ? controls : getLockControls();
  // Compatibility export: close-up controls may be disabled in the UI, but
  // their normalized source values must remain available to storage, restore,
  // selection snapshots, and the uncropped full-body reference renderer.
  const nextLocks = normalizeLocks(rawLocks, activeControls);
  return nextLocks;
}

function buildLockControls({ flatCatalog, catalog }) {
  return LOCK_DEFINITIONS.map((definition) => {
    let options = definition.options || [];

    if (!definition.options) {
      if (definition.key === 'styleId') options = flatCatalog.regional;
      if (definition.key === 'locationId') options = flatCatalog.locations;
      if (definition.key === 'framingId') options = flatCatalog.framing;
      if (definition.key === 'angleId') options = flatCatalog.angle;
      if (definition.key === 'orbitId') options = flatCatalog.orbit;
      if (definition.key === 'lensId') options = flatCatalog.lens;
      if (definition.key === 'apertureId') options = flatCatalog.aperture;
      if (definition.key === 'shutterId') options = flatCatalog.shutter;
      if (definition.key === 'opticalEffectId') options = flatCatalog.effects;
      if (definition.key === 'lightingId') options = flatCatalog.lighting;
      if (definition.key === 'lightDirectionId') options = flatCatalog.lightDirection;
      if (definition.key === 'filmId') options = flatCatalog.film;
      if (definition.key === 'specialOutfitId') options = prependRandomOption(flatCatalog.specialOutfits, WARDROBE_RANDOM_OPTIONS.specialOutfit);
      if (definition.key === 'specialOutfitAId') options = prependRandomOption(flatCatalog.specialOutfits, WARDROBE_RANDOM_OPTIONS.specialOutfit);
      if (definition.key === 'specialOutfitBId') options = prependRandomOption(flatCatalog.specialOutfits, WARDROBE_RANDOM_OPTIONS.specialOutfit);
      if (definition.key === 'outfitPresetId') options = prependRandomOption(flatCatalog.outfitPresets, WARDROBE_RANDOM_OPTIONS.outfitPreset);
      if (definition.key === 'outfitPresetAId') options = prependRandomOption(flatCatalog.outfitPresets, WARDROBE_RANDOM_OPTIONS.outfitPreset);
      if (definition.key === 'outfitPresetBId') options = prependRandomOption(flatCatalog.outfitPresets, WARDROBE_RANDOM_OPTIONS.outfitPreset);
      if (['bodyTypeId', 'bodyTypeAId', 'bodyTypeBId'].includes(definition.key)) options = getByKey(catalog.character, '體態 (Body Type)');
      if (definition.key === 'facialFeaturesId') options = getByKey(catalog.character, '五官特徵 (Facial Features)');
      if (definition.key === 'facialFeaturesAId') options = getByKey(catalog.character, '五官特徵 (Facial Features)');
      if (definition.key === 'facialFeaturesBId') options = getByKey(catalog.character, '五官特徵 (Facial Features)');
      if (['skinDetailsId', 'skinDetailsAId', 'skinDetailsBId'].includes(definition.key)) options = getByKey(catalog.character, '膚質特徵 (Skin Details)');
      if (definition.key === 'hairstyleId') options = getByKey(catalog.character, '髮型 (Hairstyle)');
      if (definition.key === 'hairstyleAId') options = getByKey(catalog.character, '髮型 (Hairstyle)');
      if (definition.key === 'hairstyleBId') options = getByKey(catalog.character, '髮型 (Hairstyle)');
      if (['hairStylingStateId', 'hairStylingStateAId', 'hairStylingStateBId'].includes(definition.key)) options = getByKey(catalog.character, HAIR_STYLING_STATE_CATEGORY);
      if (definition.key === 'hairColorId') options = getByKey(catalog.character, '髮色 (Hair Color)');
      if (definition.key === 'hairColorAId') options = getByKey(catalog.character, '髮色 (Hair Color)');
      if (definition.key === 'hairColorBId') options = getByKey(catalog.character, '髮色 (Hair Color)');
      if (definition.key === 'expressionId') options = getByKey(catalog.character, CHARACTER_EXPRESSION_CATEGORY);
      if (definition.key === 'expressionAId') options = getByKey(catalog.character, CHARACTER_EXPRESSION_CATEGORY);
      if (definition.key === 'expressionBId') options = getByKey(catalog.character, CHARACTER_EXPRESSION_CATEGORY);
      if (definition.key === 'poseId') options = getByKey(catalog.character, '姿勢與肢體語言 (Pose & Body Language)');
      if (definition.key === 'specialActionId') options = getByKey(catalog.character, '特殊動作 (Special Actions)');
      if (['topId', 'topAId', 'topBId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '上身 (Tops)');
      if (['topPatternId', 'topAPatternId', 'topBPatternId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '上身圖案 (Top Surface Design)');
      if (['dressId', 'dressAId', 'dressBId'].includes(definition.key)) options = prependRandomOption(getByKey(catalog.wardrobe, '連身 (Dresses)'), WARDROBE_RANDOM_OPTIONS.dress);
      if (['pantsId', 'pantsAId', 'pantsBId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '褲裝 (Pants)');
      if (['skirtId', 'skirtAId', 'skirtBId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '裙裝 (Skirts)');
      if (['bottomPatternId', 'bottomAPatternId', 'bottomBPatternId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '下身圖案 (Bottom Surface Design)');
      if (['legwearId', 'legwearAId', 'legwearBId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '襪類 (Legwear)');
      if (['outerwearId', 'outerwearAId', 'outerwearBId'].includes(definition.key)) options = getByKey(catalog.wardrobe, WARDROBE_OUTERWEAR_CATEGORY);
      if (['outerwearFitId', 'outerwearAFitId', 'outerwearBFitId'].includes(definition.key)) options = getByKey(catalog.wardrobe, WARDROBE_OUTERWEAR_FIT_CATEGORY);
      if (['outerwearPatternId', 'outerwearAPatternId', 'outerwearBPatternId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '外套圖案 (Outerwear Surface Design)');
      if (['outerwearOpeningId', 'outerwearAOpeningId', 'outerwearBOpeningId'].includes(definition.key)) options = getByKey(catalog.wardrobe, WARDROBE_OUTERWEAR_OPENING_CATEGORY);
      if (['outerwearStylingId', 'outerwearAStylingId', 'outerwearBStylingId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '外套穿法 (Outerwear Styling)');
      if (['shoesId', 'shoesAId', 'shoesBId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '鞋款 (Shoes)');
      if (/^(headphones|faceCovering)[AB]?Id$/.test(definition.key)) options = getByKey(catalog.wardrobe, definition.category);
      if (['headAccessoryId', 'headAccessoryAId', 'headAccessoryBId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '頭部配件 (Head Accessories)');
      if (['eyewearId', 'eyewearAId', 'eyewearBId'].includes(definition.key)) options = getByKey(catalog.wardrobe, WARDROBE_EYEWEAR_CATEGORY);
      if (['eyewearColorId', 'eyewearAColorId', 'eyewearBColorId'].includes(definition.key)) options = getByKey(catalog.wardrobe, WARDROBE_EYEWEAR_COLOR_CATEGORY);
      if (['eyewearPlacementId', 'eyewearAPlacementId', 'eyewearBPlacementId'].includes(definition.key)) options = getByKey(catalog.wardrobe, WARDROBE_EYEWEAR_PLACEMENT_CATEGORY);
      if (['earringsId', 'earringsAId', 'earringsBId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '耳環 (Earrings)');
      if (definition.key === 'nosePiercingId') options = getByKey(catalog.wardrobe, '鼻部穿孔 (Nose Piercings)');
      if (definition.key === 'lipPiercingId') options = getByKey(catalog.wardrobe, '唇部穿孔 (Lip Piercings)');
      if (['neckAccessoryId', 'neckAccessoryAId', 'neckAccessoryBId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '頸部 (Neck Accessories)');
      if (['waistAccessoryId', 'waistAccessoryAId', 'waistAccessoryBId'].includes(definition.key)) options = getByKey(catalog.wardrobe, '腰部配件 (Waist Accessories)');
    }

    const outerwearFitHelp = /^outerwear[AB]?FitId$/.test(definition.key)
      ? { helpText: '長版約及臀，短版約胸下；全無保留款式原有比例。' } : {};
    return { ...definition, ...outerwearFitHelp, options };
  });
}

export function getLockControls(customLibrary = []) {
  return getEngineRuntime(customLibrary).controls;
}

export function getPartialRerollOptions() {
  return PARTIAL_REROLL_OPTIONS;
}

function findById(list, id) {
  return list.find((item) => item.id === id) || null;
}

function hasAnyTag(tagSet, tags) {
  return tags.some((tag) => tagSet.has(tag));
}

function getLocationEnvironmentFlags(location) {
  const label = location?.zh || '';
  if (label.startsWith('室內')) return { indoor: true, outdoor: false };
  if (label.startsWith('戶外')) return { indoor: false, outdoor: true };

  const tags = new Set(location?.meta?.tags || []);
  const outdoor = hasAnyTag(tags, ['outdoor', 'natural', 'waterfront', 'green_space']);
  const indoor = hasAnyTag(tags, ['indoor', 'studio', 'set', 'controlled', 'residential', 'hospitality', 'institutional'])
    || (!outdoor && tags.has('subterranean'));

  if (!indoor && !outdoor) {
    if (tags.has('urban') || tags.has('commercial')) return { indoor: false, outdoor: true };
    if (tags.has('transit')) return { indoor: true, outdoor: false };
  }

  return { indoor, outdoor };
}

function getSceneAttributeOption(id) {
  return SCENE_ATTRIBUTE_OPTIONS.find((option) => option.id === id) || null;
}

function getTopFitOption(id) {
  return TOP_FIT_OPTIONS.find((option) => option.id === id) || null;
}

function getTopStylingOption(id) {
  return TOP_STYLING_OPTIONS.find((option) => option.id === id) || null;
}

function getBottomFitOption(id) {
  return BOTTOM_FIT_OPTIONS.find((option) => option.id === id) || null;
}

function getBottomRiseOption(id) {
  return BOTTOM_RISE_OPTIONS.find((option) => option.id === id) || null;
}

function getSingleBottomRiseOption(id) {
  return id === THIGH_RISE.id ? THIGH_RISE : getBottomRiseOption(id);
}

function createSyntheticWardrobeModifier(token, option) {
  if (!option) return null;
  return {
    ...option,
    id: `wardrobe:${token}:${option.id}`,
    meta: { ...(option.meta || {}), syntheticWardrobeModifier: true },
  };
}

function normalizeWardrobePromptText(value) {
  return stripMarkdown(value || '').replace(/\s+/g, ' ').trim();
}

function getWearableColorSyntax(color) {
  const syntax = color?.meta?.wearableColorSyntax;
  if (!syntax) return null;

  const placement = syntax.placement === 'suffix' ? 'suffix' : 'inline';
  const relation = normalizeWardrobePromptText(syntax.relation);
  const prefix = normalizeWardrobePromptText(syntax.prefix);
  const detail = normalizeWardrobePromptText(syntax.detail);
  return prefix || detail ? { placement, relation, prefix, detail } : null;
}

function buildWearableColorDescription(color) {
  if (!color || isNoneLikeItem(color)) return '';
  const syntax = getWearableColorSyntax(color);
  if (!syntax) return normalizeWardrobePromptText(color.en);
  if (!syntax.prefix) return syntax.detail;
  return [syntax.prefix, syntax.detail ? `with ${syntax.detail}` : ''].filter(Boolean).join(' ');
}

function composeWearableColorPrompt(baseValue, color = null, { placement = '' } = {}) {
  const base = normalizeWardrobePromptText(baseValue);
  if (!base || !color || isNoneLikeItem(color)) return base;

  const syntax = getWearableColorSyntax(color);
  if (!syntax) {
    const colorText = normalizeWardrobePromptText(color.en);
    return colorText ? `${colorText} ${base}` : base;
  }

  const resolvedPlacement = placement || syntax.placement;
  if (resolvedPlacement === 'suffix') {
    const surfacePhrase = syntax.prefix
      ? [syntax.relation || 'finished in', syntax.prefix, syntax.detail ? `with ${syntax.detail}` : ''].filter(Boolean).join(' ')
      : [syntax.relation || 'patterned with', syntax.detail].filter(Boolean).join(' ');
    return surfacePhrase ? `${base}, ${surfacePhrase}` : base;
  }

  const [head, ...details] = base.split(/,\s*/).filter(Boolean);
  const coloredHead = [syntax.prefix, head].filter(Boolean).join(' ');
  const naturalHead = `${coloredHead}${syntax.detail ? ` with ${syntax.detail}` : ''}`;
  return [naturalHead, ...details].filter(Boolean).join(', ');
}

// Apply the finish to the denim before the separate fit and strap descriptions.
export function colorDenimOveralls(source, color) {
  const garment = source.replace(/^Loose/, 'loose');
  return garment.replace(/denim (?:short )?overalls/, noun => composeWearableColorPrompt(noun, color).replace(/, (?=finished in|patterned with)/, ' '));
}

function describeWearableColorTarget(target, color, { relation = 'in' } = {}) {
  const targetText = normalizeWardrobePromptText(target);
  if (!targetText || !color || isNoneLikeItem(color)) return targetText;

  const syntax = getWearableColorSyntax(color);
  if (!syntax) {
    const colorText = normalizeWardrobePromptText(color.en);
    return colorText ? `${targetText} ${relation} ${colorText}` : targetText;
  }

  return [
    targetText,
    syntax.prefix ? `${relation} ${syntax.prefix}` : '',
    syntax.detail ? `with ${syntax.detail}` : '',
  ].filter(Boolean).join(' ');
}

function getItemWearableColorTargetSource(item, color) {
  const target = normalizeWardrobePromptText(item?.meta?.wearableColorTarget);
  return target && color && !isNoneLikeItem(color)
    ? describeWearableColorTarget(target, color)
    : '';
}

function composeItemWearableColorPrompt(item, base, color) {
  const targetSource = getItemWearableColorTargetSource(item, color);
  return targetSource ? `${base}, ${targetSource}` : composeWearableColorPrompt(base, color);
}

function describeGarmentColorRole(label, color) {
  if (!color || isNoneLikeItem(color)) return '';
  return describeWearableColorTarget(label, color);
}

function appendWardrobePromptSearchAlias(item, text) {
  if (!text) return '';
  const aliases = [];
  if (item?.zh === '牛仔短裙' && !/denim short skirt/i.test(text)) aliases.push('denim short skirt');
  if (item?.zh === '高跟鞋' && !/high heels/i.test(text)) aliases.push('high heels');
  return aliases.length > 0 ? `${text}, ${aliases.join(', ')}` : text;
}

// Frozen pre-2026-10-23 baselines still describe the modifier-first wardrobe order; their tests
// switch to it here so they keep protecting every other byte (Docs/specs/wardrobe-modifier-order-v1.md).
let legacyWardrobeModifierOrder = false;
export function setLegacyWardrobeModifierOrderForTests(enabled) {
  legacyWardrobeModifierOrder = Boolean(enabled);
}

const ACCESSORY_DEDUPE_CATEGORIES = new Set([
  '頭部配件 (Head Accessories)', '耳環 (Earrings)', '頸部 (Neck Accessories)', '腰部配件 (Waist Accessories)', '襪類 (Legwear)', '鞋款 (Shoes)',
]);

/** The accessory's own name ("lace ribbon choker" from "lace ribbon choker detail, subtle … accent"). */
function accessoryCorePhrase(item) {
  if (!item || isNoneLikeItem(item)) return '';
  const lead = String(item.en || '').split(',')[0].trim().toLowerCase().replace(/\s+(?:detail|accent|styling)$/, '');
  return lead.split(/\s+/).length >= 2 ? lead : '';
}

function buildTopColoredPrompt(topItem, color = null, { pattern = null, fit = null, styling = null } = {}) {
  if (!topItem || isNoneLikeItem(topItem)) return '';
  const base = normalizeWardrobePromptText(topItem.en);
  if (!base) return '';

  const fitText = fit && !isNoneLikeItem(fit) ? normalizeWardrobePromptText(fit.en) : '';
  const stylingText = styling && !isNoneLikeItem(styling) ? normalizeWardrobePromptText(styling.en) : '';
  const patternText = pattern && !isNoneLikeItem(pattern) ? normalizeWardrobePromptText(pattern.en) : '';
  const coloredBase = composeItemWearableColorPrompt(topItem, base, color);

  // Wardrobe order v1 (Cooper 2026-10-23): the garment name leads, its fit, styling and pattern follow.
  if (legacyWardrobeModifierOrder) {
    if (isHemOverlapStyling(styling)) return [fitText, coloredBase, patternText, stylingText].filter(Boolean).join(', ');
    return [fitText, stylingText, coloredBase, patternText].filter(Boolean).join(', ');
  }
  if (isHemOverlapStyling(styling)) {
    return [coloredBase, fitText, patternText, stylingText].filter(Boolean).join(', ');
  }
  return [coloredBase, fitText, stylingText, patternText].filter(Boolean).join(', ');
}

function getOuterwearFastenerTypes(outerwearItem) {
  if (!outerwearItem || isNoneLikeItem(outerwearItem)) return new Set();
  const authored = outerwearFasteners(outerwearItem);
  if (authored) return new Set(authored);
  const haystack = toHaystack(outerwearItem.zh, outerwearItem.en, outerwearItem.desc);
  const fasteners = new Set();
  if (hasAny(haystack, ['zip-front', 'zip-up', 'zipper', '拉鍊'])) fasteners.add('zip');
  if (hasAny(haystack, ['button-front', 'button-up', 'buttons', 'button closure', '扣子', '鈕扣'])) fasteners.add('button');
  return fasteners;
}

function getOuterwearOpeningFastenerRequirement(opening) {
  if (!opening || isNoneLikeItem(opening)) return '';
  if (opening.meta?.outerwearFastenerRequirement !== undefined) return opening.meta.outerwearFastenerRequirement;
  const haystack = toHaystack(opening.zh, opening.en, opening.desc);
  if (hasAny(haystack, ['zip-front', 'unzipped', '拉鍊'])) return 'zip';
  if (hasAny(haystack, ['button-front', 'unbuttoned', '扣子', '鈕扣'])) return 'button';
  return '';
}

function outerwearSupportsOpening(outerwearItem, opening) {
  if (isFullyClosedOpening(opening)) return true;
  const requiredFastener = getOuterwearOpeningFastenerRequirement(opening);
  if (!requiredFastener) return true;
  return getOuterwearFastenerTypes(outerwearItem).has(requiredFastener);
}

function buildOuterwearColoredPrompt(outerwearItem, color = null, { fit = null, pattern = null, opening = null, styling = null, minimalStyling = false } = {}) {
  if (!outerwearItem || isNoneLikeItem(outerwearItem)) return '';
  const resolvedBase = resolveOuterwearBase(outerwearItem, isNoneLikeItem(fit) ? null : fit);
  const base = normalizeWardrobePromptText(resolvedBase ?? outerwearItem.en);
  if (!base) return '';

  const isSimpleOversizeFit = resolvedBase === null && fit?.zh === 'Oversize';
  const fitText = resolvedBase === null && fit && !isNoneLikeItem(fit) && !isSimpleOversizeFit
    ? normalizeWardrobePromptText(fit.en)
    : '';
  const stylingText = isFullyClosedOpening(opening) && !outerwearStylingAllowsClosed(styling) ? ''
    : outerwearItem.meta?.rearStyling || buildOuterwearStylingLeadText(styling, { minimal: minimalStyling });
  const patternText = pattern && !isNoneLikeItem(pattern) ? normalizeWardrobePromptText(pattern.en) : '';
  const openingText = isFullyClosedOpening(opening) ? projectedClosureText(outerwearItem, opening)
    : opening && !isNoneLikeItem(opening) ? normalizeWardrobePromptText(opening.en) : '';
  const coloredBase = outerwearItem.meta?.outerwear?.colorTargetsBody && color && !isNoneLikeItem(color)
    ? `${base}, body panels in ${color.en}`
    : composeWearableColorPrompt(base, color);
  const styledBase = isSimpleOversizeFit ? `oversized ${coloredBase}` : coloredBase;

  return [fitText, styledBase, patternText, openingText, stylingText].filter(Boolean).join(', ');
}

function withUnderlayer(text, host) {
  const layer = host?.meta?.underlayer;
  if (!text || !layer) return text;
  const source = composeItemWearableColorPrompt(layer.item, layer.item.en, layer.color);
  if (layer.loweredOuter) return text + '. Underneath she wears ' + source + ', fully visible and still worn on her hips';
  return text + ', layered over ' + source + (layer.relation ? ', ' + layer.relation : '');
}

function buildTopWardrobePrompt(wardrobeSlots, wardrobeColors) {
  return withUnderlayer(buildTopColoredPrompt(wardrobeSlots.top, wardrobeColors.topColor, {
    pattern: wardrobeSlots.topPattern,
    fit: wardrobeSlots.topFit,
    styling: wardrobeSlots.topStyling,
  }), wardrobeSlots.top);
}

function buildOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors) {
  return buildOuterwearColoredPrompt(wardrobeSlots.outerwear, wardrobeColors.outerwearColor, {
    fit: wardrobeSlots.outerwearFit,
    pattern: wardrobeSlots.outerwearPattern,
    opening: wardrobeSlots.outerwearOpening,
    styling: wardrobeSlots.outerwearStyling,
  });
}

function buildRoleTopWardrobePrompt(wardrobeSlots, wardrobeColors, role) {
  const suffix = role === 'a' ? 'A' : 'B';
  return buildTopColoredPrompt(wardrobeSlots[`top${suffix}`], wardrobeColors[`top${suffix}Color`], {
    pattern: wardrobeSlots[`topPattern${suffix}`],
    fit: wardrobeSlots[`topFit${suffix}`],
    styling: wardrobeSlots[`topStyling${suffix}`],
  });
}

function buildRoleOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors, role) {
  const suffix = role === 'a' ? 'A' : 'B';
  return buildOuterwearColoredPrompt(wardrobeSlots[`outerwear${suffix}`], wardrobeColors[`outerwear${suffix}Color`], {
    fit: wardrobeSlots[`outerwear${suffix}Fit`],
    pattern: wardrobeSlots[`outerwear${suffix}Pattern`],
    opening: wardrobeSlots[`outerwear${suffix}Opening`],
    styling: wardrobeSlots[`outerwear${suffix}Styling`],
  });
}

function isPantsWardrobeItem(item) {
  return item?.id?.includes('wardrobe:褲裝-pants:');
}

function getApplicableBottomRise(bottomItem, rise) {
  if (!rise || isNoneLikeItem(rise) || bottomRiseConflict(bottomItem, rise)) return null;
  if (rise.id?.includes('unbuttoned-slightly-unzipped') && !isPantsWardrobeItem(bottomItem)) return null;
  return rise;
}

function buildBottomColoredPrompt(bottomItem, color = null, { pattern = null, fit = null, rise = null } = {}) {
  if (!bottomItem || isNoneLikeItem(bottomItem)) return '';
  const base = appendWardrobePromptSearchAlias(bottomItem, normalizeWardrobePromptText(bottomItem.en));
  if (!base) return '';

  const riseText = normalizeWardrobePromptText(getApplicableBottomRise(bottomItem, rise)?.en);
  const fitText = fit && !isNoneLikeItem(fit) ? normalizeWardrobePromptText(fit.en) : '';
  const patternText = pattern && !isNoneLikeItem(pattern) ? normalizeWardrobePromptText(pattern.en) : '';
  const coloredBase = isDistressedDenimOveralls(bottomItem) ? colorDenimOveralls(base, color) : composeWearableColorPrompt(base, color);

  return (legacyWardrobeModifierOrder ? [riseText, fitText, coloredBase, patternText] : [coloredBase, riseText, fitText, patternText]).filter(Boolean).join(', ');
}

function buildBottomWardrobePrompt(bottomItem, wardrobeSlots, wardrobeColors) {
  return withUnderlayer(buildBottomColoredPrompt(bottomItem, wardrobeColors.bottomColor, {
    pattern: wardrobeSlots.bottomPattern,
    fit: wardrobeSlots.bottomFit,
    rise: wardrobeSlots.bottomRise,
  }), bottomItem);
}

function buildRoleBottomWardrobePrompt(bottomItem, wardrobeSlots, wardrobeColors, role) {
  const suffix = role === 'a' ? 'A' : 'B';
  return buildBottomColoredPrompt(bottomItem, wardrobeColors[`bottom${suffix}Color`], {
    pattern: wardrobeSlots[`bottomPattern${suffix}`],
    fit: wardrobeSlots[`bottomFit${suffix}`],
    rise: wardrobeSlots[`bottomRise${suffix}`],
  });
}

function locationMatchesSceneAttribute(location, sceneAttribute) {
  if (!sceneAttribute?.id) return true;

  const flags = getLocationEnvironmentFlags(location);

  if (sceneAttribute.id === 'indoor') return flags.indoor;
  if (sceneAttribute.id === 'outdoor') return flags.outdoor;
  if (sceneAttribute.id === 'other') return location.meta.tags.includes('other_scene');

  return true;
}

function getFixedCompositionSetOption(id) {
  return FIXED_COMPOSITION_SET_OPTIONS.find((option) => option.id === id) || FIXED_COMPOSITION_SET_OPTIONS[0];
}

function isFixedCompositionSetActive(item) {
  return Boolean(item && !isNoneLikeItem(item));
}

function fixedCompositionSetAllowsCameraVariation(item) {
  return isFixedCompositionSetActive(item) && item.allowsCameraVariation !== false;
}

function fixedSetScopedOptionMatchesSet(option, fixedSetRef) {
  if (!fixedSetRef || option.id === 'none') return true;
  const fixedSet = typeof fixedSetRef === 'string' ? getFixedCompositionSetOption(fixedSetRef) : fixedSetRef;
  const fixedSetId = fixedSet?.id || (typeof fixedSetRef === 'string' ? fixedSetRef : '');
  if (!fixedSetId || option.setId === fixedSetId) return true;
  if (Array.isArray(option.setIds) && option.setIds.includes(fixedSetId)) return true;
  return Boolean(option.setGroupId && fixedSet?.setGroupId && option.setGroupId === fixedSet.setGroupId);
}

function fixedSetPositionMatchesSet(position, fixedSetRef) {
  return fixedSetScopedOptionMatchesSet(position, fixedSetRef);
}

function getFixedSetPositionOption(id, fixedSetRef) {
  const item = FIXED_SET_POSITION_OPTIONS.find((option) => option.id === id) || FIXED_SET_POSITION_OPTIONS[0];
  return fixedSetPositionMatchesSet(item, fixedSetRef) ? item : FIXED_SET_POSITION_OPTIONS[0];
}

function getFixedSetBackgroundStateOption(id, fixedSetRef) {
  const item = FIXED_SET_BACKGROUND_STATE_OPTIONS.find((option) => option.id === id) || FIXED_SET_BACKGROUND_STATE_OPTIONS[0];
  return fixedSetScopedOptionMatchesSet(item, fixedSetRef) ? item : FIXED_SET_BACKGROUND_STATE_OPTIONS[0];
}

function getFixedSetCaptureModeOption(id) {
  return FIXED_SET_CAPTURE_MODE_OPTIONS.find((option) => option.id === id) || FIXED_SET_CAPTURE_MODE_OPTIONS[0];
}

function getFixedSetPerformanceStateOption(id) {
  return FIXED_SET_PERFORMANCE_STATE_OPTIONS.find((option) => option.id === id) || FIXED_SET_PERFORMANCE_STATE_OPTIONS[0];
}

function isFixedSetSelfShotMode(captureMode) {
  return Boolean(captureMode?.meta?.tags?.includes('fixed_set_self_shot'));
}

function buildFixedSetIntegrityText(fixedSet, captureMode) {
  if (!fixedSet || isNoneLikeItem(fixedSet)) return '';
  const sharedStructureText = fixedSet.sharedStructureEn || FIXED_COMPOSITION_SHARED_STRUCTURE_EN;
  const integrityText = fixedSet.integrityEn || '';
  const scaleGuardText = fixedSet.scaleGuardEn || '';
  const replacementGuardText = fixedSet.replacementGuardEn || 'avoid unrelated scene';
  const readabilityText = isFixedSetSelfShotMode(captureMode)
    ? 'self-shot crops may hide set parts, but at least one selected anchor must remain readable'
    : 'keep selected anchors readable as stable scene architecture';

  return [sharedStructureText, integrityText, scaleGuardText, readabilityText, replacementGuardText].filter(Boolean).join('; ');
}

function getLightingEnvironmentFlags(lighting) {
  const tags = new Set(lighting?.meta?.tags || []);
  if (tags.has('ambient_outdoor')) return { indoor: false, outdoor: true, studio: false };
  if (tags.has('ambient_studio')) return { indoor: true, outdoor: false, studio: true };
  if (tags.has('ambient_indoor')) return { indoor: true, outdoor: false, studio: false };

  const explicitlyIndoor = hasAnyTag(tags, [
    'indoor',
    'supports_indoor',
    'supports_studio',
    'supports_residential',
    'supports_hospitality',
    'supports_heritage',
    'supports_commercial',
    'supports_subterranean',
    'window_light',
    'studio_light',
  ]);
  const explicitlyOutdoor = hasAnyTag(tags, [
    'supports_outdoor',
    'supports_urban',
    'supports_natural',
  ]);

  const indoor = explicitlyIndoor;
  const outdoor = explicitlyOutdoor || (!explicitlyIndoor && hasAnyTag(tags, [
    'sunlight',
    'rain',
    'dusk',
    'mist',
    'night_ambient',
  ]));

  return { indoor, outdoor, studio: tags.has('studio_light') || tags.has('stage_light') };
}

function getLightDirectionEnvironmentFlags(lightDirection) {
  const tags = new Set(lightDirection?.meta?.tags || []);
  const explicitlyIndoor = hasAnyTag(tags, [
    'indoor',
    'supports_indoor',
    'window_light',
    'supports_residential',
    'supports_hospitality',
    'supports_heritage',
    'supports_studio',
    'supports_commercial',
  ]);
  const explicitlyOutdoor = hasAnyTag(tags, [
    'supports_outdoor',
    'supports_urban',
    'supports_natural',
  ]);

  const indoor = explicitlyIndoor || (!explicitlyOutdoor && hasAnyTag(tags, ['portrait_light', 'overhead', 'backlight']));
  const outdoor = explicitlyOutdoor || (!explicitlyIndoor && hasAnyTag(tags, ['backlight', 'overhead']));

  return { indoor, outdoor };
}

function lightingMatchesSceneAttribute(lighting, sceneAttribute) {
  if (!sceneAttribute?.id || !lighting || lighting.zh === '全無') return true;
  const flags = getLightingEnvironmentFlags(lighting);

  if (sceneAttribute.id === 'indoor') return flags.indoor;
  if (sceneAttribute.id === 'outdoor') return flags.outdoor;
  return true;
}

function lightDirectionMatchesSceneAttribute(lightDirection, sceneAttribute) {
  if (!sceneAttribute?.id || !lightDirection || lightDirection.zh === '全無') return true;
  const flags = getLightDirectionEnvironmentFlags(lightDirection);

  if (sceneAttribute.id === 'indoor') return flags.indoor;
  if (sceneAttribute.id === 'outdoor') return flags.outdoor;
  return true;
}

function visibilityAtLeast(current, minimum) {
  return VISIBILITY_ORDER[current] >= VISIBILITY_ORDER[minimum];
}

function frameShowsAtLeast(current, target) {
  return VISIBILITY_ORDER[current] <= VISIBILITY_ORDER[target];
}

function locationSupportsLighting(location, lighting) {
  const locTags = new Set(location.meta.tags);
  const lightTags = new Set(lighting.meta.tags);
  const locationEnvironment = getLocationEnvironmentFlags(location);
  const lightingEnvironment = getLightingEnvironmentFlags(lighting);

  // A6: evaluate enclosed source requirements before generic indoor support.
  const enclosedStudio = !isNoneLikeItem(location) && locTags.has('studio')
    && locationEnvironment.indoor && !locationEnvironment.outdoor;
  const underground = locTags.has('subterranean') || locTags.has('underground');
  if ((enclosedStudio || underground) && hasAnyTag(lightTags, ['natural_light', 'window_light', 'sunlight'])) return false;

  // City-glow and neon-night ambience describe a built urban source, not just
  // an outdoor time of day. Keep those options out of natural locations such
  // as salt flats even though both sides are technically outdoors.
  if (lightTags.has('requires_urban_context') && ![
    'urban',
    'commercial',
    'transit',
    'industrial',
  ].some((tag) => locTags.has(tag))) {
    return false;
  }

  // Hard-stop obviously invalid combinations before the broader support matrix
  // has a chance to allow them through via generic indoor tags.
  if ((locTags.has('ruin') || locTags.has('underground') || locTags.has('subterranean')) && lightTags.has('studio_light')) {
    return false;
  }
  if (lightTags.has('studio_scene_only') && !locTags.has('studio_lighting_scene')) {
    return false;
  }
  if ((locTags.has('underground') || locTags.has('subterranean')) && !lightTags.has('indoor') && (lightTags.has('day') || lightTags.has('sunlight') || lightTags.has('clean_sky') || lightTags.has('cloudy') || lightTags.has('dusk') || lightTags.has('night_ambient'))) {
    return false;
  }
  if (lightTags.has('ambient_outdoor') && locationEnvironment.indoor && !locationEnvironment.outdoor) {
    return false;
  }
  if ((lightTags.has('ambient_indoor') || lightTags.has('ambient_studio')) && locationEnvironment.outdoor && !locationEnvironment.indoor) {
    return false;
  }
  if (locationEnvironment.indoor && !locationEnvironment.outdoor && !lightTags.has('indoor') && (lightTags.has('day') || lightTags.has('sunlight') || lightTags.has('clean_sky') || lightTags.has('cloudy') || lightTags.has('dusk') || lightTags.has('night_ambient'))) {
    return false;
  }

  if (locationEnvironment.indoor && !locationEnvironment.outdoor && !lightingEnvironment.indoor) return false;
  if (locationEnvironment.outdoor && !locationEnvironment.indoor && !lightingEnvironment.outdoor) return false;

  const sceneSupportChecks = [
    ['studio', 'supports_studio'],
    ['indoor', 'supports_indoor'],
    ['outdoor', 'supports_outdoor'],
    ['urban', 'supports_urban'],
    ['natural', 'supports_natural'],
    ['heritage', 'supports_heritage'],
    ['hospitality', 'supports_hospitality'],
    ['residential', 'supports_residential'],
    ['commercial', 'supports_commercial'],
    ['subterranean', 'supports_subterranean'],
  ];

  const supportedByScene = sceneSupportChecks.some(([sceneTag, supportTag]) => locTags.has(sceneTag) && lightTags.has(supportTag));
  if (supportedByScene) return true;

  if (locTags.has('studio')) return lightTags.has('studio_light') || lightTags.has('flash') || lightTags.has('soft_light');
  if (locTags.has('subterranean') || locTags.has('underground')) return lightTags.has('artificial_light') || lightTags.has('window_light');
  if (locTags.has('indoor')) return !lightTags.has('sunlight') || lightTags.has('window_light') || lightTags.has('soft_light');
  if (locTags.has('outdoor') || locTags.has('natural')) return !lightTags.has('studio_light') || lightTags.has('flash') || lightTags.has('soft_light');

  return true;
}

function opticalEffectSupportsFilm(opticalEffect, film) {
  if (!opticalEffect || isNoneLikeItem(opticalEffect) || !film || isNoneLikeItem(film)) return true;

  const effectTags = new Set(opticalEffect.meta?.tags || []);
  const filmTags = new Set(film.meta?.tags || []);

  // Do not randomly combine a global contrast-softening filter with an
  // explicitly hard-black, high-acutance rendering. Explicit locks still win
  // so users can intentionally request the tension.
  if (filmTags.has('hard_black_levels') && (
    effectTags.has('optical_haze')
    || effectTags.has('soft_focus')
    || effectTags.has('softened_black_levels')
  )) {
    return false;
  }

  return true;
}

const REVIEWED_INDEPENDENT_SUBJECT_KEY_LABELS = new Set([
  '正面強硬光', '機頂直閃', '蝴蝶光', '倫勃朗光', '分割光', '下方硬質主光',
]);

function isReviewedIndependentSubjectKey(lightDirection) {
  const source = lightDirection?.meta?.subjectLight;
  return source?.independentKey === true
    && REVIEWED_INDEPENDENT_SUBJECT_KEY_LABELS.has(lightDirection.zh)
    && Boolean(source.sourceEn)
    && lightDirection.en === source.sourceEn;
}

function lightDirectionSupportsAmbientLight(lightDirection, lighting) {
  if (!lighting || isNoneLikeItem(lighting) || !lightDirection || isNoneLikeItem(lightDirection)) return true;
  // Reviewed key/flash sources may illuminate a subject independently of the
  // ambient hour, weather or brightness. Unknown/edited sources fail closed.
  if (isReviewedIndependentSubjectKey(lightDirection)) return true;

  const directionTags = new Set(lightDirection.meta.tags);
  const lightingTags = new Set(lighting?.meta?.tags || []);
  const ambientIsOutdoor = lightingTags.has('ambient_outdoor');
  const ambientIsIndoor = lightingTags.has('ambient_indoor');
  const ambientIsStudio = lightingTags.has('ambient_studio') || lightingTags.has('studio_light') || lightingTags.has('stage_light');
  const ambientIsWetOrCloudy = hasAnyTag(lightingTags, ['rain', 'cloudy', 'mist', 'pre_rain_sky']);
  const ambientIsDarkOrNight = hasAnyTag(lightingTags, ['dark', 'night_ambient']);
  const ambientIsDaySun = hasAnyTag(lightingTags, ['day', 'sunlight', 'clean_sky', 'summer_sky']);

  if (ambientIsWetOrCloudy && directionTags.has('sunlight')) return false;
  if (ambientIsDarkOrNight && directionTags.has('hard_direct_sun')) return false;
  if (ambientIsDarkOrNight && directionTags.has('high_key_subject') && !ambientIsStudio) return false;
  if (ambientIsDarkOrNight && directionTags.has('window_projection')) return false;
  if (ambientIsDaySun && ambientIsOutdoor && directionTags.has('night_subject')) return false;

  if (ambientIsStudio && (
    directionTags.has('natural_light') ||
    directionTags.has('sunlight') ||
    directionTags.has('window_light') ||
    directionTags.has('outdoor_only') ||
    directionTags.has('wet_surface') ||
    directionTags.has('dappled_subject_light')
  )) {
    return false;
  }

  if (ambientIsOutdoor && directionTags.has('window_light')) return false;
  if (ambientIsIndoor && !ambientIsStudio && directionTags.has('outdoor_only')) return false;
  if (lightingTags.has('window_light') && directionTags.has('sunlight')) return false;
  if (lightingTags.has('window_light') && directionTags.has('neon_subject')) return false;
  if (lightingTags.has('neon') && directionTags.has('window_light')) return false;
  if (lightingTags.has('stage_light') && !directionTags.has('artificial_light') && !directionTags.has('dark') && !directionTags.has('overhead') && !directionTags.has('backlight')) return false;

  return true;
}

function lightDirectionSupportsScene(lightDirection, framing, location, lighting) {
  const directionTags = new Set(lightDirection.meta.tags);
  const locationTags = new Set(location?.meta?.tags || []);
  const lightingTags = new Set(lighting?.meta?.tags || []);
  const locationEnvironment = location ? getLocationEnvironmentFlags(location) : { indoor: false, outdoor: false };
  const directionEnvironment = getLightDirectionEnvironmentFlags(lightDirection);

  if (!lightDirectionSupportsAmbientLight(lightDirection, lighting)) return false;
  if (!location) return true;

  if (directionTags.has('portrait_light') && !visibilityAtLeast(framing.meta.visibility, 'medium')) return false;
  if (directionTags.has('outdoor_only') && locationEnvironment.indoor && !locationEnvironment.outdoor) return false;
  if (locationEnvironment.indoor && !locationEnvironment.outdoor && !directionEnvironment.indoor) return false;
  if (locationEnvironment.outdoor && !locationEnvironment.indoor && !directionEnvironment.outdoor) return false;
  // Keep authored indoor/outdoor scope checks above; exempt only the six
  // source-pinned subject keys from legacy daylight/artificial-light coupling.
  if (isReviewedIndependentSubjectKey(lightDirection)) return true;
  const enclosedStudio = !isNoneLikeItem(location) && locationTags.has('studio')
    && locationEnvironment.indoor && !locationEnvironment.outdoor;
  const underground = locationTags.has('subterranean') || locationTags.has('underground');
  if ((enclosedStudio || underground) && hasAnyTag(directionTags, ['natural_light', 'window_light', 'sunlight'])) return false;
  if (enclosedStudio && hasAnyTag(directionTags, ['outdoor_only', 'wet_surface', 'dappled_subject_light'])) return false;
  if (directionTags.has('window_light') && !(locationTags.has('indoor') || locationTags.has('residential') || locationTags.has('hospitality') || locationTags.has('heritage'))) return false;
  if (directionTags.has('portrait_light') && lightingTags.has('natural_light') && !lightingTags.has('window_light') && !lightingTags.has('soft_light')) return false;
  if ((locationTags.has('outdoor') || locationTags.has('natural')) && directionTags.has('window_light')) return false;
  if (lightingTags.has('sunlight') && directionTags.has('artificial_light')) return false;
  if (lightingTags.has('dark') && directionTags.has('window_light')) return false;
  if (locationTags.has('subterranean') && directionTags.has('window_light')) return false;
  if (lightingTags.has('indoor') && directionTags.has('sunlight')) return false;
  if (lightingTags.has('window_light') && directionTags.has('sunlight')) return false;
  if ((lightingTags.has('dark') || lightingTags.has('dusk') || lightingTags.has('neon')) && directionTags.has('sunlight')) return false;
  if ((lightingTags.has('mist') || lightingTags.has('cloudy') || lightingTags.has('rain')) && directionTags.has('sunlight')) return false;
  if (lightingTags.has('rain') && directionTags.has('sunlight') && !directionTags.has('reflective')) return false;
  if (lightingTags.has('neon') && directionTags.has('window_light')) return false;
  if (lightingTags.has('stage_light') && !directionTags.has('artificial_light') && !directionTags.has('dark') && !directionTags.has('overhead')) return false;

  return true;
}

function getWaterPoseSceneType(location) {
  if (!location || isNoneLikeItem(location)) return '';

  const tags = new Set(location.meta?.tags || []);
  const haystack = toHaystack(location.zh || '', location.en || '', location.desc || '');
  const hasWaterfrontContext = tags.has('waterfront') || hasAny(haystack, [
    'poolside',
    'swimming pool',
    'beach',
    'shoreline',
    'waterline',
    'seawater',
    'cove',
    '泳池',
    '海灘',
    '海岸線',
    '海灣',
    '淺灘',
    '水線',
  ]);
  if (!hasWaterfrontContext) return '';

  if (hasAny(haystack, ['poolside', 'swimming pool', 'resort pool', 'pool edge', '泳池'])) return 'pool';
  if (hasAny(haystack, ['rocky', 'cove', 'rock ledge', 'rock wall', 'cliff', 'coastal rock', '岩岸', '岩洞', '海灣', '淺灘'])) return 'cove';
  if (hasAny(haystack, ['beach', 'sandy', 'wet sand', 'wave line', 'receding wave', '海灘', '沙灘', '浪線'])) return 'beach';
  return '';
}

function isWaterPoseLocation(location) {
  return Boolean(getWaterPoseSceneType(location));
}

function poseComposerAnchorAllowedByScene(option, location, lockedLocationId = '', sceneAttribute = null) {
  if (option?.meta?.requiresWaterScene) {
    if (!lockedLocationId) return false;
    if (!isWaterPoseLocation(location)) return false;
  }

  const requiredSceneType = option?.meta?.requiresSceneType;
  if (!requiredSceneType) return true;

  const locationTags = new Set(location?.meta?.tags || []);
  const indoor = sceneAttribute?.id === 'indoor'
    || locationTags.has('indoor')
    || locationTags.has('studio')
    || locationTags.has('set')
    || locationTags.has('controlled')
    || locationTags.has('residential')
    || locationTags.has('hospitality');
  const outdoor = sceneAttribute?.id === 'outdoor'
    || locationTags.has('outdoor')
    || locationTags.has('natural')
    || locationTags.has('waterfront')
    || locationTags.has('green_space');

  if (requiredSceneType === 'indoor') return indoor;
  if (requiredSceneType === 'outdoor') return outdoor;
  return true;
}

function getScenePoseAnchorOptions(location, lockedLocationId = '', sceneAttribute = null) {
  return POSE_COMPOSER_ANCHOR_OPTIONS.filter((option) => poseComposerAnchorAllowedByScene(
    option,
    location,
    lockedLocationId,
    sceneAttribute,
  ));
}

export function getSceneDependentOptions(customLibrary = [], rawLocks = {}) {
  const runtime = getEngineRuntime(customLibrary);
  const locks = normalizeLocks(rawLocks);
  const fixedSet = getFixedCompositionSetOption(locks.fixedCompositionSetId);
  const fixedActive = locks.subjectCount !== '2' && isFixedCompositionSetActive(fixedSet);
  const transitManualLighting = fixedActive
    && (isStationFixedSet(fixedSet) || isCarriageFixedSet(fixedSet));
  const supineSurfaceOnly = isSupinePoseSelection(locks);
  const fallbackFraming = runtime.flatCatalog.framing.find((item) => item.en.includes('medium shot')) || runtime.flatCatalog.framing[0];
  const sceneAttribute = fixedActive ? null : getSceneAttributeOption(locks.sceneAttributeId);
  const locationOptions = supineSurfaceOnly
    ? []
    : runtime.flatCatalog.locations.filter((item) => locationMatchesSceneAttribute(item, sceneAttribute));
  const location = findById(locationOptions, locks.locationId);
  const lightingLocation = fixedActive ? fixedSet : location;
  const selectedLighting = findById(runtime.flatCatalog.lighting, locks.lightingId);
  const framing = fixedActive && !fixedSetAllowsFramingVariation(fixedSet)
    ? runtime.flatCatalog.framing.find(item => item.zh === '全無') || fallbackFraming
    : findById(runtime.flatCatalog.framing, locks.framingId) || fallbackFraming;

  const lightingOptions = runtime.flatCatalog.lighting.filter((item) => {
    if (transitManualLighting) return true;
    if (item.zh === '全無') return true;
    if (!lightingMatchesSceneAttribute(item, sceneAttribute)) return false;
    return lightingLocation ? locationSupportsLighting(lightingLocation, item) : true;
  });

  const lightingForDirection = selectedLighting && lightingOptions.some((item) => item.id === selectedLighting.id) ? selectedLighting : null;

  const lightDirectionOptions = runtime.flatCatalog.lightDirection.filter((item) => {
    if (transitManualLighting) return true;
    if (item.zh === '全無') return true;
    if (!lightDirectionMatchesSceneAttribute(item, sceneAttribute)) return false;
    return lightDirectionSupportsScene(item, framing, lightingLocation, lightingForDirection);
  });

  const poseAnchorOptions = supineSurfaceOnly
    ? POSE_COMPOSER_ANCHOR_OPTIONS.filter((option) => poseComposerOptionVisibleForOrientation(option, 'lying-supine'))
    : getScenePoseAnchorOptions(location, locks.locationId, sceneAttribute);

  return { locationOptions, lightingOptions, lightDirectionOptions, poseAnchorOptions };
}

function styleFitsLocation(style, location) {
  if (!location || isNoneLikeItem(location)) return true;
  const styleTags = new Set(style.meta.tags);
  const locationTags = new Set(location.meta.tags);

  if (styleTags.has('studio_bias') && !locationTags.has('studio') && !locationTags.has('set') && !locationTags.has('controlled')) return false;
  if (styleTags.has('set_bias') && !locationTags.has('studio') && !locationTags.has('set') && !locationTags.has('controlled')) return false;
  if ((styleTags.has('studio_bias') || styleTags.has('set_bias')) && (locationTags.has('outdoor') || locationTags.has('natural') || locationTags.has('ruin') || locationTags.has('urban'))) return false;
  if ((styleTags.has('minimal') || styleTags.has('clean_grade')) && locationTags.has('heritage')) return false;
  if (styleTags.has('indoor_bias') && !locationTags.has('indoor') && !locationTags.has('studio') && !locationTags.has('set') && !locationTags.has('controlled')) return false;
  if (styleTags.has('urban_bias') && !locationTags.has('urban') && !locationTags.has('night') && !locationTags.has('underground')) return false;
  if (styleTags.has('natural_bias') && !locationTags.has('outdoor') && !locationTags.has('natural') && !locationTags.has('window_light')) return false;
  if (styleTags.has('night_bias') && !locationTags.has('night') && !locationTags.has('underground') && !locationTags.has('club')) return false;
  if (styleTags.has('heritage_bias') && !locationTags.has('heritage') && !locationTags.has('natural')) return false;
  if (styleTags.has('outdoor_bias') && !locationTags.has('outdoor') && !locationTags.has('urban') && !locationTags.has('natural')) return false;
  if (styleTags.has('neon') && locationTags.has('natural') && !locationTags.has('night')) return false;

  return true;
}

function wardrobeFitsLocation(item, location) {
  if (isRetiredOuterwear(item)) return false;
  if (!location || isNoneLikeItem(location)) return true;
  const family = item.meta.family;
  const locationTags = new Set(location.meta.tags);

  if (family === 'swimwear') return locationTags.has('outdoor') || locationTags.has('beach');
  if (family === 'lingerie') return !locationTags.has('natural') && !locationTags.has('urban');
  if (['baroque', 'victorian', 'lolita'].includes(family)) return locationTags.has('heritage') || locationTags.has('studio') || locationTags.has('set');
  if (['cyberpunk', 'techwear', 'industrial'].includes(family)) return locationTags.has('urban') || locationTags.has('underground') || locationTags.has('scifi');
  if (family === 'bohemian') return locationTags.has('outdoor') || locationTags.has('natural');

  return true;
}

function framingSupportsAngle(framing, angle) {
  if (isHeadDominantFraming(framing)) return headDominantAngleAllowed(angle);
  const angleTags = new Set(angle.meta.tags);
  const framingTags = new Set(framing.meta.tags || []);

  if (angleTags.has('aerial') && VISIBILITY_ORDER[framing.meta.visibility] >= VISIBILITY_ORDER.medium) return false;
  if ((framingTags.has('partial_face') || framingTags.has('full_face_tight') || framingTags.has('full_face_offset')) && (angleTags.has('low_angle') || angleTags.has('low_camera_height') || angleTags.has('high_angle') || angleTags.has('aerial'))) return false;

  return true;
}

function framingSupportsOrbit(framing, orbit) {
  const framingTags = new Set(framing.meta.tags || []);
  const orbitTags = new Set(orbit.meta.tags || []);

  if (framingTags.has('partial_face')) {
    if (orbitTags.has('back_view') || orbitTags.has('rear_three_quarter') || orbitTags.has('front_view')) return false;
  }

  if (framingTags.has('full_face_tight') && (orbitTags.has('back_view') || orbitTags.has('rear_three_quarter'))) return false;
  if (framingTags.has('full_face_offset') && (orbitTags.has('back_view') || orbitTags.has('rear_three_quarter'))) return false;

  return true;
}

function poseHeadSupportsOrbit(head, orbit) {
  if (!head || isNoneLikeItem(head) || !orbit || isNoneLikeItem(orbit)) return true;
  const headTags = new Set(head.meta?.tags || []);
  const orbitTags = new Set(orbit.meta?.tags || []);
  return !(orbitTags.has('back_view') && headTags.has('requires_face_visibility'));
}

function expressionSupportsComposition(item, context) {
  const expressionTags = item.meta?.tags || [];
  if (!visibilityAtLeast(context.framing.meta.visibility, item.meta?.minVisibility || 'medium')) return false;
  if (expressionTags.includes('requires_aerial') && !context.angle.meta.tags.includes('aerial')) return false;
  return true;
}

function angleSupportsExpression(angle, expression) {
  if (!expression) return true;
  const expressionTags = expression.meta?.tags || [];
  if (expressionTags.includes('requires_aerial') && !angle.meta.tags.includes('aerial')) return false;
  return true;
}

function orbitSupportsExpression() {
  return true;
}

function specialActionSupportsOrbit(orbit, action) {
  if (!action || isNoneLikeItem(action)) return true;
  const orbitTags = new Set(orbit.meta?.tags || []);
  const actionTags = new Set(action.meta?.tags || []);

  if (actionTags.has('social_shooting_action')) return true;

  if (actionTags.has('face_action')) {
    if (orbitTags.has('back_view') || orbitTags.has('rear_three_quarter')) return false;
  }

  if (actionTags.has('full_body_action') || actionTags.has('leg_focus_action')) {
    if (orbitTags.has('back_view')) return false;
  }

  return true;
}

function getActiveActionPoseCard(context) {
  if (!context?.locks?.actionPoseCardId) return null;
  if (![1, 2].includes(context.subject?.count) || isDedicatedSpecialSubject(context.subject)) return null;

  const card = getActionPoseCardById(context.locks.actionPoseCardId);
  return card?.mode === 'single' ? card : null;
}

function buildActionPoseItem(context) {
  const card = getActiveActionPoseCard(context);
  if (!card) return null;

  return {
    id: `character:動作姿勢-action-pose:${card.id}`,
    zh: card.title,
    en: card.actionPrompt,
    meta: {
      ...(card.meta || {}),
      tags: withTags(card.meta?.tags || ['action_pose', 'full_body_action']),
      actionPoseCardId: card.id,
      expressionPrompt: card.expressionPrompt,
      negativePoseGuard: card.negativePoseGuard,
      framingHint: card.framingHint,
      minVisibility: card.meta?.minVisibility || 'full',
    },
  };
}

function getPoseComposerActionConstraint(locks = {}) {
  const options = [
    getPoseComposerOption(POSE_COMPOSER_ARRANGEMENT_OPTIONS, locks.poseArrangementId),
    getPoseComposerOption(POSE_COMPOSER_HAND_OPTIONS, locks.poseHandId),
    getPoseComposerOption(POSE_COMPOSER_PROP_OPTIONS, locks.posePropId),
    getPoseComposerOption(POSE_COMPOSER_ANCHOR_OPTIONS, locks.poseAnchorId),
  ].filter((option) => option && isActivePoseComposerOption(option) && !isRandomOption(option));
  const tags = withTags(options.flatMap((option) => option.meta?.tags || []));
  const actionTags = tags.filter((tag) => (
    tag === 'prop_action'
    || tag === 'face_action'
    || tag === 'leg_focus_action'
    || tag === 'large_prop_action'
    || tag === 'wardrobe_action'
    || tag === 'hand_action'
    || tag === 'full_body_action'
    || tag === 'social_shooting_action'
  ));

  if (actionTags.length === 0) return null;

  return {
    zh: options.map((option) => option.zh).join(' + '),
    en: options.map((option) => option.en).join(', '),
    meta: { tags: actionTags },
  };
}

function mergeActionConstraints(...actions) {
  const activeActions = actions.filter((action) => action && !isNoneLikeItem(action));
  if (activeActions.length === 0) return null;

  return {
    zh: activeActions.map((action) => action.zh).join(' + '),
    en: activeActions.map((action) => action.en).join(', '),
    meta: { tags: withTags(activeActions.flatMap((action) => action.meta?.tags || [])) },
  };
}

function isSocialShootingAction(action) {
  return Boolean(action?.meta?.tags?.includes('social_shooting_action'));
}

function detailAllowed(item, framing) {
  return visibilityAtLeast(framing.meta.visibility, item.meta.minVisibility);
}

function getSubjectOption(id) {
  return SUBJECT_COUNT_OPTIONS.find((option) => option.id === id) || SUBJECT_COUNT_OPTIONS[0];
}

function getSpecialSubjectOption(id) {
  const option = SPECIAL_SUBJECT_OPTIONS.find((entry) => entry.id === id);
  return option && !isNoneLikeItem(option) ? option : null;
}

function getCharacterProfileOption(id) {
  const option = CHARACTER_PROFILE_OPTIONS.find((entry) => entry.id === id);
  return option && !isNoneLikeItem(option) ? option : null;
}

function getRuntimeCharacterCards() {
  return getCharacterCardOptions(getLockControls());
}

function normalizeCharacterCardWardrobeMode(value) {
  return value === 'selected-layers' ? 'selected-layers' : 'full-default';
}

function getCharacterCardWardrobeMode(locks = {}) {
  return normalizeCharacterCardWardrobeMode(locks?.characterCardWardrobeMode);
}

function shouldImportCharacterCardWardrobeLayers(locks = {}) {
  return getCharacterCardWardrobeMode(locks) !== 'full-default';
}

function getCharacterCardVariantFromLocks(locks) {
  const runtimeCards = getRuntimeCharacterCards();
  const card = runtimeCards.find((entry) => entry.id === locks.characterProfileId);
  const fullDefaultLayers = card ? Object.keys(card.defaultWardrobeLayers) : [];
  const wardrobeMode = getCharacterCardWardrobeMode(locks);
  return normalizeCharacterCardVariant({
    characterProfileId: locks.characterProfileId,
    hairVariantId: locks.characterCardHairVariantId,
    eyewearMode: locks.characterCardEyewearMode,
    includedWardrobeLayers: wardrobeMode === 'full-default' ? fullDefaultLayers : locks.characterCardWardrobeLayerIds,
    promptOverrideText: String(locks.characterCardPromptOverride || '').trim(),
    outputMode: wardrobeMode === 'full-default' || (Array.isArray(locks.characterCardWardrobeLayerIds) && locks.characterCardWardrobeLayerIds.length > 0)
      ? 'included-wardrobe'
      : 'pure-character',
  }, runtimeCards);
}

function buildCharacterCardHairVariantText(subject, locks) {
  if (!isCharacterProfileSubject(subject)) return '';
  const card = getRuntimeCharacterCards().find((entry) => entry.id === subject.id);
  const variant = getCharacterCardVariantFromLocks({ ...(locks || {}), characterProfileId: subject.id });
  const hairVariant = getCompatibleHairVariants(card).find((entry) => entry.id === variant.hairVariantId);
  const promptOverride = String(variant.promptOverrideText || '').trim();
  const hairText = !hairVariant || hairVariant.id === 'default' ? '' : hairVariant.prompt;
  return [hairText, promptOverride].filter(Boolean).join(', ');
}

function getCharacterCardImportedLayers(subject, locks) {
  if (!isCharacterProfileSubject(subject)) return [];
  if (!shouldImportCharacterCardWardrobeLayers(locks)) return [];
  const card = getRuntimeCharacterCards().find((entry) => entry.id === subject.id);
  if (!card) return [];
  const variant = getCharacterCardVariantFromLocks(locks || {});
  const layerMap = getEffectiveCharacterCardWardrobeLayers(card, variant);
  const included = new Set(variant.includedWardrobeLayers || []);
  return CHARACTER_CARD_LAYER_KEYS
    .filter((key) => included.has(key) && layerMap[key])
    .map((key) => {
      const layer = layerMap[key];
      return {
        id: `character-card-layer:${subject.id}:${key}`,
        zh: `來自角色卡｜${layer.label}`,
        en: characterLayerForView(subject, key, layer.prompt),
        desc: layer.prompt,
        meta: { characterCardLayer: key },
      };
    });
}

function buildCharacterCardSubjectPrompt(subject, locks = {}, context = null, wardrobe = null) {
  if (!isCharacterProfileSubject(subject)) return subject?.en || '';
  const hairVariantText = buildCharacterCardHairVariantText(subject, locks);
  const groups = buildCharacterCardProfileGroups(subject, locks, wardrobe);
  const identityAnchors = groups.distinctiveFeatures
    ? `permanent identity anchors: ${groups.distinctiveFeatures}`
    : '';
  const projectedOutfit = filterCompleteLookPromptForFraming(groups.outfit, context);
  const projectedAccessories = filterCompleteLookPromptForFraming(groups.accessories, context);
  const structuredIdentity = [
    groups.facialGeometry,
    groups.eyeSignature,
    groups.noseSignature,
    groups.mouthSignature,
    groups.skinSignature,
    groups.makeup,
    groups.body,
  ].filter(Boolean).join(', ');
  const identityLead = cleanCharacterProfileGroupText(groups.identityAndBody)
    .match(/^a\s+20-year-old\s+adult\s+[^,]*?\bwoman\b/i)?.[0] || '';
  const projectedIdentity = structuredIdentity
    ? [identityLead, structuredIdentity].filter(Boolean).join(' with ')
    : groups.identityAndBody;
  if (!shouldImportCharacterCardWardrobeLayers(locks)) {
    if (isCompleteCompositionProjection(getCompositionVisibilityProjection(context))) {
      return [subject.en, identityAnchors, hairVariantText].filter(Boolean).join(', ');
    }
    return [
      projectedIdentity,
      identityAnchors,
      groups.hair,
      hairVariantText,
      projectedOutfit ? `signature outfit locked as a ${projectedOutfit}` : '',
      projectedAccessories,
      groups.photographicDirection,
    ].filter(Boolean).join(', ');
  }

  const hairText = [groups.hair, hairVariantText].filter(Boolean).join(', ');
  const outfitText = projectedOutfit ? `selected character-card outfit layer: ${projectedOutfit}` : '';
  return [
    projectedIdentity,
    identityAnchors,
    hairText,
    outfitText,
    projectedAccessories,
    groups.photographicDirection,
  ].filter(Boolean).join(', ');
}

const CHARACTER_CARD_WARDROBE_CONFLICT_TOKENS = {
  top: [
    'wardrobe:上身-tops:',
    'wardrobe:上身版型-top-fit:',
    'wardrobe:上身穿法-top-styling:',
    'wardrobe:上身圖案-top-surface-design:',
  ],
  bottom: [
    'wardrobe:褲裝-pants:',
    'wardrobe:裙裝-skirts:',
    'wardrobe:下身版型-bottom-fit:',
    'wardrobe:下身腰線-bottom-rise:',
    'wardrobe:下身圖案-bottom-surface-design:',
  ],
  dress: [
    'wardrobe:連身-dresses:',
    'wardrobe:上身-tops:',
    'wardrobe:上身版型-top-fit:',
    'wardrobe:上身穿法-top-styling:',
    'wardrobe:上身圖案-top-surface-design:',
    'wardrobe:褲裝-pants:',
    'wardrobe:裙裝-skirts:',
    'wardrobe:下身版型-bottom-fit:',
    'wardrobe:下身腰線-bottom-rise:',
    'wardrobe:下身圖案-bottom-surface-design:',
  ],
  outerwear: [
    'wardrobe:外套-outerwear:',
    'wardrobe:外套版型-outerwear-fit:',
    'wardrobe:外套圖案-outerwear-surface-design:',
    'wardrobe:外套開合-outerwear-opening:',
    'wardrobe:外套穿法-outerwear-styling:',
  ],
  shoes: ['wardrobe:鞋款-shoes:'],
  headAccessory: ['wardrobe:頭部配件-head-accessories:'],
  eyewear: [
    'wardrobe:眼鏡-eyewear:',
    'wardrobe:眼鏡配色-eyewear-color:',
    'wardrobe:眼鏡配戴方式-eyewear-placement:',
  ],
  earrings: ['wardrobe:耳環-earrings:'],
  neckAccessory: ['wardrobe:頸部-neck-accessories:'],
  wristAccessory: ['wardrobe:手部配件-wrist-accessories:'],
  ring: ['wardrobe:戒指-rings:'],
  waistAccessory: ['wardrobe:腰部配件-waist-accessories:'],
};

function filterPage1WardrobeForCharacterCardLayers(page1Wardrobe, cardLayers) {
  if (!Array.isArray(page1Wardrobe) || !Array.isArray(cardLayers) || cardLayers.length === 0) return page1Wardrobe;
  const conflictTokens = new Set(
    cardLayers.flatMap((layer) => CHARACTER_CARD_WARDROBE_CONFLICT_TOKENS[layer.meta?.characterCardLayer] || [])
  );
  if (conflictTokens.size === 0) return page1Wardrobe;
  return page1Wardrobe.filter((item) => ![...conflictTokens].some((token) => item.id?.includes(token)));
}

const CHARACTER_CARD_PAGE1_FILLER_LOCKS = [
  { layer: 'headAccessory', key: 'headAccessoryId' },
  { layer: 'eyewear', key: 'eyewearId' },
  { layer: 'earrings', key: 'earringsId' },
  { layer: 'neckAccessory', key: 'neckAccessoryId' },
  { layer: 'waistAccessory', key: 'waistAccessoryId' },
];

function appendLockedPage1FillersForCharacterCardLayers(page1Wardrobe, cardLayers, locks, lockControls) {
  if (!Array.isArray(page1Wardrobe) || !Array.isArray(cardLayers) || cardLayers.length === 0) return page1Wardrobe;
  const importedLayers = new Set(cardLayers.map((layer) => layer.meta?.characterCardLayer).filter(Boolean));
  const existingIds = new Set(page1Wardrobe.map((item) => item.id).filter(Boolean));
  const fillers = CHARACTER_CARD_PAGE1_FILLER_LOCKS
    .filter(({ layer }) => !importedLayers.has(layer))
    .map(({ key }) => getControlOptionById(lockControls, key, locks?.[key]))
    .filter((item) => item && !isNoneLikeItem(item) && !existingIds.has(item.id));

  return fillers.length > 0 ? [...page1Wardrobe, ...fillers] : page1Wardrobe;
}

function getCharacterCardSelectionFields(subject, locks = {}) {
  const mode = getCharacterCardWardrobeMode(locks);
  if (!isCharacterProfileSubject(subject)) {
    return {
      characterCardHairVariantId: 'default',
      characterCardEyewearMode: 'default',
      characterCardWardrobeMode: 'full-default',
      characterCardWardrobeLayerIds: [],
      characterCardPromptOverride: '',
    };
  }

  const variant = getCharacterCardVariantFromLocks({ ...locks, characterProfileId: subject.id });
  return {
    characterCardHairVariantId: variant.hairVariantId,
    characterCardEyewearMode: variant.eyewearMode,
    characterCardWardrobeMode: mode,
    characterCardWardrobeLayerIds: mode === 'selected-layers' ? variant.includedWardrobeLayers : [],
    characterCardPromptOverride: String(variant.promptOverrideText || '').trim(),
  };
}

function isSpecialSubject(subject) {
  return Boolean(subject?.specialSubject);
}

function isSkeletonSubject(subject) {
  return subject?.specialSubject === 'skeleton';
}

function isAndroidSubject(subject) {
  return subject?.specialSubject === 'android';
}

function isCharacterProfileSubject(subject) {
  return subject?.specialSubject === 'character-profile';
}

function isDedicatedSpecialSubject(subject) {
  return isSpecialSubject(subject) && !isCharacterProfileSubject(subject);
}

function buildSpecialSubjectIntegrationPrompt(subject) {
  if (!isSpecialSubject(subject)) return '';
  if (isCharacterProfileSubject(subject)) return '';
  const text = 'an unknown anomalous figure appearing naturally inside a real contemporary environment, photographed as if genuinely present in the same physical space, grounded by realistic scale, contact shadows, ambient light, and ordinary surroundings';
  return isSkeletonSubject(subject) ? sanitizeSkeletonPromptText(text) : text;
}

function buildMidjourneySpecialSubjectPrompt(subject, context) {
  const promptByBucket = subject?.mjPromptByBucket;
  if (!promptByBucket) return subject?.en || '';

  const bucket = context?.compositionVisibility?.bucket || COMPOSITION_VISIBILITY_BUCKETS.UNCONSTRAINED;
  return promptByBucket[bucket]
    || promptByBucket[COMPOSITION_VISIBILITY_BUCKETS.UNCONSTRAINED]
    || subject.en
    || '';
}

function getAspectRatioOption(id, random = Math.random, exclusions = EMPTY_PREVIEW_REROLL_EXCLUSIONS) {
  const option = ASPECT_RATIO_OPTIONS.find((entry) => entry.id === id);
  if (option?.random) {
    return sample(exclusions.filterCandidates(ASPECT_RATIO_POOL, ['aspectRatio']), random);
  }
  return option || DEFAULT_ASPECT_RATIO;
}

function getDuoExpressionOption(id) {
  return DUO_EXPRESSION_OPTIONS.find((option) => option.id === id) || null;
}

function getPoseComposerOption(options, id) {
  return id ? options.find((option) => option.id === id) || null : null;
}

function isActivePoseComposerOption(option) {
  return Boolean(option && !isNoneLikeItem(option));
}

function resolvePoseComposerOption(options, id, predicate = () => true, exclusions = EMPTY_PREVIEW_REROLL_EXCLUSIONS, exclusionKeys = [], random = Math.random) {
  const option = getPoseComposerOption(options, id);
  if (!isActivePoseComposerOption(option)) return null;

  const candidates = options.filter((item) => (
    isActivePoseComposerOption(item)
    && !isRandomOption(item)
    && !isModelNaturalPoseComposerOption(item)
    && item.meta?.randomEligible !== false
    && predicate(item)
  ));
  if (isRandomOption(option)) return sample(exclusions.filterCandidates(candidates, exclusionKeys), random);
  return predicate(option) ? option : null;
}

const POSE_ANCHOR_RANDOM_NONE_RATE = 1 / 3;

function sampleWeightedPoseAnchor(candidates, normalizedRoll) {
  if (candidates.length === 0) return null;
  const weightedCandidates = candidates.map((candidate) => ({
    candidate,
    weight: Number.isFinite(candidate.meta?.randomWeight) && candidate.meta.randomWeight > 0
      ? candidate.meta.randomWeight
      : 1,
  }));
  const totalWeight = weightedCandidates.reduce((total, entry) => total + entry.weight, 0);
  let targetWeight = normalizedRoll * totalWeight;

  for (const entry of weightedCandidates) {
    if (targetWeight < entry.weight) return entry.candidate;
    targetWeight -= entry.weight;
  }
  return weightedCandidates.at(-1)?.candidate || null;
}

function resolvePoseComposerAnchorOption(id, predicate, exclusions, random = Math.random) {
  const option = getPoseComposerOption(POSE_COMPOSER_ANCHOR_OPTIONS, id);
  if (!isActivePoseComposerOption(option)) return null;
  if (!isRandomOption(option)) return predicate(option) ? option : null;

  const candidates = POSE_COMPOSER_ANCHOR_OPTIONS.filter((item) => (
    isActivePoseComposerOption(item)
    && !isRandomOption(item)
    && !isModelNaturalPoseComposerOption(item)
    && item.meta?.randomEligible !== false
    && predicate(item)
  ));
  const filteredCandidates = exclusions.filterCandidates(candidates, ['poseAnchorId']);
  const roll = random();
  if (filteredCandidates.length === 0) return null;
  if (roll < POSE_ANCHOR_RANDOM_NONE_RATE) return null;
  const concreteRoll = (roll - POSE_ANCHOR_RANDOM_NONE_RATE) / (1 - POSE_ANCHOR_RANDOM_NONE_RATE);
  return sampleWeightedPoseAnchor(filteredCandidates, concreteRoll);
}

function poseComposerOptionMatchesBase(option, baseId) {
  if (!option) return false;
  if (option.base) return option.base === baseId;
  if (Array.isArray(option.bases)) return option.bases.includes(baseId);
  return false;
}

function getWaterPoseBody(location) {
  const sceneType = getWaterPoseSceneType(location);
  if (sceneType === 'pool') return 'clear pool water';
  if (sceneType === 'cove') return 'clear shallow cove water';
  if (sceneType === 'beach') return 'clear shallow seawater';
  return 'clear shallow water';
}

function getWaterPoseEdge(location) {
  const sceneType = getWaterPoseSceneType(location);
  if (sceneType === 'pool') return 'tiled pool edge';
  if (sceneType === 'cove') return 'wet rock ledge at the cove shoreline';
  if (sceneType === 'beach') return 'wet sand shoreline at the waterline';
  return 'scene-appropriate water edge';
}

function getWaterImmersedAnchorPhrase(base, location, orientation = null) {
  const waterBody = getWaterPoseBody(location);
  const immersionDetail = 'with the whole lower body submerged and only the upper body above the water surface';
  const lyingOrientation = orientation?.id === 'lying-prone'
    ? `in ${waterBody}, floating face down`
    : orientation?.id === 'lying-side'
      ? `in ${waterBody}, floating on one side`
      : `in ${waterBody}, floating on the back`;
  const phrases = {
    standing: `standing waist-deep in ${waterBody} ${immersionDetail}`,
    sitting: `sitting low in ${waterBody} ${immersionDetail}`,
    kneeling: `kneeling in ${waterBody} ${immersionDetail}`,
    squatting: `squatting low in ${waterBody} ${immersionDetail}`,
    lying: orientation?.id
      ? `${lyingOrientation} with the body supported by the water surface ${immersionDetail}`
      : `floating or half-floating on the ${waterBody} surface ${immersionDetail}`,
  };
  return phrases[base?.id] || `in ${waterBody} ${immersionDetail}`;
}

function getWaterEdgeSupportAnchorPhrase(base, location, orientation = null) {
  const waterEdge = getWaterPoseEdge(location);
  const immersionDetail = 'with the whole lower body submerged and only the upper body above the water surface';
  const lyingOrientation = orientation?.id === 'lying-prone'
    ? 'lying face down at'
    : orientation?.id === 'lying-side'
      ? 'lying on one side at'
      : 'lying on the back at';
  const phrases = {
    standing: `standing in shallow water beside the ${waterEdge} ${immersionDetail} and forearms or hands supported on that edge`,
    sitting: `sitting at the ${waterEdge} ${immersionDetail} and hands or forearms supported on that edge`,
    kneeling: `kneeling at the ${waterEdge} ${immersionDetail} and forearms or hands supported on that edge`,
    squatting: `squatting low at the ${waterEdge} ${immersionDetail} and one or both hands supported on that edge`,
    lying: orientation?.id
      ? `${lyingOrientation} the ${waterEdge}, with the body partly supported by that edge ${immersionDetail}`
      : `half-reclining at the ${waterEdge} ${immersionDetail} and forearms supported on that edge`,
  };
  return phrases[base?.id] || `supported at the ${waterEdge} ${immersionDetail}`;
}

function getPoseComposerAnchorPhrase(anchor, base, location, orientation = null) {
  if (!anchor || !base) return '';
  if (anchor.meta?.supineSurfaceLed && orientation?.id === 'lying-supine') {
    const supineSurfacePhrase = anchor.meta.supineSurfacePhraseByOrientation?.[orientation.id]
      || anchor.phraseByOrientation?.[orientation.id];
    if (supineSurfacePhrase) return supineSurfacePhrase;
  }
  if (anchor.id === 'water-immersed') return getWaterImmersedAnchorPhrase(base, location, orientation);
  if (anchor.id === 'water-edge-support') return getWaterEdgeSupportAnchorPhrase(base, location, orientation);
  if (anchor.phraseByOrientation?.[orientation?.id]) return anchor.phraseByOrientation[orientation.id];
  return anchor.phraseByBase?.[base.id] || anchor.en || '';
}

function getPoseComposerBasePhrase(base) {
  const phrases = {
    standing: 'standing pose',
    sitting: 'sitting pose',
    kneeling: 'kneeling pose',
    squatting: 'squatting pose',
    lying: 'lying pose',
  };
  return phrases[base?.id] || base?.en || '';
}

function getPoseComposerAnchorEffect(anchor, base) {
  if (!anchor || !base) return '';

  if (anchor.id === 'water-immersed' || anchor.id === 'water-edge-support') {
    return 'water-contact realism with the whole lower body submerged and only the upper body above the water surface, visible waterline across the body, natural ripples around the torso and limbs, wet skin and damp fabric edges, clothing remains complete and non-transparent';
  }

  if (anchor.id !== 'shared-bathtub') return '';

  const waterContactEffects = {
    sitting: 'water-contact realism on the lower body and garment edges where they meet the bath water, clothing remains complete and non-transparent, visible water sheen and droplets, darker damp fabric tones, heavier wet folds',
    squatting: 'the outfit and exposed skin are soaked by bath water, clothing remains complete and non-transparent, visible water sheen and droplets, darker damp fabric tones, heavier wet folds',
    lying: 'the outfit and exposed skin are soaked by bath water, clothing remains complete and non-transparent, visible water sheen and droplets, darker damp fabric tones, heavier wet folds',
  };

  return waterContactEffects[base.id] || '';
}

function isModelNaturalPoseComposerOption(option) {
  return Boolean(
    option?.id?.startsWith('model-natural-')
    || option?.meta?.tags?.includes('any')
  );
}

function normalizePoseComposerArrangementPhrase(arrangement) {
  return stripTerminalPromptPunctuation(arrangement?.en || '')
    .replace(/\barrangement\b/gi, 'pose')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizePoseComposerOrientationPhrase(orientation) {
  return stripTerminalPromptPunctuation(orientation?.en || '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizePoseComposerLyingVariationPhrase(arrangement) {
  const text = normalizePoseComposerArrangementPhrase(arrangement);
  return text.replace(/^lying\s+pose(?:\s+with|\s*,)?\s*/i, '').trim();
}

function normalizePoseComposerHeadPhrase(head) {
  const text = stripTerminalPromptPunctuation(head?.en || '');
  if (!text) return '';
  if (/^(?:head|chin)\b/i.test(text)) return `her ${text}`;
  return text;
}

function normalizePoseComposerHandPhrase(handPose) {
  const text = stripTerminalPromptPunctuation(handPose?.en || '');
  if (!text) return '';
  if (/^front-camera\b/i.test(text)) return `a ${text}`;
  return text;
}

function normalizeSupineBodyPhrase(arrangement) {
  const text = stripTerminalPromptPunctuation(arrangement?.en || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return '';
  if (/^her\s+/i.test(text)) return text;
  if (/^(?:body|torso|upper body|both knees|both legs|legs)\b/i.test(text)) return `her ${text}`;
  return text;
}

function getSupineSurfaceEnvironmentPhrase(anchor, orientation) {
  if (!anchor?.meta?.supineSurfaceLed || orientation?.id !== 'lying-supine') return '';
  const environment = anchor.meta.supineEnvironmentByOrientation?.[orientation.id];
  return stripTerminalPromptPunctuation(environment || '');
}

function buildSupinePoseComposerSentence({ arrangement, handPose, anchor, head, orientation }) {
  const surfacePhrase = anchor
    ? stripTerminalPromptPunctuation(
      getPoseComposerAnchorPhrase(anchor, { id: 'lying' }, null, orientation),
    )
    : '';

  const bodyPhrase = arrangement && !isModelNaturalPoseComposerOption(arrangement)
    ? normalizeSupineBodyPhrase(arrangement)
    : '';
  const handPhrase = handPose && !isModelNaturalPoseComposerOption(handPose)
    ? normalizePoseComposerHandPhrase(handPose)
    : '';
  const headPhrase = head && !isModelNaturalPoseComposerOption(head)
    ? normalizePoseComposerHeadPhrase(head)
    : '';
  const actionParts = [bodyPhrase ? `with ${bodyPhrase}` : '', handPhrase, headPhrase].filter(Boolean);
  const surfaceLedOpening = /^floating\b/i.test(surfacePhrase)
    ? `She is ${surfacePhrase}`
    : `She lies ${surfacePhrase}`;
  const poseSentence = surfacePhrase
    ? `${surfaceLedOpening}${actionParts.length > 0 ? `, ${actionParts.join(', ')}` : ''}.`
    : `She lies naturally${actionParts.length > 0 ? `, ${actionParts.join(', ')}` : ''}.`;
  const environmentPhrase = getSupineSurfaceEnvironmentPhrase(anchor, orientation);
  const anchorEffect = anchor?.id === 'water-edge-support'
    ? getPoseComposerAnchorEffect(anchor, { id: 'lying' })
    : '';

  return [poseSentence, environmentPhrase ? `${environmentPhrase}.` : '', anchorEffect ? `${anchorEffect}.` : '']
    .filter(Boolean)
    .join(' ');
}

function normalizePoseComposerPropPhrase(propAction) {
  return stripTerminalPromptPunctuation(propAction?.en || '');
}

/** "Her expression is delicate innocent expression, …" repeats the word, so a value that already
 * names an expression becomes "She has a delicate innocent expression, …" (Accessory v1, Nano). */
function nanoBananaExpressionSentence(value, lead) {
  if (!value) return '';
  if (legacyWardrobeModifierOrder || !/^[^,]*\bexpression\b\s*(?:,|$)/i.test(value)) return lead('Her expression is', value);
  return lead('She has', withIndefiniteArticle(value));
}

function withIndefiniteArticle(phrase) {
  const text = stripTerminalPromptPunctuation(phrase || '');
  if (!text || /^(?:a|an)\b/i.test(text)) return text;

  const consonantSoundException = /^(?:one(?:\b|-)|euro\b|ufo\b|uniform\b|unique\b|unit\b|university\b|use\b|user\b|usual\b)/i;
  const article = /^[aeiou]/i.test(text) && !consonantSoundException.test(text)
    ? 'an'
    : 'a';
  return `${article} ${text}`;
}

function buildPoseComposerResultPhrase({ base, orientation, arrangement, anchor, location }) {
  const orientationPhrase = orientation && !isModelNaturalPoseComposerOption(orientation)
    ? normalizePoseComposerOrientationPhrase(orientation)
    : '';
  const arrangementPhrase = arrangement && !isModelNaturalPoseComposerOption(arrangement)
    ? normalizePoseComposerArrangementPhrase(arrangement)
    : getPoseComposerBasePhrase(base);
  const isStructuredLyingPose = base?.id === 'lying' && orientationPhrase;
  const posePhrase = isStructuredLyingPose
    ? [orientationPhrase, arrangement && !isModelNaturalPoseComposerOption(arrangement)
      ? normalizePoseComposerLyingVariationPhrase(arrangement)
      : ''].filter(Boolean).join(' with ')
    : arrangementPhrase;
  const anchorPhrase = stripTerminalPromptPunctuation(getPoseComposerAnchorPhrase(anchor, base, location, orientation));

  if (!posePhrase) return anchorPhrase;
  if (!anchorPhrase) return posePhrase;

  const anchorTail = anchorPhrase
    .replace(/^(?:standing|sitting|kneeling|squatting|lying(?: down)?|reclining)\s+/i, '')
    .trim();
  if (anchorTail && anchorTail !== anchorPhrase) return `${posePhrase} ${anchorTail}`;
  if (/^(?:leaning|reclining|on|in|at|beside|by|against|near|with)\b/i.test(anchorPhrase)) {
    return `${posePhrase} ${anchorPhrase}`;
  }
  return `${posePhrase} with ${anchorPhrase}`;
}

function buildPoseComposerSentence({ base, orientation, arrangement, handPose, propAction, anchor, head, location }) {
  if (base?.id === 'lying' && orientation?.id === 'lying-supine') {
    return buildSupinePoseComposerSentence({ arrangement,
      handPose: isSelfiePoseHandOption(propAction) ? propAction : handPose,
      anchor, head, orientation });
  }

  const anchorEffect = getPoseComposerAnchorEffect(anchor, base);
  const naturalChoiceSelected = [arrangement, handPose, head].some(isModelNaturalPoseComposerOption);
  const headPhrase = head && !isModelNaturalPoseComposerOption(head)
    ? normalizePoseComposerHeadPhrase(head)
    : '';
  const handPhrase = handPose && !isModelNaturalPoseComposerOption(handPose)
    ? normalizePoseComposerHandPhrase(handPose)
    : '';
  const propPhrase = propAction
    ? normalizePoseComposerPropPhrase(propAction)
    : '';
  const poseResult = buildPoseComposerResultPhrase({ base, orientation, arrangement, anchor, location })
    || (naturalChoiceSelected ? 'natural posture' : '');
  const poseResultWithAnchorEffect = [poseResult, anchorEffect]
    .filter(Boolean)
    .join(', ');
  const posturePhrase = poseResultWithAnchorEffect
    ? (naturalChoiceSelected
      ? `a casual, relaxed, and natural ${poseResultWithAnchorEffect}`
      : withIndefiniteArticle(poseResultWithAnchorEffect))
    : '';
  const details = [headPhrase, propPhrase || handPhrase].filter(Boolean);

  if (!posturePhrase) {
    return details.length > 0 ? `She has ${details.join(', ')}.` : '';
  }

  if (details.length === 0) return `She presents ${posturePhrase}.`;
  return `She has ${details.join(', ')}, and presents ${posturePhrase}.`;
}

function buildPoseComposerItem(context) {
  if (context.subject.count !== 1) return null;

  const exclusions = context.previewRerollExclusions || EMPTY_PREVIEW_REROLL_EXCLUSIONS;
  const random = context.random || Math.random;
  const compatibilityContext = createPoseComposerCompatibilityContext({
    bucket: context.compositionVisibility?.bucket,
    angle: context.angle,
    orbit: context.orbit,
    wardrobeSignals: context.wardrobeSignals,
  });
  const requestedBase = getPoseComposerOption(POSE_COMPOSER_BASE_OPTIONS, context.locks?.poseBaseId);
  const requestedOrientation = getPoseComposerOption(POSE_COMPOSER_ORIENTATION_OPTIONS, context.locks?.poseOrientationId);
  const requestedArrangement = getPoseComposerOption(POSE_COMPOSER_ARRANGEMENT_OPTIONS, context.locks?.poseArrangementId);
  const requestedHand = getPoseComposerOption(POSE_COMPOSER_HAND_OPTIONS, context.locks?.poseHandId);
  const requestedProp = getPoseComposerOption(POSE_COMPOSER_PROP_OPTIONS, context.locks?.posePropId);
  const requestedAnchor = getPoseComposerOption(POSE_COMPOSER_ANCHOR_OPTIONS, context.locks?.poseAnchorId);
  // expression-pose-v2 P4: an active gaze supplies the head option; unused gaze
  // leaves older head locks in charge. An action that owns the head keeps it.
  const specifiedAction = getSpecifiedAction(context.locks);
  const gazeHeadOnly = gazeUsesHeadOnly(context.locks, specifiedAction);
  const gaze = context.rawLocks?.captureMode === 'observation' || specifiedAction?.ownsHead
    ? null : resolveGaze(context.locks?.gazeId, { orientationId: specifiedAction?.orientationId, orbit: context.orbit }, random);
  if (context.poseResolution) context.poseResolution.gaze = gaze;
  const headLockId = gaze ? gaze.headId || 'none' : gazeHeadOnly ? 'none' : context.locks?.poseHeadId;
  // Pose UI v2 part 2: 頭部 posture joins the gaze (or legacy head) in one head sentence.
  const posture = context.rawLocks?.captureMode === 'observation' || specifiedAction?.ownsHead
    ? null : resolveHeadPosture(context.locks?.headPostureId, gazeHeadOnly && !gaze?.headId ? null : gaze, random);
  if (context.poseResolution) context.poseResolution.posture = posture;
  // headPostureId appears only when a posture is in use, so older structured data keeps its shape.
  const headIds = head => ({ poseHeadId: head?.meta?.headPostureOnly || head?.meta?.authoredGaze ? 'none' : head?.id || 'none',
    ...(head?.meta?.headPostureId ? { headPostureId: head.meta.headPostureId } : {}),
    ...(head?.meta?.authoredGaze ? { gazeId: head.id } : {}),
    ...(head?.meta?.gazeHeadOnly ? { gazeHeadOnly: true } : {}) });

  const requestedHead = getPoseComposerOption(POSE_COMPOSER_HEAD_OPTIONS, headLockId);

  const resolveHead = (arrangementForHead = null, orientationForHead = null) => mergeHeadPosture(resolveHeadBase(arrangementForHead, orientationForHead), posture);
  const resolveHeadBase = (arrangementForHead = null, orientationForHead = null) => {
    const authored = gaze?.headId ? authoredGazeHead(gaze.id, gazeHeadOnly) : null;
    if (authored) return authored;
    // Compatibility constrains only the random pool. A concrete user lock is
    // intentional and must remain visible rather than being silently replaced.
    const predicate = isRandomOption(requestedHead)
      ? (option) => poseHeadSupportsOrbit(option, context.orbit)
        && poseComposerHeadSupportsRandomContext(option, {
          ...compatibilityContext,
          baseId: base?.id || null,
          orientationId: orientationForHead?.id || null,
          arrangement: arrangementForHead,
        })
      : () => true;
    return resolvePoseComposerOption(
      POSE_COMPOSER_HEAD_OPTIONS,
      headLockId,
      predicate,
      exclusions,
      ['poseHeadId'],
      random
    );
  };
  const base = resolvePoseComposerOption(
    POSE_COMPOSER_BASE_OPTIONS,
    context.locks?.poseBaseId,
    isRandomOption(requestedBase)
      ? (option) => poseComposerBaseSupportsRandomContext(option, compatibilityContext)
      : () => true,
    exclusions,
    ['poseBaseId'],
    random
  );

  if (specifiedAction) {
    const orientation = getPoseComposerOption(POSE_COMPOSER_ORIENTATION_OPTIONS, specifiedAction.orientationId);
    const head = resolveHead(null, orientation);
    const headText = isActivePoseComposerOption(head) ? `She has ${normalizePoseComposerHeadPhrase(head)}.` : '';
    const phoneStatus = phoneCaptureStatus(context.locks, specifiedAction);
    const requestedGesture = context.locks?.gestureId;
    const liftTop = requestedGesture === UNDERBUST_TEE_GESTURE_ID && context.underbustTop;
    const waistbandLift = requestedGesture === WAISTBAND_LIFT_GESTURE_ID && context.waistbandLift;
    const adjustedTop = requestedGesture === ADJUST_TOP_GESTURE_ID && context.adjustTop;
    const paused = phoneStatus.active || (requestedGesture === COVER_CHEST_GROIN_GESTURE_ID && !context.coverGestureActive)
      || (requestedGesture === UNDERBUST_TEE_GESTURE_ID && (!liftTop || liftTop.pauseReason))
      || (requestedGesture === WAISTBAND_LIFT_GESTURE_ID && !waistbandLift)
      || (requestedGesture === ADJUST_TOP_GESTURE_ID && !adjustedTop);
    const ownedRole = liftTop && !liftTop.useWardrobe ? 'topHem' : waistbandLift ? 'bottom' : adjustedTop ? 'upperGarment' : '';
    const wardrobeSignals = ownedRole ? { ...context.wardrobeSignals, [ownedRole]: 'present' } : context.wardrobeSignals;
    const resolvedGesture = resolveGesture(paused ? 'none' : requestedGesture, specifiedAction, { wardrobeSignals, orbit: context.orbit }, random);
    // An inherited top is resolved by C after the pose. Use that same draw for
    // the hand position, including when the chosen garment has no liftable hem.
    const wardrobeGesture = resolvedGesture?.meta?.wardrobeCheck || liftTop?.useWardrobe ? resolvedGesture : null;
    const gesture = wardrobeGesture ? null : applyBoundGarmentGesture(
      describeRevealGesture(resolvedGesture, context.revealedUnderlayer, context.liftedSkirt, context.raisedHem), context);
    if (context.poseResolution) context.poseResolution.gesture = gesture;
    const prop = resolveProp(phoneStatus.selected && !phoneStatus.active ? 'none' : context.locks?.propId, { wardrobeSignals: context.wardrobeSignals, orbit: context.orbit }, random);
    if (context.poseResolution) context.poseResolution.prop = prop;
    const poseText = (handGesture) => {
      const { en } = actionTextWithGesture(specifiedAction, handGesture, {}, prop);
      const placed = withLyingSurface(applyIndoorKneel(applyIndoorLean(applyIndoorSeat(en, context.indoorSeat), context.indoorLean), context.indoorKneel), lyingSurfaceFor(specifiedAction, context.location));
      return [placed, headText].filter(Boolean).join(' ');
    };
    const pose = {
      id: `character:姿勢組合器-pose-composer:${specifiedAction.id}:${head?.id || 'none'}`,
      zh: [specifiedAction.zh, head?.zh].filter(Boolean).join(' + '),
      en: poseText(gesture),
      desc: specifiedAction.descriptionZh,
      meta: {
        tags: ['pose_composer'], minVisibility: 'full',
        specifiedActionId: specifiedAction.id,
        supineGroundOnly: specifiedAction.meta?.supineGroundOnly === true,
        poseBaseId: specifiedAction.baseId, poseOrientationId: specifiedAction.orientationId,
        poseArrangementId: 'none', poseHandId: 'none', posePropId: 'none',
        ...headIds(head), poseAnchorId: 'none',
        gestureId: gesture?.id || 'none',
        ...(gesture && context.revealedUnderlayer ? { revealedUnderlayer: context.revealedUnderlayer } : {}),
        ...(gesture && context.liftedSkirt ? { liftedSkirt: context.liftedSkirt } : {}),
        ...(prop ? { propId: prop.id, ...(isPhoneProp(prop.id) ? {posePropId:prop.id} : {}) } : {}),
      },
    };
    if (wardrobeGesture && context.poseResolution) {
      context.poseResolution.applyWardrobeGesture = ({ top, pants, headphones, faceCovering }) => {
        if (gestureWardrobeIssue(wardrobeGesture, { pants: pants || null, headphones, faceCovering })) return;
        let applied = wardrobeGesture;
        if (liftTop?.useWardrobe) {
          const grip = wardrobeLiftGrip(top || null);
          if (!grip) return;
          applied = withUnderbustTop(wardrobeGesture, grip, 'top');
        }
        context.poseResolution.gesture = applied;
        pose.en = poseText(applied);
        pose.meta.gestureId = applied.id;
      };
    }
    if (context.poseResolution && context.locks?.accessoryPose && (context.locks.propId || 'none') === 'none'
      && context.rawLocks?.captureMode !== 'observation') {
      // 穿搭在姿勢之後才決定(特殊穿搭可能是隨機),所以互動在穿搭解析後套用。
      context.poseResolution.applyAccessory = (outfitId) => {
        const accessory = resolveAccessoryPose(context.locks.accessoryPose, outfitId, specifiedAction, random);
        if (!accessory) return null;
        // 手被佔用時手勢讓位。
        if (accessory.hands && context.poseResolution.gesture) {
          context.poseResolution.gesture = null;
          pose.en = poseText(null);
          pose.meta.gestureId = 'none';
        }
        pose.en = accessory.replacesPose
          ? [accessory.text, headText].filter(Boolean).join(' ')
          : applyAccessoryToPose(pose.en, accessory);
        pose.meta.accessory = accessory;
        return accessory;
      };
    }
    return pose;
  }

  if (!base) {
    const handPose = resolvePoseComposerOption(
      POSE_COMPOSER_HAND_OPTIONS,
      context.locks?.poseHandId,
      isRandomOption(requestedHand)
        ? (option) => !(isFullyClosedOpening(context.locks?.outerwearOpeningId) && option.id === PULL_OPEN_HAND_ID)
          && poseComposerHandSupportsRandomContext(option, compatibilityContext)
        : () => true,
      exclusions,
      ['poseHandId'],
      random
    );
    const head = resolveHead();
    // The 道具 control (2026-10-22) runs here when no action is chosen; the retired prop lock still wins.
    const newProp = !context.locks?.posePropId || context.locks.posePropId === 'none'
      ? resolveProp(phoneCaptureStatus(context.locks).selected && !phoneCaptureStatus(context.locks).active ? 'none' : context.locks?.propId, { wardrobeSignals: context.wardrobeSignals, orbit: context.orbit }, random) : null;
    if (context.poseResolution) context.poseResolution.prop = newProp;
    const propAction = newProp || resolvePoseComposerOption(
      POSE_COMPOSER_PROP_OPTIONS,
      context.locks?.posePropId,
      isRandomOption(requestedProp)
        ? (option) => poseComposerPropSupportsRandomContext(option, compatibilityContext)
        : () => true,
      exclusions,
      ['posePropId'],
      random
    );
    const standaloneParts = [handPose, propAction, head].filter(isActivePoseComposerOption);
    if (standaloneParts.length === 0) return null;

    return {
      id: `character:姿勢組合器-pose-composer:${standaloneParts.map((part) => part.id).join(':')}`,
      zh: standaloneParts.map((part) => part.zh).join(' + '),
      en: buildPoseComposerSentence({ handPose, propAction, head, location: context.location }),
      desc: '由姿勢組合器生成的組合姿勢。',
      meta: {
        tags: ['pose_composer'],
        minVisibility: 'medium',
        poseBaseId: 'none',
        poseOrientationId: 'none',
        poseArrangementId: 'none',
        poseHandId: handPose?.id || 'none',
        posePropId: propAction?.id || 'none',
        ...headIds(head),
        poseAnchorId: 'none',
      },
    };
  }

  const matchesBase = (option) => poseComposerOptionMatchesBase(option, base.id);
  const orientation = base.id === 'lying'
    ? resolvePoseComposerOption(
      POSE_COMPOSER_ORIENTATION_OPTIONS,
      context.locks?.poseOrientationId,
      isRandomOption(requestedOrientation)
        ? matchesBase
        : (option) => option.id === requestedOrientation?.id && matchesBase(option),
      exclusions,
      ['poseOrientationId'],
      random
    )
    : null;
  const lyingCompatibilityContext = {
    ...compatibilityContext,
    orientationId: orientation?.id || null,
  };
  const arrangementCompatibility = (option) => poseComposerArrangementSupportsRandomContext(option, {
    ...lyingCompatibilityContext,
    requestedHead,
  });
  const matchesAnchor = (option) => (
    matchesBase(option)
    && (
      (
        base.id === 'lying'
        && orientation?.id === 'lying-supine'
        && option.meta?.supineSurfaceLed === true
      )
      || poseComposerAnchorAllowedByScene(
        option,
        context.location,
        context.locks?.locationId,
        context.sceneAttribute,
      )
    )
  );
  let arrangement = resolvePoseComposerOption(
    POSE_COMPOSER_ARRANGEMENT_OPTIONS,
    context.locks?.poseArrangementId,
    isRandomOption(requestedArrangement)
      ? (option) => matchesBase(option) && arrangementCompatibility(option)
      : matchesBase,
    exclusions,
    ['poseArrangementId'],
    random
  );
  const boundSupport = base.id === 'kneeling' && arrangement?.id === 'kneeling-all-fours'
    && (!isActivePoseComposerOption(requestedProp) || isRandomOption(requestedProp))
    && (!isActivePoseComposerOption(requestedHand) || isRandomOption(requestedHand)
      || isModelNaturalPoseComposerOption(requestedHand) || isKneelingSupportHand(requestedHand.id));
  const handPose = resolvePoseComposerOption(
    POSE_COMPOSER_HAND_OPTIONS,
    boundSupport && !isRandomOption(requestedHand) && !isKneelingSupportHand(requestedHand?.id)
      ? DEFAULT_KNEELING_SUPPORT_HAND_ID : context.locks?.poseHandId,
    isRandomOption(requestedHand)
      ? (option) => boundSupport
        ? isKneelingSupportHand(option.id)
        : !(isFullyClosedOpening(context.locks?.outerwearOpeningId) && option.id === PULL_OPEN_HAND_ID)
        && poseComposerHandSupportsRandomContext(option, {
        ...lyingCompatibilityContext,
        baseId: base.id,
        arrangement,
      })
      : () => true,
    exclusions,
    ['poseHandId'],
    random
  );
  arrangement = resolveKneelingSupportArrangement(arrangement, handPose?.id);
  const head = resolveHead(arrangement, orientation);
  const anchor = resolvePoseComposerAnchorOption(
    context.locks?.poseAnchorId,
    isRandomOption(requestedAnchor)
      ? (option) => matchesAnchor(option)
        && poseComposerOptionRandomEligibleForBase(option, base.id)
        && poseComposerOptionRandomEligibleForOrientation(option, orientation?.id)
      : matchesAnchor,
    exclusions,
    random,
  );
  const propAction = boundSupport ? null : resolvePoseComposerOption(
    POSE_COMPOSER_PROP_OPTIONS,
    context.locks?.posePropId,
    isRandomOption(requestedProp)
      ? (option) => poseComposerPropSupportsRandomContext(option, compatibilityContext)
      : () => true,
    exclusions,
    ['posePropId'],
    random
  );
  const parts = [base, orientation, arrangement, handPose, propAction, head, anchor].filter(Boolean);

  return {
    id: `character:姿勢組合器-pose-composer:${parts.map((part) => part.id).join(':')}`,
    zh: parts.map((part) => part.zh).join(' + '),
    en: buildPoseComposerSentence({ base, orientation, arrangement, handPose, propAction, anchor, head, location: context.location }),
    desc: '由姿勢組合器生成的組合姿勢。',
    meta: {
      tags: ['pose_composer'],
      minVisibility: 'full',
      poseBaseId: base.id,
      poseOrientationId: orientation?.id || 'none',
      poseArrangementId: arrangement?.id || 'none',
      poseHandId: handPose?.id || 'none',
      posePropId: propAction?.id || 'none',
      ...headIds(head),
      poseAnchorId: anchor?.id || 'none',
    },
  };
}

const CHEST_VISIBLE_HAND_IDS = new Set([
  'hands-relaxed-down',
  'arms-crossed',
  'one-hand-waist-one-down',
  'hands-behind-back',
  'hands-behind-head',
  'one-hand-open-palm-camera',
  'one-hand-support-chin',
  'one-hand-mouth-corner',
  'one-hand-sweep-bangs-back',
  'both-hands-gather-hair',
  'hand-adjust-off-shoulder-top',
  'hands-cover-breasts',
  'hands-pull-open-off-shoulder-outerwear',
  'one-hand-hold-glasses',
  'one-hand-pull-down-glasses',
  'glasses-temple-between-teeth',
  'selfie-natural-right-arm',
  'selfie-mirror-phone-visible',
  'selfie-companion-camera-interaction',
  'hand-adjust-off-shoulder-top',
  'arms-crossed',
  'one-hand-chin',
  'one-hand-forehead',
  'one-hand-hair',
  'hands-on-cheeks',
  'one-hand-chin-other-down',
  'one-hand-adjust-glasses',
  'one-hand-pull-down-glasses',
  'one-hand-mouth-corner',
  'one-hand-half-face-cover',
  'both-hands-arrange-hair',
  'one-hand-nape-hair-lift',
  'one-hand-collarbone',
  'one-hand-shoulder',
  'both-hands-overhead',
  'hands-behind-head',
]);

const MEDIUM_HIDDEN_HAND_IDS = new Set([
  'hands-on-thighs',
  'one-hand-ground-one-leg',
  'one-hand-knee-one-down',
  'one-hand-ankle',
  'hands-gathered-lower-abdomen',
  'hands-palms-planted-ground',
  'hands-elbows-planted-ground',
]);

const COWBOY_HIDDEN_HAND_IDS = new Set([
  'one-hand-ground-one-leg',
  'one-hand-ankle',
]);

const PROJECTED_HAND_PHRASES = Object.freeze({
  'one-hand-chin-other-down': 'one hand supporting the chin',
  'one-hand-waist-one-down': 'one hand on the waist or hip line',
  'hand-adjust-lower-body-garment': 'one hand adjusting the lower-body garment at the waistband',
});

const UPPER_BODY_ARRANGEMENT_PHRASES = Object.freeze({
  'standing-natural': 'a relaxed upright posture',
  'standing-forward-lean': 'a slight forward lean',
  'standing-deep-forward-lean': 'a deep forward lean from the waist, shoulders angled forward',
  'standing-back-lean': 'a slight backward lean',
  'standing-turn-back': 'the torso subtly rotated',
  'standing-contrapposto': 'the upper body leaning to one side',
  'standing-back-facing-turn': 'the torso rotated back toward the camera',
  'kneeling-forward-lean': 'the upper body leaning forward',
  'kneeling-puppy-crossed-hands-chin': 'the torso folded forward, forearms crossed under the chin, and hands tucked below the jaw',
  'kneeling-upright-poised': 'the torso vertical',
  'kneeling-elbow-support': 'the elbows or forearms supporting the upper body on a nearby surface',
  'kneeling-back-arched': 'the torso leaning slightly backward',
  'lying-natural-half-recline': 'a relaxed backward recline through the shoulders and torso',
  'lying-half-reclined': 'the upper body naturally supported',
  'lying-on-back-one-arm-overhead': 'one arm extended overhead',
  'lying-prone-elbow-prop': 'the elbows propping up the upper body',
  'lying-wall-raised-legs': 'the upper body leaning against a wall',
  'lying-prone-pillow-lookback': 'the torso propped on a large pillow with the head turned over one shoulder',
});

const COWBOY_HIDDEN_ARRANGEMENT_IDS = new Set([
  'standing-raised-foot',
  'standing-forward-toe-point',
]);

const FULL_ONLY_ANCHOR_IDS = new Set([
  'shared-ground-support',
  'water-immersed',
  'water-edge-support',
]);

function cloneProjectedPoseOption(option, en) {
  if (!option || !en) return null;
  return { ...option, en };
}

function projectPoseComposerHand(handPose, bucket) {
  if (!handPose) return null;
  if (isModelNaturalPoseComposerOption(handPose)) return handPose;
  const projection = getPoseComposerProjection(handPose, bucket);
  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.OMIT) return null;
  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.VISIBLE) return handPose;
  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.PROJECTED && projection.en) {
    return cloneProjectedPoseOption(handPose, projection.en);
  }
  const visibleBuckets = handPose.meta?.visibleBuckets;
  if (Array.isArray(visibleBuckets)
    && ![COMPOSITION_VISIBILITY_BUCKETS.FACE_DETAIL, COMPOSITION_VISIBILITY_BUCKETS.HEAD_SHOULDERS].includes(bucket)
    && !visibleBuckets.includes(bucket)) {
    return null;
  }
  if (bucket === COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP && !CHEST_VISIBLE_HAND_IDS.has(handPose.id)) return null;
  if (bucket === COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST && MEDIUM_HIDDEN_HAND_IDS.has(handPose.id)) return null;
  if (bucket === COMPOSITION_VISIBILITY_BUCKETS.COWBOY_KNEE && COWBOY_HIDDEN_HAND_IDS.has(handPose.id)) return null;
  const projectedPhrase = PROJECTED_HAND_PHRASES[handPose.id];
  return projectedPhrase ? cloneProjectedPoseOption(handPose, projectedPhrase) : handPose;
}

function projectPoseComposerArrangement(arrangement, bucket) {
  if (!arrangement || isModelNaturalPoseComposerOption(arrangement)) return arrangement;

  const projection = getPoseComposerProjection(arrangement, bucket);
  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.OMIT) return null;
  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.VISIBLE) return arrangement;

  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.PROJECTED) {
    const projectedPhrase = projection.en || UPPER_BODY_ARRANGEMENT_PHRASES[arrangement.id];
    if (!projectedPhrase) return null;
    // Keep the historical medium/cowboy bytes until the content layer supplies
    // an explicit crop-specific fragment for this option.
    return projection.en ? cloneProjectedPoseOption(arrangement, projectedPhrase) : arrangement;
  }

  if (bucket === COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST) {
    return UPPER_BODY_ARRANGEMENT_PHRASES[arrangement.id] ? arrangement : null;
  }
  if (bucket === COMPOSITION_VISIBILITY_BUCKETS.COWBOY_KNEE) {
    if (COWBOY_HIDDEN_ARRANGEMENT_IDS.has(arrangement.id)) return null;
    return arrangement;
  }
  return arrangement;
}

function projectPoseComposerOrientation(orientation, bucket) {
  if (!orientation || isModelNaturalPoseComposerOption(orientation)) return orientation;
  const projection = getPoseComposerProjection(orientation, bucket);
  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.OMIT) return null;
  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.VISIBLE) return orientation;
  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.PROJECTED) {
    return projection.en ? cloneProjectedPoseOption(orientation, projection.en) : orientation;
  }
  return orientation;
}

function isChestVisibleAnchor(anchor, base) {
  if (!anchor || !base) return false;
  if (base.id === 'lying' && anchor.meta?.tags?.includes('lying_support')) return true;
  if (anchor.id === 'shared-natural-support') return true;
  if (anchor.id === 'shared-vertical-surface-support') return true;
  if (anchor.id === 'shared-mirrored-steel-cube' || anchor.id === 'shared-clear-acrylic-cube') {
    return base.id === 'kneeling' || base.id === 'squatting';
  }
  return false;
}

function buildChestVisibleAnchorFragment(anchor, base, orientation = null) {
  if (!isChestVisibleAnchor(anchor, base)) return '';
  if (anchor.id === 'shared-natural-support') {
    return 'natural support through the shoulders and upper torso';
  }
  if (anchor.id === 'shared-vertical-surface-support') {
    return base.id === 'standing' || base.id === 'kneeling'
      ? 'one shoulder and the upper back resting against an existing vertical surface in the scene, with clear shoulder-to-surface contact'
      : 'the upper back resting against an existing vertical surface in the scene, with clear back-to-surface contact';
  }

  const support = anchor.id === 'shared-mirrored-steel-cube'
    ? 'a mirrored stainless-steel cube plinth'
    : 'a transparent acrylic cube plinth';
  const material = anchor.id === 'shared-mirrored-steel-cube' ? 'metal' : 'acrylic';
  if (base.id === 'lying' && anchor.phraseByOrientation?.[orientation?.id]) {
    return getPoseComposerAnchorPhrase(anchor, base, null, orientation);
  }
  return base.id === 'kneeling'
    ? `one shoulder resting against the upper edge of ${support}, with clear shoulder-to-${material} contact`
    : `the upper back resting against one side of ${support}, with clear back-to-${material} contact`;
}

function projectPoseComposerAnchor(anchor, base, bucket, orientation = null) {
  if (!anchor || !base) return null;
  if (
    COMPOSITION_VISIBILITY_CONTRACT[bucket]?.pose?.supineSurfaceMode === 'fullSource'
    && base.id === 'lying'
    && orientation?.id === 'lying-supine'
    && anchor.meta?.supineSurfaceLed === true
  ) {
    return anchor;
  }
  if (FULL_ONLY_ANCHOR_IDS.has(anchor.id)) return null;
  const projection = getPoseComposerProjection(anchor, bucket);
  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.OMIT) return null;
  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.VISIBLE) return anchor;
  if (projection?.mode === POSE_COMPOSER_PROJECTION_MODES.PROJECTED && projection.en) {
    return cloneProjectedPoseOption(anchor, projection.en);
  }
  if (bucket === COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST) {
    if (!isChestVisibleAnchor(anchor, base)) return null;
    return anchor.id === 'shared-natural-support'
      ? cloneProjectedPoseOption(anchor, getPoseComposerAnchorPhrase(anchor, base, null, orientation))
      : anchor;
  }
  if (bucket === COMPOSITION_VISIBILITY_BUCKETS.COWBOY_KNEE) {
    const phrase = getPoseComposerAnchorPhrase(anchor, base, null, orientation);
    if (/\b(?:on the ground|on the floor|ground plane|low step)\b/i.test(phrase)) return null;
    return anchor;
  }
  return anchor;
}

function joinProjectedPoseFragments(fragments) {
  const values = fragments.filter(Boolean);
  if (values.length <= 1) return values[0] || '';
  return `${values.slice(0, -1).join(', ')}, and ${values.at(-1)}`;
}

function buildChestUpPoseComposerSentence({ orientation, arrangement, handPose, propAction, anchor, head, base, location, preserveCaptureState = false }) {
  const naturalChoiceSelected = [arrangement, handPose, head].some(isModelNaturalPoseComposerOption);
  const projectedHead = head && !isModelNaturalPoseComposerOption(head) ? head : null;
  const projectedHand = handPose && !isModelNaturalPoseComposerOption(handPose)
    ? preserveCaptureState && handPose.id === 'both-hands-rock-horns'
      && handPose.meta?.visibleBuckets?.includes(COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP)
      ? handPose
      : projectPoseComposerHand(handPose, COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP)
    : null;
  const arrangementProjection = arrangement && !isModelNaturalPoseComposerOption(arrangement)
    ? getPoseComposerProjection(arrangement, COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP)
    : null;
  const orientationProjection = orientation && !isModelNaturalPoseComposerOption(orientation)
    ? getPoseComposerProjection(orientation, COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP)
    : null;
  const orientationFragment = orientation && !isModelNaturalPoseComposerOption(orientation)
    ? orientationProjection?.mode === POSE_COMPOSER_PROJECTION_MODES.OMIT
      ? ''
      : orientationProjection?.mode === POSE_COMPOSER_PROJECTION_MODES.VISIBLE
        ? orientation.en || ''
        : orientationProjection?.en || ''
    : '';
  const upperBodyFragment = arrangement && !isModelNaturalPoseComposerOption(arrangement)
    ? arrangementProjection?.mode === POSE_COMPOSER_PROJECTION_MODES.OMIT
      ? ''
      : arrangementProjection?.mode === POSE_COMPOSER_PROJECTION_MODES.VISIBLE
        ? arrangement.en || ''
        : arrangementProjection?.en || UPPER_BODY_ARRANGEMENT_PHRASES[arrangement.id] || ''
    : '';
  const projectedAnchor = anchor
    ? projectPoseComposerAnchor(anchor, base, COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP, orientation)
    : null;

  if (base?.id === 'lying' && orientation?.id === 'lying-supine') {
    const projectedSupineArrangement = arrangementProjection?.mode === POSE_COMPOSER_PROJECTION_MODES.PROJECTED
      ? cloneProjectedPoseOption(arrangement, arrangementProjection.en || '')
      : null;
    return buildSupinePoseComposerSentence({
      arrangement: projectedSupineArrangement,
      handPose: isSelfiePoseHandOption(propAction) ? propAction : projectedHand,
      anchor: projectedAnchor,
      head: projectedHead,
      orientation,
    });
  }

  if (preserveCaptureState) {
    // Keep the posture identity even when its legs are outside the crop. A
    // selected seat is part of that state, not a demand to show the whole seat.
    const manualSeat = base?.id === 'sitting' && anchor?.meta?.preserveInSceneIntegratedZ;
    const anchorFragment = manualSeat ? '' : buildChestVisibleAnchorFragment(projectedAnchor, base, orientation);
    // This arrangement's legacy crop hides its lower-body geometry as a unit.
    // The chest derivative can keep its explicit upper-torso source clause.
    const selectedTorsoFragment = arrangement?.id === 'standing-pelvis-back-curve'
      ? arrangement.en?.split(',').map(clause => clause.trim()).find(clause => clause === 'upper torso only slightly inclined forward') || ''
      : '';
    const visibleFragments = joinProjectedPoseFragments([orientationFragment, selectedTorsoFragment || upperBodyFragment, anchorFragment]);
    const posture = getPoseComposerBasePhrase(base);
    const posePhrase = [posture, visibleFragments ? `with ${visibleFragments}` : ''].filter(Boolean).join(' ');
    return buildPoseComposerSentence({
      base,
      arrangement: posePhrase ? cloneProjectedPoseOption(arrangement || base, posePhrase) : null,
      handPose: projectedHand,
      propAction,
      anchor: manualSeat ? anchor : null,
      head: projectedHead,
      location,
    });
  }

  const anchorFragment = buildChestVisibleAnchorFragment(projectedAnchor, base, orientation);
  const visibleBodyFragments = joinProjectedPoseFragments([orientationFragment, upperBodyFragment, anchorFragment]);
  const projectedArrangementPhrase = naturalChoiceSelected
    ? `casual, relaxed, and natural upper-body pose${visibleBodyFragments ? ` with ${visibleBodyFragments}` : ''}`
    : visibleBodyFragments
      ? `upper-body pose with ${visibleBodyFragments}`
      : '';
  const projectedArrangement = projectedArrangementPhrase
    ? cloneProjectedPoseOption(arrangement || base || { id: 'projected-upper-body' }, projectedArrangementPhrase)
    : null;

  return buildPoseComposerSentence({
    arrangement: projectedArrangement,
    handPose: projectedHand,
    propAction,
    head: projectedHead,
    location,
  });
}

/** The head option a composed pose recorded: its gaze or legacy head, joined with any 頭部 posture. */
function headOptionFromMeta(meta) {
  return mergeHeadPosture(authoredGazeHead(meta?.gazeId, meta?.gazeHeadOnly)
    || getPoseComposerOption(POSE_COMPOSER_HEAD_OPTIONS, meta?.poseHeadId), headPostureById(meta?.headPostureId));
}

function buildProjectedCanonicalPoseText(context, poseComposer, { omitAnchor = false, omitHand = false, omitProp = false } = {}) {
  if (!poseComposer || isNoneLikeItem(poseComposer)) return '';
  const projection = getCompositionVisibilityProjection(context);
  if (poseComposer.meta?.observationCapture) {
    const upperAction = projection.bucket === COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST
      || (context.sharedCaptureFraming && projection.bucket === COMPOSITION_VISIBILITY_BUCKETS.COWBOY_KNEE);
    return capturePoseText(poseComposer.meta.observationCapture, projection.bucket === COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP, upperAction);
  }
  const specifiedAction = SPECIFIED_ACTION_OPTIONS.find(option => option.id === poseComposer.meta?.specifiedActionId);
  if (specifiedAction) {
    if (projection.pose?.mode === 'omit') return specifiedAction.faceEn || (specifiedAction.meta?.supineGroundOnly ? 'She is lying on her back on the ground.' : '');
    if (projection.pose?.mode === 'fullCanonical' || projection.bucket === COMPOSITION_VISIBILITY_BUCKETS.COWBOY_KNEE) {
      if (context.referencePersonPreview && (
        context.raisedHem && isRaisedTopHemGesture(poseComposer.meta?.gestureId)
        || context.underbustTop && poseComposer.meta?.gestureId === UNDERBUST_TEE_GESTURE_ID
        || context.waistbandLift && poseComposer.meta?.gestureId === WAISTBAND_LIFT_GESTURE_ID
        || context.adjustTop && poseComposer.meta?.gestureId === ADJUST_TOP_GESTURE_ID
      )) {
        const gesture = GESTURE_OPTIONS.find(option => option.id === poseComposer.meta.gestureId);
        const prop = omitProp ? null : PROP_OPTIONS.find(option => option.en && option.id === poseComposer.meta?.propId) || null;
        const pose = actionTextWithGesture(specifiedAction, gesture, {}, prop).en;
        const placed = withLyingSurface(applyIndoorKneel(applyIndoorLean(applyIndoorSeat(pose, context.indoorSeat), context.indoorLean), context.indoorKneel), lyingSurfaceFor(specifiedAction, context.location));
        const head = headOptionFromMeta(poseComposer.meta);
        return [placed, isActivePoseComposerOption(head) ? `She has ${normalizePoseComposerHeadPhrase(head)}.` : ''].filter(Boolean).join(' ');
      }
      if (!omitProp || !isPhoneProp(poseComposer.meta?.propId)) return poseComposer.en;
      const gesture = isSkirtLiftGesture(poseComposer.meta?.gestureId)
        ? describeRevealGesture(GESTURE_OPTIONS.find(o=>o.id===poseComposer.meta.gestureId), poseComposer.meta.revealedUnderlayer, poseComposer.meta.liftedSkirt)
        : GESTURE_OPTIONS.find(o=>o.id===poseComposer.meta?.gestureId) || null;
      const head = headOptionFromMeta(poseComposer.meta);
      return [withLyingSurface(applyIndoorKneel(applyIndoorLean(applyIndoorSeat(actionTextWithGesture(specifiedAction,gesture).en,context.indoorSeat),context.indoorLean),context.indoorKneel),lyingSurfaceFor(specifiedAction,context.location)),isActivePoseComposerOption(head)?`She has ${normalizePoseComposerHeadPhrase(head)}.`:''].filter(Boolean).join(' ');
    }
    const head = headOptionFromMeta(poseComposer.meta);
    const gestureOption = GESTURE_OPTIONS.find(option => option.scope && option.id === poseComposer.meta?.gestureId);
    const gesture = applyBoundGarmentGesture(
      describeRevealGesture(gestureOption, poseComposer.meta?.revealedUnderlayer, poseComposer.meta?.liftedSkirt,
        context.referencePersonPreview ? null : context.raisedHem), context);
    const prop = omitProp ? null : PROP_OPTIONS.find(option => option.en && option.id === poseComposer.meta?.propId) || null;
    const chestUp = projection.bucket === COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP;
    // Source-marked exclusions preserve close framings that share the chest-up
    // bucket without suppressing the new medium/chest posture identity.
    const upperBodyOverride = specifiedAction.meta?.upperBodyEnByFraming?.[context.framing?.zh];
    const projectedAction = specifiedAction.meta?.upperBodyOmittedFramings?.includes(context.framing?.zh)
      ? { ...specifiedAction, meta: { ...specifiedAction.meta, upperBodyOmitted: true } }
      : upperBodyOverride !== undefined ? { ...specifiedAction, upperBodyEn: upperBodyOverride } : specifiedAction;
    const accessory = poseComposer.meta?.accessory;
    const projected = actionTextWithGesture(projectedAction, gesture, { chestUp }, prop).upperBodyEn;
    const upperBody = accessory ? applyAccessoryToPose(projected, accessory) : projected;
    const seatedUpperBody = projectIndoorSeatUpperBody(upperBody, context.indoorSeat, {
      waistUp: projection.bucket === COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST,
    });
    return [withLyingSurface(applyIndoorLean(seatedUpperBody, context.indoorLean, { upperBody: true }), lyingSurfaceFor(specifiedAction, context.location)),
      isActivePoseComposerOption(head) ? `She has ${normalizePoseComposerHeadPhrase(head)}.` : '',
    ].filter(Boolean).join(' ');
  }
  if (context.fixedSetPosition?.carriagePose || context.fixedSetPosition?.stationPose) {
    if (projection.pose?.mode === 'omit') return '';
    const position = context.fixedSetPosition;
    const head = headOptionFromMeta(poseComposer.meta);
    return [projection.bucket === COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP ? position.chestEn : position.en,
      isActivePoseComposerOption(head) && !isRandomOption(head) ? `She has ${normalizePoseComposerHeadPhrase(head)}.` : '',
    ].filter(Boolean).join(' ');
  }

  const activeOption = (options, id) => {
    const option = getPoseComposerOption(options, id);
    return isActivePoseComposerOption(option) ? option : null;
  };
  const base = activeOption(POSE_COMPOSER_BASE_OPTIONS, poseComposer.meta?.poseBaseId);
  const arrangement = resolveKneelingSupportArrangement(
    activeOption(POSE_COMPOSER_ARRANGEMENT_OPTIONS, poseComposer.meta?.poseArrangementId),
    poseComposer.meta?.poseHandId,
  );
  const orientation = activeOption(POSE_COMPOSER_ORIENTATION_OPTIONS, poseComposer.meta?.poseOrientationId);
  const handPose = omitHand ? null : activeOption(POSE_COMPOSER_HAND_OPTIONS, poseComposer.meta?.poseHandId);
  const propAction = omitProp ? null : activeOption(POSE_COMPOSER_PROP_OPTIONS, poseComposer.meta?.posePropId);
  const mergedHead = headOptionFromMeta(poseComposer.meta);
  const head = isActivePoseComposerOption(mergedHead) ? mergedHead : null;
  const anchor = omitAnchor ? null : activeOption(POSE_COMPOSER_ANCHOR_OPTIONS, poseComposer.meta?.poseAnchorId);
  const bucket = projection.bucket;
  const isSupineSurfaceLed = projection.pose?.supineSurfaceMode === 'fullSource'
    && base?.id === 'lying'
    && orientation?.id === 'lying-supine'
    && anchor?.meta?.supineSurfaceLed === true;

  if (projection.pose?.mode === 'omit') {
    // Only explicitly authored head/shoulder hand fragments may survive this
    // crop. Never restore the full posture, elbows or other off-frame details.
    const handProjection = bucket === COMPOSITION_VISIBILITY_BUCKETS.HEAD_SHOULDERS
      ? getPoseComposerProjection(handPose, bucket)
      : null;
    const visibleHand = handProjection?.mode === POSE_COMPOSER_PROJECTION_MODES.PROJECTED && handProjection.en
      ? cloneProjectedPoseOption(handPose, handProjection.en)
      : null;
    return isSupineSurfaceLed
      ? buildSupinePoseComposerSentence({
        arrangement: null,
        handPose: visibleHand,
        anchor,
        head: null,
        orientation,
      })
      : visibleHand ? buildPoseComposerSentence({ handPose: visibleHand }) : '';
  }
  if (projection.pose?.mode === 'fullCanonical') {
    if (!omitAnchor && !omitHand && !omitProp) return poseComposer.en || '';
    return buildPoseComposerSentence({ base, orientation, arrangement, handPose, propAction, anchor, head, location: context.location });
  }

  if (bucket === COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP) {
    return buildChestUpPoseComposerSentence({
      orientation,
      arrangement,
      handPose: shouldProjectPosePart(projection, 'hand', { conditional: true }) ? handPose : null,
      propAction: shouldProjectPosePart(projection, 'prop', { conditional: true }) ? propAction : null,
      anchor: shouldProjectPosePart(projection, 'anchor', { conditional: true }) ? anchor : null,
      head: shouldProjectPosePart(projection, 'head') ? head : null,
      base,
      location: context.location,
      preserveCaptureState: context.preserveCaptureState === true,
    });
  }

  return buildPoseComposerSentence({
    base: shouldProjectPosePart(projection, 'postureBase') ? base : null,
    orientation: shouldProjectPosePart(projection, 'postureBase')
      ? projectPoseComposerOrientation(orientation, bucket)
      : null,
    arrangement: projectPoseComposerArrangement(arrangement, bucket),
    handPose: shouldProjectPosePart(projection, 'hand') ? projectPoseComposerHand(handPose, bucket) : null,
    propAction: shouldProjectPosePart(projection, 'prop') ? propAction : null,
    anchor: shouldProjectPosePart(projection, 'anchor', { conditional: true })
      ? projectPoseComposerAnchor(anchor, base, bucket, orientation)
      : null,
    head: shouldProjectPosePart(projection, 'head') ? head : null,
    location: context.location,
  });
}

const SCENE_SOURCE_CLAUSE_LIMITS = Object.freeze({
  compactSource: 3,
  conciseSource: 5,
});

const NON_VISUAL_SCENE_CONTROL_PATTERN = /^(?:keep|avoid|do not|don't|render|scene priority|no\b|not\b)/i;

function projectSceneSourceText(value, mode) {
  const source = stripMarkdown(value || '').replace(/\s+/g, ' ').trim();
  if (!source) return '';
  if (mode === 'fullSource') return source;

  const limit = SCENE_SOURCE_CLAUSE_LIMITS[mode] || SCENE_SOURCE_CLAUSE_LIMITS.compactSource;
  return splitPromptClauses(source)
    .filter((clause) => !NON_VISUAL_SCENE_CONTROL_PATTERN.test(clause))
    .slice(0, limit)
    .join(', ');
}

function buildProjectedScene(context) {
  const projection = getCompositionVisibilityProjection(context);
  // The authored chest scene already contains just the visible background.
  const mode = context.sharedCaptureFraming?.bucket === COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP
    ? 'fullSource' : projection.scene?.mode || 'fullSource';
  let locationSource = context?.location && !isNoneLikeItem(context.location) ? context.location.en : '';
  const positionClause = lawsonPositionClause(context?.lawsonPosition);
  if (positionClause && locationSource) {
    const comma = locationSource.indexOf(',');
    locationSource = comma < 0 ? `${locationSource} with ${positionClause}`
      : `${locationSource.slice(0, comma)} with ${positionClause}${locationSource.slice(comma)}`;
  }
  const worldSceneSource = getImportedWorldSceneArchitectureText(context);
  const sceneAccentSource = buildContextualSceneAccent(context);

  return Object.freeze({
    mode,
    locationText: projectSceneSourceText(locationSource, mode),
    worldSceneText: projectSceneSourceText(worldSceneSource, mode),
    sceneAccentText: mode === 'compactSource'
      ? ''
      : projectSceneSourceText(sceneAccentSource, mode === 'fullSource' ? 'fullSource' : 'compactSource'),
  });
}

function isPortraitCrop(framing) {
  return framing?.id === 'camera:景別構圖-framing:portrait-headshot'
    || framing?.id === 'camera:景別構圖-framing:intimate-facial-close-up';
}

function framingSupportsSubject(framing, subject, aspectRatio) {
  if (isPortraitCrop(framing)) return true;
  const visibility = framing.meta.visibility;

  if (subject.count > 1) {
    if (visibility === 'close' || visibility === 'portrait') return false;
    if (aspectRatio.id === '9:16' && visibility === 'wide') return false;
  }

  if (subject.count === 1 && aspectRatio.id === '16:9' && visibility === 'close') return false;

  return true;
}

function specialActionSupportsFraming(action, framing) {
  if (!action || isNoneLikeItem(action)) return true;

  const visibility = framing.meta.visibility;
  const actionTags = new Set(action.meta?.tags || []);

  if (actionTags.has('social_shooting_action')) return true;

  if (actionTags.has('leg_focus_action') || actionTags.has('large_prop_action') || actionTags.has('full_body_action')) {
    return visibility === 'full' || visibility === 'wide';
  }

  if (actionTags.has('prop_action') || actionTags.has('wardrobe_action')) {
    return visibility !== 'close';
  }

  return visibility !== 'close';
}

function buildSubjectBase(subject) {
  if (isSpecialSubject(subject)) {
    return {
      zh: subject.zh || '一具完整人類骷髏',
      en: subject.en,
      id: `base-character-${subject.id}`,
      meta: { tags: [subject.specialSubject, 'solo', 'special_subject'] },
    };
  }

  return {
    zh: subject.reference ? '一位以附圖人物五官為主的女性' : subject.count === 2 ? '兩位性感驚豔的東亞女性' : '一位性感驚豔的東亞女性',
    en: subject.en,
    id: `base-character-${subject.id}`,
    meta: { tags: ['female', subject.count === 2 ? 'duo' : 'solo'] },
  };
}

function pickWithLock(list, lockedId, predicate = () => true, picker = sample, random = Math.random) {
  if (lockedId) {
    const locked = findById(list, lockedId);
    if (locked) return locked;
  }

  const matches = list.filter(predicate);
  const nonNoneMatches = matches.filter((item) => !isNoneLikeItem(item));
  if (nonNoneMatches.length > 0) return picker(nonNoneMatches, random);
  if (matches.length > 0) return picker(matches, random);

  const noneOption = list.find((item) => isNoneLikeItem(item));
  return noneOption || null;
}

function pickWithCompatibleLock(list, lockedId, predicate = () => true, picker = sample, random = Math.random) {
  if (lockedId) {
    const locked = findById(list, lockedId);
    if (locked && isNoneLikeItem(locked)) return locked;
    if (locked && predicate(locked)) return locked;
  }

  const matches = list.filter(predicate);
  const nonNoneMatches = matches.filter((item) => !isNoneLikeItem(item));
  if (nonNoneMatches.length > 0) return picker(nonNoneMatches, random);
  if (matches.length > 0) return picker(matches, random);

  const noneOption = list.find((item) => isNoneLikeItem(item));
  return noneOption || null;
}

function specialOutfitHasHairstyle(item) {
  if (!item || isNoneLikeItem(item)) return false;
  const text = stripMarkdown(item.en || '')
    .replace(/\bhair\s+(?:clips?|claw clips?|pins?|barrettes?|accessories?)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  return /\b(hair|bangs|braids?|side braid|twin-bun|pigtails?|ponytail|bob|shag|chignon|bun)\b/i.test(text);
}

function stripSpecialOutfitHairstyleDescription(text) {
  if (!text) return '';
  let next = text
    .replace(
      /\b[^,.]*\b(?:hair|braid)\s+under\s+((?:a|an|the)\s+[^,.]*(?:headscarf|beanie|cap|hat)\b[^,.]*)/gi,
      '$1',
    )
    .replace(/\bshort blonde bob with full bangs and (small pink bow hair clips)\b/gi, '$1');

  for (let index = 0; index < 3; index += 1) {
    const stripped = next.replace(
      /(\.\s*)[^,.]*\b(?:hair|bangs|braids?|side braid|twin-bun|pigtails?|ponytail|bob|shag|chignon|bun|updo|waves?)\b[^,]*(,\s*)/i,
      '$1',
    );
    if (stripped === next) break;
    next = stripped;
  }

  const hairDescription = /\b(hair|bangs|braids?|side braid|twin-bun|pigtails?|ponytail|bob|shag|chignon|bun|updo|waves?)\b/i;
  const hairAccessory = /\b(headscarf|beanie|cap|hat|beret|headband|scrunchie|hair clips?|claw clip|barrettes?)\b/i;
  return next
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part && (!hairDescription.test(part) || hairAccessory.test(part)))
    .join(', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasExplicitHairstyleLock(context, catalog, role = null) {
  if (isSpecialSubject(context.subject)) return false;
  const sourceCatalog = catalog.catalog || catalog;
  const hairstyleItems = getByKey(sourceCatalog.character, '髮型 (Hairstyle)');
  const stylingStateItems = getByKey(sourceCatalog.character, HAIR_STYLING_STATE_CATEGORY);
  const hasLock = (lockKey, items, ignoreDefault = false) => {
    const lockedId = context.locks?.[lockKey];
    const locked = lockedId ? findById(items, lockedId) : null;
    return Boolean(locked && !isNoneLikeItem(locked) && (!ignoreDefault || lockedId !== HAIR_STYLING_STATE_DEFAULT_ID));
  };

  if (context.subject.count === 2) {
    if (role === 'a') return hasLock('hairstyleAId', hairstyleItems) || hasLock('hairStylingStateAId', stylingStateItems, true);
    if (role === 'b') return hasLock('hairstyleBId', hairstyleItems) || hasLock('hairStylingStateBId', stylingStateItems, true);
    return hasLock('hairstyleAId', hairstyleItems)
      || hasLock('hairstyleBId', hairstyleItems)
      || hasLock('hairStylingStateAId', stylingStateItems, true)
      || hasLock('hairStylingStateBId', stylingStateItems, true);
  }

  return hasLock('hairstyleId', hairstyleItems) || hasLock('hairStylingStateId', stylingStateItems, true);
}

function selectedSpecialOutfitHasHairstyle(context, catalog, role = null) {
  if (isSpecialSubject(context.subject)) return false;
  const specialOutfits = getByKey(catalog.wardrobe, '特殊穿搭 (Special Outfits)');
  const shared = context.locks?.specialOutfitId ? findById(specialOutfits, context.locks.specialOutfitId) : null;
  if (shared && specialOutfitHasHairstyle(shared)) return true;

  if (context.subject.count !== 2 || !role) return false;
  const roleKey = role === 'a' ? 'specialOutfitAId' : 'specialOutfitBId';
  const roleOutfit = context.locks?.[roleKey] ? findById(specialOutfits, context.locks[roleKey]) : null;
  return specialOutfitHasHairstyle(roleOutfit);
}

export function resolvePoseComposerWardrobeSignals(context, catalog) {
  const sourceCatalog = catalog?.catalog || catalog || {};
  const wardrobe = sourceCatalog.wardrobe || {};

  const lockState = (lockKey, category) => {
    const lockedValue = context.locks?.[lockKey];
    if (!lockedValue || isRandomLockValue(lockedValue)) return 'unknown';
    const items = getByKey(wardrobe, category);
    const lockedItem = Array.isArray(lockedValue)
      ? lockedValue.map((id) => findById(items, id)).find(Boolean)
      : findById(items, lockedValue);
    if (!lockedItem) return 'unknown';
    return isNoneLikeItem(lockedItem) ? 'absent' : 'present';
  };

  const combine = (states) => {
    if (states.some((state) => state === 'present')) return 'present';
    if (states.length > 0 && states.every((state) => state === 'absent')) return 'absent';
    return 'unknown';
  };

  const dress = lockState('dressId', '連身 (Dresses)');
  const top = lockState('topId', '上身 (Tops)');
  const pants = lockState('pantsId', '褲裝 (Pants)');
  const skirt = lockState('skirtId', '裙裝 (Skirts)');
  const outerwear = lockState('outerwearId', WARDROBE_OUTERWEAR_CATEGORY);
  const outfitPreset = lockState('outfitPresetId', WARDROBE_OUTFIT_PRESET_CATEGORY);
  const specialOutfit = lockState('specialOutfitId', '特殊穿搭 (Special Outfits)');
  const eyewear = lockState('eyewearId', WARDROBE_EYEWEAR_CATEGORY);
  const bottom = combine([pants, skirt]);
  const bottomWithoutDress = dress === 'present' && bottom === 'unknown' ? 'absent' : bottom;

  return {
    pants: dress === 'present' && pants === 'unknown' ? 'absent' : pants,
    bottom: bottomWithoutDress,
    outerwear,
    eyewear,
    upperGarment: combine([top, dress, outerwear, outfitPreset, specialOutfit]),
    // A top with a hem the hands can lift: not a dress, and not 全無 on top.
    topHem: dress === 'present' ? 'absent' : top,
  };
}

function buildCharacter(context, catalog) {
  const character = [buildSubjectBase(context.subject)];
  if (context.observationCapture) return [...character, ...(context.importedCapturePerson?.character || []), capturePoseItem(context.observationCapture)];
  const poseComposerContext = context.wardrobeSignals
    ? context
    : { ...context, wardrobeSignals: resolvePoseComposerWardrobeSignals(context, catalog) };
  const previewExclusions = context.previewRerollExclusions || EMPTY_PREVIEW_REROLL_EXCLUSIONS;
  const random = context.random || Math.random;
  const sampleItem = (items) => sample(items, random);
  const actionPose = buildActionPoseItem(context);
  if (isSpecialSubject(context.subject)) {
    const hairstyleItems = getByKey(catalog.character, '髮型 (Hairstyle)');
    const hairStylingStateItems = getByKey(catalog.character, HAIR_STYLING_STATE_CATEGORY);
    const hairColorItems = getByKey(catalog.character, '髮色 (Hair Color)');
    const expressionItems = getByKey(catalog.character, CHARACTER_EXPRESSION_CATEGORY);
    const poseItems = getByKey(catalog.character, '姿勢與肢體語言 (Pose & Body Language)');
    const specialActionItems = getByKey(catalog.character, '特殊動作 (Special Actions)');

    if (isAndroidSubject(context.subject)) {
      const hairstyle = context.locks?.hairstyleId ? findById(hairstyleItems, context.locks.hairstyleId) : null;
      if (hairstyle && !isNoneLikeItem(hairstyle)) character.push(hairstyle);

      const hairStylingState = context.locks?.hairStylingStateId
        ? findById(hairStylingStateItems, context.locks.hairStylingStateId)
        : null;
      if (hairstyle && !isNoneLikeItem(hairstyle) && hairStylingState && !isNoneLikeItem(hairStylingState)) character.push(hairStylingState);

      const hairColor = context.locks?.hairColorId ? findById(hairColorItems, context.locks.hairColorId) : null;
      if (hairColor && !isNoneLikeItem(hairColor)) character.push(hairColor);
    }

    if (actionPose && !isNoneLikeItem(actionPose)) {
      character.push(actionPose);
      return character;
    }

    if (context.locks?.expressionId) {
      const expression = findById(expressionItems, context.locks.expressionId);
      if (expression && !isNoneLikeItem(expression)) character.push(expression);
    }

    const poseComposer = buildPoseComposerItem(poseComposerContext);
    if (poseComposer && !isNoneLikeItem(poseComposer)) {
      character.push(poseComposer);
      return character;
    }

    if (context.locks?.specialActionId) {
      const specialAction = findById(specialActionItems, context.locks.specialActionId);
      if (specialAction && !isNoneLikeItem(specialAction)) {
        character.push(specialAction);
        if (!isSocialShootingAction(specialAction)) return character;
      }
    }

    if (context.locks?.poseId) {
      const pose = findById(poseItems, context.locks.poseId);
      if (pose && !isNoneLikeItem(pose)) {
        character.push(pose);
        return character;
      }
    }

    return character;
  }
  const visibility = context.framing.meta.visibility;
  const isReferenceSubject = Boolean(context.subject.reference);
  let lockedArchetype = null;
  const buildDuoPoseItem = (option) => {
    if (!option) return null;
    return {
      id: `character:雙人構圖姿態-duo-pose:${option.id}`,
      zh: option.zh,
      en: option.en,
      desc: option.desc || '',
      meta: { ...(option.meta || {}), minVisibility: 'medium', tags: withTags(option.meta?.tags || []) },
    };
  };
  const buildDuoPoseBaseItem = (option) => {
    if (!option) return null;
    return {
      id: `character:雙人姿態基底-duo-pose-base:${option.id}`,
      zh: option.zh,
      en: option.en,
      desc: option.desc || '',
      meta: { ...(option.meta || {}), minVisibility: 'medium', tags: withTags(option.meta?.tags || []) },
    };
  };
  const buildDuoExpressionItem = (option) => {
    if (!option) return null;
    return {
      id: `character:雙人神情眼神-duo-expression:${option.id}`,
      zh: option.zh,
      en: option.en,
      desc: option.desc || '',
      meta: { ...(option.meta || {}), minVisibility: 'medium', tags: withTags(option.meta?.tags || []) },
    };
  };

  const lockKeyByCategory = {
    '體態 (Body Type)': 'bodyTypeId',
    '五官特徵 (Facial Features)': 'facialFeaturesId',
    '膚質特徵 (Skin Details)': 'skinDetailsId',
    '髮型 (Hairstyle)': 'hairstyleId',
    [HAIR_STYLING_STATE_CATEGORY]: 'hairStylingStateId',
    '髮色 (Hair Color)': 'hairColorId',
    [CHARACTER_EXPRESSION_CATEGORY]: 'expressionId',
    '姿勢與肢體語言 (Pose & Body Language)': 'poseId',
    '特殊動作 (Special Actions)': 'specialActionId',
  };
  const previewExclusionKeysByCategory = {
    '體態 (Body Type)': ['bodyTypeId'],
    '五官特徵 (Facial Features)': ['facialFeaturesId'],
    '膚質特徵 (Skin Details)': ['skinDetailsId'],
    '髮型 (Hairstyle)': ['hairstyleId'],
    [HAIR_STYLING_STATE_CATEGORY]: ['hairStylingStateId'],
    '髮色 (Hair Color)': ['hairColorId'],
    [CHARACTER_EXPRESSION_CATEGORY]: ['expressionId'],
    '姿勢與肢體語言 (Pose & Body Language)': ['poseId'],
    '特殊動作 (Special Actions)': ['specialActionId'],
  };

  const pickCategory = (categoryKey, locks, customPredicate = () => true, picker = sampleItem, respectVisibility = true) => {
    const categoryItems = getByKey(catalog.character, categoryKey);
    const lockedId = locks?.[lockKeyByCategory[categoryKey]];
    const lockedItem = lockedId ? findById(categoryItems, lockedId) : null;

    if (lockedItem && customPredicate(lockedItem)) {
      if (lockedItem.meta.archetype && !lockedArchetype) lockedArchetype = lockedItem.meta.archetype;
      character.push(lockedItem);
      return lockedItem;
    }

    const candidates = categoryItems.filter(
      (item) => (!respectVisibility || detailAllowed(item, context.framing))
        && !item.meta?.tags?.includes('manual_only')
        && customPredicate(item)
    );
    if (candidates.length === 0) return null;
    const shouldExcludePrevious = !lockedId || isRandomLockValue(lockedId);
    const sampleCandidates = shouldExcludePrevious
      ? previewExclusions.filterCandidates(candidates, previewExclusionKeysByCategory[categoryKey] || [])
      : candidates;
    const picked = lockedId ? findById(candidates, lockedId) || picker(sampleCandidates) : picker(sampleCandidates);
    if (picked.meta.archetype && !lockedArchetype) lockedArchetype = picked.meta.archetype;
    character.push(picked);
    return picked;
  };

  const pickPreviewAwareOption = (options, lockedId, exclusionKeys) => {
    const lockedOption = lockedId && !isRandomLockValue(lockedId)
      ? options.find((option) => option.id === lockedId) || null
      : null;
    if (lockedOption) return lockedOption;
    const candidates = options.filter((option) => !isNoneLikeItem(option));
    return sampleItem(previewExclusions.filterCandidates(candidates, exclusionKeys));
  };

  const pickHairColor = (candidates) => {
    const mainstream = candidates.filter((item) => item.meta.tags.includes('mainstream_hair_color'));
    const special = candidates.filter((item) => item.meta.tags.includes('special_hair_color'));

    if (mainstream.length > 0 && (special.length === 0 || random() < 0.88)) {
      return sampleItem(mainstream);
    }

    return sampleItem(special.length > 0 ? special : candidates);
  };

  const cloneCharacterRole = (item, role) => ({
    ...item,
    id: `${item.id}:${role}`,
    meta: { ...(item.meta || {}), characterRole: role },
  });

  const pickDistinctForRole = (categoryKey, role, lockedId, currentItems = [], picker = sampleItem, predicate = () => true) => {
    const categoryItems = getByKey(catalog.character, categoryKey);
    const locked = lockedId ? findById(categoryItems, lockedId) : null;
    if (locked && predicate(locked)) return cloneCharacterRole(locked, role);

    const candidates = categoryItems.filter(
      (item) => detailAllowed(item, context.framing) && !item.meta?.tags?.includes('optional_silence') && predicate(item)
    );
    if (candidates.length === 0) return null;

    const usedIds = new Set(currentItems.map((item) => item?.id?.split(':')[0]).filter(Boolean));
    const distinct = candidates.filter((item) => !usedIds.has(item.id));
    const picked = picker(distinct.length > 0 ? distinct : candidates);
    return picked ? cloneCharacterRole(picked, role) : null;
  };

  if (context.subject.count === 2) {
    const sharedBodyTypeId = context.locks?.bodyTypeId;
    const bodyA = pickDistinctForRole('體態 (Body Type)', 'a', context.locks?.bodyTypeAId || sharedBodyTypeId, [], sampleItem, () => true);
    const bodyB = pickDistinctForRole('體態 (Body Type)', 'b', context.locks?.bodyTypeBId || sharedBodyTypeId, sharedBodyTypeId ? [] : [bodyA], sampleItem, () => true);
    if (bodyA) character.push(bodyA);
    if (bodyB) character.push(bodyB);
  } else if (!isReferenceSubject || context.locks?.bodyTypeId) {
    pickCategory('體態 (Body Type)', context.locks, () => true, sampleItem, false);
  }

  if (context.subject.count === 1 && (context.locks?.facialFeaturesId || (!isReferenceSubject && visibilityAtLeast(visibility, 'medium')))) {
    pickCategory('五官特徵 (Facial Features)', context.locks, (item) => !lockedArchetype || !item.meta.archetype || item.meta.archetype === lockedArchetype);
  }

  if (context.subject.count === 1 && (context.locks?.skinDetailsId || (!isReferenceSubject && visibilityAtLeast(visibility, 'medium') && random() < 0.55))) {
    pickCategory('膚質特徵 (Skin Details)', context.locks);
  }

  if (context.subject.count === 2 && (visibilityAtLeast(visibility, 'medium') || context.locks?.facialFeaturesAId || context.locks?.facialFeaturesBId)) {
    const faceA = pickDistinctForRole('五官特徵 (Facial Features)', 'a', context.locks?.facialFeaturesAId, [], sampleItem);
    const faceB = pickDistinctForRole('五官特徵 (Facial Features)', 'b', context.locks?.facialFeaturesBId, [faceA], sampleItem);
    if (faceA) character.push(faceA);
    if (faceB) character.push(faceB);
  }

  if (context.subject.count === 2) {
    const sharedSkinDetailsId = context.locks?.skinDetailsId;
    const hasDuoSkinLock = Boolean(context.locks?.skinDetailsAId || context.locks?.skinDetailsBId || sharedSkinDetailsId);
    const shouldRandomizeDuoSkin = !hasDuoSkinLock && visibilityAtLeast(visibility, 'portrait') && random() < 0.45;
    const pickDuoSkin = (role, lockedId, currentItems = []) => {
      if (!lockedId && !shouldRandomizeDuoSkin) return null;
      return pickDistinctForRole('膚質特徵 (Skin Details)', role, lockedId, currentItems, sampleItem);
    };
    const skinA = pickDuoSkin('a', context.locks?.skinDetailsAId || sharedSkinDetailsId, []);
    const skinB = pickDuoSkin('b', context.locks?.skinDetailsBId || sharedSkinDetailsId, sharedSkinDetailsId ? [] : [skinA]);
    if (skinA) character.push(skinA);
    if (skinB) character.push(skinB);
  }

  const suppressSingleHair = context.subject.count === 1
    && selectedSpecialOutfitHasHairstyle(context, catalog)
    && !hasExplicitHairstyleLock(context, catalog);
  const hasIntentionalSingleHairStylingLock = Boolean(
    context.locks?.hairStylingStateId && context.locks.hairStylingStateId !== HAIR_STYLING_STATE_DEFAULT_ID
  );
  if (!suppressSingleHair && context.subject.count === 1 && (context.locks?.hairstyleId || hasIntentionalSingleHairStylingLock || context.locks?.hairColorId || (!isReferenceSubject && visibilityAtLeast(visibility, 'medium')))) {
    const hairstyle = pickCategory('髮型 (Hairstyle)', context.locks);
    if (hairstyle && !isNoneLikeItem(hairstyle)) pickCategory(HAIR_STYLING_STATE_CATEGORY, context.locks);
    pickCategory('髮色 (Hair Color)', context.locks, () => true, pickHairColor);
  }

  const hasIntentionalDuoHairStylingLock = [
    context.locks?.hairStylingStateId,
    context.locks?.hairStylingStateAId,
    context.locks?.hairStylingStateBId,
  ].some((value) => value && value !== HAIR_STYLING_STATE_DEFAULT_ID);
  if (context.subject.count === 2 && (visibilityAtLeast(visibility, 'medium') || context.locks?.hairstyleAId || context.locks?.hairstyleBId || hasIntentionalDuoHairStylingLock || context.locks?.hairColorAId || context.locks?.hairColorBId)) {
    const suppressHairA = selectedSpecialOutfitHasHairstyle(context, catalog, 'a')
      && !hasExplicitHairstyleLock(context, catalog, 'a');
    const suppressHairB = selectedSpecialOutfitHasHairstyle(context, catalog, 'b')
      && !hasExplicitHairstyleLock(context, catalog, 'b');
    const hairA = suppressHairA ? null : pickDistinctForRole('髮型 (Hairstyle)', 'a', context.locks?.hairstyleAId, [], sampleItem);
    const hairB = suppressHairB ? null : pickDistinctForRole('髮型 (Hairstyle)', 'b', context.locks?.hairstyleBId, [hairA], sampleItem);
    if (hairA) character.push(hairA);
    if (hairB) character.push(hairB);

    const sharedHairStylingStateId = context.locks?.hairStylingStateId;
    const hairStylingStateAId = context.locks?.hairStylingStateAId !== HAIR_STYLING_STATE_DEFAULT_ID
      ? context.locks?.hairStylingStateAId
      : sharedHairStylingStateId;
    const hairStylingStateBId = context.locks?.hairStylingStateBId !== HAIR_STYLING_STATE_DEFAULT_ID
      ? context.locks?.hairStylingStateBId
      : sharedHairStylingStateId;
    const stylingStateA = suppressHairA || !hairA
      ? null
      : pickDistinctForRole(HAIR_STYLING_STATE_CATEGORY, 'a', hairStylingStateAId, [], sampleItem);
    const stylingStateB = suppressHairB || !hairB
      ? null
      : pickDistinctForRole(
          HAIR_STYLING_STATE_CATEGORY,
          'b',
          hairStylingStateBId,
          hairStylingStateBId ? [] : [stylingStateA],
          sampleItem,
        );
    if (stylingStateA) character.push(stylingStateA);
    if (stylingStateB) character.push(stylingStateB);

    const hairColorA = suppressHairA ? null : pickDistinctForRole('髮色 (Hair Color)', 'a', context.locks?.hairColorAId, [], pickHairColor);
    const hairColorB = suppressHairB ? null : pickDistinctForRole('髮色 (Hair Color)', 'b', context.locks?.hairColorBId, [hairColorA], pickHairColor);
    if (hairColorA) character.push(hairColorA);
    if (hairColorB) character.push(hairColorB);
  }

  if (context.subject.count === 2) {
    if (ownsPerformance(context.duoStudio)) {
      character.push(buildDuoPoseItem({id:'directed',zh:context.duoLabel,en:context.duoDirection}));
      return character;
    }
    const duoExpressionOption = context.locks?.duoExpressionId
      ? getDuoExpressionOption(context.locks.duoExpressionId)
      : sampleNonNone(
        DUO_EXPRESSION_OPTIONS.filter((option) => option.meta?.uiHidden !== true),
        random,
      );
    const duoExpressionItem = buildDuoExpressionItem(duoExpressionOption);
    if (duoExpressionItem && !isNoneLikeItem(duoExpressionItem)) {
      character.push(duoExpressionItem);
    }
  } else if (actionPose && !isNoneLikeItem(actionPose)) {
    character.push(actionPose);
  } else {
    pickCategory(CHARACTER_EXPRESSION_CATEGORY, context.locks, (item) => expressionSupportsComposition(item, context));
  }

  if (context.subject.count > 1) {
    const duoPoseOption = pickPreviewAwareOption(DUO_POSE_OPTIONS, context.locks?.duoPoseId, ['duoPoseId']);
    const duoPoseBaseOption = pickPreviewAwareOption(DUO_POSE_BASE_OPTIONS, context.locks?.duoPoseBaseId, ['duoPoseBaseId']);
    if (context.duoDirection) {
      const existing = [duoPoseOption,duoPoseBaseOption].filter(item=>item && !isNoneLikeItem(item));
      context.duoDirection = [...existing.map(item=>item.en),context.duoDirection].join('. ');
      character.push(buildDuoPoseItem({id:'directed',zh:context.duoLabel,en:context.duoDirection}));
      context.resolvedDuoPose = duoPoseOption?.id;
      context.resolvedDuoBase = duoPoseBaseOption?.id;
      return character;
    }
    const duoPoseItem = buildDuoPoseItem(duoPoseOption);
    if (duoPoseItem && !isNoneLikeItem(duoPoseItem)) {
      character.push(duoPoseItem);
    } else {
      character.push(buildDuoPoseItem(DUO_POSE_OPTIONS[0]));
    }
    const duoPoseBaseItem = buildDuoPoseBaseItem(duoPoseBaseOption);
    if (duoPoseBaseItem && !isNoneLikeItem(duoPoseBaseItem)) {
      character.push(duoPoseBaseItem);
    }
    return character;
  }

  if (actionPose && !isNoneLikeItem(actionPose)) return character;

  const poseComposer = buildPoseComposerItem(poseComposerContext);
  if (poseComposer && !isNoneLikeItem(poseComposer)) {
    character.push(poseComposer);
    return character;
  }

  const specialAction = context.locks?.specialActionId
    ? pickCategory('特殊動作 (Special Actions)', context.locks, () => true, sampleItem, false)
    : null;
  if (specialAction && !isNoneLikeItem(specialAction) && !isSocialShootingAction(specialAction)) return character;

  // expression-pose-v2 P2 (Cooper 2026-10-19): 全無 writes no pose. Only an
  // explicitly locked legacy pose still resolves; an unset pose no longer draws
  // from the old Pose & Body Language catalog.
  if (context.locks?.poseId) {
    pickCategory('姿勢與肢體語言 (Pose & Body Language)', context.locks, () => true, sampleItem, false);
  }

  return character;
}

function isHemOverlapStyling(item) {
  return /wardrobe:上身穿法-top-styling:hem-overlap(?::[ab])?$/.test(item?.id || '');
}

// Resolve the relationship once, after fit projection, without changing either garment.
function resolveTopHemOverlap(pieces) {
  return pieces.map(item => {
    if (!isHemOverlapStyling(item)) return item;
    const role = item.meta?.wardrobeRole || '';
    const sameRole = pieces.filter(piece => (piece.meta?.wardrobeRole || '') === role && !isNoneLikeItem(piece));
    const top = sameRole.find(piece => piece.id?.startsWith('wardrobe:上身-tops:'));
    const hasBottom = sameRole.some(piece => /^wardrobe:(?:褲裝-pants|裙裝-skirts):/.test(piece.id));
    const incompatible = !top || !hasBottom || isCroppedTopItem(top) || isMinimalCoverageTop(top)
      || /\b(?:bikini|bra)\b|raised hem exposing the midriff/i.test(top.en);
    return incompatible ? { ...item, en: '' } : item;
  });
}

function resolveNewOuterwearStyling(pieces, context) {
  return pieces.map(item => {
    if (!isNewOuterwearStyling(item)) return item;
    const role = item.meta?.wardrobeRole || '';
    const sameRole = pieces.filter(piece => (piece.meta?.wardrobeRole || '') === role && !isNoneLikeItem(piece));
    const outerwear = sameRole.find(piece => piece.id?.startsWith('wardrobe:外套-outerwear:')) || null;
    const fit = sameRole.find(piece => piece.id?.startsWith('wardrobe:外套版型-outerwear-fit:'));
    const opening = sameRole.find(piece => piece.id?.startsWith('wardrobe:外套開合-outerwear-opening:'));
    const hasBottom = sameRole.some(piece => /^wardrobe:(?:褲裝-pants|裙裝-skirts):/.test(piece.id));
    return resolveOuterwearStylingSource(item, { outerwear, fit, opening, hasBottom,
      fullyClosed: isFullyClosedOpening(opening),
      handId: context.subject.count === 1 ? context.locks?.poseHandId : '' });
  });
}

function projectTopHemOverlap(pieces, context) {
  const zones = getCompositionVisibilityProjection(context)?.wardrobe?.detailZones || [];
  return zones.includes('waist') ? pieces : pieces.map(item => isHemOverlapStyling(item) ? { ...item, en: '' } : item);
}

const TOP_TIGHT_TENSION = 'subtle fabric tension across the torso';
const BOTTOM_TIGHT_TENSION = 'subtle fabric tension along the visible lower-body contours';

function projectTightFitTension(pieces, context, { recoverCloseup = false } = {}) {
  // Retaining wardrobe for continuity must not make its off-frame tension visible.
  const { bucket } = getCompositionVisibilityProjection(context);
  const zones = COMPOSITION_VISIBILITY_CONTRACT[bucket].wardrobe.detailZones;
  const projected = pieces.map(item => {
    if (!/^wardrobe:(?:上身版型-top-fit|下身版型-bottom-fit):tight(?::[ab])?$/.test(item.id)) return item;
    const upper = item.id.startsWith('wardrobe:上身');
    const role = item.meta?.wardrobeRole?.toUpperCase() || '';
    const lock = upper ? `topFit${role}Id` : `bottomFit${role}Id`;
    if (context.locks?.[lock] !== 'tight' || !zones.includes(upper ? 'upperBody' : 'waist')) return item;
    const tension = upper ? TOP_TIGHT_TENSION : BOTTOM_TIGHT_TENSION;
    return { ...item, en: `${item.en}, ${tension}` };
  });
  if (!recoverCloseup || context.subject.count !== 1) return projected;
  // The face-detail source can drop ordinary fit modifiers before derivatives
  // reframe it. Recover only this explicitly selected, newly visible detail.
  const slots = extractWardrobeSlots(pieces);
  if (context.locks?.topFitId === 'tight' && zones.includes('upperBody') && !slots.topFit
    && slots.top && !slots.top.meta?.gestureOwnedTop && !isNoneLikeItem(slots.top)) {
    projected.push(createSyntheticWardrobeModifier('上身版型-top-fit', { ...getTopFitOption('tight'), en: TOP_TIGHT_TENSION }));
  }
  if (context.locks?.bottomFitId === 'tight' && zones.includes('waist') && !slots.bottomFit
    && [slots.pants, slots.skirt].some(item => item && !isNoneLikeItem(item))) {
    projected.push(createSyntheticWardrobeModifier('下身版型-bottom-fit', { ...getBottomFitOption('tight'), en: BOTTOM_TIGHT_TENSION }));
  }
  return projected;
}

function projectSailorSeparateFit(pieces, locks = {}) {
  const roleOf = (item) => item.meta?.wardrobeRole || '';
  const hasSailorTop = (role) => pieces.some((piece) => (
    ['短袖水手服', '長袖水手服'].includes(piece.zh) && roleOf(piece) === role
  ));
  const hasSailorSkirt = (role) => pieces.some((piece) => (
    ['水手服短裙', '水手服長裙'].includes(piece.zh) && roleOf(piece) === role
  ));
  const selectedFit = (role, token, lockKey) => pieces.find((item) => (
    item?.id?.includes(token) && roleOf(item) === role
  ))?.id || (role ? '' : locks?.[lockKey] || '');
  return pieces.map((item) => {
    const role = roleOf(item);
    const sailorTopTight = hasSailorTop(role)
      && /(?:^|:)tight(?::[ab])?$/.test(selectedFit(role, 'wardrobe:上身版型-top-fit:', 'topFitId'));
    if (['短袖水手服', '長袖水手服'].includes(item.zh) && sailorTopTight) {
      return {
        ...item,
        en: item.en.replace(
          'relaxed straight-cut body draping over the waist',
          'undersized close-fitting body with a raised hem exposing the midriff'
        ),
      };
    }
    if (item?.id?.includes('wardrobe:上身穿法-top-styling:') && sailorTopTight
      && /:(?:tucked|half-tucked|untucked)(?::[ab])?$/.test(item.id)) {
      return { ...item, en: 'short undersized hem held above the waistband, midriff visible' };
    }
    if (item?.id?.includes('wardrobe:下身版型-bottom-fit:')
      && hasSailorSkirt(role)) {
      const sailorSkirtFit = {
        standard: 'balanced waistband above full pressed pleats',
        fitted: 'neat fitted waistband above full pressed pleats',
        tight: 'close-fitting waistband above full, unflattened pleats',
        wide: 'generously spread pleats with broad A-line skirt volume',
      };
      const fitId = item.id.match(/:(standard|fitted|tight|wide)(?::[ab])?$/)?.[1];
      return fitId ? { ...item, en: sailorSkirtFit[fitId] } : item;
    }
    return item;
  });
}

function buildWardrobe(context, locks, catalog) {
  const previewExclusions = context.previewRerollExclusions || EMPTY_PREVIEW_REROLL_EXCLUSIONS;
  const random = context.random || Math.random;
  const sampleItem = (items) => sample(items, random);
  const prepareSpecialOutfit = (item, role = null) => {
    const meta = { ...(item.meta || {}) };
    if (role) meta.specialOutfitRole = role;
    if (hasExplicitHairstyleLock(context, catalog, role)) {
      meta.suppressSpecialOutfitHairstyle = true;
    }
    return {
      ...item,
      id: role ? `${item.id}:${role}` : item.id,
      meta,
    };
  };
  const clonePresetForRole = (item, role) => ({
    ...item,
    id: `${item.id}:${role}`,
    meta: { ...(item.meta || {}), outfitRole: role },
  });
  const cloneWardrobePieceForRole = (item, role, layerSlot) => ({
    ...item,
    id: `${item.id}:${role}`,
    meta: { ...(item.meta || {}), wardrobeRole: role, layerSlot },
  });
  const presetPieces = [];
  const specialOutfitPieces = [];
  const pickResolvedLockItem = (items, lockedValue, { excludeIds = [], previousSelectionKeys = [] } = {}) => {
    if (!lockedValue) return null;
    if (isRandomLockValue(lockedValue)) {
      const excluded = new Set(excludeIds.filter(Boolean));
      previewExclusions.getIds(previousSelectionKeys).forEach((id) => excluded.add(id));
      const candidates = items.filter((item) => !isNoneLikeItem(item) && !excluded.has(item.id) && wardrobeFitsLocation(item, context.location));
      const fallbackCandidates = items.filter((item) => !isNoneLikeItem(item) && wardrobeFitsLocation(item, context.location));
      return sampleItem(candidates.length > 0 ? candidates : fallbackCandidates);
    }
    return findById(items, lockedValue);
  };

  if (context.subject.count === 2 && (locks.specialOutfitAId || locks.specialOutfitBId)) {
    const specialOutfits = catalog.flatCatalog.specialOutfits;
    const explicitSpecialB = locks.specialOutfitBId && !isRandomLockValue(locks.specialOutfitBId)
      ? findById(specialOutfits, locks.specialOutfitBId)
      : null;
    const specialA = pickResolvedLockItem(specialOutfits, locks.specialOutfitAId, {
      excludeIds: explicitSpecialB && !isNoneLikeItem(explicitSpecialB) ? [explicitSpecialB.id] : [],
      previousSelectionKeys: ['specialOutfitAId'],
    });
    const specialB = pickResolvedLockItem(specialOutfits, locks.specialOutfitBId, {
      excludeIds: specialA && !isNoneLikeItem(specialA) ? [specialA.id] : [],
      previousSelectionKeys: ['specialOutfitBId'],
    });
    if (specialA && !isNoneLikeItem(specialA)) specialOutfitPieces.push(prepareSpecialOutfit(specialA, 'a'));
    if (specialB && !isNoneLikeItem(specialB)) specialOutfitPieces.push(prepareSpecialOutfit(specialB, 'b'));
  } else {
    const specialOutfit = pickResolvedLockItem(catalog.flatCatalog.specialOutfits, locks.specialOutfitId, {
      previousSelectionKeys: ['specialOutfitId'],
    });
    if (specialOutfit && !isNoneLikeItem(specialOutfit)) specialOutfitPieces.push(prepareSpecialOutfit(specialOutfit));
  }

  const specialOutfitRoles = new Set(
    specialOutfitPieces
      .map((piece) => piece.meta?.specialOutfitRole)
      .filter(Boolean)
  );
  const hasSharedSpecialOutfit = specialOutfitPieces.some((piece) => !piece.meta?.specialOutfitRole);
  const isSpecialOutfitRole = (role) => context.subject.count === 2 && specialOutfitRoles.has(role);

  if (
    specialOutfitPieces.length > 0 &&
    (context.subject.count !== 2 || hasSharedSpecialOutfit || specialOutfitRoles.size === 2)
  ) {
    return specialOutfitPieces;
  }

  if (context.subject.count === 2 && (locks.outfitPresetAId || locks.outfitPresetBId)) {
    const presets = catalog.flatCatalog.outfitPresets;
    const explicitPresetB = locks.outfitPresetBId && !isRandomLockValue(locks.outfitPresetBId)
      ? findById(presets, locks.outfitPresetBId)
      : null;
    const presetA = pickResolvedLockItem(presets, locks.outfitPresetAId, {
      excludeIds: explicitPresetB && !isNoneLikeItem(explicitPresetB) ? [explicitPresetB.id] : [],
      previousSelectionKeys: ['outfitPresetAId'],
    });
    const presetB = pickResolvedLockItem(presets, locks.outfitPresetBId, {
      excludeIds: presetA && !isNoneLikeItem(presetA) ? [presetA.id] : [],
      previousSelectionKeys: ['outfitPresetBId'],
    });
    const presetAIsNone = isNoneLikeItem(presetA);
    const presetBIsNone = isNoneLikeItem(presetB);
    const hasRolePreset = (presetA && !presetAIsNone) || (presetB && !presetBIsNone);

    if (hasRolePreset) {
      const randomDistinctPreset = (excludeId, previousSelectionKeys = []) => {
        const candidates = presets.filter((item) => !isNoneLikeItem(item) && item.id !== excludeId);
        const previewCandidates = previewExclusions.filterCandidates(candidates, previousSelectionKeys);
        return sampleItem(previewCandidates.length > 0 ? previewCandidates : candidates.length > 0 ? candidates : presets);
      };

      const resolvedA = presetAIsNone ? null : presetA || (!locks.outfitPresetAId && presetB && !presetBIsNone ? randomDistinctPreset(presetB.id, ['outfitPresetAId']) : null);
      const resolvedB = presetBIsNone ? null : presetB || (!locks.outfitPresetBId && resolvedA ? randomDistinctPreset(resolvedA.id, ['outfitPresetBId']) : null);

      presetPieces.push(...[
        resolvedA && !isSpecialOutfitRole('a') ? clonePresetForRole(resolvedA, 'a') : null,
        resolvedB && !isSpecialOutfitRole('b') ? clonePresetForRole(resolvedB, 'b') : null,
      ].filter(Boolean));
    }
  }

  const outfitPreset = pickResolvedLockItem(catalog.flatCatalog.outfitPresets, locks.outfitPresetId, {
    previousSelectionKeys: ['outfitPresetId'],
  });
  if (outfitPreset && !isNoneLikeItem(outfitPreset)) {
    presetPieces.push(outfitPreset);
  }

  const pieces = [];
  const visibility = context.framing.meta.visibility;
  const categoryLockMap = {
    '上身 (Tops)': 'topId',
    '上身圖案 (Top Surface Design)': 'topPatternId',
    '連身 (Dresses)': 'dressId',
    '褲裝 (Pants)': 'pantsId',
    '裙裝 (Skirts)': 'skirtId',
    '下身圖案 (Bottom Surface Design)': 'bottomPatternId',
    '襪類 (Legwear)': 'legwearId',
    [WARDROBE_OUTERWEAR_CATEGORY]: 'outerwearId',
    [WARDROBE_OUTERWEAR_FIT_CATEGORY]: 'outerwearFitId',
    '外套圖案 (Outerwear Surface Design)': 'outerwearPatternId',
    [WARDROBE_OUTERWEAR_OPENING_CATEGORY]: 'outerwearOpeningId',
    '外套穿法 (Outerwear Styling)': 'outerwearStylingId',
    '鞋款 (Shoes)': 'shoesId',
    '頭部配件 (Head Accessories)': 'headAccessoryId',
    [WARDROBE_EYEWEAR_CATEGORY]: 'eyewearId',
    [WARDROBE_EYEWEAR_COLOR_CATEGORY]: 'eyewearColorId',
    [WARDROBE_EYEWEAR_PLACEMENT_CATEGORY]: 'eyewearPlacementId',
    '耳環 (Earrings)': 'earringsId',
    '鼻部穿孔 (Nose Piercings)': 'nosePiercingId',
    '唇部穿孔 (Lip Piercings)': 'lipPiercingId',
    '頸部 (Neck Accessories)': 'neckAccessoryId',
    '腰部配件 (Waist Accessories)': 'waistAccessoryId',
  };

  const addPiece = (item) => {
    if (!item || pieces.some((piece) => piece.id === item.id)) return;
    pieces.push(item);
  };
  specialOutfitPieces.forEach(addPiece);
  presetPieces.forEach(addPiece);
  const hasOutfitPresetPiece = presetPieces.length > 0;
  const hasDuoLayerLock = context.subject.count === 2 && [
    'legwearAId',
    'outerwearAId',
    'outerwearAFitId',
    'outerwearAPatternId',
    'outerwearAOpeningId',
    'outerwearAStylingId',
    'shoesAId',
    'legwearBId',
    'outerwearBId',
    'outerwearBFitId',
    'outerwearBPatternId',
    'outerwearBOpeningId',
    'outerwearBStylingId',
    'shoesBId',
  ].some((key) => Boolean(locks?.[key]));
  const isActiveAccessoryColorLock = (key) => {
    const color = getGarmentColorOption(locks?.[key]);
    return Boolean(color && !isNoneLikeItem(color));
  };
  const hasDuoAccessoryLock = context.subject.count === 2 && [
    'headphonesAId', 'headphonesAColorId', 'faceCoveringAId', 'faceCoveringAColorId',
    'headAccessoryAId',
    'headAccessoryAColorId',
    'eyewearAId',
    'eyewearAColorId',
    'eyewearAPlacementId',
    'earringsAId',
    'neckAccessoryAId',
    'waistAccessoryAId',
    'headphonesBId', 'headphonesBColorId', 'faceCoveringBId', 'faceCoveringBColorId',
    'headAccessoryBId',
    'headAccessoryBColorId',
    'eyewearBId',
    'eyewearBColorId',
    'eyewearBPlacementId',
    'earringsBId',
    'neckAccessoryBId',
    'waistAccessoryBId',
  ].some((key) => ['headAccessoryAColorId', 'headAccessoryBColorId', 'headphonesAColorId', 'headphonesBColorId', 'faceCoveringAColorId', 'faceCoveringBColorId'].includes(key)
    ? isActiveAccessoryColorLock(key)
    : /^(headphones|faceCovering)/.test(key) ? locks?.[key] === '' || isConcreteAccessory(locks?.[key]) : Boolean(locks?.[key]));
  const hasSingleHeadAccessoryColorLock = context.subject.count !== 2
    && !locks?.headAccessoryId
    && Boolean(getGarmentColorOption(locks?.headAccessoryColorId))
    && !isNoneLikeItem(getGarmentColorOption(locks?.headAccessoryColorId));
  const duplicatesPlacedPiece = (item) => {
    const core = accessoryCorePhrase(item);
    return Boolean(core) && pieces.some((piece) => piece !== item && String(piece?.en || '').toLowerCase().includes(core));
  };
  const wearerSettings = role => {
    const person = context.resolvedJewelry?.[role];
    if (!person?.shared) return person;
    for (const [field,value] of Object.entries(person.shared)) {
      if (value !== 'random') continue;
      const pool = field==='color' ? SHARED_COLOR_OPTIONS.filter(c=>c.id!=='none') : jewelryOptions[field];
      if (Array.isArray(pool)) person.shared[field] = sampleItem(pool).id;
    }
    return person;
  };
  const layerCache = new Map();
  const customizedLayers = (role,items,kind) => {
    const person = wearerSettings(role);
    const waist = kind==='waistAccessory';
    const slots = waist ? waistSlots : neckSlots;
    if (!slots.some(k=>person?.[k])) return;
    const key = role + kind;
    if (layerCache.has(key)) return layerCache.get(key);
    const suffix = role === 'single' ? '' : ':' + role.toLowerCase();
    const neckCovered = pieces.some(p=>['wardrobe:上身-tops:高領針織上衣:11',
      'wardrobe:上身-tops:高領連身上衣:12','wardrobe:上身-tops:維多利亞高領蕾絲襯衫:24',
      'wardrobe:頭部配件-head-accessories:耳罩式耳機-掛在脖子上:2'].some(id=>p.id===id+suffix));
    const blocked = neckCovered ? ['neck1'] : [];
    const {piece,result} = resolveLayers(person,items,random,SHARED_COLOR_OPTIONS.filter(c=>c.id!=='none'),
      slots,waist ? waistCatalog(items) : neckCatalog(items),blocked);
    for (const slot of slots) if (result[slot]) {
      context.resolvedJewelry[role][slot] = {...person[slot],...result[slot]};
    }
    layerCache.set(key,piece || null);
    return piece || null;
  };
  const customizedEars = (role, items) => {
    const person = wearerSettings(role);
    if (!person?.left && !person?.right) return;
    const {piece,result} = resolveEars(person, items, random, SHARED_COLOR_OPTIONS.filter(c=>c.id !== 'none'));

    for (const side of ['left','right']) {
      if (result[side]) context.resolvedJewelry[role][side] = {...person[side],...result[side]};
    }
    const cups = 'wardrobe:頭部配件-head-accessories:耳罩式耳機-戴在頭上:1';
    const suffix = role === 'single' ? '' : ':' + role.toLowerCase();
    return pieces.some(item=>item.id===cups+suffix) ? null : piece || null;
  };
  const maybePick = (categoryKey, probability = 1, extraPredicate = () => true, { allowNoneWhenUnlocked = false } = {}) => {
    const lockKey = categoryLockMap[categoryKey];
    const categoryItems = getByKey(catalog.catalog.wardrobe, categoryKey);
    const lockedValue = locks?.[lockKey];

    if (categoryKey === '腰部配件 (Waist Accessories)') {
      if (context.subject.count === 2 && ['A','B'].some(r=>waistSlots.some(k=>context.rawLocks?.jewelry?.[r]?.[k]))) return null;
      const piece = context.subject.count===2 ? undefined : customizedLayers('single',categoryItems,'waistAccessory');
      if (piece !== undefined) {
        if (piece) addPiece(piece);
        return piece;
      }
    }
    if (categoryKey === '頸部 (Neck Accessories)') {
      if (context.subject.count === 2 && ['A','B'].some(r=>neckSlots.some(k=>context.rawLocks?.jewelry?.[r]?.[k]))) return null;
      const piece = context.subject.count===2 ? undefined : customizedLayers('single',categoryItems,'neckAccessory');
      if (piece !== undefined) {
        if (piece) addPiece(piece);
        return piece;
      }
    }
    if (categoryKey === '耳環 (Earrings)') {
      if (context.subject.count === 2 && ['A','B'].some(r=>context.rawLocks?.jewelry?.[r]?.left || context.rawLocks?.jewelry?.[r]?.right)) return null;
      const earrings = context.subject.count === 2 ? undefined : customizedEars('single', categoryItems);
      if (earrings !== undefined) {
        if (earrings) addPiece(earrings);
        return earrings;
      }
    }
    if (Array.isArray(lockedValue) && lockedValue.length > 0) {
      const lockedItems = lockedValue.map((id) => findById(categoryItems, id)).filter(Boolean);
      const noneItem = lockedItems.find((item) => isNoneLikeItem(item));
      if (noneItem) {
        addPiece(noneItem);
        return [noneItem];
      }
      lockedItems.forEach(addPiece);
      return lockedItems;
    }

    const lockedItem = lockedValue ? findById(categoryItems, lockedValue) : null;

    if (lockedItem) {
      addPiece(lockedItem);
      return lockedItem;
    }

    if (random() > probability) return null;

    const candidates = categoryItems.filter(
      (item) =>
        !newEarring(item.id) && !newNeck(item.id) && !newWaist(item.id) &&
        !isFullyClosedOpening(item) &&
        item.meta?.randomEligible !== false &&
        item.id !== LACE_BLINDFOLD_ID &&
        !item.meta?.tags?.includes('optional_silence') &&
        (allowNoneWhenUnlocked || !isNoneLikeItem(item)) &&
        wardrobeFitsLocation(item, context.location) &&
        extraPredicate(item)
    );
    if (candidates.length === 0) return null;
    let picked = sampleItem(candidates);
    // Random accessory dedupe (Cooper 2026-10-23): an accessory the outfit already names (a preset's
    // choker or belt) is drawn again from the rest. The extra draw happens only in that case, so every
    // other result keeps its random stream.
    if (ACCESSORY_DEDUPE_CATEGORIES.has(categoryKey) && duplicatesPlacedPiece(picked)) {
      const others = candidates.filter((item) => !duplicatesPlacedPiece(item));
      if (others.length === 0) return null;
      picked = sampleItem(others);
    }
    // Leave historical ID selection intact. Hidden menu positions yield no jewelry.
    if (historicalNeckOnly(picked.id)) return null;
    addPiece(picked);
    return picked;
  };
  const addRoleLockedPiece = (categoryKey, lockKey, role, layerSlot) => {
    if (isSpecialOutfitRole(role)) return null;
    const categoryItems = getByKey(catalog.catalog.wardrobe, categoryKey);
    if (['earrings','neckAccessory','waistAccessory'].includes(layerSlot)) {
      const piece = layerSlot === 'earrings' ? customizedEars(role.toUpperCase(), categoryItems)
        : customizedLayers(role.toUpperCase(),categoryItems,layerSlot);
      if (piece !== undefined) {
        if (!piece) return null;
        const cloned = cloneWardrobePieceForRole(piece,role,layerSlot);
        addPiece(cloned);
        return cloned;
      }
    }
    const lockedValue = locks?.[lockKey];
    if (!lockedValue) return null;
    const lockedItem = findById(categoryItems, lockedValue);
    if (!lockedItem) return null;
    const clonedItem = cloneWardrobePieceForRole(lockedItem, role, layerSlot);
    addPiece(clonedItem);
    return clonedItem;
  };
  for (const suffix of context.subject.count === 2 ? ['A', 'B'] : ['']) {
    const role = suffix.toLowerCase();
    if (suffix && isSpecialOutfitRole(role)) continue;
    if (!suffix && specialOutfitPieces.length) continue;
    for (const [slot, category] of Object.entries(ACCESSORY_CATEGORIES)) {
      const key = `${slot}${suffix}Id`;
      const items = getByKey(catalog.catalog.wardrobe, category);
      const locked = locks[key] ? findById(items, locks[key]) : null;
      const compatible = (item) => {
        if (slot === 'headphones') return !(isHeadWornAudio(item) && blocksHeadWornAudio(locks[`headAccessory${suffix}Id`]));
        return suffix || !['nosePiercingId', 'lipPiercingId'].some((k) => isConcreteAccessory(locks[k]));
      };
      const candidates = items.filter((item) => !isNoneLikeItem(item) && compatible(item));
      const colorLock = locks[`${slot}${suffix}ColorId`];
      const colorSelected = colorLock && colorLock !== 'none';
      const probability = colorSelected ? 1 : slot === 'headphones' ? 0.16 : 0.08;
      const item = locked || (!locks[key] && candidates.length && random() < probability ? sampleItem(candidates) : null);
      if (!item || isNoneLikeItem(item)) continue;
      const color = colorLock === '' ? sampleNonNone(SHARED_COLOR_OPTIONS, random) : getGarmentColorOption(colorLock);
      const colored = color && !isNoneLikeItem(color) ? { ...item, en: buildHeadAccessoryPrompt(item, color), meta: { ...item.meta, accessoryColorId: color.id } } : item;
      addPiece(suffix ? cloneWardrobePieceForRole(colored, role, slot) : colored);
    }
  }
  const compatibleHeadAccessory = (item, role = '') => !blocksHeadWornAudio(item) || !pieces.some((piece) => piece.meta?.accessorySlot === 'headphones' && (piece.meta?.wardrobeRole || '') === role && isHeadWornAudio(piece));
  // Facial piercings are opt-in and do not consume randomness when unselected.
  if (context.subject.count === 1) {
    for (const category of ['鼻部穿孔 (Nose Piercings)', '唇部穿孔 (Lip Piercings)']) {
      const item = findById(getByKey(catalog.catalog.wardrobe, category), locks?.[categoryLockMap[category]]);
      if (item && !isNoneLikeItem(item)) addPiece(item);
    }
  }
  if (locks?.waistAccessoryId || (context.subject.count===1 && waistSlots.some(k=>context.rawLocks?.jewelry?.single?.[k]))) {
    maybePick('腰部配件 (Waist Accessories)', 1, () => true, { allowNoneWhenUnlocked: true });
  }
  if (context.subject.count === 2) {
    addRoleLockedPiece('腰部配件 (Waist Accessories)', 'waistAccessoryAId', 'a', 'waistAccessory');
    addRoleLockedPiece('腰部配件 (Waist Accessories)', 'waistAccessoryBId', 'b', 'waistAccessory');
  }
  const ensureRoleHeadAccessoryForColor = (role, itemKey, colorKey) => {
    if (isSpecialOutfitRole(role)) return null;
    const color = getGarmentColorOption(locks?.[colorKey]);
    if (locks?.[itemKey]) return null;
    const colorActive = color && !isNoneLikeItem(color);
    if (!colorActive && (!hasDuoAccessoryLock || random() > 0.28)) return null;
    const candidates = getByKey(catalog.catalog.wardrobe, '頭部配件 (Head Accessories)').filter(
      (item) => !isNoneLikeItem(item) && wardrobeFitsLocation(item, context.location) && compatibleHeadAccessory(item, role)
    );
    if (candidates.length === 0) return null;
    const picked = sampleItem(previewExclusions.filterCandidates(candidates, [itemKey]));
    const clonedItem = cloneWardrobePieceForRole(picked, role, 'headAccessory');
    addPiece(clonedItem);
    return clonedItem;
  };

  const dressItems = getByKey(catalog.catalog.wardrobe, '連身 (Dresses)');
  const topItems = getByKey(catalog.catalog.wardrobe, '上身 (Tops)');
  const pantsItems = getByKey(catalog.catalog.wardrobe, '褲裝 (Pants)');
  const skirtItems = getByKey(catalog.catalog.wardrobe, '裙裝 (Skirts)');
  const resolveLockState = (items, lockedValue) => {
    const isExplicitRandom = isRandomLockValue(lockedValue);
    const lockedItem = Array.isArray(lockedValue)
      ? lockedValue.map((id) => findById(items, id)).find(Boolean)
      : (lockedValue && !isExplicitRandom ? findById(items, lockedValue) : null);
    return {
      lockedItem,
      isExplicitRandom,
      isExplicitNone: Boolean(lockedItem && isNoneLikeItem(lockedItem)),
      specifiedItem: lockedItem && !isNoneLikeItem(lockedItem) ? lockedItem : null,
    };
  };
  const outfitPresetState = resolveLockState(catalog.flatCatalog.outfitPresets, locks?.outfitPresetId);
  const dressState = resolveLockState(dressItems, locks?.dressId);
  const topState = resolveLockState(topItems, locks?.topId);
  const pantsState = resolveLockState(pantsItems, locks?.pantsId);
  const skirtState = resolveLockState(skirtItems, locks?.skirtId);
  const duoRoleWardrobeKeys = [
    'topAId',
    'topBId',
    'topFitAId',
    'topFitBId',
    'topStylingAId',
    'topStylingBId',
    'topBottomPaletteAId',
    'topBottomPaletteBId',
    'topAColorId',
    'topBColorId',
    'topAPatternId',
    'topBPatternId',
    'dressAId',
    'dressBId',
    'dressAColorId',
    'dressBColorId',
    'pantsAId',
    'pantsBId',
    'skirtAId',
    'skirtBId',
    'bottomFitAId',
    'bottomFitBId',
    'bottomRiseAId',
    'bottomRiseBId',
    'bottomAColorId',
    'bottomBColorId',
    'bottomAPatternId',
    'bottomBPatternId',
  ];
  const sharedMainWardrobeKeys = [
    'topId',
    'topFitId',
    'topStylingId',
    'topBottomPaletteId',
    'topColorId',
    'topPatternId',
    'dressId',
    'dressColorId',
    'pantsId',
    'skirtId',
    'bottomFitId',
    'bottomRiseId',
    'bottomColorId',
    'bottomPatternId',
  ];
  const hasDuoRoleWardrobeLock = context.subject.count === 2 && duoRoleWardrobeKeys.some((key) => Boolean(locks?.[key]));
  const hasSharedMainWardrobeLock = sharedMainWardrobeKeys.some((key) => Boolean(locks?.[key]));
  const useDuoRoleWardrobe = context.subject.count === 2 && (
    hasDuoRoleWardrobeLock ||
    !hasSharedMainWardrobeLock ||
    specialOutfitRoles.size > 0
  );
  const pickRandomWardrobeItem = (items, { allowNone = false, predicate = () => true, previousSelectionKeys = [] } = {}) => {
    const candidates = items.filter(
      (item) => (allowNone || !isNoneLikeItem(item)) && wardrobeFitsLocation(item, context.location) && predicate(item)
    );
    if (candidates.length === 0) return null;
    const picked = sampleItem(previewExclusions.filterCandidates(candidates, previousSelectionKeys));
    addPiece(picked);
    return picked;
  };

  let topPiece = null;
  let dressPiece = null;
  let hasBottomPiece = false;

  const firstSpecifiedMainLayer = (outfitPresetState.specifiedItem || outfitPresetState.isExplicitRandom)
    ? 'outfit'
    : (dressState.specifiedItem || dressState.isExplicitRandom)
      ? 'dress'
      : topState.specifiedItem
        ? 'top'
        : pantsState.specifiedItem
          ? 'pants'
          : skirtState.specifiedItem
            ? 'skirt'
            : null;

  const ensureTopPiece = () => {
    if (topPiece && !isNoneLikeItem(topPiece)) return topPiece;
    if (topState.isExplicitNone) {
      topPiece = null;
      return null;
    }
    if (topState.specifiedItem) {
      topPiece = topState.specifiedItem;
      addPiece(topPiece);
      return topPiece;
    }
    topPiece = pickRandomWardrobeItem(topItems, { previousSelectionKeys: ['topId'] });
    return topPiece;
  };

  const ensureBottomPiece = () => {
    if (hasBottomPiece) return true;

    if (pantsState.specifiedItem) {
      addPiece(pantsState.specifiedItem);
      hasBottomPiece = true;
      return true;
    }

    if (skirtState.specifiedItem) {
      addPiece(skirtState.specifiedItem);
      hasBottomPiece = true;
      return true;
    }

    const randomPants = pantsState.isExplicitNone
      ? null
      : pickRandomWardrobeItem(pantsItems, { allowNone: true, previousSelectionKeys: ['pantsId'] });
    if (randomPants && !isNoneLikeItem(randomPants)) {
      hasBottomPiece = true;
      return true;
    }

    if (skirtState.isExplicitNone) {
      hasBottomPiece = false;
      return false;
    }

    const forcedSkirt = pickRandomWardrobeItem(skirtItems, { previousSelectionKeys: ['skirtId'] });
    hasBottomPiece = Boolean(forcedSkirt && !isNoneLikeItem(forcedSkirt));
    return hasBottomPiece;
  };

  const resolveWardrobeModifier = (lockedValue, options, getOption, token, { allowNoneWhenUnlocked = true } = {}) => {
    const lockedOption = lockedValue ? getOption(lockedValue) : null;
    if (lockedOption) {
      return isNoneLikeItem(lockedOption) ? null : createSyntheticWardrobeModifier(token, lockedOption);
    }

    const candidates = options.filter((option) => option.meta?.randomEligible !== false && (allowNoneWhenUnlocked || !isNoneLikeItem(option)));
    if (candidates.length === 0) return null;
    const pickedOption = sampleItem(candidates);
    return pickedOption && !isNoneLikeItem(pickedOption)
      ? createSyntheticWardrobeModifier(token, pickedOption)
      : null;
  };

  const addRoleModifier = (lockedValue, options, getOption, token, role, layerSlot) => {
    const modifier = resolveWardrobeModifier(lockedValue, options, getOption, token);
    if (!modifier) return null;
    const clonedModifier = cloneWardrobePieceForRole(modifier, role, layerSlot);
    addPiece(clonedModifier);
    return clonedModifier;
  };

  const duoRoleMainPickedIds = {
    dress: new Set(),
    top: new Set(),
    pants: new Set(),
    skirt: new Set(),
  };
  const rememberRoleMainWardrobeItem = (item, layerSlot) => {
    if (!duoRoleMainPickedIds[layerSlot] || !item || isNoneLikeItem(item)) return;
    const baseId = getBaseWardrobeItemId(item);
    if (baseId) duoRoleMainPickedIds[layerSlot].add(baseId);
  };
  const roleMainWardrobeSelectionKeys = {
    a: {
      dress: 'dressAId',
      top: 'topAId',
      pants: 'pantsAId',
      skirt: 'skirtAId',
    },
    b: {
      dress: 'dressBId',
      top: 'topBId',
      pants: 'pantsBId',
      skirt: 'skirtBId',
    },
  };

  const pickRoleWardrobeItem = (items, role, layerSlot, { allowNone = false, excludeBaseIds = duoRoleMainPickedIds[layerSlot] } = {}) => {
    const candidates = items.filter((item) => item.meta?.randomEligible !== false
      && (allowNone || !isNoneLikeItem(item)) && wardrobeFitsLocation(item, context.location));
    if (candidates.length === 0) return null;
    const previousSelectionKeys = [roleMainWardrobeSelectionKeys[role]?.[layerSlot]].filter(Boolean);
    const previousSelectionIds = previewExclusions.getIds(previousSelectionKeys);
    const distinctCandidates = candidates.filter((item) => {
      if (isNoneLikeItem(item)) return true;
      const baseId = getBaseWardrobeItemId(item);
      return !excludeBaseIds?.has(baseId) && !previousSelectionIds.has(baseId);
    });
    const picked = sampleItem(distinctCandidates.length > 0 ? distinctCandidates : candidates);
    const clonedItem = cloneWardrobePieceForRole(picked, role, layerSlot);
    addPiece(clonedItem);
    rememberRoleMainWardrobeItem(clonedItem, layerSlot);
    return clonedItem;
  };

  const addLockedRoleWardrobeItem = (items, lockedValue, role, layerSlot) => {
    const lockedItem = lockedValue ? findById(items, lockedValue) : null;
    if (!lockedItem) return null;
    const clonedItem = cloneWardrobePieceForRole(lockedItem, role, layerSlot);
    addPiece(clonedItem);
    rememberRoleMainWardrobeItem(clonedItem, layerSlot);
    return clonedItem;
  };

  const addRolePattern = (items, lockedValue, role, layerSlot, probability) => {
    const lockedItem = lockedValue ? findById(items, lockedValue) : null;
    if (lockedItem) {
      if (isNoneLikeItem(lockedItem)) return null;
      const clonedItem = cloneWardrobePieceForRole(lockedItem, role, layerSlot);
      addPiece(clonedItem);
      return clonedItem;
    }
    if (random() > probability) return null;
    return pickRoleWardrobeItem(items, role, layerSlot, { allowNone: false });
  };

  if (useDuoRoleWardrobe) {
    const topPatternItems = getByKey(catalog.catalog.wardrobe, '上身圖案 (Top Surface Design)');
    const bottomPatternItems = getByKey(catalog.catalog.wardrobe, '下身圖案 (Bottom Surface Design)');
    const roleConfigs = [
      {
        role: 'a',
        presetId: locks?.outfitPresetAId,
        dressId: locks?.dressAId,
        topId: locks?.topAId,
        pantsId: locks?.pantsAId,
        skirtId: locks?.skirtAId,
        topFitId: locks?.topFitAId,
        topStylingId: locks?.topStylingAId,
        topPatternId: locks?.topAPatternId,
        bottomFitId: locks?.bottomFitAId,
        bottomRiseId: locks?.bottomRiseAId,
        bottomPatternId: locks?.bottomAPatternId,
      },
      {
        role: 'b',
        presetId: locks?.outfitPresetBId,
        dressId: locks?.dressBId,
        topId: locks?.topBId,
        pantsId: locks?.pantsBId,
        skirtId: locks?.skirtBId,
        topFitId: locks?.topFitBId,
        topStylingId: locks?.topStylingBId,
        topPatternId: locks?.topBPatternId,
        bottomFitId: locks?.bottomFitBId,
        bottomRiseId: locks?.bottomRiseBId,
        bottomPatternId: locks?.bottomBPatternId,
      },
    ];

    roleConfigs.forEach((config) => {
      if (isSpecialOutfitRole(config.role)) return;
      [
        [dressItems, config.dressId, 'dress'],
        [topItems, config.topId, 'top'],
        [pantsItems, config.pantsId, 'pants'],
        [skirtItems, config.skirtId, 'skirt'],
      ].forEach(([items, lockedValue, layerSlot]) => {
        const lockedItem = lockedValue ? findById(items, lockedValue) : null;
        rememberRoleMainWardrobeItem(lockedItem, layerSlot);
      });
    });

    roleConfigs.forEach((config) => {
      if (isSpecialOutfitRole(config.role)) return;
      const presetRoleState = resolveLockState(catalog.flatCatalog.outfitPresets, config.presetId);
      if (presetRoleState.specifiedItem || presetRoleState.isExplicitRandom) return;

      const dressRoleState = resolveLockState(dressItems, config.dressId);
      const topRoleState = resolveLockState(topItems, config.topId);
      const pantsRoleState = resolveLockState(pantsItems, config.pantsId);
      const skirtRoleState = resolveLockState(skirtItems, config.skirtId);
      const firstSpecifiedRoleLayer = (dressRoleState.specifiedItem || dressRoleState.isExplicitRandom)
        ? 'dress'
        : topRoleState.specifiedItem
          ? 'top'
          : pantsRoleState.specifiedItem
            ? 'pants'
            : skirtRoleState.specifiedItem
              ? 'skirt'
              : null;

      let roleHasTop = false;
      let roleHasDress = false;
      let roleHasBottom = false;

      const ensureRoleTop = () => {
        if (roleHasTop) return true;
        if (topRoleState.specifiedItem) {
          addLockedRoleWardrobeItem(topItems, config.topId, config.role, 'top');
          roleHasTop = true;
          return true;
        }
        const randomTop = topRoleState.isExplicitNone ? null : pickRoleWardrobeItem(topItems, config.role, 'top');
        roleHasTop = Boolean(randomTop && !isNoneLikeItem(randomTop));
        return roleHasTop;
      };

      const ensureRoleBottom = () => {
        if (roleHasBottom) return true;
        if (pantsRoleState.specifiedItem) {
          addLockedRoleWardrobeItem(pantsItems, config.pantsId, config.role, 'pants');
          roleHasBottom = true;
          return true;
        }

        if (skirtRoleState.specifiedItem) {
          addLockedRoleWardrobeItem(skirtItems, config.skirtId, config.role, 'skirt');
          roleHasBottom = true;
          return true;
        }

        const randomPants = pantsRoleState.isExplicitNone
          ? null
          : pickRoleWardrobeItem(pantsItems, config.role, 'pants', { allowNone: true });
        if (randomPants && !isNoneLikeItem(randomPants)) {
          roleHasBottom = true;
          return true;
        }

        if (skirtRoleState.isExplicitNone) {
          roleHasBottom = false;
          return false;
        }

        const forcedSkirt = pickRoleWardrobeItem(skirtItems, config.role, 'skirt');
        roleHasBottom = Boolean(forcedSkirt && !isNoneLikeItem(forcedSkirt));
        return roleHasBottom;
      };

      if (firstSpecifiedRoleLayer === 'dress') {
        if (dressRoleState.isExplicitRandom) {
          pickRoleWardrobeItem(dressItems, config.role, 'dress');
        } else {
          addLockedRoleWardrobeItem(dressItems, config.dressId, config.role, 'dress');
        }
        roleHasDress = true;
      } else if (firstSpecifiedRoleLayer === 'top') {
        ensureRoleTop();
        ensureRoleBottom();
      } else if (firstSpecifiedRoleLayer === 'pants') {
        ensureRoleTop();
        addLockedRoleWardrobeItem(pantsItems, config.pantsId, config.role, 'pants');
        roleHasBottom = true;
      } else if (firstSpecifiedRoleLayer === 'skirt') {
        ensureRoleTop();
        addLockedRoleWardrobeItem(skirtItems, config.skirtId, config.role, 'skirt');
        roleHasBottom = true;
      } else {
        const randomDress = dressRoleState.isExplicitNone ? null : pickRoleWardrobeItem(dressItems, config.role, 'dress');
        if (randomDress && !isNoneLikeItem(randomDress)) {
          roleHasDress = true;
        } else {
          ensureRoleTop();
          ensureRoleBottom();
        }
      }

      if (!roleHasDress && roleHasTop) {
        addRoleModifier(config.topFitId, TOP_FIT_OPTIONS, getTopFitOption, '上身版型-top-fit', config.role, 'topFit');
        addRoleModifier(config.topStylingId, TOP_STYLING_OPTIONS, getTopStylingOption, '上身穿法-top-styling', config.role, 'topStyling');
        addRolePattern(topPatternItems, config.topPatternId, config.role, 'topPattern', 0.35);
      }

      if (!roleHasDress && roleHasBottom) {
        addRoleModifier(config.bottomFitId, BOTTOM_FIT_OPTIONS, getBottomFitOption, '下身版型-bottom-fit', config.role, 'bottomFit');
        addRoleModifier(config.bottomRiseId, BOTTOM_RISE_OPTIONS, getBottomRiseOption, '下身腰線-bottom-rise', config.role, 'bottomRise');
        addRolePattern(bottomPatternItems, config.bottomPatternId, config.role, 'bottomPattern', 0.3);
      }
    });
  } else if (hasOutfitPresetPiece) {
    // Duo preset pieces already define the main body styling.
  } else if (firstSpecifiedMainLayer === 'outfit') {
    if (outfitPresetState.isExplicitRandom) {
      pickRandomWardrobeItem(catalog.flatCatalog.outfitPresets, { previousSelectionKeys: ['outfitPresetId'] });
    } else {
      addPiece(outfitPresetState.specifiedItem);
    }
  } else if (firstSpecifiedMainLayer === 'dress') {
    dressPiece = dressState.isExplicitRandom
      ? pickRandomWardrobeItem(dressItems, { previousSelectionKeys: ['dressId'] })
      : dressState.specifiedItem;
    addPiece(dressPiece);
  } else if (firstSpecifiedMainLayer === 'top') {
    ensureTopPiece();
    ensureBottomPiece();
  } else if (firstSpecifiedMainLayer === 'pants') {
    ensureTopPiece();
    addPiece(pantsState.specifiedItem);
    hasBottomPiece = true;
  } else if (firstSpecifiedMainLayer === 'skirt') {
    ensureTopPiece();
    addPiece(skirtState.specifiedItem);
    hasBottomPiece = true;
  } else {
    // A garment owned by a gesture can be combined only with separates.
    const gestureOwnsGarment = context.underbustTop || context.waistbandLift || context.adjustTop;
    const randomPreset = gestureOwnsGarment || outfitPresetState.isExplicitNone
      ? null
      : pickRandomWardrobeItem(catalog.flatCatalog.outfitPresets, { allowNone: true, previousSelectionKeys: ['outfitPresetId'] });
    if (randomPreset && !isNoneLikeItem(randomPreset)) {
      // Main outfit resolved at the preset layer.
    } else {
      const randomDress = gestureOwnsGarment || dressState.isExplicitNone
        ? null : pickRandomWardrobeItem(dressItems, { previousSelectionKeys: ['dressId'] });
      if (randomDress && !isNoneLikeItem(randomDress)) {
        dressPiece = randomDress;
      } else {
        ensureTopPiece();
        ensureBottomPiece();
      }
    }
  }

  const hasRoleTopPiece = pieces.some((piece) => piece.meta?.wardrobeRole && piece.meta?.layerSlot === 'top' && !isNoneLikeItem(piece));
  const hasRoleDressPiece = pieces.some((piece) => piece.meta?.wardrobeRole && piece.meta?.layerSlot === 'dress' && !isNoneLikeItem(piece));
  const hasRoleBottomPiece = pieces.some((piece) => piece.meta?.wardrobeRole && ['pants', 'skirt'].includes(piece.meta?.layerSlot) && !isNoneLikeItem(piece));
  const hasTopPiece = useDuoRoleWardrobe
    ? hasRoleTopPiece
    : (Array.isArray(topPiece)
        ? topPiece.some((item) => item && !isNoneLikeItem(item))
        : Boolean(topPiece && !isNoneLikeItem(topPiece)));
  const hasDressPiece = useDuoRoleWardrobe
    ? hasRoleDressPiece
    : (Array.isArray(dressPiece)
        ? dressPiece.some((item) => item && !isNoneLikeItem(item))
        : Boolean(dressPiece && !isNoneLikeItem(dressPiece)));
  hasBottomPiece = useDuoRoleWardrobe ? hasRoleBottomPiece : hasBottomPiece;

  if (visibility === 'close' && !isPortraitCrop(context.framing) && !['半臉傾斜特寫', '全臉傾斜特寫'].includes(context.framing?.zh)) {
    // Resolve explicit new short fits before the close-up early return so the
    // uncropped full-body derivative still receives the same garment source.
    if (!useDuoRoleWardrobe && hasTopPiece && !hasDressPiece && !hasOutfitPresetPiece
      && isUnderbustTopFit(getTopFitOption(locks?.topFitId))) {
      addPiece(resolveWardrobeModifier(locks.topFitId, TOP_FIT_OPTIONS, getTopFitOption, '上身版型-top-fit'));
      if (locks?.topStylingId && !isRandomLockValue(locks.topStylingId)) addPiece(resolveWardrobeModifier(locks.topStylingId, TOP_STYLING_OPTIONS, getTopStylingOption, '上身穿法-top-styling'));
    }
    const matchesCloseupItem = (item, targetId) => {
      if (!item || !targetId) return false;
      return item.id === targetId || item.id.startsWith(`${targetId}:`);
    };
    const matchesSyntheticCloseupModifier = (item, token, targetId) => {
      if (!item || !targetId) return false;
      return item.id === `wardrobe:${token}:${targetId}` || item.id.startsWith(`wardrobe:${token}:${targetId}:`);
    };
    const keepExplicitCloseupWardrobeItem = (item) => {
      if (item?.meta?.jewelry) return true;
      if (!item || isNoneLikeItem(item)) return false;
      if (item.meta?.tags?.includes('accessory_small')) return true;
      if (specialOutfitPieces.some((piece) => matchesCloseupItem(item, piece.id))) return true;
      if (outfitPresetState.specifiedItem && matchesCloseupItem(item, outfitPresetState.specifiedItem.id)) return true;
      if (dressState.specifiedItem && matchesCloseupItem(item, dressState.specifiedItem.id)) return true;
      if (topState.specifiedItem && matchesCloseupItem(item, topState.specifiedItem.id)) return true;
      if (context.underbustTop?.useWardrobe && topPiece && matchesCloseupItem(item, topPiece.id)) return true;
      if (pantsState.specifiedItem && matchesCloseupItem(item, pantsState.specifiedItem.id)) return true;
      if (skirtState.specifiedItem && matchesCloseupItem(item, skirtState.specifiedItem.id)) return true;
      if (locks?.topPatternId && matchesCloseupItem(item, locks.topPatternId)) return true;
      if (locks?.outerwearId && matchesCloseupItem(item, locks.outerwearId)) return true;
      if (locks?.outerwearFitId && matchesCloseupItem(item, locks.outerwearFitId)) return true;
      if (locks?.outerwearPatternId && matchesCloseupItem(item, locks.outerwearPatternId)) return true;
      if (locks?.outerwearOpeningId && matchesCloseupItem(item, locks.outerwearOpeningId)) return true;
      if (locks?.outerwearStylingId && matchesCloseupItem(item, locks.outerwearStylingId)) return true;
      if (locks?.legwearId && matchesCloseupItem(item, locks.legwearId)) return true;
      if (locks?.shoesId && matchesCloseupItem(item, locks.shoesId)) return true;
      if (locks?.neckAccessoryId && matchesCloseupItem(item, locks.neckAccessoryId)) return true;
      if (locks?.waistAccessoryId && matchesCloseupItem(item, locks.waistAccessoryId)) return true;
      if (locks?.waistAccessoryAId && matchesCloseupItem(item, locks.waistAccessoryAId)) return true;
      if (locks?.waistAccessoryBId && matchesCloseupItem(item, locks.waistAccessoryBId)) return true;
      if (locks?.topFitId && matchesSyntheticCloseupModifier(item, '上身版型-top-fit', locks.topFitId)) return true;
      if (locks?.topStylingId && matchesSyntheticCloseupModifier(item, '上身穿法-top-styling', locks.topStylingId)) return true;
      return false;
    };

    if (context.subject.count === 2) {
      addRoleLockedPiece('頭部配件 (Head Accessories)', 'headAccessoryAId', 'a', 'headAccessory');
      ensureRoleHeadAccessoryForColor('a', 'headAccessoryAId', 'headAccessoryAColorId');
      addRoleLockedPiece(WARDROBE_EYEWEAR_CATEGORY, 'eyewearAId', 'a', 'eyewear');
      addRoleLockedPiece(WARDROBE_EYEWEAR_COLOR_CATEGORY, 'eyewearAColorId', 'a', 'eyewearColor');
      addRoleLockedPiece(WARDROBE_EYEWEAR_PLACEMENT_CATEGORY, 'eyewearAPlacementId', 'a', 'eyewearPlacement');
      addRoleLockedPiece('耳環 (Earrings)', 'earringsAId', 'a', 'earrings');
      if (context.rawLocks?.jewelry?.A) addRoleLockedPiece('頸部 (Neck Accessories)', 'neckAccessoryAId', 'a', 'neckAccessory');
      addRoleLockedPiece('頭部配件 (Head Accessories)', 'headAccessoryBId', 'b', 'headAccessory');
      ensureRoleHeadAccessoryForColor('b', 'headAccessoryBId', 'headAccessoryBColorId');
      addRoleLockedPiece(WARDROBE_EYEWEAR_CATEGORY, 'eyewearBId', 'b', 'eyewear');
      addRoleLockedPiece(WARDROBE_EYEWEAR_COLOR_CATEGORY, 'eyewearBColorId', 'b', 'eyewearColor');
      addRoleLockedPiece(WARDROBE_EYEWEAR_PLACEMENT_CATEGORY, 'eyewearBPlacementId', 'b', 'eyewearPlacement');
      addRoleLockedPiece('耳環 (Earrings)', 'earringsBId', 'b', 'earrings');
      if (context.rawLocks?.jewelry?.B) addRoleLockedPiece('頸部 (Neck Accessories)', 'neckAccessoryBId', 'b', 'neckAccessory');
    }
    if (!hasDuoAccessoryLock) {
      maybePick('頭部配件 (Head Accessories)', hasSingleHeadAccessoryColorLock ? 1 : 0.28, compatibleHeadAccessory, { allowNoneWhenUnlocked: true });
      const eyewearPiece = maybePick(WARDROBE_EYEWEAR_CATEGORY, 0.35, () => true, { allowNoneWhenUnlocked: true });
      const hasEyewearPiece = Array.isArray(eyewearPiece)
        ? eyewearPiece.some((item) => item && !isNoneLikeItem(item))
        : Boolean(eyewearPiece && !isNoneLikeItem(eyewearPiece));
      if (hasEyewearPiece) {
        maybePick(WARDROBE_EYEWEAR_COLOR_CATEGORY, locks?.eyewearColorId ? 1 : 0.85, () => true, { allowNoneWhenUnlocked: true });
        maybePick(WARDROBE_EYEWEAR_PLACEMENT_CATEGORY, locks?.eyewearPlacementId ? 1 : 1, () => true, { allowNoneWhenUnlocked: false });
      }
      maybePick('耳環 (Earrings)', 0.45, () => true, { allowNoneWhenUnlocked: true });
    }
    if (!useDuoRoleWardrobe) {
      const hasCloseupOuterwearLock = Boolean(locks?.outerwearId || locks?.outerwearFitId || locks?.outerwearPatternId || locks?.outerwearOpeningId || locks?.outerwearStylingId);
      const closeupOuterwearPiece = hasCloseupOuterwearLock
        ? maybePick('外套 (Outerwear)', 1, () => true, { allowNoneWhenUnlocked: true })
        : null;
      const hasCloseupOuterwearPiece = Array.isArray(closeupOuterwearPiece)
        ? closeupOuterwearPiece.some((item) => item && !isNoneLikeItem(item))
        : Boolean(closeupOuterwearPiece && !isNoneLikeItem(closeupOuterwearPiece));
      if (hasCloseupOuterwearPiece) {
        const selectedOuterwear = Array.isArray(closeupOuterwearPiece)
          ? closeupOuterwearPiece.find((item) => item && !isNoneLikeItem(item))
          : closeupOuterwearPiece;
        if (locks?.outerwearFitId) maybePick('外套版型 (Outerwear Fit)', 1, () => true, { allowNoneWhenUnlocked: true });
        if (locks?.outerwearPatternId) maybePick('外套圖案 (Outerwear Surface Design)', 1, () => true, { allowNoneWhenUnlocked: true });
        if (locks?.outerwearOpeningId) maybePick('外套開合 (Outerwear Opening)', 1, (opening) => outerwearSupportsOpening(selectedOuterwear, opening), { allowNoneWhenUnlocked: true });
        if (locks?.outerwearStylingId) maybePick('外套穿法 (Outerwear Styling)', 1, () => true, { allowNoneWhenUnlocked: true });
      }
      if (locks?.legwearId) maybePick('襪類 (Legwear)', 1, () => true, { allowNoneWhenUnlocked: true });
      if (locks?.shoesId) maybePick('鞋款 (Shoes)', 1, () => true, { allowNoneWhenUnlocked: true });
      if (locks?.neckAccessoryId || neckSlots.some(k=>context.rawLocks?.jewelry?.single?.[k])) maybePick('頸部 (Neck Accessories)', 1, () => true, { allowNoneWhenUnlocked: true });
    }
    // Resolve an explicit top surface selection before the close-up early
    // return so chest/full-body derivatives share it too. Never randomize here.
    if (!useDuoRoleWardrobe && hasTopPiece && !hasDressPiece && !outfitPresetState.specifiedItem
      && locks?.topPatternId && locks.topPatternId !== 'random') {
      const patternItems = getByKey(catalog.catalog.wardrobe, '上身圖案 (Top Surface Design)');
      for (const patternId of [locks.topPatternId].flat()) {
        const selectedPattern = findById(patternItems, patternId);
        if (selectedPattern) addPiece(selectedPattern);
      }
    }
    // Preserve the already-resolved pre-framing pieces for the seventh output.
    // This snapshot performs no draws and does not affect the legacy return.
    if (context.onGrokImaginePreCropWardrobe) {
      context.onGrokImaginePreCropWardrobe(resolveBottomRiseCompatibility(resolveTopHemOverlap(
        resolveUnderbustTopFit(projectSailorSeparateFit(resolveNewOuterwearStyling(structuredClone(pieces), context), locks)),
      )));
    }
    return resolveTopHemOverlap(resolveUnderbustTopFit(projectSailorSeparateFit(resolveNewOuterwearStyling(pieces, context).filter(keepExplicitCloseupWardrobeItem), locks)));
  }

  const hasOutfitPresetPieceResolved = pieces.some((piece) => piece.id?.includes('wardrobe:套裝-outfit-presets:') && !isNoneLikeItem(piece));

  if (!useDuoRoleWardrobe && !hasOutfitPresetPieceResolved && !hasTopPiece && !hasDressPiece && !topState.isExplicitNone) {
    const fallbackTop = getByKey(catalog.catalog.wardrobe, '上身 (Tops)').find(
      (item) => !isNoneLikeItem(item) && wardrobeFitsLocation(item, context.location)
    );
    topPiece = fallbackTop;
    addPiece(fallbackTop);
  }

  const hasResolvedTopPiece = Boolean(topPiece && !isNoneLikeItem(topPiece));
  const bottomPiece = pieces.find(
    (piece) => !isNoneLikeItem(piece) && (piece.id?.includes('wardrobe:褲裝-pants:') || piece.id?.includes('wardrobe:裙裝-skirts:'))
  );
  const hasResolvedBottomPiece = useDuoRoleWardrobe ? hasRoleBottomPiece : Boolean(bottomPiece);

  if (!useDuoRoleWardrobe && !hasOutfitPresetPieceResolved && !hasDressPiece && hasResolvedTopPiece) {
    addPiece(resolveWardrobeModifier(locks?.topFitId, TOP_FIT_OPTIONS, getTopFitOption, '上身版型-top-fit'));
    addPiece(resolveWardrobeModifier(locks?.topStylingId, TOP_STYLING_OPTIONS, getTopStylingOption, '上身穿法-top-styling'));
  }

  if (!useDuoRoleWardrobe && !hasOutfitPresetPieceResolved && !hasDressPiece && hasResolvedBottomPiece) {
    addPiece(resolveWardrobeModifier(locks?.bottomFitId, BOTTOM_FIT_OPTIONS, getBottomFitOption, '下身版型-bottom-fit'));
    addPiece(resolveWardrobeModifier(locks?.bottomRiseId, BOTTOM_RISE_OPTIONS, getSingleBottomRiseOption, '下身腰線-bottom-rise'));
  }

  if (!useDuoRoleWardrobe && !hasOutfitPresetPieceResolved && ((hasResolvedTopPiece && !hasDressPiece) || locks?.topPatternId)) {
    maybePick('上身圖案 (Top Surface Design)', 0.35, () => true, { allowNoneWhenUnlocked: false });
  }

  if (!useDuoRoleWardrobe && !hasOutfitPresetPieceResolved && hasBottomPiece) {
    maybePick('下身圖案 (Bottom Surface Design)', 0.3, () => true, { allowNoneWhenUnlocked: false });
  }

  const hasSingleOuterwearLock = Boolean(
    locks?.outerwearId ||
    locks?.outerwearFitId ||
    locks?.outerwearPatternId ||
    locks?.outerwearOpeningId ||
    locks?.outerwearStylingId
  );
  const hasEmbeddedOuterwearPreset = hasOutfitPresetPieceResolved && pieces.some(
    (piece) => piece.meta?.embeddedOuterwear
  );
  const allowsAutomaticOuterwear = !hasEmbeddedOuterwearPreset || hasSingleOuterwearLock;
  const openingKeepsGestureTopVisible = (outerwear, opening) => !(context.underbustTop || context.adjustTop)
    || !isFullyClosedOpening(opening) || closedInnerLayerIsVisible(outerwear);

  if (
    !useDuoRoleWardrobe &&
    allowsAutomaticOuterwear &&
    ((hasOutfitPresetPieceResolved && !hasDuoLayerLock) || hasDressPiece || hasBottomPiece || hasSingleOuterwearLock)
  ) {
    const outerwearProbability = locks?.outerwearId
      ? 1
      : context.location?.meta?.tags?.includes('outdoor')
        ? (hasOutfitPresetPieceResolved ? 0.55 : 0.6)
        : (hasOutfitPresetPieceResolved ? 0.3 : 0.35);
    const outerwearPiece = maybePick('外套 (Outerwear)', hasSingleOuterwearLock ? 1 : outerwearProbability, () => true, { allowNoneWhenUnlocked: true });
    const hasOuterwearPiece = Array.isArray(outerwearPiece)
      ? outerwearPiece.some((item) => item && !isNoneLikeItem(item))
      : Boolean(outerwearPiece && !isNoneLikeItem(outerwearPiece));

    if (hasOuterwearPiece) {
      const selectedOuterwear = Array.isArray(outerwearPiece)
        ? outerwearPiece.find((item) => item && !isNoneLikeItem(item))
        : outerwearPiece;
      const outerwearSpreadHand = locks?.poseHandId === 'hands-pull-open-off-shoulder-outerwear';
      const useOpenFrontForHand = outerwearSpreadHand && !locks?.outerwearOpeningId;
      const useLoweredShouldersForHand = outerwearSpreadHand && !locks?.outerwearStylingId;
      maybePick('外套版型 (Outerwear Fit)', locks?.outerwearFitId ? 1 : 0.55, () => true, { allowNoneWhenUnlocked: true });
      maybePick('外套圖案 (Outerwear Surface Design)', locks?.outerwearPatternId ? 1 : 0.3, () => true, { allowNoneWhenUnlocked: true });
      maybePick('外套開合 (Outerwear Opening)', useOpenFrontForHand || locks?.outerwearOpeningId ? 1 : 0.55,
        (opening) => outerwearSupportsOpening(selectedOuterwear, opening) && (!useOpenFrontForHand || opening.zh === '敞開穿')
          && openingKeepsGestureTopVisible(selectedOuterwear, opening)
          && !outerwearStylingConflict(findById(getByKey(catalog.catalog.wardrobe, '外套穿法 (Outerwear Styling)'), locks?.outerwearStylingId), { outerwear: undefined, opening }),
        { allowNoneWhenUnlocked: !useOpenFrontForHand });
      maybePick('外套穿法 (Outerwear Styling)', useLoweredShouldersForHand || locks?.outerwearStylingId ? 1 : 0.55,
        (styling) => !useLoweredShouldersForHand || styling.zh === '雙肩露出',
        { allowNoneWhenUnlocked: !useLoweredShouldersForHand });
    }
  }

  if (!useDuoRoleWardrobe && (hasOutfitPresetPieceResolved || hasBottomPiece || hasDressPiece || locks?.legwearId) && !hasDuoLayerLock) {
    maybePick('襪類 (Legwear)', frameShowsAtLeast(visibility, 'medium') ? 0.35 : 0.15, (item) => {
      if (item.meta.tags.includes('legwear') && item.en.includes('bare legs')) return true;
      return true;
    }, { allowNoneWhenUnlocked: true });
  }

  if (!useDuoRoleWardrobe && !frameShowsAtLeast(visibility, 'medium') && locks?.legwearId) {
    maybePick('襪類 (Legwear)', 1, (item) => {
      if (item.meta.tags.includes('legwear') && item.en.includes('bare legs')) return true;
      if (pieces.some((piece) => piece.meta.tags.includes('pants'))) return item.en.includes('bare legs');
      return true;
    }, { allowNoneWhenUnlocked: true });
  }

  if (!useDuoRoleWardrobe && !frameShowsAtLeast(visibility, 'medium') && hasSingleOuterwearLock) {
    const outerwearPiece = maybePick('外套 (Outerwear)', 1, () => true, { allowNoneWhenUnlocked: true });
    const hasOuterwearPiece = Array.isArray(outerwearPiece)
      ? outerwearPiece.some((item) => item && !isNoneLikeItem(item))
      : Boolean(outerwearPiece && !isNoneLikeItem(outerwearPiece));
    if (hasOuterwearPiece) {
      const selectedOuterwear = Array.isArray(outerwearPiece)
        ? outerwearPiece.find((item) => item && !isNoneLikeItem(item))
        : outerwearPiece;
      maybePick('外套版型 (Outerwear Fit)', 1, () => true, { allowNoneWhenUnlocked: true });
      maybePick('外套圖案 (Outerwear Surface Design)', 1, () => true, { allowNoneWhenUnlocked: true });
      maybePick('外套開合 (Outerwear Opening)', 1,
        (opening) => outerwearSupportsOpening(selectedOuterwear, opening) && openingKeepsGestureTopVisible(selectedOuterwear, opening),
        { allowNoneWhenUnlocked: true });
      maybePick('外套穿法 (Outerwear Styling)', 1, () => true, { allowNoneWhenUnlocked: true });
    }
  }

  if (!useDuoRoleWardrobe && ((frameShowsAtLeast(visibility, 'full') && !hasDuoLayerLock) || locks?.shoesId)) {
    maybePick('鞋款 (Shoes)', 1, () => true, { allowNoneWhenUnlocked: true });
  }

  if (!useDuoRoleWardrobe && frameShowsAtLeast(visibility, 'medium')) {
    maybePick('腰部配件 (Waist Accessories)', locks?.waistAccessoryId ? 1 : 0.28, () => true, { allowNoneWhenUnlocked: true });
  }

  if (context.subject.count === 2) {
    if (locks?.waistAccessoryId) {
      maybePick('腰部配件 (Waist Accessories)', 1, () => true, { allowNoneWhenUnlocked: true });
    }
    addRoleLockedPiece('襪類 (Legwear)', 'legwearAId', 'a', 'legwear');
    addRoleLockedPiece('外套 (Outerwear)', 'outerwearAId', 'a', 'outerwear');
    addRoleLockedPiece('外套版型 (Outerwear Fit)', 'outerwearAFitId', 'a', 'outerwearFit');
    addRoleLockedPiece('外套圖案 (Outerwear Surface Design)', 'outerwearAPatternId', 'a', 'outerwearPattern');
    addRoleLockedPiece('外套開合 (Outerwear Opening)', 'outerwearAOpeningId', 'a', 'outerwearOpening');
    addRoleLockedPiece('外套穿法 (Outerwear Styling)', 'outerwearAStylingId', 'a', 'outerwearStyling');
    addRoleLockedPiece('鞋款 (Shoes)', 'shoesAId', 'a', 'shoes');
    addRoleLockedPiece('襪類 (Legwear)', 'legwearBId', 'b', 'legwear');
    addRoleLockedPiece('外套 (Outerwear)', 'outerwearBId', 'b', 'outerwear');
    addRoleLockedPiece('外套版型 (Outerwear Fit)', 'outerwearBFitId', 'b', 'outerwearFit');
    addRoleLockedPiece('外套圖案 (Outerwear Surface Design)', 'outerwearBPatternId', 'b', 'outerwearPattern');
    addRoleLockedPiece('外套開合 (Outerwear Opening)', 'outerwearBOpeningId', 'b', 'outerwearOpening');
    addRoleLockedPiece('外套穿法 (Outerwear Styling)', 'outerwearBStylingId', 'b', 'outerwearStyling');
    addRoleLockedPiece('鞋款 (Shoes)', 'shoesBId', 'b', 'shoes');
    addRoleLockedPiece('頭部配件 (Head Accessories)', 'headAccessoryAId', 'a', 'headAccessory');
    ensureRoleHeadAccessoryForColor('a', 'headAccessoryAId', 'headAccessoryAColorId');
    addRoleLockedPiece(WARDROBE_EYEWEAR_CATEGORY, 'eyewearAId', 'a', 'eyewear');
    addRoleLockedPiece(WARDROBE_EYEWEAR_COLOR_CATEGORY, 'eyewearAColorId', 'a', 'eyewearColor');
    addRoleLockedPiece(WARDROBE_EYEWEAR_PLACEMENT_CATEGORY, 'eyewearAPlacementId', 'a', 'eyewearPlacement');
    addRoleLockedPiece('耳環 (Earrings)', 'earringsAId', 'a', 'earrings');
    addRoleLockedPiece('頸部 (Neck Accessories)', 'neckAccessoryAId', 'a', 'neckAccessory');
    addRoleLockedPiece('腰部配件 (Waist Accessories)', 'waistAccessoryAId', 'a', 'waistAccessory');
    addRoleLockedPiece('頭部配件 (Head Accessories)', 'headAccessoryBId', 'b', 'headAccessory');
    ensureRoleHeadAccessoryForColor('b', 'headAccessoryBId', 'headAccessoryBColorId');
    addRoleLockedPiece(WARDROBE_EYEWEAR_CATEGORY, 'eyewearBId', 'b', 'eyewear');
    addRoleLockedPiece(WARDROBE_EYEWEAR_COLOR_CATEGORY, 'eyewearBColorId', 'b', 'eyewearColor');
    addRoleLockedPiece(WARDROBE_EYEWEAR_PLACEMENT_CATEGORY, 'eyewearBPlacementId', 'b', 'eyewearPlacement');
    addRoleLockedPiece('耳環 (Earrings)', 'earringsBId', 'b', 'earrings');
    addRoleLockedPiece('頸部 (Neck Accessories)', 'neckAccessoryBId', 'b', 'neckAccessory');
    addRoleLockedPiece('腰部配件 (Waist Accessories)', 'waistAccessoryBId', 'b', 'waistAccessory');
  }

  if (!hasDuoAccessoryLock) {
    maybePick('頭部配件 (Head Accessories)', hasSingleHeadAccessoryColorLock ? 1 : (visibilityAtLeast(visibility, 'portrait') ? 0.28 : 0.12), compatibleHeadAccessory, { allowNoneWhenUnlocked: true });
    const eyewearPiece = maybePick(WARDROBE_EYEWEAR_CATEGORY, visibilityAtLeast(visibility, 'portrait') ? 0.35 : 0.15, () => true, { allowNoneWhenUnlocked: true });
    const hasEyewearPiece = Array.isArray(eyewearPiece)
      ? eyewearPiece.some((item) => item && !isNoneLikeItem(item))
      : Boolean(eyewearPiece && !isNoneLikeItem(eyewearPiece));
    if (hasEyewearPiece || locks?.eyewearColorId || locks?.eyewearPlacementId) {
      if (!hasEyewearPiece && (locks?.eyewearColorId || locks?.eyewearPlacementId)) {
        maybePick(WARDROBE_EYEWEAR_CATEGORY, 1, () => true, { allowNoneWhenUnlocked: false });
      }
      maybePick(WARDROBE_EYEWEAR_COLOR_CATEGORY, locks?.eyewearColorId ? 1 : 0.85, () => true, { allowNoneWhenUnlocked: true });
      maybePick(WARDROBE_EYEWEAR_PLACEMENT_CATEGORY, locks?.eyewearPlacementId ? 1 : 1, () => true, { allowNoneWhenUnlocked: false });
    }
    maybePick('耳環 (Earrings)', visibilityAtLeast(visibility, 'portrait') ? 0.45 : 0.2, () => true, { allowNoneWhenUnlocked: true });
    maybePick('頸部 (Neck Accessories)', visibilityAtLeast(visibility, 'portrait') ? 0.4 : 0.2, () => true, { allowNoneWhenUnlocked: true });
  }

  return addConditionalGarterBeltLayer(resolveTopHemOverlap(resolveUnderbustTopFit(projectSailorSeparateFit(resolveNewOuterwearStyling(pieces, context), locks))));
}

function coverGestureAccessories(pieces, controls) {
  const slots = extractWardrobeSlots(pieces);
  const visible = new Set([
    slots.legwear, slots.shoes, slots.headAccessory, slots.eyewear, slots.eyewearColor, slots.eyewearPlacement,
    slots.headphones, slots.faceCovering, slots.earrings, slots.neckAccessory, slots.waistAccessory,
    slots.nosePiercing, slots.lipPiercing,
  ]);
  return pieces.filter(item => visible.has(item)).map(item => item.meta?.conditionalGarterBeltLayer
    ? getControlOptionById(controls, 'legwearId', item.id) || item : item);
}

function buildSummaryFields(context, wardrobe, character, wardrobeColors) {
  const joinSummaryParts = (...parts) => {
    const filtered = parts.filter((part) => part && part !== '-');
    return filtered.length > 0 ? filtered.join(' / ') : '-';
  };
  const subjectLabel = isSpecialSubject(context.subject)
    ? context.subject.zh || '一具完整人類骷髏'
    : context.subject.reference
    ? '一位以附圖人物五官為主的女性'
    : context.subject.count === 2
      ? '兩位性感驚豔的日系或韓系女性'
      : '一位性感驚豔的日系或韓系女性';
  const characterSlots = extractCharacterSlots(character);
  const wardrobeSlots = extractWardrobeSlots(wardrobe);
  for (const suffix of ['', 'A', 'B']) {
    const opening = suffix ? wardrobeSlots[`outerwear${suffix}Opening`] : wardrobeSlots.outerwearOpening;
    const styleKey = suffix ? `outerwear${suffix}Styling` : 'outerwearStyling';
    if (!wardrobeSlots[styleKey]?.en || (isFullyClosedOpening(opening) && !outerwearStylingAllowsClosed(wardrobeSlots[styleKey]))) wardrobeSlots[styleKey] = null;
    if (wardrobeSlots[`bottomRise${suffix}`]?.meta?.suppressedBottomRise) wardrobeSlots[`bottomRise${suffix}`] = null;
    const fitKey = `topFit${suffix}`;
    const topStyleKey = `topStyling${suffix}`;
    if (isUnderbustTopFit(wardrobeSlots[fitKey]) && !wardrobeSlots[fitKey].en) wardrobeSlots[fitKey] = null;
    if (wardrobeSlots[topStyleKey]?.meta?.underbustTopStyle && !wardrobeSlots[topStyleKey].en) wardrobeSlots[topStyleKey] = null;
  }
  const imageTypeLabel = context.imageTypePreset?.zh || IMAGE_TYPE_PRESET_OPTIONS[0].zh;
  const styleLabel = joinSummaryParts(
    imageTypeLabel,
    context.style && !isNoneLikeItem(context.style) ? context.style.zh : ''
  );
  const importedWorldSceneLabel = context.locks?.importedWorldSceneMode === 'architecture'
    ? String(context.locks.importedWorldSceneLabel || '').trim()
    : '';
  const fixedSetSummaryLabel = context.fixedCompositionSet && !isNoneLikeItem(context.fixedCompositionSet)
    ? joinSummaryParts(
        context.fixedCompositionSet.zh,
        context.fixedSetPosition && !isNoneLikeItem(context.fixedSetPosition) ? context.fixedSetPosition.zh : '',
        context.fixedSetBackgroundState && !isNoneLikeItem(context.fixedSetBackgroundState) ? context.fixedSetBackgroundState.zh : '',
        context.fixedSetCaptureMode && !isNoneLikeItem(context.fixedSetCaptureMode) ? context.fixedSetCaptureMode.zh : '',
        context.fixedSetPerformanceState && !isNoneLikeItem(context.fixedSetPerformanceState) ? context.fixedSetPerformanceState.zh : ''
      )
    : '';
  const locationLabel = fixedSetSummaryLabel && fixedSetSummaryLabel !== '-'
    ? fixedSetSummaryLabel
    : importedWorldSceneLabel
    ? `PAGE3：${importedWorldSceneLabel}`
    : context.location && !isNoneLikeItem(context.location) ? context.location.zh : '-';
  const inheritedFraming = context.framing && !isNoneLikeItem(context.framing) ? context.framing.zh : '';
  const framingLabel = context.observationCapture
    ? captureCompositionLabel(context.rawLocks.observationCapture, inheritedFraming) || inheritedFraming
    : inheritedFraming;
  const angleLabel = context.angle && !isNoneLikeItem(context.angle) ? context.angle.zh : '-';
  const orbitLabel = context.orbit && !isNoneLikeItem(context.orbit)
    ? getCameraControlDisplayLabel('orbitId', context.orbit)
    : '-';
  const lensLabel = context.lens && !isNoneLikeItem(context.lens) ? context.lens.zh : '-';
  const apertureLabel = context.aperture && !isNoneLikeItem(context.aperture) ? context.aperture.zh : '-';
  const shutterLabel = context.shutter && !isNoneLikeItem(context.shutter) ? context.shutter.zh : '-';
  const filmLabel = context.film && !isNoneLikeItem(context.film) ? context.film.zh : '-';
  const lightingLabel = context.lighting && !isNoneLikeItem(context.lighting) ? context.lighting.zh : '-';
  const lightDirectionLabel = context.lightDirection && !isNoneLikeItem(context.lightDirection) ? context.lightDirection.zh : '-';
  const opticalEffectLabel = context.opticalEffect && !isNoneLikeItem(context.opticalEffect) ? context.opticalEffect.zh : '-';
  const formatPresetSummary = (preset, primaryColor) => {
    if (!preset) return '';
    if (preset.meta?.colorMode === 'fixed') return preset.zh;
    return primaryColor?.zh ? `${primaryColor.zh}｜${preset.zh}` : preset.zh;
  };
  const accessoryItemLabel = (item) => (
    item?.zh && !isNoneLikeItem(item) ? item.zh : ''
  );
  const summarizeAccessorySet = (suffix = '') => {
    const slot = (key) => wardrobeSlots[`${key}${suffix}`];
    const headLabel = accessoryItemLabel(slot('headAccessory'));
    const eyewearLabel = accessoryItemLabel(slot('eyewear'));
    return buildAccessorySummaryText([
      { key: `headphones${suffix}`, text: accessoryItemLabel(slot('headphones')) },
      { key: `faceCovering${suffix}`, text: accessoryItemLabel(slot('faceCovering')) },
      { key: `headAccessory${suffix}`, text: headLabel },
      {
        key: `headAccessoryColor${suffix}`,
        text: headLabel
          ? accessoryItemLabel(suffix ? wardrobeColors[`headAccessory${suffix}Color`] : wardrobeColors.headAccessoryColor)
          : '',
      },
      { key: `eyewear${suffix}`, text: eyewearLabel },
      { key: `eyewearColor${suffix}`, text: eyewearLabel ? accessoryItemLabel(slot('eyewearColor')) : '' },
      { key: `eyewearPlacement${suffix}`, text: eyewearLabel ? accessoryItemLabel(slot('eyewearPlacement')) : '' },
      { key: `earrings${suffix}`, text: accessoryItemLabel(slot('earrings')) },
      { key: `nosePiercing${suffix}`, text: accessoryItemLabel(slot('nosePiercing')) },
      { key: `lipPiercing${suffix}`, text: accessoryItemLabel(slot('lipPiercing')) },
      { key: `neckAccessory${suffix}`, text: accessoryItemLabel(slot('neckAccessory')) },
      { key: `waistAccessory${suffix}`, text: accessoryItemLabel(slot('waistAccessory')) },
    ]);
  };
  const hasNonSpecialRoleWardrobe = Boolean(
    wardrobeSlots.outfitPresetA || wardrobeSlots.outfitPresetB ||
    wardrobeSlots.dressA || wardrobeSlots.dressB ||
    wardrobeSlots.topA || wardrobeSlots.topB ||
    wardrobeSlots.pantsA || wardrobeSlots.pantsB ||
    wardrobeSlots.skirtA || wardrobeSlots.skirtB ||
    wardrobeSlots.legwearA || wardrobeSlots.legwearB ||
    wardrobeSlots.outerwearA || wardrobeSlots.outerwearB ||
    wardrobeSlots.shoesA || wardrobeSlots.shoesB ||
    wardrobeSlots.waistAccessoryA || wardrobeSlots.waistAccessoryB ||
    wardrobeSlots.headAccessoryA || wardrobeSlots.headAccessoryB ||
    wardrobeSlots.eyewearA || wardrobeSlots.eyewearB ||
    wardrobeSlots.earringsA || wardrobeSlots.earringsB ||
    wardrobeSlots.neckAccessoryA || wardrobeSlots.neckAccessoryB
  );
  const hasRoleWardrobeDetails = Boolean(
    wardrobeSlots.dressA || wardrobeSlots.dressB ||
    wardrobeSlots.topA || wardrobeSlots.topB ||
    wardrobeSlots.pantsA || wardrobeSlots.pantsB ||
    wardrobeSlots.skirtA || wardrobeSlots.skirtB ||
    wardrobeSlots.legwearA || wardrobeSlots.legwearB ||
    wardrobeSlots.outerwearA || wardrobeSlots.outerwearB ||
    wardrobeSlots.shoesA || wardrobeSlots.shoesB ||
    wardrobeSlots.waistAccessoryA || wardrobeSlots.waistAccessoryB ||
    wardrobeSlots.headAccessoryA || wardrobeSlots.headAccessoryB ||
    wardrobeSlots.eyewearA || wardrobeSlots.eyewearB ||
    wardrobeSlots.earringsA || wardrobeSlots.earringsB ||
    wardrobeSlots.neckAccessoryA || wardrobeSlots.neckAccessoryB
  );
  const summarizeSingleCharacter = () => {
    if (isSpecialSubject(context.subject)) {
      return joinSummaryParts(
        subjectLabel,
        context.subject.skeletonToneZh || context.subject.specialToneZh || '',
        isSkeletonSubject(context.subject) ? '乾淨標本質感' : '',
        isSkeletonSubject(context.subject) ? '超現實攝影裝置感' : '',
        isAndroidSubject(context.subject) && characterSlots.hairstyle?.zh && !isNoneLikeItem(characterSlots.hairstyle) ? characterSlots.hairstyle.zh : '',
        isAndroidSubject(context.subject) && characterSlots.hairStylingState?.zh && !isNoneLikeItem(characterSlots.hairStylingState) ? characterSlots.hairStylingState.zh : '',
        isAndroidSubject(context.subject) && characterSlots.hairColor?.zh && !isNoneLikeItem(characterSlots.hairColor) ? characterSlots.hairColor.zh : '',
        characterSlots.actionPose?.zh && !isNoneLikeItem(characterSlots.actionPose) ? characterSlots.actionPose.zh : '',
        characterSlots.expression?.zh && !isNoneLikeItem(characterSlots.expression) ? characterSlots.expression.zh : '',
        characterSlots.pose?.zh && !isNoneLikeItem(characterSlots.pose) ? characterSlots.pose.zh : ''
      );
    }

    const hairSummary = joinSummaryParts(
      characterSlots.hairstyle?.zh && !isNoneLikeItem(characterSlots.hairstyle) ? characterSlots.hairstyle.zh : '',
      characterSlots.hairStylingState?.zh && !isNoneLikeItem(characterSlots.hairStylingState) ? characterSlots.hairStylingState.zh : '',
      characterSlots.hairColor?.zh && !isNoneLikeItem(characterSlots.hairColor) ? characterSlots.hairColor.zh : ''
    );

    return joinSummaryParts(
      subjectLabel,
      characterSlots.bodyType?.zh && !isNoneLikeItem(characterSlots.bodyType) ? characterSlots.bodyType.zh : '',
      characterSlots.facialFeatures?.zh && !isNoneLikeItem(characterSlots.facialFeatures) ? characterSlots.facialFeatures.zh : '',
      hairSummary !== '-' ? hairSummary : '',
      characterSlots.expression?.zh && !isNoneLikeItem(characterSlots.expression) ? characterSlots.expression.zh : '',
      characterSlots.actionPose?.zh && !isNoneLikeItem(characterSlots.actionPose) ? characterSlots.actionPose.zh : '',
      characterSlots.specialAction?.zh && !isNoneLikeItem(characterSlots.specialAction) ? characterSlots.specialAction.zh : '',
      characterSlots.poseComposer?.zh && !isNoneLikeItem(characterSlots.poseComposer) ? characterSlots.poseComposer.zh : '',
      characterSlots.pose?.zh && !isNoneLikeItem(characterSlots.pose) ? characterSlots.pose.zh : ''
    );
  };
  const summarizeDuoRole = (body, face, skin, hair, stylingState, color) => {
    const hairSummary = joinSummaryParts(
      hair?.zh && !isNoneLikeItem(hair) ? hair.zh : '',
      stylingState?.zh && !isNoneLikeItem(stylingState) ? stylingState.zh : '',
      color?.zh && !isNoneLikeItem(color) ? color.zh : ''
    );
    const summary = joinSummaryParts(
      body?.zh && !isNoneLikeItem(body) ? body.zh : '',
      face?.zh && !isNoneLikeItem(face) ? face.zh : '',
      skin?.zh && !isNoneLikeItem(skin) ? skin.zh : '',
      hairSummary !== '-' ? hairSummary : ''
    );
    return summary === '-' ? '' : summary;
  };
  const summarizeWardrobe = () => {
    if ((wardrobeSlots.specialOutfitA || wardrobeSlots.specialOutfitB) && !hasNonSpecialRoleWardrobe) {
      return [
        wardrobeSlots.specialOutfitA?.zh && !isNoneLikeItem(wardrobeSlots.specialOutfitA)
          ? `人物 1：${joinSummaryParts(wardrobeSlots.specialOutfitA.zh, summarizeAccessorySet('A'))}`
          : '',
        wardrobeSlots.specialOutfitB?.zh && !isNoneLikeItem(wardrobeSlots.specialOutfitB)
          ? `人物 2：${joinSummaryParts(wardrobeSlots.specialOutfitB.zh, summarizeAccessorySet('B'))}`
          : '',
      ].filter(Boolean).join(' / ') || '-';
    }

    if (wardrobeSlots.specialOutfit) {
      return joinSummaryParts(wardrobeSlots.specialOutfit.zh, summarizeAccessorySet()) || '-';
    }

    if (
      (wardrobeSlots.outfitPresetA || wardrobeSlots.outfitPresetB) &&
      !hasRoleWardrobeDetails &&
      !wardrobeSlots.specialOutfitA &&
      !wardrobeSlots.specialOutfitB
    ) {
      return [
        wardrobeSlots.outfitPresetA
          ? joinSummaryParts(
              formatPresetSummary(wardrobeSlots.outfitPresetA, wardrobeColors.outfitPresetAPrimaryColor || wardrobeColors.outfitPresetAColor),
              summarizeAccessorySet('A'),
            )
          : '',
        wardrobeSlots.outfitPresetB
          ? joinSummaryParts(
              formatPresetSummary(wardrobeSlots.outfitPresetB, wardrobeColors.outfitPresetBPrimaryColor || wardrobeColors.outfitPresetBColor),
              summarizeAccessorySet('B'),
            )
          : '',
      ].filter(Boolean).join(' / ') || '-';
    }

    if (hasNonSpecialRoleWardrobe) {
      const summarizeRoleWardrobe = (role) => {
        const suffix = role === 'a' ? 'A' : 'B';
        const accessoryLabel = summarizeAccessorySet(suffix);
        const preset = wardrobeSlots[`outfitPreset${suffix}`];
        const presetLabel = preset && !isNoneLikeItem(preset)
          ? formatPresetSummary(
              preset,
              wardrobeColors[`outfitPreset${suffix}PrimaryColor`] || wardrobeColors[`outfitPreset${suffix}Color`]
            )
          : '';
        const dressLabel = wardrobeSlots[`dress${suffix}`]?.zh && !isNoneLikeItem(wardrobeSlots[`dress${suffix}`])
          ? wardrobeSlots[`dress${suffix}`].zh
          : '';
        const specialOutfitLabel = wardrobeSlots[`specialOutfit${suffix}`]?.zh && !isNoneLikeItem(wardrobeSlots[`specialOutfit${suffix}`])
          ? wardrobeSlots[`specialOutfit${suffix}`].zh
          : '';
        if (specialOutfitLabel) return joinSummaryParts(specialOutfitLabel, accessoryLabel);
        if (presetLabel) return joinSummaryParts(presetLabel, accessoryLabel);
        if (dressLabel) return joinSummaryParts(dressLabel, accessoryLabel);

        const topLabel = wardrobeSlots[`top${suffix}`]?.zh && !isNoneLikeItem(wardrobeSlots[`top${suffix}`])
          ? joinSummaryParts(
              wardrobeSlots[`top${suffix}`].zh,
              wardrobeSlots[`topPattern${suffix}`]?.zh && !isNoneLikeItem(wardrobeSlots[`topPattern${suffix}`]) ? wardrobeSlots[`topPattern${suffix}`].zh : ''
            )
          : '';
        const bottomLabel = wardrobeSlots[`pants${suffix}`]?.zh && !isNoneLikeItem(wardrobeSlots[`pants${suffix}`])
          ? joinSummaryParts(
              wardrobeSlots[`pants${suffix}`].zh,
              wardrobeSlots[`bottomPattern${suffix}`]?.zh && !isNoneLikeItem(wardrobeSlots[`bottomPattern${suffix}`]) ? wardrobeSlots[`bottomPattern${suffix}`].zh : ''
            )
          : wardrobeSlots[`skirt${suffix}`]?.zh && !isNoneLikeItem(wardrobeSlots[`skirt${suffix}`])
            ? joinSummaryParts(
                wardrobeSlots[`skirt${suffix}`].zh,
                wardrobeSlots[`bottomPattern${suffix}`]?.zh && !isNoneLikeItem(wardrobeSlots[`bottomPattern${suffix}`]) ? wardrobeSlots[`bottomPattern${suffix}`].zh : ''
              )
            : '';
        const outerwearLabel = wardrobeSlots[`outerwear${suffix}`]?.zh && !isNoneLikeItem(wardrobeSlots[`outerwear${suffix}`])
          ? wardrobeSlots[`outerwear${suffix}`].zh
          : '';
        const legwearLabel = wardrobeSlots[`legwear${suffix}`]?.zh && !isNoneLikeItem(wardrobeSlots[`legwear${suffix}`])
          ? wardrobeSlots[`legwear${suffix}`].zh
          : '';
        const shoeLabel = wardrobeSlots[`shoes${suffix}`]?.zh && !isNoneLikeItem(wardrobeSlots[`shoes${suffix}`])
          ? wardrobeSlots[`shoes${suffix}`].zh
          : '';
        return joinSummaryParts(topLabel, bottomLabel, outerwearLabel, legwearLabel, shoeLabel, accessoryLabel);
      };

      return [
        summarizeRoleWardrobe('a') ? `人物 1：${summarizeRoleWardrobe('a')}` : '',
        summarizeRoleWardrobe('b') ? `人物 2：${summarizeRoleWardrobe('b')}` : '',
      ].filter(Boolean).join(' / ') || '-';
    }

    if (wardrobeSlots.outfitPreset) {
      return joinSummaryParts(
        formatPresetSummary(wardrobeSlots.outfitPreset, wardrobeColors.outfitPresetPrimaryColor || wardrobeColors.outfitPresetColor),
        summarizeAccessorySet(),
      ) || '-';
    }

    const raisedHem = isRaisedTopHemGesture(context.poseResolution?.gesture?.id) ? context.raisedHem : null;
    const boundTop = hasManualLiftTop(context) ? context.underbustTop : hasAdjustedTop(context) ? context.adjustTop : null;
    const topLabel = boundTop ? joinSummaryParts(boundTop.item.zh, boundTop.color?.zh)
      : raisedHem
      ? joinSummaryParts(
          raisedHem.hemColor ? `衣襬配色：${raisedHem.hemColor.zh}` : '',
          raisedHem.item ? `上身內搭：${[raisedHem.color?.zh, raisedHem.item.zh].filter(Boolean).join('｜')}` : '',
        )
      : wardrobeSlots.top?.zh && !isNoneLikeItem(wardrobeSlots.top)
      ? joinSummaryParts(
          wardrobeSlots.top.zh,
          wardrobeSlots.topPattern?.zh && !isNoneLikeItem(wardrobeSlots.topPattern) ? wardrobeSlots.topPattern.zh : ''
        )
      : '';
    const bottomLabel = hasWaistbandLift(context)
      ? joinSummaryParts(context.waistbandLift.item.zh, context.waistbandLift.color?.zh)
      : wardrobeSlots.pants?.zh && !isNoneLikeItem(wardrobeSlots.pants)
      ? joinSummaryParts(
          wardrobeSlots.pants.zh,
          wardrobeSlots.bottomPattern?.zh && !isNoneLikeItem(wardrobeSlots.bottomPattern) ? wardrobeSlots.bottomPattern.zh : ''
        )
      : wardrobeSlots.skirt?.zh && !isNoneLikeItem(wardrobeSlots.skirt)
        ? joinSummaryParts(
            wardrobeSlots.skirt.zh,
            wardrobeSlots.bottomPattern?.zh && !isNoneLikeItem(wardrobeSlots.bottomPattern) ? wardrobeSlots.bottomPattern.zh : ''
          )
        : '';
    const shoeLabel = wardrobeSlots.shoes?.zh && !isNoneLikeItem(wardrobeSlots.shoes) ? wardrobeSlots.shoes.zh : '';
    const outerwearLabel = wardrobeSlots.outerwear?.zh && !isNoneLikeItem(wardrobeSlots.outerwear)
      ? joinSummaryParts(
          wardrobeSlots.outerwear.zh,
          wardrobeSlots.outerwearFit?.zh && !isNoneLikeItem(wardrobeSlots.outerwearFit) ? wardrobeSlots.outerwearFit.zh : '',
          wardrobeSlots.outerwearPattern?.zh && !isNoneLikeItem(wardrobeSlots.outerwearPattern) ? wardrobeSlots.outerwearPattern.zh : '',
          wardrobeSlots.outerwearOpening?.zh && !isNoneLikeItem(wardrobeSlots.outerwearOpening) ? wardrobeSlots.outerwearOpening.zh : '',
          wardrobeSlots.outerwearStyling?.zh && !isNoneLikeItem(wardrobeSlots.outerwearStyling) ? wardrobeSlots.outerwearStyling.zh : ''
        )
      : '';
    const hasGarterBelt = wardrobeSlots.legwear?.meta?.conditionalGarterBeltLayer
      || (hasWaistbandLift(context) && hasConditionalGarterBeltLabels(context.waistbandLift.catalogItem.zh, wardrobeSlots.legwear?.zh));
    const conditionalGarterBeltLabel = hasGarterBelt ? CONDITIONAL_GARTER_BELT_SUMMARY_LABEL : '';
    return joinSummaryParts(
      topLabel,
      bottomLabel,
      outerwearLabel,
      conditionalGarterBeltLabel,
      shoeLabel,
      summarizeAccessorySet(),
    );
  };

  return {
    style: styleLabel,
    character: context.subject.count === 2
      ? joinSummaryParts(
          subjectLabel,
          summarizeDuoRole(characterSlots.bodyTypeA, characterSlots.facialFeaturesA, characterSlots.skinDetailsA, characterSlots.hairstyleA, characterSlots.hairStylingStateA, characterSlots.hairColorA)
            ? `人物 1：${summarizeDuoRole(characterSlots.bodyTypeA, characterSlots.facialFeaturesA, characterSlots.skinDetailsA, characterSlots.hairstyleA, characterSlots.hairColorA)}`
            : '',
          summarizeDuoRole(characterSlots.bodyTypeB, characterSlots.facialFeaturesB, characterSlots.skinDetailsB, characterSlots.hairstyleB, characterSlots.hairStylingStateB, characterSlots.hairColorB)
            ? `人物 2：${summarizeDuoRole(characterSlots.bodyTypeB, characterSlots.facialFeaturesB, characterSlots.skinDetailsB, characterSlots.hairstyleB, characterSlots.hairColorB)}`
            : '',
          characterSlots.duoPose?.zh && !isNoneLikeItem(characterSlots.duoPose) ? characterSlots.duoPose.zh : '',
          characterSlots.duoPoseBase?.zh && !isNoneLikeItem(characterSlots.duoPoseBase) ? characterSlots.duoPoseBase.zh : ''
        )
      : summarizeSingleCharacter(),
    wardrobe: summarizeWardrobe(),
    location: locationLabel,
    camera: joinSummaryParts(framingLabel, angleLabel, orbitLabel, lensLabel, apertureLabel, shutterLabel, opticalEffectLabel, filmLabel),
    lighting: joinSummaryParts(lightingLabel, lightDirectionLabel),
  };
}

function buildSummary(summaryFields) {
  return [
    `風格：${summaryFields.style}`,
    `人物：${summaryFields.character}`,
    `服裝：${summaryFields.wardrobe}`,
    `場景：${summaryFields.location}`,
    `鏡頭：${summaryFields.camera}`,
    `光影：${summaryFields.lighting}`,
  ].join(' | ');
}

function isNoneLikeItem(item) {
  if (!item) return true;
  const zh = stripMarkdown(item.zh || '');
  const en = stripMarkdown(item.en || '').toLowerCase();

  return (
    zh === '全無' ||
    en.startsWith('no ') ||
    en.includes('bare legs') ||
    en === 'none'
  );
}

function isNoneLikePromptText(value) {
  const text = stripMarkdown(value || '')
    .replace(/[.!?]+$/g, '')
    .trim()
    .toLowerCase();

  return text === 'none' || text === '全無';
}

function buildImagingSimulationOptions(filmOptions = []) {
  const noneOption = filmOptions.find((item) => isNoneLikeItem(item)) || CAMERA_SYSTEM_OPTIONS.find((item) => isNoneLikeItem(item));
  const renderingProfiles = filmOptions.filter((item) => !isNoneLikeItem(item));

  return [noneOption, ...renderingProfiles].filter(Boolean);
}

function getLegacyCameraSystemFromImaging(imagingSimulation) {
  if (!imagingSimulation || !CAMERA_PROFILE_OPTION_IDS.has(imagingSimulation.id)) return null;
  return CAMERA_SYSTEM_OPTIONS.find((item) => item.id === imagingSimulation.id) || null;
}

const STYLE_PROMPT_INTROS = {
  '蜷川實花｜濃烈色彩戲劇感': 'Inspired by Mika Ninagawa, explosive vivid complex color image language',
  '上田義彥｜靜默自然暗調': 'Inspired by Yoshihiko Ueda, quiet natural image language',
  '橫浪修｜群像留白秩序': 'Inspired by Osamu Yokonami, high-key minimalist image language',
  '川內倫子｜輕盈日常微光': 'Inspired by Rinko Kawauchi, airy high-key image language',
  '石田真澄｜柔亮底片空氣感': 'Inspired by Masumi Ishida, luminous summer film image language',
  '市橋織江｜透明自然低飽和': 'Inspired by Orie Ichihashi, transparent natural-light image language',
  '高橋洋子｜乾爽日光褪色': 'Inspired by Yoko Takahashi, breezy sun-bleached image language',
  '保羅・羅韋爾西｜柔霧高級時裝': 'Inspired by Paolo Roversi, soft haze editorial image language',
  '艾倫・馮・昂沃斯｜俏皮抓拍雜誌': 'Inspired by Ellen von Unwerth, playful editorial image language',
  '南・戈爾丁｜私人相簿粗粒子': 'Inspired by Nan Goldin, intimate diaristic image language',
  '尤爾根・特勒｜直閃反精緻': 'Inspired by Juergen Teller, raw direct-flash image language',
  '理察・阿維頓｜極簡留白肖像': 'Inspired by Richard Avedon, stripped-down editorial image language',
  '亞歷克・索斯｜寬鬆紀實敘事': 'Inspired by Alec Soth, spacious documentary image language',
  '莎莉・曼｜古典濕版記憶感': 'Inspired by Sally Mann, antique wet-plate image language',
  '沃夫岡・提爾曼斯｜生活切片隨拍': 'Inspired by Wolfgang Tillmans, casual everyday image language',
  '森山大道｜噪訊黑白暗調': 'Inspired by Daido Moriyama, gritty high-contrast monochrome image language',
  '荒木經惟｜私寫真親密': 'Inspired by Nobuyoshi Araki, raw intimate diaristic image language',
  '篠山紀信｜經典寫真名人肖像': 'Inspired by Kishin Shinoyama, polished Japanese portrait image language',
  '鈴木親｜年輕時尚生活感': 'Inspired by Chikashi Suzuki, relaxed film-editorial image language',
  '青山裕企｜青春寫真直接人像': 'Inspired by Yuki Aoyama, Japanese photobook image language',
  '奧山由之｜青春電影透明敘事': 'Inspired by Yuhki Toyama, tender cinematic image language',
  '萊斯利・基｜華麗明星商業感': 'Inspired by Leslie Kee, polished commercial portrait image language',
  '細江英公｜戲劇黑白藝術張力': 'Inspired by Eikoh Hosoe, dramatic monochrome art image language',
  '蓋・布爾丁｜鮮豔敘事時裝': 'Inspired by Guy Bourdin, bold narrative fashion image language',
  '邁爾斯・奧爾德里奇｜復古濃彩高製作': 'Inspired by Miles Aldridge, hyper-stylized fashion image language',
  '艾爾莎・布萊達｜霓虹低光孤寂': 'Inspired by Elsa Bleda, nocturnal neon image language',
};

export function buildPhotographyStylePrompt(style) {
  if (!style || isNoneLikeItem(style)) return '';

  const intro = STYLE_PROMPT_INTROS[style.zh] || 'editorial photography mood';
  const styleText = stripMarkdown(style.en).replace(/\s+/g, ' ').trim();
  if (!styleText) return intro;

  const dedupedStyleText = styleText.replace(/^Inspired by [^,]+,\s*/i, '');
  if (!dedupedStyleText) return intro;
  if (dedupedStyleText === styleText) return `${intro}. ${styleText}`;
  return `${intro}. ${dedupedStyleText}`;
}

export function getPhotographyStyleOptions(customLibrary = []) {
  return getEngineRuntime(customLibrary).flatCatalog.regional;
}

const DUO_PROMPT_OVERRIDES = {
  framing: {
    '特寫鏡頭 (Close-Up)': 'tight two-subject framing, both women clearly visible, shoulder-up composition, intimate close composition',
    '中景鏡頭 (Medium Shot)': 'medium shot, waist-up two-subject framing, both women clearly visible, balanced composition',
    '牛仔中景 (Cowboy Shot)': 'cowboy shot, knee-up two-subject framing, balanced spacing between both women, both subjects clearly visible',
    '全身鏡頭 (Full Body Shot)': 'full body shot, full-length two-subject framing, both women fully visible, balanced side-by-side composition',
  },
  angle: {
    '高位俯視鏡頭': 'high camera position, downward two-subject view, both women in frame',
    '平視高度鏡頭': 'eye-height camera, level duo perspective, both women readable',
    '肩部高度鏡頭': 'shoulder-level camera, level lens axis, upper-body duo viewpoint',
    '腰部高度鏡頭': 'waist-level camera, level lens axis, grounded duo perspective',
    '膝蓋高度鏡頭': 'knee-level camera, level lens axis, legs emphasized when visible',
    '地面高度鏡頭': 'floor-level camera, upward view toward both women, elongated duo perspective',
    '蟲眼視角鏡頭': "worm's-eye view, ultra-low upward camera, strong near-far scale distortion",
    '鳥瞰視角': "elevated bird's-eye duo view, both women small within surrounding space",
    '正上方俯視鏡頭': 'vertical top-down duo view, camera directly above, flattened graphic composition',
    '荷蘭角/傾斜 (Dutch Angle)': 'dutch angle, diagonal horizon, tilted two-subject frame',
  },
  orbit: {
    '正面 0 度': '0-degree front duo view, both torsos face camera',
    '左前 45 度': '45-degree front-left duo view, both torsos angled forward',
    '左側 90 度': '90-degree left-profile duo view, lateral torso orientation',
    '左後 135 度': '135-degree rear-left duo view, torsos stay rear-facing',
    '背面 180 度': '180-degree rear duo view, backs to camera, torsos rear-facing',
    '右後 225 度': '225-degree rear-right duo view, torsos stay rear-facing',
    '右側 270 度': '270-degree right-profile duo view, lateral torso orientation',
    '右前 315 度': '315-degree front-right duo view, both torsos angled forward',
  },
  lightDirection: {
    '柔和順光': 'soft frontal light across both women, even luminous facial clarity, balanced duo portrait lighting',
    '均勻平光': 'flat even light across both women, clean readable facial information, balanced duo exposure',
    '側向柔光': 'soft side light across both women, gentle dimensional contour, balanced duo editorial lighting',
    '逆光輪廓光': 'backlit two-subject image, glowing edge light on both silhouettes, gentle separation from the background',
    '窗格投影光': 'window-pattern light cast across both women, geometric shadow bands visible on faces, bodies, and clothing',
    '百葉窗條紋投影光': 'window-blind stripe light across both women, slatted daylight bands falling on faces, bodies, and clothing',
    '頂部照明': 'overhead top light across both women, downward facial shadows, clear vertical falloff across faces and torsos',
  },
  expression: {
    '直視鏡頭｜清透微笑': 'both women looking toward the camera, subtle shared smile, calm confident duo presence',
    '直視鏡頭｜平靜凝視': 'both women holding a calm direct gaze, composed neutral expression, quiet shared presence',
    '直視鏡頭｜自信淡笑': 'both women looking toward the camera with poised confident smiles, composed stylish duo presence',
    '直視鏡頭｜慵懶淡然': 'both women with relaxed half-lidded eyes, effortless calm expression, soft editorial duo mood',
    '直視鏡頭｜若有似無微笑': 'both women looking toward the camera with faint restrained smiles, subtle charming shared chemistry',
    '直視鏡頭｜無辜清透眼神': 'both women looking toward the camera with clear innocent eyes, delicate soft expression, pure shared mood',
    '抿唇忍笑｜俏皮輕鬆': 'both women holding back a small laugh, playful relaxed chemistry, light teasing shared mood',
    '望向遠方｜若有所思': 'both women gazing away or slightly off-camera, thoughtful mood, quiet shared atmosphere',
    '側望｜安靜出神': 'both women looking off to the side, understated absent-minded mood, soft distant shared focus',
    '低頭不看鏡頭｜內斂情緒': 'both women lowering their gaze away from camera, restrained inward emotion, quiet introspective duo mood',
    '向下視線｜內斂': 'both women sharing a downward gaze, restrained inward emotion, quiet introspective duo mood',
    '回眸側看｜輕柔注意': 'both women glancing back with soft sideward attention, gentle alertness, light narrative duo energy',
    '側向視線｜輕柔注意': 'both women sharing a soft sideward gaze, gentle alertness, light narrative duo energy',
    '閉眼感受光線｜安靜沉浸': 'both women with eyes gently closed, calm absorbed expression, quiet immersive duo atmosphere',
    '大笑｜自然喜悅': 'both women laughing naturally, candid joyful chemistry, lively duo energy',
  },
  pose: {
    '側身慵懶倚靠': 'two women leaning with relaxed asymmetry, effortless cool, natural shared balance',
    '坐姿/蜷縮 (脆弱感)': 'two women seated closely, curled relaxed posture, intimate introspective duo mood',
    '動態走路/動作殘影': 'two women walking together, dynamic movement, candid action shot',
    '高挑站姿': 'two women standing upright, confident posture, strong shared presence',
    '蹲姿前傾 (親近感)': 'two women crouching in a relaxed forward-leaning pose, approachable duo body language',
    '打開肩線微轉站姿': 'two women with open shoulders and slight body turns, balanced confident standing pose',
    '坐姿交叉腿': 'two women seated with composed crossed-leg posture, elegant shared body line',
    '抬手整理頭髮': 'two women adjusting their hair naturally, candid beauty gesture, soft shared movement',
    '托腮近距離姿勢': 'two women resting their faces lightly on their hands, intimate close duo pose',
    '放鬆坐姿': 'two women in a relaxed seated pose, soft natural posture, calm shared body language',
    '低頭垂視隨拍感': 'two women glancing downward in a candid off-guard posture, natural snapshot duo mood',
  },
};

function resolvePromptVariant(item, kind, subjectCount) {
  if (!item) return '';
  if (subjectCount !== 2) return item.en;
  return DUO_PROMPT_OVERRIDES[kind]?.[item.zh] || item.en;
}

function buildRoleHasPrompt(item, label) {
  if (!item || isNoneLikeItem(item)) return '';
  return `${label} has ${item.en}`;
}

function extractCharacterSlots(character) {
  const findSlot = (token) => character.find((item) => item.id?.includes(token) && !item.meta?.characterRole);
  const findRoleSlot = (token, role) => character.find((item) => item.id?.includes(token) && item.meta?.characterRole === role);
  return {
    bodyType: findSlot('character:體態-body-type:'),
    bodyTypeA: findRoleSlot('character:體態-body-type:', 'a'),
    bodyTypeB: findRoleSlot('character:體態-body-type:', 'b'),
    facialFeatures: findSlot('character:五官特徵-facial-features:'),
    facialFeaturesA: findRoleSlot('character:五官特徵-facial-features:', 'a'),
    facialFeaturesB: findRoleSlot('character:五官特徵-facial-features:', 'b'),
    skinDetails: findSlot('character:膚質特徵-skin-details:'),
    skinDetailsA: findRoleSlot('character:膚質特徵-skin-details:', 'a'),
    skinDetailsB: findRoleSlot('character:膚質特徵-skin-details:', 'b'),
    hairstyle: findSlot('character:髮型-hairstyle:'),
    hairstyleA: findRoleSlot('character:髮型-hairstyle:', 'a'),
    hairstyleB: findRoleSlot('character:髮型-hairstyle:', 'b'),
    hairStylingState: findSlot('character:髮絲整理狀態-hair-styling-state:'),
    hairStylingStateA: findRoleSlot('character:髮絲整理狀態-hair-styling-state:', 'a'),
    hairStylingStateB: findRoleSlot('character:髮絲整理狀態-hair-styling-state:', 'b'),
    hairColor: findSlot('character:髮色-hair-color:'),
    hairColorA: findRoleSlot('character:髮色-hair-color:', 'a'),
    hairColorB: findRoleSlot('character:髮色-hair-color:', 'b'),
    expression: findSlot(`character:${slugify(CHARACTER_EXPRESSION_CATEGORY)}:`),
    duoExpression: findSlot('character:雙人神情眼神-duo-expression:'),
    expressionA: findRoleSlot(`character:${slugify(CHARACTER_EXPRESSION_CATEGORY)}:`, 'a'),
    expressionB: findRoleSlot(`character:${slugify(CHARACTER_EXPRESSION_CATEGORY)}:`, 'b'),
    duoPose: findSlot('character:雙人構圖姿態-duo-pose:'),
    duoPoseBase: findSlot('character:雙人姿態基底-duo-pose-base:'),
    actionPose: findSlot('character:動作姿勢-action-pose:'),
    poseComposer: findSlot('character:姿勢組合器-pose-composer:'),
    pose: findSlot('character:姿勢與肢體語言-pose-body-language:'),
    specialAction: findSlot('character:特殊動作-special-actions:'),
  };
}

function projectBodyTypeCharacter(character, context) {
  if (!Array.isArray(character)) return character;
  if (isSpecialSubject(context.subject) || isCharacterProfileSubject(context.subject)) return character;

  const characterSlots = extractCharacterSlots(character);
  const bodyTypes = context?.subject?.count === 2
    ? [characterSlots.bodyTypeA, characterSlots.bodyTypeB].filter(Boolean)
    : [characterSlots.bodyType].filter(Boolean);
  if (bodyTypes.length === 0) return character;

  const compositionVisibility = getCompositionVisibilityProjection(context);
  const projectedBySource = new Map(bodyTypes.map((bodyType) => [
    bodyType,
    projectNormalBodyTypeItem(bodyType, compositionVisibility),
  ]));
  if ([...projectedBySource].every(([source, projected]) => source === projected)) return character;
  return character.flatMap((item) => {
    if (!projectedBySource.has(item)) return [item];
    const projected = projectedBySource.get(item);
    return projected ? [projected] : [];
  });
}

function extractWardrobeSlots(wardrobe) {
  const findSlot = (token) => wardrobe.find((item) => (
    item.id?.includes(token) &&
    !item.meta?.accessorySlot &&
    !item.meta?.wardrobeRole &&
    !item.meta?.outfitRole &&
    !item.meta?.specialOutfitRole
  ));
  const findRoleSlot = (token, role, layerSlot) => wardrobe.find((item) => item.id?.includes(token) && item.meta?.wardrobeRole === role && item.meta?.layerSlot === layerSlot);
  const specialOutfits = wardrobe.filter((item) => item.id?.includes('wardrobe:特殊穿搭-special-outfits:'));
  const outfitPresets = wardrobe.filter((item) => item.id?.includes('wardrobe:套裝-outfit-presets:'));
  const characterCardLayers = wardrobe.filter((item) => item.meta?.characterCardLayer);
  const findCharacterCardLayer = (key) => characterCardLayers.find((item) => item.meta?.characterCardLayer === key) || null;
  return {
    specialOutfit: specialOutfits.find((item) => !item.meta?.specialOutfitRole) || null,
    specialOutfitA: specialOutfits.find((item) => item.meta?.specialOutfitRole === 'a') || null,
    specialOutfitB: specialOutfits.find((item) => item.meta?.specialOutfitRole === 'b') || null,
    outfitPreset: outfitPresets.find((item) => !item.meta?.outfitRole) || null,
    outfitPresetA: outfitPresets.find((item) => item.meta?.outfitRole === 'a') || null,
    outfitPresetB: outfitPresets.find((item) => item.meta?.outfitRole === 'b') || null,
    top: findCharacterCardLayer('top') || findSlot('wardrobe:上身-tops:'),
    topA: findRoleSlot('wardrobe:上身-tops:', 'a', 'top'),
    topB: findRoleSlot('wardrobe:上身-tops:', 'b', 'top'),
    topFit: findSlot('wardrobe:上身版型-top-fit:'),
    topFitA: findRoleSlot('wardrobe:上身版型-top-fit:', 'a', 'topFit'),
    topFitB: findRoleSlot('wardrobe:上身版型-top-fit:', 'b', 'topFit'),
    topStyling: findSlot('wardrobe:上身穿法-top-styling:'),
    topStylingA: findRoleSlot('wardrobe:上身穿法-top-styling:', 'a', 'topStyling'),
    topStylingB: findRoleSlot('wardrobe:上身穿法-top-styling:', 'b', 'topStyling'),
    topPattern: findSlot('wardrobe:上身圖案-top-surface-design:'),
    topPatternA: findRoleSlot('wardrobe:上身圖案-top-surface-design:', 'a', 'topPattern'),
    topPatternB: findRoleSlot('wardrobe:上身圖案-top-surface-design:', 'b', 'topPattern'),
    dress: findCharacterCardLayer('dress') || findSlot('wardrobe:連身-dresses:'),
    dressA: findRoleSlot('wardrobe:連身-dresses:', 'a', 'dress'),
    dressB: findRoleSlot('wardrobe:連身-dresses:', 'b', 'dress'),
    pants: findCharacterCardLayer('bottom') || findSlot('wardrobe:褲裝-pants:'),
    pantsA: findRoleSlot('wardrobe:褲裝-pants:', 'a', 'pants'),
    pantsB: findRoleSlot('wardrobe:褲裝-pants:', 'b', 'pants'),
    skirt: findSlot('wardrobe:裙裝-skirts:'),
    skirtA: findRoleSlot('wardrobe:裙裝-skirts:', 'a', 'skirt'),
    skirtB: findRoleSlot('wardrobe:裙裝-skirts:', 'b', 'skirt'),
    bottomFit: findSlot('wardrobe:下身版型-bottom-fit:'),
    bottomFitA: findRoleSlot('wardrobe:下身版型-bottom-fit:', 'a', 'bottomFit'),
    bottomFitB: findRoleSlot('wardrobe:下身版型-bottom-fit:', 'b', 'bottomFit'),
    bottomRise: findSlot('wardrobe:下身腰線-bottom-rise:'),
    bottomRiseA: findRoleSlot('wardrobe:下身腰線-bottom-rise:', 'a', 'bottomRise'),
    bottomRiseB: findRoleSlot('wardrobe:下身腰線-bottom-rise:', 'b', 'bottomRise'),
    bottomPattern: findSlot('wardrobe:下身圖案-bottom-surface-design:'),
    bottomPatternA: findRoleSlot('wardrobe:下身圖案-bottom-surface-design:', 'a', 'bottomPattern'),
    bottomPatternB: findRoleSlot('wardrobe:下身圖案-bottom-surface-design:', 'b', 'bottomPattern'),
    legwear: findSlot('wardrobe:襪類-legwear:'),
    outerwear: findCharacterCardLayer('outerwear') || findSlot('wardrobe:外套-outerwear:'),
    outerwearFit: findSlot('wardrobe:外套版型-outerwear-fit:'),
    outerwearPattern: findSlot('wardrobe:外套圖案-outerwear-surface-design:'),
    outerwearOpening: findSlot('wardrobe:外套開合-outerwear-opening:'),
    outerwearStyling: findSlot('wardrobe:外套穿法-outerwear-styling:'),
    shoes: findCharacterCardLayer('shoes') || findSlot('wardrobe:鞋款-shoes:'),
    legwearA: findRoleSlot('wardrobe:襪類-legwear:', 'a', 'legwear'),
    outerwearA: findRoleSlot('wardrobe:外套-outerwear:', 'a', 'outerwear'),
    outerwearAFit: findRoleSlot('wardrobe:外套版型-outerwear-fit:', 'a', 'outerwearFit'),
    outerwearAPattern: findRoleSlot('wardrobe:外套圖案-outerwear-surface-design:', 'a', 'outerwearPattern'),
    outerwearAOpening: findRoleSlot('wardrobe:外套開合-outerwear-opening:', 'a', 'outerwearOpening'),
    outerwearAStyling: findRoleSlot('wardrobe:外套穿法-outerwear-styling:', 'a', 'outerwearStyling'),
    shoesA: findRoleSlot('wardrobe:鞋款-shoes:', 'a', 'shoes'),
    legwearB: findRoleSlot('wardrobe:襪類-legwear:', 'b', 'legwear'),
    outerwearB: findRoleSlot('wardrobe:外套-outerwear:', 'b', 'outerwear'),
    outerwearBFit: findRoleSlot('wardrobe:外套版型-outerwear-fit:', 'b', 'outerwearFit'),
    outerwearBPattern: findRoleSlot('wardrobe:外套圖案-outerwear-surface-design:', 'b', 'outerwearPattern'),
    outerwearBOpening: findRoleSlot('wardrobe:外套開合-outerwear-opening:', 'b', 'outerwearOpening'),
    outerwearBStyling: findRoleSlot('wardrobe:外套穿法-outerwear-styling:', 'b', 'outerwearStyling'),
    shoesB: findRoleSlot('wardrobe:鞋款-shoes:', 'b', 'shoes'),
    headphones: wardrobe.find((item) => item.meta?.accessorySlot === 'headphones' && !item.meta?.wardrobeRole),
    faceCovering: wardrobe.find((item) => item.meta?.accessorySlot === 'faceCovering' && !item.meta?.wardrobeRole),
    headphonesA: wardrobe.find((item) => item.meta?.accessorySlot === 'headphones' && item.meta?.wardrobeRole === 'a'),
    faceCoveringA: wardrobe.find((item) => item.meta?.accessorySlot === 'faceCovering' && item.meta?.wardrobeRole === 'a'),
    headphonesB: wardrobe.find((item) => item.meta?.accessorySlot === 'headphones' && item.meta?.wardrobeRole === 'b'),
    faceCoveringB: wardrobe.find((item) => item.meta?.accessorySlot === 'faceCovering' && item.meta?.wardrobeRole === 'b'),
    headAccessory: findCharacterCardLayer('headAccessory') || findSlot('wardrobe:頭部配件-head-accessories:'),
    eyewear: findCharacterCardLayer('eyewear') || findSlot('wardrobe:眼鏡-eyewear:'),
    eyewearColor: findSlot('wardrobe:眼鏡配色-eyewear-color:'),
    eyewearPlacement: findSlot('wardrobe:眼鏡配戴方式-eyewear-placement:'),
    earrings: findCharacterCardLayer('earrings') || findSlot('wardrobe:耳環-earrings:'),
    nosePiercing: findSlot('wardrobe:鼻部穿孔-nose-piercings:'),
    lipPiercing: findSlot('wardrobe:唇部穿孔-lip-piercings:'),
    neckAccessory: findCharacterCardLayer('neckAccessory') || findSlot('wardrobe:頸部-neck-accessories:'),
    waistAccessory: findCharacterCardLayer('waistAccessory') || findSlot('wardrobe:腰部配件-waist-accessories:'),
    headAccessoryA: findRoleSlot('wardrobe:頭部配件-head-accessories:', 'a', 'headAccessory'),
    eyewearA: findRoleSlot('wardrobe:眼鏡-eyewear:', 'a', 'eyewear'),
    eyewearAColor: findRoleSlot('wardrobe:眼鏡配色-eyewear-color:', 'a', 'eyewearColor'),
    eyewearAPlacement: findRoleSlot('wardrobe:眼鏡配戴方式-eyewear-placement:', 'a', 'eyewearPlacement'),
    earringsA: findRoleSlot('wardrobe:耳環-earrings:', 'a', 'earrings'),
    neckAccessoryA: findRoleSlot('wardrobe:頸部-neck-accessories:', 'a', 'neckAccessory'),
    waistAccessoryA: findRoleSlot('wardrobe:腰部配件-waist-accessories:', 'a', 'waistAccessory'),
    headAccessoryB: findRoleSlot('wardrobe:頭部配件-head-accessories:', 'b', 'headAccessory'),
    eyewearB: findRoleSlot('wardrobe:眼鏡-eyewear:', 'b', 'eyewear'),
    eyewearBColor: findRoleSlot('wardrobe:眼鏡配色-eyewear-color:', 'b', 'eyewearColor'),
    eyewearBPlacement: findRoleSlot('wardrobe:眼鏡配戴方式-eyewear-placement:', 'b', 'eyewearPlacement'),
    earringsB: findRoleSlot('wardrobe:耳環-earrings:', 'b', 'earrings'),
    neckAccessoryB: findRoleSlot('wardrobe:頸部-neck-accessories:', 'b', 'neckAccessory'),
    waistAccessoryB: findRoleSlot('wardrobe:腰部配件-waist-accessories:', 'b', 'waistAccessory'),
  };
}

function hasTopLift(context) {
  return context.underbustTop && !context.referencePersonPreview
    && context.poseResolution?.gesture?.id === UNDERBUST_TEE_GESTURE_ID;
}

function hasManualLiftTop(context) {
  return hasTopLift(context) && !context.underbustTop.useWardrobe;
}

function hasWaistbandLift(context) {
  return context.waistbandLift && !context.referencePersonPreview
    && context.poseResolution?.gesture?.id === WAISTBAND_LIFT_GESTURE_ID;
}

function hasAdjustedTop(context) {
  return context.adjustTop && !context.referencePersonPreview
    && context.poseResolution?.gesture?.id === ADJUST_TOP_GESTURE_ID;
}

function applyBoundGarmentGesture(gesture, context) {
  if (!gesture || context.referencePersonPreview) return gesture;
  if (gesture.id === UNDERBUST_TEE_GESTURE_ID && context.underbustTop) {
    const { useWardrobe, item, grip, color } = context.underbustTop;
    if (useWardrobe) return context.poseResolution.gesture;
    return withUnderbustTop(gesture, grip, composeWearableColorPrompt(item.en, color));
  }
  if (gesture.id === WAISTBAND_LIFT_GESTURE_ID && context.waistbandLift) {
    const { item, color, profile } = context.waistbandLift;
    return withWaistbandLift(gesture, profile.sides, composeWearableColorPrompt(item.en, color));
  }
  if (gesture.id === ADJUST_TOP_GESTURE_ID && context.adjustTop) {
    const { item, color, profile } = context.adjustTop;
    return withAdjustedTop(gesture, profile.action, composeWearableColorPrompt(item.en, color));
  }
  return gesture;
}

function projectGestureTopColor(colors, context) {
  if (hasAdjustedTop(context)) return { ...colors, topColor: context.adjustTop.color || null };
  if (hasManualLiftTop(context)) return { ...colors, topColor: context.underbustTop.color || null };
  return colors;
}

function projectGestureWardrobe(wardrobe, context) {
  if (hasWaistbandLift(context)) {
    const { pants, skirt, bottomFit, bottomRise, bottomPattern } = extractWardrobeSlots(wardrobe);
    const remaining = wardrobe.filter(item => ![pants, skirt, bottomFit, bottomRise, bottomPattern].includes(item) && !isHemOverlapStyling(item));
    // Stockings read the garment worn in this shot. Its name belongs to the gesture sentence.
    return addConditionalGarterBeltLayer([context.waistbandLift.catalogItem, ...remaining]).slice(1);
  }
  const projection = getCompositionVisibilityProjection(context);
  const lift = hasTopLift(context) && context.underbustTop;
  if (lift?.useWardrobe) {
    // Keep C's actual garment in Wardrobe. Suppress only waist-level styling
    // in this shot; the independent character reference still uses the source.
    const { top, topStyling } = extractWardrobeSlots(wardrobe);
    return wardrobe.filter(item => item !== topStyling || !liftConflictsWithStyling(item))
      .map(item => item === top ? { ...item, meta: { ...item.meta, liftedTop: true } } : item);
  }
  const adjustedTop = hasAdjustedTop(context);
  if (!lift && !adjustedTop && (!context.raisedHem || !isRaisedTopHemGesture(context.poseResolution?.gesture?.id)
    || projection.pose?.mode === 'omit')) return wardrobe;
  const { top, topFit, topStyling, topPattern } = extractWardrobeSlots(wardrobe);
  const remaining = wardrobe.filter(item => item !== top && item !== topFit && item !== topStyling && item !== topPattern);
  // A chest or tighter crop may show the shirt while keeping the hands out of
  // the pose description. Keep the same garment even when the action is cropped.
  if (lift && (projection.pose?.mode === 'omit' || projection.bucket === COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP)) {
    const { item } = lift;
    const id = item.id === 'tee' ? 'wardrobe:上身-tops:underbust-gesture-tee' : item.id;
    return [...remaining, { id, zh: item.zh, en: item.en, meta: { liftedTop: true, gestureOwnedTop: true } }];
  }
  if (adjustedTop && projection.pose?.mode === 'omit') return [...remaining, context.adjustTop.item];
  return remaining;
}

function isCharacterCardLayerSlot(item, key = '') {
  if (!item?.meta?.characterCardLayer) return false;
  return key ? item.meta.characterCardLayer === key : true;
}

function stripCharacterCardWardrobeText(value, wardrobe) {
  const sourceText = String(value || '').replace(/\s+/g, ' ').trim();
  if (!sourceText || !Array.isArray(wardrobe)) return sourceText;

  const cardLayerSources = [...new Set(
    wardrobe
      .filter((item) => item?.meta?.characterCardLayer)
      .map((item) => stripMarkdown(item.en || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
  )].sort((left, right) => right.length - left.length);
  if (cardLayerSources.length === 0) return sourceText;

  const lead = sourceText.match(/^She wears\b/i)?.[0] || '';
  let output = lead ? sourceText.slice(lead.length).trim() : sourceText;
  for (const source of cardLayerSources) {
    output = output.replace(new RegExp(escapeRegExpPattern(source), 'gi'), ' ');
  }

  output = output
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .replace(/\.{2,}/g, '.')
    .replace(/(?:^|,\s*)(?:layered over|worn over|paired with)\s*(?=,|\.|$)/gi, '')
    .replace(/(?:,\s*)?(?:layered over|worn over|paired with)\s*$/gi, '')
    .replace(/\s+\./g, '.')
    .replace(/\s+/g, ' ')
    .replace(/^\s*[,.;:]\s*|\s*[,.;:]\s*$/g, '')
    .trim();

  return output ? (lead ? `${lead} ${output}` : output) : '';
}

function getCharacterCardWardrobeSourceTexts(subject, locks = {}, wardrobe = null) {
  if (!isCharacterProfileSubject(subject)) return [];

  const card = getRuntimeCharacterCards().find((entry) => entry.id === subject.id);
  if (!card) return [];

  const variant = getCharacterCardVariantFromLocks({ ...(locks || {}), characterProfileId: subject.id });
  const layerMap = getEffectiveCharacterCardWardrobeLayers(card, variant);
  const layerKeys = shouldImportCharacterCardWardrobeLayers(locks)
    ? variant.includedWardrobeLayers
    : Object.keys(layerMap);
  const sourceTexts = layerKeys
    .map((key) => layerMap[key]?.prompt)
    .filter(Boolean);

  const importedSourceTexts = Array.isArray(wardrobe)
    ? wardrobe
        .filter((item) => item?.meta?.characterCardLayer)
        .map((item) => item.en)
        .filter(Boolean)
    : [];

  return [...new Set([...sourceTexts, ...importedSourceTexts]
    .map((source) => stripMarkdown(source).replace(/\s+/g, ' ').trim())
    .filter(Boolean))]
    .sort((left, right) => right.length - left.length);
}

function buildWardrobeColors(wardrobeSlots, locks, random = Math.random) {
  const hasOutfitPreset = Boolean(
    (wardrobeSlots.outfitPreset && !isNoneLikeItem(wardrobeSlots.outfitPreset)) ||
    (wardrobeSlots.outfitPresetA && !isNoneLikeItem(wardrobeSlots.outfitPresetA)) ||
    (wardrobeSlots.outfitPresetB && !isNoneLikeItem(wardrobeSlots.outfitPresetB))
  );
  // Each of two people keeps the colours of their own garments, whatever the other one wears.
  const hasOutfitPresetA = Boolean(wardrobeSlots.outfitPresetA && !isNoneLikeItem(wardrobeSlots.outfitPresetA));
  const hasOutfitPresetB = Boolean(wardrobeSlots.outfitPresetB && !isNoneLikeItem(wardrobeSlots.outfitPresetB));
  const hasCompleteLook = Boolean(
    (wardrobeSlots.specialOutfit && !isNoneLikeItem(wardrobeSlots.specialOutfit)) ||
    (wardrobeSlots.outfitPreset && !isNoneLikeItem(wardrobeSlots.outfitPreset)) ||
    (wardrobeSlots.dress && !isNoneLikeItem(wardrobeSlots.dress) && !isCharacterCardLayerSlot(wardrobeSlots.dress))
  );
  const hasCompleteLookA = Boolean(
    (wardrobeSlots.specialOutfitA && !isNoneLikeItem(wardrobeSlots.specialOutfitA)) ||
    (wardrobeSlots.outfitPresetA && !isNoneLikeItem(wardrobeSlots.outfitPresetA)) ||
    (wardrobeSlots.dressA && !isNoneLikeItem(wardrobeSlots.dressA))
  );
  const hasCompleteLookB = Boolean(
    (wardrobeSlots.specialOutfitB && !isNoneLikeItem(wardrobeSlots.specialOutfitB)) ||
    (wardrobeSlots.outfitPresetB && !isNoneLikeItem(wardrobeSlots.outfitPresetB)) ||
    (wardrobeSlots.dressB && !isNoneLikeItem(wardrobeSlots.dressB))
  );
  const normalizedLocks = normalizeLegacyOutfitPresetColors(locks || {});
  const completeLookPalette = hasCompleteLook ? getCompleteLookPaletteOption(normalizedLocks.completeLookPaletteId) : null;
  const completeLookPaletteA = hasCompleteLookA ? getCompleteLookPaletteOption(normalizedLocks.completeLookPaletteAId) : null;
  const completeLookPaletteB = hasCompleteLookB ? getCompleteLookPaletteOption(normalizedLocks.completeLookPaletteBId) : null;
  const topBottomPalette = getTopBottomPaletteOption(normalizedLocks.topBottomPaletteId, {}, random);
  const topBottomPaletteA = getTopBottomPaletteOption(normalizedLocks.topBottomPaletteAId, {}, random);
  const topBottomPaletteB = getTopBottomPaletteOption(normalizedLocks.topBottomPaletteBId, {
    topColors: [topBottomPaletteA?.topColor].filter(Boolean),
    bottomColors: [topBottomPaletteA?.bottomColor].filter(Boolean),
  }, random);
  const pickGarmentColor = (lockedId, avoidColors = []) => {
    const lockedColor = getGarmentColorOption(lockedId);
    return lockedColor || sampleColorAvoiding(SHARED_COLOR_OPTIONS, avoidColors.filter(Boolean), (item) => item, random);
  };
  const lockedTopAColor = getGarmentColorOption(normalizedLocks.topAColorId);
  const lockedTopBColor = getGarmentColorOption(normalizedLocks.topBColorId);
  const lockedDressAColor = getGarmentColorOption(normalizedLocks.dressAColorId);
  const lockedDressBColor = getGarmentColorOption(normalizedLocks.dressBColorId);
  const lockedBottomAColor = getGarmentColorOption(normalizedLocks.bottomAColorId);
  const lockedBottomBColor = getGarmentColorOption(normalizedLocks.bottomBColorId);
  const outfitPresetColor = wardrobeSlots.outfitPreset && !isNoneLikeItem(wardrobeSlots.outfitPreset)
    ? topBottomPalette?.topColor || getOutfitPresetColorOption(normalizedLocks.outfitPresetColorId) || sampleNonNone(OUTFIT_PRESET_COLOR_OPTIONS, random)
    : null;
  const outfitPresetAColor = wardrobeSlots.outfitPresetA && !isNoneLikeItem(wardrobeSlots.outfitPresetA)
    ? topBottomPaletteA?.topColor || getOutfitPresetColorOption(normalizedLocks.outfitPresetAColorId) || sampleNonNone(OUTFIT_PRESET_COLOR_OPTIONS, random)
    : null;
  const outfitPresetBColor = wardrobeSlots.outfitPresetB && !isNoneLikeItem(wardrobeSlots.outfitPresetB)
    ? topBottomPaletteB?.topColor || getOutfitPresetColorOption(normalizedLocks.outfitPresetBColorId) || sampleNonNone(OUTFIT_PRESET_COLOR_OPTIONS, random)
    : null;
  const outfitPresetPrimaryColor = wardrobeSlots.outfitPreset && !isNoneLikeItem(wardrobeSlots.outfitPreset)
    ? topBottomPalette?.topColor
      || getOutfitPresetColorOption(normalizedLocks.outfitPresetPrimaryColorId)
      || getOutfitPresetColorOption(normalizedLocks.outfitPresetColorId)
      || sampleNonNone(OUTFIT_PRESET_COLOR_OPTIONS, random)
    : null;
  const outfitPresetContrastColor = wardrobeSlots.outfitPreset && !isNoneLikeItem(wardrobeSlots.outfitPreset)
    ? topBottomPalette?.bottomColor || getOutfitPresetColorOption(normalizedLocks.outfitPresetContrastColorId)
    : null;
  const outfitPresetLockedPalette = wardrobeSlots.outfitPreset && !isNoneLikeItem(wardrobeSlots.outfitPreset)
    ? getOutfitPresetLockedPaletteOption(normalizedLocks.outfitPresetLockedPaletteId)
    : null;
  const outfitPresetAPrimaryColor = wardrobeSlots.outfitPresetA && !isNoneLikeItem(wardrobeSlots.outfitPresetA)
    ? topBottomPaletteA?.topColor
      || getOutfitPresetColorOption(normalizedLocks.outfitPresetAPrimaryColorId)
      || getOutfitPresetColorOption(normalizedLocks.outfitPresetAColorId)
      || sampleNonNone(OUTFIT_PRESET_COLOR_OPTIONS, random)
    : null;
  const outfitPresetAContrastColor = wardrobeSlots.outfitPresetA && !isNoneLikeItem(wardrobeSlots.outfitPresetA)
    ? topBottomPaletteA?.bottomColor || getOutfitPresetColorOption(normalizedLocks.outfitPresetAContrastColorId)
    : null;
  const outfitPresetALockedPalette = wardrobeSlots.outfitPresetA && !isNoneLikeItem(wardrobeSlots.outfitPresetA)
    ? getOutfitPresetLockedPaletteOption(normalizedLocks.outfitPresetALockedPaletteId)
    : null;
  const outfitPresetBPrimaryColor = wardrobeSlots.outfitPresetB && !isNoneLikeItem(wardrobeSlots.outfitPresetB)
    ? topBottomPaletteB?.topColor
      || getOutfitPresetColorOption(normalizedLocks.outfitPresetBPrimaryColorId)
      || getOutfitPresetColorOption(normalizedLocks.outfitPresetBColorId)
      || sampleNonNone(OUTFIT_PRESET_COLOR_OPTIONS, random)
    : null;
  const outfitPresetBContrastColor = wardrobeSlots.outfitPresetB && !isNoneLikeItem(wardrobeSlots.outfitPresetB)
    ? topBottomPaletteB?.bottomColor || getOutfitPresetColorOption(normalizedLocks.outfitPresetBContrastColorId)
    : null;
  const outfitPresetBLockedPalette = wardrobeSlots.outfitPresetB && !isNoneLikeItem(wardrobeSlots.outfitPresetB)
    ? getOutfitPresetLockedPaletteOption(normalizedLocks.outfitPresetBLockedPaletteId)
    : null;
  const hasBottom = (wardrobeSlots.pants && !isNoneLikeItem(wardrobeSlots.pants) && !isCharacterCardLayerSlot(wardrobeSlots.pants)) || (wardrobeSlots.skirt && !isNoneLikeItem(wardrobeSlots.skirt) && !isCharacterCardLayerSlot(wardrobeSlots.skirt));
  const hasBottomA = (wardrobeSlots.pantsA && !isNoneLikeItem(wardrobeSlots.pantsA)) || (wardrobeSlots.skirtA && !isNoneLikeItem(wardrobeSlots.skirtA));
  const hasBottomB = (wardrobeSlots.pantsB && !isNoneLikeItem(wardrobeSlots.pantsB)) || (wardrobeSlots.skirtB && !isNoneLikeItem(wardrobeSlots.skirtB));
  const topColor = !hasOutfitPreset && wardrobeSlots.top && !isNoneLikeItem(wardrobeSlots.top) && !isCharacterCardLayerSlot(wardrobeSlots.top)
    ? topBottomPalette?.topColor || pickGarmentColor(normalizedLocks.topColorId)
    : null;
  const topAColor = !hasOutfitPresetA && wardrobeSlots.topA && !isNoneLikeItem(wardrobeSlots.topA)
    ? topBottomPaletteA?.topColor || lockedTopAColor || pickGarmentColor('', [topBottomPaletteB?.topColor, lockedTopBColor])
    : null;
  const topBColor = !hasOutfitPresetB && wardrobeSlots.topB && !isNoneLikeItem(wardrobeSlots.topB)
    ? topBottomPaletteB?.topColor || lockedTopBColor || pickGarmentColor('', [topAColor])
    : null;
  const dressColor = !hasOutfitPreset && wardrobeSlots.dress && !isNoneLikeItem(wardrobeSlots.dress) && !isCharacterCardLayerSlot(wardrobeSlots.dress) ? topBottomPalette?.topColor || pickGarmentColor(normalizedLocks.dressColorId) : null;
  const dressAColor = !hasOutfitPresetA && wardrobeSlots.dressA && !isNoneLikeItem(wardrobeSlots.dressA) ? topBottomPaletteA?.topColor || lockedDressAColor || pickGarmentColor('', [topBottomPaletteB?.topColor, lockedDressBColor]) : null;
  const dressBColor = !hasOutfitPresetB && wardrobeSlots.dressB && !isNoneLikeItem(wardrobeSlots.dressB) ? topBottomPaletteB?.topColor || lockedDressBColor || pickGarmentColor('', [dressAColor]) : null;
  const bottomColor = !hasOutfitPreset && hasBottom ? topBottomPalette?.bottomColor || pickGarmentColor(normalizedLocks.bottomColorId) : null;
  const bottomAColor = !hasOutfitPresetA && hasBottomA ? topBottomPaletteA?.bottomColor || lockedBottomAColor || pickGarmentColor('', [topBottomPaletteB?.bottomColor, lockedBottomBColor]) : null;
  const bottomBColor = !hasOutfitPresetB && hasBottomB ? topBottomPaletteB?.bottomColor || lockedBottomBColor || pickGarmentColor('', [bottomAColor]) : null;
  const legwearColor = wardrobeSlots.legwear && !isNoneLikeItem(wardrobeSlots.legwear) ? getLegwearColorOption(normalizedLocks.legwearColorId) || sampleNonNone(SHARED_COLOR_OPTIONS, random) : null;
  const outerwearColor = wardrobeSlots.outerwear && !isNoneLikeItem(wardrobeSlots.outerwear) && !isCharacterCardLayerSlot(wardrobeSlots.outerwear) ? getGarmentColorOption(normalizedLocks.outerwearColorId) || sampleNonNone(SHARED_COLOR_OPTIONS, random) : null;
  const shoesColor = wardrobeSlots.shoes && !isNoneLikeItem(wardrobeSlots.shoes) && !isCharacterCardLayerSlot(wardrobeSlots.shoes) ? getLayerColorOption(normalizedLocks.shoesColorId) || sampleNonNone(SHARED_COLOR_OPTIONS, random) : null;
  const legwearAColor = wardrobeSlots.legwearA && !isNoneLikeItem(wardrobeSlots.legwearA) ? getLegwearColorOption(normalizedLocks.legwearAColorId) || sampleNonNone(SHARED_COLOR_OPTIONS, random) : null;
  const outerwearAColor = wardrobeSlots.outerwearA && !isNoneLikeItem(wardrobeSlots.outerwearA) ? getGarmentColorOption(normalizedLocks.outerwearAColorId) || sampleNonNone(SHARED_COLOR_OPTIONS, random) : null;
  const shoesAColor = wardrobeSlots.shoesA && !isNoneLikeItem(wardrobeSlots.shoesA) ? getLayerColorOption(normalizedLocks.shoesAColorId) || sampleNonNone(SHARED_COLOR_OPTIONS, random) : null;
  const legwearBColor = wardrobeSlots.legwearB && !isNoneLikeItem(wardrobeSlots.legwearB) ? getLegwearColorOption(normalizedLocks.legwearBColorId) || sampleNonNone(SHARED_COLOR_OPTIONS, random) : null;
  const outerwearBColor = wardrobeSlots.outerwearB && !isNoneLikeItem(wardrobeSlots.outerwearB) ? getGarmentColorOption(normalizedLocks.outerwearBColorId) || sampleNonNone(SHARED_COLOR_OPTIONS, random) : null;
  const shoesBColor = wardrobeSlots.shoesB && !isNoneLikeItem(wardrobeSlots.shoesB) ? getLayerColorOption(normalizedLocks.shoesBColorId) || sampleNonNone(SHARED_COLOR_OPTIONS, random) : null;
  const headAccessoryColor = wardrobeSlots.headAccessory
    && !isNoneLikeItem(wardrobeSlots.headAccessory)
    && !isCharacterCardLayerSlot(wardrobeSlots.headAccessory)
    ? pickGarmentColor(normalizedLocks.headAccessoryColorId)
    : null;
  const headAccessoryAColor = wardrobeSlots.headAccessoryA
    && !isNoneLikeItem(wardrobeSlots.headAccessoryA)
    && !isCharacterCardLayerSlot(wardrobeSlots.headAccessoryA)
    ? pickGarmentColor(normalizedLocks.headAccessoryAColorId, [getGarmentColorOption(normalizedLocks.headAccessoryBColorId)])
    : null;
  const headAccessoryBColor = wardrobeSlots.headAccessoryB
    && !isNoneLikeItem(wardrobeSlots.headAccessoryB)
    && !isCharacterCardLayerSlot(wardrobeSlots.headAccessoryB)
    ? pickGarmentColor(normalizedLocks.headAccessoryBColorId, [headAccessoryAColor])
    : null;
  return {
    completeLookPalette,
    completeLookPaletteA,
    completeLookPaletteB,
    outfitPresetColor,
    outfitPresetAColor,
    outfitPresetBColor,
    outfitPresetPrimaryColor,
    outfitPresetContrastColor,
    outfitPresetLockedPalette,
    outfitPresetAPrimaryColor,
    outfitPresetAContrastColor,
    outfitPresetALockedPalette,
    outfitPresetBPrimaryColor,
    outfitPresetBContrastColor,
    outfitPresetBLockedPalette,
    topBottomPalette,
    topBottomPaletteA,
    topBottomPaletteB,
    topColor,
    topAColor,
    topBColor,
    dressColor,
    dressAColor,
    dressBColor,
    bottomColor,
    bottomAColor,
    bottomBColor,
    legwearColor,
    outerwearColor,
    shoesColor,
    legwearAColor,
    outerwearAColor,
    shoesAColor,
    legwearBColor,
    outerwearBColor,
    shoesBColor,
    headAccessoryColor,
    headAccessoryAColor,
    headAccessoryBColor,
  };
}

function buildColoredGrokPrompt(item, color = null, { preset = false, pattern = null, styling = null, fit = null, rise = null, secondaryColor = null } = {}) {
  if (item?.meta?.outerwear) return buildOuterwearColoredPrompt(item, color, { pattern, styling, fit });
  if (!item || isNoneLikeItem(item)) return '';
  const base = appendWardrobePromptSearchAlias(item, stripMarkdown(item.en).replace(/\s+/g, ' ').trim());
  if (!base) return '';
  if (item.zh === '赤腳' || /bare feet|visible toes/i.test(base)) return base;
  const isOuterwear = item.id?.includes('wardrobe:外套-outerwear:');
  const isSimpleOversizeFit = isOuterwear && fit?.zh === 'Oversize';
  const patternText = pattern && !isNoneLikeItem(pattern)
    ? stripMarkdown(pattern.en).replace(/\s+/g, ' ').trim()
    : '';
  const fitText = fit && !isNoneLikeItem(fit) && !isSimpleOversizeFit
    ? stripMarkdown(fit.en).replace(/\s+/g, ' ').trim()
    : '';
  const riseText = rise && !isNoneLikeItem(rise)
    ? stripMarkdown(rise.en).replace(/\s+/g, ' ').trim()
    : '';
  const secondaryColorText = secondaryColor && color && !isNoneLikeItem(secondaryColor) && !isNoneLikeItem(color)
    ? `dress palette from top to bottom: ${describeWearableColorTarget('upper/main dress area', color)}, ${describeWearableColorTarget('lower hem or skirt area', secondaryColor)}`
    : '';
  let stylingText = styling && !isNoneLikeItem(styling)
    ? stripMarkdown(styling.en).replace(/\s+/g, ' ').trim()
    : '';
  if (isOuterwear && styling?.zh === '正常穿著') {
    stylingText = 'outerwear worn normally on both shoulders in a standard outer-layer position';
  }
  const detailText = [riseText, fitText, patternText, stylingText, secondaryColorText].filter(Boolean).join(', ');
  const baseWithFit = isSimpleOversizeFit ? `oversized ${base}` : base;
  if (!color || isNoneLikeItem(color)) return detailText ? `${baseWithFit}, ${detailText}` : baseWithFit;

  if (preset) {
    return composeWearableColorPrompt(base.replace(/^wearing\s+/i, ''), color);
  }

  const coloredBase = composeItemWearableColorPrompt(item, base, color);
  const styledBase = isSimpleOversizeFit ? `oversized ${coloredBase}` : coloredBase;
  return detailText ? `${styledBase}, ${detailText}` : styledBase;
}

function buildCompleteLookDressPrompt(item, color = null, palette = null, options = {}) {
  const text = appendCompleteLookPaletteDirection(buildColoredGrokPrompt(item, color, options), palette);
  return item?.meta?.closedOuterwearProjection ? projectClosedInnerLook(text) : text;
}

// A2: only the derived chest model owns this region-aware dress projection.
// Main crops keep their historical classifier; opaque closed coats keep hiding inner color.
function buildChestDressRegionalPrompt(item, colors, context, completeText) {
  const pair = colors.topBottomPalette;
  const eligible = context.framing?.id === 'chest-up-portrait-reference'
    && context.subject?.count === 1
    && item?.id?.startsWith('wardrobe:連身-dresses:')
    && !item.meta?.closedOuterwearProjection
    && pair?.topColor?.en && pair?.bottomColor?.en
    && !isNoneLikeItem(pair.topColor) && !isNoneLikeItem(pair.bottomColor)
    && colors.dressColor?.en === pair.topColor.en;
  if (!eligible) return buildMainDressRegionalPrompt(item, colors.dressColor, colors.completeLookPalette, pair?.bottomColor, context, completeText);

  // Reproject authored dress details without painting the whole dress with its upper color.
  // Fixed source colors and complete-look palette details remain in their original source.
  const source = buildCompleteLookDressPrompt(item, null, colors.completeLookPalette);
  const visible = filterCompleteLookPromptForFraming(source, context);
  return visible
    ? `${visible}, ${describeWearableColorTarget('upper/main dress area', pair.topColor)}`
    : visible;
}

// Main near crops use region ownership from the resolved pair, independently per person.
function buildMainDressRegionalPrompt(item, color, palette, secondaryColor, context, completeText = null) {
  const source = completeText ?? buildCompleteLookDressPrompt(item, color, palette, { secondaryColor });
  const projection = getCompositionVisibilityProjection(context);
  if (context?.framing?.id === 'chest-up-portrait-reference'
    || !['headShoulders', 'chestUp', 'mediumWaist'].includes(projection.bucket)
    || !item?.id?.startsWith('wardrobe:連身-dresses:')
    || item.meta?.closedOuterwearProjection
    || !color?.en || !secondaryColor?.en || isNoneLikeItem(color) || isNoneLikeItem(secondaryColor)) {
    return filterCompleteLookPromptForFraming(source, context);
  }
  const visible = filterCompleteLookPromptForFraming(buildCompleteLookDressPrompt(item, null, palette), context);
  return visible ? `${visible}, ${describeWearableColorTarget('upper/main dress area', color)}` : visible;
}

function joinNaturalList(parts = []) {
  const filtered = parts.filter(Boolean);
  if (filtered.length === 0) return '';
  if (filtered.length === 1) return filtered[0];
  if (filtered.length === 2) return `${filtered[0]} and ${filtered[1]}`;
  return `${filtered.slice(0, -1).join(', ')}, and ${filtered[filtered.length - 1]}`;
}

function describeOutfitColorTargets(targets = []) {
  const phraseMap = {
    latex_bodysuit: 'the latex bodysuit',
    integrated_choker: 'the integrated choker',
    opera_gloves: 'the opera-length gloves',
    hip_straps: 'the hip straps',
    thigh_harness_straps: 'the thigh harness straps',
    zip_front_trim: 'the zip-front trim',
    corset_bodice: 'the corset bodice',
    main_leather_panels: 'the main leather panels',
    lower_half_base_panels: 'the lower-half base panels',
    lace_trims: 'the lace trims',
    embroidery: 'the embroidery',
    mesh_panel_accents: 'the mesh panel accents',
    ribbon_lacing: 'the ribbon lacing',
    latex_mini_dress: 'the latex mini dress',
    minor_trim_accents: 'the minor trim accents',
    panel_edges: 'the panel edges',
    linen_shirt: 'the linen shirt',
    overall_tonal_palette: 'the overall tonal palette',
    silk_camisole: 'the silk camisole',
    wide_leg_trousers: 'the wide-leg trousers',
    main_outfit_body: 'the main outfit body',
    inner_layer: 'the inner layer',
    subtle_structural_accents: 'the subtle structural accents',
    outer_layer: 'the outer layer',
    largest_garment_block: 'the largest garment block',
    bottoms: 'the bottom layer',
    graphic_accents: 'the graphic accents',
    main_loungewear_body: 'the main loungewear body',
    pants: 'the pants',
    soft_trim_accents: 'the soft trim accents',
    main_top_or_dress_layer: 'the main top or dress layer',
    long_shirt: 'the long shirt',
    pleated_skirt: 'the pleated skirt',
    secondary_tonal_accents: 'the secondary tonal accents',
    main_sportswear_pieces: 'the main sportswear pieces',
    stripes: 'the stripe details',
    paneling: 'the paneling',
    shorts_or_inner_layer: 'the shorts or inner layer',
    accent_trims: 'the accent trims',
    tailored_outer_layer: 'the tailored outer layer',
    main_suit_body: 'the main suit body',
    shirt_layer: 'the shirt layer',
    skirt_or_trousers: 'the skirt or trousers',
    trim_accents: 'the trim accents',
    main_resortwear_body: 'the main resortwear body',
    cover_up: 'the cover-up layer',
    belt: 'the belt',
    main_nightlife_garment: 'the main nightlife garment',
    panel_accents: 'the panel accents',
    dress_body: 'the dress body',
    optional_secondary_trim_areas: 'the secondary trim areas',
    halter_mini_dress: 'the halter mini dress',
    minor_edge_accents: 'the edge accents',
    bondage_straps: 'the bondage straps',
    latex_accent_areas: 'the latex accent areas',
    main_dress_body: 'the main dress body',
    lace: 'the lace details',
    collar: 'the collar',
    corset_lines: 'the corset lines',
    ruffle_accents: 'the ruffle accents',
    dress_main_fabric: 'the main dress fabric',
    frills: 'the frills',
    bows: 'the bows',
    hem_trim: 'the hem trim',
    lingerie_base_fabric: 'the lingerie base fabric',
    lace_panels: 'the lace panels',
    ribbons: 'the ribbons',
    scalloped_trim: 'the scalloped trim',
    swimwear_body: 'the swimwear body',
    tie_details: 'the tie details',
    trim: 'the trim',
    cheongsam_body: 'the cheongsam body',
    cheongsam_base_fabric: 'the cheongsam base fabric',
    kimono_robe: 'the kimono robe',
    obi_sash: 'the obi sash',
    collar_layers: 'the collar layers',
    yukata_body: 'the yukata body',
    outer_robe: 'the outer robe',
    inner_collar: 'the inner collar',
    waist_sash: 'the waist sash',
    main_hanfu_body: 'the main hanfu body',
    sleeve_edge: 'the sleeve edges',
    waist_line: 'the waist line',
    bodysuit_body: 'the bodysuit body',
    cuffs: 'the cuffs',
    apron: 'the apron',
    ruffles: 'the ruffles',
    headpiece: 'the headpiece',
    bikini_base_fabric: 'the bikini base fabric',
    neck_collar: 'the neck collar',
    uniform_body: 'the uniform body',
    skirt: 'the skirt',
    scarf: 'the scarf',
    sailor_trim_lines: 'the sailor-style trim lines',
    neck_bow: 'the neck bow',
    inner_accent_line: 'the inner accent line',
    lace_underskirt_accents: 'the lace underskirt accents',
    main_dress_fabric: 'the main dress fabric',
    contrast_trim: 'the contrast trim',
    lace_up_ribbon: 'the lace-up ribbon',
    underskirt: 'the underskirt',
    tape_wrap_bands: 'all tape wrap bands',
    knit_top: 'the knit top',
    main_skirt_fabric: 'the main skirt fabric',
    striped_bow: 'the striped bow',
    ruffle_panels: 'the ruffle panels',
    lace_inner_layer: 'the lace inner layer',
  };

  return joinNaturalList(targets.map((target) => phraseMap[target] || target.replace(/_/g, ' ')));
}

function describeLockedPalette(lockedPalette, targets = [], lockedOptional = false) {
  const targetText = describeOutfitColorTargets(targets);
  const paletteId = lockedPalette?.id || '';
  const paletteText = lockedPalette?.en || '';

  if (!targetText) return '';

  const paletteMap = {
    'metallic-gold': `${targetText} kept in fixed metallic gold`,
    'metallic-silver': `${targetText} kept in fixed metallic silver`,
    'classic-black-trim': `${targetText} kept in crisp classic black`,
    'classic-white-apron': `${targetText} kept in classic clean white`,
    'classic-white-cuff-collar': `${targetText} kept in classic clean white`,
    'classic-school-navy-trim': `${targetText} kept in a classic navy uniform trim scheme`,
  };

  if (paletteId && paletteMap[paletteId]) return paletteMap[paletteId];
  if (paletteText && paletteId !== 'none') return `${targetText} kept in ${paletteText}`;

  if (targets.some((target) => /metal|grommet|buckle|ring|hardware|button/.test(target))) {
    return `${targetText} kept in fixed metallic tones`;
  }

  if (lockedOptional) {
    return `${targetText} can retain a classic signature color scheme`;
  }

  return `${targetText} kept in fixed signature colors`;
}

function stripOutfitColorSelectionControls(value) {
  return String(value || '')
    .replace(/,?\s*\b(?:dominant|main|primary)?\s*(?:satin|swim|metallic|textile|uniform|coat|leather|jersey|towel|fabric)?\s*color\s+controlled\s+by\s+the\s+outfit\s+color\s+selection\b/gi, '')
    .replace(/,?\s*\btonal\s+palette\s+controlled\s+by\s+the\s+outfit\s+color\s+selection\b/gi, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/\s*,\s*$/g, '')
    .trim();
}

function materializeOutfitPresetPrimaryColorBehavior(base, meta, primaryColor) {
  const primaryColorText = buildWearableColorDescription(primaryColor);
  if (!primaryColorText) {
    return { text: base, consumedPrimary: false };
  }

  if (primaryColor.meta?.primaryMaterial === true) {
    const primaryTargetText = describeOutfitColorTargets(meta?.colorTargets?.primary || []);
    const materialTargetText = primaryTargetText || 'the primary outfit surfaces';
    const text = `${stripOutfitColorSelectionControls(base)}, ${materialTargetText} rendered in ${primaryColorText}`;
    return {
      text,
      consumedPrimary: true,
    };
  }

  if (meta?.primaryColorBehavior !== 'replace_caution_tape_surface') {
    return { text: base, consumedPrimary: false };
  }
  if (!isAdhesiveTapeWrapOutfitPresetSource(base)) {
    return { text: base, consumedPrimary: false };
  }

  const text = String(base || '').replace(
    /\bsafety-yellow tape surfaces with repeating bold black uppercase CAUTION lettering and solid black rectangular warning blocks\b/i,
    describeWearableColorTarget('glossy tape surfaces', primaryColor)
  );
  return {
    text,
    consumedPrimary: text !== base,
  };
}

function buildOutfitPresetPrompt(item, colorState = {}) {
  const projectedItem = item?.meta?.closedOuterwearProjection ? {
    ...item, meta: { ...item.meta, colorTargets: Object.fromEntries(
      Object.entries(item.meta.colorTargets || {}).map(([key, targets]) => [key, targets.filter(target => {
        const role = classifyCompleteLookWardrobeFragment(describeOutfitColorTargets([target]));
        return role !== 'top' && role !== 'outerwear';
      })])
    ) },
  } : item;
  const text = buildUnprojectedOutfitPresetPrompt(projectedItem, colorState);
  return item?.meta?.closedOuterwearProjection ? projectClosedInnerLook(text) : text;
}

function buildUnprojectedOutfitPresetPrompt(item, colorState = {}) {
  if (!item || isNoneLikeItem(item)) return '';

  const base = stripMarkdown(item.en).replace(/\s+/g, ' ').trim().replace(/^wearing\s+/i, '');
  if (!base) return '';

  const meta = item.meta || {};
  const colorTargets = meta.colorTargets || {};
  const colorMode = meta.colorMode || 'primary';
  // Authored fixed palettes own every garment color; retain latent saved controls.
  if (colorMode === 'fixed') return base;
  const lockedOptional = Boolean(meta.lockedOptional);

  const primaryColor = meta.shirtBlackBottom && meta.closedOuterwearProjection && !colorTargets.primary?.length
    ? null : colorState.primary || colorState.legacy || null;
  const contrastColor = colorState.contrast || null;
  const lockedPalette = colorState.lockedPalette || null;
  const completeLookPalette = colorState.completeLookPalette || null;
  const primaryColorText = buildWearableColorDescription(primaryColor);
  const contrastColorText = buildWearableColorDescription(contrastColor);
  const bindings = materializeOutfitColorBindings(base, meta.colorTextBindings, {
    primaryColorText, contrastColorText, primaryMaterial: primaryColor?.meta?.primaryMaterial === true,
  });
  const primaryBehavior = materializeOutfitPresetPrimaryColorBehavior(bindings?.text ?? base, meta, primaryColor);

  if (!meta.colorMode || !colorTargets || Object.keys(colorTargets).length === 0) {
    const visualBase = stripOutfitColorSelectionControls(primaryBehavior.text);
    if (primaryBehavior.consumedPrimary) {
      const contrastSuffix = contrastColor && !isNoneLikeItem(contrastColor)
        ? `, ${describeGarmentColorRole('secondary garment', contrastColor)}`
        : '';
      return appendCompleteLookPaletteDirection(`${visualBase}${contrastSuffix}`, completeLookPalette);
    }
    if (primaryColor && contrastColor && !isNoneLikeItem(primaryColor) && !isNoneLikeItem(contrastColor)) {
      return appendCompleteLookPaletteDirection(`${visualBase}, ${describeGarmentColorRole('primary garment', primaryColor)}, ${describeGarmentColorRole('secondary garment', contrastColor)}`, completeLookPalette);
    }
    return appendCompleteLookPaletteDirection(composeWearableColorPrompt(visualBase, primaryColor), completeLookPalette);
  }

  const materializedBase = bindings
    ? { ...bindings, text: primaryBehavior.text }
    : materializeOutfitColorControls(primaryBehavior.text, { primaryColorText, contrastColorText });
  const details = [];
  const primaryTargets = colorTargets.primary || [];
  const contrastTargets = colorTargets.contrast || [];
  const lockedTargets = colorTargets.locked || [];

  if (primaryColor && !isNoneLikeItem(primaryColor) && !materializedBase.consumedPrimary && !primaryBehavior.consumedPrimary) {
    const targetText = describeOutfitColorTargets(primaryTargets);
    details.push(describeWearableColorTarget(targetText || 'main outfit color', primaryColor));
  }

  if (colorMode !== 'primary' && contrastColor && !isNoneLikeItem(contrastColor) && contrastTargets.length > 0 && !materializedBase.consumedContrast) {
    const contrastText = describeOutfitColorTargets(contrastTargets);
    if (contrastText) details.push(describeWearableColorTarget(contrastText, contrastColor));
  }

  if (colorMode === 'primary_contrast_locked' && lockedTargets.length > 0) {
    const lockedText = describeLockedPalette(lockedPalette, lockedTargets, lockedOptional);
    if (lockedText) details.push(lockedText);
  }

  const coloredBase = materializedBase.text || primaryBehavior.text || base;
  const coloredText = details.length > 0 ? `${coloredBase}, ${details.join(', ')}` : coloredBase;
  // These two reviewed presets own a black lower garment. A complete-look
  // palette can influence only the visible shirt, never their fixed bottom.
  if (meta.shirtBlackBottom) {
    const paletteText = completeLookPalette && !isNoneLikeItem(completeLookPalette)
      ? stripMarkdown(completeLookPalette.en || '').trim() : '';
    return paletteText && colorTargets.primary?.length
      ? `${coloredText}, shirt palette inspired by ${paletteText}` : coloredText;
  }
  return appendCompleteLookPaletteDirection(coloredText, completeLookPalette);
}

function buildSpecialOutfitPrompt(item) {
  if (!item || isNoneLikeItem(item)) return '';
  const base = stripMarkdown(item.en || '')
    .replace(/\s+/g, ' ')
    .replace(/^complete outfit:\s*/i, '')
    .trim();
  const outfitText = item.meta?.suppressSpecialOutfitHairstyle
    ? stripSpecialOutfitHairstyleDescription(base)
    : base;
  // 特殊穿搭原句自帶配色,不接完整造型色系;舊選值保留在存檔,不寫進 Prompt。
  const text = appendCompleteLookPaletteDirection(outfitText, null);
  return item.meta?.closedOuterwearProjection ? projectClosedInnerLook(text) : text;
}

// Project already-resolved sources only. The source wardrobe, colors and saved
// selection remain intact; complete looks retain their lower pieces/accessories.
function projectShootingWardrobe(wardrobe, context, neutral = false) {
  const preserveInnerLayer = hasTopLift(context) || hasAdjustedTop(context);
  if (wardrobe.some(item=>item.meta?.waistParts)) wardrobe = projectWaist(wardrobe,neutral ? null : context.wardrobeView,extractWardrobeSlots(wardrobe));
  if (!neutral) wardrobe = projectEars(wardrobe, context.wardrobeView);
  return projectWardrobeForView(wardrobe, { ...context, preserveInnerLayer }, extractWardrobeSlots(wardrobe), neutral);
}

function projectClosedOuterwearWardrobe(wardrobe) {
  const slots = extractWardrobeSlots(wardrobe);
  const hidden = new Set();
  const bundled = new Set();
  for (const suffix of ['', 'A', 'B']) {
    if (!isFullyClosedOpening(slots[`outerwear${suffix}Opening`] || (suffix ? null : slots.outerwearOpening))) continue;
    const coat = slots[`outerwear${suffix}`];
    if (!coat || isNoneLikeItem(coat)) continue;
    const styling = slots[`outerwear${suffix}Styling`] || (suffix ? null : slots.outerwearStyling);
    if (styling && !outerwearStylingAllowsClosed(styling)) hidden.add(styling);
    if (closedInnerLayerIsVisible(coat)) continue;
    for (const key of ['top', 'topFit', 'topStyling', 'topPattern']) {
      if (slots[`${key}${suffix}`]) hidden.add(slots[`${key}${suffix}`]);
    }
    for (const key of ['dress', 'outfitPreset', 'specialOutfit']) {
      if (slots[`${key}${suffix}`]) bundled.add(slots[`${key}${suffix}`]);
    }
  }
  if (!hidden.size && !bundled.size) return wardrobe;
  return wardrobe.filter(item => !hidden.has(item)).map(item => bundled.has(item)
    ? { ...item, meta: { ...item.meta, closedOuterwearProjection: true } } : item);
}

function projectClosedInnerLook(text) {
  let upperDetails = false;
  return splitGptSpecialOutfitFragments(text).flatMap(source => splitMixedCompleteLookWardrobeFragment(source)).flatMap(fragment => {
    // A paired dress palette is split into fragments before role classification.
    // Its upper-color fragment can still contain "dress" in the prefix; remove
    // it before that word is mistaken for a surviving lower dress identity.
    if (/upper\/main dress area/i.test(fragment)) return [];
    const role = classifyCompleteLookWardrobeFragment(fragment);
    if (role === 'top' || role === 'outerwear') { upperDetails = true; return []; }
    if (role === 'dress') {
      upperDetails = true;
      const identity = fragment.match(/\b(?:(?:silk|satin|cotton|lace|latex|leather|denim|velvet)\s+)?(?:(?:micro|mini|midi|maxi|short|long|ankle-length|floor-length)\s+)?(?:dress|gown|qipao|cheongsam|kimono|yukata)\b/i);
      const color = identity ? fragment.slice(identity.index + identity[0].length).match(/\bin\s+[^,;]+/i)?.[0] || '' : '';
      return identity ? [`lower portion of the ${identity[0]}${color ? ` ${color}` : ''}`] : [];
    }
    if (role) { upperDetails = false; return [fragment]; }
    if (/\b(?:neckline|collar|sleeves?|straps?|bust|chest|shoulders?|bodice|upper\/main dress area)\b/i.test(fragment)) return [];
    if (/\b(?:hem|skirt|lower-half|lower hem|lower garment|lower outfit|pleats?|slit)\b/i.test(fragment)) return [fragment];
    return upperDetails ? [] : [fragment];
  }).filter(Boolean).join(', ');
}

function getCompositionVisibilityProjection(context) {
  return context?.compositionVisibility || createCompositionVisibilityProjection(context?.framing, {
    fixedCompositionActive: isFixedCompositionSetActive(context?.fixedCompositionSet)
      && !fixedSetAllowsFramingVariation(context?.fixedCompositionSet),
  });
}

// Wardrobe is a resolved outfit context; its retention must not widen the
// independently projected pose, body, camera or scene.
function retainResolvedWardrobe(projection) {
  return { ...projection, wardrobe: { ...COMPOSITION_VISIBILITY_CONTRACT.fullBody.wardrobe, retainResolved: true } };
}

function isCompleteCompositionProjection(projection) {
  return projection?.bucket === COMPOSITION_VISIBILITY_BUCKETS.UNCONSTRAINED
    || projection?.bucket === COMPOSITION_VISIBILITY_BUCKETS.FIXED_COMPOSITION
    || projection?.bucket === COMPOSITION_VISIBILITY_BUCKETS.FULL_BODY;
}

function isCompleteWardrobeProjection(projection) {
  return projection?.wardrobe?.retainResolved === true || isCompleteCompositionProjection(projection);
}

function shouldHideWardrobeSectionForProjection(projection) {
  return !['top', 'dress', 'outerwear'].some((role) => projection?.wardrobe?.roles?.includes(role));
}

function classifyCompleteLookWardrobeFragment(fragment) {
  const text = stripMarkdown(fragment || '').replace(/\s+/g, ' ').trim();
  if (!text) return '';

  if (/\b(?:bag|handbag|shoulder bag|crossbody|tote|backpack|purse|clutch|satchel|pouch|kinchaku|wallet)\b/i.test(text)) return 'bag';
  if (/\b(?:headband|headscarf|bandana|cap|hat|beret|beanie|hood|hair clips?|claw clips?|barrettes?|face masks?|respirators?|gas masks?)\b/i.test(text)) return 'headAccessory';
  if (/\b(?:sunglasses|eyeglasses|glasses)\b/i.test(text)) return 'eyewear';
  if (/\b(?:earrings?|ear studs?)\b/i.test(text)) return 'earrings';
  if (/\b(?:scarf tie|necktie|neck tie|lanyard|necklace|choker|pendant|collarbone chain|neck chain)\b/i.test(text)) return 'neckAccessory';
  if (/\b(?:bracelets?|bangles?|wristwatch|watch)\b/i.test(text)) return 'wristAccessory';
  if (/\b(?:rings?)\b/i.test(text)) return 'ring';
  if (/\b(?:waist belt|hip belt|waist chain)\b/i.test(text)) return 'waistAccessory';
  if (/\b(?:stockings?|socks?|tights|pantyhose|leg warmers?|hosiery|garter straps?)\b/i.test(text)) return 'legwear';
  if (/\b(?:skirts?|shorts|hot pants|pants|trousers|jeans|leggings|bottoms?|panties|briefs|culottes|skorts?|sweatpants|chaps)\b/i.test(text)) return 'bottom';
  if (/\b(?:boots?|shoes?|sandals?|sneakers?|heels?|pumps?|loafers?|mary janes?|slippers?|mules?|clogs?|footwear|bare feet|barefoot)\b/i.test(text)) return 'shoes';
  if (/\b(?:jacket|coat|cardigan|blazer|cape|cloak|shawl|bolero|windbreaker|cover-up|outerwear|robe|haori|hooded zip-front layer|layered over)\b/i.test(text)) return 'outerwear';
  if (/\b(?:dress|gown|qipao|cheongsam|kimono|yukata)\b/i.test(text)) return 'dress';
  if (/\b(?:tops?|shirt|tee|t-shirt|blouse|camisole|tank|bra|bralette|corset|bodice|bustier|sweater|pullover|hoodie|vest|halter|bikini top|tube top|crop(?:ped)?|bodysuit|romper|uniform|sailor blouse)\b/i.test(text)) return 'top';
  return '';
}

function shouldKeepWardrobeRoleForContext(role, context, text = '') {
  return shouldProjectWardrobeRole(getCompositionVisibilityProjection(context), role, text);
}

const EXPLICIT_WARDROBE_FIT_ANCHOR_CONFIGS = [
  { lockKey: 'topFitId', fitSlot: 'topFit', garmentSlot: 'top', role: 'top' },
  { lockKey: 'bottomFitId', fitSlot: 'bottomFit', garmentSlot: 'pants', fallbackGarmentSlot: 'skirt', role: 'bottom' },
  { lockKey: 'outerwearFitId', fitSlot: 'outerwearFit', garmentSlot: 'outerwear', role: 'outerwear' },
];

function getExplicitWardrobeFitAnchors(context, wardrobeSlots) {
  if (
    context?.subject?.count !== 1
    || isSpecialSubject(context.subject)
    || isCharacterProfileSubject(context.subject)
    || isFixedCompositionSetActive(context.fixedCompositionSet)
    || context.fixedFramingCompositionOpening
    || context.supineSurfaceOnly
    || !wardrobeSlots
  ) return [];

  return EXPLICIT_WARDROBE_FIT_ANCHOR_CONFIGS.flatMap((config) => {
    const lockValue = context.locks?.[config.lockKey];
    if (!lockValue || isRandomLockValue(lockValue)) return [];

    const fit = wardrobeSlots[config.fitSlot];
    const garment = wardrobeSlots[config.garmentSlot] || (
      config.fallbackGarmentSlot ? wardrobeSlots[config.fallbackGarmentSlot] : null
    );
    if (isNoneLikeItem(fit) || isNoneLikeItem(garment)) return [];
    // Authored outerwear fit is already resolved into the garment identity.
    if (config.role === 'outerwear' && garment?.meta?.outerwear) return [];

    const text = normalizeWardrobePromptText(fit?.en || '');
    if (!text || !shouldKeepWardrobeRoleForContext(config.role, context, text)) return [];
    return [{ role: config.role, text }];
  });
}

function isCompleteLookLowerTorsoFragment(fragment) {
  return /\b(?:navel|abdomen|midriff|belly|stomach|lower torso|waistline|hipbones?|hips?)\b/i.test(fragment || '');
}

function shouldKeepAdhesiveTapeWrapFragment(fragment, sourceText, projection) {
  if (!isAdhesiveTapeWrapOutfitPresetSource(sourceText)) return true;

  const zone = /\b(?:upper and lower bust|chest|ribcage|shoulder)\b/i.test(fragment)
    ? 'upperBody'
    : /\b(?:waist|abdomen)\b/i.test(fragment)
      ? 'waist'
      : /\b(?:hip|pelvis)\b/i.test(fragment)
        ? 'hip'
        : /\bthigh\b/i.test(fragment)
          ? 'thigh'
          : '';
  return !zone || projection?.wardrobe?.detailZones?.includes(zone);
}

function splitMixedCompleteLookWardrobeFragment(fragment) {
  const tuckedMatch = String(fragment || '').match(/^(.+?\b(?:top|shirt|tee|t-shirt|blouse|camisole|tank|bra|bralette|corset|bodice|bustier))\s+tucked(?:\s+\w+){0,3}\s+into\s+(.+)$/i);
  return tuckedMatch ? [tuckedMatch[1], tuckedMatch[2]] : [fragment];
}

function isHemLengthOnlyFragment(fragment) {
  return /\b(?:short|mini|micro|midi|long|ankle-length|floor-length)\s+hem\b/i.test(fragment || '');
}

function projectDressIdentityFragment(fragment, projection) {
  if (!fragment || !/\b(?:dress|gown)\b/i.test(fragment)) return fragment;
  if (projection?.wardrobe?.detailZones?.includes('thigh')) return fragment;
  return fragment
    .replace(/\b(?:micro|mini|midi|maxi|short|long|ankle-length|floor-length)\s+(?=(?:dress|gown)\b)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function projectBottomIdentityFragment(fragment, projection) {
  if (!fragment || projection?.wardrobe?.retainResolved || projection?.bucket !== COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST) return fragment;
  const normalized = stripMarkdown(fragment).replace(/\s+/g, ' ').trim();
  if (!normalized || /\b(?:lower crop edge|lower edge of the crop)\b/i.test(normalized)) return normalized;
  return `${normalized} at the lower crop edge`;
}

function filterCompleteLookPromptForFraming(value, context) {
  const projection = getCompositionVisibilityProjection(context);
  const text = stripMarkdown(value || '').replace(/\s+/g, ' ').trim();
  if (!text || isCompleteWardrobeProjection(projection)) return text;

  const buckets = {
    style: [],
    top: [],
    dress: [],
    bottom: [],
    outerwear: [],
    legwear: [],
    shoes: [],
    bag: [],
    headAccessory: [],
    eyewear: [],
    earrings: [],
    neckAccessory: [],
    wristAccessory: [],
    ring: [],
    waistAccessory: [],
    passthrough: [],
  };

  for (const sourceFragment of splitGptSpecialOutfitFragments(text)) {
    for (const fragment of splitMixedCompleteLookWardrobeFragment(sourceFragment)) {
      if (!shouldKeepAdhesiveTapeWrapFragment(fragment, text, projection)) continue;
      const role = classifyCompleteLookWardrobeFragment(fragment);
      if (!role) {
        if (!projection.wardrobe.detailZones.includes('waist') && isCompleteLookLowerTorsoFragment(fragment)) continue;
        if (!projection.wardrobe.detailZones.includes('thigh') && isHemLengthOnlyFragment(fragment)) continue;
        buckets.passthrough.push(fragment);
        continue;
      }
      if (!shouldProjectWardrobeRole(projection, role, fragment)) continue;
      buckets[role].push(
        role === 'dress'
          ? projectDressIdentityFragment(fragment, projection)
          : role === 'bottom'
            ? projectBottomIdentityFragment(fragment, projection)
            : fragment
      );
    }
  }

  buckets.passthrough = buckets.passthrough.filter((fragment) => {
    if (/\b(?:controlled by|color selection|palette|coordinated top-to-bottom|selected\s+(?:main\s+)?(?:fabric|uniform|satin|dress|latex|swim fabric|tonal palette|color))\b/i.test(fragment)) return true;
    if (!/\b(?:look|styling|outfit)\b/i.test(fragment)) return true;
    buckets.style.push(fragment);
    return false;
  });

  const orderedFragments = [
    ...buckets.style,
    ...buckets.top,
    ...buckets.dress,
    ...buckets.bottom,
    ...buckets.outerwear,
    ...buckets.legwear,
    ...buckets.shoes,
    ...buckets.bag,
    ...buckets.headAccessory,
    ...buckets.eyewear,
    ...buckets.earrings,
    ...buckets.neckAccessory,
    ...buckets.wristAccessory,
    ...buckets.ring,
    ...buckets.waistAccessory,
    ...buckets.passthrough,
  ];

  return orderedFragments.join(', ');
}

function buildVisibleSpecialOutfitPrompt(item, palette = null, context = null) {
  const text = filterCompleteLookPromptForFraming(buildSpecialOutfitPrompt(item, palette), context);
  // 姿勢寫得出來時,配件從穿搭移到手上;近景省略姿勢或角色參考圖則保留原句。
  const moved = context?.accessory?.moved;
  if (!moved?.length || context.referencePersonPreview || context.compositionVisibility?.pose?.mode === 'omit') return text;
  return removeMovedAccessories(text, moved);
}

function buildVisibleOutfitPresetPrompt(item, colorState = {}, context = null) {
  return filterCompleteLookPromptForFraming(buildOutfitPresetPrompt(item, colorState), context);
}

function isUpperCropVisibilityBucket(bucket) {
  return bucket === COMPOSITION_VISIBILITY_BUCKETS.FACE_DETAIL
    || bucket === COMPOSITION_VISIBILITY_BUCKETS.HEAD_SHOULDERS
    || bucket === COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP;
}

function filterZImageWardrobeAddonForFraming(value, context, roleOverride = '') {
  const text = stripMarkdown(value || '').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  const role = roleOverride || classifyCompleteLookWardrobeFragment(text);
  return shouldKeepWardrobeRoleForContext(role, context, text)
    ? (role === 'bottom' ? projectBottomIdentityFragment(text, getCompositionVisibilityProjection(context)) : text)
    : '';
}

function cleanVisibilityFilteredText(value) {
  return stripMarkdown(value || '')
    .replace(/\s+/g, ' ')
    .replace(/\s*;\s*/g, '; ')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*;/g, ';')
    .replace(/;\s*,/g, ';')
    .replace(/,\s*\./g, '.')
    .replace(/;\s*\./g, '.')
    .replace(/\.\s*,/g, ',')
    .trim();
}

function filterFaceOnlyTorsoAngleText(value, context) {
  if (!isFaceOnlyCloseupFramingItem(context?.framing)) return value;
  return stripMarkdown(value || '')
    .replace(/\bfront three-quarter torso angle\b/gi, 'front three-quarter face angle')
    .replace(/\bfrontal torso toward camera\b/gi, 'frontal face toward camera')
    .trim();
}

function filterZImagePoseForFraming(value, context) {
  const bucket = getCompositionVisibilityProjection(context).bucket;
  let text = stripMarkdown(value || '').replace(/\s+/g, ' ').trim();
  if (
    !text
    || bucket === COMPOSITION_VISIBILITY_BUCKETS.UNCONSTRAINED
    || bucket === COMPOSITION_VISIBILITY_BUCKETS.FIXED_COMPOSITION
    || bucket === COMPOSITION_VISIBILITY_BUCKETS.FULL_BODY
  ) return text;

  if (isUpperCropVisibilityBucket(bucket)) {
    text = text
      .replace(/\bShe is sitting with grounded forward-leaning seated arrangement,\s*upper body angled forward with stable seated weight\b/gi, 'She holds a low seated posture with the upper body leaning forward')
      .replace(/\bgrounded forward-leaning seated arrangement,\s*upper body angled forward with stable seated weight\b/gi, 'low seated posture with the upper body leaning forward')
      .replace(/\bsitting on the floor with grounded forward-leaning seated arrangement\b/gi, 'low seated posture with the upper body leaning forward')
      .replace(/\bhead turned into a clean side profile with the face oriented away from the camera\b/gi, 'head turned into a readable three-quarter profile with facial features still visible');
  }

  const lowerBodyPoseClause = (part) => {
    if (isUpperCropVisibilityBucket(bucket)) {
      return /\b(?:supporting on floor|supporting on the floor|resting on the leg|hands? on thighs?|upper-leg|hand holding the knee|near knees?|knees?|thighs?|ankles?|shoe|feet|foot|toes?|heels?|floor-seated|sitting on the floor|kneeling on floor|lying on floor|lower abdomen|one knee raised|legs? naturally|legs? extended|cross-legged|leg-cross|feet grounded)\b/i.test(part);
    }
    if (
      bucket === COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST
      || bucket === COMPOSITION_VISIBILITY_BUCKETS.COWBOY_KNEE
    ) {
      return /\b(?:shoe|feet|foot|toes?|heels?|ankles?)\b/i.test(part);
    }
    return false;
  };

  const parts = text
    .split(/\s*;\s*/)
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => !lowerBodyPoseClause(part));

  return cleanVisibilityFilteredText(parts.join('; '));
}

const OUTERWEAR_SINGLE_SHOULDER_STYLING_TEXT = 'slipped down over one upper arm, with the neckline lowered on that side and the opposite shoulder still covered';
const OUTERWEAR_DOUBLE_SHOULDER_STYLING_TEXT = 'slid down off both shoulders and hanging around both upper arms, both arms still in the sleeves';
const LEGACY_OUTERWEAR_DOUBLE_SHOULDER_STYLING_TEXT = 'halfway taken off, hanging around both upper arms with both shoulders fully uncovered and both arms still in the sleeves';

function buildOuterwearStylingLeadText(styling, { minimal = false } = {}) {
  if (!styling || isNoneLikeItem(styling)) return '';
  if (styling.zh === '正常穿著') {
    return minimal ? '' : 'outerwear worn normally on both shoulders';
  }
  if (styling.zh === '單肩露出') {
    return OUTERWEAR_SINGLE_SHOULDER_STYLING_TEXT;
  }
  if (styling.zh === '雙肩露出') {
    return legacyWardrobeModifierOrder ? LEGACY_OUTERWEAR_DOUBLE_SHOULDER_STYLING_TEXT : OUTERWEAR_DOUBLE_SHOULDER_STYLING_TEXT;
  }
  return stripMarkdown(styling.en || '').replace(/\s+/g, ' ').trim();
}

function buildOuterwearFirstPrompt(baseLayerText, outerwearItem, outerwearColor, outerwearFit, outerwearPattern, outerwearOpening, outerwearStyling, { minimal = false } = {}) {
  if (isFullyClosedOpening(outerwearOpening) && !closedInnerLayerIsVisible(outerwearItem)) return '';
  if (!baseLayerText || !outerwearItem || isNoneLikeItem(outerwearItem)) return '';
  const outerwearText = buildOuterwearColoredPrompt(outerwearItem, outerwearColor, {
    fit: outerwearFit,
    pattern: outerwearPattern,
    opening: outerwearOpening,
    styling: outerwearStyling,
    minimalStyling: minimal,
  });
  if (!outerwearText) return baseLayerText;
  const joined = [
    outerwearText,
    `layered over ${baseLayerText}`,
  ].filter(Boolean).join(', ');
  return joined;
}

function buildDuoWardrobeText(wardrobeSlots, wardrobeColors, context = null) {
  const normalizeWearable = (value) => stripMarkdown(value || '')
    .replace(/\s+/g, ' ')
    .replace(/^wearing\s+/i, '')
    .trim();
  const joinParts = (parts) => parts.map(normalizeWearable).filter(Boolean).join(', ');
  const differentiationText = shouldAddDuoWardrobeDifferentiationPrompt(context, wardrobeSlots)
    ? DUO_WARDROBE_DIFFERENTIATION_PROMPT
    : '';
  const specialAText = normalizeWearable(buildVisibleSpecialOutfitPrompt(wardrobeSlots.specialOutfitA, wardrobeColors.completeLookPaletteA, context));
  const specialBText = normalizeWearable(buildVisibleSpecialOutfitPrompt(wardrobeSlots.specialOutfitB, wardrobeColors.completeLookPaletteB, context));
  const specialSharedText = normalizeWearable(buildVisibleSpecialOutfitPrompt(wardrobeSlots.specialOutfit, wardrobeColors.completeLookPalette, context));
  const hasRoleSpecialOutfit = Boolean(specialAText || specialBText);
  if (specialSharedText) {
    return {
      mode: 'shared-special-outfit',
      clothingText: `both wearing complete special outfit: ${specialSharedText}`,
      stylingText: `both women share the complete special outfit: ${specialSharedText}, no additional clothing or accessory overrides`,
    };
  }
  const buildSharedAddonText = () => joinParts([
    buildOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors),
    buildColoredGrokPrompt(wardrobeSlots.legwear, wardrobeColors.legwearColor),
    buildColoredGrokPrompt(wardrobeSlots.shoes, wardrobeColors.shoesColor),
    buildAccessoryPrompt(wardrobeSlots.waistAccessory),
  ]);
  const buildRoleAddonText = (role) => {
    const suffix = role === 'a' ? 'A' : 'B';
    return joinParts([
      buildRoleOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors, role),
      buildColoredGrokPrompt(wardrobeSlots[`legwear${suffix}`], wardrobeColors[`legwear${suffix}Color`]),
      buildColoredGrokPrompt(wardrobeSlots[`shoes${suffix}`], wardrobeColors[`shoes${suffix}Color`]),
      buildAccessoryPrompt(wardrobeSlots[`waistAccessory${suffix}`]),
    ]);
  };
  const buildSharedMainText = () => {
    const dressText = normalizeWearable(buildCompleteLookDressPrompt(wardrobeSlots.dress, wardrobeColors.dressColor, wardrobeColors.completeLookPalette, { secondaryColor: wardrobeColors.topBottomPalette?.bottomColor }));
    const topText = normalizeWearable(buildTopWardrobePrompt(wardrobeSlots, wardrobeColors));
    const pantsText = normalizeWearable(buildBottomWardrobePrompt(wardrobeSlots.pants, wardrobeSlots, wardrobeColors));
    const skirtText = normalizeWearable(buildBottomWardrobePrompt(wardrobeSlots.skirt, wardrobeSlots, wardrobeColors));
    return joinParts(dressText ? [dressText] : [topText, pantsText, skirtText]);
  };
  const buildRoleMainText = (role) => {
    const suffix = role === 'a' ? 'A' : 'B';
    const preset = wardrobeSlots[`outfitPreset${suffix}`];
    if (preset && !isNoneLikeItem(preset)) {
      return normalizeWearable(buildVisibleOutfitPresetPrompt(preset, {
        legacy: wardrobeColors[`outfitPreset${suffix}Color`],
        primary: wardrobeColors[`outfitPreset${suffix}PrimaryColor`],
        contrast: wardrobeColors[`outfitPreset${suffix}ContrastColor`],
        lockedPalette: wardrobeColors[`outfitPreset${suffix}LockedPalette`],
        completeLookPalette: wardrobeColors[`completeLookPalette${suffix}`],
      }, context));
    }

    const dressText = normalizeWearable(buildCompleteLookDressPrompt(wardrobeSlots[`dress${suffix}`], wardrobeColors[`dress${suffix}Color`], wardrobeColors[`completeLookPalette${suffix}`], { secondaryColor: wardrobeColors[`topBottomPalette${suffix}`]?.bottomColor }));
    if (dressText) return dressText;

    const topText = normalizeWearable(buildRoleTopWardrobePrompt(wardrobeSlots, wardrobeColors, role));
    const pantsText = normalizeWearable(buildRoleBottomWardrobePrompt(wardrobeSlots[`pants${suffix}`], wardrobeSlots, wardrobeColors, role));
    const skirtText = normalizeWearable(buildRoleBottomWardrobePrompt(wardrobeSlots[`skirt${suffix}`], wardrobeSlots, wardrobeColors, role));
    return joinParts([topText, pantsText, skirtText]);
  };
  const hasRoleMainWardrobe = Boolean(
    wardrobeSlots.outfitPresetA || wardrobeSlots.outfitPresetB ||
    wardrobeSlots.dressA || wardrobeSlots.dressB ||
    wardrobeSlots.topA || wardrobeSlots.topB ||
    wardrobeSlots.pantsA || wardrobeSlots.pantsB ||
    wardrobeSlots.skirtA || wardrobeSlots.skirtB
  );
  const hasRoleAddonWardrobe = Boolean(
    wardrobeSlots.legwearA || wardrobeSlots.legwearB ||
    wardrobeSlots.outerwearA || wardrobeSlots.outerwearB ||
    wardrobeSlots.shoesA || wardrobeSlots.shoesB ||
    wardrobeSlots.waistAccessoryA || wardrobeSlots.waistAccessoryB
  );

  if (hasRoleSpecialOutfit && (hasRoleMainWardrobe || hasRoleAddonWardrobe)) {
    const roleLooks = [
      specialAText
        ? `woman 1 wears complete special outfit: ${specialAText}`
        : (() => {
            const mainText = buildRoleMainText('a') || buildSharedMainText();
            const addonText = buildRoleAddonText('a');
            return mainText ? `woman 1 wears ${mainText}${addonText ? `, styled with ${addonText}` : ''}` : '';
          })(),
      specialBText
        ? `woman 2 wears complete special outfit: ${specialBText}`
        : (() => {
            const mainText = buildRoleMainText('b') || buildSharedMainText();
            const addonText = buildRoleAddonText('b');
            return mainText ? `woman 2 wears ${mainText}${addonText ? `, styled with ${addonText}` : ''}` : '';
          })(),
    ].filter(Boolean);
    return {
      mode: 'mixed-role-special-outfits',
      clothingText: roleLooks.join(', '),
      stylingText: [
        ...roleLooks,
        differentiationText,
        'distinct outfit-visible editorial duo composition, complete wardrobe visible on both women, visible torso and wardrobe details, no headshot-only crop',
      ].filter(Boolean).join(', '),
    };
  }

  if (hasRoleSpecialOutfit) {
    const roleParts = [
      specialAText ? `woman 1 wears complete special outfit: ${specialAText}` : '',
      specialBText ? `woman 2 wears complete special outfit: ${specialBText}` : '',
    ].filter(Boolean);
    return {
      mode: 'role-special-outfits',
      clothingText: roleParts.join(', '),
      stylingText: `${roleParts.join(', ')}, complete wardrobe visible on both women, no additional clothing or accessory overrides`,
    };
  }

  if (hasRoleMainWardrobe) {
    const sharedAddonText = buildSharedAddonText();
    const sharedMainText = buildSharedMainText();
    const roleAAddonText = buildRoleAddonText('a');
    const roleBAddonText = buildRoleAddonText('b');
    const roleAMainText = buildRoleMainText('a') || sharedMainText;
    const roleBMainText = buildRoleMainText('b') || sharedMainText;
    const roleLooks = [
      roleAMainText ? `woman 1 wears ${roleAMainText}${roleAAddonText ? `, styled with ${roleAAddonText}` : ''}` : '',
      roleBMainText ? `woman 2 wears ${roleBMainText}${roleBAddonText ? `, styled with ${roleBAddonText}` : ''}` : '',
    ].filter(Boolean);

    return {
      mode: 'role-garments',
      clothingText: `${roleLooks.join(', ')}${sharedAddonText ? `, both styled with ${sharedAddonText}` : ''}`,
      stylingText: [
        ...roleLooks,
        sharedAddonText ? `both styled with ${sharedAddonText}` : '',
        differentiationText,
        'distinct outfit-visible editorial duo composition, complete wardrobe visible on both women, visible torso and wardrobe details, no headshot-only crop',
      ].filter(Boolean).join(', '),
    };
  }

  const presetAText = normalizeWearable(
    buildVisibleOutfitPresetPrompt(wardrobeSlots.outfitPresetA, {
      legacy: wardrobeColors.outfitPresetAColor,
      primary: wardrobeColors.outfitPresetAPrimaryColor,
      contrast: wardrobeColors.outfitPresetAContrastColor,
      lockedPalette: wardrobeColors.outfitPresetALockedPalette,
      completeLookPalette: wardrobeColors.completeLookPaletteA,
    }, context)
  );
  const presetBText = normalizeWearable(
    buildVisibleOutfitPresetPrompt(wardrobeSlots.outfitPresetB, {
      legacy: wardrobeColors.outfitPresetBColor,
      primary: wardrobeColors.outfitPresetBPrimaryColor,
      contrast: wardrobeColors.outfitPresetBContrastColor,
      lockedPalette: wardrobeColors.outfitPresetBLockedPalette,
      completeLookPalette: wardrobeColors.completeLookPaletteB,
    }, context)
  );
  if (presetAText || presetBText) {
    const sharedAddonText = buildSharedAddonText();
    const roleAAddonText = buildRoleAddonText('a');
    const roleBAddonText = buildRoleAddonText('b');
    const rolePresetParts = [
      presetAText ? `woman 1 in ${presetAText}${roleAAddonText ? `, ${roleAAddonText}` : ''}` : '',
      presetBText ? `woman 2 in ${presetBText}${roleBAddonText ? `, ${roleBAddonText}` : ''}` : '',
    ].filter(Boolean);
    const separateStylingText = `dressed separately: ${rolePresetParts.join(', ')}`;
    return {
      mode: 'role-presets',
      clothingText: `${separateStylingText}${sharedAddonText ? `, both styled with ${sharedAddonText}` : ''}`,
      stylingText: [
        separateStylingText,
        sharedAddonText ? `both styled with ${sharedAddonText}` : '',
        differentiationText,
        'distinct outfit-visible editorial styling, complete wardrobe visible on both women, visible torso and wardrobe details, no headshot-only crop',
      ].filter(Boolean).join(', '),
    };
  }

  const presetText = normalizeWearable(
    buildVisibleOutfitPresetPrompt(wardrobeSlots.outfitPreset, {
      legacy: wardrobeColors.outfitPresetColor,
      primary: wardrobeColors.outfitPresetPrimaryColor,
      contrast: wardrobeColors.outfitPresetContrastColor,
      lockedPalette: wardrobeColors.outfitPresetLockedPalette,
      completeLookPalette: wardrobeColors.completeLookPalette,
    }, context)
  );
  if (presetText) {
    const sharedAddonText = buildSharedAddonText();
    const roleAAddonText = buildRoleAddonText('a');
    const roleBAddonText = buildRoleAddonText('b');
    const roleAddonText = [
      roleAAddonText ? `woman 1 styled with ${roleAAddonText}` : '',
      roleBAddonText ? `woman 2 styled with ${roleBAddonText}` : '',
    ].filter(Boolean).join(', ');
    return {
      mode: 'shared-preset',
      clothingText: `both wearing ${presetText}${sharedAddonText ? `, styled with ${sharedAddonText}` : ''}${roleAddonText ? `, ${roleAddonText}` : ''}`,
      stylingText: `both women share the specified outfit preset, both wearing ${presetText}${sharedAddonText ? `, styled with ${sharedAddonText}` : ''}${roleAddonText ? `, ${roleAddonText}` : ''}, coordinated outfit-visible editorial duo composition, visible torso and wardrobe details, no headshot-only crop`,
    };
  }

  const dressText = normalizeWearable(buildCompleteLookDressPrompt(wardrobeSlots.dress, wardrobeColors.dressColor, wardrobeColors.completeLookPalette, { secondaryColor: wardrobeColors.topBottomPalette?.bottomColor }));
  const topText = normalizeWearable(buildTopWardrobePrompt(wardrobeSlots, wardrobeColors));
  const pantsText = normalizeWearable(
    buildBottomWardrobePrompt(wardrobeSlots.pants, wardrobeSlots, wardrobeColors)
  );
  const skirtText = normalizeWearable(
    buildBottomWardrobePrompt(wardrobeSlots.skirt, wardrobeSlots, wardrobeColors)
  );
  const outerwearText = normalizeWearable(buildOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors));
  const legwearText = normalizeWearable(buildColoredGrokPrompt(wardrobeSlots.legwear, wardrobeColors.legwearColor));
  const shoesText = normalizeWearable(buildColoredGrokPrompt(wardrobeSlots.shoes, wardrobeColors.shoesColor));
  const sharedParts = dressText
    ? [outerwearText, dressText, legwearText, shoesText]
    : [outerwearText, topText, pantsText, skirtText, legwearText, shoesText];
  const sharedText = joinParts(sharedParts);
  const roleAAddonText = buildRoleAddonText('a');
  const roleBAddonText = buildRoleAddonText('b');
  const roleAddonText = [
    roleAAddonText ? `woman 1 styled with ${roleAAddonText}` : '',
    roleBAddonText ? `woman 2 styled with ${roleBAddonText}` : '',
  ].filter(Boolean).join(', ');

  if (!sharedText && !roleAddonText) return { mode: 'none', clothingText: '', stylingText: '' };
  return {
    mode: 'shared-pieces',
    clothingText: [sharedText ? `both wearing ${sharedText}` : '', roleAddonText].filter(Boolean).join(', '),
    stylingText: `both women share the specified wardrobe styling${sharedText ? `, both wearing ${sharedText}` : ''}${roleAddonText ? `, ${roleAddonText}` : ''}, coordinated outfit-visible editorial duo composition, matching wardrobe structure with subtle individual fit differences, visible torso and wardrobe details, no headshot-only crop, no split wardrobe interpretation`,
  };
}

function buildDuoSceneAnchorText(context, wardrobeSlots, wardrobeColors) {
  if (context.subject.count !== 2) return '';
  const duoWardrobeText = buildDuoWardrobeText(wardrobeSlots, wardrobeColors, context);
  if (!duoWardrobeText.clothingText) return '';
  const differentiationText = shouldAddDuoWardrobeDifferentiationPrompt(context, wardrobeSlots)
    ? DUO_WARDROBE_DIFFERENTIATION_PROMPT
    : '';
  const subjectBaseText = stripMarkdown(context.subject.en || 'two women').replace(/\s+/g, ' ').trim();
  const roleAccessoryText = [
    buildRoleSubjectAccessoryPrompt(wardrobeSlots, 'a'),
    buildRoleSubjectAccessoryPrompt(wardrobeSlots, 'b'),
  ].filter(Boolean).join(', ');
  const subjectText = roleAccessoryText ? `${subjectBaseText}, ${roleAccessoryText}` : subjectBaseText;
  const projectedScene = context.projectedScene || buildProjectedScene(context);
  const sceneAccentText = projectedScene.sceneAccentText;
  const locationText = projectedScene.locationText;
  const locationDetail = [locationText, sceneAccentText].filter(Boolean).join(', ');
  const locationClause = locationDetail ? ` in ${locationDetail}` : '';
  return `an editorial film still of ${subjectText} ${duoWardrobeText.clothingText}${locationClause}, ${[
    differentiationText,
    'outfit-visible editorial duo composition, visible torso and wardrobe details, both women shown within the same continuous frame, avoid headshot-only crop',
  ].filter(Boolean).join(', ')}`;
}

function getTopBottomHaystack(item) {
  return toHaystack(item?.zh || '', item?.en || '', item?.desc || '');
}

function isLowRiseBottomItem(item) {
  if (!item || isNoneLikeItem(item)) return false;
  return hasAny(getTopBottomHaystack(item), ['low-rise', 'ultra low-rise', '低腰', '露腰', 'exposed hip line']);
}

function isCroppedTopItem(item) {
  if (!item || isNoneLikeItem(item)) return false;
  if (item.meta?.effectiveUnderbustTop) return true;
  return hasAny(getTopBottomHaystack(item), ['cropped', 'crop top', '短版', '露臍', '露腰', 'exposed waist']);
}

function isUntuckedTopItem(item) {
  if (!item || isNoneLikeItem(item)) return false;
  return hasAny(getTopBottomHaystack(item), [
    'untucked',
    'worn untucked',
    'hanging hem',
    'relaxed hemline',
    'flowing hemline',
    'over the bottoms',
    'over the waistline',
    '放出衣襬',
    '衣襬自然放出',
  ]);
}

function isTuckedTopItem(item) {
  if (!item || isNoneLikeItem(item)) return false;
  return hasAny(getTopBottomHaystack(item), ['tucked into the bottoms', '紮入下身']);
}

function buildWaistlineCompatibilityPrompt(wardrobeSlots) {
  const bottom = wardrobeSlots.pants && !isNoneLikeItem(wardrobeSlots.pants)
    ? wardrobeSlots.pants
    : wardrobeSlots.skirt && !isNoneLikeItem(wardrobeSlots.skirt)
      ? wardrobeSlots.skirt
      : null;
  const top = wardrobeSlots.top && !isNoneLikeItem(wardrobeSlots.top) ? wardrobeSlots.top : null;
  const bottomRise = wardrobeSlots.bottomRise && !isNoneLikeItem(wardrobeSlots.bottomRise) ? wardrobeSlots.bottomRise : null;
  const topStyling = wardrobeSlots.topStyling && !isNoneLikeItem(wardrobeSlots.topStyling) ? wardrobeSlots.topStyling : null;
  const isLowRiseBottom = Boolean(
    (bottomRise && ['低腰', '超低腰'].includes(bottomRise.zh)) || isLowRiseBottomItem(bottom)
  );

  if (!bottom || !top || top.meta?.liftedTop || !isLowRiseBottom || isCroppedTopItem(top) || top.zh === '比基尼上身' || isMinimalCoverageTop(top)) return '';
  if (isHemOverlapStyling(topStyling)) return '';
  if (outerwearStylingKind(wardrobeSlots.outerwearStyling) === 'hem-overlap' && wardrobeSlots.outerwearStyling.en) return '';

  if (topStyling?.zh === '自然放出' || isUntuckedTopItem(top)) {
    return 'top hem overlaps the low-rise waistband, long untucked length covering the abdomen';
  }

  if (['紮入下身', '半紮'].includes(topStyling?.zh) || isTuckedTopItem(top)) {
    return 'top hem tucks into the low-rise waistband with a natural low-rise proportion';
  }

  return 'top length meets or slightly overlaps the low-rise waistband';
}

function hasWardrobeText(item, patterns = []) {
  if (!item || isNoneLikeItem(item)) return false;
  const haystack = getTopBottomHaystack(item);
  return hasAny(haystack, patterns);
}

function isShortBottomLayer(item) {
  return hasWardrobeText(item, [
    '短褲',
    'shorts',
    'mini shorts',
    'hot pants',
  ]);
}

function isLongBottomLayer(item) {
  if (isShortBottomLayer(item)) return false;
  return hasWardrobeText(item, [
    '褲',
    '牛仔褲',
    '長褲',
    '寬褲',
    'leggings',
    '長裙',
    'jeans',
    'pants',
    'long pants',
    'wide-leg',
    'trousers',
    'long skirt',
    'maxi',
  ]);
}

function buildWardrobeLayeringLogicPrompt() {
  return '';
}

function buildHairColorPrompt(item) {
  if (!item || isNoneLikeItem(item)) return '';
  const base = stripMarkdown(item.en).replace(/\s+/g, ' ').trim();
  if (!base) return '';

  const highRiskHairColorNames = new Set(['淺金髮', '銅紅髮', '灰白色']);
  const requiresEyebrowGuard = highRiskHairColorNames.has(item.zh) || item.meta?.tags?.includes('special_hair_color');

  if (!requiresEyebrowGuard) return base;

  return `${base}, hair color applies only to the scalp hair, eyebrows remain natural and realistic, not dyed to match the hair`;
}

function buildAccessoryPrompt(item) {
  if (typeof item === 'string') return item.replace(/\s+/g, ' ').trim();
  if (!item || isNoneLikeItem(item)) return '';
  return stripMarkdown(item.en).replace(/\s+/g, ' ').trim();
}

const HEAD_ACCESSORY_COLOR_TERMS = [
  'mirror-chrome silver',
  'multicolored horizontal stripes',
  'dark grey',
  'light grey',
  'off-white',
  'dark brown',
  'light brown',
  'bright red',
  'neon red',
  'light blue',
  'dark blue',
  'royal blue',
  'neon blue',
  'light green',
  'dark green',
  'olive green',
  'neon green',
  'soft yellow',
  'neon yellow',
  'black',
  'white',
  'grey',
  'red',
  'pink',
  'silver',
  'gold',
].sort((left, right) => right.length - left.length);

function stripHeadAccessoryColorTerms(text) {
  let normalized = String(text || '');
  HEAD_ACCESSORY_COLOR_TERMS.forEach((term) => {
    normalized = normalized.replace(new RegExp(`\\b${escapeRegExpPattern(term)}\\b`, 'gi'), ' ');
  });
  return normalized
    .replace(/\s+/g, ' ')
    .replace(/\s+,/g, ',')
    .replace(/,\s*,+/g, ',')
    .replace(/^\s*,\s*|\s*,\s*$/g, '')
    .trim();
}

function buildTargetedHeadAccessoryColorPrompt(headAccessory, base, color) {
  const target = normalizeWardrobePromptText(headAccessory?.headAccessoryColorTarget);
  if (!target) return '';

  const targetPattern = new RegExp(escapeRegExpPattern(target), 'i');
  if (!targetPattern.test(base)) return '';

  const neutralTarget = stripHeadAccessoryColorTerms(target);
  if (!neutralTarget) return '';

  const coloredTarget = composeWearableColorPrompt(neutralTarget, color, { placement: 'inline' });
  return base.replace(targetPattern, coloredTarget);
}

function buildHeadAccessoryPrompt(headAccessory, color = null) {
  const base = buildAccessoryPrompt(headAccessory);
  if (!base || !color || isNoneLikeItem(color)) return base;

  const targetedColorPrompt = buildTargetedHeadAccessoryColorPrompt(headAccessory, base, color);
  if (targetedColorPrompt) return targetedColorPrompt;

  const neutralBase = stripHeadAccessoryColorTerms(base);
  return composeWearableColorPrompt(neutralBase, color, { placement: 'inline' });
}

function buildTargetedEyewearColorPrompt(eyewear, base, color) {
  const target = normalizeWardrobePromptText(eyewear?.eyewearColorTarget);
  if (!target || !color || isNoneLikeItem(color)) return '';

  const targetPattern = new RegExp(escapeRegExpPattern(target), 'i');
  if (!targetPattern.test(base)) return '';

  const neutralTarget = stripHeadAccessoryColorTerms(target);
  if (!neutralTarget) return '';

  const fabricColor = {
    ...color,
    en: normalizeWardrobePromptText(color.en).replace(/\s+frame$/i, ''),
  };
  const coloredTarget = composeWearableColorPrompt(neutralTarget, fabricColor, { placement: 'inline' });
  return base.replace(targetPattern, coloredTarget);
}

function buildEyewearPrompt(eyewear, color = null, placement = null) {
  if (!eyewear || isNoneLikeItem(eyewear)) return '';
  const base = buildAccessoryPrompt(eyewear);
  const colorText = color && !isNoneLikeItem(color) ? buildAccessoryPrompt(color) : '';
  const targetedColorPrompt = buildTargetedEyewearColorPrompt(eyewear, base, color);
  const baseText = targetedColorPrompt || (colorText ? [colorText, base].filter(Boolean).join(', ') : base);
  const placementText = eyewear.eyewearPlacementMode === 'fixed-face' || (placement && isNoneLikeItem(placement))
    ? ''
    : placement && !isNoneLikeItem(placement)
      ? buildAccessoryPrompt(placement)
      : 'worn normally on the face, lenses aligned over the eyes';

  return [baseText, placementText].filter(Boolean).join(', ');
}

function cleanSubjectAccessoryPrompt(item) {
  return buildAccessoryPrompt(item)
    .replace(/^wearing\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildSubjectAccessoryPrompt({ eyewear, eyewearColor, eyewearPlacement, earrings, nosePiercing, lipPiercing, neckAccessory, headphones, faceCovering } = {}) {
  const parts = [
    buildEyewearPrompt(eyewear, eyewearColor, eyewearPlacement),
    cleanSubjectAccessoryPrompt(earrings),
    cleanSubjectAccessoryPrompt(headphones),
    cleanSubjectAccessoryPrompt(faceCovering),
    cleanSubjectAccessoryPrompt(nosePiercing),
    cleanSubjectAccessoryPrompt(lipPiercing),
    cleanSubjectAccessoryPrompt(neckAccessory),
  ].filter(Boolean);

  const dedupedParts = dedupeRepeatedCommaFragments(parts);
  return dedupedParts.length > 0 ? `with ${joinNaturalList(dedupedParts)}` : '';
}

const ACCESSORY_FILLER_CLAUSE = /^(?:a |an )?(?:subtle|understated)\b[^,]*\b(?:accent|styling|detail)$/i;
const DEFAULT_EYEWEAR_PLACEMENT_TEXT = 'worn normally on the face, lenses aligned over the eyes';

function singleSubjectAccessoryFields(wardrobeSlots, wardrobeColors) {
  const eyewearBase = buildAccessoryPrompt(wardrobeSlots.eyewear);
  const eyewearItem = wardrobeSlots.eyewear && !isNoneLikeItem(wardrobeSlots.eyewear)
    ? (() => {
        const color = wardrobeSlots.eyewearColor;
        const targeted = buildTargetedEyewearColorPrompt(wardrobeSlots.eyewear, eyewearBase, color);
        const colorText = color && !isNoneLikeItem(color) ? buildAccessoryPrompt(color) : '';
        const placement = wardrobeSlots.eyewearPlacement;
        const placementText = wardrobeSlots.eyewear.eyewearPlacementMode === 'fixed-face' || (placement && isNoneLikeItem(placement))
          ? '' : placement && !isNoneLikeItem(placement) ? buildAccessoryPrompt(placement) : DEFAULT_EYEWEAR_PLACEMENT_TEXT;
        return [targeted || [eyewearBase, colorText].filter(Boolean).join(', '), placementText].filter(Boolean).join(', ');
      })()
    : '';
  return [
    ['Head Accessory', cleanSubjectAccessoryPrompt(buildHeadAccessoryPrompt(wardrobeSlots.headAccessory, wardrobeColors?.headAccessoryColor))],
    ['Eyewear', eyewearItem],
    ['Earrings', cleanSubjectAccessoryPrompt(wardrobeSlots.earrings)],
    ['Headphones', cleanSubjectAccessoryPrompt(wardrobeSlots.headphones)],
    ['Face Covering', cleanSubjectAccessoryPrompt(wardrobeSlots.faceCovering)],
    ['Nose Piercing', cleanSubjectAccessoryPrompt(wardrobeSlots.nosePiercing)],
    ['Lip Piercing', cleanSubjectAccessoryPrompt(wardrobeSlots.lipPiercing)],
    ['Neck Accessory', cleanSubjectAccessoryPrompt(wardrobeSlots.neckAccessory)],
  ];
}

/** Accessory v1 (Cooper 2026-10-23): one list for a single subject's head, face and neck accessories,
 * item first (eyewear name before its colour, then its placement). `compact` is for Z-Image and Nano:
 * it drops filler clauses and the default "worn normally on the face" placement. GPT keeps every
 * selected description. */
function buildSingleSubjectAccessoryList(wardrobeSlots, wardrobeColors, { compact = false } = {}) {
  const clean = (text) => {
    if (!compact) return text;
    return String(text || '').replace(DEFAULT_EYEWEAR_PLACEMENT_TEXT, '').split(/\s*,\s*/).map((clause) => clause.trim())
      .filter((clause) => clause && !ACCESSORY_FILLER_CLAUSE.test(clause)).join(', ');
  };
  const parts = singleSubjectAccessoryFields(wardrobeSlots, wardrobeColors).map(([, text]) => clean(text)).filter(Boolean);
  const deduped = dedupeRepeatedCommaFragments(parts);
  // Items carry their own commas, so they are separated by semicolons to keep the boundaries readable.
  if (deduped.length <= 1) return deduped[0] || '';
  return `${deduped.slice(0, -1).join('; ')}; and ${deduped[deduped.length - 1]}`;
}

function appendSubjectAccessories(subjectText, accessoryText) {
  const cleanedSubject = stripMarkdown(subjectText || '').replace(/\s+/g, ' ').trim();
  if (!cleanedSubject) return accessoryText || '';
  if (!accessoryText) return cleanedSubject;
  const separator = /^woman\s+\d\b/i.test(accessoryText) ? ', ' : ' ';
  return `${cleanedSubject}${separator}${accessoryText}`;
}

function buildRoleSubjectAccessoryPrompt(wardrobeSlots, role) {
  const suffix = role === 'a' ? 'A' : 'B';
  const accessoryText = buildSubjectAccessoryPrompt({
    eyewear: wardrobeSlots[`eyewear${suffix}`],
    eyewearColor: wardrobeSlots[`eyewear${suffix}Color`],
    eyewearPlacement: wardrobeSlots[`eyewear${suffix}Placement`],
    headphones: wardrobeSlots[`headphones${suffix}`],
    faceCovering: wardrobeSlots[`faceCovering${suffix}`],
    earrings: wardrobeSlots[`earrings${suffix}`],
    neckAccessory: wardrobeSlots[`neckAccessory${suffix}`],
  });

  return accessoryText ? `woman ${role === 'a' ? '1' : '2'} ${accessoryText}` : '';
}

function buildFacialFeaturesPrompt(faceItem, { eyewear, earrings } = {}) {
  const baseFace = faceItem && !isNoneLikeItem(faceItem)
    ? stripMarkdown(faceItem.en).replace(/\s+/g, ' ').trim()
    : '';
  const normalizeFaceAccessory = (value) => value.replace(/^wearing\s+/i, '').trim();
  const faceAccessories = [buildAccessoryPrompt(eyewear), buildAccessoryPrompt(earrings)]
    .filter(Boolean)
    .map(normalizeFaceAccessory);
  const accessoryText = faceAccessories.length > 0 ? `wearing ${faceAccessories.join(' and ')}` : '';

  if (!baseFace && !accessoryText) return '';
  if (!baseFace) return accessoryText;
  if (!accessoryText) return baseFace;
  return `${baseFace}. ${accessoryText}`;
}

function ensureTerminalPeriod(value) {
  const cleaned = stripMarkdown(value).trim();
  if (!cleaned) return '';
  if (/[.!?]$/.test(cleaned)) return cleaned;
  return `${cleaned}.`;
}

function sanitizeSkeletonPromptText(value) {
  return stripMarkdown(value || '')
    .replace(/extreme face close-up/gi, 'extreme skull close-up')
    .replace(/the entire face filling almost the whole frame/gi, 'the cranial structure filling almost the whole frame')
    .replace(/full facial features clearly visible/gi, 'full cranial structure clearly visible')
    .replace(/detailed facial features/gi, 'detailed cranial structure')
    .replace(/facial features/gi, 'cranial structure')
    .replace(/\bfacial\b/gi, 'cranial')
    .replace(/\bface\b/gi, 'skull')
    .replace(/moody facial shadow/gi, 'moody cranial shadow')
    .replace(/clean facial profile/gi, 'clean cranial profile')
    .replace(/commercial portrait glow/gi, 'clean commercial studio glow')
    .replace(/portrait composition/gi, 'specimen composition')
    .replace(/portrait viewpoint/gi, 'specimen viewpoint')
    .replace(/portrait softness/gi, 'specimen softness')
    .replace(/portrait glow/gi, 'specimen glow')
    .replace(/\bportrait\b/gi, 'specimen study')
    .replace(/\bportraiture\b/gi, 'studio stillness')
    .replace(/transparent skin tones/gi, 'clean tonal separation')
    .replace(/warm skin tones/gi, 'warm tonal rendering')
    .replace(/pleasing skin tones/gi, 'pleasing tonal rendering')
    .replace(/flattering skin tones/gi, 'flattering tonal rendering')
    .replace(/realistic skin detail/gi, 'realistic surface detail')
    .replace(/skin-edge tinting/gi, 'edge tinting')
    .replace(/skin separation/gi, 'tonal separation')
    .replace(/skin warmth/gi, 'warm tonal presence')
    .replace(/skin rendering/gi, 'surface rendering')
    .replace(/\bskin tones\b/gi, 'tonal rendering')
    .replace(/\bskin\b/gi, 'surface')
    .replace(/glowing hair edges/gi, 'glowing skeletal edges')
    .replace(/hair edges/gi, 'skeletal edges')
    .replace(/touching hair/gi, 'touching the skull')
    .replace(/\bhair\b/gi, 'skull')
    .replace(/elongated legs/gi, 'elongated skeletal stance')
    .replace(/full-length figure framing/gi, 'full-length skeletal figure framing')
    .replace(/complete lower-body visibility/gi, 'complete lower skeletal visibility')
    .replace(/lower-body/gi, 'lower skeletal')
    .replace(/upper-body/gi, 'upper skeletal')
    .replace(/bust-up/gi, 'upper-skeleton')
    .replace(/\bchest\b/gi, 'ribcage')
    .replace(/upper torso/gi, 'upper ribcage')
    .replace(/\btorso\b/gi, 'ribcage')
    .replace(/\bbody outline\b/gi, 'skeletal outline')
    .replace(/\bbody language\b/gi, 'skeletal gesture')
    .replace(/\bbody\b/gi, 'skeletal figure')
    .replace(/beauty lighting/gi, 'clean studio lighting')
    .replace(/beauty photography/gi, 'specimen photography')
    .replace(/beauty body language/gi, 'specimen gesture')
    .replace(/beauty skeletal gesture/gi, 'specimen gesture')
    .replace(/beauty studio lighting/gi, 'clean specimen studio lighting')
    .replace(/\bbeauty\b/gi, 'specimen')
    .replace(/fashion portrait/gi, 'specimen study')
    .replace(/fashion perspective/gi, 'gallery perspective')
    .replace(/fashion finish/gi, 'gallery finish')
    .replace(/fashion attitude/gi, 'gallery attitude')
    .replace(/\bfashion\b/gi, 'gallery')
    .replace(/coherent fabric construction/gi, 'coherent anatomical structure')
    .replace(/clear facial readability/gi, 'clear skeletal structure readability')
    .replace(/\s+/g, ' ')
    .trim();
}

function getSceneAccentMoodType(lighting) {
  if (!lighting || isNoneLikeItem(lighting)) return '';

  const haystack = toHaystack(lighting.zh || '', lighting.en || '', lighting.desc || '');
  if (hasAny(haystack, ['月光夜色', 'moonlit night'])) return 'moonlit_night';
  if (hasAny(haystack, ['藍調傍晚', 'blue hour'])) return 'blue_hour';
  if (hasAny(haystack, ['城市夜間混合光', '夜晚街燈', 'streetlit night', 'urban night ambience'])) return 'streetlit_night';
  return '';
}

function getSceneAccentProfile(location) {
  if (isOutdoorWall(location?.id)) return '';
  if (!location || isNoneLikeItem(location)) return '';

  const tags = new Set(location.meta?.tags || []);
  const haystack = toHaystack(location.zh || '', location.en || '', location.desc || '');
  const isIndoor = location.zh?.startsWith('室內') || (tags.has('indoor') && !tags.has('outdoor'));
  const isNaturalBeachLike = hasAny(haystack, [
    'beach',
    'shoreline',
    'coastline',
    'cove',
    'rocky coast',
    'sand dune',
    'grassland',
    'plains',
    'meadow',
    'tatami',
    'tree shade',
    '樹下',
    '草地',
    '草原',
    '海灘',
    '海岸線',
    '海灣',
    '榻榻米',
  ]);

  if (isIndoor || isNaturalBeachLike) return '';

  const isWaterfrontUrban = tags.has('waterfront') && hasAny(haystack, [
    'marina',
    'harbor',
    'dock',
    'pier',
    'poolside',
    'swimming pool',
    'resort pool',
    'yacht',
    'promenade',
    'city skyline',
    'resort',
    'river-view',
    'river below',
    'river channel',
    'riverside',
    'rooftop',
    'canal',
    'bridge',
    '泳池',
    '度假村',
    '河流',
    '河景',
    '河道',
    '遊艇',
    '碼頭',
    '港灣',
    '天際線',
    '頂樓',
    '屋頂',
    '河道',
    '橋',
  ]);

  if (isWaterfrontUrban) return 'urban_waterfront';

  const isUrbanBuiltScene = hasAny(haystack, [
    'residential neighborhood',
    'local lane',
    'vending machine',
    'street',
    'sidewalk',
    'alley',
    'pedestrian',
    'storefront',
    'shopfront',
    'café',
    'bar entrance',
    'road',
    'apartment',
    'houses',
    'station front',
    'crossing',
    'plaza',
    'rooftop',
    'skyline',
    'townhouse',
    'window seat',
    'iron railing',
    'stone wall',
    'residence entrance',
    '路邊',
    '住宅區',
    '巷弄',
    '自動販賣機',
    '街頭',
    '人行道',
    '咖啡館',
    '酒吧門口',
    '道路',
    '公寓',
    '民宅',
    '廣場',
    '頂樓',
    '天際線',
    '洋房',
    '欄杆',
    '石牆',
  ]);

  if (isUrbanBuiltScene || tags.has('urban') || tags.has('commercial') || tags.has('residential')) {
    return 'urban_street';
  }

  return '';
}

function buildContextualSceneAccent(context, { short = false } = {}) {
  const moodType = getSceneAccentMoodType(context?.lighting);
  const profile = getSceneAccentProfile(context?.location);

  if (!moodType || !profile) return '';

  const variants = {
    urban_street: {
      moonlit_night: {
        full: 'a few softly lit windows, vending machine panels glowing softly in the dark, sparse street lamps, faint distant building lights',
        short: 'softly lit windows, glowing vending machines, and sparse street lamps',
      },
      blue_hour: {
        full: 'early evening practical lights beginning to appear, a few dim interior windows, vending machine glow becoming visible, soft street lighting starting to punctuate the street',
        short: 'early evening practical lights starting to appear',
      },
      streetlit_night: {
        full: 'lit windows, glowing vending machine panels, street lamps casting soft pools of light, scattered building lights along the street',
        short: 'lit windows, glowing vending machines, and street lamps',
      },
    },
    urban_waterfront: {
      moonlit_night: {
        full: 'sparse illuminated windows across the skyline, distant harbor or city lights, faint reflections from practical light sources on surrounding surfaces',
        short: 'sparse skyline lights and faint harbor glow',
      },
      blue_hour: {
        full: 'city lights beginning to emerge, a few illuminated windows across the skyline, subtle harbor and building lights appearing in the distance',
        short: 'early city lights appearing across the skyline',
      },
      streetlit_night: {
        full: 'layered building lights, brighter harbor and city light points, subtle reflections from surrounding artificial lights',
        short: 'layered city lights and harbor reflections',
      },
    },
  };

  return variants[profile]?.[moodType]?.[short ? 'short' : 'full'] || '';
}

function isSolidColorStudioLocation(location) {
  const tags = new Set(location?.meta?.tags || []);
  return tags.has('solid_color_studio');
}

function getImportedWorldSceneArchitectureText(context) {
  if (context?.locks?.importedWorldSceneMode !== 'architecture') return '';
  return stripMarkdown(context?.locks?.importedWorldSceneArchitectureText || '')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildStructuredPromptSections(context, character, wardrobe, wardrobeColors, lightDirection, film) {
  const characterSlots = extractCharacterSlots(character);
  const wardrobeSlots = extractWardrobeSlots(wardrobe);
  const specialSubjectMode = isDedicatedSpecialSubject(context.subject);
  const characterProfileMode = isCharacterProfileSubject(context.subject);
  const skeletonMode = isSkeletonSubject(context.subject);
  const fixedCompositionSetActive = isFixedCompositionSetActive(context.fixedCompositionSet);
  const fixedSetSelfShotMode = fixedCompositionSetActive && isFixedSetSelfShotMode(context.fixedSetCaptureMode);
  const duoWardrobeText = buildDuoWardrobeText(wardrobeSlots, wardrobeColors, context);
  const duoSceneAnchorText = buildDuoSceneAnchorText(context, wardrobeSlots, wardrobeColors);
  const hasDuoSceneAnchor = Boolean(duoSceneAnchorText);
  const waistlineCompatibilityText = buildWaistlineCompatibilityPrompt(wardrobeSlots);
  const wardrobeLayeringLogicText = buildWardrobeLayeringLogicPrompt(wardrobeSlots);
  const useCharacterIdentityAnchor = Boolean(context.characterProfilePrompt) && context.subject.count === 1 && !specialSubjectMode;
  const expressionText = characterSlots.expression ? resolvePromptVariant(characterSlots.expression, 'expression', context.subject.count) : '';
  const duoExpressionText = characterSlots.duoExpression && !isNoneLikeItem(characterSlots.duoExpression) ? characterSlots.duoExpression.en : '';
  const actionPoseText = characterSlots.actionPose && !isNoneLikeItem(characterSlots.actionPose)
    ? characterSlots.actionPose.en
    : '';
  const poseText = context.subject.count === 2
    ? (characterSlots.duoPose && !isNoneLikeItem(characterSlots.duoPose) ? characterSlots.duoPose.en : '')
    : actionPoseText
    ? ''
    : characterSlots.poseComposer && !isNoneLikeItem(characterSlots.poseComposer)
      ? characterSlots.poseComposer.en
      : characterSlots.pose && !isNoneLikeItem(characterSlots.pose)
      ? resolvePromptVariant(characterSlots.pose, 'pose', context.subject.count)
      : '';
  const specialActionText = characterSlots.specialAction && !isNoneLikeItem(characterSlots.specialAction)
    ? characterSlots.specialAction.en
    : '';
  const duoPoseBaseText = characterSlots.duoPoseBase && !isNoneLikeItem(characterSlots.duoPoseBase)
    ? characterSlots.duoPoseBase.en
    : '';
  const projectedScene = context.projectedScene || buildProjectedScene(context);
  const sceneAccentText = projectedScene.sceneAccentText;
  const importedWorldSceneArchitectureText = projectedScene.worldSceneText;
  const compositionVisibilityProjection = getCompositionVisibilityProjection(context);
  const hideWardrobeForFaceDetail = shouldHideWardrobeSectionForProjection(compositionVisibilityProjection);
  // Framing still controls presentation and layering; retaining garment sources
  // must not activate full-body-only coordination text in a cropped image.
  const usesPartialWardrobeProjection = !isCompleteCompositionProjection(compositionVisibilityProjection);
  const projectWardrobeRole = (role, value) => {
    if (!value || !shouldProjectWardrobeRole(compositionVisibilityProjection, role, value)) return '';
    return role === 'bottom'
      ? projectBottomIdentityFragment(value, compositionVisibilityProjection)
      : value;
  };
  const sceneProtectedWardrobeMode = !specialSubjectMode
    && !hasDuoSceneAnchor
    && Boolean(
      wardrobeSlots.specialOutfit
      || wardrobeSlots.specialOutfitA
      || wardrobeSlots.specialOutfitB
      || wardrobeSlots.outfitPreset
      || wardrobeSlots.outfitPresetA
      || wardrobeSlots.outfitPresetB
    );
  const singleAccessoryLines = !legacyWardrobeModifierOrder && context.subject.count === 1 && !specialSubjectMode && !characterProfileMode;
  const buildGrokSubjectText = () => {
    const subjectText = ordinarySingleIdentity(context) || buildCharacterCardSubjectPrompt(context.subject, context.locks, context, wardrobe);
    const baseSubjectText = useCharacterIdentityAnchor ? `${subjectText} ${context.characterProfilePrompt}` : subjectText;
    if (specialSubjectMode) return [baseSubjectText, buildSpecialSubjectIntegrationPrompt(context.subject)].filter(Boolean).join(', ');

    if (context.subject.count === 2) {
      const roleAccessoryText = [
        buildRoleSubjectAccessoryPrompt(wardrobeSlots, 'a'),
        buildRoleSubjectAccessoryPrompt(wardrobeSlots, 'b'),
      ].filter(Boolean).join(', ');

      return roleAccessoryText ? `${baseSubjectText}, ${roleAccessoryText}` : baseSubjectText;
    }

    // Accessory v1: an ordinary single subject keeps its accessories out of the identity sentence;
    // they go in their own 'Subject Accessories' lines below.
    if (singleAccessoryLines) return baseSubjectText;
    return appendSubjectAccessories(baseSubjectText, buildSubjectAccessoryPrompt({
      eyewear: wardrobeSlots.eyewear,
      eyewearColor: wardrobeSlots.eyewearColor,
      eyewearPlacement: wardrobeSlots.eyewearPlacement,
      earrings: wardrobeSlots.earrings,
      headphones: wardrobeSlots.headphones,
      faceCovering: wardrobeSlots.faceCovering,
      nosePiercing: wardrobeSlots.nosePiercing,
      lipPiercing: wardrobeSlots.lipPiercing,
      neckAccessory: wardrobeSlots.neckAccessory,
    }));
  };
  const sectionModel = createPromptSectionModel({
    normalizeValue: ensureTerminalPeriod,
    shouldInclude: (value) => Boolean(value) && !isNoneLikePromptText(value),
  });
  const addLine = sectionModel.addSection;
  const addItemLine = (label, item) => {
    if (!item || isNoneLikeItem(item)) return;
    addLine(label, item.en);
  };
  const addContextLine = (label, item, formatter = (entry) => entry.en) => {
    if (!item || isNoneLikeItem(item)) return;
    addLine(label, formatter(item));
  };
  const skeletonText = (value) => (skeletonMode ? sanitizeSkeletonPromptText(value) : value);
  const addFixedCompositionSetLines = () => {
    if (!fixedCompositionSetActive) return;
    const allowCameraVariation = fixedCompositionSetAllowsCameraVariation(context.fixedCompositionSet);
    addContextLine('Fixed Composition Set', context.fixedCompositionSet, (item) => skeletonText(item.en));
    addContextLine('Fixed Set Position', context.fixedSetPosition, (item) => skeletonText(item.en));
    addContextLine('Fixed Set Background State', context.fixedSetBackgroundState, (item) => skeletonText(item.en));
    addContextLine('Fixed Set Capture Mode', context.fixedSetCaptureMode, (item) => skeletonText(item.en));
    addContextLine('Fixed Set Performance State', context.fixedSetPerformanceState, (item) => skeletonText(item.en));
    if (allowCameraVariation) {
      addContextLine('Angle', context.angle, (item) => skeletonText(resolvePromptVariant(item, 'angle', context.subject.count)));
      addContextLine('Orbit Angle', context.orbit, (item) => skeletonText(isStationFixedSet(context.fixedCompositionSet)
        ? stationSubjectFacingText(item)
        : isCarriageFixedSet(context.fixedCompositionSet) ? carriageCameraText(item)
          : resolvePromptVariant(item, 'orbit', context.subject.count)));
    }
    addLine('Fixed Set Integrity', skeletonText(buildFixedSetIntegrityText(context.fixedCompositionSet, context.fixedSetCaptureMode)));
    addContextLine('Ambient Light Conditions', context.lighting, (item) => skeletonText(item.en));
    addContextLine('Subject Light Style', lightDirection, (item) => skeletonText(resolvePromptVariant(item, 'lightDirection', context.subject.count)));
  };
  const addGrokSceneLines = () => {
    addLine('World Scene Architecture', skeletonText(importedWorldSceneArchitectureText));
    addLine('Location', skeletonText(projectedScene.locationText));
    addLine('Scene Accent', skeletonText(sceneAccentText));
    addContextLine('Ambient Light Conditions', context.lighting, (item) => skeletonText(item.en));
    addContextLine('Subject Light Style', lightDirection, (item) => skeletonText(resolvePromptVariant(item, 'lightDirection', context.subject.count)));
  };
  const buildGrokFramingText = () => {
    const base = context.framing ? resolvePromptVariant(context.framing, 'framing', context.subject.count) : '';
    if (!base || context.framing?.zh !== '全身鏡頭 (Full Body Shot)') return skeletonText(base);

    const hasLegwear = wardrobeSlots.legwear && !isNoneLikeItem(wardrobeSlots.legwear);
    const hasShoes = wardrobeSlots.shoes && !isNoneLikeItem(wardrobeSlots.shoes);
    const longBottom = (wardrobeSlots.pants && !isNoneLikeItem(wardrobeSlots.pants) && isLongBottomLayer(wardrobeSlots.pants))
      || (wardrobeSlots.skirt && !isNoneLikeItem(wardrobeSlots.skirt) && isLongBottomLayer(wardrobeSlots.skirt));
    const isBarefoot = wardrobeSlots.shoes?.zh === '赤腳';

    if (skeletonMode) return skeletonText(`${base}, complete skeletal feet clearly visible`);
    if (isBarefoot) return `${base}, bare feet clearly shown`;
    if (hasLegwear && hasShoes && !longBottom) return `${base}, legwear and shoes clearly visible`;
    if (hasShoes) return `${base}, shoes clearly visible`;
    return `${base}, full lower legs and feet clearly visible`;
  };
  const buildGrokCompositionPriorityText = () => {
    if (context.subject.count === 2 && duoWardrobeText.clothingText) {
      return 'let the two-person moment feel natural and candid; partial crop, overlapping bodies, wardrobe occlusion, and imperfect framing are acceptable when they support a believable photograph';
    }
    const visibility = context.framing?.meta?.visibility || '';
    if (sceneProtectedWardrobeMode) return '';
    if (!context.characterProfilePrompt || context.subject.count !== 1) return '';
    if (visibility === 'portrait') return '';
    if (visibility === 'full') {
      return 'preserve a full-body composition with the full outfit and environment clearly visible, avoid collapsing into a face-only crop';
    }
    if (visibility === 'wide') {
      return 'preserve a wide environmental composition with the full figure and surrounding setting clearly visible, avoid collapsing into a face-only crop';
    }
    return 'preserve the intended composition with the outfit and surrounding setting visible, avoid an overly tight face crop';
  };
  const buildGrokWardrobeIntegrityText = () => (
    fixedSetSelfShotMode
      ? 'preserve selected wardrobe identity through visible clothing fragments, fabric color, neckline, shoulder, torso, or local detail when the self-shot crop allows'
      : 'preserve the selected wardrobe as complete, realistic clothing with natural fabric texture, folds, and construction'
  );

  addLine('Duo Scene Anchor', duoSceneAnchorText);
  if (!hasDuoSceneAnchor) {
    addLine('Subject Count', buildGrokSubjectText());
  }
  if (!hasDuoSceneAnchor && singleAccessoryLines) {
    const accessoryList = buildSingleSubjectAccessoryList(wardrobeSlots, wardrobeColors);
    if (accessoryList) {
      addLine('Subject Accessories', `She wears ${accessoryList}`);
      addLine('Subject Accessories Compact', buildSingleSubjectAccessoryList(wardrobeSlots, wardrobeColors, { compact: true }));
    }
  }
  if (context.subject.reference) {
    addLine('Reference Guidance', 'use the attached reference image as the primary facial identity guide, keep the facial features and overall likeness consistent with the image');
  }
  if (!hasDuoSceneAnchor && !specialSubjectMode && !characterProfileMode && context.subject.count !== 2) addItemLine('Body Type', characterSlots.bodyType);
  if (!specialSubjectMode && context.subject.count === 2) {
    addLine('Woman 1 Body Type', buildRoleHasPrompt(characterSlots.bodyTypeA, 'woman 1'));
    addLine('Woman 2 Body Type', buildRoleHasPrompt(characterSlots.bodyTypeB, 'woman 2'));
  }
  if (!specialSubjectMode && context.subject.count === 2) {
    addLine('Woman 1 Head Accessory', buildHeadAccessoryPrompt(wardrobeSlots.headAccessoryA, wardrobeColors.headAccessoryAColor));
    addLine('Woman 2 Head Accessory', buildHeadAccessoryPrompt(wardrobeSlots.headAccessoryB, wardrobeColors.headAccessoryBColor));
  } else if (!specialSubjectMode) {
    addLine('Head Accessory', buildHeadAccessoryPrompt(wardrobeSlots.headAccessory, wardrobeColors.headAccessoryColor));
  }
  if (fixedCompositionSetActive) {
    addFixedCompositionSetLines();
  } else if (sceneProtectedWardrobeMode) {
    addGrokSceneLines();
  }
  if (context.subject.count === 2 && !hasDuoSceneAnchor && (wardrobeSlots.specialOutfitA || wardrobeSlots.specialOutfitB)) {
    if (!hideWardrobeForFaceDetail) {
      addLine('Outerwear', projectWardrobeRole('outerwear', buildOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors)));
      addLine('Woman 1 Special Outfit', buildVisibleSpecialOutfitPrompt(wardrobeSlots.specialOutfitA, wardrobeColors.completeLookPaletteA, context));
      addLine('Woman 2 Special Outfit', buildVisibleSpecialOutfitPrompt(wardrobeSlots.specialOutfitB, wardrobeColors.completeLookPaletteB, context));
    }
  } else if (wardrobeSlots.specialOutfit && !hasDuoSceneAnchor) {
    if (!hideWardrobeForFaceDetail) {
      addLine('Outerwear', projectWardrobeRole('outerwear', buildOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors)));
      addLine('Special Outfit', buildVisibleSpecialOutfitPrompt(wardrobeSlots.specialOutfit, wardrobeColors.completeLookPalette, context));
    }
  }
  if (context.subject.count === 2 && !hasDuoSceneAnchor && (wardrobeSlots.outfitPresetA || wardrobeSlots.outfitPresetB)) {
    if (!hideWardrobeForFaceDetail) {
      addLine('Outerwear', projectWardrobeRole('outerwear', buildOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors)));
      addLine('Woman 1 Outfit Preset', buildVisibleOutfitPresetPrompt(wardrobeSlots.outfitPresetA, {
        legacy: wardrobeColors.outfitPresetAColor,
        primary: wardrobeColors.outfitPresetAPrimaryColor,
        contrast: wardrobeColors.outfitPresetAContrastColor,
        lockedPalette: wardrobeColors.outfitPresetALockedPalette,
        completeLookPalette: wardrobeColors.completeLookPaletteA,
      }, context));
      addLine('Woman 2 Outfit Preset', buildVisibleOutfitPresetPrompt(wardrobeSlots.outfitPresetB, {
        legacy: wardrobeColors.outfitPresetBColor,
        primary: wardrobeColors.outfitPresetBPrimaryColor,
        contrast: wardrobeColors.outfitPresetBContrastColor,
        lockedPalette: wardrobeColors.outfitPresetBLockedPalette,
        completeLookPalette: wardrobeColors.completeLookPaletteB,
      }, context));
    }
  } else if (wardrobeSlots.outfitPreset && !hasDuoSceneAnchor) {
    if (!hideWardrobeForFaceDetail) {
      addLine('Outerwear', projectWardrobeRole('outerwear', buildOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors)));
      addLine('Outfit Preset', buildVisibleOutfitPresetPrompt(wardrobeSlots.outfitPreset, {
        legacy: wardrobeColors.outfitPresetColor,
        primary: wardrobeColors.outfitPresetPrimaryColor,
        contrast: wardrobeColors.outfitPresetContrastColor,
        lockedPalette: wardrobeColors.outfitPresetLockedPalette,
        completeLookPalette: wardrobeColors.completeLookPalette,
      }, context));
    }
  }
  if (!specialSubjectMode && !wardrobeSlots.specialOutfit && !wardrobeSlots.specialOutfitA && !wardrobeSlots.specialOutfitB && !wardrobeSlots.outfitPreset && !wardrobeSlots.outfitPresetA && !wardrobeSlots.outfitPresetB && !(context.subject.count === 2 && duoWardrobeText.clothingText)) {
    const topText = buildTopWardrobePrompt(wardrobeSlots, wardrobeColors);
    const completeDressText = buildCompleteLookDressPrompt(wardrobeSlots.dress, wardrobeColors.dressColor, wardrobeColors.completeLookPalette, { secondaryColor: wardrobeColors.topBottomPalette?.bottomColor });
    const dressText = buildChestDressRegionalPrompt(wardrobeSlots.dress, wardrobeColors, context, completeDressText);
    const pantsText = buildBottomWardrobePrompt(wardrobeSlots.pants, wardrobeSlots, wardrobeColors);
    const skirtText = buildBottomWardrobePrompt(wardrobeSlots.skirt, wardrobeSlots, wardrobeColors);
    const outerwearFirstDressText = buildOuterwearFirstPrompt(
      completeDressText,
      wardrobeSlots.outerwear,
      wardrobeColors.outerwearColor,
      wardrobeSlots.outerwearFit,
      wardrobeSlots.outerwearPattern,
      wardrobeSlots.outerwearOpening,
      wardrobeSlots.outerwearStyling,
    );
    const outerwearFirstTopText = buildOuterwearFirstPrompt(
      topText,
      wardrobeSlots.outerwear,
      wardrobeColors.outerwearColor,
      wardrobeSlots.outerwearFit,
      wardrobeSlots.outerwearPattern,
      wardrobeSlots.outerwearOpening,
      wardrobeSlots.outerwearStyling,
    );
    const usedOuterwearInMain = Boolean(
      (completeDressText && outerwearFirstDressText) ||
      (!completeDressText && outerwearFirstTopText)
    );
    if (!hideWardrobeForFaceDetail) {
      const outerwearText = buildOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors);
      if (usesPartialWardrobeProjection) {
        const combine = !completeDressText && wardrobeSlots.outerwear?.meta?.rearLayer && outerwearFirstTopText;
        addLine('Outerwear', combine || projectWardrobeRole('outerwear', outerwearText));
        addLine('Dress', projectWardrobeRole('dress', dressText));
        addLine('Top', completeDressText || combine ? '' : projectWardrobeRole('top', topText));
      } else {
        if (!usedOuterwearInMain) addLine('Outerwear', outerwearText);
        addLine('Dress', outerwearFirstDressText || dressText);
        addLine('Top', completeDressText ? '' : (outerwearFirstTopText || topText));
      }
      addLine('Pants', completeDressText ? '' : projectWardrobeRole('bottom', pantsText));
      addLine('Skirt', completeDressText ? '' : projectWardrobeRole('bottom', skirtText));
      const legwearText = buildColoredGrokPrompt(wardrobeSlots.legwear, wardrobeColors.legwearColor);
      addLine('Legwear', projectWardrobeRole('legwear', legwearText));
      addLine('Shoes', projectWardrobeRole('shoes', buildColoredGrokPrompt(wardrobeSlots.shoes, wardrobeColors.shoesColor)));
      addLine('Waist Accessory', projectWardrobeRole('waistAccessory', buildAccessoryPrompt(wardrobeSlots.waistAccessory)));
    }
  }
  if (!specialSubjectMode && !hasDuoSceneAnchor && !wardrobeSlots.specialOutfit && !wardrobeSlots.specialOutfitA && !wardrobeSlots.specialOutfitB && (wardrobeSlots.outfitPreset || wardrobeSlots.outfitPresetA || wardrobeSlots.outfitPresetB)) {
    if (!hideWardrobeForFaceDetail) {
      const legwearText = buildColoredGrokPrompt(wardrobeSlots.legwear, wardrobeColors.legwearColor);
      addLine('Legwear', projectWardrobeRole('legwear', legwearText));
      addLine('Shoes', projectWardrobeRole('shoes', buildColoredGrokPrompt(wardrobeSlots.shoes, wardrobeColors.shoesColor)));
      addLine('Waist Accessory', projectWardrobeRole('waistAccessory', buildAccessoryPrompt(wardrobeSlots.waistAccessory)));
    }
  }
  if (!specialSubjectMode && !hasDuoSceneAnchor) {
    if (!hideWardrobeForFaceDetail) {
      if (!usesPartialWardrobeProjection) {
        addLine('Waistline Coordination', waistlineCompatibilityText);
        addLine('Wardrobe Layering Logic', wardrobeLayeringLogicText);
        addLine('Wardrobe Integrity', buildGrokWardrobeIntegrityText());
      }
    }
  }
  if (context.subject.count === 2 && !hasDuoSceneAnchor && !hideWardrobeForFaceDetail) addLine('Duo Wardrobe', duoWardrobeText.stylingText);
  if (actionPoseText) {
    addLine('Action Pose', skeletonText(actionPoseText));
  } else {
    addLine('Special Action', skeletonText(specialActionText));
    addLine(context.subject.count === 2 ? 'Duo Layout' : 'Pose', skeletonText(poseText));
  }
  if (context.subject.count === 2) addLine('Duo Pose Base', skeletonText(duoPoseBaseText));
  if (isAndroidSubject(context.subject)) {
    addItemLine('Hairstyle', characterSlots.hairstyle);
    addItemLine('Hair Styling State', characterSlots.hairStylingState);
    addLine('Hair Color', buildHairColorPrompt(characterSlots.hairColor));
  }
  if (specialSubjectMode) addLine('Expression', skeletonText(expressionText));
  if (!specialSubjectMode && context.subject.count === 2) {
    addItemLine('Woman 1 Facial Features', characterSlots.facialFeaturesA);
    addItemLine('Woman 2 Facial Features', characterSlots.facialFeaturesB);
  } else if (!specialSubjectMode && !characterProfileMode && !useCharacterIdentityAnchor) {
    addLine('Facial Features', buildFacialFeaturesPrompt(characterSlots.facialFeatures));
  }
  if (!specialSubjectMode && context.subject.count === 2) {
    addItemLine('Woman 1 Hairstyle', characterSlots.hairstyleA);
    addItemLine('Woman 2 Hairstyle', characterSlots.hairstyleB);
    addItemLine('Woman 1 Hair Styling State', characterSlots.hairStylingStateA);
    addItemLine('Woman 2 Hair Styling State', characterSlots.hairStylingStateB);
    addLine('Woman 1 Hair Color', buildHairColorPrompt(characterSlots.hairColorA));
    addLine('Woman 2 Hair Color', buildHairColorPrompt(characterSlots.hairColorB));
  } else if (!specialSubjectMode && !characterProfileMode) {
    addItemLine('Hairstyle', characterSlots.hairstyle);
    addItemLine('Hair Styling State', characterSlots.hairStylingState);
    addLine('Hair Color', buildHairColorPrompt(characterSlots.hairColor));
  }
  if (!specialSubjectMode && context.subject.count === 2) {
    addLine('Woman 1 Skin Details', buildRoleHasPrompt(characterSlots.skinDetailsA, 'woman 1'));
    addLine('Woman 2 Skin Details', buildRoleHasPrompt(characterSlots.skinDetailsB, 'woman 2'));
  } else if (!specialSubjectMode && !characterProfileMode && !useCharacterIdentityAnchor) {
    addItemLine('Skin Details', characterSlots.skinDetails);
  }
  if (!specialSubjectMode && context.subject.count === 2) {
    addLine('Duo Expression', duoExpressionText);
  } else if (!specialSubjectMode) {
    addLine('Expression', expressionText);
  }
  if (!fixedCompositionSetActive && !sceneProtectedWardrobeMode) {
    addGrokSceneLines();
  }
  if (context.style && !isNoneLikeItem(context.style)) {
    addLine('Photography Style', skeletonText(buildPhotographyStylePrompt(context.style)));
  }
  if (!fixedCompositionSetActive) {
    addLine('Framing', buildGrokFramingText());
    addLine('Composition Priority', buildGrokCompositionPriorityText());
    addContextLine('Angle', context.angle, (item) => skeletonText(resolvePromptVariant(item, 'angle', context.subject.count)));
    addContextLine('Orbit Angle', context.orbit, (item) => skeletonText(resolvePromptVariant(item, 'orbit', context.subject.count)));
    addContextLine('Lens', context.lens);
    addContextLine('Aperture / Depth of Field', context.aperture);
    addContextLine('Shutter / Motion Blur', context.shutter);
    addContextLine('Optical Effect', context.opticalEffect, (item) => skeletonText(item.en));
  } else if (fixedSetSelfShotMode) {
    addLine('Composition Priority', 'allow imperfect self-shot framing, partial subject crop, close-lens body proximity, and incomplete set visibility when it makes the social snapshot feel real');
  }
  if (fixedCompositionSetActive) {
    if (fixedSetAllowsFramingVariation(context.fixedCompositionSet)) addLine('Framing', buildGrokFramingText());
    if (fixedSetAllowsLensVariation(context.fixedCompositionSet)) addContextLine('Lens', context.lens);
    addContextLine('Aperture / Depth of Field', context.aperture);
    addContextLine('Shutter / Motion Blur', context.shutter);
  }
  addContextLine('Camera / Film', film, (item) => skeletonText(item.en));
  if (!specialSubjectMode && !characterProfileMode && !useCharacterIdentityAnchor) addLine('Character Identity', context.characterProfilePrompt);

  return sectionModel.toModel();
}

function getStructuredValues(valuesByLabel, labels) {
  return labels.flatMap((label) => valuesByLabel.get(label) || []).filter(Boolean);
}

function getStructuredLabeledValues(valuesByLabel, labels) {
  return labels.flatMap((label) => (
    valuesByLabel.get(label) || []
  ).map((value) => `${label}: ${value}`)).filter(Boolean);
}

function joinNaturalPromptValues(values) {
  return values
    .map((value) => stripMarkdown(value || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(', ');
}

function joinScenePromptValues(values) {
  return values
    .map((value) => stripTerminalPromptPunctuation(value))
    .filter(Boolean)
    .join(', ');
}

function splitPromptSentences(value) {
  return stripMarkdown(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function extractFixedSetAnchorText(fixedSet) {
  return (fixedSet?.integrityEn || '').match(/\bpreserve anchors:\s*([^;]+)/i)?.[1]?.trim() || '';
}

function cleanFixedSetOpeningSentence(fixedSet) {
  const firstSentence = splitPromptSentences(fixedSet?.en || '')[0] || '';
  return firstSentence
    .replace(/,\s*not a flat backdrop and not a tight subject portrait\b/i, '')
    .replace(/,\s*not a generic beach scene and not a tight subject portrait\b/i, '')
    .replace(/\s+and not a tight subject portrait\b/i, '')
    .replace(/[.!?]+$/g, '')
    .trim();
}

const Z_IMAGE_FIXED_SET_OPENING_PARAGRAPHS = {
  'concrete-wall-chesterfield-sofa': 'The portrait takes place inside a real-scale compact living-room editorial set anchored by a raw concrete wall, a large brown vintage Chesterfield leather sofa, dry branches, and a low coffee table. The sofa reads as adult-scale worn leather furniture, and the coffee table carries a few readable props such as art books, cushions, a cup, and a small lamp.',
  'limewash-black-velvet-industrial-sofa': 'The portrait takes place inside a real-scale compact editorial lounge set anchored by a warm ivory limewash plaster wall, a large matte black velvet sofa, and a low industrial coffee table. The wall has subtle hand-troweled texture, the sofa reads as adult-scale matte velvet furniture, and the coffee table carries a few readable props such as art books, a cup, and glassware.',
  'luxury-hotel-window-nyc': 'The portrait takes place inside a real-scale luxury hotel room editorial set anchored by a broad panoramic floor-to-ceiling glass wall, a New York-style high-rise skyline, and a soft white hotel bed. The glass reads as one mostly uninterrupted, lightly reflective plane, with bedding, pillows, bedside table, lamp, curtain edges, wine glass, and open book as readable room props.',
  'luxury-hotel-window-mount-fuji-spring': 'The portrait takes place inside a real-scale luxury hotel room editorial set anchored by a broad panoramic floor-to-ceiling glass wall, a spring Mount Fuji landscape, and a soft white hotel bed. Outside the glass, Mount Fuji remains the dominant distant anchor with residual summit snow, clean blue spring sky, fresh green foothills, small lakeside or town rooftops, and subtle cherry blossoms or spring foliage.',
  'luxury-hotel-window-mount-fuji-winter': 'The portrait takes place inside a real-scale luxury hotel room editorial set anchored by a broad panoramic floor-to-ceiling glass wall, a snow-covered Mount Fuji winter landscape, and a soft white hotel bed. Outside the glass, Mount Fuji remains the dominant distant anchor with cold clear air, blue-white winter daylight, snowy foothills or village rooftops, and quiet pale sky depth.',
  'retro-tile-bathtub': 'The portrait takes place inside a real-scale vintage bathroom editorial set anchored by a freestanding clawfoot bathtub, visible wet tile floor, aged tile wall, and porcelain sink or vanity with mirror above the sink. The full bathtub body, tub feet, wet floor plane, sink or vanity, and mirror remain readable with chrome hardware, folded towels, bath bottles, a small wooden stool, foam or water surface, and subtle wet reflections as props. The subject reads fully soaked from head to toe with wet hair, damp skin, and water-clinging wardrobe or bare skin.',
  'seaside-slope-railway-crossing': 'The portrait takes place within a real-scale outdoor coastal downhill-road fixed composition set anchored by a downhill road plane, railway crossing gate, roadside poles and overhead wires, seaside town edges, and ocean horizon. The camera is positioned near the upper slope, looking downhill along the road plane toward the ocean horizon. A railway crossing gate cuts across the lower-middle frame while sloped asphalt, lane marks, overhead wires, distant shoreline, and open sky remain readable.',
  'seaside-stair-alley': 'The portrait takes place within a real-scale outdoor descending seaside stair-alley fixed composition set anchored by descending pale stairs, light side walls, handrails, plants or hydrangeas, overhead wires, and ocean horizon. The camera is positioned near the upper stairs, looking down the stair alley toward the ocean horizon. Descending pale stairs form the foreground and midground path toward the sea while side walls, rails, plants, distant shoreline, and open sky remain readable.',
};

const AI_FIXED_SET_SCENE_PHRASES = {
  'concrete-wall-chesterfield-sofa': 'The central scene is a raw concrete wall, a large brown Chesterfield leather sofa, dry branches, and a low coffee table with a few readable props.',
  'limewash-black-velvet-industrial-sofa': 'The central scene is a warm ivory limewash wall, a large matte black velvet sofa, and a low industrial coffee table with a few readable props.',
  'luxury-hotel-window-nyc': 'The central scene is a broad panoramic floor-to-ceiling glass wall, New York skyline, and soft white hotel bed with bedside props.',
  'luxury-hotel-window-mount-fuji-spring': 'The central scene is a broad panoramic floor-to-ceiling glass wall, spring Mount Fuji view, and soft white hotel bed with bedside props.',
  'luxury-hotel-window-mount-fuji-winter': 'The central scene is a broad panoramic floor-to-ceiling glass wall, snow-covered Mount Fuji winter view, and soft white hotel bed with bedside props.',
  'retro-tile-bathtub': 'The central scene is a freestanding clawfoot bathtub, visible wet tile floor, aged tile wall, and sink or vanity with mirror.',
  'seaside-slope-railway-crossing': 'The central scene is a coastal downhill road, railway crossing gate, roadside poles and wires, seaside town edges, and ocean horizon.',
  'seaside-stair-alley': 'The central scene is a descending seaside stair alley, light side walls, handrails, plants, overhead wires, and ocean horizon.',
};

function getFixedSetFreeInteractionZones(fixedSet) {
  const tags = new Set(fixedSet?.meta?.tags || []);
  if (fixedSet?.setGroupId === 'sofa-lounge') return 'the sofa seat, floor, coffee table, sofa armrests, wall-side space, or side decor';
  if (fixedSet?.setGroupId === 'hotel-window') return 'the bed, bed edge, window-side floor, bedside table, curtain edge, or pillow foreground';
  if (tags.has('bathtub_set')) return 'the bathtub, bathtub rim, wet floor, sink and mirror area, chrome faucet hardware, or stool-side foreground';
  if (fixedSet?.id === 'seaside-slope-railway-crossing') return 'the road foreground, crossing-gate side, slope midground, roadside edge, building-side margin, or utility-pole side';
  if (fixedSet?.id === 'seaside-stair-alley') return 'the stairs, side walls, handrails, plants, building edges, or stair foreground';
  return 'the fixed set anchors, floor plane, foreground, side area, or background architecture';
}

function isFreeInteractionFixedSetPosition(position) {
  return /^subject placement can vary\b/i.test(stripTerminalPromptPunctuation(position?.en || ''));
}

function buildZImageFixedSetPositionText(context) {
  const position = context.fixedSetPosition;
  if (position?.carriagePose || position?.stationPose) return ''; // Emitted once by the shared canonical pose projection.
  if (!position || isNoneLikeItem(position)) return '';

  if (isFreeInteractionFixedSetPosition(position)) {
    const fixedSet = context.fixedCompositionSet;
    if (fixedSet?.setGroupId === 'sofa-lounge') {
      return 'The subject occupies one off-center primary zone near the sofa, floor, coffee table, armrest, wall-side space, or side decor.';
    }
    if (fixedSet?.setGroupId === 'hotel-window') {
      return 'The subject occupies one primary zone near the bed, bed edge, window-side floor, bedside table, curtain edge, or pillow foreground.';
    }
    if (fixedSet?.meta?.tags?.includes('bathtub_set')) {
      return 'The subject occupies one primary zone inside the bathtub, on the tub rim, on the wet floor, near the sink and mirror, or beside the chrome faucet hardware.';
    }
    if (fixedSet?.id === 'seaside-slope-railway-crossing') {
      return 'The subject occupies one primary zone on the road foreground, beside the crossing gate, on the slope midground, at the roadside edge, or near a utility pole.';
    }
    if (fixedSet?.id === 'seaside-stair-alley') {
      return 'The subject occupies one primary zone on the upper stairs, mid-stairs, beside a handrail, along a side wall, or near the plants.';
    }
    return 'The subject occupies one primary zone within the fixed-set architecture.';
  }

  return ensureTerminalPeriod(capitalizePromptLead(
    stripTerminalPromptPunctuation(position.en)
      .replace(/;\s*(?:standing|sitting|lounging|half-reclining|lying|leaning|wall-leaning|forward-leaning)[^.;]*?\bcan be model-decided\b/gi, '')
      .replace(/\bcan be model-decided\b/gi, 'reads naturally')
      .replace(/\bcan remain\b/gi, 'remains')
      .replace(/\bleft to the image model\b/gi, 'naturally placed')
      .replace(/\bwithout prescribing (?:an )?exact pose\b/gi, 'with natural body placement')
      .replace(/\ballowing\b/gi, 'with')
  ));
}

function buildZImageFixedSetCaptureText(captureMode) {
  if (!captureMode || isNoneLikeItem(captureMode)) return '';

  if (isFixedSetSelfShotMode(captureMode)) {
    if (captureMode.meta?.tags?.includes('fixed_set_imperfect_focus')) {
      return 'Imperfect close-lens self-shot framing, background-object focus, slight subject blur, off-center crop, incomplete set visibility.';
    }
    return 'Close-lens self-shot framing, off-center crop, incomplete set visibility.';
  }

  return 'Photographer-shot fixed-set framing with a clear face and visible wardrobe.';
}

function buildZImageFixedSetPerformanceText(performanceState) {
  if (!performanceState || isNoneLikeItem(performanceState) || performanceState.id === 'model-natural') return '';

  return ensureTerminalPeriod(capitalizePromptLead(
    stripTerminalPromptPunctuation(performanceState.en)
      .replace(/\s+without specifying exact limb placement\b/i, '')
  ));
}

function buildZImageFixedSetBackgroundText(backgroundState) {
  if (!backgroundState || isNoneLikeItem(backgroundState)) return '';
  const textById = {
    'outdoor-empty': 'Empty background with unobstructed outdoor architecture and no pedestrians or vehicles.',
    'outdoor-sparse-pedestrians': 'A few small distant pedestrians add sparse background life without competing with the subject.',
    'outdoor-lived-in-moment': 'Sparse distant people and subtle everyday movement add a quiet lived-in coastal-town background.',
    'crossing-clear': 'Clear railway crossing with the barrier, rails, road plane, and ocean-facing downhill view unobstructed.',
    'crossing-train-passing': 'One local train passes through the middle distance while the road, crossing gate, overhead wires, and ocean horizon remain readable.',
    'crossing-light-traffic': 'One or two small distant cars, scooters, or bicycles add quiet everyday coastal-town life.',
  };
  return textById[backgroundState.id]
    || ensureTerminalPeriod(capitalizePromptLead(stripTerminalPromptPunctuation(backgroundState.en)));
}

function buildZImageFixedSetViewText(context) {
  if (!fixedCompositionSetAllowsCameraVariation(context.fixedCompositionSet)) return '';
  if (isStationFixedSet(context.fixedCompositionSet) || isCarriageFixedSet(context.fixedCompositionSet)) return '';

  const angle = context.angle && !isNoneLikeItem(context.angle)
    ? compactCameraDescriptor(context.angle, 'angle')
    : '';
  const orbit = context.orbit && !isNoneLikeItem(context.orbit)
    ? compactCameraDescriptor(context.orbit, 'orbit')
    : '';
  const viewText = [angle, orbit].filter(Boolean).join(' and ');

  return viewText ? ensureTerminalPeriod(capitalizePromptLead(viewText)) : '';
}

function buildZImageFixedSetInteractionParagraph(context) {
  return [
    buildZImageFixedSetPositionText(context),
    buildZImageFixedSetBackgroundText(context.fixedSetBackgroundState),
    isCarriageFixedSet(context.fixedCompositionSet) && context.fixedSetCaptureMode?.id === 'photographer-shot'
      ? 'Photographed by a companion inside the same carriage.' : buildZImageFixedSetCaptureText(context.fixedSetCaptureMode),
    buildZImageFixedSetViewText(context),
    buildZImageFixedSetPerformanceText(context.fixedSetPerformanceState),
  ].filter(Boolean).join(' ');
}

function buildAiFixedSetInteractionSentence(context) {
  const position = context.fixedSetPosition;
  const fixedSet = context.fixedCompositionSet;
  if (!fixedSet || isNoneLikeItem(fixedSet)) return '';

  const positionText = position && !isNoneLikeItem(position)
    ? (isFreeInteractionFixedSetPosition(position)
        ? `The subject can interact with ${getFixedSetFreeInteractionZones(fixedSet)} in any way`
        : capitalizePromptLead(stripTerminalPromptPunctuation(position.en)
          .replace(/\bcan be model-decided\b/gi, 'can remain flexible')))
    : '';
  const selfShotText = context.fixedSetCaptureMode && isFixedSetSelfShotMode(context.fixedSetCaptureMode)
    ? 'close-lens self-shot framing'
    : '';
  const aiAngleText = context.angle && !isNoneLikeItem(context.angle)
    ? compactCameraDescriptor(context.angle, 'angle')
      .replace(/\b(shoulder|waist)-level camera\b/i, '$1-level')
    : '';
  const aiOrbitText = context.orbit && !isNoneLikeItem(context.orbit)
    ? compactCameraDescriptor(context.orbit, 'orbit')
    : '';
  const viewText = fixedCompositionSetAllowsCameraVariation(fixedSet)
    ? [aiAngleText, aiOrbitText].filter(Boolean).join(' ')
    : '';
  const modifiers = [selfShotText, viewText ? `a ${viewText}` : ''].filter(Boolean).join(' and ');

  if (positionText && modifiers) return `${positionText}, with ${modifiers} inside the fixed set`;
  if (positionText) return stripTerminalPromptPunctuation(positionText);
  if (modifiers) return `Use ${modifiers} inside the fixed set`;
  return '';
}

function buildAiFixedCompositionSceneClause(context) {
  if (isCarriageFixedSet(context.fixedCompositionSet)) return [
    carriageSceneText(context.fixedCompositionSet, { compact: true }),
    buildZImageFixedSetInteractionParagraph(context),
  ].filter(Boolean).join(' ');
  if (isStationFixedSet(context.fixedCompositionSet)) return [
    stationSceneText(context.fixedCompositionSet, { compact: true }),
    buildZImageFixedSetInteractionParagraph(context),
  ].filter(Boolean).join(' ');
  const scenePhrase = AI_FIXED_SET_SCENE_PHRASES[context.fixedCompositionSet?.id];
  if (!scenePhrase) return '';

  return [scenePhrase, buildAiFixedSetInteractionSentence(context)].filter(Boolean).join(' ');
}

function buildGptFixedSetOpeningParagraph(fixedSet) {
  if (!fixedSet || isNoneLikeItem(fixedSet)) return '';

  if (fixedSet.en) {
    return ensureTerminalPeriod(stripTerminalPromptPunctuation(fixedSet.en));
  }

  const sentences = splitPromptSentences(fixedSet.en);
  const opening = cleanFixedSetOpeningSentence(fixedSet);
  const anchors = extractFixedSetAnchorText(fixedSet);
  const setupSentence = sentences
    .find((sentence) => /^Use a medium-wide editorial camera position\b/i.test(sentence) || /\bcamera is positioned\b/i.test(sentence))
    ?.replace(/^Treat the fixed set as the primary composition:\s*/i, '')
    .trim() || '';

  return [
    ensureTerminalPeriod(opening),
    anchors ? ensureTerminalPeriod(`Use ${anchors} as fixed anchors`) : '',
    setupSentence ? ensureTerminalPeriod(capitalizePromptLead(setupSentence)) : '',
  ].filter(Boolean).join(' ');
}

function naturalizeGptFixedSetSourceText(value) {
  return stripTerminalPromptPunctuation(value || '')
    .replace(/\bcan be model-decided\b/gi, 'can remain flexible')
    .replace(/\bleft to the image model\b/gi, 'kept flexible')
    .replace(/\blet the image model choose\b/gi, 'let natural variation shape')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildGptFixedSetPositionText(position) {
  if (position?.carriagePose || position?.stationPose) return '';
  if (!position || isNoneLikeItem(position)) return '';

  return ensureTerminalPeriod(capitalizePromptLead(naturalizeGptFixedSetSourceText(position.en)));
}

function buildGptFixedSetCaptureText(captureMode) {
  if (!captureMode || isNoneLikeItem(captureMode)) return '';

  return ensureTerminalPeriod(capitalizePromptLead(
    naturalizeGptFixedSetSourceText(captureMode.en)
      .replace(/^photographer-shot fixed set portrait\b/i, 'photographer-shot fixed-set portrait')
      .replace(/\bfixed composition remains readable\b/i, 'fixed set remains readable')
  ));
}

function buildGptFixedSetPerformanceText(performanceState) {
  if (!performanceState || isNoneLikeItem(performanceState)) return '';

  if (performanceState.id === 'model-natural') {
    return 'Natural body attitude and expression should align with the selected set position and capture mode.';
  }

  return ensureTerminalPeriod(capitalizePromptLead(
    stripTerminalPromptPunctuation(performanceState.en)
      .replace(/\s+without specifying exact limb placement\b/i, '')
  ));
}

function buildGptFixedSetViewText(context) {
  if (!fixedCompositionSetAllowsCameraVariation(context.fixedCompositionSet)) return '';
  if (isStationFixedSet(context.fixedCompositionSet) || isCarriageFixedSet(context.fixedCompositionSet)) return '';

  const angle = context.angle && !isNoneLikeItem(context.angle)
    ? compactCameraDescriptor(context.angle, 'angle')
    : '';
  const orbit = context.orbit && !isNoneLikeItem(context.orbit)
    ? compactCameraDescriptor(context.orbit, 'orbit')
    : '';
  const viewText = [angle, orbit].filter(Boolean).join(' and ');

  return viewText ? `Use ${viewText} within the fixed set.` : '';
}

function buildGptFixedSetInteractionParagraph(context) {
  return [
    buildGptFixedSetPositionText(context.fixedSetPosition),
    context.fixedSetBackgroundState && !isNoneLikeItem(context.fixedSetBackgroundState)
      ? ensureTerminalPeriod(capitalizePromptLead(stripTerminalPromptPunctuation(context.fixedSetBackgroundState.en)))
      : '',
    isCarriageFixedSet(context.fixedCompositionSet) && context.fixedSetCaptureMode?.id === 'photographer-shot'
      ? 'Photographed by a companion inside the same carriage.' : buildGptFixedSetCaptureText(context.fixedSetCaptureMode),
    buildGptFixedSetViewText(context),
    buildGptFixedSetPerformanceText(context.fixedSetPerformanceState),
  ].filter(Boolean).join(' ');
}

function naturalizeGptFixedSetSharedStructureText(value) {
  const text = stripTerminalPromptPunctuation(value || '')
    .replace(/^fixed-set rule:\s*/i, '')
    .replace(/^stable selected room architecture\b/i, 'Keep the selected room architecture stable')
    .replace(/^stable selected outdoor architecture\b/i, 'Keep the selected outdoor architecture stable')
    .trim();

  return text ? ensureTerminalPeriod(capitalizePromptLead(text)) : '';
}

function naturalizeGptFixedSetAnchorText(value) {
  const text = stripTerminalPromptPunctuation(value || '').trim();
  if (!text) return '';

  const anchorMatch = text.match(/^preserve anchors:\s*([^;]+)(;?\s*(.*))?$/i);
  if (!anchorMatch) return ensureTerminalPeriod(capitalizePromptLead(text.replace(/^preserve anchors:\s*/i, '')));

  const anchors = anchorMatch[1]?.trim() || '';
  const remainder = anchorMatch[3]?.trim() || '';
  if (!anchors) return '';

  return ensureTerminalPeriod([
    `Preserve ${anchors} as fixed anchors`,
    remainder,
  ].filter(Boolean).join('; '));
}

function naturalizeGptFixedSetReplacementGuardText(value) {
  const text = stripTerminalPromptPunctuation(value || '').trim();
  if (!text) return '';

  return ensureTerminalPeriod(capitalizePromptLead(
    text.replace(/^avoid\b/i, 'Do not shift into')
  ));
}

function buildGptFixedSetIntegrityParagraph(context) {
  const fixedSet = context.fixedCompositionSet;
  if (!fixedSet || isNoneLikeItem(fixedSet)) return '';
  if (isStationFixedSet(fixedSet) || isCarriageFixedSet(fixedSet)) return fixedSet.sharedStructureEn;

  return [
    naturalizeGptFixedSetSharedStructureText(fixedSet.sharedStructureEn || FIXED_COMPOSITION_SHARED_STRUCTURE_EN),
    naturalizeGptFixedSetAnchorText(fixedSet.integrityEn),
    naturalizeGptFixedSetReplacementGuardText(fixedSet.replacementGuardEn),
  ].filter(Boolean).join(' ');
}

function buildGptFixedCompositionSceneText(context) {
  if (!isFixedCompositionSetActive(context.fixedCompositionSet)) return '';

  return [
    buildGptFixedSetOpeningParagraph(context.fixedCompositionSet),
    buildGptFixedSetInteractionParagraph(context),
    buildGptFixedSetIntegrityParagraph(context),
  ].filter(Boolean).join('\n\n');
}

function getImageTypePresetOption(id) {
  return findById(IMAGE_TYPE_PRESET_OPTIONS, id) || IMAGE_TYPE_PRESET_OPTIONS[0];
}

function resolveImageTypePreset(context) {
  return context.imageTypePreset || getImageTypePresetOption(context.locks?.imageTypePresetId);
}

function buildImageTypeText(context) {
  const preset = resolveImageTypePreset(context);
  return context.subject?.count === 2 ? preset.gptDuo : preset.en;
}

function buildZImageSubjectLead(context) {
  return resolveImageTypePreset(context).zImageLead || 'Create a photorealistic editorial portrait of';
}

/** Version C (Cooper 2026-10-23): the scene-first capture paragraph says "She …" before the person is
 * introduced, so the opening line names her. Other image types keep their line. */
function zImageOnLocationImageTypeLine(line) {
  if (legacyWardrobeModifierOrder) return line;
  return line === 'Photorealistic editorial portrait.' ? 'Photorealistic editorial portrait of one young adult woman.' : line;
}

function buildZImageTypePromptLine(context) {
  if (context.observationCapture) return ensureTerminalPeriod(context.imageTypePreset.en);
  const preset = resolveImageTypePreset(context);
  return MIDJOURNEY_DESCRIPTION_CONTRACT.imageTypeOpenings[preset.id]
    || MIDJOURNEY_DESCRIPTION_CONTRACT.imageTypeOpenings['photorealistic-photo'];
}

function buildAiImageTypeLead(context) {
  return resolveImageTypePreset(context).aiLead || '';
}

function buildImageTypePromptLine(context) {
  if (context.observationCapture) return 'Create a photorealistic staged candid observation photograph of an adult fictional woman.';
  const preset = resolveImageTypePreset(context);
  const source = preset.aiLead ? `Create a ${preset.aiLead}` : preset.en;
  return ensureTerminalPeriod(stripTerminalPromptPunctuation(source || ''));
}

function buildMidjourneyImageTypePromptLine(context) {
  const preset = resolveImageTypePreset(context);
  return MIDJOURNEY_DESCRIPTION_CONTRACT.imageTypeOpenings[preset.id]
    || MIDJOURNEY_DESCRIPTION_CONTRACT.imageTypeOpenings['photorealistic-photo'];
}

export function compactCameraDescriptor(item, kind) {
  if (!item || isNoneLikeItem(item)) return '';

  const label = String(item.zh || '').toLowerCase();
  if (kind === 'framing') {
    if (isHeadDominantFraming(item) || isPortraitCrop(item)) return item.en;
    if (label.includes('半臉')) return 'half-face close-up, tilted crop';
    if (label.includes('局部五官')) return 'facial-detail close-up';
    if (label.includes('臉部特寫')) return 'tight face close-up';
    if (label.includes('特寫')) return label.includes('胸上') ? 'chest-up portrait' : 'head-and-shoulders portrait';
    if (label.includes('牛仔')) return 'knee-up cowboy shot';
    if (label.includes('中景')) return 'waist-up portrait';
    if (label.includes('全身')) return 'full-body portrait';
  }

  if (kind === 'angle') {
    if (label.includes('高位') || label.includes('鳥瞰') || label.includes('正上方')) {
      if (label.includes('鳥瞰')) return "bird's-eye view";
      if (label.includes('正上方')) return 'top-down view';
      return 'high angle, looking down';
    }
    if (label.includes('蟲眼')) return "worm's-eye view";
    if (label.includes('地面')) return 'low angle from floor level';
    if (label.includes('膝蓋')) return 'knee-level view';
    if (label.includes('腰部')) return 'waist-level view';
    if (label.includes('肩部')) return 'shoulder-level view';
    if (label.includes('平視')) return 'eye-level view';
    if (label.includes('荷蘭') || label.includes('傾斜')) return 'tilted frame';
  }

  if (kind === 'orbit') {
    if (label.startsWith('正面')) return 'front view';
    if (label.startsWith('左前')) return 'front-left three-quarter view';
    if (label.startsWith('左側')) return 'left profile view';
    if (label.startsWith('左後')) return 'rear-left three-quarter view';
    if (label.startsWith('背面')) return 'back view';
    if (label.startsWith('右後')) return 'rear-right three-quarter view';
    if (label.startsWith('右側')) return 'right profile view';
    if (label.startsWith('右前')) return 'front-right three-quarter view';
  }

  return compactPromptClauses(item.en, 1)
    .replace(/\b(?:camera|view|shot|portrait)\b/gi, (match) => match.toLowerCase())
    .trim();
}

function buildCompositionPromptLine(context, {
  adaptation = null,
  omitAngle = false,
  omitOrbit = false,
} = {}) {
  if (context?.observationCapture) {
    const capture = context.sharedCaptureFraming;
    return [
      context.fixedFramingCompositionOpening || (capture ? capture.framingText : context.framing?.en),
      capture?.sizeText,
      context.angle?.en,
    ].filter(Boolean).map(ensureTerminalPeriod).join(' ');
  }
  if (isCarriageFixedSet(context?.fixedCompositionSet) || isCarriageFixedSet(context?.carriageFixedSceneSource)) {
    return [context.fixedFramingCompositionOpening || compactCameraDescriptor(context.framing, 'framing'),
      compactCameraDescriptor(context.angle, 'angle'), carriageCameraText(context.orbit)]
      .filter(Boolean).map(ensureTerminalPeriod).join(' ');
  }
  if (isStationFixedSet(context?.fixedCompositionSet) || isStationFixedSet(context?.stationFixedSceneSource)) {
    const framing = context.fixedFramingCompositionOpening || '';
    return [framing ? ensureTerminalPeriod(framing) : '', stationViewText(context,
      compactCameraDescriptor(context.angle, 'angle'))].filter(Boolean).join(' ');
  }
  const parts = [
    context?.fixedFramingCompositionOpening || compactCameraDescriptor(context?.framing, 'framing'),
    context?.lyingCamera?.en || '',
    omitAngle ? '' : compactCameraDescriptor(context?.angle, 'angle'),
    omitOrbit ? '' : compactCameraDescriptor(context?.orbit, 'orbit'),
    ...(adaptation?.compositionAdditions || []),
  ].filter(Boolean);
  if (parts.length === 0) return '';
  parts[0] = `${parts[0].charAt(0).toUpperCase()}${parts[0].slice(1)}`;
  return parts.join(', ');
}

function buildGptAspectRatioPromptLine(context) {
  if (isFixedCompositionSetActive(context?.fixedCompositionSet)) return '';

  const aspectRatioId = context?.aspectRatio?.id;
  const labels = {
    '1:1': 'Square composition at a 1:1 aspect ratio',
    '4:5': 'Vertical portrait composition at a 4:5 aspect ratio',
    '3:4': 'Vertical portrait composition at a 3:4 aspect ratio',
    '9:16': 'Vertical portrait composition at a 9:16 aspect ratio',
    '4:3': 'Landscape composition at a 4:3 aspect ratio',
    '16:9': 'Wide landscape composition at a 16:9 aspect ratio',
  };
  return labels[aspectRatioId] || '';
}

function buildPoseComposerCompositionModifier(poseComposer) {
  if (!poseComposer || isNoneLikeItem(poseComposer)) return '';
  const handPose = getPoseComposerOption(POSE_COMPOSER_HAND_OPTIONS, poseComposer.meta?.poseHandId);
  if (!handPose || isNoneLikeItem(handPose)) return '';
  return stripMarkdown(handPose.meta?.compositionModifierEn || '')
    .replace(/\s+/g, ' ')
    .trim();
}

function joinCompositionPromptText(baseComposition, poseComposer) {
  const compositionModifier = buildPoseComposerCompositionModifier(poseComposer);
  if (!compositionModifier) return baseComposition;
  return [
    ensureTerminalPeriod(baseComposition),
    ensureTerminalPeriod(compositionModifier),
  ].filter(Boolean).join(' ');
}

function buildGptPromptSectionSources(valuesByLabel, context, { includeBodyType = false } = {}) {
  const fixedCompositionSetActive = isFixedCompositionSetActive(context.fixedCompositionSet);
  // Omit only standalone catalog Body Type; card identity and pose sources stay intact.
  // The full-body character reference is an approved exception (2026-10-14): it is a
  // reusable character backup, so it keeps the single Body Type at its original position.
  // Accessory v1: when the single subject has its own accessory line, the separate Head Accessory
  // value is part of it and must not be written twice.
  const hasSubjectAccessoryLine = valuesByLabel.has('Subject Accessories');
  const direction = subjectPerformance(context);
  const ordered = direction || context.performance?.single?.active.expression;
  if (direction) valuesByLabel = new Map(valuesByLabel).set('Performance', [ensureTerminalPeriod(direction)]);
  const subjectValues = getStructuredValues(valuesByLabel, [
    'Duo Scene Anchor',
    'Subject Count',
    ...(!ordered ? ['Subject Accessories'] : []),
    'Reference Guidance',
    ...(includeBodyType ? ['Body Type'] : []),
    'Facial Features',
    'Woman 1 Facial Features',
    'Woman 2 Facial Features',
    'Hairstyle',
    'Woman 1 Hairstyle',
    'Woman 2 Hairstyle',
    'Hair Styling State',
    'Woman 1 Hair Styling State',
    'Woman 2 Hair Styling State',
    'Hair Color',
    'Woman 1 Hair Color',
    'Woman 2 Hair Color',
    'Skin Details',
    'Woman 1 Skin Details',
    'Woman 2 Skin Details',
    'Expression', 'Performance',
    ...(ordered ? ['Subject Accessories'] : []),
    'Duo Expression',
    'Woman 1 Expression',
    'Woman 2 Expression',
    'Character Identity',
    ...(hasSubjectAccessoryLine ? [] : ['Head Accessory']),
    'Woman 1 Head Accessory',
    'Woman 2 Head Accessory',
  ]);
  const fixedSetSceneLabels = [
    'Fixed Composition Set',
    'Fixed Set Position',
    'Fixed Set Background State',
    'Fixed Set Capture Mode',
    'Fixed Set Performance State',
  ];
  const fixedSetIntegrityLabels = ['Fixed Set Integrity'];
  const fixedSetCameraLabels = ['Angle', 'Orbit Angle'];
  const sceneValues = [
    ...(fixedCompositionSetActive
      ? getStructuredValues(valuesByLabel, fixedSetSceneLabels)
      : getStructuredLabeledValues(valuesByLabel, [...fixedSetSceneLabels, ...fixedSetIntegrityLabels])),
    ...(fixedCompositionSetActive ? getStructuredValues(valuesByLabel, fixedSetCameraLabels) : []),
    ...(fixedCompositionSetActive ? getStructuredValues(valuesByLabel, fixedSetIntegrityLabels) : []),
    ...getStructuredValues(valuesByLabel, [
      'World Scene Architecture',
      'Location',
      'Scene Accent',
    ]),
  ];
  const wardrobeValues = getStructuredValues(valuesByLabel, [
    'Outerwear',
    'Special Outfit',
    'Woman 1 Special Outfit',
    'Woman 2 Special Outfit',
    'Outfit Preset',
    'Woman 1 Outfit Preset',
    'Woman 2 Outfit Preset',
    'Dress',
    'Top',
    'Pants',
    'Skirt',
    'Legwear',
    'Shoes',
    'Waist Accessory',
    'Duo Wardrobe',
    'Waistline Coordination',
    'Wardrobe Layering Logic',
  ]);
  const poseValues = getStructuredValues(valuesByLabel, [
    'Action Pose',
    'Special Action',
    'Pose',
    'Duo Layout',
    'Duo Pose Base',
    'Composition Priority',
  ]);
  const lightingValues = getStructuredValues(valuesByLabel, [
    'Ambient Light Conditions',
    'Subject Light Style',
  ]);
  const cameraValues = getStructuredValues(valuesByLabel, [
    'Photography Style',
    'Lens',
    'Aperture / Depth of Field',
    'Shutter / Motion Blur',
    'Optical Effect',
    'Camera / Film',
  ]);
  const imageType = buildImageTypeText(context);
  const subjectLead = ordinarySingleIdentity(context) ? '' : context.subject?.count === 2 ? 'The subjects are' : 'The subject is';
  const wardrobeLead = context.subject?.count === 2 ? 'They wear' : 'She wears';
  const sceneUsesDirectSentence = fixedCompositionSetActive;

  return {
    imageType,
    sceneText: fixedCompositionSetActive ? buildGptFixedCompositionSceneText(context) : joinScenePromptValues(sceneValues),
    subjectText: joinNaturalPromptValues(subjectValues),
    wardrobeText: joinNaturalPromptValues(wardrobeValues),
    poseText: joinNaturalPromptValues(poseValues),
    lightingText: joinNaturalPromptValues(lightingValues),
    cameraText: joinNaturalPromptValues(cameraValues),
    subjectLead,
    wardrobeLead,
    sceneUsesDirectSentence,
  };
}

function capitalizePromptLead(value) {
  const text = stripMarkdown(value || '').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function stripTerminalPromptPunctuation(value) {
  return stripMarkdown(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?]+$/, '')
    .trim();
}

function splitPromptClauses(value) {
  return stripMarkdown(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?]+$/g, '')
    .split(/\s*,\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function compactPromptClauses(value, limitOrIndexes = 2) {
  const clauses = splitPromptClauses(value);
  const picked = Array.isArray(limitOrIndexes)
    ? limitOrIndexes.map((index) => clauses[index]).filter(Boolean)
    : clauses.slice(0, limitOrIndexes);
  return picked.join(', ');
}

function compactZImageAmbientLightText(value) {
  return compactZImageSourceText(compactPromptClauses(value, 2));
}

function compactZImageSubjectLightText(value) {
  return compactZImageSourceText(compactPromptClauses(value, 2));
}

function compactZImagePhotographyStyleText(styleOrText) {
  if (!styleOrText || isNoneLikeItem(styleOrText)) return '';
  if (typeof styleOrText === 'object') {
    return compactZImagePhotographyStyleText(
      STYLE_PROMPT_INTROS[styleOrText.zh] || compactPromptClauses(buildPhotographyStylePrompt(styleOrText), 1)
    );
  }
  const text = stripMarkdown(styleOrText || '').replace(/\s+/g, ' ').trim();
  const source = text.match(/Inspired by [^.]+? image language/i)?.[0] || text.split(/\.\s*/)[0] || '';
  return source
    .replace(/^Inspired by\s+/i, '')
    .replace(/,\s*([^,]+?)\s+image language$/i, '-inspired $1 image language');
}

function compactZImageLensText(value) {
  return compactZImageCameraText(compactPromptClauses(value, 3));
}

function compactZImageOpticalEffectText(value) {
  const text = stripMarkdown(value || '');
  if (/blurred foreground occlusion near the lens/i.test(text)) {
    return compactZImageCameraText(compactPromptClauses(text, [0, 1, 3, 4]));
  }
  return compactZImageCameraText(compactPromptClauses(text, 3));
}

function compactZImageFilmText(value) {
  return compactZImageSourceText(compactPromptClauses(value, 5));
}

function compactZImageCameraControlText(value) {
  return compactZImageCameraText(compactPromptClauses(value, 2));
}

function buildZImageCharacterProfileTexts(context, wardrobe = null) {
  if (!isCharacterProfileSubject(context.subject)) return { subject: '', wardrobe: '' };

  const groups = buildCharacterCardProfileGroups(context.subject, context.locks, wardrobe);
  const projection = getCompositionVisibilityProjection(context);
  const hairVariant = buildCharacterCardHairVariantText(context.subject, context.locks);
  const identityLead = cleanCharacterProfileGroupText(groups.identityAndBody)
    .match(/^a\s+20-year-old\s+adult\s+[^,]*?\bwoman\b/i)?.[0]
    || `A 20-year-old adult woman`;
  const subject = compactZImageSourceText([
    identityLead,
    groups.distinctiveFeatures,
    groups.skinSignature,
    groups.body,
    groups.hair,
    hairVariant,
  ].filter(Boolean).join(', '));
  const projectedOutfit = filterCompleteLookPromptForFraming(groups.outfit, context);
  const projectedAccessories = filterCompleteLookPromptForFraming(groups.accessories, context);
  const wardrobeText = compactZImageSourceText([projectedOutfit, projectedAccessories].filter(Boolean).join(', '));
  const dedupedSubject = dedupeRepeatedCommaFragments([
    identityLead,
    groups.distinctiveFeatures,
    groups.skinSignature,
    groups.body,
    groups.hair,
    hairVariant,
  ]).join(', ');

  return {
    subject: ensureTerminalPeriod(capitalizePromptLead(compactZImageSourceText(dedupedSubject) || subject)),
    wardrobe: shouldHideWardrobeSectionForProjection(projection) || !wardrobeText
      ? ''
      : ensureTerminalPeriod(`She wears ${wardrobeText}`),
  };
}

function cleanPublicDuoPromptText(value) {
  return stripMarkdown(value || '')
    .replace(
      /\bmodel-decided,?\s*choosing the most natural body arrangement for the selected scenario\b/gi,
      'a natural asymmetrical body arrangement suited to the scene and shared action'
    )
    .replace(
      /\bthe image model chooses the exact action and interaction\b/gi,
      'asymmetrical candid action and interaction'
    )
    .replace(/\bmodel-decided natural\b/gi, 'spontaneous natural')
    .replace(/\bmodel-decided\b/gi, 'naturally varied')
    .replace(/\b(?:let )?the image model (?:choose|chooses|decide|decides)\b[^,.]*/gi, '')
    .replace(/\bnatural\s+natural\b/gi, 'natural')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanZImageTurboInternalLanguage(value) {
  return cleanZImageSinglePromptText(value)
    .replace(
      /outfit palette:\s*(.+?)\s+color family(?:\s+with\s+dark accent balance)?/gi,
      (_, palette) => `${buildGptCompletePaletteModifier(palette)} palette`
    )
    .replace(
      /complete outfit palette direction:\s*shift the complete outfit palette toward a\s+(.+?)\s+color family(?:\s+with\s+dark accent balance)?\s*,\s*preserving garment structure,\s*accessory separation,\s*material contrast,\s*and multi-piece color variation/gi,
      (_, palette) => `${buildGptCompletePaletteModifier(palette)} palette`
    )
    .replace(/\bpermanent identity anchors:\s*/gi, '')
    .replace(/\bsignature outfit locked as\s+(?:a\s+)?/gi, '')
    .replace(/\bselected character-card outfit layer:\s*/gi, '')
    .replace(/\bbody posture base:\s*/gi, '')
    .replace(/\bmodel-decided\b/gi, 'natural')
    .replace(/\bcan remain\b/gi, 'remains')
    .replace(/\bleft to the image model\b/gi, 'naturally placed')
    .replace(/\bwithout prescribing (?:an )?exact pose\b/gi, 'with natural body placement')
    .replace(/\bwithout specifying exact limb placement\b/gi, '')
    .replace(/\b(?:can remain flexible|can be natural)\b/gi, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactAiAmbientLightText(value) {
  return compactPromptClauses(value, 1);
}

function compactAiSubjectLightText(value) {
  const text = stripMarkdown(value || '');
  if (/warm golden-amber subject (?:light )?color/i.test(text)) return 'warm honey-amber subject light';
  return compactPromptClauses(text, 1);
}

function compactAiLightingText(ambientText, subjectLightText) {
  const ambient = compactAiAmbientLightText(ambientText);
  const subjectLight = compactAiSubjectLightText(subjectLightText);
  if (ambient && subjectLight) return `${ambient} with ${subjectLight}`;
  return ambient || subjectLight;
}

function compactAiStyleText(value) {
  const text = stripMarkdown(value || '').replace(/\s+/g, ' ').trim();
  return text.match(/Inspired by [^.]+? image language/i)?.[0] || compactPromptClauses(text, 1);
}

function compactAiLensText(value) {
  const text = stripMarkdown(value || '');
  const focal = text.match(/\b(\d+mm)\b/i)?.[1] || '';
  if (focal && /telephoto|compression|long/i.test(text)) return `${focal} telephoto compression`;
  if (focal && /wide/i.test(text)) return `${focal} wide-angle perspective`;
  if (focal && /standard|neutral/i.test(text)) return `${focal} standard-lens perspective`;
  if (/macro/i.test(text)) return 'macro close-focus detail';
  if (/fisheye/i.test(text)) return 'fisheye distortion';
  if (/tilt-shift/i.test(text)) return 'tilt-shift perspective control';
  if (/anamorphic/i.test(text)) return 'anamorphic widescreen optics';
  return compactPromptClauses(text, 1);
}

function compactAiOpticalEffectText(value) {
  const text = stripMarkdown(value || '');
  if (/blurred foreground occlusion near the lens/i.test(text)) return 'soft foreground occlusion';
  if (/heavy bokeh/i.test(text)) return 'heavy bokeh rendering';
  if (/soft focus/i.test(text)) return 'soft focus diffusion';
  if (/edge blur|peripheral/i.test(text)) return 'soft edge blur';
  return compactPromptClauses(text, 1);
}

function compactAiFilmText(value) {
  const text = stripMarkdown(value || '');
  if (/glossy Japanese portrait color grade/i.test(text)) {
    return 'glossy Japanese color grade with creamy highlights, warm peach skin, and cyan-green shadows';
  }
  if (/high-acutance snapshot rendering/i.test(text)) {
    return 'high-acutance snapshot rendering, snap-focus clarity, contrasty black levels';
  }
  return compactPromptClauses(text, 2);
}

function cleanGptDuoRoleSubjectPart(value, roleNumber) {
  return stripTerminalPromptPunctuation(value)
    .replace(new RegExp(`^woman ${roleNumber}\\s+has\\s+`, 'i'), '')
    .replace(new RegExp(`^woman ${roleNumber}\\s+`, 'i'), '')
    .trim();
}

function cleanGptDuoFullWardrobePart(value) {
  return cleanGptSinglePromptText(value)
    .replace(/^She wears\s+/i, '')
    .replace(/^wearing\s+/i, '')
    .replace(/(?:^|,\s*)[^,.]*?\bcontrolled by\s+(?:the\s+)?(?:outfit|dress|contrast)[^,.]*/gi, '')
    .replace(/(?:^|,\s*)optional [^,.]*?\bcan retain a classic signature color scheme/gi, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

function joinGptDuoFullWardrobeParts(parts) {
  return parts
    .map(cleanGptDuoFullWardrobePart)
    .filter(Boolean)
    .join(', ');
}

function buildGptDuoSpecialOutfitText(item, palette, context = null) {
  return cleanGptDuoFullWardrobePart(buildVisibleSpecialOutfitPrompt(item, palette, context));
}

function buildGptDuoSharedAddonText(wardrobeSlots, wardrobeColors, context = null) {
  const outerwearText = buildOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors);
  const legwearText = buildColoredGrokPrompt(wardrobeSlots.legwear, wardrobeColors.legwearColor);
  const shoesText = buildColoredGrokPrompt(wardrobeSlots.shoes, wardrobeColors.shoesColor);
  const waistAccessoryText = buildAccessoryPrompt(wardrobeSlots.waistAccessory);
  return joinGptDuoFullWardrobeParts([
    shouldKeepWardrobeRoleForContext('outerwear', context, outerwearText) ? outerwearText : '',
    shouldKeepWardrobeRoleForContext('legwear', context, legwearText) ? legwearText : '',
    shouldKeepWardrobeRoleForContext('shoes', context, shoesText) ? shoesText : '',
    shouldKeepWardrobeRoleForContext('waistAccessory', context, waistAccessoryText) ? waistAccessoryText : '',
  ]);
}

function buildGptDuoRoleAddonText(wardrobeSlots, wardrobeColors, role, context = null) {
  const suffix = role === 'a' ? 'A' : 'B';
  const outerwearText = buildRoleOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors, role);
  const legwearText = buildColoredGrokPrompt(wardrobeSlots[`legwear${suffix}`], wardrobeColors[`legwear${suffix}Color`]);
  const shoesText = buildColoredGrokPrompt(wardrobeSlots[`shoes${suffix}`], wardrobeColors[`shoes${suffix}Color`]);
  const waistAccessoryText = buildAccessoryPrompt(wardrobeSlots[`waistAccessory${suffix}`]);
  return joinGptDuoFullWardrobeParts([
    shouldKeepWardrobeRoleForContext('outerwear', context, outerwearText) ? outerwearText : '',
    shouldKeepWardrobeRoleForContext('legwear', context, legwearText) ? legwearText : '',
    shouldKeepWardrobeRoleForContext('shoes', context, shoesText) ? shoesText : '',
    shouldKeepWardrobeRoleForContext('waistAccessory', context, waistAccessoryText) ? waistAccessoryText : '',
  ]);
}

function buildGptDuoSharedMainWardrobeText(wardrobeSlots, wardrobeColors, context = null) {
  const specialText = buildGptDuoSpecialOutfitText(wardrobeSlots.specialOutfit, wardrobeColors.completeLookPalette, context);
  if (specialText) return specialText;

  const presetText = cleanGptDuoFullWardrobePart(buildVisibleOutfitPresetPrompt(wardrobeSlots.outfitPreset, {
    legacy: wardrobeColors.outfitPresetColor,
    primary: wardrobeColors.outfitPresetPrimaryColor,
    contrast: wardrobeColors.outfitPresetContrastColor,
    lockedPalette: wardrobeColors.outfitPresetLockedPalette,
    completeLookPalette: wardrobeColors.completeLookPalette,
  }, context));
  if (presetText) return presetText;

  const dressText = cleanGptDuoFullWardrobePart(
    buildMainDressRegionalPrompt(wardrobeSlots.dress, wardrobeColors.dressColor, wardrobeColors.completeLookPalette, wardrobeColors.topBottomPalette?.bottomColor, context)
  );
  if (dressText) return dressText;

  const topText = buildTopWardrobePrompt(wardrobeSlots, wardrobeColors);
  const pantsText = buildBottomWardrobePrompt(wardrobeSlots.pants, wardrobeSlots, wardrobeColors);
  const skirtText = buildBottomWardrobePrompt(wardrobeSlots.skirt, wardrobeSlots, wardrobeColors);
  return joinGptDuoFullWardrobeParts([
    shouldKeepWardrobeRoleForContext('top', context, topText) ? topText : '',
    shouldKeepWardrobeRoleForContext('bottom', context, pantsText) ? pantsText : '',
    shouldKeepWardrobeRoleForContext('bottom', context, skirtText) ? skirtText : '',
  ]);
}

function buildGptDuoRoleMainWardrobeText(wardrobeSlots, wardrobeColors, role, context = null) {
  const suffix = role === 'a' ? 'A' : 'B';
  const specialText = buildGptDuoSpecialOutfitText(
    wardrobeSlots[`specialOutfit${suffix}`],
    wardrobeColors[`completeLookPalette${suffix}`],
    context
  );
  if (specialText) return specialText;

  const presetText = cleanGptDuoFullWardrobePart(buildVisibleOutfitPresetPrompt(wardrobeSlots[`outfitPreset${suffix}`], {
    legacy: wardrobeColors[`outfitPreset${suffix}Color`],
    primary: wardrobeColors[`outfitPreset${suffix}PrimaryColor`],
    contrast: wardrobeColors[`outfitPreset${suffix}ContrastColor`],
    lockedPalette: wardrobeColors[`outfitPreset${suffix}LockedPalette`],
    completeLookPalette: wardrobeColors[`completeLookPalette${suffix}`],
  }, context));
  if (presetText) return presetText;

  const dressText = cleanGptDuoFullWardrobePart(
    buildMainDressRegionalPrompt(wardrobeSlots[`dress${suffix}`], wardrobeColors[`dress${suffix}Color`], wardrobeColors[`completeLookPalette${suffix}`], wardrobeColors[`topBottomPalette${suffix}`]?.bottomColor, context)
  );
  if (dressText) return dressText;

  const topText = buildRoleTopWardrobePrompt(wardrobeSlots, wardrobeColors, role);
  const pantsText = buildRoleBottomWardrobePrompt(wardrobeSlots[`pants${suffix}`], wardrobeSlots, wardrobeColors, role);
  const skirtText = buildRoleBottomWardrobePrompt(wardrobeSlots[`skirt${suffix}`], wardrobeSlots, wardrobeColors, role);
  return joinGptDuoFullWardrobeParts([
    shouldKeepWardrobeRoleForContext('top', context, topText) ? topText : '',
    shouldKeepWardrobeRoleForContext('bottom', context, pantsText) ? pantsText : '',
    shouldKeepWardrobeRoleForContext('bottom', context, skirtText) ? skirtText : '',
  ]);
}

function buildGptDuoFullWardrobeRoleText(role, wardrobeSlots, wardrobeColors, context = null) {
  const roleSpecialText = buildGptDuoSpecialOutfitText(
    wardrobeSlots[`specialOutfit${role === 'a' ? 'A' : 'B'}`],
    wardrobeColors[`completeLookPalette${role === 'a' ? 'A' : 'B'}`],
    context
  );
  const sharedSpecialText = buildGptDuoSpecialOutfitText(
    wardrobeSlots.specialOutfit,
    wardrobeColors.completeLookPalette,
    context
  );
  if (roleSpecialText || sharedSpecialText) return roleSpecialText || sharedSpecialText;

  const mainText = buildGptDuoRoleMainWardrobeText(wardrobeSlots, wardrobeColors, role, context)
    || buildGptDuoSharedMainWardrobeText(wardrobeSlots, wardrobeColors, context);
  const roleAddonText = buildGptDuoRoleAddonText(wardrobeSlots, wardrobeColors, role, context);
  const sharedAddonText = buildGptDuoSharedAddonText(wardrobeSlots, wardrobeColors, context);

  if (!mainText) return joinGptDuoFullWardrobeParts([roleAddonText, sharedAddonText]);

  return [
    mainText,
    roleAddonText ? `styled with ${roleAddonText}` : '',
    sharedAddonText ? `styled with ${sharedAddonText}` : '',
  ].filter(Boolean).join(', ');
}

function buildGptDuoFullWardrobeRoleTexts(wardrobeSlots, wardrobeColors, context = null) {
  return {
    woman1: buildGptDuoFullWardrobeRoleText('a', wardrobeSlots, wardrobeColors, context),
    woman2: buildGptDuoFullWardrobeRoleText('b', wardrobeSlots, wardrobeColors, context),
  };
}

function rolePerformance(context, suffix) {
  const text = projectedDirection(context.performance?.[suffix]);
  return text ? ensureTerminalPeriod(`Woman ${suffix === 'A' ? 1 : 2}: ${text}`) : '';
}

function buildGptDuoRoleSubjectText(role, characterSlots, wardrobeSlots, wardrobeRoleTexts, wardrobeColors, context) {
  const suffix = role === 'a' ? 'A' : 'B';
  const roleNumber = role === 'a' ? '1' : '2';
  const parts = [
    characterSlots[`facialFeatures${suffix}`] && !isNoneLikeItem(characterSlots[`facialFeatures${suffix}`])
      ? characterSlots[`facialFeatures${suffix}`].en
      : '',
    buildRoleHasPrompt(characterSlots[`skinDetails${suffix}`], `woman ${roleNumber}`),
    characterSlots[`hairstyle${suffix}`] && !isNoneLikeItem(characterSlots[`hairstyle${suffix}`])
      ? characterSlots[`hairstyle${suffix}`].en
      : '',
    characterSlots[`hairStylingState${suffix}`] && !isNoneLikeItem(characterSlots[`hairStylingState${suffix}`])
      ? characterSlots[`hairStylingState${suffix}`].en
      : '',
    buildHairColorPrompt(characterSlots[`hairColor${suffix}`]),
  ];
  const direction = rolePerformance(context, suffix);
  const accessories = [
    buildHeadAccessoryPrompt(wardrobeSlots[`headAccessory${suffix}`], wardrobeColors?.[`headAccessory${suffix}Color`]),
    buildRoleSubjectAccessoryPrompt(wardrobeSlots, role),
  ];
  const clean = values => values.map((part) => cleanGptDuoRoleSubjectPart(part, roleNumber)).filter(Boolean);
  const identity = clean(direction ? parts : [...parts, ...accessories]);
  const hasJewelry = ['earrings','neckAccessory'].some(key=>wardrobeSlots[key+suffix]?.meta?.jewelry);
  const identityText = hasJewelry ? identity.join(', ').replace(/^with /i,'') : identity.join(', ');
  const wardrobeText = role === 'a' ? wardrobeRoleTexts.woman1 : wardrobeRoleTexts.woman2;
  const sentences = [
    identityText ? `Has ${ensureTerminalPeriod(identityText)}` : '',
    direction,
    direction && clean(accessories).length ? ensureTerminalPeriod('Wears ' + clean(accessories).join(', ')) : '',
    wardrobeText ? `Wears ${ensureTerminalPeriod(wardrobeText)}` : '',
  ].filter(Boolean);

  if (direction && !identityText) return sentences.join(' ');
  return sentences.length > 0 ? `Woman ${roleNumber}:\n${sentences.join(' ')}` : '';
}

function buildGptDuoSharedExpressionText(characterSlots) {
  return characterSlots.duoExpression && !isNoneLikeItem(characterSlots.duoExpression)
    ? characterSlots.duoExpression.en
    : '';
}

function buildGptDuoSubjectText(context, characterSlots, wardrobeSlots, wardrobeColors) {
  const baseSubject = capitalizePromptLead(context.subject?.en || 'two women');
  const wardrobeRoleTexts = buildGptDuoFullWardrobeRoleTexts(wardrobeSlots, wardrobeColors, context);
  const roleTexts = [
    buildGptDuoRoleSubjectText('a', characterSlots, wardrobeSlots, wardrobeRoleTexts, wardrobeColors, context),
    buildGptDuoRoleSubjectText('b', characterSlots, wardrobeSlots, wardrobeRoleTexts, wardrobeColors, context),
  ].filter(Boolean);

  return [
    ensureTerminalPeriod(baseSubject),
    ...roleTexts,
  ].filter(Boolean).join('\n\n');
}

function buildGptDuoFlexibleFramingText(context) {
  if (isPortraitCrop(context.framing)) return 'a close two-person portrait crop';
  const visibility = context.framing?.meta?.visibility || '';
  if (visibility === 'wide') return 'a loose wide environmental two-person composition';
  if (visibility === 'full') return 'a loose full-body or wider two-person composition';
  if (visibility === 'medium') return 'a natural medium two-person composition';
  if (visibility === 'portrait') return 'a natural portrait-oriented two-person composition';
  if (visibility === 'close') return 'a close two-person portrait crop';
  return 'the selected two-person framing';
}

function buildGptDuoPoseAndCompositionText(valuesByLabel, context) {
  const scenario = stripTerminalPromptPunctuation(cleanPublicDuoPromptText(firstStructuredValue(valuesByLabel, ['Duo Layout'])));
  const postureBase = stripTerminalPromptPunctuation(cleanPublicDuoPromptText(firstStructuredValue(valuesByLabel, ['Duo Pose Base'])));
  const angle = stripTerminalPromptPunctuation(firstStructuredValue(valuesByLabel, ['Angle']));
  const orbit = stripTerminalPromptPunctuation(firstStructuredValue(valuesByLabel, ['Orbit Angle']));
  const viewpoint = [angle, orbit].filter(Boolean).join(', ');
  if (context.duoDirection) return context.duoDirection;
  const framingText = buildGptDuoFlexibleFramingText(context);

  return [
    scenario ? ensureTerminalPeriod(capitalizePromptLead(scenario)) : '',
    postureBase ? `Their body posture is ${ensureTerminalPeriod(postureBase)}` : '',
    !isNoneLikeItem(context.framing)
      ? `Use ${framingText}${viewpoint ? ` with ${viewpoint}` : ''} as a loose photographic guide, allowing natural crop, overlap, body blocking, and partial occlusion when it makes the moment feel candid and real.`
      : viewpoint ? ensureTerminalPeriod(viewpoint) : '',
  ].filter(Boolean).join(' ');
}

function protectNewLayeredHemSources(text) {
  const topHemSource = getTopStylingOption('hem-overlap')?.en;
  const coatHemSource = database.Wardrobe['外套穿法 (Outerwear Styling)'].find(item => item.outerwearStyling?.kind === 'hem-overlap')?.en;
  const sources = [];
  // Same words can describe distinct garment layers. Only the new pairing
  // protects whole instructions; all legacy deduplication remains unchanged.
  if (topHemSource && coatHemSource && text.includes(topHemSource)
    && (text.includes(`${coatHemSource},`) || text.includes(`${coatHemSource}.`) || text.endsWith(coatHemSource))) {
    for (const source of [topHemSource, coatHemSource]) text = text.replaceAll(source, () => {
      sources.push(source);
      return `VPSTUDIO_LAYER_SOURCE_${sources.length - 1}`;
    });
  }
  return { text, restore: value => value.replace(/VPSTUDIO_LAYER_SOURCE_(\d+)/g, (_, index) => sources[Number(index)]) };
}

function cleanGptSinglePromptText(value) {
  const normalized = stripMarkdown(value || '')
    .replace(/\s+/g, ' ')
    .replace(/\.\s*,/g, '.')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/\s+,/g, ',')
    .replace(/,\s*\./g, '.')
    .trim();
  const protectedSources = protectNewLayeredHemSources(normalized);
  return protectedSources.restore(dedupeExactPromptText(protectedSources.text));
}

function buildGptSingleFullFidelityText(value) {
  return cleanGptSinglePromptText(value);
}

function buildGptSingleFullFidelityWardrobeText(value) {
  return cleanGptSinglePromptText(value);
}

function splitGptSpecialOutfitFragments(value) {
  const compressed = cleanGptSinglePromptText(value)
    .replace(/^She wears\s+(?:complete special outfit:\s*)?/i, '')
    .replace(/^complete special outfit:\s*/i, '')
    .split(/\s*(?:\.\s+|,\s*)/)
    .map((part) => part.replace(/[.!?]+$/g, '').trim())
    .filter(Boolean);
  return compressed;
}

function isGptSpecialOutfitHairOrBodyFragment(fragment) {
  if (/\btattoos?\b/i.test(fragment)) return true;

  const hairAccessoryOnly = /\bhair\s+(?:clips?|claw clips?|pins?|barrettes?|accessories?)\b/i.test(fragment)
    && !/\b(?:bangs?|braids?|side braid|twin-bun|pigtails?|ponytail|bob|shag|chignon|bun|updo|waves?|wavy|straight|pixie)\b/i.test(fragment);
  if (hairAccessoryOnly) return false;

  return /\b(?:hair|bangs?|braids?|side braid|twin-bun|pigtails?|ponytail|bob|shag|chignon|bun|updo|waves?|wavy|pixie)\b/i.test(fragment);
}

function isGptSpecialOutfitHeadwearEyewearBagFragment(fragment) {
  return /\b(?:sunglasses|glasses|eyeglasses|bag|handbag|shoulder bag|tote|backpack|purse|clutch|cap|hat|beret|beanie|headscarf|bandana|headband|hair clips?|claw clip|barrettes?)\b/i.test(fragment);
}

function joinGptSpecialOutfitGroupFragments(fragments, { lead = '' } = {}) {
  const text = fragments
    .map((fragment) => fragment.trim())
    .filter(Boolean)
    .join(', ');
  return text ? ensureTerminalPeriod(`${lead}${text}`) : '';
}

function buildGptSingleSpecialOutfitGroups(specialOutfitText, additionalFullTexts = [], context = null) {
  const fragments = [
    ...splitGptSpecialOutfitFragments(specialOutfitText),
    ...additionalFullTexts.flatMap((value) => splitGptSpecialOutfitFragments(value)),
  ];
  if (fragments.length === 0) return '';

  const hairAndBodyFragments = [];
  const fullOutfitFragments = [];
  const headwearEyewearBagFragments = [];

  for (const fragment of fragments) {
    if (isGptSpecialOutfitHairOrBodyFragment(fragment)) {
      const projectedFragment = projectSpecialOutfitPersonFragment(
        fragment,
        getCompositionVisibilityProjection(context)
      );
      if (projectedFragment) hairAndBodyFragments.push(projectedFragment);
    } else if (isGptSpecialOutfitHeadwearEyewearBagFragment(fragment)) {
      headwearEyewearBagFragments.push(fragment);
    } else {
      fullOutfitFragments.push(fragment);
    }
  }

  const wardrobeSections = [
    fullOutfitFragments.length > 0
      ? `Full outfit:\n${joinGptSpecialOutfitGroupFragments(fullOutfitFragments, { lead: 'She wears ' })}`
      : '',
    headwearEyewearBagFragments.length > 0
      ? `Headwear, eyewear, and bag:\n${joinGptSpecialOutfitGroupFragments(headwearEyewearBagFragments)}`
      : '',
  ].filter(Boolean);

  return {
    hairAndBodyText: hairAndBodyFragments.length > 0
      ? joinGptSpecialOutfitGroupFragments(hairAndBodyFragments)
      : '',
    wardrobeText: wardrobeSections.join('\n\n'),
    // Unlabelled sources for narrative renderers; keep the GPT block unchanged.
    fullOutfitText: joinGptSpecialOutfitGroupFragments(fullOutfitFragments),
    headwearEyewearBagText: joinGptSpecialOutfitGroupFragments(headwearEyewearBagFragments),
  };
}

function cleanCharacterProfileGroupText(value) {
  return stripMarkdown(value || '')
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/\s+,/g, ',')
    .replace(/,\s*\./g, '.')
    .trim()
    .replace(/[.!?]+$/g, '');
}

function splitCharacterProfileFragments(value) {
  return cleanCharacterProfileGroupText(value)
    .split(/\s*,\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function isCharacterProfileAccessoryFragment(fragment) {
  return /\b(?:eyeglasses|glasses|sunglasses|earrings?|necklaces?|choker|bangles?|bracelets?|rings?|pendant|shoulder bag|bag|handbag|keychain|earphones?|headphones?)\b/i.test(fragment);
}

function isCharacterProfileHairFragment(fragment) {
  return /\b(?:hair|haircut|bob|lob|bangs?|waves?|wavy|curly|curls?|S-curls|streaks?|roots|flyaway|side strands|face-framing|nape|crown)\b/i.test(fragment);
}

function isCharacterProfileBodyFragment(fragment) {
  return /\b(?:body proportions?|silhouette|waist|legs?|limbs?|hips?|bust|collarbones?|neck|arms?|petite|slim|tall|hourglass|fashion-model|casual body)\b/i.test(fragment);
}

function extractCharacterProfilePhotoDirection(value) {
  const text = cleanCharacterProfileGroupText(value);
  const match = text.match(/,\s*([^,]*photographic realism)$/i);
  return {
    text: match ? text.slice(0, match.index).trim() : text,
    photographicDirection: match?.[1]?.trim() || '',
  };
}

function buildFallbackCharacterProfileGroups(subject) {
  const raw = cleanCharacterProfileGroupText(subject?.en || '');
  const signatureMatch = raw.match(/\bsignature outfit locked as\s+/i);
  const identityHairText = signatureMatch ? raw.slice(0, signatureMatch.index).replace(/,\s*$/g, '') : raw;
  const signatureText = signatureMatch ? raw.slice(signatureMatch.index + signatureMatch[0].length) : '';
  const { text: outfitText, photographicDirection } = extractCharacterProfilePhotoDirection(signatureText);

  const identityHairFragments = splitCharacterProfileFragments(identityHairText);
  const hairStart = identityHairFragments.findIndex((fragment) => isCharacterProfileHairFragment(fragment));
  const identityFragments = (hairStart === -1 ? identityHairFragments : identityHairFragments.slice(0, hairStart))
    .filter((fragment) => !isCharacterProfileAccessoryFragment(fragment));
  const hairFragments = [];
  if (hairStart !== -1) {
    for (const fragment of identityHairFragments.slice(hairStart)) {
      if (isCharacterProfileBodyFragment(fragment)) {
        identityFragments.push(fragment);
      } else {
        hairFragments.push(fragment);
      }
    }
  }

  const outfitFragments = [];
  const accessoryFragments = [];
  for (const fragment of splitCharacterProfileFragments(outfitText)) {
    if (isCharacterProfileAccessoryFragment(fragment)) {
      accessoryFragments.push(fragment);
    } else {
      outfitFragments.push(fragment);
    }
  }

  return {
    identityAndBody: identityFragments.join(', '),
    facialGeometry: '',
    eyeSignature: '',
    noseSignature: '',
    mouthSignature: '',
    skinSignature: '',
    makeup: '',
    body: '',
    distinctiveFeatures: '',
    hair: hairFragments.join(', '),
    outfit: outfitFragments.join(', '),
    accessories: accessoryFragments.join(', '),
    photographicDirection,
  };
}

function buildCharacterCardProfileGroups(subject, locks = {}, wardrobe = null) {
  const originalGroups = subject.profile || buildFallbackCharacterProfileGroups(subject);
  const sourceGroups = {
    ...originalGroups,
    photographicDirection: locks.captureMode === 'observation'
      ? ''
      : projectCharacterPhotographicDirection(subject.id, originalGroups.photographicDirection),
  };
  const wardrobeSlots = Array.isArray(wardrobe) ? extractWardrobeSlots(wardrobe) : null;
  const hideInner = isFullyClosedOpening(wardrobeSlots?.outerwearOpening)
    && wardrobeSlots?.outerwear && !closedInnerLayerIsVisible(wardrobeSlots.outerwear);
  const baseGroups = hideInner ? { ...sourceGroups, outfit: projectClosedInnerLook(sourceGroups.outfit || '') } : sourceGroups;
  if (!shouldImportCharacterCardWardrobeLayers(locks)) return baseGroups;

  const importedLayers = getCharacterCardImportedLayers(subject, locks);
  const accessoryLayerKeys = new Set(['headAccessory', 'eyewear', 'earrings', 'neckAccessory', 'wristAccessory', 'ring', 'waistAccessory']);
  const outfitText = importedLayers
    .filter((layer) => !accessoryLayerKeys.has(layer.meta?.characterCardLayer))
    .map((layer) => layer.en)
    .filter(Boolean)
    .join(', ');
  const accessoryText = importedLayers
    .filter((layer) => accessoryLayerKeys.has(layer.meta?.characterCardLayer))
    .map((layer) => layer.en)
    .filter(Boolean)
    .join(', ');
  const page1AccessoryText = wardrobeSlots
    ? buildSubjectAccessoryPrompt({
        eyewear: isCharacterCardLayerSlot(wardrobeSlots.eyewear) ? null : wardrobeSlots.eyewear,
        eyewearColor: wardrobeSlots.eyewearColor,
        eyewearPlacement: wardrobeSlots.eyewearPlacement,
        earrings: isCharacterCardLayerSlot(wardrobeSlots.earrings) ? null : wardrobeSlots.earrings,
        headphones: wardrobeSlots.headphones,
        faceCovering: wardrobeSlots.faceCovering,
        nosePiercing: wardrobeSlots.nosePiercing,
        lipPiercing: wardrobeSlots.lipPiercing,
        neckAccessory: isCharacterCardLayerSlot(wardrobeSlots.neckAccessory) ? null : wardrobeSlots.neckAccessory,
      })
    : '';

  return {
    ...baseGroups,
    outfit: hideInner ? projectClosedInnerLook(outfitText) : outfitText,
    accessories: [accessoryText, page1AccessoryText].filter(Boolean).join(', '),
  };
}

function buildGptCharacterProfileSubjectBlock(
  subject,
  locks = {},
  wardrobe = null,
  context = null,
  { includeOutfit = true, performance = '' } = {},
) {
  if (!isCharacterProfileSubject(subject)) return '';
  const groups = buildCharacterCardProfileGroups(subject, locks, wardrobe);
  const groupLine = (label, value) => {
    const cleaned = ensureTerminalPeriod(cleanCharacterProfileGroupText(value));
    return cleaned ? `${label}:\n${cleaned}` : '';
  };

  const structuredIdentityLines = [
    groupLine('Facial geometry', groups.facialGeometry),
    groupLine('Eye signature', groups.eyeSignature),
    groupLine('Nose signature', groups.noseSignature),
    groupLine('Mouth signature', groups.mouthSignature),
    groupLine('Skin signature', groups.skinSignature),
    groupLine('Makeup', groups.makeup),
    groupLine('Body', groups.body),
    groupLine('Permanent identity anchors', groups.distinctiveFeatures),
  ].filter(Boolean);

  return [
    groupLine('Character Profile Card', subject.zh || subject.specialToneZh || 'Character Profile'),
    ...(structuredIdentityLines.length > 0
      ? [
          ensureTerminalPeriod(cleanCharacterProfileGroupText(groups.identityAndBody)
            .match(/^a\s+20-year-old\s+adult\s+[^,]*?\bwoman\b/i)?.[0] || ''),
          ...structuredIdentityLines,
        ]
      : [groupLine('Identity and body', groups.identityAndBody)]),
    groupLine('Hair', [groups.hair, buildCharacterCardHairVariantText(subject, locks)].filter(Boolean).join(', ')),
    groupLine('Performance', performance),
    includeOutfit ? groupLine('Outfit', filterCompleteLookPromptForFraming(groups.outfit, context)) : '',
    groupLine('Accessories', filterCompleteLookPromptForFraming(groups.accessories, context)),
    context?.observationCapture ? '' : groupLine('Photographic direction', groups.photographicDirection || 'photorealistic editorial portrait, coherent facial identity, natural photographic detail'),
  ].filter(Boolean).join('\n\n');
}

function buildGptFullBodyCharacterProfileSubjectBlock(subject, locks = {}, wardrobe = null, performance = '') {
  if (!isCharacterProfileSubject(subject)) return '';
  const groups = buildCharacterCardProfileGroups(subject, locks, wardrobe);
  const groupLine = (label, value) => {
    const cleaned = ensureTerminalPeriod(cleanCharacterProfileGroupText(value));
    return cleaned ? `${label}:\n${cleaned}` : '';
  };

  const structuredIdentityLines = [
    groupLine('Facial geometry', groups.facialGeometry),
    groupLine('Eye signature', groups.eyeSignature),
    groupLine('Nose signature', groups.noseSignature),
    groupLine('Mouth signature', groups.mouthSignature),
    groupLine('Skin signature', groups.skinSignature),
    groupLine('Makeup', groups.makeup),
    groupLine('Body', groups.body),
    groupLine('Permanent identity anchors', groups.distinctiveFeatures),
  ].filter(Boolean);

  return [
    groupLine('Character Profile Card', subject.zh || subject.specialToneZh || 'Character Profile'),
    ...(structuredIdentityLines.length > 0
      ? [
          ensureTerminalPeriod(cleanCharacterProfileGroupText(groups.identityAndBody)
            .match(/^a\s+20-year-old\s+adult\s+[^,]*?\bwoman\b/i)?.[0] || ''),
          ...structuredIdentityLines,
        ]
      : [groupLine('Identity and body', groups.identityAndBody)]),
    groupLine('Hair', [groups.hair, buildCharacterCardHairVariantText(subject, locks)].filter(Boolean).join(', ')),
    groupLine('Performance', performance),
    groupLine('Accessories', groups.accessories),
  ].filter(Boolean).join('\n\n');
}

const GPT_SINGLE_HAIR_COLOR_MERGE_RULES = [
  { phrase: 'natural black hair', modifier: 'natural black' },
  { phrase: 'soft black-tea brown hair', modifier: 'soft black-tea brown' },
  { phrase: 'deep coffee-brown hair', modifier: 'deep coffee-brown' },
  { phrase: 'chestnut-brown hair', modifier: 'chestnut-brown' },
  { phrase: 'milk-tea brown hair', modifier: 'milk-tea brown' },
  { phrase: 'ashy beige-brown hair', modifier: 'ashy beige-brown' },
  { phrase: 'honey caramel-brown hair', modifier: 'honey caramel-brown' },
  { phrase: 'rose cocoa-brown hair', modifier: 'rose cocoa-brown' },
  { phrase: 'light blonde hair, golden-beige tone, realistic dyed texture, natural eyebrows', modifier: 'light blonde', suffix: ', golden-beige tone, realistic dyed texture, natural eyebrows' },
  { phrase: 'silver-gray white hair, cool pale tone, realistic dyed texture, natural eyebrows', modifier: 'silver-gray white', suffix: ', cool pale tone, realistic dyed texture, natural eyebrows' },
  { phrase: 'hot-pink fashion hair', modifier: 'hot-pink fashion' },
  { phrase: 'cobalt-blue fashion hair', modifier: 'cobalt-blue fashion' },
  { phrase: 'deep forest-green hair', modifier: 'deep forest-green' },
];

const SINGLE_BODY_TYPE_ANCHOR_RULES = [
  {
    pattern: /I-cup bust,\s*slender arms,\s*narrow waist,\s*wider hips,\s*fuller upper thighs,\s*slim calves,\s*defined hourglass silhouette/i,
    aiText: 'I-cup bust, slender arms, narrow waist, wider hips, fuller upper thighs, slim calves, defined hourglass silhouette',
  },
  {
    pattern: /I-cup bust,\s*slender arms,\s*wider hips,\s*fuller upper thighs,\s*slim calves,\s*defined hourglass silhouette/i,
    aiText: 'Pronounced hourglass silhouette, very full bust, slender arms, wider hips, fuller upper thighs, slim calves.',
  },
  {
    pattern: /full bust,\s*slender arms,\s*narrow waist,\s*wider hips,\s*fuller upper thighs,\s*defined hourglass silhouette/i,
    aiText: 'Pronounced hourglass silhouette, very full bust, slender arms, narrow waist, wider hips, fuller upper thighs.',
  },
  {
    pattern: /full bust,\s*slender arms,\s*wider hips,\s*fuller upper thighs,\s*defined hourglass silhouette/i,
    aiText: 'Pronounced hourglass silhouette, very full bust, slender arms, wider hips, fuller upper thighs.',
  },
  {
    pattern: /sexy tall slim-curvy silhouette,\s*about 168-173 cm visual height and 53-58 kg lean visual weight,\s*94-58-92 body proportion anchor,\s*long legs with about 3\.8:6\.2 torso-to-leg balance,\s*full F-to-G-cup-scale bust,\s*narrow defined waist,\s*rounded hips,\s*dramatic but lean bust-waist-hip curve/i,
    aiText: 'Curvy hourglass silhouette, fuller bust, defined waist, rounded hips.',
  },
  {
    pattern: /tall slim fashion body,\s*about 170-175 cm visual height,\s*80-58-88 body proportion anchor,\s*long legs with about 3\.5:6\.5 torso-to-leg balance,\s*shorter upper torso,\s*high waistline,\s*narrow ribcage,\s*gently wider hips,\s*clean editorial silhouette/i,
    aiText: 'Tall fashion-model silhouette, long legs, high waistline.',
  },
  {
    pattern: /soft natural hourglass body,\s*about 165-170 cm visual height,\s*90-62-94 body proportion anchor,\s*balanced torso-to-leg ratio around 4:6,\s*longer upper torso,\s*lower waistline,\s*fuller bust,\s*wider hips,\s*elongated abdomen with subtle contour lines/i,
    aiText: 'Soft hourglass silhouette, fuller bust, wider hips.',
  },
  {
    pattern: /natural basic body,\s*about 160-165 cm visual height,\s*83-62-88 body proportion anchor,\s*balanced torso-to-leg ratio around 4:6,\s*low-contrast waist curve,\s*modest bust and hips,\s*smooth natural silhouette/i,
    aiText: 'Natural balanced silhouette, gentle waist curve, natural bust and hips.',
  },
  {
    pattern: /fit toned athletic female body,\s*healthy firm silhouette,\s*subtle muscle definition,\s*energetic balanced proportions/i,
    aiText: 'Fit athletic silhouette, firm build, subtle muscle definition.',
  },
  {
    pattern: /petite polished female body,\s*compact refined proportions,\s*delicate idol-like silhouette,\s*graceful small-frame presence/i,
    aiText: 'Petite refined silhouette, compact frame, delicate proportions.',
  },
];

function escapeRegExpPattern(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function mergeGptSingleHairColorIntoHairstyle(text) {
  let output = text;
  for (const rule of GPT_SINGLE_HAIR_COLOR_MERGE_RULES) {
    const phrase = escapeRegExpPattern(rule.phrase);
    const hairStylePattern = '[^.!?]*(?:hair|waves|bob|ponytail|pigtails|bun|chignon|hairstyle)[^.!?]*';
    output = output.replace(new RegExp(`\\b(${hairStylePattern})\\.\\s+${phrase}`, 'gi'), (_, hairstyle) => {
      const cleanedHairstyle = hairstyle.trim();
      if (!cleanedHairstyle) return rule.phrase;
      return `${rule.modifier} ${cleanedHairstyle}${rule.suffix || ''}`;
    });
  }
  return output;
}

function buildGptCompletePaletteModifier(value) {
  return String(value || '')
    .replace(/\s+color family(?:\s+with\s+dark accent balance)?/i, '')
    .replace(/\bblack, white, and cool gray\b/i, 'black white cool-gray')
    .replace(/\bblack-and-red street\b/i, 'black-and-red street')
    .replace(/\bdeep indigo denim\b/i, 'deep indigo denim')
    .replace(/\bcream, ivory, and soft neutral\b/i, 'cream ivory soft-neutral')
    .replace(/\bsoft pink sweet-cool\b/i, 'soft pink sweet-cool')
    .replace(/\bbrown, camel, and vintage tan\b/i, 'brown camel vintage-tan')
    .replace(/\bsilver, graphite, and metallic gray\b/i, 'silver graphite metallic')
    .replace(/\bolive green, sage, and utility gray\b/i, 'olive sage utility-gray')
    .replace(/\byellow, orange, and bright warm\b/i, 'yellow orange bright-warm')
    .replace(/\s*,\s*/g, ' ')
    .replace(/\s+and\s+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanGptPaletteWardrobeBase(value) {
  return cleanGptSinglePromptText(value)
    .replace(/,\s*(?:dominant|main|secondary|contrast|tonal)\s+[^,.]*?\s+controlled by\s+[^,.]+/gi, '')
    .replace(/,\s*color controlled by\s+[^,.]+/gi, '')
    .replace(/,\s*[^,.]*?\bcontrolled by\s+(?:the\s+)?(?:outfit|dress|contrast)[^,.]*/gi, '')
    .replace(/,\s*[^,.]*?\bkept in fixed [^,.]*/gi, '')
    .replace(/,\s*optional [^,.]*?\bcan retain a classic signature color scheme/gi, '')
    .replace(/,\s*selected\s+(?:main\s+)?(?:fabric|uniform|satin|dress|latex|swim fabric|tonal palette|main fabric|main latex|main satin|main swim fabric)\s+color/gi, '')
    .replace(/,\s*selected\s+(?:apron and ruffle contrast|contrast details|contrast trim|ruffle contrast|contrast panels|tonal palette)/gi, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .trim();
}

function naturalizeGptSingleWardrobePaletteText(text) {
  return cleanGptPaletteWardrobeBase(text)
    .replace(
      /(She wears\s+)?([^.]+?),\s*complete outfit palette direction:\s*shift the complete outfit palette toward a\s+(.+?),\s*preserving garment structure,\s*accessory separation,\s*material contrast,\s*and multi-piece color variation\.?/gi,
      (_, lead = '', outfit, palette) => {
        const modifier = buildGptCompletePaletteModifier(palette);
        const darkAccent = /with\s+dark accent balance/i.test(palette) ? ', dark accent balance' : '';
        const base = cleanGptPaletteWardrobeBase(outfit);
        return base ? `${lead}${[modifier, base].filter(Boolean).join(' ')}${darkAccent}.` : '';
      }
    )
    .replace(
      /,\s*coordinated top-to-bottom palette:\s*upper\/main dress area in\s+([^,]+),\s*lower hem or skirt area in\s+([^,.]+)\.?/gi,
      (_, _primary, secondary) => `, ${secondary.trim()} lower hem or skirt accent.`
    )
    .replace(
      /,\s*coordinated top-to-bottom palette:\s*upper\/main garment area in\s+([^,]+),\s*lower or secondary garment area in\s+([^,.]+)\.?/gi,
      (_, primary, secondary) => `, ${primary.trim()} upper/main garment color, ${secondary.trim()} lower or secondary garment color.`
    );
}

// Kept temporarily as a migration reference for existing prompt-data maintenance.
// The Grok/Z-Image renderer must not call this semantic rewrite path.
function DEPRECATED_GPT_SINGLE_SUBJECT_COMPACTOR(value, context) {
  if (context.subject?.count !== 1 || isSpecialSubject(context.subject) || context.characterProfilePrompt) {
    return value;
  }

  const compressed = cleanGptSinglePromptText(value)
    .replace(/\b(black|white|tortoiseshell|silver metal|gold metal|clear transparent) frame,\s+(bold thick-frame glasses|thin-frame glasses|retro round-frame glasses|narrow oval glasses|sunglasses with tinted lenses)\b/gi, '$1 $2')
    .replace(/,\s*worn normally on the face,\s*lenses aligned over the eyes/gi, '')
    .replace(
      /sexy tall slim-curvy silhouette,\s*about 168-173 cm visual height and 53-58 kg lean visual weight,\s*94-58-92 body proportion anchor,\s*full F-to-G-cup-scale bust,\s*narrow defined waist,\s*rounded hips,\s*dramatic but lean bust-waist-hip curve/gi,
      'sexy tall slim-curvy silhouette, long legs, narrow defined waist, rounded hips, lean hourglass curve'
    )
    .replace(
      /tall slim fashion body,\s*about 170-175 cm visual height,\s*80-58-88 body proportion anchor,\s*long legs with about 3\.5:6\.5 torso-to-leg balance,\s*shorter upper torso,\s*high waistline,\s*narrow ribcage,\s*gently wider hips,\s*clean editorial silhouette/gi,
      'tall slim fashion body, long legs, high waistline, clean editorial silhouette'
    )
    .replace(
      /soft natural hourglass body,\s*about 165-170 cm visual height,\s*90-62-94 body proportion anchor,\s*balanced torso-to-leg ratio around 4:6,\s*longer upper torso,\s*lower waistline,\s*fuller bust,\s*wider hips,\s*elongated abdomen with subtle contour lines/gi,
      'soft natural hourglass body, fuller bust, wider hips, longer torso, subtle abdomen contour'
    )
    .replace(
      /natural basic body,\s*about 160-165 cm visual height,\s*83-62-88 body proportion anchor,\s*balanced torso-to-leg ratio around 4:6,\s*low-contrast waist curve,\s*modest bust and hips,\s*smooth natural silhouette/gi,
      'natural basic body, balanced proportions, soft natural silhouette'
    )
    .replace(
      /fit toned athletic female body,\s*healthy firm silhouette,\s*subtle muscle definition,\s*energetic balanced proportions/gi,
      'fit toned athletic body, firm silhouette, subtle muscle definition'
    )
    .replace(
      /petite polished female body,\s*compact refined proportions,\s*delicate idol-like silhouette,\s*graceful small-frame presence/gi,
      'petite polished body, compact refined proportions, small-frame presence'
    )
    .replace(
      /young beautiful Korean idol face,\s*refined small face,\s*clear bright eyes,\s*polished youthful beauty,\s*photogenic K-pop portrait balance/gi,
      'Korean idol face, refined small face, clear bright eyes, polished K-pop portrait balance'
    )
    .replace(
      /young beautiful Japanese transparent face,\s*soft natural features,\s*clean gentle eyes,\s*airy fresh beauty,\s*subtle innocent portrait presence/gi,
      'Japanese transparent face, soft natural features, clean gentle eyes, airy fresh presence'
    )
    .replace(
      /young sweet pretty face,\s*soft rounded charm,\s*bright friendly eyes,\s*gentle cute beauty,\s*approachable youthful portrait look/gi,
      'sweet pretty face, soft rounded charm, bright friendly eyes, approachable portrait look'
    )
    .replace(
      /young seductive alluring beauty face,\s*magnetic feminine facial balance,\s*defined eyes and lips,\s*sensual captivating portrait presence/gi,
      'seductive mature face, magnetic facial balance, defined eyes and lips'
    )
    .replace(
      /young cool editorial beauty face,\s*refined sharp facial balance,\s*calm distant gaze-ready features,\s*high-fashion understated presence/gi,
      'cool editorial face, sharp facial balance, calm high-fashion presence'
    )
    .replace(
      /young mixed editorial face,\s*dimensional facial structure,\s*defined nose bridge and deep-set eyes,\s*international high-fashion beauty/gi,
      'mixed editorial face, dimensional facial structure, defined nose bridge and deep-set eyes'
    )
    .replace(/\bsexy tall slim-curvy silhouette,\s*long legs,\s*narrow defined waist,\s*rounded hips,\s*lean hourglass curve\b/gi, 'tall slim-curvy hourglass body, long legs, narrow waist, rounded hips')
    .replace(/\btall slim fashion body,\s*long legs,\s*high waistline,\s*clean editorial silhouette\b/gi, 'tall slim fashion body, long legs, high waistline')
    .replace(/\bsoft natural hourglass body,\s*fuller bust,\s*wider hips,\s*longer torso,\s*subtle abdomen contour\b/gi, 'soft hourglass body, fuller bust, wider hips')
    .replace(/\bnatural basic body,\s*balanced proportions,\s*soft natural silhouette\b/gi, 'natural balanced body proportions')
    .replace(/\bfit toned athletic body,\s*firm silhouette,\s*subtle muscle definition\b/gi, 'toned athletic body, subtle muscle definition')
    .replace(/\bpetite polished body,\s*compact refined proportions,\s*small-frame presence\b/gi, 'petite polished body, compact proportions')
    .replace(/\bKorean idol face,\s*refined small face,\s*clear bright eyes,\s*polished K-pop portrait balance\b/gi, 'Korean idol face, small refined face, clear bright eyes')
    .replace(/\bJapanese transparent face,\s*soft natural features,\s*clean gentle eyes,\s*airy fresh presence\b/gi, 'Japanese transparent face, soft features, gentle eyes')
    .replace(/\bsweet pretty face,\s*soft rounded charm,\s*bright friendly eyes,\s*approachable portrait look\b/gi, 'sweet rounded face, bright friendly eyes')
    .replace(/\bseductive mature face,\s*magnetic facial balance,\s*defined eyes and lips\b/gi, 'seductive mature face, defined eyes and lips')
    .replace(/\bcool editorial face,\s*sharp facial balance,\s*calm high-fashion presence\b/gi, 'cool editorial face, sharp features, calm high-fashion presence')
    .replace(/\bmixed editorial face,\s*dimensional facial structure,\s*defined nose bridge and deep-set eyes\b/gi, 'mixed editorial face, defined nose bridge, deep-set eyes')
    .replace(/\blooking directly at the camera,\s*direct eye contact,\s*soft natural smile,\s*gentle confidence,\s*bright approachable expression\b/gi, 'direct eye contact, soft natural smile, gentle confident expression')
    .replace(/\blooking directly at the camera,\s*direct eye contact,\s*calm neutral expression,\s*relaxed half-lidded ease,\s*quiet composed presence\b/gi, 'direct eye contact, calm neutral expression, relaxed half-lidded eyes')
    .replace(/\blooking directly at the camera,\s*direct eye contact,\s*innocent clear eyes,\s*delicate soft expression,\s*pure transparent mood\b/gi, 'direct eye contact, innocent clear eyes, delicate soft expression')
    .replace(/\blooking toward the camera,\s*lips gently pressed with a barely contained smile,\s*playful relaxed expression\b/gi, 'lips gently pressed in a barely contained smile, playful expression')
    .replace(/\blooking away from the camera,\s*distant sideward gaze,\s*thoughtful quiet expression,\s*reflective mood\b/gi, 'distant sideward gaze, thoughtful quiet expression')
    .replace(/\beyes cast downward away from camera,\s*lowered gaze,\s*inward quiet expression,\s*restrained emotion\b/gi, 'downward gaze, quiet inward expression')
    .replace(/\bglancing back over the shoulder,\s*soft sideward attention,\s*gentle alert expression\b/gi, 'glancing back over the shoulder, soft sideward attention')
    .replace(/\beyes gently closed,\s*calm absorbed expression,\s*quiet immersive mood\b/gi, 'eyes gently closed, calm absorbed expression')
    .replace(/\blooking toward the camera,\s*genuine laughing expression,\s*natural teeth smile,\s*candid joy\b/gi, 'genuine laugh, natural teeth smile')
    .replace(/\bglass skin,\s*dewy luminous skin texture,\s*hydrated reflective complexion\b/gi, 'dewy glass skin')
    .replace(/\bsoft matte skin texture,\s*refined pores,\s*velvety smooth finish\b/gi, 'soft matte skin, refined pores')
    .replace(/\bnatural freckles across nose and cheeks,\s*sun-kissed freckles,\s*authentic skin detail\b/gi, 'natural freckles across nose and cheeks')
    .replace(/\bsmall beauty mark under eye or near lips,\s*delicate facial mole detail\b/gi, 'small beauty mark under eye or near lips')
    .replace(/\bslightly sun-kissed skin texture,\s*subtle warm flush,\s*healthy outdoor glow\b/gi, 'sun-kissed skin, subtle warm flush')
    .replace(/\bchin-length inward-curved bob,\s*airy straight bangs,\s*smooth face-framing rounded ends,\s*clean salon shape\b/gi, 'chin-length inward-curved bob, airy straight bangs, rounded face-framing ends')
    .replace(/\bstraight medium-to-long hair with a sleek wet texture,\s*clean straight lengths,\s*separated damp strands,\s*minimal wave\b/gi, 'sleek wet straight medium-to-long hair, separated damp strands')
    .replace(/\blong naturally slightly wavy hair with airy see-through bangs,\s*soft side-draped face-framing strands\b/gi, 'long slightly wavy hair, airy see-through bangs, side-draped face-framing strands')
    .replace(/\bsoft braided hairstyle,\s*delicate woven detail,\s*romantic natural texture\b/gi, 'soft braided hairstyle, delicate woven detail')
    .replace(/\bminimal low ponytail,\s*fine face-framing strands,\s*clean understated elegance\b/gi, 'minimal low ponytail, fine face-framing strands')
    .replace(/\bsoft black-tea brown hair,\s*muted brown-black salon tone\b/gi, 'soft black-tea brown hair')
    .replace(/\bashy beige-brown hair,\s*muted cool-beige tone,\s*airy soft color\b/gi, 'ashy beige-brown hair')
    .replace(/\bhoney caramel-brown hair,\s*warm golden brown salon color\b/gi, 'honey caramel-brown hair')
    .replace(/\brose cocoa-brown hair,\s*soft rosy brunette tone\b/gi, 'rose cocoa-brown hair')
    .replace(/\bpolished Korean-style face-framing flow\b/gi, 'face-framing flow')
    .replace(/\bsleek clean vertical flow\b/gi, 'sleek vertical flow')
    .replace(/\bsmooth clean silhouette\b/gi, 'smooth silhouette')
    .replace(/\bnatural black hair,\s*soft realistic shine,\s*clean dark depth/gi, 'natural black hair')
    .replace(/\bdeep coffee-brown hair,\s*rich brunette depth,\s*soft warm reflection/gi, 'deep coffee-brown hair')
    .replace(/\bmilk-tea brown hair,\s*soft beige-brown muted salon color/gi, 'milk-tea brown hair')
    .replace(/\bchestnut-brown hair,\s*warm natural brown salon color/gi, 'chestnut-brown hair')
    .replace(/\brealistic dyed hair texture\b/gi, 'realistic dyed texture')
    .replace(/,\s*hair color applies only to the scalp hair,\s*eyebrows remain natural and realistic,\s*not dyed to match the hair/gi, ', natural eyebrows')
    .replace(/\bdeep side-parted long soft waves,\s*face-framing flow\b/gi, 'deep side-parted long soft waves')
    .replace(/\bsilver-gray white hair,\s*cool pale fashion color,\s*realistic dyed texture\b/gi, 'silver-gray white hair, cool pale tone, realistic dyed texture')
    .replace(/\blight blonde hair,\s*soft golden-beige tone,\s*realistic dyed texture\b/gi, 'light blonde hair, golden-beige tone, realistic dyed texture')
    .replace(/\bhot-pink fashion hair color,\s*vivid pink tone with realistic dyed texture\b/gi, 'hot-pink fashion hair')
    .replace(/\bjewel cobalt-blue fashion hair color,\s*rich blue tone with realistic dyed texture\b/gi, 'cobalt-blue fashion hair')
    .replace(/\bdeep forest-green fashion hair color,\s*dark moody green tone with realistic dyed texture\b/gi, 'deep forest-green hair')
    .replace(/\.\s*,/g, ',')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .trim();

  return mergeGptSingleHairColorIntoHairstyle(compressed);
}

function DEPRECATED_GPT_SINGLE_POSE_COMPACTOR(value, context) {
  if (context.subject?.count !== 1) return value;

  return cleanGptSinglePromptText(value)
    .replace(/\bnatural standing pose,\s*relaxed balanced posture,\s*everyday body language,\s*unforced presence\b/gi, 'natural standing pose, relaxed balanced posture')
    .replace(/\bweight-on-one-leg standing pose,\s*relaxed asymmetrical stance,\s*casual natural posture\b/gi, 'weight-on-one-leg standing pose, relaxed asymmetrical stance')
    .replace(/\bstanding pose with arms naturally at sides,\s*simple clean posture,\s*unforced body line\b/gi, 'standing pose with arms naturally at sides, clean posture')
    .replace(/\bstanding pose with loosely crossed arms,\s*relaxed closed posture,\s*cool composed body language\b/gi, 'standing pose with loosely crossed arms, relaxed composed posture')
    .replace(/\bnatural seated pose,\s*relaxed upright sitting posture,\s*everyday calm body language\b/gi, 'natural seated pose, relaxed upright posture')
    .replace(/\bseated pose leaning slightly forward,\s*engaged natural posture,\s*subtle interactive body language\b/gi, 'seated pose leaning slightly forward, engaged natural posture')
    .replace(/\bseated pose with both hands placed behind for support,\s*open chest,\s*relaxed stretched posture\b/gi, 'seated pose with both hands behind for support, open chest')
    .replace(/\basymmetrical seated pose with one leg relaxed,\s*casual uneven body rhythm,\s*natural sitting line\b/gi, 'asymmetrical seated pose with one leg relaxed')
    .replace(/\bside reclined pose,\s*body gently extended,\s*relaxed low posture,\s*soft flowing body line\b/gi, 'side reclined pose, gently extended body, relaxed low posture')
    .replace(/\brelaxed supine pose,\s*lying on her back facing upward,\s*one arm raised loosely above the head,\s*the other resting casually beside the body,\s*legs bent naturally in a soft asymmetrical way,\s*upright non-inverted body orientation\b/gi, 'relaxed supine pose, lying on her back, one arm above the head, other arm resting beside the body, legs softly bent, upright non-inverted orientation')
    .replace(/\bslightly curled relaxed low pose,\s*soft compact body line,\s*intimate restful posture\b/gi, 'slightly curled low pose, compact body line')
    .replace(/\blight stepping motion,\s*subtle body movement,\s*natural transitional pose,\s*candid rhythm\b/gi, 'light stepping motion, subtle body movement')
    .replace(/\bjust-stopped movement pose,\s*stillness after motion,\s*balanced transitional body language\b/gi, 'just-stopped movement pose, balanced transitional posture')
    .replace(/\bleaning against any suitable existing object within the current scene,\s*body weight lightly supported by that existing scene object,\s*using only a naturally available scene object for support\b/gi, 'leaning against a suitable existing scene object, body lightly supported')
    .replace(/\bsitting on a chair that naturally fits the current scene with the chair style material and scale chosen to match the environment\b/gi, 'sitting on a scene-appropriate chair')
    .replace(/\bopen confident seated arrangement,\s*knees set wider with grounded posture,\s*torso upright,\s*strong spatial presence\b/gi, 'open confident seated arrangement, wider grounded knees, upright torso, strong presence')
    .replace(/\byoga extended puppy pose kneeling arrangement,\s*knees grounded,\s*torso folded forward,\s*forearms crossed under the chin,\s*hands tucked below the jaw\b/gi, 'extended puppy kneeling pose, knees grounded, torso folded forward, forearms crossed under chin')
    .replace(/\blow compact squat with both knees pressed together and feet grounded close under the body with thighs close and parallel forming a compact front-facing lower-body shape\b/gi, 'low compact knees-together squat, feet grounded close, front-facing lower-body shape')
    .replace(/\bcasually languid lying arrangement,\s*relaxed uneven limbs,\s*soft body weight settled into the surface\b/gi, 'languid lying arrangement, relaxed uneven limbs, soft settled weight')
    .replace(/\bwater-contact realism with the whole lower body submerged and only the upper body above the water surface,\s*visible waterline across the body,\s*natural ripples around the torso and limbs,\s*wet skin and damp fabric edges,\s*clothing remains complete and non-transparent\b/gi, 'water-contact realism, whole lower body submerged, only the upper body above the water surface, visible waterline, natural ripples, wet skin and damp fabric edges, clothing complete and non-transparent')
    .replace(/\bwater-contact realism with a visible waterline across the body,\s*natural ripples around the torso and limbs,\s*wet skin and damp fabric edges,\s*clothing remains complete and non-transparent\b/gi, 'water-contact realism, visible waterline, natural ripples, wet skin and damp fabric edges, clothing complete and non-transparent')
    .replace(/\bwater-contact realism on the lower body and garment edges where they meet the bath water,\s*clothing remains complete and non-transparent,\s*visible water sheen and droplets,\s*darker damp fabric tones,\s*heavier wet folds\b/gi, 'wet bath-water contact, clothing complete and non-transparent, wet sheen, droplets, darker damp folds')
    .replace(/\bthe outfit and exposed skin are soaked by bath water,\s*clothing remains complete and non-transparent,\s*visible water sheen and droplets,\s*darker damp fabric tones,\s*heavier wet folds\b/gi, 'wet bath-water contact, clothing complete and non-transparent, wet sheen, droplets, darker damp folds')
    .replace(/\bone hand brushing hair back from the side of the face,\s*fingers visibly touching the hair near the temple or ear\b/gi, 'one hand brushing hair back, fingers touching hair near temple or ear')
    .replace(/\bboth hands placed on the waist or hip line with elbows naturally adapted to the pose\b/gi, 'both hands on waist or hips, elbows naturally adapted')
    .replace(/\bone hand supporting on the floor or nearby surface with the other hand resting on the leg\b/gi, 'one hand supporting on floor or nearby surface, other hand resting on the leg')
    .replace(/\bone hand supporting the chin with the other hand relaxed along the body or support surface\b/gi, 'one hand supporting the chin, other hand relaxed')
    .replace(/\bboth hands gathered close in front of the lower abdomen with wrists and fingers softly folded together and elbows tucked inward near the knees in a compact low pose\b/gi, 'both hands gathered at lower abdomen, wrists softly folded, elbows tucked inward')
    .replace(/\bboth hands resting on the thighs or nearest upper-leg surface\b/gi, 'both hands resting on thighs or nearest upper-leg surface')
    .replace(/\bhead turned slightly off-axis near the lens with the face plane angled diagonally instead of flat to camera\b/gi, 'head slightly off-axis near lens, face angled diagonally')
    .replace(/\bhead angled close to a support surface or shoulder line with the cheek plane following the selected support contact\b/gi, 'head close to support surface or shoulder line')
    .replace(/\bhead angled low near a rim or support edge with cheek and jawline close to the supporting surface\b/gi, 'head low near rim or support edge, cheek and jawline close to the surface')
    .replace(/\bchin tucked toward one shoulder line with the neck softly folded by the selected pose\b/gi, 'chin tucked toward one shoulder line')
    .replace(/\bapplying lipstick with the lipstick bullet pressed to the lips,\s*visible hand-to-mouth contact,\s*slight lip pressure,\s*polished beauty touch-up portrait moment\b/gi, 'applying lipstick with the lipstick bullet pressed to the lips, visible hand-to-mouth contact, slight lip pressure')
    .replace(/\bholding a clear plastic takeaway cup of iced coffee near the lips mid-sip,\s*visible straw or cup rim,\s*relaxed everyday cafe portrait moment\b/gi, 'holding a clear plastic iced coffee cup near the lips mid-sip, visible straw or cup rim')
    .replace(/\bbiting a colorful whirly pop swirl lollipop at the lips,\s*candy prop clearly visible,\s*playful portrait interaction with crisp mouth contact\b/gi, 'biting a colorful whirly pop lollipop at the lips, candy prop visible, crisp mouth contact')
    .replace(/\bcontrolled cinematic portrait gesture\b/gi, 'controlled cinematic gesture')
    .replace(/\bpolished beauty touch-up portrait moment\b/gi, 'beauty touch-up gesture')
    .replace(/\bportrait action\b/gi, 'action')
    .replace(/\bportrait interaction\b/gi, 'interaction')
    .replace(/\bbody language\b/gi, 'posture')
    .replace(/\.\s*,/g, ',')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .trim();
}

function DEPRECATED_GPT_SINGLE_WARDROBE_COMPACTOR(value, context) {
  if (context.subject?.count !== 1) return value;

  const compressed = cleanGptSinglePromptText(value)
    .replace(/\bgothic bunny corset outfit,\s*bunny-ear headband with lace inner panels,\s*one bunny ear standing upright and the other half-drooping,\s*bow accents placed clearly on both the left and right sides of the headband,\s*fitted corset bodysuit with shaped cup seams and vertical boning lines,\s*lace neckline,\s*cross appliques,\s*ribbon and garter straps,\s*matching main-color garter lace thigh-high stockings,\s*leather neck choker with metal cross pendant/gi, 'gothic bunny corset, bunny-ear headband with one upright ear and one half-drooping ear, side bow accents, fitted corset bodysuit, shaped cup seams, vertical boning, lace neckline, cross appliques, ribbon and garter straps, matching garter lace thigh-high stockings, leather choker with metal cross pendant')
    .replace(/\btight long-sleeve button-up shirt outfit,\s*opaque stretch cotton shirting fabric,\s*structured collar and long fitted sleeves,\s*upper buttons left open,\s*remaining front buttons fastened under tension,\s*visible button placket pulling at the chest and waist,\s*horizontal fabric wrinkles across the bust and midriff,\s*tight (black )?bodycon mini skirt,\s*smooth hip-hugging skirt silhouette/gi, 'tight long-sleeve button-up shirt, opaque stretch cotton, structured collar and fitted sleeves, upper buttons open, front buttons under tension, placket pulling at chest and waist, bust and midriff wrinkles, tight $1bodycon mini skirt, smooth hip-hugging silhouette')
    .replace(/\btight short-sleeve button-up shirt outfit,\s*opaque stretch cotton shirting fabric,\s*structured collar and short sleeves,\s*upper buttons left open,\s*remaining front buttons fastened under tension,\s*visible button placket pulling at the chest and waist,\s*horizontal fabric wrinkles across the bust and midriff,\s*skin-tight ultra-short (black )?hot pants/gi, 'tight short-sleeve button-up shirt, opaque stretch cotton, structured collar and short sleeves, upper buttons open, front buttons under tension, placket pulling at chest and waist, bust and midriff wrinkles, skin-tight $1hot pants')
    .replace(/\bhigh-neck extreme front cut-out monokini swimsuit,\s*bikini-like one-piece construction,\s*separate high-neck chest panel and high-cut bikini bottom connected only by thin side straps,\s*oversized open front torso gap exposing most of the abdomen and navel,\s*smooth stretch swim fabric/gi, 'high-neck extreme front cut-out monokini swimsuit, separate high-neck chest panel and high-cut bikini bottom connected by thin side straps, large open front torso gap exposing abdomen and navel, smooth stretch swim fabric')
    .replace(/tight body-skimming upper-body fit,\s*([^,]+?) cotton camisole top,\s*slim shoulder straps,\s*soft ribbed knit,\s*clean compact upper-body line/gi, 'tight $1 ribbed cotton camisole with slim straps')
    .replace(/high-rise waistband sitting above the natural waist,\s*fitted lower-body line following the garment shape,\s*([^,]+?) straight-leg jeans,\s*clean denim texture,\s*balanced leg line,\s*classic five-pocket construction/gi, 'high-rise fitted $1 straight-leg jeans')
    .replace(/([^,]+?) denim jacket,\s*washed denim texture,\s*chest pockets,\s*metal buttons,\s*casual structured outerwear/gi, '$1 washed denim jacket with chest pockets and metal buttons')
    .replace(/outerwear intentionally slipped below one or both shoulders,\s*sleeves still loosely on the arms,\s*jacket body hanging as an intact outer layer/gi, OUTERWEAR_SINGLE_SHOULDER_STYLING_TEXT)
    .replace(/outerwear slipped below the shoulder line,\s*sleeves loosely on the arms,\s*jacket body still readable as an outer layer/gi, OUTERWEAR_SINGLE_SHOULDER_STYLING_TEXT)
    .replace(/,\s*one-piece silhouette(?=,|\.)/gi, '')
    .replace(/\bone-piece body-skimming silhouette\b/gi, 'body-skimming silhouette')
    .replace(/\bone-piece fitted silhouette\b/gi, 'fitted silhouette')
    .replace(/\bone-piece bodycon silhouette\b/gi, 'bodycon silhouette')
    .replace(/\bone-piece elongated silhouette\b/gi, 'elongated silhouette')
    .replace(/\bone-piece flowing silhouette\b/gi, 'flowing silhouette')
    .replace(/\bone-piece loose silhouette\b/gi, 'loose silhouette')
    .replace(/\bone-piece tailored silhouette\b/gi, 'tailored silhouette')
    .replace(/\bone-piece asymmetric silhouette\b/gi, 'asymmetric silhouette')
    .replace(/\bcompact short hem\b/gi, 'short hem')
    .replace(/,\s*main fabric color controlled by outfit primary color/gi, ', selected main fabric color')
    .replace(/,\s*lace ribbons garter straps and trims controlled by outfit contrast color/gi, ', selected lace, ribbon, garter strap, and trim contrast')
    .replace(/,\s*cross decorations controlled by contrast palette/gi, '')
    .replace(/,\s*cross appliques,\s*metal cross pendant,\s*and leather choker hardware kept in fixed metallic tones/gi, '')
    .replace(/,\s*satin base controlled by outfit primary color/gi, ', selected satin base color')
    .replace(/,\s*dress base controlled by outfit primary color/gi, ', selected dress base color')
    .replace(/,\s*lace cord eyelet and bow details controlled by outfit contrast color/gi, ', selected lace cord, eyelet, and bow contrast')
    .replace(/,\s*lace trims and gothic hand-drawn graphics controlled by outfit contrast color/gi, ', selected lace trim and graphic contrast')
    .replace(/,\s*(?:dominant )?(fabric|uniform|textile|leather) color controlled by the outfit color selection/gi, ', selected $1 color')
    .replace(/,\s*main (fabric|silk|satin|latex|knit|tulle|swim fabric) color controlled by dress color selection/gi, ', selected main $1 color')
    .replace(/,\s*tonal palette controlled by the outfit color selection/gi, ', selected tonal palette')
    .replace(/,\s*main jersey color controlled by the outfit color selection/gi, ', selected main jersey color')
    .replace(/,\s*main fabric color controlled by the outfit color selection/gi, ', selected main fabric color')
    .replace(/,\s*contrast trim controlled by contrast palette/gi, ', selected contrast trim')
    .replace(/,\s*contrast details controlled by contrast palette/gi, ', selected contrast details')
    .replace(/,\s*apron and ruffle contrast controlled by contrast palette/gi, ', selected apron and ruffle contrast')
    .replace(/,\s*ruffle contrast controlled by contrast palette/gi, ', selected ruffle contrast')
    .replace(/,\s*contrast panels controlled by contrast palette/gi, ', selected contrast panels')
    .replace(/,\s*metal hardware kept in fixed metallic tones/gi, ', metal hardware in fixed metallic tones')
    .replace(/,\s*grommets,\s*buckles,\s*and ring hardware kept in fixed metallic tones/gi, ', grommets, buckles, and rings in fixed metallic tones')
    .replace(/,\s*decorative metal ring and optional preserved rose print palette kept in fixed metallic tones/gi, ', metal ring in fixed metallic tones, rose print palette preserved')
    .replace(/,\s*optional (?:classic white cuff collar|fixed school trim colors|classic white apron) scheme can retain a classic signature color scheme/gi, ', classic signature accents optional')
    .replace(/,\s*properly worn on both shoulders(?=,|\.)/gi, '')
    .replace(/,\s*soft cotton texture(?=,|\.)/gi, '')
    .replace(/,\s*terrace football styling(?=,|\.)/gi, '')
    .replace(/realistic outer-to-inner dressing order:\s*outerwear is the complete outer layer,\s*properly worn with intact shoulders,\s*sleeves,\s*lapels and hem;\s*inner garment remains visible only where naturally exposed at the neckline,\s*front opening or hem/gi, 'outerwear remains a coherent outer layer; inner garment appears at natural openings')
    .replace(/realistic outer-to-inner dressing order:\s*outerwear remains a coherent outer layer;\s*inner garment appears at natural openings/gi, 'outerwear remains a coherent outer layer; inner garment appears at natural openings')
    .replace(/[,.]\s*realistic outer-to-inner dressing order:\s*long bottom layer keeps its natural full length and drape;\s*shoes can remain normally visible without distorting the pants or skirt\.?/gi, '')
    .replace(/[,.]\s*realistic outer-to-inner dressing order:\s*long bottom keeps its natural drape while footwear remains normally readable\.?/gi, '')
    .replace(/\brealistic outer-to-inner dressing order:\s*/gi, '')
    .replace(/\bclean compact upper-body line\b/gi, '')
    .replace(/\bbalanced leg line\b/gi, '')
    .replace(/\bclassic five-pocket construction\b/gi, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .replace(/\.\s*,/g, ',')
    .trim();

  return naturalizeGptSingleWardrobePaletteText(compressed);
}

function cleanZImageSinglePromptText(value) {
  return cleanGptSinglePromptText(value)
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .replace(/\.\s*,/g, ',')
    .replace(/\s+/g, ' ')
    .trim();
}

const Z_IMAGE_REDUNDANT_SOURCE_FRAGMENTS = [
  /top worn in a standard natural position/gi,
  /bottom worn in a standard natural position/gi,
  /top hem worn naturally loose over the waistband/gi,
  /top length meets or slightly overlaps the low-rise waistband/gi,
  /top hem tucks into the low-rise waistband with a natural low-rise proportion/gi,
  /top hem overlaps the low-rise waistband,\s*long untucked length covering the abdomen/gi,
  /tight body-skimming upper-body fit/gi,
  /low-rise waistband sitting on the hips/gi,
  /tight body-skimming lower-body fit/gi,
  /compact fitted seat/gi,
  /sharp short-bottom silhouette/gi,
  /jacket body still readable as an outer layer/gi,
  /polished(?:\s+[^,.]+)? silhouette/gi,
  /neat collar line/gi,
  /clean front placket/gi,
  /uniform-inspired shirt structure/gi,
  /clean compact upper-body line/gi,
  /balanced leg line/gi,
  /classic five-pocket construction/gi,
  /properly worn on both shoulders/gi,
  /worn normally on the face/gi,
  /lenses aligned over the eyes/gi,
  /graceful small-frame presence/gi,
  /smooth natural silhouette/gi,
  /clean editorial silhouette/gi,
  /subtle innocent portrait presence/gi,
  /high-fashion understated presence/gi,
  /international high-fashion beauty/gi,
  /polished youthful beauty/gi,
  /photogenic K-pop portrait balance/gi,
  /moody glossy texture/gi,
  /soft realistic shine/gi,
  /clean dark depth/gi,
  /gentle confident expression/gi,
  /bright approachable expression/gi,
  /magnetic feminine facial balance/gi,
  /defined eyes and lips/gi,
  /sensual captivating portrait presence/gi,
  /polished Korean-style face-framing flow/gi,
  /hydrated reflective complexion/gi,
  /clean salon shape/gi,
  /approachable youthful portrait look/gi,
  /authentic skin detail/gi,
  /bikini-like one-piece construction/gi,
  /looking directly at the camera/gi,
  /casual structured outerwear/gi,
  /soft cotton texture/gi,
  /bow accents placed clearly on both the left and right sides of the headband/gi,
  /remaining front buttons fastened under tension/gi,
  /one-piece silhouette/gi,
  /balanced feminine silhouette/gi,
  /coordinated(?:\s+[^,.]+)?\s+styling/gi,
  /balanced look/gi,
  /fashionable presence/gi,
];

function compactZImageSourceText(value) {
  const protectedBody = protectSingleBodyTypeAnchors(value);
  let output = cleanZImageSinglePromptText(protectedBody.text)
    .replace(/outerwear intentionally slipped below one or both shoulders,\s*sleeves still loosely on the arms,\s*jacket body hanging as an intact outer layer/gi, OUTERWEAR_SINGLE_SHOULDER_STYLING_TEXT)
    .replace(/outerwear slipped below the shoulder line,\s*sleeves loosely on the arms,\s*jacket body still readable as an outer layer/gi, OUTERWEAR_SINGLE_SHOULDER_STYLING_TEXT);
  for (const pattern of Z_IMAGE_REDUNDANT_SOURCE_FRAGMENTS) {
    output = output.replace(pattern, '');
  }
  return protectedBody.restore(output
    .replace(/\b(short|long|soft) necktie fastened at the collar\b/gi, '$1 necktie')
    .replace(/\bouterwear remains a coherent outer layer;\s*inner garment appears at natural openings\b/gi, '')
    .replace(/\blegwear stays secondary,\s*appearing near hems or openings when naturally visible\b/gi, '')
    .replace(/\blong bottom keeps its natural drape while footwear remains normally readable\b/gi, '')
    .replace(/\b(?:dominant|main|secondary|contrast|tonal)\s+[^,.]*?\s+controlled by\s+[^,.]*/gi, '')
    .replace(/\bcolor controlled by\s+[^,.]*/gi, '')
    .replace(/\boptional [^,.]*? can retain a classic signature color scheme\b/gi, '')
    .replace(/\bselected\s+(?:main\s+)?(?:fabric|uniform|satin|dress|latex|swim fabric|tonal palette|main fabric|main latex|main satin|main swim fabric)\s+color/gi, '')
    .replace(/\b(woman|women)\.\s+with\b/gi, '$1 with')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/\s*,\s*\./g, '.')
    .replace(/\.\s*,/g, ',')
    .replace(/,\s*$/g, '')
    .trim());
}

function compactZImageLocationText(value) {
  const clauses = splitPromptClauses(value);
  const condition = /\b(?:rain|snow|storm|fog|mist|wind|night|dusk|dawn|sunset|sunrise|daylight|overcast|cloudy|golden hour|post-rain|winter|summer|spring|autumn|late-afternoon|early-morning)\b/i;
  const selected = [];

  for (const clause of clauses) {
    if (selected.length < 3 || condition.test(clause)) selected.push(clause);
    if (selected.length >= 4) break;
  }

  return compactZImageSourceText(selected.join(', '));
}

function compactZImageCameraText(value) {
  return compactZImageSourceText(value)
    .replace(/,\s*environmental scale/gi, '')
    .replace(/,\s*upper-body portrait height/gi, '')
    .replace(/,\s*level lens axis/gi, '')
    .replace(/,\s*neutral perspective/gi, '')
    .replace(/,\s*minimal geometric distortion/gi, '')
    .replace(/\s*,\s*,+/g, ', ')
    .trim();
}

function splitZImageSpecialOutfitContent(value, context = null) {
  const personFragments = [];
  const wardrobeFragments = [];

  for (const fragment of splitGptSpecialOutfitFragments(value)) {
    if (isGptSpecialOutfitHairOrBodyFragment(fragment)) {
      const projectedFragment = projectSpecialOutfitPersonFragment(
        fragment,
        getCompositionVisibilityProjection(context)
      );
      if (projectedFragment) personFragments.push(projectedFragment);
    } else {
      wardrobeFragments.push(fragment);
    }
  }

  return {
    personText: compactZImageSourceText(personFragments.join(', ')),
    wardrobeText: compactZImageSourceText(wardrobeFragments.join(', ')),
  };
}

function protectSingleBodyTypeAnchors(value) {
  const anchors = [];
  let output = String(value || '');

  // Current standalone sources are immutable in every public output. Mask the
  // whole source before connective/redundancy cleanup, then restore it exactly.
  for (const item of database.Character['體態 (Body Type)']) {
    if (!item.en || /^none$/i.test(item.en.trim())) continue;
    output = output.replace(new RegExp(escapePromptRegExp(item.en), 'g'), (match) => {
      const token = `ZIMAGEBODYANCHOR${anchors.length}`;
      anchors.push({ token, text: match });
      return token;
    });
  }

  for (const rule of SINGLE_BODY_TYPE_ANCHOR_RULES) {
    output = output.replace(new RegExp(rule.pattern.source, 'gi'), (match) => {
      const token = `ZIMAGEBODYANCHOR${anchors.length}`;
      anchors.push({ token, text: match });
      return token;
    });
  }

  return {
    text: output,
    restore(restoredValue) {
      return anchors.reduce((result, anchor) => {
        return result.replace(new RegExp(anchor.token, 'g'), anchor.text);
      }, restoredValue);
    },
  };
}

function escapePromptRegExp(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function protectExplicitWardrobeFitAnchors(value, anchors = []) {
  const protectedAnchors = [];
  let output = String(value || '');
  const seen = new Set();

  for (const anchor of anchors) {
    const text = normalizeWardrobePromptText(anchor?.text || '');
    const key = text.toLowerCase();
    if (!text || seen.has(key)) continue;
    seen.add(key);
    const pattern = new RegExp(escapePromptRegExp(text), 'gi');
    if (!pattern.test(output)) continue;
    const token = `ZIMAGEFITANCHOR${protectedAnchors.length}`;
    output = output.replace(pattern, token);
    protectedAnchors.push({ token, text });
  }

  return {
    text: output,
    restore(restoredValue) {
      return protectedAnchors.reduce(
        (result, anchor) => result.replace(new RegExp(anchor.token, 'g'), anchor.text),
        String(restoredValue || ''),
      );
    },
  };
}

function appendMissingExplicitWardrobeFitAnchors(value, anchors = []) {
  const output = String(value || '').trim();
  const additions = [];
  const seen = new Set();

  for (const anchor of anchors) {
    const text = normalizeWardrobePromptText(anchor?.text || '');
    const key = text.toLowerCase();
    if (!text || seen.has(key)) continue;
    seen.add(key);
    if (!new RegExp(escapePromptRegExp(text), 'i').test(output)) additions.push(text);
  }

  if (additions.length === 0) return output;
  const base = output.replace(/[.!?]+$/g, '').trim();
  return [base, ...additions].filter(Boolean).join(', ');
}

function compressZImageSingleSubjectText(value, context) {
  if (context.subject?.count !== 1 || isSpecialSubject(context.subject)) return value;

  const protectedBody = protectSingleBodyTypeAnchors(value);
  const compressed = compactZImageSourceText(protectedBody.text);

  const restored = compactZImageSourceText(protectedBody.restore(compressed));
  const faceCloseupCleaned = isFaceOnlyCloseupFramingItem(context?.framing)
    ? restored.replace(/\b(woman|women)\.\s+with\b/gi, '$1 with')
    : restored;

  return faceCloseupCleaned
    .replace(/\bwet-look long wavy hair, damp separated strands,\s*natural black hair\b/gi, 'natural black wet-look long wavy hair, damp separated strands')
    .replace(/\bdeep side-parted long soft waves(?:, polished Korean-style face-framing flow)?,\s*silver-gray white hair\b/gi, 'silver-gray white deep side-parted long soft waves')
    .replace(/\bsleek wet straight medium-to-long hair, separated damp strands,\s*honey caramel-brown hair\b/gi, 'honey caramel-brown sleek wet straight medium-to-long hair, separated damp strands')
    .replace(/\bstraight medium-to-long hair with a sleek wet texture, clean straight lengths, separated damp strands, minimal wave,\s*honey caramel-brown hair\b/gi, 'honey caramel-brown sleek wet straight medium-to-long hair, separated damp strands')
    .replace(/\blong naturally slightly wavy hair with airy see-through bangs, soft side-draped face-framing strands,\s*jewel cobalt-blue fashion hair color\b/gi, 'cobalt-blue fashion long slightly wavy hair')
    .replace(/\bvoluminous high ponytail, loose natural strands, lifted active movement,\s*soft black-tea brown hair\b/gi, 'soft black-tea brown voluminous high ponytail')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .trim();
}

function compressZImageSingleWardrobeText(value, context, { preserveFitAnchors = [] } = {}) {
  if (context.subject?.count !== 1) return value;

  const protectedFits = protectExplicitWardrobeFitAnchors(value, preserveFitAnchors);
  let output = compactZImageSourceText(protectedFits.text)
    .replace(/\bone-piece bodycon silhouette\b/gi, 'bodycon silhouette')
    .replace(/\bone-piece fitted silhouette\b/gi, 'fitted silhouette')
    .replace(/\bone-piece body-skimming silhouette\b/gi, 'body-skimming silhouette')
    .replace(/,\s*clean beachwear styling/gi, '')
    .replace(/,\s*clean beachwear silhouette/gi, '')
    .replace(/,\s*top length extending below the low-rise waistband,\s*abdomen covered,\s*not cropped into an unintended midriff reveal/gi, '')
    .replace(/,\s*top properly tucked into the low-rise waistband with a natural low-rise proportion,\s*clean waist styling,\s*not cropped/gi, '')
    .replace(/[,.]\s*realistic outer-to-inner dressing order:\s*long bottom layer keeps its natural full length and drape;\s*shoes can remain normally visible without distorting the pants or skirt\.?/gi, '')
    .replace(/[,.]\s*realistic outer-to-inner dressing order:\s*long bottom keeps its natural drape while footwear remains normally readable\.?/gi, '')
    .replace(/,\s*selected\s+(?:main\s+)?(?:fabric|uniform|satin|dress|latex|swim fabric|tonal palette|main fabric|main latex|main satin|main swim fabric)\s+color/gi, '')
    .replace(/,\s*selected\s+(?:apron and ruffle contrast|contrast details|contrast trim|ruffle contrast|contrast panels|tonal palette)/gi, '')
    .replace(/,\s*selected\s+lace,\s*ribbon,\s*garter strap,\s*and trim contrast/gi, '')
    .replace(/,\s*selected\s+lace cord,\s*eyelet,\s*and bow contrast/gi, '')
    .replace(/,\s*selected\s+lace trim and graphic contrast/gi, '')
    .replace(/,\s*selected\s+main jersey color/gi, '')
    .replace(/,\s*selected\s+main fabric color/gi, '')
    .replace(/,\s*classic signature accents optional/gi, '')
    .replace(/,\s*metal hardware in fixed metallic tones/gi, '')
    .replace(/,\s*grommets,\s*buckles,\s*and rings in fixed metallic tones/gi, '')
    .replace(/,\s*metal ring in fixed metallic tones,\s*rose print palette preserved/gi, '')
    .replace(
      /[,.]\s*outfit palette:\s*(.+?)\s+color family(?:\s+with\s+dark accent balance)?\.?/gi,
      (_, palette) => {
        const modifier = buildGptCompletePaletteModifier(palette);
        return modifier ? `, ${modifier} palette` : '';
      }
    )
    .replace(
      /[,.]\s*complete outfit palette direction:\s*shift the complete outfit palette toward a\s+(.+?)\s+color family(?:\s+with\s+dark accent balance)?\s*,\s*preserving garment structure,\s*accessory separation,\s*material contrast,\s*and multi-piece color variation\.?/gi,
      (_, palette) => {
        const modifier = buildGptCompletePaletteModifier(palette);
        return modifier ? `, ${modifier} palette` : '';
      }
    );

  if (!/^She wears\b/i.test(output) && output) {
    output = `She wears ${output}`;
  }

  output = output
    .replace(
      /^(She wears\s+[^.]*?\btriangle bikini top),\s+(slim halter strings,\s*minimal sliding triangle cups,\s*smooth stretch swim fabric),\s+([^.]*(?:bottoms)[^.]*)$/i,
      '$1 with $2, paired with $3'
    )
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .replace(/\.\s*,/g, ',')
    .trim();

  output = protectedFits.restore(output);
  const finalProtected = protectExplicitWardrobeFitAnchors(output, preserveFitAnchors);
  const restored = finalProtected.restore(compactZImageSourceText(finalProtected.text));
  return appendMissingExplicitWardrobeFitAnchors(restored, preserveFitAnchors);
}

function compressZImageSinglePoseText(value, context) {
  if (context.subject?.count !== 1) return value;

  return compactZImageSourceText(value)
    .replace(/\bShe is standing with natural relaxed standing arrangement;\s*arms crossed loosely in front of the body\b/gi, 'She is standing with arms crossed loosely in front of the body')
    .replace(/^She is sitting with natural seated arrangement;\s*head naturally facing the camera\.?$/i, 'She is sitting naturally with her head facing the camera')
    .replace(/\blooking directly at the camera,\s*/gi, '')
    .replace(/\bcool composed body language\b/gi, 'relaxed composed posture')
    .replace(/\bpolished beauty touch-up portrait moment\b/gi, 'beauty touch-up gesture')
    .replace(/\brelaxed everyday cafe portrait moment\b/gi, 'relaxed cafe gesture')
    .replace(/\busing only a naturally available scene object for support\b/gi, 'using an existing scene object for support')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .trim();
}

function renderGptPrompt(promptModel, {
  compositionSection = false,
  cameraSpatial = false,
  characterProfileWardrobeSection = false,
  wardrobeFallbackText = '',
  sceneMirrorReflectionText = '',
  subjectFramingText = '',
} = {}) {
  const {
    valuesByLabel,
    context,
    character,
    wardrobe,
    wardrobeColors,
  } = promptModel;
  const section = (title, sentence) => {
    const cleaned = ensureTerminalPeriod(cleanGptSinglePromptText(sentence || ''));
    return cleaned ? `${title}:\n${cleaned}` : '';
  };
  const blockSection = (title, value) => {
    const cleaned = String(value || '')
      .replace(/[`*]/g, '')
      .split('\n')
      .map((line) => line.replace(/\s+/g, ' ').trim())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return cleaned ? `${title}:\n${cleaned}` : '';
  };
  const {
    imageType,
    sceneText,
    subjectText,
    wardrobeText,
    poseText,
    lightingText,
    cameraText,
    subjectLead,
    wardrobeLead,
    sceneUsesDirectSentence,
  } = buildGptPromptSectionSources(valuesByLabel, context);
  const imageTypeLine = buildImageTypePromptLine(context) || imageType;
  const useRoleOrderedDuo = context.subject?.count === 2 && character && wardrobe && wardrobeColors;
  const characterSlots = character ? extractCharacterSlots(character) : {};
  const baseCompositionLine = [
      buildGptAspectRatioPromptLine(context),
      buildCompositionPromptLine(context),
    ].filter(Boolean).join(', ');
  const cameraComposition = joinCompositionPromptText(
    cameraSpatial ? composeGptCameraSpatial(baseCompositionLine,
      compactCameraDescriptor(context.angle, 'angle'), context.angle,
      getCompositionVisibilityProjection(context).bucket,
      characterSlots.poseComposer?.meta?.poseBaseId || '', context.framing) : baseCompositionLine,
    useRoleOrderedDuo ? null : characterSlots.poseComposer,
  );
  const compositionLine = subjectFramingText
    ? [ensureTerminalPeriod(cameraComposition), subjectFramingText].filter(Boolean).join(' ')
    : cameraComposition;
  const duoCharacterSlots = useRoleOrderedDuo ? extractCharacterSlots(character) : null;
  const duoWardrobeSlots = useRoleOrderedDuo ? extractWardrobeSlots(wardrobe) : null;
  const singleCharacterProfileSubjectBlock = !useRoleOrderedDuo && isCharacterProfileSubject(context.subject)
    ? buildGptCharacterProfileSubjectBlock(context.subject, context.locks, wardrobe, context, {
        includeOutfit: !characterProfileWardrobeSection,
        performance: subjectPerformance(context),
      })
    : '';
  const singleCharacterProfileGroups = !useRoleOrderedDuo && isCharacterProfileSubject(context.subject)
    ? buildCharacterCardProfileGroups(context.subject, context.locks, wardrobe)
    : null;
  const structuredSingleSpecialOutfitText = !useRoleOrderedDuo && context.subject?.count === 1
    ? firstStructuredValue(valuesByLabel, ['Special Outfit'])
    : '';
  const fallbackSingleSpecialOutfitText = !structuredSingleSpecialOutfitText && !useRoleOrderedDuo && context.subject?.count === 1
    ? buildSpecialOutfitPrompt(extractWardrobeSlots(wardrobe).specialOutfit, wardrobeColors.completeLookPalette)
    : '';
  const singleSpecialOutfitText = structuredSingleSpecialOutfitText || fallbackSingleSpecialOutfitText;
  const singleSpecialOutfitGroups = singleSpecialOutfitText
    ? buildGptSingleSpecialOutfitGroups(
        singleSpecialOutfitText,
        getStructuredValues(valuesByLabel, ['Outerwear']),
        context
      )
    : { hairAndBodyText: '', wardrobeText: '' };
  if (fallbackSingleSpecialOutfitText) singleSpecialOutfitGroups.wardrobeText = '';
  const rendererWardrobeText = !useRoleOrderedDuo
    && !characterProfileWardrobeSection
    && isCharacterProfileSubject(context.subject)
    && shouldImportCharacterCardWardrobeLayers(context.locks)
    ? stripCharacterCardWardrobeText(wardrobeText, wardrobe).replace(/^[,.;:]\s*/, '')
    : wardrobeText;
  let resolvedSubjectText = useRoleOrderedDuo
    ? buildGptDuoSubjectText(context, duoCharacterSlots, duoWardrobeSlots, wardrobeColors)
    : singleCharacterProfileSubjectBlock
    ? singleCharacterProfileSubjectBlock
    : buildGptSingleFullFidelityText(subjectText);
  if (singleSpecialOutfitGroups.hairAndBodyText) {
    const baseSubjectText = singleCharacterProfileSubjectBlock
      ? resolvedSubjectText
      : `${subjectLead} ${resolvedSubjectText}`.trim();
    resolvedSubjectText = [
      baseSubjectText,
      `Hair and body details:\n${singleSpecialOutfitGroups.hairAndBodyText}`,
    ].filter(Boolean).join('\n\n');
  }
  const singleSpecialOutfitWardrobeBlock = singleSpecialOutfitGroups.wardrobeText;
  const resolvedWardrobeText = useRoleOrderedDuo
    ? wardrobeText
    : singleSpecialOutfitWardrobeBlock
    ? singleSpecialOutfitWardrobeBlock
    : buildGptSingleFullFidelityWardrobeText(rendererWardrobeText)
      || (characterProfileWardrobeSection
        ? filterCompleteLookPromptForFraming(singleCharacterProfileGroups?.outfit, context)
        : '')
      || wardrobeFallbackText;
  const resolvedSharedExpressionText = useRoleOrderedDuo ? buildGptDuoSharedExpressionText(duoCharacterSlots) : '';
  const hasCanonicalPose = !useRoleOrderedDuo
    && characterSlots.poseComposer
    && !isNoneLikeItem(characterSlots.poseComposer);
  const canonicalPoseText = hasCanonicalPose ? context.projectedCanonicalPoseText || '' : '';
  const resolvedPoseText = useRoleOrderedDuo
    ? buildGptDuoPoseAndCompositionText(valuesByLabel, context)
    : hasCanonicalPose
      ? canonicalPoseText
      : context.compositionVisibility?.pose?.mode === 'omit'
        ? ''
        : filterFaceOnlyTorsoAngleText(buildGptSingleFullFidelityText(poseText), context);
  const resolvedWardrobeUsesBlock = Boolean(singleSpecialOutfitWardrobeBlock);
  const resolvedSubjectUsesBlock = Boolean(singleCharacterProfileSubjectBlock || singleSpecialOutfitGroups.hairAndBodyText);
  const sceneSourceWithReflection = sceneMirrorReflectionText
    ? [
        sceneText ? ensureTerminalPeriod(sceneText) : '',
        ensureTerminalPeriod(sceneMirrorReflectionText),
      ].filter(Boolean).join(' ')
    : sceneText;
  const sceneSection = sceneSourceWithReflection
    ? sceneSourceWithReflection.includes('\n')
      ? blockSection('Scene', sceneSourceWithReflection)
      : section('Scene', sceneUsesDirectSentence ? sceneSourceWithReflection : `The portrait takes place in ${sceneSourceWithReflection}`)
    : '';
  const compositionOutput = compositionSection
    ? section('Composition', compositionLine)
    : compositionLine;

  if (useRoleOrderedDuo) {
    return [
      section('Image Type', imageTypeLine),
      compositionOutput,
      resolvedSubjectText ? blockSection('Subject', resolvedSubjectText) : '',
      resolvedSharedExpressionText ? section('Shared Expression', resolvedSharedExpressionText) : '',
      section('Pose and Composition', resolvedPoseText),
      sceneSection,
      section('Lighting', lightingText),
      section('Camera Look', cameraText),
    ].filter(Boolean).join('\n\n');
  }

  return [
    section('Image Type', imageTypeLine),
    compositionOutput,
    resolvedSubjectText
      ? resolvedSubjectUsesBlock
        ? blockSection('Subject', resolvedSubjectText)
        : section('Subject', useRoleOrderedDuo ? resolvedSubjectText : `${subjectLead} ${resolvedSubjectText}`)
      : '',
    resolvedWardrobeText
      ? resolvedWardrobeUsesBlock
        ? blockSection('Wardrobe', resolvedWardrobeText)
        : section('Wardrobe', `${wardrobeLead} ${resolvedWardrobeText}`)
      : '',
    section('Pose and Composition', resolvedPoseText),
    sceneSection,
    section('Lighting', lightingText),
    section('Camera Look', cameraText),
  ].filter(Boolean).join('\n\n');
}

// Assemble semantic sources directly; the finished GPT/MJ strings are not inputs.
function renderNanoBananaPrompt(promptModel, { cameraSpatial = false, sceneMirrorReflectionText = '' } = {}) {
  const { valuesByLabel, context, character, wardrobe, wardrobeColors } = promptModel;
  const sources = buildGptPromptSectionSources(valuesByLabel, context);
  const slots = extractCharacterSlots(character);
  const wardrobeSlots = extractWardrobeSlots(wardrobe);
  const clean = cleanCharacterProfileGroupText;
  const selectedText = item => item && !isNoneLikeItem(item) ? item.en : '';
  const sentence = value => value ? ensureTerminalPeriod(value) : '';
  const lead = (prefix, value) => value ? sentence(`${prefix} ${clean(value)}`) : '';
  const join = values => values.filter(Boolean).map(value => capitalizePromptLead(value)).join(' ');
  const compositionBase = [
    buildGptAspectRatioPromptLine({ ...context, fixedCompositionSet: null }),
    buildCompositionPromptLine(context),
  ].filter(Boolean).join(', ');
  const composition = joinCompositionPromptText(
    cameraSpatial ? composeGptCameraSpatial(compositionBase,
      compactCameraDescriptor(context.angle, 'angle'), context.angle,
      getCompositionVisibilityProjection(context).bucket,
      slots.poseComposer?.meta?.poseBaseId || '', context.framing) : compositionBase,
    context.subject.count === 2 ? null : slots.poseComposer,
  );
  const subjects = [];
  let wardrobeText = cleanGptSinglePromptText(sources.wardrobeText);

  if (context.subject.count === 2) {
    subjects.push(sentence(capitalizePromptLead(context.subject.en)));
    const roleWardrobe = buildGptDuoFullWardrobeRoleTexts(wardrobeSlots, wardrobeColors, context);
    for (const [role, suffix, roleNumber, roleName] of [['a', 'A', '1', 'first'], ['b', 'B', '2', 'second']]) {
      const direction = rolePerformance(context, suffix);
      const identity = [
        nanoBananaFacialDescription(slots[`facialFeatures${suffix}`], selectedText(slots[`facialFeatures${suffix}`])),
        buildRoleHasPrompt(slots[`skinDetails${suffix}`], `woman ${roleNumber}`),
        selectedText(slots[`hairstyle${suffix}`]),
        selectedText(slots[`hairStylingState${suffix}`]),
        buildHairColorPrompt(slots[`hairColor${suffix}`]),
        buildRoleHasPrompt(slots[`bodyType${suffix}`], `woman ${roleNumber}`),
      ];
      const accessories = [
        buildHeadAccessoryPrompt(wardrobeSlots[`headAccessory${suffix}`], wardrobeColors[`headAccessory${suffix}Color`]),
        buildRoleSubjectAccessoryPrompt(wardrobeSlots, role),
      ];
      const describe = parts => parts.map(value => cleanGptDuoRoleSubjectPart(value || '', roleNumber)).filter(Boolean).join(', ');
      const clothing = role === 'a' ? roleWardrobe.woman1 : roleWardrobe.woman2;
      const appearance = lead(`The ${roleName} woman has`, describe(direction ? identity : [...identity, ...accessories]));
      subjects.push(join([appearance, direction, direction && lead(`The ${roleName} woman wears`, describe(accessories)), clothing ? lead(`The ${roleName} woman wears`, clothing) : '']));
    }
    subjects.push(sentence(buildGptDuoSharedExpressionText(slots)));
    wardrobeText = '';
  } else if (isCharacterProfileSubject(context.subject)) {
    const groups = buildCharacterCardProfileGroups(context.subject, context.locks, wardrobe);
    const structuredFace = [groups.facialGeometry, groups.eyeSignature, groups.noseSignature, groups.mouthSignature].some(Boolean);
    const adultIdentity = clean(groups.identityAndBody).match(/^a\s+20-year-old\s+adult\s+[^,]*?\bwoman\b/i)?.[0] || '';
    subjects.push(join([
      lead('The subject is', structuredFace ? adultIdentity : groups.identityAndBody),
      lead('She has a', groups.facialGeometry),
      lead('Her eyes are', groups.eyeSignature),
      lead('She has a', groups.noseSignature),
      lead('Her lips are', groups.mouthSignature),
      lead('Her complexion shows', groups.skinSignature),
      lead('Her makeup uses', groups.makeup),
      lead('Her figure has', groups.body),
      lead('Her defining features are', groups.distinctiveFeatures),
      lead('Her hair is', groups.hair),
      sentence(clean(buildCharacterCardHairVariantText(context.subject, context.locks))),
      sentence(subjectPerformance(context)),
      sentence(filterCompleteLookPromptForFraming(clean(groups.accessories), context)),
      ...getStructuredValues(valuesByLabel, ['Head Accessory', 'Expression']).map(value => sentence(clean(value))),
      sentence(clean(groups.photographicDirection)),
    ]));
    if (!wardrobeText) wardrobeText = filterCompleteLookPromptForFraming(groups.outfit, context);
  } else {
    const specialOutfit = firstStructuredValue(valuesByLabel, ['Special Outfit']);
    const specialGroups = specialOutfit ? buildGptSingleSpecialOutfitGroups(specialOutfit,
      getStructuredValues(valuesByLabel, ['Outerwear']), context) : null;
    const facialSource = joinNaturalPromptValues(getStructuredValues(valuesByLabel, ['Facial Features']));
    const facialDescription = nanoBananaFacialDescription(slots.facialFeatures, facialSource);
    subjects.push(join([
      lead(sources.subjectLead, cleanGptSinglePromptText(joinNaturalPromptValues(getStructuredValues(valuesByLabel,
        ['Duo Scene Anchor', 'Subject Count', 'Reference Guidance', 'Character Identity'])))),
      lead(facialDescription !== facialSource ? 'Her facial features include' : 'Her facial features are', facialDescription),
      lead('Her skin shows', joinNaturalPromptValues(getStructuredValues(valuesByLabel, ['Skin Details']))),
      lead('Her hair is', joinNaturalPromptValues(getStructuredValues(valuesByLabel, ['Hairstyle']))),
      lead('Her hair styling has', joinNaturalPromptValues(getStructuredValues(valuesByLabel, ['Hair Styling State']))),
      lead('Her hair color is', joinNaturalPromptValues(getStructuredValues(valuesByLabel, ['Hair Color']))),
      nanoBananaExpressionSentence(joinNaturalPromptValues(getStructuredValues(valuesByLabel, ['Expression'])), lead),
      sentence(subjectPerformance(context)),
      lead('She wears', joinNaturalPromptValues(getStructuredValues(valuesByLabel, valuesByLabel.has('Subject Accessories Compact') ? ['Subject Accessories Compact'] : ['Head Accessory']))),
      lead('She has', joinNaturalPromptValues(getStructuredValues(valuesByLabel, ['Body Type']))),
      sentence(specialGroups?.hairAndBodyText),
    ]));
    if (specialGroups) wardrobeText = [specialGroups.fullOutfitText, specialGroups.headwearEyewearBagText].filter(Boolean).join(' ');
  }

  const pose = context.subject.count === 2
    ? buildGptDuoPoseAndCompositionText(valuesByLabel, context)
    : slots.poseComposer && !isNoneLikeItem(slots.poseComposer)
      ? context.projectedCanonicalPoseText || ''
      : context.compositionVisibility?.pose?.mode === 'omit' ? ''
        : filterFaceOnlyTorsoAngleText(cleanGptSinglePromptText(joinNaturalPromptValues(
          getStructuredValues(valuesByLabel, ['Action Pose', 'Special Action', 'Pose']))), context);
  const scene = join([
    sources.sceneText ? sources.sceneUsesDirectSentence ? sentence(sources.sceneText)
      : lead('The setting is', sources.sceneText) : '',
    sentence(sceneMirrorReflectionText),
  ]);
  return renderNanoBananaNarrative({
    imageType: buildImageTypePromptLine(context) || sources.imageType,
    composition, subjects,
    wardrobe: wardrobeText ? lead(sources.wardrobeLead, wardrobeText.replace(/^She wears\s+/i, '')) : '',
    pose, scene, lighting: sources.lightingText, camera: sources.cameraText,
  });
}

const FULL_BODY_CHARACTER_IMAGE_TYPE = 'Create a photorealistic character reference portrait in a single 9:16 vertical image';
const FULL_BODY_CHARACTER_LIGHTING = 'Clean even lighting with clear facial, body, fabric, and footwear readability';
const FULL_BODY_CHARACTER_CAMERA_LOOK = 'Full-body view of the subject standing naturally, centered vertical framing, complete figure visible from head to toe, both hands and both feet completely visible, comfortable space above the hair and below the shoes, natural body proportions, no crop, no hidden limbs, clean realistic character-reference photography, clear facial and garment detail, no visible text';

function renderFullBodyCharacterPrompt(promptModel, { appearanceOnly = false } = {}) {
  const {
    valuesByLabel,
    context,
    wardrobe,
  } = promptModel;
  if (context.subject?.count !== 1) return '';

  const section = (title, value) => {
    const cleaned = ensureTerminalPeriod(cleanGptSinglePromptText(value || ''));
    return cleaned ? `${title}:\n${cleaned}` : '';
  };
  const blockSection = (title, value) => {
    const cleaned = String(value || '')
      .replace(/[`*]/g, '')
      .split('\n')
      .map((line) => line.replace(/\s+/g, ' ').trim())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return cleaned ? `${title}:\n${cleaned}` : '';
  };
  const {
    subjectText,
    wardrobeText,
    subjectLead,
    wardrobeLead,
  } = buildGptPromptSectionSources(appearanceOnly
    ? new Map([...valuesByLabel].filter(([label]) => !['Expression', 'Reference Guidance'].includes(label)))
    : valuesByLabel, appearanceOnly ? { ...context, performance: null } : context, { includeBodyType: true });
  const characterProfileSubjectBlock = isCharacterProfileSubject(context.subject)
    ? buildGptFullBodyCharacterProfileSubjectBlock(context.subject, context.locks, wardrobe, appearanceOnly ? '' : subjectPerformance(context))
    : '';
  const characterProfileGroups = isCharacterProfileSubject(context.subject)
    ? buildCharacterCardProfileGroups(context.subject, context.locks, wardrobe)
    : null;
  const specialOutfitText = firstStructuredValue(valuesByLabel, ['Special Outfit']);
  const specialOutfitGroups = specialOutfitText
    ? buildGptSingleSpecialOutfitGroups(
        specialOutfitText,
        getStructuredValues(valuesByLabel, ['Outerwear']),
        context
      )
    : { hairAndBodyText: '', wardrobeText: '' };
  let resolvedSubjectText = characterProfileSubjectBlock
    || buildGptSingleFullFidelityText(subjectText);
  if (specialOutfitGroups.hairAndBodyText) {
    const baseSubjectText = characterProfileSubjectBlock
      ? resolvedSubjectText
      : `${subjectLead} ${resolvedSubjectText}`.trim();
    resolvedSubjectText = [
      baseSubjectText,
      `Hair and body details:\n${specialOutfitGroups.hairAndBodyText}`,
    ].filter(Boolean).join('\n\n');
  }
  const specialOutfitWardrobeBlock = specialOutfitGroups.wardrobeText;
  const resolvedWardrobeText = specialOutfitWardrobeBlock
    || buildGptSingleFullFidelityWardrobeText(wardrobeText)
    || characterProfileGroups?.outfit
    || '';
  const fullBodyCameraLook = /\bCAUTION\b/.test(resolvedWardrobeText)
    ? FULL_BODY_CHARACTER_CAMERA_LOOK.replace(/, no visible text$/, '')
    : FULL_BODY_CHARACTER_CAMERA_LOOK;

  const subjectSection = resolvedSubjectText
    ? characterProfileSubjectBlock || specialOutfitGroups.hairAndBodyText
      ? blockSection('Subject', resolvedSubjectText)
      : section('Subject', `${subjectLead} ${resolvedSubjectText}`)
    : '';
  const wardrobeSection = resolvedWardrobeText
    ? specialOutfitWardrobeBlock
      ? blockSection('Wardrobe', resolvedWardrobeText)
      : section('Wardrobe', `${wardrobeLead} ${resolvedWardrobeText}`)
    : '';

  if (appearanceOnly) {
    return [subjectSection.replace(/^Subject:\n/, ''), wardrobeSection.replace(/^Wardrobe:\n/, '')]
      .filter(Boolean).join('\n\n');
  }
  return [
    section('Image Type', FULL_BODY_CHARACTER_IMAGE_TYPE),
    subjectSection,
    wardrobeSection,
    section('Lighting', FULL_BODY_CHARACTER_LIGHTING),
    section('Camera Look', fullBodyCameraLook),
  ].filter(Boolean).join('\n\n');
}

function buildFixedFramingDerivedProjectedScene(sourceContext, derivedContext, preset) {
  if (sourceContext.observationCapture && preset.id === 'chest-up-portrait') return { mode: 'fullSource', locationText: captureChestScene(sourceContext.observationCapture), worldSceneText: '', sceneAccentText: '' };
  if (
    preset.fixedCompositionHandling === 'projectScene'
    && isFixedCompositionSetActive(sourceContext.fixedCompositionSet)
  ) {
    if (isCarriageFixedSet(sourceContext.fixedCompositionSet)) return Object.freeze({
      mode: 'compactSource', locationText: carriageSceneText(sourceContext.fixedCompositionSet,
        { compact: true, background: sourceContext.fixedSetBackgroundState }),
      worldSceneText: '', sceneAccentText: '',
    });
    if (isStationFixedSet(sourceContext.fixedCompositionSet)) return Object.freeze({
      mode: 'compactSource',
      locationText: stationSceneText(sourceContext.fixedCompositionSet, { compact: true }),
      worldSceneText: '', sceneAccentText: '',
    });
    const authoredScene = AI_FIXED_SET_SCENE_PHRASES[sourceContext.fixedCompositionSet.id]
      || cleanFixedSetOpeningSentence(sourceContext.fixedCompositionSet);
    const locationText = projectSceneSourceText(
      authoredScene.replace(/^The central scene is\s+/i, ''),
      'compactSource',
    );

    return Object.freeze({
      mode: 'compactSource',
      locationText,
      worldSceneText: '',
      sceneAccentText: '',
    });
  }

  // Re-project from resolved sources rather than inheriting a parent crop's
  // clause truncation. The matching renderer owns directional/compact wording.
  return buildProjectedScene(preset.preserveCaptureState ? {
    ...derivedContext,
    compositionVisibility: {
      ...derivedContext.compositionVisibility,
      scene: { ...derivedContext.compositionVisibility.scene, mode: 'fullSource' },
    },
  } : derivedContext);
}

function buildFixedFramingDerivedPromptModel({
  sourcePromptModel,
  sourceContext,
  preset,
  character,
  wardrobe,
  wardrobeColors,
  lightDirection,
  film,
}) {
  const baseDerivedContext = createFixedFramingDerivedContext(sourceContext, preset);
  if (preset.id === 'chest-up-portrait') {
    baseDerivedContext.performanceChest = true;
    baseDerivedContext.subject = projectCharacterWardrobe(baseDerivedContext.subject, sourceContext.wardrobeView);
    baseDerivedContext.compositionVisibility = retainResolvedWardrobe(baseDerivedContext.compositionVisibility);
    wardrobe = projectGestureWardrobe(wardrobe, baseDerivedContext);
    wardrobeColors = projectGestureTopColor(wardrobeColors, baseDerivedContext);
  }
  wardrobe = projectUnderbustTopFit(projectClosedOuterwearWardrobe(projectOuterwearStyling(projectTopHemOverlap(baseDerivedContext.compositionVisibility.wardrobe.retainResolved ? wardrobe : projectAudioForFraming(wardrobe, baseDerivedContext), baseDerivedContext), getCompositionVisibilityProjection(baseDerivedContext))), getCompositionVisibilityProjection(baseDerivedContext));
  wardrobe = projectTightFitTension(wardrobe, baseDerivedContext, {
    recoverCloseup: sourceContext.framing?.meta?.visibility === 'close',
  });
  wardrobe = projectShootingWardrobe(wardrobe, baseDerivedContext, preset.id === 'full-body-character');
  // 角色參考圖不帶姿勢,穿搭保留造型原句。
  if (preset.id === 'full-body-character') baseDerivedContext.accessory = null;

  if (!preset.projectResolvedSources) {
    const projectedCharacter = projectBodyTypeCharacter(character, baseDerivedContext, wardrobe);
    return {
      ...sourcePromptModel,
      ...buildStructuredPromptSections(
        baseDerivedContext,
        projectedCharacter,
        wardrobe,
        wardrobeColors,
        lightDirection,
        film,
      ),
      context: baseDerivedContext,
      character: projectedCharacter,
      wardrobe,
      wardrobeColors,
    };
  }

  const compositionVisibility = baseDerivedContext.compositionVisibility;
  const poseComposer = extractCharacterSlots(character).poseComposer;
  const projectedCanonicalPoseText = buildProjectedCanonicalPoseText(baseDerivedContext, poseComposer);
  const derivedContext = {
    ...baseDerivedContext,
    ...(isStationFixedSet(sourceContext.fixedCompositionSet)
      ? { stationFixedSceneSource: sourceContext.fixedCompositionSet } : {}),
    ...(isCarriageFixedSet(sourceContext.fixedCompositionSet)
      ? { carriageFixedSceneSource: sourceContext.fixedCompositionSet } : {}),
    subject: isCharacterProfileSubject(baseDerivedContext.subject)
      ? projectCharacterProfileSubject(baseDerivedContext.subject, compositionVisibility)
      : baseDerivedContext.subject,
    projectedCanonicalPoseText,
    projectedScene: buildFixedFramingDerivedProjectedScene(sourceContext, baseDerivedContext, preset),
  };
  const projectedCharacter = projectBodyTypeCharacter(character, derivedContext, wardrobe);

  return {
    ...sourcePromptModel,
    ...buildStructuredPromptSections(
      derivedContext,
      projectedCharacter,
      wardrobe,
      wardrobeColors,
      lightDirection,
      film,
    ),
    context: derivedContext,
    character: projectedCharacter,
    wardrobe,
    wardrobeColors,
  };
}

function renderFixedFramingDerivedPrompt(promptModel, preset, { cameraSpatial = false, sceneMirrorReflectionText = '' } = {}) {
  if (promptModel.context.subject?.count !== 1) return '';

  return renderGptPrompt(promptModel, {
    compositionSection: true,
    characterProfileWardrobeSection: true,
    wardrobeFallbackText: preset.wardrobeFallbackText || '',
    cameraSpatial,
    sceneMirrorReflectionText,
  });
}

function renderZImagePrompt(promptModel, { sceneMirrorReflectionText = '', subjectFramingText = '' } = {}) {
  const {
    context,
    character,
    wardrobe,
    wardrobeColors,
    lightDirection,
    film,
    opticalEffect,
  } = promptModel;
  const characterSlots = extractCharacterSlots(character);
  const wardrobeSlots = extractWardrobeSlots(wardrobe);
  const explicitWardrobeFitAnchors = getExplicitWardrobeFitAnchors(context, wardrobeSlots);
  const waistlineCompatibilityText = buildWaistlineCompatibilityPrompt(wardrobeSlots);
  const wardrobeLayeringLogicText = buildWardrobeLayeringLogicPrompt(wardrobeSlots);
  const specialSubjectMode = isDedicatedSpecialSubject(context.subject);
  const characterProfileMode = isCharacterProfileSubject(context.subject);
  const useCharacterIdentityAnchor = Boolean(context.characterProfilePrompt) && context.subject.count === 1 && !specialSubjectMode;
  const projectedScene = context.projectedScene || buildProjectedScene(context);
  const sceneAccentText = projectedScene.sceneAccentText;
  const importedWorldSceneArchitectureText = projectedScene.worldSceneText;
  const visibleTextSentence = buildZImageVisibleTextSentence(context.locks);
  const characterProfileTexts = characterProfileMode
    ? buildZImageCharacterProfileTexts(context, wardrobe)
    : { subject: '', wardrobe: '' };
  const singleSpecialOutfitText = context.subject.count === 1 && wardrobeSlots.specialOutfit
    ? buildVisibleSpecialOutfitPrompt(wardrobeSlots.specialOutfit, wardrobeColors.completeLookPalette, context)
    : '';
  const singleSpecialOutfitContent = singleSpecialOutfitText
    ? splitZImageSpecialOutfitContent(singleSpecialOutfitText, context)
    : { personText: '', wardrobeText: '' };
  const compositionVisibilityProjection = getCompositionVisibilityProjection(context);
  const hideWardrobeForFaceDetail = shouldHideWardrobeSectionForProjection(compositionVisibilityProjection);
  const duoWardrobeDifferentiationText = shouldAddDuoWardrobeDifferentiationPrompt(context, wardrobeSlots)
    ? DUO_WARDROBE_DIFFERENTIATION_PROMPT
    : '';
  const sentence = (value) => ensureTerminalPeriod(stripMarkdown(value || '').replace(/\s+/g, ' ').trim());
  const joinSentenceParts = (parts) => sentence(capitalizePromptLead(parts.filter(Boolean).join(', ')));
  const leadSentence = (lead, parts) => {
    const detail = parts.filter(Boolean).join(', ');
    return detail ? sentence(`${lead} ${detail}`) : '';
  };
  const skeletonMode = isSkeletonSubject(context.subject);
  const fixedCompositionSetActive = isFixedCompositionSetActive(context.fixedCompositionSet);
  const buildZImageLocationText = () => {
    if (!context.location || isNoneLikeItem(context.location)) return '';

    const locationText = skeletonMode
      ? sanitizeSkeletonPromptText(projectedScene.locationText)
      : projectedScene.locationText;
    if (!isSolidColorStudioLocation(context.location)) return locationText;

    return stripMarkdown(locationText)
      .split(/\s*,\s*/)
      .map((part) => part.trim())
      .filter(Boolean)
      .filter((part) => !/^no\b/i.test(part))
      .join(', ');
  };
  // This renderer is called for the PAGE1 main output only. Do not attach this
  // policy to shared contexts consumed by GPT, MJ or fixed-framing derivatives.
  const poseComposer = characterSlots.poseComposer;
  const anchor = getPoseComposerOption(POSE_COMPOSER_ANCHOR_OPTIONS, poseComposer?.meta?.poseAnchorId);
  const supineSurfaceLed = poseComposer?.meta?.poseBaseId === 'lying'
    && poseComposer?.meta?.poseOrientationId === 'lying-supine'
    && (anchor?.meta?.supineSurfaceLed === true || poseComposer?.meta?.supineGroundOnly === true);
  const preserveSceneIntegratedAnchor = anchor?.meta?.preserveInSceneIntegratedZ === true;
  const sceneIntegrated = context.subject.count === 1
    && !specialSubjectMode && !characterProfileMode && !useCharacterIdentityAnchor
    && !fixedCompositionSetActive && !supineSurfaceLed;
  const activeProp = PROP_OPTIONS.find(o=>isPhoneProp(o.id)&&o.id===poseComposer?.meta?.posePropId) || getPoseComposerOption(POSE_COMPOSER_PROP_OPTIONS, poseComposer?.meta?.posePropId);
  const selfieAction = getPoseComposerActiveAction(poseComposer?.meta?.poseHandId, poseComposer?.meta?.posePropId);
  const captureIsProp = isActivePoseComposerOption(activeProp);
  const captureAction = sceneIntegrated && isSelfiePoseHandOption(selfieAction)
    && compositionVisibilityProjection.pose?.mode !== 'omit'
    ? (compositionVisibilityProjection.pose?.mode === 'fullCanonical'
      ? selfieAction
      : shouldProjectPosePart(compositionVisibilityProjection, captureIsProp ? 'prop' : 'hand', { conditional: true })
        ? projectPoseComposerHand(selfieAction, compositionVisibilityProjection.bucket) : null)
    : null;
  const zOnlyPoseText = sceneIntegrated
    ? buildProjectedCanonicalPoseText(context, poseComposer, {
      omitAnchor: !preserveSceneIntegratedAnchor,
      omitHand: Boolean(captureAction) && !captureIsProp,
      omitProp: Boolean(captureAction) && captureIsProp,
    })
    : context.projectedCanonicalPoseText || '';
  const buildCharacterText = () => {
    if (characterProfileMode) {
      const specialActionText = characterSlots.specialAction && !isNoneLikeItem(characterSlots.specialAction)
        ? characterSlots.specialAction.en
        : '';
      const actionPoseText = characterSlots.actionPose && !isNoneLikeItem(characterSlots.actionPose)
        ? characterSlots.actionPose.en
        : '';
      const parts = [
        stripTerminalPromptPunctuation(characterProfileTexts.subject),
        isCharacterCardLayerSlot(wardrobeSlots.headAccessory)
          ? ''
          : cleanSubjectAccessoryPrompt(buildHeadAccessoryPrompt(wardrobeSlots.headAccessory, wardrobeColors.headAccessoryColor)),
        characterSlots.expression && !isNoneLikeItem(characterSlots.expression) ? resolvePromptVariant(characterSlots.expression, 'expression', context.subject.count) : '',
        subjectPerformance(context),
        actionPoseText,
        specialActionText,
        characterSlots.pose && !isNoneLikeItem(characterSlots.pose) ? resolvePromptVariant(characterSlots.pose, 'pose', context.subject.count) : '',
      ].filter(Boolean);
      return sentence(cleanZImageTurboInternalLanguage(parts.join(', ')));
    }

    if (specialSubjectMode) {
      const specialActionText = characterSlots.specialAction && !isNoneLikeItem(characterSlots.specialAction)
        ? (skeletonMode ? sanitizeSkeletonPromptText(characterSlots.specialAction.en) : characterSlots.specialAction.en)
        : '';
      const actionPoseText = characterSlots.actionPose && !isNoneLikeItem(characterSlots.actionPose)
        ? (skeletonMode ? sanitizeSkeletonPromptText(characterSlots.actionPose.en) : characterSlots.actionPose.en)
        : '';
      const parts = [
        skeletonMode ? sanitizeSkeletonPromptText(context.subject.en) : context.subject.en,
        buildSpecialSubjectIntegrationPrompt(context.subject),
        isAndroidSubject(context.subject) && characterSlots.hairstyle && !isNoneLikeItem(characterSlots.hairstyle) ? characterSlots.hairstyle.en : '',
        isAndroidSubject(context.subject) && characterSlots.hairStylingState && !isNoneLikeItem(characterSlots.hairStylingState) ? characterSlots.hairStylingState.en : '',
        isAndroidSubject(context.subject) && characterSlots.hairColor && !isNoneLikeItem(characterSlots.hairColor) ? characterSlots.hairColor.en : '',
        characterSlots.expression && !isNoneLikeItem(characterSlots.expression) ? (skeletonMode ? sanitizeSkeletonPromptText(resolvePromptVariant(characterSlots.expression, 'expression', context.subject.count)) : resolvePromptVariant(characterSlots.expression, 'expression', context.subject.count)) : '',
        subjectPerformance(context),
        actionPoseText,
        specialActionText,
        characterSlots.pose && !isNoneLikeItem(characterSlots.pose) ? (skeletonMode ? sanitizeSkeletonPromptText(resolvePromptVariant(characterSlots.pose, 'pose', context.subject.count)) : resolvePromptVariant(characterSlots.pose, 'pose', context.subject.count)) : '',
      ].filter(Boolean);
      return sentence(capitalizePromptLead(cleanZImageTurboInternalLanguage(parts.join(', '))));
    }

    const subjectAccessoryText = context.subject.count === 2
      ? [
          buildRoleSubjectAccessoryPrompt(wardrobeSlots, 'a'),
          buildRoleSubjectAccessoryPrompt(wardrobeSlots, 'b'),
        ].filter(Boolean).join(', ')
      : buildSubjectAccessoryPrompt({
          eyewear: wardrobeSlots.eyewear,
          eyewearColor: wardrobeSlots.eyewearColor,
          eyewearPlacement: wardrobeSlots.eyewearPlacement,
          earrings: wardrobeSlots.earrings,
          headphones: wardrobeSlots.headphones,
          faceCovering: wardrobeSlots.faceCovering,
          nosePiercing: wardrobeSlots.nosePiercing,
          lipPiercing: wardrobeSlots.lipPiercing,
          neckAccessory: wardrobeSlots.neckAccessory,
        });
    const headAccessoryText = context.subject.count === 2
      ? [
          buildHeadAccessoryPrompt(wardrobeSlots.headAccessoryA, wardrobeColors.headAccessoryAColor) ? `woman 1 wearing ${cleanSubjectAccessoryPrompt(buildHeadAccessoryPrompt(wardrobeSlots.headAccessoryA, wardrobeColors.headAccessoryAColor))}` : '',
          buildHeadAccessoryPrompt(wardrobeSlots.headAccessoryB, wardrobeColors.headAccessoryBColor) ? `woman 2 wearing ${cleanSubjectAccessoryPrompt(buildHeadAccessoryPrompt(wardrobeSlots.headAccessoryB, wardrobeColors.headAccessoryBColor))}` : '',
        ].filter(Boolean).join(', ')
      : cleanSubjectAccessoryPrompt(buildHeadAccessoryPrompt(wardrobeSlots.headAccessory, wardrobeColors.headAccessoryColor));
    // Accessory v1: Z-Image writes an ordinary single subject's accessories as their own sentence after the person chain.
    const zAccessoryList = !legacyWardrobeModifierOrder && context.subject.count === 1
      ? buildSingleSubjectAccessoryList(wardrobeSlots, wardrobeColors, { compact: true }) : '';
    const usesFixedSingleSubjectLead = context.subject.count === 1 && shouldUseFixedNormalSingleSubjectLead(context);
    const subjectBaseText = usesFixedSingleSubjectLead
      ? ordinarySingleIdentity(context) || applyDefaultEthnicity(FIXED_SINGLE_NORMAL_SUBJECT_SENTENCE, context.defaultEthnicity)
      : useCharacterIdentityAnchor
        ? `${context.subject.en} ${context.characterProfilePrompt}`
        : context.subject.en;
    const parts = [
      stripTerminalPromptPunctuation(appendSubjectAccessories(
        subjectBaseText,
        context.subject.count === 1 && !legacyWardrobeModifierOrder ? '' : subjectAccessoryText
      )),
      context.subject.count === 2
        ? [buildRoleHasPrompt(characterSlots.bodyTypeA, 'woman 1'), buildRoleHasPrompt(characterSlots.bodyTypeB, 'woman 2')].filter(Boolean).join(', ')
        : (characterSlots.bodyType && !isNoneLikeItem(characterSlots.bodyType) ? characterSlots.bodyType.en : ''),
      context.subject.count === 2
        ? [
            characterSlots.facialFeaturesA && !isNoneLikeItem(characterSlots.facialFeaturesA)
              ? `woman 1 has ${characterSlots.facialFeaturesA.en}`
              : '',
            characterSlots.facialFeaturesB && !isNoneLikeItem(characterSlots.facialFeaturesB)
              ? `woman 2 has ${characterSlots.facialFeaturesB.en}`
              : '',
          ].filter(Boolean).join(', ')
        : (!useCharacterIdentityAnchor && characterSlots.facialFeatures && !isNoneLikeItem(characterSlots.facialFeatures) ? characterSlots.facialFeatures.en : ''),
      context.subject.count === 2
        ? [
            characterSlots.hairstyleA && !isNoneLikeItem(characterSlots.hairstyleA) ? characterSlots.hairstyleA.en : '',
            characterSlots.hairStylingStateA && !isNoneLikeItem(characterSlots.hairStylingStateA) ? characterSlots.hairStylingStateA.en : '',
            characterSlots.hairColorA && !isNoneLikeItem(characterSlots.hairColorA) ? characterSlots.hairColorA.en : '',
            characterSlots.hairstyleB && !isNoneLikeItem(characterSlots.hairstyleB) ? characterSlots.hairstyleB.en : '',
            characterSlots.hairStylingStateB && !isNoneLikeItem(characterSlots.hairStylingStateB) ? characterSlots.hairStylingStateB.en : '',
            characterSlots.hairColorB && !isNoneLikeItem(characterSlots.hairColorB) ? characterSlots.hairColorB.en : '',
          ].filter(Boolean).join(', ')
        : [
            characterSlots.hairstyle && !isNoneLikeItem(characterSlots.hairstyle) ? characterSlots.hairstyle.en : '',
            characterSlots.hairStylingState && !isNoneLikeItem(characterSlots.hairStylingState) ? characterSlots.hairStylingState.en : '',
            characterSlots.hairColor && !isNoneLikeItem(characterSlots.hairColor) ? characterSlots.hairColor.en : '',
          ].filter(Boolean).join(', '),
      context.subject.count === 1 ? singleSpecialOutfitContent.personText : '',
      context.subject.count === 1 && !legacyWardrobeModifierOrder ? '' : headAccessoryText,
      context.subject.count === 2
        ? [buildRoleHasPrompt(characterSlots.skinDetailsA, 'woman 1'), buildRoleHasPrompt(characterSlots.skinDetailsB, 'woman 2')].filter(Boolean).join(', ')
        : (!useCharacterIdentityAnchor && characterSlots.skinDetails && !isNoneLikeItem(characterSlots.skinDetails) ? characterSlots.skinDetails.en : ''),
      context.subject.count === 2
        ? (characterSlots.duoExpression && !isNoneLikeItem(characterSlots.duoExpression) ? characterSlots.duoExpression.en : '')
        : (characterSlots.expression && !isNoneLikeItem(characterSlots.expression) ? resolvePromptVariant(characterSlots.expression, 'expression', context.subject.count) : ''),
      subjectPerformance(context),
      context.subject.count === 2 && characterSlots.specialAction && !isNoneLikeItem(characterSlots.specialAction) ? characterSlots.specialAction.en : '',
      context.subject.count === 2
        ? (characterSlots.duoPose && !isNoneLikeItem(characterSlots.duoPose) ? characterSlots.duoPose.en : '')
        : '',
    ].filter(Boolean);

    const text = context.subject.count === 1
      ? [sentence(parts.join(', ')), zAccessoryList ? sentence(`She wears ${zAccessoryList}`) : ''].filter(Boolean).join(' ')
      : leadSentence(buildZImageSubjectLead(context), parts);
    return context.subject.count === 1 ? compressZImageSingleSubjectText(text, context) : text;
  };
  const buildSinglePoseText = () => {
    if (context.subject.count !== 1) return '';

    const hasPoseComposer = characterSlots.poseComposer && !isNoneLikeItem(characterSlots.poseComposer);
    if (hasPoseComposer) {
      const canonicalPoseText = zOnlyPoseText;
      const sideDepthText = buildZImageTurboSidePoseDepth({
        orbit: context.orbit,
        poseHandId: characterSlots.poseComposer?.meta?.poseHandId || '',
        subjectKind: specialSubjectMode ? 'subject' : 'woman',
      });
      return [canonicalPoseText, sideDepthText].filter(Boolean).join(' ');
    }
    if (specialSubjectMode || characterProfileMode || context.compositionVisibility?.pose?.mode === 'omit') return '';

    const poseText = characterSlots.actionPose && !isNoneLikeItem(characterSlots.actionPose)
      ? characterSlots.actionPose.en
      : (characterSlots.pose && !isNoneLikeItem(characterSlots.pose) ? resolvePromptVariant(characterSlots.pose, 'pose', context.subject.count) : '');
    const parts = [
      characterSlots.actionPose && !isNoneLikeItem(characterSlots.actionPose) ? '' : characterSlots.specialAction && !isNoneLikeItem(characterSlots.specialAction) ? characterSlots.specialAction.en : '',
      poseText,
    ].filter(Boolean);

    if (parts.length === 0) return '';
    return filterZImagePoseForFraming(compressZImageSinglePoseText(parts.join(', '), context), context);
  };
  const buildWardrobeText = () => {
    const parts = [];
    const add = (value) => {
      if (value) parts.push(value);
    };
    const finish = (value) => {
      const dedupedValue = characterProfileMode && shouldImportCharacterCardWardrobeLayers(context.locks)
        ? stripCharacterCardWardrobeText(value, wardrobe)
        : value;
      const profileWardrobe = stripTerminalPromptPunctuation(characterProfileTexts.wardrobe)
        .replace(/^She wears\s+/i, '');
      const additionalWardrobe = stripTerminalPromptPunctuation(dedupedValue)
        .replace(/^She wears\s+/i, '');
      const combinedValue = characterProfileMode
        ? [profileWardrobe, additionalWardrobe].filter(Boolean).join(', ')
        : dedupedValue;
      const text = context.subject.count === 1 && !hideWardrobeForFaceDetail
        ? compressZImageSingleWardrobeText(combinedValue, context, {
          preserveFitAnchors: explicitWardrobeFitAnchors,
        })
        : combinedValue;
      return sentence(text);
    };
    if (hideWardrobeForFaceDetail) return '';
    const buildSingleOutfitPresetText = () => buildVisibleOutfitPresetPrompt(wardrobeSlots.outfitPreset, {
      legacy: wardrobeColors.outfitPresetColor,
      primary: wardrobeColors.outfitPresetPrimaryColor,
      contrast: wardrobeColors.outfitPresetContrastColor,
      lockedPalette: wardrobeColors.outfitPresetLockedPalette,
      completeLookPalette: wardrobeColors.completeLookPalette,
    }, context);
    const buildSingleOuterwearText = ({ minimalStyling = false } = {}) => buildOuterwearColoredPrompt(wardrobeSlots.outerwear, wardrobeColors.outerwearColor, {
      fit: wardrobeSlots.outerwearFit,
      pattern: wardrobeSlots.outerwearPattern,
      opening: wardrobeSlots.outerwearOpening,
      styling: wardrobeSlots.outerwearStyling,
      minimalStyling,
    });
    if (wardrobeSlots.specialOutfitA || wardrobeSlots.specialOutfitB) {
      const specialAText = buildVisibleSpecialOutfitPrompt(wardrobeSlots.specialOutfitA, wardrobeColors.completeLookPaletteA, context);
      const specialBText = buildVisibleSpecialOutfitPrompt(wardrobeSlots.specialOutfitB, wardrobeColors.completeLookPaletteB, context);
      add(specialAText ? `woman 1 wears complete special outfit: ${specialAText}` : '');
      add(specialBText ? `woman 2 wears complete special outfit: ${specialBText}` : '');
      return parts.length > 0 ? finish(parts.join(', ')) : '';
    }
    if (wardrobeSlots.specialOutfit) {
      add(singleSpecialOutfitContent.wardrobeText ? `She wears ${singleSpecialOutfitContent.wardrobeText}` : '');
      return parts.length > 0 ? finish(parts.join(', ')) : '';
    }
    const buildRoleLayerText = (role) => {
      const suffix = role === 'a' ? 'A' : 'B';
      return [
        buildRoleOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors, role),
        filterZImageWardrobeAddonForFraming(buildColoredGrokPrompt(wardrobeSlots[`legwear${suffix}`], wardrobeColors[`legwear${suffix}Color`]), context, 'legwear'),
        filterZImageWardrobeAddonForFraming(buildColoredGrokPrompt(wardrobeSlots[`shoes${suffix}`], wardrobeColors[`shoes${suffix}Color`]), context, 'shoes'),
        filterZImageWardrobeAddonForFraming(buildAccessoryPrompt(wardrobeSlots[`waistAccessory${suffix}`]), context, 'waistAccessory'),
      ].filter(Boolean).join(', ');
    };
    const buildRoleMainText = (role) => {
      const suffix = role === 'a' ? 'A' : 'B';
      const preset = wardrobeSlots[`outfitPreset${suffix}`];
      if (preset && !isNoneLikeItem(preset)) {
        return buildVisibleOutfitPresetPrompt(preset, {
          legacy: wardrobeColors[`outfitPreset${suffix}Color`],
          primary: wardrobeColors[`outfitPreset${suffix}PrimaryColor`],
          contrast: wardrobeColors[`outfitPreset${suffix}ContrastColor`],
          lockedPalette: wardrobeColors[`outfitPreset${suffix}LockedPalette`],
          completeLookPalette: wardrobeColors[`completeLookPalette${suffix}`],
        }, context);
      }

      const dressText = buildMainDressRegionalPrompt(wardrobeSlots[`dress${suffix}`], wardrobeColors[`dress${suffix}Color`], wardrobeColors[`completeLookPalette${suffix}`], wardrobeColors[`topBottomPalette${suffix}`]?.bottomColor, context);
      const outerwearFirstDressText = buildOuterwearFirstPrompt(
        dressText,
        wardrobeSlots[`outerwear${suffix}`],
        wardrobeColors[`outerwear${suffix}Color`],
        wardrobeSlots[`outerwear${suffix}Fit`],
        wardrobeSlots[`outerwear${suffix}Pattern`],
        wardrobeSlots[`outerwear${suffix}Opening`],
        wardrobeSlots[`outerwear${suffix}Styling`]
      );
      if (dressText) return outerwearFirstDressText || dressText;

      const topText = buildRoleTopWardrobePrompt(wardrobeSlots, wardrobeColors, role);
      const outerwearFirstTopText = buildOuterwearFirstPrompt(
        topText,
        wardrobeSlots[`outerwear${suffix}`],
        wardrobeColors[`outerwear${suffix}Color`],
        wardrobeSlots[`outerwear${suffix}Fit`],
        wardrobeSlots[`outerwear${suffix}Pattern`],
        wardrobeSlots[`outerwear${suffix}Opening`],
        wardrobeSlots[`outerwear${suffix}Styling`]
      );

      const fallbackOuterwearText = buildRoleOuterwearWardrobePrompt(wardrobeSlots, wardrobeColors, role);

      return [
        outerwearFirstTopText || topText || fallbackOuterwearText,
        filterZImageWardrobeAddonForFraming(buildRoleBottomWardrobePrompt(wardrobeSlots[`pants${suffix}`], wardrobeSlots, wardrobeColors, role), context, 'bottom'),
        filterZImageWardrobeAddonForFraming(buildRoleBottomWardrobePrompt(wardrobeSlots[`skirt${suffix}`], wardrobeSlots, wardrobeColors, role), context, 'bottom'),
      ].filter(Boolean).join(', ');
    };

    if (
      context.subject.count === 2 && (
        wardrobeSlots.outfitPresetA || wardrobeSlots.outfitPresetB ||
        wardrobeSlots.dressA || wardrobeSlots.dressB ||
        wardrobeSlots.topA || wardrobeSlots.topB ||
        wardrobeSlots.pantsA || wardrobeSlots.pantsB ||
        wardrobeSlots.skirtA || wardrobeSlots.skirtB
      )
    ) {
      add(buildRoleMainText('a') ? `woman 1 wears ${buildRoleMainText('a')}` : '');
      add(buildRoleMainText('b') ? `woman 2 wears ${buildRoleMainText('b')}` : '');
      add(buildRoleLayerText('a') ? `woman 1 additional styling includes ${buildRoleLayerText('a')}` : '');
      add(buildRoleLayerText('b') ? `woman 2 additional styling includes ${buildRoleLayerText('b')}` : '');
      add(buildSingleOuterwearText());
      add(filterZImageWardrobeAddonForFraming(buildColoredGrokPrompt(wardrobeSlots.legwear, wardrobeColors.legwearColor), context, 'legwear'));
      add(filterZImageWardrobeAddonForFraming(buildColoredGrokPrompt(wardrobeSlots.shoes, wardrobeColors.shoesColor), context, 'shoes'));
      add(filterZImageWardrobeAddonForFraming(buildAccessoryPrompt(wardrobeSlots.waistAccessory), context, 'waistAccessory'));
      add(duoWardrobeDifferentiationText);
    } else if (wardrobeSlots.outfitPreset) {
      const outfitPresetText = buildSingleOutfitPresetText();
      const outerwearText = buildSingleOuterwearText({ minimalStyling: true });
      const legwearText = filterZImageWardrobeAddonForFraming(buildColoredGrokPrompt(wardrobeSlots.legwear, wardrobeColors.legwearColor), context, 'legwear');
      const shoesText = filterZImageWardrobeAddonForFraming(buildColoredGrokPrompt(wardrobeSlots.shoes, wardrobeColors.shoesColor), context, 'shoes');

      if (outerwearText) {
        add(`She wears ${outerwearText}, layered over ${outfitPresetText}`);
      } else {
        add(`She wears ${outfitPresetText}`);
      }
      if (legwearText) add(legwearText);
      if (shoesText) add(shoesText);
      const waistAccessoryText = filterZImageWardrobeAddonForFraming(buildAccessoryPrompt(wardrobeSlots.waistAccessory), context, 'waistAccessory');
      if (waistAccessoryText) add(waistAccessoryText);
    } else {
      const dressText = buildMainDressRegionalPrompt(wardrobeSlots.dress, wardrobeColors.dressColor, wardrobeColors.completeLookPalette, wardrobeColors.topBottomPalette?.bottomColor, context);
      const topText = buildTopWardrobePrompt(wardrobeSlots, wardrobeColors);
      const outerwearFirstDressText = buildOuterwearFirstPrompt(
        dressText,
        wardrobeSlots.outerwear,
        wardrobeColors.outerwearColor,
        wardrobeSlots.outerwearFit,
        wardrobeSlots.outerwearPattern,
        wardrobeSlots.outerwearOpening,
        wardrobeSlots.outerwearStyling
      );
      const outerwearFirstTopText = buildOuterwearFirstPrompt(
        topText,
        wardrobeSlots.outerwear,
        wardrobeColors.outerwearColor,
        wardrobeSlots.outerwearFit,
        wardrobeSlots.outerwearPattern,
        wardrobeSlots.outerwearOpening,
        wardrobeSlots.outerwearStyling
      );
      const fallbackOuterwearText = buildSingleOuterwearText();
      const mainWardrobeText = dressText
        ? (outerwearFirstDressText || dressText)
        : (outerwearFirstTopText || topText || fallbackOuterwearText);
      const usedOuterwearInMain = Boolean(
        (dressText && outerwearFirstDressText) ||
        (!dressText && (outerwearFirstTopText || (!topText && fallbackOuterwearText)))
      );
      if (!usedOuterwearInMain) {
        add(buildSingleOuterwearText());
      }
      add(mainWardrobeText);
      if (!dressText) {
        add(filterZImageWardrobeAddonForFraming(buildBottomWardrobePrompt(wardrobeSlots.pants, wardrobeSlots, wardrobeColors), context, 'bottom'));
        add(filterZImageWardrobeAddonForFraming(buildBottomWardrobePrompt(wardrobeSlots.skirt, wardrobeSlots, wardrobeColors), context, 'bottom'));
      }
      add(filterZImageWardrobeAddonForFraming(buildColoredGrokPrompt(wardrobeSlots.legwear, wardrobeColors.legwearColor), context, 'legwear'));
      add(filterZImageWardrobeAddonForFraming(buildColoredGrokPrompt(wardrobeSlots.shoes, wardrobeColors.shoesColor), context, 'shoes'));
      add(filterZImageWardrobeAddonForFraming(buildAccessoryPrompt(wardrobeSlots.waistAccessory), context, 'waistAccessory'));
      add(waistlineCompatibilityText);
      add(wardrobeLayeringLogicText);
    }
    if (context.subject.count === 2 && !(wardrobeSlots.outfitPresetA || wardrobeSlots.outfitPresetB)) {
      add(buildRoleLayerText('a') ? `woman 1 additional styling includes ${buildRoleLayerText('a')}` : '');
      add(buildRoleLayerText('b') ? `woman 2 additional styling includes ${buildRoleLayerText('b')}` : '');
    }

    return parts.length > 0
      ? finish(parts.join(', '))
      : characterProfileMode ? characterProfileTexts.wardrobe : '';
  };
  const buildFixedSceneParagraphs = () => {
    if (!fixedCompositionSetActive) return [];

    const clean = (value) => cleanZImageTurboInternalLanguage(
      skeletonMode ? sanitizeSkeletonPromptText(value) : value
    );

    return [
      clean(isCarriageFixedSet(context.fixedCompositionSet)
        ? carriageSceneText(context.fixedCompositionSet)
        : isStationFixedSet(context.fixedCompositionSet)
        ? stationSceneText(context.fixedCompositionSet)
        : Z_IMAGE_FIXED_SET_OPENING_PARAGRAPHS[context.fixedCompositionSet.id] || buildGptFixedSetOpeningParagraph(context.fixedCompositionSet)),
      clean(buildZImageFixedSetInteractionParagraph(context)),
      visibleTextSentence,
    ].filter(Boolean);
  };
  const buildSceneText = () => {
    if (fixedCompositionSetActive) return buildFixedSceneParagraphs().join(' ');
    const sceneParts = [
      skeletonMode ? sanitizeSkeletonPromptText(importedWorldSceneArchitectureText) : compactZImageLocationText(importedWorldSceneArchitectureText),
      compactZImageLocationText(buildZImageLocationText()),
      skeletonMode ? sanitizeSkeletonPromptText(sceneAccentText) : compactZImageSourceText(sceneAccentText),
    ].filter(Boolean);

    return [
      leadSentence('The scene is', sceneParts),
      visibleTextSentence,
    ].filter(Boolean).join(' ');
  };
  const buildLightingText = () => joinSentenceParts([
    context.weatherText ? context.weatherText
    : context.lighting && !isNoneLikeItem(context.lighting)
      ? (sceneIntegrated
        ? (promptModel.ambientLightDescription
          ? renderAmbientLightDescription(promptModel.ambientLightDescription, 'z', context.angle)
          : projectZImageDirectionalSource(compactZImageAmbientLightText(context.lighting.en), context.angle))
        : compactZImageAmbientLightText(skeletonMode ? sanitizeSkeletonPromptText(context.lighting.en) : context.lighting.en))
      : '',
    lightDirection && !isNoneLikeItem(lightDirection)
      ? compactZImageSubjectLightText(skeletonMode ? sanitizeSkeletonPromptText(resolvePromptVariant(lightDirection, 'lightDirection', context.subject.count)) : resolvePromptVariant(lightDirection, 'lightDirection', context.subject.count))
      : '',
  ]);
  const buildFixedCompositionOpticsText = () => joinSentenceParts([
    fixedSetAllowsLensVariation(context.fixedCompositionSet) && context.lens && !isNoneLikeItem(context.lens)
      ? context.lens.en : '',
    context.aperture && !isNoneLikeItem(context.aperture) ? compactZImageCameraControlText(context.aperture.en) : '',
    context.shutter && !isNoneLikeItem(context.shutter) ? compactZImageCameraControlText(context.shutter.en) : '',
  ]);
  const buildCameraText = () => {
    if (fixedCompositionSetActive) return buildFixedCompositionOpticsText();

    return joinSentenceParts([
      context.lens && !isNoneLikeItem(context.lens) ? compactZImageLensText(context.lens.en) : '',
      context.aperture && !isNoneLikeItem(context.aperture) ? compactZImageCameraControlText(context.aperture.en) : '',
      context.shutter && !isNoneLikeItem(context.shutter) ? compactZImageCameraControlText(context.shutter.en) : '',
      opticalEffect && !isNoneLikeItem(opticalEffect) ? compactZImageOpticalEffectText(skeletonMode ? sanitizeSkeletonPromptText(opticalEffect.en) : opticalEffect.en) : '',
    ]);
  };
  const buildPhotographyStyleText = () => joinSentenceParts([
    context.style && !isNoneLikeItem(context.style) ? compactZImagePhotographyStyleText(skeletonMode ? sanitizeSkeletonPromptText(buildPhotographyStylePrompt(context.style)) : context.style) : '',
  ]);
  const buildRenderingText = () => joinSentenceParts([
    film && !isNoneLikeItem(film) ? compactZImageFilmText(skeletonMode ? sanitizeSkeletonPromptText(film.en) : film.en) : '',
  ]);
  const imageTypeLine = buildZImageTypePromptLine(context);
  const fullBodyCameraText = sceneIntegrated
    && compositionVisibilityProjection.bucket === COMPOSITION_VISIBILITY_BUCKETS.FULL_BODY
    ? buildZImageFullBodyCamera(context.angle, poseComposer?.meta?.poseBaseId || '')
    : '';
  const closeWormEyeText = sceneIntegrated
    ? buildCloseWormEyeText(context.angle, compositionVisibilityProjection.bucket, poseComposer?.meta?.poseBaseId || '')
    : '';
  const cameraProjectionFlags = getZImageTurboCameraProjectionFlags({
    angle: context.angle,
    orbit: context.orbit,
  });
  const baseCompositionLine = buildCompositionPromptLine(context, {
    omitAngle: context.subject.count === 1 && cameraProjectionFlags.replacesAngleDescriptor,
    omitOrbit: context.subject.count === 1 && cameraProjectionFlags.replacesOrbitDescriptor,
  });
  const compositionLine = [
    ensureTerminalPeriod(baseCompositionLine),
    context.subject.count === 1 && !isStationFixedSet(context.fixedCompositionSet) && !isCarriageFixedSet(context.fixedCompositionSet)
      ? buildZImageTurboCameraGeometry({
          angle: context.angle,
          orbit: context.orbit,
          bucket: compositionVisibilityProjection.bucket,
          subjectKind: specialSubjectMode ? 'subject' : 'woman',
          poseBaseId: characterSlots.poseComposer?.meta?.poseBaseId || '',
          angleTextOverride: headDominantCameraText(context.framing, context.angle, specialSubjectMode ? 'subject' : 'woman') || fullBodyCameraText || closeWormEyeText || null,
          useDistanceProfiles: sceneIntegrated,
        })
      : '',
    context.subject.count === 1
      ? buildPoseComposerCompositionModifier(characterSlots.poseComposer)
      : '',
    subjectFramingText,
  ].filter(Boolean).join(' ');
  const buildZImageDuoSubjectText = () => applyDefaultEthnicity('Two stunning seductive 20-year-old adult women', context.defaultEthnicity);
  const buildZImageDuoRoleSubjectText = (role) => {
    const roleTexts = buildGptDuoFullWardrobeRoleTexts(wardrobeSlots, wardrobeColors, context);
    const wardrobeText = stripTerminalPromptPunctuation(role === 'a' ? roleTexts.woman1 : roleTexts.woman2)
      .replace(/\.\s+(?=[a-z])/gi, ', ');
    const roleNumber = role === 'a' ? '1' : '2';
    const suffix = role === 'a' ? 'A' : 'B';
    const identityParts = [
      characterSlots[`bodyType${suffix}`],
      characterSlots[`facialFeatures${suffix}`],
      characterSlots[`hairstyle${suffix}`],
      characterSlots[`hairStylingState${suffix}`],
      characterSlots[`hairColor${suffix}`],
      characterSlots[`skinDetails${suffix}`],
    ].filter((item) => item && !isNoneLikeItem(item))
      .map((item) => compactZImageSourceText(item.en));
    const accessoryText = cleanGptDuoRoleSubjectPart(buildRoleSubjectAccessoryPrompt(wardrobeSlots, role), roleNumber)
      .replace(/^with\s+/i, '');
    const headAccessoryText = compactZImageSourceText(
      buildHeadAccessoryPrompt(wardrobeSlots[`headAccessory${suffix}`], wardrobeColors[`headAccessory${suffix}Color`])
    );
    const parts = [headAccessoryText, compactZImageSourceText(wardrobeText), compactZImageSourceText(accessoryText)].filter(Boolean);
    return [
      identityParts.length > 0 ? `Woman ${roleNumber} has ${identityParts.join(', ')}.` : '',
      rolePerformance(context, suffix),
      parts.length > 0 ? `She wears ${stripTerminalPromptPunctuation(parts.join(', '))}.` : '',
    ].filter(Boolean).join(' ');
  };
  const buildZImageDuoPoseText = () => [
    characterSlots.duoPose && !isNoneLikeItem(characterSlots.duoPose)
      ? compactZImageSourceText(cleanPublicDuoPromptText(characterSlots.duoPose.en)).replace(/^Two women\b/, 'two women')
      : '',
    characterSlots.duoPoseBase && !isNoneLikeItem(characterSlots.duoPoseBase)
      ? compactZImageSourceText(cleanPublicDuoPromptText(characterSlots.duoPoseBase.en))
      : '',
  ].filter(Boolean).join(', ');
  const buildZImageDuoSceneText = () => {
    const scene = [
      skeletonMode ? sanitizeSkeletonPromptText(importedWorldSceneArchitectureText) : compactZImageLocationText(importedWorldSceneArchitectureText),
      projectedScene.locationText
        ? (skeletonMode ? sanitizeSkeletonPromptText(projectedScene.locationText) : compactZImageLocationText(projectedScene.locationText))
        : '',
      skeletonMode ? sanitizeSkeletonPromptText(sceneAccentText) : compactZImageSourceText(sceneAccentText),
    ].filter(Boolean).join(', ');
    return [
      scene ? sentence(`The scene is ${scene}`) : '',
      visibleTextSentence,
    ].filter(Boolean).join(' ');
  };
  const buildZImageDuoLightingText = () => joinSentenceParts([
    context.lighting && !isNoneLikeItem(context.lighting) ? compactZImageAmbientLightText(skeletonMode ? sanitizeSkeletonPromptText(context.lighting.en) : context.lighting.en) : '',
    lightDirection && !isNoneLikeItem(lightDirection)
      ? compactZImageSubjectLightText(skeletonMode ? sanitizeSkeletonPromptText(resolvePromptVariant(lightDirection, 'lightDirection', context.subject.count)) : resolvePromptVariant(lightDirection, 'lightDirection', context.subject.count))
      : '',
  ]);
  const renderSections = (sections) => {
    const model = createZImageTurboPromptSectionModel({
      sceneIntegrated,
      sections: sections.map((section) => {
        const normalizedText = ensureTerminalPeriod(section.text);
        const isProjectedCanonicalPose = section.id === 'pose'
          && context.subject.count === 1
          && Boolean(context.projectedCanonicalPoseText)
          && stripMarkdown(section.text || '').replace(/\s+/g, ' ').trim()
            === stripMarkdown(context.projectedCanonicalPoseText).replace(/\s+/g, ' ').trim();
        return {
          ...section,
          text: section.preserveSourceLines
            ? section.text.split('\n').filter(Boolean).map((line, index) => index === 1
              ? ensureTerminalPeriod(line) // unchanged projected pose source
              : cleanZImageTurboInternalLanguage(ensureTerminalPeriod(capitalizePromptLead(line)))).join('\n')
            : isProjectedCanonicalPose
            ? normalizedText
            : cleanZImageTurboInternalLanguage(ensureTerminalPeriod(capitalizePromptLead(section.text))),
        };
      }),
    });
    if (context.writingVersions) context.writingVersions.grok = { '1.0': renderSubjectFirstZ(model.sections) };
    return model.text;
  };

  if (context.subject.count === 2 && !specialSubjectMode) {
    const roleText = [buildZImageDuoRoleSubjectText('a'), buildZImageDuoRoleSubjectText('b')]
      .filter(Boolean)
      .join(' ');
    const poseText = joinSentenceParts([
      buildGptDuoSharedExpressionText(characterSlots),
      buildZImageDuoPoseText(),
    ]);
    return renderSections([
      { id: 'imageType', text: imageTypeLine },
      { id: 'composition', text: compositionLine },
      { id: 'subject', text: buildZImageDuoSubjectText() },
      { id: 'wardrobe', text: roleText },
      { id: 'pose', text: poseText },
      { id: 'scene', text: buildZImageDuoSceneText() },
      { id: 'lighting', text: buildZImageDuoLightingText() },
      { id: 'style', text: buildPhotographyStyleText() },
      { id: 'optics', text: buildCameraText() },
      { id: 'rendering', text: buildRenderingText() },
    ]);
  }

  if (sceneIntegrated) {
    // Preserve v1 post-crop/compact reductions, then append only the
    // approved location-bound supplemental sources. Shared GPT/MJ stays intact.
    const location = appendZImageUpperScene(
      selectZImageSceneDetails(
        projectZImageDirectionalSource(compactZImageLocationText(buildZImageLocationText()), context.angle, { preserveIdentity: true }),
        context.location, context.angle,
      ),
      context.location, context.angle,
    );
    const world = projectZImageDirectionalSource(compactZImageLocationText(importedWorldSceneArchitectureText), context.angle, { preserveIdentity: true });
    const clauses = splitPromptClauses(location || world);
    const identity = clauses.shift() || '';
    const locationDetailKeys = new Set(clauses.map((clause) => clause.toLowerCase()));
    const sceneAccent = splitPromptClauses(
      projectZImageDirectionalSource(compactZImageSourceText(sceneAccentText), context.angle)
    ).filter((clause) => !locationDetailKeys.has(clause.toLowerCase())).join(', ');
    const details = [location ? world : '', clauses.join(', '), sceneAccent]
      .filter(Boolean);
    const settingText = [
      identity ? sentence(`The setting is ${[identity, ...details].join(', ')}`) : joinSentenceParts(details),
      sceneMirrorReflectionText ? sentence(sceneMirrorReflectionText) : '',
    ].filter(Boolean).join(' ');
    const poseText = buildSinglePoseText();
    const lightingText = buildLightingText();
    const handText = captureAction ? sentence(capitalizePromptLead(captureAction.en)) : '';
    // Only connect surviving sources. Empty scenes/hidden poses retain v1;
    // never infer a seat, surface, light source or replacement object.
    const onLocation = Boolean(identity && poseText);
    return renderSections([
      { id: 'imageType', text: onLocation ? zImageOnLocationImageTypeLine(imageTypeLine) : imageTypeLine },
      { id: 'composition', preserveSourceLines: onLocation, text: onLocation ? buildZImageOnLocationCapture({
        scene: settingText, pose: poseText, hand: handText, lighting: lightingText,
        hasAmbientLight: Boolean(context.lighting && !isNoneLikeItem(context.lighting)
          && stripMarkdown(context.lighting.en || '').trim()),
        composition: compositionLine, tidy: !legacyWardrobeModifierOrder,
      }) : [settingText, compositionLine, handText].filter(Boolean).join(' ') },
      { id: 'subject', text: buildCharacterText() },
      { id: 'pose', text: onLocation ? '' : poseText },
      { id: 'wardrobe', text: buildWardrobeText() },
      { id: 'scene', text: visibleTextSentence },
      { id: 'lighting', text: onLocation ? '' : lightingText },
      { id: 'style', text: buildPhotographyStyleText() },
      { id: 'optics', text: buildCameraText() },
      { id: 'rendering', text: buildRenderingText() },
    ]);
  }

  // The approved Japanese-carriage rollout relocates intact fixed-scene and
  // preset-pose sources, but does not adopt ordinary Z anchor/hand reductions.
  if (context.subject.count === 1 && !specialSubjectMode && !characterProfileMode
    && !useCharacterIdentityAnchor && !supineSurfaceLed && isCarriageFixedSet(context.fixedCompositionSet)) {
    const poseText = buildSinglePoseText();
    if (poseText) return renderSections([
      { id: 'imageType', text: zImageOnLocationImageTypeLine(imageTypeLine) },
      { id: 'composition', preserveSourceLines: true, text: buildZImageOnLocationCapture({
        scene: buildSceneText(), pose: poseText, lighting: buildLightingText(),
        sceneSharesAmbientLight: true, composition: compositionLine, tidy: !legacyWardrobeModifierOrder,
      }) },
      { id: 'subject', text: buildCharacterText() },
      { id: 'wardrobe', text: buildWardrobeText() },
      { id: 'style', text: buildPhotographyStyleText() },
      { id: 'optics', text: buildCameraText() },
      { id: 'rendering', text: buildRenderingText() },
    ]);
  }

  return renderSections([
    { id: 'imageType', text: imageTypeLine },
    { id: 'composition', text: compositionLine },
    { id: 'subject', text: buildCharacterText() },
    { id: 'wardrobe', text: buildWardrobeText() },
    { id: 'pose', text: buildSinglePoseText() },
    { id: 'scene', text: buildSceneText() },
    { id: 'lighting', text: buildLightingText() },
    { id: 'style', text: buildPhotographyStyleText() },
    { id: 'optics', text: buildCameraText() },
    { id: 'rendering', text: buildRenderingText() },
  ]);
}

function cleanAiMinimalFragment(value) {
  return stripMarkdown(value || '')
    .replace(/\s+/g, ' ')
    .replace(/^The portrait takes place\s+(?:in|inside)\s+/i, '')
    .replace(/^Treat the fixed set as the primary composition:\s*/i, '')
    .replace(/^She is\s+/i, '')
    .replace(/^world-scene architecture for the portrait:\s*/i, '')
    .replace(/^complete outfit:\s*/i, '')
    .replace(/Inspired by [^.]+,\s*/gi, '')
    .replace(/\b(?:dominant|main|secondary|contrast)\s+[^,.]*?\s+controlled by\s+[^,.]+/gi, '')
    .replace(/\bcolor controlled by\s+[^,.]+/gi, '')
    .replace(/\bpreserve selected wardrobe identity through\s+[^,.]+/gi, '')
    .replace(/\bcoordinated\s+[^,.]*?\s+styling\b/gi, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/\s+\./g, '.')
    .replace(/,\s*\./g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/,\s*$/g, '');
}

function compactAiMinimalFragment(value, limit = 4) {
  return cleanAiMinimalFragment(value)
    .replace(/[.!?]+$/g, '')
    .split(/\s*,\s*/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, limit)
    .join(', ');
}

function compactAiBodyTypeAnchorText(value) {
  const bodyTypeText = String(value || '').trim();
  if (!bodyTypeText || /^none$/i.test(bodyTypeText)) return '';
  return bodyTypeText;
}

function buildAiSingleBodyTypeAnchorText(valuesByLabel, context) {
  if (!shouldUseFixedAiSingleSubjectLead(context)) return '';
  const bodyTypeText = compactAiBodyTypeAnchorText(firstStructuredValue(valuesByLabel, ['Body Type']));
  return bodyTypeText ? ensureTerminalPeriod(bodyTypeText) : '';
}

function buildAiSingleHairAnchorText(valuesByLabel, context, { compact = false } = {}) {
  if (!shouldUseFixedAiSingleSubjectLead(context)) return '';
  const hairstyleText = firstStructuredValue(valuesByLabel, ['Hairstyle']);
  const hairStylingStateText = firstStructuredValue(valuesByLabel, ['Hair Styling State']);
  const hairColorText = firstStructuredValue(valuesByLabel, ['Hair Color']);
  const hairstyleCompactLimit = /\bChinese-inspired twin buns\b/i.test(hairstyleText)
    ? 4
    : compact
      ? 1
      : 3;
  const hairstyleAnchor = compactAiMinimalFragment(
    compressZImageSingleSubjectText(hairstyleText, context),
    hairstyleCompactLimit
  );
  const compactHairstyle = compact
    ? hairstyleAnchor.replace(/^long straight hair with full (.+)$/i, 'straight hair with $1')
    : hairstyleAnchor;
  const hairColorAnchor = compactAiMinimalFragment(
    compressZImageSingleSubjectText(hairColorText, context),
    1
  );
  const compactHairColor = compact
    ? hairColorAnchor.replace(/^soft black-tea brown hair$/i, 'black-tea brown hair')
    : hairColorAnchor;
  const hairStylingStateAnchor = compactAiMinimalFragment(
    compressZImageSingleSubjectText(hairStylingStateText, context),
    compact ? 2 : 4
  );
  const compactHairText = [compactHairstyle, hairStylingStateAnchor, compactHairColor]
    .filter((value) => value && !/^none$/i.test(value.trim()))
    .join(', ');
  return compactHairText ? ensureTerminalPeriod(compactHairText) : '';
}

function splitAiMinimalFragments(value) {
  return cleanAiMinimalFragment(value)
    .replace(/\.\s+/g, ', ')
    .split(/\s*,\s*/)
    .map((part) => part.trim().replace(/[.!?]+$/g, '').trim())
    .filter(Boolean);
}

function removeAiModelNaturalPoseDirectives(value) {
  return stripMarkdown(value || '')
    .replace(/\bLet the image model choose a clearly varied non-default physically believable body arrangement within the selected pose base with distinct weight shift limb angles torso orientation and asymmetry compatible with the wardrobe camera framing and environment\.?/gi, '')
    .replace(/\bLet the image model choose natural varied hand placement fitted to the selected body pose support contact wardrobe and camera crop without defaulting to stiff arms at the sides\.?/gi, '')
    .replace(/\bLet the image model choose a natural head angle and orientation compatible with the camera angle body orientation and selected pose\.?/gi, '')
    .replace(/\s+\./g, '.')
    .replace(/\.\s*\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitAiWardrobeFragments(value) {
  return splitAiMinimalFragments(value);
}

function withAiArticle(phrase) {
  const cleaned = cleanAiMinimalFragment(phrase);
  if (!cleaned || /^(?:a|an|the)\s+/i.test(cleaned)) return cleaned;
  return /^[aeiou]/i.test(cleaned) ? `an ${cleaned}` : `a ${cleaned}`;
}

function buildAiMappedWardrobePhrase(value) {
  const text = cleanAiMinimalFragment(value);
  if (!text) return '';

  if (/spaghetti-strap lace cotton mini dress/i.test(text)) {
    const color = text.match(/(?:^|,\s*)([a-z][a-z -]*?)\s+spaghetti-strap lace cotton mini dress\b/i)?.[1] || '';
    return withAiArticle(`${color} spaghetti-strap lace cotton mini dress`.trim());
  }

  if (/button-up shirt outfit/i.test(text) && /hot pants/i.test(text)) {
    const sleeve = /long-sleeve/i.test(text) ? 'long-sleeve' : 'short-sleeve';
    return withAiArticle(`tight ${sleeve} button-up shirt and hot pants`);
  }

  if (/button-up shirt outfit/i.test(text) && /bodycon mini skirt/i.test(text)) {
    const sleeve = /long-sleeve/i.test(text) ? 'long-sleeve' : 'short-sleeve';
    return withAiArticle(`tight ${sleeve} button-up shirt and bodycon mini skirt`);
  }

  if (/cheongsam/i.test(text)) {
    return withAiArticle([
      /embroidered|embroidery/i.test(text) ? 'embroidered' : '',
      /satin/i.test(text) ? 'satin' : '',
      /sleeveless/i.test(text) ? 'sleeveless' : '',
      'cheongsam',
      /mini/i.test(text) ? 'mini' : '',
      'outfit',
    ].filter(Boolean).join(' '));
  }

  const patterns = [
    [/BDSM|bondage|leather harness/i, 'a BDSM-inspired leather harness outfit'],
    [/nurse uniform/i, 'a nurse uniform'],
    [/flight attendant uniform/i, 'a flight attendant uniform'],
    [/doctor|medical coat|diagnosis coat/i, 'a doctor coat outfit'],
    [/secretary/i, 'a secretary skirt suit'],
    [/tailored suit|suit set|blazer.*trousers|suit trousers/i, 'a tailored suit set'],
    [/maid-inspired ruffled bikini/i, 'a maid-inspired ruffled bikini outfit'],
    [/\bmaid\b/i, 'a maid outfit'],
    [/bunny/i, 'a bunny suit'],
    [/triangle bikini|bikini swimwear|swimwear set|monokini swimsuit/i, 'bikini swimwear'],
    [/Victorian|baroque/i, 'a Victorian baroque outfit'],
    [/lolita/i, 'a lolita dress'],
    [/qipao/i, /embroidered/i.test(text) ? 'an embroidered qipao dress' : 'a qipao dress'],
    [/kimono/i, 'a kimono outfit'],
    [/yukata/i, 'a lightweight yukata'],
    [/glossy latex.*mini dress|latex mini dress|latex.*mini dress/i, 'a glossy latex mini dress'],
    [/satin.*mini dress|spaghetti-strap satin|satin slip/i, 'a satin slip mini dress'],
    [/cut-out monokini|monokini/i, 'a cut-out monokini swimsuit'],
    [/mini dress/i, 'a mini dress'],
    [/maxi dress|long dress/i, 'a long dress'],
    [/schoolgirl|sailor uniform/i, 'a schoolgirl sailor uniform'],
    [/lingerie/i, 'a lingerie outfit'],
  ];

  return patterns.find(([pattern]) => pattern.test(text))?.[1] || '';
}

function buildAiFallbackWearablePhrase(value) {
  const fallback = compactAiMinimalFragment(value, 1);
  return fallback ? withAiArticle(fallback) : '';
}

function cleanAiDressFirstPhrase(value) {
  return cleanAiMinimalFragment(value)
    .replace(/\bone-piece\s+(?=(?:bodycon|short|long|mini|maxi|fitted|flowing|tailored|dress|gown|swimsuit|monokini)\b)/gi, '')
    .replace(/\bshort mini\b/gi, 'mini')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildAiDressPhrase(value) {
  const firstDressFragment = splitAiWardrobeFragments(value)
    .map((part) => cleanAiDressFirstPhrase(part))
    .find((part) => part && getAiGarmentRole(part) === 'dress');

  return firstDressFragment || '';
}

function isAiAccessoryFragment(fragment) {
  return /\b(?:bag|clutch|tote|sunglasses|glasses|eyeglasses|blindfold|eye covering|earrings?|necklace|bracelets?|rings?|choker|watch|headscarf|bandana|cap|hat|beret|hair clip|tattoo|earphones?|headphones?|pendant|wallet chain|shoulder strap|belt)\b/i.test(fragment);
}

function isAiClothingCoreFragment(fragment) {
  return /\b(?:top|shirt|tee|t-shirt|camisole|blouse|jacket|coat|cardigan|dress|skirt|shorts|pants|sweatpants|jeans|trousers|leggings|panties|bottoms|boots|shoes|sandals|loafers|sneakers|socks|tights|stockings|pantyhose|leg warmers|bikini|swimsuit|corset|bra|harness|bodysuit|hood|hoodie|sweater|vest|blazer|uniform|yukata|qipao|cheongsam|kimono|cape|cloak|gown)\b/i.test(fragment);
}

function getAiGarmentRole(fragment) {
  if (/\b(?:jacket|coat|cardigan|blazer|cape|cloak)\b/i.test(fragment)) return 'outerwear';
  if (/\b(?:dress|gown|yukata|qipao|cheongsam|kimono|swimsuit|monokini|bodysuit)\b/i.test(fragment)) return 'dress';
  if (/\b(?:shorts|hot pants|pants|sweatpants|jeans|trousers|skirt|leggings|panties|bottoms)\b/i.test(fragment)) return 'bottom';
  if (/\b(?:socks|tights|stockings|leg warmers|pantyhose)\b/i.test(fragment)) return 'legwear';
  if (/\b(?:boots|shoes|sandals|loafers|sneakers|heels|pumps|mary jane)\b/i.test(fragment)) return 'shoes';
  if (/\b(?:top|shirt|tee|t-shirt|camisole|blouse|bikini|corset|bra|harness|hoodie|sweater|vest|jersey|uniform)\b/i.test(fragment)) return 'top';
  return '';
}

function isAiGarmentControlFragment(fragment) {
  return /^(?:top hem|top length|top worn|outerwear worn|front panels|low-rise waistband|high-rise waistband|tight body-skimming|fitted lower-body|loose lower-body|legwear stays|long bottom)\b/i.test(fragment);
}

function selectAiDistinctGarmentFragments(value, limit = 3) {
  const picked = [];
  const pickedRoles = new Set();

  for (const fragment of splitAiWardrobeFragments(value)) {
    if (!isAiClothingCoreFragment(fragment) || isAiAccessoryFragment(fragment) || isAiGarmentControlFragment(fragment)) continue;
    const role = getAiGarmentRole(fragment);
    if (!role || pickedRoles.has(role)) continue;
    picked.push(fragment);
    pickedRoles.add(role);
    if (picked.length >= limit) break;
  }

  return picked;
}

function buildAiCompleteLookGarmentPhrase(value) {
  const fragments = selectAiDistinctGarmentFragments(value, 4);
  return fragments.length > 0 ? withAiArticle(joinNaturalList(fragments)) : '';
}

function buildAiSpecialOutfitPhrase(value) {
  const fragments = splitAiWardrobeFragments(value);
  if (fragments.length === 0) return '';

  const styleFragment = fragments.find((part) => /\b(?:look|styling|outfit)\b/i.test(part) && !isAiClothingCoreFragment(part)) || fragments[0];
  const stylePhrase = withAiArticle(
    styleFragment
      .replace(/\b(?:look|styling)\b/gi, 'outfit')
      .replace(/\boutfit outfit\b/gi, 'outfit')
  );
  const clothingFragments = fragments
    .filter((part) => part !== styleFragment)
    .filter((part) => isAiClothingCoreFragment(part) && !isAiAccessoryFragment(part))
    .slice(0, 4);

  if (clothingFragments.length === 0) return stylePhrase;
  return `${stylePhrase} with ${joinNaturalList(clothingFragments)}`;
}

function buildAiSeparateStylePhrase(value) {
  const text = cleanAiMinimalFragment(value);
  if (!text) return '';
  const coreFragments = selectAiDistinctGarmentFragments(value, 3);
  const withCoreGarments = (stylePhrase) => (
    coreFragments.length > 0 ? `${stylePhrase} with ${joinNaturalList(coreFragments)}` : stylePhrase
  );

  if (/bikini|swimwear/i.test(text) && /denim shorts|denim micro shorts|denim mini skirt|denim skirt/i.test(text)) {
    return 'a summer bikini-and-denim look';
  }
  if (/triangle bikini top/i.test(text) && /side-tie bikini bottoms/i.test(text)) {
    const topColor = text.match(/(?:^|,\s*)([a-z][a-z -]*?)\s+triangle bikini top\b/i)?.[1] || '';
    const bottomColor = text.match(/(?:^|,\s*)([a-z][a-z -]*?)\s+low-rise side-tie bikini bottoms\b/i)?.[1] || '';
    const topPhrase = `${topColor} triangle bikini top`.trim();
    const bottomPhrase = `${bottomColor ? `low-rise ${bottomColor} ` : 'low-rise '}side-tie bikini bottoms`;
    return `${withAiArticle(topPhrase)} and ${bottomPhrase}`;
  }
  if (/punk|tartan|graffiti|leather jacket|fishnet|stud/i.test(text)) return withCoreGarments('a punk streetwear look');
  if (/gothic|corset|black sheer/i.test(text) || (/lace/i.test(text) && /\b(?:street|punk|jacket|boots|fishnet|slouchy)\b/i.test(text))) return withCoreGarments('a gothic lace street look');
  if (/jersey|sport|athletic|track jacket|sneakers|running/i.test(text)) return withCoreGarments('a sporty athleisure look');
  if (/blazer|suit|button-down shirt|blouse/i.test(text) && /trousers|pants|skirt/i.test(text)) return withCoreGarments('office casual separates');
  if (/denim|jeans/i.test(text) && /camisole|tank top|cropped|tee|t-shirt/i.test(text)) return withCoreGarments('a Y2K denim casual look');

  return coreFragments.length > 0 ? joinNaturalList(coreFragments) : '';
}

function buildAiCharacterProfileWardrobePhrase(subject, locks = {}) {
  if (!isCharacterProfileSubject(subject)) return '';
  if (shouldImportCharacterCardWardrobeLayers(locks)) return '';

  const text = cleanAiMinimalFragment(subject?.en || '');
  const signatureMatch = text.match(/\bsignature outfit locked as\s+(.+?)(?:,\s*contemporary street-fashion photographic realism|$)/i);
  const signatureText = signatureMatch?.[1] || '';
  const fragments = splitAiWardrobeFragments(signatureText)
    .filter((part) => isAiClothingCoreFragment(part) || /shoulder bag|bare feet|barefoot/i.test(part))
    .slice(0, 5);

  return fragments.length > 0 ? `wearing ${joinNaturalList(fragments)}` : '';
}

const AI_CHARACTER_CARD_SELECTED_WARDROBE_LABELS = [
  'Outerwear',
  'Dress',
  'Top',
  'Pants',
  'Skirt',
  'Legwear',
  'Shoes',
  'Head Accessory',
  'Waist Accessory',
];

const AI_CHARACTER_CARD_DIRECT_ACCESSORY_LAYERS = new Set([
  'wristAccessory',
  'ring',
  'waistAccessory',
]);

function uniqueAiWardrobeValues(values) {
  const seen = new Set();
  return values
    .map((value) => cleanAiMinimalFragment(value))
    .filter(Boolean)
    .filter((value) => {
      const key = value.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function dedupeAiLowerCropBoundary(value) {
  const source = compactAiSourceText(value);
  const boundaryPattern = /\s+at the lower crop edge/gi;
  const matches = [...source.matchAll(boundaryPattern)];
  if (matches.length <= 1) return source;

  const finalBoundaryIndex = matches.at(-1).index;
  return source
    .replace(boundaryPattern, (match, offset) => (offset === finalBoundaryIndex ? match : ''))
    .replace(/\s+,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function stripAiUpperCropBoundaryText(value, context) {
  const projection = getCompositionVisibilityProjection(context);
  if (!isUpperCropVisibilityBucket(projection.bucket)) return value;

  return String(value || '')
    .replace(/\b(?:top|front) hem (?:tucked|tucks)\s+(?:neatly\s+)?into the (?:low-rise\s+)?bottoms?\b/gi, '')
    .replace(/\btop properly tucked into the low-rise waistband with a natural low-rise proportion\b/gi, '')
    .replace(/\btop hem (?:overlaps|worn naturally loose over) the (?:low-rise )?waistband(?:, long untucked length covering the abdomen)?\b/gi, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/\s+\./g, '.')
    .replace(/,\s*\./g, '.')
    .replace(/^\s*,\s*|\s*,\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function getAiCharacterCardDirectAccessoryValues(wardrobe) {
  if (!Array.isArray(wardrobe)) return [];
  return wardrobe
    .filter((item) => AI_CHARACTER_CARD_DIRECT_ACCESSORY_LAYERS.has(item?.meta?.characterCardLayer))
    .map((item) => buildAccessoryPrompt(item));
}

function firstStructuredValue(valuesByLabel, labels) {
  return getStructuredValues(valuesByLabel, labels)[0] || '';
}

function shouldUseFixedNormalSingleSubjectLead(context) {
  return context.subject?.count === 1
    && !isSpecialSubject(context.subject)
    && !isCharacterProfileSubject(context.subject)
    && !context.subject?.reference
    && !context.referencePersonPreview;
}

function shouldUseFixedAiSingleSubjectLead(context) {
  return shouldUseFixedNormalSingleSubjectLead(context);
}

function buildAiSingleSubjectLead(context) {
  return shouldUseFixedAiSingleSubjectLead(context)
    ? applyDefaultEthnicity(FIXED_SINGLE_NORMAL_SUBJECT_SENTENCE, context.defaultEthnicity)
    : '';
}

function compactAiEyewearAccessoryText(eyewear, color = null, placement = null) {
  if (eyewear?.eyewearPlacementMode === 'fixed-face') {
    return cleanAiMinimalFragment(buildEyewearPrompt(eyewear, color, null));
  }

  const frameText = cleanAiMinimalFragment(buildAccessoryPrompt(eyewear))
    .replace(/\bbold thick-frame glasses\b/gi, 'bold-frame glasses');
  if (!frameText || /^no eyewear\b/i.test(frameText)) return '';

  const colorText = cleanAiMinimalFragment(buildAccessoryPrompt(color))
    .replace(/^no specified eyewear frame color$/i, '')
    .replace(/\s+frame$/i, '')
    .trim();
  const placementText = /resting on top of the head/i.test(buildAccessoryPrompt(placement))
    ? 'resting on top of the head'
    : '';

  return [colorText, frameText, placementText].filter(Boolean).join(' ');
}

function compactAiHeadAccessoryText(headAccessory, color = null) {
  const base = buildAccessoryPrompt(headAccessory);
  const declaredTarget = normalizeWardrobePromptText(headAccessory?.headAccessoryColorTarget);
  const inferredTarget = base.match(/\b(?:red|bright red|dark red|blue|black|white)\s+velvet crown body\b/i)?.[0] || '';
  const target = declaredTarget || inferredTarget;
  const targetedText = target && color && !isNoneLikeItem(color)
    ? base.replace(
        new RegExp(escapeRegExpPattern(target), 'i'),
        composeWearableColorPrompt(stripHeadAccessoryColorTerms(target), color, { placement: 'inline' }),
      )
    : '';
  const text = cleanAiMinimalFragment(targetedText || buildHeadAccessoryPrompt(headAccessory, color));
  if (!text || /^(?:no|none)\b/i.test(text)) return '';
  if (/\b(?:headphones?|earphones?)\b/i.test(text)) return text.split(/\s*,\s*/)[0] || '';
  if (/\b(?:face masks?|respirators?|gas masks?)\b/i.test(text)) return text;
  if (/\bcrown\b/i.test(text)) return text;
  return text.split(/\s*,\s*/).slice(0, 3).join(', ').trim();
}

function compactAiSelectedAccessoryText(item, role = '') {
  let text = cleanAiMinimalFragment(buildAccessoryPrompt(item));
  if (!text || /^(?:no|none)\b/i.test(text)) return '';

  if (role === 'earrings') {
    return text
      .replace(/\b(single|pair of)\s+/gi, '')
      .replace(/\bearring detail\b/gi, 'earrings')
      .replace(/\b(earring)\b(?!s)/gi, '$1s')
      .replace(/,\s*(?:subtle|understated|delicate|soft)\s+[^,.;]+(?:accent|styling)$/i, '')
      .replace(/\s*,\s*,+/g, ', ')
      .trim();
  }

  if (role === 'neckAccessory') {
    return text
      .replace(/\bnecklace detail\b/gi, 'necklace')
      .replace(/\bchoker detail\b/gi, 'choker')
      .replace(/\bcollar detail\b/gi, 'collar')
      .replace(/\s+worn around the base of the neck at collarbone level/gi, '')
      .replace(/,\s*(?:subtle|understated|delicate|soft)\s+[^,.;]+(?:accent|jewelry|neck accent|accessory)$/i, '')
      .replace(/\s*,\s*,+/g, ', ')
      .trim();
  }

  if (role === 'waistAccessory') {
    return text
      .replace(/\bwaist accessory\b/gi, '')
      .replace(/,\s*sparkling butterfly centerpiece with delicate body-chain strands draped across the exposed waist and upper hips/gi, ', two fine silver strands with multiple small rhinestone butterfly charms spaced across the low waist and upper hips')
      .replace(/,\s*two delicate silver strands draped at slightly different heights,\s*with multiple small rhinestone butterfly charms spaced across the low waist and upper hips/gi, ', two fine strands with multiple small rhinestone butterfly charms spaced across the low waist and upper hips')
      .replace(/\s+worn loosely around hips/gi, '')
      .replace(/\s+worn above low-rise bottoms/gi, '')
      .replace(/,\s*jewelry-like(?: waist accessory)?$/i, '')
      .replace(/,\s*delicate jewelry around the waist and (?:upper )?hips$/i, '')
      .replace(/,\s*subtle sparkling jewelry worn around the waist and upper hips$/i, '')
      .replace(/\s*,\s*,+/g, ', ')
      .trim();
  }

  return text;
}

function buildAiRoleFaceAccessoryText(wardrobeSlots, role = null) {
  if (!wardrobeSlots) return '';
  const suffix = role === 'a' ? 'A' : role === 'b' ? 'B' : '';
  const roleSlotKey = (name) => {
    if (!suffix) return name;
    if (name === 'eyewearPlacement') return `eyewear${suffix}Placement`;
    return `${name}${suffix}`;
  };
  const slot = (name) => suffix
    ? wardrobeSlots[roleSlotKey(name)] || wardrobeSlots[name]
    : wardrobeSlots[name];
  return uniqueAiWardrobeValues([
    compactAiEyewearAccessoryText(
      slot('eyewear'),
      slot('eyewearColor'),
      suffix ? slot('eyewearPlacement') : wardrobeSlots.eyewearPlacement,
    ),
    compactAiSelectedAccessoryText(slot('earrings'), 'earrings'),
    /有線耳機/.test(slot('headphones')?.zh || '')
      ? compactAiSelectedAccessoryText(slot('headphones'), 'headphones')
      : compactAiHeadAccessoryText(slot('headphones')),
    compactAiSelectedAccessoryText(slot('faceCovering'), 'faceCovering'),
    compactAiSelectedAccessoryText(slot('nosePiercing'), 'nosePiercing'),
    compactAiSelectedAccessoryText(slot('lipPiercing'), 'lipPiercing'),
    compactAiSelectedAccessoryText(slot('neckAccessory'), 'neckAccessory'),
  ]).join(', ');
}

function buildAiSingleSubjectAccessoryParts(context, wardrobe) {
  if (!shouldUseFixedAiSingleSubjectLead(context) || !Array.isArray(wardrobe)) {
    return { eyewearText: '', headAudioText: '' };
  }

  const wardrobeSlots = extractWardrobeSlots(wardrobe);

  return {
    eyewearText: compactAiEyewearAccessoryText(
      wardrobeSlots.eyewear,
      wardrobeSlots.eyewearColor,
      wardrobeSlots.eyewearPlacement
    ),
    headAudioText: compactAiHeadAccessoryText(wardrobeSlots.headAccessory),
  };
}

function buildAiSingleSubjectPromptText({
  imageTypeLead = '',
  subjectPart,
  eyewearText,
  headAudioText,
  wardrobePart,
  posePart,
  scenePart,
  lightingPart,
  moodTail,
}) {
  const subjectOpening = imageTypeLead
    ? `${capitalizePromptLead(imageTypeLead)} of ${subjectPart.replace(/^A\b/, 'a')}`
    : subjectPart;
  const openingText = [
    subjectOpening,
    eyewearText ? `with ${eyewearText}.` : '',
  ].filter(Boolean).join(' ');
  const wardrobeLead = headAudioText
    ? wardrobePart
      ? `${headAudioText}, ${wardrobePart}`
      : headAudioText
    : wardrobePart;
  const bodyText = [wardrobeLead, posePart, scenePart, lightingPart].filter(Boolean).join(', ');
  const coreText = [openingText, bodyText].filter(Boolean).join(bodyText ? ' ' : '');
  const fullText = moodTail ? `${coreText}${bodyText ? ', ' : ' '}${moodTail}` : coreText;

  return ensureTerminalPeriod(fullText);
}

function buildAiMinimalSubjectLead(valuesByLabel, context, wardrobe = null) {
  const subjectText = firstStructuredValue(valuesByLabel, ['Subject Count', 'Reference Guidance']);
  if (isCharacterProfileSubject(context.subject)) {
    const wardrobeSlots = wardrobe ? extractWardrobeSlots(wardrobe) : null;
    const profileGroups = buildCharacterCardProfileGroups(context.subject, context.locks, wardrobe);
    const variantText = buildCharacterCardHairVariantText(context.subject, context.locks);
    const subjectAccessoryText = wardrobeSlots
      ? buildSubjectAccessoryPrompt({
          eyewear: wardrobeSlots.eyewear,
          eyewearColor: wardrobeSlots.eyewearColor,
          eyewearPlacement: wardrobeSlots.eyewearPlacement,
          earrings: wardrobeSlots.earrings,
          headphones: wardrobeSlots.headphones,
          faceCovering: wardrobeSlots.faceCovering,
          nosePiercing: wardrobeSlots.nosePiercing,
          lipPiercing: wardrobeSlots.lipPiercing,
          neckAccessory: wardrobeSlots.neckAccessory,
        })
      : '';
    const baseText = compactAiMinimalFragment(
      subjectText || profileGroups.identityAndBody || buildCharacterCardSubjectPrompt(context.subject, context.locks, context, wardrobe),
      5
    );
    const distinctiveFeatureText = compactAiMinimalFragment(profileGroups.distinctiveFeatures, 4);
    const baseHairText = compactAiMinimalFragment(profileGroups.hair, 3);
    const parts = [
      baseText,
      distinctiveFeatureText,
      baseHairText,
      variantText,
      subjectAccessoryText,
    ].filter(Boolean);
    return parts.length > 0 ? `A moody film still of ${parts.join(', ')}` : 'A moody film still';
  }

  if (isSpecialSubject(context.subject)) {
    const cleaned = compactAiMinimalFragment(subjectText || context.subject?.en, 3);
    return cleaned ? `A moody film still of ${cleaned}` : 'A moody film still';
  }

  if (context.subject?.reference) {
    return 'A seductive stunning woman matching the attached reference person';
  }

  const singleSubjectLead = buildAiSingleSubjectLead(context);
  if (singleSubjectLead) {
    return [
      singleSubjectLead,
      buildAiSingleBodyTypeAnchorText(valuesByLabel, context),
      buildAiSingleHairAnchorText(valuesByLabel, context),
    ]
      .filter(Boolean)
      .join(' ');
  }

  return applyDefaultEthnicity(context.subject?.count === 2
    ? 'Two seductive stunning 20-year-old adult women'
    : 'A seductive stunning 20-year-old adult woman', context.defaultEthnicity);
}

function buildAiMinimalWardrobeClause(valuesByLabel, context, wardrobe = null) {
  const characterProfileWardrobe = buildAiCharacterProfileWardrobePhrase(context.subject, context.locks);
  if (characterProfileWardrobe) return characterProfileWardrobe;

  if (isCharacterProfileSubject(context.subject) && shouldImportCharacterCardWardrobeLayers(context.locks)) {
    const wardrobeText = uniqueAiWardrobeValues([
      ...getStructuredValues(valuesByLabel, AI_CHARACTER_CARD_SELECTED_WARDROBE_LABELS),
      ...getAiCharacterCardDirectAccessoryValues(wardrobe),
    ]).join(', ');
    return wardrobeText ? `wearing ${wardrobeText}` : '';
  }

  const roleSpecialA = firstStructuredValue(valuesByLabel, ['Woman 1 Special Outfit']);
  const roleSpecialB = firstStructuredValue(valuesByLabel, ['Woman 2 Special Outfit']);
  const rolePresetA = firstStructuredValue(valuesByLabel, ['Woman 1 Outfit Preset']);
  const rolePresetB = firstStructuredValue(valuesByLabel, ['Woman 2 Outfit Preset']);
  const roleAPhrase = buildAiSpecialOutfitPhrase(roleSpecialA) || buildAiMappedWardrobePhrase(rolePresetA) || compactAiMinimalFragment(rolePresetA, 2);
  const roleBPhrase = buildAiSpecialOutfitPhrase(roleSpecialB) || buildAiMappedWardrobePhrase(rolePresetB) || compactAiMinimalFragment(rolePresetB, 2);

  if (roleAPhrase || roleBPhrase) {
    const duoParts = [
      roleAPhrase ? `one wearing ${roleAPhrase}` : '',
      roleBPhrase ? `the other wearing ${roleBPhrase}` : '',
    ].filter(Boolean);
    return `with ${duoParts.join(' and ')}`;
  }

  const duoSceneAnchor = firstStructuredValue(valuesByLabel, ['Duo Scene Anchor']);
  if (duoSceneAnchor) {
    const sceneAnchor = compactAiMinimalFragment(firstStructuredValue(valuesByLabel, ['Location']), 1);
    const woman1Token = 'woman 1 wears ';
    const woman2Token = 'woman 2 wears ';
    const woman1Start = duoSceneAnchor.toLowerCase().indexOf(woman1Token);
    const woman2Start = duoSceneAnchor.toLowerCase().indexOf(woman2Token);
    const roleAWear = woman1Start !== -1 && woman2Start !== -1
      ? duoSceneAnchor.slice(woman1Start + woman1Token.length, woman2Start).replace(/,\s*$/g, '')
      : '';
    let roleBWear = woman2Start !== -1
      ? duoSceneAnchor.slice(woman2Start + woman2Token.length)
      : '';
    if (roleBWear && sceneAnchor) {
      const sceneIndex = roleBWear.toLowerCase().indexOf(` in ${sceneAnchor.toLowerCase()}`);
      if (sceneIndex !== -1) roleBWear = roleBWear.slice(0, sceneIndex);
    }
    roleBWear = roleBWear.replace(/,\s*outfit-visible editorial duo composition.*$/i, '');
    const anchorRoleAPhrase = buildAiMappedWardrobePhrase(roleAWear) || buildAiSeparateStylePhrase(roleAWear) || compactAiMinimalFragment(roleAWear, 2);
    const anchorRoleBPhrase = buildAiMappedWardrobePhrase(roleBWear) || buildAiSeparateStylePhrase(roleBWear) || compactAiMinimalFragment(roleBWear, 2);
    const anchorParts = [
      anchorRoleAPhrase ? `one wearing ${anchorRoleAPhrase}` : '',
      anchorRoleBPhrase ? `the other wearing ${anchorRoleBPhrase}` : '',
    ].filter(Boolean);
    if (anchorParts.length > 0) return `with ${anchorParts.join(' and ')}`;
  }

  const specialOutfitPhrase = buildAiSpecialOutfitPhrase(firstStructuredValue(valuesByLabel, ['Special Outfit']));
  if (specialOutfitPhrase) return `wearing ${specialOutfitPhrase}`;

  const outfitPresetValue = firstStructuredValue(valuesByLabel, ['Outfit Preset']);
  const outfitPresetPhrase = buildAiMappedWardrobePhrase(outfitPresetValue)
    || buildAiCompleteLookGarmentPhrase(outfitPresetValue)
    || buildAiFallbackWearablePhrase(outfitPresetValue);
  if (outfitPresetPhrase) return `wearing ${outfitPresetPhrase}`;

  const dressValue = firstStructuredValue(valuesByLabel, ['Dress']);
  const dressPhrase = buildAiDressPhrase(dressValue) || buildAiMappedWardrobePhrase(dressValue) || buildAiFallbackWearablePhrase(dressValue);
  if (dressPhrase) return `wearing ${dressPhrase}`;

  const wardrobeValues = getStructuredValues(valuesByLabel, [
    'Outerwear',
    'Top',
    'Pants',
    'Skirt',
    'Legwear',
    'Shoes',
    'Duo Wardrobe',
  ]);
  const separateStylePhrase = buildAiSeparateStylePhrase(wardrobeValues.join(', '));
  if (separateStylePhrase) return `wearing ${separateStylePhrase}`;

  const wardrobePhrase = compactAiMinimalFragment(wardrobeValues.join(', '), context.subject?.count === 2 ? 6 : 5);

  return wardrobePhrase ? `wearing ${wardrobePhrase}` : '';
}

function buildAiMinimalPoseClause(valuesByLabel, context) {
  const faceCloseupPhrase = isFaceOnlyCloseupFramingItem(context?.framing)
    ? 'tight face close-up, face fills the frame'
    : '';
  const joinAiPoseParts = (...parts) => parts.filter(Boolean).join(', ');
  const actionPoseText = firstStructuredValue(valuesByLabel, ['Action Pose']);
  if (actionPoseText) {
    const cleanedActionPoseText = stripTerminalPromptPunctuation(actionPoseText);
    const actionPoseCard = getActiveActionPoseCard(context);
    const guardSourceText = [cleanedActionPoseText, actionPoseCard?.negativePoseGuard].filter(Boolean).join(', ');
    const guardText = [
      /not violent/i.test(guardSourceText) ? 'not violent' : '',
      /not martial arts/i.test(guardSourceText) ? 'not martial arts' : '',
      /not threatening/i.test(guardSourceText) ? 'not threatening' : '',
      /not a punch/i.test(guardSourceText) ? 'not a punch' : '',
      /not a dance stretch/i.test(guardSourceText) ? 'not a dance stretch' : '',
      /not a dance pose|not a dance move/i.test(guardSourceText) ? 'not a dance pose' : '',
      /not a yoga pose|not yoga/i.test(guardSourceText) ? 'not a yoga pose' : '',
      /not a high-leg flexibility display/i.test(guardSourceText) ? 'not a high-leg flexibility display' : '',
      /not glamour posing/i.test(guardSourceText) ? 'not glamour posing' : '',
      /not seductive floor pose/i.test(guardSourceText) ? 'not seductive floor pose' : '',
      /not symmetrical studio sitting pose/i.test(guardSourceText) ? 'not symmetrical studio sitting pose' : '',
      /do not make the cats aggressive or surreal/i.test(guardSourceText) ? 'do not make the cats aggressive or surreal' : '',
    ].filter(Boolean).join(', ');
    const coreAction = (cleanedActionPoseText.match(/[^.!?]+[.!?]?/g) || [cleanedActionPoseText])
      .map((sentence) => sentence.trim())
      .filter(Boolean)
      .slice(0, 3)
      .join(' ')
      .replace(/^She\s+is\s+/i, '')
      .replace(/^She\s+/i, '')
      .trim();
    return joinAiPoseParts(faceCloseupPhrase, guardText ? `${coreAction}, ${guardText}` : coreAction);
  }

  const rawPoseText = firstStructuredValue(valuesByLabel, [
    'Special Action',
    context.subject?.count === 2 ? 'Duo Layout' : 'Pose',
  ]);
  const poseText = removeAiModelNaturalPoseDirectives(rawPoseText);
  const posePhrase = compactAiMinimalFragment(poseText, context.subject?.count === 2 ? 3 : 8)
    .replace(/^two women\s+(?:in\s+)?/i, '')
    .replace(/^both women\s+(?:in\s+)?/i, '')
    .trim();
  const naturalSinglePosePhrase = context.subject?.count === 1
    ? posePhrase
      .replace(/^sitting with natural seated arrangement;\s*head naturally facing the camera$/i, 'sitting naturally and facing the camera')
      .replace(/^sitting with natural seated arrangement\b/i, 'sitting naturally')
      .replace(/;\s*head naturally facing the camera\b/i, ' and facing the camera')
      .replace(/^standing pose with\b/i, 'standing with')
      .trim()
    : posePhrase;

  if (!posePhrase) return faceCloseupPhrase || (context.subject?.count === 2 ? 'pose for a photoshoot' : 'poses for a photoshoot');
  if (context.subject?.count !== 2 && /^She is\b/i.test(stripMarkdown(poseText || '').trim())) {
    return joinAiPoseParts(faceCloseupPhrase, naturalSinglePosePhrase);
  }
  if (/^(standing|sitting|kneeling|squatting|lying|walking|holding|leaning|crouching|adjusting|looking|gazing)\b/i.test(naturalSinglePosePhrase)) {
    return joinAiPoseParts(faceCloseupPhrase, naturalSinglePosePhrase);
  }

  return joinAiPoseParts(faceCloseupPhrase, `posing with ${naturalSinglePosePhrase}`);
}

function buildAiMinimalSceneClause(valuesByLabel, context = {}) {
  if (isFixedCompositionSetActive(context.fixedCompositionSet)) {
    return buildAiFixedCompositionSceneClause(context);
  }

  const fixedSetValues = [
    compactAiMinimalFragment(firstStructuredValue(valuesByLabel, ['Fixed Composition Set']), 5),
    compactAiMinimalFragment(firstStructuredValue(valuesByLabel, ['Fixed Set Position']), 2),
    compactAiMinimalFragment(firstStructuredValue(valuesByLabel, ['Fixed Set Background State']), 2),
    compactAiMinimalFragment(firstStructuredValue(valuesByLabel, ['Fixed Set Capture Mode']), 3),
    compactAiMinimalFragment(firstStructuredValue(valuesByLabel, ['Fixed Set Performance State']), 2),
    compactAiMinimalFragment(firstStructuredValue(valuesByLabel, ['Fixed Set Integrity']), 3),
  ].filter(Boolean);
  const sceneText = fixedSetValues.length > 0
    ? fixedSetValues.join(', ')
    : firstStructuredValue(valuesByLabel, [
        'World Scene Architecture',
        'Location',
      ]);
  const sceneLimit = isSolidColorStudioLocation(context.location) ? 1 : 2;
  const scenePhrase = fixedSetValues.length > 0 ? sceneText : compactAiMinimalFragment(sceneText, sceneLimit);
  return scenePhrase ? `in ${scenePhrase}` : '';
}

function buildAiMinimalLightingClause(valuesByLabel) {
  const ambientText = firstStructuredValue(valuesByLabel, ['Ambient Light Conditions']);
  const subjectLightText = firstStructuredValue(valuesByLabel, ['Subject Light Style']);
  const lightingText = compactAiLightingText(ambientText, subjectLightText);
  return lightingText ? `under ${lightingText}` : '';
}

function buildAiMinimalMoodTail(valuesByLabel) {
  const styleText = getStructuredValues(valuesByLabel, ['Photography Style']).join(', ');
  const lensText = getStructuredValues(valuesByLabel, ['Lens']).join(', ');
  const apertureText = getStructuredValues(valuesByLabel, ['Aperture / Depth of Field']).join(', ');
  const shutterText = getStructuredValues(valuesByLabel, ['Shutter / Motion Blur']).join(', ');
  const imagingText = firstStructuredValue(valuesByLabel, ['Camera / Film']);
  const opticalText = getStructuredValues(valuesByLabel, ['Optical Effect']).join(', ');
  const cameraText = [styleText, lensText, apertureText, shutterText, imagingText, opticalText].filter(Boolean).join(', ');
  const artifactSourceText = [apertureText, shutterText, imagingText, opticalText].filter(Boolean).join(', ');
  const cleanedCameraText = cleanAiMinimalFragment(cameraText);
  const cleanedArtifactSourceText = cleanAiMinimalFragment(artifactSourceText);
  const cleanedApertureText = cleanAiMinimalFragment(apertureText);
  const cleanedShutterText = cleanAiMinimalFragment(shutterText);
  const artifacts = [];
  const addArtifact = (value) => {
    if (value && !artifacts.includes(value)) artifacts.push(value);
  };
  const details = [];
  const addDetail = (value) => {
    const cleaned = stripMarkdown(value || '').replace(/\s+/g, ' ').trim().replace(/[.!?]+$/g, '');
    if (!cleaned) return;
    const lowerCleaned = cleaned.toLowerCase();
    if (details.some((detail) => detail.toLowerCase() === lowerCleaned || detail.toLowerCase().includes(lowerCleaned))) return;
    details.push(cleaned);
  };

  if (/vhs|tape/i.test(cleanedArtifactSourceText)) {
    addArtifact('analog tape noise');
    addArtifact('scanlines');
    addArtifact('color bleeding');
    addArtifact('tracking glitches');
  }
  if (/grain/i.test(cleanedArtifactSourceText)) addArtifact(/heavy grain/i.test(cleanedArtifactSourceText) ? 'heavy film grain' : 'film grain');
  if (/noise/i.test(cleanedArtifactSourceText) && !/vhs|tape/i.test(cleanedArtifactSourceText)) addArtifact('visible image noise');
  if (/scratch/i.test(cleanedArtifactSourceText)) addArtifact('simulated scratches');
  if (/dust/i.test(cleanedArtifactSourceText)) addArtifact('dust specs');
  if (/light leak|film-gate leak|exposure burn/i.test(cleanedArtifactSourceText)) addArtifact('prominent light leaks');
  if (/vignette/i.test(cleanedArtifactSourceText)) addArtifact('corner vignetting');
  if (/chromatic aberration|color bleeding/i.test(cleanedArtifactSourceText)) addArtifact('color fringing');

  const moody = /moody|dark|nocturnal|melancholic|introspective|raw|diaristic|moriyama|nan goldin|araki|vhs|tape/i.test(cleanedCameraText);
  const filmLike = /film|analog|kodak|fujifilm|leica|polaroid|ccd|vhs|grain/i.test(cleanedCameraText);
  const base = moody
    ? 'captured as a moody film still'
    : filmLike
      ? 'captured in film photography style'
      : 'captured as an editorial film still';

  addDetail(compactAiStyleText(styleText));
  addDetail(compactAiLensText(lensText));
  addDetail(compactAiMinimalFragment(cleanedApertureText, 1));
  addDetail(compactAiMinimalFragment(cleanedShutterText, 1));
  addDetail(compactAiOpticalEffectText(opticalText));
  addDetail(compactAiFilmText(imagingText));
  artifacts.forEach(addDetail);
  if (details.length > 0) return `${base} with ${details.join(', ')}`;

  const moodDetail = compactAiMinimalFragment(cleanedCameraText, 2);
  return moodDetail ? `${base} with ${moodDetail}` : base;
}

function cleanAiDuoCompactText(value) {
  return cleanAiMinimalFragment(value)
    .replace(/\boutfit palette:\s*.+?\s+color family(?:\s+with\s+dark accent balance)?/gi, '')
    .replace(/\bcomplete outfit palette direction:\s*shift the complete outfit palette toward [^.]+?(?:multi-piece color variation|$)/gi, '')
    .replace(/\b(?:dominant|main|secondary|contrast|tonal)\s+[^,.]*?\s+controlled by\s+[^,.]+/gi, '')
    .replace(/\bcolor controlled by\s+[^,.]+/gi, '')
    .replace(/\bcoordinated but clearly distinct outfits\b/gi, '')
    .replace(/\bavoid identical garment colors\b/gi, '')
    .replace(/\bavoid matching top colors\b/gi, '')
    .replace(/\bkeep each woman styling visually separate\b/gi, '')
    .replace(/\b(?:neon|bright|deep|dark|light|pale|muted)?\s*(?:red|blue|green|yellow|orange|pink|purple|gold|silver|brown|grey|gray|black|white)\s+and\s+(?=(?:long white|navy|white|black|light blue|brown|burgundy|silver|gold|cream|ivory|beige|denim|dark grey|dark gray|light grey|light gray)\b)/gi, '')
    .replace(/\b(?:neon|bright|deep|dark|light|pale|muted)?\s*(?:red|blue|green|yellow|orange|pink|purple|gold|silver|brown|grey|gray|black|white)\s+(?=(?:long white|navy|white|black|light blue|brown|burgundy|silver|gold|cream|ivory|beige|denim|dark grey|dark gray|light grey|light gray)\b)/gi, '')
    .replace(/\b(?:red|blue|green|yellow|orange|pink|purple|gold|silver|brown|grey|gray|black|white)\s+and(?=(?:long white|navy|white|black|light blue|brown|burgundy|silver|gold|cream|ivory|beige|denim|dark grey|dark gray|light grey|light gray)\b)/gi, '')
    .replace(/\.\s*,/g, ',')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/^,\s*/, '')
    .replace(/,\s*$/g, '')
    .trim();
}

function splitAiDuoCompactFragments(value) {
  return cleanAiDuoCompactText(value)
    .replace(/\.\s+/g, ', ')
    .split(/\s*,\s*/)
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => !/^(?:preserving garment structure|accessory separation|material contrast|multi-piece color variation)$/i.test(part));
}

function buildAiDuoRoleWardrobeText(context, wardrobe, wardrobeColors, role) {
  const wardrobeSlots = wardrobe ? extractWardrobeSlots(wardrobe) : null;
  if (!wardrobeSlots || !wardrobeColors) return '';

  const roleTexts = buildGptDuoFullWardrobeRoleTexts(wardrobeSlots, wardrobeColors, context);
  const roleText = role === 'a' ? roleTexts.woman1 : roleTexts.woman2;
  const fragments = isCompleteWardrobeProjection(getCompositionVisibilityProjection(context)) || isMinimalCoverageGarmentSource(roleText)
    ? splitAiDuoCompactFragments(roleText)
    : splitAiDuoCompactFragments(buildAiCompleteLookCoreText(roleText, context));
  const suffix = role === 'a' ? 'A' : 'B';
  const selectedWaistAccessories = [
    buildAccessoryPrompt(wardrobeSlots[`waistAccessory${suffix}`]),
    buildAccessoryPrompt(wardrobeSlots.waistAccessory),
  ]
    .filter((value) => shouldKeepWardrobeRoleForContext('waistAccessory', context, value));

  return uniqueAiWardrobeValues([...fragments, ...selectedWaistAccessories]).join(', ');
}

function buildAiDuoRoleSubjectText(valuesByLabel, context, wardrobe, wardrobeColors, role) {
  const roleNumber = role === 'a' ? '1' : '2';
  const bodyText = compactAiBodyTypeAnchorText(
    String(firstStructuredValue(valuesByLabel, [`Woman ${roleNumber} Body Type`]) || '')
      .replace(new RegExp(`^woman ${roleNumber} has\\s+`, 'i'), '')
      .replace(/[.!?]+$/g, '')
  );
  const hairstyleText = compactAiMinimalFragment(
    firstStructuredValue(valuesByLabel, [`Woman ${roleNumber} Hairstyle`]),
    3,
  );
  const hairStylingStateText = compactAiMinimalFragment(
    firstStructuredValue(valuesByLabel, [`Woman ${roleNumber} Hair Styling State`]),
    2,
  );
  const hairText = [hairstyleText, hairStylingStateText].filter(Boolean).join(', ');
  const wardrobeSlots = wardrobe ? extractWardrobeSlots(wardrobe) : null;
  const suffix = role === 'a' ? 'A' : 'B';
  const structuredHeadAccessory = firstStructuredValue(valuesByLabel, [`Woman ${roleNumber} Head Accessory`]);
  const headAccessoryText = compactAiHeadAccessoryText(
    structuredHeadAccessory
      || wardrobeSlots?.[`headAccessory${suffix}`]
      || wardrobeSlots?.headAccessory,
    structuredHeadAccessory
      ? null
      : wardrobeColors?.[`headAccessory${suffix}Color`] || wardrobeColors?.headAccessoryColor,
  );
  const faceAccessoryText = buildAiRoleFaceAccessoryText(wardrobeSlots, role);
  const wardrobeText = buildAiDuoRoleWardrobeText(context, wardrobe, wardrobeColors, role);
  return [
    bodyText,
    hairText,
    headAccessoryText,
    faceAccessoryText,
    wardrobeText ? `wearing ${wardrobeText}` : '',
  ].filter(Boolean).join(', ');
}

function buildAiDuoPoseText(valuesByLabel) {
  const scenarioFragments = splitAiDuoCompactFragments(cleanPublicDuoPromptText(removeAiModelNaturalPoseDirectives(firstStructuredValue(valuesByLabel, ['Duo Layout']))))
    .filter((part) => !/^model-decided\b/i.test(part))
    .slice(0, 4);
  const postureFragment = splitAiDuoCompactFragments(cleanPublicDuoPromptText(firstStructuredValue(valuesByLabel, ['Duo Pose Base'])))[0] || '';
  return [...scenarioFragments, postureFragment].filter(Boolean).join(', ');
}

function buildAiDuoSceneText(valuesByLabel) {
  return splitAiDuoCompactFragments(firstStructuredValue(valuesByLabel, [
    'World Scene Architecture',
    'Location',
  ])).slice(0, 5).join(', ');
}

function buildAiDuoLightingText(valuesByLabel) {
  const ambientText = getStructuredValues(valuesByLabel, ['Ambient Light Conditions']).join(', ');
  const subjectLightText = getStructuredValues(valuesByLabel, ['Subject Light Style']).join(', ');
  return [
    compactPromptClauses(ambientText, 2),
    compactPromptClauses(subjectLightText, 2),
  ].filter(Boolean).join(', ');
}

function buildAiDuoCameraLookText(valuesByLabel, context, { adaptation = null } = {}) {
  const styleText = context.style && !isNoneLikeItem(context.style)
    ? compactZImagePhotographyStyleText(context.style)
    : compactAiStyleText(getStructuredValues(valuesByLabel, ['Photography Style']).join(', '));
  const duoStyleText = styleText.replace(/^Inspired by ([^,]+),\s*/i, '$1-inspired ');
  const lensText = compactAiLensText(getStructuredValues(valuesByLabel, ['Lens']).join(', '));
  const lensAdaptationText = (adaptation?.imagingAdditions || []).join(', ');
  const apertureText = compactPromptClauses(getStructuredValues(valuesByLabel, ['Aperture / Depth of Field']).join(', '), 1);
  const shutterText = compactPromptClauses(getStructuredValues(valuesByLabel, ['Shutter / Motion Blur']).join(', '), 1);
  const opticalText = compactAiOpticalEffectText(getStructuredValues(valuesByLabel, ['Optical Effect']).join(', '));
  const filmText = compactAiFilmText(getStructuredValues(valuesByLabel, ['Camera / Film']).join(', '));

  return [duoStyleText, lensText, lensAdaptationText, apertureText, shutterText, opticalText, filmText]
    .filter(Boolean)
    .join(', ');
}

function buildAiDuoDirectSentence(value) {
  const cleaned = cleanAiDuoCompactText(value);
  return cleaned ? ensureTerminalPeriod(capitalizePromptLead(cleaned)) : '';
}

function renderAiDuoPrompt(valuesByLabel, context, wardrobe, wardrobeColors, { adaptation = null } = {}) {
  const woman1 = buildAiDuoRoleSubjectText(valuesByLabel, context, wardrobe, wardrobeColors, 'a');
  const woman2 = buildAiDuoRoleSubjectText(valuesByLabel, context, wardrobe, wardrobeColors, 'b');
  return [
    buildMidjourneyImageTypePromptLine(context),
    ensureTerminalPeriod(buildCompositionPromptLine(context, { adaptation })),
    applyDefaultEthnicity('Two 20-year-old adult women.', context.defaultEthnicity),
    woman1 ? ensureTerminalPeriod(`First woman, ${woman1}`) : '',
    woman2 ? ensureTerminalPeriod(`Second woman, ${woman2}`) : '',
    buildAiDuoDirectSentence(context.duoDirection || buildAiDuoPoseText(valuesByLabel)),
    buildAiDuoDirectSentence(buildAiDuoSceneText(valuesByLabel)),
    buildAiDuoDirectSentence(buildAiDuoLightingText(valuesByLabel)),
    buildAiDuoDirectSentence(buildAiDuoCameraLookText(valuesByLabel, context, { adaptation })),
  ].filter(Boolean).join('\n\n');
}

function compactAiSourceText(value) {
  return compactZImageSourceText(value)
    .replace(/\bcomplete outfit:\s*/gi, '')
    .replace(/\bcomplete special outfit:\s*/gi, '')
    .replace(/\btop hem overlaps the low-rise waistband,\s*long untucked length covering the abdomen\b/gi, '')
    .replace(/\btop properly tucked into the low-rise waistband with a natural low-rise proportion,\s*clean waist styling,\s*not cropped\b/gi, '')
    .replace(/\brealistic outer-to-inner dressing order:[^.]*/gi, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .replace(/^\s*,\s*/g, '')
    .replace(/\s*,\s*$/g, '')
    .replace(/[.!?]+$/g, '')
    .trim();
}

function splitAiSourceFragments(value) {
  return splitGptSpecialOutfitFragments(value)
    .map((fragment) => compactAiSourceText(fragment))
    .filter(Boolean);
}

function isAiSpecialPersonFragment(fragment) {
  return isGptSpecialOutfitHairOrBodyFragment(fragment)
    && !classifyCompleteLookWardrobeFragment(fragment);
}

function extractAiSpecialPersonFragments(value, context = null) {
  const personFragments = [];
  for (const fragment of splitAiSourceFragments(value)) {
    if (/\btattoos?\b/i.test(fragment) && !classifyCompleteLookWardrobeFragment(fragment)) {
      const projectedFragment = projectSpecialOutfitPersonFragment(
        fragment,
        getCompositionVisibilityProjection(context)
      );
      if (projectedFragment) personFragments.push(projectedFragment);
      continue;
    }
    if (isAiSpecialPersonFragment(fragment)) {
      personFragments.push(fragment);
      continue;
    }
    const embeddedHair = fragment.match(/\b(?:long|short|medium(?:-to-long)?|chin-length|shoulder-length|voluminous|sleek|straight|wavy|curly|braided|half-up|high|low)?[^,.]*?\b(?:hair|waves?|bob|ponytail|pigtails?|bun|chignon|braids?)\b/i)?.[0];
    if (embeddedHair) personFragments.push(embeddedHair);
  }
  return personFragments;
}

function compactAiGarmentValue(value, preferredRole = '', primarySource = '', wearSources = [], surfaceSource = '') {
  const sourceText = primarySource || value;
  if (isMinimalCoverageGarmentSource(sourceText)) {
    // Retain only authored clauses that survived the shared crop projection.
    // This preserves the defining cup/tie fit while respecting colors/patterns
    // and avoids recovering hidden lower-body details in chest derivatives.
    const visibleSource = splitAiSourceFragments(sourceText).filter(fragment => value.includes(fragment));
    const visibleWear = wearSources.filter(source => source && value.includes(source));
    const visibleSurface = splitAiSourceFragments(surfaceSource).filter(fragment => value.includes(fragment));
    return [...new Set([...visibleSource, ...visibleWear, ...visibleSurface])].join(', ');
  }
  if (/\bJapanese sailor school blouse\b|\bJapanese sailor-uniform pleated skirt\b/i.test(sourceText)) {
    const sourceFragments = splitAiSourceFragments(sourceText);
    const keep = preferredRole === 'top'
      ? /\b(?:sailor school blouse|relaxed straight-cut body|undersized close-fitting body|navy sailor collar|navy scarf tie|navy cuffs)\b/i
      : /\b(?:sailor-uniform pleated skirt|broad pressed pleats|above-knee hem|near-floor maxi hem)\b/i;
    return [...sourceFragments.filter((fragment) => keep.test(fragment)), ...wearSources.filter(source => source && value.includes(source))].join(', ');
  }
  if (
    preferredRole === 'waistAccessory'
    && /\b(?:butterfly waist chain|navel (?:piercing|ring))\b/i.test(sourceText)
  ) {
    return compactAiSelectedAccessoryText(sourceText, 'waistAccessory');
  }

  const fragments = splitAiSourceFragments(value);
  const roleFragments = fragments.filter((fragment) => classifyCompleteLookWardrobeFragment(fragment) === preferredRole);
  const primarySourceFragments = splitAiSourceFragments(primarySource);
  const selectedOuterwear = preferredRole === 'outerwear'
    ? primarySourceFragments.find((fragment) => /\b(?:shirt|jacket|coat|blazer|cardigan|hoodie|cape|cloak|robe|poncho)\b/i.test(fragment))
    : '';
  const selectedPrimary = selectedOuterwear || primarySourceFragments.find((fragment) => classifyCompleteLookWardrobeFragment(fragment) === preferredRole)
    || primarySourceFragments.find((fragment) => classifyCompleteLookWardrobeFragment(fragment))
    || primarySourceFragments[0]
    || '';
  const inferredPrimary = roleFragments.find((fragment) => /\b(?:shorts?|pants|skirts?|jeans|leggings|trousers|bottoms?|tops?|shirt|tee|camisole|jacket|coat|blazer|shoes?|boots?|heels?|pumps?|sandals?|sneakers?|loafers?)\b/i.test(fragment)
      && !/\b(?:waist|hem|fit|tucked|button|zipper|surface|pattern|texture|silhouette|line|cuffs?|sleeves?)\b/i.test(fragment))
    || roleFragments[0]
    || fragments.find((fragment) => classifyCompleteLookWardrobeFragment(fragment))
    || fragments[0]
    || '';
  const lowerCropBoundary = fragments.some((fragment) => /\bat the lower crop edge\b/i.test(fragment))
    && !/\bat the lower crop edge\b/i.test(selectedPrimary)
    ? ' at the lower crop edge'
    : '';
  const normalizedSelectedPrimary = selectedPrimary.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const normalizedInferredPrimary = inferredPrimary.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const inferredKeepsSelectedPrimary = normalizedSelectedPrimary
    && normalizedInferredPrimary
    && (
      normalizedInferredPrimary.includes(normalizedSelectedPrimary)
      || normalizedSelectedPrimary.includes(normalizedInferredPrimary)
    );
  const primary = selectedPrimary && !inferredKeepsSelectedPrimary
    ? `${selectedPrimary}${lowerCropBoundary}`
    : inferredPrimary;
  // Selected wear instructions are independent of decorative structure such as
  // a hem. Retain only instructions present in the shared projected source.
  const visibleWearSources = wearSources.filter((source) => source && value.includes(source));
  // Selected surface design is an independent visual anchor. Keep only its
  // clauses already present in the shared projected garment, never hidden raw text.
  const visibleSurfaceFragments = splitAiSourceFragments(surfaceSource).filter(fragment => fragments.includes(fragment));
  if (preferredRole === 'outerwear') {
    const visibleIdentity = primarySourceFragments.filter(fragment => fragments.includes(fragment));
    return [...new Set([primary, ...visibleIdentity, ...visibleWearSources, ...visibleSurfaceFragments].filter(Boolean))].join(', ');
  }
  const structuralDetail = fragments.find((fragment) => /\b(?:neckline|flare|pleated|ruffled|slit|hem|boning|lace trim|garter|cut-out|open shoulder|one shoulder line exposed|both shoulder lines exposed|draped off one shoulder|worn off both shoulders|upper back exposed|high-cut|wide-leg|straight-leg)\b/i.test(fragment) && fragment !== primary
    && !visibleSurfaceFragments.includes(fragment)
    && !visibleWearSources.some((source) => source.includes(fragment))) || '';
  const hasSelectedGarterBelt = fragments.some((fragment) => /\bseparate lace garter belt worn over the bottoms at the hips\b/i.test(fragment));
  const selectedGarterStrapConnection = hasSelectedGarterBelt
    ? fragments.find((fragment) => /\bslim straps connecting to the stocking tops\b/i.test(fragment)) || ''
    : '';
  return [...new Set([primary, structuralDetail, selectedGarterStrapConnection, ...visibleWearSources, ...visibleSurfaceFragments].filter(Boolean))].join(', ');
}

function isAdhesiveTapeWrapOutfitPresetSource(value) {
  const text = stripMarkdown(value || '').replace(/\s+/g, ' ').trim();
  return /\bbody-wrapping construction\b/i.test(text)
    && /\bseparate independent groups of\b/i.test(text)
    && /\badhesive tape\b/i.test(text);
}

function extractAdhesiveTapeWrapColor(value) {
  return String(value || '').match(/\bglossy tape surfaces in ([^,.;]+)/i)?.[1]?.trim()
    || String(value || '').match(/\ball tape wrap bands in ([a-z][a-z -]*)$/i)?.[1]?.trim()
    || '';
}

function buildAiAdhesiveTapeWrapSurfaceLead(value) {
  if (/\bsafety-yellow tape surfaces with repeating bold black uppercase CAUTION lettering and solid black rectangular warning blocks\b/i.test(value || '')) {
    return 'safety-yellow glossy caution tape with repeating bold black uppercase CAUTION lettering and solid black rectangular warning blocks';
  }
  const color = extractAdhesiveTapeWrapColor(value);
  return color ? `${color} glossy adhesive tape` : 'glossy adhesive tape';
}

function buildAiAdhesiveTapeWrapText(value, context = null, { compact = false } = {}) {
  if (!isAdhesiveTapeWrapOutfitPresetSource(value)) return '';

  const projection = getCompositionVisibilityProjection(context);
  const detailZones = new Set(projection?.wardrobe?.detailZones || []);
  const hasVisibleZone = (zone) => detailZones.size === 0 || detailZones.has(zone);
  const parts = [
    `${buildAiAdhesiveTapeWrapSurfaceLead(value)} wrapped directly around the skin in separate wide bands`,
  ];

  if (hasVisibleZone('shoulder') || hasVisibleZone('upperBody')) {
    parts.push('bare shoulders and open upper and lower bust areas');
  }
  if (hasVisibleZone('upperBody')) {
    parts.push(compact
      ? 'independent chest and ribcage wrap bands'
      : 'independent wide chest and ribcage wrap bands');
  }
  if (hasVisibleZone('waist')) {
    parts.push('localized waist and abdomen bands');
  }
  if (hasVisibleZone('hip')) {
    parts.push('independent hip and pelvis wrap bands with overlapping center-front and rear coverage');
  }
  if (hasVisibleZone('thigh')) {
    parts.push('separate thigh wrap bands');
  }

  parts.push(
    'mostly horizontal with natural diagonal overlaps',
    compact ? 'visible skin gaps and compressed skin with soft flesh bulges at the tape edges' : 'visible skin gaps and occasional overlaps, compressed skin with soft flesh bulges and slight spillover along the tape edges',
  );

  return parts.join(', ');
}

const AI_COMPLETE_LOOK_SIGNATURE_PATTERNS = [
  /\bglossy (?:black|skin-tone) latex\b/i,
  /\bsharp mirror reflections\b/i,
  /\bvacuum-tight second-skin fit\b/i,
  /\bfull-length legs\b/i,
  /\bdeep demi-cup neckline\b/i,
  /\blow sweetheart neckline\b/i,
  /\blow-rise high-cut leather briefs\b/i,
  /\bvertical side straps linking the bra to hip and garter bands\b/i,
  /\bblack lace bra\b/i,
  /\bgarter straps\b/i,
];

function compactAiCompleteLookFragment(value) {
  const source = compactAiSourceText(value);
  const wordCount = source.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)?.length || 0;
  const signaturePhrases = AI_COMPLETE_LOOK_SIGNATURE_PATTERNS
    .map((pattern) => source.match(pattern)?.[0] || '')
    .filter(Boolean);
  if (/^(?:bottom|top)\s+button\b/i.test(source) && signaturePhrases.length === 0) return '';
  if (/^(?:two|three|four)\s+chest buttons?\b/i.test(source) && signaturePhrases.length > 0) {
    return signaturePhrases[0];
  }
  if (wordCount <= 12) return source;

  const connectorIndex = source.search(/\b(?:with|featuring|ending|revealing|showing|producing|while|that|providing)\b/i);
  const connectorLead = connectorIndex > 0 ? source.slice(0, connectorIndex).trim() : source;
  const nounLead = source.match(
    /^.*?\b(?:catsuit|bodysuit|dress|gown|shirt|top|tee|camisole|bra|corset|jacket|coat|blazer|cardigan|robe|skirt|shorts|pants|jeans|trousers|briefs|stockings|tights|socks|boots|heels|pumps|sandals|sneakers|loafers|bag|pouch|hat|cap)\b/i
  )?.[0];
  const lead = (connectorLead.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)?.length || 0) <= 18
    ? connectorLead
    : (nounLead || connectorLead);
  const additionalSignatures = signaturePhrases
    .filter((phrase) => !lead.toLowerCase().includes(phrase.toLowerCase()))
    .slice(0, 3);

  return [lead, ...additionalSignatures].filter(Boolean).join(', ');
}

function compactAiCompleteLookRoleFragments(
  fragments,
  role,
  majorRoleLimit = 2,
  fragmentCompactor = compactAiCompleteLookFragment
) {
  const limit = ['top', 'dress', 'bottom', 'outerwear'].includes(role) ? majorRoleLimit : 1;
  return fragments
    .map(fragmentCompactor)
    .filter(Boolean)
    .slice(0, limit);
}

function buildAiCompleteLookCoreText(
  value,
  context = null,
  {
    majorRoleLimit = 2,
    fragmentCompactor = compactAiCompleteLookFragment,
  } = {}
) {
  const adhesiveTapeWrapText = buildAiAdhesiveTapeWrapText(value, context, {
    compact: majorRoleLimit <= 1,
  });
  if (adhesiveTapeWrapText) return adhesiveTapeWrapText;

  const primaryMaterial = compactAiSourceText(value).match(/\bglossy (?:black|skin-tone) latex\b/i)?.[0] || '';
  let styleFragment = '';
  const roleFragments = new Map();
  const includeVisibleAccessoryRoles = true;

  for (const fragment of splitAiSourceFragments(value)) {
    if (isAiSpecialPersonFragment(fragment)) continue;
    if (/\b(?:controlled by|color selection|palette direction|outfit palette|dress palette|coordinated top-to-bottom palette|upper\/main garment|lower or secondary garment|preserving garment structure|accessory separation|material contrast|multi-piece color variation)\b/i.test(fragment)) continue;
    if (/\b(?:the\s+)?(?:\w+\s+)?(?:body|fabric|main color|primary color|catsuit|bodysuit|dress)\s+in\s+[a-z -]+$/i.test(fragment)) continue;

    let role = classifyCompleteLookWardrobeFragment(fragment);
    if (!role && /\b(?:catsuit|bodysuit|jumpsuit|romper)\b/i.test(fragment)) role = 'dress';
    const isStyleFragment = /\b(?:styling|outfit)\b/i.test(fragment)
      || (/\blook\b/i.test(fragment) && !/\bwet-look\b/i.test(fragment));
    if (isStyleFragment && !styleFragment) {
      styleFragment = fragment.replace(/\s+outfit$/i, '');
      continue;
    }
    if (role && !shouldKeepWardrobeRoleForContext(role, context, fragment)) continue;
    if (role) roleFragments.set(role, [...(roleFragments.get(role) || []), fragment]);
  }

  const accessoryFragment = [
    ...(includeVisibleAccessoryRoles ? (roleFragments.get('headAccessory') || []) : []),
    ...(includeVisibleAccessoryRoles ? (roleFragments.get('eyewear') || []) : []),
    ...(includeVisibleAccessoryRoles ? (roleFragments.get('neckAccessory') || []) : []),
    ...(roleFragments.get('bag') || []),
    ...(includeVisibleAccessoryRoles ? (roleFragments.get('earrings') || []) : []),
    ...(includeVisibleAccessoryRoles ? (roleFragments.get('wristAccessory') || []) : []),
    ...(includeVisibleAccessoryRoles ? (roleFragments.get('ring') || []) : []),
    ...(includeVisibleAccessoryRoles ? (roleFragments.get('waistAccessory') || []) : []),
  ].map(fragmentCompactor).filter(Boolean).join(', ');

  return [
    styleFragment,
    primaryMaterial,
    ...compactAiCompleteLookRoleFragments(roleFragments.get('top') || [], 'top', majorRoleLimit, fragmentCompactor),
    ...compactAiCompleteLookRoleFragments(roleFragments.get('dress') || [], 'dress', majorRoleLimit, fragmentCompactor),
    ...compactAiCompleteLookRoleFragments(roleFragments.get('bottom') || [], 'bottom', majorRoleLimit, fragmentCompactor),
    ...compactAiCompleteLookRoleFragments(roleFragments.get('outerwear') || [], 'outerwear', majorRoleLimit, fragmentCompactor),
    ...compactAiCompleteLookRoleFragments(roleFragments.get('legwear') || [], 'legwear', 1, fragmentCompactor),
    ...compactAiCompleteLookRoleFragments(roleFragments.get('shoes') || [], 'shoes', 1, fragmentCompactor),
    accessoryFragment,
  ].filter(Boolean).join(', ');
}

function compactAiCharacterCardHairText(baseHair, variantHair = '', { compact = false } = {}) {
  const guardPattern = /\b(?:never|avoid|do not|must not|locked|controlled by)\b/i;
  const baseFragments = splitAiSourceFragments(baseHair).filter((fragment) => !guardPattern.test(fragment));
  const signatureStreak = compactAiSourceText(baseHair).match(
    /\bone dominant broad [^,;:.]*?face-framing streak\b/i
  )?.[0] || '';
  const dominantBase = compactAiSourceText(baseHair).match(
    /\b(?:the\s+)?(?:black|brown|blonde|silver|red|auburn|chestnut|raven-black)\s+base remains dominant\b/i
  )?.[0] || '';
  const variantFragments = splitAiSourceFragments(variantHair)
    .map((fragment) => fragment
      .replace(/^keep the original hair identity$/i, '')
      .replace(/^add\s+/i, '')
      .replace(/\s+without changing the base hair color or haircut$/i, '')
      .trim())
    .filter(Boolean);

  const compactBaseFragments = baseFragments
    .slice(0, compact ? 1 : 2)
    .map((fragment) => compact
      ? fragment.replace(/\s+(?:falling|flowing|cascading|extending|reaching)\b.*$/i, '').trim()
      : fragment);

  return uniqueAiWardrobeValues([
    ...compactBaseFragments,
    signatureStreak,
    dominantBase,
    ...variantFragments,
  ]).join(', ');
}

function compactAiCharacterCardSkinText(value) {
  const source = compactAiSourceText(value);
  const textureIndex = source.search(/\bwith\b/i);
  return textureIndex > 0 ? source.slice(0, textureIndex).trim() : source;
}

function compactAiCharacterCardMakeupText(value) {
  return compactAiMinimalFragment(value, 1).split(/\s+and\s+/i)[0].trim();
}

function buildAiCharacterCardOutfitCoreText(value, context = null) {
  return filterCompleteLookPromptForFraming(value, context);
}

function buildAiCharacterCardAccessoryText(value, context) {
  const projection = getCompositionVisibilityProjection(context);
  return splitAiSourceFragments(value)
    .filter((fragment) => {
      const role = classifyCompleteLookWardrobeFragment(fragment);
      return role
        ? shouldProjectWardrobeRole(projection, role, fragment)
        : isCompleteWardrobeProjection(projection);
    })
    .join(', ');
}

function buildAiNormalWardrobeText(
  valuesByLabel,
  context,
  wardrobe,
  wardrobeColors,
  { majorRoleLimit = 2 } = {}
) {
  const wardrobeSlots = Array.isArray(wardrobe) ? extractWardrobeSlots(wardrobe) : null;
  const explicitWardrobeFitAnchors = getExplicitWardrobeFitAnchors(context, wardrobeSlots);
  const primarySourceByLabel = wardrobeSlots
    ? {
        Outerwear: buildColoredGrokPrompt(wardrobeSlots.outerwear, wardrobeColors?.outerwearColor, {
          fit: wardrobeSlots.outerwearFit,
        }),
        // A separately targeted fabric color is retained below as a visible wear
        // source; it must not become the selected garment identity itself.
        Top: wardrobeSlots.top?.meta?.wearableColorTarget
          ? normalizeWardrobePromptText(wardrobeSlots.top.en)
          : buildColoredGrokPrompt(wardrobeSlots.top, wardrobeColors?.topColor),
        Pants: buildColoredGrokPrompt(wardrobeSlots.pants, wardrobeColors?.bottomColor),
        Skirt: buildColoredGrokPrompt(wardrobeSlots.skirt, wardrobeColors?.bottomColor),
        Legwear: buildColoredGrokPrompt(wardrobeSlots.legwear, wardrobeColors?.legwearColor),
        Shoes: buildColoredGrokPrompt(wardrobeSlots.shoes, wardrobeColors?.shoesColor),
        'Waist Accessory': buildAccessoryPrompt(wardrobeSlots.waistAccessory),
      }
    : {};
  // Full-body structured sources place the outer layer before its inner garment.
  // Recover that already-projected fragment, never hidden raw wardrobe text.
  const outerwear = firstStructuredValue(valuesByLabel, ['Outerwear'])
    || ['Top', 'Dress'].map(label => {
      const source = firstStructuredValue(valuesByLabel, [label]);
      const boundary = source.indexOf(', layered over ');
      return boundary >= 0 ? source.slice(0, boundary) : '';
    }).find(Boolean) || '';
  const shoulderWear = wardrobeSlots?.outerwearStyling;
  const outerwearWearSources = [
    isFullyClosedOpening(wardrobeSlots?.outerwearOpening) ? projectedClosureText(wardrobeSlots.outerwear, wardrobeSlots.outerwearOpening)
      : !isNoneLikeItem(wardrobeSlots?.outerwearOpening) ? normalizeWardrobePromptText(wardrobeSlots?.outerwearOpening?.en || '') : '',
    buildOuterwearStylingLeadText(shoulderWear),
  ];
  const outerwearPatternSource = !isNoneLikeItem(wardrobeSlots?.outerwearPattern)
    ? normalizeWardrobePromptText(wardrobeSlots?.outerwearPattern?.en || '') : '';
  const visibleOuterwear = shouldKeepWardrobeRoleForContext('outerwear', context, outerwear)
    ? compactAiGarmentValue(outerwear, 'outerwear', primarySourceByLabel.Outerwear, outerwearWearSources, outerwearPatternSource)
    : '';
  const visibleCompleteLookWaistAccessory = wardrobeSlots?.waistAccessory
    && !isNoneLikeItem(wardrobeSlots.waistAccessory)
    && shouldKeepWardrobeRoleForContext(
      'waistAccessory',
      context,
      buildAccessoryPrompt(wardrobeSlots.waistAccessory),
    )
    ? compactAiSelectedAccessoryText(wardrobeSlots.waistAccessory, 'waistAccessory')
    : '';
  const withVisibleCompleteLookAddons = (mainWardrobe) => uniqueAiWardrobeValues([
    visibleOuterwear,
    mainWardrobe,
    visibleCompleteLookWaistAccessory,
  ]).join(', ');
  const withExplicitFitAnchors = (mainWardrobe) => appendMissingExplicitWardrobeFitAnchors(
    mainWardrobe,
    explicitWardrobeFitAnchors,
  );

  const specialOutfit = firstStructuredValue(valuesByLabel, ['Special Outfit']);
  if (specialOutfit) {
    return withExplicitFitAnchors(withVisibleCompleteLookAddons(buildAiCompleteLookCoreText(specialOutfit, context, { majorRoleLimit })));
  }

  const outfitPreset = firstStructuredValue(valuesByLabel, ['Outfit Preset']);
  if (outfitPreset) {
    return withExplicitFitAnchors(withVisibleCompleteLookAddons(buildAiCompleteLookCoreText(outfitPreset, context, { majorRoleLimit })));
  }

  const dress = firstStructuredValue(valuesByLabel, ['Dress']);
  if (dress) {
    return withExplicitFitAnchors(withVisibleCompleteLookAddons(buildAiCompleteLookCoreText(dress, context, { majorRoleLimit })));
  }

  const roleByLabel = {
    Outerwear: 'outerwear',
    Top: 'top',
    Pants: 'bottom',
    Skirt: 'bottom',
    Legwear: 'legwear',
    Shoes: 'shoes',
    'Waist Accessory': 'waistAccessory',
  };
  return withExplicitFitAnchors(Object.entries(roleByLabel)
    .map(([label, role]) => {
      const value = role === 'outerwear' ? outerwear : firstStructuredValue(valuesByLabel, [label]);
      const topPatternSource = role === 'top' && wardrobeSlots?.topPattern && !isNoneLikeItem(wardrobeSlots.topPattern)
        ? normalizeWardrobePromptText(wardrobeSlots.topPattern.en) : '';
      const wearSources = role === 'outerwear' ? outerwearWearSources
        : role === 'top' ? [
          isHemOverlapStyling(wardrobeSlots?.topStyling) || wardrobeSlots?.topStyling?.meta?.underbustTopStyle ? wardrobeSlots?.topStyling?.en : '',
          isUnderbustTopFit(wardrobeSlots?.topFit) ? wardrobeSlots.topFit.en : '',
          getItemWearableColorTargetSource(wardrobeSlots?.top, wardrobeColors?.topColor),
        ].filter(Boolean) : [];
      return shouldKeepWardrobeRoleForContext(role, context, value)
        ? compactAiGarmentValue(value, role, primarySourceByLabel[label], wearSources, role === 'outerwear' ? outerwearPatternSource : topPatternSource)
        : '';
    })
    .filter(Boolean)
    .join(', '));
}

function buildAiCharacterCardIdentityText(context, wardrobe, { compact = false } = {}) {
  const groups = buildCharacterCardProfileGroups(context.subject, context.locks, wardrobe);
  const detailedFace = [
    groups.facialGeometry,
    groups.eyeSignature,
    groups.noseSignature,
    groups.mouthSignature,
  ].filter(Boolean);
  const faceText = groups.distinctiveFeatures
    || detailedFace.join(', ');
  const identityText = [
    faceText,
    compactAiCharacterCardSkinText(groups.skinSignature),
    compact ? '' : compactAiCharacterCardMakeupText(groups.makeup),
    compact
      ? compactAiMinimalFragment(groups.body, 1).replace(/\s+with\s+.*$/i, '').trim()
      : groups.body,
  ].filter(Boolean).join(', ');
  const fallbackIdentityText = identityText
    ? identityText
    : groups.identityAndBody;
  const hairText = compactAiCharacterCardHairText(
    groups.hair,
    buildCharacterCardHairVariantText(context.subject, context.locks),
    { compact }
  );
  const eyewearText = splitAiSourceFragments(groups.accessories)
    .filter((fragment) => /\b(?:glasses|eyeglasses|sunglasses|headphones?|earphones?)\b/i.test(fragment))
    .join(', ');

  return [
    '20-year-old East Asian woman',
    compactAiSourceText(fallbackIdentityText),
    hairText,
    eyewearText,
  ].filter(Boolean).join(', ');
}

function normalizeAiCharacterCardSource(value) {
  return stripMarkdown(value || '')
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function removeCharacterCardWardrobeValues(valuesByLabel, context, wardrobe) {
  if (!(valuesByLabel instanceof Map)) return valuesByLabel;

  const cardLayerLabels = {
    outerwear: ['Outerwear'],
    dress: ['Dress'],
    top: ['Top'],
    bottom: ['Pants', 'Skirt'],
    legwear: ['Legwear'],
    shoes: ['Shoes'],
    waistAccessory: ['Waist Accessory'],
  };
  const ownedLabels = new Set(
    (wardrobe || [])
      .filter((item) => item?.meta?.characterCardLayer)
      .flatMap((item) => cardLayerLabels[item.meta.characterCardLayer] || [])
  );
  const cardSources = new Set(
    getCharacterCardWardrobeSourceTexts(context.subject, context.locks, wardrobe)
      .map(normalizeAiCharacterCardSource)
      .filter(Boolean)
  );
  if (cardSources.size === 0 && ownedLabels.size === 0) return valuesByLabel;

  return new Map(
    [...valuesByLabel.entries()]
      .filter(([label]) => !ownedLabels.has(label))
      .map(([label, values]) => [
        label,
        (values || []).filter((value) => !cardSources.has(normalizeAiCharacterCardSource(value))),
      ])
      .filter(([, values]) => values.length > 0)
  );
}

const AI_CHARACTER_CARD_OUTFIT_LAYERS = new Set([
  'outerwear',
  'dress',
  'top',
  'bottom',
  'legwear',
  'shoes',
]);

const AI_CHARACTER_CARD_ACCESSORY_LAYERS = new Set([
  'headAccessory',
  'eyewear',
  'earrings',
  'neckAccessory',
  'wristAccessory',
  'ring',
  'waistAccessory',
]);

function getAiCharacterCardLayerSources(context, wardrobe) {
  if (!isCharacterProfileSubject(context?.subject)) return [];
  const slots = extractWardrobeSlots(wardrobe || []);
  const hideInner = isFullyClosedOpening(slots.outerwearOpening)
    && slots.outerwear && !closedInnerLayerIsVisible(slots.outerwear);

  const card = getRuntimeCharacterCards().find((entry) => entry.id === context.subject.id);
  if (!card) return [];

  const variant = getCharacterCardVariantFromLocks({
    ...(context.locks || {}),
    characterProfileId: context.subject.id,
  });
  const layerMap = getEffectiveCharacterCardWardrobeLayers(card, variant);
  const included = new Set(
    shouldImportCharacterCardWardrobeLayers(context.locks)
      ? variant.includedWardrobeLayers || []
      : Object.keys(layerMap)
  );
  const importedSourceByLayer = new Map(
    (wardrobe || [])
      .filter((item) => item?.meta?.characterCardLayer)
      .map((item) => [item.meta.characterCardLayer, item.en])
  );

  return [
    'outerwear',
    'dress',
    'top',
    'bottom',
    'legwear',
    'shoes',
    'headAccessory',
    'eyewear',
    'earrings',
    'neckAccessory',
    'wristAccessory',
    'ring',
    'waistAccessory',
  ]
    .filter((key) => included.has(key) && layerMap[key] && !(hideInner && key === 'top'))
    .map((key) => {
      const source = characterLayerForView(context.subject, key, importedSourceByLayer.get(key) ?? layerMap[key].prompt);
      return { key, source: hideInner && key === 'dress' ? projectClosedInnerLook(source) : source };
    })
    .filter((entry) => entry.source);
}

function buildAiCharacterCardPage1AccessoryText(context, wardrobe) {
  if (!Array.isArray(wardrobe)) return '';
  const wardrobeSlots = extractWardrobeSlots(wardrobe);
  return buildSubjectAccessoryPrompt({
    eyewear: isCharacterCardLayerSlot(wardrobeSlots.eyewear) ? null : wardrobeSlots.eyewear,
    eyewearColor: wardrobeSlots.eyewearColor,
    eyewearPlacement: wardrobeSlots.eyewearPlacement,
    earrings: isCharacterCardLayerSlot(wardrobeSlots.earrings) ? null : wardrobeSlots.earrings,
    headphones: wardrobeSlots.headphones,
    faceCovering: wardrobeSlots.faceCovering,
    nosePiercing: wardrobeSlots.nosePiercing,
    lipPiercing: wardrobeSlots.lipPiercing,
    neckAccessory: isCharacterCardLayerSlot(wardrobeSlots.neckAccessory) ? null : wardrobeSlots.neckAccessory,
  });
}

function buildAiSingleFaceExpressionText(valuesByLabel, context, character) {
  if (!shouldUseFixedAiSingleSubjectLead(context)) return '';

  const characterSlots = extractCharacterSlots(Array.isArray(character) ? character : []);
  const facialFeaturesItem = characterSlots.facialFeatures && !isNoneLikeItem(characterSlots.facialFeatures)
    ? characterSlots.facialFeatures
    : null;
  const facialFeaturesText = facialFeaturesItem?.en || firstStructuredValue(valuesByLabel, ['Facial Features']);
  const expressionText = characterSlots.expression && !isNoneLikeItem(characterSlots.expression)
    ? resolvePromptVariant(characterSlots.expression, 'expression', context.subject.count)
    : firstStructuredValue(valuesByLabel, ['Expression']);
  const facialAnchor = compactAiMinimalFragment(
    facialFeaturesItem?.mj?.face || facialFeaturesText,
    facialFeaturesItem?.mj?.face ? 3 : 1,
  );
  const expressionFragments = splitAiSourceFragments(expressionText)
    .map((fragment) => fragment.replace(
      /\b(lips?[^,]*?)\s+with\s+(?:a\s+)?([^,]+(?:smile|grin)[^,]*)$/i,
      '$1, $2'
    ));
  const selectedExpressionFragments = [];
  const addExpressionFragment = (fragment) => {
    if (!fragment) return;
    const normalized = fragment.toLowerCase();
    if (selectedExpressionFragments.some((existing) => existing.toLowerCase() === normalized)) return;
    selectedExpressionFragments.push(fragment);
  };

  expressionFragments.forEach(addExpressionFragment);

  const compactExpression = selectedExpressionFragments.join(', ');
  return [facialAnchor, compactExpression].filter(Boolean).join(', ');
}

function buildAiFreedomSubjectSentence(
  valuesByLabel,
  context,
  wardrobe,
  character,
  wardrobeColors,
  { compact = false } = {}
) {
  if (isCharacterProfileSubject(context.subject)) {
    return ensureTerminalPeriod(buildAiCharacterCardIdentityText(context, wardrobe, { compact }));
  }

  const wardrobeSlots = Array.isArray(wardrobe) ? extractWardrobeSlots(wardrobe) : null;
  const specialOutfitText = firstStructuredValue(valuesByLabel, ['Special Outfit'])
    || buildSpecialOutfitPrompt(wardrobeSlots?.specialOutfit);
  const specialPersonText = specialOutfitText
    ? extractAiSpecialPersonFragments(specialOutfitText, context).join(', ')
    : '';
  const structuredHeadAccessory = firstStructuredValue(valuesByLabel, ['Head Accessory']);
  const headAccessoryText = wardrobeSlots
    ? compactAiHeadAccessoryText(
        structuredHeadAccessory || wardrobeSlots.headAccessory,
        structuredHeadAccessory ? null : wardrobeColors?.headAccessoryColor,
      )
    : compactAiHeadAccessoryText(firstStructuredValue(valuesByLabel, ['Head Accessory']));
  const faceAccessoryText = buildAiRoleFaceAccessoryText(wardrobeSlots);
  const subjectLead = shouldUseFixedAiSingleSubjectLead(context)
    ? MIDJOURNEY_FIXED_SINGLE_NORMAL_SUBJECT_LEAD
    : buildMidjourneySpecialSubjectPrompt(context.subject, context) || 'A 20-year-old adult East Asian woman';

  const bodyText = shouldUseFixedAiSingleSubjectLead(context)
    ? buildAiSingleBodyTypeAnchorText(valuesByLabel, context)
    : compactAiBodyTypeAnchorText(firstStructuredValue(valuesByLabel, ['Body Type']));
  const hairText = shouldUseFixedAiSingleSubjectLead(context)
    ? buildAiSingleHairAnchorText(valuesByLabel, context, { compact })
    : compactAiSourceText([
        firstStructuredValue(valuesByLabel, ['Hairstyle']),
        firstStructuredValue(valuesByLabel, ['Hair Styling State']),
        firstStructuredValue(valuesByLabel, ['Hair Color']),
      ].filter(Boolean).join(', '));
  const faceExpressionText = buildAiSingleFaceExpressionText(valuesByLabel, context, character);

  const subjectText = [
    shouldUseFixedAiSingleSubjectLead(context)
      ? ensureTerminalPeriod(subjectLead)
      : stripTerminalPromptPunctuation(subjectLead),
    [
      bodyText,
      hairText,
      faceExpressionText,
      specialPersonText,
      faceAccessoryText,
      headAccessoryText,
    ].filter(Boolean).join(', '),
  ].filter(Boolean).join(shouldUseFixedAiSingleSubjectLead(context) ? ' ' : ', ')
    .replace(/\.\s*,/g, ',')
    .replace(/,\s*\./g, '.')
    .replace(/\s*,\s*,+/g, ', ');
  return ensureTerminalPeriod(subjectText);
}

function buildAiFreedomWardrobeSentence(
  valuesByLabel,
  context,
  wardrobe,
  wardrobeColors,
  { compact = false } = {}
) {
  const characterCardMode = isCharacterProfileSubject(context.subject);
  const characterCardGroups = characterCardMode
    ? buildCharacterCardProfileGroups(context.subject, context.locks, wardrobe)
    : null;
  const characterCardLayerSources = characterCardMode
    ? getAiCharacterCardLayerSources(context, wardrobe)
    : [];
  const page1Wardrobe = characterCardMode && Array.isArray(wardrobe)
    ? wardrobe.filter((item) => !item?.meta?.characterCardLayer)
    : wardrobe;
  const page1ValuesByLabel = characterCardMode
    ? removeCharacterCardWardrobeValues(valuesByLabel, context, wardrobe)
    : valuesByLabel;
  const cardOutfitSourceText = characterCardMode
    ? characterCardLayerSources
      .filter((entry) => AI_CHARACTER_CARD_OUTFIT_LAYERS.has(entry.key))
      .map((entry) => entry.source)
      .concat(
        characterCardLayerSources.some((entry) => AI_CHARACTER_CARD_OUTFIT_LAYERS.has(entry.key))
          ? []
          : [characterCardGroups.outfit]
      )
      .filter(Boolean)
      .join(', ')
    : '';
  const cardOutfitText = cardOutfitSourceText
    ? buildAiCharacterCardOutfitCoreText(cardOutfitSourceText, context)
    : '';
  const selectedCardFillers = characterCardMode && shouldImportCharacterCardWardrobeLayers(context.locks)
    ? buildAiNormalWardrobeText(
        page1ValuesByLabel,
        context,
        page1Wardrobe,
        wardrobeColors,
        { majorRoleLimit: compact ? 1 : 2 }
      )
    : '';
  const characterCardAccessories = characterCardMode
    ? buildAiCharacterCardAccessoryText(
        [
          ...characterCardLayerSources
            .filter((entry) => AI_CHARACTER_CARD_ACCESSORY_LAYERS.has(entry.key))
            .map((entry) => entry.source),
          buildAiCharacterCardPage1AccessoryText(context, wardrobe),
        ]
          .filter(Boolean)
          .join(', ')
          .split(', ')
          .filter((fragment) => !/\b(?:glasses|eyeglasses|sunglasses|headphones?|earphones?)\b/i.test(fragment))
          .join(', '),
        context
      )
    : '';
  const wardrobeParts = characterCardMode
    ? [
        cardOutfitText,
        selectedCardFillers,
        characterCardAccessories,
      ]
    : [buildAiNormalWardrobeText(
        valuesByLabel,
        context,
        wardrobe,
        wardrobeColors,
        { majorRoleLimit: compact ? 1 : 2 }
      )];
  const protectedLayerSources = protectNewLayeredHemSources(wardrobeParts.join(', '));
  const wardrobeText = protectedLayerSources.restore(uniqueAiWardrobeValues(protectedLayerSources.text.split(/,\s*/)).join(', '));
  const visibleWardrobeText = stripAiUpperCropBoundaryText(wardrobeText, context);
  const visibleFitAnchors = getExplicitWardrobeFitAnchors(
    context,
    Array.isArray(wardrobe) ? extractWardrobeSlots(wardrobe) : null,
  );
  const finalWardrobeText = appendMissingExplicitWardrobeFitAnchors(
    dedupeAiLowerCropBoundary(visibleWardrobeText),
    visibleFitAnchors,
  );
  return finalWardrobeText ? ensureTerminalPeriod(`Wearing ${finalWardrobeText}`) : '';
}

function buildAiFreedomPoseSentence(context, character) {
  if (context.subject?.count !== 1) return '';
  const characterSlots = extractCharacterSlots(character);
  const poseComposer = characterSlots.poseComposer;
  if (!poseComposer || isNoneLikeItem(poseComposer)) return '';
  return ensureTerminalPeriod(stripMarkdown(context.projectedCanonicalPoseText || '').replace(/\s+/g, ' ').trim());
}

function buildAiFreedomSceneSentence(valuesByLabel, context, { maxClauses = 3, part = 'all' } = {}) {
  if (isCarriageFixedSet(context.carriageFixedSceneSource)) return carriageSceneText(context.carriageFixedSceneSource,
    { compact: true, background: context.fixedSetBackgroundState });
  if (isStationFixedSet(context.stationFixedSceneSource)) return [
    stationSceneText(context.stationFixedSceneSource, { compact: true }),
  ].filter(Boolean).join(' ');
  if (isFixedCompositionSetActive(context?.fixedCompositionSet)) {
    if (isStationFixedSet(context.fixedCompositionSet) || isCarriageFixedSet(context.fixedCompositionSet)) return buildAiFixedCompositionSceneClause(context);
    const fixedScene = AI_FIXED_SET_SCENE_PHRASES[context.fixedCompositionSet?.id] || '';
    return fixedScene ? ensureTerminalPeriod(capitalizePromptLead(compactAiSourceText(fixedScene))) : '';
  }

  const sceneSource = context.projectedScene?.worldSceneText
    || context.projectedScene?.locationText
    || firstStructuredValue(valuesByLabel, ['World Scene Architecture'])
    || firstStructuredValue(valuesByLabel, ['Location']);
  let clauses = splitAiSourceFragments(sceneSource);
  if (clauses.length < 2 && context.location && !isNoneLikeItem(context.location)) {
    const sceneMode = context.compositionVisibility?.scene?.mode === 'conciseSource'
      ? 'conciseSource'
      : 'compactSource';
    const projectedLocationFallback = projectSceneSourceText(context.location.en, sceneMode);
    const fallbackClauses = splitAiSourceFragments(projectedLocationFallback);
    if (fallbackClauses.length > clauses.length) clauses = fallbackClauses;
  }
  const conditionPattern = /\b(?:rain|snow|storm|fog|mist|wind|night|dusk|dawn|sunset|sunrise|daylight|overcast|cloudy|golden hour|post-rain|winter|summer|spring|autumn|late-afternoon|early-morning)\b/i;
  const physicalAnchorPattern = /\b(?:room|bed|cabinet|locker|sink|tiles?|shelf|table|desk|chair|sofa|window|door|wall|floor|counter|bench|curtain|railing|pavement|stair|books?|lamp|fixture|debris|foliage|plants?|trees?)\b/i;
  const primary = clauses[0] || '';
  const physicalAnchor = clauses.find((clause, index) => index > 0 && physicalAnchorPattern.test(clause));
  const condition = clauses.find((clause) => conditionPattern.test(clause));
  const selected = [primary, physicalAnchor, condition, ...clauses]
    .filter(Boolean)
    .filter((clause, index, all) => all.findIndex((item) => item.toLowerCase() === clause.toLowerCase()) === index)
    .slice(0, maxClauses);

  const visibleClauses = part === 'identity' ? selected.slice(0, 1)
    : part === 'details' ? selected.slice(1) : selected;
  const sceneText = visibleClauses.join(', ')
    .replace(/\bThe portrait takes place (?:inside|within) a real-scale [^,]+? set\b/gi, '')
    .replace(/,?\s*not a flat backdrop and not a tight subject portrait/gi, '')
    .replace(/,?\s*not a generic beach scene/gi, '')
    .replace(/,?\s*Treat the fixed set as the primary composition:?/gi, '')
    .replace(/,?\s*the camera is positioned[^,]*(?:,|$)/gi, '')
    .replace(/,?\s*Scene priority:[^,]*/gi, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/,\s*\./g, '.')
    .trim();
  return sceneText ? ensureTerminalPeriod(capitalizePromptLead(sceneText)) : '';
}

function buildAiFreedomLightingText(valuesByLabel, { compact = false, weatherText = '' } = {}) {
  const ambient = weatherText || compactAiSourceText(compactPromptClauses(
    firstStructuredValue(valuesByLabel, ['Ambient Light Conditions']),
    compact ? 1 : 2
  ));
  const subjectLight = compactAiSourceText(compactPromptClauses(
    firstStructuredValue(valuesByLabel, ['Subject Light Style']),
    compact ? 1 : 3
  ));
  return [ambient, subjectLight].filter(Boolean).join(', ');
}

function buildAiFreedomSceneWithLightingSentence(
  valuesByLabel,
  context,
  { maxSceneClauses = 4, compactLighting = false, part = 'all' } = {}
) {
  const scene = buildAiFreedomSceneSentence(valuesByLabel, context, { maxClauses: maxSceneClauses, part });
  const lighting = buildAiFreedomLightingText(valuesByLabel, { compact: compactLighting, weatherText: context.weatherText });
  const lightingSentence = lighting
    ? ensureTerminalPeriod(capitalizePromptLead(lighting))
    : '';
  if (!scene) return lightingSentence;
  if (!lighting) return scene;
  return `${scene} ${lightingSentence}`;
}

function buildAiFreedomImagingSentence(
  valuesByLabel,
  { compact = false, characterCard = false, adaptation = null, sceneIntegrated = false, stationFixed = false } = {}
) {
  const styleText = sceneIntegrated ? '' : firstStructuredValue(valuesByLabel, ['Photography Style']);
  const style = (
    styleText.match(/Inspired by [^.]+? image language/i)?.[0]
    || compactPromptClauses(styleText, 1)
  ).replace(/^Inspired by ([^,]+),\s*/i, '$1-inspired ');
  const lens = compactPromptClauses(
    firstStructuredValue(valuesByLabel, ['Lens']),
    stationFixed ? 6 : compact && !characterCard ? 1 : 2
  ).replace(/^shot on\s+/i, '');
  const lensAdaptation = (adaptation?.imagingAdditions || [])
    .filter((addition) => !stationFixed || !lens.toLowerCase().split(/\s*,\s*/).includes(addition.toLowerCase()))
    .join(', ');
  const parts = [
    style,
    lens,
    lensAdaptation,
    ...(sceneIntegrated ? [
      compactPromptClauses(firstStructuredValue(valuesByLabel, ['Aperture / Depth of Field']), 1),
      compactPromptClauses(firstStructuredValue(valuesByLabel, ['Shutter / Motion Blur']), 1),
    ] : []),
    compactPromptClauses(firstStructuredValue(valuesByLabel, ['Optical Effect']), 1),
    sceneIntegrated ? '' : compactPromptClauses(firstStructuredValue(valuesByLabel, ['Camera / Film']), compact ? 1 : 2),
  ].map((value) => compactAiSourceText(value)).filter(Boolean);
  return parts.length > 0 ? ensureTerminalPeriod(parts.join(', ')) : '';
}

const AI_LEGACY_SINGLE_RENDERER_HELPERS = [
  buildAiImageTypeLead,
  buildAiSingleSubjectAccessoryParts,
  buildAiSingleSubjectPromptText,
  buildAiMinimalSubjectLead,
  buildAiMinimalWardrobeClause,
  buildAiMinimalPoseClause,
  buildAiMinimalSceneClause,
  buildAiMinimalLightingClause,
  buildAiMinimalMoodTail,
];

// Legacy compact AI renderer. Its last caller, the MJ chest-up output, was removed
// on 2026-10-14; delete this chain in a dedicated dead-code cleanup, not here.
// eslint-disable-next-line no-unused-vars
function renderAiPrompt(promptModel, {
  compositionPromptModel = promptModel,
  subjectPromptModel = promptModel,
  wardrobePromptModel = promptModel,
  posePromptModel = promptModel,
  scenePromptModel = promptModel,
  imagingPromptModel = promptModel,
  midjourneyAdaptation = null,
  integrateMainScene = false,
  sceneMirrorReflectionText = '',
} = {}) {
  const {
    valuesByLabel,
    context,
    character,
    wardrobe,
    wardrobeColors,
  } = promptModel;

  if (context.subject?.count === 2 && !isSpecialSubject(context.subject)) {
    return renderAiDuoPrompt(valuesByLabel, context, wardrobe, wardrobeColors, {
      adaptation: midjourneyAdaptation,
    });
  }

  const subjectValuesByLabel = subjectPromptModel.valuesByLabel || valuesByLabel;
  const subjectContext = subjectPromptModel.context || context;
  const subjectWardrobe = subjectPromptModel.wardrobe || wardrobe;
  const subjectCharacter = subjectPromptModel.character || character;
  const wardrobeValuesByLabel = wardrobePromptModel.valuesByLabel || valuesByLabel;
  const wardrobeContext = wardrobePromptModel.context || context;
  const wardrobeSource = wardrobePromptModel.wardrobe || wardrobe;
  const wardrobeColorSource = wardrobePromptModel.wardrobeColors || wardrobeColors;
  const poseContext = posePromptModel.context || context;
  const poseCharacter = posePromptModel.character || character;
  const compositionContext = compositionPromptModel.context || context;
  const sceneValuesByLabel = scenePromptModel.valuesByLabel || valuesByLabel;
  const sceneContext = scenePromptModel.context || context;
  const imagingValuesByLabel = imagingPromptModel.valuesByLabel || valuesByLabel;

  // Main MJ and its same-state chest derivative opt into the same assembly;
  // excluded subject and capture modes retain their existing semantics.
  const poseComposer = extractCharacterSlots(character).poseComposer;
  const anchor = getPoseComposerOption(POSE_COMPOSER_ANCHOR_OPTIONS, poseComposer?.meta?.poseAnchorId);
  const supineSurfaceLed = poseComposer?.meta?.poseBaseId === 'lying'
    && poseComposer?.meta?.poseOrientationId === 'lying-supine'
    && (anchor?.meta?.supineSurfaceLed === true || poseComposer?.meta?.supineGroundOnly === true);
  const sceneIntegrated = integrateMainScene && context.subject?.count === 1
    && !isSpecialSubject(context.subject) && !isCharacterProfileSubject(context.subject)
    && !context.characterProfilePrompt
    && !isFixedCompositionSetActive(context.fixedCompositionSet)
    && !isStationFixedSet(context.stationFixedSceneSource) && !supineSurfaceLed;

  const policyKey = resolveAiPromptPolicyKey({
    characterCard: isCharacterProfileSubject(context.subject),
    completeLook: Boolean(
      firstStructuredValue(valuesByLabel, ['Special Outfit'])
      || firstStructuredValue(valuesByLabel, ['Outfit Preset'])
      || firstStructuredValue(valuesByLabel, ['Dress'])
    ),
  });
  const sceneIdentity = sceneIntegrated
    ? buildAiFreedomSceneSentence(sceneValuesByLabel, sceneContext, { maxClauses: 4, part: 'identity' }) : '';
  const fullSceneText = buildAiFreedomSceneWithLightingSentence(sceneValuesByLabel, sceneContext, {
    part: sceneIntegrated ? 'details' : 'all',
  });
  const compactSceneText = buildAiFreedomSceneWithLightingSentence(sceneValuesByLabel, sceneContext, {
    maxSceneClauses: 2,
    compactLighting: true,
    part: sceneIntegrated ? 'details' : 'all',
  });
  const adaptation = midjourneyAdaptation;
  const stationFixed = isStationFixedSet(context.fixedCompositionSet) || isStationFixedSet(context.stationFixedSceneSource)
    || isCarriageFixedSet(context.fixedCompositionSet) || isCarriageFixedSet(context.carriageFixedSceneSource);
  const fullImagingText = buildAiFreedomImagingSentence(imagingValuesByLabel, { adaptation, sceneIntegrated, stationFixed });
  const compactImagingText = buildAiFreedomImagingSentence(imagingValuesByLabel, {
    compact: true,
    characterCard: policyKey === 'characterCard',
    adaptation,
    sceneIntegrated,
    stationFixed,
  });
  const fullWardrobeText = buildAiFreedomWardrobeSentence(
    wardrobeValuesByLabel,
    wardrobeContext,
    wardrobeSource,
    wardrobeColorSource,
  );
  const compactWardrobeText = buildAiFreedomWardrobeSentence(
    wardrobeValuesByLabel,
    wardrobeContext,
    wardrobeSource,
    wardrobeColorSource,
    { compact: true },
  );
  const sceneReductions = isCompleteCompositionProjection(getCompositionVisibilityProjection(sceneContext))
    && policyKey !== 'characterCard'
    ? []
    : [compactSceneText];
  const fullSubjectText = buildAiFreedomSubjectSentence(
    subjectValuesByLabel,
    subjectContext,
    subjectWardrobe,
    subjectCharacter,
    wardrobeColorSource,
  );
  const compactSubjectText = buildAiFreedomSubjectSentence(
    subjectValuesByLabel,
    subjectContext,
    subjectWardrobe,
    subjectCharacter,
    wardrobeColorSource,
    { compact: true },
  );
  const sectionDefinitions = [
    { id: 'imageType', text: buildMidjourneyImageTypePromptLine(compositionContext) },
    {
      id: 'composition',
      text: [sceneIdentity ? `The setting is ${sceneIdentity}` : '', sceneMirrorReflectionText ? ensureTerminalPeriod(sceneMirrorReflectionText) : '', joinCompositionPromptText(
        ensureTerminalPeriod(buildCompositionPromptLine(compositionContext, { adaptation })),
        extractCharacterSlots(poseCharacter).poseComposer,
      )].filter(Boolean).join(' '),
    },
    {
      id: 'subject',
      text: fullSubjectText,
      reductions: [compactSubjectText],
    },
    {
      id: 'wardrobe',
      text: fullWardrobeText,
      reductions: [compactWardrobeText],
    },
    { id: 'projectedCanonicalPose', text: buildAiFreedomPoseSentence(poseContext, poseCharacter) },
    {
      id: 'scene',
      text: fullSceneText,
      reductions: sceneReductions,
    },
    {
      id: 'imaging',
      text: fullImagingText,
      reductions: [compactImagingText],
    },
  ];
  const sectionModel = createAiPromptSectionModel({
    policyKey,
    sections: sectionDefinitions,
    sceneIntegrated,
  });
  return renderAiPromptSectionModel(sectionModel);
}

// Main MJ owns this projection. The legacy AI renderer remains the unchanged
// same-state chest renderer; never pass this policy into shared source builders.
function buildNaturalMjWardrobe(promptModel, role = '', tagged = false) {
  const { context, wardrobe, wardrobeColors, valuesByLabel } = promptModel;
  const slots = extractWardrobeSlots(wardrobe);
  const projection = getCompositionVisibilityProjection(context);
  const names = [];
  const outfitDetails = item => item && context.garmentById?.(item.id)?.structure.features;
  const addSource = (source, item) => names.push(...extractMidjourneyItemNames(source, outfitDetails(item)));
  // Only the compact tagged version adds color and a distinguishing garment detail.
  // Keep the MJ projection and role ownership that admitted the item.
  const taggedName = (item, color, wardrobeRole, suffix = '') => {
    const base = projectedItemName(item);
    if (!base || base === 'bare feet') return base;
    if (wardrobeRole === 'headAccessory' && color) return compactPromptClauses(buildHeadAccessoryPrompt(item, color), 2);
    if (wardrobeRole === 'eyewear' && item === slots[`eyewear${suffix}`]) {
      return compactPromptClauses(buildEyewearPrompt(item, slots[`eyewear${suffix}Color`], slots[`eyewear${suffix}Placement`]), 2);
    }
    const colored = item.meta?.outerwear?.colorTargetsBody && color && !isNoneLikeItem(color)
      ? base + ', ' + describeWearableColorTarget('body panels', color)
      : composeItemWearableColorPrompt(item, base, color);
    const detail = splitPromptClauses(item.en)[1];
    const name = colored.replace(/\b(black|white|red|blue|green|grey|gray|pink|brown) \1\b/gi, '$1');
    return detail && !/[.!?;:]|\b(?:no|without|preserve|avoid|controlled|optional)\b/i.test(detail)
      && !name.toLowerCase().includes(detail.toLowerCase()) ? name + ' (' + detail + ')' : name;
  };
  const addPreset = (item, source, suffix = '') => {
    if (!item?.meta?.shirtBlackBottom) {
      if (tagged && item && source) {
        // A preset can bind different colors to the fabric and trim. Keep those
        // bindings together with the surviving garments in the projected source.
        const catalog = new Set(splitPromptClauses(item.en));
        const parts = splitPromptClauses(cleanGptDuoFullWardrobePart(source))
          .filter((part, i) => i < 2 || !catalog.has(part) || extractMidjourneyItemNames(part, outfitDetails(item)).length);
        names.push(parts.join(', ').replace(/^(?:a|an) /i, '').replace(/outfit palette: /gi, 'palette of '));
      } else addSource(source, item);
      return;
    }
    // Read only surviving projected garment identities. In particular, do not
    // recreate the shirt behind a closed coat or a bottom outside the crop.
    const shirt = String(source || '').match(/\b(short|long)-sleeve (?:button-up )?shirt\b/i)?.[0];
    if (shirt) {
      const color = wardrobeColors[`outfitPreset${suffix}PrimaryColor`] || wardrobeColors[`outfitPreset${suffix}Color`];
      names.push(composeWearableColorPrompt(shirt, color).replace(/,\s*/g, ' '));
    }
    if (/\bblack hot pants\b/i.test(source)) names.push('black hot pants');
    if (/\bblack bodycon mini skirt\b/i.test(source)) names.push('black bodycon mini skirt');
  };
  const addItem = (item, wardrobeRole) => {
    if (item && !isNoneLikeItem(item) && !(isCharacterProfileSubject(context.subject) && isCharacterCardLayerSlot(item))
      && shouldProjectWardrobeRole(projection, wardrobeRole, item.en)) {
      if ((hasAdjustedTop(context) || hasManualLiftTop(context)) && wardrobeRole === 'top') {
        names.push(composeWearableColorPrompt(item.en, wardrobeColors.topColor).replace(/,\s*/g, ' '));
        return;
      }
      const colorSuffix = item.meta?.wardrobeRole === 'a' ? 'A' : item.meta?.wardrobeRole === 'b' ? 'B' : '';
      if (isDistressedDenimOveralls(item)) {
        names.push(colorDenimOveralls(item.en, wardrobeColors[`bottom${colorSuffix}Color`]));
      } else if (isLowSlungDenimOveralls(item)) {
        names.push(`${composeWearableColorPrompt(item.en.replace(` ${LOW_SLUNG_OVERALLS_WEARING}`, ''), wardrobeColors[`bottom${colorSuffix}Color`]).replace(/,\s*/g, ' ')} ${LOW_SLUNG_OVERALLS_WEARING}`);
      } else {
        const color = wardrobeColors[`${wardrobeRole}${colorSuffix}Color`];
        const name = item.meta?.jewelry ? item.en : tagged ? taggedName(item, color, wardrobeRole, colorSuffix) : projectedItemName(item);
        names.push(name);
      }
      if (item.meta?.underlayer) {
        const { item: layer, color } = item.meta.underlayer;
        names.push(tagged ? taggedName(layer, color) : projectedItemName(layer));
      }
      if (wardrobeRole === 'legwear' && /lace garter belt/i.test(item.en)) names.push('lace garter belt');
    }
  };
  if (isDedicatedSpecialSubject(context.subject)) {
    if (['european-knight', 'sengoku-samurai'].includes(context.subject.id)) addSource(buildMidjourneySpecialSubjectPrompt(context.subject, context));
    return uniqueNames(names);
  }
  if (role) {
    const suffix = role === 'a' ? 'A' : 'B';
    const roleSpecial = slots[`specialOutfit${suffix}`];
    const special = roleSpecial && !isNoneLikeItem(roleSpecial) ? roleSpecial : slots.specialOutfit;
    if (special && !isNoneLikeItem(special)) {
      addSource(buildGptDuoSpecialOutfitText(special, wardrobeColors[`completeLookPalette${suffix}`] || wardrobeColors.completeLookPalette, context), special);
    } else {
      const hasRoleMain = ['outfitPreset', 'dress', 'top', 'pants', 'skirt']
        .some(key => slots[`${key}${suffix}`] && !isNoneLikeItem(slots[`${key}${suffix}`]));
      const mainSuffix = hasRoleMain ? suffix : '';
      const preset = slots[`outfitPreset${mainSuffix}`];
      if (preset && !isNoneLikeItem(preset)) {
        addPreset(preset, hasRoleMain ? buildGptDuoRoleMainWardrobeText(slots, wardrobeColors, role, context)
          : buildGptDuoSharedMainWardrobeText(slots, wardrobeColors, context), mainSuffix);
      } else {
        const dress = slots[`dress${mainSuffix}`];
        addItem(dress, 'dress');
        if (!dress || isNoneLikeItem(dress)) {
          addItem(slots[`top${mainSuffix}`], 'top');
          addItem(slots[`pants${mainSuffix}`], 'bottom');
          addItem(slots[`skirt${mainSuffix}`], 'bottom');
        }
      }
      for (const key of ['outerwear', 'legwear', 'shoes', 'waistAccessory']) {
        addItem(slots[`${key}${suffix}`], key);
        addItem(slots[key], key);
      }
    }
  } else if (isCharacterProfileSubject(context.subject)) {
    for (const layer of getAiCharacterCardLayerSources(context, wardrobe)) {
      const source = filterCompleteLookPromptForFraming(layer.source, context);
      const reviewed = context.subject.projectedCardLayers?.[layer.key]?.name
        ?? MIDJOURNEY_CARD_ITEM_NAMES[context.subject.id]?.[layer.key];
      if (source) names.push(...(reviewed ? reviewed.split(', ') : extractMidjourneyItemNames(source)));
    }
    // Selected card layers may be combined with PAGE1 garments in the vacant slots.
    // These are already resolved/projected; card-owned slots are skipped by addItem.
    for (const [key, wardrobeRole] of [['dress', 'dress'], ['top', 'top'], ['pants', 'bottom'], ['skirt', 'bottom'],
      ['outerwear', 'outerwear'], ['legwear', 'legwear'], ['shoes', 'shoes'], ['waistAccessory', 'waistAccessory']]) {
      addItem(slots[key], wardrobeRole);
    }
  } else {
    const complete = firstStructuredValue(valuesByLabel, ['Special Outfit', 'Outfit Preset']);
    if (complete) {
      if (firstStructuredValue(valuesByLabel, ['Special Outfit'])) addSource(complete, slots.specialOutfit);
      else addPreset(slots.outfitPreset, complete);
    }
    else {
      addItem(slots.dress, 'dress');
      if (!slots.dress || isNoneLikeItem(slots.dress)) {
        addItem(slots.top, 'top');
        addItem(slots.pants, 'bottom');
        addItem(slots.skirt, 'bottom');
      }
    }
    addItem(slots.outerwear, 'outerwear');
    if (!slots.specialOutfit || isNoneLikeItem(slots.specialOutfit)) {
      addItem(slots.legwear, 'legwear');
      addItem(slots.shoes, 'shoes');
      addItem(slots.waistAccessory, 'waistAccessory');
    }
  }
  const suffix = role === 'a' ? 'A' : role === 'b' ? 'B' : '';
  const garmentCount = names.length;
  for (const key of ['headAccessory', 'eyewear', 'earrings', 'neckAccessory', 'headphones', 'faceCovering', 'nosePiercing', 'lipPiercing']) {
    const item = slots[`${key}${suffix}`] || slots[key];
    addItem(item, ['headphones', 'faceCovering', 'nosePiercing', 'lipPiercing'].includes(key) ? 'eyewear' : key);
  }
  const actor = context.performance?.[suffix || 'single'];
  if (actor?.rows.length || actor?.active.expression) names.unshift(...names.splice(garmentCount));
  if (tagged) return uniqueNames(names);
  return uniqueNames(names).flatMap(name => name.endsWith(OVERALLS_STRAPS) ? [name] : splitNaturalWardrobeItems(name));
}

function buildNaturalMjSubject(promptModel) {
  if (promptModel.context.referencePersonPreview) {
    return naturalSentence([promptModel.context.subject.en, firstStructuredValue(promptModel.valuesByLabel, ['Expression'])].filter(Boolean).join(', '));
  }
  const { context, wardrobe, valuesByLabel, character } = promptModel;
  const value = label => firstStructuredValue(valuesByLabel, [label]);
  const slots = extractCharacterSlots(character);
  if (isCharacterProfileSubject(context.subject)) {
    const groups = buildCharacterCardProfileGroups(context.subject, context.locks, wardrobe);
    const identity = [groups.distinctiveFeatures || [groups.facialGeometry, groups.eyeSignature,
      groups.noseSignature, groups.mouthSignature].filter(Boolean).join(', '), groups.skinSignature, groups.makeup]
      .filter(Boolean).map(naturalIdentity);
    const hair = compactAiCharacterCardHairText(groups.hair, buildCharacterCardHairVariantText(context.subject, context.locks));
    return naturalSentence(['A 20-year-old adult East Asian woman', ...identity, hair, value('Expression')].filter(Boolean).join(', '));
  }
  if (isDedicatedSpecialSubject(context.subject)) {
    const source = buildMidjourneySpecialSubjectPrompt(context.subject, context);
    const identity = context.subject.id === 'european-knight'
      ? 'A realistic adult female medieval European knight'
      : context.subject.id === 'sengoku-samurai' ? 'A realistic adult female Japanese Sengoku samurai' : naturalIdentity(source);
    return naturalSentence([identity, value('Hairstyle'), value('Hair Color'), value('Expression')].filter(Boolean).join(', '));
  }
  if (context.subject.count === 2) {
    const roles = [1, 2].map(index => ['Facial Features', 'Skin Details', 'Hairstyle', 'Hair Styling State', 'Hair Color']
      .map(label => compactPromptClauses(value(`Woman ${index} ${label}`).replace(/^woman [12] has\s+/i, ''), 2)).filter(Boolean));
    const shared = roles[0].filter(part => roles[1].includes(part));
    const bodies = [value('Woman 1 Body Type') ? midjourneyBodyDescription(slots.bodyTypeA) : '',
      value('Woman 2 Body Type') ? midjourneyBodyDescription(slots.bodyTypeB) : ''];
    const bodyText = bodies[0] && bodies[0] === bodies[1]
      ? `Both women have ${bodies[0][0].toLowerCase()}${bodies[0].slice(1)}`
      : [bodies[0] ? midjourneyBodyDescription(slots.bodyTypeA, 'a') : '',
        bodies[1] ? midjourneyBodyDescription(slots.bodyTypeB, 'b') : ''].filter(Boolean).join(' ');
    return [applyDefaultEthnicity('Two 20-year-old adult women.', context.defaultEthnicity), ...[1, 2].map(index => {
      const description = roles[index - 1].filter(part => !shared.includes(part)).join(', ');
      return description ? naturalSentence(`The ${index === 1 ? 'first' : 'second'} woman has ${description}`) : '';
    }), shared.length ? naturalSentence(`Both have ${shared.join(', ')}`) : '', naturalSentence(value('Duo Expression')),
    bodyText, rolePerformance(context, 'A'), rolePerformance(context, 'B')].filter(Boolean).join(' ');
  }
  const facialItem = extractCharacterSlots(character).facialFeatures;
  const face = [compactPromptClauses(facialItem?.mj?.face || value('Facial Features'), 3),
    subjectPerformance(context) ? '' : (context.performance?.single?.active.expression || expressionHasReviewedEyesAndMouth(slots.expression?.id))
      ? value('Expression') : compactPromptClauses(value('Expression'), 1)].filter(Boolean).join(', ');
  const hair = [compactPromptClauses(value('Hairstyle'), 1), compactPromptClauses(value('Hair Styling State'), 1), compactPromptClauses(value('Hair Color'), 1)].filter(Boolean).join(', ');
  const specialSource = value('Special Outfit') || buildSpecialOutfitPrompt(extractWardrobeSlots(wardrobe).specialOutfit);
  const specialPerson = extractAiSpecialPersonFragments(specialSource, context)
    .map(naturalIdentity).filter(Boolean).join(', ');
  return [naturalSentence(context.characterProfilePrompt ? naturalIdentity(context.characterProfilePrompt) : ordinarySingleIdentity(context) || applyDefaultEthnicity('A 20-year-old adult woman', context.defaultEthnicity)),
    naturalSentence([face, compactPromptClauses(value('Skin Details'), 1), hair, specialPerson].filter(Boolean).join(', ')),
    !context.characterProfilePrompt && value('Body Type') ? midjourneyBodyDescription(slots.bodyType) : ''].filter(Boolean).join(' ');
}

function buildMainMjWardrobeSentence(promptModel, duo, tagged = false) {
  if (duo) {
    const roles = ['a', 'b'].map(role => buildNaturalMjWardrobe(promptModel, role, tagged));
    const shared = roles[0].filter(name => roles[1].includes(name));
    return [...roles.map((names, index) => naturalWardrobeSentence(
      names.filter(name => !shared.includes(name)), `The ${index === 0 ? 'first' : 'second'} woman`)),
    naturalWardrobeSentence(shared, 'Both')].filter(Boolean).join(' ');
  }
  return naturalWardrobeSentence(buildNaturalMjWardrobe(promptModel, '', tagged));
}

function renderMainNaturalMidjourney(promptModel, sceneMirrorReflectionText, subjectFraming) {
  const { context, character, valuesByLabel } = promptModel;
  const adaptation = buildMidjourneyFramingPoseAdaptation(context, {
    manualSubjectPlacement: Boolean(subjectFraming?.subjectPlacementId),
  });
  const duo = context.subject.count === 2 && !isSpecialSubject(context.subject);
  const stationFixed = isStationFixedSet(context.fixedCompositionSet) || isStationFixedSet(context.stationFixedSceneSource)
    || isCarriageFixedSet(context.fixedCompositionSet) || isCarriageFixedSet(context.carriageFixedSceneSource);
  const style = context.style && !isNoneLikeItem(context.style) ? compactPromptClauses(context.style.en, 5) : '';
  // Restore selected style/film in main MJ while preserving the optical policy.
  const optics = buildAiFreedomImagingSentence(valuesByLabel, { adaptation, sceneIntegrated: true, stationFixed });
  const film = compactPromptClauses(firstStructuredValue(valuesByLabel, ['Camera / Film']), 6);
  const direction = subjectPerformance(context);
  const performance = direction && !isCharacterProfileSubject(context.subject) && !isDedicatedSpecialSubject(context.subject) && !context.referencePersonPreview
    ? [firstStructuredValue(valuesByLabel, ['Expression']), direction].filter(Boolean).map(naturalSentence).join(' ')
    : naturalSentence(direction);
  const parts = {
    imageType: context.observationCapture ? context.imageTypePreset.en : buildMidjourneyImageTypePromptLine(context),
    composition: [
      joinCompositionPromptText(ensureTerminalPeriod(buildCompositionPromptLine(context, { adaptation })), extractCharacterSlots(character).poseComposer),
      subjectFramingPrompt(subjectFraming, { compact: true }),
    ].filter(Boolean).join(' '),
    subject: buildNaturalMjSubject(promptModel),
    pose: duo ? buildAiDuoDirectSentence(context.duoDirection || buildAiDuoPoseText(valuesByLabel)) : buildAiFreedomPoseSentence(context, character),
    wardrobe: buildMainMjWardrobeSentence(promptModel, duo),
    scene: [buildAiFreedomSceneWithLightingSentence(valuesByLabel, context), naturalSentence(sceneMirrorReflectionText)].filter(Boolean).join(' '),
    imaging: [naturalSentence(style), optics, naturalSentence(film)].filter(Boolean).join(' '),
  };
  if (context.writingVersions) context.writingVersions.ai = renderWritingMj(parts, {
    performance,
    taggedWardrobe: buildMainMjWardrobeSentence(promptModel, duo, true),
    compactStyle: compactPromptClauses(style, 1), compactFilm: compactPromptClauses(film, 1),
    optics, styleFilm: [style, film].filter(Boolean).map(naturalSentence).join(' '),
    location: [buildAiFreedomSceneSentence(valuesByLabel, context, { maxClauses: 4 }), naturalSentence(sceneMirrorReflectionText)].filter(Boolean).join(' '),
    lighting: naturalSentence(buildAiFreedomLightingText(valuesByLabel)),
    compactLocation: buildAiFreedomSceneSentence(valuesByLabel, context, { maxClauses: 2 }),
    compactLighting: buildAiFreedomLightingText(valuesByLabel, { compact: true }),
    reflection: naturalSentence(sceneMirrorReflectionText),
    hair: ['Hairstyle', 'Hair Styling State', 'Hair Color'].map(label => compactPromptClauses(firstStructuredValue(valuesByLabel, [label]), 1)).filter(Boolean).join(', '),
  });
  return renderNaturalMidjourney({ ...parts, subject: [parts.subject, performance].filter(Boolean).join(' ') });
}

function resolveMainSubjectFraming(context) {
  const framingId = context.framing?.id;
  if (!isSubjectFramingAvailable({
    subjectCount: context.subject?.count,
    framingId,
    managed: isFixedCompositionSetActive(context.fixedCompositionSet) || isSpecialSubject(context.subject) || context.subject?.reference
      || context.referencePersonPreview || context.characterProfilePrompt || context.observationCapture
      || context.rawLocks?.framingId !== framingId,
  })) return null;
  return effectiveSubjectFraming(context.rawLocks);
}

// Build the independent Grok Imagine output from this generation’s resolved sources.
function buildGrokImaginePrototype(context, character, wardrobe, wardrobeColors) {
  if (![1, 2].includes(context.subject?.count)) return null;
  const cardMode = isCharacterProfileSubject(context.subject);
  const captureComposition = context.captureComposition;
  const chestCapture = captureComposition?.bucket === COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP;
  const waistOrKneeCapture = captureComposition?.bucket === COMPOSITION_VISIBILITY_BUCKETS.MEDIUM_WAIST
    || captureComposition?.bucket === COMPOSITION_VISIBILITY_BUCKETS.COWBOY_KNEE;
  const croppedCapture = chestCapture || waistOrKneeCapture;
  let prototypeWardrobe = projectClosedOuterwearWardrobe(wardrobe).map(item => {
    if (!item?.meta?.suppressSpecialOutfitHairstyle) return item;
    const source = item.en || '';
    const accessories = [
      ...source.matchAll(/\b(?:hair|braid)\s+(?:tucked\s+)?under\s+((?:a|an|the)\s+[^,.]*(?:headscarf|beanie|cap|hat)\b[^,.]*)/gi),
      ...source.matchAll(/\b(?:and|with)\s+([^,.]*\bhair clips?\b[^,.]*)/gi),
    ].map(match => match[1]);
    const withoutHair = stripSpecialOutfitHairstyleDescription(source);
    const missing = accessories.filter(accessory => !withoutHair.toLowerCase().includes(accessory.toLowerCase()));
    return { ...item, en: [withoutHair, ...missing].filter(Boolean).join(', '),
      meta: { ...item.meta, suppressSpecialOutfitHairstyle: false } };
  });
  let prototypeColors = wardrobeColors;
  // The face-detail source builder discards this explicit lock before the shared
  // structured result is created. Recover only that concrete catalog selection;
  // never re-roll an unresolved item or color, nor override another owner.
  const originalSlots = extractWardrobeSlots(prototypeWardrobe);
  const isEarlyCloseup = context.framing?.meta?.visibility === 'close';
  if (isEarlyCloseup && originalSlots.headAccessory && !prototypeColors.headAccessoryColor) {
    prototypeColors = { ...prototypeColors, headAccessoryColor: getGarmentColorOption(context.locks?.headAccessoryColorId) };
  }
  if (isEarlyCloseup && !context.referencePersonPreview && context.subject.count === 1 && !cardMode && !isDedicatedSpecialSubject(context.subject)
      && !originalSlots.specialOutfit && !originalSlots.headAccessory && context.locks?.headAccessoryId
      && !isRandomLockValue(context.locks.headAccessoryId)) {
    const item = getControlOptionById(getLockControls(), 'headAccessoryId', context.locks.headAccessoryId);
    if (item && !isNoneLikeItem(item)) {
      prototypeWardrobe = [...prototypeWardrobe, item];
      prototypeColors = { ...wardrobeColors, headAccessoryColor: getGarmentColorOption(context.locks.headAccessoryColorId) };
    }
  }
  if (isEarlyCloseup && !context.referencePersonPreview && context.subject.count === 1 && !cardMode && !isDedicatedSpecialSubject(context.subject)
      && !originalSlots.specialOutfit && !originalSlots.outfitPreset && !originalSlots.dress) {
    const restored = [];
    const addModifier = (key, token, lookup, existing) => {
      if (existing || !context.locks?.[key] || isRandomLockValue(context.locks[key])) return;
      const selected = lookup(context.locks[key]);
      if (selected && !isNoneLikeItem(selected)) restored.push(createSyntheticWardrobeModifier(token, selected));
    };
    if (originalSlots.top) {
      addModifier('topFitId', '上身版型-top-fit', getTopFitOption, originalSlots.topFit);
      addModifier('topStylingId', '上身穿法-top-styling', getTopStylingOption, originalSlots.topStyling);
    }
    if (originalSlots.pants || originalSlots.skirt) {
      addModifier('bottomFitId', '下身版型-bottom-fit', getBottomFitOption, originalSlots.bottomFit);
      addModifier('bottomRiseId', '下身腰線-bottom-rise', getSingleBottomRiseOption, originalSlots.bottomRise);
      if (!originalSlots.bottomPattern && context.locks?.bottomPatternId && !isRandomLockValue(context.locks.bottomPatternId)) {
        const pattern = getControlOptionById(getLockControls(), 'bottomPatternId', context.locks.bottomPatternId);
        if (pattern && !isNoneLikeItem(pattern)) restored.push(pattern);
      }
    }
    if (restored.length) prototypeWardrobe = resolveBottomRiseCompatibility([...prototypeWardrobe, ...restored]);
  }
  if (isEarlyCloseup && context.subject.count === 2 && !context.referencePersonPreview) {
    const slots = extractWardrobeSlots(prototypeWardrobe);
    const restored = [];
    for (const suffix of ['A', 'B']) {
      if (slots.specialOutfit || slots[`specialOutfit${suffix}`]) continue;
      const roleAddons = [
        [`outerwear${suffix}`, `outerwear${suffix}Id`, 'outerwear'],
        ...['Fit', 'Pattern', 'Opening', 'Styling'].map(part => [`outerwear${suffix}${part}`, `outerwear${suffix}${part}Id`, `outerwear${part}`]),
        ...['legwear', 'shoes', 'headAccessory', 'eyewear', 'earrings', 'neckAccessory', 'waistAccessory'].map(slot => [`${slot}${suffix}`, `${slot}${suffix}Id`, slot]),
        [`eyewear${suffix}Color`, `eyewear${suffix}ColorId`, 'eyewearColor'],
        [`eyewear${suffix}Placement`, `eyewear${suffix}PlacementId`, 'eyewearPlacement'],
      ];
      for (const [slot, key, layerSlot] of roleAddons) {
        const id = context.locks?.[key];
        if (slots[slot] || !id || isRandomLockValue(id)) continue;
        const item = getControlOptionById(getLockControls(), key, id);
        if (item && !isNoneLikeItem(item)) restored.push({ ...item, id: `${item.id}:${suffix.toLowerCase()}`,
          meta: { ...item.meta, wardrobeRole: suffix.toLowerCase(), layerSlot } });
      }
      for (const [name, lock] of [['top', 'top'], ['bottom', 'bottom'], ['dress', 'dress'], ['shoes', 'shoes'], ['legwear', 'legwear'], ['outerwear', 'outerwear'], ['headAccessory', 'headAccessory']]) {
        const key = `${name}${suffix}Color`;
        if (!prototypeColors[key]) prototypeColors = { ...prototypeColors, [key]: getGarmentColorOption(context.locks?.[`${lock}${suffix}ColorId`]) };
      }
    }
    if (restored.length) prototypeWardrobe = projectClosedOuterwearWardrobe(resolveBottomRiseCompatibility([...prototypeWardrobe, ...restored]));
  }
  const bucket = croppedCapture ? captureComposition.bucket : COMPOSITION_VISIBILITY_BUCKETS.UNCONSTRAINED;
  const prototypeContext = {
    ...context,
    subject: projectCharacterWardrobe(context.subject, context.wardrobeView),
    compositionVisibility: { ...COMPOSITION_VISIBILITY_CONTRACT[bucket], bucket },
  };
  prototypeContext.projectedScene = buildProjectedScene(prototypeContext);
  prototypeWardrobe = projectGestureWardrobe(prototypeWardrobe, prototypeContext);
  prototypeWardrobe = projectTightFitTension(prototypeWardrobe, context);
  prototypeWardrobe = projectShootingWardrobe(prototypeWardrobe, prototypeContext);
  const sections = buildStructuredPromptSections(prototypeContext, character, prototypeWardrobe, prototypeColors, context.lightDirection, context.film);
  const source = buildGptPromptSectionSources(sections.valuesByLabel, prototypeContext, { includeBodyType: true });
  const slots = extractCharacterSlots(character);
  const value = item => item && !isNoneLikeItem(item) ? item.en : '';
  const wardrobeText = getStructuredValues(sections.valuesByLabel,
    ['Outerwear', 'Special Outfit', 'Outfit Preset', 'Dress', 'Top', 'Pants', 'Skirt', 'Legwear', 'Shoes', 'Waist Accessory']).map(cleanGptDuoFullWardrobePart).join(', ');
  const pose = croppedCapture
    ? capturePoseText(context.observationCapture, chestCapture, waistOrKneeCapture)
    : slots.poseComposer && !isNoneLikeItem(slots.poseComposer) ? buildProjectedCanonicalPoseText(prototypeContext, slots.poseComposer)
      : [slots.actionPose, slots.specialAction, slots.pose, slots.duoPose, slots.duoPoseBase].filter(item => item && !isNoneLikeItem(item)).map(item => item.en).join(' ');
  const fixed = isFixedCompositionSetActive(context.fixedCompositionSet);
  const fixedSceneSource = value(context.fixedCompositionSet)?.replace(/Sky color, cloud shape, sun strength, water brightness, and weather mood are controlled by the selected ambient light and subject-light options, not by this fixed set\.\s*/i, '');
  const scene = fixed ? [fixedSceneSource,
    (context.fixedSetPosition?.carriagePose || context.fixedSetPosition?.stationPose) ? '' : value(context.fixedSetPosition),
    value(context.fixedSetBackgroundState), value(context.fixedSetCaptureMode), value(context.fixedSetPerformanceState),
  ].filter(Boolean).map(ensureTerminalPeriod).join(' ') : [
    getImportedWorldSceneArchitectureText(prototypeContext),
    chestCapture ? captureChestScene(context.observationCapture)
      : prototypeContext.lawsonPosition ? prototypeContext.projectedScene.locationText : value(prototypeContext.location),
    prototypeContext.projectedScene.sceneAccentText,
  ].filter(Boolean).join(', ');
  const orbitText = isStationFixedSet(context.fixedCompositionSet) ? stationSubjectFacingText(context.orbit)
    : isCarriageFixedSet(context.fixedCompositionSet) ? carriageCameraText(context.orbit) : value(context.orbit);
  const aspect = context.aspectRatio?.id !== 'none' ? context.aspectRatio?.en : '';
  const duo = context.subject?.count === 2;
  const duoSlots = extractWardrobeSlots(prototypeWardrobe);
  const duoWardrobe = duo ? buildGptDuoFullWardrobeRoleTexts(duoSlots, prototypeColors, prototypeContext) : null;
  const duoRoles = duo ? ['a', 'b'].map((role, index) => {
    const number = index + 1;
    const body = slots[`bodyType${role.toUpperCase()}`];
    const roleText = buildGptDuoRoleSubjectText(role, slots, duoSlots, duoWardrobe, prototypeColors, context)
      .replace(new RegExp(`^Woman ${number}:\\s*Has `), `Woman ${number} has `)
      .replace(new RegExp(`^Woman ${number}:\\s*Wears `), `Woman ${number} wears `)
      .replace(/\s+Wears /g, ` Woman ${number} wears `);
    return [body && !isNoneLikeItem(body) ? `Woman ${number} has ${body.en}.` : '', roleText].filter(Boolean).join(' ');
  }).join(' ') : '';
  const profileSubject = croppedCapture ? projectCharacterProfileSubject(prototypeContext.subject, prototypeContext.compositionVisibility) : prototypeContext.subject;
  const groups = cardMode ? buildCharacterCardProfileGroups(profileSubject, context.locks, prototypeWardrobe) : null;
  const cardLead = groups?.identityAndBody?.match(/^a\s+20-year-old\s+adult\s+[^,]*?\bwoman\b/i)?.[0] || '';
  const cardIdentity = cardMode ? [cardLead, groups.facialGeometry, groups.eyeSignature, groups.noseSignature, groups.mouthSignature, groups.skinSignature, groups.makeup, groups.body, groups.distinctiveFeatures, groups.hair, buildCharacterCardHairVariantText(context.subject, context.locks)].filter(Boolean).join(', ') : '';
  if (cardMode && !cardLead) return null;
  const cardOutfit = croppedCapture ? filterCompleteLookPromptForFraming(groups?.outfit, prototypeContext) : groups?.outfit;
  const cardAccessories = croppedCapture ? filterCompleteLookPromptForFraming(groups?.accessories, prototypeContext) : groups?.accessories;
  const framingText = captureComposition?.framingText || value(context.framing);
  const subjectFraming = captureComposition?.sizeText || subjectFramingPrompt(resolveMainSubjectFraming(context));
  const cameraView = [framingText, value(context.angle), orbitText].filter(Boolean).join(', ');
  const values = [
    duo ? `${context.subject.en}. ${duoRoles}` : cardMode ? [cardIdentity, subjectPerformance(context)].filter(Boolean).join(', ') : source.subjectText ? `${source.subjectLead} ${source.subjectText}` : '',
    pose,
    duo ? value(slots.duoExpression) : '',
    cardMode ? [cardOutfit, cardAccessories, shouldImportCharacterCardWardrobeLayers(context.locks) ? wardrobeText : ''].filter(Boolean).join(', ') : !duo && wardrobeText ? `She wears ${wardrobeText}` : '',
    scene,
    [aspect, cameraView].filter(Boolean).join(', '),
    subjectFraming,
    [value(context.lighting), value(context.lightDirection)].filter(Boolean).join(', '),
    [value(context.style), value(context.lens), value(context.aperture), value(context.shutter), value(context.opticalEffect), value(context.film)].filter(Boolean).join(', '),
    value(context.imageTypePreset),
    cardMode ? groups.photographicDirection : '',
  ];
  const text = polishPublicPromptText(values.map(x => ensureTerminalPeriod(cleanGptSinglePromptText(x))).filter(Boolean).join(' '));
  if (/\b(?:controlled by|selection control|fallback|wardrobe integrity|fixed-set rule)\b/i.test(text)) return null;
  if (context.writingVersions && text) {
    const byLabel = sections.valuesByLabel;
    const field = label => cleanGptSinglePromptText(joinNaturalPromptValues(getStructuredValues(byLabel, [label])));
    const labels = names => names.map(label => [label, field(label)]);
    const ordinary = !duo && !cardMode;
    const identityFields = ordinary
      ? labels(['Subject Count', 'Reference Guidance', 'Body Type'])
      : [['Subject', values[0]]];
    const clothingLabels = ['Outerwear', 'Special Outfit', 'Outfit Preset', 'Dress', 'Top', 'Pants', 'Skirt', 'Legwear', 'Shoes', 'Waist Accessory'];
    const clothingFields = ordinary ? clothingLabels.map(label => [label,
      getStructuredValues(byLabel, [label]).map(cleanGptDuoFullWardrobePart).join(', ')]) : [['Wardrobe', values[3]]];
    const appearance = ordinary ? labels(['Facial Features', 'Hairstyle', 'Hair Styling State', 'Hair Color', 'Skin Details',
      'Expression', 'Character Identity', ...(byLabel.has('Subject Accessories') ? [] : ['Head Accessory'])]) : [];
    const direction = subjectPerformance(context);
    const ordered = direction || context.performance?.single?.active.expression;
    const fields = [
      ...identityFields, ...(ordered && ordinary ? [...appearance, ['Performance', direction]] : []), ...(ordinary && byLabel.has('Subject Accessories') ? singleSubjectAccessoryFields(duoSlots, prototypeColors) : []),
      ...clothingFields, ['Pose', pose], ...(ordered ? [] : appearance), ['Shared Expression', values[2]],
      ['Location', scene], ['Environment Mood', value(context.lighting)], ['Light Style', value(context.lightDirection)],
      ['Aspect Ratio', aspect], ['Film', value(context.film)], ['Angle', value(context.angle)], ['Orbit Angle', orbitText],
      ['Lens', value(context.lens)], ['Aperture', value(context.aperture)], ['Shutter', value(context.shutter)],
      ['Optical Effect', value(context.opticalEffect)], ['Framing', framingText], ['Composition', subjectFraming],
      ['Image Type', value(context.imageTypePreset)], ['Photography Style', value(context.style)], ['Photographic Direction', values[10]],
    ];
    context.writingVersions['grok-imagine'] = renderWritingGrok({
      fields, identity: values[0], pose, expression: values[2], clothes: values[3], scene,
      camera: { view: cameraView, aspect, placement: subjectFraming },
      lighting: values[7], imaging: { optics: [context.lens, context.aperture, context.shutter, context.opticalEffect].map(value).filter(Boolean).join(', '), film: value(context.film) },
      imageType: values[9], direction: [value(context.style), values[10]].filter(Boolean).join('. '), plural: duo,
    });
  }
  return text;
}

function buildScenePersonPerformance(context, character) {
  const { poseComposer, pose, actionPose, specialAction, expression } = extractCharacterSlots(character);
  const action = getSpecifiedAction(context.locks);
  const fixedPosition = context.fixedSetPosition;
  const sourceBound = isFixedCompositionSetActive(context.fixedCompositionSet)
    && fixedPosition?.en && !fixedPosition.id.endsWith('-free-interaction');
  const meta = poseComposer?.meta;
  const head = headOptionFromMeta(meta);
  const hasHead = isActivePoseComposerOption(head);
  const faceText = expression ? resolvePromptVariant(expression, 'expression', 1) : '';
  const result = {
    ...(faceText && !isNoneLikeItem(expression) && !action?.ownsExpression
      && { expression: { label: expression.zh, text: polishPublicPromptText(ensureTerminalPeriod(faceText)) } }),
    ...(hasHead && !action?.ownsHead && {
      head: {
        label: [head.zh, !head.meta?.headPostureOnly && headPostureById(meta?.headPostureId)?.zh].filter(Boolean).join('・'),
        text: `She has ${normalizePoseComposerHeadPhrase(head)}.`,
        withPose: action?.family === 'lying',
      },
    }),
  };
  const hasAnchor = meta?.poseAnchorId && meta.poseAnchorId !== 'none';
  const { gesture, prop } = context.poseResolution;
  const activeOption = (options, id) => options.find(option => option.id === id && isActivePoseComposerOption(option));
  const legacyHand = activeOption(POSE_COMPOSER_HAND_OPTIONS, meta?.poseHandId);
  const legacyProp = activeOption(POSE_COMPOSER_PROP_OPTIONS, meta?.posePropId);
  const selfie = [prop, legacyProp, legacyHand].find(option => option && (isPhoneProp(option.id) || isSelfiePoseHandOption(option)));
  if (selfie) result.capture = selfie.zh;
  if (sourceBound || actionPose || specialAction || hasAnchor) {
    result.pose = {
      label: (sourceBound ? fixedPosition : actionPose || specialAction || poseComposer).zh,
      support: 'source-scene',
    };
  } else if (action && poseComposer) {
    const text = applyIndoorKneel(applyIndoorLean(applyIndoorSeat(
      actionTextWithGesture(action, gesture, {}, prop === selfie ? null : prop).en, context.indoorSeat,
    ), context.indoorLean), context.indoorKneel);
    const support = context.indoorSeat?.selectedId || context.indoorLean?.selectedId
      || context.indoorKneel?.selectedId || getScenePersonActionSupport(action);
    result.pose = {
      label: [action.zh, gesture?.zh, action.ownsExpression && action.expressionLabel, action.ownsHead && action.headLabel].filter(Boolean).join('・'),
      text: polishPublicPromptText(text),
      ...(support && { support }),
      lying: action.family === 'lying' && !action.meta?.supineGroundOnly,
      closeCamera: action.ownsExpression || action.ownsHead || Boolean(action.meta?.cameraOrbit),
    };
  } else if (poseComposer || pose) {
    const components = meta && {
      base: activeOption(POSE_COMPOSER_BASE_OPTIONS, meta.poseBaseId),
      orientation: activeOption(POSE_COMPOSER_ORIENTATION_OPTIONS, meta.poseOrientationId),
      arrangement: activeOption(POSE_COMPOSER_ARRANGEMENT_OPTIONS, meta.poseArrangementId),
      handPose: legacyHand === selfie ? null : legacyHand,
      propAction: selfie ? null : prop || legacyProp,
    };
    const text = components ? buildPoseComposerSentence(components) : resolvePromptVariant(pose, 'pose', 1);
    if (text && !isNoneLikePromptText(text)) {
      const label = components ? Object.values(components).map(option => option?.zh).filter(Boolean).join('・') : pose.zh;
      result.pose = { text: polishPublicPromptText(ensureTerminalPeriod(text)), label };
    }
  }
  return result;
}

function buildPrompts(context, character, wardrobe, wardrobeColors, lightDirection, film, opticalEffect) {
  // Project only the main renderers. E still owns the selection, MJ ratio fallback and derivative sources.
  const sharedCaptureFraming = context.captureComposition?.grokOnly ? null : context.captureComposition;
  const bucket = sharedCaptureFraming?.bucket;
  const compositionVisibility = bucket
    ? retainResolvedWardrobe({ ...COMPOSITION_VISIBILITY_CONTRACT[bucket], bucket })
    : getCompositionVisibilityProjection(context);
  const poseComposer = extractCharacterSlots(character).poseComposer;
  const projectionContext = {
    ...context,
    compositionVisibility,
    sharedCaptureFraming,
    ...(bucket === COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP && {
      location: { ...context.location, en: captureChestScene(context.observationCapture) },
    }),
  };
  const projectedCanonicalPoseText = buildProjectedCanonicalPoseText(projectionContext, poseComposer);
  const fixedCompositionPromptProjection = createFixedCompositionPromptProjection({
    compositionVisibility,
    wardrobe,
    wardrobeColors,
    projectedCanonicalPoseText,
    fixedCompositionSet: projectionContext.fixedCompositionSet,
    fixedSetPosition: projectionContext.fixedSetPosition,
    fixedSetBackgroundState: projectionContext.fixedSetBackgroundState,
    fixedSetCaptureMode: projectionContext.fixedSetCaptureMode,
    fixedSetPerformanceState: projectionContext.fixedSetPerformanceState,
    angle: projectionContext.angle,
    orbit: projectionContext.orbit,
  });
  const fixedScene = fixedCompositionPromptProjection?.scene;
  const rendererContext = {
    ...projectionContext,
    ...(fixedScene
      ? {
          fixedCompositionSet: fixedScene.fixedCompositionSet,
          fixedSetPosition: fixedScene.fixedSetPosition,
          fixedSetBackgroundState: fixedScene.fixedSetBackgroundState,
          fixedSetCaptureMode: fixedScene.fixedSetCaptureMode,
          fixedSetPerformanceState: fixedScene.fixedSetPerformanceState,
          angle: fixedScene.angle,
          orbit: fixedScene.orbit,
        }
      : {}),
    projectedCanonicalPoseText: fixedCompositionPromptProjection?.pose.canonicalText
      ?? projectedCanonicalPoseText,
    fixedCompositionPromptProjection,
  };
  const mainContext = {
    ...rendererContext,
    subject: isCharacterProfileSubject(rendererContext.subject)
      ? projectCharacterWardrobe(projectCharacterProfileSubject(rendererContext.subject, compositionVisibility), context.wardrobeView)
      : rendererContext.subject,
    projectedScene: buildProjectedScene(rendererContext),
  };
  const projectedCharacter = projectBodyTypeCharacter(character, mainContext);
  const wardrobeSource = fixedCompositionPromptProjection?.wardrobe.items || projectGestureWardrobe(wardrobe, mainContext);
  const visibleWardrobe = projectUnderbustTopFit(projectClosedOuterwearWardrobe(projectOuterwearStyling(projectTopHemOverlap(compositionVisibility.wardrobe.retainResolved ? wardrobeSource : projectAudioForFraming(wardrobeSource, mainContext), mainContext), getCompositionVisibilityProjection(mainContext))), getCompositionVisibilityProjection(mainContext));
  const rendererWardrobe = projectShootingWardrobe(projectTightFitTension(visibleWardrobe, mainContext), mainContext);
  const rendererWardrobeColors = fixedCompositionPromptProjection?.wardrobe.colors
    || projectGestureTopColor(wardrobeColors, mainContext);
  const promptModel = {
    ...buildStructuredPromptSections(mainContext, projectedCharacter, rendererWardrobe, rendererWardrobeColors, lightDirection, film),
    context: mainContext,
    character: projectedCharacter,
    wardrobe: rendererWardrobe,
    wardrobeColors: rendererWardrobeColors,
    lightDirection,
    film,
    opticalEffect,
  };
  // The neutral character reference owns the original C wardrobe independently of the pose.
  const coverReference = context.referencePersonPreview ? null : context.coverReference;
  const referenceContext = coverReference ? { ...context, locks: coverReference.locks, wardrobe: coverReference.wardrobe } : context;
  const fullBodyCharacterPromptModel = buildFixedFramingDerivedPromptModel({
    sourcePromptModel: promptModel,
    sourceContext: context.observationCapture ? { ...context, observationCapture: null, locks: { ...context.locks, captureMode: 'standard' } } : referenceContext,
    preset: FIXED_FRAMING_DERIVED_PROMPT_PRESETS.fullBodyCharacter,
    character,
    wardrobe: coverReference?.wardrobe || wardrobe,
    wardrobeColors,
    lightDirection,
    film,
  });
  const chestUpPortraitPromptModel = buildFixedFramingDerivedPromptModel({
    sourcePromptModel: promptModel,
    sourceContext: context,
    preset: FIXED_FRAMING_DERIVED_PROMPT_PRESETS.chestUpPortrait,
    character,
    wardrobe,
    wardrobeColors,
    lightDirection,
    film,
  });
  // Main GPT/Z and the same-state GPT chest share the authored ambient source.
  // MJ and excluded subjects/modes retain the original structured source.
  const ambientPose = extractCharacterSlots(projectedCharacter).poseComposer;
  const ambientAnchor = getPoseComposerOption(POSE_COMPOSER_ANCHOR_OPTIONS, ambientPose?.meta?.poseAnchorId);
  const ambientEligible = mainContext.subject.count === 1
    && !isDedicatedSpecialSubject(mainContext.subject) && !isCharacterProfileSubject(mainContext.subject)
    && !mainContext.characterProfilePrompt && !isFixedCompositionSetActive(mainContext.fixedCompositionSet)
    && !(ambientPose?.meta?.poseBaseId === 'lying' && ambientPose?.meta?.poseOrientationId === 'lying-supine'
      && (ambientAnchor?.meta?.supineSurfaceLed === true || ambientPose?.meta?.supineGroundOnly === true));
  const ambientLightDescription = ambientEligible || mainContext.duoStudio ? resolveAmbientLightDescription(mainContext.lighting) : null;
  const ambientValues = new Map(promptModel.valuesByLabel);
  if (ambientLightDescription) ambientValues.set('Ambient Light Conditions', [`${renderAmbientLightDescription(ambientLightDescription)}.`]);
  const ambientPromptModel = ambientLightDescription
    ? { ...promptModel, valuesByLabel: ambientValues, ambientLightDescription } : promptModel;
  // Outdoor rain and snow replace only the ambient passage, for one ordinary
  // or character-card subject. The full-body reference keeps the authored source.
  const weatherEligible = mainContext.subject.count === 1
    && !isDedicatedSpecialSubject(mainContext.subject) && !isFixedCompositionSetActive(mainContext.fixedCompositionSet);
  const weatherText = ground => (weatherEligible ? buildWeatherAmbientText({
    lighting: mainContext.lighting, location: mainContext.location, stateId: mainContext.locks?.weatherStateId, ground,
  }) : '');
  const withWeather = (model, text) => (!text ? model : {
    ...model,
    context: { ...model.context, lighting: { ...model.context.lighting, en: text }, weatherText: text },
    ambientLightDescription: { core: text, details: [] },
    valuesByLabel: new Map(model.valuesByLabel).set('Ambient Light Conditions', [`${text}.`]),
  });
  const mainWeatherText = weatherText(![
    COMPOSITION_VISIBILITY_BUCKETS.FACE_DETAIL, COMPOSITION_VISIBILITY_BUCKETS.HEAD_SHOULDERS, COMPOSITION_VISIBILITY_BUCKETS.CHEST_UP,
  ].includes(mainContext.compositionVisibility?.bucket));
  const chestWeatherText = weatherText(false);
  const mainAmbientModel = withWeather(ambientPromptModel, mainWeatherText);
  // GPT keeps full source and section order; only reviewed Scene/Lighting
  // visibility is projected. Never pass this renderer-local view to Z/MJ.
  const gptPromptModel = ambientEligible || mainContext.duoStudio ? projectGptSceneLightingModel(mainAmbientModel) : mainAmbientModel;
  const sceneMirrorReflectionText = ambientEligible
    ? buildBathroomVanityMirrorReflectionText(mainContext)
    : '';
  const subjectFraming = resolveMainSubjectFraming(context);
  const cameraPriorityFraming = subjectFraming
    && isSubjectSizePausedForCloseWormEye({ ...subjectFraming, angleId: mainContext.angle?.id })
    ? { ...subjectFraming, subjectSizeId: '' }
    : subjectFraming;
  const grokPrompt = renderGptPrompt(gptPromptModel, {
    compositionSection: true,
    cameraSpatial: ambientEligible,
    sceneMirrorReflectionText,
    subjectFramingText: subjectFramingPrompt(cameraPriorityFraming),
  });
  const zImagePrompt = renderZImagePrompt(mainAmbientModel, {
    sceneMirrorReflectionText,
    subjectFramingText: subjectFramingPrompt(cameraPriorityFraming, { compact: true }),
  });
  const midjourneyPrompt = appendMidjourneyParameterTail(
    polishPublicPromptText(renderMainNaturalMidjourney(withWeather(promptModel, mainWeatherText), sceneMirrorReflectionText, subjectFraming)),
    {
      ...context.locks,
      aspectRatio: context.aspectRatio.id,
      framingAspectRatio: midjourneyFramingAspectRatio(context.compositionVisibility?.bucket),
    },
  );
  const chestUpPortraitPrompt = renderFixedFramingDerivedPrompt(
    ambientEligible ? projectGptSceneLightingModel(withWeather({
      ...chestUpPortraitPromptModel,
      ambientLightDescription,
    }, chestWeatherText)) : withWeather(chestUpPortraitPromptModel, chestWeatherText),
    FIXED_FRAMING_DERIVED_PROMPT_PRESETS.chestUpPortrait,
    { cameraSpatial: ambientEligible, sceneMirrorReflectionText },
  );
  const fullBodyCharacterPrompt = !context.referencePersonPreview && context.importedCapturePerson
    ? context.importedCapturePerson.fullBodyPrompt : renderFullBodyCharacterPrompt(fullBodyCharacterPromptModel);
  if (fullBodyCharacterPrompt && context.onFullBodyAppearance) {
    const appearance = model => polishPublicPromptText(renderFullBodyCharacterPrompt(model, { appearanceOnly: true }));
    context.onFullBodyAppearance(() => appearance(fullBodyCharacterPromptModel), () => {
      const performance = buildScenePersonPerformance(context, character);
      if (performance.pose?.text && context.poseResolution.gesture) {
        const gestureWardrobe = projectGestureWardrobe(wardrobe, fullBodyCharacterPromptModel.context);
        if (coverReference || gestureWardrobe !== wardrobe) {
          performance.pose.appearance = appearance(buildFixedFramingDerivedPromptModel({
            sourcePromptModel: promptModel, sourceContext: context,
            preset: FIXED_FRAMING_DERIVED_PROMPT_PRESETS.fullBodyCharacter, character,
            wardrobe: gestureWardrobe, wardrobeColors: projectGestureTopColor(wardrobeColors, context), lightDirection, film,
          }));
        }
      }
      return Object.keys(performance).length ? performance : null;
    });
  }
  const nanoBananaPrompt = renderNanoBananaPrompt(gptPromptModel, {
    cameraSpatial: ambientEligible, sceneMirrorReflectionText,
  });

  // Repair assembly punctuation only; visual content is unchanged.
  return {
    midjourneyPrompt,
    grokPrompt: polishPublicPromptText(grokPrompt),
    zImagePrompt: polishPublicPromptText(zImagePrompt),
    chestUpPortraitPrompt: polishPublicPromptText(chestUpPortraitPrompt),
    fullBodyCharacterPrompt: polishPublicPromptText(fullBodyCharacterPrompt),
    nanoBananaPrompt: polishPublicPromptText(nanoBananaPrompt),
  };
}

function buildSelectionSnapshot(context, wardrobe, wardrobeColors, character, lightDirection, film) {
  const characterSlots = extractCharacterSlots(character);
  const wardrobeSlots = extractWardrobeSlots(wardrobe);
  const preserveUnderbustTopFit = (slot, key) => slot?.id?.replace(/:[ab]$/, '').split(':').at(-1)
    || (isUnderbustTopFit(getTopFitOption(context.locks?.[key])) ? context.locks[key] : '');
  const preserveNewOuterwearStylingSelection = (slot, key) => {
    if (slot?.id) return slot.id.replace(/:[ab]$/, '');
    const selected = getLockControls().find(control => control.key === key)?.options.find(item => item.id === context.locks?.[key]);
    return isNewOuterwearStyling(selected) ? selected.id : '';
  };
  const preserveHiddenWaistSelection = (slot, lockKey) => (
    slot?.id
    || (context.locks?.[lockKey] && context.locks[lockKey] !== 'random' ? context.locks[lockKey] : '')
  );
  const characterCardSelection = getCharacterCardSelectionFields(context.subject, context.locks);
  const normalizedSelection = normalizeLegacyOutfitPresetColors({
    outfitPresetColorId: wardrobeColors.outfitPresetColor?.id || wardrobeColors.outfitPresetPrimaryColor?.id || '',
    outfitPresetAColorId: wardrobeColors.outfitPresetAColor?.id || wardrobeColors.outfitPresetAPrimaryColor?.id || '',
    outfitPresetBColorId: wardrobeColors.outfitPresetBColor?.id || wardrobeColors.outfitPresetBPrimaryColor?.id || '',
    outfitPresetPrimaryColorId: wardrobeColors.outfitPresetPrimaryColor?.id || wardrobeColors.outfitPresetColor?.id || '',
    outfitPresetContrastColorId: wardrobeColors.outfitPresetContrastColor?.id || '',
    outfitPresetLockedPaletteId: wardrobeColors.outfitPresetLockedPalette?.id || '',
    outfitPresetAPrimaryColorId: wardrobeColors.outfitPresetAPrimaryColor?.id || wardrobeColors.outfitPresetAColor?.id || '',
    outfitPresetAContrastColorId: wardrobeColors.outfitPresetAContrastColor?.id || '',
    outfitPresetALockedPaletteId: wardrobeColors.outfitPresetALockedPalette?.id || '',
    outfitPresetBPrimaryColorId: wardrobeColors.outfitPresetBPrimaryColor?.id || wardrobeColors.outfitPresetBColor?.id || '',
    outfitPresetBContrastColorId: wardrobeColors.outfitPresetBContrastColor?.id || '',
    outfitPresetBLockedPaletteId: wardrobeColors.outfitPresetBLockedPalette?.id || '',
  });
  const resolvedSelection = {
    subjectCount: isSpecialSubject(context.subject) ? '1' : context.subject.id,
    specialSubjectId: isSpecialSubject(context.subject) && !isCharacterProfileSubject(context.subject) ? context.subject.id : 'none',
    characterProfileId: isCharacterProfileSubject(context.subject) ? context.subject.id : 'none',
    characterCardHairVariantId: characterCardSelection.characterCardHairVariantId,
    characterCardEyewearMode: characterCardSelection.characterCardEyewearMode,
    characterCardWardrobeMode: characterCardSelection.characterCardWardrobeMode,
    characterCardWardrobeLayerIds: characterCardSelection.characterCardWardrobeLayerIds,
    characterCardPromptOverride: characterCardSelection.characterCardPromptOverride,
    aspectRatio: context.aspectRatio.id,
    imageTypePresetId: context.imageTypePreset?.id || 'photorealistic-photo',
    styleId: context.style?.id || '',
    cameraSystemId: context.cameraSystem?.id || '',
    sceneAttributeId: context.supineSurfaceOnly ? 'none' : context.sceneAttribute?.id || '',
    locationId: context.supineSurfaceOnly ? 'none' : context.location?.id || '',
    importedWorldSceneMode: context.locks?.importedWorldSceneMode || 'none',
    importedWorldSceneLabel: context.locks?.importedWorldSceneLabel || '',
    importedWorldSceneArchitectureText: context.locks?.importedWorldSceneArchitectureText || '',
    ...normalizeZImageVisibleTextSettings(context.locks),
    fixedCompositionSetId: context.fixedCompositionSet?.id || 'none',
    fixedSetPositionId: context.fixedSetPosition?.id || 'none',
    fixedSetBackgroundStateId: context.fixedSetBackgroundState?.id || 'none',
    fixedSetCaptureModeId: context.fixedSetCaptureMode?.id || 'photographer-shot',
    fixedSetPerformanceStateId: context.fixedSetPerformanceState?.id || 'model-natural',
    framingId: context.framing?.id || '',
    angleId: context.headDominantSuppressedAngleId || context.angle?.id || '',
    orbitId: context.orbit?.id || '',
    lensId: context.lens?.id || '',
    apertureId: context.aperture?.id || '',
    shutterId: context.shutter?.id || '',
    opticalEffectId: context.opticalEffect?.id || '',
    lightingId: context.lighting?.id || '',
    lightDirectionId: lightDirection?.id || '',
    filmId: film?.id || '',
    specialOutfitId: wardrobeSlots.specialOutfit?.id || '',
    specialOutfitAId: wardrobeSlots.specialOutfitA?.id?.replace(/:a$/, '') || '',
    specialOutfitBId: wardrobeSlots.specialOutfitB?.id?.replace(/:b$/, '') || '',
    completeLookPaletteId: wardrobeColors.completeLookPalette?.id || '',
    completeLookPaletteAId: wardrobeColors.completeLookPaletteA?.id || '',
    completeLookPaletteBId: wardrobeColors.completeLookPaletteB?.id || '',
    outfitPresetId: wardrobeSlots.outfitPreset?.id || '',
    outfitPresetColorId: normalizedSelection.outfitPresetColorId,
    outfitPresetPrimaryColorId: normalizedSelection.outfitPresetPrimaryColorId,
    outfitPresetContrastColorId: normalizedSelection.outfitPresetContrastColorId,
    outfitPresetLockedPaletteId: normalizedSelection.outfitPresetLockedPaletteId,
    outfitPresetAId: wardrobeSlots.outfitPresetA?.id?.replace(/:a$/, '') || '',
    outfitPresetAColorId: normalizedSelection.outfitPresetAColorId,
    outfitPresetAPrimaryColorId: normalizedSelection.outfitPresetAPrimaryColorId,
    outfitPresetAContrastColorId: normalizedSelection.outfitPresetAContrastColorId,
    outfitPresetALockedPaletteId: normalizedSelection.outfitPresetALockedPaletteId,
    outfitPresetBId: wardrobeSlots.outfitPresetB?.id?.replace(/:b$/, '') || '',
    outfitPresetBColorId: normalizedSelection.outfitPresetBColorId,
    outfitPresetBPrimaryColorId: normalizedSelection.outfitPresetBPrimaryColorId,
    outfitPresetBContrastColorId: normalizedSelection.outfitPresetBContrastColorId,
    outfitPresetBLockedPaletteId: normalizedSelection.outfitPresetBLockedPaletteId,
    bodyTypeId: characterSlots.bodyType?.id || '',
    bodyTypeAId: characterSlots.bodyTypeA?.id?.replace(/:a$/, '') || '',
    bodyTypeBId: characterSlots.bodyTypeB?.id?.replace(/:b$/, '') || '',
    facialFeaturesId: characterSlots.facialFeatures?.id || '',
    facialFeaturesAId: characterSlots.facialFeaturesA?.id?.replace(/:a$/, '') || '',
    facialFeaturesBId: characterSlots.facialFeaturesB?.id?.replace(/:b$/, '') || '',
    skinDetailsId: characterSlots.skinDetails?.id || '',
    skinDetailsAId: characterSlots.skinDetailsA?.id?.replace(/:a$/, '') || '',
    skinDetailsBId: characterSlots.skinDetailsB?.id?.replace(/:b$/, '') || '',
    hairstyleId: characterSlots.hairstyle?.id || '',
    hairstyleAId: characterSlots.hairstyleA?.id?.replace(/:a$/, '') || '',
    hairstyleBId: characterSlots.hairstyleB?.id?.replace(/:b$/, '') || '',
    hairStylingStateId: characterSlots.hairStylingState?.id || '',
    hairStylingStateAId: characterSlots.hairStylingStateA?.id?.replace(/:a$/, '') || '',
    hairStylingStateBId: characterSlots.hairStylingStateB?.id?.replace(/:b$/, '') || '',
    hairColorId: characterSlots.hairColor?.id || '',
    hairColorAId: characterSlots.hairColorA?.id?.replace(/:a$/, '') || '',
    hairColorBId: characterSlots.hairColorB?.id?.replace(/:b$/, '') || '',
    duoInteractionId: '',
    duoPoseId: characterSlots.duoPose?.id?.split(':').pop() || '',
    duoPoseBaseId: characterSlots.duoPoseBase?.id?.split(':').pop() || '',
    duoExpressionId: characterSlots.duoExpression?.id?.split(':').pop() || '',
    expressionId: characterSlots.expression?.id || '',
    expressionAId: '',
    expressionBId: '',
    actionPoseCardId: characterSlots.actionPose?.meta?.actionPoseCardId || '',
    poseId: characterSlots.pose?.id || '',
    specialActionId: characterSlots.specialAction?.id || '',
    poseBaseId: characterSlots.poseComposer?.meta?.poseBaseId || 'none',
    poseOrientationId: characterSlots.poseComposer?.meta?.poseOrientationId || 'none',
    poseArrangementId: characterSlots.poseComposer?.meta?.poseArrangementId || 'none',
    poseHandId: characterSlots.poseComposer?.meta?.poseHandId || 'none',
    posePropId: characterSlots.poseComposer?.meta?.posePropId || 'none',
    poseHeadId: characterSlots.poseComposer?.meta?.poseHeadId || 'none',
    headPostureId: characterSlots.poseComposer?.meta?.headPostureId || 'none',
    poseAnchorId: characterSlots.poseComposer?.meta?.poseAnchorId || 'none',
    topId: wardrobeSlots.top?.id || '',
    topAId: wardrobeSlots.topA?.id?.replace(/:a$/, '') || '',
    topBId: wardrobeSlots.topB?.id?.replace(/:b$/, '') || '',
    topFitId: preserveUnderbustTopFit(wardrobeSlots.topFit, 'topFitId'),
    topFitAId: preserveUnderbustTopFit(wardrobeSlots.topFitA, 'topFitAId'),
    topFitBId: preserveUnderbustTopFit(wardrobeSlots.topFitB, 'topFitBId'),
    topStylingId: wardrobeSlots.topStyling?.id?.split(':').pop() || '',
    topStylingAId: wardrobeSlots.topStylingA?.id?.replace(/:a$/, '')?.split(':').pop() || '',
    topStylingBId: wardrobeSlots.topStylingB?.id?.replace(/:b$/, '')?.split(':').pop() || '',
    topBottomPaletteId: wardrobeColors.topBottomPalette?.id || '',
    topBottomPaletteAId: wardrobeColors.topBottomPaletteA?.id || '',
    topBottomPaletteBId: wardrobeColors.topBottomPaletteB?.id || '',
    topColorId: wardrobeColors.topColor?.id || '',
    topAColorId: wardrobeColors.topAColor?.id || '',
    topBColorId: wardrobeColors.topBColor?.id || '',
    topPatternId: wardrobeSlots.topPattern?.id || '',
    topAPatternId: wardrobeSlots.topPatternA?.id?.replace(/:a$/, '') || '',
    topBPatternId: wardrobeSlots.topPatternB?.id?.replace(/:b$/, '') || '',
    dressId: wardrobeSlots.dress?.id || '',
    dressAId: wardrobeSlots.dressA?.id?.replace(/:a$/, '') || '',
    dressBId: wardrobeSlots.dressB?.id?.replace(/:b$/, '') || '',
    dressColorId: wardrobeColors.dressColor?.id || '',
    dressAColorId: wardrobeColors.dressAColor?.id || '',
    dressBColorId: wardrobeColors.dressBColor?.id || '',
    pantsId: wardrobeSlots.pants?.id || '',
    pantsAId: wardrobeSlots.pantsA?.id?.replace(/:a$/, '') || '',
    pantsBId: wardrobeSlots.pantsB?.id?.replace(/:b$/, '') || '',
    skirtId: wardrobeSlots.skirt?.id || '',
    skirtAId: wardrobeSlots.skirtA?.id?.replace(/:a$/, '') || '',
    skirtBId: wardrobeSlots.skirtB?.id?.replace(/:b$/, '') || '',
    bottomFitId: wardrobeSlots.bottomFit?.id?.split(':').pop() || '',
    bottomFitAId: wardrobeSlots.bottomFitA?.id?.replace(/:a$/, '')?.split(':').pop() || '',
    bottomFitBId: wardrobeSlots.bottomFitB?.id?.replace(/:b$/, '')?.split(':').pop() || '',
    bottomRiseId: context.locks.bottomRiseId === THIGH_RISE.id ? THIGH_RISE.id : wardrobeSlots.bottomRise?.id?.split(':').pop() || '',
    bottomRiseAId: wardrobeSlots.bottomRiseA?.id?.replace(/:a$/, '')?.split(':').pop() || '',
    bottomRiseBId: wardrobeSlots.bottomRiseB?.id?.replace(/:b$/, '')?.split(':').pop() || '',
    bottomColorId: wardrobeColors.bottomColor?.id || '',
    bottomAColorId: wardrobeColors.bottomAColor?.id || '',
    bottomBColorId: wardrobeColors.bottomBColor?.id || '',
    bottomPatternId: wardrobeSlots.bottomPattern?.id || '',
    bottomAPatternId: wardrobeSlots.bottomPatternA?.id?.replace(/:a$/, '') || '',
    bottomBPatternId: wardrobeSlots.bottomPatternB?.id?.replace(/:b$/, '') || '',
    legwearId: wardrobeSlots.legwear?.id || '',
    legwearColorId: wardrobeColors.legwearColor?.id || '',
    outerwearId: wardrobeSlots.outerwear?.id || '',
    outerwearFitId: wardrobeSlots.outerwearFit?.id || '',
    outerwearColorId: wardrobeColors.outerwearColor?.id || '',
    outerwearPatternId: wardrobeSlots.outerwearPattern?.id || '',
    outerwearOpeningId: wardrobeSlots.outerwearOpening?.id || '',
    outerwearStylingId: preserveNewOuterwearStylingSelection(wardrobeSlots.outerwearStyling, 'outerwearStylingId'),
    shoesId: wardrobeSlots.shoes?.id || '',
    shoesColorId: wardrobeColors.shoesColor?.id || '',
    legwearAId: wardrobeSlots.legwearA?.id?.replace(/:a$/, '') || '',
    legwearAColorId: wardrobeColors.legwearAColor?.id || '',
    outerwearAId: wardrobeSlots.outerwearA?.id?.replace(/:a$/, '') || '',
    outerwearAFitId: wardrobeSlots.outerwearAFit?.id?.replace(/:a$/, '') || '',
    outerwearAColorId: wardrobeColors.outerwearAColor?.id || '',
    outerwearAPatternId: wardrobeSlots.outerwearAPattern?.id?.replace(/:a$/, '') || '',
    outerwearAOpeningId: wardrobeSlots.outerwearAOpening?.id?.replace(/:a$/, '') || '',
    outerwearAStylingId: preserveNewOuterwearStylingSelection(wardrobeSlots.outerwearAStyling, 'outerwearAStylingId'),
    shoesAId: wardrobeSlots.shoesA?.id?.replace(/:a$/, '') || '',
    shoesAColorId: wardrobeColors.shoesAColor?.id || '',
    legwearBId: wardrobeSlots.legwearB?.id?.replace(/:b$/, '') || '',
    legwearBColorId: wardrobeColors.legwearBColor?.id || '',
    outerwearBId: wardrobeSlots.outerwearB?.id?.replace(/:b$/, '') || '',
    outerwearBFitId: wardrobeSlots.outerwearBFit?.id?.replace(/:b$/, '') || '',
    outerwearBColorId: wardrobeColors.outerwearBColor?.id || '',
    outerwearBPatternId: wardrobeSlots.outerwearBPattern?.id?.replace(/:b$/, '') || '',
    outerwearBOpeningId: wardrobeSlots.outerwearBOpening?.id?.replace(/:b$/, '') || '',
    outerwearBStylingId: preserveNewOuterwearStylingSelection(wardrobeSlots.outerwearBStyling, 'outerwearBStylingId'),
    shoesBId: wardrobeSlots.shoesB?.id?.replace(/:b$/, '') || '',
    shoesBColorId: wardrobeColors.shoesBColor?.id || '',
    headphonesId: wardrobeSlots.headphones?.id?.replace(/:[ab]$/, '') || accessoryNoneId('headphones'),
    headphonesColorId: wardrobeSlots.headphones?.meta?.accessoryColorId || 'none',
    faceCoveringId: wardrobeSlots.faceCovering?.id?.replace(/:[ab]$/, '') || accessoryNoneId('faceCovering'),
    faceCoveringColorId: wardrobeSlots.faceCovering?.meta?.accessoryColorId || 'none',
    headAccessoryId: wardrobeSlots.headAccessory?.id || '',
    headAccessoryColorId: wardrobeColors.headAccessoryColor?.id || '',
    eyewearId: wardrobeSlots.eyewear?.id || '',
    eyewearColorId: wardrobeSlots.eyewearColor?.id || '',
    eyewearPlacementId: wardrobeSlots.eyewearPlacement?.id || '',
    earringsId: wardrobeSlots.earrings?.id || '',
    nosePiercingId: wardrobeSlots.nosePiercing?.id || '',
    lipPiercingId: wardrobeSlots.lipPiercing?.id || '',
    neckAccessoryId: wardrobeSlots.neckAccessory?.id || '',
    waistAccessoryId: preserveHiddenWaistSelection(wardrobeSlots.waistAccessory, 'waistAccessoryId'),
    headphonesAId: wardrobeSlots.headphonesA?.id?.replace(/:[ab]$/, '') || accessoryNoneId('headphones'),
    headphonesAColorId: wardrobeSlots.headphonesA?.meta?.accessoryColorId || 'none',
    faceCoveringAId: wardrobeSlots.faceCoveringA?.id?.replace(/:[ab]$/, '') || accessoryNoneId('faceCovering'),
    faceCoveringAColorId: wardrobeSlots.faceCoveringA?.meta?.accessoryColorId || 'none',
    headAccessoryAId: wardrobeSlots.headAccessoryA?.id?.replace(/:a$/, '') || '',
    headAccessoryAColorId: wardrobeColors.headAccessoryAColor?.id || '',
    eyewearAId: wardrobeSlots.eyewearA?.id?.replace(/:a$/, '') || '',
    eyewearAColorId: wardrobeSlots.eyewearAColor?.id?.replace(/:a$/, '') || '',
    eyewearAPlacementId: wardrobeSlots.eyewearAPlacement?.id?.replace(/:a$/, '') || '',
    earringsAId: wardrobeSlots.earringsA?.id?.replace(/:a$/, '') || '',
    neckAccessoryAId: wardrobeSlots.neckAccessoryA?.id?.replace(/:a$/, '') || '',
    waistAccessoryAId: wardrobeSlots.waistAccessoryA?.id?.replace(/:a$/, '') || preserveHiddenWaistSelection(null, 'waistAccessoryAId'),
    headphonesBId: wardrobeSlots.headphonesB?.id?.replace(/:[ab]$/, '') || accessoryNoneId('headphones'),
    headphonesBColorId: wardrobeSlots.headphonesB?.meta?.accessoryColorId || 'none',
    faceCoveringBId: wardrobeSlots.faceCoveringB?.id?.replace(/:[ab]$/, '') || accessoryNoneId('faceCovering'),
    faceCoveringBColorId: wardrobeSlots.faceCoveringB?.meta?.accessoryColorId || 'none',
    headAccessoryBId: wardrobeSlots.headAccessoryB?.id?.replace(/:b$/, '') || '',
    headAccessoryBColorId: wardrobeColors.headAccessoryBColor?.id || '',
    eyewearBId: wardrobeSlots.eyewearB?.id?.replace(/:b$/, '') || '',
    eyewearBColorId: wardrobeSlots.eyewearBColor?.id?.replace(/:b$/, '') || '',
    eyewearBPlacementId: wardrobeSlots.eyewearBPlacement?.id?.replace(/:b$/, '') || '',
    earringsBId: wardrobeSlots.earringsB?.id?.replace(/:b$/, '') || '',
    neckAccessoryBId: wardrobeSlots.neckAccessoryB?.id?.replace(/:b$/, '') || '',
    waistAccessoryBId: wardrobeSlots.waistAccessoryB?.id?.replace(/:b$/, '') || preserveHiddenWaistSelection(null, 'waistAccessoryBId'),
  };
  // Keep an explicit silence choice even when its parent item is absent or cropped.
  for (const control of getLockControls()) {
    if (!/^(bodyType|hairStylingState)[AB]?Id$|^outerwear[AB]?OpeningId$|^eyewear[AB]?PlacementId$/.test(control.key)) continue;
    const locked = control.options?.find((option) => option.id === context.locks?.[control.key]);
    if (locked && isNoneLikeItem(locked)) resolvedSelection[control.key] = locked.id;
  }
  const storedAction = getSpecifiedAction(context.rawLocks, { ignoreOwners: true });
  if (storedAction) {
    for (const key of ['specifiedActionId', 'specifiedActionSceneRestore', 'poseBaseId', 'poseOrientationId',
      'poseArrangementId', 'poseHandId', 'posePropId', 'poseAnchorId', 'actionPoseCardId',
      ...(storedAction.ownsExpression ? ['expressionId'] : []), ...(storedAction.ownsHead ? ['poseHeadId'] : [])]) {
      resolvedSelection[key] = context.rawLocks[key];
    }
    resolvedSelection.specifiedActionId = storedAction.id;
  }
  // Lying library P3: keep the user's raw angle and orbit for a later cancel, and
  // record the resolved lying camera; an unused 全無 keeps old snapshots' shape.
  if (context.lyingActionActive) {
    resolvedSelection.angleId = context.rawLocks.angleId;
    resolvedSelection.orbitId = context.rawLocks.orbitId;
  }
  resolvedSelection.lyingCameraId = context.lyingCamera?.id || context.rawLocks.lyingCameraId || 'none';
  // expression-pose-v2 P4: record resolved gaze and gesture (raw choice when unused)
  // and the 拍攝方式; unused defaults keep old snapshots' shape.
  const { gaze, gesture, prop } = context.poseResolution || {};
  resolvedSelection.gazeId = gaze ? gaze.id : context.rawLocks.gazeId || 'none';
  resolvedSelection.gestureId = gesture ? gesture.id : context.rawLocks.gestureId || 'none';
  resolvedSelection.propId = prop ? prop.id : context.rawLocks.propId || 'none';
  resolvedSelection.headPostureId = context.poseResolution?.posture?.id || context.rawLocks.headPostureId || 'none';
  resolvedSelection.captureStyleId = context.rawLocks.captureStyleId || 'standard';
  const requestedAccessory = parseAccessoryPose(context.rawLocks.accessoryPose);
  if (context.legacyPhoneConflict?.propId) resolvedSelection.propId = context.legacyPhoneConflict.propId;
  if (isPhoneProp(context.rawLocks.propId) || context.rawLocks.orbitId === COMPANION_ORBIT_ID) resolvedSelection.orbitId = context.rawLocks.orbitId;
  const snapshot = createSelectionSnapshot(LOCK_DEFINITIONS, resolvedSelection);
  if (context.rawLocks.performance?.version===2) {
    snapshot.performance=snapshotPerformance(context.rawLocks.performance,context.performance,resolvedSelection);
  }
  if (context.rawLocks.jewelry) snapshot.jewelry = structuredClone(context.resolvedJewelry || context.rawLocks.jewelry);
  Object.assign(snapshot, normalizeMidjourneyParameterSettings(context.locks));
  Object.assign(snapshot, normalizeSubjectFraming(context.rawLocks));
  if (context.rawLocks.weatherStateId) snapshot.weatherStateId = resolveWeatherStateId(context.rawLocks.weatherStateId);
  if (isOutdoorWall(context.location?.id) && context.location.id === context.locks?.locationId && resolveWallColor(context.locks)) snapshot.wallColorId = context.locks.wallColorId;
  if (isLawsonLocation(context.location?.zh)) snapshot.lawsonPositionMode = context.locks?.lawsonPositionMode === 'free' ? 'free' : 'auto';
  for (const host of wardrobe) {
    const layer = host.meta?.underlayer;
    if (!layer) continue;
    const top = host.id === context.locks.topId;
    snapshot[top ? 'topUnderlayerId' : 'bottomUnderlayerId'] = layer.item.id;
    if (layer.color) snapshot[top ? 'topUnderlayerColorId' : 'bottomUnderlayerColorId'] = layer.color.id;
  }
  if (context.raisedHem && isRaisedTopHemGesture(gesture?.id)) {
    if (context.raisedHem.item) snapshot.topUnderlayerId = context.raisedHem.item.id;
    if (context.raisedHem.color) snapshot.topUnderlayerColorId = context.raisedHem.color.id;
    snapshot.topColorId = context.raisedHem.hemColor?.id || 'none';
  }
  if (context.coverReference) {
    for (const key of COVER_GESTURE_GARMENT_KEYS) {
      if (key in context.coverReference.locks) snapshot[key] = context.coverReference.locks[key];
    }
  }
  if (context.rawLocks.gestureId === UNDERBUST_TEE_GESTURE_ID) {
    // Missing fields on older cards still mean a plain, uncolored T-shirt.
    for (const key of ['underbustTopId', 'underbustTopColorId']) {
      if (context.rawLocks[key]) snapshot[key] = context.rawLocks[key];
    }
    if (hasManualLiftTop(context) || context.underbustTop?.useWardrobe) {
      for (const key of UNDERBUST_TEE_PAUSED_KEYS) {
        if (context.locks[key] && !isRandomLockValue(context.locks[key])) snapshot[key] = context.locks[key];
      }
    }
  }
  if (hasWaistbandLift(context)) {
    const { item, color, itemKey, colorKey } = context.waistbandLift;
    snapshot[itemKey] = item.id;
    if (color) snapshot[colorKey] = color.id;
    for (const key of [...WAISTBAND_LIFT_PAUSED_KEYS, 'bottomUnderlayerId', 'bottomUnderlayerColorId']) {
      if (context.locks[key]) snapshot[key] = context.locks[key];
    }
  }
  if (hasAdjustedTop(context)) {
    const { item, color, itemKey, colorKey } = context.adjustTop;
    snapshot[itemKey] = item.id;
    if (color) snapshot[colorKey] = color.id;
    for (const key of [...UNDERBUST_TEE_PAUSED_KEYS, 'topUnderlayerId', 'topUnderlayerColorId']) {
      if (context.locks[key]) snapshot[key] = context.locks[key];
    }
  }
  if (context.indoorSeat?.selectedId) snapshot.indoorSeatId = context.indoorSeat.selectedId;
  // 隨機抽到時記下實際那一項;沒套用時保留原選擇。
  if (requestedAccessory) {
    snapshot.accessoryPose = requestedAccessory.id === ACCESSORY_RANDOM_ID && context.accessory
      ? formatAccessoryPose({ ...requestedAccessory, id: context.accessory.id }) : context.rawLocks.accessoryPose;
  }
  if (context.indoorLean?.selectedId) snapshot.indoorLeanId = context.indoorLean.selectedId;
  if (context.indoorKneel?.selectedId) snapshot.indoorKneelId = context.indoorKneel.selectedId;
  if (!snapshot.lyingCameraId || snapshot.lyingCameraId === 'none') delete snapshot.lyingCameraId;
  for (const [key, unused] of [['gazeId', 'none'], ['gestureId', 'none'], ['propId', 'none'], ['headPostureId', 'none'], ['captureStyleId', 'standard']]) {
    if (!snapshot[key] || snapshot[key] === unused) delete snapshot[key];
  }
  if (!storedAction) {
    // Old results keep their exact selection shape. Missing additive fields
    // restore to the new defaults without a compatibility migration.
    delete snapshot.specifiedActionId;
    delete snapshot.specifiedActionSceneRestore;
  }
  if (context.observationCapture) {
    for (const key of [...CAPTURE_OWNED_KEYS, 'specifiedActionSceneRestore']) snapshot[key] = context.rawLocks[key];
    snapshot.captureMode = 'observation';
    snapshot.observationCapture = resolveCapture(context.rawLocks.observationCapture).profile;
    if (context.importedCapturePerson) {
      for (const key of Object.keys(context.rawLocks).filter(isImportedPersonKey)) snapshot[key] = context.rawLocks[key];
      for (const key of ['characterProfileId', 'characterCardHairVariantId', 'characterCardEyewearMode', 'characterCardWardrobeMode', 'characterCardWardrobeLayerIds', 'characterCardPromptOverride']) snapshot[key] = context.rawLocks[key];
    }
  } else { delete snapshot.captureMode; delete snapshot.observationCapture; }
  return snapshot;
}

export function buildLocksFromPrompt(prompt, keepKeys = []) {
  const base = createEmptyLocks();
  if (prompt.selection?.performance?.version===2) base.performance=structuredClone(prompt.selection.performance);
  if (prompt.selection?.jewelry) base.jewelry = structuredClone(prompt.selection.jewelry);
  if (prompt.selection?.weatherStateId) base.weatherStateId = prompt.selection.weatherStateId;
  REQUIRED_LOCK_KEYS.forEach((key) => {
    base[key] = prompt.selection?.[key] || base[key];
  });
  keepKeys.forEach((key) => {
    base[key] = prompt.selection?.[key] || '';
  });
  return base;
}

function generateSinglePrompt(index, inputLocks, runtime, runtimeOptions = {}) {
  const lockControls = runtime.controls;
  // expression-pose-v2 P4: a selfie 拍攝方式 becomes its selfie hand or prop lock.
  const requestedLocks = applyCaptureStyleLocks(migratePhoneCaptureLocks(inputLocks));
  const capture = requestedLocks.captureMode === 'observation' ? resolveCapture(requestedLocks.observationCapture) : null;
  if (capture && (capture.error || captureEligibility(requestedLocks, lockControls))) return null;
  let captureRandomState = 1977;
  const random = capture ? () => { captureRandomState = (Math.imul(captureRandomState, 1664525) + 1013904223) >>> 0; return captureRandomState / 4294967296; } : normalizeRandom(runtimeOptions.random);
  // expression-pose-v2 P2: 隨機 becomes one concrete library action before any
  // other resolution, so the result, snapshot and Saved Card all name it.
  const locks = capture ? requestedLocks : resolveRandomSpecifiedAction(requestedLocks, random, { cameraControls: lockControls });
  const importedCapturePerson = capture ? activeImportedPerson(locks) : null;
  const performancePlan = preparePerformance(locks,lockControls);
  const generationLocks = capture ? captureEffectiveLocks(locks) : performancePlan.locks;
  const previewRerollExclusions = buildPreviewRerollExclusions(runtimeOptions.excludePreviousSelection);
  const withPreviewExclusions = (picker, lockedId, exclusionKeys) => (candidates, pickerRandom) => {
    const shouldExcludePrevious = !lockedId || isRandomLockValue(lockedId);
    const eligibleCandidates = shouldExcludePrevious
      ? previewRerollExclusions.filterCandidates(candidates, exclusionKeys)
      : candidates;
    return picker(eligibleCandidates, pickerRandom);
  };
  const pickLocked = (list, lockedId, predicate = () => true, picker = sample, exclusionKeys = []) => (
    pickWithLock(
      list,
      lockedId,
      predicate,
      withPreviewExclusions(picker, lockedId, exclusionKeys),
      random,
    )
  );
  const pickCompatible = (list, lockedId, predicate = () => true, picker = sample, exclusionKeys = []) => (
    pickWithCompatibleLock(
      list,
      lockedId,
      predicate,
      withPreviewExclusions(picker, lockedId, exclusionKeys),
      random,
    )
  );
  const outfitLocks = sanitizeLocksForCloseupMode(getSpecifiedActionEffectiveLocks(fixedScenePoseLocks(generationLocks), { cameraControls: lockControls }), lockControls);
  const coverGestureActive = !capture && !runtimeOptions.characterProfilePrompt && coverGestureWardrobeActive(outfitLocks, lockControls);
  const effectiveLocks = coverGestureActive ? withoutCoverGestureGarments(outfitLocks, lockControls) : outfitLocks;
  prepareUnderlayerHosts(effectiveLocks, lockControls, random);
  if (isFullyClosedOpening(effectiveLocks.outerwearOpeningId) && effectiveLocks.poseHandId === PULL_OPEN_HAND_ID) {
    effectiveLocks.poseHandId = 'none';
  }
  // Lying library P3: a lying action replaces the standing-based angle and orbit
  // with the lying camera (one random() call only when 隨機 is chosen).
  const lyingActionActive = isLyingAction(getSpecifiedAction(effectiveLocks));
  const lyingCamera = lyingActionActive ? resolveLyingCamera(effectiveLocks.lyingCameraId, random) : null;
  if (lyingActionActive) {
    for (const key of ['angleId', 'orbitId']) effectiveLocks[key] = getControlOptionByZh(lockControls, key, '全無')?.id || '';
  }
  const supineSurfaceOnly = isSupinePoseSelection(effectiveLocks);
  const selectedFixedCompositionSet = getFixedCompositionSetOption(effectiveLocks.fixedCompositionSetId);
  const fixedCompositionSetActive = isFixedCompositionSetActive(selectedFixedCompositionSet) && effectiveLocks.subjectCount !== '2';
  const fixedSetCameraVariationActive = fixedCompositionSetActive && fixedCompositionSetAllowsCameraVariation(selectedFixedCompositionSet);
  if (fixedCompositionSetActive) {
    effectiveLocks.sceneAttributeId = '';
    effectiveLocks.importedWorldSceneMode = 'none';
    effectiveLocks.importedWorldSceneLabel = '';
    effectiveLocks.importedWorldSceneArchitectureText = '';

    ['locationId', 'framingId', 'lensId', 'opticalEffectId'].filter(key =>
      !(key === 'lensId' && fixedSetAllowsLensVariation(selectedFixedCompositionSet))
      && !(key === 'framingId' && fixedSetAllowsFramingVariation(selectedFixedCompositionSet))).forEach((key) => {
      const noneOption = getControlOptionByZh(lockControls, key, '全無');
      effectiveLocks[key] = noneOption?.id || '';
    });
    if (!fixedSetCameraVariationActive) {
      ['angleId', 'orbitId'].forEach((key) => {
        const noneOption = getControlOptionByZh(lockControls, key, '全無');
        effectiveLocks[key] = noneOption?.id || '';
      });
    }

    const requestedStyle = getControlOptionById(lockControls, 'styleId', locks.styleId);
    if (requestedStyle) effectiveLocks.styleId = requestedStyle.id;
  } else {
    effectiveLocks.fixedCompositionSetId = 'none';
    effectiveLocks.fixedSetPositionId = 'none';
    effectiveLocks.fixedSetBackgroundStateId = 'none';
    effectiveLocks.fixedSetCaptureModeId = 'photographer-shot';
    effectiveLocks.fixedSetPerformanceStateId = 'model-natural';
  }
  const hasImportedWorldSceneArchitecture = effectiveLocks.importedWorldSceneMode === 'architecture'
    && Boolean(effectiveLocks.importedWorldSceneArchitectureText);
  if (hasImportedWorldSceneArchitecture) {
    const noneLocation = getControlOptionByZh(lockControls, 'locationId', '全無');
    effectiveLocks.locationId = noneLocation?.id || '';
    effectiveLocks.sceneAttributeId = '';
  }
  const specialSubject = getSpecialSubjectOption(effectiveLocks.specialSubjectId);
  const characterProfile = getCharacterProfileOption(effectiveLocks.characterProfileId);
  const dedicatedSubject = characterProfile || specialSubject;
  const subject = dedicatedSubject || getSubjectOption(effectiveLocks.subjectCount);
  const imageTypePreset = getImageTypePresetOption(effectiveLocks.imageTypePresetId);
  const hasWardrobeLocks = !dedicatedSubject && hasEffectiveWardrobeLockValues(effectiveLocks, lockControls);
  const hasSceneLocks = !supineSurfaceOnly && Boolean(effectiveLocks.locationId || effectiveLocks.sceneAttributeId);
  const aspectRatio = getAspectRatioOption(effectiveLocks.aspectRatio, random, previewRerollExclusions);
  const sceneAttribute = getSceneAttributeOption(effectiveLocks.sceneAttributeId);
  const lowFrequencyPicker = (tag) => (candidates) => {
    const regular = candidates.filter((item) => !item.meta.tags?.includes(tag));
    const lowFrequency = candidates.filter((item) => item.meta.tags?.includes(tag));

    if (regular.length > 0 && (lowFrequency.length === 0 || random() < 0.88)) {
      return sample(regular, random);
    }

    return sample(lowFrequency.length > 0 ? lowFrequency : candidates, random);
  };
  // C7 source-reviewed pairing only constrains ordinary random candidates.
  const captureKnownLock = (value, list) => !value || isRandomLockValue(value) || Boolean(findById(list, value));
  const captureImagingLock = effectiveLocks.filmId
    || (CAMERA_PROFILE_OPTION_IDS.has(effectiveLocks.cameraSystemId) ? effectiveLocks.cameraSystemId : '');
  const applyCapturePairing = runtime === getEngineRuntime()
    && subject.count === 1 && !subject.reference && !dedicatedSubject && !capture
    && !String(runtimeOptions.characterProfilePrompt || '').trim()
    && !fixedCompositionSetActive && !supineSurfaceOnly && !lyingActionActive && effectiveLocks.poseBaseId !== 'lying'
    && (!effectiveLocks.importedWorldSceneMode || effectiveLocks.importedWorldSceneMode === 'none')
    && [['styleId', 'regional'], ['locationId', 'locations'], ['lightingId', 'lighting'],
      ['lightDirectionId', 'lightDirection'], ['shutterId', 'shutter']]
      .every(([key, list]) => captureKnownLock(inputLocks[key], runtime.flatCatalog[list])
        && captureKnownLock(effectiveLocks[key], runtime.flatCatalog[list]))
    && captureKnownLock(inputLocks.filmId, runtime.flatCatalog.film)
    && captureKnownLock(captureImagingLock, runtime.flatCatalog.film);
  const captureAmbientAnchor = applyCapturePairing ? findById(runtime.flatCatalog.lighting, effectiveLocks.lightingId) : null;
  const captureStyleAnchor = applyCapturePairing ? findById(runtime.flatCatalog.regional, effectiveLocks.styleId) : null;
  const captureSubjectAnchor = applyCapturePairing ? findById(runtime.flatCatalog.lightDirection, effectiveLocks.lightDirectionId) : null;
  const captureShutterAnchor = applyCapturePairing ? findById(runtime.flatCatalog.shutter, effectiveLocks.shutterId) : null;
  const drawableLocation = (item) => locationMatchesSceneAttribute(item, sceneAttribute)
    && (!applyCapturePairing || (seasonAllowsAmbient(item, captureAmbientAnchor) && styleAllowsLocation(captureStyleAnchor, item)));
  // A chosen light keeps its place in the frame, so a drawn location has to suit it.
  // Choices that suit no location together leave the ordinary pool unchanged.
  const chosenLight = (list, id) => {
    const item = capture || isRandomLockValue(id) ? null : findById(list, id);
    return isNoneLikeItem(item) ? null : item;
  };
  const chosenLighting = chosenLight(runtime.flatCatalog.lighting, effectiveLocks.lightingId);
  const chosenDirection = chosenLight(runtime.flatCatalog.lightDirection, effectiveLocks.lightDirectionId);
  const lightFraming = findById(runtime.flatCatalog.framing, effectiveLocks.framingId) || { meta: { visibility: 'medium' } };
  const lightingOpen = !effectiveLocks.lightingId || isRandomLockValue(effectiveLocks.lightingId);
  const suitsChosenLight = (item) => (!chosenLighting || locationSupportsLighting(item, chosenLighting))
    && (!chosenDirection || lightDirectionSupportsScene(chosenDirection, lightFraming, item, chosenLighting))
    // While the ambient light is still open, the place must leave one that suits both.
    && (!chosenDirection || !lightingOpen || runtime.flatCatalog.lighting.some((light) => !isNoneLikeItem(light)
      && locationSupportsLighting(item, light) && lightDirectionSupportsScene(chosenDirection, lightFraming, item, light)));
  const lightNarrowsLocation = Boolean(chosenLighting || chosenDirection)
    && runtime.flatCatalog.locations.some((item) => !isNoneLikeItem(item) && drawableLocation(item) && suitsChosenLight(item));
  const selectedLocation = supineSurfaceOnly
    ? SCENE_NONE_LOCATION_OPTION
    : pickLocked(
      runtime.flatCatalog.locations,
      effectiveLocks.locationId,
      (item) => drawableLocation(item) && (!lightNarrowsLocation || suitsChosenLight(item)),
      sample,
      ['locationId'],
    );
  const wallColor = selectedLocation?.id === effectiveLocks.locationId ? resolveWallColor(effectiveLocks) : undefined;
  const location = resolveOutdoorWall(selectedLocation, wallColor, random);
  // C7 color pairing owns only ordinary default-catalog random choices.
  // Explicit/legacy locks still use pickWithLock's existing priority.
  const colorImagingLock = effectiveLocks.filmId
    || (CAMERA_PROFILE_OPTION_IDS.has(effectiveLocks.cameraSystemId) ? effectiveLocks.cameraSystemId : '');
  const colorLockKnown = (value, list) => !value || isRandomLockValue(value) || Boolean(findById(list, value));
  const applyColorPairing = runtime === getEngineRuntime()
    && subject.count === 1 && !subject.reference && !dedicatedSubject && !capture
    && !String(runtimeOptions.characterProfilePrompt || '').trim()
    && !fixedCompositionSetActive && !supineSurfaceOnly && !lyingActionActive && effectiveLocks.poseBaseId !== 'lying'
    && (!effectiveLocks.importedWorldSceneMode || effectiveLocks.importedWorldSceneMode === 'none')
    && colorLockKnown(effectiveLocks.styleId, runtime.flatCatalog.regional)
    && colorLockKnown(colorImagingLock, runtime.flatCatalog.film);
  const colorFilmAnchor = applyColorPairing ? findById(runtime.flatCatalog.film, colorImagingLock) : null;
  let style = pickLocked(
    runtime.flatCatalog.regional,
    effectiveLocks.styleId,
    (item) => styleFitsLocation(item, location)
      && (!applyCapturePairing || (styleAllowsLocation(item, location) && styleAllowsAmbient(item, captureAmbientAnchor)
        && styleAllowsSubject(item, captureSubjectAnchor) && styleAllowsShutter(item, captureShutterAnchor))),
    applyColorPairing
      ? (candidates, rng) => pickColorCompatibleStyle(candidates, colorFilmAnchor, rng)
      : sample,
    ['styleId'],
  );
  const lockedSpecialAction = effectiveLocks.specialActionId
    ? findById(getByKey(runtime.catalog.character, '特殊動作 (Special Actions)'), effectiveLocks.specialActionId)
    : null;
  const lockedPoseComposerAction = getPoseComposerActionConstraint(effectiveLocks);
  const lockedActionPoseCard = effectiveLocks.actionPoseCardId && subject.count === 1 && !isDedicatedSpecialSubject(subject)
    ? getActionPoseCardById(effectiveLocks.actionPoseCardId)
    : null;
  const lockedActionPose = lockedActionPoseCard?.mode === 'single'
    ? {
        zh: lockedActionPoseCard.title,
        en: lockedActionPoseCard.actionPrompt,
        meta: {
          ...(lockedActionPoseCard.meta || {}),
          tags: withTags(lockedActionPoseCard.meta?.tags || ['action_pose', 'full_body_action']),
        },
      }
    : null;
  const lockedActionConstraint = mergeActionConstraints(lockedSpecialAction, lockedPoseComposerAction, lockedActionPose);
  const framingOptions = capture
    ? runtime.flatCatalog.framing.filter(item => item.zh === '全無' || /全身鏡頭|中景鏡頭|牛仔/.test(item.zh))
    : effectiveLocks.framingId
    ? runtime.flatCatalog.framing
    : getRandomMainFramingOptions(runtime.flatCatalog.framing);
  const framing = pickLocked(
    framingOptions,
    effectiveLocks.framingId,
    (item) => (
      (!lockedActionConstraint || item.zh !== '全無')
      &&
      !((location?.meta?.tags || []).includes('club') && item.meta.visibility === 'close')
      && (effectiveLocks.framingId || (!hasWardrobeLocks && !hasSceneLocks) || item.meta.visibility !== 'close')
      && framingSupportsSubject(item, subject, aspectRatio)
      && specialActionSupportsFraming(lockedActionConstraint, item)
    ),
    sample,
    ['framingId'],
  );
  const fixedFramingCompositionOpening = resolveEdgePortraitCompositionOpening(framing, random);
  const expressionOptions = getByKey(runtime.catalog.character, CHARACTER_EXPRESSION_CATEGORY);
  const lockedDuoExpression = subject.count === 2 && effectiveLocks.duoExpressionId
    ? getDuoExpressionOption(effectiveLocks.duoExpressionId)
    : null;
  const lockedExpressions = [
    lockedDuoExpression,
    !lockedDuoExpression && subject.count === 2 && effectiveLocks.expressionAId ? findById(expressionOptions, effectiveLocks.expressionAId) : null,
    !lockedDuoExpression && subject.count === 2 && effectiveLocks.expressionBId ? findById(expressionOptions, effectiveLocks.expressionBId) : null,
    effectiveLocks.expressionId ? findById(expressionOptions, effectiveLocks.expressionId) : null,
  ].filter(Boolean);
  const pickCameraWithExpressionLock = lockedExpressions.length > 0 ? pickCompatible : pickLocked;
  const specifiedCameraAction = getSpecifiedAction(effectiveLocks);
  const lockedAngle = findById(runtime.flatCatalog.angle, effectiveLocks.angleId);
  const suppressHeadDominantAngle = isHeadDominantFraming(framing) && !headDominantAngleAllowed(lockedAngle);
  const angleLockId = suppressHeadDominantAngle
    ? runtime.flatCatalog.angle.find(isNoneLikeItem)?.id : effectiveLocks.angleId;
  const unspecifiedFramingAllowsAngle = isNoneLikeItem(framing)
    && (!fixedCompositionSetActive || isStationFixedSet(selectedFixedCompositionSet));
  const angle = pickCameraWithExpressionLock(
    runtime.flatCatalog.angle,
    angleLockId,
    (item) => (unspecifiedFramingAllowsAngle || framingSupportsAngle(framing, item))
      && lockedExpressions.every((expression) => angleSupportsExpression(item, expression))
      && specifiedActionSupportsCamera(specifiedCameraAction, 'angleId', item),
    lowFrequencyPicker('low_frequency_angle'),
    ['angleId'],
  );
  // expression-pose-v2 P4 (Cooper option B): an explicit non-回眸 gaze steers an
  // unlocked orbit away from back views; a locked orbit is never replaced.
  // Head-only choices leave camera selection independent of the closed eyes.
  const gazeKeepsFrontOrbit = subject.count === 1 && !capture && !specifiedCameraAction?.ownsHead
    && !gazeUsesHeadOnly(effectiveLocks, specifiedCameraAction)
    && gazeAvoidsBackView(effectiveLocks.gazeId) && (!effectiveLocks.orbitId || isRandomLockValue(effectiveLocks.orbitId));
  if (effectiveLocks.orbitId === COMPANION_ORBIT_ID && (subject.count !== 1 || capture || fixedCompositionSetActive)) effectiveLocks.orbitId = runtime.flatCatalog.orbit.find(isNoneLikeItem)?.id || 'none';
  let orbit = pickCameraWithExpressionLock(
    runtime.flatCatalog.orbit,
    effectiveLocks.orbitId,
    (item) => (item.id !== COMPANION_ORBIT_ID || (effectiveLocks.orbitId === COMPANION_ORBIT_ID && subject.count === 1 && !capture && !fixedCompositionSetActive)) && framingSupportsOrbit(framing, item) && lockedExpressions.every((expression) => orbitSupportsExpression(item, expression)) && specialActionSupportsOrbit(item, lockedActionConstraint) && specifiedActionSupportsCamera(specifiedCameraAction, 'orbitId', item)
      && !(gazeKeepsFrontOrbit && isBackViewOrbit(item)),
    sample,
    ['orbitId'],
  );
  if (fixedCompositionSetActive && isCarriageFixedSet(selectedFixedCompositionSet)) {
    orbit = resolveCarriageOrbit(selectedFixedCompositionSet, orbit, runtime.flatCatalog.orbit);
  }
  const lens = pickLocked(runtime.flatCatalog.lens, effectiveLocks.lensId, () => true, sample, ['lensId']);
  const apertureLockId = effectiveLocks.apertureId || getControlOptionByZh(lockControls, 'apertureId', '全無')?.id || '';
  const shutterLockId = effectiveLocks.shutterId || getControlOptionByZh(lockControls, 'shutterId', '全無')?.id || '';
  const aperture = pickLocked(runtime.flatCatalog.aperture, apertureLockId, () => true, sample, ['apertureId']);
  const shutter = pickLocked(runtime.flatCatalog.shutter, shutterLockId,
    (item) => !applyCapturePairing || styleAllowsShutter(style, item), sample, ['shutterId']);
  const transitFixedLighting = fixedCompositionSetActive
    && (isStationFixedSet(selectedFixedCompositionSet) || isCarriageFixedSet(selectedFixedCompositionSet));
  const fixedSetLightingCompatibilityAnchor = fixedCompositionSetActive
    ? selectedFixedCompositionSet
    : null;
  const locationForLightingCompatibility = supineSurfaceOnly
    ? null
    : fixedSetLightingCompatibilityAnchor || (hasImportedWorldSceneArchitecture ? null : location);
  // Transit sets honor explicit lighting like ordinary scenes. Random picks
  // use the actual fixed scene above; legacy fixed-set policy stays intact.
  const pickLighting = (!fixedCompositionSetActive || transitFixedLighting) && effectiveLocks.lightingId && !isRandomLockValue(effectiveLocks.lightingId)
    ? pickLocked
    : pickCompatible;
  // C7 is random-generation policy, not a shared UI/restore restriction.
  const applyNightPartyRandomAmbient = runtime === getEngineRuntime()
    && subject.count === 1 && !dedicatedSubject && !capture
    && !fixedCompositionSetActive && !supineSurfaceOnly && effectiveLocks.poseBaseId !== 'lying'
    && (!effectiveLocks.importedWorldSceneMode || effectiveLocks.importedWorldSceneMode === 'none')
    && (!effectiveLocks.lightingId || isRandomLockValue(effectiveLocks.lightingId));
  const drawableLighting = (item) => (locationForLightingCompatibility ? locationSupportsLighting(locationForLightingCompatibility, item) : true)
    && (!applyNightPartyRandomAmbient || nightPartyAllowsRandomAmbient(location, item))
    && (!applyCapturePairing || (seasonAllowsAmbient(location, item) && styleAllowsAmbient(style, item)));
  const suitsChosenDirection = (item) => lightDirectionSupportsScene(chosenDirection, framing, locationForLightingCompatibility, item);
  const directionNarrowsLighting = Boolean(chosenDirection) && !fixedCompositionSetActive
    && runtime.flatCatalog.lighting.some((item) => !isNoneLikeItem(item) && drawableLighting(item) && suitsChosenDirection(item));
  const lighting = pickLighting(
    runtime.flatCatalog.lighting,
    effectiveLocks.lightingId,
    (item) => drawableLighting(item) && (!directionNarrowsLighting || suitsChosenDirection(item)),
    sample,
    ['lightingId'],
  );
  const pickLightDirection = (!fixedCompositionSetActive || transitFixedLighting) && effectiveLocks.lightDirectionId && !isRandomLockValue(effectiveLocks.lightDirectionId)
    ? pickLocked
    : pickCompatible;
  const lightDirection = !lighting
    ? null
    : pickLightDirection(
      runtime.flatCatalog.lightDirection,
      effectiveLocks.lightDirectionId,
      (item) => lightDirectionSupportsScene(item, framing, locationForLightingCompatibility, lighting)
        && (!applyCapturePairing || styleAllowsSubject(style, item)),
      sample,
      ['lightDirectionId'],
    );
  const imagingLockId = effectiveLocks.filmId || (CAMERA_PROFILE_OPTION_IDS.has(effectiveLocks.cameraSystemId) ? effectiveLocks.cameraSystemId : '');
  const film = pickLocked(
    runtime.flatCatalog.film,
    imagingLockId,
    () => true,
    applyColorPairing
      ? (candidates, rng) => pickColorCompatibleFilm(candidates, style, rng)
      : lowFrequencyPicker('low_frequency_film'),
    ['filmId', 'cameraSystemId'],
  );
  const cameraSystem = getLegacyCameraSystemFromImaging(film);
  const pickOpticalEffect = effectiveLocks.opticalEffectId && !isRandomLockValue(effectiveLocks.opticalEffectId)
    ? pickLocked
    : pickCompatible;
  const hasExplicitOpticalEffect = effectiveLocks.opticalEffectId
    && !isRandomLockValue(effectiveLocks.opticalEffectId);
  const opticalEffectOptions = hasExplicitOpticalEffect
    ? runtime.flatCatalog.effects
    : getRandomOpticalEffectOptions(runtime.flatCatalog.effects);
  const opticalEffect = pickOpticalEffect(
    opticalEffectOptions,
    effectiveLocks.opticalEffectId,
    (item) => opticalEffectSupportsFilm(item, film),
    sample,
    ['opticalEffectId'],
  );
  const fixedCompositionSet = fixedCompositionSetActive ? selectedFixedCompositionSet : null;
  const fixedSetPosition = fixedCompositionSet
    ? getFixedSetPositionOption(effectiveLocks.fixedSetPositionId, fixedCompositionSet)
    : getFixedSetPositionOption('none');
  const fixedSetBackgroundState = fixedCompositionSet
    ? getFixedSetBackgroundStateOption(effectiveLocks.fixedSetBackgroundStateId, fixedCompositionSet)
    : getFixedSetBackgroundStateOption('none');
  const fixedSetCaptureMode = fixedCompositionSet
    ? getFixedSetCaptureModeOption(effectiveLocks.fixedSetCaptureModeId)
    : getFixedSetCaptureModeOption(supineSurfaceOnly ? 'none' : 'photographer-shot');
  const fixedSetPerformanceState = fixedCompositionSet
    ? getFixedSetPerformanceStateOption(effectiveLocks.fixedSetPerformanceStateId)
    : getFixedSetPerformanceStateOption(supineSurfaceOnly ? 'none' : 'model-natural');
  let compositionVisibility = createCompositionVisibilityProjection(framing, {
    fixedCompositionActive: Boolean(fixedCompositionSet) && !fixedSetAllowsFramingVariation(fixedCompositionSet),
  });
  if (isPortraitCrop(framing) || ['半臉傾斜特寫', '全臉傾斜特寫', '頭部主導近景', '中景鏡頭 (Medium Shot)', '牛仔中景 (Cowboy Shot)', '全身鏡頭 (Full Body Shot)'].includes(framing?.zh)) {
    compositionVisibility = retainResolvedWardrobe(compositionVisibility);
  }
  const innerLayer = underlayerField(effectiveLocks, lockControls, 'gestureId');
  const raisedHem = innerLayer && isRaisedTopHemGesture(effectiveLocks.gestureId)
    ? {
        item: innerLayer.item,
        color: innerLayer.color,
        hemColor: innerLayer.hemColor,
        top: composeWearableColorPrompt(raisedTopHemGarmentName(effectiveLocks.gestureId), innerLayer.hemColor),
        inner: composeWearableColorPrompt(upperUnderlayerFront(innerLayer.item), innerLayer.color),
      }
    : null;
  const context = {
    headDominantSuppressedAngleId: suppressHeadDominantAngle ? effectiveLocks.angleId : '',
    subject,
    imageTypePreset,
    aspectRatio,
    sceneAttribute,
    style,
    cameraSystem,
    location,
    framing,
    fixedFramingCompositionOpening,
    angle,
    orbit,
    revealedUnderlayer: innerLayer?.item,
    liftedSkirt: isSkirtLiftGesture(effectiveLocks.gestureId) ? innerLayer?.host : undefined,
    raisedHem,
    coverGestureActive,
    underbustTop: !subject.reference && !runtimeOptions.characterProfilePrompt && underbustTopField(effectiveLocks, lockControls),
    waistbandLift: !subject.reference && !runtimeOptions.characterProfilePrompt && waistbandLiftField(effectiveLocks, lockControls),
    adjustTop: !subject.reference && !runtimeOptions.characterProfilePrompt && adjustTopField(effectiveLocks, lockControls),
    indoorSeat: indoorSeatingModel(requestedLocks, location, lockControls),
    indoorLean: indoorLeaningModel(requestedLocks, location, lockControls),
    indoorKneel: indoorKneelingModel(requestedLocks, location, lockControls),
    lyingCamera,
    lyingActionActive,
    // Shared by reference so context copies report the composer's gaze and gesture.
    poseResolution: {},
    lens,
    aperture,
    shutter,
    opticalEffect,
    fixedCompositionSet,
    fixedSetPosition,
    fixedSetBackgroundState,
    fixedSetCaptureMode,
    fixedSetPerformanceState,
    supineSurfaceOnly,
    compositionVisibility,
    film,
    lighting,
    lightDirection,
    locks: effectiveLocks,
    rawLocks: locks,
    legacyPhoneConflict: requestedLocks.captureStyleId && requestedLocks.captureStyleId !== 'standard' ? inputLocks : null,
    random,
    previewRerollExclusions,
    characterProfilePrompt: String(runtimeOptions.characterProfilePrompt || '').trim(),
  };
  if (runtimeOptions.writingVersions) context.writingVersions = {};
  if (capture) Object.assign(context, captureContext(capture.selections), {
    importedCapturePerson,
    captureComposition: resolveCaptureComposition(capture.profile, compositionVisibility.bucket),
  });
  const studio = subject.count === 2 && !capture && !isFixedCompositionSetActive(fixedCompositionSet) && readStudio(locks.duoStudio);
  if (studio) {
    const direction = resolveStudio(studio);
    context.duoStudio = studio;
    context.duoDirection = [direction.text, cameraText(context.angle?.zh, compositionVisibility.bucket)].filter(Boolean).join(' ');
    context.duoLabel = direction.label;
  }
  context.performance = performancePlan;
  const character = buildCharacter(context, runtime.catalog);
  const customExpression=performancePlan.single?.fragments.expression;
  if (customExpression) {
    const old=extractCharacterSlots(character).expression;
    if (old) character[character.indexOf(old)]={...old,en:customExpression};
  }
  const resolvedPose = extractCharacterSlots(character).poseComposer;
  context.lawsonPosition = resolveLawsonScenePosition({
    locationName: location?.zh,
    mode: effectiveLocks.lawsonPositionMode,
    eligible: subject.count === 1 && !isSpecialSubject(subject) && !subject.reference
      && !context.characterProfilePrompt && !context.observationCapture && !supineSurfaceOnly
      && !isFixedCompositionSetActive(fixedCompositionSet) && !getImportedWorldSceneArchitectureText(context)
      && !context.indoorSeat?.selectedId && !context.indoorLean?.selectedId && !context.indoorKneel?.selectedId
      && !extractCharacterSlots(character).actionPose && !extractCharacterSlots(character).specialAction,
    pose: resolvedPose?.meta,
  });
  const defaultEthnicitySlots = extractCharacterSlots(character);
  context.defaultEthnicity = resolveDefaultEthnicity({
    ordinary: !isSpecialSubject(subject) && !subject.reference && !context.characterProfilePrompt,
    count: subject.count,
    facial: defaultEthnicitySlots.facialFeatures,
    facialA: defaultEthnicitySlots.facialFeaturesA,
    facialB: defaultEthnicitySlots.facialFeaturesB,
    isNone: isNoneLikeItem,
  });
  if (context.defaultEthnicity.single || context.defaultEthnicity.duoAll) {
    context.subject = { ...subject, en: applyDefaultEthnicity(subject.en, context.defaultEthnicity) };
  }
  const promptCharacter = applyDefaultEthnicityToCharacter(character, context.defaultEthnicity, {
    facialToken: 'character:五官特徵-facial-features:',
    isNone: isNoneLikeItem,
  });
  if (characterUsesResolvedSelfiePoseHand(character)) {
    const noneOrbit = getControlOptionByZh(lockControls, 'orbitId', '全無');
    orbit = noneOrbit || null;
    context.orbit = orbit;
    effectiveLocks.orbitId = noneOrbit?.id || '';
  }
  const cardLayers = getCharacterCardImportedLayers(subject, effectiveLocks);
  const cardWardrobeMode = getCharacterCardWardrobeMode(effectiveLocks);
  let preCropWardrobe = null;
  if (runtimeOptions.experimentalGrok7 !== false) context.onGrokImaginePreCropWardrobe = items => { preCropWardrobe = items; };
  if (context.rawLocks?.jewelry) context.resolvedJewelry = structuredClone(context.rawLocks.jewelry);
  const rawPage1Wardrobe = importedCapturePerson ? [] : isDedicatedSpecialSubject(subject) || (isCharacterProfileSubject(subject) && cardWardrobeMode === 'full-default')
    ? []
    : buildWardrobe({ ...context, locks: outfitLocks }, outfitLocks, runtime);
  const filteredPage1Wardrobe = filterPage1WardrobeForCharacterCardLayers(rawPage1Wardrobe, cardLayers);
  const page1Wardrobe = appendLockedPage1FillersForCharacterCardLayers(filteredPage1Wardrobe, cardLayers, effectiveLocks, lockControls);
  const applyUnderlayers = pieces => attachUnderlayers(pieces, effectiveLocks, lockControls, context.poseResolution.gesture?.id);
  const sourceWardrobe = importedCapturePerson ? structuredClone(importedCapturePerson.wardrobe)
    : attachUnderlayers(resolveBottomRiseCompatibility([...cardLayers, ...page1Wardrobe]), outfitLocks, lockControls, context.poseResolution.gesture?.id);
  let wardrobe = sourceWardrobe;
  if (coverGestureActive) {
    // A special outfit normally skips all independent accessories. Resolve them only if the garment was paused.
    const extraAccessories = extractWardrobeSlots(sourceWardrobe).specialOutfit
      ? buildWardrobe(context, effectiveLocks, runtime) : [];
    wardrobe = coverGestureAccessories([...sourceWardrobe, ...extraAccessories], lockControls);
    if (preCropWardrobe) preCropWardrobe = coverGestureAccessories(preCropWardrobe, lockControls);
    context.coverReference = { wardrobe: sourceWardrobe, locks: outfitLocks };
  }
  context.wardrobe = wardrobe;
  context.garmentById = runtime.garmentById;
  context.wardrobeView = projectHead(resolveWardrobeView(context, resolvedPose?.meta),performancePlan.single);
  const views = studio && pairViews(studio);
  if (views) context.wardrobeView = {...context.wardrobeView, roles:views};
  if (context.poseResolution.applyWardrobeGesture) {
    context.poseResolution.applyWardrobeGesture(extractWardrobeSlots(wardrobe));
  }
  if (context.poseResolution.applyAccessory) {
    context.accessory = context.poseResolution.applyAccessory(extractWardrobeSlots(wardrobe).specialOutfit?.id);
  }
  const colorSources = coverGestureActive ? [...sourceWardrobe, ...wardrobe] : wardrobe;
  let wardrobeColors = importedCapturePerson ? structuredClone(importedCapturePerson.wardrobeColors)
    : buildWardrobeColors(extractWardrobeSlots(colorSources), outfitLocks, random);
  if (!importedCapturePerson) {
    const layers = resolveOutfitLayers(coverGestureActive ? sourceWardrobe : wardrobe, wardrobeColors,
      extractWardrobeSlots(sourceWardrobe), outfitLocks, runtime.garmentById);
    if (layers.retain) {
      if (coverGestureActive) context.coverReference.wardrobe = layers.wardrobe;
      else context.wardrobe = wardrobe = layers.wardrobe;
      wardrobeColors = layers.colors;
      if (preCropWardrobe) preCropWardrobe = preCropWardrobe.filter(layers.retain);
    }
  }

  let renderScenePersonAppearance;
  let renderScenePersonPerformance;
  if (!capture && subject.count === 1 && !isDedicatedSpecialSubject(subject)) {
    context.onFullBodyAppearance = (appearance, performance) => {
      renderScenePersonAppearance = appearance;
      renderScenePersonPerformance = performance;
    };
  }
  const {
    midjourneyPrompt,
    grokPrompt,
    zImagePrompt,
    chestUpPortraitPrompt,
    fullBodyCharacterPrompt,
    nanoBananaPrompt,
  } = buildPrompts(context, promptCharacter, wardrobe, wardrobeColors, context.lightDirection, context.film, context.opticalEffect);
  const summaryFields = buildSummaryFields(context, wardrobe, character, wardrobeColors);

  const prompt = {
    id: `${Date.now()}-${index}-${random().toString(36).slice(2, 8)}`,
    date: new Date().toISOString(),
    summary: buildSummary(summaryFields),
    summaryFields,
    midjourneyPrompt,
    grokPrompt,
    zImagePrompt,
    nanoBananaPrompt,
    extraPrompts: [
      {
        preset: FIXED_FRAMING_DERIVED_PROMPT_PRESETS.chestUpPortrait,
        text: chestUpPortraitPrompt,
      },
      {
        preset: FIXED_FRAMING_DERIVED_PROMPT_PRESETS.fullBodyCharacter,
        text: fullBodyCharacterPrompt,
      },
    ].filter((entry) => entry.text).map(({ preset, text }) => ({
      id: preset.id,
      label: preset.uiLabel,
      text,
    })),
    selection: buildSelectionSnapshot(context, wardrobe, wardrobeColors, character, context.lightDirection, context.film),
    structured: {
      Style: [context.imageTypePreset, context.style].filter(Boolean),
      Character: character,
      Wardrobe: wardrobe,
      Location: [context.location],
      Framing: [context.framing, context.angle, context.orbit].filter(Boolean),
      Lighting: [context.lighting, context.lightDirection].filter(Boolean),
      'Lens & Imaging': [context.lens, context.aperture, context.shutter, context.opticalEffect, context.film].filter(Boolean),
    },
  };
  if (studio) {
    prompt.selection.duoStudio = studio;
    if (context.duoDirection) {
      prompt.selection.duoPoseId = context.resolvedDuoPose || locks.duoPoseId || '';
      prompt.selection.duoPoseBaseId = context.resolvedDuoBase || locks.duoPoseBaseId || '';
      if (ownsPerformance(studio)) prompt.selection.duoExpressionId = locks.duoExpressionId || '';
    }
  }
  if (runtimeOptions.experimentalGrok7 !== false) {
    const preCropPage1 = preCropWardrobe ? appendLockedPage1FillersForCharacterCardLayers(
      filterPage1WardrobeForCharacterCardLayers(preCropWardrobe, cardLayers), cardLayers, effectiveLocks, lockControls,
    ) : null;
    const grokWardrobe = preCropPage1 ? applyUnderlayers(resolveBottomRiseCompatibility([...cardLayers, ...preCropPage1])) : wardrobe;
    const grokImagine = buildGrokImaginePrototype(context, promptCharacter, grokWardrobe, wardrobeColors);
    registerGrokImagineResult(prompt, grokImagine);
    if (context.writingVersions) context.writingVersions.originalImagine = grokImagine;
  }
  if (subject.count === 1 && !isSpecialSubject(subject) && !context.characterProfilePrompt) {
    let referenceOutputs;
    let referencePrototype;
    const referenceVersions = context.writingVersions && { referenceInstruction: REFERENCE_PERSON_INSTRUCTION };
    registerReferencePersonPreview(prompt, (preview) => {
      if (!referenceOutputs) {
        const slots = extractCharacterSlots(character);
        const performance = [slots.expression, slots.actionPose, slots.poseComposer, slots.pose, slots.specialAction].filter(Boolean);
        const referenceContext = {
          ...context,
          referencePersonPreview: true,
          writingVersions: referenceVersions,
          defaultEthnicity: null,
          subject: { ...subject, en: 'one adult person from the attached reference image' },
          wardrobe: [],
        };
        referenceOutputs = buildPrompts(referenceContext, performance, [], {}, lightDirection, film, opticalEffect);
        if (runtimeOptions.experimentalGrok7 !== false) {
          const natural = buildGrokImaginePrototype(referenceContext, performance, [], {});
          referencePrototype = natural ? `Use the attached reference image as the source for the adult person's identity, face, body proportions, skin, hair, makeup, clothing, colors, materials, footwear and accessories. A clothing or accessory gesture applies only when the item exists in the reference image. ${natural}` : null;
        }
      }
      const referenceText = text => text ? `${REFERENCE_PERSON_INSTRUCTION}\n\n${text}` : '';
      const referencePreview = {
        ...preview,
        grokPrompt: referenceText(referenceOutputs.grokPrompt),
        zImagePrompt: referenceText(referenceOutputs.zImagePrompt),
        nanoBananaPrompt: referenceText(referenceOutputs.nanoBananaPrompt),
        midjourneyPrompt: appendMidjourneyParameterTail(referenceText(stripMidjourneyParameterTail(referenceOutputs.midjourneyPrompt)), {
          ...preview.selection,
          aspectRatio: context.aspectRatio.id,
          framingAspectRatio: midjourneyFramingAspectRatio(context.compositionVisibility?.bucket),
        }),
        extraPrompts: preview.extraPrompts.map(entry => ({ ...entry, text: referenceText(
          entry.id === 'chest-up-portrait' ? referenceOutputs.chestUpPortraitPrompt
            : referenceOutputs.fullBodyCharacterPrompt,
        ) })),
      };
      if (runtimeOptions.experimentalGrok7 !== false) registerGrokImagineResult(referencePreview, referencePrototype, { override: true });
      if (referenceVersions) referenceVersions.originalImagine = referencePrototype;
      registerWritingVersions(referencePreview, referenceVersions, true);
      return referencePreview;
    });
  }
  registerWritingVersions(prompt, context.writingVersions);
  if (renderScenePersonAppearance) registerScenePersonAppearance(prompt, renderScenePersonAppearance, renderScenePersonPerformance);
  if (!capture && subject.count === 1 && !isSpecialSubject(subject) && !context.characterProfilePrompt) {
    const slots = extractCharacterSlots(character);
    registerFullBodyImportSource(prompt, {
      character: ['bodyType', 'facialFeatures', 'skinDetails', 'hairstyle', 'hairStylingState', 'hairColor'].map(key => slots[key]).filter(Boolean),
      wardrobe: context.coverReference?.wardrobe || wardrobe, wardrobeColors, locks,
    });
  }
  return prompt;
}

export function generatePrompts(count = 1, locks = createEmptyLocks(), customLibrary = [], runtimeOptions = {}) {
  const runtime = getEngineRuntime(customLibrary);
  return Array.from({ length: count }, (_, index) => generateSinglePrompt(index, locks, runtime, runtimeOptions)).filter(Boolean);
}

// Read-only E compatibility evidence; callers receive copies, never runtime tables.
export function getLegacyMappingsForTesting() {
  return structuredClone({
    constants: { LEGACY_CHARACTER_EXPRESSION_CATEGORY, LEGACY_ENVIRONMENT_MOOD_CATEGORY },
    tables: {
      REGIONAL_STYLE_LEGACY_OPTION_MAP: REGIONAL_STYLE_LEGACY_OPTION_MAP,
      CAMERA_FRAMING_LEGACY_OPTION_MAP: CAMERA_FRAMING_LEGACY_OPTION_MAP,
      CAMERA_ANGLE_LEGACY_OPTION_MAP: CAMERA_ANGLE_LEGACY_OPTION_MAP,
      CAMERA_ORBIT_LEGACY_OPTION_MAP: CAMERA_ORBIT_LEGACY_OPTION_MAP,
      CAMERA_AMBIENT_LIGHT_RENAME_LEGACY_OPTION_MAP: CAMERA_AMBIENT_LIGHT_RENAME_LEGACY_OPTION_MAP,
      CAMERA_FILM_LEGACY_OPTION_MAP: CAMERA_FILM_LEGACY_OPTION_MAP,
      CAMERA_PROFILE_RENDERING_MIGRATIONS: CAMERA_PROFILE_RENDERING_MIGRATIONS,
      CHARACTER_IDENTITY_LEGACY_OPTION_MAP: CHARACTER_IDENTITY_LEGACY_OPTION_MAP,
      CHARACTER_EXPRESSION_POSE_LEGACY_OPTION_MAP: CHARACTER_EXPRESSION_POSE_LEGACY_OPTION_MAP,
      CHARACTER_EXPRESSION_POSE_LEGACY_SOCIAL_POSE_MIGRATIONS: CHARACTER_EXPRESSION_POSE_LEGACY_SOCIAL_POSE_MIGRATIONS,
      CHARACTER_LEGACY_SELFIE_SPECIAL_ACTION_MIGRATIONS: CHARACTER_LEGACY_SELFIE_SPECIAL_ACTION_MIGRATIONS,
      CHARACTER_SPECIAL_ACTION_TO_POSE_COMPOSER_MIGRATIONS: CHARACTER_SPECIAL_ACTION_TO_POSE_COMPOSER_MIGRATIONS,
      LEGACY_POSE_HAND_TO_PROP_ID: Array.from(LEGACY_POSE_HAND_TO_PROP_ID.entries()),
      CHARACTER_POSE_TO_POSE_COMPOSER_MIGRATIONS: CHARACTER_POSE_TO_POSE_COMPOSER_MIGRATIONS,
      POSE_COMPOSER_ARRANGEMENT_TO_ANCHOR_MIGRATIONS: POSE_COMPOSER_ARRANGEMENT_TO_ANCHOR_MIGRATIONS,
      WARDROBE_LEGACY_OPTION_MAP: WARDROBE_LEGACY_OPTION_MAP,
      WARDROBE_LEGACY_PROMPT_ALIASES: WARDROBE_LEGACY_PROMPT_ALIASES,
      LOCATION_LEGACY_PROMPT_ALIASES: LOCATION_LEGACY_PROMPT_ALIASES,
      WARDROBE_OUTFIT_TO_DRESS_LEGACY_LOCK_MIGRATIONS: WARDROBE_OUTFIT_TO_DRESS_LEGACY_LOCK_MIGRATIONS,
      LEGACY_HAIR_STYLING_STATE_MIGRATIONS: LEGACY_HAIR_STYLING_STATE_MIGRATIONS,
      LEGACY_EYEWEAR_LOCK_MIGRATIONS: LEGACY_EYEWEAR_LOCK_MIGRATIONS,
      LEGACY_OUTERWEAR_OPENING_LOCK_MIGRATIONS: LEGACY_OUTERWEAR_OPENING_LOCK_MIGRATIONS,
    },
    optionAliases: [
    ...REGIONAL_STYLE_LEGACY_OPTION_MAP.map((entry, index) => ({table: 'REGIONAL_STYLE_LEGACY_OPTION_MAP', index, group: 'regional', category: entry.category, targetZh: entry.targetZh, ids: buildRegionalLegacyIds(entry.category, entry.legacy, entry.legacyCategory)})),
    ...CAMERA_FRAMING_LEGACY_OPTION_MAP.map((entry, index) => ({table: 'CAMERA_FRAMING_LEGACY_OPTION_MAP', index, group: 'camera', category: entry.category, targetZh: entry.targetZh, ids: buildCameraLegacyIds(entry.category, entry.legacy, entry.legacyCategory)})),
    ...CAMERA_ANGLE_LEGACY_OPTION_MAP.map((entry, index) => ({table: 'CAMERA_ANGLE_LEGACY_OPTION_MAP', index, group: 'camera', category: entry.category, targetZh: entry.targetZh, ids: buildCameraLegacyIds(entry.category, entry.legacy, entry.legacyCategory)})),
    ...CAMERA_ORBIT_LEGACY_OPTION_MAP.map((entry, index) => ({table: 'CAMERA_ORBIT_LEGACY_OPTION_MAP', index, group: 'camera', category: entry.category, targetZh: entry.targetZh, ids: buildCameraLegacyIds(entry.category, entry.legacy, entry.legacyCategory)})),
    ...CAMERA_AMBIENT_LIGHT_RENAME_LEGACY_OPTION_MAP.map((entry, index) => ({table: 'CAMERA_AMBIENT_LIGHT_RENAME_LEGACY_OPTION_MAP', index, group: 'camera', category: entry.category, targetZh: entry.targetZh, ids: buildCameraLegacyIds(entry.category, entry.legacy, entry.legacyCategory)})),
    ...CAMERA_FILM_LEGACY_OPTION_MAP.map((entry, index) => ({table: 'CAMERA_FILM_LEGACY_OPTION_MAP', index, group: 'camera', category: entry.category, targetZh: entry.targetZh, ids: buildCameraLegacyIds(entry.category, entry.legacy, entry.legacyCategory)})),
    ...CHARACTER_IDENTITY_LEGACY_OPTION_MAP.map((entry, index) => ({table: 'CHARACTER_IDENTITY_LEGACY_OPTION_MAP', index, group: 'character', category: entry.category, targetZh: entry.targetZh, ids: buildCharacterLegacyIds(entry.category, entry.legacy, entry.legacyCategory)})),
    ...CHARACTER_EXPRESSION_POSE_LEGACY_OPTION_MAP.map((entry, index) => ({table: 'CHARACTER_EXPRESSION_POSE_LEGACY_OPTION_MAP', index, group: 'character', category: entry.category, targetZh: entry.targetZh, ids: buildCharacterLegacyIds(entry.category, entry.legacy, entry.legacyCategory)})),
    ...WARDROBE_LEGACY_OPTION_MAP.map((entry, index) => ({table: 'WARDROBE_LEGACY_OPTION_MAP', index, group: 'wardrobe', category: entry.category, targetZh: entry.targetZh, ids: buildWardrobeLegacyIds(entry.category, entry.legacy, entry.legacyCategory)})),
    ],
    hairLegacyIds: LEGACY_HAIR_STYLING_STATE_MIGRATIONS.flatMap(entry => buildCharacterLegacyIds('髮型 (Hairstyle)', entry.legacy)),
  });
}
