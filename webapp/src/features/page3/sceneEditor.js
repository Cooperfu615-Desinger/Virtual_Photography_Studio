// 場景建模的選擇、隨機、復原與矛盾提醒。畫面只負責顯示，規則都在這裡。
import {
  PAGE3_SCENE_CONDITION_FIELDS, PAGE3_SCENE_CONDITION_OPTIONS, PAGE3_SCENE_PERSON_FIELDS, PAGE3_SCENE_PERSON_OPTIONS, page3OptionFits, PAGE3_WORLD_SCENE_FIELD_CONFIG, PAGE3_WORLD_SCENE_FIELD_OPTIONS,
  SPECIAL_SCENE_LOCATIONS, WORLD_SCENE_LOCATIONS, getPage3PausedReason, getPage3PositionOptions,
} from '../../lib/page3WorldScene.js';
import { pickBystanders } from '../../lib/page3Bystanders.js';
import { locationPreview, variants, worldSource } from '../visualAtlas/catalog.js';

export const SCENE_GROUPS = [
  { label: '畫面', keys: ['sceneMode', 'position', 'sceneFocus', 'focalViewpoint'] },
  { label: '環境', keys: ['ambientLight', 'weather', 'season', 'crowd', 'crowdPosition'] },
  { label: '拍法與風格', keys: ['cameraSystem', 'shootingMethod', 'imagingStyle', 'photographerStyle'] },
];
export const SCENE_PERSON_KEYS = PAGE3_SCENE_PERSON_FIELDS.map(field => field.key);
// 「換拍法」只換這些；人物的三項另外用「換瞬間」。
const SHOT_KEYS = SCENE_GROUPS.flatMap(group => group.keys);
const PARAMETERS = [...SHOT_KEYS, ...SCENE_PERSON_KEYS];
const CONDITIONS = ['weather', 'season', 'crowd', 'crowdPosition'];
export const SCENE_MODES = Object.entries(variants.world).map(([id, label]) => ({ id, label }));
export const SCENE_LABELS = {
  location: '地點', person: '人物',
  ...Object.fromEntries([...PAGE3_WORLD_SCENE_FIELD_CONFIG, ...PAGE3_SCENE_CONDITION_FIELDS, ...PAGE3_SCENE_PERSON_FIELDS].map(({ key, label }) => [key, label])),
};

const PLACE_DATA = new Map([...WORLD_SCENE_LOCATIONS, ...SPECIAL_SCENE_LOCATIONS].map(place => [place.id, place]));
export const SCENE_PLACES = [
  ...worldSource('').items,
  ...locationPreview('special', {}).items.map(item => ({ ...item, zh: item.zh.replace('特殊地點｜', ''), group: '特殊地點', special: true })),
];

const isNone = option => option.id === 'none' || option.id === 'style-none';
const CHOICES = Object.fromEntries(Object.entries({ ...PAGE3_WORLD_SCENE_FIELD_OPTIONS, ...PAGE3_SCENE_CONDITION_OPTIONS, ...PAGE3_SCENE_PERSON_OPTIONS })
  .map(([key, options]) => [key, options.filter(option => option.id && !isNone(option))]));

export function sceneLocationId(profile) {
  return [profile.specialLocation, profile.worldLocation].find(id => PLACE_DATA.has(id)) || '';
}

export function sceneOptions(profile, key) {
  if (key === 'location') return SCENE_PLACES;
  if (key === 'position') return getPage3PositionOptions(profile);
  const fitting = CHOICES[key].filter(option => page3OptionFits(profile, key, option));
  // 地點專屬的排前面。
  return ['personAction', 'ambientLight'].includes(key) ? [...fitting].sort((a, b) => Boolean(b.at) - Boolean(a.at)) : fitting;
}

const valueOf = (profile, key) => (key === 'location' ? sceneLocationId(profile) : profile[key] || '');

export function sceneChoice(profile, key) {
  const id = valueOf(profile, key);
  if (!id) return null;
  // 只有取景方式的「全無」會改變輸出，所以照樣列出來。
  if (key === 'sceneFocus' && id === 'none') return { id, zh: '全無' };
  // 換地點後不適用的選擇仍要列出來。
  return (key === 'position' ? sceneOptions(profile, key) : CHOICES[key] || SCENE_PLACES).find(option => option.id === id) || null;
}

export const chosenSceneKeys = profile => ['location', ...PARAMETERS].filter(key => sceneChoice(profile, key));

// 舊的選值：「全無」等同不指定，舊 ID 換成現在的 ID，認不得的清掉。
export function normalizeSceneProfile(stored) {
  const next = { ...(stored && typeof stored === 'object' ? stored : {}) };
  for (const { key } of PAGE3_WORLD_SCENE_FIELD_CONFIG) {
    const id = next[key];
    if (key === 'sceneFocus' && id === 'none') continue;
    next[key] = CHOICES[key].find(option => option.id === id || (id && option.legacyIds?.includes(id)))?.id || '';
  }
  if (next.specialLocation) next.worldLocation = '';
  for (const key of [...CONDITIONS, ...SCENE_PERSON_KEYS]) if (!CHOICES[key].some(option => option.id === next[key])) delete next[key];
  if (!(Number.isInteger(next.crowdSeed) && next.crowdSeed > 1)) delete next.crowdSeed;
  if (!getPage3PositionOptions(next).some(option => option.id === next.position)) delete next.position;
  return next;
}

function write(profile, key, id) {
  if (key === 'location') {
    const special = Boolean(PLACE_DATA.get(id)) && SPECIAL_SCENE_LOCATIONS.some(place => place.id === id);
    return { ...profile, worldLocation: special ? '' : id, specialLocation: special ? id : '' };
  }
  const next = { ...profile, [key]: id };
  if (!id && (key === 'position' || CONDITIONS.includes(key) || SCENE_PERSON_KEYS.includes(key))) delete next[key];
  return next;
}

export function setSceneChoice({ profile, pins }, key, id) {
  let next = write(profile, key, id);
  if (key === 'position' && id && !next.sceneMode) next.sceneMode = 'street-only';
  // 每個地點、每種模式的位置都不同，換了就要重選。
  if (['location', 'sceneMode'].includes(key) && id !== valueOf(profile, key)) next = write(next, 'position', '');
  return { profile: next, pins: pins.filter(pin => sceneChoice(next, pin)) };
}

export function setScenePerson({ profile, pins }, person) {
  const next = { ...profile };
  if (person) next.person = person;
  else delete next.person;
  return { profile: next, pins };
}

export function toggleScenePin({ profile, pins }, key) {
  return { profile, pins: pins.includes(key) ? pins.filter(pin => pin !== key) : [...pins, key] };
}

export function clearScene({ profile }) {
  let next = setScenePerson({ profile, pins: [] }, null).profile;
  for (const key of ['location', ...PARAMETERS]) next = write(next, key, '');
  delete next.crowdSeed;
  return { profile: next, pins: [] };
}

// 有些攝影師風格的文字自帶時段光線。
const styleIds = names => CHOICES.photographerStyle.filter(style => names.includes(style.zh.split('｜')[0])).map(style => style.id);
const NIGHT_STYLES = styleIds(['艾爾莎・布萊達']);
const DAYLIGHT_STYLES = styleIds(['川內倫子', '石田真澄', '市橋織江', '高橋洋子', '橫浪修', '亞歷克・索斯', '沃夫岡・提爾曼斯', '青山裕企', '奧山由之']);
const DAY_LIGHTS = ['overcast-daylight', 'clear-morning', 'harsh-midday', 'golden-hour', 'soft-winter-daylight', 'window-daylight', 'afternoon-shaft', 'dawn-thin'];
const NIGHT_LIGHTS = ['blue-hour-city-glow', 'humid-night-reflections', 'neon-mixed-light', 'late-night', 'warm-lamp', 'store-fluorescent', 'sign-spill', 'stage-side'];
// 這些焦段的文字寫明是人眼高度，和空拍機衝突。
const EYE_LEVEL_FOCALS = ['24mm-wide', '28mm-documentary', '35mm-classic', '50mm-natural'];

// 同時選了會互相矛盾的組合。只提醒，不改選擇。
const CONTRADICTIONS = [
  ['weather', ['snow'], 'season', ['spring', 'summer', 'autumn']],
  ['weather', ['snow', 'mist'], 'ambientLight', ['hazy-summer-heat', 'harsh-midday']],
  ['weather', ['drizzle', 'heavy-rain'], 'ambientLight', ['clear-morning', 'harsh-midday', 'golden-hour']],
  ['weather', ['snow'], 'ambientLight', ['rainy-reflections']],
  ['season', ['winter', 'spring', 'autumn'], 'ambientLight', ['hazy-summer-heat']],
  ['season', ['spring', 'summer', 'autumn'], 'ambientLight', ['soft-winter-daylight']],
  ['location', ['tokyo-meguro-river-cherry-tunnel'], 'season', ['summer', 'autumn', 'winter']],
  ['location', ['taipei-xiangshan-city-night-overlook'], 'ambientLight',
    ['overcast-daylight', 'clear-morning', 'harsh-midday', 'golden-hour', 'soft-winter-daylight']],
  ['personAction', ['check-phone'], 'personGaze', ['camera']],
  ['personGaze', ['from-behind'], 'personDistance', ['close']],
  ['personGaze', ['camera', 'down', 'laugh'], 'personDistance', ['small']],
  ['sceneMode', ['aerial-high-view'], 'personDistance', ['waist', 'close']],
  ['cameraSystem', ['drone-camera'], 'focalViewpoint', EYE_LEVEL_FOCALS],
  ['photographerStyle', NIGHT_STYLES, 'ambientLight', DAY_LIGHTS],
  ['photographerStyle', DAYLIGHT_STYLES, 'ambientLight', NIGHT_LIGHTS],
].flatMap(([a, aIds, b, bIds]) => [[a, aIds, b, bIds], [b, bIds, a, aIds]]);
const HIGH = { focalViewpoint: ['elevated-wide', 'drone-overhead'], cameraSystem: ['drone-camera'], shootingMethod: ['drone-survey'] };
const LOW = { focalViewpoint: ['24mm-wide', '28mm-documentary', '35mm-classic'], shootingMethod: ['walk-by-snapshot'] };
const OPPOSITE = { 'street-only': HIGH, 'aerial-high-view': LOW };

function describesCrowd(profile) {
  const place = PLACE_DATA.get(sceneLocationId(profile));
  const field = { 'aerial-high-view': 'aerialPositions', cityscape: 'cityscapePositions' }[profile.sceneMode] || 'streetPositions';
  return Boolean(place) && /crowd/i.test([...place.landmarkCues, place[field][Number(profile.position) || 0]].join(' '));
}

const isIndoorFraming = profile => Boolean(PLACE_DATA.get(sceneLocationId(profile))?.framing?.indoors);

// 把 key 換成 id 時，會和哪一項矛盾。partner 用來避免同一對提醒兩次。
export function sceneConflict(profile, key, id) {
  const candidate = write(profile, key, id);
  if (getPage3PausedReason(candidate, key)) return null;
  for (const [field, ids, partner, partnerIds] of CONTRADICTIONS) {
    // 室內的空拍機是手持雲台，取景文字也改寫過，不算衝突。
    if (field !== 'sceneMode' && partner !== 'sceneMode' && [field, partner].includes('cameraSystem')
      && isIndoorFraming(candidate)) continue;
    if (field === key && ids.includes(id) && partnerIds.includes(valueOf(candidate, partner)) && !getPage3PausedReason(candidate, partner)) {
      return { partner, text: `和「${sceneChoice(candidate, partner).zh}」互相矛盾` };
    }
  }
  // 室內放得過的空拍組合，換到其他地點就變成衝突。
  if (key === 'location' && candidate.cameraSystem === 'drone-camera' && EYE_LEVEL_FOCALS.includes(candidate.focalViewpoint)
    && !isIndoorFraming(candidate)) return { partner: 'cameraSystem', text: '和「空拍機相機」互相矛盾' };
  if (key === 'crowd' && id === 'empty' && describesCrowd(candidate)) return { text: '和這個地點描述的人潮互相矛盾' };
  if (key === 'sceneMode') {
    const partner = Object.keys(OPPOSITE[id] || {}).find(field => OPPOSITE[id][field].includes(profile[field]));
    return partner ? { partner, text: `和「${sceneChoice(candidate, partner).zh}」的拍攝高度相反` } : null;
  }
  if (OPPOSITE[profile.sceneMode]?.[key]?.includes(id)) {
    return { partner: 'sceneMode', text: `和「${variants.world[profile.sceneMode]}」的拍攝高度相反` };
  }
  return null;
}

export function sceneWarnings(profile) {
  const warnings = [];
  for (const key of PARAMETERS) {
    const choice = key !== 'sceneMode' && sceneChoice(profile, key);
    const conflict = choice && sceneConflict(profile, key, choice.id);
    if (!conflict || warnings.some(item => item.partner === key && item.key === conflict.partner)) continue;
    warnings.push({ ...conflict, key, text: `「${choice.zh}」${conflict.text}，畫面可能不一致。` });
  }
  return warnings;
}

const draw = (items, random) => items[Math.floor(random() * items.length)];

// 位置屬於地點，固定了位置就等於固定地點。
export const canRandomizeLocation = ({ pins }) => !pins.includes('location') && !pins.includes('position');

export function randomizeLocation(scene, random = Math.random) {
  if (!canRandomizeLocation(scene)) return scene;
  const others = SCENE_PLACES.filter(place => place.id !== sceneLocationId(scene.profile));
  const fitting = others.filter(place => !sceneConflict(scene.profile, 'location', place.id));
  return setSceneChoice(scene, 'location', draw(fitting.length ? fitting : others, random).id);
}

// 換掉沒固定的拍法。天氣、季節、人潮只在已經選了，而且這個地點用得到時才一起換。
export function randomizeShot({ profile, pins }, random = Math.random) {
  const keys = SHOT_KEYS.filter(key => !pins.includes(key)
    && (!CONDITIONS.includes(key) || (profile[key] && !getPage3PausedReason(profile, key)))
    && !(key === 'sceneMode' && pins.includes('position')));
  let next = keys.reduce((result, key) => write(result, key, ''), profile);
  for (const key of keys) {
    const options = sceneOptions(next, key).filter(option => !sceneConflict(next, key, option.id));
    const others = options.filter(option => option.id !== profile[key]);
    // 位置常常只有兩個，允許抽到同一個。
    const choice = draw(key !== 'position' && others.length ? others : options, random);
    if (choice) next = write(next, key, choice.id);
  }
  if (!pins.includes('position') && getPage3PausedReason(next, 'position')) next = write(next, 'position', '');
  return { profile: next, pins };
}

// 換掉沒固定的動作、視線與遠近，避開互相矛盾的組合。
export function randomizeMoment({ profile, pins }, random = Math.random) {
  const keys = SCENE_PERSON_KEYS.filter(key => !pins.includes(key));
  let next = keys.reduce((result, key) => write(result, key, ''), profile);
  for (const key of keys) {
    const options = sceneOptions(next, key).filter(option => !sceneConflict(next, key, option.id));
    const others = options.filter(option => option.id !== profile[key]);
    const choice = draw(others.length ? others : options, random);
    if (choice) next = write(next, key, choice.id);
  }
  return { profile: next, pins };
}

// 同樣的人潮與位置換一組人。
export function rerollBystanders({ profile, pins }) {
  return { profile: { ...profile, crowdSeed: (profile.crowdSeed || 1) + 1 }, pins };
}

// 這次寫進 Prompt 的路人,中文列給畫面看。
export function sceneBystanders(profile) {
  if (getPage3PausedReason(profile, 'crowd')) return [];
  const crowdPosition = getPage3PausedReason(profile, 'crowdPosition') ? '' : profile.crowdPosition;
  const picked = pickBystanders({ ...profile, crowdPosition }, sceneLocationId(profile));
  return picked ? [['前景', picked.near], ['中景', picked.mid], ['遠景', picked.far]]
    .flatMap(([layer, entries]) => entries.map(entry => `${layer}：${entry[0]}`)) : [];
}

// 復原與重做。history 只存在記憶體，scene 是目前的選值與圖釘。
export const EMPTY_SCENE_HISTORY = { past: [], future: [] };
const LIMIT = 50;
export function recordScene(history, before, after) {
  if (JSON.stringify(before) === JSON.stringify(after)) return history;
  return { past: [...history.past, before].slice(-LIMIT), future: [] };
}
export function stepScene(history, scene, direction) {
  const [from, to] = direction === 'undo' ? ['past', 'future'] : ['future', 'past'];
  const target = history[from].at(-1);
  if (!target) return null;
  return { scene: target, history: { [from]: history[from].slice(0, -1), [to]: [...history[to], scene] } };
}

const NOT_CARRIED = ['photographerStyle', 'crowdPosition', ...SCENE_PERSON_KEYS];
export function sceneCarryOver(profile) {
  const keys = chosenSceneKeys(profile).filter(key => !getPage3PausedReason(profile, key));
  const names = list => list.map(key => sceneChoice(profile, key).zh);
  return { carried: names(keys.filter(key => !NOT_CARRIED.includes(key))), left: names(keys.filter(key => NOT_CARRIED.includes(key))) };
}
