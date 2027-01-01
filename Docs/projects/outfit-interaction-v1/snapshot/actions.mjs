// 重建 actions.json：node Docs/projects/outfit-interaction-v1/snapshot/actions.mjs
import fs from 'node:fs';
const root = new URL('../../../../webapp/src/lib/engine', import.meta.url).href;
const s = await import(root + '/specifiedActions.js'), g = await import(root + '/gazeGesture.js'), e = await import(root + '.js');
const out = {};
for (const o of e.getLockControls().find(c => c.key === 'specifiedActionId').options) {
  const a = s.getSpecifiedAction({ specifiedActionId: o.id, subjectCount: '1' }, { ignoreOwners: true });
  if (!a) continue;
  const family = /倚靠/.test(o.zh) ? 'leaning' : a.family;
  out[o.id] = { zh: o.zh, family, free: g.actionAcceptsGesture(a), back: o.zh === '回眸看鏡頭', en: a.en };
}
fs.writeFileSync(new URL('actions.json', import.meta.url), JSON.stringify(out));
console.log(Object.keys(out).length, Object.values(out).filter(a => a.free).length);
