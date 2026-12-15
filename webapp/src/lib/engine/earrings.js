import { detailVisibility } from './wardrobeView.js';
import { jewelryOptions } from './jewelryOptions.js';
import { resolveJewelry } from './jewelryState.js';

const prefix = 'wardrobe:耳環-earrings:';
export const earSizes = ['迷你','小','中','大','特大'].map((zh,i)=>({
  id:String(i+1), zh, en:['miniature','small','medium','large','oversized'][i],
}));
const shapes = [
  ['小型金屬耳環:1', 'metal', '13'],
  ['珍珠耳釘:2', 'pearl', '0'],
  ['水滴寶石耳墜:3', 'gem diamond crystal', '13'],
  ['雕塑感金屬耳圈:4', 'metal', '24'],
  ['十字垂墜耳環:5', 'metal rhinestone', '24'],
  ['中型光滑金屬圈耳環:6', 'metal', '24'],
  ['長條幾何耳墜:7', 'metal', '24'],
  ['耳骨夾:8', 'metal', '12'],
  ['細鏈條耳墜:9', 'metal', '24'],
  ['round-solitaire', 'diamond gem crystal rhinestone', '13'],
  ['square-solitaire', 'diamond gem crystal glass', '13'],
  ['triangle-stud', 'metal enamel nacre jade', '13'],
  ['bar-stud', 'metal rhinestone diamond', '13'],
  ['disc-stud', 'metal nacre enamel agate', '14'],
  ['trio-stud', 'pearl metal gem crystal', '0'],
  ['huggie', 'metal diamond rhinestone', '12'],
  ['large-wire-hoop', 'metal', '45'],
  ['tube-hoop', 'metal resin acrylic', '24'],
  ['twist-hoop', 'metal', '24'],
  ['oval-hoop', 'metal rhinestone resin', '25'],
  ['square-hoop', 'metal enamel acrylic', '25'],
  ['puffy-heart', 'metal gem crystal enamel resin', '13'],
  ['open-heart', 'metal rhinestone diamond', '24'],
  ['butterfly-stud', 'metal rhinestone crystal enamel nacre', '14'],
  ['bow-earring', 'metal rhinestone enamel satin velvet', '24'],
  ['cherry-drop', 'enamel glass resin gem', '24'],
  ['heart-lock', 'metal rhinestone enamel', '23'],
  ['bead-drop', 'pearl gem crystal glass', '0'],
  ['three-bead-drop', 'pearl gem crystal', '0'],
  ['cascade-drop', 'diamond rhinestone crystal', '35'],
  ['tassel-drop', 'metal fringe', '35'],
  ['chandelier-drop', 'metal gem crystal pearl', '35'],
  ['beaded-hoop', 'pearl gem crystal jade', '24'],
  ['skull-stud', 'metal resin agate', '13'],
  ['cone-drop', 'metal acrylic', '24'],
  ['snake-earring', 'metal rhinestone enamel', '24'],
  ['spider-earring', 'metal gem crystal', '24'],
  ['safety-pin', 'metal rhinestone', '24'],
  ['cuff-chain', 'metal rhinestone pearl', '23'],
].map(([slug,materials,range])=>({
  id:prefix+slug, materials:materials.split(' '), metal:true, slots:['left','right'],
  sizes:range==='0' ? [] : earSizes.slice(Number(range[0])-1,Number(range[1])).map(row=>row.id),
  sizeFrame:slug==='beaded-hoop',
}));

const presets = [
  ['極簡長短',9,8], ['幾何對比',11,20], ['大小雙環',15,16], ['圓方對比',13,10],
  ['甜蜜心鎖',21,26], ['甜心蝴蝶結',21,24], ['蝴蝶水滴',23,2], ['珍珠層次',1,28],
  ['珠寶長短',9,29], ['暗黑十字',33,4], ['朋克連鏈',37,38], ['極簡耳骨',7,12],
];
export const earPairs = presets.map(([zh,l,r])=>({zh,left:shapes[l].id,right:shapes[r].id}));
const additions = new Set(shapes.slice(9).map(s=>s.id));
export const newEarring = id => additions.has(id);

export function earCatalog(items) {
  const byId = new Map(items.map(item=>[item.id,item]));
  return shapes.filter(shape=>byId.has(shape.id)).map(shape=>({...byId.get(shape.id),...shape}));
}

function describe(item, selection, colors) {
  const options = {...jewelryOptions, color:colors, size:earSizes};
  const word = key => options[key].find(row=>row.id===selection[key])?.en;
  const phrase = words => words.filter(Boolean).join(' ');
  const metal = phrase([word('finish'),word('metal')]);
  const ornament = selection.material==='metal' ? '' :
    phrase([word('color'),word('gem'),word('pearl'),word('material')]);
  const base = item.en.split(',')[0];
  const description = word('size') ? base.replace(/^(small|medium|large|miniature) /,'') : base;
  const details = [metal && metal+' metalwork',ornament && ornament+' details'].filter(Boolean);
  return phrase([word('size'),description,details.length && 'featuring',details.join(' and ')]);
}

export function resolveEars(person,items,random,colors) {
  const catalog = earCatalog(items);
  const state = {single:{left:person.left,right:person.pair ? undefined : person.right,shared:person.shared}};
  const {resolved,issues} = resolveJewelry(state,catalog,random,colors);
  const result = resolved.single;
  if (person.pair) result.right = result.left;
  const parts = [];
  const sides = {};
  let source;
  for (const side of ['left','right']) {
    const value = result[side];
    const item = catalog.find(row=>row.id===value?.id);
    if (!item) continue;
    source ??= item;
    const text = describe(item,value,colors);
    if (person.pair) { parts.push(text); break; }
    sides[side] = "wearer's "+side+' ear: '+text;
    parts.push(sides[side]);
  }
  const piece = source && {...source,en:parts.join('; '),meta:{...source.meta,jewelry:true,earSides:person.pair ? undefined : sides}};
  return {piece,issues,result};
}

export function projectEars(wardrobe,view) {
  if (!view || !wardrobe.some(item=>item.meta?.earSides)) return wardrobe;
  return wardrobe.flatMap(item=>{
    if (!item.meta?.earSides) return [item];
    const wearer = view.roles?.[item.meta.wardrobeRole?.toUpperCase()] || view;
    const parts = Object.entries(item.meta.earSides)
      .filter(([location])=>detailVisibility(wearer,{region:'head',location})!=='hidden');
    return parts.length ? [{...item,en:parts.map(([,text])=>text).join('; ')}] : [];
  });
}
