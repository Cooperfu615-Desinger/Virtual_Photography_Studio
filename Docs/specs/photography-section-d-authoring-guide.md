# D 攝影與成像新增與維護規格

## 2026-12-13　鏡位與穿搭連動

畫面入口為「E 攝影成像」。環繞角以人物為左右基準，先套用機位修正與姿勢接管，再區分頭部、軀幹及骨盆方位。相機俯仰與景別不會自行旋轉衣物。確定新機位時核對 [朝向與遮擋規則](prompt-engine-wardrobe-v2.md) 及 [特殊拍攝案例](../../webapp/src/lib/engine/wardrobeCapture.test.js)，同測躺姿、回眸、自拍、抓拍、站台與車廂。新增或修改攝影文字也需測試八方位純文字匯入，避免再生成時遺失方位。

## 現行入口：攝影與成像（2026-11-01）

先讀 [新 session 導引](../session_onboarding.md)與 [Catalog 操作](../../knowledge_base/catalog/README.md)，確認實際 main／未提交內容，再讀本領域專屬規格。Regional／CameraLighting 的一般目錄由 JSON 維護；舊相機 profile 為相容來源，不重新公開。C2 長度規則與 C7 人工／隨機配對契約分開；相容政策審閱表不是另一份可自由修改的正式內容來源。

下方日期補記及明示「歷史」的區塊保留當時數量、排程及驗收範圍；A～E、Phase 4 與 C 類本輪已結案，不能把舊「未開始／另批」當成新待辦。現行效力由 current_project_state 與專屬規格承接。指南檔名的分區字母為歷史領域命名，新增時依實際 UI 和來源判定。

## 歷史日期補記與適用邊界

2026-10-31 C7第二批：一般PAGE1單人預設目錄的風格／成像隨機配對遵循[黑白／彩色相容規格](c7-color-pairing-v1.md)。手動值與全無保持；精確來源審閱表不取代catalog semantic，不因低飽和、人物或物體顏色推論黑白。修改已審閱英文時須重審相容政策及抽樣節奏，未知原句維持open。其他模式與艾爾莎場所規則未放寬。

2026-10-30 C2：本文件長度數值為編寫建議，非自動截斷或補字門檻。共用計詞、分類責任、具來源指紋的例外與唯讀診斷依 [C2 長度政策](c2-authoring-length-policy-v1.md)；已核准的專屬來源及必要結構優先。未分類項目須另審，不沿用早期腳本自行設定的門檻。本批不改任何公開英文。


2026-10-25 E 舊映射來源規則：已授權集中 22 張映射表與 2 個舊分類常數，來源為 `knowledge_base/catalog/legacy_mappings.json`，同步生成 `webapp/src/data/legacyMappings.json`。engine 保留 5 處載入時 `.map()`、`new Map()`、slugify、匹配順序及靜默找不到的退路；renderer 文字仍在原位。分類／文字目標須通過 fieldKind 參照驗證，歷史 ID、別名及 first-match 不得隨意變更。永久 pre-E 基準與還原案例不重錄，流程見 [catalog 操作](../../knowledge_base/catalog/README.md)。此段取代下方 D 歷史紀錄的「E 未開始」狀態；P5b 仍未開始。

2026-10-25 D 語意來源規則：正式分類 JSON 每筆必填並審閱 `meta.semantic`，保存 tags 及該分區的 family／visibility／minVisibility／archetype 等語意欄位。更改 zh／en／desc 須註明語意是否需要變動；請以 `scripts/suggest_catalog_semantics.mjs <id>` 在副本上比較推論建議，不自動覆寫決策。既有值、鍵序、tag 順序與 null 保留；專用欄位和 source meta 仍獨立。正式資料不再靠修改 infer*Meta 生效；缺少 semantic 的歷史／自訂 library 才使用退路。新增／修改須同步 schema 與 field_mapping 並驗證，完整步驟見 [catalog 操作流程](../../knowledge_base/catalog/README.md)。本次只搬移語意，不修正既有問題，不啟動 E 或 P5b。

原指南基底日期：2026-07-07（歷史；現行入口更新於 2026-11-01）

2026-09-28 核准例外：[車站固定構圖 v1](station-fixed-composition-v1.md) 的三組新場景開放焦段，環繞欄位僅描述人物面向；相機取景軸線固定、俯仰仍可變。既有固定構圖與普通場景規則不變。

這份文件定義 PAGE1 `D. 攝影與成像` 的新增、修改、合併與測試規則。後續新增攝影師風格、構圖景別、相機視角、拍攝方位、相機 profile、鏡頭焦段、光圈 / 景深、快門 / 動態殘影、光學效果或底片 / 成像 rendering 時，請先依照本規格檢查責任邊界、prompt 寫法、舊資料相容性與測試覆蓋。

## Optional silence and ratio retirement (2026-09-26)

焦段、成像模擬等既有「全無」只省略該設定描述，不補入預設鏡頭或底片。隱藏的 PAGE1「畫面比例」停用一般設定與隨機抽樣，新 lock 預設 `none`；舊明確比例仍可讀取還原，空值／random 正規化成 none。DLL PIC Pro 生成比例、F MJ 參數、胸上輸出的固定 `4:5` 與全身角色照 `9:16` 不變。


## 1. 核心原則

D 區只負責「照片怎麼被拍、用什麼攝影語言與成像質感呈現」。它不應該偷渡人物長相、體態、神情、姿勢、服裝、場景基底、天氣、環境光條件或人物受光方式。

整體攝影主線維持：

- 攝影師風格負責影像語言、色彩節奏、編輯感、人物距離感與觀看方式。
- 構圖與視角負責裁切範圍、相機高度、俯仰、傾斜與人物相對鏡頭的方位。
- 相機 profile 負責器材系統、常見視角、操作感、對焦反應與基礎捕捉特性。
- 鏡頭焦段負責視角、透視、壓縮、變形、工作距離與焦平面特性。
- 光圈 / 景深負責 f-stop 語言、焦平面厚薄、前後景離焦程度與主體背景分離。
- 快門 / 動態殘影負責快門速度語言、動作凍結、背景拖影、主體拖影、全畫面慢門與後簾同步閃光殘影。
- 光學效果負責鏡頭、濾鏡、散景光斑、flare、暗角、色差、前景遮擋等可見光學現象。
- 底片 / 成像 rendering 負責色彩、階調、顆粒、黑位、亮部 roll-off、動態範圍與低畫質媒介質地。

Prompt 應使用短而準的英文片語。中文描述用來幫助維護者理解攝影方向，英文 prompt 用來控制生成結果。

> C 來源規則（2026-10-25）：下列目錄路徑依 `knowledge_base/catalog/index.json` 找到分類檔。維護永久 `id`、有序 `legacyIds` 與 `id_registry.json`；新 ID 用英文 kebab-case 並登記 active，舊 frozen 不重發／刪除。同步前設定受信任的歷史完整 SHA，執行 schema/history 與八份產生物檢查（六份 Markdown、database.json 與 legacyMappings.json）。Markdown 總覽唯讀；順序仍屬顯示／抽樣行為，不能任意重排。A 快照保持封存；核准產品變更另建有審查理由的 revision，不能重錄以消除遷移差異。完整命令及新增列 layout 要求見 [catalog 操作流程](../../knowledge_base/catalog/README.md)。

## 2. 資料來源

| 控制項 | 主要來源 | 備註 |
| --- | --- | --- |
| 攝影風格 `styleId` | `knowledge_base/catalog/Regional/` | 編輯後需同步到 `webapp/src/data/database.json`。 |
| 構圖景別 `framingId` | `knowledge_base/catalog/CameraLighting/` 的 `景別構圖 (Framing)` | 編輯後需同步到 `webapp/src/data/database.json`。 |
| 俯仰角度 `angleId` | `knowledge_base/catalog/CameraLighting/` 的 `相機視角 (Angle)` | 編輯後需同步到 `webapp/src/data/database.json`。 |
| 環繞角度 `orbitId` | `knowledge_base/catalog/CameraLighting/` 的 `拍攝方位 (Orbit Angle)` | 編輯後需同步到 `webapp/src/data/database.json`。 |
| 鏡頭焦段 `lensId` | `knowledge_base/catalog/CameraLighting/` 的 `鏡頭焦段 (Focal Length)` | 編輯後需同步到 `webapp/src/data/database.json`。 |
| 光圈 / 景深 `apertureId` | `knowledge_base/catalog/CameraLighting/` 的 `光圈 / 景深 (Aperture & Depth of Field)` | 編輯後需同步到 `webapp/src/data/database.json`。 |
| 快門 / 動態殘影 `shutterId` | `knowledge_base/catalog/CameraLighting/` 的 `快門 / 動態殘影 (Shutter & Motion Blur)` | 編輯後需同步到 `webapp/src/data/database.json`。 |
| 光學效果 `opticalEffectId` | `knowledge_base/catalog/CameraLighting/` 的 `光學效果 (Optical Effects)` | 編輯後需同步到 `webapp/src/data/database.json`。 |
| 舊相機 profile | `webapp/src/lib/engine.js` 的 `CAMERA_SYSTEM_OPTIONS` | 八筆歷史相容來源，不公開；不走分類 JSON sync。 |
| 成像模擬 / 調色 `filmId` | catalog 的 `底片與相機模擬 (Camera & Film Simulation)` | 公開25筆 rendering 加全無；分類舊名稱與ID保持。 |
| 舊資料相容 | `webapp/src/lib/engine.js` | engine消費 `knowledge_base/catalog/legacy_mappings.json` 同步的 `CAMERA_FILM_LEGACY_OPTION_MAP`／`CAMERA_PROFILE_RENDERING_MIGRATIONS`；組裝與還原仍在engine。 |
| 測試 | `webapp/src/lib/enginePhotographyImagingCleanup.test.js`、`engineGrokScenePriority.test.js`、`engineLightingCompatibility.test.js` | 依修改範圍更新。 |

JSON 正式來源同步流程（先設定已審查的 `REGISTRY_BASE_COMMIT`）：

```bash
python3 scripts/sync_to_json.py
```

同步後需確認 `webapp/src/data/database.json` 只有預期分類改動。相機 profile 是 code-defined歷史來源；本批不新增、不重新公開。相容來源變更仍須測試。

## 3. Prompt 寫法總則

攝影師風格英文 prompt 建議格式：

```text
Inspired by photographer name, image-language phrase, tonal palette, editorial rhythm, viewing distance or texture cue
```

構圖與視角英文 prompt 建議格式：

```text
shot size or camera geometry, crop boundary, camera height or viewing direction, perspective effect
```

歷史相機 profile 英文格式（供追溯，不是現行公開新增入口）：

```text
camera system profile, sensor or body trait, common lens perspective, shooting response, capture character
```

鏡頭焦段英文 prompt 建議格式：

```text
shot on focal length or lens type, field of view, perspective or compression behavior, working distance or distortion cue
```

光圈 / 景深英文 prompt 建議格式：

```text
f-stop-style depth cue, focus plane thickness, foreground or background defocus behavior, subject-background separation
```

快門 / 動態殘影英文 prompt 建議格式：

```text
shutter-speed look, frozen or smeared movement behavior, sharp subject or moving subject cue, motion trail or flash-drag result
```

光學效果英文 prompt 建議格式：

```text
optical artifact or filter effect, visible frame behavior, highlight or focus response, boundary cue
```

底片 / 成像 rendering 英文 prompt 建議格式：

```text
film stock or rendering type, color response, contrast curve, grain or sharpness, highlight and shadow behavior
```

描述應該：

- 使用真實攝影語言，例如 framing、camera height、field of view、micro-contrast、highlight roll-off、film grain。
- 讓每個欄位只負責自己的攝影層級。
- 保持 prompt 可組合，不讓單一選項把其他 D 欄位覆蓋掉。
- 對需要穩定的光學效果使用短 guard，例如 `lens-only` 或 `clear opening toward the subject`。

描述應避免：

- A 區人物詞：beautiful face、sexy body、cute expression、heroic presence、vulnerable mood。
- B 區穿搭詞：dress、jacket、boots、accessory。
- C 區場景詞：street corner、studio background、hotel room、forest、beach。
- C 區環境光與人物受光詞：rainy sky、sunset environment、rim light on the subject、key light direction。
- 情緒替代幾何：`dominance`、`vulnerable`、`cute`、`unsettling`、`cinematic tension` 不應出現在構圖與角度。
- 底片欄位寫相機型號，或相機 profile 寫完整底片色彩。

長度建議：

- 攝影師風格：14-26 English words。
- 構圖景別、相機視角、拍攝方位：6-18 English words。
- 歷史相機 profile：12-24 English words，僅保留原編寫參考，不納入catalog rendering診斷。
- 鏡頭焦段：12-24 English words。
- 光圈 / 景深：10-22 English words。
- 快門 / 動態殘影：10-24 English words。
- 光學效果：10-26 English words。
- 底片 / 成像 rendering：10-24 English words。

## 4. 攝影師風格

攝影師風格負責整體 image language。它可以帶出攝影師的色彩傾向、編輯感、距離感、快照性、雜誌性、日記性、商業完成度或藝術張力，但不應直接指定相機、鏡頭、底片或場景。

目前主線：

- 日系與東亞寫真語言：Mika Ninagawa、Yoshihiko Ueda、Osamu Yokonami、Rinko Kawauchi、Masumi Ishida、Orie Ichihashi、Yoko Takahashi、Kishin Shinoyama、Chikashi Suzuki、Yuki Aoyama、Yuhki Toyama。
- 國際時裝與肖像語言：Paolo Roversi、Ellen von Unwerth、Richard Avedon、Alec Soth、Wolfgang Tillmans、Leslie Kee、Guy Bourdin、Miles Aldridge、Elsa Bleda。
- 親密、粗糙、黑白與藝術語言：Nan Goldin、Juergen Teller、Sally Mann、Daido Moriyama、Nobuyoshi Araki、Eikoh Hosoe。

新增規則：

- 英文 prompt 以 `Inspired by ...` 開頭。
- 描述 image language，不描述角色身份。
- 可以寫 tonal palette、editorial rhythm、negative space、snapshot energy、diaristic tone、commercial polish。
- 若攝影師風格包含光線語言，只能作為風格傾向，例如 `direct-flash image language`，不能替代 C 區光線表現。
- 不指定具體相機型號、鏡頭焦段、底片型號或場景地點。
- 避免 `sensual`、`skin rendering`、`body tension` 這類容易落到 A 區人物或身體設定的詞。

範例語氣：

```text
Inspired by Chikashi Suzuki, relaxed fashion editorial on film, youthful candid immediacy, soft everyday realism, muted natural tones, delicate film grain
```

## 5. 構圖與視角

構圖與視角分成三層：

| 欄位 | 責任 |
| --- | --- |
| `景別構圖 (Framing)` | 畫面裁切範圍、人物可見比例、背景參與量。 |
| `相機視角 (Angle)` | 相機高度、俯仰、鳥瞰、正上方或荷蘭角。 |
| `拍攝方位 (Orbit Angle)` | 人物相對鏡頭的正面、側面、背面、前後斜側。 |

維護規則：

- 這三層只能描述 camera geometry，不描述人物情緒。
- `framingId` 可以描述 face dominant、chest upward、knee-up、full body、environmental scale。
- `angleId` 可以描述 camera height、looking upward/downward、vertical perspective、foreshortening、diagonal horizon。
- `orbitId` 可以描述 front-facing、three-quarter、profile、rear view、back view。
- 不使用 `dynamic pose`，姿勢由 A 區控制。
- 不使用 `heroic`、`dominance`、`vulnerable`、`cute`、`unsettling`、`cinematic tension`。
- 新增 close-up 類景別時，必須檢查 close-up lock 限制與 wardrobe lock 行為。

目前特殊行為：

- 部分 close-up framing 會限制或遷移不適合近景的 B/C/A 控制。
- `全身鏡頭` 與特殊動作、穿搭完整度關聯高，新增相近選項要避免破壞 wardrobe visibility。
- `鳥瞰視角`、`正上方俯視鏡頭`、`地面高度鏡頭` 屬於低頻特殊視角，需保留相容性限制。

範例語氣：

```text
low camera angle, looking upward from below eye level, elongated vertical perspective, stronger lower-body scale
```

## 6. 相機 Profile

相機 profile 為歷史相容資料，保留在 `CAMERA_SYSTEM_OPTIONS`；現行公開 `filmId` 為「成像模擬 / 調色」，不列出相機 profile。舊 `filmId` 或 `cameraSystemId` 的八個 profile ID 由 `CAMERA_PROFILE_RENDERING_MIGRATIONS` 遷移到現行成像選項。

歷史相機 profile 使用 `相機｜名稱` 命名（不公開、不隨機抽樣）：

- `相機｜Leica M 旁軸`
- `相機｜Ricoh GR 快拍`
- `相機｜Fujifilm X100`
- `相機｜Sony 全片幅無反`
- `相機｜Canon / Nikon DSLR`
- `相機｜中片幅數位`
- `相機｜空拍機小型感光元件`
- `相機｜手機紀實直出`

歷史描述契約（僅供維護既有相容來源，不授權新增或公開）：

- 相機 label 使用 `相機｜名稱`。
- 英文 prompt 以 `camera profile` 為核心。
- 可描述 sensor/body trait、常見等效焦段、固定鏡頭或可換鏡頭、觀景器/對焦/快門/操作感、capture response。
- 不寫完整底片色彩、顆粒或 film stock，這些交給底片 / 成像 rendering。
- 不寫場景、人物、服裝或光線。
- 如果相機有常見焦段，例如 Ricoh GR 28mm equivalent、Fujifilm X100 35mm equivalent，可以寫在相機 profile，但使用者仍可用 `lensId` 覆蓋或加強視角。

範例語氣：

```text
Ricoh GR compact APS-C camera profile, 28mm-equivalent snap perspective, fast street-snapshot response, high-acutance detail, pocket-camera immediacy
```

## 7. 鏡頭焦段

鏡頭焦段負責 field of view、透視、壓縮、變形、工作距離與焦平面。它不負責相機品牌、底片色彩或攝影師風格。

目前主要選項：

- 廣角：20mm、24mm、28mm、35mm。
- 標準：50mm。
- 中長焦與長焦：85mm、105mm、135mm。
- 特殊鏡頭：Macro、Fisheye、Tilt-Shift、Anamorphic。

新增規則：

- 英文 prompt 以 `shot on ... lens` 開頭。
- 目標 12-24 English words。
- 廣角描述 wide field of view、perspective expansion、edge distortion。
- 標準鏡描述 neutral perspective、minimal distortion、natural proportions。
- 長焦描述 compression、narrow field of view、subject isolation、distant working distance。
- 特殊鏡頭描述其核心光學結果，例如 barrel distortion、tilted focus plane、oval bokeh。
- 不寫情緒，不寫場景，不寫底片，不寫光線。

範例語氣：

```text
shot on 135mm long telephoto lens, strong background compression, narrow field of view, flattened spatial layers, pronounced subject isolation
```

### 7.1 光圈 / 景深與快門 / 動態殘影

光圈 / 景深與快門 / 動態殘影是獨立控制，不應取代鏡頭焦段或光學效果。焦段仍負責透視與視角；光圈負責焦平面與離焦深度；快門負責動作凍結或殘影方式。

維護規則：

- label 可以使用 f-stop 或 shutter speed，但英文 prompt 必須同時描述可見結果，例如 `f/1.4-style ultra shallow depth of field` 或 `1/30s slow-shutter portrait blur`。
- 光圈不寫相機品牌、底片色彩、場景或人物情緒。
- 快門可以描述主體清楚、背景拖影、主體拖影、全畫面拖影或後簾同步閃光，但不要指定場景必須是街道、車流或棚拍。
- `主體動態殘影` 是合法的肖像拍法，不應被自動修正成主體清楚。
- 這兩個控制預設應保持 `全無`，避免所有舊 prompt 在未明確選擇時突然加入強烈光圈或慢門語言。

範例語氣：

```text
f/1.4-style ultra shallow depth of field, razor-thin focus plane, strong foreground and background defocus, large soft bokeh discs
```

```text
rear-curtain flash look, flash-frozen subject edge with trailing motion blur, sharp strobe imprint over slow-shutter drag
```

## 8. 光學效果

光學效果負責鏡頭、濾鏡或介質造成的可見現象。它不是環境光、天氣或場景霧。

目前主要選項：

- 散景與前景光學層：重散景光斑、旋渦散景、貓眼散景、肥皂泡散景、前景遮擋散景。
- 折射與點光源現象：玻璃前景折射、稜鏡折射、星芒光圈。
- flare 與底片邊緣現象：鏡頭光斑、變形鏡頭光斑、局部炫光霧面反差、漏光效果。
- 濾鏡與成像衰減：柔焦濾鏡、霧化高光、暗角、色差、邊緣模糊、中央清晰邊緣拉抹、光學朦朧薄霧。

新增規則：

- 描述 optical artifact、filter、frame edge behavior、highlight behavior、散景形狀或遮擋層次。
- 不描述天氣、天空、場景光線或人物受光方向。
- 不用光學效果重複承接 `光圈 / 景深` 已經負責的淺景深、極淺景深或焦平面厚薄描述。
- `前景遮擋散景` 必須保留「遮住部分畫面」的效果，但不要寫死固定比例。使用 `meaningful partial frame coverage`、`one or more frame edges`、`clear opening toward the subject`。
- `玻璃前景折射` 與 `稜鏡折射` 應強調 transparent / refracted / split-image 等折射語言，不要誤寫成單純前景模糊。
- `星芒光圈` 應聚焦 bright point lights 的繞射星芒，不要重複描述 flare、夜景天空或慢門拖線。
- `中央清晰邊緣拉抹` 應維持中心主體可讀，只把扭曲與拉抹放在周邊外圈。
- `光學朦朧薄霧` 必須強調 lens/filter，例如 `lens-only mist-filter haze`，不要變成環境霧或煙霧。
- 光學效果可以和鏡頭焦段共存，但不要重複寫同一種現象到爆量。

範例語氣：

```text
blurred foreground occlusion near the lens, out-of-focus shapes crossing one or more frame edges, meaningful partial frame coverage, thick near-field bokeh veil, clear opening toward the subject
```

## 9. 底片 / 成像 Rendering

底片 / 成像 rendering 負責色彩、階調、顆粒、黑位、亮部控制、動態範圍與媒介質地。現行 `filmId` 只公開此類成像來源；相機 profile 僅保留舊ID遷移，不混入公開選項。

目前 rendering 類型：

- 真實底片：拍立得效果、Kodak Portra 400、Fujifilm Superia 400。
- 富士與數位色彩：Fujifilm Classic Chrome、Fujifilm Provia、暖白 JPEG 直出、冷調清晰寫實、高動態通透明亮。
- 質地與階調：數位微對比紀實感、高階黑白灰階、復古微對比銳利感、暖膚數位人像、高銳利快照黑位、中片幅數位色深。
- 低畫質媒介：VHS 錄影帶低畫質。

新增規則：

- 不用相機品牌做 label 的核心，除非它是真正不可拆的 film simulation 名稱，例如 Fujifilm Classic Chrome。
- 一般數位 rendering 使用抽象名稱，例如 `高銳利快照黑位`，不要寫成某台相機。
- 英文 prompt 描述 color response、contrast curve、grain、micro-contrast、highlight retention、shadow transparency、resolution。
- 不寫鏡頭焦段、不寫操作感、不寫相機 body。
- 不寫人物身份、服裝、場景或光線方向。
- 改名時必須保留 legacy id，避免舊 favorite 或 saved lock 失效。

範例語氣：

```text
high-acutance snapshot rendering, snap-focus clarity, contrasty black levels, crisp APS-C-like color response, candid compact-camera texture
```

## 10. 現行成像選項與舊相機遷移

- `buildImagingSimulationOptions` 只回傳分類JSON的全無與25筆rendering；現行label為「成像模擬 / 調色」。
- `CAMERA_SYSTEM_OPTIONS` 的八個profile不公開；`cameraSystemId` 為hidden legacy control。
- `normalizeLocks` 將舊filmId或cameraSystemId的profile ID透過 `CAMERA_PROFILE_RENDERING_MIGRATIONS` 轉到現行rendering。既有filmId優先權不變。
- 相容映射正式來源在 `knowledge_base/catalog/legacy_mappings.json`，生成副本在 `webapp/src/data/legacyMappings.json`，不可直接改生成物。
- 本批只把catalog rendering列入10–24詞診斷。不要拆分類、換ID、刪舊profile或將它們重新加回選單。
- 新增或修改rendering沿用catalog流程；若改名或合併，檢查既有alias與兩張映射的實際影響，不自動更動其他列。

## 11. 舊資料相容

D 區有多種 id 來源，改名時風險不同。

| 類型 | id 來源 | 改名風險 |
| --- | --- | --- |
| 攝影師風格 | JSON 永久 id + id_registry | 改名仍須保留 id 與 legacyIds。 |
| 構圖、視角、鏡頭、光學、底片 rendering | JSON 永久 id + id_registry | ID 不隨改名或列序重發；排序仍影響顯示與抽樣。 |
| 相機 profile | `CAMERA_SYSTEM_OPTIONS.id` | id 手動指定，label 可改但 id 不應改。 |
| 舊相機 `cameraSystemId` | hidden control | 必須繼續可遷移到 `filmId`。 |

維護規則：

- 優先 append 新選項，不任意插入中間。
- 只做 prompt 精簡時，不改中文 label。
- 若底片 / 成像 rendering 改名，更新 `CAMERA_FILM_LEGACY_OPTION_MAP`。
- 若相機 profile 改 label，不改 id，例如 `ricoh-gr-snapshot` 必須保持。
- 若刪除或合併選項，舊選項應 map 到最接近的新選項；只有真的無替代時才 map 到 `全無`。

## 12. 新增選項流程

新增攝影師風格：

1. 確認它是 image language，不是相機、底片、場景或人物設定。
2. 在 `knowledge_base/catalog/Regional/` 新增 JSON 紀錄。
3. 跑 `python3 scripts/sync_to_json.py`。
4. 若需要特殊 style tags，審閱並明填該筆 `meta.semantic.tags`，同步 enum／責任映射；`inferStyleMeta` 只供自訂 library 退路與唯讀建議。
5. 更新或新增攝影風格 prompt 測試。

新增構圖、視角或方位：

1. 確認它是 camera geometry。
2. 在 `knowledge_base/catalog/CameraLighting/` 的對應 category 新增 JSON 紀錄。
3. 跑 `python3 scripts/sync_to_json.py`。
4. 明填該筆 `meta.semantic`，用 `inferFramingMeta`、`inferAngleMeta` 或 `inferOrbitMeta` 的唯讀建議核對，勿靠改推論函式改變正式資料。
5. 檢查 close-up mode、wardrobe compatibility、special action compatibility。
6. 更新 `enginePhotographyImagingCleanup.test.js` 或相關相容性測試。

舊相機 profile 維護：

1. 現行無公開新增入口；新增相機產品能力須另行決策。
2. 保留八個既有手動ID及CAMERA_SYSTEM_OPTIONS原文。
3. 需維護相容映射時修改正式legacy來源並sync，不直接改生成副本。
4. 分別驗證舊filmId與cameraSystemId遷移、既有filmId優先權；不重寫舊收藏原文。

新增鏡頭或光學效果：

1. 在 `knowledge_base/catalog/CameraLighting/` 的 `鏡頭焦段` 或 `光學效果` 新增 JSON 紀錄。
2. 跑 `python3 scripts/sync_to_json.py`。
3. 明填該筆 `meta.semantic`，用 `inferLensMeta` 或 `inferEffectMeta` 的唯讀建議核對。
4. 若效果會影響構圖可讀性，例如前景遮擋，必須補測試。

新增底片 / 成像 rendering：

1. 確認它是色彩、階調、顆粒或媒介質地，不是相機 profile。
2. 在 `knowledge_base/catalog/CameraLighting/` 的 `底片與相機模擬` 新增 JSON 紀錄。
3. 跑 `python3 scripts/sync_to_json.py`。
4. 明填該筆 `meta.semantic`，用 `inferFilmMeta` 的唯讀建議核對。
5. 若改名或合併舊選項，補 `CAMERA_FILM_LEGACY_OPTION_MAP`。

## 13. 測試與驗證

依修改範圍更新或新增測試：

| 修改範圍 | 主要測試 |
| --- | --- |
| 構圖視角語氣、相機 / 底片分層、鏡頭光學長度、攝影師風格收斂 | `webapp/src/lib/enginePhotographyImagingCleanup.test.js` |
| rendering公開選項、舊filmId／cameraSystemId遷移 | `webapp/src/lib/enginePhotographyImagingCleanup.test.js`、`engineGrokScenePriority.test.js` |
| 光學效果摘要與 C 區光線摘要分離 | `webapp/src/lib/engineLightingCompatibility.test.js` |
| PAGE3 攝影師風格沿用 | `webapp/src/lib/page3WorldScene.test.js` |

領域回歸命令（另須依 root AGENTS 補齊 catalog／歷史 ID、Prompt Quality、相同 seed strict audit、受影響歷史回放與六工作區桌手機驗收；下列舊清單不是全部閘門）：

```bash
cd webapp
node --test src/lib/enginePhotographyImagingCleanup.test.js
node --test src/lib/engineGrokScenePriority.test.js
node --test src/lib/engineLightingCompatibility.test.js
node --test src/lib/page3WorldScene.test.js
npm test
npm run lint
npm run build
git diff --check
```

允許既有 Vite chunk-size warning；其他錯誤需修正。

## 14. Review Checklist

送出前請確認：

- 選項是否真的屬於 D 區，而不是 A 人物、B 穿搭或 C 場景光線。
- 攝影師風格是否只描述 image language，沒有偷渡相機、底片、場景或人物身體設定。
- 構圖與視角是否只描述幾何、裁切、相機高度、方位與透視。
- 舊相機profile是否保留穩定手動ID與遷移，且沒有重新公開。
- 相機 profile 是否描述相機系統、常見視角、操作感與捕捉反應，而不是底片色彩。
- 鏡頭焦段是否描述 field of view、透視、壓縮、變形或焦平面，不寫相機品牌。
- 光學效果是否是鏡頭 / 濾鏡 / optical artifact，不變成天氣或環境光。
- `前景遮擋散景` 是否仍有部分畫面遮擋，但保留主體可讀開口。
- 底片 / 成像 rendering 是否只描述色彩、階調、顆粒、黑位、亮部與媒介質地。
- 改名、合併、移除是否保留舊 saved lock 相容性。
- 測試是否覆蓋 prompt 邊界、legacy 遷移與生成輸出。

2026-10-30 C2 場景／光學：三筆小幅精簡、29筆理由（28筆原樣保留）及28筆具指紋例外，總數38；一般範圍與相機／底片未分類保持。詳見[本批規格](c2-scene-optics-v1.md)，不回寫歷史驗收。

2026-10-30 C2收尾分類：[成像診斷與結案盤點](c2-rendering-classification-v1.md)補齊25筆rendering的10–24詞診斷；英文、ID、舊映射均不改。上方舊相機英文格式僅供歷史追溯。

2026-10-31 C7：[季節與風格光線／快門配對](c7-capture-pairing-v1.md)僅限制一般 PAGE1 單人／預設目錄的隨機候選；手動值與原文保持。精確 ID／英文審閱表屬生成政策，不是正式 catalog 的第二份可編輯內容。來源改變時重新審閱，不從姓名或 tag 推論。風格導言、氛圍詞及成像媒介內建特性保留，不以此規則授權重寫 renderer。
