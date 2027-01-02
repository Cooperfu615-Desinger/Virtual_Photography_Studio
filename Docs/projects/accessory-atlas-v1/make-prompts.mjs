// 「走路」與 12 項配件互動的示意圖字句。用法:node Docs/projects/accessory-atlas-v1/make-prompts.mjs
import fs from 'node:fs';
const WHO = 'Studio catalog reference photo of the same adult woman as in the reference images: same face, same brown shoulder-length hair with bangs, same black thin-strap camisole, same black shorts with white trim, barefoot. Seamless light grey studio backdrop, soft even light, photorealistic. Only one person, no text.';
const HALF = 'Square framing from the top of her head to mid-thigh, front view, the object and hands clearly visible.';
const FULL = 'Square framing, full body from head to feet, front view, the object and hands clearly visible.';
const items = [
  ['specified-walking', '走路', 'Full body from head to feet, front view. She walks toward the viewer mid-step, one foot forward, the other heel lifted, both arms swinging loosely.', '3:4'],
  ['acc-carry', '單手提包垂在身側', `${FULL} She stands relaxed, one hand carrying a black leather top-handle handbag low at her side.`],
  ['acc-strap', '手扶肩帶', `${HALF} A black leather shoulder bag hangs from one shoulder and one hand holds its strap at the shoulder.`],
  ['acc-front', '雙手提包在身前', `${FULL} She stands, both hands holding the handle of a black leather top-handle handbag in front of her thighs.`],
  ['acc-sling', '包甩在肩後', `${HALF} Her raised fist grips the top strap of a black backpack above her shoulder, and the backpack hangs down behind her back.`],
  ['acc-lap', '抱包在腿上', `${FULL} She sits on a low stool with her knees together. A black leather bag rests on top of her thighs, and both of her arms wrap around it, hugging it against her stomach.`],
  ['acc-floor', '包放在腳邊', `${FULL} She squats naturally, and a black leather handbag is set down on the floor beside her feet. Her hands rest on her knees, not touching the bag.`],
  ['acc-glasses', '手拿眼鏡', `${HALF} Her eyes are uncovered and clearly visible. She holds folded black-framed glasses in one hand at chest height.`],
  ['acc-pushup', '眼鏡推到頭頂', `${HALF} Black-framed glasses are pushed up to rest on top of her head, her eyes clearly visible, both arms relaxed.`],
  ['acc-brim', '手扶帽簷', `${HALF} She wears a black wide-brim hat, one hand touching its brim.`],
  ['acc-hathold', '摘帽拿在身側', `${FULL} Her head is bare. One hand holds a black wide-brim hat by the brim beside her thigh.`],
  ['acc-baghat', '一手提包、一手扶帽', `${FULL} She wears a black wide-brim hat. One hand carries a black leather handbag low at her side, the other hand touches the brim of the hat.`],
  ['acc-shoulder', '滑下一邊肩膀', `${HALF} She wears an open grey tailored blazer over the camisole, slipped off one shoulder and resting at the upper arm.`],
];
const out = items.map(([id, zh, text, ratio = '1:1']) => ({ id, zh, ratio, text: `${WHO}\n${text}` }));
fs.writeFileSync(new URL('prompts.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(out.length);
