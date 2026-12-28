# 切換工作區出現白畫面

日期：2026-12-28。狀態：Cooper 同意「修掉它」，已改進 `webapp/`。

## 原因
工作區以 `React.lazy` 延遲載入。部署新版後舊檔名從 GitHub Pages 消失，舊分頁抓到 404，且沒有錯誤攔截，整棵畫面被卸載。首頁快取 10 分鐘（`max-age=600`），所以重整幾次才恢復。

本機重現：建置正式版後移走 `DllPicWorkspace-*.js` 再點分頁，得到白畫面與 `Failed to fetch dynamically imported module`。使用者瀏覽器上的實際錯誤訊息未取得。

## 做法
- `webapp/src/components/WorkspaceErrorBoundary.jsx`：工作區、DLL_VIDEO 與整個 App 各包一層，出錯時顯示說明與「重新載入」。整個 App 那層放在 `App.jsx`，不放 `main.jsx`：`main.jsx` 受歷史回放封存，改動會讓多項舊基準測試失敗。
- `webapp/src/lib/chunkReload.js`：延遲載入失敗時先抓最新首頁再自動重載，2 分鐘內只做一次，避免一直重整。

## 放棄的方案
- 部署時保留舊版檔案：要改部署流程。
- 改成不延遲載入：首次載入變大。

## 取捨
自動重載會清掉頁面上尚未保存的暫時狀態；原本只能手動重整，結果相同。收藏有未寫入資料時，瀏覽器仍會先詢問。

## 之後新增延遲載入時
1. 確認它位於 `WorkspaceErrorBoundary` 內。
2. 驗證方式：`npx vite build` 後移走該區塊的檔案，確認畫面顯示說明而不是白畫面。

## 2026-12-29 補充：DLL_PIC Pro 生成完成即當機
前述部署更新只是白畫面的一種原因。完整版另有渲染錯誤：任務清單只存摘要（圖片沒有 `src`），`DllPicProPanel` 即使不顯示快速版成果區仍會建立它，讀 `image.src.slice` 時出錯。線上版主控台與本機驗收模式都重現過。

修法：完整版不建立該區塊（`const resultZone = (!full || resultRegion) && (…)`）。防再犯：`webapp/src/lib/dllFullResultZone.test.js`。

重現方式（不扣額度）：開發伺服器網址加 `?dllAcceptance=1`，在 DLL_PIC Pro 按「生成圖像」。這類任務畫面的改動要用此模式實際生成一次再驗收。
