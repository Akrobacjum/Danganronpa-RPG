/**
 * Audit 1.2.130, secrecy (second pass). A probe: a hidden stash (CORE-25: a row of the GMs' store `hiddenStashes`, sent
 * to its owner alone) and the item its owner stows in it, read on another player's console.
 * Run: cd audit/harness && node cluster.mjs ../../docs/dev/v2/audit-130/probes/P7-hidden-stash-item.mjs
 */
export const layers = ["probe"];
const MOD = "danganronpa-rpg";
export async function run({ gm, p1, p2, check, note, phase, settle, repoUrl, IDS }) {
    phase("stow");
    const room = await gm.eval(`return (await import("${repoUrl}/scripts/movement.mjs")).roomOfActor(game.actors.get("${IDS.aiko}"));`);
    const made = await gm.eval(`const V = await import("${repoUrl}/scripts/vault-store.mjs");
        const s = await V.setStash(${JSON.stringify(room)}, "${IDS.aiko}", { present: true, concealed: true, scene: canvas.scene });
        const INV = await import("${repoUrl}/scripts/inventory.mjs");
        const item = await INV.grantItem(game.actors.get("${IDS.aiko}"), { name: "Probe: a kitchen knife", category: "usable", tier: 1, override: true, quiet: true });
        return { stash: Boolean(s), itemId: item?.id ?? null };`, { timeout: 60000 });
    await settle(1500);
    const stowed = await p1.eval(`const R = await import("${repoUrl}/scripts/stash-reach.mjs"); const a = game.actors.get("${IDS.aiko}");
        return await R.stow(a, a.items.get("${made.itemId}"));`, { timeout: 60000 });
    await settle(1500);
    const onP2 = await p2.eval(`const V = await import("${repoUrl}/scripts/vault-store.mjs");
        const i = game.actors.get("${IDS.aiko}").items.get("${made.itemId}");
        return { location: i?.getFlag("${MOD}", "location") ?? null, stashRoom: i?.getFlag("${MOD}", "stashRoom") ?? null, name: i?.name ?? null,
            stashesSeen: (V.stashesIn?.(${JSON.stringify(room)}, canvas.scene) ?? null) };`);
    note(JSON.stringify({ room, made, stowed, onP2 }));
    check("p2 reads neither the hidden stash's room nor what is in it off Aiko's item", !(onP2.stashRoom === room && onP2.location === "vault"), JSON.stringify(onP2));
}
