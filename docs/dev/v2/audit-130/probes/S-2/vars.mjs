import fs from "node:fs"; import path from "node:path";
const root = process.cwd();
const mine = ["styles/components.css","styles/narrow.css","styles/base.css","styles/motion.css"];
function walk(d, out=[]) { for (const e of fs.readdirSync(d,{withFileTypes:true})) { const p=path.join(d,e.name); if (e.isDirectory()) { if (!/node_modules|\.git/.test(p)) walk(p,out);} else out.push(p);} return out; }
const files = [...walk("styles"), ...walk("scripts")].filter(f=>/\.(css|mjs|hbs|html)$/.test(f));
const defined = new Set();
for (const f of files) { const t = fs.readFileSync(f,"utf8");
  for (const m of t.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) defined.add(m[1]);
  for (const m of t.matchAll(/["'`](--[a-zA-Z0-9_-]+)["'`]/g)) defined.add(m[1]);
  for (const m of t.matchAll(/setProperty\(\s*[`"'](--[a-zA-Z0-9_${}-]+)/g)) defined.add(m[1]);
}
for (const f of mine) { const lines = fs.readFileSync(f,"utf8").split("\n");
  lines.forEach((l,i)=>{ for (const m of l.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)\s*(,)?/g)) { if (!defined.has(m[1])) console.log(`${f}:${i+1} ${m[1]} ${m[2]?"(fallback)":"NO FALLBACK"}`); } });
}
