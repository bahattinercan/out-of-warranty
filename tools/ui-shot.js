#!/usr/bin/env node
"use strict";

const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");

const ROOT = path.resolve(__dirname, "..");
function parseOutDir(argv) {
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--out-dir=")) return path.resolve(ROOT, a.slice("--out-dir=".length));
    if (a === "--out-dir" && argv[i + 1]) return path.resolve(ROOT, argv[i + 1]);
  }
  return path.join(ROOT, "screenshots", "ui");
}
const OUT_DIR = parseOutDir(process.argv.slice(2));
const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

function findBrowser() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Headless Chrome/Edge executable not found.");
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on("error", reject);
  });
}

async function waitForTarget(port, timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const list = await getJson(`http://127.0.0.1:${port}/json/list`);
      const page = list.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
      if (page) return page;
    } catch (_) {
      // ignore until ready
    }
    await sleep(150);
  }
  throw new Error("Timed out waiting for CDP target.");
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (p) {
          this.pending.delete(msg.id);
          if (msg.error) p.reject(new Error(`${msg.error.message} (${msg.error.code})`));
          else p.resolve(msg.result);
        }
      } else if (msg.method) {
        const list = this.events.get(msg.method);
        if (list) list.forEach((fn) => fn(msg.params));
      }
    });
  }

  on(method, fn) {
    if (!this.events.has(method)) this.events.set(method, []);
    this.events.get(msgMethod(method)).push(fn);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error("Eval exception: " + JSON.stringify(res.exceptionDetails));
    }
    return res.result ? res.result.value : undefined;
  }

  close() {
    try {
      this.ws.close();
    } catch (_) {}
  }
}

function msgMethod(m) {
  return m;
}

const SURFACES = [
  {
    name: "main-menu",
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
    },
  },
  {
    name: "mode-difficulty",
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
      g.mode = "computer";
      g.state = "DIFFICULTY_SELECT";
      g.updateHud();
    },
  },
  {
    name: "robot-select",
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
      g.mode = "computer";
      g.difficulty = "normal";
      g.botCount = 1;
      g.selectedChars = [];
      g.charSelectPhase = 0;
      g.charPage = 0;
      g.state = "CHAR_SELECT";
      g.updateHud();
    },
  },
  {
    name: "workshop-detail",
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
      g.openWorkshop();
      g.workshopMode = "upgrades";
      g.workshopBranch = "chassis";
    },
  },
  {
    name: "ammo-market",
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
      g.openMarket();
      g.marketTab = "ammo";
    },
  },
  {
    name: "map-select",
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
      g.mode = "computer";
      g.difficulty = "normal";
      g.botCount = 1;
      g.selectedChars = [CHARACTERS[0], CHARACTERS[1]];
      g.mapPage = 0;
      g.state = "MAP_SELECT";
      g.updateHud();
    },
  },
  {
    name: "hud-battle-bar",
    viewports: [
      { label: "1280x720", width: 1280, height: 720, mobile: false, query: "" },
      { label: "390x844", width: 390, height: 844, mobile: true, query: "?touch=1" },
      { label: "844x390", width: 844, height: 390, mobile: true, query: "?touch=1" },
    ],
    setup: () => {
      const g = MOBILE.game;
      g.mode = "computer";
      g.difficulty = "normal";
      g.botCount = 1;
      g.selectedChars = [CHARACTERS[0], CHARACTERS[1]];
      g.selectedMap = MAPS[0];
      g.startGame();
      g.weaponMenuOpen = false;
      g.tutorial = null;
      g.updateHud();
      g.updateWeaponHud();
      if (typeof MOBILE !== "undefined") MOBILE.syncVisibility();
    },
  },
  {
    name: "in-match-dialog-tooltip",
    setup: () => {
      const g = MOBILE.game;
      g.mode = "computer";
      g.difficulty = "normal";
      g.botCount = 1;
      g.selectedChars = [CHARACTERS[0], CHARACTERS[1]];
      g.selectedMap = MAPS[0];
      g.startGame();
      g.tutorial = { step: 0, done: [false, false, false, false], flash: 0 };
      g.weaponMenuOpen = true;
      g.updateHud();
      g.updateWeaponHud();
      if (typeof MOBILE !== "undefined") MOBILE.syncVisibility();
    },
  },
  {
    name: "results-screen",
    setup: () => {
      const g = MOBILE.game;
      g.mode = "computer";
      g.difficulty = "normal";
      g.botCount = 1;
      g.selectedChars = [CHARACTERS[0], CHARACTERS[1]];
      g.selectedMap = MAPS[0];
      g.startGame();
      if (g.players && g.players[1]) {
        g.players[1].hp = 0;
        g.players[1].alive = false;
      }
      g.endTurn();
    },
  },
  {
    name: "settings-modal",
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
      if (typeof GameSettings !== "undefined") GameSettings.open();
    },
  },
  {
    name: "feedback-modal",
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
      if (typeof GameSettings !== "undefined") GameSettings.close();
      if (typeof GameFeedback !== "undefined") GameFeedback.open();
    },
  },
  {
    name: "tutorial",
    setup: () => {
      const g = MOBILE.game;
      if (typeof GameFeedback !== "undefined") GameFeedback.close();
      g.quitToMenu();
      g.openTutorial();
    },
  },
  {
    name: "online-lobby-role",
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
      g.openOnline();
      g.lobby.step = "role";
    },
  },
  {
    name: "online-lobby-code",
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
      g.openOnline();
      g.lobby.step = "code";
      g.lobby.typed = "ABC";
    },
  },
  {
    name: "online-lobby-waiting",
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
      g.openOnline();
      const hub = new LoopbackHub({});
      g.lobby.adoptTransport(hub.host, { role: "host", code: "ABCDE" });
    },
  },
  {
    name: "orientation-warning",
    keepOrientationWarning: true,
    setup: () => {
      const g = MOBILE.game;
      g.quitToMenu();
      const el = document.getElementById("orientation-warning");
      if (el) el.classList.remove("hidden");
    },
  },
];

const DEFAULT_VIEWPORTS = [
  { label: "1280x720", width: 1280, height: 720, mobile: false, query: "" },
  { label: "390x844", width: 390, height: 844, mobile: true, query: "?touch=1" },
];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browserPath = findBrowser();
  const port = 9340 + Math.floor(Math.random() * 50);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "oow-ui-shot-"));

  const chrome = spawn(
    browserPath,
    [
      "--headless=new",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-gpu",
      "--hide-scrollbars",
      "--window-size=1280,720",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  let client = null;
  const captured = [];

  try {
    const target = await waitForTarget(port);
    client = new CdpClient(target.webSocketDebuggerUrl);
    await client.ready;

    await client.send("Page.enable");
    await client.send("Runtime.enable");

    const baseUrl = "file:///" + path.join(ROOT, "index.html").replace(/\\/g, "/");

    // Group captures by viewport so we only reload index.html once per viewport
    const byViewport = new Map();
    for (const s of SURFACES) {
      const vps = s.viewports || DEFAULT_VIEWPORTS;
      for (const vp of vps) {
        if (!byViewport.has(vp.label)) byViewport.set(vp.label, { vp, items: [] });
        byViewport.get(vp.label).items.push(s);
      }
    }

    for (const { vp, items } of byViewport.values()) {
      await client.send("Emulation.setDeviceMetricsOverride", {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.mobile,
      });
      if (vp.mobile) {
        await client.send("Emulation.setTouchEmulationEnabled", {
          enabled: true,
          maxTouchPoints: 5,
        });
      } else {
        await client.send("Emulation.setTouchEmulationEnabled", { enabled: false });
      }

      await client.send("Page.navigate", { url: baseUrl + vp.query });
      await sleep(900);
      await client.eval(`(async () => {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        return !!(typeof MOBILE !== "undefined" && MOBILE.game);
      })()`);
      await sleep(300);

      for (const s of items) {
        // Close any open modals from previous step before running setup
        await client.eval(`(() => {
          const fb = document.getElementById("feedback-modal");
          if (fb && fb.open && typeof GameFeedback !== "undefined") GameFeedback.close();
          if (typeof GameSettings !== "undefined") GameSettings.close();
          if (typeof hideOverlay === "function") hideOverlay();
        })()`);

        const setupSrc = `(${s.setup.toString()})()`;
        await client.eval(setupSrc);

        if (!s.keepOrientationWarning) {
          await client.eval(`(() => {
            const ow = document.getElementById("orientation-warning");
            if (ow) ow.classList.add("hidden");
          })()`);
        }

        // Wait for async assetImage loads & 2 animation frames
        await sleep(350);
        await client.eval(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => {
          if (typeof MOBILE !== "undefined" && MOBILE.game) MOBILE.game.render();
          r();
        })))`);

        const { data } = await client.send("Page.captureScreenshot", {
          format: "png",
          fromSurface: true,
        });

        const filename = `${s.name}-${vp.label}.png`;
        const outPath = path.join(OUT_DIR, filename);
        fs.writeFileSync(outPath, Buffer.from(data, "base64"));
        captured.push(filename);
      }
    }

    console.log(`Captured ${captured.length} screenshots in ${OUT_DIR}:`);
    for (const f of captured.sort()) console.log("  " + f);
  } finally {
    if (client) client.close();
    try {
      chrome.kill("SIGKILL");
    } catch (_) {}
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch (_) {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
