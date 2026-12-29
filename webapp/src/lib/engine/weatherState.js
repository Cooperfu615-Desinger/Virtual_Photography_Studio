// 雨天陰濕、雪地冷光：戶外單人拍攝時，寫出正在下雨／下雪與人物狀態。
// 只在輸出階段替換環境光段落；不改目錄原文、不抽亂數。
// 規格與出圖紀錄：Docs/decisions/2026-12-29-weather-state.md。

export const WEATHER_STATE_KEY = 'weatherStateId';
export const DEFAULT_WEATHER_STATE = 'hair';

const AMBIENT_WEATHER = {
  'camera:環境光條件-ambient-light-conditions:雨天陰濕:15': 'rain',
  'camera:環境光條件-ambient-light-conditions:雪地冷光:17': 'snow',
};

export const WEATHER_STATE_OPTIONS = {
  rain: [{ id: 'none', zh: '只下雨' }, { id: 'hair', zh: '只濕頭髮' }, { id: 'full', zh: '全身淋濕' }],
  snow: [{ id: 'none', zh: '只下雪' }, { id: 'hair', zh: '髮上沾雪' }, { id: 'full', zh: '頭髮和肩上沾雪' }],
};

export const WEATHER_STATE_HELP = '只在戶外場景的單人拍攝寫入。';

const SKY = {
  rain: {
    air: 'heavy steady rain pouring down, dense bright rain streaks clearly visible across the whole frame in front of and behind her',
    ground: 'raindrops splashing on the wet ground, puddle reflections',
    light: 'cold grey daylight',
  },
  snow: {
    air: 'snow falling through cold winter air, visible snowflakes drifting in front of and behind her',
    ground: 'fresh snow settled on the ground and nearby ledges',
    light: '',
  },
};

const PERSON = {
  rain: {
    none: '',
    hair: 'her hair is damp with rain, with a few wet strands falling across her face, while her face and clothing are dry',
    full: 'she is completely drenched by the rain: soaked hair plastered to her cheeks and neck, water running down her face, everything she wears soaked through and darkened with glossy water, the fabric remaining fully opaque',
  },
  snow: {
    none: '',
    hair: 'a few snowflakes are caught in her hair',
    full: 'snowflakes caught in her hair and on her shoulders, a faint cold flush on her cheeks and nose',
  },
};

export const weatherKindOf = item => AMBIENT_WEATHER[item?.id] || '';

export const weatherKindByName = zh => (zh === '雨天陰濕' ? 'rain' : zh === '雪地冷光' ? 'snow' : '');

export const resolveWeatherStateId = value => (
  ['none', 'hair', 'full'].includes(value) ? value : DEFAULT_WEATHER_STATE
);

const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * 回傳取代環境光段落的英文（不含句尾標點），不適用時回傳空字串。
 * ground 為 false 時（胸上、頭肩等裁切）省略地面描述。
 */
export function buildWeatherAmbientText({ lighting, location, stateId, ground = true }) {
  const kind = weatherKindOf(lighting);
  if (!kind || !String(location?.zh || '').startsWith('戶外：')) return '';
  const sky = SKY[kind];
  const weather = [sky.air, ground ? sky.ground : '', sky.light].filter(Boolean).join(', ');
  const person = PERSON[kind][resolveWeatherStateId(stateId)];
  return [capitalize(weather), person ? capitalize(person) : ''].filter(Boolean).join('. ');
}
