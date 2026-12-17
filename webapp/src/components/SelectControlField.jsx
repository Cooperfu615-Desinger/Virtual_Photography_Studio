import { useId } from 'react';
import HairAtlas from './HairAtlas.jsx';
import { Copy } from 'lucide-react';
import { getCameraControlDisplayLabel } from '../lib/page1CameraLabels.js';
import { isRetiredOuterwear } from '../lib/engine/outerwearModel.js';

function getSelectedPromptText(control, value) {
  if (Array.isArray(value)) {
    const selectedOptions = control.options.filter((option) => value.includes(option.id) && option.zh !== '全無');
    return selectedOptions.map((option) => option.en).filter(Boolean).join(', ');
  }

  if (!value) return '';
  const selectedOption = control.options.find((option) => option.id === value);
  if (!selectedOption || selectedOption.zh === '全無' || selectedOption.zh === '無額外表情') return '';
  return selectedOption.en || '';
}

function isMutedSelectValue(control, value) {
  if (Array.isArray(value)) return value.length === 0;
  if (!value) return true;
  const selected = control.options.find((option) => option.id === value);
  return selected?.zh === '全無' || selected?.zh === '無額外表情';
}

export default function SelectControlField({ control, value, onChange, onCopy, disabled = false }) {
  const selectId = useId();
  const copyText = getSelectedPromptText(control, value);
  const isCopyDisabled = disabled || !copyText;

  return (
    <div className={`field ${disabled ? 'field-disabled' : ''}`}>
      <div className="field-heading-row">
        <span><label htmlFor={selectId}>{control.displayLabel || control.label}</label></span>
        <button
          type="button"
          className="icon-btn control-copy-icon-btn"
          disabled={isCopyDisabled}
          onClick={() => onCopy(copyText)}
          title={`Copy ${control.label} prompt`}
          aria-label={`Copy ${control.label} prompt`}
        >
          <Copy size={14} />
        </button>
      </div>
      <div className="field-control-row">
        <select
          id={selectId}
          aria-label={control.label}
          aria-describedby={control.helpText ? `${control.key}-help` : undefined}
          disabled={disabled}
          className={isMutedSelectValue(control, value) ? 'select-muted' : ''}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {!control.required && !control.suppressDefaultRandomOption ? <option value="">隨機</option> : null}
          {control.options.filter(option => !isRetiredOuterwear(option) || option.id === value).map((option) => (
            <option key={option.id} value={option.id} disabled={option.disabled || isRetiredOuterwear(option)}>
              {getCameraControlDisplayLabel(control.key, option)}
            </option>
          ))}
        </select>
      </div>
      {['hairstyleId', 'hairstyleAId', 'hairstyleBId'].includes(control.key) && (
        <HairAtlas control={control} value={value} disabled={disabled} onChange={onChange} />
      )}
      {control.helpText ? <small id={`${control.key}-help`} className="field-help">{control.helpText}</small> : null}
    </div>
  );
}
