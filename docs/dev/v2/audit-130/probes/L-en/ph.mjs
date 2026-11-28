// L-en probe: placeholders a call passes vs the ones the en text holds, for literal keys.
import fs from "node:fs"; import path from "node:path";
import * as acorn from "../../../../../../audit/harness/node_modules/acorn/dist/acorn.mjs";
const en = JSON.parse(fs.readFileSync("lang/en.json","utf8"));
const get = k => k.split(".").reduce((o,s)=>o?.[s], en);
const phs = s => new Set([...String(s).matchAll(/\{([A-Za-z0-9_]+)\}/g)].map(m=>m[1]));
const files = fs.readdirSync("scripts").filter(f=>f.endsWith(".mjs") && !/^tests/.test(f));
const out=[];
function walk(n, f, src){ if(!n||typeof n!=="object")return; if(Array.isArray(n)){n.forEach(x=>walk(x,f,src));return}
  if(n.type==="CallExpression"){
    const c=n.callee; const name = c.type==="MemberExpression"? (c.property.name) : c.name;
    if(["format","plural","t"].includes(name) && n.arguments.length>=2){
      const a0=n.arguments[0], a1=n.arguments[1];
      let key=null;
      if(a0.type==="Literal"&&typeof a0.value==="string") key=a0.value;
      else if(a0.type==="TemplateLiteral"&&a0.expressions.length===0) key=a0.quasis[0].value.cooked;
      if(key && key.startsWith("DRPG.") && a1.type==="ObjectExpression" && !a1.properties.some(p=>p.type==="SpreadElement")){
        const given=new Set(a1.properties.map(p=>p.key?.name ?? p.key?.value));
        const line = src.slice(0,n.start).split("\n").length;
        let texts=[];
        const v=get(key);
        if(typeof v==="string") texts=[[key,v]];
        else if(v&&typeof v==="object") texts=Object.entries(v).filter(([,x])=>typeof x==="string").map(([k,x])=>[key+"."+k,x]);
        else { out.push({f,line,key,problem:"no such key"}); }
        for(const [k,t] of texts){ const need=phs(t);
          const missing=[...need].filter(x=>!given.has(x)); const unused=[...given].filter(x=>!need.has(x));
          if(missing.length) out.push({f,line,key:k,problem:"missing",missing,given:[...given]});
          else if(unused.length) out.push({f,line,key:k,problem:"unused",unused});
        }
      }
    }
  }
  for(const k in n){ if(k!=="parent") { const v=n[k]; if(v&&typeof v==="object") walk(v,f,src);} }
}
for(const f of files){ const src=fs.readFileSync(path.join("scripts",f),"utf8");
  let ast; try{ ast=acorn.parse(src,{ecmaVersion:"latest",sourceType:"module"}) }catch(e){ console.error("parse",f,e.message); continue }
  walk(ast,f,src);
}
const by = p => out.filter(o=>o.problem===p);
console.log("missing",by("missing").length,"nokey",by("no such key").length,"unused",by("unused").length);
for(const o of [...by("no such key"),...by("missing")]) console.log(JSON.stringify(o));
fs.writeFileSync("docs/dev/v2/audit-130/probes/L-en/ph.json",JSON.stringify(out,null,1));
