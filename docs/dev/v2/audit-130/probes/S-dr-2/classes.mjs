import fs from 'fs';
const css = fs.readFileSync('styles/danganronpa.css','utf8').split('\n');
const from = +process.argv[2]-1, to = +process.argv[3];
const part = css.slice(from,to).join('\n').replace(/\/\*[\s\S]*?\*\//g, m=>m.replace(/[^\n]/g,' '));
// gather sources
function walk(d){ return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=> e.isDirectory()? walk(d+'/'+e.name): [d+'/'+e.name]); }
const srcFiles = [...walk('scripts'), ...(fs.existsSync('templates')?walk('templates'):[])].filter(f=>/\.(mjs|js|hbs|html)$/.test(f));
const nonTest = srcFiles.filter(f=>!/scripts\/tests/.test(f));
const src = nonTest.map(f=>fs.readFileSync(f,'utf8').replace(/\/\*[\s\S]*?\*\//g,' ').replace(/(^|[^:])\/\/.*$/gm,'$1')).join('\n');
const allCss = fs.readdirSync('styles').filter(f=>f.endsWith('.css')).map(f=>fs.readFileSync('styles/'+f,'utf8')).join('\n');
// classes
const lines = part.split('\n');
const cls = new Map();
lines.forEach((l,i)=>{ if (/^\s*[-a-z]+\s*:/.test(l) && !/[{,]\s*$/.test(l)) return; for (const m of l.matchAll(/\.([a-zA-Z_][\w-]*)/g)) { if (/^\d/.test(m[1])) continue; if(!cls.has(m[1])) cls.set(m[1], i+from+1);} });
const out=[];
for (const [c,ln] of cls){
  const exact = new RegExp('(^|[^\\w-])'+c.replace(/[-]/g,'\\-')+'($|[^\\w-])');
  if (exact.test(src)) continue;
  // family prefix
  const fam = [...src.matchAll(/drpg-[a-z0-9-]*-(?=\$\{|["'`]\s*\+)/g)].map(m=>m[0]).filter(f=>c.startsWith(f) && f.length>5);
  out.push(`${ln}\t${c}\t${fam.length? 'family:'+[...new Set(fam)].join('|') : 'NONE'}`);
}
console.log(out.join('\n'));
