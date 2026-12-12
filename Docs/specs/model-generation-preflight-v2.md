# DLL_PIC Pro 文字來源與生成前核對 v2.0

2026-12-13 更新。搭配 [工作台整合規格](studio-integrated-upgrade-v1.md)、[服裝與鏡位規則](prompt-engine-wardrobe-v2.md) 及 [開發驗證紀錄](../projects/prompt-engine-v2/progress.md) 使用。這份規格管轄從選取寫法到圖片任務送出前的核對。影片、放大、正式部署與費用政策各自沿用原流程。

## 從工作台帶入

工作台的「寫法」決定送出的文字。DLL 選單決定實際請求的模型。例子是選用 Nano Banana 2.1 文字，再用 Google 2 Lite 生成。請核對「文字來源」及「請求模型」兩行。供應商回傳的資訊另外顯示，避免把寫法標籤誤認為模型回覆。

| 操作 | 取用內容 | 可以調整的範圍 |
| --- | --- | --- |
| 工作台預覽與複製 | 目前版本、參考人物預覽及啟用中的附加 | 原生 MJ 複製保留 F 區尾段，依既有規則把附加置於參數前 |
| 加入收藏或快速生成 | 工作台原文 | 不把僅供預覽的參考人物替換或附加寫回原稿。快速面板同樣核對生成設定 |
| 明確帶入圖像完整版 | 帶入時的工作台預覽及來源資料 | 已有草稿時按「帶入Prompt 工作台來源」。可切換可用寫法，只改本次帶入內容 |
| 手動編輯 | 使用者的現有文字 | 不猜來源版本、不自動改圖號。原本帶入的參考人物若保留附圖指令，仍需完整人物圖 |
| 查看成果或歷史 | 排入時的文字、設定及實際取得的回覆 | 舊任務缺欄位就留空。供應商有提供才顯示實際模型或改寫後文字 |

[各寫法](../../webapp/src/lib/promptWritingVersions.js) 以來源 ID 區分。Grok Imagine 有 2.0、1.1、1.0，Z-Image 有 2.0、1.0，AI／MJ 有 2.0、1.1、1.0、0.5。其他四組各一種，單人合計 13，雙人扣除兩個單人衍生輸出後合計 11。這些數字與 MJ 引擎版本、供應商模型版本各自獨立。舊資料的寫法鍵及原稿仍走原本相容流程。

### 如何核對與修正

| 畫面情況 | 系統處理 | 可採取的操作 |
| --- | --- | --- |
| 內建「參考圖人物與穿搭」沒有可傳送的完整人物圖 | 阻擋。只有文字網址、臉部參考或貼入文字都不代表已附完整圖片 | 在 Seedream 5.5 加入圖片，或在 GPT Image 2.6 選擇編輯原圖。若只要原本描述，按「改用工作台目前原文（含人物、不含附加）」 |
| 手稿提到附圖，沒有來源標記 | 提醒缺少圖片，不推斷使用者的意圖 | 檢查實際圖片和輸入方式 |
| 附加要求四張，設定只選一張或兩張 | 顯示差異，維持實際張數。設為四張也無法保證四個指定機位 | 核對張數或勾選「本次略過四張模板」。只略過可確認邊界的內建模板，保留自訂備註 |
| 胸上文字附加要求 `9:16`，來源鎖定 `4:5` | 提醒文字與設定有差異。來源鎖定照常生效 | 調整附加。模型不支援固定比例時須改選相容模型，介面會列出建議名單 |
| 全身角色照或胸上選到不相容的尺寸 | 固定 `9:16` 或 `4:5`。阻擋自動、自訂、GIF 與不合比例的固定輸出 | 重新帶入來源並選擇支援該比例的靜態規格 |
| 把 MJ 複製稿交給其他模型 | 完整保留原文，DLL 不執行 MJ 指令 | 可選「本次只取描述」。僅對已辨認的 AI 來源略過參數尾段與開頭圖片網址。不會把網址當成已上傳圖片 |
| 長度、張數、Seed、品質、尺寸或模式超界 | 阻擋，保留原稿及設定。沒有自動截斷、加價或切換模型 | 核對提示與所選模型。使用多張連續 Seed 時連最後一張也要在範圍內 |

目前 21 個可選圖像模型中，18 個支援 `4:5`。此數字是本次專案設定的測試結果。新增或停用模型時由 [模型清單](../../webapp/src/lib/dllPicProClient.js) 重新計算。相容名單只說明比例，缺圖等其他條件仍需另行通過。圖片是否真有合適的人物與服裝，仍由使用者檢視。

### 參考圖的次序與用途

[Seedream 5.5](comfy-seedream55-v1.md) 最多十張。依原稿、人物與服裝、人物、服裝、場景五種選項隨圖移動或移除。「依原稿」不加文字。其餘選項在送出前呈現按目前圖號產生的英文用途，與原稿合併核對長度。兩張圖分別指定人物與服裝時，內建參考人物文字仍可能指同一張，需核對原稿。移動圖號只更新 [系統撰寫的用途](../../webapp/src/lib/dllReferenceRoles.js)，手寫圖號保留。Seedream 5.0 Pro 的臉部參考與這條路徑分開。

## 程式邊界

1. [文字帶入](../../webapp/src/lib/dllPromptReview.js) 使用來源版本、模板 ID、自訂附加長度及 [MJ 參數解析](../../webapp/src/lib/engine/midjourneyParameterTail.js) 確認可選範圍。無法確認時不提供該操作。附加及參考圖用途均不可污染收藏或工作台的原文。
2. [圖像面板](../../webapp/src/components/DllPicProPanel.jsx) 建立本次輸入。[核對畫面](../../webapp/src/components/DllGenerationReview.jsx) 顯示來源、輸入方式、圖片數量、請求模型與長度。`reviewGeneration` 只回報問題和注意事項。`generationSnapshot` 供舊序列化路徑使用，不能用它判斷是否可正式排入。
3. [排程控制](../../webapp/src/lib/dllWorkspaceController.js) 在儲存新任務前呼叫 [snapshotForQueue](../../webapp/src/lib/dllGenerationReview.js)。寫入獨立副本，保留 `promptContext` 與 `requestInfo`。實際提交前呼叫 `validateWaitingSnapshot`，重新核對設定。新任務的服務、模型、品質、輸入方式、參考圖數量或長度與原紀錄不合時停止，不把工作轉送到另一個模型。舊任務仍使用原介面。已送出任務的復原只走既有查詢路徑。
4. 經代理的長度依 [前端正規化](../../webapp/src/lib/providerContract.js) 及 [共用請求契約](../../functions/shared/imageProviderContract.json) 檢查。以去除首尾空白後的 UTF-16 單位計，包含 Seedream 用途。有些字元會占兩個單位。不得與位元組、英文單字或 token 混用。Ideogram 4.5 的 10,001、Seedream 5.5 的 30,001 與 Z-Image 的 2 個單位均會被擋下。OpenAI 代理目前為 3 至 30,000。Google 與 xAI 直連不套用代理的最小長度。
5. [GPT Image 2.6 設定](../../webapp/src/lib/openaiImage26.js) 在非 SVG 時支援 1、2、4 張，其他現行生成路徑按既有選單為 1、2 張。Comfy 依流程逐張處理。`Seed + 張數 − 1` 必須小於工作流上限，合作夥伴圖像節點與自有工作流分開判斷。FLUX 3.1 不使用輸入 Seed。MOSS 自動觸發詞與臉部參考前置指令會另外提示，不寫回手稿。

## 供應商資料與本專案接入範圍

以下是 2026-12-13 整併規範時的查核資料。供應商能力會更新。接入新選項時要另查實際工作流、模型 ID、服務端驗證及帳號權限，並補齊本機測試。

| 參考資料 | 本專案使用方式 |
| --- | --- |
| [xAI Quality 遷移公告](https://docs.grok.com/developers/migration/imagine-image-quality-nov-2) 與 [圖像生成](https://docs.grok.com/developers/model-capabilities/images/generation) | 自 2026-11-02 起舊 Quality 名稱轉接至 2.0 的 low。新 Quality 任務明示 `grok-imagine-image-2.0` 和 `low`，保留選項鍵、舊任務與一般版 `grok-imagine-image` |
| [Google 圖像模型](https://aistudio.google.com/docs/image-generation) 與 [2 Lite](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite-image) | Nano Banana 2.1 是這裡的文字寫法。若選 2 Lite，請求 `gemini-3.1-flash-lite-image`。本專案 Google 圖像路徑目前使用文字 |
| [Midjourney 版本](https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version) 與 [參數位置](https://docs.midjourney.com/hc/en-us/articles/32859204029709-Parameter-List) | 參數放在正文尾端。保留舊卡與新工作台的 F 設定。DLL 未接入原生 MJ 生成 |
| [OpenAI 圖像提示指南](https://developers.openai.com/api/docs/guides/image-prompting#gpt-image-2.6-guide) | Flare、Sunburst 都有既有編輯路徑。編輯原圖時分清欲保留的身分、材質、姿勢和欲變更的部分。文字提醒不會自動改稿 |
| [Seedream 5.5](https://seed.bytedance.com/en/seedream5_5) 與 [FLUX 3.1](https://bfl.ai/blog/flux-3-1/) | 5.5 經本專案的多圖順序流程。FLUX 3.1 在此仍使用 [文字生圖工作流](comfy-flux31-image-v1.md)，不能承接要求上傳完整人物圖的任務 |
| [Z-Image Turbo 模型卡](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo) | 以正向可見資訊描述衣物。[本專案工作流](../../functions/src/comfyWorkflows/zImageTurbo.json) 使用 `ConditioningZeroOut`，未新增通用負向詞串 |
| [Wan 影片提示指南](https://www.alibabacloud.com/help/en/model-studio/wan3-video-generation-prompt-guide) | 影片仍按 [DLL_VIDEO Pro](dll-video-pro-v1.md) 區分首幀與參考素材。此次不改影片模型或其輸入契約 |

## 驗收與限制

從根目錄執行以下檢查。瀏覽器使用 [專案驗收環境](frontend-visual-validation.md) 的 5175 埠及隔離資料。包含手改原稿、網址、MJ 參數、略過模板、第二張 Seed、參考圖移動、排入與舊任務重驗。模型選擇及輸入驗證若有變更，仍需依 [AGENTS.md](../../AGENTS.md) 執行適用的前後端完整驗證。

```sh
node --test webapp/src/lib/dllGenerationReview.test.js webapp/src/lib/dllPicProClient.test.js webapp/src/lib/dllWorkspaceController.test.js webapp/src/lib/promptWritingVersions.test.js webapp/src/lib/providerContract.test.js
node scripts/model_preflight_matrix.mjs
node scripts/model_preflight_browser.mjs
```

[本機矩陣](../../scripts/model_preflight_matrix.mjs) 以八方位、13 個輸出寫法、四個附加模板、兩種人物來源與 21 個模型檢查 17,472 組。9,888 組符合輸入條件，7,488 組預期缺圖，96 組預期比例不符。後兩類須確認排入前被阻擋。這不代表實際請求數、服務可用率或模型成功率。[瀏覽器測試](../../scripts/model_preflight_browser.mjs) 使用合成圖片及模擬回覆，不送出付費請求。

如另獲授權做實圖比較，固定人物、衣物、照明、尺寸、品質與參考圖，只變動待比較的寫法。先按模型分組，盲評穿著方向、前後五金、材質、人物辨識、姿勢、構圖和可用性。回報逐例失敗、重試及每張可用成果的成本，分開記錄供應商改寫、拒絕及技術錯誤。
