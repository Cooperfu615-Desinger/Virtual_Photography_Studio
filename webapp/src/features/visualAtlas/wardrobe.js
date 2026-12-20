// Scope shared galleries to each original field. Presets also carry legacy
// dress IDs for restore; those belong to the separate dress picker.
export const wardrobe = {
  outerwear:'外套', legwear:'襪類', shoes:'鞋款', headAccessory:'頭部配件', headphones:'耳機',
  faceCovering:'口鼻配件', eyewear:'眼鏡', nosePiercing:'鼻部穿孔', lipPiercing:'唇部穿孔',
  specialOutfit:'特殊穿搭', outfitPreset:'套裝', dress:'連身', skirt:'裙裝', pants:'褲裝'
};

export function available(kind,o) {
  if (kind==='outerwear' && o.meta?.outerwear?.retired) return false;
  if (kind==='outfitPreset') return o.zh.startsWith('套裝：');
  if (kind==='dress') return o.zh.startsWith('連身：');
  if (kind==='specialOutfit') return !!o.meta?.referenceImage;
  return true;
}

const categories = {
  outerwear:[['西裝',/西裝/],['皮衣',/皮衣/],['風衣與大衣',/風衣|大衣/],['連帽',/連帽/]],
  legwear:[['絲襪',/絲襪/],['短襪',/短襪/],['長襪',/長筒|過膝/]],
  shoes:[['赤腳',/^赤腳$/],['靴子',/靴|Boots/],['高跟鞋',/高跟/],['涼鞋',/涼鞋|拖鞋/],
    ['運動鞋',/球鞋|慢跑|ADIZERO|Nike|Tiger|Samba/]],
  eyewear:[['鏡框',/框/],['眼布',/眼布/]],
  headAccessory:[['帽子',/帽/],['髮飾',/髮箍|髮夾|頭飾/]],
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

const conditionalGroups = new Set(['outerwear','legwear','shoes','head','headphones','eyewear','face']);

// Filter only the rendered fields. Randomization, restore and locks use the full group.
export function visibleWardrobeKeys(group, locks, controls, owner) {
  const [primary] = group.keys;
  if (group.id === 'dress') return owner === 'dress' ? group.keys : [primary];
  if (!conditionalGroups.has(group.id)) return group.keys;

  const id = locks[primary];
  const item = controls.find(c => c.key === primary)?.options.find(o => o.id === id);
  if (item && id && id !== 'random' && id !== 'none' && !item.random &&
      item.zh !== '全無' && id !== 'wardrobe:鞋款-shoes:赤腳:1') return group.keys;

  // Piercings are independent of the face covering.
  return group.keys.filter(key => key === primary || key === 'nosePiercingId' || key === 'lipPiercingId');
}

// One shared detail set serves both bottom selectors. Keep these decisions
// local to the editor so disclosures never change the generator's inputs.
export function garmentDetails(group, fields, locks, role, paired, managed) {
  const mainKeys = group.keys.slice(0,group.id === 'top' ? 1 : 2);
  const primary = fields.filter(c => mainKeys.includes(c.key));
  const secondary = fields.filter(c => !mainKeys.includes(c.key) &&
    !(paired && c.key === group.id + role + 'ColorId'));
  const selected = c => c.options.find(o => o.id === locks[c.key]);
  const concrete = c => {
    const item = selected(c);
    return item && item.id && item.id !== 'random' && !item.random && item.zh !== '全無';
  };
  const name = primary.find(concrete);
  const random = primary.some(c => !locks[c.key] || locks[c.key] === 'random' || selected(c)?.random);
  const mode = managed || !secondary.length ? 'hidden' : name ? 'open' : random ? 'optional' : 'hidden';
  return {primary,secondary,mode,name:name ? selected(name).zh : '',
    summary:secondary.filter(concrete).map(c => selected(c).zh).join(' / ')};
}
