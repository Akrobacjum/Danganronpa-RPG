/**
 * Probe: the module's windows as the harness draws them, kept as HTML (E44 C1d, 04.11.2026).
 * ---------------------------------------------------------------------------
 *     node cluster.mjs probes/08-capture-windows.mjs                 (from audit/harness)
 *
 * Opens each window of WINDOWS on its client with real windows drawn (`__dialogWindows`, as tier 2 and the
 * scenarios draw them), in each listed state, waits for the application Foundry would register
 * (`foundry.applications.instances`), and keeps what it drew: the element's `outerHTML`, the title, the classes,
 * the footer's buttons (action, label, default) and the width it was given. Then it closes the window, so the next
 * one opens on a clean page, and writes audit/windows/<id>.html and audit/windows/manifest.json. A window that does
 * not open within its wait is written in the manifest as not captured, with what the opener answered or threw - never
 * left out. It asserts nothing (probes/README.md). Each opener runs with no answer given, and every window it opened
 * is closed unanswered, which every opener reads as dismissed; the GM's world dump (tests-kit.mjs worldDump) is read
 * before the first window and after the last, and what differs is written down as a note and in the evidence.
 *
 * PER TAB, AND THE PLAYER'S WINDOWS (E21 C1c, for the fit sweep: audit/style-sweep.mjs `--fit`). A window drawn with the
 * kit's tab bar is kept once per tab: as it opened (`<id>`), then each other tab pressed in the drawn window, through
 * the module's own wiring, and kept as `<id>--<key>` (the row names its window, `of`, and its `tab`); Room setup keeps
 * its one opener per tab (`perTab: false`). The player's action windows are opened on p1 through `performAction` on the
 * character p1 owns (Observe, Search, Analyze, Tamper, Rest, Projects, Palm), as `chooseVariant` draws them, and closed
 * unanswered (dismissed: no roll, no price). The notice history is kept again on p1 with 250 notices recorded first
 * (`before`; this browser's own history, no world write), and the room's description window as a phone opens it
 * (room-tile.mjs `openRoomWindow`). The incident tracker is captured as this world has it, with no incident: its empty
 * state since E47-C2 (until then it opened nothing without one, and opening one writes the world, which this probe
 * leaves as it found it).
 *
 * BY WINDOW, BY LANGUAGE, ELSEWHERE (E46 C0, 09.11.2026; E46-02: E46's and E47's groups each re-capture only their own
 * windows, and the comparison of STAGE E46 draws each window in Polish too). Three environment options:
 *     DRPG_CAPTURE_ONLY=give,bullet   only the windows of WINDOWS with those ids (a window's tabs come with it); the
 *                                     manifest's other rows are kept as they were and the named windows' rows rewritten,
 *                                     in WINDOWS's order (`mergeManifest`), and a file the named window no longer draws is
 *                                     removed - so two groups working in parallel each commit only their own rows. An id
 *                                     not in WINDOWS stops the run before the first window.
 *     DRPG_CAPTURE_LANG=pl            the module's language set to Polish on each capturing client first, as scenario
 *                                     50-lang does (`game.settings.set(MOD, "language", "pl")`, then i18n.mjs
 *                                     `applyModuleLanguage()`), and the setting put back to English after the last window
 *                                     (the strings stay Polish until the page reloads, as at a table); each row says
 *                                     `lang`. English is the default; a language other than English needs
 *                                     DRPG_CAPTURE_OUT, so the committed English captures are never overwritten.
 *     DRPG_CAPTURE_OUT=<dir>          the files and manifest.json written into <dir> (resolved from audit/harness) instead
 *                                     of audit/windows; with DRPG_CAPTURE_ONLY the manifest merged is <dir>'s own.
 * E46 C0 also adds four GM windows, each opened on the first student (monokuma.mjs `studentActors`) where it takes one,
 * with no state built and closed unanswered: the Give window (gm-items.mjs `gmGiveItemDialog`, kept per tab, so its
 * Give existing tab is `give--existing`), Give a Truth Bullet (`giveTruthBulletDialog`, per tab), the Students window
 * (gm-students.mjs `openWhoIsAliveDialog`) and the project manager (projects-ui.mjs `openProjectManager`).
 *
 * SEEDED (E49 A4, A5; 11.11.2026). Two windows are kept with the state their fault needs, built by the row's `before`
 * and taken away by its `after` (run once the window is closed, whatever the capture did): `item-tables--rooms`, Item
 * tables on its Room pools tab (`open`, the tab pressed before the capture) with a room pool of 41 names - 7 Murder
 * Weapons, 7 Cleaning Tools, 7 Tools, 9 Healing, 9 Sanity Relief from the module's own lists and 2 no tier pool holds,
 * the owner's screenshot of 10.11 ("Everything 39") and the unfiled pair - made as a RollTable and deleted after; and
 * `rooms-passages--rows`, Room setup's Passages tab with four rows on the working scene written into the GMs' passage
 * stores (passages-gm.mjs `PASSAGE_STORES`) and dropped after: a tunnel with its way picker and a student who knows it,
 * a public passage, a broken one and a closed one. Both names keep the window's `--` form with no `of` (a row of its
 * own, not a tab of another). The world dump around the run says what, if anything, the drop leaves behind.
 *
 * Read by audit/style-harness.html (one window a page, inside the module's sheets) and by E44's mockup round, whose
 * "today" is these captures. WHAT A CAPTURE IS NOT: the harness's DialogV2 draws its form and footer with no window
 * header (audit/harness/lib/shim.mjs `_renderHTML`), Foundry's own stylesheet is absent, and the content is the
 * harness's seeded world (audit/harness/lib/seed.mjs).
 */
import fs from "node:fs";
import path from "node:path";
import url from "node:url";

export const layers = ["probe"];

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const MOD = "danganronpa-rpg";
/* The three options of the header (E46 C0). */
const ONLY = (process.env.DRPG_CAPTURE_ONLY ?? "").split(",").map(id => id.trim()).filter(Boolean);
const LANG = (process.env.DRPG_CAPTURE_LANG ?? "").trim() || "en";
const OUT = process.env.DRPG_CAPTURE_OUT ? path.resolve(process.env.DRPG_CAPTURE_OUT) : path.resolve(HERE, "..", "..", "windows");
/* The first student, for the windows opened on one (E46 C0). */
const STUDENT = "const student = (await import(`${repoUrl}/scripts/monokuma.mjs`)).studentActors()[0];";

/*
 * The windows, each `{ id, client, module, call, press, click }`: the opener's module under scripts/ and the call made on it
 * (`m` is the module), on the GM unless `client` names a player; with `press`, the window the opener drew is a step on
 * the way, and the one its footer's button of that action opens is captured (Pre-season checks, from the Season checklist). The list is E44's mockup set as far as an opener
 * opens it with no state built first; a window that needs one (a trial running, a vote, a roll drawn with no GM) is
 * the mockup round's to build, not this probe's.
 */
// No "scenes" since E101 item 5: the Scenes are Season setup's part (`season-setup`, `season-setup--zones`).
const ROOM_TABS = ["bedrooms", "doors", "passages", "search", "rest", "stashes", "description", "fog"];
/* The player's action windows (E21 C1c): `performAction` on the character p1 owns, each window dismissed. */
const MINE = "game.actors.find(a => a.type === \"character\" && a.isOwner)";
const ACTION_WINDOWS = ["observe", "search", "analyze", "tamper", "rest", "project", "palm", "dynamic"];
/* gaps-radio's four (WINDOWS, at its end): Palm's one target, the ballot sent to p1, and a usable of no kind on p1's
   student. `__P1__` in a GM's step is p1's user id, filled in by `run`. */
const PALM_TARGET = "const C = await import(repoUrl + \"/scripts/config.mjs\"); const other = game.actors.find(a => a.type === \"character\" && !a.isOwner && !a.getFlag(\"danganronpa-rpg\", \"monokuma\"));";
const BALLOT_TO_P1 = "game.socket.emit(\"module.danganronpa-rpg\", { action: \"vote.open\", round: 0, picks: 1, candidates: game.actors.filter(a => a.type === \"character\" && !a.getFlag(\"danganronpa-rpg\", \"monokuma\")).slice(0, 4).map(a => ({ id: a.id, name: a.name, dead: false })) }, { recipients: [\"__P1__\"] });";
const P1_STUDENT = "const p1Student = game.actors.find(a => a.type === \"character\" && a.testUserPermission(game.users.get(\"__P1__\"), \"OWNER\"));";
const SEED_VIAL = `${P1_STUDENT} await p1Student.createEmbeddedDocuments("Item", [{ name: "Probe odd vial", type: "loot", system: { description: "", quantity: 1 }, flags: { "danganronpa-rpg": { category: "usable", tier: 1 } } }]);`;
const DROP_VIAL = `${P1_STUDENT} const vials = p1Student.items.filter(i => i.name === "Probe odd vial").map(i => i.id); if (vials.length) await p1Student.deleteEmbeddedDocuments("Item", vials);`;
/* TAKE FROM THE BODY (1.2.113; A113-C5-7): the first student p1 does not own, stood beside p1's and dead on a published
   death with `n` of the module's things on them (names from the item pools, so a row reads as a table's), for p1 to
   open the action's window on (anonymity.mjs `openBodyLoot`); revived, its things deleted and its token put back after. The
   body is picked on both clients by the same rule (the lowest id), so p1 opens the body the GM seeded. */
const LOOT_BODY = (owned) => `game.actors.filter(a => a.type === "character" && !a.getFlag("danganronpa-rpg", "monokuma") && !${owned}).sort((a, b) => a.id.localeCompare(b.id))[0]`;
const SEED_LOOT = n => `${P1_STUDENT} const P = await import(\`\${repoUrl}/scripts/tables-pools.mjs\`), INV = await import(\`\${repoUrl}/scripts/inventory.mjs\`);
    const C = await import(\`\${repoUrl}/scripts/chapter.mjs\`), Mv = await import(\`\${repoUrl}/scripts/movement.mjs\`);
    const body = ${LOOT_BODY("a.testUserPermission(game.users.get(\"__P1__\"), \"OWNER\")")};
    const scene = canvas.scene, tok = scene.tokens.find(t => t.actorId === body.id), mine = scene.tokens.find(t => t.actorId === p1Student.id);
    const room = Mv.roomOfToken(mine), at = tok ? { x: tok.x, y: tok.y } : null;
    if (tok && room) await tok.update(Mv.positionIn(room, tok), { teleport: true, movementAction: "displace", animate: false });
    await C.killCharacter(body, { secret: false, keepBullets: true });
    const pools = [["tool", P.ITEM_POOLS.tool], ["crimeTool", P.ITEM_POOLS.crimeTool], ["cleaningTool", P.ITEM_POOLS.cleaningTool]];
    const names = pools.flatMap(([category, tiers]) => [...new Set(Object.values(tiers).flat())].slice(0, 6).map(name => [category, name]));
    const made = [];
    for (const [category, name] of names.slice(0, ${n})) made.push((await INV.grantItem(body, { name, category, tier: 1, override: true, quiet: true }))?.id);
    await (await import(\`\${repoUrl}/scripts/sheet-audit.mjs\`)).sheetAuditIdle();
    globalThis.__probe08loot = { body: body.id, at, made: made.filter(Boolean) };`;
const DROP_LOOT = `const L = globalThis.__probe08loot; delete globalThis.__probe08loot;
    const C = await import(\`\${repoUrl}/scripts/chapter.mjs\`), body = game.actors.get(L?.body ?? "");
    if (body) {
        if (C.isDeadForGm(body)) await C.reviveCharacter(body, { quiet: true });
        const made = (L.made ?? []).filter(id => body.items.has(id));
        if (made.length) await body.deleteEmbeddedDocuments("Item", made);
        const tok = canvas.scene.tokens.find(t => t.actorId === body.id);
        if (tok && L.at) await tok.update(L.at, { teleport: true, movementAction: "displace", animate: false });
    }
    await (await import(\`\${repoUrl}/scripts/sheet-audit.mjs\`)).sheetAuditIdle();`;
/* On p1, before the capture watches: the body seen dead with its things (the GM's writes reach p1 a moment later). */
const LOOT_READY = `const S = await import(\`\${repoUrl}/scripts/settings.mjs\`); const lootBody = ${LOOT_BODY("a.isOwner")};
    for (let i = 0; i < 100 && !(S.isDeadForGm(lootBody) && lootBody.items.size); i++) await new Promise(r => setTimeout(r, 100));`;
/* 250 notices recorded on p1 before its history is opened (E21 C1c, the 11.10 amend A7): its own browser's history. */
const NOTICES_250 = "const h = await import(`${repoUrl}/scripts/notice-history.mjs`); for (let i = 1; i <= 250; i++) h.recordNotice({ kind: \"info\", source: \"mine\", state: i > 240 ? \"unread\" : \"read\", title: `Probe notice ${i}`, text: `The probe's notice number ${i}, one of 250.` });";
/* The seeds of the header's SEEDED (E49 A4, A5): each `before` keeps what it made on `globalThis.__probe08seed` for its
   `after`. */
const SEED_ROOM_POOL = `const P = await import(\`\${repoUrl}/scripts/tables-pools.mjs\`);
    const flat = tiers => [...new Set(Object.values(tiers).flat())];
    const names = [...new Set([...flat(P.ITEM_POOLS.crimeTool).slice(0, 7), ...flat(P.ITEM_POOLS.cleaningTool).slice(0, 7), ...flat(P.ITEM_POOLS.tool).slice(0, 7),
        ...flat(P.USABLE_GOALS.healing.pool).slice(0, 9), ...flat(P.USABLE_GOALS.stress.pool).slice(0, 9), "Probe brass key", "Probe odd sock"])];
    const table = await RollTable.create({ name: "Probe Furniture Shop", flags: { "danganronpa-rpg": { roomPool: true } },
        results: names.map((name, i) => ({ type: "text", name, text: name, description: name, range: [i + 1, i + 1], weight: 1 })) });
    globalThis.__probe08seed = { table: table.id };`;
const DROP_ROOM_POOL = "await game.tables.get(globalThis.__probe08seed?.table)?.delete(); delete globalThis.__probe08seed;";
const SEED_PASSAGES = `const PG = await import(\`\${repoUrl}/scripts/passages-gm.mjs\`);
    const U = await import(\`\${repoUrl}/scripts/utils.mjs\`);
    const [A, B] = (await import(\`\${repoUrl}/scripts/monokuma.mjs\`)).studentActors();
    const scene = U.workingScene(), st = PG.PASSAGE_STORES;
    const id = n => \`\${scene.id}.probe08p\${n}\`;
    const row = (n, rooms, extra = {}) => ({ sceneId: scene.id, level: null, shape: "wall", passageWallId: \`PROBE08WALL\${n}\`,
        passageSeg: { x1: 100 * n, y1: 400, x2: 100 * n + 66, y2: 400 }, rooms, state: "secret", startAccess: [], ...extra });
    await st.map.patchMany({
        [id(1)]: row(1, ["Jeweler's Shop", "Dorm"], { shape: "tunnel", ends: [{ x: 100, y: 400 }, { x: 900, y: 400 }], startAccess: B ? [B.id] : [] }),
        [id(2)]: row(2, ["Dorm", "Lab"], { public: true }),
        [id(3)]: row(3, ["Kitchen", "Dining Hall"], { state: "broken" }),
        [id(4)]: row(4, ["Library", "Art Room"], { state: "closed" })
    });
    const access = A ? { [\`\${id(1)}/\${A.id}\`]: { how: "gm", at: 1, by: { [game.user.id]: 1 } } } : {};
    await st.access.patchMany(access);
    globalThis.__probe08seed = { rows: [1, 2, 3, 4].map(id), access: Object.keys(access) };`;
const DROP_PASSAGES = `const st = (await import(\`\${repoUrl}/scripts/passages-gm.mjs\`)).PASSAGE_STORES;
    await st.access.dropMany(globalThis.__probe08seed?.access ?? []); await st.map.dropMany(globalThis.__probe08seed?.rows ?? []);
    delete globalThis.__probe08seed;`;
const VOICE_ON = `const AVM = "avclient-livekit", mod = game.modules.get(AVM);
    globalThis.__probe08voice = { mod, active: mod?.active, rtc: Object.getOwnPropertyDescriptor(game, "webrtc"), keys: Object.getOwnPropertyDescriptor(game, "keybindings") };
    if (mod) mod.active = true; else game.modules.set(AVM, { id: AVM, active: true, __probe08: true });
    const keys = game.keybindings;
    Object.defineProperty(game, "webrtc", { configurable: true, writable: true, value: { mode: 1,
        settings: { client: { audioSrc: "mic1", audioSink: "out1", voice: { mode: "ptt" } }, world: { mode: 1 }, set: async () => {} },
        client: { getAudioSources: async () => ({ mic1: "USB microphone (Blue Yeti)", mic2: "Built-in microphone" }),
            getAudioSinks: async () => ({ out1: "Headphones (USB)", out2: "Speakers" }) } } });
    Object.defineProperty(game, "keybindings", { configurable: true, writable: true, value: { get: (ns, k) => (ns === "core" && k === "pushToTalk" ? [{ key: "Backquote" }] : keys?.get?.(ns, k)) } });`;
const VOICE_OFF = `const v = globalThis.__probe08voice ?? {};
    if (v.mod) v.mod.active = v.active; else if (game.modules.get("avclient-livekit")?.__probe08) game.modules.delete("avclient-livekit");
    if (v.rtc) Object.defineProperty(game, "webrtc", v.rtc); else delete game.webrtc;
    if (v.keys) Object.defineProperty(game, "keybindings", v.keys); else delete game.keybindings;
    delete globalThis.__probe08voice;`;
/* E97 C5: the Investigation panel's Map view, with a small case seeded in the GMs' store (two deductions on the
   chapter's evidence, a counter, the solution) and dropped after; the view is the GM's own User flag, stubbed for the
   capture (`getFlag` answers "map" for it) rather than written, so the world dump is the same before and after. */
const SEED_CASE = `const CS = await import(\`\${repoUrl}/scripts/case-schema.mjs\`);
    const ch = (await import(\`\${repoUrl}/scripts/clock.mjs\`)).getClock().chapter;
    const ev = CS.caseGraph(ch).nodes.filter(n => n.evidence).map(n => n.id);
    const real = game.user.getFlag;
    /* E97 fix (12.11.2026): one Remnant with a long name and description, so a node's whole content is what the Map
       captures are measured on (audit/case-map-sweep.mjs); dropped with the case. */
    const R = await import(\`\${repoUrl}/scripts/remnants.mjs\`);
    const long = await R.placeRemnant({ type: "prep", visibility: "evident", x: 0, y: 0, scene: canvas.scene, chapter: ch, note: "probe 08 - a long Remnant" });
    if (long) await R.setRemnantPublic(long, { name: "The torn page of the library's lending ledger, with the last borrower's name scratched out",
        playerText: "A page torn from the ledger by the library desk. The last line is scratched out with a pen pressed hard enough to tear the paper, and the date beside it reads the night of the murder." });
    globalThis.__probe08case = { ch, real, long, ids: ["probe08-d1", "probe08-d2", "probe08-c1", "probe08-s1", "incident-probe08a"] };
    game.user.getFlag = function (scope, key) { return key === "investigationView" ? "map" : real.call(this, scope, key); };
    await CS.setCaseNode(ch, "probe08-d1", { kind: "deduction", label: "The killing was before 23:40, while the library was still lit and the desk lamp on", inputs: ev.slice(0, 2), mode: "debate",
        text: "The clock stopped at 23:40 when it fell, and the lamp's bulb was still warm when the body was found: whoever did it left before the night patrol." });
    await CS.setCaseNode(ch, "probe08-d2", { kind: "deduction", label: "The culprit came in with a key", inputs: ev.slice(1, 3) });
    await CS.setCaseNode(ch, "probe08-c1", { kind: "counter", label: "The clock could have stopped by itself", refutes: ["probe08-d1"] });
    await CS.setCaseNode(ch, "probe08-s1", { kind: "solution", label: "It was done in the library", inputs: ["probe08-d1", "probe08-d2"] });
    await CS.setCaseNode(ch, "incident-probe08a", { kind: "incident", label: "The broken display case", room: "Library" });
    await CS.setCaseMeta(ch, { askedAt: null, run: null });`;
const DROP_CASE = `const CS = await import(\`\${repoUrl}/scripts/case-schema.mjs\`);
    const c = globalThis.__probe08case;
    if (c) {
        for (const id of c.ids) await CS.dropCaseNode(c.ch, id);
        await CS.setCaseMeta(c.ch, { askedAt: null });
        game.user.getFlag = c.real;
        if (c.long) { const R = await import(\`\${repoUrl}/scripts/remnants.mjs\`); await R.dropRemnantSecret(c.long).catch(() => {}); await c.long.delete().catch(() => {}); }
    }
    delete globalThis.__probe08case;`;
/* The planner's plans (13.11.2026): a planned Prep Remnant, the planned Autopsy and a deduction planning a Straw Poll,
   over the same case, each a capture of its own with that node open; dropped after. E104: the planned Remnant with every
   field, a planned Final Truth and a planned Truth Bullet, in rooms the harness's school has (Storage, Gym), so their
   room selects show the plan. */
const SEED_PLAN = SEED_CASE + `
    await CS.setCaseNode(ch, "incident-probe08b", { kind: "incident", label: "The torn glove under the reading table", room: "Storage", type: "prep",
        text: "A left glove, its thumb torn, under the third reading table.", vis: "subtle", tie: "untied", reinforced: true,
        analysis: "The tear is fresh, and the leather smells of the library's floor polish.", note: "The culprit's spare glove." });
    /* E104: a planned Final Truth and a planned Truth Bullet, each with every field filled in */
    await CS.setCaseNode(ch, "final-probe08", { kind: "final", label: "The second key to the library", room: "Gym", vis: "hidden",
        text: "A brass key on a red string, the library's mark stamped on its bow.", analysis: "Cut last week: the edges are still sharp.",
        note: "It proves the culprit planned the night." });
    await CS.setCaseNode(ch, "bullet-probe08", { kind: "bullet", label: "The librarian's account", realType: "incident", shown: "real", vis: "evident",
        tied: true, text: "The librarian saw the lamp still on at 23:30.", analysis: "She heard the clock fall a few minutes later.",
        note: "Give it after the first trial debate.", recipient: game.actors.find(a => a.type === "character")?.id ?? "", tell: true });
    await CS.setCaseNode(ch, "autopsy", { kind: "autopsy", label: "Autopsy: one stab wound", text: "One stab wound to the back, between 23:00 and 23:40.",
        note: "The blade was the letter opener." });
    await CS.setCaseNode(ch, "probe08-d3", { kind: "deduction", label: "Someone else was in the library", mode: "straw",
        zoneQuestion: "Who left the library first?", zoneA: "The librarian", zoneB: "The night guard" });
    globalThis.__probe08case.ids.push("incident-probe08b", "autopsy", "probe08-d3", "final-probe08", "bullet-probe08");`;
/* 1.2.119 line P (20.11.2026; the owner: "Kodowanie kolorystyczne typów remnantów. Czytelność strzałek"): one placed
   Remnant of each type beside the case's own, and two deductions whose inputs cross the others' lines, so a capture shows
   every type's colour and arrows that cross; for audit/case-map-sweep.mjs --shots, before and after. Dropped after. */
const SEED_TYPES = SEED_CASE + `
    const RT = await import(\`\${repoUrl}/scripts/remnants.mjs\`);
    const placed = [];
    for (const [type, name] of [["key", "The library's spare key"], ["neutral", "Dust on the window sill"], ["faint", "A smudge on the door handle"],
        ["incident", "The shattered display case"], ["resolution", "A table wiped too clean"], ["autopsy", "The wound's angle"], ["final", "The second key's mould"]]) {
        const t = await RT.placeRemnant({ type, visibility: "evident", x: 0, y: 0, scene: canvas.scene, chapter: ch, note: "probe 08 - " + type });
        if (t) { await RT.setRemnantPublic(t, { name, playerText: "" }); placed.push(t); }
    }
    globalThis.__probe08case.extra = placed;
    const all = CS.caseGraph(ch).nodes.filter(n => n.evidence && !n.planned).map(n => n.id);
    await CS.setCaseNode(ch, "probe08-d4", { kind: "deduction", label: "The case was broken from inside", inputs: [all[0], all[all.length - 1], all[3]].filter(Boolean) });
    await CS.setCaseNode(ch, "probe08-d5", { kind: "deduction", label: "Somebody cleaned up after it", inputs: [all[all.length - 2], all[1], all[4]].filter(Boolean) });
    await CS.setCaseNode(ch, "probe08-s1", { kind: "solution", label: "It was done in the library", inputs: ["probe08-d1", "probe08-d2", "probe08-d4", "probe08-d5"] });
    globalThis.__probe08case.ids.push("probe08-d4", "probe08-d5");`;
const DROP_TYPES = `{
        const c = globalThis.__probe08case;
        const RT = await import(\`\${repoUrl}/scripts/remnants.mjs\`);
        for (const t of c?.extra ?? []) { await RT.dropRemnantSecret(t).catch(() => {}); await t.delete().catch(() => {}); }
    }
    ` + DROP_CASE;
/* 1.2.119 line P round 3 (20.11.2026; the owner's photo: lines on top of each other): the typed case with three more
   deductions resting on many Remnants each and a second counter, so the first gutter is crowded many to many. */
const SEED_CROWD = SEED_TYPES + `
    const many = CS.caseGraph(ch).nodes.filter(n => n.evidence && !n.planned).map(n => n.id);
    await CS.setCaseNode(ch, "probe08-d6", { kind: "deduction", label: "The key was copied before the night", inputs: many.filter((_, i) => i % 2 === 0) });
    await CS.setCaseNode(ch, "probe08-d7", { kind: "deduction", label: "Two people were in the library", inputs: many.filter((_, i) => i % 3 !== 1) });
    await CS.setCaseNode(ch, "probe08-d8", { kind: "deduction", label: "The case was staged", inputs: many.slice(1, 7) });
    await CS.setCaseNode(ch, "probe08-c2", { kind: "counter", label: "The guard had a key too", refutes: ["probe08-d6"] });
    await CS.setCaseNode(ch, "probe08-s1", { kind: "solution", label: "It was done in the library", inputs: ["probe08-d1", "probe08-d2", "probe08-d4", "probe08-d5", "probe08-d6", "probe08-d7", "probe08-d8"] });
    globalThis.__probe08case.ids.push("probe08-d6", "probe08-d7", "probe08-d8", "probe08-c2");`;
/* 1.2.119 line P round 4 (20.11.2026; the owner: a deduction coloured by its Class Trial mode): the typed case with its
   deductions given three modes - d1 Nonstop Debate as it was, d4 Testimony, d5 Panic Round - and d2 none. */
const SEED_MODES = SEED_TYPES + `
    await CS.setCaseNode(ch, "probe08-d4", { mode: "testimony" });
    await CS.setCaseNode(ch, "probe08-d5", { mode: "panic" });`;
/* 1.2.119 (the sound item, 20.11.2026; the owner: "Aktualnie mam np. monocub changes - 2 files, ale nie moge usunac pliku
   ktory mnie juz nie interesuje"): Monocub changes given three files, its row's list unfolded on the Effects tab; the
   event's own value put back after. */
const SEED_SFX = `const X = await import(\`\${repoUrl}/scripts/sfx.mjs\`);
    globalThis.__probe08sfx = game.settings.get("danganronpa-rpg", "sfxMap")?.monocub ?? null;
    await X.setSoundFor("monocub", "sounds/monocub/turn-in.ogg | sounds/monocub/turn-out.ogg | https://example.invalid/fx/old%20chime.mp3");`;
const DROP_SFX = `const X = await import(\`\${repoUrl}/scripts/sfx.mjs\`);
    await X.setSoundFor("monocub", globalThis.__probe08sfx ?? null);
    delete globalThis.__probe08sfx;`;
/* The Mastermind's window with a Mastermind named (the line claude/refresh-120, 21.11.2026; the coordinator's ask after
   the audit's probe 44): its Give Hope box (`.drpg-mm-live`) is drawn only then, so without a seed probes 42-44 never
   reached it - and its build returned the box's inside on v1.2.119 (claude/hopebox-120). The first student named, and
   who was named before (none, in the harness world) put back after: the GM store's own write. */
const SEED_MASTERMIND = `const MM = await import(\`\${repoUrl}/scripts/mastermind.mjs\`);
    const { studentActors } = await import(\`\${repoUrl}/scripts/monokuma.mjs\`);
    globalThis.__probe08mm = { actor: MM.mastermindActor()?.id ?? null, lair: MM.mastermindLair() };
    await MM.setMastermind(studentActors()[0]);`;
const DROP_MASTERMIND = `const MM = await import(\`\${repoUrl}/scripts/mastermind.mjs\`);
    const was = globalThis.__probe08mm ?? { actor: null, lair: null };
    if (was.actor) await MM.setMastermind(game.actors.get(was.actor), { room: was.lair });
    else await MM.clearMastermind();
    delete globalThis.__probe08mm;`;
/* 1.2.120 line P (N119-6; the owner asked for Move up / Move down to set the order by hand): the typed case under the
   sort "kind", a deduction of the second column open (its Move buttons shown), kept as it stands and after its Move down
   is pressed; the chapter's sort and kept order put back after. For audit/case-map-sweep.mjs --shots (docs/dev/p120). */
const SEED_MOVE = SEED_TYPES + `
    globalThis.__probe08case.meta = CS.caseMetaOf(CS.caseRows(ch).meta);
    await CS.setCaseMeta(ch, { sort: "kind" });`;
/* 1.2.120 line P (the owner: "Linie w planerze - niech omijaja nodes"): the typed case with a deduction resting on a
   deduction and on two Remnants, and the solution resting on it and on a Remnant, so lines skip one column and two; for
   audit/case-map-sweep.mjs's through read and its shots. Dropped after. */
const SEED_LANES = SEED_TYPES + `
    const placedEv = CS.caseGraph(ch).nodes.filter(n => n.evidence && !n.planned).map(n => n.id);
    await CS.setCaseNode(ch, "probe08-e1", { kind: "deduction", label: "The display case was opened with the spare key", inputs: ["probe08-d4", placedEv[2], placedEv[placedEv.length - 1]].filter(Boolean) });
    await CS.setCaseNode(ch, "probe08-s1", { kind: "solution", label: "It was done in the library", inputs: ["probe08-d1", "probe08-e1", placedEv[5]].filter(Boolean) });
    globalThis.__probe08case.ids.push("probe08-e1");`;
const DROP_MOVE = `{
        const m = globalThis.__probe08case?.meta;
        if (m) await (await import(\`\${repoUrl}/scripts/case-schema.mjs\`)).setCaseMeta(globalThis.__probe08case.ch, { sort: m.sort ?? null, manual: m.manual ?? {} });
    }
    ` + DROP_TYPES;
/* E99 C5: the trial's Case schema window over the same case, a deduction ticked and two nodes given a startable mode;
   the ticks and the modes taken back after. */
const SEED_TRIAL = SEED_CASE + `
    await CS.setCaseNode(globalThis.__probe08case.ch, "probe08-d2", { mode: "testimony" });
    await CS.setCaseNode(globalThis.__probe08case.ch, "probe08-s1", { mode: "closing" });
    await CS.setCaseTick(globalThis.__probe08case.ch, "probe08-d1", true);`;
const DROP_TRIAL = `await (await import(\`\${repoUrl}/scripts/case-schema.mjs\`)).setCaseTick(globalThis.__probe08case.ch, "probe08-d1", false);
    ` + DROP_CASE;
/* E99 C5 placed, round 3b: the console in a running Class Trial - a debate's floor (the bar), then an Objection on it -
   over the same case; the clock, the floor and the record put back after. */
const RUN_TRIAL = `globalThis.__probe08trial = { clock: foundry.utils.deepClone(game.settings.get("danganronpa-rpg", "clock")),
        queue: foundry.utils.deepClone(game.settings.get("danganronpa-rpg", "trialQueue") ?? {}),
        progress: foundry.utils.deepClone(game.settings.get("danganronpa-rpg", "trialProgress") ?? {}) };
    await game.drpg.setClock({ phase: "classTrial" });
    await game.drpg.startFloor();`;
const OBJECT = `const F = await import(\`\${repoUrl}/scripts/trial-floor.mjs\`);
    const two = game.actors.filter(a => a.type === "character" && a.hasPlayerOwner).slice(0, 2);
    if (two.length === 2) await F.openObjection(two[0].id, two[1].id);`;
/* E99 round 7 (the owner, 12.11.2026: the verdict and the chapter's end as steps of the flow): a running trial with no floor
   at the vote's last stages - the count, the verdict given, the summary sent - each a patch of the trial's record. */
const STAGE_TRIAL = patch => `globalThis.__probe08trial = { clock: foundry.utils.deepClone(game.settings.get("danganronpa-rpg", "clock")),
        queue: foundry.utils.deepClone(game.settings.get("danganronpa-rpg", "trialQueue") ?? {}),
        progress: foundry.utils.deepClone(game.settings.get("danganronpa-rpg", "trialProgress") ?? {}) };
    await game.drpg.setClock({ phase: "classTrial" });
    await (await import(\`\${repoUrl}/scripts/vote.mjs\`)).setTrialProgress(${patch});`;
const STOP_TRIAL = `const F = await import(\`\${repoUrl}/scripts/trial-floor.mjs\`);
    await F.endFloor().catch(() => {});
    const t = globalThis.__probe08trial;
    if (t) { await game.settings.set("danganronpa-rpg", "trialQueue", t.queue); await game.settings.set("danganronpa-rpg", "trialProgress", t.progress);
        await game.settings.set("danganronpa-rpg", "clock", t.clock); }
    delete globalThis.__probe08trial;
    `;
/* E73 C7: a hall of the probe's own linked with Zone A and Zone B, three students' tokens on stands, the phase the trial's
   (`SEED_HALL`); a Straw Poll running on it (`SEED_STRAW`); a Logic Dive set in the GMs' store (`SEED_DIVE`); two Findings
   in the record (`SEED_FINDINGS`). Each taken back by its DROP: the floor closed, the roles, the clock and the record as
   they were, the hall and the set gone. */
const SEED_HALL = `const { getClock, setClock } = await import(\`\${repoUrl}/scripts/clock.mjs\`);
    const keepRoles = foundry.utils.deepClone(game.settings.get("danganronpa-rpg", "sceneRoles") ?? {});
    const keepProgress = foundry.utils.deepClone(game.settings.get("danganronpa-rpg", "trialProgress") ?? {});
    const keepClock = foundry.utils.deepClone(getClock());
    const hall = await Scene.create({ name: "Probe trial hall", width: 2000, height: 1000, grid: { size: 100 }, active: false, navigation: false });
    const [za, zb] = await hall.createEmbeddedDocuments("Region", [
        { name: "Left stands", shapes: [{ type: "rectangle", x: 0, y: 0, width: 1000, height: 1000 }], behaviors: [] },
        { name: "Right stands", shapes: [{ type: "rectangle", x: 1000, y: 0, width: 1000, height: 1000 }], behaviors: [] }]);
    const students = game.actors.filter(a => a.type === "character" && !a.getFlag("danganronpa-rpg", "monokuma")).slice(0, 3);
    await hall.createEmbeddedDocuments("Token", students.map((a, i) => ({ actorId: a.id, actorLink: true, name: a.name, x: i ? 1100 + i * 200 : 100, y: 100, width: 1, height: 1 })));
    await game.settings.set("danganronpa-rpg", "sceneRoles", { ...keepRoles, trial: hall.id, zones: { a: za.id, b: zb.id } });
    (await import(\`\${repoUrl}/scripts/rooms.mjs\`)).forgetSceneRoles();
    await setClock({ ...keepClock, phase: "classTrial" });
    await game.settings.set("danganronpa-rpg", "trialQueue", {});
    globalThis.__probe08hall = { hall: hall.id, keepRoles, keepProgress, keepClock };`;
const DROP_HALL = `const h = globalThis.__probe08hall;
    if (h) {
        const F = await import(\`\${repoUrl}/scripts/trial-floor.mjs\`);
        if (F.trialFloor()) await F.endFloor();
        await game.settings.set("danganronpa-rpg", "trialQueue", {});
        await game.settings.set("danganronpa-rpg", "sceneRoles", h.keepRoles);
        (await import(\`\${repoUrl}/scripts/rooms.mjs\`)).forgetSceneRoles();
        await game.settings.set("danganronpa-rpg", "trialProgress", h.keepProgress);
        await (await import(\`\${repoUrl}/scripts/clock.mjs\`)).setClock(h.keepClock);
        await game.scenes.get(h.hall)?.delete();
        const fresh = game.messages.filter(m => m.timestamp >= (h.at ?? Date.now())).map(m => m.id);
        if (fresh.length) await ChatMessage.deleteDocuments(fresh);
    }
    delete globalThis.__probe08hall;`;
const SEED_STRAW = SEED_HALL + `
    globalThis.__probe08hall.at = Date.now();
    await game.drpg.startStrawPoll({ question: "Was the library locked from inside?", a: "Inside", b: "Outside" });`;
/* E73 round 4 (the coordinator, 12.11: shots of mockup B "in a running debate and with an Objection up"): a Nonstop Debate
   on the probe's hall (`SEED_DEBATE`), and one of its students objecting to another (`SEED_OBJECTION`); DROP_HALL closes
   the floor and puts the record back. */
const SEED_DEBATE = SEED_HALL + `
    globalThis.__probe08hall.at = Date.now();
    await (await import(\`\${repoUrl}/scripts/trial-floor.mjs\`)).startFloor({ topic: "Who locked the library?" });`;
const SEED_OBJECTION = SEED_DEBATE + `
    await (await import(\`\${repoUrl}/scripts/trial-floor.mjs\`)).openObjection(students[0].id, students[1].id);`;
const SEED_DIVE = `const { diveSetStore } = await import(\`\${repoUrl}/scripts/gm-stores.mjs\`);
    await diveSetStore.patch("probe08set", { name: "The library door", conclusion: "The door was locked from inside", made: Date.now(), questions: [
        { question: "Was the window shut?", a: "Shut", b: "Open", truth: "a" }, { question: "When was the door locked?", a: "At night", b: "In the morning", truth: "a" }] });`;
const DROP_DIVE = `await (await import(\`\${repoUrl}/scripts/gm-stores.mjs\`)).diveSetStore.drop("probe08set");`;
const SEED_FINDINGS = `globalThis.__probe08findings = foundry.utils.deepClone(game.settings.get("danganronpa-rpg", "trialProgress") ?? {});
    await game.settings.set("danganronpa-rpg", "trialProgress", { ...globalThis.__probe08findings, findings: [
        { id: "probe08f1", text: "Inside", question: "Was the library locked from inside?", mode: "straw", confirmed: true, at: 1 },
        { id: "probe08f2", text: "The door was locked from inside", mode: "dive", confirmed: false, at: 2 }] });`;
const DROP_FINDINGS = `if (globalThis.__probe08findings) await game.settings.set("danganronpa-rpg", "trialProgress", globalThis.__probe08findings);
    delete globalThis.__probe08findings;`;
/* E64-inv (12.11.2026): the realization preview after a run - its Undo shows only while a run's marks stand
   (case-realize.mjs `realizationFooter`). A mark written to the case's meta row for the capture, no Remnant placed;
   taken off before the case is dropped. */
const SEED_MADE = SEED_CASE + `
    { const CS = await import(\`\${repoUrl}/scripts/case-schema.mjs\`); await CS.setCaseMeta(globalThis.__probe08case.ch, { made: { "probe08Scene.probe08Token": { run: "probe08", slot: 0 } }, run: "probe08" }); }`;
const DROP_MADE = `{ const CS = await import(\`\${repoUrl}/scripts/case-schema.mjs\`); await CS.setCaseMeta(globalThis.__probe08case.ch, { made: {}, run: null }); }
    ` + DROP_CASE;
export const WINDOWS = [
    ...ROOM_TABS.map(tab => ({ id: `rooms-${tab}`, module: "room-setup.mjs", call: `m.openRoomSetupDialog({ tab: ${JSON.stringify(tab)} })`, perTab: false })),
    // E49 A5: Passages with four rows seeded (the header's SEEDED).
    { id: "rooms-passages--rows", module: "room-setup.mjs", before: SEED_PASSAGES, after: DROP_PASSAGES, perTab: false, call: "m.openRoomSetupDialog({ tab: \"passages\" })" },
    { id: "sound", module: "sound-panel.mjs", call: "m.openSoundDialog()" },
    { id: "sound--files", module: "sound-panel.mjs", before: SEED_SFX, after: DROP_SFX, perTab: false,
      click: ['nav.drpg-tabs [data-drpg-tab-key="effects"]', 'tr[data-drpg-sfx="monocub"] [data-drpg-sfx-files]'], call: "m.openSoundDialog()" },
    { id: "despair-flow", module: "gm-team-dialog.mjs", call: "m.openGmTeamDialog()" },
    { id: "season-setup", module: "season-setup.mjs", call: "m.openSeasonSetup()" },
    // The Season checklist, Season setup's lower half until E49 A1e, and Pre-season checks from its footer since.
    { id: "season-checklist", module: "season-setup.mjs", call: "m.openSeasonChecklist()" },
    /* E101 item 2: Pre-season checks are the checklist's further checks, filled under its rows once the window stands - the
       page keeps its id (audit/style-baseline.json and R1323's pages name it) and is the checklist with them drawn
       (`waitFor`); their technical lines are Foundry and modules, from the Debug log. */
    { id: "pre-season-checks", module: "season-setup.mjs", call: "m.openSeasonChecklist()", waitFor: "[data-drpg-season-more] [data-drpg-check-part=\"anonymity\"]" },
    { id: "foundry-report", module: "season-setup.mjs", call: "m.openFoundryReport()" },
    { id: "investigation", module: "investigation.mjs", call: "m.openInvestigationDashboard({ view: \"table\" })" },
    { id: "investigation--map", module: "investigation.mjs", before: SEED_CASE, after: DROP_CASE, perTab: false, call: "m.openInvestigationDashboard()" },
    { id: "investigation--map-node", module: "investigation.mjs", before: SEED_CASE, after: DROP_CASE, perTab: false, click: ".drpg-case-node--deduction", call: "m.openInvestigationDashboard()" },
    { id: "investigation--map-trace", module: "investigation.mjs", before: SEED_CASE, after: DROP_CASE, perTab: false, click: ".drpg-case-node--trace", call: "m.openInvestigationDashboard()" },
    // The owner at a table, 12.11.2026: a Key Remnant slot open - its editor in its place, no read-only part above it.
    { id: "investigation--map-slot", module: "investigation.mjs", before: SEED_CASE, after: DROP_CASE, perTab: false, click: ".drpg-case-node.is-planned", call: "m.openInvestigationDashboard()" },
    { id: "investigation--map-planned", module: "investigation.mjs", before: SEED_PLAN, after: DROP_CASE, perTab: false, click: '[data-drpg-node="incident-probe08b"]', call: "m.openInvestigationDashboard()" },
    { id: "investigation--map-autopsy", module: "investigation.mjs", before: SEED_PLAN, after: DROP_CASE, perTab: false, click: '[data-drpg-node="autopsy"]', call: "m.openInvestigationDashboard()" },
    { id: "investigation--map-zone", module: "investigation.mjs", before: SEED_PLAN, after: DROP_CASE, perTab: false, click: '[data-drpg-node="probe08-d3"]', call: "m.openInvestigationDashboard()" },
    { id: "investigation--map-final", module: "investigation.mjs", before: SEED_PLAN, after: DROP_CASE, perTab: false, click: '[data-drpg-node="final-probe08"]', call: "m.openInvestigationDashboard()" },
    { id: "investigation--map-bullet", module: "investigation.mjs", before: SEED_PLAN, after: DROP_CASE, perTab: false, click: '[data-drpg-node="bullet-probe08"]', call: "m.openInvestigationDashboard()" },
    { id: "investigation--map-types", module: "investigation.mjs", before: SEED_TYPES, after: DROP_TYPES, perTab: false, call: "m.openInvestigationDashboard()" },
    { id: "investigation--map-types-faces", module: "investigation.mjs", before: SEED_TYPES, after: DROP_TYPES, perTab: false, call: "m.openInvestigationDashboard({ allOpen: false })" },
    { id: "investigation--map-crowd", module: "investigation.mjs", before: SEED_CROWD, after: DROP_TYPES, perTab: false, call: "m.openInvestigationDashboard({ allOpen: false })" },
    { id: "investigation--map-modes", module: "investigation.mjs", before: SEED_MODES, after: DROP_TYPES, perTab: false, call: "m.openInvestigationDashboard({ allOpen: false })" },
    { id: "investigation--map-lanes", module: "investigation.mjs", before: SEED_LANES, after: DROP_TYPES, perTab: false, call: "m.openInvestigationDashboard({ allOpen: false })" },
    { id: "investigation--map-move", module: "investigation.mjs", before: SEED_MOVE, after: DROP_MOVE, perTab: false, click: '[data-drpg-node="probe08-d1"]', call: "m.openInvestigationDashboard({ allOpen: false })" },
    { id: "investigation--map-moved", module: "investigation.mjs", before: SEED_MOVE, after: DROP_MOVE, perTab: false,
        click: ['[data-drpg-node="probe08-d1"]', '.drpg-case-edit[data-drpg-edit="probe08-d1"] [data-drpg-case-move="1"]'], call: "m.openInvestigationDashboard({ allOpen: false })" },
    { id: "case-realize", module: "case-realize.mjs", before: SEED_CASE, after: DROP_CASE, call: "m.openRealization()" },
    // E64-inv: the preview with a run's marks (its Undo) and New Remnant, both held to 1366x768 unscrolled (style-sweep.mjs STILL).
    { id: "case-realize--made", module: "case-realize.mjs", before: SEED_MADE, after: DROP_MADE, call: "m.openRealization()" },
    { id: "new-trace", module: "investigation.mjs", call: "m.openNewTrace({ room: \"Library\" })" },
    { id: "case-body-ask", module: "case-realize.mjs", before: SEED_CASE, after: DROP_CASE, call: "m.askAtBody(globalThis.__probe08case.ch)" },
    // E64-inv (12.11.2026): End the chapter, as this world has it - for the fit pass, which holds it to 1366x768 unscrolled (style-sweep.mjs STILL).
    { id: "chapter-end", module: "chapter.mjs", call: "m.openChapterEndDialog()" },
    // The Mastermind's window with its Give Hope box (a Mastermind named; the line claude/refresh-120).
    { id: "mastermind", module: "mastermind.mjs", before: SEED_MASTERMIND, after: DROP_MASTERMIND, call: "m.openMastermindDialog()" },
    { id: "gm-panel--case-asks", module: "gm-panel.mjs", before: SEED_CASE, after: DROP_CASE, perTab: false, call: "m.openGmPanel()" },
    { id: "class-trial", module: "trial-floor-ui.mjs", call: "m.manageClassTrial()" },
    // E99 C5 placed: the console with the case schema in its middle (the same seeded case as case-trial's).
    { id: "class-trial--case", module: "trial-floor-ui.mjs", before: SEED_TRIAL, after: DROP_TRIAL, call: "m.manageClassTrial()" },
    { id: "class-trial--case-debate", module: "trial-floor-ui.mjs", before: SEED_TRIAL + "\n    " + RUN_TRIAL, after: STOP_TRIAL + DROP_TRIAL, call: "m.manageClassTrial()" },
    { id: "class-trial--case-objection", module: "trial-floor-ui.mjs", before: SEED_TRIAL + "\n    " + RUN_TRIAL + "\n    " + OBJECT, after: STOP_TRIAL + DROP_TRIAL, call: "m.manageClassTrial()" },
    { id: "class-trial--counted", module: "trial-floor-ui.mjs", before: SEED_TRIAL + "\n    " + STAGE_TRIAL("{ voteClosed: true, total: 3 }"), after: STOP_TRIAL + DROP_TRIAL, call: "m.manageClassTrial()" },
    { id: "class-trial--verdict-given", module: "trial-floor-ui.mjs", before: SEED_TRIAL + "\n    " + STAGE_TRIAL("{ voteClosed: true, verdictApplied: true, verdict: { correct: true }, summaryShown: null }"), after: STOP_TRIAL + DROP_TRIAL, call: "m.manageClassTrial()" },
    { id: "class-trial--summary-sent", module: "trial-floor-ui.mjs", before: SEED_TRIAL + "\n    " + STAGE_TRIAL("{ voteClosed: true, verdictApplied: true, verdict: { correct: true }, summaryShown: 1700000000000 }"), after: STOP_TRIAL + DROP_TRIAL, call: "m.manageClassTrial()" },
    // E73 C7: the zone modes' windows - the console while a Straw Poll runs, the picker, a Logic Dive set's editor, the
    // Findings, and Room setup's Scenes tab with the zones picked.
    { id: "class-trial--straw", module: "trial-floor-ui.mjs", before: SEED_STRAW, after: DROP_HALL, perTab: false, call: "m.manageClassTrial()" },
    { id: "class-trial--debate", module: "trial-floor-ui.mjs", before: SEED_DEBATE, after: DROP_HALL, perTab: false, call: "m.manageClassTrial()" },
    { id: "class-trial--objection", module: "trial-floor-ui.mjs", before: SEED_OBJECTION, after: DROP_HALL, perTab: false, call: "m.manageClassTrial()" },
    { id: "zone-picker", module: "trial-zones-ui.mjs", before: SEED_HALL + SEED_DIVE, after: DROP_DIVE + DROP_HALL, call: "m.openZonePicker({ mode: \"dive\" })" },
    { id: "dive-editor", module: "trial-zones-ui.mjs", before: SEED_DIVE, after: DROP_DIVE, call: "m.editDiveSet(\"probe08set\")" },
    { id: "findings", module: "trial-zones-ui.mjs", before: SEED_FINDINGS, after: DROP_FINDINGS, call: "m.openFindings()" },
    // E101 item 5: the hall's zones in Season setup's scenes part (Room setup's Scenes tab until then, `rooms-scenes--zones`).
    { id: "season-setup--zones", module: "season-setup.mjs", before: SEED_HALL, after: DROP_HALL, perTab: false, call: "m.openSeasonSetup()" },
    // E21 C4: the trial's questions a GM opens with no world state (M13's Reveal with a row of its own, End the trial with
    // no hall, the vote window before a vote); Your turn and I volunteer open only on a round's speaker's own browser.
    { id: "reveal-confirm", module: "trial-floor-ui.mjs", call: "m.confirmReveal({ id: \"probe08\", name: \"The torn ticket\", text: \"\" }, { left: 0 })" },
    { id: "trial-end", module: "trial-floor-ui.mjs", call: "m.askTrialEnd()" },
    { id: "vote", module: "trial-floor-ui.mjs", call: "m.openVoteDialog()" },
    { id: "edit-campaign", module: "gm-campaign.mjs", call: "m.openClockDialog()" },
    { id: "murder", module: "murder-ui.mjs", call: "m.openMurderDialog()" },
    { id: "incident-tracker", module: "murder-ui.mjs", call: "m.openIncidentTracker()" },
    { id: "level-up", module: "level-up.mjs", call: "m.openAdvancementFor(game.actors.find(a => a.type === \"character\"))" },
    { id: "item-manager", module: "gm-items.mjs", call: "m.openItemManager()" },
    // E101 F2: the Give tab's other forms, each its bars pressed in the drawn window (Give opens on Item > From the tables).
    { id: "item-manager--item-new", module: "gm-items.mjs", perTab: false, click: ['[data-drpg-give-from] button[data-drpg-mode="create"]'], call: "m.openItemManager()" },
    { id: "item-manager--bullet", module: "gm-items.mjs", perTab: false, click: ['[data-drpg-give-what] button[data-drpg-mode="bullet"]'], call: "m.openItemManager()" },
    { id: "item-manager--bullet-new", module: "gm-items.mjs", perTab: false, click: ['[data-drpg-give-what] button[data-drpg-mode="bullet"]', '[data-drpg-give-from] button[data-drpg-mode="create"]'], call: "m.openItemManager()" },
    { id: "item-manager--key", module: "gm-items.mjs", perTab: false, click: ['[data-drpg-give-what] button[data-drpg-mode="key"]'], call: "m.openItemManager()" },
    { id: "item-tables", module: "tables-editor.mjs", call: "m.openItemTables()" },
    // E49 A4: Room pools with a room pool seeded (the header's SEEDED).
    { id: "item-tables--rooms", module: "tables-editor.mjs", before: SEED_ROOM_POOL, after: DROP_ROOM_POOL, open: "editRooms", perTab: false, call: "m.openItemTables()" },
    { id: "look-gm", module: "look.mjs", call: "m.openLookDialog()" },
    // E49 A1: the DRPG Settings window, every section drawn (one shown), as a GM and as a player - the same window since
    // A1d (this browser's settings; look-gm and look-player open it too, through the gear's `openLookDialog`). The game's
    // settings are a window of their own (`game-settings`), the GM panel's Settings tile. `drpg-settings-player-voice`:
    // p1's window with a voice to set (VOICE_ON: avclient-livekit active, an audio world, two named devices of each kind,
    // push to talk on a key), its Sound section shown (the voice's, REVIEW-111's L1: drawn on Look, its radios were never read),
    // every stand-in put back after; the harness has no voice of its own outside 75-voice-tile.
    { id: "drpg-settings", module: "settings-window.mjs", call: "m.openSettingsWindow()" },
    { id: "game-settings", module: "settings-window.mjs", call: "m.openGameSettingsWindow()" },
    { id: "notices-gm", module: "notice-history-app.mjs", call: "m.openNotices()" },
    { id: "gm-panel", module: "gm-panel.mjs", call: "m.openGmPanel()" },
    // E46 C0: the four GM windows E46 and E47 change that open with no state built.
    { id: "give", module: "gm-items.mjs", before: STUDENT, call: "m.gmGiveItemDialog(student)" },
    { id: "bullet", module: "gm-items.mjs", before: STUDENT, call: "m.giveTruthBulletDialog(student)" },
    { id: "students", module: "gm-students.mjs", call: "m.openWhoIsAliveDialog()" },
    // The Repairs window (2.0 line T4, PANEL-01), with the two voice rows it holds since 15.12.2026 (the owner: "fix voice i
    // everyone in one voice room do zakladki fix"): the table that cut every button (the audit of 1.2.130, UX-01).
    { id: "repairs", module: "repair-window.mjs", call: "m.openRepairs()" },
    { id: "projects", module: "projects-ui.mjs", call: "m.openProjectManager()" },
    { id: "sound-player", client: "p1", module: "sound-panel.mjs", call: "m.openSoundDialog()" },
    { id: "look-player", client: "p1", module: "look.mjs", call: "m.openLookDialog()" },
    { id: "drpg-settings-player", client: "p1", module: "settings-window.mjs", call: "m.openSettingsWindow()" },
    { id: "drpg-settings-player-voice", client: "p1", module: "settings-window.mjs", before: VOICE_ON, after: VOICE_OFF, click: '.drpg-settings-tab[data-drpg-section="sound"]', call: "m.openSettingsWindow()" },
    { id: "notices-player", client: "p1", module: "notice-history-app.mjs", call: "m.openNotices()" },
    ...ACTION_WINDOWS.map(key => ({ id: `action-${key}`, client: "p1", module: "action-rolls.mjs", call: `m.performAction(${MINE}, ${JSON.stringify(key)})` })),
    { id: "notices-player-250", client: "p1", module: "notice-history-app.mjs", before: NOTICES_250, call: "m.openNotices()" },
    { id: "room-window", client: "p1", module: "room-tile.mjs", call: "m.openRoomWindow()" },
    /* THE FOUR RADIO WINDOWS NO OPENER REACHED (gaps-radio, 13.11.2026: audit/radio-sweep.mjs listed them as not read).
       Palm's Frisk: performPalm returns before its window with nobody else in p1's room, so `choosePalm` draws it with
       another student as the one target and nothing to plant, the Frisk row picked so its modes show. The ballot: drawn
       on a player when a GM's `vote.open` packet reaches it, sent here by the GM to p1 alone (`gmDuring`, after p1's
       capture has begun to watch) with four students as candidates - no vote is opened and nothing is written. The
       season reset's cast: the GM's own window. Use an item's pick: asked only for a usable whose kind nothing names,
       seeded on p1's student by the GM (`gmSeed`) and taken off after (`gmAfter`). */
    { id: "palm-frisk", client: "p1", module: "palm.mjs", before: PALM_TARGET, click: 'input[name="variant"][value="frisk"]', call: `m.choosePalm(${MINE}, C.ACTIONS.palm, [other], [])` },
    { id: "ballot", client: "p1", module: "vote.mjs", opener: "vote.mjs onBallotOpened (the GM's vote.open to p1)", gmDuring: BALLOT_TO_P1, call: "new Promise(r => setTimeout(() => r(null), 2500))" },
    { id: "season-reset", module: "season-wipe.mjs", call: "m.resetSeason()" },
    { id: "use-item-pick", client: "p1", module: "use-items.mjs", gmSeed: SEED_VIAL, gmAfter: DROP_VIAL, call: `(a => m.useItem(a, a.items.find(i => i.name === "Probe odd vial")))(${MINE})` },
    /* THE TWO RADIO WINDOWS THE REVIEW FOUND UNREAD (REVIEW-111's M2, 13.11.2026). Level Up's queue (level-up.mjs
       `askWhoPicks`, not exported): drawn by `runAdvancementBatch` for three students, its `onGiving` throwing, so that
       each row the closed window would hand its player ends in the batch's catch before any write. The Rest's one pick
       (rest.mjs `choosePicks`, not exported): a Short Rest is one pick, a radio group; the Relief Call's four switches
       pass every gate a fresh world could stop it at, and a dismissed window answers `false` before anything is spent. */
    { id: "level-up-queue", module: "level-up.mjs", call: "m.runAdvancementBatch(game.actors.filter(a => a.type === \"character\" && !a.getFlag(\"danganronpa-rpg\", \"monokuma\")).slice(0, 3), \"standard\", { onGiving: () => { throw new Error(\"probe 08: the window is captured, nothing is given\"); } })" },
    { id: "rest-pick", client: "p1", module: "rest.mjs", call: `m.takeRest(${MINE}, "short", { free: true, ignoreRoom: true, ignoreLimit: true, quiet: true })` },
    /* Take from the Body (1.2.113; A113-C5-7): the window as p1 opens it on a body beside them, with three things and with
       eighteen (`SEED_LOOT`). */
    { id: "action-loot", client: "p1", module: "anonymity.mjs", gmSeed: SEED_LOOT(3), gmAfter: DROP_LOOT, before: LOOT_READY, call: "m.openBodyLoot(lootBody)" },
    { id: "action-loot--long", client: "p1", module: "anonymity.mjs", gmSeed: SEED_LOOT(18), gmAfter: DROP_LOOT, before: LOOT_READY, call: "m.openBodyLoot(lootBody)" }
];

export const capture = (repoUrl, w) => `
    const before = new Set(foundry.applications.instances.keys());
    const keep = { windows: globalThis.__dialogWindows, answers: [...globalThis.__dialogAnswers] };
    globalThis.__dialogWindows = true;
    globalThis.__dialogAnswers.length = 0;
    let answered = "pending", threw = null;
    const repoUrl = "${repoUrl}";
    try {
        ${w.before ?? ""}
        const m = await import("${repoUrl}/scripts/${w.module}");
        Promise.resolve(${w.call}).then(v => { answered = v === null ? "null" : typeof v; }, err => { threw = String(err?.stack ?? err).slice(0, 400); });
    } catch (err) { threw = String(err?.stack ?? err).slice(0, 400); }
    let app = null;
    for (let i = 0; i < 60 && !app && !threw; i++) {
        await new Promise(r => setTimeout(r, 50));
        app = [...foundry.applications.instances.values()].find(a => !before.has(a.id) && a.element?.isConnected) ?? null;
    }
    await new Promise(r => setTimeout(r, 150));
    /* A seeded row's tab (E49 A4): pressed in the drawn window through the module's wiring before it is kept. */
    const open = ${JSON.stringify(w.open ?? null)};
    if (app && open) {
        app.element.querySelector(\`nav.drpg-tabs > button[data-drpg-tab-key="\${open}"]\`)?.click();
        await new Promise(r => setTimeout(r, 150));
    }
    /* A node of the drawn window clicked before it is kept (E97 C5: a node of the case map picked); a list is clicked in
       its order (E101 F2: the item window's Give tab, a bar and then the other). */
    const click = ${JSON.stringify(w.click ?? null)};
    for (const selector of app && click ? [].concat(click) : []) {
        app.element.querySelector(selector)?.click();
        await new Promise(r => setTimeout(r, 300));
    }
    /* A part the window fills after it stands (E101: the Season checklist's further checks), waited for, up to 6 s. */
    const waitFor = ${JSON.stringify(w.waitFor ?? null)};
    for (let i = 0; app && waitFor && i < 120 && !app.element.querySelector(waitFor); i++) await new Promise(r => setTimeout(r, 50));
    const press = ${JSON.stringify(w.press ?? null)};
    if (app && press) {
        const step = new Set(foundry.applications.instances.keys());
        const button = app.element.querySelector(\`[data-action="\${press}"]\`);
        let next = null;
        if (button) {
            button.click();
            for (let i = 0; i < 60 && !next; i++) {
                await new Promise(r => setTimeout(r, 50));
                next = [...foundry.applications.instances.values()].find(a => !step.has(a.id) && a.element?.isConnected) ?? null;
            }
        }
        if (!next) threw = button ? \`pressing "\${press}" opened no window\` : \`no button "\${press}" in the first window\`;
        app = next;
        await new Promise(r => setTimeout(r, 150));
    }
    /* Each other tab of a kit tab bar, pressed in the drawn window through the module's wiring, and kept (E21 C1c). */
    const tabs = [];
    if (app && ${JSON.stringify(w.perTab !== false)}) {
        const keys = [...app.element.querySelectorAll('nav.drpg-tabs > button[role="tab"]')];
        const first = keys.find(b => b.getAttribute("aria-selected") === "true") ?? keys[0];
        for (const b of keys) {
            if (b === first) continue;
            b.click();
            await new Promise(r => setTimeout(r, 150));
            tabs.push({ key: b.dataset.drpgTabKey, html: app.element.outerHTML,
                buttons: [...app.element.querySelectorAll("footer.form-footer button, footer button")].filter(x => !x.hidden).map(x => ({ action: x.dataset.action ?? null, label: x.textContent.trim(), default: x.classList.contains("default") })) });
        }
        first?.click();
        await new Promise(r => setTimeout(r, 100));
    }
    const out = app ? {
        captured: true,
        title: app.title ?? null,
        classes: [...app.element.classList],
        tag: app.element.tagName.toLowerCase(),
        width: app.position?.width ?? app.options?.position?.width ?? null,
        buttons: [...app.element.querySelectorAll("footer.form-footer button, footer button")].map(b => ({ action: b.dataset.action ?? null, label: b.textContent.trim(), default: b.classList.contains("default") })),
        html: app.element.outerHTML,
        tabs
    } : { captured: false, answered, threw };
    for (const a of [...foundry.applications.instances.values()]) if (!before.has(a.id)) { try { await a.close(); } catch {} }
    await new Promise(r => setTimeout(r, 100));
    try { ${w.after ?? ""} } catch (err) { out.afterThrew = String(err?.message ?? err).slice(0, 200); }
    globalThis.__dialogWindows = keep.windows;
    globalThis.__dialogAnswers.length = 0; globalThis.__dialogAnswers.push(...keep.answers);
    return out;
`;

/*
 * The manifest after a run (E46 C0): every row of this run when no window was named; with DRPG_CAPTURE_ONLY, the old
 * manifest's rows of every other window as they were and this run's rows of the named ones, window by window in
 * `order` (WINDOWS's ids, the order a whole run writes), then the old rows of a window no longer in WINDOWS. A row is
 * its window's by `of` (a tab's row) or its `id`. Pure: R2000 runs it on a fixture.
 */
export function mergeManifest(old, fresh, only, order) {
    if (!only.length) return fresh;
    const windowOf = row => row.of ?? row.id;
    const rowsOf = id => (only.includes(id) ? fresh : old).filter(row => windowOf(row) === id);
    return [...order.flatMap(rowsOf), ...old.filter(row => !order.includes(windowOf(row)))];
}

export async function run({ gm, p1, note, settle, repoUrl }) {
    const clients = { gm, p1 };
    const unknown = ONLY.filter(id => !WINDOWS.some(w => w.id === id));
    if (unknown.length) throw new Error(`DRPG_CAPTURE_ONLY names no window of WINDOWS: ${unknown.join(", ")}`);
    if (!["en", "pl"].includes(LANG)) throw new Error(`DRPG_CAPTURE_LANG is "${LANG}": the module has en and pl`);
    if (LANG !== "en" && !process.env.DRPG_CAPTURE_OUT) throw new Error("DRPG_CAPTURE_LANG other than en needs DRPG_CAPTURE_OUT: the committed captures are English");
    const list = ONLY.length ? WINDOWS.filter(w => ONLY.includes(w.id)) : WINDOWS;
    fs.mkdirSync(OUT, { recursive: true });
    const manifestFile = path.join(OUT, "manifest.json");
    const old = ONLY.length && fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, "utf8")).windows ?? [] : [];
    const manifest = [];
    /* The module's language on each client that captures (E46 C0), as 50-lang sets it; back to English after. */
    const speakers = [...new Set(list.map(w => w.client ?? "gm"))];
    if (LANG !== "en") {
        for (const who of speakers) {
            const r = await clients[who].eval(`await game.settings.set("${MOD}", "language", ${JSON.stringify(LANG)}); const I = await import("${repoUrl}/scripts/i18n.mjs"); return { applied: await I.applyModuleLanguage(), lang: I.moduleLanguage() };`, { timeout: 30000 });
            note(`language on ${who}`, `${r.lang}, the file applied: ${r.applied}`);
            if (!r.applied || r.lang !== LANG) throw new Error(`the ${LANG} file did not apply on ${who}: ${JSON.stringify(r)}`);
        }
    }
    /* The world before and after, as the suite reads it (tests-kit.mjs worldDump): a window closed unanswered is read as
       dismissed by its opener, and the difference, if any, is written down rather than assumed away. */
    const dump = `const K = await import("${repoUrl}/scripts/tests-kit.mjs"); globalThis.__probe08 ??= {}; const d = await K.worldDump();`;
    /* Read once the boot has settled: a dump taken while the GM's stores and the migration are still writing reads their
       writes as the windows'. Two reads 3 s apart, the second kept; how many units moved between them is noted. */
    await settle(3000);
    await gm.eval(`${dump} globalThis.__probe08.first = d; return d.size;`);
    await settle(3000);
    const drift = await gm.eval(`${dump} const moved = K.dumpDiff(globalThis.__probe08.first, d).length; globalThis.__probe08.before = d; return moved;`);
    note("the world at rest", `${drift} unit(s) moved between two reads 3 s apart before the first window`);
    /* The module's own en dash, em dash and minus sign as character references: the same page once parsed, and no such
       character in a line the repository adds (the house rule on dashes; the line's pre-push check). */
    const keep = (id, html) => fs.writeFileSync(path.join(OUT, `${id}.html`), `${html.replace(/[\u2013\u2014\u2212]/g, c => `&#${c.codePointAt(0)};`)}\n`);
    /* A GM's step around a window another client captures (gaps-radio): `gmSeed` awaited before, `gmDuring` begun 400 ms
       after the capture has started to watch (so what it makes appear is new to it), `gmAfter` once the capture is over;
       `__P1__` in each is p1's user id. */
    const p1Id = await p1.eval("return game.user.id;");
    const onGm = step => gm.eval(`const repoUrl = ${JSON.stringify(repoUrl)}; ${step.replaceAll("__P1__", p1Id)} return true;`);
    for (const w of list) {
        const client = clients[w.client ?? "gm"];
        let got;
        if (w.gmSeed) {
            try { await onGm(w.gmSeed); } catch (err) {
                note(`${w.id} gmSeed`, `threw: ${String(err?.message ?? err).slice(0, 300)}`);
                manifest.push({ id: w.id, client: w.client ?? "gm", opener: w.opener ?? `${w.module} ${w.call}`, ...(LANG === "en" ? {} : { lang: LANG }), captured: false, answered: null, threw: `gmSeed: ${String(err?.message ?? err).slice(0, 300)}` });
                continue;
            }
        }
        const during = w.gmDuring ? new Promise(r => setTimeout(r, 400)).then(() => onGm(w.gmDuring)).catch(err => String(err?.message ?? err)) : null;
        try { got = await client.eval(capture(repoUrl, w)); } catch (err) { got = { captured: false, threw: String(err?.message ?? err).slice(0, 400) }; }
        if (during) { const d = await during; if (d !== true) note(`${w.id} gmDuring`, `threw: ${String(d).slice(0, 300)}`); }
        if (w.gmAfter) { try { await onGm(w.gmAfter); } catch (err) { note(`${w.id} gmAfter`, `threw: ${String(err?.message ?? err).slice(0, 300)}`); } }
        const row = { id: w.id, client: w.client ?? "gm", opener: w.opener ?? `${w.module} ${w.call}`, ...(LANG === "en" ? {} : { lang: LANG }) };
        if (got?.captured) {
            keep(w.id, got.html);
            Object.assign(row, { captured: true, title: got.title, classes: got.classes, tag: got.tag, width: got.width, buttons: got.buttons, file: `${w.id}.html` });
        } else Object.assign(row, { captured: false, answered: got?.answered ?? null, threw: got?.threw ?? null });
        manifest.push(row);
        note(w.id, `${row.captured ? `captured: "${row.title}", ${row.buttons.length} button(s)${got.tabs?.length ? `, ${got.tabs.length + 1} tab(s)` : ""}` : `not captured (${row.threw ?? `the opener answered ${row.answered}`})`}${got?.afterThrew ? `; its after threw: ${got.afterThrew}` : ""}`);
        for (const t of got?.tabs ?? []) {
            const id = `${w.id}--${t.key}`;
            keep(id, t.html);
            manifest.push({ id, client: row.client, opener: row.opener, ...(LANG === "en" ? {} : { lang: LANG }), of: w.id, tab: t.key, captured: true, title: row.title, classes: row.classes, tag: row.tag, width: row.width, buttons: t.buttons, file: `${id}.html` });
        }
    }
    const changed = await gm.eval(`${dump} const diff = K.dumpDiff(globalThis.__probe08.before, d).map(x => x.unit); delete globalThis.__probe08; return diff;`);
    note("the world", changed.length ? `${changed.length} unit(s) differ after the windows: ${changed.slice(0, 8).join(", ")}` : "the world dump is equal before and after");
    if (LANG !== "en") {
        for (const who of speakers) await clients[who].eval(`await game.settings.set("${MOD}", "language", "en"); return true;`);
    }
    /* A file a named window drew before and not in this run (a tab gone): removed, so no page outlives its row. */
    for (const row of old) {
        if (ONLY.includes(row.of ?? row.id) && row.file && !manifest.some(r => r.file === row.file)) fs.rmSync(path.join(OUT, row.file), { force: true });
    }
    const rows = mergeManifest(old, manifest, ONLY, WINDOWS.map(w => w.id));
    fs.writeFileSync(manifestFile, `${JSON.stringify({
        about: "The module's windows as the harness drew them (probe 08, audit/harness/probes/08-capture-windows.mjs): one file a window, its element's HTML; each row its opener, its title, classes and buttons, or why it was not captured. Written by the probe from a run, never by hand.",
        windows: rows
    }, null, 2)}\n`);
    return { captured: manifest.filter(r => r.captured).length, of: manifest.length, rows: rows.length, only: ONLY, lang: LANG, out: OUT, worldChanged: changed, windows: manifest.map(r => ({ id: r.id, captured: r.captured })) };
}
