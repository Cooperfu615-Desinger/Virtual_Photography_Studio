# 工作台、生成與收藏整合規格 v1

**2026-12-13　整合後續**　[服裝與鏡位](prompt-engine-wardrobe-v2.md) 新增單雙人方向、分層、套裝替換及純文字回填。[圖像送出前核對](model-generation-preflight-v2.md) 補上寫法、模板、模型、圖片用途與排入限制。六區導覽、收藏切換設定及舊資料保護依下方規則。新驗收紀錄另見 [逐階段報告](../projects/prompt-engine-v2/progress.md)。

2026-12-12 · 產品提交 `f0ee1fff` · [改版前基準](../reports/studio-upgrade-2026-12-12/baseline.md) · [整合驗收](../reports/studio-upgrade-2026-12-12/acceptance.md)

本規格記錄本輪實際交付行為。日常使用走受保護的舊收藏來源。逐卡資料庫只在隔離測試中開啟。額度與生成權限的後端程式已納入版本管理，部署及線上查核分開記錄。各專題文件中較早的日期與當時驗收結果保留。

## 1　使用者從哪裡開始，會改動什麼

| 起點 | 使用者動作與結果 | 需要保持的資料 |
| --- | --- | --- |
| Prompt 工作台 | 首屏用「看預覽」跳到輸出，或用「快速生成」到設定。「回到編輯」回到離開前的編輯位置 | 同一份選項、目前區段與焦點。跳轉不重新抽選，也不送出任務 |
| 角色建模 | 窄版保留名稱與縮圖。匯回前顯示現有主體、將帶入的穿搭、清除的選項與保留或改變的場景和光線 | 沿用既有角色匯入及鎖定轉換。預告本身不更新 PAGE1，也不消耗一次隨機選擇 |
| 場景建模 | 選定地點後按「到工作台 D 區預覽套用」。確認後另按「套用 PAGE3 空景架構」才取代舊地點與固定構圖 | 保留工作台人物，不帶入 PAGE3 人物。光線按轉換後可用選項預告。抓拍及仰躺由原模式接管時提示原因 |
| DLL_PIC Pro | 完整版先確認來源與文字，加入待生成後保留加入當下的設定。從影片過來可將指定成果帶回影片 | 原圖、歷史任務與本次草稿分開。手動改過的自訂 Prompt 在被新來源取代前先確認 |
| DLL_VIDEO Pro | 無成果可上傳圖片或前往 DLL_PIC Pro。有多個可用成果時直接挑圖，取消或帶入後繼續設定影片 | 保留動作描述。帶入圖片不自動生成影片。先核對登入身分、原任務與素材有效性 |
| Saved Cards | 區分空庫、篩選零筆及讀取異常。分開「展開內容」「切換版本」「複製此版本」，依卡片提供可用動作 | 無回填選值時不提供相應操作。匯出的範圍、可管理範圍、雲端狀態各自顯示 |

文件語言為 `zh-Hant`。六區切換採有名稱的按鈕群組及 `aria-pressed`。設定彈出層可用 Escape 關閉。回填視窗聚焦輸入框，破壞性確認優先聚焦取消，Tab 留在視窗內，關閉後回到觸發按鈕。手機的三個主要輸出按鈕可換列，不以裁字換取單列。

實作由 [App](../../webapp/src/App.jsx) 協調六區，[modelNavigation](../../webapp/src/components/modelNavigation.js) 用既有轉換投影套用結果，[StudioDialog](../../webapp/src/components/StudioDialog.jsx) 處理焦點及取消，[VideoImagePicker](../../webapp/src/components/VideoImagePicker.jsx) 處理選圖。保留既有導覽名稱、視覺語言、一般與抓拍模式。

## 2　文字去向與輸出相容性

| 動作 | 取用的文字 | 後續變更 |
| --- | --- | --- |
| 寫筆記、切換筆記 | 本機 `vps.page1.promptNotes`，最多三筆 | 只改筆記。跨分頁同步不強制切換當前筆記 |
| 帶入附加 | 將當下筆記複製到自訂備註，啟用附加 | 不同的既有備註須確認取代，取消維持原狀。兩邊可各自編輯，清除附加保留筆記 |
| 工作台預覽、複製、明確帶入圖像完整版 | 原版本加生效的附加，沿用 [MJ 參數排序](page1-prompt-appendices-v1.md) | 再帶入前檢查自訂稿。歷史帶入值與現況不相符時提示核對全文 |
| 加入最愛、工作台快速生成 | 原始版本 | 不跟著自訂附加改寫。既有卡片的原文及選值保留 |
| 排入任務 | 當時的 Prompt、模型、參考素材與設定 | 切區、改筆記及修改工作台不回寫排入的快照 |

保留七組輸出及現有實際可用子集。歷史映射為 `Gpt → grokPrompt`、`Grok/Z-Image → zImagePrompt`、`AI → midjourneyPrompt`。保留舊卡欄位、別名、鎖定 ID、順序及來源。這批沒有新建 catalog ID、重錄歷史基準或改動 Prompt renderer。歷史測試只對 [已核對的檔案雜湊](../../scripts/lib/studioUpgradeHistory.json) 使用 [原始版本回放](../../scripts/lib/studioUpgradeReplay.mjs)，未識別內容仍交原檢查判定。

## 3　生成權限、估算與中斷恢復

登入、收藏同步授權、代管生成授權、自備金鑰分開判斷。僅有生成權限可使用本機收藏。代管流程先等待帳號穩定，遇到權限拒絕提示登入或切換帳號。自備金鑰缺失導向 API Keys。權限結果只供畫面指引，實際操作仍由伺服器驗證。

- [comfyCloudQuota](../../functions/index.js) 的 `action: 'access'` 先檢查代管白名單與請求帶入的 `expectedUid`，成功回傳 `canGenerate`，不查供應商餘額或產生任務。舊後端或探測結果不明時，前端保留由實際操作判定的相容途徑。切帳號後不套用前一帳號的遲來回應。
- [額度讀取](../../functions/src/comfyQuota.js) 的程序內快取最多 64 個項目、有效期 30 秒。合作夥伴模型以 UID 與金鑰摘要共用餘額及原查詢時間，重新計算本次可估價的設定。GPU 估算仍按帳號與模型、解析度、比例及相關參數分組。失敗的查詢不留作成功結果。前端額度狀態包含寬、高及參考圖數。估算不能代表實際扣款。
- [任務顯示](../../webapp/src/components/generationUi.js) 共用圖像狀態文字。`waiting` 為「待執行」，另分準備、提交、雲端排隊、生成、部分完成、完成、取消、失敗與待確認。重開後手動開始待執行清單。對送出結果不明的任務先依原識別查回，禁止把中斷當成新指令盲目重送。
- [圖像儲存](../../webapp/src/lib/dllWorkspaceStorage.js) 延用 `dll_pic_workspace_v1`，IndexedDB 版本 2 保留 `tasks`、`drafts`，增設 `summaries` 與 `previews`。升版逐筆建立摘要，歷史先讀摘要，取用完整素材時再讀原任務。進度更新不覆寫原圖，已刪任務不可再掛回遲來的預覽。
- [影片儲存](../../webapp/src/lib/videoWorkspaceStorage.js) 延用 `dll_video_workspace_v1`，版本 2 由 `workspaces` 保存設定與摘要，`media` 放素材。舊快照保留到成功存入新版。送出前保存當次設定及 `dll_video_pending_v1:<uid>` 的小型任務標記，標記不放 Prompt 或網址。訪客草稿僅在當前分頁記憶體，重整會清除。登入後已有帳號草稿或未決任務時先保護帳號資料，依畫面決定是否帶入訪客設定。

## 4　收藏的兩條儲存路徑

### Saved Cards 清除操作（2026-12-13）

[收藏工具列](../../webapp/src/components/SavedCardsWorkspace.jsx) 將兩種清除操作放在 Download、Import 旁。來源與張數沿用目前清單，Compact、Detail 及 Load More 都不改變範圍。

| 操作 | 作用範圍 |
| --- | --- |
| Download | 下載目前篩選的 ZIP，選擇「全部來源」時下載整份清單 |
| 清除目前篩選 | 限指定來源內可管理的所有卡片，包含尚未展開的卡片。選在「全部來源」或沒有可清除的卡片時停用 |
| 清除全部收藏 | 包含篩選外的卡片。只能處理部分卡片時改稱「清除可管理收藏」，並標出實際張數 |
| 先下載備份 | 只匯出這次確認的卡片。申請下載後保留確認視窗，下載失敗就停用確認，直到重試成功或取消 |

開啟對話框時固定帳號、清單及[目標卡片](../../webapp/src/features/saved-cards/confirmedClear.js)。顯示全部、篩選及實際受影響的張數，說明本機或雲端影響。預設焦點在「取消」，送出前按 Escape 或取消都不刪除。空白或重複的識別碼、失效的確認與空範圍都不能觸發批次清除。單張刪除仍獨立確認。

### 預設路徑

[啟動判斷](../../webapp/src/features/saved-cards/storageMode.js) 在掛載收藏前執行。未加入試行且沒有新版痕跡時，沿用 [受保護的本機清單](../../webapp/src/features/saved-cards/safeLocalLibrary.js) 及 [現有收藏流程](../../webapp/src/features/saved-cards/useFavoritesWorkspace.js)。

1. 掛載只讀。讀取異常、未解 ID、資料格式或跨分頁變動不能當成空清單。寫前比對既有來源與切換標記，未改的卡片沿用原資料。
2. 整批序列化超過 2,250,000 UTF-8 bytes 或瀏覽器拒絕寫入時，不裁切清單。原先完整快照保留。當頁未保存變更須在離開前下載，可依錯誤提示重試。寫入後讀回確認，再處理舊 Feed。這個預算不等於固定張數上限。
3. 伺服器找不到的既存本機卡可能來自未同步的訪客或其他裝置的刪除。顯示清單，逐張核對後才可嘗試重新新增至目前帳號。確認時再檢查帳號與伺服器內容。
4. 未使用雲端收藏時僅移除本機已確認的卡片。登入並有收藏同步權限時，必須取得伺服器版本並完成同步才能批次清除。快取、未完成的上傳、儲存異常及帳號切換都不能授權刪除。舊模式的同步佇列只存在記憶體，批次清除不放入佇列自動重送。
5. [雲端交易](../../webapp/src/lib/favoriteTransactions.js) 只讀取確認的 ID。每批最多 200 張，按預期內容的 UTF-8 大小在 2,500,000 bytes 分批。交易重試也要核對帳號、原始欄位及雲端時間戳記。原本只存在本機的卡片若出現在雲端，視為衝突。其他裝置另加的新 ID 不在清單中。
6. 每批獨立提交。任何一批衝突或結果不明就停止，只有收到成功回覆的批次能從本機移除。帳號或本機資料已變動時不再覆寫本機。保留未完成資料，先下載備份再重新開啟核對。若同 ID 重建後連時間戳記和所有欄位都完全相同，現有格式無法辨別重建。

### 逐卡路徑

建置開關 `VITE_SAVED_CARDS_V1=true` 只供另行核准的試行，**預設關閉**。偵測到 `vps.savedCardsPersistence` 或能從 `indexedDB.databases()` 查見 `vps_saved_cards` 時，即使開關關閉也採新版讀取。讀取環境或載入新版模組發生錯誤時阻擋寫入。不能只憑關閉開關推斷已回退，尤其當瀏覽器不能列出 DB 且輔助標記也不可用時，試行前必須核實儲存能力。

| 元件 | 現行責任 |
| --- | --- |
| [durableRecords](../../webapp/src/features/saved-cards/durableRecords.js) | 快照保留 `vps.favorites`、`vps.prompts`、`vps.viewMode`、`vps.savedCardsMigration` 的原始字串與 SHA-256。支援舊物件、可對應 Feed 的 ID 及版本 2／3／4，保留未知欄位。內容比對固定物件鍵順序，雲端比較只排除 `cloudUpdatedAt` |
| [durableStore](../../webapp/src/features/saved-cards/durableStore.js) | DB 版本 1。`snapshots` 先保存原文，`cards` 建立暫存世代，重讀比對內容、順序及問題清單，`meta` 記錄狀態與生效世代。`unresolved`、舊來源變動、無法確認的世代或標記停止寫入。舊鍵不刪除 |
| [durableMutations](../../webapp/src/features/saved-cards/durableMutations.js) | 卡片變更、`syncOutbox` 待送操作與 `tombstones` 刪除意圖按需要同交易寫入，`syncBaselines` 記錄已確認的內容。交易完成才宣告本機成功，世代與修訂號防止舊畫面覆寫新結果 |
| [durableLibrary](../../webapp/src/features/saved-cards/durableLibrary.js) | 按帳號及登入次序協調載入、重試、衝突及多分頁租約。候選 UID 未經伺服器確認前不取得新卡所有權。雲端操作在原帳號處理。重開、重新連線或重試時重新核對 |
| [favoriteTransactions](../../webapp/src/lib/favoriteTransactions.js) | 沿用 `users/{uid}/favorites/{encodedId}`。從伺服器讀集合，再按有差異的卡片逐張交易。交易重試重新比對 UID、文件 ID 及預期內容。未收到確認不清除待送項。寫入量下降不代表初次讀取量也下降 |
| [LibraryStatus](../../webapp/src/components/LibraryStatus.jsx) | 分開顯示本機、草稿、未綁定、待同步、其他帳號與衝突。單卡差異先看本機及雲端內容，再決定取用或刪除哪一份。不同擁有者停止自動合併 |
| [durableRecovery](../../webapp/src/features/saved-cards/durableRecovery.js) | 核對用 JSON 標為 `backup-only`，含可讀的原始資料、草稿及其他帳號本機紀錄，應由擁有者妥善保管。僅能在空白且具指定前綴的隔離 DB 演練完整還原。缺少 DB 內容的診斷包不可還原。一般卡片交換使用原有 [ZIP 下載與匯入](saved-cards-download-resilience-v1.md) |

本機仍是同網站來源的共用清單。同步按帳號隔離，不能把本機畫面當成私人帳號隔離空間。登入時的清空只處理當前可管理範圍，保留其他帳號的副本。登出時本機刪除已綁定卡，仍會保留原帳號的待刪意圖。版本衝突或有新卡加入時須重新確認。已遭舊版截短且沒有其他副本的資料，無法由新資料庫推算補回。

## 5　發布、停止與回復

1. **前端**　逐批核對 main SHA、CI 與 Pages。入口規格以本文件及 [六區視覺驗收](frontend-visual-validation.md) 為準。生成資料庫 v2 會隨對應功能使用而開啟，獨立於收藏試行。回退前保留能讀 v2 的版本。
2. **代管後端**　另行核准後才發布 `comfyCloudQuota`。確認舊客戶端可讀額度、新客戶端權限探測可用、切換帳號不套用舊回應，再核對估算。現有 [Firestore 規則](../../firestore.rules) 不變。Pages 完成不代表 Firebase 部署。
3. **真實收藏試行前**　核實目前版本與備份，關閉所有舊寫入分頁及裝置，先確認可讀、匯出、受阻恢復與跨帳號案例，再另行決定試行範圍。環境變數影響整個建置，沒有按 UID 分批的伺服端開關。現有規則無法阻止已開啟的舊客戶端自行寫入。
4. **立即停止擴大**　原文不一致、部分保存被顯示為成功、跨帳號傳送、清空超出範圍、刪除被自動重建、重複生成或復原失敗。先停止新增試用與相關客戶端寫入，保存來源及待處理紀錄。
5. **已有新版寫入**　保留標記與 DB，使用支援相同格式的讀取程式。下載核對備份並在空白隔離庫校驗原文、順序、新卡、待送、待刪、衝突與草稿。不得用舊快照覆寫、清除網站資料或自動重送。人工核對差異並另行確認恢復操作後才可恢復同步。
