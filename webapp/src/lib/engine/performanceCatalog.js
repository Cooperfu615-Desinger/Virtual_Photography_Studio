import {gazes,gazeRule,gazeFields,gazeTargetRule} from './performanceGaze.js';
import {heads,headFields,headRule} from './performanceHead.js';
import {expressions,expressionFields,expressionRule} from './performanceExpressions.js';
import {props,propFields,propRule} from './performanceProps.js';
import {gestures,gestureFields,gestureRule} from './performanceGestures.js';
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
export function modelFor(locks,role,catalog,context={}) {
  const state = readPerformance(locks,role);
  const item = {},rules = {};
  for(const k of keys) {
    if(state[k].id===noneExpression) state[k]={...state[k],id:'none'};
    const option = item[k] = catalog[k].find(o=>o.id===state[k].id);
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
  const first=resolvePerformance(state,rules);
  gazeTargetRule(item.gaze,first.active.prop&&item.prop,state.prop,rules.gaze);
  return {state,item,rules,...resolvePerformance(state,rules)};
}
export function changeModel(locks,role,patch,catalog,pool) {
  const next=changePerformance(locks,role,patch,pool);
  for(const k of Object.keys(patch)) {
    if (role!=='single' && k!=='expression') continue;
    const {id}=next.performance[role][k];
    const classic = k==='expression' && id!=='none' && id!=='random'||catalog[k].find(o=>o.id===id)?.original;
    next[keyFor(k,role)] = classic ? id : id==='random' ? (k==='expression'?'':'random') : k==='expression' ? noneExpression : 'none';
    if(k==='prop') next.captureStyleId='standard';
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
