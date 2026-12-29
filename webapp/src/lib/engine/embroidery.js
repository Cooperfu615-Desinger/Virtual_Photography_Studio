// 手動選用的日式刺繡。袖子款式需要有袖子的上衣，側邊款式沿褲管側縫，裙裝沒有。
const SLEEVELESS_TOPS = new Set([
  '棉質細肩背心', '絲質細肩帶上衣', '削肩針織上衣', '坦克背心', '短版針織背心', '短版蕾絲背心', '平口上衣',
  '短版吊帶背心', '比基尼上身', '蕾絲胸罩', '運動型內衣', '掛脖上衣', '針織背心', 'X形胸貼',
  '小三角細繩比基尼上身', '創可貼造型胸貼', '馬甲上衣',
]);
const baseId = item => String(item?.id ?? '').replace(/:[ab]$/, '');

export const embroideryPlacement = item => /:embroidery-(sleeve|side)-/.exec(baseId(item))?.[1] ?? '';

export function embroideryFits(pattern, garment) {
  const placement = embroideryPlacement(pattern);
  if (!placement || !garment) return true;
  if (placement === 'side') return !garment.id?.includes('wardrobe:裙裝-skirts:');
  return !SLEEVELESS_TOPS.has(garment.zh);
}

export function withoutUnfitEmbroidery(wardrobe, slots) {
  const unfit = new Set();
  for (const role of ['', 'A', 'B']) {
    for (const [pattern, garment] of [
      [slots[`topPattern${role}`], slots[`top${role}`]],
      [slots[`bottomPattern${role}`], slots[`skirt${role}`] ?? slots[`pants${role}`]],
    ]) if (pattern && !embroideryFits(pattern, garment)) unfit.add(pattern);
  }
  return unfit.size ? wardrobe.filter(item => !unfit.has(item)) : wardrobe;
}
