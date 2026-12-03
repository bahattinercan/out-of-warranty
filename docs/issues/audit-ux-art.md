# UX, Mobile, Localisation, Art & Audio Audit

Scope: `index.html`, `css/style.css`, `js/i18n.js`, `js/mobile.js`, `js/feedback.js`, `js/settings.js`, `js/audio.js`, `js/assets.js`, `assets/manifest.json`, `js/robot-animation-manifest.js`, `js/robot-rig-runtime.js`, `js/rigs/*`, `art/`, `fonts/`, `docs/plans/audio/*`, `docs/plans/art/*`, and `tests/{i18n,mobile,feedback,audio,encoding,robot-animation}.js` (static analysis only; no browser rendered).
Counts per severity: 1 P0, 7 P1, 3 P2, 2 P3 (13 total).
Top 3 player-facing risks: (1) touch/mobile HUD overlap and undersized tap targets (<44 px) on narrow/portrait viewports, (2) 13 hardcoded Turkish DOM attributes plus Turkish-only feedback report exports bypassing `js/i18n.js`, (3) `39.37 MB` of ungated gameplay PNGs and `2.36 MB` of retired MP3s bloating the `66.36 MB` `assets/` bundle alongside unfulfilled `robot-sheets/*` references.
Measurements: `tests/i18n.js` 139/139 passed (845 keys across `en`, `zh-Hans`, `ru`, `es-ES`, `pt-BR`), `tests/mobile.js` 24/24, `tests/feedback.js` passed, `tests/encoding.js` 135/135, `tests/robot-animation.js` 802/802, `tests/audio.js` 34/35 (1 failed: `VFX is not defined`), `tools/art-gate.js` 3946/3946 (12 palette warnings).
Additional metrics: 13 hardcoded Turkish `aria-label`/`title`/`placeholder`/`alt` attributes in `index.html`; smallest interactive target `12x12` CSS px slider thumb (`24px` track) and `26px` mute buttons; `assets/` = `66.36 MB` (397 files, `323/391` manifest entries `gate: "pending"`), `art/` = `116.04 MB` (116 files), `fonts/` = `75.27 KB` (10 files).

### UX-1: Include vfx.js in tests/audio.js harness to fix spatial audio test
- Severity: P0
- Type: bug
- Evidence: `tests/audio.js:8` loads 15 scripts (`i18n` through `rigs/kopek`) without `"vfx"`; running `node tests/audio.js` fails 1/35 at `patlama ve oyun olayları konum bağlamını sese taşır` with `VFX is not defined`.
- Why it matters: A broken audio regression test hides real spatial-audio or explosion-SFX regressions from CI and local verification (`npm run verify`).
- Proposed change:
  - Add `"vfx"` to the script list in `tests/audio.js:8` before `"game"`.
  - Re-run `node tests/audio.js` to confirm all 35 assertions execute against the real `VFX` gate.
- Acceptance: `node tests/audio.js` exits 0 with `35/35` passing tests.
- Effort: S
- Labels: audio, tests, regression

### UX-2: Adjust mobile-controls bottom offset to stop overlapping battle-bar
- Severity: P1
- Type: ux
- Evidence: `css/style.css:1915` positions `#mobile-controls` at `bottom: calc(84px + env(safe-area-inset-bottom, 0px))`, while `#battle-bar` height is `108px` (`css/style.css:210`), `116px` at `max-width: 760px` (`css/style.css:1172`), and `122px` at `max-width: 480px` (`css/style.css:1189`); only `@media (pointer: coarse) and (orientation: landscape)` (`css/style.css:1165-1167`) raises `#mobile-controls` above `#battle-bar`. Static analysis only (needs visual verification on touch/portrait viewports via `index.html?touch=1`).
- Why it matters: On touch tablets and narrow/portrait screens, the D-pad overlaps the top 24–38 px of `#battle-bar`, obscuring robot health cards and weapon slots.
- Proposed change:
  - Derive `#mobile-controls` `bottom` from a shared `--battle-bar-h` CSS custom property updated per breakpoint (`108px`, `116px`, `122px`, and `clamp(80px, 22dvh, 96px)`).
  - Verify clearance above `#battle-bar` in both portrait and landscape coarse-pointer viewports.
- Acceptance: At `320x568`, `760x1024`, and `844x390` (`?touch=1`), `#mobile-controls` bounding box bottom stays at least `8px` above `#battle-bar` top.
- Effort: S
- Labels: mobile, ui, layout

### UX-3: Save feedback report text alongside attached screenshot on download
- Severity: P1
- Type: bug
- Evidence: `js/feedback.js:343-346` returns `downloadAttachment()` early whenever `_attachedImage && _attachedImage.dataUrl` is set, skipping `buildReportText()` and `DIAG.reportText()` entirely.
- Why it matters: Players who attach a screenshot and click Download receive only the PNG image, losing their written bug description, category, rating, and diagnostic logs.
- Proposed change:
  - Update `downloadReport()` in `js/feedback.js` so that when an image is attached, it downloads the `.txt` report from `buildReportText()` in addition to the `.png` attachment (or embeds a note referencing the downloaded PNG filename).
  - Add a regression assertion in `tests/feedback.js` covering `downloadReport()` when `_attachedImage` is present.
- Acceptance: Clicking `#fb-download-btn` with an attached image triggers download of the `.txt` report containing `buildReportText()` as well as the `.png` image, verified by `node tests/feedback.js`.
- Effort: S
- Labels: feedback, diagnostics, ux

### UX-4: Localise mobile D-pad and feedback modal attributes via i18n keys
- Severity: P1
- Type: localisation
- Evidence: `index.html:108,268,495,507,572-585` contain 13 hardcoded Turkish `aria-label`, `title`, `placeholder`, and `alt` strings (`Dil`, `Arayüz Dili`, `#fb-message` placeholder, `Eklenen görsel`, `Mobil Kontroller`, `Sola Yürü`, `Sağa Yürü`, `Sıçra`, `Atışı İptal Et`) without `data-i18n*` attributes; `js/i18n.js:4386-4407` only translates `data-i18n`, `data-i18n-title`, and `data-i18n-aria`.
- Why it matters: Non-Turkish players see Turkish tooltips, textarea placeholders, and screen-reader labels on touch controls and the feedback modal.
- Proposed change:
  - Extend `applyDomTranslations()` in `js/i18n.js` to support `data-i18n-placeholder` and `data-i18n-alt`.
  - Add `data-i18n-aria`, `data-i18n-title`, `data-i18n-placeholder`, and `data-i18n-alt` attributes in `index.html` and matching keys (`mobile.controls.*`, `feedback.messagePlaceholder`, `feedback.attachment.previewAlt`, `hud.language`, `settings.gameplay.langLabel`) to all 5 required dictionaries in `js/i18n.js`.
- Acceptance: All 13 attributes update on `setLocale("en")` and `node tests/i18n.js` passes with zero missing keys.
- Effort: S
- Labels: i18n, a11y, mobile

### UX-5: Sync documentElement lang attribute when locale changes
- Severity: P1
- Type: a11y
- Evidence: `index.html:2` sets `<html lang="tr">`, and `js/i18n.js:4334-4350` (`setLocale`) never updates `document.documentElement.lang`.
- Why it matters: Screen readers and browser hyphenation/font-selection engines treat the entire page as Turkish even when the player selects English, Chinese, Russian, Spanish, or Portuguese.
- Proposed change:
  - Set `document.documentElement.lang = next` inside `setLocale()` in `js/i18n.js` when `document.documentElement` exists.
  - Add a check in `tests/i18n.js` verifying `document.documentElement.lang` matches the active locale after `setLocale()`.
- Acceptance: Calling `setLocale("zh-Hans")` updates `document.documentElement.lang` to `"zh-Hans"`, verified by `node tests/i18n.js`.
- Effort: S
- Labels: i18n, a11y, ui

### UX-6: Route feedback report template strings through js/i18n.js
- Severity: P1
- Type: localisation
- Evidence: `js/feedback.js:120-136` hardcodes Turkish markdown headings and labels (`# Garanti Disi (Out of Warranty) — Geri Bildirim Raporu`, `Kategori`, `Derecelendirme`, `Zaman`, `Aciklama / Detay`, `Sistem ve Teshis Verileri`), and `js/feedback.js:218,330` hardcodes Turkish filenames (`oyun-ekran-goruntusu.png`, `garanti-disi-ekran-goruntusu-...`).
- Why it matters: Players in non-Turkish locales export and copy feedback reports with Turkish headers and filenames.
- Proposed change:
  - Replace all hardcoded Turkish strings in `buildReportText()`, `captureGameScreenshot()`, and `downloadAttachment()` with `t("feedback.report.*", ...)` keys.
  - Add the new `feedback.report.*` keys to all 5 required locales in `js/i18n.js` and assert locale-aware output in `tests/feedback.js`.
- Acceptance: Calling `GameFeedback.buildReportText()` under `setLocale("en")` produces English headings and `node tests/i18n.js` + `node tests/feedback.js` pass.
- Effort: M
- Labels: i18n, feedback, diagnostics

### UX-7: Enforce 44x44 CSS px touch targets across HUD, audio, and modals
- Severity: P1
- Type: a11y
- Evidence: `css/style.css:432,462,500,564,593,615,2124,2206,2585,2614,2708` define interactive controls under 44×44 CSS px outside landscape coarse-pointer: `#mute-btn`/`#music-mute-btn` (`26px` height), `#volume-slider` (`24px` height, `12px` thumb), `#report-btn` (`28px`), `#locale-control`/`#feedback-btn` (`30px`), `.settings-close` (`38x38px`), `.settings-btn` (`38px` min-height), `.feedback-cat-btn` (`6px 12px` padding), `.feedback-star-btn` (`2px 4px` padding), and `.fb-remove-btn` (`3px 8px` padding). Static analysis only (needs visual verification).
- Why it matters: Small buttons and 12 px slider thumbs are difficult to tap accurately on touch devices and fail WCAG 2.5.5 / mobile target-size guidelines, especially in portrait or inside Settings/Feedback modals.
- Proposed change:
  - Expand `@media (pointer: coarse)` in `css/style.css:1092-1106` to include `.settings-close`, `.settings-btn`, `.settings-tab`, `.feedback-cat-btn`, `.feedback-star-btn`, `.fb-remove-btn`, and `.act-slot`.
  - Increase `#volume-slider` and `#music-volume-slider` thumb hit areas (`width`/`height` >= `20px` on desktop, `28px` on coarse pointer) and ensure `min-height: 44px` on modal action buttons when `pointer: coarse`.
- Acceptance: All interactive controls inside `#hud`, `#audio-control`, `#settings-modal`, and `#feedback-modal` compute to at least `44x44` CSS px under `@media (pointer: coarse)`.
- Effort: M
- Labels: a11y, mobile, ui

### UX-8: Fix 320px width and 200% zoom HUD collisions from fixed right offsets
- Severity: P1
- Type: ui
- Evidence: `css/style.css:183,432,453,491,657,1112` anchor `#locale-control`, `#feedback-control`, and `#report-control` with fixed `top`/`right` pixel coordinates while setting `--audio-reserve: 186px` (`<=600px`) or `390px` (landscape coarse pointer), leaving `<130px` for `#hud .center` at 320px width or 200% browser zoom; `js/mobile.js:327` also shows `#orientation-warning` whenever `innerHeight > innerWidth && innerWidth < 850` (blocking zoomed desktop windows). Static analysis only (needs visual verification in a headless browser at `320px` and `200%` zoom).
- Why it matters: At 320px mobile width or 200% desktop zoom, top-right floating controls collide with `#hud .center` or `#stage`, and `#orientation-warning` can lock desktop users out of the game.
- Proposed change:
  - Replace fixed `right:` offsets on `#locale-control`, `#feedback-control`, and `#report-control` with a single flex/grid top-right cluster inside `#stage` (or collapse secondary controls into Settings on `<480px`).
  - Gate `#orientation-warning` in `js/mobile.js:327` on `this.enabled` (touch/mobile profile) so narrow desktop/zoomed windows are not blocked.
- Acceptance: At `320px` width and `1280px` at `200%` zoom, `#hud` and top-right controls do not overlap and `#orientation-warning` remains hidden on non-touch desktop viewports.
- Effort: M
- Labels: ui, mobile, a11y

### UX-9: Remove retired AI music MP3s and update stale About copy
- Severity: P2
- Type: asset-debt
- Evidence: `docs/plans/audio/audio-production.md:3,5-13` records `assets/audio/menu.mp3` (`1062.3 KB`), `battle.mp3` (`859.7 KB`), `victory.mp3` (`284.1 KB`), and `defeat.mp3` (`213.7 KB`) (`2.36 MB` total) as retired unreferenced outputs; `js/audio.js` synthesizes all music via Web Audio, yet all four MP3s remain on disk and `index.html:427` / `js/i18n.js:72` (`settings.about.assets`) still claim music ships as local MP3 files.
- Why it matters: Shipping `2.36 MB` of dead MP3 files inflates repository/package size and misleads players in the About tab about how audio is produced.
- Proposed change:
  - Delete `assets/audio/*.mp3` (after confirming `tools/build.js` does not require them) or exclude `assets/audio/` from release builds.
  - Update `settings.about.assets` in `index.html:427` and all 5 locales in `js/i18n.js` to state that music and SFX are synthesized with the Web Audio API.
- Acceptance: `assets/audio/*.mp3` are removed from the shipped bundle and `settings.about.assets` accurately describes Web Audio music synthesis across all locales (`node tests/i18n.js` passes).
- Effort: S
- Labels: audio, assets, i18n

### UX-10: Gate gameplay, map-key-art, and menu assets in art-gate.js
- Severity: P2
- Type: asset-debt
- Evidence: `assets/` totals `66.36 MB` (397 files) while `art/` totals `116.04 MB` (116 files); `assets/gameplay/` (`39.37 MB`, 40 PNGs up to `2.37 MB` each), `assets/map-key-art/` (`8.33 MB`, 14 files), and `assets/menu/` (`6.29 MB`, 25 files) have no budget entries in `tools/art-gate.js:27-41`, and `323/391` entries in `assets/manifest.json` remain `gate: "pending"`.
- Why it matters: Over 81% of `assets/` weight (`53.99 MB` of `66.36 MB`) bypasses `tools/art-gate.js` size budgets, risking slow initial loads and exceeding web/portal package limits.
- Proposed change:
  - Add explicit `BUDGET` entries (`maxKb` and `perAsset`) in `tools/art-gate.js:27-41` for `gameplay/`, `map-key-art/`, and `menu/`.
  - Convert oversized `assets/gameplay/*.png` backgrounds (1.07–2.37 MB) to WebP and resolve `gate: "pending"` entries (requires running art prep/regeneration pipeline).
- Acceptance: `node tools/art-gate.js` enforces budgets on `gameplay/`, `map-key-art/`, and `menu/` and passes with zero `gate: "pending"` entries in `assets/manifest.json`.
- Effort: M
- Labels: assets, performance, pipeline

### UX-11: Reconcile robot-animation-manifest sheetAsset and cutout rig rollout
- Severity: P2
- Type: asset-debt
- Evidence: `js/robot-animation-manifest.js:51-52` sets `hasSheet: true` and `sheetAsset: "robot-sheets/" + id` for all 34 robots, but `assets/robot-sheets/` does not exist on disk and `ASSET_INDEX` (`js/assets-manifest.js`) has `0` `robot-sheets/*` or `robot-rigs/*` entries; `js/rigs/` has 4 rig files (`aslan.js`, `kaplan.js`, `kopek.js`, `tilki.js`) while `index.html:668` loads only `js/rigs/kopek.js` (per `docs/plans/art/robot-rig-family-rollout-plan.md:84`, cutout rig rollout requires art generation and integration).
- Why it matters: All 34 `assetImage("robot-sheets/" + id)` lookups silently miss and fall back to static/procedural rendering, while 3 of 4 authored rig files in `js/rigs/` are dead on disk.
- Proposed change:
  - Either generate and register the missing `assets/robot-rigs/*` atlases and load accepted `js/rigs/*.js` files in `index.html`, or set `hasSheet: false` in `js/robot-animation-manifest.js` for robots without shipped sheets.
  - Keep `tests/robot-animation.js` aligned with whichever rendering path is active.
- Acceptance: Every `sheetAsset` or `rig.atlas` marked active resolves in `ASSET_INDEX` on disk, and `node tests/robot-animation.js` passes.
- Effort: L
- Labels: assets, animation, rigs

### UX-12: Display profile reset confirmation near the reset button
- Severity: P3
- Type: ux
- Evidence: `js/settings.js:452-456` writes `settings.profile.resetDone` into `exportFeedback` (`#st-export-feedback` in `index.html:385`), which is positioned in the Export row above Import rather than next to `#st-reset-profile-btn` (`index.html:404`).
- Why it matters: Players who reset their progress at the bottom of the Profile & Data tab may miss the confirmation message appearing higher up in the Export section.
- Proposed change:
  - Add a dedicated `#st-reset-feedback` status element inside the `.danger-zone` row in `index.html:399-405`.
  - Target `#st-reset-feedback` instead of `#st-export-feedback` in `js/settings.js:452-456`.
- Acceptance: Clicking `#st-reset-profile-btn` twice displays `settings.profile.resetDone` inside `.danger-zone` with `role="status"`.
- Effort: S
- Labels: ui, ux, settings

### UX-13: Remove unreferenced SFX.win, lose, and draw methods from audio.js
- Severity: P3
- Type: asset-debt
- Evidence: `js/audio.js:1086-1108` defines `SFX.win()`, `SFX.lose()`, and `SFX.draw()`, which have 0 callers outside `js/audio.js` (`js/game.js` calls `SFX.playResult()`).
- Why it matters: Dead audio synthesis methods add maintenance overhead and can diverge from the active arena-rock result stings in `SFX.playResult()`.
- Proposed change:
  - Verify `tests/audio.js` does not rely on `SFX.win`, `SFX.lose`, or `SFX.draw` directly, then remove them from `js/audio.js` (or forward them to `playResult`).
  - Re-run `node tests/audio.js`.
- Acceptance: `js/audio.js` has no unreferenced result-sting methods and `node tests/audio.js` passes.
- Effort: S
- Labels: audio, cleanup, tech-debt
