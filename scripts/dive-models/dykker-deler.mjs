// Geometry of the diver in horizontal trim wearing the unit from rig.mjs.
// Y up, head and arms towards +Z, the diver's left is +X.
import {join} from "node:path";
import {THREE, REPO, V, merge, indexed, curve, sweep, strap, tube, lathe, puck, box, ball, colour} from "./body-lib.mjs";
import {rig} from "./rig.mjs";

const {Shape, Path, ExtrudeGeometry, Quaternion} = THREE;
const mirror = (points, side) => points.map(([x, y, z]) => [side * x, y, z]);

// The unit is built upright; lay it on the diver's back.
const unit = new Map(rig().map(part => [part.name, part.geometry.rotateX(Math.PI / 2)]));
const from = (...names) => names.map(name => unit.get(name));

/* ---------- drysuit ---------- */
/** Flattens the back where the plate lies, so it never shows through. */
function underPlate(g) {
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(p.getX(i)), z = p.getZ(i);
    if (z > -.03 && z < .53) p.setY(i, Math.min(p.getY(i), -.009 - Math.max(0, x - .045) * .34));
  }
  return g;
}
const torso = () => underPlate(sweep([-.15, -.067, .017, .1, .183, .267, .35, .433, .517, .6].map(z => [0, z > .55 ? -.103 : -.116, z]), {
  rx: [.07, .14, .158, .15, .156, .17, .188, .196, .17, .07], ry: [.05, .094, .1, .098, .104, .112, .117, .11, .086, .05],
  power: .82, segments: 72, radial: 48
}));
const neck = () => sweep([[0, -.103, .54], [0, -.083, .62], [0, -.052, .69]], {rx: [.07, .058, .056], segments: 16, radial: 32});
const leg = side => sweep(mirror([[.062, -.115, .005], [.092, -.125, -.11], [.13, -.158, -.31], [.148, -.175, -.43], [.15, -.138, -.502],
  [.15, -.03, -.508], [.15, .1, -.51], [.15, .21, -.512]], side), {
  rx: [.088, .09, .072, .064, .066, .064, .049, .046], up: [1, 0, 0], segments: 80, radial: 36
});
const boot = side => sweep(mirror([[.15, .16, -.512], [.15, .235, -.512], [.15, .272, -.545], [.15, .275, -.66]], side), {
  rx: [.05, .056, .05, .042], ry: [.05, .056, .042, .03], up: [[0, 0, 1], [0, 0, 1], [0, 1, 0], [0, 1, 0]], segments: 24, radial: 28
});
const SHOULDER = [.16, -.11, .465], ELBOW = [.265, -.195, .695], WRIST = [.135, -.172, .925];
const arm = side => sweep(mirror([[.095, -.11, .45], SHOULDER, [.228, -.16, .585], ELBOW, [.222, -.195, .77], [.168, -.18, .862], WRIST], side), {
  rx: [.074, .075, .06, .052, .05, .041, .033], segments: 56, radial: 32
});
const thighPocket = () => box(.04, .1, .15, [.205, -.148, -.23], [-.1, -.17, 0], .018);
const suit = () => [torso(), neck(), thighPocket(), ...[-1, 1].flatMap(side => [leg(side), boot(side), arm(side)])];

/* ---------- head ---------- */
const HEAD = V(0, -.028, .748);
const F = V(0, -.14, 1).normalize(), U = V(0, 1, .14).normalize(), S = V(1, 0, 0);
const head = (side, up, front) => HEAD.clone().addScaledVector(S, side).addScaledVector(U, up).addScaledVector(F, front);
const facing = new Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(S, U, F));
const onHead = geometry => geometry.applyQuaternion(facing).translate(HEAD.x, HEAD.y, HEAD.z);

/** The hood: a slightly tall ball with a round opening for the face. */
function hood() {
  const open = 52 * Math.PI / 180, centre = -.14, rows = 30, around = 48, pos = [], index = [];
  // Angle 0 points out of the opening.
  const axis = V(0, centre, 1).normalize(), a = V(1, 0, 0), b = axis.clone().cross(a);
  const at = (polar, q, r = 1) => {
    const d = axis.clone().multiplyScalar(Math.cos(polar)).addScaledVector(a, Math.sin(polar) * Math.cos(q)).addScaledVector(b, Math.sin(polar) * Math.sin(q));
    return V(d.x * .098 * r, d.y * .112 * r, d.z * .106 * r);
  };
  for (let i = 0; i <= rows; i++) for (let j = 0; j < around; j++) pos.push(...at(open + (Math.PI - open - .001) * i / rows, j / around * Math.PI * 2).toArray());
  for (let i = 0; i < rows; i++) for (let j = 0; j < around; j++) {
    const p = i * around + j, r = i * around + (j + 1) % around;
    index.push(p, p + around, r, r, p + around, r + around);
  }
  const rim = [...Array(32).keys()].map(j => at(open, j / 32 * Math.PI * 2, .992));
  const bib = sweep([[0, -.055, -.015], [0, -.1, -.05], [0, -.125, -.11]], {rx: [.07, .068, .085], ry: [.07, .062, .06], up: [0, 0, 1], segments: 14, radial: 32});
  return [onHead(indexed(pos, index)), onHead(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 80, .0065, 10, true)), onHead(bib)];
}
// Only the part seen through the hood opening.
const face = () => onHead(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, 1.15).rotateX(Math.PI / 2).scale(.089, .101, .096).translate(0, -.006, .002));
const nose = () => sweep([head(0, .02, .088), head(0, -.01, .108)], {rx: [.009, .015], segments: 6, radial: 16});

function maskShape(shape, grow) {
  const w = .072 + grow, t = .032 + grow, b = -.036 - grow;
  shape.moveTo(-w, 0);
  shape.bezierCurveTo(-w, t * .9, -w * .75, t, -w * .4, t);
  shape.lineTo(w * .4, t);
  shape.bezierCurveTo(w * .75, t, w, t * .9, w, 0);
  shape.bezierCurveTo(w, b * .8, w * .75, b, w * .42, b);
  shape.bezierCurveTo(w * .22, b, w * .18, b * .45, 0, b * .45);
  shape.bezierCurveTo(-w * .18, b * .45, -w * .22, b, -w * .42, b);
  shape.bezierCurveTo(-w * .75, b, -w, b * .8, -w, 0);
  return shape;
}
const onMask = geometry => onHead(geometry.translate(0, .022, .094));
function maskFrame() {
  const s = maskShape(new Shape(), .004);
  s.holes.push(maskShape(new Path(), -.009));
  return onMask(new ExtrudeGeometry(s, {depth: .022, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2, curveSegments: 16}));
}
const maskGlass = () => onMask(new ExtrudeGeometry(maskShape(new Shape(), -.007), {depth: .004, bevelEnabled: false, curveSegments: 16}).translate(0, 0, .017));
const maskStrap = () => {
  const ring = [...Array(25).keys()].map(i => {
    const q = (50 + i / 24 * 260) * Math.PI / 180;
    return [onHead(ball(.0001, [.104 * Math.sin(q), .022 + .006 * (1 - Math.cos(q)), .112 * Math.cos(q)], [1, 1, 1], 3, 2)), q];
  }).map(([g, q]) => {
    g.computeBoundingBox();
    return [g.boundingBox.getCenter(V(0, 0, 0)), V(Math.sin(q), 0, Math.cos(q))];
  });
  return strap(ring, .022, .006, {segments: 60, radial: 10});
};

/* ---------- regulator and hoses ---------- */
const mouth = head(0, -.05, .1);
const regulator = () => [
  puck(.031, .036, head(0, -.052, .112), F, .012),
  puck(.022, .012, head(0, -.052, .134), F, .005),
  puck(.014, .03, head(0, -.05, .088), F),
  puck(.013, .03, head(-.036, -.052, .108), S)
];
const hoses = () => [
  tube([V(-.045, .106, .646), V(-.115, .12, .69), V(-.172, .075, .77), V(-.155, -.04, .84), V(-.095, -.095, .862), head(-.05, -.052, .108)], .0095, {segments: 90, radial: 14}),
  tube([V(-.022, .082, .642), V(-.1, .09, .59), V(-.2, .04, .45), V(-.208, -.1, .39), V(-.135, -.228, .372), V(-.03, -.252, .362)], .0085, {segments: 80, radial: 12}),
  puck(.012, .03, [-.035, -.251, .362], S)
];

/* ---------- suit valves, computer ---------- */
const chestValve = () => [puck(.036, .022, [0, -.237, .355], [0, 1, 0], .008), puck(.022, .02, [0, -.249, .355], [0, 1, 0], .007), puck(.009, .02, [-.018, -.245, .362], S)];
const armValve = () => {
  const n = V(.75, .66, .05).normalize(), at = V(.226, -.158, .583).addScaledVector(n, .058);
  return [puck(.031, .02, at, n, .008), puck(.022, .02, at.clone().addScaledVector(n, .01), n, .007)];
};
const elbowV = V(...ELBOW), wristV = V(...WRIST), forearm = wristV.clone().sub(elbowV).normalize();
function computer() {
  const at = V(.173, -.181, .856), up = V(0, 1, 0).addScaledVector(forearm, -forearm.y).normalize(), side = up.clone().cross(forearm);
  const turn = new THREE.Matrix4().makeBasis(side, up, forearm), q = new Quaternion().setFromRotationMatrix(turn);
  const place = (geometry, lift) => geometry.applyQuaternion(q).translate(...at.clone().addScaledVector(up, lift).toArray());
  const band = [...Array(21).keys()].map(i => {
    const a = i / 20 * Math.PI * 2, out = side.clone().multiplyScalar(Math.sin(a)).addScaledVector(up, Math.cos(a));
    return [at.clone().addScaledVector(out, .043), out];
  });
  return [place(box(.066, .028, .074, [0, 0, 0], [0, 0, 0], .012), .05), place(box(.05, .01, .056, [0, 0, 0], [0, 0, 0], .004), .066), strap(band, .03, .006, {segments: 40, radial: 10, cap: 0})];
}

/* ---------- gloves and lamp ---------- */
const finger = (points, radius = .0105) => sweep(points, {rx: [radius * 1.08, radius, radius * .9], segments: 14, radial: 12, cap: 1});
function cuff(side) {
  const w = V(side * WRIST[0], WRIST[1], WRIST[2]), d = V(side * forearm.x, forearm.y, forearm.z);
  return sweep([w.clone().addScaledVector(d, -.045), w.clone().addScaledVector(d, .012)], {rx: [.043, .037], segments: 6, radial: 24, cap: .25});
}
const leftHand = () => [
  cuff(1),
  sweep([[.14, -.173, .915], [.122, -.176, .955], [.11, -.18, 1.0]], {rx: [.031, .043, .045], ry: [.027, .022, .017], power: .8, segments: 14, radial: 24}),
  ...[0, 1, 2, 3].map(i => {
    const x = .076 + i * .023, long = [.066, .078, .074, .058][i];
    return finger([[x + .003, -.18, .99], [x - .004, -.184, 1.0 + long * .6], [x - .008, -.2, .995 + long]]);
  }),
  finger([[.107, -.18, .94], [.066, -.19, .975], [.052, -.2, 1.012]], .013)
];
const LAMP = V(-.108, -.207, .99);
const rightHand = () => [
  cuff(-1),
  sweep([[-.14, -.173, .915], [-.122, -.171, .95], [-.11, -.17, 1.005]], {rx: [.031, .042, .043], ry: [.027, .022, .019], power: .8, segments: 14, radial: 24}),
  // Four fingers wrapped round the lamp.
  ...[0, 1, 2, 3].map(i => {
    const z = .957 + i * .022;
    return finger([50, 105, 165, 225, 285].map(deg => {
      const q = deg * Math.PI / 180;
      return [LAMP.x + .036 * Math.cos(q), LAMP.y + .036 * Math.sin(q), z];
    }), .0108);
  }),
  finger([[-.135, -.178, .945], [-.15, -.2, .98], [-.141, -.214, 1.015]], .013)
];
function lamp() {
  return [
    lathe([[0, 0], [.021, .002], [.025, .012], [.025, .11], [.028, .122], [.039, .14], [.041, .147], [.041, .17], [.037, .176], [.032, .176], [.028, .165], [0, .165]],
      [LAMP.x, LAMP.y, LAMP.z - .08], [0, 0, 1], 40),
    puck(.03, .008, [LAMP.x, LAMP.y, LAMP.z + .09], [0, 0, 1])
  ];
}

/* ---------- fins ---------- */
function fin(side) {
  const x = side * .15, z = (dz, dy = 0, dx = 0) => [x + dx, .275 + dy, dz];
  return [
    sweep([z(-.555), z(-.63), z(-.71, .002)], {rx: [.058, .058, .07], ry: [.047, .04, .022], power: .75, segments: 16, radial: 28, cap: .35}),
    sweep([z(-.68), z(-.82, .005), z(-.98, .018), z(-1.11, .042)], {rx: [.066, .082, .098, .105], ry: [.016, .008, .006, .004], power: .4, segments: 36, radial: 32, cap: .2}),
    ...[-1, 1].map(edge => tube([z(-.65, .004, edge * .052), z(-.73, .006, edge * .071), z(-.85, .01, edge * .082), z(-.98, .022, edge * .095), z(-1.1, .043, edge * .101)],
      [.012, .011, .007], {segments: 36, radial: 12})),
    tube([z(-.59, 0, .057), z(-.5, -.022, .052), z(-.452, -.035), z(-.5, -.022, -.052), z(-.59, 0, -.057)], .0095, {segments: 40, radial: 10})
  ];
}


const piece = (group, ...geometry) => ({group, geometry: merge(geometry)});
const still = (name, material, bone, ...geometry) => ({name, material, bone, geometry: merge(geometry)});

export const JOINTS = {
  Hofte: [0, -.115, 0], Bryst: [0, -.115, .2], Hals: [0, -.1, .56], Hode: [0, -.05, .69],
  Overarm: [.16, -.11, .465], Underarm: [.265, -.195, .695], Hand: [.135, -.172, .925],
  Lar: [.08, -.12, -.03], Legg: [.15, -.155, -.49], Fot: [.15, .165, -.512], Finne: [.15, .285, -.86],
  Tupp: [.15, .31, -1.12], Toppen: [0, -.02, .86]
};

export function parts() {
  const sides = [["V", 1], ["H", -1]];
  return [
    {name: "Drakt", material: colour("#35485a", .05, .8), pieces: [
      piece("torso", torso(), neck()),
      ...sides.flatMap(([n, s]) => [piece("leg" + n, leg(s), boot(s)), piece("arm" + n, arm(s))])]},
    {name: "Draktpanel", material: colour("#1f2b35", .05, .8), pieces: [piece("legV", thighPocket())]},
    {name: "Stropper", material: colour("#141b20", .05, .85), pieces: [piece("torso", from("Skulderstropper", "Hofteband", "Skrittstropp", "Vektlommer"), from("Hoftespenne", "D-ringer"))]},
    still("Hette", colour("#1b252d", .05, .75), "Hode", hood()),
    still("Ansikt", colour("#b98d74", 0, .7), "Hode", face(), nose()),
    still("Maske", colour("#ff9f43", .05, .45), "Hode", maskFrame(), maskStrap()),
    still("Maskeglass", colour("#9fd4e6", .3, .35, .45), "Hode", maskGlass()),
    still("Vinge", colour("#243743", .05, .8), "Bryst", from("Vinge", "Vingesøm", "Skulderventil", "Bunnventil")),
    still("Ryggplate", colour("#aeb9c0", .6, .35), "Bryst", from("Ryggplate")),
    still("Flaske", colour("#8fa9b9", .55, .38), "Bryst", from("Flaske", "Flaskekran")),
    still("Flaskeband", colour("#141b20", .05, .85), "Bryst", from("Flaskebånd")),
    still("Forstetrinn", colour("#aeb9c0", .6, .35), "Bryst", from("Førstetrinn")),
    still("Inflator", colour("#1f272d", .1, .55), "Bryst", from("Korrugert slange", "Inflator", "Inflatorknapp", "Tømmeknapp", "Munnstykke")),
    still("Computer", colour("#c3ccd2", .5, .4), "UnderarmV", computer()),
    still("Innventil", colour("#8796a0", .5, .4), "Bryst", chestValve()),
    still("Utventil", colour("#8796a0", .5, .4), "OverarmV", armValve()),
    ...sides.map(([n, s]) => ({name: "Finne" + n, mesh: "Finne " + n, material: colour("#ff9f43", .05, .5), pieces: [piece("fin" + n, fin(s))]}))
  ];
}
export const ANCHORS = [
  ["Feste slange H", "Bryst", [-.04, .085, .645]], ["Feste slange V", "Bryst", [.04, .085, .645]],
  ["Feste munn", "Hode", head(0, -.05, .098).toArray()], ["Feste reserve", "Bryst", [0, -.205, .55]],
  ["Feste nese", "Hode", head(0, -.008, .112).toArray()], ["Feste maske topp", "Hode", head(0, .06, .108).toArray()]
];
export const FOREARM = forearm.toArray();
export const staticExtras = {regulator, hoses, lamp, from, leftHand, rightHand, part: (name, material, ...geometry) => ({name, material, geometry: merge(geometry)})};
