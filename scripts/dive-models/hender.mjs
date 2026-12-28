// Gloved hands with jointed fingers in five shapes. Built in hand space: the wrist at the origin,
// u towards the thumb, v out of the palm and w along the fingers. (u, v, w) is right handed.
import {cone, loft, smin, solid} from "./sdf.mjs";

const KNUCKLES = [[.031, .091], [.0105, .095], [-.0105, .092], [-.0305, .085]];
const LENGTHS = [[.037, .024, .021], [.041, .028, .022], [.038, .026, .022], [.031, .021, .019]];
const RADII = [[.0118, .0108, .0099, .0092], [.012, .011, .0101, .0093], [.0115, .0106, .0098, .0091], [.0105, .0097, .009, .0085]];
const THUMB = [.024, .004, .02];

/** The joints of a finger bent by [mcp, pip, dip] radians towards the palm, spread sideways. */
function chain(i, spread, curl) {
  const [u, w] = KNUCKLES[i], pts = [[u, 0, w]];
  let angle = 0;
  for (let k = 0; k < 3; k++) {
    angle += curl[k];
    const l = LENGTHS[i][k], p = pts.at(-1);
    pts.push([p[0] + Math.sin(spread) * Math.cos(angle) * l, p[1] + Math.sin(angle) * l, p[2] + Math.cos(spread) * Math.cos(angle) * l]);
  }
  return pts;
}

const every = (spreads, curl) => spreads.map((s, i) => chain(i, s, Array.isArray(curl[0]) ? curl[i] : curl));
const SHAPES = {
  apen: () => ({fingers: every([.11, .02, -.07, -.17], [[.16, .28, .18], [.2, .32, .2], [.26, .36, .22], [.3, .4, .24]]), thumb: [[.05, .012, .045], [.068, .022, .073], [.073, .033, .096]]}),
  flat: () => ({fingers: every([.015, 0, -.012, -.035], [.02, .03, .01]), thumb: [[.046, .004, .048], [.05, .004, .08], [.049, .005, .104]]}),
  // Round something 5 cm across that lies across the palm at v = .038, w = .078.
  grep: () => ({fingers: every([.02, 0, -.02, -.05], [.62, 1.18, .95]), thumb: [[.047, .026, .042], [.044, .054, .056], [.022, .068, .066]]}),
  ok: () => {
    const index = chain(0, .1, [.62, .85, .6]), tip = index.at(-1);
    return {fingers: [index, chain(1, .03, [.12, .2, .12]), chain(2, -.08, [.16, .24, .14]), chain(3, -.2, [.2, .28, .16])],
      thumb: [[.048, .024, .042], [.052, .046, .07], [tip[0] + .005, tip[1] + .002, tip[2] - .003]]};
  },
  // A closed fist with the thumb straight out: "up" or "down", as the wrist is turned.
  peker: () => ({fingers: every([.02, 0, -.02, -.05], [1.35, 1.65, 1.05]), thumb: [[.05, .006, .045], [.082, .004, .052], [.108, .002, .055]]})
};
export const HAND_SHAPES = Object.keys(SHAPES);

export function hand(shape, {grow = 0, cuff = true, res = .0024} = {}) {
  const {fingers, thumb} = SHAPES[shape]();
  const palm = loft([[0, 0, -.012, .03, .023], [.001, 0, .016, .035, .022], [.004, .001, .045, .043, .019], [.001, 0, .075, .0435, .016], [0, 0, .09, .041, .0125]], [0, 1, 0]);
  const digit = (pts, radii) => {
    const parts = pts.slice(1).map((p, k) => cone(pts[k], p, radii[k], radii[k + 1]));
    return (x, y, z) => parts.reduce((d, f) => smin(d, f(x, y, z), .0028), 1e9);
  };
  const digits = [...fingers.map((pts, i) => digit(pts, RADII[i])), digit([THUMB, ...thumb], [.019, .0145, .0122, .0105])];
  // Heel of the thumb.
  const pad = cone([.017, .005, .02], [.035, .01, .048], .019, .015);
  // Glove gauntlet over the wrist seal, with a ring at its edge.
  const gauntlet = loft([[0, 0, -.05, .042, .037], [0, 0, -.025, .037, .031], [0, 0, -.004, .033, .026]], [0, 1, 0]);
  const ring = (x, y, z) => Math.hypot(Math.hypot(x / 1.13, y) - .0355, z + .043) - .0045;
  const f = (x, y, z) => {
    let d = smin(palm(x, y, z), pad(x, y, z), .01);
    d = digits.reduce((a, g) => smin(a, g(x, y, z), .0036), d);
    d = cuff ? Math.min(smin(d, gauntlet(x, y, z), .006), ring(x, y, z)) : Math.max(d, -.002 - z);
    return d - grow;
  };
  return solid(f, [-.075, -.05, -.062], [.13, .1, .215], res, .00045);
}
/** Where the palm touches what it holds. */
export const PALM = [.002, .016, .062];
