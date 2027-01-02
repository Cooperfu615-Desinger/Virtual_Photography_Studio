# Virtual Photography Studio Current Project State

**2027-01-02**　特殊穿搭新增 13 套（[決策紀錄](decisions/2027-01-02-special-outfit-0102.md)），現共 103 款。沒有示意圖與參考照，圖鑑以文字卡列出；未出圖。

**2027-01-01**　特殊穿搭[不再接完整造型色系](specs/special-outfit-no-palette-v1.md)：原句自帶配色，舊做法只在句尾追加一句而自相矛盾。各輸出不寫色系句，介面不顯示色系欄，舊選值保留。已提交 `490fed5e` 並部署，CI 通過；未出圖。

**2027-01-01**　特殊穿搭加入[配件互動](decisions/2026-12-31-outfit-interaction-sketch.md)：道具欄多出包、眼鏡、帽子、外套的 12 項互動與「配件隨機」，動作多「走路」（不進隨機）。「走路」與 12 項互動已[補上示意圖](projects/accessory-atlas-v1/results.md)。配件從穿搭移到手上，不寫第二件。試圖失敗的項目已移除。

**2026-12-30**　場景建模[背景路人](decisions/2026-12-30-scene-background-people-sketch.md)：人潮選了有人時，依地點類型寫出前中遠景的具體路人；新增「路人位置」與「換一批路人」。帶回工作台仍用原短句。出圖只驗過日常人流＋前景擦身。

**2026-12-30**　場景建模[修兩項](decisions/2026-12-30-scene-prompt-analysis.md)：學校、醫院、旅館廢墟的取景方式改用自己的室內文字；高視角×近身人物、空拍機×人眼焦段、風格光線×環境光加上矛盾提醒。

**2026-12-30**　場景建模[改版面](decisions/2026-12-30-scene-rail-sketch.md)：左欄固定欄位表、中上選項、中下參考圖與八顆按鈕、右欄生成；電腦版地點只列名稱。Prompt、選值與儲存格式未變。

**2026-12-29**　戶外單人選到雨天陰濕或雪地冷光時，[寫出下雨／下雪與人物狀態](decisions/2026-12-29-weather-state.md)（只有天氣、只沾濕頭髮（預設）、全身）。目錄原文、其他環境光與抽選順序未變。

**2026-12-29**　圖案加上[衣物搭配限制](decisions/2026-12-29-pattern-fit.md)：側邊刺繡限長褲，胸貼不寫任何上身圖案，胸罩與比基尼不寫胸前大圖，三角褲不寫下襬刺繡，高領連身上衣不寫袖子刺繡。復古標語、三款上身條紋與背面狐面字句修正，舊英文仍可還原。

**2026-12-29**　外套、上身、下身圖案新增 16 款[日式刺繡](decisions/2026-12-29-embroidery-sketch.md)，C 穿搭的圖案改為右區整區切換選擇。刺繡不進隨機；無袖上衣不寫袖子刺繡，裙裝不寫側邊刺繡。MJ 輸出照舊不帶圖案。

**2026-12-29**　修正 DLL_PIC Pro 完整版[生成完成後整頁出錯](decisions/2026-12-28-workspace-white-screen.md)。

**2026-12-28**　DLL_PIC Pro 完整版把生成設定移到自訂本次 Prompt 上方；「帶入Prompt 工作台來源」改為標題列按鈕，「清除」移到輸入框下方。手機順序為設定、Prompt、生成鈕。[決策紀錄](decisions/2026-12-28-dll-pic-panel-order.md)。

**2026-12-28**　修正部署更新後切換工作區出現[白畫面](decisions/2026-12-28-workspace-white-screen.md)：載入失敗時自動重載一次，仍失敗則顯示「重新載入」。Prompt、選值與儲存格式未變。

**2026-12-27**　場景建模加入[人物動作、視線、遠近與室內光](specs/scene-builder-v1.md)，Prompt 工作台只帶人物與穿搭，角色建模可在場景頁直接點角色卡。完整前端測試 2978 項、lint、建置與介面檢查通過；Session Starter 手冊不涉及，未改。實際出圖效果未驗證。

**2026-12-27**　場景建模的[複製與生成](specs/scene-builder-v1.md)調整：複製改為唯一主按鈕，電腦版生成區與左欄分組預設收合。Prompt、選值與儲存格式未變，角色建模未套用。

**2026-12-25**　角色建模改為[設定、角色圖庫、參考圖與 Prompt 三欄](specs/character-studio-v1.md)。新增造型衣櫃、收藏與最近用過、原裝中文名稱，每位角色各記各的設定，並修正補充描述帶到下一位角色。沒有建立造型時，六種角色輸出與帶回工作台逐字不變。引擎與資料庫未改。已於 2026-12-25 推送並部署（`bd75ec91`、介面檢查等待修正 `c219b0dd`，GitHub Actions 全部通過）。線上版未另做角色頁實際點選。

**2026-12-25**　雙人模式改為[設定、選項圖庫、示意與生成三欄](specs/duo-workspace-v3.md)。兩人各有完整穿搭，示意圖用關節木偶即時畫出。新增 20 款動作與 13 個神情、手部、構圖選項，以及搭配、分項抽選與連拍三張。抽選一律抽雙人動作，性感類情境只能手動選。修正一人穿套裝時另一人衣服顏色消失，其餘既有設定的 Prompt 逐字不變。

**2026-12-25**　觀察式抓拍改為[這一刻、示意圖與 Prompt、圖庫三欄](specs/observation-capture-workspace-v2.md)。新增 42 個動作、光線天氣、位置與察覺選項，以及人潮、六組拍法、分項抽選與連拍三張。進入時自動沿用工作台人物。只改寫一句觀察位置的英文，其餘既有設定的 Prompt 逐字不變。

**2026-12-25**　場景建模改為[目前場景、參考圖與 Prompt、圖庫三欄](specs/scene-builder-v1.md)。新增拍攝位置、天氣、季節、人潮與 8 個特殊地點，可固定、分開隨機與復原，並在同一頁帶回工作台。沒選攝影師風格時不再寫入 `Editorial photography mood.`，其餘既有選擇的 Prompt 逐字不變。

**2026-12-25**　DLL_PIC Pro 的「任務與歷史」改為[圖庫](specs/dll-gallery-v1.md)、最近 12 張成果與生成按鈕下方的任務清單。可加星號，刪除以單張為單位並可復原。資料庫名稱與版本未變，舊紀錄不需轉換。

**2026-12-24**　主畫面左欄改為[抽到的結果](specs/workbench-results-ui-v1.md)，可逐項或整組固定、回到最近 10 組、復原大動作。組別只存在記憶體。引擎修正固定光線後的場景相容與 6 款髮型的整理狀態。沒有固定光線時的抽選與儲存格式未變。

**2026-12-23**　編輯彈窗 A–F 改為[共用三欄版面](specs/workbench-sections-ui-v1.md)，規則集中在 `webapp/src/features/page1/sectionEditor.js`。觀察式抓拍版面未動。儲存格式與 Prompt 引擎未變。

**2026-12-23**　介面檔退出[歷史回放](specs/ui-presentation-replay-v1.md)，完整測試拆成 4 組並新增[介面專用 CI 路徑](specs/ci-interface-v1.md)。編輯彈窗第一階段修訂見[工作台 V5](specs/prompt-workbench-v5.md)。配件細節已依草圖第三版改為[已配戴清單](specs/accessory-details-ui-v2.md)，儲存格式與 Prompt 引擎未變。

**2026-12-20**　[Visual Atlas V2.0](specs/visual-atlas-v2.md) 第一至第四批含 D 區調整已試用確認。工作台沿用方案 A 同步捲動與手機單欄。第五批完成[本機回歸和回退演練](reports/visual-atlas-v2-local.md)，待試用確認。未推送或部署。

**2026-12-18**　[Prompt 工作台 V4](specs/prompt-workbench-v4.md) 採選區、編輯、輸出及快速生成四欄。七組按鈕只改工作台顯示順序與名稱。詳見[本機驗收](reports/workbench-v4-2026-12-18.md)。

**2026-12-17　[DLL_VIDEO Pro AI 導演助手 v1.0](specs/dll-video-director-v1.md)**　方案 E 共用右欄，支援文字、圖片、整合與三案。影片工作流新增時同步維護 functions/src/videoDirector.js，執行 scripts/video_director_browser.mjs。Phase 11.1 修正 openAIVideoDirector 冷啟動與用量錯誤，新增分段時間軸。正式部署與付費驗收須各自核對授權和執行版本。

**2026-12-17　[Prompt Engine v3.0](specs/prompt-engine-v3.md)**　新版神情姿態依角色及鏡位在人物段落組裝，沿用指定動作與原生穿搭來源。跨版本驗證涵蓋單人 13 款與雙人 11 款。新增寫法同步檢查 scripts/prompt_v3_matrix.mjs。

## 2026-12-17　分階段開發與 Git 提交

已授權 Commit 與 Push 的分階段任務，預設每階段驗證後獨立 Commit，整批回歸通過後一次 Push。推送前核對共用 main 全部待推送紀錄，推送後追蹤 CI 與適用的部署結果。GitHub Actions 機制維持不變。詳見 [共用提交規則](../AGENTS.md#phased-development-and-git-delivery)。

## 2026-12-14　Wardrobe v2.1

[背面分層與回填](specs/wardrobe-layering-v2.1.md)更新內搭遮擋、單雙肩露出及局部衣襬。保留完整選值、舊卡原文與獨立全身角色照。見[實際輸出](projects/wardrobe-v2.1/examples.md)和[驗收紀錄](projects/wardrobe-v2.1/progress.md)。產品提交 95fdfb35，實圖品質仍待外部驗證。

## 2026-12-13　Prompt Engine & Wardrobe Optimization v2.0

先看 [服裝、鏡位與回填規格](specs/prompt-engine-wardrobe-v2.md)、[模型輸入與送出前核對](specs/model-generation-preflight-v2.md) 及 [開發與驗收紀錄](projects/prompt-engine-v2/progress.md)。本輪整體驗收對應修正版本 `df73e44c`。後續規範同步只校正體態契約文字和測試。實際版本仍需核對目前分支、HEAD 與遠端。

- 「C 穿搭設定」與「E 攝影成像」依實際機位和各人的頭部、軀幹、骨盆判斷可見細節。側背面不強調正面拉鍊、門襟和扣環。近景不刪衣物。套裝自帶鞋襪時不再疊加自動抽選，手選只替換相應部位。獨立全身角色照保留完整有效造型。
- 既有 1,067 個目錄 ID、別名、歷史基準、七組輸出、收藏原文與儲存開關保留。純文字可回填有證據的鏡位和單品，畫面看不到的細節可能無法推回。需要完整選值請用結構化收藏或匯出檔。
- DLL_PIC Pro 顯示文字來源、模型、輸入方式及差異。參考人物須使用可帶圖的流程或改用工作台原文。排入及提交前都會核對。既有任務不自動換模型或重送。
- 版本已完成本機自動化、六區桌機／手機、模擬生成與收藏驗收。沒有付費推論、資料遷移或額外服務部署。文字一致性不代表實際圖像正確率。下方整合版本的工作區與儲存規則繼續適用。

## 2026-12-12　目前整合版本

產品基準 `f0ee1fff`。先看 [工作台、生成與收藏整合規格](specs/studio-integrated-upgrade-v1.md) 和 [實測結果與界線](reports/studio-upgrade-2026-12-12/acceptance.md)。每次開工仍需核對實際 checkout、main、HEAD、worktree 與未提交內容。

- 保留六區及七組輸出。預覽、複製及明確帶入圖像完整版含附加，收藏與快速生成取原始版本。角色匯入及場景導回 D 區提供套用前預告。影片可直接選擇圖片成果。
- 預設收藏拒絕裁切寫入，清空前核對範圍。逐卡 IndexedDB 與依 UID 同步已在主線實作，`VITE_SAVED_CARDS_V1` 預設關閉。沒有切換真實收藏，不可刪除既有切換標記或重放舊快照。
- 圖像及影片儲存採 v2，與收藏開關分開。代管權限預查及合作夥伴餘額快取修正在 `comfyCloudQuota` 原始碼，這一輪未部署 Firebase，Firestore 規則未變。先前的部署紀錄不能證明新功能已在線上。

### 既有專題及歷次更新

下列日期與工作目錄狀態依原紀錄保留。涉及本輪行為時以上方整合版本為準。

This is the short current-state briefing for new sessions. Read this first. Use `Docs/conversation_handoff.md` only when deeper history or rationale is needed.

Last updated: 2026-11-09


## 獨立裙裝的下身內搭（2026-11-10）

- 一般單人支援 31 款獨立裙裝的超低腰，30 款可手動選「雙手提起裙擺」。打摺褲裙限超低腰。澎裙連同既有襯裙提起，長裙收攏前側布料，窄裙與皮裙沿腿向上收起。裙款 ID、原文及既有五件內搭沿用目前來源。詳見[裙裝內搭規格](specs/skirt-underlayers-v1.md)。
- C 超低腰下一列、B 提裙手勢旁沿用內搭與色票。兩條件同選共用同一個值並優先顯示 B 欄位，內搭來源只組裝一次。手機自拍使用手部時暫停提裙，超低腰仍可獨立提供內搭。
- 編輯器保留合法的暫存內搭與顏色，收藏／Markdown／ZIP 只保存當次有效值。提裙僅手動選取，沿用自由手部與現有模式邊界。
- 前端 2,260／2,260、品質 928／928、lint／build／bundle、200 筆同 seed strict audit 通過。3,660 個裙款／內搭／景別案例、546 張合成卡及 870 筆修改前七輸出／選值／來源／RNG 比對通過。歷史 inverse 六項檢查保留舊 seals，另記錄本批五檔精確差異。
- 1440×1000／390×900 已操作 31 款裙裝、六個公開景別、色票並排、手機暫停、收藏套用重載與測試 ZIP 匯入，六工作區零新 console／page error 或頁面橫向溢位。畫面與紀錄在 `/Users/cooperfu/.codex/visualizations/2026/11/02/01a19c03-631a-76a2-a32b-1ff304a12047/skirt-underlayers-20261110/`。外部 Speed／Quality 出圖效果仍待使用者實測。

## 場景選單空間分類與七欄卡片（2026-11-09，使用者已驗收）

- Prompt 工作台 D「場景」選擇器按實際空間用途分為 18 類，另保留一般選項；室內房間 9 項置前，飯店、復古房間、女高生房間、臥室與和室集中。全部 156 個選項保留，瀏覽順序由 UI 專用清單維護。詳見 [場景介面規格](specs/page1-scene-editor-cards-v1.md)。
- 桌面每列七張，640px 以下三張、480px 以下兩張；卡片最小高度 89px、文字 11px，分類標題 12px／`#A3A3A3`／下間距 4px。長名稱完整換行；搜尋、已選標記、方向鍵與焦點回復保留。
- 此批只改選擇器呈現與瀏覽排序，不改場景名稱／ID、來源分類、引擎隨機池順序、Prompt、locks、收藏或匯入契約。其他 Session 的 Prompt／穿搭／研究修改維持原狀。
- 開發工作區 Node 22 完整測試 1727/1727、專項 17/17、lint／build／diff-check 通過；桌面 1440×1000、手機 390×900 與 320／480／481／640／641px 斷點檢查通過。5175 由其他工作目錄使用，本批以本專案 5176 驗證，截圖與紀錄在 `/private/tmp/vps-scene-seven-20261109/`。
- 以本分支已提交基準加本批程式建立獨立交付副本，排除其他 Session 的未提交修改後，Node 22 完整測試 1717/1717、lint／build 通過；與開發工作區的測試總數差異來自未納入本批的其他 Session 測試。
- **使用者已驗收，先前已完成限定 commit／push 交付（`4e3b4b38`）；本輪另明確授權合併 main 並部署。** 以遠端 main `6f90220b` 隔離整合，只帶入本批七個檔案，保留其他 Session 的修改與最新主線功能；沿現有 GitHub Pages 流程部署，不操作真實收藏或生成資料。

- 最新主線整合驗證：Node 22 前端 2244/2244、場景 17/17、lint／build；Node 24 Functions 137/137 與 lint；Python 60/60、catalog 工具 32/32、同步／歷史 registry／strict integrity／資產與 diff-check 通過。5177 隔離預覽的桌手機及斷點、搜尋／選取／鍵盤／停用狀態正常，無 console 警告／錯誤；證據在 `/private/tmp/vps-scene-main-20261109-evidence/`。瀏覽分類跟隨主線「森林步道」現名，原 ID 不變。合併與部署結果另行確認。

## 手機自拍道具與男友／閨蜜視角（本機，2026-11-08）

- B 道具提供「手機自拍」「手機鏡子自拍」，可配合 27 個一般站／坐／跪姿；自拍使用手部時暫停額外手勢，承重或固定手部姿勢保留選值並提示暫停。兩種手機僅手動選擇，不改原道具隨機池。
- E 環繞角度新增「男友／閨蜜視角」，景別與俯仰角度仍可獨立選擇；不強制人物靠向相機或改手部。移除可見「拍攝方式」。本人手機與他人拍攝同選時暫停手機；雙人、固定場景、觀察式抓拍沿原接管邊界。保留舊 ID、captureStyle 相容讀取、衝突選值、收藏原文與歷史基準。
- 完整前端 2,238／2,238、Prompt Quality 925／925、lint／build、Python 60／60、catalog 工具 32／32 通過。324 組手機姿勢景別案例、49 組既有行為七輸出比較及 200 筆同 seed strict audit 通過；audit 與修改前完全一致，0 blocking、24 既有 diagnostic。桌手機六工作區、手機／companion 暫停提示、收藏新增及套用驗證完成。
- 規格與驗證見[手機自拍道具 v1](specs/phone-selfie-props-v1.md)及[驗證紀錄](reports/phone-selfie-props-2026-11-08/README.md)。以 main `e43d7d5d` 的隔離副本完成驗證，再限定檔案交回目前 main 工作樹；保留其他 session 的 Saved Cards 未提交內容。尚未 commit／push／部署或外部付費出圖；文字與介面通過不代表圖像模型品質已驗收。

## 一般單人穿搭的手動內搭（本機工作區，2026-11-07）

- B 區新增兩個手動拉衣手勢，C 區支援超低腰、解扣及外褲褪至大腿三個條件；選取後才展開內搭。6 件上身與 5 件下身共用現行單品 ID，內搭可獨立配色。實作與還原規則見[手動內搭規格](specs/manual-wardrobe-underlayers-v1.md)。

## 戶外六個一般跪姿的場景表面（2026-11-09）

D 區「跪在哪裡」支援全部 71 個戶外場景。六個一般跪姿共用 112 個候選、14 種基本名詞，預設為「未指定」。場景名稱、動作、景別與收藏欄位沿用既有契約。選項順序與適用範圍見[戶外跪姿清單](specs/outdoor-kneeling-scenes-v1.md)。

固定案例驗證 6,720 組戶外接觸與景別組合，90 張合成收藏均可透過收藏、Markdown 與 ZIP 還原。前端測試 2,247 項、Prompt 品質測試 928 項通過，200 筆同種子嚴格稽核與修改前一致。桌面及手機已驗證選取、切換場景、套用收藏與重新整理。

## 室內六個一般跪姿的場景表面（2026-11-07）

- D 區沿既有單選樣式新增「跪在哪裡」，適用 83 室內場景及跪坐、分腿跪坐、前傾跪姿、直立端正跪姿、側坐跪姿、單膝前跨跪姿。104 個候選／11 個基本名詞，包含手動試用的沙發、閱讀桌、長椅、車廂椅子與走道；鏡面／CRT 棚用地板，12 無縫背景用地面，兩和室用榻榻米。場景原文、catalog 及原動作／手部／隨機資格保持。
- 可選 `indoorKneelId` 保存有效值，沿收藏／Markdown v1／ZIP 契約還原；失效回未指定並提示，不改 storage key、格式版本或原空鎖預設。分腿跪坐的膝／臀同步對應表面；第七組保留完整接觸，其餘輸出沿原投影，全身角色照維持自然站姿。
- 前端 2,213／2,213、品質 919／919、lint／build／bundle、同 seed strict audit 通過；本機大型套件因並行資源競爭曾觸發既有子程序逾時，降低並行度 2 後依序完整重跑，沒有改基準／逾時門檻或略過案例。6,240 有效選項 × 景別比較、17,220 保護樣本、1,686 原六輸出及 104 代表＋500 隨機七輸出通過。76 合成卡、桌手機六工作區、11 表面 ZIP 匯入／套用／重載完成。
- 交付前整合遠端 `eedbade2`，保留其他 session 的 DLL 歷史／分頁縮圖與圖片 HTTPS 修正，並在整合後版本重跑完整驗證。
- [規格](specs/indoor-kneeling-v1.md)、[83 場景清單](specs/indoor-kneeling-scenes-v1.md)、[驗收](reports/indoor-kneeling-2026-11-07/README.md)。三固定手部跪姿、戶外及其他接管模式維持原責任；家具實際出圖效果未做 Grok Speed／Quality 驗收。其他 session 的 Saved Cards 未提交內容保持。

## 戶外背部／側肩倚靠（2026-11-06）

- D 區沿用「靠在哪裡」，將既有兩個指定動作擴充至核准的 71 個戶外選單場景。新增基本名詞樹幹、岩壁、販賣機、車廂，沿用牆面、柱子、門框、欄杆、直桿；依背部／側肩各自適用清單呈現，七個場景都只有未指定。場景原文及室內倚靠、室內外坐姿保持。
- 沿用可選欄位 `indoorLeanId` 與收藏／Markdown／ZIP 契約，有效值跨場景／動作／室內外保留，失效回未指定。Grok Imagine 保留完整接觸，其餘輸出仍依原投影；欄杆只支撐下背，全身角色照維持自然站姿。兩動作仍為 pending、手動可選，不加入隨機池。
- 完整測試 2,202／2,202、Prompt Quality 909／909、lint／build／bundle 與同 seed strict audit 通過。1,686 原六輸出、14,310 室內倚靠／戶外坐姿保護樣本及 104 代表＋500 隨機七輸出均不變；室內坐姿原 18,480 樣本封存保持。桌手機六工作區、六公開景別及四物件 ZIP 還原通過。
- [規格](specs/outdoor-leaning-v1.md)、[71 場景清單](specs/outdoor-leaning-scenes-v1.md)、[驗收](reports/outdoor-leaning-2026-11-06/README.md)。保留其他 session 的 Saved Cards 未提交內容；外部 Grok Speed／Quality 生圖驗收仍未進行，文字／相容／介面驗收不等於模型效果驗收。

## 戶外坐姿支撐（2026-11-06）

- D 區沿用「坐在哪裡」，新增 71 個戶外選單場景（含草地、樹下草地、沙灘海岸線三個專屬場景），依現有 14 個坐姿提供有效選項。增加地面、草地、沙地、石頭、矮牆、躺椅、平台邊／平台上；原正式目錄、83 室內場景與倚靠規則保持。
- 沿用可選欄位 `indoorSeatId` 與收藏／Markdown／ZIP 格式，跨室內外保留有效值、清除失效值。四個固定坐地動作只在明確選定場景時使用審閱過的表面詞，不改手腳與承重；第七組保留完整姿勢，其餘輸出沿用原投影，全身角色照維持自然站姿。
- [規格](specs/outdoor-seating-v1.md)、[71 場景清單](specs/outdoor-seating-scenes-v1.md)及[驗收紀錄](reports/outdoor-seating-2026-11-06/README.md)。文字、選項與相容驗收不代表外部模型出圖效果；未進行付費生成。其他 session 的未提交工作保持。

## 一般單人室內站姿倚靠（2026-11-06）

- B 區站姿新增「背部倚靠」「側肩倚靠」，D 區一般場景下提供「靠在哪裡」單選。83 個室內場景採已核准的基本名詞清單；13 個攝影棚只有牆面，CRT 攝影棚只有電視牆，白色床鋪與生活感日式榻榻米房間只有未指定。場景原文與坐姿流程保持。
- 未指定時只寫軀幹方向，不抽選物件；有效選值可由收藏、Markdown、ZIP 還原。第七組保留完整接觸，其他輸出依原姿勢投影，全身角色照不帶物件。兩筆動作手動可選，標示未驗收，不加入隨機池。
- [規格](specs/indoor-leaning-v1.md)、[83 場景清單](specs/indoor-leaning-scenes-v1.md)與[驗收](reports/indoor-leaning-2026-11-06/README.md)。文字、選項、保存與介面驗收不等於外部模型出圖驗收；未進行付費生圖。其他 session 的 Saved Cards 未提交工作保持。

## 一般單人室內坐姿支撐（2026-11-05）

- D 區一般場景的「坐在哪裡」依所選室內地點與 B 區指定坐姿提供單選。首版 83 個地點、10 個可換坐具動作與 4 個固定地面動作；區分床邊／床上，在兩個和室以榻榻米表示地板。場景原文與舊 poseAnchorId 各自沿用原契約。
- Grok Imagine 保留完整坐姿；其他輸出依原姿勢投影與全身角色照契約呈現。有效選值可由收藏、Markdown 與 ZIP 帶回；舊卡缺少坐具時視為未指定。
- [規格](specs/indoor-seating-v1.md)與[驗收紀錄](reports/indoor-seating-2026-11-05/README.md)包含相容表、固定案例及桌面／手機畫面。尚未進行外部模型生圖驗收。

## 六組構圖景別整合版：交付授權（2026-11-04）

- 使用者已驗收本機整合成果，授權限定 commit／push 至 `codex/framing-wardrobe-integration`，接著進行合併前審查；不合併 main、不部署。下方「未提交」文字保留為驗收當時紀錄，遠端交付結果另於 session 回報。

## 六組構圖景別：最新 main 隔離整合（2026-11-04，本機驗收通過）

- 以 main `8cfeac42` 建立 `codex/framing-wardrobe-integration`，納入原交付分支 `7812e17d` 的功能與證據，解決七處衝突，保留 main 現行功能與所有原始凍結基準。舊分支與共享工作區保持原狀。
- 修正閉合外套下洋裝上半部配色漏出、手勢測試的整份文字誤判，以及精確歷史回放的整合邊界；輸出契約 1.64.0。
- 完整測試 2,112/2,112、Prompt Quality 864/864、lint、build、36 案／216 輸出固定比對通過；200 案同 seed strict audit 前後 0 blocking，診斷 18→17。5175 桌面／手機六工作區與六景別六輸出、全無、收藏套用、複製及 DLL 比例驗收完成。重載僅觀察到近景左右留白重抽，穿搭不變。
- 詳見 [整合驗收與限制](reports/framing-wardrobe-integration-2026-11-04/README.md)。本批未 stage／commit／push，未合併 main、未部署、未付費生成；下方 1,719／763 等數字屬原交付分支的歷史驗收，不代表本整合版。

## 六組構圖景別穿搭保留（2026-11-04，收斂版驗收）

- 六個公開景別不再因裁切刪除有效服裝與配件；明確全無不補替代內容。四主輸出、胸上與全身衍生保持各自結構與比例，套裝／角色卡層／閉合外套優先權不變。
- 程式提交 `f3a67496`，獨立分支 `codex/framing-wardrobe-retention`；完整測試 1,719/1,719、Prompt Quality 763/763、lint／build 與同 seed strict audit 通過（0 阻擋、22 既有診斷）。兩輪 5175 桌面／手機瀏覽器驗收涵蓋六景別六輸出、全無、角色卡、複製、收藏及 DLL 來源。
- 使用者確認本次以 Prompt 保留、結構與相容契約作驗收門檻，外部模型出圖僅為補充觀察。詳見 [收斂版驗收](reports/framing-wardrobe-acceptance-2026-11-04/closure.md) 及 [規格](specs/framing-wardrobe-retention-v1.md)。下文舊 Close-Up Mode 裁切服裝規則為歷史，六公開景別以本規格為準。
- 使用者已授權將驗收文件與補充瀏覽器證據提交／推送至同一獨立分支；不合併或部署。共享專案的其他 session 修改保留。

## Saved Cards 持久化 B：隔離實作與演練（2026-11-02）

- 依使用者授權完成測試專用 repository、原始快照與暫存遷移、衝突選擇、多分頁協調、恢復包及隔離回退演練；[B 規格](specs/saved-cards-persistence-b-v1.md)、[驗收](reports/saved-cards-persistence-b-2026-11-02/README.md)。
- 僅測試 prefix 的資料庫與專用 origin；不接正式工作台或私人收藏。模擬 quota／中斷與實際 IndexedDB abort、blocked、跨分頁事件分別記錄；真實裝置配額未耗盡。
- 使用者已驗收隔離成果並授權交付；C／D、正式來源切換、真實帳號或私人資料操作均未進入。其他未提交內容及歷史基準保持。

## Saved Cards ZIP Unicode 原文保護（2026-11-01，使用者驗收通過、已授權交付）

- ZIP 文字內容先完整編碼 UTF-8，避免分段拆開 emoji；備份 JSON、Markdown 與 manifest 均涵蓋。舊收藏、資料格式與 backup-only 語意保持。
- [規格](specs/saved-cards-zip-unicode-v1.md)、[驗收](reports/saved-cards-zip-unicode-2026-11-01/README.md)。A 封存的舊缺口與歷史回放不重錄；本批不等於 SC-P13／P14 整體完成。
- 使用者已驗收通過並授權限定提交／推送；CI 與部署於交付後確認。Saved Cards B～D、私人收藏及其他暫緩項目不併入。

## 現行規範一致性與舊入口整理（2026-11-01，使用者驗收通過、已授權交付）

- handoff 標為歷史交接；Prompt 總指南修正全身角色照保留體態，目錄規格更新六工作區，Saved Cards A 主規格與附件補交付狀態，前端 README 指向現行來源。
- 舊進度摘要、三份角色文件與早期分析原文逐位元保留在 [歸檔](archive/2026-11-01-legacy-entry/README.md)，原位置改為導引，保持舊路徑可到達。歷史報告與基準不重寫。
- 本次限文件，未修改產品／資料／收藏；Saved Cards B、PAGE2 舊匯入、J12、P5b 未進入。使用者已驗收並授權限定提交／推送；CI 與部署於交付後核對。

## 新 session 入口與新增內容指南收尾（2026-11-01，本機文件驗收通過、已授權交付）

- 對齊 main `eef77871e840459efce50b51e198c90108bcfad4`；新 session 先核對實際工作目錄／分支／HEAD／差異，再依 AGENTS → 本文件 → [session 導引](session_onboarding.md) → 領域指南／專屬規格閱讀。舊 worktree 不會自動取得 main 新文件，不擅自切換或覆寫。
- 一般單品、人物目錄、地點／光學走 catalog JSON；指定動作走 specifiedActions，手勢／頭部、角色身份／共用穿搭、固定場景與 PAGE3 各循實際來源。人物指南不再把新姿勢導向退役 Pose Composer；舊矩陣與 specified-actions v1／v2 加歷史效力標示。
- 四份編寫指南、README、catalog 操作及六工作區驗收清單同步現行入口；八份生成物、ID／alias、可信任基準與歷史證據保護分開說明。現行專屬 Prompt 契約優先於舊日期範例，不因本次文件整理改變產品行為。
- [決策](decisions/2026-11-01-session-authoring-entry.md)及[文件驗收](reports/session-authoring-entry-2026-11-01/README.md)。只改文件與證據，未修改資料、程式、UI、收藏、歷史基準或 CI，未 stage／commit／push；瀏覽器與模型驗收限制保持。Saved Cards B、PAGE2 舊匯入、J12、P5b 不開工。

本批使用者已授權限定 commit／push；原始本機驗收報告與決策中的「待驗收／未提交」保留當時快照，由此狀態承接。CI／部署於交付後另行核對；後續文件完整性與移除候選僅分析，不刪除文件。

## Saved Cards 持久化 A：驗收與交付授權（2026-11-01）

- 使用者已驗收 A 階段，授權只提交並推送本次規格、合成資料、相容契約、基準、工具與證據；CI 與網站部署於交付後核對。B～D 未開始，ZIP Unicode 缺口仍未修復。
- 以下 A 本機報告及原始雜湊保留驗收前快照，不重錄歷史證據；本次狀態承接與可還原比對見[交付授權紀錄](reports/saved-cards-persistence-a-2026-11-01/delivery-authorization.json)。既有收藏與其他未提交內容保持。

## Saved Cards 持久化 v1：A 階段（2026-11-01，本機驗收通過、待使用者驗收）

- 對齊遠端／本機 main `60c46d39ef0524c9b641c771e6319fb5d4b2e091`，依使用者授權完成 A 的隔離資料、相容契約及基準；[主規格](specs/saved-cards-persistence-v1.md)、[A 附件](specs/saved-cards-persistence-a-v1.md)、[決策](decisions/2026-11-01-saved-cards-persistence-v1.md)、[驗收](reports/saved-cards-persistence-a-2026-11-01/README.md)。
- 12 筆格式 fixtures、14 組儲存來源、4 個容量配方、15 組後續驗收情境；十九項工具測試與七十六項既有相容測試通過，來源／原文／歷史基準受保護。工具僅使用合成資料與記憶體替身。
- 現行容量裁切、讀取失敗當空清單等已封存；另重現大型 ZIP 原始備份的 emoji 分段缺口，尚未修復，正式切換前須另行授權處理。A 的現況重現通過不等於新持久化或全部 ZIP 原文驗收通過。
- B 本機遷移、C 同步整合、D 完整驗收發布均未開始；SC-P01～15 產品驗收仍 prepared-not-executed。未修改產品／資料／CI，未讀寫既有收藏、不付費生成、不 stage／commit／push。保留其他未提交內容及歷史基準，PAGE2 舊匯入、J12、P5b 繼續暫緩。

## 資料庫本輪完成與 DLL 使用狀態（2026-10-31）

- 資料庫與 Prompt 整理的本輪核准範圍已完成交付：目錄架構 A～E、Phase 4 A1～A7、PAGE2 成年身份、B3、C1～C7。保留決策不算未完成修正，亦不表示所有模式／生成效果均已逐筆驗證。
- 使用者確認 DLL 現行日常使用大致正常，同意更新紀錄，不再因歷史文件寫有「未實測／待驗收」而安排全面補驗或重新付費生成。部署、提交、成果、下載與費用仍各有自己的證據界線。
- 現行入口：[使用回饋、前輪唯讀盤點與未確認事項](decisions/2026-10-31-dll-usage-status.md)。少數 OpenAI／影片歷史任務、逐筆費用及特殊情境保留註記；有追回成果、查帳需求或具體症狀時再處理，不影響資料庫本輪結案。
- PAGE2 舊匯入、J12、P5b 繼續暫緩，艾爾莎隨機維持現況。新內容／跨模式擴充另行決策。以下原始驗收段落與報告保持；本批文件已驗收並獲授權限定提交／推送，CI 與網站部署於交付後核對。不重新執行產品驗收、付費生成、Firebase 部署或任務操作。

## C 類整體結案盤點（2026-10-31，使用者驗收通過、已授權交付）

- 以 main `d648959303af0c048fa492f354f2fbac1b94adb2` 核對原分析 §4.C 的內容品質 C1～C7；與同報告獨立複核編號、目錄 A～E、Phase 4 A1～A7 分開。七項本輪核准處置均已交付，16 筆提交各自的四項 CI／Pages 作業成功；本次只是文件整合；使用者已驗收通過並授權限定提交／推送本批文件與證據，自己的 CI／部署於交付時另行核對。
- 現行入口：[C 類結案總表](specs/c-class-closeout-v1.md)、[範圍決策](decisions/2026-10-31-c-class-closeout.md)、[文件驗收與逐批交付](reports/c-class-closeout-2026-10-31/README.md)。原規格與原始報告保留當時正文；以下 C1～C7 舊段落的「未開始／未提交／待審」由新總表接續，其他專案段落本批不重新判定。
- C1 完成既有身份文字與相容補強，實際生圖辨識未驗證；C2 的22偏短／28偏長已有保留決定，不能把28筆寫成逐筆語意驗收；C3／C4 完成核准說明、隱藏及中文名稱範圍；C5 完成用途文件與保留決策；C6 完成盤點／唯讀量測；C7 完成一般 PAGE1 單人預設目錄的核准配對規則。各批原生 popup、未生圖及模式排除限制保持。
- 艾爾莎隨機維持現況，PAGE2 舊匯入、J12、P5b 暫緩。C6 擴充、C3 自由支撐／legacy搬移、C7其他模式屬另行決策；沒有自動開工的下一批。沒有新使用需求時，可結束本輪 C 類整理。
- 本批只新增總表、決策與文件證據，並在七個主要規格增加現行導引；資料、程式、ID、收藏、CI設定與3,333份既有歷史報告保持。文件檢查不冒充重跑前端、歷史回放、瀏覽器或模型驗收。

## C6 盤點文件、保留理由與唯讀量測工具（2026-10-31，本機驗收通過、已授權交付）

- 對齊 main `bfa5311d13d738bfb42051f69dc656880d08b6e9`；本批只新增盤點、保留決策及離線診斷工具，不改資料、Prompt、ID、UI、收藏或抽樣。C1 為先前交付，本批不重記其驗收。
- 分開正式目錄、來源推導的 UI 可選數及固定情境抽樣：54 指定動作、154 地點、36 環境光、33 角色；Wardrobe 539 列／516 非全無／23 全無（更正前次人工分析的 518，正式資料未刪減）。套裝 59 與連身 24、條件式躺姿、退役外套及詞彙診斷另記。
- 八情境每輪 6,500 次、兩輪 JSON 逐位元相同；聚焦 7、既有目錄工具 32、唯讀 sync／strict 通過。581 產品／知識庫檔及 3,319 既有歷史報告保持，其他工作目錄未提交內容保持。工具只輸出 stdout，來源 UI 版本漂移即拒絕沿用；詳見本批最終保護證據。
- 見[規格](specs/c6-distribution-inventory-v1.md)、[保留決策](decisions/2026-10-31-c6-retention.md)、[驗收與量測](reports/c6-distribution-2026-10-31/README.md)。自然／季節場景、穿搭與新角色只是另行決策候選，未授權擴充或調整權重；不以有限抽樣宣告不可達。
- 本批沒有產品／UI 變更，未新增瀏覽器或模型驗收；原生 popup 與 C1 未生圖限制保留。艾爾莎隨機政策保持，PAGE2 舊匯入、J12、P5b 暫緩；Cooper 已授權限定提交／推送本批文件、工具、測試及驗收證據；CI 與部署於交付時另行核對，原始本機驗收快照保持。

## C1 第一批：Natsuki／Miku 身份錨點補強（2026-10-31，本機驗收通過、已授權交付）

- 對齊 main `de1433351605d140d618e4e9ab81a9566733bc10`；Natsuki 第一錨點補既有收窄下顎，Miku 第二錨點補稍寬眼距與下眼瞼形態。只改兩個片段，33卡的完整五官／膚質、四錨點結構、ID、legacy身份、圖片、穿搭來源與renderer保持。
- 修改前封存PAGE1 1,004組、PAGE2 219組；僅192／126組出現核准替換，選值與RNG次數保持。10筆舊收藏原文、Markdown／ZIP及PAGE1還原通過；現行33卡／134穿搭圖層與PAGE2逐輸出四錨點護欄通過。
- 聚焦14、前端2,089／品質853／Python59／目錄工具32／Functions119，lint／build／bundle／strict／sync／207資產與完整歷史鏈通過。同seed200筆與修改前逐位元一致、0 blocker。桌手機各38項流程、14卡ZIP與六工作區通過，無新增錯誤／頁面溢出。
- 見[規格](specs/c1-character-identity-v1.md)、[決策](decisions/2026-10-31-c1-character-identity.md)與[驗收](reports/c1-character-identity-2026-10-31/README.md)。3,168份既有歷史報告及其他20個工作目錄／140份未提交檔保持；只於隔離副本接回歷史測試，未重錄舊基準。Cooper已授權只提交／推送本批；CI與部署於交付時另行核對。原始驗收快照及瀏覽器限制保持。
- 本批完成身份文字與相容護欄，不宣稱已證明生圖辨識改善；原生popup及未生圖限制保留。2026-10-11盤點「幾乎同一張臉」只作歷史文字判斷，現行判定見本批規格。C6另批，PAGE2舊匯入、J12、P5b繼續暫緩，艾爾莎隨機政策保持。

## C7 季節與風格配對、整合盤點（2026-10-31，使用者驗收通過）

- C7 第二批已交付 main `b5f035003a48f9dae848b91b27eeccb296a37b3e`；[CI 與部署](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/41164989213)四項作業全部成功，正式站桌手機六工作區 12 項 smoke 通過。
- Cooper 已確認本輪包含剩餘「季節衝突＋風格內建光線／快門」實作，再整合驗收。新批以 b5f03500 凍結，限一般 PAGE1 單人／預設目錄，手動優先。舊收藏原文、正式 catalog、ID、renderer、艾爾莎隨機可達性政策及排除模式保持。
- [規格](specs/c7-capture-pairing-v1.md)；3,936 組修改前基準與季節／整合獨立預期已封存，季節 170、整合 320 組改選符合預期；2,200 手動、276 排除案例保持。三批聚焦17、前端2083／品質853／Python59、lint／build／bundle／strict／sync／207資產與完整歷史鏈通過；1160組整合抽樣、12組快取往返通過。桌手機各36次隨機、40卡ZIP、舊卡還原及六工作區12項檢查通過，未生圖與原生popup限制保留。見[驗收](reports/c7-capture-pairing-2026-10-31/README.md)與[C7盤點](specs/c7-status-inventory-2026-10-31.md)。Cooper已驗收通過並授權只提交／推送本批程式、文件、基準、回歸、歷史回放與驗收證據，CI及部署於交付時核對。原始驗收快照與瀏覽器限制保持；C1／C6未開工，PAGE2 舊匯入、J12、P5b 暫緩。

## C7 第二批：黑白／彩色隨機配對（2026-10-31，使用者驗收通過）

- 對齊最新main `591cc0575ab87582540662236b4230fadfea16bf`，僅一般PAGE1單人／預設目錄。手動值優先，雙隨機維持風格先選，精確審閱來源避免黑白／彩色相反配對；全無、open、未知ID退路及排除模式保持。
- 修改前2482組基準含702手動配對，獨立預期593組改選；RNG呼叫數、其他人物／穿搭／場景選值及全身角色照保持。正式目錄、ID／alias／semantic、renderer與舊收藏原文不變。
- 2482固定組、112補驗、聚焦13、前端2077／品質853／Python59、lint／build／bundle／sync／strict／207資產及完整歷史鏈通過；原277組適用隨機衝突降為0。200筆同seed稽核仍0 blocker，17份Prompt的18個既有診斷保持。
- 桌手機各40次隨機、手動衝突、全無、舊卡還原／各43卡ZIP及六工作區12項檢查通過。各6次下拉使用change fallback，原生popup滑鼠與未生圖限制保留。原4552份非本批追蹤檔／2892歷史報告、其他20工作目錄／140未提交檔保持。
- 見[規格](specs/c7-color-pairing-v1.md)、[決策](decisions/2026-10-31-c7-color-pairing.md)與[驗收](reports/c7-color-pairing-2026-10-31/README.md)。Cooper已授權只提交並推送本批內容，CI及部署於交付時核對；之後進行整合驗收與C7盤點。其他模式與C7項目另批，艾爾莎場所／隨機可達性政策保持，PAGE2舊匯入／J12／P5b暫緩；第一批原生popup與未生圖限制保持。
- C7第一批 `591cc057` 的CI／部署已全數通過：[交付紀錄](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/41154129093)。該結果不代表本批CI／部署。

## C7 第一批：夜間派對隨機環境光（2026-10-31，使用者驗收通過）

- 對齊main `0cf5d7650ffe8be606c9ddb165809c6b826d2669`；只限一般PAGE1單人、預設目錄、夜間家庭派對及未鎖定環境光，排除六款明確日光／餘光。UI16項、手動日光／全無、其他場景及雙人／固定構圖／角色卡／特殊主體／抓拍／匯入／躺姿／自訂library保持；艾爾莎隨機規則不改。
- 886組固定基準對照通過，僅99組符合獨立預期的隨機改選；另90組隨機人物光／手動艾爾莎補驗、前端2071／品質853／聚焦9／Python59、lint／build／正式bundle／strict／sync／207資產及完整歷史鏈通過。同seed200筆稽核與修改前完全相同，0 blocker、17筆既有診斷保持。
- 桌手機各六手動光、全無、10次隨機與舊卡還原通過，六工作區12項smoke通過。窗邊日光與隨機下拉仍使用change fallback，原生popup滑鼠驗收限制保留；未生圖。原4433份非本批追蹤檔及2781份歷史報告、其他20工作目錄／140未提交檔保持。
- 見[規格](specs/c7-night-party-lighting-v1.md)、[決策](decisions/2026-10-31-c7-night-lighting.md)、[驗收](reports/c7-night-lighting-2026-10-31/README.md)。Cooper已驗收通過並授權只提交／推送本批程式、文件、基準、回歸、必要歷史銜接與證據；CI及部署於交付時核對。原生下拉及未生圖限制保持。C7黑白／彩色、季節與攝影風格等仍另批處理。其他C類、PAGE2舊匯入、J12及P5b未併入。

## C5 用途清單與文件修正（2026-10-31，使用者驗收通過）

- 核對main `e5f8fd4b30bbf686a5644cebdede16c6b80227aa`；本批只修改文件。艾爾莎手動仍可用，一般154筆非全無場景隨機篩選無符合項，依使用者要求維持現況。七類bias無預設風格生產者，但完整自訂資料庫仍可使條件生效，保留。
- Negative 19筆沒有現行webapp控制／renderer消費者，但保留目錄ID、快照及舊工具用途。自訂library沒有正式PAGE1管理UI，工具／測試／歷史回放介面仍有用途；README已對齊這些界線與catalog JSON正式來源。
- 見[用途清單](specs/c5-usage-retention-v1.md)、[決策](decisions/2026-10-31-c5-usage-retention.md)及[文件驗收](reports/c5-usage-retention-2026-10-31/README.md)。資料、程式、Prompt、歷史基準及其他未提交內容保持；使用者已授權本批限定commit／push，CI與部署於交付時核對。此批不宣稱修復可達性或完成全儲存庫死碼清理。PAGE2舊匯入、J12、P5b繼續暫緩，其他C類未併入。
- 前批C2 `e5f8fd4b`的[CI與部署](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/41092448342)已完成且全部通過；這是C2交付證據，非本批C5驗收。

## C2 文件與清單收尾（2026-10-31，本輪內容處置結案）

- 對照main `515827da138a0c0d3fe652888d9b03a6b5a9c5a6`。使用者確認22筆偏短與28筆偏長全部保留；22筆已有逐筆文字分析，28筆依使用需求保留，未另做逐筆語意審查或生圖驗證。先前三筆襪類補強不實施。
- 70筆偏長＝35筆既有例外＋7筆已審閱（5套裝、2腰鍊）＋28筆使用者保留；診斷under22／over70／within685／unclassified81與38筆例外保持。字數提示不要求歸零。
- 前批 `scripts/lib/c2ClosureInventory.json` 保留為歷史快照；現行50筆處置見[結案清單](reports/c2-closeout-2026-10-31/retention-decisions.json)。前批「50筆待審」不再是現行待辦，但不改寫原測試、回放或報告。
- 見[結案規格](specs/c2-closeout-v1.md)與[文件驗收](reports/c2-closeout-2026-10-31/README.md)。本批只改文件，保留資料、程式、ID、alias、收藏與歷史證據；使用者已授權本批限定commit／push，CI與部署於交付時另行核對；未重跑瀏覽器或生圖，既有操作與影像品質限制保持。C5等其他C類未開始；PAGE2舊匯入、J12、P5b繼續暫緩。

## C2 成像診斷分類與結案盤點（2026-10-31，使用者驗收通過）

- 基準main `2fa8fe65226903141597ab74b044a0102a6f8ca7`；只新增catalog rendering的10–24詞診斷規則。25筆15–24詞原文保持，within660→685／unclassified106→81；under22、over70與38筆例外不變。
- 修正攝影指南：現行filmId為25筆成像加全無，八個舊相機profile只保留相容，兩條舊鎖值路徑與既有filmId優先權保持。沒有產品資料、英文、ID、metadata、排序、alias、renderer或UI變更。
- 前端2066／Python59／聚焦9、原644組比較及90組模式回放、lint、唯讀sync（1050 ID／8生成物）通過。4401份既有檔案逐位元保持，含2765份歷史報告；其他20工作目錄／140未提交檔保持。必要歷史銜接保留舊測試正文與25筆未分類斷言，不重錄舊基準。
- 結案盤點修正先前估計：173筆剩餘診斷分成38筆已具例外、7筆已批次審閱、78筆一般未分類修飾及50筆待審候選（28 over／22 under）。加上三筆例外穿法共81筆未分類。50筆尚無本輪逐筆語意審閱依據，不能宣稱全目錄C2已結案；使用者指定50筆另批處理，先不進入C5。
- 見[規格與清單](specs/c2-rendering-classification-v1.md)、[決策](decisions/2026-10-30-c2-rendering-classification.md)、[驗收](reports/c2-rendering-classification-2026-10-30/README.md)。本批無產品差異，未重跑build／瀏覽器／生圖，前批原生下拉及影像品質限制保留。Cooper已驗收並授權本批限定提交／推送，CI與部署於交付時核對；其他C類、PAGE2舊匯入、J12、P5b未併入。

## C2 場景／光學：三筆微調與29筆保留理由（2026-10-30，使用者驗收通過）

- 基準main `dabef0172ddf35c569632956c5bd7fed3e8c2c8b`；重散景19→16詞、Lens Flare19→18詞、道頓堀31→28詞，各追加完整舊英文alias。29筆長來源中道頓堀微調、28筆整筆保留；必要例外由10增至38，分類區間與25筆相機／底片未分類保持。
- 只為光學與城市場景補既有alias的schema／field_mapping宣告；ID、中文、semantic、隱藏折射、排序、renderer與舊收藏公開原文保持。644組固定基準及90組固定構圖／角色卡補測僅出現核准文字替換。
- 前端2064／品質853／Python55／目錄工具32、lint／build／strict／同步／207資產與正式bundle初始化通過。同seed200筆報告位元組完全相同、0 blocker。原套裝／腰鍊／C3／C4／B3／PAGE2／Phase4／A2／A1／A5完整歷史鏈通過；2647份原報告／registry／核心renderer、其他20工作目錄／140未提交檔保持。
- 桌手機三筆選值與舊卡還原、六工作區12項檢查通過；重散景兩尺寸均用程式化change fallback，原生popup滑鼠操作未完成，限制紀錄保留。未生圖、不宣稱影像品質等價。見[規格](specs/c2-scene-optics-v1.md)、[決策](decisions/2026-10-30-c2-scene-optics.md)、[驗收報告](reports/c2-scene-optics-2026-10-30/README.md)。Cooper已驗收並授權本批限定提交／推送；CI與部署於交付時核對。相機／底片未分類、其他C類、PAGE2舊匯入、J12與P5b未併入。

## C2 套裝尾句：一筆微調、19筆保留（2026-10-30，使用者驗收通過）

- 對照main `043418f9c169e2e5848d23aaae15c1a32e34588f` 審閱20筆；泳裝度假尾句只刪重複swimwear，18→17詞，追加完整舊英文alias。19筆原樣保留；皮革corset與包臀裙skirt因既有近景投影責任保留，不擴修renderer。
- 1440組固定基準、舊英文／Markdown／結構化A／B與公開原文、前端2059／品質853／Python52／目錄工具32、lint／build／strict／sync／207資產通過。完整C2腰鍊／C3／C4／B3／PAGE2／Phase4／A2／A1／A5歷史鏈通過，2535原封存／registry／renderer檔保持；其他20工作目錄／140未提交檔保持。
- 桌手機各20筆圖片面板實際點選、儲存還原與六工作區12項smoke通過；本批無選值fallback，前批原生下拉限制紀錄保留。未生圖，不宣稱影像品質等價。見[規格](specs/c2-outfit-tails-v1.md)、[決策](decisions/2026-10-30-c2-outfit-tails.md)、[驗收報告](reports/c2-outfit-tails-2026-10-30/README.md)。Cooper已驗收並授權本批限定提交／推送；CI與部署於交付時核對。場景／光學、其他C類、PAGE2舊匯入、J12及P5b未併入。

## C2 腰鍊：兩筆微調、三筆保留（2026-10-30，本機驗收通過）

- 雙層銀鏈水晶29→27詞、金色細鏈鑽石25→22詞；另外三筆整筆保留並補必要結構理由與來源指紋。新增兩筆完整舊英文 alias，腰部診斷6–16詞；五筆仍為over，不強制壓字數。
- 450組固定來源對照，舊英文／Markdown與結構化收藏、A／B、配色與可見腰部案例通過。前端2,055／品質853／Python52／目錄工具32，lint／build／strict／sync／207資產、桌手機五筆流程與六工作區通過；2,406份歷史報告／registry／核心renderer保持。
- C3／C4／B3／PAGE2／Phase 4／A2／A1／A5完整歷史鏈通過；限定暫存背景反轉處理既有GPT Image 2／Pika全檔保護差異，正式DLL不改。保留原生下拉fallback限制，未聲稱模型影像品質驗收。見 [規格](specs/c2-waist-wording-v1.md)、[決策](decisions/2026-10-30-c2-waist.md)、[報告](reports/c2-waist-2026-10-30/README.md)。Cooper已驗收並授權限定提交／推送；CI與部署於交付時核對。其他C類、PAGE2舊匯入、J12、P5b不併入。

## C2 第一批：編寫長度政策與唯讀診斷（2026-10-30）

- 統一 catalog.en 計詞與分類責任，七筆例外綁定ID／英文指紋／規格；超長只診斷，失效例外阻擋。未分類不自動補規則。公開英文與產品功能不變，五筆腰鍊文字精簡另批。
- [規格](specs/c2-authoring-length-policy-v1.md)、[決策](decisions/2026-10-30-c2-authoring-lengths.md)、[驗收](reports/c2-authoring-lengths-2026-10-30/README.md)。本機驗收通過（Python51／唯讀sync／來源保護）；Cooper已驗收並授權限定提交／推送，CI與部署於交付時確認；其他C類、PAGE2舊匯入、J12、P5b排除。

## C3 現行姿勢說明與隱藏標記（2026-10-30，本機驗收通過）

- 現行 54 動作已有說明，新增完整性護欄；六筆全基底隱藏相容選項只補 uiHidden，不改英文、ID、舊鎖值或收藏原文。
- 624 組固定前後案例通過；前端2,049／品質853、聚焦24、最後狀態護欄5、lint／build／strict／sync／43 Python／207資產與桌手機六工作區通過。歷史鏈採限定隔離反轉，不重錄封存。見 [規格](specs/c3-pose-description-visibility-v1.md)、[決策](decisions/2026-10-30-c3-pose-guards.md)、[驗收](reports/c3-pose-guards-2026-10-30/README.md)。Cooper 已驗收並授權本批限定提交／推送；CI 與部署於交付時確認。其他 C 類、PAGE2 舊匯入、J12、P5b 排除。

## DLL：GPT Image 2 文字生圖（本機實作，尚未部署）

- 新增 OpenAI GPT Image 2 文字生圖、低／中／高畫質、1K／2K、1／2 張依序生成與 Firebase Secret 後端；詳見 [規格](specs/openai-gpt-image-2-v1.md)。
- 同一請求重複提交有 Firestore 保護；同步 API 失去回應時可能無法取回圖片，需核對用量，不自動重送。實際模型權限、圖片、扣額與下載尚待部署與授權驗收。


## C4 第三批用字與收尾（2026-10-29，本機驗收通過）

- 四名稱／兩說明統一項鍊與腰鍊；必要的兩映射 targetZh、一圖片 manifest name 及兩個舊 jewelry 新名稱辨識同步。英文、ID、舊鍵／舊收藏原文與歷史基準保持。
- 216 組生成／1,098 組舊還原、前端 2,037／品質 853、Python 43／目錄 32、lint／build／strict／同步／207 資產通過；同 seed audit 前後一致。C4 原列管範圍實作收尾，待使用者驗收與授權交付。
- [規格](specs/c4-jewelry-display-labels-v1.md)、[C4 收尾決策](decisions/2026-10-29-c4-closure.md)、[驗收](reports/c4-jewelry-labels-2026-10-29/README.md)。未 stage／commit／push；原生選單驗收限制保留。其他 C 類、PAGE2 舊匯入、J12、P5b 排除。

## C4 第二批髮型／森林名稱（2026-10-29，本機驗收通過）

- 六筆髮型移除由整理狀態負責的濕感名稱，森林步道移除無英文來源的霧感；七筆英文／ID／desc／semantic／整理狀態政策保持。六個舊映射 targetZh 跟隨新名稱，舊鍵與索引原樣。
- 558 組生成與 1,098 組歷史還原對照一致；已依追加限定授權完成共用回放銜接。完整前端 2,032／品質 853、A／E／Phase 4 歷史鏈、lint／build／strict／同步／工具／Python／資產通過；同 seed audit 0 blocker 且前後一致。桌手機及六工作區通過，原生髮型下拉直接滑鼠操作限制保留。
- [規格](specs/c4-catalog-display-labels-v1.md)、[決策](decisions/2026-10-29-c4-catalog-labels.md)、[驗收](reports/c4-catalog-labels-2026-10-29/README.md)。Cooper 已驗收通過並授權限定提交／推送；瀏覽器限制保留，CI／部署於交付時核對。用字統一、其他 C 類、PAGE2 舊匯入、J12、P5b 不併入。

## C4 第一批中文名稱／說明（2026-10-29，本機驗收通過）

- X100V 改為「手持 FUJIFILM X100V 相機」；active 托下巴保留名稱補說明，隱藏 legacy 版本標為「單手托下巴（舊版）」。現行 B 區 `support-chin` 不改，不重新公開舊控制項。
- 固定基準 `c5b0d4cd`；英文、ID、選值、meta、舊收藏原文及歷史基準保持。Cooper 已驗收通過並授權本批限定提交／推送；保留瀏覽器驗收限制，CI／部署於交付時核對。見 [規格](specs/c4-pose-display-labels-v1.md)、[決策](decisions/2026-10-29-c4-pose-labels.md)。其他 C 類、PAGE2 舊匯入、J12、P5b 排除。

## B3 維護責任與精準護欄收尾（2026-10-29）

- 以 main `916cdc10` 清點來源責任；身份與穿搭沿用已共用來源，完整 legacy en、MJ 簡稱、圖層 metadata、圖片 manifest 與排序各守原用途。118 共用／16 例外保持。
- 補 MJ 名稱逐角色／逐圖層集合與非空護欄，由既有 npm test／CI 自動納入；不改 runtime、Prompt、資料、ID、收藏或歷史基準。Cooper 已驗收通過並授權本批限定提交／推送；CI 與部署於交付時核對。
- 見 [維護規格](specs/b3-maintenance-ownership-v1.md)、[決策](decisions/2026-10-29-b3-maintenance.md)、[驗收](reports/b3-maintenance-2026-10-29/README.md)。PAGE2 舊匯入、J12、C 類、P5b 排除。

## Saved Cards 下載修復（2026-10-29，本機驗收通過）

- Chrome 131 筆 Download 被單張 PAGE1 快照 `unknown ID: locationId` 中斷。新增保留原文／設定的備份匯出、合法仰躺 none 驗證及下載 loading／錯誤提示；正常卡片與嚴格匯入契約保持。
- 122 是本機位元組預算裁切結果，不是下載筆數上限；未完成真實 131 筆備份前，不刷新使用者原分頁。本批不變更雲端或容量。
- Cooper 已授權本批 commit／push；提交、CI 與部署結果於交付後核對，真實收藏下載仍需另行確認。見 [規格](specs/saved-cards-download-resilience-v1.md)、[決策](decisions/2026-10-29-saved-cards-download.md)。

## B3 正式版白屏緊急修復（2026-10-28）

- `02c12b37` 已交付，CI 40710136090 四作業成功，但正式打包的 catalog／engine 循環依賴導致初始化白屏；開發服務驗收未覆蓋此路徑。
- 修復將角色與穿搭共用來源一起打包至 catalog，不改資料與輸出；新增實際建置產物初始化檢查，於部署上傳前執行。驗收使用正式版 preview，另核對推送後 CI 與線上啟動。
- 原 B3 驗收報告保留當時證據，以下「未提交」為歷史狀態。詳見 [事故與修復決策](decisions/2026-10-28-b3-production-startup-hotfix.md)。

## B3 第一批：角色穿搭共用來源（2026-10-28，本機驗收通過）

- 基準為最新本機／遠端 main `887b149a42047bbc3bc1adbb45aa0f68c9e5487e`。33 角色、134 圖層，118 段同角色原文集中共用，16 段用途差異保持；profile.outfit/accessories 與 PAGE2 圖層共同讀取 `characterWardrobeSources.js`。完整 legacy en、身份、髮型政策、圖層 metadata／順序／ID、MJ 名稱與圖片 manifest 保持。
- 固定 Git 2,396 組 PAGE2／815 組 PAGE1 的六輸出、選值、RNG 全等；66 組 JSON／Markdown 公開內容與 ZIP 既有結果保持。前端 2,014、品質 852、Python 43、目錄 32，lint／build／sync／schema／歷史 ID／strict／207 assets 通過；200 同 seed audit 與修改前逐字相同，0 blocker／18 既有診斷。
- CI 原 strict 入口新增同角色來源護欄，缺漏或篡改會阻擋；舊全域搜尋診斷的 122／12 改為同角色 118／16，原歷史報告保留。桌手機 54 操作／26 畫面、六工作區通過，專用 5175 服務已停止。
- 原 PAGE2／Phase 4／胸上／完整 A2／A1／A5 隔離歷史鏈通過；2,217 歷史檔及其他 20 工作目錄／140 未提交檔保持。未 stage／commit／push。詳見 [規格](specs/b3-character-wardrobe-source-v1.md)、[決策](decisions/2026-10-28-b3-character-wardrobe.md)、[本批報告](reports/b3-character-wardrobe-2026-10-28/README.md)。
- Cooper 已將 PAGE2 Markdown／ZIP 匯入相容及 J12 舊映射暫緩；B3 其他來源、C 類另批，P5b 繼續暫緩。下方是各批當時交付狀態；PAGE2 身份已由 `887b149a` 交付，CI `40652487642` 全數通過。

## PAGE2 GPT／Z 成年身份補齊（2026-10-28，驗收通過，授權限定交付）

- 固定且再次核對本機／遠端 main `bfc2d5baafc8aaede8f774527d0f1aaa187da27f`。33 張角色的新 GPT／Z 重用各自 `identityAndBody` 成年身份；Eleanor 保留 demonic，缺來源不猜，legacy 完整 fallback 不重複。其他四個 PAGE2 輸出、PAGE1 六輸出、穿搭圖層、原角色資料及舊收藏原文保持。
- 固定 Git 2,396 組 PAGE2／452 組 PAGE1、66 組新舊 JSON 與 Markdown 內容對照、496 份其他正式來源／程式逐字保護通過。前端 2,009、品質 849、Python 43、目錄 32，lint／build／sync／schema／歷史 ID／strict／207 assets 通過；200 同 seed audit 與修改前逐字一致，0 blocker／18 既有診斷。
- 新 inverse 精確還原固定 Git，原 Phase 4／胸上／完整 A2／A1／A5 隔離歷史鏈通過。桌面 1440×1000／手機 390×900 共 42 項操作／20 畫面與六工作區通過，無 console／page error／外部 POST／意外溢位；自己的 5175 服務已停止。
- 已確認既有 PAGE2 Markdown／ZIP 標題與解析器不相容：66 組仍保持修改前失敗結果，未宣稱能成功往返；JSON 儲存／重載及公開下載文字保持。格式相容另批，詳見 [規格](specs/page2-adult-identity-v1.md)、[決策](decisions/2026-10-28-page2-adult-identity.md)、[驗收報告](reports/page2-adult-identity-2026-10-28/README.md)。
- Cooper 已確認本批驗收通過，授權只提交並 push 本次程式、文件、基準、回歸案例、歷史回放與驗收工具；實際提交及對應 CI 結果於交付後核對。原驗收報告及保護紀錄保留提交前證據；2,145 歷史檔及其他 20 工作目錄／140 未提交檔保持。下方 Phase 4 的 PAGE2 待辦由本節更新；J12、B3、C 類另批，P5b 繼續暫緩。

## Phase 4 已完整結案（2026-10-28）

- A1–A7 原列管內容與 A2 相依還原／快照／抓拍／近景投影全部完成，22 筆實作提交已 push main 且各自 CI 全數成功；最後產品提交 `4ad709f1`。本批為結案文件、完整歷史鏈及驗證證據交付，自己的提交／CI 結果於完成後回報。
- A5：31 筆中 27 修正、4 有來源依據保留、0 待決。A7：全部 33 卡重審，21 公開投影、12 保留，原角色資料不改。各項現行規格、決策、提交、CI 與可重跑步驟集中於 [Phase 4 結案](reports/phase4-completion-2026-10-28/README.md)。
- 最終前端 2,001、品質 843、Python 43、目錄 32，lint／build／sync／schema／歷史 ID／strict／207 assets 通過；200 同 seed audit 0 blocker、18 既有診斷。最後桌手機六工作區 38 操作／20 畫面通過，專用 5175 服務已停止。
- 完整 A2／A1／四批 A5 原工具隔離回放成功；A corpus／ordered snapshots、E 22 表＋2 常數／1,098 還原及 B／C／D 護欄由完整測試驗證。原歷史基準未重錄，其他 20 工作目錄／140 未提交檔保持。
- Phase 4 範圍內無剩餘實作；P5b 繼續暫緩，B3、J12、PAGE2 身份覆蓋及原報告 C 類擴充仍屬獨立後續。舊公開原文、凍結抓拍及明確相容限制保持，見 [收尾決策](decisions/2026-10-28-phase4-closure.md)。
- **以下各批狀態均為當時歷史**；「另批／未提交／尚未開始」不再表示目前待辦，請以上方結案入口為準。

## Phase 4 A7：角色攝影方向（2026-10-28，本機驗收完成）

- A6 已交付 `1361dd21`，CI 40639915392 全數成功。33 張角色逐筆審閱，21 張僅於公開分組移除場地／時段／光源，12 張保留；角色原件、身份、選值、摘要、RNG 及舊卡原文保持。
- 2,080 案／6,240 次生成／16 往返通過，Z／MJ／全身保持；前端 2,001、品質 843 與完整閘門成功，200 audit 前後逐字一致。桌手機 38 操作／20 畫面及六工作區通過。
- [規格](specs/phase4-a7-character-direction-v1.md)、[決策](decisions/2026-10-28-phase4-a7-character-direction.md)、[報告](reports/phase4-completion-2026-10-28/a7/README.md)。接續整體歷史鏈及 Phase 4 收尾；P5b 暫緩。下方狀態為各批交付前歷史。

## Phase 4 A6：場景光線相容（2026-10-28，本機驗收完成）

- A5 已交付 `6fc0517e`，CI 40638180863 全數成功。A6 修正棚／地下自然窗光候選、兩背景棚光支援及固定構圖 UI／resolver 一致性，保留明確舊鎖與運輸手動例外。
- 11,396 候選池／14,818 次生成／10,292 固定構圖選取／16 往返通過。前端 1,999、品質 841 及完整閘門成功，200 audit 無新增診斷。桌手機 38 操作／20 畫面通過，歷史及其他工作目錄保持。
- [規格](specs/phase4-a6-lighting-compatibility-v1.md)、[決策](decisions/2026-10-28-phase4-a6-lighting.md)、[報告](reports/phase4-completion-2026-10-28/a6/README.md)。接續 A7 與整體收尾；P5b 暫緩。

## Phase 4 A5：十一筆位置語意（2026-10-28，本機驗收完成）

- A4 已交付 `74316be0`，CI 40636880280 全數成功。A5 三十一筆列管現為 27 修正／4 保留／0 待決；十一筆只刪矛盾 indoor 或 outdoor，騎樓與緣側保留戶外及遮蔽來源。
- 固定 Git 1,980 案／5,940 次生成／836 候選池／44 往返通過。前端 1,996、品質 838 及完整閘門成功；200 audit 0 blocker／18 既有診斷。桌手機 44 操作／20 畫面通過，歷史及其他工作目錄保持。
- [規格](specs/phase4-a5-scene-position-v1.md)、[決策](decisions/2026-10-28-phase4-a5-scene-position.md)、[報告](reports/phase4-completion-2026-10-28/a5/README.md)。接續 A6、A7 及整體收尾；P5b 暫緩。

## Phase 4 A4：十二筆固定配色套裝（2026-10-28，本機驗收完成）

- A3 已交付 `37f24aa8`，CI 40635766241 前端／Functions／build／deploy 成功。A4 保留十二筆原文配色，只增 fixed metadata，統一 renderer／摘要與 UI 有效控制；雙人隔離、ID、原文、其他套裝及 RNG 保持。
- 固定 Git 2,077 案例、6,232 次生成、48 次抓拍／重抽、8 次存檔往返通過。既有卡與凍結抓拍來源不追溯改寫，重新生成／匯入採新來源。
- 前端 1,995、品質 837、Python 43、目錄 32 與完整閘門通過；200 同 seed audit 0 blocker／18 既有診斷，字數隨核准刪除額外色句改變。桌手機 28 操作／20 畫面通過，0 errors／外部 POST／溢位。其他未提交內容與歷史保持。
- [規格](specs/phase4-a4-fixed-palettes-v1.md)、[決策](decisions/2026-10-28-phase4-a4-fixed-palettes.md)、[報告](reports/phase4-completion-2026-10-28/a4/README.md)。接續 A5 十一筆室內外語意、A6 光線相容、A7 角色攝影方向及整體收尾。P5b 暫緩。

## Phase 4 A3：公開控制語（2026-10-28，本機驗收完成）

- A2 主工作台已交付 `8bbc6056`，CI 40634606533 前端／Functions／build／deploy 全數成功。
- 三筆棚光來源只刪內部控制句並保留舊英文 aliases；PAGE3 匯入標籤與赤腳鎖定狀態採精確公開投影，舊卡與原角色資料不遷移。720 組固定 Git 案例／1,440 次生成／28 次往返通過。
- 前端 1,993、品質 835、Python 43、目錄 32 及完整閘門通過；200 同 seed audit 與修改前相同。桌手機 32 操作／16 畫面無 error。其他工作目錄與歷史基準保持。
- [規格](specs/phase4-a3-public-language-v1.md)、[決策](decisions/2026-10-28-phase4-a3-public-language.md)、[報告](reports/phase4-completion-2026-10-28/a3/README.md)。依已授權順序交付後續作 A4 固定色套裝，再 A5／A6／A7 與整體收尾；P5b 暫緩。

## Phase 4 整體交付進行中（2026-10-28）

- Cooper 已授權完成剩餘 A2、A3–A7、整體收尾並依序 commit／push，不再逐批等確認；P5b 及 B3／J12／C 類擴充仍暫緩。執行契約：[Phase 4](specs/phase4-completion-v1.md)。
- A2 胸上已交付 `ae57e343`，[CI 40632928103](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/40632928103) 前端／Functions／build／deploy 全數成功。下方該批狀態保留當時紀錄。
- A2 主工作台近景已完成本機驗收：24 款 × 42 配色 × 3 景別，另含邊界／抓拍，共 9,606 次生成，MJ／兩組衍生／完整選值及 RNG 保持；主 GPT／Z／Nano 只保留可見上區，服從外套遮蔽。前端 1,990、品質 832、Python 43、目錄 32、lint／build／sync／strict／207 assets 通過；200 同 seed audit 0 blocker／18 既有診斷。桌手機 34 項操作、28 張畫面，0 error／外部 POST／溢位。
- [A2 決策](decisions/2026-10-28-phase4-a2-main.md)、[報告](reports/phase4-completion-2026-10-28/a2-main/README.md)。A3–A7 依序續作；1,789 份既有歷史檔、其他 20 工作目錄／140 份未提交檔與失效 worktree 登記保持。

## Phase 4 A2：單人胸上連身區域配色（2026-10-28，本機驗收完成，授權交付）

- 固定本機／最新遠端 main 基準 `9a0c4f2df7790d2728701e384b9dfc635d428a73`。單人胸上特寫照從同次 resolved 連身來源保留可見上區色，省略下區色並服從外套遮蔽；主工作台近景另批。不透明全扣外套保持遮蔽，透膚可見內搭保留上區色。
- 固定 Git：1,008 組連身配色、407 組邊界、48 次抓拍／重抽、36 次存檔往返、4,086 次生成，0 核准外差異；另外五組輸出、選值、RNG、胸上非穿搭章節與 328 份其他正式來源／程式保持。舊公開原文不改，套用重新生成才有新胸上投影。
- 前端 1,985、Prompt Quality 829、Python 43、目錄工具 32、lint／build／sync／歷史 ID／strict／207 assets 通過；200 同 seed audit 前後逐字一致，0 blocker／18 既有診斷。最終八份 inverse 來源精確等於固定 Git；上一批舊連身純文字還原與完整 A2／A1／A5 原工具隔離回放全數通過。
- 5175 桌面 1440×1000／手機 390×900：34 項操作、28 張畫面，0 error／外部 POST／意外水平溢位，關鍵胸上／外套畫面已檢視，專用服務已停止。保留六工作區及 ZIP Import 的既有範圍。
- 3,124 原追蹤檔、1,684 歷史檔與其他 20 工作目錄／140 份既有未提交檔受保護；既存失效 worktree 登記保持。Cooper 已授權依序完成 Phase 4 的實作、驗證與 commit／push，本批先限定交付；實際提交與 CI 另核對。原報告與 manifest 保留提交前證據，後續主工作台近景及 A3–A7 依各批規格推進；P5b 維持暫緩。
- [規格](specs/chest-dress-region-a2-v1.md)、[決策](decisions/2026-10-28-a2-chest-dress-region.md)、[報告](reports/chest-dress-region-a2-2026-10-28/README.md)。下方保留各批當時狀態。

## Phase 4 A2：舊連身純文字還原（2026-10-28，驗收通過，授權限定交付）

- 固定基準及最後唯讀核對遠端 main 為 `2caa6fdcd2ab63931339ee3018ca52025d3cef3f`。完整現行／歷史來源統一回到連身欄位，依同人物、同衣物辨識單色及新舊上下區域配色；貼回、舊 Markdown／ZIP 共用。缺少或衝突證據不猜，明確 A／B 不交叉覆寫。新版快照／JSON／抓拍 metadata 優先，舊卡公開原文保持。
- 固定 Git 對照：960 組單色、2,016 組新舊上下配色句、84 組雙人案例，6,120 次還原、8,172 次生成、67 組結構化往返及 67 張舊 ZIP、24 張歷史 Markdown，0 核准外差異；327 份其他正式來源／程式逐字一致。相同原選值的六輸出／RNG 保持，還原後選值以固定 Git 引擎驗證。
- 前端 1,979、Prompt Quality 825、Python 43、目錄工具 32、lint／build／sync／歷史 ID／strict／207 assets 通過；200 同 seed audit 前後逐字一致，0 blocker／18 既有診斷。上一批結構化連身與完整 A2／A1／A5 隔離歷史鏈通過；最終九份還原來源均與固定 Git 逐字一致，見本批報告。
- 5175 桌面 1440×1000／手機 390×900 共 68 項操作、44 張畫面通過並檢視關鍵畫面；0 console／page error／外部 POST／意外水平溢位，專用服務已停止。現行 Import 只接受 ZIP；單張 Markdown 驗證共用解析與下載往返，未新增 UI 入口。套用後重新生成不等於舊卡公開原文；景別等非本批文字還原限制保留。
- 2,948 原追蹤檔、1,519 歷史檔及其他 20 個工作目錄／140 份既有未提交檔受保護；另有一個既存失效 worktree 登記原樣保留。Cooper 已確認驗收通過，授權只提交並 push 本批程式、文件、基準、回歸案例、歷史回放與驗收工具。原驗收報告與 manifest 保留提交前證據，實際 Git 與對應 CI 結果另行核對。胸上區域投影另批處理，其他項目與 P5b 未進入。
- [規格](specs/legacy-dress-prose-a2-v1.md)、[決策](decisions/2026-10-28-a2-legacy-dress-prose.md)、[報告](reports/legacy-dress-prose-a2-2026-10-28/README.md)。下方保留各批當時狀態。

## Phase 4 A2：舊連身結構化還原（2026-10-27，驗收通過，授權限定交付）

- 基準及最後核對本機／遠端 main `0babbebb8c5fabfe9a1fa16d8824e1c5651ffffd`。合法單人連身＋上下配色在結構化套用、重載與非穿搭更新時保留；明確換款／改連身色或解除時清理。連身卡片與摘要顯示方案及解除按鈕，維持互斥與雙人 A／B 隔離。
- 固定 Git：1,008 組、18,238 次轉換、4,439 次生成、2,016 次存檔往返、1,032 例文字保護、96 次抓拍，0 核准外差異。前端 1,965、Prompt Quality 825、Python 43、目錄工具 32、lint／build／sync／歷史 ID／strict／207 assets 通過；200 同 seed audit 前後逐字一致。
- 5175 桌手機 50 項操作、36 張畫面通過並已人工檢視；0 error／外部 POST／意外水平溢位，專用服務停止。上一批抓拍及完整 A2／A1／A5 原工具隔離回放通過。2,846 原追蹤檔、1,427 歷史檔及其他 20 工作目錄／140 未提交檔受到保護；僅本批清單變更。
- [規格](specs/legacy-dress-restore-a2-v1.md)、[決策](decisions/2026-10-27-a2-legacy-dress-restore.md)、[報告](reports/legacy-dress-restore-a2-2026-10-27/README.md)。Cooper 已確認驗收通過，授權只提交並 push 本批程式、文件、基準、回歸案例、歷史回放與驗收工具；實際 Git 與該提交 CI 結果另行核對。原驗收報告與 manifest 保留提交前證據。純文字還原、胸上區域投影、其他項目與 P5b 未進入，其他未提交內容及歷史基準保持。下方保留各批當時狀態。

## Phase 4 A2：上下配色抓拍相容（2026-10-27，驗收通過，授權限定交付）

- 基準本機／遠端 main `58516b20c6631b1a61faa48ee22abfb05ea29384`。只修正快照驗證，接受對應方案的無 ID 上下色塊；不新增 ID、不改配色結構、引擎、穿搭互斥或存檔格式。
- 固定 Git：1,485 組普通生成／轉換與 1,431 組抓拍生成通過，1,364 組原受阻來源可用；357 組還原與 357 組重抽保持，0 非核准差異。聚焦 27、前端 1,954、Prompt Quality 825、Python 43、目錄工具 32，lint／build／sync／歷史 ID／strict／207 assets 通過；200 同 seed audit 前後逐字一致，0 blocker／18 既有診斷。
- 前批特殊穿搭及完整 A2／A1／A5 原工具隔離回放通過。5175 桌面 1440×1000／手機 390×900 共 38 項操作、36 張畫面通過，包含選色、首次／重新匯入、重抽、單張／ZIP、重載與六工作區；0 console／page error／外部 POST／意外水平溢位。已人工檢視，專用驗收服務已停止。
- 2,747 原追蹤檔僅允許本批七份變動，1,337 歷史檔、其他 20 工作目錄／140 份既有未提交檔保持。Cooper 已確認驗收通過，授權只提交並 push 本批程式、文件、基準、回歸案例、歷史回放與驗收工具；實際 Git 與該提交 CI 結果另行核對。原驗收報告與 manifest 保留提交前證據。
- 舊連身結構化與純文字還原、胸上區域投影、其他項目／P5b 另批；本次交付保留其他未提交內容與歷史基準。
- [規格](specs/paired-capture-a2-v1.md)、[決策](decisions/2026-10-27-a2-paired-capture.md)、[報告](reports/paired-capture-a2-2026-10-27/README.md)。下方保留各批當時狀態。

## Phase 4 A2：單人特殊穿搭保留完整造型色系（2026-10-27，驗收通過，授權限定交付）

- 基準本機／遠端 main `15580949ac1f00e7a2628209d91a301434504965`（上一批 runtime 已交付）。只修正單人特殊穿搭清理規則，保留自身 `completeLookPaletteId`；手動、回填、收藏套用及後續更新共用。其他穿搭接管、雙人 A／B、全無／區域隨機／清空保持；引擎、catalog、儲存格式與 renderer 不改。
- 固定 Git oracle：6,957 次狀態轉換、2,564 次生成，0 核准外差異；90 款 × 九色系與全無、30 舊卡片、90 還原、60 抓拍案例。533 份既有正式資料與程式逐字保持。
- 聚焦 25／25、前端 1,945／1,945、Prompt Quality 818／818、43 Python、32 目錄工具、lint／build／sync／ID／strict／207 assets 通過。200 同 seed audit 前後逐字一致，0 blocker／18 既有診斷。上一批 runtime 4,375 案及完整 A2／A1／A5 原工具隔離回放通過；A～E 與其他封存未重錄。
- 5175 桌面 1440×1000／手機 390×900：42 項操作、32 張畫面，涵蓋實際選色、回填、六輸出複製、收藏、單張／ZIP、雙人、抓拍明確重新匯入及六工作區。0 console／page error／外部 POST／意外水平溢位；已檢視主要畫面與局部。驗收服務已停止。
- 2,656 原追蹤檔、1,256 歷史檔及其他 20 工作目錄／140 份既有未提交檔受到保護。Cooper 已確認驗收通過，授權只提交並 push 本批程式、文件、基準、回歸案例、歷史回放與驗收工具；實際 Git 與該提交 CI 結果另行核對。原始驗收報告與保護快照保留提交前證據。上下配色抓拍相容、舊連身還原、其他項目／P5b 另批。
- [規格](specs/special-outfit-palette-a2-v1.md)、[決策](decisions/2026-10-27-a2-special-outfit-palette.md)、[完整報告](reports/special-outfit-palette-a2-2026-10-27/README.md)。下方紀錄保留各批當時狀態與已知限制。

## Phase 4 A2：runtime 配色句（2026-10-27，驗收通過，授權限定交付）

- 基準與最後核對的本機／遠端 main 為 `bd31bd34f0bfa8986193a6048fe1a69a265e3668`（前批膠帶已交付）。Cooper 核准順序 2＋3 合併：完整造型色系、通用主／次色、連身上下區域改為描述句；保留配色責任、材質、固定色、裁切、選值及 RNG。正式 catalog／生成物與 UI 不改。
- 新舊 Markdown／貼上句型相容；舊 JSON／快照公開原文與抓拍全身來源保持。Z／AI 原精簡政策延續，AI/MJ 在 4,375 固定 Git 對照案例逐字不變。0 超出核准差異；74 份來源／生成物相同。
- 聚焦 43、前端 1,936、Prompt Quality 818、Python 43、目錄工具 32，lint／build／sync／歷史 ID／strict／assets 通過。200 同 seed audit 前後逐字一致，0 blocker／18 既有診斷；前批膠帶及完整 A2／A1／A5 歷史鏈原工具隔離回放通過。1,183 歷史檔與其他 20 工作目錄／140 份未提交檔保持。
- 5175 桌手機 44 項／26 張畫面，涵蓋三種文字的生成／原文還原、A/B、複製、收藏、Markdown／ZIP、抓拍與六工作區；0 error／外部 POST／意外水平溢位。特殊穿搭套用清色系仍另批；舊連身＋上下配色固定案例的 UI 互斥及抓拍來源限制仍維持，細節見報告。
- [規格](specs/wardrobe-runtime-color-a2-v1.md)、[決策](decisions/2026-10-27-a2-runtime-color-language.md)、[完整報告](reports/wardrobe-runtime-color-a2-2026-10-27/README.md)。Cooper 已確認驗收通過，授權只提交並 push 本批程式、文件、基準、回歸案例、歷史回放與驗收工具；實際 Git 與該提交 CI 結果另行核對。本機報告保留提交前證據。特殊穿搭色系套用與舊連身相容限制另批；其他項目／P5b 未進入。下方各批狀態保留當時歷史。

## Phase 4 A2：膠帶特殊穿搭控制語（2026-10-27，驗收通過，授權限定交付）

- 前批 PAGE1 Markdown 快照已交付 main `3a18fc2c2529dce38782135638ffd67c38a62187`，本批以此為可信基準。只移除「紅色亮面膠帶束帶造型」英文的 `palette-controlled` 及色系選擇操作句，不補固定紅色；名稱／ID／semantic／圖片／其他服裝細節保持。
- 修改前完整英文追加為 alias；特殊穿搭 schema 與欄位映射僅開放既有 alias 欄位，無新 runtime 配色政策。正式來源及兩份產物同步；配色句、引擎與 renderer 不改。歷史公開原文／已匯入抓拍快照保持，明確重新生成／重新匯入才採新來源。
- [規格](specs/wardrobe-control-a2-special-tape-v1.md)、[決策](decisions/2026-10-27-a2-special-tape-control-language.md)、[驗收報告](reports/wardrobe-control-a2-special-tape-2026-10-27/README.md)。1,321 組固定 Git 對照、1,929 前端、818 Prompt Quality、43 Python、32 目錄工具、lint／build／sync／ID／strict／assets 及歷史回放通過；200 同 seed audit 前後逐字一致。桌手機 38 項操作／20 張畫面通過，1,106 歷史檔與其他 20 工作目錄／140 份未提交檔保持。Cooper 已驗收並授權只提交／push 本批；實際 Git 與對應 CI 另報。runtime 配色句與既有特殊穿搭色系套用問題另批處理，其他項目或 P5b 未進入。以下各批文字保留當時歷史。

## Phase 4 A2：PAGE1 Markdown 完整選值快照（2026-10-27，驗收通過，授權限定交付）

- 可信 main 基準 `943ab65fa153fbc5050ee2c9690e429c326296f2`。本批只新增 PAGE1 Markdown 快照、衍生輸出還原與驗證；單張／ZIP 共用編碼，公開正文保持。合法新快照優先；無快照舊檔沿用既有解析。JSON 版本、引擎、正式 catalog 與公開生成文字不改。
- 已完成：550 組固定 Git 生成／RNG 零差異、1,100 新檔往返／正文不變、590 舊 Markdown、40 JSON、550 貼上解析保持。92 聚焦、1,924 前端、818 Prompt Quality、43 Python、32 目錄工具、lint／build／sync／ID／strict／assets 通過；200 同 seed audit 前後逐字一致，0 blocker／18 既有診斷。
- 5175 桌手機 34 項操作、20 張原始畫面，涵蓋實際單張／ZIP 下載、衍生複製、套用／生成／重載、抓拍及六工作區，0 error／外部 POST／意外水平溢位。前批 A2、A1 與四批 A5 隔離回放通過，E 原 expectedHash 保持；2,409 原追蹤檔僅 allowlist 變動，1,038 歷史檔及其他 20 工作目錄／140 份既有未提交檔保持。
- [規格](specs/page1-markdown-snapshot-a2-v1.md)、[決策](decisions/2026-10-27-a2-page1-markdown-snapshot.md)、[報告](reports/page1-markdown-snapshot-a2-2026-10-27/README.md)。Cooper 已確認驗收通過，授權只提交並 push 本批程式、文件、基準、回歸案例、歷史回放與驗收工具；實際 Git 與對應 CI 結果另行核對，報告保留提交前驗收證據。特殊穿搭、runtime 配色句、其他 Phase 4 與 P5b 未進入。以下各批狀態保留當時歷史。

## Phase 4 A2：舊 Markdown 穿搭配色還原（2026-10-27，驗收通過，授權限定交付）

- 本批基準與最後核對遠端 main 為 `471115c08e4415643b8acbb87b7c2709f98e117c`，即前批 40 套裝已提交版本；下方前批「授權交付」保留當時狀態。
- 只改文字還原：完整 GPT 的角色／衣物／部位證據優先，修正顏色子字串、固定細節污染與雙人後續外套辨識。40 份無色封存中的 18 假 red／2 假 white 已排除；真正色票及材質保留，缺證據不猜。原公開文字、JSON／抓拍 metadata、生成引擎與正式 catalog 不改。
- 固定 Git 338 組直接生成保持；378 份文字匯入無核准外差異，40 JSON／80 抓拍案例精確保持。前端 1,889／1,889、Prompt Quality 789／789、聚焦 108／108、Python 43／43、目錄工具 32／32、lint／build／sync／ID／strict／assets 通過。同 seed 200 audit 仍為 0 blocker／18 既有診斷。
- A2 8,611／3,545 案、A1 1,273 案及四批 A5 原工具隔離回放通過；E 舊文字 expectedHash 使用隔離舊 codec 回放，現行行為另有回歸，不重錄歷史基準。971 份歷史檔及其他 20 工作目錄／140 份既有未提交內容保持。
- 5175 桌手機：28 項操作、26 張畫面，涵蓋 ZIP／貼上回填、原文複製、套用／生成／收藏／重載、抓拍與六工作區；0 error／外部 POST／意外頁面水平溢位。
- [規格](specs/wardrobe-color-recovery-a2-v1.md)、[決策](decisions/2026-10-27-a2-wardrobe-color-recovery.md)、[報告](reports/wardrobe-color-recovery-a2-2026-10-27/README.md)。Cooper 已確認本批驗收通過，授權只提交並 push 本次程式、文件、基準、回歸案例、歷史回放與驗收工具；實際 Git 與對應 CI 結果另行核對。驗收報告與保護快照保留提交前狀態。Markdown 完整快照、特殊穿搭與 runtime 配色句另批，其他項目／P5b 未進入。

## Phase 4 A2 第二批：40 筆套裝控制語（2026-10-27，驗收通過，授權限定交付）

- 可信基準與最後核對的遠端 main 為 `048a2348869c9348d18f4e0b71d4ceed92c69232`（A2 第一批）。下方第一批「授權交付」與「未提交」段落保留歷史狀態。
- 40 筆逐筆確認主色／對比色／固定色責任後清理來源控制句：21 筆保留通用配色，19 筆將原解析目標移到 29 項 `meta.colorTextBindings`，由 shared builder 保持原配色文字。固定色與材質規則不改；前版完整英文追加為舊 alias，ID／semantic／順序／圖片保持。
- 8,611 案固定 Git oracle：0 核准外差異，選值與 RNG 保持；40 份舊 JSON／Markdown、舊抓拍快照與新匯入已驗證。一般 Markdown 仍為文字推測：21 筆現在認回同一套裝，其中 8 筆既有 red 誤推測會轉入套裝配色。公開原文保持；這項限制未修復，不能視為 JSON 的精確 round-trip。
- 前端 1,867／1,867、Prompt Quality 771／771、聚焦 84／84、Python 43／43、目錄工具 32／32；sync／歷史 ID／strict／lint／build／資產通過。200 同 seed audit 的 0 blocker／18 既有診斷逐項相同。A2 第一批 3,545 案、A1 與四批 A5 原工具隔離回放通過，A～E 及歷史證據未重錄。
- 5175 桌面 1440×1000／手機 390×900：48 項、28 張畫面，涵蓋五套代表款、主色切換／全無、對比色／固定金色、六輸出剪貼簿、收藏、抓拍明確重新匯入，以及六工作區；0 error／0 外部 POST／無意外頁面水平溢位。
- [規格](specs/wardrobe-control-a2-outfits-v1.md)、[逐筆決策](decisions/2026-10-27-a2-outfits-control-language.md)、[驗收報告](reports/wardrobe-control-a2-outfits-2026-10-27/README.md)。其他 20 工作目錄的 140 份既有檔案與狀態保持。Cooper 已確認本批驗收通過，授權只提交並 push 40 筆套裝的資料、程式、文件、基準、回歸案例與驗收工具；實際提交與對應 CI 結果另行核對。驗收報告保留提交前狀態。舊 Markdown 還原、特殊穿搭 1 筆及 runtime 配色句另批；其他項目與 P5b 未進入。

## Phase 4 A2 第一批：最新 main 整合與限定交付（2026-10-27）

- Cooper 已授權確認影片提交後限定 commit/push 本批，再確認 CI，之後接續 A2 第二批範圍分析。
- 最新 main 為影片提交 `e9983769e326ead175b381834c6e2df4fd02e28d`；[CI 40358847158](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/40358847158) 四項成功。影片沒有改到 A2 原 80 檔或 Prompt／目錄契約。現行導覽新增 DLL_VIDEO Pro，整合驗收涵蓋六工作區。
- 原始 A2 Prompt oracle 保持 `4e35912f82280c058d0c86b6de3f44fcb019f9df`；保護檢查對齊影片提交，六個影片前端檔只於隔離歷史回放精確還原，拒絕混合或未審查版本。產品引擎與影片程式不改。
- 新整合驗收：前端 1,860／1,860、Prompt Quality 764／764、聚焦 5／5、Python 41／41、目錄工具 32／32、Functions 108／108；sync／歷史 ID／strict／lint／build／資產通過。3,545 案與原 A2 結果一致；200 同 seed audit 維持 0 blocker／18 既有診斷。A1／四批 A5 原工具回放及 A～E 封存測試通過。
- 桌手機 5175 的 A2／六工作區 36 項，乾淨 5176 的原五工作區工具 22 項通過；共 30 張畫面，0 error、0 外部 POST。原 5175 熱更新模組與舊工具固定網址不一致的診斷已記錄，未為此改產品。
- [整合交付紀錄](reports/wardrobe-control-a2-dresses-2026-10-26/integration-2026-10-27/README.md)。以下 2026-10-26「未提交」及五工作區驗收為歷史狀態；實際 Git／CI 結果以本批提交紀錄為準。A2 後批與其他 Phase 4／P5b 尚未實作。

## Phase 4 A2 第一批：24 筆連身控制語（2026-10-26，本機驗收完成，未提交）

- 基準及最後核對的遠端 main 為 `4e35912f82280c058d0c86b6de3f44fcb019f9df`，即已交付 A1。下方 A1「授權交付」保留當時紀錄。
- 只移除連身 24 筆英文中的 dress color selection 控制句，哥德迷你洋裝另移除 contrast palette 控制句；原衣物細節／ID／semantic／順序保留，修改前全文追加為舊別名。正式來源 JSON 與兩份生成物同步；引擎、renderer、UI、依賴與 CI 設定不改。
- 固定 Git 加核准資料差異的 oracle 共 3,545 案例，0 核准外差異，選值與 RNG 保持。24 份舊 JSON／24 份 Markdown、已匯入全身快照的原文保留；收藏 structured 沿用依 ID 重建目前資料的既有行為。「套用目前預覽」立即重新生成，新匯入使用新來源，舊抓拍重抽保持快照。
- 前端 1,855/1,855、Prompt Quality 763/763、Python 41/41、catalog 工具 32/32、sync／歷史 ID／strict／lint／build／資產通過。同 seed 200 audit 維持 0 blocker／18 既有診斷；桌手機 44 項／18 張畫面通過。A1、四批 A5 原工具隔離回放與 A～E 封存檢查通過，其他 20 工作目錄／140 份原有檔案保持。
- [規格](specs/wardrobe-control-a2-dresses-v1.md)、[決策](decisions/2026-10-26-a2-dresses-control-language.md)、[驗收報告](reports/wardrobe-control-a2-dresses-2026-10-26/README.md)。本批尚未 stage／commit／push，沒有本批新 CI；40 筆套裝、1 筆特殊穿搭、runtime 配色句與其他 Phase 4／P5b 未處理。影片工作區由「APIKEY分析」另行處理，共用文件／套件設定／5175 服務仍需檢查重疊。

## Phase 4 A1：PAGE1 角色卡成年身份（2026-10-26，本機驗收完成，授權交付）

- A5 西門町收尾已提交推送 main `ffb2e91e61787159d7dbc724dc0129e87537dfcb`，[CI 40294656608](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/40294656608) 的前端、Functions、build、deploy 均成功。下方 A5 的授權交付文字為當時紀錄，原始證據保留。
- Cooper 授權接續順序 2：A1。只在 PAGE1 角色卡兩個 GPT builder 的結構化分支補回來源已有的成年身份句；主 GPT、胸上、全身三輸出適用，Eleanor 保留 demonic。其餘內容、正式資料、選值、RNG、Z／MJ／Nano／PAGE2 保持。
- 固定 Git 對照 33 卡 × 三輸出由 0/99 變為 99/99；1,273 案例、66 組 PAGE2、66 份舊 JSON／Markdown 及五種一般人物匯入來源無超出核准差異。舊快照採測試端精確 inverse，不重錄 A～E、四批 A5 或其他歷史基準。
- 最終前端 1,851/1,851、Prompt Quality 759/759、聚焦 5/5、lint／build／來源同步／歷史 ID／strict 通過；同 seed 200 audit 相同，0 blocker／18 既有診斷。桌手機 36 項／16 張畫面通過，四批 A5 原工具回放及其他 20 個工作目錄／140 份檔案保護通過。
- [規格](specs/character-adult-identity-a1-v1.md)、[決策](decisions/2026-10-26-a1-adult-identity.md)、[驗收報告](reports/character-adult-identity-a1-2026-10-26/README.md)。Cooper 已授權只提交並 push 本批 A1，實際 Git 與對應 CI 結果另行核對；其他未提交內容保持，其他項目及 P5b 未開始。PAGE2 自有 GPT／Z 的身份覆蓋另列後續，不擴成本批修正。

## Phase 4 A5：西門町與狀態收尾（2026-10-26，已驗收，授權限定交付）

- 本批基準為本機／GitHub main `5110401f3eee4aaa6cc59ee9175625cc96326d9e`。只移除西門町的 green_space，保留停車原文、ID／aliases／順序與其他語意；正式分類及生成 database 各少一個 tag。engine／renderer／推論退路不改。
- [A5 狀態總表](decisions/2026-10-26-a5-closure-review.md)區分 15 筆已交付修正、4 筆核准保留、1 筆本機修正、11 筆雙標籤待決。雙標籤只審查、原值保持，A5 不宣稱全面結案；其他項目與 P5b 未開始。
- 前三批 `22d1103e`／`321404ec`／`5110401f` 的 CI 已重新核對均成功；護欄 `a9dd3616` 亦已交付且 CI 成功。下方各批「授權交付」「CRT 另批」「Phase 4 未啟動」皆為當時歷史，本段及狀態總表優先。
- 獨立對照 3,834 生成／836 候選組合，公開輸出／selection／RNG 不變；完整前端 1,846、Prompt Quality 754、Python 41、catalog 工具 32、資料／歷史 ID／strict／lint／build／資產通過。同 seed 200 audit 相同，0 blocker／18 既有診斷；桌手機 50 項、14 張畫面通過。三批原 A5 工具回放及 461 份歷史檔保護通過，其他 140 份未提交內容保持。
- [規格](specs/scene-semantic-a5-ximending-v1.md)、[驗收報告](reports/scene-semantic-a5-ximending-2026-10-26/README.md)。Cooper 已確認本批並授權只提交／推送 A5 收尾，再續作 A1；本批 Git 與 CI 結果另行核對；保留 A～E、前三批 A5 與其他未提交內容。

## Phase 4 A5：CRT outdoor 修正（2026-10-26，已驗收、授權交付）

- 以已核對本機／遠端 main `321404ecd041343f4a764260ef59ffc08a74a199` 為基準，只移除「室內：CRT 電視牆攝影棚」的 outdoor。正式差異只有一份 Locations JSON 與生成 database 各一個 tag；保留 VCR decks 原文、ID／有序 aliases、其他 tags、lyingSurface、renderer 及推論退路。
- 沿用室內規則：環境光 19 項不變，一般全身／環境光全無時主體光 22→23；其他景別依原規則恢復窗光。隨機服裝、自動外套及 RNG 可改變，手動比基尼等有效鎖值保持；舊支撐候選排除四個戶外表面，仰躺表面主導與正式風格池不變。
- 獨立固定 Git 引擎加唯一 tag 差異對照 3,834 案例／836 候選池，0 超出核准差異；154 個其他場景選項、12 舊收藏、24 transition、5 既有匯入來源及 2 個 CRT 全身抓拍匯入案例通過。868 案例公開輸出有核准連帶變化，包含隨機服裝改變全身角色照，不宣稱全面零差異。
- Node 22 前端 1,847／1,847、Prompt Quality 754／754、Python 41、catalog 工具 32、sync／歷史 ID／strict／lint／build／資產通過。同 seed 200 audit 只排除 runtime promptId 後完全相同，0 blockers／18 既有診斷。桌手機 46 項、14 張畫面通過，0 瀏覽器錯誤／外部 POST。
- A～E 與前兩批 A5 原始證據不改；新精確 inverse 只在隔離副本還原 CRT，再接原 commercial／三筆回放。原 commercial 3,804 與首批 1,740 案例及原 commercial 七項回歸通過。其他 20 個工作目錄的 140 份未提交內容保持。
- [規格](specs/scene-semantic-a5-crt-v1.md)、[決策](decisions/2026-10-26-a5-crt-outdoor.md)、[完整報告與清單](reports/scene-semantic-a5-crt-2026-10-26/README.md)。Cooper 已確認本批驗收通過，授權只提交並 push 本次資料、文件、回歸案例、歷史回放與驗收工具；實際 Git 及該提交 CI 結果另行核對。其他未提交內容與歷史基準保持，其他項目及 P5b 未開始。下方「CRT 另批」為前兩批當時的歷史狀態。

## Phase 4 A5：11 筆 commercial 修正／4 筆保留（2026-10-26，已驗收、授權交付）

- 基準為已核對遠端 main `22d1103e2f88984af7ed33249b08b4e2729ba466`。依 Cooper 核准，只移除 11 筆 commercial，保留試衣間、酒吧包廂、八公商業立面與販賣機四筆；CRT 另批。原文、永久 ID、有序 aliases、其他 tags、lyingSurface、renderer／推論退路均不變。
- 正式差異只有四份 Locations JSON 及生成 database。獨立 Git 引擎對照 3,804 組、12,540 組有序候選、45 舊收藏、150 UI transition 與 5 匯入流程來源均通過；1,599 組只有核准 metadata 差異，公開六輸出／selection／summary／RNG 不變。
- 新增 7 項回歸；CI 同版 Node 22 前端 1,844／1,844、Prompt Quality 754、Python 41、catalog 工具 32 全通過，sync／schema／歷史 ID／strict／lint／build／資產通過。固定 seed 200 audit 排除 runtime promptId 後完全相同，0 blockers／18 既有診斷。
- 桌手機 116 項流程、20 張截圖通過；五工作區、全部 15 場景、整合姿勢／抓拍、匯入、六輸出及收藏重載保持。無瀏覽器錯誤／外部 POST。A～E 與前批 A5 封存不改，前批原工具在精確還原本批資料的隔離副本重跑 1,740 組通過。
- Cooper 已確認本批驗收通過，授權只提交並 push 本次資料、文件、回歸案例與驗收工具；實際提交及對應 CI 結果另行核對。其他未提交內容保持；CRT、其他問題與 P5b 未開始。[規格](specs/scene-semantic-a5-commercial-v1.md)、[逐筆決策](decisions/2026-10-26-a5-commercial-review.md)、[本批報告](reports/scene-semantic-a5-commercial-2026-10-26/README.md)。下方保留歷史交付紀錄。

## Phase 4 A5：三筆場景語意修正（2026-10-26，已驗收、授權交付）

- 依 Cooper 授權，只移除倫敦排屋的 subterranean，以及清澈海灣岩岸／草地與樹木的 commercial。一般全身環境光候選含全無為 5→19、19→17、19→17；原文、ID、aliases、順序、lyingSurface 與推論相容退路不變。倫敦成因文件更正為中文「地下室」命中「地下」，D 歷史 JSON 不回寫。
- 基準及遠端 main 為 `a9dd3616bc6596cdb199420f3189a420c6f1ed17`。獨立 pre-A5 Git 引擎對照 1,740 組，0 超出核准差異；136 組公開文字隨光線改變，RNG 次數及全身角色照不變。其餘 152 個場景選項保持。
- 7 項專用回歸、前端 1,837、Prompt Quality 754、Python 41、catalog 工具 32 全通過；lint／build／歷史 ID／同步／strict／資產通過。同 seed 200 audit 前後相同，0 blockers／18 既有診斷。額外全 scripts 測試的 1 項 duo audit fixture 失敗已在原 main 重現，未跨範圍修正。
- 桌手機五工作區與三場景共 42 項、16 張畫面通過；無瀏覽器錯誤、破圖、橫向溢出或外部 POST。舊收藏原文字／ID 保留；直接引擎的顯式光線與 UI transition 清除不可用鎖值的既有政策分開驗證。
- A～E 封存／生成工具不變，歷史測試只在隔離副本精確反轉三個 tags，正式行為另有回歸與獨立對照。其他 140 份未提交內容 SHA 不變。Cooper 已確認本批驗收通過，授權只提交並 push 本次資料、文件、回歸案例與驗收工具；實際提交及該提交 CI 結果另行核對。其他項目與 P5b 未開始。詳見 [規格](specs/scene-semantic-a5-three-locations-v1.md)、[驗收報告](reports/scene-semantic-a5-2026-10-26/README.md)。下方為歷史交付紀錄。

## 目錄資料架構 v1.1：A–E 已交付，驗證護欄收尾已驗證、授權交付（2026-10-25）

- 本批交付基準為已交付 E `2bd28c5a26ddcc748ed2af7c347a3874a192a4a0`；提交前本機 HEAD／origin/main 與 GitHub main 一致。E 的 [CI 40192867913](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/40192867913) 已完成且成功，包含品質檢查、建置與 Pages 部署。A–E 各提交與 CI 見 [規格 §16](specs/catalog-data-architecture-v1.md#16-ae-交付核對與驗證護欄收尾2026-10-25)。
- 正式來源為 56 分類 JSON／1,050 筆顯式 semantic，舊映射集中為 22 表＋2 常數／334 筆；database、六份 Markdown 與 legacyMappings.json 共八份生成物受同步檢查保護。原 ID／有序別名、載入時計算、first-match、renderer 與還原契約保持。
- Cooper 授權只實作後續順序第 1 點：補正式程式引用測試匯出的禁止檢查、各類 legacy ID 衝突與來源所有權檢查、反例測試及交付文件。沿用既有 main，修改限定 scripts 與文件；正式資料、引擎、A–E 封存與其他 140 份未提交內容保持。
- 本機驗證：工具 32/32、Python 41/41、前端 1,830/1,830、lint/build 通過；strict 掃描 196 份正式程式，22 表皆有明確檢查方式，204 次遷移輸入 ID 檢查。僅原 J12 兩項允許例外，0 blocker／0 stale；E 1,098 還原與 A 3,251 次重播零差異，同 seed 200 audit 與 E 交付證據逐位元組一致。
- [收尾報告](reports/catalog-architecture-closure-2026-10-25/README.md)、[E 歷史驗收](reports/catalog-architecture-e-2026-10-25/README.md)、[現行操作](../knowledge_base/catalog/README.md)。Cooper 已授權完成本批驗收與交付；提交前工具 32/32、同步／strict 再次通過，其他 140 份未提交內容 SHA 不變。僅依本批交付清單提交／push；實際提交與該提交 CI 結果另行核對，E 的成功 CI 不代替本批 CI。已知語意問題、J12 決策、B3 與 Phase 4 另案，P5b 未開始。
- 下方 A–D 的「未開始／待提交／授權」為各階段當時的歷史，最新交付狀態以本段與規格 §16 為準。E 原本驗收及授權過程保留於 E 報告，歷史基準與清單不重錄。

## 目錄資料架構 v1.1：D 已驗收、授權交付（2026-10-25）

- 最新 main／遠端 main 為 `17074fbe3850e2e9fea300b36697643913f707a1`；C 已提交推送，[CI 40160077808](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/40160077808)成功。Cooper 本輪重新確認 D 共用路徑凍結，僅本工作修改。
- D 將固定 pre-D 引擎的實際 inferredMeta 原樣寫入 56 分類、1,050 筆 meta.semantic，完成 schema／責任映射、引擎優先讀取、一次性隔離搬移、唯讀建議與零差異驗證。原始欄位、ID／別名、compiled catalog、controls 與 A 基準不變；6份 Markdown／兩份 manifest／registry／index hash 不變。
- 前端1,828/1,828、Prompt Quality754/754、Python36/36、工具15/15、lint/build/資料資產檢查通過；A3,251次重播零差異，同seed200 audit完全相同，0 blockers／18既有診斷；strict保留J12兩項，0 blockers／0 stale。桌手機44項、16張畫面通過，無瀏覽器錯誤／外部POST。
- 姿勢去向文件僅追加來源追溯，保留原文與所有狀態。倫敦 subterranean 與重新量測17筆 small→mall commercial 原樣列管。十份操作原稿歸檔，其他140份未提交內容SHA不變。
- [D 報告與 I1–I9 證據](reports/catalog-architecture-d-2026-10-25/README.md)、[規格 §14](specs/catalog-data-architecture-v1.md#14-d-明確語意原樣搬移2026-10-25)、[現行操作](../knowledge_base/catalog/README.md)。Cooper 已確認 D 驗收通過，授權只提交並 push 本批 D 資料、程式、文件、驗收工具與 CI 設定，保留其他未提交內容；實際 Git 與 CI 結果另行核對，不以授權代表交付成功。不進入 E 或 P5b。下方各階段為歷史紀錄，當前狀態以本段為準。

## 目錄資料架構 v1.1：C 已驗收、授權交付（2026-10-25）

- Cooper 已確認共用範圍凍結，依最新 main `64870460e8a153a07baf953df0d6cf784ce2aca4` 完成 C。正式目錄來源切換為 index 指定的 56 份分類 JSON／1,050 筆 frozen ID；schema、欄位映射、歷史 ID 與七份生成物檢查同批啟用。六份 Markdown 為唯讀總覽，兩份 metadata 已併入紀錄並移除。
- 原始內容、逐筆 ID／有序別名、編譯結果、控制項與兩種 Markdown parser 零差異。A 封存不變；前端 1,823/1,823、Prompt Quality 754/754、Python 33/33、Node 工具 10/10、lint／build／資料與資產檢查通過。A 3,251 次重播零差異，同 seed200 audit 前後相同，0 blockers／18 既有診斷；strict 保留 J12 精確兩項，0 新 blocker／0 過期例外。
- 桌手機五工作區、舊還原與全身匯入共44項及16張畫面檢查通過，無瀏覽器錯誤／外部 POST。其他140份未提交檔案 SHA 不變；14份操作文件原稿另行歸檔。
- [C 報告與驗收證據](reports/catalog-architecture-c-2026-10-25/README.md)、[正式操作流程](../knowledge_base/catalog/README.md)、[規格 §13](specs/catalog-data-architecture-v1.md#13-c-json-正式來源切換2026-10-25)。Cooper 已確認 C 驗收通過，授權只提交並 push 本批資料、程式、文件、工具與 CI 設定；其他未提交內容保留。實際提交、推送與 CI 結果另行核對，不以授權代表已成功交付。D、E、P5b 未開始。下方 A／B 為歷史狀態，不代表目前仍是 Markdown 來源。

## 目錄資料架構 v1.1：B 已驗收、授權交付（2026-10-25）

- 依 Cooper 授權，以 main `548a5c402b025e243bda16c873527dca6c95b75d` 完成 B：strict 完整性 CI 接線、56 分類 schema、22 頂層／67 含巢狀路徑責任映射、歷史 ID 驗證器及 repo 外隔離演練。正式來源仍是六份 Markdown＋metadata＋manifest；C 的 JSON 來源／正式 registry 啟用未開始，P5b 未開始。
- 演練 1,050 筆、56 分類、1,050 初始 frozen ID、兩個 parser 共 12 組 Markdown round-trip；database、compiled catalog、final controls 零差異。僅保留 J12 兩個精確歷史別名例外，0 新 blocker／0 過期例外。所有正式資料、runtime、舊 A 基準與 140 份其他未提交內容 SHA 不變。
- 本機前端 1,821/1,821、Prompt Quality 754/754、Python 21/21、Node 工具 10/10；lint／build／sync／公開資產通過。A 重播 3,251 筆（2,851 不同案例）零差異；同 seed 200 audit 前後一致，0 blockers／18 既有診斷。桌手機五工作區、舊還原及全身匯入各 22 項通過，無瀏覽器錯誤／外部 POST。
- [B 報告與檔案清單](reports/catalog-architecture-b-2026-10-25/README.md)、[工具操作與邊界](../knowledge_base/catalog/README.md)、[v1.1 §12](specs/catalog-data-architecture-v1.md#12-b-切換準備交付2026-10-25)。Cooper 已確認本輪 B 驗收通過，授權只提交並 push 本批文件、schema、驗收工具與 CI 設定；其他未提交內容保留。Git 與該提交 CI 的實際結果另行核對，不將授權當成已成功交付。下方 A 及文件交付段落保留為歷史，B 的最新授權與狀態以本段為準。


## 神情姿態文件整理、原稿歸檔與姿勢去向盤點（2026-10-24，已驗收、授權交付）

- 依 Cooper 授權，只整理 4 份神情姿態／躺姿文件的狀態與歷史標示；P1–P4、P5a 已完成，P5b 延後。保留原決策、實作證據與英文範例，不改產品行為或目錄資料架構 B。
- 將原專案目錄的 3 份早期草稿逐位元組複製歸檔；躺姿原稿與 Git `6d07242` 完全相同，保留恢復指標而不重複複製。來源檔、其他未追蹤資料及備份仍留在原位置。詳見[歸檔索引與 SHA-256](archive/2026-10-24-expression-pose-drafts/README.md)。
- [姿勢去向盤點](姿勢整理_舊資料去向.md)補齊 79 筆舊肢體變化、78 筆支撐資料及五類 53 個現有動作的 ID、來源與驗收依據；修正四足跪姿來源，分開資料隱藏、隨機資格與出圖驗收。保留舊英文及 A 基準。
- Cooper 已驗收上述兩輪文件整理，授權合併為一批提交並 push main；僅 10 份文件，其他未提交內容保留。本批只做文件／連結與原稿完整性檢查，不改程式或啟動 B、P5b；實際 Git 交付結果以本批提交及遠端核對為準。

## 目錄資料架構 v1.1：A 對齊驗收通過、授權交付（2026-10-24）

- Cooper 已驗收原 A，後續明確授權只對齊最新 main `2f56438804e751de4556060b293231966d6ea3b3`。舊 `0746b28` 基準／目錄快照原位保留且 SHA 不變；文件合併保留上游全身角色匯入紀錄。Cooper 已確認本輪對齊驗收通過，明確授權僅提交並推送 A 文件、基準與驗收工具；其他未提交內容保留，B–E 未授權。
- 新獨立 revision 補 170 固定案例、5 組來源與匯入 API 流程、10 份 JSON／Markdown 收藏；連同原 A 共 2,851 個不同案例。三套重播 3,251 筆皆零差異（含重複 audit）。正式資料格式、renderer、存檔契約與 ID 沒有新增改動。
- 本輪完整 1,821/1,821、Prompt Quality 754/754、lint／build／資料檢查通過；同 seed200 audit 與乾淨最新 main 完全相同，0 blockers／18 diagnostics。桌手機新匯入與舊流程各22項通過，五工作區、六輸出複製／DLL傳遞、收藏回填及無來源停用均正常，無瀏覽器錯誤／外部 POST。
- [最新 A 對齊報告](reports/catalog-architecture-a-alignment-2026-10-24/README.md)、[原 A 驗收歷史](reports/catalog-architecture-a-2026-10-24/README.md)、[v1.1 規格](specs/catalog-data-architecture-v1.md)、[基準操作說明](../webapp/src/lib/engine/catalogBaseline/README.md)。B 的 schema／完整性 CI、C 的 JSON 來源切換與歷史 ID 登記簿均未實作；不能重錄基準消除未驗收遷移差異。

## 觀察式抓拍匯入全身角色照（2026-10-24，本機驗收通過）

- 依使用者核准示意圖，拍攝人物新增「匯入全身角色照」，取用切入抓拍前一般單人預覽的完整人物與穿搭快照，以「生成摘要」兩列呈現。完整來源、配色、選值與全身 reference 保留；重抽抓拍不更換人物。提供重新匯入／回一般拍攝調整，詳見 [匯入 v1](specs/observation-capture-full-body-import-v1.md)。
- 原一般設定保留，角色卡來源沿用；A／C 匯入模式欄位停用並顯示提示。六輸出、JSON／Markdown 收藏還原及重載保留資料；不擴充雙人、特殊主體、圖片上傳或純文字反向解析。
- 新增 9 項測試；Node 22 前端 1711/1711、Prompt Quality 755/755、lint／build 通過；同 seed 200 strict audit 與基線一致，0 blockers／22 既有 diagnostics。桌面／手機與 639／641px 面板斷點、現行五工作區、匯入重抽與收藏回填檢查通過。外部出圖未驗證。
- **使用者已確認本機驗收通過，授權僅提交並推送本批。** 功能提交 `d469a32` 已交付至 `origin/codex/shirt-black-bottom`；使用者後續授權 CI 通過後合併 main，透過 PR #15 在隔離工作目錄整合，保留其他未追蹤文件。

## DLL：FLUX 3 Base INT8 模型檔名修正（2026-10-24，已推送 main／四項 Functions 已部署）

- Cloud 模型庫實際檔名為 `flux3-image-klein-base-int8-convrot.safetensors`，已修正 DLL 模板原本的底線名稱，以處理 `UNETLoader value_not_in_list`。保留 Base INT8、50 steps／CFG3.5、關閉擴寫及所有 UI／請求契約。[規格、證據與驗證](specs/comfy-flux3-klein-v1.md#cloud-模型檔名修正2026-10-24本機完成尚未部署)。
- Functions 106/106、lint、前端相關45/45及 diff-check 通過；僅後端模板與測試／文件變更，未重跑前端全套或版面驗收，未付費生成。修正 `66a47ce` 已推送 main，Submit／WorkspaceSubmit／Status／Quota 四項 Functions 於台北 12:41 核對為 ACTIVE／Node24，Secret／環境／資源保留，其餘七項服務 metadata 不變；匿名 POST401／正式站 CORS OPTIONS204 共8項通過。[部署證據](reports/flux3-filename-2026-10-24/deployment.json)。正式站新生成請求使用已更新後端；真實出圖、扣額與下載仍待驗收。

## Prompt 工作台：自訂攝影附加（2026-10-21，使用者已驗收）

- 附加指令新增「自訂附加」與多行攝影備註，可單獨或搭配參考圖及四款既有模板；關閉保留本次文字、清除移除，重新生成或離頁重設。預覽／複製／明確帶入 DLL 完整版使用相同最終文字，快速面板、原始輸出、收藏與其他工作區不變。詳見 [規格與驗證](specs/page1-prompt-appendices-v1.md)。
- main `90ed932` 上實作；相關33/33、完整1770/1770、Prompt Quality745/745、lint／build通過，同 seed200 strict audit前後完全相同（0 blockers／18診斷）。桌面1440×1000／手機390×900共28項檢查，48次六輸出剪貼簿比對、DLL草稿保護／reload與五工作區通過，無新錯誤或橫向溢出。
- 使用者已驗收並授權僅提交／推送本批；依要求移除附加區說明文字，保留按鈕、狀態及輸入框。移除後 lint／build、桌面／手機版面與附加操作再次通過。Git 與 Pages 交付結果以本批提交及 Actions 為準。只用隔離瀏覽器及本機模擬，外部 POST 為0，其他未提交內容保持不變。


## DLL：Qwen 2.1 v1.3b LoRA（2026-10-21，已推送 main／四項 Functions 已部署）

- Qwen 2.1 新增「套用 v1.3b LoRA」開關，預設關閉；強度預設 0.7、0–1／0.05 刻度。三快速面板及完整版進階設定共用，保留 25 steps／CFG1／Euler／simple 與原 Prompt。詳見 [規格與驗證](specs/comfy-qwen21-lora-v1.md)。
- Qwen／Asian Mix 各自保存強度，草稿／快照／歷史／Seed 沿用與額度分桶保留實際 variant；MOSS 固定 0.7 不變。只新增固定 LoRA 接線，無任意工作流或檔案輸入。
- Node22 前端 1766/1766、Node24 Functions 106/106、兩端 lint、前端 build 通過；桌面1440×1000／手機390×900五個現行工作區、三快速面板、兩張模擬及歷史／reload通過，無新 console warning/error、破圖或橫向溢出。
- 功能提交 `fe28d86` 已推送 main；Submit／WorkspaceSubmit／Status／Quota 四項 Functions 已成功部署至 virtualphotographystudio／us-central1，均 ACTIVE／Node24。Secret、環境與資源配置不變，其餘七項服務 metadata 不變；匿名 POST401／正式站 CORS OPTIONS204 共8項通過。[部署及健康檢查紀錄](specs/comfy-qwen21-lora-v1.md#後端部署結果)。
- main 推送觸發既有 Pages CI，正式前端發布狀態以對應 Actions 為準。未新增付費生成；先前 GUI 對照成功不代替真實 DLL API 的私有模型可見性、扣額與下載驗收。


## 開扣襯衫套裝固定黑色下身（2026-10-20，使用者已驗收）

- 僅「開扣短袖襯衫熱褲」「開扣長袖襯衫包臀裙」的下身固定黑色，套裝主色／完整造型色系只影響襯衫。主 MJ 增加限定例外，保留可見上衣主色與黑色下身名稱；其他套裝、ID、圖片與舊英文回填不變。詳見 [規格及驗證](specs/shirt-outfit-black-bottom-v1.md)，Public contract `1.62.0`。
- 8 項專項測試含所有色票、隨機色、雙人、固定構圖、裁切、閉合外套、匯入與還原；另以修改前 486 組其他套裝六輸出與資料雜湊確認不變。完整前端 1702/1702、Prompt Quality 746/746；同 seed 200 strict audit 仍是 0 blockers／22 項既有 diagnostics。
- lint／build、KB sync／Python／資產及 diff-check 通過；隔離瀏覽器 1440×1000／390×900 共 23 項檢查與 14 張截圖檢視通過，六輸出收藏還原正常。5175 為另一工作目錄的服務，本批以 5176 驗證，無新錯誤、破圖或橫向溢位。
- 最新 main `bdfe2c7` 整合驗證：前端1744/1744、Prompt Quality745/745、聚焦17/17、lint／build／資料檢查通過；同 seed audit 前後0 blockers／18 diagnostics，桌手機23項與14張截圖通過。舊分支與最新 main 測試數量分開記錄，未覆寫歷史基準。
- 使用者已確認實際 Prompt，並於 2026-10-20 授權將 `codex/shirt-black-bottom` 合併最新 main 及推送。以隔離目錄整合，原有未追蹤文件與其他工作目錄保留；整合驗證與發布結果見本次規格。

## DLL：完整版等寬版面與置頂生成操作（2026-10-20，本機驗收通過）

- 依核准示意調整完整版為左右等寬，生成／加入待生成移到左欄上方並隨捲動固定；常用參數並排、Prompt可收合／編輯、Seed快捷清空、LoRA進階設定與精簡額度。保留三快速面板與既有生成／儲存契約。詳見 [規格及驗證](specs/dll-workspace-layout-v1.md)。
- 直接在現有 main 工作目錄實作，原 detached 目錄未動。前端1736/1736、相關40/40、lint、build通過；桌面／手機／兩組斷點、五工作區與三快速面板檢查通過，無新console warning/error或水平溢出。
- 本機模擬驗收入口 `http://127.0.0.1:5175/Virtual_Photography_Studio/?dllAcceptance=1`。無付費生成；本機未配置Firebase，實際登入額度待驗收。使用者已確認本機驗收通過並授權本批 commit／push 到 main；Pages 結果以對應 Actions 為準，本批不需部署 Functions。

## DLL：Asian Mix LoKr 可調強度（2026-10-20，已合併 main／四項 Functions 已部署）

- Z-Image-Turbo BF16 新增「套用 Asian Mix LoKr」，首次選模型預設關閉；開啟後可用滑桿／數字調整 0–1（間距 0.05，預設 1）。INT8 不提供此開關，MOSS 仍固定 0.7。詳見 [規格與驗收](specs/comfy-asian-mix-lokr-v1.md)。
- 固定使用已匯入 Cloud 的 v7.0-R-rev1 FP32 檔案；強度跟隨快速設定、完整版草稿、任務快照、歷史沿用與結果 metadata，額度樣本／快取按強度隔離。原基底工作流及 Prompt 不變。
- Node22 前端 1736/1736、Node24 Functions 102/102、兩端 lint、前端 build、diff-check 通過。桌面1440×1000／手機390×900檢查現行五工作區、三快速入口與完整版；開關、0／空白／超界、滑桿刻度、快照隔離、歷史沿用／reload、兩張模擬完成，無新 console warning/error 或頁面橫向溢出。
- 功能提交 `3d9cc30` 已依使用者授權快轉合併並推送 `main`，觸發 GitHub Pages CI／發布。`comfyCloudSubmit`、`comfyCloudWorkspaceSubmit`、`comfyCloudStatus`、`comfyCloudQuota` 已部署至 `virtualphotographystudio/us-central1`，四者 ACTIVE／Node24，Secret、環境與資源配置保留，其他七項服務 metadata 完全不變。匿名 POST401／正式網站 CORS OPTIONS204。詳見 [部署紀錄](specs/comfy-asian-mix-lokr-v1.md)。真實 DLL API 私有模型可見性、扣額、下載與不同強度效果尚待驗收。
- 後續依使用者要求直接在 `main` 開發，不再建立功能分支；已寫入 `AGENTS.md`。目前 main 位於 `/Users/cooperfu/.codex/worktrees/moss-optional-lora/Virtual_Photography_Studio`。原專案目錄停在 detached `e9e7745`，為避免新版 main 覆蓋四份內容不同的同名未追蹤文件；全部66個未追蹤檔已驗證內容未變。請接續現有 main 工作目錄，不要自行清理原目錄。

## DLL：MOSS 與可選 LoRA（2026-10-20，已發布正式版與四項 Functions）

- DLL 完整版與三個現用快速面板新增 MOSS-Image SFT INT8；核取「套用 MOSS LoRA」以固定強度 0.7 套用本對話已匯入的相容命名副本，首次選模型預設關閉。初版 1K、六比例、30 steps／CFG 3、直接使用 DLL Prompt，預設一張、可選兩張依序生成。詳見 [MOSS／LoRA v1](specs/comfy-moss-lora-v1.md)。
- 兩個固定 modelKey 保留草稿、任務快照、歷史沿用／Seed、查詢恢復與額度樣本隔離；未新增任意 LoRA 或工作流編輯、storage migration 或 HF token 收集。原模型模板保持 byte equality，Prompt engine、Saved Cards 不改。
- Node22 前端 1735/1735、lint／build；Node24 Functions 98/98、lint 通過。桌面1440×1000／手機390×900檢查現行五工作區、三個快速入口、LoRA 開關、草稿重載、歷史沿用、兩張模擬及中斷查詢恢復；無新 console error/warning、破圖或 document 橫向溢出。證據見規格與 design-qa。
- 功能提交 `295c46d` 已推送 `origin/codex/moss-optional-lora` 並快轉 `origin/main`；[Actions 39376331565](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/39376331565) 四項工作全成功，2026-10-20 13:46（台北）完成 Pages。正式資產與瀏覽器均確認 MOSS 選項、LoRA 開關與 0.7 強度；檢查後還原模型選項，無 console warning/error。
- `virtualphotographystudio/us-central1` 的 `comfyCloudSubmit`、`comfyCloudWorkspaceSubmit`、`comfyCloudStatus`、`comfyCloudQuota` 已部署，四者 ACTIVE／Node24，Secret、應用設定與資源配置保留；其餘七個 Functions metadata 未變。匿名 POST 均 401、正式網站 CORS OPTIONS 均 204。部署工具僅為 WorkspaceSubmit 補上框架環境標記 `FUNCTION_SIGNATURE_TYPE=http`，未新增 Secret。實際紀錄見 [規格](specs/comfy-moss-lora-v1.md)。
- 使用獨立工作目錄、分支 `codex/moss-optional-lora`，原工作區及其他參考資料保留。本批沒有付費生成，GUI 的先前成功出圖不代替 DLL API 驗收，私人 LoRA 的 API 可見性、扣額及原圖下載待後續驗證。


## B 區選擇器九宮格版面（2026-10-21，本機實作）

- 姿勢選擇改成左邊 3×3 方形按鈕（站姿蹲姿坐姿／跪姿躺姿上身互動／全無隨機任意；第三排直接選、虛線框）、右邊與九宮格同高的摘要卡（選全無、隨機、任意時顯示說明）；手機上下排列；欄位說明文字簡化。Prompt 不變。規格 [pose-ui-v2 §1](specs/pose-ui-v2.md)。

## B 區頭部（2026-10-21，已推送 main，8889085，指定動作選擇器改版第二部分）

- 「頭部」成為獨立一組（新欄位 `headPostureId`）：全無／隨機＋頭部微微側傾、下巴微抬、下巴微收、頭靠近肩膀、頭部微微後仰，可搭配任何動作；與視線並存時合併成一句；視線選低頭時，下巴微抬與頭部後仰停用。全部隨機會把頭部設為隨機。規格 [pose-ui-v2 §5](specs/pose-ui-v2.md)。
- 驗證：沒選頭部時 1492 筆輸出與 main 逐字相同、strict audit 相同；全部隨機因多一次抽籤而位移；`npm test` 1761/1761、Prompt Quality 745/745、lint、build、sync、Python、公開資產、diff-check；瀏覽器 1440×1000／390×900。

## B 區指定動作選擇器改版（2026-10-21，已推送 main，第一部分）

- 主介面改為全無／隨機／任意三張卡＋六顆分類按鈕（站姿、蹲姿、上身互動、坐姿、跪姿、躺姿）＋已選動作摘要卡；分類按鈕開只列該類動作的彈窗，卡片左圖右文（2:3 圖片格先預留，示意圖須自製、不用參考照片）。手勢、表情、視線永遠顯示：手勢依動作鎖住並顯示原因，換動作時不適用的手勢清回全無；備注移除。規格 [pose-ui-v2](specs/pose-ui-v2.md)。
- 第一部分 Prompt 輸出與 main 逐字相同（已推送 main，38238b4）。
- 驗證：1642 筆輸出比對相同、strict audit 相同；`npm test` 1755/1755、Prompt Quality 745/745、lint、build、sync、Python、公開資產、diff-check；瀏覽器 1440×1000／390×900。

## 坐姿與跪姿動作庫 v1（2026-10-21，已推送 main，62702d3）

- 舊自由組合的坐姿 10 個、跪姿 6 個轉成指定動作（accepted，加入隨機，手空著可配通用手勢）；原本中景與胸上省略的沿用省略。坐具之後比照躺姿表面由場景提供；四足跪姿不轉（已有兩個撐地動作）。紀錄 [pose-library-sitting-kneeling-v1](specs/pose-library-sitting-kneeling-v1.md)。
- 驗證：與 main 比對既有輸出逐字相同，全部隨機只因抽到不同動作而改變；strict audit 相同；`npm test` 1754/1754、Prompt Quality 745/745、lint、build、sync、Python、公開資產、diff-check；瀏覽器 1440×1000／390×900。

## 蹲姿動作庫 v1（2026-10-21，已推送 main，3681356）

- Z-Image 同場段落整理 v1（版本 C）：開頭補 `of one young adult woman`；機位方位標籤在幾何句已寫明時刪除；環境光句併入光線句；側面幾何句改 `She is positioned completely sideways`。只改主 Z-Image，其他輸出與選擇快照不變；場景在前順序保留，主體在前（B）留作實測對照。公開輸出契約 `1.63.0`。規格 [z-image-scene-first-tidy-v1](specs/z-image-scene-first-tidy-v1.md)。
- 隨機配件去重 v1：隨機抽到的頭部配件、耳環、頸部、腰部、襪類、鞋款若已被套裝或衣物寫過（例如套裝內建的 choker、腰帶、鞋），從其餘候選重抽；只在重複時多抽一次亂數，鎖定的配件不動。規格 [accessory-dedupe-v1](specs/accessory-dedupe-v1.md)。
- 配件合成一句 v1：一般單人的頭、臉、頸部配件改成一句 `She wears …`（分號分項，眼鏡名稱在前），GPT 放身份句之後、Z 放人物段落最後、Nano 取代兩處舊寫法；Z 與 Nano 刪填充詞與預設配戴方式；Nano 表情句去掉重複 expression。主 MJ、選擇快照不變。規格 [accessory-sentence-v1](specs/accessory-sentence-v1.md)。
- 服裝描述順序 v1：上衣與下身改成「衣物名稱 → 版型／褲腰 → 穿法 → 圖案」，`layered over` 接內搭衣物名稱而不是它的版型；解開褲頭不再寫 `pants`；雙肩露出輸出句改成 `slid down off both shoulders and hanging around both upper arms, both arms still in the sleeves`（目錄原文不變）。凍結基準以測試專用開關維持舊順序。規格 [wardrobe-modifier-order-v1](specs/wardrobe-modifier-order-v1.md)。
- 手勢英文第二階段改寫：17 句改成不替服裝與髮型下結論、去掉露骨詞與鏡頭用語、25 字左右；撥瀏海改成通用的撥頭髮；上拉上衣保留露胸下緣意圖（含蓄用詞），洋裝時略過；遮胸保留未穿上衣意圖，新增單臂橫擋遮胸。規格 [pose-gestures-wording-v2](specs/pose-gestures-wording-v2.md)。
- 新增「道具」欄（手勢旁，`propId`）：舊道具 10 個＋單手拿著眼鏡（從手勢搬來）＋拿著打開的書，共 12 個；所有動作皆可選、不篩選衝突；隨機背面機位不抽碰臉道具；眼鏡需穿搭有眼鏡；鏡子自拍時鎖住；面板的隨機不強加道具。規格 [pose-props-v1](specs/pose-props-v1.md)。
- 舊版 18 個手勢放回手勢欄（穿搭互動 6、鏡頭互動 4、眼鏡 3、臉部與頭髮 5）：手空著的動作可選，眼鏡 3 個另可配蹲姿與躺姿；缺少外套／下身／眼鏡時選項停用並標示，生成時缺少則略過；隨機只抽 7 個；鏡頭互動 4 個拿掉鏡頭用語。英文改寫為第二階段。規格 [pose-gestures-legacy-restore-v1](specs/pose-gestures-legacy-restore-v1.md)。
- 4 組已確認的蹲姿做成指定動作（accepted，加入隨機）；7 組蹲姿手部改成蹲姿專屬手勢（刪肩膀描述、改白話用字），蹲姿只配這 7 句。寬膝在中景與胸上省略動作句。選擇器新增「蹲姿」分類。草案與紀錄 [pose-library-squatting-v1](specs/pose-library-squatting-v1.md)。
- 驗證：與 main 比對既有輸出逐字相同，全部隨機只因抽到不同動作而改變；strict audit 相同；`npm test` 1752/1752、Prompt Quality 745/745、lint、build、sync、Python、公開資產、diff-check；瀏覽器 1440×1000／390×900。

## 站姿動作庫 v1（2026-10-20，已合併 main，PR #14）

- 新增 20 個站姿指定動作：第一批 9 個由舊自由組合站姿改寫（accepted，加入隨機，手空著可搭配手勢）；第二批 11 個依 `Docs/站姿/` 參考圖（pending，可手動選、不進隨機）。通用手勢增為 8 句（新 4 句不進隨機）。選擇器分類「站立動態」改名「站姿」、pending 動作加「未驗收」小標、「隨機」說明更新。出圖實測延後到神情姿態改版完成後統一進行（Cooper）。草案與紀錄 [pose-library-standing-v1](specs/pose-library-standing-v1.md)。
- 驗證：與 main 比對，代表性、預設隨機、既有動作×景別逐字相同；全部隨機 150 組只因抽到不同動作而改變；strict audit 相同；`npm test` 1748/1748、Prompt Quality 745/745、lint、build、sync、Python、公開資產、diff-check；瀏覽器 1440×1000／390×900。比對工具 `scripts/dump_prompt_outputs.mjs`。

## 神情姿態 v2：P5a 介面層清理（2026-10-20，已合併 main，PR #12；P5b 延後）

- 依 Cooper 決定，P5 分兩步：P5a 清掉介面與工作台層的自由組合殘留和 4 個孤兒檔（Prompt 不變、不重產基準）；P5b 再刪引擎中只服務舊組合的程式。範圍見 [P5 清理範圍](specs/expression-pose-v2-p5-cleanup-scope.md)，紀錄見 [實作計畫 §8](specs/expression-pose-v2-implementation-plan.md)。
- 驗證：612 組與全部隨機 150 組與 P4 逐位元組相同、strict audit 相同；`npm test` 1728/1728、Prompt Quality 737/737、lint、build、sync、Python、公開資產、diff-check；瀏覽器 1440×1000／390×900。分支 `claude/pose-v2-p5-cleanup`。
- P5b（刪引擎舊組合程式）延後（Cooper 2026-10-20）：逐 fixture 調查約 2.4 萬列基準會變，且會失去手動坐具、仰躺 surface-led、近距離蟲眼站姿等契約；等站姿／坐具類指定動作補齊後再評估。見 [清理範圍 §6](specs/expression-pose-v2-p5-cleanup-scope.md)。

## 神情姿態 v2：P4 新 B 面板（2026-10-20，已合併 main，PR #11）

- B 單人只剩姿勢、手勢、表情、視線（Cooper 依示意圖確認）。手勢只在動作的手空著時出現（目前是趴躺動作）；視線取代頭部方向，沿用既有頭部英文，背面只留回眸；明確選了其他視線時，環繞隨機不抽背面（Cooper 選 B）。自拍移到 E 構圖與視角的「拍攝方式」，生成前轉成既有自拍手部／鏡子道具，Prompt 與舊鎖定逐字相同。舊自由組合欄位在工作台與套用 Saved Card 時清除。
- 驗證：未使用新欄位時 612 組輸出與 P3 逐字相同；場景隨機時，全部隨機只有頭部句改變（鎖定可躺場景時還會加上手勢句）；strict audit 與 P3 相同；`npm test` 1731/1731（連跑 2 次）、Prompt Quality 738/738、lint、build、sync、Python、公開資產、diff-check；瀏覽器 1440×1000／390×900。細節與已知限制見 [實作計畫 §7](specs/expression-pose-v2-implementation-plan.md)。分支 `claude/pose-v2-p4-panel`。

## 神情姿態 v2：P3 躺姿機位與表面（2026-10-20，已合併 main，PR #10）

- 47 個場景加上躺姿表面（逐字取自場景英文，Cooper 審核定案）；躺姿動作會寫成 `She lies on her stomach on the white bed surface …`。E「構圖與視角」新增躺姿機位（全無／隨機／正上方俯拍／斜上方俯拍／貼地平視／從頭頂方向／從腳底方向 △），只在躺姿動作下取代俯仰與環繞。姿勢「隨機」只在鎖定的可躺場景抽躺姿。D 區顯示可躺表面提示。
- 驗證：代表性 104 組、隨機 200 組與 P2 逐字相同；躺姿輸出 110 組差異只有 35 處表面插入；`npm test` 1718/1718、Prompt Quality 738/738、lint、build、strict audit 與 P2 相同、sync、Python、公開資產、diff-check；瀏覽器 1440×1000／390×900。細節見 [pose-library-lying-v1 §7](specs/pose-library-lying-v1.md)。分支 `claude/pose-v2-p3-lying`。

## 神情姿態 v2：P2 姿勢選單機制（2026-10-19，已合併 main，PR #9）

- 姿勢選單＝全無／隨機／任意／各指定動作。未動時為全無（Cooper），不再從舊「姿勢與肢體語言」目錄自動抽姿勢；隨機在生成時從已驗收、非躺姿的 9 個動作抽一個並記入快照；任意輸出第三輪定案的 B 句。姿勢區或全域「全部隨機」改設為隨機並清空自由組合身體層（頭部仍隨機、道具保留）。
- 驗證：代表性與指定動作 412 組逐字不變；隨機樣本以鎖定重播證明只有姿勢相關差異；MJ natural 基準 71 組以 `scripts/rebaseline_mj_natural_fixtures.mjs` 重產；`npm test` 1709/1709（連跑 2 次）、Prompt Quality 738/738、lint、build、strict audit exit 0、sync、Python、公開資產、diff-check；瀏覽器 1440×1000／390×900。細節見 [實作計畫 §5](specs/expression-pose-v2-implementation-plan.md)。分支 `claude/pose-v2-p2-menu`。

## 神情姿態 v2：P1 動作資料（2026-10-19，已合併 main，PR #8）

- 方向（Cooper 定案）：B 神情姿態改以指定動作為主體，姿勢選單＝隨機（從動作庫抽已驗收動作）／任意（交給模型的 B 寫法）／全無／各指定動作；自由組合之後移除，舊 Saved Cards 不需還原。規格 [expression-pose-v2](specs/expression-pose-v2.md)、計畫 [implementation-plan](specs/expression-pose-v2-implementation-plan.md)、躺姿 [pose-library-lying-v1](specs/pose-library-lying-v1.md)、決策 [decisions](decisions/2026-10-17-expression-pose-direction.md)。
- P1：11 個指定動作改成帶部位標記的子句（逐字切分，串回後與原文相同），加 family／手部模式／表面需求／驗收狀態；11 個依 Cooper 決定視為已驗收。新增躺姿 3 個（側躺抱枕、趴躺腳踝交叉 accepted；趴躺單腿屈起 pending），排在清單最後。隨機池行為未變（P2 處理）。
- 驗證：546 組輸出（含選擇快照與摘要）前後逐字相同；同 seed strict audit 報告與 main 逐位元組相同；`npm test` 1701/1701、Prompt Quality 738/738、lint、build、sync、Python、公開資產、diff-check 通過；瀏覽器 1440×1000／390×900 指定動作對話框顯示 14 組、躺姿分類 5 組、選擇後五種輸出帶入動作，無主控台錯誤。分支 `claude/pose-v2-p1-action-data`。

## 觀察式抓拍整合工作台（2026-10-19，本機驗收通過）

- 依核准示意圖新增一般／抓拍模式、最上方拍攝人物與 A 同步、C 穿搭入口、八項固定／隨機選擇與衝突說明。單人／雙人與穿搭導入保留停用入口。詳見 [整合 v1](specs/observation-capture-workspace-v1.md)。
- B／D／E 部分只接管有效輸出、原值保留；四主與胸上共用抓拍狀態，全身角色照保持站姿 reference。Saved Cards／Markdown 保存實際選值與固定旗標。獨立抓拍導覽退休，舊生成器與 storage 保留。
- 完整測試 1694/1694、Prompt Quality 738/738、lint／build、同 seed 200 strict audit 前後相同。桌面／手機現行五工作區與面板斷點、固定重抽、模式切換、收藏還原檢查通過；保留本機測試收藏 #0SJ4PQ。
- **使用者已確認本機驗收通過，授權提交並推送本批。** 其他 Session 未追蹤文件與參考資料保持原樣，外部出圖尚未驗收。

## 指定動作 v2：11 組整合（2026-10-19，本機待驗收）

- 使用者核准將「動作姿勢」三組單人卡併入 Prompt 工作台 B 區獨立「指定動作」，共 11 組、不需先選基底。B 順序為指定動作／說明、表情與頭部、基底與主要躺姿、肢體與手部、道具與支撐。第 9 頭部可調、第 10 不指定下半身、第 11 保留小貓。詳見 [指定動作 v2](specs/specified-actions-v2.md)。
- 指定動作只接管有效輸出，原選值保存；四主輸出與胸上共用投影，全身角色照保持自然站姿。鏡位矛盾時提示並暫停動作，E 原值保留。舊動作卡／收藏可套用，歷史 Prompt 不改寫；獨立動作姿勢導覽退休，場景／觀察式抓拍仍獨立。
- 前端 1683/1683、Prompt Quality 727/727、lint／build、同 seed 200 strict audit 前後相同（0 blockers／22 既有診斷）。桌面／手機六工作區與 11 組、切換、取消、收藏還原、固定場景接管均已檢查；全新頁面無執行錯誤，無橫向溢位／破圖。保留本機測試收藏 #8VR5ES 供驗收。
- **使用者尚未驗收；本批未 stage、commit、push 或部署。** 其他 Session 的檔案與未追蹤參考資料保留，外部圖像生成尚未驗證。

## DLL_PIC Pro 完整版第一版（2026-10-19，已合併 main／Functions 已部署）

- 新增獨立 DLL 分頁，保留四個快速面板，共用生成任務與圖片；支援來源／自訂 Prompt、草稿、清單、瀏覽器歷史、大圖／雙圖比較、沿用設定／Seed、SeedVR2 放大任務與原圖關係。Prompt engine、Saved Cards 與原選值契約不變。詳見 [完整版 v1](specs/dll-pic-pro-workspace-v1.md)。
- IndexedDB 依帳號保存實體圖片與任務快照；Web Locks、提交前保存、重開只查詢、失敗停止下一筆。新增兩個 Functions 已部署並為 ACTIVE／Node24／Gen2；真實指定 Seed／放大／取消與 Cloud 模型可用性、畫質、扣額待後續驗收。
- 本機一般入口 `http://127.0.0.1:5175/Virtual_Photography_Studio/`；加 `?dllAcceptance=1` 可使用 DEV 專屬、獨立資料庫的免費模擬流程（示例圖不代表實際生成／放大，影片停用）。
- Node22 前端 1677/1677、lint／build；Node24 Functions 91/91、lint 通過。桌面／手機七工作區、820／1100 周邊斷點、來源帶入、保存恢復、比例限制、清單與比較檢查通過。內建瀏覽器未取得下載落盤證據；實體觸控手勢亦待使用者驗收。細節及截圖見規格、`design-qa.md`。
- 使用者本機驗收通過後，另行授權合併 main 與部署新增 Functions。功能提交 `5fc1692` 已 fast-forward 合併 main；`comfyCloudWorkspaceSubmit`、`comfyCloudImageWorkspace` 已部署至 `virtualphotographystudio/us-central1`，原九項服務 metadata 完全相同。兩項匿名 POST 皆 401／UNAUTHENTICATED、OPTIONS 皆 204 且正式網站 CORS 正常，未提交付費工作。Pages 由本次 main push 自動發布，結果以對應 GitHub Actions 為準；部署證據見規格末節，其他 session 的工作保留。

## FLUX 3 Image Klein Base INT8（2026-10-19，Functions 已部署）

- DLL 新增 Base INT8，固定 50 steps／CFG 3.5，關閉自動擴寫、直接採用 DLL prompt；預設 1 張、可選 1／2，沿用先取得第一張才送第二張。1K／2K、六比例使用模型專屬 16 像素對齊，舊模型不變。額度估算使用獨立成功樣本。詳見 [FLUX 整合 v1](specs/comfy-flux3-klein-v1.md)。
- Functions 86/86、前端 1660/1660、雙端 lint、build 通過；桌面／手機五工作區與新模型選項、張數、未登入保護通過。修正長模型名稱造成的 DLL 手機撐寬，無新斷點。未提交付費生成，真實 Cloud 出圖／扣額／下載待驗收。
- 功能提交 `2323bf8` 已推送 origin/main，`comfyCloudSubmit`、`comfyCloudStatus`、`comfyCloudQuota` 已部署且均 ACTIVE／Node24，code hash 更新，Secret 與其餘六項 Functions 不變。Pages 自動發布紀錄當下仍在執行，狀態需另核對；其他未追蹤資料保留。

## 落肩 T 恤英文改寫（2026-10-18，已合併 main，PR #7）

- Z-Image 兩輪實驗都把 `dropped-shoulder … low shoulder seam` 畫成露肩。Cooper 決定改寫且不提肩線、寬窄交給「版型」選項：共用英文 `crew-neck t-shirt, washed cotton jersey, relaxed upper-body proportion`、下胸線版 `crew-neck t-shirt, washed cotton jersey`、MJ 品名 `crew-neck t-shirt`。ID 與中文名稱不變，舊英文加入匯入別名。決策見 [決策紀錄](decisions/2026-10-18-crew-neck-tee.md)。
- 連帶：MJ 品名也是擷取詞庫，特殊穿搭「菱格背心黑寬短褲長襪造型」主 MJ 由 `a T-shirt` 變成 `a crew-neck T-shirt`（更貼近原文，Cooper 確認保留）。中文說明 desc 未改，待決。
- 完整測試 1651/1651（連跑 2 次）、Prompt Quality 721/721、lint、build、同 seed strict audit（問題摘要不變）、sync check、Python、公開資產、diff-check 通過；桌面與手機瀏覽器、Saved Cards 存取還原已檢查。PR #7 已合併 main。

## 五官全無預設日本族裔（2026-10-17，已合併 main，PR #6）

- Cooper 決定：一般主體五官全無時預設日本，推翻 2026-10-14 的「全無不指定」。單人主體句改為 `adult Japanese woman`；雙人兩人都全無時共用句 `adult Japanese women`；只有一人全無時，該位加 `Japanese facial features`。有選五官、混血、角色卡、特殊主體、自訂身份、附圖參考預覽不變。規格見 [預設日本族裔 v1](specs/default-japanese-ethnicity-v1.md)，決策見 [決策紀錄](decisions/2026-10-17-default-japanese-ethnicity.md)。
- 只在渲染時套用（`engine/defaultEthnicity.js`），選擇快照、結構資料、Saved Cards 不變；新主體句已加入人數匯入別名。凍結基準以 `defaultEthnicityTestSupport.js` 的精確反函數比對，雜湊未重算。
- 完整測試 1653/1653（連跑 2 次）、Prompt Quality 721/721、lint、build、同 seed strict audit（問題摘要不變）、sync check、Python、公開資產、diff-check 通過；桌面與手機瀏覽器、Saved Cards 存取還原已檢查。已合併 main（PR #6）。細節見規格 §4。

## Comfy Cloud 圖生影片工作區（2026-10-17，已部署）

- **2026-10-18 真實驗收完成**：Wan／H3 各一次付費生成成功，DLL 播放與下載通過；Wan 實際 5.000 秒，H3 請求 5 秒、實際 5.167 秒含 AAC。額度 2,803.25 → 2,652.39 → 2,516.61 Credits。實測修正 multipart 欄位順序與 `type=image + video/mp4` 回傳相容，已更新 `comfyCloudVideo` 至 revision `00003-pig`；使用者已於 2026-10-18 授權將本批修正與驗收紀錄 commit／push；實際交付以 Git 遠端為準。詳細範圍、下載檔、差額限制與證據見 [真實驗收紀錄](reports/comfy-video-workspace-2026-10-17/live-acceptance.md)。下方未實際生成描述為初次部署時的歷史狀態。

- 使用者核准示意圖與流程後，新增 DLL 圖片／放大視窗的「製作影片」，採大面積雙欄 modal、手機單欄；支援 Wan 3.0 與 MiniMax H3、動作／運鏡、秒數／解析度、額度預估、同圖多結果、播放與 MP4 下載。規格見 [影片工作區 v1](specs/comfy-video-workspace-v1.md)。
- 新增兩個 Functions：`comfyCloudVideo`、`comfyCloudVideoDownload`，沿用 Node 24、Secret 與 allowlist；v2 來源上傳／作業追蹤與 image-only 契約分離。同步追蹤標記、Web Locks、Firestore claim 防重送；中斷後只查詢。下載採受驗證的 6 MiB 分段，避免單次 Functions 回應上限。
- Node 22 前端完整 1644/1644、lint／build；Node 24 Functions 82/82、lint 通過。桌面／手機、820px 斷點、五工作區、模擬成功／失敗／續查／播放／下載已驗證；沒有實際付費生成。最初錯用 Node 25 的 TAP 格式失敗，在指定 Node 22 重跑全過。詳見規格及根目錄 `design-qa.md` 本批附錄。
- 使用者已授權 commit／push／部署：功能 `c18f7ba` 已推送 origin/main，兩個新 Functions 已於台北 22:57 成功建立，Node24／GEN_2／ACTIVE／最新 revision 全量流量，沿用 Secret v1；原七項 metadata 全部不變。匿名 POST 皆401且 CORS 正常，詳見規格部署紀錄。真實兩模型付費生成、扣額、Cloud 可見性與 CDN 下載仍待另行驗收；其他未追蹤文件／參考圖保留。

## 蹲姿專屬手部 v2（2026-10-17，本機實作）

- 七組公開動作：雙肘靠膝自然垂手、雙手沿腿側自然下垂、單手托腮一手自然垂落、雙手托腮、單手在臉旁比 V、雙臂搭膝外展垂手、雙肘靠膝中央垂手。雙手托腮合併成一項，碰嘴角退出公開／隨機但保留歷史還原。規格見 [蹲姿手部 v2](specs/squatting-hands-v2.md)。
- 五個舊 ID 改寫並保留英文 aliases，新增兩個 ID；手部不綁定四組蹲姿、表情、頭部或支撐面。腰上使用可見上身片段，胸上省略與全身角色照既有排除維持，六輸出契約 `1.58.0`。
- Node 22 完整測試 1634/1634、Prompt Quality 721/721、lint／build、同 seed 200 筆 strict audit（前後一致、0 blockers）、sync check、Python 2/2 通過。桌面 1440×1000／手機 390×900 七組切換、六輸出、複製、收藏還原與五工作區檢視通過，無 console/page error、破圖或水平溢出。
- 原有未提交文件及參考資料保留；使用者已授權本批 commit／push，交付以 Git 紀錄為準；未手動部署，正式模型出圖另驗收。

## 蹲姿目錄 v2（2026-10-17，本機實作）

- 公開四組：自然蹲姿、收攏低蹲姿、身體前傾蹲姿、寬膝低蹲姿。採日常放鬆低蹲，腳跟可自然落地或輕抬；收攏取代原側身內容，不綁定視角，寬膝採確認的適度開膝版本。
- 單膝抬起不對稱、低蹲單腿前伸、雙膝合併半蹲退出選單／隨機，原 ID 與舊資料還原保留。手部等獨立選項與接觸／支撐不改。四主輸出共用動作來源，近景依現行投影；全身角色照仍為站姿。契約版本 `1.57.0`，詳見 [蹲姿目錄 v2](specs/squatting-catalog-v2.md)。
- Node 22.22.3 完整測試 1629/1629、Prompt Quality 716/716；lint、build、sync check、Python 2/2 通過。同 seed 200 筆 strict audit 前後一致、阻擋項 0。桌面 1440×1000／手機 390×900 五工作區、四組切換、六輸出與收藏套用通過，無頁面橫向溢出或 console/page error。
- 本機預設 npm 使用 Node 25 時，既有測試執行器兩項報表文字斷言因 spec/TAP 格式差異失敗；指定 Node 22 通過，未修改該測試。正式模型出圖仍待驗收；使用者已授權本批 commit／push，交付狀態以 Git 紀錄為準。保留原工作區文件與參考資料。

## 參考圖人物與穿搭（使用者確認，2026-10-14）

- 以最新 main `9629c4b` 為基底，新增一般單人六組 Prompt 的參考圖人物與穿搭開關，可搭配四種附加指令，只影響預覽及複製。人物外觀／服裝依外部附圖，保留各輸出姿勢／場景／攝影規則、胸上 4:5、全身 9:16、主 MJ F 參數及 Z 畫面文字。
- 同一次 resolved source 做 lazy 投影，不重抽、不清選值、不改收藏／DLL／storage；雙人、角色卡、自訂身份、特殊主體暫不適用。參考圖片需在外部工具附上，未新增上傳或付費生成。詳見 [參考圖預覽 v1](specs/reference-person-preview-v1.md)。
- 原工作區文件與參考資料保留；實作位於 `codex/reference-person-preview` 獨立工作區；使用者已確認並授權 commit／push 與合併 main，交付狀態以遠端核對為準。自動與瀏覽器驗證記錄見 `design-qa.md`。

## 官方規範修正：標點、MJ 比例、全身體態、移除 MJ 胸上、族裔 (2026-10-14)

- 依 [七種輸出 × 官方規範檢視](reports/prompt-official-review-2026-10-13/README.md) 與 Cooper 決定，在分支 `claude/prompt-official-fixes` 完成五組修改，規格見 [官方規範修正 v1](specs/prompt-official-fixes-v1.md)，決策見 [決策紀錄](decisions/2026-10-14-prompt-official-fixes.md)。
- **標點**：新增 `publicPromptPolish`，在 `buildPrompts` 出口修正 `.,`、`She wears,`、句首小寫與比例句後的景別大寫；澀谷招牌文字改為 `"TSUTAYA"`、`"STARBUCKS"`（舊原文保留為匯入別名）。
- **MJ 比例**：F 區「跟隨 PAGE1」且 PAGE1 無比例時，主 MJ 依景別帶入 `--ar`（近景／胸上 4:5、中景 3:4、牛仔／全身／未選 2:3；固定構圖不變）。Saved Cards 匯入與 F 區即時調整共用 `framingAspectRatioForSelection()`。
- **全身角色照**：帶回獨立 Body Type（原位置）；主 GPT 與 GPT 胸上維持省略。`STANDALONE_BODY_TYPE_CONTRACT` 升為 `2.2.0`。
- **MJ 胸上特寫已完全移除**：引擎、輸出卡片、DLL 來源、F 參數連動與契約都已移除；既有 Saved Cards 資料保留不改寫。現在共 6 種輸出。
- **族裔**：所有主體句改為 `20-year-old adult woman`（雙人 `adult women`）；族裔改由五官特徵承接（韓系、冷感、成熟 → Korean；日系、甜美 → Japanese；混血與全無不指定），含 `mj.face` 與 Nano 五官描述。舊英文保留為匯入別名；角色卡（East Asian）不動。新增五官時請依[撰寫指引 A 的「五官族裔」](specs/character-section-a-authoring-guide.md)。
- 驗證：完整測試 1573/1573（連跑 2 次）、Prompt Quality 698/698、lint、build、同 seed strict audit（摘要不變）、資料同步、Python 測試、公開資產、diff-check 全數通過；304 組全輸出比對中 1,814 個變動欄位全部可由核准變更解釋。瀏覽器 1440×1000 與 390×900 六工作區、生成、F 區即時調整、Saved Cards 存取還原檢查通過，無主控台錯誤。
- 已知未處理：雙人測試 `enginePromptPipeline.test.js:934` 與 `enginePromptDeduplication.test.js:58` 未固定 seed 偶發失敗（既有）；`scripts/tests/prompt_audit.test.mjs` 在 main 上即有 1 個失敗且無 CI 入口；`renderAiPrompt` 舊渲染鏈與 `mjSemanticReuse` 待專門清理；`CAUTION` 字樣未加引號。

## PAGE1 全域「全部全無」：main 合併 (2026-10-14)

- 使用者授權將 `be820b3` 的全域「全部全無」單獨移入 main，基底為遠端 `468edac`。一般可省略選項明確設為既有 none，涵蓋單／雙人；人物數量、七個 MJ 參數與四個 Z-Image 畫面文字設定保留，必要成品類型維持寫實攝影。
- 全域操作清除角色／卡片／固定場景／匯入場景接管與普通姿態／道具，丟棄自由仰躺還原暫存；無額外表情不計入摘要，none 景別的普通／車站路徑保留可選俯仰。其他固定場景及真實景別限制維持原規則。規格見 [隨機與全無契約](specs/page1-random-none-control-contract.md)，合併與歷史驗證見 `design-qa.md`。
- 本次不合併同分支的 `e86703e` 指定動作；main 保留既有資料庫報告／架構文件。原功能分支的完整測試／瀏覽器證據屬該分支紀錄；main 移植後的自動驗證與 Pages 發布狀態以本次 GitHub Actions 為準。原工作區的不相關未提交文件與參考資料保留。

## 指定動作：第一批八項與圖片選取 (2026-10-16 整合)

- 使用者於 2026-10-16 授權將 `codex/specified-actions-v1` 合併 main 並發布 Pages；在獨立工作目錄整合，保留 main 已核准的六輸出、參考圖預覽及全域全無。以下 2026-10-13 測試數字為原分支歷史證據；本次整合驗證見 `design-qa.md`，CI／部署以合併提交的 Actions 結果為準。

- 使用者核准的三坐／三跪／兩躺動作已本機實作；PAGE1「B 神情姿態」在姿勢基底後提供按圖選取，每項含參考縮圖及完整中文描述。全數由地面承托，不帶家具或道具；站／蹲尚無第一批候選，不加入隨機池。資料單一來源為 `webapp/src/lib/engine/specifiedActions.js`，規格見 [指定動作 v1](specs/specified-actions-v1.md)，Public output contract `1.56.0`。
- 動作接管主要躺姿、肢體、手部、道具與接觸／支撐；表情和頭部保持獨立。原自由組合選值保存在 raw locks／Saved Cards，取消恢復；姿勢基底或雙人切換清除指定動作，固定場景人物位置／有效姿勢卡優先暫停。預覽重抽保留，姿勢區／全域批次隨機退出指定動作並遵循既有道具保留範圍。
- 第 8「仰躺屈腿交疊・雙臂沿身側」接管地面與場景，光線仍可調整；場景 snapshot 僅保存白名單純量欄位，重新載入／收藏還原後取消仍可恢復。較高優先權接管者解除後不會因取消動作復活已清除的固定場景。四主輸出與 GPT 胸上共用同一解析動作；上身裁切保留姿態，第 8 保留最短地面身份；全身角色照維持自然站姿及 9:16。
- 驗證：新增動作專項 30/30、完整前端 1576/1576、Prompt Quality 713/713、lint／build、sync check、Python 2/2、207 個公開資產與 diff-check 通過。104 組既有代表案例的四主輸出與衍生輸出逐字相同；同 seed `200 / prompt-quality-baseline` strict audit 前後報告相同，0 blockers／22 既有 diagnostics。Vite 既有大型 chunk 提示保留。
- 隔離 Chromium 於 1440×1000／390×900 檢查八動作、停用／取消、表情／頭部、場景重載與收藏還原、重抽／批次隨機及六現用工作區；另驗證 390×640 內容捲動、639／641 圖卡斷點、Tab／Shift+Tab／Enter／Escape、描述剪貼簿逐字比對與固定場景解除後取消。共 38 項檢查通過，無 console error／page error、破圖或 document 橫向溢位；手機圖片伸長已修正並確認正方形比例。截圖與記錄見規格最末完成紀錄。
- 使用者已驗收本機操作，於 2026-10-13 授權本批 commit／push。提交推送至 `codex/specified-actions-v1`，Git 交付以遠端 SHA 核對為準；因 `main` 推送會自動發布 Pages，本批不合併至 main、不部署。原有不相關文件變更與未追蹤參考資料保留；未送出外部圖像生成，實際模型的姿勢精準度由後續圖片驗收確認。

## 主 Midjourney 自然精簡 (2026-10-11)

- 體態補充已本機實作：主 MJ 將六種有效獨立 Body Type 對應為核准自然短句，「全無」不輸出；雙人保留 A/B 歸屬，相同體態合併一句。取消對話中的 CRT 極短測試版，場景／光線／成像維持原文。角色卡、自訂身份及特殊主體不套用此六種映射。Public contract `1.54.0`，MJ description／AI length `2.1.0`，見 [主 MJ 規格補充](specs/midjourney-natural-main-v1.md)。
- 使用者核准僅更換 PAGE1 主 `midjourneyPrompt`：所有既有主模式採最多四段自然英文，獨立體態採核准短句、尺寸省略，穿搭只留可見單品名稱，保留人物身份、原姿勢與構圖、場景光線及選定風格／成像；MJ 參數尾綴不變。其他五組輸出（含 MJ 胸上）、其他工作區、原始資料與儲存契約不變。此核准例外取代下方歷史主 AI 保留體態及服裝細節的規則，見 [主 Midjourney 自然精簡 v1](specs/midjourney-natural-main-v1.md)。
- 主 MJ 專用名稱表涵蓋 286 個目錄 ID 與 33 張角色卡的預設層；角色卡選定層可與 PAGE1 空缺層混搭，雙人保留單品歸屬。選值／summary／structured／Saved Cards 保留完整資料；已儲存舊文字不批次重寫，套用選值重新生成時才使用新版。
- 體態補充驗證（Node 22.22.3）：focused 9/9、完整測試 1526/1526、Prompt Quality 683/683、lint／build／diff-check 通過。986 組固定案例確認主 MJ 移除新增體態句後全文相同，其他五組輸出與資料逐欄相同；另覆蓋六體態／全無 × 五景別、49 組 A/B 組合及各模式。相同 seed 200 組 strict audit 前後皆 0 blockers／22 既有診斷。1440×1000／390×900 瀏覽器 24 項檢查、14 張截圖檢視、六現用工作區呈現、CRT 主 MJ 複製及收藏還原通過，無新錯誤、破圖或頁面橫向溢位。證據見規格最末補充完成紀錄。
- 使用者已核准本批 commit／push；交付狀態以 Git 與遠端核對為準，未手動部署。既有不相關工作保留。未送出外部生圖，Midjourney 實際接受情況與影像效果需另行實測。

## GPT 獨立 Body Type 省略 (local, 2026-10-11)

- 使用者核准：主 GPT、GPT 胸上與全身角色照省略獨立 Body Type，雙人主 GPT 分別省略 A/B 來源；成年身份、canonical pose、穿搭與其他有效描述不變。Z、AI 與 MJ 胸上保留同一完整來源，Character Card body／permanent identity／legacy `identityAndBody` 不變，見 [GPT 獨立體態省略 v1](specs/gpt-standalone-body-omission-v1.md)。
- 原選值與結構化 Saved Cards／還原保留，資料庫／UI／storage schema 不改；舊 GPT 體態來源及 aliases 仍解析，省略後純 GPT 文字不能反推出原體態。Public contract `1.52.0`；已完成本機實作與驗證，Git 交付依分支紀錄核對，未手動 deploy；實際 GPT 生圖接受情況待正式輸出實測。
- 驗證：前端 Node 22.22.3，完整測試 1517/1517、Prompt Quality 674/674、lint／build／資料同步檢查／diff-check 通過；同 seed 200 組 strict audit 前後皆 0 blockers／22 項既有診斷。410 組固定案例中非 GPT 1181 份輸出逐字相同，GPT 差異限於獨立體態省略。1440×1000／390×900 瀏覽器 28 項檢查、六現用工作區呈現與 GPT 複製／收藏還原／回填／角色卡匯回皆通過；無新頁面錯誤、溢位或失敗圖片。詳細證據見上述規格，既有 Vite 大型 chunk 提示保留。

## Firebase Functions：Node.js 24 (deployed, 2026-10-09)

- 使用者授權更新 Functions runtime 設定，`functions/package.json`、lock 根 `engines.node` 與 Functions CI 從 20 改為 24。Google 支援時程及本機 Firebase CLI 15.17.0 均已核對 `nodejs24` 支援；前端 CI 的 Node 22、Functions source／共用契約／模板／Secret／allowlist 不變，依賴版本完全保留。詳見 [Node 24 升級與部署規格](specs/firebase-functions-node24-v1.md)。
- 明確使用 Node 24.19.0 完成 engine-strict clean install（337 packages）、Functions 72/72／lint、相關前端 client／shared tests 55/55；七個 callable 載入與匿名保護均通過，供應商 fetch 為 0。前端沿用 Node 22.22.3 的 lint／build 通過；既有 npm 依賴棄用與 Vite 大型 chunk 提示未擴修。未改使用者可見行為、前端 runtime 或 shared source，因此未重跑完整 Prompt suite／瀏覽器流程；前批既有服裝隨機 fixture 例外保留。
- 已 commit／push `c552423bf574a180fc834597fdc06250eebabb05`，交付當時本機與遠端 `main` SHA 一致；本對話前批 Krea 部署紀錄一併交付。使用者另行授權後，2026-10-09 09:10（台北）已將全部七個 Functions 部署至 `virtualphotographystudio/us-central1`：三個 Comfy、現用 `magnificDownloadImage` 與三個隱藏 legacy 生圖服務。逐一核對皆為 Node.js 24／Gen2／ACTIVE、最新 revision 全量流量，Secret 名稱／專案／version 1 綁定沿用；revision／build 見 [部署紀錄](specs/firebase-functions-node24-v1.md#正式部署紀錄2026-10-09)。
- 三個隱藏 legacy 同步目前已提交 source 的 `maxInstances: 2`：Magnific 兩項由舊雲端 20 改為 2，BytePlus 由未明設改為 2。BytePlus 新增公開的 `FUNCTION_SIGNATURE_TYPE=http` 框架標記；所有既有環境值與其他資源設定相同。此批也載入先前核准的共用張數上限 2，未新增 source／UI 修改。
- 七個正式 callable 的匿名空資料 POST 均回 401／UNAUTHENTICATED、本專案登入提示與正式來源 CORS，確認新版容器載入及 handler 正常；未讀取金鑰值、查詢真實額度、提交生圖、下載圖片或寫 Firestore。供應商 TLS／DNS、登入後 Firestore／額度／下載與真實付費生成仍需另外驗收。未追蹤參考資料保留；2026-10-17 唯讀重查七項 Functions 均為 Node 24／Gen2／ACTIVE／us-central1；兩批歷史 Actions 全部成功。當時暫存證據已無法取得，詳見上述規格的紀錄核對。

## DLL：Krea 三版本與逐張生成 (backend deployed, 2026-10-08)

- 使用者核准新增 Krea 2 Medium／Medium Turbo／Large；所有 DLL 模型預設 1 張，張數只提供 1／2，切換模型重設為 1。三份固定 Krea 模板由 Downloads 的 `api_krea2_t2i.json` 派生，原檔未修改；皆為 1K，支援既有 DLL 比例中的 1:1／4:3／16:9／9:16／4:5，拒絕 3:4／2K，不猜精確像素。來源 Prompt、模型舊 keys、Saved Cards、隱藏 legacy provider、LoRA 與 runtime 邊界不變，見 [Krea 與逐張生成規格](specs/comfy-krea-sequential-generation-v1.md)。
- 選 2 張時，所有 provider 都先取得第一張最終圖像結果並更新畫面，再送第二次單張請求。Comfy 使用兩個固定 request ID，第二張排除已知第一張 seed；第一張失敗不送第二張，第二張失敗保留第一張，不自動重送。保留原 pending storage key，以 version 2 記錄序列；舊單任務可唯讀續查。網路／缺圖／儲存／回調失敗保留追蹤及已取得圖片；續查只查已提交 ID，不代送 planned 第二張。跨頁 Web Lock、清追蹤 ID 比對及 client／server uid guard 防止競態與送錯帳號。
- Krea 沿用 Partner Node 伺服端 Secret，合作夥伴費用不以 GPU 秒數推算，只提供 Credits／刷新與暫不估算提示。原五個 Comfy 模型單張工作流／採樣不變，每個 job 仍一張，原擴散模型的單張額度樣本仍適用。此批未查詢真實費用、權限或額度。
- 驗證：Functions 72/72、前端聚焦 51/51、雙端 lint、前端 build、78 個相關文件本機連結／diff-check 通過。首次完整測試唯一失敗為新 Krea fixture 原傳 2K，已依正確的 1K 契約修正，未放寬 production 尺寸拒絕。重跑完整前端 1372/1373，唯一失敗為未修改的 `engineOutfitPresetDressCleanup.test.js:627` 隨機抽到頭部主導近景後仍要求完整裙身拉鍊來源。以 Node 24.19.0／固定 seed `latex-fixture-1` 在 HEAD `5792226` 的唯讀 snapshot 與目前工作區重現相同失敗；test／engine SHA256 相同，證據 `/tmp/vps-head-latex-baseline-4ch5admo/manifest.json` 及兩份 fixed-seed-test log。保留該既有不穩定測試，不擴修服裝／Prompt。既有 Vite 大型 chunk 提示未擴修；本次 Krea／client／追蹤／共享契約全數通過，未宣稱完整套件全綠。
- Chromium 隔離來源於 1440×1000／390×900 檢查五工作區載入及四個 DLL 面板、11 個可見模型的預設／1-2 張控制、Krea 比例停用／固定胸上 4:5、逐張 loading／兩張成功／第二張失敗／回應遺失後 reload 唯讀回收／放大關閉／未登入保護與鍵盤 focus／Tab／Enter。所查狀態無 console warning/error、page error、破圖或 document 橫向溢出；未重驗手機 D 區既有標題工具列溢出。生成均採本機 mock，觀察到外部 POST 為 0，不代替付費出圖。截圖 `/tmp/vps-krea-desktop-{loading,success,preview}.png`、`/tmp/vps-krea-mobile-{success,partial,lost,recovered,preview,unsupported,login-error}.png`，結果 `/tmp/vps-krea-browser-results.json`／`/tmp/vps-krea-surface-results.json`。隔離儲存未動到使用者收藏／登入／待查任務；原未追蹤參考資料夾保留。
- 驗證瀏覽器與本次 5175 服務已關閉。已 commit／push `162cd4f71aca7536f5398cf482499589c8eb2015` 至 `origin/main`，遠端 SHA 一致。2026-10-09 重查 GitHub Actions [37749256835](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/37749256835)，Functions／frontend quality、build／Pages deploy 全部成功，前端於 2026-10-08 16:41:46（台北）發布。此結果更新前次仍在執行的查核快照。
- 使用者另行授權後，2026-10-08 16:28（台北）已從上述 commit 部署 `comfyCloudSubmit`／`comfyCloudStatus`／`comfyCloudQuota` 至 `virtualphotographystudio/us-central1`。三者 ACTIVE、最新 revision 全量流量，分別為 `comfycloudsubmit-00007-jup`／`comfycloudstatus-00008-buc`／`comfycloudquota-00003-hek`，共用 build `9c76a8cd-159a-4146-9797-d4c89bd0ab64`。Secret v1、環境設定、allowlist 與 Node.js 20 維持不變；其他四個 Functions 的 CLI metadata 不變，未部署 rules／index。三個未登入 callable 檢查均回 401／UNAUTHENTICATED，正式來源 CORS 正確，未執行供應商操作；詳細證據見 [部署紀錄](specs/comfy-krea-sequential-generation-v1.md#部署紀錄2026-10-08)。
- Krea 與逐張生成的前端發布已完成；未查詢真實額度或提交付費生成，真實節點權限、單張／兩張依序出圖、下載、扣額與圖片品質仍需驗收。上列 2026-10-08 部署沿用 Node 20；2026-10-09 的七項 Node 24 遷移紀錄見上方 Firebase Functions 段落，依賴版本未升級。

## 頭部主導近景 (local, 2026-10-07)

- 使用者核准在構圖景別尾端新增「頭部主導近景」：頭頂至下巴占畫面高度 50–60%，完整臉部／下巴、少量頭頂留白，下方仍見肩膀、上身、手臂與周邊可辨識場景。開放高位俯視、平視、正上方；鳥瞰等七個不相容視角停用，原不相容選值暫顯全無並保留，切回其他景別恢復。不綁鏡頭、比例或頭部姿勢，正上方不自動加入抬頭。來源 `knowledge_base/camera_and_lighting.md`，見 [頭部主導近景 v1](specs/head-dominant-framing-v1.md)。
- 三主輸出保留同一完整來源；新主景別 GPT/Z 高位與正上方採近距離相機句，避免繼承胸上公尺距離。共用 `chestUp` 可見範圍，兩組胸上衍生維持胸上／4:5及原距離，全身角色照維持完整 9:16。追加新 ID `camera:景別構圖-framing:頭部主導近景:10`，舊 ID／順序／來源及 storage schema 不變；文字回填在新景別已辨識時補認三個開放視角，完整收藏保留 latent 視角。Public contract `1.48.0`、固定景別契約 v5、GPT spatial `1.3.0`。
- 驗證完成：新景別／回填與 codec 30/30、兩個目錄相關檔案 31/31、完整前端 1346/1346、Prompt Quality 592/592、lint/build、同步 check、Python 2/2、206 公開資產及 diff-check 通過。110 組舊景別／角度 selection 與六輸出 SHA256 相同；同 seed `200 / prompt-quality-baseline` strict 前後 blocking 均 0，diagnostics 28→22，僅既有穿搭／泳裝場景與近重複類別。兩個完整清單／順序檢查已追加新選項；肚臍環測試固定全身與 seed，避免隨機近景合法裁掉肚臍。歷史快照不改寫；既有 Vite 大型 chunk 提示未擴修。
- 桌面 1440×1000／手機 390×900 已檢查五工作區、新視角停用／恢復、正式回填、三主來源與三衍生邊界、GPT 複製及獨立測試收藏套用；所查狀態無破圖或 console warning/error，新 E 區無橫向溢出。手機 D 標題操作列既有溢出沿前批記錄，未擴修。正常來源景別與角度還原全無，9 張既有收藏只讀；不宣稱重生成後六預覽逐字還原。剪貼簿與 viewport 還原，驗證分頁／服務已關閉；截圖 `/tmp/vps-head-desktop.png`、`/tmp/vps-head-mobile.png`。使用者已於 2026-10-08 授權本批 commit／push，交付狀態以 Git 遠端核對為準；未手動部署。原未追蹤參考資料夾保留；圖片效果待使用者實測。

## 澀谷站前：主角融入同一人流（本機修訂，2026-10-07）

- 依 `Docs/1007` 實測回饋與使用者核准，改為主角是密集人流中的一員，行人從身旁、前方與後方不同方向經過；共享空間、透視、環境光及隨距離自然改變的表觀尺寸。路人穿著混合色彩與款式，不逐人指定、不要求同樣大小、不改主角服裝與姿勢。
- 保留 QFRONT／TSUTAYA／STARBUCKS、名稱／ID／順序與既有鏡頭控制；同步唯一場景來源及同一 ID 的 Z 低機位 pin。新增上一版全文 alias，最初八公全文 alias 仍保留；收藏原文不批次改寫。Public contract `1.47.0`、scene priority `1.3.0`。
- 驗證完成：專項 10/10、聚焦 110/110、完整前端 1337/1337、Prompt Quality 583/583、lint/build、資料同步 check、Python 2/2、206 公開資產及 diff-check 通過；200 同 seed strict blocking 0、既有 28 diagnostics 未增加。隔離瀏覽器桌面 1440×1000／手機 390×900 確認五工作區、六预覽、上一版回填與測試收藏套用，無 console/page error 或破圖；D 場景標題操作列既有手機溢出另記於規格，未擴修 UI。本次服務與瀏覽器已關閉，使用者 storage、收藏與未追蹤參考圖未動。尚未 commit／push 或部署；真實生成比例及穿搭多樣性待使用者實測。詳見 [澀谷人潮規格](specs/shibuya-station-crowds-v1.md)。

## 澀谷站前：地標背景與三層流動人潮 (local, 2026-10-07)

- 已依使用者核准原位修改「戶外：澀谷站前廣場人潮邊緣」：以澀谷站前及 QFRONT 玻璃立面、TSUTAYA／STARBUCKS 招牌、大型廣告螢幕為背景；主角周圍前、中、後景是朝不同方向行走的多樣人潮，近處路人局部切入畫面邊緣。移除八公廣場／人潮外緣限制及舊地面清單，不鎖鏡頭、朝向或姿勢。名稱、ID、順序、分類、既有 tags 及隨機池不變，見 [澀谷人潮 v1](specs/shibuya-station-crowds-v1.md)。
- 五組含場景輸出沿用各自投影／精簡政策，Z 的四種低機位保留新版人潮與近前景路人，不再換成純商業立面；其餘 44 個低機位來源優先規則不變。GPT 區段結構及全身角色照無場景的邊界不變。舊完整英文加入 location alias，Saved Cards 原文不批次改寫，還原後生成採新版。Public output contract `1.46.0`、scene-detail priority source `1.2.0`；歷史 JSON baseline 不改，精確 test-only inverse 只回溯該 ID 的核准場景來源。
- 驗證：專項 10/10、完整前端 1337/1337、Prompt Quality 583/583、lint/build、資料同步／check、Python 2/2、206 個公開資產及 diff-check 通過。兩個舊測試已同步當前來源：低機位 matrix 避免把 map 索引當自訂資料庫，舊地面規則只接受不可變歷史全文及精確 alias 中的三句來源。200／prompt-quality-baseline strict 前後均 blocking 0、28 既有 diagnostics，分類／範例未增加；既有 Vite 大型 chunk 提示不在本次範圍。
- 瀏覽器 `1440×1000`／`390×900` 已檢查新版來源、舊完整英文回填、既有收藏還原及五工作區載入；未發現 console warning/error 或破圖。手機 D 場景區既有三顆標題操作鈕不換行，`查看光線定位對照` 造成 document 411px／client 375px 的橫向溢出；對應 JSX／CSS 本次未改，其他工作區與人物區檢查無溢出，不在本次場景資料範圍擴大修正。截圖 `/tmp/vps-shibuya-desktop.jpg`、`/tmp/vps-shibuya-mobile-output.jpg`。複製按鈕出現成功提示，但自動化剪貼簿讀取為空，未宣稱 byte round-trip 已驗證。
- 原固定車廂、人物位置、普通場景隨機模式與 MJ HD 設定已從介面還原；9 張既有收藏未增刪。回填會依既有行為重新解析選項及重新生成隨機預覽，沒有原始完整 locks 備份，因此不宣稱所有 latent 選值或六預覽逐字還原。viewport 已重設、驗證分頁與本次 5175 服務已關閉。原未追蹤參考圖資料夾保留；使用者於 2026-10-07 授權本批 commit／push，交付狀態以 Git 遠端核對為準，未手動部署。未呼叫外部圖像模型，真實人潮密度、招牌辨識及自然遮擋待使用者實測。

## DLL：INT8／Ideogram／Seedream 三模型 (deployed, 2026-10-06)

- 使用者核准新增三份 API workflow；DLL 追加 `Comfy Cloud · Z-Image-Turbo INT8`、`Comfy Cloud · Ideogram 4.5`、`Comfy Cloud · Seedream 5.0 Pro`，每次一張、1K／2K、六種比例。Downloads 原檔未修改。模型／尺寸／seed／最終節點由 `functions/src/comfyModels.js` 管理；原 Z／Qwen 工作流、storage、續查／下載及 Prompt engine 不變。詳見 [三模型擴充規格](specs/comfy-cloud-model-expansion-v1.md)。
- Ideogram 採 Medium、Magic Prompt off、10,000 字元上限；Seedream Thinking off、watermark false，4:5 Custom，其他尺寸採官方 preset。兩模型 seed 上限 2^31−1；伺服端透過 v2 `extra_data.api_key_comfy_org` 提供 Partner Node 驗證，不進入模板、任務記錄或前端。API 尺寸支援不代表真實出圖已驗收。
- 三模型共用餘額／刷新。INT8 至少三筆同工作流成功樣本才估算且不混原 Z；Ideogram／Seedream 有合作夥伴計費，只顯示「此模型暫不估算張數」，不以 GPU 秒數猜總成本。
- Functions 63/63、前端 1326/1326、雙端 lint、前端 build、diff-check 通過；唯讀 Cloud schema 確認兩 Partner Node 與 INT8 三模型檔案存在，24 組尺寸／參數核對通過。1440×1000／390×900 五工作區、新模型、固定 4:5、未登入保護及額度模擬刷新檢查正常，完整 App 無 console warning/error、破圖或橫向溢出。截圖 `/tmp/dll-models-{desktop,mobile}.png`、`/tmp/dll-models-quota-{desktop,mobile}.png`。
- 已 commit／push `0c3a9211e072547378278cffab54a4f89d751b03`；GitHub Actions `37401555769` 四項工作均成功，正式 Pages 的 DLL asset 已包含三模型與合作夥伴額度提示。使用者另行授權後，2026-10-06 14:35（台北）已部署 `comfyCloudSubmit`、`comfyCloudStatus`、`comfyCloudQuota` 至 `virtualphotographystudio/us-central1`。三者 ACTIVE、最新 revision 全量流量，分別為 `comfycloudsubmit-00006-cow`、`comfycloudstatus-00007-yez`、`comfycloudquota-00002-jij`；共用 build `0337ff76-33ae-45cd-a297-8bf94ad53b38`。Secret v1／allowlist 沿用，其他四個 Functions 的 CLI metadata 語意不變，未部署 rules／index。
- 正式 Pages 沿用既有登入，三個新模型 1K／9:16 額度查詢均讀回 4,086 Credits（14:36 快照）；INT8 顯示樣本不足，Ideogram／Seedream 顯示暫不估算，Seedream 手動刷新通過。瀏覽器 1732×757 無 console warning/error 或文件橫向溢出，截圖 `/tmp/dll-models-live-deployment.png`。原 DLL 設定已還原，既有上次任務追蹤與收藏未操作，未提交新付費生圖；真實生成、下載、耗額、Partner Node 執行權限與效果仍待驗收。部署 CLI 提示 Node.js 20 將於 2026-10-30 停止支援部署，本次未升級。使用者未追蹤參考資料夾保留。

## 創可貼造型胸貼：手指尺寸與兩枚限定 (local, 2026-10-06)

- 已依使用者實測回饋原位修訂為手指用創可貼尺寸，每枚約 4 × 1 公分、每側一枚橫向單條、總共兩枚；薄柔不透明布料平貼肌膚，墊片／細孔降為低調細節，保留自然角度差異。UI 名稱、ID `wardrobe:上身-tops:創可貼造型胸貼:45`、順序、配色、圖案與隨機池不變。Public output contract `1.45.0`，見 [創可貼造型胸貼規格](specs/bandage-pasties-v1.md)。
- 六組可見輸出完整保留新版來源，衣襬及短版不適用規則不變；精確來源判斷只涵蓋該款新舊身份。舊完整英文加入 `legacyPromptAliases`，舊文字仍可回填，歷史收藏原文不批次改寫，還原後生成採新來源。未修改其他單品、GPT 結構、模型組裝或 storage schema。
- 已通過專項 8/8、完整 frontend 1323/1323、Prompt Quality 572/572、225 組既有上身／景別 selection 及六輸出雜湊不變、lint/build、資料同步／check、Python 2/2、206 個公開資產及 diff-check；同 seed `200 / prompt-quality-baseline` strict 前後報告相同，blocking 0、28 項既有 diagnostics。既有 Vite 大型 chunk 提示未處理，本次不擴大重構。
- 瀏覽器 1440×1000／390×900 已驗證選項、六組新來源與複製，以及五工作區完成載入後的版面；無 console warning/error、破圖或頁面橫向溢出。獨立 5177 舊測試卡原文仍為初版，桌面／手機還原後六組採新版；舊完整英文回填亦通過。正常 5175 原設定與六預覽逐字還原、9 張收藏保留，5177 原六預覽亦還原、1 張測試卡未增刪。剪貼簿及 viewport 還原，臨時分頁與兩個測試服務已關閉。截圖 `/tmp/vps-bandage-small-desktop.png`、`/tmp/vps-bandage-small-mobile.png`。
- 使用者已於 2026-10-06 授權本批 commit／push，交付狀態以 Git 遠端核對為準；未手動部署，保留原未追蹤參考資料夾。未呼叫外部圖像模型，尺寸與數量的實際圖像效果待使用者實測。

## adidas 三線外套與長褲 (local, 2026-10-05)

- 已依核准追加「愛迪達立領三線外套」及「愛迪達三線運動長褲」，各 20 詞英文。外套保留立領／前拉鏈／平滑 tricot／雙袖三線；褲裝保留全長／平滑 tricot／鬆緊抽繩腰／褲管外側三線。兩件獨立選擇、配色及版型沿用現有控制。ID 尾碼分別 `22`／`33`，Public output contract `1.44.0`；見 [adidas 三線服裝 v1](specs/adidas-trackwear-v1.md)。
- 外套支援既有拉鏈開合及捲袖；沿用不透明閉合內搭遮蔽。褲裝限定 metadata 讓「扣子解開拉鏈微開」不適用：UI 停用／暫顯全無，六輸出與摘要省略無效來源，原 selection 保留，切回相容褲款恢復。單人與 A/B 各自解析。沿用原六輸出組裝，胸上省略褲裝，全身恢復，沒有品牌專用 renderer 或 storage 遷移。新增候選進入原隨機池。
- 已通過專項 33/33、165 組舊單品／景別 selection 及六輸出雜湊比對、舊 ID／名稱核對、lint/build、資料同步／check、Python 2/2、206 個公開資產及 diff-check。200／prompt-quality-baseline strict 前後均 blocking 0、28 既有 diagnostics；新增抽樣候選使字數統計略變，診斷分類／範例未增加。Vite 大型 chunk 提示維持既有狀態。舊褲裝數量斷言同步新增選項後，相關專項 49/49、重新執行完整 frontend 1323/1323 及 Prompt Quality 572/572 全數通過。
- 瀏覽器 1440×1000／390×900 已驗證新選項、停用／恢復、短版／半拉鏈／捲袖／全拉上遮內搭、六輸出與複製來源，以及五工作區載入／版面。無新增 console warning/error、破圖或 document 橫向溢出。正常 5175 原設定與六預覽逐字還原、9 張收藏保留；獨立 5178 來源以正式文字回填、儲存 1 張測試卡、切換舊款再收藏還原，桌面／手機六預覽均逐字一致。截圖 `/tmp/vps-adidas-desktop.png`、`/tmp/vps-adidas-mobile.png`。剪貼簿及 viewport 已還原，兩個驗證伺服器已關閉。
- 使用者已於 2026-10-05 授權本批 commit／push，交付狀態以 Git 遠端核對為準；原未追蹤參考資料夾保留。未呼叫外部圖像模型，實際圖片由使用者實測。

## 上身單品：創可貼造型胸貼 (local, 2026-10-05)

- 已按使用者核准追加「創可貼造型胸貼」：兩枚獨立貼片，每側一枚橫向單條；短圓角長方形不透明布料、中央墊片及兩端細孔，角度略有自然差異，不要求僵硬對稱。英文來源 32 詞，新 ID `wardrobe:上身-tops:創可貼造型胸貼:45`；既有 X形胸貼與其他單品的 ID、文字及位置不變。Public output contract `1.43.0`，詳見 [創可貼造型胸貼 v1](specs/bandage-pasties-v1.md)。
- 精確來源保留白名單加入此款；六輸出在可見時完整保留同一來源一次，沿用 X形胸貼的衣長銜接／衣襬排除與短版不適用規則。配色／圖案、單人／雙人、完整造型及閉合外套優先權、Saved Cards 與文字回填沿用原架構。新款加入既有上身隨機池，新增候選可能改變隨機抽取；不改明確選定的舊款來源或 storage schema。
- 驗證完成：專項 162/162、完整前端 1317/1317、Prompt Quality 566/566、lint/build、資料同步與 Python 2/2、206 個公開資產及 diff-check 通過。225 組明確舊上身／景別的 selection 與六輸出雜湊保持相同。嚴格稽核同 seed `200 / prompt-quality-baseline` 前後報告逐字相同，blocking 0，既有服裝／場景診斷 25 項及近似重複 3 項未增加；Vite 大型 chunk 提示仍在。舊選項清單的數量斷言已同步新款，修正後完整套件重新跑完並通過。
- 瀏覽器 1440×1000／390×900 已驗證新選項、六組來源、複製與五工作區載入／版面；所檢查狀態無新增 console error/warning、破圖或頁面橫向溢出。在原本 0 張收藏的獨立 5177 本機驗收來源，以正式文字回填、儲存 1 張測試卡、切換舊款後從收藏還原；桌面／手機六預覽均逐字相同。正常 5175 原設定與六預覽已還原，原 9 張收藏保留；剪貼簿清回原先空值、viewport 重設、暫存分頁及本次兩個測試伺服器關閉。截圖 `/tmp/vps-bandage-desktop.jpg`、`/tmp/vps-bandage-mobile.jpg`。
- 使用者已於 2026-10-05 授權本批 commit／push，交付狀態以 Git 遠端核對為準；未手動部署，原未追蹤參考資料夾保留。未呼叫外部圖像模型，貼附角度與實際畫面仍需使用者實測。

## 上身版型：胸下短版緊身／合身 (local, 2026-10-05)

- 已完成核准新增的「短版緊身」「短版合身」，附加於原五項版型尾端，僅手動單選。兩句英文各 9 詞，衣襬統一止於胸部下緣正下方；39 款一般上身含既有短版逐款審核縮短來源，保留材質、領口、袖型與裝飾，覆寫衝突衣長及衣身鬆緊。五款胸罩／泳裝／胸貼不適用；未選用新項時原單品、舊版型及隨機池不變。Public output contract `1.42.0`，詳見 [胸下短版上身版型 v1](specs/underbust-top-fit-v1.md)。
- 有效短版暫停紮入、半紮、腰下打結及上身衣襬遮下身；自然放出改用同一胸下來源。UI 暫顯全無並提示，原選值保留，切回相容條件恢復。外套、下身、Body Type 與完整造型優先權不變；單人／雙人各自解析。六輸出從同一解析來源投影，臉部近景省略畫面外衣長，胸上及全身衍生保留；文字回填辨識完整新版型與已審核服裝片語，Saved Cards 原 schema／ID／還原相容性保留。
- 驗證完成：專項 66/66、完整前端 1308/1308、Prompt Quality 557/557、lint/build、資料同步、Python 2/2、206 個公開資產及 diff-check 通過。154 組舊 selection 與六輸出逐字相同。同 seed `200 / prompt-quality-baseline` 嚴格稽核前後逐字相同，blocking 0、既有服裝／場景診斷 25 項及近似重複 3 項未增加；Vite 大型 chunk 提示仍在。
- 瀏覽器 1440×1000／390×900 驗證長版／既有短版、兩項新版型、複製、停用／恢復、雙人、近景／衍生來源與文字回填／收藏還原；五工作區未發現新增 console error/warning、破圖或頁面橫向溢出。正常原選項與六預覽逐字還原，9 張收藏保留；獨立 5176 本機驗收環境增加 1 張測試卡（共 2 張），桌面／手機還原後六預覽逐字相同。截圖 `/tmp/vps-underbust-desktop.jpg`、`/tmp/vps-underbust-mobile.jpg`。
- 使用者已於 2026-10-05 授權本批 commit／push，交付狀態以 Git 遠端核對為準；未手動部署或送外部圖像模型生成。剪貼簿與 viewport 已還原，暫存分頁及兩個測試伺服器已關閉。原未追蹤參考資料夾保留。

## 外套穿法 v2：四種手動單選穿法 (local, 2026-10-05)

- 已完成核准的「衣襬遮住部分下身」「披在雙肩（不穿袖）」「披在單肩（不穿袖）」「袖口捲至前臂」。附加於既有外套穿法清單尾端，首批只手動選用；舊 ID、順序、隨機池、storage schema、三組主輸出及三組衍生欄位不變。Public output contract `1.41.0`，詳見 [外套穿法 v2](specs/outerwear-styling-v2.md)。
- 新英文依外套 → 圖案 → 開合 → 穿法 → 內搭次序組裝；六組可見且相容時完整保留同一來源一次，不做 renderer 短版。透明外套衣襬採共用透視變體；衣襬須有同人物獨立褲／裙並排除短版，捲袖只適用七款已標記外套。不穿袖披肩排除半扣／半拉鏈／完全閉合及雙手拉開外套動作；全閉合仍可保留有效衣襬與捲袖。衣襬／捲袖於胸上／臉部近景整段省略，全身衍生重新保留。UI 暫顯全無及不適用提示，來源選項不清除，切回相容條件恢復。雙人各自解析；Saved Cards／文字回填沿用原架構。
- 驗證完成：包含收藏相容性的專項 73/73、完整前端 1293/1293、Prompt Quality 542/542、lint/build、資料同步、Python 2/2、206 個公開資產及 diff-check 通過；204 組舊外套 selection 與六輸出完全相同。同 seed `200 / prompt-quality-baseline` 嚴格稽核前後逐字相同，blocking 0，既有服裝／場景診斷 25 項及近似重複 3 項未增加；Vite 大型 chunk 提示仍在。
- 瀏覽器 1440×1000／390×900 完成四種選項、複製、透明、閉合、短版停用／恢復、披肩與開合／手部互斥、裁切／全身來源及雙人披肩檢查；五工作區無新增 console error/warning、破圖或頁面橫向溢出。正常 Saved Cards 保留 9 張並測試篩選；另在原本 0 張卡片的獨立 5176 驗收來源新增 1 張本機測試卡，桌面／手機實際驗證文字回填及修改後從收藏還原。回填先排除完整上衣衣襬來源，避免把其內含的短片語誤判成外套穿法；還原核對選項與有效來源，未指定欄位沿用既有重新生成機制。測試卡保留在獨立來源。原 5175 工作台選項、六組預覽及剪貼簿已還原，viewport 重設，驗證分頁及本次測試伺服器已關閉。截圖 `/tmp/vps-outerwear-{desktop,mobile}.jpg`；紀錄 `/tmp/vps-outerwear-browser-checks.json`。文字／介面已驗證，外部圖像效果待使用者實測。使用者已於 2026-10-05 授權本批 commit/push，交付狀態以 Git 遠端核對為準。既有未追蹤參考資料夾保留。

## 手持波板糖：嘴前部分遮嘴 (local, 2026-10-05)

- 使用者核准將「手持波板糖」改成單手握糖棒，將大型彩色旋紋波板糖的扁平圓盤放在嘴唇正前方、部分遮嘴，鼻眼保持可見。正式英文 35 個空白分隔詞；不指定左右手，不加入咬糖或含糖。沿用 `hand-hold-whirly-lollipop` ID、名稱與清單位置；來源在 `webapp/src/lib/engine/poseComposerOptions.js`，詳見 [嘴前波板糖規格](specs/whirly-lollipop-mouth-v1.md)。Public output contract `1.40.0`。
- 舊完整英文保留為 `legacyPromptAliases`，Saved Cards 原文不批次改寫，還原後重新生成採新來源。另項「含著圓形棒棒糖｜右手持棒」與 legacy 知識庫「咬著波板糖」不變。`face_action` 沿用隨機背面／後三分之四排除規則，明確 lock 仍保留。支援的三組主輸出與兩組胸上衍生完整保留同一來源一次；較緊裁切、全身角色參考、固定場景位置接管、四點支撐與仰躺路徑沿用既有範圍。
- 驗證完成：專項 129/129、完整前端 1278/1278、Prompt Quality 527/527、lint/build 與 diff-check 通過。180 組非目標道具六輸出與 selection、11 個其他道具資料前後完全相同；歷史 Saved Card 原文保留，重新生成採新來源。相同 `200 / prompt-quality-baseline` 嚴格稽核前後相同，blocking signals 0；既有服裝／場景診斷 25 項、22 組未增加，既有 Vite 大型 chunk 提示仍在。
- 瀏覽器 1440×1000／390×900：新版選項、五組支援輸出各保留來源一次、牛仔中景／緊裁切切換、複製及清除選擇通過；五工作區載入檢查無 console error/warning、破圖或頁面橫向溢出。六組原始預覽逐字還原，工作台原設定與剪貼簿已還原，viewport 已重設、驗證分頁已關閉，既有本機伺服器保留。截圖 `/tmp/vps-lollipop-desktop.png`、`/tmp/vps-lollipop-mobile.png`；稽核與瀏覽器紀錄 `/tmp/vps-lollipop-{before,after}-audit.log`、`/tmp/vps-lollipop-browser-checks.json`。未呼叫外部圖像生成，影像效果由使用者後續實測確認。使用者已於 2026-10-05 授權本批 commit/push，交付狀態以 Git 遠端核對為準。原未追蹤參考資料夾保留。

## DLL：Comfy Cloud 剩餘額度與估算 (local, 2026-10-05)

- 核准實作剩餘 Credits、依目前模型／解析度／比例的預估張數、重新整理與更新時間；只在 Comfy 模型顯示。失敗保留舊值，切換帳號／設定清除舊狀態，至少三筆同工作流成功樣本才估算。詳見 [額度規格](specs/comfy-cloud-quota-v1.md)。
- 新增唯讀 `comfyCloudQuota`，沿用既有 Secret／allowlist；查詢帳號餘額與目前 uid 的 DLL 歷史，不改生成、Prompt、storage 或收藏契約。30 秒快取；官方當日換算為 USD 1 = 211 Credits，執行時間每秒 0.266 Credits，估算不等同實際扣款。
- 前端完整 1272/1272、Functions 54/54、雙端 lint、前端 build 與 focused checks 通過；桌面 1440×1000／手機 390×900 五工作區及模擬刷新／錯誤／登入狀態驗證完成。真實 adapter 唯讀餘額約 4,154 與 Cloud GUI 相符；已知兩模型 1K／9:16 各一筆有效樣本，不足三筆，因此無張數估算。未新增付費生成。
- 使用者授權後已部署 `comfyCloudQuota` 至 `virtualphotographystudio/us-central1`，revision `comfycloudquota-00001-len`、Secret version 1。localhost 以 Nailai 帳號登入，Z／Qwen 1K、9:16 均讀回 4,154 Credits，樣本不足提示與手動刷新通過；完整 callable＋Firestore 路徑已驗證。部署後曾短暫出現 Cloud Run 憑證驗證拒絕，重試後恢復；唯讀核對 IAM 與既有 status 服務相同，沒有修改權限或宣稱根因已確定。
- 真實畫面 1440×1000／390×900 檢查通過，console 無錯誤／警告、手機無橫向溢出；截圖 `/tmp/dll-quota-live-1440.png`、`/tmp/dll-quota-live-390.png`。使用者已授權本批 commit/push；正式 Pages 發布狀態以推送後 Actions 為準。本機已登入預覽保留，viewport 已重設。CLI 提示 Node.js 20 將於 2026-10-30 停止部署支援，另有 firebase-functions 版本更新提示，本次未升級依賴。

## DLL：依介面標註精簡控制區 (2026-10-05)

- 使用者授權八項瀏覽器標註調整：移除可見說明、Key 狀態及 Prompt 來源／模型／比例／張數四個標題，保留選單與輔助閱讀名稱；各工作區 description 保留為區域的輔助閱讀描述。API Keys 視窗及既有生成條件不變。模型／解析度或相容性提示改放在「生成圖像」上方，共用 DLL 的四個工作區一致套用。
- PAGE1 右側 DLL 欄由最高 190px 改為桌面 260px；260px 由三欄 grid 控制，1100px 以下沿用原單欄滿寬規則，其他工作區不強制 260px。沒有複製瀏覽器暫時標註樣式，也未更動 Prompt、storage、provider 或 Comfy 後端。
- 專項 17/17、完整前端 1270/1270、lint/build 與 diff-check 通過；既有 Vite 大型 chunk 提示仍在。1440×1000／390×900 六工作區檢查無 console 警告／錯誤、破圖或頁面橫向溢出；1101／1100px 斷點檢查通過。已檢查來源／模型／解析度切換、胸上 4:5 鎖定、unsupported 停用提示、API Keys 開關與 Escape、本地示範圖預覽／放大；未提交付費生成。截圖 `/tmp/dll-ui-before-1440.png`、`/tmp/dll-ui-after-1440.png`、`/tmp/dll-ui-after-390.png`。本機服務保留供使用者繼續調整。
- 使用者於 2026-10-05 授權本批 commit／push，前端採 main 既有 GitHub Pages 流程發布；Git 與正式網站交付狀態以實際遠端核對為準。原未追蹤參考圖資料夾保留，本次未修改或部署後端 Functions。

## Comfy Cloud：新帳號已授權、兩模型真實 1K 驗收通過 (2026-10-05)

- 使用者授權加入 `nailai7981.ai@gmail.com` 的生圖／下載權限，保留 `cooperfu.615@gmail.com`。已部署 `comfyCloudSubmit`、`comfyCloudStatus`、下載 fallback `magnificDownloadImage` 至 `virtualphotographystudio/us-central1`；Comfy Functions 綁定 `COMFY_CLOUD_API_KEY` version 1，未讀取 Secret 值。沒有部署舊供應商生圖 Functions 或更改收藏 rules。
- 前端收藏權限檢查原本會將新帳號從共用 Firebase session 登出，已改為保留登入、Favorites 僅存本機；收藏的雲端讀寫仍需原 allowlist 及 Firestore rules。設置顯示新帳號與 Sign Out。Firebase Auth 驗證可能先初始化 named Admin app，另補 default app 檢查，避免 Comfy 任務資料庫初始化失敗。
- 實測發現 Comfy 的 Job Output 及 Asset `content_type` 都可能為空。保留最終節點及 image 類型限制，以對應 Asset 的 PNG 檔案路徑補 MIME；按 asset ID 取短效簽名 URL，拒絕需金鑰的 content route。成功但缺圖片時保留本機追蹤，避免誤清除後再扣費。診斷不輸出 API 金鑰、Prompt 或簽名參數值；詳見 [整合文件](specs/comfy-cloud-integration-v1.md)。
- 已以新帳號、同一中性紅色馬克杯 Prompt，各提交一次 Z-Image-Turbo／Qwen-Image-2.1 的 1K、1:1、一張。均成功預覽、放大、下載為 1024×1024 PNG；Z 原任務修正後靠 GET 續查取回，沒有第二次生成。Seed 分別為 `44094747575631`／`117363328541623`。下載原檔位於 `/Users/cooperfu/Downloads/dll_pic_pro_1791132052123_1.png`／`dll_pic_pro_1791132179660_1.png`。只確認這兩個任務，未量測扣額度數字、其他比例／2K 或 GUI 同 seed 效果一致性。
- Functions 45/45、前端 1270/1270、雙端 lint、前端 build 與 diff-check 通過；既有 Vite 大型 chunk 提示仍在。localhost:5175 的 1440×1000／390×900 五工作區載入及登入顯示檢查無 console error、破圖或頁面橫向溢出，Qwen 原任務在完整 App 的桌面／手機續查及預覽也通過。截圖 `/tmp/comfy-nailai-settings-{1440,390}.jpg`、`/tmp/comfy-qwen-main-1440.jpg`、`/tmp/comfy-qwen-live-390.jpg`。127.0.0.1 非既有 Firebase 授權登入網域，真實登入改用已授權的 localhost；未擴大網域設定。臨時驗收頁已移除，viewport 已重設，測試伺服器已關閉。
- 後端已部署；使用者於 2026-10-05 授權本批 commit／push，前端採 main 既有 GitHub Pages 流程發布。Git 與正式網站交付狀態以實際遠端核對為準。原未追蹤參考圖資料夾保留。部署提示 Node.js 20 將於 2026-10-30 停止部署支援，執行環境升級另行安排。

## DLL：隱藏 BytePlus / Magnific 介面 (local, 2026-10-04)

- 使用者不再使用這兩家服務，要求隱藏 UI。八個模型透過既有 hidden 規則移出所有 DLL 選單，API Keys 視窗移除兩家 Secret 說明列；Gemini、xAI 與兩個 Comfy Cloud 模型保留。舊瀏覽器模型選擇於載入時沿用既有回退邏輯顯示 Gemini，不批次覆寫 storage。後端 Functions、Secrets、provider contract 與 adapter 保留；4:5 支援判斷仍依實際模型，避免 hidden 回退誤標舊 adapter。
- 專項測試 18/18、完整前端 1266/1266、lint/build 與 diff-check 通過，既有 Vite 大型 chunk 提示仍在。桌面 1440×1000／手機 390×900 六工作區檢查無 console/page error、破圖或頁面橫向溢出，四個 DLL 使用工作區均確認選單及 API Keys 不含 BytePlus/Magnific，Comfy 可選。已驗證舊 Magnific 記錄回退、視窗開關；截圖 `/tmp/provider-hide-1440.png`、`/tmp/provider-hide-390.png`。
- 使用者於 2026-10-04 授權 commit／push，交付狀態以 Git 核對為準。本次未部署或修改遠端 Secret；原未追蹤參考圖資料夾保留。

## Comfy Cloud 接入 DLL_PIC Pro v1 (local, 2026-10-04)

- 使用者授權實作付費 Comfy Cloud 串接，暫不使用 LoRA。既有 DLL 新增 Z-Image-Turbo / Qwen-Image-2.1，沿用 Prompt 來源與預覽／放大／下載；單次一張、1K / 2K 約 1 / 4 MP，六種比例含 4:5、9:16。工作流模板源自使用者 API JSON；保留模型與採樣設定，Z 移除未接線 LoRA，Qwen 直接編碼原 Prompt、移除未啟用的改寫分支。既有 prompt engine、Saved Cards、public mappings 與原 storage keys 不變。詳見 [整合規格與啟用流程](specs/comfy-cloud-integration-v1.md)。
- 新增 `comfyCloudSubmit` / `comfyCloudStatus` callable，使用伺服端 `COMFY_CLOUD_API_KEY`、既有登入／email allowlist、HTTP v2。Firestore 按 uid 原子認領 request ID；重複請求只查詢，提交回應不明時保留 uncertain 且不重送。瀏覽器以新 key 保存追蹤，可在重整或換工作區後查詢；結束追蹤需確認，不等於取消／退款。網址有期限，完成後應下載保存。
- 驗證：前端完整測試 1264/1264（其後新增儲存空間保護測試，相關專項再驗證）；Functions 完整測試與雙端 lint、前端 build、diff-check 通過。既有 Vite 大型 chunk 提示仍在。瀏覽器 1440×1000 / 390×900 六工作區載入檢查無錯誤、破圖或頁面橫向溢出；已測登入錯誤、模擬 Z 9:16／Qwen 固定 4:5、排隊→執行→完成、放大／下載、失敗任務續查。截圖 `/tmp/comfy-desktop-final.png`、`/tmp/comfy-mobile.png`；使用獨立測試瀏覽器，沒有更動使用者 Saved Cards。
- 實作已 commit／push `daf23a5` 至 `origin/main`；其後使用者授權 Secret 設定及部署，最新狀態見本文件首節。初次實作時尚未呼叫真實 Comfy API，最新兩模型 1K 驗收見首節；各比例／2K、扣額度數字及 GUI 效果一致性仍待驗收；模擬成功不代表雲端出圖完成。任務認領目前無自動清除政策，提交回應遺失且未保存 job ID 時需人工確認雲端佇列。原未追蹤參考圖資料夾保留。

## X形胸貼：原位替換小罩杯蕾絲胸罩 (local, 2026-10-04)

- 使用者接受平滑、不透明布料的 X 形胸貼實測，授權替換「小罩杯細帶蕾絲胸罩」並修正名稱。正式英文 27 字，描述兩枚獨立貼片、每側一枚、兩條短布帶交叉成 X，以及無罩杯、肩帶或下圍；不補蕾絲、承托或杯緣貼合。來源見 `knowledge_base/wardrobe_and_styling.md`，規則見 [小面積單品規格](specs/minimal-coverage-wardrobe-v1.md)，資料與六組實際片段見 [胸貼確認文件](specs/x-shaped-pasties-v2-six-prompts.md) 及同名 JSON。
- 沿用比基尼上身架構，Public output contract `1.39.0`。原選項 ID `wardrobe:上身-tops:小罩杯細帶蕾絲胸罩:43`、清單位置、單人／雙人選擇與 storage schema 保留；舊名稱與完整英文作相容 alias，Saved Cards 原文不批次改寫，還原／匯入後重新生成採新來源。可見時六組保留同一來源一次，五官特寫沿原規則省略服裝；胸貼排除衣長銜接及衣襬遮下身關係，其他配色／版型／圖案規則不變。
- 驗證完成：專項 142/142、前端 1261/1261、Prompt Quality 526/526、資料同步檢查、Python 2/2、公開資產、lint/build 與 diff-check 通過。同 seed `200 / prompt-quality-baseline` 嚴格稽核前後逐字相同，0 阻擋／28 既有診斷，Vite 大型 chunk 提示仍在。確認資料庫僅一列變動，原 24 組舊款凍結快照、220 組其他上身／景別 selection 與六輸出雜湊、比基尼上下身確認文件的 12 組完整 Prompt 雜湊不變。
- 瀏覽器 `1440×1000`／`390×900` 實選 X形胸貼，六個預覽各完整保留來源一次，Z-Image 複製文字也保留來源；五工作區完成載入與版面檢查，無 console 警告／錯誤或破圖。目標工作台無頁面橫向溢出；手機動作姿勢的 `.action-pose-shell` 既有局部溢出 25px（body 超出 client 1px），相關元件與 CSS 相對變更前 HEAD 無差異，未擴大修正。Saved Cards 維持 9 張且只讀；原選項、六預覽與剪貼簿已還原，viewport 重設、暫存分頁及測試伺服器已關閉。截圖 `/tmp/vps-pasties-desktop.png`、`/tmp/vps-pasties-mobile-item.png`。
- 使用者已授權驗證通過後 commit／push；交付狀態以 Git 核對為準。參考圖資料夾保留，未手動部署；正式六輸出未另送外部圖像模型生成圖片。

## 窄前片細繩比基尼下身：布料描述更新 (local, 2026-10-04)

- 使用者要求先交付上身，再沿同一布料描述架構調整此款下身。原位改為極少量平滑泳裝布料形成小型低腰三角前片，保留高腿口、丁字後片、拉緊的髖側細繩及可見淺壓痕；正式英文 36 字。名稱、ID、列順序與 storage schema 不變，原英文保留作匯入 alias，其他單品與上身正式來源不變。
- Public output contract `1.38.0`；沿用既有四款來源保留判斷，不改 renderer。三個主輸出與全身角色照在下身可見時逐字保留，胸上兩組省略下身及繫繩壓痕；選項仍保存在 selection。規則見 [小面積單品規格](specs/minimal-coverage-wardrobe-v1.md)，單品來源與六組實際片段見 [下身文字確認文件](specs/string-bikini-bottom-fabric-v2-six-prompts.md) 及同名 JSON。
- 驗證完成：專項 124/124、前端 1257/1257、Prompt Quality 522/522、lint/build、資料同步檢查、Python 2/2、公開資產與 diff-check 通過。同 seed `200 / prompt-quality-baseline` 嚴格稽核前後報告相同，0 阻擋／28 既有診斷；Vite 大型 chunk 提示仍在。資料庫確認僅此一列改動，原先 24 組舊款凍結快照及上身原確認基準的六組完整 Prompt 雜湊不變。
- 瀏覽器 `1440×1000`／`390×900` 實選下身，三主預覽及全身角色照完整保留來源一次，胸上兩組省略下身與繫繩壓痕；五工作區載入／版面 smoke 通過，無新的 console 警告／錯誤、破圖或頁面橫向溢出。原選項與六預覽逐字還原，Saved Cards 維持 9 張且只讀；viewport 重設、暫存分頁與測試伺服器已關閉。截圖 `/tmp/vps-bikini-bottom-desktop.jpg`、`/tmp/vps-bikini-bottom-mobile.jpg`。
- 使用者於 2026-10-04 授權 commit／push；交付狀態以 Git 核對為準，未手動部署。使用者參考圖資料夾保留，正式下身 Prompt 尚未送至外部圖像模型實測。

## 小三角細繩比基尼上身：布料描述正式更新 (local, 2026-10-04)

- 使用者接受 Grok Imagine 2.0 的診間實測，核准原位更新此款上身；正式英文採已確認的少量布料與細繩短句，移除該款罩杯、緊密罩杯與杯緣文字。蕾絲胸罩及兩款下身不變。名稱、ID、選項順序與 storage schema 保留，舊版完整英文作匯入 alias；舊卡原文不批次改寫，還原後重新生成採新來源。
- Public output contract `1.37.0`；服裝保留判斷加入精確的新款識別，六輸出沿用原可見性與模式規則。使用者已確認六組輸出都完整保留同一 26 字描述，核准修正實作。詳細規則見 [小面積單品規格的正式更新](specs/minimal-coverage-wardrobe-v1.md)，正式資料列與六組實際單品片段見 [單品文字確認文件](specs/string-bikini-fabric-v2-six-prompts.md) 及同名 JSON；文件依使用者確認範圍只記錄這件上身，不列完整人物／場景 Prompt。
- 驗證完成：專項 121/121、前端 1254/1254、Prompt Quality 519/519、雙人 A/B 的 12 組來源檢查、lint/build、資料同步檢查、Python 2/2、公開資產與 diff-check 通過。前後同 seed `200 / prompt-quality-baseline` 嚴格稽核報告逐字相同，0 阻擋／28 既有診斷；Vite 大型 chunk 提示仍在。確認資料庫僅此一列改動，原先 24 組舊款凍結快照維持不變。
- 瀏覽器 `1440×1000`／`390×900` 實際選取此款，六個預覽各完整包含新英文一次，沒有舊罩杯片段；五個工作區載入及版面 smoke 通過，所檢查狀態無頁面橫向溢出、破圖或 console 警告／錯誤。Saved Cards 只讀；原選項與六組預覽逐字還原，viewport 重設，暫存分頁及測試伺服器已關閉。截圖 `/tmp/vps-bikini-fabric-desktop.jpg`、`/tmp/vps-bikini-fabric-mobile.jpg`。
- 使用者於 2026-10-04 授權 commit／push；已交付 `111458d` 至 `origin/main`，遠端 SHA 核對一致，未手動部署。既有未追蹤參考圖資料夾保留。使用者接受的外部圖像成果來自 Grok Imagine 2.0 手寫基準，本次正式六輸出未另行送至外部模型生成圖片。

## 小面積蕾絲／細繩泳裝單品 v1 (local, 2026-10-04)

- 上身尾端新增「小罩杯細帶蕾絲胸罩」「小三角細繩比基尼上身」；褲裝尾端新增「窄前片細繩蕾絲丁字褲」「窄前片細繩比基尼下身」。來源見 `knowledge_base/wardrobe_and_styling.md`，規則見 [小面積服裝 v1](specs/minimal-coverage-wardrobe-v1.md)。上身有杯緣柔軟胸部輪廓略高於／延伸至兩側，下身有髖側細繩張力與可見淺壓痕；效果屬於選中服裝，不改 Body Type 或新增全域身體修飾。
- 三主輸出與全身角色照保留可見剪裁／貼合來源；胸上輸出保留上身並省略下身。AI 僅針對四款保留共享投影後的來源片段；新上身排除一般上衣衣長銜接。配色／圖案、單人／雙人、舊 ID／來源、Saved Cards／匯入與 storage schema 維持既有契約，Public contract `1.36.0`。新下身未擴充自動吊襪帶白名單。
- 回歸涵蓋四款、六組體態、景別、配色／圖案、雙人隔離、Saved Cards／標準 Prompt 匯入；修改前凍結的 24 組舊款 selection 與六輸出雜湊全數相同。專項 40/40、前端 1252/1252、Prompt Quality 517/517、lint/build、資料同步檢查、Python 2/2、公開資產與 diff-check 通過。同 seed `200 / prompt-quality-baseline` 嚴格稽核前後皆為 0 阻擋／28 既有診斷；Vite 大型 chunk 提示仍在。既有完整上身清單測試同步加入兩款，歷史輸出快照不改寫。
- 瀏覽器 `1440×1000`／`390×900` 各實際選取蕾絲、比基尼兩組新款，核對六輸出；五個工作區與 Observation Capture 完成載入後的版面 smoke 通過。所檢查狀態無頁面橫向溢出、破圖或 console 警告／錯誤。Saved Cards 只讀；原服裝選擇與六組預覽逐字還原，viewport 重設、暫存分頁及測試伺服器已關閉。截圖 `/tmp/vps-minimal-wardrobe-desktop.jpg`、`/tmp/vps-minimal-wardrobe-mobile.jpg`。
- 使用者於 2026-10-04 授權 commit／push；交付狀態以 Git 核對為準，未手動部署。既有未追蹤參考圖資料夾保留。實際圖像模型的杯緣效果、繫繩張力與壓痕強度仍需後續固定條件的新舊款生成對照。

## 體態目錄 v2 (local, 2026-10-03)

- 使用者核准精簡版六種體態，基本體型合併為柔和沙漏（C–D Cup）；高挑／小隻為 A–B、性感曲線 F–G、豐胸纖腰 I–K。每組採相同的特徵、比例、身高與三圍格式。運動型以參考圖左側為方向：纖細輕微肌肉手臂、水平肩線與明顯鎖骨、纖細緊實腰腹、適中圓翹臀、稍粗結實大腿與緊實小腿，輪廓偏直線。見 [體態目錄 v2](specs/body-type-catalog-v2.md)。
- 六組 PAGE1 輸出逐字保留同一 resolved Body Type 英文，不因景別、衣襬遮蓋、AI 短句或 Z 字數指標刪改；雙人三主輸出各自保留 A/B 來源。全無保持無文字，Character Card body／identity、服裝、姿勢、場景與固定比例維持原契約。Public contract `1.35.0`、Z `1.18.0`、AI length `1.3.0`。本規則取代下方歷史體態投影與 I-cup 限定例外。
- 六組及全無的原 ID 固定；舊基本 ID／更早優雅曲線 ID 還原為柔和沙漏。各組原完整英文與 AI 短句保留作匯入 alias。Saved Cards 原文不批次改寫，還原後重新生成才使用新來源；無 storage schema migration。
- 驗證完成：專項 104/104、前端 1215/1215、Prompt Quality 480/480、lint/build、資料同步檢查、Python 2/2、公開資產與 diff-check 通過。涵蓋所有體態／景別／衣襬的六輸出、雙人、舊 ID／英文匯入／Saved Cards、比例與 60 組變更前非體態逐字隔離。原歷史快照不改寫，以 test-only 精確體態逆轉保留原有非體態與 RNG 檢查。同 seed `200 / prompt-quality-baseline` 嚴格稽核修改前後皆為 0 阻擋／28 既有診斷；Vite 大型 chunk 提示仍在。
- 瀏覽器 `1440×1000`／`390×900` 已確認六種目錄、全無及運動型完整六輸出，並檢查五工作區與 Observation Capture 載入後的版面。所檢查狀態無頁面橫向溢出、破圖或 console 警告／錯誤；Saved Cards 只讀，原本六組預覽逐字還原、viewport 重設、暫存分頁與測試伺服器已關閉。截圖 `/tmp/vps-body-desktop-output.jpg`、`/tmp/vps-body-mobile-output.jpg`。
- 使用者於 2026-10-03 授權 commit/push；交付狀態以 Git 核對為準，未手動部署。既有未追蹤參考圖資料夾維持原狀；實際圖像模型的體態區隔與服裝效果仍需後續生成實測。

## 跪姿目錄 v2 (local, 2026-10-02)

- 使用者核准七組跪姿，`跪姿側身` 改為隱藏／非隨機但仍可還原。分腿跪坐明確坐在兩腿間地面；直立端正及前傾為臀部離開腳跟的高跪。新選四足預設雙掌，可改雙肘，肩胸高度及軀幹傾斜隨支撐解析；道具不能接管必要支撐。
- 三主輸出與兩胸上共用 resolved support，再依原景別政策投影；全身角色照維持原用途。舊卡／匯入／預覽回填保留明確雙肘與歷史手勢，英文 alias 保留，無 storage migration。Public contract `1.34.0`。見 [跪姿目錄 v2](specs/kneeling-catalog-v2.md)。
- 驗證完成：focused 109/109、前端 1207/1207、Prompt Quality 472/472、lint/build、資料同步檢查、Python 2/2 與 diff-check 通過。同 seed `200 / prompt-quality-baseline` 嚴格稽核與修改前文字報告相同：0 阻擋／28 既有診斷；Vite 大型 chunk 提示仍在。
- 瀏覽器 `1440×1000`／`390×900` 已檢查五個工作區完成載入後的版面，所檢查狀態無頁面橫向溢出、破圖或 console 警告／錯誤。實際操作確認七組目錄、四足預設雙掌／切換雙肘、道具停用、離開四足清除支撐及分腿／前傾輸出；三主輸出含完整雙肘幾何、兩胸上保留降低的肩胸／傾斜但省略地面接觸、全身角色照保持自然站姿。JSON／文字匯入與回填相容性由 focused tests 覆蓋，未寫入或刪除 Saved Cards。原本六組預覽已逐字還原、viewport 已重設，驗證分頁已關閉。截圖 `/tmp/vps-kneeling-desktop.jpg`、`/tmp/vps-kneeling-mobile.jpg`。
- 使用者於 2026-10-02 授權 commit/push；交付狀態以 Git 核對為準，未部署。使用者參考圖資料夾保持原狀，實際圖像模型驗收另行進行。

## 豐胸纖腰沙漏身形 (local, 2026-10-03)

- `A. 人物設定／體態` 的 `豐胸纖腰沙漏身形` 保留既有選項 ID 與 canonical source。2026-10-03 修正：選取後三組主 Prompt（Gpt、Grok/Z-Image、AI）都逐字保留 `I-cup bust, slender arms, narrow waist, wider hips, fuller upper thighs, slim calves, defined hourglass silhouette`，不受景別、AI 精簡或 `衣襬遮住部分下身` 改寫。此例外只限該體態的主輸出；其餘體態與衍生輸出依既有投影規則。
- 移除這個體態附加給比基尼上身／下身的兩句貼合與壓痕描述，獨立比基尼單品維持資料庫原文，沒有新增布料較少的單品。比基尼上身不套用一般上衣與低腰下身的衣長銜接句。下方 2026-10-02 驗證紀錄描述的是修正前版本。
- 2026-10-03 驗證：專項體態／景別／衣襬測試、前端 1206/1206、Prompt Quality 471/471、lint、build、diff-check 通過；同 seed `200 / hourglass-fixed-20261003` 嚴格稽核修改前後同為 0 阻擋／16 診斷，正式 `prompt-quality-baseline` 為 0 阻擋／28 診斷。瀏覽器於 1440×1000 與 390×900 實選此體態，確認三組主輸出逐字顯示原句；五個工作區載入後無頁面橫向溢出、破圖或 console 警告／錯誤，測試選項與 viewport 已還原。既有 Vite 大型 chunk 提示仍在；未 commit、push 或部署。
- 驗證：前端 1194/1194、Prompt Quality 459/459、資料同步檢查、Python 2/2、公開資產、lint、build 和 diff-check 均通過；同 seed（`prompt-quality-baseline`）200 筆嚴格稽核維持 0 阻擋／28 診斷。瀏覽器於 1440×1000 與 390×900 檢查五個工作區，無頁面橫向溢出、破圖或 console 錯誤；實際選取新體態與比基尼組合後，三組主 Prompt 和衍生輸出的條件句均可見。截圖 `/tmp/vps-hourglass-{desktop,mobile}.jpg`。既有 Vite 大型 chunk 提示仍在。使用者於 2026-10-02 授權 commit/push；使用者參考圖資料夾保持原狀，外部圖像模型對正式輸出的視覺驗收仍待使用者實測。

## Main Z-Image on-location capture (local, 2026-10-01)

- User-approved rollout groups projected scene, effective pose, visible selfie capture source, lighting and unchanged camera wording into one opening paragraph for ordinary main single Z and the three Japanese carriage fixed sets. Ordinary Z with ambient selected adds one shared-ambient connector; carriages retain their existing relationship. Selected manual seats and carriage-pose takeover remain intact. No support-object substitution, body/wardrobe shortening, camera change, catalog/UI/summary change, or selection/storage migration. See [capture spec](specs/z-image-on-location-capture-v1.md) and [three actual renderer test prompts](specs/z-image-on-location-v1-test-prompts.md).
- Frozen pre-change 57-case snapshots check same selections/RNG, reversible Z source relocation and byte-exact other five outputs. Historical scene/camera matrices retain immutable snapshots via a narrow test-only inverse; current-layout tests separately verify the rollout. GPT, MJ, both chest outputs and full-body character remain untouched, as do duo/special/card/supine and other fixed scenes. Public contract `1.33.0`, Z contract `1.17.0`.
- Validation: focused 63/63, frontend 1189/1189, Prompt Quality 454/454, lint/build and diff-check pass. Strict audit `200 / prompt-quality-baseline` remains 0 blockers / 28 existing diagnostics; only Z average length changes (329.4 to 329.8 words). Existing Vite large-chunk advisory remains.
- Browser localhost 5175, desktop 1440×1000/mobile 390×900: all five workspaces load, no overflow or broken images in reviewed states, no console warnings/errors. Main previews checked for bedroom/park scene and pose/light grouping; front carriage seat takeover verified. Six original preview values restored exactly, no Saved Cards written, viewport reset and temporary working tab closed. Screenshots: `/tmp/vps-on-location-desktop.jpg`, `/tmp/vps-on-location-mobile.jpg`. Previously documented fixed-scene mobile header overflow was not repaired in this renderer-only scope.
- User authorized commit/push on 2026-10-01; verify delivery against Git. No manual deployment. User reference-image folders `Docs/參考`, `Docs/站姿`, `Docs/lie_on_back` preserved. Handwritten-prompt visual tests established the accepted direction, but external-model acceptance of the production-renderer output is the next user test, not a completed code gate.

## Snapshot appendix buttons (local, 2026-09-30)

- Added 素人失敗自拍 and 日常生活照 to the existing exclusive preview/copy appendix toolbar, using the approved concise English text. Both request four separate 9:16 photographs; original preview bytes and ratio settings remain intact. No engine, catalog, persistence, Favorites or DLL-source changes. See [appendix spec](specs/page1-prompt-appendices-v1.md#snapshot-templates-2026-09-30).
- Focused 5/5 and frontend 1126/1126 passed; lint/build passed with the existing large-bundle advisory. Desktop 1440×1000 and mobile 390×900 verified all six appended values, mode replacement, no repeated appendix, clear restoring exact originals, keyboard activation and workspace-exit reset. Five-workspace load/overflow/image health checked at both widths; no console warnings/errors. Screenshots: `/tmp/vps-snapshot-desktop.png`, `/tmp/vps-snapshot-mobile.png`.
- External clipboard round trip was not rerun; prior automation limitation remains. User visual tests accepted occasional collage output; image count/format compliance is not guaranteed. User authorized commit/push on 2026-09-30; verify delivery against Git. No manual deployment; user reference-image folders preserved.

## Preview appendix toolbar (local, 2026-09-30)

- Generation Outputs now has an optional toolbar below the summary: 四張自由變化 / 四張多機位 / 清除附加. It appends one centrally managed text template to each nonblank preview/copy value, without changing the engine, catalog, original payload, ratios, Favorites or DLL sources. New previews and workspace exit clear the temporary action. See [preview appendices v1](specs/page1-prompt-appendices-v1.md).
- Focused 5/5, frontend 1126/1126, lint/build passed (existing large-chunk warning). Desktop 1440×1000/mobile 390×900 verified six outputs, switching, repetition, clear and reroll reset; five-workspace load/overflow/image/console checks passed. Copy success feedback works, but the automation virtual clipboard cannot read/paste the copied content; external clipboard round trip remains unverified. Screenshots in `/tmp/vps-appendix-{desktop,mobile}.png`.
- User authorized commit/push on 2026-09-30; verify delivery against Git. No manual deployment. User reference-image folders preserved; no Favorites written or external image generation performed.

## Transit fixed-scene lighting selection (local, 2026-09-29)

- Six station/carriage fixed scenes now retain explicit ambient and subject-light selections. Their manual dropdowns expose the full lighting catalog, so changing ambient no longer clears a selected subject light. None stays silent; random resolution uses the actual fixed scene metadata rather than the cleared ordinary location. Existing supine policy and all unrelated scene modes remain unchanged. No authored lighting, pose, camera or storage changes; contract `1.32.0`. See [transit light rules](specs/station-fixed-composition-v1.md).
- Main GPT/Z/MJ and both chest outputs share the resolved light; full-body character reference keeps its own clean lighting. Added tests reproduce the prior substitution, cover six sets, 144 seeded random cases, UI transitions, none, JSON restoration and legacy isolation.
- Validation: frontend 1123/1123, Prompt Quality 391/391, lint/build and diff-check pass. Strict 200-case audit with `prompt-quality-baseline` remains 0 blockers / 28 diagnostics; only small word-count statistics changed. Existing Vite large-chunk advisory remains.
- Browser: 1440×1000 and 390×900, all five workspace navigation/health checked. Six scenes retain blue-hour/neon in all five scene-bearing previews; ambient changes retain manually selected high-key light. No console warnings/errors or broken images. Environment/light panel has no document overflow; the existing mobile fixed-scene header still measures 435px versus 375px client width, unchanged and outside scope. Evidence: `/tmp/transit-light-desktop.png`, `/tmp/transit-light-mobile.png`.
- Original six preview texts restored exactly, viewport reset and temporary tab closed. No Saved Cards written; reference-image folders preserved. Not committed/pushed/deployed; external-model image acceptance remains pending.

## Station position/pose follow-up (local, 2026-09-29)

- Three station fixed sets now each expose three scene-scoped positions: NYC bench upright/relaxed/standing beside; London waiting/wall lean/walking; Yamanote gates waiting/column-side/walking. Selected positions share the carriage effective-pose takeover and restoration policy; expression/head/facing remain independent. None and foreign-set/duo paths do not acquire a preset. Framing remains locked under the prior station rules, with lens and angle unchanged.
- Shared scene wording clarifies image-side layout, shared ambient light and peripheral cropping. NYC drops the opposite-platform requirement, London avoids repeated stationary wording, and Yamanote explicitly has a stopped train beyond the platform gates. Main GPT/Z/MJ emit one canonical pose; chest variants retain upper-body posture, full-body references remain scene-free. Contract `1.31.0`; no storage migration or ordinary-location edits. See [station v2](specs/station-fixed-composition-v1.md).
- Validation: focused station/carriage 24/24, frontend 1118/1118, Prompt Quality 386/386, lint/build and diff check pass. Strict 200-case audit with seed `prompt-quality-baseline` remains 0 blockers / 28 diagnostics. Existing Vite chunk-size advisory remains.
- Browser at 1440×1000 and 390×900: scene-specific options, pose takeover, independent head, none restoration, five scene-bearing outputs and scene-free reference verified; five-workspace navigation checked, no console warnings/errors or broken images. Desktop has no document overflow. Mobile D fixed-scene header action row retains existing overflow (435px scroll width vs 375px client width), reproduced with position none and the original carriage scene; action-row markup/CSS unchanged. This layout issue is not repaired in this scope. Evidence: `/tmp/station-v2-desktop.png`, `/tmp/station-v2-mobile.png`.
- Original six preview texts restored exactly; viewport reset and temporary tab closed. No Saved Cards created/deleted. Not committed/pushed/deployed; external-model image acceptance remains pending. User reference-image folders preserved.

## Cotton low-rise briefs replacement (local, 2026-09-29)

- 褲裝「蕾絲內褲」替換為「棉質低腰三角褲」：`low-rise cotton briefs, soft cotton fabric, triangular front panel, full-coverage back`。不固定顏色，既有配色／版型／腰線與景別投影維持原規則；同人物膝上蕾絲吊帶襪的吊襪帶搭配保留。單人及 A/B 使用原 ID `wardrobe:褲裝-pants:蕾絲內褲:7`，歷史英文來源保留為匯入 alias；舊卡的已存 Prompt 不批次改寫，還原後重新生成採用新單品。無 storage migration 或 renderer 改寫。
- Validation on the current shared working tree: focused 109/109, frontend 1112/1112, Prompt Quality 380/380, final representative-contract checks 76/76, lint/build, sync/check, Python 2/2 and diff-check pass. Before/after 200-case strict audits with `prompt-quality-baseline` are byte-identical: 0 blocking signals, 28 existing diagnostics. Existing build chunk-size advisory remains.
- Browser at 1440×1000 and 390×900 checked the new selected label, all six preview texts and all five required workspaces. Main/full-body outputs retain cotton briefs; both chest crops omit the lower garment. No console warnings/errors, broken loaded images or document horizontal overflow. Original six preview texts restored exactly; viewport reset, temporary tab closed, no Saved Cards created/deleted. Screenshots: `/tmp/cotton-briefs-desktop.png`, `/tmp/cotton-briefs-mobile.png`.
- Implementation and validation complete; the user authorized commit/push on 2026-09-29. Verify delivery against Git rather than inferring it from this document. No deployment was performed. Existing carriage changes and user reference-image folders remain intact; external image-generation results were not evaluated.

## Carriage position/pose follow-up (local, 2026-09-29)

- User-approved follow-up strengthens the front-bench horizontal axis: across carriage width, perpendicular to the window wall, not down the aisle. Framing, lens and camera height remain selectable; peripheral details may be cropped.
- Eight append-only scene-specific `fixedSetPositionId` presets own posture and necessary hand/support relationships. The UI projects managed controls without overwriting latent choices, and none/scene exit restores them. Expression/head remain selectable. Fixed capture/performance controls resolve to none while a preset is active, avoiding competing self-shot/body-attitude instructions. Legacy none, unrelated scenes and duo paths remain unchanged.
- Main GPT/Z/MJ share the same authored pose; chest outputs use the upper-body variant, face crops omit posture, and full-body references remain scene-free. No storage migration. Contract `1.30.0`; see [carriage v2 supplement](specs/japanese-carriage-fixed-composition-v1.md).
- Validation: carriage tests 13/13; frontend 1112/1112 and Prompt Quality 380/380; lint/build pass. Same-seed 200-case strict audit has zero blockers and 28 diagnostics before/after. Existing Vite chunk-size advisory remains. Full-suite counts include concurrent cotton-brief wardrobe work, which this task did not edit.
- Browser: localhost 5175, 1440×1000 and 390×900; eight-option scene scoping, selected pose takeover, independent head control, none/scene-exit restoration, five scene-bearing outputs and scene-free reference checked; five-workspace navigation/render smoke completed. No console warnings/errors, broken images or document overflow. Existing narrow mobile section-header wrapping remains. Original six preview texts restored exactly; viewport reset; no Saved Cards created/deleted. Evidence: `/tmp/carriage-v2-desktop.png`, `/tmp/carriage-v2-mobile.png`.
- Not committed/pushed/deployed. External-model image acceptance remains for the user's next test. Untracked reference-image folders and concurrent wardrobe edits preserved.

## Fully closed outerwear (local, 2026-09-29)

- 外套開合新增手動「全扣上／全拉上」，17 款外套適用；依既有扣件分成完全拉鏈、全扣鈕扣／按扣或通用閉合措辭。選項附加於既有清單，既有 IDs 與隨機池不變。薄紗輕薄披衣外套、蕾絲罩衫保留透過閉合布料可見的內搭；其他款式省略被遮住的上身描述。衣長、獨立下身、腰線、鞋襪、配件維持原設定。See [outerwear catalog v1](specs/outerwear-catalog-v1.md).
- Six outputs share the resolved visibility projection. Source wardrobe/colors and Saved Card selections remain intact; reopening restores the inner top and latent shoulder styling. The styling control displays disabled 全無, and the pull-open hand is mutually exclusive with full closure. Invalid imported closure/pull-open pairs resolve to closure plus effective hand none. Complete special looks and full-default Character Cards retain their existing takeover; selected Character Card layers support effective PAGE1 outerwear closure. No storage migration; output contract `1.29.0`.
- Validation: focused closure tests 9/9, frontend 1101/1101, Prompt Quality 377/377, lint/build, knowledge-base sync/check, Python tests 2/2 and diff checks pass. Before/after strict audits use 200 cases and `prompt-quality-baseline`; logs are identical, with zero blocking signals and 28 existing diagnostics. The pre-existing Vite chunk-size advisory remains.
- Browser QA at 1440×1000 and 390×900 inspected all five required workspaces, closed blazer, fully zipped hoodie, sheer inner-layer visibility, disabled styling/hand choices, six output readback and reopening. No console warnings/errors, broken images or document horizontal overflow. Six original preview texts restored exactly, viewport reset, and no Saved Cards created/deleted. Screenshots: `/tmp/outerwear-closure-desktop.png`, `/tmp/outerwear-closure-mobile.png` (local temporary evidence).
- Implementation and local validation complete; the user authorized commit/push on 2026-09-29. Verify delivery against Git rather than inferring it from this document. No deployment was performed. External-model image acceptance remains pending. User reference-image folders are untouched.

## Japanese carriage fixed compositions (local, 2026-09-29)

- Three append-only fixed scenes cover the opposite-bench front view, companion side-aisle view with a few passengers, and densely crowded Japanese rush-hour carriage. All three share urban/residential/countryside/coastal window backgrounds and allow framing and lens selection. Orbit means camera position: bench-front is fixed front, side-aisle allows four side viewpoints, and rush-hour allows all eight. Existing platform subject-facing rules, older fixed sets and ordinary locations are unchanged. See [carriage fixed composition v1](specs/japanese-carriage-fixed-composition-v1.md).
- Main GPT/Z/MJ and same-state chest outputs preserve the carriage, window background, effective camera position and selected lens; wardrobe/pose visibility follows the selected crop. Chest outputs retain their own 4:5 framing; the full-body reference remains scene-free. No persisted schema/key migration; output contract `1.28.0`.
- Validation: frontend 1090/1090, Prompt Quality 366/366, lint/build and diff checks pass. Same-seed 200-case strict audits have zero blockers before/after; diagnostics change 27 → 28 as the three new scenes redistribute fixed-scene sampling. Findings remain wardrobe/scene combinations and duo near-duplicates, not blocking regressions. Existing Vite chunk-size advisory remains.
- Browser QA at 1440×1000 and 390×900 inspected all five required workspaces, all three carriage identities, four window choices, 135mm/28mm and medium/cowboy/full-body outputs, front/side/all-orbit controls, latent orbit restoration, and legacy framing/lens disabling. No console warnings/errors, broken images or document-level horizontal overflow. Existing narrow-screen toolbar crowding and panel-level scrolling remain outside this scope. Original six preview texts and viewport restored exactly; no Saved Cards were created or deleted. Screenshots inspected in-session. External-model image acceptance remains pending.
- Implementation and validation are complete; the user authorized commit/push on 2026-09-29. Verify delivery against Git rather than inferring it from this document. No deployment was performed in this batch. User reference-image folders remain untouched.

2026-09-29 London station follow-up: the fixed scene retains its UI name `倫敦地鐵列車進站月台` and ID `london-tube-arriving-platform`, but its full/compact descriptions now specify a stationary train stopped at the platform, removing arrival and train-motion streaks. Layout, lens, subject-facing and other scenes are unchanged.

Follow-up validation: station tests 8/8, frontend tests 1078/1078, prompt-quality 363/363, lint/build and diff checks passed. Same-seed 200-case strict audits before/after both have zero blockers and 27 unchanged diagnostics. Browser output readback confirms stationary wording in all five scene-bearing outputs; five-workspace smoke at 1440×1000 and 390×900 has no page overflow, broken images or console warnings/errors. Not yet committed or pushed.

## Station fixed composition (local, 2026-09-28)

- Three append-only fixed scenes cover a New York subway bench platform, London Tube arrival platform, and Japanese Yamanote platform advertising. Left/right layout and the longitudinal camera axis stay stable when the subject turns. In these scenes only, orbit is labeled as subject facing and lens selection is enabled; focal length may change distance along the same axis and omit peripheral details. Ordinary locations and older fixed sets are unchanged.
- GPT/Z/MJ and same-state chest outputs retain station layout, subject facing and selected lens. Full-body reference stays scene-free. No persisted schema/key migration; output contract `1.27.0`. See [station fixed composition v1](specs/station-fixed-composition-v1.md).
- Validation: frontend 1077/1077, Prompt Quality 362/362, focused station/fixed-set 24/24, lint/build, catalog freshness, Python 2/2 and diff-check pass. The same-seed 200-prompt strict audit has zero blockers before/after; diagnostics change 28 → 27 as the new fixed sets redistribute coverage (23 wardrobe/scene findings plus 4 near-duplicates after). Existing Vite chunk-size warning remains.
- Browser QA at 1440×1000 and 390×900 checked all five required workspaces, three scene identities in the main outputs, subject-facing label, 135mm/back-facing source in all three main and both chest outputs, scene-free full-body reference, and legacy lens disabling. No new console warning/error or document-level horizontal overflow was observed. Temporary scene/camera selections and viewport were restored. Saved Cards rendering and automated selection restoration were checked without creating a saved card. External-model image acceptance remains pending. No staging, commit, push or deployment in this batch.

## Bathroom vanity reflection / wet-clothing prompt and outerwear summary (local, 2026-09-28)

- The bathroom location source now names only a frequently used, lived-in vanity and a large wall mirror above the sink; other everyday bathroom details remain open-ended. Eligible ordinary single main GPT/Z-Image/MJ and same-state chest outputs share a generic, garment-neutral reflection block: same person, appearance, outfit and pose; the reflected view follows front/back/side orientation; mirror-edge condensation leaves the center clear; damp skin/hair and visibly soaked clothing retain original sheerness and coverage; the full mirror frame is requested when the crop allows. The selected pose remains the source of seated/standing posture. Full-body character references and existing excluded modes remain unchanged.
- PAGE1 Generation Summary now includes selected outerwear and any effective outerwear fit, color, pattern, opening and wear-style options for single and duo roles. No selection IDs, storage schema or renderer mapping changes. Public output contract is `1.26.0`; see [scene authoring guide](specs/scene-section-c-authoring-guide.md) and [single-prompt guide](specs/page1-single-prompt-compression-guide.md).
- Validation: bathroom and summary tests 29/29; bathroom representative contract fixture 1/1; camera/visibility/worm regression tests 14/14; Prompt Quality 335/335; frontend suite 1067/1067; lint and build passed; strict prompt audit covered 200 prompts with 0 blockers (23 existing wardrobe/scene findings and 28 diagnostic-only signals); database sync check and Python tests 2/2 passed; `git diff --check` passed. Browser checked the selected bathroom scene and outerwear in Generation Summary at 1440×900 and 390×844: no horizontal overflow and no console errors. Build retains the existing Rollup warning for a JavaScript chunk above 500 kB.

## Top hem overlap styling (local, 2026-09-27)

- `上身穿法` gains `衣襬遮住部分下身` (`hem-overlap`) for single and duo A/B, alongside the unchanged `自然放出`. It is manual-only in this first version, preserving the existing random pool. Garment catalog descriptions, lengths, fit and colors remain unchanged.
- Shared resolution requires a same-person independent top and bottom. Cropped tops, bikini/bra tops and the projected undersized sailor blouse omit the relationship without stretching garments. Selected IDs remain available for restoration. The selected overlap replaces the generic low-rise hem compatibility addition.
- Waist-visible outputs retain the relation; chest/face crops omit it and full-body derivatives reproject the raw resolved source. MJ retains the selected overlap alongside the top identity, including regular sailor tops. Public output contract is `1.25.0`; see [wardrobe authoring guide](specs/wardrobe-section-b-authoring-guide.md#衣襬遮住部分下身2026-09-27).
- When an effective `衣襬遮住部分下身` selection is active, normal Body Type output removes explicit waist/abdomen details and body-proportion measurements; `性感曲線身形` uses the A-tested broad silhouette wording. The same-person rule applies independently to duo subjects and the full-body derivative. The selected Body Type ID, source catalog and Saved Card selections remain unchanged; other top styling and incompatible overlap selections retain the original body wording. Character Card identity text is unchanged.
- Validation: focused four-file overlap/body-projection tests pass 86/86; frontend `npm test` 1064/1064, Prompt Quality 334/334, lint, build and diff-check pass. Before/after strict audits use 200 prompts and `prompt-quality-baseline`; both have zero blockers and the same 28 diagnostic-only signals. Build retains the existing chunk-size advisory.
- Browser smoke at `http://127.0.0.1:5175/Virtual_Photography_Studio/`: the A body profile and overlapping sweater/denim shorts state were inspected at 1440×1000 and 390×900, including the three main outputs, both chest outputs and full-body character output. Five-workspace navigation was checked at 390×900. No console warnings/errors or document horizontal overflow; selected waist/abdomen body anchors are absent while the A full-body silhouette wording and garment coverage remain. Screenshots were visually inspected in-session but not saved as artifacts. Saved Card serialization/restore is covered by automated tests.
- External output acceptance comes from the user's `Docs/0927` tests; this implementation did not generate new images. Untracked image folders remain untouched.

## Standing catalog v1 (local, 2026-09-27)

- Nine public standing arrangements: natural, one-leg weight, pelvis-back curve, camera-facing forward lean, crossed legs, narrow side stance, bent-leg lift, feet-together soft knees, and wide weight shift. Pelvis/forward-lean retain IDs and old prose aliases; back lean, back-facing turn and forward toe point become restore-only. See [standing catalog v1](specs/standing-catalog-v1.md).
- Shared source/visibility metadata owns this update; public output contract is `1.23.0`. No renderer or storage-schema change. Both chest outputs retain the existing same-state mechanism; full-body character output remains natural standing at 9:16. Kneeling, squatting and the future dynamic-pose category are deferred.
- Validation: 102 focused tests, 1053 full tests, 323 prompt-quality tests, lint/build pass. Same-seed 200-prompt strict audits before/after: 0 blockers, 28 diagnostic-only findings. Desktop 1440×1000 and mobile 390×900 checks covered the five required workspaces plus Observation Capture, standing controls and outputs; no document overflow, broken images or console warnings/errors. Original six preview texts restored exactly. Existing mobile toolbar truncation and build chunk-size advisory remain. External image quality is not evaluated.
- No staging, commit, push or deployment. Existing untracked reference-image folders remain untouched.

## Breast-covering hand gesture (local, 2026-09-27)

- `雙手遮住胸部` keeps its existing option ID, posture compatibility and crop projection, but now describes only both palms covering one nipple each, with relaxed fingers. Upper garment, gathered fabric and shoulder-wear wording are removed; the gesture no longer depends on an upper garment and remains manual-only.
- Internal `hand_action` metadata preserves the prior framing boundary without treating this as a wardrobe interaction. Public output contract is `1.22.0`; see [character authoring guide](specs/character-section-a-authoring-guide.md) and [compression guide](specs/page1-single-prompt-compression-guide.md).
- Validation: same-seed 200-sample logic audit unchanged; strict prompt audit has 0 blockers; prompt-quality 318/318 and focused Pose Composer/compatibility/contract tests 151/151 pass; `npm test` 1048/1048, lint, and build pass (build retains the existing prompt-engine chunk-size advisory). Desktop/mobile browser smoke covered Prompt 工作台、角色建模、動作姿勢、場景建模與 Saved Cards; the new hand gesture remains selectable with upper garment set to none, no horizontal overflow or console warnings/errors.

## Outerwear catalog and D shoulder wear (local, 2026-09-27)

- Outerwear now exposes 17 active pieces plus none. Three blazer variants and cropped tweed remain restore-only, with original IDs and old prose aliases; they are hidden from fresh selection/random sampling. Active blazer cut is controlled by fit. Punk/biker leather styles are distinct, the generic long coat becomes a wool coat, varsity has contrasting sleeves and snap buttons, and its selected color applies to body panels. Trench source wording stays unchanged.
- Authored outerwear metadata resolves fit and length once before all six renderers; explicit cut overrides only cut, combined length/cut overrides both, none keeps defaults. Long modifiers mean hip length; short modifiers mean underbust. Historical cropped fitted blazer keeps its generic cropped meaning. Double-shoulder wear uses the user-approved D half-removed/upper-arm wording, independently of opening. MJ preserves visible outerwear pattern, opening and wear. No storage schema or public output field rename. Public output contract is `1.21.0`; see [outerwear catalog v1](specs/outerwear-catalog-v1.md).
- Validation: frontend 1048/1048, Prompt Quality 318/318, lint/build, sync freshness, Python 2/2 and diff-check pass. Build retains its existing chunk-size warning. Same-seed strict audit (200 / `prompt-quality-baseline`) has zero blockers before/after; diagnostics change 27 → 28 after the active catalog/random-opening changes (15 pants/stockings, 5 pants/skirt, 3 swimwear/scene, 5 near-duplicate signals). Historical hash files remain unchanged; a test-only exact phrase bridge checks all unrelated output text.
- Browser QA at 1440×1000 and 390×900 covered all five required workspaces, new active options, fit helper text, six live D/open/pattern outputs, copy feedback, modern prose refill and restore-only legacy blazer display. No document overflow, broken checked images or console errors observed; temporary viewport reset. Saved Cards rendering was checked, with serialization/restore covered by automated fixtures. External model appearance remains based on the user's D images in `Docs/0927`; this pass did not request new image generation, commit or push.

## Conditional lace garter-belt layer (local, 2026-09-27)

- The shared resolved wardrobe adds a lace garter belt over the lower garment, with straps connecting to thigh-high stocking tops, only when the same person has one of three standalone bottoms (`蕾絲內褲`, `蕾絲丁字褲`, `比基尼下身`) plus `膝上蕾絲吊帶襪`. Complete outfit presets, dresses, other bottoms, and cross-person A/B combinations do not trigger it.
- This is derived from existing selections: no control, catalog row, storage key, Saved Cards field, or selection ID is added or changed. The derived zh label appears in Generation Outputs summaries; the source phrase follows existing visibility projection. AI compact output retains the stocking-to-belt relationship. Public output contract is `1.20.0`. See [wardrobe authoring §10.2](specs/wardrobe-section-b-authoring-guide.md#102-襪類) and [compression guide](specs/page1-single-prompt-compression-guide.md).
- Validation: frontend 1040/1040 and Prompt Quality 318/318 pass; lint/build and `git diff --check` pass (build retains the existing chunk-size warning). Same-seed strict audit (200 / `prompt-quality-baseline`) has zero blockers and the same 22 existing diagnostics before and after. Browser QA verified the conditional summary and generated source on mobile, navigated all five workspaces on desktop, found no horizontal overflow or console errors, and reset the temporary viewport. No commit, push, catalog change, or external image generation was performed.

## PAGE1 optional silence selections (local, 2026-09-26)

- Body Type, Hair Styling State, Outerwear Opening and Eyewear Placement gain append-only `全無` options for single and duo A/B controls. They emit no English description and do not refill a default or participate in random sampling; selected companion hairstyle, garment, eyewear and colors remain. The existing expression source/ID `無額外表情` displays as `全無`, with empty copy content. Scene Attribute now separates empty/random from explicit `none`.
- Ordinary main prompts omit empty scene, lighting and imaging sections when those controls are none. Empty GPT duo role/pose paragraphs may be absent; selected content retains its existing full-fidelity contract. Public output contract is `1.19.0`. Character Cards, dedicated subjects and fixed compositions retain their embedded sources, while the fixed chest/full-body output contracts remain unchanged. No minimal mode was introduced.
- Hidden PAGE1 `aspectRatio` is retired from ordinary configuration and random sampling; new/default/random values normalize to `none`. Historical explicit ratios remain readable for compatibility. DLL PIC Pro generation ratio and F MJ parameters remain independent; fixed chest `4:5` and character-reference `9:16` remain.
- Explicit none values survive selection snapshots even without their parent item. Saved Cards retain them, and Markdown exports carry a narrowly validated optional `VPStudio Optional Silence` comment for values that prose cannot encode. Historical baseline files remain unchanged; their fixture helpers keep the pre-addition inputs. See [compression contract](specs/page1-single-prompt-compression-guide.md#optional-silence-selections-2026-09-26).
- Validation: frontend 1027/1027 and Prompt Quality 316/316 pass; lint/build, sync check, Python 2/2, public-asset check and diff-check pass. Before/after strict audits use 200 prompts and seed `prompt-quality-baseline`, with zero blockers. Retiring ratio sampling intentionally changes the new default RNG sequence; diagnostics move from 23 to 27 (wardrobe/scene combination and near-duplicate signals), with no required-shape, control-language or contradictory-constraint failures. Existing build chunk-size warning remains.
- Browser checks at 1440x1000 and 390x900 cover body/hair silence, retaining a selected bob, scene/lighting omission, eyewear placement omission with glasses preserved, new outerwear none availability, retained DLL ratio, and navigation across all five required workspaces. No document overflow, broken images or console warning/error logs were observed. IAB selections changed for QA were restored; no new favorite or external image generation was created. Existing untracked user images remain untouched. No staging, commit, push or deployment in this batch.

## Prompt workbench layout and appearance themes (local, 2026-09-26)

- PAGE1 keeps its existing section order, control IDs and behavior while the central editor uses a two-column field grid on desktop (one column on mobile). In duo character setup, the subject-count control spans the row and A/B character fields align in paired columns. DLL_PIC Pro is narrowed to a single-column panel at 190px on desktop, giving the editor more width. Its settings stack vertically and wrap without creating document-level horizontal overflow.
- The app now uses an Apple-inspired light palette by default, with a dark palette available from Settings. The selected appearance is stored under `vps.appearance`; switching appearance changes presentation only and does not alter prompt selections or saved cards. Existing controls and actions use shared surface, text, border, status and accent tokens across the workspaces.
- Validation: frontend tests pass 1022/1022; lint and build pass (existing Vite chunk-size warning remains); `git diff --check` passes. Browser checks exercised both appearance modes and reload persistence, and all six current workspaces at 1280×720 and 390×844; no document-level horizontal overflow was found. The revised PAGE1 columns and single/duo field arrangements were inspected at desktop; the mobile workbench was inspected at 390×844. The temporary duo QA selection was restored to one person. Browser console logs were not available through the active in-app browser interface.
- No prompt, selection, Saved Cards, or compatibility contracts were intentionally changed. No commit, push, deployment, or user-file cleanup was performed.

## Independent accessories and conflicts (local, 2026-09-26)

- PAGE1 head accessories now contain headwear only and use the existing garment swatch picker. Headphones and face coverings have independent single/A/B item and color controls, in item-then-color order; both color controls reuse `GARMENT_COLOR_OPTIONS`. Head-worn audio conflicts with hats, headscarves and rigid head ornaments; neck-worn audio and wired earphones remain compatible. Face coverings and manual nose/lip piercings are mutually exclusive; disabled options explain how to switch.
- `webapp/src/lib/engine/accessoryPolicy.js` owns catalog classification, legacy migration, shared option availability and wired-audio crop projection. Original indexed Markdown rows and IDs remain stable. Legacy head-accessory color choices migrate to the matching headphone or face-covering color control; the active color is applied to the selected accessory prompt. Conflicting legacy covering/piercing selections retain the covering with a restore notice; stored prompt texts remain unchanged.
- Wired audio describes a continuous cable ending concealed beneath clothing at the side waist/hip, with no dangling end or invented pocket/device. Near crops show the cable continuing beyond the lower frame edge. Main and derived renderers share resolved selections; the uncropped full-body output retains the full cable source.
- Validation: this accessory-color follow-up passes 1031/1031 frontend tests and 316/316 Prompt Quality tests; lint, build and `git diff --check` pass. Build retains the existing chunk-size warning. Focused checks verify single/duo swatch output, UI field order and Saved Cards restoration. Browser inspection at 1265x714 confirms visible paired fields in the requested order; mobile viewport inspection was not available in this run. No external image generation, staging, commit, push or deployment was performed. Existing untracked user images and `Docs/0923/`, `Docs/lie_on_back/` are untouched. See [wardrobe authoring §11](specs/wardrobe-section-b-authoring-guide.md#11-配件).

## Sailor uniform separates (local, 2026-09-25)

- Four additive PAGE1 pieces: `短袖水手服` and `長袖水手服` in Tops, `水手服短裙` and `水手服長裙` in Skirts. The blouse has an opaque relaxed straight-cut body, fixed near-black navy sailor collar with white parallel trim, matching navy scarf tie, and sleeve-specific cuffs. Its main fabric follows top color. The short skirt is above knee; the long pleated skirt reaches near the floor. Existing outfit presets and IDs remain.
- The shared resolved wardrobe replaces only a selected sailor blouse's relaxed body with an undersized, midriff-baring body when `上身版型＝緊身`; incompatible tuck/untuck wording projects to the raised visible hem. Sailor-skirt fit modifiers preserve pleats rather than introducing trouser legs. GPT, Z, MJ and derivatives use the same resolved pieces; MJ compact wording retains collar, scarf, sleeve and skirt-length anchors. See [wardrobe authoring §7](specs/wardrobe-section-b-authoring-guide.md).
- Validation: focused wardrobe tests pass 56/56; full frontend 1012/1012 and Prompt Quality 306/306, lint and build pass. Before/after strict audits with 200 prompts and seed `prompt-quality-baseline` are identical after excluding runtime prompt IDs: zero blockers and 23 diagnostics. Browser checks at 1440x1000 and 390x900 verify all four controls, normal/tight source switching, short/near-floor hem projection, tight blouse plus tuck/wide skirt, and all five workspaces with no document overflow or console errors. Original six preview texts were restored. Git delivery is authorized; see history and `origin/main` for the checkpoint. User image files are untouched.

## Right-side lower-lip open ring (local, 2026-09-25)

- Replaces `下唇不對稱雙環` with `右側下唇雙珠開口環`: one small silver horseshoe-shaped ring on the subject's own right lower lip, with two polished ball ends arranged vertically. It is one accessory, not two separate hoops. Other piercing options, manual-only defaults, expression and hand behavior are unchanged.
- The previous option ID maps to the replacement through the existing wardrobe legacy mapping. The previous English source remains an import alias; Saved Cards selection restore and legacy Markdown reimport resolve to the new option without rewriting saved prompt text in bulk.
- Focused tests pass 4/4, full frontend 1007/1007, Prompt Quality 304/304, lint/build, data sync/check, Python sync tests 2/2, public assets and diff-check pass. Strict 200-prompt audits with seed `prompt-quality-baseline` are byte-identical before/after: zero blockers, 23 diagnostics. A subsequent test-only addition verifies legacy Markdown import and passes the focused suite.
- Browser checks at 1440x1000 and 390x900 verify the renamed selection, none/reselect transition, all six output texts and five-workspace navigation, with no observed document overflow or console warnings/errors. Desktop/mobile screenshots were inspected inline; initial six preview texts were restored exactly. No favorite created, external image generated, commit, push or deployment performed. Existing build chunk-size warning remains.

## Manual heart hand gestures (local, 2026-09-25)

- PAGE1 hand options add `雙手比愛心` (`both-hands-heart-near-face`) and `手指愛心` (`one-hand-finger-heart`). The two-hand heart sits beside either side of the lower face; the finger heart may extend toward the lens for enlarged foreground perspective. Both are manual-only and available across standing, sitting, kneeling, squatting and all three lying orientations, without binding clothing, expression, head direction or camera orbit. Existing IDs and random pools are unchanged.
- These options explicitly author a hand-only `headShoulders` projection: retain the gesture but omit elbows and the other resting hand. `faceDetail` still omits it; chest outputs recover the chest-visible source, and the full-body character reference remains pose-free. See the character authoring and single-prompt compression guides for the narrow exception.
- Validation: frontend tests 1006/1006 and Prompt Quality 304/304 pass; lint, build and diff-check pass. The before/after 200-prompt audit with seed `prompt-quality-baseline` is identical after removing runtime prompt IDs: zero blockers and 23 diagnostic findings. Focused coverage includes seven posture contexts, crop projection, Saved Cards/Markdown round trips and prop takeover.
- Browser checks at 1440x1000 and 390x900 cover the five required workspaces, live standing/squatting/lying selection, full-face hand projection and mobile hand controls. No document overflow or console warnings/errors were observed. The original six preview texts were restored exactly after QA. Saved Cards/import round trips were validated in tests; no new browser favorite or external image was generated. The existing build chunk-size warning and narrow mobile output/scene-toolbar wrapping remain outside scope. Git delivery to `main` → `origin/main` is authorized; consult Git history and the remote for the delivery checkpoint. User image files are untouched.

## Top surface designs retained in MJ and chest outputs (2026-09-22)

- Main MJ and MJ chest now retain the selected upper-garment pattern clauses in their compact wardrobe text, once per clause. Only clauses already present in the shared projected `Top` are retained; none/hidden garments and complete-look replacements do not gain a discarded pattern. The 25 existing pattern options and storage IDs are unchanged. See [wardrobe authoring §9.2](specs/wardrobe-section-b-authoring-guide.md).
- The close-up wardrobe early return now resolves an explicitly selected top pattern before projection, so half-face, full-face and legacy face framing still supply the same source to chest/full-body derivatives. This also restores the pattern in GPT chest when the parent framing previously dropped it. Empty, random and invalid IDs do not trigger extra random draws. Public output contract is `1.18.0`; MJ description contract is `1.9.0`.
- Validation: frontend tests pass 990/990, Prompt Quality 297/297, focused checks 53/53, lint/build and diff-check pass. Before/after strict audits use 200 prompts and seed `prompt-quality-baseline`, both with zero blockers and the same 21 diagnostic signals. A 168-case comparison against `44c88b8` confirms unchanged non-MJ output bytes for ordinary full/cowboy/medium crops, only the intended selected-pattern source restoration for close crops, and unchanged random draws throughout. Historical baselines remain unchanged.
- Browser checks at 1440x1000 and 390x900 cover all six current workspaces, live cartoon chest-print retention in all six outputs, full-face parent framing and Saved Cards save/reapply. No document overflow, broken images or warning/error logs were observed at those tested viewports. Local test favorite `P2CUDV` retains the pattern example; reapplying it reproduced all six saved texts. The original preview was restored and all six texts matched the pre-QA values exactly.
- Git delivery is authorized for `main` → `origin/main`; consult Git history and the remote for the delivery checkpoint. Deployment and external image-generation acceptance remain separate steps. The existing Vite large-chunk warning and narrow mobile output columns remain. User image folders/files are untouched.

## Chest-up outputs preserve the same capture state (2026-09-22)

- `chest-up-portrait` and `chest-up-mj-portrait` now reproject the same resolved character, pose, wardrobe and scene into a fixed `4:5` chest crop. Posture identity, all nine selected manual sitting objects and visible upper-body actions remain; hidden lower-body geometry is omitted. The reviewed ROCK gesture and the upper-torso clause of `standing-pelvis-back-curve` are retained in these two derivatives. See [same-state contract](specs/chest-up-same-state-v1.md).
- GPT chest follows the corresponding main GPT camera geometry, ambient-light and directional scene/lighting policy, with the same mode exclusions. MJ chest uses its own chest-projected model and the corresponding main MJ scene/imaging assembly, including aperture/shutter and lens adaptation. Ordinary MJ chest no longer reintroduces style/film prose omitted by ordinary main MJ. Both chest outputs inherit eligible same-person bathroom mirror semantics.
- Live F settings update both MJ parameter tails; the chest tail always keeps `--ar 4:5`. The F help text now describes this behavior. Source selections, RNG, storage schemas and the other four outputs remain unchanged. Public output contract is `1.17.0`, fixed-framing contract is `4`, and Z remains `1.16.0`. This newer chest-only contract supersedes earlier historical derivative exclusions below.
- Validation: frontend tests pass 985/985, Prompt Quality 292/292, lint/build and diff-check pass. The same-seed 200-prompt strict audit reports zero blockers and 21 diagnostic-only signals, unchanged from the pre-change run. All scoped historical matrices retain byte-identical protected outputs, selections and random draws against a clean `dad8951` source archive; an additional 244-case comparison also reports no protected-output or selection mismatches. Historical baseline files remain immutable; the new chest baseline is recorded separately.
- Browser checks at 1440x1000 and 390x900 cover all six current workspaces, live F synchronization, ROCK/torso retention, fixed chest ratios and Saved Cards save/reapply. No document-level overflow, broken images or console/page errors were observed at those viewports. Local test favorite `8ZYVQV` retains the verified six-output example; reapplying it produced text identical to the saved preview. The existing Magnific Z-Image Turbo provider guard correctly disables fixed-4:5 generation and requests a supported model; no external image generation was performed. The original F settings and DLL prompt source/ratio were restored after QA.
- Git delivery is authorized for `main` → `origin/main`; consult Git history and the remote for the delivery checkpoint. External image-quality acceptance and deployment remain separate steps. The Vite build retains its existing large-chunk warning; user image folders/files remain untouched.

## Full-face tilted close-up framing (local, 2026-09-22)

- PAGE1 `構圖景別` retains the existing `半臉傾斜特寫` and adds an independent `全臉傾斜特寫` option with its own append-only ID. Both options remain selectable and participate in unlocked framing randomization; existing half-face locks and restore behavior are unchanged.
- Full-face generation resolves exactly one left- or right-edge placement per result and shares that opening across Gpt, Z-Image and AI. The selected edge keeps a narrow margin around the complete facial outline, the opposite side retains broad negative space, and the public text explicitly requires that the subject must not be centered. It uses the existing `headShoulders` visibility boundary, preserves upper clothing and head/neck accessories, omits Body Type and canonical pose, and keeps a slight tilted frame. Its compatibility metadata permits front view while excluding rear-facing and extreme high/low camera combinations.
- Public output and Z contracts are `1.16.0`; the fixed-framing contract is version `3`. Focused framing, visibility, photography and integration checks pass, frontend tests pass 975/975, Prompt Quality passes 282/282, lint/build, source sync/check, Python sync tests, public-asset check and diff-check pass. The same-seed 200-prompt strict audit reports zero blockers and 21 diagnostic-only signals. Browser validation at 1440x1000 and 390x900 confirms both framing options coexist, the live full-face output retains the complete-face/non-centered wording in all three primary prompts, reroll produces both right and left placement, and all six current workspaces have no document overflow, broken images or console errors. No external image-generation acceptance, commit, push or deployment is included.

## Facial piercings and punk expression / hand gesture (local, 2026-09-21)

- PAGE1 single-subject C accessories now exposes independent `nosePiercingId` and `lipPiercingId` controls, each defaulting to `全無`, with four concrete choices. They are manual-only; section randomization resets them to none. The lower-lip double hoops use asymmetric placement with model-decided side and spacing. None descriptions never enter public prompts.
- The shared subject-accessory path retains selected piercings in GPT, Z-Image, Midjourney and the existing derived outputs, including face close-ups. Editor/Generation Outputs summaries, selection snapshots, Saved Cards and Markdown restore include both controls. Duo per-role piercing controls are not introduced.
- B adds manual-only `龐克挑釁吐舌` and `雙手比 ROCK 手勢` (`both-hands-rock-horns`). The expression describes tongue, lips, brow and eyelids without overriding gaze/head direction. The hand source specifies extended index/little fingers, folded middle/ring fingers, and thumbs across the folded fingers; it uses existing crop projection and remains available across posture bases.
- Existing expression IDs are preserved by appending the new source row. Historical scene fixture comparisons ignore only empty/none values of the two new controls; concrete values and all historical output/RNG checks remain observable.
- Validation: frontend 972/972, Prompt Quality 279/279, focused piercing/restore 3/3, lint/build, source sync/check, Python sync tests, public-asset check and diff-check pass. Same-seed 200-prompt strict audit has zero blockers and 23 diagnostic signals, matching the pre-change audit. Browser checks at 1440x1000 and 390x900 cover accessory selection, live six-output presence, expression/hand selection, save/restore and five-workspace navigation; no document overflow or console errors. Desktop/mobile accessory screenshots were inspected inline. One local test favorite (`F4CSQ2`) was retained to make the verified combination reviewable. No external image generation, commit, push or deployment in this batch.

- Additional browser observation after resetting the viewport: at default inner width 1141px (client 1126px), the header API-settings action extends document width to 1146px. The tested 1440px/390px layouts pass; this separate header-width issue is recorded but not changed in the accessory feature batch.

## Pose contact/support manual-object v1 (local, 2026-09-19)

- Standing, kneeling and squatting now expose no external contact/support object beyond the compatible `全無` selection. In this context `全無` means that no external object is specified and the image model may arrange the posture naturally; non-lying random resolution no longer injects a wall, edge, plinth or other relationship/support anchor. Existing retired IDs remain restorable for saved-data compatibility but stay hidden and out of random pools.
- Sitting exposes nine manual-only concrete locations: a chair, ornate single velvet armchair, sofa, bench, step, bed, ground, inside a bathtub, and a bathroom vanity countertop beside the sink. Their English sources use concise pose-plus-object wording. They do not add weight-bearing, visibly clear contact or inferred prop language, and they are never selected randomly.
- Ordinary PAGE1 single-subject main Z-Image still omits relational independent anchors, but preserves the nine source-marked manual sitting objects through `meta.preserveInSceneIntegratedZ`. GPT and Midjourney retain the same selected object through the shared canonical pose. Lying and `supineSurfaceLed` behavior remain unchanged.
- Public output and Z contracts are `1.15.0`. Focused pose/compatibility/assembly regressions pass 170/170, including all nine objects across GPT, Z-Image and Midjourney plus the deliberate historical `R19` random-standing transition to free arrangement. Final frontend tests pass 969/969, Prompt Quality passes 279/279, lint/build/diff-check pass, and the strict same-seed 200-prompt audit reports zero blocking signals with 23 diagnostic-only findings. Browser validation confirmed the exact standing/kneeling/squatting one-option matrix and ten-option sitting matrix, loaded all five active workspaces at desktop and 390×900 mobile sizes, found no document-level overflow or browser console/page errors, and visually reviewed final desktop/mobile captures. This batch is committed and pushed on `main`; consult Git log and the remote for the delivery checkpoint. Deployment and external image-model acceptance remain separate.

## Subject Light Styles + remaining Z-Image scene detail priority (2026-09-15)

- This local batch rewrites the 25 non-none `光線表現 (Light Style)` English source descriptions in `knowledge_base/camera_and_lighting.md` and the generated `webapp/src/data/database.json`. Public option IDs, Chinese labels, UI, selection/storage payloads and renderer contracts are unchanged. The new wording is subject-scoped (direction, quality, color or projection, and shadow behavior); it does not introduce scene, pose, wardrobe, lens or film facts. Exact source text is pinned by [subject-light-styles-v1](specs/subject-light-styles-v1.md).
- Runtime compatibility aliases accept both the reviewed wording and the historical wording. The legacy normalizer in `subjectLightFixtures.js` is test-only and is used to compare immutable historical prompt hashes; runtime prompts use the reviewed wording. The 25-row source sync completed successfully.
- The remaining 38 B-section scene sources are now ID-bound in `zImageSceneDetailPriority.js`, bringing the reviewed low-camera priority map to 45 locations (the original seven plus 38). Only ordinary single-subject main Z-Image at effective waist/knee/ground/worm-eye camera heights uses these source-backed opening substitutions; unknown/custom sources fail closed, and GPT/MJ/derived/fixed/duo/character-card/supine paths remain unchanged. The half-face crop is excluded from the integration matrix when its camera projection coerces low height to eye level. Exact wording and matrices are recorded in [z-image-existing-scene-detail-priority-v2](specs/z-image-existing-scene-detail-priority-v2.md).
- Focused prompt/scene regressions passed 137/137 in the original batch. The 2026-09-18 combined review with the high-angle batch passed frontend `npm test` 963/963, `npm run test:prompt-quality` 275/275, lint, build, `git diff --check`, `python3 scripts/sync_to_json.py --check`, Python sync tests, public-asset validation, and the strict same-seed audit (200 prompts, zero blocking signals; 23 diagnostic-only findings). Browser smoke at 1440x1000 and 390x900 exercised the five active workspaces without document-level horizontal overflow or console errors. This verifies the local implementation; external image quality and deployment remain separate.
- The 2026-09-18 combined delivery covers this source/runtime/fixture/test batch, the camera-distance batch below, and a narrow historical-test bridge correction. The bridge now reverses only new high-angle distance wording when comparing frozen hashes; it preserves earlier approved full-body and GPT camera geometry. Consult Git log and the remote for the actual commit/push checkpoint. Earlier documentation-only reconciliation is `7c012ac`; the preceding duo fix is `696dff7`. The untracked `Docs/0822_new/`, `Docs/0912_test/` and `Docs/lie_on_back/` asset folders are not part of this delivery.

## High-angle camera distance cues (2026-09-18)

- Ordinary PAGE1 single main Z-Image and GPT now distinguish `高位俯視`／`鳥瞰`／`正上方` with soft camera-to-subject distance cues: roughly 1.5–2 m close portrait distance, roughly 3–5 m high-and-set-back spatial distance, and roughly 1–2 m directly overhead at a 90-degree angle. The wording also separates subject scale: high keeps the subject dominant, bird's-eye shows more surrounding spatial layout, and top-down stays flattened with no diagonal viewing direction.
- The distance phrases are descriptive Prompt guidance only; they do not add UI options, lock fields, focal-length changes, storage changes, or Midjourney behavior. The ordinary main Z path opts into the crop-aware non-full wording; special subjects, Character Cards, fixed/duo/derived paths keep their existing camera text. GPT uses the same angle family in its main Composition projection.
- The earlier 267/273 Prompt Quality snapshot exposed six frozen-hash comparisons that used an overbroad historical camera normalizer. The bridge is now distance-only; the combined review passes 275/275 Prompt Quality, 963/963 frontend tests, lint/build, data sync checks and a zero-blocker strict audit. Desktop 1440x1000 and mobile 390x900 navigation covered five active workspaces with no document overflow or browser console errors. Live ordinary main GPT/Z outputs showed the three distance profiles; Midjourney retained its compact angle labels. Bird's-eye and top-down are incompatible with cowboy medium framing under the existing selection matrix, so the live check used full-body framing for those angles. This is prompt/runtime validation, not external image-model acceptance or a verified deployment.

## Near-contact medium / cowboy worm-eye (2026-09-14)

- Starting checkpoint `main / b74a432` (GPT Composition committed and pushed). Near-contact correction committed/pushed as `1b69b8c`, but [CI run 34818235192](https://github.com/Cooperfu615-Desinger/Virtual_Photography_Studio/actions/runs/34818235192) failed (934/935); build/deploy skipped. Latest verified successful deployment remains `b74a432`. [Approved copy and scope](specs/close-worm-eye-medium-cowboy-v1.md).
- Follow-up is test-only: the old unseeded imaging-cleanup assertion accepted straight-apostrophe/old camera text, rejecting approved curly-apostrophe near-contact text at randomly selected medium/cowboy crops. Fixed fixtures now cover medium/cowboy/full-body × standing/kneeling in the mirror studio, verify exact GPT/Z close copy and preserve style/lens/effect checks. Production code, prompt English, UI and catalog remain unchanged. Three test fixes and this status update form one local commit (see Git log); no push/new deployment in this follow-up.
- Initial follow-up validation: focused 13/13 and Prompt Quality 266/266 passed, but full suite twice 934/935 exposed random chrome-swimsuit and salt-flat ground assertions. User then authorized stabilizing both tests and committing the three-test correction together.
- Both additional test fixes isolate the chrome swimsuit from random outer layers, pin the 13 scene-wording cases to eye level and add explicit salt-flat height retain/omit coverage for GPT/Z. All original material/scene assertions remain. Focused 49/49, full frontend 936/936, final Prompt Quality 266/266, lint/build/diff-check pass. An additional unchanged unseeded outfit-deduplication test failed once in Prompt Quality before passing the full suite and quality rerun; retain this as an open stability limitation, not part of these fixes. Delivery/validation details are in the linked spec; no new deployment is confirmed.
- Ordinary single main GPT/Z only, mediumWaist/cowboyKnee worm-eye. Standing uses lower torso or thighs as near foreground; nonstanding uses equally close pose-neutral contours. Strong foreshortening, edge stretching and permitted lateral cropping; no forced fisheye, standing, support or full figure. All other output text, selection/storage/UI/catalog and prior fullBody behavior unchanged.
- Frozen 6,370-case camera-only matrix, exact English and codec assertions pass. Frontend 935/935, Prompt Quality 266/266, lint/build/diff-check pass; same-seed strict 200 remains zero blockers/23 diagnostics. Historical baselines unchanged; external image quality requires user testing.
- Five-workspace desktop 1440x1000/mobile 390x900 smoke and screenshots reviewed. Live medium/cowboy/ground/full transitions, kneeling-neutral text and DLL source verified; no observed warning/error logs, loaded character images intact, six cards retained, controls/source/viewport restored. Browser PARTIAL: existing narrow mobile output columns/button truncation remain; Z copied toast observed but clipboard readback empty, download bytes not reverified. No CSS/UI or external image generation.

## GPT Composition camera spatial v1 (2026-09-14)

- Starting checkpoint `main / 17cc411` (Scene/Lighting committed and pushed). Composition batch committed and pushed as `b74a432`; deployment not verified. [Scope and evidence](specs/gpt-composition-camera-spatial-v1.md).
- Ordinary single main GPT only: replace recognized extreme-angle shorthand with crop-aware camera geometry; full body uses the approved six groups, with natural height hints retained and ground/worm-eye distance distinguished. Ratio, orbit, hand composition modifier, canonical pose, Scene/Lighting, all other output fields and excluded paths stay unchanged. No lens, selfie compatibility, UI, DB or storage changes. Output contract 1.13.0; camera source 1.0.0.
- Frozen 6,320-case matrix passes; exact approved Composition-only inverse preserves old hashes, selections and RNG. Historical baselines not rewritten. Final frontend 931/931, Prompt Quality 262/262, lint/build/diff-check and same-seed strict 200 pass (zero blockers, unchanged 23 diagnostics). External image quality requires user testing.
- Five-workspace desktop 1440x1000/mobile 390x900 smoke completed, with live six-group camera text, full-body-to-medium reversion, preserved left-profile cue, unchanged chest-up derivative and DLL source toggles verified. Six cards retained, original controls/source/viewport restored, no observed warning/error logs or broken character images. Tested layouts had no document overflow; existing narrow mobile PAGE1 output columns remain. Browser acceptance PARTIAL: clipboard/download bytes not reverified and prior D-toolbar issue not fixed or revalidated here. No external image generation.

## GPT Scene / Lighting visibility v1 (2026-09-14)

- Historical starting checkpoint `main / 1209e18` (shared ambient batch committed). This visibility batch is now committed and pushed as `17cc411`; no deployment acceptance claimed. [Approved scope and evidence](specs/gpt-scene-lighting-visibility-v1.md).
- Ordinary PAGE1 single main GPT only: preserve complete effective sources and existing section order, then omit exact reviewed ground clauses at waist/knee/floor/worm-eye angles and sky clauses at high/bird-eye/top-down angles. Shared authored ambient core and subject light remain; unknown sources, scene identity and pose/contact are protected. No upper-scene additions or camera-distance/full-body camera changes. Output contract 1.12.0; visibility source 1.0.0.
- Frozen 5,614-case before/after matrix passes: other GPT sections, five other outputs, selection and RNG unchanged. Final frontend 927/927, Prompt Quality 258/258, lint/build and diff check pass. Same-seed strict 200 / `prompt-quality-baseline`: zero blockers, unchanged 23 diagnostics. Historical snapshot files were not rewritten. An earlier run hit the existing random Z salt-flat ground assertion; read-only HEAD comparison reproduces identical old/current Z output, so the unrelated flake remains unfixed.
- Browser: desktop 1440x1000 / mobile 390x900 across all five required workspaces; live engawa low/high/reversion, blue-hour sky/core, rain-after wall reflection, subject light and DLL source verified. Six existing cards retained, no observed warning/error logs, original selections/source/viewport restored. Acceptance remains PARTIAL: existing mobile PAGE1 D-toolbar overflow (375 client / 435 scroll in fixed-scene tab; previous baseline recorded 411 in another D state), narrow output columns, and clipboard/download bytes not reverified. No CSS/JSX or storage changes; external image quality still requires user testing.
- Next approved discussion area is GPT camera-height/distance presentation; not implemented here. User asset folders remain untouched. Do not infer commit/push, deployment or additional lighting scope from this completion.

## Shared ambient-light descriptions v1: ordinary main GPT/Z (2026-09-14)

- Historical batch starting checkpoint main / `426f63f` (regular-length hoodie already committed); this ambient batch is now committed as `1209e18`. The historical scene batch below is committed as `981475d`. Its original full-GPT ambient rule is superseded only for eligible main GPT by the visibility phase above.
- 36 reviewed Ambient Light Conditions use an exact ID/zh/source-bound authored overlay: GPT retains the complete new description; ordinary main Z retains the light core and projects only tagged sky/surface details. In that historical ambient-light batch, Subject Light Styles (25), catalog/UI/IDs/compatibility/storage, MJ, derivatives and excluded paths remained unchanged; the later Subject Light batch is recorded at the top of this file. Source v1.0.0, Z contract v1.12.0, output contract v1.11.0; [scope, all English wording and validation](specs/ambient-light-shared-descriptions-v1.md).
- Frozen 720-case matrix and 10 excluded fixtures pass; selection/RNG and non-ambient bytes remain identical. Saved Cards and Markdown primary output text round trips pass. Frontend 923/923, Prompt Quality 254/254, lint/build and diff check pass. Same-seed strict 200: zero blockers and unchanged 23 diagnostics; only GPT/Z length statistics differ.
- Browser checked at desktop 1440x1000 and mobile 390x900 across the five required workspaces. Live blue-hour high/low difference, cumulus specificity, rain-after wall reflection, mixed subject lighting and DLL source toggle verified. No observed warning/error logs; character images complete after loading. Six existing cards retained, original controls/source/viewport restored. Browser acceptance remains PARTIAL due to existing mobile PAGE1 overflow (375 client / 411 scroll) and narrow outputs; clipboard/download bytes not reverified. No external images generated. User untracked folders untouched.
- The 25 Subject Light Styles are now handled by the local combined batch above; the historical ambient-light contract itself remains unchanged.

## Z-Image existing scene-detail priority: ten reviewed scenes (historical v1; superseded by v2)

- Starting checkpoint `main` / `f6a2ed9`, already on `origin/main`; the prior eighteen upper-scene sources are committed. This batch is local only, not staged/committed/pushed/deployed.
- Seven approved existing-source priority substitutions and three unchanged controls are implemented for ordinary single main Z at effective waist/knee/floor/worm-eye heights. Main Z contract `1.11.0`, detail-priority source `1.0.0`; [exact wording, scope and evidence](specs/z-image-existing-scene-detail-priority-v1.md). This is a bounded exception allowing only reviewed same-location raw fragments, not full source restoration. Catalog, UI, other renderers, selections, storage, floor/sky and camera rules remain unchanged.
- Frozen 1,430-case before/after comparison passes; other output bytes, selection and RNG remain identical. Final frontend 919/919, Prompt Quality 251/251, lint/build pass. Same-seed strict 200 audit is identical before/after: zero blockers and 23 diagnostics.
- Ten live scene openings, high/low reversion and five-workspace desktop/mobile smoke checked without observed warning/error or broken images. Existing six cards and original controls/viewport retained. Browser acceptance stays PARTIAL: prior mobile PAGE1 overflow remains; copy success UI seen but clipboard readback empty, download bytes not reverified. No external images generated; user folders untouched.
- Historical snapshot: B-section review then covered 10 of 48 scenes (7 changes / 3 controls); the remaining 38 were not yet authorized or changed at that point. The later v2 batch above records the additional 38; no further A/B pack was requested.

## Z-Image upper-scene v2: remaining fourteen approved sources (2026-09-13)

- Current checkpoint is local `main` / `71b4b20` (the prior first-four/full-body work was committed and pushed). The older sections below are historical phase reports. This extension is local only: no staging, commit, push or deployment.
- All eighteen approved locations now have ID-bound upper-scene sources: original four unchanged plus fourteen approved additions. Main Z contract `1.10.0`, source `1.1.0`; [formal specification and exact wording](specs/z-image-upper-scene-v2.md). No additional A/B packs requested. Locations Markdown/JSON, UI, selection/storage, floor/sky rules, full-body camera rules, GPT/MJ and excluded paths are unchanged.
- Frozen 930-case pre/post comparison passes, permitting only the fourteen added main-Z opening clauses and preserving every other output, selection and RNG. Prompt Quality 248/248; final frontend 916/916; lint/build pass. Strict 200 / `prompt-quality-baseline` before/after logs are identical: zero blockers, 23 diagnostics. Earlier full run hit the known unseeded scene-ground assertion (915/916); this existing flake is not fixed.
- Saved Cards IDs/text and Markdown exported text are preserved. Read-only `71b4b20` comparison confirms an existing Markdown inference limitation: these fourteen all-none-style fixtures restore location as none despite retaining prose. Codec unchanged; do not call this full Markdown selection round-trip acceptance.
- Browser: fourteen live low-angle additions, high/low reversion, DLL source toggles and five-workspace desktop 1440×1000/mobile 390×900 smoke checked. No observed warning/error logs or broken images. Existing six Saved Cards retained; original scene/camera/source controls and viewport restored. Existing mobile PAGE1 overflow (375 client / 411 scroll) remains; clipboard/download bytes not reverified, so overall browser acceptance is PARTIAL. No external images generated; user image folders untouched.

## Z-Image full-body camera presentation v1 (2026-09-13)

- Local `main` / `fa22169`, built on the still-uncommitted upper-scene v2 work below. No staging, commit, push or deployment. Main ordinary single Z contract is now `1.9.0`; see [full-body camera specification](specs/z-image-full-body-camera-v1.md) and [six runtime test prompts](specs/z-image-full-body-camera-v1-test-prompts.md).
- Full-body angle sentences now distinguish six presentation groups: natural (including Dutch roll), floor-level, close worm-eye, high-angle, diagonal bird-eye and vertical top-down. Natural height hints remain; standing worm-eye names feet/lower legs, while other poses use generic near/far body geometry. No forced standing, barefoot or fisheye. UI, catalog, resolved angle IDs, other crops, GPT/MJ, derivatives and excluded paths are unchanged. Prior floor/sky and upper-scene rules still use the original effective angle.
- Frozen 431-case pre-change comparison confirms only approved main full-body Z camera sentences differ; all other output bytes, selections and RNG match. Historical snapshots were not rewritten. Saved-text/Markdown round trips pass. Latest frontend 913/913, Prompt Quality 245/245, lint/build and same-seed strict audit (200 / `prompt-quality-baseline`) pass, with zero blockers and the same 23 diagnostic findings. This does not resolve the historical unseeded test flakes noted below.
- Browser: desktop 1440×1000 / mobile 390×900 five-workspace smoke, live full-body angle previews, full-body-to-medium reversion, Dutch roll, and DLL source toggle verified. Six existing Saved Cards remain; no cards or external images created. Existing mobile PAGE1 toolbar crowding/narrow output columns remain outside scope; browser acceptance stays PARTIAL because clipboard/download delivery was not reverified. Runtime image-quality acceptance remains pending user testing.

## Z-Image upper-scene v2: first four approved locations (2026-09-13)

- Starting checkpoint: local `main` / `fa22169` (v1 already committed/pushed). User accepted V2-1–4 B prompts and reported all six waist-level/medium A/B cases visually sound; yacht marina and Kabukicho stay unchanged. This v2 implementation is local only, not staged/committed/pushed/deployed. See [v2 specification](specs/z-image-upper-scene-v2.md).
- Main ordinary single Z contract `1.8.0` appends one or two approved location-ID-bound upper-scene clauses for engawa, washitsu, abandoned conveyor, and grassy park at resolved waist/knee/floor/worm-eye cameras only. It preserves v1 floor/sky reductions, requires surviving matching scene identity, avoids duplicate clauses and does not guess objects or backfill raw catalog. Other renderers/excluded paths, catalog, UI, storage and IDs remain unchanged.
- Frozen pre-change 230-case hashes cover four locations × ten angles × four framings, 40 excluded cases and 30 control/none cases. Only approved main-Z clauses differ; all other outputs, selections and RNG match. Four waist-up outputs exactly match user-accepted B samples. Focused 73/73, Prompt Quality 240/240, lint/build and same-seed strict 200 audit pass; zero blockers and unchanged 23 diagnostics. Existing 45-case assembly snapshots remain unchanged.
- Full suite latest 907/908, not all green. Two unseeded runs exposed existing scene-ground / ambient-sky assertions at random camera angles. Read-only HEAD-engine comparison reproduced scene failure with LCG seed 123 and lighting failure with seed 1 identically in HEAD/current. The two unrelated old tests were preserved; details in v2 spec.
- Browser PARTIAL: five-workspace desktop/mobile smoke, four live scene outputs, low/high toggle, DLL source and six existing Saved Cards verified. No warning/error logs or broken images observed. Mobile PAGE1 D toolbar overflows (375 client / 411 scroll) even after restoring unchanged Kabukicho; CSS/JSX untouched. Native AX selection resolved selectOption limitations. Original controls and viewport restored; no cards or external images created; copy/download bytes remain unverified.
- [Twelve knee/floor/worm-eye test prompts](specs/z-image-upper-scene-v2-low-camera-prompts.md) are runtime-derived and ready for user evaluation; image acceptance does not extend beyond the earlier waist-level/medium test. Preserve user image folders and the earlier untracked proposal/A-B files.

## Z-Image directional scene / ambient reduction v1 (2026-09-13)

- Starting checkpoint: local `main` / `7a7569a` (MJ phase already committed). This new phase is local only, not staged/committed/pushed/deployed. See [direction specification](specs/z-image-scene-direction-v1.md).
- Eligible ordinary single main Z only, contract `1.7.0`: post-crop/post-compaction exact reviewed source reduction omits ground details at waist/knee/floor/worm-eye cameras and visible sky at high/bird-eye/top-down cameras. Surviving scene clauses merge into the opening; ambient condition remains separate with existing subject light. No source backfill, upper scenery invention, global keyword deletion or database/UI/storage mutation.
- Source identity, intrinsic pose contact, light effects and exact visible text are protected. Unknown/custom wording is preserved unless it exactly matches reviewed clauses. GPT/MJ, derivatives, excluded modes and independent workspaces remain unchanged.
- Fresh gates: full frontend 904/904, Prompt Quality 236/236, lint/build/diff-check passed. Same-seed audit (200 / `prompt-quality-baseline`): zero blockers, unchanged 23 diagnostics. All 45 existing fixture inputs/selections/RNG and other-output hashes remain unchanged; additive Z expected snapshot preserves historical baselines. External image acceptance pending.
- Browser: desktop 1440×1000 / mobile 390×844 five-workspace smoke, low/high-camera scene and ambient toggles, and DLL Z source selection verified; test selections restored and six Saved Cards preserved. Acceptance is PARTIAL: mobile PAGE1 scene toolbar crowding and narrow three-column outputs were observed under unchanged CSS/JSX; no unrelated layout fix. Copy/download end-to-end limitations were not revalidated this phase. Full evidence in the direction spec.
- Preserve untracked user assets: `Docs/0822_new/`, `Docs/0912_test/`, `Docs/lie_on_back/`.

## Single-subject scene-integrated assembly: Midjourney phase (2026-09-13)

- Starting checkpoint: local `main` / `b5ebebd`, already pushed to `origin/main` for the Z-Image phase. This MJ phase is implemented locally but NOT staged, committed, pushed or deployed. See [assembly specification §6](specs/page1-single-scene-integrated-assembly-v1.md) and [regression evidence §9](specs/page1-single-scene-integrated-regression-v1.md).
- Main ordinary single-subject MJ description contract is `1.8.0`: location identity precedes composition/subject; the entire projected canonical pose precedes wardrobe; remaining scene/lighting and compact optics follow. Selfie and contact/support remain verbatim inside canonical pose, unlike Z's anchor omission and separate selfie positioning. No new scene facts, camera geometry, random draws or wardrobe deletion.
- Only the eligible main MJ omits photography-style / film-simulation sources and aliases. Lens/adaptation and optical effects are retained; selected aperture/shutter now contribute their first source clause (the previous main producer omitted them). F parameters remain identical; no automatic `--p` or Moodboard behavior. UI settings and summaries still preserve selected style/film.
- GPT, the completed Z renderer, all three derivatives, duo, fixed composition, dedicated subjects, Character Cards / identity imports, supine surface-led and independent workspaces remain unchanged. The historical baseline and Z expected JSON are immutable; a separate MJ expected snapshot covers the 35 eligible inputs. All 45 selection/RNG records match, and excluded outputs remain byte-identical.
- Fresh gates: `npm test` 897/897, Prompt Quality 229/229; same-seed strict audit (200 / `prompt-quality-baseline`) zero blockers and unchanged 23 diagnostic-only findings. MJ mean / p95 / max words: 161.2 / 207 / 251 → 160.3 / 205 / 251; all other outputs' statistics unchanged. Lint/build results and browser limitations are recorded in regression §9.
- Browser QA remains PARTIAL: 1440×1000 / 390×900 navigation/render checks across all five workspaces plus Observation Capture, main MJ style/film omission and optics/canonical retention, and existing Saved Cards display/reapply were exercised. Old saved MJ text remains unchanged in its card; applying its selections creates the new runtime preview, not a promise of old-preview bytes. Clipboard reads/paste and Markdown download-event capture remain unavailable in the in-app browser. No cards were added/deleted. Effective single-subject selections were restored; toggling duo during QA left the existing inactive duo-expression default `same-direction-away` visible in the B summary (selecting none/random normalizes back); no code fix or storage bypass was made for this unrelated behavior.
- Next gate: verify copy/download with a supported browser, then test actual MJ renderer output in Midjourney with explicit Personalization/Moodboard settings and user acceptance. Do not claim external image-quality acceptance or online availability. User image folders remain untouched/untracked.

## Single-subject scene-integrated assembly: Z-Image phase (2026-09-13)

- Git checkpoints: specification `f187bbf`, behavior-neutral regression baseline `1be19e8` and this Z runtime phase `b5ebebd` were committed/pushed from local `main` to `origin/main`. This is Git delivery, not a verified online deployment. The bullets below are the Z-phase historical record; the newer MJ phase is described above. See [assembly specification](specs/page1-single-scene-integrated-assembly-v1.md) and [regression evidence](specs/page1-single-scene-integrated-regression-v1.md).
- Ordinary PAGE1 single-subject main `zImagePrompt` now uses Z contract `1.6.0`: projected location identity and visible selfie source precede the subject; pose precedes wardrobe; remaining scene clauses and existing lighting/imaging follow. Only the independent `poseAnchorId` source is omitted. Intrinsic feet/knees/elbow contact, crop visibility, prop precedence, selected wardrobe and all selection/storage fields remain intact. No support-object inference or new visual facts are added.
- Shared canonical pose is not mutated. Root AGENTS and the authoring guide record the approved Z-only projection exception. GPT, MJ, the three derived outputs, duo, fixed composition, dedicated subjects, Character Cards and supine surface-led paths retain the existing behavior. User-confirmed Character Card and supine exclusions must not be re-opened implicitly. Database, UI, storage schema and independent workspaces are unchanged.
- The immutable 45-input / 19-family historical baseline is retained. A separate Z expected snapshot covers 35 eligible inputs; all five other output hashes and all six hashes for the 10 excluded inputs remain identical. Focused assembly 55/55, Prompt Quality 225/225, full frontend 893/893, lint/build and same-seed strict audit passed. Audit retains zero blockers and the same 23 diagnostic-only findings. One unseeded expression test flaked once; seed `expression-flake-proof-18` reproduces the same failure with both HEAD's old renderer and the new renderer, with byte-identical GPT text containing a facial-feature `gaze-ready` phrase. No unrelated expression fix was made.
- Local browser: desktop 1440×1000 and mobile 390×900 navigation/render checks across the five workspaces plus Observation Capture passed; no observed console errors, broken images or document horizontal overflow. PAGE1 squat/selfie/anchor omission, six displayed outputs, Saved Cards text preservation and six-output restore passed. Clipboard bytes and Markdown download could not be verified through the in-app browser (empty clipboard read / download-event timeout without page errors), so browser acceptance is PARTIAL, not a full pass. Existing Saved Cards were preserved; one local QA card `#1KNL0X` remains. Changed PAGE1 B options, orbit and hair-styling preference were restored after QA.
- At Z-phase handoff, main MJ still retained style/film; that subsequent implementation is now recorded above. Browser copy/download acceptance and external image-model evaluation remain pending. User-owned `Docs/0822_new/`, `Docs/0912_test/`, `Docs/lie_on_back/` remain untouched/untracked. No external image generation was performed.

## GPT Prompt phase 1 cleanup (2026-09-10)

- The generated PAGE1 `Gpt` output (`grokPrompt`) no longer appends the legacy `multi-cut sequence n=2` line. The GPT output contract is now version `1.8.0`; historical saved Prompt text remains readable, while Z-Image and AI contracts are unchanged.
- GPT-only formatting cleanup now removes exact repeated sentences or comma-delimited fragments after whitespace and punctuation normalization. It does not semantically compress selected English descriptions or alter the shared selection model.

## GPT Prompt phase 2 composition label (2026-09-10)

- Newly generated main `Gpt` output (`grokPrompt`) now labels the existing shared composition sentence as `Composition:` between `Image Type` and `Subject`, for both single and duo modes. The resolved composition text and all other renderer content are unchanged; the GPT output contract is now version `1.9.0`.
- The label is a structural boundary for GPT Image prompt readability and downstream section-aware tooling. Z-Image, AI, derived-output wording, API parameters, and the shared selection model are unchanged.
- Saved Cards and standard Markdown import remain compatible with legacy GPT text that has an unlabeled composition paragraph. The codec stores and restores the prompt text as-is and continues matching controls from source descriptions rather than requiring the new heading.

## GPT Prompt phase 3 aspect-ratio cue (2026-09-10)

- Normal newly generated `Gpt` output now begins its `Composition` section with the resolved PAGE1 aspect ratio and orientation in natural language: square, vertical portrait, landscape, or wide landscape plus the exact ratio. The existing framing, angle, orbit, and Pose Composer text follows unchanged.
- The cue is GPT-only and is omitted when the ratio is explicitly `none` or when a fixed-composition set owns the specialized composition wording. It does not alter Z-Image, AI/Midjourney text, API request parameters, stored selection IDs, or the historical `grokPrompt` field mapping.
- The GPT output contract is now version `1.10.0`. Representative GPT hashes were updated only for normal single/duo ratio-bearing outputs; fixed-composition hashes and all Z-Image/AI descriptive baselines remain unchanged.

## Local-detail mechanism removal (2026-09-10)

- The local-detail／局部超特寫 derived-output mechanism has been removed from the engine, PAGE1 UI, DLL source list, PromptCard export, and Saved Cards user-facing flow. PAGE1 is back to the six established outputs and the original renderer/data flow.
- The Saved Cards codec writes the established v3 payload again. It accepts legacy v4 records created during the local-detail experiment, preserves their six main prompt fields and selection data, and silently drops `localDetailPrompts`／`localDetailTarget` when the record is read or rewritten. Local-detail Markdown sections are ignored as unknown sections.
- The dedicated local-detail source, projection, consumer, test, inventory, and specification files were removed. This rollback does not touch the user-owned `Docs/0822_new/` or `Docs/lie_on_back/` folders. External image-generation quality is not asserted by this code rollback.

## Latest outerwear shoulder-wear update (2026-09-09)

- Follow-up: fastener detection now recognizes `button-up`, restoring random half-buttoned opening for the revised longline shirt without treating buttoned cuffs alone as a front closure. A 200-seed regression verifies half-buttoned reachability and exclusion of half-zipped opening. Full frontend passed 827/827, Prompt Quality 168/168, lint/build and same-seed strict audit passed with unchanged diagnostic findings. Browser random generation reached half-buttoned shirt on attempt 4; desktop/mobile output inspection and five-workspace navigation smoke passed. Other catalog fit/opening conflicts remain outside this fix.
- `單肩露出` and `雙肩露出` now describe the garment slipping onto the upper arm(s), with the neckline lowering together with it. The phrases no longer introduce `jacket`／`outerwear` identities or rear-view conditions. The independent opening choice remains unchanged; `敞開穿` now emits `worn open at the front` and is not forced by shoulder styling.
- Only the Outerwear `長版襯衫` source is simplified to a longline cotton-poplin button-up shirt with a pointed collar, long button-cuff sleeves, and a curved shirttail hem. The Tops counterpart is unchanged. Existing option IDs, row order, labels, storage fields, and renderer mappings remain intact; old English sources are searchable restore aliases.
- AI retains effective shoulder-wear and opening source independently of the decorative-detail slot, and chooses the actual selected outer garment rather than a generic fit modifier as its identity. This covers ordinary separates and complete-look outer layers, including MJ chest-up; source fragments still must exist in the shared crop projection. Duo role ownership and Saved Cards selection/text round trips are regression-tested.
- Validation: final focused wardrobe／pipeline group passed 101/101, including the dedicated suite 5/5; Prompt Quality 168/168, full frontend 826/826, lint and build passed (existing Vite large-chunk advisory only). Source sync/check, Python tests 2/2, public asset validation, and whitespace checks passed. Before/after strict audit used 200 samples and `prompt-quality-baseline`: both had zero blocking／integrity／exact-duplicate／control-leakage／contradiction／coverage signals, with the same 23 diagnostic-only findings. Gpt mean words changed 580.8 → 579.6, Z-Image 318.2 → 317.0, AI 159.7 → 161.1 as required wear descriptions are retained.
- Browser validation at `http://127.0.0.1:5175/Virtual_Photography_Studio/`, desktop 1440×1000 and mobile 390×900, successfully selected the longline shirt, single/double shoulder styles, and half-buttoned/open states. All six visible outputs retained shirt identity and the matching shoulder phrase; half-buttoned did not become fully open. Reload preserved the chosen controls. All five workspaces were rendered and inspected; no document-level overflow, broken images, or warning/error logs were observed. Images were inspected in-tool; no repository screenshot assets were added. Saved Cards codec/legacy parsing is covered by deterministic tests; no user favorite was added/deleted. Real image-generation quality remains for user testing, not asserted from code/browser checks.

## Snapshot

- Repo: `/Users/cooperfu/Projects/Virtual_Photography_Studio`
- Frontend: `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp`
- App: Vite + React prompt generator
- Baseline for the facial-identity optimization: `main` at `45ee3ea`
- Normal working branch: `main`

## Current PAGE1 prompt outputs

- Single-subject output order is fixed as: `Gpt` (`grokPrompt`), `Z-Image` (`zImagePrompt`), `AI Prompt` (`midjourneyPrompt`), `胸上特寫照`, `MJ 胸上特寫照`, `全身角色照`.
- The historical `zImagePrompt` field now targets Z-Image Turbo through Magnific AI. PAGE1, PAGE2 Character Card bundles, copy labels, and newly exported Markdown display `Z-Image`; old `Grok/Z-Image` and `Z-Image Prompt` Markdown headings remain importable. The field, output/card ids, storage payloads, and restore mapping are unchanged.
- Z-Image now uses direct blank-line visual paragraphs with no `Create a／an`, GPT/Grok section labels, `Scene:` label, or selection/guard language. Its source order is image type, composition, subject, wardrobe, pose, scene, lighting, style, optics, rendering. Character Cards keep each permanent identity anchor once and separate wardrobe; duo roles use direct `Woman 1 has ... She wears ...` sentences; fixed sets use concrete spatial descriptions. Pose Composer continues to reuse the exact shared canonical pose.
- Z-Image single-subject composition now adds an eight-direction, crop-aware camera-to-subject geometry sentence after the shared framing／height／orbit line. The rule identifies the lens-nearest face side, shoulder／shoulder blade, waist or hip and the frontal／rear／three-quarter／side-on silhouette only when those anchors are visible in the current crop. Head direction remains owned by the unchanged shared canonical pose, so a right-side body can turn only its head toward the camera without collapsing the torso back to front view. Dedicated special subjects use neutral `subject` wording; duo, Gpt, AI, selections, storage, and historical field mappings are unchanged.
- `zImageTurboPromptContract.js` records the Magnific/Turbo profile, primary versus secondary sections, source-traceable reduction order, and estimated-token diagnostics (400 target, 480 soft max against the documented 512 sequence-risk boundary). It does not hard-truncate public Prompt text. A future Z-Image Base integration requires its own profile rather than inheriting these Turbo assumptions.
- Z-Image camera-geometry item-6 validation on 2026-08-13: focused geometry／contract／renderer tests passed 14 tests; `npm run test:prompt-quality` passed 139 tests; frontend `npm test` passed 689 tests; lint and build passed. The same-seed strict audit (`200`, seed `z-image-turbo-v1`) had zero blocking, required-output, duplicate, control-leakage, or contradiction findings. Z-Image length moved from the pre-item-6 avg／median／p95／max of 197.7／191／258／298 words to 222.1／216／284／321 because the concrete geometry is now a primary composition instruction; it remains below the contract's estimated-token soft maximum in the audited set. The audit retained 18 diagnostic-only existing wardrobe／scene findings across 17 prompts. Browser QA at 1440×1000 and 390×900 generated a full-body, shoulder-level, right-side Z-Image Prompt and confirmed the right shoulder／hip lens-nearest anchors plus side-on silhouette. All five workspaces had zero document overflow, broken images, console warnings, or errors.
- Z-Image strict-side follow-up on 2026-08-13 addresses Magnific outputs that still returned frontal fashion portraits from the first left-profile geometry. Left／right 90-degree templates now use mirrored near-far overlap: the near shoulder occludes the far shoulder, visible lower crops add near-hip／far-hip overlap, and the body is explicitly edge-on in a strict 90-degree profile. Face, upper, medium, cowboy, and full-body templates retain crop-visible anchors only. A related shared descriptor bug was fixed by matching `牛仔中景` before generic `中景`; all three primary outputs now call that unchanged framing `Knee-up cowboy shot` instead of contradicting its correct cowboy projection with `Waist-up portrait`. Contract version `1.2.0` records both rules. Focused tests passed 19, Prompt-quality passed 140, frontend passed 691, lint and build passed, and the 200-sample `z-image-turbo-v1` strict audit retained zero blocking／required-output／duplicate／control-language／contradiction signals. Z-Image avg／median／p95／max measured 226.5／220／290／322 words; the same 18 existing wardrobe／scene diagnostics remain non-blocking. Browser QA at 1440×1000 and 390×900 exercised all five workspaces with no document-level horizontal overflow, broken images, console warnings, or errors; the live PAGE1 Z-Image output used `Knee-up cowboy shot`, mirrored shoulder／hip overlap, and a strict 90-degree side-profile ending without the retired `Waist-up portrait` mismatch.
- Z-Image real-generation geometry revision on 2026-08-14 replaces the still-weak overlap wording with the accepted Magnific test syntax. Left／right 90-degree prompts now state which image edge the subject faces, that the camera sees only the selected side, that the near shoulder／hip fully hides the far side when those anchors are visible, and that the result is one narrow strict 90-degree lateral silhouette. High, floor, worm-eye, bird's-eye, and top-down selections replace their compact angle label with an explicit camera-position／tilt sentence plus crop-visible perspective evidence; ordinary eye／shoulder／waist／knee height labels stay unchanged. Pose Composer still emits the same canonical pose bytes in all three outputs; only the Z-Image `hands-grip-waistband` case appends a separate side-depth sentence saying the hands and elbows overlap in depth. Gpt, AI, the other six orbit templates, selections, storage, Saved Cards, import／export, lock IDs, and `zImagePrompt` remain unchanged. The manual wording produced three clear side views and one acceptable partial side view in four Magnific trials, compared with four frontal or near-frontal results from the previous wording. Contract version `1.3.0` records the rule. Focused tests passed 50, Prompt-quality passed 143, frontend passed 694, lint and build passed, and the 200-sample `z-image-turbo-v1` strict audit retained zero blocking／required-output／duplicate／control-language／contradiction signals. Z-Image avg／median／p95／max measured 237.4／234／293／342 words; the same 18 existing wardrobe／scene diagnostics across 17 prompts remain non-blocking. Browser QA at 1440×1000 and 390×844 exercised all five workspaces with no document-level horizontal overflow, clipped controls, broken images, or console errors; the live cowboy／high-angle／right-side／waistband case contained all three new geometry groups while Gpt and AI retained their original compact composition wording.
- Z-Image language boundary item 8 phase 1 on 2026-08-14 keeps the public `zImagePrompt` English-only while `zh`／`desc` remain UI and maintenance metadata. The renderer does not duplicate descriptions bilingually, auto-translate UI Chinese, invent unspecified sign copy, or hide source mistakes through final-string Unicode deletion. Exact visible text remains a deferred separate capability, so this phase adds no input field, lock, Storage, Saved Cards, import／export, UI, or public Prompt wording. Contract version `1.4.0` records the machine-readable policy and reuses the existing public-output `language-range` validator to block CJK leakage. Focused language／renderer／representative tests passed 36, Prompt-quality passed 144, frontend passed 695, lint and build passed, and the same 200-sample `z-image-turbo-v1` strict audit retained zero blocking／required-output／duplicate／control-language／contradiction signals. Z-Image avg／median／p95／max remained 237.4／234／293／342 words with the same 18 pre-existing wardrobe／scene diagnostic-only findings across 17 prompts. Browser QA was not rerun because runtime rendering, UI, interactions, public Prompt bytes, storage, and downstream consumers are unchanged.
- Z-Image language boundary item 8 phase 2 on 2026-08-14 adds an opt-in `Z-Image Exact Visible Text` control under D 場景環境. It is disabled and empty by default, accepts a normalized source literal up to 48 Unicode code points, and lets the user select Traditional Chinese／English plus one of three scene carriers: background storefront sign, wall poster, or background digital display. When active, the renderer adds one strict English spatial wrapper with the exact source literal to the Z-Image scene paragraph; Gpt, AI, the three fixed-framing derived outputs, and generation summary prose do not inherit or translate it. The four historical-compatible lock fields participate in browser Storage, Saved Cards, restore, and Markdown import／export, but are excluded from global／section randomization and clear actions. Existing payloads remain valid because defaults are applied during lock normalization; fixed-composition and duo Z-Image outputs support the same opt-in sentence without changing their scene identities. The public-output language validator continues to reject all unapproved CJK and allows only the explicitly selected literal, so duplicated or leaked Chinese still fails. Z-Image contract version is `1.5.0` and the shared output contract is `1.7.0`. Focused tests passed 67, Prompt-quality passed 145, frontend passed 704, lint and build passed, and the explicit 200-sample `z-image-turbo-v1` strict audit retained zero blocking／required-output／duplicate／near-duplicate／control-language／contradiction signals. Default-disabled Z-Image avg／median／p95／max remained 237.4／234／293／342 words with the same 18 pre-existing wardrobe／scene diagnostic-only findings across 17 prompts. Browser QA at 1440×1000 and 390×844 exercised all five workspaces, confirmed the exact literal appears once only in Z-Image, survives reload, and restores to the disabled empty default; there was no document-level horizontal overflow, clipped control, broken image, console warning, or error.
- `胸上特寫照` remains the GPT structured `4:5` output. `MJ 胸上特寫照` uses the chest-up composition, visible wardrobe roles, and projected canonical pose, while normal single subjects reuse the main `AI Prompt` semantic anchors for identity, scene, lighting, and imaging. It renders one Midjourney-native line with a contract-owned `--ar 4:5` tail and inherited F settings.
- `五官特寫照` is retired from active generation, PAGE1 cards, and DLL sources. The legacy preset metadata and saved-card `facial-closeup-portrait` entries remain readable for restore/serialization compatibility; old data is not deleted or rewritten.
- F parameter changes affect `midjourneyPrompt` and `chestUpMjPortraitPrompt`; the Gpt, Grok/Z-Image, structured chest-up, and full-body outputs remain parameter-free.
- Final validation passed on 2026-08-01: frontend `npm test` 635/635, `npm run test:prompt-quality` 116/116, lint, build, root prompt-audit tests 12/12, Python unit tests 2/2, `git diff --check`, and the 200-seed strict audit with zero blocking findings. Browser QA exercised the Prompt 工作台 at the default desktop viewport and 390×844 mobile viewport; all six outputs and six DLL sources were present, the MJ chest output used one native `--ar 4:5` line, and browser warnings/errors were empty.

## Current PAGE1 single-subject wardrobe exclusivity

- PAGE1 treats outfit presets and dresses as complete-look alternatives to normal Top／Pants／Skirt separates. An active complete look clears and disables the overlapping garment, fit, styling, color, pattern, and top／bottom palette locks while preserving outerwear, legwear, shoes, and accessories.
- Explicit control changes use last-action priority. Bulk restore and legacy persisted conflicts without an action order retain the established complete-look priority: outfit preset, then dress, then normal separates. Saved Cards keep the same schema, IDs, and storage keys; normalized selections round-trip without stale separates.
- The `完整造型` section random action clears normal separates before returning complete-look controls to random mode. The `上下身單件` section random action clears complete-look state before returning separate controls to random mode. Global random keeps both families in engine random mode so the existing resolver can choose one effective main wardrobe family.
- Validation on 2026-08-13: focused transition／selector／section-random／summary／Saved Cards tests passed 49 tests; frontend `npm test` passed 673 tests; lint, build, and `git diff --check` passed. Browser QA at 1440×1000 and 390×900 exercised dress selection, disabled normal-separate controls, both wardrobe panel random directions, outer-layer availability, Saved Cards loading, and restoration of the original visible test state. Both viewports had zero document overflow and broken images; browser console warnings and errors were empty.

## Current PAGE1 head accessories

- `頭部配件` now includes a black disposable pleated face mask and a grey 3M 6200 reusable half-face respirator with twin side filter cartridges. They reuse the existing single-select single／duo controls, lock ids, Storage schema, and random pool; eyewear remains independently composable.
- Face-mask／respirator descriptions are retained in Gpt, Z-Image, AI, and all three single-subject fixed-framing outputs. Duo Gpt／Z-Image／AI now also retain each role's explicitly resolved head accessory instead of dropping it during role compaction.
- Validation on 2026-08-19: focused accessory／atomic-option／representative-contract tests passed 34 tests; frontend `npm test` passed 711 tests; `npm run test:prompt-quality` passed 148 tests; lint, build, sync checks, Python tests, public asset checks, and the same-seed 200-prompt strict audit passed with zero blocking signals and the same 14 pre-existing diagnostic-only findings. Browser QA at 1440×1000 and 390×844 confirmed both visible options, a live random 3M 6200 result across all six outputs, all five active workspaces without document overflow or broken images, and an empty warning／error log. A separate 2,000-generation engine sample confirmed both additions participate in unlocked random resolution.

## Current PAGE1 Body Type wording

- On 2026-08-22, the canonical `性感曲線身形` Body Type source removed the phrase `flat abdomen` after real-generation checks showed that it could bias clothing interpretation toward exposed midriff or split dress construction. The source change is synchronized to `webapp/src/data/database.json`; the composition-projected medium-waist and cowboy-knee variants, single-body anchor compatibility rules, and regression fixtures are updated to the same source-derived wording. The AI compact anchor was already `Curvy hourglass silhouette, fuller bust, defined waist, rounded hips.` and remains unchanged. No wardrobe resolver, complete-look takeover, lock id, storage schema, import/export contract, or UI layout changed.
- This is a wording-only prompt-source change. Focused prompt／composition tests passed 100/100; `npm run test:prompt-quality` passed 153/153; frontend `npm test` passed 731/731; lint and build passed (Vite still reports the repository's existing large-chunk advisory). Knowledge-base sync, sync check, Python tests, public-asset checks, and `git diff --check` passed. The same-seed strict audit (`200`, `prompt-quality-baseline`) reported zero required-output, integrity, exact-duplicate, control-leakage, contradiction, coverage, or blocking signals; it retained 18 diagnostic-only wardrobe／scene or cross-role near-duplicate findings.
- On 2026-08-25, `蟲眼視角鏡頭` no longer forces `攝影風格`、`鏡頭焦段` or `光學效果` to `全無`. The three controls remain selectable in PAGE1, their resolved selections are preserved through normalization and generation, and the selected style／lens／optical text remains available to Gpt、Z-Image and AI outputs. The existing worm-eye low-angle／near-far distortion adaptation remains a composition-risk diagnostic; it does not automatically clear or replace user selections. Public lock ids, Storage, Saved Cards, import／export and the separate `魚眼鏡頭 Fisheye` option remain unchanged. Focused regression tests passed 13/13; `npm run test:prompt-quality` passed 160/160; frontend tests passed 786/786; lint, build and the same-seed 200-prompt strict audit passed with zero blocking signals. Browser QA at 1280×720 and 390×844 confirmed the angle option and three photography controls remained enabled, with no document overflow or console warnings/errors.
- On 2026-08-25, the lying Pose Composer was moved to a dedicated three-orientation matrix. `仰躺`、`側躺`、`趴臥` now own orientation-specific body variations, hand actions, head directions, and support anchors; scene-gated indoor/outdoor surfaces (bed, tatami, floor, dry bathtub, sofa, grass, concrete, sand) are separate from the legacy shared support pool. Random selection enforces the same orientation matrix, while old shared and retired controls remain restore-only for compatibility. Orientation source text no longer owns head or support language, so the canonical pose has one owner per layer across Gpt、Z-Image and AI. Focused lying／projection tests, full `npm test` (790/790), `npm run test:prompt-quality` (160/160), lint, build, and the same-seed 200-prompt strict audit passed; strict audit reported zero blocking, required-output, integrity, duplicate, control-language, or contradiction signals, with only the repository's existing wardrobe／scene diagnostics. Browser QA at 1440×1200 and 390×844 exercised the Prompt 工作台 and all three lying orientations with no document overflow, console errors, or page errors.
- On 2026-08-25, the lying English layer was rewritten without changing any option IDs, projection buckets, restore rules, or renderer mappings. Orientation text now uses direct torso geometry (`supine position, torso facing upward`, `side-lying position, torso turned onto one side`, `prone position, torso facing downward`); body variations describe only body geometry; dedicated lying hand/head phrases use clear natural actions; surface anchors own `on ... surface`／`on ... ground` wording; and water anchors state the back／side／face-down orientation without duplicating the orientation layer. The focused pose／compatibility／pipeline group passed 122 tests and Prompt-quality passed 160/160. The same-seed 200-prompt strict audit retained zero required-output, integrity, duplicate, control-language, contradiction, and blocking signals; its 15 wardrobe／scene findings and four near-duplicate diagnostics remain non-blocking. Lint, build, docs sync, and script tests passed. Full `npm test` is 789/790 because the unrelated pre-existing duo accessory wording assertion in `engineWardrobeControls.test.js` still expects `She wears ` while the existing renderer emits `She wears,`; no unrelated production behavior was changed. Browser QA at 1440×1200 and 390×844 inspected the lying Pose Composer option matrix and sampled a generated side-lying prompt containing the rewritten canonical text; both sizes had no document overflow, console warnings, or page errors. The browser harness could not directly select a native orientation option, so specific supine/prone browser interaction remains covered by deterministic engine fixtures and the focused matrix tests.
- On 2026-08-26, the supine body-variation matrix expanded from five to nine public options. Four new supine-only lower-body variations were added: `下半身側轉・雙腿交疊`, `下半身側轉・雙腿分開`, `單腿交疊伸展`, and `雙腿屈起交疊`; the existing `雙腿屈起` now states the baseline bent-knee geometry. `身體微蜷` was strengthened from a gentle curl to a deep compact curl with knees drawn toward the chest and a rounded spine, while its cropped fragment preserves the same upper-body intent. All four additions are lower-body projection options, are hidden for side-lying／prone random and UI contexts, and remain exact canonical text across Gpt、Z-Image、AI; chest-up／medium projections omit their lower-body geometry. The focused regression fixtures cover option visibility, crop projection, random compatibility, canonical reuse, and distinct full-body geometry; the focused group passed 90/90, Prompt-quality passed 160/160, full frontend tests passed 794/794, lint and build passed, and the same-seed 200-prompt strict audit reported zero blocking signals. Desktop 1440×1200 and mobile 390×844 browser smoke covered all five workspaces with no document overflow or console errors; the lying UI exposed all four new options, while orientation-specific visibility remains covered by the deterministic matrix fixtures.
- On 2026-08-27, all seven public squat arrangement descriptions were tightened to explicitly anchor both feet flat on the support surface, both heels grounded, and the hips held low over the feet; `低蹲單腿前伸` adapts the same grounding to its extended/folded leg geometry. Upper-crop fragments remain upper-body-only, lower-body projection buckets are unchanged, and the deprecated raised-heel option remains restore-only with its historical wording. The focused squat／projection／compatibility group passed 91/91, Prompt-quality passed 160/160, full frontend tests passed 796/796, lint, build, docs sync check, and `git diff --check` passed, and the same-seed 200-prompt strict audit reported zero required-output, integrity, duplicate, control-language, contradiction, coverage, or blocking signals; its 23 wardrobe／scene and four near-duplicate findings remain diagnostic-only. Browser QA at the default desktop viewport (1265×720) and 390×844 exercised all five workspaces with no document-level horizontal overflow, broken images, console warnings, or errors; the live Pose Composer exposed all seven squat arrangements after switching the base to `蹲姿`. The browser harness could not commit a controlled native arrangement `<select>` change in this environment, so exact selected-arrangement output remains covered by the deterministic regression fixtures.
- On 2026-08-29, composition visibility contract version 4 added a narrow `supineSurfaceMode: fullSource` exception: every `supineSurfaceLed` support keeps its complete surface identity and environment sentence in all framing buckets, including Face Detail and Head Shoulders where ordinary pose geometry remains omitted. `在水中` now describes the woman floating on her back at the clear water surface with partial submersion, visibly wet skin／clothing／hair, ripples, and a readable waterline; `海面上` uses clear turquoise shallow seawater, the same wet floating relationship, and visible coral below. `仰躺雙手向頭頂伸展` uses one authored Chest-up／Medium fragment that lets the forearms or hands continue naturally beyond the upper frame edge without forcing a deterministic crop, while wider buckets retain the complete hand source. PAGE1 generation summaries now include resolved single／A／B waist-accessory selections. Focused composition／pose／summary tests passed 100/100, Prompt Quality passed 161/161, full frontend tests passed 803/803, lint, build, and `git diff --check` passed. The same-seed 200-prompt strict audit reported zero required-output, integrity, exact-duplicate, control-language, contradiction, coverage, or blocking signals; the existing 23 wardrobe／scene findings and four near-duplicate diagnostics remain non-blocking. Browser QA at 1440×1200 and 390×844 exercised all five workspaces without document overflow, broken images, warnings, or errors; live medium supine samples verified the full concrete surface, crop-aware overhead arms, the complete water／wetness sentence across Gpt／Z-Image／AI, disabled `全無` scene controls, and resolved `鉚釘皮革腰帶` in the generation summary.
- On 2026-09-01, the public Pose Composer hand catalog restored `自然自拍`、`鏡子自拍`、`男友/閨蜜自拍` as manual-only choices for every pose base and all three lying orientations; they remain excluded from every random hand pool and continue to force camera orbit to `全無` when explicitly selected. `單手向鏡頭張開手掌` now describes an extreme foreground palm that fills most of the frame and largely obscures the subject instead of reading as a greeting; rear／rear-three-quarter random contexts exclude it, while explicit restored locks remain valid. `雙手把褲子或裙子的褲頭往上拉` keeps its public ID／Chinese label but now emits garment-neutral upward waist-adjustment language, retains the old wording as a restore alias, and uses `the garment's waistline` in Z-Image side-depth geometry. Focused hand／compatibility／renderer／restore tests passed 226/226; Prompt Quality passed 166/166; full frontend tests passed 818/818; lint and build passed. The same-seed 200-prompt strict audit reported zero required-output, integrity, exact-duplicate, control-language, contradiction, coverage, or blocking signals; 23 existing wardrobe／scene or near-duplicate diagnostics remain non-blocking. Browser QA at 1440×1000 and 390×844 exercised all five workspaces without document-level horizontal overflow, broken images, console warnings, or errors, and confirmed all three restored selfie choices in the live standing and squatting hand pickers. Exact output selection remains covered by deterministic renderer fixtures because the browser harness could not commit this native hand `<select>` in the current environment.
- On 2026-09-01, `單手向鏡頭張開手掌` was strengthened from a general near-lens palm into a composition-dominant lens block. The canonical hand action now keeps the arm extended toward the camera, leaves left／right hand choice open, and requires all five fingers to remain visible from base to fingertip. The same hand option supplies one source-traceable composition modifier to Gpt、Z-Image and AI single-subject outputs before subject／wardrobe／scene content: the complete hand is centered immediately before the lens, occupies roughly 80–90% of the frame, reaches near the outer edges without fingertip crop, and leaves only small incomplete face／clothing／environment fragments around the perimeter. Duo and full-body character-reference outputs do not inherit this modifier; all other hand actions retain their previous composition text and punctuation bytes. A focused run passed 114/114 and the expanded pose／renderer／compatibility group passed 173/173; Prompt Quality passed 166/166; full frontend tests passed 819/819; lint and build passed, with only the existing Vite large-chunk advisory. The same-seed strict audit (`200`, `prompt-quality-baseline`) reported zero required-output／integrity, exact-duplicate, control-language, contradiction, coverage, or blocking signals and retained 23 diagnostic-only wardrobe／scene or near-duplicate findings. Browser QA at 1440×1000 and 390×844 exercised all five workspaces with zero document overflow, visible interactive clipping, broken images, console warnings, or errors; the strengthened option was visible and enabled at both sizes. The current in-app browser harness still could not commit this native hand `<select>`, so exact selected-output text is covered by the deterministic three-renderer fixture and focused canonical-pose test rather than a browser-generated prompt.
- Browser smoke on the local dev URL at the default desktop viewport and 390×844 confirmed all five active workspaces with no document-level horizontal overflow, broken images, console warnings, or errors. The live Prompt workspace generated six outputs without `flat abdomen`; the browser UI still exposes the existing Sexy Curves selection and wardrobe controls. The explicit browser select-option helper could not commit a controlled `<select>` change in this environment, so shirt-versus-dress interaction remains covered by the deterministic engine and integration fixtures rather than a live browser selection.

## Validation

Run from `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp` unless noted:

- `npm test`
- `npm run lint`
- `npm run build`
- From repo root when knowledge base markdown changes: `python3 scripts/sync_to_json.py`
- From repo root after syncing: `python3 scripts/sync_to_json.py --check`
- Data sync unit tests: `python3 -m unittest discover -s scripts/tests`
- Public asset budget: `python3 scripts/check_public_assets.py`
- Optional dev server: `npm run dev -- --host 127.0.0.1 --port 5175`
- Dev URL: `http://127.0.0.1:5175/Virtual_Photography_Studio/`

Previous implementation validation on 2026-07-10 before the facial-identity optimization:

- Frontend test count was superseded by the 2026-07-11 result below.
- Frontend `npm run lint`: passed.
- Frontend `npm run build`: passed without a Vite chunk-size warning. Character profile data is grouped with the prompt catalog instead of inflating the prompt engine chunk.
- Functions `npm test`: 30 tests passed.
- Functions `npm run lint`: passed with the repository ESLint configuration; this is now an active lint check instead of a placeholder command.
- Functions tests use the Node 20-compatible single-level `test/*.test.js` pattern; the previous recursive glob required a subdirectory on the GitHub Actions shell and blocked Pages deployment even though local Node 25 tests passed.
- Browser QA confirmed PAGE2 shows 10 cards on page 1 and the seven new cards on page 2, all seven AVIF previews load, Olivia exposes removable headwear plus eight compatible hair choices, the six copy outputs remain available, and the desktop five-column layout has no horizontal overflow.
- Git reference validation passed with `git show-ref --head` and `git fsck --full --no-dangling` after removing stale synced-directory conflict copies.
- Data sync unit tests and deterministic `--check` remain unchanged. Public asset budget validation passed with 185 deployment files totaling 2,378,672 bytes.
- Deterministic audit `node scripts/validate_prompt_logic.mjs 200 optimization-audit`: generated 200 prompts with seed `optimization-audit`; 11 prompts were flagged by the existing heuristics. The occurrence summary was 9 pants/legwear overlaps and 3 pants/skirt overlaps; one prompt can contain more than one finding. Treat these as prompt-quality follow-up items, not test failures or optimization regressions.

Prompt-quality governance added on 2026-07-15:

- Root `AGENTS.md` is the durable repository instruction surface. New and resumed sessions must read it with this current-state file, preserve unrelated dirty work, and use its validation matrix.
- AI Prompt length optimization phase 1 is behavior-neutral. `aiPromptLengthContract.js` records single-subject budgets for normal (110 target／130 soft max), complete-look (115／130), and Character Card (150／170) outputs; image type, shared composition, and projected canonical pose are immutable, while hard truncation and partial sentence tails are prohibited. `aiPromptLengthFixtures.js` adds deterministic normal, latex preset, special outfit, dress, Jiwoo／Sui Character Card, canonical-pose, half-face, and duo-exclusion pressure cases. Runtime `renderAiPrompt()` and all public text remain unchanged in this phase.
- AI Prompt length phase-1 validation on 2026-07-23: the focused contract suite passed 4 tests; frontend `npm test` passed 568 tests; the expanded `npm run test:prompt-quality` passed 76 tests; lint, build, and `git diff --check` passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained the pre-change AI statistics (avg 98.8, median 98, p95 121, max 162), zero blocking signals, and the same 15 diagnostic-only wardrobe／scene findings. Browser validation was not required because phase 1 adds policy data, fixtures, tests, quality wiring, and documentation only; it changes no runtime renderer, UI, interaction, storage, or public Prompt text.
- AI Prompt length optimization phase 2 adds the section-aware `aiPromptBudget.js` boundary. The single-subject AI renderer now names and measures its image type, composition, subject, wardrobe, canonical pose, scene, and imaging producers, selects the normal／complete-look／Character Card policy from the shared resolved model, and recomposes the same text. Duo AI is explicitly excluded. Nine deterministic outputs retain their exact phase-1 SHA-256 values, so this infrastructure phase changes no public wording, spacing, selection, storage, or output mapping.
- AI Prompt length phase-2 validation on 2026-07-23: the focused contract／budget group passed 7 tests; frontend `npm test` passed 571 tests; the expanded `npm run test:prompt-quality` passed 79 tests; lint, build, and `git diff --check` passed. The same-seed strict audit retained identical AI statistics (avg 98.8, median 98, p95 121, max 162), zero blocking signals, and the same 15 diagnostic-only findings. Browser validation was not required because the section boundary reproduces all nine phase-1 outputs byte-for-byte and changes no visible UI or Prompt content.
- AI Prompt length optimization phase 3 activates normal-person and complete-look compression only. Generic Body Type silhouette endings and secondary hair-color explanations are removed while numeric／regional body anchors, hairstyle, primary hair color, eyewear, and headphones remain. Special outfits, outfit presets, and dresses are grouped by projected wardrobe role and retain their style／garment identities, necessary signature structures, legwear, footwear, and one accessory without repeated construction prose. The long latex fixture falls from 132 to 93 words and the long special-outfit fixture from 152 to 117; Character Card, scene, imaging, duo, canonical pose, raw selections, Gpt, Grok-Z, and derived outputs remain outside this phase.
- AI Prompt length phase-3 validation on 2026-07-23: the focused AI／wardrobe／output-contract group passed 78 tests and the shared crop-wardrobe group passed 22; frontend `npm test` passed 572 tests; `npm run test:prompt-quality` passed 80 tests; lint, build, and `git diff --check` passed. The same-seed strict audit lowered AI p95 from 121 to 119 and max from 162 to 130, with zero blocking signals and the unchanged 15 diagnostic-only wardrobe／scene findings. Browser QA at 1440×1000 and 390×900 exercised PAGE1 random generation plus all five workspaces, Character Card pagination, Action Pose selection, PAGE3 location update, and Saved Cards populated／empty filters. Every workspace had zero document overflow and broken images; AI output remained assigned to the correct card with no control-language leakage, and browser console warnings／errors were empty.
- AI Prompt length optimization phase 4 activates Character Card-only compression. The four authored permanent identity anchors become the canonical compact face representation instead of repeating the longer facial geometry, eye, nose, and mouth groups; skin tone, one makeup anchor, composition-projected body, principal hairstyle and signature color treatment, effective eyewear／headphones, user hair variants, and prompt overrides remain. Default Character Card wardrobe keeps one source garment identity per visible role plus the complete selected accessory text. Normal, complete-look, scene, imaging, duo, canonical pose, raw selections, Gpt, Grok-Z, and derived outputs remain outside this phase.
- AI Prompt length phase-4 validation on 2026-07-23: Jiwoo／Sui deterministic fixtures both satisfy the 170-word Character Card soft max and retain their permanent identity, hair, and wardrobe anchors. The focused Character Card／variant／body-projection group passed 37 tests; frontend `npm test` passed 573 tests; `npm run test:prompt-quality` passed 81 tests; lint, build, and `git diff --check` passed. The same-seed strict audit kept AI avg 98.6, median 98, p95 119, max 130, zero blocking signals, and the unchanged 15 diagnostic-only findings. Browser QA at 1440×1000 and 390×900 exercised all five workspaces and generated a Jiwoo AI Prompt; all permanent face and hair anchors were present with no internal-control leakage, while every workspace had zero document overflow, broken images, console warnings, or errors. A random half-face result measured 171 words because its immutable composition sentence is longer; global cross-section arbitration remains phase 5 scope.
- AI Prompt length optimization phase 5 adds soft-max arbitration to the section model. An already-compliant Prompt remains byte-stable. When a single-subject AI Prompt exceeds its policy soft max, arbitration first removes only secondary lens／film explanation while retaining photographer style, lens identity, selected optical effect, and film/rendering identity. If an eligible cropped composition is still long, it then removes secondary projected-scene anchors while preserving the source location identity and representative anchor. Full-body, unconstrained, and fixed-composition scenes never expose scene reductions because their shared composition contract requires the complete projected scene. Immutable image type, composition, and canonical pose sections are never alternatives; no hard truncation or partial sentence tail is available.
- AI Prompt length phase-5 validation on 2026-07-23: the new Jiwoo＋highlight-streaks＋half-face pressure fixture falls from 177 to 169 words while retaining every identity, upper wardrobe, location, photographer, lens, optical-effect, and film anchor required by the fixture. Nine already-compliant phase-4 fixtures retain exact SHA-256 output hashes. `npm run test:prompt-quality` passed 84 tests; frontend `npm test` passed 576 tests; lint, build, and `git diff --check` passed. The same-seed strict audit remained AI avg 98.6, median 98, p95 119, max 130, zero blocking signals, and the unchanged 15 diagnostics. Browser QA at 1440×1000 and 390×900 exercised the live Jiwoo half-face state and all five workspaces; its AI output measured 165 words with all required identity／scene／imaging anchors, zero control leakage, zero document overflow, zero broken images, and no console warnings or errors.
- AI Prompt length optimization phase 6 is the behavior-neutral completion gate. `aiPromptLengthIntegration.test.js` generates all ten deterministic length fixtures and verifies the three historical primary field mappings, public output contracts, resolved selection preservation, required AI identity／wardrobe／scene／imaging anchors, per-policy soft max, exact canonical-pose reuse, the single-subject budget boundary, duo exclusion, and immutable sections. It is now part of `npm run test:prompt-quality`; this phase changes no renderer text, UI, storage, IDs, or public mapping.
- AI Prompt length phase-6 final validation on 2026-07-23: the integration gate passed 2 tests; `npm run test:prompt-quality` passed 86 tests; frontend `npm test` passed 578 tests; lint, build, and `git diff --check` passed. The final same-seed strict audit remained AI avg 98.6, median 98, p95 119, max 130, zero blocking signals, zero control-language leakage, and the same 15 diagnostic-only wardrobe／scene findings. Final browser QA at 1440×1000 and 390×900 exercised a 165-word Character Card pressure output and all five workspaces; the output retained character, scene, and imaging identities with no leakage, and every workspace had zero document overflow, broken images, console warnings, or errors. All six AI Prompt length-optimization phases are complete.
- Midjourney V8 parameter phase 1 is behavior-neutral. `midjourneyParameterContract.js` defines the future PAGE1 `F｜MJ 參數設定` boundary for V8.2／V8.1, Standard／Raw, Stylize, Chaos, Weirdness, and SD／HD; the later F ratio control is intentionally deferred to phase 7. The contract keeps parameters outside the AI content budget, excludes F from PAGE1 randomization, preserves the historical `AI` → `midjourneyPrompt` mapping and exact canonical pose reuse, and freezes all current Body Type wording until user testing. Seven deterministic fixtures record byte-stable Gpt, Grok/Z-Image, and AI hashes across normal single, complete look, canonical pose, Character Card, duo, fixed composition, special outfit, dress, V8.1 compatibility, and SD／HD settings. Phase 1 registers no controls, changes no UI or public Prompt text, and appends no Midjourney parameters.
- Midjourney V8 parameter phase-1 validation on 2026-07-29: the focused contract suite passed 5 tests and the expanded `npm run test:prompt-quality` passed 91 tests. Lint, build, and the same-seed strict audit passed with zero blocking, integrity, duplicate, control-leakage, or contradiction signals; the audit retained 14 diagnostic-only wardrobe／scene findings. Full `npm test` passed 587 of 588 tests in two runs but remains blocked by a pre-existing non-deterministic `enginePromptPipeline.test.js` assumption: the unseeded fixture can trigger current soft-max removal of `snap-focus clarity`; running that file independently moved the failure to a separate exact wardrobe assertion when an unlocked outerwear item was sampled. The new phase-1 files do not register runtime controls or change renderer code, and all seven new deterministic hashes stay byte-stable. Browser validation was not required because this phase changes no public Prompt, UI, interaction, storage, or consumer behavior.
- Midjourney V8 parameter phase 2 adds the responsive PAGE1 `F MJ 參數設定` workspace. It exposes V8.2／V8.1, Standard／Raw, Stylize 0–1000, Chaos 0–100, Weirdness 0–3000, SD／HD, and the precise-realistic／balanced／creative presets through one contract-backed draft model. Numeric input and sliders share range normalization, presets only replace their declared creative controls, and the sidebar summary reflects the current draft. F remains excluded from PAGE1 random／clear actions. This behavior-neutral UI phase does not register engine locks, persist or restore the draft, or append parameters to any Prompt; those compatibility and output boundaries remain phase 3 and phase 4 work.
- Midjourney V8 parameter phase-2 validation on 2026-07-29: the focused UI／schema／contract group passed 13 tests; frontend `npm test` passed 594 tests; `npm run test:prompt-quality` passed 91 tests; lint, build, and `git diff --check` passed. The same-seed strict audit retained zero blocking, integrity, duplicate, control-leakage, or contradiction signals and the same 14 diagnostic-only wardrobe／scene findings. Browser QA at 1440×1100 and 390×844 exercised version, Raw, Stylize, HD, creative preset, and all three global random／clear actions. The six public Prompt values remained byte-identical during F-only changes; the F value stayed unchanged across global actions; both viewports had zero document overflow. No app response failed and no page error appeared. Chrome still requests the repository's pre-existing missing `/favicon.ico`, which is unrelated to the PAGE1 change and remains outside this phase.
- Midjourney V8 parameter phase 3 registers all six F fields as normalized `midjourney` lock values while keeping them excluded from random and clear actions. They now persist in `vps.locks`, enter every resolved PAGE1 selection, survive the existing Favorites v3 compact codec and cloud payload, and restore through preview or Saved Cards selection. Old locks and cards without F fields receive contract defaults; invalid enums, non-numeric values, decimals, and out-of-range integers are normalized without changing storage IDs or the Favorites version. F-only updates are removed from the live generation signature and merged back into selection afterward, so changing parameters updates state without rerolling any of the six current Prompt texts. Standard Prompt import preserves the current F settings until the phase-4 parameter tail becomes publicly parseable.
- Midjourney V8 parameter phase-3 validation on 2026-07-29: the focused normalization／selection／Favorites／random-clear group passed 30 tests; `npm run test:prompt-quality` passed 91 tests; lint, build, and `git diff --check` passed. The same-seed strict audit retained zero blocking, integrity, duplicate, control-leakage, or contradiction signals and the same 14 diagnostic-only wardrobe／scene findings. Full `npm test` passed 598 of 599 tests; the only failure is the documented pre-existing unseeded `enginePromptPipeline.test.js` wardrobe assertion, which expects the outfit sentence to begin with the top even when the unlocked resolver validly samples an outerwear item. Browser QA at 1440×1100 and 390×844 verified exact F persistence across reload, Favorites v3 compact storage, Saved Cards restore, byte-identical six-Prompt text during F-only changes, all five workspaces, and zero document overflow, failed app responses, or page errors. The repository's pre-existing missing `/favicon.ico` request remains the only console message.
- Midjourney V8 parameter phase 4 activates the contract-owned AI parameter tail. `midjourneyPrompt` now ends with one ordered tail containing version, resolved PAGE1 aspect ratio when available, optional Raw, Stylize, Chaos, Weirdness, and SD／HD; no descriptive text may follow it. Gpt, Grok/Z-Image, and the three fixed-framing outputs remain parameter-free. The assembler runs after AI content budgeting, and all AI length／audit measurements strip the recognized tail before counting or comparing descriptive content. F-only updates replace the tail without rerolling the live description. Standard Prompt and Markdown Saved Cards import parse the tail back into F locks and aspect ratio; inputs without a recognized final tail keep the user's current F settings.
- Midjourney V8 parameter phase-4 validation on 2026-07-29: the focused parameter-tail／Saved Cards group passed 54 tests, the expanded `npm run test:prompt-quality` passed 95 tests, and lint, build, documentation sync checks, root unit tests, and `git diff --check` passed. The same-seed strict audit retained zero blocking, integrity, duplicate, control-leakage, or contradiction signals, the same 14 diagnostic-only wardrobe／scene findings, and unchanged descriptive AI statistics because the recognized tail is excluded from content measurement. Full `npm test` passed 603 of 604 tests; the only failure is the documented pre-existing unseeded `enginePromptPipeline.test.js` secondary imaging-cue assertion, which can be removed by the current soft-max compressor after an unlocked random selection. Browser QA at 1440×1100 and 390×844 exercised live F-only tail replacement, Standard Prompt import, Saved Cards AI copy, and all five workspaces. Gpt, Grok／Z-Image, and the three fixed-framing outputs stayed byte-identical while AI descriptive content stayed stable; the canonical tail restored version, aspect ratio, creative controls, and resolution, with zero document overflow, broken images, console warnings, or errors.
- Midjourney V8 parameter phase 5 projects the completed AI description into one Midjourney-native text-prompt block before the canonical parameter tail. `renderMidjourneyNativeDescription()` changes only section whitespace to a single space and preserves every authored sentence, token, punctuation mark, word count, information order, Body Type source, and projected canonical pose. Single and duo AI outputs share the rule; Gpt, Grok/Z-Image, and the three fixed-framing outputs bypass it. Seven deterministic native-structure targets now freeze the phase-4 cases as one-block description hashes and remain part of `npm run test:prompt-quality`. No Midjourney-specific descriptor, Body Type, wardrobe, scene, imaging, or pose wording is reauthored in this phase.
- Midjourney V8 parameter phase-5 validation on 2026-07-29: the focused native-structure and affected compatibility tests passed, the expanded `npm run test:prompt-quality` passed all 98 tests, and lint plus build passed. The same-seed strict audit retained unchanged AI word statistics, zero blocking, integrity, duplicate, control-leakage, or contradiction signals, and the same 14 diagnostic-only wardrobe／scene findings. Full `npm test` passed 605 of 607 tests; both failures are the documented pre-existing unseeded `enginePromptPipeline.test.js` assumptions, where unlocked generation may validly sample outerwear before an outfit preset and the existing soft-max compressor may omit the secondary `snap-focus clarity` explanation. Browser QA at 1440×1100 and 390×844 exercised live random generation, the one-block AI description and final parameter tail, all six Prompt cards, and all five workspaces. AI descriptions contained zero line breaks, non-AI outputs remained parameter-free, and both viewports had zero document overflow, broken images, console warnings, or errors.
- Midjourney V8 parameter phase 6 completes the work with a behavior-neutral blocking integration gate. `midjourneyCompletionGate.test.js` regenerates all seven representative cases from one resolved selection and verifies engine outputs, all six public Prompt contracts, PAGE1 generation cards, DLL Prompt sources, Standard Prompt import, Favorites v3 round trips, Saved Cards Markdown import, historical field mappings, parameter-free fixed-framing outputs, and exact canonical-pose reuse. The machine-readable parameter contract now records these required consumers and mappings; renderer text, UI behavior, storage IDs, and public Prompt fields remain unchanged from phase 5.
- Midjourney V8 parameter phase-6 validation on 2026-07-29: the focused completion gate passed 4 tests and the expanded `npm run test:prompt-quality` passed all 102 tests. The same-seed strict audit retained AI avg 119.8, median 122, p95 130, max 133, zero blocking, integrity, duplicate, control-leakage, or contradiction signals, and the same 14 diagnostic-only wardrobe／scene findings. Full `npm test` passed 610 of 611 tests; its only failure is the documented pre-existing unseeded `enginePromptPipeline.test.js` assertion, where an unlocked outerwear item may validly precede the expected two-piece outfit wording. Lint, build, documentation sync／check, root unit tests, and `git diff --check` passed. Final behavior-neutral browser smoke at 1280×720 exercised live generation and all five workspaces: AI retained one description block plus its canonical tail, all non-AI cards remained parameter-free, and every workspace had zero document overflow, broken images, console warnings, or errors. No production or UI code changed in phase 6, so the phase-5 390×844 mobile result remains the current rendered mobile evidence.
- Midjourney V8 parameter phase 7 adds an independent AI-only `mjAspectRatio` control to `F｜MJ 參數設定`. The UI maps directly to common Midjourney `--ar` ratios (`1:1`, `4:3`, `3:2`, `16:9`, `21:9`, `2:3`, `3:4`, `9:16`, `1:2`, `4:5`, `5:4`) plus `跟隨 PAGE1`; the latter preserves the historical resolved `selection.aspectRatio` fallback. Explicit F ratios affect only `midjourneyPrompt`, remain excluded from global random／clear and generation rerolls, and do not replace the PAGE1 composition ratio. The canonical tail still emits one `--ar` at the existing parameter position, while Gpt, Grok/Z-Image, and derived fixed-framing outputs remain parameter-free. Legacy tail parsing keeps the historical PAGE1 ratio field and also restores the new F selection. This phase changes no descriptive wording, body-type language, storage IDs, or public field mappings.
- Midjourney V8 parameter phase-7 validation on 2026-08-01: focused contract／tail／state／UI／schema／archive tests passed 27 tests, including explicit `21:9` and `1:2` tail fixtures; `npm run test:prompt-quality` passed all 117 tests; the same-seed strict audit (`200`, `prompt-quality-baseline`) retained zero blocking／integrity／duplicate／control-leakage／contradiction signals and 12 existing diagnostic-only wardrobe／scene findings; frontend `npm test` passed all 628 tests, lint, build, and `git diff --check` passed. Browser QA at the default desktop viewport showed both new F options, verified the AI tail changed to `21:9` and `1:2` while Gpt／Grok-Z stayed parameter-free, and found zero document overflow; the existing 390×844 mobile validation and five-workspace checks remain clean. Official Midjourney documentation confirms `--ar` belongs at the end of the prompt, defaults to `1:1`, and supports the common ratios exposed here while accepting custom integer ratios. The independent-ratio regression preserves PAGE1's existing composition ratio and changes only `midjourneyPrompt`.
- After phase 7, the F UI keeps the existing discrete `mjAspectRatio` IDs but presents them with the same current-value plus range-slider interaction used by Stylize／Chaos／Weirdness; `跟隨 PAGE1` remains the first position and no arbitrary ratio text input is introduced. The parameter-tail panel now renders contract-owned explanations for `--v`、`--ar`、`--raw`、`--s`、`--c`、`--w`、`--sd` and `--hd`, including larger／smaller numeric direction where applicable. These explanations are UI-only and do not alter the canonical AI tail or any other Prompt output. Follow-up validation passed all 629 frontend tests, all 117 Prompt-quality tests, lint, build, documentation sync／check, and the same-seed strict audit with zero blocking signals and 12 existing diagnostic-only wardrobe／scene findings; browser checks at 1280×720 and 390×844 found zero horizontal overflow or console errors.
- MJ low-freedom default phase 8 changes only the missing-value fallback in the F contract to the existing precise-realistic profile: V8.2, 跟隨 PAGE1, Raw, `--s 25`, `--c 0`, `--w 0`, SD. Explicitly saved F values remain authoritative; F stays excluded from PAGE1 random／clear and generation rerolls, and only `midjourneyPrompt` receives the changed default tail. The contract version is `1.5.0`; Gpt／Grok-Z, fixed framing outputs, PAGE1 composition ratio, storage IDs, and historical mappings remain unchanged. Validation: focused MJ group 21 tests passed; `npm run test:prompt-quality` 117/117, frontend `npm test` 635/635, lint, build, `git diff --check`, and same-seed strict audit 200 all passed with zero blocking findings. Browser smoke at 1280×720 and 390×844 confirmed the live Raw／S25／C0／W0／SD preset, explicit saved settings remaining authoritative, no horizontal overflow, and no console errors.
- Midjourney description optimization phase 1 is behavior-neutral. `midjourneyDescriptionContract.js` defines the new direct, single-line semantic sequence for image type, composition, subject, wardrobe, canonical pose, scene／lighting, and imaging before the independent F parameter tail. Starting in phase 2, imperative `Create a／an` openings are forbidden and each semantic group must retain an explicit sentence boundary. Six image-type opening targets and seven representative description baselines cover normal Body Type, complete look, Pose Composer, Character Card, duo, fixed composition, special outfit, dress, and V8.1 compatibility without changing any current Prompt text.
- Midjourney description optimization phase-1 validation on 2026-07-29: the focused contract suite passed 3 tests and `npm run test:prompt-quality` passed all 105 tests. The same-seed strict audit retained the phase-6 output statistics, zero blocking, integrity, duplicate, control-leakage, or contradiction signals, and the same 14 diagnostic-only findings. Lint and build passed. Full `npm test` passed 613 of 614 tests; the only failure is the documented pre-existing unseeded imaging assertion, where the existing soft-max compressor may validly remove the secondary `snap-focus clarity` cue. Browser validation was not required because phase 1 changes only contract data, fixtures, tests, and documentation.
- Midjourney description optimization phase 2 replaces AI-only imperative image-type instructions with six direct visual identities and terminates the composition section before subject text. A photorealistic result now begins `Photorealistic editorial portrait.` rather than `Create a photorealistic editorial portrait.`, and a populated composition becomes `Waist-up portrait, high angle, looking down, front view. A 20s...`. Gpt, Grok/Z-Image, derived prompts, resolved selections, canonical pose, and the F parameter tail remain unchanged. The public AI contract and strict audit now recognize and cross-check the direct identity without requiring `Create a／an`.
- Midjourney description optimization phase-2 validation on 2026-07-29: the opening／contract and expanded Prompt-quality suites passed all 107 tests. The same-seed strict audit lowered AI descriptive statistics to avg 118.8, median 121, p95 129, max 131 and retained zero blocking, integrity, duplicate, control-leakage, or contradiction signals plus the same 14 diagnostic-only findings. Full `npm test` passed 615 of 616 tests; the only failure remains the documented pre-existing unseeded `snap-focus clarity` assertion. Lint, build, root audit tests, and browser smoke passed. At 1280×720, live AI output used an approved direct opening, one line, a canonical parameter tail, and no imperative prefix; all five workspaces had zero document overflow, broken images, console warnings, or errors. No layout or CSS changed, so the existing 390×844 mobile layout evidence remains current.
- Midjourney description optimization phase 3 gives normal single-subject AI output its own direct identity lead: `20s Japanese or Korean woman, seductive editorial presence`. It retains the selected Body Type anchors, hair, eyewear, headphones, wardrobe source, and composition projection, while removing duplicate `at the lower crop edge` phrases from the same AI wardrobe sentence. Gpt and Grok/Z-Image keep their historical subject wording, and Character Card／duo／special-mode restructuring remains deferred to phase 5.
- Midjourney description optimization phase-3 validation on 2026-07-29: the focused subject／wardrobe tests and expanded `npm run test:prompt-quality` passed all 109 tests. The same-seed strict audit retained AI avg 118.8, median 121, p95 129, max 131, zero blocking／integrity／duplicate／control-leakage／contradiction signals, and the same 14 diagnostic-only findings. Full `npm test` passed 617 of 618 tests; the only failure is the documented pre-existing unseeded outfit assertion, where an unlocked outerwear may validly precede the requested two-piece outfit. Lint, build, documentation sync／check, root tests, and `git diff --check` passed. Browser smoke at 1280×720 verified the direct AI subject lead, unchanged Gpt／Grok-Z identities, one canonical parameter tail, all five workspaces, zero horizontal overflow, and zero broken images; no CSS or layout changed, so the existing 390×844 mobile evidence remains current.
- Midjourney description optimization phase 4 keeps the shared projected canonical pose verbatim, then renders AI scene and lighting as adjacent direct sentences instead of `In ..., lit by ...`. AI imaging uses `<photographer>-inspired <image language>` and a direct lens identity without `shot on`; optical and film anchors remain source-traceable. Gpt, Grok/Z-Image, all fixed-framing outputs, resolved selections, and the canonical F parameter tail are unchanged.
- Midjourney description optimization phase-4 validation on 2026-07-29: the focused scene／imaging／canonical-pose tests and expanded `npm run test:prompt-quality` passed all 111 tests; full `npm test` passed all 620 tests. The same-seed strict audit reduced AI descriptive statistics to avg 114.2, median 116, p95 129, max 130 while retaining zero blocking／integrity／duplicate／control-leakage／contradiction signals and the same 14 diagnostic-only findings. Lint, build, documentation sync／check, root tests, and `git diff --check` passed. Browser smoke at 1280×720 exercised a complete random prompt with direct scene, separate light sentence, `<name>-inspired` style, direct lens identity, one-line output, and the canonical tail; all five workspaces had zero horizontal overflow and broken images. No layout or CSS changed, so the existing 390×844 mobile evidence remains current.
- Midjourney description optimization phase 5 extends direct AI syntax to Character Card, complete-look wardrobe modes, duo, and fixed composition. Character Card keeps its four permanent identity anchors while hair variants express only the visible change; complete-look phrases remove a redundant terminal `outfit`. Duo AI now uses direct `First woman`／`Second woman` role sentences and direct pose／scene／lighting／imaging sentences with no inline section labels. Gpt and Grok/Z-Image retain their historical labeled duo output. The AI length contract now includes duo at 160 target／180 soft max, while the three existing single-subject budgets remain unchanged.
- Midjourney description optimization phase-5 validation on 2026-07-29: the expanded `npm run test:prompt-quality` passed all 115 tests and full `npm test` passed all 624 tests; lint, build, documentation sync／check, root unit tests, and `git diff --check` passed. The same-seed strict audit reported AI avg 114.0, median 116, p95 129, max 130, with zero blocking／integrity／duplicate／control-leakage／contradiction signals and the same 14 diagnostic-only wardrobe／scene findings. Browser QA at 1280×720 and 390×844 exercised a 121-word duo AI output plus all five workspaces: direct role sentences were present, retired inline labels were absent, and every workspace had zero horizontal overflow, broken images, console warnings, or errors.
- Midjourney description optimization phase 6 completes the work with a behavior-neutral blocking gate. The description contract now records the required engine, six-output contract, PAGE1／DLL, Standard Prompt, Favorites v3, and Saved Cards Markdown consumers. `midjourneyCompletionGate.test.js` regenerates all seven accepted description targets and verifies direct openings, one-line syntax, forbidden AI section labels, phase-5 hashes, mode-specific soft limits, historical field mappings, exact canonical pose reuse, parameter-tail ownership, and downstream byte identity. This phase changes no renderer text, UI, selection, storage ID, or parameter behavior.
- Midjourney description optimization phase-6 validation on 2026-07-29: the focused completion group passed 8 tests, `npm run test:prompt-quality` passed all 116 tests, and full `npm test` passed all 625 tests; lint, build, documentation sync／check, root unit tests, and `git diff --check` passed. The final same-seed strict audit remained AI avg 114.0, median 116, p95 129, max 130, with zero blocking／integrity／duplicate／control-leakage／contradiction signals and the same 14 diagnostic-only wardrobe／scene findings. Because phase 6 changes only contract data, tests, and documentation, it introduces no rendered behavior; the completed phase-5 desktop 1280×720 and mobile 390×844 five-workspace browser evidence remains current.
- MJ Body Type short-positive-anchor optimization on 2026-08-01 activates `SINGLE_BODY_TYPE_ANCHOR_RULES` for the historical `AI` → `midjourneyPrompt` field. Normal single and duo AI outputs now use six short source-derived positive silhouette anchors and omit height, weight, measurement-style ratio, torso-to-leg, and cup-scale strings. Gpt (`grokPrompt`), Grok/Z-Image (`zImagePrompt`), database `en`, resolved selections, Character Card identity, and canonical pose remain unchanged. The contract version is `1.6.0`; the native-description and parameter fixtures were updated only for the affected AI description hashes and word counts.
- MJ Body Type anchor validation on 2026-08-01: the focused AI／identity／Midjourney contract group passed 70 tests; all six public body-type cases assert numeric-free positive anchors, and the duo case confirms role-specific anchors while Gpt／Grok-Z retain full source wording. `npm run test:prompt-quality` passed 117 tests, full `npm test` passed 635 tests, lint and build passed, and the same-seed strict audit (`200`, `prompt-quality-baseline`) retained zero blocking signals with 12 diagnostic-only wardrobe／scene findings. Browser smoke at 1280×720 and 390×844 exercised the Prompt 工作台, verified numeric-free AI/MJ anchors with numeric Gpt／Grok-Z source wording, found zero horizontal overflow and console errors, and captured final desktop/mobile evidence.
- 2026-08-03 AI／Midjourney 描述規範已實作：一般單人 `AI` 保留共用 resolved composition 的完整開頭（例如 `Waist-up portrait, high angle, looking down, rear-right three-quarter view.`）、直接身份句、projected body anchors、短版五官與神情／眼神；場景優先保留地點身份與代表性實體 anchor，成像優先保留攝影師／風格身份、鏡頭身份與光學效果，次要 `Camera / Film` 說明最後刪減。Subject 擁有髮型／髮色，Wardrobe 擁有服裝／材質／輪廓／配件並採語意去重；半臉構圖句不改。Gpt、Grok/Z-Image、resolved selection、canonical pose、Saved Cards、Standard Prompt import／restore 與歷史欄位映射不變。MJ 官方沒有 1000 字 Prompt 上限；1000 英文字符只作內部診斷／目標，不取代現有 words 契約。`normal-single-ai-compression-source-retention` fixture 已覆蓋構圖、五官、表情眼神、髮型、場景實體 anchor 與成像來源。
- 2026-08-03 MJ normal-single 身份句收斂：主 `AI`／`midjourneyPrompt` 與 `MJ 胸上特寫照` 共用固定句 `A 20s seductive stunning Japanese woman.`，取代較長的 `20s Japanese or Korean woman, seductive editorial presence`；僅影響一般單人 MJ 描述，Character Card、特殊角色、雙人、Gpt 與 Grok/Z-Image 維持各自原有身份契約。替換不增加英文詞數，並由 focused fixture 同時驗證兩組 MJ 輸出。
- 2026-08-04 GitHub Actions 隨機失敗已修正：一般單人 AI wardrobe 壓縮現在先從 resolved wardrobe slots 取得已選的上身、褲／裙、外套、襪類與鞋款身份，再從 composition-projected 文字補充可見結構細節；圖案、版型、腰線或穿法不再能取代主服裝。`normal-separates` 凍結 fixture 原本遺漏已選的領帶襯衫，現在將 `collared shirt` 與既有 blazer／A-line skirt 一起列為必要 anchor。Gpt、Grok/Z-Image、selection、storage、UI 與 public field mappings 不變。
- 2026-08-04 CI stability validation：三個歷史 flaky assertions 已改用固定 seed 並依 soft-max 契約只要求必要身份；另一個未鎖定攝影風格的 pipeline case 也已固定。Node 22 完整 641-test suite 連續 5 輪全數通過，`npm run test:prompt-quality` 117／117、lint、同 seed strict audit 與 `git diff --check` 通過；strict audit 維持 0 blocking signals 與相同 15 個既有 wardrobe／scene diagnostics。桌面 1440×1000、手機 390×900 的五工作區與 PAGE1 隨機生成皆無 document overflow、可見破圖、pending image 或 console warning／error。原始碼 production bundle（停用 public copy）成功；標準本機 `npm run build` 目前被 191 個 macOS `dataless` public AVIF placeholder 阻塞在資產複製，這是工作區檔案未落地的環境問題，不是 bundler／原始碼失敗。
- 2026-08-23 MJ 高密度描述壓縮原則已實作：取消固定 1000 characters 與既有 AI words budget 作為 MJ 刪除門檻，保留所有有效可見服裝角色與配件，將每件物件壓縮為短片語，先刪重複語意與次要修飾，不刪除視覺項目；雙人輸出仍維持人物歸屬。`renderAiPrompt()` 改用不受歷史 soft max 仲裁的完整 section model；一般單人新增耳環／頸部／一般頭部配件，完整造型保留多個配件片段，雙人移除固定六片語截斷並加入角色綁定配件。Gpt、Grok/Z-Image、UI、Storage、匯入匯出與歷史欄位映射不變；`aiPromptLengthContract.js` 的 words 數值改為診斷用途。專用 fixtures 與 MJ completion／length tests 已同步更新，完整 validation 待本次實作完成後補記。
- 2026-08-23 銀色水鑽蝴蝶腰鏈改為附圖所示的雙層分布式造型：兩條高度略有差異的細銀鏈，沿低腰與上髖部配置多個小型水鑽蝴蝶吊飾，不再使用單一 `butterfly centerpiece`。共用英文來源同步影響 Gpt、Z-Image 與全身角色輸出；MJ 一般單人與完整造型路徑同步保留雙層鏈與多個蝴蝶吊飾，並保留原選項 ID、UI 名稱與相容性欄位。
- MJ special-subject projection phase 1 on 2026-08-02 adds crop-aware `mjPromptByBucket` data for `日本戰國武士`. The canonical `en` source, special-subject id, selection snapshot, Gpt, and Grok/Z-Image outputs remain unchanged; only `midjourneyPrompt` and `MJ 胸上特寫照` use compact positive armor anchors selected from the shared composition-visibility bucket. Full-body output retains skirt armor and weapons, while chest-up output omits lower-body and weapon details plus model-decision instructions.
- MJ special-subject projection phase-1 validation on 2026-08-02: focused special-subject／fixed-framing／Midjourney native tests passed 47 tests; `npm run test:prompt-quality` passed 116 tests; frontend `npm test` passed 636 tests; lint, build, `git diff --check`, and the same-seed strict audit (`200`, `prompt-quality-baseline`) passed with zero blocking signals and 12 existing diagnostic-only wardrobe／scene findings.
- MJ special-subject projection phase 2 on 2026-08-02 adds crop-aware `mjPromptByBucket` data for `女性人形機器人`. The canonical android `en` source, hair-control behavior, special-subject id, selection snapshot, Gpt, and Grok/Z-Image outputs remain unchanged; only `midjourneyPrompt` and `MJ 胸上特寫照` use compact face, shell, plate, joint, and circuit anchors appropriate to the shared composition-visibility bucket.
- MJ special-subject projection phase 3 on 2026-08-02 adds crop-aware `mjPromptByBucket` data for `歐洲騎士` and black／white skeletons. Their canonical `en` sources, special-subject ids, skeleton tone behavior, selection snapshots, Gpt, and Grok/Z-Image outputs remain unchanged; only `midjourneyPrompt` and `MJ 胸上特寫照` use compact armor or visible-anatomy anchors appropriate to the shared composition-visibility bucket.
- MJ chest semantic-alignment phase on 2026-08-03 keeps `AI Prompt` as the normal single-subject semantic source for `MJ 胸上特寫照`. The derived output still changes only the composition to chest-up, filters wardrobe to visible upper roles, projects the canonical upper-body pose, removes upper-crop-invisible hem/bottom-boundary wording, and forces `--ar 4:5`; scene, lighting, and imaging text now reuse the main AI source. Special subjects retain their existing crop-aware `mjPromptByBucket` anchors.
- `webapp/src/lib/engine/promptOutputContracts.js` defines machine-readable contracts for `grokPrompt`, `zImagePrompt`, `midjourneyPrompt`, and the single-subject `facial-closeup-portrait`, `chest-up-portrait`, and `full-body-character` extra prompts.
- `webapp/src/lib/engine/representativePromptFixtures.js` owns nine deterministic regression scenarios: normal single, Pose Composer canonical grammar, random Pose Composer hand compatibility with a rear orbit, Character Card, special outfit, duo, fixed composition, face close-up, and full-body reference.
- Composition visibility phase 1 is recorded in `webapp/src/lib/engine/compositionVisibilityContract.js`: it separates `faceDetail`, `headShoulders`, `chestUp`, `mediumWaist`, `cowboyKnee`, `fullBody`, and `unconstrained`, requires raw selection preservation, and defines source-traceable scene compression without renderer-invented depth effects. `compositionVisibilityFixtures.js` now owns sixteen deterministic regression cases spanning normal layers, dress, preset, special outfit, Character Card, duo, pose/support pressure, close/medium/full scene anchors, selection preservation, and full-body restoration.
- At the completion of phase 1, the new contract was behavior-neutral and was not connected to `engine.js` or PAGE1 lock transitions. Phase 2 activated state preservation and the `faceDetail` wardrobe boundary; phase 3 activated the remaining wardrobe buckets; phase 4 activated the shared Pose Composer projection; phase 5 activates the shared source-traceable scene projection.
- Composition visibility phase-1 validation on 2026-07-18: focused contract tests passed 5 tests; frontend `npm test` passed 464 tests; `npm run test:prompt-quality` passed 15 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained zero blocking, contract, duplicate, control-leakage, and contradiction signals, with the unchanged 13 diagnostic-only wardrobe/scene findings. Browser validation was not required because phase 1 changes no runtime or user-visible behavior.
- Composition visibility phase 2 makes close-up state non-destructive. Disabled close-up controls retain their normalized UI and `vps.locks` values; generated selections, Saved Cards restore, Character Card/body/wardrobe/Pose Composer/scene locks, and return-to-wide transitions preserve the same source choices. `faceDetail` main outputs hide normal and complete-look wardrobe text, while the single-subject full-body character output restores the complete resolved outfit. Explicit skirt selections now take precedence over random pants fallback so the stored selection and full-body reference cannot silently replace a requested skirt.
- Composition visibility phase-2 validation on 2026-07-18: focused close-up transition, wardrobe, and state-contract tests passed 40 tests; frontend `npm test` passed 467 tests; `npm run test:prompt-quality` passed 15 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained zero blocking, contract, duplicate, control-leakage, and contradiction signals, with the unchanged 13 diagnostic-only wardrobe/scene findings. Desktop 1440×1000 and mobile 390×844 browser smoke exercised all five workspaces plus the `faceDetail` to full-body composition transition: close-up-disabled controls became available again without document overflow, broken images, browser warnings, or console errors.
- Composition visibility phase 3 projects wardrobe visibility for `headShoulders`, `chestUp`, `mediumWaist`, and `cowboyKnee` before renderer formatting. All three main outputs share the same allowed clothing roles and source fragments across normal separates, dresses, outfit presets, special outfits, Character Cards, and duo roles. Dress identity is retained while out-of-frame hem/length details are removed; cowboy framing retains thigh-/knee-visible legwear conditionally and removes shoes. Generated selections remain complete, and the single-subject full-body character output restores all garments, shoes, bags, and accessories from its independent `fullBody` projection. Pose and scene projection remain out of scope for this phase.
- Composition visibility phase-3 validation on 2026-07-18: focused composition/wardrobe, Character Card, renderer, and compatibility tests passed 173 tests; frontend `npm test` passed 482 tests; `npm run test:prompt-quality` passed 15 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained the same 13 diagnostic-only wardrobe/scene findings with zero blocking, contract, duplicate, control-leakage, and contradiction signals. Browser validation at 1440×1000 and 390×900 exercised all five workspaces plus the `chestUp` → `fullBody` → `chestUp` transition: the three main outputs removed and restored lower-body wardrobe while the full-body character output stayed complete; no browser errors or broken images appeared. Desktop had no document overflow. Mobile navigation and prompt behavior passed, but PAGE1's existing `E 攝影成像` panel produced document width 398px against a 375px client width inside the 390px test viewport; no UI/CSS files changed in this phase, so this diagnostic remains separate from the Prompt behavior change.
- Composition visibility phase 4 projects one resolved Pose Composer structure into one canonical pose string before Gpt, Grok/Z-Image, and AI formatting. `faceDetail` and `headShoulders` omit it; `chestUp` keeps visible head, upper-body, hand/prop, and high support fragments; `mediumWaist` falls back to the pose base when a selected arrangement or support is below the waist; `cowboyKnee` keeps knee-level posture and support while removing foot-only actions; `fullBody` and `unconstrained` preserve the original canonical text exactly. Character Card and dedicated special-subject routes no longer embed an unprojected duplicate in Grok/Z-Image. Generated selections retain all source Pose Composer IDs, so widening the crop restores the complete pose.
- Composition visibility phase-4 validation on 2026-07-18: the focused projection fixture suite passed 7 tests; frontend `npm test` passed 490 tests; `npm run test:prompt-quality` passed 15 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained the same 13 diagnostic-only wardrobe/scene findings with zero blocking, contract, duplicate, control-leakage, and contradiction signals. Browser validation at 1440×1000 and 390×900 exercised all five workspaces plus `headShoulders`, `chestUp`, `mediumWaist`, `cowboyKnee`, and `fullBody`: projected pose text was shared exactly by Gpt, Grok/Z-Image, and AI, head-and-shoulders removed it, and full-body restored complete pose detail. No broken images or console errors appeared. Desktop had no document overflow; mobile retained the existing PAGE1 `E 攝影成像` width diagnostic (398px document width against a 375px client width). The existing compact camera descriptor also still matches `牛仔中景` as generic `中景` in the public opening line even though the visibility contract correctly uses `cowboyKnee`; neither unrelated UI/descriptor issue was changed in phase 4.
- Composition visibility phase 5 resolves one shared projected scene before Gpt, Grok/Z-Image, and AI formatting. `faceDetail`, `headShoulders`, and `chestUp` retain the first three source scene clauses as a compact background identity cue; `mediumWaist` and `cowboyKnee` retain the first five source clauses; `fullBody` and `unconstrained` preserve the complete source scene. Imported world-scene architecture follows the same crop mode, compact crops omit optional scene accents, and wider crops restore them from source. The projection never invents blur, bokeh, shallow depth of field, faint shapes, or framing-expansion instructions; those effects remain controlled only by selected imaging controls. Scene locks and generated selections remain unchanged, so widening the crop restores the omitted source anchors. Dedicated fixed composition sets retain their existing specialized scene contract.
- Composition visibility phase-5 validation on 2026-07-18: focused scene/contract tests passed 15 tests; frontend `npm test` passed 498 tests; `npm run test:prompt-quality` passed 15 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained the same 13 diagnostic-only wardrobe/scene findings with zero blocking, contract, duplicate, control-leakage, and contradiction signals. Browser validation at 1440×1000 and 390×900 exercised all five workspaces plus the `faceDetail` → `mediumWaist` → `fullBody` scene transition: the three main outputs kept the same compact source scene in the face crop and omitted pose, Gpt restored the fourth/fifth source clauses at medium and the complete source at full body, and no renderer exposed scene-priority, framing-expansion, or invented depth language. The selected location remained visible in PAGE1 state, with no broken images, browser errors, or warnings. Desktop had no document overflow; mobile retained the existing PAGE1 active `E 攝影成像` width diagnostic (398px document width against a 375px client width), which remains outside this Prompt-only phase.
- Composition visibility phase 6 completes renderer integration around the canonical projection. The Gpt section model, Grok/Z-Image renderer, AI scene/wardrobe consumers, and legacy non-Pose-Composer pose filtering no longer maintain a second close-up bucket or read the retired `Wardrobe Visibility` / `Scene Context` bridge. Face-detail wardrobe suppression now comes from the canonical `faceDetail` bucket, while old pose text still keeps its compatibility filtering but derives its crop from that same bucket. Fixed composition sets, duo candid-composition rules, complete full-body reference restoration, raw locks, and public output mappings remain unchanged. The sixteen composition fixtures now run as one cross-output integration regression inside `npm run test:prompt-quality`.
- Composition visibility phase-6 validation on 2026-07-18: focused composition/output tests passed 50 tests; frontend `npm test` passed 499 tests; the expanded `npm run test:prompt-quality` passed 16 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) kept the exact phase-5 word statistics and the same 13 diagnostic-only wardrobe/scene findings, with zero blocking, output-contract, duplicate, control-leakage, or contradiction signals. Browser validation at 1440×1000 and 390×900 exercised all five workspaces and generated both head-and-shoulders and full-body Prompt cases: the near crop omitted pose in all three main outputs, retained the projected source scene and upper wardrobe, while the independent full-body character output restored the trousers and bag; the full-body main output restored lower-body wardrobe and accessories. No broken images or app-origin console errors appeared. Desktop had no document overflow, and mobile retained the existing active `E 攝影成像` width diagnostic (398px document width against a 375px client width), unchanged from phases 3–5.
- Body-visibility optimization phase 1 on 2026-07-21 is behavior-neutral and records the approved crop policy before runtime changes. `compositionBodyVisibilityFixtures.js` defines `omit` for `faceDetail` and `headShoulders`, chest-only source for `chestUp`, chest/torso/waist/abdomen source for `mediumWaist`, chest/torso/waist/abdomen/hips source for `cowboyKnee`, and complete canonical source for `fullBody`, `unconstrained`, and the current `fixedComposition` contract. All six public Body Types have source-traceable projected text, and deterministic scenarios cover normal single, duo roles, Character Card `profile.body`, special-outfit person details, raw selection preservation, non-body identity preservation, and full-body restoration. The runtime and public Prompt text are intentionally unchanged; the existing chest-up full-body anchor assertion is explicitly labeled as a legacy baseline until phase 2 connects the shared projection.
- Body-visibility phase-1 validation on 2026-07-21: the new contract suite passed 5 tests; the focused body-contract plus existing Prompt-pipeline run passed 52 tests; `npm run test:prompt-quality` passed 32 tests after adding the structural body gate; frontend `npm test` passed 519 tests; lint and `git diff --check` passed. No production renderer, UI, CSS, data source, lock schema, or browser behavior changed, so strict Prompt audit, build, and browser validation remain completion gates for the later runtime phase rather than this fixture-only baseline.
- Body-visibility optimization phase 2 activates the crop policy for the six normal single-subject Body Types. `compositionVisibilityContract` version 3 carries `body.mode` and visible zones, while `compositionBodyProjection.js` resolves one authored, source-traceable Body Type before Gpt, Grok/Z-Image, and AI formatting. Face-detail and head-shoulder prompts omit the Body Type; chest, medium, and cowboy prompts progressively retain only visible body regions; full-body, unconstrained, and fixed-composition contexts retain the complete source. Raw locks and generated selections remain intact, and the independent `full-body-character` output restores the original complete Body Type. This phase does not change wardrobe, pose, scene, imaging, UI, duo, Character Card body, or special-outfit body-fragment behavior; those compatibility sources remain later body-visibility work.
- Body-visibility phase-2 validation on 2026-07-21: the focused body-contract, integration, composition-contract, and Prompt-pipeline run passed 64 tests; `npm run test:prompt-quality` passed 34 tests; frontend `npm test` passed 521 tests; lint, build, and `git diff --check` passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) reported zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals and retained the same 13 diagnostic-only wardrobe/scene findings. Browser validation at 1440×1000 and 390×900 exercised all five workspaces, all six normal-single Body Type crop buckets on desktop, the chest-up transition on mobile, raw Body Type selection preservation, complete `full-body-character` restoration, and the DLL PIC full-body source lock to 9:16. No broken images, console warnings, or page errors appeared. Desktop and the four unaffected mobile workspaces had no document overflow; mobile PAGE1 with E 攝影成像 active retained the pre-existing 398px document width against a 375px client width, with no UI or CSS changes in this phase.
- Body-visibility optimization phase 3 activates the compatibility sources. Duo A/B Body Types now use the same projected source in Gpt, Grok/Z-Image, and AI role blocks. Every formal Character Card owns authored `profile.bodyProjection` text beside its canonical structured `body`; face/head crops remove only the body field while preserving structured facial identity, permanent identity anchors, hair, and face accessories. Special-outfit built-in hair remains available in close crops, while chest/arm tattoo fragments follow body visibility. Raw selections remain unchanged, and `full-body-character` restores the original Character Card body, normal Body Type, tattoo details, and complete outfit. Wardrobe, pose, scene, imaging, UI, storage, and public output mappings are unchanged.
- Body-visibility phase-3 validation on 2026-07-21: the focused body-contract and integration suites passed 14 tests; `npm run test:prompt-quality` passed 41 tests; frontend `npm test` passed 528 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) reported zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals and retained the same 13 diagnostic-only wardrobe/scene findings. Browser validation at 1440×1000 and 390×900 exercised all five workspaces plus normal Body Type, Character Card, and special-outfit face-detail behavior: the three main outputs omitted out-of-frame body and tattoo text, facial identity and current hair remained available, and `full-body-character` restored the complete body and outfit source. No document overflow, broken images, console warnings, or page errors appeared.
- Body-visibility optimization phase 4 completes the work as a blocking integration gate without changing production Prompt text. `compositionBodyPromptIntegration.test.js` uses one data-only matrix to generate all public framing aliases for all six Body Types, fixed-composition full-source behavior, duo A/B, every formal Character Card, and every tattoo-bearing special outfit. It verifies the historical `grokPrompt` / `zImagePrompt` / `midjourneyPrompt` mapping, raw selection preservation, permanent identity anchors, progressive body projection, and independent `full-body-character` restoration. The gate is included in `npm run test:prompt-quality`; renderer, wardrobe, pose, scene, imaging, UI, storage, and public output contracts remain unchanged.
- Body-visibility phase-4 validation on 2026-07-21: the complete body-contract and integration group passed 19 tests, including the new four-case matrix across every enumerated source; the expanded `npm run test:prompt-quality` passed 46 tests; frontend `npm test` passed 533 tests; lint, build, and `git diff --check` passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals and the unchanged 13 diagnostic-only wardrobe/scene findings. Browser validation was not repeated because phase 4 changes tests, the quality command, and documentation only; it changes no production module or user-visible output, so phase-3 desktop/mobile evidence remains the rendered baseline.
- Fixed-framing derived Prompt phase 1 on 2026-07-22 is behavior-neutral. `fixedFramingDerivedPromptContract.js` records future single-subject `facial-closeup-portrait` (`五官特寫照`, fixed `1:1`) and `chest-up-portrait` (`胸上特寫照`, fixed `4:5`) extra outputs without connecting them to runtime. Both reuse the parent's resolved selections without rerolling and preserve source-traceable scene, lighting, photography, and imaging. Facial close-up omits body and pose but requires a selected upper-garment neckline or the positive fallback `a simple opaque crew-neck top`; chest-up preserves the existing projected upper-body canonical pose. Fixed-set scenes retain identity and source anchors while their conflicting camera-distance statement is excluded only from the future derived crop.
- The same phase-1 contract partitions the future main framing UI into `全無`, half-face, medium, cowboy, and full body while preserving the exact existing IDs and restore behavior of local-feature, face, head-and-shoulder, and chest-up legacy framings. The future half-face resolver chooses one explicit seeded left/right edge placement and shares it across Gpt, Grok/Z-Image, and AI, with the face cropped by that frame edge, broad opposite negative space, and neck/shoulders/upper torso still visible. Deterministic target fixtures cover separates, special outfits, outfit presets, dresses, Character Cards, missing-upper fallback, fixed-set scenes, rear-orbit compatibility, duo absence, and both half-face sides. Runtime Prompt text, public output contracts, UI, random pools, Saved Cards, DLL PIC Pro, and the existing full-body character output are unchanged.
- Fixed-framing derived Prompt phase-1 validation on 2026-07-22: the new structural contract suite passed 6 tests; the expanded `npm run test:prompt-quality` passed 52 tests; frontend `npm test` passed 540 tests; lint, build, and `git diff --check` passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals and the unchanged 13 diagnostic-only wardrobe/scene findings. Browser validation was not run because phase 1 adds frozen target data, tests, the quality command, and documentation only; runtime and user-visible behavior remain unchanged.
- Fixed-framing derived Prompt phase 2 adds `fixedFramingDerivedPrompt.js` as the shared preset and context-derivation boundary. The existing `full-body-character` is the first consumer: `engine.js` replaces only its framing-dependent context, rebuilds structured sections from the parent's already-resolved subject, full body, full wardrobe, colors, lighting, and film sources, and keeps its renderer unchanged. Deterministic normal separates, special outfit, Character Card, and fixed-composition cases lock the exact pre-migration text length and SHA-256, preserve raw source selections, and require `extraPrompts` to contain only the historical `full-body-character`. The future `facial-closeup-portrait` and `chest-up-portrait` outputs, main framing UI, random pool, output contracts, Saved Cards, and DLL PIC Pro remain unchanged until later phases.
- Fixed-framing derived Prompt phase-2 validation on 2026-07-22: the focused contract, infrastructure, composition, and full-body compatibility group passed 13 tests; the expanded `npm run test:prompt-quality` passed 54 tests; frontend `npm test` passed 542 tests; lint, build, and `git diff --check` passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals and the unchanged 13 diagnostic-only wardrobe/scene findings. Browser validation was not repeated because all existing public full-body text is locked to its exact pre-migration SHA-256 and no output, UI, CSS, interaction, or storage behavior changed; phase 1 browser-neutral evidence remains applicable.
- Fixed-framing derived Prompt phase 3 activates `facial-closeup-portrait` and `chest-up-portrait` for single-subject PAGE1 results. Both reuse the parent's resolved sources and a full-fidelity structured renderer without a multi-cut tail. Facial close-up omits body and pose, preserves upper garments and permanent face identity, supplies the approved positive top fallback when needed, and changes an incompatible rear orbit only inside its derived context. Chest-up uses the existing projected body and canonical upper-body pose. Fixed-composition inputs retain compact scene identity and anchors while excluding the fixed distance and internal controls. Duo remains unsupported; raw selections, main outputs, and exact full-body character bytes remain unchanged. The two texts now participate in Saved Cards and generic export consumers through `extraPrompts`, while direct PAGE1 cards, DLL PIC Pro source controls, main-framing UI, and random-pool changes remain later phases.
- Fixed-framing derived Prompt phase-3 validation on 2026-07-22: the focused runtime and infrastructure suite passed 8 tests; the expanded `npm run test:prompt-quality` passed 60 tests; frontend `npm test` passed 548 tests; lint, build, and `git diff --check` passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals and the unchanged 13 diagnostic-only wardrobe/scene findings. Browser validation at desktop 1440×1000 and mobile 390×900 exercised all five workspaces with no document overflow, broken images, console warnings, or console errors. A single PAGE1 result was saved locally and verified as six Saved Cards prompts including `五官特寫照`, `胸上特寫照`, and `全身角色照`; the temporary card was then removed.
- Fixed-framing derived Prompt phase 4 connects the three single-subject extras to PAGE1 Generation Outputs and DLL PIC Pro through `page1PromptOutputs.js`. Single results expose six ordered sources: Gpt, Grok/Z-Image, AI, facial close-up, chest-up, and full-body character. DLL PIC Pro locks the three derived sources to `1:1`, `4:5`, and `9:16`; duo results retain only the historical three primary sources. The DLL ratio selector now contains `4:5`. Only the direct Google Gemini route is currently marked verified for that ratio; other models disable generation and show a compatibility message instead of silently changing the requested crop. The consumer model reuses the engine text exactly and does not change Prompt renderers, raw selections, Saved Cards, main framing controls, or public field mappings.
- Fixed-framing derived Prompt phase-4 validation on 2026-07-22: the focused PAGE1 consumer and DLL compatibility suites passed 13 tests; frontend `npm test` passed 551 tests; the expanded `npm run test:prompt-quality` passed 62 tests; lint, build, and `git diff --check` passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals and the unchanged 13 diagnostic-only wardrobe/scene findings. Browser validation at desktop 1440×1000 and mobile 390×900 exercised the single six-source order, the duo three-source boundary, fixed `1:1` / `4:5` / `9:16` DLL ratios, the unsupported-model `4:5` message and disabled generation state, and all five workspaces. No document overflow, broken images, console warnings, or console errors appeared.
- Fixed-framing derived Prompt phase 5 activates the main-framing policy without removing compatibility data. PAGE1 now offers `全無`, half-face, medium, cowboy, and full-body; unlocked generation samples only the four concrete current framings. The retired facial-detail, face, head-and-shoulders, and chest-up IDs remain in the complete engine catalog and continue to normalize, generate, store, and restore. A restored old value appears temporarily as a disabled restore-only option and disappears after a current selection is made. Half-face now resolves one seeded left- or right-edge geometry once per result and shares the exact composition line across Gpt, Grok/Z-Image, and AI. It uses the `headShoulders` visibility boundary so Body Type and pose stay omitted while selected upper clothing and head/neck accessories remain visible with the specified shoulders and upper torso.
- Fixed-framing derived Prompt phase-5 validation on 2026-07-22: the focused main-framing suite passed 5 tests; frontend `npm test` passed 556 tests; the expanded `npm run test:prompt-quality` passed 67 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals. Its 15 diagnostic-only findings comprise nine existing pants/legwear combinations, three pants/skirt combinations, and three swimwear/non-vacation combinations; the count shift reflects the new current-only random framing distribution rather than a new blocking violation. Browser validation at desktop 1440×1000 and mobile 390×900 exercised all five workspaces, legacy restore-only display, current-option takeover, shared half-face edge geometry, three-output equality, and the retained upper-clothing editor. No document overflow, broken images, console warnings, or console errors appeared.
- Fixed-framing derived Prompt phase 6 completes the work as a blocking integration gate without changing production Prompt text. `fixedFramingPromptIntegrationFixtures.js` pairs half-face, medium, cowboy, and full-body with separates, special outfits, outfit presets, and dresses; `fixedFramingPromptIntegration.test.js` verifies one preserved resolved selection across the three primary and three derived outputs, PAGE1 cards, and DLL sources. It separately covers all four restore-only legacy IDs, unlocked single／Character Card／duo exclusion of legacy candidates, fixed-composition isolation, duo extra-output absence, and all six public output contracts. The gate is included in `npm run test:prompt-quality`; renderers, UI behavior, IDs, storage, and public mappings remain unchanged from phase 5.
- Fixed-framing derived Prompt phase-6 validation on 2026-07-23: the focused fixed-framing contract, main-framing, integration, and consumer group passed 17 tests; frontend `npm test` passed 560 tests; the expanded `npm run test:prompt-quality` passed 71 tests; lint, build, and `git diff --check` passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) preserved the phase-5 word statistics, zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals, and the same 15 diagnostic-only wardrobe/scene findings. Browser validation was not repeated because phase 6 adds frozen fixture data, contract metadata, tests, the quality command, and documentation only; it changes no production renderer, UI, CSS, interaction, storage, or public Prompt text, so the phase-5 desktop/mobile five-workspace evidence remains the rendered baseline.
- Fixed-composition visibility optimization phase 1 on 2026-07-19 is behavior-neutral and adds deterministic representative fixtures for separates, special outfits, outfit presets, and dresses. Each fixture requires Gpt, Grok/Z-Image, and AI to preserve the selected wardrobe core together with the fixed lounge anchor. Manual framing remains disabled by product design while a fixed set is active; the dedicated fixed-set composition context and renderer-order changes remain pending for later phases, and the current Grok/Z-Image scene-first ordering is intentionally not recorded as the target contract.
- Fixed-composition visibility phase-1 validation on 2026-07-19: the representative contract suite passed 17 tests; frontend `npm test` passed 505 tests; `npm run test:prompt-quality` passed 22 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained the existing 13 diagnostic-only wardrobe/scene findings with zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals. Browser validation was not required because this phase changes fixtures and documentation only, with no runtime or user-visible behavior change.
- Fixed-composition visibility optimization phase 2 upgrades `compositionVisibilityContract` to version 2 and adds the dedicated `fixedComposition` bucket. A fixed set no longer inherits the ordinary `unconstrained` semantics from its effective `framingId = 全無`: the composition source is the selected fixed set, the camera distance is fixed-set-defined, and manual framing remains disabled. The bucket exposes all wardrobe roles, the full canonical pose, and `fixedSetContract` scene semantics. `generateSinglePrompt()` resolves this context before character and wardrobe construction, while pose, scene, wardrobe, and renderer fallbacks reuse the same projection. Public Prompt wording, fixed-set IDs, stored selections, and the specialized fixed-set scene renderer remain unchanged; shared structured projection and renderer ordering remain later phases.
- Fixed-composition visibility phase-2 validation on 2026-07-19: focused contract, output-contract, and fixed-set tests passed 44 tests; frontend `npm test` passed 507 tests; `npm run test:prompt-quality` passed 22 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained the same 13 diagnostic-only wardrobe/scene findings with zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals. Desktop 1440×1000 and mobile 390×844 browser smoke exercised all five workspaces with no broken images, console errors, or warnings; desktop had no document overflow. The current browser harness could display but could not submit the native fixed-set `<select>`, so the active fixed-set transition is covered by deterministic representative fixtures and fixed-set engine tests rather than claimed as a browser interaction. Mobile PAGE1 with the fixed-composition D panel active retained an unrelated pre-existing document-width diagnostic (575px against a 375px client width); no UI or CSS file changed in this phase.
- Fixed-composition visibility optimization phase 3 adds the frozen, renderer-neutral `fixedCompositionPromptProjection`. When a fixed set is active, `buildPrompts()` now supplies Gpt, Grok/Z-Image, and AI with the same projected wardrobe items and colors, canonical pose text, composition metadata, and resolved fixed-set scene selections. The independent full-body character model explicitly returns to the original complete wardrobe source. This phase changes no public Prompt wording or paragraph order; the existing Grok/Z-Image fixed-scene-first layout remains isolated for the renderer-formatting phase.
- Fixed-composition visibility phase-3 validation on 2026-07-19: focused projection, composition contract, output contract, and fixed-set tests passed 46 tests; frontend `npm test` passed 509 tests; `npm run test:prompt-quality` passed 22 tests; lint and build passed. The before/after same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained identical word statistics and the same 13 diagnostic-only wardrobe/scene findings, with zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals. Desktop 1440×1000 and mobile 390×900 navigation smoke exercised all five workspaces with no root document overflow, broken images, console errors, or warnings. The browser harness again displayed but could not submit the native fixed-set `<select>`; active fixed-set behavior is therefore covered by deterministic fixtures and engine tests rather than claimed as a browser interaction.
- Fixed-composition visibility optimization phase 4 corrects the fixed-set Grok/Z-Image paragraph order to image type/composition, subject, wardrobe, projected canonical pose when present, fixed-set scene, photography style, and rendering simulation. It reorders only existing paragraph producers, so no selected content, canonical projection, Gpt/AI output, option ID, saved selection, or compatibility mapping changes. The four fixed-composition wardrobe fixtures now enforce subject-before-wardrobe-before-pose/scene ordering, and the lounge, Fuji hotel, and bathtub tests no longer preserve the retired scene-first behavior.
- Fixed-composition visibility phase-4 validation on 2026-07-19: focused fixed-set, output-contract, projection, Prompt pipeline, Z-Image wardrobe, and composition-integration tests passed 90 tests; frontend `npm test` passed 509 tests; `npm run test:prompt-quality` passed 22 tests; lint and build passed. The before/after same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained identical word statistics and the same 13 diagnostic-only wardrobe/scene findings, with zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals. Desktop 1440×1000 and mobile 390×900 navigation smoke exercised all five workspaces with no broken images, console errors, or warnings. The fixed-set selector remained inspectable but inactive in the browser harness, so active output ordering is verified by deterministic fixtures and engine tests. Desktop fixed-set-panel layout had no overflow; mobile D-panel expansion retained the unrelated pre-existing 575px document width against a 375px client width, with no UI or CSS changes in this phase.
- Fixed-composition visibility optimization phase 5 adds `fixedCompositionPromptIntegration.test.js` as a blocking cross-output contract. Its four cases cover separates, special outfits, outfit presets, and dresses; each verifies that Gpt, Grok/Z-Image, and AI preserve the selected wardrobe, reuse the exact canonical pose, retain the black-velvet fixed-set anchor, and keep subject-before-wardrobe-before-pose-before-scene order. Fixed-set and wardrobe selection IDs remain preserved while manual framing stays `全無`. The suite is included in `npm run test:prompt-quality`; production renderers and public Prompt text are unchanged.
- Fixed-composition visibility phase-5 validation on 2026-07-19: the new integration suite passed 4 tests; frontend `npm test` passed 513 tests; the expanded `npm run test:prompt-quality` passed 26 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained the phase-4 word statistics and the same 13 diagnostic-only wardrobe/scene findings, with zero required-output, duplicate, control-leakage, contradiction, or strict blocking signals. Browser validation was not repeated because phase 5 changes tests, the package quality command, and documentation only; it introduces no runtime or user-visible behavior, and phase-4 browser evidence remains the current rendered reference.
- `npm run test:prompt-quality` runs the contract, representative-fixture, conservative deduplication, composition-visibility integration, normal-single and compatibility-source body-visibility integration, the phase-4 body matrix, fixed-composition cross-output integration, and fixed-framing phase-1 structural, phase-2 infrastructure, phase-3 runtime, phase-4 PAGE1 consumer, phase-5 main-framing, and phase-6 completion-integration gates. The 2026-07-23 phase-6 run passed all 71 tests.
- `npm run audit:prompts:strict` runs 200 prompts with seed `prompt-quality-baseline`. The 2026-07-23 phase-6 baseline has zero contract errors, exact/near duplicate signals, public control-language leakage, contradictory constraints, and strict blocking signals. It retains 15 diagnostic-only findings: nine pants/legwear, three pants/skirt, and three swimwear/non-vacation combinations.
- Strict-audit P1-2 coverage repair on 2026-08-20 replaces the previous unlocked-single-only sampling path with a deterministic stratified plan. The 200-prompt `prompt-quality-baseline` run now allocates 20 prompts to normal single-subject mode, 20 to duo mode, and 20 to each of the eight currently selectable fixed-composition sets. The report exposes per-mode and per-set counts, and strict mode blocks when any required mode or fixed set has no samples. Single-only derived-output length statistics use the 180 applicable single/fixed prompts rather than treating the 20 duo prompts as missing outputs. Exact duplicate detection continues to block repeated content within a role or ordinary output, but does not misclassify one source-traceable phrase repeated once for each duo role; fixed-composition integrity/guard blocks remain excluded from duplicate accounting under the accepted P2 scope. Validation passed 17 prompt-audit tests, 150 Prompt-quality tests, 719 frontend tests, lint, build, and the stratified same-seed strict audit with zero coverage, contract, exact-duplicate, control-language, contradiction, or blocking signals. The run retained 17 wardrobe/scene logic diagnostics and three cross-role near-duplicate diagnostics; these counts are not directly comparable to the older single-mode population. Browser validation was not repeated because this repair changes only the audit CLI, report, tests, and documentation, with no runtime renderer, public Prompt bytes, UI, interaction, storage, or downstream consumer changes.
- Multi-phrase garment-color syntax repair on 2026-08-20 preserves the existing color IDs, Chinese labels, raw English descriptions, lock fields, and public output mappings while adding syntax metadata and one shared wearable-color formatter. Simple colors retain their historical `<color> <garment>` wording. `彩色橫條紋` now follows a complete garment or target with `patterned with ...`; `鏡面鉻銀` follows it with `finished in mirror-chrome silver with ...`. The formatter covers tops, bottoms, outerwear, dresses, outfit presets and their primary／contrast targets, head accessories, duo roles, and all applicable derived outputs. Prompt-search aliases let the standard-Prompt parser recognize the new natural phrases without renaming compatibility fields. A representative six-output fixture and focused wardrobe／dress／accessory／parser regressions block the former comma-separated description being prefixed directly to a garment.
- Multi-phrase garment-color validation on 2026-08-20: `npm run test:prompt-quality` passed 151 tests; frontend `npm test` passed 722 tests; lint and build passed, with only the existing Vite large-chunk advisory. The stratified same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained complete 20／20／160 normal／duo／fixed coverage, zero required-output, exact-duplicate, control-language, contradiction, coverage, or blocking signals, and the existing 17 wardrobe／scene plus three cross-role near-duplicate diagnostics. Browser QA at 1440×1000 and 390×900 exercised all five workspaces with no document-level overflow, broken images, console warnings, or page errors; the live PAGE1 top-color case used the natural striped syntax in Gpt, Z-Image, structured chest-up, and full-body outputs and no output contained the retired malformed prefix. The existing standard-Prompt backfill ambiguity between dress and outfit-preset catalogs remains outside this syntax-only repair: raw parser matching recognizes the new dress/color phrases, but a full UI backfill can still prioritize the overlapping outfit-preset compatibility field.
- Existing street-gold necklace placement repair on 2026-08-21 keeps the established `街頭風格金項鏈` ID and Chinese label while replacing the spatially ambiguous `street-style gold chain detail, subtle urban neck accent` with `short gold curb-link necklace worn around the base of the neck at collarbone level, understated streetwear jewelry`. Gpt, Z-Image, structured chest-up, and full-body outputs now identify a short necklace worn at the base of the neck instead of leaving the chain free to become a torso or garment detail. AI and MJ chest-up retain their approved compact omission of ordinary neck accessories. A prompt-search alias keeps the retired phrase restorable through Standard Prompt backfill. The earrings and neck accessories introduced by commit `009a140` remain unchanged and outside this repair.
- Street-gold necklace validation on 2026-08-21: the focused representative, wardrobe-control, and Standard Prompt parser suites passed 31, 40, and 15 tests; `npm run test:prompt-quality` passed 152 tests; frontend `npm test` passed 727 tests; lint, build, knowledge-base sync check, two Python sync tests, public-asset validation, and `git diff --check` passed. The stratified same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained complete 20／20／160 normal／duo／fixed coverage, zero required-output, exact-duplicate, control-language, contradiction, coverage, or blocking signals, and the existing 17 wardrobe／scene plus three cross-role near-duplicate diagnostics. Browser QA at 1440×1000 and 390×900 exercised all five workspaces with no document-level overflow, broken images, console errors, or page errors; live PAGE1 Standard Prompt backfill restored `街頭風格金項鏈`, the four applicable outputs contained the new neck-localized phrase, and all six outputs excluded the retired phrase.
- 2026-08-21 waist-chain redesign replaces the former `金屬鏈條腰鍊`, `雙層金屬腰鏈`, and `布質腰封` UI entries with five approved jewelry designs: `雙層銀鏈水晶腰鍊`, `金色細鏈鑽石腰鍊`, `雙層銀鏈愛心腰鍊`, `愛心垂墜銀腰鍊`, and `銀色水鑽蝴蝶腰鏈`; existing leather and studded belts remain available. The Markdown source remains canonical and syncs to `webapp/src/data/database.json`. Legacy waist IDs normalize to the closest current design or `全無`, preserving saved-lock compatibility. A representative full-body fixture and focused regressions cover prompt traceability, duo role assignment, crop hiding/full-body restoration, and the nine-option UI catalog.
- Waist-chain redesign validation on 2026-08-21: focused accessory and migration tests passed 45 tests; frontend `npm test` passed 731 tests; `npm run test:prompt-quality` passed 153 tests; lint, build, sync, `git diff --check`, and the same-seed 200-prompt strict audit passed with zero blocking signals and the existing 15 diagnostic-only wardrobe/scene findings. Browser QA at the default desktop viewport and a 390×900 mobile viewport confirmed all five new labels, absence of the three retired labels, no document-level horizontal overflow, and no console warning/error entries.
- 2026-08-22 A 人物設定新增 `雙包子頭` 髮型。其 canonical hairstyle prompt 描述中國風左右高位雙包子頭、中分輪廓與固定紅色布質髮帶；紅色只屬於髮帶，不覆蓋獨立髮色控制。`new_hair002.jpg` 與 `new_hair002-b.jpg` 對應既有 `柔波：中分`，未重複新增。代表性 fixture 與人物基底測試均覆蓋新髮型、紅髮帶與自然黑髮色的分離。
- 2026-08-22 頭部配件新增 `紅絨金飾水鑽皇冠`。皇冠保留紅絨帽身、金色鏤空拱架、珠飾、水鑽、中央十字、紅寶石與白色毛絨襯邊；頭部配件配色只替換 `red velvet crown body`，不改變其餘固定裝飾。局部配色 metadata、代表性 fixture 與配件測試均覆蓋此行為。
- 2026-08-23 `薄紗輕薄披衣外套` 移除 `hooded zip-front layer`，改為無帽的半透明薄紗短袖披衣外套；同步資料與外套回歸測試確認 Prompt 不再產生帽子描述。
- 2026-08-24 C 穿搭設定的外套新增 `長版襯衫`，沿用上身相同的 `longline shirt` Prompt，作為可疊穿於其他上身之外的外層；同步資料與外套疊穿回歸測試確認 UI catalog 與輸出可用。
- Prompt output fixes made with the new gate: selected outfit colors replace `controlled by ... selection` wording when the control can be materialized; repeated identical accessory fragments are emitted once; Z-Image scene-priority guidance is natural text without its internal label; duo Z-Image/AI special-outfit role text no longer inherits internal guard clauses.
- PAGE1 Pose Composer P0 repair: section/global batch random now writes the five explicit `random` lock values instead of clearing the complete pose; canonical assembly chooses `a` / `an` from the resolved posture phrase, and high-risk arrangement, hand/action, selfie, and support fragments are normalized into grammatical positive phrases shared exactly by Gpt, Grok/Z-Image, and AI.
- Pose Composer P0 validation on 2026-07-15: focused prompt/pose/random tests 98 passed; frontend `npm test` 441 passed; `npm run test:prompt-quality` 14 passed; lint and build passed; the same-seed strict audit retained zero blocking signals and the same 13 pre-existing diagnostics. Desktop 1440×1000 and mobile 390×900 browser smoke passed all five workspaces with PAGE1 batch-random interaction, exact shared canonical output, no overflow, broken images, app page errors, or failed declared app assets. Desktop Chrome still makes an automatic request for the undeclared `/favicon.ico` and receives the existing 404; this P0 work does not add or change favicon assets.
- PAGE1 Pose Composer P1 repair: seeded random resolution now follows the documented `base -> arrangement -> hand -> head -> anchor` order. The earlier selfie-specific orbit override remains supported for retired legacy locks, while the current public hand pool contains no selfie actions; current random hand results retain compatible explicit orbit locks, and standalone hand/head behavior remains unchanged.
- Pose Composer P1 validation on 2026-07-16: focused PAGE1 summary/prompt/pose/random tests passed 73 tests; frontend `npm test` passed 446 tests; `npm run test:prompt-quality` passed 15 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained zero blocking, contract, duplicate, control-leakage, and contradiction signals, with the unchanged 13 diagnostic-only wardrobe/scene findings. Desktop 1440×1000 and mobile 390×900 browser smoke exercised all five workspaces, PAGE1 random-selfie generation, exact shared canonical output, DLL PIC source switching, apply-preview, and Saved Cards save/restore without broken images or browser errors. The active PAGE1 E editor still exposes a pre-existing mobile grid min-content overflow (`399px` document width at a `390px` emulated viewport); hiding Generation Outputs leaves it unchanged, so this unrelated CSS issue was not modified in the P1 prompt repair.
- Pose Composer contact/prop redesign: `posePropId` is now an independent saved/UI control. Six legacy prop-action IDs move out of `poseHandId` and become five public options; the two lipstick variants converge on `hand-apply-lipstick` with model-decided clean-to-slightly-smudged finish. V1 keeps hand and prop mutually exclusive, preserves an explicit prop during five-layer pose batch random, migrates old hand-stored prop IDs and both legacy lipstick Markdown descriptions, and carries the resolved prop through canonical prompt text, selection snapshots, summaries, Saved Cards, and Markdown restore.
- Contact/support now exposes six generic relationship anchors, retains the ornate velvet armchair, bathtub, water anchors, and adds mirrored stainless-steel and transparent acrylic cube plinths for editorial use. Lower-generality legacy anchors keep their exact IDs and prompt behavior but are `uiHidden`, excluded from random, and shown only while restoring their selected legacy value. Contact random may resolve to `全無` so it does not force a support object into every generated image.
- Pose Composer contact/prop validation on 2026-07-17: focused pose, prompt, restore, random, selector, and summary tests passed 190 tests, and the follow-up legacy Markdown parser suites passed 14 targeted tests; frontend `npm test` passed 459 tests; `npm run test:prompt-quality` passed 15 tests; lint and build passed. The same-seed strict audit (`200`, seed `prompt-quality-baseline`) retained zero blocking, contract, duplicate, control-leakage, and contradiction signals, with the unchanged 13 diagnostic-only wardrobe/scene findings. Desktop 1440×1000 and mobile 390×900 browser smoke exercised all five workspaces, hand/prop last-action takeover, explicit-prop batch-random preservation, generic and editorial anchor visibility, exact lipstick/cube prompt output, and Saved Cards restore with no document overflow, clipped controls, broken images, console/page errors, or failed declared app assets.
- Frontend completion criteria are formalized in `Docs/specs/frontend-visual-validation.md`, including desktop/mobile rendering, five-workspace navigation smoke, console/page-error checks, overflow checks, interactions, and evidence reporting.
- Frontend `npm test`: 438 passed. Frontend `npm run lint` and `npm run build`: passed. Prompt-audit unit tests: 12 passed.
- Browser smoke at 1440×1000 and 390×900 passed across Prompt 工作台, 角色建模, 動作姿勢, 場景建模, and Saved Cards: no document-level horizontal overflow, broken images, browser errors, or public prompt control-language leakage; PAGE1 random generation also completed successfully.

## Product Pages

### PAGE1 Prompt Workspace

PAGE1 is the main full portrait prompt workspace. It combines subject, wardrobe, pose, scene, lighting, camera, and imaging controls.

Current PAGE1 output labels:

- `Gpt`
  - Internal field: `grokPrompt`
  - Target: ChatGPT Image / GPT Image
  - Structured natural prompt
  - Current rule as of 2026-07-03: `GPT Full-Fidelity Prompt` / `GPT 完整保留型 Prompt`
  - Gpt should preserve selected effective English descriptions instead of semantically compressing them; only formatting cleanup, section organization, empty-value removal, and exact duplicate cleanup are allowed
  - No longer appends the legacy `multi-cut sequence n=2` line; the generated GPT Prompt ends with its last populated content section
  - Single special outfits place built-in hair, body, tattoo, and other person-detail fragments in `Subject` under `Hair and body details`; `Wardrobe` uses named `Full outfit` and `Headwear, eyewear, and bag` subsections
  - Single character profile cards use structured facial geometry, eye, nose, mouth, skin, makeup, body, permanent-anchor, hair, outfit, accessory, and photographic-direction groups inside `Subject`; the legacy `identityAndBody` paragraph is retained in data but not repeated by the full renderer
- `Z-Image`
  - Internal field: `zImagePrompt`
  - Target: Z-Image Turbo through Magnific AI
  - Direct natural-language paragraphs optimized for Z-Image rather than Grok Imagine／Aurora formatting assumptions
  - Compatibility: historical `Grok/Z-Image` Markdown headings remain importable; storage and public field mappings still use `zImagePrompt`
  - 已實作：與 Gpt 使用相同 resolved selections 的「來源可追溯刪減式重組」；只刪除冗詞、內部控制語與重複描述，只用最小語法連接既有內容，不補寫新的視覺描述。完整身材數值／比例 anchor、已選服裝與配色、動作、場景、光線及攝影設定不可遺失。
  - 已實作：特殊穿搭內建的髮型、髮色、刺青與身體記憶點進入人物句，不留在 `She wears complete special outfit` 句。
  - 已實作：單人八方向、景別感知的相機—人物幾何；軀幹方位與 canonical pose 的頭部方向分工，不修改 Gpt／AI 或 Pose Composer 原文。
- `AI`
  - Internal field: `midjourneyPrompt`
  - Compact natural prompt derived from Gpt sections
  - 已實作（單人）：同源自由導向的極簡版；一般模式保留完整身材數值／比例、髮型髮色、眼鏡耳機、極簡服裝、場景與成像；非 Pose Composer 路徑可省略五官、表情、姿勢／動作與光線，Pose Composer 啟用時使用依景別投影、三組逐字共用的 canonical pose
  - 已實作（角色卡）：完整保留結構化五官、膚質、永久特徵、身形與髮型髮色，服裝極簡化且避免與 PAGE1 服裝重複
  - 已實作（特殊穿搭／套裝／連身服）：保留主服裝／主風格、關鍵衣物、外套、鞋襪與必要配件；內建髮型、髮色、刺青與身體記憶點移入人物句
  - Duo mode uses a compact labeled format, not the older single-paragraph compression
- `全身角色照`
  - Internal renderer output: `fullBodyCharacterPrompt`; exposed and stored through `extraPrompts` id `full-body-character`
  - Single-subject-only full-body character reference prompt using Gpt-style `Image Type`, `Subject`, `Wardrobe`, `Lighting`, and `Camera Look` sections
  - Fixed to one `9:16 vertical image`; DLL PIC locks the aspect ratio to `9:16` when this source is selected
  - Rebuilds wardrobe with full-body visibility so current chest-up or medium framing cannot remove bottoms, outerwear, legwear, shoes, bags, or accessories
  - Does not include `Pose and Composition`, `Scene`, or `multi-cut sequence n=2`

Important naming note:

- Older docs may say `Grok` where the current UI says `Gpt`.
- Older docs may say `Midjourney` where the current UI says `AI`.
- Current source fields are historical names; do not rename them casually.

PAGE1 also includes:

- Section-scoped random controls
- Random / clear actions follow the contract in [specs/page1-random-none-control-contract.md](specs/page1-random-none-control-contract.md): randomizable controls clear their locks, takeover and required controls keep explicit defaults, and the clear action is labelled 清空可清除項目.
- Standard prompt backfill / restore
- Favorites and saved cards
- DLL PIC Pro generation panel
- Wardrobe reference image picker cards
- Lighting reference modal

### PAGE2 Character Card Lab

PAGE2 is now the Character Card Lab for PAGE1 `A 人物設定`.

Implemented v1 behavior:

- Selects one of 33 built-in character cards, paged as 10 cards, 10 cards, 10 cards, then three cards.
- Current cards are `11_Rika`, `48_G`, `29_Philippa`, `07_Lily`, `06_Hinata`, `38_Rin`, `12_Sakura`, `03_Sui`, `02_Yuri`, `37_Hina`, `26_Yuna`, `41_Eleanor`, `22_Olivia`, `08_Jiwoo`, `05_Chihiro`, `04_Koto`, `00_Mei`, `01_Rei`, `09_Amy`, `10_Ji-Yoo`, `13_Yui`, `14_Nana`, `15_Emily`, `16_Shiori`, `18_Natsuki`, `19_Minji`, `20_Manami`, `25_Grace`, `30_Kaori`, `32_Soyeon`, `33_Bora`, `34_Seulgi`, and `36_Miku`.
- Supports character-safe hair styling variants that modify the card's base hair instead of replacing it.
- Supports `預設` / `戴眼鏡` / `不戴眼鏡`, including PAGE1 import behavior.
- Lets PAGE2 decide which default character-card wardrobe layers are imported into PAGE1.
- Imports the selected character card, hair variant, prompt override, and selected wardrobe layers back into PAGE1.
- PAGE1 displays imported wardrobe layers in C 穿搭設定 as `來自角色卡｜...` and can fill missing layers with normal PAGE1 controls.
- Reimporting from PAGE2 changes only the included character-card layers and preserves unrelated PAGE1 choices.
- Produces six copyable outputs:
  - `GPT Prompt`
  - `Grok/Z-Image Prompt`
  - `AI Prompt`
  - `Headshot Prompt`
  - `Four-View Prompt`
  - `Full-Body Reference Prompt`
- Saved Cards supports PAGE2 six-output cards and PAGE1 imported character-card selection snapshots.

Facial identity optimization (2026-07-11):

- All 33 formal cards now expose `facialGeometry`, `eyeSignature`, `noseSignature`, `mouthSignature`, `skinSignature`, `makeup`, `body`, and four compact `distinctiveFeatures` anchors.
- `identityAndBody` remains verbatim as a compatibility field for existing Saved Cards and legacy prompt consumers; new full renderers use the structured identity fields instead of repeating the legacy paragraph, and `face`, `skin`, and `makeup` no longer mirror one mixed string.
- PAGE1 Gpt / full-body prompts render facial fields as separate labeled blocks. PAGE1 compact AI and every PAGE2 copy output retain all four permanent identity anchors, even when users switch hair, clothes, or makeup.
- Eleanor's horns, red eyes, bilateral facial markings, forehead sigil, and arcane tattoos are explicit permanent anchors.
- The high-similarity checks preserve Jiwoo/Koto (heart-oval wide-set eyes vs balanced oval shallow-lid eyes), Yuna/Chihiro (short rounded chin vs longer oval-heart/slightly close-set eyes), Sakura/Lily, Yuri/Hina, Olivia/Mei, Bora/Seulgi, Grace/Soyeon, Kaori/Olivia, and Miku/Nana contrasts.
- The formal maintenance specification and source-image matrix live in [`specs/character-card-facial-identity.md`](specs/character-card-facial-identity.md).

Validation for the facial identity optimization:

- Frontend `npm test`: 407 passed.
- Frontend `npm run lint` and `npm run build`: passed.
- Functions `npm test`: 30 passed; Functions `npm run lint`: passed.
- `python3 scripts/sync_to_json.py --check` and `python3 -m unittest discover -s scripts/tests`: passed.
- `python3 scripts/check_public_assets.py` covers all 33 formal cards using manifest-backed AVIF deployment previews; full-resolution source images remain outside the deployment public directory.
- Deterministic audit `node scripts/validate_prompt_logic.mjs 200 facial-identity-audit`: 9 existing wardrobe-combination heuristic findings; no facial-identity finding.

Character-card authoring locations:

- Full-resolution source images and alternate reference views: `/Users/cooperfu/Projects/Virtual_Photography_Studio/source-assets/character-cards/<lowercase-name>/`
- Deployment preview: `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/public/character-cards/<lowercase-name>/<number>_<Name>_00.avif`
- Preview manifest: `/Users/cooperfu/Projects/Virtual_Photography_Studio/knowledge_base/character_reference_manifest.json`
- Identity, face, body, hair, outfit, and reference metadata: `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/engine/characterProfiles.js`
- PAGE2 hair compatibility and removable wardrobe layers: `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/characterCardLab.js`

### PAGE3 World Scene

PAGE3 is separate from PAGE1 and PAGE2. It builds scene / world / environment prompts and has its own prompt preview and a compact DLL PIC Pro row. See [scene builder v1](specs/scene-builder-v1.md) for the layout, the four optional profile fields and which choices are not written.

### SUNO

SUNO has been removed from the active app navigation / workspace flow. The user plans a separate music prompt tool.

The unreachable SUNO workspace, prompt builder, tests, and CSS were removed on 2026-07-10. Historical saved cards remain plain stored prompt records and do not require the SUNO builder at runtime. Do not re-add SUNO to active navigation unless explicitly requested.

## DLL PIC Pro

DLL PIC Pro is a local UI wrapper for direct image generation from current prompt outputs.

Main files:

- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/components/DllPicProPanel.jsx`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/dllPicProClient.js`

Generation panel behavior:

- PAGE1 / PAGE2 / PAGE3 include `DllPicProPanel`.
- API key and selected model are stored in localStorage:
  - `dll_pic_pro_api_key`
  - `dll_pic_pro_model`
- PAGE1 prompt sources:
  - `Gpt` from `previewPrompt.grokPrompt`
  - `Grok/Z-Image` from `previewPrompt.zImagePrompt`
  - `AI Prompt` from `previewPrompt.midjourneyPrompt`
  - `全身角色照` from `previewPrompt.extraPrompts` id `full-body-character`, fixed to `9:16`
- PAGE1 default source is `Gpt`.
- PAGE2 prompt sources are the six Character Card Lab outputs.
- PAGE3 generates from the prompt currently on screen (`brief` arrangement); it opens on `Scene Prompt`.
- Supported aspect ratios:
  - `16:9`, `9:16`, `1:1`, `4:3`, `3:4`
- Generation count can be 1 to 4 images.
- Current connected generation providers:
  - `Google Gemini`: `gemini-2.5-flash-image`
  - `Google Gemini (實驗)`: `gemini-3.1-flash-image-preview`
  - `xAI Grok` is listed but has no generation model connected yet.
- Returned inline image data is previewed as data URLs and can be downloaded as `dll_pic_pro_{timestamp}_{index}.png`.

## Current PAGE1 Control Rules

### Subject Routing

- `subjectCount` controls normal subject count:
  - `1`
  - `2`
- Legacy saved cards / imports with `subjectCount: "reference"` are normalized to `subjectCount: "1"`.
- Special characters are controlled by `specialSubjectId`, not `subjectCount`.
- Current special subjects include:
  - `黑骷髏`
  - `白骷髏`
  - `日本戰國武士`
  - `歐洲騎士`
  - `女性人形機器人`
- PAGE1 no longer has an `上傳人物` subject-count mode or reference-guidance prompt line.

### Prompt Pipeline

- `buildStructuredPromptSections()` creates one ordered prompt-section model with both `sections` and `valuesByLabel` views.
- `renderGptPrompt()` creates the current full-fidelity `Gpt` output.
- `renderZImagePrompt()` creates the natural `Grok/Z-Image` output.
- `renderAiPrompt()` creates the compact `AI` output.
- `日本戰國武士` 的 MJ subject 目前使用 `mjPromptByBucket` 依構圖裁切投影；Gpt／Grok-Z 仍使用完整 `en`，而 `midjourneyPrompt` 與 `MJ 胸上特寫照` 使用精簡且裁切相容的甲冑錨點。
- `歐洲騎士` 與黑／白骷髏的 MJ subject 也使用 `mjPromptByBucket` 依構圖裁切投影；Gpt／Grok-Z 仍使用完整 `en`，MJ 只保留目前畫面可見的板甲或骨架結構與材質錨點。
- `renderFullBodyCharacterPrompt()` creates the single-subject full-body character reference output.
- `renderFixedFramingDerivedPrompt()` creates the single-subject facial-closeup and chest-up structured outputs from the shared derived model.
- `buildPrompts()` preserves the three historical fields:
  - `midjourneyPrompt`
  - `grokPrompt`
  - `zImagePrompt`
  - It also returns `facialCloseupPortraitPrompt`, `chestUpPortraitPrompt`, and `fullBodyCharacterPrompt`, which `generateSinglePrompt()` stores under their historical or approved `extraPrompts` IDs when available.

Runtime rules:

- The default database catalog, flattened lookup lists, and lock controls are compiled once and deeply frozen.
- A non-empty custom library is compiled per request so local overlay edits are immediately reflected.
- `generatePrompts()` accepts `runtimeOptions.random`; production defaults to `Math.random`, while tests and audits can inject `createSeededRandom(seed)`.
- Selection snapshots are created from `LOCK_DEFINITIONS`, retain schema order, fill declared defaults, and ignore undeclared fields.
- Prompt renderer labels are internal integration keys. Renaming a section label can affect all three renderers and requires prompt-pipeline tests.

Batch random / clear actions are capability-aware:

- Global and section random actions preserve subjectCount, do not auto-enable special subjects, character cards, fixed-composition sets, or image-type takeover, and reset those controls to explicit defaults.
- Single-subject Pose Composer randomizes the six structural composer locks so the engine can resolve one compatible pose bundle; `poseOrientationId` only resolves for the lying base and otherwise remains `none`. It must not leave only expression randomized while the pose fields stay 全無.
- `posePropId` remains independent from those six structural locks. Batch random preserves its current value; an active prop takes over and clears the hand layer, while manual prop `隨機` resolves after the six-layer sequence.
- Clear actions remove only fields with an explicit 全無 option. Required controls keep their declared defaultValue.
- PAGE1 button labels and tooltips are part of this compatibility contract. See specs/page1-random-none-control-contract.md.

Current duo prompt output contract:

- Duo `Gpt` is role-ordered and sectioned:
  - `Image Type`
  - `Composition`
  - `Subject` containing the base subject sentence, then `Woman 1` and `Woman 2` role blocks
  - `Shared Expression`
  - `Pose and Composition`
  - `Scene`
  - `Lighting`
  - `Camera Look`
  - The legacy `multi-cut sequence n=2` line is not appended to newly generated GPT output
- Duo `Gpt` should describe Woman 1 completely before Woman 2, including body, face, hair, hair color, wardrobe, and role-bound accessories where available.
- Duo `Gpt` should keep `Shared Expression` separate from each woman's identity / wardrobe block.
- Duo `Grok/Z-Image` uses the same broad section order but is more compact:
  - `Image Type`
  - `Subject`
  - `Woman 1`
  - `Woman 2`
  - `Shared Expression`
  - `Pose and Composition`
  - `Scene`
  - `Lighting`
  - `Camera Look`
- Duo `AI` uses an even shorter labeled format:
  - opening sentence
  - `Woman 1`
  - `Woman 2`
  - `Pose`
  - `Scene`
  - `Lighting`
  - `Camera Look`

Shared composition opening (implemented 2026-07-12):

- All three primary outputs can begin with the same short image-type sentence, followed by the same compact composition line and then the model-specific subject line.
- The composition line combines framing, camera height/pitch, and orbit, for example `Chest-up portrait, eye-level view, front-left three-quarter view`.
- Long framing / angle / orbit descriptions are removed from later camera sections to avoid dilution and duplicate instructions.
- Page 1 orbit controls display `正面`、`左前`、`左側`、`左後`、`背面`、`右後`、`右側`、`右前`; legacy numeric IDs remain unchanged internally.
- Duo `AI` may compress details, but must keep core wardrobe, pose/action scenario, scene, lighting, and camera look represented.
- When no explicit garment color is selected, do not inject fallback phrases such as `dominant fabric color controlled by the outfit color selection`.
- Duo public outputs should not include wardrobe guard text such as `coordinated but clearly distinct outfits, avoid identical garment colors...`; color / garment differentiation should happen during wardrobe resolution and random composition instead.

### Pose / Action / Pose Composer

Existing controls remain:

- `poseId`
  - Legacy compatibility field only.
  - PAGE1 no longer exposes it in B 神情姿態.
  - Restore / normalize migrates old `poseId` selections into Pose Composer locks and clears `poseId`.
- `specialActionId`
  - Legacy hidden control after the special-action-to-Pose-Composer migration.
  - PAGE1 no longer exposes it as an independent B 神情姿態 field.
  - Existing saved cards / restore data are migrated into Pose Composer locks where possible.

New Pose Composer controls:

- `poseBaseId`
- `poseOrientationId`
- `poseArrangementId`
- `poseHandId`
- `posePropId`
- `poseHeadId`
- `poseAnchorId`
- Duo-only controls:
  - `duoPoseId`
  - `duoPoseBaseId`
  - `duoExpressionId`

Rules:

- Pose Composer is single-subject only.
- Duo mode ignores Pose Composer and uses `duoPoseId` / `duoPoseBaseId` / `duoExpressionId`.
- PAGE1 `B 神情姿態` has two mutually exclusive panels:
  - `單人設置`: `expressionId`, `poseBaseId`, `poseOrientationId`, `poseArrangementId`, `poseHandId`, `posePropId`, `poseHeadId`, `poseAnchorId`
  - `雙人設置`: `duoPoseId`, `duoPoseBaseId`, `duoExpressionId`
- `單人設置` is enabled for `subjectCount === "1"` and disabled for duo mode; `雙人設置` is enabled for `subjectCount === "2"` and disabled for single mode.
- Legacy social shooting actions are migrated into Pose Composer hand poses.
- Legacy hand-stored prop actions migrate into `posePropId`; an active V1 prop clears `poseHandId`, and the merged lipstick option lets the image model choose a clean or slightly smudged finish.
- Engine priority: if Pose Composer resolves, it outputs instead of old `poseId`; legacy `poseId` and `specialActionId` restores are normalized into Pose Composer locks and cleared.
- Scene-object compatibility checking for Pose Composer is intentionally not implemented yet. Camera orbit, camera angle, and crop compatibility for random Pose Composer combinations are implemented separately in the shared resolver.
- `Pose Modifier` is intentionally not implemented yet.
- `poseArrangementId`, `poseHandId`, and `poseHeadId` use the visible option name `任意` (legacy option IDs remain unchanged). `任意` means the group supplies no fixed description and lets the model choose a casual, relaxed, natural result from the selected base pose, wardrobe, camera, and scene; it is not random selection.
- The current public standing arrangement catalog contains nine options: `自然站姿`, `單腳重心`, `骨盆後推曲線站姿`, `向鏡頭探身站姿`, `交叉腿站姿`, `側身窄站姿`, `單腳屈膝抬腿站姿`, `併腿微屈站姿`, and `開腿偏重心站姿`. Eight legacy standing IDs are hidden/non-random but remain restorable; see [standing catalog v1](specs/standing-catalog-v1.md).
- Standing descriptions use positive visual noun phrases. Pelvis-back curve no longer requires one-leg weight and has a medium-waist upper-body projection; forward lean now clearly approaches the camera. New lower-body variants have crop-safe projections. Both chest renderers retain their existing mechanism, and all eight deprecated standing sources remain unchanged.
- The standing-specific Pose Composer matrix keeps those nine arrangements. Standing hand options exclude `雙手抱膝`; standing head options exclude support-surface, low-rim, and near-lens technical directions; wardrobe and eyewear hand actions remain conditional on the selected garment or eyewear role. The generic `自然受支撐` anchor remains restorable but is hidden from the normal standing picker and standing random pool because standing already has ordinary ground support; explicit legacy or restored locks still render. Standing uses the concrete vertical-surface, hip-edge, and scene-gated water/bathtub anchors as its primary contact/support choices.
- The ten public sitting arrangements now carry explicit crop projection metadata. Upper-body arrangements (`自然坐姿`, `微微前傾`, `隨性癱坐`, `開闊自信坐姿`) keep full/cowboy text and use dedicated upper-body fragments for chest-up/medium crops; lower-body arrangements remain visible in full/cowboy crops and are explicitly omitted from chest-up/medium crops. `雙手後撐`, `單腿放鬆`, and `坐姿身體前傾` remain restorable but are hidden from the UI and random pool as overlapping legacy options. The former `抱膝坐姿` keeps its `sitting-hug-knees` ID for compatibility but is publicly labeled `雙腿屈起` and describes only the bent-leg geometry. Sitting projection no longer depends on the engine's historical hardcoded arrangement fallback.
- The first sitting-specific Pose Composer matrix keeps all ten public arrangements. Sitting hides the three technical head directions (`頭部貼近支撐面`, `近鏡頭偏轉頭部`, `頭靠近邊緣支撐`) from the normal picker and random pool; they remain explicitly restorable. `雙手抱膝` stays independent in the picker, but sitting random hand resolution only permits it with `雙腿屈起` or `單腿屈起坐姿`. Sitting hides the generic `自然受支撐` anchor from the normal picker and random pool in favor of concrete seat, raised-edge, ground, soft-surface, and vertical-surface relationships. `坐在單人雕花絨布椅` remains explicitly selectable but is excluded from sitting random anchors. Explicit locks and restored legacy values still render unchanged.
- The first kneeling-specific structural matrix keeps eight public arrangements: `跪坐`, `分腿跪坐`, `前傾跪姿`, `四足跪姿`, `跪姿側身`, `直立端正跪姿`, `側坐跪姿`, and `單膝前跨跪姿`. The former `單膝跪地` and `跪姿微後仰` IDs remain in the catalog as hidden, non-random legacy options. Kneeling adds two base-scoped hand actions, `雙掌撐地` and `雙肘撐地`; their random pool is limited to `四足跪姿`, and random hands for `四足跪姿` are restricted to those two support actions. `雙手抱膝` remains independently selectable but is only random-eligible for `跪坐`, `分腿跪坐`, and `側坐跪姿`. Kneeling crop projection is now explicit for all eight composition buckets: `前傾跪姿`, `四足跪姿`, `跪姿側身`, and `直立端正跪姿` retain crop-safe upper-body fragments in chest-up／medium crops, while `跪坐`, `分腿跪坐`, `側坐跪姿`, and `單膝前跨跪姿` omit lower-body geometry until cowboy／full-body crops. Ground-only kneeling hand support is omitted from chest-up／medium crops and restored at cowboy／full-body. The eight public arrangements now use direct visual noun phrases for full-body English, with article-compatible upper-body fragments for cropped projections; they omit `arrangement` and internal control language. Explicit locks and restored legacy values still render unchanged.
- Retired Pose Composer head options (`越肩回望`, `側臉轉向畫面外`, `下巴靠近肩線`) and retired kneeling/sitting arrangements (`雙手後撐`, `瑜伽小狗式交叉手托下巴`, `手肘支撐跪姿`) remain in the option catalog for explicit restore but are hidden from the picker and random pool. The water anchors `在水中`, `靠在水邊支撐`, and `浴缸` are scene-gated and appear in the picker only after a compatible water location is selected.
- Squatting now has seven active arrangement categories: `自然蹲姿`, `單膝抬起不對稱蹲姿`, `側身蹲姿` (下半身維持蹲姿、上半身轉向鏡頭), `低蹲單腿前伸`, `身體前傾蹲姿`, `雙膝合併半蹲`, and `寬膝深蹲／流氓蹲姿`. The seven redundant/specialized former IDs remain hidden with `uiHidden: true` and `randomEligible: false` so Saved Cards, imports, and explicit restores remain compatible. All active arrangements retain explicit crop metadata: `自然蹲姿` and `身體前傾蹲姿` use authored upper-body fragments for chest-up/medium crops; lower-body arrangements omit chest-up/medium geometry, and `雙膝合併半蹲` uses a dedicated cowboy fragment. Full-body, unconstrained, and fixed-composition outputs retain the complete source pose. `雙手抱膝` is now an independent lower-body hand action rather than an arrangement-bound squat; old `手扶膝蓋蹲姿` restores to `自然蹲姿` plus that hand action. Active squat English now uses direct visual noun phrases without `arrangement`: every public squat includes grounded foot contact, both heels down, and hips held low over the feet; the one-leg-forward variant adapts that grounding to its extended/folded leg geometry, side squat keeps the hips and legs low while turning the torso toward camera, forward-leg and knee-together variants state their leg geometry, and gangster squat states wide planted feet with outward knees. The natural and forward-lean upper-crop fragments remain upper-body-only, while the cowboy knee-together projection uses a shortened half-squat phrase. Squatting also has six dedicated lower-body hand actions (`雙手向前伸展`, `雙手自然放在兩腿外側`, `單手托腮一手扶膝`, `單手碰嘴角一手自然下垂`, `單手在臉旁比 V`, `雙手托腮扶臉`); they are visible and random-eligible only for the squatting base, omitted from chest-up projection, and face-dependent actions are excluded from rear-view random contexts. `雙手向前伸展` now places both elbows firmly on the knees to support part of the forward-leaning upper-body weight, extends the forearms forward and downward beyond the knees, and leaves the wrists and hands hanging naturally with relaxed fingers; it no longer pulls both hands together in front of the knees. Deprecated squat English remains unchanged for legacy restore compatibility.
- `隨機` never resolves to `任意`; base, arrangement, hand, prop, and head random resolve to concrete options, while anchor random alone may resolve to `全無`. `全無` contributes no text.
- Lying structure has been formalized as a primary `poseOrientationId` (`仰躺`, `側躺`, `趴臥`) plus an independent `poseArrangementId` body/leg layer (`自然伸展`, `雙腿屈起`, `身體微蜷`, `上半身半躺`, `上半身撐起`, `下半身側轉・雙腿交疊`, `下半身側轉・雙腿分開`, `單腿交疊伸展`, `雙腿屈起交疊`). Orientation is not tied to bird's-eye framing. The four added lower-body variations are supine-only; lower-body variations omit chest-up/medium geometry, while upper-body variations use explicit crop fragments and full/fixed/unconstrained outputs preserve the complete orientation-plus-variation canonical pose. `身體微蜷` now denotes a deep compact curl with knees near the chest and a rounded spine. Former lying-specific arrangement IDs remain hidden and non-random but restorable for compatibility.
- Supine (`仰躺`) is now a surface-led exception: PAGE1 disables and displays `全無` for `sceneAttributeId`, `locationId`, fixed-composition fields, PAGE3 world-scene architecture, and Z-Image visible text while leaving lighting controls available. Prompt and selection/export state resolve those fields to `none`, but public Gpt/Z-Image/AI text omits `none`, `全無`, and internal scene-control language. The dedicated supine support anchors (bed, tatami, floor, dry bathtub, sofa, grass, concrete, fine white beach sand, clear shallow sea surface, plus water anchors) own the main sentence and may add one compact lived-in environment detail; the tatami, concrete, sand, and sea surfaces use their dedicated natural environmental cues. Switching back to another posture restores the previous scene/fixed-composition values in the active PAGE1 session. Side-lying and prone behavior remains scene-aware and keeps the existing full scene flow.
- Random Pose Composer resolution uses `webapp/src/lib/engine/poseComposerCompatibility.js` (version 6): upper crops prefer standing/sitting bases; cowboy crops exclude lying; front-view random body arrangements exclude side/rear-facing variants and rear-view random pools exclude the front-facing `寬膝深蹲／流氓蹲姿` and `雙膝合併半蹲`; random head directions avoid a camera-facing head on a side/rear body or an aerial face-visibility conflict; random face props avoid rear-view contact. Public hand and head options now also support base-scoped visibility/random rules in addition to crop visibility metadata, wardrobe-role requirements, and face/orbit constraints; the standing matrix excludes its incompatible knee-hug and support-specific directions, and the generic standing support anchor is not sampled. The six squat-only hand actions use the same base-scoped random filtering and omit chest-up projection.
- These compatibility predicates filter random pools only. Explicit base, arrangement, hand, prop, or head locks remain visible even when the user intentionally chooses a contradictory combination.
- The shared canonical pose sentence orders concrete head text, active prop text (otherwise concrete hand text), then the pose result. If arrangement, hand, or head is `任意`, the natural qualifier is appended once only. A concrete arrangement uses its concrete pose name; an `任意` arrangement falls back to the base pose name.
- Concrete posture results use grammar-aware indefinite articles, and option English must remain a predicate-compatible noun/action phrase rather than renderer instructions or negative control language.
- Support/contact (`poseAnchorId`) is part of the pose result, for example `... presents a wide-knee kneeling pose leaning against a high-back chair.`
- New anchor authoring is relationship-first and code-defined in `webapp/src/lib/engine/poseComposerOptions.js`. Deprecated scene-bound anchors stay restorable but do not appear in the normal picker or random pool.
- When Pose Composer is active, GPT, Grok/Z-Image, and AI all reuse the exact same canonical pose text. Model-specific renderers may change only the surrounding section label or paragraph layout; they must not compress or rewrite pose semantics.

Duo rules:

- `duoPoseId` is the current `雙人動作情境` control.
- `duoPoseBaseId` is the current `雙人姿態基底` control.
- `duoExpressionId` is the current shared `雙人互動神情` control; single-subject `expressionId` is the pure `表情` control and does not specify gaze direction.
- Legacy `duoInteractionId` / separated A-B expression controls are hidden / migrated and should not be reintroduced.
- Duo action scenario language should usually be one simple natural sentence that lets the image model decide exact contact, crop, hand placement, and movement.
- Natural duo crops, partial occlusion, incomplete full-body visibility, and model-decided body language are acceptable when the selected scenario implies them.

### Wardrobe Priority

- `specialOutfitId` / duo special outfit controls produce complete looks and take priority over normal wardrobe pieces.
- Outfit presets / dresses remain explicit and can layer with outerwear.
- AI and Grok/Z-Image must preserve clothing details; do not over-compress wardrobe.
- Accessories such as eyewear, earrings, and neck accessories are generally bound into the subject/person description rather than emitted as separate prompt lines.
- Duo wardrobe is resolved per role. Random A/B clothing and palette choices should avoid unintentional identical garments or same-color collisions where possible, while still respecting explicit user locks.
- Duo role wardrobe text should end as clean sentences and should not expose internal fallback or guard phrases.

### Close-Up Mode

- Close-up framing can disable or clear controls that cannot be visible.
- Chest-up framing has special allowances for upper-body wardrobe.
- Face-only close-up currently omits hidden wardrobe text instead of injecting a default strap-dress fallback. This applies to `AI` as well as `Gpt` and `Grok/Z-Image`.
- Do not re-enable all wardrobe fields in tight close-up without checking existing close-up rules and tests.

## Key Files

Core prompt engine:

- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/engine.js`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/engineRandom.js`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/engine/runtimeCache.js`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/engine/promptModel.js`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/engine/selectionSchema.js`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/engine/characterProfiles.js`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/engine/duoOptions.js`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/engine/fixedCompositionOptions.js`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/engine/poseComposerOptions.js`

Engine architecture reference:

- `/Users/cooperfu/Projects/Virtual_Photography_Studio/Docs/specs/engine-architecture.md`

PAGE1 app state and control filtering:

- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/App.jsx`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/components/Page1Workspace.jsx`

Shared PAGE UI / prompt display:

- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/components/PromptCard.jsx`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/components/PromptPreviewCard.jsx`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/components/Page2Workspace.jsx`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/components/DllPicProPanel.jsx`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/dllPicProClient.js`

PAGE1 helpers:

- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/page1SectionRandom.js`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/lib/page1WorkspaceSummary.js`

Knowledge base:

- `/Users/cooperfu/Projects/Virtual_Photography_Studio/knowledge_base`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/knowledge_base/wardrobe_reference_manifest.json`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/knowledge_base/catalog/index.json`（正式分類 JSON 順序；含 schema／registry／field mapping）
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/source-assets`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/webapp/src/data/database.json`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/scripts/sync_to_json.py`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/scripts/build_image_previews.py`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/scripts/check_public_assets.py`

Authoring guides:

- `/Users/cooperfu/Projects/Virtual_Photography_Studio/Docs/specs/character-section-a-authoring-guide.md`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/Docs/specs/page1-single-prompt-compression-guide.md`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/Docs/specs/wardrobe-section-b-authoring-guide.md`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/Docs/specs/scene-section-c-authoring-guide.md`
- `/Users/cooperfu/Projects/Virtual_Photography_Studio/Docs/specs/photography-section-d-authoring-guide.md`

## Important Tests

- `enginePromptPipeline.test.js`
- `enginePoseComposer.test.js`
- `engineExpressionPoseCleanup.test.js`
- `engineSpecialSubjects.test.js`
- `engineWardrobeControls.test.js`
- `engineGrokScenePriority.test.js`
- `engineZImageWardrobeLanguage.test.js`
- `engineCharacterCardVariant.test.js`
- `characterCardLab.test.js`
- `engineLightingCompatibility.test.js`
- `engineRandom.test.js`
- `engine/runtimeCache.test.js`
- `engine/promptModel.test.js`
- `engine/selectionSchema.test.js`
- `page1SectionRandom.test.js`
- `page1WorkspaceSummary.test.js`

Prefer targeted tests first, then full `npm test`.

## Engine Optimization Status

Completed on 2026-07-10:

- Cached and deeply froze the default compiled runtime instead of rebuilding the complete catalog and controls for every prompt request.
- Added injected seeded randomness without changing the default production behavior.
- Introduced a shared prompt-section model and explicit Gpt, Grok/Z-Image, and AI renderer boundaries.
- Centralized selection snapshot construction around the lock schema.
- Moved large static character, duo, fixed-composition, and Pose Composer option sets into focused modules.
- Removed redundant PAGE1 calls that recomputed wardrobe lock/control information.
- Split the production output into application, prompt-engine, prompt-catalog, and Firebase chunks.

Completed on 2026-07-12:

- Added the shared compact composition opening to Gpt, Grok/Z-Image, and AI renderers.
- Removed duplicated long framing / angle / orbit clauses from the main Gpt and Z-Image camera sections.
- Applied AI visibility filtering so chest-up prompts omit hidden pants, legwear, and shoes while preserving upper garments.
- Added regression coverage for shared composition text and short orbit labels.

Local development measurements from 2026-07-10 on arm64, Node `v22.22.3`, npm `10.9.8`:

- `getLockControls()`: approximately `23.75 ms/op` before and below `0.001 ms/op` after warm-cache reuse.
- `generatePrompts(1)`: approximately `98.68 ms` before and `2.98 ms` after.
- `generatePrompts(10)`: approximately `928.6 ms` before and `29.95 ms` after.
- Frontend test duration: approximately `29.0 s` before and `3.23 s` after.

These numbers are dated development measurements, not performance guarantees. Compare future measurements on the same machine, Node version, data set, command, and warm/cold-cache conditions.

Remaining engine work should be incremental:

- `buildCharacter()` and `buildWardrobe()` remain high-coupling orchestration areas inside `engine.js`.
- Legacy saved-card and lock migration logic remains in the compatibility boundary.
- Extract either area only with seeded regression fixtures and existing public-output field mappings preserved.
- Do not cache arbitrary custom-library overlays without an explicit invalidation or versioning strategy.

## Architecture Hardening Status

Completed on 2026-07-10:

- Removed stale Git metadata and generated `dist` conflict copies created by synced-directory filename duplication. The repository now has one valid index and one `main` ref.
- Expanded GitHub Actions into pull-request and `main` quality gates for frontend tests/lint, Functions tests/lint, and pull-request build validation before production deployment.
- Added a version-controlled root `firestore.rules` file and connected it through `firebase.json`.
- Hardened the image download proxy against private-network targets, private-address DNS resolution, and unsafe redirect chains; each redirect target is revalidated and redirects are capped.
- Added conservative `maxInstances: 2` limits to public callable generation/download Functions to reduce accidental scaling exposure.
- Removed unreachable SUNO runtime/test/CSS files, the unused Image Analyzer panel/CSS, and the remaining Vite starter assets.
- Migrated the legacy read-only Feed collection into Favorites with ID de-duplication and success-gated removal of `vps.prompts` / `vps.viewMode`; Saved Cards now maintains one collection and one persistence path.
- Reduced `App.jsx` from 1,932 to 546 lines by extracting Saved Cards codec/local repository/cloud mutation sync, browser storage, PAGE1 workspace state, and PAGE3 card construction into feature modules.
- Moved PAGE1 navigation schema, control selectors, and lock transitions into tested feature modules; `Page1Workspace.jsx` is now 1,184 lines and receives three grouped contracts instead of 24 independent props.
- Lazy-loaded all five workspaces and the Saved Cards ZIP implementation. CSS is split into base, PAGE1, PAGE2 character-card, Saved Cards, shared lab, and generation-preview assets.
- Added `functions/shared/imageProviderContract.json`; web proxy clients and Firebase Functions now share model keys, aspect ratios, resolution support, count bounds, prompt limits, and response-envelope normalization while keeping the contract inside the Firebase deployment source.
- Expanded PAGE1 reroll exclusion from pose and primary outfit choices to the main unlocked aspect-ratio, scene, style, camera, lighting, imaging, and character dimensions. Explicit locks remain unchanged, and a previous choice is reused only when no compatible alternative exists.
- Replaced positional wardrobe image `zip()` matching and inherited database metadata with explicit versioned manifests. Missing, duplicate, unexpected, or stale inputs now fail; `--check` is read-only and runs in CI.
- Moved 203 MiB of original reference images to `source-assets/` and generated 178 640px AVIF previews for deployment. `webapp/public` is about 2.5 MiB, and CI enforces a 15 MiB total / 512 KiB per-file budget.

Remaining security follow-up:

- Firebase App Check is not enforced yet. The frontend does not currently initialize an App Check provider or provide a production site key, so enabling enforcement now would break legitimate calls. Add the client provider and deployment secret first, verify production traffic, then enable enforcement on callable Functions.
- Keep the repository outside folders managed by desktop sync software when practical. The stale conflict copies are gone, but relocation is an environment-level preventive action and was not performed automatically.

## Paused Ideas

- Style prefix control for oil painting / watercolor / animation / 3D is paused.
  - It worked in GPT Image and Nano Banana.
  - It failed in Grok.
  - Do not implement until the user asks to revisit model-specific style handling.
- Pose Modifier is paused.
  - First verify base + arrangement + hand + anchor generation quality.
- Pose Composer scene-object compatibility is paused.
  - Camera orbit, angle, and crop compatibility is active for random combinations; location/object compatibility remains free combination for now.

## Best Next Work

- Character Card Lab UIUX polish and the first 17-card catalog are implemented.
  - Real-generation test the seven new profiles across Gpt, Grok/Z-Image, and AI before tuning descriptions from observed model drift.
  - Pay special attention to Eleanor's permanent horns/markings, Olivia's removable cap and exposed base hair, Jiwoo's white streak placement, and the visual separation between Chihiro, Koto, and Mei.
  - Continue future built-in cards through the source/preview/manifest/profile/layer workflow documented above.
- UIUX discussion process for future sessions:
  - Discuss wireframe direction before implementation.
  - Use low-fidelity generated wireframes when useful to align layout imagination.
  - Record decisions as current-state vs planned-next-work so future sessions do not confuse sketches with implemented behavior.
- Real-generation test Pose Composer with fixed combinations and random compatible bundles across Gpt, Grok/Z-Image, and AI before expanding the database.
- Follow up separately on the pre-existing PAGE1 mobile E-editor grid min-content overflow; it is independent of Pose Composer prompt resolution and should be handled as a focused frontend layout change.
- Expand Pose Composer options in batches only after stable results:
  - standing / sitting first
  - kneeling next; squatting catalog simplification follows the completed projection structure
  - modifiers last
- Continue database additions through the relevant authoring guide first.
- For PAGE1 single-subject prompt wording, use `Docs/specs/page1-single-prompt-compression-guide.md`. Gpt is now full-fidelity; Grok/Z-Image and AI are the compact outputs.
- Keep prompt-output changes backed by tests because naming and source-field history are easy to confuse.
