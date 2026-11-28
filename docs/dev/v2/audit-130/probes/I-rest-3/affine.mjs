// I-rest-3: fitAffine's degeneracy threshold against small triangles far from the origin
import { fitAffine } from "../../../../../../scripts/glass-geometry.mjs";
const cases = [
  { name: "100px triangle at 1000,1000", F: [[1000,1000],[1100,1000],[1000,1100]] },
  { name: "20px triangle at 2000,1300", F: [[2000,1300],[2020,1300],[2000,1320]] },
  { name: "5px triangle at 2500,1400", F: [[2500,1400],[2505,1400],[2500,1405]] },
];
for (const c of cases) {
  const T = c.F.map(([x,y]) => [x + 7, y - 3]);           // a pure translation
  const R = c.F.map(([x,y]) => [2*x, y]);                 // a stretch, not a translation
  console.log(c.name, "translate:", fitAffine(c.F, T).map(v => +v.toFixed(4)).join(","), " stretch:", fitAffine(c.F, R).map(v => +v.toFixed(4)).join(","));
}
