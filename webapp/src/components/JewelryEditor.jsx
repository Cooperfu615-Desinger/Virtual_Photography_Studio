import { earCatalog, earPairs, earSizes } from '../lib/engine/earrings.js';
import { jewelryFields, jewelryOptions } from '../lib/engine/jewelryOptions.js';
import './JewelryEditor.css';

const labels = {metal:'金屬色', finish:'表面', gem:'寶石色', pearl:'珍珠色', color:'其他配色', material:'材質', size:'尺寸', id:'款式'};
const shared = ['metal','gem','pearl','color','finish'];
const none = {id:'none'};
const random = {id:'random'};

function Picker({field, value, options, inherit, change}) {
  const locked = value.locked || [];
  const fixed = locked.includes(field);
  const blocked = (field==='id' || field==='material') && locked.some(k=>k!=='id' && k!==field);
  const selected = value[field] || (inherit ? 'shared' : 'original');
  const row = options.find(r=>r.id===selected);
  const label = labels[field];
  return <div className="jewel-picker">
    <label className={selected==='shared' ? 'jewel-linked' : ''}>
      {label}{blocked?'（先解鎖屬性）':''}
      {row?.swatch && <span style={{background:row.swatch}}/>}
      <select disabled={fixed || blocked} value={selected} onChange={event=>change(field,event.target.value)}>
        {inherit && <option value="shared">跟隨共用</option>}
        {field==='id' ? <option value="none">全無</option> : <option value="original">原款</option>}
        <option value="random">隨機</option>
        {options.map(o=><option key={o.id} value={o.id}>{o.zh}</option>)}
      </select>
    </label>
    <button type="button" aria-label={label+'鎖定'} aria-pressed={fixed} onClick={()=>change('locked',fixed ? locked.filter(k=>k!==field) : [...locked,field])}>{fixed?'解鎖':'鎖定'}</button>
  </div>;
}

export default function JewelryEditor({locks,controls,role,updateLocks,disabled}) {
  const key = 'earrings'+role+'Id';
  const who = role || 'single';
  const person = locks.jewelry?.[who] || {};
  const items = earCatalog(controls.find(c=>c.key===key)?.options || []);
  const get = id=>items.find(item=>item.id===id);
  const legacy = get(locks[key]);
  const left = person.left || (legacy ? {id:legacy.id} : locks[key] ? none : random);
  const right = person.pair===false ? person.right || none : left;
  const pair = person.pair!==false;
  const frozen = Boolean(left.locked?.length || right.locked?.length);
  const options = {...jewelryOptions,size:earSizes,color:controls.find(c=>c.key==='topColorId')?.options.filter(o=>o.id!=='none') || [],id:items};
  const save = patch=>updateLocks(prev=>({...prev,jewelry:{...prev.jewelry,[who]:{...person,...patch}}}));
  const inherit = item=>Object.fromEntries([...shared.map(k=>[k,'shared']), ...Object.entries(item)]);
  const set = (l,r=l,same=true)=>save({left:inherit(l),right:inherit(r),pair:same});
  const name = value=>get(value.id)?.zh || (value.id==='none'?'全無':'隨機');
  function fields(slot,value,keys,item) {
    function change(field,next) {
      const updated = {...value,[field]:next};
      if (field==='id' && next!==value.id) {
        const shape = get(next);
        if (!shape?.materials.includes(value.material)) delete updated.material;
        if (!shape?.sizes.includes(value.size)) delete updated.size;
        if (shape) for (const k of shared) updated[k] ??= 'shared';
      }
      if (slot==='shared') save({shared:updated});
      else if (slot==='left') set(updated,pair?updated:right,pair);
      else set(left,updated,false);
    }
    return keys.map(field=>{
      const rows = field==='material' ? options.material.filter(o=>item.materials.includes(o.id))
        : field==='size' ? options.size.filter(o=>item.sizes.includes(o.id)) : options[field];
      const restricted = value.locked?.some(k=>k!=='id');
      const valid = field==='id' && restricted ? rows.filter(o=>o.id===value.id) : rows;
      const control = <Picker field={field} options={valid} value={value} change={change}
        inherit={slot!=='shared' && shared.includes(field)}/>;
      return field==='finish' ? <details key={field}><summary>進階表面</summary>{control}</details> : <div key={field}>{control}</div>;
    });
  }
  function ear(slot,title,value) {
    const item = get(value.id);
    const material = item?.materials.includes(value.material) ? value.material : item?.materials[0];
    const keys = item ? jewelryFields(item,material) : [];
    return <fieldset><legend>{title}</legend>{fields(slot,value,['id',...keys],item)}</fieldset>;
  }
  const actions = [
    ['全無',()=>set(none)], ['雙耳相同',()=>set(left)], ['僅左',()=>set(left,none,false)],
    ['僅右',()=>set(none,right,false)], ['左右獨立',()=>set(left,right,false)], ['隨機',()=>set(random)],
    ['左右交換',()=>set(right,left,false)], ['左複製到右',()=>set(left,left,false)], ['右複製到左',()=>set(right,right,false)],
  ];
  return <fieldset disabled={disabled} className="jewelry-editor">
    <details><summary>共用材質與配色</summary><div className="jewel-columns">{fields('shared',person.shared || {},shared)}</div></details>
    <details><summary>耳環 · {pair?'雙耳 '+name(left):'左 '+name(left)+' ／ 右 '+name(right)}</summary>
      <div className="jewel-actions">{actions.map(([label,action])=><button key={label} type="button" disabled={frozen} onClick={action}>{label}</button>)}</div>
      <select aria-label="左右耳預設" disabled={frozen} value="" onChange={e=>{
        const preset=earPairs.find(p=>p.zh===e.target.value);
        if (preset) set({id:preset.left},{id:preset.right},false);
      }}><option value="">左右耳預設</option>{earPairs.map(p=><option key={p.zh}>{p.zh}</option>)}</select>
      <div className="jewel-columns">{ear('left',pair?'雙耳':'左耳',left)}{!pair && ear('right','右耳',right)}</div>
    </details>
  </fieldset>;
}
