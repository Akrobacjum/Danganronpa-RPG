/**
 * Audit 1.2.130, secrecy (second pass). A probe of two forgeries from p1's console, each a raw packet on the module's
 * socket to the primary GM, read on the GM before and after:
 *   A  `project.progress` with `rollId: 1` (a number): the guard `guardCallProgress` reads the raw packet's rollId as
 *      "a roll is named", the sanitized copy reads it as no roll, so neither a roll nor a Call's payment is asked.
 *   B  `searchTokens.spend` then `searchTokens.takePlant` with no Search made: a trap's plant handed over, or its
 *      absence told, without a roll.
 * Run: cd audit/harness && node cluster.mjs ../../docs/dev/v2/audit-130/probes/P6-forged-progress-plant.mjs
 */
export const layers = ["probe"];
const MOD = "danganronpa-rpg";
export async function run({ gm, p1, check, note, phase, settle, repoUrl, IDS }) {
    const listen = `globalThis.__got = []; game.socket.on("module.${MOD}", p => { try { globalThis.__got.push(JSON.parse(JSON.stringify(p))); } catch {} }); return true;`;
    await p1.eval(listen);

    phase("A forged progress");
    const proj = await gm.eval(`const p = await game.drpg.createProject({ name: "Probe: the stage", target: 20 });
        const P = await import("${repoUrl}/scripts/projects.mjs");
        return { id: p?.id ?? null, before: P.allProjects?.().find?.(x => x.id === p?.id)?.current ?? null };`, { timeout: 60000 });
    const seeIt = await p1.eval(`const P = await import("${repoUrl}/scripts/projects.mjs"); const x = P.allProjects?.().find?.(x => x.id === "${proj.id}"); return x ? { progress: x.progress ?? null, room: x.room ?? null } : null;`);
    const handBefore = await gm.eval(`const a = game.actors.get("${IDS.aiko}"); return { hope: a.system.resources.hope.value, actions: (await import("${repoUrl}/scripts/actions.mjs")).actionsLeft(a) };`);
    const sent = [];
    for (const rollId of [1, true, null]) {
        const rid = "PROBE" + String(rollId).toUpperCase();
        await p1.eval(`game.socket.emit("module.${MOD}", { action: "project.progress", requestId: "${rid}", userId: game.user.id, countdownId: "${proj.id}",
            amount: 12, actorId: "${IDS.aiko}", rollId: ${JSON.stringify(rollId)} }, { recipients: ["${IDS.gm}"] }); return true;`);
        await settle(1500);
        const now = await gm.eval(`const P = await import("${repoUrl}/scripts/projects.mjs"); return P.allProjects?.().find?.(x => x.id === "${proj.id}")?.current ?? null;`);
        const replies = await p1.eval(`return globalThis.__got.filter(p => p.requestId === "${rid}").map(p => ({ action: p.action, ok: p.ok ?? null, refused: p.refused ?? p.reason ?? null }));`);
        sent.push({ rollId, progressAfter: now, replies });
    }
    const handAfter = await gm.eval(`const a = game.actors.get("${IDS.aiko}"); return { hope: a.system.resources.hope.value, actions: (await import("${repoUrl}/scripts/actions.mjs")).actionsLeft(a) };`);
    note(JSON.stringify({ proj, seeIt, handBefore, sent, handAfter }));
    check("A: a project.progress packet with rollId 1 adds nothing without a roll or a Call's payment", !(sent[0].progressAfter > (proj.before ?? 0)), JSON.stringify(sent[0]));

    phase("B plant without a Search");
    const room = await gm.eval(`return (await import("${repoUrl}/scripts/movement.mjs")).roomOfActor(game.actors.get("${IDS.aiko}"));`);
    const planted = await gm.eval(`const T = await import("${repoUrl}/scripts/traps.mjs");
        return await T.plantItem("PROBEPLANTPROJ01", ${JSON.stringify(room)}, { sceneId: canvas.scene.id, name: "Probe: a poisoned flask" });`, { timeout: 60000 });
    const spend = await p1.eval(`return await game.drpg.searchTokens.spend(${JSON.stringify(room)}, canvas.scene.id, { actorId: "${IDS.aiko}" });`, { timeout: 30000 });
    await p1.eval(`game.socket.emit("module.${MOD}", { action: "searchTokens.takePlant", requestId: "PROBEPLANT", userId: game.user.id, roomName: ${JSON.stringify(room)},
        sceneId: canvas.scene.id, actorId: "${IDS.aiko}" }, { recipients: ["${IDS.gm}"] }); return true;`);
    await settle(2000);
    const replies = await p1.eval(`return globalThis.__got.filter(p => p.requestId === "PROBEPLANT");`);
    const left = await gm.eval(`const S = await import("${repoUrl}/scripts/gm-stores.mjs"); return Object.keys(S.trapPlantStore?.entries?.() ?? {});`);
    const searchRolls = await gm.eval(`const S = await import("${repoUrl}/scripts/gm-stores.mjs"); return Object.values(S.rollStore.entries() ?? {}).filter(r => r?.actorId === "${IDS.aiko}" && r.actionKey === "search").length;`);
    note(JSON.stringify({ room, planted: Boolean(planted), spend, replies, plantsLeft: left, searchRollsOfAiko: searchRolls }));
    const handed = replies.some(p => JSON.stringify(p).includes("poisoned flask"));
    check("B: with no Search drawn, p1's console is handed no plant and told nothing of it", !handed, JSON.stringify(replies).slice(0, 600));
}
