// L-en probe: which en keys no file of scripts/ (outside tests), module.json, styles names.
import fs from "node:fs"; import path from "node:path";
const root = process.cwd();
const en = JSON.parse(fs.readFileSync("lang/en.json","utf8"));
const keys=[]; const walk=(o,p)=>{for(const[k,v]of Object.entries(o)){if(v&&typeof v==="object")walk(v,p+k+".");else keys.push(p+k)}}; walk(en,"");
const files=[]; const rd=d=>{for(const f of fs.readdirSync(d)){const p=path.join(d,f);const s=fs.statSync(p);if(s.isDirectory())rd(p);else if(/\.(mjs|js|hbs|html|json)$/.test(f))files.push(p)}};
rd("scripts"); files.push("module.json");
const testRe=/tests/;
const prod=files.filter(f=>!testRe.test(path.basename(f))).map(f=>fs.readFileSync(f,"utf8")).join("\n");
const tests=files.filter(f=>testRe.test(path.basename(f))).map(f=>fs.readFileSync(f,"latin1")).join("\n");
// string literal pieces in prod
const lits=new Set(); for(const m of prod.matchAll(/["'`]([^"'`\n]{1,200})["'`]/g)) lits.add(m[1]);
const litArr=[...lits];
const out={full:0, nopfx:0, cand:[]};
const plural=/\.(one|few|many|other|zero|two)$/;
for(const k0 of keys){
  const k=k0.replace(plural,"");
  if(prod.includes(k)){out.full++;continue}
  const np=k.replace(/^DRPG\./,"");
  if(prod.includes('"'+np+'"')||prod.includes("'"+np+"'")||prod.includes("`"+np+"`")||prod.includes('"'+np+'.')||prod.includes("`"+np+".")){out.nopfx++;continue}
  // dynamic: some prefix literal ending with '.' + last segment as literal
  const segs=k.split(".");
  let dyn=null;
  for(let i=segs.length-1;i>=1;i--){const pre=segs.slice(0,i).join(".")+".";const preNp=pre.replace(/^DRPG\./,"");
    if(prod.includes(pre+"${")||prod.includes('"'+pre+'"')||prod.includes("`"+pre)||prod.includes("`"+preNp+"${")||prod.includes('"'+preNp+'"')||prod.includes("'"+pre+"'")||prod.includes("'"+preNp+"'")){dyn=pre;break}}
  const last=segs[segs.length-1];
  const lastLit=lits.has(last);
  out.cand.push({k:k0,dyn,lastLit,inTests:tests.includes(k)||tests.includes(np)});
}
const strict=out.cand.filter(c=>!c.dyn);
console.log(JSON.stringify({keys:keys.length,full:out.full,nopfx:out.nopfx,cand:out.cand.length,noPrefix:strict.length},null,0));
fs.writeFileSync(process.argv[2]||"/dev/stdout", JSON.stringify(out.cand,null,1));
