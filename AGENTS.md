# Virtual Photography Studio Agent Rules

These instructions apply to the whole repository. Optimize for the requested product outcome while preserving established prompt, storage, and UI contracts.

## Start With Current State

1. Read `Docs/current_project_state.md` before planning or editing.
2. Read `Docs/session_onboarding.md` for the current source-owner map, then the applicable authoring guide and feature spec. Use `Docs/conversation_handoff.md` only when current-state documentation does not provide enough history.
3. Verify the actual working directory, branch, HEAD and worktree inventory before editing; a familiar folder name is not proof of latest main. Follow the dated checkout guidance in `Docs/session_onboarding.md` without resetting or switching another session's work. Inspect `git status` and the relevant diff before editing. Existing changes and untracked files may belong to the user or another session.
4. State the intended outcome, success criteria, affected surfaces, and validation scope. Keep the implementation limited to that outcome.

## Catalog Source Workflow

- For catalog content, edit only classification JSON listed in `knowledge_base/catalog/index.json`; six knowledge-base Markdown files and `database.json` are generated. Follow `knowledge_base/catalog/README.md`.
- Preserve issued IDs and ordered aliases; append new permanent kebab-case IDs to `id_registry.json` as active. Never delete/reuse issued IDs or mint new frozen IDs. No retirement is authorized by C.
- Select a reviewed full `REGISTRY_BASE_COMMIT` before changes; sync and strict checks require historical registry validation. Initial C bootstrap is limited to the fixed pre-C commit; it cannot be reused after C is committed. Run sync, read-only `--check`, schema/history tests and strict integrity before frontend gates.
- This JSON rule applies to the catalog, not every source in the application. Current specified actions, character identities/shared wardrobe, and fixed-scene geometry have separate source owners; see `Docs/session_onboarding.md`. Do not add new public actions to retired Pose Composer controls.
- Stable IDs do not authorize changing display/random order. Existing A seals and outputs must not be re-recorded to hide migration differences. Pose and Observation Capture are integrated Prompt modes, not separate navigation workspaces.

## Catalog Semantic Source (D)

- Formal category JSON requires reviewed `meta.semantic`; generated Markdown/database must not be edited by hand. Follow `knowledge_base/catalog/README.md`.
- Preserve ordered semantic values, IDs and aliases. When editing zh/en/desc, record whether semantics change and why; use `scripts/suggest_catalog_semantics.mjs <id>` for read-only advice, never automatic replacement.
- Explicit semantic replaces inference before source metadata and dedicated fields; only historical/custom libraries without semantic use inference. Keep default runtime caches isolated.
- For clothing, follow the [wardrobe v2 specification](Docs/specs/prompt-engine-wardrobe-v2.md). Author `garmentStructure` alongside `en` in the indexed category. Check the exact source, surface, body region, layer, variants and color targets. Keep dedicated Character Card layers in their existing B3 source. Changes to visibility, occlusion or outfit replacement require full validation.
- D's original migration preserved then-known semantic mistakes; E only relocated legacy data. These are historical migration boundaries, not a claim that later approved A5/Phase 4/C fixes remain open. Consult current state and the applicable approved spec; preserve the original D/E baselines. P5b remains out of scope.

## Catalog Legacy Source (E)

- The approved 22 tables and two legacy category constants live in `knowledge_base/catalog/legacy_mappings.json`; `webapp/src/data/legacyMappings.json` is its byte-identical generated copy. Neither is a category file or an ID registry.
- Keep table/row/tuple order, labels, indices, targetZh and old IDs. Engine retains load-time maps, Map construction, slugify, first-match and missing-target fallback. Renderer text remains in engine.
- Every field follows `scripts/lib/legacyMappingContract.json`; source contract changes require review. Sync rejects malformed/duplicate-key source, and strict integrity checks catalog displayZh, embedded targets, attributes and legacy-key collisions. Run E tool tests as well as the normal matrix.
- Never re-record `engine/legacyMappings.baseline.json` to hide a migration difference. It seals pre-E computed values and 1,098 restore cases. Future approved behavior changes need a separately justified revision while preserving historical evidence.

## Product and Compatibility Boundaries

- Preserve the existing visual language and interaction patterns unless the user has approved a new direction. Layout, workflow, or visual-hierarchy changes should be aligned with the user before implementation; a wireframe is discussion material unless explicitly approved as the specification.
- Treat saved data, lock IDs, section labels, import/restore payloads, renderer output fields, button labels, and browser-storage keys as compatibility surfaces.
- Keep the historical public mappings: `Gpt` -> `grokPrompt`, `Grok/Z-Image` -> `zImagePrompt`, and `AI` -> `midjourneyPrompt`. Do not rename them as cleanup.
- Retain compatibility fields such as Character Card `identityAndBody` even when newer renderers use structured fields. Do not remove legacy migrations without fixtures for old inputs.
- Interface files (`.jsx`, `.css`) are outside [historical replay](Docs/specs/ui-presentation-replay-v1.md). Never put selection rules or prompt text in them. Engine, catalog, restore and output seals keep their exact inverse rules.
- Do not reintroduce SUNO, hidden legacy controls, paused style-prefix work, Pose Modifier, or Pose Composer scene filtering unless the user explicitly reopens that scope.
- Avoid combining a compatibility migration, prompt wording change, visual redesign, and broad refactor in one change.

## Phased Development and Git Delivery

分階段開發與 Git 提交規則（2026-12-17）。適用於使用者已明確授權 Commit 與 Push 的分階段任務。唯讀分析、規格討論及未授權的操作仍依原限制執行。本規則不授予常設權限。

1. 每個階段完成後，依本文件的驗證矩陣執行該階段適用的本機檢查。
2. 驗證通過後，只暫存本階段的變更並建立獨立 Commit，保留每個階段的開發紀錄。
3. 中間階段只在本機 Commit，原則上不 Push。
4. 最終階段須對整批變更執行適用的完整回歸驗證，通過後建立最終 Commit。
5. 所有階段完成且通過下列推送前檢查後，將整批 Commit 一次 Push 至 GitHub。保留現行 main 開發方式與 GitHub Actions 機制。
6. 每次 Push 前，包含其他 Session 的單次推送，先核對遠端 main 最新版本及本機所有待推送 Commit 的作者、用途和差異。共用 main 會一併推送先前的 Commit，只檢查暫存區或 HEAD 並不足夠。
7. 如含其他 Session 未完成或歸屬未明的 Commit，先暫停推送並協調整合方式。不得擅自推送、重寫他人歷史或覆蓋其工作。
8. Push 後持續監控對應版本的 GitHub Actions。需部署時，核對 GitHub Pages 實際部署版本。依既有規則略過部署的純文件變更，確認略過符合預期並如實記錄。
9. 若出現錯誤，在授權範圍內直接排查與修正，重新驗證後建立修正 Commit，再次核對待推送內容、Push 並追蹤結果。
10. 最終部署成功或確認依規則免部署後，統一回報開發、驗證、提交與部署結果。若有必須由使用者決定的阻礙，及時提出。
11. 使用者當次另有明確指示時，依當次指示執行。

## Scope and Autonomy

- User preference (2026-10-20): develop directly on `main`; do not create feature branches unless the user explicitly requests one. Continue to inspect and preserve unrelated work before editing. This does not grant standing permission to commit, push, or deploy.
- For analysis or diagnosis, inspect and report; do not silently implement a fix.
- For an implementation request, make the smallest coherent change, add proportionate tests, validate it, and report the result.
- Do not broaden the task into unrelated cleanup, dependency upgrades, data migrations, deployment, commits, pushes, or external changes without authorization.
- Ask before making a choice that changes product behavior beyond the stated outcome. Otherwise, use a reversible, convention-preserving assumption and record it.
- Protect unrelated dirty work. Never reset, restore, delete, reformat, stage, or overwrite another session's changes. If an overlap cannot be safely separated, stop and report the exact conflict.

## Prompt Changes and Evaluations

Read `Docs/specs/page1-single-prompt-compression-guide.md`, `webapp/src/lib/engine/promptOutputContracts.js`, `webapp/src/lib/engine/representativePromptFixtures.js`, and the relevant authoring guide before changing prompt data or renderers.

- Build all outputs from the same resolved selections and shared structured model.
- `Gpt` is full fidelity: preserve every effective selected English description. Only reorganize formatting, remove empty values, and remove exact duplicates.
- Apply the [standalone Body Type rules](Docs/specs/gpt-standalone-body-omission-v1.md). Omit that source in main GPT (including each role in duo) and GPT chest-up. The full-body character reference keeps it at its original position. Z-Image keeps the complete source. Main MJ uses the six reviewed descriptions in [its own contract](Docs/specs/midjourney-natural-main-v1.md). Preserve adult identity, canonical pose, resolved selections, Character Card body, permanent identity, legacy `identityAndBody` and structured Saved Cards.
- Apply the [wardrobe visibility rules](Docs/specs/prompt-engine-wardrobe-v2.md) per wearer before rendering. Use the effective camera, individual body regions and reviewed layer coverage. Preserve the complete surviving descriptions in GPT. Crop alone never removes wardrobe. Keep the full-body reference independent of shot direction. Resolve preset shoes and legwear once, preserve manual substitutions and keep random draws in order. Never infer unseen details from pasted text or rewrite historical cards.
- For [image-generation handoff](Docs/specs/model-generation-preflight-v2.md), distinguish writing version, prompt source, attached images and requested model. Validate both queue entry and submission, preserve custom text and never silently change the model, ratio or count.
- Approved narrow exception: ordinary single main GPT may project reviewed Scene/Lighting floor/sky visibility by effective camera direction, per `Docs/specs/gpt-scene-lighting-visibility-v1.md`. Preserve full surviving source, GPT section order, light core, subject light and canonical pose. Do not copy Z compaction, upper-scene additions or camera-distance wording; all excluded modes and derivatives stay unchanged.
- Later approved Composition exception: ordinary single main GPT may express crop-aware angle geometry and six full-body camera groups per `Docs/specs/gpt-composition-camera-spatial-v1.md`. Preserve ratio, orbit, hand composition modifiers, pose, other sections and excluded paths. This does not authorize Z assembly, new support geometry or lens changes.
- Approved follow-up: ordinary main GPT/Z mediumWaist and cowboyKnee worm-eye use near-contact camera wording per `Docs/specs/close-worm-eye-medium-cowboy-v1.md`; preserve other crops, all existing exclusions, pose, orbit, scene and selected lens.
- `Grok/Z-Image` is a source-traceable reduction: remove redundancy and internal control language, use minimal connective grammar, and do not invent visual facts.
- `AI` follows its mode-specific compact contract. Compression must retain the required identity, wardrobe, scene, imaging, and other mode-specific anchors.
- Preserve all four Character Card permanent identity anchors in compact outputs. Mutable hair, makeup, wardrobe, or accessories must not replace identity.
- When Pose Composer is active, preserve the shared canonical pose. Ordinary PAGE1 single-subject main Z-Image alone may assemble the same projected sources without relational independent anchors, retain explicitly source-marked manual sitting objects, and relocate visible selfie-action text into capture context, per `Docs/specs/page1-single-scene-integrated-assembly-v1.md`. GPT, MJ, derived outputs, duo, fixed composition, dedicated subjects, Character Cards and supine surface-led paths retain the exact canonical-pose contract.
- Keep the full-body character output single-subject, fixed at `9:16`, and complete from head to footwear/accessories. It must not inherit a crop that hides wardrobe.
- Approved main-Z follow-up: ordinary single and the three Japanese carriage fixed sets may group surviving scene, unchanged projected pose, existing visible selfie capture source, light and camera wording into one opening capture paragraph under `Docs/specs/z-image-on-location-capture-v1.md`. Ordinary Z may append the conditional shared-ambient sentence; carriages retain their existing relationship. Do not alter other five outputs, selections, canonical source text, support objects or excluded paths.
- Approved chest-output follow-up: `chest-up-portrait` preserves the same resolved capture state under `Docs/specs/chest-up-same-state-v1.md`. Reproject raw resolved sources to chest visibility; retain posture identity and selected manual seats; apply the main GPT camera, scene, ambient and imaging policies with their mode exclusions. It owns `4:5`. The former `chest-up-mj-portrait` output was removed on 2026-10-14 per `Docs/specs/prompt-official-fixes-v1.md`; do not reintroduce it. Live F settings update only the main MJ tail. Existing Saved Card data that still contains the removed output is kept, not rewritten.
- Do not leak internal guard, fallback, integrity, or selection-control language into public prompts.
- Add or update a focused regression fixture before changing behavior. Change one instruction/behavior group at a time, then compare the same fixtures and seed.
- Use deterministic seeds for comparisons and exclude runtime IDs/timestamps. Eligible local Prompt copy changes use the targeted before/after plan below; other Prompt changes run `scripts/validate_prompt_logic.mjs` with the same count and seed before and after the change.
- Eligible local Prompt copy changes run the focused output-contract, representative and feature checks specified below. Other Prompt changes run `npm run test:prompt-quality` from `webapp/`; use `npm run audit:prompts:strict` when the full blocking gate is required. Check every current public output applicable to the affected item, not only the legacy four-output contract.
- Heuristic audit findings are diagnostics, not automatic failures. Separate new regressions from known wardrobe-combination findings; do not rewrite unrelated behavior to make the count smaller.
- For wardrobe renderer or compatibility changes, add the applicable offline checks in [wardrobe v2](Docs/specs/prompt-engine-wardrobe-v2.md) to the normal gates. They cover the fixed historical inputs, current writing variants, camera combinations, wearable substitutions and browser round trips. For model handoff, include the [preflight matrix and browser checks](Docs/specs/model-generation-preflight-v2.md). Preserve historical seals. Treat live image quality and paid inference as separate from local acceptance.

## Local Prompt Copy Changes (局部 Prompt 文案調整)

Read [the local copy validation spec](Docs/specs/local-prompt-copy-validation-v1.md) before choosing this path. This local validation exception is separate from the reviewed CI pilot in [the scoped copy CI spec](Docs/specs/ci-prompt-copy-v1.md); only its registered profiles can use the CI copy route.

- Before editing, record the baseline, exact existing item IDs/text constants, source owners, old/new text, consumers and required cases. Eligibility requires a bounded copy-only change: no item additions/removals, ID/name/order/pool/semantic/schema changes; the only alias exception is appending the exact previous complete English at the tail of `legacyPromptAliases` while preserving every existing entry and order, with collision and old/new restore checks, and no new behavior in selection, color, visibility, assembly, compatibility or storage/restore. An item-specific literal in code may qualify only when its consumers and behavior are proven unchanged; a small diff or a JSON file alone is not evidence.
- Keep the existing authoring, catalog sync/check, trusted registry history, schema, semantic review, strict integrity and applicable legacy-mapping checks. Preserve frozen baselines and historical aliases; do not omit necessary compatibility work to qualify for this exception.
- Validate all affected items through their applicable public outputs, mode/crop boundaries, colors and existing compatibility/restore paths. Compare the same fixed inputs/seeds before and after, allow only the approved text and its documented projections, and check unchanged selections, metadata and RNG. Include fixed-seed unaffected representatives, focused contract/feature tests, lint/build and the affected desktop/mobile preview/copy/downstream flow. The spec defines the detailed evidence and conditional checks.
- When these conditions hold, the local plan does not require full `npm test`, the entire `test:prompt-quality` list, global strict Prompt audit, unrelated historical matrices or a six-workspace smoke solely because public Prompt text changed. This exception takes precedence over those blanket local gate requirements in the general Prompt-data row and older authoring/feature validation lists; product contracts, specific compatibility assertions, catalog checks and an explicit task requirement for full validation still apply.
- Escalate to the full Prompt-data/renderer/compatibility gates if the scope expands, text affects recognition or branching, aliases need changing beyond the approved exact-old-English tail append, semantic metadata need changing, non-target outputs/selections/RNG differ, or the impact/required focused evidence cannot be established. Fix a known approved-text assertion narrowly; never skip a failure or rewrite an immutable seal to remain on the local path. Preserve unrelated work and report pre-existing failures separately.
- Report why the change qualifies, the cases/commands actually run, results and timing, any justified non-applicable cases, and which broad suites were not run locally. This does not claim equal per-change exhaustive coverage or guarantee a time budget. Existing tests and package scripts remain intact. CI selection follows only the separately reviewed scoped-copy spec; catalog, lint/build, Functions and deployment checks remain required for copy changes. No scheduled audit, case retirement or commit/push permission is introduced.

## Validation Matrix

Documentation-only CI routing follows [the docs CI spec](Docs/specs/ci-docs-only-v1.md); registered copy profiles follow [the scoped copy CI spec](Docs/specs/ci-prompt-copy-v1.md). Interface-only changes follow [the interface CI spec](Docs/specs/ci-interface-v1.md). Unknown files, missing evidence and mixed changes still use full CI. Keep the no-cancellation queue, stale-deployment guard and always-running result summary.

The separately approved [daily full-validation spec](Docs/specs/ci-daily-validation-v1.md) checks main at 04:17 Asia/Taipei. Only verified complete validation or equivalent approved narrative-document differences permit skipping. Daily check-only success is not full-test evidence; current-copy probes complement unchanged historical assertions. The daily workflow cannot deploy, cancel product work, replace Pages evidence or change push routing/branch protection. Local validation requirements and commit/push authorization remain unchanged.

Run focused checks first. Classify local Prompt copy changes using the section above; otherwise expand to the full gates appropriate to the changed surface. Catalog requirements are additive even when the local copy path applies.

| Change | Focused validation | Completion gates |
| --- | --- | --- |
| Documentation only | Link/path review and `git diff --check` | No code suite unless the document is generated or changes a documented executable contract |
| Focused frontend logic | Relevant `node --test <test-file>` files | From `webapp`: `npm test`, `npm run lint`, `npm run build`; inspect the affected browser flow when behavior is user-visible |
| Eligible local Prompt copy only | Item-specific before/after cases, focused contract/representative/feature tests; see [spec](Docs/specs/local-prompt-copy-validation-v1.md) | Applicable catalog checks, lint/build, affected desktop/mobile flow, evidence report and `git diff --check`; no automatic full local suite |
| Other Prompt data, renderer, or compatibility; escalated local copy | Relevant prompt-pipeline/feature tests plus `npm run test:prompt-quality` | Frontend full gates, same-seed `npm run audit:prompts:strict`, and browser smoke across all six active workspaces |
| Interface-only files listed in `scripts/lib/ciInterfacePolicy.json` (components, CSS, display text, pictures) | `npm run test:interface` | From `webapp`: `npm run check:interface`, `npm run lint`, `npm run build`, and inspect the affected screens. No full local `npm test` and no replay inverse; see [the spec](Docs/specs/ci-interface-v1.md) |
| Other UI or interaction changes, including selection rules and shared state | Relevant state/helper tests | Frontend full gates and the render-and-inspect workflow in `Docs/specs/frontend-visual-validation.md` |
| Catalog JSON or reference manifests | Relevant sync/manifest tests | From root: run `python3 scripts/sync_to_json.py` when catalog JSON or manifests changed, then `python3 scripts/sync_to_json.py --check` and `python3 -m unittest discover -s scripts/tests`; add `python3 scripts/check_public_assets.py` for deployable assets |
| Firebase Functions or shared provider contract | Relevant Functions/client tests | From `functions`: `npm test`, `npm run lint`; also run affected frontend gates and shared-contract tests |

For a narrow change, a failing unrelated pre-existing check is not permission to edit outside scope. Confirm it is pre-existing, preserve evidence, and report it.

## Browser Completion Criteria

A user-visible change is not complete after code review, tests, or build alone. Render the app at `http://127.0.0.1:5175/Virtual_Photography_Studio/`, exercise the affected state, and inspect it at desktop and mobile sizes.

For an eligible local Prompt copy change, inspect the affected selection, preview, copy and applicable downstream flow at both sizes under the local copy spec. Public text changing alone does not require all six workspaces; shared generation behavior, shell/layout or output-consumer logic changes use the full procedure below.

- Check the affected workspace and any downstream import/restore/output consumer.
- For shared shell, navigation, typography, generation, or workspace CSS, inspect all six active workspaces: Prompt 工作台, 角色建模, 場景建模, DLL_PIC Pro, DLL_VIDEO Pro, and Saved Cards.
- Confirm no unexpected horizontal page overflow, clipped or overlapping controls, unreadable wrapping, broken images, missing content, or layout shift.
- Exercise the primary interaction and its selected, disabled, loading, success, empty, or error states when affected.
- Inspect browser console errors and uncaught page errors. Do not dismiss new errors because the page still renders.
- Preserve intentional scrolling inside bounded panels; distinguish it from accidental document overflow.
- Record the viewport(s), states exercised, and result. Capture before/after or final screenshots for material visual changes.

Use `Docs/specs/frontend-visual-validation.md` as the full procedure and acceptance checklist.

## Stopping and Reporting

- Continue through safe in-scope alternatives when a check fails. Stop only for a genuine authorization decision, unsafe overlap, unavailable required input, or an external blocker.
- Do not claim completion when required validation was skipped. State exactly what remains and why.
- In the final report, lead with the product outcome, then list changed files, validations run and their results, browser evidence when required, and any known limitations or pre-existing findings.
- Do not commit, push, deploy, or stage files unless the user explicitly requests it.

## Session Starter 手冊同步維護

- 專案架構、Prompt Engine、資料庫編輯規則、功能模組、驗證流程、Git 交付或 Session 協作方式變動時，最終更新規範階段必須一起檢查 [HTML 手冊](Docs/VPS-Session-Starter.html) 與 [Markdown 手冊](Docs/VPS-Session-Starter.md)。有影響時同步更新兩份的說明、範本與授權邊界，無需修改時在驗收紀錄說明原因。
- 核對章節、連結、檔案路徑與可複製指令，兩版相對應的指令須逐字一致。手冊變更時以桌面及手機尺寸驗證本機 HTML 的搜尋、導覽、複製與版面，並執行 git diff --check。此規則不授予額外寫入、提交、推送、部署或生成權限。

## Session Synchronization

New sessions must read this file, `Docs/current_project_state.md`, and `Docs/session_onboarding.md`, then the task-specific source-owner guide and applicable spec. For an already running or idle session, send this instruction before its next edit:

> Reload the root `AGENTS.md`, `Docs/current_project_state.md`, `Docs/session_onboarding.md`, and the applicable spec before continuing. Keep your current scoped task and all uncommitted work; do not reset or abandon it. Reconcile your plan and validation with the new rules, inspect shared-file changes before editing, and report any overlap you cannot safely isolate.

The session should acknowledge the refreshed scope, continue rather than restart, and use the validation matrix for its remaining work.
