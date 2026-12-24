const C = window.WorkbenchCore, $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const LIMIT = 10;
let groups = [], at = 0, reading = 'gpt', moreOpen = false, serial = 0, undoTo = null, timer;
const now = () => groups[at];

function add(locks, why = '') {
  groups.push({ no: ++serial, locks, why, ...C.draw(locks, now()?.selection) });
  if (groups.length > LIMIT) groups.splice(at === 0 ? 1 : 0, 1);   // 正在看的那組不能被擠掉，否則不能復原
  at = groups.length - 1;
}
const go = index => { at = Math.max(0, Math.min(groups.length - 1, index)); };
const change = locks => { groups[at] = { ...now(), locks }; };   // 固定與放開不會重抽，目前這組不變
const random = () => add(now().locks);
function big(locks, why) {
  const from = now().no;
  add(locks, why);
  say(why, from);
}
function say(text, from = null) {
  undoTo = from; clearTimeout(timer);
  $('#toast').innerHTML = `<div class="toast"><span>${esc(text)}</span>${from ? '<button data-a="undo">復原</button>' : ''}</div>`;
  timer = setTimeout(() => { $('#toast').innerHTML = ''; }, from ? 8000 : 2600);
}
const pinAll = (rows, group = now()) => rows.reduce((locks, row) => group.found[row.id] ? C.pin(locks, row.id, group.found) : locks, group.locks);
function pinMany(rows, done) {
  const before = C.pinnedOf(now().locks);
  change(pinAll(rows));
  const after = C.pinnedOf(now().locks), lost = C.ROWS.filter(row => !after[row.id] && (before[row.id] || rows.some(item => item.id === row.id) && now().found[row.id]));
  if (lost.length) say(`「${lost.map(row => row.label).join('、')}」和這組的場景不合，沒有固定`); else if (done) say(done);
}
const freeAll = (rows, locks = now().locks) => rows.reduce((next, row) => C.pinnedOf(next)[row.id] ? C.unpin(next, row.id) : next, locks);

const src = item => PIC[item.id] ?? PIC[item.zh];
const image = item => { const pic = src(item); return pic && 'data:image/' + (pic.startsWith('UklG') ? 'webp' : 'avif') + ';base64,' + pic; };
const plain = zh => zh.replace(/^(套裝|連身)：/, '').replace(/ \([A-Z].*\)$/, '');

const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 3.5h7l-1 6.5 3.5 3.5H6L9.5 10z"/><path d="M12 13.5v7"/></svg>';
function tile(row, group, pinned) {
  const fixed = pinned[row.id], used = group.found[row.id];
  const swapped = fixed && used && used.id !== fixed ? used : null; // 例如臉部特寫拍不到背後，引擎會換一個角度
  const drawn = swapped ? null : used;
  const item = drawn || C.option(row.keys.find(key => C.option(key, group.locks[key])), fixed);
  const url = image(item), idle = !drawn;
  const parts = (drawn?.details || []).filter(detail => detail.item && !['正常', '正常穿著', '自然放出'].includes(detail.item.zh)).map(detail => (SW[detail.item.zh] ? `<i class="sw" style="background:${SW[detail.item.zh]}"></i>` : '') + esc(detail.item.zh));
  return `<div class="t${fixed ? ' on' : ''}${idle ? ' idle' : ''}${row.section === 'E' ? ' fit' : ''}"><button class="pic" data-a="open" data-id="${row.id}" aria-label="編輯${esc(row.label + ' ' + item.zh)}">${url ? `<img alt="" src="${url}">` : `<span class="tx">${esc(row.label)}</span>`}</button>
<button class="pin" data-a="pin" data-id="${row.id}" aria-pressed="${Boolean(fixed)}" aria-label="固定${esc(row.label)}" title="${fixed ? '已固定，按一下放開' : '固定這一項'}">${PIN}</button>
<small>${esc(row.label)}</small><b>${esc(plain(item.zh))}</b>${parts.length ? `<span class="d">${parts.map(part => `<span>${part}</span>`).join('・')}</span>` : ''}${idle ? `<span class="off">${swapped ? '這組改用「' + esc(plain(swapped.zh)) + '」' : '這組用不到'}</span>` : ''}</div>`;
}
function section(part, group) {
  const pinned = C.pinnedOf(group.locks), refused = C.refusedOf(group.locks).filter(row => part.rows.some(item => item.id === row.id));
  const rows = part.rows.map(row => ({ ...row, section: part.id })), shown = rows.filter(row => group.found[row.id] || pinned[row.id]);
  const fixed = shown.filter(row => pinned[row.id]).length, drawn = shown.length - fixed;
  const missing = rows.filter(row => (!row.manual || part.id === 'B' && group.locks[row.keys[0]] === 'random') && !row.quiet && !shown.includes(row) && !refused.some(item => item.id === row.id));
  const open = row => row.keys.some(key => group.locks[key] === 'random');
  const manual = part.id === 'B' ? rows.filter(row => row.manual && !shown.includes(row) && !open(row)) : [];
  const names = list => list.map(row => row.label).join('、');
  return `<section class="sec"><div class="row"><h2>${part.id} ${part.name}</h2><small>${[fixed && `<b>固定 ${fixed}</b>`, drawn && `抽到 ${drawn}`].filter(Boolean).join('・')}</small></div>
<div class="links"><button data-a="edit" data-id="${part.id}">編輯${part.name.slice(0, 2)} ↗</button>${drawn ? `<button data-a="pins" data-id="${part.id}">固定這一區</button>` : fixed ? `<button data-a="frees" data-id="${part.id}">放開這一區</button>` : ''}</div>
<div class="tiles">${shown.map(row => tile(row, group, pinned)).join('')}</div>
${missing.length ? `<p class="line">這次沒抽到：${names(missing)}</p>` : ''}${manual.length ? `<p class="line">沒有指定：${names(manual)}。這幾項不會自動抽。</p>` : ''}
${refused.length ? `<p class="line">已設為不要：${names(refused)}<button data-a="allow" data-id="${part.id}">改回隨機</button></p>` : ''}</section>`;
}
function left(group) {
  const count = Object.keys(C.pinnedOf(group.locks)).length;
  return `<div class="row"><h2>拍攝設定</h2><button class="pri" data-a="edit">編輯設定 ↗</button></div>
<details id="more"${moreOpen ? ' open' : ''}><summary>更多操作</summary><div class="ops">
<button data-a="keep"><b>固定整組</b><small>這組全部留下。原本叫「套用目前預覽」</small></button>
<button data-a="clear"${count || C.refusedOf(group.locks).length ? '' : ' disabled'}><b>全部放開</b><small>全部改回自動抽。原本叫「清除可選欄位」</small></button>
<button data-a="all"><b>整個工作台隨機</b><small>動作、手勢、頭部和眼神也一起抽</small></button>
<button data-a="none"><b>全部全無</b><small>一般選項都不使用</small></button>
<button disabled><b>回填 Prompt</b><small>不變，草圖沒有做</small></button></div></details>
${C.SECTIONS.map(part => section(part, group)).join('')}
<section class="sec"><div class="row"><h2>F MJ 參數</h2><small>不參與隨機</small></div><div class="links"><button data-a="edit" data-id="F">編輯 MJ ↗</button></div></section>`;
}
const face = group => { for (const id of ['special', 'preset', 'dress', 'top', 'outerwear', 'hairstyle', 'expression']) if (group.found[id] && image(group.found[id])) return image(group.found[id]); };
function strip() {
  return groups.map((group, index) => {
    const scene = group.found.scene && image(group.found.scene), look = face(group);
    const names = ['special', 'preset', 'dress', 'top', 'bottom', 'scene'].map(id => group.found[id]?.zh).filter(Boolean).join('／');
    return `<button data-a="go" data-id="${index}" aria-current="${index === at}" title="${esc(names)}" aria-label="第 ${group.no} 組 ${esc(names)}">${look ? `<img alt="" src="${look}">` : '<i>全無</i>'}${scene ? `<img alt="" src="${scene}">` : '<i></i>'}<u>${group.no}</u></button>`;
  }).join('');
}
function hint(group) {
  const fixed = Object.keys(C.pinnedOf(group.locks)).length, refused = C.refusedOf(group.locks).length;
  if (refused) return `${fixed ? '固定 ' + fixed + ' 項，' : ''}不要 ${refused} 項，隨機生成只抽其他的`;
  return fixed ? `隨機生成會留下固定的 ${fixed} 項，其餘重抽` : '還沒有固定任何項目，隨機生成會全部重抽';
}
function mid(group) {
  return `<div class="row"><div><h2>Prompt 輸出</h2><p class="muted">${{ gpt: 'GPT Image', z: 'Z-Image', mj: 'Midjourney' }[reading]}</p></div><button class="pri" data-a="copy">複製 Prompt</button></div>
<div class="acts"><button class="rnd" data-a="random">隨機生成</button><button data-a="fav">加入最愛</button></div>
<div class="hist"><div class="strip"><button data-a="back" aria-label="上一組"${at ? '' : ' disabled'}>‹</button><div class="cells">${strip()}</div><button data-a="next" aria-label="下一組"${at < groups.length - 1 ? '' : ' disabled'}>›</button></div>
<p><b>第 ${group.no} 組</b>${group.why ? '（' + esc(group.why) + '）' : ''}・${hint(group)}</p></div>
<div class="outs">${[['gpt', 'GPT Image'], ['z', 'Z-Image'], ['mj', 'Midjourney']].map(([id, name]) => `<button data-a="read" data-id="${id}" aria-pressed="${id === reading}">${name}</button>`).join('')}</div>
<textarea readonly aria-label="Prompt 預覽">${esc(group.text[reading])}</textarea><p class="line">附加指令與工作台筆記維持在這下面，沒有更動。</p>`;
}
function render() {
  const group = now(), top = $('#left').scrollTop, midTop = $('#mid').scrollTop;
  const focused = document.activeElement?.dataset, key = focused?.a && [focused.a, focused.id];
  $('#left').innerHTML = left(group); $('#mid').innerHTML = mid(group);
  const fixed = Object.keys(C.pinnedOf(group.locks)).length;
  $('#dock').innerHTML = `<button data-a="back" aria-label="上一組"${at ? '' : ' disabled'}>‹</button><button class="pri" data-a="random">隨機生成<small>第 ${group.no} 組${fixed ? '・固定 ' + fixed + ' 項' : ''}</small></button><button data-a="next" aria-label="下一組"${at < groups.length - 1 ? '' : ' disabled'}>›</button>`;
  $('#left').scrollTop = top; $('#mid').scrollTop = midTop;
  const cells = $('.cells'), cell = $('.cells [aria-current=true]'); cells.scrollLeft = cell.offsetLeft - cells.clientWidth / 2;
  if (key) [...document.querySelectorAll(`[data-a="${key[0]}"]`)].find(node => (node.dataset.id ?? '') === (key[1] ?? '') && node.offsetParent)?.focus({ preventScroll: true });
}
const rowsOf = id => C.SECTIONS.find(part => part.id === id).rows;
const ACT = {
  random, back: () => go(at - 1), next: () => go(at + 1), go: id => go(Number(id)),
  read: id => { reading = id; },
  pin: id => {
    const before = C.pinnedOf(now().locks), label = key => C.ROWS.find(row => row.id === key).label;
    change(before[id] ? C.unpin(now().locks, id) : C.pin(now().locks, id, now().found));
    const after = C.pinnedOf(now().locks), lost = Object.keys(before).filter(key => key !== id && !after[key]);
    if (!before[id] && !after[id]) say(`這個${label(id)}和已固定的項目不合，沒有固定`);
    else if (lost.length) say(`「${lost.map(label).join('、')}」和這個${label(id)}不能一起用，已放開`);
    else if (['gesture', 'prop'].includes(id) && !before.specifiedActionId && after.specifiedActionId) say('手勢要搭配動作，已一起固定');
  },
  pins: id => pinMany(rowsOf(id), ''), frees: id => change(freeAll(rowsOf(id))),
  allow: id => big(C.allow(now().locks, rowsOf(id).map(row => row.id)), rowsOf(id).length ? '已改回隨機' : ''),
  keep: () => pinMany(C.ROWS, '這組已全部固定'),
  clear: () => big(C.empty, '已全部放開'), all: () => big(C.allRandom(now().locks), '整個工作台已改為隨機'), none: () => big(C.allNone(now().locks), '已全部設為全無'),
  undo: () => { const index = groups.findIndex(group => group.no === undoTo); if (index >= 0) go(index); $('#toast').innerHTML = ''; },
  open: id => say('正式版會打開編輯設定，直接到「' + C.ROWS.find(row => row.id === id).label + '」'),
  edit: () => say('正式版會打開編輯設定'), fav: () => say('正式版會存到 Saved Cards'),
  copy: () => { navigator.clipboard?.writeText(now().text[reading]).catch(() => {}); say('已複製 Prompt'); },
};
document.addEventListener('click', event => {
  const width = event.target.closest('[data-w]');
  if (width) { $('#stage').className = 'stage ' + width.dataset.w; document.querySelectorAll('[data-w]').forEach(node => node.setAttribute('aria-pressed', node === width)); return; }
  const node = event.target.closest('[data-a]');
  if (!node || node.disabled) return;
  ACT[node.dataset.a](node.dataset.id); render();
});
document.addEventListener('toggle', event => { if (event.target.id === 'more') moreOpen = event.target.open; }, true);
add(C.empty); render();
window.sketch = { get groups() { return groups; }, get at() { return at; } };
