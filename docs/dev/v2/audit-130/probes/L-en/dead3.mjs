// L-en probe, pass 3: string literals and template pieces only (comments out), prod scripts + module.json.
import fs from "node:fs"; import path from "node:path";
import * as acorn from "../../../../../../audit/harness/node_modules/acorn/dist/acorn.mjs";
const en = JSON.parse(fs.readFileSync("lang/en.json","utf8"));
const keys=[]; const walk=(o,p)=>{for(const[k,v]of Object.entries(o)){if(v&&typeof v==="object")walk(v,p+k+".");else keys.push(p+k)}}; walk(en,"");
const strs=[];
const files=fs.readdirSync("scripts").filter(f=>/\.(mjs|js)$/.test(f)&&!/^tests/.test(f));
for(const f of files){ const src=fs.readFileSync("scripts/"+f,"utf8");
  acorn.parse(src,{ecmaVersion:"latest",sourceType:"module",onToken:t=>{ if(t.type.label==="string"||t.type.label==="template") strs.push(String(t.value)); }});
}
strs.push(fs.readFileSync("module.json","utf8"));
const blob=strs.join("\u0001");
const plural=/\.(one|few|many|other)$/;
const dead=[];
const pres=new Set(); for(const s of strs){ if(/^[A-Za-z0-9_.]+\.$/.test(s)) pres.add(s); }
for(const k0 of keys){ if(k0.startsWith("DAGGERHEART.")) continue; const k=k0.replace(plural,"");
  if(blob.includes(k)) continue; const np=k.replace(/^DRPG\./,"");
  if(strs.includes(np)) continue;
  const segs=k.split("."); let pre=null;
  for(let i=segs.length-1;i>=2;i--){const p=segs.slice(0,i).join(".")+"."; if(pres.has(p)||pres.has(p.replace(/^DRPG\./,""))){pre=p;break}}
  const rest = pre? k.slice(pre.length): null;
  const restLit = rest!=null && (strs.includes(rest) || strs.includes(rest.split(".")[0]));
  dead.push({k:k0,pre,restLit});
}
const hard=dead.filter(d=>!d.pre), soft=dead.filter(d=>d.pre&&!d.restLit);
console.log("noPrefix",hard.length,"prefixButNoLiteral",soft.length);
console.log(hard.map(d=>d.k).join("\n"));
console.log("---soft");
console.log(soft.map(d=>d.pre+" | "+d.k.slice(d.pre.length)).join("\n"));
