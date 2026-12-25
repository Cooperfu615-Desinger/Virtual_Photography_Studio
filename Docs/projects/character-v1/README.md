# 角色建模草圖

- 開啟：`character-sketch.html`（單一檔案，不需伺服器）。
- 重組：在專案根目錄執行 `python3 Docs/projects/character-v1/build.py`。只讀 `webapp`，不寫入。
- 「衣櫃」的單品沿用 `../duo-v3/wear.js`（貼身、制服類未放入）。換裝後的 Prompt 是草圖把單品英文接上去的示意寫法，正式版寫法以引擎為準。
- 「角色素材」（生成套組、素材牆）只示意：不連任何服務，圖是角色卡原圖加上「示意」字樣。
- Prompt 用正式的 `buildCharacterCardPromptBundle` 產生。收藏、加入 Saved Cards、生成、帶回只示意。
- 版面樣式沿用 `../scene-builder-v1/template.html`。
