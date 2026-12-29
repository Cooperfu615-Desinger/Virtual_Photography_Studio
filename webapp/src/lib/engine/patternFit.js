// 圖案與衣物的搭配限制。放不上的圖案不寫進 Prompt，選擇保留。
const SLEEVELESS_TOPS = new Set([
  '棉質細肩背心', '絲質細肩帶上衣', '削肩針織上衣', '坦克背心', '短版針織背心', '短版蕾絲背心', '平口上衣',
  '短版吊帶背心', '比基尼上身', '蕾絲胸罩', '運動型內衣', '掛脖上衣', '針織背心', 'X形胸貼',
  '小三角細繩比基尼上身', '創可貼造型胸貼', '馬甲上衣', '高領連身上衣',
]);
// 布料只蓋住很小面積，任何上身圖案都放不上。
const MICRO_TOPS = new Set(['X形胸貼', '創可貼造型胸貼', '小三角細繩比基尼上身']);
// 可做滿版與條紋，放不下胸前大圖。
const BRA_TOPS = new Set(['蕾絲胸罩', '比基尼上身']);
// 沒有下襬，也沒有褲管。
const BRIEFS = new Set(['棉質低腰三角褲', '蕾絲丁字褲', '比基尼下身', '窄前片細繩蕾絲丁字褲', '窄前片細繩比基尼下身']);
// 有下襬，但褲管到不了腳踝。
const SHORT_PANTS = new Set([
  '牛仔短褲', '超短運動短褲', '真理褲', '韻律緊身短褲', '皮革短褲', '短褲', '乳膠短褲', '丹寧吊帶短褲', '工裝短褲', '七分褲',
]);
const baseId = item => String(item?.id ?? '').replace(/:[ab]$/, '');

export const embroideryPlacement = item => /:embroidery-(sleeve|side|hem)-/.exec(baseId(item))?.[1] ?? '';

// 回傳放不上的原因代碼；放得上回傳空字串。
export function patternUnfitReason(pattern, garment) {
  if (!pattern || !garment) return '';
  const id = baseId(pattern);
  const placement = embroideryPlacement(pattern);
  if (id.includes('wardrobe:上身圖案-')) {
    if (MICRO_TOPS.has(garment.zh)) return 'micro-top';
    if (BRA_TOPS.has(garment.zh) && pattern.zh?.startsWith('胸前')) return 'chest-print';
    if (placement === 'sleeve' && SLEEVELESS_TOPS.has(garment.zh)) return 'sleeveless';
  }
  if (id.includes('wardrobe:下身圖案-')) {
    if (placement === 'side' && (garment.id?.includes('wardrobe:裙裝-skirts:')
      || BRIEFS.has(garment.zh) || SHORT_PANTS.has(garment.zh))) return 'no-trouser-leg';
    if (placement === 'hem' && BRIEFS.has(garment.zh)) return 'no-hem';
  }
  return '';
}

export function withoutUnfitPatterns(wardrobe, slots) {
  const unfit = new Set();
  for (const role of ['', 'A', 'B']) {
    for (const [pattern, garment] of [
      [slots[`topPattern${role}`], slots[`top${role}`]],
      [slots[`bottomPattern${role}`], slots[`skirt${role}`] ?? slots[`pants${role}`]],
    ]) if (pattern && patternUnfitReason(pattern, garment)) unfit.add(pattern);
  }
  return unfit.size ? wardrobe.filter(item => !unfit.has(item)) : wardrobe;
}
