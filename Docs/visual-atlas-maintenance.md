# 共用圖鑑 V2.0 維護指南

[正式規格](specs/visual-atlas-v2.md) · [容量、回歸與回退紀錄](reports/visual-atlas-v2-local.md) · [新 Session 手冊](VPS-Session-Starter.html)

## 先定位問題

| 問題 | 優先核對 |
| --- | --- |
| 選項缺漏、鎖定或套用錯人 | [工作台](../webapp/src/components/Page1Workspace.jsx) 傳入的有效控制項與角色，再查 [catalog.js](../webapp/src/features/visualAtlas/catalog.js) 和 [wardrobe.js](../webapp/src/features/visualAtlas/wardrobe.js) |
| 圖片、分類、焦點、捲動或回退 | [VisualAtlas.jsx](../webapp/src/features/visualAtlas/VisualAtlas.jsx)、[visualAtlas.css](../webapp/src/features/visualAtlas/visualAtlas.css)、[圖片工具](../scripts/visual_atlas.py) |
| 場景預覽或匯入 | [場景編輯器](../webapp/src/components/SceneEnvironmentControls.jsx)、[PAGE3](../webapp/src/components/Page3Workspace.jsx)、[地點資料](../webapp/src/data/page3WorldScenes.js) |
| 圖片與文字不符 | 先核對選項 ID、角色及變體。若正式文字本身有誤，另依[目錄流程](../knowledge_base/catalog/README.md)處理 |

僅更換圖片時保留 ID、別名順序、隨機池、配色、鎖定及收藏格式。不得讓瀏覽行為取用亂數或寫入選值。PAGE3 用下拉選單指定地點，再由使用者預覽和確認匯入。圖鑑切換視角只改預覽。

## 查圖與建置

在專案根目錄執行。前兩項不需要原圖，第三項需有本機核准素材。

```sh
python3 scripts/visual_atlas.py
python3 scripts/check_public_assets.py
python3 scripts/visual_atlas.py --trace 'wardrobe:上身-tops:襯衫:1'
```

- 索引鍵通常是正式 ID。表情加上斜線與 subtle、natural 或 pronounced。世界地點加上斜線與 street-only、cityscape 或 aerial-high-view。特殊地點無變體。不可用中文、編號、檔名或陣列順序作回填鍵。
- 來源位於本機 .catalog-thumbnails.local 下的 wardrobe-215、natural-adult-197、scene-atlas-356、photography-134，各有 manifest.json。核對來源 SHA-256、裁切象限、襯衫 R01-1 及開衩長裙 B-4。原圖、暫存產物及離線原型留在本機。
- 只有獲准重建時才使用下列指令。先確認 Python、Pillow 的 WebP 和 AVIF 支援及 Node 可用，輸出到新目錄。工具拒絕覆蓋非空目錄。

```sh
atlas_dir="$(mktemp -d)"
python3 scripts/visual_atlas.py --build --output "$atlas_dir"
python3 scripts/visual_atlas.py --output "$atlas_dir"
```

髮型另由 `webapp/src/features/page1/hairAtlas.json` 對應 `webapp/public/visual-atlas/hair-v1/{thumb,hd}` 的 31 組 WebP，依序為 256、1024 px。蓬鬆高馬尾用 H04 V2 正面版，正式檔名為 C02.webp。保留原灰階目錄做回退。更換素材時同步核對 ID、檔名和版本路徑。

其餘 902 組使用 WebP 縮圖 Q78。902 個位置均有 AVIF 預覽 Q55，僅八個示範位置有高清 Q72，超限重試 Q66。圖檔以內容 SHA-256 前 24 碼命名。使用 --extended 只可輸出至 public 外的獨立目錄，不得直接上傳或放入部署包。上線預算為 public 合計 64 MiB、單檔 512 KiB。達 75% 與 90% 時分級預警，超限阻擋部署。保留回退空間，勿直接複製整包進 public。

## 版本變更與驗收

1. 先確認素材授權和任務範圍。新版本同步核對工具 VERSION、public 版本目錄、VisualAtlas.jsx 索引位置、catalog.js 分級圖路徑與相應測試。可用 `git grep -n 'v2.0.0' -- scripts webapp/src` 查找。不要只修改一個路徑。
2. 比對舊版與候選版鍵集合、變體、檔案大小、雜湊和實際畫面。保留上版完整建置包供回退。圖檔需先可讀才切換索引。若空間或發布方式無法保留舊網址，先確認發布方案，勿自行開通外部空間。
3. 執行下列檢查與 [AGENTS.md](../AGENTS.md) 適用矩陣。UI 變更依[前端驗收](specs/frontend-visual-validation.md)留存桌機與手機證據。只改視覺層也要確認選值、舊收藏與同種子輸出。改動目錄、Prompt 或還原規則時另走對應完整流程。

```sh
python3 -m unittest scripts.tests.test_visual_atlas
node --test webapp/src/features/visualAtlas/catalog.test.js
node scripts/validate_prompt_logic.mjs 200 atlas-workbench --json
(cd webapp && npm test && npm run lint && npm run build)
git diff --check
```

瀏覽器腳本需要 Playwright 和 Chromium。可以用 PLAYWRIGHT_MODULE 指定已安裝的模組入口。前五項使用本機開發站 http://127.0.0.1:5175/Virtual_Photography_Studio/ ，最後一項使用剛建置的 dist，自行啟停本機測試站。

```sh
node scripts/workbench_v4_browser.mjs
node scripts/workbench_scroll_browser.mjs
node scripts/visual_atlas_browser.mjs
node scripts/visual_atlas_fields_browser.mjs
node scripts/visual_atlas_scene_browser.mjs
node scripts/visual_atlas_release_browser.mjs webapp/dist
```

## 回退演練與交付

本次以 2b2f9dfc 對照導入前 a912bc53。以各自獨立目錄建置，包含 webapp、functions、scripts 與 knowledge_base，使用相容的本機依賴。不要切換共用 main。將導入前建置目錄作為第二個參數，例如在設定好 PRE_ATLAS_DIST 後執行以下指令。

```sh
node scripts/visual_atlas_release_browser.mjs webapp/dist "${PRE_ATLAS_DIST:?請指定導入圖鑑前的 dist}"
```

腳本在同一隔離來源切換新、舊、新三次，核對舊收藏複製、套用與回到新版後的選值。第二個參數專用於沒有圖鑑快捷列的導入前版本。只給第一個參數會跳過版本切換。故障演練涵蓋已載入頁面斷線、高清損壞和索引損壞。索引失效時可使用文字，恢復後重新整理。不要清除瀏覽器資料。

本機提交、推送、部署與正式站回退各自需要授權。線上異常時先記錄 SHA、索引雜湊、失敗網址和快取狀態。經授權後使用已驗證的匹配建置包回復程式與資產，核對 Pages 版本、冷暖快取、六區及隔離測試卡片。不重寫 Git 歷史，不切換 IndexedDB，不操作真實收藏。
