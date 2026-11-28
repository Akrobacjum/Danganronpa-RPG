// TX-2 probe: R6751's footers whose `destructive` list holds no literal `action:` - the default is then compared with nothing.
import fs from "node:fs";
import * as L from "../../../../../../scripts/tests-lint.mjs";
import * as W from "../../../../../../scripts/tests-windows.mjs";
const dir = new URL("../../../../../../scripts/", import.meta.url).pathname;
const sources = fs.readdirSync(dir).filter(f => f.endsWith(".mjs") && !f.startsWith("tests")).map(f => [f, fs.readFileSync(dir + f, "utf8")]);
const r = W.destructiveRule(sources);
console.log("footers", r.footers, "unread", r.unread, "found", r.found.length, "holders", r.holders.length);
// re-walk: every object with destructive+default whose default is a literal and whose destructive list text has no action: literal
for (const [file, text] of sources) {
  const code = L.blankComments(text), blank = L.blankLiterals(code);
  for (const m of blank.matchAll(/\{/g)) {
    const { args } = L.callArgs(blank, m.index);
    const keys = new Map();
    for (const a of args) { const k = /^\s*([\w$]+)\s*:/.exec(blank.slice(a.start, a.end)); if (k) keys.set(k[1], text.slice(a.start, a.end)); }
    if (!keys.has("destructive") || !keys.has("default")) continue;
    const d = keys.get("destructive"), def = keys.get("default");
    if (!/\baction\s*:\s*["'`]/.test(d)) console.log(`${file}:${L.lineAt(code, m.index)} destructive=${d.replace(/\s+/g, " ").trim().slice(0, 70)} | ${def.replace(/\s+/g, " ").trim().slice(0, 50)}`);
  }
}
// DrpgApp classes per file
const per = new Map();
for (const s of W.windowSites(sources)) if (s.kind === "DrpgApp") per.set(s.file, (per.get(s.file) ?? 0) + 1);
console.log("files with >1 DrpgApp:", [...per].filter(([, n]) => n > 1));
