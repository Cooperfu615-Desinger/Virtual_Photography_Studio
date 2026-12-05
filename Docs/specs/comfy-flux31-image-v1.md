# DLL：FLUX 3.1 Image 文字生圖

## 範圍與行為

- 新增獨立的 `Comfy Cloud · FLUX 3.1 Image`，後端 key 為 `flux31Image`，保留既有 FLUX 3 Image Klein Base INT8。使用者確認提供六種解析度、15 種固定比例及 Fast／Quality；另提供 Cloud 的 `auto` 比例。參考圖、遮罩及版面框不在本次文字生圖範圍。
- 解析度為 1K、1.5K、2K、2.5K、3.5K、4K；找不到有效的既有解析度時預設 1K，切換時沿用可用的目前選值。預設 Quality，可切換 Fast。每張圖各自一個任務，最多兩張並依序生成。
- 比例為 auto、21:9、2:1、16:9、3:2、7:5、4:3、5:4、1:1、4:5、3:4、5:7、2:3、9:16、1:2、9:21。固定比例來源繼續鎖定；切換至不支援該比例的模型時保留選值並提示選擇有效比例。
- 固定採用使用者提供的工作流設定 `grounding: auto` 與 `safety_tolerance: 4`。聯網參考及服務端內容審核仍由供應商處理；此處不提供負面提示詞或任意工作流輸入。
- `Flux31ImageNode` 的 `seed` 僅控制節點是否重新執行，官方節點沒有將其作為生成 Seed 傳給 BFL。系統仍在後端產生所需節點值，但不提供指定／沿用圖片 Seed，也不將它呈現為可重現的圖片 Seed。
- 新模式、比例與解析度保存於任務快照並支援沿用設定；舊模型、舊快照及既有順序生成與中斷續查契約保持。合作夥伴計價僅顯示 Cloud 餘額，不以 GPU 時間推算張數。
- 沿用現有單張圖片本機保存上限 40 MiB；4K 能否在實際生成後完整下載、解碼及保存仍須另行驗收。

## 資料來源與驗證邊界

- 來源為 `/Users/cooperfu/Downloads/api_bfl_flux3_1_t2i.json`；正式模板清空原始 Prompt，只保留 `Flux31ImageNode` 和 PNG `SaveImageAdvanced`，輸出節點為 `2`。
- [Comfy 官方工作流](https://comfy.org/hub/workflows/flux-3-1-image-text-to-image/)及[官方節點實作](https://github.com/Comfy-Org/ComfyUI/pull/18145/files)提供節點參數、Seed 語意與解析度級距。2026-12-05 已於登入的 Comfy Cloud 畫面查看節點及選單；DLL 的 Firebase Secret CLI 認證過期，尚未以後端金鑰核對節點權限。
- 使用者要求不進行付費生成。本機 mock、測試與建置不代表 Cloud 實際生成、內容審核、下載或扣額已驗收。Commit、push、前端交付與 Firebase Functions 部署須另行授權。

## 交付授權（2026-12-05）

- 使用者已授權僅將本次 FLUX 3.1 修改 commit／push，並交付前端及相關 Firebase Functions；其他 session 的修改不納入，仍不進行付費生成。實際部署結果須另行核對，不能由此授權推論成功。

## 本機驗證

- Node 24 Functions 測試 165／165 與 lint 通過；FLUX 工作流聚焦檢查覆蓋 6 種解析度、16 種比例（含 auto）與 2 種模式的 192 組映射，也檢查不支援參數在建立任務前被拒絕。
- Node 22 前端聚焦測試、lint 與建置通過；歷史重播以精確新舊檔案雜湊映射回原始版本，未知內容仍不予映射，既有封存未改寫。
- Node 22 完整前端測試分別以並行度 2 和 1 執行，兩次均為 2,511／2,512；唯一失敗為既有 `webappTestRunner.test.js` 的 grouped historical suite 在 15 秒限制內未完成，該測試單獨重跑通過。完整測試未全綠，紀錄為 `/tmp/vps-flux31-webtest-node22.log`、`/tmp/vps-flux31-webtest-node22-serial.log`。
- 桌面 1440 × 1000 與手機 390 × 900：使用 `127.0.0.1:51893` 隔離預覽及 `dllAcceptance=1` 模擬儲存，檢查六個工作區、模型設定、比例與模式、兩張模擬成果、任務設定還原、快選來源帶入、模型切換及手機鍵盤焦點；無文件橫向溢出、無 console warning／error。模擬圖片不是 FLUX 生成結果。
- 沿用既有草稿保護：已有完整版草稿時，「開啟完整版」不會覆蓋草稿；使用「工作區來源」中的帶入操作後才套用來源與設定，必要時仍需確認覆蓋自訂文字。
