# DLL_PIC Pro 圖庫 v1

日期：2026-12-25。依 Cooper 確認的草圖第二版實作，取代原本的「任務與歷史」側邊面板。草圖與取捨見[決策紀錄](../decisions/2026-12-24-dll-gallery-sketch.md)。

## 畫面

- **任務清單**在生成按鈕下方，只在有待執行、進行中或待確認的任務時出現。開始、暫停、查詢、核對、取消都在這裡。
- **最近成果**在成果區上方，最多 12 張，一張圖一格。開始新的生成時，成果區自動回到最新結果。
- **圖庫**是整頁圖牆，依日期分段，同列等高並保留原比例。可切換小、中、大，桌機用左側日期欄、手機用日期選單跳轉。可只看星號，不提供搜尋與模型篩選。
- **未完成**收在圖庫內，可沿用設定、查看原因或刪除。
- **看大圖**可左右切換、滑動、放大拖曳、雙指縮放與 Ctrl 加滾輪。關閉後回到同一張並框出來。原有的下載、臉部參考、提升解析度、影片、沿用設定、沿用 Seed、原圖比較與生成設定都在這裡。
- **選取**可比較 2 張、批次下載或批次刪除。

## 刪除

- 一次刪一張圖，不再整筆刪除。同一筆的最後一張刪掉時，紀錄一起移除。不另跳確認。
- 先隱藏並顯示「復原」7 秒，之後才真正刪除。離開 DLL_PIC Pro 會立即執行。
- 7 秒內直接關閉網頁時，待刪除項目留在 `localStorage` 的 `dll_pic_pending_deletion_v1`，只記編號。下次開啟會接著隱藏並重新給 7 秒復原。
- 等待中、進行中與待確認的任務不能加星號或刪除，以儲存空間內的最新狀態為準。

## 資料

- IndexedDB 名稱、版本與鍵值不變，舊紀錄不需轉換。
- `images[n].starred`：選填，沒有時視為未加星號。
- `images[n].deleted`：已刪除的位置，圖片與中繼資料都已清除。位置保留，因為星號、縮圖及放大版本對原圖的連結都用序號。讀取 `images` 的新功能必須略過它。
- `dllWorkspaceStorage.editTask` 在同一筆交易內讀取、修改並寫回，生成其他圖片時也能使用。
- 圖庫中、大尺寸使用最長邊 640 的縮圖，其餘沿用 320。只有接近畫面的格子會載入，最多同時製作 3 張。

## 程式

| 檔案 | 內容 |
| --- | --- |
| `webapp/src/components/DllGallery.jsx` | 圖庫與星號按鈕 |
| `webapp/src/components/DllPictureViewer.jsx` | 單張大圖。`DllImageViewer.jsx` 只負責兩張比較 |
| `webapp/src/components/DllTaskList.jsx`、`DllTaskDetails.jsx` | 任務清單、實際生成設定 |
| `webapp/src/components/modalLayer.js` | 疊層視窗共用的鎖定與還原。新的整頁視窗要用它，不可各自記錄 `inert` |
| `webapp/src/lib/dllGallery.js` | 日期分段、比例、刪除分組 |
| `webapp/src/styles/dllGallery.css` | 樣式。星號與圖片遮色用 `index.css` 的 `--star`、`--image-shade` |

`dllWorkspaceController.js` 與 `dllWorkspaceStorage.js` 受歷史回放保護。提交前若再修改，先還原 `wardrobeVisibilityHistory.json` 再執行 `Docs/projects/dll-gallery-v1/add-history-layer.py`。

## 檢查

- `node --test src/lib/dllGallery.test.js`（在 `webapp`）。
- `node scripts/dll_gallery_browser.mjs`：1440、1024、390 三種寬度，使用模擬模式的獨立儲存空間，不呼叫生成服務。
- 影片選圖與臉部參考選圖共用 `DllHistoryPreview.jsx`，改縮圖時一起檢查。
