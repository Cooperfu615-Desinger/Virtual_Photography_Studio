import { bystanderPausedReason, bystanderText } from './page3Bystanders.js';
import { getPage3Person, projectPage3ScenePerson } from './page3Person.js';
import { projectPublicSourceLanguage } from './engine/publicSourceLanguage.js';
import { SPECIAL_SCENE_LOCATIONS, WORLD_SCENE_LOCATIONS } from '../data/page3WorldScenes.js';
import { SCENE_POSITION_LABELS } from '../data/page3ScenePositions.js';
import { SCENE_ACTIONS, SCENE_DISTANCES, SCENE_GAZES, SCENE_INDOOR_LIGHTS } from '../data/page3SceneMoments.js';
import { buildPhotographyStylePrompt, getPhotographyStyleOptions } from './engine.js';

const UNSPECIFIED_OPTION = { id: '', zh: '未指定', en: '' };
const NONE_OPTION = { id: 'none', zh: '全無', en: '', meta: { tags: ['none'] } };

const SCENE_MODE_OPTIONS = [
  UNSPECIFIED_OPTION,
  NONE_OPTION,
  {
    id: 'street-only',
    zh: '街拍：單純場景',
    en: 'documentary street photograph',
    anchor: 'street-only documentary scene',
    leads: {
      scene: 'Unscripted documentary street photograph from pedestrian distance',
      cinematic: 'Unscripted cinematic street photograph from pedestrian distance',
      world: 'Unscripted street-level documentary view',
    },
    positionKey: 'streetPositions',
    modeNotes: ['incidental pedestrians and traffic may appear only as traces of street life', 'no deliberate portrait subject', 'avoid a postcard-like establishing shot or complete landmark panorama'],
  },
  {
    id: 'cityscape',
    zh: '空景城市攝影',
    en: 'realistic city and landmark photography',
    anchor: 'clean cityscape scene',
    leads: {
      scene: 'Realistic city and landmark photograph',
      cinematic: 'Cinematic cityscape photograph',
      world: 'Cityscape photograph showing the lived-in urban layout',
    },
    positionKey: 'cityscapePositions',
    modeNotes: ['city, architecture, street, or landmark is the subject', 'no deliberate human subject', 'keep the place specific instead of turning it into a generic city view'],
  },
  {
    id: 'aerial-high-view',
    zh: '空拍 / 高視角地景',
    en: 'drone-like elevated cityscape',
    anchor: 'elevated high-view city scene',
    leads: {
      scene: 'High-view cityscape photograph',
      cinematic: 'Elevated cinematic cityscape photograph',
      world: 'High-view photograph of the city layout',
    },
    positionKey: 'aerialPositions',
    modeNotes: ['spatial layout and geography are dominant', 'bridges, roads, waterways, rooftops, and skyline relationships visible', 'use a grounded overlook when that is more realistic than a true drone view'],
  },
];

const CAMERA_SYSTEM_OPTIONS = [
  UNSPECIFIED_OPTION,
  NONE_OPTION,
  { id: 'leica-m', zh: 'Leica M 街拍旁軸', en: 'Leica M street rangefinder camera' },
  { id: 'ricoh-gr', zh: 'Ricoh GR 隨身街拍機', en: 'Ricoh GR compact street camera' },
  { id: 'fujifilm-x100', zh: 'Fujifilm X100 系列', en: 'Fujifilm X100 series camera' },
  { id: 'sony-full-frame', zh: 'Sony 全片幅無反', en: 'Sony full-frame mirrorless camera' },
  { id: 'canon-nikon-dslr', zh: 'Canon / Nikon DSLR 編輯攝影', en: 'Canon or Nikon DSLR editorial camera' },
  { id: 'medium-format', zh: '中片幅數位相機', en: 'medium-format digital camera' },
  { id: 'drone-camera', zh: '空拍機相機', en: 'drone camera' },
  { id: 'smartphone-doc', zh: '手機紀實攝影', en: 'smartphone documentary camera' },
];

const FOCAL_VIEWPOINT_OPTIONS = [
  UNSPECIFIED_OPTION,
  NONE_OPTION,
  { id: '24mm-wide', zh: '24mm 廣角街景', en: '24mm wide street view at human eye level, close enough to feel inside the street' },
  { id: '28mm-documentary', zh: '28mm 紀實街拍', en: '28mm documentary street view at pedestrian height' },
  { id: '35mm-classic', zh: '35mm 經典街拍', en: '35mm classic street photography view from a passerby perspective' },
  { id: '50mm-natural', zh: '50mm 自然視角', en: '50mm natural perspective with casual human-scale distance' },
  { id: '85mm-compressed', zh: '85mm 壓縮街景細節', en: '85mm compressed street detail, isolating a fragment of the place instead of the whole skyline' },
  { id: '135mm-telephoto', zh: '135mm 遠攝壓縮', en: '135mm telephoto compression focused on layered urban details' },
  { id: 'elevated-wide', zh: '高處廣角城市視角', en: 'elevated wide city view from a building, bridge, or overlook' },
  { id: 'drone-overhead', zh: '空拍俯視視角', en: 'drone-like overhead view looking down at the spatial layout' },
];

const SHOOTING_METHOD_OPTIONS = [
  UNSPECIFIED_OPTION,
  NONE_OPTION,
  { id: 'walk-by-snapshot', zh: '邊走邊拍快照', en: 'shot while walking, slightly imperfect and spontaneous, with a casual snapshot rhythm' },
  { id: 'slight-hand-shake', zh: '輕微手震', en: 'shot with subtle hand shake, tiny motion blur, and imperfect handheld timing' },
  { id: 'overexposed-phone', zh: '手機些微過曝', en: 'shot with a phone-like slightly overexposed look, clipped highlights, and quick automatic exposure' },
  { id: 'through-window', zh: '隔窗拍攝', en: 'shot through glass with reflections, glare, and layered interior-exterior depth' },
  { id: 'direct-flash', zh: '直閃快照', en: 'shot with direct flash, hard highlights, and raw street snapshot energy' },
  { id: 'quiet-tripod', zh: '安靜穩定構圖', en: 'shot with a steady composed camera, controlled framing, and quiet observational timing' },
  { id: 'drone-survey', zh: '空拍巡航', en: 'shot from a drone in a slow survey pass, keeping the geography readable' },
];

const IMAGING_STYLE_OPTIONS = [
  UNSPECIFIED_OPTION,
  NONE_OPTION,
  { id: 'documentary-street', zh: '寫實紀實街拍', en: 'realistic documentary street photography' },
  { id: 'travel-editorial', zh: '旅遊編輯攝影', en: 'travel editorial photography' },
  { id: 'japanese-photobook', zh: '日系寫真書街景', en: 'Japanese photobook street realism' },
  { id: 'cinematic-city-still', zh: '電影城市劇照', en: 'cinematic city still' },
  { id: 'commercial-cityscape', zh: '高解析商業城市攝影', en: 'high-resolution commercial cityscape' },
  { id: 'snapshot-flash', zh: '直閃街拍快照', en: 'snapshot flash street photography' },
  { id: 'color-negative-film', zh: '彩色負片顆粒', en: 'color negative film grain' },
  { id: 'clean-digital', zh: '乾淨數位寫實', en: 'clean digital realism' },
];

const AMBIENT_LIGHT_OPTIONS = [
  UNSPECIFIED_OPTION,
  NONE_OPTION,
  { id: 'overcast-daylight', zh: '陰天自然光', en: 'overcast daylight' },
  { id: 'clear-morning', zh: '晴朗早晨日光', en: 'clear morning daylight' },
  { id: 'harsh-midday', zh: '正午硬光', en: 'harsh midday sun' },
  { id: 'golden-hour', zh: '黃金時刻側光', en: 'golden hour side light' },
  { id: 'blue-hour-city-glow', zh: '藍調城市光', en: 'blue hour city glow' },
  { id: 'humid-night-reflections', zh: '潮濕夜景反光', en: 'humid night reflections' },
  { id: 'neon-mixed-light', zh: '霓虹混合光', en: 'neon mixed light' },
  { id: 'rainy-reflections', zh: '雨中街面反光', en: 'rainy street reflections' },
  { id: 'soft-winter-daylight', zh: '冬季柔和日光', en: 'soft winter daylight' },
  { id: 'hazy-summer-heat', zh: '夏季霧熱空氣', en: 'hazy summer heat' },
  ...SCENE_INDOOR_LIGHTS,
];

const WEATHER_OPTIONS = [
  UNSPECIFIED_OPTION,
  { id: 'drizzle', zh: '小雨', en: 'light drizzle with fine rain in the air and damp surfaces' },
  { id: 'heavy-rain', zh: '大雨', en: 'heavy rain with visible rain streaks and water running over the ground' },
  { id: 'after-rain', zh: '雨後', en: 'just after rain, with wet ground and scattered puddles' },
  { id: 'mist', zh: '薄霧', en: 'thin mist softening the distant layers' },
  { id: 'snow', zh: '下雪', en: 'falling snow with a light layer settled on the ground' },
  { id: 'wind', zh: '強風', en: 'strong wind visible in leaves, branches, and loose fabric' },
];

const SEASON_OPTIONS = [
  UNSPECIFIED_OPTION,
  { id: 'spring', zh: '春櫻', en: 'spring with cherry blossoms in bloom' },
  { id: 'summer', zh: '盛夏', en: 'high summer with full green foliage' },
  { id: 'autumn', zh: '秋楓', en: 'autumn with red and golden leaves' },
  { id: 'winter', zh: '寒冬', en: 'midwinter with bare branches and cold air' },
];

const CROWD_OPTIONS = [
  UNSPECIFIED_OPTION,
  { id: 'empty', zh: '空無一人', en: 'no people in view', withPerson: 'no other people in view' },
  { id: 'few', zh: '零星路人', en: 'a few passersby in the distance', note: '抽 1 組具體路人' },
  { id: 'everyday', zh: '日常人流', en: 'an everyday flow of people through the space', note: '中景 2 組、遠景 1 組' },
  { id: 'packed', zh: '擁擠人潮', en: 'a dense crowd filling the space', note: '中景 3 組、遠景 2 組' },
];

const CROWD_POSITION_OPTIONS = [
  UNSPECIFIED_OPTION,
  { id: 'far', zh: '只在遠景', en: 'other people only far in the distance', note: '不寫近處的人' },
  { id: 'mid', zh: '中景到遠景', en: 'other people from the middle distance back', note: '未指定時就是這個' },
  { id: 'near', zh: '前景有人擦身', en: 'someone passing at the edge of the foreground', note: '畫面邊緣多一個模糊局部' },
];

const PERSON_DETAIL_OPTIONS = {
  personAction: [UNSPECIFIED_OPTION, ...SCENE_ACTIONS],
  personGaze: [UNSPECIFIED_OPTION, ...SCENE_GAZES],
  personDistance: [UNSPECIFIED_OPTION, ...SCENE_DISTANCES],
};

const SCENE_FOCUS_OPTIONS = [
  UNSPECIFIED_OPTION,
  NONE_OPTION,
  {
    id: 'free-framing',
    zh: '自由取景',
    en: 'Within the chosen place, the composition may naturally choose one believable focus: a street corner, storefront entrance, window reflection, sign fragment, wet pavement, narrow slice of sky, alley depth, wall texture, or sidewalk detail.',
  },
  {
    id: 'signs-storefronts',
    zh: '招牌與店面',
    en: 'Let signs, storefronts, doorways, menus, awnings, and shop lights become the main visual focus without needing to show the whole landmark.',
  },
  {
    id: 'windows-reflections',
    zh: '櫥窗與反光',
    en: 'Focus on window glass, display reflections, interior light leaking outward, layered reflections, and partial street fragments.',
  },
  {
    id: 'alley-corner-depth',
    zh: '街角與巷弄深處',
    en: 'Focus on a corner, alley mouth, receding narrow passage, side street depth, stacked signs, and compressed pedestrian-scale space.',
  },
  {
    id: 'ground-rain-texture',
    zh: '路面與濕地反光',
    en: 'Focus on pavement texture, rain reflections, curb edges, road markings, puddles, and light reflected from the ground.',
  },
  {
    id: 'sky-building-slice',
    zh: '天空縫隙與建築切片',
    en: 'Focus on the slice of sky between buildings, cropped facades, utility lines, balconies, and vertical urban layers.',
  },
  {
    id: 'landmark-fragment',
    zh: '地標局部',
    en: 'Focus on a recognizable fragment of the landmark or district rather than a complete frontal postcard view.',
  },
];

const PHOTOGRAPHER_STYLE_OPTIONS = [
  UNSPECIFIED_OPTION,
  ...getPhotographyStyleOptions(),
];

export const PAGE3_WORLD_SCENE_FIELD_CONFIG = [
  { key: 'sceneMode', label: '場景模式' },
  { key: 'photographerStyle', label: '攝影師風格' },
  { key: 'cameraSystem', label: '相機系統' },
  { key: 'shootingMethod', label: '拍攝手法' },
  { key: 'focalViewpoint', label: '焦段 / 視角' },
  { key: 'worldLocation', label: '世界地點' },
  { key: 'specialLocation', label: '特殊地點' },
  { key: 'sceneFocus', label: '場景取景方式' },
  { key: 'imagingStyle', label: '成像風格' },
  { key: 'ambientLight', label: '環境光條件' },
];

// 選填，不在原本的欄位設定裡，舊的批次操作與收藏不受影響。
export const PAGE3_SCENE_CONDITION_FIELDS = [
  { key: 'position', label: '拍攝位置' },
  { key: 'weather', label: '天氣' },
  { key: 'season', label: '季節' },
  { key: 'crowd', label: '人潮' },
  { key: 'crowdPosition', label: '路人位置' },
];

export const PAGE3_WORLD_SCENE_FIELD_OPTIONS = {
  sceneMode: SCENE_MODE_OPTIONS,
  photographerStyle: PHOTOGRAPHER_STYLE_OPTIONS,
  worldLocation: [
    UNSPECIFIED_OPTION,
    NONE_OPTION,
    ...WORLD_SCENE_LOCATIONS.map((location) => ({
      id: location.id,
      zh: location.labelZh,
      en: `${location.city}, ${location.district}, ${location.locationName}`,
    })),
  ],
  specialLocation: [
    UNSPECIFIED_OPTION,
    NONE_OPTION,
    ...SPECIAL_SCENE_LOCATIONS.map((location) => ({
      id: location.id,
      zh: location.labelZh,
      en: `${location.district}, ${location.locationName}`,
    })),
  ],
  cameraSystem: CAMERA_SYSTEM_OPTIONS,
  shootingMethod: SHOOTING_METHOD_OPTIONS,
  focalViewpoint: FOCAL_VIEWPOINT_OPTIONS,
  sceneFocus: SCENE_FOCUS_OPTIONS,
  imagingStyle: IMAGING_STYLE_OPTIONS,
  ambientLight: AMBIENT_LIGHT_OPTIONS,
};

export const PAGE3_SCENE_CONDITION_OPTIONS = { weather: WEATHER_OPTIONS, season: SEASON_OPTIONS, crowd: CROWD_OPTIONS, crowdPosition: CROWD_POSITION_OPTIONS };

// 人物的動作、視線與遠近。同樣選填，沒有人物時不寫入。
export const PAGE3_SCENE_PERSON_FIELDS = [
  { key: 'personAction', label: '人物動作' },
  { key: 'personGaze', label: '視線與表情' },
  { key: 'personDistance', label: '人物遠近' },
];

export const PAGE3_SCENE_PERSON_OPTIONS = PERSON_DETAIL_OPTIONS;

export { SPECIAL_SCENE_LOCATIONS, WORLD_SCENE_LOCATIONS };

export function createEmptyPage3WorldSceneProfile() {
  return Object.fromEntries(PAGE3_WORLD_SCENE_FIELD_CONFIG.map((field) => [field.key, '']));
}

function findOption(options, id) {
  return options.find((option) => option.id === id || option.legacyIds?.includes(id)) || options[0] || null;
}

function isNoneOption(option) {
  return option?.id === 'none' || option?.id === 'style-none' || option?.zh === '全無' || option?.en === 'none';
}

function findWorldLocation(id) {
  return WORLD_SCENE_LOCATIONS.find((location) => location.id === id) || null;
}

function findSpecialLocation(id) {
  return SPECIAL_SCENE_LOCATIONS.find((location) => location.id === id) || null;
}

function getSelectedLocation(profile = {}) {
  return findSpecialLocation(profile.specialLocation) || findWorldLocation(profile.worldLocation);
}

// These locations use the same controls as cities, with the optics and framing
// expressed in terms of what the camera can actually see at the selected site.
const LOCAL_MODES = {
  'street-only': {
    anchor: 'documentary detail on location',
    leads: {
      scene: 'Documentary photograph on location',
      cinematic: 'Cinematic documentary photograph',
      world: 'Documentary study of the setting',
    },
  },
  cityscape: {
    anchor: 'wide view of the setting',
    leads: {
      scene: 'Wide location photograph',
      cinematic: 'Wide cinematic establishing photograph',
      world: 'Environmental study of the site',
    },
  },
  'aerial-high-view': {
    anchor: 'elevated view of the setting',
    leads: {
      scene: 'High-angle location photograph',
      cinematic: 'Elevated cinematic photograph',
      world: 'High-angle study of the spatial layout',
    },
  },
};

const LOCAL_CAPTURE_TEXT = {
  '24mm-wide': '24mm wide-angle view',
  '28mm-documentary': '28mm documentary perspective',
  '35mm-classic': '35mm candid documentary perspective',
  '85mm-compressed': '85mm telephoto view isolating a detail',
  '135mm-telephoto': '135mm telephoto compression of distant layers',
  'elevated-wide': 'wide-angle view from above',
  'drone-overhead': 'steep downward view of the layout',
  'drone-survey': 'a slow survey of the site from above',
  'direct-flash': 'direct flash with hard highlights and a candid snapshot feel',
  'documentary-street': 'realistic documentary photography',
  'japanese-photobook': 'Japanese photobook realism',
  'cinematic-city-still': 'cinematic location still',
  'commercial-cityscape': 'high-resolution commercial location photography',
  'snapshot-flash': 'direct-flash snapshot photography',
  'blue-hour-city-glow': 'blue-hour ambient glow',
  'rainy-reflections': 'reflected light on rain-wet surfaces',
};

const INDOOR_CAPTURE_TEXT = {
  'drone-camera': 'handheld drone gimbal camera inside the room',
  'drone-survey': 'a slow downward survey from a raised indoor position',
  'rainy-reflections': 'soft reflected light from the rain outside',
};

// 早期的室內廢墟沒有 framing，取景方式另外寫，否則會套到街道的招牌、雨水與天空。
// 只換取景這一句；開頭、站位與護欄維持原樣。
const RUIN_FOCUS_TEXT = {
  'special-ruins-school': {
    'free-framing': 'Frame the scattered desks and broken chairs in one classroom',
    'signs-storefronts': 'Crop the faded chalkboard and a half-fallen notice board',
    'windows-reflections': 'Catch the broken classroom windows with dim reflections in the remaining glass',
    'alley-corner-depth': 'Follow the corridor as it recedes past damaged classroom doors',
    'ground-rain-texture': 'Frame the cracked floor with water stains, dust, and scattered papers',
    'sky-building-slice': 'Crop a strip of sky seen through a broken window frame and peeling concrete',
    'landmark-fragment': 'Isolate one old desk beside a cracked chalkboard',
  },
  'special-ruins-hospital': {
    'free-framing': 'Frame the rusted bed frames in one patient room',
    'signs-storefronts': 'Crop a faded ward sign on a peeling wall',
    'windows-reflections': 'Catch the dirty interior windows with dim reflections of the corridor',
    'alley-corner-depth': 'Follow the ward corridor as it recedes past open doors',
    'ground-rain-texture': 'Frame the stained floor with water damage, dust, and broken tiles',
    'sky-building-slice': 'Crop a strip of sky seen through a broken window frame and cracked concrete',
    'landmark-fragment': 'Isolate one rusted wheelchair against a stained wall',
  },
  'special-ruins-hotel': {
    'free-framing': 'Frame the torn curtains and stained bed frame in one guest room',
    'signs-storefronts': 'Crop a tarnished room number beside a damaged door',
    'windows-reflections': 'Catch the broken windows and dim reflections in a cracked mirror',
    'alley-corner-depth': 'Follow the hotel corridor as it recedes past damaged room doors',
    'ground-rain-texture': 'Frame the moldy carpet with water stains and fallen debris',
    'sky-building-slice': 'Crop a strip of sky seen through a broken window frame and peeling plaster',
    'landmark-fragment': 'Isolate one overturned chair beneath peeling wallpaper',
  },
};

function projectLocationFraming(parts) {
  const { location, mode, focalViewpoint, shootingMethod } = parts;
  const framing = location?.framing;
  if (!framing) {
    const focus = RUIN_FOCUS_TEXT[location?.id]?.[parts.sceneFocus.id];
    return focus ? { ...parts, sceneFocus: { ...parts.sceneFocus, en: focus } } : parts;
  }

  const raised = ['elevated-wide', 'drone-overhead'].includes(focalViewpoint.id) || shootingMethod.id === 'drone-survey';
  const projectOption = option => ({
    ...option,
    en: framing.focus[option.id] ?? framing.capture?.[option.id]
      ?? (framing.indoors ? INDOOR_CAPTURE_TEXT[option.id] : undefined)
      ?? LOCAL_CAPTURE_TEXT[option.id] ?? option.en,
  });
  return {
    ...parts,
    mode: {
      ...mode,
      ...LOCAL_MODES[mode.id],
      modeNotes: [],
      positionKey: raised ? 'aerialPositions' : mode.positionKey || 'streetPositions',
    },
    cameraSystem: projectOption(parts.cameraSystem),
    shootingMethod: projectOption(shootingMethod),
    focalViewpoint: projectOption(focalViewpoint),
    sceneFocus: projectOption(parts.sceneFocus),
    imagingStyle: projectOption(parts.imagingStyle),
    ambientLight: projectOption(parts.ambientLight),
  };
}

const POSITION_KEYS = { 'street-only': 'streetPositions', cityscape: 'cityscapePositions' };
// 早期的室內廢墟沒有 framing，另外列出。
const INDOOR_RUINS = ['special-ruins-school', 'special-ruins-hospital', 'special-ruins-hotel'];

// 可選的拍攝位置。只有一個位置時不用選，回空陣列。
export function getPage3PositionOptions(profile = {}) {
  const location = getSelectedLocation(profile);
  const mode = POSITION_KEYS[profile.sceneMode] ? profile.sceneMode : profile.sceneMode ? '' : 'street-only';
  const labels = SCENE_POSITION_LABELS[location?.id]?.[mode];
  if (!labels) return [];
  return labels.map((zh, index) => ({
    id: String(index), zh, en: compactRuinPhrase(location[POSITION_KEYS[mode]][index]),
  }));
}

const isIndoorPlace = location => Boolean(location?.framing?.indoors) || INDOOR_RUINS.includes(location?.id);

// 依地點限定的選項（人物動作、室內光與新時段）是否能用在目前地點。其他選項一律可用。
export function page3OptionFits(profile = {}, key, option) {
  if (!['personAction', 'ambientLight'].includes(key)) return true;
  const location = getSelectedLocation(profile);
  if (option.at) return option.at.includes(location?.id);
  return !(option.where === 'outdoor' || option.outdoor) || !isIndoorPlace(location);
}

// 選了、但目前地點或拍法用不到的項目。選值保留，只是不寫進 Prompt。
export function getPage3PausedReason(profile, key) {
  const location = getSelectedLocation(profile);
  if (!profile[key]) return '';
  if (PERSON_DETAIL_OPTIONS[key] && !getPage3Person(profile)) return '沒有人物，不寫入';
  if (key === 'personAction' || key === 'ambientLight') {
    const option = (key === 'ambientLight' ? AMBIENT_LIGHT_OPTIONS : PERSON_DETAIL_OPTIONS[key]).find(item => item.id === profile[key]);
    if (option && !page3OptionFits(profile, key, option)) return '目前地點不適用';
  }
  if (!location) return '';
  if (key === 'weather' || key === 'season') {
    return isIndoorPlace(location) ? '室內地點不寫入' : '';
  }
  if (key === 'crowd' && location.id.startsWith('special-ruins-')) return '廢墟固定沒有人';
  if (key === 'crowd' || key === 'crowdPosition') return bystanderPausedReason(profile, key, location.id);
  if (key === 'position') {
    return getProfileParts(profile).mode?.positionKey === POSITION_KEYS[profile.sceneMode] ? '' : '目前由上往下拍，不寫入';
  }
  return '';
}

function getSceneConditions(profile) {
  const pick = (options, key) => (profile[key] && !getPage3PausedReason(profile, key)
    ? options.find(option => option.id === profile[key]) : null);
  return {
    weather: pick(WEATHER_OPTIONS, 'weather'),
    season: pick(SEASON_OPTIONS, 'season'),
    crowd: pick(CROWD_OPTIONS, 'crowd'),
    crowdPosition: pick(CROWD_POSITION_OPTIONS, 'crowdPosition'),
  };
}

function getProfileParts(profile = {}) {
  const mode = findOption(SCENE_MODE_OPTIONS, profile.sceneMode);
  const photographerStyle = findOption(PHOTOGRAPHER_STYLE_OPTIONS, profile.photographerStyle);
  const location = getSelectedLocation(profile);
  const cameraSystem = findOption(CAMERA_SYSTEM_OPTIONS, profile.cameraSystem);
  const shootingMethod = findOption(SHOOTING_METHOD_OPTIONS, profile.shootingMethod);
  const focalViewpoint = findOption(FOCAL_VIEWPOINT_OPTIONS, profile.focalViewpoint);
  const sceneFocus = findOption(SCENE_FOCUS_OPTIONS, profile.sceneFocus);
  const imagingStyle = findOption(IMAGING_STYLE_OPTIONS, profile.imagingStyle);
  const light = findOption(AMBIENT_LIGHT_OPTIONS, profile.ambientLight);
  const ambientLight = light && page3OptionFits(profile, 'ambientLight', light) ? light : UNSPECIFIED_OPTION;

  return projectLocationFraming({
    mode,
    photographerStyle,
    location,
    cameraSystem,
    shootingMethod,
    focalViewpoint,
    sceneFocus,
    imagingStyle,
    ambientLight,
  });
}

function cleanJoin(parts) {
  return parts
    .flat()
    .map((part) => String(part || '').trim())
    .filter(Boolean)
    .join(', ');
}

function pickPosition(location, mode, sceneFocus, position) {
  if (!location || !mode?.positionKey) return '';
  const standpoint = location.framing?.focusPositions?.[sceneFocus?.id];
  if (standpoint) {
    if (mode.positionKey === 'aerialPositions') return `from a raised camera angled down ${standpoint}`;
    if (mode.positionKey === 'cityscapePositions') return `wide view from ${standpoint}`;
    return `at eye level ${standpoint}`;
  }
  return location[mode.positionKey]?.[Number(position) || 0] || location[mode.positionKey]?.[0] || '';
}

function resolveScenePerson(profile, { location, mode, cameraSystem, shootingMethod, focalViewpoint }) {
  const aerialCamera = cameraSystem?.id === 'drone-camera' || shootingMethod?.id === 'drone-survey'
    || focalViewpoint?.id === 'drone-overhead';
  // Locations with their own framing use authored bridge, platform or room positions.
  const person = getPage3Person(profile);
  const detail = key => (person && profile[key] && !getPage3PausedReason(profile, key)
    ? PERSON_DETAIL_OPTIONS[key].find(option => option.id === profile[key]) : null);
  return projectPage3ScenePerson(person, {
    action: detail('personAction'),
    gaze: detail('personGaze'),
    distance: detail('personDistance'),
    locationId: location?.id,
    distantView: mode?.id === 'aerial-high-view' && aerialCamera && !location?.framing
      && !location?.id?.startsWith('special-') && location?.id !== 'taipei-xiangshan-city-night-overlook',
  });
}

export function resolvePage3ScenePerson(profile = {}) {
  return resolveScenePerson(profile, getProfileParts(profile));
}

function formatAnchorLocation(location) {
  if (!location) return '';
  if (location.framing) return formatPromptLocation(location);
  if (location.generic) return `${location.district}, ${location.locationName}`;
  return `${location.city}, ${location.district}, ${location.locationName}`;
}

function formatPromptLocation(location) {
  if (!location) return '';
  const { locationName, district, city, country, generic } = location;
  const districts = district.split(' / ').filter(name => !locationName.toLowerCase().includes(name.toLowerCase()));
  return cleanJoin([...new Set([locationName, districts.join(' / '), ...(generic ? [] : [city, country])])]);
}

function sentenceJoin(parts) {
  return parts
    .flat()
    .map((part) => String(part || '').trim())
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .map((part) => (/[.!?]$/.test(part) ? part : `${part}.`))
    .join(' ');
}

export function buildPage3WorldSceneSummary(profile = {}) {
  const { mode, photographerStyle, location, cameraSystem, shootingMethod, focalViewpoint, sceneFocus, imagingStyle, ambientLight } = getProfileParts(profile);
  const { weather, season, crowd, crowdPosition } = getSceneConditions(profile);
  const position = getPage3PausedReason(profile, 'position') ? null
    : getPage3PositionOptions(profile).find(option => option.id === profile.position);
  return [
    mode,
    photographerStyle,
    cameraSystem,
    shootingMethod,
    focalViewpoint,
    location && { id: location.id, zh: location.labelZh },
    position,
    sceneFocus,
    imagingStyle,
    ambientLight,
    weather,
    season,
    crowd,
    crowdPosition,
    ...Object.entries(PERSON_DETAIL_OPTIONS).map(([key, options]) => (getPage3PausedReason(profile, key)
      ? null : options.find(option => option.id && option.id === profile[key]))),
  ].filter(option => option?.id && !['none', 'style-none'].includes(option.id)).map(option => option.zh).join(' / ');
}

export function buildPage3WorldSceneAnchor(profile = {}) {
  const { mode, location } = getProfileParts(profile);
  const hasMode = Boolean(mode?.id && !isNoneOption(mode));
  if (!hasMode && !location) return '';

  return cleanJoin([
    hasMode ? mode?.anchor : '',
    formatAnchorLocation(location),
    location?.landmarkCues?.slice(0, 3),
  ]);
}

export function buildPage1WorldSceneArchitecture(profile = {}) {
  const { mode, location, cameraSystem, shootingMethod, focalViewpoint, sceneFocus, imagingStyle, ambientLight } = getProfileParts(profile);
  if (!location) return { label: '', text: '' };

  const { weather, season, crowd } = getSceneConditions(profile);
  const position = pickPosition(location, mode, sceneFocus, profile.position)
    || location.streetPositions?.[0]
    || location.cityscapePositions?.[0]
    || '';
  const cameraCues = cleanJoin([
    cameraSystem?.en,
    shootingMethod?.en,
    focalViewpoint?.en,
    imagingStyle?.en,
    ambientLight?.en,
    season?.en,
    weather?.en,
    crowd?.withPerson || crowd?.en,
  ]);

  const text = [
    `world-scene architecture for the portrait: ${formatAnchorLocation(location)} stays visible around and behind the subject`,
    location.framing
      ? 'the portrait subject remains the main subject with the surrounding setting in view'
      : 'the portrait subject remains the main subject while the selected district, architecture, street texture, signage, landmark fragments, and local spatial cues remain readable',
    position ? `portrait-friendly spatial anchor: ${position}` : '',
    location.landmarkCues?.length ? `local cues: ${location.landmarkCues.slice(0, 4).join(', ')}` : '',
    sceneFocus?.en ? `scene focus: ${sceneFocus.en}` : '',
    cameraCues ? `PAGE3 camera and environment layer: ${cameraCues}` : '',
    location.realismGuards?.length ? `real-place guards adapted for the background: ${location.realismGuards.join(', ')}` : '',
    'keep clear spatial context, avoid a plain empty backdrop, do not let the world scene cancel the person, wardrobe, pose, or action',
  ].filter(Boolean).join('; ');

  return {
    label: location.labelZh || formatAnchorLocation(location),
    text: projectPublicSourceLanguage(text),
  };
}

function compactRuinPhrase(text) {
  return text
    .replace(/,? (?:with |and )?no visible people$/i, '')
    .replace(/, with$/, '');
}

const RUIN_STREET_LEADS = {
  scene: 'Unscripted documentary photograph from pedestrian distance',
  cinematic: 'Unscripted cinematic documentary photograph from pedestrian distance',
  world: 'Unscripted documentary view at pedestrian height',
};

function buildWorldScenePrompt(profile = {}, { variant = 'scene' } = {}) {
  const parts = getProfileParts(profile);
  const { mode, photographerStyle, location, cameraSystem, shootingMethod, focalViewpoint, sceneFocus, imagingStyle, ambientLight } = parts;
  const hasMode = Boolean(mode?.id && !isNoneOption(mode));
  const { weather, season, crowd, crowdPosition } = getSceneConditions(profile);
  // 沒選風格時不寫任何風格句。
  const style = photographerStyle?.id ? buildPhotographyStylePrompt(photographerStyle) : '';
  const { person, appearance, text: performance } = resolveScenePerson(profile, parts);
  if (!hasMode && !location && !style && !person) return '';

  const ruin = Boolean(location?.id?.startsWith('special-ruins-'));
  const xiangshanHighView = location?.id === 'taipei-xiangshan-city-night-overlook' && mode?.id === 'aerial-high-view';
  const locationName = formatPromptLocation(location);
  const lead = ruin && !location.framing && mode?.id === 'street-only'
    ? RUIN_STREET_LEADS[variant]
    : mode?.leads?.[variant] || 'Realistic location photograph';

  const position = pickPosition(location, mode, sceneFocus, profile.position);
  const placeDetails = [...new Set([position, ...(location?.landmarkCues || [])]
    .map(text => ruin ? compactRuinPhrase(text) : text)
    .filter(Boolean))];
  const capture = cleanJoin([cameraSystem?.en, focalViewpoint?.en, shootingMethod?.en]);
  const rendering = cleanJoin([imagingStyle?.en, ambientLight?.en, season?.en, weather?.en]);
  const notes = (mode?.modeNotes || []).flatMap(note => {
    if ((ruin || crowd) && note.startsWith('incidental pedestrians')) return [];
    if ((ruin || person) && /^no deliberate (?:portrait|human) subject/i.test(note)) return [];
    if (person && note === 'city, architecture, street, or landmark is the subject') {
      return ['keep the city, architecture, street, or landmark visible around the person'];
    }
    if (xiangshanHighView && note.startsWith('bridges,')) {
      return ['keep roads, rooftops, and skyline relationships readable, with bridges and waterways where visible from the overlook'];
    }
    return [note];
  });
  const guards = (location?.realismGuards || []).map(guard => {
    if (!ruin || !guard.startsWith('no visible people,')) return guard;
    const noTrafficCrowds = guard.includes('no traffic crowds');
    if (person) return noTrafficCrowds ? 'no other people or traffic crowds' : 'no other people';
    return noTrafficCrowds ? 'no visible people or traffic crowds' : 'no visible people';
  });
  // 有人的人潮改寫成具體路人;有人物時接在人物句後面,沒有人物時留在原本的備註位置。
  const bystanders = crowd ? bystanderText({ ...profile, crowdPosition: crowdPosition?.id }, location?.id, Boolean(person)) : '';
  if (crowd) {
    if (!(person && bystanders)) notes.push(bystanders || (person && crowd.withPerson) || crowd.en);
  } else if (location?.framing) {
    if (location.framing.incidentalWalkers && mode.id === 'street-only') {
      guards.push(person ? 'other walkers may appear in passing' : 'incidental walkers only, no deliberate portrait subject');
    } else {
      guards.push(person ? 'no other people' : 'no visible people');
    }
  }

  const place = cleanJoin(placeDetails);
  const subject = person ? [
    appearance,
    ...performance,
    'Include her within the scene, at a natural scale, with the same perspective and ambient light',
    bystanders,
  ] : [];
  const setting = locationName ? `${lead}: ${locationName}` : lead;
  const defaultFocus = mode?.id === 'street-only' && !isNoneOption(sceneFocus) ? 'Frame a local detail' : '';
  const focus = sceneFocus?.en || defaultFocus;
  const depth = shootingMethod?.id === 'through-window' && !location?.framing
    ? 'Layer the foreground glass reflections against the space beyond'
    : 'Layer the visible foreground, middle ground, and background';
  if (variant === 'cinematic') {
    return sentenceJoin([setting, place, subject, depth,
      focus, capture, rendering, style, notes, guards]);
  }
  if (variant === 'world') {
    return sentenceJoin([setting, place, subject, 'Keep the spatial relationships and local character readable',
      focus, notes, guards, capture, rendering, style]);
  }
  return sentenceJoin([setting, capture, rendering, style, place, subject, focus, notes, guards]);
}

export function buildPage3WorldScenePrompt(profile = {}) {
  return buildWorldScenePrompt(profile, { variant: 'scene' });
}

export function buildPage3WorldSceneCinematicPrompt(profile = {}) {
  return buildWorldScenePrompt(profile, { variant: 'cinematic' });
}

export function buildPage3WorldSceneWorldPrompt(profile = {}) {
  return buildWorldScenePrompt(profile, { variant: 'world' });
}
