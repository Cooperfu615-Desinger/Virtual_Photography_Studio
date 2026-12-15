import { waistText } from './jewelryWaist.js';
import { historicalJewelry, resolveJewelry } from './jewelryState.js';
import { jewelryOptions } from './jewelryOptions.js';

export const neckSlots = ['neck1','neck2','neck3'];
const materials = [
  'metal','metal','metal','pearl','pearl','crystal','gem diamond crystal','resin','leather patent suede',
  'satin velvet chiffon','lace','velvet satin','metal','metal','metal','diamond rhinestone','metal',
  'satin velvet','cord','beads','metal','metal crystal','metal','metal','leather patent','metal','beads',
  'crystal diamond gem','metal enamel','metal',
];
const modifiers = ['w','w','c','','','c','pc','p','w','w','w','w','c','pc','pc','','c','','','','c','c','pc','pc','w','c','','pc','pc','pc'];
const neckRows = [
  ['wardrobe:頸部-neck-accessories:square-gem-pendant', 'diamond gem crystal rhinestone', '23', 'pc'],
  ['wardrobe:頸部-neck-accessories:horizontal-bar', 'metal rhinestone', '2', 'c'],
  ['wardrobe:頸部-neck-accessories:vertical-bar', 'metal rhinestone', '23', 'pc'],
  ['wardrobe:頸部-neck-accessories:interlocking-rings', 'metal rhinestone', '23', 'pc'],
  ['wardrobe:頸部-neck-accessories:open-circle', 'metal diamond rhinestone', '23', 'pc'],
  ['wardrobe:頸部-neck-accessories:station-beads', 'metal pearl glass', '123', ''],
  ['wardrobe:頸部-neck-accessories:heart-pendant', 'metal gem crystal enamel', '23', 'pc'],
  ['wardrobe:頸部-neck-accessories:heart-outline', 'metal rhinestone', '23', 'pc'],
  ['wardrobe:頸部-neck-accessories:butterfly-pendant', 'metal crystal enamel nacre', '23', 'pc'],
  ['wardrobe:頸部-neck-accessories:bow-pendant', 'metal rhinestone enamel', '23', 'pc'],
  ['wardrobe:頸部-neck-accessories:cherries', 'glass enamel gem', '2', 'pc'],
  ['wardrobe:頸部-neck-accessories:heart-lock', 'metal enamel rhinestone', '23', 'pc'],
  ['wardrobe:頸部-neck-accessories:plain-band', 'leather patent velvet satin', '1', ''],
  ['wardrobe:頸部-neck-accessories:twin-band', 'leather velvet satin', '1', 'w'],
  ['wardrobe:頸部-neck-accessories:square-buckle', 'leather patent velvet', '1', 'w'],
  ['wardrobe:頸部-neck-accessories:heart-ring', 'leather velvet satin', '1', 'w'],
  ['wardrobe:頸部-neck-accessories:center-stone', 'gem cabochon crystal opal', '1', 'w'],
  ['wardrobe:頸部-neck-accessories:pearl-drop', 'pearl glass crystal', '1', ''],
  ['wardrobe:頸部-neck-accessories:stud-band', 'leather patent', '1', 'w'],
  ['wardrobe:頸部-neck-accessories:mesh-band', 'mesh', '1', 'w'],
  ['wardrobe:頸部-neck-accessories:twin-drop', 'metal crystal', '3', 'c'],
  ['wardrobe:頸部-neck-accessories:chain-tassel', 'metal', '3', 'c'],
  ['wardrobe:頸部-neck-accessories:single-bead', 'pearl glass gem', '3', 'c'],
  ['wardrobe:頸部-neck-accessories:triangle-drape', 'metal crystal', '2+3', 'c'],
  ['wardrobe:頸部-neck-accessories:crossed-front', 'metal', '2+3', 'c'],
  ['wardrobe:頸部-neck-accessories:skull-charm', 'metal resin agate', '23', 'pc'],
  ['wardrobe:頸部-neck-accessories:snake-collar', 'metal enamel rhinestone', '12', ''],
  ['wardrobe:頸部-neck-accessories:spike-choker', 'leather patent metal', '1', 'w'],
  ['wardrobe:頸部-neck-accessories:safety-pin', 'metal rhinestone', '2', 'c'],
  ['wardrobe:頸部-neck-accessories:double-clasp', 'metal', '1', 'c'],
  ['wardrobe:頸部-neck-accessories:scarf-band', 'satin chiffon', '1', ''],
  ['wardrobe:頸部-neck-accessories:long-bow', 'satin velvet chiffon', '1', 'w'],
  ['wardrobe:頸部-neck-accessories:chain-tie', 'metal mesh', '1+2+3', ''],
];
export const layerOptions = {
  pendant:['迷你','小','中','大'],
  chain:['極細','細','中等','粗','特粗'],
  width:['極細','細版','中版','寬版','超寬版'],
};
const words = {
  pendant:['miniature','small','medium-sized','large'],
  chain:['ultrafine','fine','medium-gauge','thick','extra-thick'],
  width:['very narrow','narrow','medium-width','wide','extra-wide'],
};
const nouns = {pendant:'pendant',chain:'chain',width:'band'};
const levels = ['fitted around the neck','at collarbone level','at chest level'];
function controls(flags) {
  return Object.fromEntries(Object.entries({pendant:'p',chain:'c',width:'w'})
    .filter(([,flag])=>flags.includes(flag)).map(([k])=>[k,words[k].map((_,i)=>String(i+1))]));
}
const hide = new Set(['wardrobe:頸部-neck-accessories:復古浮雕墜飾頸鍊:8','wardrobe:頸部-neck-accessories:波洛領帶:19']);
const added = new Set(neckRows.map(row=>row[0]));
export const historicalNeckOnly = id=>hide.has(id);
export const newNeck = id=>added.has(id);

export function neckCatalog(items) {
  const byId = new Map(items.map(item=>[item.id,item]));
  const legacy = historicalJewelry({neckAccessory:items}).map(shape=>{
    const index = Number(shape.id.split(':').at(-1))-1;
    const item = byId.get(shape.id);
    return {...item,...shape,zh:item.zh.replace(/銀色/g,'').replace(/金項鏈/g,'金屬項鏈'),
      legacy:true,hidden:hide.has(shape.id),materials:materials[index].split(' '),metal:![3,4,9,10,11,17,19,26].includes(index),
      controls:controls(modifiers[index])};
  });
  return legacy.concat(neckRows.filter(([id])=>byId.has(id)).map(([id,m,location,flags])=>{
    const parts=location.replaceAll('+','').split('').map(n=>'neck'+n);
    const multi=location.includes('+');
    return {...byId.get(id),materials:m.split(' '),slots:multi?parts.slice(0,1):parts,
      occupies:multi?parts:undefined,metal:!['scarf-band','long-bow'].includes(id.split(':').at(-1)),
      controls:controls(flags)};
  }));
}

function layerText(item,value,colors,slot) {
  const options = {...jewelryOptions,color:colors};
  const word = key=>options[key].find(o=>o.id===value[key])?.en;
  const phrase = list=>list.filter(Boolean).join(' ');
  const metal = phrase([word('finish'),word('metal')]);
  const decoration = value.material==='metal' ? '' : phrase([word('gem'),word('color'),word('pearl'),word('material')]);
  const details = [metal && metal+' metalwork',decoration,
    ...Object.keys(item.controls).map(k=>{
      const adjective = words[k][Number(value[k])-1];
      return adjective && adjective+' '+nouns[k];
    })].filter(Boolean);
  const position = item.occupies?.length>1 ? '' : levels[neckSlots.indexOf(slot)];
  if (!details.length && item.legacy) return item.en;
  let text = item.en;
  if (item.legacy) {
    text = text.split(',')[0].replace(/ detail$/,'');
    if (metal) text = text.replace(/\b(gold|silver) /g,'');
    if (word('material')) text = text.replace(/\b(pearl|crystal|leather|velvet|diamond|gemstone|lace) /g,'');
    if (value.chain || value.width || value.pendant) text = text.replace(/^(slim|thin|thick|small) /,'');
  }
  return phrase([text,position,details.length && 'featuring',details.join(' and ')]);
}

export function resolveLayers(person,items,random,colors,slots,catalog,blocked=[]) {
  const raw = Object.fromEntries(slots.map(k=>[k,person[k]]));
  const {resolved,issues} = resolveJewelry({single:{...raw,shared:person.shared}},catalog,random,colors);
  const result = resolved.single;
  const parts = [];
  const waistParts = [];
  let source;
  for (const slot of slots) {
    const value = result[slot];
    const item = catalog.find(row=>row.id===value?.id);
    if (!item || (item.occupies || [slot]).some(k=>blocked.includes(k))) continue;
    source ??= items.find(o=>o.id===item.id);
    if (neckSlots.includes(slot)) parts.push(layerText(item,value,colors,slot));
    else {
      const text = waistText(item,value,colors,slot);
      waistParts.push({id:item.id,slot,text,value,type:item.type});
      parts.push(text);
    }
  }
  return {issues,result,piece:source && {...source,en:parts.join('; '),meta:{...source.meta,jewelry:true,waistParts:waistParts.length?waistParts:undefined}}};
}
