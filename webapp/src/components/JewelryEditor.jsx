import JewelryPreview from './JewelryPreview.jsx';
import { waistCatalog, waistOptions, waistLabels, waistSlots } from '../lib/engine/jewelryWaist.js';
import { neckCatalog, neckSlots, layerOptions } from '../lib/engine/jewelryLayers.js';
import { earCatalog, earPairs, earSizes } from '../lib/engine/earrings.js';
import { jewelryFields, jewelryOptions } from '../lib/engine/jewelryOptions.js';
import './JewelryEditor.css';

const labels = {placement:'穿戴層次',rise:'高度',fit:'貼合',side:'側別',drop:'垂掛',pendant:'吊墜尺寸',chain:'鏈條粗細',width:'頸圈寬度',metal:'金屬色', finish:'表面', gem:'寶石色', pearl:'珍珠色', color:'其他配色', material:'材質', size:'尺寸', id:'款式'};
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

export default function JewelryEditor({preview,locks,controls,role,updateLocks,disabled}) {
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
  for (const [k,list] of Object.entries({...layerOptions,...waistOptions})) options[k] = list.map((zh,i)=>({zh,id:String(i+1)}));
  const waist = waistCatalog(controls.find(c=>c.key==='waistAccessory'+role+'Id')?.options || []);
  const neck = neckCatalog(controls.find(c=>c.key==='neckAccessory'+role+'Id')?.options || []);
  const save = patch=>updateLocks(prev=>({...prev,jewelry:{...prev.jewelry,[who]:{...person,...patch}}}));
  const inherit = item=>Object.fromEntries([...shared.map(k=>[k,'shared']), ...Object.entries(item)]);
  const set = (l,r=l,same=true)=>save({left:inherit(l),right:inherit(r),pair:same});
  const resolved = preview?.jewelry?.[who] || {};
  function effective(slot,value) {
    if (value.id!=='random') return resolved[slot]?.id===value.id ? resolved[slot] : value;
    if (resolved[slot]?.id) return resolved[slot];
    return items.some(o=>o.slots.includes(slot)) && preview?.[key] ? {id:preview[key]} : value;
  }
  function name(slot,value,catalog=items) {
    const actual=effective(slot,value);
    const shape=catalog.find(o=>o.id===actual.id);
    if (!shape) return value.id==='none'?'全無':'隨機';
    const colors=['metal','gem','pearl','color'].map(k=>options[k].find(o=>o.id===actual[k])?.zh).filter(Boolean);
    return [value.id==='random'?'隨機選中':'',shape.zh,...colors].filter(Boolean).join(' · ');
  }
  function fields(slot,value,keys,item,choices=items,onLayer,slotLabel) {
    function change(field,next) {
      const updated = {...value,[field]:next};
      if (field==='id' && next!==value.id) {
        const shape = choices.find(o=>o.id===next);
        if (!shape?.materials.includes(value.material) && !['random','original'].includes(value.material)) delete updated.material;
        for (const k of Object.keys({...layerOptions,...waistOptions})) {
          if (!shape?.controls?.[k]?.includes(value[k])) delete updated[k];
        }
        if (!shape?.sizes?.includes(value.size)) delete updated.size;
        if (shape) for (const k of shared) updated[k] ??= 'shared';
      }
      if (onLayer) onLayer(inherit(updated));
      else if (slot==='shared') save({shared:updated});
      else if (slot==='left') set(updated,pair?updated:right,pair);
      else set(left,updated,false);
    }
    return keys.map(field=>{
      const rows = field==='id' ? choices : field==='material' ? options.material.filter(o=>item.materials.includes(o.id))
        : field==='size' ? options.size.filter(o=>item.sizes.includes(o.id)) : options[field];
      const allowed = item?.controls?.[field];
      const restricted = value.locked?.some(k=>k!=='id');
      const valid = field==='id' && restricted ? rows.filter(o=>o.id===value.id) : allowed ? rows.filter(o=>allowed.includes(o.id)) : rows;
      if (field==='id') return <div key={field}>
        <JewelryPreview label={slotLabel} value={value.id} item={item || choices.find(o=>o.id===effective(slot,value).id) || value} disabled={Boolean(value.locked?.length)} options={valid} onSelect={id=>change('id',id)}/>
        <Picker field={field} options={valid} value={value} change={change}/>
      </div>;
      const control = <Picker field={field} options={valid} value={value} change={change}
        inherit={slot!=='shared' && shared.includes(field)}/>;
      return field==='finish' ? <details key={field}><summary>進階表面</summary>{control}</details> : <div key={field}>{control}</div>;
    });
  }
  function ear(slot,title,value) {
    const item = get(value.id);
    const material = item?.materials.includes(value.material) ? value.material : item?.materials[0];
    const keys = item ? jewelryFields(item,material) : [];
    return <fieldset><legend>{title}</legend>{fields(slot,value,['id',...keys],item,items,null,title)}</fieldset>;
  }
  function layerGroup(title,legacyKey,slots,catalog,slotNames) {
    const selected = getId=>catalog.find(o=>o.id===getId);
    const old = selected(locks[legacyKey+role+'Id']);
    const auto = !old && !locks[legacyKey+role+'Id'] && !slots.some(k=>person[k]) && selected(preview?.[legacyKey+role+'Id']);
    const values = Object.fromEntries(slots.map(k=>[k,person[k] || (old?.slots[0]===k ? {id:old.id} : none)]));
    const occupied = new Map();
    for (const slot of slots) {
      const shape = selected(effective(slot,values[slot]).id);
      if (shape) for (const target of shape.occupies || [slot]) occupied.set(target,slot);
    }
    function update(slot,next) {
      save({...values,[slot]:next});
    }
    const missingAnchor = values.pants && values.pants.id!=='none' && !values.belt.id.endsWith(':eyelet-belt');
    return <details><summary>{title} · {auto ? (auto.occupies?.length || 1) : occupied.size}/{slots.length} {auto ? '隨機選中 · '+auto.zh : slots.map(k=>values[k].id==='none'?'':name(k,values[k],catalog)).filter(Boolean).join('、')}</summary>
      {missingAnchor && <p role="status">褲鏈需要已確認的掛點。搭配雙排孔眼腰帶可使用，其他搭配保留選擇。</p>}
      <div className="jewel-columns">{slots.map((slot,index)=>{
        const value = values[slot];
        const shape = selected(value.id);
        const owner = occupied.get(slot);
        if(owner && owner!==slot) return <p key={slot}>{slotNames[index]} · 已由{selected(effective(owner,values[owner]).id)?.zh}占用</p>;
        const rows = catalog.filter(o=>o.slots.includes(slot) && (!o.hidden || o.id===value.id)
          && (o.occupies || [slot]).every(k=>!occupied.has(k) || occupied.get(k)===slot));
        const material = shape?.materials.includes(value.material) ? value.material : shape?.materials[0];
        const keys = shape ? [...jewelryFields(shape,material),...Object.keys(shape.controls)] : [];
        return <fieldset key={slot}><legend>{slotNames[index]}</legend>
          {slot==='navel' && shape && <small>微型飾品 · 固定比例</small>}
          {fields(slot,value,['id',...keys],shape,rows,next=>update(slot,next),slotNames[index])}
          {shape?.slots.length>1 && shape.slots.map(k=>k!==slot && <button type="button" key={k}
            disabled={Boolean(value.locked?.length || occupied.has(k) || values[k].locked?.length)}
            onClick={()=>save({...values,[slot]:none,[k]:value})}>移到{slotNames[slots.indexOf(k)]}</button>)}
        </fieldset>;
      })}</div>
    </details>;
  }
  const actions = [
    ['全無',()=>set(none)], ['雙耳相同',()=>set(left)], ['僅左',()=>set(left,none,false)],
    ['僅右',()=>set(none,right,false)], ['左右獨立',()=>set(left,right,false)], ['隨機',()=>set(random)],
    ['左右交換',()=>set(right,left,false)], ['左複製到右',()=>set(left,left,false)], ['右複製到左',()=>set(right,right,false)],
  ];
  return <fieldset disabled={disabled} className="jewelry-editor">
    <details><summary>共用材質與配色</summary><div className="jewel-columns">{fields('shared',person.shared || {},shared)}</div></details>
    <details><summary>耳環 · {pair?'雙耳 '+name('left',left):'左 '+name('left',left)+' ／ 右 '+name('right',right)}</summary>
      <div className="jewel-actions">{actions.map(([label,action])=><button key={label} type="button" disabled={frozen} onClick={action}>{label}</button>)}</div>
      <select aria-label="左右耳預設" disabled={frozen} value="" onChange={e=>{
        const preset=earPairs.find(p=>p.zh===e.target.value);
        if (preset) set({id:preset.left},{id:preset.right},false);
      }}><option value="">左右耳預設</option>{earPairs.map(p=><option key={p.zh}>{p.zh}</option>)}</select>
      <div className="jewel-columns">{ear('left',pair?'雙耳':'左耳',left)}{!pair && ear('right','右耳',right)}</div>
    </details>
    {layerGroup('頸部','neckAccessory',neckSlots,neck,['L1 貼頸','L2 鎖骨','L3 胸前'])}
    {layerGroup('腰身','waistAccessory',waistSlots,waist,waistLabels)}
  </fieldset>;
}
