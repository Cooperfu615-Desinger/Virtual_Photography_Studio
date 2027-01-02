# 特殊穿搭新增 13 套（0102 參考圖）

2027-01-02。基準 main `5700c00e`。Cooper 指示「13 套缺圖寫入」。
分析：[2027-01-02-0102-outfit-analysis.md](2027-01-02-0102-outfit-analysis.md)；草稿：[drafts.md](../projects/special-outfit-0102-v1/drafts.md)。

## Cooper 的決定
- 13 套全收，缺示意圖與參考照上架。
- #2 寫成透膚並保留手銬吊飾；#5 不加打底背心；#12 迷你裙。
- 紅色雙馬尾、雙色髮、大腿刺青併入造型。

## 代為決定（可改）
- #1 深開口寫成 `front keyhole cutout`。
- 品牌標誌、手機、香菸不寫。男性穿著的三套照收，由女性主體穿同款。
- `family`／`tags` 依分析建議。

## 做法
- 缺圖：`referenceImageOptional` 由「只限套裝」放寬到特殊穿搭（schema、field_mapping）。
- 圖鑑原本濾掉沒有參考照的特殊穿搭，改為缺圖標記者也列出（`visualAtlas/wardrobe.js`）。
- 配件互動：13 套中 13 套有可移動配件標記（`outfit-interaction-v1/mark.py`）。#8 的肩包掛著外套，未標包，避免移走後外套懸空。
- 歷史回放：`scripts/lib/specialOutfit0102History.json`。

## 未做
- 示意圖、參考照、實際出圖。

## 驗證（2027-01-02，只含本批改動的暫存複本）
- `npm test` 3024/3024、`test:prompt-quality` 1009/1009、Python unittest、lint、build、目錄 `--check` 與嚴格完整性、`git diff --check` 通過。
- 嚴格稽核阻擋訊號 0；只跑修改後，未做修改前後同 seed 比對。
- 瀏覽器（桌機 1440×1000、手機 390×900）：Prompt 工作台單人選新款並生成，缺圖卡片正常、手機無水平溢位、console 無錯誤。雙人、角色建模、收藏重開未實看。
- 踩坑：回放紀錄不可列入 `Docs/projects` 下的工具檔（封存測試拒絕）。

## 提交
Cooper 2027-01-02 指示提交並推送本批；同工作樹的 3D 試衣間修改不納入。手冊（Session Starter）不受本批影響。
