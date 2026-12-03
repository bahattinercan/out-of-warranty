# Platform, Release, Live-Ops, SEO, and Documentation Audit

- Scope read: `js/portal.js`, `js/net/*.js`, `js/online-lobby.js`, `js/diagnostics.js`, `js/main.js`, `js/game.js` (portal hooks), `js/audio.js` (storage keys), `js/i18n.js` (`LANG_ORDER`), `js/weapons.js`, `js/version.js`, `capacitor.config.json`, `android/app/build.gradle`, `android/app/src/main/AndroidManifest.xml`, `tools/build.js`, `tools/build-android.js`, `package.json`, `index.html`, `README.md`, `docs/*.md`, `sitemap.xml`, `robots.txt`, `llms.txt`, `.gitignore`, `LICENSE`, `THIRD-PARTY-NOTICES.md`, `.github/`, `downloads/`.
- Counts per severity: P0: 2 · P1: 7 · P2: 5 · P3: 1 (total: 15 issues).
- Top 3 shipping risks: (1) `js/main.js:30` unconditionally unmutes player audio on boot when no portal or Poki is active; (2) `ONLINE_TURN_SERVERS = []` in `js/online-lobby.js:37` leaves WebRTC P2P without a TURN relay behind symmetric NATs; (3) the `0.6.3` release ZIP grew to `69,411.7 KB` (`71,123,290 bytes`), invalidating the `< 8 MiB` CrazyGames budget claimed in `docs/release-readiness.md:66`.
- Commands and outputs used as evidence: `node tools/build.js --dry` (`sürüm: 0.6.3 (yayin) · 445 dosya · 69411.7 KB`), `node tests/release.js` (`Toplam: 62 • ✓ Geçti: 62 • ✗ Kaldı: 0`), `node tests/seo.js` (`SEO checks passed (18 assertions).`), `node tests/portal.js` (`Toplam: 52 • ✓ Geçti: 52 • ✗ Kaldı: 0`).
- Operator actions required: configure a TURN relay, create/publish the itch.io project page, and verify live GitHub Pages `.html` privacy URLs.

### PLATFORM-1: Guard boot mute sync so non-portal launches preserve audio state
- Severity: P0
- Type: bug
- Evidence: `js/main.js:30` calls `game.setMuted(PORTAL.muted())` unconditionally inside `PORTAL.init().then(...)`, even when `PORTAL.init()` resolves with `{ ok: false, provider: "none", reason: "NO_PROVIDER" }` (`js/portal.js:89-91`) or on Poki where `muteAudio` is always `false` (`js/portal.js:46, 173-176`); `js/game.js:360-365` toggles `SFX` whenever `SFX.isMuted()` differs, overwriting `localStorage.getItem("nwo_muted")` (`js/audio.js:247`).
- Why it matters: Players who muted audio in a previous session are unexpectedly unmuted on every standalone, `file://`, itch.io, or Poki launch.
- Proposed change:
  - Only call `game.setMuted(PORTAL.muted())` in `js/main.js:30` when `PORTAL.isActive()` is `true` and `PORTAL.providerName() === PORTAL_PROVIDER.CRAZYGAMES`.
  - Add a regression test in `tests/portal.js` verifying `SFX.isMuted()` stays `true` after `PORTAL.init()` resolves with `NO_PROVIDER` or `poki`.
- Acceptance: `node tests/portal.js` passes with a regression check confirming saved mute state is preserved when no CrazyGames mute setting is active.
- Effort: S
- Labels: portal, audio, bug

### PLATFORM-2: Provision a TURN relay for WebRTC P2P behind symmetric NATs
- Severity: P0
- Type: release-blocker
- Evidence: `js/online-lobby.js:27-37` configures only Google STUN servers (`stun.l.google.com:19302`, `stun1.l.google.com:19302`) and leaves `const ONLINE_TURN_SERVERS = [];` empty; `js/net/transport.js:200-203` passes `iceServers` to `Peer`, and `js/online-lobby.js:40` times out after `ONLINE_CONNECT_TIMEOUT_MS = 20000`.
- Why it matters: Players on symmetric NATs, mobile carrier networks, or strict firewalls cannot establish a direct WebRTC data channel and will hit connection timeouts.
- Proposed change:
  - Needs owner action: provision TURN relay credentials (e.g., Metered Open Relay or self-hosted coturn) and populate `ONLINE_TURN_SERVERS` or a runtime config hook.
  - Document the TURN provider in `docs/privacy-en.md` and `docs/privacy-and-data.md` once configured.
- Acceptance: Two peers behind symmetric NATs connect and complete a match in `OnlineLobby` without hitting `ONLINE_CONNECT_TIMEOUT_MS`.
- Effort: M
- Labels: net, live-ops, multiplayer

### PLATFORM-3: Fix portal loadingStart crash on Poki and signal menu readiness
- Severity: P1
- Type: bug
- Evidence: `js/portal.js:214` evaluates `this.win.CrazyGames.SDK.game` before checking `this.provider === PORTAL_PROVIDER.CRAZYGAMES` on line 215, throwing on Poki; `rg -n "loadingStart|loadingStop" js/main.js js/game.js` shows `PORTAL.loadingStart()` is never called, and `PORTAL.loadingStop()` is only called in `js/game.js:353` when entering a match rather than on initial menu render.
- Why it matters: Poki and CrazyGames portals keep their loading spinner active across the entire main menu and character select until the player starts a match, and calling `loadingStart()` on Poki returns `SDK_ERROR`.
- Proposed change:
  - Move the `this.provider === PORTAL_PROVIDER.CRAZYGAMES` guard before `this.win.CrazyGames.SDK.game` in `js/portal.js:214-215`.
  - Call `PORTAL.loadingStop()` once the initial menu/first frame is ready in `js/main.js` (and `loadingStart()` at boot if supported).
- Acceptance: `node tests/portal.js` verifies `loadingStart()` no-ops cleanly on Poki and `loadingStop()` is invoked before gameplay starts.
- Effort: S
- Labels: portal, poki, crazygames

### PLATFORM-4: Align requestMidgame guards and callback contract with requestRewarded
- Severity: P1
- Type: bug
- Evidence: `js/portal.js:308-334` updates `this._lastMidgameAt = this.now()` at line 316 before the ad call succeeds, never checks `this.adsEnabled` or `this._adBusy`, and returns early at lines 310 (`NO_PORTAL`) and 331 (`SDK_ERROR`) without calling `done(...)`, unlike `requestRewarded` (`js/portal.js:272-304`).
- Why it matters: Disabled-ad sessions (e.g., CrazyGames `environment === "disabled"`) still trigger midgame requests, failed requests consume the 3-minute cooldown, and callers relying on the callback would hang without `Game._afterMidgame`'s 20s timeout (`js/game.js:3639`).
- Proposed change:
  - Add `if (!this.adsEnabled)` and `if (this._adBusy)` guards to `requestMidgame` (`js/portal.js:308-315`) and invoke `done({ ok: false, reason })` on every early return.
  - Set `this._lastMidgameAt = this.now()` only when an ad actually starts or finishes rather than before `requestAd`.
- Acceptance: `node tests/portal.js` asserts `requestMidgame` invokes `done` on all error/disabled paths and preserves cooldown when an ad errors.
- Effort: S
- Labels: portal, ads, monetization

### PLATFORM-5: Replace predictable seatToken values and remove broadcast fallback
- Severity: P1
- Type: risk
- Evidence: `js/net/session.js:88` and `js/net/session.js:223` assign predictable `seatToken: "seat-" + i` values; `_resumeHello` (`js/net/session.js:150`) authorizes seat takeover solely via `s.seatToken === hello.seatToken`, and `_sendSeat` (`js/net/session.js:673-679`) falls back to `this.transport.send(...)` (broadcasting `WELCOME` with `seatToken`) if `sendTo` returns `{ ok: false }`.
- Why it matters: Any guest in a 2–6 player room can guess `"seat-1"` to hijack another disconnected player's seat, or receive leaked `seatToken` values if `sendTo` falls back to broadcast.
- Proposed change:
  - Generate random per-seat tokens (using `crypto.getRandomValues` when available, with an injected RNG option for `tests/net-reconnect.js`).
  - Remove the `this.transport.send(...)` broadcast fallback from `_sendSeat` (`js/net/session.js:679`) when `sendTo` fails for sensitive `WELCOME` packets.
- Acceptance: `node tests/net.js` and `node tests/net-reconnect.js` pass with non-predictable `seatToken` values and no broadcast of `WELCOME` on `sendTo` failure.
- Effort: S
- Labels: net, security, multiplayer

### PLATFORM-6: Harden Android release config and disable debug flags for production
- Severity: P1
- Type: risk
- Evidence: `capacitor.config.json:10-11` sets `"allowMixedContent": true` and `"webContentsDebuggingEnabled": true`; `android/app/build.gradle:28-33` leaves `minifyEnabled false` with no release `signingConfig`, and `android/app/src/main/AndroidManifest.xml:5` sets `android:allowBackup="true"`.
- Why it matters: Shipping with `webContentsDebuggingEnabled: true` and `allowMixedContent: true` exposes the Android WebView to remote inspection and mixed-content injection, and unsigned/unminified builds cannot be published to Google Play.
- Proposed change:
  - Disable `allowMixedContent` and `webContentsDebuggingEnabled` in `capacitor.config.json` for release builds (or gate them behind a debug build script).
  - Set `android:allowBackup="false"` in `AndroidManifest.xml` unless cloud backup is intended, and document release keystore/signing setup for `android/app/build.gradle`.
- Acceptance: `capacitor.config.json` and `android/app/src/main/AndroidManifest.xml` disable mixed content and WebView debugging for release targets.
- Effort: S
- Labels: android, security, release

### PLATFORM-7: Disclose all storage keys, STUN, and diagnostics in privacy docs
- Severity: P1
- Type: docs
- Evidence: `docs/privacy-en.md:7-23` and `docs/privacy-and-data.md:7-21` omit `nwo_music_muted` and `nwo_music_volume` (`js/audio.js:256-276`) and `sessionStorage` key `nwo_seat_<code>` (`js/online-lobby.js:396-403`), and do not mention that WebRTC ICE sends the player's IP address to Google STUN servers (`js/online-lobby.js:27-30`) or that `DIAG.snapshot()` (`js/diagnostics.js:116-148`) includes `userAgent`, `viewport`, and `profile.scrap`.
- Why it matters: Incomplete storage and network disclosures create compliance gaps for CrazyGames, Poki, Steam, and Google Play submissions.
- Proposed change:
  - Add `nwo_music_muted`, `nwo_music_volume`, and `sessionStorage` (`nwo_seat_*`) to `docs/privacy-en.md` and `docs/privacy-and-data.md`.
  - Disclose Google STUN IP exchange during WebRTC negotiation and list the fields included in user-copied diagnostic reports (`DIAG.snapshot()`).
- Acceptance: Every `localStorage`/`sessionStorage` key and external endpoint in `js/` is explicitly documented in both `docs/privacy-en.md` and `docs/privacy-and-data.md`.
- Effort: S
- Labels: privacy, compliance, docs

### PLATFORM-8: Create itch.io project page and align channel copy with js/version.js
- Severity: P1
- Type: release-blocker
- Evidence: `docs/release-readiness.md:14, 17` and `docs/index.md:11` state no itch.io project page exists yet; meanwhile `js/version.js:11` sets `GAME_CHANNEL = "yayin"`, contradicting `docs/itch-release-copy.md:1, 15, 19` which describes a restricted password-protected `closed-beta` build.
- Why it matters: The itch.io distribution channel cannot accept testers or players until the project is created and its visibility/copy match the actual `0.6.3 / yayin` release channel.
- Proposed change:
  - Needs owner action: create the itch.io HTML Game project, upload `dist/out-of-warranty-0.6.3.zip`, set visibility, and verify the hosted embed.
  - Update `docs/itch-release-copy.md:1, 15, 19` to reflect `GAME_CHANNEL = "yayin"` (or document why itch.io stays restricted).
- Acceptance: `docs/itch-release-copy.md` matches `js/version.js` (`0.6.3 / yayin`) and records the live itch.io project URL.
- Effort: S
- Labels: release, itch, docs

### PLATFORM-9: Reconcile 69.4 MB package size with portal budgets and audit docs
- Severity: P1
- Type: release-blocker
- Evidence: `node tools/build.js --dry` reports `sürüm: 0.6.3 (yayin) · 445 dosya · 69411.7 KB` (~67.8 MiB), and `docs/release-readiness.md:12` records `dist/out-of-warranty-0.6.3.zip` at `71,123,290 bytes`; however, `docs/release-readiness.md:19-99` retains `0.6.0 / kapali-test / 248 files` tables claiming `7,914.9 KB < 8 MiB` for CrazyGames (`docs/release-readiness.md:66, 97`).
- Why it matters: The `69.4 MB` package vastly exceeds the `8 MiB` CrazyGames budget cited in the readiness matrix, and keeping stale `0.6.0` numbers in `docs/release-readiness.md` misleads release sign-off.
- Proposed change:
  - Remove or archive the obsolete `0.6.0` audit tables in `docs/release-readiness.md:19-99` so only verified `0.6.3` measurements remain.
  - Re-evaluate CrazyGames/Poki bundle size limits against `69,411.7 KB` (e.g., trim or lazy-load non-essential `assets/` for web-portal builds if required).
- Acceptance: `docs/release-readiness.md` contains consistent `0.6.3` package measurements and explicit per-portal size-budget verdicts.
- Effort: M
- Labels: release, packaging, docs

### PLATFORM-10: Verify .html privacy URLs on GitHub Pages in sitemap.xml and llms.txt
- Severity: P2
- Type: docs
- Evidence: `sitemap.xml:7-10`, `llms.txt:11-12`, and `docs/github-pages-deployment.md:13-14` point to `docs/privacy-en.html` and `docs/privacy-and-data.html`, whereas `docs/` only contains `privacy-en.md` and `privacy-and-data.md` (`Test-Path docs/privacy-en.html` and `Test-Path docs/privacy-and-data.html` both return `False`).
- Why it matters: If GitHub Pages Jekyll `.md`-to-`.html` rendering is disabled or misconfigured, search crawlers, AI agents, and portal reviewers following `sitemap.xml` and `llms.txt` will hit HTTP 404s.
- Proposed change:
  - Needs owner action: check GitHub Pages deployment settings and confirm HTTP 200 on `https://bahattinercan.github.io/out-of-warranty/docs/privacy-en.html` and `privacy-and-data.html`.
  - If Pages serves static files without Jekyll, either commit static `.html` privacy pages or update `sitemap.xml`, `llms.txt`, and `tests/seo.js` to match the live URLs.
- Acceptance: All URLs listed in `sitemap.xml` and `llms.txt` return HTTP 200 on the live GitHub Pages site and pass `node tests/seo.js`.
- Effort: S
- Labels: seo, privacy, github-pages

### PLATFORM-11: Ship social preview image in ZIPs or decouple canonical SEO tags
- Severity: P2
- Type: tech-debt
- Evidence: `index.html:14, 24, 34` sets `og:image`, `twitter:image`, and JSON-LD `image` to `https://bahattinercan.github.io/out-of-warranty/marketing/out-of-warranty-instagram-cover-16x9.png`, while `tools/build.js:26-27` only packages `css`, `js`, `fonts`, and `assets` (excluding `marketing/`).
- Why it matters: Self-hosted deployments unpacked from `dist/out-of-warranty-0.6.3.zip` lack the `marketing/` folder and still point Open Graph and canonical metadata back to `bahattinercan.github.io`.
- Proposed change:
  - Decide whether `marketing/out-of-warranty-instagram-cover-16x9.png` belongs in `assets/` (so it ships in ZIPs) or should remain GitHub Pages-only.
  - Document the canonical URL assumption in `tools/build.js` and `docs/github-pages-deployment.md`.
- Acceptance: `tests/seo.js` and `tests/release.js` agree on where the social preview image lives and whether it ships in release archives.
- Effort: S
- Labels: seo, packaging, release

### PLATFORM-12: Fix arena count, language count, and 0.6.0 drift in docs
- Severity: P2
- Type: docs
- Evidence: `README.md:351` (Turkish) states "sekiz endüstriyel arena" (8 arenas) and `README.md:354` states "İngilizce ve Türkçe arayüz" (2 languages), contradicting `README.md:70, 95` (14 arenas, 6 languages) and `js/i18n.js:21` (`LANG_ORDER = ["tr", "en", "zh-Hans", "ru", "es-ES", "pt-BR"]`); `docs/closed-beta-report.md:72, 79, 88` still cites `0.6.0` (`dist/out-of-warranty-0.6.0.zip`, `248 files`) while line 5 says `v0.6.3`.
- Why it matters: Contradictory feature counts and stale version references confuse contributors, testers, and players reading the Turkish README or beta template.
- Proposed change:
  - Update `README.md:351, 354` to state 14 arenas and 6 languages (`tr`, `en`, `zh-Hans`, `ru`, `es-ES`, `pt-BR`).
  - Update `docs/closed-beta-report.md:72, 79, 88` to reference `0.6.3` (or clearly mark the November 17 section as a historical `0.6.0` log).
- Acceptance: `README.md` EN/TR sections and `docs/closed-beta-report.md` match `js/version.js` (`0.6.3`), `js/i18n.js` (6 languages), and `js/maps.js` (14 arenas).
- Effort: S
- Labels: docs, versioning, i18n

### PLATFORM-13: Add SRI/fallback for PeerJS CDN and document PeerJS Cloud dependency
- Severity: P2
- Type: risk
- Evidence: `js/online-lobby.js:23` loads `https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js` without `integrity`/`crossorigin` attributes or a fallback CDN; `js/net/transport.js:202` calls `new Peer(id, ...)` with no custom signaling server, relying on PeerJS's default public cloud broker.
- Why it matters: An `unpkg.com` outage, regional block, or PeerJS Cloud rate limit silently breaks online multiplayer with `NO_PEERJS` or `TIMEOUT` (`js/online-lobby.js:40, 290`).
- Proposed change:
  - Add Subresource Integrity (`s.integrity` + `s.crossOrigin = "anonymous"`) and an optional secondary CDN fallback in `js/online-lobby.js:208-218`.
  - Document the public PeerJS Cloud signaling dependency and self-hosting path in `docs/release-readiness.md`.
- Acceptance: `js/online-lobby.js` verifies PeerJS script integrity via SRI and falls back cleanly if the primary CDN fails.
- Effort: M
- Labels: net, live-ops, security

### PLATFORM-14: Move debug APK binary out of git history into GitHub Releases
- Severity: P2
- Type: tech-debt
- Evidence: `downloads/android/out-of-warranty-debug.apk` (~74 MB per `README.md:320, 390`) is committed in the repository while `dist/` is gitignored (`.gitignore:74`).
- Why it matters: Committing ~74 MB binaries into git bloats clones for every contributor and risks version drift between `js/version.js` and the stored APK.
- Proposed change:
  - Ignore `downloads/**/*.apk` in `.gitignore` and host debug APKs on GitHub Releases tagged per `GAME_VERSION`.
  - Update `README.md:320, 390` download links to point to the versioned GitHub Release asset.
- Acceptance: No `.apk` binary is tracked in git and `README.md` links to a GitHub Release download URL.
- Effort: M
- Labels: android, repo-hygiene, release

### PLATFORM-15: Add GitHub Actions CI workflow to run npm run verify on PRs
- Severity: P3
- Type: missing-feature
- Evidence: `.github/` is empty (`Get-ChildItem .github -Recurse -Name` returned no files), so `package.json:6` (`npm run verify`) is only run manually.
- Why it matters: Without automated CI checks on push/PR, version drift, i18n gaps, broken SEO tags, or ES module leaks can land on `main` and deploy directly to GitHub Pages.
- Proposed change:
  - Add `.github/workflows/verify.yml` running `npm run verify` on pull requests and pushes to `main`.
  - Ensure the workflow uses `node` and `python` without modifying the `file://` zero-dependency runtime.
- Acceptance: A `.github/workflows/verify.yml` workflow runs `npm run verify` and passes on `main`.
- Effort: M
- Labels: ci, release, quality
