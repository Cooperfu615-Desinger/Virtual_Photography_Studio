# 雙人模式草圖

- 開啟：`duo-sketch.html`（單一檔案，不需伺服器）。
- 重組：在專案根目錄執行 `python3 Docs/projects/duo-v3/build.py`（需要 Pillow 的 AVIF 支援與 `webapp/node_modules`）。只讀 `webapp`，不寫入。
- 檢查：`node Docs/projects/duo-v3/check.mjs [截圖資料夾]`（需要 Chrome）。

| 檔案 | 內容 |
| --- | --- |
| `new-content.mjs` | 新增的動作、神情、情境、拍法，以及示範用的場景與穿搭 |
| `core.js` | 相容規則、抽選、轉成正式引擎的設定 |
| `wear.js` | 完整穿搭的欄位、互斥規則與抽選，內容取自正式版 |
| `figure.js` | 兩人示意圖 |
| `sketch.js`、`extra.css` | 介面；版型沿用 `../scene-builder-v1/template.html` |
| `bundle.mjs` | 打包引擎，核對 880 份 Prompt 與正式程式逐字相同 |

草圖與正式程式有兩處刻意不同：衣服顏色改成兩人各自判斷（`bundle.mjs`），Midjourney／Nano Banana 的人物稱呼統一（`core.js` 的 `prompts`）。這兩處不在逐字核對的範圍內。
