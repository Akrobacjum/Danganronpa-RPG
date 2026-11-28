// I-rest-3: the smallest square pane (4 corners) fitAffine still fits as a real affine map, by where it stands
import { fitAffine } from "../../../../../../scripts/glass-geometry.mjs";
for (const [x, y] of [[100, 100], [683, 384], [1300, 700], [1900, 1000], [2400, 1300]]) {
  let s = 1;
  for (; s < 2000; s++) {
    const F = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
    const T = F.map(([a, b]) => [2 * a, b]);
    if (fitAffine(F, T)[0] > 1.5) break;
  }
  console.log(`at ${x},${y}: a square under ${s} px a side is read as degenerate (carried by its mean alone)`);
}
