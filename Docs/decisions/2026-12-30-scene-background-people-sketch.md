# 場景建模背景人物:操作草圖

日期:2026-12-30。狀態:草圖待 Cooper 確認,`webapp/` 未改。
分析:[2026-12-30-scene-background-people.md](2026-12-30-scene-background-people.md)

草圖:[background-sketch.html](../projects/scene-background-people/background-sketch.html)

## 草圖行為

- 「人潮」沿用現行五個選項;不指定、空無一人的寫法不變。
- 新增「路人位置」:只在遠景／中景到遠景(預設)／前景有人擦身。提案原本有「不指定」,草圖改為直接給預設,少一個狀態。
- 新增「換一批路人」:同一批抽選可重現。
- 數量(中景＋遠景):零星 1＋0、日常 2＋1、擁擠 3＋2;只在遠景時為 1／2／3 組遠景。
- 路人庫 10 類,每類前景 3、中景 6、遠景 3(`pools.mjs`)。
- 廢墟固定無人;和室、飯店房間草圖暫定也不放路人(待確認)。
- 有主角時加主角句;不放人物時不寫「her」。

## 重做方式

改 `pools.mjs`(字句、地點分類)或 `template.html`,執行 `node Docs/projects/scene-background-people/build-sketch.mjs`。

## 驗證

- 81 地點 × 人物有無 × 人潮 5 × 位置 3＝2430 組在瀏覽器逐一切換:沒有 undefined、重複標點;不放人物時沒有 her。
- 桌面與 375 寬無橫向溢出,主控台無錯誤。
- 出圖只驗過日常人流＋前景擦身的寫法(3 場景各 1 張);擁擠、只在遠景、不放人物、其餘類型未出圖。前景句改成「Only …, blurred and partly cut off」後也未重新出圖。

## 待 Cooper 決定

- 路人調性:草圖是寫實日常。
- 和室、飯店房間是否放路人。
- 地點分類是否合理(例如西門町歸街道、歌舞伎町歸夜市夜生活)。

## 做進產品時

人潮句同時供 Prompt 工作台帶入場景使用;需同步 `Docs/specs/scene-builder-v1.md`、加歷史回放反向層、決定 Cinematic／World 版的插入位置(草圖只做 Scene 版)。

## 做進產品(2026-12-30,Cooper:「做進產品」)

- 三項待決定依草圖預設:寫實日常、和室與飯店房間不放路人、地點分類照草圖。可隨時改 `webapp/src/data/page3Bystanders.js`。
- 與草圖不同:「換一批路人」與抽到的名單放在「人潮／路人位置」圖庫上方;路人位置在左欄是「未指定」(等同中景到遠景)加三個選項;高視角場景模式固定只在遠景。
- Cinematic／World 版同樣接在人物句後;無人物時放在原人潮句位置。
- 帶回工作台維持原短句:那邊的文字是逗號串接清單,長句未驗證,放棄一併改。
- 產品字句以 `webapp/src/data/page3Bystanders.js` 為準;`pools.mjs` 只供重建草圖。
- 歷史回放:`scripts/lib/sceneBystanderHistory.json`,`wardrobeVisibilityHistory.json` 追加一筆。
