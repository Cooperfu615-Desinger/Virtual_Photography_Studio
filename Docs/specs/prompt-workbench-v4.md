# Prompt 工作台 V4

2026-12-17 核准。適用於 [工作台](../../webapp/src/components/Page1Workspace.jsx)，沿用[整合契約](studio-integrated-upgrade-v1.md)、[附加及筆記](page1-prompt-appendices-v1.md)與[生成前核對](model-generation-preflight-v2.md)。本規格取代舊版工作台的卡片排列與附加位置。

## 版面與操作

工作台可用寬度超過 1100px 時，依序配置選區、編輯、Generation Outputs、快速生成。扣除左右各 14px 與三個 12px 間隔後，使用 0.7、1、1.3、1 等比例。第一、二、四欄可獨立捲動。窄版維持相同順序的單欄及快速定位。返回編輯恢復原控制項與捲動位置。保留 A～F、雙人、抓拍、圖鑑及所有條件式控制項。

輸出依序為重抽、套用、收藏，生成摘要，輸出切換，寫法與附加狀態，單一唯讀預覽及複製、放大閱讀，附加指令，工作台筆記。摘要與兩個工具預設展開，收合不清除設定。預覽基準高 320px，窄欄 280px。對話框支援 Escape 與焦點返回。

| 第一排 | GPT Image | Z-Image | Midjourney | Grok Imagine | NanoBanana |
| --- | --- | --- | --- | --- | --- |
| ID | gpt | grok | ai | grok-imagine | nano-banana-2.1 |
| 第二排 | 胸上特寫照 | 全身照 | | | |
| ID | chest-up-portrait | full-body-character | | | |

手機同樣五等分，高 46px。只列有效輸出，每排靠左。初始或所選 ID 消失時取第一個有效版本，空白時停用複製。按 ID 保留選取，不持久化。名稱與順序只適用輸出面板，不改 DLL、歷史卡、資料欄位、寫法、亂數或鎖定。預覽、放大、複製與明確帶入完整版使用附加後文字。收藏與快速生成使用原稿。切換不改生成模型或既有排程。

## 階段與驗收

依序建立基準、四欄、編輯區、切換、閱讀、附加、跨區、完整回歸、手冊。依[視覺驗收](frontend-visual-validation.md)檢查 1440×1000、390×900、1100 與 820 兩側、窄手機及寬桌機。覆蓋六工作區、單雙人及抓拍、固定構圖、彈窗、空值與取消、舊資料回填及輸出逐字比對。只用隔離收藏與離線生成測試，不進行儲存切換。

基準 c4257fd4 的共享工作目錄另有未提交的神情及內層穿搭變更。改版前 node scripts/studio_flow_sample.mjs 的 vps-architecture-20261212 種子 150 筆摘要為 a81e87ddb4d7d2132cc118878ce06a8c0e510bcf93bf3acf55348b23cb5ec978，僅適用同一工作目錄的前後比較。
