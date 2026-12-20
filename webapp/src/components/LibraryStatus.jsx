import { useState } from 'react';
import StudioDialog from './StudioDialog.jsx';
import '../styles/libraryStatus.css';

function Version({ name, payload }) {
  return <div>
    <strong>{name}</strong>
    {payload ? <>
      <p>{payload.s || payload.summary || '沒有摘要'}</p>
      <details><summary>查看完整內容與選項</summary>
        <pre tabIndex={0}>{JSON.stringify(payload, null, 2)}</pre>
      </details>
    </> : <p>沒有這張卡或已刪除</p>}
  </div>;
}

function ConflictReview({ item, library }) {
  const [choice, setChoice] = useState(null);
  const [saving, setSaving] = useState(false);
  const mismatch = item.reason === 'owner-mismatch';
  const keepLocal = item.local ? '保留本機版本並送往雲端' : '確認從雲端刪除';
  const takeRemote = item.remote ? '採用雲端版本' : '確認移除本機版本';
  const title = choice === 'local' ? keepLocal : takeRemote;
  return <section className="library-conflict">
    <strong>版本差異 · {item.cardId}</strong>
    {mismatch ? <p>這個識別碼也屬於另一帳號，已暫停合併。請先備份並切回原帳號核對。</p> : <>
      <div className="library-diff">
        <Version name="本機" payload={item.local} />
        <Version name="目前帳號的雲端" payload={item.remote} />
      </div>
      <div className="library-choices">
        <button className="secondary" disabled={library.saving || saving} onClick={() => setChoice('local')}>{keepLocal}</button>
        <button className="secondary" disabled={library.saving || saving} onClick={() => setChoice('remote')}>{takeRemote}</button>
      </div>
    </>}
    {choice && <StudioDialog label="確認收藏版本" onClose={() => { if (!saving) setChoice(null); }}>
      <h2>{title}？</h2>
      <p>只處理這張卡。未選的版本可能被取代或刪除，建議先下載核對備份。雲端寫入以伺服器回覆為準。</p>
      <div className="modal-actions">
        <button data-initial-focus className="secondary" disabled={saving} onClick={() => setChoice(null)}>取消</button>
        <button disabled={saving} onClick={async () => {
          setSaving(true);
          try { await library.resolve(item, choice); }
          finally { setChoice(null); setSaving(false); }
        }}>確認處理</button>
      </div>
    </StudioDialog>}
  </section>;
}

function LegacyStatus({ library, cloudLabel, retry, retrying }) {
  const [request, setRequest] = useState(null);
  const missing = library.review || [];
  const info = library.storageInfo;
  const nearLimit = info && info.storedBytes >= info.budget * 0.9;
  const showCount = nearLimit || library.warning || library.cloudOnly;
  const showCloud = !['signed-out', 'loading'].includes(library.actor?.status);
  if (!showCount && !showCloud && !library.pending && !library.canRetryCloud && !missing.length && !request) return null;
  return <div className="library-legacy">
    <div role="status">
      {showCount && info && <p>本機已保存 {info.saved} 張
        {nearLimit && <span> · 舊版清單已用 {Math.floor(info.storedBytes / info.budget * 100)}%</span>}
      </p>}
      {showCloud && <p>{cloudLabel}{library.actor?.status === 'disabled' ? ' · 使用瀏覽器本機收藏' : ''}</p>}
      {!!library.cloudOnly && <p>其中 {library.cloudOnly} 張只在雲端，本頁仍可檢視與下載。</p>}
      {!!library.pending && <p>尚有 {library.pending} 項變更等待確認，請先保留這個分頁。</p>}
    </div>
    {library.canRetryCloud && <button className="secondary" disabled={retrying} onClick={retry}>
      {retrying ? '核對中…' : '重試同步'}
    </button>}
    {missing.length > 0 && <details>
      <summary>雲端未找到 {missing.length} 張本機收藏，請核對</summary>
      <p>可能是在其他裝置刪除的卡，或是尚未同步的訪客收藏。僅在確認後才會嘗試新增至目前帳號。</p>
      {missing.map(card => <div key={card.id} className="library-check-row">
        <span>{card.summary || card.id}</span>
        <button className="secondary" disabled={library.reviewBusy || Boolean(library.warning)} onClick={() => setRequest({ card, actor: library.actor })}>核對這張</button>
      </div>)}
    </details>}
    {request && <StudioDialog label="核對本機收藏" onClose={() => setRequest(null)}>
      <h2>新增到目前帳號？</h2>
      <p>{cloudLabel}</p>
      <p>{request.card.summary || request.card.id}</p>
      <p>如果這張卡曾從其他裝置刪除，確認後會重新建立。雲端有不同版本時會停止。</p>
      <div className="modal-actions">
        <button className="secondary" data-initial-focus onClick={() => setRequest(null)}>取消</button>
        <button disabled={request.actor !== library.actor || !missing.includes(request.card) || library.reviewBusy || Boolean(library.warning)}
          onClick={() => { void library.restoreMissing(request.card, request.actor); setRequest(null); }}>確認新增</button>
      </div>
    </StudioDialog>}
  </div>;
}

export default function LibraryStatus({ library, cloudLabel, cloudStatus }) {
  const [retrying, setRetrying] = useState(false);
  const retry = async () => {
    setRetrying(true);
    try { await library.retry(); }
    finally { setRetrying(false); }
  };
  if (!library.durable) {
    return <LegacyStatus library={library} cloudLabel={cloudLabel} retry={retry} retrying={retrying} />;
  }
  const showRetry = !library.warning && (cloudStatus === 'error' || library.pending > 0);
  return <section className="lock-panel library-status" aria-label="收藏保存狀態">
    <div role="status">
      <strong>{library.message}</strong>
      <p>{cloudLabel}</p>
      {!!library.unbound && <p>尚未綁定帳號的操作有 {library.unbound} 項。確認收藏權限後才會同步。</p>}
      {!!library.otherPending && <p>另有 {library.otherPending} 項等待原帳號處理。</p>}
    </div>
    <div className="library-choices">
      {showRetry && <button className="secondary" disabled={library.saving || retrying} onClick={retry}>{retrying ? '核對中…' : '重試同步'}</button>}
      <button className="secondary" disabled={library.status === 'loading' || library.saving} onClick={library.backup}>下載核對備份</button>
    </div>
    <small>核對備份含原始資料、其他帳號的本機紀錄與待處理操作，請妥善保管。需要匯入的卡片請另用 Download 下載 ZIP。</small>
    {!!library.issues?.length && <p>需核對 {library.issues.length} 個儲存項目，已保留可讀取的內容。</p>}
    {library.conflicts.map(item => <ConflictReview key={JSON.stringify([item.targetUid, item.opId, item.revision, item.remoteHash])} item={item} library={library} />)}
  </section>;
}
