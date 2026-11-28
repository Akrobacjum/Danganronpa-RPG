// Probe: every literal "DRPG.x.y" key in the chunk's files exists in lang/en.json and lang/pl.json.
import { readFileSync } from "node:fs";
const files = process.argv.slice(2);
const flat = (o, p = "", out = new Map()) => { for (const [k, v] of Object.entries(o)) { const key = p ? `${p}.${k}` : k; if (v && typeof v === "object") flat(v, key, out); else out.set(key, v); } return out; };
const en = flat(JSON.parse(readFileSync("lang/en.json", "utf8")));
const pl = flat(JSON.parse(readFileSync("lang/pl.json", "utf8")));
const has = (m, k) => m.has(k) || m.has(`${k}.one`) || [...m.keys()].some(x => x.startsWith(k + "."));
for (const f of files) {
  const src = readFileSync(f, "utf8");
  for (const m of src.matchAll(/["'`](DRPG\.[A-Za-z0-9_.]+?)["'`]/g)) {
    const k = m[1];
    if (k.endsWith(".")) continue;
    if (!has(en, k) || !has(pl, k)) console.log(`${f}: ${k} en=${has(en, k)} pl=${has(pl, k)}`);
  }
}
console.log("done");
