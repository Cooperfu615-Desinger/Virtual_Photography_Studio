# Prompt 工作台 V4 本機驗收

依 [V4 規格](../specs/prompt-workbench-v4.md) 驗證。基準 c4257fd4，產品改動至 265554e6。後續手冊與本紀錄不變更執行內容。

## 覆蓋範圍

- 工作台。1440×1000 實測四欄約 241、344、447、344px。390×900 單欄 374px。scripts/workbench_v4_browser.mjs 在 360、390、819、820、821、1024、1100、1101、1280、1440、1920px 核對位置、五加二等大按鈕與頁面寬度。桌機與手機逐份比對複製、閱讀、焦點、鎖定及快速生成設定。另查抓拍、筆記帶入與清除。
- 編輯。核對 A～F、窄欄姿態區、上下身單件選擇。scripts/wardrobe_visibility_browser.mjs 與 scripts/wardrobe_restore_browser.mjs 通過八方向、外層、鞋襪、單雙人貼上與隔離收藏回填。scripts/prompt_v3_browser.mjs 通過神情姿態及剪貼簿比對。
- 跨區。scripts/studio_flow_browser.mjs 於兩個尺寸檢查六工作區、角色與場景轉入、返回位置、模擬素材、待執行佇列、收藏與深色模式。scripts/prompt_appendix_preferences_browser.mjs、scripts/model_preflight_browser.mjs 通過跨分頁、附加、參考圖、原稿、草稿保護與本機生成模擬。scripts/check_production_browser.mjs 本機建置版 12 項通過。
- 前端。第一輪測試期間修改測試腳本使共用快照來源識別失效。在隔離副本完整重跑 npm test 2793 項、npm run test:prompt-quality 1009 項，均無失敗或跳過。lint、build、scripts/check_prompt_bundle.mjs 通過，Vite 仍提示部分區塊超過 500 kB。scripts/studio_flow_sample.mjs 150 筆摘要與基準一致。歷史回放只對已核對的兩份工作台檔案精確雜湊還原，不改原有斷言。
- 手冊。兩版 20 份指令逐字比對。用本機 HTML 檢查搜尋、導覽及複製。

## 界線

瀏覽器以隔離資料及桌機模擬手機尺寸驗證。沒有啟用正式收藏儲存切換、變更真實收藏或發出付費生成。未涵蓋實體手機、線上登入、所有穿搭排列或付費圖像品質。本紀錄不作為遠端部署證據。
