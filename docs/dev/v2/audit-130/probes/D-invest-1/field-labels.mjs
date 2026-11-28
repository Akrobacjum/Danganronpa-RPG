// D-invest-1 probe: which fields a Save can refuse (key rows, schema nodes, traces) have no FIELD_LABELS entry.
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../../../../../../scripts/investigation.mjs", import.meta.url), "utf8");
const block = src.slice(src.indexOf("const FIELD_LABELS = {"), src.indexOf("};", src.indexOf("const FIELD_LABELS = {")));
const labelled = new Set([...block.matchAll(/(\w+):\s*"DRPG\./g)].map(m => m[1]));
// schema node fields: name("x") and name(`x...`) and text("x", ...) in schemaEditor/zoneRows; readSchemaForm maps text -> gmText
const schema = new Set([...src.matchAll(/name\("(\w+)"\)/g)].map(m => m[1]).concat([...src.matchAll(/text\("(\w+)",/g)].map(m => m[1])));
schema.delete("text"); schema.add("gmText"); schema.add("inputs"); schema.add("refutes");
// check boxes via check("field", ...)
for (const m of src.matchAll(/check\("(\w+)",/g)) schema.add(m[1]);
const keyRow = ["name", "text", "analysis", "note", "token", "room", "vis", "author", "img", "scene"];
const trace = ["img", "name", "text", "analysis", "type", "vis", "faint", "crime", "reinf"];
const miss = list => [...new Set(list)].filter(f => !labelled.has(f)).sort();
console.log("labelled:", [...labelled].sort().join(","));
console.log("key rows missing:", miss(keyRow).join(","));
console.log("schema missing:", miss([...schema]).join(","));
console.log("traces missing:", miss(trace).join(",") || "(none)");
