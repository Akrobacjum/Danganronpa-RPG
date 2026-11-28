import fs from 'fs';
const css = fs.readFileSync('styles/danganronpa.css','utf8').split('\n');
const from=+process.argv[2]-1,to=+process.argv[3];
function walk(d){ return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=> e.isDirectory()? walk(d+'/'+e.name): [d+'/'+e.name]); }
const sheets = walk('styles').filter(f=>f.endsWith('.css')).map(f=>fs.readFileSync(f,'utf8').replace(/\/\*[\s\S]*?\*\//g,' ')).join('\n');
const scripts = walk('scripts').filter(f=>/\.mjs$/.test(f)&&!/tests/.test(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n');
const defined = new Set([...sheets.matchAll(/(--[\w-]+)\s*:/g)].map(m=>m[1]));
const part = css.slice(from,to).join('\n').replace(/\/\*[\s\S]*?\*\//g, m=>m.replace(/[^\n]/g,' ')).split('\n');
const seen=new Map();
part.forEach((l,i)=>{ for (const m of l.matchAll(/var\(\s*(--[\w-]+)\s*(,)?/g)) { const v=m[1]; if(defined.has(v)) continue; const key=v+(m[2]?' (fallback)':''); if(!seen.has(key)) seen.set(key,[]); seen.get(key).push(i+from+1);} });
for (const [k,ls] of seen) { const v=k.split(' ')[0]; const inJs = scripts.includes(v.slice(2)) ? 'JS-names-it' : 'nowhere'; console.log(k, inJs, ls.slice(0,6).join(','), ls.length); }
