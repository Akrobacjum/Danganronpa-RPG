// TX-2 probe: meaningReads names a rule by words read in its whole selector, :not(...) included. Reads, per gold read, whether
// the Hope word stands only inside a negation.
import fs from "node:fs";
import * as C from "../../../../../../scripts/tests-css.mjs";
const root = new URL("../../../../../../", import.meta.url).pathname;
const sheets = JSON.parse(fs.readFileSync(root + "module.json", "utf8")).styles.map(f => [f, fs.readFileSync(root + f, "utf8")]);
const words = C.MEANING.hope.words, tokens = C.MEANING.hope.tokens;
let n = 0;
for (const [file, text] of sheets) for (const b of C.blocksOf(C.stripCssComments(text))) {
  if (!b.prelude || b.prelude.startsWith("@")) continue;
  const where = [...b.context, b.prelude].join(" ");
  const bare = where.replace(/:not\([^()]*(?:\([^()]*\)[^()]*)*\)/g, "");
  for (const d of C.declarationsOf(b.own)) for (const m of d.value.matchAll(/var\(\s*(--[\w-]+)/g)) if (tokens.test(m[1])) {
    if (words.test(where) && !words.test(bare) && !(d.property.startsWith("--") && words.test(d.property))) { n++; console.log(`${file}: ${b.prelude.slice(0, 120)} { ${d.property} }`); }
  }
}
console.log("gold reads named only inside :not():", n);
