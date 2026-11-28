// Pairs every string leaf of lang/pl.json (with its line) with lang/en.json's value at the same path.
import fs from "node:fs";
const root = new URL("../../../../../../", import.meta.url).pathname;
const plText = fs.readFileSync(root + "lang/pl.json", "utf8");
const expand = (o) => { if (!o || typeof o !== "object") return o; const r = {}; for (const [k, v] of Object.entries(o)) { const parts = k.split("."); let t = r; for (const p of parts.slice(0, -1)) t = t[p] ??= {}; const last = parts.at(-1); const ev = expand(v); t[last] = (t[last] && typeof t[last] === "object" && ev && typeof ev === "object") ? Object.assign(t[last], ev) : ev; } return r; };
// Foundry expands dotted keys when it loads a translation file; mixed flat/nested spellings between en and pl are equal after this.
const en = expand(JSON.parse(fs.readFileSync(root + "lang/en.json", "utf8")));
// config.mjs's English prose (tools/config-prose.mjs) is the English twin of DRPG.Config.* in pl.json.
if (process.env.PROSE) en.DRPG.Config = JSON.parse(fs.readFileSync(process.env.PROSE, "utf8")).DRPG.Config;
// tiny tokenizer recording line of each value
let i = 0, line = 1; const leaves = [];
function ws() { while (i < plText.length && /\s/.test(plText[i])) { if (plText[i] === "\n") line++; i++; } }
function str() { let s = ""; i++; while (plText[i] !== '"') { if (plText[i] === "\\") { s += plText.slice(i, i + 2); i += 2; } else { s += plText[i]; i++; } } i++; return JSON.parse('"' + s + '"'); }
function val(path) {
  ws();
  if (plText[i] === "{") { i++; ws(); if (plText[i] === "}") { i++; return; } for (;;) { ws(); const k = str(); ws(); i++; val([...path, k]); ws(); if (plText[i] === ",") { i++; continue; } i++; return; } }
  if (plText[i] === "[") { i++; let n = 0; ws(); if (plText[i] === "]") { i++; return; } for (;;) { val([...path, String(n++)]); ws(); if (plText[i] === ",") { i++; continue; } i++; return; } }
  if (plText[i] === '"') { const l = line; const v = str(); leaves.push({ line: l, path, v }); return; }
  const m = /^[^,}\]\s]+/.exec(plText.slice(i)); i += m[0].length; leaves.push({ line, path, v: m[0] });
}
val([]);
const get = (o, p) => p.reduce((a, k) => (a == null ? undefined : a[k]), o);
const [from, to] = (process.argv[2] || "1-999999").split("-").map(Number);
const mode = process.argv[3] || "dump";
for (const L of leaves) {
  if (L.line < from || L.line > to) continue;
  const key = L.path.join(".");
  const ex = L.path.flatMap((k) => k.split("."));
  const e = get(en, ex);
  if (mode === "dump") console.log(`${L.line} ${key}\n E: ${typeof e === "string" ? e : JSON.stringify(e)}\n P: ${L.v}`);
  else if (mode === "json") console.log(JSON.stringify({ line: L.line, key, en: e, pl: L.v }));
}
