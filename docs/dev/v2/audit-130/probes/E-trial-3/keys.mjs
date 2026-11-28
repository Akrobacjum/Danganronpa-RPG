import fs from "node:fs";
const files = process.argv.slice(2);
const en = JSON.parse(fs.readFileSync("lang/en.json","utf8"));
const pl = JSON.parse(fs.readFileSync("lang/pl.json","utf8"));
const get = (o, k) => k.split(".").reduce((a, p) => (a && typeof a === "object" ? (Object.hasOwn(a,p)? a[p] : (Object.hasOwn(a,k)?a[k]:undefined)) : undefined), o);
const flat = (o, pre="", out={}) => { for (const [k,v] of Object.entries(o)) { const kk = pre?`${pre}.${k}`:k; if (v && typeof v==="object") flat(v,kk,out); else out[kk]=v; } return out; };
const fe = flat(en), fp = flat(pl);
for (const f of files) {
  const src = fs.readFileSync(f,"utf8");
  const plurals = new Set([...src.matchAll(/plural\(\s*["'`](DRPG\.[A-Za-z0-9_.]+)["'`]/g)].map(m=>m[1]));
  const keys = new Set([...src.matchAll(/["'`](DRPG\.[A-Za-z0-9_.]+)["'`]/g)].map(m=>m[1]));
  for (const k of keys) {
    if (plurals.has(k)) {
      for (const form of ["one","other"]) if (!(`${k}.${form}` in fe)) console.log(f, "EN plural missing", k, form);
      for (const form of ["one","few","many","other"]) if (!(`${k}.${form}` in fp)) console.log(f, "PL plural missing", k, form);
      continue;
    }
    if (!(k in fe)) console.log(f, "EN missing", k);
    if (!(k in fp)) console.log(f, "PL missing", k);
  }
  const tmpl = [...src.matchAll(/`(DRPG\.[A-Za-z0-9_.]*\$\{[^`]+)`/g)].map(m=>m[1]);
  if (tmpl.length) console.log(f, "templated:", [...new Set(tmpl)].join(" | "));
}
