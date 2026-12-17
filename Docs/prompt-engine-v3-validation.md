# Prompt Engine v3.0 驗證紀錄

## Phase 0

基準 main e3d52985。工作樹另有 gazeGesture、manualUnderlayers、歷史回放及文件修改，保留並在推送前另驗提交內容。
200 筆 prompt-quality-baseline 嚴格稽核通過，保留原有搭配診斷。固定 b-position-review-20261217 重現單人臉旁 V 缺漏於 Z 1、MJ 1.1／1／0.5、Grok Imagine 三版。驗收追蹤有效選項、角色、順序、次數、裁切、版本切換與下游。歷史快照不重錄，未授權外部出圖。

## Phase 1～6

- b9164093 建立 DLL 來源版本矩陣，重現 7 款手勢無差異與 13 款順序問題。
- 5f652411、14d7328a 建立角色片段及可見性原因。既有表演測試通過。
- 92962b0d 接入單人寫法。固定案例漏項與順序違規歸零。歷史還原只追加可逆差異。
- 013c9ee4 核對參考人物 13 款、雙人 11 款兩種站位。
- 2c0be5ed 核對耳飾與頸飾、飲料裁切、DLL 和記憶體收藏。20 項引擎與寫法、22 項飾品測試通過。

## Phase 7～8

fb7c11ca 修正角色卡組裝依賴並將版本檢查加入完整測試。66 款新手勢在指定測例中 62 款生效，其中 10 款於胸上省略，4 款因躺姿用手限制暫停。另檢查 26 款新增表情原款。未窮舉所有客製組合。

Node 22.22.3。初跑 Node 25 報表格式、測試期間來源變動及角色卡函式隔離問題已排查。Node 22 預設併發有一項 15 秒逾時，單跑通過。最終在 webapp 以 node ../scripts/run_webapp_tests.mjs --test-concurrency=4 src/lib/*.test.js src/lib/engine/*.test.js src/features/*/*.test.js 執行全部 2788 項，零失敗與跳過。test:prompt-quality 1011 項、audit:prompts:strict 200 筆、lint、build 通過。未更改測試門檻。歷史測試以原始 Git blob 反向驗證。

離線通過 wardrobe_acceptance、wardrobe_visibility_matrix（含 --audit）、wardrobe_visibility_sweep、wardrobe_combination_matrix、wardrobe_layers_acceptance、validate_performance_v2 和 model_preflight_matrix。預檢 17472 路徑，含 7488 缺圖與 96 比例錯誤預期攔截。

localhost 5175，1440×1000 和 390×900。studio_flow、wardrobe_visibility、wardrobe_restore、model_preflight、prompt_v3 五組瀏覽器腳本全部通過。檢查六工作區、切換寫法、前後視角、預覽、剪貼簿、合成收藏與模擬交接。無真實收藏操作或付費生成。工作樹含其他工作中的未提交變更，提交版本由 CI 獨立驗證。Phase 8 更新[規範](specs/prompt-engine-v3.md)與入口。
