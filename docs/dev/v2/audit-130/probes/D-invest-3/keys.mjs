// D-invest-3: every literal DRPG.* key in the chunk's files, looked up in lang/en.json and lang/pl.json (flattened).
import { readFileSync } from "node:fs";
const root = new URL("../../../../../../", import.meta.url);
const files = ["frisk","traps","case-map","case-view","stash-reach","remnant-ring","case-schema","cleanup-reshape","case-trial"];
const flat = (o, p = "", out = {}) => { for (const [k, v] of Object.entries(o)) { const key = p ? `${p}.${k}` : k; if (v && typeof v === "object") flat(v, key, out); else out[key] = v; } return out; };
const en = flat(JSON.parse(readFileSync(new URL("lang/en.json", root))));
const pl = flat(JSON.parse(readFileSync(new URL("lang/pl.json", root))));
const has = (d, k) => k in d || Object.keys(d).some(x => x.startsWith(k + "."));
for (const f of files) {
  const src = readFileSync(new URL(`scripts/${f}.mjs`, root), "utf8");
  const keys = [...new Set([...src.matchAll(/["'`](DRPG\.[A-Za-z0-9_.]+[A-Za-z0-9_])["'`]/g)].map(m => m[1]))];
  const miss = keys.filter(k => !has(en, k) || !has(pl, k));
  console.log(f, keys.length, "keys; missing:", miss.length ? miss.map(k => `${k}${has(en,k)?"":" [en]"}${has(pl,k)?"":" [pl]"}`).join(", ") : "none");
}
// plural families used by frisk.mjs
for (const k of ["DRPG.Frisk.askClock","DRPG.Frisk.forceText","DRPG.Frisk.gmKept","DRPG.Frisk.gmIncident","DRPG.Frisk.gmKeptNow","DRPG.Frisk.gmIncidentNow"]) {
  console.log(k, "en:", ["one","other"].filter(x => `${k}.${x}` in en).join("/") || (k in en ? "flat" : "-"), "pl:", ["one","few","many","other"].filter(x => `${k}.${x}` in pl).join("/") || (k in pl ? "flat" : "-"));
}
