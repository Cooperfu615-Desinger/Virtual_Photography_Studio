# 雙人攝影 v2

**2026-12-25**　雙人主畫面改依[雙人工作台 v3](duo-workspace-v3.md)。以下保留當時內容，未被 v3 取代的規則仍適用。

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

## Phase 1–7　操作與資料

在 A 人物設定選擇雙人。B 的「雙人互動」可依八類篩選 116 項動作。「交換互動角色」只交換發起和配合動作的人，「交換畫面位置」改左右或前後。神情、視線、頭部與手部仍按人物編號。指定動作或個人表演接管原三項雙人控制，解除後恢復。單獨設定 E 區焦點時仍可保留原動作。

E 的「雙人構圖與抓拍」提供構圖、主體、焦點、入鏡保護、拍攝來源、鏡頭察覺及抓拍時機。自拍來源取主動人物，朋友拍下自拍時手機可入鏡。動作占用欄位與部分構圖衝突會顯示暫停。此版沒有對所有場景物件、視線、光圈與距離組合實施物理檢查。抓拍時機是雙人文字設定，不切換原有單人觀察式抓拍工作流程。

A 和 C 的複製與交換取目前指定值，隨機結果需要先套用目前預覽。C 可用同款保留配色、只複製配色，或補隨機色。配色快捷只提供黑白對比、灰階呼應、同色白系。完整造型的固定色與接管仍依原規則。

[工作台元件](../../webapp/src/components/DuoStudio.jsx)與[互動解析](../../webapp/src/lib/engine/duoStudio.js)共用白名單，結構化選值增加可選 duoStudio。歷史資料沒有此欄位仍走原流程。不同人物相對相機方向的額外服裝投影目前涵蓋平行正面、正側、正背、相反側影。一般選項沿用共用鏡位。保留既有生成與儲存模式，純文字貼回不保證完整還原新欄位。

## Phase 8　2026-12-15 本機驗收

整合提交 62b51d3d。在專案根目錄執行 node scripts/duo_photography_acceptance.mjs。輪替景別與八方位，116 動作各兩種主動方向各 11 寫法，2,552 份文字檢查完整動作及焦點。16 份 ZIP 檢查設定與 GPT 原文。另比對單人、未知動作與僅指定雙人焦點。未窮舉所有組合。

- webapp 的 npm test 單獨重跑 2,717 項通過，npm run test:prompt-quality 1,011 項通過。第一次執行期間改動來源造成快照不一致，加入精確逆向差異後並行驗收曾有一項子程序超時，均已在原限制下重跑通過。現有歷史基準保持原樣。
- npm run lint、npm run build、npm run audit:prompts:strict 通過。建置仍提示大型 chunk。稽核與 Phase 0 相同。
- wardrobe_acceptance、wardrobe_layers_acceptance、wardrobe_restore_browser 通過。使用本機 Chrome 的隔離資料，未接觸正式收藏。
- 1440×1000 與 390×900 六區檢查，操作 B 動作、互換、分人設定、暫停與恢復、E 焦點、套用、收藏重載、C 交換與復原、切回單人。未見頁面水平溢出、破圖、console error 或 page error。未做付費推論，不推定實圖品質。
