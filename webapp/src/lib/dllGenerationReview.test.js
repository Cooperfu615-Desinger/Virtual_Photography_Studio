import assert from 'node:assert/strict';
import { getComfyModel } from '../../../functions/src/comfyModels.js';
import { test } from 'node:test';
import { createDllWorkspaceController, generationSnapshot } from './dllWorkspaceController.js';
import { DLL_PIC_MODEL_CONFIG, getDllPicSelectableModelEntries, getDllPicResolutionOptions, isDllPicAspectRatioSupported,
  DLL_PIC_ASPECT_RATIOS, generateDllPicImages } from './dllPicProClient.js';
import { reviewGeneration, snapshotForQueue, validateWaitingSnapshot, compatibleModels } from './dllGenerationReview.js';
import { projectDllPrompt } from './dllPromptReview.js';
import { orderReferences, referenceInstructions } from './dllReferenceRoles.js';
import { summarizeTask } from './dllWorkspaceStorage.js';
import { REFERENCE_PERSON_INSTRUCTION } from './referencePersonPreview.js';
import { appendMidjourneyParameterTail } from './engine/midjourneyParameterTail.js';
import { appendOutputInstruction, PROMPT_APPENDICES } from './promptAppendices.js';
import { buildDllWritingSources } from './promptWritingVersions.js';

const png = 'data:image/png;base64,abc';
const prompt = '  A blue jacket over a white shirt. \n';
const google = { modelKey: 'google31FlashLiteImage', prompt };
const seedream = { modelKey: 'comfySeedream55', prompt };
const flare = { modelKey: 'openaiImage26Flare', prompt };

test('active routes check the selected sizes, versions and ratios without silent fallback', () => {
  const routes = getDllPicSelectableModelEntries();
  assert.equal(routes.length, 22);
  assert.equal(compatibleModels('4:5').length, 19);
  for (const [modelKey, model] of routes) {
    for (const { value: resolution } of getDllPicResolutionOptions(modelKey)) {
      for (const aspectRatio of model.aspectRatios || DLL_PIC_ASPECT_RATIOS.map(o => o.value)) {
        const input = { modelKey, prompt, count: 2, resolution, aspectRatio, customWidth: 1024, customHeight: 1536 };
        if (!isDllPicAspectRatioSupported(modelKey, aspectRatio)) {
          assert.throws(() => snapshotForQueue(input), /比例/);
          continue;
        }
        const result = snapshotForQueue(input);
        for (const key of ['modelKey', 'prompt', 'count', 'aspectRatio', 'resolution']) assert.equal(result[key], input[key], modelKey);
        assert.equal(result.requestInfo.provider, model.provider);
        assert.equal(result.requestInfo.model, modelKey === 'xaiGrokImagineQuality' ? 'grok-imagine-image-2.0' : model.generationModel);
      }
    }
  }
  assert.throws(() => snapshotForQueue({ ...google, modelKey: 'removed' }), /模型/);
  assert.throws(() => snapshotForQueue({ ...google, modelKey: 'toString' }), /模型/);
  assert.throws(() => snapshotForQueue({ ...seedream, resolution: '4k' }), /尺寸|解析度/);
  assert.throws(() => snapshotForQueue({ ...flare, lockAspectRatio: true, resolution: 'auto' }), /固定/);
  assert.throws(() => snapshotForQueue({ ...flare, lockAspectRatio: true, outputFormat: 'gif' }), /固定/);
  assert.throws(() => snapshotForQueue({ ...google, sourceId: 'chest-up-portrait', lockAspectRatio: true, aspectRatio: '9:16' }), /4:5/);
  assert.equal(snapshotForQueue({ ...flare, count: 4 }).count, 4);
  assert.throws(() => snapshotForQueue({ ...flare, count: 4, outputFormat: 'svg' }), /張/);
  assert.equal(snapshotForQueue({ ...seedream, modelKey: 'comfyMinimaxH3Image' }).resolution, '2k');
});

test('trimmed UTF-16 lengths match proxy contracts and never replace the draft', () => {
  for (const [modelKey, limit] of [['comfyIdeogram45', 10000], ['comfySeedream55', 30000],
    ['comfyZImageTurbo', 30000], [flare.modelKey, 30000], ['openaiImage26Sunburst', 30000]]) {
    const exact = '  ' + '🧵'.repeat(limit / 2) + '\n';
    const input = { modelKey, prompt: exact, apiKey: 'secret' };
    const valid = snapshotForQueue(input);
    assert.equal(valid.prompt, exact);
    assert.equal(valid.requestInfo.characters, limit);
    assert.ok(!JSON.stringify(valid).includes('secret'));
    for (const invalid of ['  AB \n', exact.trim() + 'x']) {
      const item = { ...input, prompt: invalid };
      assert.ok(reviewGeneration(item).error);
      assert.throws(() => snapshotForQueue(item), /字元/);
    }
  }
  assert.equal(snapshotForQueue({ ...google, prompt: '紅' }).prompt, '紅');
  assert.throws(() => snapshotForQueue({ ...google, prompt: ' \n' }), /Prompt/);
});

test('structured person reference must reach a compatible route, manual words only warn', () => {
  const [source] = buildDllWritingSources({ grokPrompt: REFERENCE_PERSON_INSTRUCTION }, {}, '', { referencePerson: true });
  const selected = projectDllPrompt(source, '');
  const input = { prompt: selected.text, promptContext: selected.context };
  assert.ok(input.promptContext.referencePerson);
  for (const modelKey of [google.modelKey, 'xaiGrokImagineQuality', 'comfyFlux31Image', 'comfySeedream5Pro',
    flare.modelKey, seedream.modelKey]) {
    assert.throws(() => snapshotForQueue({ modelKey, ...input, faceReference: png }), /參考人物/);
  }
  assert.equal(snapshotForQueue({ ...seedream, ...input, referenceImages: [png] }).requestInfo.inputMode, 'ordered');
  assert.equal(snapshotForQueue({ ...flare, ...input, imageMode: 'edit', referenceImage: png }).requestInfo.inputMode, 'edit');
  assert.throws(() => snapshotForQueue({ ...seedream, ...input, referenceImages: [''] }), /參考圖/);
  assert.throws(() => snapshotForQueue({ ...flare, ...input, imageMode: 'edit', referenceImage: '   ' }), /參考圖/);
  const conflicting = reviewGeneration({ ...seedream, ...input, referenceImages: [png, png], referenceRoles: ['person', 'wardrobe'] });
  assert.equal(conflicting.error, '');
  assert.match(conflicting.notes.join(' '), /分開/);
  const manual = reviewGeneration({ ...google, prompt: input.prompt });
  assert.equal(manual.error, '');
  assert.match(manual.notes.join(' '), /參考圖/);
  assert.equal(snapshotForQueue({ ...google, prompt: input.prompt }).prompt, input.prompt);
});

test('templates can be excluded without rewriting the source, custom appendix or MJ syntax', () => {
  const original = appendMidjourneyParameterTail('Red wool jacket -- keep the label', { aspectRatio: '9:16' });
  const options = { customEnabled: true, customText: 'Leave --my note in place.' };
  for (const { id: templateId } of PROMPT_APPENDICES) {
    const source = buildDllWritingSources({ midjourneyPrompt: original }, {}, templateId, options).find(s => s.id === 'ai');
    const selected = projectDllPrompt(source, '2.0');
    assert.equal(selected.text, source.value);
    assert.ok(selected.canDescribe && selected.canOmit);
    const review = reviewGeneration({ ...google, prompt: selected.text, promptContext: selected.context, aspectRatio: '4:5', count: 1 });
    assert.equal(review.error, '');
    assert.match(review.notes.join(' '), /4 張.*1 張/);
    if (['everyday-snapshots', 'amateur-selfies'].includes(templateId)) assert.match(review.notes.join(' '), /9:16.*4:5/);
    const next = projectDllPrompt(source, '2.0', { omitTemplate: true, descriptionOnly: true });
    assert.equal(next.text, 'Red wool jacket -- keep the label\n\n' + options.customText);
    assert.equal(next.context.writingVersion, '2.0');
    assert.equal(next.context.templateId, '');
    assert.equal(next.context.customAppendix, true);
    assert.equal(projectDllPrompt(source, '2.0').text, appendOutputInstruction({ id: 'ai', value: original }, templateId, options));
  }
  const foreign = { id: 'ai', value: 'Keep this --strange tail' };
  assert.equal(projectDllPrompt(foreign, '', { descriptionOnly: true }).text, foreign.value);
  assert.equal(projectDllPrompt({ ...foreign, id: 'custom', value: original }, '', { descriptionOnly: true }).text, original);
});

test('ordered reference instructions are opt-in, follow image moves and enter the final length check', async () => {
  const state = { referenceImages: [png, png + 'd'], referenceRoles: ['person', 'scene'] };
  const moved = orderReferences(state, 1, 0);
  assert.deepEqual(moved.referenceRoles, ['scene', 'person']);
  assert.equal(moved.referenceImages[0], state.referenceImages[1]);
  assert.deepEqual(orderReferences(moved, 0).referenceRoles, ['person']);
  assert.equal(referenceInstructions([]), '');
  const snap = snapshotForQueue({ ...seedream, ...moved });
  const summary = summarizeTask({ snapshot: snap });
  assert.equal(summary.snapshot.requestInfo.referenceCount, 2);
  assert.ok(!JSON.stringify(summary).includes('base64'));
  assert.equal(snap.prompt, prompt);
  let sent;
  await generateDllPicImages({ ...snap, referenceSourceIds: ['scene','person'], comfyGenerate: async p => {
    sent = p; return { images: [{ src: 'fixture' }] };
  } });
  assert.match(sent.prompt, /image 1.*scene.*\n.*image 2.*identity/);
  assert.equal(sent.prompt.trim().length, snap.requestInfo.characters);
  assert.ok(!Object.hasOwn(sent, 'requestInfo'));
  assert.deepEqual(sent.referenceSourceIds, ['scene','person']);
  assert.throws(() => snapshotForQueue({ ...seedream, ...moved, prompt: 'x'.repeat(29999) }), /30000/);
  assert.throws(() => snapshotForQueue({ ...seedream, ...moved, referenceRoles: ['person'] }), /用途/);
});

test('new xAI Quality jobs request 2.0 low explicitly, original direct calls and regular jobs stay unchanged', async t => {
  const calls = [];
  const original = globalThis.window;
  globalThis.window = { setTimeout, clearTimeout };
  t.after(() => { globalThis.window = original; });
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    calls.push(JSON.parse(opts.body));
    return { ok: true, json: async () => ({ data: [{ b64_json: 'abc' }] }) };
  });
  for (const [modelKey, expected] of [['xaiGrokImagineQuality', 'grok-imagine-image-2.0'], ['xaiGrokImagine', 'grok-imagine-image']]) {
    const snapshot = snapshotForQueue({ modelKey, prompt, count: 2 });
    assert.ok(!Object.hasOwn(snapshot.requestInfo, 'actualModel'));
    await generateDllPicImages({ ...snapshot, apiKey: 'test' });
    for (const call of calls.slice(-2)) {
      assert.equal(call.model, expected);
      assert.equal(call.n, 1);
      assert.equal(call.quality, modelKey === 'xaiGrokImagineQuality' ? 'low' : undefined);
    }
  }
  await generateDllPicImages({ modelKey: 'xaiGrokImagineQuality', prompt, apiKey: 'test' });
  assert.equal(calls[4].model, 'grok-imagine-image-quality');
  assert.ok(!('quality' in calls[4]));
});

test('second sequential request must fit each local workflow seed limit', () => {
  for (const [modelKey, model] of Object.entries(DLL_PIC_MODEL_CONFIG)) {
    if (!model.comfyModel || model.comfyModel === 'flux31Image') continue;
    const { seedLimit } = getComfyModel(model.comfyModel);
    const input = { modelKey, prompt, count: 2 };
    assert.equal(snapshotForQueue({ ...input, seed: seedLimit - 2 }).seed, seedLimit - 2, modelKey);
    assert.throws(() => snapshotForQueue({ ...input, seed: seedLimit - 1 }), /Seed/, modelKey);
  }
});

test('only the response can report a model or revised text, and metadata follows the matching image', async t => {
  const original = globalThis.window;
  globalThis.window = { setTimeout, clearTimeout };
  t.after(() => { globalThis.window = original; });
  const answers = [
    { data: [{ url: 'test' }] },
    { model: 'reported', data: [{ revised_prompt: 'orphan' }, { url: 'fixture', revised_prompt: 'Revised prompt' }] },
    { modelVersion: 'gemini-reported', candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: 'abc' } }] } }] },
  ];
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => answers.shift() }));
  const run = (modelKey = 'xaiGrokImagine') => generateDllPicImages({ ...snapshotForQueue({ modelKey, prompt }), apiKey: 'test' });
  assert.equal((await run()).images[0].meta, undefined);
  assert.deepEqual((await run()).images[0].meta, { reportedModel: 'reported', revisedPrompt: 'Revised prompt' });
  assert.deepEqual((await run(google.modelKey)).images[0].meta, { reportedModel: 'gemini-reported' });
});

test('invalid input cannot be queued, old waiting records stop before submission and recovery only resumes', async () => {
  const invalid = { modelKey: 'comfyZImageTurbo', prompt: 'ab', kind: 'generate', count: 1 };
  const stored = new Map();
  let calls = 0, resumes = 0;
  const controller = createDllWorkspaceController({
    storage: { load: async () => ({ tasks: [...stored.values()] }), saveTask: async task => stored.set(task.id, task) },
    execute: async () => { calls++; return {}; }, resume: async () => { resumes++; return {}; },
    locks: { request: async (name, opts, run) => run({}) },
  });
  await controller.setUser('test');
  await assert.rejects(controller.enqueue(invalid), /字元/);
  await assert.rejects(controller.enqueue({ ...google, modelKey: 'xaiGrokImagine', aspectRatio: '4:5' }), /比例/);
  assert.equal(stored.size, 0);
  stored.set('old', { id: 'old', status: 'waiting', snapshot: invalid });
  await controller.start();
  assert.equal(stored.get('old').status, 'failed');
  assert.deepEqual(stored.get('old').snapshot, invalid);
  stored.set('old', { id: 'old', status: 'uncertain', snapshot: invalid });
  await controller.resume('old');
  assert.equal(resumes, 1);
  assert.equal(calls, 0);
  assert.equal(generationSnapshot({ kind: 'upscale', modelKey: 'seedvr2', sourceImage: { src: png } }).kind, 'upscale');
});

test('FLUX 3.1 preserves ordered images and blocks changed references before submit', () => {
  const input = { modelKey: 'comfyFlux31Image', prompt: 'A portrait', resolution: '1k',
    referenceImages: ['first', 'second'], referenceRoles: ['person', 'scene'] };
  const queued = snapshotForQueue(input);
  assert.equal(queued.requestInfo.inputMode, 'ordered');
  validateWaitingSnapshot(queued);
  queued.referenceImages.reverse();
  assert.throws(() => validateWaitingSnapshot(queued), /改變/);
  assert.throws(() => snapshotForQueue({ ...input, referenceImages: Array(11).fill('x') }), /10/);
});

test('Noct Q keeps its own request and history without inheriting reference images', () => {
  const input = { modelKey: 'comfyNoctQV4', prompt, aspectRatio: '2:3', resolution: '1k', count: 2 };
  const snapshot = snapshotForQueue(input);
  validateWaitingSnapshot(snapshot);
  const saved = summarizeTask({ snapshot }).snapshot;
  assert.equal(saved.modelKey, input.modelKey);
  assert.equal(saved.requestInfo.model, 'noctQV4');
  assert.equal(saved.aspectRatio, '2:3');
  assert.equal(saved.prompt, prompt);
  assert.equal(snapshotForQueue({ ...input, referenceImages: [png] }).requestInfo.referenceCount, 0);
});
