// Only known UI/transport edits may be reversed for historical source seals.
// Unrecognized files/bytes flow through unchanged and must pass the original check.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import review from './studioUpgradeHistory.json' with { type: 'json' };
import { preWardrobeVisibilitySource } from './wardrobeVisibilityReplay.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const hash = input => createHash('sha256').update(input).digest('hex');
const cache = new Map();
// Isolated replay only. Undo the scoped-clear UI at the exact reviewed bytes
// before applying the original studio/download checks, including their seals.
const clearChanges = new Map([
  ['webapp/src/App.jsx', 'e09dcfe6ef6782e17b2ef92ac39b88e59b74f2be8ae936982e9e0630991d47ce'],
  ['webapp/src/components/SavedCardsWorkspace.jsx', '3a6cc767036bce30fa4005f897482e9b5bda2baef424edee003d3ebec5bb51c7'],
]);

export function preStudioSource(path, source) {
  source = preWardrobeVisibilitySource(path, source);
  const entry = review.files.find(file => file.path === path);
  if (entry && clearChanges.has(path) && hash(source) === clearChanges.get(path)) {
    const prior = execFileSync('git', ['-C', root, 'show', 'b0d205b825e61256fbb0d2deafe07d8c7b45667d:' + path]);
    assert.equal(hash(prior), entry.afterHash, path);
    source = Buffer.isBuffer(source) ? prior : prior.toString();
  }
  if (!entry || hash(source) !== entry.afterHash) return source;
  if (!cache.has(path)) {
    const before = execFileSync('git', ['-C', root, 'show', review.base + ':' + path], { maxBuffer: 4 * 1024 * 1024 });
    assert.equal(hash(before), entry.beforeHash, path);
    cache.set(path, before);
  }
  return Buffer.isBuffer(source) ? Buffer.from(cache.get(path)) : cache.get(path).toString();
}
