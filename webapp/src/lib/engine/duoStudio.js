import {actions,variations} from './duoActions.js';
import {positions} from './duoDirection.js';
import {perform,expressions} from './duoPerformance.js';
import {composePair,composition} from './duoComposition.js';
import {capturePair,captureFields} from './duoCapture.js';

export const stageFields={
  action:['雙人指定動作',Object.fromEntries(actions.map(a=>[a.id,[a.zh,a.en]]))],
  lead:['主動人物',{A:['人物 1'],B:['人物 2']}],
  position:['畫面位置',positions],variation:['自然變化',variations],
};
export const personFields=Object.fromEntries(['A','B'].flatMap((r,i)=>Object.entries(expressions).map(([key,[label,options]])=>[key+r,['人物 '+(i+1)+' · '+label,options]])));
export const cameraFields={...composition,...captureFields};
const fields={...stageFields,...personFields,...cameraFields};
export function readStudio(raw) {
  if (!raw || typeof raw!=='object') return;
  const selected=Object.entries(fields).filter(([k,[,options]])=>typeof raw[k]==='string' && Object.hasOwn(options,raw[k]));
  if (selected.length) return Object.fromEntries(selected.map(([k])=>[k,raw[k]]));
}
export function resolveStudio(s) {
  const parts=[perform(s),composePair(s),capturePair(s)];
  const paused=parts.flatMap(p=>p.paused);
  return {text:parts.map(p=>p.text).filter(Boolean).join(' '),paused:paused.map(k=>fields[k][0]),
    label:Object.entries(s).filter(([k])=>!paused.includes(k)).map(([k,v])=>fields[k][1][v][0]).join(' · ')};
}

export function ownsPerformance(s) {
  return Boolean(s && (s.action || Object.keys(personFields).some(k=>s[k])));
}
export function alternative(ids,current,random=Math.random) {
  const pool=ids.filter(id=>id!==current);
  return pool[Math.floor(random()*pool.length)];
}
