/**
 * Scratch probe (audit A3, not part of the repo): the GM ending an Eclipse reloads while the lights wait for an opening
 * (D2-28 `awaitOpening`), then presses End the Eclipse again. What happens to the killer whose incident already runs?
 */
export const layers = ["ci"];

const J = value => JSON.stringify(value);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(read, done, ms = 8000, step = 200) {
    const end = Date.now() + ms;
    let value = await read();
    while (!done(value) && Date.now() < end) { await wait(step); value = await read(); }
    return value;
}

export async function run(api) {
    const { gm, p1, check, phase, settle, reload, primaryOn, repoUrl: REPO, IDS } = api;
    const imp = file => `await import("${REPO}/scripts/${file}")`;
    const PLACE = `{ teleport: true, movementAction: "displace", animate: false }`;
    const holdP1 = `globalThis.__aAsked = 0; const a = game.actors.get("${IDS.aiko}");
        a.rollTrait = function () { globalThis.__aAsked++; return new Promise(r => (globalThis.__aHeld ??= []).push(r)); }; return true;`;
    await settle(1500);
    phase("A3 lights reload");
    const out = {};
    await p1.eval(holdP1);
    await gm.eval(`const E = ${imp("eclipse.mjs")}, S = ${imp("gm-stores.mjs")};
        const tb = canvas.scene.tokens.find(t => t.actorId === "${IDS.botan}"); await tb.update({ x: 550, y: 450 }, ${PLACE});
        await E.startEclipse(); await new Promise(r => setTimeout(r, 800));
        await S.pendingMurderStore.patch("${IDS.aiko}", { room: "Dorm A", note: "", at: 1, approved: true, trait: "body", eclipse: E.eclipseId() });
        globalThis.__aEnd = E.endEclipse({ advance: false }).catch(e => String(e)); return E.eclipseId();`, { timeout: 60000 });
    out.waiting = await until(() => gm.eval(`const E = ${imp("eclipse.mjs")}, S = ${imp("gm-stores.mjs")};
        return { eclipse: E.isEclipse(), stage: game.drpg.murderState()?.stage ?? null, atLights: game.drpg.murderState()?.atLights ?? null,
            verdict: S.pendingMurderStore.get("${IDS.aiko}")?.verdict?.outcome ?? null };`), v => v.stage === "openingRoll" && v.verdict === "open", 15000);
    out.p1Asked = await p1.eval(`return globalThis.__aAsked ?? 0;`);
    // The GM's page reloads while the lights wait for Aiko's roll.
    out.reload = await reload("gm");
    await until(primaryOn, on => Object.values(on).every(v => v === IDS.gm), 15000);
    await settle(2500);
    out.afterReload = await gm.eval(`const E = ${imp("eclipse.mjs")}, S = ${imp("gm-stores.mjs")};
        return { eclipse: E.isEclipse(), stage: game.drpg.murderState()?.stage ?? null, row: S.pendingMurderStore.get("${IDS.aiko}") ?? null };`);
    // Variant 2: the opening's roll lands (fails) before the GM presses End again.
    out.failedFirst = await gm.eval(`const M = ${imp("murder-rules.mjs")}; await M.resolveKillerOpening({ total: 1, isCritical: false, withHope: false });
        await new Promise(r => setTimeout(r, 2500)); return { active: Boolean(game.drpg.murderState()?.active), stage: game.drpg.murderState()?.stage ?? null };`, { timeout: 60000 });
    const askedBefore = await p1.eval(`return globalThis.__aAsked ?? 0;`);
    // End the Eclipse again; if it waits for the opening, the opening fails 3 s later (as tier 2 T1 D2-28 does).
    const since = await p1.eval(`return game.messages.contents.length;`);
    const gmSince = await gm.eval(`return game.messages.contents.length;`);
    out.second = await gm.eval(`const E = ${imp("eclipse.mjs")}, M = ${imp("murder-rules.mjs")};
        const seen = [];
        setTimeout(() => { seen.push({ eclipseAtResult: E.isEclipse(), stage: game.drpg.murderState()?.stage ?? null });
            if (game.drpg.murderState()?.stage === "openingRoll") void M.resolveKillerOpening({ total: 1, isCritical: false, withHope: false }); }, 3000);
        const r = await E.endEclipse({ advance: false }).then(() => "ended", e => String(e));
        const immediately = { eclipse: E.isEclipse(), stage: game.drpg.murderState()?.stage ?? null };
        await new Promise(r => setTimeout(r, 4000));
        return { r, immediately, seen };`, { timeout: 90000 });
    await settle(2000);
    out.p1Words = await p1.eval(`const S = ${imp("secret.mjs")}; const words = [];
        for (const m of game.messages.contents.slice(${since})) words.push(String(await S.wordsOf(m, 1500) ?? "").replace(/<[^>]+>/g, " ").replace(/\\s+/g, " ").slice(0, 160));
        return words;`, { timeout: 60000 });
    out.gmWords = await gm.eval(`const S = ${imp("secret.mjs")}; const words = [];
        for (const m of game.messages.contents.slice(${gmSince})) words.push(String(await S.wordsOf(m, 1500) ?? "").replace(/<[^>]+>/g, " ").replace(/\\s+/g, " ").slice(0, 160));
        return words;`, { timeout: 60000 });
    out.actions = await gm.eval(`const a = game.actors.get("${IDS.aiko}"); return a.system.resources?.actions?.value ?? null;`);
    out.p1AskedAgain = (await p1.eval(`return globalThis.__aAsked ?? 0;`)) - askedBefore;
    console.log("A3EVIDENCE " + J(out));
    check("A3 probe ran", true, J(out));
    await gm.eval(`if (game.drpg.murderState()?.active) await game.drpg.endMurder({ reason: "suite", followUp: false }); return true;`, { timeout: 60000 });
    return out;
}
