# 主畫面「抽到的結果」v1

2026-12-24 定案。草圖與取捨見[決策紀錄](../decisions/2026-12-24-main-results-sketch.md)。編輯彈窗仍依[共用版面](workbench-sections-ui-v1.md)。

## 左欄

- A–E 各區列出這一組實際寫進 Prompt 的項目。圖卡點下去打開編輯設定的同一項，右下小圖釘固定或放開。
- 固定等於在編輯設定指定該項，顏色、圖案、版型一起留下。固定與放開不重抽，也不改目前的 Prompt。圖卡固定後不換位置、不改名稱。
- 放開會回到固定前的狀態（隨機或不指定），不是一律變成隨機。
- 標示用語：「抽到 N」「固定 N」「這次沒抽到」「沒有指定」「已設為不要」。最後一項附「改回隨機」。
- 圖下的橘字：「暫停」是其他設定接管；「這組改用…」是引擎因鏡位換成別的；「這組用不到」是畫面拍不到，固定仍保留。
- 手勢或道具要有動作才成立。固定它們時，這組的動作會一起固定並提示。
- 固定後若和已固定的項目不合，畫面寫出哪一項沒有固定或已放開。放開動作會連手勢一起放開，也會提示。
- 目前景別或躺姿用不到的俯仰、環繞角度，圖卡仍留著並標示「這組用不到」。
- 手寫文字、雙人構圖、匯入場景沒有圖釘，因為它們不參與隨機。
- 觀察式抓拍與雙人有自己的畫面，見[抓拍 v2](observation-capture-workspace-v2.md)與[雙人 v3](duo-workspace-v3.md)。

## 更多操作

| 按鈕 | 原名稱 | 作用 |
| --- | --- | --- |
| 固定整組 | 套用目前預覽 | 這組全部留下，沒抽到的也維持沒有。不重抽。有不合的項目會寫出來 |
| 全部放開 | 清除可選欄位 | 回到預設的自動抽選。MJ 參數與畫面文字保留 |
| 整個工作台隨機、全部全無、回填 Prompt | 不變 | 不變 |

Saved Cards 卡片上的「套用目前預覽」是另一個功能，名稱不變。

## 最近 10 組

- 每次隨機生成、改設定或大動作都在最後新增一組。超過 10 組丟最舊的，正在看的那一組不丟。
- 每組記住自己的設定與結果，回到舊組不重抽，內容完全相同。MJ 參數跟著使用者，不跟著組。
- 編輯設定從打開到完成只算一組。
- 全部放開、整個工作台隨機、全部全無、改回隨機會出現「復原」8 秒，按下回到原來那組。之後仍可從小圖列回去。
- 只存在記憶體，重新整理後從新的一組開始。沒有新增儲存欄位。

## 手機（800px 以下）

上一組、隨機生成、下一組固定在底部，提示訊息顯示在它上方。圖卡三欄，圖釘 28px，可點範圍 44px。桌機圖釘 24px，可點範圍 40px。

## 一起修正的抽選問題

- 固定環境光或人物受光後，場景只從相容的地點抽。固定人物受光時，環境光也只抽相容的。沒有任何相容選項時維持原本的抽法。沒有固定光線時，抽選順序與結果不變。
- 6 款沿用舊代碼的髮型，選「柔順自然」不再被改成「濕髮分束」。沒有整理狀態欄位的舊資料仍照原規則轉成濕髮。
- 雙人固定整組或還原收藏時，兩人共用的飾品與整理狀態不再消失。

## 程式位置

- 組別：[drawHistory.js](../../webapp/src/features/page1/drawHistory.js)，由 [usePromptWorkspace.js](../../webapp/src/features/page1/usePromptWorkspace.js) 使用。
- 讀取結果、固定、放開：[drawResults.js](../../webapp/src/features/page1/drawResults.js)。項目名單沿用 sectionEditor.js 與 wornAccessories.js，不另列一份。
- 畫面：[DrawResults.jsx](../../webapp/src/components/DrawResults.jsx)。選值規則不可寫進這個檔。
- 按鈕文字：uiText.js。

## 驗證

在 webapp：

```sh
node --test src/features/page1/drawHistory.test.js src/features/page1/drawResults.test.js src/lib/engineChosenLightScene.test.js
npm run check:interface
```

改 engine.js 或 cardCodec.js 後，要在 scripts/lib/wardrobeVisibilityHistory.json 末尾補一層精確反推，再跑完整測試。
