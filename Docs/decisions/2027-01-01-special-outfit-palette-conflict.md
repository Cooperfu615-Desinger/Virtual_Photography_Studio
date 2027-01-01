# 特殊穿搭 × 完整造型色系：衝突分析與處理方案

日期：2027-01-01。狀態：**Cooper 2027-01-01 決定採方案 A，已套用**（見「套用狀態」）。已提交 `490fed5e` 並部署，未出圖。
分析基準：HEAD `edf418f3`。當時工作區另有未提交的「配件互動」修改，下列數字在 HEAD 與工作區跑出相同結果。

## 結論
- 選了色系後，系統只在特殊穿搭原句後面追加一句 `outfit palette: …`（Z-Image 寫成 `… palette`），原句的顏色一字不改。
- 90 款裡 89 款原句寫死衣物顏色。任選一個色系，**78～89 款**的原句顏色超出該色系（詞表判定）。
- 除主 MJ 外，所有公開輸出都帶這句。主 MJ 四種寫法都不帶色系；原句的顏色也幾乎全部省略（88/90 款衣物句沒有色詞）。
- 建議採**方案 A（特殊穿搭停用色系）**。

## 重現指令
在 repo 根目錄執行。

全部統計（約 90 款 × 9 色系 × 13 種輸出）：

```bash
node Docs/projects/special-outfit-palette-v1/probe.mjs
```

單款的各輸出原文（任務舉的「黑色套裝＋黃橘亮色」）：

```bash
node Docs/projects/special-outfit-palette-v1/probe.mjs --show 黑色波點 yellow-orange-bright
```

## 實跑結果

### 各公開輸出
固定種子，比較「只差色系」的前後文字。單人全身、單人胸上特寫景別、雙人（人物 1 選色）三組結果一致。

| 公開輸出 | 有寫色系 | 受影響款數 |
| --- | --- | --- |
| Gpt | 810/810 | 90/90 |
| Z-Image（2.0、1.0） | 810/810 | 90/90 |
| Nano Banana 2.1 | 810/810 | 90/90 |
| Grok Imagine（2.0、1.1、1.0） | 810/810 | 90/90 |
| 胸上特寫照、全身角色照（僅單人） | 810/810 | 90/90 |
| 主 MJ（2.0、1.1、1.0、0.5） | **0/810** | **0/90** |

實際字句（黑色波點頭巾透紗套裝＋黃橘亮色，Gpt 節錄）：

> … black slouchy knee-high boots, … coordinated modern street-fashion editorial styling, outfit palette: yellow, orange, and bright warm color family.

同一組的主 MJ：`She wears a headscarf, a scarf, a cropped top, a skirt, knee-high boots, a shoulder bag and rings.`

- 主 MJ 衣物句只取品項名稱。90 款中只有 2 款帶一個色詞（`black`、`ivory`）。
- 主 MJ 不帶色是另一件事：它連原本的配色都不寫。本文各方案都不改它；要改需另行決定。

### 原句寫死的顏色
| 分類 | 款數 |
| --- | --- |
| 含彩色（紅、藍、粉等） | 68 |
| 只有黑白灰米 | 15 |
| 中性加棕、卡其 | 6 |
| 沒有衣物色詞（紅色亮面膠帶束帶造型） | 1 |

含色詞的子句共 557 段，每款中位數 6、最多 11。

### 各色系超出的款數
| 黑白灰 | 黑紅 | 丹寧 | 奶油米白 | 粉色甜酷 | 棕色復古 | 銀灰 | 綠灰 | 黃橘 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 78 | 84 | 89 | 88 | 83 | 89 | 89 | 89 | 89 |

限制：以色詞清單與我定義的色系範圍判定（見腳本 `FAMILY`），髮色句與金銀飾品不計；丹寧（denim）、豹紋（leopard）不算色詞，所以超出款數偏保守。這是「文字上矛盾」的候選數。**圖片模型遇到矛盾時實際怎麼畫，本次未出圖、未驗證。**

## 既有決定
[2026-10-27 A2](2026-10-27-a2-special-outfit-palette.md) 曾讓單人特殊穿搭**保留**色系。那次修的是「選了色系卻被清掉」的狀態錯誤，決策文沒有評估文字矛盾。方案 A、B 等於改掉它的使用結果。

## 方案

### A. 特殊穿搭停用色系
- 做法：引擎 `buildSpecialOutfitPrompt` 不再接色系；介面在特殊穿搭時不顯示色系欄（`features/page1/sectionEditor.js` 的 `overallPalette`；角色建模與雙人模式的色系欄也走這裡，會一起隱藏）。選值保留在存檔裡，不刪。
- 影響：90/90 款、上表所有非 MJ 輸出少掉這一句。套裝、連身不受影響。
- 相容性成本：
  - 收藏卡、Markdown 的原文不變；套用後重新生成會沒有色系句。
  - 暫存副本中只改引擎那一行，上述統計全部變 0。引用色系的 17 個測試檔 256 項，新增 5 項失敗（指令見文末）：
    - `complete look palette applies to special outfits, outfit presets, and dresses only`
    - `A2 JSON and complete Markdown retain original outputs and special palette after apply`
    - `A2 runtime complete-look palettes describe the exact selected family without instructions`
    - `A2 runtime historical inverse is exact, atomic, idempotent and isolated`
    - `A2 special tape every crop and all nine palettes retain existing scope without source controls`
  - 需要補歷史回放還原層並跑完整驗證（AGENTS.md：引擎改動）。完整 `npm test` 本次未跑。
- 代價：少了一個（多數情況不可靠的）換色入口。只隱藏介面不夠，舊選值仍會寫進 Prompt。

### B. 只對中性色款開放
- 直接照字面做（黑白灰米可選、句子不改）**解不了問題**：這些款原句仍寫 `black …`，黑色套裝加黃橘照樣矛盾。字面上沒有衝突的只有膠帶造型 1 款。
- 可行版本：開放 16 款（15 款黑白灰米＋膠帶；放寬到棕卡其為 22 款；其中含丹寧、豹紋者仍須逐款審），並把句子改成點綴語意，例如 `with yellow, orange, and bright warm accent colors`。其餘款比照 A。
- 相容性成本：A 的全部，再加上：
  - 目錄要加逐款「可選色系」標記（不建議執行時用詞表猜），需跑 sync、check、strict integrity。
  - 新字句要出圖確認點綴畫不畫得出來。出圖需付費，由 Cooper 決定。
  - 欄位名稱「完整造型色系」要改，否則與實際效果不符。
- 變體：90 款全部改成點綴句、不限中性款。改動最小、保住功能，但彩色款再加點綴色，效果更難預期，同樣需出圖。

### C. 逐款標記可換色部位
- 做法：比照套裝既有的逐件審核換色（`engine/outfitColorBindings.js`、`colorTargets`），每款標出哪些字句換成所選顏色。未選色時原文一字不改。
- 影響：最多 90 款、557 段含色詞子句要逐一判斷（撞色、圖案、品牌風格的句子多半不宜換）。
- 相容性成本：三案最高。目錄 schema 與 sync、各輸出與裁切／遮擋投影、胸上與全身衍生、收藏還原、歷史回放都要顧。主 MJ 若要帶色需另改其輸出合約。
- 適合：確定「特殊穿搭要能整套換色」時。建議先挑 3～5 款試作並出圖，再決定是否擴大。

## 建議
採 **A**。理由：現況任選色系都有 78 款以上寫出矛盾文字；A 改動點單一、結果確定、不需出圖；主 MJ 本來就沒有這個功能。日後若想要換色，C 可以獨立做，A 保留的選值不會妨礙。

需要 Cooper 拍板的：
1. 特殊穿搭是否需要換色功能（不需要 → A；要點綴 → B；要整套換色 → C）。
2. 若選 B、C：是否付費出圖驗證。

## 放棄的做法
- 在原句裡用程式批次刪掉色詞再套色系：會破壞圖案、撞色描述，且違反 Gpt 保留完整原句的規則。
- 只在介面顯示「可能衝突」提醒：矛盾仍寫進 Prompt。
- 字面版的「只開放中性色款」：理由見 B。

## 實作前注意
- `engine.js`、`sectionEditor.js` 目前有另一工作的未提交修改，需等它提交後再動。
- 套裝與連身也用同一個色系欄，原句同樣可能寫死顏色；**本次未查**。

## 附：方案 A 模擬測試的重現方式
在暫存副本做，不動 repo 的檔案。`/tmp/vps-sim` 須是不存在的新目錄。

```bash
mkdir /tmp/vps-sim && git archive edf418f3 webapp/src webapp/package.json knowledge_base scripts | tar -x -C /tmp/vps-sim && ln -s "$PWD/webapp/node_modules" /tmp/vps-sim/webapp/node_modules
```

先跑一次作基準（副本缺 git 歷史與 Docs，本來就有 11 項失敗）：

```bash
(cd /tmp/vps-sim/webapp && grep -rl completeLookPalette src --include='*.test.js' | xargs node --test --test-reporter=tap | grep -E '^# (tests|fail)|^ *not ok')
```

改引擎那一行（`buildSpecialOutfitPrompt` 不接色系），再跑一次上一個指令比較：

```bash
sed -i '' 's/appendCompleteLookPaletteDirection(outfitText, palette)/appendCompleteLookPaletteDirection(outfitText, null)/' /tmp/vps-sim/webapp/src/lib/engine.js
```

改後的輸出統計（應全部為 0）：

```bash
ENGINE_ROOT=/tmp/vps-sim/webapp/src node Docs/projects/special-outfit-palette-v1/probe.mjs
```

## 套用狀態（2027-01-01）
- 配件互動提交（`0e2781d5`）後已套用，見[現行規格](../specs/special-outfit-no-palette-v1.md)。已提交 `490fed5e` 並部署，未出圖。
- 另改一句工作台提示為「特殊穿搭自帶配色，不另外配色」（原句「指定衣服後可以在這裡一次配色」會誤導）。
- 本文「實跑結果」是修改前的數字；現在重跑探測腳本，色系組合皆為 0。修補草稿未納入版本庫，改動以提交紀錄為準。
