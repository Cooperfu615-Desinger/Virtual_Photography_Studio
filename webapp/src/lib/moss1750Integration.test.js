import test from 'node:test';
import assert from 'node:assert/strict';
import { DLL_MOSS_MODEL_KEYS, getDllPicLoraSelection, getDllPicLoraModelKey, getDllPicModelConfig,
  getDllPicSelectableModelEntries, normalizeDllPicModelKey, generateDllPicImages } from './dllPicProClient.js';
import { getComfyGenerationNote } from './dllPicGenerationPresentation.js';
import { generateComfyViaFirebase } from './comfyCloudProxyClient.js';
import { createDllWorkspaceController, generationSnapshot } from './dllWorkspaceController.js';

test('MOSS focused and original variants retain separate model identities and fixed strengths', () => {
  const { base, lora, focused } = DLL_MOSS_MODEL_KEYS;
  assert.ok(focused);
  assert.deepEqual(getDllPicSelectableModelEntries().filter(([key]) => [base, lora, focused].includes(key)).map(([key]) => key), [base]);
  for (const [key, enabled, strength] of [[base, false, 0.7], [lora, true, 0.7], [focused, true, 0.8]]) {
    assert.equal(normalizeDllPicModelKey(key), key);
    const selection = getDllPicLoraSelection(key);
    assert.equal(selection.modelKey, base);
    assert.equal(selection.enabled, enabled);
    assert.equal(selection.strength, strength);
    assert.equal(generationSnapshot({ modelKey: key, prompt: 'A ceramic cup', seed: 42 }).modelKey, key);
  }
  assert.equal(getDllPicLoraModelKey(base, true), lora);
  assert.equal(getDllPicLoraModelKey(focused, true), focused);
  assert.equal(getDllPicLoraModelKey(focused, false), base);
  assert.equal(getDllPicModelConfig(focused).comfyModel, 'mossImageSftInt8Lora1750');
  assert.match(getComfyGenerationNote(getDllPicModelConfig(focused)), /1750.*0\.8/);
});

test('new MOSS variant survives the proxy and sequential seeded submissions', async () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  const calls = []; let preserved = 0;
  const prompt = 'A ceramic cup.\nSoft window light.';
  const result = await generateDllPicImages({ modelKey: DLL_MOSS_MODEL_KEYS.focused, prompt, seed: 42,
    count: 2, resolution: '1k', aspectRatio: '4:5', onImages: async images => { preserved = images.length; },
    comfyGenerate: (payload, observers) => generateComfyViaFirebase(payload, { ...observers, storage,
      session: { uid: 'test-user', call: async (name, input) => {
        assert.equal(preserved, calls.length);
        calls.push({ name, input });
        return { status: 'succeeded', images: [{ src: 'https://example.test/cup.png', mimeType: 'image/png' }], meta: { modelKey: input.modelKey, seed: input.seed } };
      } } }) });
  assert.deepEqual(calls.map(({ input }) => input.modelKey), ['mossImageSftInt8Lora1750', 'mossImageSftInt8Lora1750']);
  assert.deepEqual(calls.map(({ input }) => input.seed), [42, 43]);
  assert.ok(calls.every(({ input }) => input.prompt === prompt && input.count === 1));
  assert.equal(result.images.length, 2);
});

test('queued old and new MOSS snapshots preserve the selected variant after draft changes', async () => {
  const saved = new Map(); let draft = null; let id = 0;
  const controller = createDllWorkspaceController({
    storage: { load: async () => ({ tasks: [...saved.values()], draft }),
      saveTask: async task => saved.set(task.id, structuredClone(task)),
      saveDraft: async (_, value) => { draft = structuredClone(value); } },
    uuid: () => `moss1750-${++id}`, locks: { request: async (_, __, work) => work({}) },
  });
  await controller.setUser('test-user');
  const input = { modelKey: DLL_MOSS_MODEL_KEYS.lora, prompt: 'A ceramic cup', seed: 42 };
  const oldId = await controller.enqueue(input);
  input.modelKey = DLL_MOSS_MODEL_KEYS.focused;
  const newId = await controller.enqueue(input);
  input.modelKey = DLL_MOSS_MODEL_KEYS.base;
  controller.draft({ modelKey: DLL_MOSS_MODEL_KEYS.focused, custom: true, customPrompt: input.prompt, seed: 42 });
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal(saved.get(oldId).snapshot.modelKey, DLL_MOSS_MODEL_KEYS.lora);
  assert.equal(saved.get(newId).snapshot.modelKey, DLL_MOSS_MODEL_KEYS.focused);
  assert.equal(draft.modelKey, DLL_MOSS_MODEL_KEYS.focused);
});
