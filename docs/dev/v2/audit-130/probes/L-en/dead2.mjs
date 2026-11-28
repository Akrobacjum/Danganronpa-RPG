// L-en probe, pass 2: candidates from cand.json (no full key in prod code), grouped by
// the deepest dynamic prefix ("<pre>${" in a template, or "<pre>" + ...) of at least two segments.
import fs from "node:fs"; import path from "node:path";
const cand = JSON.parse(fs.readFileSync("docs/dev/v2/audit-130/probes/L-en/cand.json","utf8"));
const files=[]; const rd=d=>{for(const f of fs.readdirSync(d)){const p=path.join(d,f);const s=fs.statSync(p);if(s.isDirectory())rd(p);else if(/\.(mjs|js|hbs|html|json)$/.test(f))files.push(p)}};
rd("scripts"); files.push("module.json");
const prodFiles=files.filter(f=>!/tests/.test(path.basename(f)));
const prod=prodFiles.map(f=>fs.readFileSync(f,"utf8")).join("\n");
const pres=new Set();
for(const m of prod.matchAll(/([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*\.)\$\{/g)) pres.add(m[1]);
for(const m of prod.matchAll(/["']([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*\.)["']\s*\+/g)) pres.add(m[1]);
for(const m of prod.matchAll(/["'`]([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)+\.)["'`]/g)) pres.add(m[1]); // prefix constants
const lits=new Set(); for(const m of prod.matchAll(/["'`]([A-Za-z0-9_]{1,60})["'`]/g)) lits.add(m[1]);
for(const m of prod.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*:/g)) lits.add(m[1]); // object keys (ids in config tables)
const plural=/\.(one|few|many|other)$/;
const res={nodyn:[],dyn:{}};
for(const c of cand){ const k=c.k.replace(plural,""); const segs=k.split(".");
  let hit=null;
  for(let i=segs.length-1;i>=2;i--){ const pre=segs.slice(0,i).join(".")+"."; const np=pre.replace(/^DRPG\./,"");
    if(pres.has(pre)||pres.has(np)){hit=pre;break} }
  if(!hit){ res.nodyn.push(c.k); continue }
  const rest=k.slice(hit.length).split(".")[0];
  const ok=lits.has(rest);
  (res.dyn[hit] ??= {ok:0,noLit:[]}); if(ok) res.dyn[hit].ok++; else res.dyn[hit].noLit.push(c.k);
}
console.log("nodyn",res.nodyn.length);
const noLit=Object.entries(res.dyn).flatMap(([p,v])=>v.noLit);
console.log("dyn prefixes",Object.keys(res.dyn).length,"noLit",noLit.length);
fs.writeFileSync("docs/dev/v2/audit-130/probes/L-en/dead2.json",JSON.stringify(res,null,1));
