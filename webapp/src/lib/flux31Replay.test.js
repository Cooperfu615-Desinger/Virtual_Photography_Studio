import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { preFlux31Source } from '../../../scripts/lib/flux31Replay.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const base = '56f7559a3c3271a0ed6bbf1d0e8d6a8fbc3a0389';

test('FLUX 3.1 history projection accepts only the exact new UI revisions', () => {
  for (const path of ['webapp/src/lib/dllPicProClient.js', 'webapp/src/lib/dllPicProClient.test.js', 'webapp/src/components/DllPicProPanel.jsx',
    'webapp/src/components/DllPicWorkspace.jsx', 'webapp/src/lib/dllWorkspaceController.js']) {
    const current = readFileSync(`${root}/${path}`);
    const before = execFileSync('git', ['-C', root, 'show', `${base}:${path}`]);
    assert.deepEqual(preFlux31Source(path, current), before);
    assert.equal(preFlux31Source(path, current.toString()), before.toString());
    const unknown = Buffer.concat([current, Buffer.from('\n// unknown')]);
    assert.deepEqual(preFlux31Source(path, unknown), unknown);
    assert.deepEqual(preFlux31Source('unrelated/path', current), current);
  }
});
