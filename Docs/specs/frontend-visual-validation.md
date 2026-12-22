# Frontend Visual Validation

Status: required completion workflow for user-visible frontend changes

Last updated: 2026-12-13 (Saved Cards removal and backup)

## Outcome

A frontend change is complete only when its intended behavior is visible, usable, responsive, and consistent with the existing Virtual Photography Studio interface. Automated tests and a successful production build are prerequisites, not substitutes for rendering and inspecting the actual app.

This workflow applies to React components, CSS, shared shell/navigation, copy that can affect layout, interaction state, deployable images, prompt preview presentation, and browser-facing import/restore behavior.

## Active Workspaces

The app has six active workspaces that share the shell and parts of the style system:

1. Prompt 工作台 (`page1`)
2. 角色建模 / Character Card Lab (`page2`)
3. 場景建模 / World Street Scene Builder (`page3`)
4. DLL_PIC Pro (`dll`)
5. DLL_VIDEO Pro (`video`)
6. Saved Cards (`page4`)

Pose / Action Pose and Observation Capture are integrated Prompt modes, not separate navigation workspaces. Exercise them within Prompt when affected. SUNO is not active.

## Validation Depth

Choose the smallest row that fully covers the risk. When a change spans rows, use the broader coverage.

| Changed surface | Required rendered coverage |
| --- | --- |
| Local copy, spacing, or styling | Changed workspace and changed state at desktop and mobile widths |
| Local interaction or conditional UI | Changed workspace; initial state plus each affected selected/disabled/loading/success/empty/error state |
| Import, restore, save, copy, or generated-output flow | Source workspace, destination/consumer workspace, and the complete affected transition |
| Shared component or shared generation styling | Every workspace that consumes it at desktop and mobile widths |
| App shell, navigation, global typography, or global CSS | All six workspaces, settings/navigation state, desktop and mobile widths |
| Responsive grid or breakpoint logic | Changed workspace below and above each affected breakpoint, plus a normal desktop and phone viewport |
| Image or preview asset | Every changed asset rendered in its card/panel, including loading/fallback behavior and the responsive crop |
| Prompt/compatibility behavior without intended layout change | Relevant prompt source and downstream consumer, then navigation smoke across all six workspaces |

## Preparation

Before opening the browser:

1. Read `AGENTS.md`, `Docs/current_project_state.md`, and the specification for the changed feature.
2. Inspect `git status` and the relevant diff. Record which visible surfaces and states should change and which must remain unchanged.
3. Run the targeted automated tests for the behavior.
4. Run the frontend completion gates from `webapp/`:

   ```bash
   npm test
   npm run lint
   npm run build
   ```

5. Start the development server from `webapp/`:

   ```bash
   npm run dev -- --host 127.0.0.1 --port 5175
   ```

6. Open `http://127.0.0.1:5175/Virtual_Photography_Studio/` and wait for lazy-loaded workspace content to settle before judging layout.

When feasible, capture the same viewport and state before and after a material visual change. If the pre-change state cannot be reproduced safely in the shared worktree, document the expected unchanged references instead of resetting other work.

## Viewport Set

Use these baseline viewports:

- Desktop: `1440 x 1000`
- Mobile: `390 x 900`

Add a tablet or intermediate width when the changed surface is dense. If work touches existing responsive rules near `1100px` or `820px`, inspect immediately above and below the affected breakpoint, not only at the two baselines. Browser zoom should remain at 100% unless the task is specifically about zoom or accessibility scaling.

## Render-and-Inspect Checklist

### 1. Runtime health

- The initial app shell renders and the requested workspace finishes loading.
- Navigation between covered workspaces succeeds without a blank or stale panel.
- There are no new browser console errors, unhandled promise rejections, or uncaught page errors.
- Changed images load successfully; expected fallback or empty states do not show broken-image icons.

### 2. Layout containment

- `document.documentElement.scrollWidth` does not exceed `clientWidth` unless document-level horizontal scrolling is an explicit approved behavior.
- Panels, cards, controls, menus, dialogs, and output previews stay within their containers.
- Long Chinese and English labels wrap or truncate intentionally; they do not collide with buttons or counts.
- Focus rings, menus, dropdowns, tooltips, and modal actions are not clipped by an ancestor overflow rule.
- Intentional scrolling remains inside clearly bounded areas such as long option lists or prompt previews.
- Opening, closing, selecting, loading, and pagination do not cause disruptive layout jumps.

### 3. Visual consistency

- Existing hierarchy, warm neutral palette, type scale, panel treatment, spacing rhythm, control shapes, and active-state language remain coherent.
- Primary actions are visually stronger than secondary actions; disabled controls remain recognizable without appearing active.
- Repeated cards and control groups align consistently. A local fix does not introduce an unexplained one-off width, radius, shadow, or color.
- The changed view still reads as a working creative tool, not a detached marketing section.

### 4. Responsive behavior

- Multi-column layouts collapse in a useful order; the primary task remains ahead of secondary output or utility panels.
- Controls remain tappable and labels remain readable at `390px` width.
- Navigation and settings remain reachable without accidental page overflow.
- Cards preserve useful image crops and do not become too short to identify or so tall that controls are effectively unreachable.
- Sticky, fixed, or full-height elements do not hide content behind the browser viewport.

### 5. Interaction and state

- Exercise the primary user action, not only the first rendered frame.
- Confirm selected/active styling tracks the actual selected value.
- Confirm disabled controls cannot be activated and explain their state when the existing interface does so.
- Check affected success feedback, copy/save/import confirmation, empty state, loading state, and error state.
- For import/restore flows, verify both the source state and the resulting destination state.
- Use keyboard navigation for changed controls: focus must be visible, activation must work, and focus must not become trapped or lost when a dialog/menu closes.

### 6. Content and compatibility

- User-facing labels match current names even where internal field names are historical.
- Counts, pagination, selected summaries, prompt-source choices, and saved-card metadata agree with the underlying state.
- Prompt text is not visibly duplicated, cut off, or assigned to the wrong public output.
- Existing saved/imported data still renders in the changed surface when compatibility is in scope.

## Workspace Scenarios

Run the scenarios affected by the change. For shell/global changes, run at least the bold scenario in every workspace.

### Prompt 工作台

- For independent desktop scrolling, run `node scripts/workbench_scroll_browser.mjs` with the local Vite server. Check all four columns, their top and bottom boundaries, keyboard focus, modal restoration, desktop and mobile navigation.

- Follow [V4](prompt-workbench-v4.md) and run `node scripts/workbench_v4_browser.mjs` with Playwright available and Vite on port 5175. Verify four columns above 1100px, one column below and at the breakpoint, and five equal main buttons with two equal portrait buttons on the next row. Select each available source before reading the single preview. Check dialog focus and the independent quick source.

- **Open each PAGE1 section and confirm sidebar, editor, output actions, and preview column remain usable.**
- Exercise the changed control, section random/clear behavior, or subject mode.
- Verify the applicable outputs, including all seven on the standard single-subject path. Compare preview, copy, Favorites, quick generation and explicit DLL_PIC Pro import with a recognizable appendix marker.
- When crop, wardrobe, character, duo, Pose Composer, or import behavior changed, inspect that exact state rather than relying on the default prompt.

### 角色建模

- **Open the card catalog, change pages, select a character, and inspect the configuration and output columns.**
- Confirm `10 / 10 / 10 / 3` pagination remains coherent for the current 33-card catalog.
- Confirm visible previews load and preserve intentional crops.
- When relevant, exercise hair, eyewear, wardrobe-layer choices, all six copy outputs, PAGE1 import, and the DLL PIC Pro prompt-source selector.
- Desktop should preserve the intended five-card grid where the layout has room; mobile should collapse without document overflow.

### Prompt 內指定動作／觀察式抓拍模式

- **Select a current specified action and inspect its description, selected state and affected output.**
- Exercise applicable gesture, expression, head and gaze states; old Pose Composer controls must remain retired. Verify Observation Capture source/import transitions when affected.
- Exercise Saved Cards save/restore with isolated fixtures when affected.
- If subject-mode gating changed, verify the disabled duo case and the enabled single-subject case.

### 場景建模

- **Change a scene field and confirm summary, anchor, and the three scene outputs update.**
- Exercise PAGE1 import when the world-scene bridge or related layout changed.
- Confirm dense location and output controls collapse to a usable single-column mobile layout.

### DLL_PIC Pro

- **Open the workspace and inspect navigation, prompt source and existing empty/history states using isolated data.**
- Exercise affected draft/preview/download states through the approved mock or fixture flow. A shell smoke check does not authorize paid generation or modification of private tasks.

### DLL_VIDEO Pro

- **Open the video workspace and inspect navigation, layout and affected draft/history states using isolated data.**
- Exercise playback/download or task transitions only when in scope with approved fixtures; report unverified provider/real-account behavior separately. Do not submit paid jobs merely to validate navigation.

### Saved Cards

- For the standalone browser cutover, run `node scripts/saved_cards_cutover_browser.mjs` against the loopback development server and production preview. Use synthetic cards only. Verify zero writes on file selection or confirmation alone, rejection of a damaged file, source drift and repeat activation, unchanged legacy keys, and a full recovery download from the reopened workbench. Check desktop and mobile layouts and browser errors. The activation page must retain its network restrictions.

- **Open Saved Cards, change a source filter, and inspect the card list at each supported density.**
- Cover both an empty result and a populated result when filter, storage, or migration behavior changed.
- Exercise the affected copy, restore/apply, export/import, pagination/load-more, or cloud/auth state.
- Run `node scripts/saved_cards_local_backup_browser.mjs` on loopback. Check no reads before activation, no writes or external requests, UTF-8 sizes and SHA-256, malformed and empty data, the migration marker, and refusal on access denial or changing data.
- Run `node webapp/src/features/saved-cards/legacyCapacity.browser.mjs` and `node webapp/src/features/saved-cards/legacyReview.browser.mjs`. Distinguish verified server reads from local budget warnings and cache-only previews. Verify retries, disabled removal, stale account responses and manual review.
- Run `node webapp/src/features/saved-cards/durableLibrary.browser.mjs` and `node webapp/src/features/saved-cards/savedCardsScale.browser.mjs` for incremental readback, ownership, cross-tab revisions, queue recovery and isolated restore. Keep real snapshots out of test fixtures.
- With the default development server on port 5175, run `node scripts/saved_cards_clear_browser.mjs`. Check the toolbar, confirmation counts, initial focus, cancellation, partial and full ZIP contents, download failure and retry, invalid IDs, and a same-ID edit in another tab. Include a filtered result longer than the first page.
- Run `node scripts/studio_sync_emulator.mjs --browser` against the same local server. Verify that signed-in removal preserves later additions, rejects version changes and invalidates confirmation on logout. Check partial receipts for a multi-batch conflict. Use synthetic data and the loopback emulator only.
- Run `node scripts/studio_storage_browser.mjs` with the opt-in server on port 5197 and `node webapp/src/features/saved-cards/useDurableFavorites.browser.mjs` for account-specific removal, stale lists and draft protection.

## Integrated workflow checks

Use [the studio acceptance report](../reports/studio-upgrade-2026-12-12/acceptance.md) for commands, representative viewport sizes and test boundaries. Use a new browser context with synthetic records. Keep the default build and the opt-in storage build on separate test origins.

- Check the workbench shortcuts on the first screen. Verify focus, selected section and scroll position when returning from preview. Test the paste dialog and settings dismissal with the keyboard.
- Compare the character handoff with the fields actually replaced. Navigate from PAGE3 to section D and verify the old location before applying the architecture. Check the subject and effective light afterwards.
- Compare a waiting task with a submitted task. Test empty picture results, selection, cancellation, return to video and preservation of motion. Use fixtures for recovery and avoid paid requests.
- Exercise filtered zero, full-library zero, corrupt data, unsaved drafts, scope confirmation, stale confirmation and version switching. For the opt-in path also test offline operations, account changes and a conflict.
- Include narrow touch widths, both sides of responsive breakpoints, dark theme, enlarged text, current-workspace semantics and short viewports. Record actual device or screen reader coverage separately from viewport and accessibility-tree simulations.

## V5.5 明暗外觀驗收

1. 在 webapp 執行 npm run lint。ESLint 載入 scripts/workbench-v5/check-colors.mjs，核對主題色及 src 內 CSS 的固定色碼。legacy-colors.json 逐檔記錄既有值與數量。新介面使用共用變數，確有圖像或色票需求才逐筆審核例外。另人工檢查 JSX 行內顏色、漸層、透明疊色及圖片上的文字。
2. 啟動上述本機服務後，在根目錄執行 node scripts/workbench-v5/browser.mjs。此命令包含 theme.mjs，可用 V5_SHOTS 指定截圖前綴。以獨立 Chromium 環境檢查 1440、820、390px 的六個工作區、明暗主題與系統切換。禁止對外送出任務或操作真實資料。
3. 自動檢查三種拍攝模式的按鈕位置與列高、各有效輸出、ABCDE 選取分頁、模式選取鍵及 Prompt 閱讀區對比。一般文字至少 4.5 比 1。補看焦點、懸停、停用與鎖定、提示、空白、錯誤、載入、放大與複製，確認色票和示意圖保留原色。手動檢查與自動斷言分別記錄。

## Evidence and Acceptance

For a material visual change, retain at least one desktop and one mobile screenshot of the final affected state. For an interaction change, record the state transition that was exercised; a screenshot of only the initial page is insufficient.

The validation report must identify:

- URL and viewport sizes;
- workspaces and states inspected;
- primary interactions exercised;
- console/page-error result;
- horizontal-overflow result;
- screenshot paths when captured;
- any skipped state and the reason.

The change passes only when:

- the intended outcome is visibly present;
- the primary flow completes;
- no new runtime error appears;
- no accidental document overflow, clipping, collision, broken asset, or unreachable control remains;
- desktop and mobile behavior are both acceptable;
- unchanged shared surfaces remain coherent.

Do not mark visual validation as passed when only tests/build were run, only one viewport was inspected, only the first frame was viewed, or a known new error was ignored. If a required state needs unavailable credentials or an external service, validate every local state available and report the exact unverified boundary.

## Concise Report Template

```text
Visual QA: PASS / PARTIAL / FAIL
URL: http://127.0.0.1:5175/Virtual_Photography_Studio/
Viewports: 1440x1000, 390x900[, breakpoint checks]
Covered: <workspaces and states>
Interactions: <actions exercised>
Console/page errors: none / <details>
Horizontal overflow: none / <details>
Evidence: <absolute screenshot paths or not captured>
Unverified: none / <boundary and reason>
```
