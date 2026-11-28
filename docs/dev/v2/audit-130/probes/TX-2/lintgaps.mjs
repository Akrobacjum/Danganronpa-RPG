// TX-2 probe: forms of a vacuous assertion / non-probe needs() that tests-lint.mjs does not flag, and whether any occurs in the tier files.
import fs from "node:fs";
import * as L from "../../../../../../scripts/tests-lint.mjs";
const root = new URL("../../../../../../", import.meta.url).pathname;
const planted = [
  'ok(found ?? 1, "x");', 'ok(found || "always", "x");', 'ok(found || [], "x");', 'ok(!!1 || x, "x");',
  'needs(env.layout() || other, "x");', 'ok(x === x, "x");', 'equal(a.length, a.length, "x");', 'ok(found >= 0, "x");', 'ok(list.length >= 0, "x");'
];
const text = ["const REGRESSIONS = [", '    ["t", async () => {', ...planted.map(l => "        " + l), "    }]", "];"].join("\n");
const v = L.vacuousAsserts(text), n = L.needsArgs(text);
planted.forEach((l, i) => { const line = i + 3; console.log((v.found.some(f => f.line === line) || n.found.some(f => f.line === line)) ? "flagged  " : "MISSED   ", l); });
// census over the TEST_FILE files for the missed shapes
const dir = root + "scripts/";
const files = fs.readdirSync(dir).filter(f => L.TEST_FILE.test(f));
const pats = [/\b(?:ok|needs)\s*\([^;\n]*\?\?\s*1\s*[,)]/, /\bok\s*\([^;\n]*\|\|\s*["'`[{]/, /\bneeds\s*\(\s*env\.[A-Za-z]+\([^)]*\)\s*\|\|/, /\bok\s*\(\s*([\w.$]+)\s*===\s*\1\s*,/, /\bok\s*\([\w.$]+\.length\s*>=\s*0\s*,/];
for (const f of files) {
  const code = L.blankComments(fs.readFileSync(dir + f, "utf8"));
  code.split("\n").forEach((line, i) => { for (const p of pats) if (p.test(line)) console.log(`${f}:${i + 1}: ${line.trim().slice(0, 140)}`); });
}
