# Economy, Progression, Market & Equipment Audit (v0.6.3)

Scope read: `js/progression.js`, `js/profile.js`, `js/market.js`, `js/parts.js`, `js/weapons.js`, `js/characters.js`, `js/settings.js`, `js/game.js` (economy hooks), `docs/plans/gameplay/ammo-balance-plan.md`, `docs/plans/gameplay/difficulty-plan.md`, `CLAUDE.md`, and `tests/{progression,market,settings}.js` (all passed, exit 0).
Severity counts: 13 issues total — **P0: 1**, **P1: 4**, **P2: 7**, **P3: 1**.
Top 3 economy risks: (1) profile import in `js/settings.js` is broken by an undefined `sanitizeProfile` call, (2) permanent Scrap sinks (**136,785**) vastly exceed Lv1–20 progression income (~**22,175** by Lv20), and (3) shared parts (**140 Scrap** for +10%+15 HP across all 34 robots) + high consumable ammo prices (**30–108/round**) undercut single-robot upgrades and depot ammo use.
Derived baseline numbers (via Node `vm` against `js/*.js`): `START_SCRAP = 200`; typical Normal 1v1 win (`1 kill, 120 dmg, 1 direct, firstBlood`) = **125 Scrap / 150 XP** (base win **60 Scrap / 70 XP**, typical loss **35 Scrap / 45 XP**); first meaningful upgrade (`TIER_COSTS[0] = 60`, cheapest part **40**, cheapest ammo **30**, Tier-1 robot **450**).
Permanent sink breakdown: 32 paid robots = **94,050 Scrap**, 34×3×3 upgrades = **40,800 Scrap**, 24 unique parts = **1,935 Scrap**; total Lv1–20 `accountLevelUpBonus` = **7,550 Scrap**.

---

### ECONOMY-1: Fix broken profile import in settings modal
- Severity: P0
- Type: bug
- Evidence: `js/settings.js:402-403` guards import with `if (typeof sanitizeProfile === "function") { const clean = sanitizeProfile(parsed); ... }`, but `sanitizeProfile` does not exist anywhere in `js/`; `js/profile.js:197` defines `normalizeProfile`. Clicking `#st-import-btn` with valid JSON silently exits without saving or updating `importFeedback`.
- Why it matters: Players cannot restore exported backups in the Settings modal, risking permanent loss of Scrap, unlocked robots, parts, and ammo when switching browsers or devices.
- Proposed change:
  - Replace `sanitizeProfile(parsed)` with `normalizeProfile(parsed)` in `js/settings.js:402-403`.
  - Add an explicit `else` branch that renders `settings.profile.importError` if `normalizeProfile` or `saveProfile` is unavailable.
  - Add a Node test in `tests/settings.js` booting `profile.js` + `settings.js` to verify `#st-import-btn` persists imported Scrap and parts.
- Acceptance: `node tests/settings.js` passes a new import round-trip check verifying `localStorage.getItem("dokumhane9_profile")` updates on valid JSON input.
- Effort: S
- Labels: save-data, settings, bug

### ECONOMY-2: Rebalance robot unlock sinks against account progression income
- Severity: P1
- Type: imbalance
- Evidence: `js/progression.js:20-86` sets 32 paid robot prices totaling **94,050 Scrap** (5×450 + 9×1,500 + 9×3,200 + 9×5,500), plus **40,800 Scrap** for all robot upgrades (`34 × 1,200`) and **1,935 Scrap** for parts = **136,785 Scrap** total. Total `ACCOUNT_LEVELS` `bonusScrap` (Lv1–20) is **7,550 Scrap** (`8.0%` of robot cost). Reaching `MAX_ACCOUNT_XP = 17,500` at 150 XP / 125 Scrap per typical Normal 1v1 win (`calculateMatchReward`) takes ~**117 wins** and yields ~**22,175 Scrap** (`23.6%` of robot roster cost); unlocking all 32 robots requires ~**690** Normal 1v1 wins.
- Why it matters: Players hit max account level (Lv20) with less than a quarter of the roster affordable, turning late-game collection into an excessive grind.
- Proposed change:
  - Increase `ACCOUNT_LEVELS` `bonusScrap` milestones (or scale mid/late match Scrap rewards) so Lv1–20 naturally funds ~50–60% of the roster.
  - Review Tier-3 (**3,200**) and Tier-4 (**5,500**) robot prices in `ROBOT_PRICES` (`js/progression.js:66-85`) to narrow the 12× jump from Tier-1 (**450**).
- Acceptance: Simulated Lv1–20 progression (at Normal 1v1 win rate) yields enough Scrap to unlock all Tier 1–2 robots plus at least half of Tier 3–4, verified by a script check and `node tests/progression.js`.
- Effort: M
- Labels: economy, progression, balance

### ECONOMY-3: Lower consumable ammo prices relative to per-match scrap income
- Severity: P1
- Type: imbalance
- Evidence: `js/market.js:42-49` prices depot rounds at **30–108 Scrap** (e.g., `sticky` 55, `sniper` 60, `cluster` 78, `nuke` 84, `airstrike` 87, `megacluster` 108). Per `calculateMatchReward` (`js/progression.js:286-340`), a Normal 1v1 win yields **60 Scrap** base (**125 Scrap** typical with combat bonuses) and a typical loss yields **35 Scrap**. Firing 1 `nuke` + 1 `cluster` from depot costs **162 Scrap** (**130%** of a win, **463%** of a loss); `needs playtest: depot ammo purchase rate vs. match win rate`.
- Why it matters: Buying consumable ammo actively delays permanent upgrades (`TIER_COSTS[0] = 60`, parts `40–130`), incentivizing players to rely solely on infinite `bazooka` and free base `ammo`.
- Proposed change:
  - Reduce `AMMO_PRICE_K` (`0.8`) and `AMMO_PRICE_BASE` (`20`) in `js/market.js:33-36` (or sell multi-round packs) so 1–2 depot rounds cost ~20–35% of a Normal win.
  - Keep `AMMO_PRICES` synchronized with `ammoBasePrice(spec)` and update `tests/market.js` pricing invariants.
- Acceptance: `node tests/market.js` passes with calibrated `AMMO_PRICES` where firing 2 mid-tier depot rounds costs ≤40% of a 125-Scrap Normal 1v1 win.
- Effort: M
- Labels: economy, market, ammo

### ECONOMY-4: Differentiate shared parts power from per-robot workshop upgrades
- Severity: P1
- Type: imbalance
- Evidence: `js/parts.js:23-27, 73-88` and `js/profile.js:97-99` allow all 24 parts (**1,935 Scrap** total) to be equipped on all 34 robots simultaneously with no level gate. Equipping `takviyeli_govde` (**100 Scrap**, +10% HP) + `lehim_yamasi` (**40 Scrap**, +15 HP) = **140 Scrap** gives a 100 HP robot **125 HP** across all 34 robots at Lv1, outperforming per-robot Chassis T1+T3 (`60 + 220 = 280 Scrap`, Service Lv8 gate `1,750 XP`, **110 HP** on 1 robot).
- Why it matters: Per-robot workshop upgrades feel overpriced and heavily gated compared to universal parts, reducing the value of leveling individual robots.
- Proposed change:
  - Buff per-robot `TIER_COSTS` stat returns (`CHASSIS_HP_BONUS`, `CORE_WEAPON_BONUS`) or lower `TIER_COSTS` (`60/120/220`) / `TIER_LEVEL_GATES` (`2/5/8`) in `js/progression.js:111-152`.
  - Optionally gate the second sub-slot (`PARTS_PER_SLOT = 2`) behind robot Service Level 3–5 so workshop XP remains meaningful.
- Acceptance: `node tests/progression.js` and `node tests/market.js` pass with updated tier/slot curves where maxed per-robot upgrades are competitive with two mid-tier parts on a per-Scrap basis.
- Effort: M
- Labels: progression, parts, balance

### ECONOMY-5: Preserve corrupt localStorage payload instead of overwriting on next save
- Severity: P1
- Type: risk
- Evidence: `js/profile.js:260-281` returns `{ profile: defaultProfile(), storageOk: true, corrupt: true }` when `JSON.parse` fails on `PROFILE_KEY` (`dokumhane9_profile`), and the next `saveProfile` call overwrites `PROFILE_KEY` with the fresh `START_SCRAP = 200` profile.
- Why it matters: A single truncated write or manual edit silently wipes all player progression on the next match or purchase with zero recovery path. (Flagged as risk without altering the shipped v8 save-data format.)
- Proposed change:
  - Before returning `corrupt: true` in `loadProfile` (`js/profile.js:262-265`), copy the raw unparsed string to a separate backup key (e.g., `dokumhane9_profile_corrupt_bak`) if storage permits.
  - Surface a one-time UI warning when `loadProfile().corrupt` is true so players know their save failed to parse.
- Acceptance: `node tests/progression.js` verifies corrupt JSON triggers backup preservation without mutating the v8 profile schema.
- Effort: M
- Labels: save-data, risk, integrity

### ECONOMY-6: Unpack loadProfile() return object in settings profile summary
- Severity: P2
- Type: bug
- Evidence: `js/settings.js:189-193` reads `const p = loadProfile(); scrap = p ? (p.scrap || 0) : 0;`, whereas `loadProfile()` (`js/profile.js:250-266`) returns `{ profile, storageOk }` rather than the profile object directly.
- Why it matters: Whenever `_gameInstance` or `_gameInstance.profile` is unset, the Settings Profile tab displays `0 Hurda` and `0 Parça` regardless of actual saved progress.
- Proposed change:
  - Read `const loaded = loadProfile(); const p = loaded && loaded.profile;` in `js/settings.js:190`.
  - Add a unit check in `tests/settings.js` verifying `syncUI()` renders non-zero Scrap/Parts from `loadProfile()`.
- Acceptance: `node tests/settings.js` passes with `syncProfileSummary` reading `loaded.profile.scrap` and `loaded.profile.parts.length`.
- Effort: S
- Labels: settings, save-data, bug

### ECONOMY-7: Enforce upper bound on opponentCount in calculateMatchReward
- Severity: P2
- Type: bug
- Evidence: `js/progression.js:290-301, 328-329` computes `opponentMult = 1 + 0.20 * (opponents - 1)` with no upper clamp and applies `REWARD_CAP` (`150/180`) only when `!o.combat`; passing `combat: {}` raises the cap to `COMBAT_REWARD_CAP` (`450/500`), allowing `expert` + `opponentCount: 5` to yield `Math.round(60 * 1.5 * 1.8) = 162` base Scrap.
- Why it matters: Unbounded `opponentCount` and the `combat: {}` cap switch create inconsistent base reward ceilings across callers.
- Proposed change:
  - Clamp `baseScrap` and `baseXp` to `REWARD_CAP` before adding `combatScrap` / `combatXp`, or clamp `opponents` to the supported match max (`5`).
  - Add a boundary test in `tests/progression.js` for `combat: {}` and `opponentCount > 3`.
- Acceptance: `node tests/progression.js` passes with `baseScrap <= REWARD_CAP.scrap` regardless of whether `combat` is omitted or `{}`.
- Effort: S
- Labels: progression, reward, bug

### ECONOMY-8: Adjust zero-damage utility ammo price overrides below grenade
- Severity: P2
- Type: imbalance
- Evidence: `js/market.js:44, 62-65` and `js/weapons.js:298-301`: `weaponPowerScore` returns `0` for `teleportball` and `hook` (`damage: 0`), so `ammoBasePrice` yields `AMMO_PRICE_MIN = 30`, yet `AMMO_PRICES` overrides `teleportball` to **40** and `hook` to **35**—17–33% more expensive than `grenade` (**30 Scrap**, 40 damage, radius 46).
- Why it matters: Non-damaging mobility tools are priced higher than a 40-damage explosive, discouraging tactical positioning purchases.
- Proposed change:
  - Set `teleportball` and `hook` to `30` (matching `AMMO_PRICE_MIN`) or lower `AMMO_PRICE_MIN` to `20–25` for utility rounds in `js/market.js:35, 44`.
  - Update `tests/market.js` price assertions accordingly.
- Acceptance: `node tests/market.js` passes with utility ammo priced at or below the cheapest damaging round (`grenade`).
- Effort: S
- Labels: market, ammo, balance

### ECONOMY-9: Add confirmation or sell-back guard for 50x bulk ammo purchases
- Severity: P2
- Type: risk
- Evidence: `js/market.js:26-28, 146-160` sets `AMMO_DEPOT_CAP = 999` and `AMMO_BULK_QTY_BIG = 50`, while `weapons.js:69-272` caps in-match depot loading (`battleMax - ammo`) at **1–3 rounds/match**. A single Ctrl/Alt+click on `megacluster` (**108 Scrap**) spends **5,400 Scrap** (50 matches of capacity) with no undo or `sellAmmo` refund.
- Why it matters: An accidental modifier-click can drain a player's entire Scrap reserve into dead depot stock that takes dozens of matches to spend.
- Proposed change:
  - Add a confirmation step for purchases exceeding e.g. 500 Scrap or 10× `battleMax`, or cap `AMMO_DEPOT_CAP` closer to practical multi-match reserves (e.g. `50–100`).
  - Alternatively, expose a partial-refund `sellAmmo` entrypoint in `js/market.js` (e.g. 50–75% Scrap return).
- Acceptance: `node tests/market.js` verifies either depot cap/refund behavior or bulk-buy guard without breaking v4+ depot sanitization.
- Effort: S
- Labels: market, ammo, risk

### ECONOMY-10: Warn before buying or equipping parts that exceed hard stat caps
- Severity: P2
- Type: imbalance
- Evidence: `js/progression.js:127, 140-146, 492-514, 550-576`: Hard caps (`ARMOR_CAP = 0.40`, `PART_MOVE_SPEED_MAX = 0.20`, `MODULE_MIN_COOLDOWN = 2`, `PART_HP_PCT_MAX = 0.15`) silently discard excess stats when stacking `PARTS_PER_SLOT = 2` parts or upgrades (e.g., `turbo_palet` +10% + `cift_turbo` +16% = +26% clamped to +20%, wasting ~49 Scrap; `ayi` 0.30 armor + Chassis T2 +0.02 + `cift_kat_plaka` +0.09 + `kompozit_plaka` +0.06 = 0.47 clamped to 0.40; 3-turn skill robots with Module T2 + cooldown parts show `Modül cooldown 2 → 2 tur`).
- Why it matters: Players can spend 90–220 Scrap on parts or 120 Scrap on Module Tier 2 and receive zero marginal stat gain.
- Proposed change:
  - Surface a cap-reached indicator in `partEffectText` and `upgradeEffectText` (`js/progression.js:558-624`) when `before` and `after` values are identical.
  - Block or warn on `purchaseUpgrade` / Market card UI when a stat is already at its hard cap.
- Acceptance: `node tests/progression.js` verifies `upgradeEffectText` and `partEffectText` emit a cap warning when a stat gain clamps to zero.
- Effort: S
- Labels: parts, progression, balance

### ECONOMY-11: Align Tier-4 robot Scrap prices with Lv13-20 XP earning window
- Severity: P2
- Type: imbalance
- Evidence: `js/progression.js:33-40, 77-85`: Tier-4 robots unlock across Account Lv13 (`6,800 XP`) to Lv20 (`17,500 XP`), with 9 robots costing **5,500 Scrap** each (**49,500 Scrap** total). Across that **10,700 XP** span, Normal 1v1 wins (125 Scrap / 150 XP = `0.833` Scrap/XP) earn ~**8,917** match Scrap + **4,050** level-up bonuses = ~**12,967 Scrap**, funding only **2.36** of 9 Tier-4 robots.
- Why it matters: Account level gates unlock 9 Tier-4 robots far faster than the player can earn Scrap to buy them, making late-game level-ups feel unrewarding.
- Proposed change:
  - Reduce Tier-4 `ROBOT_PRICES` from **5,500** to ~**2,500–3,200 Scrap**, or increase Lv13–20 `bonusScrap` in `ACCOUNT_LEVELS` (`js/progression.js:33-40`).
  - Re-run `node tests/progression.js` to confirm level gates and prices remain monotonic.
- Acceptance: Earning 10,700 XP from Lv13 to Lv20 (plus level bonuses) funds at least 5 of the 9 Tier-4 robots without extra grinding.
- Effort: M
- Labels: progression, economy, balance

### ECONOMY-12: Smooth Service XP onboarding for newly unlocked late-game robots
- Severity: P2
- Type: imbalance
- Evidence: `js/profile.js:327-328` and `js/progression.js:89-112`: Every newly unlocked robot starts at `xp: 0` (Service Lv1) and requires **1,750 XP** (~12 Normal 1v1 wins at 150 XP) to reach Service Lv8 (`TIER_LEVEL_GATES[2] = 8`) for Tier III upgrades.
- Why it matters: Spending **3,200–5,500 Scrap** on a Tier 3–4 robot gives a Lv1 chassis that lags behind an already-leveled starter (`kopek` / `tavsan`) for ~12+ matches, discouraging roster experimentation.
- Proposed change:
  - Grant newly unlocked Tier 2/3/4 robots starting Service XP (e.g. Lv2/Lv3/Lv5) or tie `TIER_LEVEL_GATES` partially to `accountXp`.
  - Keep `MAX_SERVICE_XP = 2,700` unchanged for `normalizeProfile` compatibility.
- Acceptance: `node tests/progression.js` passes with late-tier unlocked robots able to access Tier I–II upgrades within 0–3 matches.
- Effort: M
- Labels: progression, balance, ux

### ECONOMY-13: Replace floor(damageDealt / 100) step bonus with linear scaling
- Severity: P3
- Type: imbalance
- Evidence: `js/progression.js:317, 323` awards `Math.floor(damageDealt / 100) * 15` Scrap and `* 20` XP. In 1v1 matches where opponent HP (`js/characters.js:15-54`) is **70–160**, dealing **99** damage grants **0** bonus while **100** damage grants **15 Scrap / 20 XP**.
- Why it matters: Light-chassis 1v1 victories (e.g., vs. `yarasa` 70 HP or `tavsan` 80 HP) frequently miss the 100-damage threshold and receive zero damage bonus.
- Proposed change:
  - Replace `Math.floor(damageDealt / 100) * 15` with `Math.round(damageDealt * 0.15)` (and `Math.round(damageDealt * 0.20)` for XP) or lower the step to 50 damage.
  - Update `tests/progression.js` combat reward assertions.
- Acceptance: `node tests/progression.js` passes and 80-damage 1v1 matches award proportional damage Scrap/XP instead of 0.
- Effort: S
- Labels: progression, reward, balance
