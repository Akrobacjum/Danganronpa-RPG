// T0-1: how many sites each floor-less tier-0 scan reads today (crude comment strip). A scan whose pattern stops
// matching (a rename) passes with nothing read, since none of these asserts a count.
import { readFileSync, readdirSync } from "node:fs";
const dir = new URL("../../../../../../scripts/", import.meta.url);
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
const files = readdirSync(dir).filter(f => f.endsWith(".mjs") && !f.startsWith("tests")).map(f => [f, strip(readFileSync(new URL(f, dir), "utf8"))]);
const count = (re, skip = () => false) => files.filter(([f]) => !skip(f)).reduce((n, [, t]) => n + (t.match(re) ?? []).length, 0);
console.log({
  R3_sfxFlags: count(/\bsfx:\s*(?:"([\w.]+)"|\{\s*key:\s*"([\w.]+)")/g) + count(/\bplaySfx\(\s*"([\w.]+)"/g),
  R5_playSfx: count(/\bplaySfx\(/g, f => f === "sfx.mjs" || f === "sfx-play.mjs"),
  R14_settingHooks: count(/Hooks\.on\("(updateSetting|clientSettingChanged)"/g),
  R15_contentReads: "negative by design",
  R16_chatCreate: count(/ChatMessage\.create\(/g, f => ["utils.mjs","windows.mjs","secret.mjs"].includes(f)),
  R18_useItem: count(/useItem\(/g, f => f === "use-items.mjs"),
  R23_docHooks: count(/Hooks\.on\(\s*"((?:create|update|delete)[A-Z]\w*)"/g),
  R129_srcAttrs: count(/src="\$\{/g),
  R46_gmRulingActions: count(/gmRulingActions\(actor,\s*([^)]*)\)/g)
});
