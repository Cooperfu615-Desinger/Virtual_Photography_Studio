# Prompt Engine & Wardrobe Optimization v2.0

**2026-12-17　[Prompt Engine v3.0](prompt-engine-v3.md)**　新版神情姿態依角色及鏡位在人物段落組裝，沿用指定動作與原生穿搭來源。跨版本驗證涵蓋單人 13 款與雙人 11 款。新增寫法同步檢查 scripts/prompt_v3_matrix.mjs。

**2026-12-14　[背面穿搭 v2.1](wardrobe-layering-v2.1.md)**　下文為 v2.0 規則。正後方例外依新規格處理，內搭身分仍保存在選值，完全遮住時可從拍攝文字省略。

2026-12-13 更新。適用於 Prompt 工作台的服裝來源、各人穿搭解析、七組公開輸出、寫法切換、收藏匯入與下游傳送。[版本與逐階段驗證](../projects/prompt-engine-v2/progress.md) 記錄改版起點、測試失敗與修正。[模型輸入核對](model-generation-preflight-v2.md) 說明文字帶入與實際送出的差異。

## 從使用者操作看結果

在「C 穿搭設定」鎖定龐克風皮衣、拉鏈拉一半與胸前印花。在「E 攝影成像」將拍攝方位從正面改為背面，再切回正面。第一張及第三張描述原來的拉鍊與印花。第二張保留皮革、鉚釘、剪裁及內搭身分，避免要求畫出背面看不到的前襟。轉頭看鏡頭只改變頭部可見的配件。單獨提高相機、改焦段或拉近景別不會把外套轉向。

下面摘自 [八方位固定案例](../../scripts/wardrobe_visibility_matrix.mjs) 的 GPT 穿搭段落。表中只列需要對照的來源片段。

| 選擇 | 從前面看到的細節 | 從背面看到的細節 |
| --- | --- | --- |
| 龐克風皮衣 | `punk leather jacket with metal studs and prominent zipper hardware` | `punk leather jacket with metal studs` |
| 襯衫 | `shirt, crisp cotton poplin, clean placket construction, balanced collar line` | `shirt, crisp cotton poplin, balanced collar line` |
| 西裝外套與部分扣合 | `blazer in suiting fabric, partially buttoned at the front` | `blazer in suiting fabric` |
| 全拉上的連帽外套 | `sport zip-up hoodie in performance knit, front zipper fully zipped closed` | `sport hoodie in performance knit, worn closed` |
| 鉚釘皮革腰帶 | 帶身、環繞鉚釘與偏心扣 | 帶身與鉚釘。原文沒有標出扣環在左或右 |

方向與遮擋只影響該張拍攝的可見描述。切換鏡位可以重新取用完整的已選來源。服裝層次若本來就互斥，仍按原先穿法判斷。選「全身角色照」可以取得獨立站姿的有效全套造型。收藏原文維持當時的輸出，套用選值後重新生成才使用新規則。

## 一次解析，分開處理每個人

1. [目錄索引](../../webapp/src/lib/engine/garmentStructure.js) 在建立各自資料庫時，依既有 `stableId` 編譯可定位片段。`:a`、`:b` 沿用原品項，單雙人選值仍然分開。沒有結構、ID 重複、來源不符、片段不唯一或重疊時保留原稿。短版上身和外套的 `baseEn` 分別核對。自訂文字不套用別的字串位置。
2. [引擎](../../webapp/src/lib/engine.js) 先解析可用的相機、姿勢、服裝、穿法和顏色。使用該次實際選值，原有鎖定可能只是暫存。保留原來的亂數呼叫及順序。處理套裝自帶鞋襪後，才把有效選值交給後續使用。
3. [朝向判斷](../../webapp/src/lib/engine/wardrobeView.js) 分開取得 `head`、`torso`、`pelvis`。依姿勢修正頭部與骨盆。下肢、鞋襪依骨盆，頸部及未另指定的上身細節依軀幹。雙人各用自己的服裝和圖案。
4. [表面與遮擋](../../webapp/src/lib/engine/wardrobeProjection.js) 使用現有版型、開合、衣襬與分層判斷後的資料。只調整渲染用副本，連同對應的配色目標、MJ 品名和穿法一起處理。不得藉由其他段落把不可見的拉鍊、吊墜或圖案又加回去。
5. [角色穿搭](../../webapp/src/lib/engine/characterWardrobeView.js) 依 [B3 原始分層](../../webapp/src/lib/engine/characterWardrobeSources.js) 核對角色、層名與完整字句。33 張中有 19 張需處理局部方向。角色手稿及自訂內容採原文，四個永久身分錨點、`profile.body`、`identityAndBody`、造型與鎖定各自保留。
6. 各輸出從同一份有效來源製作，仍使用各自的格式與構圖。不得從整篇 Prompt 搜尋單字後刪除，也不得新增「反穿」「不要畫扣子」等字樣，引導模型憑空補上其他表面細節。

### 鏡位判斷表

左右以人物為準。環繞角以實際生效值為準。修正前選單與最後出圖文字均不能作為反推主體方向的唯一資料。

| 有效畫面 | 判斷與保留方式 |
| --- | --- |
| 正面 0°、左前 45°、右前 315° | 保留正面，省略僅屬背面的片段。前側同時辨認人物左右 |
| 左側 90°、右側 270° | 不強調正中胸印、前襟或後背圖案。保留可見一側。側臉仍可看見鼻唇飾 |
| 左後 135°、右後 225°、正後 180° | 保留背面來源，省略正面限定片段及未標左右的偏心扣。腰帶、環繞鉚釘、領線依原描述保留 |
| 局部轉身 | `standing-back-facing-turn` 的骨盆朝後。回眸依頭部設定獨立處理，身體方向不跟著視線旋轉 |
| 專用躺姿 | 正上方依仰躺、俯臥、側躺分別取前、後、側。高側機位的仰躺與俯臥分別取前側、後側。貼近床面的仰躺與俯臥取側。側轉骨盆另判。其他無法判定者保留未知 |
| 自拍、鏡拍、同行視角、觀察式抓拍、禁用相機變化的固定構圖 | 不把已暫停的環繞角當成拍攝面。專用躺姿優先用其機位。舊組合姿勢仍有實際環繞角時沿用 |
| 來源不明或互相衝突 | 沒有可靠的方位就保留來源，不猜左、右或前、後。若姿勢確定是嚴格側面，沿用該姿勢。既有物理閉合及套裝替換仍有效 |

`front`、`back` 代表只屬於該面的片段。`left`、`right` 只有確知相反側才捨棄。`side` 表示側面結構，沒有左右證據不硬指定。`neckline`、`wrap`、`all` 保留。`unspecified` 保留原資訊，偏心帶扣有上述專用規則。後方沒有看見的印花不會被移到後背，沒有後背原文時不新增車縫或裝飾。

### 層次、遮擋、套裝與配色

- [全閉合](../../webapp/src/lib/engine/outerwearClosure.js) 的不透明外套延續原本遮蓋內層的規則。側後方仍表達閉合狀態。`through-fabric` 外套保留可透視內搭的關係，內搭本身的正面印花仍需對應拍攝面。
- 非短版、正常覆蓋軀幹的不透明外套在側面與後方遮住內搭圖案。`long`、`longline` 外套在骨盆朝側後方或全閉合時另遮住腰部配件。短版、單肩或雙肩露出、單肩披掛、透膚及明示外穿束腰依各自條件保留。沒有足夠覆蓋時不刪整件。半紮、下襬打結、褲頭解開另由原程式來源辨識。
- [套裝鞋襪](../../webapp/src/lib/engine/outfitLayers.js) 以每位人物的 `outfitPreset` 為範圍。24 組鞋款與 6 組襪類標明已內含。鞋襪選「全無」表示不額外加一件，選隨機也保留已有組合。原來自動抽出的重複鞋襪及其顏色在抽選完成後移除。明確選擇或原有鎖定只替換對應部位，保留另一部位及另一人的造型。沒有內含鞋襪時沿用原抽選。
- 設計上的替代款式保留 `or`。形似裙擺的上衣下襬不另算裙裝。移除套裝原鞋或襪時，該配色不可套在替換品上。保留配色鎖定，避免把不可見的五金再經顏色文字寫出。
- [景別與服裝](framing-wardrobe-retention-v1.md) 延續原來保留衣物的原則。近景不會自行刪掉鞋、褲裝或飾品。從可見性移除一段細節不影響該件衣物的 ID。清除自動重複的鞋襪才會改變相應的有效選值。

## 內容維護方法

由 [分類索引](../../knowledge_base/catalog/index.json) 找到來源 JSON。依 [目錄工作流程](../../knowledge_base/catalog/README.md) 管理 ID、順序、別名、`meta.semantic` 和同步。`garmentStructure` 位於單筆最外層，與 `en` 同層。以下是 [上身分類](../../knowledge_base/catalog/Wardrobe/上身-tops.json) 的襯衫局部範例，其他欄位照原資料保留。

```json
{
  "en": "shirt, crisp cotton poplin, clean placket construction, balanced collar line",
  "garmentStructure": {
    "region": "torso",
    "layer": "top",
    "features": [
      { "type": "placket", "location": "front", "text": "clean placket construction" },
      { "type": "collar", "location": "neckline", "text": "balanced collar line" }
    ]
  }
}
```

1. 以 [schema](../../knowledge_base/catalog/schema.json)、[欄位對照](../../knowledge_base/catalog/field_mapping.json) 與 [同步程式的 GARMENT_ROLES](../../scripts/sync_to_json.py) 確認分類與 `region`、`layer`。現有 516 筆有效穿搭中 21 類 493 筆帶結構、400 段局部標記。另 23 筆為外套版型、眼鏡配色與配戴方式，沿用專用來源。「全無」與已退役外套不加定位。
2. 整個圖案、開合或配件只位於同一面時可使用頂層 `location`，不得同時加 `features`。衣物本身保留可辨識的主體。單品沒有局部細節時只需 `region` 和 `layer`。
3. `features` 必須非空。每段用 `type`、`location`、`text`，依需要以 `region` 指定不同身體部位。文字須在英文原文中精確出現一次，依原文排列、互不重疊、不含前後空白。檢視拿掉片段後的連接詞與標點，包含短版、外套基本款和 MJ 短名。`whenHidden` 只能依序取原片段已有詞，例如將 `long pendant necklace` 保留為 `long necklace`。
4. `footwear` 和 `legwear` 限 `outfit` 每種各一段，分別用 `feet` 與 `legs`，位置為 `all`，涵蓋完整項目且不用 `whenHidden`。`alternative` 應包含原文的明確 `or`。位置不確定時不可把推測寫成商品事實。
5. 變更英文字句時同時核對定位、顏色、舊文字回填及變體。記錄語意是否改動，按來源規範處理原文別名。變更定位、遮擋或替換行為須走完整驗證。不可手改生成的 Markdown、`database.json`、封存指紋或歷史測試期待值。

## 輸出、收藏與回填

- 保持 `Gpt → grokPrompt`、`Grok/Z-Image → zImagePrompt`、`AI → midjourneyPrompt`。主 GPT 完整保留有效來源。此版只授權按本規範處理方向、遮擋與同一部位的重複穿搭。其他已核准的姿勢、構圖、光線、[體態](gpt-standalone-body-omission-v1.md) 與各模型壓縮規則不變。Z 只做可追溯精簡。主 MJ 使用六種已審閱的體態簡述，無獨立體態時不加通用句。
- GPT、Z、MJ、Nano Banana 2.1、Grok Imagine 與胸上特寫使用相應拍攝來源。胸上固定 `4:5`。獨立全身角色照固定 `9:16`，保留完整的有效服裝與體態，不繼承拍攝面遮擋或已替換的第二雙鞋。雙人保留人物歸屬，沿用原本可用輸出。寫法共單人 13 種、雙人 11 種，沒有重新啟用 MJ 胸上。
- [收藏格式](../../webapp/src/features/saved-cards/cardCodec.js) 延續既有結構化選值、Markdown 選單、JSON、舊別名及原文。完整還原請用帶選值的收藏或匯出檔。重新開啟舊卡不會重寫當時的 Prompt。存放位置、版本切換、同步與帳號邊界沿用 [工作台整合規格](studio-integrated-upgrade-v1.md)。
- [純文字辨識](../../webapp/src/features/saved-cards/wardrobeProseRecovery.js) 只補足有完整、唯一證據的對應欄位。雙人分段處理，不將角色衣物當成額外覆寫。鏡位使用構圖及有明確上下文的攝影描述，不能把回眸或場景文字猜成環繞角度。此版抽測的 4,584 組 GPT 原文均辨認出方位。相較改版前文字，116 組失去特定單品的可辨識線索，含圖案 65、開合 20、鼻唇飾 26、肚臍環 5。此限制不適用於已保存完整選值的卡片。

## 重現與驗收

先按 [AGENTS.md](../../AGENTS.md) 核對分支、可信歷史、來源、焦點測試和完整驗證。修改目錄時先走同步、唯讀檢查、歷史及嚴格完整性，再驗前端。下列指令在專案根目錄執行。第一項需要 Git 可讀取 Phase 0 提交 `3edf6155e1c7d6a6a2566beb49a24435c054b3c3`，在暫存目錄比對，不切換工作目錄。

```sh
node scripts/wardrobe_acceptance.mjs
node scripts/wardrobe_visibility_matrix.mjs
node scripts/wardrobe_visibility_matrix.mjs --audit
node scripts/wardrobe_visibility_sweep.mjs
node scripts/wardrobe_combination_matrix.mjs
node scripts/model_preflight_matrix.mjs
node scripts/validate_prompt_logic.mjs 200 prompt-quality-baseline --strict
```

- 64 次拍攝比對七組輸出。200 組同種子擴充比對 1,374 份文字、6,107 次抽選，僅七組有效選值移除額外鞋襪。嚴格稽核另外保留既有計數方式。不得以新抽樣取代舊報表。
- 全目錄 516 個有效選項、33 張角色卡及 24 個連身的另一入口，各八方位，共 4,584 組、59,592 份文字。可帶 `--rows` 比較逐份輸出。攝影矩陣另比 960 組，鞋襪組合矩陣另比 2,160 組。這些是單品覆蓋與特定交叉組合，沒有窮舉任意搭配。
- 舊基準與現行來源分開驗證。`wardrobeVisibilityHistory.json` 僅記錄已確認變更的反向差異與雜湊。既有的參考資料、回播案例、時限和拒絕變造要求維持不變。任何不符合預期的差異須先定位原因。

依 [瀏覽器驗收流程](frontend-visual-validation.md) 啟動 `http://127.0.0.1:5175/Virtual_Photography_Studio/`，使用有 Chromium 的 Playwright。下列腳本用隔離資料，`PLAYWRIGHT_MODULE` 可指定 Playwright 入口，`STUDIO_EVIDENCE` 可指定各次截圖目錄。

```sh
node scripts/studio_flow_browser.mjs
node scripts/wardrobe_visibility_browser.mjs
node scripts/wardrobe_restore_browser.mjs
node scripts/model_preflight_browser.mjs
```

至少比對桌機 1440×1000 和手機 390×900 的六個工作區、鎖定、八方位往返、複製、套裝替換與還原、單雙人回填、模型核對及收藏重開。記錄頁面錯誤、溢位與破圖。文字測試能驗證送出內容及相容性。模型是否仍產生反穿或錯誤遮擋，須另經授權使用實圖驗收。
