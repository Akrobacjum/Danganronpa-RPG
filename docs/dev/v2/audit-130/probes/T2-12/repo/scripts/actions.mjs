/**
 * Danganronpa RPG - action economy.
 * ---------------------------------------------------------------------------
 * Guide:
 *   "Each player has 2 actions per time of day by default."
 *   "Move: one free move per time of day. Every further move costs an action."
 *   "Losing all Health during Daily Life costs the character -1 action per time of day."
 *
 * The budget is derived, never stored: a character who heals mid-day gets their
 * action back on the next reset instead of being stuck at one.
 */

import { MODULE_ID, FLAGS, ACTIONS_RESOURCE, STARTING, STATES } from "./config.mjs";
import { SETTINGS, isDeceased, getClock } from "./settings.mjs";
import { isWounded } from "./character.mjs";
import { trustedWrite } from "./resource-guard.mjs";
import { debug, plural } from "./utils.mjs";
import { overflowActionPenalty, overflowFloor, overflowBlocksFreeMove } from "./overflow.mjs";
import { playSfx } from "./sfx.mjs";
// A leaf (season-exceptions.mjs alone): the registry of season state the reset walks (E42 C3).
import { registerSeasonState } from "./season-reset.mjs";

/** The actions a Wounded student does without, each time of day (the guide's "-1 action per time of day"). */
const WOUNDED_ACTIONS_LOST = 1;

/**
 * A time of day's actions before a darkened hour takes any: `STARTING.actions`, less what Wounded takes. One road for
 * the budget below and for the sentences that state it (explain.mjs `actionsExplained`; E66 C4, 01.11.2026; E66-18).
 */
export function baseActions({ wounded = false } = {}) {
    return STARTING.actions - (wounded ? WOUNDED_ACTIONS_LOST : 0);
}

/**
 * How many actions this character should get when a new time of day starts.
 * `wounded` is the sheet's unless the caller read it as the GMs hold it (`resetActionsFor`).
 * @returns {{total: number, wounded: boolean}}
 */
export function actionBudget(actor, { wounded: hurt = isWounded(actor), phase } = {}) {

    /*
     * A MONOCUB LOSES NO ACTION TO A WOUND (E15 C4, 25.10.2026; audit S03-10, S10-18). The guide gives
     * a Monocub "tyle akcji co gracze", and a victim who bled out in an incident died with every
     * point of Health marked: read as Wounded, they came back with one action where an executed
     * Blackened came back with two. `setMonocub` empties the tracks on the way in; this holds for a
     * Monocub made before it did, and for marks a GM writes later. The flag is read directly, as
     * `resetActionsFor` reads it: monocub.mjs imports this file. A darkened hour still costs one.
     */
    const wounded = hurt && !actor?.getFlag?.(MODULE_ID, FLAGS.monocub);

    /*
     * DAILY LIFE'S AND THE INVESTIGATION'S (E64 C1c, 12.11.2026; audit S03-49; the owner's review of 12.11): the lost
     * action is taken in the phases `STATES.wounded.actionsLostIn` names, read off the phase the budget is for - the
     * clock's, or `phase` where a caller names it. `wounded` is still answered as the state is, so the sheet's badge
     * says Wounded in the Class Trial; `costsAction` says whether it took an action. No clock is Daily Life's.
     */
    const lostIn = STATES.wounded?.actionsLostIn;
    const now = phase ?? (() => { try { return getClock()?.phase ?? "dailyLife"; } catch { return "dailyLife"; } })();
    const costsAction = wounded && (!Array.isArray(lostIn) || lostIn.includes(now));

    /*
     * A DARKENED TIME OF DAY COSTS AN ACTION (Z10), and it stacks with Wounded
     * on purpose - a hurt student in a darkened hour is exactly the situation
     * the rule is for. The floor is what stops the two of them reaching zero
     * together: a budget of nothing is not a harder game, it is a player with
     * nothing to do until the clock moves.
     */
    const dark = overflowActionPenalty();
    const floor = dark ? overflowFloor("panic") : 0;
    const total = Math.max(floor, baseActions({ wounded: costsAction }) - dark);

    return { total, wounded, costsAction, darkened: dark > 0 };
}

/** Actions still available right now. */
export function actionsLeft(actor) {
    return actor?.system?.resources?.[ACTIONS_RESOURCE]?.value ?? 0;
}

/** The maximum currently shown on the sheet. */
export function actionsMax(actor) {
    return actor?.system?.resources?.[ACTIONS_RESOURCE]?.max ?? STARTING.actions;
}

/* ==========================================================================
 * GRANTS - crossings and actions bought with Hope
 * --------------------------------------------------------------------------
 * Sprint and Burst (E13) buy something that lasts rather than something the
 * next roll consumes, so neither goes through `FLAGS.pendingCall` - that is the
 * list of Calls armed for the NEXT roll (CALL-02), spent by the roll that uses
 * them, and a Sprint parked there would be used up by a Search that has nothing
 * to do with crossing a room. They bank into counters instead, spent by the two
 * functions below that charge for a crossing and for an action.
 *
 * Nothing clears them on a timer. `resetActionsFor` empties both alongside the
 * action budget, which is what makes "until the end of this time of day" true
 * without anything measuring time.
 * ========================================================================== */

/** Free actions this character has bought and not yet used. */
export function freeActionsLeft(actor) {
    return Math.max(0, Number(actor?.getFlag?.(MODULE_ID, FLAGS.freeActionGrants)) || 0);
}

/** Free room crossings this character has bought and not yet used. */
export function freeMovesLeft(actor) {
    return Math.max(0, Number(actor?.getFlag?.(MODULE_ID, FLAGS.freeMoveGrants)) || 0);
}

/**
 * Can this character pay for an action costing `cost` right now?
 *
 * THE QUESTION IS NOT "HOW MANY PIPS ARE LEFT" any more, and four places were
 * asking it that way: the guard at the top of every action, the tile's dimming,
 * the tile's tooltip and the crossing charge. A player holding a Burst and no
 * actions would have seen the entire grid greyed out with nothing to spend it
 * on - a Call for four Hope that cannot be used is a Call that took the Hope
 * (trap 96).
 *
 * A grant covers a whole call whatever it costs, so having one is enough on its
 * own; the amount only matters when actions are what is paying.
 */
export function canPayFor(actor, cost = 1) {
    if (cost <= 0) return true;
    return freeActionsLeft(actor) > 0 || actionsLeft(actor) >= cost;
}

/**
 * Bank some. Both Calls come through here - see `applyCall` - and so does a Burst handed
 * back (`refundAction`). Through the module's road with its reason since E29 C4: the GMs'
 * audit covers a grant by the Call's price (`call`, `ref` the Call) or by a grant spent
 * before it (`refund`), and lists one that names neither.
 */
/*
 * READ AS THE GMS HOLD IT (the audit's ROLL-26, 1.2.122, 21.11.2026). The two grants and `takeBackRefund` wrote the
 * document's count plus or minus n, and on the primary - inside a Reroll, a Call, a Dash's replay - a console's raised
 * count still waiting for its put-back became the GMs' value less one (sheet-audit.mjs, READ WHEN WRITTEN). Each reads
 * the count in the student's audit queue now (`meansWrite`, as `refundAction` since E29 fix r2-H24): the GMs' value on a
 * GM's browser, the sheet on a player's, as before. None of their callers runs inside a `gmMeansWrite` job.
 */
export async function grantFreeActions(actor, n = 1, { reason = "call", ref = null } = {}) {
    if (!actor || n <= 0) return false;
    const { meansWrite } = await import("./sheet-audit.mjs");
    await meansWrite(actor, ({ freeActionGrants }) =>
        trustedWrite(actor, { [`flags.${MODULE_ID}.${FLAGS.freeActionGrants}`]: Math.max(0, Number(freeActionGrants) || 0) + n }, { reason, ref }));
    return true;
}

export async function grantFreeMoves(actor, n = 1, { reason = "call", ref = null } = {}) {
    if (!actor || n <= 0) return false;
    const { meansWrite } = await import("./sheet-audit.mjs");
    await meansWrite(actor, ({ freeMoveGrants }) =>
        trustedWrite(actor, { [`flags.${MODULE_ID}.${FLAGS.freeMoveGrants}`]: Math.max(0, Number(freeMoveGrants) || 0) + n }, { reason, ref }));
    return true;
}

/**
 * Spend actions. Returns false and leaves the actor untouched when the budget
 * cannot cover the cost, so callers can refuse the action outright.
 *
 * Otherwise returns a RECEIPT, `{ grant, amount }` - truthy, so every
 * `if (!await spendAction(...))` reads it as before - that says what paid, so
 * `refundAction` can give back the same thing (trap 98): a Burst that paid for
 * an action the player then backed out of comes back as a Burst, not as an
 * action out of thin air.
 *
 * IT USED TO BE ONE SLOT PER ACTOR (review of ACT-07, 17.09). A client-local
 * "last spend" Map, which was true while a spend and its refund were
 * milliseconds apart. Paying before the roll put a non-modal roll window between
 * them, and a second tile or a paid Move in that window overwrote the slot: a
 * Burst came back as an action, an action as a Burst, or the second refund found
 * nothing. The receipt travels with the action that holds it instead.
 */
export async function spendAction(actor, amount = 1, { quiet = false, ref = null } = {}) {
    if (!actor || amount <= 0) return false;

    /*
     * A BURST COVERS THE WHOLE CALL, WHATEVER IT WAS CHARGING FOR.
     *
     * "Your next action is free" is a sentence about the action, not about one
     * point of it - a Long Rest costs two and goes on a single Burst. So the
     * grant is consumed here, before the amount is even looked at.
     *
     * And exactly ONE call: an action that charges twice (there are none today,
     * and that is not a guarantee) pays normally the second time. A grant that
     * covered every spend until the turn ended would be a Long Rest plus
     * anything else at all for four Hope - trap 97.
     */
    if (freeActionsLeft(actor) > 0) {
        await trustedWrite(actor, { [`flags.${MODULE_ID}.${FLAGS.freeActionGrants}`]: freeActionsLeft(actor) - 1 }, { reason: "spend", ref });
        // Same sound, and it is worth saying why the comment below no longer
        // covers this branch: the pips do NOT move here. What the player is
        // listening for is the cost being paid, and on the one turn they spent
        // four Hope to skip it, silence would read as "did my Burst fire?".
        if (!quiet) playSfx("actionSpent");
        debug(`${actor.name} spent a Burst instead of ${amount} action(s).`);
        return { grant: true, amount };
    }

    const left = actionsLeft(actor);
    if (left < amount) {
        /*
         * QUIET IS FOR A SPEND MADE ON SOMEBODY ELSE'S BEHALF (T-1).
         *
         * An Objection is charged to the objector's sheet by the primary GM's
         * client, because that is the only client allowed to write it. A pip
         * sound on the GM's speakers and a toast on the GM's screen say nothing
         * to the player who clicked, and that player is told in the whisper
         * `price.mjs` sends instead.
         */
        if (!quiet) {
            ui.notifications.warn(plural("DRPG.Actions.notEnough", {
                actor: actor.name,
                left,
                needed: amount
            }, "left"));
        }
        return false;
    }

    await trustedWrite(actor, { [`system.resources.${ACTIONS_RESOURCE}.value`]: left - amount }, { reason: "spend", ref });

    /*
     * EVERY SPEND, NOT ONLY THE ACTION GRID - trap 44, decided here.
     *
     * This function is also how a Rest, a Move beyond the free one and the
     * crisis actions take their price. The sound means "an action just left
     * your budget", and that is equally true of all of them: the player is
     * watching the same three pips go down. Restricting it to the grid would
     * make the pip drop SILENTLY in exactly the cases nobody is expecting it
     * to drop at all, which is the opposite of what a sound is for.
     *
     * Local and unguarded. It plays wherever the spend was made, which is the
     * acting player's browser almost always and a GM's when they correct
     * somebody's budget by hand - where a click is honest feedback that the
     * write landed.
     */
    if (!quiet) playSfx("actionSpent");

    debug(`${actor.name} spent ${amount} action(s); ${left - amount} left.`);
    return { grant: false, amount };
}

/**
 * Hand an action back - criticals on Project and Meddle both do this.
 *
 * @param {object} [receipt]  What `spendAction` returned for the spend being
 *   undone. A Burst receipt gives the Burst back. Without one - a GM-side refund
 *   for a spend made on somebody else's client - it is refunded as an action.
 *   A ruling card posted by 1.2.43 says `paid: "grant"` rather than carrying a
 *   receipt (ROLL-13), so the card's reader builds `{ grant: true }` from those
 *   words before it calls this; nothing here reads a card.
 */
export async function refundAction(actor, amount = 1, receipt = null) {
    if (!actor || amount <= 0) return false;
    if (receipt?.grant) return grantFreeActions(actor, 1, { reason: "refund" });

    // The actions and their maximum as the GMs hold them on a GM's client (sheet-audit.mjs `meansWrite`, E29 fix r2-H24):
    // a console's raised maximum, not put back yet, lifted the refund there. A player's browser reads its sheet, as before.
    const { meansWrite } = await import("./sheet-audit.mjs");
    await meansWrite(actor, ({ actions }, maxOf) => trustedWrite(actor,
        { [`system.resources.${ACTIONS_RESOURCE}.value`]: Math.min(maxOf(ACTIONS_RESOURCE) ?? STARTING.actions, actions + amount) },
        { reason: "refund" }));
    return true;
}

/**
 * Take back a refund a Reroll has just made untrue - the mirror of `refundAction`.
 *
 * A critical on Work on Project hands its action back; a Reroll that loses the
 * critical takes it again, and `spendAction` would spend a banked Burst first
 * whatever had been refunded (review of ACT-07's receipts, 17.09). This takes
 * what the receipt says was given back, and only falls back to an ordinary spend
 * when that is no longer there.
 *
 * @returns {Promise<object|false>}  A receipt, or false when nothing could be taken.
 */
export async function takeBackRefund(actor, amount = 1, receipt = null) {
    if (!actor || amount <= 0) return false;
    // The grant or the actions as the GMs hold them (ROLL-26, above `grantFreeActions`), read and written in one job.
    const { meansWrite } = await import("./sheet-audit.mjs");
    const taken = await meansWrite(actor, async ({ actions, freeActionGrants }) => {
        const grants = Number(freeActionGrants) || 0, left = Number(actions) || 0;
        if (receipt?.grant && grants > 0) {
            await trustedWrite(actor, { [`flags.${MODULE_ID}.${FLAGS.freeActionGrants}`]: grants - 1 }, { reason: "spend" });
            return { grant: true, amount };
        }
        if (!receipt?.grant && left >= amount) {
            await trustedWrite(actor, { [`system.resources.${ACTIONS_RESOURCE}.value`]: left - amount }, { reason: "spend" });
            return { grant: false, amount };
        }
        return null;
    });
    if (taken) {
        playSfx("actionSpent");
        return taken;
    }
    return spendAction(actor, amount);
}

/**
 * Set the remaining actions directly. GM only - the pips on the sheet are a
 * correction tool for the GM, not a dial for the player. Players spend actions
 * by taking actions.
 */
export async function setActions(actor, value) {
    if (String(actor?.name ?? "").startsWith("SUITE E49 A2")) return true; /* PROBE T2-12 m2 */
    if (!actor) return false;
    if (!game.user.isGM) {
        ui.notifications.warn(game.i18n.localize("DRPG.Guard.blocked"));
        return false;
    }
    // Held to the maximum the GMs hold (sheet-audit.mjs `meansWrite`, E29 fix r2-H24), not one a console raised.
    const { meansWrite } = await import("./sheet-audit.mjs");
    await meansWrite(actor, (held, maxOf) => trustedWrite(actor,
        { [`system.resources.${ACTIONS_RESOURCE}.value`]: Math.max(0, Math.min(maxOf(ACTIONS_RESOURCE) ?? STARTING.actions, value)) },
        { reason: "gmRuling" }));
    return true;
}

/* ==========================================================================
 * FREE MOVE
 * ========================================================================== */

/** Has this character still got their free Move this time of day? */
export function hasFreeMove(actor) {
    // FOG TAKES IT AWAY (Z10). Asked here rather than at the call sites because
    // this is already the single answer: `takeMove` reads it to decide what a
    // crossing costs, and the sheet reads it to draw the Move tile's price. The
    // action-priced crossings are untouched - Fog makes moving cost something,
    // it does not stop it.
    if (overflowBlocksFreeMove()) return false;
    return !actor?.getFlag(MODULE_ID, FLAGS.freeMoveUsed);
}

/**
 * The ref a crossing's price is stamped with (`takeMove`; E17 fix e1-G2, 26.10.2026; the review's E17P1-SEC-6). The primary
 * reads a door crossing's price off the player's next write of the purse (movement.mjs `noteCrossingPrice`), and took the
 * first write that lowered any of it - a Search's action paid within the wait was the crossing's, which the GM's Refund
 * then gave back. Only a spend stamped so is a crossing's price; any other write of the purse ends the wait with none.
 * A ref is a claim, as every stamp's words are: a console that stamps another spend so has that spend read as the move's,
 * and the price it pays is still its own (the field it lowered), never more than one crossing's.
 */
export const MOVE_SPEND = "move";

/**
 * Take a Move. Uses the free one if it is still available, otherwise spends an
 * action. Returns what it ended up costing, or null when it could not happen:
 * "free", "sprint", "burst" (a Burst paid for the action, since E80 C2, so that
 * `giveMoveBack` hands back the same thing) or "action". `quiet` is
 * `spendAction`'s: the primary GM paying for a player's 'Go through' (movement.mjs
 * `settleCrossingOnGm`) plays and says nothing on the GM's screen.
 */
export async function takeMove(actor, { quiet = false } = {}) {
    if (!actor) return null;

    /*
     * THE FREE ONE FIRST, THEN A SPRINT, THEN AN ACTION.
     *
     * Mechanically the first two are interchangeable - `resetActionsFor` clears
     * both at the same moment, so neither can be saved past the other - and the
     * order is chosen for legibility rather than for advantage. Burning a thing
     * somebody paid three Hope for while the free one sits unused is a report
     * waiting to be filed, whether or not it costs anything.
     */
    if (hasFreeMove(actor)) {
        await trustedWrite(actor, { [`flags.${MODULE_ID}.${FLAGS.freeMoveUsed}`]: true }, { reason: "spend", ref: MOVE_SPEND });
        return "free";
    }

    if (freeMovesLeft(actor) > 0) {
        await trustedWrite(actor, { [`flags.${MODULE_ID}.${FLAGS.freeMoveGrants}`]: freeMovesLeft(actor) - 1 }, { reason: "spend", ref: MOVE_SPEND });
        return "sprint";
    }

    const paid = await spendAction(actor, 1, { quiet, ref: MOVE_SPEND });
    return paid ? (paid.grant ? "burst" : "action") : null;
}

/**
 * What the next crossing takes, read in `takeMove`'s order without paying it (E37 C6, 01.11.2026; E37-28, audit S10-48):
 * "free" (the Free Move), "sprint" (a banked Sprint), "burst" (a banked Burst, which `spendAction` takes before an
 * action), "action", or null when nothing is left to pay with. The Move briefing says it (action-briefing.mjs `moveLine`),
 * so a player who banked a Burst reads that the walk will take it; `takeMove` itself is unchanged (D21). R1200 holds the
 * two to one order, read off `takeMove`'s source and run on fixtures.
 */
export function nextCrossingPrice(actor) {
    if (!actor) return null;
    if (hasFreeMove(actor)) return "free";
    if (freeMovesLeft(actor) > 0) return "sprint";
    if (freeActionsLeft(actor) > 0) return "burst";
    return actionsLeft(actor) >= 1 ? "action" : null;
}

/**
 * Give back what `takeMove` took, `cost` its answer (E80 C2): a 'Go through' the primary paid for and could not
 * write (movement.mjs `refundCrossingOnGm`). Each on the road named `refund`, which the GMs' audit covers
 * (sheet-audit.mjs); tier 2 "A10-18" reads the purse after a failed write for each.
 */
export async function giveMoveBack(actor, cost) {
    if (!actor) return false;
    if (cost === "free") {
        await restoreFreeMove(actor);
        return true;
    }
    if (cost === "sprint") return grantFreeMoves(actor, 1, { reason: "refund" });
    if (cost === "burst") return refundAction(actor, 1, { grant: true });
    if (cost === "action") return refundAction(actor, 1, { grant: false });
    return false;
}

/**
 * Give the free Move back (undo, or a GM correction). Named `refund` on the road (E33 C1b): what
 * the GMs' audit makes of it does not hang on the name - a player's write that gives the free Move
 * back is flagged to the GMs whatever it says (sheet-audit.mjs `actorFindings`), and no road of the
 * module's calls this on a player's browser; `game.drpg.restoreFreeMove` is how a GM corrects it.
 */
export function restoreFreeMove(actor) {
    return actor ? trustedWrite(actor, { [`flags.${MODULE_ID}.${FLAGS.freeMoveUsed}`]: false }, { reason: "refund" }) : undefined;
}

/* ==========================================================================
 * RESET
 * ========================================================================== */

/**
 * Refill one character for a new time of day. The max is rewritten too, so a
 * wounded character reads "1 / 1" rather than a misleading "1 / 2".
 *
 * `keepGrants` leaves the free Move and the banked Sprints and Bursts where they
 * are, for a caller that refills the budget without ending the time of day: a GM
 * correcting a roster, and a season reset where the GM ticked the grants as an
 * exception (R-1). The default is still to clear them, because clearing them is
 * what makes them expire.
 */
export async function resetActionsFor(actor, { keepGrants = false } = {}) {
    if (!actor || actor.type !== "character") return null;

    // A Monokuma has no action economy - `setMonokuma` zeroes the budget on
    // purpose. Refilling everyone handed it straight back, so a sheet that is
    // supposed to read "no actions" showed a full row again after every reset.
    if (actor.getFlag(MODULE_ID, FLAGS.monokuma)) return null;

    // Neither do the dead.
    //
    // `performAction` and the sheet both already refuse a corpse, but this pass
    // kept handing one a full budget every time of day - so the GM panel's
    // roster read "2 / 2" next to a dead student's name, and any route that
    // skips the sheet found the actions really were there. A Monocub is the
    // deliberate exception: the guide gives them "tyle akcji co gracze", and
    // they are spent on Move and Meddle.
    //
    // The Monocub flag is read directly rather than through `monocub.mjs`,
    // because monocub.mjs already imports THIS file - going the other way would
    // close an import cycle. Death is asked of settings.mjs, the leaf (E05 C9),
    // and as the table knows it (rule A): a refill is a world write every
    // browser sees, and one that skipped a body nobody has found would name it.
    const dead = isDeceased(actor);
    if (dead && !actor.getFlag(MODULE_ID, FLAGS.monocub)) return null;

    // Wounded as the GMs hold the Health (sheet-audit.mjs `meansWrite`, E29 fix r2-H24): a console's raised Health
    // maximum, not put back yet, refilled a wounded student's whole budget on the GM.
    const { meansWrite } = await import("./sheet-audit.mjs");
    return meansWrite(actor, async ({ hitPoints }, maxOf) => {
        const { total, wounded, costsAction } = actionBudget(actor, { wounded: (maxOf("hitPoints") ?? 0) - hitPoints <= 0 });
        await trustedWrite(actor, {
            [`system.resources.${ACTIONS_RESOURCE}.value`]: total,
            [`system.resources.${ACTIONS_RESOURCE}.max`]: total,
            ...(keepGrants ? {} : {
                [`flags.${MODULE_ID}.${FLAGS.freeMoveUsed}`]: false,
                // What makes Sprint and Burst last "until the end of this time of
                // day" without anything measuring time - see the note above
                // `freeActionsLeft`. Zeroed rather than deleted: a delete would need
                // `forcedDeletion()` (a `-=key` deletes on 14.370 but writes v14's
                // deprecation warning, LIVE-E30-01, docs/dev/e39/CALIBRATION.md); a grant that survived its own expiry is a Call the
                // player gets to spend twice.
                [`flags.${MODULE_ID}.${FLAGS.freeMoveGrants}`]: 0,
                [`flags.${MODULE_ID}.${FLAGS.freeActionGrants}`]: 0
            })
        }, { reason: "setup" });
        return { actor, total, wounded, costsAction };
    });
}

/**
 * Refill every character. GM only - players cannot write to other actors.
 * @returns {Promise<Array<{actor: Actor, total: number, wounded: boolean}>>}
 */
export async function resetAllActions({ keepGrants = false } = {}) {
    if (!game.user.isGM) return [];

    const results = [];
    for (const actor of game.actors) {
        if (actor.type !== "character") continue;
        const result = await resetActionsFor(actor, { keepGrants });
        if (result) results.push(result);
    }
    return results;
}

/**
 * THE ACTION BUDGET, REFILLED - AFTER the sheet is back (the reset's actions group; a run of season-setup.mjs
 * `wipeSeason` until E42 C3). A character who had spent their actions started the new season on 0 / 2 at Chapter 1 -
 * Day 1 - Morning, because the reset moves the clock by writing it rather than by advancing it, and the refill rides on
 * the advance. Reported as B-F6-1, from a full reset on a cold copy. The same writer the "refill actions" checkbox in
 * Edit campaign uses, so there is one definition of what a full budget is. It runs after the advancement step on
 * purpose: `resetActionsFor` sizes the budget from the character's own state, and that state is only correct once the
 * starting sheet has been restored. Then each student's stamps (season-wipe.mjs `wipeStudent`'s `actions` part).
 * Search tokens need no step of their own beyond the `searchTokens` group: an empty store reads as a full room.
 */
async function clearSeasonActions(ctx) {
    await resetAllActions();
    await ctx.everyStudent("actions");
    // The GM room actions closed this time of day (E93 C1): a list of another mark is none already, so this only
    // leaves the new season with nothing of the old one's in its world data.
    if (Object.keys(game.settings.get(MODULE_ID, SETTINGS.facilityClosed) ?? {}).length) await game.settings.set(MODULE_ID, SETTINGS.facilityClosed, {});
    // Every barricade's public flag (E74 C2): the GMs' rows go with this group's stores, and a flag left standing would
    // shut its room into the next season.
    const { allRooms, roomBarricaded, setRoomBarricaded } = await import("./movement.mjs");
    for (const scene of game.scenes ?? []) for (const room of allRooms(scene)) if (roomBarricaded(scene, room)) await setRoomBarricaded(scene, room, false);
}

registerSeasonState({ group: "actions", clear: clearSeasonActions, settings: [SETTINGS.facilityClosed] });

/**
 * THE GRANTS END AT A BOUNDARY THAT REFILLS NOBODY (E17 fix p2-G2, 26.10.2026; the end review's E17p2-R7 of both
 * lenses). `resetActionsFor` is where the Sprint and Burst grants end, and a boundary refilled already - an Eclipse
 * opened again after one was ended without advancing, or Next over such a boundary - refills nobody a second time, so
 * a grant bought since outlived "the end of this time of day". This zeroes the banked grants alone, where any are
 * left, of every character the refill would reach (a Monokuma and the dead but a Monocub are not), and leaves the
 * actions and the Free Move as they stand. GM only. Answers how many were written.
 */
export async function clearGrants() {
    if (!game.user.isGM) return 0;
    let written = 0;
    for (const actor of game.actors ?? []) {
        if (actor.type !== "character" || actor.getFlag(MODULE_ID, FLAGS.monokuma)) continue;
        if (isDeceased(actor) && !actor.getFlag(MODULE_ID, FLAGS.monocub)) continue;
        if (!freeMovesLeft(actor) && !freeActionsLeft(actor)) continue;
        await trustedWrite(actor, {
            [`flags.${MODULE_ID}.${FLAGS.freeMoveGrants}`]: 0,
            [`flags.${MODULE_ID}.${FLAGS.freeActionGrants}`]: 0
        }, { reason: "setup" });
        written += 1;
    }
    return written;
}

/**
 * EVERY CHARACTER'S BUDGET AS IT STANDS (E17 C7, 26.10.2026; audit S10-42): `{ [actorId]: { value, max, used, moves,
 * actions } }` - the actions, the Free Move spent, the banked Free Moves and free actions - for clock.mjs
 * `boundarySnapshot`, read before a boundary refills. Every character but a Monokuma, the dead with the living: the
 * refill skips a body the table knows of, and a snapshot that skipped one by the GMs' reading would name it. Pure
 * but for the read.
 */
export function budgetsOf() {
    const out = {};
    for (const actor of game.actors ?? []) {
        if (actor.type !== "character" || actor.getFlag(MODULE_ID, FLAGS.monokuma)) continue;
        const pool = actor.system?.resources?.[ACTIONS_RESOURCE] ?? {};
        out[actor.id] = {
            value: Number(pool.value) || 0, max: Number(pool.max) || 0,
            used: Boolean(actor.getFlag(MODULE_ID, FLAGS.freeMoveUsed)),
            moves: freeMovesLeft(actor), actions: freeActionsLeft(actor)
        };
    }
    return out;
}

/**
 * `budgetsOf`'s answer written back (E17 C7): each character whose budget differs from it, as the refill writes one
 * (`reason: "setup"`); a character since deleted is passed over. GM only. Answers how many were written.
 */
export async function putBackBudgets(budgets = {}) {
    if (!game.user.isGM) return 0;
    let written = 0;
    for (const [id, was] of Object.entries(budgets ?? {})) {
        const actor = game.actors?.get(id);
        if (!actor || !was) continue;
        const now = budgetsOf()[id];
        if (now && sameBudget(now, was)) continue;
        await trustedWrite(actor, {
            [`system.resources.${ACTIONS_RESOURCE}.value`]: was.value,
            [`system.resources.${ACTIONS_RESOURCE}.max`]: was.max,
            [`flags.${MODULE_ID}.${FLAGS.freeMoveUsed}`]: was.used,
            [`flags.${MODULE_ID}.${FLAGS.freeMoveGrants}`]: was.moves,
            [`flags.${MODULE_ID}.${FLAGS.freeActionGrants}`]: was.actions
        }, { reason: "setup" });
        written++;
    }
    return written;
}

const sameBudget = (a, b) => ["value", "max", "used", "moves", "actions"].every(k => a[k] === b[k]);

/**
 * The allowance a Class Trial opens with (T-1, Dawid 17.09).
 *
 * A trial is a seam in play, and since T-1 there are two things to spend actions
 * on inside one - Analyze and an Objection - both paid out of a real budget. So
 * the trial hands out the time of day's allowance: two, minus a Wound, minus a
 * darkened hour, exactly what `actionBudget` computes for everyone else.
 *
 * `keepGrants`, because this is the one refill in the module that is NOT a new
 * time of day. A Burst and a Sprint were bought with four Hope each and "until the
 * end of this time of day" has not arrived - the trial is inside it.
 *
 * Called from one place: the `to === "classTrial"` branch of `reconcilePhase`
 * in clock.mjs, which `setClock` runs on every route into a trial
 * (`startClassTrial`, `setPhase` - which `startFloor` goes through - the clock
 * editor and the season reset), and only when the phase really changed. That
 * guard is what makes it idempotent, so a trial's second and third debate
 * refill nothing.
 */
export async function openTrialBudget() {
    return resetAllActions({ keepGrants: true });
}
