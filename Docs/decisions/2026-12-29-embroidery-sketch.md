# 刺繡圖案草圖

日期：2026-12-29。狀態：草圖待 Cooper 確認，未改 `webapp/` 或資料庫。
草圖：[embroidery-sketch.html](../projects/wardrobe-accent-v1/embroidery-sketch.html)，重建 `python3 Docs/projects/wardrobe-accent-v1/build.py`。
前情：[穿搭部件配色與點綴建議](2026-12-28-wardrobe-accent-proposal.md)。

## 草圖內容
- 刺繡做成現有「圖案」欄位的選項：外套 8、上身 4、下身 4 款，各配固定線色。
- 背面刺繡在正面不寫入；左胸刺繡在背面不寫入。
- 隨機只抽原有圖案。
- 草圖的文字只顯示單品原文加圖案，未含版型、配色與穿法。

## 做進產品前要處理
1. 袖子刺繡在無袖上衣等單品上要停用。草圖未做此過濾。
2. 雙袖櫻花改用「連續攀爬」字句：上次出圖像分開的貼布，新字句未出圖。
3. 只有「雙袖櫻花」「背面仙鶴」試過出圖（字句略有不同），其餘 14 款未試。
4. 圖案目錄新增項目需補歷史回放還原層，並確認隨機池排除新項目。

## 待 Cooper 決定
保留哪些款、名稱與線色是否調整。

## 出圖結果（2026-12-29）
Cooper 回覆「先出圖」。線上版 DLL_PIC Pro、Comfy Cloud Z-Image-Turbo、9:16、2K、Seed 20261229、每款 1 張，共 16 張，49 Credits（4,269 → 4,220）。圖在圖庫。全部任務成功，期間沒有再當機。
Prompt 為手寫簡短版（人物、白色戶外鐵梯、單品加刺繡字句），非產品組出的長 Prompt。

| 款式 | 觀察 | 建議 |
| --- | --- | --- |
| 雙袖櫻花（外套） | 已是枝條狀，左右不對稱 | 可用 |
| 背面仙鶴、背面昇龍（外套） | 清楚完整 | 可用 |
| 左胸菊紋 | 清楚，略像胸針 | 可用 |
| 下襬牡丹 | 清楚，面積大 | 可用 |
| 上身左胸櫻花、左胸金魚、雙袖櫻花、背面仙鶴 | 都清楚 | 可用 |
| 下襬櫻花、下襬青海波 | 清楚；黑色中長裙被畫成綁帶褶裙 | 可用 |
| 背面狐面 | 像貼上的面具徽章，沒有繡線感 | 改字句 |
| 雙袖青海波、雙袖金魚 | 只在袖口附近一小塊 | 改字句 |
| 側邊昇龍、側邊牡丹 | 畫在大腿正面，不在側邊 | 改字句 |

另：16 張底部都有一條破圖（前次 6 張也有，含無刺繡對照組），屬 Z-Image-Turbo 2K 直幅的問題，與刺繡無關，原因未查。

## 第二輪：改字句、1K（2026-12-29）
Cooper 指出底部破圖是 2K 出圖造成，1K 不會；並同意改字句重出。同樣 Seed、解析度改 1K，5 張全部成功，底部無破圖（與 Cooper 的判斷一致）。

| 款式 | 結果 |
| --- | --- |
| 背面狐面 | 有繡線質感、直接繡在布上；顏色偏橘，不是指定的朱紅與白 |
| 雙袖青海波 | 袖口到手肘以上整片波紋 |
| 雙袖金魚 | 沿整條袖子分布數隻 |
| 側邊昇龍、側邊牡丹 | 位於褲管外側，髖到踝；需配合側身鏡位描述 |

限制：側邊兩款同時改了字句與站姿（三分側身），正面鏡位的效果未驗證。每款仍只出 1 張。
新字句已寫回草圖 `template.html`。其他做法：之後用 Z-Image-Turbo 出直幅測試圖一律用 1K。

## 第三輪：原有圖案併入新版介面（2026-12-29，待確認）
Cooper 要求原有圖案也套用同一介面，確認後才做進產品。
- 單一「圖案」區：分類鈕（全部、日式刺繡、條紋、龐克塗鴉、卡通塗鴉、復古標語）＋示意卡片；「無圖案」固定在最前。
- 原有圖案不提供取消勾選：目錄 ID 只增不刪（AGENTS.md），未授權停用任何款。
- 分類由中文名稱推得，只用於畫面分組，不改目錄資料。
- 示意圖是程式畫的圖形，用來分辨款式，不代表出圖樣貌。

## 第四輪：圖案選擇放哪（2026-12-29）
Cooper 同意「右區整區切換」（放棄：留中間欄，太窄；右下分區，上身 47、下身 64 款會擠掉）。
草圖 [picker-sketch.html](../projects/wardrobe-accent-v1/picker-sketch.html)（`build_picker.py` 產生，共用 `template.html` 的圖案資料）。
中間欄只留目前圖案一列＋「更換」；右區切成分類鈕＋卡片，選後停留，「返回款式」或點左側衣物回清單。
草圖省略整體配色、配件、搜尋；無袖單品停用袖子刺繡未做。尚待確認後才改 `webapp/`。

## 做進產品（2026-12-29）
Cooper 指示「做進產品」。
- 目錄：外套 8、上身 4、下身 4 款刺繡，`randomEligible:false`；`schema.json`、`field_mapping.json` 同步宣告。原有圖案不動。
- 引擎：`webapp/src/lib/engine/embroidery.js`。放不上的刺繡（無袖＋袖子、裙裝＋側邊）不寫進 Prompt，選擇保留；介面共用同一判斷停用卡片。袖子有無依上衣中文名稱清單判定，新增上衣時要一併檢查。
- 介面：`components/PatternPicker.jsx`、`PatternIcon.jsx`、`patternInfo.js`。圖案列取代下拉選單，右區切換。
- 歷史回放：`scripts/lib/embroideryPatternsHistory.json`，不改既有封存。
- 放棄：把刺繡加進 MJ 短名稱。MJ 輸出原本就不帶任何圖案，維持現況。
- Session Starter 手冊：流程、架構、指令都沒變，不改。
- 未驗證：側邊刺繡只在三分側身出過圖；背面狐面顏色偏橘。實作後沒有再付費出圖。
- 重做時需要的檔案：本紀錄、`embroidery.test.js`、`Docs/projects/wardrobe-accent-v1/`。

新增一款刺繡的步驟：
1. 在對應圖案 JSON 加條目（ID 含 `:embroidery-`、`randomEligible:false`、`garmentStructure.layer:"pattern"`）。
2. `id_registry.json`、`index.json` 的 `markdown` 版面各加一列。
3. `patternInfo.js` 的 `PLACES` 加位置文字。
4. `python3 scripts/sync_to_json.py --registry-base-commit $(git rev-parse HEAD)`，跑 `embroidery.test.js`。
5. 目錄新增品項後還要做三件事（本次一開始漏掉）：
   - `scripts/lib/wardrobeVisibilityHistory.json` 追加修訂版（涵蓋歷次修訂出現過的所有路徑）。
   - Python 端：`scripts/lib/c2_rendering_history.py` 先還原最新的 schema 變更，`test_c2_rendering_classification.py`、`test_catalog_cutover.py` 扣掉新增數量。
   - 更新數量斷言：`catalogSemanticSource`、`catalogSnapshot`、`midjourneyTopPattern`、`wardrobeOutfits` 四支測試。

## 驗證結果（2026-12-29，未提交）
- 目錄：`--check`、嚴格完整性、目錄測試、公開素材檢查通過；Python 169 項通過。
- 前端：`npm test` 2988／2989。失敗的第 306 項在完整併行時超過自身 60 秒上限，單獨執行 12 秒通過。
- lint、build、check:interface、test:prompt-quality 通過；audit:prompts:strict 阻擋訊號 0，末段摘要與改動前相同。
- 本機瀏覽器：桌面與手機操作圖案切換、無袖與裙裝停用、六個工作區無 console 錯誤、無橫向溢出。
