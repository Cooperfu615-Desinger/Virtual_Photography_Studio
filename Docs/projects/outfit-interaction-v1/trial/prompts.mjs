// 試圖 Prompt：產品 Z-Image 輸出＋草圖字句。node Docs/projects/outfit-interaction-v1/trial/prompts.mjs
import fs from 'node:fs';
const e = await import(new URL('../../../../webapp/src/lib/engine.js', import.meta.url));
const cs = e.getLockControls();
const opt = (k, zh) => cs.find(c => c.key === k).options.find(o => o.zh.startsWith(zh)).id;
const base = { ...e.createEmptyLocks(), subjectCount: '1' };
for (const c of cs) { const n = c.options?.find(o => o.zh === '全無'); if (n) base[c.key] = n.id; }
base.framingId = cs.find(c => c.key === 'framingId').options.find(o => /全身/.test(o.zh)).id;
base.locationId = opt('locationId', '室內：莫蘭迪灰背景');

const A = '黑色背心豹紋單車褲', B = '藍灰長外套';
const hat = 'black wide-brim felt hat', glasses = 'black rectangular sunglasses', pack = 'tan tactical backpack';
const coat = 'oversized blue-gray long coat worn open', coatName = 'oversized blue-gray long coat', bag = 'pale blue sticker-patch handbag';
const WALK = 'She walks toward the viewer mid-step, one foot forward and the other heel lifting, her free arm swinging loosely.';
// [代號, 名稱, 造型, 姿勢, 移走的原句, 新增句, 姿勢覆寫]
const cases = [
  ['01', '摘帽拿在身側', A, '自然站姿', [hat], `She has one hand holding her ${hat} by the brim beside her thigh, taken off her head.`],
  ['02', '手扶肩帶', A, '自然站姿', [pack], `She has one hand holding the strap of her ${pack} at the shoulder.`],
  ['03', '手拿眼鏡', A, '自然站姿', [glasses], `She has one hand holding her ${glasses} by one temple beside her cheek, taken off her face.`],
  ['04', '雙手提包在身前', B, '自然站姿', [bag], `She has both hands holding the handle of her ${bag} in front of her thighs.`],
  ['05', '外套滑下一邊肩膀', B, '自然站姿', [coat], `She has her ${coatName} slipped off one shoulder, resting at the upper arm.`],
  ['06', '脫下外套甩在肩後', B, '自然站姿', [coat], `She has her ${coatName} taken off and slung over one shoulder, held by one hand at the collar.`],
  ['07', '走路提包', B, '自然站姿', [bag], `She has one hand carrying her ${bag} low at her side.`, WALK],
  ['08', '抱包在腿上', B, '自然坐姿', [bag], `She has both arms wrapped around her ${bag} resting on her lap.`],
  ['09', '回眸包甩肩後', A, '回眸看鏡頭', [pack], `She has one hand holding her ${pack} slung back over her shoulder.`, null, ['both arms hanging naturally at her sides', 'her free arm hanging naturally at her side']],
  ['10', '一手提包一手扶帽', A, '自然站姿', [pack], `She has one hand carrying her ${pack} low at her side, the other hand touching the brim of her ${hat}.`],
];
const out = cases.map(([code, zh, outfit, action, moved, added, override, swap]) => {
  const locks = { ...base, specialOutfitId: opt('specialOutfitId', outfit), specifiedActionId: opt('specifiedActionId', action) };
  const source = e.generatePrompts(1, locks, [], { random: e.createSeededRandom('trial') })[0].zImagePrompt;
  const lines = source.split('\n');
  const at = lines.findIndex(line => /^She (stands|sits|holds)/.test(line));
  if (at < 0) throw new Error(code + ' 找不到姿勢句\n' + source);
  let pose = override || lines[at];
  if (swap) { if (!pose.includes(swap[0])) throw new Error(code + ' 找不到手臂子句'); pose = pose.replace(...swap); }
  lines[at] = `${pose} ${added}`;
  let text = lines.join('\n');
  for (const part of moved) {
    const pattern = new RegExp(`(?<=She wears [^\\n]*)${part}, `, 'i');
    if (!pattern.test(text)) throw new Error(code + ' 找不到 ' + part);
    text = text.replace(pattern, '');
  }
  return { code, zh, text };
});
fs.writeFileSync(new URL('prompts.json', import.meta.url), JSON.stringify(out, null, 2));
for (const c of out) console.log(`\n=== ${c.code} ${c.zh} (${c.text.length})\n${c.code === '01' || c.code === '09' || c.code === '08' || c.code === '04' ? c.text : ''}`);
