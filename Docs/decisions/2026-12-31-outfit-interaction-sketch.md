# 特殊穿搭「配件互動」草圖

日期：2026-12-31。狀態：草圖待 Cooper 確認，未改 `webapp/` 或資料庫。出圖未驗證。

可點的介面草圖：[outfit-interaction-sketch.html](../projects/outfit-interaction-v1/outfit-interaction-sketch.html)，重建 `python3 Docs/projects/outfit-interaction-v1/build.py`。以 2026-12-31 的實際 B 區畫面快照為底。

## 已決定（Cooper）
- 做成一個清單。
- 第一批含：配件互動、外套動作、姿勢搭配配件。

- 拿掉「脫下甩在肩後」（2027-01-01）：兩輪試圖都失敗。

## 介面
- 放在現有「道具」欄，分組：一般道具（現有）、包、眼鏡、帽子、外套。一次選一個。
- 目前造型沒有的物件，整組不顯示。
- 有物件但姿勢不合或手被佔用：項目停用並寫原因。
- 「整區隨機」不抽；只有道具欄的「隨機」會抽。

## 清單與英文寫法
`{bag}`、`{glasses}`、`{hat}`、`{jacket}` 取自該造型原句。選了之後，原句那一段從穿搭移除，改寫在手上（移動，不是追加）。

| 組 | 選項 | 手 | 限定姿勢 | 英文草稿 |
| --- | --- | --- | --- | --- |
| 包 | 單手提包垂在身側 | 1 | 站、倚靠、走 | one hand carrying her {bag} low at her side |
| 包 | 手扶肩帶 | 1 | 不限 | one hand holding the strap of her {bag} at the shoulder |
| 包 | 雙手提包在身前 | 2 | 站、倚靠 | both hands holding the handle of her {bag} in front of her thighs |
| 包 | 包甩在肩後 | 1 | 站、走 | Her raised fist grips the top strap of her {bag} above her shoulder, and the bag hangs down her back. |
| 包 | 抱包在腿上 | 2 | 坐 | She sits on a low stool with her knees together. Her {bag} rests on top of her thighs, and both of her arms wrap around it, hugging it against her stomach.（整句取代姿勢） |
| 包 | 手肘撐在包上 | 1 | 坐 | one elbow resting on top of her {bag} beside her |
| 包 | 包放在腳邊 | 0 | 蹲、坐 | her {bag} set down on the ground beside her feet |
| 眼鏡 | 手拿眼鏡（改寫現有） | 1 | 不限 | Her eyes are uncovered and clearly visible. She holds her folded {glasses} in one hand at chest height. |
| 眼鏡 | 眼鏡推到頭頂 | 0 | 不限 | her {glasses} pushed up to rest on top of her head |
| 帽子 | 手扶帽簷 | 1 | 不限 | one hand touching the brim of her {hat} |
| 帽子 | 摘帽拿在身側 | 1 | 站、倚靠、走 | one hand holding her {hat} by the brim beside her thigh, taken off her head |
| 組合 | 一手提包、一手扶帽 | 2 | 站、走 | one hand carrying her {bag} low at her side, the other hand touching the brim of her {hat} |
| 外套 | 滑下一邊肩膀 | 0 | 不限 | her {jacket} slipped off one shoulder, resting at the upper arm |
| 外套 | 雙手拉開衣襟 | 2 | 不限 | both hands holding the front edges of her {jacket} open |

雙手插外套口袋沿用手勢欄現有項目，改成特殊穿搭的外套也算數。

新增姿勢「走路」（動作欄）：She walks toward the viewer mid-step, one foot forward and the other heel lifting, her arms swinging loosely.
手被互動佔用時，最後的手臂子句改寫為互動內容。

## 衝突規則
- 姿勢庫 58 款具體動作中，34 款手是空的可直接搭配；24 款手已固定，互動停用。
- 例外：「回眸看鏡頭」要搭「包甩在肩後」，需另寫手臂子句（原句是雙臂自然下垂）。
- 雙手互動：手勢欄停用。單手互動：雙手手勢停用。
- 有兩個包：只動第一個符合動作的包。

## 範圍估計（關鍵字粗估，未逐款審）
90 款中：包 41（肩背／斜背／後背約 33，可手提約 19）、眼鏡 33、帽子 18、外套約 26。

## 做進產品前要處理
1. 逐款標記：包（含種類）、眼鏡、帽子、外套各是哪一段字句。
2. 現有「單手拿著眼鏡」搭特殊穿搭時，介面顯示「暫停：需要眼鏡」，造型裡的眼鏡不算數。（先前寫的「同時寫戴著和拿著」是直接呼叫引擎、未清空穿搭欄位的結果，介面操作不會發生。）
3. 主 MJ 輸出只寫品類，需確認移到手上的物件不會重複。
4. 雙人、收藏還原、歷史回放、完整驗證。
5. 先出圖試幾款字句（付費，需 Cooper 授權）。

## 試圖（2027-01-01，Cooper：「先出圖試字句」）

條件：Comfy Cloud Z-Image-Turbo、9:16、1K、Seed 3333、全身、灰背景，每組 1 張，共 14 張。
字句組法 [prompts.mjs](../projects/outfit-interaction-v1/trial/prompts.mjs)（結果 `prompts.json`）。圖只在 DLL_PIC Pro 圖庫（2027-01-01 下午 5:02 起的 14 張），未下載。

| 組 | 第一輪 | 第二輪改寫後 |
| --- | --- | --- |
| 01 摘帽拿在身側 | 成功 | |
| 02 手扶肩帶 | 成功 | |
| 03 手拿眼鏡 | 失敗：仍戴著，手扶鏡框 | 成功 |
| 04 雙手提包在身前 | 成功 | |
| 05 外套滑下一邊肩膀 | 成功（手上另提著包） | |
| 06 脫下外套甩在肩後 | 失敗：外套仍穿著 | 失敗：只滑下一邊肩 |
| 07 走路提包 | 成功 | |
| 08 抱包在腿上 | 失敗：包放在兩腿間 | 成功，但取景裁到腿，非全身 |
| 09 回眸包甩肩後 | 部分：看不出手有抓包 | 成功：手在肩上抓肩帶 |
| 10 一手提包一手扶帽 | 成功 | |

第二輪採用的字句：
- 03：`Her eyes are uncovered and clearly visible. She holds her folded {glasses} in one hand at chest height.`
- 06（未成功）：`Both of her arms and shoulders are bare. Her {coat} is off her body and hangs down behind her back from one hand, which holds its collar over one shoulder.`
- 08：`She sits on a low grey stool with her knees together. Her {bag} rests on top of her thighs, and both of her arms wrap around it, hugging it against her stomach.`（取代整句姿勢）
- 09：`Her raised fist grips the top strap of her {backpack} above her shoulder, and the backpack hangs down her back.`

觀察：寫「拿下來」不夠，要直接寫身體部位露出的狀態。每組只有 1 張、1 個 Seed、1 個模型，不代表穩定成功率。


## 草圖更新（2027-01-01）
清單改為 14 項，03、08、09 換成試圖成功的字句。與試圖時的差異：
- 08 把 `low grey stool` 改成 `low stool`（灰色只配合試圖背景）；改後未出圖。限坐姿，整句取代所選坐姿，取景可能裁到腿。
- 09 試的是後背包；手提包套同一句未試。
- 未出圖的選項：手肘撐在包上、包放在腳邊、眼鏡推到頭頂、手扶帽簷、雙手拉開衣襟。

## 實作(2027-01-01,Cooper 回覆「做進產品」)

Cooper 2027-01-01 指示提交並推送。

### 檔案
- `webapp/src/data/outfitAccessories.json`:90 款中 72 款的配件片語(由 `Docs/projects/outfit-interaction-v1/mark.py` 產生,片語一字不差取自造型原句)。
- `webapp/src/lib/engine/accessoryPose.js`:14 項互動、適用條件、移走片語、手臂子句改寫。
- `webapp/src/features/page1/accessoryPoseEditor.js`:道具欄的項目、停用原因、詢問「一起加上自然站姿」。
- 走路:`specifiedActions.js` 的 `specified-walking`。
- 鎖定鍵 `accessoryPose`(格式 `id[:包序號][:left|right]`),收藏與還原保留。

### 和草圖不同之處
- 配件隨機是獨立一格「配件隨機」;原本道具的「隨機」不變,舊種子結果不變。
- 只要互動佔手(單手或雙手),手勢就暫停。
- 躺姿不提供;「走路」不進動作隨機。
- 全身角色參考圖保留造型原句,不套互動。
- 包的選項顯示種類(手提包/肩背包/斜背包/後背包),不顯示英文原句。
- 道具欄互動項目沒有示意圖,用文字方塊;走路沒有動作示意圖(`scripts/atlas_inventory.mjs` 暫時豁免)。

### 未實圖驗證
手肘撐包、包放腳邊、眼鏡推頭頂、手扶帽簷、外套敞開、抱包坐矮凳、手提包配「包甩肩後」。

### 重做方式
1. `python3 Docs/projects/outfit-interaction-v1/mark.py`(重產配件標記)。
2. `cd webapp && node --test src/lib/engine/accessoryPose.test.js src/features/page1/accessoryPoseEditor.test.js`。
3. 提交前 `python3 scripts/make_history_record.py accessoryPose <修改檔...>`(清單見 `scripts/lib/accessoryPoseHistory.json`)。

### 獨立驗收後的修正(2027-01-01)
- 滑肩/拉開衣襟的兩款不再留下「over a …」殘句;印花襯衫的圖樣隨外套一起移走。
- 毛帽、貝雷帽不給「手扶帽簷」「一手提包、一手扶帽」;帽簷夾墨鏡的款式不給「摘帽」。
- 手拿包不給扶肩帶、雙手提、甩肩後;包名不再帶「held at the side」。
- 固定構圖場景未選人物位置時仍可用互動(與介面一致,維持現狀)。

## 第二批試圖(2027-01-01,Cooper 同意出圖)

條件同第一批(Comfy Z-Image-Turbo、9:16、1K、Seed 3333、無 LoRA),每句 1 張。
Prompt 直接用產品引擎輸出:[prompts-r2.mjs](../projects/outfit-interaction-v1/trial/prompts-r2.mjs)。
圖只在 DLL_PIC Pro 圖庫(2027-01-01 下午 7:04 起的 7 張),未下載。

| 組 | 互動 | 結果 |
| --- | --- | --- |
| 12 | 包放在腳邊(蹲姿) | 成功 |
| 13 | 眼鏡推到頭頂 | 成功 |
| 14 | 手扶帽簷 | 成功 |
| 16 | 抱包在腿上 | 部分:包在腿上、坐凳子,但只有一手扶包,腳被裁掉 |
| 11 | 手肘撐在包上 | 失敗:變成手抓提把 |
| 15 | 雙手拉開衣襟 | 失敗:手沒拉衣襟,一手插口袋、一手提包 |
| 17 | 手提包甩在肩後 | 失敗:包舉在頭側,沒有垂到背後 |

觀察:沒被互動移走的手提包,模型會自己放到手上(13、15),會和佔手的互動搶手(15)。
每組 1 張、1 個 Seed、1 個模型,不代表穩定成功率。產品字句尚未依此修改。

### 失敗項處理(2027-01-01,Cooper:「直接拿掉失敗項」)
- 移除「手肘撐在包上」「雙手拉開衣襟」,清單剩 12 項。
- 「包甩在肩後」不再提供給手提包(後背包試圖成功;肩背包沿用開放,未出圖)。
- 「抱包在腿上」為部分成功,保留。

### 肩背包甩肩後(2027-01-01,Cooper:「拿掉」)
- 補出圖失敗:手抓住肩帶,但包垂在身側,沒有到背後([紀錄](../projects/verification-2027-01-01/results.md))。
- 「包甩在肩後」只給後背包;肩背包不再提供。測試的組合數下限由 350 改 320。
- 歷史回放紀錄:`scripts/lib/accessorySlingBackpackHistory.json`。
