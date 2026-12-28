// 網站部署更新後，舊分頁會抓不到舊檔名的延遲載入檔。這裡判斷是否屬於這種錯誤，
// 並讓頁面自動重新載入一次。
const CHUNK_ERROR = /dynamically imported module|importing a module script failed|unable to preload|chunkloaderror/i;
export const CHUNK_RELOAD_KEY = 'vps.chunkReloadAt';
const RETRY_WINDOW = 2 * 60 * 1000;

export function isChunkLoadError(error) {
  return CHUNK_ERROR.test(`${error?.name || ''} ${error?.message || ''}`);
}

// 短時間內只自動重載一次，避免一直重整；無法記錄時就不自動重載。
export function claimAutoReload(storage, now = Date.now()) {
  try {
    const last = Number(storage.getItem(CHUNK_RELOAD_KEY)) || 0;
    if (last && now - last < RETRY_WINDOW) return false;
    storage.setItem(CHUNK_RELOAD_KEY, String(now));
    return true;
  } catch {
    return false;
  }
}

// 先向伺服器取最新首頁覆蓋瀏覽器快取，再重新載入。
export async function reloadLatest(target = window) {
  try {
    await target.fetch(target.location.href, { cache: 'reload' });
  } catch {
    // 離線時仍照常重新載入。
  }
  target.location.reload();
}
