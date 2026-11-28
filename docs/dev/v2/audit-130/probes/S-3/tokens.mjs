// S-3: which glyph tokens the glass rules read, and where each is declared (glass body block or :root only)
import fs from "node:fs";
const src = fs.readFileSync("styles/pixel-icons.css","utf8");
const lines = src.split("\n");
const root = new Set(), glass = new Set(); let blk = null;
lines.forEach((l, i) => {
  if (/^:root \{/.test(l)) blk = root; else if (/^body\.drpg-theme-stained-glass \{/.test(l)) blk = glass; else if (/^\}/.test(l)) blk = null;
  const m = blk && l.match(/^\s+--(drpg-pix-[a-z0-9-]+):/); if (m) { if (blk.has(m[1])) console.log("DUP decl", m[1], "line", i+1); blk.add(m[1]); }
});
const used = new Map();
lines.forEach((l, i) => { if (/^\s+--drpg-pix/.test(l)) return; for (const m of l.matchAll(/var\(--(drpg-pix-[a-z0-9-]+)\)/g)) used.set(m[1], (used.get(m[1])||[]).concat(i+1)); });
console.log("root", root.size, "glass", glass.size, "used", used.size);
for (const [n, ls] of used) if (!glass.has(n)) console.log("read by glass rule, not in glass block:", n, root.has(n) ? "(root/legacy drawing)" : "(NOWHERE in this file)", ls.slice(0,4).join(","));
const notUsed = [...glass].filter(n => !used.has(n));
console.log("glass-declared, read by no rule here:", notUsed.length, notUsed.join(" "));
