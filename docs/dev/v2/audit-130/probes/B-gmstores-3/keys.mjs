import fs from "node:fs";
const en = JSON.parse(fs.readFileSync("lang/en.json","utf8")), pl = JSON.parse(fs.readFileSync("lang/pl.json","utf8"));
const get = (o, k) => k.split(".").reduce((x, p) => x?.[p], o);
const files = process.argv.slice(2);
for (const f of files) {
  const src = fs.readFileSync(f, "utf8");
  const keys = new Set([...src.matchAll(/["'`](DRPG\.[A-Za-z0-9_.]+)["'`]/g)].map(m => m[1]));
  for (const k of keys) {
    if (k.endsWith(".")) continue;
    const e = get(en, k), p = get(pl, k);
    const pluralE = e && typeof e === "object" && "one" in e, pluralP = p && typeof p === "object";
    if (e === undefined || p === undefined) console.log(f, "MISSING", k, e === undefined ? "en" : "", p === undefined ? "pl" : "");
    else if (typeof e === "object" && !pluralE) console.log(f, "OBJECT", k);
    else if (pluralE && !(p.few && p.many && p.one && p.other)) console.log(f, "PLURAL-PL", k);
  }
}
