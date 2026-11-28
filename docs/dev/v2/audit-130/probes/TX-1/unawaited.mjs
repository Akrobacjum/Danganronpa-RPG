import fs from "node:fs";
const dir = "scripts";
const files = fs.readdirSync(dir).filter(f => f.endsWith(".mjs"));
const asyncNames = new Set();
for (const f of files) {
  if (/^tests/.test(f)) continue;
  const t = fs.readFileSync(`${dir}/${f}`, "utf8");
  for (const m of t.matchAll(/^export async function (\w+)/gm)) asyncNames.add(m[1]);
}
let hits = [];
for (const f of files.filter(f => /^tests-(tier|grid)/.test(f))) {
  const lines = fs.readFileSync(`${dir}/${f}`, "utf8").split("\n");
  lines.forEach((l, i) => {
    for (const m of l.matchAll(/\b(ok|equal)\(\s*(!?)\s*(?:[\w$]+\.)*([\w$]+)\(/g)) {
      if (asyncNames.has(m[3])) hits.push(`${f}:${i + 1} ${m[0]} ... ${l.trim().slice(0, 140)}`);
    }
  });
}
console.log(asyncNames.size, "async exports;", hits.length, "hits");
console.log(hits.slice(0, 40).join("\n"));
