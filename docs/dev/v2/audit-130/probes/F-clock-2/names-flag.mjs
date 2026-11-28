// F-clock-2: states.mjs touchesTracks - which spellings of a deleted flag count. Run from the repo root.
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
globalThis.foundry = { utils: { deepClone: x => structuredClone(x) } };
globalThis.CONFIG = {}; globalThis.game = { user: { isGM: true }, settings: { get() {} }, i18n: { localize: k => k } };
class ForcedDeletion {}
const S = await import("../../../../../../scripts/states.mjs");
const M = "danganronpa-rpg";
const cases = {
  keyForced: { flags: { [M]: { deceased: new ForcedDeletion() } } },
  keyDash: { flags: { [M]: { "-=deceased": null } } },
  wholeDash: { flags: { [`-=${M}`]: null } },
  wholeForced: { flags: { [M]: new ForcedDeletion() } }
};
for (const [k, c] of Object.entries(cases)) console.log(k, S.touchesTracks(c));
