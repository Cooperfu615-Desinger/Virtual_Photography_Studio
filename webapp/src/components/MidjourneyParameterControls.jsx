import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  MIDJOURNEY_PARAMETER_CONTRACT,
  isMidjourneyAspectRatio,
} from '../lib/engine/midjourneyParameterContract.js';
import { resolveMidjourneyOptions } from '../lib/engine/midjourneyAdvanced.js';
import {
  applyMidjourneyParameterPreset,
  getMidjourneyAspectRatioIdByIndex,
  getMidjourneyAspectRatioOptionIndex,
  updateMidjourneyParameterDraft,
} from '../features/page1/midjourneyParameterUi.js';

function OptionButtons({ label, control, value, onChange }) {
  return (
    <div className="mj-parameter-block">
      <div className="mj-parameter-block-heading"><strong>{label}</strong></div>
      <div className="mj-parameter-option-row" role="group" aria-label={`Midjourney ${label}`}>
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
    </div>
  );
}

function NumericParameterField({ label, control, value, onChange }) {
  const input = {
    min: control.min,
    max: control.max,
    step: 1,
    value,
    onChange: (event) => onChange(event.target.value),
  };
  return (
    <div className="mj-parameter-numeric-field">
      <div className="mj-parameter-field-heading">
        <strong>{label}</strong>
        <input
          className="text-input mj-parameter-number-input"
          type="number"
          aria-label={`${label} 數值`}
          {...input}
        />
      </div>
      <input className="mj-parameter-range" type="range" aria-label={label} {...input} />
      <div className="mj-parameter-range-bounds" aria-hidden="true">
        <span>{control.min}</span>
        <span>{control.max}</span>
      </div>
    </div>
  );
}

function CustomAspectRatio({ value, resolution, onChange }) {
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
          aria-label="自訂比例寬度" placeholder="寬" value={width}
          onChange={event => setWidth(event.target.value)}
        />
        <span>∶</span>
        <input
          className="text-input" type="number" inputMode="numeric" min="1" step="1"
          aria-label="自訂比例高度" placeholder="高" value={height}
          onChange={event => setHeight(event.target.value)}
        />
        <button type="button" className="secondary" disabled={!valid || value === ratio} onClick={() => onChange(ratio)}>
          套用比例
        </button>
      </div>
      <span role="status">
        {width && height && !valid ? '比例超出範圍。' : ''}寬高請填正整數，範圍 1:{limit} 至 {limit}:1
      </span>
    </div>
  );
}

function AspectRatioParameterField({ value, resolvedAspectRatio, resolution, permutation, onChange }) {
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
          <strong>畫面比例</strong>
          <output aria-label="畫面比例（--ar）目前值">{display}</output>
        </div>
        <input
          className="mj-parameter-range" type="range" min="0" step="1"
          max={custom ? options.length : options.length - 1}
          value={custom ? options.length : index}
          aria-label="畫面比例（--ar）"
          aria-valuetext={display}
          onChange={event => onChange(getMidjourneyAspectRatioIdByIndex(event.target.value))}
        />
        <div className="mj-parameter-range-bounds" aria-hidden="true">
          <span>{options[0].label}</span>
          <span>{custom ? value : options.at(-1).label}</span>
        </div>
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

function OptionalNumber({ label, value, onChange, ...props }) {
  // Keep partial entries such as the first digit of a repeat count editable.
  const [draft, setDraft] = useState(null);
  return (
    <label className="field">
      <span>{label}</span>
      <input
        className="text-input" type="number" value={draft?.value ?? value} {...props}
        aria-invalid={draft?.invalid || undefined}
        onChange={event => {
          setDraft({ value: event.target.value, invalid: !event.target.validity.valid });
          onChange(event);
        }}
        onBlur={() => setDraft(null)}
      />
      {draft?.invalid && <small role="status">請輸入 {props.min} 至 {props.max} 的{props.step === 'any' ? '數值' : '整數'}。</small>}
    </label>
  );
}

function ReferenceField({ label, hint, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea className="text-area" rows="2" spellCheck={false} {...props} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export default function MidjourneyParameterControls({ settings, onChange, resolvedAspectRatio }) {
  const { controls, parameterHelp, presets } = MIDJOURNEY_PARAMETER_CONTRACT;
  const isV9 = settings.mjVersionId === 'v9';
  const isNiji = settings.mjVersionId === 'niji-8';
  const relax = settings.mjSpeed === 'relax';
  const { warnings, editing, validImages, imageWeightMax, permutation } = resolveMidjourneyOptions(settings);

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
          onChange={value => updateSetting('mjVersionId', value)}
        />
        <OptionButtons
          label="解讀模式" control={controls.rawMode} value={settings.mjRawMode}
          onChange={value => updateSetting('mjRawMode', value)}
        />
        <OptionButtons
          label="輸出解析度" control={controls.resolution} value={settings.mjResolution}
          onChange={value => updateSetting('mjResolution', value)}
        />
      </div>

      <AspectRatioParameterField
        value={settings.mjAspectRatio}
        resolution={settings.mjResolution}
        resolvedAspectRatio={resolvedAspectRatio}
        permutation={permutation}
        onChange={value => updateSetting('mjAspectRatio', value)}
      />

      <div className="mj-parameter-block">
        <div className="mj-parameter-block-heading">
          <strong>快速預設</strong>
          <span>只調整 Raw、Stylize、Chaos 與 Weirdness</span>
        </div>
        <div className="mj-parameter-preset-grid" role="group" aria-label="Midjourney 快速預設">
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
          label="Stylize" control={controls.stylize} value={settings.mjStylize}
          onChange={value => updateSetting('mjStylize', value)}
        />
        <NumericParameterField
          label="Chaos" control={controls.chaos} value={settings.mjChaos}
          onChange={value => updateSetting('mjChaos', value)}
        />
        <NumericParameterField
          label="Weirdness" control={controls.weirdness} value={settings.mjWeirdness}
          onChange={value => updateSetting('mjWeirdness', value)}
        />
      </div>

      <div className="mj-parameter-fields">
        <OptionalNumber
          label="MJ Seed（--seed）" min={0} max={4294967295} placeholder="留空隨機" {...field('mjSeed')}
        />
        <label className="field">
          <span>排除內容（--no）</span>
          <input className="text-input" placeholder="text, watermark" {...field('mjNo')} />
        </label>
      </div>

      {warnings.length > 0 && (
        <ul className="context-note mj-parameter-warnings" role="status">
          {warnings.map(message => <li key={message}>{message}</li>)}
        </ul>
      )}
      <ParameterGroup title={isNiji ? '平鋪' : '進階畫面設定'}>
        {isV9 && (
          <label className="mj-parameter-check field-full">
            <input
              type="checkbox" name="mjThinking" disabled={editing} checked={settings.mjThinking ?? false}
              onChange={event => updateSetting('mjThinking', event.target.checked)}
            />
            Thinking 深度思考（--thinking）
          </label>
        )}
        {!isNiji && (
          <OptionalNumber label="實驗美感（--exp）" min={0} max={100} placeholder="0–100" {...field('mjExp')} />
        )}
        <label className="field">
          <span>平鋪（--tile）</span>
          <select disabled={editing} {...field('mjTile')} value={!isV9 && settings.mjTile !== 'both' ? '' : settings.mjTile ?? ''}>
            <option value="">關閉</option>
            <option value="both">雙向</option>
            {isV9 && <option value="x">水平（X）</option>}
            {isV9 && <option value="y">垂直（Y）</option>}
          </select>
        </label>
      </ParameterGroup>

      <ParameterGroup title="參考圖與編輯">
        <ReferenceField
          label="圖片參考網址" placeholder="多個網址以空格分隔" {...field('mjImageUrls')}
        />
        <OptionalNumber
          label="圖片權重（--iw）" min={0} max={imageWeightMax} step="any" placeholder={'0–' + imageWeightMax}
          disabled={!validImages} {...field('mjImageWeight')}
        />
        <div className="field-full">
          <ReferenceField
            label="編輯圖片網址（--edit）"
            placeholder={isNiji ? '角色圖、場景圖，最多 2 個網址' : '最多 4 個網址，以空格分隔'}
            hint={isV9 ? '填入即使用 V8.2 編輯模型，暫停 Thinking、平鋪與草稿。' : '填入即啟用編輯模型。'}
            {...field('mjEditUrls')}
          />
        </div>
      </ParameterGroup>

      <ParameterGroup title="風格參考與個人化">
        <ReferenceField
          label="風格參考（--sref）" placeholder="風格代碼、圖片網址或 random"
          hint="多組以空格分隔，個別權重可寫成 12345::2。" {...field('mjStyleRefs')}
        />
        <OptionalNumber
          label="風格權重（--sw）" min={0} max={1000} placeholder="0–1000"
          disabled={!settings.mjStyleRefs?.trim()} {...field('mjStyleWeight')}
        />
        <label className="field field-full">
          <span>個人設定與 Moodboard（--p）</span>
          <input className="text-input" spellCheck={false} placeholder="代碼以空格分隔" {...field('mjProfile')} />
          <small>填入 default 可套用帳號預設，調整 Stylize 控制強度。</small>
        </label>
      </ParameterGroup>

      <ParameterGroup title="送出與批次設定">
        <label className="field">
          <span>使用平台</span>
          <select {...field('mjTarget')}>
            <option value="">通用／Discord</option>
            <option value="web">Midjourney 網頁版</option>
          </select>
        </label>
        {!isNiji && (
          <label className="mj-parameter-check">
            <input
              type="checkbox" name="mjDraft" disabled={editing || (!isV9 && settings.mjTarget !== 'web')}
              checked={settings.mjDraft ?? false}
              onChange={event => updateSetting('mjDraft', event.target.checked)}
            />
            草稿（--draft）{!isV9 && '僅限網頁版'}
          </label>
        )}
        <label className="field">
          <span>生成速度</span>
          <select {...field('mjSpeed')}>
            <option value="">沿用帳號設定</option>
            <option value="fast">Fast</option>
            <option value="relax">Relax</option>
          </select>
        </label>
        <label className="field">
          <span>作品可見性</span>
          <select {...field('mjPrivacy')}>
            <option value="">沿用帳號設定</option>
            <option value="public">公開（Public）</option>
            <option value="stealth">隱私（Stealth，限 Pro／Mega）</option>
          </select>
        </label>
        <OptionalNumber
          label="重複組數（--repeat）" min={2} max={40} placeholder="2–40" disabled={relax} {...field('mjRepeat')}
        />
        <label className="field">
          <span>比較多組比例</span>
          <input
            className="text-input" placeholder="3:4 4:5 9:16" disabled={relax || Boolean(settings.mjRepeat)}
            {...field('mjRatios')}
          />
        </label>
        <small className="field-full">
          重複與比例比較擇一，每組單獨計費。請使用 Fast，Basic 最多 4 組、Standard 10 組、Pro／Mega 40 組。
        </small>
      </ParameterGroup>
      <ParameterGroup title="參數說明">
        <ul className="mj-parameter-tail-help field-full">
          {parameterHelp.map(help => (
            <li key={help.parameter}>
              <code>{help.parameter}</code>
              <strong>{help.label}</strong>
              <span>{help.description}</span>
            </li>
          ))}
        </ul>
      </ParameterGroup>
    </div>
  );
}
