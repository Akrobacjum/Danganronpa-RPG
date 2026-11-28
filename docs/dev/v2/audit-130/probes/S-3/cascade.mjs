// S-3: read in Chromium what the module's seven sheets (module.json order) give
// (1) a sheet tile's name and cost under Stained Glass with the fitter's knob set, and
// (2) a corner notice of kind info against kind error, with and without the note frame.
// Run from the repo root: node docs/dev/v2/audit-130/probes/S-3/cascade.mjs
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const require = createRequire(path.resolve("audit/harness/package.json"));
const { chromium } = require("playwright");
const root = process.cwd();
const styles = JSON.parse(fs.readFileSync("module.json", "utf8")).styles;
const html = `<!doctype html><html><head>${styles.map(s => `<link rel="stylesheet" href="file://${root}/${s}">`).join("")}</head>
<body class="drpg-theme-stained-glass">
<div class="application sheet actor"><div class="drpg-action-grid" style="--drpg-tile-text: 0.6">
  <button class="drpg-action-button" data-drpg-action="search"><i class="drpg-action-icon fa-solid fa-magnifying-glass"></i>
  <span class="drpg-action-name">SEARCH</span><span class="drpg-action-cost">1 ACTION</span></button></div></div>
<div id="drpg-popups">
  <div class="drpg-popup drpg-popup-info visible" id="info"><div class="drpg-popup-title">Info</div><div class="drpg-popup-body">x <b>bold</b></div></div>
  <div class="drpg-popup drpg-popup-error visible" id="error"><div class="drpg-popup-title">Refused</div><div class="drpg-popup-body">x <b>bold</b></div></div>
</div>
<div id="drpg-note-frame"></div>
</body></html>`;
const file = path.resolve("docs/dev/v2/audit-130/probes/S-3/cascade.html");
fs.writeFileSync(file, html);
const browser = await chromium.launch({ executablePath: process.env.DRPG_CHROME || "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome" });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
await page.goto("file://" + file);
const read = () => page.evaluate(() => {
  const cs = (sel, pseudo) => getComputedStyle(document.querySelector(sel), pseudo ?? null);
  const card = id => { const c = cs("#" + id); return { borderLeft: c.borderLeftWidth + " " + c.borderLeftColor, borderTop: c.borderTopWidth + " " + c.borderTopColor, titleBg: cs(`#${id} .drpg-popup-title`).backgroundColor, bodyB: cs(`#${id} .drpg-popup-body b`).color }; };
  return {
    floor: getComputedStyle(document.body).getPropertyValue("--drpg-sg-floor").trim(),
    nameSize: cs(".drpg-action-name").fontSize, costSize: cs(".drpg-action-cost").fontSize, nameLH: cs(".drpg-action-name").lineHeight,
    info: card("info"), error: card("error"),
    frame: { display: cs("#drpg-note-frame").display, shadow: cs("#drpg-note-frame").boxShadow }
  };
});
const out = {};
out.plain = await read();
await page.evaluate(() => { document.querySelector(".drpg-action-grid").style.setProperty("--drpg-tile-text", "1"); });
out.knobAt1 = await page.evaluate(() => getComputedStyle(document.querySelector(".drpg-action-name")).fontSize);
await page.evaluate(() => { document.body.setAttribute("data-drpg-note-frame", ""); document.body.setAttribute("data-drpg-notice", ""); });
out.withFrame = await read();
console.log(JSON.stringify(out, null, 1));
await browser.close();
