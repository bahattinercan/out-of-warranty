# itch.io Release Copy (v0.6.3 / yayin)

This document contains ready-to-use copy for the public **yayin** release page on itch.io: title, short/long descriptions, tags, controls, and publishing checklist. Packaging commands: `node tools/build.js` produces `dist/out-of-warranty-0.6.3.zip` and `node tools/build.js --mobile` produces `dist/out-of-warranty-0.6.3-mobile.zip` (both have `index.html` at the zip root; select "This file will be played in the browser" on itch.io).

> The version tag originates from `js/version.js > GAME_VERSION` (`0.6.3`) and `GAME_CHANNEL` (`yayin`) as a **single source of truth**; when bumping the version, update the number in this file in sync (`node tests/release.js` verifies that both match).

---

## 1. Page Metadata & Settings

| Field | Value |
|---|---|
| Title | **Out of Warranty (Garanti Dışı)** |
| Project Type | HTML (playable in browser) |
| Project URL | `<owner-action: create itch.io HTML Game page and insert live URL>` |
| Visibility | **Public** (matches `GAME_CHANNEL = "yayin"`) |
| "This file will be played in the browser" | Checked |
| Mobile Friendly | Yes (touch aim/firing tested; landscape orientation recommended) |
| Pricing | Free |
| Release Tag / Version | `v0.6.3 · yayin · in-game feedback form` |
| Tags | `artillery`, `turn-based`, `multiplayer`, `local-multiplayer`, `pvp`, `tanks`, `destructible-terrain`, `2d` |

## 2. Short Description (One Sentence)

**EN:** A turn-based 2D artillery duel: 34 faulty robots, destructible terrain, dynamic wind, and 2–6 player local/online matches — all in the browser with zero install.

**TR:** Sıra tabanlı 2D topçu düellosu: 34 arızalı robot, yıkılabilir arazi, rüzgâr ve 2–6 oyunculu yerel/çevrimiçi maçlar — hepsi tarayıcıda, kurulumsuz.

## 3. Long Description (EN)

> **OUT OF WARRANTY (Garanti Dışı)**
>
> One final shift before the megafactory shuts down: deploy refurbished maintenance robots, calculate crosswinds, vaporize the terrain, and dismantle the opposing operator.
>
> **What's in the game?**
> - **34 Playable Robots** — Each with a unique industrial model code (FIX-8, MIK-0, BOM-12 …) and specialized tactical module.
> - **Destructible Terrain** — Permanent craters; that defensive hill you're taking cover behind might vanish on the next turn.
> - **20 Diverse Weapons** — Bazookas, cluster shells, landmines, bouncing bombs, missile swarms, armor-piercing drills, and tactical tools.
> - **2–6 Players** — Hot-seat on a shared keyboard or online via room codes. Pure peer-to-peer WebRTC networking with zero external servers.
> - **Deep Workshop Progression** — Scavenge scrap metal, upgrade robot subsystems, equip modular accessories, and stock a persistent ammo depot.
>
> **Controls:** `A/D` walk, Mouse aim, Hold & Release = fire, `1–9` weapon hotkeys, `Q` tactical module, `W` jump, `M` mute audio, `F` toggle fullscreen.
>
> **Languages:** English · Türkçe (toggle via top-right 🌐).
>
> **Privacy Note:** Game progress and preferences stay in your browser. Feedback is not sent automatically; you choose whether to copy or download a report.

## 4. Short Summary (Quick View)

**Out of Warranty** — a turn-based 2D artillery duel for 2–6 players. 34 faulty robots, destructible terrain, wind physics, and 20 weapons. Play hot-seat on one keyboard or online with a room code (WebRTC, serverless). Controls: `A/D` move, mouse aim, hold & release to fire, `1–9` weapon select, `Q` module, `W` jump. Languages: English, Turkish.

## 5. Player Feedback Note

No download or installation is required to play in the browser. Players who encounter an issue or want to share feedback can open the in-game feedback dialog or copy a diagnostic report when `?rapor=1` is enabled.

Project URL (owner action required): `<owner-action: insert live itch.io project URL after publishing>`

## 6. Pre-Publishing Checklist

- [ ] `node tools/build.js` generates ZIP, `node tests/release.js` passes 100%.
- [ ] itch.io HTML Game page created, ZIP uploaded, "played in the browser" checked, and mobile orientation set (owner action).
- [ ] Page visibility set to **Public** (matching `GAME_CHANNEL = "yayin"`) and live project URL recorded above (owner action).
- [ ] Main menu displays version stamp (`v0.6.3 · yayin`).
- [ ] Feedback form opens and copies/downloads a report only after the player selects that action.
- [ ] Single match played: victory card, scrap awards, and `2×` ad button (hidden when no portal is active) verified.
- [ ] Online room code tested across two browser tabs; disconnect -> bot takeover observed.
- [ ] `?rapor=1` exposes the diagnostic report button and copies report text to clipboard.
- [ ] High-resolution screenshots captured: combat scene, lobby seats, workshop interface.

## 7. Packaging Hygiene

- **Do NOT** include probes (`_*.html`), `tests/`, `docs/`, or `tools/` in the release ZIP (the build script automatically filters them out).
- **Do NOT** commit distribution zip archives to git (`dist/` is gitignored).
- Keep `js/version.js`, `docs/itch-release-copy.md`, and `CLAUDE.md` synchronized on every version bump.
