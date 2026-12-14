# Virtual Photography Studio 新 Session 開場範本

在原專案 `/Users/cooperfu/Projects/Virtual_Photography_Studio` 開一個新對話。從下面三種範本選一個，替換方括號即可。每個範本都能獨立使用。若介面改動是為了串接一個模型，可把兩者放在同一個模型任務。

這份範本是個人工作輔助。專案規範以當次確認的版本為準。2026-12-13 暫緩 Chrome 的 IndexedDB 切換，維持已切換的內建瀏覽器。除非另外提出需求，後續工作不處理這項遷移。

## 1. 一批資料庫內容

建議標題「資料庫｜外套與皮帶｜背面可見細節」

```text
本次要在 Virtual Photography Studio 新增或調整 [項目清單、用途、參考圖或原文]。預期 [適用情境、鏡位、是否參與隨機]。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再查適用的作者指南與規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

先查重並指出每項的實際維護來源。一般目錄依 knowledge_base/catalog/README.md，指定動作、角色專屬資料或固定場景按各自來源處理。若涉及穿搭，依 Docs/specs/prompt-engine-wardrobe-v2.md 檢查 garmentStructure、八方位、遮擋與配色。請以一個代表項目示範預期結果，說明對 ID、排序、語意、舊收藏回填及輸出的影響，以及本批需要的驗證。

先提供方案，等我確認再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

## 2. 一條 UI/UX 使用流程

建議標題「UIUX｜Prompt 預覽到 DLL_PIC Pro｜減少重複操作」

```text
本次要改善 Virtual Photography Studio 的 [使用流程]。目前從 [入口] 經過 [操作] 到 [結果]，困擾是 [問題]。希望 [驗收時能觀察到的改變]，保留 [必要行為]。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md，再讀 Docs/specs/studio-integrated-upgrade-v1.md、Docs/specs/frontend-visual-validation.md 與功能規格。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

請用現有流程說明問題，列出改前與改後步驟，提供首選方案及簡單線框，標明桌機和手機的差異、空白、載入、錯誤、取消和回到上一頁時的狀態。檢查是否影響其他工作區、鎖定、預覽、複製、匯入及收藏。說明需要驗收的範圍。

先討論，等我確認互動與版面再實作。不要修改檔案、提交、推送、部署、付費生成或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

## 3. 一個 DLL_PIC Pro 模型或版本

建議標題「DLL_PIC Pro｜供應商與模型版本｜可行性與串接」

```text
本次要評估 Virtual Photography Studio 的 DLL_PIC Pro 串接 [供應商、模型、版本、連結或工作流]。主要用途是 [文字生圖、參考圖、編輯等]。希望保留 [既有模型及功能]。

請先唯讀核對目錄、main、HEAD、遠端 main、worktree、未提交內容和相關差異。先讀 AGENTS.md、Docs/current_project_state.md、Docs/session_onboarding.md、Docs/specs/model-generation-preflight-v2.md 和相關供應商實作。區分歷史紀錄、已提交版本與本機修改，保留其他 Session 的工作。

查核最新官方規格並附來源。分開說明必要與選配元件、平台實際支援、參考圖數量與順序、比例與尺寸、參數、成本和未確認事項。對照現有 Prompt 寫法、實際送出模型、排隊及提交前檢查、舊任務與歷史還原。列出前端、Functions、外部服務各自需要的修改，以及能離線驗證和需另行實測的部分。

先評估，等我確認再實作。不要匯入權重、送出生成、改動雲端、修改檔案、提交、推送、部署或操作真實收藏。Chrome 的 IndexedDB 切換維持暫緩。
```

## 方案確認後，在同一個 Session 繼續

### 授權本機實作

```text
採用上面的 [方案與範圍]，可以開始本機實作。先重查版本、未提交內容和重疊檔案。依 AGENTS.md 及對應規格補測試、執行適用驗證與瀏覽器驗收。保留既有 ID、歷史基準、舊資料相容性和其他 Session 修改。測試用隔離資料。範圍內可自行修正及重測。回報變更檔案、驗收結果、既有問題與未驗證項目。先不 stage、commit、push、部署、匯入權重、付費生成或操作真實收藏。
```

### 確定要交付時再發送

```text
本次驗收通過後，只 stage 本次核准的變更，檢查 staged diff 後 commit 並 push 至 main。確認遠端 SHA、CI 結果與適用的既有 Pages 發布狀態，分別回報。若有其他 Session 已暫存的內容、未推送提交或共用檔案異動，先確認可安全分離，不能混入本次交付。不額外部署 Firebase 或其他服務，不執行付費生成或資料遷移。
```

## 同一件工作需要換 Session 時

先在舊 Session 貼下列文字，再將產出的交接摘要貼到同專案的新對話。若有未提交工作，先讓舊 Session 停止編輯。新對話開始前，確認舊對話沒有仍在執行的寫入或發布流程。

```text
請停止新增修改，整理一份可直接貼到新 Session 的短交接。列出目標和已確認決策、實際分支與 HEAD、已修改但未提交的檔案及歸屬、已跑的測試與結果、commit／push／CI／正式發布各自的狀態、剩餘問題、下一個具體動作及暫緩事項。附上必要規格和證據路徑，避免放入金鑰、私人收藏或整段對話。提醒新 Session 先唯讀驗證現況，依我在新對話給的範圍繼續。
```
