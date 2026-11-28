/**
 * Danganronpa RPG - shared helpers.
 *
 * E54 (the plan's W1): `windowWidthFor` and `eachPane` live in windows.mjs, re-exported here; this file keeps the rest.
 */

import { MODULE_ID, epochClock, fillProse, TIMING } from "./config.mjs";
import { SETTINGS, pageLanguage, documentLanguage } from "./settings.mjs";
// E57 C3: config prose in the world's language - the tables and the English kept of them; its own line.
import * as CONFIG_SOURCE from "./config.mjs";
import { configEnglish, configProseOf } from "./i18n-config.mjs";
import { viewedScene, placeScenes, roomNames } from "./rooms.mjs";
// E88 C0: the counters `fps()` and scenario 86 read (perf-counters.mjs); an increment each, nothing timed.
import { count } from "./perf-counters.mjs";
import { cardMarkup, chatCard } from "./chat-card.mjs";
export { windowWidthFor, eachPane } from "./windows.mjs";

// A card's warning line, for the procedures that take utils.mjs alone (steps.mjs, R161).
export { cardWarn } from "./chat-card.mjs";

/**
 * Escape a value for HTML, treating null and undefined as empty (C3).
 *
 * This lived as a local closure in twenty-one files, thirty-three times,
 * always spelled the same way and occasionally with a different parameter
 * name. One definition means one place to change if escaping ever has to do
 * more than it does today.
 *
 * The `?? ""` is the whole difference from `foundry.utils.escapeHTML` on its
 * own, and it is why those two are NOT interchangeable: bare
 * `escapeHTML(null)` prints the word "null" into somebody's card. A dozen
 * places alias the bare one deliberately and are left as they are.
 */
export const esc = value => foundry.utils.escapeHTML(String(value ?? ""));

/**
 * The red of the GM's road (D11): a row, a button or a tile a player presses that hands the turn to a GM and waits for
 * their ruling. Nothing else is red for a player, and on a GM's screen it names nothing.
 *
 * The distinction matters at the moment of choosing, not afterwards: pressing one of these means waiting for a human.
 * Every red row, button or tile has a sentence about the GM beside it - its hint, the window's note, the tile's GM chip
 * (R121, A4). A tile is red only when every branch behind it waits for a GM; where only some do (Tamper, Observe,
 * Analyze), the tile carries no GM mark and the rows in its menu that do are red (Q-E21-1 (a); audit S03-26).
 *
 * WHERE IT LIVES (E22 C5c, 07.11.2026; audit S05-49). A local const of action-project.mjs (before E41, action-rolls.mjs)
 * until C5c, which the action menus, the kit and the sheet each spelled out as the literal "drpg-gm-route". One name
 * here now: ui-kit.mjs's `gmRoute` role paints with it, action-menus.mjs `chooseVariant` marks a row with it, and
 * sheet.mjs marks a Call's tile and a Tier 0 item's Use with it. The stylesheets' rules for it stay where they are.
 */
export const GM_ROUTE_CLASS = "drpg-gm-route";

/* THE MODULE'S LANGUAGES AS INTL READS THEM (E66 C1, 01.11.2026; DB35: "helper I9 z jawnym en-US"). English is
   American English (EN1), so its lists take the Oxford comma and its dates the US order whatever the browser's own
   English is; a code with no row here (none ships) is written as English. */
const INTL_TAGS = Object.freeze({ en: "en-US", pl: "pl" });
const intlTag = lang => INTL_TAGS[lang] ?? INTL_TAGS.en;

/**
 * Items as one list in the language this page was built in (settings.mjs `pageLanguage`) - the one road for a list a
 * text inserts (E70 C8 wrote the signature; E66 C1, 01.11.2026, S18-39 and E66-04, the body). `type`: "conjunction"
 * (EN "A, B, and C", PL "A, B i C"), "disjunction" (EN "A, B, or C", PL "A, B lub C") or "negated", a list after a
 * negation (EN "A, B, or C"; PL "A, B ani C", two items "A ani B" - Intl has no such type, so the Polish one is
 * written here); one item is itself and none is "". Through `Intl.ListFormat` in "en-US" or "pl", joined by commas
 * where the browser has none. Not escaped.
 */
export function listOf(items = [], { type = "conjunction" } = {}) {
    const list = (Array.isArray(items) ? items : []).map(item => String(item ?? ""));
    const lang = pageLanguage();
    if (type === "negated" && lang === "pl") return list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} ani ${list.at(-1)}`;
    try {
        return new Intl.ListFormat(intlTag(lang), { style: "long", type: type === "negated" ? "disjunction" : type }).format(list);
    } catch {
        return list.join(", ");
    }
}

/* What `toLocaleString()` and `toLocaleTimeString()` write with no options, as `Intl.DateTimeFormat` parts: measured
   equal on 01.11.2026 for en-US, pl, de and ja at five moments, with these parts and with { hour, minute } "2-digit". */
const DATE_PARTS = Object.freeze({
    dateTime: Object.freeze({ year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }),
    time: Object.freeze({ hour: "numeric", minute: "numeric", second: "numeric" })
});

/**
 * A date, a time of day or a number as the language this page was built in writes it (E66 C1, 01.11.2026; S18-40,
 * E66-05): the one road for every date, time and number a text shows, so a Polish page reads "14:15" and "1,5"
 * whatever the browser's locale and Foundry's language are. Until E66 the case rows wrote the browser's locale and
 * the messenger, an ask's card and the megabytes Foundry's language.
 *
 * `kind`: "dateTime" (what `toLocaleString()` wrote), "time" (`toLocaleTimeString()`) or "number"; `value` a Date,
 * the milliseconds or a number; `options` Intl's, in place of the kind's defaults. A date that is no date writes
 * "Invalid Date", as `toLocaleString` did, and never throws; a kind not named here writes the value as text.
 */
export function localeFormat(kind, value, options = null) {
    const tag = intlTag(pageLanguage());
    if (kind === "number") {
        const n = Number(value);
        try { return new Intl.NumberFormat(tag, options ?? {}).format(n); } catch { return String(n); }
    }
    const parts = DATE_PARTS[kind];
    if (!parts) return String(value ?? "");
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return String(date);
    try { return new Intl.DateTimeFormat(tag, options ?? parts).format(date); } catch { return String(date); }
}

/**
 * Say which language a container the module draws is in: `lang` = the page's language (E66 C1, 01.11.2026; S13-62,
 * E66-08). A screen reader picks its voice by it, and the browser its hyphenation and spelling; without it a container
 * inherited the page's `lang`, which is Foundry's, so a Polish window on an English Foundry was read with English
 * rules. Written only when it differs, so a redraw that calls this again touches nothing an observer hears. Answers
 * `el`.
 */
export function markLanguage(el) {
    const lang = pageLanguage();
    if (el?.getAttribute && el.getAttribute("lang") !== lang) el.setAttribute("lang", lang);
    return el;
}

/**
 * module.mjs's `renderApplicationV2` hook (E66 C1): a window the module opened - an ApplicationV2 or a DialogV2 whose
 * classes name `drpg-`, as every window the module builds does (`drpg-panel`, `drpg-messenger`, `drpg-room-image`,
 * `drpg-ui`) - gets `markLanguage`. By the classes it was opened with (`options.classes`), not the element's:
 * the module decorates Daggerheart's own windows with `drpg-` classes of its own (the roll dialog's), and their words
 * are Daggerheart's, in Foundry's language. The character sheet is marked by its own render hook (sheet.mjs).
 *
 * THE CONTENT AND THE TITLE, NOT THE FRAME (E66 fix r2, 01.11.2026; review correctness m1). A framed window's header
 * holds Foundry's controls - Close, the menu - whose labels are Foundry's, in Foundry's language; C1 marked the whole
 * element, so a Polish module on an English Foundry had "Close Window" read with Polish rules. So `.window-content` and
 * the header's `.window-title` (the module's own title) are marked, as fix r1 F1 marked foundry-windows.mjs's header
 * alone; a window with no `.window-content` - a frameless one, whose element is its content - is marked whole. A
 * `DialogV2.confirm`'s buttons sit inside the content, so every confirm the module opens passes its own Yes and No
 * (`DRPG.Dialog.yes`, `.no`) rather than Foundry's defaults - the smaller sound change than marking each footer
 * button by whose word it is, which would rest on Foundry's default labels being the keys "Yes" and "No", read from
 * v13 and not from v14. R1153 holds both, and that every DialogV2 the module opens names a `drpg-` class.
 */
export function markModuleWindow(app) {
    const classes = app?.options?.classes;
    if (!Array.isArray(classes) || !classes.some(name => typeof name === "string" && name.startsWith("drpg-"))) return;
    const el = app.element instanceof HTMLElement ? app.element : app.element?.[0];
    const content = el?.querySelector?.(":scope > .window-content");
    if (!content) { markLanguage(el); return; }
    markLanguage(content);
    markLanguage(el.querySelector(":scope > .window-header .window-title"));
}

/* The language files `worldLocalize` has read, by code: a promise of the parsed file, or of null for one that would
   not load (dropped, so the next call asks again). */
const worldFiles = new Map();

/**
 * A key formatted in the world's language for documents (settings.mjs `documentLanguage`, D196: decision 38 = D34
 * option 1; E66 C1, 01.11.2026, E66-09), not this browser's: what the module writes into a world document is read by
 * everyone at the table. That language's file is fetched once and kept; where the setting is empty, names the page's
 * own language, or its file lacks the key (config.mjs's prose, `DRPG.Config.*`, is not in lang/en.json: a Polish page
 * has only its Polish), this is `game.i18n.format` in the page's language. `{name}` placeholders are filled from
 * `data` as `game.i18n.format` fills them; a placeholder `data` lacks stays as written.
 *
 * E57 C3 (14.11.2026; S02-74) switched the documents over: an item's tier line (inventory.mjs `tierDescription`, which
 * `grantItem` and the tier 3 rewrite write). CONFIG PROSE, `DRPG.Config.*`, is read from config.mjs itself: lang/en.json
 * holds none of it, so `game.i18n` on an English page answers the raw key, and a Polish page has swapped the tables to
 * Polish in place. In the page's language it is the tables as they stand; in English, the English i18n-config.mjs kept
 * when the page swapped it (`configEnglish`), or the table where it was never swapped; in another language, that
 * language's file, as for any key. `lang` (E57 C3) stands in for the setting where a caller or a test names one. The
 * interface windows, cards and the sheet stay in each browser's own language and never go through it.
 */
export async function worldLocalize(key, data = {}, { lang = documentLanguage() } = {}) {
    const fill = template => template.replace(/{[^}]+}/g, k => (Object.hasOwn(data ?? {}, k.slice(1, -1)) ? String(data[k.slice(1, -1)]) : k));
    const config = String(key).startsWith("DRPG.Config.");
    const here = config ? configProseOf(CONFIG_SOURCE, key) : undefined;
    if (config && typeof here === "string") {
        if (!lang || lang === pageLanguage()) return fill(here);
        if (lang === "en") return fill(configEnglish(key) ?? here);
    }
    if (!lang || lang === pageLanguage()) return game.i18n.format(key, data);
    let file = worldFiles.get(lang);
    if (!file) {
        file = fetch(`modules/${MODULE_ID}/lang/${lang}.json`)
            .then(response => (response.ok ? response.json() : null))
            .catch(() => null);
        worldFiles.set(lang, file);
    }
    const json = await file;
    if (!json) worldFiles.delete(lang);
    const template = json ? (json[key] ?? foundry.utils.getProperty(json, key)) : undefined;
    if (typeof template !== "string") return typeof here === "string" ? fill(here) : game.i18n.format(key, data);
    return fill(template);
}

/** The window event camera-view.mjs `measureCameraDock` sends when the camera dock's lift (`--drpg-av-lift`) changes,
 *  which glass.mjs cuts the curtain again on (E19 fix r1-G2). Here, so neither file imports the other. */
export const AV_LIFT_EVENT = "drpg-av-lift";

/** Console logging that stays quiet unless the client turned debug on. */
export function log(...args) {
    console.log(`${MODULE_ID} |`, ...args);
}

export function debug(...args) {
    let on = false;
    try {
        on = game.settings.get(MODULE_ID, SETTINGS.debug);
    } catch {
        // Settings not registered yet - stay quiet.
    }
    if (on) console.debug(`${MODULE_ID} |`, ...args);
}

/* global ForgeVTT -- The Forge's own object, read by `forgeAsset` below and by `onTheForge` at the end of this file, and
   nowhere else: R546 runs `forgeAsset`'s own source in a fresh realm, so it reads the name itself rather than through
   `onTheForge` (2.0 line T4, FORGE-01, 27.11.2026). */
/**
 * Whether `url` (a parsed URL) is a file of The Forge's Assets Library while this game runs on The Forge
 * (E78 fix h76-HF1, 14.10.2026). The one origin a picture may come from besides this page's: The Forge
 * serves a user's files from `https://assets.forge-vtt.com/<the user's id>/...` and its file picker hands
 * out those absolute URLs, so every room picture a GM picked there was refused as another host (the
 * owner's report on 1.2.76, 13.10). Read from The Forge's own guide (forums.forge-vtt.com/t/98008), not
 * measured: this repository has no Forge page, so `ForgeVTT.usingTheForge` and `ASSETS_LIBRARY_URL_PREFIX`
 * are read as that guide names them, the prefix only for its origin, and the guide's host when the field
 * is no URL. One origin, `https:` only, never a pattern of hosts; off The Forge always false. Read by
 * vault-store.mjs `safeRoomImage` (the room picture and the voice tile's portraits) and notice-history.mjs
 * `imageAllowed` - the module's two checks of "a picture of this game's files".
 *
 * THE NAME, NOT A PROPERTY OF THE PAGE (E78 fix r2-H2, 14.10.2026; review round 2's SEC-R2-1). This read
 * `globalThis.ForgeVTT` until then. A class declared at the top of a classic script is a name every
 * script can read and not a property of the global object: in a fresh realm beside such a class R546
 * read `typeof ForgeVTT` "function", `globalThis.ForgeVTT` undefined, and this function false for a
 * Library picture while it read the property. The name covers both shapes, since a property of the
 * global object is a name too; a page with neither throws, and so does a class not yet initialised,
 * hence the `try`. Which shape The Forge's own object has is not measured here (LIVE-E78-11 asks it).
 *
 * @param {URL} url
 * @returns {boolean}
 */
export function forgeAsset(url) {
    let forge;
    try {
        forge = ForgeVTT;
    } catch {
        // No such name on this page, or one not yet initialised: not The Forge.
    }
    if (forge?.usingTheForge !== true || url?.protocol !== "https:") return false;
    let origin = "https://assets.forge-vtt.com";
    if (typeof forge.ASSETS_LIBRARY_URL_PREFIX === "string") {
        try {
            origin = new URL(forge.ASSETS_LIBRARY_URL_PREFIX).origin;
        } catch {
            // Not a URL: the guide's host stands.
        }
    }
    return url.origin === origin;
}

/* ==========================================================================
 * THIS SESSION'S FAILURES
 * --------------------------------------------------------------------------
 * `error()` wrote to `console.error` and nowhere else - 181 call sites, all of
 * them invisible to anybody without DevTools open. Nobody has DevTools open
 * during a session. That is exactly how `moveProjectsTray is not defined`
 * survived a whole stage: it logged faithfully, every render, into a console
 * nobody was reading, while the feature it belonged to simply did not work.
 *
 * IN MEMORY, ON PURPOSE. "Only this session" is not a filter to write - it is
 * what an array in a module scope already is. Reload the page and the log is
 * empty, which is the correct answer: a failure from before the reload is not
 * something the GM can act on now, and a log that accumulates across weeks is a
 * log nobody opens.
 *
 * Capped, because a failure inside a render loop produces thousands, and
 * repeats are counted instead of listed. The cap kept the FIRST 60 until 1.2.115,
 * on the reading that the first occurrence explains the cause; E43's matrix
 * (13.11.2026, E43-F7) read the other side of it: a burst of refusals filled the
 * log and the newest 17 of its 73 were never listed, so a GM's diagnostics showed
 * the start of the trouble and not where it stood. It keeps the NEWEST 60 now
 * (`keepNewest`, a ring) and counts the rows it dropped (`sessionFailuresDropped`),
 * which diagnose()'s text names (E109, DRPG-Q113 #60, Q-E43-6; the owner,
 * 14.11.2026: "Zmieniamy"; R7124). A repeat still lands on its own row, wherever
 * it stands, so a first failure that keeps happening is not dropped while it does.
 * ========================================================================== */

const SESSION_LOG_CAP = 60;
const sessionLog = [];
let sessionDropped = 0;

/**
 * Push `entry` onto `log`, dropping the oldest rows while the log holds `cap` or more: answers how many it dropped.
 * Its own function so a test asks it on a log of its own (R7124), never this browser's.
 */
export function keepNewest(log, entry, cap = SESSION_LOG_CAP) {
    let dropped = 0;
    while (log.length >= cap && log.length) { log.shift(); dropped++; }
    log.push(entry);
    return dropped;
}

function record(level, args) {
    try {
        const message = args.map(a =>
            a instanceof Error ? a.message
            : typeof a === "string" ? a
            : (() => { try { return JSON.stringify(a); } catch { return String(a); } })()
        ).join(" ");

        // The same failure twice is one row with a count, not two rows. A hook
        // that throws on every token move would otherwise bury everything else
        // in the log within a minute.
        const last = sessionLog.find(e => e.level === level && e.message === message);
        if (last) {
            last.count += 1;
            last.at = Date.now();
            return;
        }
        const stack = args.find(a => a instanceof Error)?.stack ?? null;
        sessionDropped += keepNewest(sessionLog, { level, message, stack, at: Date.now(), count: 1 }, SESSION_LOG_CAP);
    } catch {
        // A logger that throws while logging a throw is how a session ends.
    }
}

/** Everything this client has failed at since the page loaded, newest last. */
export function sessionFailures() {
    return sessionLog.map(e => ({ ...e }));
}

/** How many rows the log dropped, oldest first, to keep the newest `SESSION_LOG_CAP` since the page loaded or was cleared. */
export function sessionFailuresDropped() {
    return sessionDropped;
}

export function clearSessionFailures() {
    sessionLog.length = 0;
    sessionDropped = 0;
}

export function warn(...args) {
    console.warn(`${MODULE_ID} |`, ...args);
    record("warn", args);
}

export function error(...args) {
    console.error(`${MODULE_ID} |`, ...args);
    record("error", args);
}

/* ==========================================================================
 * OTHER PACKAGES' HOOKS, SEEN FIRING (E52 C3, E52-09)
 * --------------------------------------------------------------------------
 * A hook another package renames is never called again, and a listener that
 * waits for it never learns so: the contract register (patches.mjs) could only
 * say "whether it fires is not read here". Each listener of a hook row marks
 * its first call of the load here, and the row is ok once marked and unknown
 * until then, never ok on presence alone. This browser's memory only.
 * ========================================================================== */
const hooksFired = new Map();

/** Mark `hook` as fired in this load; the first call's time is kept. */
export function markFired(hook) {
    if (!hooksFired.has(hook)) hooksFired.set(hook, Date.now());
}

/** When `hook` was first marked in this load, or null. */
export function firedAt(hook) {
    return hooksFired.get(hook) ?? null;
}

/** Take back a mark the suite's own call made (R1545), so a hook it called is not read as one its package fired. */
export function forgetFired(hook) {
    hooksFired.delete(hook);
}

/** Ids of every GM user, active or not. */
export function gmIds() {
    return game.users.filter(u => u.isGM).map(u => u.id);
}

/** Ids of GMs who are actually connected, whether or not their world has loaded (the bridge addresses a request to
 *  every one of them); `users` is the world's list unless a test hands its own (E79 fix r2-G1). The primary is chosen
 *  among the connected GMs who have loaded (`primaryGmId`, 2.0 line T2, PRIM-03). */
export function activeGmIds(users = game.users) {
    return users.filter(u => u.isGM && u.active).map(u => u.id);
}

/** Wait this long, and nothing else. For the one second look a GM-side guard gives
 *  a message that may not have arrived yet (E03). */
export function pause(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/** Per key, the promise the next step of that key waits for: the last step's end, never its failure. */
const serialTails = new Map();

/**
 * Run `step` after every step asked earlier under the same `key` has ended, and answer
 * what it answers (or throws).
 *
 * WHY (E80 C0, 18.10.2026; the owner's decision of 11.10: E80 builds it in the shape
 * E36's goal names, and E36 takes it over instead of building a second one). Foundry
 * changes a setting's cached value only when the server answers, so two read-modify-write
 * steps on one setting that start within a round trip both read the old value and the
 * second overwrites the first (the audit's finding behind E17 and E36: an Eclipse
 * crossing not counted, a Fear lost). Such a step on the primary GM reads inside `step`,
 * under one key per thing it writes.
 *
 * The shape the owner fixed: a signature that knows nothing of projects, no wait in the
 * UI, a queue that survives a throw in a step. Here a key is any string; the call returns
 * a promise at once and `step` starts no earlier than the next microtask, so a click
 * handler never runs inside a step; another key's steps do not wait;
 * and a step that throws, synchronously or by rejecting, rejects only its own caller's
 * promise while the steps behind it run. A step that never settles holds its key, so a
 * step awaits nothing that may never answer (a dialog, a player's reply).
 */
export function serialWrite(key, step) {
    const run = (serialTails.get(key) ?? Promise.resolve()).then(() => step());
    const tail = run.then(() => undefined, () => undefined);
    serialTails.set(key, tail);
    tail.then(() => { if (serialTails.get(key) === tail) serialTails.delete(key); });
    return run;
}

/**
 * Now, on the server's clock where Foundry gives one as an epoch time (`game.time.serverTime`
 * at or above config.mjs `EPOCH_FLOOR_MS`), else this machine's - the same reading the GMs'
 * store stamps with (gm-store.mjs `now`). An uptime is not taken (E90, 31.10.2026): on The
 * Forge it read 2811317 beside `Date.now()` 1793415993407, and it starts again at each restart
 * (config.mjs `epochClock` has the reading and the reasoning).
 *
 * FOR A STAMP ONE BROWSER WRITES AND ANOTHER COUNTS FROM (E10 C13, 1.2.71; audit S06-37). The
 * debate's `startedAt` and the time of day's `timeOfDayStartedAt`/`pausedAt` were each written
 * off the writing GM's `Date.now()` and counted off every reader's own: a player whose machine
 * ran a minute fast read the debate a minute shorter than the GM did (scenario 63 J1, a client
 * started with `clockSkewMs: 60000`: 60 s apart before this, within one second after). Both ends
 * read this now. How v14 computes `serverTime` is LIVE-E04-01, and the harness's is its own
 * process clock (client-entry.mjs), so the agreement measured here is the harness's.
 */
export function serverNow() {
    return epochClock(game.time?.serverTime, Date.now());
}

/**
 * WHETHER A GM HID A TOKEN (E112, 15.11.2026): Foundry's `hidden`. Every reading of "a token the GM has hidden is not in
 * the scene" asks this but one, read 21.11.2026: watch-gm.mjs reads `token.hidden` itself (the same value today). The opening's veil hides a killer's token from the other players and leaves them in the room - a
 * witness, a target, a finder, as before; until E112v it was Foundry's `hidden` as well, and this read past the flag
 * (mask-gm.mjs `VEIL_FLAG`). Since E112v's road (b) the veil writes no `hidden`, so a `hidden` on a veiled token is a
 * GM's, and counts as any other (R7705). Pure.
 */
export function hiddenByGm(tokenDoc) {
    const doc = tokenDoc?.document ?? tokenDoc;
    return Boolean(doc?.hidden);
}

/* ==========================================================================
 * WHICH GMs HAVE LOADED (2.0 line T2, PRIM-03, 27.11.2026)
 * --------------------------------------------------------------------------
 * A GM's socket comes up many seconds before its world has loaded and its
 * listeners exist (gm-bridge.mjs `registerGmBridge`, "THE RESCUE SIGNAL IS 'A
 * GM IS LISTENING'"): on Forge, F3 S3 C1 measured 17.1 s after the primary's F5
 * with no primary listening, because every browser counted it from its
 * `userConnected(true)` on (docs/dev/v2/F3-forge-PC-2.md; D10 read 5.7 s from a
 * GM's connect to its `bridge.gmReady` on 14.370). So each browser keeps the GMs
 * it SAW connect as loading, from that `userConnected` to the GM's own
 * `bridge.gmReady` (gm-bridge.mjs `onGmReady`, on every browser since this
 * change), and `primaryGmId` passes them by. A GM already active when this
 * browser loaded was never seen connecting and counts as ready. This browser's
 * own memory only: nothing is sent or written.
 *
 * The mark is set and taken off by the one `userConnected` listener below,
 * registered when this file is evaluated - before any `init`, so before every
 * other listener of the hook (Foundry calls them in the order they were put
 * up), which all read `primaryGmId` with the mark already in place. A GM that
 * connects while this browser is still loading (`game.ready` false) is not
 * marked: its `bridge.gmReady` may come before this browser listens for it
 * (the listener is put up in this browser's own `ready`), and a mark nothing
 * takes off would keep it from the table for `TIMING.gmReadyWaitMs`. A GM that
 * leaves keeps its mark until it connects again: `primaryLeft` (bridge-guards.mjs)
 * reads in the same dispatch whether the GM who left was still loading, so was
 * not the primary to leave; an inactive GM is not counted whatever its mark.
 * ========================================================================== */
const gmLoadingSince = new Map();

/** This browser saw the GM `id` connect at `sinceMs`: loading until its `bridge.gmReady` or the bound. */
export function markGmLoading(id, sinceMs = Date.now()) {
    if (id) gmLoadingSince.set(String(id), sinceMs);
}

/*
 * A WORD THAT CAME BEFORE ITS CONNECT (2.0 line T2, PRIM-03, the end review's T2-COR-01, 28.11.2026). A GM's socket that
 * drops and comes back with its page loaded says again that its world has loaded (gm-bridge.mjs `gmSocketBack`), and its
 * page loaded is the only page that can say it. Which of its `bridge.gmReady` and the others' `userConnected(true)` comes
 * first on v14 is not read (LIVE-E132-21; LIVE-E04-12 asks the same of a page load): a word heard while this browser
 * still counted the GM away would have been taken off a mark not yet set, and the connect after it would have marked the
 * GM loading for `TIMING.gmReadyWaitMs` - the 90 s with two browsers running the table that the re-announce is there to
 * end. So a word from a GM that is away here (`onGmReady` says so: `away`) is kept, and its next connect marks nothing;
 * the GM's next leave throws it away, so it is spent by the one connect that follows it or not at all.
 */
const gmReadyAway = new Set();

/** The GM `id` said its world has loaded (`bridge.gmReady`), or the mark is taken back. `away`: the GM was not
    connected here when it said so - its next connect does not mark it loading (`gmConnectSeen`). */
export function markGmReady(id, { away = false } = {}) {
    if (!id) return;
    gmLoadingSince.delete(String(id));
    if (away) gmReadyAway.add(String(id));
}

/**
 * Is the GM `id` still loading, as this browser knows it? Marked and inside `TIMING.gmReadyWaitMs` of the mark; past
 * the bound it counts as ready, so a `bridge.gmReady` lost on the way never keeps a GM from the table for good. This
 * browser's own user is loading until its `ready` (`game.ready`): Foundry draws the first scene before it (projects-map.mjs
 * `syncProjectTokens`, "`canvasReady` OUTRUNS `ready` AT BOOT"), and a primary's hook fired then ran on a world not yet
 * loaded while another GM held the table. `game.ready` and not this browser's own `registerGmBridge` (2.2 point 1 of the
 * spec says the latter): the `ready` hook's own primary-only steps (the migration, the state check, the case's health,
 * the load-time passes; module.mjs) run before `registerGmBridge` in the same dispatch and are not asked again, so a
 * later moment would have dropped them on every load. `now`, `self` and `ready` are a test's (R9053, R9055).
 */
export function gmLoading(id, { now = Date.now(), self = game.user?.id ?? null, ready = game.ready } = {}) {
    if (!id) return false;
    if (id === self) return ready !== true;
    const since = gmLoadingSince.get(String(id));
    return since !== undefined && now - since < TIMING.gmReadyWaitMs;
}

/** This browser saw the GM `user` connect or leave (the `userConnected` hook below): a connect marks it loading once this
    browser is past its `ready`, unless its word came first (`markGmReady` `away`); a leave throws a kept word away and
    keeps the mark. Answers whether it marked. `ready` is a test's (R9119). */
export function gmConnectSeen(user, connected, { ready = game.ready } = {}) {
    if (!user?.isGM || !user.id || user.id === game.user?.id) return false;
    const id = String(user.id);
    if (!connected) {
        gmReadyAway.delete(id);
        return false;
    }
    if (gmReadyAway.delete(id) || !ready) return false;
    markGmLoading(id);
    return true;
}

globalThis.Hooks?.on?.("userConnected", (user, connected) => gmConnectSeen(user, connected));

/**
 * Exactly one client runs GM-side automation, so two GMs never both apply the
 * same effect.
 *
 * Full Gamemasters are preferred over Assistant GMs. `User#isGM` is true for
 * assistants too, so picking the lowest id across everyone with `isGM` can hand
 * the job to an assistant - and if that assistant is offline, or their id sorts
 * first while the real GM is the one running the game, the automation silently
 * never fires. Assistants are only used when no full GM is connected and ready.
 */
export function isPrimaryGm({ leaving = null } = {}) {
    // `game.user` is null for the first and last moments of a client's life,
    // and socket packets arrive in both.
    return Boolean(game.user?.isGM) && primaryGmId({ leaving }) === game.user.id;
}

/**
 * WHICH client runs GM-side automation, decided identically everywhere.
 *
 * Split out of `isPrimaryGm` because the answer is also needed by clients that
 * are not it: a player receiving a voice assignment has to be able to tell
 * whether it came from the one GM entitled to send it, and "any GM" is not the
 * same rule. Both sides computing it from the same user list is what keeps them
 * from disagreeing.
 *
 * A GM COUNTS ONCE ITS WORLD HAS LOADED (2.0 line T2, PRIM-03, 27.11.2026). A GM is here when it is connected and
 * not loading as this browser knows it (`gmLoading`, above): seen connecting and no `bridge.gmReady` from it yet, or
 * this browser's own user before its `ready`. So while the primary reloads, the next GM in the order is the primary
 * on every browser that saw it go, and listens for the table, until the reloading one says it is up; before, every
 * browser took the reloading GM for the primary from its `userConnected` on, and nobody ran the automation (F3 S3 C1).
 * Same for the Assistants' pool. The signature and every caller are as before. WHAT IT LEAVES (2.2 point 4): browsers
 * can disagree for a moment. One that loaded while a GM was loading counts that GM as ready, since it never saw it
 * connect; and each browser moves the role at its own `bridge.gmReady`, a packet that reaches them one by one, while
 * the GM itself is the primary from its own `ready`, a moment before its packet goes out. Measured headless on
 * 27.11.2026 (the harness announces a GM's connect before its client boots, D10): scenario 97's A3b, the primary's
 * reload with gm2 here, each of gm2 and the three players polling every 50 ms - a window of 1976-2048 ms each over two
 * runs, gm2 read throughout it, the four readings apart for 47 and 99 ms in all (the polls' own lag at its two ends). Over whole runs, every
 * browser past its `ready` read every 100 ms (a copy instrumented for it, not committed): scenario 97 had the readings
 * apart in 8 of 1128 slots, each a single slot at one move of the role (a connect, a leave, a `bridge.gmReady`), and
 * scenario 33, which reloads no GM, in none of 1993. The order of `userConnected` and `ready` on v14 for a GM is
 * LIVE-E04-12 (one reading, D10, 5.7 s); how long the role stands on two browsers at once at a real table is not
 * measured.
 *
 * `arriving`: a GM whose own packet says its client is up - counted as connected and ready
 * whether or not this client has seen it connect yet (E04's fix round: the bridge's
 * "a GM is listening" signal, gm-bridge.mjs `onGmReady`; which of the two a client
 * sees first on v14 is LIVE-E04-12).
 *
 * `leaving`: a GM this client was just told has gone (`userConnected(user, false)`) -
 * counted as gone whatever its `active` still says (E08+E28 fix r1-G5, 04.10.2026; the
 * round-1 review's m3: the Reroll journal's recovery on a GM leaving, reroll.mjs). Which
 * of the hook and the flag comes first is read on 14.370 for a player leaving (the flag already false inside the hook;
 * docs/dev/e39/CALIBRATION.md, LIVE-E30-05), not yet for a GM (LIVE-E08-03); the harness's second GM keeps the shim's order.
 *
 * @returns {string|null} User id, or null when no GM is connected and ready.
 */
export function primaryGmId({ arriving = null, leaving = null, users = game.users } = {}) {
    const here = u => u.id !== leaving && ((u.active && !gmLoading(u.id)) || (arriving !== null && u.id === arriving));
    const full = users
        .filter(u => here(u) && u.role === CONST.USER_ROLES.GAMEMASTER)
        .map(u => u.id)
        .sort();

    const assistants = users.filter(u => u.isGM && here(u)).map(u => u.id);
    const pool = full.length ? full : assistants.sort();
    return pool[0] ?? null;
}

/**
 * "an evident trace", not "a evident trace".
 *
 * Five strings in this module glued the article to a word substituted in
 * afterwards, and the words they substitute are a closed set that happens to
 * contain `evident`, `obvious`, `incident` and `autopsy` - so the sentence came
 * out wrong roughly half the time it was printed.
 *
 * The letter rule rather than the sound rule ("an hour", "a unicorn") because
 * the vocabulary here is closed and contains no such word. It is only ever
 * asked about a Remnant visibility or a Truth Bullet type.
 */
export function article(word) {
    return /^[aeiou]/i.test(String(word ?? "").trim()) ? "an" : "a";
}

/**
 * Threshold bands lowered by a readied tool's relief. One copy, read by the
 * action that rolls and by the Reroll that scores the same dice again: two
 * copies scored a rerolled Work on Project against the raw bands (ROLL-04).
 */
export function easedBy(thresholds, relief) {
    if (!relief) return thresholds;
    return thresholds.map(band => ({ ...band, min: Math.max(0, band.min - relief) }));
}

/**
 * THE FIRST OF `keys` THE LANGUAGE FILE HOLDS, localized; the last key's localize (its raw key) when it holds none.
 * For a name read from a set that grows elsewhere: the trial's floor names a mode on the HUD and the Event panel by
 * `DRPG.Hud.trial.<mode>` and falls back to the console's `DRPG.Floor.mode.<mode>`, so a mode added without its short
 * name shows its long one rather than a key (the owner's report of 13.11.2026: "DRPG.Hud.trial.scrum"; R5900 holds every
 * mode to its short name in both files).
 *
 * @param {string[]} keys
 * @returns {string}
 */
export function localizeFirst(keys) {
    const list = keys.filter(Boolean);
    return game.i18n.localize(list.find(key => game.i18n.has(key)) ?? list.at(-1) ?? "");
}

/**
 * A trial floor mode's name on the HUD's row, the Event panel's card and a Monocub's voice line (hud.mjs `trialSlotFace`,
 * events.mjs `trialFloorCard`, voice.mjs `cubLine`): its short name, else the console's. Here, not in hud.mjs, because
 * hud.mjs imports events.mjs and voice.mjs (R161).
 */
export function trialModeLabel(mode) {
    return localizeFirst([`DRPG.Hud.trial.${mode}`, `DRPG.Floor.mode.${mode}`]);
}

/**
 * "1 item destroyed", not "1 item(s) destroyed".
 *
 * Foundry has no pluralisation of its own - `game.i18n.format` substitutes and
 * nothing else, which is why thirty-eight strings in this module were carrying
 * a bracketed `(s)` and printing it at the table. So each of those keys is a
 * pair, `.one` and `.other`, and this picks between them.
 *
 * `Intl.PluralRules` rather than `n === 1`, because the pair is a category and
 * not a number: a translation into a language with three or six forms adds the
 * keys it needs and this finds them, falling back to `.other` for any category
 * the file does not carry.
 *
 * @param {string} key      The pair's base key, without `.one` / `.other`.
 * @param {object} data     Substitutions, as for `game.i18n.format`.
 * @param {string} countOn  Which field decides the form. Nearly always `n`.
 */
export function plural(key, data = {}, countOn = "n") {
    const n = Number(data[countOn] ?? 0);
    let form = "other";
    try {
        // The MODULE's language, not Foundry's: the strings come from our
        // file, and a Polish file carries one/few/many/other. The language the
        // page was built in, not the live setting (E66 C1; S13-62): a player
        // who changed it and declined the reload still reads this page's file.
        form = new Intl.PluralRules(pageLanguage()).select(n);
    } catch {
        // An unknown language tag is the only way this throws, and the answer is
        // not to give up on the sentence - English's own rule is one/other, and
        // it is right for the language the strings are actually written in.
        // Silent on purpose: a bad tag would otherwise log once per counted
        // string, which is several times per render.
        form = n === 1 ? "one" : "other";
    }
    const picked = game.i18n.has(`${key}.${form}`) ? form : "other";
    return game.i18n.format(`${key}.${picked}`, data);
}

/**
 * A config sentence with its numbers in it (E66 C4, 01.11.2026; S18-37, E66-17): `entry[field]` - a table's English,
 * or the Polish i18n.mjs `localizeConfig` put in its place - with each placeholder filled from config.mjs
 * `PROSE_NUMBERS` (the entry's fields, or the constant the rule reads) and then from `extra`, the reader's own. A
 * countable noun is written by its unit family, `DRPG.Unit.<unit>` through `plural()` in the page's language; a number
 * before Health, Sanity, Hope, Despair or progress stands bare. config.mjs `fillProse` is the one fill (`callEffect` is
 * its bare form); this hands it the words. Every reader of a config sentence that carries a placeholder calls this.
 */
export function proseOf(entry, field, extra = {}) {
    return fillProse(entry, field, extra, (unit, n) => plural(`DRPG.Unit.${unit}`, { n }));
}

/**
 * The scene a GM's WINDOW means by "this scene" - Room Setup, Season setup, the dashboards -
 * and nothing else (E12 C6, 11.10.2026; plan-E12 3.3): the camera (rooms.mjs `viewedScene`)
 * when there is one, the world's active scene for code running with no canvas at all.
 *
 * `game.scenes.active` alone is wrong for a window: it is whichever scene was last marked for
 * player navigation, which a GM building next chapter's map leaves on the current one, and
 * Season setup told that GM their freshly drawn regions did not exist. The camera is wrong for
 * a rule: until 1.2.74 the readers of rooms, stashes, Search tokens and traces defaulted to
 * this function, so a GM's browser judged a player's Search on whatever scene that GM had on
 * screen. They take the scene of what they judge now, and this function may be called only
 * from a function rooms.mjs `CAMERA_READERS` lists as a window (R382).
 */
export function workingScene() {
    return viewedScene() ?? game.scenes.active ?? null;
}

/**
 * A GM's room select that a write follows (E12 fix r1-G2, 11.10.2026; review round 1 EARLY-C5-1,
 * CR1-2): every room of every place scene, grouped under its scene's name when there is more than
 * one (the school first, rooms.mjs `placeScenes`), each option carrying its scene in `data-scene`,
 * and the one of `room` on `sceneId` chosen. The Case dashboard's Final Truth and the Trap plant
 * listed the rooms of the scene on screen and wrote elsewhere - the Final Truth on the school's room
 * of the name (`sceneOfRoom`), the plant on the camera's while a Search takes it on the searcher's -
 * so the list and the write took two scenes whenever the GM viewed another map. The window reads
 * the chosen option's `data-scene` and hands that scene to its write.
 */
export function placeRoomOptions({ room = null, sceneId = null } = {}) {
    const places = placeScenes().map(scene => ({ scene, rooms: roomNames(scene) })).filter(p => p.rooms.length);
    /* A room given with no scene (a planned Remnant's, a Key slot's: the plan keeps a room's name) is marked on the first
       scene that has it (13.11.2026; until then nothing was marked, and a planned Remnant's room read "- leave it -"). */
    const at = sceneId ?? places.find(p => p.rooms.includes(room))?.scene.id ?? null;
    const option = (scene, r) => `<option value="${esc(r)}" data-scene="${esc(scene.id)}"${
        r === room && scene.id === at ? " selected" : ""}>${esc(r)}</option>`;
    if (places.length === 1) return places[0].rooms.map(r => option(places[0].scene, r)).join("");
    return places.map(({ scene, rooms }) => `<optgroup label="${esc(scene.name ?? scene.id)}">${
        rooms.map(r => option(scene, r)).join("")}</optgroup>`).join("");
}

/**
 * The one player an actor is told to: its first owner who is connected, else its first owner. `users`
 * is the suite's to hand (R555, since E79 fix r1-G2: a passage's copy asks it, as the Mastermind's door
 * does).
 */
export function ownerOf(actor, users = game.users) {
    if (!actor) return null;
    return users.find(u => !u.isGM && u.active && actor.testUserPermission(u, "OWNER"))
        ?? users.find(u => !u.isGM && actor.testUserPermission(u, "OWNER"))
        ?? null;
}

/**
 * Whether `user` is a player who owns this actor (E91 C6; the owner's deferred item D078): any of its owners, where
 * `ownerOf(actor)?.id === user.id` answered for the first one alone and a co-owner was no owner. A GM is not one.
 */
export function playerOwns(actor, user = game.user) {
    return Boolean(actor && user && !user.isGM && actor.testUserPermission?.(user, "OWNER"));
}

/** Every non-GM user who owns this actor, by id - the plural of `ownerOf`. */
export function ownerIdsOf(actor) {
    if (!actor) return [];
    return game.users.filter(u => !u.isGM && actor.testUserPermission(u, "OWNER")).map(u => u.id);
}

/**
 * Marks a chat message as this module's own.
 *
 * The popup layer needs to know which messages are ours so it can raise them in
 * the middle of the screen as well as dropping them in the log - and "ours" is
 * not something that can be sniffed from the content. Half of these messages
 * are a bare `<h3>` and a paragraph with no distinguishing markup at all.
 *
 * So it is stamped at the source, in the three helpers below that every
 * module-generated message goes through. See popup.mjs.
 */
export const MESSAGE_FLAG = "drpgMessage";

/** Merge our marker into a ChatMessage payload without disturbing its flags. */
function stamped(data = {}) {
    const payload = foundry.utils.mergeObject(
        data,
        { flags: { [MODULE_ID]: { [MESSAGE_FLAG]: true } } },
        { inplace: false }
    );

    // Daggerheart 2.6.5's own `DhpChatMessage.migrateData` reads
    // `source.rolls.length` without checking that it is there, and a message
    // created without dice has no `rolls` in its source at all - the schema
    // fills that in later. Every announcement and whisper this module posts
    // threw two migration errors into the console because of it. Handing it an
    // empty array costs nothing and is what the field would have become.
    if (payload.rolls === undefined) payload.rolls = [];
    return payload;
}

/**
 * Post a module message to the whole table.
 *
 * A thin wrapper over `ChatMessage.create` that exists purely so public
 * announcements carry the same marker the whispers do. Anything the module says
 * out loud - a time of day, a Despair Call, an OBJECTION - goes through here.
 */
export async function announce(data = {}) {
    // A CARD WITH A `whisper` LIST IS A PRIVATE CARD, wherever it was posted
    // from. `announce` is the module's general-purpose poster and about a third
    // of its callers hand it recipients - the death of a character told to the
    // people in the room, a GM's ruling, an incident cancelled because a fourth
    // person walked in. Routing on the presence of the list rather than on the
    // call site means a new caller cannot forget.
    //
    // A CARD (E49 B5a): `data.card`, a chat-card.mjs spec, is drawn into `content` here, as the four helpers below draw
    // a spec handed as their content. The words are the spec's; the recipients are `data.whisper`'s, as before.
    if (data?.card) {
        const { card, ...rest } = data;
        return privately(stamped({ ...rest, content: chatCard(card) }));
    }
    return privately(stamped(data));
}

/**
 * Whisper to an actor's owner alone - no GM copy.
 *
 * For the notes that exist to tell the PLAYER what just happened, at moments
 * when the whole point is that the GM's screen stays quiet: an Eclipse
 * crossing card names the room somebody walked into, and during an Eclipse
 * nobody is told who went where - the GM reads the placement table when they
 * want the answer, they do not get it pushed at them move by move.
 *
 * With no player owner the card goes to the acting user instead: somebody
 * moved that token, and a whisper list with nobody on it would post publicly.
 *
 * EVERY OWNER, NOT THE FIRST (E18 C5, audit S01-33): the card went to `ownerOf`'s one
 * player, so a second account that owns the character - a co-owner, the same player on
 * another account - never read its own student's private cards. An OBSERVER is not an
 * owner and reads none. A caller's own `whisper` in `extra` still wins (R846 lists each).
 */
export async function whisperToOwnerOnly(actor, content, extra = {}) {
    const owners = ownerIdsOf(actor);
    return privately(stamped({
        content: cardMarkup(content),
        speaker: actor ? ChatMessage.getSpeaker({ actor }) : undefined,
        whisper: owners.length ? owners : [game.user.id],
        ...extra
    }));
}

/**
 * Whisper to every player who owns an actor (`ownerIdsOf`, E18 C5) plus every GM.
 *
 * `content` is markup, or a card's spec (E49 B5a: `{ glyph, title, body, foot, tone }`, chat-card.mjs `chatCard`), drawn
 * here - the same for whisperToOwnerOnly and whisperToGms. Who reads it is decided as it always was.
 */
export async function whisperToOwner(actor, content, extra = {}) {
    const ids = [...gmIds(), ...ownerIdsOf(actor)];
    return privately(stamped({
        content: cardMarkup(content),
        speaker: actor ? ChatMessage.getSpeaker({ actor }) : undefined,
        whisper: Array.from(new Set(ids)),
        ...extra
    }));
}

/** Whisper to GMs only. */
export async function whisperToGms(content, extra = {}) {
    return privately(stamped({
        content: cardMarkup(content),
        whisper: gmIds(),
        ...extra
    }));
}

/**
 * A report asked for at this console - a diagnosis, a plan, an audit - to this user alone.
 *
 * THE WORDS GO WHERE THE OTHER PRIVATE CARDS' GO (E06 C11, audit S17-32). `diagnoseMusic`
 * and diagnostics.mjs's `report` whispered their text with `ChatMessage.create`, and a
 * whispered message is a document every connected browser receives: the music report
 * names the state that wins, the season checklist every student who is missing
 * something. Through `privately` the document is secret.mjs's stub and the words reach
 * this user's own store. To the user who asked, not every GM, as the two old reports
 * were; the voice plan and the anonymity audit, which went to every GM, come here too
 * so the four behave alike. `title` is already localised; `html` is the body.
 */
export async function gmReport(title, html) {
    // A card since E49 B5a, its title the card's `h3` (escaped there, as `esc` did here), which the notice lifts into its
    // bar as it lifted the old opening heading; the report's list glyph.
    return privately(stamped({
        content: chatCard({ glyph: "list-check", title, body: html }),
        whisper: [game.user.id]
    }));
}

/**
 * THE ONE PLACE THIS MODULE'S PRIVATE NARRATION IS POSTED.
 *
 * A whisper is a courtesy, not a secret: Foundry delivers every chat message to
 * every connected client and hides the ones you are not addressed on. Measured
 * on a player's browser after a fresh reload - 717 messages, the same count as
 * the GM's, including "You lift X out of Player A's pocket. Nobody saw you do
 * it." So the sentence travels by addressed socket and lives in a client-scoped
 * store; the card itself stays exactly where it was. See secret.mjs.
 *
 * Imported lazily because utils.mjs is imported by everything, secret.mjs
 * imports settings.mjs, and a cycle here would be paid on every module load.
 *
 * A PRIVATE CARD WITH NOBODY TO READ IT IS DROPPED, NOT PUBLISHED (E02,
 * 24.09.2026; audit S01-28). It used to fall back to an ordinary create, on the
 * reasoning that losing a card was worse than posting it the old way. It is not:
 * a list that comes out empty - a world with no GM user, a room with no owners
 * in it - turned the GM-only wounds list, a ruling, a veiled incident card into
 * a PUBLIC message on every screen. A secret published is worse than a card
 * lost, and the loss is said in the console. What stays public is what was
 * always public: a card posted with no `whisper` list at all, which is how
 * `announce` makes an announcement - unless it is veiled, which is never meant
 * for everybody.
 */
async function privately(payload) {
    const list = payload.whisper;
    if (Array.isArray(list) && !list.length) {
        warn("A private card had nobody to read it, so it was not posted rather than posted for everybody.");
        return null;
    }
    if (!list?.length) {
        if (payload.veiled) {
            warn("A veiled card came with no readers, so it was not posted.");
            return null;
        }
        // `veiled` and `summary` are secret.mjs's words, not ChatMessage fields: a
        // card's facts go with its words or nowhere (E05 C7), and a public card has
        // no words store to keep them in.
        delete payload.veiled;
        delete payload.summary;
        return ChatMessage.create(payload);
    }
    // `summary`, the card's facts, rides along to `postSecret` with the words.
    const { postSecret } = await import("./secret.mjs");
    return postSecret(payload);
}

/**
 * The header every card in this module skims by.
 *
 *     Search - Dinner Hall - 14 - Tier 2
 *     action   where          roll  what came of it
 *
 * WHY THIS IS A FUNCTION NOW. The four-slot grammar was written for the action
 * result cards and lived inside `report()` in action-rolls.mjs, which meant
 * exactly ONE of the module's 134 chat cards had it. The other hundred and
 * thirty-three opened with a hand-built `<p><strong>Label</strong> - value</p>`
 * - the same grammar, narrower, and with none of the weighting that makes the
 * first one skimmable: the action loud, the room dim, the total tabular, the
 * outcome in the colour of what happened. A log you have to read card by card
 * is the thing the header was built to fix, and it only fixed a twelfth of it.
 *
 * A slot with nothing in it is DROPPED rather than dashed, so a card with no
 * room does not claim one, and a header with no slots at all returns an empty
 * string rather than an empty rule across the card.
 *
 * Everything is escaped here. Call sites pass raw strings - several of the ones
 * this replaced escaped some of their values and not others.
 *
 * @param {object}  slots
 * @param {string}  slots.action  what was done. The one slot worth being loud.
 * @param {?string} slots.room    where, when the card knows and the body below
 *                                does not already say so in a sentence.
 * @param {?(number|string)} slots.total  a roll total, to compare against a DC.
 * @param {?string} slots.result  the short answer - a tier, "Critical", a price.
 * @param {?string} slots.resultKind  what KIND of answer, when the caller knows:
 *   `"evidence"` for something found, `"critical"` for a critical. The slot was
 *   documented as taking "the colour of what happened" and then painted one
 *   colour for everything, which is the same as taking none. Callers that
 *   cannot say leave it out and keep the neutral gold.
 * @param {?string} slots.trait   carried on the element, shown on hover.
 * @param {?(number|string)} slots.dc  the number the total was measured against, a ladder as text ("12 / 18"):
 *   "needed N" beside the total (E51 C1; the owner's amendment of 14.10), the roll window's "beat N" told again on
 *   the card. Printed only with a total; the card goes to whom it went before.
 * @returns {string} the `<p>`, or "" when there is nothing to put in it.
 */
export function cardHead({ action = null, room = null, total = null, result = null, resultKind = null, trait = null, dc = null, decides = true } = {}) {
    const hasTotal = total != null && total !== "";
    const needed = hasTotal && dc != null && dc !== ""
        /* the number itself on `data-dc` too, for the centred notice's "needed N" beside the dice and its "reached" mark
           (popup.mjs `centreRoll`) - only where that number decided the outcome (`decides`): a door a barricade held was
           judged by the barricade, not by the lock's number the window named (the auditor's r124-N-1, 1.2.125) */
        ? ` <small class="drpg-card-needed"${decides === false ? "" : ` data-dc="${esc(dc)}"`}>${esc(game.i18n.format("DRPG.Action.needed", { n: dc }))}</small>` : "";
    const slots = [
        action ? `<span class="drpg-card-action">${esc(action)}</span>` : null,
        room ? `<span class="drpg-card-room">${esc(room)}</span>` : null,
        hasTotal ? `<span class="drpg-card-total">${esc(total)}</span>${needed}` : null,
        result
            ? `<span class="drpg-card-result"${
                resultKind ? ` data-kind="${esc(resultKind)}"` : ""}>${esc(result)}</span>`
            : null
    ].filter(Boolean);

    if (!slots.length) return "";
    return `<p class="drpg-card-head"${trait ? ` data-trait="${esc(trait)}"` : ""}>${
        slots.join('<span class="drpg-card-sep">-</span>')}</p>`;
}

/**
 * Pick the highest threshold entry whose `min` the roll total reaches.
 * Returns null when the roll misses every threshold.
 *
 * @param {number} total                Roll total.
 * @param {Array<{min:number}>} tiers   Ascending list of thresholds.
 */
export function resolveThreshold(total, tiers) {
    let hit = null;
    for (const tier of tiers) {
        if (total >= tier.min) hit = tier;
    }
    return hit;
}

/**
 * A fair shuffle (Fisher-Yates), as a new list; `list` is left as it was (E64 C3, 12.11.2026; audit S17-29, D21).
 * `rng` answers in [0, 1), as `Math.random` does. Every order is equally likely - which `sort(() => rng() - 0.5)`,
 * the draw's shuffle until 1.2.105, is not: over 24,000 shuffles of four on one fixed sequence its chi-square against
 * the 24 orders read 27967, this one's 28.1 (23 degrees of freedom; tier 1 R3953 holds it under 49.7).
 */
export function shuffle(list, rng = Math.random) {
    const out = [...(list ?? [])];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

/** Clamp helper. */
export function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * A NUMBER FIELD READ AS A WHOLE NUMBER IN ITS RANGE (E51 C7, 31.10.2026; audit S10-61). The GM's number fields were
 * read with `Number(v) || 1` and the like, so the input's `min="1" step="1"` held nothing a typed value did not: "Day
 * -2" or "Day 2.5" went to the clock as typed, and a donation of 1.5 took 1.5 Despair and gave 1.5 Hope. Truncated
 * toward zero, then held to `min`..`max`; what is no finite number ("", "x", null, "Infinity") is `fallback`, returned
 * as given and not clamped, so a reader for which an emptied field means "no edit" passes `fallback: undefined`.
 * Every GM number field reads through this (R1127); R1128 holds the arithmetic.
 */
export function wholeNumber(value, options = {}) {
    const { min = -Infinity, max = Infinity } = options;
    // Read by presence, not by a default: a destructuring default would turn `fallback: undefined` into 0 (R1128).
    const fallback = "fallback" in options ? options.fallback : 0;
    if (value === null || value === undefined || String(value).trim() === "") return fallback;
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return clamp(Math.trunc(n), min, max);
}

/**
 * Write a document flag as a REPLACEMENT rather than a merge.
 *
 * `setFlag` is `update({flags: {scope: {key: value}}})`, and `update` is
 * recursive - so writing `{actionKey: "listen"}` over a stored
 * `{actionKey: "search", itemId: "abc", gmRuled: true}` leaves `itemId` and
 * `gmRuled` sitting there. Anything that treats a flag as "the current state of
 * one thing" rather than "a bag of accumulated properties" needs the other
 * behaviour.
 *
 * The roll bookmark needed it most, and its own comment claimed it already had
 * it. It did not: once any GM-ruled action had run, `gmRuled: true` was welded
 * onto the flag for good, and `replayAction` checks that field BEFORE it
 * switches on the action - so every later Reroll, of any action, was diverted
 * into "ask the GM again" and silently replayed nothing. The player paid 3 Hope
 * for it. Stale `itemId`, `projectId` and `remnantId` were attributed the same
 * way, to actions that never produced them.
 *
 * Foundry v14 expresses replacement with a ForcedReplacement operator, which
 * does it in one write. The unset/set pair is the fallback for a build without
 * it - correct, just two round trips.
 */
export async function replaceFlag(doc, key, value) {
    if (!doc) return null;
    const Operator = foundry.data?.operators?.ForcedReplacement;
    if (Operator) {
        const replacement = Operator.create ? Operator.create(value) : new Operator(value);
        return doc.update({ flags: { [MODULE_ID]: { [key]: replacement } } });
    }
    await doc.unsetFlag(MODULE_ID, key);
    return doc.setFlag(MODULE_ID, key, value);
}

/**
 * The value that writes `value` in place whole in a document write (v14's ForcedReplacement), or null in a
 * Foundry without one. `replaceFlag`'s operator for a write it cannot make: another module's scope, several
 * documents in one `updateDocuments` (dice-sync.mjs, E16 p1 C3). A caller handed null unsets and sets, as
 * `replaceFlag` does.
 */
export function forcedReplacement(value) {
    const Operator = foundry.data?.operators?.ForcedReplacement;
    if (!Operator) return null;
    return Operator.create ? Operator.create(value) : new Operator(value);
}

/**
 * The value that deletes a key in a document write, or null in a Foundry without one.
 *
 * R152 refuses the `-=key` spelling anywhere in the module. The notes in actions.mjs,
 * music.mjs, fog.mjs and migrate.mjs once said it removes nothing in this Foundry; on
 * 14.370 it does delete, with v14's deprecation warning (LIVE-E30-01, read 16.11.2026
 * on an actor's and a token's flags, docs/dev/e39/CALIBRATION.md; CLAUDE.md). v14 names the deletion `foundry.data.operators.ForcedDeletion`, and
 * Daggerheart writes it as the global `_del`. Null means the caller unsets one
 * flag at a time instead (E30, 24.09.2026) - or writes the null where every
 * reader of that key reads null as the key gone (call-effects.mjs `consumeCalls`
 * and `spendCallsByNonce` on the armed Calls, E33 C1b). On 14.364, the module's
 * minimum, the operator is there and the null is never returned; the fallback
 * stays as the shape each caller takes in a Foundry without one, read, not
 * measured (fix r1-G3, 07.10.2026).
 */
export function forcedDeletion() {
    const Operator = foundry.data?.operators?.ForcedDeletion;
    if (Operator) return Operator.create ? Operator.create() : new Operator();
    return globalThis._del ?? null;
}

/**
 * Dialog content Foundry will not strip.
 *
 * `DialogV2` runs a string `content` through `cleanHTML`, whose attribute
 * allow-list does not include `placeholder` on a `<textarea>`. Every prompt in
 * this module that explained itself through a placeholder - describe your
 * Dynamic action, write the new rule, name the project - was rendering an empty
 * box with no hint at all, on every client, silently.
 *
 * An `HTMLElement` is trusted instead of cleaned, so building the same markup
 * into a detached `<div>` gets it through intact. The element must be a bare
 * `<div>` with no attributes; that is what DialogV2 checks for.
 *
 * @param {string} markup
 * @returns {HTMLDivElement}
 */
export function dialogContent(markup) {
    const div = document.createElement("div");
    div.innerHTML = markup;
    return div;
}

/* ==========================================================================
 * TEXT FIELDS
 * ========================================================================== */

/** Anything somebody types prose into. */
const TEXT_FIELD = 'input[type="text"], input[type="search"], input:not([type]), textarea';

/**
 * Nothing typed into a module window is lost to the window closing.
 *
 * TWO FAILURES, ONE ROOT (Dawid, 31.08). A field that saves itself does it on
 * `change` or `focusout`, and both of those need the browser to move focus
 * first. A footer button does not wait for that: the window is torn down inside
 * the click, and the edit dies with the DOM it was sitting in. Measured in Item
 * tables: typed "ZZ lost on close?", pressed Close, the table still held the
 * old text.
 *
 * `pointerdown` in the CAPTURE phase runs before the focus change and before
 * the click, so blurring here is simply making the commit that was always going
 * to happen happen while there is still a window to happen in. It costs nothing
 * on a window that collects its fields on Apply instead.
 *
 * THE SECOND HALF IS ENTER, and it is narrower on purpose. A field carrying
 * `data-drpg-field` saves itself, and those rows sit inside the dialog's own
 * form - so Enter submitted whatever the footer lists first ("Add an item", in
 * the window this was reported from) and threw the text away. There, Enter
 * means the field.
 *
 * THE THIRD RULE IS A FIELD THAT NAMES A BUTTON (`data-drpg-enter`, MM-02,
 * 20.09) - see the note on it below. A field carrying neither marker is still
 * left exactly as it was: the browser already fires `change` before the submit,
 * and stealing Enter from a one-field prompt would break the thing it is trying
 * to protect.
 */
export function guardTextFields(root) {
    if (!root || root.dataset.drpgTextGuard) return false;
    root.dataset.drpgTextGuard = "1";

    root.addEventListener("pointerdown", ev => {
        // `document.activeElement`, not `:focus`. Measured on 14.365: in a
        // window that does not hold the operating system's focus - a second
        // monitor, a background tab, anything clicked away from mid-sentence -
        // activeElement is still the field and `:focus` matches nothing at all.
        // Those are exactly the moments somebody leaves text unsaved.
        const focused = document.activeElement;
        if (!focused || !root.contains(focused)) return;
        if (focused === ev.target || focused.contains?.(ev.target)) return;
        if (!focused.matches?.(TEXT_FIELD)) return;
        focused.blur();
    }, true);

    root.addEventListener("keydown", ev => {
        if (ev.key !== "Enter") return;
        const field = ev.target?.closest?.("[data-drpg-field]");
        if (!field || field.tagName === "TEXTAREA") return;
        ev.preventDefault();
        field.blur();
    });

    /*
     * AND THE THIRD RULE: A FIELD MAY NAME THE BUTTON ENTER MEANS (MM-02, 20.09).
     *
     * The Mastermind window is the case. Its give-Hope fieldset is a select, a
     * number and a `type="button"` button, and the window's footer starts with
     * Apply - so Enter in the amount pressed APPLY. DialogV2 renders every footer
     * button as a submit (`_renderHTML` puts the content and the footer in one
     * form, and the footer's buttons carry no `type`), and HTML implicit
     * submission picks the FIRST submit in tree order whatever carries `default`,
     * which is the trap this module has already paid for twice.
     *
     * So: the field says which button Enter is for, and this presses that one.
     * `data-drpg-enter` holds the selector, looked up inside the field's own
     * fieldset or form first so two copies of a row cannot press each other's
     * button, and then across the window for a field that sits in neither.
     *
     * FOCUS MOVES TO THE BUTTON BEFORE THE CLICK, and that is not tidiness.
     * `keepLive` deferred a rebuild while focus was inside the region it is about to
     * replace (see `isEditing`; a region with `whileEditing: false` still does, the
     * default since the line claude/refresh-120 does not), so pressing the button with the caret still in
     * the number would have written the Hope and left the readout showing the old
     * figure until the GM clicked away - a donation that looks like it did
     * nothing, and invites a second press.
     *
     * A disabled button is left alone: that is a window saying "not now", and
     * Enter is not a way around it.
     */
    root.addEventListener("keydown", ev => {
        if (ev.key !== "Enter") return;
        const field = ev.target?.closest?.("[data-drpg-enter]");
        if (!field || field.tagName === "TEXTAREA") return;
        const selector = field.dataset.drpgEnter;
        if (!selector) return;
        const near = field.closest("fieldset") ?? field.closest("form") ?? root;
        const button = near.querySelector(selector) ?? root.querySelector(selector);
        if (!button || button.disabled) return;
        ev.preventDefault();
        button.focus();
        button.click();
    });

    return true;
}


/**
 * One palette token, as a number PIXI can be handed (W-6, 20.09).
 *
 * `foundry.utils.Color.from` IS NOT THE ANSWER, and the comment that said it was
 * cost this the first time it was measured. On 14.365, asked directly:
 *
 *     "#ff8245"              -> 0xff8245      correct
 *     "#f82"                 -> 0xf82         WRONG, and silently: three-digit hex
 *                                             is not expanded, so it comes out as a
 *                                             near-black blue
 *     "rgb(255, 130, 69)"    -> NaN
 *     "rgba(255, 130, 69, 1)"-> NaN
 *     "  #ff8245  "          -> NaN           a trailing space is enough
 *     "orange"               -> NaN
 *
 * A NaN reaches PIXI as a colour and draws something nobody chose. The module's
 * palette happens to be six-digit hex throughout, which is why nothing has gone
 * wrong yet - but `--drpg-glass-accent` resolves to `rgb(87, 182, 255)` on a live
 * client, because the browser serialises a computed colour its own way, and that is
 * the token the Remnant rings and the own-token ring both want.
 *
 * READ OFF `body` FIRST, AND THAT ORDER IS THE SECOND THING THIS COST (20.09).
 * Custom properties inherit, so `body` already carries everything `:root` declares -
 * but the reverse is not true, and the palette is declared in both places: `:root`
 * holds the defaults and `body` holds the overrides. `--drpg-glass-accent` is the
 * case. Measured on a live client during an Investigation: `html` said
 * `rgb(255, 211, 143)`, the afternoon default from `:root`, while `body` said
 * `rgb(87, 182, 255)`, the phase the table was actually in. A reader that asked the
 * document element first drew every ring in yesterday's colour and looked right
 * doing it. `documentElement` stays as the fallback for a token somebody declares
 * there and nowhere else.
 *
 * READ ONCE UNTIL THE BODY CHANGES (E88 C2, 27.10.2026). Two computed-style reads a call, and the rings asked one or two
 * per token per refresh: scenario 86 at 41cf2e9f counted 34 on the GM's browser for one step of somebody else's. What
 * moves these colours is the theme, the phase, the hour and the Eclipse, each an attribute of `body` (`class`,
 * `data-drpg-phase`, `data-drpg-time`), and the two ring files already watch exactly those: their observers call
 * `forgetCssColours` before anything repaints (own-ring.mjs, remnant-ring.mjs). Counted as `utils.cssColour` a call
 * and `utils.cssColour.read` a read of the stylesheet. A read that throws is not kept.
 */
const cssColourMemo = new Map();

/** Every colour `cssColour` keeps, dropped: the next call of each reads the stylesheet again. */
export function forgetCssColours() {
    cssColourMemo.clear();
}

export function cssColour(name, fallback = 0x8a8296) {
    count("utils.cssColour");
    if (cssColourMemo.has(name)) return cssColourMemo.get(name) ?? fallback;
    try {
        count("utils.cssColour.read");
        const value = parseCssColour((getComputedStyle(document.body).getPropertyValue(name)
            || getComputedStyle(document.documentElement).getPropertyValue(name)).trim());
        cssColourMemo.set(name, value);
        return value ?? fallback;
    } catch {
        return fallback;
    }
}

/** A computed colour as a number, or null for one this cannot read (the caller's fallback is drawn). */
function parseCssColour(raw) {
    if (!raw) return null;

    const hex = raw.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
        const digits = hex[1].length === 3
            ? hex[1].split("").map(c => c + c).join("")
            : hex[1];
        return Number.parseInt(digits, 16);
    }

    const rgb = raw.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
    if (rgb) {
        const [r, g, b] = rgb.slice(1, 4).map(n => Math.max(0, Math.min(255, Math.round(Number(n)))));
        return (r << 16) + (g << 8) + b;
    }

    return null;
}

/**
 * Put the guard on every DialogV2 window this module opens (`renderDialogV2`). The kit's ApplicationV2 windows
 * (messenger-app.mjs, handbooks.mjs, notice-history-app.mjs, room-tile.mjs) are not guarded; none carries
 * `data-drpg-field` or `data-drpg-enter` today (read 21.11.2026), so only the pointerdown blur is missing there.
 *
 * Scoped by class rather than by a list of windows: a window added next year
 * gets this for free, and Daggerheart's own dialogs are left alone. Verified on
 * 14.365 that `renderDialogV2` fires for our windows and hands over the element.
 */
export function registerTextGuard() {
    Hooks.on("renderDialogV2", (app, element) => {
        try {
            const root = element instanceof HTMLElement ? element : element?.[0];
            if (root?.querySelector('[class*="drpg-"]') || /\bdrpg-/.test(root?.className ?? "")) {
                guardTextFields(root);
            }
        } catch (err) {
            error("Could not guard a window's text fields", err);
        }
    });
    log("Text fields in module windows commit before their window closes.");
}

/**
 * A `<style>` element carrying the select picker's row states - a workaround,
 * not a stylistic choice, and worth the paragraph:
 *
 * The module's stylesheet reaches the page through Foundry's
 * `@import … layer(modules)`, and Chromium 146–148 PAINTS a `base-select`
 * picker's checked row from everything EXCEPT that kind of sheet: computed
 * style reports the module's colour, the pixels show the browser's own pale
 * highlight. Measured on 2026-08-26 with three probes - the same rule
 * injected as a `<style>` element paints correctly on a fresh open, with or
 * without `!important`, layered or not; from the imported sheet it never
 * does. So the row-state declarations live twice: canonically in
 * danganronpa.css (which wins the cascade and serves every browser that
 * paints correctly), and here as an element rules-copy for the paint path
 * that loses them. Values are the same three, with palette literals as
 * fallbacks so nothing here depends on where variables resolve from.
 * See "OPAQUE ROWS, DELIBERATELY" in danganronpa.css for why they are opaque.
 */
export function injectSelectPickerSkin() {
    if (document.getElementById("drpg-select-picker-skin")) return;
    const GROUP = ":is(.drpg-projects, .drpg-panel, .drpg-advance, .drpg-messenger, "
        + ":where(.application.sheet.actor, .application.roll-selection))";
    const style = document.createElement("style");
    style.id = "drpg-select-picker-skin";
    // The chosen option (`:checked`, last) in the attention colour, as every selection since E48 K1 (E59 C2, R6755: it
    // was gold, Hope's). Said here, not in the sheet: a comment inside the string is text T13 reads as a screen's English.
    style.textContent = `
        ${GROUP} select option {
            background: var(--drpg-ink, #1d1a21);
            color: var(--drpg-bone, #e4ded8);
        }
        ${GROUP} select option:hover,
        ${GROUP} select option:focus {
            background: color-mix(in srgb, var(--drpg-bone, #e4ded8) 12%, var(--drpg-ink, #1d1a21));
        }
        ${GROUP} select option:checked {
            background: color-mix(in srgb, var(--drpg-attention, #e4ded8) 18%, var(--drpg-ink, #1d1a21));
        }
    `;
    document.head.append(style);
}

/**
 * Wire a portrait picker to the dialog's real, mounted DOM.
 *
 * `content` is handed to `DialogV2.wait` as a detached `<div>`, but DialogV2's
 * own `DialogV2#_initializeApplicationOptions` immediately reads `content.innerHTML`
 * and throws the element itself away - the dialog is rebuilt from that string,
 * so a click listener attached to the original element is attached to a node
 * that never joins the page. This is documented in Foundry's own dialog.mjs:
 * "the element will get stringified, so any listeners ... will not carry
 * forward to the dialog; you must still use the `render` option." Attaching
 * from `render`, against `dialog.element`, is what actually keeps the click
 * live - attaching beforehand is exactly why the button did nothing.
 *
 * Expects `<img data-drpg-portrait="{id}">` (or a bare `data-drpg-portrait`
 * for a single-image form) beside `<input type="hidden" name="img.{id}">`
 * (`prefix` names another than `img.`; or `name="img"`) - the markup its two callers build their portrait cells from
 * (investigation.mjs and room-setup.mjs, read 21.11.2026; projects-ui.mjs built it once and builds none now).
 *
 * THE HIDDEN FIELD IS THE RECORD; THE `<img>` IS A VIEW OF IT. Both are written
 * when somebody picks a file, and the field is what a Save reads - so in a live
 * window, where a rebuild carries the field and redraws the picture, this puts
 * the picture back in step every time it is called. A caller in a live window
 * must call it again after each rebuild.
 */
export function wirePortraitPickers(root, { defaultImg = null, prefix = "img." } = {}) {
    for (const portrait of root.querySelectorAll("[data-drpg-portrait]")) {
        const id = portrait.dataset.drpgPortrait || null;
        // `prefix` is the field's name before the id: Room Setup's picture column names its fields
        // `img:<room>`, as its other columns are `desc:<room>` and `owner:<room>` (E77 C1).
        /* or the field it names itself (E104: a planned Remnant's picture is the case schema's field `case:<chapter>:<id>:img`,
           which no prefix and id spell) */
        const own = portrait.dataset.drpgPortraitField || null;
        const hiddenSelector = own ? `[name="${CSS.escape(own)}"]` : id ? `[name="${prefix}${CSS.escape(id)}"]` : '[name="img"]';

        /*
         * THE HIDDEN FIELD IS THE RECORD AND THE PICTURE FOLLOWS IT (F13).
         *
         * In a live window the two disagree after every rebuild. `keepLive`
         * carries a field the person has touched across a redraw, and the hidden
         * field IS touched - so the chosen path survives, while the `<img>` beside
         * it is markup, redrawn from the ledger. The picture went back to the
         * hazard icon over a field that still held the new path, and a GM reads
         * that as "it did not take" and picks again.
         *
         * Before the wiring guard below, because this runs again after every
         * rebuild (`wireCase` in investigation.mjs, its one caller; there is no `wireAll`) and that is the moment the two
         * have drifted apart.
         *
         * ONLY WHEN THE FIELD SAYS SOMETHING. A thumbnail drawn from a default
         * while its field is deliberately EMPTY (tables.mjs's new item did so
         * until its picture grid, H83 in 1.2.86) would be blanked by an
         * unguarded copy, while the picture is doing its job.
         *
         * `setAttribute` rather than `.src =`, so the comparison is between two
         * strings of the same kind: reading `.src` gives a resolved absolute URL
         * and the guard would fire on every call.
         */
        const stored = root.querySelector(hiddenSelector)?.value;
        if (stored && portrait.getAttribute("src") !== stored) {
            portrait.setAttribute("src", stored);
        }

        if (portrait.dataset.drpgWired) continue;
        portrait.dataset.drpgWired = "1";

        const open = () => {
            new foundry.applications.apps.FilePicker.implementation({
                type: "image",
                current: root.querySelector(hiddenSelector)?.value || defaultImg || "",
                callback: path => {
                    /*
                     * LOOKED UP WHEN THE ANSWER ARRIVES, NOT WHEN THE PICKER
                     * OPENED (F13). A picker stands open for as long as somebody
                     * takes to browse, and a live window rebuilds in that time -
                     * so nodes captured when it opened are usually detached by
                     * now, and writing to them threw the choice away silently.
                     * `root` is the dialog element and outlives every rebuild.
                     */
                    const live = root.querySelector(hiddenSelector);
                    if (live) live.value = path;
                    const shown = id
                        ? root.querySelector(`[data-drpg-portrait="${CSS.escape(id)}"]`)
                        : root.querySelector("[data-drpg-portrait]");
                    if (shown) shown.setAttribute("src", path);
                }
            }).render(true);
        };

        portrait.addEventListener("click", open);

        /*
         * AN <img> THAT DOES SOMETHING IS A CONTROL, AND IT WAS NOT ONE.
         * ---------------------------------------------------------------------
         * Audit 15.09. This is the only way to change a Project's, a trace's or
         * a table entry's picture, and until now it was an `<img alt="">` with a
         * click listener: not focusable, so unreachable by keyboard at all, and
         * marked decorative, so a screen reader skipped it in silence. Four call
         * sites built this markup then (investigation.mjs, projects-ui.mjs twice,
         * tables.mjs) and every one of them had the same hole. (Two call it on
         * 21.11.2026: investigation.mjs and room-setup.mjs; tables-editor.mjs's new
         * item picks its picture from radio cells since 1.2.86, H83.)
         *
         * WORSE, `game.drpg.a11y()` REPORTED IT CLEAN. Its sweep looks at
         * `button, a[href], [role=button], input, select, textarea` - an image
         * with a listener matches none of those, so the one tool built to find
         * nameless controls could not see this one. That is the failure this
         * repository opens its own notes with: a check that passes because it
         * measured nothing.
         *
         * Fixed here rather than at the call sites for the reason a11y.mjs
         * gives for sweeping: an attribute added where the markup is written is
         * an attribute the NEXT portrait will not have. This function already
         * has to visit every one of them to attach the listener, so it is the
         * one place that cannot be forgotten.
         *
         * The name comes from the tooltip the markup already carries, and where
         * there is none from the module's own label - never invented, and never
         * left blank.
         */
        if (!portrait.getAttribute("role")) portrait.setAttribute("role", "button");
        if (!portrait.hasAttribute("tabindex")) portrait.setAttribute("tabindex", "0");
        if (!portrait.getAttribute("aria-label")) {
            const named = portrait.dataset.tooltip
                ?? portrait.getAttribute("title")
                ?? game.i18n.localize("DRPG.Project.changeImage");
            portrait.setAttribute("aria-label", named);
        }
        // Enter and Space, because that is what a button does and this now says
        // it is one. Space is prevented first: on a focusable element inside a
        // scrolling dialog its default is to page the window.
        portrait.addEventListener("keydown", event => {
            if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return;
            event.preventDefault();
            open();
        });
    }
}

/**
 * The two runs of a ticker: `word` six times, joined with " · " and ending in one, in two copies, so that a
 * marquee that moves the pair by one copy's width starts again where it began (E79 C15, 1.2.79; the owner's N10,
 * 14.10.2026: the voice tile's state word runs "in the clock ticker's build"). Until then hud.mjs `hudTicker` and
 * events.mjs `cardTicker` each built the same two spans; the clock's and the event card's markup is what it was,
 * byte for byte. The caller states the box, its class and `aria-hidden`: a run is a texture or a repeated word,
 * and the sentence a reader needs is said elsewhere by each caller.
 *
 * @param {string} word
 * @returns {[HTMLSpanElement, HTMLSpanElement]}
 */
export function tickerRuns(word) {
    const run = document.createElement("span");
    run.textContent = Array(6).fill(word).join(" · ") + " · ";
    return [run, run.cloneNode(true)];
}

/* A sentence ends at ".", "!" or "?" followed by a space or the end: "game.drpg.publicRoll" and "1.2" stay whole. Moved
   from settings-window.mjs in the 1.2.112 tree (it re-exports both), so that sound-panel.mjs reads it without loading the
   gear's window at boot (R4200). */
const SENTENCE = /^(.+?[.!?])(?=\s|$)/s;

/** A hint's first sentence (the line under a setting, [16]); the whole text when it has no sentence's end. */
export function firstSentence(text) {
    const s = String(text ?? "").trim();
    return (SENTENCE.exec(s)?.[1] ?? s).trim();
}

/** What `firstSentence` leaves: the setting's tooltip. Empty for a hint of one sentence. */
export function restOf(text) {
    const s = String(text ?? "").trim();
    return s.slice(firstSentence(s).length).trim();
}

/**
 * Whether this page runs on The Forge (2.0 line T4, FORGE-01, 27.11.2026): `ForgeVTT.usingTheForge`, read by the name
 * as `forgeAsset` reads it (its comment says why the name and not a property of the page) - true only when the field is
 * true. case-copy.mjs `hostRefusal` asks it before it takes a refused upload for the host's refusal. Which shape The
 * Forge's object has is LIVE-E78-11's question; the field's name is read off The Forge's guide, as `forgeAsset`'s is.
 */
export function onTheForge() {
    let forge;
    try {
        forge = ForgeVTT;
    } catch {
        // No such name on this page, or one not yet initialised: not The Forge.
    }
    return forge?.usingTheForge === true;
}
