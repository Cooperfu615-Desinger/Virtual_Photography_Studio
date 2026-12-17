import { testEfficiencyHistoricalPaths, preTestEfficiencySource } from './testEfficiencyHistoricalReplay.mjs';
import { gestureExpressionGazeHistoricalPaths, preGestureExpressionGazeSource } from './gestureExpressionGazeHistoricalReplay.mjs';
// Only inverse the exact approved UI change for historical prompt replay.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { denimOverallsHistoricalPaths, preDenimOverallsSource } from './denimOverallsHistoricalReplay.mjs';
import { denimStrapHistoricalPaths, preDenimStrapSource } from './denimStrapHistoricalReplay.mjs';
const manifest = JSON.parse(readFileSync(new URL('./videoReferenceReplay.json', import.meta.url)));
const hash = value => createHash('sha256').update(value).digest('hex');
export const videoReferenceHistoricalPaths = [...new Set([...gestureExpressionGazeHistoricalPaths, ...testEfficiencyHistoricalPaths, ...denimStrapHistoricalPaths, ...denimOverallsHistoricalPaths, ...manifest.files.map(file => file.path)])];
export function preVideoReferenceSource(path, source) {
  // Reverse only the reviewed director layout before the unchanged historical chain.
  if (path === 'webapp/src/components/VideoWorkspace.jsx' &&
      hash(source) === '1fc1b8f4443154babde6ef1b920c9df82d77ed07950b3520b9aea909d8d4315b') {
    const before = execFileSync('git', ['show', '79551ab3ca11536dfed64ac771a36137f8aea036:' + path], {cwd:new URL('../../', import.meta.url)});
    assert.equal(hash(before), '15bcdaf9f4cebf2cdd9f53ef457c5d63b3957ff9f2574824b06a9748e1f95138');
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  source = preGestureExpressionGazeSource(path, source);
  source = preTestEfficiencySource(path, source);
  source = preDenimStrapSource(path, source);
  source = preDenimOverallsSource(path, source);
  const review = manifest.files.find(file => file.path === path);
  if (!review || hash(source) !== review.afterHash) return source;
  assert.equal(hash(review.beforeSource), review.beforeHash, 'Reference video inverse corrupt');
  return Buffer.isBuffer(source) ? Buffer.from(review.beforeSource) : review.beforeSource;
}
