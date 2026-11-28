// Automated reads over lines A-B of lang/pl.json: placeholder sets, dashes, identical-to-English, English words.
import { execFileSync } from "node:child_process";
const out = execFileSync("node", [new URL("./dump.mjs", import.meta.url).pathname, process.argv[2] || "1-5286", "json"], { encoding: "utf8", maxBuffer: 1e8 });
const rows = out.trim().split("\n").map((l) => JSON.parse(l));
const ph = (s) => [...String(s).matchAll(/\{[^{}\s]+\}/g)].map((m) => m[0]).sort();
const r = { ph: [], dash: [], same: [], engl: [], noen: [], ellipsis: [], quotes: [] };
const EW = /\b(the|and|of|you|your|is|are|with|this|that|for|not|will|when|from|has|have|can|be|it|on|or)\b/;
for (const x of rows) {
  if (typeof x.en !== "string") { r.noen.push(x); continue; }
  const a = ph(x.en).join(","), b = ph(x.pl).join(",");
  const ua = [...new Set(ph(x.en))].join(","), ub = [...new Set(ph(x.pl))].join(",");
  if (ua !== ub) r.ph.push({ ...x, enPh: ua, plPh: ub });
  if (/[—–]/.test(x.pl)) r.dash.push(x);
  if (x.pl === x.en && /\s/.test(x.en) && x.en.length > 12) r.same.push(x);
  const plain = x.pl.replace(/\{[^}]*\}/g, "").replace(/<[^>]*>/g, "");
  if (EW.test(plain)) r.engl.push(x);
  if (/\.\.\./.test(x.pl) !== /\.\.\./.test(x.en) || /…/.test(x.pl) !== /…/.test(x.en)) r.ellipsis.push(x);
  if (/"[^"]+"/.test(x.pl.replace(/<[^>]*>/g, "")) || /“/.test(x.pl)) r.quotes.push(x);
}
for (const [k, v] of Object.entries(r)) { console.log(`== ${k}: ${v.length}`); for (const x of v) console.log(`${x.line} ${x.key}${x.enPh !== undefined ? ` EN[${x.enPh}] PL[${x.plPh}]` : ""}\n  E: ${typeof x.en === "string" ? x.en : JSON.stringify(x.en)}\n  P: ${x.pl}`); }
