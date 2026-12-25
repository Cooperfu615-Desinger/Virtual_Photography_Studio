const {PAGE3_WORLD_SCENE_FIELD_OPTIONS:OPT,PAGE3_WORLD_SCENE_FIELD_CONFIG:CFG}=Engine;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,I={
 pin:svg('<path d="M12 17v5M9 3h6l-1 7 4 3v2H6v-2l4-3z"/>'),x:svg('<path d="M6 6l12 12M18 6L6 18"/>'),undo:svg('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>'),redo:svg('<path d="M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3"/>'),
 dice:svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01"/>'),copy:svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 011-1h9"/>')};
const FRESH=['position',...Object.keys(NEW_FIELDS)],isNew=(k,id)=>FRESH.includes(k)||k==='loc'&&NEW_PLACES.includes(id);
const LABEL={loc:'地點',person:'人物',position:'拍攝位置',...Object.fromEntries(Object.entries(NEW_FIELDS).map(([k,v])=>[k,v[0]])),...Object.fromEntries(CFG.map(f=>[f.key,f.label]))},real=o=>o.id&&o.id!=='none'&&o.id!=='style-none'&&o.zh!=='全無';
const PLACES=[...OPT.worldLocation.filter(real).map(o=>({...o,group:COUNTRY[o.id]})),...OPT.specialLocation.filter(real).map(o=>({...o,zh:o.zh.replace('特殊地點｜',''),group:'特殊地點',special:true}))];
const PEOPLE=[{id:'default',zh:'預設人物',en:'20 歲成年日本女性'},{id:'prompt-workbench',zh:'Prompt 工作台的人物',en:'草圖沒有資料，產品會帶入目前預覽'},{id:'character-lab',zh:'角色建模的人物',en:'草圖沒有資料，產品會帶入目前角色'}];
const LIST={loc:PLACES,person:PEOPLE,...Object.fromEntries(Object.entries(NEW_FIELDS).map(([k,v])=>[k,v[1]])),...Object.fromEntries(CFG.filter(f=>!/Location/.test(f.key)).map(f=>[f.key,OPT[f.key].filter(real)]))};
const GROUPS=[['畫面',['sceneMode','position','sceneFocus','focalViewpoint']],['環境',['ambientLight','weather','season','crowd']],['拍法與風格',['cameraSystem','shootingMethod','imagingStyle','photographerStyle']],['人物',['person']]],PARAMS=GROUPS.slice(0,3).flatMap(g=>g[1]);
const MODE=[['street-only','街拍'],['cityscape','城市'],['aerial-high-view','高視角']],OUT=[['Scene Prompt','buildPage3WorldScenePrompt','自然的街頭紀實感'],['Cinematic Prompt','buildPage3WorldSceneCinematicPrompt','加強前中後景層次'],['World Prompt','buildPage3WorldSceneWorldPrompt','著重地理與街區特色']];
// 會同時寫出相反拍攝位置的組合。規則待 Cooper 確認。
const RAW=Object.fromEntries([...Engine.WORLD_SCENE_LOCATIONS,...Engine.SPECIAL_SCENE_LOCATIONS].map(l=>[l.id,l])),INDOOR=['special-ruins-school','special-ruins-hospital','special-ruins-hotel'];
const POSKEY={'street-only':'streetPositions',cityscape:'cityscapePositions'};
// 拍攝位置依地點與視角而定；還沒選視角時先用街拍。
const spots=s=>{const m=s.sceneMode||'street-only',zh=POSITION_ZH[s.loc]?.[m];return zh?zh.map((t,i)=>({id:String(i),zh:t,en:RAW[s.loc][POSKEY[m]][i].replace(/,? (?:with |and )?no visible people$/i,'')})):[]};
const options=(s,k)=>k==='position'?spots(s):LIST[k];
// 選了但這個地點用不到的項目：保留選擇，但不寫進 Prompt。
const paused=(s,k)=>{const l=RAW[s.loc];if(!l)return '';if((k==='weather'||k==='season')&&(l.framing?.indoors||INDOOR.includes(l.id)))return '室內地點不寫入';if(k==='crowd'&&l.id.startsWith('special-ruins-'))return '廢墟固定沒有人';return ''};
const RULES=[['weather',['snow'],'season',['spring','summer','autumn']],['weather',['snow','mist'],'ambientLight',['hazy-summer-heat','harsh-midday']],['weather',['drizzle','heavy-rain'],'ambientLight',['clear-morning','harsh-midday','golden-hour']],['weather',['snow'],'ambientLight',['rainy-reflections']],['season',['winter','spring','autumn'],'ambientLight',['hazy-summer-heat']],['season',['spring','summer','autumn'],'ambientLight',['soft-winter-daylight']],
 ['loc',['tokyo-meguro-river-cherry-tunnel'],'season',['summer','autumn','winter']],['loc',['taipei-xiangshan-city-night-overlook'],'ambientLight',['overcast-daylight','clear-morning','harsh-midday','golden-hour','soft-winter-daylight']]];
const pair=(s,k,v)=>{for(const [a,av,b,bv] of RULES)for(const [x,xv,y,yv] of [[a,av,b,bv],[b,bv,a,av]])if(k===x&&xv.includes(v)&&yv.includes(s[y])&&!paused(s,y))return `和「${name(s,y)}」互相矛盾`;
 if(k==='crowd'&&v==='empty'&&s.loc){const l=RAW[s.loc],m=s.sceneMode||'street-only',t=[...l.landmarkCues,l[POSKEY[m]]?.[s.position||0]].join(' ');if(/crowd/i.test(t))return '和這個地點描述的人潮互相矛盾'}return ''};
const HIGH={focalViewpoint:['elevated-wide','drone-overhead'],cameraSystem:['drone-camera'],shootingMethod:['drone-survey']},LOW={focalViewpoint:['24mm-wide','28mm-documentary','35mm-classic'],shootingMethod:['walk-by-snapshot']};
const clash=(s,k,v)=>{if(paused(s,k))return '';const p=pair(s,k,v);if(p)return p;if(k==='sceneMode'){const bad=v==='aerial-high-view'?LOW:v==='street-only'?HIGH:{};const f=Object.keys(bad).find(p=>bad[p].includes(s[p]));return f&&`和「${name(s,f)}」的拍攝高度相反`}
 const m=s.sceneMode;if(m==='aerial-high-view'&&LOW[k]?.includes(v))return '和「高視角」的拍攝高度相反';if(m==='street-only'&&HIGH[k]?.includes(v))return '和「街拍」的拍攝高度相反';return ''};
let S={loc:'taipei-xinyi-taipei101-street-corner',sceneMode:'street-only',ambientLight:'golden-hour',pins:[]},past=[],next=[],ui={field:'loc',group:'',out:0,view:'set',more:false,result:0,shown:false,scroll:{}},timer;
const item=(s,k)=>options(s,k).find(o=>o.id===s[k]),name=(s,k)=>item(s,k)?.zh||'';
const photo=(k,id,s=S)=>k==='loc'?IMG[id+'/'+(s.sceneMode||'street-only')]||IMG[id]:IMG[id];
const profile=s=>{const p={...Engine.createEmptyPage3WorldSceneProfile()};for(const k of PARAMS)p[k]=s[k]||'';if(!s.photographerStyle)p.photographerStyle=OPT.photographerStyle.find(o=>o.zh==='全無').id;const l=item(s,'loc');if(l)p[l.special?'specialLocation':'worldLocation']=l.id;if(s.person==='default')p.person={source:'default',label:'預設'};if(s.position&&!s.sceneMode)p.sceneMode='street-only';return p};
const build=(fn,s=S)=>{const en=k=>s[k]&&!paused(s,k)?item(s,k)?.en:undefined,c=en('crowd');globalThis.SKETCH={position:s.position?+s.position:undefined,weather:en('weather'),season:en('season'),crowd:c,crowdWithPerson:c&&(item(s,'crowd').withPerson||c)};try{return Engine[fn](profile(s))}finally{globalThis.SKETCH=undefined}};
const chosen=s=>['loc',...PARAMS,'person'].filter(k=>s[k]);
function commit(patch,msg){const n={...S,...patch};if(n.position&&!('position' in patch)&&(n.loc!==S.loc||n.sceneMode!==S.sceneMode))n.position=undefined;if(patch.position&&!n.sceneMode)n.sceneMode='street-only';n.pins=n.pins.filter(k=>n[k]);if(JSON.stringify(n)===JSON.stringify(S))return;past.push(S);if(past.length>50)past.shift();next=[];S=n;ui.shown=false;draw();if(msg)toast(msg)}
function toast(t){const b=$('#toast');b.textContent=t;b.hidden=false;clearTimeout(timer);timer=setTimeout(()=>b.hidden=true,2600)}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function randomPlace(){commit({loc:pick(PLACES.filter(p=>p.id!==S.loc)).id})}
// 位置跟著一起換；天氣、季節、人潮只在已經選了的時候換。
function randomShot(){const n={...S},roll=PARAMS.filter(k=>!S.pins.includes(k)&&(!NEW_FIELDS[k]||S[k])&&!(k==='sceneMode'&&S.pins.includes('position')));for(const k of roll)delete n[k];for(const k of roll){const list=options(n,k);if(!list.length)continue;const ok=list.filter(o=>(o.id!==S[k]||k==='position')&&!clash(n,k,o.id));if(ok.length)n[k]=pick(ok).id}commit({...n,position:n.position})}
// 互相矛盾的兩項只提醒一次。
const warnings=()=>{const told=new Set();return PARAMS.filter(k=>{const c=k!=='sceneMode'&&S[k]&&clash(S,k,S[k]);if(!c||told.has(`和「${name(S,k)}」互相矛盾`+c.match(/「(.*)」/)?.[1]))return false;told.add(c+name(S,k));return true})};
const text=i=>chosen(S).length?build(OUT[i][1]):'';
const summary=()=>chosen(S).map(k=>name(S,k)).join(' / ');
function railItem(k){const pinable=k!=='person',img=photo(k,S[k]);return `<div class="item ${ui.field===k?'on':''}"><button class="go" data-field="${k}" title="${esc(name(S,k))}" ${paused(S,k)?'data-paused':''}>${img?`<img src="${img}" alt="">`:''}<span><b>${esc(name(S,k))}</b><small>${LABEL[k]}${paused(S,k)?' · '+paused(S,k):''}</small></span></button>${pinable?`<button class="ico pin" data-pin="${k}" aria-pressed="${S.pins.includes(k)}" aria-label="${S.pins.includes(k)?'放開':'固定'}${LABEL[k]}" title="固定後，隨機不會換掉">${I.pin}</button>`:''}<button class="ico" data-del="${k}" aria-label="拿掉${LABEL[k]}">${I.x}</button></div>`}
function draw(){
 const old=$('.tiles');if(old)ui.scroll[old.dataset.key]=old.scrollTop;const oldRail=$('.rail')?.scrollTop||0,workTop=$('.work')?.scrollTop||0,itemsLeft=$('.items')?.scrollLeft||0,centerTop=$('.scroll')?.scrollTop||0;
 const k=ui.field,place=item(S,'loc'),big=place&&photo('loc',S.loc),used=chosen(S),all=options(S,k),groups=k==='loc'?[...new Set(PLACES.map(p=>p.group))]:[],list=all.filter(o=>!ui.group||k!=='loc'||o.group===ui.group),key=k+ui.group,pics=k==='loc'||k==='photographerStyle';
 $('#stage').innerHTML=`<nav class="nav" aria-label="工作區">${['Prompt 工作台','角色建模','場景建模','DLL_PIC Pro','DLL_VIDEO Pro','Saved Cards'].map(t=>`<button class="${t==='場景建模'?'on':''}" data-nav>${t}</button>`).join('')}</nav>
 <main class="work" data-view="${ui.view}">
 <aside class="rail"><div class="head"><h3>目前場景</h3><button class="ico" id="undo" aria-label="復原" title="復原" ${past.length?'':'disabled'}>${I.undo}</button><button class="ico" id="redo" aria-label="重做" title="重做" ${next.length?'':'disabled'}>${I.redo}</button></div>
 ${used.length?`<div class="items">${used.map(railItem).join('')}</div>`:'<p class="muted">還沒有選。從圖庫點一個地點開始。</p>'}
 <div class="adds">${!S.loc?`<div class="add"><span class="muted">地點</span><div><button data-field="loc" class="${k==='loc'?'on':''}">＋ 地點</button></div></div>`:''}
 ${GROUPS.map(([g,f])=>{const rest=f.filter(x=>!S[x]);return rest.length?`<div class="add"><span class="muted">${g}</span><div>${rest.map(x=>`<button data-field="${x}" class="${k===x?'on':''}" ${x==='position'&&!spots(S).length?'disabled title="這個地點或視角只有一個位置"':''}>＋ ${LABEL[x]}${FRESH.includes(x)?'<i>新</i>':''}</button>`).join('')}</div></div>`:''}).join('')}</div>
 <div class="rnd"><span class="muted">隨機（固定的不會換）</span><button id="rp" ${S.pins.includes('loc')?'disabled':''}>${I.dice}換地點</button><button id="rs">${I.dice}換拍法</button><button class="link" id="clear" ${used.length?'':'disabled'}>全部拿掉</button></div></aside>
 <section class="center"><div class="scroll"><div class="pic"><div class="frame">${big?`<img src="${big}" alt="${esc(place.zh)}">`:'<span>選一個地點，這裡會顯示參考圖</span>'}${big?`<em>${ui.shown?'生成結果（示意）':'參考圖'}</em>`:''}</div>
 <div class="cap"><h2>${place?esc(place.zh):'通用場景'}</h2><div class="seg" role="group" aria-label="場景模式">${MODE.map(([v,t])=>`<button data-mode="${v}" aria-pressed="${S.sceneMode===v}">${t}</button>`).join('')}</div></div>
 ${place?.special?'<p class="muted">特殊地點只有一張參考圖，切換視角會改變 Prompt，圖片不變。</p>':['position','weather','season','crowd'].some(k=>S[k])?'<p class="muted">位置、天氣、季節與人潮只改變 Prompt，參考圖不變。</p>':''}
 ${warnings().map(x=>`<div class="warn"><span>「${esc(name(S,x))}」${clash(S,x,S[x])}，畫面可能不一致。</span><button data-del="${x}">拿掉</button></div>`).join('')}</div>
 <div class="sub seg" role="group" aria-label="切換內容">${[['set','選場景'],['out','Prompt'],['gen','生成']].map(([v,t])=>`<button data-view="${v}" aria-pressed="${ui.view===v}">${t}</button>`).join('')}</div>
 <div class="out"><div class="seg" role="group" aria-label="Prompt 版本">${OUT.map((o,i)=>`<button data-out="${i}" aria-pressed="${ui.out===i}">${o[0]}</button>`).join('')}</div>
 <div class="row acts"><button data-copy="${ui.out}" ${text(ui.out)?'':'disabled'}>${I.copy}複製</button><button id="save" ${used.length?'':'disabled'}>加入 Saved Cards</button><button id="back" ${S.loc?'':'disabled'}>帶回工作台</button></div><p class="muted">${OUT[ui.out][2]}</p>
 <p class="box">${esc(text(ui.out))||'<span class="muted">選擇場景後，這裡會產生 Prompt。</span>'}</p>
 ${used.length?`<details ${ui.more?'open':''}><summary>更多：場景摘要、Scene Anchor</summary><div class="row"><span class="muted gap">場景摘要</span><button data-copy="sum">${I.copy}複製</button></div><p class="box">${esc(summary())}</p><div class="row"><span class="muted gap">Scene Anchor</span><button data-copy="anchor" ${build('buildPage3WorldSceneAnchor')?'':'disabled'}>${I.copy}複製</button></div><p class="box">${esc(build('buildPage3WorldSceneAnchor'))||'選擇地點後產生'}</p></details>`:''}</div></div>
 <div class="gen"><span class="muted">用 ${OUT[ui.out][0]} 生成</span><select aria-label="模型"><option>Nano Banana 2 Lite</option><option>其他模型（草圖省略）</option></select><select aria-label="比例"><option>9:16</option><option>4:5</option><option>16:9</option></select><select aria-label="張數"><option>1 張</option><option>2 張</option><option>4 張</option></select><button class="pri" id="gen" ${text(ui.out)?'':'disabled'}>生成圖像</button></div></section>
 <section class="gal"><div class="head"><h3>${LABEL[k]}</h3><span class="muted">${list.length} 款</span></div>
 ${paused(S,k)?`<p class="muted hint">${paused(S,k)}。選擇會保留，換地點後恢復。</p>`:k==='position'&&!list.length?'<p class="muted hint">這個地點或視角只有一個位置，不用選。換成街拍或城市看看。</p>':''}
 ${groups.length?`<div class="filters">${['',...groups].map(g=>`<button data-group="${g}" aria-pressed="${ui.group===g}">${g||'全部'}</button>`).join('')}</div>`:'<div style="height:8px"></div>'}
 <div class="tiles ${pics?'':'text'}" data-key="${key}">${list.map(o=>{const bad=k!=='loc'&&k!=='person'&&clash(S,k,o.id),img=pics&&photo(k,o.id);return `<button class="tile" data-pick="${esc(o.id)}" aria-pressed="${S[k]===o.id}">${img?`<img loading="lazy" src="${img}" alt="">`:''}<span>${esc(o.zh)}${isNew(k,o.id)?'<i>新</i>':''}${pics?'':`<small lang="${k==='person'?'zh-Hant':'en'}">${esc(o.en)}</small>`}${bad?`<small class="bad">${bad}</small>`:''}</span></button>`}).join('')}</div></section></main>
 <div class="toast" id="toast" role="status" hidden></div>${ui.dlg?dialog():''}`;
 $('.rail').scrollTop=oldRail;$('.work').scrollTop=workTop;$('.scroll').scrollTop=centerTop;if($('.items'))$('.items').scrollLeft=itemsLeft;const t=$('.tiles');
 if(key in ui.scroll)t.scrollTop=ui.scroll[key];else{const c=t.querySelector('[aria-pressed=true]');if(c)t.scrollTop=c.offsetTop-t.offsetTop-6}
}
function dialog(){const bring=['loc','sceneMode',...PARAMS.filter(k=>k!=='sceneMode'&&k!=='photographerStyle')].filter(k=>S[k]&&!paused(S,k)),leave=['photographerStyle','person'].filter(k=>S[k]);
 return `<div class="veil"><div class="dlg" role="dialog" aria-modal="true" aria-label="帶回 Prompt 工作台"><h2>帶回 Prompt 工作台</h2><dl><dt>目前</dt><dd>隨機場景（示意）</dd><dt>改用</dt><dd>${esc(name(S,'loc'))}</dd><dt>會帶過去</dt><dd>${bring.map(k=>esc(name(S,k))).join('、')}</dd><dt>不會帶過去</dt><dd>${leave.length?leave.map(k=>`${LABEL[k]}「${esc(name(S,k))}」`).join('、'):'沒有'}</dd><dt>工作台保留</dt><dd>人物與穿搭</dd></dl><div class="row"><button id="no">取消</button><button class="pri" id="yes">套用</button></div></div></div>`}
async function copy(v){try{await navigator.clipboard.writeText(v)}catch{const t=document.createElement('textarea');t.value=v;document.body.append(t);t.select();document.execCommand('copy');t.remove()}toast('已複製')}
document.addEventListener('click',e=>{const b=e.target.closest('button,summary');if(!b||b.disabled)return;const d=b.dataset;
 if(b.tagName==='SUMMARY'){ui.more=!b.parentNode.open;return}
 if(d.size){$('#stage').classList.toggle('phone',d.size==='phone');document.querySelectorAll('[data-size]').forEach(x=>x.setAttribute('aria-pressed',x===b));return}
 if(b.id==='theme'){const r=document.documentElement,on=r.dataset.theme!=='dark';r.dataset.theme=on?'dark':'';b.textContent=on?'淺色':'深色';return}
 if('nav' in d)return toast('草圖只做場景建模');
 if(d.pick)return commit({[ui.field]:d.pick});
 if(d.field){ui.field=d.field;draw();if(getComputedStyle($('.sub')).display!=='none'){const w=$('.work');w.scrollTo({top:w.scrollTop+$('.gal').getBoundingClientRect().top-w.getBoundingClientRect().top-62,behavior:'smooth'})}return}
 if(d.pin){const has=S.pins.includes(d.pin);return commit({pins:has?S.pins.filter(k=>k!==d.pin):[...S.pins,d.pin]})}
 if(d.del){return commit({[d.del]:undefined})}
 if('group' in d){ui.group=d.group;return draw()}
 if(d.mode)return commit({sceneMode:d.mode});
 if(d.out){ui.out=+d.out;return draw()}if(d.view){ui.view=d.view;return draw()}
 if(d.copy)return copy(d.copy==='sum'?summary():d.copy==='anchor'?build('buildPage3WorldSceneAnchor'):text(+d.copy));
 if(b.id==='undo'||b.id==='redo'){const [a,z]=b.id==='undo'?[past,next]:[next,past];z.push(S);S=a.pop();ui.shown=false;return draw()}
 if(b.id==='rp')return randomPlace();if(b.id==='rs')return randomShot();
 if(b.id==='clear')return commit({...Object.fromEntries(chosen(S).map(k=>[k,undefined])),pins:[]},'已全部拿掉，可按復原找回');
 if(b.id==='save')return toast('已加入 Saved Cards（示意）');
 if(b.id==='back'){ui.dlg=true;draw();return $('#yes').focus()}if(b.id==='no'){ui.dlg=false;return draw()}
 if(b.id==='yes'){ui.dlg=false;draw();return toast('已套用到工作台（示意），按一次就完成')}
 if(b.id==='gen'){ui.shown=true;draw();return toast('草圖不會真的生成，也不會扣費')}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ui.dlg){ui.dlg=false;draw();$('#back').focus()}});
document.querySelector('[data-size=desk]').setAttribute('aria-pressed','true');draw();
