/* Çevrimiçi testlerin ortak ortamı (F4) — oyunu Node `vm` içinde bütün olarak
 * yükler ve DOM'u sahte bir nesneyle karşılar.
 *
 * Neden ortak dosya: `Game` yalnız metot GÖVDELERİNDE DOM'a dokunur, bu yüzden
 * gerçek `Game` örnekleri (host + N misafir) tarayıcısız çalıştırılabilir.
 * Sahte DOM hiçbir piksel üretmez; görsel doğrulama headless Chrome sondalarıyla
 * yapılır (`_online_probe.html`, `_robot_picker_probe.html`).
 *
 * Kullananlar: `tests/net-multi.js` (6 koltuk), `tests/net-reconnect.js`
 * (kopma / bot devralma / yeniden bağlanma).
 */
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const JS_DIR = path.join(__dirname, "..", "js");
const FILES = ["i18n.js", "version.js", "portal.js", "diagnostics.js", "audio.js", "settings.js", "feedback.js", "characters.js", "progression.js", "profile.js", "parts.js",
  "market.js", "assets-manifest.js", "assets.js", "maps.js", "skills.js", "skill-fx.js", "robot-animation-manifest.js", "robot-rig-runtime.js", "rigs/kopek.js", "robots.js", "terrain.js", "weapons.js",
  "entity.js", "projectile.js", "vfx.js", "ai.js", "net/protocol.js", "net/transport.js", "net/state.js",
  "net/session.js", "net/adapter.js", "online-lobby.js", "game.js", "mobile.js"];

const DEFAULT_EXPORTS = [
  "Game", "Entity", "Projectile", "Terrain", "MobileControls", "MOBILE", "OnlineLobby",
  "CHARACTERS", "MAPS", "BIOMES", "getMapById", "WEAPONS", "weaponById", "projectileSpecById",
  "resolveRobotBuild", "defaultRobotProgress", "SFX", "PORTAL", "Portal", "PORTAL_PROVIDER",
  "GameSettings", "GameFeedback", "DIAG", "showOverlay", "hideOverlay", "renderOverlayReward",
  "NET_MSG", "NET_CMD", "NET_PHASE", "NET_MAX_SEATS", "NET_MIN_SEATS", "NET_GRACE_MS",
  "NET_PROTOCOL_VERSION", "NET_TRANSPORT_STATUS", "NET_STATE_VERSION",
  "NET_STATE_INTERVAL_MS", "NET_INPUT_INTERVAL_MS",
  "NetSession", "LoopbackTransport", "LoopbackHub", "PeerJsTransport",
  "netRoomCode", "netFormatRoomCode", "netValidateEnvelope",
  "netHashText", "netHashMask", "netEncodeMask", "netDecodeMask", "netHeightsFromMask",
  "netCaptureTerrain", "netApplyTerrain", "netTerrainChange", "netApplyTerrainChanges",
  "netCaptureState", "netApplyState", "netSnapshotHash",
  "netRebuildProjectiles", "netRebuildMines", "netRebuildSkillFx",
  "netWeaponIndex", "netGameRules", "netAttachOnline", "netFlushTerrain",
];

// ── Sahte DOM ──────────────────────────────────────────────────────────────
function stubCtx() {
  const base = {
    canvas: null,
    measureText: () => ({ width: 24 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createPattern: () => null,
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
  };
  return new Proxy(base, {
    get(t, k) { return k in t ? t[k] : () => undefined; },
    set(t, k, v) { t[k] = v; return true; },
  });
}
function attachEvents(target) {
  const listeners = new Map();
  target._listeners = listeners;
  target.addEventListener = (type, fn) => {
    if (typeof fn !== "function") return;
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(fn);
  };
  target.removeEventListener = (type, fn) => {
    const set = listeners.get(type);
    if (set) set.delete(fn);
  };
  target.dispatchEvent = (event) => {
    const ev = typeof event === "string" ? { type: event } : (event || {});
    if (!ev.target) ev.target = target;
    const set = listeners.get(ev.type);
    if (set) {
      for (const fn of [...set]) fn.call(target, ev);
    }
    return true;
  };
  return target;
}

function fakeElement(id) {
  const el = {
    id: id || "", textContent: "", title: "", value: "100", scrollLeft: 0, _html: "",
    get innerHTML() { return this._html; },
    set innerHTML(v) { this._html = String(v); this.children.length = 0; },
    dataset: {}, style: { setProperty() {}, bottom: "", removeProperty() {} },
    classList: {
      _s: new Set(),
      add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
      toggle(c, on) {
        if (on === undefined) { this._s.has(c) ? this._s.delete(c) : this._s.add(c); }
        else if (on) this._s.add(c); else this._s.delete(c);
      },
      contains(c) { return this._s.has(c); },
    },
    offsetHeight: 108, offsetLeft: 0, offsetWidth: 90, clientWidth: 960, clientHeight: 540,
    setAttribute() {}, getAttribute() { return null; }, removeAttribute() {},
    blur() {}, focus() {},
    // `updateHud` listeyi children üzerinden yönetir: sahte düğüm gerçek bir
    // çocuk dizisi taşımalı.
    children: [],
    appendChild(c) { this.children.push(c); return c; },
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); return c; },
    insertBefore(c) { this.children.unshift(c); return c; },
    replaceChildren() { this.children.length = 0; },
    get firstChild() { return this.children[0] || null; },
    get lastChild() { return this.children[this.children.length - 1] || null; },
    querySelector() { return null; }, querySelectorAll() { return this.children.slice(); },
    getBoundingClientRect() { return { left: 0, top: 0, width: 960, height: 540, right: 960, bottom: 540 }; },
    closest() { return null; }, requestFullscreen() {}, contains() { return false; },
  };
  return attachEvents(el);
}
function makeDom() {
  const elements = new Map();
  const storage = new Map();
  const document = attachEvents({
    _elements: elements,
    getElementById(id) {
      if (!elements.has(id)) {
        const el = fakeElement(id);
        if (id === "game") {
          el.getContext = () => stubCtx();
          el.width = 960;
          el.height = 540;
        }
        elements.set(id, el);
      }
      return elements.get(id);
    },
    createElement(tag) {
      const el = fakeElement(tag);
      el.getContext = () => stubCtx();
      // Tuvalin MANTIKSAL boyutu (Game.W/H buradan okunur): 0 bırakılırsa tüm
      // dünya koordinatları NaN olur ve testler anlamsızca geçer.
      if (tag === "canvas") { el.width = 960; el.height = 540; }
      return el;
    },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    head: fakeElement("head"), body: fakeElement("body"),
    fonts: { load() {}, ready: Promise.resolve() },
    fullscreenElement: null,
    exitFullscreen() {},
  });
  const storageApi = () => ({
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => { storage.set(k, String(v)); },
    removeItem: (k) => { storage.delete(k); },
    clear: () => storage.clear(),
    key: (i) => [...storage.keys()][i],
    get length() { return storage.size; },
  });
  const win = attachEvents({
    devicePixelRatio: 1,
    requestAnimationFrame() { return 0; },
    cancelAnimationFrame() {},
    location: { href: "file:///game/index.html", search: "", hash: "" },
    navigator: { language: "tr-TR", userAgent: "node" },
    localStorage: storageApi(), sessionStorage: storageApi(),
    CustomEvent: function CustomEvent(type, opts) { this.type = type; this.detail = opts && opts.detail; },
    setTimeout, clearTimeout, setInterval, clearInterval,
  });
  return { document, window: win };
}

function selectFiles(options) {
  const opts = options || {};
  let list = Array.isArray(opts.files) ? opts.files.slice() : FILES.slice();
  if (opts.upto) {
    const idx = list.indexOf(opts.upto);
    if (idx < 0) throw new Error(`Unknown harness module in upto: ${opts.upto}`);
    list = list.slice(0, idx + 1);
  }
  if (opts.includeMain && list[list.length - 1] !== "main.js") list.push("main.js");
  return list;
}

function createHarness(options) {
  const opts = options || {};
  const selectedFiles = selectFiles(opts);
  const dom = opts.dom === false ? null : (opts.dom || makeDom());
  const exportNames = [...new Set([...DEFAULT_EXPORTS, ...(opts.exports || [])])];
  const exportCode = "\n;globalThis.__M = {" +
    exportNames.map((n) => `${n}: typeof ${n} !== "undefined" ? ${n} : undefined`).join(", ") +
    "};";

  const sandbox = {
    Math, Date, console, JSON, Set, Map, Array, Object, Number, String, Boolean, Error,
    Uint8Array, Uint8ClampedArray, Int32Array, Float32Array, Infinity, NaN, isFinite, isNaN, parseInt, parseFloat,
    Proxy, Symbol, Promise, RegExp, Function, setTimeout, clearTimeout, setInterval, clearInterval,
    requestAnimationFrame: (dom && dom.window && dom.window.requestAnimationFrame) || (() => 0),
    performance: { now: () => 0 },
  };
  if (dom) {
    sandbox.document = dom.document;
    sandbox.window = dom.window;
    sandbox.navigator = dom.window.navigator;
    sandbox.localStorage = dom.window.localStorage;
    sandbox.sessionStorage = dom.window.sessionStorage;
    sandbox.location = dom.window.location;
    sandbox.CustomEvent = dom.window.CustomEvent;
  }
  if (opts.globals) Object.assign(sandbox, opts.globals);
  if (typeof opts.configureSandbox === "function") opts.configureSandbox(sandbox, dom);
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(
    selectedFiles.map((f) => fs.readFileSync(path.join(JS_DIR, f), "utf8")).join("\n;\n") + exportCode,
    sandbox,
    { filename: opts.filename || "game-bundle.js" }
  );
  return { G: sandbox.__M, dom, sandbox, jsDir: JS_DIR, files: selectedFiles };
}

const defaultHarness = createHarness();
module.exports = { G: defaultHarness.G, dom: defaultHarness.dom, jsDir: JS_DIR, FILES, createHarness, makeDom };

if (require.main === module) {
  const assert = require("assert");
  let pass = 0, fail = 0;
  const failures = [];
  function check(name, fn) {
    try { fn(); pass++; console.log(`✓ ${name}`); }
    catch (err) { fail++; failures.push(`${name}: ${err.message}`); console.log(`✗ ${name}\n  ${err.message}`); }
  }
  check("FILES + main.js matches index.html script order", () => {
    const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
    const htmlScripts = [];
    const re = /<script src="js\/([^"]+)"/g;
    let m;
    while ((m = re.exec(html))) htmlScripts.push(m[1]);
    assert.deepStrictEqual(FILES.concat(["main.js"]), htmlScripts);
  });
  check("createHarness supports slicing via upto", () => {
    const sliced = createHarness({ upto: "net/state.js" });
    assert.strictEqual(typeof sliced.G.netCaptureState, "function");
    assert.strictEqual(sliced.G.MobileControls, undefined);
  });
  check("createHarness default loads full bundle up to mobile.js", () => {
    assert.strictEqual(typeof defaultHarness.G.Game, "function");
    assert.strictEqual(typeof defaultHarness.G.MobileControls, "function");
  });
  console.log(`Harness testleri: ${pass}/${pass + fail} geçti`);
  if (fail) process.exit(1);
}
