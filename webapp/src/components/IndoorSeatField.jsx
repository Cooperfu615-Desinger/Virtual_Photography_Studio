import { Check } from 'lucide-react';
import { useId } from 'react';

export default function IndoorSeatField({ model, onChange, label = '坐在哪裡' }) {
  const groupName = useId();
  if (!model) return null;
  const choice = model.mode === 'choice' || Boolean(model.extraSeat);
  const options = choice ? [
    { id: '', label: model.mode === 'ground' ? model.groundLabel : '未指定' },
    ...(model.options || []),
    ...(model.extraSeat ? [model.extraSeat] : []),
  ] : [];
  return <fieldset className="indoor-seat-field" aria-label={label}>
    <div className="indoor-seat-heading">
      <strong>{label}</strong>
      {model.action && <small>指定動作：{model.action.zh}</small>}
    </div>
    {choice ? <div className="indoor-seat-options">
      {options.map(({ id, label }) => <label key={id}>
        <input type="radio" name={groupName} checked={id === model.selectedId} onChange={() => onChange(id)} />
        <span>{id === model.selectedId && <Check size={15} aria-hidden="true" />}{label}</span>
      </label>)}
    </div> : <p>{model.mode === 'pending' ? '選擇坐姿後可指定坐在哪裡。'
      : model.bedOnly ? '此動作需要地面；目前場景為床面，可更換場景或坐姿。'
      : '此動作坐在' + model.groundLabel + '上。'}</p>}
  </fieldset>;
}
