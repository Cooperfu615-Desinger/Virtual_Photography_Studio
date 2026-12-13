# Saved Cards 容量與同步驗收

2026-12-13 · 台北時間

## 交付範圍

[獨立唯讀匯出頁](../../webapp/public/saved-cards-backup.html) 與[隔離瀏覽器測試](../../scripts/saved_cards_local_backup_browser.mjs) 隨 `2340f1b7` 提交。已核對遠端 main、[Pages 流程 #1230](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/49065080980) 六項工作與正式 HTML 的 SHA-256。匯出按鈕只讀取五個舊版收藏相關鍵值。原始資料、個別 ID、摘要、帳號與備份檔均不放入版本庫。

本報告記錄第一階段發布前的本機驗收。第一階段交付容量提示、同步保護與相關規格，維持既有收藏來源，不啟用逐卡試行、不改 Firestore 規則、不執行正式資料遷移。發布後以該提交的 Pages 流程和全新未登入瀏覽器核對，避免使用現有收藏分頁。操作契約見[整合規格](../specs/studio-integrated-upgrade-v1.md)、[持久化](../specs/saved-cards-persistence-v1.md)及[下載容錯](../specs/saved-cards-download-resilience-v1.md)。

## 開發與驗證順序

| 階段 | 驗收內容 | 結果 |
| --- | --- | --- |
| 資料保全 | 分開核對分頁 ZIP、瀏覽器明確允許的鍵值與伺服器文件。先驗證各原件雜湊和備份副本，再核對 ID、順序、時間、選項、來源、原文及額外欄位 | 通過。私人逐卡清單由擁有人保存 |
| 預設來源 | 區分本機預算、存取拒絕、瀏覽器額度、未確認快取、伺服器讀取與傳送失敗。保留完整清單供下載，受阻時拒絕刪除 | 通過 |
| 交易與重試 | 逐 ID 驗證版本、部分回覆、連續變更、衝突、舊帳號匯入與遲到回覆 | 通過。預設模式仍使用記憶體佇列 |
| 逐卡試行 | 檢查舊來源、增量讀回、重複焦點事件、帳號歸屬、未授權缺卡、原始擴充欄位、復原與重開 | 通過。未在正式網站啟用 |
| 桌機與手機 | 1440 × 1000、390 × 900，六區導覽、收藏與回填、預覽、ZIP、容量提示、可管理範圍、清除防護、深色與放大文字。另檢查 320 至 1440 間的斷點 | 通過。未見意外水平捲動或受測控制項重疊，無新增主控台與頁面錯誤 |

## 可重跑的本機檢查

使用隔離副本，僅納入相應變更。腳本取用 Playwright 時可將 `PLAYWRIGHT_MODULE` 設為已安裝的模組路徑。`STUDIO_EVIDENCE` 指向儲存截圖的專案外目錄。實際副本和合成測試分開處理。瀏覽器驗收步驟見[視覺驗收規範](../specs/frontend-visual-validation.md)。

- 唯讀頁階段通過 `python3 scripts/check_public_assets.py`、建置後 HTML 逐位元比對、桌手機各六種匯出狀態與 2,684 項前端測試。初次測試啟動後複製了測試檔，三個歷史檢查偵測到來源變更。固定檔案後三個檔案獨立驗證均通過。
- 優化後在專案根目錄執行 `node --test webapp/src/features/saved-cards/*.test.js`，175 項通過。從 webapp 執行 `npm test`，2,690 項通過，測試執行器的子程序超過原有 15 秒限制。以同一執行器及相同檔案清單執行下方命令，2,691 項全部通過，無略過。該子程序測試用時 11.60 秒。未調整判定、時間限制或歷史基準。
- 從 webapp 執行 `npm run lint` 與 `npm run build` 均通過。保留既有的大型區塊提示。
- 使用預設測試站 127.0.0.1 連接埠 5175 執行 `scripts/studio_flow_browser.mjs`、`scripts/saved_cards_clear_browser.mjs`、`scripts/saved_cards_local_backup_browser.mjs` 及 `scripts/studio_sync_emulator.mjs --browser`。模擬器涵蓋帳號、競爭更新、遺失回覆、缺卡與 451 張分批交易的部分回覆。
- 連接埠 5197 僅本機以 `VITE_SAVED_CARDS_V1=true` 執行 `scripts/studio_storage_browser.mjs`。另執行 saved-cards 目錄下的 `legacyCapacity.browser.mjs`、`legacyReview.browser.mjs`、`durableLibrary.browser.mjs`、`useDurableFavorites.browser.mjs` 和 `savedCardsScale.browser.mjs`，全部通過。

```sh
cd webapp
node ../scripts/run_webapp_tests.mjs --test-concurrency=3 src/lib/*.test.js src/lib/engine/*.test.js src/features/*/*.test.js
```

## 逐卡模式合成測試

| 聯集張數 | 資料列 UTF-8 bytes | 單張明確修改的送出筆數 | 未授權自動重建 | 重開與隔離復原 |
| ---: | ---: | ---: | ---: | --- |
| 156 | 2,368,551 | 1 | 0 | 通過 |
| 500 | 2,859,783 | 1 | 0 | 通過 |
| 1,000 | 3,573,783 | 1 | 0 | 通過 |
| 5,000 | 9,305,783 | 1 | 0 | 通過 |

156 張測試刻意安排五張舊卡在伺服器缺席。全部保留待核對。每個規模只修改一張，送出時沒有額外讀取整份清單。首次載入、手動重試及重新連線仍需伺服器核對。資料大小為合成樣本，不能當成瀏覽器容量保證。

## 正式切換前

正式站的預算維持 2,250,000 UTF-8 bytes。唯讀匯出不會合併或寫回收藏。切換逐卡來源前須重新確認最新備份及未決差異，停止舊寫入端，另行決定試行範圍。開關影響整份建置。已切換的來源不能靠關閉開關復原。
