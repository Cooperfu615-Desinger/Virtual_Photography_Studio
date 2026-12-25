const m=await import('../../../webapp/src/lib/observationCaptureMode.js');
const {CAPTURE_GROUPS:G,resolveCapture,rerollCapture,captureConflict,captureOptionReason}=m;const N=G.map(g=>[g.key,g.label]);
// 1. picking one option while everything is random: how many others change?
let p=resolveCapture({seed:7}).profile;const by={};let total=0,changed=0,sceneChanged=0;
for(let i=0;i<150;i++){p=rerollCapture(p).profile;for(const g of G)for(const o of g.options){if(o.id===p.selected[g.key])continue;
 const n=resolveCapture({...p,selected:{...p.selected,[g.key]:o.id},fixed:{...p.fixed,[g.key]:true}});if(n.error)continue;
 const d=G.filter(x=>x.key!==g.key&&n.profile.selected[x.key]!==p.selected[x.key]).map(x=>x.key);total++;by[g.key]??={n:0,c:0,s:0};by[g.key].n++;if(d.length){changed++;by[g.key].c++}if(d.includes('scene')){sceneChanged++;by[g.key].s++}}}
console.log('pick-one changes others',(changed/total*100).toFixed(1)+'%','scene',(sceneChanged/total*100).toFixed(1)+'%',Object.fromEntries(Object.entries(by).map(([k,v])=>[k,Math.round(v.c/v.n*100)+'% / scene '+Math.round(v.s/v.n*100)+'%'])));
// 2. availability per scene
for(const s of G[0].options)console.log(s.zh.padEnd(16),N.slice(1,8).filter(([k])=>k!=='lens'&&k!=='texture'&&k!=='discovery').map(([k,l])=>l+':'+G.find(g=>g.key===k).options.filter(o=>!captureConflict({scene:s,[k]:o})).length).join(' '));
// 3. draws distribution
const c={};let q=resolveCapture({seed:3}).profile;for(let i=0;i<4000;i++){q=rerollCapture(q).profile;for(const g of G){c[g.key]??={};c[g.key][q.selected[g.key]]=(c[g.key][q.selected[g.key]]||0)+1}}
for(const g of G)console.log(g.key,Object.entries(c[g.key]).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/40).toFixed(1)).join(', ').slice(0,900));
