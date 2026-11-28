/**
 * G-voice-1 probe (audit 1.2.130): does an honest Search on Eye wait for a pick card on the GM?
 *
 * roll-draw.mjs TRAIT_SOURCES' `search` row returns Eye at once only when `told === eye.trait` ("eye", the module's key);
 * the packet's `trait` is the roll's `options.roll.trait`, which Daggerheart's rollTrait sets to its own key
 * (action-pipeline.mjs:210, `TRAITS[k].dh`: "instinct"). Reads:
 *   A  on the GM, `expectedFor` for Aiko's Search with told "eye", "instinct" and null: ms and traitFrom;
 *   B  p1's real Search (performAction from p1's page): the record's trait/traitFrom and the GM's `drawTimings().drew`
 *      (`written`: ms from the packet in to the message written).
 */
export const layers = ["probe"];

export async function run({ gm, p1, check, note, phase, settle, repoUrl: REPO, IDS }) {
    const J = JSON.stringify;
    const aiko = IDS.aiko;
    phase("A: expectedFor by told");
    const a = await gm.eval(`const D = await import("${REPO}/scripts/roll-draw.mjs");
        const actor = game.actors.get("${aiko}"); const out = {};
        for (const told of ["eye", "instinct", null]) {
            const t0 = performance.now();
            const e = await D.expectedFor(actor, { actionKey: "search", context: {}, told });
            out[String(told)] = { ms: Math.round(performance.now() - t0), trait: e.trait, traitFrom: e.traitFrom };
        }
        return out;`, { timeout: 30000 });
    note("A", J(a));
    check("A: told 'instinct' (the DH key a real packet carries) waits longer than told 'eye'", (a.instinct?.ms ?? 0) > (a.eye?.ms ?? 0) + 1000, J(a));

    phase("B: p1's Search, drawn");
    await gm.eval(`await game.drpg.setClock({ chapter: 1, day: 1, session: 1, timeOfDay: "morning", phase: "dailyLife" });
        await game.drpg.resetAllActions(); return true;`, { timeout: 30000 });
    await settle(500);
    const before = await gm.eval(`const D = await import("${REPO}/scripts/roll-draw.mjs"); return D.drawTimings().drew.length;`);
    const b = await p1.eval(`let err = null; const t0 = performance.now();
        try { await game.drpg.performAction(game.actors.get("${aiko}"), "search", {}); } catch (e) { err = String(e?.message ?? e).slice(0, 200); }
        return { err, ms: Math.round(performance.now() - t0) };`, { timeout: 90000 });
    await settle(800);
    const rec = await gm.eval(`const D = await import("${REPO}/scripts/roll-draw.mjs"); const { rollStore } = await import("${REPO}/scripts/gm-stores.mjs");
        const rows = Object.values(rollStore.entries() ?? {}).filter(r => r.actorId === "${aiko}" && r.actionKey === "search");
        const r = rows.sort((x, y) => (y.at ?? 0) - (x.at ?? 0))[0] ?? null;
        return { record: r ? { trait: r.trait, traitFrom: r.legal?.traitFrom, legalTrait: r.legal?.trait } : null, drew: D.drawTimings().drew.slice(${before}) };`);
    note("B", J({ b, rec }));
    check("B: the GM's draw of p1's Search took over 1500 ms from packet to message", (rec.drew?.[0]?.written ?? 0) > 1500, J({ b, rec }));
    return { a, b, rec };
}
