import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { presentOutputs } from '../features/page1/page1OutputPresentation.js';
import { WRITING_VERSIONS } from '../lib/promptWritingVersions.js';
import StudioDialog from './StudioDialog';
import { copyTextToClipboard } from '../lib/clipboard.js';
import './page1GenerationOutputs.css';

function outputLabel(title) {
  if (title === 'NanoBanana') return <>Nano<wbr />Banana</>;
  if (title === 'Midjourney') return <>Mid<wbr />journey</>;
  return title;
}

export default function Page1GenerationOutputs({ selectedId, setSelectedId, send, generation, cards, writingVersions, changeWritingVersion, status }) {
  const positions=useMemo(()=>({generation,scroll:new Map()}),[generation]);
  const { available, selected } = presentOutputs(cards, selectedId);


  return (
    <div className="output-reader">
      <div className="output-switch" role="group" aria-label="Prompt 輸出類型">
        {available.map(({ id, title }) => (
          <button key={id} type="button" className="secondary"
            aria-pressed={id === selected?.id} onClick={() => setSelectedId(id)}>
            {outputLabel(title)}
          </button>
        ))}
      </div>
      {selected ? (
        <Reader send={send} positions={positions} key={selected.id} card={selected} version={writingVersions[selected.id]}
          changeVersion={value => changeWritingVersion(selected.id, value)} status={status} />
      ) : <div role="status">尚無可預覽的 Prompt <button type="button" disabled>複製 Prompt</button>
        </div>}
    </div>
  );
}

function Reader({ send, positions, card, version, changeVersion, status }) {
  const [expanded, setExpanded] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const options = WRITING_VERSIONS[card.id];

  const preview = useRef(null);
  useLayoutEffect(() => {
    const node=preview.current;
    node.scrollTop=positions.scroll.get(card.id)||0;
    return ()=>{positions.scroll.set(card.id,node.scrollTop)};
  },[card.id,positions]);

  async function copy() {
    try {
      await copyTextToClipboard(card.value);
      setFeedback({ text: card.value, message: '已複製 ' + card.title });
    } catch {
      setFeedback({ text: card.value, message: '複製失敗，請在預覽中手動選取文字複製。' });
    }
  }
  const result = <span role="status">{feedback?.text === card.value && feedback.message}</span>;
  return (
    <article className="output-sheet">
      <div className="output-controls">
        <strong>{card.title}</strong>
        {options && <select className="text-input" aria-label={card.title + ' 寫法'} value={version}
          onChange={event => changeVersion(event.target.value)}>
          {options.map(([id, name]) => <option key={id} value={id}>V{id} · {name}</option>)}
        </select>}
      </div>
      <div className="output-controls v5-reader-actions">
        <button type="button" className="secondary" onClick={() => setExpanded(true)}>放大閱讀</button>
        <button type="button" className="primary-copy-btn" onClick={copy}>複製 Prompt</button>
        <button type="button" className="secondary" onClick={()=>send(card.id)}>帶入生成 →</button>
      </div>
      {status && <p className="studio-source-hint">{status}</p>}
      <textarea ref={preview} className="prompt-preview-textarea" readOnly aria-label={card.title + ' 預覽'} value={card.value} />
      <div className="output-controls">
        {!expanded && result}
      </div>
      {expanded && (
        <StudioDialog className="output-dialog" label={card.title + ' 完整預覽'} onClose={() => setExpanded(false)}>
          <div className="output-controls">
            <strong>{card.title}</strong>
            <button type="button" onClick={copy}>複製全文</button>
            <button type="button" className="secondary" data-initial-focus onClick={() => setExpanded(false)}>關閉</button>
          </div>
          {result}
          <textarea readOnly aria-label="完整 Prompt" value={card.value} />
        </StudioDialog>
      )}
    </article>
  );
}
