// Test-only exact inverse for the reviewed third posture-projection batch.
import { restoreRetiredPresentation } from './presentationReplay.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import review from './poseUpperBodyStateBatch3History.json' with { type: 'json' };
import { aloofCatsHistoricalPaths, preAloofCatsSource } from './aloofCatsHistoricalReplay.mjs';

const hash = source => createHash('sha256').update(source).digest('hex');
export const poseUpperBodyStateBatch3HistoricalPaths = [...new Set([...aloofCatsHistoricalPaths, ...review.files.map(file => file.path)])];

export function prePoseUpperBodyStateBatch3Source(path, source) {
  source = preAloofCatsSource(path, source);
  const file = review.files.find(item => item.path === path);
  if (!file || hash(source) !== file.afterHash) return source;
  const lines = source.toString().match(/[^\n]*\n|[^\n]+$/g) || [];
  for (const { line, after, before } of [...file.edits].reverse()) {
    assert.deepEqual(lines.slice(line, line + after.length), after, path);
    lines.splice(line, after.length, ...before);
  }
  const original = lines.join('');
  assert.equal(hash(original), file.beforeHash, path);
  return Buffer.isBuffer(source) ? Buffer.from(original) : original;
}

/** The unchanged second-batch assertions run against their approved runtime. */
export function openPrePoseUpperBodyStateBatch3Runtime() {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const directory = mkdtempSync(join(tmpdir(), 'vps-posture-batch2-'));
  try {
    mkdirSync(join(directory, 'webapp'));
    cpSync(join(root, 'webapp/src'), join(directory, 'webapp/src'), { recursive: true });
    cpSync(join(root, 'webapp/package.json'), join(directory, 'webapp/package.json'));
    symlinkSync(join(root, 'webapp/node_modules'), join(directory, 'webapp/node_modules'), 'dir');
    for (const batch of [1, 2]) {
      const evidence = `Docs/reports/pose-upper-body-state-batch${batch}-2026-11-12`;
      mkdirSync(join(directory, evidence), { recursive: true });
      for (const file of ['before.json.gz', 'baseline-revision.json.gz']) {
        cpSync(join(root, evidence, file), join(directory, evidence, file));
      }
    }
    restoreRetiredPresentation(directory, poseUpperBodyStateBatch3HistoricalPaths);
    for (const path of poseUpperBodyStateBatch3HistoricalPaths.filter(path => path.startsWith('webapp/'))) {
      const target = join(directory, path);
      const source = readFileSync(target);
      const original = prePoseUpperBodyStateBatch3Source(path, source);
      assert.notEqual(original, source, `${path}: reviewed third-batch bytes required`);
      writeFileSync(target, original);
    }
    return { directory, cleanup: () => rmSync(directory, { recursive: true, force: true }) };
  } catch (error) {
    rmSync(directory, { recursive: true, force: true });
    throw error;
  }
}
