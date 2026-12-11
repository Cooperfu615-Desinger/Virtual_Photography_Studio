import { normalizeMidjourneyParameterSettings } from '../../lib/engine/midjourneyParameterContract.js';
import { createEmptyLocks } from '../../lib/engine.js';
import { coverGestureWardrobeActive, withoutCoverGestureGarments } from '../../lib/engine/coverGestureWardrobe.js';
import { SCENE_CAMERA_CONTROL_ORDER } from '../../lib/page1ControlOrders.js';
import { buildPage1MainFramingControl } from '../../lib/engine/fixedFramingMainPrompt.js';
import { buildPage1OpticalEffectControl } from '../../lib/engine/opticalEffectMainPrompt.js';
import { isSupinePoseSelection } from '../../lib/engine/poseScenePolicy.js';
import {
  CHARACTER_CONTROL_ORDER,
  DUO_ACCESSORY_KEYS,
  DUO_GARMENT_KEYS,
  DUO_LAYER_KEYS,
  DUO_ROLE_WARDROBE_KEYS,
  OUTFIT_PRESET_COLOR_KEYS,
  SINGLE_POSE_CONTROL_KEYS,
  SHARED_ACCESSORY_KEYS,
  SHARED_GARMENT_KEYS,
  SHARED_LAYER_KEYS,
  STYLE_WARDROBE_CONTROL_ORDER,
} from './page1Schema.js';
import { RETIRED_POSE_COMPOSER_KEYS } from './retiredPoseLocks.js';

export function sortControls(controls, order) {
  const orderMap = new Map(order.map((key, index) => [key, index]));
  return [...controls].sort((a, b) => (orderMap.get(a.key) ?? 999) - (orderMap.get(b.key) ?? 999));
}

export function isNoneSelected(controlKey, value, controls) {
  if (!value) return false;
  const control = controls.find((item) => item.key === controlKey);
  if (!control) return true;
  const selected = control.options?.find((option) => option.id === value);
  return !selected || selected.zh === '全無';
}

export function buildAllNoneLocks(controls, currentLocks) {
  const nextLocks = createEmptyLocks();
  nextLocks.subjectCount = currentLocks.subjectCount || nextLocks.subjectCount;

  controls.forEach((control) => {
    if (control.section === 'midjourney' || control.randomization === 'excluded') {
      nextLocks[control.key] = currentLocks[control.key] ?? nextLocks[control.key];
      return;
    }
    if (control.key === 'subjectCount') return;
    const noneOption = control.options?.find((option) => option.zh === '全無' || option.en === 'none');
    nextLocks[control.key] = noneOption
      ? noneOption.id
      : (control.defaultValue !== undefined
        ? control.defaultValue
        : (Array.isArray(nextLocks[control.key]) ? [] : ''));
  });
  return Object.assign(nextLocks, normalizeMidjourneyParameterSettings(currentLocks));
}

function getSelectedOption(controls, key, selectedId) {
  return controls
    .find((control) => control.key === key)
    ?.options?.find((option) => option.id === selectedId) || null;
}

function isActiveOption(option) {
  return Boolean(option && option.zh !== '全無' && option.en !== 'none');
}

function hasLockedTargets(option) {
  return Array.isArray(option?.meta?.colorTargets?.locked) && option.meta.colorTargets.locked.length > 0;
}

export function createPresetColorVisibility(controls, locks) {
  const selectedSingle = getSelectedOption(controls, 'outfitPresetId', locks.outfitPresetId);
  const selectedA = getSelectedOption(controls, 'outfitPresetAId', locks.outfitPresetAId);
  const selectedB = getSelectedOption(controls, 'outfitPresetBId', locks.outfitPresetBId);

  return (controlKey) => {
    const singleMode = selectedSingle?.meta?.colorMode || '';
    const modeA = selectedA?.meta?.colorMode || '';
    const modeB = selectedB?.meta?.colorMode || '';
    if (controlKey === 'outfitPresetPrimaryColorId') return isActiveOption(selectedSingle) && singleMode !== 'fixed';
    if (controlKey === 'outfitPresetContrastColorId') return ['primary_contrast', 'primary_contrast_locked'].includes(singleMode);
    if (controlKey === 'outfitPresetLockedPaletteId') return singleMode === 'primary_contrast_locked' && hasLockedTargets(selectedSingle);
    if (controlKey === 'outfitPresetAPrimaryColorId') return isActiveOption(selectedA) && modeA !== 'fixed';
    if (controlKey === 'outfitPresetAContrastColorId') return ['primary_contrast', 'primary_contrast_locked'].includes(modeA);
    if (controlKey === 'outfitPresetALockedPaletteId') return modeA === 'primary_contrast_locked' && hasLockedTargets(selectedA);
    if (controlKey === 'outfitPresetBPrimaryColorId') return isActiveOption(selectedB) && modeB !== 'fixed';
    if (controlKey === 'outfitPresetBContrastColorId') return ['primary_contrast', 'primary_contrast_locked'].includes(modeB);
    if (controlKey === 'outfitPresetBLockedPaletteId') return modeB === 'primary_contrast_locked' && hasLockedTargets(selectedB);
    return true;
  };
}

function buildCoreControls(lockControls, sceneDependentOptions, locks) {
  const supineSurfaceOnly = isSupinePoseSelection(locks);
  const noneDisplayOption = { id: 'none', zh: '全無', en: '', meta: { tags: ['none'] } };
  const sceneAware = lockControls.map((control) => {
    if (control.key === 'locationId') {
      return {
        ...control,
        options: supineSurfaceOnly ? [noneDisplayOption] : sceneDependentOptions.locationOptions,
      };
    }
    if (control.key === 'sceneAttributeId') {
      return {
        ...control,
        options: supineSurfaceOnly ? [noneDisplayOption] : control.options,
      };
    }
    if (control.key === 'lightingId') return { ...control, options: sceneDependentOptions.lightingOptions };
    if (control.key === 'lightDirectionId') return { ...control, options: sceneDependentOptions.lightDirectionOptions };
    if (control.key === 'framingId') return buildPage1MainFramingControl(control, locks.framingId);
    if (control.key === 'opticalEffectId') return buildPage1OpticalEffectControl(control, locks.opticalEffectId);
    return control;
  });
  return sortControls(
    sceneAware.filter((control) => SCENE_CAMERA_CONTROL_ORDER.includes(control.key)),
    SCENE_CAMERA_CONTROL_ORDER,
  );
}

function buildCharacterControls(lockControls, locks) {
  const sceneAware = lockControls.map((control) => {
    if (!Array.isArray(control.options)) return control;
    return {
      ...control,
      options: control.options.filter((option) => (
        option.meta?.uiHidden !== true || option.id === locks[control.key]
      )),
    };
  });
  const specialSubject = getSelectedOption(sceneAware, 'specialSubjectId', locks.specialSubjectId);
  const characterProfile = getSelectedOption(sceneAware, 'characterProfileId', locks.characterProfileId);
  const isSpecialSubject = Boolean(specialSubject?.specialSubject);
  const isCharacterProfile = Boolean(characterProfile?.specialSubject);
  const isDedicatedSubject = isSpecialSubject || isCharacterProfile;
  const isAndroidSubject = specialSubject?.specialSubject === 'android';

  return sortControls(sceneAware.filter((control) => {
    if (isDedicatedSubject) {
      return [
        'specialSubjectId', 'characterProfileId', 'expressionId', ...SINGLE_POSE_CONTROL_KEYS,
        ...(isAndroidSubject ? ['hairstyleId', 'hairStylingStateId', 'hairColorId'] : []),
      ].includes(control.key);
    }
    if (!(control.section === 'character' || control.key === 'subjectCount')) return false;
    if (['specialSubjectId', 'characterProfileId'].includes(control.key)) return true;
    if (['duoPoseId', 'duoPoseBaseId', 'duoExpressionId'].includes(control.key) && locks.subjectCount !== '2') return false;
    // P5a: retired free-composer layers and the hidden legacy pose/special-action keys have no control.
    if ([...RETIRED_POSE_COMPOSER_KEYS, 'poseId', 'specialActionId'].includes(control.key)) return false;
    if (SINGLE_POSE_CONTROL_KEYS.includes(control.key) && locks.subjectCount !== '1') return false;
    if (['bodyTypeId', 'facialFeaturesId', 'skinDetailsId', 'hairstyleId', 'hairStylingStateId', 'hairColorId', 'expressionId'].includes(control.key) && locks.subjectCount === '2') return false;
    if ([
      'bodyTypeAId', 'bodyTypeBId', 'facialFeaturesAId', 'facialFeaturesBId',
      'skinDetailsAId', 'skinDetailsBId', 'hairstyleAId', 'hairstyleBId',
      'hairStylingStateAId', 'hairStylingStateBId', 'hairColorAId', 'hairColorBId', 'duoPoseId', 'duoPoseBaseId', 'duoExpressionId',
    ].includes(control.key) && locks.subjectCount !== '2') return false;
    return true;
  }), CHARACTER_CONTROL_ORDER);
}

function buildWardrobeControls(lockControls, locks) {
  const selectedSpecialSubject = getSelectedOption(lockControls, 'specialSubjectId', locks.specialSubjectId);
  if (selectedSpecialSubject?.specialSubject) return [];

  const showPresetColorControl = createPresetColorVisibility(lockControls, locks);
  const activeDuoSpecialOutfitRoles = locks.subjectCount === '2'
    ? ['A', 'B'].filter((role) => {
      const key = `specialOutfit${role}Id`;
      return Boolean(locks[key]) && !isNoneSelected(key, locks[key], lockControls);
    })
    : [];
  const specialOutfitActive = locks.subjectCount === '2'
    ? activeDuoSpecialOutfitRoles.length > 0
    : Boolean(locks.specialOutfitId) && !isNoneSelected('specialOutfitId', locks.specialOutfitId, lockControls);
  const hasCompleteLookSingle = ['specialOutfitId', 'outfitPresetId', 'dressId']
    .some((key) => Boolean(locks[key]) && !isNoneSelected(key, locks[key], lockControls)
      && (key !== 'outfitPresetId' || getSelectedOption(lockControls, key, locks[key])?.meta?.colorMode !== 'fixed'));
  const hasCompleteLookA = ['specialOutfitAId', 'outfitPresetAId', 'dressAId']
    .some((key) => Boolean(locks[key]) && !isNoneSelected(key, locks[key], lockControls)
      && (key !== 'outfitPresetAId' || getSelectedOption(lockControls, key, locks[key])?.meta?.colorMode !== 'fixed'));
  const hasCompleteLookB = ['specialOutfitBId', 'outfitPresetBId', 'dressBId']
    .some((key) => Boolean(locks[key]) && !isNoneSelected(key, locks[key], lockControls)
      && (key !== 'outfitPresetBId' || getSelectedOption(lockControls, key, locks[key])?.meta?.colorMode !== 'fixed'));

  return sortControls(lockControls.filter((control) => {
    if (control.section !== 'wardrobe' || control.compatibilityOnly) return false;
    if (['specialOutfitId', 'completeLookPaletteId'].includes(control.key) && locks.subjectCount === '2') return false;
    if (['specialOutfitAId', 'specialOutfitBId', 'completeLookPaletteAId', 'completeLookPaletteBId'].includes(control.key) && locks.subjectCount !== '2') return false;
    if (locks.subjectCount === '2') {
      const specialOutfitRole = activeDuoSpecialOutfitRoles.find((role) => (
        DUO_ROLE_WARDROBE_KEYS[role].includes(control.key)
      ));
      if (specialOutfitRole) return false;
    } else if (specialOutfitActive && ![
      'specialOutfitId', 'completeLookPaletteId',
    ].includes(control.key)) return false;
    if (control.key === 'completeLookPaletteId' && !hasCompleteLookSingle) return false;
    if (control.key === 'completeLookPaletteAId' && !hasCompleteLookA) return false;
    if (control.key === 'completeLookPaletteBId' && !hasCompleteLookB) return false;
    if (['outfitPresetId', 'completeLookPaletteId', ...OUTFIT_PRESET_COLOR_KEYS.slice(0, 3)].includes(control.key) && locks.subjectCount === '2') return false;
    if ([
      'outfitPresetAId', 'completeLookPaletteAId', ...OUTFIT_PRESET_COLOR_KEYS.slice(3, 6),
      'outfitPresetBId', 'completeLookPaletteBId', ...OUTFIT_PRESET_COLOR_KEYS.slice(6, 9),
    ].includes(control.key) && locks.subjectCount !== '2') return false;
    if (SHARED_GARMENT_KEYS.includes(control.key) && locks.subjectCount === '2') return false;
    if (DUO_GARMENT_KEYS.includes(control.key) && locks.subjectCount !== '2') return false;
    if (SHARED_LAYER_KEYS.includes(control.key) && locks.subjectCount === '2') return false;
    if (DUO_LAYER_KEYS.includes(control.key) && locks.subjectCount !== '2') return false;
    if (SHARED_ACCESSORY_KEYS.includes(control.key) && locks.subjectCount === '2') return false;
    if (DUO_ACCESSORY_KEYS.includes(control.key) && locks.subjectCount !== '2') return false;
    if (OUTFIT_PRESET_COLOR_KEYS.includes(control.key) && !showPresetColorControl(control.key)) return false;
    return true;
  }), STYLE_WARDROBE_CONTROL_ORDER);
}

export function buildPage1ControlGroups({ lockControls, locks, sceneDependentOptions }) {
  const coreLockControls = buildCoreControls(lockControls, sceneDependentOptions, locks);
  const characterLockControls = buildCharacterControls(lockControls, locks);
  const wardrobeLocks = coverGestureWardrobeActive(locks, lockControls) ? withoutCoverGestureGarments(locks, lockControls) : locks;
  const wardrobeLockControls = buildWardrobeControls(lockControls, wardrobeLocks);
  const isOutfitPresetActive = locks.subjectCount === '2'
    ? ['outfitPresetAId', 'outfitPresetBId'].some((key) => (
      Boolean(wardrobeLocks[key]) && !isNoneSelected(key, wardrobeLocks[key], wardrobeLockControls)
    ))
    : ['outfitPresetId', 'dressId'].some((key) => (
      Boolean(wardrobeLocks[key]) && !isNoneSelected(key, wardrobeLocks[key], wardrobeLockControls)
    ));

  return { coreLockControls, characterLockControls, wardrobeLockControls, wardrobeLocks, isOutfitPresetActive };
}
