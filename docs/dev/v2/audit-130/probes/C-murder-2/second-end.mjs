/**
 * C-murder-2 probe: a second End the Eclipse while the lights wait for an opening roll (eclipse.mjs `awaitOpening`).
 * One GM browser presses twice (the same road a second GM or a reload takes: nothing guards endEclipseNow while
 * `isEclipse()` holds). Read: what the second end tells the killer, whether it moves the clock with the opening
 * still waiting, and whether the first end moves the clock a second time once the opening is over.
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
    const { gm, p1, check, phase, settle, repoUrl: REPO, IDS } = api;
    const imp = file => `await import("${REPO}/scripts/${file}")`;
    const PLACE = `{ teleport: true, movementAction: "displace", animate: false }`;
    const clockRead = `const c = game.settings.get("danganronpa-rpg", "clock"); return { day: c.day, timeOfDay: c.timeOfDay, eclipse: c.eclipse === true, session: c.session };`;
    const words = key => `const S = ${imp("secret.mjs")}; const said = game.i18n.localize("${key}"); let n = 0;
        for (const m of game.messages.contents.filter(m => (m.timestamp ?? 0) >= globalThis.__cm2From)) if (String(await S.wordsOf(m, 2000) ?? "").includes(said)) n++; return n;`;
    phase("second End the Eclipse during the lights' wait for the opening");
    await p1.eval(`globalThis.__cm2Asked = 0; const a = game.actors.get("${IDS.aiko}");
        a.rollTrait = function () { globalThis.__cm2Asked++; return new Promise(() => {}); }; return true;`);
    const start = await gm.eval(`const E = ${imp("eclipse.mjs")}, S = ${imp("gm-stores.mjs")};
        const tb = canvas.scene.tokens.find(t => t.actorId === "${IDS.botan}"); await tb.update({ x: 550, y: 450 }, ${PLACE});
        await E.startEclipse(); await new Promise(r => setTimeout(r, 800));
        await S.pendingMurderStore.patch("${IDS.aiko}", { room: "Dorm A", note: "", at: 1, approved: true, trait: "body", eclipse: E.eclipseId(),
            betrayal: null, proposed: null, receipt: null, verdict: null, lightsMark: null });
        globalThis.__cm2From = Date.now();
        const a = game.actors.get("${IDS.aiko}");
        const c = game.settings.get("danganronpa-rpg", "clock");
        globalThis.__cm2First = E.endEclipse().then(v => ({ v }), e => ({ e: String(e) }));
        return { clock: { day: c.day, timeOfDay: c.timeOfDay, eclipse: c.eclipse === true }, actions: a.system?.resources?.actions?.value ?? null,
            standings: await E.standingsOnPrimary(E.eclipseId()) };`, { timeout: 60000 });
    const stage = await until(() => gm.eval(`return game.drpg.murderState()?.stage ?? null;`), v => v === "openingRoll", 15000);
    const midClock = await gm.eval(clockRead);
    const second = await gm.eval(`const E = ${imp("eclipse.mjs")};
        const r = await Promise.race([E.endEclipse().then(v => ({ v }), e => ({ e: String(e) })), new Promise(res => setTimeout(() => res({ timeout: true }), 40000))]);
        return r;`, { timeout: 60000 });
    await settle(1500);
    const afterSecond = {
        clock: await gm.eval(clockRead),
        stage: await gm.eval(`return game.drpg.murderState()?.stage ?? null;`),
        refusedToKiller: await p1.eval(words("DRPG.Action.murderRefused")),
        secondToGms: await gm.eval(`const S = ${imp("secret.mjs")}; let n = 0; const said = game.i18n.format("DRPG.Action.murderSecondDeclaration", { killer: game.actors.get("${IDS.aiko}").name });
            for (const m of game.messages.contents.filter(m => (m.timestamp ?? 0) >= globalThis.__cm2From)) if (String(await S.wordsOf(m, 2000) ?? "").includes(said)) n++; return n;`),
        actions: await gm.eval(`return game.actors.get("${IDS.aiko}").system?.resources?.actions?.value ?? null;`),
        rowLeft: await gm.eval(`const S = ${imp("gm-stores.mjs")}; return S.pendingMurderStore.has("${IDS.aiko}");`)
    };
    // The opening ends (the incident closed), so the first end's wait is over and it goes on to its own clock.
    await gm.eval(`if (game.drpg.murderState()?.active) await game.drpg.endMurder({ reason: "suite", followUp: false }); return true;`, { timeout: 60000 });
    const first = await gm.eval(`return await Promise.race([globalThis.__cm2First, new Promise(res => setTimeout(() => res({ timeout: true }), 30000))]);`, { timeout: 60000 });
    await settle(1500);
    const afterFirst = await gm.eval(clockRead);
    const out = { start, stage, midClock, second, afterSecond, first, afterFirst };
    console.log("[C-murder-2]", J(out));
    check("probe: the second end leaves the waiting opening alone (expected by the code's comment) - false means the finding is red",
        afterSecond.refusedToKiller === 0 && afterSecond.clock.eclipse === true, J(out));
    check("probe: the clock moved once over both ends", J(afterFirst) !== J(midClock) && afterFirst.timeOfDay === afterSecond.clock.timeOfDay && afterFirst.day === afterSecond.clock.day, J(out));
    return out;
}
