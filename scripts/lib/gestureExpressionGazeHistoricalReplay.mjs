// Test-only exact inverse of the seven approved additions; historical seals stay immutable.
// Unknown source bytes pass through, so earlier strict replay continues to reject drift.
import { reverseReviewedSource } from './reverseReviewedSource.mjs';
import specialOutfit0102 from './specialOutfit0102History.json' with { type: 'json' };
import weatherState from './weatherStateHistory.json' with { type: 'json' };
import sceneBystander from './sceneBystanderHistory.json' with { type: 'json' };
import accessoryPose from './accessoryPoseHistory.json' with { type: 'json' };
import accessorySlingBackpack from './accessorySlingBackpackHistory.json' with { type: 'json' };
import specialOutfitNoPalette from './specialOutfitNoPaletteHistory.json' with { type: 'json' };
import sceneRuinFocus from './sceneRuinFocusHistory.json' with { type: 'json' };
import patternFit from './patternFitHistory.json' with { type: 'json' };
import embroideryPatterns from './embroideryPatternsHistory.json' with { type: 'json' };
import lookBackStanding from './lookBackStandingHistory.json' with { type: 'json' };
import gesturePhrases from './gesturePhrasesHistory.json' with { type: 'json' };
import promptNotes from './promptNotesHistory.json' with { type: 'json' };
import midjourneyParameterHelp from './midjourneyParameterHelpHistory.json' with { type: 'json' };
import hiddenAdjustTop from './hiddenAdjustTopHistory.json' with { type: 'json' };
import midjourneyModels from './midjourneyModelsHistory.json' with { type: 'json' };
import underbustTopOptions from './underbustTopOptionsHistory.json' with { type: 'json' };
import captureSharedComposition from './captureSharedCompositionHistory.json' with { type: 'json' };
import dllWorkbenchAppendix from './dllWorkbenchAppendixHistory.json' with { type: 'json' };
import appendixPreferences from './promptAppendixPreferencesHistory.json' with { type: 'json' };
import chestGroinCover from './chestGroinCoverGestureHistory.json' with { type: 'json' };
import { promptCopyHistoricalPaths, prePromptCopySource } from './promptCopyHistoricalReplay.mjs';
import { dllUpscaleUploadHistoricalPaths, preDllUpscaleUploadSource } from './dllUpscaleUploadReplay.mjs';
import copyInfrastructure from './ciPromptCopyInfrastructureHistory.json' with { type: 'json' };
import captureGrokComposition from './captureGrokCompositionHistory.json' with { type: 'json' };
import observationCaptureExpansion from './observationCaptureExpansionHistory.json' with { type: 'json' };
import subjectFraming from './subjectFramingHistory.json' with { type: 'json' };
import subjectFramingCrop from './subjectFramingCropHistory.json' with { type: 'json' };
import singleSubjectIdentity from './singleSubjectIdentityHistory.json' with { type: 'json' };
import mjCompactTags from './mjCompactTagsHistory.json' with { type: 'json' };
import dllWritingVersions from './dllWritingVersionHistory.json' with { type: 'json' };
import writingVersions from './promptWritingVersionHistory.json' with { type: 'json' };
import mainSubjectFraming from './mainSubjectFramingHistory.json' with { type: 'json' };
import threeHandGestures from './threeHandGesturesHistory.json' with { type: 'json' };
import review from './gestureExpressionGazeHistory.json' with { type: 'json' };
import biteHemGesture from './biteHemGestureHistory.json' with { type: 'json' };
import waistbandHeight from './waistbandHeightHistory.json' with { type: 'json' };
import waistbandStrings from './waistbandStringsHistory.json' with { type: 'json' };

import raisedTopHem from './raisedTopHemHistory.json' with { type: 'json' };
import underbustTeeGesture from './underbustTeeGestureHistory.json' with { type: 'json' };
import waistbandLiftGesture from './waistbandLiftGestureHistory.json' with { type: 'json' };
import adjustTopGesture from './adjustTopGestureHistory.json' with { type: 'json' };
import bodyTightFit from './bodyTightFitHistory.json' with { type: 'json' };
import page3PersonPerformance from './page3PersonPerformanceHistory.json' with { type: 'json' };
import page3LocationExpansion from './page3LocationExpansionHistory.json' with { type: 'json' };
import page3LocationPilot from './page3LocationPilotHistory.json' with { type: 'json' };
import page3FieldActions from './page3FieldActionsHistory.json' with { type: 'json' };
import page3Person from './page3PersonHistory.json' with { type: 'json' };
import page3Compression from './page3PromptCompressionHistory.json' with { type: 'json' };
import closedEyeReview from './closedEyeGazeHistory.json' with { type: 'json' };
import outdoorWallMaterials from './outdoorWallMaterialsHistory.json' with { type: 'json' };
import portableSeat from './portableSeatHistory.json' with { type: 'json' };
import ornateArmchair from './ornateArmchairHistory.json' with { type: 'json' };
import sideKickWaist from './sideKickWaistHistory.json' with { type: 'json' };
import laceBlindfoldFabric from './laceBlindfoldFabricHistory.json' with { type: 'json' };
import hipFabricPinch from './hipFabricPinchHistory.json' with { type: 'json' };
import laceBlindfoldEyewear from './laceBlindfoldEyewearHistory.json' with { type: 'json' };
import outdoorWalls from './outdoorWallsHistory.json' with { type: 'json' };
import portraitCrops from './portraitCropsHistory.json' with { type: 'json' };
import distressedOveralls from './distressedDenimOverallsHistory.json' with { type: 'json' };
import openButtonShirtTops from './openButtonShirtTopsHistory.json' with { type: 'json' };

export function prePortraitCropsSource(path, source) {
  const previousWalls = reverseReviewedSource(outdoorWallMaterials, path, preLaceBlindfoldEyewearSource(path, source));
  return reverseReviewedSource(portraitCrops, path, reverseReviewedSource(outdoorWalls, path, previousWalls));
}

export function preLaceBlindfoldFabricSource(path, source) {
  const beforePortableSeat = reverseReviewedSource(portableSeat, path, preMainSubjectFramingSource(path, source));
  const previous = reverseReviewedSource(ornateArmchair, path, beforePortableSeat);
  return reverseReviewedSource(laceBlindfoldFabric, path, reverseReviewedSource(hipFabricPinch, path, previous));
}

export function preDllWritingVersionsSource(path, source) {
  source = reverseReviewedSource(specialOutfit0102, path, source);
  source = reverseReviewedSource(accessorySlingBackpack, path, source);
  source = reverseReviewedSource(specialOutfitNoPalette, path, source);
  source = reverseReviewedSource(accessoryPose, path, source);
  source = reverseReviewedSource(sceneBystander, path, source);
  source = reverseReviewedSource(sceneRuinFocus, path, source);
  source = reverseReviewedSource(weatherState, path, source);
  source = reverseReviewedSource(patternFit, path, source);
  source = reverseReviewedSource(embroideryPatterns, path, source);
  source = reverseReviewedSource(lookBackStanding, path, source);
  source = reverseReviewedSource(gesturePhrases, path, source);
  source = reverseReviewedSource(promptNotes, path, source);
  source = reverseReviewedSource(midjourneyParameterHelp, path, source);
  source = reverseReviewedSource(hiddenAdjustTop, path, source);
  source = reverseReviewedSource(midjourneyModels, path, source);
  source = reverseReviewedSource(underbustTopOptions, path, source);
  source = reverseReviewedSource(captureSharedComposition, path, source);
  source = reverseReviewedSource(dllWorkbenchAppendix, path, source);
  source = reverseReviewedSource(appendixPreferences, path, source);
  source = reverseReviewedSource(chestGroinCover, path, source);
  const previous = reverseReviewedSource(captureGrokComposition, path, preDllUpscaleUploadSource(path, source));
  return reverseReviewedSource(dllWritingVersions, path, reverseReviewedSource(mjCompactTags, path, reverseReviewedSource(singleSubjectIdentity, path, previous)));
}

export function preWritingVersionsSource(path, source) {
  return reverseReviewedSource(writingVersions, path, preDllWritingVersionsSource(path, source));
}

export function preMainSubjectFramingSource(path, source) {
  return reverseReviewedSource(mainSubjectFraming, path, preWritingVersionsSource(path, source));
}

export function preLaceBlindfoldEyewearSource(path, source) {
  return reverseReviewedSource(laceBlindfoldEyewear, path, reverseReviewedSource(sideKickWaist, path, preLaceBlindfoldFabricSource(path, source)));
}

export function preDistressedDenimOverallsSource(path, source) {
  return reverseReviewedSource(distressedOveralls, path, prePortraitCropsSource(path, source));
}

export function preOpenButtonShirtTopsSource(path, source) {
  return reverseReviewedSource(openButtonShirtTops, path, preDistressedDenimOverallsSource(path, source));
}

const copyFiles = [...promptCopyHistoricalPaths.map(path => ({ path })), ...copyInfrastructure.files];
export const gestureExpressionGazeHistoricalPaths = [...new Set(
  [...specialOutfit0102.files, ...accessorySlingBackpack.files, ...specialOutfitNoPalette.files, ...accessoryPose.files, ...sceneBystander.files, ...sceneRuinFocus.files, ...weatherState.files, ...patternFit.files, ...embroideryPatterns.files, ...lookBackStanding.files, ...hiddenAdjustTop.files, ...midjourneyModels.files, ...underbustTopOptions.files, ...captureSharedComposition.files, ...dllWorkbenchAppendix.files, ...appendixPreferences.files, ...chestGroinCover.files, ...dllUpscaleUploadHistoricalPaths.map(path => ({ path })), ...captureGrokComposition.files, ...singleSubjectIdentity.files, ...mjCompactTags.files, ...dllWritingVersions.files, ...writingVersions.files, ...mainSubjectFraming.files, ...portableSeat.files, ...ornateArmchair.files, ...hipFabricPinch.files, ...laceBlindfoldFabric.files, ...sideKickWaist.files, ...laceBlindfoldEyewear.files, ...outdoorWallMaterials.files, ...outdoorWalls.files, ...portraitCrops.files, ...distressedOveralls.files, ...openButtonShirtTops.files, ...copyFiles, ...threeHandGestures.files, ...subjectFramingCrop.files, ...subjectFraming.files, ...observationCaptureExpansion.files, ...page3PersonPerformance.files, ...page3LocationExpansion.files, ...page3LocationPilot.files, ...waistbandStrings.files, ...waistbandHeight.files, ...biteHemGesture.files, ...bodyTightFit.files, ...adjustTopGesture.files, ...waistbandLiftGesture.files, ...underbustTeeGesture.files, ...raisedTopHem.files, ...page3FieldActions.files, ...page3Person.files, ...page3Compression.files, ...closedEyeReview.files, ...review.files].map(file => file.path)
)];
export function preGestureExpressionGazeSource(path, source) {
  const prePage3PromptSource = reverseReviewedSource(page3Compression, path, prePage3PersonSource(path, source));
  return reverseReviewedSource(review, path, preClosedEyeGazeSource(path, prePage3PromptSource));
}

export function prePage3LocationExpansionSource(path, source) {
  return reverseReviewedSource(page3LocationExpansion, path, prePage3PersonPerformanceSource(path, source));
}

export function preSubjectFramingCropSource(path, source) {
  return reverseReviewedSource(subjectFramingCrop, path, preThreeHandGesturesSource(path, source));
}

export function preThreeHandGesturesSource(path, source) {
  const priorCatalog = preOpenButtonShirtTopsSource(path, prePromptCopySource(path, source));
  return reverseReviewedSource(threeHandGestures, path, reverseReviewedSource(copyInfrastructure, path, priorCatalog));
}

export function preSubjectFramingSource(path, source) {
  return reverseReviewedSource(subjectFraming, path, preSubjectFramingCropSource(path, source));
}

export function preObservationCaptureExpansionSource(path, source) {
  return reverseReviewedSource(observationCaptureExpansion, path, preSubjectFramingSource(path, source));
}

export function prePage3PersonPerformanceSource(path, source) {
  return reverseReviewedSource(page3PersonPerformance, path, preObservationCaptureExpansionSource(path, source));
}

export function prePage3LocationPilotSource(path, source) {
  return reverseReviewedSource(page3LocationPilot, path, prePage3LocationExpansionSource(path, source));
}

export function prePage3FieldActionsSource(path, source) {
  return reverseReviewedSource(page3FieldActions, path, preRaisedTopHemSource(path, prePage3LocationPilotSource(path, source)));
}

export function preRaisedTopHemSource(path, source) {
  const beforeWaistbandStrings = reverseReviewedSource(waistbandStrings, path, prePage3PersonPerformanceSource(path, source));
  const beforeWaistbandHeight = reverseReviewedSource(waistbandHeight, path, beforeWaistbandStrings);
  const beforeBiteHem = reverseReviewedSource(biteHemGesture, path, beforeWaistbandHeight);
  const beforeBodyTightFit = reverseReviewedSource(bodyTightFit, path, beforeBiteHem);
  const beforeAdjustTop = reverseReviewedSource(adjustTopGesture, path, beforeBodyTightFit);
  const beforeWaistbandLift = reverseReviewedSource(waistbandLiftGesture, path, beforeAdjustTop);
  return reverseReviewedSource(raisedTopHem, path, reverseReviewedSource(underbustTeeGesture, path, beforeWaistbandLift));
}

export function prePage3PersonSource(path, source) {
  return reverseReviewedSource(page3Person, path, prePage3FieldActionsSource(path, source));
}

export function preClosedEyeGazeSource(path, source) {
  return reverseReviewedSource(closedEyeReview, path, source);
}
