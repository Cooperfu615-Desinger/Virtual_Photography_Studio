import { Pause, Play } from 'lucide-react';
import { useState } from 'react';
import GenerationAccessNotice from './GenerationAccessNotice.jsx';
import { taskSummary } from './generationUi.js';
import { dllWorkspace } from '../lib/dllWorkspaceRuntime.js';
import { DLL_TASK_LABELS, taskNeedsAttention } from '../lib/dllWorkspaceController.js';

// Waiting and unfinished tasks only. Finished pictures live in the gallery.
export default function DllTaskList({ state, tasks, pending, blocked, open, onOpen, onKeys, onShow, run, regionRef }) {
  const [limit, setLimit] = useState(20);
  if (!tasks.length && !pending) return null;
  const waiting = tasks.some(task => task.status === 'waiting');
  const needsReview = Boolean(pending || tasks.some(taskNeedsAttention));
  return <details className="dll-tasks" aria-label="任務清單" ref={regionRef} open={open} onToggle={event => onOpen(event.currentTarget.open)}>
    <summary><strong role="status">{taskSummary(tasks) || '有任務尚待查詢'}</strong><span>{open ? '收合' : '查看'}</span></summary>
    {open && <>
      <div className="dll-row">
        <button type="button" className="secondary" disabled={!waiting || state.busy || Boolean(blocked) || needsReview} onClick={() => run(dllWorkspace.start)}><Play size={14} />開始清單</button>
        <button type="button" className="secondary" disabled={!state.busy || state.paused} onClick={dllWorkspace.pause}><Pause size={14} />暫停清單</button>
      </div>
      {blocked && <GenerationAccessNotice access={blocked} onKeys={onKeys} />}
      {needsReview && !state.busy && <p className="dll-help">請先查詢待確認的任務，再開始清單。</p>}
      <p className="dll-help">依序執行；暫停只停止下一筆。重新開啟後，待生成清單需手動開始。</p>
      {pending && <button type="button" className="secondary" disabled={state.busy || Boolean(pending.uid && pending.uid !== state.owner)} onClick={() => run(() => dllWorkspace.recoverLegacy(pending))}>查詢上次 Comfy 任務</button>}
      {tasks.slice(0, limit).map(task => <div className="dll-task-row" key={task.id}>
        <button type="button" className="dll-text-button" onClick={() => onShow(task)}>{task.snapshot.kind === 'upscale' ? '圖片提升解析度' : task.snapshot.sourceLabel || '自訂 Prompt'}</button>
        <span>{DLL_TASK_LABELS[task.status] || task.status}{task.sequenceIndex ? ` · 第 ${task.sequenceIndex} 張` : ''}{task.queuePosition != null ? ` · 排隊 ${task.queuePosition}` : ''}</span>
        <div className="dll-row">
          {taskNeedsAttention(task) && <button type="button" className="secondary" disabled={state.busy} onClick={() => run(() => dllWorkspace.resume(task.id))}>查詢</button>}
          {task.status === 'uncertain' && !state.busy && !pending && <button type="button" className="secondary" onClick={() => { if (window.confirm('請先在供應商確認這筆任務已結束。結束本機追蹤不會取消雲端作業，也不會重新提交。確定已核對？')) run(() => dllWorkspace.acknowledge(task.id)); }}>已核對並結束追蹤</button>}
          <button type="button" className="secondary" onClick={() => run(() => dllWorkspace.cancel(task.id))}>{task.status === 'waiting' ? '移除待生成' : '請求取消'}</button>
        </div>
      </div>)}
      {tasks.length > limit && <button type="button" className="secondary" onClick={() => setLimit(value => value + 20)}>顯示更多任務</button>}
    </>}
  </details>;
}
