// Repeatable local comparison. No network, provider calls, storage or runtime IDs.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls } from '../webapp/src/lib/engine.js';
import { buildPage1GenerationPromptCards } from '../webapp/src/lib/page1PromptOutputs.js';
import { createPromptAuditPlan } from './validate_prompt_logic.mjs';

const controls = getLockControls();
const neutrals = createEmptyLocks();
for (const control of controls) {
  const none = control.options?.find(item => ['全無', '無額外表情'].includes(item.zh));
  if (none) neutrals[control.key] = none.id;
}
export const wardrobeAngles = ['正面 0 度', '左前 45 度', '左側 90 度', '左後 135 度',
  '背面 180 度', '右後 225 度', '右側 270 度', '右前 315 度'];
const jacket = (outerwearId, outerwearOpeningId) => ({
  outerwearId, outerwearOpeningId, outerwearFitId: '合身', outerwearStylingId: '正常穿著',
});
export const wardrobeExamples = {
  punk: { ...jacket('龐克風皮衣', '拉鏈拉一半'), topPatternId: '胸前卡通塗鴉印花' },
  shirt: { topId: '襯衫' },
  blazer: jacket('西裝外套', '扣子扣一半'),
  denim: { ...jacket('丹寧外套', '敞開穿'), waistAccessoryId: '寬版皮革腰帶' },
  hoodie: jacket('連帽外套', '全扣上／全拉上'),
  print: { topPatternId: '胸前龐克塗鴉印花' },
  belt: { waistAccessoryId: '鉚釘皮革腰帶' },
  jeans: { topId: '棉質細肩背心', pantsId: '直筒牛仔褲' },
};

export function wardrobeLocks(fields, overrides = {}) {
  const locks = { ...neutrals, subjectCount: '1' };
  for (const [key, zh] of Object.entries({
    framingId: '全身鏡頭 (Full Body Shot)', angleId: '平視高度鏡頭',
    topId: '短袖上衣', pantsId: '直筒牛仔褲', ...fields,
  })) {
    const option = controls.find(c => c.key === key)?.options.find(o => o.zh === zh);
    assert.ok(option, `Unresolved fixture ${key} / ${zh}`);
    locks[key] = option.id;
  }
  return { ...locks, ...overrides };
}

export function renderWardrobe(locks, seed, options = {}) {
  const seeded = createSeededRandom(seed);
  const draws = [];
  const random = () => {
    const draw = seeded();
    draws.push(draw);
    return draw;
  };
  const [prompt] = generatePrompts(1, locks, [], { ...options, random });
  const outputs = Object.fromEntries(buildPage1GenerationPromptCards(prompt).map(({ id, value }) => [id, value]));
  return { prompt, outputs, draws };
}

export function wardrobeMatrix() {
  const rows = [];
  for (const [name, garments] of Object.entries(wardrobeExamples)) {
    const seed = name === 'punk' ? 'punk-orbit-20261212' : `wardrobe-v2-${name}`;
    for (const [index, orbitId] of wardrobeAngles.entries()) {
      const locks = wardrobeLocks({ ...garments, orbitId });
      const { prompt: { selection }, outputs, draws } = renderWardrobe(locks, seed);
      assert.equal(Object.keys(outputs).length, 7);
      for (const [id, output] of Object.entries(outputs)) assert.ok(output.trim(), `${name} / ${orbitId} / ${id}`);
      for (const key of ['orbitId', 'angleId', 'topId', 'pantsId', ...Object.keys(garments)]) {
        assert.equal(selection[key], locks[key], `${name} / ${orbitId} / ${key}`);
      }
      rows.push({ name, degrees: index * 45, seed, selection, draws, outputs });
    }
  }
  return rows;
}

function digest(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

export function summarizeWardrobe(rows) {
  const byAngle = test => rows.filter(row => test(row.degrees)).map(row => row.outputs);
  return {
    shots: rows.length,
    outputs: rows.reduce((count, row) => count + Object.keys(row.outputs).length, 0),
    selections: digest(rows.map(row => row.selection)),
    randomDraws: digest(rows.map(row => row.draws)),
    front: digest(byAngle(angle => angle === 0)),
    reference: digest(rows.map(row => row.outputs['full-body-character'])),
    all: digest(byAngle(() => true)),
  };
}

// The legacy strict audit has separate, frozen output coverage. Read the public
// cards here as the UI does, so Nano and Grok Imagine are also exercised.
export function wardrobeAuditCases() {
  const rows = [];
  for (const scenario of createPromptAuditPlan(200, 'prompt-quality-baseline')) {
    const prompts = generatePrompts(scenario.count, { ...createEmptyLocks(), ...scenario.locks }, [],
      { random: createSeededRandom(scenario.seed) });
    for (const prompt of prompts) {
      const outputs = Object.fromEntries(buildPage1GenerationPromptCards(prompt).map(({ id, value }) => [id, value]));
      rows.push({ case: rows.length + 1, selection: prompt.selection, outputs });
    }
  }
  return rows;
}

export function summarizeWardrobeAudit(rows) {
  const diagnostics = { twoShoes: [], alternatives: [], peplum: [] };
  for (const { case: number, outputs } of rows) {
    const double = Object.entries(outputs).filter(([, text]) =>
      (/low-top sneakers/i.test(text) && /loafers/i.test(text))
      || (/heeled sandals/i.test(text) && /lace-up boots/i.test(text)));
    if (double.length) diagnostics.twoShoes.push([number, double.map(([id]) => id)]);
    if (/skirt or trousers/i.test(outputs.gpt) && /skirt, (?:and )?trousers/i.test(outputs.ai)) {
      diagnostics.alternatives.push(number);
    }
    if (/skirt-like peplum hem/i.test(outputs.gpt) && /\bskirt\b/i.test(outputs.ai)) {
      diagnostics.peplum.push(number);
    }
  }
  return { shots: rows.length, outputs: rows.reduce((n, row) => n + Object.keys(row.outputs).length, 0),
    selections: digest(rows.map(row => row.selection)), diagnostics };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const audit = process.argv.includes('--audit');
  const rows = audit ? wardrobeAuditCases() : wardrobeMatrix();
  const summary = audit ? summarizeWardrobeAudit(rows) : summarizeWardrobe(rows);
  console.log(JSON.stringify(process.argv.includes('--rows') ? rows : summary, null, 2));
}
