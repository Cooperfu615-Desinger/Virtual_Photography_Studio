import {moodFor} from './headGaze.js';
import {catalogFor,modelFor,changeModel} from './performanceCatalog.js';
import {keys,keyFor} from './performanceState.js';
import {gestureText,independentHand} from './performanceGestures.js';
import {propText} from './performanceProps.js';
import {expressionText} from './performanceExpressions.js';
import {headText} from './performanceHead.js';
import {gazeText} from './performanceGaze.js';
import {isPhoneProp} from './phoneCapture.js';
import {getFixedScenePosition} from './fixedScenePose.js';
import {getSpecifiedAction} from './specifiedActions.js';
import {detailVisibility} from './wardrobeView.js';

const fields={gesture:gestureText,prop:propText,expression:expressionText,head:headText,gaze:gazeText};
const customized=s=>Object.keys(s).some(key=>!['id','locked','order','pool','used','screen','moodId','studio'].includes(key)&&s[key]);
const classicHand=o=>o.original&&!independentHand(o);
export function preparePerformance(locks,controls){
  const result={locks};
  if(locks.performance?.version!==2||locks.captureMode==='observation')return result;
  const roles=locks.subjectCount==='2'?['A','B']:['single'];
  const catalog=catalogFor(controls);
  const context={action:getSpecifiedAction(locks,{cameraControls:controls}),fixed:getFixedScenePosition(locks)};
  const next={...locks};
  for(const role of roles){
    if(!locks.performance[role])continue;
    const m=modelFor(locks,role,catalog,context);
    const fragments={};
    for(const k of keys){
      const s=m.active[k],o=m.item[k];
      const key=keyFor(k,role);
      if(!s){
        if(m.paused[k]&&role==='single')next[key]=k==='expression'?'character:表情-facial-expression:無額外表情:0':'none';
        continue;
      }
      if(k==='gaze'){
        const mood=moodFor(s);
        if(mood)fragments.mood=mood.en;
        if(s.id==='none'||s.id==='random'){
          if(m.paused.gaze&&role==='single')next[key]='none';
          continue;
        }
      }
      if(!o?.code)continue;
      if(isPhoneProp(o.id)){
        if(o.id==='selfie-mirror-phone-visible'&&customized(s))fragments.prop=propText(o,s).replace(/^her right hand holding smartphone/,'visible phone');
        continue;
      }
      if(role==='single'){
        // Preserve native wardrobe actions, phone capture, random pools and the
        // unedited classic text. A reviewed partial variant owns its own hand.
        if(k==='expression'){
          next[key]=o.id;
          if(customized(s))fragments.expression=expressionText(o,s);
          continue;
        }
        if(o.original&&!(k==='prop'&&m.active.gesture)&&(!customized(s)&&!(k==='gesture'&&!classicHand(o)&&m.active.prop)||k==='gesture'&&classicHand(o))){
          next[key]=o.id;
          continue;
        }
        next[key]='none';
      }
      fragments[k]=o.original&&k==='gesture'&&classicHand(o)?o.en:fields[k](o,s,m.rules[k]);
      if(k==='prop'&&(s.source==='worn'||o.id==='hand-hold-glasses'&&s.source!=='separate')){
        const source=keyFor(o.code==='G03'?'headAccessory':'eyewear',role);
        const worn=controls.find(c=>c.key===source)?.options.find(x=>x.id===locks[source]);
        if(worn){
          fragments.prop=fragments.prop.replace(o.object,worn.en);
          next[source]=controls.find(c=>c.key===source).options.find(x=>x.zh==='全無')?.id||'none';
        }
      }
    }
    result[role]={...m,fragments,rows:performanceRows(role,m,fragments)};
  }
  if(result.A?.active.expression||result.B?.active.expression)next.duoExpressionId='none';
  result.locks=next;
  return result;
}

// Only supplemental selections belong here. Native pose and wardrobe actions
// remain with their owners, and single expressions retain their character slot.
function performanceRows(role,model,fragments) {
  return ['expression','head','gaze','mood','gesture','prop'].flatMap(kind=>{
    const key=kind==='mood'?'gaze':kind;
    const active=model.active[key];
    if(!active||!fragments[kind]||kind==='expression'&&role==='single')return [];
    return [{role,kind,id:kind==='mood'?active.moodId:active.id,
      hand:active.used,contact:model.rules[key].contact,placement:active.use||active.placeSign,
      text:fragments[kind]}];
  });
}

export function projectHead(view,model) {
  const a=model?.rules.head.angles;
  if(!a||!model.active.head||!view?.head)return view;
  const facing=view.head;
  if(model.item.head.code==='T10')return {...view,head:{aspect:'front',side:''}};
  if(!a.yaw||facing.aspect==='unknown'||facing.aspect==='profile'&&!facing.side)return view;
  const angle=({front:0,'front-quarter':45,profile:90,'rear-quarter':135,rear:180})[facing.aspect];
  if(angle===undefined)return view;
  const relative=((facing.side==='left'?-angle:angle)-a.yaw+540)%360-180;
  const aspect=['front','front-quarter','profile','rear-quarter','rear'][Math.round(Math.abs(relative)/45)];
  return {...view,head:{aspect,side:relative<0?'left':'right'}};
}

export function projectPerformanceRows(model,view,chest=false){
  return (model?.rows||[]).map(row=>{
    let omitted='';
    if(['gaze','mood'].includes(row.kind)&&(model.fragments.mood||model.item.gaze?.manualOnly)&&view?.head?.aspect==='rear')omitted='rear';
    if(row.kind==='gesture'){
      if(chest&&/^(A0[12378]|G0[789]|F05|G10)$/.test(model.item.gesture.code))omitted='crop';
      if(view&&model.rules.gesture.side&&detailVisibility(view,{location:row.hand,region:'head'})==='hidden')omitted='occlusion';
    }
    if(row.kind==='prop'&&chest&&['at her hip','at her side','behind her back'].includes(row.placement))omitted='crop';
    return {...row,omitted};
  });
}
export function projectedDirection(model,view,chest=false){
  return projectPerformanceRows(model,view,chest).filter(row=>!row.omitted).map(row=>row.text).join(', ');
}
export function renderDirection(text,context,chest=false){
  const extra=projectedDirection(context.performance?.single,context.wardrobeView,chest);
  if(!extra||!text)return text;
  const sentence=extra[0].toUpperCase()+extra.slice(1).replace(/\.$/,'')+'.';
  const boundary=text.indexOf('\n\nScene:');
  if(boundary!==-1)return text.slice(0,boundary)+' '+sentence+text.slice(boundary);
  return text.trimEnd()+' '+sentence;
}

export function randomPerformance(locks,role,catalog,context,random=Math.random){
  let result=locks;
  for(const k of keys){
    const state=modelFor(result,role,catalog,context).state;
    if(state[k].locked)continue;
    const candidates=catalog[k].filter(o=>{
      if(!o.code||isPhoneProp(o.id)||o.meta?.randomEligible===false||o.meta?.tags?.includes('manual_only')&&!o.manual||
        /legacy-|cigarette|cover-|lift-|tears|watery-|^head-slight|^chin-slight/.test(o.id))return false;
      if(k==='head'&&o.original)return false;
      const next=changeModel(result,role,{[k]:{id:o.id}},catalog,'expanded');
      const m=modelFor(next,role,catalog,context);
      return m.active[k]&&!m.notes[k]&&!keys.some(p=>state[p].locked&&m.paused[p]);
    });
    if(candidates.length)result=changeModel(result,role,{[k]:{id:candidates[Math.floor(random()*candidates.length)].id}},catalog,'expanded');
  }
  return result;
}

// Persist decisions, not the control catalog, UI drafts or generated thumbnails.
// A saved snapshot is evidence of that exposure, never an input to the next draw.
export function snapshotPerformance(raw,plan,resolvedSelection) {
  const result=structuredClone(raw);
  result.resolved={};
  for(const role of ['single','A','B']){
    const model=plan?.[role];
    if(!model)continue;
    const {active,paused,notes,hands,rules,fragments}=model;
    const snapshot=structuredClone({active,paused,notes,hands,fragments});
    for(const k of keys){
      if(!snapshot.active[k])continue;
      if(snapshot.active[k].id==='random'){
        snapshot.active[k].id=resolvedSelection[keyFor(k,role)]||'none';
      }
      if(rules[k].layer)snapshot.active[k].layer=rules[k].layer;
      if(rules[k].contact)snapshot.active[k].contact=rules[k].contact;
    }
    if(active.head&&rules.head.angles)snapshot.angles={...rules.head.angles};
    if(active.gaze&&rules.gaze.eye)snapshot.eye=[...rules.gaze.eye];
    result.resolved[role]=snapshot;
  }
  return result;
}

// Alternative single-person renderers bypass renderDirection. Project only
// the new editor's selections here; historical unedited prompts stay intact.
export function studioWriting(context, text) {
  const model=context.performance?.single;
  if(!model||!text)return text;
  const {active,fragments,item}=model;
  const eyes=active.gaze?.studio||fragments.mood||item.gaze?.manualOnly;
  const visible=context.wardrobeView?.head?.aspect!=='rear';
  const parts=[active.head?.studio&&fragments.head,visible&&eyes&&fragments.gaze,visible&&fragments.mood].filter(Boolean);
  if(!parts.length)return text;
  const append=value=>{
    const extra=parts.filter(p=>!value.toLowerCase().includes(p.toLowerCase())).join(', ');
    return extra?value.trimEnd()+' '+extra[0].toUpperCase()+extra.slice(1)+'.':value;
  };
  if(typeof text==='string')return append(text);
  return Object.fromEntries(Object.entries(text).map(([key,value])=>[key,
    typeof value==='function'?ratio=>append(value(ratio)):append(value)]));
}
