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

## Phase 3　耳環

原有 9 款和新增 30 款，12 組左右搭配。共用配色、材質、尺寸、耳罩與頭部側向投影已接通。縮圖跟隨 Phase 8。新增目錄數量按 jewelryCatalogHistory 逐筆核對，歷史範圍仍獨立驗證，未重錄基準。以 d1d90c3e0b76ba99649e7787c588d1b71baf55cb 驗證 registry，嚴格目錄、33 項工具測試、153 Python、lint、build、1011 Prompt 品質、200 strict 及穿搭離線矩陣通過。測試期間追加投影造成共用快照身份變更，停止修改後完整四路重跑 2732/2732。歷史 4584 組另加 240 組，合計 62712 份文字。隔離 Chromium 1440、1920、768、390 六區載入、耳環甜心蝴蝶結搭配無頁面橫溢。完整互動、鎖定衝突、雙主題、跨工作區回填與縮圖留在整合驗收。

## Phase 4　頸部

新增 33 款，G03 查重略過。三層控制、占位與移動、材質與尺寸、跨部位共用色及高領遮蔽。新款選單與新隨機池排除復古浮雕墜飾頸鍊、波洛領帶；舊版未指定的自動配件抽選仍沿用歷史池，待整合核對。registry 基準 93ae43c19a18adf17958588b4db31c85e3f5bbaa。修正歷史 UI 還原起點後 16 項原檔核對、2735 全測試、1011 品質測試通過。目錄完整性、同步、Python、lint、build、strict、離線矩陣通過，5088 組共 66144 份文字。四尺寸六區及頸部交叉鏈 2/3 占位驗證通過。

## Phase 5　腰帶、腰鍊、褲鏈

新增 6、17、10 款，使用同一腰部分類。雙排孔眼腰帶可供褲鏈固定，無已確認掛點保留選擇並提示。長外套投影與外穿腰封例外分件處理。registry 基準 f478ab450c2aa8e719243b44487eb4ae0ed8ee50。42 項聚焦、C2 腰部 6、目錄、同步、嚴格完整性、Python、lint、build、1011 品質、strict、5352 組 69576 份文字及其他離線矩陣通過。全套 2737/2738，webappTestRunner.test.js:133 在 15020 ms 失敗，同一檔案單獨重跑 10/10，未放寬時限。四尺寸六區載入、腰身三件、褲鏈缺掛點與恢復通過。

## Phase 6　微型肚臍飾品

新增九款。新編輯器原有肚臍環使用 tiny round-cut 變體，既有目錄原文、舊單欄直接輸入及收藏原文保留。所有款式固定小型，依照八方位、高腰與明確腹部覆蓋投影。registry 基準 a06d2fab198ed18402f564076198da44ec148e5e。44 項聚焦、目錄、同步、嚴格完整性、Python、lint、build、1011 品質、strict、5424 組 70512 份文字及其餘離線矩陣通過。前端 2739/2740，測試執行器同一項 15016ms 失敗，單檔重跑 10/10。四尺寸六區與水滴寶石款操作通過。未付費驗圖，不能由描述保證實圖比例。

## Phase 7　身體鍊

新增 18 款，腰身五位。頸、肩、軀幹、骨盆與腿分段，貼身及外穿模式，對應方向與側別。目錄腰部維持 pelvis/accessory，跨區投影由專屬結構負責。先檢查六個代表，再檢查 18 款兩種穿法。registry 基準 e65deb43d3cec69ed2e15dc7ce38ad57642f05e2。46 項聚焦、目錄、同步、嚴格完整性、Python、lint、build、1011 品質、strict、2742 完整測試、5568 組 72384 份文字及其他穿搭矩陣通過。四尺寸六區與單肩斜跨操作通過。投影限於已辨識的方向與覆蓋資料，非模型圖像驗收。

## Phase 8　固定圖鑑

[完整製圖指令與選片](thumbnail-prompts.md)。內建 imagegen 產生 15 張白底圖鑑，離線分格輸出 170 個 256px WebP（單格母圖未達建議 1024px）。依永久 ID 指向固定檔案。圖片為款式示意，材質及局部細節以實際選擇與輸出為準。170 筆一對一對照、檔案格式、尺寸及重複檢查通過。公開資源檢查 378 檔，前端 2743/2743、lint、build 通過。隔離四尺寸圖鑑選款、放大、關閉與換色不換圖均通過；深色模式阻斷蝴蝶耳釘圖片後以文字替代，仍可編輯。僅阻斷案例出現預期網路錯誤。
