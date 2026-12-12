import { MIDJOURNEY_DESCRIPTION_CONTRACT } from './midjourneyDescriptionContract.js';

const CJK_UNIFIED_IDEOGRAPHS = 'CJK_UNIFIED_IDEOGRAPHS';

const COMMON_CONTROL_LEAKAGE = [
  'Subject Count:',
  'Constraints:',
  'Fixed Composition Set:',
  'Fixed Set Position:',
  'Fixed Set Capture Mode:',
  'Fixed Set Performance State:',
  'Fixed Set Integrity:',
  'Scene Priority:',
  'fixed-set rule:',
  'preserve anchors:',
  'replacementGuardEn',
  'real-scale guard:',
  'fixed-scene shared structure',
  'fixed original adult female character profile based on the supplied character reference sheets',
  'use the supplied character reference sheets as identity and outfit anchors',
  'complete special outfit:',
  'no additional clothing or accessory overrides',
  'coordinated but clearly distinct outfits',
  'avoid identical garment colors',
  'avoid matching top colors',
  'keep each woman styling visually separate',
  'distinct outfit-visible editorial',
  'complete wardrobe visible on both women',
  'visible torso and wardrobe details',
  'no headshot-only crop',
  'keep the selected environment readable with clear spatial context',
  'keep the selected environment readable through close background cues',
  'moderate depth of field when needed',
  'background softly separated but still readable',
  'avoid collapsing into a plain backdrop',
  'do not widen the frame just to reveal the full room',
  'faint spatial shapes behind the face',
];

const GPT_SINGLE_LABELS = [
  'Image Type',
  'Composition',
  'Subject',
  'Wardrobe',
  'Pose and Composition',
  'Scene',
  'Lighting',
  'Camera Look',
];

const GPT_DUO_LABELS = [
  'Image Type',
  'Composition',
  'Subject',
  'Woman 1',
  'Woman 2',
  'Shared Expression',
  'Pose and Composition',
  'Scene',
  'Lighting',
  'Camera Look',
];

const DUO_Z_IMAGE_LABELS = [
  'Image Type',
  'Subject',
  'Woman 1',
  'Woman 2',
  'Shared Expression',
  'Pose and Composition',
  'Scene',
  'Lighting',
  'Camera Look',
];

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  Object.values(value).forEach(deepFreeze);
  return value;
}

export const PROMPT_OUTPUT_CONTRACT_VERSION = '1.69.0';

export const PHONE_CAPTURE_CONTRACT = deepFreeze({
  source: 'issued phone selfie IDs are manual props; companion viewpoint is a manual orbit choice',
  pose: 'reviewed free-hand standing, sitting and kneeling keep their body and surface source',
  conflict: 'fixed hands and companion orbit pause phone props; active phones pause gestures without deleting choices',
  projection: 'shared resolved source with existing crop and Z capture relocation; standing full-body reference unchanged',
  compatibility: 'legacy capture and hand/prop inputs remain readable; conflicting old selections and saved text preserved',
});

export const FRAMING_WARDROBE_RETENTION_CONTRACT = deepFreeze({
  version: '1.0.0',
  scope: 'six public framings, four main outputs and the chest-up derivative',
  wardrobe: 'retain all effective resolved garments and accessories regardless of crop',
  resolution: 'explicit none remains silent; random selections resolve once and are shared',
  exclusions: 'existing outfit priority, garment compatibility, pose, scene and camera projection remain independent',
  reference: 'full-body character retains its natural standing pose and 9:16 composition',
});

export const SHIRT_BLACK_BOTTOM_CONTRACT = deepFreeze({
  version: '1.0.0',
  presets: ['開扣短袖襯衫熱褲', '開扣長袖襯衫包臀裙'],
  primaryColorTarget: 'shirt fabric only',
  bottom: 'fixed black hot pants or black bodycon mini skirt',
  mainMj: 'retain selected shirt color and fixed black bottom names when effective',
  completeLookPalette: 'shirt only; preserve fixed black bottom',
  compatibility: 'stable IDs, reference images and legacy English aliases; all other presets unchanged',
});

export const OBSERVATION_CAPTURE_CONTRACT = deepFreeze({
  version: '1.0.0',
  scope: 'opt-in single character card capture; current wardrobe retained',
  source: 'one persisted eight-field capture selection shared by four main outputs and chest projection',
  ownership: 'pose, scene, practical light, camera position, foreground, optics and imaging; dormant PAGE1 locks preserved',
  compatibility: 'ordinary outputs and legacy standalone generator unchanged; full-body reference remains standing',
  conflicts: 'fixed choices never replaced; invalid saved combinations block generation',
});

export const SPECIFIED_ACTION_CONTRACT = deepFreeze({
  version: '2.0.0',
  source: 'eleven manual actions, resolved once with per-action expression and head ownership',
  projection: 'shared full and upper-body authored source; face crops omit geometry; supine retains ground identity',
  upperBodyStateBatch1: 'six previously omitted sitting actions retain seated identity; wide-knee squat retains squatting identity and existing torso incline in medium/chest crops only',
  upperBodyStateBatch3: 'six general kneeling actions retain reviewed kneeling identity and torso direction in medium/chest crops; head crops, complete poses and resolved support stay unchanged',
  ownership: 'fixed scene position, unified specified action including legacy card aliases, free composer',
  persistence: 'additive action ID and supine scene restore snapshot; dormant free selections retained',
  outputs: 'four main outputs and GPT chest derivative; full-body character reference remains standing',
});

export const BLACK_TIE_SHIRT_CONTRACT = deepFreeze({
  scope: 'existing independent collared tie shirt only; catalog identity and selection unchanged',
  source: 'short soft black necktie in both normal and reviewed underbust garment sources',
  color: 'selected wearable color and finish target shirt fabric only; no selection leaves fabric unspecified',
  fidelity: 'all applicable outputs retain the visible black tie and the same projected shirt-fabric color source',
  projection: 'existing crop, closed-outerwear and complete-look visibility remains authoritative',
  compatibility: 'historical English aliases, stable IDs, single and A/B selections, Saved Cards and storage schemas preserved',
});

export const MIRROR_SELFIE_PROP_CONTRACT = deepFreeze({
  scope: 'move mirror selfie from hand action to prop action; natural and companion selfies unchanged',
  identity: 'selfie-mirror-phone-visible retains its ID, complete English source and historical selfie tags',
  selection: 'manual-only prop uses existing hand-prop exclusivity and explicit-prop batch preservation',
  migration: 'legacy hand locks migrate to the same prop ID without replacing an existing effective prop',
  orbit: 'effective selfie action in either slot retains the existing none-orbit lock',
  capture: 'relocate the same surviving selfie source once in eligible main Z capture; retain all existing visibility and mode exclusions',
  preservation: 'saved text, storage schema, canonical source, selected pose, wardrobe, scene and camera geometry unchanged',
});

export const SUBJECT_LIGHT_ADDITIONS_CONTRACT = deepFreeze({
  version: '1.0.0',
  source: 'six appended Light Style catalog entries; one shared resolved selection',
  compatibility: 'reviewed source-marked independent keys and direct flash support daytime fill, night and full-body crops; existing styles unchanged',
  fidelity: 'GPT retains full effective source; Z-Image and MJ retain source cores under existing compaction policies',
  geometry: 'subject-front key and camera-axis flash are distinct; selected pose, orbit and head direction are never replaced',
  reference: 'full-body character reference retains its fixed clean even lighting',
  preservation: 'old IDs, labels, order, ambient light, renderer structure and storage schema remain unchanged',
});

export const UNDERBUST_TOP_FIT_CONTRACT = deepFreeze({
  scope: 'two appended manual single-choice fits for eligible independent tops',
  source: 'reviewed topUnderbust garment source plus shared underbust-tight or underbust-fitted source',
  resolution: 'same-person garment length and body cut override before rendering; preserved fabric, neckline, sleeves and ornaments',
  compatibility: 'waist-bound top styles suppressed with raw selection preserved; bras, swimwear and pasties keep their structure',
  projection: 'retain the effective authored fit independently of framing',
  preservation: 'old IDs, canonical garment English, random pool, complete-look precedence, storage schema and other layers unchanged',
});

export const OUTERWEAR_STYLING_CONTRACT = deepFreeze({
  scope: 'four appended manual single-choice outerwear styles',
  source: 'same resolved authored English after the coat identity, pattern and opening',
  fidelity: 'retain the whole visible source verbatim once across applicable main and derived outputs',
  resolution: 'same-person garment length, authored rollable sleeves, closure and sleeve-bound hand compatibility; translucent hem variant resolves once',
  projection: 'retain effective hem and rolled cuffs independently of framing',
  compatibility: 'existing IDs, random pool, pose source, Body Type, saved selections and storage schema preserved',
});

export const MINIMAL_COVERAGE_WARDROBE_CONTRACT = deepFreeze({
  scope: 'five reviewed independent pasties/lace-bottom/string-bikini pieces only',
  source: 'selected garment English description after shared wardrobe visibility projection',
  upperFit: 'X-shaped adhesive pasties retain two separate crossed-strip patches and smooth opaque fabric; no cups, shoulder straps or underband',
  bandagePasties: 'two finger-bandage-sized strips total, approximately 4 cm by 1 cm each, one horizontal strip per breast; thin flexible opaque fabric flush against skin, rounded ends, subtle pad/perforation details and naturally varied placement angles',
  bikiniFabric: 'string bikini retains the reviewed ultra-minimal fabric source and slender ties; no cup/support supplement',
  bikiniBottomFabric: 'ultra-minimal smooth swim fabric forms a tiny low-rise triangular front panel; retain high-cut openings, thong back and authored hip-tie fit',
  lowerFit: 'taut slender hip ties with visible shallow indentations',
  retention: 'preserve visible authored structure, fabric and fit clauses in GPT, Z-Image, AI and applicable derivatives',
  body: 'garment fit does not replace or supplement the selected Body Type source',
  compatibility: 'preserve catalog IDs and positions, retain historical source/label aliases, and keep storage schema unchanged',
});

/**
 * Public PAGE1 prompt-output contract.
 *
 * This object intentionally contains data only, so audits and future tooling can
 * inspect or serialize it without importing renderer implementation details.
 * Required labels describe the stable skeleton. Optional labels are conditional
 * on effective selections. A crop alone does not discard wardrobe. The v2
 * visibility pass projects reviewed surface details and layer coverage before
 * rendering. The independent character reference keeps the effective outfit.
 * GPT Composition begins with the resolved aspect-ratio/orientation cue when a
 * normal PAGE1 ratio is available; fixed-composition output keeps its own set
 * wording and does not repeat that cue.
 */
// Applies to catalog Body Type only; Character Card body visibility is unchanged.
export const STANDALONE_BODY_TYPE_CONTRACT = deepFreeze({
  version: '2.2.0',
  source: 'resolved selected catalog Body Type English description',
  fidelity: 'Z-Image and the full-body character reference keep the complete standalone source. Both main GPT and GPT chest-up omit standalone catalog Body Type.',
  gpt: 'omit standalone single and A/B body sources in main GPT and GPT chest-up; the full-body character reference keeps the single body source at its original Subject position (approved 2026-10-14); retain adult identity and existing pose',
  excludes: 'Character Card profile.body, permanent identity, legacy identityAndBody, dedicated subjects and authored wardrobe details',
  projection: 'independent of crop, camera direction and effective hem overlap',
  compression: 'Z-Image retains the authored measurements. The main MJ renderer maps each effective standalone selection to one of six reviewed sentences without measurements. Preserve role ownership and stored selections.',
  empty: 'none stays silent',
  compatibility: 'existing IDs and structured selections preserved; legacy body text remains importable; omitted GPT text cannot infer body selection',
});

export const PROMPT_OUTPUT_CONTRACTS = deepFreeze({
  grokPrompt: {
    field: 'grokPrompt',
    uiLabel: 'Gpt',
    target: 'GPT Image / ChatGPT Image',
    cameraSpatial: {
      version: '1.1.0',
      closeWormEye: 'mediumWaist/cowboyKnee: near-contact distance, pronounced foreshortening, lateral contour cropping; standing crop-specific foreground, otherwise pose-neutral',
      scope: 'ordinary single main GPT only; same exclusions as scene visibility',
      source: 'resolved camera angle and crop; approved full-body six-group and non-full angle-only geometry',
      preserves: 'ratio, framing, orbit, pose modifier, canonical pose, all non-Composition sections and other outputs',
    },
    ambientDescription: {
      version: '1.0.0',
      scope: 'ordinary single main GPT only; other modes and derivatives retain legacy source',
      source: 'ambientLightDescriptions.js; same resolved authored source as main Z',
      fidelity: 'complete authored core; reviewed conditional sky/surface visibility follows effective camera direction',
    },
    sceneVisibility: {
      version: '1.0.0',
      scope: 'ordinary single main GPT only; same exclusions as authored ambient source',
      source: 'full effective Scene sources; exact reviewed directional reductions only',
      preserves: 'section order, scene identity, unknown text, light core, subject light, canonical pose and all other roles',
      excludes: 'Z compaction, scene-first assembly, upper-scene additions and full-body camera rewrites',
    },
    source: { kind: 'field', key: 'grokPrompt' },
    applicability: {
      supportedModes: ['single', 'duo'],
      unsupportedBehavior: 'absent',
    },
    language: {
      primary: 'en',
      forbiddenUnicodeBlocks: [CJK_UNIFIED_IDEOGRAPHS],
    },
    shape: {
      paragraphSeparator: 'blank-line',
      minimumParagraphs: 2,
      modes: {
        single: {
          requiredPrefix: 'Image Type:\n',
          requiredLabels: ['Image Type', 'Subject'],
          optionalLabels: GPT_SINGLE_LABELS.filter((label) => !['Image Type', 'Subject'].includes(label)),
          forbiddenLabels: ['Woman 1', 'Woman 2', 'Shared Expression', 'Constraints'],
          orderedLabels: GPT_SINGLE_LABELS,
        },
        duo: {
          requiredPrefix: 'Image Type:\n',
          requiredLabels: ['Image Type', 'Subject'],
          // A role or pose with no effective selected content owns no paragraph.
          optionalLabels: GPT_DUO_LABELS.filter((label) => !['Image Type', 'Subject'].includes(label)),
          forbiddenLabels: ['Wardrobe', 'Constraints'],
          orderedLabels: GPT_DUO_LABELS,
        },
      },
    },
    tail: {
      requiredExactLine: '',
      forbiddenSubstrings: [],
    },
    controlLeakage: {
      forbiddenCaseInsensitive: COMMON_CONTROL_LEAKAGE,
    },
  },

  zImagePrompt: {
    field: 'zImagePrompt',
    uiLabel: 'Z-Image',
    target: 'Z-Image Turbo through Magnific AI',
    source: { kind: 'field', key: 'zImagePrompt' },
    applicability: {
      supportedModes: ['single', 'duo'],
      unsupportedBehavior: 'absent',
    },
    language: {
      primary: 'en',
      forbiddenUnicodeBlocks: [CJK_UNIFIED_IDEOGRAPHS],
      allowedSourceLiterals: ['selection.zImageVisibleTextContent'],
    },
    shape: {
      paragraphSeparator: 'blank-line',
      minimumParagraphs: 2,
      modes: {
        single: {
          requiredPrefix: '',
          // 1.63.0: the scene-first capture paragraph is introduced by "… portrait of one young adult woman."
          requiredPrefixes: [...Object.values(MIDJOURNEY_DESCRIPTION_CONTRACT.imageTypeOpenings), 'Photorealistic editorial portrait of one young adult woman.', 'Photorealistic staged candid observation photograph of an adult fictional woman'],
          requiredLabels: [],
          optionalLabels: [],
          forbiddenLabels: [
            'Image Type',
            'Subject',
            'Wardrobe',
            'Woman 1',
            'Woman 2',
            'Shared Expression',
            'Pose and Composition',
            'Lighting',
            'Camera Look',
            'Constraints',
          ],
          orderedLabels: [],
        },
        duo: {
          requiredPrefix: '',
          requiredPrefixes: Object.values(MIDJOURNEY_DESCRIPTION_CONTRACT.imageTypeOpenings),
          requiredLabels: [],
          optionalLabels: [],
          forbiddenLabels: [...DUO_Z_IMAGE_LABELS, 'Wardrobe', 'Constraints'],
          orderedLabels: [],
        },
      },
    },
    tail: {
      requiredExactLine: '',
      forbiddenSubstrings: ['multi-cut sequence n=2'],
    },
    controlLeakage: {
      forbiddenCaseInsensitive: [
        ...COMMON_CONTROL_LEAKAGE,
        'controlled by the outfit color selection',
        'can retain a classic signature color scheme',
        'signature outfit locked as',
        'permanent identity anchors:',
        'body posture base:',
        'model-decided',
        'Vary only',
        'The subject can interact with',
      ],
    },
  },

  midjourneyPrompt: {
    field: 'midjourneyPrompt',
    uiLabel: 'AI',
    target: 'Compact Midjourney or Niji prompt',
    source: { kind: 'field', key: 'midjourneyPrompt' },
    applicability: {
      supportedModes: ['single', 'duo'],
      unsupportedBehavior: 'absent',
    },
    language: {
      primary: 'en',
      forbiddenUnicodeBlocks: [CJK_UNIFIED_IDEOGRAPHS],
    },
    shape: {
      paragraphSeparator: 'blank-line',
      minimumParagraphs: 1,
      labelPlacement: 'inline',
      modes: {
        single: {
          requiredPrefix: '',
          requiredPrefixes: [...Object.values(MIDJOURNEY_DESCRIPTION_CONTRACT.imageTypeOpenings), 'Photorealistic staged candid observation photograph of an adult fictional woman'],
          requiredLabels: [],
          optionalLabels: [],
          forbiddenLabels: [
            'Image Type',
            'Subject',
            'Wardrobe',
            'Woman 1',
            'Woman 2',
            'Shared Expression',
            'Pose and Composition',
            'Pose',
            'Scene',
            'Lighting',
            'Camera Look',
            'Constraints',
          ],
          orderedLabels: [],
        },
        duo: {
          requiredPrefix: '',
          requiredPrefixes: Object.values(MIDJOURNEY_DESCRIPTION_CONTRACT.imageTypeOpenings),
          requiredLabels: [],
          optionalLabels: [],
          forbiddenLabels: [
            'Image Type',
            'Subject',
            'Wardrobe',
            'Woman 1',
            'Woman 2',
            'Shared Expression',
            'Pose and Composition',
            'Pose',
            'Scene',
            'Lighting',
            'Camera Look',
            'Constraints',
          ],
          orderedLabels: [],
        },
      },
    },
    tail: {
      requiredExactLine: '',
      requiredPatternSource: `${MIDJOURNEY_PARAMETER_TAIL_PATTERN_SOURCE}$`,
      forbiddenSubstrings: [
        'multi-cut sequence n=2',
        '--q',
        '--quality',
        '--draft',
        '--oref',
        '--ow',
        '--turbo',
      ],
    },
    controlLeakage: {
      forbiddenCaseInsensitive: [
        ...COMMON_CONTROL_LEAKAGE,
        'controlled by the outfit color selection',
        'can retain a classic signature color scheme',
      ],
    },
  },

  chestUpPortraitPrompt: {
    field: 'chestUpPortraitPrompt',
    uiLabel: '胸上特寫照',
    target: 'Single-subject 4:5 chest-up portrait',
    captureState: 'same resolved source; complete effective wardrobe and chest-projected body/pose; posture and manual seat retained; main GPT camera, ambient and scene policy with matching mode exclusions',
    source: { kind: 'extraPrompt', id: 'chest-up-portrait' },
    applicability: {
      supportedModes: ['single'],
      unsupportedBehavior: 'absent',
    },
    language: {
      primary: 'en',
      forbiddenUnicodeBlocks: [CJK_UNIFIED_IDEOGRAPHS],
    },
    shape: {
      paragraphSeparator: 'blank-line',
      minimumParagraphs: 3,
      modes: {
        single: {
          requiredPrefix: 'Image Type:\n',
          requiredLabels: ['Image Type', 'Composition', 'Subject'],
          optionalLabels: ['Wardrobe', 'Pose and Composition', 'Scene', 'Lighting', 'Camera Look'],
          forbiddenLabels: ['Woman 1', 'Woman 2', 'Shared Expression', 'Pose', 'Constraints'],
          orderedLabels: ['Image Type', 'Composition', 'Subject', 'Wardrobe', 'Pose and Composition', 'Scene', 'Lighting', 'Camera Look'],
        },
      },
    },
    tail: {
      requiredExactLine: '',
      forbiddenSubstrings: ['multi-cut sequence n=2'],
    },
    controlLeakage: {
      forbiddenCaseInsensitive: COMMON_CONTROL_LEAKAGE,
    },
  },

  fullBodyCharacterPrompt: {
    field: 'fullBodyCharacterPrompt',
    uiLabel: '全身角色照',
    target: 'Single-subject 9:16 full-body character reference',
    source: { kind: 'extraPrompt', id: 'full-body-character' },
    applicability: {
      supportedModes: ['single'],
      unsupportedBehavior: 'absent',
    },
    language: {
      primary: 'en',
      forbiddenUnicodeBlocks: [CJK_UNIFIED_IDEOGRAPHS],
    },
    shape: {
      paragraphSeparator: 'blank-line',
      minimumParagraphs: 4,
      modes: {
        single: {
          requiredPrefix: 'Image Type:\nCreate a photorealistic character reference portrait in a single 9:16 vertical image.',
          requiredLabels: ['Image Type', 'Subject', 'Lighting', 'Camera Look'],
          optionalLabels: ['Wardrobe'],
          forbiddenLabels: ['Woman 1', 'Woman 2', 'Shared Expression', 'Pose and Composition', 'Pose', 'Scene', 'Constraints'],
          orderedLabels: ['Image Type', 'Subject', 'Wardrobe', 'Lighting', 'Camera Look'],
        },
      },
    },
    tail: {
      requiredExactLine: '',
      forbiddenSubstrings: ['multi-cut sequence n=2'],
    },
    controlLeakage: {
      forbiddenCaseInsensitive: COMMON_CONTROL_LEAKAGE,
    },
  },
  nanoBananaPrompt: {
    field: 'nanoBananaPrompt',
    uiLabel: 'Nano Banana 2.1',
    target: 'Gemini Nano Banana 2.1 natural-language image prompt',
    source: { kind: 'field', key: 'nanoBananaPrompt' },
    applicability: { supportedModes: ['single', 'duo'], unsupportedBehavior: 'absent' },
    language: { primary: 'en', forbiddenUnicodeBlocks: [CJK_UNIFIED_IDEOGRAPHS] },
    shape: {
      paragraphSeparator: 'blank-line', minimumParagraphs: 2,
      modes: Object.fromEntries(['single', 'duo'].map(mode => [mode, {
        requiredPrefix: 'Create ', requiredLabels: [], optionalLabels: [],
        forbiddenLabels: [...GPT_SINGLE_LABELS, 'Woman 1', 'Woman 2', 'Constraints',
          'Facial geometry', 'Eye signature', 'Nose signature', 'Mouth signature', 'Permanent identity anchors'],
        orderedLabels: [],
      }])),
    },
    tail: { requiredExactLine: '', forbiddenSubstrings: ['--ar ', '--v ', '--s ', '--raw', '--stylize ', 'multi-cut sequence n=2'] },
    controlLeakage: { forbiddenCaseInsensitive: [...COMMON_CONTROL_LEAKAGE,
      'permanent identity anchors:', 'signature outfit locked as', 'selected character-card outfit layer:',
      'Full outfit:', 'Headwear, eyewear, and bag:', 'She wears She wears'] },
  },
});

/**
 * Compatibility metadata for old saved cards that still contain the retired
 * facial close-up entry. It is intentionally excluded from active validation
 * and generation output lists.
 */
export const LEGACY_PROMPT_OUTPUT_CONTRACTS = deepFreeze({
  facialCloseupPortraitPrompt: {
    field: 'facialCloseupPortraitPrompt',
    uiLabel: '五官特寫照',
    source: { kind: 'extraPrompt', id: 'facial-closeup-portrait' },
    compatibilityOnly: true,
  },
});

const UNICODE_BLOCK_PATTERNS = {
  [CJK_UNIFIED_IDEOGRAPHS]: /[\u3400-\u9fff]/u,
};

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function labelIndex(text, label, { inline = false } = {}) {
  const boundary = inline ? '(?:^|\\s)' : '(?:^|\\n)';
  const pattern = new RegExp(`${boundary}${escapeRegExp(label)}:(?:\\n|[ \\t])`);
  const match = pattern.exec(text);
  return match ? match.index : -1;
}

function issue(code, message, detail = {}) {
  return { code, message, ...detail };
}

/**
 * Validate one rendered text against a public output contract.
 *
 * The result is an array instead of throwing, allowing audits to aggregate
 * failures across seeds and modes.
 */
export function validatePromptOutputContract(
  field,
  text,
  { mode = 'single', allowedLanguageLiterals = [] } = {},
) {
  const contract = PROMPT_OUTPUT_CONTRACTS[field];
  if (!contract) {
    return [issue('unknown-contract', `No prompt-output contract exists for ${field}.`, { field, mode })];
  }

  const original = typeof text === 'string' ? text : '';
  const mj = field === 'midjourneyPrompt' ? parseMidjourneyParameterTail(original) : null;
  const value = mj?.content ?? original;
  const supported = contract.applicability.supportedModes.includes(mode);
  if (!supported) {
    return value.trim()
      ? [issue('unsupported-output-present', `${field} must be absent in ${mode} mode.`, { field, mode })]
      : [];
  }

  if (!value.trim()) {
    return [issue('output-empty', `${field} must be non-empty in ${mode} mode.`, { field, mode })];
  }

  const issues = [];
  const modeShape = contract.shape.modes[mode];
  if (!modeShape) {
    issues.push(issue('missing-mode-shape', `${field} has no shape contract for ${mode} mode.`, { field, mode }));
    return issues;
  }

  if (modeShape.requiredPrefix && !value.startsWith(modeShape.requiredPrefix)) {
    issues.push(issue('prefix-mismatch', `${field} must start with its ${mode} prefix.`, {
      field,
      mode,
      expected: modeShape.requiredPrefix,
    }));
  }

  if (
    Array.isArray(modeShape.requiredPrefixes)
    && !modeShape.requiredPrefixes.some((prefix) => value.startsWith(prefix))
  ) {
    issues.push(issue('prefix-mismatch', `${field} must start with an approved ${mode} prefix.`, {
      field,
      mode,
      expected: modeShape.requiredPrefixes,
    }));
  }

  if (contract.shape.paragraphSeparator === 'blank-line') {
    const paragraphCount = value.split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean).length;
    if (paragraphCount < contract.shape.minimumParagraphs) {
      issues.push(issue('paragraph-count', `${field} must contain at least ${contract.shape.minimumParagraphs} paragraphs.`, {
        field,
        mode,
        actual: paragraphCount,
      }));
    }
  }

  const inlineLabels = contract.shape.labelPlacement === 'inline';
  for (const label of modeShape.requiredLabels) {
    if (labelIndex(value, label, { inline: inlineLabels }) < 0) {
      issues.push(issue('missing-label', `${field} is missing required label ${label}.`, { field, mode, label }));
    }
  }

  for (const label of modeShape.forbiddenLabels) {
    if (labelIndex(value, label, { inline: inlineLabels }) >= 0) {
      issues.push(issue('forbidden-label', `${field} contains forbidden label ${label}.`, { field, mode, label }));
    }
  }

  const presentOrderedLabels = modeShape.orderedLabels
    .map((label) => ({ label, index: labelIndex(value, label, { inline: inlineLabels }) }))
    .filter(({ index }) => index >= 0);
  for (let index = 1; index < presentOrderedLabels.length; index += 1) {
    if (presentOrderedLabels[index - 1].index > presentOrderedLabels[index].index) {
      issues.push(issue('label-order', `${field} label ${presentOrderedLabels[index].label} is out of order.`, {
        field,
        mode,
        label: presentOrderedLabels[index].label,
      }));
      break;
    }
  }

  if (contract.tail.requiredExactLine) {
    const finalLine = value.trimEnd().split('\n').at(-1);
    if (finalLine !== contract.tail.requiredExactLine) {
      issues.push(issue('missing-tail', `${field} must end with ${contract.tail.requiredExactLine}.`, {
        field,
        mode,
        expected: contract.tail.requiredExactLine,
      }));
    }
  }

  if (
    contract.tail.requiredPatternSource
    && !(mj ? mj.matched : new RegExp(contract.tail.requiredPatternSource).test(value))
  ) {
    issues.push(issue('tail-pattern', `${field} must end with its required parameter tail.`, {
      field,
      mode,
      expected: contract.tail.requiredPatternSource,
    }));
  }

  for (const forbiddenTail of contract.tail.forbiddenSubstrings) {
    if (value.toLowerCase().includes(forbiddenTail.toLowerCase())) {
      issues.push(issue('forbidden-tail', `${field} contains forbidden tail ${forbiddenTail}.`, {
        field,
        mode,
        value: forbiddenTail,
      }));
    }
  }

  const sourceLiteralLanguageValue = contract.language.allowedSourceLiterals
    ? allowedLanguageLiterals.reduce((current, literal) => {
        const normalizedLiteral = String(literal || '');
        if (!normalizedLiteral) return current;
        const index = current.indexOf(normalizedLiteral);
        return index < 0
          ? current
          : `${current.slice(0, index)}${current.slice(index + normalizedLiteral.length)}`;
      }, value)
    : value;

  for (const block of contract.language.forbiddenUnicodeBlocks) {
    const pattern = UNICODE_BLOCK_PATTERNS[block];
    if (pattern?.test(sourceLiteralLanguageValue)) {
      issues.push(issue('language-range', `${field} contains characters from forbidden block ${block}.`, {
        field,
        mode,
        block,
      }));
    }
  }

  const lowerValue = value.toLowerCase();
  for (const forbiddenText of contract.controlLeakage.forbiddenCaseInsensitive) {
    if (lowerValue.includes(forbiddenText.toLowerCase())) {
      issues.push(issue('control-leakage', `${field} leaks internal control text: ${forbiddenText}`, {
        field,
        mode,
        value: forbiddenText,
      }));
    }
  }

  return issues;
}
import { parseMidjourneyParameterTail } from './midjourneyParameterTail.js';
import { MIDJOURNEY_PARAMETER_TAIL_PATTERN_SOURCE } from './midjourneyParameterContract.js';
