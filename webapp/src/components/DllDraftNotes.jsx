import { useRef, useState } from 'react';
import PromptNotes from './PromptNotes.jsx';
import '../features/page1/page1.css';

export default function DllDraftNotes({ appendix, onChange }) {
  const [message, setMessage] = useState('');
  const editor = useRef(null);
  async function copy(label, text) {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(label);
    } catch {
      setMessage('複製失敗，請手動複製筆記。');
    }
  }

  return (
    <details className="dll-draft-notes">
      <summary>筆記與附加{appendix.active && ' · 已套用自訂附加'}</summary>
      <div className="page1-appendix-and-notes">
        <div className="page1-appendix-toolbar">
          <div className="page1-appendix-heading">
            <label htmlFor="dll-appendix">自訂附加</label>
            <button type="button" className="secondary danger page1-appendix-clear"
              disabled={!appendix.note} onClick={() => onChange('')}>清除附加</button>
          </div>
          <textarea ref={editor} className="text-input" id="dll-appendix" rows={4}
            placeholder="僅套用到本次 DLL 草稿" value={appendix.note}
            disabled={!appendix.base.trim()} onChange={event => onChange(event.target.value)} />
          <small>直接修改上方 Prompt 的附加段落，該段會併入正文。</small>
        </div>
        <PromptNotes editorId="dll-note-text" customText={appendix.note} canApply={Boolean(appendix.base.trim())}
          onCopy={copy} onApply={({ customText }) => {
            onChange(customText);
            editor.current?.focus();
          }} />
      </div>
      <span role="status">{message}</span>
    </details>
  );
}
