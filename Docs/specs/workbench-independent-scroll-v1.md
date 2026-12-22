# Prompt 工作台同步捲動｜Visual Atlas V2.0 方案 A

> 2026-12-22 起，Prompt 工作台的版面、捲動與選圖入口依[工作台 V5](prompt-workbench-v5.md)。下方保留舊版紀錄及其他適用規則。

沿用檔案路徑以維持既有連結。此規格取代 2026-12-18 的四欄獨立捲動方案。舊版證據留在[歷史驗收](../reports/workbench-independent-scroll-2026-12-18.md)。適用 [V4 工作台](prompt-workbench-v4.md) 與 [視覺圖鑑](visual-atlas-v2.md)。

桌機寬度超過 1100px 時，品牌、工作區導覽、拍攝模式與快捷入口固定。四欄依自身內容延展，共用一個捲動區，滑鼠停在任一欄、間隔或預覽上時，四個面板連同外框等距移動。選區切換回到編輯起點。視窗高度不超過 520px 時允許整頁捲動，避免工具列佔滿可用高度。

1100px 以下含 1100px 沿用單欄及快速導覽。切換區域時顯示編輯入口。放大閱讀及專屬彈窗可獨立捲動，關閉恢復焦點及位置。保留中性可見鍵盤焦點。保留鎖定、輸出、附加、收藏及生成契約。

執行 scripts/workbench_scroll_browser.mjs 與 scripts/workbench_v4_browser.mjs，驗證四欄同步、預覽延伸、斷點、鍵盤、導覽、放大與複製，並依[前端驗收程序](frontend-visual-validation.md)檢查六工作區。只用隔離資料。
