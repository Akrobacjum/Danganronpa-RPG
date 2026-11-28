import fs from "node:fs";
const files = process.argv.slice(2);
const en = JSON.parse(fs.readFileSync("lang/en.json","utf8")), pl = JSON.parse(fs.readFileSync("lang/pl.json","utf8"));
const get = (o,k) => k.split(".").reduce((a,p)=>a?.[p], o) ?? o[k];
for (const f of files) {
  const src = fs.readFileSync(f,"utf8");
  const keys = new Set([...src.matchAll(/["'`](DRPG\.[A-Za-z0-9_.]+)["'`]/g)].map(m=>m[1]));
  const plurals = new Set([...src.matchAll(/plural\(\s*["'`](DRPG\.[A-Za-z0-9_.]+)["'`]/g)].map(m=>m[1]));
  for (const k of keys) {
    const e = get(en,k), p = get(pl,k);
    if (plurals.has(k)) {
      const miss = [];
      for (const f of ["one","other"]) if (typeof e?.[f] !== "string") miss.push("en."+f);
      for (const f of ["one","few","many","other"]) if (typeof p?.[f] !== "string") miss.push("pl."+f);
      if (miss.length) console.log(f, "PLURAL", k, miss.join(","));
    } else if (typeof e !== "string" || typeof p !== "string") {
      if (typeof e === "object" || typeof p === "object") continue;
      console.log(f, "MISSING", k, typeof e, typeof p);
    }
  }
  // template keys
  for (const m of src.matchAll(/`(DRPG\.[A-Za-z0-9_.]*)\$\{/g)) console.log(f, "TEMPLATE", m[1]);
}
