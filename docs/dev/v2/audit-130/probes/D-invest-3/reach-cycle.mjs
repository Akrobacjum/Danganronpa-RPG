// D-invest-3: case-schema.mjs `reachability` on a cycle - its header says a node on a cycle is never reachable.
globalThis.game ??= { user: { isGM: false }, settings: { get: () => ({}) }, i18n: { localize: k => k, format: k => k } };
globalThis.foundry ??= { utils: { randomID: () => "x" } };
globalThis.CONST ??= { DOCUMENT_OWNERSHIP_LEVELS: { NONE: 0, LIMITED: 1, OBSERVER: 2, OWNER: 3 }, USER_ROLES: { PLAYER: 1, TRUSTED: 2, ASSISTANT: 3, GAMEMASTER: 4 } };
globalThis.Hooks ??= { on() {}, once() {}, callAll() {} };
const S = await import("../../../../../../scripts/case-schema.mjs");
const graph = S.graphOf({ chapter: 1, traces: ["e1", "e2", "e3", "e4"].map(key => ({ key, type: "prep" })), rows: {
    A: { kind: "deduction", inputs: ["B", "e1", "e2"] }, B: { kind: "deduction", inputs: ["A", "e3", "e4"] } } });
const holders = { e1: ["s1"], e2: ["s1"], e3: ["s2"], e4: ["s2"] };
const r = S.reachability(graph, holders);
console.log("A", JSON.stringify(r.A), "B", JSON.stringify(r.B));
// order dependence: the same graph with the rows the other way round
const g2 = S.graphOf({ chapter: 1, traces: ["e1", "e2", "e3", "e4"].map(key => ({ key, type: "prep" })), rows: {
    B: { kind: "deduction", inputs: ["A", "e3"] }, A: { kind: "deduction", inputs: ["B", "e1", "e2"] } } });
const r2 = S.reachability(g2, holders);
console.log("order2 A", JSON.stringify(r2.A), "B", JSON.stringify(r2.B));
const g3 = S.graphOf({ chapter: 1, traces: ["e1", "e2", "e3", "e4"].map(key => ({ key, type: "prep" })), rows: {
    A: { kind: "deduction", inputs: ["B", "e1", "e2"] }, B: { kind: "deduction", inputs: ["A", "e3"] } } });
const r3 = S.reachability(g3, holders);
console.log("order3 A", JSON.stringify(r3.A), "B", JSON.stringify(r3.B));
