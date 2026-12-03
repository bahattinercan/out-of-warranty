# Verification Coverage and Test-Health Audit

- **Scope read:** Audited all 27 files in `tests/` (26 `.js` + `art-prep.py`), `tools/art-gate.js`, `tools/build.js`, `package.json` `scripts.verify`, `index.html` script list, all 39 modules in `js/` (`js/*.js`, `js/net/*`, `js/rigs/*`), `CLAUDE.md`, and `AGENTS.md`.
- **Severity counts:** 2 P0, 4 P1, 5 P2, 1 P3 (12 issues total; foreign uncommitted diffs in `js/game.js`, `js/i18n.js`, `tests/run.js` caused zero failures).
- **Module-to-test coverage:** 34/39 `js/` modules (87.2%) are exercised by at least one test; excluding the 3 unregistered rig drafts (`js/rigs/{aslan,kaplan,tilki}.js`), 34/36 shipped modules (94.4%) are covered (`js/main.js` and `js/net/adapter.js` have no direct unit tests).
- **Verify commands (13/13 exit 0):** `art-prep.py` (0, 3/3 OK), `art-gate.js` (0, 3946/3946), `robot-rig.js` (0, 34 chars), `run.js` (0, 1512/1512), `feedback.js` (0, passed), `i18n.js` (0, 139/139), `mobile.js` (0, 24/24), `net-integration.js` (0, 51/51), `release.js` (0, 62/62), `encoding.js` (0, 135/135), `net-game.js` (0, 125/125), `seo.js` (0, 18 assertions), `build.js --dry` (0, 445 files / 69411.7 KB).
- **Excluded suites (13/14 exit 0, 1/14 exit 1):** `audio.js` (**exit 1**, 34/35 passed, `VFX is not defined`); `diagnostics.js` (0, 23/23), `maps.js` (0, 437/437), `market.js` (0, 373/373), `net.js` (0, 101/101), `net-state.js` (0, 53/53), `net-multi.js` (0, 55/55), `net-reconnect.js` (0, 30/30), `portal.js` (0, 52/52), `progression.js` (0, 184/184), `reward-ad.js` (0, 19/19), `robot-animation.js` (0, 802/802), `robot-rig-v2.js` (0, passed), `settings.js` (0, 13/13).
- **Verdict:** `npm run verify` is **not trustworthy today** because it passes with exit 0 while `tests/audio.js` actively fails (`VFX is not defined`) and 14 of 26 JS test suites (including progression, market, portal, and multiplayer reconnect) are omitted from the gate.

---

## Module-to-Test Coverage Map (39 modules in `js/`)

| Module | Primary Globals | Exercised By |
| --- | --- | --- |
| `js/ai.js` | `AI_DIFFICULTY`, `BotController`, `aiSimulateShot` | `tests/run.js` |
| `js/assets-manifest.js` | `ASSET_INDEX` | `tests/release.js` |
| `js/assets.js` | `ASSET_IMAGES`, `assetImage`, `assetPreload` | `tests/robot-rig.js`, `tests/robot-rig-v2.js`, `tests/robot-animation.js` |
| `js/audio.js` | `SFX` | `tests/audio.js` (failing), `tests/mobile.js`, `tests/settings.js` |
| `js/characters.js` | `CHARACTERS` | `tests/run.js`, `tests/i18n.js`, `tests/progression.js`, `tests/market.js`, `tests/maps.js`, `tests/net-*.js` |
| `js/diagnostics.js` | `DIAG`, `DIAG_VERSION` | `tests/diagnostics.js`, `tests/feedback.js` |
| `js/entity.js` | `Entity`, `GRAVITY`, `WALK_SPEED` | `tests/run.js`, `tests/audio.js`, `tests/mobile.js`, `tests/net-integration.js`, `tests/net-state.js` |
| `js/feedback.js` | `GameFeedback`, `MAX_IMAGE_BYTES` | `tests/feedback.js` |
| `js/game.js` | `Game`, `GAME_TITLE`, `showOverlay`, `hideOverlay` | `tests/run.js`, `tests/net-*.js`, `tests/mobile.js`, `tests/reward-ad.js`, `tests/audio.js` |
| `js/i18n.js` | `I18N`, `t`, `setLocale`, `LANG_ORDER` | `tests/i18n.js`, `tests/run.js`, `tests/encoding.js`, `tests/release.js` |
| `js/main.js` | *(IIFE / DOMContentLoaded wiring)* | **NONE** |
| `js/maps.js` | `MAPS`, `BIOMES`, `getMapById`, `drawSky` | `tests/maps.js`, `tests/run.js`, `tests/i18n.js`, `tests/net-*.js` |
| `js/market.js` | `AMMO_PRICES`, `buyAmmo`, `battleLoad`, `settleDepot` | `tests/market.js`, `tests/run.js`, `tests/net-*.js` |
| `js/mobile.js` | `MobileControls`, `MOBILE` | `tests/mobile.js` |
| `js/online-lobby.js` | `OnlineLobby`, `ONLINE_CODE_LENGTH` | `tests/net-game.js` |
| `js/parts.js` | `PARTS`, `buyPart`, `equipPart`, `drawPartIcon` | `tests/market.js`, `tests/run.js`, `tests/i18n.js` |
| `js/portal.js` | `Portal`, `PORTAL`, `PORTAL_PROVIDER` | `tests/portal.js`, `tests/reward-ad.js` |
| `js/profile.js` | `loadProfile`, `saveProfile`, `grantMatchReward` | `tests/progression.js`, `tests/market.js`, `tests/run.js` |
| `js/progression.js` | `SERVICE_LEVELS`, `resolveRobotBuild`, `calculateMatchReward` | `tests/progression.js`, `tests/market.js`, `tests/run.js`, `tests/i18n.js` |
| `js/projectile.js` | `Projectile`, `Explosion`, `PROJECTILE_SHAPES` | `tests/run.js`, `tests/net-integration.js`, `tests/net-state.js` |
| `js/robot-animation-manifest.js` | `ROBOT_ANIMATIONS`, `getRobotAnimationDef` | `tests/robot-animation.js`, `tests/run.js` |
| `js/robot-rig-runtime.js` | `getRobotRig`, `evaluateRobotRigPose`, `drawRobotRig` | `tests/robot-rig-v2.js` |
| `js/robots.js` | `drawRobot`, `robotMuzzlePoint`, `robotTopOffset` | `tests/robot-rig.js`, `tests/robot-rig-v2.js`, `tests/robot-animation.js`, `tests/run.js` |
| `js/settings.js` | `GameSettings`, `DEFAULT_GAME_SETTINGS` | `tests/settings.js` |
| `js/skill-fx.js` | `SkillFx`, `spawnSkillFx`, `drawSkillFx` | `tests/run.js` |
| `js/skills.js` | `useSkill`, `drawCharExtras`, `SKILL_SHOT_KINDS` | `tests/run.js` |
| `js/terrain.js` | `Terrain` | `tests/run.js`, `tests/maps.js`, `tests/net-integration.js`, `tests/net-state.js` |
| `js/version.js` | `GAME_VERSION`, `GAME_CHANNEL` | `tests/diagnostics.js`, `tests/release.js` |
| `js/vfx.js` | `VFX`, `VFX_LIMITS` | `tests/run.js` |
| `js/weapons.js` | `WEAPONS`, `SKILL_PROJECTILES`, `weaponStats` | `tests/run.js`, `tests/market.js`, `tests/i18n.js`, `tests/audio.js`, `tests/robot-rig.js` |
| `js/net/adapter.js` | `netGameRules`, `netAttachOnline`, `netFlushTerrain` | **NONE** (indirectly via `Game` in `net-game.js`, `net-multi.js`) |
| `js/net/protocol.js` | `NET_MSG`, `NET_CMD`, `NetSequence`, `NetInputTracker` | `tests/net.js`, `tests/net-integration.js`, `tests/net-game.js`, `tests/net-multi.js`, `tests/net-reconnect.js` |
| `js/net/session.js` | `NET_PHASE`, `NetSession` | `tests/net.js`, `tests/net-integration.js`, `tests/net-game.js`, `tests/net-multi.js`, `tests/net-reconnect.js` |
| `js/net/state.js` | `netCaptureState`, `netApplyState`, `netCaptureTerrain` | `tests/net-state.js`, `tests/net-integration.js`, `tests/net-game.js`, `tests/net-multi.js`, `tests/net-reconnect.js` |
| `js/net/transport.js` | `NetTransport`, `LoopbackTransport`, `PeerJsTransport` | `tests/net-integration.js`, `tests/net-game.js`, `tests/net-multi.js`, `tests/net-reconnect.js` |
| `js/rigs/kopek.js` | `ROBOT_RIGS.kopek` | `tests/robot-rig-v2.js` |
| `js/rigs/aslan.js` | `ROBOT_RIGS.aslan` *(unregistered draft)* | **NONE** |
| `js/rigs/kaplan.js` | `ROBOT_RIGS.kaplan` *(unregistered draft)* | **NONE** |
| `js/rigs/tilki.js` | `ROBOT_RIGS.tilki` *(unregistered draft)* | **NONE** |

---

## Ranked Issue Backlog

### TESTS-1: Fix broken audio suite and add it to npm run verify
- Severity: P0
- Type: gate-weakness
- Evidence: `tests/audio.js:8` hardcodes its own script list without `vfx.js`, while `js/game.js:4525` calls `VFX.emit(...)` unconditionally. Running `node tests/audio.js` exited with code `1`: `✗ patlama ve oyun olayları konum bağlamını sese taşır / VFX is not defined / Ses testleri: 34/35 geçti`. `package.json:6` omits `tests/audio.js`, so `npm run verify` reports green despite this broken suite.
- Why it matters: Audio spatialization and `Game.explode` integration are actively broken in tests, yet the default verification gate hides the failure.
- Proposed change:
  - Add `"vfx"` (and any missing core dependencies, or migrate to `tests/harness.js`) in `tests/audio.js:8`.
  - Add `node tests/audio.js` to `package.json` `scripts.verify`.
- Acceptance: `node tests/audio.js` exits `0` with `35/35` passing and is executed by `npm run verify`.
- Effort: S
- Labels: tests, verify, audio, regression

### TESTS-2: Gate online multiplayer and portal suites in npm run verify
- Severity: P0
- Type: gate-weakness
- Evidence: `package.json:6` runs `tests/net-integration.js` and `tests/net-game.js`, but omits `tests/net.js` (101 checks, exit `0`), `tests/net-state.js` (53 checks, exit `0`), `tests/net-multi.js` (55 checks, exit `0`), `tests/net-reconnect.js` (30 checks, exit `0`), `tests/portal.js` (52 checks, exit `0`), and `tests/reward-ad.js` (19 checks, exit `0`). `CLAUDE.md:33-40` and `AGENTS.md` explicitly list these as required checks for network and portal behavior.
- Why it matters: Regressions in 6-seat lobbies, disconnect/bot takeover, seat rejoin, terrain RLE sync, or CrazyGames/Poki ad gating will not fail `npm run verify`.
- Proposed change:
  - Add `node tests/net.js`, `node tests/net-state.js`, `node tests/net-multi.js`, `node tests/net-reconnect.js`, `node tests/portal.js`, and `node tests/reward-ad.js` to `package.json` `scripts.verify`.
- Acceptance: All 6 suites run inside `npm run verify` and exit `0`.
- Effort: S
- Labels: tests, verify, net, portal

### TESTS-3: Add progression, market, maps, settings, diagnostics to verify
- Severity: P1
- Type: gate-weakness
- Evidence: `package.json:6` omits `tests/progression.js` (184 checks, exit `0`), `tests/market.js` (373 checks, exit `0`), `tests/maps.js` (437 checks, exit `0`), `tests/settings.js` (13 checks, exit `0`), and `tests/diagnostics.js` (23 checks, exit `0`), even though `AGENTS.md` mandates `tests/progression.js` and `tests/market.js` for economy/profile changes.
- Why it matters: Over 1,030 existing assertions covering profile migrations, part equipping, scrap formulas, map geometry, settings persistence, and error reporting are bypassed during standard verification.
- Proposed change:
  - Append `node tests/progression.js`, `node tests/market.js`, `node tests/maps.js`, `node tests/settings.js`, and `node tests/diagnostics.js` to `package.json` `scripts.verify`.
- Acceptance: Running `npm run verify` executes all 5 suites and exits `0`.
- Effort: S
- Labels: tests, verify, progression, market

### TESTS-4: Add direct unit tests for js/net/adapter.js
- Severity: P1
- Type: coverage-gap
- Evidence: Grepping `tests/` for `netWeaponIndex`, `netGameRules`, `netAttachOnline`, and `netFlushTerrain` (`js/net/adapter.js:28,36,191,226`) returns zero matches. `js/net/adapter.js` is only exercised indirectly through `Game` in `tests/net-game.js` and `tests/net-multi.js`.
- Why it matters: Edge cases in `netGameRules` (command-to-action mapping, invalid weapon IDs, bot vs human seat guards) and `netFlushTerrain` are not isolated from `Game` state machine setup.
- Proposed change:
  - Create a focused unit test section (or `tests/net-adapter.js`) testing `netWeaponIndex`, `netGameRules` command handlers, and `netFlushTerrain` with minimal mock `Game` and `NetSession` objects.
  - Include negative cases for unknown `weaponId` and out-of-turn commands.
- Acceptance: Direct unit assertions for all exported `js/net/adapter.js` functions pass and run in `npm run verify`.
- Effort: M
- Labels: tests, net, coverage-gap

### TESTS-5: Add bootstrap and DOM wiring tests for js/main.js
- Severity: P1
- Type: coverage-gap
- Evidence: `js/main.js` has `0` references across all 26 JS test files (`tests/*.js`). `tests/release.js:85,91` only checks that `main.js` loads after `diagnostics.js` and `game.js` in `index.html:688`.
- Why it matters: Startup crashes in `main.js` (button bindings, fullscreen listeners, `PORTAL.init()` wiring, or `Game` instantiation) are completely invisible to the Node test suite.
- Proposed change:
  - Add a smoke test using `tests/harness.js` that evaluates `js/main.js` in the `vm` sandbox and verifies `Game` initialization, `PORTAL.init()` invocation, and primary button listener registration.
- Acceptance: A Node test evaluates `js/main.js` end-to-end without throwing and verifies core startup bindings.
- Effort: S
- Labels: tests, coverage-gap, bootstrap

### TESTS-6: Consolidate duplicated VM harness boilerplate into tests/harness.js
- Severity: P1
- Type: tooling
- Evidence: Eight suites maintain separate hardcoded `FILES` / `source` arrays and mock DOMs (`tests/audio.js:8`, `tests/run.js:18`, `tests/net-game.js:20`, `tests/net-integration.js:21`, `tests/net-state.js:18`, `tests/market.js:14`, `tests/progression.js:14`, `tests/robot-animation.js:18`), violating `CLAUDE.md:75-76`. This drift directly caused `tests/audio.js:8` to miss `vfx.js` and fail.
- Why it matters: Every new `js/*.js` module requires manually updating multiple test files; missed entries cause false failures or stale test sandboxes.
- Proposed change:
  - Export a configurable loader from `tests/harness.js` (e.g., full bundle or slice up to a target module) and migrate `tests/audio.js`, `tests/net-game.js`, `tests/net-integration.js`, and `tests/net-state.js` to use it.
  - Add a check in `tests/release.js` or `tests/harness.js` ensuring `harness.js` `FILES` stays aligned with `index.html`.
- Acceptance: Online and audio suites import `tests/harness.js` without duplicating `FILES` arrays, and `node tests/audio.js` passes.
- Effort: M
- Labels: tests, tooling, harness

### TESTS-7: Add negative and validation cases to tests/feedback.js
- Severity: P2
- Type: coverage-gap
- Evidence: `tests/feedback.js:1-35` only tests happy-path `setCategory("bug")`, `setRating(3)`, `buildReportText()`, and a regex check against `fetch|XMLHttpRequest`. It never tests `MAX_IMAGE_BYTES` (3 MB) rejection, `ALLOWED_MIME_TYPES` / `ALLOWED_EXTENSIONS` rejection, invalid category/rating bounds, or image re-encoding sanitization.
- Why it matters: If image size/type validation or rating clamping in `js/feedback.js` were deleted, `tests/feedback.js` would still exit `0`.
- Proposed change:
  - Add negative test cases in `tests/feedback.js` for oversized attachments (`> MAX_IMAGE_BYTES`), disallowed MIME types (e.g., `image/svg+xml`, `text/html`), and out-of-range ratings/categories.
- Acceptance: `node tests/feedback.js` exercises both valid and rejected attachment/input paths and exits `0`.
- Effort: S
- Labels: tests, feedback, coverage-gap

### TESTS-8: Add negative storage and input cases to tests/settings.js
- Severity: P2
- Type: coverage-gap
- Evidence: `tests/settings.js:83-114` only tests valid `get`/`set` defaults, `localStorage` write, and `open`/`close`/`toggle`. It has zero negative cases for corrupt JSON in `nwo_settings`, throwing `localStorage`, or unknown/invalid setting keys.
- Why it matters: Corrupted saved settings or restricted browser storage could break `GameSettings` initialization at runtime without failing `tests/settings.js`.
- Proposed change:
  - Add test cases in `tests/settings.js` with malformed JSON in `localStorage["nwo_settings"]`, a throwing `localStorage` stub, and invalid setting keys/types.
- Acceptance: `node tests/settings.js` verifies graceful fallback on corrupt/unavailable storage and exits `0`.
- Effort: S
- Labels: tests, settings, coverage-gap

### TESTS-9: Replace implementation-detail assertions in robot-rig tests
- Severity: P2
- Type: gate-weakness
- Evidence: `tests/robot-rig.js:14-19,41,53-59` monkeypatches private `_rbHand` and asserts exact internal formulas (`0.96 * (1 - pose.legs)`, `0.10 * pose.torsoX + 0.12 * ax - 0.24 * ay`), while `tests/robot-rig-v2.js:46-50` asserts the exact internal scale `14 * 1.10 * 2.32 / 256` on `ctx.translate` calls.
- Why it matters: Valid visual refactors to `js/robots.js` or `js/robot-rig-runtime.js` that preserve muzzle alignment and bounding boxes will break these tests unnecessarily.
- Proposed change:
  - Replace private `_rbHand` monkeypatching and hardcoded formula checks with behavioral assertions on `robotMuzzlePoint`, `robotTopOffset`, non-empty draw bounds, and symmetry under `facing: -1`.
- Acceptance: `node tests/robot-rig.js` and `node tests/robot-rig-v2.js` assert public geometry contracts without monkeypatching private `_rb*` helpers.
- Effort: M
- Labels: tests, robot-rig, maintainability

### TESTS-10: Gate robot-animation and robot-rig-v2 or document rig draft exclusions
- Severity: P2
- Type: coverage-gap
- Evidence: `tests/robot-animation.js` (802 checks, exit `0`) and `tests/robot-rig-v2.js` (exit `0`) are omitted from `package.json:6` and `CLAUDE.md:27-44`. Meanwhile, `js/rigs/aslan.js`, `js/rigs/kaplan.js`, and `js/rigs/tilki.js` (excluded from builds via `tools/build.js:35-37`) have `0` test coverage.
- Why it matters: `robot-animation-manifest.js` and `robot-rig-runtime.js` regressions go uncaught by `npm run verify`, and unregistered rig drafts can rot silently.
- Proposed change:
  - Add `node tests/robot-animation.js` and `node tests/robot-rig-v2.js` to `package.json` `scripts.verify`.
  - Add a lightweight schema/parse check for `UNREGISTERED_RIG_SCRIPTS` or explicitly mark them draft-only in `CLAUDE.md`.
- Acceptance: `npm run verify` runs `robot-animation.js` and `robot-rig-v2.js` and exits `0`.
- Effort: S
- Labels: tests, verify, animation, rigs

### TESTS-11: Strengthen tests/seo.js beyond brittle substring matching
- Severity: P2
- Type: gate-weakness
- Evidence: `tests/seo.js:29-58` relies on exact HTML/text substrings (`html.includes('<section lang="en"')`, `robots.includes("Allow: /")`) and checks `marketing/out-of-warranty-instagram-cover-16x9.png` on disk (`tests/seo.js:33`) even though `tools/build.js:27` does not include `marketing/` in `PACKAGE_DIRS`.
- Why it matters: Benign HTML attribute reordering breaks `tests/seo.js`, while missing packaged social assets or malformed meta tags would pass if the substring happens to appear elsewhere.
- Proposed change:
  - Parse `<meta>`, `<link rel="canonical">`, and `sitemap.xml` `<loc>` tags with structured attribute checks rather than raw `includes(...)`.
  - Clarify or align the social image check with `tools/build.js` deployment assumptions.
- Acceptance: `node tests/seo.js` validates structured metadata attributes and exits `0`.
- Effort: S
- Labels: tests, seo, gate-weakness

### TESTS-12: Sync CLAUDE.md and AGENTS.md test inventories with tests/
- Severity: P3
- Type: docs
- Evidence: `CLAUDE.md:27-44` omits `tests/mobile.js`, `tests/diagnostics.js`, `tests/maps.js`, `tests/settings.js`, `tests/robot-rig.js`, `tests/robot-rig-v2.js`, `tests/robot-animation.js`, and `tests/art-prep.py`. `AGENTS.md` table omits `tests/robot-rig.js`, `tests/feedback.js`, `tests/seo.js`, and `tests/encoding.js`.
- Why it matters: Contributors and automated agents rely on those tables to pick minimum checks and may skip existing domain suites.
- Proposed change:
  - Update the command list in `CLAUDE.md` and the change-to-check table in `AGENTS.md` to list all 27 test files and clarify which run in `npm run verify`.
- Acceptance: Every file in `tests/` appears in `CLAUDE.md` and `AGENTS.md` with its current role.
- Effort: S
- Labels: docs, tests, verify
