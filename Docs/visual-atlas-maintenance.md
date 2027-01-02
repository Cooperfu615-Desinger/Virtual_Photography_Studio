# 共用圖鑑 V2.0 維護指南

[正式規格](specs/visual-atlas-v2.md) · [容量、回歸與回退紀錄](reports/visual-atlas-v2-local.md) · [新 Session 手冊](VPS-Session-Starter.html)

## 先定位問題

| 問題 | 優先核對 |
| --- | --- |
| 選項缺漏、鎖定或套用錯人 | [工作台](../webapp/src/components/Page1Workspace.jsx) 傳入的有效控制項與角色，再查 [catalog.js](../webapp/src/features/visualAtlas/catalog.js) 和 [wardrobe.js](../webapp/src/features/visualAtlas/wardrobe.js) |
| 圖片、分類、焦點、捲動或回退 | [VisualAtlas.jsx](../webapp/src/features/visualAtlas/VisualAtlas.jsx)、[visualAtlas.css](../webapp/src/features/visualAtlas/visualAtlas.css)、[圖片工具](../scripts/visual_atlas.py) |
| 場景預覽或匯入 | [場景規則](../webapp/src/features/page1/sectionEditor.js)、[編輯版面](../webapp/src/components/SectionEditor.jsx)、[PAGE3](../webapp/src/components/Page3Workspace.jsx)、[地點資料](../webapp/src/data/page3WorldScenes.js) |
| 圖片與文字不符 | 先核對選項 ID、角色及變體。若正式文字本身有誤，另依[目錄流程](../knowledge_base/catalog/README.md)處理 |

僅更換圖片時保留 ID、別名順序、隨機池、配色、鎖定及收藏格式。不得讓瀏覽行為取用亂數或寫入選值。PAGE3 在自己的圖庫點圖即套用地點，帶回工作台前仍須確認一次。放大檢視時切換視角只改預覽。特殊地點可用 `imageSourceId` 借用工作台場景的圖，不必新增圖檔。

## 道具示意圖

B 區 59 款道具依 `catalogFor(getLockControls()).prop` 的正式 ID 查找[道具索引](../webapp/src/features/visualAtlas/propImages.json)。編號只供核對選片。全無與隨機不配圖。單人與雙人共用示意圖，圖中的拿法不會變更角色的道具設定。

12 項配件互動用同一種卡片與 `prop-v1/` 目錄，索引另放 [accessoryImages.json](../webapp/src/features/visualAtlas/accessoryImages.json)，重建 59 款道具不會蓋掉。這 12 張與指定動作「走路」（`action-v1/`）由 `python3 scripts/build_accessory_atlas.py Docs/projects/accessory-atlas-v1/originals` 產生，出圖字句與紀錄見[配件示意圖紀錄](projects/accessory-atlas-v1/results.md)。

`webapp/public/visual-atlas/prop-v1/` 收錄 256 px WebP 縮圖、512 px AVIF 預覽和 1024 px AVIF 高清圖。沿用 [performanceAtlas.json](../webapp/src/components/performanceAtlas.json) 的舊圖對應，載圖失敗時仍可退回舊圖或文字。

重建方式與核准版本見[道具選版紀錄](decisions/2026-12-28-prop-atlas-59.md)。換圖時執行 `node scripts/atlas_inventory.mjs`、`node --test webapp/src/features/visualAtlas/imageSources.test.js` 與 `python3 scripts/check_public_assets.py`。在桌機和手機核對道具圖庫、工作台、放大、失敗回退及雙人分別套用，特別確認 L11 單手握鏡腳與 C04 手機靠耳通話。

## 手勢滿版圖

B 區有 118 個手勢 ID。[手勢索引](../webapp/src/features/visualAtlas/gestureImages.json) 收錄其中 108 個，B05 依 `cheekSide` 分為 `/back`、`/palm`，F01 依 `count` 分為 `/one`、`/both`，共 110 張。只有目前選取的手勢沿用該角色的變體。未指定時顯示手背或單手。H01～H04、L27、L35～L39 仍沿用素模。

`webapp/public/visual-atlas/gesture-v1/` 含 256 px WebP 縮圖、512 px AVIF 預覽與原尺寸 AVIF 高清圖。D03 是 704 px，其餘是 1024 px。方形畫面滿版顯示。高清失敗時保留可用的預覽、縮圖、舊素模或文字。B05 兩個變體共用舊素模，F01 各有舊圖。

換圖時依[選版紀錄](decisions/2026-12-27-gesture-atlas-110.md)核對原圖與三層衍生檔，執行 `node scripts/atlas_inventory.mjs` 和 `node --test webapp/src/features/visualAtlas/{imageSources,performance}.test.js webapp/src/features/page1/sectionEditor.test.js`。在桌機和手機切換兩組變體，核對列表、已選項目、工作台與放大圖。停用新圖來源再驗一次舊圖，確認瀏覽返回不改選值。

## 頭部姿態滿版圖

B 區的 27 款依 [headCards.js](../webapp/src/lib/engine/headCards.js) 的 A01～A09、B01～B09、D01～D09 排序。以代碼及 `head-gaze/head-代碼.webp` 共同識別，避免其他圖鑑同碼誤用。沿用人物與畫面左右的既有轉換，不因標籤方向變更而翻轉素材。

[headImages.json](../webapp/src/features/visualAtlas/headImages.json) 對應 `webapp/public/visual-atlas/head-v1/` 下的 256 px WebP 縮圖、512 px AVIF 預覽及 1024 px AVIF 高清圖。B06、B07 採姿態參考重拍，B08 採 B09 水平鏡像。更新時以核准原圖分別編碼三層，保留舊素模供載入失敗時回退。以 `node scripts/atlas_inventory.mjs` 核對內容雜湊，再檢查工作台選圖、滿版放大和返回。

## 完整造型直式圖

特殊穿搭 90 款、套裝 60 款、連身 24 款共用 [lookImages.json](../webapp/src/features/visualAtlas/lookImages.json)，以正式 ID 查找 `webapp/public/visual-atlas/looks-v1/` 下的三層圖。選款以 600 × 804 比例完整顯示，縮圖長邊 320 px，預覽 560 px，高清保留 APP 來源長邊 804 px，新圖長邊 1200 px。高清失敗時依序嘗試預覽、縮圖、既有參考圖及文字。舊參考圖共 173 張，女忍者套裝沒有舊圖。

採用直式原型確認的 142 張 APP 圖、8 張補圖與 24 張連身圖。D12 採腰部相連的新版。新增或替換時保留舊參考圖與 Prompt 資料，核對單人及雙人 ID、圖檔內容雜湊、選款與放大。執行 `node scripts/atlas_inventory.mjs` 檢查映射。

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

E 區俯仰角度依 [angleImages.json](../webapp/src/features/visualAtlas/angleImages.json) 的十個正式 ID 對應 `webapp/public/visual-atlas/angle-v1/`。02～05 採全身取景新版，其餘六張採初版。沿用方形滿版瀏覽，縮圖 256 px WebP、預覽 512 px AVIF，08 鳥瞰與 09 正上方高清為 882 px，其餘高清為 624 px AVIF。

E 區環繞角度依 [orbitImages.json](../webapp/src/features/visualAtlas/orbitImages.json) 的九個正式 ID 對應 `webapp/public/visual-atlas/orbit-v1/`。八方位採方案 B 的相機環繞構圖，男友／閨蜜視角採獨立重拍版。方形滿版顯示，縮圖 256 px WebP、預覽 512 px AVIF、高清八方位 624 px 和重拍版 1024 px AVIF。與景別共用瀏覽操作，上一張和下一張限同一類別。

E 區景別依 [framingImages.json](../webapp/src/features/visualAtlas/framingImages.json) 的八個正式 ID 對應 `webapp/public/visual-atlas/framing-v1/`。Seedream 5.0 Pro 原圖中，全身、牛仔中景、全臉傾斜和半臉傾斜採第二版，其他四款採初版。保留正方形全幅，縮圖 256 px WebP、預覽 512 px AVIF、高清 1024 px AVIF。圖卡滿版顯示，選取與放大分開，舊素模保留給縮圖載入失敗和歷史景別。

E 區攝影風格依 [styleImages.json](../webapp/src/features/visualAtlas/styleImages.json) 的正式 ID 對應 `webapp/public/visual-atlas/photography-v1/`。26 款皆採 Seedream 5.0 Pro，保留完整 4:5 構圖。縮圖為 256 × 320 WebP，預覽為 512 × 640 AVIF，高清為 1024 × 1280 AVIF，橫浪修採《風向》第二版 1792 × 2240 AVIF。工作台結果與清單用縮圖，圖庫和細節依可見停留升級預覽。選圖套用，獨立的放大按鈕開啟唯讀高清瀏覽，保留搜尋結果及順序。觀察式抓拍的代管狀態沒有圖，PAGE3 沿用文字選單。

獲准重建時，將 `STYLE_SOURCE` 指向含 index.json 的本機 5.0 Pro 1K 原圖目錄，`STYLE_P25` 指向核准的 2K PNG。工具驗證來源雜湊、正式 ID、名稱及原始英文，再輸出圖檔和獨立索引。僅發布已驗證的衍生檔，不放入原圖、生成紀錄或比較頁。

```sh
style_dir="$(mktemp -d)"
python3 scripts/build_photography_styles.py "$STYLE_SOURCE" "$STYLE_P25" "$style_dir"
```

其餘 902 組使用 WebP 縮圖 Q78。902 個位置均有 AVIF 預覽 Q55，僅八個示範位置有高清 Q72，超限重試 Q66。圖檔以內容 SHA-256 前 24 碼命名。使用 --extended 只可輸出至 public 外的獨立目錄，不得直接上傳或放入部署包。上線預算為 public 合計 64 MiB、單檔 512 KiB。達 75% 與 90% 時分級預警，超限阻擋部署。保留回退空間，勿直接複製整包進 public。

## 版本變更與驗收

1. 先確認素材授權和任務範圍。新版本同步核對工具 VERSION、public 版本目錄、imageSources.js 的 bundle 與 indexPath與相應測試。可用 `git grep -n 'v2.0.0' -- scripts webapp/src` 查找。不要只修改一個路徑。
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

## 公開資產盤點與分級載入

在根目錄使用 Node 22 與 Python 3。下列檢查不需要原始圖庫，不會產圖、改索引或上傳。

```sh
python3 scripts/check_public_assets.py
python3 scripts/visual_atlas.py
node scripts/atlas_inventory.mjs
node scripts/atlas_inventory.mjs --json
```

- 第一項統計所有公開檔案。上限 64 MiB，48 MiB 開始提醒，達 90% 高度預警，超過上限或單檔超過 512 KiB 時失敗。既有部署與每日驗證均使用同一檢查。
- 第二項核對現行 V2 目錄的來源鍵、雜湊與檔案集合。第三、四項為同一盤點的文字與 JSON 輸出。日常前端測試亦執行盤點。errors 為索引鍵、格式、指紋或引用檔案錯誤，會阻擋驗收。missing 代表目前圖鑑選項尚無圖源，包括抓拍明列的狀態格，供排程使用。未設圖格的文字控制、配色及 SVG 不計入。
- totals 統計分級資產，包含專用髮型層級及攝影風格。indexed 是原 V2 索引數，styles 另計攝影風格。oversized 是超過 S 10、M 35、L 180 KiB 目標的項目，先檢視品質。duplicates 是公開圖片位元組完全相同的組合。unlinkedFiles 與 unlinkedKeys 只代表未被目前掃描的索引或圖鑑選單引用，可能另有舊卡、參考表或其他用途，不可直接刪除。
- [圖源解析](../webapp/src/features/visualAtlas/imageSources.js) 依正式 ID、場景來源與變體解析 S、M、L。工作台摘要保留 S。V5 圖格與啟用的細節圖停留在可視範圍 220 毫秒後才請求 M。快速捲動或卸載取消尚未啟動的升級，已發出的請求交由瀏覽器處理。現有放大入口可請求 L。無 M 的髮型沿用彩色縮圖，放大才讀高清。直接指定的單圖維持原路徑。
- 高清失敗時退到預覽，保留可用的縮圖或舊圖，最後顯示名稱。索引與基本圖固定同站。部署端將來可在 VisualAtlas.jsx 的 delivery 明確傳入受信任的 HTTPS cdn 前綴，只會影響 M、L，遠端失敗先重試同站同級。現行沒有外部端點、憑證、上傳或刪除作業。變更服務前另行確認授權、內容政策、快取、跨來源及回退。不得讓選項或匯入資料指定外部網域。
- 啟動本機 5175 服務後執行 `node scripts/atlas_loading_browser.mjs` 及 `node scripts/workbench-v5/browser.mjs`。使用與工作台相同的 PLAYWRIGHT_MODULE 和 CHROMIUM_PATH。驗收可見預覽、失效 AVIF、索引損壞、回到工作台、明暗主題和各工作區。
