import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  MIDJOURNEY_PARAMETER_CONTRACT,
  isMidjourneyAspectRatio,
} from '../lib/engine/midjourneyParameterContract.js';
import { resolveMidjourneyOptions } from '../lib/engine/midjourneyAdvanced.js';
import { getMidjourneyParameterHelp } from '../features/page1/midjourneyParameterHelp.js';
import {
  applyMidjourneyParameterPreset,
  getMidjourneyAspectRatioIdByIndex,
  getMidjourneyAspectRatioOptionIndex,
  updateMidjourneyParameterDraft,
} from '../features/page1/midjourneyParameterUi.js';
import '../features/page1/midjourneyParameterHelp.css';

function OptionButtons({ label, flag, hint, control, value, onChange }) {
  const hintId = useId();
  return (
    <div className="mj-parameter-block">
      <div className="mj-parameter-block-heading">
        <strong>{label} {flag && <code>{flag}</code>}</strong>
      </div>
      <div className="mj-parameter-option-row" role="group" aria-label={`Midjourney ${label}`} aria-describedby={hintId}>
        {control.options.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`secondary mj-parameter-option ${value === option.id ? 'mj-parameter-option-active' : ''}`}
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <small id={hintId}>{hint}</small>
    </div>
  );
}

function NumericParameterField({ control, low, high, value, onChange }) {
  const [label, meaning] = MIDJOURNEY_PARAMETER_CONTRACT.parameterHelp
    .find(item => item.parameter === control.parameter).label.split('／');
  const hintId = useId();
  const input = {
    'aria-describedby': hintId,
    min: control.min,
    max: control.max,
    step: 1,
    value,
    onChange: (event) => onChange(event.target.value),
  };
  return (
    <div className="mj-parameter-numeric-field">
      <div className="mj-parameter-field-heading">
        <strong>{label} <code>{control.parameter}</code><small>{meaning}</small></strong>
        <input
          className="text-input mj-parameter-number-input"
          type="number"
          aria-label={`${label} 數值`}
          {...input}
        />
      </div>
      <input className="mj-parameter-range" type="range" aria-label={label} {...input} />
      <div className="mj-parameter-range-bounds" id={hintId}>
        <span>{control.min} <small>{low}</small></span>
        <span>{control.max} <small>{high}</small></span>
      </div>
    </div>
  );
}

function CustomAspectRatio({ value, resolution, onChange }) {
  const hintId = useId();
  const [width, setWidth] = useState(value.split(':')[0]);
  const [height, setHeight] = useState(value.split(':')[1] ?? '');
  const ratio = `${width}:${height}`;
  const valid = isMidjourneyAspectRatio(ratio, resolution);
  const limit = resolution === 'hd' ? 4 : 14;
  return (
    <div className="mj-parameter-block-heading">
      <strong>自訂比例</strong>
      <div className="mj-ratio-inputs">
        <input
          className="text-input" type="number" inputMode="numeric" min="1" step="1"
          aria-label="自訂比例寬度" aria-describedby={hintId} placeholder="寬" value={width}
          onChange={event => setWidth(event.target.value)}
        />
        <span>∶</span>
        <input
          className="text-input" type="number" inputMode="numeric" min="1" step="1"
          aria-label="自訂比例高度" aria-describedby={hintId} placeholder="高" value={height}
          onChange={event => setHeight(event.target.value)}
        />
        <button type="button" className="secondary" disabled={!valid || value === ratio} onClick={() => onChange(ratio)}>
          套用比例
        </button>
      </div>
      <small id={hintId} role="status">
        {width && height && !valid ? '比例超出範圍。' : ''}左寬右高，請填正整數。範圍 1:{limit} 至 {limit}:1。
      </small>
    </div>
  );
}

function AspectRatioParameterField({ value, resolvedAspectRatio, resolution, permutation, hint, onChange }) {
  const hintId = useId();
  const { options } = MIDJOURNEY_PARAMETER_CONTRACT.controls.aspectRatio;
  const index = getMidjourneyAspectRatioOptionIndex(value);
  const custom = options[index].id !== value;
  const current = custom ? value : options[index].label;
  const followsPage = value === 'page1' || !isMidjourneyAspectRatio(value, resolution);
  let display = current;
  if (followsPage && resolvedAspectRatio) display = `${options[0].label} · ${resolvedAspectRatio}`;
  if (permutation) display = `多組比例 · ${permutation.split(',').length} 組`;
  return (
    <div className="mj-parameter-block mj-ratio-grid">
      <div className="mj-ratio-presets">
        <div className="mj-parameter-field-heading">
          <strong>畫面比例 <code>--ar</code></strong>
          <output aria-label="畫面比例（--ar）目前值">{display}</output>
        </div>
        <input
          className="mj-parameter-range" type="range" min="0" step="1"
          max={custom ? options.length : options.length - 1}
          value={custom ? options.length : index}
          aria-label="畫面比例（--ar）"
          aria-describedby={hintId}
          aria-valuetext={display}
          onChange={event => onChange(getMidjourneyAspectRatioIdByIndex(event.target.value))}
        />
        <div className="mj-parameter-range-bounds" aria-hidden="true">
          <span>{options[0].label}</span>
          <span>{custom ? value : options.at(-1).label}</span>
        </div>
        <small id={hintId}>{hint}</small>
      </div>
      <CustomAspectRatio key={value} value={custom ? value : ''} resolution={resolution} onChange={onChange} />
    </div>
  );
}

function ParameterGroup({ title, children }) {
  return (
    <details className="mj-parameter-group">
      <summary>{title}<ChevronDown size={16} aria-hidden="true" /></summary>
      <div className="mj-parameter-fields">{children}</div>
    </details>
  );
}

function Field({ label, hint, full, as: Control = 'input', ...props }) {
  const id = useId();
  const checkbox = props.type === 'checkbox';
  const className = { input: 'text-input', textarea: 'text-area' }[Control];
  const input = <Control id={id} className={checkbox ? undefined : className} aria-describedby={`${id}-hint`} {...props} />;
  return (
    <div className={full ? 'field field-full' : 'field'}>
      {checkbox ? (
        <label className="mj-parameter-check">{input}{label}</label>
      ) : (
        <>
          <label htmlFor={id}><span>{label}</span></label>
          {input}
        </>
      )}
      <small id={`${id}-hint`} role={props['aria-invalid'] ? 'status' : undefined}>{hint}</small>
    </div>
  );
}

function OptionalNumber({ hint, value, onChange, ...props }) {
  // Keep partial entries such as the first digit of a repeat count editable.
  const [draft, setDraft] = useState(null);
  return (
    <Field
      type="number" value={draft?.value ?? value} {...props}
      aria-invalid={draft?.invalid || undefined}
      hint={draft?.invalid ? `請輸入 ${props.min} 至 ${props.max} 的${props.step === 'any' ? '數值' : '整數'}。` : hint}
      onChange={event => {
        setDraft({ value: event.target.value, invalid: !event.target.validity.valid });
        onChange(event);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

function ReferenceField(props) {
  return <Field as="textarea" rows="2" spellCheck={false} {...props} />;
}

export default function MidjourneyParameterControls({ settings, onChange, resolvedAspectRatio }) {
  const presetHintId = useId();
  const { controls, presets } = MIDJOURNEY_PARAMETER_CONTRACT;
  const isV9 = settings.mjVersionId === 'v9';
  const isNiji = settings.mjVersionId === 'niji-8';
  const relax = settings.mjSpeed === 'relax';
  const resolved = resolveMidjourneyOptions(settings);
  const { warnings, editing, validImages, imageWeightMax, permutation } = resolved;
  const help = getMidjourneyParameterHelp(settings, resolved);

  function updateSetting(key, value) {
    onChange(previous => updateMidjourneyParameterDraft(previous, key, value));
  }

  function field(key) {
    return {
      name: key,
      value: settings[key] ?? '',
      onChange: event => updateSetting(key, event.target.value),
    };
  }

  return (
    <div className="control-section mj-parameter-section">
      <div className="mj-parameter-grid">
        <OptionButtons
          label="模型版本" control={controls.version} value={settings.mjVersionId}
          flag={help.versionFlag} hint={help.version}
          onChange={value => updateSetting('mjVersionId', value)}
        />
        <OptionButtons
          label="解讀模式" control={controls.rawMode} value={settings.mjRawMode}
          flag={settings.mjRawMode === 'raw' && controls.rawMode.parameter} hint={help.rawMode}
          onChange={value => updateSetting('mjRawMode', value)}
        />
        <OptionButtons
          label="輸出解析度" control={controls.resolution} value={settings.mjResolution}
          flag={help.resolutionFlag} hint={help.resolution}
          onChange={value => updateSetting('mjResolution', value)}
        />
      </div>

      <AspectRatioParameterField
        value={settings.mjAspectRatio}
        resolution={settings.mjResolution}
        resolvedAspectRatio={resolvedAspectRatio}
        permutation={permutation}
        hint={help.aspectRatio}
        onChange={value => updateSetting('mjAspectRatio', value)}
      />

      <div className="mj-parameter-block">
        <div className="mj-parameter-block-heading">
          <strong>快速預設</strong>
          <span id={presetHintId}>只調整 Raw、Stylize、Chaos 與 Weirdness</span>
        </div>
        <div className="mj-parameter-preset-grid" role="group" aria-label="Midjourney 快速預設" aria-describedby={presetHintId}>
          {Object.entries(presets).map(([presetId, preset]) => (
            <button
              key={presetId}
              type="button"
              className="secondary mj-parameter-preset"
              onClick={() => onChange(previous => applyMidjourneyParameterPreset(previous, presetId))}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mj-parameter-slider-grid">
        <NumericParameterField
          low="貼近 Prompt" high="藝術化表現" control={controls.stylize} value={settings.mjStylize}
          onChange={value => updateSetting('mjStylize', value)}
        />
        <NumericParameterField
          low="結果較一致" high="結果差異大" control={controls.chaos} value={settings.mjChaos}
          onChange={value => updateSetting('mjChaos', value)}
        />
        <NumericParameterField
          low="常規表現" high="奇特、實驗性" control={controls.weirdness} value={settings.mjWeirdness}
          onChange={value => updateSetting('mjWeirdness', value)}
        />
      </div>

      <div className="mj-parameter-fields">
        <OptionalNumber
          label="MJ Seed（--seed）" min={0} max={4294967295} placeholder="留空隨機" {...field('mjSeed')}
          hint="固定起始雜訊，留空隨機。不影響工作台抽選。"
        />
        <Field label="排除內容（--no）" hint={help.no} placeholder="text, watermark" {...field('mjNo')} />
      </div>

      {warnings.length > 0 && (
        <ul className="context-note mj-parameter-warnings" role="status">
          {warnings.map(message => <li key={message}>{message}</li>)}
        </ul>
      )}
      <ParameterGroup title={isNiji ? '平鋪' : '進階畫面設定'}>
        {isV9 && (
          <Field
            full label="Thinking 深度思考（--thinking）" hint={help.thinking}
            type="checkbox" name="mjThinking" disabled={editing} checked={settings.mjThinking ?? false}
            onChange={event => updateSetting('mjThinking', event.target.checked)}
          />
        )}
        {!isNiji && (
          <OptionalNumber label="實驗美感（--exp）" hint={help.exp} min={0} max={100} placeholder="0–100" {...field('mjExp')} />
        )}
        <Field
          as="select" label="平鋪（--tile）" hint={help.tile} disabled={editing}
          {...field('mjTile')} value={!isV9 && settings.mjTile !== 'both' ? '' : settings.mjTile ?? ''}
        >
          <option value="">關閉</option>
          <option value="both">雙向</option>
          {isV9 && <option value="x">水平（X）</option>}
          {isV9 && <option value="y">垂直（Y）</option>}
        </Field>
      </ParameterGroup>

      <ParameterGroup title="參考圖與編輯">
        <ReferenceField
          label="圖片參考網址" placeholder="多個網址以空格分隔" {...field('mjImageUrls')}
          hint="參考圖片的構圖與內容。多個網址用空格分隔。"
        />
        <OptionalNumber
          label="圖片權重（--iw）" min={0} max={imageWeightMax} step="any" placeholder={'0–' + imageWeightMax}
          hint={help.imageWeight}
          disabled={!validImages} {...field('mjImageWeight')}
        />
        <ReferenceField
          full label="編輯圖片網址（--edit）" hint={help.edit}
          placeholder={isNiji ? '角色圖、場景圖' : '多個網址以空格分隔'}
          {...field('mjEditUrls')}
        />
      </ParameterGroup>

      <ParameterGroup title="風格參考與個人化">
        <ReferenceField
          label="風格參考（--sref）" placeholder="12345::2 random"
          hint="風格代碼、圖片網址或 random 用空格分隔。個別權重可寫成 12345::2。" {...field('mjStyleRefs')}
        />
        <OptionalNumber
          label="風格權重（--sw）" min={0} max={1000} placeholder="0–1000"
          hint={settings.mjStyleRefs?.trim() ? help.styleWeight : '填入風格參考後可調整整組強度，預設 100。'}
          disabled={!settings.mjStyleRefs?.trim()} {...field('mjStyleWeight')}
        />
        <Field
          full label="個人設定與 Moodboard（--p）" spellCheck={false} placeholder="代碼以空格分隔"
          hint="填入 default 套用帳號預設，或用空格分隔多組代碼。調整 Stylize 可控制強度。" {...field('mjProfile')}
        />
      </ParameterGroup>

      <ParameterGroup title="送出與批次設定">
        <Field as="select" label="使用平台" hint="依貼上 Prompt 的平台調整可用選項。" {...field('mjTarget')}>
          <option value="">通用／Discord</option>
          <option value="web">Midjourney 網頁版</option>
        </Field>
        {!isNiji && (
          <Field
            label="草稿（--draft）" hint={help.draft}
            type="checkbox" name="mjDraft" disabled={editing || (!isV9 && settings.mjTarget !== 'web')}
            checked={settings.mjDraft ?? false}
            onChange={event => updateSetting('mjDraft', event.target.checked)}
          />
        )}
        <Field as="select" label="生成速度" hint="Fast（--fast）可批次生成，Relax（--relax）會暫停批次。" {...field('mjSpeed')}>
          <option value="">沿用帳號設定</option>
          <option value="fast">Fast</option>
          <option value="relax">Relax</option>
        </Field>
        <Field as="select" label="作品可見性" hint="公開使用 --public，隱私使用 --stealth。" {...field('mjPrivacy')}>
          <option value="">沿用帳號設定</option>
          <option value="public">公開（Public）</option>
          <option value="stealth">隱私（Stealth，限 Pro／Mega）</option>
        </Field>
        <OptionalNumber
          label="重複組數（--repeat）" min={2} max={40} placeholder="2–40" disabled={relax} {...field('mjRepeat')}
          hint={help.repeat}
        />
        <Field
          label="比較多組比例" hint={help.ratios} placeholder="3:4 4:5 9:16"
          disabled={relax || Boolean(settings.mjRepeat)} {...field('mjRatios')}
        />
        <small className="field-full">
          重複與比例比較擇一，每組單獨計費。請使用 Fast，Basic 最多 4 組、Standard 10 組、Pro／Mega 40 組。
        </small>
      </ParameterGroup>
    </div>
  );
}
