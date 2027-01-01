const D = /*DATA*/null;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const WALK = 'sk-walk';
D.actions[WALK] = { zh: '走路', family: 'walking', free: true, en: 'She walks toward the viewer mid-step, one foot forward and the other heel lifting, her arms swinging loosely.' };
const UP = ['standing', 'leaning', 'walking'];
// [id, 組, 名稱, 用手數, 限定姿勢, 需要的物件, 可用包型, 英文]
const ITEMS = [
  ['carry', '包', '單手提包垂在身側', 1, UP, 'bag', ['hand', 'backpack'], o => `one hand carrying her ${o.bag} low at her side`],
  ['strap', '包', '手扶肩帶', 1, null, 'bag', ['backpack', 'cross'], o => `one hand holding the strap of her ${o.bag} at the shoulder`],
  ['front', '包', '雙手提包在身前', 2, ['standing', 'leaning'], 'bag', ['hand'], o => `both hands holding the handle of her ${o.bag} in front of her thighs`],
  ['sling', '包', '包甩在肩後', 1, ['standing', 'walking'], 'bag', ['hand', 'backpack'], o => `Her raised fist grips the top strap of her ${o.bag} above her shoulder, and the bag hangs down her back.`],
  ['lap', '包', '抱包在腿上', 2, ['sitting'], 'bag', null, o => `She sits on a low stool with her knees together. Her ${o.bag} rests on top of her thighs, and both of her arms wrap around it, hugging it against her stomach.`],
  ['elbow', '包', '手肘撐在包上', 1, ['sitting'], 'bag', null, o => `one elbow resting on top of her ${o.bag} beside her`],
  ['floor', '包', '包放在腳邊', 0, ['squatting', 'sitting'], 'bag', null, o => `her ${o.bag} set down on the ground beside her feet`],
  ['glasses', '眼鏡', '手拿眼鏡', 1, null, 'glasses', null, o => `Her eyes are uncovered and clearly visible. She holds her folded ${o.glasses} in one hand at chest height.`],
  ['pushup', '眼鏡', '眼鏡推到頭頂', 0, null, 'glasses', null, o => `her ${o.glasses} pushed up to rest on top of her head`],
  ['brim', '帽子', '手扶帽簷', 1, null, 'hat', null, o => `one hand touching the brim of her ${o.hat}`],
  ['hathold', '帽子', '摘帽拿在身側', 1, UP, 'hat', null, o => `one hand holding her ${o.hat} by the brim beside her thigh, taken off her head`],
  ['baghat', '組合', '一手提包、一手扶帽', 2, ['standing', 'walking'], 'both', ['hand', 'backpack'], o => `one hand carrying her ${o.bag} low at her side, the other hand touching the brim of her ${o.hat}`],
  ['shoulder', '外套', '滑下一邊肩膀', 0, null, 'jacket', null, o => `her ${o.coat} slipped off one shoulder, resting at the upper arm`],
  ['coatopen', '外套', '雙手拉開衣襟', 2, null, 'jacket', null, o => `both hands holding the front edges of her ${o.coat} open`],
].map(([id, group, zh, hands, poses, need, bags, en]) => ({ id, group, zh, hands, poses, need, bags, en }));
const GLYPH = { 包: '包', 眼鏡: '鏡', 帽子: '帽', 組合: '雙', 外套: '衣' };
const state = { outfit: 0, action: 'specified-standing-natural', pick: '', general: '', bag: 0, hand: '原款', tab: '道具' };

const outfit = () => D.outfits[state.outfit];
const action = () => D.actions[state.action];
const has = item => {
  const o = outfit(), bag = o.bags.some(b => !item.bags || item.bags.includes(b.type));
  return item.need === 'bag' ? bag : item.need === 'both' ? bag && !!o.hat : !!o[item.need];
};
const why = item => {
  const a = action();
  if (item.poses && !item.poses.includes(a.family)) return '需' + item.poses.map(p => ({ standing: '站姿', leaning: '倚靠', walking: '走路', sitting: '坐姿', kneeling: '跪姿', squatting: '蹲姿' })[p]).join('或');
  if (item.hands && !a.free && !(a.back && item.id === 'sling')) return '這個姿勢的手已固定';
  return '';
};
const bagsFor = item => outfit().bags.filter(b => !item.bags || item.bags.includes(b.type));

const pickOf = (kind, id, el) => $(`[data-pick="pick|${kind}|${id}"], [data-pick^="pick|${kind}|${id}|"]`, el);
const template = document.getElementById('sk-actions').content;
const list = $('.acc-list');
const propSection = $('[data-cat=prop]', list);
const actionSection = $('[data-cat=specifiedActionId]', template).cloneNode(true);
list.append(actionSection);
pickOf('prop', 'hand-hold-glasses', propSection)?.closest('.sec-style-card').remove();
const generalGrid = $('.acc-tiles', propSection);
const groups = document.createElement('div');
propSection.prepend(groups);
const generalTitle = document.createElement('h5');
generalTitle.className = 'sk-group'; generalTitle.textContent = '一般道具（現有）';
generalGrid.before(generalTitle);

// 新姿勢「走路」放在動作清單最前面。
const walkCard = document.createElement('button');
walkCard.type = 'button'; walkCard.className = 'acc-tile'; walkCard.dataset.pick = 'pick|specifiedActionId|' + WALK;
walkCard.innerHTML = '<span class="va-photo sk-glyph">走</span>走路<span class="sk-new">新增・示意圖待做</span>';
$('.acc-tiles', actionSection).children[0].after(walkCard);

function tiles() {
  const items = ITEMS.filter(has);
  const names = [...new Set(items.map(i => i.group))];
  groups.innerHTML = names.length ? names.map(n => `<h5 class="sk-group" id="sk-g-${n}">配件互動・${n}</h5><div class="acc-tiles">${items.filter(i => i.group === n).map(i => {
    const r = why(i);
    return `<button type="button" class="acc-tile" data-sk="${i.id}" aria-pressed="${state.pick === i.id && !r}" ${r ? 'disabled' : ''}><span class="va-photo sk-glyph">${GLYPH[n]}</span>${i.zh}<span class="sk-why">${r || (i.hands ? ['', '單手', '雙手'][i.hands] : '不佔手')}</span></button>`;
  }).join('')}</div>`).join('') : '<p class="sk-note">這套造型沒有包、眼鏡、帽子或外套，不顯示配件互動。</p>';
  const subs = $('.acc-subs');
  $$('[data-sub]', subs).forEach(b => b.remove());
  [...names].reverse().forEach(n => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.sub = n; b.textContent = n; subs.prepend(b);
  });
}

function view() {
  const acting = state.tab === '動作';
  propSection.hidden = acting; actionSection.hidden = !acting; $('.acc-subs').style.display = acting ? 'none' : '';
  $('.acc-gallery h4').textContent = state.tab;
  $$('.acc-filters:not(.acc-subs) button').forEach(b => b.setAttribute('aria-pressed', b.textContent === state.tab));
}

function rail(item, paused) {
  const a = action();
  const actionRow = $('[data-row=specifiedActionId]'), propRow = $('[data-row=prop]');
  $('b', actionRow).textContent = a.zh;
  const source = state.action === WALK ? null : $('img', pickOf('specifiedActionId', state.action, actionSection) || document.createElement('i'));
  const photo = $('.va-photo', actionRow);
  photo.className = source ? 'va-photo' : 'va-photo sk-glyph';
  photo.innerHTML = source ? `<img alt="" src="${source.src}">` : a.zh[0];
  const general = state.general && pickOf('prop', state.general, generalGrid);
  propRow.hidden = !item && !general;
  const thumb = $('.va-photo', propRow);
  if (item) {
    thumb.className = 'va-photo sk-glyph'; thumb.textContent = GLYPH[item.group];
    $('b', propRow).textContent = item.zh;
    $('small', propRow).textContent = paused ? '道具・暫停：' + paused : '道具・配件互動';
  } else if (general) {
    thumb.className = 'va-photo'; thumb.innerHTML = `<img alt="" src="${$('img', general)?.src || ''}">`;
    $('b', propRow).textContent = general.textContent.trim(); $('small', propRow).textContent = '道具';
  }
  const gesture = $$('.acc-unused button').find(b => b.textContent.includes('手勢'));
  if (gesture) { gesture.disabled = !!item && !paused && item.hands === 2; gesture.title = gesture.disabled ? '雙手互動中，手勢停用' : ''; }
}

const chips = (label, values, current, key) => `<div class="acc-field" role="group" aria-label="${label}"><h5>${label}</h5><div class="acc-chips">${values.map(([v, t]) => `<button type="button" data-set="${key}" data-value="${v}" aria-pressed="${String(v) === String(current)}">${t}</button>`).join('')}</div></div>`;

function detail(item, paused) {
  const box = $('.acc-detail');
  if (!item) {
    const general = state.general && pickOf('prop', state.general, generalGrid);
    box.innerHTML = general ? `<div class="acc-head"><span class="va-photo"><img alt="" src="${$('img', general)?.src || ''}"></span><div><h4>${general.textContent.trim()}</h4><p>道具</p></div></div><p class="sk-note">現有道具的設定欄位照舊，草圖省略。</p>` : '<p class="sk-note">點一項看它的設定，或直接點圖挑選。</p>';
    return;
  }
  const bags = item.bags || item.need === 'bag' || item.need === 'both' ? bagsFor(item) : [];
  box.innerHTML = `<div class="acc-head"><span class="va-photo sk-glyph">${GLYPH[item.group]}</span><div><h4>${item.zh}</h4><p>道具・配件互動・${item.hands ? ['', '單手', '雙手'][item.hands] : '不佔手'}</p><div class="acc-actions"><button type="button">鎖定</button><button type="button">改隨機</button><button type="button" data-remove>拿掉</button><button type="button" class="acc-phone">換款式</button></div></div></div>`
    + (paused ? `<p class="sk-note">暫停：${paused}。選擇保留，切回可用的姿勢就恢復。</p>` : '')
    + (item.hands === 1 ? chips('人物用手', [['原款', '原款'], ['左手', '左手'], ['右手', '右手']], state.hand, 'hand') : '')
    + (bags.length > 1 ? chips('用哪個包', bags.map((b, i) => [i, b.zh]), state.bag, 'bag') : '')
    + (item.hands === 2 ? '<p class="sk-note">雙手互動中，手勢欄停用。</p>' : '');
}

function prompt(item, paused) {
  const o = outfit(), a = action();
  let wear = o.en, pose = a.en, added = '';
  if (item && !paused) {
    const bag = bagsFor(item)[state.bag] || bagsFor(item)[0];
    const moved = [['bag', 'both'].includes(item.need) && bag?.en, item.need === 'glasses' && o.glasses, item.id === 'hathold' && o.hat, item.need === 'jacket' && o.jacket].filter(Boolean);
    moved.forEach(part => { wear = wear.replace(part, `<s>${part}</s>`); });
    added = item.en({ bag: bag?.en, glasses: o.glasses, hat: o.hat, coat: o.jacket?.replace(/ worn open$/, '') });
    if (item.hands === 1 && state.hand !== '原款') { const side = state.hand === '左手' ? 'left' : 'right'; added = added.replace('one hand', `her ${side} hand`).replace('raised fist', `raised ${side} fist`); }
    if (state.action === WALK && item.hands) pose = pose.replace(', her arms swinging loosely', item.hands === 1 ? ', her free arm swinging loosely' : '');
    if (a.back && item.hands) pose = pose.replace('both arms hanging naturally at her sides', 'her free arm hanging naturally at her side');
    if (item.id === 'lap') pose = ''; // 試圖字句整句取代姿勢
    if (!/^(She|Her) /.test(added)) added = `She has ${added}.`;
  } else if (state.general) added = '（現有道具，寫法照舊）';
  $('#sk-prompt').innerHTML = `<h3>穿搭段（劃線的部分移到手上或改寫）</h3><p>She wears ${wear}</p><h3>姿勢段</h3><p>${pose}${added ? ` <mark>${added}</mark>` : ''}</p>`;
}

function render() {
  const item = ITEMS.find(i => i.id === state.pick && has(i));
  const paused = item ? why(item) : '';
  tiles(); view(); rail(item, paused); detail(item, paused); prompt(item, paused);
  $$('[data-pick^="pick|specifiedActionId|"]', actionSection).forEach(b => b.setAttribute('aria-pressed', b.dataset.pick.split('|')[2] === state.action));
  $$('[data-pick^="pick|prop|"]', generalGrid).forEach(b => b.setAttribute('aria-pressed', b.dataset.pick.split('|')[2] === state.general));
  $('#sk-outfits').innerHTML = D.outfits.map((o, i) => `<button type="button" data-outfit="${i}" aria-pressed="${i === state.outfit}">${o.zh}</button>`).join(' ');
  $('#sk-pose').textContent = '換姿勢：按上方篩選的「動作」';
}

document.addEventListener('click', event => {
  const b = event.target.closest('button');
  if (!b) return;
  const d = b.dataset, sheet = $('.acc');
  // 手機版：圖庫是覆蓋層，沿用產品的 data-sheet 開關。
  if (b.matches('.acc-add, .acc-detail .acc-phone')) { sheet.setAttribute('data-sheet', ''); return; }
  if (b.matches('.acc-gallery .acc-phone')) { sheet.removeAttribute('data-sheet'); return; }
  if (d.outfit) Object.assign(state, { outfit: +d.outfit, pick: '', bag: 0 });
  else if (d.sk) Object.assign(state, { pick: d.sk, general: '', bag: 0 });
  else if (d.set) state[d.set] = d.value;
  else if ('remove' in d) state.pick = '';
  else if (d.sub) document.getElementById('sk-g-' + d.sub).scrollIntoView({ block: 'nearest' });
  else if (d.pick?.startsWith('pick|prop|')) { const id = d.pick.split('|')[2]; if (!id.startsWith('@')) Object.assign(state, { general: id, pick: '' }); }
  else if (d.pick?.startsWith('pick|specifiedActionId|')) { const id = d.pick.split('|')[2]; if (D.actions[id]) state.action = id; }
  else if (b.closest('.acc-filters') && ['動作', '道具'].includes(b.textContent)) state.tab = b.textContent;
  else if (b.closest('[data-row=specifiedActionId]')) state.tab = '動作';
  else if (b.closest('[data-row=prop]')) state.tab = '道具';
  else if (b.textContent === '查看 Prompt') document.getElementById('sk-prompt').scrollIntoView({ behavior: 'smooth' });
  else return;
  render();
});
render();
