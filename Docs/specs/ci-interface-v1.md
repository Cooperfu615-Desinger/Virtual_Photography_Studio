# 介面專用 CI 路徑與測試拆組 v1

日期：2026-12-23。延續[純文件](ci-docs-only-v1.md)、[局部文案](ci-prompt-copy-v1.md)與[每日驗證](ci-daily-validation-v1.md)規格。前提是[介面檔退出歷史回放](ui-presentation-replay-v1.md)。尚未推送，遠端耗時未實測。

## 1. 完整測試拆成 4 組

`webapp-tests` 以 matrix 同時跑 4 組，每組執行 `node scripts/run_webapp_shard.mjs n/4`。

- [run_webapp_shard.mjs](../../scripts/run_webapp_shard.mjs) 依 [testShardWeights.json](../../scripts/lib/testShardWeights.json) 的耗時分組。每個測試檔恰好出現一次，必須共用快取的兩組測試固定留在同一組。權重只影響快慢，不影響跑哪些測試。
- 四組都成功，才算完整測試證據。
- 檢查分組：`node scripts/run_webapp_shard.mjs --list 1/4`

## 2. `interface` 路徑

全部條件成立才採用，否則走 `full`：

1. 差異只含 [ciInterfacePolicy.json](../../scripts/lib/ciInterfacePolicy.json) 列出的介面檔、示意圖，以及純文件白名單。
2. 名單以**修改前版本**為準。名單本身有改動就走 `full`。
3. 沒有刪除、改名、symlink 或權限變更。示意圖例外，可以刪除。
4. 已部署版本能追溯到一次完整驗證，累積差異也符合以上條件。

| 工作 | interface 路徑 |
| --- | --- |
| 介面測試 `npm run test:interface` | 執行。包含全部非引擎測試，以及會讀取介面原始碼的引擎測試 |
| 瀏覽器檢查 `npm run check:interface` | 執行。桌機 1440×900 與手機 390×844，走過六個分區與六個工作區 |
| 素材、lint、build、bundle、Functions、部署 | 執行 |
| 4 組完整測試 | 工作會啟動，但步驟略過，不算完整證據 |

任何檢查失敗就停止，不改走其他路徑掩蓋。瀏覽器檢查使用 runner 內建的 Chrome，封鎖所有對外連線，不呼叫生成服務。

## 3. 與每日驗證的關係

介面測試的步驟名稱是 `Test interface`，不是 `Test`，每日驗證不會誤認為已完整測過。04:17 的完整驗證在部署之後才跑，只能事後發現問題，不能擋下或回退。

## 4. 本機要跑什麼

只改介面時，在 `webapp` 執行 `npm run test:interface`、`npm run check:interface`、`npm run lint`、`npm run build`，並實際看過受影響的畫面。不必先跑完整 `npm test`。

動到引擎、目錄、選值規則、依賴、workflow 或測試工具，仍跑完整門檻。

## 5. 驗證

`scripts/tests/test_ci_interface.py`、`test_ci_docs.py`、`test_ci_daily.py`、`test_ci_prompt_copy.py`，以及 `webapp/src/features/qa/webappShard.test.js`。
