// Counts, per HOOK key of R379's reader, how many listeners share one key (the census judges keys as a Set).
import { readFileSync, readdirSync } from "node:fs";
import { blankComments, blankLiterals } from "../../../../../../scripts/tests-lint.mjs";
const dir = new URL("../../../../../../scripts/", import.meta.url);
const EVENTS = /Hooks\.(?:on|once)\(\s*"(preUpdateToken|updateToken|createToken|createRegion|updateRegion|deleteRegion|preCreateRegion|preUpdateRegion|createRegionBehavior|deleteRegionBehavior|updateScene)"\s*,\s*(?:([A-Za-z_]\w*)\s*\)|(?:async\s*)?\(?)/g;
const TOP = /^(?![\s}\])]|$)(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\*?\s*([\w$]+)|class\s+([\w$]+)|(const|let|var)\s+([\w$]+))?/gm;
const counts = new Map();
for (const f of readdirSync(dir).filter(f => f.endsWith(".mjs") && !f.startsWith("tests"))) {
  const code = blankComments(readFileSync(new URL(f, dir), "utf8"));
  const at = [...blankLiterals(code).matchAll(TOP)].map(m => ({ at: m.index, name: m[1] ?? m[2] ?? m[4] ?? "(top)" }));
  at.forEach((t, i) => { const text = code.slice(t.at, at[i + 1]?.at ?? code.length);
    for (const m of text.matchAll(EVENTS)) { const k = `HOOK ${f}#${t.name}#${m[1]}:${m[2] ?? "inline"}`; counts.set(k, (counts.get(k) ?? 0) + 1); } });
}
for (const [k, n] of counts) if (n > 1) console.log(n, k);
