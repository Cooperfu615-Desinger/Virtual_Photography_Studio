# 雙人攝影 v2

## Phase 0　2026-12-15

基準 main ce4374a4e75d7ef15439aa86450b3c27eb3aad3b。沿用[人物分區](duo-workspace-ui-v1.md)、[背面分層](wardrobe-layering-v2.1.md)及[模型核對](model-generation-preflight-v2.md)。本機保有其他工作的手勢、手動內搭及文件修改。不得重錄歷史基準或切換收藏儲存。

既有 B 區 duoPoseId、duoPoseBaseId、duoExpressionId 保留。A/B 人物編號獨立於畫面位置及主動角色。E 區共用 framingId、angleId、orbitId、lensId、apertureId、shutterId、opticalEffectId、filmId。單人限定的鏡位描述、自拍與場景投影需額外驗證，不直接移除原有排除條件。新選值須可從結構化選值回填，未啟用時不得改變亂數或原稿。

1. 建立互動角色、位置、接管與還原規則。
2. 建立分類動作與自然變化。
3. 加入各人的神情、視線、頭部及手部。
4. 核對景別、方位、俯仰、光線及成像。
5. 加入主體、焦點、構圖與入鏡保護。
6. 分開自拍來源、鏡頭察覺與抓拍時間。
7. 提供局部變化、複製、交換與穿搭搭配。
8. 驗證雙人 11 種寫法、單人及固定構圖、收藏、六區桌機與手機。不得付費生成或操作正式資料。

根目錄執行 node scripts/validate_prompt_logic.mjs 200 prompt-quality-baseline --strict，單人 13、雙人 13、固定構圖 174，阻擋 0，既有穿搭與場景診斷 25 筆分布於 24 組。webapp 下 node --test src/features/page1/duoEditor.test.js 通過 3 項。
