import fs from "node:fs";
const PANE = /(^|[\s>+~])(\.drpg-redacted-pane|section\.tab|\.tab)(\[[^\]]*\])?$/;
for (const f of fs.readdirSync("styles")) {
  const css = fs.readFileSync("styles/" + f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const guilty = [];
  for (const m of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const [, sels, body] = m;
    if (!/(^|[\s;])display\s*:/.test(body)) continue;
    for (const s of sels.split(",")) { const one = s.trim().replace(/\s+/g, " "); if (!PANE.test(one)) continue; if (/\.active|:not\(/.test(one)) continue; guilty.push(one.slice(0, 90) + " => " + body.trim().slice(0, 60)); }
  }
  console.log(f, guilty.length, guilty.slice(0, 6));
}
