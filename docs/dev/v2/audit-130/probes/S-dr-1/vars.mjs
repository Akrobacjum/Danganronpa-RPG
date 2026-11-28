import fs from 'fs'; import path from 'path';
const css = fs.readFileSync('styles/danganronpa.css','utf8').split('\n').slice(0,11431).join('\n');
const all = fs.readdirSync('styles').map(f=>fs.readFileSync('styles/'+f,'utf8')).join('\n');
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)])}
const js = walk('scripts').filter(f=>/\.(mjs|js|hbs|html)$/.test(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n');
const defs = new Set([...all.matchAll(/(--[\w-]+)\s*:/g)].map(m=>m[1]));
const jsdefs = new Set([...js.matchAll(/['"`](--[\w-]+)['"`]/g)].map(m=>m[1]));
const jsany = js;
const uses = {};
for (const m of css.matchAll(/var\(\s*(--[\w-]+)\s*(,)?/g)) { const n=m[1]; uses[n]=uses[n]||{n:0,fb:0}; uses[n].n++; if(m[2]) uses[n].fb++; }
for (const [n,u] of Object.entries(uses)) { if(!defs.has(n)) { const inJs = jsany.includes(n); console.log(n, JSON.stringify(u), inJs?'JS':'-'); } }
