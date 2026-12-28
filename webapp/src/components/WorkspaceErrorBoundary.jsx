import React from 'react';
import { claimAutoReload, isChunkLoadError, reloadLatest } from '../lib/chunkReload.js';

// 任何工作區出錯時顯示說明與重新載入按鈕，不讓整個畫面變白。
export default class WorkspaceErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    let storage = null;
    try { storage = window.sessionStorage; } catch { /* 無法記錄就只顯示按鈕。 */ }
    if (isChunkLoadError(error) && storage && claimAutoReload(storage)) void reloadLatest();
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.hidden) return null;
    return (
      <div className="workspace-loading workspace-error" role="alert">
        <div>
          <p>{isChunkLoadError(error) ? '網站已更新或連線中斷，這一頁沒有載入成功。' : '這一頁發生錯誤，沒有顯示出來。'}</p>
          <button type="button" className="secondary" onClick={() => void reloadLatest()}>重新載入</button>
        </div>
      </div>
    );
  }
}
