import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls } from '../../lib/engine.js';
import { applyWritingVersions, WRITING_VERSIONS } from '../../lib/promptWritingVersions.js';
import { getGrokImagineResult } from '../../lib/grokImagineResult.js';
import { buildAllNoneLocks } from './page1Selectors.js';
import { overallPalette } from './sectionEditor.js';
import { getDuoRoleSummary } from './duoEditor.js';
import { buildWorkspaceSummary } from '../../lib/page1WorkspaceSummary.js';

const controls = getLockControls();
const options = key => controls.find(c => c.key === key).options;
const concrete = key => options(key).filter(o => o.id && !['none', 'random'].includes(o.id) && o.zh !== '全無');
const empty = () => buildAllNoneLocks(controls, createEmptyLocks());
const fullBody = options('framingId').find(o => o.zh.startsWith('全身鏡頭')).id;
const generate = locks => generatePrompts(1, locks, [], { random: createSeededRandom('special-no-palette') })[0];
const texts = p => JSON.stringify([
  p.grokPrompt, p.zImagePrompt, p.midjourneyPrompt, p.nanoBananaPrompt, p.extraPrompts, getGrokImagineResult(p),
  ...Object.entries(WRITING_VERSIONS).flatMap(([id, versions]) => versions.map(([v]) => {
    const q = applyWritingVersions(p, { [id]: v });
    return [q.zImagePrompt, q.midjourneyPrompt, getGrokImagineResult(q)];
  })),
]);

test('特殊穿搭：任何完整造型色系的輸出都與不選色相同', () => {
  for (const outfit of concrete('specialOutfitId')) {
    const locks = { ...empty(), subjectCount: '1', framingId: fullBody, specialOutfitId: outfit.id };
    const plain = texts(generate({ ...locks, completeLookPaletteId: 'none' }));
    for (const palette of concrete('completeLookPaletteId')) {
      assert.equal(texts(generate({ ...locks, completeLookPaletteId: palette.id })), plain, outfit.id + palette.id);
    }
  }
});

test('特殊穿搭不提供色系欄，連身仍提供', () => {
  const ctx = locks => ({ controls, role: '', locks, dedicated: '', field: key => ({ control: controls.find(c => c.key === key), value: locks[key], disabled: false }) });
  assert.equal(overallPalette(ctx({ ...empty(), specialOutfitId: concrete('specialOutfitId')[0].id })), null);
  assert.equal(overallPalette(ctx({ ...empty(), dressId: concrete('dressId')[0].id })), 'completeLookPaletteId');
});

test('摘要不列特殊穿搭沒有生效的色系名', () => {
  const outfit = concrete('specialOutfitId')[0];
  const palette = concrete('completeLookPaletteId').find(o => o.zh === '深藍丹寧');
  const single = { ...empty(), subjectCount: '1', specialOutfitId: outfit.id, completeLookPaletteId: palette.id };
  assert.doesNotMatch(JSON.stringify(buildWorkspaceSummary(single, controls)), new RegExp(palette.zh));
  const duo = { ...empty(), subjectCount: '2', specialOutfitAId: concrete('specialOutfitAId')[0].id, completeLookPaletteAId: palette.id };
  assert.doesNotMatch(JSON.stringify(buildWorkspaceSummary(duo, controls)), new RegExp(palette.zh));
  assert.doesNotMatch(getDuoRoleSummary('wardrobe', 'A', duo, controls), new RegExp(palette.zh));
  const dress = { ...empty(), subjectCount: '1', dressId: concrete('dressId')[0].id, completeLookPaletteId: palette.id };
  assert.match(JSON.stringify(buildWorkspaceSummary(dress, controls)), new RegExp(palette.zh));
});
