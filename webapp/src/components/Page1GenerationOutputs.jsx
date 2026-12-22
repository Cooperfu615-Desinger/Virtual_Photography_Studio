import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { presentOutputs } from '../features/page1/page1OutputPresentation.js';
import { WRITING_VERSIONS } from '../lib/promptWritingVersions.js';
import { copyTextToClipboard } from '../lib/clipboard.js';
import './page1GenerationOutputs.css';

function outputLabel(title) {
  if (title === 'NanoBanana') return <>Nano<wbr />Banana</>;
  if (title === 'Midjourney') return <>Mid<wbr />journey</>;
  return title;
}

export default function Page1GenerationOutputs({ selectedId, setSelectedId, children, summary, generation, cards, writingVersions, changeWritingVersion }) {
  const positions=useMemo(()=>({generation,scroll:new Map()}),[generation]);
  const { available, selected } = presentOutputs(cards, selectedId);

  const [feedback, setFeedback] = useState(null);
  async function copy() {
    try {
      await copyTextToClipboard(selected?.value);
      setFeedback({ text: selected?.value, message: '已複製 ' + selected?.title });
    } catch {
      setFeedback({ text: selected?.value, message: '複製失敗，請在預覽中手動選取文字複製。' });
    }
  }
  const result = <span role="status">{feedback && feedback.text === selected?.value && feedback.message}</span>;
  return (
    <div className="output-reader">
      <div className="v6-output-header">
        <div><div className="control-section-title">Generation Outputs</div>
          <small>{selected?.title} {result}</small>
        </div>
        <button type="button" className="primary-copy-btn" disabled={!selected} onClick={copy}>複製 Prompt</button>
      </div>
      {children}
      <div className="output-switch" role="group" aria-label="Prompt 輸出類型">
        {available.map(({ id, title }) => (
          <button key={id} type="button" className="secondary"
            aria-pressed={id === selected?.id} onClick={() => setSelectedId(id)}>
            {outputLabel(title)}
          </button>
        ))}
      </div>
      <details className="output-summary">
        <summary>生成摘要</summary>
        <div className="prompt-preview-summary-box">{summary || '尚未形成明確選項。'}</div>
      </details>
      {selected ? (
        <Reader positions={positions} key={selected.id} card={selected} version={writingVersions[selected.id]}
          changeVersion={value => changeWritingVersion(selected.id, value)} />
      ) : <div role="status">尚無可預覽的 Prompt
        </div>}
    </div>
  );
}

function Reader({ positions, card, version, changeVersion }) {

  const options = WRITING_VERSIONS[card.id];

  const preview = useRef(null);
  useLayoutEffect(() => {
    const node=preview.current;
    node.scrollTop=positions.scroll.get(card.id)||0;
    return ()=>{positions.scroll.set(card.id,node.scrollTop)};
  },[card.id,positions]);

  return (
    <article className="output-sheet">
      {options && <div className="output-controls">
        <strong>{card.title}</strong>
        <select className="text-input" aria-label={card.title + ' 寫法'} value={version}
          onChange={event => changeVersion(event.target.value)}>
          {options.map(([id, name]) => <option key={id} value={id}>V{id} · {name}</option>)}
        </select>
      </div>}
      <textarea ref={preview} className="prompt-preview-textarea" readOnly aria-label={card.title + ' 預覽'} value={card.value} />
    </article>
  );
}
