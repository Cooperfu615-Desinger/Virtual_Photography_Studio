# 觀察式抓拍草圖

- 草圖：`capture-sketch.html`（單一檔案，離線可開）
- 重組：在專案根目錄執行 `python3 Docs/projects/capture-v2/build.py`
- 檢查：`node Docs/projects/capture-v2/check.mjs [截圖資料夾]`

| 檔案 | 內容 |
| --- | --- |
| `new-content.mjs` | 建議新增的動作、光線、位置、察覺，六組拍法，借用圖片對照 |
| `core.js` | 呼叫正式引擎；相容規則、連帶更換與抽選 |
| `sketch.js`、`extra.css` | 操作介面；版面沿用 `../scene-builder-v1/template.html` |
| `bundle.mjs` | 打包，並核對草圖 Prompt 與正式程式逐字相同 |

草圖只讀正式程式，不寫入 `webapp`。
