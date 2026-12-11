// Advanced F controls are sparse. Omitted controls preserve the exact shape of older locks.
const numericRanges = {
  mjSeed: [0, 4294967295],
  mjExp: [0, 100],
  mjStyleWeight: [0, 1000],
  mjImageWeight: [0, 3],
  mjRepeat: [2, 40],
};
const choices = {
  mjTile: ['both', 'x', 'y'],
  mjTarget: ['web'],
  mjSpeed: ['fast', 'relax'],
  mjPrivacy: ['public', 'stealth'],
};
const switches = ['mjThinking', 'mjDraft'];
const textKeys = ['mjNo', 'mjImageUrls', 'mjStyleRefs', 'mjProfile', 'mjEditUrls', 'mjRatios'];

export const OPTIONAL_MIDJOURNEY_KEYS = Object.freeze([
  ...Object.keys(numericRanges), ...Object.keys(choices), ...switches, ...textKeys,
]);

export function normalizeAdvancedMidjourneySettings(input) {
  const settings = {};
  for (const key of OPTIONAL_MIDJOURNEY_KEYS) {
    const value = input[key];
    if (value == null || value === '') continue;
    if (numericRanges[key]) {
      const [min, max] = numericRanges[key];
      if (typeof value !== 'number' && (typeof value !== 'string' || !/^(?:\d+|\d*\.\d+)$/.test(value))) continue;
      const n = Number(value);
      if (n >= min && n <= max && (key === 'mjImageWeight' || Number.isInteger(n))) settings[key] = n;
    } else if (choices[key]) {
      if (choices[key].includes(value)) settings[key] = value;
    } else if (switches.includes(key)) {
      if (value === true) settings[key] = true;
    } else if (typeof value === 'string') {
      // The editor can retain unfinished links and whitespace. Only validated values are emitted.
      settings[key] = value;
    }
  }
  return settings;
}

export function isMidjourneyAspectRatio(value, resolution = 'sd') {
  if (typeof value !== 'string' || !/^[1-9]\d*:[1-9]\d*$/.test(value)) return false;
  const sides = value.split(':').map(Number);
  const limit = resolution === 'hd' ? 4 : 14;
  return sides.every(Number.isSafeInteger) && Math.max(...sides) <= limit * Math.min(...sides);
}

function isImageUrl(value) {
  if (!/^https?:\/\/[^\s{}<>]+$/i.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password;
  } catch {
    return false;
  }
}

function validStyleRef(token) {
  const source = token.replace(/::\d+(?:\.\d+)?$/, '');
  return /^(?:random|\d+)$/.test(source) || isImageUrl(source);
}

function validProfile(token) {
  return /^(?!.*--)[a-zA-Z0-9_][a-zA-Z0-9_-]*(?:::\d+(?:\.\d+)?)?$/.test(token);
}

// JavaScript prints tiny fractions in exponential notation. MJ expects a decimal.
function imageWeightText(weight) {
  const [digits, exponent] = String(weight).split('e-');
  return exponent ? '0.' + '0'.repeat(Number(exponent) - 1) + digits.replace('.', '') : digits;
}

function tokens(value) {
  return value?.trim().split(/\s+/).filter(Boolean) || [];
}

// One projection drives both the UI feedback and the actual parameter list.
// It never discards a dormant value from the saved editor settings.
export function resolveMidjourneyOptions(settings, { standaloneTail = false } = {}) {
  const warnings = [];
  const flags = [];
  const niji = settings.mjVersionId === 'niji-8';
  const v9 = settings.mjVersionId === 'v9';
  const imageWeightMax = niji ? 2 : 3;
  const hd = settings.mjResolution === 'hd';
  const add = (flag, value) => {
    if (value != null) flags.push(flag, String(value));
  };
  const images = tokens(settings.mjImageUrls);
  const edits = tokens(settings.mjEditUrls);
  const validImages = images.length > 0 && images.every(isImageUrl);
  const editing = edits.length > 0 && edits.length <= (niji ? 2 : 4) && edits.every(isImageUrl);
  if (images.length && !validImages) warnings.push('圖片提示需使用完整的 HTTP 或 HTTPS 圖片網址。');
  if (edits.length && !editing) warnings.push('請確認編輯圖片的網址與數量，這次已暫停編輯模式。');
  const model = editing && v9 ? 'v8-2' : settings.mjVersionId;
  if (editing && v9) warnings.push('V9 編輯使用 V8.2 Edit，移除編輯圖片後恢復 V9。');

  const ratios = tokens(settings.mjRatios?.replaceAll(',', ' '));
  const relax = settings.mjSpeed === 'relax';
  let permutation = '';
  if (ratios.length) {
    if (relax || settings.mjRepeat) warnings.push('Relax 或重複生成期間暫停多比例比較。');
    else if (ratios.length < 2 || ratios.length > 40 || !ratios.every(r => isMidjourneyAspectRatio(r, settings.mjResolution))) {
      warnings.push('多比例比較需輸入 2 至 40 個符合解析度的比例，目前已暫停。');
    } else permutation = '{' + ratios.join(', ') + '}';
  }
  if (hd && settings.mjAspectRatio !== 'page1' && !isMidjourneyAspectRatio(settings.mjAspectRatio, 'hd') && !permutation) {
    warnings.push('自訂比例超出 HD 的 4:1 上限，暫時跟隨 PAGE1。切回 SD 可恢復。');
  }

  add('--seed', settings.mjSeed);
  if (settings.mjThinking && v9 && !editing) flags.push('--thinking');
  if (!niji) add('--exp', settings.mjExp);
  if (settings.mjTile && !editing && (v9 || settings.mjTile === 'both')) {
    flags.push('--tile');
    if (settings.mjTile !== 'both') flags.push(settings.mjTile);
  }
  if (settings.mjDraft && !editing && !niji && (v9 || settings.mjTarget === 'web')) flags.push('--draft');
  if ((validImages || standaloneTail) && settings.mjImageWeight != null) {
    if (settings.mjImageWeight > imageWeightMax) {
      warnings.push('Niji 8 的圖片權重上限是 2。已保留原值，這次不輸出 --iw。');
    } else add('--iw', imageWeightText(settings.mjImageWeight));
  }
  const styles = tokens(settings.mjStyleRefs);
  if (styles.length) {
    if (styles.every(validStyleRef)) {
      add('--sref', styles.join(' '));
      add('--sw', settings.mjStyleWeight);
    } else warnings.push('風格參考需使用圖片網址、數字代碼或 random，請用空格分隔。');
  }
  const profiles = tokens(settings.mjProfile);
  if (profiles.length) {
    if (profiles.length === 1 && profiles[0] === 'default') flags.push('--p');
    else if (profiles.every(validProfile)) add('--p', profiles.join(' '));
    else warnings.push('個人化與 Moodboard 代碼格式有誤，請用空格分隔。');
  }
  if (editing) add('--edit', edits.join(' '));
  if (settings.mjSpeed) flags.push('--' + settings.mjSpeed);
  if (settings.mjRepeat && relax) warnings.push('Relax 模式會暫停重複生成。');
  else add('--repeat', settings.mjRepeat);
  if (settings.mjPrivacy) flags.push('--' + settings.mjPrivacy);
  const exclude = settings.mjNo?.trim().replace(/\s+/g, ' ');
  if (exclude) {
    if (/--|[{}]|::/.test(exclude)) warnings.push('排除內容含有參數或分組符號，請只輸入要排除的項目。');
    else add('--no', exclude);
  }
  return { model, flags, permutation, editing, validImages, imageWeightMax, imagePrefix: validImages ? images.join(' ') : '', warnings };
}
