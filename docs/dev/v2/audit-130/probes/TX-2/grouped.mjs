// TX-2 probe: do redRule / floorRule / meaningReads(hope) let a grouped selector list launder a breach?
// Splits every rule into its complex selectors and judges each arm alone, as the rules would if the arm stood alone.
import fs from "node:fs";
import * as W from "../../../../../../scripts/tests-windows.mjs";
import * as C from "../../../../../../scripts/tests-css.mjs";
const root = new URL("../../../../../../", import.meta.url).pathname;
const manifest = JSON.parse(fs.readFileSync(root + "module.json", "utf8"));
const sheets = manifest.styles.map(f => [f, fs.readFileSync(root + f, "utf8")]);
const split = p => { const out = []; let d = 0, cur = ""; for (const ch of p) { if ("([".includes(ch)) d++; if (")]".includes(ch)) d--; if (ch === "," && !d) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out.map(s => s.trim()).filter(Boolean); };
// rewrite each sheet with one rule per complex selector (contexts kept as text)
function explode(text) {
  const blocks = C.blocksOf(C.stripCssComments(text));
  let out = "";
  for (const b of blocks) {
    if (!b.prelude || b.prelude.startsWith("@")) continue;
    const ctx = b.context; const decls = C.declarationsOf(b.own).map(d => `${d.property}: ${d.value};`).join(" ");
    if (!decls) continue;
    for (const arm of split(b.prelude)) {
      let r = `${arm} { ${decls} }`;
      for (const c of [...ctx].reverse()) r = `${c} { ${r} }`;
      out += r + "\n";
    }
  }
  return out;
}
const ex = sheets.map(([f, t]) => [f, explode(t)]);
const a = W.redRule(sheets), b = W.redRule(ex);
console.log("redRule found as written:", a.found.length, " per arm:", b.found.length);
for (const f of b.found.filter(x => !a.found.includes(x)).slice(0, 15)) console.log("  RED", f);
const fa = W.floorRule(sheets), fb = W.floorRule(ex);
console.log("floorRule found as written:", fa.found.length, " per arm:", fb.found.length);
for (const f of fb.found.filter(x => !fa.found.includes(x)).slice(0, 15)) console.log("  FLOOR", f);
const ga = C.meaningReads(sheets, { hope: C.MEANING.hope }), gb = C.meaningReads(ex, { hope: C.MEANING.hope });
console.log("gold (hope) found as written:", ga.found.length, " per arm:", gb.found.length);
for (const f of gb.found.filter(x => !ga.found.includes(x)).slice(0, 15)) console.log("  GOLD", f);
