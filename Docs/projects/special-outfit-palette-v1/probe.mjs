// 唯讀探測：特殊穿搭 × 完整造型色系在各公開輸出實際寫出什麼。
// 用法（repo 根目錄）：node Docs/projects/special-outfit-palette-v1/probe.mjs [--show <中文名關鍵字> <色系 id>]
// 指定其他版本的引擎：ENGINE_ROOT=/path/to/webapp/src node …/probe.mjs
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const src = process.env.ENGINE_ROOT || resolve(repo, 'webapp/src');
const load = path => import(pathToFileURL(resolve(src, path)).href);
const engine = await load('lib/engine.js');
const { applyWritingVersions, WRITING_VERSIONS } = await load('lib/promptWritingVersions.js');
const { getGrokImagineResult } = await load('lib/grokImagineResult.js');
const { buildAllNoneLocks } = await load('features/page1/page1Selectors.js');

const controls = engine.getLockControls();
const options = key => controls.find(c => c.key === key).options;
const real = key => options(key).filter(o => o.id && !['none', 'random'].includes(o.id) && o.zh !== '全無');
const outfits = real('specialOutfitId');
const palettes = real('completeLookPaletteId');
const framing = name => options('framingId').find(o => o.zh.startsWith(name)).id;
const empty = buildAllNoneLocks(controls, engine.createEmptyLocks());

function outputs(locks) {
  const p = engine.generatePrompts(1, locks, [], { random: engine.createSeededRandom('special-palette-probe') })[0];
  const extra = (q, id) => q.extraPrompts.find(e => e.id === id)?.text || '';
  const version = (id, v) => applyWritingVersions(p, { [id]: v });
  const out = { 'Gpt': p.grokPrompt };
  for (const [v, label] of WRITING_VERSIONS.grok) out[`Z-Image ${v} ${label}`] = version('grok', v).zImagePrompt;
  for (const [v, label] of WRITING_VERSIONS.ai) out[`MJ ${v} ${label}`] = version('ai', v).midjourneyPrompt;
  out['Nano Banana 2.1'] = p.nanoBananaPrompt || '';
  for (const [v, label] of WRITING_VERSIONS['grok-imagine']) out[`Grok Imagine ${v} ${label}`] = getGrokImagineResult(version('grok-imagine', v));
  out['胸上特寫照'] = extra(p, 'chest-up-portrait');
  out['全身角色照'] = extra(p, 'full-body-character');
  return out;
}

const single = (outfit, palette, frame = '全身鏡頭') => ({
  ...empty, subjectCount: '1', framingId: framing(frame), specialOutfitId: outfit, completeLookPaletteId: palette,
});

const show = process.argv.indexOf('--show');
if (show > 0) {
  const outfit = outfits.find(o => o.zh.includes(process.argv[show + 1]));
  const palette = process.argv[show + 2] || 'yellow-orange-bright';
  console.log(`# ${outfit.zh} × ${palette}\n原句：${outfit.en}\n`);
  for (const [name, text] of Object.entries(outputs(single(outfit.id, palette)))) console.log(`===== ${name}\n${text}\n`);
  process.exit(0);
}

// ---- 1. 各輸出是否寫出色系 ----
// 色系在不同輸出被改寫成不同字串；以「同 seed、只差色系」的前後差異判定。
const paletteMark = /palette/i;
function matrix(label, build, outfitList) {
  const stats = new Map();
  for (const outfit of outfitList) {
    const base = outputs(build(outfit.id, 'none'));
    for (const palette of palettes) {
      const next = outputs(build(outfit.id, palette.id));
      for (const [name, text] of Object.entries(next)) {
        const row = stats.get(name) || { total: 0, empty: 0, changed: 0, mention: 0, outfits: new Set() };
        row.total++;
        if (!text) row.empty++;
        if (text !== base[name]) { row.changed++; row.outfits.add(outfit.id); }
        if (paletteMark.test(text)) row.mention++;
        stats.set(name, row);
      }
    }
  }
  console.log(`\n## ${label}（${outfitList.length} 款 × ${palettes.length} 色系）`);
  console.log('| 公開輸出 | 有寫色系的組合 | 受影響款數 | 空輸出 |');
  console.log('| --- | --- | --- | --- |');
  for (const [name, r] of stats) {
    if (r.changed !== r.mention) console.log(`（警告：${name} 差異 ${r.changed} 與含 palette 字樣 ${r.mention} 不一致）`);
    console.log(`| ${name} | ${r.changed}/${r.total} | ${r.outfits.size}/${outfitList.length} | ${r.empty} |`);
  }
}
matrix('單人全身鏡頭', (o, p) => single(o, p), outfits);
matrix('單人胸上特寫景別', (o, p) => single(o, p, '胸上特寫'), outfits);
const rolesB = real('specialOutfitBId');
matrix('雙人，人物 1 穿特殊穿搭＋色系、人物 2 另一款不選色', (o, p) => ({
  ...empty, subjectCount: '2', framingId: framing('全身鏡頭'),
  specialOutfitAId: o, completeLookPaletteAId: p, specialOutfitBId: rolesB[0].id,
}), outfits);

// ---- 2. 原句寫死的顏色（詞表判定，屬啟發式） ----
const NEUTRAL = ['black', 'white', 'off-white', 'gray', 'grey', 'charcoal', 'ivory', 'cream'];
const EARTH = ['beige', 'tan', 'nude', 'brown', 'camel', 'coffee'];
const HUE = ['red', 'pink', 'rose', 'burgundy', 'orange', 'rust', 'yellow', 'mustard', 'amber', 'green', 'olive', 'sage', 'mint', 'lime', 'teal', 'aqua', 'blue', 'navy', 'cobalt', 'turquoise', 'indigo', 'purple', 'lavender', 'multicolor', 'tie-dye', 'rainbow'];
const METAL = ['gold', 'golden', 'silver', 'bronze', 'brass', 'champagne'];
const words = [...NEUTRAL, ...EARTH, ...HUE, ...METAL];
const colorPattern = new RegExp(`(?<![A-Za-z])(?:rose-gold|dusty-rose|${[...words].sort((a, b) => b.length - a.length).join('|')})(?![\\w])`, 'gi');
const FAMILY = {
  'black-white-cool': ['black', 'white', 'off-white', 'gray', 'grey', 'charcoal'],
  'black-red-street': ['black', 'red', 'burgundy'],
  'deep-denim': ['indigo', 'blue', 'navy'],
  'cream-neutral': ['cream', 'ivory', 'off-white', 'white', 'beige', 'nude'],
  'pink-sweet-cool': ['pink', 'rose', 'dusty-rose', 'black'],
  'brown-vintage': ['brown', 'camel', 'tan', 'beige', 'coffee'],
  'silver-metallic': ['silver', 'gray', 'grey', 'charcoal'],
  'green-utility': ['green', 'olive', 'sage', 'gray', 'grey'],
  'yellow-orange-bright': ['yellow', 'orange', 'mustard', 'amber', 'rust'],
};
const rows = outfits.map(o => {
  // 髮色與髮型句不是衣物顏色。
  const fragments = o.en.replace(/^complete outfit:\s*/i, '').split(/,\s*|\.\s+/)
    // 髮型句常接著帽子或頭巾（… hair under a black knit beanie），只去掉髮型那半段。
    .map(f => {
      if (!/\bhair\b(?! (?:claw )?clips?)|\bbob\b|\bbangs\b|\bbraid\b/i.test(f)) return f;
      return f.match(/\b(?:under|tucked under) (.*)$/i)?.[1] || f.match(/\band (small .*clips?)$/i)?.[1] || '';
    }).filter(Boolean);
  const colored = fragments.map(f => (f.match(colorPattern) || []).map(w => w.toLowerCase())).filter(x => x.length);
  const all = colored.flat();
  const garment = all.filter(w => !METAL.includes(w) && w !== 'rose-gold');
  const group = !garment.length ? '原句沒有衣物色詞'
    : garment.every(w => NEUTRAL.includes(w)) ? '只有黑白灰米'
      : garment.every(w => NEUTRAL.includes(w) || EARTH.includes(w)) ? '中性加棕卡其'
        : '含彩色';
  return { zh: o.zh, en: o.en, group, colored: colored.length, garment };
});
console.log('\n## 原句寫死顏色');
const tally = rows.reduce((m, r) => m.set(r.group, (m.get(r.group) || 0) + 1), new Map());
for (const [group, n] of tally) console.log(`- ${group}：${n} 款`);
const counts = rows.map(r => r.colored).sort((a, b) => a - b);
console.log(`- 含色詞的子句：合計 ${counts.reduce((a, b) => a + b, 0)} 段；每款中位數 ${counts[Math.floor(counts.length / 2)]}、最多 ${counts.at(-1)}`);
for (const group of ['原句沒有衣物色詞', '只有黑白灰米', '中性加棕卡其']) {
  console.log(`- ${group}名單：${rows.filter(r => r.group === group).map(r => r.zh).join('、') || '無'}`);
}
console.log('\n## 各色系：原句衣物色詞超出該色系的款數（寫出色系即自相矛盾的候選）');
console.log('| 色系 | 超出款數 |\n| --- | --- |');
for (const p of palettes) console.log(`| ${p.zh} | ${rows.filter(r => r.garment.some(w => !FAMILY[p.id].includes(w))).length}/${rows.length} |`);
// ---- 3. 主 MJ 的衣物句是否帶任何顏色（含原句寫死的顏色） ----
console.log('\n## 主 MJ 衣物句含色詞的款數（不選色系）');
const mj = new Map();
for (const o of outfits) {
  for (const [name, text] of Object.entries(outputs(single(o.id, 'none')))) {
    if (!name.startsWith('MJ')) continue;
    const sentence = text.match(/\b(?:She wears|wearing) [^.]*\./i)?.[0];
    const row = mj.get(name) || { found: 0, colored: [] };
    if (sentence) { row.found++; if (sentence.match(colorPattern)) row.colored.push(`${o.zh}（${[...new Set(sentence.match(colorPattern))].join('/')}）`); }
    mj.set(name, row);
  }
}
for (const [name, r] of mj) console.log(`- ${name}：抓到衣物句 ${r.found}/${outfits.length} 款，含色詞 ${r.colored.length} 款${r.colored.length ? '：' + r.colored.join('、') : ''}`);

console.log(`\n目錄指紋：${createHash('sha256').update(rows.map(r => r.en).join('\n')).digest('hex').slice(0, 16)}`);
