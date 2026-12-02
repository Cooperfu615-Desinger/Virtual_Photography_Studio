import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Recognize only the direct-entry and four-panel UI revisions for the older provider replays.
const base = 'e4a5ae7de53a0a1b65791bfad32155c8fa506544';
const root = fileURLToPath(new URL('../../', import.meta.url));
const afterHashes = new Map([
  ['webapp/src/components/DllPicProPanel.jsx', new Set([
    'e6d70d8ca41e0b788a3c0c18fd6f5aca073c5adc67bf73f6533eebe38c203e3b',
    '20e406872799aeda8caebc466806e7e29acb2950ea03b40acfe09a904309f109',
  ])],
  ['webapp/src/components/DllPicWorkspace.jsx', new Set([
    '52729ae3967d4bcec7376d386fd8225ec84ea0bbbcb9b61dff28a7b4f658dd9c',
    '3d19a63bd8874e4532249347d5f5ed8129502d25205165c2e4aa7aa6c8ed2665',
  ])],
]);

export function preDllPromptEntrySource(path, source) {
  const revisions = afterHashes.get(path);
  if (!revisions || !revisions.has(createHash('sha256').update(source).digest('hex'))) return source;
  const before = execFileSync('git', ['-C', root, 'show', `${base}:${path}`]);
  return Buffer.isBuffer(source) ? before : before.toString('utf8');
}
