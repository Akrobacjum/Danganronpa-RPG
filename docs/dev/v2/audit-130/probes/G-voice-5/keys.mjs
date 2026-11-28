// Probe (G-voice-5): every literal DRPG.* key in the chunk's files, held to lang/en.json and lang/pl.json.
import { readFileSync } from "node:fs";
const root = new URL("../../../../../../", import.meta.url);
const files = ["dice-look","call-pickers","notice-history-app","messenger","safeword","pre-session-note","music-states","camera-view","music","infiltrate-reroll","reroll-receipts","roll-marks"];
const flat = (o, p = "", out = {}) => { for (const [k, v] of Object.entries(o)) { const key = p ? `${p}.${k}` : k; if (v && typeof v === "object") flat(v, key, out); else out[key] = v; } return out; };
const en = flat(JSON.parse(readFileSync(new URL("lang/en.json", root))));
const pl = flat(JSON.parse(readFileSync(new URL("lang/pl.json", root))));
const has = (t, k) => k in t || `${k}.one` in t || `${k}.other` in t;
for (const f of files) {
  const src = readFileSync(new URL(`scripts/${f}.mjs`, root), "utf8");
  const keys = new Set([...src.matchAll(/["'`](DRPG\.[A-Za-z0-9_.]+[A-Za-z0-9_])["'`]/g)].map(m => m[1]));
  for (const k of keys) {
    if (!has(en, k) || !has(pl, k)) console.log(`${f}: ${k} en=${has(en,k)} pl=${has(pl,k)}`);
  }
  for (const m of src.matchAll(/plural\(\s*"(DRPG\.[^"]+)"/g)) {
    const k = m[1];
    const need = [["en",en,["one","other"]],["pl",pl,["one","few","many","other"]]];
    for (const [n,t,forms] of need) for (const form of forms) if (!(`${k}.${form}` in t)) console.log(`${f}: plural ${k} missing ${n}.${form}`);
  }
  // templated prefixes
  for (const m of src.matchAll(/`(DRPG\.[A-Za-z.]+)\.\$\{/g)) console.log(`${f}: templated ${m[1]}.*`);
}
// Templated families
const fam = (prefix, names) => { for (const n of names) for (const [l,t] of [["en",en],["pl",pl]]) if (!(`${prefix}.${n}` in t)) console.log(`missing ${l} ${prefix}.${n}`); };
fam("DRPG.Reroll.infiltrate", ["dash","tailGone","tail","shutGone","shut","forceStands","forceRefused","forced","forceHeld","pickTaken","pickStands","pickRefused","picked","pickHeld","watchStands","watchKept","watchNone","hideEnded","hideNow","hideStands","facilityStands","facilityGone","facilityMissed","facility"]);
fam("DRPG.Music.state", ["trialRebuttal","trialTestimony","trialPanic","trialClosing","trialStraw","trialDive","trialScrumSides","trialScrumConfer","trialScrumSpeak"]);
// Does dash take a plural form? 
for (const [l,t] of [["en",en],["pl",pl]]) console.log(l, "dash:", JSON.stringify(t["DRPG.Reroll.infiltrate.dash"]), "| playlists:", JSON.stringify(t["DRPG.Music.diag.playlists"]), "| cueTracks:", JSON.stringify(t["DRPG.Music.diag.cueTracks"]), "| tail:", JSON.stringify(t["DRPG.Reroll.infiltrate.tail"]), "| cueHolding:", JSON.stringify(t["DRPG.Music.diag.cueHolding"]), "| chapterFold:", JSON.stringify(t["DRPG.Notices.chapterFold"]));
