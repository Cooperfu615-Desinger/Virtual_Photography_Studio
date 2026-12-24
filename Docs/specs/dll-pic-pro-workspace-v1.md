# DLL_PIC Pro 完整版第一版

> **2026-12-25　圖庫**　「任務與歷史」側邊面板改為生成按鈕下方的任務清單和整頁圖庫。現行畫面、刪除與資料欄位以[圖庫 v1](dll-gallery-v1.md)為準，下文相關描述為歷史紀錄。

## 完整版筆記與附加（2026-12-15）

- 在「自訂本次 Prompt」下方展開「筆記與附加」。與[工作台筆記](page1-prompt-appendices-v1.md)共用同三筆文字及最後選取位置，兩個工作區各自保存已套用內容。快速生成沿用工作台原文。
- 來源文字、已編輯文字和直接輸入都能使用。正文或筆記空白時不可帶入。帶入會複製當下筆記，既有附加不同時須確認，同文不累加。可在左側或手機上方修改、清除自訂附加。清除只影響本次 DLL 草稿，保留筆記、模板與參考圖設定。
- 上方編輯框顯示實際組合文字。手改正文時，仍完整位於原尾端的附加可獨立編輯。直接修改附加段落或破壞分隔後，全文視為手動輸入。貼入文字及舊任務未提供可靠邊界時，不猜測或刪除段落。
- [草稿組合](../../webapp/src/lib/dllDraftAppendix.js)使用選填欄位 `draftAppendix`。缺省沿用來源，空字串表示已清除。重選來源或還原來源文字時回到來源本身的附加。更換寫法、略過模板、只取描述保留本次附加。MJ 已辨認的尾段留在最後。
- 預覽、字數核對、排入及立即生成共用組合文字。任務保存排入當時的文字，之後編輯筆記不影響既有任務。無須新儲存鍵或資料庫升版。

## 既有完整版規格

**2026-12-13　生成前核對**　快速與完整版共用 [核對規格](model-generation-preflight-v2.md)。核對文字寫法與模型、圖片用途、長度、張數、比例和 Seed。儲存草稿與排入任務分開判斷，待執行任務在送出前重驗。已送出的任務仍由原本查詢或復原流程處理，不能為補資料重新提交。

> **2026-12-12　內容與任務**　手動編輯的草稿在取代前確認。加入待生成只建立當次快照並顯示「待執行」。徽章、讀屏與清單共用狀態。待確認任務先查原識別。`dll_pic_workspace_v1` 升至版本 2，保留原任務，另讀摘要與預覽，進度更新不重寫素材。 詳見[整合規格](studio-integrated-upgrade-v1.md)。

> 2026-10-31 現行狀態：使用者確認 DLL 日常使用大致正常，決定更新紀錄、不因舊文件缺少逐項證據而全面重新驗收。交付核對與少數未確認事項見[使用狀態紀錄](../decisions/2026-10-31-dll-usage-status.md)。以下正文保留當時的實作／驗收狀態；「未部署」「未實測」「待驗收」等歷史文字不作目前自動待辦。此回饋不等於每個模型、尺寸、費用或異常情境均已逐項通過，既有驗收限制保持。

Status: 使用者本機驗收通過，已授權合併 main／部署；兩項新增 Functions 已啟用，實際 Cloud 功能待使用者驗收。
Date: 2026-10-19

## 目的與範圍

依使用者核准的介面示意，新增獨立 DLL_PIC Pro 分頁，保留 Prompt 工作台、角色建模、動作姿勢、場景建模的原快速面板。桌面左側設定、右側成果、成果下方任務清單；手機以設定／成果切換，任務清單保留。

- 帶入 Prompt 工作台現行六組輸出；其他工作區帶入各自實際來源。
- 可編輯本次 Prompt、貼上自訂文字、還原來源；不回寫 Prompt engine 或原工作區選值。
- 模型、比例、解析度、1／2 張；Comfy 模型可指定 Seed，第二張使用 Seed + 1，仍受模型原有限制。
- 立即生成、加入待生成、依序執行、暫停下一筆、取消待執行、已提交作業請求取消、查詢不確定作業。
- 本次／歷史成果、生成快照、沿用設定／單張 Seed、圖片下載、大圖與雙圖比較。
- SeedVR2 提升解析度：2／4 倍、保留原圖及父子關係，8192 邊長與約 32 MP 上限；費用未估算。
- 既有圖生影片入口沿用，不改影片工作流。
- 不含任意工作流編輯、LoRA 編輯、參考圖生成、平行大量生成或雲端歷史匯入。

2026-10-21 補充：Prompt 工作台快速面板「開啟完整版」可攜帶當下預覽的參考投影、附加模板與一般攝影自訂備註。完整六組來源與固定比例一起帶入；已有草稿仍需按帶入來源，自訂文字仍有覆蓋確認。快速面板生成繼續使用原始來源。只改明確帶入文字，無圖片參考能力或原生張數變更，詳見 [附加指令規格](page1-prompt-appendices-v1.md)。

## 操作流程

1. 直接開啟 DLL 分頁，或從快速面板按「開啟完整版」。已有草稿時不自動覆蓋；按「帶入來源」才更新，自訂文字被取代前確認。
   從頂部分頁進入後，按「帶入Prompt 工作台來源」會讀取目前工作台卡片的完整文字，包含所選寫法和已啟用的附加指令。帶入後可在「自訂本次 PROMPT」繼續編輯，生成及加入待生成均採用點擊當時的欄位文字。
2. 選來源或編輯本次文字，設定模型、比例、解析度、張數與 Seed。胸上／全身等來源維持固定比例；不相容模型阻止提交。
3. 立即生成，或將多筆不同設定加入清單後開始。每筆快照不受之後修改影響。暫停讓當筆結束，停止下一筆；失敗、部分完成、不確定狀態也停止後續。
4. 選圖查看、比較、下載；或沿用快照／Seed 建立新的生成設定。
5. 提升解析度另建任務，不覆蓋原圖。完成後可比較原圖與放大版本。

## 程式與儲存

- `webapp/src/components/DllPicWorkspace.jsx`：主工作區、成果、清單、放大操作。
- `DllPicProPanel.jsx`：快速／完整共用輸入，保留原按鈕與 API Key 儲存。
- `DllImageViewer.jsx`、`DllDialog.jsx`：大圖、比較、焦點圈限、Escape、縮放、拖曳、雙指縮放處理。
- `webapp/src/lib/dllWorkspaceController.js`：可注入依賴的狀態機；`dllWorkspaceRuntime.js`：既有 provider 與新雲端服務接線。
- `dllWorkspaceStorage.js`：IndexedDB `dll_pic_workspace_v1`，`tasks` 以 `[owner,id]` 為鍵、`drafts` 依 owner 保存。owner 為 Firebase UID 或 anonymous。
- 圖片保存實際 data URL、尺寸與 immutable 生成快照；不依賴短效雲端 URL。單圖 40 MiB 保護。保存在目前瀏覽器，沒有跨裝置同步或自動永久備份；重要成果仍需下載。
- 不把 API Key 寫入任務／草稿。既有 API Key、Comfy pending key、Saved Cards schema 與六輸出欄位不改。
- `dll_pic_workspace_execution_v1` Web Lock 序列化生成及閒置時的取消待執行／刪除／結束追蹤。執行前重讀資料，防止舊分頁重送已開始的工作。另一分頁更新後需重新載入取得最新清單。
- 先持久化任務才提交；先保存第一張實體圖片再送第二張。已提交狀態重開後只查詢，未提交清單需手動開始。恢復查詢不丟棄已保存但雲端連結過期的原圖。
- 不確定作業不自動重送。Google／xAI 沒有本批實作的查詢 API，需先到供應商核對；明確確認後可結束本機追蹤，再手動新建任務。

## 雲端契約與部署項目

新增 `comfyCloudWorkspaceSubmit`，讓指定 Seed 呼叫與舊部署 handler 分開，避免舊 handler 靜默忽略 Seed。隨機 Seed 沿用 `comfyCloudSubmit`，狀態沿用 `comfyCloudStatus`。

新增 `comfyCloudImageWorkspace`，接受 prepare／submit／status／cancel。放大使用 per-user `comfyCloudUpscaleJobs`；一般圖片取消以原圖片 store 查找擁有者作業。沿用 allowlist、expectedUid、Secret；固定工作流，不接受客戶端任意節點。Firestore claim 在付費提交前建立，相同 request ID 重試只查詢，HTTP 409 仍屬待確認。

`functions/src/comfyImageWorkspace.js` 使用官方 [SeedVR2 7B INT8 模板](https://github.com/Comfy-Org/workflow_templates/blob/main/templates/utility_seedvr2_7b_int8_upscale_image.json)，並核對官方 ComfyUI 的 ResizeImageMaskNode 與 SeedVR2 節點輸入。官方模板提醒 Cloud 穩定版可能落後 nightly；**目前帳號的節點／模型可用性、付費出圖、時間、扣額、畫質與取消最後狀態尚未實測**。

兩項新增 Functions 已於 2026-10-19 依後續授權部署，一般本機網址與正式網站可連接新 Seed／放大／取消服務。模擬成功與服務啟用均不等於真實 Cloud 功能驗收；正式生成會使用 API 額度。

## 本機驗收入口

- 一般：http://127.0.0.1:5175/Virtual_Photography_Studio/
- 不扣生成額度的模擬：http://127.0.0.1:5175/Virtual_Photography_Studio/?dllAcceptance=1

模擬模式限 Vite DEV，動態載入 `dllWorkspaceAcceptance.js`，使用獨立 `dll_pic_acceptance_v1`。生圖與放大只回傳既有本機角色圖片，不產生真實放大像素；影片按鈕停用。Production build 不包含此模擬程式。Prompt 加上 `[offline]` 可測試中斷，重新開啟以模擬查詢恢復。

## 驗證紀錄

- 前端 Node 22.22.3：完整 1677/1677、lint、build 通過；包含 controller 16 項、Comfy client 18 項。直接以此 Node 執行 package scripts 的相同入口，避免環境 npm 選到其他 Node。
- Functions Node 24.19.0：91/91、lint 通過。新測試含倍率上限、Seed、來源擁有者 store、先 claim、遺失回應不重送、取消、成果 asset 與相同 request ID 查詢。
- 最初未鎖定 runtime 的一次前端執行有 2 項既有 TAP 報表字樣斷言失敗；指定 Node 22 後全過，未改測試斷言。Build 保留既有大型 chunk 提示。
- 桌面 1440×1000、手機 390×900，及 819／821、1099／1101 斷點檢查：七工作區導航；DLL 設定／成果、雙圖／父子圖、縮放按鈕、重載保存、四個快速入口帶入、固定比例及不相容禁止、沿用 Seed、清單暫停／取消待執行、中斷查詢恢復通過。無 document 水平溢出、破圖或最後紀錄的 console error/warning。
- 大圖支援雙指縮放處理，但本次自動化只驗證滑鼠／鍵盤與手機尺寸，實體觸控手勢待使用者驗收。
- 下載按鈕觸發無頁面錯誤；內建瀏覽器未回傳 download event／實體檔案路徑，**尚未確認此次下載落盤**，請使用者在一般瀏覽器驗收。沿用既有有測試覆蓋的下載 helper，未以 UI 無錯誤冒充實檔成功。
- Saved Cards 僅查看原 9 張，未新增、套用、刪除；原工作區選值未為測試調整。模擬任務保留供驗收。
- 截圖見 [驗收證據目錄](../reports/dll-workspace-v1-2026-10-19/)，視覺對照結論見根目錄 `design-qa.md` 本批附錄。

## 使用者驗收與 Git 交付

2026-10-19，使用者回覆「實際測試沒問題，可以 commit/push」，確認本機版本並授權提交／推送。上方下載／觸控項目保留為代理自動化證據的限制，不推定使用者逐項回報的測試細節。

初次依當時授權交付 `origin/codex/dll-pic-pro-workspace-v1`，未合併 main 或部署；功能提交為 `5fc1692519433d651d4e5e1bc5185a2cd03a957c`。後續合併與部署授權及結果見下節，未推送第二個 remote。


## 正式部署紀錄（2026-10-19）

使用者明確授權「合併到 main 並部署新增的 Firebase Functions」，並將實際 Seed、圖片放大與取消留待部署後驗收。

- `main` 由 `18b6162` fast-forward 至功能提交 `5fc1692`，無衝突；本次僅補充部署文件，未變更已驗收的功能程式。Pages 由本次 main push 的 GitHub Actions 自動發布，結果以該提交的 workflow 為準。
- 僅部署 `comfyCloudWorkspaceSubmit`、`comfyCloudImageWorkspace` 至 `virtualphotographystudio/us-central1`，Firebase CLI 回報兩項 Successful create operation 與 Deploy complete。
- 部署後兩項均為 ACTIVE／nodejs24／gcfv2，code hash `d2f7ee359f00b206b583d83871a3aaddf1487b95`；沿用 `COMFY_CLOUD_API_KEY` version 1 綁定，未讀取或變更 Secret 值。
- 部署前後 functions:list 由 9 項增至 11 項；原九項完整 metadata 逐項相同。此檢查不另推定 Cloud Run revision／流量資訊。
- 正式來源 `https://cooperfu615-desinger.github.io` 的兩項 OPTIONS 皆回 204；匿名空資料 POST 皆回 401／UNAUTHENTICATED 與本專案登入提示，CORS origin 正確。未查詢真實額度、提交生圖／放大／取消或寫入使用者任務。
- 部署前再次執行 Node 24.19.0 Functions 91/91、lint；資料同步 check、Python 2/2、公開資產 207 檔檢查通過。前端沿用本機已驗收版本，完整測試／lint／build 亦由 main 的 CI 再驗證。
- 正式驗收入口：https://cooperfu615-desinger.github.io/Virtual_Photography_Studio/ 。使用本機驗收時，請移除 `?dllAcceptance=1`，避免仍在 DEV 模擬模式。
- Cloud 節點／模型可用性、Seed 實際採用、放大畫質／尺寸／扣額與取消最終狀態留待使用者登入實測；服務部署與匿名保護檢查不代表上述項目已通過。

## 上傳圖片提升解析度（2026-12-08，本機實作）

- DLL_PIC Pro 成果區新增「上傳圖片放大」；既有成果的「提升解析度」也可改選本機圖片。選圖、預覽與加入待執行清單皆不提交 Cloud 作業，仍由使用者手動開始清單。
- 接受 PNG、JPEG、WebP、AVIF，原始檔最多 25 MiB。選圖時沿用既有來源處理：轉成 PNG 後最多 8 MiB，來源至少 256 × 256，長寬比介於 2:5 至 5:2。2／4 倍及放大後最長邊 8192、面積 32 MiPixels 的限制沿用原流程；不自動裁切。
- 本機上傳來源的 PNG 副本保存於該帳號的瀏覽器任務快照；完成後可比較上傳原圖與放大成果。原始檔不修改，刪除任務時該快照也會刪除；沒有新增跨裝置同步。歷史列表摘要不包含圖片原始資料，查看比較時才讀取原始任務。
- 沿用 `comfyCloudImageWorkspace` 的 prepare／submit 與 SeedVR2 7B INT8 固定工作流，不修改或新增 Firebase Functions。2026-12-08 使用正式 Function 綁定的 Cloud 憑證唯讀查詢，所需主權重、VAE 檔名與 12 種節點均列於可用清單；這不是實際載入或付費作業的驗收。
- 本機驗證：Node 22 前端完整測試 2530／2530、lint、build、`git diff --check` 通過；既有 SeedVR2 Functions 專項 5／5 通過。因 DLL 來源亦受舊歷史重播保護，新增僅接受本批精確檔案指紋的反向層，將三個受保護來源還原後再套用原有回放；舊封存與斷言未改。
- 瀏覽器以隔離模擬模式、合成 PNG 在 1440 × 1000 與 390 × 900 檢查選圖、2 倍入列、重載後仍待執行、模擬完成後原圖比較、4 倍尺寸超限及無效圖片錯誤；既有成果放大入口與六工作區基本載入亦檢查，未見頁面橫向溢出、破圖或新 console error。模擬輸出沿用原圖，並非真實放大結果。
- 本機驗證階段未匯入模型、執行付費放大、commit、push 或部署。使用者後續已授權本批 commit／push 與前端部署，交付狀態以對應 Git 提交與 GitHub Actions 為準；實際上傳至 Cloud、執行、輸出品質、耗時、下載及扣額仍待另行授權驗證。
