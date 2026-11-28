// T0-1: R7 reads every `bookmark.<field>` reroll.mjs reads and asks only whether ANY other module file has `{field` / `, field`
// followed by , } or : anywhere. Count how many files satisfy each field.
import { readFileSync, readdirSync } from "node:fs";
const dir = new URL("../../../../../../scripts/", import.meta.url);
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
const files = readdirSync(dir).filter(f => f.endsWith(".mjs") && !f.startsWith("tests") && f !== "reroll.mjs").map(f => [f, strip(readFileSync(new URL(f, dir), "utf8"))]);
const reroll = strip(readFileSync(new URL("reroll.mjs", dir), "utf8"));
const reads = [...new Set([...reroll.matchAll(/\bbookmark\??\.(\w+)/g)].map(m => m[1]))];
const rows = reads.map(f => [f, files.filter(([, t]) => new RegExp(`[{,]\\s*${f}\\s*[,}:]`).test(t)).length]).sort((a, b) => a[1] - b[1]);
console.log(reads.length, "fields;", rows.filter(r => r[1] >= 10).length, "matched in >=10 files;", JSON.stringify(rows));
