// T0-1: reads the same cuts R81, R86 and R59 read (comments stripped by a crude stripper) and prints the indexOf values.
import { readFileSync } from "node:fs";
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
const read = f => strip(readFileSync(new URL(`../../../../../../scripts/${f}`, import.meta.url), "utf8"));
const cut = (t, m, u) => { const a = t.indexOf(m); const e = u ? t.indexOf(u, a + m.length) : t.length; return a < 0 ? null : t.slice(a, e < 0 ? t.length : e); };
const despair = read("despair.mjs");
const spend = cut(despair, "export async function spendDespairCall", "export function renderDespairBar");
console.log("R81 spend cut length", spend?.length, "| indexOf charge", spend?.indexOf("adjustDespair(userId, -call.cost)"), "| indexOf if (!post)", spend?.indexOf("if (!post)"));
const rolls = read("action-rolls.mjs");
const perform = cut(rolls, "export async function performAction", "\n}\n");
console.log("R86 gate", perform.indexOf("MONOCUB.dispatchable"), "| inFight && actionKey", perform.indexOf("inFight && actionKey"), "| crisis road", perform.indexOf('road === "crisis"'));
const mu = read("murder-ui.mjs");
const dialog = cut(mu, "export async function openMurderDialog", "\n}\n");
console.log("R59 murderState()", dialog.indexOf("murderState()"), "| isEclipse(", dialog.indexOf("isEclipse("));
