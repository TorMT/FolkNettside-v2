// The scuba unit: backplate, wing, harness, cylinder, regulator first stage and inflator.
// Frame: Y up, the wearer faces +Z, the wearer's left is +X, y = 0 near the waist, metres.
// Used standing by vest.mjs and laid flat by dykker.mjs.
import {THREE, V, merge, indexed, curve, sweep, strap, tube, lathe, puck, box, ball, colour} from "./body-lib.mjs";

const {Shape, Path, ExtrudeGeometry} = THREE;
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
function wingRing(rows = 144, around = 36) {
  const pos = [], index = [];
  for (let i = 0; i < rows; i++) {
    const t = i / rows * Math.PI * 2, f = wingFrame(t);
    for (let j = 0; j < around; j++) {
      const q = j / around * Math.PI * 2, c = Math.cos(q), s = Math.sin(q);
      // Soft gathers in the fabric, strongest towards the inner edge.
      const fold = 1 + .045 * Math.sin(t * 18) * Math.max(0, -c) * Math.abs(s);
      const p = f.p.clone().addScaledVector(f.out, f.w * Math.sign(c) * Math.abs(c) ** .9);
      p.z += f.d * fold * Math.sign(s) * Math.abs(s) ** .75;
      pos.push(p.x, p.y, p.z);
    }
  }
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
const wingSeam = () => [1, -1].map(sign => {
  const pts = [];
  for (let i = 0; i < 100; i++) {
    const f = wingFrame(i / 100 * Math.PI * 2);
    pts.push(f.p.addScaledVector(f.out, sign * f.w * .995));
  }
  const line = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.TubeGeometry(line, 200, sign > 0 ? .0055 : .004, 10, true);
});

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

function shoulder(side) {
  const p = (x, y, z) => V(side * x, y, z), n = (x, y, z) => V(side * x, y, z);
  return strap([
    [p(.052, .44, .006), n(0, 0, 1)], [p(.082, .52, .008), n(0, -.1, 1)], [p(.112, .592, .045), n(0, .8, .6)],
    [p(.128, .605, .12), n(.1, 1, 0)], [p(.14, .555, .19), n(.1, .6, .8)], [p(.149, .45, .228), n(.25, 0, 1)],
    [p(.15, .34, .228), n(.3, 0, 1)], [p(.158, .22, .205), n(.6, 0, .8)], [p(.178, .13, .135), n(1, .1, .3)],
    [p(.155, .08, .05), n(.7, 0, -.4)], [p(.112, .072, .008), n(0, 0, 1)]
  ], .052, .007, {segments: 120});
}
function hipBelt() {
  const degs = [...Array(33).keys()].map(i => -180 + i * 11.25);
  const loop = strap(degs.map(d => [beltPoint(d), beltNormal(d)]), .05, .007, {segments: 140, cap: 0});
  // The loose end continues past the buckle.
  const tail = strap([-176, -160, -145].map(d => [beltPoint(d, .06, .008), beltNormal(d)]), .046, .006, {segments: 20});
  return [loop, tail];
}
const crotch = () => {
  const n = (y, z) => V(0, y, z);
  return strap([
    [V(0, .085, .009), n(0, 1)], [V(0, -.04, .004), n(0, -1)], [V(0, -.13, .045), n(-.7, -.7)], [V(0, -.155, .11), n(-1, 0)],
    [V(0, -.12, .18), n(-.7, .7)], [V(0, -.04, .228), n(0, 1)], [V(0, .078, .232), n(0, 1)]
  ], .046, .007);
};

function buckle() {
  const s = rounded(new Shape(), 0, 0, .088, .064, .012);
  s.holes.push(rounded(new Path(), -.019, 0, .022, .046, .006), rounded(new Path(), .019, 0, .022, .046, .006));
  const frame = new ExtrudeGeometry(s, {depth: .006, bevelEnabled: true, bevelSize: .0025, bevelThickness: .0025, bevelSegments: 1}).translate(0, .06, .232);
  return [frame, box(.014, .058, .008, [.004, .06, .243], [0, -.15, 0])];
}

/** A D-ring in the plane given by `down` (from the straight bar towards the round end) and `normal`. */
export function dRing(at, down, normal) {
  const y = down.clone().normalize(), x = y.clone().cross(normal).normalize();
  const p = (u, v) => at.clone().addScaledVector(x, u).addScaledVector(y, v);
  const pts = [p(-.026, 0), p(0, 0), p(.026, 0), p(.028, .012)];
  for (let i = 0; i <= 8; i++) { const q = i / 8 * Math.PI; pts.push(p(.028 * Math.cos(q), .018 + .026 * Math.sin(q))); }
  pts.push(p(-.028, .012), p(-.026, 0));
  const slide = sweep([p(-.027, -.002), p(.027, -.002)], {rx: .0082, ry: .0078, up: normal, power: .5, segments: 2, radial: 10});
  return [tube(pts, .0048, {segments: 56, radial: 10}), slide];
}
const dRings = () => [
  ...[-1, 1].map(s => dRing(V(s * .15, .41, .2365), V(s * .01, -1, .05), V(s * .25, 0, 1))),
  dRing(beltPoint(148, .05, .008), V(0, -1, .1), beltNormal(148)),
  dRing(V(0, -.04, -.004), V(0, -1, -.05), V(0, 0, -1))
];

/* ---------- weight pockets ---------- */
function pocket(side) {
  const deg = side * 92, at = beltPoint(deg, .062, .032), n = beltNormal(deg), turn = Math.atan2(n.x, n.z);
  const local = (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), turn).add(at);
  return {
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
    [r * .8, .544], [r * .6, .562], [r * .38, .574], [.026, .579], [.024, .598], [0, .598]], [0, 0, CYL.z], [0, 1, 0], 64);
}
const bands = () => [.15, .39].flatMap(y => {
  const r = CYL.r;
  return [
    lathe([[r - .002, -.026], [r + .005, -.026], [r + .0085, -.02], [r + .0085, .02], [r + .005, .026], [r - .002, .026]], [0, y, CYL.z], [0, 1, 0], 64),
    box(.07, .05, .075, [0, y, -.056], [0, 0, 0], .012),
    box(.034, .058, .03, [-.083, y, CYL.z - .046], [0, 1.06, 0], .009)
  ];
});
function valve() {
  const z = CYL.z;
  return [
    puck(.024, .022, [0, .604, z], [0, 1, 0]),
    box(.05, .06, .048, [0, .642, z], [0, 0, 0], .016),
    puck(.011, .05, [-.04, .642, z], [1, 0, 0]),
    puck(.028, .036, [-.078, .642, z], [1, 0, 0], .01),
    ...[...Array(10).keys()].map(i => { const q = i / 10 * Math.PI * 2; return puck(.0055, .03, [-.078, .642 + .026 * Math.cos(q), z + .026 * Math.sin(q)], [1, 0, 0]); })
  ];
}
function firstStage() {
  const z = CYL.z, c = V(0, .646, z + .068);
  return [
    puck(.022, .03, [0, .644, z + .034], [0, 0, 1], .005),
    puck(.031, .066, c, [1, 0, 0], .012),
    puck(.024, .018, [c.x + .038, c.y, c.z], [1, 0, 0]),
    puck(.026, .02, [c.x - .04, c.y, c.z], [1, 0, 0], .008),
    puck(.02, .03, [0, c.y + .032, c.z], [0, 1, 0], .006),
    puck(.009, .026, [.022, c.y - .032, c.z], [0, 1, 0]), puck(.009, .026, [-.022, c.y - .032, c.z], [0, 1, 0])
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
  puck(.013, .02, along(.3, 0, .017), [0, 0, 1])
];
const inflateButton = () => puck(.0135, .017, along(.3, 0, .03), [0, 0, 1], .006);
const dumpButton = () => [puck(.017, .016, along(1.1), axis, .006), puck(.0105, .012, along(1.19), axis, .005)];
function mouthpiece() {
  const from = along(.82, -.012, .006), dir = V(-.82, -.4, .42).normalize(), p = k => from.clone().addScaledVector(dir, k);
  return [puck(.013, .03, p(.022), dir), sweep([p(.03), p(.052)], {rx: [.015, .019], ry: [.01, .009], up: [0, 0, 1], power: .7, segments: 4, radial: 20, cap: .3})];
}
function lpHose() {
  const pts = [V(.042, .646, -.106), V(.085, .662, -.092), V(.15, .692, -.015), V(.188, .664, .115), V(.198, .56, .225), V(.192, .45, .276), V(.176, .382, .29), V(.146, .376, .286)];
  return [tube(pts, .0082, {segments: 110, radial: 12}), puck(.0125, .032, V(.056, .65, -.103), pts[1].clone().sub(pts[0])),
    puck(.0135, .026, V(.166, .378, .289), [1, .05, .1]), puck(.0115, .012, V(.149, .376, .286), [1, 0, .1])];
}

/* ---------- valves and cords ---------- */
const shoulderValve = () => [
  puck(.036, .02, [.072, .586, -.04], [.15, 1, -.25], .008),
  puck(.028, .02, [.074, .598, -.043], [.15, 1, -.25], .009)
];
const shoulderCord = () => {
  const pts = [V(.058, .603, -.047), V(.07, .634, -.012), V(.092, .642, .055), V(.108, .632, .13), V(.118, .572, .208), V(.119, .505, .244), V(.118, .462, .247)];
  return [tube(pts, .0036, {segments: 80, radial: 8}), ball(.015, [.118, .446, .248]), puck(.006, .012, [.118, .463, .247], [0, 1, 0])];
};
const dumpAt = V(.118, .098, -.079);
const bottomValve = () => [puck(.038, .016, [dumpAt.x, dumpAt.y, -.084], [.12, -.1, -1], .006), puck(.026, .018, [dumpAt.x, dumpAt.y, -.092], [.12, -.1, -1], .008)];
const bottomCord = () => [
  tube([V(.12, .098, -.098), V(.126, .07, -.108), V(.14, .02, -.098), V(.146, -.03, -.085), V(.148, -.075, -.08)], .0037, {segments: 40, radial: 8}),
  ball(.0165, [.148, -.09, -.08])
];

/** Every part of the unit, in the order they are listed on the page. */
export function rig() {
  const left = pocket(1), right = pocket(-1);
  const part = (name, material, ...geometry) => ({name, material, geometry: merge(geometry)});
  return [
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
    part("Lavtrykksslange", colour("#52636f", .1, .45), lpHose()),
    part("Skulderventil", plastic, shoulderValve()),
    part("Skuldersnor", orange, shoulderCord()),
    part("Bunnventil", colour("#55646e", .2, .5), bottomValve()),
    part("Bunnsnor", orange, bottomCord()),
    part("Vektlommer", colour("#1d2932", .05, .85), left.body, right.body),
    part("Vekthåndtak", orange, left.handle, right.handle),
    part("Flaske", colour("#7f97a6", .55, .38), cylinder()),
    part("Flaskekran", metal, valve()),
    part("Flaskebånd", colour("#2b3a44", .05, .85), bands()),
    part("Førstetrinn", metal, firstStage())
  ];
}
