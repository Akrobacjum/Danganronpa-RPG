// TX-2 probe: rasterOf reads a run closed by h-N with N != its width as a whole rectangle (the path draws a trapezoid).
import { rasterOf } from "../../../../../../scripts/tests-glyphs.mjs";
const svg = w => encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 4' shape-rendering='crispEdges'><path fill='#000' d='${w}'/></svg>`);
console.log("h-3 (closed):  ", JSON.stringify(rasterOf(svg("M0 0h3v1h-3z"))));
console.log("h-1 (open run):", JSON.stringify(rasterOf(svg("M0 0h3v1h-1z"))));
console.log("H2 (wrong back):", JSON.stringify(rasterOf(svg("M0 0h3v1H2z"))));
