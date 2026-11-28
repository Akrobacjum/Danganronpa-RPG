// T0-3 probe: R1196's and R1259's "inside the step" reads bodyOf(fn, STEP) with no `until`,
// so it runs to the end of the function: a write AFTER the step's closing counts as inside it.
// bodyOf copied from scripts/tests-kit.mjs:1275 (must() reduced to throw).
const must = (c, m) => { if (!c) throw new Error(m); };
function bodyOf(src, marker, { until = null, length = null, back = null } = {}) {
    const text = String(src ?? ""); const at = text.indexOf(marker);
    must(at >= 0, "no marker");
    if (back !== null) return text.slice(Math.max(0, at - back), at);
    let end = text.length;
    if (until !== null) { end = text.indexOf(until, at + String(marker).length); must(end >= 0, "no until"); }
    else if (length !== null) end = at + length;
    return text.slice(at, end);
}
const WRITE = /game\.settings\.set\(\s*MODULE_ID\s*,\s*SETTINGS\.readyRound\b/g;
const outside = `export async function endRoundOnPrimary() {
    await serialWrite(READY_KEY, async () => {
        await game.settings.set(MODULE_ID, SETTINGS.readyRound, null);
    });
}`;
const planted = `export async function endRoundOnPrimary() {
    await serialWrite(READY_KEY, async () => {
        log("nothing here");
    });
    await game.settings.set(MODULE_ID, SETTINGS.readyRound, null);
}`;
for (const [name, fn] of [["write inside the step", outside], ["write AFTER the step (outside the queue)", planted]]) {
    const inStep = bodyOf(fn, "serialWrite(READY_KEY, async () => {");
    console.log(name, "->", JSON.stringify([(fn.match(WRITE) ?? []).length, (inStep.match(WRITE) ?? []).length]), "(R1196 expects [1, 1])");
}
// R1259's inStep, same shape
const END = /game\.settings\.set\(\s*MODULE_ID\s*,\s*SETTINGS\.chapterEnd\b/g;
const STEP = "chapterEnds.then(async () => {";
const count = (t, re) => (String(t ?? "").match(re) ?? []).length;
const fn2 = `async function endChapterNow() {
    chapterEnds = chapterEnds.then(async () => { await prepare(); });
    await game.settings.set(MODULE_ID, SETTINGS.chapterEnd, {});
}`;
console.log("R1259 inStep on a write after the step:", (fn2.includes(STEP) ? count(bodyOf(fn2, STEP), END) : 0) === count(fn2, END), "(true = read as 'step')");
