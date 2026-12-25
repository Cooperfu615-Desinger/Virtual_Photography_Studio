// 雙人草圖核心：Prompt 由正式引擎產生；新內容只在草圖裡加進選項表，不改寫任何正式程式。
import {createEmptyLocks,createSeededRandom,generatePrompts,getLockControls} from '../../../webapp/src/lib/engine.js';
import {buildPage1GenerationPromptCards} from '../../../webapp/src/lib/page1PromptOutputs.js';
import {actions} from '../../../webapp/src/lib/engine/duoActions.js';
import {stageFields,cameraFields,personFields,resolveStudio} from '../../../webapp/src/lib/engine/duoStudio.js';
import {expressions} from '../../../webapp/src/lib/engine/duoPerformance.js';
import * as N from './new-content.mjs';
import * as W from './wear.js';
export {W};
export const {LOOKS,SHOTS,STORIES,MATCH,TONES,NEED}=N;
const controls=getLockControls(),list=k=>controls.find(c=>c.key===k).options,OWNS={a:'hand1',b:'hand2',x:'gaze1',y:'gaze2',h:'head1',i:'head2'};
const FRESH=new Set();
for(const [group,id,zh,en,flags] of N.NEW_ACTIONS){const a={group,id,zh,en,owns:Object.keys(OWNS).filter(f=>flags.includes(f)).map(f=>OWNS[f]),fixed:false,fresh:true};actions.push(a);stageFields.action[1][id]=[zh,en]}
for(const [table,add] of [[expressions.face[1],N.NEW_FACE],[expressions.gaze[1],N.NEW_GAZE],[expressions.head[1],N.NEW_HEAD],[expressions.hand[1],N.NEW_HAND],[cameraFields.layout[1],N.NEW_LAYOUT]])for(const k in add){table[k]=add[k];FRESH.add(k)}
export const FIG=Object.fromEntries(N.FIG);
export const GROUPS=[...new Set(actions.map(a=>a.group))];
const pick=(key,nums)=>nums.map(n=>({n,...list(key)[n]}));
const short=o=>({id:o.id,n:o.n,zh:o.zh.replace(/^(室內|戶外|其他|套裝|連身)：((短版|長版)｜)?/,'').replace(/ \(.*\)$/,'')});
const table=(key,label,skip)=>[{id:'',zh:skip},...Object.entries(cameraFields[key][1]).map(([id,[zh]])=>({id,zh,fresh:FRESH.has(id)&&key==='layout'}))];
// 神情照片沿用正式版的表情圖。
const EX=list('expressionAId'),ex=zh=>EX.find(o=>o.zh===zh).id;
export const FACE={smile:ex('柔和微笑'),laugh:ex('開懷大笑'),serious:ex('平靜淡然'),surprise:ex('輕微驚訝'),grin:ex('俏皮忍笑'),speak:ex('自然喜悅'),shy:ex('害羞淺笑'),closed:ex('閉眼享受'),focus:ex('專注認真'),sleepy:ex('剛睡醒')};
export const OPT={
 face:pick('facialFeaturesAId',[1,2,3,4,5,6]).map(short),body:pick('bodyTypeAId',[0,1,2,3,4,6]).map(short),
 hair:pick('hairstyleAId',Array.from({length:31},(_,i)=>i+1)).map(short),hairColor:pick('hairColorAId',Array.from({length:13},(_,i)=>i+1)).map(short),
 skin:list('skinDetailsAId').filter(o=>o.zh!=='全無').map(short),hairState:list('hairStylingStateAId').filter(o=>o.zh!=='全無').map(short),
 action:actions.map(a=>({...a,...FIG[a.id]})),look:LOOKS,
 scene:N.SCENES.map(s=>({...short({...list('locationId')[s.at],n:s.at}),key:s.id,kind:s.kind,tags:s.tags})),
 light:Object.entries(N.LIGHTS).flatMap(([kind,ns])=>pick('lightingId',ns).map(o=>({...short(o),kind}))),
 framing:[[1,11,'大頭照'],[2,6,'半身'],[3,7,'膝上'],[4,8,'全身']].map(([id,n,zh])=>({id,zh,real:list('framingId')[n].id})),
 orbit:pick('orbitId',[1,2,3,4,5,6,7,8]).map(o=>({id:o.n,zh:o.zh.replace(/ \d+ 度/,''),real:o.id})),
 lens:pick('lensId',[2,3,4,5,6,7,8]).map(o=>({id:o.n,zh:o.zh.replace(/ \(.*\)/,''),real:o.id})),
 layout:table('layout','','不指定'),source:table('source','','不指定'),moment:table('moment','','不指定'),
};
export const get=(k,id)=>OPT[k].find(o=>o.id===id);
export const sceneId=key=>OPT.scene.find(s=>s.key===key).id,lightId=n=>OPT.light.find(l=>l.n===n).id;
export const FINE=Object.fromEntries(Object.entries(expressions).map(([k,[label,o]])=>[k,{label,options:Object.entries(o).map(([id,[zh]])=>({id,zh,fresh:FRESH.has(id)}))}]));
// 規則：每一條都說得出原因，以及可以換掉哪些項目來解決。
const BACK=[4,5,6],OWN_VIEW=['reverse','profile','parallel','silhouette','turn','sitback'];
const LAYOUTS={faces:s=>s.framing===1,wide:s=>s.framing===4,back:s=>s.orbit===5,overhead:s=>FIG[s.action].prop.includes('stack')||FIG[s.action].need==='floor'};
const faceToFace=f=>/>/.test(f.l)&&/</.test(f.r);
const camera=s=>[s.fine.gazeA,s.fine.gazeB].includes('camera');
export function studioOf(s){
 const a=get('action',s.action),roles=s.lead==='B'?['B','A']:['A','B'],owned=a.owns.map(k=>k.replace(/[12]$/,n=>roles[n-1])),look={};
 for(const [k,v] of Object.entries(s.fine))if(v&&!owned.includes(k))look[k]=v;
 const o={action:s.action,lead:s.lead,...look,layout:s.layout,source:s.source,moment:s.moment};if(!a.fixed)o.position=s.position;
 return {studio:Object.fromEntries(Object.entries(o).filter(([,v])=>v)),owned:Object.keys(s.fine).filter(k=>s.fine[k]&&owned.includes(k))};
}
export function problems(s){
 const f=FIG[s.action],a=get('action',s.action),scene=get('scene',s.scene),out=[],add=(why,...keys)=>out.push({why,keys});
 if(f.need&&!scene.tags.includes(f.need))add(`「${a.zh}」需要${NEED[f.need]}`,'scene','action');
 if(s.framing<f.crop)add(`「${a.zh}」要拍到${get('framing',f.crop).zh}才看得出來`,'framing','action');
 if(get('light',s.light).kind!==scene.kind)add(`這個光線不適合「${scene.zh}」`,'light','scene');
 if(['umbrella','rain'].includes(s.action)&&![15,16].includes(get('light',s.light).n))add(`「${a.zh}」要搭配雨天`,'light','action');
 if(OWN_VIEW.includes(s.action)&&s.orbit!==1)add(`「${a.zh}」要從正面拍`,'orbit','layout','action');
 if(s.orbit===5&&s.layout!=='back')add('從背後拍要搭配「背影同行」構圖','orbit','layout');
 if(BACK.includes(s.orbit)&&camera(s))add('從背後拍看不到她們看鏡頭','orbit','look');
 if(BACK.includes(s.orbit)&&['self','mirror'].includes(s.source))add('自拍不會從背後拍','source','orbit');
 if(s.layout&&LAYOUTS[s.layout]&&!LAYOUTS[s.layout](s))add(`「${get('layout',s.layout).zh}」不適合目前的景別、方位或動作`,'layout','framing','orbit',...(s.layout==='overhead'?['action']:[]));
 if(['shoulder','side'].includes(s.layout)&&!faceToFace(f))add(`「${get('layout',s.layout).zh}」要兩人面對面`,'layout','action');
 if(s.layout==='back'&&(f.prop||/sit|floor|cross|kneel|crouch/.test(f.l+f.r)||a.owns.some(k=>/gaze|head/.test(k))))add('背影構圖適合站著或走路的動作','layout','action');
 if(['self','mirror'].includes(s.source)&&s.framing===4)add('手持自拍拍不到全身','source','framing','action');
 if(s.source==='mirror'&&!scene.tags.includes('mirror'))add('鏡面自拍需要有鏡子的場景','source','scene');
 if(s.source==='self'&&/walk|run|lie|prone|recl/.test(f.l+f.r))add('這個動作不適合手持自拍','source','action');
 const st=studioOf(s).studio,paused=resolveStudio(st).paused;
 if(paused.some(x=>x==='雙人構圖'))add('這個構圖和其他設定不能一起用','layout');
 if(paused.some(x=>x==='拍攝來源'))add(`「${a.zh}」的手有別的事要做，不能同時自拍`,'source','action');
 return out;
}
const COST={source:1,layout:1,orbit:2,framing:3,light:3,look:4,scene:9,action:12};
const shuffle=(a,r=Math.random)=>a.map(x=>[r(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const withLook=(s,id)=>({...s,look:id,fine:{...get('look',id).set}});
export const set=(s,k,v)=>k==='look'?withLook(s,v):{...s,[k]:v};
const FIELD_KEYS=['action','look','scene','light','framing','orbit','lens','layout','source','moment','lead','position'];
// 套用 force；其他項目盡量不動。固定的項目不會被換掉，換不動就回傳 null。
export function solve(state,force={},pins=[],opts={}){
 // 每次修一個衝突；走進死路就換一條路重試。
 for(let i=0;i<16;i++){const r=repair(state,force,pins,opts,i);if(r)return r}
 // 仍然卡住時，從隨機的動作與場景重新出發。
 const open=['action','scene'].filter(k=>!(k in force)&&!pins.includes(k)&&(!opts.free||opts.free.includes(k)));
 for(let i=0;open.length&&i<30;i++){let t=state;for(const k of open)t=set(t,k,any(OPT[k]).id);const r=repair(t,force,pins,opts,i%4);if(r)return {s:r.s,changed:FIELD_KEYS.filter(k=>!(k in force)&&r.s[k]!==state[k])}}
 return null;
}
function repair(state,force,pins,{free},noise){
 let s=state;for(const k in force)s=set(s,k,force[k]);
 const held=k=>k in force||pins.includes(k)||free&&!free.includes(k);
 for(let step=0;step<14;step++){
  const now=problems(s);if(!now.length)return {s,changed:FIELD_KEYS.filter(k=>!(k in force)&&s[k]!==state[k])};
  let best=null;
  for(const k of new Set(now.flatMap(p=>p.keys))){if(held(k))continue;for(const o of shuffle(OPT[k])){if(o.id===s[k])continue;const t=set(s,k,o.id),left=problems(t),score=left.reduce((n,p)=>n+20+(now.some(q=>q.why===p.why)?45:0)+(p.keys.every(held)?200:0),0)+COST[k]+Math.random()*noise*3+(['layout','source'].includes(k)&&o.id?0.5:0)+(k==='framing'?Math.abs(o.id-s.framing)*.2:0)+(k==='action'&&o.group!==get('action',s.action).group?.5:0);if(!best||score<best.score)best={score,t}}}
  if(!best||best.score>=200)return null;s=best.t;
 }
 return null;
}
const any=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
export const SHOT_KEYS=['framing','orbit','lens','layout','source','moment'];
export const shotOf=s=>SHOTS.find(x=>SHOT_KEYS.every(k=>x.set[k]===s[k]));
// 抽選：先決定要抽的項目，再修到相容；盡量不牽動沒有要抽的項目。
export function roll(state,keys,pins=[]){
 const mine=keys.filter(k=>!pins.includes(k));let backup=null;
 for(let i=0;i<60;i++){
  let s=state;
  if(mine.includes('action')){const g=any(GROUPS);s=set(s,'action',any(OPT.action.filter(a=>a.group===g&&a.id!==state.action)).id)}
  if(mine.includes('scene'))s=set(s,'scene',any(OPT.scene.filter(o=>o.id!==state.scene)).id);
  if(mine.includes('look'))s=set(s,'look',any(OPT.look.filter(o=>o.id!==state.look)).id);
  if(mine.includes('light'))s=set(s,'light',any(OPT.light.filter(o=>o.kind===get('scene',s.scene).kind)).id);
  if(mine.includes('framing')){const x=any(SHOTS.filter(x=>x!==shotOf(state)));for(const k of SHOT_KEYS)if(!pins.includes(k))s=set(s,k,x.set[k])}
  const main=['action','scene'].filter(k=>mine.includes(k)),r=solve(s,Object.fromEntries((i<40?main:[]).map(k=>[k,s[k]])),pins,i<30&&!mine.includes('light')?{free:[...mine,...(mine.includes('scene')?['light']:[])]}:{});
  if(!r)continue;const changed=FIELD_KEYS.filter(k=>r.s[k]!==state[k]);
  if(mine.includes('action')&&r.s.action===state.action||mine.includes('scene')&&r.s.scene===state.scene||mine.includes('framing')&&!changed.some(k=>SHOT_KEYS.includes(k))){backup||={s:r.s,changed};continue}
  return {s:r.s,changed};
 }
 return backup;
}
// 兩個人：抽到的五官、體態、髮型、髮色一定不同。
export function rollPeople(p,pins=[]){
 const next={A:{...p.A},B:{...p.B}};
 for(const r of ['A','B'])if(!pins.includes('person'+r)){next[r].skin=any(OPT.skin).id;next[r].hairState=any(OPT.hairState).id}
 for(const k of ['face','body','hair','hairColor'])for(const r of ['A','B'])if(!pins.includes('person'+r)){const other=next[r==='A'?'B':'A'][k];next[r][k]=any(OPT[k].filter(o=>o.id!==other&&o.id!==p[r][k])).id}
 return next;
}
// 穿搭搭配：需要換色的搭配，遇到不能換色的衣服會先換一身。
const COLORED=['tone','bw','style','same'];
export function dress(p,match,pins=[]){
 const next={A:{...p.A},B:{...p.B}},free=r=>!pins.includes('outfit'+r),other=r=>r==='A'?'B':'A',id=w=>W.mains(w).map(m=>W.worn(w,m).id).join();
 if(COLORED.includes(match))for(const r of ['A','B'])if(free(r)&&!W.paintable(next[r].w))next[r].w=W.random(true);
 if(match==='style'||match==='same'){if(free('B'))next.B.w=next.A.w;else if(free('A'))next.A.w=next.B.w}
 else while(id(next.A.w)===id(next.B.w)&&(free('A')||free('B')))next[free('B')?'B':'A'].w=W.random(COLORED.includes(match));
 if(!COLORED.includes(match))return next;
 let [a,b]=match==='bw'?['black','white']:match==='tone'?shuffle(any(TONES).slice(1)):match==='same'?[any(N.COLORS)].flatMap(c=>[c,c]):shuffle(N.COLORS);
 if(match==='same'){if(!free('A'))b=W.colorOf(next.A.w);if(!free('B'))a=W.colorOf(next.B.w)}
 if(free('A')&&W.paintable(next.A.w))next.A.w=W.paint(next.A.w,a);if(free('B')&&W.paintable(next.B.w))next.B.w=W.paint(next.B.w,b);
 return next;
}
export function rollOutfits(p,match,pins=[]){
 const next={A:{...p.A},B:{...p.B}};for(const r of ['A','B'])if(!pins.includes('outfit'+r))next[r].w=W.random(COLORED.includes(match));
 return dress(next,match,pins);
}
// 沒有放進草圖的項目固定為「全無」，避免偷偷抽到畫面上看不到的東西。
const BASE=(()=>{const b=createEmptyLocks();for(const c of controls){if(b[c.key]!=='')continue;const none=c.options.find(o=>o.id==='none'||/全無/.test(o.zh)||/:none$|-none$/.test(o.id));if(none)b[c.key]=none.id}return {...b,subjectCount:'2'}})();
export function locksOf(s){
 const l={...BASE,locationId:s.scene,lightingId:s.light,framingId:get('framing',s.framing).real,orbitId:get('orbit',s.orbit).real,lensId:get('lens',s.lens).real,angleId:list('angleId').find(o=>/平視/.test(o.zh)).id,duoStudio:studioOf(s).studio};
 for(const r of ['A','B']){const p=s.p[r];l[`facialFeatures${r}Id`]=p.face;l[`bodyType${r}Id`]=p.body;l[`hairstyle${r}Id`]=p.hair;l[`hairColor${r}Id`]=p.hairColor;if(p.skin)l[`skinDetails${r}Id`]=p.skin;if(p.hairState)l[`hairStylingState${r}Id`]=p.hairState;Object.assign(l,W.locks(p.w,r))}
 return l;
}
export function cards(locks){return buildPage1GenerationPromptCards(generatePrompts(1,locks,[],{writingVersions:true,random:createSeededRandom('duo')})[0]).map(({id,title,value})=>({id,title,value}))}
// Midjourney 與 Nano Banana 的人物段落寫 The first woman，動作段落卻寫 Woman 1。草圖統一成同一種稱呼。
const sameName=t=>/The first woman/.test(t)?t.replace(/(^|[.\n]\s*)?\bWoman ([12])\b/g,(_,start,n)=>(start===undefined?'the ':start+'The ')+(n==='1'?'first':'second')+' woman'):t;
export const prompts=s=>cards(locksOf(s)).map(c=>({...c,value:sameName(c.value)}));
// 每件單品的每個細節，實際跑正式引擎看文字有沒有改變。A、B 各測一件，互不影響。
export function findEffect(){
 const out={},base={face:OPT.face[0].id,body:OPT.body[0].id,hair:OPT.hair[0].id,hairColor:OPT.hairColor[0].id},under=W.put(W.put({},'top',W.slot('top').items[0].id),'bottom',W.slot('bottom').items[0].id);
 const text=(a,b)=>generatePrompts(1,locksOf({p:{A:{...base,w:a},B:{...base,w:b}},action:'stand',lead:'A',position:'',look:'together',fine:{},scene:sceneId('white'),light:lightId(34),framing:4,orbit:1,lens:4,layout:'',source:'',moment:''}),[],{random:createSeededRandom('c')})[0].grokPrompt.split('Woman 2:');
 const jobs=W.SLOTS.flatMap(s=>s.details.length?s.items.map(o=>({o,s,w:W.put(['special','preset','dress'].includes(s.id)?{}:under,s.id,o.id)})):[]);
 for(let i=0;i<jobs.length;i+=2){const pair=[jobs[i],jobs[i+1]||jobs[i]],plain=text(pair[0].w,pair[1].w);for(const j of pair)out[j.o.id]=[];
  for(const at of [0,-1])for(let d=0;d<Math.max(...pair.map(j=>j.s.details.length));d++){const mod=pair.map(j=>j.s.details[d]?W.detail(j.w,j.s.details[d].key,j.s.details[d].options.at(at).id):j.w),now=text(...mod);pair.forEach((j,k)=>{if(j.s.details[d]&&now[k]!==plain[k]&&!out[j.o.id].includes(j.s.details[d].key))out[j.o.id].push(j.s.details[d].key)})}}
 return out;
}
