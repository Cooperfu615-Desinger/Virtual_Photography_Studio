import { useRef } from 'react';
import MidjourneyParameterControls from './MidjourneyParameterControls.jsx';
import { createMidjourneyParameterDraft, updateMidjourneyParameterDraft } from '../features/page1/midjourneyParameterUi.js';
import { MIDJOURNEY_PARAMETER_CONTRACT } from '../lib/engine/midjourneyParameterContract.js';
import { parseMidjourneyParameterTail } from '../lib/engine/midjourneyParameterTail.js';
import { Undo2 } from 'lucide-react';
import './AccessoryEditor.css';
import './SectionEditor.css';

const { controls } = MIDJOURNEY_PARAMETER_CONTRACT;
// Name, option list, and where the control sits when it has no field name.
const ITEMS = [
  ['mjVersionId', '模型版本', controls.version, '[aria-label="Midjourney 模型版本"] button[aria-pressed=true]'],
  ['mjRawMode', '解讀模式', controls.rawMode, '[aria-label="Midjourney 解讀模式"] button[aria-pressed=true]'],
  ['mjResolution', '輸出解析度', controls.resolution, '[aria-label="Midjourney 輸出解析度"] button[aria-pressed=true]'],
  ['mjAspectRatio', '畫面比例', controls.aspectRatio, '[aria-label="畫面比例（--ar）"]'],
  ['mjStylize', '風格化', null, '.mj-parameter-numeric-field:nth-child(1) input'],
  ['mjChaos', '變化程度', null, '.mj-parameter-numeric-field:nth-child(2) input'],
  ['mjWeirdness', '奇特程度', null, '.mj-parameter-numeric-field:nth-child(3) input'],
  ['mjSeed', 'Seed'], ['mjNo', '排除內容'], ['mjThinking', '深度思考'], ['mjExp', '實驗美感'], ['mjTile', '平鋪'],
  ['mjImageUrls', '圖片參考'], ['mjImageWeight', '圖片權重'], ['mjEditUrls', '編輯圖片'], ['mjStyleRefs', '風格參考'], ['mjStyleWeight', '風格權重'],
  ['mjProfile', '個人設定'], ['mjTarget', '使用平台'], ['mjDraft', '草稿'], ['mjSpeed', '生成速度'], ['mjPrivacy', '作品可見性'], ['mjRepeat', '重複組數'], ['mjRatios', '多組比例'],
];
const show = (value, control) => control?.options.find(option => option.id === value)?.label
  || (value === true ? '開' : value === false || value === undefined || value === '' ? '未設定' : String(value));

export default function MidjourneySection({ settings, prompt, onChange }) {
  const pane = useRef(null);
  const initial = createMidjourneyParameterDraft();
  const tail = parseMidjourneyParameterTail(prompt);
  const changed = ITEMS.filter(([key]) => (settings[key] || '') !== (initial[key] || ''));
  const flags = prompt?.match(/\s(--(?:ar|v|niji|raw|s|stylize)\b.*)$/s)?.[1];
  const go = ([key, , , selector]) => {
    const target = pane.current.querySelector(selector || '[name="' + key + '"]');
    if (!target) return;
    const group = target.closest('details');
    if (group) group.open = true;
    target.scrollIntoView({ block: 'center' });
    target.focus({ preventScroll: true });
  };
  const row = (item, reset) => <div className="acc-row" key={item[0]} data-kind={reset ? 'plain' : 'fixed'}>
    <button type="button" className="acc-go" onClick={() => go(item)}><span><b>{item[1]}</b><small>{show(settings[item[0]], item[2])}</small></span></button>
    {reset && <button type="button" className="acc-icon" aria-label={item[1] + '回到預設'} title="回到預設"
      onClick={() => onChange(previous => updateMidjourneyParameterDraft(previous, item[0], initial[item[0]]))}><Undo2 size={16}/></button>}
  </div>;
  return <div className="acc sec sec-mj">
    <section className="acc-all" aria-label="整體設定"><small>送出參數</small><code>{flags || '沿用預設'}</code></section>
    <div className="acc-body">
      <div className="acc-worn">
        <h5>已改過 {changed.length} 項</h5>
        <div className="acc-rows">{changed.map(item => row(item, true))}</div>
        {!changed.length && <p className="acc-muted">目前都是預設值。</p>}
        <h5>預設值</h5>
        <div className="acc-rows">{ITEMS.filter(item => !changed.includes(item)).map(item => row(item))}</div>
        <div className="acc-foot"><button type="button" disabled={!changed.length} onClick={() => onChange(() => initial)}>全部回到預設</button></div>
      </div>
      <div className="sec-mj-pane" ref={pane}><MidjourneyParameterControls settings={settings} resolvedAspectRatio={tail.aspectRatio} onChange={onChange}/></div>
    </div>
  </div>;
}
