# 觀察式抓拍 v2

日期：2026-12-25。依據：Cooper 同意的[草圖](../projects/capture-v2/capture-sketch.html)與[決策紀錄](../decisions/2026-12-25-observation-capture-sketch.md)。

## 範圍

取代[整合 v1](observation-capture-workspace-v1.md) 的面板與彈窗操作，並加入新內容、人潮與連拍。接管範圍、輸出規則、抓拍取景與儲存版本沿用 v1。人物快照格式沿用[匯入 v1](observation-capture-full-body-import-v1.md)，既有場景與配對沿用[生活場景 v1](observation-capture-daily-scenes-v1.md)。單人與雙人不變。

## 畫面

- 電腦三欄：這一刻、示意圖與 Prompt、圖庫。手機分「設定／Prompt／生成」，底部有四顆抽選鈕。不開彈窗。
- 示意圖只畫站位、人物大小、前景遮擋與鏡頭遠近，並註明不是出圖結果。
- A、C、E、F 從左欄連到原本的拍攝設定。使用工作台人物時，A 與 C 要回一般拍攝調整。
- 「更多操作」、附加指令、個人筆記、最近 10 組與加入最愛都保留。

## 人物

進入抓拍時自動沿用工作台目前的人物：

1. 有剛產生的一般單人，就帶入這個人的外觀與穿搭。
2. 否則使用已選的角色卡。
3. 兩者都沒有，就維持抓拍原本的人物來源。

這取代 v1「已匯入人物保持到按下重新匯入」的規則。從抓拍畫面換過角色卡後，點「工作台的人物」可換回來。

## 點選與抽選

- 點選後找更動最少的相容組合，盡量不換場景。會一起換的項目先寫在卡片上，換完再說明，並可一鍵復原。
- 不相容的選項不隱藏，依「直接可用／會換其他設定／要換場景才能用」分組。被圖釘擋住的停用。
- 「拍法」一次設定位置、前景、鏡頭與質感，共六組，只使用既有選項。細調可分開選四項。
- 抽選分場景、動作、拍法、全部。固定的項目都不換。
- 點選不會自動固定。這和 v1「手動選擇即固定」不同。
- 舊資料的固定項目互相矛盾時仍停止輸出，並提供「改用可以搭配的組合」。

暫定數值，可由 Cooper 調整，位於 `captureEditor.js`：場景專屬動作的抽中機會是通用動作的 3 倍；「換拍法」有 75% 使用現成六組。

## 連拍

- 固定三張，人物、穿搭、場景、光線與拍法相同，只換動作與察覺。三個動作不重複。
- 原本的拍法湊不出三個動作時，會換拍法並說明。仍湊不出才顯示原因。
- 「三張一起複製」以分隔線串接，內容與逐張顯示的相同。
- 生成時每張一個任務，依序送出。任一張沒有完成就停止，不送出後面的，避免重複計費。

## 選值

`observationCapture` 仍為 version 1，新增兩個選填欄位，沒有時不寫入：

| 欄位 | 值 |
| --- | --- |
| `crowd` | `empty`、`few`、`everyday`、`packed` |
| `burst` | 三個 `{ action, discovery }`，其中一個等於目前選值。格式不符時整組捨棄 |

## 新增內容

| 類別 | 數量 |
| --- | --- |
| 動作 | 24 |
| 光線與天氣 | 12 |
| 觀察位置 | 4 |
| 察覺鏡頭 | 2 |
| 人潮 | 4，文字與場景建模相同 |

來源是 `webapp/src/data/observationCaptureMoments.js`。每筆的 `scenes` 列出適用場景。永久 ID 只能往後加。

## Prompt 規則

1. 沒有使用新內容時，解析結果、重抽結果與輸出和改版前逐字相同。唯一例外是第 2 點。
2. 「從欄杆或桌面下方觀察」移除英文的 `hidden-observation`，改寫為 `the camera sits low beside a railing, bench, or table edge, creating a grounded low viewpoint`。中文名稱與 ID 不變。舊收藏原文不改寫。
3. 舊 seed 補位時先只用舊選項，因此亂數順序不變。
4. 人潮接在場景名稱後面，並取代場景原有的路人描述。「空無一人」寫成 `no other people in view`。
5. 「空無一人」不能搭配路人前景。

## 程式位置

- 畫面：`webapp/src/components/CaptureWorkspace.jsx`、`webapp/src/styles/captureWorkspace.css`。介面檔不放規則。
- 點選、抽選、固定、連拍、說明文字：`webapp/src/features/page1/captureEditor.js`。
- 相容規則與輸出投影：`webapp/src/lib/observationCaptureMode.js`。
- 進入時沿用人物：`webapp/src/lib/observationCaptureImport.js`。

## 驗證

- `captureEditor.test.js`：點選、抽選、固定、連拍。`captureOutputs.test.js`：新內容與人潮寫入各輸出、收藏與 Markdown 還原、三張共用同一人。
- `npm run check:interface`：電腦與手機的完整操作，以及模擬生成三張。
- 歷史還原層由 `Docs/projects/capture-v2/add-history-layer.py` 產生。

## 未做

雙人抓拍、姿勢示意圖、實際出圖驗證。新增文字與連拍的生成效果 not_stated。
