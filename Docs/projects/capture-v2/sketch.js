const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,I={
 pin:svg('<path d="M12 17v5M9 3h6l-1 7 4 3v2H6v-2l4-3z"/>'),undo:svg('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>'),redo:svg('<path d="M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3"/>'),
 dice:svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01"/>'),copy:svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 011-1h9"/>')};
const {OPT,KEYS,SHOTS,CROWDS,CARDS,FRAMINGS,SIZES}=Core;
const LABEL={scene:'場景',lighting:'光線與天氣',crowd:'人潮',action:'動作',discovery:'察覺鏡頭',shot:'拍法',position:'觀察位置',foreground:'前景遮擋',lens:'鏡頭',texture:'成像質感',card:'人物'};
const SHOT_KEYS=['position','foreground','lens','texture'],GROUPS=[['她是誰',['card']],['在哪裡',['scene','lighting','crowd']],['她在做什麼',['action','discovery']],['怎麼拍',['shot']]];
const FIG={full:[0,99],cowboy:[0,69],waist:[0,44],chest:[0,29]};
let S={card:CARDS[0].id,sel:{scene:'cafe-corner',action:'cafe-looking-outside',discovery:'unaware',position:'through-storefront-glass',foreground:'glass-reflection',lens:'human-scale-35mm',lighting:'window-side-daylight',texture:'reflection-interference'},crowd:'',framing:'waist',size:'',pins:[],more:[],at:0};
let past=[],next=[],ui={field:'scene',out:0,view:'set',fine:false,did:'',shown:false,scroll:{}},timer;
// 連拍時，第 2、3 張只換動作與察覺，其他完全相同。
const at=(s,i=s.at)=>i?{...s.sel,...s.more[i-1]}:s.sel,cur=()=>at(S);
const opt=(k,id)=>k==='crowd'?CROWDS.find(o=>o.id===id):k==='card'?CARDS.find(o=>o.id===id):Core.get(k,id);
const shotOf=sel=>SHOTS.find(x=>SHOT_KEYS.every(k=>x.set[k]===sel[k]));
const valueName=k=>k==='shot'?shotOf(cur())?.zh||'自己調整的組合':k==='card'||k==='crowd'?opt(k,S[k])?.zh||'照場景原本的描述':opt(k,cur()[k]).zh;
const extra=s=>({framing:s.framing,crowd:s.crowd}),clean=t=>t.replace(/。$/,'');
const isNew=(k,o)=>o?.fresh||k==='crowd';
function commit(n,did=''){if(JSON.stringify(n)===JSON.stringify(S))return;past.push(S);if(past.length>50)past.shift();next=[];S=n;ui.did=did;ui.shown=false;draw()}
function toast(t){const b=$('#toast');b.textContent=t;b.hidden=false;clearTimeout(timer);timer=setTimeout(()=>b.hidden=true,2600)}
const pinned=s=>s.pins.flatMap(k=>k==='shot'?SHOT_KEYS:KEYS.includes(k)?[k]:[]);
// 連拍的每一張都要能搭配新的場景與拍法；不行的動作才換。
function spread(s,sel){const used=[sel.action];return s.more.map(m=>{const pins=KEYS.filter(k=>k!=='action'&&k!=='discovery');let r=!used.includes(m.action)&&Core.solve({...sel,...m},{},pins,{extra:extra(s)});for(let i=0;!r||used.includes(r.sel.action);i++){r=Core.solve({...sel,...m},{},pins,{roll:['action'],extra:extra(s)});if(i>40)break}if(!r||used.includes(r.sel.action))return null;used.push(r.sel.action);return {action:r.sel.action,discovery:r.sel.discovery}})}
function plan(force,s=S){
 const pins=pinned(s).filter(k=>!(k in force)&&!(s.at&&(k==='action'||k==='discovery')));
 // 在連拍的第 2、3 張換動作時，只能動這一張，場景與拍法不變。
 if(s.at&&Object.keys(force).every(k=>k==='action'||k==='discovery'))return Core.solve(at(s),force,[...new Set([...pins,...KEYS.filter(k=>k!=='action'&&k!=='discovery')])].filter(k=>!(k in force)),{extra:extra(s)});
 return Core.solve(at(s,s.at),force,pins,{extra:extra(s)});
}
const three=s=>new Set([s.sel.action,...s.more.map(m=>m.action)]).size===3;
function put(s,sel){if(!s.at)return {...s,sel,more:spread(s,sel)};const changedShared=KEYS.some(k=>k!=='action'&&k!=='discovery'&&sel[k]!==s.sel[k]);const more=s.more.map((m,i)=>i===s.at-1?{action:sel.action,discovery:sel.discovery}:m);if(!changedShared)return {...s,more};
 const base=Core.solve({...sel,action:s.sel.action,discovery:s.sel.discovery},{},KEYS.filter(k=>k!=='action'&&k!=='discovery'),{extra:extra(s)});const t={...s,sel:base?base.sel:sel};return {...t,more:spread({...t,more},t.sel)}}
// 湊不出三個不同動作時改回一張，並說明原因。
function finish(s,did){if(s.more.length&&(s.more.includes(null)||!three(s)))return commit({...s,sel:s.sel,more:[],at:0},[did,'這個組合湊不出三個不同的動作，已改回一張'].filter(Boolean).join('。'));commit(s,did)}
const listChange=(ks,sel)=>ks.map(k=>`${LABEL[k]}「${opt(k,sel[k]).zh}」`).join('、');
function apply(force,what){const r=plan(force);if(!r)return toast('和固定的項目不能一起用，先放開圖釘');finish(put(S,r.sel),r.changed.length?`${what}不能搭配原本的設定，一起換了${listChange(r.changed,r.sel)}`:'')}
function roll(keys,name){
 const pins=pinned(S),free=keys.filter(k=>!pins.includes(k));if(!free.length)return toast('都固定了，沒有可以換的');
 // 連拍時換動作只換正在看的這一張，而且不能和另外兩張重複。
 if(S.more.length&&free.length&&free.every(k=>k==='action'||k==='discovery')){const taken=[0,1,2].map(i=>at(S,i).action);for(let i=0;i<60;i++){const r=Core.solve(at(S),{},KEYS.filter(k=>k!=='action'&&k!=='discovery'),{roll:['action'],extra:extra(S)});if(r&&!taken.includes(r.sel.action))return finish(S.at?put(S,r.sel):{...S,sel:r.sel},'')}return toast('這個場景和拍法沒有其他動作可以換了')}
 let r;if(name==='拍法'&&Math.random()<.75){const sets=[...SHOTS].sort(()=>Math.random()-.5).filter(x=>x.id!==shotOf(cur())?.id);for(const x of sets){const p=plan(x.set);if(p&&!p.changed.length){r=p;break}}}
 r||=Core.solve(at(S,0),{},pins,{roll:free,extra:extra(S)});if(!r)return toast('固定的項目太多，抽不出組合');
 const also=KEYS.filter(k=>!keys.includes(k)&&r.sel[k]!==S.sel[k]);finish({...put({...S,at:0},r.sel),at:Math.min(S.at,S.more.length)},also.length?`換${name}時，一起換了${listChange(also,r.sel)}`:'');
}
const REROLL={scene:()=>roll(['scene'],'場景'),action:()=>roll(['action'],'動作'),shot:()=>roll(SHOT_KEYS,'拍法'),all:()=>roll(KEYS,'全部')};
function burst(on){if(!on)return commit({...S,more:[],at:0});const s={...S,at:0,more:[{action:S.sel.action,discovery:S.sel.discovery},{action:S.sel.action,discovery:S.sel.discovery}]};s.more=spread(s,s.sel);if(s.more.includes(null)||!three(s))return toast('這個場景和拍法湊不出三個不同的動作，換個拍法再試');commit(s)}
const memo=new Map(),outputs=(i=S.at)=>{const key=JSON.stringify([S.card,at(S,i),S.framing,S.size,S.crowd]);if(!memo.has(key)){if(memo.size>60)memo.clear();memo.set(key,Core.prompts({card:S.card,sel:at(S,i),framing:S.framing,size:S.size,crowd:S.crowd}))}return memo.get(key)};
const outName=o=>({gpt:'Gpt',grok:'Z-Image'}[o.id]||o.title);
function sentence(sel=cur()){const o=Core.toItems(sel),c=opt('crowd',S.crowd);return `<b>${esc(o.scene.zh)}</b>，${esc(o.lighting.zh)}${c?'，'+esc(c.zh):''}。她正在「<b>${esc(o.action.zh)}</b>」，${esc(o.discovery.zh)}。${esc(o.position.zh)}，${esc(o.lens.zh)}${o.foreground.id==='none'?'':'，'+esc(o.foreground.zh)}${o.texture.id==='none'?'':'，'+esc(o.texture.zh)}。`}
// 示意圖：只表示站位、大小與遮擋。
function frame(sel,framing=S.framing,size=S.size){
 const zoom={'phone-wide':1,'human-scale-35mm':1.12,'short-telephoto-85mm':1.55,'long-telephoto-135mm':2}[sel.lens]||1,[y,h]=FIG[framing],tall=(size==='environment'?34:size==='large'?76:framing==='full'?64:80),f=sel.foreground;
 const seat=opt('action',sel.action),sit=seat.seated||seat.id.startsWith('seated-');
 const full=sit&&framing==='full',head='<ellipse cx="20" cy="9.6" rx="6.4" ry="7.8"/><path d="M13.7 9h12.6l.8 10h-14.2z"/>';
 const body=head+(full?'<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="6" d="M20 16v8"/><path stroke-width="13" d="M20 26l-1 21"/><path stroke-width="10" d="M20 50h15"/><path stroke-width="7.5" d="M36 51l1 32"/><path stroke-width="5" d="M37 85h5"/><path stroke-width="4.6" d="M22 26l6 14 8 2"/></g>':'<path d="M17.4 15v4c-.6 1.6-5.4 2-7 3.8C8.900 24.500 8.500 28 8 33L6.400 47c-.3 2.600-.3 5 .8 5.200s1.700-1.400 2-3.200L12 34l1-3.500c.6 5 .9 8.500.4 11.500-.9 4-1.700 8-1.500 13L14 76l.3 19-1.300 3h5.700L19.500 76 20 58l.5 18 .8 22H27l-1.300-3L26 76l2.100-21c.2-5-.6-9-1.500-13-.5-3-.2-6.500.4-11.500L28 34l2.800 15c.3 1.800.9 3.400 2 3.200s1.100-2.600.8-5.200L32 33c-.5-5-.9-8.500-2.400-10.200-1.600-1.800-6.400-2.200-7-3.800v-4z"/>');
 const wide=full?46:40;
 const fg={'soft-doorframe':'left:-4%;top:-5%;bottom:-5%;width:22%','pillar-edge':'right:-4%;top:-5%;bottom:-5%;width:17%','machine-edge':'left:-4%;top:12%;bottom:-5%;width:20%','shelf-edge':'left:-3%;right:-3%;bottom:-6%;height:24%','railing-edge':'left:-3%;right:-3%;bottom:12%;height:8%','table-edge':'left:-3%;right:-3%;bottom:-6%;height:19%','passing-silhouette':'left:4%;top:12%;bottom:-6%;width:19%;border-radius:45% 45% 0 0'}[f];
 return `<img class="bg" src="${IMG[sel.scene]}" alt="${esc(opt('scene',sel.scene).zh)}" style="transform:scale(${zoom})${sel.position==='casual-phone-angle'?' rotate(-3deg) scale(1.08)':''}"><svg class="fig" viewBox="0 ${y} ${wide} ${full?89:h}" style="bottom:${framing==='full'?5:0}%;height:${full?tall*.86:tall}%" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${body}</svg>${fg?`<div class="fg blur" style="${fg}"></div>`:''}${f==='glass-reflection'||sel.texture==='reflection-interference'?'<div class="fg glass"></div>':''}${['compact-camera-grain','focus-imperfection'].includes(sel.texture)?'<div class="fg grain"></div>':''}`;
}
function row(k){const img=k==='card'?IMG[S.card]:k==='scene'?IMG[cur().scene]:'',can=k!=='card'&&k!=='crowd',on=S.pins.includes(k),o=can&&k!=='shot'&&opt(k,cur()[k]);
 return `<div class="item ${ui.field===k?'on':''}"><button class="go" data-field="${k}">${img?`<img src="${img}" alt="">`:''}<span><b>${esc(valueName(k))}${(k==='crowd'&&S.crowd)||o?.fresh?'<i>新</i>':''}</b><small>${LABEL[k]}</small></span></button>${can?`<button class="ico pin" data-pin="${k}" aria-pressed="${on}" aria-label="${on?'放開':'固定'}${LABEL[k]}" title="固定後，抽選和換場景都不會動到它">${I.pin}</button>`:''}</div>`}
function tiles(){
 const k=ui.field,sel=cur();
 if(k==='card')return {cls:'face',count:CARDS.length,html:CARDS.map(o=>`<button class="tile" data-pick="${o.id}" aria-pressed="${S.card===o.id}"><img loading="lazy" src="${IMG[o.id]}" alt=""><span>${esc(o.zh)}</span></button>`).join('')};
 if(k==='crowd')return {cls:'text',count:CROWDS.length+1,html:[{id:'',zh:'照場景原本的描述',en:'不另外指定人潮'},...CROWDS].map(o=>{const bad=o.id==='empty'&&sel.foreground==='passing-silhouette';return `<button class="tile" data-pick="${o.id}" aria-pressed="${S.crowd===o.id}" ${bad?'disabled':''}><span>${esc(o.zh)}${o.id?'<i>新</i>':''}<small>${esc(o.en)}</small>${bad?'<small class="bad">目前的前景是路人經過</small>':''}</span></button>`}).join('')};
 if(k==='shot'){const list=SHOTS.map(o=>({o,r:plan(o.set)}));return {cls:'shot',count:SHOTS.length,html:sections(list,({o,r})=>`<button class="tile" data-pick="${o.id}" aria-pressed="${shotOf(sel)?.id===o.id}" ${r?'':'disabled'}><span class="mini frame">${frame({...(r?r.sel:sel),...o.set})}</span><span>${esc(o.zh)}<small>${esc(o.note)}</small>${also(r)}</span></button>`)}}
 const list=OPT[k].map(o=>({o,r:o.id===sel[k]?{sel,changed:[]}:plan({[k]:o.id})}));
 return {cls:k==='scene'?'':'text',count:list.length,html:sections(list,({o,r})=>`<button class="tile" data-pick="${o.id}" aria-pressed="${sel[k]===o.id}" ${r?'':'disabled'}>${k==='scene'?`<img loading="lazy" src="${IMG[o.id]}" alt="">`:''}<span>${esc(o.zh)}${isNew(k,o)?'<i>新</i>':''}${also(r)}</span></button>`,k==='scene')};
}
const also=r=>!r?'<small class="bad">和固定的項目不能一起用</small>':r.changed.length?`<small class="also">會換：${r.changed.map(k=>k==='scene'?'場景（'+esc(opt('scene',r.sel.scene).zh)+'）':LABEL[k]).join('、')}</small>`:'';
function sections(list,html,flat){if(flat)return list.map(html).join('');const a=list.filter(x=>x.r&&!x.r.changed.length),b=list.filter(x=>x.r?.changed.length&&!x.r.changed.includes('scene')),c=list.filter(x=>x.r?.changed.includes('scene')),d=list.filter(x=>!x.r);
 return [[`直接可用`,a],['會連帶換掉別的項目',b],['要換場景才能用',c],['被固定的項目擋住',d]].filter(x=>x[1].length).map(([t,l])=>`<p class="sec">${t}（${l.length}）</p>${l.map(html).join('')}`).join('')}
function draw(){
 const old=$('.tiles');if(old)ui.scroll[old.dataset.key]=old.scrollTop;const keep=q=>$(q)?.scrollTop||0,rail=keep('.rail'),work=keep('.work'),mid=keep('.scroll'),left=$('.grps')?.scrollLeft||0;
 const sel=cur(),k=ui.field,t=tiles(),out=outputs(),o=out[ui.out]||out[0],shotOpen=ui.fine||SHOT_KEYS.includes(k);
 const roller=`<button data-roll="scene" ${S.pins.includes('scene')?'disabled':''}>${I.dice}換場景</button><button data-roll="action" ${S.pins.includes('action')&&!S.at?'disabled':''}>${I.dice}換動作</button><button data-roll="shot" ${S.pins.includes('shot')?'disabled':''}>${I.dice}換拍法</button><button data-roll="all">${I.dice}全部重抽</button>`;
 $('#stage').innerHTML=`<nav class="nav" aria-label="工作區">${['Prompt 工作台','角色建模','場景建模','DLL_PIC Pro','DLL_VIDEO Pro','Saved Cards'].map((x,i)=>`<button class="${i?'':'on'}" data-nav>${x}</button>`).join('')}</nav>
 <div class="mode" role="group" aria-label="拍攝模式"><button data-nav>一般拍攝</button><button aria-pressed="true">觀察式抓拍</button><button data-nav>雙人模式</button></div>
 <main class="work" data-view="${ui.view}">
 <aside class="rail"><div class="head"><h3>這一刻</h3><button class="ico" data-act="undo" aria-label="復原" title="復原" ${past.length?'':'disabled'}>${I.undo}</button><button class="ico" data-act="redo" aria-label="重做" title="重做" ${next.length?'':'disabled'}>${I.redo}</button></div>
 <div class="grps">${GROUPS.map(([g,f])=>`<div class="grp"><span class="muted">${g}</span>${f.map(row).join('')}${f[0]==='shot'?`<button class="link fine" data-act="fine" aria-expanded="${shotOpen}">${shotOpen?'收起':'細調位置、前景、鏡頭、質感'}</button>${shotOpen?SHOT_KEYS.map(row).join(''):''}`:''}</div>`).join('')}</div>
 <div class="rnd four"><span class="muted">抽選（固定的不會換）</span>${roller}</div></aside>
 <section class="center"><div class="scroll"><div class="pic"><div class="frame">${frame(sel)}<em>${ui.shown?'生成結果（草圖不會真的出圖）':'站位與遮擋示意，不是出圖結果'}</em></div>
 ${ui.did?`<div class="did" role="status"><span>${esc(ui.did)}。</span><button data-act="undo">復原</button></div>`:''}
 <p class="say">${sentence()}</p>
 <div class="picks"><div><span class="muted">景別</span><div class="seg" role="group" aria-label="景別">${FRAMINGS.map(f=>`<button data-framing="${f.id}" aria-pressed="${S.framing===f.id}" ${Core.extraConflict(sel,{framing:f.id})?'disabled title="同桌對面拍不到全身"':''}>${f.zh}</button>`).join('')}</div></div><div><span class="muted">人物大小</span><div class="seg" role="group" aria-label="人物大小">${SIZES.map(f=>`<button data-size-of="${f.id}" aria-pressed="${S.size===f.id}">${f.zh}</button>`).join('')}</div></div></div></div>
 <div class="sub seg" role="group" aria-label="切換內容">${[['set','設定'],['out','Prompt'],['gen','生成']].map(([v,x])=>`<button data-view="${v}" aria-pressed="${ui.view===v}">${x}</button>`).join('')}</div>
 <div class="out"><div class="burst">${S.more.length?`${[0,1,2].map(i=>`<button data-at="${i}" aria-pressed="${S.at===i}">${i+1}. ${esc(opt('action',at(S,i).action).zh)}</button>`).join('')}<button class="link" data-act="single">改回一張</button><p class="muted">三張的人物、場景、光線和拍法都相同，只換動作。點其中一張可以單獨改。</p>`:'<button data-act="burst">連拍 3 個瞬間 <i class="new">新</i></button><p class="muted">同一個人、同一個地方，接著產生三個不同動作的 Prompt。</p>'}</div>
 <div class="filters outs" role="group" aria-label="Prompt 版本">${out.map((x,i)=>`<button data-out="${i}" aria-pressed="${ui.out===i}">${esc(outName(x))}</button>`).join('')}</div>
 <div class="row acts"><button data-act="copy">${I.copy}複製</button>${S.more.length?`<button data-act="copyall">${I.copy}三張一起複製</button>`:''}<button data-act="save">加入最愛</button></div>
 <p class="box" lang="en">${esc(o.value)}</p></div></div>
 <div class="gen"><span class="muted">用 ${esc(outName(o))} 生成${S.more.length?'，三個瞬間各一張':''}</span><select aria-label="模型"><option>Nano Banana 2 Lite</option><option>其他模型（草圖省略）</option></select><select aria-label="比例"><option>4:5</option><option>9:16</option><option>2:3</option></select><select aria-label="張數" ${S.more.length?'disabled':''}><option>${S.more.length?'3 張':'1 張'}</option><option>2 張</option><option>4 張</option></select><button class="pri" data-act="gen">生成圖像</button></div></section>
 <section class="gal"><div class="head"><h3>${LABEL[k]}</h3><span class="muted">${t.count} 款</span></div>
 ${k==='card'?'<p class="muted hint">做進產品後，一進來就會沿用工作台目前的人物，不用先選。草圖沒有工作台資料，先用角色卡示範。</p>':k==='scene'?'<p class="muted hint">卡片會先寫出要連帶更換的項目，沒寫就是只換場景。</p>':k==='shot'?'<p class="muted hint">一次設好位置、前景、鏡頭和質感。想微調，再打開「細調」。</p>':'<div style="height:8px"></div>'}
 <div class="tiles ${t.cls}" data-key="${k}">${t.html}</div></section><div class="phonebar" role="group" aria-label="抽選">${roller}</div></main>
 <div class="toast" id="toast" role="status" hidden></div>`;
 $('.rail').scrollTop=rail;$('.work').scrollTop=work;$('.scroll').scrollTop=mid;$('.grps').scrollLeft=left;const g=$('.tiles');if(k in ui.scroll)g.scrollTop=ui.scroll[k];else{const c=g.querySelector('[aria-pressed=true]');if(c)g.scrollTop=c.offsetTop-g.offsetTop-30}
}
async function copy(v,msg='已複製'){try{await navigator.clipboard.writeText(v)}catch{const t=document.createElement('textarea');t.value=v;document.body.append(t);t.select();document.execCommand('copy');t.remove()}toast(msg)}
const ACT={undo(){next.push(S);S=past.pop();ui.did='';ui.shown=false;draw()},redo(){past.push(S);S=next.pop();ui.did='';ui.shown=false;draw()},fine(){const open=ui.fine||SHOT_KEYS.includes(ui.field);ui.fine=!open;if(open&&SHOT_KEYS.includes(ui.field))ui.field='shot';draw()},burst:()=>burst(true),single:()=>burst(false),
 copy:()=>copy(outputs()[ui.out].value),copyall:()=>copy([0,1,2].map(i=>outputs(i)[ui.out].value).join('\n\n---\n\n'),'已複製三張的 Prompt'),save:()=>toast('已加入最愛（示意）'),gen(){ui.shown=true;draw();toast('草圖不會真的生成，也不會扣費')}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.size){$('#stage').classList.toggle('phone',d.size==='phone');document.querySelectorAll('[data-size]').forEach(x=>x.setAttribute('aria-pressed',x===b));return}
 if(b.id==='theme'){const r=document.documentElement,on=r.dataset.theme!=='dark';r.dataset.theme=on?'dark':'';b.textContent=on?'淺色':'深色';return}
 if('nav' in d)return toast('草圖只做觀察式抓拍');
 if('pick' in d){const k=ui.field;if(k==='card'||k==='crowd')return commit({...S,[k]:d.pick});if(k==='shot'){const x=SHOTS.find(o=>o.id===d.pick);return apply(x.set,`「${x.zh}」`)}const dup=k==='action'&&S.more.length?[0,1,2].find(i=>i!==S.at&&at(S,i).action===d.pick):undefined;if(dup!==undefined)return toast(`第 ${dup+1} 張已經是這個動作`);return apply({[k]:d.pick},`「${opt(k,d.pick).zh}」`)}
 if(d.field){ui.field=d.field;delete ui.scroll[d.field];draw();return}
 if(d.pin){const on=S.pins.includes(d.pin);let pins=on?S.pins.filter(x=>x!==d.pin):[...S.pins,d.pin];return commit({...S,pins})}
 if(d.framing)return commit({...S,framing:d.framing});if('sizeOf' in d)return commit({...S,size:d.sizeOf});
 if(d.roll)return REROLL[d.roll]();if(d.at){S={...S,at:+d.at};return draw()}
 if(d.out){ui.out=+d.out;return draw()}if(d.view){ui.view=d.view;return draw()}
 if(d.act)return ACT[d.act]();
});
document.querySelector('[data-size=desk]').setAttribute('aria-pressed','true');draw();
