import { createHash } from "node:crypto";
import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls, normalizeLocks, sanitizeLocksForCloseupMode } from '../webapp/src/lib/engine.js';
import { getNewMidjourneyParameterSettings } from '../webapp/src/lib/engine/midjourneyParameterContract.js';
import { reconcilePage1SingleWardrobeLocks } from '../webapp/src/features/page1/page1WardrobeExclusivity.js';
import { retirePage1PoseComposerLocks } from '../webapp/src/features/page1/retiredPoseLocks.js';
import { attachMidjourneySettingsToPrompt, createPromptGenerationLocks } from '../webapp/src/features/page1/midjourneyParameterState.js';
import { applyWritingVersions, normalizeWritingVersions } from '../webapp/src/lib/promptWritingVersions.js';
import { createLineage } from '../webapp/src/features/saved-cards/cardCodec.js';
import { withGrokImagineForSave } from '../webapp/src/lib/grokImagineResult.js';
import { serializeFavoriteCollection } from '../webapp/src/features/saved-cards/localRepository.js';

const seed = 'vps-architecture-20261212';
const count = 150;
const emptyLocks = createEmptyLocks();
const lockControls = getLockControls([]);
const candidateLocks = sanitizeLocksForCloseupMode(
  normalizeLocks({ ...emptyLocks, ...getNewMidjourneyParameterSettings() }),
  lockControls,
);
const locks = retirePage1PoseComposerLocks(reconcilePage1SingleWardrobeLocks({
  previousLocks: emptyLocks,
  candidateLocks,
  lockControls,
  restoringSelection: true,
}));
const generationLocks = createPromptGenerationLocks(locks);
const writingVersions = normalizeWritingVersions({});
const random = createSeededRandom(seed);

// Repeat the fresh default PAGE1 generation path without reroll exclusions.
const all = Array.from({ length: count }, (_, i) => {
  const [prompt] = generatePrompts(1, generationLocks, [], { random, writingVersions: true });
  const card = {
    ...applyWritingVersions(attachMidjourneySettingsToPrompt(prompt, locks), writingVersions),
    id: '1700000000000-' + String(i).padStart(6, '0'),
    date: '2026-12-12T00:00:00.000Z',
  };
  card.lineage = createLineage(card);
  return withGrokImagineForSave(card);
}).reverse(); // The in-app list inserts newest first.

export const payloads = serializeFavoriteCollection(all);
export const digest = createHash('sha256').update(JSON.stringify(payloads)).digest('hex');
console.log(JSON.stringify({ seed, count: payloads.length, digest }));
