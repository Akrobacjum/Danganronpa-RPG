// Probe (E-trial-2): every literal "DRPG.*" key in the chunk's files exists in en.json and pl.json; plural() keys have forms.
import fs from "node:fs";
const files = ["trial","sequence","chapter","vote","trial-progress","trial-zones-ui","trial-prompt"].map(f => `scripts/${f}.mjs`);
const en = JSON.parse(fs.readFileSync("lang/en.json","utf8")), pl = JSON.parse(fs.readFileSync("lang/pl.json","utf8"));
const get = (o, k) => k.split(".").reduce((a, p) => (a && typeof a === "object" ? a[p] : undefined), o);
const out = [];
for (const f of files) {
  const src = fs.readFileSync(f, "utf8");
  for (const m of src.matchAll(/["'`](DRPG\.[A-Za-z0-9_.]+[A-Za-z0-9_])["'`]/g)) {
    const k = m[1];
    const e = get(en, k), p = get(pl, k);
    const isPlural = new RegExp(`plural\\(\\s*["'\`]${k.replace(/\./g,"\\.")}["'\`]`).test(src);
    if (isPlural) {
      const miss = [["en",e,["one","other"]],["pl",p,["one","few","many","other"]]].flatMap(([l,v,forms]) => forms.filter(fm => !(v && typeof v === "object" && typeof v[fm] === "string")).map(fm => `${l}.${fm}`));
      if (miss.length) out.push(`${f}: plural ${k} missing ${miss.join(",")}`);
    } else if (typeof e !== "string" || typeof p !== "string") {
      if (!(e && typeof e === "object")) out.push(`${f}: ${k} en=${typeof e} pl=${typeof p}`);
    }
  }
}
console.log(out.length ? out.join("\n") : "all literal keys present");
