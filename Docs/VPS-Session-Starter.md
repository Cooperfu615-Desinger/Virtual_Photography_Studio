# Virtual Photography Studio 新 Session 使用手冊

2026-12-20 · [開啟可搜尋、可複製的 HTML 版](VPS-Session-Starter.html)

選一份唯讀範本 → 確認方案 → 授權實作 → 驗收與交付

## 快速開始

在 Codex 選擇原專案，開一個新對話。複製通用指令或一份專用範本即可，兩者不必重複貼。把方括號換成你的需求。不確定的欄位填「待確認」。搜尋可用「手勢」「滑肩」「CI」或模型名稱。

### 通用開場指令

還不確定要改哪個模組時，從這裡開始。

```text
本次在 Virtual Photography Studio 要處理 [目標]。目前 [操作與實際結果]，希望 [可驗收的結果]。請保留 [不可改變的行為]。參考資料在 [路徑或連結]。

請先說明你對現況的理解，找出真正控制這項行為的來源，列出建議方案、相容性風險、影響檔案及驗收方法。把已查證事實、推測與待確認決策分開。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### 建議的 Session 分類

標題用「工作類型｜對象｜可驗收結果」。一批同類資料、一條操作流程、一個模型版本各開一個 Session。模型必要的控制項可以一起處理。若改動會影響所有模型，另開共用引擎任務。例「神情姿態｜左手臉旁 V｜換寫法後保留左右手」。

## 如何理解目前專案

專案路徑　/Users/cooperfu/Projects/Virtual_Photography_Studio　｜　Prompt Engine v3.0 基準 afadb7e5，圖鑑 V2.0 本機驗收 7046726a。每次以實際 checkout 與遠端為準。

### 01　先讀規範，再看程式

依序讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查對應規格與實際來源。只有缺少歷史脈絡時才讀 Docs/conversation_handoff.md。舊對話與交接摘要是線索，不能代替目前程式或新授權。

### 02　分清資料、輸出和送出

目錄選值與鎖定 → 鏡位、姿勢及穿搭解析 → 各模型文字與寫法 → 預覽或複製 → DLL_PIC Pro 排隊與送出。Saved Cards 另存選值和當時原文。追查問題時先找第一個產生差異的環節。

### 03　辨認工作區與歷史名稱

六區包含 Prompt 工作台、角色建模、場景建模、DLL_PIC Pro、DLL_VIDEO Pro 和 Saved Cards。Gpt 對應 grokPrompt，Grok/Z-Image 對應 zImagePrompt，AI 對應 midjourneyPrompt。欄位名稱不能用來判斷最終送出的模型。[Prompt 工作台 V5](specs/prompt-workbench-v5.md) 桌機自 1280px 起採三欄獨立捲動，801–1279px 為兩欄，800px 以下為單欄。選擇單人，開啟拍攝設定編輯。切換分類時，確認細節只顯示所選項目與相關設定，並檢查縮圖直達。雙人與觀察式抓拍有自己的三欄畫面，直接在圖庫點選，並檢查固定、分項抽選、復原與連拍三張。角色建模也是三欄畫面，先在角色圖庫挑人，衣櫃用造型換裝，檢查各角色分開記、復原、六種輸出與帶回工作台。依模式檢查 GPT Image、Z-Image、Midjourney、Grok Imagine、NanoBanana 及適用的胸上特寫照與全身照。複製含生效附加。快速生成預設跟隨閱讀版本的原稿，可手動指定。切換不送出任務。收藏沿用原稿。V5.5 在設定提供淺色、深色與跟隨系統。介面使用共用顏色變數。從根目錄執行 node scripts/workbench-v5/browser.mjs，確認六區明暗外觀、三模式按鈕位置及閱讀對比。驗收使用隔離資料，不啟動付費生成。

### 04　如何讀驗收結果

本機測試、瀏覽器操作、遠端 SHA、CI、正式發布和模型實圖各有獨立證據。例子是 Wardrobe v2.1 已通過文字回歸，仍須用實圖確認背片、滑肩與衣襬。Chrome 的 IndexedDB 切換維持暫緩，除非另行重啟。

### 05　Prompt Engine v3.0｜七組文字來源

單人及參考人物各 13 款，雙人 11 款。Gpt、Nano Banana 2.1 各一款，Z-Image 兩款、MIDJOURNEY 四款、Grok Imagine 三款。單人另有胸上特寫 4:5、全身角色照 9:16。新寫法以 WRITING_VERSIONS 與實際輸出清單為準。

### 06　B 神情姿態 v2.0｜先判斷是否生效

一般人物依外觀、表情、頭向、注視方向、眼神氛圍、手勢、道具用法、頭頸配件排列。performanceProjection.js 逐人解析占手、接觸與遮擋。胸上可省略髖部道具。指定動作、自拍及舊版原生描述沿用原來源。詳見 Docs/specs/prompt-engine-v3.md。

### 07　C 穿搭｜鏡位、分層與飾品

依 Wardrobe v2.1 檢查每位人物的前後面、內搭、外套、單雙肩與手動替換。腰鍊、褲鏈、身體鍊依固定點及穿戴層次處理。不可只因裁切刪除整件服裝。全身角色照保留完整造型。

### 08　DLL 與收藏｜先確認資料邊界

DLL_PIC Pro 分開核對文字來源、圖片、實際模型及請求。DLL_VIDEO Pro 方案 E 分開驗收素材帶入、AI 導演助手分析、套用與影片生成。快速優化會直接發送文字請求，分段時間軸由影片秒數決定。Saved Cards 保留原文與選值，匯入、再生成、跨裝置同步分別測試。內建瀏覽器與 Chrome 的儲存狀態分開核對。

### 09　共用圖鑑 V2.0｜圖片、選值與回退

工作台左欄列出這次抽到的項目，圖卡進入拍攝設定，圖釘固定，並可回到最近 10 組。選圖即套用，可在同次編輯中復原或重做。場景建模在圖庫點選地點，帶回工作台須確認一次。圖片依正式 ID 與變體查找，不改 Prompt 或舊收藏。公開資產上限 64 MiB，單檔 512 KiB。根目錄執行 python3 scripts/check_public_assets.py 與 node scripts/atlas_inventory.mjs，區分未配圖與失效檔案。圖鑑依可見範圍分級載入，外部 CDN 預設關閉。 參閱[維護指南](visual-atlas-maintenance.md)。

## 工作專用 Session

每張卡片都是可獨立貼上的唯讀開場指令。先確認方案，再選下一節的實作授權。

### 資料庫｜一批內容

例：外套與皮帶的背面可見細節

```text
本次要在 Virtual Photography Studio 新增或調整 [項目清單、用途、參考圖或原文]。預期 [適用情境、鏡位、是否參與隨機]。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先讀 knowledge_base/catalog/index.json。一般目錄的內容只改索引指定的分類 JSON，保留 ID、別名順序與 meta.semantic，新增 ID 登錄 id_registry.json。資料庫與六份知識庫 Markdown 由工具產生。指出 REGISTRY_BASE_COMMIT 選取、同步、歷史及嚴格完整性檢查方式。先查重並指出每項的實際維護來源。一般目錄依 knowledge_base/catalog/README.md，指定動作、角色專屬資料或固定場景按各自來源處理。若涉及穿搭，依 Docs/specs/prompt-engine-wardrobe-v2.md 及 Docs/specs/wardrobe-layering-v2.1.md 檢查 garmentStructure、construction、八方位、遮擋與配色。請以一個代表項目示範預期結果，說明對 ID、排序、語意、舊收藏回填及輸出的影響，以及本批需要的驗證。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### 共用圖鑑｜素材與操作驗收

例：檢查表情強度、地點視角或縮圖失敗。

```text
本次要檢查 Virtual Photography Studio 共用圖鑑的 [欄位、選項、變體與問題]。

請先唯讀確認目錄、main、HEAD、worktree 與未提交差異。讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md、Docs/specs/visual-atlas-v2.md 和 Docs/visual-atlas-maintenance.md。核對正式 ID、變體、素材版本、選值與鎖定規則。分開說明公開縮圖、放大圖、舊圖及文字回退。

提出最小修改、容量預算、桌機與手機驗收、同種子比對及版本回退方案，等我確認再實作。不要產圖、上傳、覆寫原圖、操作真實收藏、切換 IndexedDB、提交、推送或部署。
```

### UI/UX｜一條使用流程

例：縮短從 Prompt 預覽到 DLL_PIC Pro 的操作

```text
本次要改善 Virtual Photography Studio 的 [使用流程]。目前從 [入口] 經過 [操作] 到 [結果]，困擾是 [問題]。希望 [驗收時能觀察到的改變]，保留 [必要行為]。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再讀 Docs/specs/studio-integrated-upgrade-v1.md、Docs/specs/frontend-visual-validation.md 與功能規格。驗收 UI 時檢查淺色、深色與跟隨系統，記錄三模式切換前後的按鈕位置。工作台另讀 Docs/specs/prompt-workbench-v5.md，檢查七組輸出切換、複製與快速生成來源跟隨及手動指定。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

請用現有流程說明問題，列出改前與改後步驟，提供首選方案及簡單線框，標明桌機和手機的差異、空白、載入、錯誤、取消和回到上一頁時的狀態。檢查是否影響其他工作區、鎖定、預覽、複製、匯入及收藏。說明需要驗收的範圍。

先討論，等我確認互動與版面再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### DLL_PIC Pro｜一個模型或版本

例：加入新模型並保留舊版工作流

```text
本次要評估 Virtual Photography Studio 的 DLL_PIC Pro 串接 [供應商、模型、版本、連結或工作流]。主要用途是 [文字生圖、參考圖、編輯等]。希望保留 [既有模型及功能]。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md、Docs/specs/model-generation-preflight-v2.md 和相關供應商實作。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

查核最新官方規格並附來源。分開說明必要與選配元件、平台實際支援、參考圖數量與順序、比例與尺寸、參數、成本和未確認事項。對照現有 Prompt 寫法、實際送出模型、排隊及提交前檢查、舊任務與歷史還原。列出前端、Functions、外部服務各自需要的修改，以及能離線驗證和需另行實測的部分。

先評估，等我確認再實作。不要匯入權重、送出生成、改動雲端、修改檔案、提交、推送、部署或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### Prompt Engine｜輸出規則

多個單品或模型共同發生的問題。

```text
本次在 Virtual Photography Studio 要分析 [輸出問題]。以 [選值、模型寫法、預期文字] 重現。先讀 Prompt 壓縮指南、promptOutputContracts.js 及 representativePromptFixtures.js。用相同種子與選值比對實際輸出，區分資料、解析、渲染與送出差異，依 Docs/specs/prompt-engine-v3.md 檢查單人與參考各 13 款、雙人 11 款的適用範圍。對照 scripts/prompt_v3_matrix.mjs，檢查語意、角色、順序、次數、裁切、DLL 文字與舊卡原文。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### B 神情姿態｜手勢與表情

例：觸耳環、低頭、右手咖啡。

```text
請依 Docs/specs/b-performance-v2.md、head-gaze-v2.md 及 prompt-engine-v3.md 分析 [指定動作、手勢、道具、表情、頭向與眼神]。固定種子比較無手勢、左右手、雙手及占手衝突，核對 active、paused、rows、裁切與解除後恢復。區分文字缺漏、接觸位置不明與實圖偏差，保留現有嘴型政策。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### 指定動作｜站坐跪躺與支撐

例：側躺時支撐手又拿了道具。

```text
分析 [動作、支撐物、場景與機位]。從 specifiedActions.js 及適用的姿勢作者指南追蹤身體朝向、重心、手部占用、接觸點、自拍接管及景別投影。列出可用與暫停組合，維持共用姿勢原文，不重啟已退役的 Pose Composer 控制。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### C 飾品｜穿戴與接觸

例：左耳與右耳不同款、三層項鍊。

```text
依 Docs/specs/jewelry-accessories-system-v1.md 分析 [款式、材質、左右側、層次與接觸動作]。逐項檢查正背面、腰帶固定點、穿戴轉手持及雙人換位。比較移除單一欄位前後的語意，確認款式、顏色、位置沒有遺失或重複。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### 場景與攝影成像｜構圖及光線

例：仰拍時地面、天空與人物光向矛盾。

```text
分析 [場景、景別、俯仰、環繞、光線、鏡頭]。先查 Docs/specs/scene-section-c-authoring-guide.md，區分一般、固定場景與 Observation Capture。固定人物和種子，逐次只換一個攝影條件。核對實際鏡位、支撐、可見區域與各輸出適用的例外，不把主 GPT 的特例擴及其他寫法。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### Wardrobe｜生成結果分析

例：Grok 背面皮衣開洞、肩帶位移。

```text
本次在 Virtual Photography Studio 要逐張分析 [圖片目錄]，對照 [測試 Prompt、模型與版本]。先讀 Docs/specs/wardrobe-layering-v2.1.md。逐圖列檔名、鏡位、背片、肩線、穿袖、衣襬與內搭。遮擋或分組不明要標記，勿自行改檔名。分開統計並提出單一變因的下一輪測試，不送出生成。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### 角色與場景｜匯入還原

例：角色更換服裝後，場景導回仍保留身分。

```text
本次在 Virtual Photography Studio 要檢查 [角色或場景] 從 [入口] 到 [目的工作區] 的匯入。追蹤身分、造型、場景幾何、姿勢、鎖定及覆寫順序。角色卡保留永久身分與 identityAndBody，固定場景另核對位置和支撐物。列出哪些欄位保留、替換或暫停，以及返回原畫面的驗收案例。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### DLL_VIDEO Pro｜影片工作流

例：圖片成果帶入影片模型，檢查導演助手建議。

```text
本次在 Virtual Photography Studio 要評估 [影片模型與工作流]。核對官方規格及目前平台支援，附來源。確認首尾幀、素材順序、秒數、幀率、比例、費用、任務狀態與舊紀錄還原。先讀 Docs/specs/dll-video-director-v1.md，核對九個工作流及新增模型的指引。以 scripts/video_director_browser.mjs 離線驗證文字、圖片、提案、過期防護及復原。確認 Callable 冷啟動、繁中時間軸與首尾幀契約。Functions 部署與付費 API 各自等明確授權，限指定函式，逐筆核對 directorUsage，不自動重送。區分原生 MiniMax H3 與 Pika Flex 的輸入契約，核對訪客草稿、登入切換及待確認任務。提出離線模擬方案，不上傳素材、不呼叫生成、不變更雲端。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### Saved Cards｜儲存與同步

例：容量不足、跨瀏覽器差異、重複收藏。

```text
本次在 Virtual Photography Studio 要唯讀診斷 [現象及瀏覽器]。先讀 Docs/specs/saved-cards-persistence-v1.md。從程式和去識別化證據區分 localStorage、IndexedDB、Firebase、登入身分與同步狀態。列出可能原因、備份核對方式及回復策略。不要讀取私人收藏內容、寫入、清空、遷移、補同步或切換開關。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

### 故障排查｜回歸與 CI

例：更新後某次測試或發布失敗。

```text
本次在 Virtual Photography Studio 要追查 [錯誤、版本、重現步驟或 CI 連結]。定位第一個失敗步驟，比對最後成功版本，區分本次回歸、既有問題及環境因素。核對工作流程所用 Node 版本、檔案是否在測試中變動、CI 分流與 Pages 實際 SHA。先列證據與最小重現方案，不重跑遠端作業、不修改測試標準。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

## 統一實作與交付指令

方案確認後留在原 Session。一般工作依序使用 A、B。大型改版直接選 C，明確授權分階段實作、本機提交及最終一次推送。

### A　授權本機實作

只修改與驗證。

```text
採用上面的 [方案與範圍]，可以開始本機實作。先重查版本、未提交內容和重疊檔案。重讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md 及適用規格。依變更範圍補測試、執行適用驗證與瀏覽器驗收。保留既有 ID、歷史基準、舊資料相容性和其他 Session 修改。測試用隔離資料。範圍內可自行修正及重測。回報變更檔案、驗收結果、既有問題與未驗證項目。先不 stage、commit、push、部署、匯入權重、付費生成或操作真實收藏。
```

### B　授權提交與推送

驗收通過後才貼。推送 main 可能觸發既有 Pages 流程。

```text
本次驗收通過後，只 stage 本次核准的變更，檢查 staged diff 後 commit。推送前重新查遠端 main，逐筆核對全部待推送提交的作者、用途與差異。含他人未完成或歸屬未明提交時先停下協調。確認無誤才 push 至 main。確認遠端 SHA、CI 結果與適用的既有 Pages 發布狀態，分別回報。若有其他 Session 已暫存的內容、未推送提交或共用檔案異動，先確認可安全分離，不能混入本次交付。不額外部署 Firebase 或其他服務，不執行付費生成或資料遷移。
```

### C　大型改版｜分階段提交、一次推送

每階段只在本機 Commit。全部通過才 Push 到 main。

```text
依已核准的 [計畫、範圍與驗收條件] 自主完成各階段。先重讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md 及適用規格，核對目錄、worktree、分支、HEAD、遠端 main、暫存與未提交差異。保留其他 Session 工作、既有 ID、選值、歷史基準及相容性。

建立進度與測試紀錄。每階段補回歸案例、執行適用驗證，通過後僅暫存本階段檔案並獨立本機 commit，中間不 push。失敗時修正本次問題並重測，不降低標準或重錄基準。整批自動化與隔離瀏覽器驗收完成後統一更新相關規範，核對 Session Starter HTML 和 Markdown，驗證文件後完成最終提交。

推送前重查遠端 main，逐筆核對所有待推送提交的作者、用途和差異。有未完成或歸屬不明的其他提交先停下協調。確認後將整批一次 push 至 main，追蹤同一 SHA 的 Actions，確認 Pages 部署版本或依規則略過。若失敗，依 AGENTS.md 修正並重新驗證交付。

不操作真實收藏、不遷移資料、不切換 Chrome IndexedDB、不匯入權重、不付費生成、不額外部署。除必要決策、權限或真正阻塞外，完成後統一回報版本、測試、CI、部署及未驗證事項。
```

### 驗證怎麼選

純文件先查連結、路徑和 git diff --check。局部英文文案須符合 Docs/specs/local-prompt-copy-validation-v1.md，CI 另依登錄條件判定。只改元件、樣式、按鈕文字或示意圖時，在 webapp 執行 npm run test:interface、npm run check:interface、npm run lint 和 npm run build，並實際看過畫面，不必先跑完整測試。涉及組裝、相容性或可見性時，依 AGENTS.md 完整驗證，包含相同種子前後比較、Prompt 品質與嚴格稽核、前端測試、lint、build 和六區桌面及手機驗收。供應商共用契約另驗 Functions。

### CI 與正式站

對照 Docs/specs/ci-docs-only-v1.md、ci-prompt-copy-v1.md 和 ci-interface-v1.md。介面修改走較短的檢查後部署，完整測試由每日驗證補上。文件副檔名不保證走簡化流程。每日檢查不代替當次 CI 或部署證據。

## 同時開多個 Session

建議平行分析、依序寫入。不同對話可能共用同一份 main、暫存區、瀏覽器資料及開發伺服器。

### 如何分工

例如讓 A 研究模型文件、B 整理 UI 流程、C 實作目錄。只有 C 寫入。資料庫同步會連帶更新生成檔，兩份不同分類也可能碰到同一個 database.json。引擎、共用文件、測試基準及發布由同一個 Session 統籌。完整回歸期間固定來源，避免其他寫入使歷史快照失效。

### 可附在開場的分工限制

貼在每個平行任務末尾。

```text
你負責 [任務與允許範圍]，目前模式為 [唯讀分析／已核准的本機實作]。其他 Session 正在處理 [工作與檔案]。先確認 Git 狀態和重疊範圍，勿自行切分支、建立 worktree、清除修改、重啟他人的服務或提交。若需改動共用來源，先列出相依項目並交由 [整合 Session] 統一處理。
```

## 何時換新 Session

同一目標的討論、實作、驗收和小修可沿用原對話。當驗收目標改變、舊規格與新決策混雜、需要反覆澄清版本，或大型改版已結案時，建議交接。

### 舊 Session　產生交接摘要

交接前先停止寫入，確認沒有仍在進行的同步、提交或發布。

```text
請停止新增修改，整理一份可直接貼到新 Session 的短交接。列出目標和已確認決策、實際分支與 HEAD、遠端 main、全部待推送提交與作者、已修改但未提交的檔案及歸屬、已跑的測試與結果、commit／push／CI／正式發布各自的狀態、剩餘問題、下一個具體動作及暫緩事項。附上必要規格和證據路徑，避免放入金鑰、私人收藏或整段對話。提醒新 Session 先唯讀驗證現況，依我在新對話給的範圍繼續。
```

### 新 Session　接手既有工作

附上摘要，先核對版本差異。

```text
本次在 Virtual Photography Studio 接手 [任務]。以下是上次交接摘要。請比對目前版本、未提交檔案歸屬、測試證據及未完成條件，先列出與摘要不同的地方及下一步。不要沿用舊對話的寫入或發布授權。
[貼上交接摘要]

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

## 最終建議

日常先用三類常用範本。資料新增按批次，UI/UX 按完整流程，模型串接按供應商與版本。遇到跨模型共通問題，再獨立開 Prompt Engine 工作。

### 何時合併工作

如果兩件事可以分別驗收和回退，通常值得分開。如果一項模型功能需要特定介面才能使用，就一起完成。涉及架構、工作區或驗證流程時同步檢查兩份手冊。長期決策寫回專案規格，對話只保留當次工作需要的脈絡。
