# UI Screenshot Inventory (Issue #30 — Phase 1)

This document catalogs every player-facing UI surface in **Out of Warranty (v0.6.3)**, how each surface is reached and captured, the exact Canvas/DOM drawing sources, and the shared UI primitives that Phase 2 sprite-sheet production must cover.

All captures live under `screenshots/ui/` (gitignored) and were produced headlessly via `node tools/ui-shot.js` over `file:///.../index.html` (and `index.html?touch=1` for mobile viewports) using Chrome DevTools Protocol (CDP) on Node 22.

## Surface Inventory

| Surface | Capture Files | How It Is Reached | Drawing Source | Surfaces Sharing a Drawing Primitive |
| --- | --- | --- | --- | --- |
| Main menu | `main-menu-1280x720.png`, `main-menu-390x844.png` | `index.html` initial state (`MODE_SELECT`), or `probes/_menu_probe.html` | `js/game.js > Game.prototype.renderModeSelect`, `_msBackdrop`, `_csPanel`, `_msIcon`, `_csHazardStrip`; `css/style.css > #audio-control, #locale-control, #feedback-control` | Mode/difficulty cards, robot select, workshop detail, ammo market, map select, tutorial, online lobby (`_csPanel`, `_csHazardStrip`, `_msIcon`) |
| Mode / difficulty cards | `mode-difficulty-1280x720.png`, `mode-difficulty-390x844.png` | `index.html` state `DIFFICULTY_SELECT` (click VS Computer on main menu), or `probes/_select_probe.html` | `js/game.js > Game.prototype.renderDifficultySelect`, `_msKeyArtBackdrop`, `_csPanel`, `_csHazardStrip` | Main menu, count select (`renderCountSelect`), bot count (`renderBotCountSelect`), arena stage (`renderArenaStageSelect`) |
| Robot select (3x3 grid) | `robot-select-1280x720.png`, `robot-select-390x844.png` | `index.html` state `CHAR_SELECT`, or `probes/_workshop_probe.html` (`c4`–`c7`), `probes/_char_select_width_probe.html` | `js/game.js > Game.prototype.renderCharSelect`, `_msKeyArtBackdrop`, `_csPanel`, `_csRoundRect`, `_csHazardStrip`, `_drawStatBar`, `_drawPartDots` | Workshop detail, ammo market, map select (`_csPanel`, `_csRoundRect`, `_drawStatBar`, `_drawPartDots`) |
| Workshop detail | `workshop-detail-1280x720.png`, `workshop-detail-390x844.png` | `index.html` state `WORKSHOP` (`game.openWorkshop()`), or `probes/_workshop_probe.html` | `js/game.js > Game.prototype.renderWorkshop`, `_renderWorkshopModeTabs`, `_drawWorkshopBranch`, `_renderWorkshopParts`, `_csPanel`, `_csLockGlyph`, `_drawStatBar` | Robot select, ammo market, tutorial (`_csPanel`, `_csRoundRect`, `_csHazardStrip`, `_drawStatBar`) |
| Ammo market | `ammo-market-1280x720.png`, `ammo-market-390x844.png` | `index.html` state `MARKET` (`game.openMarket()`), or `probes/_market_probe.html` | `js/game.js > Game.prototype.renderMarket`, `_renderMarketTabs`, `_renderMarketAmmo`, `_renderMarketParts`, `_renderMarketNav`, `_csPanel`, `_csRoundRect`; `js/parts.js > drawPartIcon` | Workshop detail, robot select, map select (`_csPanel`, `_csRoundRect`, `_csHazardStrip`, `variant: "control"` nav buttons) |
| Map select | `map-select-1280x720.png`, `map-select-390x844.png` | `index.html` state `MAP_SELECT`, or `probes/_select_probe.html` (`c1`, `c2`) | `js/game.js > Game.prototype.renderMapSelect`, `_msKeyArtBackdrop`, `_csPanel`, `_csHazardStrip` | Mode/difficulty cards, robot select, workshop detail (`_csPanel`, `_msKeyArtBackdrop`, `_csHazardStrip`) |
| HUD + battle bar | `hud-battle-bar-1280x720.png`, `hud-battle-bar-390x844.png`, `hud-battle-bar-844x390.png` | `index.html` live match `AIMING` (`game.startGame()`), or `probes/_battle_probe.html` / `probes/_hud_probe.html` | `css/style.css > #hud, #turn-banner, #wind-indicator, #audio-control, #locale-control, #feedback-control, #power-bar, #battle-bar, .act-slot, #mobile-controls`; `js/game.js > updateHud, updateWeaponHud, paintSkillSlot` | In-match dialog/skill tooltip, results screen, settings modal (`#hud`, `#audio-control`, `#locale-control`, `#feedback-control`, `#battle-bar`) |
| In-match dialog / skill tooltip | `in-match-dialog-tooltip-1280x720.png`, `in-match-dialog-tooltip-390x844.png` | `index.html` `AIMING` with `#weapon-panel.open` (`weaponMenuOpen = true`) and `game.tutorial` coach active; standalone skill card also in `probes/_hud_probe.html` | `css/style.css > #weapon-panel, #weapon-bar, .weapon-chip, #weapon-desc`; `js/game.js > updateWeaponHud, updateWeaponDescription, drawTutorialCoach`; `js/skills.js > drawSkillHud` | HUD + battle bar (`#battle-bar`, `.act-slot`, `#weapon-panel`), workshop skill tooltip (`_csPanel`) |
| Results screen | `results-screen-1280x720.png`, `results-screen-390x844.png` | `index.html` `GAMEOVER` state (`game.endTurn()` with `<= 1` alive) | `css/style.css > #overlay, .overlay-card, #overlay-reward`; `js/game.js > endTurn` (`showOverlay`) | Settings modal, feedback modal, orientation warning (chamfered/bordered modal card with primary + `.secondary` buttons) |
| Settings modal | `settings-modal-1280x720.png`, `settings-modal-390x844.png` | `index.html` (`#settings-btn` click or `GameSettings.open()`) | `css/style.css > #settings-modal, .settings-card, .settings-tab, .settings-btn`; `js/settings.js > GameSettings` | Feedback modal, results screen (`.settings-card` / `.overlay-card` / `.feedback-card` modal surface + tab buttons) |
| Feedback modal | `feedback-modal-1280x720.png`, `feedback-modal-390x844.png` | `index.html` (`#feedback-btn` click or `GameFeedback.open()`) | `css/style.css > #feedback-modal, .feedback-card`; `js/feedback.js > GameFeedback` | Settings modal, results screen (modal card chrome, pill/chip buttons, action buttons) |
| Tutorial / how-to-play | `tutorial-1280x720.png`, `tutorial-390x844.png` | `index.html` state `TUTORIAL` (`game.openTutorial()`), or `probes/_tutorial_probe.html` | `js/game.js > Game.prototype.renderTutorial`, `_msKeyArtBackdrop`, `_csPanel`, `_csHazardStrip` | Main menu, workshop detail, online lobby (`_csPanel`, `_msKeyArtBackdrop`, `_csHazardStrip`) |
| Online lobby — role | `online-lobby-role-1280x720.png`, `online-lobby-role-390x844.png` | `index.html` state `ONLINE_LOBBY` (`game.openOnline()`, `lobby.step = "role"`), or `probes/_online_probe.html` (`c1`) | `js/online-lobby.js > OnlineLobby.prototype.render, _renderHeader, _renderRole, _renderRobotPicker`; `js/game.js > _csPanel, _msKeyArtBackdrop, _msIcon` | Main menu, online lobby code & waiting (`_csPanel`, `_msIcon`, `_msKeyArtBackdrop`) |
| Online lobby — code | `online-lobby-code-1280x720.png`, `online-lobby-code-390x844.png` | `index.html` state `ONLINE_LOBBY` (`lobby.step = "code"`), or `probes/_online_probe.html` (`c2`) | `js/online-lobby.js > OnlineLobby.prototype._renderCode`; `js/game.js > _csPanel, _msKeyArtBackdrop` | Online lobby role & waiting (`_csPanel` 4-box code slots + action buttons) |
| Online lobby — waiting | `online-lobby-waiting-1280x720.png`, `online-lobby-waiting-390x844.png` | `index.html` state `ONLINE_LOBBY` (`lobby.adoptTransport(hub.host, ...)` via `LoopbackHub`), or `probes/_online_probe.html` (`c3`–`c6`) | `js/online-lobby.js > OnlineLobby.prototype._renderRoom, _renderSeats, _renderRoomInfo`; `js/game.js > _csPanel, _csRoundRect` | Online lobby role & code, workshop detail (`_csPanel` seat rows, room info card, capacity chips) |
| Orientation warning | `orientation-warning-1280x720.png`, `orientation-warning-390x844.png` | `index.html?touch=1` at `390x844` (automatic via `MobileControls._bindOrientation`); on `1280x720` normally hidden and unhidden for capture | `css/style.css > #orientation-warning, .orient-box, .orient-icon`; `js/mobile.js > _bindOrientation` | Results screen, settings modal, feedback modal (`.orient-box` dark translucent card with border and centered icon/copy) |

## Distinct UI Primitives for Phase-2 Sprite Sheet

The Phase-2 UI sprite sheet must cover the following primitive families, verified by call sites in the codebase:

1. **Panel Surfaces & Frames**
   - **Standard rounded/chamfered card (`_csPanel`)**: `js/game.js:7515` (`_csPanel`) — used across mode cards (`renderModeSelect`), difficulty cards (`renderDifficultySelect`), robot grid cells (`renderCharSelect`), workshop detail & branch panels (`renderWorkshop`, `_drawWorkshopBranch`), market cards (`renderMarket`), tutorial cards (`renderTutorial`), and online lobby panels (`js/online-lobby.js:877,926,945,989,1131,1185`). Supports `accent`, `hover`, `glow`, `selected`, `hazardTop`, and `variant: "control"` (45-degree chamfered corners via `_panelPath`, `js/game.js:7447`).
   - **DOM modal / overlay cards**: `css/style.css:738` (`.overlay-card`), `css/style.css:1239` (`.settings-card`), `css/style.css:2500` (`.feedback-card`), `css/style.css:2036` (`.orient-box`) — dark gradient panels with 1px accent borders and top accent strip (`::before`).
   - **HUD / battle bar containers**: `css/style.css:179` (`#hud .center`), `css/style.css:201` (`#battle-bar`), `css/style.css:821` (`#weapon-panel`, `#weapon-bar`, `#weapon-desc`), `css/style.css:534` (`#audio-control`), `css/style.css:432` (`#locale-control`), `css/style.css:453` (`#feedback-control`).
   - **Accent / hazard strips (`_csHazardStrip`)**: `js/game.js:7461`, called in `renderModeSelect`, `renderDifficultySelect`, `renderWorkshop`, `renderTutorial`, `renderMarket`, `renderCharSelect`, and `js/online-lobby.js:834`.

2. **Button States**
   - **Canvas control buttons (`_csPanel` with `variant: "control"`)**: normal, hover (`hover: true, glow: true`), selected (`selected: true`), disabled (`disabled: true` / `0.30` alpha), and locked (`_csLockGlyph`, `js/game.js:7482`, used at `js/game.js:2273`). Seen in `renderModeSelect` (`1028,1045`), `renderWorkshop` (`2024,2200,2252`), `_renderMarketNav` (`3496`), and `OnlineLobby` (`1336`).
   - **DOM action & battle slots**: `.overlay-card button` + `.secondary` (`css/style.css:768,785`), `.act-slot` with `:hover`, `.active`, `.locked`, `.ready`, `.cooling` (`css/style.css:305-342`), `.touch-btn` + `.active` / `.danger` (`index.html:574-585`, `css/style.css:1926+`), and `.settings-btn` + `.danger` / `.danger-confirm` (`css/style.css:1541,2238`).

3. **Chips & Badges**
   - **Canvas pills/badges (`_csRoundRect`)**: `js/game.js:7428` — used for robot text bands, workshop/market card badges, and `OnlineLobby` seat/status pills (`js/online-lobby.js:1276`).
   - **Part loadout indicator dots (`_drawPartDots`)**: `js/game.js:7784` — 4-dot equipment indicator on robot cards.
   - **DOM weapon chips (`.weapon-chip`)**: `css/style.css:854-904`, `js/game.js:6548` — contains `.wc-key`, `.wc-preview`, `.wc-name`, and `.ammo-badge`, with `.selected` and `.disabled` states.

4. **Tabs**
   - **Workshop mode tabs (`_renderWorkshopModeTabs`)**: `js/game.js:2381` — 2 tabs (`upgrades` / `parts`) drawn via `_csPanel`.
   - **Market category tabs (`_renderMarketTabs`)**: `js/game.js:3198` — Ammo + 4 part slot tabs (`helmet`, `body`, `tool`, `feet`) drawn via `_csPanel`.
   - **Settings modal tabs (`.settings-tab`)**: `css/style.css:1337-1357,2163-2180` — vertical/horizontal tab list with `:hover` and `.active` left-accent state.

5. **Slider & Meter Parts**
   - **Audio volume sliders (`#volume-slider`, `#music-volume-slider`)**: `css/style.css:593-656` — 4px runnable track with dynamic `--volume-fill` / `--music-fill` gradient and 20px circular thumb (`::-webkit-slider-thumb` / `::-moz-range-thumb`).
   - **Shot power bar (`#power-bar`, `#power-fill`, `#power-marker`)**: `css/style.css:698+`, `index.html:129-132`.
   - **Canvas stat bars (`_drawStatBar`)**: `js/game.js:7759` — label, numeric value, and 5px progress bar.
   - **Wind meter (`.wind-meter i`)**: `index.html:58-60` — 4-bar directional wind strength indicator.

6. **Icon Families**
   - **Mode / menu icons (`_msIcon`)**: `js/game.js:7661` — 6 kinds (`robot`, `ikili`, `dişli`, `mermi`, `ağ`, `soru`) inside a 40x40 chamfered plate, backed by `assets/atlases/ui.webp` (`atlases/ui` cells `5,8,9,11,15`) with procedural vector fallbacks.
   - **Equipment part icons (`drawPartIcon` / `PART_ICON_SHAPES`)**: `js/parts.js:370,642` — 15 procedural vector glyphs for helmet/body/tool/feet parts.
   - **Skill & battle slot icons (`drawSkillFxIcon`, `paintWeaponKeyArtPreview`)**: `js/game.js:6560,7372`, `js/skill-fx.js` — 44x44 battle slot canvases and 90x90 weapon chip previews.
   - **DOM SVG / glyph icons**: `#mute-btn svg`, `#music-mute-btn svg` (`index.html:77-94`), `#touch-dpad svg` (`index.html:575-581`), `.orient-icon` (`index.html:592`), and `_csLockGlyph` (`js/game.js:7482`).

## Post-change verification

### Capture Summary
- **Before (`screenshots/ui/`)**: 33 surface captures across 16 surfaces (15 surfaces at `1280x720` and `390x844`, plus `hud-battle-bar` at `844x390`; `frame-sheet-preview.png` is an extra phase-2 sheet preview).
- **After (`screenshots/ui/after/`)**: 33 surface captures via `node tools/ui-shot.js --out-dir screenshots/ui/after`, matching all 33 filenames and pixel dimensions 1:1 (`1280x720`, `390x844`, `844x390`).

### Per-Surface Comparison

| Surface | Dimensions Match | Visual Check | Verdict |
| --- | --- | --- | --- |
| Main menu | `1280x720`, `390x844` match | Visual check (`main-menu-1280x720.png`): `panel.lg`/`panel.md` inner cyan frame line cuts directly through card descriptions ("1 operatör...", "Robot kadrosuna...") and `ATÖLYE >` badge sits tight on text. | regress |
| Mode / difficulty cards | `1280x720`, `390x844` match | Visual check (`mode-difficulty-1280x720.png`): `panel.md` inner cyan border cuts through difficulty descriptions and `✓ SEÇİLİ` overlaps the bottom border. | regress |
| Robot select (3x3 grid) | `1280x720`, `390x844` match | Visual check (`robot-select-1280x720.png`): `panel.md` inner cyan border cuts through `Can`/`Zırh`/`Hasar` labels and `Gövde 0 • Aparat 0 • Çekirdek 0` on robot cards. | regress |
| Workshop detail | `1280x720`, `390x844` match | Visual check (`workshop-detail-1280x720.png`): `panel.lg`/`panel.md` inner cyan line strikes horizontally through the 3rd text line ("Mevcut: 0 • Sv. 2 gerekli • 60 Hurda") on all 3 upgrade rows and cuts across `CAN`/`ZIRH`/`HASAR` stat boxes. | regress |
| Ammo market | `1280x720`, `390x844` match | Visual check (`ammo-market-1280x720.png`): `panel.md` inner cyan border strikes horizontally through the bottom text row ("Taban ... • Savaş ... • Depo ..." and "Shift ×10") on all 15 weapon cards. | regress |
| Map select | `1280x720`, `390x844` match | Visual check (`map-select-1280x720.png`): `panel.md` inner cyan border cuts through the 2nd line of map descriptions and overlaps the bottom amber accent tab on all 6 map cards. | regress |
| HUD + battle bar | `1280x720`, `390x844`, `844x390` match | Visual check (`hud-battle-bar-1280x720.png`, `hud-battle-bar-844x390.png`): top HUD buttons, `Geri Bildirim`, `.act-slot` cards, and `.slot-count` badges render cleanly with preserved contrast and alignment. | pass |
| In-match dialog / skill tooltip | `1280x720`, `390x844` match | Visual check (`in-match-dialog-tooltip-1280x720.png`): `.weapon-chip` and `.ammo-badge` render legibly; minor touch between `.wc-key` (`1`–`6`) and the top-left inner corner of `panel.sm`, no clipping or contrast loss. | pass |
| Results screen | `1280x720`, `390x844` match | Visual check (`results-screen-1280x720.png`): `.overlay-card` and primary amber buttons remain crisp; `.secondary` (`Ana Menü`) uses `button.idle` cleanly with good contrast. | pass |
| Settings modal | `1280x720`, `390x844` match | Visual check (`settings-modal-1280x720.png`, `settings-modal-390x844.png`): `.settings-tab`, `.settings-close`, and `.settings-btn.secondary` (`Sesi Sına`) use `ui-frames.webp` cleanly with clear active tab state and high contrast. | pass |
| Feedback modal | `1280x720`, `390x844` match | Visual check (`feedback-modal-1280x720.png`): `.feedback-cat-btn` chips and `.settings-btn.secondary` buttons render cleanly with clear active state and preserved contrast. | pass |
| Tutorial / how-to-play | `1280x720`, `390x844` match | Visual check (`tutorial-1280x720.png`): middle summary banner's 2nd line ("Atış çözümlenince...") is struck straight through by the `panel.md` inner cyan border, and `01`/`03`/`04` corner labels touch the inner border. | regress |
| Online lobby — role | `1280x720`, `390x844` match | Visual check (`online-lobby-role-1280x720.png`): `ROBOTUN` / `[ Bakım ]` and `[ YENİ ODA ]` / `[ KODLA GİR ]` sit on the `panel.lg` inner cyan border, and `ROBOT DEĞİŞTİR` button text touches the left/right edges of `panel.sm`. | regress |
| Online lobby — code | `1280x720`, `390x844` match | Visual check (`online-lobby-code-1280x720.png`): `panel.sm` inner cyan glow overlaps the `A`, `B`, `C` characters inside the 5 room-code slots, reducing legibility. | regress |
| Online lobby — waiting | `1280x720`, `390x844` match | Visual check (`online-lobby-waiting-1280x720.png`): `KOLTUKLAR`, both seat rows (`FIX-8 / ODA SAHİBİ`, `Bekleniyor... / MİSAFİR`), `ODA KODU`, and `ROBOT SEÇ` are struck through or clipped by `panel.lg`/`panel.md`/`chip` inner cyan borders. | regress |
| Orientation warning | `1280x720`, `390x844` match | Visual check (`orientation-warning-390x844.png`): `.orient-box` is unchanged from before (pre-existing `.orient-icon` overlap with title was already present in baseline). | pass |

### Gate Results & Package Size Delta
- `npm.cmd run verify` (27 checks): **exit 0** (all 27 checks passed, including `encoding.js` 138/138, `art-prep.py` 3/3, `art-gate.js` 3956/3956, `release.js` 62/62, `seo.js` 18 assertions, `i18n.js` 147/147, `robot-rig.js` 34 chars, `settings.js` 26/26, `diagnostics.js` 23/23, `progression.js` 190/190, `run.js`, and `build.js --dry`). Note: `npm` invoked via `npm.cmd` on Windows because `npm.ps1` is blocked by PowerShell execution policy.
- `node tools/art-gate.js`: **exit 0** (`Toplam: 3956 • ✓ Geçti: 3956 • ✗ Kaldı: 0`).
- `node tools/build.js --dry`: **exit 0** (`sürüm: 0.6.3 (yayin) · 447 dosya · 69456.3 KB`).
- **Package size delta**: `69456.3 KB - 69446.5 KB = +9.8 KB` (`+0.014%`), reflecting `assets/atlases/ui-frames.webp` (18,078 B) and `js/ui-atlas.js` (1,521 B).

### Structural Verification (Sheet Usage & Fallback)
- **Canvas path**: `js/ui-atlas.js` defines `UI_ATLAS.frameImage = "atlases/ui-frames"` and `UI_ATLAS.frames`; `js/assets-manifest.js:15` maps `"atlases/ui-frames": "assets/atlases/ui-frames.webp"`. `js/game.js:7548` (`_uiFrame`) loads `assetImage(UI_ATLAS.frameImage)` and draws 9 integer-aligned slices. `_csPanel` (`js/game.js:7615`) delegates to `_uiFrame(ctx, _csPanelFrameName(w, h, o), x, y, w, h, o)`, and direct `_uiFrame` calls appear at `js/game.js:1202`, `1359`, `1510`, `5627`, and `5730`.
- **DOM path**: `css/style.css:2795-2960` maps DOM selectors (`.overlay-card button.secondary`, `.settings-btn.secondary`/`.danger`/`.active-mute`, `.settings-close`, `#fullscreen-btn`, `#settings-btn`, `#quit-btn`, `#feedback-btn`, `#report-btn`, `#mute-btn`, `#music-mute-btn`, `.settings-tab`, `.feedback-cat-btn`, `.act-slot`, `.weapon-chip`, `.touch-btn`, `.slot-count`, `.ammo-badge`, `#settings-modal kbd`, `#settings-modal .st-mouse-badge`) to `background-image: url("../assets/atlases/ui-frames.webp")` with percentage `background-size` and `background-position` matching `UI_ATLAS.frames`.
- **Procedural fallback**: When `assetImage(UI_ATLAS.frameImage)` returns `null`, `_uiFrame` returns `false` (`js/game.js:7552-7553`) and `_csPanel` falls through to procedural `_panelPath` / `_csRoundRect` gradient fills and strokes (`js/game.js:7615-7635`). Verified by `tests/run.js:3182-3210` (`UI_ATLAS & 9-slice seam`), which explicitly asserts `assetImage(M.UI_ATLAS.frameImage) === null`, `_uiFrame(...) === false`, and `_csPanel falls back to procedural drawing when _uiFrame returns false`.

### Surfaces Intentionally Left Procedural
- **Primary `.overlay-card button` & primary `.settings-btn`** (`results-screen`, `settings-modal`, `feedback-modal`): dark text on amber plate; dark gunmetal sheet cells would drop contrast to ~1.05:1 (`css/style.css:2823-2824`).
- **Stretchable DOM modal plates** (`.overlay-card`, `.settings-card`, `.feedback-card`, `.orient-box`): kept procedural to avoid `border-image`/`clip-path` conflicts (`css/style.css:2825-2826`).
- **Sliders & weapon-bar scrollbar** (`#volume-slider`, `#music-volume-slider`, `#weapon-bar::-webkit-scrollbar`): dynamic `--volume-fill` / `--music-fill` gradients, 44x44 coarse hit padding, and 6px horizontal scrollbar (`css/style.css:2827-2829`).
- **HUD/bar containers & canvas vector sub-elements**: `#hud .center`, `#battle-bar`, `#weapon-panel`, `#weapon-desc`, `#audio-control`, `#locale-control`, `#feedback-control`, plus `_drawStatBar`, `_drawPartDots`, `_csLockGlyph`, `_csHazardStrip`, and `drawPartIcon`.

### Regressions Found (Not Fixed — Out of Ownership)
- **Root cause**: `panel.lg`, `panel.md`, `panel.sm`, and `badge` cells in `assets/atlases/ui-frames.webp` draw an opaque/bright inner cyan border inside the 9-slice inset/perimeter rather than keeping the interior dark and unobstructed. Across all 10 Canvas `_csPanel` surfaces (`main-menu`, `mode-difficulty`, `robot-select`, `workshop-detail`, `ammo-market`, `map-select`, `tutorial`, `online-lobby-role`, `online-lobby-code`, `online-lobby-waiting`), that inner cyan border strikes directly through card text, stat boxes, seat rows, and code-slot letters.
- **Minor DOM touch**: In `in-match-dialog-tooltip-1280x720.png`, `.wc-key` (`1`–`6`) touches the top-left inner corner of `panel.sm` on `.weapon-chip` (legible, no clipping).

## Regression fix re-check

### Capture Summary & Commands
- **Capture command**: `node tools/ui-shot.js --out-dir screenshots/ui/after2`
- **Capture count**: 33 surface captures in `screenshots/ui/after2/`, matching all 33 filenames and pixel dimensions in `screenshots/ui/after/` (15 surfaces at `1280x720` and `390x844`, plus `hud-battle-bar` at `844x390`).

### Per-Surface Verdict Table

| Surface | Previous Verdict (`after/`) | Inspection (`after2/` vs `after/` & baseline) | Verdict |
| --- | --- | --- | --- |
| Main menu | regress | Inspected `screenshots/ui/after2/main-menu-1280x720.png` and `screenshots/ui/after2/main-menu-390x844.png` across the 4 mode cards, 3 bottom utility cards (`ATÖLYE`, `CEPHANE PAZARI`, `NASIL OYNANIR`), and top bar: the inner cyan border strike-through is gone, and card descriptions render over a clean dark interior. | pass |
| Mode / difficulty cards | regress | Inspected `screenshots/ui/after2/mode-difficulty-1280x720.png` across all 4 difficulty cards (`Kolay`, `Orta`, `Zor`, `Ustalık`) and the `✓ SEÇİLİ` indicator: the inner cyan border strike-through is gone and bottom selection text sits cleanly inside the frame. | pass |
| Robot select (3x3 grid) | regress | Inspected `screenshots/ui/after2/robot-select-1280x720.png` across the `FIX-8` and `ZIP` stat blocks (`Can`/`Zırh`/`Hasar`, `Gövde 0 • Aparat 0 • Çekirdek 0`) and locked cards: the inner cyan border strike-through is gone. | pass |
| Workshop detail | regress | Inspected `screenshots/ui/after2/workshop-detail-1280x720.png`, `screenshots/ui/after2/workshop-detail-390x844.png`, `screenshots/ui/after/workshop-detail-1280x720.png`, and `screenshots/ui/workshop-detail-1280x720.png` across the 3 upgrade rows (`Mevcut: 0 • Sv. 2 gerekli • 60 Hurda`) and `CAN`/`ZIRH`/`HASAR` stat boxes: the inner cyan border strike-through is completely gone. | pass |
| Ammo market | regress | Inspected `screenshots/ui/after2/ammo-market-1280x720.png` and `screenshots/ui/after2/ammo-market-390x844.png` across all 15 weapon cards (`Taban ... • Savaş ... • Depo ...` and `Shift ×10` row): the inner cyan border strike-through is gone. | pass |
| Map select | regress | Inspected `screenshots/ui/after2/map-select-1280x720.png` across all 6 map cards (2nd description line and bottom amber accent strip): the inner cyan border strike-through is gone. | pass |
| HUD + battle bar | pass | Inspected `screenshots/ui/after2/hud-battle-bar-1280x720.png` and `screenshots/ui/after2/hud-battle-bar-844x390.png` across top HUD controls, `.act-slot` cards, `.slot-count` badges, and mobile D-pad: crisp frames and preserved contrast. | pass |
| In-match dialog / skill tooltip | pass | Inspected `screenshots/ui/after2/in-match-dialog-tooltip-1280x720.png` across `.weapon-chip` cards, `.wc-key` (`1`–`6`), `.ammo-badge`, and `#weapon-desc`: legible with preserved contrast (same minor `.wc-key` proximity to top-left corner noted in phase 4, no clipping). | pass |
| Results screen | pass | Inspected `screenshots/ui/after2/results-screen-1280x720.png` across `.overlay-card`, primary amber buttons, and `.secondary` (`Ana Menü`): crisp borders and contrast. | pass |
| Settings modal | pass | Inspected `screenshots/ui/after2/settings-modal-1280x720.png` across `.settings-tab` list, `.settings-close`, and `.settings-btn.secondary` (`Sesi Sına`): clean rendering and clear active tab state. | pass |
| Feedback modal | pass | Inspected `screenshots/ui/after2/feedback-modal-1280x720.png` across `.feedback-cat-btn` chips and `.settings-btn.secondary` action buttons: clean borders and high contrast. | pass |
| Tutorial / how-to-play | regress | Inspected `screenshots/ui/after2/tutorial-1280x720.png` across the 4 quadrant panels (`01`, `03`, `04` labels, key chips) and the middle summary banner (`Atış çözümlenince...`): the inner cyan border strike-through is gone. | pass |
| Online lobby — role | regress | Inspected `screenshots/ui/after2/online-lobby-role-1280x720.png` across `[ YENİ ODA ]`, `[ KODLA GİR ]`, `ROBOTUN [ Bakım ]`, and `ROBOT DEĞİŞTİR`: the inner cyan border strike-through and edge crowding are gone. | pass |
| Online lobby — code | regress | Inspected `screenshots/ui/after2/online-lobby-code-1280x720.png`, `screenshots/ui/after2/online-lobby-code-390x844.png`, `screenshots/ui/after/online-lobby-code-1280x720.png`, and `screenshots/ui/online-lobby-code-1280x720.png` across the 5 room-code character slots (`A`, `B`, `C`, dots): the inner cyan glow overlap is gone and characters sit on a clean dark interior. | pass |
| Online lobby — waiting | regress | Inspected `screenshots/ui/after2/online-lobby-waiting-1280x720.png` across `KOLTUKLAR`, both seat rows (`FIX-8 / ODA SAHİBİ`, `Bekleniyor... / MİSAFİR`), `ODA KODU`, `BAĞLANTIYI KOPYALA`, and `ROBOT SEÇ`: the inner cyan border strike-through is gone. | pass |
| Orientation warning | pass | Inspected `screenshots/ui/after2/orientation-warning-390x844.png` across `.orient-box`: unchanged from baseline (pre-existing `.orient-icon` overlap with title). | pass |

### Frame-Class Corner & Slice-Boundary Inspection
- `panel.lg` (`slice: [28, 28, 28, 28]`, inspected on `workshop-detail-1280x720.png`, `tutorial-1280x720.png`, `online-lobby-role-1280x720.png`, `online-lobby-waiting-1280x720.png`): Corners still read as detailed with chamfered bevels and crisp rim highlights; no bevel stretched into the fill and no slice-boundary seam observed.
- `panel.md` (`slice: [15, 15, 15, 15]`, inspected on `main-menu-1280x720.png`, `mode-difficulty-1280x720.png`, `robot-select-1280x720.png`, `ammo-market-1280x720.png`, `map-select-1280x720.png`): Corners still read as detailed with clean 45-degree chamfers; no bevel stretched into the fill and no slice-boundary seam observed.
- `panel.sm` (`slice: [12, 12, 12, 12]`, inspected on `online-lobby-code-1280x720.png`, `workshop-detail-1280x720.png` stat boxes, `in-match-dialog-tooltip-1280x720.png` `.weapon-chip`): Corners still read as detailed; no bevel stretched into the fill and no slice-boundary seam observed.
- `badge` (`slice: [10, 12, 10, 12]`, inspected on `hud-battle-bar-1280x720.png` `.slot-count` and `in-match-dialog-tooltip-1280x720.png` `.ammo-badge`): Corners read cleanly at compact badge sizes; no bevel stretched into the fill and no slice-boundary seam observed.
- **New defects found**: None.

### Gate Results & Package Size Delta
- `npm.cmd run verify` (27 checks): **exit 0** (all 27 checks passed; invoked via `npm.cmd` on Windows because `npm.ps1` is blocked by PowerShell execution policy).
- `node tools/art-gate.js`: **exit 0** (`Toplam: 3956 • ✓ Geçti: 3956 • ✗ Kaldı: 0`).
- `node tools/build.js --dry`: **exit 0** (`sürüm: 0.6.3 (yayin) · 447 dosya · 69448.9 KB`).
- **Package size delta**: `69448.9 KB - 69448.9 KB = 0.0 KB` (`0.000%`) against the `69448.9 KB` reference (`-7.4 KB` vs phase 4 `69456.3 KB`).
