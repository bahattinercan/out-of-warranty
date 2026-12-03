/* Unit tests for js/net/adapter.js using minimal mock Game and NetSession objects.
 * Run: node tests/net-adapter.js
 */
const assert = require("assert");
const { createHarness } = require("./harness.js");

const { G } = createHarness({
  upto: "net/adapter.js",
  filename: "net-adapter-bundle.js",
});

let pass = 0;
let fail = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    pass++;
    console.log(`✓ ${name}`);
  } catch (err) {
    fail++;
    failures.push(`${name}: ${err.message}`);
    console.log(`✗ ${name}\n  ${err.message}`);
  }
}

function makeMockGame(overrides = {}) {
  const fired = [];
  const notices = [];
  const adoptedSizes = [];
  const coreSteps = [];
  const game = {
    turn: 0,
    turnId: 1,
    input: { left: false, right: false, charging: false, power: 0, mouseX: 0, mouseY: 0 },
    players: [
      {
        alive: true,
        weapon: 0,
        aim: 0,
        control: "human",
        skillKind: "heal",
        hasAmmo: (wi) => wi === 0 || wi === 1,
        jump: () => true,
      },
      {
        alive: true,
        weapon: 0,
        aim: 0,
        control: "human",
        skillKind: "radial",
        hasAmmo: () => true,
        jump: () => false,
      },
    ],
    bot: { phase: "idle", beginCalls: 0, begin() { this.beginCalls++; } },
    terrain: { w: 960, h: 540, changes: [], mask: new Uint8Array(960 * 540) },
    online: null,
    _applyModuleCalls: 0,
    _applyModule() { this._applyModuleCalls++; },
    fire(power) { fired.push(power); },
    updateCore(dt) { coreSteps.push(dt); },
    adoptTerrainSize(w, h) { adoptedSizes.push([w, h]); this.terrain.w = w; this.terrain.h = h; },
    onlineNotice(reason) { notices.push(reason); },
    _fired: fired,
    _notices: notices,
    _adoptedSizes: adoptedSizes,
    _coreSteps: coreSteps,
  };
  return Object.assign(game, overrides);
}

function makeMockSession(role = "host") {
  const sentTerrain = [];
  let loadedCalls = 0;
  return {
    role,
    turnId: 3,
    rules: null,
    loadedCalls: () => loadedCalls,
    sentTerrain,
    sendLoaded() { loadedCalls++; },
    sendTerrainChanges(recs) { sentTerrain.push(recs); },
  };
}

test("netWeaponIndex resolves known weapon IDs and returns -1 for unknown IDs", () => {
  assert.strictEqual(G.netWeaponIndex(G.WEAPONS[0].id), 0);
  assert.strictEqual(G.netWeaponIndex(G.WEAPONS[1].id), 1);
  assert.strictEqual(G.netWeaponIndex("unknown_weapon_id"), -1);
  assert.strictEqual(G.netWeaponIndex(null), -1);
  assert.strictEqual(G.netWeaponIndex(undefined), -1);
});

test("netGameRules.isActiveTurn and activePlayer enforce turn and alive status", () => {
  const game = makeMockGame();
  const rules = G.netGameRules(game);
  assert.strictEqual(rules.activePlayer(), 0);
  assert.strictEqual(rules.isActiveTurn(0), true);
  assert.strictEqual(rules.isActiveTurn(1), false);
  game.players[0].alive = false;
  assert.strictEqual(rules.isActiveTurn(0), false);
});

test("netGameRules.setInput and clearInput update active turn and ignore out-of-turn", () => {
  const game = makeMockGame();
  const rules = G.netGameRules(game);

  // Out-of-turn input must be ignored
  rules.setInput(1, { move: 1, aim: { x: 250, y: 120 } });
  assert.strictEqual(game.input.right, false);
  assert.strictEqual(game.input.mouseX, 0);

  // Active turn input updates state
  rules.setInput(0, { move: -1, aim: { x: 300, y: 180 } });
  assert.strictEqual(game.input.left, true);
  assert.strictEqual(game.input.right, false);
  assert.strictEqual(game.input.mouseX, 300);
  assert.strictEqual(game.input.mouseY, 180);

  // Non-finite aim is ignored
  rules.setInput(0, { aim: { x: NaN, y: Infinity } });
  assert.strictEqual(game.input.mouseX, 300);

  // Out-of-turn clearInput must not clear active player's input
  game.input.charging = true;
  game.input.power = 0.7;
  rules.clearInput(1);
  assert.strictEqual(game.input.left, true);
  assert.strictEqual(game.input.charging, true);

  // Active turn clearInput resets controls
  rules.clearInput(0);
  assert.strictEqual(game.input.left, false);
  assert.strictEqual(game.input.charging, false);
  assert.strictEqual(game.input.power, 0);
});

function same(actual, expected) {
  assert.deepStrictEqual(JSON.parse(JSON.stringify(actual)), JSON.parse(JSON.stringify(expected)));
}

test("netGameRules.applyCommand handles CHARGE, CANCEL, RELEASE, WEAPON, MOVE, JUMP, MODULE", () => {
  const game = makeMockGame();
  const rules = G.netGameRules(game);

  same(rules.applyCommand(0, { kind: G.NET_CMD.CHARGE }), { ok: true, consumesShot: false });
  assert.strictEqual(game.input.charging, true);

  same(rules.applyCommand(0, { kind: G.NET_CMD.CANCEL }), { ok: true, consumesShot: false });
  assert.strictEqual(game.input.charging, false);
  assert.strictEqual(game.input.power, 0);

  const w1 = G.WEAPONS[1].id;
  same(rules.applyCommand(0, { kind: G.NET_CMD.WEAPON, weaponId: w1 }), { ok: true, consumesShot: false });
  assert.strictEqual(game.players[0].weapon, 1);

  same(rules.applyCommand(0, { kind: G.NET_CMD.MOVE, dir: 1 }), { ok: true, consumesShot: false });
  assert.strictEqual(game.input.right, true);

  same(rules.applyCommand(0, { kind: G.NET_CMD.JUMP }), { ok: true, consumesShot: false });
  same(rules.applyCommand(1, { kind: G.NET_CMD.JUMP }), { ok: false, consumesShot: false });

  same(rules.applyCommand(0, { kind: G.NET_CMD.MODULE }), { ok: true, consumesShot: false });
  assert.strictEqual(game._applyModuleCalls, 1);

  const w0 = G.WEAPONS[0].id;
  const rel = rules.applyCommand(0, { kind: G.NET_CMD.RELEASE, weaponId: w0, angle: -0.5, power: 0.85 });
  same(rel, { ok: true, consumesShot: true });
  assert.strictEqual(game.players[0].weapon, 0);
  assert.strictEqual(game.players[0].aim, -0.5);
  same(game._fired, [0.85]);
});

test("netGameRules.applyCommand rejects unknown weaponId, no ammo, missing player, and unknown command", () => {
  const game = makeMockGame();
  const rules = G.netGameRules(game);

  same(rules.applyCommand(99, { kind: G.NET_CMD.CHARGE }), { ok: false, reason: "NO_PLAYER" });
  same(
    rules.applyCommand(0, { kind: G.NET_CMD.RELEASE, weaponId: "invalid_weapon", angle: 0, power: 0.5 }),
    { ok: false, reason: "BAD_WEAPON" }
  );
  same(
    rules.applyCommand(0, { kind: G.NET_CMD.WEAPON, weaponId: "invalid_weapon" }),
    { ok: false, reason: "BAD_WEAPON" }
  );
  const w2 = G.WEAPONS[2].id;
  same(
    rules.applyCommand(0, { kind: G.NET_CMD.RELEASE, weaponId: w2, angle: 0, power: 0.5 }),
    { ok: false, reason: "NO_AMMO" }
  );
  same(
    rules.applyCommand(0, { kind: G.NET_CMD.WEAPON, weaponId: w2 }),
    { ok: false, reason: "NO_AMMO" }
  );
  same(rules.applyCommand(0, { kind: "NO_SUCH_CMD" }), { ok: false, reason: "UNKNOWN_COMMAND" });
  assert.strictEqual(game._fired.length, 0);

  // Out-of-turn MOVE command must not mutate active turn input
  rules.applyCommand(1, { kind: G.NET_CMD.MOVE, dir: 1 });
  assert.strictEqual(game.input.right, false);
});

test("netGameRules.setBot, step, applyTerrainMask, applyState, and onAck", () => {
  const game = makeMockGame();
  const session = makeMockSession("guest");
  const rules = G.netGameRules(game, { session });

  rules.setBot(1, true);
  assert.strictEqual(game.players[1].control, "bot");
  assert.strictEqual(game.bot.beginCalls, 1);
  rules.setBot(1, false);
  assert.strictEqual(game.players[1].control, "human");

  rules.step(50);
  same(game._coreSteps, [0.05]);

  rules.applyTerrainMask({ w: 800, h: 540, rle: [800 * 540, 0] });
  same(game._adoptedSizes, [[800, 540]]);

  rules.applyState({ turn: 0, state: "AIMING", turnTimer: 20, wind: 0, players: [] });
  assert.strictEqual(game.turnId, 3);
  assert.strictEqual(session.loadedCalls(), 1);
  rules.applyState({ turn: 0, state: "AIMING", turnTimer: 20, wind: 0, players: [] });
  assert.strictEqual(session.loadedCalls(), 1);

  game.online = { acks: [] };
  rules.onAck("s1-1", { ok: false, reason: "OUT_OF_TURN" });
  assert.strictEqual(game.online.acks.length, 1);
  same(game._notices, ["OUT_OF_TURN"]);
});

test("netAttachOnline wires context, terrain recording, and command IDs", () => {
  const hostGame = makeMockGame();
  const hostSession = makeMockSession("host");
  const hostCtx = G.netAttachOnline(hostGame, hostSession);
  assert.strictEqual(hostCtx.role, "host");
  assert.strictEqual(hostGame.onlineGuest, false);
  assert.strictEqual(hostGame.terrain.recordChanges, true);
  assert.strictEqual(hostCtx.nextSeq(), 1);
  assert.strictEqual(hostCtx.nextCommandId(), "s0-1");
  assert.ok(hostSession.rules);

  const guestGame = makeMockGame();
  const guestSession = makeMockSession("guest");
  const guestCtx = G.netAttachOnline(guestGame, guestSession);
  assert.strictEqual(guestCtx.role, "guest");
  assert.strictEqual(guestGame.onlineGuest, true);
  assert.strictEqual(guestGame.terrain.recordChanges, false);
});

test("netFlushTerrain drains terrain changes and sends serialized records", () => {
  const game = makeMockGame();
  const session = makeMockSession("host");

  assert.strictEqual(G.netFlushTerrain(game, session), 0);
  assert.strictEqual(session.sentTerrain.length, 0);

  game.terrain.changes.push({ x: 100.4, y: 200.6, r: 32.2 }, { x: 300, y: 400, r: 18 });
  const count = G.netFlushTerrain(game, session);
  assert.strictEqual(count, 2);
  assert.strictEqual(game.terrain.changes.length, 0);
  assert.strictEqual(session.sentTerrain.length, 1);
  assert.strictEqual(session.sentTerrain[0].length, 2);
  same(session.sentTerrain[0][0], G.netTerrainChange(100.4, 200.6, 32.2));
});

console.log(`Net adapter tests: ${pass}/${pass + fail} passed`);
if (fail) {
  console.log("Failures:\n  " + failures.join("\n  "));
  process.exit(1);
}
