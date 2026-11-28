/**
 * Audit 1.2.130, secrecy (SECRECY.md). A probe, not a test: it records what each player's browser holds.
 *   A  the players' motives (motives.mjs): markers in a Personal and a Relationship Motive of Aiko's (p1), a hidden
 *      Monokuma Motive's words and penalty, p1's report and the GM's rejection; every player's dump scanned for them.
 *   B  forgeries from p2's console: a report for Aiko (not p2's), a forged `motives.mine` packet to p1, a GM-only row.
 *   C  a failed opening at the lights (D2-28): what a bystander's (p1's) browser records while the lights wait.
 * Run: cd audit/harness && node cluster.mjs ../../docs/dev/v2/audit-130/probes/P2-lights-wait.mjs
 */
import { scanDump } from "../../../../../audit/harness/lib/canary.mjs";

export const layers = ["probe"];
const MOD = "danganronpa-rpg";

export async function run({ gm, p1, p2, p3, check, note, phase, settle, dump, repoUrl, IDS }) {
    const out = {};
    const M = { personal: "CANARY-AUDIT-PERSONAL-1", relationship: "CANARY-AUDIT-RELATION-2", hidden: "CANARY-AUDIT-HIDDENMK-3",
        penalty: "CANARY-AUDIT-PENALTY-4", report: "CANARY-AUDIT-REPORT-5", reason: "CANARY-AUDIT-REASON-6" };
    const all = new Set(Object.values(M));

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
    /* p3 does not throw at once: the invitation waits (no auto answer), and p1 is read while the lights wait. */
    await p3.eval(`globalThis.__dialogAuto = false; return true;`);
    const ending = gm.eval(`const t = Date.now(); await game.drpg.endEclipse(); return { ms: Date.now() - t, eclipse: game.drpg.isEclipse(), state: game.drpg.murderState() };`, { timeout: 120000 });
    await settle(3000);
    out.during = await p1.eval(`const hud = document.querySelector("#drpg-hud");
        return { eclipse: game.drpg.isEclipse(), half: game.settings.get("${MOD}", "murderState"), clock: game.drpg.getClock(),
            hudText: (hud?.textContent ?? "").replace(/\\s+/g, " ").trim().slice(0, 300), bodyClasses: document.body.className,
            canMove: await (async () => { try { const mv = await import("${repoUrl}/scripts/movement.mjs"); return mv.moveRefused(canvas.scene.tokens.get("TOKAIKO000000000")); } catch (e) { return String(e).slice(0, 80); } })() };`);
    note("C during the wait, p1 holds: " + JSON.stringify(out.during));
    out.duringP2 = await p2.eval(`const hud = document.querySelector("#drpg-hud"); return { eclipse: game.drpg.isEclipse(), hudText: (hud?.textContent ?? "").replace(/\\s+/g, " ").trim().slice(0, 300) };`);
    note("C during the wait, p2 (victim) holds: " + JSON.stringify(out.duringP2));
    /* Now the killer's roll, failing, thrown as the GM's tracker would: Throw for the player. */
    await p3.eval(`globalThis.__forceRoll = { hope: 1, fear: 2 }; return true;`);
    await gm.eval(`const M = await import("${repoUrl}/scripts/murder.mjs"); await M.resolveKillerOpening({ total: 3, isCritical: false, withHope: false }); return true;`, { timeout: 60000 });
    const ended = await ending;
    await settle(1500);
    out.p1probe = await p1.eval(`const { contentOf } = await import("${repoUrl}/scripts/secret.mjs");
        const p = globalThis.__probe;
        const srcs = p.popups.map(x => { const m = game.messages.get(x.id); return m ? { id: x.id, rolls: m._source.rolls, flagsFull: m._source.flags?.["${MOD}"], content: String(m._source.content).slice(0, 200) } : null; }).filter(x => x && (x.rolls?.length || x.flagsFull?.drawn));
        return { ...p, srcs, words: p.popups.map(x => contentOf(game.messages.get(x.id) ?? {}).replace(/<[^>]+>/g, " ").replace(/\\s+/g, " ").trim().slice(0, 120)) };`);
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
