const assert = require("assert");
const fs = require("fs");
const vm = require("vm");

const controls = {
  "fb-message": { value: "  Test report  " },
  "fb-include-diag": { checked: false },
};
let storageCalls = 0;
const context = vm.createContext({
  document: { getElementById: (id) => controls[id] || null },
  DIAG: { reportText: () => "private diagnostic payload" },
  localStorage: {
    getItem() { storageCalls++; return null; },
    setItem() { storageCalls++; },
  },
  t: (_key, fallback, vars) => {
    if (!vars || !fallback || fallback.indexOf("{") < 0) return fallback;
    return fallback.replace(/\{(\w+)\}/g, (m, name) => (vars[name] === undefined ? m : String(vars[name])));
  },
});
vm.runInContext(fs.readFileSync("js/feedback.js", "utf8"), context);
const feedback = vm.runInContext("GameFeedback", context);

feedback.setCategory("bug");
feedback.setRating(3);
const report = feedback.buildReportText();
assert.match(report, /Test report/);
assert.match(report, /Hata \/ Bug/);
assert.match(report, /★★★☆☆ \(3\/5\)/);
assert.doesNotMatch(report, /private diagnostic payload/);

controls["fb-include-diag"].checked = true;
assert.match(feedback.buildReportText(), /private diagnostic payload/);
assert.strictEqual(storageCalls, 0, "feedback generation must not persist report data");
assert.doesNotMatch(fs.readFileSync("js/feedback.js", "utf8"), /fetch\s*\(|XMLHttpRequest/);

// Regression for UX-3 (#23) and UX-6 (#26): downloadReport() with an attached
// screenshot must still download the .txt report alongside the .png image, and
// report headings/filenames must follow the active locale.
const downloads = [];
const enControls = {
  "fb-message": { value: "  Sprite clipped on turn 2  " },
  "fb-include-diag": { checked: true },
  "fb-preview-meta": { textContent: "" },
  "game": { toDataURL: () => "data:image/png;base64,iVBORw0KGgo=" },
};
const enContext = vm.createContext({
  console,
  Math,
  Object,
  Array,
  Set,
  Map,
  String,
  navigator: { language: "tr-TR" },
  Blob: function MockBlob(parts, opts) {
    this.parts = parts;
    this.type = opts && opts.type;
  },
  URL: {
    createObjectURL: (blob) => `blob:mock/${downloads.length}:${blob.parts.join("")}`,
    revokeObjectURL: () => {},
  },
  document: {
    documentElement: { lang: "tr" },
    getElementById: (id) => enControls[id] || null,
    querySelectorAll: () => [],
    createElement: (tag) => ({
      tagName: tag,
      href: "",
      download: "",
      click() {
        downloads.push({ download: this.download, href: this.href });
      },
    }),
    body: {
      appendChild() {},
      removeChild() {},
    },
  },
  DIAG: { reportText: () => "diag-line-1" },
});
enContext.globalThis = enContext;
vm.runInContext(fs.readFileSync("js/i18n.js", "utf8"), enContext);
vm.runInContext(fs.readFileSync("js/feedback.js", "utf8"), enContext);

enContext.setLocale("en", { persist: false });
const enFeedback = vm.runInContext("GameFeedback", enContext);
enFeedback.setCategory("bug");
enFeedback.setRating(4);

const enReport = enFeedback.buildReportText();
assert.match(enReport, /^# Out of Warranty — Feedback Report/m);
assert.match(enReport, /- \*\*Category:\*\* Bug \/ Error/);
assert.match(enReport, /- \*\*Rating:\*\* ★★★★☆ \(4\/5\)/);
assert.match(enReport, /- \*\*Timestamp:\*\* /);
assert.match(enReport, /## Description \/ Details:/);
assert.match(enReport, /## System & Diagnostic Data:/);

assert.strictEqual(enFeedback.captureGameScreenshot(), true);
assert.strictEqual(enControls["fb-preview-meta"].textContent, "game-screenshot.png (PNG)");
assert.strictEqual(enFeedback.downloadReport(), true);

assert.strictEqual(downloads.length, 2, "downloadReport() with attachment must trigger both PNG and TXT downloads");
const pngDownload = downloads.find((d) => d.download.endsWith(".png"));
const txtDownload = downloads.find((d) => d.download.endsWith(".txt"));
assert.ok(pngDownload, "expected a .png attachment download");
assert.ok(txtDownload, "expected a .txt report download");
assert.match(pngDownload.download, /^out-of-warranty-screenshot-\d{4}-\d{2}-\d{2}_\d+\.png$/);
assert.match(txtDownload.download, /^out-of-warranty-feedback-bug-\d{4}-\d{2}-\d{2}_\d+\.txt$/);
assert.ok(txtDownload.href.includes("## System & Diagnostic Data:"), "downloaded .txt report must contain localized buildReportText()");

console.log("feedback: report fields, diagnostic opt-in, attachment+report download, i18n, and no persistent/automatic submission passed");
