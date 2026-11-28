// Compact reading view of lang/pl.json lines A-B against en (expanded) and config.mjs prose:
// non-plural leaves as "line key | E | P" (P only when equal), plural families grouped (one/few/many/other).
import { execFileSync } from "node:child_process";
const range = process.argv[2];
const rows = execFileSync("node", [new URL("./dump.mjs", import.meta.url).pathname, range, "json"], { encoding: "utf8", maxBuffer: 1e8 })
  .trim().split("\n").map((l) => JSON.parse(l));
const mode = process.argv[3] || "flat";
const fam = new Map();
let prevPre = "";
for (const r of rows) {
  const m = /^(.*)\.(one|few|many|other)$/.exec(r.key);
  if (m) { const f = fam.get(m[1]) ?? { line: r.line, en: null, pl: {} }; f.pl[m[2]] = r.pl; if (typeof r.en === "string") (f.e ??= {})[m[2]] = r.en; fam.set(m[1], f); continue; }
  if (mode !== "flat") continue;
  const parts = r.key.replace(/^DRPG\./, "").split(".");
  const pre = parts.slice(0, -1).join(".");
  if (pre !== prevPre) { console.log(`## ${pre}`); prevPre = pre; }
  const last = parts.at(-1);
  const e = typeof r.en === "string" ? r.en : JSON.stringify(r.en);
  console.log(r.pl === e ? `${r.line} ${last} =| ${e}` : `${r.line} ${last} | ${e}\n   P| ${r.pl}`);
}
if (mode === "plural") {
  for (const [k, f] of fam) {
    console.log(`${f.line} ${k}\n  E1: ${f.e?.one}\n  E*: ${f.e?.other}`);
    for (const form of ["one", "few", "many", "other"]) if (f.pl[form] !== undefined) console.log(`  ${form}: ${f.pl[form]}`);
  }
}
