import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { preMoss1750Source } from '../../../scripts/lib/moss1750Replay.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const base = 'c1cb196773323a268fae88e4b2e8290cce2d9be9';

test('MOSS 1750 history inverse recognizes only the two exact reviewed source revisions', () => {
  for (const path of ['webapp/src/lib/dllPicProClient.js', 'webapp/src/components/DllPicProPanel.jsx']) {
    const current = readFileSync(`${root}/${path}`);
    const before = execFileSync('git', ['-C', root, 'show', `${base}:${path}`]);
    assert.deepEqual(preMoss1750Source(path, current), before);
    assert.equal(preMoss1750Source(path, current.toString()), before.toString());
    const unknown = Buffer.concat([current, Buffer.from('\n// unknown')]);
    assert.deepEqual(preMoss1750Source(path, unknown), unknown);
    assert.deepEqual(preMoss1750Source('unrelated/path', current), current);
  }
});
