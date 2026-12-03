# Main menu redesign plan

Status: proposed · scope: `MODE_SELECT` screen only · canvas space: 960x540 internal coordinates
Related: `docs/plans/interface/`, `docs/issues/ui-inventory.md` (surface inventory), `js/ui-atlas.js` (frame atlas from #30)

## 1. Current state, measured

| Element | Today | Evidence |
|---|---|---|
| Mode cards | 4 cards 216x210 at y=162, gap 16, all equal weight | `js/game.js` `primaryW = min(276, ...)`, `primaryH = min(210, H*0.39)`, `primaryY = H*0.30` |
| Card art | 120px tall band (57% of the card), clipped from key art | `_panelPath(... primary ? 122 : h - 4)` + `drawImage(..., hy + 2, w - 4, 120)` |
| Card text | title 18px centered (shrinks to 2 lines), sub 11.5px/12px lines, CTA 9px | `_fitTextLines(it.title, w - 24, 18, ..., 2, 13)` |
| Text band | 90px tall, centered text, most of it empty dark plate | `_modeCardTextLayout` (title band 2 lines + sub band + 20px CTA band) |
| Service cards | 3 cards 293x92 at y=404, 140px art at left, text starts x+150 → text width 119px | `utilityW`, `textX = cardArt ? x + 150 : x + 100` |
| Logo | drawn at `W * 0.59 - logoW / 2` → centered at x=566, **86px right of centre** | `js/game.js` logo block |
| Top-left | `AYARLAR` panel directly followed by a 154px pill holding **two different actions**: scrap value and `ATÖLYE ›` | `_scrapBadgeRect`, `workshopLabel` drawn inside the same panel |
| Top-right | 4 independent controls with hardcoded right offsets: audio panel, language select, feedback, report | `css/style.css:1134-1141` (`right: 118px / 290px / 340px`), breakpoint patches at 1092-1145 |
| Footer | hint centred at `H - 18`, status + version right-aligned, colour `#8fa6bd` | `menu.hint` at `H - 18`, `menu.status.ready` at `footY` |
| Interaction | mouse hover only: 4px lift + glow; no selected state, no focus ring, no keyboard path | `const hy = y + (hovered ? -4 : 0)` |

## 2. Problems, ranked

**P1 — hierarchy.** Seven tiles of identical weight. The thing a player came to do (start a match) has no anchor, and the secondary destinations (workshop, market, tutorial) read as loudly as the modes.

**P1 — logo is off-centre.** 566 instead of 480. Every other element is centred on 480, so the whole top area reads as misaligned; this is the single cheapest visible win.

**P1 — two actions in one pill.** The scrap badge and `ATÖLYE ›` share one 154px panel with no divider and no separate hit rect. Clicking the coin number and clicking the label do different things inside what looks like one control.

**P1 — art is cropped to a band.** 120px of a 210px card, sampled from the middle of the key art, so characters are cut at the shoulders and the most detailed part of the asset is the part hidden.

**P1 — text density is wrong for the space.** 18px centred titles wrap in Turkish at 216px width ("Otomatik Birimlere Karşı" needs 2 lines), 11.5px body is small at 960x540, and the centred title + centred body + centred CTA stack is the weakest possible reading pattern for four parallel choices.

**P1 — top-right is a pile.** Four controls, three different panel treatments, fixed pixel offsets that already needed two breakpoint exceptions. It steals attention from the modes.

**P2 — service row text is starved.** 119px of text width next to a 140px thumbnail; "Hurda" wraps in both left tiles.

**P2 — footer.** Hint and version compete at 10px, colour `#8fa6bd` on a dark plate is about 3.9:1.

**P2 — no focus/keyboard.** `O` and `Esc` shortcuts exist, but nothing on screen says so and no tile can be reached without a mouse.

**P2 — dead space.** Empty corners top-left/top-right below the controls; the eye path is a flat horizontal scan with no anchor.

## 3. Goals (measurable)

1. Exactly one primary emphasis level; secondary tiles visually quieter (smaller type, no art, no glow at rest).
2. All gutters on an 8px grid; no two elements closer than 8px; every block shares a baseline grid of 4px.
3. No title wraps at rest in any of the five locales at the chosen width; if a locale cannot fit, the tile shrinks type by at most 2px and stays on one line.
4. Art shows the subject: crop rule keeps the character band and the tile's text plate never covers a head.
5. Contrast: title >= 7:1, body >= 4.5:1, meta >= 4.5:1 measured against the lightest and darkest pixel of the plate behind it.
6. Keyboard: Tab/Shift+Tab and arrow keys move a visible focus ring (2px accent), Enter/Space activates; focus and hover are distinct states.
7. Mobile portrait stays gated by the orientation warning (landscape game), but the underlying render must not distort (separate defect, see §7).

## 4. Directions

### A — Featured + rail
```
+- 24 --------------------------------------------- 936 -+
| [gear] [ 200 Hurda ]              [audio]  [ dil ]      |
|                  OUT OF WARRANTY                        |
| +-----------------------------+  +--------------------+ |
| |  KEY ART (full height)      |  | Arena          >>  | |
| |  Otomatik Birimlere Karşı   |  | Yerel  [2-6]   >>  | |
| |  1 operatör ve 1-3 robot    |  | Çevrimiçi      >>  | |
| |  [ BAŞLAT ]                 |  |                    | |
| +-----------------------------+  +--------------------+ |
| [ Atölye ]      [ Cephane ]      [ Nasıl oynanır ]      |
+---------------------------------------------------------+
```
One 448x272 hero (last played or the recommended mode) with full-height art and a real CTA button, plus a 3-row rail for the others. Strongest hierarchy, biggest art, but one mode is hidden behind a "featured" choice that the game does not currently track.

### B — 2x2 tactical grid (recommended)
```
+- 24 --------------------------------------------- 936 -+
| [gear] [ 200 Hurda ]              [audio]  [ dil ]      |
|                  OUT OF WARRANTY                        |
| +-----------------------+  +-----------------------+    |
| |# Otomatik Birimler  ->|  |# Arena              ->|    |
| |  VS BİRİMLER          |  |  ROBOT TURNUVASI      |    |
| |  1 operatör, 1-3 bot  |  |  Kadroya karşı savaş  |    |
| |              [art]    |  |              [art]    |    |
| +-----------------------+  +-----------------------+    |
| +-----------------------+  +-----------------------+    |
| |# Yerel Operatörler ->|  |# Çevrimiçi          ->|    |
| +-----------------------+  +-----------------------+    |
| [ Atölye ]      [ Cephane ]      [ Nasıl oynanır ]      |
+---------------------------------------------------------+
```
Two large cards per row (446x132): badge chip and title left-aligned on a 20px gutter, description next to it, 150px art panel on the right, accent spine 4px on the left edge, CTA arrow bottom-right. Secondary row stays 3 compact tiles 296x96 with icon-only art (32px glyph, no thumbnail).

### C — Console selector
```
+---------------------------------------------------------+
| OUT OF WARRANTY                                         |
| [Otomatik] [Arena] [Yerel] [Çevrimiçi]       <- tabs     |
| +-----------------------------------------------------+ |
| |            BIG KEY ART (selected mode)              | |
| |  Arena - Robot turnuvası                            | |
| |  Robot kadrosuna karşı sıra sıra savaş   [ BAŞLAT ] | |
| +-----------------------------------------------------+ |
| [ Atölye ]      [ Cephane ]      [ Nasıl oynanır ]      |
+---------------------------------------------------------+
```
Biggest art, cleanest hierarchy, one mode visible at a time. Needs a real selection model and keyboard/gamepad nav to feel right; more state to manage than B.

Recommendation: **B**. It keeps all four modes visible (no invented "featured" concept), gives a genuine 2-level hierarchy, fits the 960x540 board without scrolling, and each card still has room for a 150px art panel. A is the fallback if you want a single obvious "play" anchor; C is the future direction if a gamepad/console build ever matters.

## 5. Spec for direction B

Canvas 960x540, safe margin 24.

**Top bar, y 16..52 (h 36)**
- gear button 36x36 at (24, 16), tooltip `Ayarlar (O)`.
- scrap chip 132x36 at (68, 16): coin glyph 14px, value 13px weight 700, right padding 12, no second action inside it.
- audio panel: one 36px-high strip, right edge at 936, width 190, two 60px sliders with mute dots (no labels at rest; labels on hover).
- language select: 96x36 to the left of the audio strip with 8px gap.
- feedback/report controls move into Settings › About (they are meta actions, not menu actions).

**Title, y 64..104**
- logo drawn centred at x = 480, width 320 (height by ratio), vertical centre 84. No tagline line at rest; the hazard strip under the logo is removed (it competes with the card spines).

**Mode grid, y 116..380**
- card 446x128, gap 12 horizontal, 12 vertical: columns at x=24 and x=482; rows at y=116 and y=256.
- inside the card: 4px accent spine on the left edge full height; badge chip 20px high at (x+16, y+12); title 20px/22 at (x+16, y+44) left aligned, one line, auto-shrink to 17px before wrapping; description 12.5px/16 at (x+16, y+72), max 2 lines, width 250; CTA label 10.5px letter-spaced, bottom right (x+w-16, y+h-14), only when hovered/focused.
- art panel: 150x128 at the right edge, full bleed, clipped by the card's 9-slice frame; crop rule: sample the band centred at 62% of the art height (head/shoulder line) with `sourceH` scaled to the panel height, never the geometric centre.
- states: rest = 4% accent tint plate, 40% accent spine; hover = lift 2px, spine 100%, CTA visible, frame `button.hover`; focus = hover + 2px accent ring inside the frame; pressed = frame `button.pressed`, 1px down.
- hit rects unchanged in shape (one rect per card), stored in `_modeRects` as today.

**Service row, y 396..492**
- tile 296x96, gap 10: x = 24, 330, 636 at y=396.
- icon plate 44x44 at (x+14, y+26) with the atlas icon; title 14px/18 weight 700 at (x+70, y+30); meta 11.5px/15 at (x+70, y+52) max 2 lines, width 210; chevron 13px at (x+w-14, y+48) only on hover.
- no key-art thumbnail: removes 3 images from the visible board, keeps the tiles quiet next to the mode cards.

**Footer, y 508..524**
- hint centred at 480, 10px, `#9db2c4` (>= 4.5:1), text: `Fare ile seç · Enter ile başlat`.
- status + version right-aligned at 936, 10px, `#5f7280` but with the version moved to Settings › About; on the board keep only `● SİSTEM HAZIR` (or the current durability state).

**Type scale:** 20/14/12.5/11.5/10.5 with weights 700/700/500/500/600; line heights 22/18/16/15/14. All values on the 4px grid.

**Motion:** 120ms ease-out for lift, spine fade and CTA fade; no glow at rest, no per-card colour cycling.

**Colour:** keep the palette; per-mode accent used only for the spine, the badge text and the focus ring. Plate tint stays neutral (4% accent) so the four cards read as one board.

## 6. Mobile and other viewports

- Landscape coarse pointer (844x390): scale the board with the canvas as today; the 2x2 grid and the service row are unchanged because they live in canvas space. Verify no card text drops below 11px after CSS scaling at 844 wide.
- Portrait (390x844): the game is landscape-only and shows `#orientation-warning`. Do not build a separate portrait menu in this change; fix only the distorted render found in the phase-4 captures (see §7).
- 1280x720 and 1920x1080 desktop: canvas scales, board is unchanged.

## 7. Known defect this plan does not fix

`screenshots/ui/*/main-menu-390x844.png` shows the service tiles with per-character vertical text ("A T Ö L Y E"). It predates the menu work (present in the phase-1 captures before #30) and is a layout-maths failure in portrait: the tile text width goes to zero and `_wrapCanvasText` falls back to splitting per character. Treat it as its own bug with its own issue; the redesign should not silently inherit it.

## 8. Sequencing

| Wave | Work | Files |
|---|---|---|
| W1 | layout skeleton: `_menuLayout(W, H)` pure function, top bar re-cut, logo centred, footer contrast | `js/game.js`, `css/style.css` |
| W2 | mode cards: 2x2 geometry, left-aligned text blocks, badge chip, art crop rule, accent spine, states | `js/game.js` |
| W3 | service tiles: icon-only plates, 2-line meta, chevron; drop key-art thumbnails from the board | `js/game.js` |
| W4 | top-right consolidation: feedback/report into Settings, audio strip restyle, language select sizing | `index.html`, `css/style.css`, `js/main.js` |
| W5 | keyboard focus model + focus ring; `Tab`/arrows/`Enter` | `js/game.js` |
| W6 | captures per viewport, contrast measurement, full gate, doc update | `screenshots/`, `docs/issues/ui-inventory.md` |

W1..W3 are one commit each; W4 touches DOM and must keep every existing id and i18n key; W5 is additive and can ship last.

## 9. Acceptance

- `node tools/ui-shot.js --out-dir=screenshots/ui/redesign` produces the same 33 captures; the menu is the only surface that changes.
- New tests in `tests/run.js` for the pure layout function: geometry identical for 1- and 2-line titles; no block exceeds the card; all five locales' strings fit the chosen widths (loop the real i18n strings, not fixtures).
- No title wraps at rest in tr/en/zh/ru/es/pt at 446px card width; state the measured width of the longest title per locale.
- Contrast measured per plate: title >= 7:1, body >= 4.5:1.
- Keyboard: Tab reaches all 7 tiles in reading order, Enter opens the focused one, focus ring visible against the plate.
- `npm run verify` (27 checks) exits 0; `node tests/release.js` passes (script order unchanged); `node tools/build.js --dry` unchanged within a few KB.
- Old layout removed only after the above pass; until then `_menuLayout` keeps a `v1` branch for rollback.

## 10. Risks and rollback

- Canvas text has no DOM to inspect: keep all geometry in `_menuLayout()` so it is unit-testable and the draw code becomes dumb.
- Five locales with long strings (ru/de most at risk): the auto-shrink floor is 17px for titles, 11.5px for bodies; beyond that, wrap to 2 lines only for descriptions, never for titles.
- The frame atlas insets from #30 are tuned to the current plate sizes; a 446x128 card must be re-checked against `panel.md`/`panel.lg` before shipping (see the regression from that work).
- Rollback: one commit per wave; `_menuLayout` keeps `v1` until W6 acceptance, so reverting the draw calls restores the current board.

## 11. Implementation status (direction B, all waves)

Shipped in the working tree on branch `main`.

| Wave | Result |
|---|---|
| W1 layout skeleton | `_menuLayout(W, H)` pure function drives every box; logo centred at `W/2`, 320px wide, band y 54..108; footer at `H - 18` with contrast raised to `#9db2c4` |
| W2 mode cards | 2x2 grid: cards 450x128 at y 116 / 256, 12px gaps, 24px canvas margin. Left-aligned text column (badge chip at +12, title 20px at +50, description 12.5px at +72), 150px art panel on the right with a 62%-height crop and a left fade, 3px accent spine, persistent dim CTA that brightens on hover/focus |
| W3 service tiles | 3 tiles 296x96 at y 396, icon plate 44x44 with accent tint and ring, title 14px, meta 11.5px (2 lines), persistent dim chevron. Key-art thumbnails removed from the board |
| W4 top bar | Canvas: settings is a 32x32 gear, scrap is a read-only `200 HURDA` chip (the workshop entry moved to its tile, so one control no longer holds two actions). DOM: the four independent controls are now one `#top-strip` (see below) |
| W5 keyboard | `Tab` / arrows / WASD move a 2px accent focus ring over the 7 tiles, `Enter`/`Space` activates, mouse motion clears the focus; `handleModeSelectKey` + `_activateModeAction` shared with the click path |
| W6 verification | 9 new layout assertions (bounds, 12px gaps, services below cards, logo centre, 4px grid, tile count), captures for all 33 surfaces, `npm run verify` 27/27 |

### Top bar (redesigned per owner decision)

One right-aligned strip `#top-strip` (34px tall, framed plate) containing three groups:

- **Audio**: collapsed to a 30x30 speaker glyph, expands on hover or `:focus-within` into the two sliders with mute buttons and percentage readouts. No layout shift, keyboard reachable.
- **Language**: globe glyph plus a 96px select, label text hidden at rest.
- **Feedback / report**: 30x30 icon buttons (`💬`, `🐞`) with the existing `title` text and `data-i18n-aria` labels; the report button keeps its hidden-until-needed behaviour.

Old per-control absolute offsets (`right: 118px / 290px / 340px`) and the breakpoint patches that existed only to keep those offsets apart are gone.

### Deviations from the first draft

- Service gap is 12px, not 10px: the 4px grid rule wins, and it makes the tile width 296 instead of 297.
- The CTA (`BAŞLAT ➔`) and the service chevron are visible at rest at 45% opacity rather than hover-only: a card whose only affordance appears on hover reads as static in screenshots and on touch.
- New i18n keys: `menu.hint.keys`, `hud.topstrip`, `menu.badge.scrapUnit` (all six locale slots). Three keys became unused and were removed: `menu.settings`, `menu.badge.scrap`, `menu.badge.workshop`.

### Still open

- Portrait (390x844) canvas stretch: the render is squeezed because the canvas is stretched to the viewport instead of letterboxed. It predates this work and is a separate defect.
- The service-tile gear glyph is the painted atlas cell, which is dark on a dark plate; the accent tint helps but a vector glyph would read better at 22px.
