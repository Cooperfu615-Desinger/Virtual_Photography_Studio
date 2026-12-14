# Wardrobe v2.1　背面分層、滑肩與回填

2026-12-14。沿用 [v2.0](prompt-engine-wardrobe-v2.md) 的有效鏡位與分層判斷。本文更新正後方一律保留內搭身分的規則。適用於工作台分開選取的外套與上身。詳見[驗收紀錄](../projects/wardrobe-v2.1/progress.md)與[實際範例](../projects/wardrobe-v2.1/examples.md)。

## 使用方式

在 C 區選擇合身龐克風皮衣、淺灰色坦克背心及直筒牛仔褲。在 E 區選擇平視、牛仔中景及背面 180 度。穿法選「全無」時，背面只描述長袖皮衣、鉚釘及下身。切回正面，內搭、原有顏色和正面五金再次出現。選「單肩露出」或「雙肩露出」，確認背心留在肩上，皮衣兩臂仍穿袖。要讓手臂離開袖筒，請改選披掛。

| 狀態 | 渲染規則 |
| --- | --- |
| 正面、前側、側面、軀幹朝向不明 | 沿用 v2.0。回眸不改變軀幹方向 |
| 斜後方 135、225 度 | 保留可辨識內搭及外層關係，不因角度直接判定全部遮住。滑肩使用下列規則 |
| 正後方，正常覆蓋 | 經審閱的不透明完整背片長袖外套，未指定短版且無明示衣襬衝突時，按常規衣長處理坦克背心和平口上衣。省略內搭及其版型、穿法、圖案與配色文字。保留外套材質、版型及可見裝飾 |
| 內搭衣襬遮住部分下身 | 已解析的上身衣襬有效、外套未指定長度且未另選外套覆蓋時，坦克背心或平口只呈現腰際窄幅布料及可辨配色。不從普通內搭推定一定有露出的下襬 |
| 外套短版 | 保留胸下短版位置。一般坦克背心、長襯衫及已標記短袖款可描述露在短外套下的部分。短上衣、打結或半紮不加固定延伸量 |
| 襯衫 | 保留能確認的襯衫材質和領線，說明露出的衣領，不新增袖口。長版襯衫依原有長度與袖口來源處理 |
| 單肩、雙肩露出 | 保留原穿袖句。單肩領線斜跨背部，另一肩仍覆蓋。雙肩領線降至背中。外套從領線到下襬維持連續背片。坦克背心用寬肩帶，平口用平直上緣，細帶及短長袖留在原位 |
| 特殊情況 | 全閉合、透視、捲袖、披掛、動作綁定上身、另有內層、角色專屬手稿、來源不符或沒有結構證據時，沿用各自既有路徑。寬鬆內搭、半紮、放出或打結不據此判定整件遮住 |

## 來源及維護

1. 按[目錄指南](../../knowledge_base/catalog/README.md)編輯正式分類。可選的 `garmentStructure.construction` 使用單一款式分類，與既有開合、衣長、配色及透視資料分開。外套 `solid-long-sleeves` 代表長袖及完整不透明背片。上身可用 `tank`、`thin-straps`、`short-sleeves`、`long-sleeves`、`strapless`、`shirt-collar`、`long-shirt`。沒有充分依據就省略欄位。細帶與短袖本身不保證低領。新增分類需同步 schema、欄位對照、校驗與相容測試。
2. [判斷與片語](../../webapp/src/lib/engine/wardrobeLayers.js)依每人實際上身、外套與軀幹判斷。由[視角投影](../../webapp/src/lib/engine/wardrobeProjection.js)在原有表面過濾後更新副本。景別本身不能刪除單品。GPT 保留投影後的有效來源，近景在上下層都可見時明示關係。其他寫法依原有精簡契約。獨立全身角色照沿用完整有效選值。
3. [文字回填](../../webapp/src/features/saved-cards/wardrobeProseRecovery.js)僅採用能唯一辨識的完整可見片語。單獨的衣襬或長袖不能證明隱藏上身是哪一件。需要重現造型時用帶選值的 JSON、Markdown 或收藏。舊卡原文不重寫，套用後重新生成才使用新規則。

## 回歸驗證

沿用 [v2.0 完整驗收](prompt-engine-wardrobe-v2.md#重現與驗收)，再從根目錄執行下列指令。比對腳本需要 Git 能讀取原提交 ea86a488。各版本用自己的寫法模組，排除執行期快取差異。瀏覽器使用隔離的本機資料。

```sh
node --test webapp/src/lib/engine/wardrobeLayers.test.js webapp/src/lib/engine/wardrobeLayerOutput.test.js webapp/src/features/saved-cards/wardrobeProseRecovery.test.js
node scripts/wardrobe_layers_acceptance.mjs
node scripts/wardrobe_restore_browser.mjs
```

機位與裁切、髮型遮擋以及模型本身均會影響實圖。評估照片時，分別記錄肩線、手臂穿袖、背片、衣襬、內搭款式及顏色。遮住看不到的部位記為無法判斷。
