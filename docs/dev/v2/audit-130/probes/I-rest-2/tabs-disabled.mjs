// Probe I-rest-2: wireKitTabs re-enables a footer button the footer spec drew disabled.
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../../../../audit/harness/package.json", import.meta.url));
const { JSDOM } = require("jsdom");
const dom = new JSDOM("<!doctype html><body></body>");
for (const k of ["window", "document", "Node", "Element", "HTMLElement", "CustomEvent", "Event", "MutationObserver", "getComputedStyle"]) globalThis[k] = dom.window[k] ?? dom.window;
globalThis.window = dom.window;
globalThis.Hooks = { on() {}, once() {}, callAll() {}, call() {} };
globalThis.game = { i18n: { localize: k => k, format: k => k }, settings: { get() {} }, user: {} };
globalThis.foundry = { utils: { escapeHTML: s => String(s) } };
const kit = await import("../../../../../../scripts/ui-kit.mjs");
const footer = kit.footerMarkup({ primary: { action: "go", label: "Go", disabled: true }, close: "close" });
document.body.innerHTML = `<div id="w">${kit.kitTabBar([{ key: "a", label: "A" }, { key: "b", label: "B" }])}${footer}</div>`;
const root = document.getElementById("w");
const go = () => root.querySelector('button[data-action="go"]');
console.log("drawn disabled:", go().disabled);
kit.wireKitTabs(root, { buttons: { a: ["go"], b: [] }, always: ["close"], fit: false });
console.log("after wiring, tab a shown:", "disabled =", go().disabled);
