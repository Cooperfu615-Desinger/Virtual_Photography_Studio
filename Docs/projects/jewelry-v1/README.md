# 飾品 v1 驗收紀錄

[規格](../../specs/jewelry-accessories-system-v1.md) · [歷史輸入](legacy-inputs.json)

## Phase 0　2026-12-16

- main 與遠端初始一致。審閱採用 REGISTRY_BASE_COMMIT=dfa821cf7a3caab6f65de8469670b0177e059ed3，規格提交 bf05a94a 未改目錄。24 個工作目錄；其他工作含手勢、手動內搭、歷史回放與交接文件，不納入。
- sync_to_json.py --check 驗證 1067 個歷史 ID，8 份產出一致。check_catalog_integrity.mjs --strict 退出 0。engineAccessoryEyewearCleanup 與 engineWardrobeControls 共 63/63。
- 已提交 bf05a94a 的 archive 及本機分跑 node scripts/validate_prompt_logic.mjs 200 prompt-quality-baseline --strict，兩份報告 SHA256 均為 736d58253e0c19ea57e819d9c1a6a8ba837420b68aee3a9971bd8b1fda4397e9。單人 13、雙人 13、固定 174，阻擋 0。既有診斷褲襪 13、褲裙 7、泳裝場景 5。報告一致不保證逐字一致。
- 固定三分類原順序含三個全無及 9/30/10 款，49 款無相同 ID、中文或完整英文。歷史輸入僅供回歸，勿作正式資料源。
- 頸 G03 的細繩、滑扣與波洛領帶中文說明「細繩領帶、滑扣與小型金屬繩頭」重疊，沒有獨立結構證據。依 22.2 排除 G03，不另補款。修正預計頸部 61、總計 170、新增 123。B06 愛心鎖有心形鎖體，與未限定鎖體的舊款區分。單側單蝶與舊雙層多蝶區分。套裝內建身體鍊、特殊穿搭褲鏈、角色包袋及鑰匙圈維持原來源。

## Phase 1　共用控制資料

jewelryOptions.js 依現有共用配色控制模式維護材質、色票及適用欄位，無穿戴單品或 catalog 變更，尚未接入畫面。聚焦 2/2，lint、build 通過。npm test 兩次 2721/2722，webappTestRunner.test.js:133 子程序在 15 秒附近失敗；獨跑目前及基準均 10/10。從 webapp 使用原執行器 node ../scripts/run_webapp_tests.mjs --test-concurrency=4 src/lib/*.test.js src/lib/engine/*.test.js src/features/*/*.test.js，未改時限，2722/2722 通過。

## Phase 2　解析與回填基礎

新增人物隔離、共用抽選、個別覆寫、鎖定、占用及舊 ID 分流函式。normalizeLocks、selection、buildLocksFromPrompt 僅有新結構時複製。尚未啟用款式、UI 或改寫輸出。原始 49 筆歷史資料測試及 6 項聚焦測試通過。新增三行 snapshot 處理造成歷史回放失敗，追加 wardrobeVisibilityHistory 的精確逆向差異後，原 Git blob 及未知修改檢查通過。四路完整測試 2728/2728、test:prompt-quality 1011/1011、200 strict、lint、build 通過。隔離 Chromium 四尺寸六區載入無溢位及破圖，無真實收藏操作。這是基礎冒煙驗證，新增操作待各分類驗收。
