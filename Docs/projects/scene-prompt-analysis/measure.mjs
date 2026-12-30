// 場景建模 Prompt 量測。執行：cd webapp && node ../Docs/projects/scene-prompt-analysis/measure.mjs
// 抽樣方式：換地點＋換拍法（拍法欄位全填），天氣／季節／人潮各 50% 加入，50% 放預設人物並換瞬間。固定種子。
import { fileURLToPath } from 'node:url';
import { createServer } from '../../../webapp/node_modules/vite/dist/node/index.js';

const root = fileURLToPath(new URL('../../../webapp', import.meta.url));
const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const W = await vite.ssrLoadModule('/src/lib/page3WorldScene.js');
const E = await vite.ssrLoadModule('/src/features/page3/sceneEditor.js');
const build = [W.buildPage3WorldScenePrompt, W.buildPage3WorldSceneCinematicPrompt, W.buildPage3WorldSceneWorldPrompt];
const options = W.PAGE3_WORLD_SCENE_FIELD_OPTIONS;
const places = [...W.WORLD_SCENE_LOCATIONS, ...W.SPECIAL_SCENE_LOCATIONS];
const styles = options.photographerStyle.filter(o => o.id && o.zh !== '全無');
const empty = W.createEmptyPage3WorldSceneProfile;

let seed = 42;
const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const N = 5000;
const count = {};
const inc = key => { count[key] = (count[key] || 0) + 1; };
const lengths = [[], [], []];
const same = [[], []];
const personAt = [];
const sentences = text => text.split(/(?<=\.)\s+/);

for (let i = 0; i < N; i += 1) {
  let scene = E.randomizeShot(E.randomizeLocation({ profile: empty(), pins: [] }, random), random);
  const extra = { ...scene.profile };
  for (const key of ['weather', 'season', 'crowd']) {
    if (random() >= 0.5) continue;
    const fit = E.sceneOptions(extra, key).filter(o => !E.sceneConflict(extra, key, o.id));
    if (fit.length) extra[key] = fit[Math.floor(random() * fit.length)].id;
  }
  scene = { profile: extra, pins: [] };
  const hasPerson = random() < 0.5;
  if (hasPerson) scene = E.randomizeMoment(E.setScenePerson(scene, { source: 'default' }), random);
  inc(hasPerson ? '有人物' : '無人物');

  const p = scene.profile;
  const out = build.map(fn => fn(p));
  const text = out[0];
  out.forEach((t, j) => lengths[j].push(t.split(/\s+/).length));
  const first = sentences(text);
  [1, 2].forEach(j => same[j - 1].push(first.filter(s => sentences(out[j]).includes(s)).length / first.length));
  if (hasPerson) personAt.push(text.slice(0, text.indexOf('A 20-year')).split(/\s+/).length - 1);

  const style = styles.find(o => o.id === p.photographerStyle)?.en.toLowerCase() || '';
  const light = options.ambientLight.find(o => o.id === p.ambientLight)?.en.toLowerCase() || '';
  const place = places.find(l => l.id === (p.specialLocation || p.worldLocation));
  const name = place.locationName.toLowerCase();

  if (/\b(no|avoid)\b/i.test(text)) inc('含 no／avoid 否定句');
  if (!hasPerson && /portrait/.test(style)) inc('無人物但風格句寫 portrait');
  if (/no deliberate portrait subject/i.test(text) && /portrait/.test(style)) inc('同時寫 portrait 與 no deliberate portrait subject');
  if (/nocturnal|night/.test(style) && /morning|midday|golden|sunrise|daylight|afternoon/.test(light)) inc('夜景風格配白天光');
  if (/daylight|sunlit|summer light|natural.light|overcast/.test(style) && /night|neon|fluorescent|tungsten|stage|blue.hour/.test(light)) inc('日光風格配夜間或人工光');
  if (place.landmarkCues.some(cue => cue.toLowerCase().includes(name) || name.includes(cue.toLowerCase()))) inc('地點名與地標線索互相包含');
  if (/^special-ruins-(school|hospital|hotel)$/.test(p.specialLocation)) {
    inc('室內廢墟（學校、醫院、旅館）');
    if (/road markings|slice of sky|storefront|shop lights/i.test(text)) inc('室內廢墟寫出街道或天空取景');
  }
  if (text.includes('Within the chosen place, the composition may')) inc('自由取景長句');
  if (p.cameraSystem === 'drone-camera' && /^(24|28|35|50|85|135)mm/.test(p.focalViewpoint)) inc('空拍機配地面焦段');
}

const middle = list => [...list].sort((a, b) => a - b)[list.length >> 1];
const spread = list => ({ min: Math.min(...list), p50: middle(list), max: Math.max(...list) });
console.log({ N, 地點: [W.WORLD_SCENE_LOCATIONS.length, W.SPECIAL_SCENE_LOCATIONS.length], 風格數: styles.length,
  風格寫portrait: styles.filter(o => /portrait/i.test(o.en)).length });
console.log('字數', { scene: spread(lengths[0]), cinematic: spread(lengths[1]), world: spread(lengths[2]) });
console.log('與 Scene 版同句比例（中位數）', { cinematic: middle(same[0]), world: middle(same[1]) });
console.log('人物句前的字數（中位數）', middle(personAt));
console.log(count);

const shibuya = { ...empty(), worldLocation: 'tokyo-shibuya-scramble-crossing', person: { source: 'default' } };
const warn = extra => E.sceneWarnings({ ...shibuya, ...extra }).map(w => w.text);
console.log('提醒檢查', {
  高視角配胸上近身: warn({ sceneMode: 'aerial-high-view', personDistance: 'close' }),
  空拍機配35mm: warn({ cameraSystem: 'drone-camera', focalViewpoint: '35mm-classic' }),
  夜景風格配晨光: warn({ photographerStyle: styles.at(-1).id, ambientLight: 'clear-morning' }),
});
await vite.close();
