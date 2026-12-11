import {
  MIDJOURNEY_PARAMETER_CONTRACT,
  MIDJOURNEY_PARAMETER_TAIL_PATTERN_SOURCE,
  isMidjourneyAspectRatio,
  normalizeMidjourneyParameterSettings,
} from './midjourneyParameterContract.js';
import { resolveMidjourneyOptions } from './midjourneyAdvanced.js';
import { resolveCompositionVisibilityBucket } from './compositionVisibilityContract.js';

const CAPTURED_TAIL_PATTERN = new RegExp('(?:^|\\s)(' + MIDJOURNEY_PARAMETER_TAIL_PATTERN_SOURCE + ')\\s*$');
const IMAGE_PREFIX = /^(?:https?:\/\/\S+[ \t]+)+/i;
const versions = MIDJOURNEY_PARAMETER_CONTRACT.controls.version.options;

function modelFlag(version) {
  return (version.parameter || '--v') + ' ' + version.value;
}

// Approved 2026-10-14: when F follows PAGE1 and PAGE1 has no ratio, main MJ
// takes a portrait ratio from the framing bucket instead of falling back to
// Midjourney's 1:1 default. Fixed composition sets keep their own ratio rule.
export const MIDJOURNEY_FRAMING_ASPECT_RATIO = Object.freeze({
  faceDetail: '4:5',
  headShoulders: '4:5',
  chestUp: '4:5',
  mediumWaist: '3:4',
  cowboyKnee: '2:3',
  fullBody: '2:3',
  unconstrained: '2:3',
});

export function midjourneyFramingAspectRatio(bucket) {
  return MIDJOURNEY_FRAMING_ASPECT_RATIO[bucket] || '';
}

// Resolve the same framing ratio from a stored selection (Saved Card restore and
// live F-setting updates), given the framingId and fixedCompositionSetId control
// options. Mirrors generation: a fixed set only overrides framing when it does
// not allow framing variation (the Japanese carriage sets do).
export function framingAspectRatioForSelection(selection = {}, framingOptions = [], fixedSetOptions = []) {
  const framing = framingOptions.find(option => option.id === selection.framingId);
  const fixedSetId = selection.fixedCompositionSetId;
  const fixedSet = fixedSetId && !['none', 'random'].includes(fixedSetId)
    ? fixedSetOptions.find(option => option.id === fixedSetId) || { id: fixedSetId }
    : null;
  const fixedCompositionActive = Boolean(fixedSet) && !fixedSet.allowsFramingVariation;
  return midjourneyFramingAspectRatio(resolveCompositionVisibilityBucket(framing, { fixedCompositionActive }));
}

function buildParameters(selection, options) {
  const settings = normalizeMidjourneyParameterSettings(selection);
  const { model, flags, imagePrefix, permutation } = resolveMidjourneyOptions(settings, options);
  const version = versions.find(option => option.id === model);
  const aspectRatio = permutation || [settings.mjAspectRatio, selection.aspectRatio, selection.framingAspectRatio]
    .find(value => isMidjourneyAspectRatio(value, settings.mjResolution));
  const parts = [modelFlag(version)];
  if (aspectRatio) parts.push('--ar', aspectRatio);
  if (settings.mjRawMode === 'raw') parts.push('--raw');
  parts.push('--s', settings.mjStylize, '--c', settings.mjChaos, '--w', settings.mjWeirdness,
    '--' + settings.mjResolution, ...flags);
  return { imagePrefix, tail: parts.join(' ') };
}

export function buildMidjourneyParameterTail(selection = {}) {
  return buildParameters(selection).tail;
}

export function parseMidjourneyParameterTail(value) {
  const text = String(value || '');
  const match = CAPTURED_TAIL_PATTERN.exec(text);
  const unmatched = { matched: false, content: text, aspectRatio: '', settings: null, tail: '' };
  if (!match) return unmatched;
  const fields = match.groups;
  const version = versions.find(option => modelFlag(option) === fields.model);
  const aspectRatio = fields.ratio || '';
  const batch = aspectRatio.startsWith('{');
  const beforeTail = text.slice(0, match.index).trimEnd();
  const imagePrefix = beforeTail.match(IMAGE_PREFIX)?.[0].trimEnd() || '';
  const settings = normalizeMidjourneyParameterSettings({
    ...fields,
    mjVersionId: version.id,
    mjAspectRatio: batch ? 'page1' : aspectRatio || 'page1',
    mjRatios: batch ? aspectRatio.slice(1, -1).split(/, */).join(' ') : '',
    mjRawMode: fields.raw ? 'raw' : 'standard',
    mjStylize: fields.stylize,
    mjChaos: fields.chaos,
    mjWeirdness: fields.weird,
    mjResolution: fields.resolution,
    mjTile: fields.tile === 'tile' ? 'both' : fields.tile?.slice(-1),
    mjDraft: Boolean(fields.draft),
    mjTarget: fields.draft && version.id.startsWith('v8-') ? 'web' : '',
    mjThinking: Boolean(fields.thinking),
    mjImageUrls: imagePrefix,
    mjProfile: fields.profile ? fields.mjProfile || 'default' : '',
  });
  // Reject foreign or incompatible suffixes instead of stripping user-authored text.
  const canonical = buildParameters(settings, { standaloneTail: !beforeTail });
  if (canonical.tail !== match[1] || canonical.imagePrefix !== imagePrefix) return unmatched;
  return {
    matched: true,
    content: imagePrefix ? beforeTail.slice(imagePrefix.length).trimStart() : beforeTail,
    aspectRatio,
    settings,
    tail: match[1],
    ...(imagePrefix ? { imagePrefix } : {}),
  };
}

export function stripMidjourneyParameterTail(value) {
  return parseMidjourneyParameterTail(value).content;
}

export function appendMidjourneyParameterTail(content, selection = {}) {
  const descriptiveText = stripMidjourneyParameterTail(content).trimEnd();
  const { imagePrefix, tail } = buildParameters(selection);
  return [imagePrefix, descriptiveText, tail].filter(Boolean).join(' ');
}
