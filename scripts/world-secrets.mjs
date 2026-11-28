/**
 * Danganronpa RPG - what world data may never hold (E05 C2, 26.09.2026; the stage's
 * verify, R9's extension).
 * ---------------------------------------------------------------------------
 * Foundry sends the whole world to every browser: every world setting, and every
 * actor's, user's, token's, chat message's and item's flags - an unlinked token's own actor
 * data among them - are on every player's machine, readable from
 * its console whatever the interface chooses to show. This file is the one
 * statement of what must never be among them - a rule per module world setting,
 * one for every module world setting, and one per document type's flags - and
 * `findWorldSecrets` reads a snapshot of a world against it, and for the actor ids
 * it is given (a killer's, in 72-canary). R9 (tier 0) applies it to the world the
 * suite runs in, R190 (tier 1) to a fixture per rule, and 72-canary to a player's
 * browser after every phase of a chapter (lib/canary.mjs `worldScan`).
 *
 * THE RULE GROWS WITH WHAT IS CLOSED. A rule comes in with the commit that takes
 * its secret out of world data, and not before: a rule for a secret still there
 * fails R9 at every table until then, and the harness names such a secret a known
 * leak until its commit. At E05 C2 the rule holds what C1 closed - projectMeta's
 * killer, builder, condition and trigger - and R9's five answer-key names, which
 * were its whole list; E05's later commits add theirs. Since E43 (13.11.2026) the
 * fields only the GMs hold are one registry, gm-store.mjs SECRET_FIELDS: everySetting's
 * answer key below is one of its owners (registered by gm-stores.mjs), beside a secret
 * project's fields and an incident's cast (R5203). A field held everywhere may be let stand in one setting,
 * with the reason written beside it (`except`); R190 fixtures both halves.
 *
 * IMPORTS NOTHING, so Node reads it (the harness, the tools) exactly as the
 * module does.
 */

export const WORLD_SECRET_MODULE = "danganronpa-rpg";

/**
 * A module world setting with no row of its own here holds nothing the rule
 * keeps out, and `everySetting` reads it still: `documentLanguage` (E66 C1) holds a
 * language code alone; `sequences` (E61 C1) a boolean alone, the table's switch for the
 * full-screen sequences; `readyRound` (E37 C3) holds a readiness round's user ids, the
 * GM who pressed and each player's Done or One moment - what the GM's window lists -
 * nothing a player may not see. `chapterEnd` (E42 C2) and `seasonReset` (E42 C4) hold
 * nothing a player may not see either, and have a row since E42 fix FG4 (the end
 * review's S-M4): the keys each may hold (`only`), so a field added to either is found
 * here before it ships.
 *
 * The rule. `settings` is keyed by a module world setting's key, without the
 * namespace: `fields` it may never hold at any depth, `empty` (it holds nothing at
 * all), or `only` (the top-level keys it may hold). `everySetting` holds for every
 * module world setting, but for the fields `except` lets one setting hold. `flags` is
 * keyed by document type (Actor, User, Token, ChatMessage, and since E05 C13 Item - one
 * in the sidebar or on an actor's sheet): a path under the module's flag scope that may
 * never be there, a `*` standing for any index of an array (since E06 C10) - an unlinked
 * token's own actor data (its delta) is read under `Actor`,
 * since that is where a sheet opened from the token writes. Each rule says what it keeps
 * out, and since when.
 *
 * `messages` (E06 C1) is a list of rules for chat messages of one kind, the kind being a
 * module flag the message carries (`when`): `fields` are paths from the message's root -
 * `speaker.actor`, `system.title`, `rolls.*.options.title`, a `*` standing for any index of
 * an array - that must be absent or empty on such a message, and `flagsOnly` the module
 * flags it may carry at all. An ordinary card's speaker is its actor by design, so actor
 * ids are read in a message's speaker, `system` and rolls only where one of these rules
 * holds and names `fields` - a rule of `flagsOnly` alone says nothing of the speaker (E06
 * C7a: every private card is of the kind `secret`, and most speak as their actor); its
 * module flags are read for them always. Each commit that takes a kind of card's names
 * off its documents brings the kind's rule: a roll the module threw since E06 C5b, a
 * private card's facts of itself since E06 C7a.
 */
export const WORLD_SECRET_RULES = Object.freeze({
    settings: Object.freeze({
        projectMeta: Object.freeze({
            fields: Object.freeze(["killerId", "by", "condition", "trigger", "saboteur", "sabotageAsk", "passage", "target", "foundBy", "proposerTold",
                "secretName", "viewers"]),
            since: "E05 C1", why: "an indirect murder's killer, builder, condition and trigger (S09-05, D3); who sabotaged a project, a user id (S1-m1, E05's fix round), and the request it came under (E18 C7); where a Secret Passage will open and who found its project by Observe (E15 part 2 C2); whether a public project's proposer was told, a fact about who proposed it (H84 fix G3); a secret project's name and the players in on it, out of Daggerheart's Countdowns as well (S17-31)",
            /* E44 fix FG6 (05.11.2026): what a row may not hold while the project is secret - its `secret` true -, the GMs'
               then (projects-secrecy.mjs PROJECT_SECRET_WHILE_SECRET); a public project's description stands in its row. */
            whileSecret: Object.freeze({ fields: Object.freeze(["completedAt", "description", "facility", "indirectMurder", "room", "roomScene", "roomSceneByGm"]), since: "E44 fix FG6; E93 C1; leak-pm (1.2.113); roomScene and roomSceneByGm since options (c) and B (16.11.2026); completedAt since 1.2.122 (ITEM-38)",
                why: "a secret project's description, in its builder's or a GM's words - an indirect murder's plan among them (the end review's S-M1); the room action its completion gives, a GM's words of what it makes (E93 C1); and whether it is an indirect murder, and its room, which no token tells where the project has none (the leak-pm line, 14.11.2026), and the scene picked for that room and whether a GM picked it by hand (options (c) and B, 16.11.2026); and when it was completed, which told that a secret project gives a room action (the audit's ITEM-38, 1.2.122)" })
        }),
        // The key before 1.2.64 (settings.mjs `legacyPendingMurders`); the declarations are a GM store.
        pendingMurders: Object.freeze({
            empty: true,
            since: "E05 C3", why: "a Direct Murder declared in the dark, filed under the killer's id (S10-01, S01-02)"
        }),
        // The key before 1.2.64 (settings.mjs `legacyEclipseMoves`); the crossings are a GM store.
        eclipseMoves: Object.freeze({
            empty: true,
            since: "E05 C4", why: "who crossed how often in an Eclipse (S10-39)"
        }),
        // The key before 1.2.64 (settings.mjs `legacyKeyRemnantPlan`); the plan is a GM store.
        keyRemnantPlan: Object.freeze({
            empty: true,
            since: "E05 C5", why: "the Key Remnant plan: each clue's name, what it says, its analysis, the GM's note and its token (S01-01, S05-02)"
        }),
        /* NO RULE FOR THE SEARCH TOKENS, BY THE OWNER'S DECISION OF 21.11.2026 (the audit of 1.2.118, MAP-26; relayed by the
           1.2.122 coordinator: "Ui to pokazuje. Zostawiamy jak jest"). `searchTokens` (settings.mjs, a world setting) holds
           each room's count left this time of day; the room tile shows a player the count of the room they stand in
           (room-tile.mjs), so the counts are public by design. A console also reads the other rooms' counts - which rooms
           were searched, and how often - and that is accepted with them. Named here so that nobody adds a rule for it, or
           lifts it into a store, believing it an oversight. */
        // The darkening's stamp is public (its card is); the count behind it is the GMs' record (overflow.mjs).
        overflow: Object.freeze({
            fields: Object.freeze(["count"]),
            since: "E05 C12", why: "the Despair overflow's count, which a player's caption masks (S01-60)"
        }),
        /* The world half of an incident: incident-store.mjs's `PUBLIC_INCIDENT`, written out (this file
           imports nothing; R191 holds the two equal). Anything else - the names since LIVE-001,
           the method since E05 C8, the fight since E32 C2 - is the cast's. */
        /* The clock carries no boundary's take-back (E17 fix ci-2, 26.10.2026): its snapshot holds every
           character's budget keyed by actor id - 72-canary found the killer's id at
           clock.lastAdvance.snapshot.actions on p1 and p2 at f7ac1e9d. A GM store since (gm-stores.mjs
           `takeBackStore`); a null one is found too, as a field the clock should not have. */
        /* E94 C4 (12.11.2026): the school's mood rides in the clock as a word alone (sequence.mjs `MOOD_BANDS`, written by
           a GM's advance, clock.mjs `advanceTimeOfDay`); the numbers it is worked out from - the students' and the
           Monocubs' Hope, the Monokumas' Despair, the Overflow count (`moodInputs`) - are never written (the owner's word of
           12.11: "Matma tajna"). Read by name: the Overflow's two names a write of its numbers beside the word would take;
           the word itself is held to the three by R3723, and the clock a GM writes by tier 2's "E94 C4" test. */
        clock: Object.freeze({
            fields: Object.freeze(["lastAdvance", "overflowCount", "overflowThreshold"]),
            since: "E17 fix ci-2; the mood's numbers since E94 C4", why: "what the last boundary changed, to take back: every character's budget, keyed by actor id (S10-42); and the Despair overflow's count and threshold the school's mood is read from (S01-60)"
        }),
        /* The trial's list of the dead (E70 C5; settings.mjs `isMutedDead`) names a death nobody has found: public on purpose
           while the Class Trial runs (the owner's TR30 = 2, "Tak, ona też wyciszona" - the silence tells the table), and
           taken out of the record at the trial's end (voice.mjs `settleTrialVoices`). `exceptWhile` lets the setting hold
           its fields while another setting's top-level field says so - here, while the clock's phase is the trial. */
        trialProgress: Object.freeze({
            fields: Object.freeze(["mutedDead"]),
            exceptWhile: Object.freeze({ setting: "clock", field: "phase", value: "classTrial" }),
            since: "E70 C5", why: "the Class Trial's list of the dead, a death nobody has found among them, outside the trial (TR30)"
        }),
        /* The Closing Argument's volunteers and its draw (E70 C8; TR23 = 1): the GMs' store (gm-stores.mjs
           `closingClaimStore`); the floor says how many volunteered and whether there is somebody to confirm, never who. */
        trialQueue: Object.freeze({
            fields: Object.freeze(["volunteers", "drawn", "truth"]),
            since: "E70 C8; truth E73 C4", why: "who volunteered for the Closing Argument and whom the draw named, which the GM may change unseen (E70-52); a Logic Dive question's true answer, the GMs' store's (diveSetStore) until it is judged and never after (TR3)"
        }),
        /* E42's two records (E42 fix FG4; the end review's S-M4), each the primary GM's to write (R1259). */
        chapterEnd: Object.freeze({
            only: Object.freeze(["stage", "by", "at", "opened", "choices", "ending", "done", "failed", "notRun", "droppedBy", "droppedAt"]),
            since: "E42 fix FG4",
            why: "an End of chapter's record holds step keys, the clock's numbers and phases, the window's boxes as booleans, GM ids and times; any other field would be one nobody judged for a player's eyes"
        }),
        seasonReset: Object.freeze({
            only: Object.freeze(["stage", "by", "at", "groups", "done", "failed", "notRun", "season", "chapter", "session", "day", "timeOfDay"]),
            since: "E42 fix FG4; the clock's position since FG3b",
            why: "a season reset's record holds group and step keys, the GM's id, a time and the clock's position (season, chapter, session, day, time of day), all on the HUD; any other field would be one nobody judged for a player's eyes"
        }),
        murderState: Object.freeze({
            only: Object.freeze(["active", "stage"]),
            since: "E05 C8; the stage alone since E32 C2",
            why: "how an incident happened - a trap, a death by the victim's own hand, a reversal, when it opened, how it ended - who is in it (S04-08), and how its fight goes, turn by turn"
        }),
        /* THE MONOKUMA MOTIVE'S PUBLIC PART (2.0 line T5, D2-23 and D2-24, 27.11.2026; rules.mjs `setMotive`). Public by
           design - the class's goal - and a hidden one's words and penalty are the GMs' store's (motives.mjs
           `keepHiddenMonokumaWords`): `whileField` holds `text` and `penalty` empty while `hidden` is true (D2-24 #2: the
           players see that there is one, not what it says). And nothing of a student's private motives - their words,
           who a Relationship Motive names, a report, the words a GM stood by - is ever written beside it. */
        monokumaMotive: Object.freeze({
            fields: Object.freeze(["personal", "relationship", "withActorId", "report", "hiddenText", "hiddenPenalty"]),
            whileField: Object.freeze({ field: "hidden", value: true, fields: Object.freeze(["text", "penalty"]),
                since: "2.0 line T5 (D2-24 #2)", why: "a hidden Monokuma Motive's words and penalty, which only the GMs may read" }),
            since: "2.0 line T5 (D2-23)",
            why: "a student's Personal or Relationship Motive, who it names, a player's report of it - the GMs' store motives and each owner's copy hold them"
        })
    }),
    everySetting: Object.freeze({
        fields: Object.freeze(["sourceActor", "realType", "pointsAt", "dc", "tiedToCrime", "analysis", "analyzedText", "note", "tokenId", "leftBy"]),
        since: "R9; analysis, analyzedText, note and tokenId since E05 C5; leftBy since E97 C1",
        why: "a trace's answer key: what it really is, who left it (a bullet's key names them as leftBy), what it points at, how hard it is to read, what its analysis says, the GM's note on it, and which token on the map it is",
        /* ONE SETTING MAY HOLD tokenId, AND WHY (E05 C5, 26.09.2026). projectMeta names each
           project's own map token, `tokenId` beside `tokenScene` (projects-map.mjs
           `placeProjectToken`). That token is a world document every browser holds, and it
           carries its countdown's id in its own flag (`PROJECT_TOKEN_FLAG`): the link is in
           world data on the token whatever projectMeta says, and it names the project's
           marker, not a trace. The four fields came in with the Key Remnant plan, which held
           all four. Measured first (26.09): on 5ba3389 with this rule, 72-canary's world scan
           through a chapter found them in keyRemnantPlan alone, on p1 and p2 in each of its six
           phases; with the plan a GM store, R9 passed on the suite's world, and the GM's 44
           module world settings read clean after 72, 40-flow and 50-lang, with this exception
           and without it. No scenario puts a project on the map; after 72 with its project
           placed by `placeProjectToken`, the one hit without the exception was
           projectMeta.<id>.tokenId, and the token's own flag named the same id. */
        except: Object.freeze({ projectMeta: Object.freeze(["tokenId"]) })
    }),
    /* A SETTING THAT NAMES EVERY ACTOR ALIKE (E40, 15.11.2026, the line claude/e39-40-116; the coordinator's decision (a)
       of that day). Found red on main at e9f4a791 by 18-trial's scans after a GM's reload: `diceLookWorld` is dice-sync.mjs's
       world copy of the Dice So Nice overlays (its header, "THE WORLD'S COPY", E16 fix r1c-G1), which the primary writes
       at its load, a row for every actor of the world under `e` (the overlay, `{ look, roles }`) and its stamp under `t`;
       read on a player's browser after a reload, every actor alike, `{ look: null, roles: null }` and the seeded actors'
       stamps 0.5. Keyed by actor id, it named the Blackened as it named everybody, and the id scan flagged it. Not a leak:
       so a watched id's KEY in `maps` is let stand - and only while the rows still name nobody apart, read on every scan:
       each actor of the snapshot has a key in every map; every row of an `alike` map is the same; every value of a
       `stamps` map is a number (a stamp is when a row was written, its own for each actor made since the seed, so its
       shape is held and not its value). Once the rows name some actors only, or a watched actor's row is its own, the
       exemption stops and the scan finds the ids again. A watched id in a value, or in any other part of the setting, is
       always found. Only the harness's id scans ask it: state-check.mjs reads the rule without ids. Tier 1 R7560 holds
       both directions. */
    uniformActorRows: Object.freeze({
        diceLookWorld: Object.freeze({
            maps: Object.freeze(["e", "t"]), alike: Object.freeze(["e"]), stamps: Object.freeze(["t"]),
            since: "E40 (15.11.2026), of E16 fix r1c-G1's copy",
            why: "dice-sync.mjs's world copy of every actor's Dice So Nice overlay, a row an actor"
        })
    }),
    flags: Object.freeze({
        // E05 C7: the Reroll bookmark - a crisis roll's keys, Stage 6's token ids, a palm's victim -
        // left world data (S02-01); since E08+E28 C4a it is the GMs' store (gm-stores.mjs `rerollBookmarkStore`).
        // E05 C14: what was taken off a body, and which trace on the map is its, is a row of the
        // GMs' `lootTraces` store (handover.mjs `liftLootTraces`; S05-39 (3)).
        // E06 C10: an armed Call names nobody who bought it - a Monocub's Confusion named the Monocub
        // on its target (call-effects.mjs `unsigned`; S09-10). A `*` is any index of the armed list.
        // E72 C2: which Monocub saw the crime is the row's `witness` in the GMs' `cubStore` and its owner's copy; the
        // flag `silencedChapter` that held it goes at the update (monocub.mjs `liftCubWitness`; S18-51).
        // 2.0 line T5 (D2-23): a student's motives are the GMs' store and its owner's copy (motives.mjs); no flag holds them.
        Actor: Object.freeze(["lastAction", "lootTrace", "pendingCall.*.from", "silencedChapter", "motives"]),
        // E05 C6: a player's pre-session note for the GMs - "Am I planning to kill? How?" - is a GM
        // store; the flag keeps only `{ updatedAt, written }` (pre-session-note.mjs; S11-03, S01-08).
        User: Object.freeze(["preSessionNote.text"]),
        /* E05 C14: a trace's answer key - remnants.mjs `ANSWER_KEY_FLAGS`, written out, as this file
           imports nothing (R190 holds the two equal) - is its row's in the GMs' store; a token keeps
           `isRemnant` and, while its incident runs, `fromIncident`. What an older world still carried
           there, a trace's from before the ledger and a Faint Prep promotion written until E04,
           comes off at the first load of 1.2.64 (`migrateRemnantsOnce`; S05-06, S06-02). */
        /* NO RULE FOR THE CORPSE'S MARK, BY THE OWNER'S WORDS OF 23.11.2026 ("czaszka powinna byc od smierci, nie od
           ogloszenia"; the coordinator's road B, its tells accepted by default). A dead student's token carries
           `corpse: true` from the death, a death the GMs keep included (body-tile.mjs `markCorpse`), so every browser draws
           the skull over it: a console reads on the token that this student is dead before anybody announced it, and a
           student alone in the room sees a body. That is the mark's purpose. It holds `true` alone - nothing of when, how
           or by whom - and the death's record stays the GMs' row until the publication. Named here so that nobody adds a
           rule for it, or lifts it into a store, believing it an oversight. */
        Token: Object.freeze(["remnantType", "visibility", "reinforced", "faint", "tiedToCrime", "note", "action", "subject",
            "sourceActor", "sourceName", "room", "chapter", "day", "timeOfDay", "pointsAt"]),
        // E05 C7: a card's facts - a Search's find, the actor it was about - are its recipients'
        // client store; the `summary` flag that held them on the document is gone (secret.mjs
        // `dropCardSummaries`; S10-05, S02-11). Read since E05's fix round (S1-m3): until then
        // one check in 40-flow held this, and the rule read no ChatMessage at all.
        // 2.0 line T1 D2-33 (28.11.2026): that a roll paid nothing - an incident's opening or crisis roll - is the GMs'
        // (private-rolls.mjs `rollPaidNothing`); the `incidentFree` flag that said it from cdbe1bb to 2bc9bd9 is gone.
        ChatMessage: Object.freeze(["summary", "incidentFree"]),
        // E05 C13: which trace a Truth Bullet was copied from is its row's in the GMs' store and
        // its owner's copy (`mineBulletRefs`); the bullet's `remnantRef` flag, which told every
        // console which traces had been found and by whom, is gone - a `null` one as well
        // (truth-bullets.mjs `liftBulletRefs`; S05-39 (2)). An item on a sheet or in the sidebar.
        // E97 C1: who left the trace a bullet came from is its answer key's (truth-bullets.mjs `leftByOf`; Q1), never the item's.
        // 2.0 line T3 EXP-PL-17 with D2-30 (28.11.2026): how a copy came to its holder - who handed it, to whom it went - is
        // the bullet's row's and its owner's copy (`mineCopyOrigins`), never the item's (truth-bullets.mjs `liftCopyOrigins`).
        Item: Object.freeze(["remnantRef", "leftBy", "leftByName", "copyOrigin"])
    }),
    /* A FLAG THAT MAY STAND, BUT NOT WITH ONE VALUE (1.2.122, line CORE; the audit of 1.2.118, CORE-25, which ITEMS'
       line built): keyed by document type like `flags`, each row a path under the module's flag scope (a `*` any index of
       an array) and the `value` it may never hold. A room's region keeps its open stashes for every browser - a stash
       is public, a hiding place is not - so its list may stand and its legacy flag may stand `false`, as
       CORE-25's migration clause leaves it (ITEMS' line, claude/items-122); an entry `concealed` true, or the legacy flag true, is a hidden
       stash written where every console reads it (the GMs' store `hiddenStashes` holds those). A region's flags are
       read for these rows alone: the actor ids an open stash names are its owners' by design, so `ids` is not read there. */
    flagValues: Object.freeze({
        Region: Object.freeze([
            Object.freeze({ path: "drpgStashes.*.concealed", value: true, since: "1.2.122 (CORE-25)",
                why: "a hidden stash in a room's list, which every browser is sent; the GMs' store hiddenStashes holds it" }),
            Object.freeze({ path: "drpgVaultConcealed", value: true, since: "1.2.122 (CORE-25)",
                why: "a room's hiding place under the flag before the list (E11), which every browser is sent; the GMs' store hiddenStashes holds it" })
        ])
    }),
    messages: Object.freeze([
        /* E06 C5b: a roll the module threw (`supersedingRoll` stamps the flag) is emptied as it
           is created (private-rolls.mjs `neutralRollSource`) - its speaker, Daggerheart's title
           and actor, and each roll's title and actor. Its fix r1-G1 (28.09.2026; review M1 = F1):
           and everything a roll's options held of the character - its data, whole, where C5b
           took only the id and the name; its effects, the experiences picked and the modifiers'
           labels that name them; its statistic (`neutralRollOf`). Its fix r2-G2 (28.09.2026; review
           round 2's mn1 = m1): the Loaded Die's mark, the nonce its Call keeps on the character. 2.0 line T1 D2-33 (the
           owner's answer to P13, 28.11.2026): the resource step's skip, which said the roll paid nothing - an incident's
           opening or crisis roll (D2-09) - read true on p1 in 72-canary that day; the GMs keep it (private-rolls.mjs
           `rollPaidNothing`). */
        Object.freeze({
            when: "supersededRoll",
            fields: Object.freeze(["speaker.actor", "speaker.token", "system.title", "system.source.actor",
                "rolls.*.options.title", "rolls.*.options.headerTitle", "rolls.*.options.source.actor",
                "rolls.*.options.data", "rolls.*.options.effects", "rolls.*.options.bonusEffects",
                "rolls.*.options.experiences", "rolls.*.options.roll.trait",
                "rolls.*.options.roll.modifiers.*.label", "rolls.*.options.roll.baseModifiers.*.label",
                "rolls.*.options.drpgLoadedDie", "rolls.*.options.skips.resources"]),
            since: "E06 C5b", why: "a roll the module threw names its character and its action to every browser (S02-02, S04-02)"
        }),
        /* E06 C7a: a private card's document keeps what places it (secret.mjs `splitFlags`); what
           it says of itself - its title, tone, sound, used item, that it asks for a ruling - goes
           with its words. `settled` is allowed for the cards settled before 1.2.65, on which the
           rewrite at 1.2.65's first load (E06 C12) keeps it; until that rewrite has run, or the
           chat log is cleared, a world's older private cards break this rule. */
        Object.freeze({
            when: "secret",
            flagsOnly: Object.freeze(["secret", "veiled", "drpgMessage", "thread", "kind", "gmAsk", "settled"]),
            since: "E06 C7a", why: "a private card's document says what it is about - its action, its roll's way, its sound, its item, a ruling asked (L16, S02-02)"
        }),
        /* E99 C7: the case's summary is one public card (case-summary.mjs `showCaseSummary`): what it says is the
           allowlisted payload in its words (R3671), and its document says nothing more - it speaks under its own name,
           never as a student, and carries its kind and its sound alone, no node id, tick or author. Since 1.2.113
           (fix-113p) it carries the board's copy of that same payload (`caseBoard`: names, words, roles and the links as
           indices of its own list, and the time that names it) in place of the sound, which the board plays; `sfx`
           stays allowed for the cards sent before. */
        Object.freeze({
            when: "caseSummary",
            fields: Object.freeze(["speaker.actor", "speaker.token"]),
            flagsOnly: Object.freeze(["caseSummary", "caseBoard", "sfx"]),
            since: "E99 C7", why: "the case summary's card holds only what its words say: no student speaks it, and no flag carries a node, a tick or who made them"
        }),
        /* E06 C8: a veiled card's document is addressed to the whole table, and a veiled thread
           card's placement - whose thread, its kind, that it asks the GM - goes with its words
           (messenger.mjs `postToThread` with `veiled`). Read with the rule above: on a veiled card
           this one is the narrower. */
        Object.freeze({
            when: "veiled",
            flagsOnly: Object.freeze(["secret", "veiled", "drpgMessage"]),
            since: "E06 C8", why: "a veiled card's document says whose thread it is in (L18, S05-15)"
        })
    ])
});

const isObject = v => v !== null && typeof v === "object";

/* Every key and string leaf under `value`, with its dotted path; `seen` guards a cycle. */
function walk(value, path, visit, seen = new Set()) {
    if (!isObject(value) || seen.has(value)) return;
    seen.add(value);
    for (const [k, v] of Object.entries(value)) {
        const p = path ? `${path}.${k}` : k;
        visit(k, v, p);
        walk(v, p, visit, seen);
    }
}

/* Every value at a dotted path whose "*" stands for any index of an array, with the path it
   was found at: [[path, value]]. A segment that is not there answers nothing. */
function valuesAt(value, path) {
    let found = [["", value]];
    for (const part of String(path).split(".")) {
        found = found.flatMap(([p, node]) => {
            const join = key => (p ? `${p}.${key}` : String(key));
            if (part === "*") return Array.isArray(node) ? node.map((v, i) => [join(i), v]) : [];
            return isObject(node) && Object.hasOwn(node, part) ? [[join(part), node[part]]] : [];
        });
    }
    return found;
}

/* A value as JSON with every object's keys in order, so two rows alike compare alike whatever order they were written in. */
function sortedJson(value) {
    if (Array.isArray(value)) return `[${value.map(sortedJson).join(",")}]`;
    if (isObject(value)) return `{${Object.keys(value).sort().map(k => `${JSON.stringify(k)}:${sortedJson(value[k])}`).join(",")}}`;
    return JSON.stringify(value ?? null);
}

/* The keys a `uniformActorRows` rule lets stand in `value` (WORLD_SECRET_RULES's note above it), as the dotted paths the id
   walk reads them at - or null where the rows name some actors apart, or there is no rule. */
function uniformKeys(value, rule, snapshot, wanted) {
    if (!rule || !isObject(value) || !wanted.length) return null;
    const actors = (Array.isArray(snapshot?.actors) ? snapshot.actors : []).map(a => a?.id).filter(id => typeof id === "string" && id);
    if (!actors.length) return null;
    for (const map of rule.maps) {
        const rows = value[map];
        if (!isObject(rows) || !actors.every(id => Object.hasOwn(rows, id))) return null;
    }
    for (const map of rule.alike ?? []) {
        if (new Set(actors.map(id => sortedJson(value[map][id]))).size !== 1) return null;
    }
    for (const map of rule.stamps ?? []) {
        if (!actors.every(id => typeof value[map][id] === "number")) return null;
    }
    return new Set(rule.maps.flatMap(map => actors.map(id => `${map}.${id}`)));
}

/* Nothing held: undefined, null, "", an empty array or an empty object. */
const isEmpty = v => v === undefined || v === null || v === "" || (isObject(v) && !Object.keys(v).length);

/* A roll as a message's source holds it - Foundry keeps each one as its JSON text. */
function parsedRoll(roll) {
    if (typeof roll !== "string") return roll;
    try { return JSON.parse(roll); } catch { return roll; }
}

/**
 * Every place `snapshot` breaks the rule, and every place it holds one of `ids`.
 * Pure.
 *
 * `snapshot`: `{ settings: { [key]: value } }` - the module's world settings,
 * keyed without the namespace - and `actors`, `users`, `tokens`, `messages`, `items`:
 * arrays of `{ id, flags }` (a token's id may be written "sceneId.tokenId", an item's
 * as its caller names one on a sheet), where `flags` is the document's whole flags
 * object; `items` holds the sidebar's and every actor's (E05 C13). A message carries its
 * `speaker`, `system`, `rolls`, `whisper` and `author` beside them, for the `messages`
 * rules (E06 C1). A token may carry `delta` too - its own
 * actor data, `{ flags }` - which is read against the `Actor` rule and for `ids`,
 * with the hit's `doc` "Actor" and its `path` under `delta.` (E05's fix round,
 * S1-m4: a bookmark 1.2.63 wrote from an unlinked token's sheet is there). `regions`, `{ id, flags }`
 * (a region's id may be written "sceneId.regionId"), is read against `flagValues` alone (1.2.122).
 *
 * `ids`: actor ids no world data may name - a string that contains one, value or
 * key, anywhere under a module world setting or under an actor's, user's,
 * token's (and its delta's), message's or item's module flags - and in a message's
 * speaker, `system` and rolls where a `messages` rule with `fields` holds. A document's own id, and the flags outside the module's
 * scope, are not read.
 *
 * Answers `[{ kind: "field" | "empty" | "only" | "flag" | "flagValue" | "messageField" | "messageFlag" | "id", doc, id, path, key?, rule }]`
 * (`messageField`: a path a `messages` rule wants empty, holding something; `messageFlag`: a
 * module flag outside the rule's `flagsOnly`):
 * `doc` is "setting" or the document type, `id` the setting's key or the
 * document's id, `path` dotted from there; `key` when the id is the name of a key
 * at that path rather than a value.
 */
export function findWorldSecrets(snapshot, { ids = [], rules = WORLD_SECRET_RULES } = {}) {
    const out = [];
    const wanted = (ids ?? []).filter(id => typeof id === "string" && id);
    const idsIn = (doc, id, root, base, keysLetStand = null) => {
        if (!wanted.length || !isObject(root)) return;
        walk(root, base, (k, v, p) => {
            if (wanted.some(w => k.includes(w)) && !keysLetStand?.has(p)) out.push({ kind: "id", doc, id, path: p, key: true, rule: "an actor id no world data may name" });
            if (typeof v === "string" && wanted.some(w => v.includes(w))) out.push({ kind: "id", doc, id, path: p, rule: "an actor id no world data may name" });
        });
    };
    const settings = isObject(snapshot?.settings) ? snapshot.settings : {};
    for (const [key, value] of Object.entries(settings)) {
        const own = rules.settings?.[key] ?? null;
        const exempt = rules.everySetting?.except?.[key] ?? [];
        const everywhere = (rules.everySetting?.fields ?? []).filter(f => !exempt.includes(f));
        const lifted = Boolean(own?.exceptWhile) && settings[own.exceptWhile.setting]?.[own.exceptWhile.field] === own.exceptWhile.value;
        const ownFields = lifted ? [] : (own?.fields ?? []);
        const fields = new Set([...everywhere, ...ownFields]);
        walk(value, "", (k, v, p) => {
            if (!fields.has(k)) return;
            const rule = ownFields.includes(k) ? own : rules.everySetting;
            out.push({ kind: "field", doc: "setting", id: key, path: p, rule: `${rule.why} (${rule.since})` });
        });
        // A rule of the rows of a secret project alone (E44 fix FG6): `whileSecret`, read in each top-level row whose `secret` is true.
        if (own?.whileSecret && isObject(value)) {
            for (const [id, row] of Object.entries(value)) {
                if (!isObject(row) || row.secret !== true) continue;
                for (const f of own.whileSecret.fields) {
                    if (Object.hasOwn(row, f)) out.push({ kind: "field", doc: "setting", id: key, path: `${id}.${f}`, rule: `${own.whileSecret.why} (${own.whileSecret.since})` });
                }
            }
        }
        /* A rule of a setting while one of its own top-level fields says so (2.0 line T5, D2-24 #2): `whileField`, the
           fields it names absent or empty while `field` is `value` - a hidden Monokuma Motive's words. */
        if (own?.whileField && isObject(value) && value[own.whileField.field] === own.whileField.value) {
            for (const f of own.whileField.fields) {
                if (Object.hasOwn(value, f) && !isEmpty(value[f])) {
                    out.push({ kind: "field", doc: "setting", id: key, path: f, rule: `${own.whileField.why} (${own.whileField.since})` });
                }
            }
        }
        if (own?.empty && isObject(value) && Object.keys(value).length) {
            out.push({ kind: "empty", doc: "setting", id: key, path: "", rule: `${own.why} (${own.since})` });
        }
        if (own?.only && isObject(value)) {
            for (const k of Object.keys(value)) {
                if (!own.only.includes(k)) out.push({ kind: "only", doc: "setting", id: key, path: k, rule: `${own.why} (${own.since})` });
            }
        }
        if (isObject(value)) idsIn("setting", key, value, "", uniformKeys(value, rules.uniformActorRows?.[key], snapshot, wanted));
        else if (typeof value === "string" && wanted.some(w => value.includes(w))) out.push({ kind: "id", doc: "setting", id: key, path: "", rule: "an actor id no world data may name" });
    }
    const flagsIn = (doc, id, flags, base) => {
        const scope = flags?.[WORLD_SECRET_MODULE];
        if (!isObject(scope)) return;
        for (const path of rules.flags?.[doc] ?? []) {
            for (const [p, v] of valuesAt(scope, path)) {
                if (v !== undefined) out.push({ kind: "flag", doc, id, path: `${base}${WORLD_SECRET_MODULE}.${p}`, rule: `a flag no ${doc} may carry` });
            }
        }
        idsIn(doc, id, scope, `${base}${WORLD_SECRET_MODULE}`);
    };
    for (const [doc, list] of [["Actor", snapshot?.actors], ["User", snapshot?.users], ["Token", snapshot?.tokens], ["ChatMessage", snapshot?.messages],
        ["Item", snapshot?.items]]) {
        for (const entry of Array.isArray(list) ? list : []) {
            flagsIn(doc, String(entry?.id ?? ""), entry?.flags, "flags.");
            if (doc === "Token" && isObject(entry?.delta)) flagsIn("Actor", String(entry.id ?? ""), entry.delta.flags, "delta.flags.");
        }
    }
    // A flag at a value it may never hold (`flagValues`, 1.2.122): the regions alone today, and no id read in them.
    for (const [doc, list] of [["Region", snapshot?.regions]]) {
        for (const entry of Array.isArray(list) ? list : []) {
            const scope = entry?.flags?.[WORLD_SECRET_MODULE];
            if (!isObject(scope)) continue;
            for (const rule of rules.flagValues?.[doc] ?? []) {
                for (const [p, v] of valuesAt(scope, rule.path)) {
                    if (v === rule.value) out.push({ kind: "flagValue", doc, id: String(entry?.id ?? ""), path: `flags.${WORLD_SECRET_MODULE}.${p}`, rule: `${rule.why} (${rule.since})` });
                }
            }
        }
    }
    for (const message of Array.isArray(snapshot?.messages) ? snapshot.messages : []) {
        const scope = message?.flags?.[WORLD_SECRET_MODULE];
        const held = (rules.messages ?? []).filter(rule => isObject(scope) && scope[rule.when]);
        if (!held.length) continue;
        const id = String(message?.id ?? "");
        const source = { speaker: message?.speaker, system: message?.system, whisper: message?.whisper, author: message?.author,
            rolls: Array.isArray(message?.rolls) ? message.rolls.map(parsedRoll) : message?.rolls };
        for (const rule of held) {
            const why = `${rule.why} (${rule.since})`;
            for (const path of rule.fields ?? []) {
                for (const [p, v] of valuesAt(source, path)) {
                    if (!isEmpty(v)) out.push({ kind: "messageField", doc: "ChatMessage", id, path: p, rule: why });
                }
            }
            if (Array.isArray(rule.flagsOnly)) {
                for (const key of Object.keys(scope)) {
                    if (!rule.flagsOnly.includes(key)) out.push({ kind: "messageFlag", doc: "ChatMessage", id, path: `flags.${WORLD_SECRET_MODULE}.${key}`, rule: why });
                }
            }
        }
        if (!held.some(rule => rule.fields?.length)) continue;
        for (const part of ["speaker", "system", "rolls"]) {
            if (isObject(source[part])) idsIn("ChatMessage", id, source[part], part);
        }
    }
    return out;
}
