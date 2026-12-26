// Open-heel fins with side rails, channels down the blade and a spring strap. Rest pose: the foot
// points towards -z with the sole up.
import {THREE, V, merge, indexed, curve, sweep, tube, puck, box} from "./body-lib.mjs";
import {mix, smooth} from "./sdf.mjs";

const Y = .275;
const Z0 = -.69, Z1 = -1.14;
const width = t => mix(.066, .112, Math.pow(t, .75));
const lift = t => .05 * t * t;
const thick = t => mix(.012, .0038, t);
/** Point of the blade: t along, s across (-1..1). The two channels are pressed into the middle. */
function blade(x, t, s, top) {
  const w = width(t), z = mix(Z0, Z1, t) + (t > .7 ? .032 * (1 - Math.abs(s)) ** 1.5 * smooth(.7, 1, t) : 0);
  const channel = Math.exp(-(((Math.abs(s) - .42) / .2) ** 2)) * smooth(.04, .25, t) * (1 - smooth(.8, 1, t));
  const edge = Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 8));
  return V(x + s * w, Y + lift(t) - .008 * channel + top * thick(t) / 2 * edge, z);
}
function bladeSurface(x) {
  const across = [...Array(25).keys()].map(i => -1 + i / 12);
  const ring = t => [...across.map(s => blade(x, t, s, 1)), ...across.slice(1, -1).reverse().map(s => blade(x, t, s, -1))];
  const rows = 40, n = ring(0).length, pos = [], index = [];
  for (let i = 0; i <= rows; i++) pos.push(...ring(i / rows).flatMap(p => p.toArray()));
  for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, b = i * n + (j + 1) % n;
    index.push(a, a + n, b, b, a + n, b + n);
  }
  // Close both ends strip by strip between the top and the underside.
  const top = across.length - 1, under = j => j === 0 ? 0 : j === top ? top : n - j;
  for (const [row, flip] of [[0, false], [rows, true]]) for (let j = 0; j < top; j++) {
    const o = row * n, a = o + j, b = o + j + 1, c = o + under(j), d = o + under(j + 1);
    const tri = (p, q, r) => { if (p !== q && q !== r && p !== r) flip ? index.push(p, r, q) : index.push(p, q, r); };
    tri(a, b, c); tri(b, d, c);
  }
  return indexed(pos, index);
}
const rail = (x, s, r, from = 0, to = 1, raise = 0) => sweep([...Array(13).keys()].map(i => {
  const t = mix(from, to, i / 12);
  return blade(x, t, s, 1).add(V(0, -thick(t) / 2 * Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 8)) + raise, 0));
}), {rx: [r, r * .9, r * .55], ry: [r * 1.25, r * 1.1, r * .6], segments: 48, radial: 10, cap: .8});

export function fin(side) {
  const x = side * .15;
  const pocket = sweep([[x, Y - .001, -.585], [x, Y, -.64], [x, Y + .001, -.69], [x, Y + .002, -.745]],
    {rx: [.06, .064, .07, .066], ry: [.049, .043, .027, .008], power: .75, segments: 24, radial: 40, cap: .12});
  const body = merge([pocket, bladeSurface(x)]);
  const trim = merge([
    ...[-1, 1].map(e => rail(x, e * .97, .0092, 0, 1)),
    ...[-1, 1].map(e => rail(x, e * .66, .0042, .06, .7, .006)),
    ...[-1, 1].map(e => sweep([[x + e * .056, Y + .004, -.575], [x + e * .066, Y + .002, -.65], [x + e * .07, Y + .001, -.72]], {rx: [.008, .011, .008], segments: 20, radial: 12})),
    // The rim of the foot pocket.
    tube([...Array(24).keys()].map(i => { const q = i / 24 * Math.PI * 2, c = Math.cos(q), s = Math.sin(q); return [x + .06 * Math.sign(c) * Math.abs(c) ** .75, Y - .001 + .049 * Math.sign(s) * Math.abs(s) ** .75, -.587]; }), .0048, {closed: true, segments: 56, radial: 8}),
    // Heel pad on the strap.
    sweep([[x - .032, .236, -.459], [x, .234, -.452], [x + .032, .236, -.459]], {rx: [.005, .005, .005], ry: [.012, .019, .012], up: [0, 1, 0], power: .6, segments: 14, radial: 14}),
    ...[-1, 1].map(e => [puck(.012, .012, [x + e * .064, Y - .002, -.605], [1, 0, 0], .004), box(.011, .016, .03, [x + e * .066, Y - .008, -.585], [-.25, 0, 0], .004)])
  ]);
  const path = curve([[x + .068, Y - .004, -.6], [x + .064, .252, -.53], [x + .046, .237, -.468], [x, .234, -.452], [x - .046, .237, -.468], [x - .064, .252, -.53], [x - .068, Y - .004, -.6]]);
  const turns = Math.round(path.getLength() / .0085), steps = turns * 8, pts = [];
  const frames = path.computeFrenetFrames(steps, false);
  for (let i = 0; i <= steps; i++) {
    const q = i / 8 * Math.PI * 2;
    pts.push(path.getPointAt(i / steps).addScaledVector(frames.normals[i], .0068 * Math.cos(q)).addScaledVector(frames.binormals[i], .0068 * Math.sin(q)));
  }
  const spring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps, .0022, 5, false);
  return {blade: body, trim, spring};
}
