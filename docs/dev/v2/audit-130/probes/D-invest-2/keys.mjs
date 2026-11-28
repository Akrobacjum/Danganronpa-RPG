import fs from "node:fs";
const flat = (o, p = "", out = {}) => { for (const [k, v] of Object.entries(o)) { const key = p ? `${p}.${k}` : k; if (v && typeof v === "object") flat(v, key, out); else out[key] = v; } return out; };
const en = flat(JSON.parse(fs.readFileSync("lang/en.json", "utf8")));
const pl = flat(JSON.parse(fs.readFileSync("lang/pl.json", "utf8")));
const files = ["cleanup", "truth-bullets", "observe", "search-tokens", "look"];
for (const f of files) {
  const src = fs.readFileSync(`scripts/${f}.mjs`, "utf8");
  const plurals = new Set([...src.matchAll(/plural\(\s*"(DRPG\.[A-Za-z0-9_.]+)"/g)].map(m => m[1]));
  const keys = new Set([...src.matchAll(/"(DRPG\.[A-Za-z0-9_.]+)"/g)].map(m => m[1]));
  for (const k of keys) {
    if (plurals.has(k)) {
      for (const form of ["one", "other"]) if (!(`${k}.${form}` in en)) console.log(f, "EN plural missing", k, form);
      for (const form of ["one", "few", "many", "other"]) if (!(`${k}.${form}` in pl)) console.log(f, "PL plural missing", k, form);
      continue;
    }
    const prefix = Object.keys(en).some(x => x.startsWith(k + "."));
    if (!(k in en) && !prefix) console.log(f, "EN missing", k);
    if (!(k in pl) && !Object.keys(pl).some(x => x.startsWith(k + "."))) console.log(f, "PL missing", k);
  }
}
