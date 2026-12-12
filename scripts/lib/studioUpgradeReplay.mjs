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

export function preStudioSource(path, source) {
  source = preWardrobeVisibilitySource(path, source);
  const entry = review.files.find(file => file.path === path);
  if (!entry || hash(source) !== entry.afterHash) return source;
  if (!cache.has(path)) {
    const before = execFileSync('git', ['-C', root, 'show', review.base + ':' + path], { maxBuffer: 4 * 1024 * 1024 });
    assert.equal(hash(before), entry.beforeHash, path);
    cache.set(path, before);
  }
  return Buffer.isBuffer(source) ? Buffer.from(cache.get(path)) : cache.get(path).toString();
}
