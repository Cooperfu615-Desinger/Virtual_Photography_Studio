# 「走路」與 12 項配件互動示意圖(2027-01-01,Cooper:「現在補圖」)

- 模型:DLL_PIC Pro、Comfy Cloud Seedream 5.5、1K、Seed 25122561;走路 3:4,其餘 1:1。
- 參考圖:`refs/ref-full.png`、`refs/ref-close.png`(由現有圖鑑高清圖轉出)。
- 字句:`node Docs/projects/accessory-atlas-v1/make-prompts.mjs`,全文在 `prompts.json`。
- 成果:13 張各出 1 次,DLL_PIC Pro 圖庫第 1751～1763 張(2027-01-01 下午 11:07 起),順序與 `prompts.json` 相同。
- 檢查:人物、服裝、背景一致,13 張可用。「包甩在肩後」背包偏身側,沒有完全垂到背後;「滑下一邊肩膀」另外多了雙手插腰。
- 2027-01-01 Cooper:「下載並做進網站」。原圖在 `originals/`(約 14 MB,不提交);`python3 scripts/build_accessory_atlas.py Docs/projects/accessory-atlas-v1/originals` 產出三種尺寸,公開素材容量 85.72% → 86.47%。
- 清單另放 `accessoryImages.json`,不併進 `propImages.json`:重建道具圖鑑會整檔覆寫。「走路」置中裁成 864×1152,沒有木偶備援圖。
- 驗證:`npm test`(唯一失敗的是舊的「走路有備援圖」預期,已改並重跑圖鑑測試 38/38)、lint、build、Python 測試、素材檢查;本機預覽桌機與手機看過選單、詳情、放大。
