/**
 * Audit 1.2.130, secrecy. A probe: where a Truth Bullet copy came from (D2-30), read on a third player's console by the
 * real road - Aiko (p1) shares her bullet with Botan (p2) through the bridge (handover.mjs `shareBullet`) - from what
 * Foundry sends every browser: the actors' items and the chat documents. The origin's row itself is the GMs' (72-canary).
 * Run: cd audit/harness && node cluster.mjs ../../docs/dev/v2/audit-130/probes/P4-copy-origin.mjs
 */
export const layers = ["probe"];
const MOD = "danganronpa-rpg";
export async function run({ gm, p1, p2, p3, check, note, phase, settle, repoUrl, IDS }) {
    phase("share");
    const made = await gm.eval(`const item = await game.drpg.createTruthBullet(game.actors.get("${IDS.aiko}"), { name: "Probe: a bloody glove",
            playerText: "A glove, stiff with something dark.", realType: "prep", gmNote: "probe" });
        await canvas.scene.tokens.get("TOKBOTAN00000000").update({ x: 320, y: 320 });
        return item?.id ?? null;`, { timeout: 60000 });
    await settle(1500);
    const before = await p3.eval(`return game.messages.contents.map(m => m.id);`);
    const shared = await p1.eval(`const B = await import("${repoUrl}/scripts/bridge-asks.mjs");
        const r = await B.requestShareBullet({ fromId: "${IDS.aiko}", toId: "${IDS.botan}", itemId: "${made}" });
        return { ok: r.ok, refused: r.refused ?? null, reason: r.reason ?? null };`, { timeout: 60000 });
    await settle(2000);
    const seen = await p3.eval(`const had = new Set(${JSON.stringify(before)});
        const bullets = [];
        for (const a of game.actors) for (const i of a.items) if (/glove/i.test(i.name)) bullets.push({ actor: a.name, id: i.id, name: i.name,
            text: String(i.system?.description ?? "").replace(/<[^>]+>/g, " ").trim().slice(0, 60), created: i._source._stats?.createdTime ?? null,
            by: i._source._stats?.lastModifiedBy ?? null, flags: Object.keys(i._source.flags?.["${MOD}"] ?? {}) });
        const cards = game.messages.contents.filter(m => !had.has(m.id)).map(m => ({ speaker: m._source.speaker?.alias ?? null, whisper: m._source.whisper,
            flags: Object.keys(m._source.flags?.["${MOD}"] ?? {}) }));
        return { bullets, cards };`);
    note(JSON.stringify({ made, shared, seen }));
    const pair = seen.bullets.filter(b => b.actor === "Aiko Hoshino").length === 1 && seen.bullets.filter(b => b.actor === "Botan Kage").length === 1;
    const sameWords = pair && new Set(seen.bullets.map(b => b.name + "|" + b.text)).size === 1;
    check("p3: Botan's copy cannot be matched to Aiko's original from what p3's browser holds (same name and words on both actors' items, the copy created later)",
        !(pair && sameWords), JSON.stringify(seen.bullets));
}
