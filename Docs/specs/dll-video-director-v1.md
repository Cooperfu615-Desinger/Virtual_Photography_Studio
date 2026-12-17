# DLL_VIDEO Pro AI 導演助手 v1.0

2026-12-17　方案 E。搭配[影片工作台](dll-video-pro-v1.md)與[參考影片](dll-video-reference-v1.md)。前端發布、Functions 部署、付費驗證各自獨立。每次部署與付費測試應依當次授權執行。

## 使用流程

桌面左欄設定、中間預覽、右欄預設影片紀錄，可切換助手。手機由生成設定、助手、紀錄切換。生成影片時顯示紀錄，完成時不強制切回。動作與運鏡下方改用兩個入口。

- 快速優化會立刻送出文字與影片設定，採保留原意，不使用圖片或進階附註。
- AI 導演助手先檢視素材、預估費用與偏好，明確按下分析才送出。文字優化不送圖，圖片分析排除原動作和運鏡，圖文整合需要兩者。創意提案可選圖或文字，提供自然、平衡及創意三案。
- 進階選擇包含風格、程度、幅度、保留元素及其他要求。英文與繁中可獨立編輯。對照模式預設複製及套用英文，可切繁中。確認時間軸、遮擋或姿勢衝突後再套用動作、運鏡或全部。可復原最近一次套用，手動修改後避免覆蓋。影片生成仍需另按。
- 助手切至紀錄再返回保留結果。離開工作區、換帳號或重新整理後不保證保留。原描述、來源、尾圖、模型或條件有異動時防止舊建議套用。已套用的欄位沿用影片草稿儲存規則。

## 資料與工作流

VideoWorkspace.jsx、DirectorTabs.jsx、VideoDirector.jsx 呈現工作台。useVideoDirector.js 核對草稿與復原，videoDirector.js 客戶端只選取描述與影片設定。可讀取已上傳或從 DLL_PIC Pro 帶入的當前圖片，僅分析時才用畫布重新編碼為最長 1024px 的 PNG，不放大。尾幀需額外勾選。參考影片僅傳有無，不傳影片、檔名、原生圖 Prompt、人物資料或收藏。

functions/src/directorOptions.json 為共用選項。functions/src/videoDirector.js 的 profiles 須與 videoModels.json 鍵值一致。Wan 3 強調首幀與環境動作，Seedance 2.5 交代 Image 1 參考用途，MiniMax H3 依有無影片區分首圖用途，FLUX 3.1 描述鏡頭路徑與終點。Kling 4.5、HappyWan 與 Prime 可加尾圖，依持續秒數安排轉場。原生 H3 與 Pika Flex 採單張起始圖及 5 秒連續動作。以上是工作流寫作指引，未經付費出片驗證。

## 權限與費用

openAIVideoDirector 在 us-central1 使用既有 OPENAI_API_KEY、登入白名單與 expectedUid。固定 [GPT-5.4 mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini) Responses API，store=false，嚴格 JSON Schema。單案最多 1200、三案 2500 輸出 tokens。標準每百萬 tokens 以美元 0.75 輸入、0.075 快取輸入、4.50 輸出估算。前端以文字位元組、固定餘量及每圖 1229 tokens 保守估費。送出後用供應商回報用量計算，帳單以供應商為準，影片費用獨立。

Firestore 的 directorUsage/{uid} 與 requests/{requestId} 僅後端寫入，保留計量、識別與狀態，不存內容。台北時間每日 50 次、每月 US$10，80% 提示。先以交易預留額度，同帳號 180 秒租約，請求 ID 不重用。已受理嘗試占用次數，逾時或用量不明保留預算，不自動重送。未部署或連線失敗時保留草稿，先查服務狀態再考慮重新送出。

## 驗收

執行 functions 的 npm test 與 npm run lint、webapp 完整測試與建置。指定 PLAYWRIGHT_MODULE 後執行 node scripts/video_director_browser.mjs 及 node scripts/studio_flow_browser.mjs。前者掛載真實介面並注入模擬回應，後者驗證整體流程。不得將離線通過解讀為線上模型品質或付費核准。

## Phase 11.1　正式請求與建議驗收

- 在 openAIVideoDirector 通過白名單後確認預設 Firebase Admin App 已初始化，再取得 Firestore。初始化及預留失敗時不發送 GPT。結算失敗或逾時不推斷免費，禁止自動重送。429 分開處理額度不足及限流。
- 結果按秒數分為 2 段（少於 4 秒）、3 段（4～10 秒）或 5 段（超過 10 秒）。後端固定每個起迄區間，要求臺灣繁體中文動作及鏡頭，轉成換行文字供現有 UI 顯示。英文動作和運鏡分欄。檢查漢字及長英文片語只屬初步篩選，語意與繁簡仍需抽查。
- A 保留原意、B 增加準備及收尾、C 改變路徑或焦點。完全重複的英文動作會被拒絕。失敗保留已知用量。首尾圖依實際節點欄位及送入張數處理，不強制插入 @Image 標記。僅參考影片存在與否可傳送，禁止推測其內容。
- 前端估算使用文字位元組與 8192 tokens 餘量，後端以實際 schema 和指令預留。驗收分開記錄直連及登入後的 Callable，後者比對 directorUsage 的 calls、used、requests 狀態與 token，確認租約釋放。勿以全帳戶餘額差異計費。
