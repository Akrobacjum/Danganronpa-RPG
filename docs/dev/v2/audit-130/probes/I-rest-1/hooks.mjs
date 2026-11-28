// Replace transitions.mjs's imports with stubs.
const STUBS = {
  "settings.mjs": "export const getClock = () => globalThis.__clock;",
  "motion.mjs": "export const reducedMotion = () => false;",
  "perf-counters.mjs": "export const count = () => {};",
  "incident-store.mjs": "export const clockHiddenHere = () => false;",
  "sequence.mjs": "export const sequencesOn = () => true; export const holdEscape = () => {}; export const playDayStart = async () => {}; export const playDayEnd = async () => {}; export const playTrialExit = async () => {}; export const whenTrialExitEnds = async () => {};",
  "glass.mjs": "export const hintTurn = () => {}; export const skipTurn = () => {};",
  "sfx-play.mjs": "export const playSfx = () => {};",
};
export async function resolve(spec, ctx, next) {
  const base = spec.split("/").pop();
  if (ctx.parentURL?.endsWith("/scripts/transitions.mjs") && STUBS[base]) return { url: "stub:" + base, shortCircuit: true };
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (url.startsWith("stub:")) return { format: "module", source: STUBS[url.slice(5)], shortCircuit: true };
  return next(url, ctx);
}
