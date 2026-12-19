# Visual Atlas 2.0.0 圖片包

第一批工作台經使用者確認。第二批依[正式規格](../../specs/visual-atlas-v2.md)量測，保留既有髮型。索引鍵是正式 ID，表情與世界地點另加斜線和變體。code 僅供搜尋。舊圖從主站根路徑讀取，其餘圖相對於版本資料夾。

## 本機核對

從儲存庫根目錄執行。預設檢查只需 Python 3.9+ 及專案 Node。追溯和重建需要四批本機來源，編碼使用有 AVIF 的 Pillow 11.3。指定新的空目錄，保留舊版。不要提交原圖或完整包。

```sh
python3 scripts/visual_atlas.py
python3 scripts/check_public_assets.py
python3 scripts/visual_atlas.py --trace 'wardrobe:上身-tops:襯衫:1'
python3 scripts/visual_atlas.py --build --output /tmp/atlas-basic-v2
python3 scripts/visual_atlas.py --build --extended --output /tmp/atlas-full-v2
```

工具檢查來源雜湊及尺寸、穿搭象限、ID、變體、180 舊圖、檔案雜湊與孤立檔。襯衫用 R01-1，開衩長裙用 B-4。WebP 78、AVIF 55、高清 AVIF 72，超過 512 KiB 試 66，再超限即停止。主站紅樓高清長邊 1200，完整包 1600。兩包 902 張基本圖雜湊逐一相同。

## Phase 2 本機實測（bytes）

| 內容 | 主站 | 完整包 |
|---|---:|---:|
| 基本圖 | 3,848,980 | 3,848,980 |
| 預覽 | 128,559 | 13,170,545 |
| 高清 | 1,228,751 | 172,234,339 |
| 索引 | 192,897 | 263,523 |

主站含八組高畫質樣本，public 共 1,739 檔、15,553,278 bytes，剩 175,362 bytes。完整包最大檔 523,667 bytes。以完整預覽與高清估算，外部每版約 176.8 MiB，雙版約 353.6 MiB，未含索引、備份及實際流量。服務和費率尚未決定。未上傳。

接入 UI 前，本機 dist 由 14,342,718 增至 19,741,905 bytes，含其他工作中程式。隔離 Chromium 模擬 gzip 和一小時快取，首載 16 請求、傳輸 968,382 bytes，重載零回源，單測索引再次讀取零回源。這是本機條件，並非 Pages 快取保證。

後續新增版本須先驗證圖片再切索引，檔名為 SHA-256 前 24 碼。保留已發布前版套件，回退時還原應用和對應索引、圖片，避免混版。主站餘量不足以並存完整第二套，需先決定外部儲存和快取策略。
