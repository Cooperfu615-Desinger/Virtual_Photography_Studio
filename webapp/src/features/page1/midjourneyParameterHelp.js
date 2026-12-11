import {
  isMidjourneyAspectRatio,
  MIDJOURNEY_PARAMETER_CONTRACT,
} from '../../lib/engine/midjourneyParameterContract.js';

const { controls, parameterHelp } = MIDJOURNEY_PARAMETER_CONTRACT;
const descriptions = Object.fromEntries(parameterHelp.map(item => [item.parameter, item.description]));

function tileHint(tile, isV9, editing) {
  if (editing) return '編輯圖片時暫停平鋪。';
  if (tile === 'both') return '畫面上下、左右都能連續拼接。';
  if (isV9 && tile === 'x') return '只沿水平方向拼接，左右邊緣相連。';
  if (isV9 && tile === 'y') return '只沿垂直方向拼接，上下邊緣相連。';
  return isV9 ? '可讓畫面沿水平、垂直或雙向重複拼接。' : '開啟後，畫面可上下、左右重複拼接。';
}

function modelHint(version, editing) {
  if (editing) {
    if (version === 'v9') return '目前使用 V8.2 Edit，移除編輯圖片後恢復 V9。';
    return version === 'niji-8' ? '編輯圖片時暫停平鋪。' : '編輯圖片時暫停平鋪與草稿。';
  }
  if (version === 'v9') return '支援深度思考、單向平鋪與草稿。';
  if (version === 'niji-8') return '支援雙向平鋪。暫停不支援的參數，切回原模型即可恢復。';
  return '可調整實驗美感與雙向平鋪。草稿限網頁版。';
}

export function getMidjourneyParameterHelp(settings, resolved) {
  const { model, editing, validImages, imageWeightMax, permutation } = resolved;
  const version = controls.version.options.find(option => option.id === model);
  const resolution = controls.resolution.options.find(option => option.id === settings.mjResolution);
  const isV9 = settings.mjVersionId === 'v9';
  const relax = settings.mjSpeed === 'relax';
  const followsPage = !isMidjourneyAspectRatio(settings.mjAspectRatio, settings.mjResolution);
  let aspectRatio = '只固定 MIDJOURNEY 的寬高比，不影響其他 Prompt。';
  if (permutation) aspectRatio = '正在比較多組比例，暫停使用單一比例。';
  else if (followsPage) aspectRatio = '沿用 PAGE1。未指定時，近景與胸上用 4:5、中景用 3:4、牛仔中景與全身用 2:3。';

  let draft = '先用草稿快速試看構圖。';
  if (editing) draft = '編輯圖片時暫停草稿。';
  else if (!isV9 && settings.mjTarget !== 'web') draft = '切換到 Midjourney 網頁版即可用草稿試看構圖。';
  let ratios = '以空格分隔至少兩個比例，同時比較不同構圖。';
  if (relax) ratios = 'Relax 模式會暫停比例比較。';
  else if (settings.mjRepeat) ratios = '清空重複組數後即可比較多組比例。';

  return {
    versionFlag: `${version.parameter ?? controls.version.parameter} ${version.value}`,
    version: modelHint(settings.mjVersionId, editing),
    rawMode: settings.mjRawMode === 'raw' ? '減少預設風格介入，更貼近文字描述。' : '保留模型的自動美化與預設風格。',
    resolutionFlag: resolution.parameter,
    resolution: resolution.id === 'hd' ? '較高解析度，細節更多，消耗較多資源。' : '標準解析度，消耗較少資源。',
    aspectRatio,
    no: descriptions['--no'],
    thinking: editing ? '編輯圖片時暫停深度思考。' : descriptions['--thinking'],
    exp: descriptions['--exp'],
    tile: tileHint(settings.mjTile, isV9, editing),
    imageWeight: `${validImages ? '數值越高，參考圖影響越大' : '填入有效的圖片參考網址後可調整'}。範圍 0–${imageWeightMax}，預設 1。`,
    edit: isV9
      ? '最多 4 張原圖。使用 V8.2 Edit，暫停 Thinking、平鋪與草稿。'
      : `填入原圖網址啟用編輯，最多 ${model === 'niji-8' ? 2 : 4} 張。多個網址以空格分隔。`,
    styleWeight: descriptions['--sw'],
    draft,
    repeat: relax ? 'Relax 模式會暫停重複生成。' : descriptions['--repeat'],
    ratios,
  };
}
