# 場景建模：背景人物分析與調整方案

日期：2026-12-30。基準：main `2258ccdf`。狀態：**提案，等 Cooper 決定**，產品程式沒有修改。
前一份：`2026-12-30-scene-prompt-analysis.md`。

## 問題

Cooper：背景人物變化少，不同場景的人差不多，而且都只在背景。

## 目前的實作

只有「人潮」欄位（`webapp/src/lib/page3WorldScene.js` 140–146 行的 `CROWD_OPTIONS`）：

| 選項 | 送出的整句 |
| --- | --- |
| 不指定 | 街拍模式：`Incidental pedestrians and traffic may appear only as traces of street life`；有 `framing` 的地點：`no visible people`（4 個地點例外，寫偶有路人） |
| 空無一人 | `no people in view`（有人物時 `no other people in view`） |
| 零星路人 | `a few passersby in the distance` |
| 日常人流 | `an everyday flow of people through the space` |
| 擁擠人潮 | `a dense crowd filling the space` |

## 實跑結果

81 個地點（扣掉 5 個廢墟）× 街拍／空景／高視角，各 225 組：

- 選了任一人潮，225 組拿到**完全相同的一句**。
- 這句在 Prompt 中的平均位置是 73%（在器材、成像、地點之後的備註區）。
- 不指定時，225 組中 128 組沒有任何人物相關句。

## 原因

1. 三個選項各只有一句固定短句，不分車站、夜市、教室、海邊。
2. 只寫「多少」，沒寫是誰、穿什麼、在做什麼、站在哪。模型只能畫它的預設路人（推測）。
3. 「零星路人」明寫 `in the distance`，指定了只在遠景。其他兩句沒寫前景或中景。
4. 街拍模式不指定時寫的是 `only as traces`，主動壓低路人。
5. 句子排得很後面（是否影響模型權重：未驗證）。

專案內已有寫得豐富的先例：Prompt 工作台的澀谷固定場景寫了前中後景、不同方向、服裝配色、畫面邊緣裁切（`representativePromptFixtures.js` 106–121 行）。場景建模沒有沿用。

## 方案

| 方案 | 內容 | 解決 | 代價 |
| --- | --- | --- | --- |
| A | 只把三句改豐富 | 前景缺人 | 所有地點仍是同一組人 |
| B | A＋依地點類型分組的路人庫（約 8–10 類，細分在實作時定），每次抽 2–3 組，附「換一批路人」 | 場景間沒差異、同場景沒變化 | 要寫約 60–80 段英文、地點要標類型 |
| **C（建議）** | B＋新欄位「路人位置」：不指定／只在遠景／前中後景穿插／前景有人擦身 | 上述全部＋都在背景 | 多一個欄位與畫面調整 |

共同規則：廢墟維持無人；室內與自然場景用各自的人（讀者、店員、健行者），不套街頭路人；有主角時加「不擋住主角的臉」；抽到的組合記在設定裡，同樣選擇仍得到同樣文字。

## 字句範例（未出圖驗證）

商店街・日常人流・穿插：

> People share the street at different depths: an office worker in a loosened white shirt passes close to the camera, partly cropped at the frame edge; two students share a bottled drink beside a storefront in the middle distance; an older shopper with canvas bags waits farther back. Their ages, clothes, and walking directions differ, under the same ambient light.

車站月台・日常人流・穿插：

> A commuter with a backpack walks past near the camera, slightly motion-blurred; a woman in a beige coat checks her phone by the platform marking; a small group in mixed work clothes queues farther along the platform.

二手書店・零星・穿插：

> The shop owner in a knit vest sorts a stack of paperbacks behind the counter; a student crouches in the next aisle reading a book pulled from the lowest shelf.

比現行多約 40–55 個英文字。

## 影響與限制

- 改人潮文字會讓已選人潮的輸出改變；`Docs/specs/scene-builder-v1.md` 要同步，歷史回放要加反向層。
- Prompt 工作台帶入場景時也會帶人潮句（`buildPage1WorldSceneArchitecture`），需一併驗證。
- 人越多，背景臉部與手部破圖機率可能越高（推測）。

## 下一步

1. 先出圖試字句：3 個場景 × 現行／改寫（需 Cooper 授權；DLL_PIC Pro＋Z-Image-Turbo 1K）。
2. 依結果做操作草圖。
3. Cooper 說「做進產品」才改 `webapp/`。

## 待 Cooper 決定

- 方案 A／B／C。
- 路人的調性：寫實日常（建議），或偏時尚街拍（路人穿搭較講究）。

## 出圖結果(2026-12-30,Cooper 授權)

字句、seed、觀察:[test-prompts.md](../projects/scene-background-people/test-prompts.md);對照圖:[現行 vs 改寫](../projects/scene-background-people/compare-current-vs-revised.jpg)。

- 寫出身分與動作有效,中景人物明顯變豐富。
- **修正前面的字句範例**:前景路人不可寫成完整人物與動作,會搶走主角。前景只寫「畫面邊緣的模糊肩膀／手臂／背包」,並明寫主角是最靠近鏡頭的完整人物。
- 「把句子提前」在本次測試看不出差異,不列為必要改動。
- 無人物(不放主角)時的字句未測。
