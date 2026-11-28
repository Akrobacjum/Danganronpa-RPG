/**
 * Audit 1.2.130, secrecy. A probe: Monokuma's announcement to one room (announce.mjs, EXP-GM-08), read on a player
 * outside that room - what the new chat documents say of who was in it.
 * Run: cd audit/harness && node cluster.mjs ../../docs/dev/v2/audit-130/probes/P3-announce-room.mjs
 */
export const layers = ["probe"];
const MOD = "danganronpa-rpg";
export async function run({ gm, p1, p2, p3, check, note, phase, settle, repoUrl, IDS }) {
    phase("announce");
    const where = await gm.eval(`const mv = await import("${repoUrl}/scripts/movement.mjs");
        return { aiko: mv.roomOfActor(game.actors.get("${IDS.aiko}")), botan: mv.roomOfActor(game.actors.get("${IDS.botan}")), chie: mv.roomOfActor(game.actors.get("${IDS.chie}")) };`);
    const before = await p2.eval(`return game.messages.contents.map(m => m.id);`);
    const sent = await gm.eval(`return await game.drpg.announce({ to: "room", room: ${JSON.stringify(where.aiko)}, text: "probe words" });`, { timeout: 60000 });
    await settle(1500);
    const seen = await p2.eval(`const had = new Set(${JSON.stringify(before)});
        const { contentOf } = await import("${repoUrl}/scripts/secret.mjs");
        return game.messages.contents.filter(m => !had.has(m.id)).map(m => ({ whisper: m._source.whisper, speaker: m._source.speaker?.actor ?? null,
            flags: m._source.flags?.["${MOD}"] ?? {}, words: contentOf(m).replace(/<[^>]+>/g, " ").trim().slice(0, 60) }));`);
    note(JSON.stringify({ where, sent, seen }));
    const naming = seen.filter(m => (m.whisper ?? []).includes(IDS.p1) || JSON.stringify(m.flags).includes(IDS.p1));
    check("p2 (outside the room) reads no card naming who stood in it", naming.length === 0, JSON.stringify(naming));
}
