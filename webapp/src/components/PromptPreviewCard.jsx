import { ChevronDown, Copy } from 'lucide-react';
import '../styles/generation.css';

export default function PromptPreviewCard({
  title,
  description = '',
  value = '',
  placeholder = '',
  onCopy,
  writingOptions, writingVersion, onWritingChange,
  fullWidth = false,
  variant = 'prompt',
}) {
  const hasValue = Boolean(value);
  const canCopy = typeof onCopy === 'function';
  const cardClass = [
    'prompt-preview-card',
    variant === 'summary' ? 'prompt-preview-summary-card' : '',
    fullWidth ? 'prompt-preview-card-wide' : '',
  ].filter(Boolean).join(' ');

  return (
    <article className={cardClass}>
      <div className="prompt-preview-card-header">
        <div className="prompt-preview-card-title-stack">
          <h3>{writingOptions ? (
            <label className="prompt-writing-title">
              {title} · {writingOptions.find(([id]) => id === writingVersion)?.[1]}
              <ChevronDown size={15} aria-hidden="true" />
              <select aria-label={`${title} 寫法`} value={writingVersion}
                onChange={event => onWritingChange(event.target.value)}>
                {writingOptions.map(([id, name]) => <option key={id} value={id}>V{id} · {name}</option>)}
              </select>
            </label>
          ) : title}</h3>
        </div>
        {canCopy ? (
          <button
            className="icon-btn prompt-preview-copy-btn"
            type="button"
            disabled={!hasValue}
            onClick={() => onCopy(value)}
            title={`Copy ${title}`}
            aria-label={`Copy ${title}`}
          >
            <Copy size={18} strokeWidth={1.8} />
          </button>
        ) : null}
      </div>

      {variant === 'summary' ? (
        <div className="prompt-preview-summary-box">
          {value || placeholder}
        </div>
      ) : (
        <textarea
          className="text-input page2-prompt-textarea prompt-preview-textarea"
          value={value}
          readOnly
          placeholder={placeholder}
        />
      )}

      {description ? <p className="prompt-preview-description">{description}</p> : null}
    </article>
  );
}
