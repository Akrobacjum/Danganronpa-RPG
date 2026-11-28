// Audit probe (not part of the repo): who each browser takes for the primary when a player loads while the
// primary GM is loading, and whether a player that loaded then accepts the acting primary's packets.
export const layers = ["probe"];
export const accounts = [
    { who: "gm2", id: "USERGM2E38000000", name: "Second GM", role: 4, character: null, color: "#66aaff", late: true }
];
const J = v => JSON.stringify(v);
const wait = ms => new Promise(r => setTimeout(r, ms));

export async function run(api) {
    const { gm, gm2, p1, check, note, connect, disconnect, primaryOn, IDS, repoUrl: REPO } = api;
    await connect("gm2");
    await wait(1500);
    const before = await primaryOn();
    note(`before: ${J(before)}`);
    // p1 and gm both leave; p1 starts booting first, gm connects (announced at once, D10) while p1 boots.
    await disconnect("p1");
    await disconnect("gm");
    await wait(500);
    const t0 = Date.now();
    const pBack = connect("p1");
    await wait(1500);
    const gBack = connect("gm");
    const samples = [];
    let pDone = false, gDone = false;
    pBack.then(() => { pDone = Date.now() - t0; });
    gBack.then(() => { gDone = Date.now() - t0; });
    while (!(pDone && gDone) && Date.now() - t0 < 60000) {
        try {
            const g2 = await gm2.eval(`const U = await import("${REPO}/scripts/utils.mjs"); return U.primaryGmId();`);
            const pp = pDone ? await p1.eval(`const U = await import("${REPO}/scripts/utils.mjs"); return U.primaryGmId();`) : null;
            samples.push([Date.now() - t0, pDone, gDone, { gm2: g2, p1: pp }]);
        } catch (err) { samples.push([Date.now() - t0, "err", String(err)]); }
        await wait(50);
    }
    const after = await primaryOn();
    note(`p1 back at ${pDone} ms, gm back at ${gDone} ms`);
    const split = samples.filter(s => s[3] && s[3].p1 && s[3].gm2 && s[3].p1 !== s[3].gm2);
    note(`samples where p1 and gm2 disagree: ${split.length} of ${samples.length}; first/last ${J(split[0])} ${J(split.at(-1))}`);
    note(`all samples (ms, p1Done, gmDone, primaryOn): ${J(samples.map(s => [s[0], s[1], s[2], s[3] && Object.fromEntries(Object.entries(s[3]).map(([k, v]) => [k, v === IDS.gm ? "gm" : v === "USERGM2E38000000" ? "gm2" : v]))]))}`);
    check("probe ran and everyone agrees at the end", Object.values(after).every(v => v === IDS.gm), J(after));
    return { samples, split: split.length, pDone, gDone };
}
