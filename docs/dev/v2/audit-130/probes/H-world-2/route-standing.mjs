/* H-world-2 probe: is a lawful route of ONE update through two rooms (E39 A -> B -> C, 14.370's shape) read lawful by
   the primary's judge (movement.mjs judgeArrival / standingOf)? Built on 70-movement's setup. */
export const layers = ["probe"];
export const timeoutMs = 300000;
const MOD = "danganronpa-rpg";
const J = v => JSON.stringify(v);
const ROOMS = ["E39 A", "E39 B", "E39 C", "E39 D"];
const X0 = 200, W = 500, GAP = 20, Y0 = 2100, H = 600;
const T = "TOKAIKO000000000";
const spot = room => ({ x: X0 + ROOMS.indexOf(room) * (W + GAP) + 150, y: Y0 + 200 });
export async function run({ gm, p1, check, phase, settle, repoUrl, IDS }) {
    const imp = f => `await import("${repoUrl}/scripts/${f}")`;
    const stand = (room, actions) => gm.eval(`const { FLAGS } = ${imp("config.mjs")};
        const a = game.actors.get("${IDS.aiko}"), t = canvas.scene.tokens.get("${T}");
        await t.update(${J(spot(room))}, { teleport: true, movementAction: "displace", animate: false });
        await a.update({ "system.resources.actions.max": Math.max(${actions}, game.drpg.actionsMax(a)), "system.resources.actions.value": ${actions},
            ["flags.${MOD}." + FLAGS.freeMoveUsed]: true, ["flags.${MOD}." + FLAGS.freeMoveGrants]: 0, ["flags.${MOD}." + FLAGS.freeActionGrants]: 0 });
        await new Promise(r => setTimeout(r, 600)); return true;`, { timeout: 60000 });
    const read = () => gm.eval(`const M = ${imp("movement.mjs")};
        const t = canvas.scene.tokens.get("${T}"), s = M.standingOf(t);
        const unlawful = game.messages.contents.filter(m => String(m.content ?? "").includes('data-drpg-unlawful="${T}"')).length;
        return { room: M.roomOfToken(t), lawful: s?.lawful ?? null, reason: s?.reason ?? null, lawfulRoom: M.lawfulRoomOf(t), unlawfulCards: unlawful,
            actions: game.drpg.actionsLeft(game.actors.get("${IDS.aiko}")) };`, { timeout: 30000 });
    phase("setup");
    await gm.eval(`const { SETTINGS } = ${imp("settings.mjs")}, R = ${imp("rooms.mjs")};
        const t = canvas.scene.tokens.get("${T}"), a = game.actors.get("${IDS.aiko}");
        globalThis.__pw = { charge: game.settings.get("${MOD}", SETTINGS.chargeMovement), at: { x: t.x, y: t.y }, value: a.system.resources.actions.value, max: a.system.resources.actions.max, flags: foundry.utils.deepClone(a.flags["${MOD}"] ?? {}), clock: foundry.utils.deepClone(game.settings.get("${MOD}", SETTINGS.clock)) };
        await game.settings.set("${MOD}", SETTINGS.chargeMovement, true);
        await game.drpg.setClock({ chapter: 1, day: 1, session: 1, timeOfDay: "afternoon", phase: "dailyLife" });
        const made = await canvas.scene.createEmbeddedDocuments("Region", ${J(ROOMS)}.map((name, i) => ({ name,
            shapes: [{ type: "rectangle", x: ${X0} + i * ${W + GAP}, y: ${Y0}, width: ${W}, height: ${H} }], flags: { "${MOD}": { [R.ROOM_FLAG]: true } }, behaviors: [] })));
        globalThis.__pw.regions = made.map(r => r.id); return true;`, { timeout: 60000 });
    try {
        phase("two drags");
        await stand("E39 A", 3);
        for (const room of ["E39 B", "E39 C"]) { await p1.eval(`await canvas.scene.tokens.get("${T}").update(${J(spot(room))}); await new Promise(r => setTimeout(r, 900)); return true;`, { timeout: 30000 }); }
        await settle(800);
        const drags = await read();
        check("control: two drags A->B->C read lawful in C on the primary", drags.room === "E39 C" && drags.lawful === true, J(drags));
        phase("one move through B");
        await stand("E39 A", 3);
        await settle(600);
        const before = await read();
        await p1.eval(`await canvas.scene.tokens.get("${T}").move(${J(["E39 B", "E39 C"].map(spot))}); await new Promise(r => setTimeout(r, 1500)); return true;`, { timeout: 30000 });
        await settle(800);
        const route = await read();
        check("probe: one move A->(B)->C reads lawful in C on the primary, no unlawful card", route.room === "E39 C" && route.lawful === true && route.unlawfulCards === before.unlawfulCards, J({ before, route }));
    } finally {
        await gm.eval(`const w = globalThis.__pw ?? {}, { SETTINGS } = ${imp("settings.mjs")}, S = ${imp("gm-stores.mjs")};
            const a = game.actors.get("${IDS.aiko}");
            await canvas.scene.tokens.get("${T}")?.update(w.at, { teleport: true, movementAction: "displace", animate: false });
            await a.update({ "system.resources.actions.max": w.max, "system.resources.actions.value": w.value });
            for (const key of ["freeMoveUsed", "freeMoveGrants", "freeActionGrants"]) { if (key in w.flags) await a.setFlag("${MOD}", key, w.flags[key]); else if (a.getFlag("${MOD}", key) !== undefined) await a.unsetFlag("${MOD}", key); }
            if (S.crossingStore.has("${IDS.aiko}")) await S.crossingStore.drop("${IDS.aiko}");
            for (const id of w.regions ?? []) await canvas.scene.regions.get(id)?.delete();
            await game.settings.set("${MOD}", SETTINGS.chargeMovement, w.charge); await game.drpg.setClock(w.clock); return true;`, { timeout: 60000 }).catch(() => null);
    }
}
