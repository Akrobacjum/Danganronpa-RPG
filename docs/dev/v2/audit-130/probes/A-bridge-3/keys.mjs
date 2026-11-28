import fs from "node:fs";
const flat = (o, p = "", out = {}) => { for (const [k, v] of Object.entries(o)) { const key = p ? `${p}.${k}` : k; if (v && typeof v === "object") flat(v, key, out); else out[key] = v; } return out; };
const en = flat(JSON.parse(fs.readFileSync("lang/en.json", "utf8")));
const pl = flat(JSON.parse(fs.readFileSync("lang/pl.json", "utf8")));
const files = process.argv.slice(2);
for (const f of files) {
  const src = fs.readFileSync(f, "utf8");
  const keys = new Set([...src.matchAll(/["'`](DRPG\.[A-Za-z0-9_.]+)["'`]/g)].map(m => m[1]));
  for (const k of keys) {
    const inEn = k in en || `${k}.one` in en, inPl = k in pl || `${k}.one` in pl;
    if (!inEn || !inPl) console.log(f, k, { inEn, inPl });
  }
  // plural keys
  for (const m of src.matchAll(/plural\("(DRPG\.[A-Za-z0-9_.]+)"/g)) {
    const k = m[1];
    for (const f2 of ["one","other"]) if (!(`${k}.${f2}` in en)) console.log("plural en missing", k, f2);
    for (const f2 of ["one","few","many","other"]) if (!(`${k}.${f2}` in pl)) console.log("plural pl missing", k, f2);
  }
}
console.log("done");
