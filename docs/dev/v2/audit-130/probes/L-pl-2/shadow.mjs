// Keys that reach the same i18n path twice once Foundry expands dotted keys (expandObject: the later spelling wins).
// Reads a language file's text with line numbers; prints each path written more than once, with both lines and values.
import fs from "node:fs";
const root = new URL("../../../../../../", import.meta.url).pathname;
for (const file of process.argv.slice(2)) {
  const text = fs.readFileSync(root + file, "utf8");
  let i = 0, line = 1; const seen = new Map(); const dupes = [];
  const ws = () => { while (i < text.length && /\s/.test(text[i])) { if (text[i] === "\n") line++; i++; } };
  const str = () => { let s = ""; i++; while (text[i] !== '"') { if (text[i] === "\\") { s += text.slice(i, i + 2); i += 2; } else { s += text[i]; i++; } } i++; return JSON.parse('"' + s + '"'); };
  const val = (path) => {
    ws();
    if (text[i] === "{") { i++; ws(); if (text[i] === "}") { i++; return; } for (;;) { ws(); const k = str(); ws(); i++; val([...path, ...k.split(".")]); ws(); if (text[i] === ",") { i++; continue; } i++; return; } }
    if (text[i] === '"') { const l = line; const v = str(); const key = path.join("."); if (seen.has(key)) dupes.push({ key, first: seen.get(key), second: { line: l, v } }); seen.set(key, { line: l, v }); return; }
    const m = /^[^,}\]\s]+/.exec(text.slice(i)); i += m[0].length;
  };
  val([]);
  console.log(`${file}: ${dupes.length} path(s) written twice`);
  for (const d of dupes) console.log(`  ${d.key}\n    ${d.first.line}: ${d.first.v}\n    ${d.second.line}: ${d.second.v}  <- wins`);
}
