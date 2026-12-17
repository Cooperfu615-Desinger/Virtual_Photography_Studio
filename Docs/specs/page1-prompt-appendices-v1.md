# PAGE1 preview appendices v1

**2026-12-13　張數與比例**　[圖像工作區](model-generation-preflight-v2.md) 顯示文字與設定中的張數、比例差異。若能辨認內建附加，可選「本次略過四張模板」並保留自訂附加。MJ 的「本次只取描述」是另一項選擇。兩者都不改外部複製稿、工作台原文及既有收藏。

> **2026-12-12　文字去向**　首屏「看預覽」及「回到編輯」只移動位置。預覽、複製與明確帶入 DLL_PIC Pro 完整版包含已套用的附加。加入最愛與快速生成沿用原始版本。圖像草稿標明來源，排入任務後保留當時文字。 詳見[整合規格](studio-integrated-upgrade-v1.md)。

依[工作台 V4](prompt-workbench-v4.md)，附加指令及工作台筆記移至大型預覽下方，預設展開，可獨立收合。收合不清空設定。附加仍套用到目前模式所有有效輸出。

## 工作台筆記（2026-12-12）

2026-12-15 起，[DLL_PIC Pro 完整版](dll-pic-pro-workspace-v1.md)也能操作同一份筆記。在任一工作區按「帶入附加」只更新該工作區的自訂附加。工作台顯式帶入 DLL 的預覽仍可包含模板和備註。

- 工具區達 680px 時附加指令與筆記各占一半，較窄時上下排列。六個按鈕分兩欄，紅色「清除附加」在工具區上方，維持原有清除範圍。
- 首次開啟提供「筆記 1」，按「新增」會開啟下一筆空白筆記。最多三筆，達上限隱藏新增按鈕。各筆可直接編輯、多行貼上、複製全文，清空文字仍保留該筆。
- 同一網站與瀏覽器使用獨立的 `vps.page1.promptNotes` 儲存原文及最後使用的筆記。輸入立即儲存，跨分頁同步文字和筆數，已開啟的分頁各自保留正在編輯的筆記。儲存失敗會提示備份，該分頁切換工作區仍可取回草稿。清除網站資料會移除本機筆記。
- 編輯與切換筆記不會改變 Prompt、收藏或 DLL 草稿。只有「帶入附加」會複製當下文字並啟用自訂附加，保留既有模板與參考圖設定。若原有自訂攝影備註與筆記不同，即使已收合也須確認取代。取消後保留原狀。空白筆記不可帶入。
- 帶入後兩邊可分開編輯，後續預覽、複製與 DLL 完整版帶入沿用附加指令規則。「清除附加」不會改動任何筆記。

## MIDJOURNEY 的附加順序（2026-12-11）

- 主 MIDJOURNEY 四種寫法共用同一條規則。依序組合 F 區的圖片網址、參考圖人物指令（啟用時）、所選寫法正文、附加模板、自訂備註，最後才放 F 區參數。多比例比較的括號組合只出現在 `--ar`，避免分區及精簡標籤的內文重複展開批次。
- 組合時只從原始 MJ 卡片辨識 F 區參數。備註裡的網址、換行或類似參數的文字照原文保留。遇到無法辨識尾段的歷史文字，附加內容直接接在原文之後。
- 工作台預覽、複製與明確帶入 DLL 完整版使用相同順序。已帶入的草稿、手動編輯及排入的任務沿用各自保存的文字。

## 附加指令保留方式（2026-12-09）

- 工作台記住選用的模板、自訂附加開關與攝影備註原文。切換工作區、調整選值或寫法、隨機生成、回填、重新整理，以及用同一瀏覽器開啟網站後，都會把這組附加指令套到目前可用的 Prompt。
- 點其他模板會直接替換原模板。關閉「自訂附加」會保留文字，重新啟用即可繼續使用。只有「清除附加」會一起清掉模板、關閉自訂附加並清空備註。
- 「參考圖人物與穿搭」獨立記憶。切到不支援的模式會暫停套用，回到支援模式後自動恢復。「清除附加」保留這個開關的選擇。
- 設定儲存在同一瀏覽器的 `vps.page1.promptAppendices`，同網站已開啟的分頁會同步。工作台的預覽、複製、快速面板「開啟完整版」與完整版「帶入Prompt 工作台來源」都使用該卡目前寫法、參考圖設定、附加模板及自訂備註組合出的同一份文字。
- 從頂部分頁直接進入 DLL_PIC Pro 會保留已存在的草稿。按「帶入Prompt 工作台來源」才重新讀取當下的工作台卡片，若草稿有手動編輯的文字，取代前會要求確認。已排入的任務保留排入時的文字，收藏與快速面板生成沿用原始來源。

## 自訂攝影附加與 DLL 完整版帶入（2026-10-21，使用者已驗收）

本節是下方歷史「只預覽／複製、不帶入 DLL」的核准例外；用途為構圖、光線、色調與背景的一般攝影備註。

- 「自訂附加」獨立切換並展開多行輸入，與參考圖開關、四款互斥模板組合；也可單獨使用。依序輸出原始／參考投影、既有模板、自訂文字，各段以空行分隔。
- 保留輸入文字與換行，不翻譯、不改寫；空白備註不附加，空白來源不產生新輸出。每次從原始投影組合，重複切換或編輯不累加。當時 MJ 的備註放在參數之後，現行順序依上方 2026-12-11 的規則。
- 當時的暫存設計在新 preview 或離開工作台時重設。現行行為依上方 2026-12-09 的保留規則。
- 預覽與複製使用同一組最終文字。Prompt 工作台快速面板的「開啟完整版」攜帶同一組六輸出（實際存在者）、來源 ID／名稱與固定比例；快速生圖仍使用原來源，其他工作區行為不變。
- DLL 已有草稿時不自動覆蓋，依既有「帶入 Prompt 工作台來源」更新；取代自訂文字仍確認。帶入後來源留在 DLL 草稿，可重新載入，不回寫原始 Prompt。任務快照與其他模型／張數／比例契約不變。
- 參考模式同步的是文字，不上傳參考圖或新增 provider 圖片參數；四張模板不變更 DLL 原生張數。沒有自動付費生成。
- 程式範圍：`Page1Workspace.jsx` 的暫存 UI、`promptAppendices.js` 的純文字組合、`page1PromptOutputs.js` 的一致預覽／帶入資料、`DllPicProPanel.jsx` 的可選完整版來源與局部 CSS。不改 engine、資料庫、Functions 或任務控制器。

- 使用者驗收後要求移除附加區的常駐說明文字；保留按鈕、狀態、輸入框標題與 placeholder，行為不變。移除後 lint／build 與桌面／手機附加、版面檢查通過。

### 本機驗證

- 基底 `main@90ed932`，實作前與交付前皆已 fetch 核對。使用者已驗收並授權僅提交／推送本批；實際提交及 Pages 結果以 Git／Actions 為準。
- 新增四項回歸測試；相關 33/33、完整前端 1770/1770、Prompt Quality 745/745、lint、build、diff-check 通過。保留既有大型 chunk 提示。
- 同 seed `200 / prompt-quality-baseline --strict` 修改前後整份 log 相同：0 blockers／18 diagnostic-only signals。
- 隔離 Chromium，桌面 1440×1000／手機 390×900，共 28 項操作與五個現用工作區 smoke 檢查。四模板 × 普通／參考模式 × 六輸出完成 48 次真實瀏覽器 clipboard 讀回比對；多行、空白、鍵盤、開關保留／清除／重新生成與離頁重設皆通過。
- DLL 新草稿六輸出逐字一致、固定比例保留、既有自訂草稿不被覆蓋、取消／確認帶入、reload 保留、手機複製／帶入通過。快速面板用本機模擬任務驗證仍提交原始 GPT，沒有外部 POST。
- 無新 console error／page error、破圖或 document 橫向溢出。截圖已檢視；暫存證據 `/tmp/vps-custom-browser/results.json`、`desktop-before.png`、`desktop-after.png`、`390-prompt.png`、`mobile-dll.png`。不代替真實模型出圖驗收。

## Behavior (historical baseline)

- Four exclusive actions: 四張自由變化, 四張多機位, 素人失敗自拍 and 日常生活照; 清除附加 removes the temporary appendix.
- `webapp/src/lib/promptAppendices.js` owns stable IDs, labels, descriptions and English text. Add future templates here without changing engine or catalog data.
- Always compose from the original preview card value, never from previously appended text. Original bytes, including selected ratios and MJ parameters, are preserved. The original two templates add no ratio; the two snapshot templates append the approved request for four separate 9:16 photographs, without changing the original ratio fields or MJ tail.
- Apply to every currently available nonblank output (six for single subject, three for duo). Empty outputs stay empty. Summary stays unchanged.
- Copy uses the same value displayed in each preview. No provider request is made by these buttons.
- New preview object (reroll, setting-driven regeneration, restore) clears the action. Workspace unmount also clears it. This is not a saved generation setting.
- Favorites, DLL image-generation sources, locks, original preview payload, imports and storage schemas remain unchanged. The toolbar explicitly states this boundary.
- Existing full-body/crop instructions are not rewritten. External models may not follow the requested count, separation or viewpoint changes; this manual appendix does not promise strict geometric consistency or native Midjourney parameter compatibility.

## Snapshot templates (2026-09-30)

- 素人失敗自拍 uses the user's tested short wording: `Create a series of imperfect amateur smartphone selfies. Keep the same person, outfit, and setting described above; freely vary poses and camera angles. Generate 4 separate 9:16 photographs, not a collage, with no added text.` Selfies and companion-style casual portraits may mix; do not add an exhaustive flaw list.
- 日常生活照 uses the approved short wording: `Create a series of casual everyday snapshots with natural expressions. Keep the same person, outfit, and setting described above; freely vary activities, poses, and camera angles. Generate 4 separate 9:16 photographs, not a collage, with no added text.`
- Keep both actions in the existing registry and exclusive toolbar flow. No new count/ratio selectors or camera/pose locks. User tests accepted occasional four-panel collages; retain the requested separate-image wording without adding corrective instructions.

## Validation (2026-09-30)

- Snapshot extension: focused 5/5 and full frontend 1126/1126, lint/build passed. At desktop 1440×1000/mobile 390×900, six exact appended values, repeated click, new/old template replacement, clear restoring original bytes, keyboard activation and workspace-exit reset passed. All five workspaces loaded with no document overflow, broken loaded images or console warnings/errors. Screenshots: `/tmp/vps-snapshot-desktop.png`, `/tmp/vps-snapshot-mobile.png`. No clipboard round trip or external-model generation performed in this extension.
- Focused helpers/consumers: 5/5. Frontend full test suite: 1126/1126. Lint and build passed; existing large bundle warning remains. No engine or authored catalog changes.
- Browser: `http://127.0.0.1:5175/Virtual_Photography_Studio/`, 1440×1000 and 390×900. Six populated previews, free/multicamera replacement, repeated action, clear restoring exact original text, disabled clear, and reroll reset verified. Empty/unknown cases covered by helper tests.
- All five active workspaces loaded at both viewport sizes; no document overflow, broken loaded images, or console warnings/errors observed. Existing narrow-screen primary-action label truncation is unchanged. No Saved Cards written or provider generation requested.
- Copy button displayed success and shares the preview value through the existing callback. The browser automation virtual clipboard returned empty and refused paste, so cross-application clipboard contents are NOT verified. Do not describe this as a successful clipboard round trip.
- Screenshots: `/tmp/vps-appendix-desktop.png`, `/tmp/vps-appendix-mobile.png`.
