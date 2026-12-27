# 單人指定動作圖鑑與回眸站姿

依 Phase 2B R2 定案，按比較頁編號採 21、36、37、41、42、47、48、50 新版，其餘 49 款採初版（含 25）。編號只供選版，上線以指定動作 ID 讀取 actionImages.json。50 張直式、7 張橫式保留完整手腳，不裁成方形。沿用分層載圖，長邊依序為 256 WebP、512 AVIF、1152 AVIF。正式站不附生成原檔。

21 沿用 specified-standing-front-kick-hand-up 與原順序，改名「回眸看鏡頭」。舊鎖重新生成會採新姿勢，既存輸出不回寫。不以舊前踢素模回退。其餘 56 款動作文字、鏡位、頭向與視線規則均不調整，椅子等圖中物件不自動寫入 Prompt。

驗收時執行 node scripts/atlas_inventory.mjs、python3 scripts/check_public_assets.py 及 webapp 的 imageSources、lookBackStanding、specifiedActionUpperBodyStateBatch3 測試。於 B 神情姿態搜尋回眸，核對縮圖、高清、前後張、套用及失敗回退。Session Starter 兩版的來源分工與操作指令仍適用，無需改寫。
