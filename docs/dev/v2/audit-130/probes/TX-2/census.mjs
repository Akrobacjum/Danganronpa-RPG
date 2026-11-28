// TX-2 probe: first arguments of ok()/needs() in the TEST_FILE files that hold whatever happens but which vacuousAsserts does not flag.
import fs from "node:fs";
import * as L from "../../../../../../scripts/tests-lint.mjs";
const dir = new URL("../../../../../../scripts/", import.meta.url).pathname;
for (const f of fs.readdirSync(dir).filter(x => L.TEST_FILE.test(x) || x === "tests-kit.mjs")) {
  const code = L.blankComments(fs.readFileSync(dir + f, "utf8")), blank = L.blankLiterals(code);
  for (const m of blank.matchAll(/(?<![\w$.])(ok|needs|must)\s*\(/g)) {
    const { args } = L.callArgs(blank, m.index + m[0].length - 1);
    if (!args.length) continue;
    const a = code.slice(args[0].start, args[0].end).trim();
    let depth = 0, flat = ""; for (const c of a) { if ("([{".includes(c)) depth++; else if (")]}".includes(c)) depth--; flat += depth ? " " : c; }
    const bad = /(?:\|\||\?\?)\s*(?:["'`[{]|!!?\d|\d)/.test(flat) ? "or-literal"
      : /\.length\s*>=\s*0\s*$/.test(a) ? "length>=0"
      : (() => { const e = /^([\w.$\[\]]+)\s*===?\s*([\w.$\[\]]+)$/.exec(a); return e && e[1] === e[2] ? "self-compare" : null; })()
      ?? (m[1] === "needs" && /\|\|/.test(flat) ? "needs-or" : null);
    if (bad) console.log(`${f}:${L.lineAt(code, m.index)} [${bad}] ${m[1]}(${a.slice(0, 120)})`);
  }
}
