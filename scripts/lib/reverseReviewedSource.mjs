import { preStudioSource } from "./studioUpgradeReplay.mjs";
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const hash = source => createHash('sha256').update(source).digest('hex');

// The same large engine and catalog blobs pass through many historical
// revisions. Reuse only a proven mismatch, after an exact byte comparison.
// A possible match always runs both SHA-256 checks and every edit assertion.
const lastInput = new Map();
function matchesRevision(path, source, expected) {
  if (path !== 'webapp/src/lib/engine.js' && path !== 'webapp/src/data/database.json') {
    return hash(source) === expected;
  }
  const previous = lastInput.get(path);
  const buffer = Buffer.isBuffer(source);
  if (previous && previous.digest !== expected && (buffer
    ? Buffer.isBuffer(previous.value) && previous.value.equals(source)
    : typeof source === 'string' && previous.value === source)) return false;
  const digest = hash(source);
  lastInput.set(path, { digest, value: buffer ? Buffer.from(source) : source });
  return digest === expected;
}

export function reverseReviewedSource(manifest, path, source) {
  const file = manifest.files.find(item => item.path === path);
  // The video reference inverse itself is sealed. Its earlier stages must
  // also receive the reviewed UI snapshot even for paths absent at that stage.
  source = preStudioSource(path, source);
  if (!file || !matchesRevision(path, source, file.afterHash)) return source;
  const lines = source.toString().match(/[^\n]*\n|[^\n]+$/g) || [];
  for (const { line, after, before } of [...file.edits].reverse()) {
    assert.deepEqual(lines.slice(line, line + after.length), after, path);
    lines.splice(line, after.length, ...before);
  }
  const original = lines.join('');
  assert.equal(hash(original), file.beforeHash, path);
  return Buffer.isBuffer(source) ? Buffer.from(original) : original;
}
