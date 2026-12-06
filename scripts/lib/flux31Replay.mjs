// Project this exact DLL model addition back to its reviewed pre-change source
// when historical prompt seals run in an isolated copy. Unknown bytes stay unknown.
import { preDllWritingVersionsSource } from './gestureExpressionGazeHistoricalReplay.mjs';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const base = '56f7559a3c3271a0ed6bbf1d0e8d6a8fbc3a0389';
const root = fileURLToPath(new URL('../../', import.meta.url));
const revisions = new Map([
  ['webapp/src/lib/dllPicProClient.js', {
    before: '8d30d632f3f24d896d6ee1883f92ab40fe675a191fb79183cbc34a3faf7c9271',
    after: '71f91e2a4d2be2f6ebc9e4460fe8510d12615c129845fe2f7daa4a00fe3cd99a',
  }],
  ['webapp/src/lib/dllPicProClient.test.js', {
    before: '67b5385b943a0b98c3d16930de4ecb225d4e7f4846797c012c2fa5780f517532',
    after: 'f1d369c52e9d1eecfb036893ebc3fc9fdb2d4e208f7de9f729eafb5c3041ea0b',
  }],
  ['webapp/src/components/DllPicProPanel.jsx', {
    before: 'e7155c782ef4263c82ea3ee393ba0ea0d42d956bb06f533997345f78bb4bbc8d',
    after: 'de6fe804d746442b3df041ec5c445de5a78562fc70da5a29529c763180fbaca0',
  }],
  ['webapp/src/components/DllPicWorkspace.jsx', {
    before: '3d19a63bd8874e4532249347d5f5ed8129502d25205165c2e4aa7aa6c8ed2665',
    after: 'ff0d5a71c6fa0b195aecbac3fb35d7506ea58fb036261705000eb10c81c0d84d',
  }],
  ['webapp/src/lib/dllWorkspaceController.js', {
    before: '6d42d92b7aadf8120b7d0363ba0bf95af5258a5d5777929c9a048ea4f1d25962',
    after: 'e6326191b8d14869b2cece5b55804fb909e9a33a3db1a5a7ed77060692457b28',
  }],
]);
const hash = value => createHash('sha256').update(value).digest('hex');

export function preFlux31Source(path, source) {
  const revision = revisions.get(path);
  if (!revision) return source;
  source = preDllWritingVersionsSource(path, source);
  if (hash(source) !== revision.after) return source;
  const before = execFileSync('git', ['-C', root, 'show', `${base}:${path}`]);
  assert.equal(hash(before), revision.before, 'FLUX 3.1 inverse baseline mismatch');
  return Buffer.isBuffer(source) ? before : before.toString('utf8');
}
