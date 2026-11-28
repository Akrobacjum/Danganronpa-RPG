import fs from "node:fs";
const flat = (o, p = "", out = {}) => { for (const [k, v] of Object.entries(o)) { const key = p ? `${p}.${k}` : k; if (v && typeof v === "object") flat(v, key, out); else out[key] = v; } return out; };
const en = flat(JSON.parse(fs.readFileSync("lang/en.json", "utf8")));
const pl = flat(JSON.parse(fs.readFileSync("lang/pl.json", "utf8")));
const files = "mask-gm palm anonymity calls voice-client sfx call-world messenger-gm sfx-play voice-panel chat-card".split(" ");
for (const f of files) {
  const src = fs.readFileSync(`scripts/${f}.mjs`, "utf8");
  const plurals = new Set([...src.matchAll(/plural\(\s*"(DRPG\.[A-Za-z0-9_.]+)"/g)].map(m => m[1]));
  for (const m of new Set([...src.matchAll(/"(DRPG\.[A-Za-z0-9_.]+)"/g)].map(m => m[1]))) {
    if (m.endsWith(".")) continue;
    if (plurals.has(m)) {
      for (const form of ["one", "other"]) if (!(`${m}.${form}` in en)) console.log(f, "EN plural missing", m, form);
      for (const form of ["one", "few", "many", "other"]) if (!(`${m}.${form}` in pl)) console.log(f, "PL plural missing", m, form);
      continue;
    }
    const inEn = m in en, inPl = m in pl;
    const prefix = Object.keys(en).some(k => k.startsWith(m + "."));
    if (!inEn && !prefix) console.log(f, "EN missing", m);
    if (!inPl && !Object.keys(pl).some(k => k.startsWith(m + "."))) console.log(f, "PL missing", m);
  }
}
