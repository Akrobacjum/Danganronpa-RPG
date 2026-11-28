// Probe (B-gmstores-1): every literal DRPG.* key in the four files exists in en.json and pl.json (as a leaf or a plural family).
import { readFileSync } from "node:fs";
const root = new URL("../../../../../../", import.meta.url);
const en = JSON.parse(readFileSync(new URL("lang/en.json", root)));
const pl = JSON.parse(readFileSync(new URL("lang/pl.json", root)));
// A key may be nested or written with dots inside one object's key (en.json does both): try every split.
const get = (o, k) => { if (o === undefined || o === null || typeof o !== "object") return undefined; if (Object.hasOwn(o, k)) return o[k];
  const parts = k.split("."); for (let i = 1; i < parts.length; i++) { const head = parts.slice(0, i).join("."); if (Object.hasOwn(o, head)) { const v = get(o[head], parts.slice(i).join(".")); if (v !== undefined) return v; } } return undefined; };
const files = ["scripts/gm-stores.mjs", "scripts/season-setup.mjs", "scripts/gm-items.mjs", "scripts/repair-window.mjs"];
let bad = 0, seen = 0;
for (const f of files) {
  const src = readFileSync(new URL(f, root), "utf8");
  for (const m of src.matchAll(/["'`](DRPG\.[A-Za-z0-9_.]+[A-Za-z0-9_])["'`]/g)) {
    const k = m[1]; seen++;
    for (const [name, lang] of [["en", en], ["pl", pl]]) {
      const v = get(lang, k);
      if (v === undefined) { console.log(`${f}: ${k} missing in ${name}`); bad++; }
      else if (typeof v === "object" && !("other" in v)) { console.log(`${f}: ${k} is a branch in ${name}`); bad++; }
      else if (typeof v === "object" && name === "pl" && !("few" in v && "many" in v)) { console.log(`${f}: ${k} pl plural lacks few/many`); bad++; }
    }
  }
}
// Templated families of repair-window: DRPG.Repair.<key>.{symptom,does,button} and pick/warn where used.
const rw = ["body","chapterFinish","chapterDrop","observes","unhide","tokens","fog","music","reclaim","migrate","actions"];
for (const key of rw) for (const part of ["symptom","does","button"]) for (const [name, lang] of [["en", en], ["pl", pl]]) {
  seen++; if (get(lang, `DRPG.Repair.${key}.${part}`) === undefined) { console.log(`DRPG.Repair.${key}.${part} missing in ${name}`); bad++; }
}
for (const k of ["DRPG.Repair.unhide.pick","DRPG.Repair.reclaim.pick","DRPG.Repair.actions.warn"]) for (const [name, lang] of [["en", en], ["pl", pl]]) { seen++; if (get(lang,k)===undefined) { console.log(`${k} missing in ${name}`); bad++; } }
// Season checklist rows: DRPG.Season.step.<key> and hint.<key> for every key steps() can list.
const ss = readFileSync(new URL("scripts/season-setup.mjs", root), "utf8");
for (const m of ss.matchAll(/key: "([A-Za-z]+)",/g)) for (const part of ["step", "hint"]) for (const [name, lang] of [["en", en], ["pl", pl]]) {
  const k = `DRPG.Season.${part}.${m[1]}`; seen++;
  if (part === "hint" && ["scenes", "liveKitSecret"].includes(m[1])) continue;
  if (get(lang, k) === undefined) { console.log(`${k} missing in ${name}`); bad++; }
}
console.log(`checked ${seen}, problems ${bad}`);
