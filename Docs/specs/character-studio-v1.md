# 角色建模工作台 v1

日期：2026-12-25。依據：Cooper 同意的[草圖](../projects/character-v1/character-sketch.html)第一批與[決策紀錄](../decisions/2026-12-25-character-sketch.md)。

## 畫面

- 電腦三欄：角色設定、選項圖庫、參考圖與 Prompt 及生成。手機分「設定／Prompt 與生成」。
- 角色圖庫一次列出 33 位，可依收藏、最近用過、髮長、髮色篩選。左下「抽一位」。
- 原裝單品與髮型顯示中文簡稱，只供畫面顯示，不進 Prompt。
- 姿勢用文字卡（目前沒有圖片），表情用照片。
- 復原與重做只存在記憶體。

## 每位角色各記各的

髮型、眼鏡、原裝勾選、補充描述、場景用姿勢與表情按角色分開保存。換角色不會帶走上一位的描述。

## 造型衣櫃

- 原裝不可改。「新造型」從目前選中的造型複製，可命名、切換、刪除。
- 造型只存有選的衣櫃欄位、飾品細節與脫掉的原裝。沒選的一律沿用原裝，不抽隨機。
- 衣服與配件清單、取代規則沿用工作台（`sectionEditor.js`、`wornAccessories.js`）。
- 換上的單品英文由正式引擎組句：只穿該層的衣服，固定正面全身，取 Wardrobe 段落或 She wears 句子。
- 正面全身寫不出的飾品（需下身的褲鏈、背鍊）改用單品自己的英文。
- 取代關係：特殊穿搭取代全部原裝；套裝與連身取代上身、下身、連身，套裝文字含鞋時也取代鞋子；上身或下身取代同位置與原連身；襪類、耳機、口罩、穿環是加上去，不取代原裝。

## 輸出與帶回

- 沒有造型時，六種輸出、收藏卡與帶回工作台和改版前逐字相同。
- 有造型時，造型寫進角色卡服裝層再走原本的組裝。大頭照不含服裝。
- 加入收藏卡保存換裝後的 Prompt，`profile.look` 記錄造型。
- 帶回工作台：保留的原裝沿用角色卡服裝層；工作台衣櫃欄位整組換成造型內容。
- 場景建模匯入角色時帶入同一套造型。

## 儲存

新增瀏覽器鍵 `vps_character_studio_v1`：`byId`（各角色設定與造型）、`favorites`、`recent`。原本的 `vps.page2Profile` 仍是目前角色。

## 程式位置

- 規則：`webapp/src/features/page2/characterStudio.js`；中文名稱：`characterNames.js`。
- 畫面：`webapp/src/components/Page2Workspace.jsx`、`webapp/src/styles/characterStudio.css`。
- `characterCardLab.js` 與引擎未修改。舊的 `characterCard.css` 不再使用，保留供歷史基準清單對照。

## 驗證

- `characterStudio.test.js`：含衣櫃每件單品與飾品都能產生英文、33 位角色無造型時逐字相同、描述不跨角色。
- `scripts/character_studio_browser.mjs`：1440、1280、390 與深色的實際點選。先啟動 5175。

## 未做

- 角色素材（生成套組、素材牆），等試生確認相似度。
- 換裝後的實際出圖效果 not_stated。
- 舊的角色頁驗收腳本（例如 `b3_character_wardrobe_browser.mjs`）沿用舊畫面的選擇器，本次未改寫。
