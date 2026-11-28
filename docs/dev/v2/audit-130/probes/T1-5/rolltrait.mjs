// R8381 probe: the lazy regex's keyed set against a balanced-paren read of each rollTrait call.
import fs from "node:fs";
const dir = "/home/user/Danganronpa-RPG/scripts";
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
const lazy = new Set(), full = new Set(), fullAll = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".mjs") && !/^tests/.test(f))) {
  const t = strip(fs.readFileSync(`${dir}/${f}`, "utf8"));
  for (const c of t.matchAll(/\brollTrait\s*\([\s\S]*?\)\s*;/g)) {
    if (!/remember:\s*false/.test(c[0])) continue;
    const k = c[0].match(/actionKey:\s*"([^"]+)"/)?.[1]; if (k) lazy.add(k);
  }
  let i = 0;
  while ((i = t.indexOf("rollTrait(", i)) >= 0) {
    if (/\w/.test(t[i - 1] ?? "") ) { i++; continue; }
    let d = 0, j = i + 9;
    for (; j < t.length; j++) { if (t[j] === "(") d++; else if (t[j] === ")") { d--; if (d === 0) break; } }
    const call = t.slice(i, j + 1);
    if (/remember:\s*false/.test(call)) { const k = call.match(/actionKey:\s*"([^"]+)"/)?.[1]; fullAll.push([f, k ?? "(no literal key)"]); if (k) full.add(k); }
    i = j;
  }
}
console.log("lazy", [...lazy].sort()); console.log("full", [...full].sort());
console.log("only in full", [...full].filter(k => !lazy.has(k)));
console.log("remember:false calls", fullAll);
