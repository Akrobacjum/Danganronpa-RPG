/**
 * Audit 1.2.130, secrecy. A probe: an analysed Truth Bullet's reading, read off its holder's item by another player's
 * console - and whether "share without the analysis" (S0-ANSHARE, `analysis: false`) keeps it from the receiver.
 * Run: cd audit/harness && node cluster.mjs ../../docs/dev/v2/audit-130/probes/P5-reading-on-item.mjs
 */
export const layers = ["probe"];
const MOD = "danganronpa-rpg";
export async function run({ gm, p1, p2, p3, check, note, phase, settle, repoUrl, IDS }) {
    phase("read");
    const READING = "CANARY-AUDIT-READING-7";
    const made = await gm.eval(`const TB = await import("${repoUrl}/scripts/truth-bullets.mjs");
        const item = await game.drpg.createTruthBullet(game.actors.get("${IDS.aiko}"), { name: "Probe: a torn cuff", playerText: "A cuff, torn.",
            realType: "prep", gmNote: "probe", analyzedText: "${READING}", tiedToCrime: true, sourceAction: "directMurder" });
        const before = { text: item.getFlag("${MOD}", "analyzedText"), tied: item.getFlag("${MOD}", "tiedToCrime") };
        await TB.publishReading(item, TB.secretOf(item.uuid));
        await canvas.scene.tokens.get("TOKBOTAN00000000").update({ x: 320, y: 320 });
        return { id: item.id, before };`, { timeout: 60000 });
    await settle(1500);
    const shared = await p1.eval(`const B = await import("${repoUrl}/scripts/bridge-asks.mjs");
        const r = await B.requestShareBullet({ fromId: "${IDS.aiko}", toId: "${IDS.botan}", itemId: "${made.id}", analysis: false });
        return { ok: r.ok, refused: r.refused ?? null };`, { timeout: 60000 });
    await settle(2000);
    const read = who => `const out = [];
        for (const a of game.actors) for (const i of a.items) if (/torn cuff/i.test(i.name)) out.push({ actor: a.name, analyzed: i.getFlag("${MOD}", "analyzed") ?? null,
            text: i.getFlag("${MOD}", "analyzedText") ?? null, tied: i.getFlag("${MOD}", "tiedToCrime") ?? null, action: i.getFlag("${MOD}", "sourceAction") ?? null });
        return out;`;
    const onP2 = await p2.eval(read("p2")), onP3 = await p3.eval(read("p3"));
    note(JSON.stringify({ made, shared, onP2, onP3 }));
    const botanCopy = onP2.find(b => b.actor === "Botan Kage");
    const aikoOrig = onP2.find(b => b.actor === "Aiko Hoshino");
    check("p2: Botan's copy, shared without the analysis, is born unread", Boolean(botanCopy) && botanCopy.analyzed !== true && botanCopy.text !== READING, JSON.stringify(botanCopy));
    check("p2 (the receiver) cannot read the reading withheld from it off Aiko's item", !(aikoOrig && aikoOrig.text === READING), JSON.stringify(aikoOrig));
    check("p3 (a stranger) cannot read Aiko's reading off her item", !onP3.some(b => b.actor === "Aiko Hoshino" && b.text === READING), JSON.stringify(onP3));
}
