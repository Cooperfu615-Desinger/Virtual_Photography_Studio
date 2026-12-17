import { useState } from 'react';
import { presentOutputs } from '../features/page1/page1OutputPresentation.js';
import { WRITING_VERSIONS } from '../lib/promptWritingVersions.js';
import PromptPreviewCard from './PromptPreviewCard';
import './page1GenerationOutputs.css';

export default function Page1GenerationOutputs({ cards, writingVersions, changeWritingVersion, onCopy }) {
  const [selectedId, setSelectedId] = useState('gpt');
  const { available, selected } = presentOutputs(cards, selectedId);
  if (selectedId !== selected?.id) setSelectedId(selected?.id);

  return (
    <div className="output-reader">
      <div className="output-switch" role="group" aria-label="Prompt 輸出類型">
        {available.map(({ id, title, row }) => (
          <button key={id} type="button" className="secondary" style={{ gridRow: row }}
            aria-pressed={id === selectedId} onClick={() => setSelectedId(id)}>
            {title}
          </button>
        ))}
      </div>
      {selected ? (
        <PromptPreviewCard key={selected.id} {...selected}
          writingOptions={WRITING_VERSIONS[selected.id]}
          writingVersion={writingVersions[selected.id]}
          onWritingChange={value => changeWritingVersion(selected.id, value)}
          onCopy={text => onCopy(selected.copyLabel, text)}
        />
      ) : <p role="status">尚無可預覽的 Prompt</p>}
    </div>
  );
}
