// 第二批試圖:直接用產品引擎的 Z-Image 輸出。node Docs/projects/outfit-interaction-v1/trial/prompts-r2.mjs
// 紀錄用:11、15 的互動(acc-elbow、acc-coatopen)試圖後已移除,當時輸出見 prompts-r2.json;勿重跑覆蓋。
import fs from 'node:fs';
const e = await import(new URL('../../../../webapp/src/lib/engine.js', import.meta.url));
const cs = e.getLockControls();
const opt = (k, zh) => cs.find(c => c.key === k).options.find(o => o.zh.startsWith(zh)).id;
const base = { ...e.createEmptyLocks(), subjectCount: '1' };
for (const c of cs) { const n = c.options?.find(o => o.zh === '全無'); if (n) base[c.key] = n.id; }
base.framingId = cs.find(c => c.key === 'framingId').options.find(o => /全身/.test(o.zh)).id;
base.locationId = opt('locationId', '室內：莫蘭迪灰背景');
const A = '黑色背心豹紋單車褲', B = '藍灰長外套';
const cases = [
  ['11', '手肘撐在包上', B, 'specified-sitting-natural', 'acc-elbow'],
  ['12', '包放在腳邊', A, 'specified-squatting-natural', 'acc-floor'],
  ['13', '眼鏡推到頭頂', B, 'specified-standing-natural', 'acc-pushup'],
  ['14', '手扶帽簷', A, 'specified-standing-natural', 'acc-brim'],
  ['15', '雙手拉開衣襟', B, 'specified-standing-natural', 'acc-coatopen'],
  ['16', '抱包在腿上', B, 'specified-sitting-natural', 'acc-lap'],
  ['17', '手提包甩在肩後', B, 'specified-standing-natural', 'acc-sling'],
];
const out = cases.map(([code, zh, outfit, specifiedActionId, accessoryPose]) => {
  const prompt = e.generatePrompts(1, { ...base, specialOutfitId: opt('specialOutfitId', outfit), specifiedActionId, accessoryPose },
    [], { random: e.createSeededRandom('trial') })[0];
  return { code, zh, text: prompt.zImagePrompt };
});
fs.writeFileSync(new URL('prompts-r2.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
for (const c of out) console.log(`\n=== ${c.code} ${c.zh} (${c.text.length})\n${c.text.split('\n').filter(l => /She |Her |Full-body/.test(l)).join('\n')}`);
