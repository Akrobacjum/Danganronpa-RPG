// Probe H-world-6: every literal "DRPG.*" / "DAGGERHEART.*" key in the chunk's files, looked up in lang/en.json and lang/pl.json.
import { readFileSync } from "node:fs";
const files = process.argv.slice(2);
const en = JSON.parse(readFileSync("lang/en.json", "utf8")), pl = JSON.parse(readFileSync("lang/pl.json", "utf8"));
const get = (o, k) => k.split(".").reduce((a, p) => (a && typeof a === "object" ? a[p] : undefined), o) ?? o[k];
let bad = 0, n = 0;
for (const f of files) {
  const src = readFileSync(f, "utf8");
  for (const m of src.matchAll(/["'`]((?:DRPG|DAGGERHEART)\.[A-Za-z0-9_.]+)["'`]/g)) {
    const k = m[1]; if (k.endsWith(".")) continue; n++;
    const e = get(en, k), p = get(pl, k);
    const miss = [];
    if (e === undefined) miss.push("en"); if (p === undefined) miss.push("pl");
    if (e && typeof e === "object" && !("problem" in e) && !("one" in e)) {} 
    if (miss.length) { bad++; console.log(`${f}: ${k} missing ${miss.join(",")}`); }
  }
}
console.log(`checked ${n} literal keys, ${bad} missing`);
