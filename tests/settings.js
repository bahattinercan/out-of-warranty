/* Ayarlar menüsü regresyon testleri — saf Node, bağımlılıksız.
 * Çalıştır: node tests/settings.js
 */
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const JS_DIR = path.join(__dirname, "..", "js");

let pass = 0, fail = 0;
const failures = [];
function check(name, ok, detail) {
  if (ok) { pass++; return; }
  fail++;
  failures.push(name + (detail ? ` — ${detail}` : ""));
}

function makeMockDocument() {
  return {
    fullscreenElement: null,
    _elements: {},
    _listeners: {},
    createElement() {
      return { value: "", textContent: "", appendChild() {} };
    },
    getElementById(id) {
      if (!this._elements[id]) {
        const classes = new Set(["hidden"]);
        const listeners = {};
        this._elements[id] = {
          id,
          value: "",
          textContent: "",
          className: "",
          _listeners: listeners,
          classList: {
            contains(c) { return classes.has(c); },
            add(c) { classes.add(c); },
            remove(c) { classes.delete(c); },
            toggle(c, force) {
              if (force === undefined) {
                if (this.contains(c)) this.remove(c); else this.add(c);
              } else if (force) this.add(c); else this.remove(c);
            },
          },
          appendChild() {},
          querySelectorAll() { return []; },
          addEventListener(type, fn) {
            if (!listeners[type]) listeners[type] = [];
            listeners[type].push(fn);
          },
          click() {
            for (const fn of (listeners.click || [])) fn({ target: this });
          },
        };
      }
      return this._elements[id];
    },
    querySelectorAll() { return []; },
    addEventListener(type, fn) {
      if (!this._listeners[type]) this._listeners[type] = [];
      this._listeners[type].push(fn);
    },
  };
}

function bootSettings(options) {
  const opts = options || {};
  const sandbox = {
    console,
    Math,
    Date,
    Object,
    Array,
    Set,
    Map,
    Number,
    String,
    JSON,
    isFinite,
    parseInt,
    setTimeout: opts.mockTimers ? () => 0 : setTimeout,
    clearTimeout: opts.mockTimers ? () => {} : clearTimeout,
    localStorage: {
      _data: {},
      getItem(k) { return Object.prototype.hasOwnProperty.call(this._data, k) ? this._data[k] : null; },
      setItem(k, v) { this._data[k] = String(v); },
      removeItem(k) { delete this._data[k]; },
    },
    document: makeMockDocument(),
    t(k, fb) { return fb || k; },
    SFX: {
      getVolume() { return 1; },
      setVolume() {},
      isMuted() { return false; },
      toggleMute() {},
      getMusicVolume() { return 0; },
      setMusicVolume() {},
      isMusicMuted() { return true; },
      toggleMusicMute() {},
      shoot() {},
      uiClick() {},
    },
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;

  const files = opts.withProfile
    ? ["i18n.js", "characters.js", "progression.js", "profile.js", "parts.js", "market.js", "maps.js", "settings.js"]
    : ["settings.js"];
  const bundle = files.map((f) => fs.readFileSync(path.join(JS_DIR, f), "utf8")).join("\n;\n") +
    "\n;globalThis.GameSettings = GameSettings;";
  vm.createContext(sandbox);
  vm.runInContext(bundle, sandbox);
  return sandbox;
}

// ── 1) Varsayılan ayarlar ve get/set ───────────────────────────────────────
const ctx1 = bootSettings();
const S = ctx1.GameSettings;

check("GameSettings nesnesi tanımlı", typeof S === "object" && S !== null);
check("varsayılan damagePopups true", S.get("damagePopups") === true);
check("varsayılan aimGuide true", S.get("aimGuide") === true);
check("varsayılan showFps false", S.get("showFps") === false);

S.set("damagePopups", false);
check("set ile damagePopups güncellendi", S.get("damagePopups") === false);

S.set("showFps", true);
check("set ile showFps güncellendi", S.get("showFps") === true);

// ── 2) Kalıcılık (localStorage) ───────────────────────────────────────────
const raw = ctx1.localStorage.getItem("nwo_settings");
check("ayarlar localStorage'a yazıldı", !!raw);
const parsed = JSON.parse(raw || "{}");
check("localStorage'daki değer doğru", parsed.damagePopups === false && parsed.showFps === true);

// ── 3) Modal durumları ────────────────────────────────────────────────────
check("başlangıçta modal kapalı", !S.isOpen());
S.open();
check("open() sonrası modal açık", S.isOpen());
S.close();
check("close() sonrası modal kapalı", !S.isOpen());
S.toggle();
check("toggle() sonrası modal açık", S.isOpen());
S.toggle();
check("ikinci toggle() sonrası modal kapalı", !S.isOpen());

// ── 4) Profile import round-trip & error handling ─────────────────────────
{
  const ctxP = bootSettings({ withProfile: true, mockTimers: true });
  const initial = ctxP.normalizeProfile({ version: 8, scrap: 100, parts: [] });
  ctxP.saveProfile(initial);
  const game = { profile: ctxP.loadProfile().profile };
  ctxP.GameSettings.init(game);

  const importBtn = ctxP.document.getElementById("st-import-btn");
  const importInput = ctxP.document.getElementById("st-import-input");
  const importFeedback = ctxP.document.getElementById("st-import-feedback");
  const scrapEl = ctxP.document.getElementById("st-profile-scrap");

  // Valid JSON import persists to localStorage and updates game profile + feedback
  importInput.value = JSON.stringify({
    version: 8,
    scrap: 1250,
    parts: ["nisan_mercegi", "termal_vizor"],
  });
  importBtn.click();

  const savedRaw = ctxP.localStorage.getItem("dokumhane9_profile");
  const savedObj = JSON.parse(savedRaw || "{}");
  check("valid import updates localStorage scrap", savedObj.scrap === 1250, `got ${savedObj.scrap}`);
  check(
    "valid import persists parts",
    Array.isArray(savedObj.parts) &&
      savedObj.parts.includes("nisan_mercegi") &&
      savedObj.parts.includes("termal_vizor"),
    `got ${JSON.stringify(savedObj.parts)}`
  );
  check("valid import updates live game profile", game.profile && game.profile.scrap === 1250);
  check("valid import sets success feedback", importFeedback.className === "settings-feedback success" && !!importFeedback.textContent);
  check("valid import clears input", importInput.value === "");
  check("valid import refreshes summary scrap", scrapEl.textContent.includes("1250"));

  // Invalid JSON shows error feedback and leaves existing profile untouched (no data loss)
  importInput.value = "{bad json";
  importBtn.click();

  const afterInvalid = JSON.parse(ctxP.localStorage.getItem("dokumhane9_profile") || "{}");
  check("invalid JSON shows error feedback", importFeedback.className === "settings-feedback error" && !!importFeedback.textContent);
  check("invalid JSON preserves existing scrap in storage", afterInvalid.scrap === 1250, `got ${afterInvalid.scrap}`);
  check("invalid JSON preserves existing parts in storage", Array.isArray(afterInvalid.parts) && afterInvalid.parts.length === 2);
  check("invalid JSON preserves live game profile", game.profile.scrap === 1250);

  // Non-object JSON payload is rejected without overwriting existing profile
  importInput.value = "null";
  importBtn.click();
  const afterNull = JSON.parse(ctxP.localStorage.getItem("dokumhane9_profile") || "{}");
  check("non-object JSON shows error feedback", importFeedback.className === "settings-feedback error");
  check("non-object JSON preserves existing scrap", afterNull.scrap === 1250, `got ${afterNull.scrap}`);

  // Missing normalizer / saveProfile renders explicit error instead of silent return
  const ctxNoProfile = bootSettings({ withProfile: false, mockTimers: true });
  ctxNoProfile.GameSettings.init({});
  const npBtn = ctxNoProfile.document.getElementById("st-import-btn");
  const npInput = ctxNoProfile.document.getElementById("st-import-input");
  const npFeedback = ctxNoProfile.document.getElementById("st-import-feedback");
  npInput.value = JSON.stringify({ version: 8, scrap: 500 });
  npBtn.click();
  check("missing normalizer sets error feedback", npFeedback.className === "settings-feedback error" && !!npFeedback.textContent);
}

// ── Özet ──────────────────────────────────────────────────────────────────
console.log(`\nsettings: ${pass} geçti, ${fail} kaldı`);
if (fail) {
  console.log("\nBaşarısız testler:");
  for (const f of failures) console.log("  • " + f);
  process.exitCode = 1;
}
