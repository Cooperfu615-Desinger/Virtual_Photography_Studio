import { jewelryFields, jewelryOptions } from './jewelryOptions.js';

const roles = ['single', 'A', 'B'];
const slots = ['left','right','neck1','neck2','neck3','belt','waist','pants','navel','body'];
const sharedFields = ['metal','finish','gem','pearl','color'];

export function restoreJewelry(selection, catalog) {
  const state = structuredClone(selection.jewelry || {});
  for (const role of roles) {
    for (const item of catalog) {
      if (!item.legacyKey) continue;
      const key = item.legacyKey + (role === 'single' ? '' : role) + 'Id';
      if (selection[key] !== item.id || !item.id) continue;
      const person = state[role] ??= {};
      const targets = item.legacyKey === 'earrings' ? ['left','right'] : [item.slots[0]];
      for (const slot of targets) person[slot] ??= {id:item.id};
    }
  }
  return Object.keys(state).length ? state : undefined;
}

export function editJewelry(state, role, slot, changes) {
  if (!roles.includes(role) || !(slot === 'shared' || slots.includes(slot))) throw new RangeError('未知配戴位置');
  const person = state?.[role] || {};
  const before = person[slot] || {};
  for (const key of before.locked || []) {
    if (Object.hasOwn(changes,key) && changes[key] !== before[key]) throw new Error('請先解除鎖定');
  }
  return {...state,[role]:{...person,[slot]:{...before,...changes}}};
}

// Resolve only explicit slots. Legacy random generation owns all absent slots.
export function resolveJewelry(state, catalog, random, colors = [], compatible = () => true) {
  const resolved = {};
  const issues = [];
  const draw = values => values.length ? values[Math.floor(random()*values.length)] : undefined;
  const options = {...jewelryOptions, color:colors};
  for (const role of roles) {
    const person = state?.[role];
    if (!person) continue;
    const result = resolved[role] = {};
    const occupied = new Set();
    const shared = new Map();
    const priority = slot => person[slot].id === 'random' ? 2 : person[slot].locked?.length ? 0 : 1;
    const active = slots.filter(slot => person[slot]?.id).sort((a,b)=>priority(a)-priority(b));
    for (const slot of active) {
      const raw = person[slot];
      const warn = field => issues.push({role,slot,field});
      if (raw.id === 'none') {
        result[slot] = {id:'none'};
        continue;
      }
      const candidates = catalog.filter(item => item.slots.includes(slot)
        && !(item.occupies || [slot]).some(part => occupied.has(part))
        && compatible(item,role,slot)
        && (raw.id !== 'random' || !raw.locked?.includes('material') || item.materials?.includes(raw.material))
        && (raw.id === 'random' ? !item.manualOnly && !item.hidden : item.id === raw.id));
      const item = raw.id === 'random' ? draw(candidates) : candidates[0];
      if (!item) { warn('id'); continue; }
      if (!item.materials) {
        result[slot] = {id:item.id};
        for (const part of item.occupies || [slot]) occupied.add(part);
        continue;
      }
      const material = raw.material === 'random' ? draw(item.materials)
        : raw.material && raw.material !== 'original' ? raw.material : item.materials[0];
      if (!item.materials.includes(material)) { warn('material'); continue; }
      const selection = {id:item.id,material};
      const fields = jewelryFields(item,material);
      for (const field of [...new Set([...fields,...Object.keys(item.controls || {})])]) {
        if (field === 'material') continue;
        const pool = options[field]?.map(row=>row.id) || item.controls?.[field] || item.sizes;
        const allowed = field === 'size' ? item.sizes : item.controls?.[field] || pool;
        let value = raw[field];
        if (value === 'shared' && sharedFields.includes(field)) {
          if (!shared.has(field)) {
            const chosen = person.shared?.[field] || 'original';
            shared.set(field, chosen === 'random' ? draw(pool) : chosen);
          }
          value = shared.get(field);
        }
        if (value === 'random') value = draw(allowed);
        if (!value) continue;
        if (value === 'original' || allowed.includes(value)) selection[field] = value;
        else warn(field);
      }
      for (const key of raw.locked || []) {
        if (key !== 'id' && key !== 'material' && !fields.includes(key) && !item.controls?.[key]) warn(key);
      }
      result[slot] = selection;
      for (const part of item.occupies || [slot]) occupied.add(part);
    }
  }
  return {resolved,issues};
}

// Keys are frozen catalog IDs, never inferred from pasted text or character layers.
const legacyLocations = {
  'wardrobe:耳環-earrings:小型金屬耳環:1': ['left', 'right'],
  'wardrobe:耳環-earrings:珍珠耳釘:2': ['left', 'right'],
  'wardrobe:耳環-earrings:水滴寶石耳墜:3': ['left', 'right'],
  'wardrobe:耳環-earrings:雕塑感金屬耳圈:4': ['left', 'right'],
  'wardrobe:耳環-earrings:十字垂墜耳環:5': ['left', 'right'],
  'wardrobe:耳環-earrings:中型光滑金屬圈耳環:6': ['left', 'right'],
  'wardrobe:耳環-earrings:長條幾何耳墜:7': ['left', 'right'],
  'wardrobe:耳環-earrings:耳骨夾:8': ['left', 'right'],
  'wardrobe:耳環-earrings:細鏈條耳墜:9': ['left', 'right'],
  'wardrobe:頸部-neck-accessories:金屬細頸圈:1': ['neck1'],
  'wardrobe:頸部-neck-accessories:雕塑感金屬頸圈:2': ['neck1'],
  'wardrobe:頸部-neck-accessories:多條層疊的金項鏈:3': ['neck2', 'neck3'],
  'wardrobe:頸部-neck-accessories:多條層疊的珍珠項鍊:4': ['neck2', 'neck3'],
  'wardrobe:頸部-neck-accessories:單圈珍珠項鍊:5': ['neck2'],
  'wardrobe:頸部-neck-accessories:多條層疊的水晶項鍊與頸鏈:6': ['neck1', 'neck2', 'neck3'],
  'wardrobe:頸部-neck-accessories:水滴寶石吊墜項鍊:7': ['neck2'],
  'wardrobe:頸部-neck-accessories:復古浮雕墜飾頸鍊:8': ['neck2'],
  'wardrobe:頸部-neck-accessories:皮質扣環頸鏈:9': ['neck1'],
  'wardrobe:頸部-neck-accessories:緞帶頸圈:10': ['neck1'],
  'wardrobe:頸部-neck-accessories:蕾絲緞帶頸圈:11': ['neck1'],
  'wardrobe:頸部-neck-accessories:絲絨蝴蝶結頸圈:12': ['neck1'],
  'wardrobe:頸部-neck-accessories:鎖骨細金屬鏈:13': ['neck2'],
  'wardrobe:頸部-neck-accessories:細鍊鎖頭吊墜項鍊:14': ['neck2'],
  'wardrobe:頸部-neck-accessories:十字吊墜層疊頸鏈:15': ['neck2', 'neck3'],
  'wardrobe:頸部-neck-accessories:鑽石網球項鍊:16': ['neck2'],
  'wardrobe:頸部-neck-accessories:街頭風格金項鏈:17': ['neck2'],
  'wardrobe:頸部-neck-accessories:細領帶:18': ['neck1', 'neck2', 'neck3'],
  'wardrobe:頸部-neck-accessories:波洛領帶:19': ['neck1', 'neck2', 'neck3'],
  'wardrobe:頸部-neck-accessories:串珠頸鏈:20': ['neck1'],
  'wardrobe:頸部-neck-accessories:銀色粗鏈項鍊:21': ['neck2'],
  'wardrobe:頸部-neck-accessories:y字垂墜項鍊:22': ['neck3'],
  'wardrobe:頸部-neck-accessories:圓形徽章吊墜項鍊:23': ['neck2'],
  'wardrobe:頸部-neck-accessories:鑰匙吊墜項鍊:24': ['neck2'],
  'wardrobe:頸部-neck-accessories:皮革-o-環頸圈:25': ['neck1'],
  'wardrobe:頸部-neck-accessories:金屬狗牌項鍊:26': ['neck3'],
  'wardrobe:頸部-neck-accessories:彩色切面珠短項鍊:27': ['neck2'],
  'wardrobe:頸部-neck-accessories:單顆圓形晶石吊墜項鍊:28': ['neck2'],
  'wardrobe:頸部-neck-accessories:四葉草吊墜項鍊:29': ['neck2'],
  'wardrobe:頸部-neck-accessories:銀色鯨尾吊墜項鍊:30': ['neck2'],
  'wardrobe:腰部配件-waist-accessories:細版皮革腰帶:1': ['belt'],
  'wardrobe:腰部配件-waist-accessories:寬版皮革腰帶:2': ['belt'],
  'wardrobe:腰部配件-waist-accessories:雙層銀鏈水晶腰鍊:3': ['waist'],
  'wardrobe:腰部配件-waist-accessories:金色細鏈鑽石腰鍊:4': ['waist'],
  'wardrobe:腰部配件-waist-accessories:雙層銀鏈愛心腰鍊:5': ['waist'],
  'wardrobe:腰部配件-waist-accessories:愛心垂墜銀腰鍊:6': ['waist'],
  'wardrobe:腰部配件-waist-accessories:銀色水鑽蝴蝶腰鏈:7': ['waist'],
  'wardrobe:腰部配件-waist-accessories:鉚釘皮革腰帶:8': ['belt'],
  'wardrobe:腰部配件-waist-accessories:肚臍環:9': ['navel'],
  'wardrobe:腰部配件-waist-accessories:馬甲束腰:10': ['belt'],
};

export function historicalJewelry(groups) {
  return Object.entries(groups).flatMap(([legacyKey, items]) => items.flatMap(({id, zh}) => {
    const locations = legacyLocations[id];
    if (!locations) return [];
    const pair = legacyKey === 'earrings';
    return [{
      id, legacyKey, slots:pair ? locations : locations.slice(0,1),
      occupies:pair ? undefined : locations,
      hidden:['波洛領帶','復古浮雕墜飾頸鍊'].includes(zh),
    }];
  }));
}

// A bulk operation affects only its wearer's requested positions. A field
// lock also protects the style that makes that field meaningful.
export function applyJewelryPanelAction(locks, keys, randomize) {
  if (!locks.jewelry) return locks;
  const jewelry = structuredClone(locks.jewelry);
  const positions = {earrings:['left','right'],neckAccessory:['neck1','neck2','neck3'],
    waistAccessory:['belt','waist','pants','navel','body']};
  for (const role of roles) {
    const person = jewelry[role];
    if (!person) continue;
    for (const [key,parts] of Object.entries(positions)) {
      if (!keys.includes(key+(role==='single'?'':role)+'Id')) continue;
      for (const slot of parts) {
        const current = person[slot];
        if (!current || current.locked?.length) continue;
        const active = current.id && current.id!=='none';
        person[slot] = randomize && active ? {id:'random',metal:'shared',finish:'shared',gem:'shared',pearl:'shared',color:'shared'} : {id:'none'};
      }
    }
  }
  return {...locks,jewelry};
}
