// 補出圖驗證字句(直接用產品引擎輸出)。用法:node Docs/projects/verification-2027-01-01/make-prompts.mjs
import fs from 'node:fs';
import { buildPage3WorldScenePrompt as build } from '../../../webapp/src/lib/page3WorldScene.js';
const e = await import(new URL('../../../webapp/src/lib/engine.js', import.meta.url));
const marks = JSON.parse(fs.readFileSync(new URL('../../../webapp/src/data/outfitAccessories.json', import.meta.url)));
const cs = e.getLockControls();
const opts = k => cs.find(c => c.key === k).options;
const opt = (k, zh) => opts(k).find(o => o.zh.startsWith(zh)).id;
const base = { ...e.createEmptyLocks(), subjectCount: '1' };
for (const c of cs) { const n = c.options?.find(o => o.zh === '全無'); if (n) base[c.key] = n.id; }
base.framingId = opts('framingId').find(o => /全身/.test(o.zh)).id;
base.locationId = opt('locationId', '室內：莫蘭迪灰背景');
const entries = Object.entries(marks.outfits || marks);
const [outfitId] = entries.find(([, m]) => m.bags?.[0]?.type === 'shoulder');
const sling = e.generatePrompts(1, { ...base, specialOutfitId: outfitId, specifiedActionId: 'specified-standing-natural', accessoryPose: 'acc-sling' },
  [], { random: e.createSeededRandom('trial') })[0].zImagePrompt;
const street = { sceneMode: 'street-only', worldLocation: 'taipei-ximending-red-house-pedestrian', crowdSeed: 1 };
const person = { source: 'default' };
const out = [
  ['18-shoulder-sling', 3333, sling],
  ['S1-packed', 1111, build({ ...street, crowd: 'packed', person })],
  ['S2-far-only', 1111, build({ ...street, crowd: 'everyday', crowdPosition: 'far', person })],
  ['S3-no-person', 1111, build({ ...street, crowd: 'everyday' })],
].map(([code, seed, text]) => ({ code, seed, text }));
fs.writeFileSync(new URL('prompts.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(outfitId);
for (const c of out) console.log(`\n== ${c.code} seed ${c.seed} (${c.text.length})\n${c.text}`);
