// Test-only inverse for the exact uploaded-upscale revision; unknown bytes stay unknown.
import assert from 'node:assert/strict';
import { preStudioSource } from './studioUpgradeReplay.mjs';
import { createHash } from 'node:crypto';
import { reverseReviewedSource } from './reverseReviewedSource.mjs';
import dllWorkbenchAppendix from './dllWorkbenchAppendixHistory.json' with { type: 'json' };
import review from './dllUpscaleUploadHistory.json' with { type: 'json' };

const hash = value => createHash('sha256').update(value).digest('hex');
export const dllUpscaleUploadHistoricalPaths = review.files.map(file => file.path);

export function preDllUpscaleUploadSource(path, source) {
  const file = review.files.find(item => item.path === path);
  if (!file) return source;
  source = preStudioSource(path, source);
  const current = reverseReviewedSource(dllWorkbenchAppendix, path, source);
  if (hash(current) !== file.afterHash) return source;
  assert.equal(hash(file.beforeSource), file.beforeHash, 'Uploaded-upscale inverse baseline mismatch');
  return Buffer.isBuffer(source) ? Buffer.from(file.beforeSource) : file.beforeSource;
}
