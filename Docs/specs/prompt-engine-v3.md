# Prompt Engine v3.0　人物表演的跨版本組裝

本版沿用既有解析器，調整 PAGE1 神情姿態與配件的文字組裝。排序為產品約定。是否提高實際出圖命中率需另做對照實驗。

## 資料流與責任

1. 工作台保留原始選擇。由 [performanceProjection.js](../../webapp/src/lib/engine/performanceProjection.js) 的 preparePerformance 解析操作順序、手的占用、衣物接觸與暫停狀態。原生指定動作、自拍、經典手勢及單人表情保留原來源。Observation Capture 沿用原路徑。
2. 每位人物的 rows 只承載需要補充的有效片段，含角色、種類、選項、英文與適用的用手、接觸、位置資訊。projectPerformanceRows 按視角與裁切給出省略原因。暫停不刪選值。禁止渲染時重抽或回寫原資料。
3. [engine.js](../../webapp/src/lib/engine.js) 將片段交給人物段落。一般單人先寫外觀與表情，再寫頭向、視線、氛圍、手勢、手持物及用法，接著寫頭頸飾品。腰帶、腰鍊、褲鏈與身體鍊仍依固定點和穿搭層次處理。空欄跳過，手持取自穿戴物時避免重複。身體姿勢與支撐仍由既有動作來源提供。
4. 雙人以 Woman 1 和 Woman 2 綁定 A、B，換位不換人。角色卡保留永久身份。參考人物重建時沿用同次表演，不從工作台補回已排除的原穿搭。外觀匯入用的 appearanceOnly 不帶新表演。
5. 新增姿勢、場景或成像功能時先指明來源、占用與相容條件、視角、可刪和必留資訊、角色與段落。新增寫法須接入有效資料及測試。不得對整份成品做字串搜尋插入或在成品末尾補漏。

## 各寫法

| 來源 | 契約 |
|---|---|
| Gpt | grokPrompt，Subject 內保留有效英文。獨立 Body Type 省略規則不變 |
| Z-Image | zImagePrompt，2.0 場景先行、1.0 人物先行，共用人物內容 |
| MIDJOURNEY | midjourneyPrompt，2.0 自然段、1.1 單句、1.0 標籤、0.5 分區。0.5 的 Performance 位於 Hair 後、Pose & Gesture 前。參數留尾端 |
| Nano Banana 2.1 | nanoBananaPrompt，人物敘述中銜接表情與配件 |
| Grok Imagine | 2.0 敘述、1.1 逐欄、1.0 攝影指令。1.1 一般人物在外觀表情後放 Performance |
| 胸上特寫 | 4:5，排除 A01、A02、A03、A07、A08、F05、G07～G10 手勢及髖部、身側、背後道具。穿搭不僅因裁切移除 |
| 全身角色照 | 9:16，單人，保留完整服飾、鞋襪與原有體態規則。沿用角色照姿勢要求 |

[寫作版本](../../webapp/src/lib/promptWritingVersions.js) 和實際推論模型分開。保留選值、ID、歷史文字、收藏快照、儲存鍵、DLL 自訂文字與模型設定。未變更嘴型接觸政策、手勢英文字庫、資料庫、UI 或同步機制。

## Visual Atlas Phase 2A-1.4 手勢文案

三批審閱稿共 12、12、43 組，另含與 B05 一起確認的 B09。F01 單手、雙手共用一個 ID，因此 119 列對照表中有 68 列更新，涉及 67 個既有 ID。維持原有選項次序、手的占用、道具與穿搭條件、裁切及隨機規則。圖文有差異時依正式用手規則處理，不以素模覆寫動作。

- [performanceGestures.js](../../webapp/src/lib/engine/performanceGestures.js) 只傳入可用的細項，由 [gesturePhrases.js](../../webapp/src/lib/engine/gesturePhrases.js) 依已解析的手別、接觸面、方向和飾品層次組句。編輯器的有效手勢原文與複製共用同一份文案。拍攝試驗用的人物、服裝及光線不寫進手勢。
- B05 仍以手背貼臉頰為原款，未提供 `cheekSide` 的舊設定沿用手背。切換「貼臉方式」可選手背或掌心。B09 維持獨立的單手托腮，以掌根承托下顎。保留原收藏的輸出快照。
- 經典手勢沿用 [gazeGesture.js](../../webapp/src/lib/engine/gazeGesture.js)，L09 和 L30 依 [上身](../../webapp/src/lib/engine/manualUnderlayers.js) 及 [裙型](../../webapp/src/lib/engine/skirtUnderlayers.js) 描述接觸位置。L39、H01～H04 在本輪 57 款指定動作下仍暫停，僅更新文案，未放寬姿態條件。
- [歷史回放差異](../../scripts/lib/gesturePhrasesHistory.json) 以 `46b46448f391105e64ca19ec9bd188768a09d830` 為基準，只反向還原本輪涉及的既有封存來源，保留歷史驗證資料。

## 回歸

執行 node scripts/prompt_v3_matrix.mjs 及 node scripts/validate_performance_v2.mjs。前者亦由 npm test 載入。檢查有無差異之外，逐一驗證代表文字、相對次序、角色、次數與裁切。版本數變動需檢視適用性及更新契約。瀏覽器以 scripts/prompt_v3_browser.mjs 驗證合成選值及複製，配合六工作區、穿搭、收藏和模型預檢。詳見[驗收紀錄](../prompt-engine-v3-validation.md)。
