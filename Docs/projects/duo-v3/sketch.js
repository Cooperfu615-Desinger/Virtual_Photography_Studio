const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,I={
 pin:svg('<path d="M12 17v5M9 3h6l-1 7 4 3v2H6v-2l4-3z"/>'),undo:svg('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>'),redo:svg('<path d="M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3"/>'),
 dice:svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01"/>'),copy:svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 011-1h9"/>'),swap:svg('<path d="M7 7h13l-4-4M17 17H4l4 4"/>')};
const {W,OPT,LOOKS,SHOTS,STORIES,MATCH,GROUPS,FINE,SHOT_KEYS}=Core,NAME={A:'人物 1',B:'人物 2'},ROLES=['A','B'],other=r=>r==='A'?'B':'A';
const LABEL={story:'情境',personA:'人物 1',personB:'人物 2',outfitA:'人物 1 穿搭',outfitB:'人物 2 穿搭',match:'穿搭搭配',action:'雙人動作',look:'神情與視線',scene:'場景',light:'光線',shot:'拍法',framing:'景別',orbit:'拍攝方位',lens:'鏡頭',layout:'雙人構圖',source:'誰在拍',moment:'抓拍時機',lead:'主動的人',position:'站位'};
const PART={face:'五官',hair:'髮型',hairColor:'髮色',hairState:'頭髮狀態',body:'體態',skin:'膚質'};
const opt=(k,id)=>Core.get(k,id),first=k=>OPT[k][0].id;
const byName=(slot,zh)=>W.slot(slot).items.find(o=>o.zh===zh).id;
const start=()=>{const p={A:{face:OPT.face[1].id,hair:OPT.hair[8].id,hairColor:OPT.hairColor[2].id,hairState:first('hairState'),body:first('body'),skin:first('skin')},B:{face:OPT.face[2].id,hair:OPT.hair[1].id,hairColor:OPT.hairColor[4].id,hairState:first('hairState'),body:OPT.body[3].id,skin:OPT.skin[1].id}};
 let a=W.put({},'dress',byName('dress','針織長洋裝'));a=W.detail(a,'dress@ColorId','beige');a=W.put(a,'shoes',byName('shoes','尖頭短靴'));a=W.put(a,'neck',byName('neck','立體愛心吊墜項鍊'));
 let b=W.put({},'top',byName('top','襯衫'));b=W.detail(b,'top@ColorId','white');b=W.put(b,'bottom',byName('bottom','A 字長裙'));b=W.detail(b,'bottom@ColorId','dark-green');b=W.put(b,'outerwear',byName('outerwear','西裝外套'));b=W.put(b,'shoes',byName('shoes','樂福鞋'));p.A.w=a;p.B.w=b;
 return {...storyState({p,match:'own',lead:'A',position:'',pins:[],more:[],at:0},STORIES[1].set),p}};
let S,past=[],next=[],ui={field:'action',part:'face',slot:'',cat:'',tab:'shot',group:'',out:0,view:'set',did:'',scroll:{}},timer;
// 連拍的第 2、3 張只換動作與神情，其他相同。
const at=(s,i=s.at)=>i?{...s,...s.more[i-1]}:s,cur=()=>at(S);
function storyState(s,x){let t={...s,more:[],at:0};for(const [k,v] of Object.entries(x)){if(k==='shot')t={...t,...SHOTS.find(q=>q.id===v).set};else if(k==='match')t.match=v;else t=Core.set(t,k,k==='scene'?Core.sceneId(v):k==='light'?Core.lightId(v):v)}return t}
const pinKeys=s=>s.pins.flatMap(k=>k==='shot'?SHOT_KEYS:[k]),changedNames=(ks,s)=>[...new Set(ks.map(k=>SHOT_KEYS.includes(k)&&Core.shotOf(s)?'shot':k))].map(k=>`${LABEL[k]}「${valueName(k,s)}」`).join('、');
function valueName(k,s=cur()){
 if(k==='story')return STORIES.find(x=>Object.entries(x.set).every(([f,v])=>f==='shot'?Core.shotOf(s)?.id===v:f==='scene'?s.scene===Core.sceneId(v):f==='light'?s.light===Core.lightId(v):s[f]===v))?.zh||'自己搭配';
 if(k==='shot')return Core.shotOf(s)?.zh||'自己調整的組合';if(k==='match')return MATCH.find(m=>m.id===s.match).zh;if(k==='look')return opt('look',s.look).zh+(JSON.stringify(s.fine)===JSON.stringify(opt('look',s.look).set)?'':'（已微調）');
 if(/^person/.test(k)){const q=s.p[k.at(-1)];return [opt('face',q.face),opt('hair',q.hair)].map(o=>o.zh).join('、')}if(/^outfit/.test(k))return mainName(s.p[k.at(-1)].w);
 return opt(k,s[k])?.zh||'不指定'}
const zhOf=(slot,key,v)=>W.slot(slot).details.find(d=>d.key===key)?.options.find(o=>o.id===v)?.zh||'';
const pieceName=(w,slot)=>{const o=W.worn(w,slot);if(!o)return '';const c=W.slot(slot).details.find(d=>d.zh==='顏色'&&w[d.key]);return (c?zhOf(slot,c.key,w[c.key])+' ':'')+o.zh};
const mainName=w=>{const pal=w['topBottomPalette@Id'];return (W.mains(w).map(m=>pieceName(w,m)).join('＋')||'還沒選衣服')+(pal?`（${zhOf('top','topBottomPalette@Id',pal)}）`:'')};
const extras=w=>W.SLOTS.filter(x=>!W.MAINS.includes(x.id)&&W.worn(w,x.id)).map(x=>pieceName(w,x.id));
function commit(s,did=''){past.push(S);if(past.length>60)past.shift();next=[];S=s;ui.did=did;draw()}
// 連拍的另外兩張要各有不同動作，而且用同一個場景與拍法。
const FIXED=['scene','light','lead','position',...SHOT_KEYS];
function spread(s){const used=[s.action],group=opt('action',s.action).group;const more=[];
 for(const m of s.more){let r=!used.includes(m.action)&&Core.solve({...s,...m},{action:m.action},FIXED);if(!r)for(const a of [...OPT.action].sort((a,b)=>(b.group===group)-(a.group===group)||Math.random()-.5)){if(used.includes(a.id))continue;r=Core.solve({...s,...m},{action:a.id},FIXED);if(r)break}if(!r)return null;used.push(r.s.action);more.push({action:r.s.action,look:r.s.look,fine:r.s.fine})}return more}
function finish(s,did=''){if(!s.more.length)return commit(s,did);const more=spread(s);if(!more)return commit({...s,more:[],at:0},[did,'這個組合湊不出三個不同的動作，已改回一張'].filter(Boolean).join('。'));commit({...s,more},did)}
const moment=k=>k==='action'||k==='look';
function plan(force,s=S){const pins=pinKeys(s).filter(k=>!(k in force));
 if(s.at&&Object.keys(force).every(moment))return Core.solve(at(s),force,[...new Set([...pins.filter(k=>!moment(k)),...FIXED])]);return Core.solve(at(s,0),force,pins)}
function apply(force,what){const r=plan(force);if(!r)return toast('和固定的項目不能一起用，先放開圖釘');const did=r.changed.length?`${what}不能搭配原本的設定，一起換了${changedNames(r.changed,r.s)}`:'';
 if(S.at&&Object.keys(force).every(moment)){if([0,1,2].some(i=>i!==S.at&&at(S,i).action===r.s.action))return toast('另一張已經是這個動作');return commit({...S,more:S.more.map((m,i)=>i===S.at-1?{action:r.s.action,look:r.s.look,fine:r.s.fine}:m)},did)}
 finish({...S,...Object.fromEntries(['action','look','fine',...FIXED].map(k=>[k,r.s[k]])),at:force.action||force.look?0:S.at},did)}
const people=p=>commit({...S,p});
const REROLL={
 action(){const pins=pinKeys(S);if(S.pins.includes('action'))return toast('動作已固定，先放開圖釘');
  if(S.more.length){const taken=[0,1,2].map(i=>at(S,i).action);for(let i=0;i<60;i++){const r=Core.roll(at(S),['action','look'],[...pins.filter(k=>!moment(k)),...FIXED]);if(r&&!taken.includes(r.s.action)&&!Core.problems(r.s).length){const m={action:r.s.action,look:r.s.look,fine:r.s.fine};return commit(S.at?{...S,more:S.more.map((x,j)=>j===S.at-1?m:x)}:{...S,...m})}}return toast('這個場景和拍法沒有其他動作可以換了')}
  go(['action','look'],'動作')},
 people(){const p=Core.rollOutfits(Core.rollPeople(S.p,S.pins),S.match,S.pins);if(['personA','personB','outfitA','outfitB'].every(k=>S.pins.includes(k)))return toast('兩個人都固定了');people(p)},
 scene(){if(S.pins.includes('scene'))return toast('場景已固定，先放開圖釘');go(['scene','light'],'場景')},shot(){if(S.pins.includes('shot'))return toast('拍法已固定，先放開圖釘');go(SHOT_KEYS,'拍法')},
 all(){const p=Core.rollOutfits(Core.rollPeople(S.p,S.pins),S.match,S.pins);go(['action','look','scene','light',...SHOT_KEYS],'全部',p)}};
function go(keys,name,p){const r=Core.roll(at(S,0),keys,pinKeys(S));if(!r)return toast('固定的項目太多，抽不出組合');const also=r.changed.filter(k=>!keys.includes(k));finish({...S,...r.s,p:p||S.p,more:S.more,at:S.at,pins:S.pins},also.length?`換${name}時，一起換了${changedNames(also,r.s)}`:'')}
function burst(){const m={action:S.action,look:S.look,fine:S.fine},s={...S,at:0,more:[m,m]},more=spread(s);if(!more)return toast('這個場景和拍法湊不出三個不同的動作，換個拍法再試');commit({...s,more})}
const memo=new Map(),outputs=(i=S.at)=>{const s=at(S,i),key=JSON.stringify([s.p,s.action,s.fine,s.scene,s.light,s.lead,s.position,...SHOT_KEYS.map(k=>s[k])]);if(!memo.has(key)){if(memo.size>40)memo.clear();memo.set(key,Core.prompts(s))}return memo.get(key)};
const outName=o=>({gpt:'Gpt',grok:'Z-Image',ai:'Midjourney','nano-banana-2.1':'Nano Banana'}[o.id]||o.title);
const badge=r=>`<i class="who" style="--c:${COLOR[r]}">${r==='A'?1:2}</i>`,fresh=o=>o?.fresh?'<i>新</i>':'';
const pinBtn=k=>`<button class="ico pin" data-pin="${k}" aria-pressed="${S.pins.includes(k)}" aria-label="${S.pins.includes(k)?'放開':'固定'}${LABEL[k]}" title="固定後，抽選不會動到它">${I.pin}</button>`;
function row(k,{img='',can=true,o,main,sub}={}){return `<div class="item ${ui.field===k?'on':''}"><button class="go" data-field="${k}">${img}<span><b>${main||esc(valueName(k))}${fresh(o)}</b><small>${esc(sub??LABEL[k])}</small></span></button>${can?pinBtn(k):''}</div>`}
const pic=id=>IMG[id]?`<img src="${IMG[id]}" alt="">`:'<i class="nopic">無圖</i>';
const block=(title,body,cls='',extra='')=>`<section class="block ${cls}"><header><h4>${title}</h4>${extra}</header>${body}</section>`;
function who(r){const q=S.p[r],w=q.w,m=W.mains(w)[0];return `<section class="block who2" style="--c:${COLOR[r]}"><header><h4>${badge(r)}${NAME[r]}</h4></header>
 ${row('person'+r,{img:pic(q.hair),main:esc(opt('face',q.face).zh+'・'+opt('body',q.body).zh),sub:[opt('hair',q.hair).zh,opt('hairColor',q.hairColor).zh,opt('skin',q.skin).zh].join('・')})}
 ${row('outfit'+r,{img:m?pic(W.worn(w,m).id):'',main:esc(mainName(w)),sub:extras(w).join('、')||(m==='special'?'整套造型，已含鞋子與配件':'還沒加其他單品')})}</section>`}
function rail(){const s=cur();return `<div class="head"><h3>設定</h3><button class="ico" data-act="undo" aria-label="復原" ${past.length?'':'disabled'}>${I.undo}</button><button class="ico" data-act="redo" aria-label="重做" ${next.length?'':'disabled'}>${I.redo}</button></div>
 <div class="grps"><section class="block">${row('story',{can:false,sub:'情境：一次配好動作、場景與拍法'})}</section>
 ${who('A')}${who('B')}
 ${block('兩人搭配',`<div class="trio">${row('match',{can:false})}<button data-act="swapperson">交換<br>人物</button><button data-act="swapoutfit">交換<br>穿搭</button></div>`)}
 ${block('做什麼',row('action',{img:`<span class="mini shot" style="background-image:var(--bg${OPT.scene.findIndex(x=>x.id===s.scene)})">${thumb(s.action,s.lead)}</span>`,o:opt('action',s.action)})+row('look',{img:`<span class="mini">${headIcon(s.fine)}</span>`,o:opt('look',s.look)}),'cols')}
 ${block('在哪裡',row('scene',{img:pic(s.scene)})+row('light',{img:pic(s.light)}),'cols')}
 ${block('怎麼拍',row('shot',{img:`<span class="mini cam2">${dial(s.orbit)}</span>`,sub:[opt('framing',s.framing).zh,opt('orbit',s.orbit).zh,opt('lens',s.lens).zh].join('・')}))}</div>
 <div class="rnd four"><p class="muted">抽選（固定的不會換）</p>${rolls()}</div>`}
const rolls=()=>[['action','換動作'],['people','換兩個人'],['scene','換場景'],['shot','換拍法'],['all','全部重抽']].map(([k,t])=>`<button data-roll="${k}">${I.dice}${t}</button>`).join('');
function side(){const s=cur(),outs=outputs(),o=outs[Math.min(ui.out,outs.length-1)];
 return `<section class="card pic"><header><h3>示意</h3><span class="seg"><button data-act="single" aria-pressed="${!S.more.length}">單張</button><button data-act="burst" aria-pressed="${S.more.length>0}">連拍 3 張</button></span></header>
 <div class="frame">${stage(s,true)}</div>${S.more.length?`<div class="seg burst">${[0,1,2].map(i=>`<button data-at="${i}" aria-pressed="${S.at===i}">${i+1}. ${esc(opt('action',at(S,i).action).zh)}</button>`).join('')}</div>`:''}
 <p class="say"><b>${esc(opt('action',s.action).zh)}</b>・${esc(opt('look',s.look).zh)}<br><span>${esc(opt('scene',s.scene).zh)}・${esc(opt('framing',s.framing).zh)}</span></p></section>
 <section class="card out"><header><h3>生成</h3><span class="muted">${o.value.trim().length} 字元</span></header><div class="seg outs">${outs.map((x,i)=>`<button data-out="${i}" aria-pressed="${x===o}">${esc(outName(x))}</button>`).join('')}</div><pre class="box" tabindex="0">${esc(o.value.trim())}</pre>
 <div class="row acts"><button data-act="copy">${I.copy}複製</button>${S.more.length?'<button data-act="copyall">三張一起複製</button>':''}<button data-act="fav">加入最愛</button></div>
 <div class="gen"><select aria-label="模型"><option>Nano Banana</option><option>GPT Image</option><option>Grok Imagine</option></select><select aria-label="比例"><option>4:5</option><option>9:16</option><option>1:1</option><option>16:9</option></select><select aria-label="張數"><option>${S.more.length?'3 張':'1 張'}</option></select><button class="pri" data-act="gen">生成圖像</button></div></section>`}
const chips=(list,on,attr)=>`<div class="filters">${list.map(([v,t,f])=>`<button data-${attr}="${v}" aria-pressed="${on===v}">${esc(t)}${f?'<i class="new">新</i>':''}</button>`).join('')}</div>`;
const tile=(id,body,on,cls='')=>`<button class="tile ${cls}" data-pick="${esc(id)}" aria-pressed="${on}">${body}</button>`;
function alsoText(force){const s=cur();if(!Core.problems(Object.entries(force).reduce((t,[k,v])=>Core.set(t,k,v),s)).length)return {ok:true,text:''};const r=plan(force);return r?{ok:true,text:'會換：'+[...new Set(r.changed.map(k=>SHOT_KEYS.includes(k)?'拍法':LABEL[k]))].join('、')}:{ok:false,text:'和固定的項目衝突'}}
// 需要換場景的選項，縮圖直接用換過去的場景。
const sceneOf=force=>{const s=cur();if(!Core.problems(Object.entries(force).reduce((t,[k,v])=>Core.set(t,k,v),s)).length)return s.scene;return plan(force)?.s.scene||s.scene};
function sections(items,force,body,on){const ready=[],need=[];for(const o of items){const x=on(o)?{ok:true,text:''}:alsoText(force(o));(x.text?need:ready).push(`<button class="tile" data-pick="${esc(o.id)}" aria-pressed="${on(o)}" ${x.ok?'':'disabled'}>${body(o)}<span>${esc(o.zh)}${fresh(o)}${x.text?`<small class="also">${esc(x.text)}</small>`:''}</span></button>`)}
 return `${ready.length&&need.length?'<p class="sec">直接可用</p>':''}${ready.join('')}${need.length?`<p class="sec">會一起換掉其他設定</p>${need.join('')}`:''}`}
// 神情：正式版的表情照片，兩人並排。
const headIcon=v=>`<span class="faces">${ROLES.map(r=>{const id=Core.FACE[v['face'+r]];return id?`<img src="${IMG[id]}" alt="">`:'<i class="nopic">不指定</i>'}).join('')}</span>`;
// 雙人模式的 Prompt 不會因為景別拿掉衣服，所以只提醒拍不到。
const unseen=slot=>cur().framing<({shoes:4,legwear:3,bottom:2,waist:2}[slot]||0);
const paintDot=o=>o.pair?`linear-gradient(135deg,${o.pair[0]} 50%,${o.pair[1]} 50%)`:SWATCH[o.id.split(':').length>1?o.zh:o.id]||'#999';
function wardrobe(r){const w=S.p[r].w,main=W.mains(w)[0],slot=W.slot(ui.slot||main||'dress'),now=W.worn(w,slot.id),whole=main==='special'&&!W.MAINS.includes(slot.id),cats=[...new Set(slot.items.map(o=>o.group))],cat=cats.includes(ui.cat)?ui.cat:'',list=slot.items.filter(o=>!cat||o.group===cat);
 const tabs=g=>`<div class="slots"><span>${g}</span>${W.SLOTS.filter(x=>x.group===g).map(x=>`<button data-slot="${x.id}" aria-pressed="${x===slot}" class="${W.worn(w,x.id)?'has':''}">${x.zh}</button>`).join('')}</div>`;
 const ds=now?W.details(slot.id,now.id):[],sw=ds.filter(d=>d.color),pick=ds.filter(d=>!d.color);
 const bar=now&&!whole?`<div class="now">${pic(now.id)}<div><p><b>${esc(now.zh)}</b><button class="link" data-act="takeoff">拿掉</button></p>${unseen(slot.id)?`<p class="muted warn2">目前是${opt('framing',cur().framing).zh}，拍不到${slot.zh}，但 Prompt 仍會寫進去。</p>`:''}${sw.map(d=>`<div class="sw"><small>${d.zh}</small>${[{id:'',zh:d.zh==='顏色'?'原色':'不指定'},...d.options].map(o=>`<button data-detail="${d.key}" data-value="${esc(o.id)}" aria-pressed="${(w[d.key]||'')===o.id}" title="${esc(o.zh)}" aria-label="${d.zh} ${esc(o.zh)}" style="--s:${o.id?paintDot(o):'transparent'}">${o.id?'':o.zh}</button>`).join('')}</div>`).join('')}${pick.length?`<div class="picks2">${pick.map(d=>`<label>${d.zh}<select data-wear="${d.key}"><option value="">不指定</option>${d.options.map(o=>`<option value="${esc(o.id)}" ${w[d.key]===o.id?'selected':''}>${esc(o.zh)}</option>`).join('')}</select></label>`).join('')}</div>`:''}</div></div>`:'';
 return `<div class="head"><h3>穿搭</h3><span class="seg">${ROLES.map(q=>`<button data-field="outfit${q}" aria-pressed="${q===r}">${badge(q)}${NAME[q]}</button>`).join('')}</span></div>${tabs('衣服')}${tabs('配件')}${bar}${whole?'<p class="note2">目前穿的是整套造型，已包含外套、鞋襪與配件。要另外加單品，請先改選套裝、洋裝或上下身。</p>':''}${cats.length>1&&slot.items.length>12?chips([['','全部'],...cats.map(c=>[c,c])],cat,'cat'):''}<div class="tiles face">${list.map(o=>`<button class="tile" data-pick="${esc(o.id)}" aria-pressed="${now?.id===o.id}" ${whole?'disabled':''}>${pic(o.id)}<span>${esc(o.zh)}</span></button>`).join('')}</div>`}
function gallery(){let k=ui.field;const s=cur(),r=k.at(-1),shot=k==='shot';if(shot)k=ui.tab;let head=shot?'拍法':LABEL[k],note='',body='',cls='',filter='',count='',extra='';
 if(k==='story'){cls='shot';body=STORIES.map(x=>{const t=storyState(S,x.set);return tile(x.id,`<div class="mini frame">${stage(t)}</div><span>${esc(x.zh)}<small>${esc(x.note)}</small></span>`,valueName('story')===x.zh)}).join('')}
 else if(/^person/.test(k)){const p=S.p[r],q=S.p[other(r)];head='人物';extra=`<span class="seg">${ROLES.map(x=>`<button data-field="person${x}" aria-pressed="${x===r}">${badge(x)}${NAME[x]}</button>`).join('')}</span>`;filter=chips(Object.entries(PART),ui.part,'part');cls='face';body=OPT[ui.part].map(o=>tile(o.id,`${pic(o.id)}<span>${esc(o.zh)}${q[ui.part]===o.id?`<small>${NAME[other(r)]}也是這個</small>`:''}</span>`,p[ui.part]===o.id)).join('')}
 else if(/^outfit/.test(k))return wardrobe(r);
 else if(k==='match'){cls='text';body=MATCH.map(m=>tile(m.id,`<span>${esc(m.zh)}<small>${esc(m.note)}</small></span>`,S.match===m.id)).join('')}
 else if(k==='action'){filter=chips([['','全部'],['fresh','新動作',1],...GROUPS.map(g=>[g,g])],ui.group,'group');const items=OPT.action.filter(a=>!ui.group||(ui.group==='fresh'?a.fresh:a.group===ui.group));count=items.length+' 款';extra=`<span class="tools"><button data-act="lead">${I.swap}換人主動</button><button data-act="side" ${opt('action',s.action).fixed?'disabled':''}>${I.swap}左右對調</button><span class="seg">${[['','前後一樣'],['front','1 在前'],['behind','2 在前']].map(([v,t])=>`<button data-front="${v}" aria-pressed="${(['front','behind'].includes(s.position)?s.position:'')===v}" ${opt('action',s.action).fixed?'disabled':''}>${t}</button>`).join('')}</span></span>`;body=sections(items,o=>({action:o.id}),o=>`<div class="fig shot" style="background-image:var(--bg${OPT.scene.findIndex(x=>x.id===(o.id===s.action?s.scene:sceneOf({action:o.id})))})">${thumb(o.id,s.lead)}</div>`,o=>o.id===s.action)}
 else if(k==='look'){body=sections(LOOKS,o=>({look:o.id}),o=>`<div class="fig">${headIcon(o.set)}</div>`,o=>o.id===s.look);const owned=Core.studioOf(s).owned;body+=`<div class="tune">${ROLES.map(q=>`<fieldset style="--c:${COLOR[q]}"><legend>${badge(q)}${NAME[q]}</legend>${Object.entries(FINE).map(([f,x])=>{const key=f+q,off=opt('action',s.action).owns.some(w=>w===f+(s.lead===q?1:2));return `<label>${x.label}<select data-fine="${key}" ${off?'disabled':''}><option value="">${off?'由動作決定':'不指定'}</option>${off?'':x.options.map(o=>`<option value="${o.id}" ${s.fine[key]===o.id?'selected':''}>${esc(o.zh)}${o.fresh?'（新）':''}</option>`).join('')}</select></label>`}).join('')}</fieldset>`).join('')}</div>`}
 else if(k==='scene'){count=OPT.scene.length+' 個示範';body=sections(OPT.scene,o=>({scene:o.id}),o=>pic(o.id),o=>o.id===s.scene)}
 else if(k==='light'){const kind=opt('scene',s.scene).kind;body=OPT.light.filter(o=>o.kind===kind).map(o=>tile(o.id,`${pic(o.id)}<span>${esc(o.zh)}</span>`,s.light===o.id)).join('')}
 else if(k==='shot'){cls='shot';body=sections(SHOTS,o=>o.set,o=>`<div class="mini frame">${stage({...s,...o.set})}</div>`,o=>o.id===Core.shotOf(s)?.id)}
 else{cls=k==='framing'||k==='orbit'?'':'text';body=sections(OPT[k],o=>({[k]:o.id}),o=>k==='framing'?`<div class="mini frame">${stage({...s,framing:o.id,layout:''})}</div>`:k==='orbit'?`<div class="fig">${dial(o.id)}</div>`:'',o=>o.id===s[k])}
 if(shot)filter=chips([['shot','現成拍法'],...['framing','orbit','lens','layout','source','moment'].map(x=>[x,LABEL[x]])],ui.tab,'tab');
 return `<div class="head"><h3>${head}</h3><span class="muted">${count}</span>${extra}</div>${note?`<p class="muted">${esc(note)}</p>`:''}${filter}<div class="tiles ${cls}">${body}</div>`}
const dial=id=>{const a=(id-1)*45*Math.PI/180,x=60-Math.sin(a)*34,y=44+Math.cos(a)*34;return `<svg class="dial" viewBox="0 0 120 92" aria-hidden="true"><circle class="ring" cx="60" cy="44" r="34"/><circle cx="54" cy="44" r="5.500" fill="${COLOR.A}"/><circle cx="66" cy="44" r="5.500" fill="${COLOR.B}"/><path class="nose" d="M54 52v4M66 52v4"/><circle class="dot" cx="${x}" cy="${y}" r="6"/></svg>`};
const SWATCH={black:'#1b1b1d',white:'#fff','dark-grey':'#55585f','light-grey':'#c9cbd0','off-white':'#f4efe4','dark-brown':'#5a3a26','light-brown':'#a97c50',red:'#c92a2a','bright-red':'#f03030','neon-red':'#ff2d3f',pink:'#f0a8bd','light-blue':'#a9cdec','dark-blue':'#24386b','royal-blue':'#2a4fc4','neon-blue':'#2a7bff','light-green':'#a5d6a0','dark-green':'#24523b','olive-green':'#6b7040','neon-green':'#43f048','goose-yellow':'#f3dc7c','neon-yellow':'#eaff2a','multicolor-horizontal-stripes':'repeating-linear-gradient(#e44 0 5px,#fc3 5px 10px,#3a8 10px 15px,#36c 15px 20px)',silver:'#bfc4ca','mirror-chrome-silver':'linear-gradient(135deg,#fff,#8b929b 45%,#eef 60%,#777)',gold:'#d4a93a','bright-blue':'#2f8fff',burgundy:'#7a1f35','tiffany-aqua':'#7fd6cf','neon-pink':'#ff3fa4',colorful:'conic-gradient(#e44,#fc3,#3a8,#36c,#a4c,#e44)',blue:'#2f62c9',orange:'#ee8a2b',yellow:'#f2cf2e',green:'#3a9a50','mint-green':'#a9dfc6',cyan:'#35c4d6',purple:'#7b46b5',lavender:'#c3b2e6',beige:'#dcc9a9',coral:'#f5836c','black-white':'linear-gradient(135deg,#1b1b1d 50%,#fff 50%)','black-red':'linear-gradient(135deg,#1b1b1d 50%,#c92a2a 50%)','white-red':'linear-gradient(135deg,#fff 50%,#c92a2a 50%)','glossy-black-latex':'#000','glossy-skin-tone-latex':'#e0b697',黑色:'#1b1b1d',白色:'#fff',玳瑁色:'linear-gradient(135deg,#5a3216,#b8793a,#3b200f)',金屬銀:'#bfc4ca',金屬金:'#d4a93a',透明框:'linear-gradient(135deg,#fff,#dfe7ee)',棕色:'#7a4e2d',琥珀色:'#c47a22',藍色:'#2f62c9',紅色:'#c92a2a',紫色:'#7b46b5',粉色:'#f0a8bd'};
const lastKey=()=>[ui.field,ui.part,ui.group,ui.slot,ui.cat,ui.tab].join();
function draw(){const st=$('#stage'),keep=[...st.querySelectorAll('.rail,.side,.tiles,.work,.grps')].map(x=>[x.className.split(' ')[0],x.scrollTop,x.scrollLeft]),same=ui.last===lastKey(),focus=document.activeElement?.closest?.('#stage')&&['field','pin','roll','act','pick','framing','front','at','out','detail','slot','cat','tab'].map(k=>document.activeElement.dataset?.[k]!==undefined&&`[data-${k}="${CSS.escape(document.activeElement.dataset[k])}"]`).find(Boolean);
 st.innerHTML=`<div class="nav"><button class="on">Prompt 工作台</button>${['角色建模','場景建模','DLL_PIC Pro','DLL_VIDEO Pro','Saved Cards'].map(x=>`<button data-act="nav">${x}</button>`).join('')}</div><div class="mode"><button data-act="nav">單人</button><button aria-pressed="true">雙人</button><button data-act="nav">觀察式抓拍</button></div>
 <div class="work" data-view="${ui.view}"><aside class="rail">${rail()}</aside><section class="gal">${ui.did?`<div class="did" role="status"><span>${esc(ui.did)}</span><button data-act="undo">復原</button></div>`:''}${gallery()}</section><aside class="side">${side()}</aside><div class="sub seg">${[['set','設定'],['out','Prompt 與生成']].map(([v,t])=>`<button data-view="${v}" aria-pressed="${ui.view===v}">${t}</button>`).join('')}</div><div class="phonebar">${rolls()}</div></div>`;
 for(const [c,y,x] of keep){const e=st.querySelector('.'+c);if(e&&(c!=='tiles'||same)){e.scrollTop=y;e.scrollLeft=x}}ui.last=lastKey();if(focus)st.querySelector(focus)?.focus({preventScroll:true})}
function toast(t){$('.toast')?.remove();const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=t;$('#stage').append(e);clearTimeout(timer);timer=setTimeout(()=>e.remove(),2600)}
const copy=async(t,msg)=>{try{await navigator.clipboard.writeText(t);toast(msg)}catch{toast('瀏覽器不允許複製，請手動選取')}};
const swapPeople=(p,keys)=>({A:{...p.A,...Object.fromEntries(keys.map(k=>[k,p.B[k]]))},B:{...p.B,...Object.fromEntries(keys.map(k=>[k,p.A[k]]))}});
const ACT={undo(){if(!past.length)return;next.push(S);S=past.pop();ui.did='';draw()},redo(){if(!next.length)return;past.push(S);S=next.pop();ui.did='';draw()},takeoff(){const r=ui.field.at(-1),w=S.p[r].w;wearing(r,W.take(w,ui.slot||W.mains(w)[0]))},
 swapperson(){people(swapPeople(S.p,Object.keys(PART)))},swapoutfit(){people(swapPeople(S.p,['w']))},
 lead(){finish({...S,lead:other(S.lead)})},side(){finish({...S,position:S.position==='right'||!S.position&&S.lead==='B'?'left':'right'})},
 burst(){if(!S.more.length)burst()},single(){if(S.more.length)commit({...at(S),more:[],at:0})},copy(){copy($('.out>.box').textContent,'已複製')},copyall(){copy([0,1,2].map(i=>outputs(i)[ui.out].value.trim()).join('\n\n---\n\n'),'三張 Prompt 已複製')},fav(){toast('草圖只示意：正式版會存進 Saved Cards')},gen(){toast('草圖只示意：不會真的生成，也不會扣費')},nav(){toast('草圖只做雙人模式')}};
const wearing=(r,w)=>commit({...S,match:'own',p:{...S.p,[r]:{...S.p[r],w}}});
function pick(id){let k=ui.field;const r=k.at(-1);if(k==='shot')k=ui.tab;
 if(k==='story'){const x=STORIES.find(x=>x.id===id),t=storyState(S,x.set),fixed=S.pins.filter(q=>q==='shot'?!SHOT_KEYS.every(f=>t[f]===S[f]):['action','look','scene','light'].includes(q)&&t[q]!==S[q]);if(fixed.length)return toast(`先放開${fixed.map(q=>LABEL[q]).join('、')}的圖釘`);return commit({...t,lead:'A',position:'',p:Core.dress(S.p,x.set.match,S.pins)})}
 if(/^person/.test(k))return people({...S.p,[r]:{...S.p[r],[ui.part]:id}});
 if(/^outfit/.test(k)){const w=S.p[r].w,slot=W.SLOTS.find(x=>x.items.some(o=>o.id===id)).id;ui.slot=slot;return wearing(r,W.put(w,slot,id))}
 if(k==='match')return commit({...S,match:id,p:Core.dress(S.p,id,S.pins)});
 if(k==='shot')return apply(SHOTS.find(x=>x.id===id).set,'這個拍法');
 const v=OPT[k].find(o=>String(o.id)===id).id;apply({[k]:v},LABEL[k]+'「'+opt(k,v).zh+'」')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.size){$('#stage').classList.toggle('phone',d.size==='phone');document.querySelectorAll('[data-size]').forEach(x=>x.setAttribute('aria-pressed',x===b));return draw()}
 if(b.id==='theme'){const dark=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=dark?'dark':'';b.textContent=dark?'淺色':'深色';return}
 if(d.field){if(!(/^outfit/.test(d.field)&&/^outfit/.test(ui.field)))ui.slot=ui.cat='';if(d.field==='shot'&&ui.field!=='shot')ui.tab='shot';ui.field=d.field;ui.did='';return draw()}if(d.part){ui.part=d.part;return draw()}if('group' in d){ui.group=d.group;return draw()}
 if(d.pin){S={...S,pins:S.pins.includes(d.pin)?S.pins.filter(k=>k!==d.pin):[...S.pins,d.pin]};return draw()}
 if(d.roll)return REROLL[d.roll]();if(d.act)return ACT[d.act]();if(d.pick!==undefined)return pick(d.pick);
 if(d.slot){ui.slot=d.slot;ui.cat='';return draw()}if('cat' in d){ui.cat=d.cat;return draw()}if(d.tab){ui.tab=d.tab;return draw()}
 if(d.detail){const r=ui.field.at(-1);return wearing(r,W.detail(S.p[r].w,d.detail,d.value))}
 if('front' in d)return finish({...S,position:d.front});
 if(d.at){S={...S,at:+d.at};ui.did='';return draw()}if(d.out){ui.out=+d.out;return draw()}if(d.view){ui.view=d.view;return draw()}});
document.addEventListener('change',e=>{const wear=e.target.dataset?.wear;if(wear){const r=ui.field.at(-1);return wearing(r,W.detail(S.p[r].w,wear,e.target.value))}const k=e.target.dataset?.fine;if(!k)return;const s=cur(),fine={...s.fine};if(e.target.value)fine[k]=e.target.value;else delete fine[k];const t={...s,fine},bad=Core.problems(t)[0];if(bad){toast(bad.why);return draw()}commit(S.at?{...S,more:S.more.map((m,i)=>i===S.at-1?{...m,fine}:m)}:{...S,fine})});
W.setEffect(EFFECT);
// 木偶的木頭明暗，全頁共用一份。
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[['wood','#f6e0bd','#e4c293','#bd9058'],['woodfar','#d9b98a','#c39f6c','#9c7646']].map(([id,a,b,c])=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')}<radialGradient id="knob" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#e9c592"/><stop offset="1" stop-color="#a97b45"/></radialGradient></defs></svg>`);OPT.scene.forEach((x,i)=>$('#stage').style.setProperty('--bg'+i,`url(${IMG[x.id]})`));S=start();let narrow=$('#stage').clientWidth<960;addEventListener('resize',()=>{const n=$('#stage').clientWidth<960;if(n!==narrow){narrow=n;draw()}});
$('[data-size=desk]').setAttribute('aria-pressed','true');draw();
