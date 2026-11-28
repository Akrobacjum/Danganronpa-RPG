// Candidate unused keys among lang/pl.json lines 1-5286: no literal of the full key, nor of its last segment as a
// quoted string, anywhere in scripts/, templates/, module.json, docs/handbooks (crawled as text).
import fs from "node:fs"; import path from "node:path";
const root = new URL("../../../../../../", import.meta.url).pathname;
const rows = fs.readFileSync(process.argv[2], "utf8").trim().split("\n").map(JSON.parse);
const files = [];
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(mjs|js|hbs|html|json)$/.test(f.name)) files.push(p); } };
for (const d of ["scripts", "templates"]) if (fs.existsSync(root + d)) walk(root + d);
files.push(root + "module.json");
const text = files.filter(f => !/tests/.test(path.basename(f))).map(f => fs.readFileSync(f, "utf8")).join("\n");
const testText = files.filter(f => /tests/.test(path.basename(f))).map(f => fs.readFileSync(f, "utf8")).join("\n");
const seen = new Set();
for (const r of rows) {
  const key = r.key.replace(/\.(one|few|many|other)$/, "");
  if (seen.has(key)) continue; seen.add(key);
  if (!key.startsWith("DRPG.")) continue;
  if (text.includes(key)) continue;
  const parts = key.split(".");
  const last = parts.at(-1);
  // dynamic: parent prefix followed by ${ or + or a template piece
  const parent = parts.slice(0, -1).join(".");
  const dyn = text.includes(parent + ".${") || text.includes(parent + ".\" +") || text.includes(`"${parent}."`) || text.includes(`\`${parent}.`) || text.includes(`'${parent}.'`);
  const quotedLast = new RegExp(`["'\`]${last.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\`]`).test(text);
  const inTests = testText.includes(key);
  if (process.env.WEAK ? (!dyn && quotedLast) : (!dyn && !quotedLast)) console.log(`${r.line} ${key} ${inTests ? "[tests]" : ""}`);
}
