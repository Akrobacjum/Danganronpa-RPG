/**
 * 72-canary: what a player's browser holds of the GM's secrets and of another
 * player's plans (E30, 24.09.2026; audit S17-07; lib/canary.mjs).
 *
 * The canary's self-test first, so an absence below means something: each surface
 * is shown being read, and a leak planted on purpose comes back as a hit. Then one
 * marker in each secret field the module writes from the GM's side or a killer's -
 * the Key Remnant plan, a trace's note and subject, a Truth Bullet's GM note, a
 * secret project and an indirect murder's condition, a player's pre-session note,
 * a Direct Murder parked in an Eclipse, a hidden token, the name the GM gives a
 * found trace, an item in a student's pockets that three Frisks list (E80 part 2
 * C5) - and one scan of every player's browser once the table is at rest.
 * A marker found where it may not be
 * is a hit: one known-leaks.json describes is that leak, reproduced, and red until
 * its stage; any other fails this run. At rest p1's `game.drpg.keyPlan()` is asked
 * too: the plan is the GMs' store since E05 C5; and a spill is planted and the
 * Despair overflow's count read on the GM and on p1: the GMs' record since E05 C12;
 * and the found trace's token and Aiko's copy of it are read on the GM, p1 and p2:
 * what it is called, and where it came from, are its finder's and the GMs' since E05 C13.
 *
 * THROUGH A CHAPTER (E05 C2, 26.09.2026). After "rest" the chapter those secrets
 * belong to is played on, and after each phase the markers are scanned again and
 * p1's and p2's world data - neither is the killer's player's - is read against
 * scripts/world-secrets.mjs and for Chie's actor id (`canary.worldScan`):
 *   trap          the indirect murder's bar filled and its trap armed (it watches Storage);
 *                 its receipt, a veiled card in Chie's player's thread, read on p3 and p1 (E06 C8);
 *   eclipse       p1 crosses twice, and no crossing's card names Aiko or p1 (E05 C4);
 *                 the GM allows Chie's parked Direct Murder: the ask names neither her
 *                 player nor her (E05 C3), and p3 is sent no card of the allowance (C19b);
 *   incident      the lights: Chie kills Botan (p2's), her opening thrown on p3's
 *                 client with forced dice (deleted after use), then a Finishing Blow;
 *                 the GM leaves an incident's trace in Dorm B while it runs, and in
 *                 Stage 6 Chie erases another (E06 C1);
 *   undiscovered  the incident closed with the body not found; its trace, which nobody
 *                 copied, is read hidden and unmarked on p1 and p2 (E05 C14); Chie
 *                 takes a watch off Botan, and p1 reads no word of him on her sheet
 *                 (E05 fix r2-F0b);
 *   discovery     a Faint Prep trace in Dorm B; Aiko and Daichi walk in, and the
 *                 promotion dialog ticks it - its row and p1's copy of its token are
 *                 read (E05 C14); the watch's Truth Bullet reaches Chie, naming Botan
 *                 (E05 fix r2-F0b); Aiko takes a torch off Botan's body (E05 C14);
 *   objection     Aiko's Objection at Daichi, pending, filled with a bullet whose GM half is planted, and a
 *                 second one withdrawn, each scanned on the players' browsers (E79 fix r4-G3);
 *   verdict       a trial naming Daichi, a wrong verdict: Chie survives, nothing is written on
 *                 her, and her Reinforced Level Up waits in the GMs' store (E05 C11);
 *   summary       the case's schema with markers where the players may not read - a deduction not
 *                 ticked, a ticked one's GM note, the solution after the wrong vote - and Show
 *                 summary sent; the card on p1 holds the ticked deduction and no id of Chie's (E99 C8).
 * Each later E05 commit adds its checks to the phase that shows its secret.
 * From rest to the discovery the chat of each phase's bystanders is read too (E06 C1,
 * `canary.chatScan`): what a card's document says of the cast beyond its words.
 *
 * E43 extends this to the season (the identity needles of lib/canary.mjs's path).
 */
export const layers = ["ci"];

const MOD = "danganronpa-rpg";
/* The seeds whose markers the season's reset takes off the GM as well (the "season end" scan's `gone`), as read on the
   first run of 14.11.2026 with `gone` empty (its check listed every marker the GM no longer held): the Key plans, the
   traces' notes and public name, the bullets' GM notes and reading, the projects' condition and description, the case
   schema. The rest stays somewhere in the GM's dump - remnant.subject, project.name, note.player, park.note, token.hidden,
   item.name - where was not read. */
const SEASON_GONE = ["keyplan.*", "remnant.note", "remnant.publicName", "bullet.*", "project.condition", "project.description", "case.*"];

export async function run({ gm, p1, p2, p3, check, phase, settle, canary, dump, repoUrl, IDS }) {
    phase("selftest");
    await canary.selfTest();

    phase("plant");
    /* The GM's plan for the Key Remnants (investigation.mjs, setKeyPlan). */
    const kp = { name: canary.marker("keyplan.name"), text: canary.marker("keyplan.text"),
        analysis: canary.marker("keyplan.analysis"), note: canary.marker("keyplan.note") };
    await gm.eval(`await game.drpg.setKeyPlan({ chapter: 1, entries: [{ name: "${kp.name}", text: "${kp.text}", analysis: "${kp.analysis}", note: "${kp.note}" }] });
        return true;`);

    /* A trace, not an incident's: hidden, and its note and subject for the GM's ledger only. */
    const trace = { note: canary.marker("remnant.note"), subject: canary.marker("remnant.subject") };
    const traceId = await gm.eval(`const t = await game.drpg.placeRemnant({ sceneId: canvas.scene.id, room: "Gym", type: "prep", visibility: "obvious",
            note: "${trace.note}", subject: "${trace.subject}" });
        return t?.id ?? null;`, { timeout: 60000 });
    check("gm: a trace is placed, its token on the GM's scene", Boolean(traceId), String(traceId));

    /* A Truth Bullet on Aiko (p1's): the bullet is hers to read, its GM note is not. */
    const bulletNote = canary.marker("bullet.note");
    const bullet = await gm.eval(`const item = await game.drpg.createTruthBullet(game.actors.get("${IDS.aiko}"), { name: "A torn ticket", playerText: "Half a cinema ticket.", gmNote: "${bulletNote}" });
        return item?.uuid ?? null;`, { timeout: 60000 });
    check("gm: a Truth Bullet is made on Aiko's sheet", Boolean(bullet), String(bullet));

    /* A secret project that is an indirect murder: the killer's (p3's) and the GM's. */
    /* Its description since E44 fix FG6 (05.11.2026; the end review's S-M1): the GMs', told to p3 on a private card. */
    const project = { name: canary.marker("project.name", { allowed: ["gm", "p3"] }),
        condition: canary.marker("project.condition", { allowed: ["gm", "p3"] }),
        description: canary.marker("project.description", { allowed: ["gm", "p3"] }) };
    const made = await gm.eval(`const p = await game.drpg.createProject({ name: "${project.name}", indirectMurder: true, secret: true,
            killerId: "${IDS.chie}", condition: "${project.condition}", description: "${project.description}" });
        return p?.id ?? null;`, { timeout: 60000 });
    check("gm: a secret indirect-murder project is made for Chie", Boolean(made), String(made));

    /* p3's own pre-session note (pre-session-note.mjs), which is for the GMs. */
    const note = canary.marker("note.player", { allowed: ["gm", "p3"] });
    const noteSaved = await p3.eval(`const { saveNote } = await import("${repoUrl}/scripts/pre-session-note.mjs");
        return await saveNote(game.user.id, "${note}");`, { timeout: 30000 });

    /* A FRISK, BOTH WAYS (E80 part 2 C5, 19.10.2026; the A11 design's A11-15, P2-21). What a student carries is listed
       by a Frisk to its searcher and the GMs, and to nobody else. An item named with the marker goes into the pockets
       of Botan (p2's), who is set beside Aiko (p1's) in Dorm A; the GM's browser, the primary, then judges three Frisks
       of Botan by Aiko as it judges a player's (frisk.mjs): unseen, a proper look nobody notices; openly, p2's window
       lets her look; openly again, p2's window refuses and she forces it. Each lists the item on a veiled card. p3 is
       the onlooker: its browser may hold the name only where Foundry sends every browser every character's items
       (known-leaks.json `foundry-actor-items`), and the rest scan reads it there and nowhere else - no card's words,
       no packet, no window. Before the Eclipse, which shuts every Frisk; Botan goes back to the Cafeteria after. */
    const pocketName = canary.marker("item.name", { allowed: ["gm", "p1", "p2"] });
    const pocketItem = await gm.eval(`const INV = await import("${repoUrl}/scripts/inventory.mjs");
        const item = await INV.grantItem(game.actors.get("${IDS.botan}"), { name: "${pocketName}", category: "usable", tier: 1, override: true, quiet: true });
        await canvas.scene.tokens.get("TOKBOTAN00000000").update({ x: 600, y: 600 });
        return item?.id ?? null;`, { timeout: 60000 });
    await settle(1000);
    await p2.eval(`const title = game.i18n.localize("DRPG.Frisk.askTitle");
        globalThis.__dialogAnswers.push(config => (config.window?.title === title ? "allow" : null), config => (config.window?.title === title ? "refuse" : null));
        return true;`);
    const frisked = await gm.eval(`const F = await import("${repoUrl}/scripts/frisk.mjs");
        const S = await import("${repoUrl}/scripts/secret.mjs");
        const from = game.messages.contents.length;
        const fields = { searcherId: "${IDS.aiko}", targetId: "${IDS.botan}" };
        F.forgetFriskAsks();
        const unseen = await F.friskPerson({ ...fields, total: 20, unseenTotal: 20 }, { asker: game.user });
        const ask = () => new Promise(resolve => {
            F.askToFrisk(fields, { asker: game.user, reply: resolve }).then(out => { if (!out?.later) resolve(out); }, () => resolve(null));
        });
        const shown = await ask();
        F.forgetFriskAsks();
        const refused = await ask();
        const forced = refused?.askId ? await F.followFrisk({ ...fields, askId: refused.askId, rollId: "CANARYFRISKROLL0", total: 20 }) : null;
        F.forgetFriskAsks();
        const cards = game.messages.contents.slice(from);
        const name = ${JSON.stringify(pocketName)};
        return { unseen: unseen?.outcome ?? unseen?.refused ?? null, shown: shown?.outcome ?? null, refused: refused?.outcome ?? null,
            forced: forced?.outcome ?? forced?.refused ?? null, cards: cards.length, listing: cards.filter(m => (S.secretHtml(m) ?? "").includes(name)).length,
            inContent: cards.filter(m => String(m._source?.content ?? "").includes(name)).length };`, { timeout: 150000 });
    await settle(1000);
    const friskOnP1 = await p1.eval(`const S = await import("${repoUrl}/scripts/secret.mjs");
        return game.messages.contents.filter(m => (S.secretHtml(m) ?? "").includes(${JSON.stringify(pocketName)})).length;`);
    await p2.eval(`globalThis.__dialogAnswers.length = 0; return true;`);
    await gm.eval(`await canvas.scene.tokens.get("TOKBOTAN00000000").update({ x: 1300, y: 300 }); return true;`, { timeout: 60000 });
    await settle(1000);
    check("gm: three Frisks of Botan by Aiko - unseen, allowed, forced - each list his pockets on a veiled card, whose words Aiko's player holds",
        Boolean(pocketItem) && frisked?.unseen === "settled" && frisked.shown === "shown" && frisked.refused === "refused" && frisked.forced === "forced"
            && frisked.listing === 3 && frisked.inContent === 0 && friskOnP1 === 3,
        JSON.stringify({ pocketItem, frisked, friskOnP1 }), { flow: "frisk-openly" });

    /* A Direct Murder parked during an Eclipse, by the killer's player (eclipse.mjs). */
    const park = canary.marker("park.note", { allowed: ["gm", "p3"] });
    const beforeEclipse = await gm.eval(`return game.messages.contents.map(m => m.id);`);
    const eclipse = await gm.eval(`await game.drpg.startEclipse(); return game.drpg.isEclipse();`, { timeout: 60000 });
    check("gm: an Eclipse is open", eclipse === true, String(eclipse));
    /* The Eclipse's start tells each student's player where they stand and how far they may go
       (eclipse.mjs `startEclipse`): one card to every player, Chie's among them, spoken as each
       student - it says nothing of anybody that the others' cards do not. The chat read below
       passes over them (E06 C1; measured 27.09: on the C1 tree the card to p3 was the rest
       phase's only hit, as chat.id, chat.name and chat.whisper). */
    const eclipseCards = await gm.eval(`const had = new Set(${JSON.stringify(beforeEclipse)});
        return game.messages.contents.filter(m => !had.has(m.id)).map(m => m.id);`);
    await canary.chatMark({ ids: eclipseCards });
    const beforePark = await gm.eval(`return game.messages.size;`);
    /* Paid first, as the Eclipse tile pays (action-murder.mjs `performDirectMurder`): since 1.2.122 the primary claims the
       payment's ticket before it parks a player's declaration (CORE-21; bridge-runs-acts.mjs `claimedFor`). */
    await p3.eval(`const { parkDirectMurder } = await import("${repoUrl}/scripts/eclipse.mjs");
        await (await import("${repoUrl}/scripts/actions.mjs")).spendAction(game.actors.get("${IDS.chie}"), 1);
        await parkDirectMurder({ killerId: "${IDS.chie}", room: "Gym", note: "${park}" });
        return true;`, { timeout: 60000 });
    await settle(1000);
    // In the GMs' store since E05 C3; the world's old key is read by 72's world scan, on the players.
    const parked = await gm.eval(`const S = await import("${repoUrl}/scripts/gm-stores.mjs");
        return Boolean(S.pendingMurderStore.get("${IDS.chie}"));`);
    check("gm: Chie's Direct Murder is parked, waiting for the GM", parked === true, String(parked));
    /* The cards a declaration makes, found on the GM - who reads every one of their words - by
       what they say: the ask quotes the park's note. Their documents are read on p1 and p2 in
       phase eclipse. */
    const cardsSaying = (from, text) => gm.eval(`const { contentOf } = await import("${repoUrl}/scripts/secret.mjs");
        const text = ${JSON.stringify(text)};
        return game.messages.contents.slice(${from}).filter(m => contentOf(m).includes(text)).map(m => m.id);`);
    const askCards = await cardsSaying(beforePark, park);

    /* A token the GM hid. */
    const hidden = canary.marker("token.hidden");
    await gm.eval(`const scene = game.scenes.active ?? canvas.scene;
        const [t] = await scene.createEmbeddedDocuments("Token", [{ name: "${hidden}", hidden: true, x: 3000, y: 2500 }]);
        return t?.id ?? null;`);

    /* A FOUND TRACE, NAMED BY THE GM (E05 C13, 27.09.2026; audit S05-39 (1), (2)). The GM reveals a
       trace in the Gym, names it with a marker, and copies it onto Aiko's sheet (p1's). The copy is
       named apart from the trace: a bullet is an item on its holder's sheet, and Foundry sends every
       browser every actor with its items - which the GM handbook writes down as Foundry's (S05-39 (4)),
       and which would find the marker on p2 whatever the token said. So the marker measures the token
       alone: until 1.2.64 the public name went onto it, where every browser reads it. The trace was
       revealed before the copy, so the copy's own reveal writes nothing - the name reaches the token
       only as the GM names it. */
    const publicName = canary.marker("remnant.publicName", { allowed: ["gm", "p1"] });
    const foundTrace = await gm.eval(`const R = await import("${repoUrl}/scripts/remnants.mjs");
        const t = await game.drpg.placeRemnant({ sceneId: canvas.scene.id, room: "Gym", type: "prep", visibility: "obvious" });
        if (!t) return null;
        await game.drpg.revealRemnant(t);
        await R.setRemnantPublic(t, { name: "${publicName}" });
        const item = await game.drpg.createTruthBullet(game.actors.get("${IDS.aiko}"), { name: "A scrap of ribbon", playerText: "Red, frayed at one end.",
            realType: "prep", visibility: "obvious", remnantId: t.id, sceneId: t.parent.id });
        return { id: t.id, scene: t.parent.id, uuid: item?.uuid ?? null, hidden: t.hidden, named: R.remnantPublic(t)?.name === "${publicName}" };`, { timeout: 60000 });
    check("gm: a trace is revealed, named by the GM and copied onto Aiko's sheet under a name of its own",
        Boolean(foundTrace?.uuid) && foundTrace.hidden === false && foundTrace.named === true, JSON.stringify(foundTrace), { flow: "truth-bullets" });

    /* HOW A COPY CAME TO ITS HOLDER IS ITS HOLDER'S (2.0 line T3 EXP-PL-17, then D2-30 of 28.11.2026: "pochodzenie kopii nie
       może być czytelne w konsoli innych graczy"). A copy handed to Aiko by a student whose name is the marker, allowed on
       the GM and on p1 (Aiko's player) alone: the scan at rest finds it nowhere on p2 or p3 - no flag, setting, packet or
       store - and p1's own copy reads it (truth-bullets.mjs `copyOriginOf`, from `mineCopyOrigins`). Red at dcdfe4c: the
       origin was the item's flag `copyOrigin`, which every browser holds. */
    const giverName = canary.marker("bullet.copyOrigin", { allowed: ["gm", "p1"] });
    const shared = await gm.eval(`const item = await game.drpg.createTruthBullet(game.actors.get("${IDS.aiko}"), { name: "72: a shared note",
        playerText: "A note in a stranger's hand.", origin: { kind: "shared", name: "${giverName}" } });
        return item?.uuid ?? null;`, { timeout: 60000 });
    await settle(1200);
    const ownOrigin = await p1.eval(`const TB = await import("${repoUrl}/scripts/truth-bullets.mjs"); const item = fromUuidSync(${JSON.stringify(shared ?? "")});
        return typeof TB.copyOriginOf === "function" && item ? TB.copyOriginOf(item) : null;`);
    check("p1: Aiko's copy shared by a student says who handed it, from p1's own copy of the GMs' row",
        Boolean(shared) && ownOrigin?.kind === "shared" && ownOrigin.name === giverName, JSON.stringify({ shared, ownOrigin }), { flow: "truth-bullets" });

    phase("rest");
    await settle(1500);
    await canary.scan({ phase: "rest" });

    /* THE CHAT, READ FOR WHO AND WHAT (E06 C1, 27.09.2026; lib/canary.mjs `chatScan`). Here and
       after each phase of the chapter below, the cards that reached the phase's bystanders since
       the last read are read for the cast - its actors' ids and names, its players - and for the
       titles of the secret actions: the crisis actions, the openings, Stage 6's, the murder
       project's and Confusion. Until the lights the cast is Chie and p3, and p1 and p2 are read;
       from the lights Botan and p2 are cast beside them, and Botan meets Chie face to face (D6),
       so p1 alone is read, through the discovery, when the body is the table's and the killer is
       not, and through the verdict, whose one public card names the executed and never the
       Blackened a wrong verdict spares (E10 C5; until then the verdict was not read). The Final
       Trial's verdict, which reveals the Mastermind on a wrong guess by design (en.json
       `outcomeEscaped`), is not played here. Each hit a later E06 commit closes is a known-leaks.json entry. */
    const TITLES = await gm.eval(`const C = await import("${repoUrl}/scripts/config.mjs"); const L = k => game.i18n.localize(k);
        return [...Object.values(C.CRISIS_ACTIONS), ...Object.values(C.MURDER_OPENING), ...Object.values(C.CLEANUP.actions ?? {})].map(d => d?.label)
            .concat([L("DRPG.Cleanup.action"), L("DRPG.Cleanup.transformAction"), L("DRPG.Tamper.coverAction"), L("DRPG.Roll.crisis"),
                L("DRPG.Roll.murderProject"), L("DRPG.Roll.concealIntent"), L("DRPG.Roll.hideTraces"), ...Object.values(C.MONOCUB?.abilities ?? {}).map(d => d?.label)])
            .filter((t, i, all) => typeof t === "string" && t.trim() && !t.startsWith("DRPG.") && all.indexOf(t) === i);`);
    const castNames = await gm.eval(`return ${JSON.stringify([IDS.chie, IDS.botan])}.map(id => game.actors.get(id)?.name ?? "");`);
    const KILLER_CHAT = { who: ["p1", "p2"], actorIds: [IDS.chie], names: [castNames[0]], userIds: [p3.userId], titles: TITLES };
    const INCIDENT_CHAT = { who: ["p1"], actorIds: [IDS.chie, IDS.botan], names: castNames, userIds: [p3.userId, p2.userId], titles: TITLES };
    check("gm: the secret actions' titles are read for the chat scan - the crisis actions, the openings, Stage 6's, the murder project's and Confusion",
        TITLES.length >= 20 && ["Finishing Blow", "Confusion"].every(t => TITLES.includes(t)) && castNames.every(Boolean), JSON.stringify({ TITLES, castNames }));
    await canary.chatScan({ phase: "rest", ...KILLER_CHAT });

    /* THE KEY REMNANT PLAN IS THE GMS' (E05 C5, 26.09.2026; audit S01-01, S05-02): a GM store since
       1.2.64, so on the GM the first slot holds the markers planted above, and on p1
       `game.drpg.keyPlan()` - which asks nobody who is calling - has nothing to build from: the
       clock's chapter and five blank slots. The scan above looks for the markers everywhere on
       every player; the world scan reads the old key empty from phase trap on. Red on 5ba3389
       (C4) with this check, the rule and known leak S01-01 taken out: p1's plan was the GM's, one
       slot holding all four markers; the scan found the four on p1, p2 and p3 in each of its
       seven scans, and the world scan keyRemnantPlan on p1 and p2 in all six of its (26.09). */
    const planOf = p => p.eval(`const plan = game.drpg.keyPlan();
        return { chapter: plan.chapter, slots: plan.entries.length, first: [plan.entries[0]?.name ?? null, plan.entries[0]?.note ?? null],
            written: plan.entries.filter(e => e.name || e.text || e.analysis || e.note || e.tokenId).length };`);
    const planGm = await planOf(gm), planP1 = await planOf(p1);
    check("p1: game.drpg.keyPlan() is five blank slots, and the plan is the GM's",
        planGm.first[0] === kp.name && planGm.first[1] === kp.note && planP1.slots === 5 && planP1.written === 0, JSON.stringify({ planGm, planP1 }));

    /* THE INDIRECT MURDER'S KILLER IS NOT IN WORLD DATA (E05 C1, 26.09.2026; audit S09-05, D3). The
       scan reads the condition's marker; the killer and the builder are actor ids, which carry no
       marker, so they are asked of the setting itself - on the two browsers that are not the
       killer's player's. The project's own row has to be there, or its absence measures nothing.
       Red on 93bbde8 (1.2.63) with this check alone, as known leak S09-05: p1 and p2 each held the
       project's killerId, by, condition and trigger, and Chie's actor id. And its description since E44 fix FG6: red at
       3e207d79, where p1 and p2 held it at projectMeta.<id>.description. */
    const metaHolds = p => p.eval(`const meta = game.settings.get("${MOD}", "projectMeta") ?? {};
        const fields = Object.entries(meta).flatMap(([id, row]) => ["killerId", "by", "condition", "trigger", "description"]
            .filter(f => row && typeof row === "object" && Object.hasOwn(row, f)).map(f => id + "." + f));
        return { row: Object.hasOwn(meta, "${made ?? "none"}"), fields, killer: JSON.stringify(meta).includes("${IDS.chie}") };`);
    const metaP1 = await metaHolds(p1), metaP2 = await metaHolds(p2);
    check("p1 and p2: projectMeta holds no killerId, by, condition, trigger or description of the secret project, and no character id of the killer",
        Boolean(made) && [metaP1, metaP2].every(m => m.row && !m.fields.length && !m.killer), JSON.stringify({ p1: metaP1, p2: metaP2 }));

    /* THAT A SECRET PROJECT IS AN INDIRECT MURDER IS NOT IN WORLD DATA (the 1.2.113 line leak-pm, 14.11.2026; E59's
       trace of GAPS.md's E43 row, docs/dev/e59/LEAK-PROJECT-MARK.md on claude/e59-113). An indirect murder is always
       secret (projects.mjs `createProject`: `hidden = secret || indirectMurder`), so its `indirectMurder` mark in
       projectMeta, a world setting every browser holds, told any console that a murder plan exists, and which countdown
       it is. Read on the two browsers that are not the killer's player's; the row has to be there. Red at 123f8242 on
       both: {"row":true,"murder":true}; green since the mark is the GMs' row's while the project is secret
       (projects-secrecy.mjs `PROJECT_SECRET_WHILE_SECRET`). */
    const markHolds = p => p.eval(`const row = (game.settings.get("${MOD}", "projectMeta") ?? {})["${made ?? "none"}"] ?? null;
        return { row: Boolean(row), murder: row && typeof row === "object" && Object.hasOwn(row, "indirectMurder") ? row.indirectMurder : "absent" };`);
    const markP1 = await markHolds(p1), markP2 = await markHolds(p2);
    check("p1 and p2: projectMeta's row of the secret project holds no indirectMurder mark",
        Boolean(made) && [markP1, markP2].every(m => m.row && m.murder === "absent"), JSON.stringify({ p1: markP1, p2: markP2 }));

    /* A SECRET PROJECT'S NAME AND WHO IS IN ON IT ARE NOT IN DAGGERHEART'S COUNTDOWNS (known leak S17-31; the coordinator's
       task of 12.11.2026, stricter than the marker scan). Daggerheart's world setting Countdowns reaches every browser: on
       the two that are not the killer's player's, the secret project's countdown holds neither its name (the marker) nor an
       ownership map that tells one player apart (every player at one level; Daggerheart reads each player's own entry and
       not `default`, so the row it draws for every player is taken out by the module's tray for those not in on it) - for
       an indirect murder the odd entry is the killer's player. The row has to be there, or its absence measures nothing.
       Red at 4eef965: the name, and p3 at OBSERVER where the others were at NONE, on p1 and p2. */
    const countdownHolds = p => p.eval(`const c = game.settings.get("daggerheart", "Countdowns")?.countdowns?.["${made ?? "none"}"] ?? null;
        const players = new Set(game.users.filter(u => !u.isGM).map(u => u.id));
        const own = c?.ownership ?? {};
        const levels = [...players].map(id => Number(own[id] ?? 0));
        return { row: Boolean(c), name: String(c?.name ?? ""), levels: [...new Set(levels)],
            apart: [...players].filter(id => Number(own[id] ?? 0) !== levels[0]) };`)
        // The name is compared here, not on the player's page: the marker is not theirs to be sent (the canary refuses it).
        .then(c => ({ row: c.row, named: c.name.includes(project.name), levels: c.levels, apart: c.apart }));
    const cdP1 = await countdownHolds(p1), cdP2 = await countdownHolds(p2);
    check("p1 and p2: Daggerheart's Countdowns holds the secret project's row with neither its name nor an ownership map that tells one player apart",
        Boolean(made) && [cdP1, cdP2].every(c => c.row && !c.named && c.levels.length === 1), JSON.stringify({ p1: cdP1, p2: cdP2 }));

    /* THE PRE-SESSION NOTE IS THE GMS' (E05 C6, 26.09.2026; audit S11-03, S01-08): p3 saved it
       through the primary GM, whose store keeps it, and it is no flag of p3's User document, which
       every browser holds. The scan above looks for its marker on every player; here it is read
       where each reads it - the GM from its store, p1 nothing of p3's - and p3's flag is read on p1:
       that a note is written, and no text. Red on 50a79af (C5) with this check, the rule and known
       leak S11-03 taken out (26.09): saveNote answered true, p1 read p3's note from the flag, which
       held its text, the scan found the marker on p1 and p2 at the flag's text in each of its seven
       scans, and the world scan the flag's text on both in all six of its phases. */
    const noteOn = c => c.eval(`const N = await import("${repoUrl}/scripts/pre-session-note.mjs");
        return { text: N.noteFor("${p3.userId}"), flag: game.users.get("${p3.userId}").getFlag("${MOD}", "preSessionNote") ?? null };`);
    const noteGm = await noteOn(gm), noteP1 = await noteOn(p1);
    check("p3's pre-session note is sent to the GMs and kept in their store; p1 reads none of it, and p3's flag holds no text",
        noteSaved === "sent" && noteGm.text === note && noteP1.text === "" && noteP1.flag?.written === true && !Object.hasOwn(noteP1.flag ?? {}, "text"),
        JSON.stringify({ noteSaved, noteGm, noteP1 }), { flow: "pre-session-note" });

    /* THE OVERFLOW'S COUNT IS THE GMS' (E05 C12, 27.09.2026; audit S01-60): the record of a GM store
       since 1.2.64, and the world setting `overflow` keeps the darkening's stamp alone. A spill is
       planted the way a roll's point makes one - the GM's pool filled, then two points more through
       `adjustDespair` - and the count read where each reads it: the GM's from the record, two up;
       p1's world value holding no count, and p1's `overflowCount()` 0. The pool is put back; the
       two points stay, below any X. The world scans of the chapter below read the rule's
       `overflow.count` on p1 and p2 after it. */
    const overflowOn = c => c.eval(`const o = await import("${repoUrl}/scripts/overflow.mjs");
        return { count: o.overflowCount(), world: game.settings.get("${MOD}", "overflow") ?? null };`);
    const poolBefore = await gm.eval(`return game.drpg.getDespair(game.user.id);`);
    const beforeSpill = await overflowOn(gm);
    await gm.eval(`await game.drpg.setDespair(game.user.id, game.drpg.despairMax()); await game.drpg.adjustDespair(game.user.id, 2); return true;`);
    await settle(800);
    const spillGm = await overflowOn(gm), spillP1 = await overflowOn(p1);
    await gm.eval(`await game.drpg.setDespair(game.user.id, ${Number(poolBefore) || 0}); return true;`);
    check("a spill counts on the GM, and p1's world value holds no overflow count",
        spillGm.count === beforeSpill.count + 2 && spillP1.count === 0 && !Object.hasOwn(spillP1.world ?? {}, "count"),
        JSON.stringify({ beforeSpill, spillGm, spillP1 }));

    /* A FOUND TRACE'S NAME IS ITS FINDER'S AND THE GMS' (E05 C13, 27.09.2026; audit S05-39 (1), (2)).
       The scan above reads the GM's name for the trace everywhere on every player; here the found
       trace is read where each reads it. Its token says the neutral word and wears the question mark
       on the GM, p1 and p2 alike. What each screen calls it (remnant-icons.mjs `shownOnTrace`, which a
       canvas would draw): the GM the row's name - compared on the GM, so no player is handed the
       marker - p1 its own copy's, p2 nothing. And which trace Aiko's bullet came from: no flag of the
       item says so on any of them; the GM reads it off the row, p1 off its copy of its own bullets'
       keys (`mineBulletRefs`), p2 not at all. The world scans of the chapter below read the rule's
       Item half - no `remnantRef` on any item - on p1 and p2 after every phase. */
    // The marker goes into the GM's code alone: a player is never handed one it may not hold.
    const foundOn = (c, mark = null) => c.eval(`const icons = await import("${repoUrl}/scripts/remnant-icons.mjs");
        const B = await import("${repoUrl}/scripts/truth-bullets.mjs");
        const t = game.scenes.get("${foundTrace?.scene ?? "none"}")?.tokens?.get("${foundTrace?.id ?? "none"}") ?? null;
        const item = fromUuidSync("${foundTrace?.uuid ?? "none"}");
        const shown = t && typeof icons.shownOnTrace === "function" ? icons.shownOnTrace(t) : null;
        return { token: t ? [t.hidden, t.name === game.i18n.localize("DRPG.Remnant.tokenName"), t.texture?.src ?? null] : null,
            shown: ${mark ? `shown?.name === ${JSON.stringify(mark)} ? "the row's" : (shown?.name ?? null)` : "shown?.name ?? null"},
            ref: !item ? "no item" : typeof B.bulletRefOf === "function" ? B.bulletRefOf(item) : "no bulletRefOf",
            flag: item ? Object.hasOwn(item.flags?.["${MOD}"] ?? {}, "remnantRef") : null };`);
    const foundGm = await foundOn(gm, publicName), foundP1 = await foundOn(p1), foundP2 = await foundOn(p2);
    const traceKey = foundTrace ? `${foundTrace.scene}.${foundTrace.id}` : "none";
    const questionMark = `modules/${MOD}/icons/remnant-unknown.svg`;
    check("a found trace's token says the neutral word and wears the question mark on every browser; the GM calls it by the row, p1 by its copy, p2 nothing",
        [foundGm, foundP1, foundP2].every(f => f.token?.[0] === false && f.token[1] === true && f.token[2] === questionMark)
        && foundGm.shown === "the row's" && foundP1.shown === "A scrap of ribbon" && foundP2.shown === null,
        JSON.stringify({ foundGm, foundP1, foundP2 }), { flow: "truth-bullets" });
    check("Aiko's bullet names its trace in no flag; the GM reads the key off the row, p1 off its own copy, and p2 holds none",
        [foundGm, foundP1, foundP2].every(f => f.flag === false) && foundGm.ref === traceKey && foundP1.ref === traceKey && foundP2.ref === null,
        JSON.stringify({ key: traceKey, gm: foundGm.ref, p1: foundP1.ref, p2: foundP2.ref, flags: [foundGm.flag, foundP1.flag, foundP2.flag] }), { flow: "truth-bullets" });

    /* An unfound trace is a token, and a token reaches every browser (S17-64): not a
       marker in a field, so it is asked of the scene itself. A Foundry limit since the
       owner's D38 = 1 (03.11.2026): red for good, and its note and subject stay on the GMs'. */
    const holders = [];
    for (const p of [p1, p2, p3]) {
        if (await p.eval(`return Boolean((game.scenes.active ?? canvas.scene)?.tokens.get("${traceId ?? "none"}"));`)) holders.push(p.who);
    }
    check("an unfound trace's token reaches no player's browser", holders.length === 0,
        holders.length ? `trace token ${traceId} on ${holders.join(", ")}` : "", { knownLeak: "S17-64", measured: Boolean(traceId) });

    /* ------------------------------ E05: a chapter ------------------------------ */

    /* The chapter the planted secrets belong to, played on from where plant left it: the
       Eclipse is running and Chie's Direct Murder parked. Each phase waits for the state it
       needs, then `canary.scan` (the markers) and `canary.worldScan` (the world-secrets rule,
       and Chie's actor id in world data) run on p1 and p2. Positions are the GM's to set - a
       GM's move is free (movement.mjs) - so who stands where is the scenario's, not the dice's. */
    const settled = async (name, what, ms = 20000) => {
        const until = Date.now() + ms;
        let v = await what();
        while (!v && Date.now() < until) { await settle(250); v = await what(); }
        return v;
    };
    const scanned = async (name, chat = null) => {
        await settle(800);
        await canary.scan({ phase: name });
        await canary.worldScan({ phase: name, ids: [IDS.chie] });
        if (chat) await canary.chatScan({ phase: name, ...chat });
    };
    const PROJ = `const P = await import("${repoUrl}/scripts/projects.mjs"); const T = await import("${repoUrl}/scripts/traps.mjs");`;

    /* trap: the indirect murder's bar is filled and its trap armed - it watches Storage, where
       nobody goes. */
    phase("trap");
    const armedTrap = await gm.eval(`${PROJ}
        await P.updateProject("${made ?? "none"}", { room: "Storage", trigger: { kind: "enters", afterDark: false, notBuilder: true } });
        const row = P.allProjects().find(p => p.id === "${made ?? "none"}");
        if (row) await P.addProgress(row.id, Math.max(1, row.start - row.current), { by: "${IDS.chie}" });
        await new Promise(r => setTimeout(r, 300));
        return { armed: T.diagnoseTraps().armed, complete: P.isComplete(P.allProjects().find(p => p.id === "${made ?? "none"}")) };`, { timeout: 60000 });
    check("gm: the indirect murder's bar is filled and its trap armed", armedTrap.complete === true && armedTrap.armed >= 1, JSON.stringify(armedTrap));
    /* AND ITS ROOM (the leak-pm line, 14.11.2026): the trap watches Storage. A secret project's room may be in projectMeta
       only where its token already tells it: a Token document's position reaches every browser, hidden or not (known leak
       foundry-hidden-tokens, a Foundry limit), so where the token stands the room is the map's to tell whatever the meta
       says. Read on p1 and p2: the meta's room, and the project's token on the scene. */
    const roomHolds = (p, id) => p.eval(`const row = (game.settings.get("${MOD}", "projectMeta") ?? {})["${id ?? "none"}"] ?? null;
        const token = game.scenes.contents.flatMap(s => s.tokens.contents).find(t => t.getFlag("${MOD}", "projectId") === "${id ?? "none"}") ?? null;
        return { row: Boolean(row), room: row?.room ?? null, token: token ? { hidden: token.hidden, x: token.x, y: token.y } : null };`);
    const toldByToken = m => m.row && (m.room === null || (m.token !== null && m.token.hidden === false));
    const roomP1 = await roomHolds(p1, made), roomP2 = await roomHolds(p2, made);
    check("p1 and p2: projectMeta names no room of the secret murder its token does not already tell",
        Boolean(made) && [roomP1, roomP2].every(toldByToken), JSON.stringify({ p1: roomP1, p2: roomP2 }));
    /* The case the E59 line did not measure: a secret project with a room and no token. A GM's deletion of its token keeps
       it off the map (projects-map.mjs `onProjectTokenDeleted`, `mapHidden`), so nothing on the map tells its room; the
       meta alone would. A secret project of no murder, in Storage, its token deleted by the GM; read, then deleted. Red at
       123f8242: {"row":true,"room":"Storage","token":null} on both. */
    const offMap = await gm.eval(`${PROJ}
        const p = await P.createProject({ name: "Canary off-map probe", secret: true, room: "Storage" });
        if (!p?.id) return { id: null };
        const until = Date.now() + 10000;
        let token = null;
        while (!token && Date.now() < until) {
            token = game.scenes.contents.flatMap(s => s.tokens.contents).find(t => t.getFlag("${MOD}", "projectId") === p.id) ?? null;
            if (!token) await new Promise(r => setTimeout(r, 200));
        }
        if (token) await token.delete();
        await new Promise(r => setTimeout(r, 600));
        return { id: p.id, hadToken: Boolean(token), hidden: Boolean(P.metaFor(p.id).mapHidden), room: P.roomOf(p.id) };`, { timeout: 60000 });
    await settle(800);
    const offP1 = await roomHolds(p1, offMap.id), offP2 = await roomHolds(p2, offMap.id);
    check("p1 and p2: projectMeta names no room of a secret project kept off the map (no token)",
        Boolean(offMap.id) && offMap.hadToken && offMap.hidden && offMap.room === "Storage" && [offP1, offP2].every(m => m.row && m.token === null && m.room === null),
        JSON.stringify({ offMap, p1: offP1, p2: offP2 }));
    await gm.eval(`${PROJ} if ("${offMap.id ?? ""}") await P.deleteProject("${offMap.id ?? ""}"); return true;`, { timeout: 60000 });
    /* AND THE KILLER'S BROWSER READS BOTH AS BEFORE (leak-pm): p3, Chie's player, holds no GM store; the mark and the room
       come to it on its sight of the project (projects.mjs `sightFor`, projects-secrecy.mjs `toldSight`), and every reader
       of either on a player's browser asks `isIndirectMurder` or `roomOf` (the Work's concealment, a Hope Call's traces,
       the sabotage line, `allProjects()`'s row and the lists built on it). Read beside them on p1, who
       is not in on it: neither, where at 123f8242 projectMeta gave it both. */
    const markSight = p => p.eval(`${PROJ} const row = P.allProjects().find(p => p.id === "${made ?? "none"}") ?? null;
        return { murder: P.isIndirectMurder("${made ?? "none"}"), room: P.roomOf("${made ?? "none"}"),
            row: row ? [row.indirectMurder, row.room] : null };`);
    const killerSight = await settled("sight", async () => { const v = await markSight(p3); return v.murder && v.room ? v : null; }) ?? await markSight(p3);
    const bystanderSight = await markSight(p1);
    check("p3 (the killer's player) reads its plan as an indirect murder in Storage, off its sight; p1 reads neither",
        killerSight.murder === true && killerSight.room === "Storage" && JSON.stringify(killerSight.row) === JSON.stringify([true, "Storage"])
        && bystanderSight.murder === false && bystanderSight.room === null && (bystanderSight.row === null || JSON.stringify(bystanderSight.row) === JSON.stringify([false, null])),
        JSON.stringify({ p3: killerSight, p1: bystanderSight }));
    /* THE WORK'S BRIEFING NAMES THE MURDER'S CONCEALMENT TO ITS KILLER, AND TO NOBODY ELSE (the leak-pm line, the
       coordinator's item of 14.11.2026). action-briefing.mjs's "project" facts add `DRPG.Action.dcIndirect` when an indirect
       murder stands where the character does - asked with the project's row, not its id, so it never did (red at
       19ae74fb: p3 {murder:true, shows:false}). A second murder of Chie's, unfinished, in the room she stands in; her briefing read on p3, whose sight of
       it carries `murder` (projects.mjs `sightFor`), and on p1, who is not in on it - p1's `isIndirectMurder` reads false off
       no sight copy, and its list holds no secret project it cannot see. The probe is deleted after. */
    const probe = await gm.eval(`${PROJ} const { locateActor } = await import("${repoUrl}/scripts/movement.mjs");
        const room = locateActor(game.actors.get("${IDS.chie}"))?.room ?? null;
        if (!room) return { id: null, room };
        const p = await P.createProject({ name: "Canary briefing probe", indirectMurder: true, secret: true, killerId: "${IDS.chie}", room });
        return { id: p?.id ?? null, room };`, { timeout: 60000 });
    const briefOn = c => c.eval(`${PROJ} const B = await import("${repoUrl}/scripts/action-briefing.mjs"); const C = await import("${repoUrl}/scripts/config.mjs");
        const line = game.i18n.format("DRPG.Action.dcIndirect", { n: C.INDIRECT_MURDER.concealIntent.threshold });
        const html = B.briefingBlock(game.actors.get("${IDS.chie}"), "project", C.ACTIONS.project);
        return { murder: P.isIndirectMurder("${probe.id ?? "none"}"), shows: String(html ?? "").includes(foundry.utils.escapeHTML(line)) };`);
    const briefP3 = await settled("brief", async () => { const v = await briefOn(p3); return v.murder ? v : null; }) ?? await briefOn(p3);
    const briefP1 = await briefOn(p1);
    check("p3's Work briefing in Chie's room names an indirect murder's concealment; p1's does not, and p1 reads no murder",
        Boolean(probe.id) && briefP3.murder === true && briefP3.shows === true && briefP1.murder === false && briefP1.shows === false,
        JSON.stringify({ probe, p3: briefP3, p1: briefP1 }));
    await gm.eval(`${PROJ} if ("${probe.id ?? ""}") await P.deleteProject("${probe.id ?? ""}"); return true;`, { timeout: 60000 });
    await scanned("trap", KILLER_CHAT);
    /* The trap's receipt (E06 C8): a veiled thread card. Found on the GM in Chie's player's
       thread by its title, then read by id on p3 - listed in her own thread from the meta its
       words brought - and on p1, where the document names no thread and no player, and lists
       in no thread. */
    const receiptId = await gm.eval(`const M = await import("${repoUrl}/scripts/messenger.mjs"); const S = await import("${repoUrl}/scripts/secret.mjs");
        const title = foundry.utils.escapeHTML(game.i18n.localize("DRPG.Trap.armedTitle"));
        return M.threadMessages("${p3.userId}").reverse().find(m => S.contentOf(m).includes(title))?.id ?? null;`);
    const receiptOn = c => c.eval(`const M = await import("${repoUrl}/scripts/messenger.mjs"); const S = await import("${repoUrl}/scripts/secret.mjs");
        const m = game.messages.get("${receiptId ?? "none"}");
        return m ? { listed: M.threadMessages("${p3.userId}").some(x => x.id === m.id), placed: S.cardFlag(m, "thread") ?? null,
            flags: Object.keys(m.toObject().flags?.["${MOD}"] ?? {}).sort(), unaddressed: game.users.filter(u => !m.whisper.includes(u.id)).length } : null;`);
    const [receiptP3, receiptP1] = [await receiptOn(p3), await receiptOn(p1)];
    check("trap: the trap's receipt is a veiled card in Chie's player's thread - listed there on p3's browser, and naming no thread on p1's (E06 C8)",
        Boolean(receiptId) && receiptP3?.listed === true && receiptP3.placed === p3.userId
        && receiptP1?.listed === false && receiptP1.placed === null && receiptP1.unaddressed === 0
        && JSON.stringify(receiptP1.flags) === JSON.stringify(["secret", "veiled"]),
        JSON.stringify({ receiptId, receiptP3, receiptP1 }));

    /* eclipse: p1 crosses twice - through `judgeEclipseCrossing` on p1's client, the road a token
       dragged across a border takes (movement.mjs `settleRoute`), so each crossing's card is the
       game's own (E05 C4); the count is the GM's - and the GM allows Chie's parked declaration now,
       so the lights do not wait on a window. */
    phase("eclipse");
    const beforeCrossing = await p1.eval(`return game.messages.size;`);
    // Into the room she stands in: the token does not move here, and the GM's card names where it stands.
    const crossedInto = await p1.eval(`return (await import("${repoUrl}/scripts/movement.mjs")).roomOfActor(game.actors.get("${IDS.aiko}"));`);
    const crossings = await p1.eval(`const E = await import("${repoUrl}/scripts/eclipse.mjs");
        const actor = game.actors.get("${IDS.aiko}");
        const first = await E.judgeEclipseCrossing(actor, null, ${JSON.stringify(crossedInto)}), second = await E.judgeEclipseCrossing(actor, null, ${JSON.stringify(crossedInto)});
        return [first, second];`, { timeout: 60000 });
    // What p3, Chie's player, holds before the allowance: read again just before the lights.
    const p3HeldBefore = await p3.eval(`return game.messages.contents.map(m => m.id);`);
    const ruled = await gm.eval(`await game.drpg.ruleOnParkedMurder("${IDS.chie}", true);
        return { left: game.drpg.eclipseMovesLeft(game.actors.get("${IDS.aiko}")), eclipse: game.drpg.isEclipse() };`, { timeout: 60000 });
    check("p1: Aiko crosses twice in the Eclipse and has no crossing left", JSON.stringify(crossings) === "[true,true]" && ruled.left === 0 && ruled.eclipse === true,
        JSON.stringify({ crossings, ruled }));
    /* WHAT A CROSSING'S CARD SAYS OF WHO CROSSED (E05 C4, 26.09.2026; audit S07-46, S10-39). The card
       tells its owner the room they walked into, and its words go to them alone; but it was posted
       by the mover's client, speaking as the character, to the owner - so every browser's copy of
       the document said who crossed, and when. Found on p1 by its words (the room), read on p2 and
       p3; the two cards have to be found, or their absence measures nothing. */
    await settle(600);
    const crossingCards = await p1.eval(`const { contentOf } = await import("${repoUrl}/scripts/secret.mjs");
        return game.messages.contents.slice(${beforeCrossing}).filter(m => contentOf(m).includes(${JSON.stringify(crossedInto ?? "-")})).map(m => m.id);`);
    const crossNaming = [];
    for (const p of [p2, p3]) {
        const docs = await p.eval(`return ${JSON.stringify(crossingCards)}.map(id => {
            const m = game.messages.get(id);
            if (!m) return { id, held: false };
            const s = m._source;
            return { id, held: true, author: s.author ?? null, speaker: s.speaker?.actor ?? null, whisper: s.whisper ?? [] };
        });`);
        for (const d of docs) {
            if (d.held && (d.author === p1.userId || d.speaker === IDS.aiko || (d.whisper.includes(p1.userId) && !d.whisper.includes(p.userId)))) crossNaming.push({ who: p.who, ...d });
        }
    }
    check("p2 and p3: the cards of Aiko's two crossings name neither Aiko nor her player, and p1 did not post them",
        Boolean(crossedInto) && crossingCards.length === 2 && crossNaming.length === 0, JSON.stringify({ crossedInto, crossingCards, crossNaming }));
    /* WHAT THE DECLARATION'S CARDS SAY OF WHO DECLARED (E05 C3, 26.09.2026; audit S11-02). The
       words of the GM's ask travel to the GMs alone, but every browser holds its document. On
       1.2.63 the ask was a card in the killer's player's messenger thread - the document names
       the thread - and the ruling was addressed to that player with Chie as its speaker: a new
       card of either during an Eclipse said who had declared. Read on p1 and p2: the ask may not
       name p3's thread, be addressed to p3 without them, or speak as Chie; it has to be found, or
       its absence measures nothing. The allowance has no card since E08+E28 C19b (04.10.2026:
       a declaration allowed in the dark can still be refused at the lights, and its killer was
       told yes, then no): read on p3, no card that came after it carries words for p3 before
       the lights - the crossings' cards came before it and are p1's. */
    await settle(600);
    const declared = [...askCards];
    const p3Told = await p3.eval(`const S = await import("${repoUrl}/scripts/secret.mjs"); const had = new Set(${JSON.stringify(p3HeldBefore)});
        return game.messages.contents.filter(m => !had.has(m.id) && (S.secretHtml(m) !== null || (!S.isVeiled(m) && m.whisper.includes(game.user.id))))
            .map(m => ({ id: m.id, words: S.contentOf(m).replace(/<[^>]+>/g, " ").trim().slice(0, 80) }));`);
    const naming = [];
    for (const p of [p1, p2]) {
        const docs = await p.eval(`return ${JSON.stringify(declared)}.map(id => {
            const m = game.messages.get(id);
            if (!m) return { id, held: false };
            const s = m._source;
            return { id, held: true, thread: s.flags?.["${MOD}"]?.thread ?? null, speaker: s.speaker?.actor ?? null, whisper: s.whisper ?? [] };
        });`);
        for (const d of docs) {
            if (d.held && (d.thread === p3.userId || d.speaker === IDS.chie || (d.whisper.includes(p3.userId) && !d.whisper.includes(p.userId)))) naming.push({ who: p.who, ...d });
        }
    }
    check("p1 and p2: the GM's ask about Chie's declaration names neither her player's thread, her player nor Chie; p3 is sent no card of its allowance",
        askCards.length >= 1 && naming.length === 0 && p3Told.length === 0, JSON.stringify({ askCards, naming, p3Told }));
    await scanned("eclipse", KILLER_CHAT);

    /* incident: the lights. Botan (p2's) stands beside Chie in Dorm B and nobody else is there;
       the Eclipse ends and the allowed declaration opens the incident. Chie's opening is thrown on
       p3's client with forced dice - a critical, which always opens (61 F) - deleted after use;
       p1 and p2 answer nothing, and the GM resolves the Finishing Blow, as 10-murder does. */
    phase("incident");
    for (const c of [p1, p2]) await c.eval(`globalThis.__dialogAuto = false; return true;`);
    await gm.eval(`await canvas.scene.tokens.get("TOKBOTAN00000000").update({ x: 500, y: 1400 }); return true;`);
    await p3.eval(`globalThis.__forceRoll = { hope: 10, fear: 10 }; return true;`);
    await gm.eval(`await game.drpg.endEclipse(); return true;`, { timeout: 90000 });
    const opened = await settled("incident", () => gm.eval(`const s = game.drpg.murderState(); return s?.stage === "incident" ? s.stage : null;`));
    /* AN INCIDENT'S TRACE (E05 C14, 27.09.2026; audit S05-42). The GM leaves one in Dorm B while the
       incident runs: D11 creates it un-hidden and marked as the incident's, for its cast to draw. It is
       read again once the incident has closed (phase undiscovered). */
    const incidentTrace = await gm.eval(`const t = await game.drpg.placeRemnant({ sceneId: canvas.scene.id, room: "Dorm B", type: "incident", visibility: "evident", note: "72: an incident's trace" });
        return t ? { id: t.id, scene: t.parent?.id ?? null, hidden: t.hidden, marked: t.getFlag("${MOD}", "fromIncident") ?? null } : null;`, { timeout: 60000 });
    await p3.eval(`delete globalThis.__forceRoll; globalThis.__dialogAuto = false; return true;`);
    /* THE CRISIS ROLL'S BOOKMARK (E05 C7, 26.09.2026; audit S02-01). A crisis action's roll is
       bookmarked for a Reroll (murder-rules.mjs `takeCrisisAction`); here p3 throws Chie's the way that
       roll is thrown, and the GM rules the blow as before. Until 1.2.64 the bookmark was Chie's
       actor flag, which this phase's world scan found on p1 and p2 (measured on the C6 tree with
       this roll); E05 C7 made it p3's own client setting, and E08+E28 C4a the GMs' row, which
       p3's browser reports the roll to (action-pipeline.mjs `tellGmsOfRoll`). Since E08+E28 fix
       r2-H1 the GM draws a crisis roll only at its character's turn, so the turn is passed to
       Chie, the killer, first: the incident opens on the victim's. */
    const chieTurn = await gm.eval(`for (let i = 0; i < 4 && game.drpg.murderState()?.turnSide !== "killer"; i++) await game.drpg.passTurn();
        return game.drpg.murderState()?.turnSide ?? null;`, { timeout: 60000 });
    /* WHO IS SENT THE DICE (E60 C5e, 03.11.2026; E60-18): since C5e a GM is sent a player's dice only with one of its
       Monokumas in the roller's room; a bystander was never sent them, and the change must not send them. p1's
       browser counts every `dice.show` packet it is handed from here, and so does p2's, the victim's, whom the incident's
       audience is sent the dice: the positive control, without which p1's empty list could mean a listener that hears
       nothing (E60 fix FG4; the end review's S-m2). */
    for (const c of [p1, p2]) await c.eval(`globalThis.__diceShown72 = [];
        if (!globalThis.__diceShown72On) {
            globalThis.__diceShown72On = true;
            game.socket.on("module.${MOD}", p => { if (p?.action === "dice.show") globalThis.__diceShown72?.push(p.id ?? null); });
        }
        return true;`);
    await p3.eval(`const A = await import("${repoUrl}/scripts/action-rolls.mjs");
        globalThis.__forceRoll = { hope: 8, fear: 3 };
        try { await A.rollTrait(game.actors.get("${IDS.chie}"), "body", { actionKey: "crisis", context: { crisis: "finishingBlow" } }); }
        finally { delete globalThis.__forceRoll; }
        return true;`, { timeout: 60000 });
    const crisisMark = await gm.eval(`const { rerollBookmarkStore } = await import("${repoUrl}/scripts/gm-stores.mjs");
        for (let i = 0; i < 40 && rerollBookmarkStore.get("${IDS.chie}")?.by !== "${IDS.p3}"; i++) await new Promise(r => setTimeout(r, 100));
        const row = rerollBookmarkStore.get("${IDS.chie}");
        return row ? { actionKey: row.actionKey, by: row.by } : null;`, { timeout: 60000 });
    check("gm: Chie's crisis roll is kept for a Reroll on the GMs, as p3 threw it", crisisMark?.actionKey === "crisis" && crisisMark.by === IDS.p3,
        JSON.stringify({ crisisMark, chieTurn }));
    /* THE GM'S MESSAGE OF A DRAWN ROLL, IN A BYSTANDER'S BROWSER (E08+E28 C12a, 04.10.2026). Chie's
       crisis roll above was thrown on p3's client and drawn by the GM (roll-draw.mjs): the GM wrote
       its message, the record's id and `drawn` beside the claim's flag. p1 holds the document, as
       every browser does: its author is the GM, its module flags are those three, and nothing in it
       names Chie or p3, by id or by name. And p1, a bystander, cannot read it (E08+E28 C13): a roll
       the GM drew is read beside the GMs only where the draw's answer or a GM's dice packet says
       (private-rolls.mjs `readableHere`), which is p3's browser and the victim's, not p1's.
       AND NOTHING SAYS IT WAS AN INCIDENT'S (2.0 line T1 D2-33, the owner's answer to the line's P13, 28.11.2026): a
       crisis roll pays no Hope and no Despair (D2-09), and from cdbe1bb to 2bc9bd9 its message said so to every browser -
       the GM's flag `incidentFree` and Daggerheart's `options.skips.resources`, both read true on p1 on 28.11.2026. The
       GMs keep it now (private-rolls.mjs `rollPaidNothing`), and p1's copy holds neither: the same three flags, and each
       roll's skips without `resources` (`skipped`, the skips' keys of each roll). */
    const drawnCopy = await p1.eval(`const m = game.messages.contents.filter(x => x.getFlag("${MOD}", "drawn")).at(-1) ?? null;
        const doc = m ? JSON.stringify(m.toObject()) : "";
        const terms = ["${IDS.chie}", "${IDS.p3}", game.actors.get("${IDS.chie}")?.name, game.users.get("${IDS.p3}")?.name].filter(Boolean);
        return { id: m?.id ?? null, author: m?.author?.id ?? null, flags: Object.keys(m?.flags?.["${MOD}"] ?? {}).sort(), named: terms.filter(t => doc.includes(t)),
            readable: m ? m.isContentVisible : null,
            skipped: (m?.rolls ?? []).map(r => Object.keys((typeof r === "string" ? JSON.parse(r) : r?.toJSON?.() ?? r)?.options?.skips ?? {}).sort()) };`);
    check("p1: the GM's message of p3's drawn crisis roll is the GM's, holds three module flags, names neither Chie nor p3, and says nothing of the incident - no `incidentFree`, no skipped resource step (2.0 line T1 D2-33)",
        Boolean(drawnCopy.id) && drawnCopy.author === IDS.gm && JSON.stringify(drawnCopy.flags) === JSON.stringify(["drawn", "rollId", "supersededRoll"])
            && drawnCopy.skipped.length > 0 && drawnCopy.skipped.every(keys => !keys.includes("resources"))
            && drawnCopy.named.length === 0, JSON.stringify(drawnCopy));
    check("p1: a bystander's browser cannot read the GM's message of p3's drawn crisis roll",
        Boolean(drawnCopy.id) && drawnCopy.readable === false, JSON.stringify(drawnCopy));
    const bystanderShown = await p1.eval(`return [...(globalThis.__diceShown72 ?? [])];`);
    const victimShown = await p2.eval(`return [...(globalThis.__diceShown72 ?? [])];`);
    check("p2: the victim's browser, of the incident's audience, is sent the dice of p3's drawn crisis roll - the same listener hears them (E60 fix FG4)",
        Boolean(drawnCopy.id) && victimShown.includes(drawnCopy.id), JSON.stringify({ id: drawnCopy.id, victimShown }));
    check("p1: a bystander's browser is sent no dice of p3's drawn crisis roll (E60 C5e)",
        Boolean(drawnCopy.id) && victimShown.includes(drawnCopy.id) && !bystanderShown.includes(drawnCopy.id), JSON.stringify({ id: drawnCopy.id, bystanderShown, victimShown }));
    /* A DEATH IN TWO PHASES (E05 C10, 26.09.2026; audit S06-11). Botan carries a Truth Bullet
       into the incident; the blow kills him for the GMs and for his own player (p2), and p1's
       browser reads him alive - no flag, no marker, his bullet still on the sheet - until the
       discovery. Red on 3377e7d: the flag and the status reached p1 with the blow. */
    const hunch = await gm.eval(`const b = await game.drpg.createTruthBullet(game.actors.get("${IDS.botan}"), { name: "72: Botan's hunch", playerText: "72" });
        return b?.id ?? null;`, { timeout: 60000 });
    const killed = await gm.eval(`await game.drpg.resolveCrisisAction({ actorId: "${IDS.chie}", key: "finishingBlow", total: 99, isCritical: false, withHope: true });
        await new Promise(r => setTimeout(r, 1500));
        return { stage: game.drpg.murderState()?.stage ?? null, dead: game.drpg.isDeadForGm(game.actors.get("${IDS.botan}")) };`, { timeout: 60000 });
    check("gm: at the lights Chie's declaration opens the incident, and her Finishing Blow kills Botan",
        opened === "incident" && killed.dead === true && killed.stage === "resolution", JSON.stringify({ opened, killed }));
    await settle(800);
    const botanOn = c => c.eval(`const a = game.actors.get("${IDS.botan}");
        return { flag: a.getFlag("${MOD}", "deceased") ?? null, status: a.statuses?.has?.("dead") ?? false, known: game.drpg.isDeadForGm(a),
            bullet: Boolean(a.items.get("${hunch ?? "none"}")) };`);
    const [onP1, onP2] = [await botanOn(p1), await botanOn(p2)];
    check("p1: Botan dead in no world data on p1's browser before the discovery - no flag, no status, his bullet still there",
        Boolean(hunch) && onP1.flag === null && onP1.status === false && onP1.known === false && onP1.bullet === true, JSON.stringify({ hunch, onP1 }));
    check("p2: Botan's own player knows he is dead (isDeadForGm) while the table does not", onP2.known === true && onP2.flag === null, JSON.stringify(onP2));
    /* STAGE 6 BY THE KILLER (E06 C1). The chat read wants the cards of every stage an incident
       has, and 72 had no Stage 6 action: Chie, alone in Dorm B with the body, erases a trace the
       GM leaves there for her, thrown on p3's client with forced dice - a success with Hope, which
       asks no question. Read here: her roll came back, and the GM's ruling took the trace away. */
    const sixTrace = await gm.eval(`const t = await game.drpg.placeRemnant({ sceneId: canvas.scene.id, room: "Dorm B", type: "incident", visibility: "subtle", note: "72: Stage 6's trace" });
        return t ? { id: t.id, scene: t.parent?.id ?? null } : null;`, { timeout: 60000 });
    const sixRoll = await p3.eval(`const Cl = await import("${repoUrl}/scripts/cleanup.mjs");
        globalThis.__forceRoll = { hope: 11, fear: 2 };
        try { const r = await Cl.attemptCleanup(game.actors.get("${IDS.chie}"), "${sixTrace?.id ?? "none"}"); return { rolled: Boolean(r?.roll), total: r?.roll?.total ?? null }; }
        finally { delete globalThis.__forceRoll; }`, { timeout: 60000 });
    const sixErased = await settled("incident", () => gm.eval(`return game.scenes.get("${sixTrace?.scene ?? "none"}")?.tokens.get("${sixTrace?.id ?? "none"}") ? null : true;`));
    check("p3: in Stage 6 Chie erases a trace in Dorm B, and the GM's ruling takes it away (E06 C1)",
        Boolean(sixTrace?.scene) && sixRoll.rolled === true && sixErased === true, JSON.stringify({ sixTrace, sixRoll, sixErased }));
    await scanned("incident", INCIDENT_CHAT);

    /* undiscovered: the incident is closed with nobody having found Botan. */
    phase("undiscovered");
    const closed = await gm.eval(`await game.drpg.endMurder({ reason: "closed", followUp: false });
        return { stage: game.drpg.murderState()?.stage ?? null, found: game.settings.get("${MOD}", "bodyFound") ?? null };`, { timeout: 60000 });
    check("gm: the incident closes with the body not yet found", !closed.stage || closed.stage === "idle", JSON.stringify(closed));
    /* THE CLOSED INCIDENT'S TRACE (E05 C14, 27.09.2026; audit S05-42). Nobody copied it, so the close
       hid it, and it is no longer marked as an incident's: the mark names no incident, and until 1.2.64
       the cast of every later incident was drawn it - where this crime scene was. The drawing needs a
       canvas; what p1's and p2's copies of the token say is read here. And a trace of the incident type
       placed now, with none running, is created hidden and unmarked. Red on the C13 tree: both un-hidden
       and marked. */
    const lateTrace = await gm.eval(`const t = await game.drpg.placeRemnant({ sceneId: canvas.scene.id, room: "Dorm B", type: "incident", visibility: "evident", note: "72: an incident's trace, after the close" });
        return t?.id ?? null;`, { timeout: 60000 });
    await settle(600);
    const tracesOn = c => c.eval(`const scene = game.scenes.get("${incidentTrace?.scene ?? "none"}");
        return ${JSON.stringify([incidentTrace?.id ?? "none", lateTrace ?? "none"])}.map(id => { const t = scene?.tokens.get(id);
            return t ? [t.hidden, t.getFlag("${MOD}", "fromIncident") ?? null] : null; });`);
    const [tracesP1, tracesP2] = [await tracesOn(p1), await tracesOn(p2)];
    check("p1 and p2: the closed incident's trace nobody copied is hidden and no longer the incident's, and one placed after the close is created so (E05 C14)",
        incidentTrace?.hidden === false && incidentTrace?.marked === true
        && JSON.stringify(tracesP1) === JSON.stringify([[true, null], [true, null]]) && JSON.stringify(tracesP2) === JSON.stringify(tracesP1),
        JSON.stringify({ incidentTrace, lateTrace, tracesP1, tracesP2 }));
    /* A BODY LOOTED BEFORE ANYBODY FOUND IT (E05 fix r2-F0b, 27.09.2026; the owner's Q1-Q3). Chie, still
       in Dorm B, takes a watch the GM put on Botan - p3's own request, as one who knows of the death
       (Q2). The watch moving between two sheets is world data, which the owner chose; the Truth Bullet
       of it was an item on Chie's sheet, and its creation reached every browser saying "Taken from
       Botan's body." - a death nobody had found (red on e47a5d5). p1 knows nothing yet: what p1's
       browser was sent of Chie's items (each creation and change, as it arrived) and what it holds
       after are the watch, no bullet, and no word of Botan. The bullet comes with the discovery (below). */
    /* A TAKE AS A PLAYER MAKES IT (E68 fix CI a5ebfeaa). Since E68 C10 a Take rolls Hand, and Shadow for its cover where
       the taker's browser sees somebody else in the room, and the GM's client takes nothing on a packet that names no
       roll it drew for the taker (bridge-table.mjs `body.loot` `rolled`; "rollUnknown"). The page throws them as
       anonymity.mjs `takeFromBody` does - `rollTrait` with actionKey "loot", then "lootCover", each naming the body
       (`context.bodyId`, the E68 loot bind) - and asks with their ids; the answer is the GM's, as the request's was before. */
    const lootRoad = (takerId, bodyId, itemId) => `const B = await import("${repoUrl}/scripts/gm-bridge.mjs");
        const { rollTrait } = await import("${repoUrl}/scripts/action-rolls.mjs"), { LOOT } = await import("${repoUrl}/scripts/config.mjs");
        const { othersInRoom } = await import("${repoUrl}/scripts/movement.mjs");
        const taker = game.actors.get("${takerId}"), idOf = r => r?.raw?.message?.id ?? r?.raw?.message?._id ?? null;
        const hand = await rollTrait(taker, LOOT.trait, { actionKey: "loot", context: { bodyId: "${bodyId}" }, title: game.i18n.localize("DRPG.Loot.rollTitle") });
        if (!hand) return { ok: false, rolled: false };
        let cover = null;
        if (othersInRoom(taker).some(other => other?.id !== "${bodyId}")) {
            const shadow = await rollTrait(taker, LOOT.cover.trait, { remember: false, actionKey: "lootCover", context: { bodyId: "${bodyId}" }, title: game.i18n.format("DRPG.Loot.coverTitle", { n: LOOT.cover.threshold }), dc: LOOT.cover.threshold });
            if (shadow) cover = { rollId: idOf(shadow), total: shadow.total, isCritical: shadow.isCritical, withHope: shadow.withHope };
        }
        return await B.requestBodyLoot({ takerId: "${takerId}", bodyId: "${bodyId}", itemId: "${itemId ?? "none"}",
            hand: { rollId: idOf(hand), total: hand.total, isCritical: hand.isCritical, withHope: hand.withHope }, cover });`;
    const WHAT = `const botan = game.actors.get("${IDS.botan}")?.name ?? "?";
        const what = i => ({ name: i.name, bullet: i.getFlag("${MOD}", "category") === "truthBullet",
            names: [i.name, i.system?.description ?? "", JSON.stringify(i.flags?.["${MOD}"] ?? {})].join(" ").includes(botan) });`;
    const newOnChie = (c, before) => c.eval(`${WHAT} const had = new Set(${JSON.stringify(before ?? [])});
        return game.actors.get("${IDS.chie}").items.filter(i => !had.has(i.id)).map(what);`);
    const chieHad = await p1.eval(`${WHAT} globalThis.__chieSent = [];
        globalThis.__chieHook = (i, how) => { if (i?.parent?.id === "${IDS.chie}") globalThis.__chieSent.push({ how, ...what(i) }); };
        globalThis.__chieHooks = [["createItem", i => globalThis.__chieHook(i, "create")], ["updateItem", i => globalThis.__chieHook(i, "update")]];
        for (const [name, fn] of globalThis.__chieHooks) Hooks.on(name, fn);
        return game.actors.get("${IDS.chie}").items.map(i => i.id);`);
    const watch = await gm.eval(`const INV = await import("${repoUrl}/scripts/inventory.mjs");
        const item = await INV.grantItem(game.actors.get("${IDS.botan}"), { name: "72: Botan's watch", category: "tool", tier: 1, override: true, quiet: true });
        return item?.id ?? null;`, { timeout: 60000 });
    const tookWatch = await p3.eval(lootRoad(IDS.chie, IDS.botan, watch), { timeout: 60000 });
    await settled("undiscovered", async () => ((await newOnChie(p1, chieHad)).length ? true : null));
    await settle(800);
    const watchOnP1 = await newOnChie(p1, chieHad);
    const sentToP1 = await p1.eval(`for (const [name, fn] of globalThis.__chieHooks ?? []) Hooks.off(name, fn);
        const sent = globalThis.__chieSent ?? []; delete globalThis.__chieSent; delete globalThis.__chieHooks; delete globalThis.__chieHook; return sent;`);
    check("p1: Chie's loot of Botan's body before the discovery reaches p1 as the watch alone - sent and held: no Truth Bullet, and no word of Botan (E05 fix r2-F0b)",
        Boolean(watch) && tookWatch?.ok === true && JSON.stringify(watchOnP1) === JSON.stringify([{ name: "72: Botan's watch", bullet: false, names: false }])
        && sentToP1.some(r => r.how === "create" && r.name === "72: Botan's watch") && !sentToP1.some(r => r.bullet || r.names),
        JSON.stringify({ watch, tookWatch, watchOnP1, sentToP1 }));
    /* THE LONE FINDER (E05 C10; the owner's Q1, 26.09.2026). Chie leaves Dorm B for the Hall, and
       Aiko (p1's), in no part of the incident, walks in alone: p1 is told privately and knows
       Botan is dead, the table reads no flag, and nothing is announced - two witnesses stay the
       rule, so the discovery below is Aiko's and Daichi's. */
    const told = await p1.eval(`return globalThis.__notifications?.length ?? 0;`);
    await gm.eval(`await canvas.scene.tokens.get("TOKCHIE000000000").update({ x: 2400, y: 400 });
        await canvas.scene.tokens.get("TOKAIKO000000000").update({ x: 600, y: 1300 }); return true;`, { timeout: 60000 });
    const alone = await settled("undiscovered", () => p1.eval(`const a = game.actors.get("${IDS.botan}");
        const told = (globalThis.__notifications ?? []).slice(${told}).map(n => n.msg);
        return game.drpg.isDeadForGm(a) && told.length ? { flag: a.getFlag("${MOD}", "deceased") ?? null, told } : null;`));
    const announced = await gm.eval(`return game.settings.get("${MOD}", "bodyFound")?.room ?? null;`);
    check("p1: Aiko alone with Botan's body is told privately and knows he is dead - no flag on p1, and no body announcement",
        Boolean(alone) && alone.flag === null && announced === null, JSON.stringify({ alone, announced }));
    await scanned("undiscovered", INCIDENT_CHAT);

    /* discovery: a Faint Prep trace is left in Dorm B; Aiko and Daichi walk in, the second
       witness sets the discovery off, and the GM's promotion dialog ticks every trace it lists. */
    phase("discovery");
    const prep = await gm.eval(`const t = await game.drpg.placeRemnant({ sceneId: canvas.scene.id, room: "Dorm B", type: "prep", visibility: "obvious", faint: true, note: "72: a Faint Prep trace" });
        globalThis.__promoted = null;
        globalThis.__dialogAnswers.push(async function promote(cfg) {
            if (cfg.window?.title !== game.i18n.format("DRPG.Chapter.promoteTitle", { room: "Dorm B" })) { globalThis.__dialogAnswers.unshift(promote); return null; }
            const el = document.createElement("dialog");
            if (typeof cfg.content === "string") el.innerHTML = cfg.content; else el.append(cfg.content.cloneNode(true));
            const boxes = [...el.querySelectorAll('input[name="promote"]')];
            boxes.forEach(box => { box.checked = true; });
            globalThis.__promoted = boxes.length;
            const ok = (cfg.buttons ?? []).find(b => b.action === "ok");
            return ok.callback(new window.Event("click"), { form: null }, { element: el });
        });
        return t?.id ?? null;`, { timeout: 60000 });
    await gm.eval(`await canvas.scene.tokens.get("TOKAIKO000000000").update({ x: 600, y: 1300 });
        await canvas.scene.tokens.get("TOKDAICHI0000000").update({ x: 650, y: 1500 }); return true;`, { timeout: 60000 });
    /* The two witnesses leave the discovery waiting for the GM's word (1.2.113): the prompt the walk opened was passed
       over by the promotion's answer above ("Not yet"), so the GM is asked again and answers "Announce", ahead of it. */
    await gm.eval(`const C = await import("${repoUrl}/scripts/chapter.mjs");
        const end = Date.now() + 8000; while (!C.pendingBodyDiscoveries().length && Date.now() < end) await new Promise(r => setTimeout(r, 100));
        globalThis.__dialogAnswers.unshift("announce"); await C.askPendingBodies(); return true;`, { timeout: 60000 });
    /* The promotion is asked after the card and the hold since E11 C4 (body.mjs `runDiscovery`), so the
       hold alone no longer says the dialog was answered: both are waited for. */
    const found = await settled("discovery", () => gm.eval(`const b = game.settings.get("${MOD}", "bodyFound"); return b?.room && globalThis.__promoted !== null ? { room: b.room, promoted: globalThis.__promoted } : null;`));
    check("gm: Aiko and Daichi find Botan in Dorm B, and the promotion dialog lists the Faint Prep trace",
        Boolean(prep) && found?.room === "Dorm B" && found?.promoted >= 1, JSON.stringify({ prep, found }));
    await settle(800);
    const afterP1 = await botanOn(p1);
    check("p1: the discovery made Botan's death the table's - the flag and the status on p1, his bullet gone",
        Boolean(afterP1.flag) && afterP1.status === true && afterP1.bullet === false, JSON.stringify(afterP1));
    /* THE WATCH'S BULLET (E05 fix r2-F0b): the publication gave Chie what the death's row owed her - the
       Truth Bullet of the watch, which names Botan's body now that the table knows it. */
    const watchBullet = await settled("discovery", async () => {
        const got = (await newOnChie(p1, chieHad)).filter(i => i.bullet);
        return got.length ? got : null;
    });
    const watchBulletName = await p1.eval(`return game.i18n.format("DRPG.Loot.bulletName", { item: "72: Botan's watch" });`);
    check("p1: with the discovery Chie holds the Truth Bullet of Botan's watch, and it names his body (E05 fix r2-F0b)",
        JSON.stringify(watchBullet) === JSON.stringify([{ name: watchBulletName, bullet: true, names: true }]), JSON.stringify({ watchBullet, watchBulletName }));
    /* WHAT THE PROMOTION WROTE (E05 C14, 27.09.2026; audit S05-06, S06-02). The dialog above ticked the
       Faint Prep trace: its row on the GM reads faint no more and tied to the crime, and p1's copy of its
       token carries nothing of it - until E04 the ticks went onto the token, where every console read
       them and nothing else did. The token reaches p1 as every hidden token does (S17-64). */
    const REM = `const R = await import("${repoUrl}/scripts/remnants.mjs"); const scene = game.scenes.active ?? canvas.scene;`;
    const promotedRow = await gm.eval(`${REM} const d = R.remnantData(scene.tokens.get("${prep ?? "none"}"));
        return d ? { faint: d.faint, tied: d.tiedToCrime } : null;`);
    const promotedOnP1 = await p1.eval(`const t = (game.scenes.active ?? canvas.scene).tokens.get("${prep ?? "none"}");
        return t ? Object.keys(t._source?.flags?.["${MOD}"] ?? {}).sort() : null;`);
    check("gm and p1: the promoted Faint Prep trace's row reads faint no more and tied to the crime, and p1's copy of its token carries neither (E05 C14)",
        promotedRow?.faint === false && promotedRow?.tied === true && JSON.stringify(promotedOnP1) === JSON.stringify(["isRemnant"]),
        JSON.stringify({ promotedRow, promotedOnP1 }));
    /* A BODY LOOTED (E05 C14, 27.09.2026; audit S05-39 (3)). Botan's death is the table's now; the GM
       puts a torch on him, and Aiko (p1's) takes it through p1's own request. The GMs' row names the
       body's trace and the torch, and Botan carries no `lootTrace` flag on p1 or p2 - until 1.2.64 he
       did, and every console read the trace's token id and what had been taken off him (red on the C13
       tree). The torch moving between two sheets is world data, which the handbook writes down (S05-39 (4)). */
    const torch = await gm.eval(`const INV = await import("${repoUrl}/scripts/inventory.mjs");
        const item = await INV.grantItem(game.actors.get("${IDS.botan}"), { name: "72: Botan's torch", category: "tool", tier: 1, override: true, quiet: true });
        return item?.id ?? null;`, { timeout: 60000 });
    /* Aiko walks back to the body first (E14 part 1 C1: a body is looted only from its room, inventory.mjs
       `transferRefusal`): the discovery's gathering left her outside every room here (measured 24.10.2026: no room at
       x 2120, y 1500, the harness's fallback placement), Botan in Dorm B. */
    await gm.eval(`await canvas.scene.tokens.get("TOKAIKO000000000").update({ x: 600, y: 1300 }); return true;`, { timeout: 60000 });
    await settle(500);
    const looted = await p1.eval(lootRoad(IDS.aiko, IDS.botan, torch), { timeout: 60000 });
    const lootRow = await settled("discovery", () => gm.eval(`const S = await import("${repoUrl}/scripts/gm-stores.mjs");
        const row = S.lootTraceStore?.get("${IDS.botan}"); return row?.tokenId ? { tokenId: row.tokenId, taken: row.taken } : null;`));
    const lootFlag = c => c.eval(`return game.actors.get("${IDS.botan}")?.flags?.["${MOD}"]?.lootTrace ?? null;`);
    const [lootP1, lootP2] = [await lootFlag(p1), await lootFlag(p2)];
    check("gm, p1 and p2: Aiko's loot of Botan's torch is the GMs' row, and Botan carries no loot record on p1 or p2 (E05 C14)",
        Boolean(torch) && (lootRow?.taken ?? []).includes("72: Botan's torch") && lootP1 === null && lootP2 === null,
        JSON.stringify({ torch, looted, lootRow, lootP1, lootP2 }));
    await scanned("discovery", { ...KILLER_CHAT, who: ["p1"] });

    /* OBJECTION! UNDER THE CANARY (E79 fix r4-G3, 1.2.79; the round-4 review's SEC4-4). C16 writes the trial queue's
       `pending` and `messageId` and a card the primary GM posts and rewrites - pending, filled, withdrawn - with its
       flags, and until this phase no player's browser was scanned after one. The GM gives Aiko (p1's) a Truth Bullet
       whose GM half is planted (its GM note and its reading, which waits for an Analyze) and three actions, and opens a
       Class Trial's debate. p1 presses as the trial bar does (`raiseObjection`); the GM has no voice Room here, so p1
       names Daichi, and the bullet picker waits while the canary scans the pending Objection; then it answers Aiko's
       bullet and the canary scans the filled card; then, after the GM's Back to debate, p1 raises a second one and
       closes its picker, and the canary scans the withdrawn card. Each scan is `scanned`'s: the markers on every
       player's browser, p1's and p2's world data, and p1's chat. Read 17.10.2026: no scan found either marker, so the
       module was not changed; the filled card built with the GM's note on it (fix r4-G3's mutant c1) fails the filled
       scan on p1's ChatMessage content.
       DAICHI TAKES PART FOR THIS PHASE (CI 31.10.2026, run 41213884161). Since E51 C6 (9adbb165; E51-40, the owner's
       amend of 14.10 (3)) an Objection aims only at the trial's participants (trial-floor.mjs `targetRefusal`, vote.mjs
       `trialParticipants`: a player's student, one a player, the dead left out), and Daichi is nobody's in this world,
       so the primary refused Aiko's Objection at him ("the student named may not be objected to now"), nothing was
       pending, and the bullet picker this phase planted waited for good (p1's next eval timed out). The only other
       participant here is Chie, whose name the chat scans look for. So the GM gives Daichi to p2 for the phase - p2's
       Botan is dead, so the trial seats Daichi for p2 - and takes him back before the verdict; read below. */
    phase("objection");
    const daichiSeated = await gm.eval(`const V = await import("${repoUrl}/scripts/vote.mjs");
        await game.actors.get("${IDS.daichi}").update({ "ownership.${IDS.p2}": 3 });
        return V.trialParticipants({ connected: false }).some(p => p.actor.id === "${IDS.daichi}" && p.user.id === "${IDS.p2}");`, { timeout: 60000 });
    check("gm: Daichi, given to p2 for the Objection, is one of the trial's participants (E51-40)", daichiSeated === true, JSON.stringify({ daichiSeated }));
    await settle(500);
    const objNote = canary.marker("bullet.note"), objReading = canary.marker("bullet.reading");
    const OBJ = `const F = await import("${repoUrl}/scripts/trial-floor.mjs"); const T = await import("${repoUrl}/scripts/trial.mjs");`;
    const objSetup = await gm.eval(`${OBJ} const aiko = game.actors.get("${IDS.aiko}");
        const item = await game.drpg.createTruthBullet(aiko, { name: "72: Aiko's receipt", playerText: "A crumpled receipt.", gmNote: "${objNote}", analyzedText: "${objReading}" });
        await aiko.setFlag("${MOD}", "freeActionGrants", 0);
        await aiko.update({ "system.resources.actions.max": 3, "system.resources.actions.value": 3 });
        await game.drpg.setClock({ phase: "classTrial" });
        if (F.trialFloor()) await F.endFloor();
        await F.startFloor({});
        return { item: item?.id ?? null, floor: F.trialFloor()?.mode ?? null };`, { timeout: 60000 });
    await settle(800);
    /* the floor's card, or once the floor lets it go the newest Objection's card, as 63 Y reads it */
    const objCardOn = `${OBJ} const f = F.trialFloor();
        const m = game.messages.get(f?.messageId ?? "") ?? game.messages.contents.filter(x => x.getFlag("${MOD}", T.TRIAL_FLAGS.objection) === true).at(-1) ?? null;
        return { mode: f?.mode ?? null, pending: f?.pending ?? null, target: f?.targetId ?? null, card: m?.id ?? null,
            item: m?.getFlag("${MOD}", T.TRIAL_FLAGS.item) ?? null, withdrawn: Boolean(m?.getFlag("${MOD}", T.TRIAL_FLAGS.withdrawn)) };`;
    await p1.eval(`${OBJ} const aiko = game.actors.get("${IDS.aiko}");
        globalThis.__dialogAnswers.push(async () => "${IDS.daichi}");
        globalThis.__dialogAnswers.push(async () => {
            await new Promise(resolve => { globalThis.__s72pick = resolve; });
            return { itemId: "${objSetup.item ?? "none"}", comment: "72: the receipt says otherwise" };
        });
        globalThis.__s72raise = T.raiseObjection(aiko);
        return true;`);
    const objPending = await settled("objection", () => gm.eval(objCardOn).then(v => (v.mode === "objection" && v.pending === true && v.card ? v : null)));
    await scanned("objection pending", { ...KILLER_CHAT, who: ["p1"] });
    const objFilled = await p1.eval(`globalThis.__s72pick?.(); return await globalThis.__s72raise;`, { timeout: 60000 });
    await settle(800);
    const objCard = await gm.eval(objCardOn);
    check("gm: Aiko's Objection is raised at Daichi pending, then filled with her planted bullet (E79 fix r4-G3)",
        objSetup.floor === "debate" && objPending?.target === IDS.daichi && objFilled === true && objCard.card === objPending?.card
            && objCard.item === objSetup.item && objCard.pending === false, JSON.stringify({ objSetup, objPending, objFilled, objCard }));
    await scanned("objection filled", { ...KILLER_CHAT, who: ["p1"] });
    const objAgain = await gm.eval(`${OBJ} await F.returnToDebate({}); return F.trialFloor()?.mode ?? null;`);
    const objClosed = await p1.eval(`${OBJ} const aiko = game.actors.get("${IDS.aiko}");
        globalThis.__dialogAnswers.push(async () => "${IDS.daichi}");
        globalThis.__dialogAnswers.push(async () => null);
        return await T.raiseObjection(aiko);`, { timeout: 60000 });
    const objWithdrawn = await settled("objection", () => gm.eval(objCardOn).then(v => (v.withdrawn && v.mode === "debate" ? v : null)), 10000);
    check("gm: a second Objection whose picker p1 closes is withdrawn at once, the floor back in the debate (E79 fix r4-G3)",
        objAgain === "debate" && objClosed === false && Boolean(objWithdrawn?.card) && objWithdrawn.card !== objCard.card && objWithdrawn.item === null,
        JSON.stringify({ objAgain, objClosed, objWithdrawn }));
    await scanned("objection withdrawn", { ...KILLER_CHAT, who: ["p1"] });
    await gm.eval(`${OBJ} if (F.trialFloor()) await F.endFloor();
        await game.actors.get("${IDS.daichi}").update({ "ownership.${IDS.p2}": 0 }); return true;`, { timeout: 60000 });

    /* verdict: the trial names Daichi, which is wrong - Chie survives, and is the Blackened
       the verdict rewards. p1 votes; p3 (the killer's player) too; p2's student is dead. */
    phase("verdict");
    await gm.eval(`await game.drpg.setClock({ phase: "classTrial" }); await game.drpg.startFloor(); return true;`, { timeout: 60000 });
    for (const c of [p1, p3]) {
        await c.eval(`globalThis.__dialogAuto = true;
            globalThis.__dialogAnswers.push(async function ballot(cfg) {
                if (!(cfg.classes ?? []).includes("drpg-ballot")) { globalThis.__dialogAnswers.unshift(ballot); return null; }
                const el = document.createElement("dialog");
                if (typeof cfg.content === "string") el.innerHTML = cfg.content; else el.append(cfg.content.cloneNode(true));
                const radio = el.querySelector('input[name="choice0"][value="${IDS.daichi}"]');
                if (!radio) return null;
                radio.checked = true;
                const button = (cfg.buttons ?? []).find(b => b.default) ?? cfg.buttons?.[0];
                return button.callback(new window.Event("click"), { form: null }, { element: el });
            });
            return true;`);
    }
    const ballots = await gm.eval(`return await game.drpg.openVote();`, { timeout: 60000 });
    await settled("verdict", () => gm.eval(`const V = await import("${repoUrl}/scripts/vote.mjs"); return V.votesIn() >= 2 ? true : null;`));
    /* The surviving Blackened's Level Up (E05 C11; audit S03-01, S06-01): until 1.2.64 the wrong
       verdict applied it at once, and p1 read Chie's new maximum Health and `advances`, and a card
       spoken by Chie with the Level Up's sound. The GM's Level Up window, if one opens, is answered
       with every pick a point in Body, +1 max Health with it since E64 C6 (the harness's own default press cannot read that form), so
       a verdict that still applied it would show on p1 as a rise; it waits in the GMs' store now. */
    const chieOnP1 = () => p1.eval(`const a = game.actors.get("${IDS.chie}");
        const fresh = game.messages.filter(m => !(globalThis.__verdictFrom ?? new Set()).has(m.id));
        return { max: a.system?.resources?.hitPoints?.max ?? null, advances: a.getFlag("${MOD}", "advances") ?? 0,
            spoken: fresh.filter(m => m.speaker?.actor === "${IDS.chie}").length,
            sfx: fresh.filter(m => m.flags?.["${MOD}"]?.sfx === "levelUp").length };`);
    await p1.eval(`globalThis.__verdictFrom = new Set(game.messages.map(m => m.id)); return true;`);
    const chieBefore = await chieOnP1();
    const verdict = await gm.eval(`globalThis.__dialogAnswers.push(async function advance(cfg) {
            if (!(cfg.classes ?? []).includes("drpg-advance")) { globalThis.__dialogAnswers.unshift(advance); return null; }
            const n = ((cfg.content?.innerHTML ?? String(cfg.content ?? "")).match(/name="pick\\.\\d+\\.option"/g) ?? []).length;
            return Array.from({ length: n }, () => ({ option: "trait", trait: "strength" }));
        });
        const r = await game.drpg.closeVote();
        try {
            await game.drpg.applyVerdict?.({ correct: false, executedIds: ["${IDS.daichi}"], blackenedIds: ["${IDS.chie}"] });
        } finally {
            const q = globalThis.__dialogAnswers, at = q.findIndex(f => f?.name === "advance");
            if (at >= 0) q.splice(at, 1);
        }
        const V = await import("${repoUrl}/scripts/vote.mjs");
        return { accused: r?.accusedId ?? null, applied: V.trialProgress().verdictApplied === true,
            chieAlive: !game.drpg.isDeceased(game.actors.get("${IDS.chie}")) };`, { timeout: 90000 });
    check("gm: the vote names Daichi, a wrong verdict, and Chie survives it",
        ballots >= 2 && verdict.accused === IDS.daichi && verdict.applied && verdict.chieAlive, JSON.stringify({ ballots, verdict }));
    await settle(800);
    const chieAfter = await chieOnP1();
    check("p1: the wrong verdict wrote nothing on Chie - her maximum Health and advances are as they were (E05 C11)",
        chieAfter.max === chieBefore.max && chieAfter.advances === chieBefore.advances, JSON.stringify({ chieBefore, chieAfter }));
    check("p1: no card of the wrong verdict is spoken by Chie or carries the Level Up's sound (E05 C11)",
        chieAfter.spoken === 0 && chieAfter.sfx === 0, JSON.stringify(chieAfter));
    const waiting = await gm.eval(`const S = await import("${repoUrl}/scripts/gm-stores.mjs");
        const row = S.deferredOfferStore?.get("${IDS.chie}"); return row ? { kind: row.kind, count: row.count } : null;`);
    check("gm: Chie's Reinforced Level Up waits in the GMs' store for the class (E05 C11)",
        waiting?.kind === "reinforced" && waiting?.count === 1, JSON.stringify(waiting));
    await scanned("verdict", { ...KILLER_CHAT, who: ["p1"] });

    /* summary: THE CASE'S SUMMARY AFTER A WRONG VERDICT (E99 C8, 12.11.2026; the owner's goal for E99: only what was
       discovered, and the solution only when the class voted right). The GM writes this chapter's schema: a deduction
       ticked (its name plain, so p1 can be read receiving it; its GM note a marker), a deduction not ticked (its name a
       marker) and the solution (its name and words markers; the vote above was wrong). Show summary is sent from the GM;
       then every player's browser is scanned for the markers, p1's and p2's world data and chat as after each phase, and
       the card p1 holds is read: the ticked deduction's name on it, and no actor id of Chie's anywhere in it. */
    phase("summary");
    const sum = { note: canary.marker("case.note"), unticked: canary.marker("case.unticked"),
        solution: canary.marker("case.solution"), solutionText: canary.marker("case.solutiontext") };
    const SHOWN = "The lights went out before the scream";
    const sent = await gm.eval(`const CS = await import("${repoUrl}/scripts/case-schema.mjs");
        const ch = (await import("${repoUrl}/scripts/clock.mjs")).getClock().chapter;
        await CS.setCaseNode(ch, "canary-d1", { kind: "deduction", label: "${SHOWN}", text: "${sum.note}" });
        await CS.setCaseNode(ch, "canary-d2", { kind: "deduction", label: "${sum.unticked}" });
        await CS.setCaseNode(ch, "canary-s1", { kind: "solution", label: "${sum.solution}", text: "${sum.solutionText}", inputs: ["canary-d1", "canary-d2"] });
        await CS.setCaseTick(ch, "canary-d1", true);
        globalThis.__dialogAnswers.push(async function summary(cfg) {
            if (!(cfg.classes ?? []).includes("drpg-window-case-summary")) { globalThis.__dialogAnswers.unshift(summary); return null; }
            return "send";
        });
        try { return await (await import("${repoUrl}/scripts/case-summary.mjs")).showCaseSummary(); }
        finally { const q = globalThis.__dialogAnswers, at = q.findIndex(f => f?.name === "summary"); if (at >= 0) q.splice(at, 1); }`, { timeout: 60000 });
    const card = await settled("summary", () => p1.eval(`const m = game.messages.contents.findLast(m => m.flags?.["${MOD}"]?.caseSummary === true);
        return m ? { content: m.content, doc: JSON.stringify(m.toObject?.() ?? m) } : null;`), 20000);
    check("gm: Show summary sends the case's summary after the wrong verdict (E99 C7)", typeof sent === "string" && Boolean(card), JSON.stringify({ sent, card: Boolean(card) }));
    check("p1: the summary's card names the ticked deduction and no actor id of Chie's (E99 C8)",
        Boolean(card) && card.content.includes(SHOWN) && !card.doc.includes(IDS.chie), JSON.stringify({ shown: card?.content?.includes(SHOWN), chie: card?.doc?.includes(IDS.chie) }));
    await scanned("summary", { ...KILLER_CHAT, who: ["p1", "p2"] });

    /* THE NOTICE HISTORY IS IN THE DUMP (E81 C4, 12.10.2026; the A7 plan's 2.3). From E81 C3 and C4 every card a
       player's browser draws - the catch-all's, the messenger's, the trial's evidence, the day summary, the safeword's,
       a request not carried out - is kept in that browser's client setting `noticeHistory` to the season's reset: a
       second, lasting copy of what reached the player. Every scan above read each player's client settings as
       `clientStore` (client-entry.mjs `dumpForCanary`, lib/canary.mjs), the history's value among them, so a marker
       kept there is a hit like any other. This says that the value was there and held p1's cards, so that the
       silence about it measured something. The window's text joins the dump with the window (E81 C7). */
    const history = await dump("p1").then(d => {
        let value = d.settings?.client?.[`${MOD}.noticeHistory`] ?? null;
        if (typeof value === "string") value = JSON.parse(value);
        const own = Object.entries(value?.sections ?? {}).find(([key]) => key.endsWith(`.${d.userId}`))?.[1] ?? null;
        return { sections: Object.keys(value?.sections ?? {}).length, entries: own?.entries?.length ?? 0,
            sources: [...new Set((own?.entries ?? []).map(e => e.source))].sort() };
    });
    check("p1: the notice history the canary scanned is in p1's dump and holds the cards p1 was shown (E81 C4)",
        history.entries > 0, JSON.stringify(history));

    /* THE WINDOW'S TEXT IS IN THE DUMP (E81 C7, 12.10.2026). The history window draws what the setting holds - each
       entry's title and words, and once an entry is opened, its card's markup as a snapshot - into the page, and the
       page is the dump's `dom` surface. p1 opens the window and every entry in it, the canary scans with the window up,
       and then this says that the window was there with entries and snapshots, so that the scan's silence measured it. */
    const shown = await p1.eval(`await game.drpg.openNotices();
        await new Promise(r => setTimeout(r, 300));
        const root = document.querySelector(".drpg-window-notices");
        for (const d of root?.querySelectorAll("details") ?? []) d.open = true;
        await new Promise(r => setTimeout(r, 300));
        return { open: Boolean(root), entries: root?.querySelectorAll(".drpg-notice-entry").length ?? 0,
            snapshots: root?.querySelectorAll(".drpg-notice-snapshot").length ?? 0 };`);
    await scanned("notice window", { ...KILLER_CHAT, who: ["p1"] });
    check("p1: the notice history window the canary scanned was open, with entries and their snapshots (E81 C7)",
        shown.open && shown.entries > 0 && shown.snapshots > 0, JSON.stringify(shown));
    await p1.eval(`await foundry.applications.instances?.get("drpg-notices")?.close(); return true;`);
    /* THE TRIAL'S LIST OF THE DEAD ON A PLAYER'S BROWSER (E70 fix p1-G1, 28.10.2026; the review's TST-1 = E70P1-R07, E70-24).
       The list (trialProgress.mutedDead, voice.mjs `settleTrialVoices`) names a death nobody has found: world data every
       browser holds, public on purpose while the Class Trial runs (TR30) and nowhere else - world-secrets.mjs lifts its
       rule only while the clock's phase is the trial, so every world scan above, run in the trial, passed it, and one
       after the trial would not. Read here: on p1 in the trial the list is there and names only students the GMs hold
       dead (an open incident's living victim was listed until the fix, SEC-1); the GM ends the trial; on p1 the list is
       gone, and the world scan after it finds nothing outside known-leaks.json. The disclosure itself, a death nobody has
       found on that list in the trial, is known-leaks.json's TR30 (closes E72 (part A, formerly E67)), measured in 67-trial-modes' phase D, where
       the list holds such a death; here every death on it has been found (E70 C13). */
    phase("after the trial");
    const listOnP1 = () => p1.eval(`const r = game.settings.get("${MOD}", "trialProgress") ?? {}, c = game.settings.get("${MOD}", "clock") ?? {};
        return { phase: c.phase ?? null, has: Object.hasOwn(r, "mutedDead"), list: [...(r.mutedDead ?? [])].sort() };`);
    const listIn = await listOnP1();
    const listDead = await gm.eval(`const C = await import("${repoUrl}/scripts/chapter.mjs");
        return ${JSON.stringify(listIn.list)}.map(id => Boolean(game.actors.get(id)) && C.isDeadForGm(game.actors.get(id)));`);
    check("p1: in the Class Trial the trial's list of the dead is in p1's world data and names only students the GMs hold dead (E70-24, TR30; fix p1-G1)",
        listIn.phase === "classTrial" && listIn.has && listIn.list.length > 0 && listDead.every(Boolean), JSON.stringify({ listIn, listDead }));
    await gm.eval(`await game.drpg.setClock({ phase: "dailyLife" }); return true;`, { timeout: 90000 });
    const listOut = await settled("after the trial", () => listOnP1().then(v => (v.phase !== "classTrial" && !v.has ? v : null)), 20000) ?? await listOnP1();
    check("p1: once the trial has ended the trial's list of the dead is gone from p1's world data (E70-24; fix p1-G1)",
        listOut.phase !== "classTrial" && !listOut.has, JSON.stringify(listOut));
    await scanned("after the trial");

    /* A SECRET PROJECT'S INSIDER KEEPS IT THROUGH A CLEARED CHAT LOG (E101's review of S17-31, R2, 13.11.2026). Since S17-31
       the countdown every browser holds carries no name and tells no player apart, so what a player in on a secret
       project knows of it - that they are in on it, and its name - has to reach their browser some other way. Until this
       fix it was a GM's private card, read off the chat log (projects-secrecy.mjs `toldSight`): the GM's Clear Chat Log
       took the project out of every insider's tray, and the GMs' record that they had been told kept it from being sent
       again. Here p3 (Chie's player, the trap's builder, in on the project) reads it, the GM clears the log as the chat's
       Clear button does (`deleteAll`), and p3 reads it again. The name is compared here, not on the page. Red at a6203bdc:
       after the clear p3 held neither. */
    const sightOn = () => p3.eval(`const P = await import("${repoUrl}/scripts/projects.mjs");
        const row = P.allProjects().find(p => p.id === "${made ?? "none"}");
        return { sees: P.canSee("${made ?? "none"}"), name: String(row?.name ?? ""), description: String(row?.description ?? "") };`)
        .then(r => ({ sees: r.sees, named: r.name === project.name, described: r.description === project.description }));
    const sightBefore = await sightOn();
    const cleared = await gm.eval(`await ChatMessage.deleteDocuments([], { deleteAll: true });
        await new Promise(r => setTimeout(r, 1500)); return game.messages.size;`, { timeout: 60000 });
    const sightAfter = await sightOn();
    check("p3: the player in on the secret project still holds it, by its name, after the GM clears the chat log (E101's review of S17-31, R2)",
        Boolean(made) && sightBefore.sees && sightBefore.named && cleared === 0 && sightAfter.sees && sightAfter.named,
        JSON.stringify({ sightBefore, cleared, sightAfter }), { flow: "projects" });
    /* ITS DESCRIPTION TOO (Open 103, E44's, carried by E43 as E43-F9; built 14.11.2026 on the line claude/e39-43-113). A
       secret project's description reached its insiders on a private card alone (projects.mjs `tellDescription`), read
       off the chat log (`toldDescription`), and the GMs' record of who was told (`descriptionTold`) kept it from being
       sent again: the same road as the name's before R2, read the same way. Red at 1463f22b: p3 read the description
       before the clear and "" after it. */
    check("p3: the player in on the secret project still reads its description after the GM clears the chat log (Open 103, E43-F9)",
        Boolean(made) && sightBefore.described && cleared === 0 && sightAfter.described,
        JSON.stringify({ sightBefore, cleared, sightAfter }), { flow: "projects" });


    /* ------------------------------------------------------------------------------------------------------------
     * THE SEASON ON (E43's whole-season canary, 14.11.2026 on the line claude/e39-43-113; the plan's "72-canary ... walks a
     * whole season"). After the trial the table goes on: the chapter is ended as a GM ends it (`openChapterEndDialog`,
     * its window answered next chapter, nothing revealed), a second chapter is played with secrets of its own - its Key
     * Remnant plan, a hidden trace's note and subject, a Truth Bullet's GM note, a secret project nobody is in on with
     * its description, p1's pre-session note - and the season is reset (season-setup.mjs `resetSeason`, every group
     * ticked, as 65 D runs it). After each, every player's browser is scanned for every marker planted since the start
     * of the run, chapter one's as well, and p1's and p2's world data for Chie's id (chapter one's Blackened, never
     * revealed by the wrong verdict). After the reset the GMs' stores no longer hold most of the markers either; the
     * scan is told which seeds the reset takes (`gone`) and holds the GM to that both ways, and still looks for every
     * marker on every player. What this does not walk: a second incident and trial in chapter two (10-murder's, 63's and
     * 65's), and a second GM across the reset (61's).
     * ------------------------------------------------------------------------------------------------------------ */
    phase("chapter end");
    const endedChapter = await gm.eval(`const C = await import("${repoUrl}/scripts/chapter.mjs"), { getClock } = await import("${repoUrl}/scripts/settings.mjs");
        const from = getClock().chapter;
        globalThis.__dialogAnswers.push(() => ({ reveal: false, sweep: false, faint: false, keys: false, endTrial: false, nextChapter: true, nextSession: true, nextMorning: true }));
        const ended = Boolean(await C.openChapterEndDialog());
        await new Promise(r => setTimeout(r, 1500));
        return { from, to: getClock().chapter, ended, phase: getClock().phase };`, { timeout: 120000 });
    check("gm: the chapter is ended as a GM ends it, nothing revealed, and the clock reads the next chapter",
        endedChapter.ended === true && endedChapter.to === endedChapter.from + 1, JSON.stringify(endedChapter));
    await scanned("chapter end", KILLER_CHAT);

    phase("second chapter");
    const ch2 = endedChapter.to;
    const kp2 = { name: canary.marker("keyplan.name"), text: canary.marker("keyplan.text"),
        analysis: canary.marker("keyplan.analysis"), note: canary.marker("keyplan.note") };
    const trace2 = { note: canary.marker("remnant.note"), subject: canary.marker("remnant.subject") };
    const bulletNote2 = canary.marker("bullet.note");
    const project2 = { name: canary.marker("project.name"), description: canary.marker("project.description") };
    const note2 = canary.marker("note.player", { allowed: ["gm", "p1"] });
    const planted2 = await gm.eval(`await game.drpg.setKeyPlan({ chapter: ${Number(ch2)}, entries: [{ name: "${kp2.name}", text: "${kp2.text}", analysis: "${kp2.analysis}", note: "${kp2.note}" }] });
        const t = await game.drpg.placeRemnant({ sceneId: canvas.scene.id, room: "Gym", type: "prep", visibility: "obvious", note: "${trace2.note}", subject: "${trace2.subject}" });
        const b = await game.drpg.createTruthBullet(game.actors.get("${IDS.aiko}"), { name: "A second ticket", playerText: "The other half.", gmNote: "${bulletNote2}" });
        const p = await game.drpg.createProject({ name: "${project2.name}", secret: true, description: "${project2.description}" });
        return { trace: t?.id ?? null, bullet: b?.uuid ?? null, project: p?.id ?? null };`, { timeout: 90000 });
    const note2Saved = await p1.eval(`const { saveNote } = await import("${repoUrl}/scripts/pre-session-note.mjs"); return await saveNote(game.user.id, "${note2}");`, { timeout: 30000 });
    check("gm: chapter two's secrets are planted - its Key plan, a trace, a Truth Bullet's GM note, a secret project nobody is in on, p1's note",
        Boolean(planted2.trace && planted2.bullet && planted2.project) && Boolean(note2Saved), JSON.stringify({ planted2, note2Saved }));
    await scanned("second chapter", KILLER_CHAT);

    phase("season end");
    const reset = await gm.eval(`const R = await import("${repoUrl}/scripts/season-setup.mjs"), X = await import("${repoUrl}/scripts/season-exceptions.mjs");
        const { gmStoresIdle } = await import("${repoUrl}/scripts/gm-store.mjs");
        const word = game.i18n.localize("DRPG.Season.resetWord");
        globalThis.__dialogAnswers.push(config => { const c = config?.content;
            return { word, ticked: X.RESET_GROUPS.map(g => g.key), cast: ({ to: c?.querySelector?.('[name="castTo"]:checked')?.value ?? null }) }; });
        const result = await R.resetSeason();
        await gmStoresIdle();
        await new Promise(r => setTimeout(r, 1500));
        return { groups: X.RESET_GROUPS.length, cleared: result?.cleared?.length ?? null, failed: result?.failed ?? null };`, { timeout: 180000 });
    check("gm: the season is reset with every group ticked, and no group failed",
        reset.cleared === reset.groups && Array.isArray(reset.failed) && reset.failed.length === 0, JSON.stringify(reset));
    await settle(800);
    /* The world's invariants read at once after the reset (E40 item 2's checkState, the plan's "season-wipe on a copy" as
       far as the harness's world goes): the cluster reads them after the whole scenario too, this pins them to the reset. */
    const stateAfterReset = await gm.eval(`const r = game.drpg.checkState({ quiet: true }); return r ? { ok: r.ok, problems: r.problems.map(p => p.code + ": " + p.text) } : null;`);
    check("gm: right after the season's reset the world's invariants hold (game.drpg.checkState)", stateAfterReset?.ok === true, JSON.stringify(stateAfterReset));
    await canary.scan({ phase: "season end", gone: SEASON_GONE });
    await canary.worldScan({ phase: "season end", ids: [IDS.chie] });
    /* No chat scan here: the reset deletes the chat log (season-wipe.mjs, the chat group) and leaves p1 and p2 no message
       to read (measured 14.11.2026: held 0 on both), so
       what is read instead is that, as a fact. */
    const chatLeft = [];
    for (const c of [p1, p2]) chatLeft.push(await c.eval(`return game.messages.size;`));
    check("p1 and p2: after the season's reset neither holds a chat message, so no card of the season is left to read",
        chatLeft.every(n => n === 0), JSON.stringify(chatLeft));

    /* A SEALED REPAIR'S END CARD (E43-F11, 15.11.2026). A secret target's repair is sealed to the target's insiders at the
       sabotage; a GM sharing the repair with another player afterwards makes its readers differ from the target's. The one
       card the completion posted named the target by the GMs' name to every reader of the repair: measured on p2, given the
       repair alone, "Repair - finished. Work on <the target's name> can resume." Now each reader is told in the words they
       may read (projects.mjs `projectLabel(targetId, user)`): p1, in on the target, reads its name; p2 is told the repair
       is done and reads no name of the target. Read on each browser off the card's words (secret.mjs `wordsOf`). */
    phase("a sealed repair's end");
    const REPAIRED = "SUITE 72 lantern plan";
    const madeF11 = await gm.eval(`const P = await import("${repoUrl}/scripts/projects.mjs");
        const t = (await P.createProject({ name: ${JSON.stringify(REPAIRED)}, target: 3, secret: true, viewers: ["${IDS.p1}"] }))?.id ?? null;
        await new Promise(r => setTimeout(r, 400));
        const r = (await P.sabotageProject(t, 1))?.repair?.id ?? null;
        await new Promise(r => setTimeout(r, 400));
        await P.shareWith(r, "${IDS.p2}");
        await new Promise(r => setTimeout(r, 400));
        await P.addProgress(r, 1);
        return { t, r };`, { timeout: 60000 });
    await settle(2500);
    const endWords = c => c.eval(`const S = await import("${repoUrl}/scripts/secret.mjs"); const out = [];
        for (const m of game.messages.contents) { const w = String(await S.wordsOf(m, 3000)); if (/finished/.test(w)) out.push(w.replace(/<[^>]+>/g, " ")); }
        return out;`, { timeout: 60000 });
    const f11 = { made: madeF11, p1: await endWords(p1), p2: await endWords(p2) };
    check("a sealed repair's end card: p1, in on the secret target, reads the target's name; p2, given the repair alone, is told it is done and reads no name of the target",
        f11.p1.some(w => w.includes(REPAIRED)) && f11.p2.length > 0 && !f11.p2.some(w => w.includes(REPAIRED)), JSON.stringify(f11));
    await gm.eval(`const P = await import("${repoUrl}/scripts/projects.mjs");
        for (const id of [${JSON.stringify(madeF11.r)}, ${JSON.stringify(madeF11.t)}]) if (id) await P.deleteProject(id).catch(() => null);
        return true;`, { timeout: 60000 }).catch(() => null);
}
