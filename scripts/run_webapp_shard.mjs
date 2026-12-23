// CI only: run one share of the complete `npm test` selection.
//   node ../scripts/run_webapp_shard.mjs 1/4        (from webapp/)
//   node ../scripts/run_webapp_shard.mjs --list 1/4 (print the files only)
//   node ../scripts/run_webapp_shard.mjs --interface (tests an interface edit can affect)
// Every file belongs to exactly one shard. The normal runner still executes
// it, so grouping, fixtures, progress and failure codes stay unchanged.
import { spawn } from 'node:child_process';
import { globSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import {
  HISTORICAL_SCENE_MATRIX_AGGREGATOR, HISTORICAL_SCENE_MATRIX_FILES, SEATING_MATRIX_FILES,
} from './run_webapp_tests.mjs';

const webapp = fileURLToPath(new URL('../webapp/', import.meta.url));
const runner = fileURLToPath(new URL('./run_webapp_tests.mjs', import.meta.url));
// Seconds observed locally. They only balance time; an unlisted test still runs.
const weights = JSON.parse(readFileSync(new URL('./lib/testShardWeights.json', import.meta.url), 'utf8'));
// The aggregator imports its members, so they must share one runner.
const groups = [[...HISTORICAL_SCENE_MATRIX_FILES, HISTORICAL_SCENE_MATRIX_AGGREGATOR], [...SEATING_MATRIX_FILES]];

export function parseShard(text) {
  const match = /^([1-9]\d?)\/([1-9]\d?)$/.exec(text || '');
  if (!match || Number(match[1]) > Number(match[2])) throw new Error('Expected a shard such as 1/4');
  return { index: Number(match[1]), total: Number(match[2]) };
}

// `npm test` stays the only definition of the complete suite.
export function completeTestFiles(directory = webapp) {
  const [command, script, ...patterns] = JSON.parse(readFileSync(resolve(directory, 'package.json'), 'utf8')).scripts.test.split(/\s+/);
  if (command !== 'node' || script !== '../scripts/run_webapp_tests.mjs' || !patterns.length
      || patterns.some(pattern => pattern.startsWith('-'))) throw new Error('Unexpected npm test definition');
  return [...new Set(patterns.flatMap(pattern => {
    const files = globSync(pattern, { cwd: directory });
    if (!files.length) throw new Error('No tests match ' + pattern);
    return files;
  }))].sort();
}

// Engine tests never load components. The interface selection keeps every other
// test, plus the engine tests that read a component or stylesheet as text.
export function interfaceTestFiles(directory = webapp) {
  return completeTestFiles(directory).filter(file => !file.startsWith('src/lib/engine/')
    || /\.(?:jsx|css)['"`]/.test(readFileSync(resolve(directory, file), 'utf8')));
}

export function planShards(files, total, cost = weights) {
  const units = new Map();
  for (const file of files) {
    const group = groups.findIndex(members => members.includes(file));
    const id = group < 0 ? file : 'group-' + group;
    const unit = units.get(id) || { id, files: [], weight: 0 };
    unit.files.push(file);
    unit.weight += cost[file] ?? 1;
    units.set(id, unit);
  }
  const shards = Array.from({ length: total }, () => ({ weight: 0, files: [] }));
  for (const unit of [...units.values()].sort((a, b) => b.weight - a.weight || (a.id < b.id ? -1 : 1))) {
    const target = shards.reduce((least, item) => item.weight < least.weight ? item : least);
    target.weight += unit.weight;
    target.files.push(...unit.files);
  }
  if (shards.some(shard => !shard.files.length)) throw new Error('More shards than test groups');
  return shards.map(shard => shard.files.sort());
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const list = args[0] === '--list';
  if (list) args.shift();
  const request = args.shift();
  // Extra options, such as a reporter, must precede the files.
  if (args.some(option => !option.startsWith('--'))) throw new Error('Only --option=value arguments may follow the selection');
  let files;
  if (request === '--interface') files = interfaceTestFiles();
  else {
    const { index, total } = parseShard(request);
    files = planShards(completeTestFiles(), total)[index - 1];
  }
  process.stdout.write(`${request}: ${files.length} test files\n`);
  if (list) process.stdout.write(files.join('\n') + '\n');
  else {
    const child = spawn(process.execPath, [runner, ...args, ...files], { cwd: webapp, stdio: 'inherit' });
    for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => child.kill(signal));
    child.once('error', error => { process.stderr.write(error.message + '\n'); process.exitCode = 1; });
    child.once('exit', (code, signal) => { process.exitCode = code ?? (signal ? 1 : 0); });
  }
}
