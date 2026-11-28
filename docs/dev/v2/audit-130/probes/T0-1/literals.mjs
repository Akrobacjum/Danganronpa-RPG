// T0-1: every .indexOf("...") / .lastIndexOf("...") / .includes("...") literal in tests-tier0.mjs lines 1-9137
// that occurs in no module source file (scripts/*.mjs other than tests*, styles/*.css, lang/*.json). Such a literal
// reads -1 / false whatever the module says.
import { readFileSync, readdirSync } from "node:fs";
const root = new URL("../../../../../../", import.meta.url);
const lines = readFileSync(new URL("scripts/tests-tier0.mjs", root), "utf8").split("\n").slice(0, 9137);
const corpus = [
  ...readdirSync(new URL("scripts/", root)).filter(f => f.endsWith(".mjs") && !f.startsWith("tests")).map(f => readFileSync(new URL(`scripts/${f}`, root), "utf8")),
  ...readdirSync(new URL("styles/", root)).filter(f => f.endsWith(".css")).map(f => readFileSync(new URL(`styles/${f}`, root), "utf8")),
  ...["en", "pl"].map(l => readFileSync(new URL(`lang/${l}.json`, root), "utf8"))
].join("\n");
const unq = s => { try { return JSON.parse(s); } catch { return null; } };
lines.forEach((line, i) => {
  for (const m of line.matchAll(/\.(indexOf|lastIndexOf|includes)\(("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g)) {
    const lit = m[2][0] === "'" ? m[2].slice(1, -1).replace(/\\'/g, "'") : unq(m[2]);
    if (lit == null || lit.length < 4) continue;
    if (!corpus.includes(lit)) console.log(`${i + 1}: ${m[1]} ${JSON.stringify(lit)}`);
  }
});
