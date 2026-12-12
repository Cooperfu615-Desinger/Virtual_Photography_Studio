import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import review from './omniRemovalReplay.json' with { type: 'json' };
import { preDllPromptEntrySource } from './dllPromptEntryReplay.mjs';
import { preMoss1750Source } from './moss1750Replay.mjs';
const hash = value => createHash('sha256').update(value).digest('hex');
import { preStudioSource } from './studioUpgradeReplay.mjs';
export function preOmniRemovalSource(path, source) {
  source = preStudioSource(path, source);
  source = preDllPromptEntrySource(path, preMoss1750Source(path, source));
  const file = review.files.find(item => item.path === path);
  if (!file || hash(source) !== file.afterHash) return source;
  assert.equal(hash(file.beforeSource), file.beforeHash, 'Omni removal inverse corruption');
  return Buffer.isBuffer(source) ? Buffer.from(file.beforeSource) : file.beforeSource;
}
