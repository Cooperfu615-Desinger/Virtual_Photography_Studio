// 左欄固定欄位表草圖。選項、隨機、固定、復原、暫停理由與 Prompt 直接用現行程式；只有版面是新的。
import * as E from '../../../webapp/src/features/page3/sceneEditor.js';
import { buildPage3WorldSceneCinematicPrompt, buildPage3WorldScenePrompt, buildPage3WorldSceneWorldPrompt, getPage3PausedReason } from '../../../webapp/src/lib/page3WorldScene.js';

const IMAGES = __IMAGES__;
const LARGE = __LARGE__;
const SHORT = {
  location: '地點', position: '位置', sceneFocus: '取景', focalViewpoint: '焦段',
  ambientLight: '光線', weather: '天氣', season: '季節', crowd: '人潮',
  cameraSystem: '相機', shootingMethod: '手法', imagingStyle: '風格', photographerStyle: '攝影師',
  person: '人物', personAction: '動作', personGaze: '視線', personDistance: '遠近',
};
// 場景模式不列在左欄，改由大圖下方的四段按鈕處理。
const groups = E.SCENE_GROUPS.map(group => ({ ...group, keys: group.keys.filter(key => key !== 'sceneMode') }));
const narrow = matchMedia('(max-width: 959px)');

let scene = { profile: {}, pins: [] };
let history = E.EMPTY_SCENE_HISTORY;
let field = 'location';
let country = '';
// 手機畫面矮，分組預設收合；收合時標題列出已選內容。
const OUTPUTS = [['Scene Prompt', buildPage3WorldScenePrompt], ['Cinematic Prompt', buildPage3WorldSceneCinematicPrompt], ['World Prompt', buildPage3WorldSceneWorldPrompt]];
let output = 0;
const closed = new Set(narrow.matches ? groups.map(group => group.label).concat('人物') : []);

const $ = selector => document.querySelector(selector);
const esc = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const image = (id, mode) => IMAGES[id]?.[mode || 'street-only'] || IMAGES[id]?.['street-only'] || '';
const preview = (id, mode) => LARGE[id]?.[mode || 'street-only'] || image(id, mode);
const hasPerson = () => Boolean(scene.profile.person);

function commit(next) {
  if (next === scene) return;
  history = E.recordScene(history, scene, next);
  scene = next;
  render();
}

function choiceOf(key) {
  if (key === 'person') return hasPerson() ? { id: 'default', zh: '預設人物' } : null;
  return E.sceneChoice(scene.profile, key);
}

function row(key) {
  const item = choiceOf(key);
  const current = field === key;
  const pinned = scene.pins.includes(key);
  const paused = key === 'person' ? '' : getPage3PausedReason(scene.profile, key);
  const only = key === 'position' && E.sceneLocationId(scene.profile) && !E.sceneOptions(scene.profile, key).length;
  const value = item ? item.zh : only ? '只有一個位置' : '未指定';
  const thumb = key === 'location' && item ? `<img src="${esc(image(item.id, scene.profile.sceneMode))}" alt="">` : '';
  const pin = item && key !== 'person' && (current || pinned)
    ? `<button type="button" class="act" data-pin="${key}" aria-pressed="${pinned}" aria-label="固定${SHORT[key]}" title="固定後，隨機不會換掉">📌</button>` : '';
  const remove = item && current ? `<button type="button" class="act" data-remove="${key}" aria-label="拿掉${SHORT[key]}">✕</button>` : '';
  return `<div class="row" data-key="${key}" ${current ? 'data-current' : ''}>
    <button type="button" class="pick" data-field="${key}" ${only ? 'disabled' : ''} title="${esc(paused ? value + ' · ' + paused : value)}">
      <span class="name">${SHORT[key]}</span>${thumb}<span class="value" ${item ? '' : 'data-empty'} ${paused && item ? 'data-paused' : ''}>${esc(value)}</span>
    </button>${pin}${remove}</div>
    ${current && paused && item ? `<p class="why">${esc(paused)}</p>` : ''}`;
}

function rail() {
  const all = [...groups, { label: '人物', keys: hasPerson() ? ['person', ...E.SCENE_PERSON_KEYS] : ['person'] }];
  $('#rows').innerHTML = row('location') + all.map(group => {
    // 單一欄位的組不需要標題。
    if (group.keys.length === 1) return row(group.keys[0]);
    const filled = group.keys.filter(key => choiceOf(key)).length;
    const open = !closed.has(group.label);
    return `<div class="block"><button type="button" class="group" data-group="${group.label}" aria-expanded="${open}">
      <span>${open ? '▾' : '▸'} ${group.label}</span>
      <em>${open ? '' : esc(group.keys.map(key => choiceOf(key)?.zh).filter(Boolean).join('、'))}</em><small>${filled}/${group.keys.length}</small></button>
      ${open ? group.keys.map(row).join('') : ''}</div>`;
  }).join('');
  $('[data-act=undo]').disabled = !history.past.length;
  $('[data-act=redo]').disabled = !history.future.length;
  $('[data-act=location]').disabled = !E.canRandomizeLocation(scene);
  $('[data-act=moment]').hidden = !hasPerson();
}

function center() {
  const { profile } = scene;
  const place = E.sceneChoice(profile, 'location');
  $('#frame').innerHTML = place ? `<img src="${esc(preview(place.id, profile.sceneMode))}" alt="">` : '<span>選一個地點</span>';
  $('#title').textContent = place?.zh || '通用場景';
  $('#modes').innerHTML = [{ id: '', label: '不指定' }, ...E.SCENE_MODES].map(mode =>
    `<button type="button" data-mode="${mode.id}" aria-pressed="${(profile.sceneMode || '') === mode.id}">${mode.label}</button>`).join('')
    + (profile.sceneMode ? `<button type="button" class="act" data-pin="sceneMode" aria-pressed="${scene.pins.includes('sceneMode')}" aria-label="固定視角">📌</button>` : '');
  const ready = E.chosenSceneKeys(profile).length || hasPerson();
  $('#outputs').innerHTML = OUTPUTS.map(([name], i) => `<button type="button" data-output="${i}" aria-pressed="${output === i}">${name}</button>`).join('');
  $('#copy').textContent = '複製 Prompt';
  $('#copy').disabled = !ready;
  $('#prompt').textContent = ready ? OUTPUTS[output][1](profile) : '選擇場景後，這裡會產生 Prompt。';
  $('#warnings').innerHTML = E.sceneWarnings(profile).map(item => `<p>⚠ ${esc(item.text)}</p>`).join('');
}

function gallery() {
  $('#gallery-title').textContent = SHORT[field];
  const countries = [...new Set(E.SCENE_PLACES.map(place => place.group))];
  $('#filters').hidden = field !== 'location';
  $('#filters').innerHTML = ['', ...countries].map(name =>
    `<button type="button" data-country="${name}" aria-pressed="${country === name}">${name || '全部'}</button>`).join('');
  const options = field === 'person' ? [{ id: '', zh: '不放人物' }, { id: 'default', zh: '預設人物' }]
    : E.sceneOptions(scene.profile, field).filter(option => field !== 'location' || !country || option.group === country);
  const selected = choiceOf(field)?.id || '';
  const tiles = $('#tiles');
  tiles.dataset.text = field !== 'location';
  tiles.innerHTML = options.length ? options.map(option =>
    `<button type="button" class="tile" data-id="${esc(option.id)}" aria-pressed="${option.id === selected}">
      ${field === 'location' ? `<img loading="lazy" src="${esc(image(option.id, scene.profile.sceneMode))}" alt="">` : ''}<span>${esc(option.zh)}</span></button>`).join('')
    : '<p class="why">先選一個地點。</p>';
}

function render() { rail(); center(); gallery(); }

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.output !== undefined) { output = Number(data.output); center(); }
  else if (data.act === 'copy') navigator.clipboard.writeText($('#prompt').textContent).then(() => { button.textContent = '已複製'; setTimeout(center, 1200); });
  else if (data.act === 'generate') $('#result').textContent = '草圖不會真的生成';
  else if (data.field) {
    field = data.field;
    render();
    if (narrow.matches) $('.gallery').scrollIntoView({ behavior: 'smooth' });
  } else if (data.group) {
    closed[closed.has(data.group) ? 'delete' : 'add'](data.group);
    rail();
  } else if (data.pin) commit(E.toggleScenePin(scene, data.pin));
  else if (data.remove) commit(data.remove === 'person' ? E.setScenePerson(scene, null) : E.setSceneChoice(scene, data.remove, ''));
  else if (data.mode !== undefined) commit(E.setSceneChoice(scene, 'sceneMode', data.mode));
  else if (data.country !== undefined) { country = data.country; gallery(); }
  else if (data.id !== undefined) {
    commit(field === 'person' ? E.setScenePerson(scene, data.id ? { source: data.id } : null) : E.setSceneChoice(scene, field, data.id));
  } else if (data.act === 'undo' || data.act === 'redo') {
    const result = E.stepScene(history, scene, data.act);
    if (result) ({ history, scene } = result), render();
  } else if (data.act === 'location') commit(E.randomizeLocation(scene));
  else if (data.act === 'shot') commit(E.randomizeShot(scene));
  else if (data.act === 'moment') commit(E.randomizeMoment(scene));
  else if (data.act === 'clear') commit(E.clearScene(scene));
});

render();
