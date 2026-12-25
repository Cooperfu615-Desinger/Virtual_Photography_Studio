const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,I={
 undo:svg('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>'),redo:svg('<path d="M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3"/>'),
 star:svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),dice:svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01"/>')};
const CARDS=DATA.cards.map(c=>c.card),BY=Object.fromEntries(DATA.cards.map(c=>[c.card.id,c])),NEW='<i class="new">新</i>';
const TABS=[['gpt','GPT'],['grok-z-image','Z-Image'],['ai','AI'],['headshot','大頭照'],['four-view','四視圖'],['full-body-reference','全身參考']];
const FAMILY={standing:'站姿',squatting:'蹲姿',sitting:'坐姿',kneeling:'跪姿',lying:'躺姿'};
const LENGTH=[['long','長髮'],['medium','中長'],['short','短髮']],COLOR=[['black-hair','黑'],['brown-hair','棕'],['dyed','染色']];
// 角色素材：可附參考圖的生成模型取自 dllGenerationReview.js。生成在草圖只示意，不放進復原紀錄。
const KINDS=[['headshot','大頭照','1:1'],['four-view','四視圖','16:9'],['full-body-reference','全身參考','9:16']],MODELS=['Seedream 5.5','Seedream 5.0 Pro','FLUX 3.1 Image'];
let WALL={},LOOK={},KIT={kinds:KINDS.map(k=>k[0]),model:0,ref:'card',busy:null},serial=0;
const wall=id=>WALL[id]||[],look=id=>wall(id).find(a=>a.n===LOOK[id]);
const kindOf=id=>KINDS.find(k=>k[0]===id);
const shotBox=(id,kind,small)=>`<div class="shot" data-ratio="${kindOf(kind)[2]}"><img src="${IMG[id]}" alt=""><em>${small?'示意':'示意・不是生成結果'}</em></div>`;
function make(){const id=S.id,lookNo=set(id).look,lookLabel=lookName(id),todo=KINDS.filter(k=>KIT.kinds.includes(k[0])).map(k=>k[0]),model=MODELS[KIT.model],ref=KIT.ref==='look'&&look(id)?'定裝照':'角色卡原圖',total=todo.length;
 KIT.busy={id,done:0,total};draw();const step=()=>{const kind=todo.shift();WALL[id]=[{n:++serial,kind,model,ref,look:lookNo,name:lookLabel},...wall(id)];KIT.busy.done++;if(todo.length){draw();setTimeout(step,600)}else{KIT.busy=null;draw();toast(BY[id].card.label+' 的 '+total+' 張放進素材牆了（示意）')}};setTimeout(step,600)}
const tagsOf=c=>{const t=new Set(c.hairTags);if(['bob','lob','medium-long'].some(x=>t.has(x)))t.add('medium');if(['red-hair','blonde','pink-streaks','dip-dye','ombre','highlight-streaks'].some(x=>t.has(x)))t.add('dyed');return t};
const hairLine=c=>{const t=tagsOf(c);return [LENGTH.find(([k])=>t.has(k))?.[1],t.has('curly')||t.has('wavy')?'捲髮':t.has('straight')?'直髮':'',t.has('dyed')?'染色':t.has('black-hair')?'黑髮':t.has('brown-hair')?'棕髮':'',t.has('bangs')?'瀏海':''].filter(Boolean).join('・')};
const fresh=id=>({hair:'default',eyewear:'default',off:[],look:0,looks:[],note:'',pose:'',expr:''});
// 衣櫃：造型只記「和原裝不同的地方」（w 是換上的單品，gone 是脫掉的原裝）。
const W=Core.W,SLOT_OF={top:'top',bottom:'bottom',dress:'dress',outerwear:'outerwear',shoes:'shoes',headAccessory:'head',eyewear:'eyewear',earrings:'ears',neckAccessory:'neck',waistAccessory:'waist',wristAccessory:'wrist',ring:'ring'};
const LAYER_OF={special:'dress',preset:'dress',dress:'dress',top:'top',bottom:'bottom',outerwear:'outerwear',shoes:'shoes',legwear:'shoes',head:'headAccessory',eyewear:'eyewear',ears:'earrings',neck:'neckAccessory',waist:'waistAccessory',phones:'headAccessory',mask:'headAccessory',wrist:'wristAccessory',ring:'ring'};
const slotZh=id=>W.SLOTS.find(s=>s.id===id)?.zh||{wrist:'手飾',ring:'戒指'}[id];
const ORDER=['special','preset','dress','top','bottom','outerwear','legwear','shoes','head','eyewear','ears','neck','wrist','ring','waist','phones','mask'];
const lookOf=id=>set(id).looks.find(l=>l.n===set(id).look);
// 目前身上的每一件：換上的蓋過原裝，整套會取代衝突的原裝。
function pieces(id=S.id){const d=BY[id],x=set(id),lk=lookOf(id),base={};
 for(const [k,v] of Object.entries(d.card.defaultWardrobeLayers))base[SLOT_OF[k]]={slot:SLOT_OF[k],zh:d.zh[k],en:v.prompt};
 if(x.eyewear==='glasses-on'&&!base.eyewear)base.eyewear={slot:'eyewear',zh:'細框眼鏡',en:'natural thin-frame eyeglasses with transparent lenses, worn normally on the face'};
 if(x.eyewear==='glasses-off')delete base.eyewear;
 if(lk){const w=lk.w,has=s=>W.worn(w,s);
  if(has('special'))for(const s of ['dress','top','bottom','outerwear','shoes'])delete base[s];
  if(has('preset')||has('dress'))for(const s of ['dress','top','bottom'])delete base[s];
  if(has('top')||has('bottom'))delete base.dress;
  for(const s of lk.gone)delete base[s];
  for(const s of W.SLOTS){const o=has(s.id);if(o)base[s.id]={slot:s.id,zh:wornZh(w,s.id),en:wornEn(w,s.id),changed:true}}}
 return ORDER.filter(s=>base[s]).map(s=>base[s])}
const detailOpts=(w,s)=>{const o=W.worn(w,s);return o?W.details(s,o.id):[]};
const wornZh=(w,s)=>{const c=detailOpts(w,s).find(d=>d.color&&w[d.key]);return (c?c.options.find(o=>o.id===w[c.key])?.zh+' ':'')+W.worn(w,s).zh};
const wornEn=(w,s)=>{const o=W.worn(w,s),main=Core.opt(o.kind+'@Id',o.id).en,extra=detailOpts(w,s).filter(d=>w[d.key]).map(d=>Core.opt(d.key,w[d.key])).filter(Boolean);
 const color=extra.filter(e=>detailOpts(w,s).some(d=>d.color&&w[d.key]===e.id)).map(e=>e.en),rest=extra.filter(e=>!color.includes(e.en)).map(e=>e.en).filter(e=>e&&e!=='none');
 return [color.join(' and '),main].filter(Boolean).join(' ')+(rest.length?', '+rest.join(', '):'')};
const lookName=id=>lookOf(id)?.name||'角色原裝';
let lookSerial=0;
function newLook(){const x=set(S.id),n=++lookSerial,from=lookOf(S.id);ui.slot='top';ui.field='outfit';edit({look:n,off:[],looks:[...x.looks,{n,name:'造型 '+(x.looks.length+1),w:from?{...from.w}:{},gone:from?[...from.gone]:[]}]})}
const editLook=patch=>edit({looks:set(S.id).looks.map(l=>l.n===set(S.id).look?{...l,...patch}:l),off:[]});
let S={id:CARDS[0].id,per:{},fav:[],recent:[CARDS[0].id]},past=[],next=[],ui={field:'who',slot:'top',group:'',wallLook:'all',length:'',color:'',list:'',family:'',out:'full-body-reference',view:'set',zoom:false,ask:false,scroll:0},timer;
const set=id=>S.per[id]||fresh(id);
const bundle=()=>{const x=set(S.id),layers={};for(const p of pieces().filter(p=>worn(p.slot))){const k=LAYER_OF[p.slot];layers[k]={key:k,label:DATA.layerLabels[k],prompt:layers[k]?layers[k].prompt+', '+p.en:p.en}}
 const cards=CARDS.map(c=>c.id===S.id?{...c,defaultWardrobeLayers:layers}:c),keys=Object.keys(layers);
 return Core.buildCharacterCardPromptBundle(cards,{characterProfileId:S.id,hairVariantId:x.hair,eyewearMode:keys.includes('eyewear')?'glasses-on':'glasses-off',includedWardrobeLayers:keys,promptOverrideText:x.note,outputMode:keys.length?'included-wardrobe':'pure-character'})};
function commit(s){past.push(S);if(past.length>60)past.shift();next=[];S=s;draw()}
const edit=patch=>commit({...S,per:{...S.per,[S.id]:{...set(S.id),...patch}}});
const choose=id=>commit({...S,id,recent:[id,...S.recent.filter(x=>x!==id)].slice(0,6)});
function toast(t){clearTimeout(timer);let e=$('.toast');if(!e){e=document.createElement('div');e.className='toast';$('#stage').append(e)}e.textContent=t;timer=setTimeout(()=>e.remove(),2200)}
const worn=s=>!set(S.id).off.includes(s);
const wearNames=()=>pieces().filter(p=>worn(p.slot)).map(p=>p.zh);
const wearRow=p=>`<div class="wear ${worn(p.slot)?'':'off'}"><label><input type="checkbox" data-layer="${p.slot}" ${worn(p.slot)?'checked':''}><small>${slotZh(p.slot)}</small><span>${esc(p.zh)}${p.changed?'<i class="new">換</i>':''}</span></label></div>`;
function row(field,title,sub,img){return `<div class="item ${ui.field===field?'on':''}"><button class="go" data-field="${field}">${img?`<img src="${img}" alt="">`:''}<span><b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span></button></div>`}
const glassesZh=id=>DATA.eyewear.find(e=>e.id===id).label;
function rail(){const d=BY[S.id],x=set(S.id),pose=DATA.poses.find(p=>p.id===x.pose),ex=DATA.exprs.find(p=>p.id===x.expr);
 return `<aside class="rail"><div class="head"><h3>設定</h3><button class="ico" data-act="undo" aria-label="復原" ${past.length?'':'disabled'}>${I.undo}</button><button class="ico" data-act="redo" aria-label="重做" ${next.length?'':'disabled'}>${I.redo}</button></div>
 <div class="block"><h4>角色</h4>${row('who',d.card.label,hairLine(d.card),IMG[S.id])}</div>
 <div class="block"><h4>外型</h4>${row('hair',d.hairs.find(h=>h.id===x.hair).zh,'髮型')}${row('eyewear',glassesZh(x.eyewear),'眼鏡')}</div>
 <div class="block"><h4>穿搭${NEW}<span class="gap"></span><button class="link" data-field="outfit">開衣櫃</button></h4>${row('outfit',lookName(S.id),x.looks.length?'衣櫃有 '+x.looks.length+' 套造型':'目前是原裝')}${pieces().map(wearRow).join('')}</div>
 <div class="block"><h4>場景建模用</h4>${row('pose',pose?.zh||'未指定','姿勢')}${row('expr',ex?.zh||'未指定','表情',ex&&IMG[ex.id])}</div>
 <div class="block"><h4>角色素材${NEW}</h4>${row('kit','生成套組',KIT.busy?`生成中 ${KIT.busy.done} / ${KIT.busy.total}`:'附參考圖，一次生一組')}${row('wall','素材牆',wall(S.id).length?wall(S.id).length+' 張'+(look(S.id)?'・已挑定裝照':''):'還沒有圖')}</div>
 <div class="block"><h4>只用在這位角色${NEW}</h4>${row('note',x.note.trim()||'沒有補充','補充描述')}</div>
 <div class="rnd"><button data-act="dice">${I.dice}抽一位${NEW}</button><button class="pri" data-act="ask">帶回工作台</button></div></aside>`}
const head=(title,sub)=>`<div class="head"><h3>${title}</h3><p class="muted">${sub||''}</p></div>`;
const chips=(name,list,value)=>list.map(([k,zh])=>`<button data-${name}="${k}" aria-pressed="${value===k}">${zh}</button>`).join('');
const tile=(attr,on,inner)=>`<button class="tile" ${attr} aria-pressed="${on}">${inner}</button>`;
function closet(){const x=set(S.id),lk=lookOf(S.id),n=id=>x.looks.length;
 let h=head('衣櫃'+NEW,esc(BY[S.id].card.label))+`<div class="looks"><button data-look="0" aria-pressed="${!x.look}">角色原裝</button>${x.looks.map(l=>`<button data-look="${l.n}" aria-pressed="${x.look===l.n}">${esc(l.name)}</button>`).join('')}<button class="add-look" data-act="newlook">＋ 新造型</button></div>`;
 if(!lk)return h+`<p class="muted">原裝不能改。按「新造型」後可以換任何一件，沒換的沿用原裝。</p><div class="pieces">${pieces().map(p=>`<div class="piece"><label><input type="checkbox" data-layer="${p.slot}" ${worn(p.slot)?'checked':''}><small>${slotZh(p.slot)}</small> ${esc(p.zh)}</label><p>${esc(p.en)}</p></div>`).join('')}</div>`;
 const slot=W.slot(ui.slot),mine=W.worn(lk.w,ui.slot),now=pieces().find(p=>p.slot===ui.slot),groups=[...new Set(slot.items.map(o=>o.group).filter(Boolean))],list=slot.items.filter(o=>!ui.group||o.group===ui.group);
 const slotBtn=s=>`<button data-slot="${s.id}" aria-pressed="${ui.slot===s.id}" class="${W.worn(lk.w,s.id)?'has':lk.gone.includes(s.id)?'has gone':''}">${s.zh}</button>`;
 const dets=mine?W.details(ui.slot,mine.id):[];
 return h+`<div class="lookbar"><input data-name value="${esc(lk.name)}" aria-label="造型名稱" maxlength="20"><button data-act="droplook">刪除造型</button></div>
 <div class="slots">${['衣服','配件'].map(g=>`<div><span>${g}</span>${W.SLOTS.filter(s=>s.group===g).map(slotBtn).join('')}</div>`).join('')}</div>
 <div class="nowbar"><b>${now?esc(now.zh):'沒有穿'}</b><small>${mine?'換上的':now?'原裝':''}</small><span class="gap"></span>${mine||lk.gone.includes(ui.slot)?'<button data-act="restore">用原裝</button>':''}${now?'<button data-act="takeoff">拿掉</button>':''}</div>
 <div class="dets">${dets.map(d=>`<label class="det">${d.zh}<select data-det="${d.key}"><option value="">不指定</option>${d.options.map(o=>`<option value="${o.id}" ${lk.w[d.key]===o.id?'selected':''}>${esc(o.zh)}</option>`).join('')}</select></label>`).join('')}</div>
 ${groups.length>1?`<div class="filters">${chips('group',[['','全部'],...groups.map(g=>[g,g])],ui.group)}</div>`:''}
 <div class="tiles clothes">${list.map(o=>tile(`data-item="${o.id}"`,mine?.id===o.id,`${IMG[o.id]?`<img src="${IMG[o.id]}" alt="" loading="lazy">`:''}<span><b>${esc(o.zh)}</b></span>`)).join('')}</div>`}
function gallery(){const d=BY[S.id],x=set(S.id);let h='';
 if(ui.field==='who'){let list=CARDS.filter(c=>{const t=tagsOf(c);return (!ui.length||t.has(ui.length))&&(!ui.color||t.has(ui.color))});
  if(ui.list==='fav')list=list.filter(c=>S.fav.includes(c.id));if(ui.list==='recent')list=S.recent.map(id=>BY[id].card).filter(c=>list.includes(c));
  h=head('角色'+NEW,list.length+' / '+CARDS.length+' 位')+`<div class="filters">${chips('list',[['','全部'],['fav','收藏'],['recent','最近用過']],ui.list)}<span style="width:8px"></span>${chips('length',LENGTH,ui.length)}<span style="width:8px"></span>${chips('color',COLOR,ui.color)}</div>
  <div class="tiles people">${list.map(c=>`<div class="who">${tile(`data-who="${c.id}"`,c.id===S.id,`<img src="${IMG[c.id]}" alt=""><span><b>${esc(c.label)}</b><small>${hairLine(c)}</small></span>`)}<button class="star" data-fav="${c.id}" aria-label="收藏 ${esc(c.label)}" aria-pressed="${S.fav.includes(c.id)}">${I.star}</button></div>`).join('')||'<p class="muted">沒有符合的角色。</p>'}</div>`}
 if(ui.field==='hair')h=head('髮型',d.card.label+' 可用 '+d.hairs.length+' 種')+`<div class="tiles text">${d.hairs.map(v=>tile(`data-hair="${v.id}"`,x.hair===v.id,`<span><b>${v.zh}</b><small>${v.note}</small></span>`)).join('')}</div>`;
 if(ui.field==='eyewear')h=head('眼鏡')+`<div class="tiles text">${DATA.eyewear.map(e=>tile(`data-eyewear="${e.id}"`,x.eyewear===e.id,`<span><b>${e.label}</b><small>${{default:d.card.defaultWardrobeLayers.eyewear?'角色本來就戴':'角色本來不戴','glasses-on':'一定帶入眼鏡','glasses-off':'拿掉眼鏡'}[e.id]}</small></span>`)).join('')}</div>`;
 if(ui.field==='outfit')h=closet();
 if(ui.field==='pose'){const fams=[...new Set(DATA.poses.map(p=>p.family))];h=head('場景用姿勢',DATA.poses.length+' 款，只給場景建模匯入')+`<div class="filters">${chips('family',[['','全部'],...fams.map(f=>[f,FAMILY[f]||f])],ui.family)}</div><div class="tiles text">${tile('data-pose=""',!x.pose,'<span><b>未指定</b></span>')}${DATA.poses.filter(p=>!ui.family||p.family===ui.family).map(p=>tile(`data-pose="${p.id}"`,x.pose===p.id,`<span><b>${esc(p.zh)}</b><small>${esc(p.desc)}</small></span>`)).join('')}</div>`}
 if(ui.field==='expr')h=head('場景用表情'+NEW,DATA.exprs.length+' 款，只給場景建模匯入')+`<div class="filters"><button data-expr="" aria-pressed="${!x.expr}">未指定</button></div><div class="tiles face">${DATA.exprs.map(e=>tile(`data-expr="${e.id}"`,x.expr===e.id,`${IMG[e.id]?`<img src="${IMG[e.id]}" alt="">`:''}<span><b>${esc(e.zh)}</b></span>`)).join('')}</div>`;
 if(ui.field==='kit'){const lk=look(S.id);h=head('生成套組'+NEW,esc(d.card.label))+`<div class="pieces kit"><div class="piece"><h4>穿哪一套</h4><div class="looks"><button data-look="0" aria-pressed="${!x.look}">角色原裝</button>${x.looks.map(l=>`<button data-look="${l.n}" aria-pressed="${x.look===l.n}">${esc(l.name)}</button>`).join('')}</div></div>
  <div class="piece"><h4>參考圖</h4><div class="refs"><button data-ref="card" aria-pressed="${KIT.ref==='card'||!lk}"><img src="${IMG[S.id]}" alt=""><span>角色卡原圖</span></button><button data-ref="look" aria-pressed="${KIT.ref==='look'&&!!lk}" ${lk?'':'disabled'}>${lk?shotBox(S.id,lk.kind,1):'<i class="empty">還沒挑</i>'}<span>定裝照</span></button></div>${x.look&&!(KIT.ref==='look'&&lk)?'<p class="warn">原圖穿的是原裝，換裝後建議先生一張大頭照當定裝照。</p>':''}</div>
  <div class="piece"><h4>要生哪幾張</h4>${KINDS.map(([k,zh,ratio])=>`<label><input type="checkbox" data-kind="${k}" ${KIT.kinds.includes(k)?'checked':''}> ${zh} <small>${ratio}（暫定）</small></label>`).join('')}</div>
  <div class="piece"><h4>模型</h4><div class="filters">${MODELS.map((m,i)=>`<button data-model="${i}" aria-pressed="${KIT.model===i}">${m}</button>`).join('')}</div><p>只列可以附參考圖的模型。價格尚未查到，一張算一次付費。</p></div>
  <button class="pri" data-act="kit" ${KIT.kinds.length&&!KIT.busy?'':'disabled'}>${KIT.busy?`生成中 ${KIT.busy.done} / ${KIT.busy.total}`:`依序生成 ${KIT.kinds.length} 張`}</button><p class="muted">任一張沒完成就停止，不送出後面的。</p></div>`}
 if(ui.field==='wall'){const all=wall(S.id),names=[...new Map(all.map(a=>[a.look,x.looks.find(l=>l.n===a.look)?.name||a.name])).entries()];
  const shown=ui.wallLook==='all'?names:names.filter(([n])=>String(n)===ui.wallLook);
  h=head('素材牆'+NEW,esc(d.card.label)+'・'+all.length+' 張')+(all.length?`<div class="filters">${chips('wall',[['all','全部'],...names.map(([n,z])=>[String(n),esc(z)])],ui.wallLook)}</div><div class="tiles wall">${(shown.length?shown:names).map(([n,z])=>`<h4 class="group">${esc(z)}</h4>`+all.filter(a=>a.look===n).map(a=>`<div class="tile ${LOOK[S.id]===a.n?'look':''}">${shotBox(S.id,a.kind)}<span><b>${kindOf(a.kind)[1]}</b><small>${a.model}・參考${a.ref}</small></span><div class="acts2"><button data-pick="${a.n}" aria-pressed="${LOOK[S.id]===a.n}">${LOOK[S.id]===a.n?'定裝照':'設為定裝照'}</button><button data-send="DLL_PIC Pro">改圖</button><button data-send="DLL_VIDEO Pro">做影片</button><button data-drop="${a.n}">刪除</button></div></div>`).join('')).join('')}</div>`:'<p class="muted" style="margin-top:12px">這位角色還沒有圖。</p><button data-field="kit" style="align-self:start;margin-top:8px">去生成套組</button>')}
 if(ui.field==='note')h=head('補充描述',`只記在 ${esc(d.card.label)}，換角色不會跟著走`)+`<textarea data-note placeholder="例如：雨夜、頭髮微濕（會原樣寫進 Prompt，請用英文）" style="margin-top:8px">${esc(x.note)}</textarea>`;
 return `<section class="gal ${ui.field}">${h}</section>`}
function side(){const d=BY[S.id],x=set(S.id),b=bundle(),o=b.outputs.find(o=>o.id===ui.out),keys=wearNames();
 return `<div class="side"><div class="card ref"><button class="big" data-act="zoom" aria-label="放大參考圖"><img src="${IMG[S.id]}" alt="${esc(d.card.label)}"></button><div><h2>${esc(d.card.label)}</h2><dl><dt>髮型</dt><dd>${d.hairs.find(h=>h.id===x.hair).zh}</dd><dt>眼鏡</dt><dd>${glassesZh(x.eyewear)}</dd><dt>造型</dt><dd>${esc(lookName(S.id))}</dd><dt>穿搭</dt><dd>${keys.length?keys.join('、'):'只要人物'}</dd><dt>素材</dt><dd>${wall(S.id).length?wall(S.id).length+' 張'+(look(S.id)?'・定裝照：'+kindOf(look(S.id).kind)[1]:''):'還沒有'}</dd></dl></div></div>
 <div class="card output"><div class="tabs" role="tablist">${TABS.map(([id,zh])=>`<button data-out="${id}" aria-pressed="${ui.out===id}">${zh}</button>`).join('')}</div><pre class="box">${esc(o.value)}</pre><div class="row"><button class="pri" data-act="copy">複製</button><button data-act="save">加入收藏卡</button></div>
 <div class="gen"><select aria-label="模型"><option>Google Gemini Nano Banana 2 Lite</option></select><select aria-label="比例"><option>9:16</option></select><select aria-label="張數"><option>1 張</option></select><button class="pri" data-act="make">生成圖像</button></div></div></div>`}
function dialog(){const d=BY[S.id],keys=wearNames(),x=set(S.id);
 if(ui.zoom)return `<div class="veil zoom" data-act="close"><img src="${IMG[S.id]}" alt=""></div>`;
 if(!ui.ask)return '';return `<div class="veil"><div class="dlg" role="dialog" aria-modal="true" aria-label="帶回工作台"><h2>帶回 Prompt 工作台</h2><dl><dt>人物</dt><dd>單人・${esc(d.card.label)}</dd><dt>髮型</dt><dd>${d.hairs.find(h=>h.id===x.hair).zh}</dd><dt>造型</dt><dd>${esc(lookName(S.id))}</dd><dt>帶入穿搭</dt><dd>${keys.length?keys.join('、'):'不帶入角色穿搭'}</dd><dt>保留</dt><dd>工作台原本的場景與燈光</dd></dl><div class="row"><button data-act="close">取消</button><button class="pri" data-act="go">帶回</button></div></div></div>`}
function draw(){const st=$('#stage'),keep=[...st.querySelectorAll('.tiles,.rail,.work')].map(e=>[e.className,e.scrollTop]);
 st.innerHTML=`<div class="nav"><button>Prompt 工作台</button><button class="on">角色建模</button><button>場景建模</button><button>DLL_PIC Pro</button><button>DLL_VIDEO Pro</button><button>Saved Cards</button></div>
 <div class="work" data-view="${ui.view}"><div class="sub"><button data-view="set" aria-pressed="${ui.view==='set'}">設定</button><button data-view="out" aria-pressed="${ui.view==='out'}">Prompt 與生成</button></div>${rail()}${gallery()}${side()}</div>${dialog()}`;
 for(const [c,t] of keep){const e=st.querySelector('.'+c.split(' ').join('.'));if(e)e.scrollTop=t}}
addEventListener('click',e=>{const t=e.target.closest('button,.veil');if(!t)return;const D=t.dataset;
 if(t.id==='theme'){const d=document.documentElement;d.dataset.theme=d.dataset.theme==='dark'?'':'dark';t.setAttribute('aria-pressed',d.dataset.theme==='dark');return}
 if(D.size){$('#stage').classList.toggle('phone',D.size==='phone');return}
 if(D.field!==undefined){ui.field=D.field;draw();if($('#stage').offsetWidth<960)$('.gal').scrollIntoView();return}
 if(D.view){ui.view=D.view;return draw()}
 if(D.out){ui.out=D.out;return draw()}
 for(const k of ['list','length','color','family'])if(D[k]!==undefined){ui[k]=k!=='list'&&k!=='family'&&ui[k]===D[k]?'':D[k];return draw()}
 if(D.look!==undefined){ui.group='';return edit({look:+D.look,off:[]})}
 if(D.slot){ui.slot=D.slot;ui.group='';return draw()}
 if(D.group!==undefined){ui.group=D.group;return draw()}
 if(D.wall!==undefined){ui.wallLook=D.wall;return draw()}
 if(D.item){const l=lookOf(S.id);return editLook({w:W.put(l.w,ui.slot,D.item),gone:l.gone.filter(s=>s!==ui.slot)})}
 if(D.who)return choose(D.who);
 if(D.ref){KIT.ref=D.ref;return draw()}
 if(D.model){KIT.model=+D.model;return draw()}
 if(D.pick){LOOK[S.id]=LOOK[S.id]===+D.pick?undefined:+D.pick;return draw()}
 if(D.drop){if(t.textContent==='刪除'){t.textContent='確定刪除';return}WALL[S.id]=wall(S.id).filter(a=>a.n!==+D.drop);return draw()}
 if(D.send)return toast('草圖只示意：正式版會帶著這張圖到 '+D.send);
 if(D.fav)return commit({...S,fav:S.fav.includes(D.fav)?S.fav.filter(x=>x!==D.fav):[...S.fav,D.fav]});
 if(D.hair)return edit({hair:D.hair});
 if(D.eyewear)return edit({eyewear:D.eyewear,off:set(S.id).off.filter(s=>s!=='eyewear')});
 if(D.pose!==undefined)return edit({pose:D.pose});
 if(D.expr!==undefined)return edit({expr:D.expr});
 const act=D.act;if(!act)return;
 if(act==='close'){if(t.classList.contains('veil')&&e.target!==t&&!ui.zoom)return;ui.zoom=ui.ask=false;return draw()}
 if(act==='undo'&&past.length){next.push(S);S=past.pop();return draw()}
 if(act==='redo'&&next.length){past.push(S);S=next.pop();return draw()}
 if(act==='all')return edit({off:[]});
 if(act==='none')return edit({off:pieces().map(p=>p.slot)});
 if(act==='newlook')return newLook();
 if(act==='droplook'){if(t.textContent==='刪除造型'){t.textContent='確定刪除';return}const x=set(S.id);return edit({looks:x.looks.filter(l=>l.n!==x.look),look:0})}
 if(act==='takeoff'){const l=lookOf(S.id);return editLook({w:W.take(l.w,ui.slot),gone:[...new Set([...l.gone,ui.slot])]})}
 if(act==='restore'){const l=lookOf(S.id);return editLook({w:W.take(l.w,ui.slot),gone:l.gone.filter(s=>s!==ui.slot)})}
 if(act==='dice'){const pool=CARDS.filter(c=>{const g=tagsOf(c);return c.id!==S.id&&(!ui.length||g.has(ui.length))&&(!ui.color||g.has(ui.color))});if(!pool.length)return toast('沒有其他符合篩選的角色');const c=pool[Math.random()*pool.length|0];ui.field='who';choose(c.id);return toast('抽到 '+c.label)}
 if(act==='kit')return make();
 if(act==='zoom'){ui.zoom=true;return draw()}
 if(act==='ask'){ui.ask=true;return draw()}
 if(act==='go'){ui.ask=false;draw();return toast('草圖只示意：正式版會切到 Prompt 工作台')}
 if(act==='copy'){navigator.clipboard?.writeText(bundle().outputs.find(o=>o.id===ui.out).value).catch(()=>{});return toast('已複製')}
 toast(act==='save'?'草圖只示意：正式版會加入 Saved Cards':'草圖不會生成')});
addEventListener('change',e=>{const t=e.target;if(t.dataset.kind){KIT.kinds=t.checked?[...KIT.kinds,t.dataset.kind]:KIT.kinds.filter(k=>k!==t.dataset.kind);return draw()}
 if(t.dataset.layer){const k=t.dataset.layer,l=set(S.id).off;edit({off:t.checked?l.filter(y=>y!==k):[...l,k]})}
 if(t.dataset.det)editLook({w:W.detail(lookOf(S.id).w,t.dataset.det,t.value)});
 if(t.hasAttribute('data-name')&&t.value.trim())editLook({name:t.value.trim()});
 if(t.hasAttribute('data-note'))edit({note:t.value})});
addEventListener('keydown',e=>{if(e.key==='Escape'&&(ui.zoom||ui.ask)){ui.zoom=ui.ask=false;draw()}});
draw();
