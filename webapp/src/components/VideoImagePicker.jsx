import { useCallback, useEffect, useRef, useState } from 'react';
import DllDialog from './DllDialog.jsx';
import DllHistoryPreview from './DllHistoryPreview.jsx';
import { dllWorkspace } from '../lib/dllWorkspaceRuntime.js';
import { readVideoImage } from './videoImageSource.js';
import '../styles/dllWorkspace.css';

const PAGE_SIZE = 6;

export default function VideoImagePicker({ choices, onChoose, onCancel }) {
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState('');
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const sequence = useRef(0);
  const last = Math.max(0, Math.ceil(choices.length / PAGE_SIZE) - 1);
  const current = Math.min(page, last);
  const visible = choices.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const chosen = visible.find(item => item.key === selected);
  useEffect(() => () => { sequence.current++; }, []);
  const close = useCallback(() => {
    sequence.current++;
    onCancel();
  }, [onCancel]);
  const choose = async () => {
    if (!chosen || reading) return;
    const stamp = ++sequence.current;
    setError('');
    setReading(true);
    try {
      const source = await readVideoImage(chosen, dllWorkspace);
      if (stamp === sequence.current) onChoose(source, chosen.task.owner);
    } catch (e) {
      if (stamp === sequence.current) setError(e.message);
    } finally {
      if (stamp === sequence.current) setReading(false);
    }
  };
  return <DllDialog label="選擇 DLL 圖片" onClose={close}>
    <div className="video-image-picker">
      <h2>選擇 DLL 圖片</h2>
      <p>帶入圖片會保留動作、運鏡與模型設定。</p>
      {!choices.length && <p role="status">目前沒有可選圖片，請返回影片設定上傳圖片。</p>}
      <div className="video-image-choices" role="group" aria-label="DLL_PIC Pro 圖片成果">
        {visible.map(choice => {
          const time = new Date(choice.task.createdAt).toLocaleString('zh-TW');
          return <button key={choice.key} type="button" className="secondary" aria-label={`${choice.label} · ${time}`}
            aria-pressed={selected === choice.key} disabled={reading} onClick={() => { setSelected(choice.key); setError(''); }}>
            <DllHistoryPreview image={choice} />
            <strong>{choice.label}</strong><small>{time}</small>
          </button>;
        })}
      </div>
      {last > 0 && <nav className="dll-row" aria-label="選圖分頁">
        <button type="button" className="secondary" disabled={!current || reading} onClick={() => setPage(current - 1)}>上一頁</button>
        <span role="status">{current + 1} / {last + 1}</span>
        <button type="button" className="secondary" disabled={current === last || reading} onClick={() => setPage(current + 1)}>下一頁</button>
      </nav>}
      {error && <p role="alert" className="video-error">{error}</p>}
      <div className="dll-row">
        <button type="button" className="secondary" onClick={close}>返回影片設定</button>
        <button type="button" className="primary-copy-btn" disabled={!chosen || reading} onClick={choose}>{reading ? '讀取圖片中…' : '帶入影片'}</button>
      </div>
    </div>
  </DllDialog>;
}
