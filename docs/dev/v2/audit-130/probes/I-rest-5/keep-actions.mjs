// Probe: does keepActionsResource catch the dash spelling `-=actions`, which 14.370 does delete (LIVE-E30-01)?
globalThis.foundry = { data: { operators: { ForcedDeletion: class ForcedDeletion {} } } };
globalThis.Hooks = { on() {} };
globalThis.game = { settings: { get() { return false; } } };
globalThis.CONFIG = {};
const { keepActionsResource } = await import("../../../../../../scripts/resources.mjs");
const actor = { type: "character", name: "S" };
const a = { system: { resources: { actions: new foundry.data.operators.ForcedDeletion() } } };
console.log("operator:", keepActionsResource(actor, a), JSON.stringify(a));
const b = { system: { resources: { "-=actions": null } } };
console.log("dash:", keepActionsResource(actor, b), JSON.stringify(b));
