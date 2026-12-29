# 圖案與衣物搭配限制、五款圖案字句修正

日期：2026-12-29。Cooper 回覆「兩批一起修」。狀態：本機完成，未提交。

## 決定
| 項目 | 做法 |
| --- | --- |
| 側邊刺繡 | 只用在長褲；裙裝、短褲、七分褲、三角褲、比基尼下身停用 |
| 下襬刺繡 | 三角褲與比基尼下身停用 |
| 袖子刺繡 | 無袖清單補「高領連身上衣」 |
| X 形胸貼、創可貼胸貼、小三角比基尼 | 不寫任何上身圖案（取代 bandage-pasties-v1「沿用上身圖案」） |
| 蕾絲胸罩、比基尼上身 | 不寫胸前大圖；滿版、條紋、左胸小繡保留 |
| 復古標語 | 刪掉「retro casual t-shirt styling」 |
| 三款上身條紋 | 「stripe top」改「stripe pattern」 |
| 背面狐面 | wool 改 fabric、vermilion 改 crimson red |

放不上的圖案只是不寫進 Prompt，選擇與儲存欄位保留。舊英文追加到 `legacyPromptAliases`，舊收藏與文字匯入仍認得。

## 放棄或未做
- 運動型內衣不停用胸前大圖（核准範圍是「胸罩、比基尼」，運動內衣胸前印字常見）。
- 左胸菊紋的緞面繡字句（列在可改可不改）。
- 手動選上衣時 35% 自動抽圖案的行為不改。
- 胸貼 Prompt 仍帶「front hem half-tucked」，屬穿法過濾，未追查。

## 重做需要的檔案
本紀錄、`webapp/src/lib/engine/patternFit.js`、`embroidery.test.js`、`scripts/lib/patternFitHistory.json`。
新增上身或下身單品時，檢查 `patternFit.js` 的五份清單。

改這類字句或規則的步驟：
1. 改分類 JSON（舊英文追加到 `legacyPromptAliases`），分類首次用到別名時在 `schema.json`、`field_mapping.json` 宣告。
2. `sync_to_json.py`、測試。`field_mapping.json` 的欄位區與 `paths`（`legacyPromptAliases` 和 `legacyPromptAliases[]`）都要登記。推送前照 `.github/workflows/deploy.yml` 的 webapp-quality 步驟逐項跑，含 `check_catalog_integrity.mjs --strict`（要帶 `REGISTRY_BASE_COMMIT`）。
3. `wardrobeVisibilityHistory.json` 追加修訂版（涵蓋歷次出現過的路徑，含 Python 測試檔，所以要在所有程式改完後做）。
4. 最後產生本次回放層（含自己改到的回放腳本與測試），並在 `preDllWritingVersionsSource` 最前面串接。

## 驗證
- 前端 `npm test` 2992／2992，`test:prompt-quality` 1009／1009，lint、build、check:interface 通過。
- `audit:prompts:strict` 阻擋訊號 0，末段摘要與改動前的乾淨複本相同。
- 目錄 `--check`、Python 169 項、公開素材檢查、`git diff --check` 通過。
- 本機瀏覽器：胸貼 29 款圖案全部停用；蕾絲胸罩停用胸前大圖與袖子刺繡；牛仔短褲停用兩款側邊刺繡；已選圖案換到放不下的衣服會顯示提示。手機 375 寬與桌面 1024 寬六個工作區無橫向溢出、無 console 錯誤。
- 未出圖。狐面改色效果、條紋改字句後是否不再多畫衣服，都沒有驗證。
- Session Starter 手冊：流程、架構、指令沒變，不改。

## 推送後修正
首次推送（9f553136）CI 在嚴格完整性失敗：`paths` 漏登記上身圖案的別名欄位。上面的本機驗證漏跑這一項。已補登記並照 CI 步驟全部重跑通過。
