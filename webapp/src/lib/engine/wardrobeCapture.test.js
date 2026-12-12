import test from 'node:test';
import assert from 'node:assert/strict';
import { getLockControls } from '../engine.js';
import { getNewMidjourneyParameterSettings } from './midjourneyParameterContract.js';
import { getReferencePersonPreview, REFERENCE_PERSON_INSTRUCTION } from '../referencePersonPreview.js';
import { buildDllWritingSources } from '../promptWritingVersions.js';
import { getFullBodyImportSource, prepareCaptureEntry, importCapturePerson } from '../observationCaptureImport.js';
import { resolveCapture } from '../observationCaptureMode.js';
import { buildRestoreLocks, serializeFavoritePrompt, deserializeFavoritePrompt,
  buildMarkdownExport, parseExportedMarkdownPrompt } from '../../features/saved-cards/cardCodec.js';
import { wardrobeAngles, wardrobeExamples, wardrobeLocks, renderWardrobe } from '../../../../scripts/wardrobe_visibility_matrix.mjs';

const controls = getLockControls();
const options = key => controls.find(c => c.key === key).options;
const orbitIds = wardrobeAngles.map(zh => options('orbitId').find(o => o.zh === zh).id);
const outfit = { ...wardrobeExamples.punk, ...wardrobeExamples.belt, outerwearColorId: '黑色' };
const frontHardware = /zipper|zipped halfway|cartoon doodle chest graphic|off-center buckle/i;
const seed = 'v2-special-capture';
const shot = (index, overrides, fields = outfit) => renderWardrobe(wardrobeLocks({ ...fields, orbitId: wardrobeAngles[index] },
  { ...getNewMidjourneyParameterSettings(), ...overrides }), seed, { writingVersions: true });
const frontAt = index => [0, 1, 7].includes(index);
function checkTransfer(prompt, count, check, referencePerson = false) {
  const sources = structuredClone(buildDllWritingSources(prompt, {}, '', { referencePerson }));
  let total = 0;
  for (const { id, writingTexts, value, origin } of sources) {
    assert.equal(Boolean(origin?.referencePerson), referencePerson);
    const texts = writingTexts || { current: value };
    assert.ok(Object.values(texts).includes(value), id);
    for (const [version, text] of Object.entries(texts)) {
      check(text, id, version);
      total++;
    }
  }
  assert.equal(total, count);
}
function checkShot(result, front) {
  const { prompt, outputs } = result;
  const full = outputs['full-body-character'];
  assert.match(full, /prominent zipper hardware, zipped halfway up/i);
  assert.match(full, /cartoon doodle chest graphic/i);
  assert.match(full, /off-center buckle/i);
  checkTransfer(prompt, 13, (text, id) => {
    assert.match(text, /punk leather jacket/i, id);
    if (id === 'full-body-character') return assert.equal(text, full);
    if (!front) assert.doesNotMatch(text, frontHardware, id);
    else if (id !== 'ai') assert.match(text, /prominent zipper hardware/i, id);
  });
}

test('all fixed sets use the allowed camera, including corrected carriage orbits and two independent scenes', () => {
  const sets = options('fixedCompositionSetId').filter(o => o.id && o.id !== 'none');
  assert.equal(sets.length, 14);
  for (const set of sets) for (const i of wardrobeAngles.keys()) {
    const result = shot(i, { fixedCompositionSetId: set.id });
    const independent = ['seaside-slope-railway-crossing', 'seaside-stair-alley'].includes(set.id);
    const effective = set.id === 'japan-carriage-bench-front' ? 0
      : set.id === 'japan-carriage-side-aisle' ? [1, 1, 2, 1, 1, 1, 6, 7][i] : i;
    const { selection } = result.prompt;
    assert.equal(selection.fixedCompositionSetId, set.id);
    assert.equal(orbitIds.indexOf(selection.orbitId), independent ? -1 : effective, set.id);
    checkShot(result, independent || frontAt(effective));
  }
});

test('overhead camera distinguishes prone, side and supine even with the opposing standing orbit stored', () => {
  for (const [specifiedActionId, front] of [
    ['specified-lying-prone-forearms-one-knee-up', false],
    ['specified-lying-left-side-forearm', false],
    ['specified-lying-supine-raised-crossed-legs', true],
  ]) {
    for (const i of [0, 4]) {
      const result = shot(i, { specifiedActionId, lyingCameraId: 'lying-overhead' });
      assert.equal(result.prompt.selection.orbitId, orbitIds[i]);
      assert.equal(result.prompt.selection.specifiedActionId, specifiedActionId);
      checkShot(result, front);
    }
  }
});

test('phone and mirror capture keep their own geometry without using the suspended rear orbit', () => {
  for (const propId of ['selfie-natural-right-arm', 'selfie-mirror-phone-visible']) {
    const fields = { propId, specifiedActionId: 'specified-standing-natural' };
    const front = shot(0, fields);
    const back = shot(4, fields);
    assert.equal(back.prompt.selection.propId, propId);
    assert.equal(back.prompt.selection.orbitId, orbitIds[4]);
    checkShot(back, true);
    assert.deepEqual(back.outputs, front.outputs);
  }
});

test('reference-person switches do not leak or overwrite wardrobe in any writing version', () => {
  for (const i of wardrobeAngles.keys()) {
    const result = shot(i);
    const before = JSON.stringify(result.prompt);
    const alternate = getReferencePersonPreview(result.prompt);
    assert.notEqual(alternate, result.prompt);
    checkTransfer(alternate, 13, (text, id, version) => {
      const instruction = id === 'grok-imagine' && version === '2.0'
        ? "Use the attached reference image as the source for the adult person's identity, face, body proportions, skin, hair, makeup, clothing, colors, materials, footwear and accessories. A clothing or accessory gesture applies only when the item exists in the reference image."
        : REFERENCE_PERSON_INSTRUCTION;
      assert.ok(text.includes(instruction), id + '/' + version);
      assert.doesNotMatch(text, /punk leather|studded leather|zipper hardware|chest graphic/i);
    }, true);
    checkShot(result, frontAt(i));
    assert.equal(JSON.stringify(result.prompt), before);
  }
});

test('observation imports the full resolved outfit and keeps it through both structured restore paths', () => {
  const source = shot(4).prompt;
  const original = JSON.stringify(source);
  const captured = getFullBodyImportSource(source);
  assert.doesNotMatch(source.grokPrompt, frontHardware);
  assert.match(captured.fullBodyPrompt, /prominent zipper hardware/);
  const observationCapture = importCapturePerson(prepareCaptureEntry(resolveCapture({}).profile, source));
  const result = shot(4, { captureMode: 'observation', observationCapture }, wardrobeExamples.blazer);
  checkShot(result, true);
  const { prompt, outputs } = result;
  assert.equal(outputs['full-body-character'], captured.fullBodyPrompt);
  assert.deepEqual(prompt.structured.Wardrobe, source.structured.Wardrobe);
  const saved = deserializeFavoritePrompt(JSON.parse(JSON.stringify(serializeFavoritePrompt(prompt))));
  const exported = parseExportedMarkdownPrompt(buildMarkdownExport(prompt), controls, 'wardrobe-import');
  for (const item of [saved, exported]) {
    const locks = buildRestoreLocks(item.selection, controls);
    assert.equal(locks.observationCapture.personSource, 'full-body');
    const restored = renderWardrobe(locks, seed, { writingVersions: true });
    assert.equal(restored.outputs['full-body-character'], captured.fullBodyPrompt);
    assert.deepEqual(restored.prompt.structured.Wardrobe, source.structured.Wardrobe);
    checkShot(restored, true);
  }
  assert.equal(JSON.stringify(source), original);
});

test('duo roles keep their own coat, belt, button and zipper through every applicable transfer', () => {
  for (const [a, b] of [['A','B'], ['B','A']]) {
    const fields = {
      [`top${a}Id`]: '襯衫', [`top${b}Id`]: '短袖上衣',
      [`outerwear${a}Id`]: '龐克風皮衣', [`outerwear${a}OpeningId`]: '拉鏈拉一半',
      [`outerwear${b}Id`]: '西裝外套', [`outerwear${b}OpeningId`]: '扣子扣一半',
      [`waistAccessory${a}Id`]: '鉚釘皮革腰帶', [`waistAccessory${b}Id`]: '寬版皮革腰帶',
    };
    for (const i of wardrobeAngles.keys()) {
      const { prompt, outputs } = shot(i, { subjectCount: '2' }, fields);
      const [, first, second] = outputs.gpt.split(/Woman [12]:/);
      const [punk, blazer] = a === 'A' ? [first, second] : [second, first];
      assert.match(punk, /punk leather jacket.*studded leather waist belt/i);
      assert.match(blazer, /blazer.*wide leather waist belt/i);
      assert.doesNotMatch(punk, /blazer|wide leather waist belt/i);
      assert.doesNotMatch(blazer, /punk leather|studded leather waist belt/i);
      assert.equal(getReferencePersonPreview(prompt), prompt);
      checkTransfer(prompt, 11, (text, id) => {
        assert.match(text, /punk leather jacket/i, id);
        assert.match(text, /blazer/i, id);
        if (!frontAt(i)) assert.doesNotMatch(text, /zipper|buttoned|placket|off-center buckle/i, id);
        else if (id !== 'ai') {
          assert.match(text, /prominent zipper hardware/i, id);
          assert.match(text, /buttoned/i, id);
        }
      });
    }
  }
});
