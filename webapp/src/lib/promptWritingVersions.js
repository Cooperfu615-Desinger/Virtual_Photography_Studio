import { parseMidjourneyParameterTail } from './engine/midjourneyParameterTail.js';
import { polishPublicPromptText } from './engine/publicPromptPolish.js';
import { buildPage1DllPromptSources } from './page1PromptOutputs.js';
import { appendOutputInstruction } from './promptAppendices.js';

export const WRITING_VERSIONS = {
  'grok-imagine': [['2.0', '現行敘述'], ['1.1', '經典逐欄'], ['1.0', '早期攝影指令']],
  grok: [['2.0', '場景先行'], ['1.0', '人物先行']],
  ai: [['2.0', '自然分段'], ['1.1', '單句'], ['1.0', '精簡標籤'], ['0.5', '分區']],
};

// Live MJ controls spread the prompt but preserve its structured source.
// Reference previews share that source and need their own projected text.
const resolved = new WeakMap();
const references = new WeakMap();
export function registerWritingVersions(prompt, versions, reference = false) {
  if (versions) (reference ? references : resolved).set(reference ? prompt : prompt.structured, versions);
}

export function normalizeWritingVersions(input) {
  if (!input?.schemaVersion && input?.ai === '1.0') input = { ...input, ai: '0.5' };
  return Object.fromEntries(Object.entries(WRITING_VERSIONS).map(([id, options]) => [
    id, options.some(([v]) => v === input?.[id]) ? input[id] : options[0][0],
  ]));
}

const phrase = text => String(text || '').trim().replace(/[.,;:!?]+$/, '');
const sentence = text => text ? polishPublicPromptText(phrase(text) + '.') : '';
// Keep names and acronyms intact when joining source sentences into clauses.
const inline = text => text.replace(/^(A|An|The|One|Two|Soft|Natural|Long|She|Her|Waist-up|Indoor|Full-body|Photorealistic|Young|Antique)\b/,
  word => word.toLowerCase());

export function renderSubjectFirstZ(sections) {
  const subject = sections.find(s => s.id === 'subject')?.text;
  const image = sections.find(s => s.id === 'imageType')?.text;
  const portrait = /^(.+) of one young adult woman\.$/i.exec(image || '');
  const merge = portrait && /adult (?:Japanese(?: or Korean)? )?woman\b/i.test(subject || '');
  const lead = merge ? subject.replace(/adult (?:Japanese(?: or Korean)? )?woman\b/i, match =>
    match + ' in a ' + portrait[1][0].toLowerCase() + portrait[1].slice(1)) : subject;
  const ordered = ['wardrobe', 'composition', 'pose', 'scene', 'lighting', 'style', 'optics', 'rendering'];
  return polishPublicPromptText([lead, !merge && image, ...ordered.map(id => sections.find(s => s.id === id)?.text)]
    .filter(Boolean).join('\n\n'));
}

function clauses(text) {
  return phrase(text).split(/(?<=[.!?])\s+/).filter(Boolean).map(phrase);
}

export function renderWritingMj(parts, details) {
  const { imageType, composition, subject, pose, wardrobe } = parts;
  const heading = (label, text) => text && label + '\n' + text;
  const hair = details.hair && subject.toLowerCase().includes(details.hair.toLowerCase()) ? details.hair : '';
  const start = hair ? subject.toLowerCase().indexOf(hair.toLowerCase()) : -1;
  const face = hair ? (subject.slice(0, start).replace(/, $/, '') + subject.slice(start + hair.length)).replace(/\.\s*\./g, '.').trim() : subject;
  const sectioned = aspectRatio => [
    heading('Subject', [imageType, face].filter(Boolean).join(' ')), heading('Hair', sentence(hair)),
    heading('Performance', details.performance),
    heading('Pose & Gesture', pose), heading('Clothing', wardrobe),
    heading('Aspect Ratio', aspectRatio), heading('Framing & Composition', composition), heading('Lens & Optical', details.optics),
    heading('Location', details.location), heading('Lighting & Mood', details.lighting), heading('Film Style', details.styleFilm),
  ].filter(Boolean).join('\n\n');

  const [person, ...identity] = clauses(subject);
  const lead = [inline(person || ''), ...identity.map(detail => 'with ' + inline(detail))].filter(Boolean).join(', ');
  const action = clauses(pose).map(fragment => fragment.replace(/^She (stands|sits|kneels|lies|has)\b/, (_, verb) =>
    ({ stands:'standing', sits:'sitting', kneels:'kneeling', lies:'lying', has:'with' })[verb]));
  const framing = clauses(composition).map(fragment => inline(fragment
    .replace(/^Place her in /, 'placed in ')
    .replace(/^The bottom edge crops her at /, 'cropped at ')
    .replace(/^Her visible figure occupies /, 'her visible figure occupying ')));
  const single = [
    lead, ...clauses(details.performance).map(inline), ...clauses(wardrobe).map(s => s.replace(/^She wears /, 'wearing ')), ...action,
    ...clauses(details.compactLocation).map(s => 'in the setting of ' + inline(s)), ...clauses(details.reflection).map(inline),
    ...framing, ...clauses(details.compactLighting).map(s => 'lit by ' + inline(s)),
    ...clauses(details.optics).map(s => 'photographed with ' + inline(s)),
    ...clauses(details.styleFilm).map(s => 'rendered with ' + inline(s)),
  ].filter(Boolean);
  const image = inline(phrase(imageType));
  const opening = image ? 'Create ' + (/^(?:a|an|the)\b/i.test(image) ? '' : 'a ') + image + (lead ? ' depicting ' : ', ') : '';
  const tag = (label, values) => {
    const content = values.flatMap(value => clauses(value)).map(inline).join(', ');
    return content && label + ': ' + content + '.';
  };
  const tagged = ratio => [
    subject, details.performance, pose, details.taggedWardrobe,
    tag('setting', [details.compactLocation, details.reflection]),
    tag('camera', [ratio, ...framing, details.optics]),
    tag('lighting', [details.compactLighting]),
    tag('atmosphere', [details.compactFilm, details.compactStyle, imageType]),
  ].filter(Boolean).join(' ');
  return { '0.5': sectioned, '1.0': tagged, '1.1': sentence(opening + single.join(', ')) };
}

export function renderWritingGrok({ identity, clothes, pose, expression, scene, camera, lighting, imaging, imageType, direction, fields, plural }) {
  const field = ([label, value]) => value ? label + ': ' + sentence(value) : '';
  const command = (prefix, text) => text ? sentence(prefix + text) : '';
  const type = phrase(imageType).replace(/^Create (?:a |an )?/i, '');
  const imperative = [
    command('Create ' + (/^[aeiou]/i.test(type) ? 'an ' : 'a '), type || 'portrait'),
    sentence(identity), sentence(pose), sentence(expression), sentence(clothes),
    command(plural ? 'Place them in ' : 'Place the subject in ', scene),
    command('Use ', camera.view), command('Compose the frame in ', camera.aspect), sentence(camera.placement),
    command('Light the scene with ', lighting), command('Shoot with ', imaging.optics.replace(/^shot on /i, '')),
    command('Finish with ', imaging.film), sentence(direction),
  ].filter(Boolean).join(' ');
  return { '1.0': imperative, '1.1': fields.map(field).filter(Boolean).join('\n') };
}

export function applyWritingVersions(prompt, choices = {}) {
  if (!prompt) return prompt;
  const source = references.get(prompt) || resolved.get(prompt.structured);
  if (!source) return prompt;
  const z = source.grok?.[choices?.grok];
  const mj = source.ai?.[choices?.ai];
  const imagine = source['grok-imagine']?.[choices?.['grok-imagine']];
  if (!z && !mj && !imagine) return prompt;
  const prefix = source.referenceInstruction ? source.referenceInstruction + '\n\n' : '';
  const projected = { ...prompt };
  if (z) projected.zImagePrompt = prefix + z;
  if (mj) {
    const { aspectRatio, imagePrefix, tail } = parseMidjourneyParameterTail(prompt.midjourneyPrompt);
    // Repeating a ratio permutation in the description would multiply the batch.
    const ratio = /^\d+:\d+$/.test(aspectRatio) ? aspectRatio : '';
    const body = typeof mj === 'function' ? mj(ratio) : mj;
    projected.midjourneyPrompt = [imagePrefix, prefix + body, tail].filter(Boolean).join(' ');
  }
  // Materialize the active text so object spreads, favorites and export all read
  // the same seventh output (also for reference previews when only MJ/Z change).
  const grokText = imagine ? prefix + imagine : source.originalImagine;
  if (grokText) projected.extraPrompts = [...prompt.extraPrompts.filter(p => p.id !== 'grok-imagine'),
    { id: 'grok-imagine', label: 'Grok Imagine', text: grokText }];
  return projected;
}

// A DLL draft can outlive the working selection. Capture alternatives from the
// same resolved prompt, including the exact reference and appendix at transfer.
export function buildDllWritingSources(prompt, choices, appendixId = '', options = {}) {
  const customLength = options.customEnabled && options.customText?.trim() ? options.customText.length : 0;
  // Structured provenance survives an explicit handoff and local draft reload.
  // Plain text from clipboard and older drafts stays unclassified.
  const origin = options.referencePerson || appendixId || customLength
    ? { referencePerson: Boolean(options.referencePerson), templateId: appendixId, customLength } : null;
  return buildPage1DllPromptSources(prompt).map(entry => {
    const source = origin ? { ...entry, origin } : entry;
    const value = appendOutputInstruction(source, appendixId, options);
    const versions = WRITING_VERSIONS[source.id];
    if (!versions || !value) return { ...source, value };
    const [[defaultVersion], ...alternatives] = versions;
    const writingTexts = { [defaultVersion]: value };
    for (const [version] of alternatives) {
      const projected = applyWritingVersions(prompt, { [source.id]: version });
      const variant = buildPage1DllPromptSources(projected).find(entry => entry.id === source.id);
      writingTexts[version] = appendOutputInstruction(variant, appendixId, options);
    }
    return { ...source, writingTexts, value: writingTexts[choices[source.id]] ?? value };
  });
}

export function restoreDllWritingSource(source, liveSources) {
  if (source.id === 'ai' && source.writingTexts?.['1.0'] && !Object.hasOwn(source.writingTexts, '0.5')) {
    const { '1.0': sectioned, ...others } = source.writingTexts;
    return { ...source, writingTexts: { ...others, '0.5': sectioned } };
  }
  if (source.writingTexts || !WRITING_VERSIONS[source.id]) return source;
  const texts = liveSources.find(entry => entry.id === source.id)?.writingTexts;
  if (!texts || !Object.values(texts).includes(source.value)) return source;
  // Legacy MJ snapshots omitted garment colors. A match with an older format
  // cannot establish which colors a newly rendered tagged version should use.
  if (source.id === 'ai' && source.value !== texts['1.0']) {
    const writingTexts = { ...texts };
    delete writingTexts['1.0'];
    return { ...source, writingTexts };
  }
  return { ...source, writingTexts: texts };
}
