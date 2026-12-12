# 工作台整合改版驗收紀錄

2026-12-12 · [改版前基準](baseline.md) · [現行規格與回復流程](../../specs/studio-integrated-upgrade-v1.md) · [收藏持久化原始案例](../../specs/saved-cards-persistence-v1.md)

**預設前端通過本機整合驗收。逐卡收藏通過隔離演練，保留關閉。** 生成服務的權限與估算已通過模擬測試。真實帳號、正式資料移轉、Functions 發布、付費輸出及使用者親自驗收均不列入此次通過項目。

## 一　驗收版本

使用 `489c23a2412ba1bd1db79e938dcbb6250f25c9d8` 作為改版前的 main。最後產品版本 `f0ee1fff0a9eb2f2af8bb3b94d3fcb7d3c2711ed` 相對基準共 74 個變動檔，逐檔核對與隔離驗收副本一致。工作目錄內另有未提交的穿搭、手勢與文件內容，未納入交付。以下連結為各提交的 Actions 原始紀錄。文件提交另外查核。

| 階段 | 提交與執行紀錄 | 內容 |
| --- | --- | --- |
| 0 | [5b5b35c0](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/48924438622) | 合成卡片、改版前畫面及固定案例。品質與建置工作通過，部署時 main 已前進，舊版保護拒絕此次發布，整次執行標記失敗 |
| 1 | [77b72790](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/48925102723) | 舊清單保護、清空確認、窄螢幕與焦點 |
| 2 | [c2cda668](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/48927237923) | 文字去向、額度、權限、任務恢復及素材儲存 |
| 3 | [4091571e](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/48929048321) | 手機導覽、角色與場景預告、收藏版本、選圖接影片 |
| 4 | [f0ee1fff](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/48930878265) | 預設舊版逐張核對，另提供受控啟用的 IndexedDB 與按帳號同步 |

## 二　可重現的改善

| 情境 | 改版前 | 本次結果 |
| --- | --- | --- |
| 固定 150 張、共 2,946,346 bytes | 舊演算法在 2,250,000 bytes 預算下只留下 114 張 | 預設路徑超額時拒絕部分寫入，原快照保留。隔離逐卡模式重開 150／150，ZIP 重新匯入核對每張 ID 和各版本輸出 |
| 模擬餘額 211 點，Seedream 5.5 | 快取依序回傳 34、34、34、13 張 | 0、1、1.5、31 秒的估算依序為 34、19、13、13，與逐次計算一致。條件依序為 1024² 無參考圖、1024² 兩張、2048² 兩張及相同設定再查 |
| 逐卡同步 | 舊清單無可靠的逐卡持久待送狀態 | 本機 Firestore 模擬器先有 1,000 張，新增 1 張並模擬回應重試。只有 1 次卡片寫入、0 次刪除，另一個客戶端讀到 1,001 張。此數字不計讀取量 |
| 查詢生成進度 | 先前完整資料與進度一起保存 | 測試圖像與影片任務，單純輪詢的素材寫入清單均為空，歷史仍可取得完整原檔 |
| 手機主操作 | 320／375 px 三鍵截字，390／414／430 px 中鍵截字 | 12 個受測寬度未檢出主操作截字。桌機、手機均可首屏一次到預覽，返回咖啡館設定時焦點與捲動位置恢復 |

固定 150 張樣本使用 `vps-architecture-20261212`，前後 SHA-256 同為 `bd0f259d1daaa2856808954822762df2d011078bae7ed8221f437b72a481296b`。114 張是此樣本的舊演算法結果，無法據此判定私人帳號曾遺失卡片。211 點為測試輸入，沒有實際扣款資料。

## 三　操作驗收

本機 `http://127.0.0.1:5175/Virtual_Photography_Studio/`、乾淨預設版 5196 及逐卡測試版 5197 均以新 Chromium context 執行，限制連線到對應本機來源的讀取請求，未沿用個人瀏覽資料。主要視窗為 1440 × 1000 與 390 × 900。

1. 開啟工作台 A 至 F 各區，切換指定動作，核對選取狀態、描述及 GPT 輸出更新。角色分頁顯示 10／10／10／3，選取後查看帶入與保留項。
2. 角色匯回工作台，指定咖啡館，跳預覽再返回。寫入識別文字，帶入附加後修改原筆記，取消覆蓋。核對預覽與剪貼簿含識別文字，收藏原文不含。清除附加保留筆記。回填視窗與設定選單核對初始焦點、取消及返回。
3. 全庫 1 張、目前篩選 0 張仍能返回全部。確認框先聚焦取消，Escape 留住卡片。切換與複製版本、回填、重開後核對，再對合成卡執行確認清空。Compact 與 Detail 均可用。
4. 從場景建模選迪化街。摘要、錨點及三組場景輸出均更新。到 D 區預覽時仍顯示咖啡館，確認套用才變更場景。另核對角色及場景收藏後的落點。
5. 圖片加入待生成後呈現待執行。以合成圖像模擬多項成果，在影片工作區取消選圖後再次帶入，保留原動作。測試只到素材、佇列、權限及恢復流程。
6. 六區另測 320、375、390、414、430、480、768、820、821、1100、1101、1440 px。檢查頁面水平溢出、主操作尺寸、圖片載入、導覽語意及瀏覽器錯誤，未發現新增異常。抽測深色、根字級 125% 與 390 × 462 短視窗。短視窗僅模擬鍵盤壓縮可用高度，未執行實機鍵盤、VoiceOver 或真人研究。

| 主工作目錄首屏量測 | 加入最愛 y 座標（前 → 後） | 第一張複製 y 座標（前 → 後） | 改版後腳本首屏記錄 | 啟動預覽到聚焦 |
| --- | --- | --- | --- | --- |
| 1440 × 1000 | 1123 → 1201 | 1589 → 1667 | 1632 ms | 81 ms |
| 390 × 900 | 2858 → 2507 | 3602 → 3250 | 1199 ms | 76 ms |

y 座標以 CSS px 計。桌機原按鈕位置較前下移 78 px，首屏新增捷徑。首屏時間包含腳本等待及截圖，預覽時間包含自動操作。這些單次觀察不能換算真人完成率或速度增幅。

## 四　收藏隔離與回復演練

[逐卡測試](../../../webapp/src/features/saved-cards/durableLibrary.browser.mjs) 共 17 組，另以相同隔離框架追加 9 組本輪演練。另測 React StrictMode、舊模式核對、[ZIP 往返](../../../scripts/studio_storage_browser.mjs) 及 [Firestore 模擬器](../../../scripts/studio_sync_emulator.mjs) 六組交易案例。下表依原規格對應覆蓋範圍，不代表正式帳號切換授權。

| 案例 | 證據與界線 |
| --- | --- |
| SC-P01～03 | A 配方 131、500、1,000 張及超大單卡各自重開。原始 UTF-8 資料量分別為 2,628,689、2,743,781、3,327,781、2,701,165 bytes。完整物件與順序一致。另測歷史版本、未知欄位、ID-only、重複、損壞與未知版本，未解資料保留並暫停寫入 |
| SC-P04～06 | 注入快照、暫存、讀回與 ready 階段中斷，再次開啟可繼續。另測標記拒寫、資料庫不可用、批次中止、儲存拒絕及交易成功後立即關閉。未模擬實體磁碟或 OS 清除 |
| SC-P07～09 | 離線刪除、新增、部分成功、回應遺失、模擬超大卡被拒、同 ID 異內容、同儕刪除及過期決定。未完成操作保留，衝突需前後版本核對 |
| SC-P10～12 | 載入延遲、跨帳號切換、舊登入回應、無權限帳號、雙分頁新增、過期租約和舊來源異動。150 張後新增一張，另一分頁再新增，舊清空確認遭拒，152 張仍在 |
| SC-P13～14 | 既有 131 張含未知地點下載及大型 Unicode 回歸通過。150 張 ZIP 重匯一致。另建含新增、待刪、衝突與草稿的備份，在空白隔離庫還原並比對各 store，無送出。拒絕覆寫現用庫及非空目的地 |
| SC-P15 | 桌機、手機核對收藏狀態、確認、錯誤、篩選與重開。獨立 hook 畫面測試另驗證權限、失敗草稿、同步、重試與衝突。無真實帳號及實機同步結論 |

## 五　自動化驗證與重跑

| 項目 | 此次結果 |
| --- | --- |
| webapp 完整測試、lint、build | 2,608／2,608 通過，lint 與 build 通過。保留既有超過 500 kB 的 chunk 及混合靜態／動態匯入警告 |
| Prompt 品質 | 1,008／1,008。嚴格稽核 200 組、種子 `prompt-quality-baseline`，輸出與改版前稽核紀錄一致，阻擋 0 |
| 既有診斷 | 24 組 Prompt 共 26 筆，褲裝搭明顯襪類 14、褲裙同時出現 7、泳裝場景 5。未藉此改變選值或詞庫 |
| Functions | Node 24，168／168，lint 通過 |
| 內容與資產 | Python 144／144，目錄工具 33／33。歷史比對 1,067 筆 ID、8 份生成輸出。嚴格完整性檢查 0 阻擋、2 項既有允許差異。公開資產 207 檔通過。現行文案檢查無適用修訂 |

在具有完整 Git 歷史及相依套件的獨立副本執行。不要將主專案的 Git 環境變數傳遞至會建立測試儲存庫的子程序。前端與工具使用 Node 22，Functions 使用 Node 24。以下基準僅重現這一批的歷史，不沿用為下次內容異動的審核基準。

```sh
export REGISTRY_BASE_COMMIT=489c23a2412ba1bd1db79e938dcbb6250f25c9d8
python3 scripts/sync_to_json.py --check --report-json
python3 -m unittest discover -s scripts/tests
python3 scripts/check_public_assets.py
node --test scripts/tests/catalog-integrity.test.mjs scripts/tests/catalog-semantics.test.mjs scripts/tests/catalog-legacy.test.mjs
node scripts/check_catalog_integrity.mjs --strict
node scripts/studio_flow_sample.mjs
(cd webapp && npm test && npm run lint && npm run build)
(cd webapp && npm run test:prompt-quality && npm run audit:prompts:strict)
(cd functions && npm test && npm run lint)
```

Playwright 需安裝 Chromium。若在專案外提供，設 `PLAYWRIGHT_MODULE` 指向 Playwright 的 `index.mjs`，並為使用 CommonJS 解析的腳本設定 `NODE_PATH` 到相應的 node_modules。另開本機 Vite，5175 使用預設設定，5197 在獨立副本以 `VITE_SAVED_CARDS_V1=true` 啟動。模擬器使用本機 JAR 1.21.0 與 Java 26，可透過 `FIRESTORE_EMULATOR_JAR` 指定。僅使用隔離來源與合成資料。

```sh
STUDIO_PORT=5175 node scripts/studio_flow_browser.mjs
STUDIO_PORT=5197 node scripts/studio_flow_browser.mjs
STUDIO_PORT=5197 node scripts/studio_storage_browser.mjs
node webapp/src/lib/generationStorage.browser.mjs
node webapp/src/features/saved-cards/durableLibrary.browser.mjs
node webapp/src/features/saved-cards/useDurableFavorites.browser.mjs
node webapp/src/features/saved-cards/legacyReview.browser.mjs
node scripts/studio_sync_emulator.mjs
```

**既有檢查限制**　收藏 A 的 `node scripts/check_saved_cards_persistence_a.mjs --check` 在起始提交已出現 App 與 cardCodec 來源雜湊差異。用 `eef77871` 隔離副本重現歷史基準成功。原始證據未改寫，現行版本以獨立測試驗收。早期並行本機套件曾遇逾時，最後隔離完整套件全部通過。

**發布界線**　此輪未部署 Firebase Functions 或規則，未切換真實收藏。正式試行前須關閉老版本寫入端、核對來源與備份，並使用能讀新格式的程式復原。既有規則無法全面攔截仍在運作的舊客戶端。詳見 [發布、停止與回復](../../specs/studio-integrated-upgrade-v1.md)。
