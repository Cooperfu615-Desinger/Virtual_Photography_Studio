import LibraryStatus from './LibraryStatus.jsx';
import StudioDialog from './StudioDialog';
import { useMemo, useState } from 'react';
import PromptCard from './PromptCard';
import { clearScope, confirmedTargets } from '../features/saved-cards/confirmedClear.js';
import '../features/saved-cards/savedCards.css';

const SOURCE_FILTERS = [
  { id: 'all', label: '全部來源' },
  { id: 'page1', label: 'Prompt 工作台' },
  { id: 'page2', label: '角色建模' },
  { id: 'actionPose', label: '動作姿勢' },
  { id: 'page3', label: '場景建模' },
];

const INITIAL_VISIBLE_CARDS = 40;
const VISIBLE_CARD_INCREMENT = 40;

export default function SavedCardsWorkspace({
  favoritePrompts, libraryState, cloudLabel, cloudStatus,
  displayPrompts,
  handleDownloadAll,
  isDownloadingCards = false,
  handleClearFavorites,
  importSavedCardsInputRef,
  handleOpenImportSavedCards,
  handleImportSavedCards,
  handleDeletePrompt,
  handleApplySavedCardSelection,
}) {
  const [confirmation, setConfirmation] = useState(null);
  const [sourceFilter, setSourceFilter] = useState('all');
  const [cardDensity, setCardDensity] = useState('compact');
  const visibleKey = sourceFilter;
  const [visibleState, setVisibleState] = useState({ key: visibleKey, count: INITIAL_VISIBLE_CARDS });
  const visibleCount = visibleState.key === visibleKey ? visibleState.count : INITIAL_VISIBLE_CARDS;
  const sourceCounts = useMemo(() => {
    const counts = { all: displayPrompts.length, page1: 0, page2: 0, actionPose: 0, page3: 0 };
    displayPrompts.forEach((prompt) => {
      const source = prompt.source || 'page1';
      if (counts[source] !== undefined) counts[source] += 1;
    });
    return counts;
  }, [displayPrompts]);
  const filteredPrompts = useMemo(
    () => displayPrompts.filter((prompt) => sourceFilter === 'all' || (prompt.source || 'page1') === sourceFilter),
    [displayPrompts, sourceFilter]
  );
  const visiblePrompts = useMemo(
    () => filteredPrompts.slice(0, visibleCount),
    [filteredPrompts, visibleCount]
  );
  const removable = useMemo(() => libraryState.removableIds ? new Set(libraryState.removableIds) : null, [libraryState.removableIds]);
  const allTargets = clearScope(favoritePrompts, 'all', removable);
  const filteredTargets = sourceFilter === 'all' ? [] : clearScope(favoritePrompts, sourceFilter, removable);
  const partial = allTargets.length !== favoritePrompts.length;
  const canClear = libraryState.canClear && !isDownloadingCards;
  function requestClear(filtered) {
    setConfirmation({
      actor: libraryState.actor, snapshot: favoritePrompts, filtered, partial,
      targets: filtered ? filteredTargets : allTargets,
      source: SOURCE_FILTERS.find(item => item.id === sourceFilter).label,
      matched: filteredPrompts.length, scope: libraryState.scope,
    });
  }
  const hasMoreCards = visiblePrompts.length < filteredPrompts.length;

  return (
    <section className="saved-cards-shell">
      <section className="saved-cards-hero lock-panel">
        <div>
          <div className="lock-title">Saved Cards 收藏庫</div>
          <p className="lock-subtitle">
            Download 下載目前篩選的 ZIP。選擇來源即可只清除該來源的收藏。
          </p>
        </div>

        <div className="saved-cards-stats" aria-label="收藏張數">
          <div className="saved-cards-stat">
            <span>全部收藏</span>
            <strong>{(libraryState.status === 'loading' || libraryState.warning) && !favoritePrompts.length ? '—' : favoritePrompts.length}</strong>
          </div>
          <div className="saved-cards-stat">
            <span>目前篩選</span>
            <strong>{(libraryState.status === 'loading' || libraryState.warning) && !favoritePrompts.length ? '—' : filteredPrompts.length}</strong>
          </div>
        </div>
      </section>

      <LibraryStatus library={libraryState} cloudLabel={cloudLabel} cloudStatus={cloudStatus} />
      {libraryState.warning && (
        <div className="studio-warning lock-panel" role="alert">
          <strong>{libraryState.warning}</strong>
          <div>
            <button className="secondary" onClick={libraryState.retry}>重試保存</button>
            <button disabled={isDownloadingCards || !favoritePrompts.length} onClick={() => handleDownloadAll(favoritePrompts)}>下載本頁全部收藏</button>
          </div>
        </div>
      )}
      <section className="saved-cards-panel lock-panel">
        <div className="saved-cards-toolbar">
          <div className="tab-row saved-cards-actions">
            <button className="secondary" onClick={() => handleDownloadAll(filteredPrompts)} disabled={filteredPrompts.length === 0 || isDownloadingCards} aria-busy={isDownloadingCards}>
              {isDownloadingCards ? 'Preparing…' : 'Download'}
            </button>
            <button className="secondary" onClick={handleOpenImportSavedCards} disabled={libraryState.clearing}>
              Import
            </button>
            <button className="secondary danger" disabled={!canClear || !filteredTargets.length}
              onClick={() => requestClear(true)}>
              清除目前篩選{sourceFilter !== 'all' && <span>（{filteredTargets.length}）</span>}
            </button>
            <button className="secondary danger" disabled={!canClear || !allTargets.length}
              onClick={() => requestClear(false)}>
              {partial ? '清除可管理收藏' : '清除全部收藏'}<span>（{allTargets.length}）</span>
            </button>
          </div>
          {!libraryState.durable && libraryState.message && <div role="status">{libraryState.message}</div>}
          {libraryState.clearNotice && <div role="alert">{libraryState.clearNotice}</div>}
          <input
            ref={importSavedCardsInputRef}
            type="file"
            accept=".zip,application/zip"
            style={{ display: 'none' }}
            onChange={handleImportSavedCards}
          />
        </div>

        <div className="tab-row saved-cards-source-tabs" role="group" aria-label="收藏來源">
          {SOURCE_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={sourceFilter === filter.id ? 'tab-primary-active' : 'secondary'}
              aria-pressed={sourceFilter === filter.id}
              onClick={() => setSourceFilter(filter.id)}
            >
              {filter.label} ({sourceCounts[filter.id] || 0})
            </button>
          ))}
        </div>

        <div className="saved-cards-library-bar">
          <div className="saved-cards-results-meta">
            符合 {filteredPrompts.length} 張，已顯示 {visiblePrompts.length} 張
          </div>
          <div className="segmented-control saved-cards-density-control" role="group" aria-label="顯示密度">
            <button
              type="button"
              className={cardDensity === 'compact' ? 'segmented-control-active' : 'secondary'}
              aria-pressed={cardDensity === 'compact'}
              onClick={() => setCardDensity('compact')}
            >
              Compact
            </button>
            <button
              type="button"
              className={cardDensity === 'detail' ? 'segmented-control-active' : 'secondary'}
              aria-pressed={cardDensity === 'detail'}
              onClick={() => setCardDensity('detail')}
            >
              Detail
            </button>
          </div>
        </div>

        <div className={`saved-cards-list saved-cards-list-${cardDensity}`}>
          {filteredPrompts.length === 0 ? (
            <div className="empty-state">
              {libraryState.status === 'loading' ? '正在載入收藏…' : favoritePrompts.length ? (
                <><p>這個來源沒有符合的卡片。全部收藏共 {favoritePrompts.length} 張。</p>
                  <button className="secondary" onClick={() => setSourceFilter('all')}>查看全部收藏</button></>
              ) : libraryState.warning ? '無法確認收藏內容，請先檢查保存狀態。' : '還沒有收藏卡片。從工作台加入最愛即可在這裡查看。'}
            </div>
          ) : (
            visiblePrompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                data={prompt}
                density={cardDensity}
                onDelete={libraryState.canDelete && (!removable || removable.has(prompt.id)) ? card => setConfirmation({ card, snapshot: favoritePrompts, actor: libraryState.actor, scope: libraryState.scope }) : null}
                onApplySelection={handleApplySavedCardSelection}
              />
            ))
          )}
        </div>

        {hasMoreCards ? (
          <div className="saved-cards-load-more">
            <button
              type="button"
              className="secondary"
              onClick={() => setVisibleState({ key: visibleKey, count: visibleCount + VISIBLE_CARD_INCREMENT })}
            >
              Load More ({filteredPrompts.length - visiblePrompts.length})
            </button>
          </div>
        ) : null}
      </section>
      {confirmation && (
        <RemovalDialog
          request={confirmation}
          stale={confirmation.actor !== libraryState.actor || confirmation.snapshot !== favoritePrompts}
          canRemove={confirmation.card ? libraryState.canDelete : libraryState.canClear}
          available={confirmation.filtered ? filteredTargets : allTargets}
          downloading={isDownloadingCards}
          download={handleDownloadAll}
          onConfirm={() => confirmation.card
            ? handleDeletePrompt(confirmation.card)
            : handleClearFavorites(confirmation.snapshot, confirmation.targets.map(card => card.id))}
          onClose={() => setConfirmation(null)}
        />
      )}
    </section>
  );
}

function RemovalDialog({ request, stale, canRemove, available, downloading, download, onConfirm, onClose }) {
  const [backup, setBackup] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { card, filtered, partial, snapshot, source, matched, targets, scope } = request;
  const invalid = !card && !confirmedTargets(snapshot, targets.map(item => item.id));
  const changed = stale || (card ? !available.includes(card)
    : targets.length !== available.length || targets.some((item, index) => item !== available[index]));
  const action = card ? '確認刪除' : filtered ? '確認清除篩選' : partial ? '確認清空可管理收藏' : '確認清空全部';
  const title = card ? '刪除這張收藏？' : filtered ? '清除目前篩選？' : partial ? '清除可管理收藏？' : '清除全部收藏？';
  const busy = downloading || submitting;

  async function confirm() {
    setSubmitting(true);
    try { await onConfirm(); }
    finally { onClose(); }
  }

  return (
    <StudioDialog label="確認刪除收藏" className="saved-removal" onClose={() => { if (!submitting) onClose(); }}>
      <h2>{title}</h2>
      {card ? <p>{card.summary || card.id}</p> : <>
        <p>全部 {snapshot.length} 張，目前篩選「{source}」共 {matched} 張。</p>
        <p className="saved-removal-count">
          <strong>將清除 {targets.length} 張</strong>
          {filtered ? '只處理此來源，包含尚未展開的收藏。'
            : matched !== snapshot.length ? '包含目前篩選以外的收藏。' : '包含尚未展開的收藏。'}
          {partial && '其他帳號的副本會保留。'}
        </p>
      </>}
      <p>{scope}刪除後無法直接復原。</p>
      {submitting ? <p role="status">正在核對並清除收藏，請勿關閉分頁。</p>
        : changed ? <p role="alert">帳號或收藏已變動，請取消後重新核對。</p>
        : invalid ? <p role="alert">有收藏的識別碼異常，無法完整備份。已暫停清除此範圍，請取消後核對。</p>
        : backup === 'failed' ? <p role="alert">備份失敗，尚未清除。請重試下載或取消。</p>
        : backup === 'sent' && <p role="status">已送出 ZIP 下載，請確認檔案已儲存後再清除。</p>}
      <div className="modal-actions">
        <button data-initial-focus className="secondary" disabled={submitting} onClick={onClose}>取消</button>
        {!card && <button className="secondary" disabled={busy || changed || invalid} onClick={async () => {
          setBackup(await download(targets) ? 'sent' : 'failed');
        }}>{downloading ? '準備備份中…' : '先下載備份'}</button>}
        <button className="danger secondary" disabled={busy || changed || invalid || !canRemove || backup === 'failed'}
          onClick={confirm}>{action}</button>
      </div>
    </StudioDialog>
  );
}
