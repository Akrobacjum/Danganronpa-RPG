globalThis.game = { settings: { get: () => true }, i18n: { localize: k => k, format: k => k }, user: { isGM: true }, users: [], actors: [] };
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
globalThis.foundry = { utils: {} }; globalThis.CONFIG = {}; globalThis.ui = {};
const M = await import("../../../../../../scripts/motives.mjs");
const actor = { id: "A", type: "character" };
for (const status of ["open", "reported", "rejected", "done"]) {
  console.log(`pass of ${status}:`, M.ruleRefusal({ actor, kind: "personal", pass: true, motive: { status }, students: [actor] }));
}
