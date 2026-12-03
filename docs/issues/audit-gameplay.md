Scope: Read `CLAUDE.md` Architecture, Data-Driven Design & Extension Points, Known Caveats & Operational Rules, along with the requested gameplay/HUD files.
Issue counts: P0 0 · P1 1 · P2 6 · P3 3 · total 10.
Top 3 risks: `surfaceBelow` bounds overflow; simulation time loss on RAF delay; bots ignoring special weapons and cluster effects.
Evidence commands/outputs: `rg -n 'surfaceBelow\(x, fromY\)|Math.max\(0, fromY' js/terrain.js` → `js/terrain.js:443,445`; `Get-Content` source sections; static analysis only.
Initial working tree state: `js/game.js`, `js/i18n.js`, `tests/run.js` were already modified; this audit did not edit them.

### GAMEPLAY-1: Bounds-check `surfaceBelow` column index
- Severity: P1
- Type: bug
- Evidence: `js/terrain.js:443-447` reads `solid[y * w + x]` without a range check for the integer-converted `x`; an out-of-range `x` can index into an adjacent row's cell in the typed array.
- Why it matters: Physics and hazard placement code calling at the world edge can find the wrong surface and misposition an entity or effect.
- Proposed change:
  - Validate `x` against the `0..w-1` range and return an explicit result for an out-of-bounds column.
  - Add boundary tests for edge columns and the `x=-1`, `x=w` cases.
- Acceptance: Edge tests for `surfaceBelow` pass and an invalid column never returns ground from another row.
- Effort: S
- Labels: gameplay, terrain, physics

### GAMEPLAY-2: Implement `multipleTargets` option in difficulty settings
- Severity: P2
- Type: tech-debt
- Evidence: `js/ai.js:74,96` defines `multipleTargets: true` in hard/expert settings; `aiScoreParams` (`js/ai.js:210-218`) does not forward this field, and the shot target bonus is tied to the first living target inside `aiSelectWeapon` (`js/ai.js:398-438`).
- Why it matters: A behavior flag visible in the difficulty table does not alter the decision logic; the bot's target prioritization in multi-player matches remains more uniform than expected.
- Proposed change:
  - Explicitly use the `multipleTargets` setting in target selection and shot scoring.
  - Add multi-living-target scenarios with the setting disabled and enabled.
- Acceptance: In test scenarios for `multipleTargets` false/true, the bot's target score and selection differ in a defined manner.
- Effort: M
- Labels: ai, gameplay, difficulty

### GAMEPLAY-3: Validate saved settings against schema and surface write errors
- Severity: P2
- Type: risk
- Evidence: `js/settings.js:28-46` copies the loaded JSON object into settings without type/key validation; `saveSettings` swallows write errors with an empty `catch`.
- Why it matters: Corrupt or stale storage data can cause incorrect behavior in boolean preferences, and when writing is blocked the user cannot tell that their settings are not persisted.
- Proposed change:
  - Load only known setting keys with expected types; fall back to defaults for invalid values.
  - Use the existing settings error notification pattern when storage writing fails.
- Acceptance: Malformed-type samples fall back to safe defaults and write errors reach the user via the existing status notification.
- Effort: M
- Labels: settings, persistence, reliability

### GAMEPLAY-4: Include cluster sub-projectiles in bot shot scoring
- Severity: P2
- Type: bug
- Evidence: `js/ai.js:287-320` scores a candidate simulation `Projectile` outcome with a single `aiEvaluateExplosion` call; `js/game.js:4610-4619` also spawns sub-projectiles on actual cluster detonation.
- Why it matters: Because the bot cannot see the cluster weapon's additional blast damage and area spread during search, it can misrank those weapons and firing angles.
- Proposed change:
  - Add cluster sub-projectile movement and collision resolution to the dry simulation.
  - Use the same cluster spawn parameters for both actual firing and AI prediction.
- Acceptance: In a fixed cluster scenario, the target damage predicted by the AI equals the damage from actual resolution.
- Effort: M
- Labels: gameplay, ai, weapons

### GAMEPLAY-5: Process accumulated simulation time on RAF delay
- Severity: P2
- Type: bug
- Evidence: `js/game.js:7190-7210` calls only a single `update(1 / FPS)` on a delayed frame; the `elapsed` value is not carried over to the next simulation step.
- Why it matters: After a tab is suspended or the frame rate drops, movement, fuse, and turn timers advance slowly relative to actual elapsed time.
- Proposed change:
  - Use an accumulator that splits elapsed time into bounded fixed steps.
  - Explicitly define the maximum accumulated time to apply on long pauses.
- Acceptance: After a controlled RAF delay, the simulation step count follows the defined accumulator policy and remains independent of the render frame rate.
- Effort: M
- Labels: gameplay, physics, timing

### GAMEPLAY-6: Add special weapon behaviors to bot evaluation
- Severity: P2
- Type: missing-feature
- Evidence: `js/ai.js:398-408` `aiSelectWeapon` explicitly excludes the `airstrike`, `mine`, `teleportball`, and `hook` IDs from weapon candidates.
- Why it matters: Bots can never select these weapons in their loadout under any circumstances; the equipment variety available to the player is not reflected in opponent behavior.
- Proposed change:
  - Define range/effect-oriented candidate evaluation behavior for each special weapon.
  - Add bot decision checks that use the same weapon effect as actual `Game.fire` resolution.
- Acceptance: In at least one scenario suited to each special weapon, the bot selects the weapon and applies the expected gameplay effect.
- Effort: L
- Labels: gameplay, ai, weapons

### GAMEPLAY-7: Reduce repeated full-column scans in surface lookups
- Severity: P2
- Type: tech-debt
- Evidence: `js/terrain.js:443-448` `surfaceBelow` scans pixel by pixel from the starting y to the bottom of the map; the same method is called repeatedly across movement and position candidates in `js/entity.js:212,273,304` and `js/ai.js:551-665`.
- Why it matters: As bot search and movement repeatedly scan the same columns, work scales with pixel map height and can consume the per-frame CPU budget.
- Proposed change:
  - Use a benchmarked column-surface index with defined invalidation rules or an equivalent acceleration for surface queries.
  - Update affected indices after terrain destruction and add a benchmark.
- Acceptance: On the same fixed movement/AI query set, a before-and-after measurement shows reduced surface query time while preserving accuracy.
- Effort: L
- Labels: performance, terrain, ai

### GAMEPLAY-8: Bind RAF callback once in game lifecycle
- Severity: P3
- Type: tech-debt
- Evidence: `js/game.js:170` and `js/game.js:7191` create a new callback on every frame via `this.loop.bind(this)`.
- Why it matters: Allocates unnecessary function objects for as long as the game stays open and makes tracing the main loop harder.
- Proposed change:
  - Store the bound `loop` callback once in the constructor or at the initialization point.
  - Schedule only the stored callback across start and restart flows.
- Acceptance: Consecutive RAF registrations while the game is open use the same callback reference.
- Effort: S
- Labels: performance, lifecycle, tech-debt

### GAMEPLAY-9: Measure dropped effects at the VFX capacity limit
- Severity: P3
- Type: risk
- Evidence: `js/vfx.js:2,21-23` silently drops the oldest effect in the list with `shift()` when a new effect hits capacity.
- Why it matters: Visual feedback can silently disappear during heavy explosions or skill moments; there is no visibility into whether the effect limit fits actual gameplay load.
- Proposed change:
  - Add a capacity overflow counter to the diagnostics snapshot.
  - Measure limits under representative heavy combat load and adjust per type if needed.
- Acceptance: Capacity overflow metrics are reported and heavy-combat measurements show why the chosen limits are sufficient.
- Effort: S
- Labels: vfx, diagnostics, performance

### GAMEPLAY-10: Wire `renderMode` rig rendering to an accessible option
- Severity: P3
- Type: tech-debt
- Evidence: `js/robots.js:1395-1401` hardcodes `renderMode` to `vector`; as a result, the `rig` branch in the same block and the subsequent `sheet` path cannot be selected.
- Why it matters: The alternative rig/spritesheet rendering code and `js/robot-rig-runtime.js` create maintenance and comparison surface, yet current gameplay never exercises those paths.
- Proposed change:
  - Wire the render mode to a build-free development/experimental option, or remove unreachable alternative paths.
  - Preserve `file://`-compatible fallback behavior for every supported mode.
- Acceptance: Supported render modes can be explicitly selected, and robot rendering plus fallback checks pass for the selected mode.
- Effort: M
- Labels: rendering, tech-debt, file-url
