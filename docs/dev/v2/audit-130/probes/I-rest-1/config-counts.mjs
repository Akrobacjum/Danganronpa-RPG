// I-rest-1 probe: the counts config.mjs's comments write, read off the tables.
globalThis.game = { modules: new Map() };
const C = await import("../../../../../../scripts/config.mjs");
const ev = Object.values(C.SFX_EVENTS);
console.log("SFX_EVENTS rows:", ev.length, "vary:", ev.filter(e => e.vary).length, "no vary:", ev.filter(e => !e.vary).length);
const ov = Object.values(C.OVERFLOW.effects);
console.log("OVERFLOW effects:", ov.length);
console.log("DEFENSE rows:", Object.values(C.CRISIS_ACTIONS).filter(a => a.defense).length);
console.log("HOPE_CALLS tiles:", Object.values(C.HOPE_CALLS).filter(c => !c.inside).length);
console.log("TRAP watched:", Object.values(C.TRAP_TRIGGERS).filter(t => t.watch).length);
console.log("listen variants:", C.ACTIONS.listen.variants.length, "INFILTRATE rows:", Object.keys(C.INFILTRATE).length);
const exp = Object.keys(C).filter(k => k !== "DRPG");
console.log("exports:", exp.length, "in DRPG:", Object.keys(C.DRPG).length, "missing:", exp.filter(k => !(k in C.DRPG)));
// meddle odds at 11 with a double as a critical
let hit = 0; for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) if (a + b >= 11 || a === b) hit++;
console.log("meddle 11:", hit, (hit / 1.44).toFixed(1) + "%");
