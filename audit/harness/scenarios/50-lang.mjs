/**
 * 1.2.43: the module's own "Language" setting, on all four clients.
 * Switch each browser to Polish, apply the file the way `i18nInit` does, and
 * check: the strings, the config.mjs prose, the glossary, the plural forms,
 * the HUD after a re-render, and that no key the code asks for went missing.
 */
export const layers = ["ci"];

const MOD = "danganronpa-rpg";

export async function run({ gm, p1, p2, p3, check, settle, repoUrl: REPO }) {
    const all = [gm, p1, p2, p3];

    // ---- 0. English baseline -------------------------------------------------------------
    const en = await gm.eval(`const C = await import("${REPO}/scripts/config.mjs"); return { hint: C.ACTIONS.search.hint, tod: C.TIME_OF_DAY_LABELS.noon, lang: game.settings.get("${MOD}", "language") };`);
    // Keys the harness cannot serve in any language (system and core strings the mock never loads).
    const baseline = {};
    for (const c of all) baseline[c.who] = new Set(await c.eval(`return [...globalThis.__missingI18n];`));
    check("gm: the setting defaults to English", en.lang === "en", JSON.stringify(en));

    // ---- 1. switch every client to Polish, apply the file ---------------------------------
    for (const c of all) {
        const r = await c.eval(`
            await game.settings.set("${MOD}", "language", "pl");
            const I = await import("${REPO}/scripts/i18n.mjs");
            const applied = await I.applyModuleLanguage();
            const C = await import("${REPO}/scripts/config.mjs");
            const U = await import("${REPO}/scripts/utils.mjs");
            return {
                applied, lang: I.moduleLanguage(),
                summary: game.i18n.format("DRPG.Clock.summary", { chapter: 1, day: 2, session: 3, time: C.TIME_OF_DAY_LABELS.noon }),
                hint: C.ACTIONS.search.hint, label: C.ACTIONS.search.label, tod: C.TIME_OF_DAY_LABELS.noon,
                phase: C.PHASES.dailyLife.label, stat: C.TRAITS.eye.label,
                p1: U.plural("DRPG.Chapter.doneKeys", { n: 1 }), p2: U.plural("DRPG.Chapter.doneKeys", { n: 2 }),
                p5: U.plural("DRPG.Chapter.doneKeys", { n: 5 }), p22: U.plural("DRPG.Chapter.doneKeys", { n: 22 }),
                dh: game.i18n.localize("DAGGERHEART.GENERAL.fear") };`, { timeout: 30000 });
        check(`${c.who}: the Polish file applied`, r.applied === true && r.lang === "pl", JSON.stringify(r));
        check(`${c.who}: a plain string is Polish`, /Rozdział 1 · Dzień 2 · Sesja 3 · Południe/.test(r.summary), r.summary);
        check(`${c.who}: config.mjs prose was swapped in place`, r.hint !== en.hint && /Przeszukaj/.test(r.hint), r.hint);
        check(`${c.who}: the glossary stays English`, r.label === "Search" && r.phase === "Daily Life" && r.stat === "Eye", JSON.stringify([r.label, r.phase, r.stat]));
        check(`${c.who}: the time of day is Polish`, r.tod === "Południe", r.tod);
        // The Polish inflects Key Remnant in the plural (glossary remnant, DB4; the owner, 12.11.2026): few "Key Remnanty",
        // many "Key Remnantów" - the English "Key Remnants" stood here until E71 line C (14.11.2026).
        check(`${c.who}: plural picks one/few/many`, r.p1.includes("1 Key Remnant.") && /2 Key Remnanty\./.test(r.p2) && /5 Key Remnantów\./.test(r.p5) && /22 Key Remnanty\./.test(r.p22), JSON.stringify([r.p1, r.p2, r.p5, r.p22]));
        check(`${c.who}: the system override (Fear -> Despair) survived the merge`, r.dh === "Despair", r.dh);
    }

    // ---- 2. every English key has a Polish twin; no key the code asks for is missing ------
    const cov = await gm.eval(`
        const U = foundry.utils;
        const flat = (o, p = "") => Object.entries(o ?? {}).flatMap(([k, v]) => typeof v === "object" && v !== null ? flat(v, p ? p + "." + k : k) : [p ? p + "." + k : k]);
        const en = U.expandObject(await (await fetch("modules/${MOD}/lang/en.json")).json());
        const pl = U.expandObject(await (await fetch("modules/${MOD}/lang/pl.json")).json());
        const enKeys = new Set(flat(en)), plKeys = new Set(flat(pl));
        const missing = [...enKeys].filter(k => !plKeys.has(k));
        const extra = [...plKeys].filter(k => !enKeys.has(k) && !/\\.(few|many)$/.test(k) && !k.startsWith("DRPG.Config."));
        return { en: enKeys.size, pl: plKeys.size, missing: missing.slice(0, 10), extra: extra.slice(0, 10) };`, { timeout: 30000 });
    check("gm: pl.json covers every en.json key", cov.missing.length === 0, JSON.stringify(cov));
    check("gm: pl.json carries no stray keys", cov.extra.length === 0, JSON.stringify(cov.extra));

    // ---- 3. a re-render: the HUD and the player strip speak Polish ------------------------
    await gm.eval(`await game.drpg.setClock({ chapter: 1, day: 2, session: 1, timeOfDay: "evening", phase: "dailyLife" }); return true;`, { timeout: 30000 });
    await settle(600);
    for (const c of all) {
        const seen = await c.eval(`
            game.drpg.renderHud?.();
            await new Promise(r => setTimeout(r, 300));
            return { hud: (document.querySelector("#drpg-hud")?.textContent ?? "").replace(/\\s+/g, " ").trim().slice(0, 300),
                     missing: [...globalThis.__missingI18n].filter(k => k.startsWith("DRPG.")) };`, { timeout: 20000 });
        seen.missing = seen.missing.filter(k => !baseline[c.who].has(k));
        check(`${c.who}: the HUD shows the Polish time of day`, /Wieczór/.test(seen.hud), seen.hud);
        check(`${c.who}: no i18n key went missing after the switch`, seen.missing.length === 0, JSON.stringify(seen.missing.slice(0, 10)));
    }

    // ---- 4. the GM panel opens with a Polish title and Polish content ----------------------
    const panel = await gm.eval(`
        globalThis.__dialogLog.length = 0;
        const P = await import("${REPO}/scripts/gm-panel.mjs");
        P.openGmPanel?.();
        await new Promise(r => setTimeout(r, 600));
        const d = globalThis.__dialogLog.find(d => /Panel GM-a/.test(d.title ?? "")) ?? globalThis.__dialogLog[0] ?? null;
        if (!d) return null;
        /* Its words, not the first 300 characters of its markup (1.2.128, S0-GMLIST): the roster stands first in the panel
           since then, and its table's markup filled what this check read, so the clock line's Polish fell past it. The
           shim's log keeps a window's words, markup out, to 1200 characters (shim.mjs \`contentWords\`), the panel's
           roster, name and clock line among them. */
        return { title: d.title, words: d.text ?? "", caption: game.i18n.localize("DRPG.Panel.rosterCaption") };`, { timeout: 30000 });
    check("gm: the panel opens with a Polish title", panel?.title === "Panel GM-a", JSON.stringify(panel));
    // The clock line's chapter and day (Rozdział, Dzień) and the roster's caption, each in Polish, read in the panel's words.
    // The caption is "Status graczy" since 1.2.131 (the owner, 15.12.2026: "napis zmienmy na player status").
    check("gm: the panel's body is Polish", !!panel && /Rozdział \d+ · Dzień \d+/.test(panel.words)
        && panel.caption === "Status graczy" && panel.words.includes(panel.caption), JSON.stringify(panel));

    // ---- 5. back to English on one client: the setting is per browser ----------------------
    const back = await p3.eval(`await game.settings.set("${MOD}", "language", "en"); const I = await import("${REPO}/scripts/i18n.mjs"); return { lang: I.moduleLanguage(), applied: await I.applyModuleLanguage() };`);
    check("p3: switching back is a no-op until reload (the setting says reload)", back.lang === "en" && back.applied === false, JSON.stringify(back));
    const others = await p1.eval(`return game.settings.get("${MOD}", "language");`);
    check("p1: another browser keeps its own choice", others === "pl", others);

    // ---- 6. the handbooks name the Class Trial's buttons by the labels the module draws -----
    // E10 C17 (10.10.2026): the handbooks' section on the trial (gm 15, player 12) was rewritten for E10's
    // vote, verdict and Level Up window, and the words it puts in bold are the buttons and titles a reader
    // looks for on screen. Each label is read from lang/ in both languages, cut at its first placeholder
    // ("Send another ballot ({n})" reads "Send another ballot"), and looked for after a "**" in the
    // handbook of the same language. R321 reads what the sentences say against the code; this reads the
    // names. 56 labels; at the commit before C17, 34 of them were missing.
    // E70 C6 (28.10.2026): the GM's bar (C1), Overrule's button and stamp (C2), the debate again (C3) and the
    // execution's card (C4) - 26 labels more, 82 in all; at a40405b7, before C6,
    // 18 of the 26 were missing, and +30 s and End this mode were found only inside the retired "+30 seconds" and
    // "End this mode now" (node, these readers on the files, 28.10.2026).
    // E21 fix G2 (07.11.2026; the end review's M1): the GM panel's Next line names its step since E22 C2b (11 buttons,
    // `nextGoKey`), Set the season up's two fix rows name their work, and the Eclipse's question, the round's
    // confirmation and its withdrawal answer Cancel since E21 C3a - 16 labels more, 114 in all; at dd87f9f7 the handbooks
    // still said "Do it", "Not yet", "Wait" and "Not now" for them.
    const LABELS = {
        gm: ["Floor.startTrial", "Floor.openDebate", "Floor.closeDebate", "Floor.newTrialTitle", "Floor.incidentKeep", "Murder.endMurder",
            "Vote.openTitle", "Vote.send", "Vote.remind", "Vote.sendAgain", "Vote.tally", "Vote.nobodyExecuted", "Vote.gotItRight",
            "Vote.gotItWrong", "Vote.verdictCardTitle", "Vote.finishVerdict", "Advance.queueTitle", "Advance.pickPlayer", "Advance.pickMe",
            "Advance.queueGive", "Advance.allPlayers", "Advance.takeBack", "Mastermind.verdictTitle", "Floor.endTrial",
            "Floor.bar.skip", "Floor.bar.minus", "Floor.bar.plus", "Floor.bar.overrule", "Floor.bar.endMode", "Floor.backToDebate", "Floor.repoint",
            "Floor.againSame", "Trial.overruledStamp", "Vote.executionCardTitle",
            "Panel.goMurderButton", "Panel.goAdvanceButton", "Panel.goChapterEndButton", "Panel.goTrialButton", "Panel.goInvestigationButton",
            "Panel.goStartInvestigationButton", "Panel.goAutopsyButton", "Panel.goBodyButton", "Panel.goSeasonChecklistButton",
            "Panel.goEclipseStartButton", "Panel.goEclipseEndButton", "Season.resourcesButton", "Season.cursorButton",
            "Hud.eclipseAskYes", "Ready.goAnyway", "Kit.cancel"],
        player: ["Vote.castConfirmed", "Vote.verdictCardTitle", "Trial.present", "Trial.objectionShort", "Floor.bar.overrule", "Trial.overruledStamp",
            "Vote.executionCardTitle"]
    };
    const named = await gm.eval(`
        const U = foundry.utils, LABELS = ${JSON.stringify(LABELS)};
        // The bar's -/+ carry their step since E66 C4 ("-{seconds} s"): read with the step the bar draws them at.
        const { TRIAL } = await import("${REPO}/scripts/config.mjs");
        const out = { read: 0, missing: [] };
        for (const lang of ["en", "pl"]) {
            const strings = U.expandObject(await (await fetch("modules/${MOD}/lang/" + lang + ".json")).json());
            for (const [book, keys] of Object.entries(LABELS)) {
                const res = await fetch("modules/${MOD}/docs/handbooks/" + book + "-handbook." + lang + ".md");
                const text = res.ok ? await res.text() : "";
                if (!text) { out.missing.push(book + "-handbook." + lang + ".md did not load"); continue; }
                for (const key of keys) {
                    const label = U.getProperty(strings, "DRPG." + key);
                    if (typeof label !== "string") { out.missing.push(lang + " has no DRPG." + key); continue; }
                    const words = label.replace("{seconds}", TRIAL.modes.gm.adjustSeconds).split("{")[0].replace(/[\\s(:]+$/, "");
                    out.read++;
                    if (!words || !text.includes("**" + words)) out.missing.push(book + "." + lang + " " + key + ": " + words);
                }
            }
        }
        return out;`, { timeout: 30000 });
    check("gm: the handbooks name the Class Trial's buttons, the Next line's, the season rows' and the closing answers by the labels the module draws, in English and in Polish",
        named.read === 114 && named.missing.length === 0, JSON.stringify(named));
}
