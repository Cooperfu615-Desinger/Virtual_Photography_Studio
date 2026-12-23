const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const ALL={};for(const s of 'ABCDE')for(const f of DATA[s])ALL[f.key]=f;
const items=k=>ALL[k].items,isSet=v=>!!v&&v!=='none',RND='',NONE='none';
// ---- fields: one entry per thing that can be "in use" ----
const F={},SEC={A:[],B:[],C:[],D:[],E:[]};
const def=(s,k,l,x={})=>{F[k]={s,k,l,rnd:true,items:ALL[k]?.items||[],...x};SEC[s].push(k)};
const sub=(k,l)=>({k,l,o:items(k).map(i=>[i.zh,i.id,i.img]),rnd:ALL[k].rand,none:ALL[k].none,def:ALL[k].def});
const table=(k,l,t,d='未指定')=>({k,l,o:Object.entries(t).map(([id,[z]])=>[z,id]),first:d});
def('A','bodyTypeId','體態',{tall:1});def('A','facialFeaturesId','五官');def('A','skinDetailsId','膚質');
def('A','hairstyleId','頭髮',{subs:()=>[sub('hairColorId','髮色'),sub('hairStylingStateId','整理狀態')],always:1});
def('A','characterProfileId','角色卡',{off:1,tall:1});def('A','specialSubjectId','特殊角色',{off:1});
const BASE={sitting:'坐姿',kneeling:'跪姿',lying:'躺姿',standing:'站姿',squatting:'蹲姿',none:'上身互動'};
items('specifiedActionId').forEach(i=>{i.b=i.g;i.g=BASE[i.g]||''});
def('B','specifiedActionId','動作',{off:1,tall:1});
def('B','duoAction','雙人動作',{items:DATA.duo.actions,shared:1,subs:()=>Object.keys(DATA.duo.stage).filter(k=>k!=='action').map(k=>table('d.'+k,...DATA.duo.stage[k])).concat([sub('duoPoseId','動作情境'),sub('duoPoseBaseId','姿態基底'),sub('duoExpressionId','互動神情')]),always:1});
const perf=k=>it=>it?(it.subs||[]).map(s=>({k:k+'.'+s.key,l:s.label,o:s.o.map(([z,v])=>s.key==='strength'&&it.imgs?[z,v,it.imgs[v]]:[z,v]),first:'原款'})):[];
def('B','gesture','手勢',{off:1,subs:perf('gesture'),lock:1});def('B','prop','道具',{off:1,subs:perf('prop'),lock:1});
def('B','expression','表情',{subs:perf('expression'),lock:1});def('B','head','頭部',{lock:1});
def('B','gaze','眼神',{off:1,wide:1,rnd:false,lock:1,always:1,subs:()=>[{k:'gaze.dir',l:'視線方向',o:DATA.dirs.slice(1).map(z=>[z,z]),first:DATA.dirs[0],chips:1}]});
def('C','specialOutfitId','特殊穿搭',{tall:1,off:1});
def('C','outfitPresetId','套裝',{tall:1,subs:it=>{const m=it?.meta?.m,l=it?.meta?.l;return!it||m==='fixed'?[]:[sub('outfitPresetPrimaryColorId','主色'),...(/contrast/.test(m)?[sub('outfitPresetContrastColorId','對比色')]:[]),...(m==='primary_contrast_locked'&&l?[sub('outfitPresetLockedPaletteId','固定色方案')]:[])]}});
def('C','dressId','連身',{tall:1,subs:()=>[sub('dressColorId','顏色')]});
def('C','topId','上身',{subs:()=>[sub('topColorId','顏色'),sub('topPatternId','圖案'),sub('topFitId','版型'),sub('topStylingId','穿法')]});
def('C','bottom','下身',{items:['pantsId','skirtId'].flatMap(k=>items(k).map(i=>({...i,g:k==='pantsId'?'褲裝':'裙裝'}))),subs:()=>[sub('bottomColorId','顏色'),sub('bottomPatternId','圖案'),sub('bottomFitId','版型'),sub('bottomRiseId','腰線')]});
def('C','outerwearId','外套',{subs:()=>[sub('outerwearColorId','顏色'),sub('outerwearPatternId','圖案'),sub('outerwearFitId','版型'),sub('outerwearOpeningId','開合'),sub('outerwearStylingId','穿法')]});
def('C','legwearId','襪類',{subs:()=>[sub('legwearColorId','顏色')]});def('C','shoesId','鞋款',{subs:it=>it?.zh==='赤腳'?[]:[sub('shoesColorId','顏色')]});
items('locationId').forEach(i=>{[i.t,i.zh]=i.zh.split(/：(.*)/s)});def('D','locationId','場景');def('D','fixedCompositionSetId','固定構圖場景',{off:1,rnd:false,subs:it=>it?Object.entries(DATA.fixed[it.id].keys).map(([k,ids])=>{const s=sub(k,ALL[k].label.replace('固定場景',''));s.o=s.o.filter(o=>ids.includes(o[1]));return s}):[]});
def('D','world','場景建模',{off:1,rnd:false,items:[{id:'demo',zh:'已帶入的場景（示範）｜從「場景建模」工作區帶入，這裡只能啟用或拿掉',g:'',en:''}]});
const PLACE={_in:['室內','indoor'],_out:['戶外','outdoor'],_oth:['其他','other']},SCENE=['locationId','fixedCompositionSetId','world'];
for(const[k,[l,a]]of Object.entries(PLACE))F[k]={...F.locationId,of:'locationId',l:l==='其他'?'其他場景':l,attr:a,items:F.locationId.items.filter(i=>i.t===l)};
const views=ks=>ks.flatMap(k=>k==='locationId'?Object.keys(PLACE):[k]);
const viewOf=k=>k!=='locationId'?k:Object.keys(PLACE).find(v=>item(k)?PLACE[v][0]===item(k).t:get(k)===RND&&get('sceneAttributeId')===F[v].attr)||'';
def('D','lightingId','環境光');def('D','lightDirectionId','人物受光');
def('D','text','畫面文字',{off:1,rnd:false,items:DATA.vt.Z_IMAGE_VISIBLE_TEXT_PLACEMENTS.map(p=>({id:p.id,zh:p.label,g:'',en:''}))});
def('E','duoComp','雙人構圖',{off:1,rnd:false,shared:1,always:1,items:Object.entries(DATA.duo.camera.layout[1]).map(([id,[zh,en]])=>({id,zh,en,g:''})),subs:()=>Object.entries(DATA.duo.camera).filter(([k])=>k!=='layout').map(([k,v])=>table('c.'+k,...v))});
def('E','framingId','景別',{subs:it=>st.n===1&&it&&/中景|全身/.test(it.zh)?DATA.subject[it.id].map(c=>({k:c.key,l:c.label,o:c.o.slice(1),first:c.o[0][0]})):[]});
for(const[k,l]of Object.entries({angleId:'俯仰角度',orbitId:'環繞角度',lyingCameraId:'躺姿機位',lensId:'焦段',apertureId:'光圈景深',shutterId:'快門動態',opticalEffectId:'光學效果',styleId:'攝影風格',filmId:'底片與相機'}))def('E',k,l);
const MAIN=['specialOutfitId','outfitPresetId','dressId','topId','bottom'],EXT=['outerwearId','legwearId','shoesId'];
F._main={s:'C',k:'_main',l:'整套穿搭',items:[],rnd:true};
const NAME={A:'加人物設定',B:'加動作或神情',C:'加衣物',D:'加場景或光線',E:'加攝影設定'},SHAREDSEC='DE';
const GROUPS=[['構圖',['framingId','angleId','orbitId','lyingCameraId']],['鏡頭',['lensId','apertureId','shutterId','opticalEffectId']]];
const TIP={_main:'預設狀態會從套裝和連身裡抽一款。想要上下身或特殊穿搭，請直接點圖指定。',locationId:'每次生成時抽一個地點。'};

// ---- state ----
const find=(k,re)=>F[k].items.find(i=>re.test(i.zh))?.id||'';
const col=(k,z)=>items(k).find(i=>i.zh===z)?.id||'';
const fresh=()=>({n:1,p:{1:{},2:{}},s:{},lock:{1:{},2:{}},pool:'擴充',mj:{...DATA.mj.d}});
function demo(){const s=fresh();Object.assign(s.p[1],{bodyTypeId:find('bodyTypeId',/運動緊實/),facialFeaturesId:find('facialFeaturesId',/日系/),hairstyleId:find('hairstyleId',/韓系蓬鬆/),hairColorId:items('hairColorId')[2].id,
 gesture:DEMOG(),expression:find('expression',/微笑|笑/),gaze:find('gaze',/溫柔/),specialOutfitId:NONE,outfitPresetId:NONE,dressId:NONE,topId:find('topId',/^棉質細肩/),topColorId:col('topColorId','淡藍色'),topStylingId:items('topStylingId')[1].id,bottom:find('bottom',/牛仔/),bottomRiseId:items('bottomRiseId')[0].id,shoesId:find('shoesId',/Samba|球鞋/)});
 Object.assign(s.s,{specifiedActionId:'specified-standing-natural',locationId:find('locationId',/臥室窗邊/),lightingId:F.lightingId.items[0].id,framingId:find('framingId',/牛仔中景/),angleId:find('angleId',/平視/),lensId:F.lensId.items.find(i=>/85/.test(i.zh))?.id||F.lensId.items[4].id});return s}
const DEMOG=()=>{const b=blockedBy('specified-standing-natural');return F.gesture.items.find((i,n)=>!b['gesture:'+n]&&i.g==='自然')?.id||''};
function blockedBy(a){const p=DATA.pat[DATA.block[a]]||{},o={};for(const r in p)p[r].forEach(x=>o[x]=r);return o}
let W=1,st=demo(),ui={tab:'A',who:1,cur:{},f:{},g:'',q:'',one:false,sheet:false,cmp:false,ask:null,w:'',en:false},undo=[],redo=[];
const SH=new Set([...SEC.D,...SEC.E,'specifiedActionId','duoAction','imageTypePresetId','sceneAttributeId']);
const store=k=>SH.has(k)||/^(d|c|v)\./.test(k)||/^(fixedSet|subject|duo)/.test(k)?st.s:st.p[W];
const DEF=k=>F[k]?(F[k].off?NONE:RND):(ALL[k]?.def??'');
const get=k=>{k=F[k]?.of||k;return store(k)[k]??DEF(k)},put=(k,v)=>{store(k)[k]=v};
const who=(w,fn)=>{const o=W;W=w;try{return fn()}finally{W=o}};
const item=k=>F[k].items.find(i=>i.id===get(k)),locked=k=>!!(F[k].lock&&st.lock[W][k]);
const lying=()=>st.n===1&&item('specifiedActionId')?.b==='lying';
const mainRandom=()=>get(MAIN[0])===NONE&&MAIN.slice(1).every(k=>get(k)===RND);
function visible(k){if(k==='duoAction'||k==='duoComp')return st.n===2;if(['specifiedActionId','fixedCompositionSetId','characterProfileId','specialSubjectId'].includes(k))return st.n===1;if(k==='lyingCameraId')return lying();if(k==='angleId'||k==='orbitId')return !lying();return true}
const CAM={framingId:/、?景別/,angleId:/拍攝視角/,orbitId:/環繞角度、|相機拍攝方位/,lensId:/焦段/,opticalEffectId:/光學效果/};
const why=(k,id)=>{if(st.n===2||!['gesture','prop','expression'].includes(k))return'';const a=get('specifiedActionId');return isSet(a)?blockedBy(a)[k+':'+F[k].items.findIndex(i=>i.id===id)]||'':''};
function paused(k){const f=F[k],card=st.n===1&&isSet(get('characterProfileId')),sp=st.n===1&&isSet(get('specialSubjectId')),fx=st.n===1&&item('fixedCompositionSetId');
 if((card||sp)&&(f.s==='C'||['bodyTypeId','facialFeaturesId','skinDetailsId'].includes(k)||k==='hairstyleId'&&!/人形機器人/.test(item('specialSubjectId')?.zh||'')))return card?'由角色卡決定':'由特殊角色決定';
 if(fx&&CAM[k]&&CAM[k].test(DATA.fixed[fx.id].cam))return'由固定構圖場景決定';
 return isSet(get(k))?why(k,get(k)):''}
function state(sec){const o={on:[],rnd:[],off:[],hold:[]};let ks=SEC[sec].filter(visible);
 if(sec==='C'&&mainRandom()&&!paused('topId')){ks=ks.filter(k=>!MAIN.includes(k));o.rnd.push('_main')}
 if(sec==='D'){const u=SCENE.find(k=>ks.includes(k)&&get(k)!==NONE)||'locationId';ks=ks.filter(k=>!SCENE.includes(k)||k===u)}
 for(const k of ks){const v=get(k),p=paused(k);if(p&&v!==NONE)o.hold.push([k,p]);else if(isSet(v))o.on.push(k);else(v===NONE?o.off:o.rnd).push(k)}return o}
const save=fn=>{undo.push(JSON.stringify(st));redo=[];fn();draw()};

// ---- choosing: the picture decides where it goes; it only asks when something you chose would be lost ----
function drops(k){const on=l=>l.filter(x=>x!==k&&item(x));
 if(k==='specialOutfitId')return on([...MAIN,...EXT]);if(k==='outfitPresetId'||k==='dressId')return on(MAIN);
 if(k==='topId'||k==='bottom')return on(MAIN.slice(0,3));if(EXT.includes(k))return on(['specialOutfitId']);
 if(k==='characterProfileId')return on(['specialSubjectId']);if(k==='specialSubjectId')return on(['characterProfileId']);return[]}
function apply(k,id,need){if(SCENE.includes(k)){SCENE.forEach(x=>x!==k&&put(x,NONE));put('sceneAttributeId',id[0]==='@'?id.slice(1):'');if(id[0]==='@')id=RND}
 if(need)put('specifiedActionId',need);drops(k).forEach(x=>put(x,NONE));
 if(k==='specialOutfitId')[...MAIN,...EXT].forEach(x=>x!==k&&put(x,NONE));else if(MAIN.includes(k))(k==='topId'||k==='bottom'?MAIN.slice(0,3):MAIN).forEach(x=>x!==k&&put(x,NONE));
 put(k,id);ui.cur[ui.tab]=k;ui.ask=null;if(ui.one)ui.sheet=false}
function pick(k,id){if(isSet(id)&&get(k)===id){ui.cur[ui.tab]=k;return draw()}
 if(locked(k)){ui.ask={k,id,lock:true};return draw()}
 const d=drops(k),need=k==='gesture'&&st.n===1&&!isSet(get('specifiedActionId'))&&isSet(id)?'specified-standing-natural':'';
 if(d.length||need){ui.ask={k,id,d,need};return draw()}save(()=>apply(k,id))}

// ---- pieces ----
const btn=(act,v,txt,on,x='')=>`<button data-act="${act}" data-v="${esc(v)}" ${on===undefined?'':`aria-pressed="${!!on}"`} ${x}>${txt}</button>`;
const src=n=>`data:image/avif;base64,${DATA.img[n]}`;
const shot=it=>it.imgs&&it.id===get('expression')&&it.imgs[get('expression.strength')]||it.img;
const pic=(it,big)=>{if(!it)return'<u>🎲</u>';if(it.img!=null)return`<img src="${src(shot(it))}" alt="" loading="lazy">`;const[a,b]=it.zh.split('｜');return big?`<u class="t">${esc(a)}</u>`:`<u>${esc(a.slice(0,2))}</u>`};
const tile=(k,it,on,x='')=>{const t=it.img!=null||it.dice,[a,b]=it.zh.split('｜');return btn('pick',(F[k].of||k)+'|'+(it.id||''),t?(it.dice?'<u>🎲</u>':pic(it))+esc(it.zh):`<u class="t"><span>${esc(a)}${b?`<small>${esc(b)}</small>`:''}</span></u>`,on,`class="tile ${F[k].tall&&t?'tall':F[k].wide?'wide':''}" ${x}`)};
function subVal(s){const v=get(s.k);if(s.first!==undefined)return s.o.find(o=>o[1]===v)?.[0]||'';return v===NONE||!v?'':s.o.find(o=>o[1]===v)?.[0]||''}
const subsOf=k=>(F[k].subs?F[k].subs(item(k)):[]);
const palKey=()=>isSet(get('topId'))||isSet(get('bottom'))?'topBottomPaletteId':MAIN.slice(0,3).some(k=>isSet(get(k)))&&item('outfitPresetId')?.meta?.m!=='fixed'?'completeLookPaletteId':'';
const palName=()=>{const k=palKey();return k==='topBottomPaletteId'&&isSet(get(k))?items(k).find(i=>i.id===get(k))?.zh:''};
function drawSub(s,dis){if((s.k==='topColorId'||s.k==='bottomColorId')&&palName())return`<h4>${s.l}</h4><p class="muted">跟著整體配色：${esc(palName())}</p>`;
 const v=get(s.k),base=s.first!==undefined?[[s.first,'']]:[...(s.rnd?[['隨機',RND]]:[]),...(s.none?[['全無',NONE]]:[])],opts=[...base,...s.o],is=o=>(v||'')===o[1];
 const color=s.o.some(o=>DATA.sw[o[0]])&&s.o.length>8,b=o=>{const q=color&&DATA.sw[o[0]];return btn('sub',s.k+'|'+o[1],q?`<i class="sw" style="background:${q}"></i>${is(o)?esc(o[0]):''}`:o[2]!=null?`<img src="${src(o[2])}" alt="">${esc(o[0])}`:esc(o[0]),is(o),`${q?`class="d" title="${esc(o[0])}" aria-label="${esc(s.l+'：'+o[0])}"`:o[2]!=null?'class="pt"':''} ${dis}`)};
 return`<h4>${esc(s.l)}</h4>`+(opts.length>14&&!color&&!s.chips&&s.o[0]?.[2]==null?`<select data-sub="${esc(s.k)}" aria-label="${esc(s.l)}" ${dis}>${opts.map(o=>`<option value="${esc(o[1])}" ${is(o)?'selected':''}>${esc(o[0])}</option>`).join('')}</select>`:`<div class="ops">${opts.map(b).join('')}</div>`)}

function row(k,kind,note=''){const it=item(k),f=F[k],on=ui.cur[ui.tab]===k&&(!ui.cmp||W===ui.who),lk=locked(k),sm=kind==='on'?subsOf(k).map(subVal).filter(Boolean).join('、'):'';
 const v=k+'|'+W,name=it?it.zh.split('｜')[0]:'隨機';
 const go=kind==='on'?btn('sel',v,`${pic(it)}<span><b>${esc(name)}</b><small>${esc(k==='locationId'&&it?it.t+'場景':f.l)}${lk?' · 已鎖定':''}</small>${sm?`<small>${esc(sm)}</small>`:''}</span>`,undefined,'class="go"')
  :btn('sel',v,`<span><b>${esc(f.l)}${kind==='hold'&&it?'：'+esc(name):''}</b>${note?`<small>${esc(note)}</small>`:lk?'<small>已鎖定</small>':''}</span>`,undefined,'class="go"');
 const q=l=>`class="ic" title="${l}" aria-label="${l}：${esc(f.l)}"`;
 return`<div class="w ${f.wide?'eye':''} ${kind==='on'?'':'r'} ${on?'on':''}">${go}<span>${f.lock&&kind!=='hold'?btn('lock',v,lk?'🔒':'🔓',lk,q(lk?'解鎖':'鎖定')):''}${kind==='on'&&f.rnd&&!lk?btn('dice',v,'🎲',undefined,q('改隨機')):''}${kind!=='hold'&&!lk?btn('rm',v,'🗑',undefined,q('拿掉')):''}</span></div>`}
function list(title){const s=state(ui.tab),t=ui.tab,lk=t==='B';
 const g=(h,l,c)=>l.length?`<div class="grp ${c}"><h4>${h} ${l.length} 項</h4><div class="items ${c}">${l.join('')}</div></div>`:'';
 return`<section class="worn" aria-label="目前設定">${title?`<h2>${title}</h2>`:btn('add','','＋ '+NAME[t],!ui.f[t],'class="add"')}
 ${g('已指定',s.on.map(k=>row(k,'on')),'c')||'<h4>已指定 0 項</h4><p class="muted">點圖就會加進來。</p>'}${g('生成時隨機',s.rnd.map(k=>row(k,'rnd',k==='locationId'&&get('sceneAttributeId')?'只抽'+items('sceneAttributeId').find(i=>i.id===get('sceneAttributeId')).zh:'')),'q')}${g('暫停',s.hold.map(([k,p])=>row(k,'hold',p)),'q')}
 ${s.off.length?`<div class="grp q"><h4>沒有用到</h4><div class="un">${s.off.map(k=>btn('sel',k+'|'+W,esc(F[k].l))).join('')}</div></div>`:''}
 ${t==='C'&&!title?`<a href="accessories-sketch-v3.html" style="text-decoration:none;color:inherit"><button class="link" tabindex="-1"><span>配件細節</span><span>已上線的版本 ›</span></button></a>`:''}
 ${title?'':`<div class="foot">${btn('all','rnd',lk?'沒鎖的改隨機':'全部改隨機')}${btn('all','none',lk?'沒鎖的拿掉':'全部拿掉')}${t==='E'?GROUPS.map(([n],i)=>btn('grp',i+'|',n+'改隨機')+btn('grp',i+'|none',n+'拿掉')).join(''):''}</div>`}</section>`}

function detail(){const k=ui.cur[ui.tab];if(!k||!visible(k)&&k!=='_main'||k==='_main'&&!mainRandom())return`<section class="cur"><div class="empty">點一項看它的設定，<br>或直接點圖挑選。</div></section>`;
 const f=F[k],it=item(k),v=get(k),p=paused(k),lk=locked(k),dis=lk?'disabled':'',rnd=k==='_main'||v===RND,subs=k==='_main'?[]:subsOf(k),opt=subs.length&&(it||f.always||rnd&&f.s==='C'&&(k==='topId'||k==='bottom'));
 const body=subs.map(s=>drawSub(s,dis)).join('');
 const hand=['gesture','prop'].includes(k)&&['left','right'].includes(get(k+'.hand'));
 return`<section class="cur" aria-label="這一項的設定">${btn('swapstyle',k,'換一款',undefined,`class="swap" ${dis}`)}<div class="pic">${rnd||it?pic(it,1):'<u>＋</u>'}<div><h2>${esc(it?it.zh.replace('｜','・'):rnd?'隨機':'還沒選')}</h2><p class="muted">${esc(k==='locationId'&&it?it.t+'場景':f.l)}${it?.zhd?'。'+esc(it.zhd):''}${rnd?'。'+(TIP[k]||'每次生成時抽一款。'):!it?'。點圖就會加上。':''}</p></div></div>
 ${p?`<div class="warn">暫停中：${esc(p)}。${/決定|已含/.test(p)?'把它拿掉就會恢復這裡的選擇。':'換一個動作就會恢復。'}</div>`:''}
 ${v!==NONE?`<div class="ops">${f.lock?btn('lock',k+'|'+W,lk?'🔒 已鎖定':'🔓 鎖定',lk):''}${it&&f.rnd?btn('dice',k+'|'+W,'🎲 改隨機',undefined,dis):''}${btn('rm',k+'|'+W,'拿掉',undefined,dis)}${hand?btn('hands',k,'左右手交換',undefined,dis):''}</div>`:''}
 ${k==='locationId'&&rnd?drawSub({...sub('sceneAttributeId','隨機範圍'),rnd:false,none:false,first:'不限'},''):''}
 ${k==='fixedCompositionSetId'&&it?`<div class="warn">${esc(DATA.fixed[it.id].cam)}</div>`:''}
 ${k==='text'&&it?`<h4>要出現的文字（最多 ${DATA.vt.Z_IMAGE_VISIBLE_TEXT_MAX_CHARACTERS} 字）</h4><input data-txt maxlength="${DATA.vt.Z_IMAGE_VISIBLE_TEXT_MAX_CHARACTERS}" value="${esc(get('v.txt'))}" placeholder="例如 OPEN" style="width:100%"><h4>語言</h4><div class="ops">${DATA.vt.Z_IMAGE_VISIBLE_TEXT_LANGUAGES.map((l,i)=>btn('sub','v.lang|'+l.id,l.label,(get('v.lang')||DATA.vt.Z_IMAGE_VISIBLE_TEXT_LANGUAGES[0].id)===l.id)).join('')}</div><p class="muted" style="margin-top:8px">只有 Z-Image 會寫入這段文字。</p>`:''}
 ${k==='head'&&v!==NONE?`<h4>微調角度</h4>${DATA.axes.map(([a,z,o])=>{const d=Math.max(0,o.findIndex(x=>x[1]===0)),i=+(get('head.'+a)||d);return`<label class="rng"><span>${z}</span><input type="range" min="0" max="${o.length-1}" value="${i}" data-ax="${a}" ${dis}><span>${o[i][0]}</span></label>`}).join('')}`:''}
 ${{sitting:'坐在哪裡',kneeling:'跪在哪裡'}[it?.b]?`<p class="muted" style="margin-top:8px">場景是室內時，這裡會多一項「${{sitting:'坐在哪裡',kneeling:'跪在哪裡'}[it.b]}」。</p>`:''}
 ${k==='duoAction'?`<div class="ops" style="margin-top:8px">${['隨機此類動作','交換互動角色','交換畫面位置','換一組神情'].map(z=>btn('noop','',z)).join('')}</div>`:''}
 ${opt?(it||f.always?body:`<details ${ui.pre?'open':''} data-d="pre"><summary>也可以先指定顏色與版型</summary>${body}</details>`):it&&k==='outfitPresetId'?'<p class="muted" style="margin-top:8px">這款的顏色是固定的。</p>':''}
 ${k==='duoAction'?`<details ${ui.per?'open':''} data-d="per"><summary>分別調整兩人的神情、視線、頭部與手部</summary>${Object.entries(DATA.duo.person).map(([k,t])=>drawSub(table('d.'+k,...t),'')).join('')}</details>`:''}
 ${it?.en?`<details ${ui.en?'open':''} data-d="en"><summary>這款的 Prompt 原文</summary><div class="en">${esc(it.en)}${it.en.length>=260?'…':''}</div></details>`:''}</section>`}

// ---- gallery ----
const cnt=k=>F[k].items.length;
function tiles(k,list,first){const v=get(k),lk=locked(k)?'disabled':'';return`<div class="tiles ${F[k].wide?'wide':''}">${first&&F[k].rnd?tile(k,F[k].attr?{dice:1,id:'@'+F[k].attr,zh:F[k].l+'隨機'}:{dice:1,zh:'隨機'},v===RND&&!(MAIN.includes(k)&&mainRandom())&&(!F[k].attr||get('sceneAttributeId')===F[k].attr),lk):''}${list.map(i=>tile(k,i,v===i.id,lk||(why(k,i.id)?`disabled title="${esc(why(k,i.id))}"`:''))).join('')}</div>`}
function gallery(){const t=ui.tab,ks=views(SEC[t].filter(visible)),k=ks.includes(ui.f[t])?ui.f[t]:'',q=ui.q.trim(),a=ui.ask;let body='',sub='';
 const order=ks;
 if(q){const hit=order.map(x=>[x,F[x].items.filter(i=>(i.zh+i.g+F[x].l).includes(q))]).filter(x=>x[1].length);body=hit.map(([x,l])=>`<h3>${esc(F[x].l)}<span>${l.length} 款</span></h3>${tiles(x,l.slice(0,60))}`).join('')||'<p class="empty">找不到符合的項目。</p>'}
 else if(k){const gs=[...new Set(F[k].items.map(i=>i.g).filter(Boolean))].sort((a,b)=>(a==='其他')-(b==='其他')),g=gs.includes(ui.g)?ui.g:'',l=F[k].items.filter(i=>!g||i.g===g),ok=l.filter(i=>!why(k,i.id)),no=l.filter(i=>why(k,i.id)),p=paused(k);
  if(gs.length>1)sub=`<div class="fil b">${['',...gs].map(x=>btn('g',x,esc(x||'全部'),g===x)).join('')}</div>`;
  const by={};no.forEach(i=>(by[why(k,i.id)]??=[]).push(i));
  body=(p&&/決定|已含/.test(p)?`<div class="warn">${esc(p)}，這裡的選擇暫時不會用到。</div>`:'')+tiles(k,ok,!g)+(no.length?`<details ${ui.no?'open':''} data-d="no"><summary>另外 ${no.length} 款和目前的動作不能一起用</summary>${Object.entries(by).map(([r,x])=>`<h3>${esc(r)}</h3>${tiles(k,x)}`).join('')}</details>`:'')}
 else body=order.map(x=>{const l=F[x].items,c=l.find(i=>i.id===get(x)),s=l.filter(i=>!why(x,i.id)).slice(0,5);if(c&&!s.includes(c))s[s.length-1]=c;const p=paused(x);return`<h3><span>${esc(F[x].l)}${p?`・暫停，${esc(p)}`:''}</span>${btn('f',x,`看全部 ${cnt(x)} 款 ›`)}</h3>${tiles(x,s,1)}`}).join('');
 const nm=(x)=>item(x)?.zh.split('｜')[0],ask=!a?'':`<div class="ask" role="alertdialog" aria-label="確認"><p>${a.lock?`「${esc(F[a.k].l)}」已鎖定，先解鎖才能換。`:a.need?'手勢要搭配動作。一起加上「自然站姿」嗎？':`${a.id?`用「${esc(F[a.k].items.find(i=>i.id===a.id).zh)}」`:`「${esc(F[a.k].l)}」改隨機`}會拿掉「${esc(a.d.map(nm).join('、'))}」。`}</p>${a.lock?'':btn('yes','',a.need?'一起加上':'換掉',undefined,'class="yes"')}${btn('no','',a.lock?'知道了':'取消')}</div>`;
 return`<section class="gal" aria-label="選項圖片"><div class="gh">${btn('close','','‹ 返回',undefined,'class="back"')}<h2>${q?'搜尋結果':k?esc(F[k].l):NAME[t]}${st.n===2&&!SHAREDSEC.includes(t)&&!SH.has(k)?`<small class="muted" style="font-weight:400"> 給人物 ${ui.who}</small>`:''}</h2><input type="search" placeholder="搜尋這一區" aria-label="搜尋這一區" value="${esc(ui.q)}"></div>
 <div><div class="fil">${btn('f','','全部',!k)}${ks.map(x=>btn('f',x,esc(F[x].l),k===x)).join('')}</div>${sub}</div><div class="list" data-key="${t+k+ui.g+(q?'q':'')}">${body}</div>${ask}</section>`}

// ---- strip across the top: settings that apply to the whole section ----
function strip(){const t=ui.tab;let h='';
 if(t==='A')h+=`<div><strong>人數</strong><div class="dots">${btn('n','1','1 位',st.n===1)}${btn('n','2','2 位',st.n===2)}</div></div>`;
 if(st.n===2&&'ABC'.includes(t))h+=`<div><strong>設定對象</strong><div class="dots">${[1,2].map(i=>btn('who',i,'人物 '+i,!ui.cmp&&ui.who===i)).join('')}${btn('cmp','','兩人對照',ui.cmp)}</div></div>${t!=='B'?`<div class="dots">${btn('copy','',`複製給人物 ${3-ui.who}`)}${btn('swapwho','','兩人交換')}</div>`:''}`;
 if(st.n===2&&'DE'.includes(t))h+='<span class="muted" style="margin:0">兩人共用</span>';
 if(t==='B'&&st.n===1)h+=`<div><strong>隨機範圍</strong><div class="dots">${['經典','擴充'].map(z=>btn('pool',z,z,st.pool===z)).join('')}</div></div>`;
 if(t==='C'){const k=palKey();h+=k?`<div><strong>整體配色</strong><select data-sub="${k}" aria-label="整體配色">${[['none','不套用，各件自己決定'],...(ALL[k].rand?[['','隨機']]:[]),...items(k).map(i=>[i.id,i.zh])].map(([i,z])=>`<option value="${esc(i)}" ${get(k)===i?'selected':''}>${esc(z)}</option>`).join('')}</select></div>`:'<div><strong>整體配色</strong><span class="muted" style="margin:0">選了衣服後可以在這裡一次配色</span></div>'}
 if(t==='E')h+=`<div><strong>成品類型</strong><div class="dots">${items('imageTypePresetId').map(i=>btn('sub','imageTypePresetId|'+i.id,esc(i.zh),get('imageTypePresetId')===i.id)).join('')}</div></div>`;
 if(t==='F')h+=`<div><strong>快速預設</strong><div class="dots">${Object.entries(DATA.mj.p).map(([k,p])=>btn('preset',k,p.label,Object.entries(p.values).every(([a,b])=>st.mj[a]===b))).join('')}</div></div><div class="tail" aria-label="送出的參數">${esc(tail())}</div>`;
 return h?`<section class="all" aria-label="整體設定">${h}</section>`:'<div></div>'}

// ---- F: parameters have no pictures, so the list shows what will be sent and the page holds every control ----
const M=DATA.mj.c,MJ=[['主要',[['mjVersionId','模型版本','--v','chips',M.version.options.map(o=>[o.label,o.id])],['mjRawMode','解讀模式','--raw','chips',M.rawMode.options.map(o=>[o.label,o.id])],['mjResolution','解析度','--sd／--hd','chips',M.resolution.options.map(o=>[o.label,o.id])],['mjAspectRatio','畫面比例','--ar','ratio',M.aspectRatio.options.map(o=>[o.label,o.id])]]],
 ['強度',[['mjStylize','Stylize 風格化強度','--s','sl',[0,1000,'貼近 Prompt','藝術化表現']],['mjChaos','Chaos 變化幅度','--c','sl',[0,100,'結果較一致','結果差異大']],['mjWeirdness','Weirdness 非常規程度','--w','sl',[0,3000,'常規表現','奇特、實驗性']]]],
 ['畫面',[['mjSeed','Seed','--seed','num',[0,4294967295,'留空隨機']],['mjNo','排除內容','--no','txt','text, watermark'],['mjThinking','深度思考','--thinking','chk',['v9']],['mjExp','實驗美感','--exp','num',[0,100,'0–100'],'!niji-8'],['mjTile','平鋪','--tile','chips',[['關閉',''],['雙向','both'],['水平','x'],['垂直','y']]]]],
 ['參考圖與編輯',[['mjImageUrls','圖片參考網址','','txt','多個網址以空格分隔'],['mjImageWeight','圖片權重','--iw','num',[0,3,'填入參考圖後可調'],'mjImageUrls'],['mjEditUrls','編輯圖片網址','--edit','txt','多個網址以空格分隔']]],
 ['風格參考與個人化',[['mjStyleRefs','風格參考','--sref','txt','12345::2 random'],['mjStyleWeight','風格權重','--sw','num',[0,1000,'填入風格參考後可調'],'mjStyleRefs'],['mjProfile','個人設定與 Moodboard','--p','txt','代碼以空格分隔']]],
 ['送出與批次',[['mjTarget','使用平台','','chips',[['通用／Discord',''],['Midjourney 網頁版','web']]],['mjDraft','草稿','--draft','chk',['v9']],['mjSpeed','生成速度','','chips',[['沿用帳號',''],['Fast','fast'],['Relax','relax']]],['mjPrivacy','作品可見性','','chips',[['沿用帳號',''],['公開','public'],['隱私','stealth']]],['mjRepeat','重複組數','--repeat','num',[2,40,'2–40']],['mjRatios','比較多組比例','','txt','3:4 4:5 9:16']]]];
const MF=MJ.flatMap(g=>g[1]),mv=k=>st.mj[k]??'',md=k=>DATA.mj.d[k]??'';
function mjOff(f){const v=mv('mjVersionId');if(['mjThinking'].includes(f[0])&&v!=='v9')return'只有 V9 可用';if(f[0]==='mjDraft'&&v==='niji-8')return'Niji 8 不支援';if(f[0]==='mjDraft'&&v!=='v9'&&mv('mjTarget')!=='web')return'切到 Midjourney 網頁版才能用';if(f[0]==='mjExp'&&v==='niji-8')return'Niji 8 不支援';
 if(f[5]&&f[5][0]!=='!'&&!mv(f[5]))return f[4][2];if(['mjRepeat','mjRatios'].includes(f[0])&&mv('mjSpeed')==='relax')return'Relax 模式會暫停';if(f[0]==='mjRatios'&&mv('mjRepeat'))return'清空重複組數後可用';return''}
const mjTxt=f=>{const v=mv(f[0]);if(f[3]==='chk')return v?'開啟':'';if(f[3]==='chips'||f[3]==='ratio')return f[4].find(o=>o[1]===v)?.[0]||v;return String(v)};
function tail(){const v=M.version.options.find(o=>o.id===mv('mjVersionId')),a=[`${v.parameter||'--v'} ${v.value}`,mv('mjAspectRatio')==='page1'?'--ar（跟隨 E 區景別）':'--ar '+mv('mjAspectRatio'),...(mv('mjRawMode')==='raw'?['--raw']:[]),'--s '+mv('mjStylize'),'--c '+mv('mjChaos'),'--w '+mv('mjWeirdness'),'--'+mv('mjResolution')];
 MF.slice(7).forEach(f=>{if(!f[2]||!mv(f[0])||mjOff(f))return;a.push(f[3]==='chk'?f[2]:f[0]==='mjTile'?(mv('mjTile')==='both'?'--tile':'--tile '+mv('mjTile')):f[2]+' '+mv(f[0]))});return a.join(' ')}
const ALWAYS=MF.slice(0,7).map(f=>f[0]);
function mjPage(){const used=MF.filter(f=>ALWAYS.includes(f[0])||mv(f[0])),ch=used.filter(f=>mv(f[0])!==md(f[0]));
 const r=f=>{const c=mv(f[0])!==md(f[0]);return`<div class="w r ${ui.cur.F===f[0]?'on':''}">${btn('mjgo',f[0],`<span><b>${esc(f[1].split(' ')[0])}：${esc(mjTxt(f)||'—')}</b><small>${esc(f[2])}${mjOff(f)?' · 暫停':''}</small></span>`,undefined,'class="go"')}<span>${c?btn('mjback',f[0],'↺',undefined,`class="ic" title="回到預設" aria-label="${esc(f[1])}回到預設"`):''}</span></div>`};
 const box=f=>{const[k,l,code,type,o]=f,v=mv(k),off=mjOff(f),d=off?'disabled':'';let c='';
  if(type==='chips')c=`<div class="ops">${o.filter(x=>k!=='mjTile'||mv('mjVersionId')==='v9'||!['x','y'].includes(x[1])).map(x=>btn('mj',k+'|'+x[1],esc(x[0]),v===x[1],d)).join('')}</div>`;
  if(type==='ratio'){const cu=!o.some(x=>x[1]===v);c=`<div class="ops">${o.map(([z,i])=>{const[a,b]=i==='page1'?[4,5]:i.split(':').map(Number),m=34/Math.max(a,b);return btn('mj',k+'|'+i,`<i style="width:${a*m}px;height:${b*m}px;${i==='page1'?'border-style:dashed':''}"></i>${i==='page1'?'跟隨':z}`,v===i,'class="rt"')}).join('')}</div><div style="display:flex;gap:6px;align-items:center;margin-top:8px;max-width:320px"><span style="white-space:nowrap">自訂</span><input data-rw inputmode="numeric" aria-label="自訂寬" placeholder="寬" style="margin:0" value="${cu?v.split(':')[0]:''}">:<input data-rh inputmode="numeric" aria-label="自訂高" placeholder="高" style="margin:0" value="${cu?v.split(':')[1]:''}">${btn('ratio','','套用')}</div>`}
  if(type==='sl')c=`<div class="sl"><input type="range" min="${o[0]}" max="${o[1]}" value="${v}" data-mj="${k}" data-num aria-label="${esc(l)}"><input type="number" min="${o[0]}" max="${o[1]}" value="${v}" data-mj="${k}" data-num aria-label="${esc(l)} 數值"></div><p style="display:flex;justify-content:space-between"><span>${o[2]}</span><span>${o[3]}</span></p>`;
  if(type==='num')c=`<input type="number" min="${o[0]}" max="${o[1]}" placeholder="${esc(o[2])}" value="${esc(v)}" data-mj="${k}" aria-label="${esc(l)}" ${d}>`;if(type==='txt')c=`<input data-mj="${k}" placeholder="${esc(o)}" value="${esc(v)}" aria-label="${esc(l)}" ${d}>`;
  if(type==='chk')c=`<div class="ops">${btn('mj',k+'|',"關閉",!v,d)}${btn('mj',k+'|1',"開啟",!!v,d)}</div>`;
  return`<div class="cd ${type==='ratio'?'wide':''} ${ui.cur.F===k?'hit':''}" id="c-${k}"><b>${esc(l)}</b><code>${esc(code)}</code>${c}${off?`<p>${esc(off)}</p>`:''}</div>`};
 return`<section class="worn mjl" aria-label="會送出的參數"><h4 style="margin-top:0">已改過 ${ch.length} 項</h4><div class="items">${ch.map(r).join('')||'<p class="muted">目前都是預設值。</p>'}</div><h4>預設值</h4><div class="items">${used.filter(f=>!ch.includes(f)).map(r).join('')}</div><div class="foot">${btn('mjreset','','全部回到預設',undefined,ch.length?'':'disabled')}</div></section>
 <section class="mj" aria-label="全部參數">${MJ.map(([g,fs])=>`<h3>${g}</h3><div class="cards">${fs.map(box).join('')}</div>`).join('')}</section>`}

// ---- drawing and events ----
function search(){}
function draw(){W=st.n===2?ui.who:1;ui.who=W;const t=ui.tab;
 const pos=['.list','.cur','.worn','.mj','.body','.tabs','.fil','.fil.b','.items.c'].map(c=>{const e=$(c);return[c,e?.scrollTop||0,e?.scrollLeft||0]}),oldL=$('.list')?.dataset.key,same=draw.c===t+ui.cur[t]+W,sameT=draw.t===t;draw.c=t+ui.cur[t]+W;draw.t=t;
 const f=document.activeElement,fk=f?.dataset?.act?[f.dataset.act,f.dataset.v]:null,fs=f?.matches?.('.gh input')?[f.selectionStart]:null;
 $('.stage').className='stage '+ui.w;document.querySelectorAll('.note [data-act=w]').forEach(b=>b.setAttribute('aria-pressed',ui.w===b.dataset.v));
 const cmp=st.n===2&&ui.cmp&&'ABC'.includes(t);
 $('.dlg').innerHTML=`<header class="top"><div class="tabs" role="group" aria-label="分區">${['A 人物','B 姿態','C 穿搭','D 場景','E 攝影','F MJ'].map(x=>btn('tab',x[0],x,t===x[0])).join('')}</div>${btn('noop','','✕',undefined,'class="x" aria-label="關閉"')}</header>
 ${strip()}<div class="body ${ui.sheet?'sheet':''} ${cmp?'cmp':''}">${t==='F'?mjPage():(cmp?[1,2].map(w=>who(w,()=>list('人物 '+w))).join(''):list()+detail())+gallery()}</div>
 <footer class="bot">${btn('undo','','復原',undefined,undo.length?'':'disabled')}${btn('redo','','重做',undefined,redo.length?'':'disabled')}<span class="sp"></span>${btn('noop','','查看 Prompt',undefined,'class="pv"')}${btn('noop','','完成',undefined,'class="done"')}</footer>`;
 pos.forEach(([c,y,x])=>{const e=$(c);if(e&&(c==='.list'?e.dataset.key===oldL:c==='.cur'?same:c==='.fil.b'?e&&$('.list')?.dataset.key===oldL:sameT||c==='.tabs')){e.scrollTop=y;e.scrollLeft=x}});
 if(fk){const e=[...document.querySelectorAll('[data-act]')].find(b=>b.dataset.act===fk[0]&&b.dataset.v===fk[1]&&!b.disabled);e&&e.focus({preventScroll:true})}if(ui.ask)$('.ask button').focus({preventScroll:true});
 const i=$('.gh input');if(i){i.oninput=e=>{if(e.isComposing)return;ui.q=i.value;draw()};i.addEventListener('compositionend',()=>{ui.q=i.value;draw()});if(fs){i.focus({preventScroll:true});i.setSelectionRange(fs[0],fs[0])}}
 document.querySelectorAll('.fil').forEach(e=>{const a=e.querySelector('[aria-pressed=true]');if(a&&(a.offsetLeft<e.scrollLeft||a.offsetLeft+a.offsetWidth>e.scrollLeft+e.clientWidth))e.scrollLeft=a.offsetLeft-60});
 document.querySelectorAll('[data-sub]').forEach(s=>s.onchange=()=>save(()=>put(s.dataset.sub,s.value)));document.querySelectorAll('[data-d]').forEach(d=>d.ontoggle=()=>{ui[d.dataset.d]=d.open});
 document.querySelectorAll('[data-ax]').forEach(e=>e.onchange=()=>save(()=>put('head.'+e.dataset.ax,e.value)));const x=$('[data-txt]');if(x)x.onchange=()=>save(()=>put('v.txt',x.value));
 document.querySelectorAll('[data-mj]').forEach(e=>e.onchange=()=>{let v=e.value;if(e.type==='number'&&v!=='')v=Math.min(+e.max,Math.max(+e.min,+v||0));if('num'in e.dataset)v=+v;save(()=>{if(v==='')delete st.mj[e.dataset.mj];else st.mj[e.dataset.mj]=v})})}

function setAll(sec,ks,v){for(const k of ks){if(F[k].lock&&st.lock[W][k])continue;if(k==='text'&&v===RND)continue;put(k,v===RND?(F[k].rnd&&!['characterProfileId','specialSubjectId','specialOutfitId'].includes(k)?RND:NONE):NONE);if(['gesture','prop','expression','head','gaze'].includes(k))for(const q in st.p[W])if(q.startsWith(k+'.'))delete st.p[W][q]}
 if(sec==='C')for(const q in st.p[W])if(/Color|Pattern|Fit|Styling|Rise|Opening|Palette/.test(q))delete st.p[W][q]}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b||b.disabled)return;const{act,v}=b.dataset,j=v.indexOf('|'),k=j<0?v:v.slice(0,j),z=j<0?'':v.slice(j+1),t=ui.tab;
 if(act==='noop')return;const asked=ui.ask;ui.ask=null;const w=+z||W;
 if(act==='pick')return pick(k,z);if(act==='yes')return save(()=>apply(asked.k,asked.id,asked.need));if(act==='sub')return save(()=>put(k,z));
 if(act==='lock')return save(()=>who(w,()=>{st.lock[W][k]=!st.lock[W][k]}));
 if(act==='rm')return save(()=>who(w,()=>k==='_main'?MAIN.forEach(x=>put(x,NONE)):put(k,NONE)));
 if(act==='dice')return save(()=>who(w,()=>apply(k,RND)));
 if(act==='hands')return save(()=>['gesture','prop'].forEach(x=>{const h=get(x+'.hand');if(h)put(x+'.hand',{left:'right',right:'left'}[h]||h)}));
 if(act==='all')return save(()=>{const ks=SEC[t].filter(visible);if(t==='D')put('sceneAttributeId','');setAll(t,ks,k==='rnd'?RND:NONE)});if(act==='grp')return save(()=>setAll(t,GROUPS[k][1].filter(visible),z||RND));
 if(act==='n')return v==st.n?draw():save(()=>{st.n=+v;ui.cmp=false;ui.who=1;if(v==='2'&&isSet(get('fixedCompositionSetId')))apply('locationId',RND);if(v==='2')['characterProfileId','specialSubjectId'].forEach(x=>{delete st.p[1][x]})});
 if(act==='copy'||act==='swapwho')return save(()=>{const o=3-ui.who,mine=q=>(t==='A'?/^(bodyType|facial|skin|hair)/:/^(specialOutfit|outfit|dress|top|bottom|outerwear|legwear|shoes|completeLook)/).test(q),a={...st.p[ui.who]},c={...st.p[o]};for(const q of new Set([...Object.keys(a),...Object.keys(c)]))if(mine(q)){if(q in a)st.p[o][q]=a[q];else delete st.p[o][q];if(act==='swapwho'){if(q in c)st.p[ui.who][q]=c[q];else delete st.p[ui.who][q]}}});
 if(act==='pool')return save(()=>{st.pool=v});if(act==='preset')return save(()=>Object.assign(st.mj,DATA.mj.p[v].values));
 if(act==='mj')return save(()=>{if(z==='')delete st.mj[k];else st.mj[k]=z;ui.cur.F=k});if(act==='mjback')return save(()=>{if(k in DATA.mj.d)st.mj[k]=DATA.mj.d[k];else delete st.mj[k]});if(act==='mjreset')return save(()=>{st.mj={...DATA.mj.d}});
 if(act==='ratio'){const a=parseInt($('[data-rw]').value),c=parseInt($('[data-rh]').value);if(a>0&&c>0&&a/c<=14&&c/a<=14)return save(()=>{st.mj.mjAspectRatio=a+':'+c;ui.cur.F='mjAspectRatio'});return draw()}
 if(act==='mjgo'){ui.cur.F=k;draw();return $('#c-'+k).scrollIntoView({block:'center'})}
 if(act==='undo'&&undo.length){redo.push(JSON.stringify(st));st=JSON.parse(undo.pop())}if(act==='redo'&&redo.length){undo.push(JSON.stringify(st));st=JSON.parse(redo.pop())}
 if(act==='demo'){st=v?demo():fresh();undo=[];redo=[];Object.assign(ui,{cur:{},f:{},g:'',q:'',sheet:false,cmp:false,who:1})}
 if(act==='sel'){ui.who=W=w;ui.cur[t]=k;ui.f[t]=k==='_main'?'':viewOf(k);ui.g='';ui.q='';ui.one=true;if(ui.cmp||!isSet(get(k))&&k!=='_main'&&get(k)===NONE)ui.sheet=true;else ui.sheet=false}
 if(act==='add'){ui.f[t]='';ui.g='';ui.q='';ui.one=false;ui.sheet=true}if(act==='swapstyle'){ui.f[t]=k==='_main'?'':viewOf(k);ui.g='';ui.q='';ui.one=true;ui.sheet=true}if(act==='close')ui.sheet=false;
 if(act==='f'){ui.f[t]=v;ui.g='';ui.q=''}if(act==='g')ui.g=v;if(act==='tab'){ui.tab=v;ui.g='';ui.q='';ui.sheet=false}if(act==='w'){ui.w=v;ui.sheet=false}
 if(act==='who'){ui.who=W=+v;ui.cmp=false}if(act==='cmp')ui.cmp=!ui.cmp;draw()});
draw();
