// F-clock-2: every literal DRPG.* key in the chunk's files, looked up in lang/en.json and lang/pl.json (a plural family counts by its .other).
import { readFileSync } from "node:fs";
const files = process.argv.slice(2);
const flat = (o, p = "", out = {}) => { for (const [k, v] of Object.entries(o)) { const key = p ? `${p}.${k}` : k; if (v && typeof v === "object") flat(v, key, out); else out[key] = v; } return out; };
const en = flat(JSON.parse(readFileSync("lang/en.json", "utf8"))), pl = flat(JSON.parse(readFileSync("lang/pl.json", "utf8")));
const has = (d, k) => k in d || `${k}.other` in d || Object.keys(d).some(x => x.startsWith(`${k}.`));
for (const f of files) {
  const src = readFileSync(f, "utf8");
  for (const m of new Set([...src.matchAll(/["'`](DRPG\.[A-Za-z0-9_.]+[A-Za-z0-9_])["'`]/g)].map(m => m[1]))) {
    const e = has(en, m), p = has(pl, m);
    if (!e || !p) console.log(f, m, "en:", e, "pl:", p);
    if (`${m}.other` in pl && !(`${m}.few` in pl && `${m}.many` in pl)) console.log(f, m, "pl plural without few/many");
  }
}
console.log("done");
