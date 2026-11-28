// Which Calls would run more than one of applyCall's branches (call-effects.mjs applyCall), so a later branch's
// NothingToDo/throw refunds a price after an earlier branch already applied.
globalThis.game = { i18n: { localize: k => k, format: k => k } };
const { HOPE_CALLS, DESPAIR_CALLS } = await import("../../../../../../scripts/config.mjs");
const B = ["grants", "grantsHope", "feedsOverflow", "damage", "progress", "freeMoves", "freeActions", "freeRest", "announces", "sealsRoom", "silences", "chains", "setsMotive", "gathersEveryone"];
for (const [kind, table] of [["hope", HOPE_CALLS], ["despair", DESPAIR_CALLS]]) for (const [k, c] of Object.entries(table)) {
    const on = B.filter(b => c[b]).concat(c.target === "item" ? ["item"] : []);
    if (on.length > 1) console.log(kind, k, on.join("+"));
}
console.log("done");
