import { useRef, useSyncExternalStore } from 'react';
import { ArrowLeft, Check, Copy, Plus } from 'lucide-react';
import { createPromptNotesStore, MAX_PROMPT_NOTES, noteAppendixPatch } from '../features/page1/promptNotes.js';

const notebook = createPromptNotesStore();

export default function PromptNotes({ customText, canApply, onApply, onCopy, editorId = 'page1-note-text' }) {
  const { notes, activeIndex, saveFailed } = useSyncExternalStore(notebook.subscribe, notebook.getSnapshot);
  const editor = useRef(null);
  const text = notes[activeIndex];

  function applyNote() {
    const patch = noteAppendixPatch(text, customText, () =>
      window.confirm(`自訂攝影備註已有內容。要用「筆記 ${activeIndex + 1}」取代原本的文字嗎？`));
    if (patch) onApply(patch);
  }

  return (
    <section className="page1-notes" aria-label="筆記">
      <div className="page1-appendix-heading">
        <strong>筆記 {notes.length}/{MAX_PROMPT_NOTES}</strong>
        {saveFailed ? (
          <span className="page1-notes-error" role="alert">儲存失敗，請先複製備份</span>
        ) : (
          <span className="page1-notes-saved" role="status">
            <Check size={14} aria-hidden="true" />本機自動儲存
          </span>
        )}
      </div>
      <div className="page1-notes-switcher" role="group" aria-label="切換筆記">
        {notes.map((_, index) => (
          <button
            type="button" className="secondary" key={index}
            aria-pressed={index === activeIndex} onClick={() => notebook.select(index)}
          >筆記 {index + 1}</button>
        ))}
        {notes.length < MAX_PROMPT_NOTES && (
          <button
            type="button" className="secondary page1-notes-add"
            onClick={() => {
              notebook.add();
              editor.current?.focus();
            }}
          >
            <Plus size={15} aria-hidden="true" />新增
          </button>
        )}
      </div>
      <div className="page1-notes-actions">
        <label htmlFor={editorId}>筆記內容</label>
        <button
          type="button" className="page1-notes-copy" aria-label="複製筆記" title="複製筆記"
          disabled={!text} onClick={() => onCopy('已複製筆記', text)}
        >
          <Copy size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button type="button" className="secondary page1-notes-apply" disabled={!canApply || !text.trim()} onClick={applyNote}>
          <ArrowLeft size={15} aria-hidden="true" />帶入附加
        </button>
      </div>
      <textarea
        id={editorId} className="text-input" rows={4} ref={editor} value={text}
        placeholder="記錄想法或常用文字。按「帶入附加」才會套用到 Prompt。"
        onChange={event => notebook.edit(event.target.value)}
      />
    </section>
  );
}
