const I = { zoom: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.300-4.300M11 8v6M8 11h6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', star: '<path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.500 9.400l6.600-.9z"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', down: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>', redo: '<path d="M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5"/>', up: '<path d="M7 17 17 7M7 7h10v10"/>', film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16M3 12h18"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', two: '<rect x="3" y="4" width="8" height="16"/><rect x="13" y="4" width="8" height="16"/>' };
const ico = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[name]}</svg>`;
const stage = document.getElementById('stage'), $ = (q, root = stage) => root.querySelector(q);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WEEK = '日一二三四五六', NOW = new Date('2026-12-24T21:30');
const dayName = image => { const d = new Date(image.at); return image.day === 0 ? '今天' : image.day === 1 ? '昨天' : `${d.getMonth() + 1}/${d.getDate()}（${WEEK[d.getDay()]}）`; };
const time = image => { const d = new Date(image.at); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, 0)}:${String(d.getMinutes()).padStart(2, 0)}`; };
const FAILS = [['A realistic photograph of woman in a silver coat on a rooftop at dusk', '今天 18:02', '服務回報忙線'], ['A realistic street photograph of kyoto gion alley in the rain', '12/22 23:14', '內容未通過服務檢查'], ['A realistic photograph of woman beside a piano, window light', '12/17 20:41', '連線中斷'], ['A realistic photograph of two dancers under blue light', '12/9 21:05', '服務回報忙線']];
let S, back;
const fresh = () => ({ images: IMAGES.map(i => ({ ...i })), current: 0, tab: 'results', gallery: false, star: false, size: 'm', fails: false, pick: null, view: null, scope: null, last: null, compare: null, jobs: true, paused: false, openJobs: false, jobList: ['Prompt 工作台 · 生成中', '自訂 · 待執行', '自訂 · 待執行'], ask: null });
const pic = id => S.images.find(i => i.id === id);
const found = () => S.images.filter(i => !S.star || i.star);
const runOf = image => S.images.filter(i => i.run === image.run);
const starBtn = i => `<button class="star" data-star="${i.id}" aria-pressed="${i.star}" aria-label="${i.star ? '取消星號' : '加星號'}">${ico('star')}</button>`;
const acts = i => `<div class="acts"><button class="pri" data-do="reuse" data-id="${i.id}">${ico('redo')}沿用設定</button><button data-do="save" data-id="${i.id}">${ico('down')}下載</button><button data-do="up" data-id="${i.id}">${ico('up')}提升解析度</button><button data-do="film" data-id="${i.id}">${ico('film')}帶入影片</button><button data-do="face" data-id="${i.id}">${ico('user')}臉部參考</button></div>`;

function jobs() {
  if (!S.jobs || !S.jobList.length) return '';
  const wait = S.jobList.filter(j => j.includes('待執行')).length, run = S.jobList.length - wait;
  return `<details class="jobs" ${S.openJobs ? 'open' : ''}><summary><b><i class="dot"></i>${[run && `生成中 ${run}`, wait && `待執行 ${wait}`].filter(Boolean).join(' · ')}</b><span class="link">查看</span></summary>
  ${S.jobList.map((j, n) => `<div class="job"><span>${j}</span>${j.includes('待執行') ? `<button class="link" data-do="unjob" data-n="${n}">移除</button>` : '<span class="muted">第 1 張</span>'}</div>`).join('')}
  <div class="job"><span class="muted">${S.paused ? '這筆完成後停止' : '依序執行'}</span><button data-do="pause">${S.paused ? '開始清單' : '暫停清單'}</button></div></details>`;
}
// 主畫面：左欄與生成區是產品原樣（capture.mjs 擷取），放在獨立區域避免樣式互相影響
const LUCIDE = ico;
function results() {
  const i = pic(S.current) || S.images[0], group = runOf(i), narrow = stage.clientWidth <= 820;
  return `<div class="dll-results-toolbar"><strong>成果</strong><div class="dll-row"><button type="button" class="secondary" data-do="upload">${LUCIDE('up')}上傳圖片放大</button><button type="button" class="secondary toGallery" data-do="gallery">${LUCIDE('grid')}圖庫 ${S.images.length}</button></div></div>
  <div class="strip" aria-label="最近成果">${S.images.slice(0, 12).map(x => `<button data-cur="${x.id}" aria-pressed="${x.id === i.id}" aria-label="${time(x)}"><img src="${x.src}" alt=""></button>`).join('')}</div>
  <section class="dll-result-group"><div class="dll-result-heading"><div><strong>Gpt</strong><small>${time(i)} · 已完成${group.length > 1 ? ` · 第 ${group.indexOf(i) + 1} 張，共 ${group.length} 張` : ''}</small></div><div class="dll-row">${starBtn(i)}<button class="dll-text-button" data-do="reuse" data-id="${i.id}">${LUCIDE('redo')}沿用設定</button><button class="dll-text-button" data-do="delCurrent">${LUCIDE('trash')}刪除</button></div></div>
  <div class="dll-image-grid"><article class="dll-result-card"><button class="dll-image-open" data-view="${i.id}" aria-label="放大檢視"><img src="${i.src}" alt=""></button><p class="dll-image-meta">${i.model} · Seed ${i.seed}</p>
  <div class="dll-card-actions"><button class="secondary" data-do="save">${LUCIDE('down')}下載</button><button class="secondary" data-do="face">${LUCIDE('user')}用作臉部參考</button><button class="secondary" data-do="up">${LUCIDE('up')}提升解析度</button><button class="secondary" data-do="film">${LUCIDE('film')}帶入影片</button></div>
  <button class="dll-text-button" data-do="seed" data-id="${i.id}">沿用此張 Seed</button></article></div>
  <details class="dll-task-details"><summary>查看實際生成設定</summary><pre>${esc(i.prompt)}</pre></details></section>`;
}
const H = q => $('#host')?.shadowRoot.querySelector(q);
const text = value => { const el = H('.dll-prompt-editor textarea'); if (value !== undefined && el) el.value = value; return el?.value ?? ''; };
function panel(key) {
  const keep = text(), m = PRODUCT.models[key]; S.useModel = key;
  H('.dll-workspace-form').outerHTML = m.form; H('.dll-generation-bar').outerHTML = m.bar;
  text(keep || PRODUCT.prompt); H('.dll-generation-buttons').insertAdjacentHTML('afterend', '<div class="jobsSlot"></div>'); summary(); H('.jobsSlot').innerHTML = jobs();
}
function summary() {
  const value = n => H(`.dll-full-settings select[aria-label="${n}"]`)?.selectedOptions[0]?.text, size = [...H('.dll-full-settings').querySelectorAll('.field')].find(f => f.querySelector('span')?.textContent === '解析度')?.querySelector('select')?.selectedOptions[0]?.text;
  const line = H('.dll-generation-summary'); if (line) line.innerHTML = `<strong>所選資訊</strong> ${[PRODUCT.models[S.useModel].label, value('比例'), size, value('張數')].filter(Boolean).join(' · ')}`;
  const count = text().trim().length, head = H('.dll-request-review summary'), pre = H('.dll-request-review pre'); if (head) head.textContent = `送出前核對 · 純文字 · ${count} 字元`; if (pre) pre.textContent = text();
  H('.dll-generation-bar').querySelectorAll('.dll-generation-buttons button').forEach(b => { b.disabled = !count; });
}
function build() {
  stage.insertAdjacentHTML('afterbegin', '<div class="page"><div id="host"></div></div>');
  const root = $('#host').attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${PRODUCT.css}\n${document.getElementById('inside').textContent}</style><div id="root">${PRODUCT.shell}</div>`;
  H('.dll-workspace').innerHTML = `<div class="dll-mobile-tabs"><button data-tab="settings">設定</button><button data-tab="results">成果</button><button class="secondary" data-do="gallery">${ico('grid')}圖庫 <span id="total"></span></button></div><div class="dll-workspace-grid mobile-results"><aside class="dll-workspace-form"></aside><div class="dll-workspace-main"><section class="dll-generation-bar"></section><section class="dll-results" aria-label="圖片成果"></section></div></div>`;
  root.addEventListener('change', e => { if (e.target.type === 'file') return; if (e.target.matches('select[aria-label="模型"]')) panel(e.target.value); else summary(); });
  root.addEventListener('input', e => { if (e.target.matches('.dll-prompt-editor textarea')) summary(); });
  root.addEventListener('toggle', e => { if (e.target.matches('.jobs')) S.openJobs = e.target.open; }, true);
  panel('comfySeedream5Pro');
}
function wall() {
  const list = found(), flat = S.star, days = flat ? ['all'] : [...new Set(list.map(i => i.day))], of = d => flat ? list : list.filter(i => i.day === d);
  const fails = S.fails ? `<div class="fails">${FAILS.map(f => `<div class="job"><span>${f[0]}<br><small class="muted">${f[1]} · ${f[2]}</small></span><button class="link" data-do="refail" data-p="${f[0]}">沿用設定</button></div>`).join('')}</div>` : '';
  if (!list.length) return { rail: '', html: fails + `<div class="empty"><b>還沒有加星號的圖片</b><span>在圖片右上角點星號，就會收在這裡。</span><button data-do="clear">看全部</button></div>`, list, days };
  return { list, days, rail: flat ? '' : days.map((d, n) => { const g = of(d); return `<button data-day="${d}" aria-current="${!n}">${dayName(g[0])}<small>${g.length}</small></button>`; }).join(''),
    html: fails + days.map(d => { const g = of(d); return `<section data-sec="${d}"><h3>${flat ? '已加星號' : dayName(g[0])}<small>${g.length} 張</small></h3><div class="tiles ${S.size}">${g.map(i => { const r = runOf(i); return `<div class="tile ${S.pick?.includes(i.id) ? 'on' : ''} ${S.last === i.id ? 'last' : ''}" style="--r:${i.r}" data-tile="${i.id}"><button class="open" data-view="${i.id}" aria-label="${esc(i.prompt)}"><img src="${i.src}" alt="" loading="lazy"></button>${r.length > 1 ? `<span class="tag">${r.indexOf(i) + 1}/${r.length}</span>` : ''}${starBtn(i)}</div>`; }).join('')}</div></section>`; }).join('') + `<button class="link ph" data-do="fails">${S.fails ? '收起' : '查看'}未完成 ${FAILS.length} 筆</button>` };
}
function gallery() {
  return `<section class="layer" id="gallery" role="dialog" aria-label="圖庫"><div class="bar"><div class="row"><button data-do="close" aria-label="返回">${ico('left')}<span class="dt">返回</span></button><h2 class="dt">圖庫</h2><span class="muted" id="count" role="status"></span><span class="gap"></span>
  <button data-do="onlyStar" aria-pressed="${S.star}" aria-label="只看星號">${ico('star')}<span class="dt">星號</span></button>
  <select id="jump" class="ph" aria-label="跳到日期"></select>
  <div class="seg" role="group" aria-label="縮圖大小">${[['s', '小'], ['m', '中'], ['l', '大']].map(([k, n]) => `<button data-sz="${k}" aria-pressed="${S.size === k}">${n}</button>`).join('')}</div>
  <button data-do="fails" class="dt" aria-pressed="${S.fails}">未完成 ${FAILS.length}</button><button data-do="pick" aria-pressed="${!!S.pick}">選取</button></div></div>
  <div class="body"><nav class="rail" aria-label="日期"></nav><div class="wall ${S.pick ? 'picking' : ''}" tabindex="-1"></div></div><div id="pickbar"></div></section>`;
}
// 只換圖牆，搜尋框保留游標，捲動位置不變
function fill(keep = true) {
  const w = wall(), el = $('.wall'), top = el.scrollTop;
  el.innerHTML = w.html; el.className = 'wall' + (S.pick ? ' picking' : ''); $('.rail').innerHTML = w.rail; $('.body').classList.toggle('flat', !w.rail); el.scrollTop = keep ? top : 0;
  $('#jump').innerHTML = `<option value="">日期</option>` + (w.rail ? w.days : []).map(d => `<option value="${d}">${dayName(w.list.find(i => i.day === d))}</option>`).join('');
  $('#count').textContent = `${w.list.length} 張`;
  const n = S.pick?.length || 0;
  $('#pickbar').innerHTML = S.pick ? `<div class="pickbar"><b>已選 ${n}</b><button data-do="compare" ${n === 2 ? '' : 'disabled'}>${ico('two')}比較${n === 2 ? '' : '<i>（選 2 張）</i>'}</button><button data-do="saveAll" ${n ? '' : 'disabled'}>${ico('down')}下載</button><button data-do="del" class="danger" ${n ? '' : 'disabled'}>${ico('trash')}刪除</button><button data-do="pick">完成</button></div>` : '';
  spy();
}
function spy() { const el = $('.wall'); if (!el) return; let cur; el.querySelectorAll('[data-sec]').forEach(s => { if (cur === undefined || s.offsetTop - el.offsetTop <= el.scrollTop + 60) cur = s.dataset.sec; }); stage.querySelectorAll('.rail button').forEach(b => b.setAttribute('aria-current', b.dataset.day === cur)); }
function viewer() {
  const i = pic(S.view), list = S.scope, n = list.indexOf(i.id), group = runOf(i);
  return `<section class="layer view" id="view" role="dialog" aria-label="檢視大圖"><div class="vh"><b>${n + 1} / ${list.length}</b><div class="row">${starBtn(i)}<button data-do="delOne" aria-label="刪除">${ico('trash')}</button><button data-do="unview">${ico('x')}關閉</button></div></div>
  <div class="vb"><div class="pic"><button class="pv" data-step="-1" aria-label="上一張" ${n ? '' : 'disabled'}>${ico('left')}</button><div class="pan"><img src="${i.src}" alt=""></div><button class="zoom" data-do="zoom">${ico('zoom')}放大</button><button class="nx" data-step="1" aria-label="下一張" ${n < list.length - 1 ? '' : 'disabled'}>${ico('right')}</button></div>
  <aside class="info">${acts(i)}<details class="more" ${stage.clientWidth > 820 ? 'open' : ''}><summary>圖片資訊</summary><p class="p">${esc(i.prompt)}</p><dl><dt>時間</dt><dd>${time(i)}</dd><dt>模型</dt><dd>${i.model}</dd><dt>Seed</dt><dd>${i.seed}</dd></dl>${group.length > 1 ? `<div><p class="muted">同一次生成</p><div class="strip" style="margin:4px 0 0">${group.map(g => `<button data-view="${g.id}" aria-pressed="${g.id === i.id}" aria-label="同組圖片"><img src="${g.src}" alt=""></button>`).join('')}</div></div>` : ''}</details></aside></div></section>`;
}
const pair = () => `<section class="layer view" id="view" role="dialog" aria-label="比較"><div class="vh"><b>比較 2 張</b><button data-do="unview">${ico('x')}關閉</button></div><div class="pair">${S.compare.map(id => `<figure><img src="${pic(id).src}" alt=""><figcaption class="muted">${time(pic(id))} · ${pic(id).model}</figcaption></figure>`).join('')}</div></section>`;
function drawView() { $('#view')?.remove(); if (S.view !== null) stage.insertAdjacentHTML('beforeend', viewer()); else if (S.compare) stage.insertAdjacentHTML('beforeend', pair()); $('#view [data-do=unview]')?.focus({ preventScroll: true }); }
function home() {
  if (!$('#host')) build();
  H('#root').dataset.theme = document.documentElement.dataset.theme || 'light'; H('#total').textContent = S.images.length;
  H('.dll-workspace-grid').className = `dll-workspace-grid mobile-${S.tab}`; H('.dll-mobile-tabs').querySelectorAll('[data-tab]').forEach(b => { const on = b.dataset.tab === S.tab; b.className = on ? 'tab-primary-active' : 'secondary'; b.setAttribute('aria-pressed', on); });
  const x = H('.strip')?.scrollLeft || 0; H('.dll-results').innerHTML = results(); H('.strip').scrollLeft = x; H('.jobsSlot').innerHTML = jobs();
}
function openGallery() { back = null; S.gallery = true; stage.insertAdjacentHTML('beforeend', gallery()); fill(false); $('.wall').addEventListener('scroll', spy, { passive: true }); $('.wall').focus({ preventScroll: true }); }
function closeGallery() { S.gallery = false; S.pick = null; S.keep = $('.wall').scrollTop; $('#gallery').remove(); home(); }
function closeView() {
  const id = S.view; S.view = null; S.compare = null; drawView();
  if (S.gallery) { if (id !== null) S.last = id; fill(); const tile = $(`[data-tile="${id}"]`); if (tile) { const w = $('.wall').getBoundingClientRect(), t = tile.getBoundingClientRect(); if (t.top < w.top + 40 || t.bottom > w.bottom) tile.scrollIntoView({ block: 'center' }); tile.querySelector('.open').focus({ preventScroll: true }); } }
  else { if (id !== null) S.current = id; home(); }
}
let timer;
function toast(text, undo) { $('.toast')?.remove(); clearTimeout(timer); stage.insertAdjacentHTML('beforeend', `<div class="toast" role="status">${text}${undo ? '<button data-do="undo">復原</button>' : ''}</div>`); back = undo || null; timer = setTimeout(() => { $('.toast')?.remove(); back = null; }, undo ? 7000 : 2600); }
function reuse(prompt) { $('#view')?.remove(); S.view = null; S.compare = null; if (S.gallery) { S.gallery = false; S.pick = null; $('#gallery').remove(); } text(prompt); summary(); S.tab = 'settings'; home(); $('.page').scrollTop = 0; toast('已帶回設定，可以直接修改'); }
function remove(ids) { const before = S.images, next = ids.length === 1 && S.scope ? S.scope[S.scope.indexOf(ids[0]) + 1] ?? S.scope[S.scope.indexOf(ids[0]) - 1] : null; S.images = before.filter(i => !ids.includes(i.id)); if (S.pick) S.pick = []; if (S.view !== null) { S.scope = S.scope.filter(i => !ids.includes(i)); S.view = next ?? null; drawView(); } if (!pic(S.current)) S.current = S.images[0].id; if (S.gallery) fill(); home(); toast(`已刪除 ${ids.length} 張`, () => { S.images = before; if (S.gallery) fill(); home(); }); }
const step = d => { const id = S.scope[S.scope.indexOf(S.view) + d]; if (id !== undefined) { S.view = id; drawView(); } };
const DO = {
  zoom(b) { const on = $('.pic').classList.toggle('big'); b.innerHTML = ico('zoom') + (on ? '符合畫面' : '放大'); if (on) { const box = $('.pan'); box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; box.scrollTop = (box.scrollHeight - box.clientHeight) / 3; } },
  off: () => toast('草圖只做 DLL_PIC Pro'), gallery: openGallery, close: closeGallery, unview: closeView, clear() { S.star = false; $('[data-do=onlyStar]').setAttribute('aria-pressed', false); fill(false); },
  onlyStar(b) { S.star = !S.star; b.setAttribute('aria-pressed', S.star); fill(false); }, fails() { S.fails = !S.fails; $('.bar [data-do=fails]').setAttribute('aria-pressed', S.fails); fill(false); },
  pick() { S.pick = S.pick ? null : []; $('.bar [data-do=pick]').setAttribute('aria-pressed', !!S.pick); fill(); }, compare() { S.compare = [...S.pick]; drawView(); }, saveAll() { toast(`會下載 ${S.pick.length} 張（草圖不下載）`); }, del() { remove(S.pick); }, delOne() { remove([S.view]); }, undo() { const f = back; $('.toast')?.remove(); back = null; f?.(); },
  reuse: b => reuse(pic(+b.dataset.id).prompt), refail: b => reuse(b.dataset.p), seed(b) { const el = H('input[aria-label="Seed"]'); if (!el) return toast('目前模型不支援 Seed'); el.value = pic(+b.dataset.id).seed; S.tab = 'settings'; home(); toast('已填入 Seed'); }, delCurrent() { remove([S.current]); }, save: () => toast('會下載這張原圖（草圖不下載）'), up: () => toast('會開啟提升解析度'), film: () => toast('會帶到 DLL_VIDEO Pro'), face: () => toast('會設為臉部參考'), upload: () => toast('會開啟上傳圖片放大'), gen: () => toast('草圖不會生成'),
  queue() { S.jobs = true; S.jobList.push('自訂 · 待執行'); document.getElementById('jobsOn').setAttribute('aria-pressed', true); home(); }, unjob(b) { S.jobList.splice(+b.dataset.n, 1); S.openJobs = true; home(); }, pause() { S.paused = !S.paused; S.openJobs = true; home(); },
};
stage.addEventListener('click', e => {
  const hit = e.composedPath()[0]; if (hit.closest?.('input[type=file]')) { e.preventDefault(); return toast('草圖不開啟檔案'); } const b = hit.closest?.('button'); if (!b) return; const d = b.dataset; if (b.closest('.dll-workspace-form,.dll-generation-bar,.page-header') && !d.do) return product(b);
  if (d.star !== undefined) { const i = pic(+d.star); i.star = !i.star; [...stage.querySelectorAll(`[data-star="${i.id}"]`), H(`[data-star="${i.id}"]`)].filter(Boolean).forEach(x => { x.setAttribute('aria-pressed', i.star); x.setAttribute('aria-label', i.star ? '取消星號' : '加星號'); }); return; }
  if (d.view !== undefined) { const id = +d.view; if (S.pick && S.view === null) { S.pick = S.pick.includes(id) ? S.pick.filter(x => x !== id) : [...S.pick, id]; return fill(); } if (S.view === null) S.scope = (S.gallery ? found() : S.images).map(i => i.id); else if (!S.scope.includes(id)) S.scope = S.images.map(i => i.id); S.view = id; return drawView(); }
  if (d.cur) { S.current = +d.cur; return home(); }
  if (d.tab) { S.tab = d.tab; return home(); } if (d.step) return step(+d.step);
  if (d.sz) { S.size = d.sz; stage.querySelectorAll('[data-sz]').forEach(x => x.setAttribute('aria-pressed', x === b)); return fill(); }
  if (d.day) return jump(d.day); DO[d.do]?.(b);
});
// 產品原樣區域的按鈕：能在草圖示範的直接做，其餘說明會發生什麼
function product(b) {
  const label = (b.getAttribute('aria-label') || b.textContent).trim();
  if (label === '清除') { text(''); return summary(); }
  if (label === '展開全文' || label === '收合') { const open = H('.dll-prompt-editor').classList.toggle('expanded'); b.textContent = open ? '收合' : '展開全文'; return; }
  if (label === '生成圖像') return DO.gen(); if (label === '加入待生成') return DO.queue(); if (label === '從成果選取') return DO.gallery();
  toast(`「${label}」在草圖裡不會動作`);
}
function jump(day) { const w = $('.wall'), s = $(`[data-sec="${day}"]`); w.scrollTop = s.offsetTop - w.offsetTop; }
stage.addEventListener('change', e => { if (e.target.id === 'jump' && e.target.value) { jump(e.target.value); e.target.value = ''; } });
addEventListener('keydown', e => { if (e.isComposing) return; if (S.view !== null && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } if (e.key === 'Escape') { if (S.view !== null || S.compare) closeView(); else if (S.pick) DO.pick(); else if (S.gallery) closeGallery(); } });
let sx = null; stage.addEventListener('touchstart', e => { sx = e.target.closest('.pic:not(.big)') && e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true }); stage.addEventListener('touchend', e => { if (sx === null || S.view === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx > 0 ? -1 : 1); sx = null; });
let n = 0; const clicks = document.getElementById('clicks'); stage.addEventListener('click', e => { if (e.composedPath()[0].closest?.('button,summary')) clicks.value = ++n; }, true);
document.getElementById('zero').onclick = () => { clicks.value = n = 0; };
function start() { const jobsOn = document.getElementById('jobsOn'); S = fresh(); jobsOn.setAttribute('aria-pressed', true); stage.innerHTML = ''; clicks.value = n = 0; home(); }
document.getElementById('reset').onclick = start; document.getElementById('jobsOn').onclick = e => { S.jobs = !S.jobs; if (S.jobs && !S.jobList.length) S.jobList = fresh().jobList; e.target.setAttribute('aria-pressed', S.jobs); home(); };
document.getElementById('dark').onclick = e => { const on = document.documentElement.dataset.theme !== 'dark'; document.documentElement.dataset.theme = on ? 'dark' : ''; e.target.setAttribute('aria-pressed', on); home(); };
document.querySelectorAll('[data-size]').forEach(b => { b.onclick = () => { stage.classList.toggle('phone', b.dataset.size === 'phone'); document.querySelectorAll('[data-size]').forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
start(); if (innerWidth < 700) document.querySelector('[data-size=phone]').click();
