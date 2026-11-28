import fs from "node:fs";
const files = process.argv.slice(2);
const en = JSON.parse(fs.readFileSync("lang/en.json","utf8")), pl = JSON.parse(fs.readFileSync("lang/pl.json","utf8"));
const get = (o,k)=>k.split(".").reduce((a,p)=>a?.[p],o);
for (const f of files) {
  const src = fs.readFileSync(f,"utf8");
  for (const m of src.matchAll(/["'`](DRPG\.[A-Za-z0-9_.]+)["'`]/g)) {
    const k = m[1]; if (k.endsWith(".")) continue;
    const e = get(en,k), p = get(pl,k);
    const isObj = v => v && typeof v === "object";
    if (e===undefined || p===undefined) console.log(f, "MISSING", k, e===undefined?"en":"", p===undefined?"pl":"");
    else if (isObj(e)) { if (!("one" in e && "other" in e)) console.log(f,"OBJ",k); if (!(p.few && p.many)) console.log(f,"PL-PLURAL?",k, Object.keys(p)); }
  }
}
