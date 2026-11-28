import fs from "node:fs";
const src = fs.readFileSync("scripts/murder.mjs","utf8");
for (const m of src.matchAll(/export \{([^}]*)\} from "\.\/([^"]+)"/g)) {
  const names = m[1].split(",").map(s=>s.trim()).filter(Boolean);
  const mod = await import(new URL("../../../../../../scripts/"+m[2], import.meta.url)).catch(e=>null);
  const target = fs.readFileSync("scripts/"+m[2],"utf8");
  const missing = names.filter(n => !new RegExp(`export\\s+(async\\s+)?(function\\*?|const|let|class)\\s+${n}\\b|export\\s*\\{[^}]*\\b${n}\\b`).test(target));
  console.log(m[2], names.length, "missing:", missing.join(","));
}
