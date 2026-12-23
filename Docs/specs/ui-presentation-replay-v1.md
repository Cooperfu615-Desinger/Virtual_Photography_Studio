# 介面檔退出歷史回放 v1

日期：2026-12-23。基準：main `cbde46befed9019d19c2c9e82933c703d5f3a0fa`。使用者已同意本規則及兩份既有規格的修訂。

## 目的

歷史回放要證明「引擎輸出沒有意外改變」。介面檔不產生 Prompt，卻也被逐檔鎖定。改一個按鈕文字曾造成 22 個測試檔、66 項失敗，每次都要另補一層反推紀錄。

## 規則

[presentationReplay.mjs](../../scripts/lib/presentationReplay.mjs) 在回放開始時，把**目前工作目錄中的**介面檔換成基準版，再走原有的反推鏈。

| 類別 | 處理 |
| --- | --- |
| `App.jsx`、`App.css`、`index.css`，以及 `components/`、`features/`、`styles/` 內的 `.jsx`、`.css` | 換回基準版，介面修改不必再登記反推紀錄 |
| 已刪除的介面檔 | 歷史回放需要時，從基準提交取回原檔，只放進隔離副本。引擎或資料檔不見仍算失敗（2026-12-23 補充） |
| `package.json`、`page1Schema.js`、`page1SectionRandom.js` | 只接受 `REVIEWED_ONCE` 登記的那一版。之後再改，仍要依原規則新增反推紀錄 |
| 引擎、目錄、收藏還原、輸出基準與其他檔案 | 完全不變 |

與目前檔案內容不同的介面檔視為未知來源，照舊拒絕。基準版不可往後移動，舊封存不重錄。

## 界線

- 選值規則不能寫進介面檔。`applyControlValue` 已移到 [controlSelection.js](../../webapp/src/features/page1/controlSelection.js)，並有自己的測試。飾品換款時清除不支援的設定在 [jewelryChange.js](../../webapp/src/features/visualAtlas/jewelryChange.js)，手勢等待條件在 [galleryState.js](../../webapp/src/features/visualAtlas/galleryState.js)。
- **已知缺口：** `Page1Workspace.jsx` 仍有「哪些穿搭欄位暫停」的判斷（`pausesWardrobeControl`），其他元件也可能有少量條件。CI 只認檔名，看不出改的是不是規則。改到這類判斷時，本機要跑完整測試，不能只靠介面檢查。
- 按鈕文字集中在 [uiText.js](../../webapp/src/features/page1/uiText.js)。
- **失去的保護：** 未登記的介面修改不再被歷史測試攔下，改由[瀏覽器檢查](../../scripts/interface_smoke.mjs)與實際看畫面把關。

## 驗證

`webapp/src/features/qa/presentationReplay.test.js` 確認介面檔會換回基準、遭竄改的內容不會、引擎檔不會，以及三個一次性登記只認精確內容。
