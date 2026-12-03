/* Smoke test for js/main.js startup wiring in the Node vm sandbox.
 * Run: node tests/main-smoke.js
 */
const assert = require("assert");
const { createHarness } = require("./harness.js");

let pass = 0;
let fail = 0;
const failures = [];

async function test(name, fn) {
  try {
    await fn();
    pass++;
    console.log(`✓ ${name}`);
  } catch (err) {
    fail++;
    failures.push(`${name}: ${err.message}`);
    console.log(`✗ ${name}\n  ${err.message}`);
  }
}

(async () => {
  const { G, dom } = createHarness({
    includeMain: true,
    filename: "main-smoke-bundle.js",
  });

  let portalInitCalls = 0;
  const origPortalInit = G.PORTAL.init.bind(G.PORTAL);
  G.PORTAL.init = function wrappedPortalInit() {
    portalInitCalls++;
    return origPortalInit();
  };

  let installedGame = null;
  const origDiagInstall = G.DIAG.install.bind(G.DIAG);
  G.DIAG.install = function wrappedDiagInstall(opts) {
    installedGame = opts && opts.game;
    return origDiagInstall(opts);
  };

  await test("js/main.js registers DOMContentLoaded listener", () => {
    const dcl = dom.window._listeners.get("DOMContentLoaded");
    assert.ok(dcl && dcl.size === 1, "expected one DOMContentLoaded listener");
  });

  await test("DOMContentLoaded constructs Game and invokes PORTAL.init()", async () => {
    dom.window.dispatchEvent({ type: "DOMContentLoaded" });
    await new Promise((resolve) => setImmediate(resolve));
    assert.ok(installedGame instanceof G.Game, "expected Game instance passed to DIAG.install");
    assert.strictEqual(portalInitCalls, 1, "expected PORTAL.init() to be called once");
  });

  await test("primary UI buttons and global listeners are registered", () => {
    const clickButtons = ["restart-btn", "quit-btn", "menu-btn", "workshop-btn", "fullscreen-btn", "mute-btn", "reward-ad-btn"];
    for (const id of clickButtons) {
      const listeners = dom.document.getElementById(id)._listeners.get("click");
      assert.ok(listeners && listeners.size >= 1, `missing click listener for #${id}`);
    }
    const volumeListeners = dom.document.getElementById("volume-slider")._listeners.get("input");
    assert.ok(volumeListeners && volumeListeners.size >= 1, "missing input listener for #volume-slider");
    const keyListeners = dom.window._listeners.get("keydown");
    assert.ok(keyListeners && keyListeners.size >= 1, "missing window keydown listener");
    const localeListeners = dom.document._listeners.get("localechange");
    assert.ok(localeListeners && localeListeners.size >= 1, "missing document localechange listener");
  });

  console.log(`Main smoke tests: ${pass}/${pass + fail} passed`);
  if (fail) {
    console.log("Failures:\n  " + failures.join("\n  "));
    process.exit(1);
  }
})();
