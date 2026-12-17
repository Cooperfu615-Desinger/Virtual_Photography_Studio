// Requested choices are immutable. Resolution never consumes a random draw.
export const sections = {gesture:'手勢', prop:'道具', expression:'表情', head:'頭部', gaze:'視線'};
export const keys = Object.keys(sections);
export const keyFor = (part, role) => (part === 'head' ? 'headPosture' : part) + (role === 'single' ? '' : role) + 'Id';
export function readPerformance(locks, role = 'single') {
  const saved = locks.performance?.version === 2 && locks.performance[role];
  return Object.fromEntries(keys.map(k => {
    const value = saved?.[k];
    const id = locks[keyFor(k,role)];
    const fallback = k==='expression' && role==='single' && id==='' ? 'random':'none';
    return [k, value && typeof value.id === 'string' ? value : {id:id || fallback}];
  }));
}
export function changePerformance(locks, role, patch, pool = 'manual') {
  const state = readPerformance(locks, role);
  const order = 1 + Math.max(...keys.map(k=>Number(state[k].order)||0));
  for (const k of keys) {
    const delta = patch[k];
    if (!delta) continue;
    if ('locked' in delta) state[k] = {...state[k], locked:!!delta.locked};
    else if (!state[k].locked) {
      const retained = k==='gaze' && state.gaze.moodId ? {moodId:state.gaze.moodId} : {};
      state[k] = {...('id' in delta ? retained : state[k]),...delta,order,pool};
      if(k==='gaze'&&!state[k].moodId) delete state[k].moodId;
    }
  }
  return {...locks, performance:{...locks.performance,version:2,[role]:state}};
}

export function resolvePerformance(state, rules = {}) {
  const paused = {}, notes = {}, active = {}, hands = {...rules.support};
  const priority = (a,b) => Number(!!state[b].locked)-Number(!!state[a].locked) ||
    Number(state[a].pool==='expanded')-Number(state[b].pool==='expanded') ||
    (state[b].order||0)-(state[a].order||0);
  const sides = ['left','right'];
  const order = keys.filter(k=>state[k]?.id && state[k].id!=='none').sort(priority);
  const conflict = (k,other,why) => {
    if (state[k].locked && state[other]?.locked) {
      const reason = '需要處理 · '+why;
      if (!rules.previous?.[other]) {
        delete active[other];
        paused[other] = reason;
        for (const side of sides) if(hands[side]===other) delete hands[side];
      } else notes[other] = reason;
      paused[k] = reason;
    } else paused[k] = why;
  };
  for (const k of order) {
    const rule = rules[k] || {};
    if (rule.reason) paused[k] = rule.reason;
    else {
      active[k] = {...state[k]};
      if (rule.note) notes[k] = rule.note;
    }
  }
  // Allocate required sides first when a flexible hand can move out of the way.
  const pair = order.filter(k=>active[k] && ['gesture','prop'].includes(k));
  if(pair.length===2&&pair.every(k=>state[k].locked)&&rules.previous?.[pair[1]]&&!rules.previous?.[pair[0]])pair.reverse();
  const required = k => rules[k]?.side || (sides.includes(state[k].hand) ? state[k].hand : '');
  for (const k of pair) {
    if (!active[k]) continue;
    const rule = rules[k] || {};
    const other = pair.find(x=>x!==k);
    const both = rule.both || state[k].hand==='both';
    const preferred = required(k) || sides.find(s=>!hands[s] && (!other || required(other)!==s));
    const side = preferred || sides.find(s=>!hands[s]);
    const occupied = both ? sides.find(s=>hands[s]) : side && hands[side] ? side : null;
    if (occupied || !side || (other && active[other]?.used && rule.contact && rule.contact===rules[other]?.contact)) {
      delete active[k];
      conflict(k,occupied ? hands[occupied] : other,'手部或接觸位置已占用');
    } else {
      active[k].used = both ? 'both' : side;
      for (const s of both ? sides : [side]) hands[s] = k;
    }
  }
  if (active.expression && rules.expression?.closed && active.gaze) {
    paused.gaze = '閉眼期間保留視線';
    delete active.gaze;
  }
  if (active.expression && ['prop','gesture'].some(k=>active[k] && rules[k]?.contact==='mouth')) {
    active.expression.mouthBusy = true;
    notes.expression = '嘴部接觸中，暫停嘴型';
  }
  return {active,paused,notes,hands};
}
export function swapPerformance(state,rules) {
  const {gesture:g,prop:p} = resolvePerformance(state,rules).active;
  if (!g || !p || g.locked || p.locked || rules.gesture?.side || rules.prop?.side ||
    [g.used,p.used].includes('both')) return null;
  return {gesture:{hand:p.used},prop:{hand:g.used}};
}
