import { preStudioSource } from "./studioUpgradeReplay.mjs";
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const hash = source => createHash('sha256').update(source).digest('hex');

export function reverseReviewedSource(manifest, path, source) {
  const file = manifest.files.find(item => item.path === path);
  // The video reference inverse itself is sealed. Its earlier stages must
  // also receive the reviewed UI snapshot even for paths absent at that stage.
  source = preStudioSource(path, source);
  if (!file || hash(source) !== file.afterHash) return source;
  const lines = source.toString().match(/[^\n]*\n|[^\n]+$/g) || [];
  for (const { line, after, before } of [...file.edits].reverse()) {
    assert.deepEqual(lines.slice(line, line + after.length), after, path);
    lines.splice(line, after.length, ...before);
  }
  const original = lines.join('');
  assert.equal(hash(original), file.beforeHash, path);
  return Buffer.isBuffer(source) ? Buffer.from(original) : original;
}
