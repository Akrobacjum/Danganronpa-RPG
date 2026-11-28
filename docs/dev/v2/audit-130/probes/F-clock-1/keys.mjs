import fs from "node:fs";
const flat = (o, p = "", out = {}) => { for (const [k, v] of Object.entries(o)) { const key = p ? `${p}.${k}` : k; if (v && typeof v === "object") flat(v, key, out); else out[key] = v; } return out; };
const en = flat(JSON.parse(fs.readFileSync("lang/en.json", "utf8")));
const pl = flat(JSON.parse(fs.readFileSync("lang/pl.json", "utf8")));
const files = ["hud", "level-up", "action-project", "clock", "action-pipeline", "action-menus", "steps"];
for (const f of files) {
  const src = fs.readFileSync(`scripts/${f}.mjs`, "utf8");
  const lits = new Set([...src.matchAll(/"(DRPG\.[A-Za-z0-9_.]+)"/g)].map(m => m[1]));
  const plurals = new Set([...src.matchAll(/plural\(\s*"(DRPG\.[A-Za-z0-9_.]+)"/g)].map(m => m[1]));
  for (const k of lits) {
    if (k.endsWith(".")) continue;
    if (plurals.has(k)) {
      for (const f2 of ["one", "other"]) if (!(`${k}.${f2}` in en)) console.log(f, "EN plural missing", k, f2);
      for (const f2 of ["one", "few", "many", "other"]) if (!(`${k}.${f2}` in pl)) console.log(f, "PL plural missing", k, f2);
      continue;
    }
    const isPrefix = Object.keys(en).some(x => x.startsWith(k + "."));
    if (!(k in en) && !isPrefix) console.log(f, "EN missing", k);
    if (!(k in pl) && !Object.keys(pl).some(x => x.startsWith(k + "."))) console.log(f, "PL missing", k);
  }
}
