import { closedInnerLayerIsVisible, isFullyClosedOpening } from './outerwearClosure.js';
import { outerwearStylingKind } from './outerwearStyling.js';
import { historicalJewelry } from './jewelryState.js';
import { jewelryOptions } from './jewelryOptions.js';
import { detailVisibility } from './wardrobeView.js';

export const waistSlots = ['belt','waist','pants','navel'];
export const waistLabels = ['腰帶／腰封','腰鍊','褲鏈','肚臍'];
const modes = {
  rise: [['高腰','high on the waist'],['自然腰線','at the natural waist'],['低腰','below the waist'],['髖部','at hip level']],
  fit: [['貼合','closely fitted'],['自然','naturally draped'],['微鬆','slightly loose'],['鬆垂','loosely draped']],
  side: [['左側',"on the wearer's left"],['右側',"on the wearer's right"],['雙側','on both sides']],
  drop: [['短','with a short drape'],['中','with a medium drape'],['長','with a long drape']],
};
export const waistOptions = Object.fromEntries(Object.entries(modes).map(([k,list])=>[k,list.map(row=>row[0])]));
const rows = [
  ['wardrobe:腰部配件-waist-accessories:large-ring-belt', 'leather pebbled patent suede canvas', 'belt', ''],
  ['wardrobe:腰部配件-waist-accessories:double-ring-belt', 'leather suede canvas nylon', 'belt', ''],
  ['wardrobe:腰部配件-waist-accessories:twin-strap-belt', 'leather patent pebbled snake', 'belt', ''],
  ['wardrobe:腰部配件-waist-accessories:eyelet-belt', 'leather patent distressed canvas', 'belt', ''],
  ['wardrobe:腰部配件-waist-accessories:western-belt', 'leather distressed suede croc', 'belt', ''],
  ['wardrobe:腰部配件-waist-accessories:multi-buckle-cincher', 'leather pebbled patent croc', 'belt', ''],
  ['wardrobe:腰部配件-waist-accessories:fine-waist-chain', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:snake-waist-chain', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:box-waist-chain', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:rope-waist-chain', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:double-waist-chain', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:triple-waist-chain', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:single-swag', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:twin-swags', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:v-waist-chain', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:cross-waist-chain', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:uneven-waist-chain', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:bow-waist-chain', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:butterfly-link', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:heart-lock-waist', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:cherry-waist', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:double-ring-waist', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:cross-pendant-waist', 'metal', 'waist', ''],
  ['wardrobe:腰部配件-waist-accessories:thin-trouser-chain', 'metal', 'pants', ''],
  ['wardrobe:腰部配件-waist-accessories:heavy-trouser-chain', 'metal', 'pants', ''],
  ['wardrobe:腰部配件-waist-accessories:double-trouser-chain', 'metal', 'pants', ''],
  ['wardrobe:腰部配件-waist-accessories:triple-trouser-chain', 'metal', 'pants', ''],
  ['wardrobe:腰部配件-waist-accessories:mixed-trouser-chain', 'metal', 'pants', ''],
  ['wardrobe:腰部配件-waist-accessories:cross-trouser-chain', 'metal', 'pants', ''],
  ['wardrobe:腰部配件-waist-accessories:heart-trouser-chain', 'metal', 'pants', ''],
  ['wardrobe:腰部配件-waist-accessories:lock-trouser-chain', 'metal', 'pants', ''],
  ['wardrobe:腰部配件-waist-accessories:multi-ring-trouser-chain', 'metal', 'pants', ''],
  ['wardrobe:腰部配件-waist-accessories:pin-trouser-chain', 'metal', 'pants', ''],
  ['wardrobe:腰部配件-waist-accessories:tiny-ball-navel', 'metal', 'navel', ''],
  ['wardrobe:腰部配件-waist-accessories:twin-ball-navel', 'metal', 'navel', ''],
  ['wardrobe:腰部配件-waist-accessories:twin-stone-navel', 'diamond gem crystal', 'navel', ''],
  ['wardrobe:腰部配件-waist-accessories:fine-hoop-navel', 'metal', 'navel', ''],
  ['wardrobe:腰部配件-waist-accessories:captive-ball-navel', 'metal', 'navel', ''],
  ['wardrobe:腰部配件-waist-accessories:teardrop-navel', 'gem diamond crystal', 'navel', ''],
  ['wardrobe:腰部配件-waist-accessories:square-navel', 'gem diamond crystal', 'navel', ''],
  ['wardrobe:腰部配件-waist-accessories:oval-navel', 'cabochon opal gem', 'navel', ''],
  ['wardrobe:腰部配件-waist-accessories:trio-navel', 'diamond gem crystal', 'navel', ''],
];
const added = new Set(rows.map(r=>r[0]));
export const newWaist = id=>added.has(id);
const vintage = ['leather pebbled suede patent distressed snake croc','leather pebbled suede patent distressed snake croc',
  'crystal gem','diamond gem','metal','metal','rhinestone crystal','leather patent distressed','diamond gem','leather patent velvet'];
function shape(item,materials,slot,type) {
  const keys = slot==='waist' ? ['rise','fit'] : slot==='pants' ? ['side','drop'] : [];
  const controls = Object.fromEntries(keys.map(k=>[k,modes[k].map((_,i)=>String(i+1))]));
  return {...item,materials:materials.split(' '),slots:[slot],type,controls,metal:true,
    zh:item.zh.replace(/銀色|金色/g,'').replace('銀鏈','金屬鏈').replace('銀腰','金屬腰')};
}
export function waistCatalog(items) {
  const byId = new Map(items.map(row=>[row.id,row]));
  const old = historicalJewelry({waistAccessory:items}).map(entry=>{
    const i=Number(entry.id.split(':').at(-1))-1;
    return shape({...byId.get(entry.id),legacy:true},vintage[i],entry.slots[0],'');
  });
  return old.concat(rows.filter(([id])=>byId.has(id)).map(([id,m,slot,type])=>shape(byId.get(id),m,slot,type)));
}

export function waistText(item,value,colors,slot) {
  const options = {...jewelryOptions,color:colors};
  const word = k=>options[k].find(o=>o.id===value[k])?.en;
  const mode = k=>modes[k][Number(value[k])-1]?.[1];
  const phrase = list=>list.filter(Boolean).join(' ');
  const metal = phrase([word('finish'),word('metal')]);
  const main = value.material==='metal' ? '' : phrase([word('color'),word('gem'),word('material')]);
  let text = item.en;
  if (slot==='belt') {
    text = text.replace(/(?:black )?leather /,'');
    return phrase([main,text,metal && 'with '+metal+' hardware']);
  }
  if (slot==='pants') {
    return phrase([metal,text,mode('side'),mode('drop')]);
  }
  if (slot==='navel') {
    if (item.legacy) return phrase(['tiny round-cut',word('gem') || 'clear',word('material'),
      'navel piercing in a slim',word('finish') || 'polished',word('metal') || 'metal','ring setting']);
    const inset = value.material==='metal' ? '' : 'with a 2–4 mm '+main+' inset';
    return phrase([metal,text,inset]);
  }
  if (item.legacy) {
    if (metal) text=text.replace(/\b(gold|silver) /g,'');
    if (mode('rise')) text=text.replace(/ (around the waist and (?:upper )?hips|across the low waist and upper hips)|, worn above low-rise bottoms/g,'');
    if (main) text=text.replace(/pale blue translucent stone|clear diamond-like gemstone|rhinestone/g,main);
  }
  return phrase([metal,text,mode('rise'),mode('fit')]);
}

function longCoat(slots,role,view) {
  const coat = slots['outerwear'+role];
  const model = coat?.meta?.outerwear;
  if (!model || model.retired || closedInnerLayerIsVisible(coat)) return false;
  const styling = slots['outerwear'+role+'Styling'];
  if (styling?.id?.includes('肩露出') || outerwearStylingKind(styling)==='drape-one') return false;
  const length = slots['outerwear'+role+'Fit']?.meta?.outerwearFit?.length || model.defaultLength;
  return ['long','longline'].includes(length) && (isFullyClosedOpening(slots['outerwear'+role+'Opening'])
    || ['rear','rear-quarter','profile'].includes(view?.pelvis?.aspect));
}

const abdomenTops = new Set(['wardrobe:上身-tops:高領連身上衣:12','wardrobe:上身-tops:長版襯衫:2',
  'wardrobe:上身-tops:長版寬鬆麻花針織毛衣:13','wardrobe:上身-tops:馬甲上衣:36']);
function abdomenCovered(slots,suffix) {
  const rise = slots['bottomRise'+suffix];
  if (/:high-rise(?::[ab])?$/.test(rise?.id || '') && !rise.meta?.suppressedBottomRise) return true;
  const fit = slots['top'+suffix+'Fit'];
  if (fit?.meta?.topFit?.length==='underbust' || /:underbust-/.test(fit?.id || '')) return false;
  const top = slots['top'+suffix];
  return abdomenTops.has(top?.id?.replace(/:[ab]$/,''));
}

export function projectWaist(wardrobe,view,slots={}) {
  if (!wardrobe.some(o=>o.meta?.waistParts)) return wardrobe;
  return wardrobe.flatMap(item=>{
    const parts=item.meta?.waistParts;
    if (!parts) return [item];
    const role = item.meta.wardrobeRole || '';
    const current = view?.roles?.[role.toUpperCase()] || view;
    const covered = longCoat(slots,role.toUpperCase(),current);
    const visible=parts.filter(part=>{
      if (covered && !part.id.endsWith(':multi-buckle-cincher') && !part.id.endsWith(':馬甲束腰:10')) return false;
      if (part.slot==='pants' && current && ['1','2'].includes(part.value.side)
        && detailVisibility(current,{region:'pelvis',location:part.value.side==='1'?'left':'right'})==='hidden') return false;
      if (part.slot==='pants' && !parts.some(p=>p.id.endsWith(':eyelet-belt'))) return false;
      if (part.slot==='navel' && (abdomenCovered(slots,role.toUpperCase()) ||
        parts.some(p=>p.id.endsWith(':multi-buckle-cincher') || p.id.endsWith(':馬甲束腰:10')))) return false;
      if (part.slot==='navel' && current && detailVisibility(current,{region:'pelvis',location:'front'})==='hidden') return false;
      return true;
    });
    return visible.length ? [{...item,en:visible.map(p=>p.text).join('; ')}] : [];
  });
}
