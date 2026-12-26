// The scuba unit: backplate, wing, harness, cylinder, regulator first stage and inflator.
// Frame: Y up, the wearer faces +Z, the wearer's left is +X, y = 0 near the waist, metres.
// Used standing by vest.mjs and laid flat by dykker.mjs.
import {THREE, V, merge, indexed, curve, sweep, strap, strapFrame, tube, lathe, puck, box, ball, colour, knurled} from "./body-lib.mjs";

const {Shape, Path, ExtrudeGeometry, Matrix4} = THREE;
const webbing = colour("#4a5c68", .05, .85);
const fabric = colour("#293d4a", .05, .8);
const metal = colour("#aeb9c0", .6, .35);
const plastic = colour("#2c363d", .1, .55);
const orange = colour("#ff9f43", .05, .5);
const rubber = colour("#39464f", .05, .65);
const pale = colour("#e6e1d3", 0, .5);

/* ---------- wing ---------- */
const WC = {y: .3, a: .163, b: .243, z: -.046};
function wingAt(t) {
  // Closed centre line, a bit squarer than an ellipse and narrower at the top.
  const c = Math.cos(t), s = Math.sin(t), e = .82, taper = 1 - .14 * Math.max(0, s) ** 2;
  return V(WC.a * taper * Math.sign(c) * Math.abs(c) ** e, WC.y + WC.b * Math.sign(s) * Math.abs(s) ** e, WC.z);
}
function wingFrame(t) {
  const p = wingAt(t), d = wingAt(t + .002).sub(wingAt(t - .002)).normalize();
  const out = V(d.y, -d.x, 0).normalize();
  const s = Math.sin(t);
  // Full at the sides and bottom, slimmer behind the neck.
  return {p, out, w: .068 - .016 * Math.max(0, s) ** 2, d: .038 - .007 * Math.max(0, s) ** 2};
}
// Creases where the fabric gathers: [place on the ring, depth, slant].
const CREASES = [[-1.57, -.13, .05], [-1.2, -.1, .16], [-1.93, -.11, -.15], [-.62, -.15, .22], [-2.5, -.14, -.2], [-.3, -.07, .1], [-2.85, -.08, -.1],
  [.12, -.05, -.08], [3.0, -.06, .1], [.72, -.12, -.2], [2.42, -.12, .2], [1.05, -.07, -.12], [2.1, -.07, .12]];
const wrapAngle = a => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;
/** A point on the bladder: t runs round the ring, q round the tube (0 outer edge, PI/2 front). */
export function wingSurface(t, q, lift = 0) {
  const f = wingFrame(t), c = Math.cos(q), s = Math.sin(q);
  let fold = 1 + .02 * Math.sin(t * 22) * Math.max(0, -c) * Math.abs(s);
  for (const [t0, depth, slant] of CREASES) {
    const away = wrapAngle(t - t0 - slant * c);
    fold += depth * Math.exp(-((away / .042) ** 2)) * s * s - depth * .42 * Math.exp(-(((Math.abs(away) - .085) / .055) ** 2)) * Math.abs(s);
  }
  const p = f.p.addScaledVector(f.out, (f.w + lift) * Math.sign(c) * Math.abs(c) ** .9);
  p.z += (f.d * fold + lift) * Math.sign(s) * Math.abs(s) ** .75;
  return p;
}
function wingRing(rows = 216, around = 40) {
  const pos = [], index = [];
  for (let i = 0; i < rows; i++) for (let j = 0; j < around; j++) pos.push(...wingSurface(i / rows * Math.PI * 2, j / around * Math.PI * 2).toArray());
  for (let i = 0; i < rows; i++) for (let j = 0; j < around; j++) {
    const a = i * around + j, b = i * around + (j + 1) % around, c = ((i + 1) % rows) * around + j, d = ((i + 1) % rows) * around + (j + 1) % around;
    index.push(a, c, b, b, c, d);
  }
  return indexed(pos, index);
}
/** The flat middle of the wing, where the bolts go through. */
function wingWeb() {
  const shape = new Shape();
  for (let i = 0; i <= 80; i++) {
    const f = wingFrame(i / 80 * Math.PI * 2), p = f.p.addScaledVector(f.out, -f.w * .8);
    i ? shape.lineTo(p.x, p.y) : shape.moveTo(p.x, p.y);
  }
  return new ExtrudeGeometry(shape, {depth: .004, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 2}).translate(0, 0, -.015);
}
const ringLine = (point, segments, radius, radial = 6) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(120).keys()].map(i => point(i / 120 * Math.PI * 2)), true), segments, radius, radial, true);
/** The welded flange outside the bladder: a flat band with rounded edges. */
function wingFlange() {
  const section = [[-.006, .0032], [.008, .0026], [.011, .0012], [.011, -.0012], [.008, -.0026], [-.006, -.0032]];
  const rows = 160, n = section.length, pos = [], index = [];
  for (let i = 0; i < rows; i++) {
    const f = wingFrame(i / rows * Math.PI * 2);
    for (const [u, z] of section) pos.push(f.p.x + f.out.x * (f.w + u), f.p.y + f.out.y * (f.w + u), f.p.z + z);
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, b = i * n + (j + 1) % n, c = ((i + 1) % rows) * n + j, d = ((i + 1) % rows) * n + (j + 1) % n;
    index.push(a, c, b, b, c, d);
  }
  return indexed(pos, index);
}
/** Small dashes of thread along a closed line. */
function stitches(point, count) {
  return [...Array(count).keys()].map(i => {
    const t = i / count * Math.PI * 2, a = point(t), d = point(t + .004).sub(point(t - .004)).normalize();
    const g = new THREE.BoxGeometry(.0048, .0013, .0013);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d));
    return g.translate(a.x, a.y, a.z);
  });
}
const wingSeam = () => [
  wingFlange(),
  ringLine(t => { const f = wingFrame(t); return f.p.addScaledVector(f.out, f.w + .0105); }, 200, .0026),
  [1.02, 2.2, -1.02, -2.2].map(q => ringLine(t => wingSurface(t, q, .0004), 220, .0014, 5)),
  [1.17, -1.17].map(q => stitches(t => wingSurface(t, q, .0012), 190)),
  [.0034, -.0034].map(z => stitches(t => { const f = wingFrame(t), p = f.p.addScaledVector(f.out, f.w + .0035); p.z += z; return p; }, 190))
];

/* ---------- backplate ---------- */
function rounded(path, x, y, w, h, r) {
  path.moveTo(x - w / 2 + r, y - h / 2);
  path.lineTo(x + w / 2 - r, y - h / 2); path.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + r);
  path.lineTo(x + w / 2, y + h / 2 - r); path.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - r, y + h / 2);
  path.lineTo(x - w / 2 + r, y + h / 2); path.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - r);
  path.lineTo(x - w / 2, y - h / 2 + r); path.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + r, y - h / 2);
  return path;
}
// The plate is three flat panels: the spine and two sides folded towards the wearer.
const FOLD = .048, FOLD_ANGLE = .3;
function plate() {
  const hole = (shape, x, y, w, h, turn = 0) => {
    const path = rounded(new Path(), 0, 0, w, h, Math.min(w, h) * .48);
    shape.holes.push(new Path(path.getPoints(6).map(p => p.rotateAround(new THREE.Vector2(), turn).add(new THREE.Vector2(x, y)))));
  };
  const panel = points => {
    const s = new Shape();
    s.moveTo(...points[0]);
    for (const p of points.slice(1)) s.lineTo(...p);
    s.closePath();
    return s;
  };
  const extrude = s => new ExtrudeGeometry(s, {depth: .003, bevelEnabled: true, bevelSize: .0022, bevelThickness: .0022, bevelSegments: 1, curveSegments: 8}).translate(0, 0, -.001);
  const spine = panel([[-FOLD, .032], [FOLD, .032], [FOLD, .488], [-FOLD, .488]]);
  for (const y of [.19, .41]) hole(spine, 0, y, .016, .05);
  for (const y of [.26, .34]) hole(spine, 0, y, .013, .013);
  hole(spine, 0, .075, .045, .012);
  return [extrude(spine), ...[-1, 1].map(side => {
    const outline = [[FOLD, .032], [.075, .032], [.14, .085], [.14, .17], [.112, .235], [.112, .345], [.14, .4], [.115, .455], [.05, .488], [FOLD, .488]];
    const wing = panel(outline.map(([x, y]) => [side * x, y]));
    hole(wing, side * .074, .447, .036, .012, -side * .55);
    hole(wing, side * .112, .12, .013, .062);
    hole(wing, side * .11, .072, .036, .012, side * .7);
    hole(wing, side * .078, .2, .012, .052);
    hole(wing, side * .078, .37, .012, .052);
    for (const y of [.27, .315]) hole(wing, side * .082, y, .02, .02);
    return extrude(wing).translate(-side * FOLD, 0, 0).rotateY(-side * FOLD_ANGLE).translate(side * FOLD, 0, 0);
  })];
}

/* ---------- harness ---------- */
const beltPoint = (deg, y = .06, out = 0) => {
  const q = deg * Math.PI / 180;
  return V((.186 + out) * Math.sin(q), y, .116 - (.108 + out) * Math.cos(q));
};
const beltNormal = deg => V(Math.sin(deg * Math.PI / 180) * .108, 0, -Math.cos(deg * Math.PI / 180) * .186).normalize();

const shoulderPath = side => {
  const p = (x, y, z) => V(side * x, y, z), n = (x, y, z) => V(side * x, y, z);
  return [
    [p(.052, .44, .006), n(0, 0, 1)], [p(.082, .52, .008), n(0, -.1, 1)], [p(.112, .592, .045), n(0, .8, .6)],
    [p(.128, .605, .12), n(.1, 1, 0)], [p(.14, .555, .19), n(.1, .6, .8)], [p(.149, .45, .228), n(.25, 0, 1)],
    [p(.15, .34, .228), n(.3, 0, 1)], [p(.158, .22, .205), n(.6, 0, .8)], [p(.178, .13, .135), n(1, .1, .3)],
    [p(.155, .08, .05), n(.7, 0, -.4)], [p(.112, .072, .008), n(0, 0, 1)]
  ];
};
const beltDegs = [...Array(33).keys()].map(i => -180 + i * 11.25);
const beltPath = () => beltDegs.map(d => [beltPoint(d), beltNormal(d)]);
const tailPath = () => [-176, -160, -145].map(d => [beltPoint(d, .06, .0085), beltNormal(d)]);
// Down the back, between the legs and up to a loop round the hip belt.
const crotchPath = () => {
  const n = (y, z) => V(0, y, z), p = (y, z) => V(0, y, z);
  return [
    [p(.085, .009), n(0, 1)], [p(.01, -.002), n(0, -1)], [p(-.075, .012), n(-.3, -1)], [p(-.128, .06), n(-.85, -.55)], [p(-.142, .115), n(-1, 0)],
    [p(-.125, .172), n(-.85, .55)], [p(-.065, .216), n(-.3, 1)], [p(.005, .233), n(0, 1)], [p(.066, .235), n(0, 1)], [p(.093, .229), n(.7, .7)],
    [p(.096, .215), n(1, -.3)], [p(.07, .209), n(0, -1)], [p(.024, .212), n(0, -1)]
  ];
};
export const STRAPS = {
  shoulder: () => [1, -1].map(side => ({path: shoulderPath(side), width: .052, thick: .007, closedEnds: true})),
  belt: () => [{path: beltPath(), width: .05, thick: .007}, {path: tailPath(), width: .046, thick: .006}],
  crotch: () => [{path: crotchPath(), width: .046, thick: .007}]
};
const shoulder = side => strap(shoulderPath(side), .052, .007, {segments: 130});
// The loose end continues past the buckle.
const hipBelt = () => [strap(beltPath(), .05, .007, {segments: 140, cap: 0}), strap(tailPath(), .046, .006, {segments: 20})];
const crotch = () => strap(crotchPath(), .046, .007, {segments: 100});

/** Moves a shape built flat (x across the strap, y along it, z out of it) onto a strap. */
function onStrap(geometry, {p, side, t, over}, lift = 0) {
  const across = t.clone().cross(over);
  return geometry.applyMatrix4(new Matrix4().makeBasis(across, t, over).setPosition(p.clone().addScaledVector(over, lift)));
}
const flat = (shape, depth, bevel = .0012) => new ExtrudeGeometry(shape, {depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 6});
function frame(w, h, r, slots) {
  const s = rounded(new Shape(), 0, 0, w, h, r);
  for (const [x, y, sw, sh] of slots) s.holes.push(rounded(new Path(), x, y, sw, sh, Math.min(sw, sh) * .45));
  return s;
}
/** Stainless slider with two slots, as used to hold a D-ring or to stop a weight on the belt. */
function slider(path, u, width = .05) {
  const f = strapFrame(path)(u);
  return onStrap(flat(frame(width + .014, .03, .006, [[0, .0062, width, .0055], [0, -.0062, width, .0055]]), .0045), f, .003);
}
function buckle() {
  const f = strapFrame(beltPath())((163 + 180) / 360), turn = f.t.x < 0 ? -1 : 1;
  // Built across the belt: x along the belt, y up.
  const place = g => onStrap(g.rotateZ(-Math.PI / 2 * turn), f, .0035);
  const body = flat(frame(.088, .066, .012, [[-.026, 0, .013, .05], [.027, 0, .011, .05]]), .008, .0022);
  const lever = flat(frame(.046, .056, .014, []), .005, .002).translate(-.001, 0, .0075);
  return [
    place(body), place(lever),
    place(tube([V(-.022, -.033, .012), V(-.022, 0, .012), V(-.022, .033, .012)], .0042, {segments: 8, radial: 10})),
    ...[-.012, 0, .012].map(y => place(box(.026, .0038, .0034, [.008, y, .0138], [0, 0, 0], .0015, 1)))
  ];
}

/** A D-ring in the plane given by `down` (from the straight bar towards the round end) and `normal`. */
export function dRing(at, down, normal) {
  const y = down.clone().normalize(), x = y.clone().cross(normal).normalize();
  const p = (u, v) => at.clone().addScaledVector(x, u).addScaledVector(y, v);
  const pts = [p(-.026, 0), p(0, 0), p(.026, 0), p(.028, .012)];
  for (let i = 0; i <= 8; i++) { const q = i / 8 * Math.PI; pts.push(p(.028 * Math.cos(q), .018 + .026 * Math.sin(q))); }
  pts.push(p(-.028, .012), p(-.026, 0));
  const slide = sweep([p(-.027, -.002), p(.027, -.002)], {rx: .0082, ry: .0078, up: normal, power: .5, segments: 2, radial: 10});
  return [tube(pts, .0048, {segments: 56, radial: 10, up: normal.toArray()}), slide];
}
// The rings hang a little clear of the webbing.
const hang = (down, normal, a = .42) => down.clone().normalize().multiplyScalar(Math.cos(a)).addScaledVector(normal.clone().normalize(), Math.sin(a));
const ringOn = (at, down, normal) => dRing(at.clone().addScaledVector(normal.clone().normalize(), .001), hang(down, normal), normal);
const dRings = () => [
  ...[-1, 1].map(s => ringOn(V(s * .15, .41, .237), V(s * .01, -1, .02), V(s * .25, 0, 1))),
  ringOn(beltPoint(140, .048, .009), V(0, -1, 0), beltNormal(140)),
  dRing(V(0, -.045, .0), V(0, -.9, -.45), V(0, -.2, -1))
];
/** Tri-glides under the rings and stops along the belt. */
const sliders = () => {
  const sh = [1, -1].map(side => shoulderPath(side));
  return [
    ...sh.map(path => { const line = curve(path.map(p => p[0])); let best = 0, near = 9;
      for (let i = 0; i <= 400; i++) { const d = Math.abs(line.getPointAt(i / 400).y - .41) + Math.abs(line.getPointAt(i / 400).z - .228); if (d < near) near = d, best = i / 400; }
      return [slider(path, best, .052), slider(path, best + .2, .052)]; }),
    ...[-128, -62, 62, 118, 140].map(d => slider(beltPath(), (d + 180) / 360))
  ];
};
/** Bolts with washers through the plate and the wing. */
const screws = () => [.26, .34].map(y => [
  puck(.0155, .0026, [0, y, .0054], [0, 0, 1], .001),
  puck(.0115, .0065, [0, y, .0098], [0, 0, 1], .0028),
  knurled(.0105, .0032, 6, .0012, [0, y, .014], [0, 0, 1])
]);

/* ---------- weight pockets ---------- */
function pocket(side) {
  const deg = side * 92, at = beltPoint(deg, .062, .032), n = beltNormal(deg), turn = Math.atan2(n.x, n.z);
  const local = (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), turn).add(at);
  const loop = (w, h, y, z, r) => tube([[-w, y - h + r], [-w, y + h - r], [-w + r, y + h], [w - r, y + h], [w, y + h - r], [w, y - h + r], [w - r, y - h], [-w + r, y - h], [-w, y - h + r]]
    .map(([x, v]) => local(x, v, z)), .0024, {segments: 56, radial: 6});
  return {
    piping: [loop(.047, .045, -.018, .0272, .016), loop(.053, .016, .046, .0318, .01),
      tube([local(-.052, -.056, .019), local(0, -.064, .022), local(.052, -.056, .019)], .0022, {segments: 20, radial: 6})],
    body: [box(.125, .125, .055, local(0, -.004, 0), [0, turn, 0], .022, 4), box(.132, .048, .062, local(0, .045, .001), [0, turn, 0], .018, 3)],
    handle: [
      tube([local(-.034, .045, .028), local(-.03, .022, .048), local(0, .014, .053), local(.03, .022, .048), local(.034, .045, .028)], .0085, {segments: 36, radial: 12}),
      box(.052, .022, .016, local(0, .016, .051), [0, turn, 0], .007)
    ]
  };
}

/* ---------- cylinder and valve ---------- */
const CYL = {z: -.174, r: .0855};
function cylinder() {
  const r = CYL.r;
  return lathe([[0, -.022], [r * .55, -.02], [r * .86, -.012], [r * .98, .005], [r, .03], [r, .47], [r * .985, .495], [r * .92, .522],
    [r * .8, .544], [r * .6, .561], [r * .42, .571], [.033, .576], [.029, .582], [.029, .602], [.026, .607], [0, .607]], [0, 0, CYL.z], [0, 1, 0], 72);
}
/** Rubber foot that lets the cylinder stand. */
const foot = () => lathe([[0, -.03], [CYL.r * .8, -.03], [CYL.r + .004, -.02], [CYL.r + .0065, .02], [CYL.r + .0045, .045], [CYL.r + .001, .048], [CYL.r - .002, .04]], [0, 0, CYL.z], [0, 1, 0], 72);
const bands = () => [.15, .39].flatMap(y => {
  const r = CYL.r;
  return [
    lathe([[r - .002, -.027], [r + .005, -.027], [r + .0085, -.022], [r + .006, -.019], [r + .0062, .019], [r + .0085, .022], [r + .005, .027], [r - .002, .027]], [0, y, CYL.z], [0, 1, 0], 72),
    box(.07, .05, .075, [0, y, -.056], [0, 0, 0], .012)
  ];
});
/** Cam buckles that tighten the two bands. */
const camBuckles = () => [.15, .39].map(y => {
  const turn = -1.06, at = (x, z) => V(x, 0, z).applyAxisAngle(V(0, 1, 0), turn).add(V(-.083, y, CYL.z - .046));
  return [
    box(.05, .058, .012, at(0, -.004), [0, turn + Math.PI, 0], .005),
    box(.052, .044, .009, at(.006, -.014), [0, turn + Math.PI - .12, 0], .004),
    tube([at(-.022, -.012).add(V(0, -.03, 0)), at(-.022, -.012).add(V(0, .03, 0))], .0045, {segments: 4, radial: 10})
  ];
});
const VY = .657;
function valve() {
  const z = CYL.z;
  return [
    lathe([[0, .602], [.0225, .603], [.0225, .607], [.019, .609], [.019, .613], [0, .613]], [0, 0, z], [0, 1, 0], 40),
    knurled(.027, .012, 6, .002, [0, .617, z], [0, 1, 0]),
    lathe([[0, .62], [.02, .622], [.023, .632], [.023, .676], [.019, .684], [.011, .689], [0, .69]], [0, 0, z], [0, 1, 0], 40),
    puck(.0165, .02, [-.028, VY, z], [1, 0, 0]),
    knurled(.0195, .01, 6, .0016, [-.042, VY, z], [1, 0, 0]),
    puck(.008, .034, [-.055, VY, z], [1, 0, 0]),
    puck(.0185, .016, [0, VY, z + .024], [0, 0, 1], .003),
    puck(.011, .012, [.024, VY, z], [1, 0, 0], .003)
  ];
}
const valveWheel = () => {
  const z = CYL.z;
  return [
    knurled(.0305, .031, 18, .0028, [-.082, VY, z], [1, 0, 0]),
    puck(.017, .008, [-.099, VY, z], [1, 0, 0], .003),
    puck(.0065, .007, [-.104, VY, z], [1, 0, 0], .002)
  ];
};
const dinWheel = () => [
  knurled(.0312, .015, 18, .0028, [0, VY, CYL.z + .038], [0, 0, 1]),
  puck(.018, .012, [0, VY, CYL.z + .05], [0, 0, 1], .003)
];
function firstStage() {
  const c = V(0, VY + .002, CYL.z + .074), x = (u, v = 0, w = 0) => [c.x + u, c.y + v, c.z + w];
  const hex = (r, h, at, axis) => puck(r, h, at, axis, .0014, 6);
  return [
    lathe([[0, -.045], [.02, -.045], [.0245, -.041], [.0245, -.033], [.021, -.031], [.021, -.028], [.03, -.024], [.031, .02], [.027, .028], [.02, .03], [0, .03]], c.toArray(), [1, 0, 0], 56),
    ...[.034, .0405].map(u => new THREE.TorusGeometry(.0243, .0017, 8, 48).rotateY(Math.PI / 2).translate(...x(-u))),
    hex(.017, .008, x(.034), [1, 0, 0]), puck(.008, .006, x(.04), [1, 0, 0], .002),
    puck(.02, .022, x(0, .033), [0, 1, 0], .004), hex(.0145, .008, x(0, .047), [0, 1, 0]),
    ...[-.014, .014].flatMap(u => [hex(.0095, .01, x(u, -.031), [0, 1, 0]), puck(.0058, .014, x(u, -.04), [0, 1, 0], .002)]),
    hex(.0095, .008, x(-.01, .004, .032), [0, 0, 1]), hex(.0095, .008, x(.014, .004, .032), [0, 0, 1])
  ];
}

/* ---------- inflator ---------- */
const elbow = V(.072, .59, -.037);
const hoseLine = [elbow, V(.079, .632, -.028), V(.113, .66, .032), V(.14, .653, .12), V(.156, .59, .218), V(.156, .5, .266), V(.142, .415, .278)];
function corrugated(ribs = 36, radial = 18) {
  const line = curve(hoseLine);
  return [
    sweep(line, {rx: u => .0195 + .0052 * Math.abs(Math.sin(u * ribs * Math.PI)) ** .6, segments: ribs * 6, radial, cap: 0}),
    puck(.0255, .02, line.getPointAt(.015), line.getTangentAt(.015)),
    puck(.0265, .022, line.getPointAt(.985), line.getTangentAt(.985))
  ];
}
const top = V(.142, .418, .278), end = V(.122, .292, .288), axis = end.clone().sub(top).normalize();
const along = (u, x = 0, z = 0) => top.clone().lerp(end, u).add(V(x, 0, z));
const inflator = () => [
  sweep([along(0), along(.3), along(.65), along(1)], {rx: [.022, .02, .022, .025], ry: [.022, .019, .02, .022], up: [0, 0, 1], power: .8, segments: 24, radial: 24, cap: .35}),
  puck(.0155, .018, along(.3, 0, .017), [0, 0, 1], .003),
  new THREE.TorusGeometry(.0158, .0028, 10, 36).translate(...along(.3, 0, .027).toArray()),
  ...[.54, .65, .76].map(u => new THREE.TorusGeometry(.0208 + .002 * u, .0017, 8, 40).scale(1, .96, 1)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), axis)).translate(...along(u).toArray())),
  new THREE.TorusGeometry(.0185, .0026, 8, 36).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), axis)).translate(...along(1.04).toArray())
];
/** Bands that hold the corrugated hose against the left shoulder strap. */
function hoseBands() {
  const line = curve(hoseLine), strapLine = curve(shoulderPath(1).map(p => p[0]));
  return [.526, .455].map(y => {
    let u = 0, near = 9;
    for (let i = 300; i <= 600; i++) { const d = Math.abs(line.getPointAt(i / 600).y - y); if (d < near) near = d, u = i / 600; }
    const at = line.getPointAt(u), t = line.getTangentAt(u);
    let foot = strapLine.getPointAt(0), gap = 9;
    for (let i = 0; i <= 500; i++) { const p = strapLine.getPointAt(i / 500), d = p.distanceTo(at); if (d < gap) gap = d, foot = p; }
    const toward = foot.clone().sub(at).addScaledVector(t, -foot.clone().sub(at).dot(t)).normalize(), across = t.clone().cross(toward).normalize();
    const out = [...Array(17).keys()].map(i => { const a = i / 16 * Math.PI * 2; return toward.clone().multiplyScalar(Math.cos(a)).addScaledVector(across, Math.sin(a)); });
    const band = strap(out.map(n => [at.clone().addScaledVector(n, .0268), n]), .024, .0045, {segments: 48, cap: 0, power: .5});
    return [band, strap([[at.clone().addScaledVector(toward, .027), across], [foot.clone().addScaledVector(toward, .003), across]], .019, .005, {segments: 6})];
  });
}
const inflateButton = () => puck(.0135, .017, along(.3, 0, .03), [0, 0, 1], .006);
const dumpButton = () => [puck(.017, .016, along(1.1), axis, .006), puck(.0105, .012, along(1.19), axis, .005)];
function mouthpiece() {
  const from = along(.82, -.012, .006), dir = V(-.82, -.4, .42).normalize(), p = k => from.clone().addScaledVector(dir, k);
  return [puck(.013, .03, p(.022), dir), sweep([p(.03), p(.052)], {rx: [.015, .019], ry: [.01, .009], up: [0, 0, 1], power: .7, segments: 4, radial: 20, cap: .3})];
}
const LP = [V(.04, VY + .002, -.1), V(.085, .678, -.088), V(.15, .7, -.015), V(.188, .668, .115), V(.198, .56, .225), V(.192, .45, .276), V(.176, .382, .29), V(.146, .376, .286)];
const lpHose = () => tube(LP, .0082, {segments: 140, radial: 14});
/** Crimped ends and the quick coupling on the inflator. */
function ferrules() {
  const line = curve(LP), length = line.getLength();
  const crimp = (u, flip) => {
    const t = line.getTangentAt(u).multiplyScalar(flip);
    return lathe([[0, -.019], [.0092, -.019], [.0118, -.016], [.0118, -.008], [.0104, -.006], [.0118, -.004], [.0118, .004], [.0104, .006], [.0118, .008], [.0118, .012], [.0092, .016], [0, .016]], line.getPointAt(u).toArray(), t.toArray(), 24);
  };
  return [
    crimp(.028 / length, 1), crimp(1 - .045 / length, 1),
    knurled(.0142, .024, 14, .0022, [.166, .378, .289], [1, .05, .1]),
    puck(.0108, .016, [.149, .376, .2865], [1, 0, .1], .003)
  ];
}

/* ---------- valves and cords ---------- */
const shoulderValve = () => [
  knurled(.0365, .011, 16, .0026, [.0712, .581, -.038], [.15, 1, -.25]),
  new THREE.TorusGeometry(.0215, .0025, 8, 36).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(.15, 1, -.25).normalize())).translate(.0755, .609, -.0455),
  puck(.036, .02, [.072, .586, -.04], [.15, 1, -.25], .008),
  puck(.028, .02, [.074, .598, -.043], [.15, 1, -.25], .009)
];
const shoulderCord = () => {
  const pts = [V(.058, .603, -.047), V(.07, .634, -.012), V(.092, .642, .055), V(.108, .632, .13), V(.118, .572, .208), V(.119, .505, .244), V(.118, .462, .247)];
  return [tube(pts, .0036, {segments: 80, radial: 8}), ball(.015, [.118, .446, .248]), puck(.006, .012, [.118, .463, .247], [0, 1, 0])];
};
const dumpAt = V(.118, .098, -.079);
const bottomValve = () => [knurled(.039, .007, 18, .0025, [dumpAt.x, dumpAt.y, -.0815], [.12, -.1, -1]), puck(.038, .016, [dumpAt.x, dumpAt.y, -.084], [.12, -.1, -1], .006), puck(.026, .018, [dumpAt.x, dumpAt.y, -.092], [.12, -.1, -1], .008)];
const bottomCord = () => [
  tube([V(.12, .098, -.098), V(.126, .07, -.108), V(.14, .02, -.098), V(.146, -.03, -.085), V(.148, -.075, -.08)], .0037, {segments: 40, radial: 8}),
  ball(.0165, [.148, -.09, -.08])
];

/** Every part of the unit, in the order they are listed on the page. */
/** fine adds the small details that only show when the unit is seen on its own. */
export function rig({fine = false} = {}) {
  const left = pocket(1), right = pocket(-1);
  const part = (name, material, ...geometry) => ({name, material, geometry: merge(geometry)});
  const extra = !fine ? [] : [
    part("Skruer", colour("#d3dade", .6, .35), screws()),
    part("Glidespenner", metal, sliders()),
    part("Slangebånd", colour("#66808f", .05, .75), hoseBands()),
    part("Slangehylser", colour("#aeb9c0", .6, .35), ferrules()),
    part("Kranratt", colour("#1b2126", .1, .55), valveWheel()),
    part("DIN-ratt", colour("#2c363d", .3, .45), dinWheel()),
    part("Kambåndspenner", colour("#222a30", .1, .5), camBuckles()),
    part("Flaskefot", colour("#161c21", .05, .75), foot()),
    part("Lommekant", colour("#526470", .05, .75), left.piping, right.piping)
  ];
  return [
    ...extra,
    part("Ryggplate", metal, plate()),
    part("Vinge", fabric, wingRing(), wingWeb()),
    part("Vingesøm", colour("#6f8694", .05, .7), wingSeam()),
    part("Skulderstropper", webbing, shoulder(1), shoulder(-1)),
    part("Hofteband", webbing, hipBelt()),
    part("Hoftespenne", metal, buckle()),
    part("Skrittstropp", webbing, crotch()),
    part("D-ringer", metal, dRings()),
    part("Korrugert slange", rubber, corrugated()),
    part("Inflator", plastic, inflator()),
    part("Inflatorknapp", orange, inflateButton()),
    part("Tømmeknapp", pale, dumpButton()),
    part("Munnstykke", colour("#171c20", .05, .6), mouthpiece()),
    part("Lavtrykksslange", colour("#3d4b56", .1, .45), lpHose()),
    part("Skulderventil", plastic, shoulderValve()),
    part("Skuldersnor", orange, shoulderCord()),
    part("Bunnventil", colour("#55646e", .2, .5), bottomValve()),
    part("Bunnsnor", orange, bottomCord()),
    part("Vektlommer", colour("#1d2932", .05, .85), left.body, right.body),
    part("Vekthåndtak", orange, left.handle, right.handle),
    part("Flaske", colour("#7f97a6", .55, .38), cylinder()),
    part("Flaskekran", metal, valve(), fine ? [] : [valveWheel(), dinWheel()]),
    part("Flaskebånd", colour("#2b3a44", .05, .85), bands()),
    part("Førstetrinn", metal, firstStage())
  ];
}
