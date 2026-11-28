// Probe T1-9: R3958's `code` reading on the real sources, then with the cap's store and setting planted where they
// would live (gm-stores.mjs, settings.mjs). Comments are not stripped here (the planted lines are code either way).
import { readFileSync } from "node:fs";
const files = ["cleanup.mjs", "cleanup-reshape.mjs", "gm-stores.mjs", "settings.mjs", "window-scale.mjs"];
const read = plant => {
    const code = files.map(f => readFileSync(`scripts/${f}`, "utf8") + (plant[f] ?? ""));
    return [/tamperOverLimit/.test(code[0]), /tamperAttemptStore/.test(code[1]), /gmTamperAttempts/.test(code[2])];
};
console.log("as is   :", JSON.stringify(read({})));
console.log("planted :", JSON.stringify(read({ "gm-stores.mjs": "\nexport const tamperAttemptStore = defineGmStore({});\n",
    "settings.mjs": "\nregister(MODULE_ID, \"gmTamperAttempts\", {});\n" })));
