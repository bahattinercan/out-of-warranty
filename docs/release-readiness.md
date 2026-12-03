# Release Readiness Audit

## Current Candidate: 0.6.3 (`yayin`)

| Check | Result |
|---|---|
| Public release stamp | `0.6.3 / yayin` (`js/version.js`) |
| Package dry-run (desktop) | `node tools/build.js --dry` output: `sürüm: 0.6.3 (yayin) · 445 dosya · 69427.0 KB` (~67.80 MiB extracted across 445 files) |
| Package dry-run (mobile) | `node tools/build.js --dry --mobile` output: `sürüm: 0.6.3 (yayin) · 445 dosya · 69427.2 KB` (~67.80 MiB extracted across 445 files) |
| Release, SEO, and encoding gates | `node tests/release.js` passed (62/62), `node tests/seo.js` passed (18 assertions), and `node tests/encoding.js` passed (135/135). |
| Public game page | `https://bahattinercan.github.io/out-of-warranty/` (GitHub Pages publishes the repository root). |
| Hosted privacy policy | `https://bahattinercan.github.io/out-of-warranty/docs/privacy-and-data.html` and `https://bahattinercan.github.io/out-of-warranty/docs/privacy-en.html`. |
| itch.io project | Owner action required: no itch.io project page exists yet. Create the HTML Game page, upload `dist/out-of-warranty-0.6.3.zip`, set visibility to Public (`yayin`), verify the hosted embed, and record the project URL in `docs/itch-release-copy.md`. |
| Channel decision | **Public GitHub Pages release.** itch.io awaits owner project creation; CrazyGames and Poki are excluded from this release due to the web-portal bundle size budget. |

## Distribution Package Measurements (0.6.3)

`node tools/build.js --dry` measured **69,427.0 KB (~67.80 MiB) across 445 files** for the desktop package (`sürüm: 0.6.3 (yayin) · 445 dosya · 69427.0 KB`), and `node tools/build.js --dry --mobile` measured **69,427.2 KB (~67.80 MiB) across 445 files**. The package bundles root `LICENSE` (2,714 bytes) and `THIRD-PARTY-NOTICES.md` (5,206 bytes), along with `fonts/LICENSE-ChakraPetch.txt` and `fonts/LICENSE-RussoOne.txt`.

## Per-Portal Size-Budget Verdicts

| Platform / Channel | Size Limit / Budget | 0.6.3 Package (445 files, 69,427.0 KB) | Verdict |
|---|---|---|---|
| **GitHub Pages** | Repository / static hosting limits | Within limits | **GO** (active `0.6.3 / yayin` web release) |
| **itch.io** | < 1,000 files, < 500 MB extracted, < 200 MB per file | 445 files, ~67.80 MiB extracted | **READY FOR UPLOAD** (within all itch.io HTML5 limits; owner action required to create project page and upload) |
| **CrazyGames** | 8 MiB (8,192 KB) initial bundle budget | 69,427.0 KB (~67.80 MiB) — exceeds 8 MiB budget by ~61,235 KB | **NO-GO** (exceeds size budget; requires asset trimming or lazy-loading for a dedicated portal build) |
| **Poki** | Web portal bundle size constraints | 69,427.0 KB (~67.80 MiB) | **NO-GO** (outside current release; requires portal-specific asset trimming/lazy-loading and dashboard submission) |
| **Steam** | Desktop wrapper distribution | Not applicable for web ZIP | **PARKED** (deferred per `docs/plans/platforms/steam-release-plan.md`) |
