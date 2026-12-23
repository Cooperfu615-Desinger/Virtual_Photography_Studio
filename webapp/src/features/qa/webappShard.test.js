import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { completeTestFiles, parseShard, planShards } from '../../../../scripts/run_webapp_shard.mjs';
import { HISTORICAL_SCENE_MATRIX_AGGREGATOR, HISTORICAL_SCENE_MATRIX_FILES, SEATING_MATRIX_FILES } from '../../../../scripts/run_webapp_tests.mjs';

const read = path => readFileSync(new URL('../../../../' + path, import.meta.url), 'utf8');

test('shards partition the complete npm test selection without loss or repetition', () => {
  const files = completeTestFiles();
  const list = directory => readdirSync(new URL('../../../' + directory, import.meta.url), { withFileTypes: true });
  const expected = [
    ...['src/lib', 'src/lib/engine', ...list('src/features').filter(item => item.isDirectory()).map(item => 'src/features/' + item.name)]
      .flatMap(directory => list(directory).filter(item => item.name.endsWith('.test.js')).map(item => directory + '/' + item.name)),
  ].sort();
  assert.deepEqual(files, expected);
  for (const total of [1, 2, 4, 7]) assert.deepEqual(planShards(files, total).flat().sort(), files, String(total));
});

test('shared fixture groups are never split and unlisted tests are still assigned', () => {
  const files = [...completeTestFiles(), 'src/lib/brandNew.test.js'];
  const shards = planShards(files, 4);
  for (const group of [[...HISTORICAL_SCENE_MATRIX_FILES, HISTORICAL_SCENE_MATRIX_AGGREGATOR], SEATING_MATRIX_FILES]) {
    assert.equal(shards.filter(shard => group.some(file => shard.includes(file))).length, 1);
    assert.ok(shards.some(shard => group.every(file => shard.includes(file))));
  }
  assert.equal(shards.flat().filter(file => file.endsWith('brandNew.test.js')).length, 1);
});

test('invalid shard requests fail instead of silently testing less', () => {
  for (const value of ['', '0/4', '5/4', '1', '1/0', '1/4/2', undefined]) assert.throws(() => parseShard(value));
  assert.throws(() => planShards(['a.test.js'], 2), /More shards/);
});

test('both workflows run every shard of the same total', () => {
  for (const path of ['.github/workflows/deploy.yml', '.github/workflows/daily-validation.yml']) {
    const text = read(path);
    assert.match(text, /\n {8}shard: \[1, 2, 3, 4\]\n/, path);
    assert.match(text, /run_webapp_shard\.mjs \$\{\{ matrix\.shard \}\}\/4\n/, path);
  }
});
