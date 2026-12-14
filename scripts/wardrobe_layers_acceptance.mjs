// Offline before/after comparison, using the actual pre-v2.1 engine.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { wardrobeLocks, wardrobeAngles, renderWardrobe } from './wardrobe_visibility_matrix.mjs';
import { buildDllWritingSources, WRITING_VERSIONS } from '../webapp/src/lib/promptWritingVersions.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const base = 'ea86a488764044163eef672bb22acd2efbfab524';
const temp = mkdtempSync(join(tmpdir(), 'vps-layer-audit-'));
const versions = (prompt, build = buildDllWritingSources) => {
  const result = {};
  for (const row of build(prompt, {})) {
    result[row.id] = row.value;
    for (const [id] of WRITING_VERSIONS[row.id]?.slice(1) ?? []) result[row.id + '/' + id] = row.writingTexts[id];
  }
  return result;
};
const summary = { base, shots: 0, texts: 0, changed: 0, draws: 0 };
try {
  const archive = execFileSync('git', ['-C', root, 'archive', base, 'webapp/src', 'webapp/package.json',
    'functions/shared', 'scripts/validate_prompt_logic.mjs', 'scripts/wardrobe_visibility_matrix.mjs'],
  { maxBuffer: 128 * 1024 * 1024 });
  execFileSync('tar', ['-xf', '-', '-C', temp], { input: archive });
  const previousWriting = await import(pathToFileURL(join(temp, 'webapp/src/lib/promptWritingVersions.js')).href);
  assert.deepEqual(previousWriting.WRITING_VERSIONS, WRITING_VERSIONS);
  const old = await import(pathToFileURL(join(temp, 'scripts/wardrobe_visibility_matrix.mjs')).href);
  for (const orbitId of wardrobeAngles) for (const framingId of ['全身鏡頭 (Full Body Shot)', '牛仔中景 (Cowboy Shot)', '中景鏡頭 (Medium Shot)']) {
    for (const outerwearStylingId of ['全無', '正常穿著', '單肩露出', '雙肩露出', '披在單肩（不穿袖）', '披在雙肩（不穿袖）']) {
      for (const topId of ['坦克背心', '襯衫', '短袖上衣', '棉質細肩背心', '平口上衣', '長版襯衫', '高領針織上衣', 'duo']) {
        const duo = topId === 'duo';
        const fields = duo ? { orbitId, framingId, outerwearAId: '龐克風皮衣', outerwearAStylingId: outerwearStylingId,
          topAId: '坦克背心', outerwearBId: '西裝外套', topBId: '襯衫' }
          : { orbitId, framingId, outerwearId: '龐克風皮衣', outerwearStylingId, topId, topColorId: '淺灰色' };
        const locks = wardrobeLocks(fields, duo ? { subjectCount: '2' } : {});
        const run = fn => fn({ ...locks }, 'wardrobe-v21', { writingVersions: true });
        const before = run(old.renderWardrobe);
        const after = run(renderWardrobe);
        assert.deepEqual(after.draws, before.draws);
        assert.deepEqual(after.prompt.selection, before.prompt.selection);
        assert.deepEqual(after.prompt.structured.Wardrobe, before.prompt.structured.Wardrobe);
        const previous = versions(before.prompt, previousWriting.buildDllWritingSources);
        const current = versions(after.prompt);
        assert.equal(Object.keys(current).length, duo ? 11 : 13);
        assert.deepEqual(Object.keys(current), Object.keys(previous));
        for (const [key, value] of Object.entries(current)) {
          const label = JSON.stringify([fields, key]);
          assert.ok(value.trim(), label);
          assert.doesNotMatch(value, /undefined|\[object Object\]|rearLayer|solid-long-sleeves/);
          if (![3, 4, 5].includes(wardrobeAngles.indexOf(orbitId)) || key.startsWith('full-body-character')
            || (!duo && (outerwearStylingId.startsWith('披') || topId === '高領針織上衣'))) {
            assert.equal(value, previous[key], label);
          }
          if (orbitId === wardrobeAngles[4] && topId === '坦克背心'
            && ['全無', '正常穿著'].includes(outerwearStylingId) && !key.startsWith('full-body-character')) {
            assert.doesNotMatch(value, /tank top|sleeveless casual fit|light grey/i, label);
          }
          summary.texts++;
          if (value !== previous[key]) summary.changed++;
        }
        summary.draws += after.draws.length;
        summary.shots++;
      }
    }
  }
  assert.equal(summary.shots, 1152);
  assert.ok(summary.changed > 0);
  console.log(JSON.stringify(summary));
} finally {
  rmSync(temp, { recursive: true, force: true });
}
