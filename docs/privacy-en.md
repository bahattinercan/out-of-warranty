# Privacy & Data

Out of Warranty does not create an account or a server profile. Game progress and preferences are stored in the browser you use to play the game.

## Data stored on the device

The following records are kept in browser `localStorage` and remain in the browser profile until you clear site data or reset progress:

- `nwo_settings`: graphics and gameplay preferences (`damagePopups`, `hitMarkers`, `aimGuide`, `showFps`).
- `nwo_locale`: selected interface language.
- `dokumhane9_profile`: player profile record (progress, scrap, inventory, upgrades, and purchases).
- `dokumhane9_profile_corrupt_bak`: raw backup written if a stored `dokumhane9_profile` record fails JSON parsing.
- `nwo_muted` and `nwo_volume`: sound-effects mute state and volume level.
- `nwo_music_muted` and `nwo_music_volume`: music mute state and volume level.

The following record is kept in browser `sessionStorage` and is cleared when the browser tab closes:

- `nwo_seat_<code>`: temporary reconnect seat token for an online lobby room code (`<code>`), used so refreshing the tab can reclaim the same seat.

Feedback reports and attached images stay in memory while the feedback dialog is open. They are not written to `localStorage` or `sessionStorage`.

This data is tied to the browser profile; it is not synchronized across devices.

## Data leaving the device

- When joining an online lobby, PeerJS 1.5.4 is loaded lazily from `https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js` for signalling. Room connection metadata passes through the PeerJS infrastructure to establish matchmaking, and match traffic is transmitted peer-to-peer via WebRTC.
- During WebRTC ICE negotiation for online matches, the player's IP address is sent to Google STUN servers (`stun:stun.l.google.com:19302` and `stun:stun1.l.google.com:19302`) to discover public network addresses for peer-to-peer connection establishment.
- When the game is launched with the `?portal=crazygames` or `?portal=poki` parameter, the corresponding platform SDK is loaded (`https://sdk.crazygames.com/crazygames-sdk-v3.js` or `https://game-cdn.poki.com/scripts/v2/poki-sdk.js`). The SDK operates for that platform's game lifecycle, reward, and ad services.
- Feedback and diagnostic reports are not submitted automatically. Copying a report to the clipboard or downloading it as a file requires an explicit player action.
- When a player copies or downloads a diagnostic report, `DIAG.snapshot()` includes the following fields: `diag` (diagnostic format version), `version`, `channel`, `at` (ISO timestamp), `uptimeSec`, `fps`, `locale`, `state`, `mode`, `players`, `turn`, `online` (`role`, `seat`, `phase`, `seats`), `portal` (`provider`, `active`, `environment`), `storageOk`, `profile` (`scrap`, `robots` count), `viewport` (`w`, `h`, `dpr`), `ua` (`navigator.userAgent`, truncated to 200 characters), and `errors` (up to the last 10 recorded errors).
- Outside of these features, the game does not transmit data. No third-party fonts or other CDNs are used.

## What is not collected

The game does not collect accounts, analytics, or telemetry. A feedback or diagnostic report is prepared only on request and is copied or downloaded only when the player chooses that action.

## Deleting data

You can delete local progress using the **Settings > Profile & Data > Reset All Progress** option in the game. Clearing site data in your browser settings will also remove all stored records.

## Portal and Steam publication

For portal or Steam releases, this document must be provided as a publicly accessible, hosted privacy URL. If ad-serving SDKs are used, the use of the relevant ad SDK must be disclosed on the store/portal page and in applicable platform submission forms.
