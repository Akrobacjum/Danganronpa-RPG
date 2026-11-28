/**
 * Audit 1.2.130, secrecy (SECRECY.md). A probe, not a test: it records what each player's browser holds.
 *   A  the players' motives (motives.mjs): markers in a Personal and a Relationship Motive of Aiko's (p1), a hidden
 *      Monokuma Motive's words and penalty, p1's report and the GM's rejection; every player's dump scanned for them.
 *   B  forgeries from p2's console: a report for Aiko (not p2's), a forged `motives.mine` packet to p1, a GM-only row.
 *   C  a failed opening at the lights (D2-28): what a bystander's (p1's) browser records while the lights wait.
 * Run: cd audit/harness && node cluster.mjs ../../docs/dev/v2/audit-130/probes/P1-motives-lights.mjs
 */
import { scanDump } from "../../../../../audit/harness/lib/canary.mjs";

export const layers = ["probe"];
const MOD = "danganronpa-rpg";

export async function run({ gm, p1, p2, p3, check, note, phase, settle, dump, repoUrl, IDS }) {
    const out = {};
    const M = { personal: "CANARY-AUDIT-PERSONAL-1", relationship: "CANARY-AUDIT-RELATION-2", hidden: "CANARY-AUDIT-HIDDENMK-3",
        penalty: "CANARY-AUDIT-PENALTY-4", report: "CANARY-AUDIT-REPORT-5", reason: "CANARY-AUDIT-REASON-6" };
    const all = new Set(Object.values(M));

    phase("A motives");
    out.set = await gm.eval(`const a = game.actors.get("${IDS.aiko}"), b = game.actors.get("${IDS.botan}");
        const r1 = await game.drpg.motives.set(a, "personal", "${M.personal}");
        const r2 = await game.drpg.motives.set(a, "relationship", "${M.relationship}", b);
        await game.drpg.setMotive({ text: "${M.hidden}", hidden: true, penalty: "${M.penalty}" });
        return { r1, r2, mk: game.drpg.motives.monokuma() };`, { timeout: 60000 });
    await settle(1500);
    out.p1sees = await p1.eval(`return game.drpg.motives.of("${IDS.aiko}");`);
    out.report = await p1.eval(`const B = await import("${repoUrl}/scripts/bridge-asks.mjs");
        const r = await B.requestMotiveReport({ actorId: "${IDS.aiko}", kind: "personal", text: "${M.report}" });
        return { ok: r.ok, refused: r.refused ?? null };`, { timeout: 60000 });
    await settle(1500);
    out.reject = await gm.eval(`return await game.drpg.motives.reject(game.actors.get("${IDS.aiko}"), "personal", "${M.reason}");`, { timeout: 60000 });
    await settle(1500);
    for (const p of [p1, p2, p3]) {
        const hits = scanDump(await dump(p.who), all);
        out[`hits_${p.who}`] = hits.map(h => `${h.marker} ${h.surface} ${h.where} ${h.path}`);
    }
    const strangers = [...out.hits_p2, ...out.hits_p3];
    check("A: no motive marker on p2 or p3", strangers.length === 0, JSON.stringify(strangers));
    check("A: p1 holds no hidden Monokuma words", !out.hits_p1.some(h => h.includes("HIDDENMK") || h.includes("PENALTY")), JSON.stringify(out.hits_p1));
    note(JSON.stringify({ set: out.set, p1sees: out.p1sees, report: out.report, reject: out.reject, p1: out.hits_p1 }));
    /* The metadata p2 holds of p1's motive: the cards about it, by their documents. */
    out.p2cards = await p2.eval(`return game.messages.contents.slice(-12).map(m => ({ id: m.id, speaker: m._source.speaker?.actor ?? null, alias: m._source.speaker?.alias ?? null,
        whisper: m._source.whisper, author: m._source.author, flags: Object.keys(m._source.flags?.["${MOD}"] ?? {}) }));`);
    note("p2's last cards: " + JSON.stringify(out.p2cards));

    phase("B forgeries");
    out.forgeReport = await p2.eval(`const B = await import("${repoUrl}/scripts/bridge-asks.mjs");
        const r = await B.requestMotiveReport({ actorId: "${IDS.aiko}", kind: "relationship", text: "forged" });
        return { ok: r.ok, refused: r.refused ?? null, reason: r.reason ?? null };`, { timeout: 60000 });
    out.forgeSet = await p2.eval(`const B = await import("${repoUrl}/scripts/bridge-asks.mjs");
        const r = await B.requestMotiveSet({ actorId: "${IDS.botan}", kind: "personal", text: "forged by p2" });
        return { ok: r.ok, refused: r.refused ?? null, reason: r.reason ?? null };`, { timeout: 60000 });
    out.forgeRule = await p2.eval(`const B = await import("${repoUrl}/scripts/bridge-asks.mjs");
        const r = await B.requestMotiveRule({ actorId: "${IDS.aiko}", kind: "relationship", pass: true });
        return { ok: r.ok, refused: r.refused ?? null, reason: r.reason ?? null };`, { timeout: 60000 });
    await p2.eval(`game.socket.emit("module.${MOD}", { action: "motives.mine", userId: "${IDS.p1}", rows: { "${IDS.aiko}": { personal: { text: "FORGED-BY-P2", status: "done" } } },
        stamps: { "${IDS.aiko}": Date.now() + 1e9 } }); return true;`);
    await settle(1200);
    out.afterForge = await p1.eval(`return game.drpg.motives.of("${IDS.aiko}");`);
    out.gmAfter = await gm.eval(`return game.drpg.motives.of("${IDS.aiko}");`);
    check("B: p2's report for Aiko, set and rule are refused", !out.forgeReport.ok && !out.forgeSet.ok && !out.forgeRule.ok, JSON.stringify([out.forgeReport, out.forgeSet, out.forgeRule]));
    check("B: p1's copy ignores p2's forged motives.mine", !JSON.stringify(out.afterForge).includes("FORGED-BY-P2"), JSON.stringify(out.afterForge));
    check("B: the GM's record is unchanged by p2", out.gmAfter?.relationship?.status === "open" && !JSON.stringify(out.gmAfter).includes("forged"), JSON.stringify(out.gmAfter));

    phase("C failed opening at the lights");
    await p1.eval(`globalThis.__probe = { halves: [], notes: [], popups: [], msgs: game.messages.size, t0: Date.now() };
        Hooks.on("updateSetting", s => { if (s?.key === "${MOD}.murderState") globalThis.__probe.halves.push({ t: Date.now() - globalThis.__probe.t0, v: JSON.parse(JSON.stringify(game.settings.get("${MOD}", "murderState") ?? {})) }); });
        for (const k of ["info", "warn", "error", "notify"]) { const f = ui.notifications[k]?.bind(ui.notifications); if (f) ui.notifications[k] = (m, ...r) => { globalThis.__probe.notes.push({ k, m: String(m).slice(0, 160), t: Date.now() - globalThis.__probe.t0 }); return f(m, ...r); }; }
        Hooks.on("createChatMessage", m => globalThis.__probe.popups.push({ t: Date.now() - globalThis.__probe.t0, id: m.id, speaker: m._source.speaker, whisper: m._source.whisper, author: m._source.author, flags: Object.keys(m._source.flags?.["${MOD}"] ?? {}) }));
        return true;`);
    const ecl = await gm.eval(`await game.drpg.startEclipse(); return game.drpg.isEclipse();`, { timeout: 60000 });
    await p3.eval(`const { parkDirectMurder } = await import("${repoUrl}/scripts/eclipse.mjs");
        await (await import("${repoUrl}/scripts/actions.mjs")).spendAction(game.actors.get("${IDS.chie}"), 1);
        await parkDirectMurder({ killerId: "${IDS.chie}", room: "Gym", note: "probe" });
        return true;`, { timeout: 60000 });
    await settle(1000);
    await gm.eval(`await game.drpg.ruleOnParkedMurder("${IDS.chie}", true); return true;`, { timeout: 60000 });
    for (const c of [p1, p2]) await c.eval(`globalThis.__dialogAuto = false; return true;`);
    await gm.eval(`await canvas.scene.tokens.get("TOKBOTAN00000000").update({ x: 500, y: 1400 }); return true;`);
    await p1.eval(`globalThis.__probe.lights = Date.now() - globalThis.__probe.t0; globalThis.__probe.msgsAtLights = game.messages.size; return true;`);
    /* A failing opening on p3: low Hope, high Fear. */
    await p3.eval(`globalThis.__forceRoll = { hope: 1, fear: 2 }; return true;`);
    const ended = await gm.eval(`const t = Date.now(); await game.drpg.endEclipse(); return { ms: Date.now() - t, eclipse: game.drpg.isEclipse(), state: game.drpg.murderState() };`, { timeout: 120000 });
    await settle(1500);
    out.p1probe = await p1.eval(`const { contentOf } = await import("${repoUrl}/scripts/secret.mjs");
        const p = globalThis.__probe;
        return { ...p, words: p.popups.map(x => contentOf(game.messages.get(x.id) ?? {}).replace(/<[^>]+>/g, " ").replace(/\\s+/g, " ").trim().slice(0, 120)) };`);
    out.p2words = await p2.eval(`const { contentOf } = await import("${repoUrl}/scripts/secret.mjs");
        return game.messages.contents.slice(-6).map(m => contentOf(m).replace(/<[^>]+>/g, " ").replace(/\\s+/g, " ").trim().slice(0, 120));`);
    note("C eclipse=" + ecl + " ended=" + JSON.stringify(ended));
    note("C p1 (bystander) recorded: " + JSON.stringify(out.p1probe));
    note("C p2 (victim) last words: " + JSON.stringify(out.p2words));
    const sawActive = out.p1probe.halves.some(h => h.v?.active);
    check("C: a bystander's (p1's) world half shows no incident opening and closing around a failed opening at the lights", !sawActive,
        JSON.stringify(out.p1probe.halves));
    await p3.eval(`delete globalThis.__forceRoll; return true;`);
    return out;
}
