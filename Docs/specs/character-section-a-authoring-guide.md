# A 人物設定新增與維護規格

## 2026-12-13　人物、轉頭與服裝

角色卡的服裝文字由 [B3](b3-maintenance-ownership-v1.md) 維護。回眸可使鼻唇飾重新可見，衣領、前襟與腰帶仍各依原本身體部位判斷。檢查 [對應表](../../webapp/src/lib/engine/characterWardrobeView.js) 與 [服裝案例](prompt-engine-wardrobe-v2.md)，不得把角色穿搭的短句寫回永久身分或修改使用者覆寫。獨立體態依 [現行輸出表](gpt-standalone-body-omission-v1.md) 辨別主 GPT、胸上、全身、Z 與主 MJ。

## 現行入口：人物／指定動作／角色卡（2026-11-01）

先讀 [新 session 導引](../session_onboarding.md)與 [Catalog 操作](../../knowledge_base/catalog/README.md)，確認實際 main／未提交內容，再讀本領域專屬規格。一般人物目錄維護 catalog/Character；現行完整動作維護 specifiedActions.js，手勢／視線／拍攝方式查 gazeGesture.js，頭部查 headPosture.js。角色身份與專屬穿搭依 [B3 責任表](b3-maintenance-ownership-v1.md) 分工。新姿勢先讀 [神情姿態 v2](expression-pose-v2.md)、[現行 UI](pose-ui-v2.md)及 [C3 護欄](c3-pose-description-visibility-v1.md)，不以舊 Pose Composer 矩陣作公開新增入口。

下方日期補記及明示「歷史」的區塊保留當時數量、排程及驗收範圍；A～E、Phase 4 與 C 類本輪已結案，不能把舊「未開始／另批」當成新待辦。現行效力由 current_project_state 與專屬規格承接；獨立體態省略的全身例外、已移除的 MJ 胸上輸出及後續胸上同狀態契約，以 root AGENTS 與各現行專屬規格為準，不套用舊日期的六輸出敘述。指南檔名的分區字母為歷史領域命名，新增時依實際 UI 和來源判定。

## 歷史日期補記與適用邊界

2026-10-28 Phase 4 A7：PAGE1 角色卡攝影方向採經審查的公開投影，移除卡片建議地點、時段與光源，保留攝影表現、身份及材質。33 張中 21 張投影、12 張保留；`characterProfiles.js` 的 en／profile／相容原件不改。綁定 ID＋完整來源，未知或已編輯原句保持；舊卡原文及凍結全身來源不改寫。實際使用該段的 GPT／胸上／Nano 更新，Z／MJ／全身原本省略該段的契約保持。詳見 [A7 規格](phase4-a7-character-direction-v1.md)。

2026-10-25 E 舊映射來源規則：已授權集中 22 張映射表與 2 個舊分類常數，來源為 `knowledge_base/catalog/legacy_mappings.json`，同步生成 `webapp/src/data/legacyMappings.json`。engine 保留 5 處載入時 `.map()`、`new Map()`、slugify、匹配順序及靜默找不到的退路；renderer 文字仍在原位。分類／文字目標須通過 fieldKind 參照驗證，歷史 ID、別名及 first-match 不得隨意變更。永久 pre-E 基準與還原案例不重錄，流程見 [catalog 操作](../../knowledge_base/catalog/README.md)。此段取代下方 D 歷史紀錄的「E 未開始」狀態；P5b 仍未開始。

2026-10-25 D 語意來源規則：正式分類 JSON 每筆必填並審閱 `meta.semantic`，保存 tags 及該分區的 family／visibility／minVisibility／archetype 等語意欄位。更改 zh／en／desc 須註明語意是否需要變動；請以 `scripts/suggest_catalog_semantics.mjs <id>` 在副本上比較推論建議，不自動覆寫決策。既有值、鍵序、tag 順序與 null 保留；專用欄位和 source meta 仍獨立。正式資料不再靠修改 infer*Meta 生效；缺少 semantic 的歷史／自訂 library 才使用退路。新增／修改須同步 schema 與 field_mapping 並驗證，完整步驟見 [catalog 操作流程](../../knowledge_base/catalog/README.md)。本次只搬移語意，不修正既有問題，不啟動 E 或 P5b。

2026-10-11 GPT 獨立 Body Type 省略：主 GPT、GPT 胸上、全身角色照與雙人主 GPT 各人物省略獨立體態來源；成年身份、姿勢及其他有效描述保留，Z／AI／MJ 胸上仍逐字保留同一來源。Character Card body／permanent identity／legacy `identityAndBody`、資料庫、UI 與結構化選值／Saved Cards 不變，舊來源及 aliases 仍可解析。此核准例外取代下方完整保留中的 GPT 獨立體態部分；Public contract `1.52.0`，本機自動檢查與桌面／手機驗證通過，見 [GPT 獨立體態省略 v1](gpt-standalone-body-omission-v1.md)。

2026-10-11 鏡子自拍分類調整：原 `selfie-mirror-phone-visible` 移至 `posePropId`，新名稱「手持手機對鏡自拍」；ID／英文與可見手機／鏡面語意不變，維持手動限定、道具互斥與批次隨機保留。舊 `poseHandId` 可遷移回填，自拍 orbit 與 Z capture 讀有效動作；其他自拍及排除路徑不變。Public contract `1.50.0`，驗證狀態見 [鏡子自拍道具 v1](mirror-selfie-prop-v1.md)。

2026-10-03 體態目錄 v2：基本體型合併為柔和沙漏，六種體態統一精簡來源與身高／三圍。獨立 Body Type 在六組輸出逐字保留，不再依景別、衣襬或 AI 短句政策刪改；角色卡及其餘投影維持既有規則。本更新取代下方歷史普通體態規則，見 [體態目錄 v2](body-type-catalog-v2.md)。Public contract `1.35.0`、Z `1.18.0`、AI length `1.3.0`。

原指南基底日期：2026-10-11（歷史；現行入口更新於 2026-11-01）

這份文件定義 PAGE1 `A. 人物設定` 的新增、修改、合併與測試規則。後續新增五官、體態、髮型、髮色、神情、姿勢、特殊動作或特殊角色時，請先依照本規格檢查責任邊界與 prompt 寫法。

單人模式的 Gpt / Grok/Z-Image / AI 輸出規則請同時參考 [PAGE1 輸出指南](page1-single-prompt-compression-guide.md)。目前 Gpt 版採完整保留型 Prompt，體態、五官、膚質、髮型、髮色、神情、姿勢與特殊動作中的有效英文描述應完整保留；Grok/Z-Image 與 AI 才依各自模型需求壓縮。新增資料時仍需確認數值 anchor、正常狀態說明、同義詞堆疊與內部控制語言是否真的有助於生成穩定或造型鎖定。

上述完整保留原則的現行 GPT 獨立體態例外依 [GPT 獨立體態省略 v1](gpt-standalone-body-omission-v1.md)。它只改 GPT 呈現層，不改 A 區 authoring 來源，也不刪除角色卡內建 body、成年身份、canonical pose 或服裝自身的貼合描述；Z／AI／MJ 胸上仍遵守體態目錄 v2 的完整來源保留。

## Optional silence follow-up (2026-09-26)

體態與髮絲整理狀態以 append-only 方式增加「全無」，維持原選項 ID。單人與雙人 A/B 共用同一規則：只省略該欄位描述，髮型／髮色等其他選擇保留。這兩個新增 none 不參與隨機抽樣。表情的既有「無額外表情」保留原 ID 與資料來源，介面統一顯示「全無」，英文內容與個別複製均為空。角色卡的永久身份描述不受獨立體態 none 覆寫。


## 1. 核心原則

A 區只負責「人物是誰、長什麼樣、當下表情與身體狀態」。它不應該偷渡場景、環境光、鏡頭焦段、攝影風格、服裝顏色或完整穿搭，除非該選項本身就是 `特殊角色` 或 `特殊動作` 必須成立的物件。

整體人物主線維持：

- 20 歲日系或韓系女性寫真人像。
- 年輕、漂亮、真實攝影感。
- 可以有性感、成熟、可愛、冷感或偶像感，但必須由對應欄位承擔，不要塞進人物數量或每一列 prompt。

Prompt 應使用短而準的英文片語，避免堆疊同義詞。中文描述用來幫助選項理解，英文 prompt 用來控制生成結果。

> C 來源規則（2026-10-25）：下列目錄路徑依 `knowledge_base/catalog/index.json` 找到分類檔。維護永久 `id`、有序 `legacyIds` 與 `id_registry.json`；新 ID 用英文 kebab-case 並登記 active，舊 frozen 不重發／刪除。同步前設定受信任的歷史完整 SHA，執行 schema/history 與八份產生物檢查（六份 Markdown、database.json 與 legacyMappings.json）。Markdown 總覽唯讀；順序仍屬顯示／抽樣行為，不能任意重排。A 快照保持封存；核准產品變更另建有審查理由的 revision，不能重錄以消除遷移差異。完整命令及新增列 layout 要求見 [catalog 操作流程](../../knowledge_base/catalog/README.md)。

## 2. 資料來源

| 控制項 | 主要來源 | 備註 |
| --- | --- | --- |
| 人物數量 `subjectCount` | `webapp/src/lib/engine.js` 的 `SUBJECT_COUNT_OPTIONS` | 只決定 1 位、2 位，不承擔美感或性感描述；舊 `reference` lock 會轉成 1 位。 |
| 特殊角色 `specialSubjectId` | `webapp/src/lib/engine.js` 的 `SPECIAL_SUBJECT_OPTIONS` | 直接 code-defined，不走分類 JSON sync。 |
| 角色卡 `characterProfileId` | `webapp/src/lib/engine/characterProfiles.js`；穿搭共用來源 `characterWardrobeSources.js` | engine 匯入選項；PAGE2 圖層、MJ 簡稱及圖片依 B3 分工，不在 engine 複製身份或穿搭。 |
| 體態、五官、膚質、髮型、髮絲整理狀態、髮色 | `knowledge_base/catalog/Character/` | 編輯後需同步到 `webapp/src/data/database.json`。 |
| 一般表情及人物目錄、舊姿勢／特殊動作 | `knowledge_base/catalog/Character/` | 一般表情維護分類 JSON；舊 poseId／specialActionId 保留相容，不作新公開動作入口。 |
| 現行指定動作 | `webapp/src/lib/engine/specifiedActions.js` | 依 expression-pose-v2、pose-ui-v2 與 C3 維護 clauses／descriptionZh／接管、支撐與驗收狀態；UI 與隨機資格另核對。 |
| 手勢、視線、拍攝方式／頭部 | `webapp/src/lib/engine/gazeGesture.js`／`headPosture.js` | 實際 UI 與 lockTransitions 同步核對；不以舊 poseHeadId 代替 headPostureId。 |
| 舊 Pose Composer 選項及仍被引用的片段 | `webapp/src/lib/engine/poseComposerOptions.js` | 相容來源與部分現行借用文字；七欄位已退出 PAGE1，不因缺 uiHidden 就視為公開。 |
| 相容舊選項 | `knowledge_base/catalog/legacy_mappings.json`、engine 解析與 `features/page1/retiredPoseLocks.js` | 映射資料與還原行為分開；保留現行退役鎖政策，不藉新增內容重開 J12／P5b。 |

JSON 正式來源同步流程（先設定已審查的 `REGISTRY_BASE_COMMIT`）：

```bash
python3 scripts/sync_to_json.py
```

特殊角色與人物數量仍由 `engine.js` 提供；角色身份維護 `engine/characterProfiles.js`，專屬穿搭維護 `engine/characterWardrobeSources.js`，PAGE2 圖層在 `characterCardLab.js`。這些 code-defined 來源不由 catalog sync 產生，仍須依 [B3 維護責任](b3-maintenance-ownership-v1.md) 更新相容及輸出測試。角色卡新增或修改時，除原本 `en` 描述外，GPT 版應補 `profile` 分組資料，並依 [PAGE1 輸出指南](page1-single-prompt-compression-guide.md) 的角色卡 GPT 分組規範檢查 `Identity and body`、`Hair`、`Outfit`、`Accessories` 的邊界。

## 3. Prompt 寫法總則

英文 prompt 建議格式：

```text
core identity phrase, 1-3 concrete visual traits, restrained style or realism cue
```

描述應該：

- 使用正向描述，例如 `live-action photographic realism`、`realistic dyed hair texture`。
- 使用可以被畫面辨識的視覺資訊，例如 silhouette、hair length、gaze direction、hand contact。
- 控制在該欄位的責任範圍內。
- 優先用普通攝影語言，不用動畫、遊戲、cosplay 或 fantasy 語氣。

描述應避免：

- 負面堆疊：`not anime`、`not cosplay`、`without...`、`avoid...`。
- 場景詞：street、room、studio、forest、beach、castle、laboratory。
- 光線詞：sunset、neon light、softbox、rim light、blue sky。
- 攝影詞：35mm、film grain、cinematic lens、Dutch angle。
- 完整服裝詞，除非是 `特殊角色` 本身或 `特殊動作` 所需道具。
- 幼態或未成年暗示。可愛可以存在，但要寫成成人寫真中的甜美、親和、偶像感。

## 4. 人物數量

責任：只決定人物數量。

目前選項：

- `1 位`: one 20-year-old adult woman
- `2 位`: two 20-year-old adult women

2026-10-14：主體句不再指定族裔（舊寫法 `Japanese or Korean female portrait subject(s)` 保留為匯入別名）。族裔改由 5.2 五官特徵承接，見下方「五官族裔（2026-10-14）」。

2026-10-17：五官全無時，渲染時改為 `adult Japanese woman`（雙人兩人都全無時 `adult Japanese women`），目錄英文不變。見 [預設日本族裔 v1](default-japanese-ethnicity-v1.md)。

舊資料相容：

- 舊 saved card / import 若帶有 `subjectCount: "reference"`，restore / normalize 時會轉成 `subjectCount: "1"`。
- PAGE1 不再輸出由 `subjectCount` 觸發的 attached-reference guidance。PAGE2 character reference prompt、角色卡 `referenceImages`、服裝 reference image picker、燈光 reference modal 與 `reference/wardrobe/...` 圖片路徑不受影響。

維護規則：

- 不加入 `beautiful`、`sexy`、`seductive`、`stunning` 這類美感預設。
- 不加入髮型、五官、表情、姿勢、服裝、場景。
- 若新增人物數量模式，必須確認 duo prompt、wardrobe role、selection lock 都能支援。

## 5. 身份基底

身份基底負責穩定的人物 DNA。它可以決定長期外觀特徵，但不決定當下表情、姿勢、衣服、場景或攝影。

### 5.1 體態

責任：人物身形輪廓、比例、體態氣質。性感要素主要放在這裡，以時裝寫真語氣呈現。

目前標準選項：

- `高挑時裝模特`
- `一般基本體型`
- `柔和沙漏身形`
- `性感曲線身形`
- `豐胸纖腰沙漏身形`
- `運動緊實身形`
- `小隻精緻身形`

新增規則：

- 新選項必須能帶出明顯 silhouette 差異。
- 英文 prompt 以 8-18 words 為目標。
- 可描述 `tall`、`petite`、`curvy`、`athletic`、`hourglass`、`long legs`、`defined waist`、`bust-waist-hip curves`、`rounded hips`。
- 避免 `underweight`、`bony`、`fragile`、`childlike`、過度誇張身材或不健康身形。
- 胸部與臀部曲線可以用比例與輪廓語氣描述，例如 `fuller bust-waist-hip curves`、`rounded hips`，避免露骨或過度物化。

`豐胸纖腰沙漏身形` append-only 新增在既有 `全無` 之後，canonical source 使用經實測的 `I-cup bust, slender arms, narrow waist, wider hips, fuller upper thighs, slim calves, defined hourglass silhouette`。不指定身高、體重或三圍，也不把泳裝寫進體態。2026-10-03 核准的窄例外：選取此體態時，Gpt、Grok/Z-Image、AI 三組主 Prompt 都逐字保留上述完整英文，包含近景及 `衣襬遮住部分下身`；不能套用 AI 短正向 anchor 或刪除腰部／腿部片段。兩句依此體態附加的比基尼上身／下身貼合描述已移除；獨立比基尼單品仍用原資料庫描述，不在此體態規則中改版。比基尼上身不套用一般上衣與低腰下身之間的衣長銜接句。衍生輸出與其他體態仍依既有景別及衣襬投影規則。

構圖可見性目標規則：

- 體態 visibility phase 3 已讓正常單人、雙人 A/B、Character Card 結構化 `body` 與特殊穿搭 person-detail 共用 `compositionBodyProjection.js` 的 composition body policy。完整 `en`／`profile.body` 仍是 canonical full-body source，近景只使用 authored、可追溯的區域來源。
- 上述 `豐胸纖腰沙漏身形` 的三組主 Prompt 是例外：近景仍使用原始完整來源，衍生輸出繼續使用本節 authored 區域來源。
- 新增或修改 Body Type 時，必須同時提供可追溯的 `chestUp`、`mediumWaist`、`cowboyKnee` 區域描述，並更新 `compositionBodyVisibilityFixtures.js`。不得只依 renderer 正規表示式從混合全身句猜測區域。
- `faceDetail` 與 `headShoulders` 的目標 projected body 為空；臉、膚質、妝容、髮型、神情與臉部配件不得因此消失。
- `chestUp` 只描述胸部、胸廓、上半身緊實度等實際可見特徵，不輸出身高、體重、完整三圍、腰腹、臀腿、腿身比或 cup-scale 數值。
- `mediumWaist` 可加入軀幹、腰線與腹部；`cowboyKnee` 可再加入臀部與胸腰臀比例；只有 `fullBody`、`unconstrained` 與目前的 `fixedComposition` 使用完整原始體態。
- 新增或修改正式 Character Card 時，除了 canonical `profile.body`，也必須維護 `profile.bodyProjection` 的 `chestUp`、`mediumWaist`、`cowboyKnee` authored source。`identityAndBody` 相容欄位與四個 permanent identity anchors 不得刪除或由 projection 改寫。
- 景別省略只影響公開 Prompt，不得清除 body locks、Saved Cards、restore payload 或 generated selection；全身角色照必須恢復完整 body source。
- 體態 visibility phase 4 的 `compositionBodyPromptIntegration.test.js` 會自動遍歷所有公開 Body Type、正式 Character Card 與公開景別。新增選項若缺少 crop-specific source、破壞 identity anchors、讓三組輸出讀回隱藏 body，或無法由 `full-body-character` 還原，必須視為阻擋式回歸。

範例語氣：

```text
fit toned athletic female body, healthy firm silhouette, subtle muscle definition, energetic balanced proportions
```

### 5.2 五官特徵

責任：臉型美感方向與辨識度。五官描述要簡短，目標是「臉的類型」而不是解剖清單。

目前標準選項：

- `韓系偶像臉`
- `日系清透臉`
- `甜美可愛臉`
- `冷感高級臉`
- `成熟性感臉`
- `混血立體臉`

### 五官族裔（2026-10-14）

主體句不再指定族裔，改由五官特徵承接。目前的分配：

| 五官特徵 | 族裔 | 共用 `en` | `mj.face` 與 Nano 五官描述 |
| --- | --- | --- | --- |
| 韓系偶像臉 | Korean | 原本已含 `Korean idol face` | `… oval Korean face …` |
| 日系清透臉 | Japanese | 原本已含 `Japanese transparent face` | `… oval Japanese face …` |
| 甜美可愛臉 | Japanese | `young sweet pretty Japanese face, …` | `… oval Japanese face …` |
| 冷感高級臉 | Korean | `young cool editorial Korean beauty face, …` | `… oval Korean face …` |
| 成熟性感臉 | Korean | `young seductive alluring Korean beauty face, …` | `… oval Korean face …` |
| 混血立體臉 | 不指定日／韓 | 維持 `mixed editorial face` | 不變 |
| 全無 | 預設日本（2026-10-17） | — | 主體句渲染為 `adult Japanese woman`；雙人只有一人全無時，該位加 `Japanese facial features`，見 [預設日本族裔 v1](default-japanese-ethnicity-v1.md) |

新增五官時，必須同時決定族裔，並同步寫進共用 `en`、`mj.face`（`knowledge_base/catalog/（對應分類紀錄）`）與 Nano 五官描述（`webapp/src/lib/engine/nanoBananaFacialFeatures.js`）。改寫既有 `en` 時，舊英文要加入 `legacyPromptAliases`。角色卡（`East Asian`）的身份句由卡片本身承接，不在此規則內。詳見 [官方規範修正 v1](prompt-official-fixes-v1.md)。

### 五官結構定案（2026-08-09）

以下是六組五官選項目前確認的結構方向。這份表格是 `mj.face` 的 Midjourney canonical 結構；共用 `en` 原始資料仍維持既有內容，Gpt 與 Grok/Z-Image 不因這份 MJ 變體而改寫。

| 選項 | 臉型輪廓 | 眼型／眉型 | 鼻子／嘴唇 | MJ `face` canonical |
| --- | --- | --- | --- | --- |
| `韓系偶像臉` | 小巧精緻橢圓臉 | 杏仁眼、直眉 | 細長鼻樑、柔和唇形 | `small refined oval face, clear almond eyes with straight brows, slender nose bridge and softly shaped lips` |
| `日系清透臉` | 柔和自然橢圓臉 | 杏仁眼、自然眉型 | 小巧鼻型、柔和輪廓嘴唇 | `soft natural oval face, gentle almond eyes with natural brows, small nose and softly defined lips` |
| `甜美可愛臉` | 與日系清透臉相同的柔和自然橢圓臉 | 圓眼、彎眉 | 小巧圓鼻、柔和唇形 | `soft natural oval face, bright round eyes with curved brows, small rounded nose and softly shaped lips` |
| `冷感高級臉` | 精緻修長橢圓臉 | 上挑眼、直眉 | 明確鼻樑、雕塑感唇形 | `refined elongated oval face, upturned eyes with straight brows, defined nose bridge and sculpted lips` |
| `成熟性感臉` | 柔和明確的橢圓臉 | 上挑眼、拱眉 | 清晰鼻樑、豐潤輪廓唇 | `softly defined oval face, upturned eyes with arched brows, clear nose bridge and full shaped lips` |
| `混血立體臉` | 立體修長臉型 | 深邃圓眼、明確眉型 | 高鼻樑、雕塑感唇形 | `dimensional elongated oval face, deep-set round eyes with defined brows, high nose bridge and sculpted lips` |

通用眼型與眉型名稱：

- `almond eyes` = 杏仁眼：眼裂較修長、兩端收束；韓系偶像臉與日系清透臉使用。
- `round eyes` = 圓眼／圓形眼：眼睛開口較圓；甜美可愛臉與混血立體臉使用。混血立體臉的 `deep-set` 是眼窩深度，不是把圓眼改成另一種眼型。
- `upturned eyes` = 上挑眼／上揚眼：外眼角方向略向上；冷感高級臉與成熟性感臉使用。
- `straight brows` = 直眉、`natural brows` = 自然眉型、`curved brows` = 彎眉、`arched brows` = 拱眉、`defined brows` = 明確眉型。

定案限制：

- `甜美可愛臉` 必須沿用 `日系清透臉` 的橢圓臉輪廓，不使用 `soft rounded face`、`full cheeks`、`rounded chin` 或其他容易把臉部生成為肥胖／過度圓潤的描述。
- 六組均固定使用「臉型輪廓 → 眼型／眉型 → 鼻子／嘴唇」三段結構，不依景別增加或刪除五官細節量。
- 五官結構不加入表情、視線、妝容、髮型、鏡頭、光線或姿勢；表情與視線依第 6 節處理。
- 六組的 `mj.face` 只是一份同選項的 renderer-specific 表面描述，不是新的控制項，也不新增第二個五官選擇。

新增規則：

- 英文 prompt 以 10-20 words 為目標。
- 可以寫 `young beautiful`，但不要每列都堆滿 beautiful synonyms。
- 每個選項只抓 2-3 個臉部氣質，例如 idol、transparent、sweet、cool editorial、seductive alluring、mixed editorial。
- 可愛選項要避免幼態，中文描述可明確寫「可愛但不幼態」。
- 不要加入表情、妝容、髮型、鏡頭或光線。
- `Gpt` 與 `Grok/Z-Image` 繼續使用同一份資料列的 `en` 原始描述；一般單人 `AI`（內部欄位 `midjourneyPrompt`）可使用同一選項下由 `knowledge_base/catalog/（對應分類紀錄）` 提供的 `mj.face` 專用短描述。
- `mj.face` 不是第二個選項或第二份 resolved selection，而是同一五官選項針對 Midjourney 的另一種表面表達；沒有 `mj.face` 時，renderer 必須回退到既有 `en` 主錨點。
- `mj.face` 以「臉型輪廓＋眼型眉型＋鼻子嘴唇」三段可見結構為目標，例如 `small refined oval face, clear almond eyes with straight brows, slender nose bridge and softly shaped lips`；不得加入表情、妝容、髮型、鏡頭、光線或姿勢。
- `AI` 的 MJ 變體可保留完整三段結構，不套用既有 `en` 的單一主錨點截取；`Gpt`、`Grok/Z-Image`、Character Card 與原始 `en` 不受影響。

範例語氣：

```text
young beautiful Korean idol face, refined small face, clear bright eyes, polished youthful beauty
```

### 5.3 膚質特徵

責任：肌膚表面質感或少量臉部記憶點。

目前標準選項：

- `玻璃水光肌`
- `柔霧細緻肌`
- `自然雀斑`
- `淚痣／唇邊痣`
- `微曬陽光感膚質`

新增規則：

- 英文 prompt 以 6-14 words 為目標。
- 只描述皮膚質地、光澤、自然細節或小型記憶點。
- 不加入完整妝容、場景天氣或色溫。
- 皮膚色調應保持克制，避免變成角色種族或民族設定。

### 5.4 髮型

責任：頭髮長度、輪廓、瀏海、分線、綁法與基本形狀。髮型不負責髮色、濕感、風吹方向、毛躁程度或整體髮量狀態；這些由獨立的 `髮絲整理狀態 (Hair Styling State)` 控制。

目前標準選項：

- `帥氣濕亮油頭`（保留既有選項名稱；英文已改為輪廓描述）
- `乾淨短鮑伯`
- `齊瀏海圓弧鮑伯`
- `不對稱濕感短鮑伯`（保留既有選項名稱；英文已改為輪廓描述）
- `復古外翹短髮`
- `自然層次鎖骨髮`
- `韓系柔順中長髮`
- `側分柔波中長髮`
- `半濕感中長髮`（保留既有選項名稱；英文已改為輪廓描述）
- `直髮：中分`
- `直髮：旁分`
- `直髮：日式瀏海`
- `直髮：濕感`（保留既有選項名稱；英文已改為輪廓描述）
- `自然微彎：中分`
- `自然微彎：深側分`
- `自然微彎：瀏海`
- `自然微彎：濕感`（保留既有選項名稱；英文已改為輪廓描述）
- `柔波：中分`
- `柔波：深側分`
- `柔波：瀏海`
- `濕潤感長波浪`（保留既有選項名稱；英文已改為輪廓描述）
- `高位雙馬尾`
- `蓬鬆高馬尾`
- `低馬尾`
- `低包頭盤髮`
- `半綁公主頭`
- `柔和編髮造型`

新增規則：

- 英文 prompt 以 8-18 words 為目標。
- 長髮優先使用「質地：分線或瀏海」命名，例如 `直髮：中分`、`柔波：深側分`。
- 短髮、中長髮、綁髮可用輪廓命名，因為結構比分線更重要。
- 合併過近變體，不為髮尾微小差異新增選項。
- 不寫髮色，不寫服裝，不寫人物性格。
- 髮型英文只保留可辨識的形狀資訊，例如長度、輪廓、分線、瀏海、波形、綁法與髮尾；不要再把濕感、髮絲分束、風吹方向、蓬鬆或毛躁程度寫進髮型列。
- 髮型輪廓與整理狀態必須分開輸出。整理狀態固定提供四個選項：`柔順自然`、`濕髮分束`、`微風吹拂`、`強烈風感`；其中 `柔順自然` 是預設的乾淨控制版。
- `柔順自然` 應明確降低髮根膨脹、過度髮量、毛躁與隨機飛散髮絲；風感選項才負責方向性與被吹起的髮絲。
- 舊髮型名稱或 lock ID 若含有濕感語意，沿用既有髮型輪廓與 `濕髮分束` 還原；映射資料依 catalog/legacy_mappings.json，髮絲狀態及組合遷移仍由 engine 的相容流程處理，不為清理移除歷史支援。
- AI 公開 Prompt 的欄位歸屬仍由 Subject 擁有髮型與髮色、C 穿搭設定擁有服裝與配件；跨來源去重應保留一份最具體的來源描述，不得因去重刪除髮型輪廓或服裝主體。
- 特殊穿搭若明確內含指定髮型，才可作為髮型來源例外；相同髮型不得同時在人物句與服裝句重複輸出。

### 5.4.1 髮絲整理狀態

責任：控制髮根服貼程度、髮量收斂、髮絲分束、光澤、毛躁與受風方向；不改變髮型輪廓、髮色或人物表情。

固定選項：

- `柔順自然`: clean controlled hair with close-to-head roots, restrained volume and aligned strands。
- `濕髮分束`: sleek wet finish with defined damp sections and neat separated strands。
- `微風吹拂`: light directional movement with only a few loose strands and a stable silhouette。
- `強烈風感`: visibly lifted directional strands with pronounced but coherent movement。

維護規則：

- 四個狀態是共用人物資料，可供 Gpt、Grok/Z-Image 與 AI/Midjourney 三種輸出使用；renderer 只可依模型合約壓縮，不得任意移除狀態責任。
- `柔順自然` 為缺少新 lock 的舊資料預設值；只有舊髮型本身明確含濕感時，compatibility migration 才轉成 `濕髮分束`。
- 整理狀態不應包含場景、風向來源、鏡頭、攝影風格或負面 prompt；它只描述頭髮在當下畫面中的可見整理結果。

### 5.5 髮色

責任：頭髮顏色。髮色不負責髮型、妝容或角色類型。

目前標準選項：

- `自然黑`
- `柔霧黑茶`
- `深咖啡棕`
- `栗子棕`
- `奶茶棕`
- `亞麻米棕`
- `蜂蜜焦糖棕`
- `玫瑰可可棕`
- `淺金髮`
- `銀灰白`
- `亮桃粉`
- `寶石藍`
- `深森林綠`

新增規則：

- 英文 prompt 以 6-14 words 為目標。
- 自然色、日韓沙龍色、少量特殊色即可，不要變成顏色百科。
- 特殊色要保留真實染髮質感，例如 `realistic dyed hair texture`。
- 避免螢光、塑膠假髮感、過多挑染細節。
- 新增特殊色時，先檢查是否能被現有色系覆蓋。

## 6. 神情與姿勢

現行來源依責任分開：

- `表情`：一般目錄描述可見情緒、嘴型、眉毛與眼瞼；視線、頭部及動作接管另循現行規則。
- `指定動作`：由 specifiedActions.js 提供完整姿態與分部位子句，按姿勢家族審閱支撐、接管與可見範圍。
- `手勢／視線／拍攝方式`：由 gazeGesture.js 與現行 UI／狀態轉換共同決定可搭配項目。
- `頭部`：由 headPosture.js 維護獨立選值；不以退役的 poseHeadId 作新增入口。
- 舊 Pose Composer 與 specialActionId：保留既有還原及仍被引用的文字片段，不再作 PAGE1 公開欄位擴充。下方舊矩陣只供歷史追溯。

### 6.1 表情

2026-11-17 核准新增：`閉眼享受`（雙眼輕閉、嘴唇微張）、`wink微笑`（單眼眨眼、露齒微笑）、`瞇眼微笑`（雙眼保留眼縫、露齒微笑）先供手動選取。一般手勢另增單手／雙手比中指，視線另增斜眼看鏡頭／低頭抬眼看鏡頭；其接管、閉眼暫停視線及相容邊界見[七項新增規格](gesture-expression-gaze-additions-v1.md)。下方原清單為先前批次，現行內容以分類 JSON 為準；已存在的「龐克挑釁吐舌」保持手動限定。

目前標準選項：

- `無額外表情`
- `柔和微笑`
- `平靜淡然`
- `無辜清透`
- `俏皮忍笑`
- `若有所思`
- `內斂克制`
- `溫柔含蓄`
- `沉浸平靜`
- `自然喜悅`
- `撒嬌生氣`
- `內斂悲傷`
- `克制憤怒`
- `輕微驚訝`
- `緊張不安`

新增規則：

- 英文 prompt 以 8-18 words 為目標。
- 表情只描述可在臉上看見的情緒反應與臉部線索，例如眉毛、眼瞼鬆緊、臉頰、嘴角、抿唇、嘟嘴或張口程度；不得描述眼睛的注意方向。
- 不描述站姿、坐姿、自拍、拿道具、服裝、場景或視線方向，也不把 `回眸`、`低頭`、`轉身`、`over the shoulder` 等頭部／身體動作寫進表情資料。
- 如果只是微笑強弱差異，優先合併，不新增。
- `eyes gently closed`、`relaxed eyelids` 與 `subtly widened eyes` 可作為表情的可見眼瞼／眼睛狀態，但不得延伸成 gaze、eye contact、looking away 或其他視線方向。
- 情緒選項應覆蓋喜、怒、哀、樂及其他自然狀態；每一個情緒都要搭配可見的臉部反應，不要只寫抽象的 `happy`、`sad` 或 `mood`。可加入低強度的 `撒嬌生氣`，但必須與真正憤怒區分。
- 共用 `en` 是三個 renderer 的 canonical 表情來源。`Gpt` 完整保留有效描述；`Grok/Z-Image` 與 `AI`／Midjourney 只可移除重複連接語與內部控制文字，不得刪掉嘴型、眼周或情緒線索，也不得自行補寫未選取的情緒。
- 一般單人 AI 不再一律省略已選表情；如果選取的不是 `無額外表情`，至少保留一個可見表情或嘴型片語，並使用同一份 resolved selection。Midjourney 不預設建立 `mj.expression` 覆寫；只有實測證明共用描述不穩定時，才可依既有 `mj.face` fallback 規則新增個別覆寫。
- 現行獨立頭部使用 `headPostureId`，視線另由 gazeGesture 規則處理；舊 `poseHeadId` 僅沿其相容路徑保留。表情資料不得為了配合姿勢而加入頭部、身體或視線方向描述。
- 原有含視線或動作語意的表情選項已改為純表情名稱；實作改名時保留舊 `expressionId`、option ID 與 saved-card / restore 的 legacy mapping。

範例語氣：

```text
soft natural smile, relaxed cheeks, gently lifted mouth corners
```

獨立表情範例：

```text
playful pout, lightly furrowed brows, teasing mock annoyance, affectionate expression
```

表情與姿勢的責任示例：

```text
Expression: relaxed cheeks, gently lifted mouth corners, soft natural smile
Pose: natural seated pose, torso upright, one hand resting beside the body
```

### 6.2 舊姿勢與 Pose Composer 歷史相容說明

> 本節矩陣與標成「公開」的選項，是舊 Pose Composer 介面的批次紀錄，不是目前 PAGE1 的公開清單或新增流程。現行新增入口見 §2／§9、expression-pose-v2、pose-ui-v2 與 C3；保留舊資料不代表重新公開，不能以本節推定手動可見性或隨機資格。

歷史相容清單（非目前 PAGE1 UI 選項）：

以下姿勢名稱保留作為舊 `poseId`、Saved Cards、匯入與 restore 的參照，不代表目前 Pose Composer 的完整公開選項。後文五種姿勢矩陣僅供舊解析／投影回放；現行 UI 與隨機池以指定動作及現行選擇器為準。

- `站姿｜自然站姿`
- `站姿｜單腳重心`
- `站姿｜骨盆後推曲線站姿`
- `站姿｜身體微前傾`
- `站姿｜身體微後仰`
- `站姿｜交叉腿站姿`
- `站姿｜背對回身站姿`
- `站姿｜側身窄站姿`
- `站姿｜一腳向前點地`
- `站姿｜雙手自然垂放`
- `站姿｜雙臂交疊`

站姿目前公開九個肢體變化：自然站姿、單腳重心、骨盆後推曲線站姿、向鏡頭探身站姿、交叉腿站姿、側身窄站姿、單腳屈膝抬腿站姿、併腿微屈站姿、開腿偏重心站姿。完整定義見 [站姿動作目錄 v1](standing-catalog-v1.md)。身體微後仰、背對回身站姿、一腳向前點地，以及原先重疊的前傾、側傾、回身、抬腳與微彎膝選項設為 `uiHidden: true`、`randomEligible: false`。這些舊 ID 不刪除，仍可由既有 Saved Cards、匯入或明確 restore 還原；新 UI 與隨機流程不再選取它們。

公開站姿的英文描述應維持正向、可直接接在 `a/an` 後面的視覺名詞片語，不使用 `arrangement`、內部控制語或抽象風格提示。完整身體描述與胸上／腰上裁切片段分開維護；裁切片段只能描述畫面可見的上半身重心、傾斜或方位，不得補造畫面外腿部動作。

站姿矩陣保留上述九個肢體變化。`骨盆後推曲線站姿` 固定骨盆明顯後推、腰背至臀部連續曲線與輕微上身前傾，不再強制單腿承重；不綁定朝向、頭部、手部、服裝或支撐物。牛仔中景、全身、固定構圖與未限制景別保留完整來源；腰上中景只描述可見腰背曲線與輕微前傾。主胸上投影省略骨盆幾何，兩組胸上衍生輸出沿用既有上身片語抽取。`向鏡頭探身站姿` 從髖部明顯前傾，臉肩接近鏡頭；上半身裁切保留靠近鏡頭的意圖。新增三組的完整／裁切英文均由共用 metadata 定義。站姿手部動作排除 `雙手抱膝`；拉下肩線、拉褲頭、褲子口袋、外套口袋與三個眼鏡動作依服裝／眼鏡條件顯示。站姿頭部方向排除 `頭部貼近支撐面`、`頭靠近邊緣支撐` 與 `近鏡頭偏轉頭部` 這類支撐或攝影機專用描述。`自然受支撐` 保留作為相容性選項，但不列入站姿一般選單或隨機池；站姿的主要接觸／支撐使用垂直面、髖側邊緣，以及選取水域場景後才可見的水中／水邊／浴缸選項。明確還原的舊鎖仍可輸出，不因這些站姿矩陣限制而被靜默改寫。

坐姿的 10 個公開肢體變化必須在 `poseComposerOptions.js` 以 `projectionByBucket` 明確定義 `fullBody`、`cowboyKnee`、`mediumWaist`、`chestUp`、`fixedComposition`、`unconstrained`、`faceDetail` 與 `headShoulders` 的可見性。自然坐姿、前傾、隨性癱坐與開闊直立類坐姿在胸上／腰上裁切使用明確的上半身片段；雙腿屈起、盤腿、翹腿、屈膝、伸腿與側放腿等純下半身變化在胸上／腰上裁切應 `omit`，不得補造畫面外腿部動作。全身與牛仔中景保留完整坐姿描述。`雙手後撐`、`單腿放鬆` 與 `坐姿身體前傾` 為重複性較高的舊 ID，設為 `uiHidden: true`、`randomEligible: false`，但仍可由既有資料還原；原 `抱膝坐姿` 使用同一 ID 改名為公開的 `雙腿屈起`，英文只描述雙腿屈起，不綁定手部。坐姿投影不得再依賴 `engine.js` 的歷史硬編碼 fallback。

坐姿第一版專屬矩陣保留上述十個公開肢體變化。坐姿頭部方向排除 `頭部貼近支撐面`、`近鏡頭偏轉頭部` 與 `頭靠近邊緣支撐` 這類技術性支撐／攝影機描述；明確還原仍可輸出。`雙手抱膝` 不綁定坐姿選單，但隨機池只在 `雙腿屈起` 與 `單腿屈起坐姿` 下啟用，其他明確手動組合仍保留。坐姿的主要接觸／支撐使用具體座面、抬高邊緣、地面、柔軟平面與垂直面；`自然受支撐` 保留作為相容性選項，但不列入坐姿一般選單或隨機池。`坐在單人雕花絨布椅` 保留明確選取但不參與坐姿隨機。這些矩陣限制只作用於 UI 投影與隨機相容性，不能靜默覆寫明確鎖定或既有 Saved Cards／restore 值。

跪姿 v2 保留七個公開肢體變化：`跪坐`、`分腿跪坐`、`前傾跪姿`、`四足跪姿`、`直立端正跪姿`、`側坐跪姿` 與 `單膝前跨跪姿`。`跪姿側身` 與其他退役 ID 保留明確 restore，但退出一般選單與隨機池。分腿跪坐的臀部落在兩腿之間的地面；跪坐坐在腳跟；直立端正與前傾採臀部離開腳跟的高跪。四足新選取時綁定雙掌撐地，可改雙肘撐地；支撐決定肩胸高度與軀幹角度，道具不能接管新綁定狀態。支撐在裁切前解析，胸上／腰上省略地面接觸但保留可見肩胸／軀幹差異；八種 bucket metadata 仍明確定義。Saved Cards、匯入與預覽回填保留明確雙肘及歷史值，不批次改寫資料。完整定義、英文 alias 與驗收見 [跪姿動作目錄 v2](kneeling-catalog-v2.md)。`雙手抱膝` 的跪姿隨機池仍僅允許跪坐、分腿跪坐及側坐跪姿。

`雙手後撐`、`瑜伽小狗式交叉手托下巴` 與 `手肘支撐跪姿` 同樣保留舊 ID 但不再出現在一般選單或隨機池；`越肩回望`、`側臉轉向畫面外` 與 `下巴靠近肩線` 也是可還原但 UI 隱藏的舊頭部選項。`在水中`、`靠在水邊支撐` 與 `浴缸` 屬於場景依賴的水域支撐選項，只有選取相容水域場景後才顯示。

蹲姿 v2 保留四個公開肢體變化：`自然蹲姿`、`收攏低蹲姿`、`身體前傾蹲姿`、`寬膝低蹲姿`。收攏低蹲沿用 `squatting-side` ID，但不綁定側身或上身轉向鏡頭；寬膝沿用 `squatting-gangster-wide-knee`。單膝抬起不對稱、低蹲單腿前伸與雙膝合併半蹲退出一般選單與隨機池，保留原文／ID／投影供明確還原。四組採放鬆街拍低蹲，腳跟可自然落地或輕抬；手部、頭部、表情、orbit 與接觸／支撐維持獨立。自然、收攏與前傾在胸上／腰上僅保留輕微前傾及放鬆肩背；寬膝的腿部主導來源仍於上裁切省略。全身／牛仔中景／未限景別／固定構圖沿用完整來源。六個既有蹲姿手部選項、裁切與隨機相容性不變。詳見 [蹲姿動作目錄 v2](squatting-catalog-v2.md)。

蹲姿 v2 取代舊版「全部雙腳平放、雙腳跟落地」要求。新版來源只固定各動作必要身體結構，不為區分自然與前傾而誇大探身；上裁切不補造腿、臀、腳跟或地面接觸。四組變更前的完整英文保存在 `legacyPromptAliases`，既有已儲存文字不批次改寫，重新生成才使用新版來源；退役選項保留歷史原文。

下列舊姿勢名稱同樣只作 `poseId`／legacy 相容參照，不代表目前 PAGE1 的公開 Pose Composer 選項；新增或修改姿勢時不得以這份舊清單取代現行專屬矩陣。
- `坐姿｜自然坐姿`
- `坐姿｜微微前傾`
- `坐姿｜隨性癱坐`
- `坐姿｜雙腿自然伸展`
- `坐姿｜盤腿坐姿`
- `坐姿｜側身坐姿`
- `坐姿｜雙腿屈起`（舊資料中的 `坐姿｜抱膝坐姿` 仍可還原）
- `坐姿｜翹二郎腿`
- `坐姿｜單腿屈起坐姿`
- `坐姿｜雙腿側放坐姿`
- `坐姿｜開闊自信坐姿`
- `半躺低姿態｜側身半躺`
- `半躺低姿態｜正面仰躺`
- `半躺低姿態｜手撐半躺`
- `半躺低姿態｜微蜷放鬆`
- `半躺低姿態｜趴姿`
- `半躺低姿態｜側躺延伸`
- `蹲姿｜自然蹲姿`
- `蹲姿｜單膝蹲姿`
- `蹲姿｜手扶膝蓋蹲姿`
- `動態｜輕步移動`
- `動態｜整理頭髮`
- `動態｜整理衣襬`
- `動態｜抬手整理肩頸`
- `動態｜回身動作`
- `動態｜停步姿勢`

新增規則：

- 英文 prompt 以 8-24 words 為目標；複雜躺姿可略長，但要有測試保護。
- 只描述 body structure、weight、limbs、motion state。
- 不寫 `looking at camera`、`lowered gaze`、`over-the-shoulder gaze`，這些屬於神情。
- 不新增自拍或鏡子自拍為一般 `poseId` 姿勢；自拍方式使用 Pose Composer 的既有選項。`自然自拍`、`男友/閨蜜自拍` 保留手部類別，持握可見手機的「手持手機對鏡自拍」歸道具類別。
- PAGE1 不再顯示一般 `poseId` 姿勢選單；舊 `poseId` restore / normalize 應轉成 `poseBaseId`、必要時的 `poseOrientationId`、`poseArrangementId`、`poseHandId`、`posePropId`、`poseHeadId`、`poseAnchorId` 的可見組合，並清空 `poseId`。
- 新姿勢必須改變身體輪廓或構圖效果；單純手的位置小差異不建議新增。

Pose Composer `手部動作` / `道具動作` 規則：

- `雙手比愛心`（`both-hands-heart-near-face`）與 `手指愛心`（`one-hand-finger-heart`）是全姿勢可用的手動選項：站、坐、跪、蹲、仰躺、側躺與趴臥均可選擇，兩者皆 `randomEligible: false`。這是蹲姿／躺姿共用手勢限制的明確例外，不改變其專用隨機池。
- `雙手比愛心`：雙手在臉部下緣、下巴左側或右側合成一個愛心；拇指尖在下方相接，彎曲食指在上方相接，手腕與手肘自然放鬆。左右由出圖模型決定，不在程式端抽選，不綁定表情、頭部方向、服裝或拍攝方位。
- `手指愛心`：單手拇指與食指在指尖附近交叉，其餘手指自然收攏；可自然持在身前，也可伸向鏡頭形成放大的前景手指愛心。不固定左右手、距離或畫面佔比，另一隻手自然放置。
- 兩組愛心手勢使用明確 `projectionByBucket`：胸上到全身、未限制及固定構圖保留完整來源；`headShoulders` 只保留作者提供的手勢片段，移除畫面外手肘與另一隻手的描述；`faceDetail` 省略手勢但保留原 lock。此頭肩例外不恢復身體姿勢或其他手勢；仰躺原有表面來源仍保留。胸上衍生輸出重新取同一選擇的完整胸上手勢，全身角色參考照維持不帶動作。

- `poseHandId` 只承擔不依賴特定道具的手部姿態；手持或使用具體物件改由獨立儲存與顯示的 `posePropId` 承擔。V1 不同時合成手部與道具層：有效道具會接管手部層，選擇道具時必須清空 `poseHandId`。
- 舊 saved card / import 若把既有道具 option ID 存在 `poseHandId`，normalize 應將該 ID 遷移至 `posePropId` 並清空舊手部 lock；若 payload 已有有效的明確 `posePropId`，不得用 legacy 值覆蓋，且同樣由明確道具接管並清空 `poseHandId`。
- 合併或改寫道具英文時，若舊 Markdown import 可能只留下舊 prompt 文字，應在 option `meta.legacyPromptAliases` 保留舊英文，讓標準 prompt parser 能映射至目前 option ID。

- `自然自拍`、`男友/閨蜜自拍` 維持全姿勢公開手部例外：站、坐、跪、蹲、躺以及三種躺姿方向可依既有支撐政策手動選擇。兩者維持 `randomEligible: false`，不進入手部隨機池；選中後依 `selfie_hand_pose` 規則將環繞方向解析為 `全無`。
- 「手持手機對鏡自拍」由 `posePropId` 控制，沿用原 `selfie-mirror-phone-visible` ID、英文、裁切範圍及 `selfie_hand_pose`／`visible_phone`／`mirror_selfie`／`locks_orbit` tags，仍只供手動選擇，不加入道具隨機池。手機在鏡中可見，不與畫面外手機的自然自拍混合；沿用道具互斥、明確道具優先及批次隨機保留規則。舊手部值遷移至同 ID 道具後清空手部；四足支撐及固定人物位置接管不變。2026-09-01 三款自拍曾共同恢復在手部類別的歷史安排，本批只改鏡子自拍，詳見 [鏡子自拍道具 v1](mirror-selfie-prop-v1.md)。

- 共用 `poseHandId` 維持 24 個具體動作：`雙手自然垂放`、`雙臂交疊`、`一手扶腰一手自然放下`、`雙手背在身後`、`雙手放在頭後`、`雙手比 ROCK 手勢`、`雙手比愛心`、`手指愛心`、`單手向鏡頭張開手掌`、`單手托下巴`、`單手輕咬食指`、`單手往後撥瀏海`、`雙手抓著整束頭髮與髮尾整理`、`拉下上身服裝整理`、`雙手上拉上衣露出胸下緣`、`雙手遮住胸部`、`雙手拉開外套（雙肩滑落）`、`雙手把褲子或裙子的褲頭往上拉`、`雙手抱膝`、`雙手插褲子口袋`、`雙手插外套口袋`、`單手拿著眼鏡`、`單手把眼鏡拉下`、`咬著眼鏡腳`。這 24 個屬於共用手部清單，但各選項仍依姿勢基底限制顯示，不包含姿勢專屬手部池。`雙手抱膝` 是不綁定特定基底的下身手部動作，可與自然蹲姿、坐姿或其他可見下半身姿勢組合。
- `單手向鏡頭張開手掌` 依 2026-10-17 核准改為單手前伸張掌與前景透視放大：五指自然分開、略微放鬆；手比臉更靠近鏡頭，偏在臉部一側、不遮五官，手掌經手腕及透視前臂自然連接肩膀。不固定遮擋比例、畫面置中或指尖完整入鏡，不指定左右手、鏡頭、角度、服裝、表情或頭部。沿用共用 projected canonical pose 及 option metadata composition modifier，四主輸出與既有 GPT 胸上路徑共用來源；雙人與全身角色照排除不變。ID、名稱、姿勢／裁切／隨機規則及歷史還原保留，詳見 [單手前景張掌修訂](open-palm-foreground-v2.md)。
- 蹲姿專屬手部 v2 共七組：`雙肘靠膝自然垂手`、`雙手沿腿側自然下垂`、`單手托腮一手自然垂落`、`雙手托腮`、`單手在臉旁比 V`、`雙臂搭膝外展垂手`、`雙肘靠膝中央垂手`。雙手托腮合併為一個公開選項；碰嘴角保留歷史還原但不公開／隨機。手肘靠膝前垂、前臂近腕搭膝外垂、雙肘靠膝中央垂手是三種不同結構，不混用支點。腰上只保留可見上身片段，胸上與更近裁切沿用省略。詳見 [蹲姿手部 v2](squatting-hands-v2.md)。
- 躺姿手部依 `仰躺`、`側躺`、`趴臥` 分成各自的專用池，並由 `visibleBuckets`、方向矩陣與隨機相容性規則控制；不得把躺姿專用動作誤列為共用手部。
- 上述蹲姿七組限制只指普通手勢；自然自拍與男友／閨蜜自拍會另外顯示在蹲姿手部 UI，但不參與蹲姿隨機池。「手持手機對鏡自拍」顯示在道具 UI。三款自拍不屬於躺姿專用隨機池，仍沿用仰躺、側躺與趴臥的既有選擇／支撐規則。
- `雙手抓著整束頭髮與髮尾整理` 必須明確描述一手抓住髮根附近、另一手抓住並順過整束髮尾的自然整理動作，不得只寫籠統的 `arrange hair`。
- `單手往後撥瀏海` 必須描述手指把瀏海向後梳理的帥氣整理動作，不再使用含糊的 `brush hair`。
- `拉下上身服裝整理` 描述單手輕輕將已穿著的上身服裝向下拉並整理，讓衣料自然回位；不指定衣物部位、肩膀是否露出或服裝款式。沿用原 `hand-adjust-off-shoulder-top` ID，舊英文僅保留在 `legacyPromptAliases` 作 Markdown 匯入解析。
- `雙手上拉上衣露出胸下緣` 是獨立的手動選項：雙手抓住上身服裝前側下擺的左右兩側，從腰部上拉到肋骨上緣，衣料停在胸部下三分之一處，胸下緣可見而胸部上方仍遮住，服裝保持穿著。使用者須選擇適合上拉的上身服裝；不進入隨機池，不綁定服裝款式、頭部、神情或拍攝角度。限站、坐、跪姿；腰上、牛仔中景、全身與固定構圖保留動作，胸上及更緊的裁切省略動作文字但保留原選擇。
- `雙手遮住胸部` 是獨立手動手勢，沿用 `hands-cover-breasts` ID：雙手抬至胸前、掌心各自覆住一側乳頭，手指自然放鬆貼在胸部。動作不涉及上衣、衣料或肩線，也不依賴已選上身服裝；不進入隨機池、不綁定頭部、表情或拍攝角度。限站、坐、跪姿；胸上、腰上、牛仔中景、全身與固定構圖保留動作，頭肩及更緊的裁切省略動作文字但保留原選擇。
- `雙手拉開外套（雙肩滑落）` 是獨立的手動選項：雙手在胸口附近抓緊已敞開外套的前緣並向外大幅拉開，同時外套領口和肩線滑到雙側上臂，雙臂仍留在袖內，前片形成兩片寬大的敞開布面。動作來源只描述外套與手臂的互動，不綁定外套款式、顏色、內搭、人物或場景。未明確指定外套開合／穿法時，這個動作使已選外套解析為 `敞開穿` 與 `雙肩露出`；明確鎖定的開合／穿法仍保留。限站、坐、跪姿，不進入隨機手部池；胸上至全身與固定構圖保留動作，頭肩及更緊的裁切省略動作文字但保留原選擇。
- `雙手把褲子或裙子的褲頭往上拉` 的公開 Prompt 必須使用服裝類型中性的正向說法：雙手輕抓腰部兩側衣料，小幅向上調整至自然位置。不得在新公開文字中並列 `pants or skirt`、虛構 `belt loops`，或重複往下拉／脫下的否定概念；舊文字只作 `legacyPromptAliases` 解析。
- `單手拿著眼鏡`、`單手把眼鏡拉下`、`咬著眼鏡腳` 都要求眼鏡是已存在的穿戴配件；其中咬眼鏡腳要寫明鏡腳輕放齒間、鏡框取下後自然垂在臉頰旁。
- 服裝／配件條件由手部 option metadata 與 shared random compatibility resolver 同步執行：服裝整理與上拉需有明確選定的上衣、洋裝、外套、套裝或特殊穿搭；褲頭／褲袋需有褲或裙，外套口袋需有外套，眼鏡互動需有眼鏡。胸前遮擋手勢不依賴上身服裝。只有 required role 明確解析為 `present` 時才可進入隨機池，`absent`、`unknown` 或隨機尚未解析都會排除，以免公開 prompt 虛構不存在的服裝／配件。這只限制隨機候選，不覆寫使用者明確手勢 lock。
- 胸上、腰上、牛仔中景與全身／固定構圖使用同一份 `visibleBuckets` metadata 投影；臉部接觸與眼鏡互動的隨機候選會避開背面／後三分之四與鳥瞰角度。
- 其餘下身接觸、遮臉、舊扶眼鏡、抓褲腰等低泛用手勢保留為 `uiHidden: true`、`randomEligible: false` 的退役解析項，供既有 restore／parser 使用但不再出現在新 UI 或隨機池。三個自拍 ID 為公開手動選項，不屬於 `uiHidden` 退役池；本批鏡子自拍僅搬至道具，其餘兩款仍在手部。
- 手持道具類應描述手上有什麼，不要不必要地綁死道具位置。例如 `手持冰咖啡`、`手持香菸` 由模型依姿勢與構圖自然決定位置。使用者核准的 `手持波板糖` 是指定位置的例外：單手握糖棒，扁平圓形糖面放在嘴唇正前方、部分遮嘴，鼻眼保持可見；不指定左右手，不加入咬糖或含糖。沿用 `hand-hold-whirly-lollipop` ID，舊完整英文保留為 `legacyPromptAliases`；`face_action` 使背面／後三分之四的隨機候選排除這項，明確手動選擇仍保留。支援的主輸出與胸上衍生沿用同一 canonical pose，頭肩及更緊裁切省略動作文字但保留選擇，全身角色參考仍為自然站姿。詳見 [嘴前波板糖規格](whirly-lollipop-mouth-v1.md)。
- 若手部 / 道具動作需要更寬構圖，應保留相容性 tags，例如 `prop_action`、`face_action`、`eyewear_action`、`wardrobe_action`、`leg_focus_action`。

Pose Composer `接觸 / 支撐` legacy policy：

- 低泛用、場景綁定或已被新版泛用 anchor 取代的舊選項不得直接刪除；設為 `uiHidden: true`、`randomEligible: false`，使其不出現在新 UI、也不進入隨機候選。
- 這類 hidden anchor 的既有 ID 仍須能由 saved card / import / normalize 明確還原並產生原本 prompt；只有另有相容 migration 時才可改映射。

### 6.3 舊特殊動作的相容保留

狀態：`specialActionId` 目前已從 PAGE1 `B 神情姿態` 的獨立 UI 欄位隱藏。資料仍保留在 `knowledge_base/catalog/Character/` 與 `database.json`，用途是 legacy saved cards / restore 遷移與回溯相容；本輪不刪除、不搬移、不重新公開，P5b 持續暫緩。

維護規則：

- 不再新增新的 `特殊動作` 選項。
- 新需求先分為完整指定動作、現行可搭配手勢或拍攝方式；依 §2 的來源及現行 UI 契約處理，不新增到退役 Pose Composer 欄位。
- 完整身體姿態走 specifiedActions 的部位子句與支撐契約；自由支撐等尚無現行能力的需求先另行決策，不能以補資料視為功能已存在。
- 舊引擎仍有 specialActionId → Pose Composer 的相容解析；PAGE1 工作台另由 retiredPoseLocks 清除退役欄位，並將可辨識的自拍轉成拍攝方式。不要以舊轉換配方新增 migration 或推定畫面會恢復舊姿勢；需要改變舊資料行為時另提範圍與案例，本批不重開 J12／P5b。

以下為舊特殊動作保留清單的歷史紀錄，共 23 個非空選項；不是現行公開新增入口：

- `塗口紅`
- `塗歪口紅`
- `喝冰咖啡`
- `咬著波板糖`
- `抽煙`
- `整理絲襪`
- `前傾抓住褲腰`
- `側坐單手後撐`
- `抱膝托腮坐姿`
- `仰躺雙手微抬`
- `跪坐回眸撩髮`
- `半脫上衣整理肩線`
- `隨性癱坐在雕花單人絨布沙發上`
- `趴臥滑手機`
- `靠牆站立`
- `靠牆坐姿`
- `靠牆後仰站姿`
- `靠牆仰躺抬腿`
- `側身斜躺伸腿`
- `跪姿前傾倚靠高背`
- `四足跪姿前傾`
- `抱枕俯臥回眸`
- `分腿跪坐仰視`

新增規則：

- 英文 prompt 必須 <= 55 words，且 <= 360 characters。
- 中文 `desc` 必須短，目標 <= 100 characters。
- 使用明確動詞與物件接觸，例如 `holding`、`biting`、`leaning`、`pulling`、`resting against`。
- 需要場景支撐的動作可以保留，但 prompt 只描述必要支撐物，不自動指定完整場景。
- 道具動作要明確道具可見性與接觸點。
- 全身動作要明確肢體結構，避免只寫情緒。

特殊動作類型：

- 道具或臉部互動：口紅、冰咖啡、波板糖、香菸。
- 穿搭整理：整理絲襪、半脫上衣整理肩線。
- 大型支撐物或場景物件：沙發、牆面、高背、抱枕。
- 完整身體動作：趴臥、跪姿、四足跪姿、分腿跪坐等。

非社群特殊動作規則：

- 通常會取代一般 `poseId`。
- 如果行為本身已經決定全身姿勢，不要同時要求一般 pose。

## 7. 特殊角色

特殊角色可以覆蓋身份基底與一般穿搭。它可以使用較長描述，因為它需要完整定義角色外觀、材質與真實世界融合方式。

目前固定選項與 id：

- `skeleton` / `黑骷髏`
- `white-skeleton` / `白骷髏`
- `sengoku-samurai` / `日本戰國武士`
- `european-knight` / `歐洲騎士`
- `female-android` / `女性人形機器人`

行為規則：

- 選中特殊角色時，人物數量強制為 1 位。
- 特殊角色會 suppress normal wardrobe output。
- 戰國武士、歐洲騎士不保留一般髮型與髮色控制。
- 女性人形機器人保留髮型與髮色控制。
- 神情與姿勢仍可和特殊角色共存。
- 場景、環境光、光線表現、攝影與成像仍由 B/C/D 區控制。

角色卡 `characterProfileId` 是 A 區第三個獨立入口，和特殊角色共用 dedicated subject 生成路徑，但不放在 `specialSubjectId` 選單中。

目前固定角色卡與 id：

- `character-rika` / `11_Rika`
- `character-48g` / `48_G`
- `character-philippa` / `29_Philippa`
- `character-lily` / `07_Lily`
- `character-hinata` / `06_Hinata`
- `character-rin` / `38_Rin`
- `character-sakura` / `12_Sakura`
- `character-sui` / `03_Sui`
- `character-yuri` / `02_Yuri`
- `character-hina` / `37_Hina`

角色卡 `character-profile` 規則：

- 角色卡用於固定原創角色身份、臉、髮型、身形與招牌穿搭。
- 角色卡會 suppress normal wardrobe output，避免一般穿搭稀釋角色設定。
- 角色卡不保留一般髮型與髮色控制，髮型髮色寫在角色卡身份描述中。
- 角色卡的姿態搭配依現行指定動作、接管與排除規則；舊特殊動作／Pose Composer 記錄只在既有相容路徑保留，不重新公開舊控制。
- 角色卡選項使用圖片 picker 顯示，`meta.referenceImage` 應指定單張代表正面照 public path；完整 reference sheet 仍放在 `referenceImages` metadata。
- 角色卡不應使用 `unknown anomalous figure` 共享融合句；應使用角色一致性與 reference sheet guidance。
- 每張角色卡可包含 `referenceImages` metadata，記錄 face-turnaround、full-body、expression-sheet 等來源。

創作方向：

- 像一個未知角色突然出現在真實現代世界中。
- 自然融入選定場景，而不是自己帶出戰場、城堡、實驗室或博物館。
- 強調真實比例、接觸陰影、環境光影響、材質細節與 live-action photographic realism。

共享融合句應由 prompt assembly 加入，不要每列重複：

```text
an unknown anomalous figure appearing naturally inside a real contemporary environment, photographed as if genuinely present in the same physical space, grounded by realistic scale, contact shadows, ambient light, and ordinary surroundings
```

長度建議：

- 骷髏類：45-85 English words。
- 歷史武士與騎士：80-130 English words。
- 女性人形機器人：100-160 English words。
- 共享融合句：25-45 English words。

MJ 專用投影規則：

- `en` 是 Gpt／Grok-Z 的完整特殊角色來源；不要為了 MJ 字數直接刪改它。
- 需要 MJ 優化的特殊角色，可以在同一個 option 增加 `mjPromptByBucket`，由 `compositionVisibility.bucket` 選擇 `faceDetail`、`headShoulders`、`chestUp`、`mediumWaist`、`cowboyKnee` 或 `fullBody` 描述。
- MJ 投影只保留角色身份、主要材質與少量可辨識標誌；不得帶入與目前裁切不相容的 `full-body`、手腳、下半身或武器描述。
- MJ 版本不得使用 `model-decided`、`let the image model decide` 或多組互斥選項清單；需要穩定的畫面結果時，應在投影中選定單一正向視覺錨點。
- 目前 `日本戰國武士`、`歐洲騎士`、`女性人形機器人` 與黑／白骷髏已使用上述規則；Gpt／Grok-Z 仍保留完整甲冑、騎士板甲、機械關節、骷髏骨架與骨色來源，只有 AI／MJ 與 `MJ 胸上特寫照` 使用裁切相容的精簡版本。

負面詞規則：

- 避免 `not anime`、`not cosplay`、`not fantasy armor`、`not toy-like`。
- 改用 `live-action photographic realism`、`practical physical construction`、`documentary-real material detail`、`realistic robotics and synthetic material construction`。
- 若未來真的需要負面詞，必須先有明確 regression 測試。

## 8. 改名、合併與舊資料相容

分類 JSON 的 id 已凍結，改名不得重發 ID；legacyIds 與登記歷史必須保留。排序仍影響顯示／抽樣，合併或退役須另立相容規格。

維護規則：

- 優先 append 新選項，不任意插入中間。
- 改名、合併、移除時必須加入 legacy mapping。
- 舊選項應 map 到最接近的新選項，不要掉回 `全無`。
- 舊 `poseHandId` 道具 lock 必須遷移到 `posePropId`；legacy anchor 則依 `uiHidden` / `randomEligible` policy 保留可還原性。
- 社群自拍類舊姿勢若被拆分，應同時保留身體姿勢與 `specialActionId`。

目前相關 mapping 區域：

- `CHARACTER_IDENTITY_LEGACY_OPTION_MAP`
- `CHARACTER_EXPRESSION_POSE_LEGACY_OPTION_MAP`
- `CHARACTER_EXPRESSION_POSE_LEGACY_SOCIAL_POSE_MIGRATIONS`

特殊角色舊 subject count lock 也需要支援，例如舊的 `subjectCount: white-skeleton` 應轉為：

```js
{
  subjectCount: '1',
  specialSubjectId: 'white-skeleton'
}
```

舊版角色卡若曾存在於 `subjectCount` 或 `specialSubjectId`，需轉為：

```js
{
  subjectCount: '1',
  specialSubjectId: 'none',
  characterProfileId: 'character-48g'
}
```

## 9. 新增選項流程

新增一般 A 區選項：

1. 確認它屬於哪一個欄位，不跨欄位混寫。
2. 檢查現有選項是否已能覆蓋，能合併就不要新增。
3. 在 `knowledge_base/catalog/Character/` 依 index 指定檔新增或修改 JSON 紀錄。
4. 跑 `python3 scripts/sync_to_json.py`。
5. 改名或英文調整先保留舊 alias；映射資料維護 catalog/legacy_mappings.json，需改 runtime 還原時另驗 engine 消費者。合併／刪除不由本流程自動授權。
6. 更新對應測試的標準選項清單或 prompt 斷言。
7. 跑完整驗證。

新增特殊角色：

1. 在 `SPECIAL_SUBJECT_OPTIONS` 新增固定 id、zh、en、count、specialSubject 類型。
2. 確認是否需要新的特殊生成路徑或 sanitizer。
3. 不要讓特殊角色自帶場景。
4. 確認是否 suppress wardrobe、是否保留 hair controls。
5. 更新 `engineSpecialSubjects.test.js`。
6. 跑完整驗證。

新增角色卡：

1. 先依 [角色身份規格](character-card-facial-identity.md) 確認 ID、四個永久錨點及相容 identityAndBody，維護 characterProfiles.js。
2. 依 [B3 維護責任](b3-maintenance-ownership-v1.md) 維護 characterWardrobeSources.js 的同角色來源與組合配方；PAGE2 metadata 留在 characterCardLab.js。
3. 核對 midjourneyCardItemNames.js、character_reference_manifest.json 與 engine 的角色顯示順序，不複製第二份完整來源。
4. 補身份／圖層集合、來源共用、舊收藏原文、PAGE1／PAGE2 輸出與圖片驗收；新內容另建證據，不重錄舊角色基準。

新增現行指定動作：

1. 讀 expression-pose-v2、pose-ui-v2、C3 及對應家族規格，核對實際 specifiedActions 與 UI 消費者；舊 specified-actions-v1／v2 是演進紀錄，非現行完整選單。
2. 確認穩定 ID、分類、中文說明、分部位英文子句、手勢／表情／頭部接管與支撐需求，不重複抄寫舊 actionPoseCards 已有來源。
3. 分開審閱手動可見性、驗收狀態與隨機資格；新增不自動 accepted 或加入隨機。既有場景／鏡位排除及抽樣節奏保持。
4. 依家族驗證裁切、固定場景接管、雙人隔離、選值保存、舊 ID／公開原文與全輸出；圖片有新增時另查資產流程。用新案例及相同 seed 比較，不改歷史基準。
5. 若需求必須新增 UI 能力或解除既有禁用，先說明範圍，不透過舊 Pose Composer 欄位繞過。

## 10. 測試與驗證

依修改範圍更新或新增測試：

| 修改範圍 | 主要測試 |
| --- | --- |
| 身份基底、體態、五官、髮型、髮色 | `webapp/src/lib/engineCharacterIdentityBase.test.js` |
| 神情、姿勢、社群自拍相容 | `webapp/src/lib/engineExpressionPoseCleanup.test.js` |
| 特殊動作 prompt 與 meta tags | `webapp/src/lib/engineSpecialActionCleanup.test.js` |
| 特殊角色 | `webapp/src/lib/engineSpecialSubjects.test.js` |

領域回歸命令（另須依 root AGENTS 補齊 catalog／歷史 ID、Prompt Quality、相同 seed strict audit、受影響歷史回放與六工作區桌手機驗收；下列舊清單不是全部閘門）：

```bash
cd webapp
node --test src/lib/engineCharacterIdentityBase.test.js
node --test src/lib/engineExpressionPoseCleanup.test.js
node --test src/lib/engineSpecialActionCleanup.test.js
node --test src/lib/engineSpecialSubjects.test.js
npm test
npm run lint
npm run build
git diff --check
```

允許既有 Vite chunk-size warning；其他錯誤需修正。

躺姿現在採用兩層結構：`poseOrientationId` 提供三個主要方向 `仰躺`、`側躺`、`趴臥`，`poseArrangementId` 提供九個獨立的身體／腿部變化：`自然伸展`、`雙腿屈起`、`身體微蜷`、`上半身半躺`、`上半身撐起`、`下半身側轉・雙腿交疊`、`下半身側轉・雙腿分開`、`單腿交疊伸展`、`雙腿屈起交疊`。主要躺姿不綁定鳥瞰鏡頭；鏡頭仍由攝影設定獨立控制。`自然伸展`、`雙腿屈起`、`身體微蜷` 可用於三種方向；`上半身半躺` 只進入仰躺；`上半身撐起` 只進入側躺與趴臥；後四個腿部變化只進入仰躺。`自然伸展`、`雙腿屈起` 與後四個仰躺腿部變化屬於下半身幾何，在胸上／腰上裁切應 `omit`；`身體微蜷`、`上半身半躺` 與 `上半身撐起` 提供可見的上半身投影片段，其中 `身體微蜷` 必須明確表達膝蓋靠近胸口與脊椎圓弧的大幅度緊密蜷曲。全身、unconstrained 與 fixed composition 保留方向與身體變化的完整 canonical pose。舊躺姿專用 arrangement ID 保留但設為 `uiHidden: true`、`randomEligible: false`，供 Saved Cards、匯入與明確 restore 還原。

躺姿公開英文使用直接、正向的視覺片語：側躺與趴臥仍使用 `side-lying position, torso turned onto one side`、`prone position, torso facing downward`；仰躺改用表面主導的自然句型，不再輸出 `supine position` 或其他方向控制語，改由 `She lies on ... that dominates the composition` 表達「她躺在主要支撐面上」。方向片語只描述軀幹朝向，不自行指定臉部方向或具體支撐物；頭部、手部與接觸／支撐由各自獨立選項負責。身體／腿部變化使用 `her body resting in a relaxed extended line with the legs resting naturally`、`both of her knees comfortably bent and resting naturally`、`her body deeply curled inward, her knees drawn close toward her chest and her spine rounded into a tight compact shape`、`her upper body slightly raised in a gentle half-recline`、`upper body raised into a supported incline`，以及四個仰躺專用的下半身幾何片語；只描述身體幾何，不加入鏡頭、視線或內部控制語。`身體微蜷` 必須表達膝蓋靠近胸口、脊椎圓弧與緊密收縮，避免只寫成輕微內縮。仰躺手部保留「雙手自然放在身側、一手放在頭後、一手放在腹部、雙手向頭頂伸展、雙手合掌靠在臉側」；其中 `仰躺雙手向頭頂伸展` 在 Chest-up／Medium 使用專屬投影片段，保留雙臂向頭頂延伸，但允許前臂或手自然延伸到畫框上緣外，不強制完整手掌入鏡；全身、Cowboy、unconstrained 與 fixed composition 仍使用完整手勢來源。側躺與趴臥各使用自己的下側手臂／身前／臉側／肘部支撐選項。共用手部與頭部選項在躺姿隨機池停用，但舊 ID 仍可明確還原。仰躺是特殊的表面主導模式：PAGE1 UI 將 `固定構圖場景`、`場景基底`、PAGE3 空景架構與其匯入／可見文字欄位顯示為 `全無` 並停用；生成 prompt 與 selection/export 同樣輸出 `none`，但公共 prompt 不輸出 `none`、`全無` 或場景控制語。只有 `環境光線` 保持可操作。仰躺的 `接觸／支撐` 選項改為獨立表面池：床、榻榻米、地板、乾浴缸、沙發、草地、水泥地、白色細沙沙灘與清澈海面，另保留水中／水邊支撐；每個表面可附一個簡短生活感環境句，並由支撐面主導構圖。所有帶有 `supineSurfaceLed` 的仰躺表面在任何 composition visibility bucket 都必須保留完整表面身份與環境句；Face Detail／Head Shoulders 雖維持一般姿勢幾何省略，仍不得移除表面來源，Chest-up／Medium 也不得將表面縮短成不具身份的通用支撐語。`在水中` 必須明確描述人物仰漂在清澈水面、身體部分浸水，以及皮膚、衣物與頭髮的濕潤狀態；`海面上` 必須描述人物仰漂於清澈的土耳其藍淺海、身體部分浸水且濕潤，並保留水面漣漪與水下珊瑚礁。水泥地使用水泥沙包、木材與鋼材等工地元素，榻榻米使用隨意擺放的日式坐墊與日本雜誌。切離仰躺回站、坐、蹲、跪、側躺或趴臥時，UI 會恢復切換前的場景／固定構圖值。Chest-up／Medium projection 仍只輸出畫面可見的上半身片段；下半身變化不回寫到胸上／腰上裁切。

## 11. Review Checklist

送出前請確認：

- 選項是否真的屬於 A 區，而不是 B 場景、C 光線或 D 攝影。
- 英文 prompt 是否短、清楚、正向。
- 是否避免了動畫、cosplay、fantasy、plastic wig、childlike 等不穩定方向。
- 是否沒有在體態、五官、髮型、髮色中偷渡表情、姿勢、服裝、場景。
- 是否沒有在神情中偷渡姿勢，或在姿勢中偷渡視線。
- 特殊動作是否有必要的 meta tags，社群拍攝動作是否可與 pose 共存。
- 特殊角色是否自然融入現代真實場景，而不是自己指定場景。
- 改名或合併是否保留舊 saved lock 相容性。
- 測試是否覆蓋新行為與舊資料遷移。
