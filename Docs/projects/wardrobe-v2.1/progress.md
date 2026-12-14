# Wardrobe v2.1 分層與遮擋驗收紀錄

## 0　基準與驗收範圍

2026-12-14 核對本機與遠端 main 為 `ea86a488764044163eef672bb22acd2efbfab524`，作為目錄歷史比較點。保留其他工作階段的手勢、內搭及文件修改。延續[服裝 v2](../../specs/prompt-engine-wardrobe-v2.md)的方向、角色、全閉合、套裝及歷史回填規則。

用 [wardrobeLocks 與 renderWardrobe](../../../scripts/wardrobe_visibility_matrix.mjs) 和種子 `wardrobe-v21`，選牛仔中景、平視、背面 180 度、合身龐克風皮衣、淺灰色坦克背心、直筒牛仔褲。穿法分別為全無、單肩露出、雙肩露出。三組各有七份輸出、一次亂數。主 GPT 第一組為「She wears fitted punk leather jacket with metal studs. Light grey tank top, sleeveless casual fit, clean sporty line.」另外兩組也是分句描述完整背心。固定種子 `node scripts/validate_prompt_logic.mjs 200 prompt-quality-baseline --strict` 通過，單人 13、雙人 13、固定構圖 174。既有搭配診斷保留。

Grok 小樣本中 V4、V7、V8、V14 各四張的外套肩袖與背片均完整，V7 有一張未呈現灰色衣襬。V9、V10 盤髮對照方便辨認兩肩。V11 有一張背片中斷。V12、V13 各一張歸組待核，不據以推定袖口或肩帶。這些手寫測試只支持設計方向，不作引擎成功率承諾。原圖不納入提交。

| 階段 | 驗收重點 |
| --- | --- |
| 1 來源盤點 | 對照正式上身、外套、版型和穿法，未知屬性不猜測 |
| 2 結構 | 來源與校驗一致，保留 ID、別名、語意及順序 |
| 3 可見性 | 依各人有效軀幹、透明度、背片、肩袖及長度區分遮住、局部、可辨識及未知 |
| 4 穿法 | 正常、滑肩、披掛、衣襬分開，保留手臂穿袖狀態及原有紮衣規則 |
| 5 輸出 | 七組輸出與寫法、八方位、單雙人及景別。全身角色照不繼承背面遮擋 |
| 6 還原 | 選值、亂數、舊卡原文不變，純文字只辨識有證據的項目 |
| 7 整體驗收 | 固定種子、歷史與組合矩陣、完整自動化及隔離瀏覽器桌機手機六區 |
| 8 交付 | 更新規範與可重現的引擎樣本，實圖另行驗證 |

每階段核對推送版本與 CI 後再進下一階段。禁止重錄歷史、改寫收藏、額外部署及未授權推論。

## 1　來源盤點

階段 0 的 [00720d27 CI](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/49184949032) 通過。逐筆讀取 [上身](../../../knowledge_base/catalog/Wardrobe/上身-tops.json)、[外套](../../../knowledge_base/catalog/Wardrobe/外套-outerwear.json) 及[版型](../../../knowledge_base/catalog/Wardrobe/外套版型-outerwear-fit.json)，共 48、23、10 列，均含全無。外套排除退役四款後有 18 款，其中薄紗及蕾絲兩款沿用透視，毛呢大衣、風衣、長版襯衫已有長度。九個非空版型中三款不指定長度，三款至臀，三款至胸下。外套八個穿法選項包含全無。

- 保留龐克風皮衣原 ID 尾段「龐克皮衣:3」。明確標註一般封閉背片與長袖，透視、退役及未知不據此推導。
- 坦克背心和細肩帶分開。高領、帽、長袖、開放肩部或結構不明不視為完全遮住。襯衫有領線而無明確袖長，僅憑品名不能加袖口。
- 接入點為 garmentStructure 索引、wardrobeProjection 的逐人渲染副本與 engine 的外套組裝。已解析衣襬、短版及開合有優先權。獨立全身照繞過鏡位投影。核對三份來源路徑和 git diff --check 通過。

## 2　結構標記與校驗

[491ef7b8 CI](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/49187157448) 通過。新增可選 construction 分類，16 件不透明長袖外套、14 件上身有標記。未指定則不推定。只改結構，既有中英文、語意、別名與順序不變。同步 1,067 筆，唯讀檢查、嚴格完整性、Python 153、目錄工具 33、結構與歷史 5 項通過。新增精確反向差異，逐一核對原始 Git 位元組。200 組稽核、4,584 組穿搭驗收完成，lint、build 完成，保留既有大檔提示。此階段尚未變更輸出。

## 3　逐人可見性判斷

[4c739b53 CI](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/49189456223) 首次雙人角度隨機抽到 predominantly，命中 dominant 子字串。原測試 13 項通過，同提交重跑成功。未修改測試或場景。

新增獨立判斷函式及三項測試。正後方一般長袖不透明外套覆蓋標準低領內搭，後側保留局部層次。全閉合、披掛、透視、不明來源不改。未接入渲染。lint、build、Prompt 品質及嚴格稽核通過。併行驗證時歷史測試執行器 15 秒逾時，單獨執行原測試檔再跑 npm test 全部 2,700 項通過，時限未改。

## 4　穿法與可見片段

[4591f37f CI](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/49194627506) 通過。補上只作用於渲染副本的穿法投影。單肩用斜領、雙肩用水平下移，保留雙臂穿袖與連續背片。分辨寬肩帶、細帶、袖子及平口。領線或衣襬局部不附整件版型。獨立內層另有來源時保留原路徑。五項聚焦測試及 npm test、Prompt 品質、嚴格稽核、lint、build 通過。接線前公開輸出未改。

## 5　實際輸出

[3ef9d968 CI](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/49197738312) 通過。先重現兩項失敗，再接入各人鏡位副本，近景同時保留分層關係。初版組合矩陣發現襯衫材質遺失，改為保留原有可辨識布料和領線，指明可見部分。短袖並不保證低領，保留上身。單肩保留原本上臂定位，追加斜領。既有測試不變。

聚焦 19 項、npm test 2,706 項、Prompt 品質 1,011 項、嚴格稽核、lint、build 通過。服裝歷史、八方位、全目錄、交叉組合及模型預檢通過。桌機 1440×1000、手機 390×900 隔離 Chromium 六區、鎖定、複製、收藏回填、模型模擬四組腳本均通過，檢視六區截圖未見新增錯位。沒有真實生成。

### 5　穿袖句與肩帶覆蓋修正

[0b851430 CI](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/49201552294) 抽到右後丹寧外套，雙肩句缺少原有穿袖描述，未部署。先加入固定左右後方、正後方重現，再保留完整原句並追加領線。另一次本機測試發現細帶內搭被完全省略，肩帶寬度不足以確定領口覆蓋，保留細帶上身，補科技風衣回歸。原測試、時限與歷史基準未改。修正後完整前端、品質、嚴格稽核、lint、build、六組離線指令與四組瀏覽器驗收通過。

## 6　收藏與文字回填

[ca89a30f CI](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/49206332963) 通過。先重現正常背面遺失外套色與版型、滑肩時遺失內搭和雙肩狀態。只將完整可辨識的新片語加入原有比對。僅有衣襬不還原內搭。合成 JSON 與 Markdown 往返保留原文及選值。未修改儲存格式、同步或真實資料。

npm test 2,709、Prompt 品質 1,011、嚴格稽核、lint、build、歷史與全部服裝矩陣、模型預檢、四組瀏覽器驗收通過。另於兩種尺寸核對背面坦克背心三穿法、複製、正面切回和選值，檢視截圖。

## 7　整體驗收

[95fdfb35 CI](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/49209710084) 通過。以 [v2.1 比對腳本](../../../scripts/wardrobe_layers_acceptance.mjs) 從 Git 暫存讀取階段 0 之前的原版，各版本各自產生寫法，避免跨模組使用另一版的執行期快取。八方位 × 三景別 × 六穿法 × 八組人物與上身，共 1,152 次。14,688 份文字中 2,052 份改動，完整選值、結構化穿搭與 1,152 次亂數皆相同。正面、前側、側面及獨立全身角色照逐字相同。

| 檢查 | 結果 |
| --- | --- |
| 目錄同步唯讀檢查、嚴格完整性、歷史與公開資產 | 1,067 筆、Python 153 項、目錄工具 33 項、208 個公開資產通過 |
| 前端 npm test、Prompt 品質、嚴格稽核 | 2,709、1,011、200 組通過。保留既有搭配診斷 |
| 前端 lint 與 build、Functions 測試與 lint | 通過。Functions 168 項。Vite 大檔提示仍在 |
| 服裝歷史與矩陣 | 64 次七輸出、200 組 1,374 份輸出、4,584 組 59,592 份文字、960 組鏡位、2,160 組套裝通過 |
| 模型預檢 | 17,472 條路徑中 9,888 條可用、7,488 條缺圖、96 條比例錯誤，均符合預期 |
| 隔離 Chromium | 1440×1000、390×900 六區截圖檢視及四組瀏覽器腳本通過。未見新增溢位、破圖或頁面錯誤。測試使用合成收藏及模擬送出 |

未使用真實帳戶資料或付費生成。統計為輸出差異與規則測試，不能換算為模型出圖正確率。

## 8　文件與交付

[ba65ccbe CI](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/49213825234) 通過。完成[分層規格](../../specs/wardrobe-layering-v2.1.md)、[八份實際引擎輸出](examples.md)、作者指南、景別、穿法、配色回填及新工作階段入口。既有 Pages 流程隨 main 執行。未新增部署流程。外部實圖另驗。
