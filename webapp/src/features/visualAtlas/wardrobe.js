// Scope shared galleries to each original field. Presets also carry legacy
// dress IDs for restore; those belong to the separate dress picker.
export const wardrobe = {
  specialOutfit:'特殊穿搭', outfitPreset:'套裝', dress:'連身', skirt:'裙裝', pants:'褲裝'
};

export function available(kind,o) {
  if (kind==='outfitPreset') return o.zh.startsWith('套裝：');
  if (kind==='dress') return o.zh.startsWith('連身：');
  if (kind==='specialOutfit') return !!o.meta?.referenceImage;
  return true;
}

const categories = {
  skirt:[['長裙',/長裙/],['短裙',/短裙|迷你/]],
  pants:[['牛仔',/牛仔/],['短褲',/短褲/],['緊身',/緊身|貼身/],['寬褲',/寬褲|寬管/]],
  dress:[['短版',/短版/],['長版',/長版/]],
  outfitPreset:[['制服',/制服|水手/],['運動',/運動|球衣/],['泳裝',/泳裝|比基尼/],['乳膠',/乳膠/]],
  specialOutfit:[['膠帶',/膠帶/],['薄紗',/薄紗|透紗/],['束帶',/束帶/],['蕾絲',/蕾絲/]]
};
export function garment(kind,option) {
  const image = option.meta?.referenceImage;
  const group = categories[kind]?.find(([,pattern]) => pattern.test(option.zh))?.[0] || '其他';
  return {...option,group,image,code:image?.split('/').at(-1).split('_')[0]};
}
