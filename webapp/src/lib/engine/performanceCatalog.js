import {extras,coordinateEyes} from './headGaze.js';
import {directPair} from './duoDirection.js';
import {actions} from './duoActions.js';
import {gazes,gazeRule,gazeFields,gazeTargetRule} from './performanceGaze.js';
import {heads,headFields,headRule} from './performanceHead.js';
import {expressions,expressionFields,expressionRule} from './performanceExpressions.js';
import {props,propFields,propRule} from './performanceProps.js';
import {gestures,gestureFields,gestureRule,independentHand} from './performanceGestures.js';
import {keys, keyFor, changePerformance, readPerformance, resolvePerformance} from './performanceState.js';
import {gestureFitsAction} from './gazeGesture.js';

export const noneExpression = 'character:表情-facial-expression:無額外表情:0';
export function catalogFor(controls) {
  const catalog=Object.fromEntries(keys.map(k=>{
    const original = controls.find(c=>c.key===keyFor(k,'single'))?.options || [];
    const items = original.filter(o=>!['none','random',noneExpression].includes(o.id)).map((o,i)=>({...o,original:true,group:'經典',code:'L'+String(i+1).padStart(2,'0')}));
    return [k,[{id:'none',zh:k==='expression'?'無額外表情':'全無',group:'基本'},{id:'random',zh:'隨機',group:'基本'},...(k==='gesture'?gestures(items):k==='prop'?props(items):k==='expression'?expressions(items):k==='head'?heads(items):k==='gaze'?gazes(items):items)]];
  }));
  catalog.controls=controls;
  return catalog;
}
export function modelFor(locks,role,catalog,context={},peer=false) {
  const state = readPerformance(locks,role);
  const item = {},rules = {};
  for(const k of keys) {
    if(state[k].id===noneExpression) state[k]={...state[k],id:'none'};
    const option = item[k] = catalog[k].find(o=>o.id===state[k].id) || (k==='gaze'?extras.find(o=>o.id===state[k].id):undefined);
    const rule=rules[k]={};
    if (!option) rule.reason='找不到原項目';
    else if (context.fixed && ['gesture','prop'].includes(k) || context.action?.ownsExpression && k==='expression') rule.reason='由動作決定';
    else if (k==='gesture' && role==='single' && option.original && !gestureFitsAction(option,context.action)) rule.reason='此姿勢不支援';
    if(k==='gesture' && option?.code) gestureRule(option,state[k],locks,role,{...context,controls:catalog.controls},rule);
    if(k==='prop' && option?.code) propRule(option,state[k],locks,role,{...context,controls:catalog.controls},rule);
    if(k==='gaze' && option?.code) gazeRule(option,state[k],locks,role,context,rule);
    if(k==='head' && option?.code) headRule(option,state[k],locks,role,context,rule);
    if(k==='expression' && option?.code) expressionRule(option,state[k],locks,role,{...context,controls:catalog.controls},rule);
  }
  if(item.prop?.id.startsWith('selfie-') && !rules.prop.reason) rules.gesture.reason='手機自拍使用手部';
  if(role!=='single'){
    const d=locks.duoStudio||{};
    const {owned}=directPair(d,actions.find(a=>a.id===d.action));
    for(const [part,key] of Object.entries({gesture:'hand',prop:'hand',head:'head',gaze:'gaze',expression:'face'})){
      if(owned.includes(key+role)||d[key+role]) rules[part].reason='雙人互動已指定此部位';
    }
  }
  if(state.expression.id==='random'&&role!=='single')rules.expression.reason='請使用雙人原有隨機或擴充隨機';
  if(context.action?.ownsHead)rules.head.reason=rules.gaze.reason='由動作決定';
  if(rules.expression.reason)rules.expression.closed=false;
  if(state.prop.use==='viewfinder to the right eye'&&(state.expression.eyes==='right eye winking'||rules.expression.closed))rules.prop.reason='右眼無法使用觀景窗';
  if(item.head?.code && !item.head.original && item.gaze?.id==='gaze-down' && rules.head.angles?.pitch>0){
    const lose=state.gaze.locked||(!state.head.locked&&state.gaze.order>state.head.order)?'head':'gaze';
    rules[lose].reason='抬頭與低頭衝突';
  }
  if(state.gesture.id==='gesture-v2-g06'&&state.prop.source==='worn')rules.gesture.reason='眼鏡已取下';
  if(item.prop?.original && !state.prop.use && ['L06','L12'].includes(item.prop.code))rules.prop.both=true;
  if(item.prop?.code==='L11'&&state.prop.source!=='separate'&&/全無|^none$/.test(locks.eyewearId))rules.prop.reason='需要眼鏡';
  if(item.gesture?.original && !independentHand(item.gesture)&&item.prop?.code) rules.gesture.both=true;
  rules.previous=locks.performance?.previous?.[role];
  const first=resolvePerformance(state,rules);
  gazeTargetRule(item.gaze,first.active.prop&&item.prop,state.prop,rules.gaze);
  const model={state,item,rules,...resolvePerformance(state,rules)};
  const needsPeer=role!=='single'&&(state.gaze.id==='look-mutual'||item.gaze?.code==='Z05');
  const other=!peer&&needsPeer?modelFor(locks,role==='A'?'B':'A',catalog,context,true):null;
  return coordinateEyes(model,locks,role,other,peer);
}
export function changeModel(locks,role,patch,catalog,pool) {
  const next=changePerformance(locks,role,patch,pool);
  for(const k of Object.keys(patch)) {
    if (role!=='single'||!('id' in patch[k])) continue;
    const {id}=next.performance[role][k];
    const classic = k==='expression' && id!=='none' && id!=='random'||catalog[k].find(o=>o.id===id)?.original;
    next[keyFor(k,role)] = classic ? id : id==='random' ? (k==='expression'?'':'random') : k==='expression' ? noneExpression : 'none';
    if(k==='prop') next.captureStyleId='standard';
  }
  if(Object.values(patch).some(v=>v.locked)){
    const s=readPerformance(locks,role);
    const winners=Object.fromEntries(keys.filter(k=>s[k].locked&&s[k].id!=='none').map(k=>[k,true]));
    next.performance.previous={...locks.performance?.previous,[role]:winners};
  }
  return next;
}
export function fieldsFor(k,o,s) {
  if(k==='gesture' && o?.code) return gestureFields(o,s);
  if(k==='prop' && o?.code) return propFields(o,s);
  if(k==='expression' && o?.code) return expressionFields(o,s);
  if(k==='head' && o?.code) return headFields(o,s);
  if(k==='gaze' && o?.code) return gazeFields(o,s);
  return {};
}

// Only explicit edits in the classic controls replace a saved B2 entry.
// A wardrobe/pose transition is not an edit to its paused dependents.
export function syncClassic(prev,next,changed,controls) {
  if(!prev.performance?.single||next.subjectCount==='2')return next;
  const patch={};
  for(const k of keys){
    const key=keyFor(k,'single');
    if(!changed.includes(key))continue;
    if(prev.performance.single[k]?.locked)next[key]=prev[key];
    else patch[k]={id:next[key]===noneExpression?'none':next[key]||'random'};
  }
  return Object.keys(patch).length?changeModel(next,'single',patch,catalogFor(controls),'classic'):next;
}

export function mutualGaze(locks,catalog,context){
  if(locks.subjectCount!=='2')return locks;
  let next=locks;
  for(const role of ['A','B']){
    const g=readPerformance(locks,role).gaze;
    if(g.locked&&g.id!=='look-mutual')return locks;
    if(!g.locked)next=changeModel(next,role,{gaze:{id:'look-mutual'}},catalog);
  }
  return ['A','B'].every(r=>modelFor(next,r,catalog,context).active.gaze?.id==='look-mutual')?next:locks;
}
