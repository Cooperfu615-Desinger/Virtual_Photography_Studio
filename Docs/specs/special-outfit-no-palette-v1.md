# 特殊穿搭不接完整造型色系 v1

2027-01-01。基準：main `0e2781d5`。Cooper 核准[分析](../decisions/2027-01-01-special-outfit-palette-conflict.md)的方案 A。本規格取代 [A2 單人特殊穿搭保留完整造型色系](special-outfit-palette-a2-v1.md) 中「色系寫進 Prompt、介面可選」的部分。

## 行為
- 任何公開輸出都不為特殊穿搭寫 `outfit palette: …`。單人、雙人、胸上與全身衍生照、各寫法版本皆同；原句一字不改。
- 工作台、角色建模、雙人模式在穿特殊穿搭時不顯示色系欄；工作台原位置寫「特殊穿搭自帶配色，不另外配色」。
- `completeLookPaletteId`（含 A／B）照舊保存與還原（A2 的狀態保留規則不變），只是不進 Prompt。換成套裝或連身時會沿用。
- 套裝、連身、上下身配色不變。主 MJ 原本就不寫色系，未改。

## 相容性
- 收藏卡與 Markdown 的原文不改；套用後重新生成不再有色系句。
- 歷史回放紀錄：`scripts/lib/specialOutfitNoPaletteHistory.json`。

## 驗證
- `webapp/src/features/page1/specialOutfitNoPalette.test.js`：90 款 × 9 色系各輸出與不選色逐字相同；介面不提供色系欄、連身仍提供。
- `node Docs/projects/special-outfit-palette-v1/probe.mjs`：各輸出「有寫色系」皆為 0。

## 未涵蓋
- 套裝與連身原句是否也和色系衝突，未查。
- 未出圖。

## 摘要
工作台摘要與雙人角色摘要不列特殊穿搭沒生效的色系名；套裝、連身照舊列出。

## 驗收紀錄（2027-01-01，HEAD `8764e167` 上的工作區）
- `npm test` 3022/3022、`test:prompt-quality` 1009/1009、lint、build 通過。
- `audit:prompts:strict` 阻擋訊號 0，與修改前同種子輸出一致（抽樣未涵蓋特殊穿搭色系差異，僅證明其他部分未變）。
- catalog `--check`、strict integrity、`scripts/tests`、`git diff --check` 通過。
- 瀏覽器：工作台桌機與手機、雙人模式確認沒有色系欄，舊選值仍存而各輸出不寫色系；六工作區桌機與手機寬度無水平溢位、無壞圖。
- 未在瀏覽器實看：角色建模穿特殊穿搭的畫面（與雙人共用 `overallPalette`）、摘要修正後的畫面（有測試）。
- Session Starter 手冊不涉及，未改。
- 交付：提交 `490fed5e`，推送 main 後 GitHub Actions（run 53137468072）全部通過並部署到 GitHub Pages。線上畫面未另行實看。
