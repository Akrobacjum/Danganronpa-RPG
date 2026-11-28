// I-rest-1 probe: a second clock change inside a flash's 220 ms leaves body.drpg-flicker on for good.
const classes = new Set();
globalThis.document = { body: { classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c) } } };
const T = await import("../../../../../../scripts/transitions.mjs");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const base = { day: 1, timeOfDay: "morning", phase: "dailyLife", eclipse: false };
globalThis.__clock = base;
// seen = base (registerTransitions without Hooks: call onClockHeard once to seed)
T.onClockHeard(base, { on: true, still: false, hidden: false });
const t1 = T.onClockHeard({ ...base, phase: "investigation" }, { on: true, still: false, hidden: false });
console.log("1st:", t1?.kind);
await sleep(30);   // the first flash (onset 0) is lit, its 220 ms removal pending
console.log("flicker lit after 30 ms:", classes.has("drpg-flicker"));
const t2 = T.onClockHeard({ ...base, phase: "investigation", timeOfDay: "noon" }, { on: true, still: false, hidden: false });
console.log("2nd:", t2?.kind);
await sleep(3500);
console.log("flicker still on 3.5 s later:", classes.has("drpg-flicker"));
