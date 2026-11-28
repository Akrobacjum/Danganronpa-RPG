import fs from 'fs';
const css = fs.readFileSync('styles/danganronpa.css','utf8').split('\n');
const from=+process.argv[2]-1,to=+process.argv[3];
function walk(d){ return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=> e.isDirectory()? walk(d+'/'+e.name): [d+'/'+e.name]); }
const src = walk('scripts').filter(f=>/\.mjs$/.test(f)&&!/tests/.test(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n');
const part = css.slice(from,to).join('\n').replace(/\/\*[\s\S]*?\*\//g, m=>m.replace(/[^\n]/g,' ')).split('\n');
const seen=new Map();
part.forEach((l,i)=>{ if (/^\s*[-a-z]+\s*:[^{]*;\s*$/.test(l)) return; for (const m of l.matchAll(/#(drpg-[\w-]+)/g)) if(!seen.has(m[1])) seen.set(m[1],i+from+1); });
for (const [id,ln] of seen) { if (!new RegExp(`["'\`#]${id}["'\`]|${id.replace(/-/g,'\\-')}["'\`]`).test(src)) console.log(ln, id); }
