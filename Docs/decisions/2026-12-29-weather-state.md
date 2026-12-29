# 雨天陰濕／雪地冷光：天氣與人物狀態

日期：2026-12-29。Cooper 確認草圖後回覆「做進產品」。
草圖：[2026-12-29-weather-sketch.md](2026-12-29-weather-sketch.md)；出圖字句與觀察：[test-prompts.md](../projects/weather-v1/test-prompts.md)。

## 行為
- 適用：環境光為「雨天陰濕」或「雪地冷光」，地點名稱以「戶外：」開頭，單人且非專屬特殊角色、非固定構圖場景。角色卡適用。
- 環境光段落改為天氣句加人物句；GPT、Z-Image、Midjourney、Nano Banana 與胸上版一致。全身角色參考不受影響。
- 胸上以內的裁切（主輸出）與胸上版省略地面描述。
- 「人物狀態」三段：`none`／`hair`／`full`，預設 `hair`。只有手動選過才寫入 `selection.weatherStateId`。
- 整組隨機不更動人物狀態，因此不會自行抽到 `full`。
- 天氣段落不套用 Z／MJ 的前兩子句精簡規則。

## 放棄的方案
- 改目錄原文或新增目錄欄位：需要舊英文別名與多處同步，且室內仍要保留原句。
- 用亂數在隨機時抽人物狀態：會改變後續抽選順序。
- 淋濕寫透膚或緊貼。

## 未涵蓋與未驗證
- 雙人、固定構圖、室內、未指定地點、匯入世界場景不套用。
- 回填 Prompt（貼上純文字）不會還原人物狀態，回到預設。
- 「只濕頭髮」與「髮上沾雪」的最終字句未出圖；「全身淋濕」最終字句只出 1 張（防水風衣，衣物濕度變化不明顯）。
- 雪景不限制穿搭。

## 重做方式
`webapp/src/lib/engine/weatherState.js`（字句與條件）、`engine.js` 內 `withWeather`、
`Page1Workspace.jsx` 的 `renderSceneDetail`、`page1MarkdownSnapshot.js` 允許欄位。測試：`webapp/src/lib/weatherState.test.js`。

## 驗收（2026-12-30）
- `npm test` 2999/2999、`test:prompt-quality` 1009/1009、`audit:prompts:strict` 通過、lint、build、`check:interface` 通過。
- `sync_to_json.py --check`、公開素材檢查、`validate_current_copy.py`、嚴格完整性與三個目錄 node 測試、`git diff --check` 通過。
- Python 169 項中 `test_ci_interface` 有 1 次暫存目錄清理錯誤，該檔單獨重跑 9/9 通過。
- 瀏覽器（本機）：選到雨天陰濕出現「人物狀態」，選「全身淋濕」後保留並寫入 Prompt；六個工作區桌面與手機無水平溢出、無 console 錯誤。
- 歷史回放：新增 `scripts/lib/weatherStateHistory.json`，並在 `wardrobeVisibilityHistory.json` 追加一筆。
- Session Starter 手冊：流程與指令未變，不需修改。
