import LibraryStatus from './LibraryStatus.jsx';
import StudioDialog from './StudioDialog';
import { useMemo, useState } from 'react';
import PromptCard from './PromptCard';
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
  const clearCount = removable?.size ?? favoritePrompts.length;
  const partial = clearCount !== favoritePrompts.length;
  const hasMoreCards = visiblePrompts.length < filteredPrompts.length;

  return (
    <section className="saved-cards-shell">
      <section className="saved-cards-hero lock-panel">
        <div>
          <div className="lock-title">Saved Cards 收藏庫</div>
          <p className="lock-subtitle">
            下載目前篩選的 ZIP。展開卡片可切換版本，有回填選項的卡片可套用到工作台。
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
            <button className="secondary" onClick={handleOpenImportSavedCards}>
              Import
            </button>
          </div>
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
                onDelete={libraryState.canDelete && (!removable || removable.has(prompt.id)) ? card => setConfirmation({ card, snapshot: favoritePrompts, actor: libraryState.actor }) : null}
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
    <div className="studio-management">
        <span>{libraryState.durable ? '清空範圍與目前篩選無關' : libraryState.message}</span>
        <button className="secondary danger" disabled={!libraryState.canClear || !clearCount}
          onClick={() => setConfirmation({ snapshot: favoritePrompts, count: clearCount, actor: libraryState.actor })}>
          {partial ? '清空可管理收藏' : '清空全部收藏'}（{clearCount}）</button>
      </div>
      {confirmation && (
        <StudioDialog label="確認刪除收藏" onClose={() => setConfirmation(null)}>
          <h2>{confirmation.card ? '刪除這張收藏？' : partial ? '清空可管理收藏？' : '清空全部收藏？'}</h2>
          {confirmation.card
            ? <p>{confirmation.card.summary || confirmation.card.id}</p>
            : <p>全部 {confirmation.snapshot.length} 張，目前篩選 {filteredPrompts.length} 張。將移除確認範圍內的 {confirmation.count} 張，包含篩選外的卡片。其餘帳號的副本會保留。</p>}
          <p>{libraryState.scope} 刪除後無法直接復原，建議先下載備份。</p>
          {(confirmation.actor !== libraryState.actor || confirmation.snapshot !== favoritePrompts) && (
            <p role="alert">帳號或收藏已變動，請取消後重新核對。</p>
          )}
          <div className="modal-actions">
            <button data-initial-focus className="secondary" onClick={() => setConfirmation(null)}>取消</button>
            <button className="danger secondary" disabled={confirmation.actor !== libraryState.actor || confirmation.snapshot !== favoritePrompts ||
              (!confirmation.card && confirmation.count !== clearCount) ||
              !(confirmation.card ? libraryState.canDelete : libraryState.canClear)}
              onClick={() => {
                if (confirmation.card) handleDeletePrompt(confirmation.card);
                else handleClearFavorites(confirmation.snapshot);
                setConfirmation(null);
              }}>{confirmation.card ? '確認刪除' : partial ? '確認清空可管理收藏' : '確認清空全部'}</button>
          </div>
        </StudioDialog>
      )}
    </section>
  );
}
