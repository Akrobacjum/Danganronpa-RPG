import { tipPlacement, tipPlacementSelfCheck } from "../../../../../../scripts/tests-tips.mjs";
console.log("selfCheck:", tipPlacementSelfCheck());
// the tooltip key handed as stepper's 5th argument (label), not its 6th (tip)
console.log("label position:", tipPlacement('stepper("minus", go, off, false, tipText("K.a"), "")', "K.a", "despair.mjs"));
console.log("first position:", tipPlacement('stepper(tipText("K.a"), go, off)', "K.a", "despair.mjs"));
console.log("chip named other:", tipPlacement('chip(id, { actors, act, how: tipText("K.a") })', "K.a", "passages-tab.mjs"));
