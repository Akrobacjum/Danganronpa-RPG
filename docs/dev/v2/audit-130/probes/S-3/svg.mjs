// S-3: decode every data: SVG in the two sheets, check it is well formed and its paths parse
import fs from "node:fs";
for (const f of ["styles/pixel-icons.css","styles/stained-glass.css"]) {
  const src = fs.readFileSync(f,"utf8");
  const re = /--([a-z0-9-]+)\s*:\s*url\("data:image\/svg\+xml,([^"]*)"\)/g; let m, n=0, bad=[]; const names=new Map();
  while ((m=re.exec(src))) { n++; const name=m[1]; const line=src.slice(0,m.index).split("\n").length;
    let svg; try { svg=decodeURIComponent(m[2]); } catch(e){ bad.push([line,name,"decode"]); continue; }
    const vb=svg.match(/viewBox='([^']*)'/); if(!vb) bad.push([line,name,"no viewBox"]);
    const open=(svg.match(/<[a-z]/g)||[]).length, close=(svg.match(/<\/[a-z]+>|\/>/g)||[]).length; if(open!==close) bad.push([line,name,`tags ${open}/${close}`]);
    for (const d of svg.matchAll(/ d='([^']*)'/g)) { if(!/^[MmHhVvZzLl0-9.\s,-]*$/.test(d[1])) bad.push([line,name,"path chars "+d[1].replace(/[MmHhVvZzLl0-9.\s,-]/g,"").slice(0,10)]);
      // each rect-run: M x y h w v1 h-w z ; check the h after v1 is the negative of the first
      for (const r of d[1].matchAll(/M(-?[\d.]+) (-?[\d.]+)h(-?[\d.]+)v(-?[\d.]+)h(-?[\d.]+)z/g)) if (+r[3] !== -+r[5]) bad.push([line,name,"open rect "+r[0]]);
      if (vb) { const [x0,y0,w,h]=vb[1].split(/\s+/).map(Number); for (const r of d[1].matchAll(/M(-?[\d.]+) (-?[\d.]+)h(-?[\d.]+)v(-?[\d.]+)/g)) { const x=+r[1],y=+r[2],ww=+r[3],hh=+r[4]; if (x<x0||y<y0||x+ww>x0+w||y+hh>y0+h) { bad.push([line,name,`outside viewBox ${vb[1]}: ${r[0]}`]); break; } } }
    }
    const key=name+"@"; names.set(name,(names.get(name)||[]).concat(line));
  }
  console.log(f, "svgs", n, "bad", bad.length); for (const b of bad.slice(0,40)) console.log("  ", b.join(" | "));
}
