import { groupSceneLocations } from '../page1/sceneLocationOptions.js';
import { wardrobe, available, garment } from './wardrobe.js';
import { SPECIAL_SCENE_LOCATIONS, WORLD_SCENE_LOCATIONS } from '../../data/page3WorldScenes.js';
import { moods } from '../../lib/engine/headGaze.js';
import { catalogFor, changeModel, modelFor } from '../../lib/engine/performanceCatalog.js';

export const labels = { top:'上身', expression:'表情', gaze:'眼神', hairstyle:'髮型', world:'世界地點' };
const fields = {
  bottomChoice:'下身',
  lens:'鏡頭焦段', aperture:'光圈景深', shutter:'快門動態', opticalEffect:'光學效果', film:'底片與相機',
  fixedCompositionSet:"固定構圖場景", lighting:"環境光條件", lightDirection:"光線表現", ...wardrobe, top:labels.top, hairstyle:labels.hairstyle, hairColor:'髮色', hairStylingState:'髮絲整理' };
export function atlasKind(key) {
  const kind = key.match(/^([a-z][a-zA-Z]*?)[AB]?Id$/)?.[1];
  return Object.hasOwn(fields,kind) ? kind : undefined;
}
const performanceLabels = { location:'場景', special:'特殊地點', jewelry:'飾品', gesture:'手勢', prop:'道具', head:'頭部姿態參照' };
export const fieldLabel = kind => fields[kind] || labels[kind] || performanceLabels[kind];
export const variants = {
  expression: { subtle:'細微', natural:'自然', pronounced:'明顯' },
  world: { 'street-only':'街拍', cityscape:'城市', 'aerial-high-view':'高視角' },
};
export const assetKey = (id, variant) => variant ? id + '/' + variant : id;
export function levels(row, level) {
  return ['hd','preview','thumb','old'].slice(['hd','preview','thumb'].indexOf(level))
    .filter(key => row?.[key]).map(key => (key === 'old' ? '' : 'visual-atlas/v2.0.0/') + row[key]);
}
export function matches(item, group, query, code) {
  return (!group || group === item.group) && [item.zh, item.en, item.id, item.group, item.code, code,
    item.aliases, item.legacyIds, item.legacyPromptAliases].join(' ').toLowerCase().includes(query.trim().toLowerCase());
}
const tops = [['襯衫',/襯衫/],['針織',/針織|毛衣/],['背心',/背心|細肩/],['短版',/短版/],['休閒',/恤|帽T|球衣/],['內衣與泳裝',/胸罩|內衣|比基尼|胸貼|睡衣/]];
function category(kind, zh) {
  if (kind !== 'hairstyle' && kind !== 'top') return '';
  return (kind === 'top' ? tops.find(([,pattern]) => pattern.test(zh))?.[0]
    : ['鮑伯','短髮','馬尾','編髮','直髮','捲髮','波浪'].find(word => zh.includes(word))) || '其他';
}
// Keep the text picker and its wall-colour copy action in SceneLocationField.
export function locationSource(control,value,disabled,apply) {
  const source = selectSource({control,value,disabled},(_,id) => apply(id));
  const items = groupSceneLocations(source.items).flatMap(group =>
    group.options.map(item => ({...item,group:group.label})));
  return {...source,kind:'location',externalSelect:true,items};
}

export function selectSource({control, value, disabled}, onChange) {
  const kind = atlasKind(control.key);
  const none = control.options.find(o => o.zh === '全無');
  const explicitRandom = control.options.find(o => o.id==='random' || o.random);
  const random = explicitRandom?.id ?? (!control.required && !control.suppressDefaultRandomOption ? '' : undefined);
  const options = control.options.filter(o => o!==none && o!==explicitRandom && o.zh!=='隨機');
  const items = options.filter(o => available(kind,o)).map(o => wardrobe[kind]
    ? garment(kind,o) : {...o,group:o.bottomGroup || category(kind,o.zh)});
  const legacy = options.find(o => o.id===value && !available(kind,o));
  return {kind, value, disabled, none:kind !== 'hairStylingState' && none && !none.disabled ? none.id : undefined,
    random, items, legacy, options:control.options.filter(o => o===none || (o!==explicitRandom && available(kind,o))),
    apply:id => onChange(control,id)};
}
const countries = { Taiwan:'台灣', Japan:'日本', 'South Korea':'韓國', 'Hong Kong':'香港', France:'法國',
  'United Kingdom':'英國', 'United States':'美國', Italy:'義大利', Austria:'奧地利' };
export function worldSource(value) {
  return {kind:'world', value, variant:'street-only', items:WORLD_SCENE_LOCATIONS.map(o => ({
    id:o.id, zh:o.labelZh, group:countries[o.country], en:[o.city,o.locationName,o.district,o.country].join(' ')
  }))};
}

// PAGE3 retains sole ownership of location selection and handoff.
export function locationPreview(mode,profile) {
  if (mode === 'special') return {
    kind:'special',value:profile.specialLocation,
    items:SPECIAL_SCENE_LOCATIONS.map(o => ({id:o.id,zh:o.labelZh,en:[o.district,o.locationName].join(' ')})),
  };
  const source = worldSource(profile.worldLocation);
  if (Object.hasOwn(variants.world,profile.sceneMode)) source.variant = profile.sceneMode;
  return source;
}

export function performanceSources(locks, role, controls, context, updateLocks) {
  const catalog = catalogFor(controls);
  const {state,rules,active} = modelFor(locks,role,catalog,context);
  const blocked = part => state[part].locked ? '已鎖定' :
    ['由動作決定','雙人互動已指定此部位'].includes(rules[part].reason) ? rules[part].reason : '';
  const apply = patch => updateLocks(prev => changeModel(prev,role,patch,catalog));
  const expression = state.expression;
  return {
    expression:{kind:'expression',value:expression.id,variant:expression.strength || 'natural',
      reason:blocked('expression'), none:'none', random:role === 'single' ? 'random' : undefined,
      items:catalog.expression.filter(o => o.code),
      apply:(id,strength) => apply({expression:{...(id !== expression.id && {id}), ...(strength && {strength})}})},
    gaze:{kind:'gaze',value:state.gaze.moodId || '',none:'',items:moods,
      reason:blocked('gaze') || (rules.expression.closed || active.gaze?.id === 'look-closed' ? '閉眼期間保留氛圍' : ''),
      apply:id => apply({gaze:{moodId:id || null}})},
  };
}
