import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import review from '../../../scripts/lib/dllUpscaleUploadHistory.json' with { type: 'json' };
import { dllUpscaleUploadHistoricalPaths, preDllUpscaleUploadSource } from '../../../scripts/lib/dllUpscaleUploadReplay.mjs';
import { gestureExpressionGazeHistoricalPaths, preDllWritingVersionsSource } from '../../../scripts/lib/gestureExpressionGazeHistoricalReplay.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
test('uploaded-upscale inverse restores all protected sources exactly and rejects unknown revisions', () => {
  assert.match(review.baseCommit, /^[0-9a-f]{40}$/);
  assert.deepEqual(dllUpscaleUploadHistoricalPaths, [
    'webapp/src/components/DllPicWorkspace.jsx',
    'webapp/src/lib/dllWorkspaceController.js',
    'webapp/src/lib/dllWorkspaceAcceptance.js',
  ]);
  for (const path of dllUpscaleUploadHistoricalPaths) {
    const current = readFileSync(`${root}/${path}`);
    const before = execFileSync('git', ['-C', root, 'show', `${review.baseCommit}:${path}`]);
    assert.deepEqual(preDllUpscaleUploadSource(path, current), before);
    assert.equal(preDllUpscaleUploadSource(path, current.toString()), before.toString());
    assert.ok(gestureExpressionGazeHistoricalPaths.includes(path));
    assert.notDeepEqual(preDllWritingVersionsSource(path, current), current);
    const unknown = Buffer.concat([current, Buffer.from('\n// unknown')]);
    assert.deepEqual(preDllUpscaleUploadSource(path, unknown), unknown);
    assert.deepEqual(preDllUpscaleUploadSource('unrelated/path', current), current);
  }
});
