// Exact inverse of the new MOSS option for older, isolated DLL history checks.
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { preFlux31Source } from './flux31Replay.mjs';

const base = 'c1cb196773323a268fae88e4b2e8290cce2d9be9';
const root = fileURLToPath(new URL('../../', import.meta.url));
const revisions = new Map([
  ['webapp/src/lib/dllPicProClient.js', {
    before: 'a9e05fec777566a5c4582cbeff4a348c412efec51f85a0b96e7436f9f55c5a12',
    after: '8d30d632f3f24d896d6ee1883f92ab40fe675a191fb79183cbc34a3faf7c9271',
  }],
  ['webapp/src/components/DllPicProPanel.jsx', {
    before: '20e406872799aeda8caebc466806e7e29acb2950ea03b40acfe09a904309f109',
    after: 'e7155c782ef4263c82ea3ee393ba0ea0d42d956bb06f533997345f78bb4bbc8d',
  }],
]);
const hash = value => createHash('sha256').update(value).digest('hex');

export function preMoss1750Source(path, source) {
  source = preFlux31Source(path, source);
  const revision = revisions.get(path);
  if (!revision || hash(source) !== revision.after) return source;
  const before = execFileSync('git', ['-C', root, 'show', `${base}:${path}`]);
  assert.equal(hash(before), revision.before, 'MOSS 1750 inverse baseline mismatch');
  return Buffer.isBuffer(source) ? before : before.toString('utf8');
}
