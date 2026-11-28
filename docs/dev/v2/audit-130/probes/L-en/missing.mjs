// L-en probe: string literals in prod scripts shaped like a whole DRPG key that lang/en.json does not hold.
import fs from "node:fs";
import * as acorn from "../../../../../../audit/harness/node_modules/acorn/dist/acorn.mjs";
const en = JSON.parse(fs.readFileSync("lang/en.json","utf8"));
const has = k => { const v = k.split(".").reduce((o,s)=>o?.[s], en); if (v !== undefined) return true;
  // dotted leaf keys ("step.name") - walk greedily
  const segs=k.split("."); const rec=(o,i)=>{ if(i===segs.length) return true; if(!o||typeof o!=="object") return false;
    for(let j=segs.length;j>i;j--){ const kk=segs.slice(i,j).join("."); if(kk in o && rec(o[kk],j)) return true } return false }; return rec(en,0); };
const out=[];
for(const f of fs.readdirSync("scripts").filter(f=>f.endsWith(".mjs")&&!/^tests/.test(f))){
  const src=fs.readFileSync("scripts/"+f,"utf8");
  acorn.parse(src,{ecmaVersion:"latest",sourceType:"module",locations:true,onToken:t=>{
    if(t.type.label!=="string") return; const s=String(t.value);
    if(/^(DRPG|DAGGERHEART)\.[A-Za-z0-9_.-]+[A-Za-z0-9]$/.test(s) && !has(s)) out.push(`${f}:${t.loc.start.line} ${s}`);
  }});
}
console.log(out.length); console.log(out.join("\n"));
