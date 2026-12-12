// Offline handoff matrix. Never import a workspace runtime or call a provider.
import assert from 'node:assert/strict';
import { wardrobeAngles, wardrobeExamples, wardrobeLocks, renderWardrobe } from './wardrobe_visibility_matrix.mjs';
import { getNewMidjourneyParameterSettings } from '../webapp/src/lib/engine/midjourneyParameterContract.js';
import { getReferencePersonPreview } from '../webapp/src/lib/referencePersonPreview.js';
import { buildDllWritingSources, WRITING_VERSIONS } from '../webapp/src/lib/promptWritingVersions.js';
import { getDllPicSelectableModelEntries, isDllPicAspectRatioSupported } from '../webapp/src/lib/dllPicProClient.js';
import { PROMPT_APPENDICES } from '../webapp/src/lib/promptAppendices.js';
import { projectDllPrompt } from '../webapp/src/lib/dllPromptReview.js';
import { reviewGeneration, snapshotForQueue, validateWaitingSnapshot } from '../webapp/src/lib/dllGenerationReview.js';

const models = getDllPicSelectableModelEntries();
const tally = { views: 0, sourceVersions: 0, routes: 0, valid: 0, missingImage: 0, wrongRatio: 0 };
const marker = 'Preserve the blue fabric. --not-a-parameter';
const image = 'data:image/png;base64,abc';
for (const orbitId of wardrobeAngles) {
  const locks = wardrobeLocks({ ...wardrobeExamples.punk, orbitId }, getNewMidjourneyParameterSettings());
  const { prompt } = renderWardrobe(locks, 'wardrobe-preflight-v2', { writingVersions: true });
  tally.views++;
  for (const referencePerson of [false, true]) {
    const preview = referencePerson ? getReferencePersonPreview(prompt) : prompt;
    const options = { referencePerson, customEnabled: true, customText: marker };
    const base = buildDllWritingSources(preview, {}, '', options);
    assert.equal(base.length, 7);
    for (const { id: template } of PROMPT_APPENDICES) {
      for (const source of buildDllWritingSources(preview, {}, template, options)) {
        const plain = base.find(s => s.id === source.id);
        for (const [version] of WRITING_VERSIONS[source.id] || [['']]) {
          const selected = projectDllPrompt(source, version);
          assert.equal(selected.text, source.writingTexts?.[version] ?? source.value);
          assert.equal(selected.context.referencePerson, referencePerson);
          assert.ok(selected.canOmit);
          assert.equal(projectDllPrompt(source, version, { omitTemplate: true }).text, plain.writingTexts?.[version] ?? plain.value);
          assert.equal(selected.context.writingVersion, version);
          assert.equal(selected.text.includes(marker), true);
          if (source.id === 'ai') {
            assert.ok(selected.canDescribe);
            const body = projectDllPrompt(source, version, { descriptionOnly: true });
            assert.doesNotMatch(body.text, /--v /);
            assert.ok(body.text.endsWith(marker));
          }
          tally.sourceVersions++;
          for (const [modelKey] of models) {
            const input = { modelKey, prompt: selected.text, promptContext: selected.context,
              aspectRatio: source.aspectRatio || '9:16', sourceId: source.id, lockAspectRatio: source.lockAspectRatio };
            tally.routes++;
            if (referencePerson) {
              assert.match(reviewGeneration(input).error, /參考人物/);
              if (modelKey === 'comfySeedream55') input.referenceImages = [image];
              else if (['openaiImage26Flare', 'openaiImage26Sunburst'].includes(modelKey)) {
                Object.assign(input, { imageMode: 'edit', referenceImage: image });
              } else {
                assert.throws(() => snapshotForQueue(input), /參考人物/);
                tally.missingImage++;
                continue;
              }
            }
            if (!isDllPicAspectRatioSupported(modelKey, input.aspectRatio)) {
              assert.throws(() => snapshotForQueue(input), /比例/);
              tally.wrongRatio++;
              continue;
            }
            const review = reviewGeneration(input);
            assert.equal(review.error, '');
            assert.match(review.notes.join(' '), /4 張.*1 張/);
            const task = snapshotForQueue(input);
            assert.equal(task.modelKey, modelKey);
            assert.equal(task.prompt, input.prompt);
            assert.equal(task.count, 1);
            assert.equal(task.requestInfo.referenceCount, Number(referencePerson));
            validateWaitingSnapshot(structuredClone(task));
            tally.valid++;
          }
        }
      }
    }
  }
}
assert.equal(tally.views, 8);
assert.equal(tally.sourceVersions, 8 * 2 * 4 * 13);
assert.equal(tally.routes, tally.sourceVersions * 21);
assert.equal(tally.valid + tally.missingImage + tally.wrongRatio, tally.routes);
console.log(JSON.stringify(tally));
