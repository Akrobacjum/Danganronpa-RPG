// Every literal DRPG.* key in the five files, held to lang/en.json and lang/pl.json (a plural's forms too).
import fs from "node:fs";
const root = new URL("../../../../../../", import.meta.url).pathname;
const flat = (o, p = "", out = {}) => { for (const [k, v] of Object.entries(o)) { const key = p ? `${p}.${k}` : k; if (v && typeof v === "object") flat(v, key, out); else out[key] = v; } return out; };
const en = flat(JSON.parse(fs.readFileSync(root + "lang/en.json", "utf8")));
const pl = flat(JSON.parse(fs.readFileSync(root + "lang/pl.json", "utf8")));
const files = ["trial-floor-ui", "trial-floor", "trial-scene", "verdict", "spectator-ui"];
for (const f of files) {
    const src = fs.readFileSync(root + `scripts/${f}.mjs`, "utf8");
    const keys = new Set([...src.matchAll(/"(DRPG\.[A-Za-z0-9_.]+[A-Za-z0-9_])"/g)].map(m => m[1]));
    const plurals = new Set([...src.matchAll(/plural\(\s*"(DRPG\.[A-Za-z0-9_.]+)"/g)].map(m => m[1]));
    const bad = [];
    for (const k of keys) {
        if (plurals.has(k)) {
            for (const form of ["one", "other"]) if (!(`${k}.${form}` in en)) bad.push(`en ${k}.${form}`);
            for (const form of ["one", "few", "many", "other"]) if (!(`${k}.${form}` in pl)) bad.push(`pl ${k}.${form}`);
            continue;
        }
        const prefix = Object.keys(en).some(x => x.startsWith(k + "."));
        if (!(k in en) && !prefix) bad.push(`en ${k}`);
        if (!(k in pl) && !Object.keys(pl).some(x => x.startsWith(k + "."))) bad.push(`pl ${k}`);
    }
    console.log(f, keys.size, "keys", plurals.size, "plurals;", bad.length ? bad.join(", ") : "all present");
}
