// Every part of the diver, shared by the rigged model and the still one. Coordinates are those of the
// still model: Y up, head towards +Z, the diver's left is +X, the hips at y = -.115.
// A part has one colour. `children` are its details in other colours; in the rigged model they are
// child meshes, so they are shown and hidden with the part.
// A part is stiff on one `bone`, or skinned with pieces [{geometry, group}], where the group names how
// the weights are found ("auto" reads them from the body).
import {THREE, V, merge, sweep, tube, lathe, puck, box, colour} from "./body-lib.mjs";
import {rig, dRing} from "./rig.mjs";
import {project, smooth} from "./sdf.mjs";
import {drysuit, harnessBed, body, ribbon, hit, ring, JOINTS, S, E, W, foreDir, GROUPS} from "./dykker-kropp.mjs";
import {head, F, U, hood, face, mask} from "./dykker-hode.mjs";
import {fin} from "./dykker-finner.mjs";

export {JOINTS, GROUPS, head, F, U};
export const FOREARM = foreDir.toArray();

// The unit is built upright; lay it on the diver's back.
const unit = new Map(rig().map(part => [part.name, part.geometry.rotateX(Math.PI / 2)]));
const from = (...names) => merge(names.map(name => unit.get(name)));
function warp(geometry, fn) {
  const p = geometry.getAttribute("position"), v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { fn(v.fromBufferAttribute(p, i)); p.setXYZ(i, v.x, v.y, v.z); }
  return geometry;
}
// The inflator and its hoses lie closer to this chest than to the one the unit was drawn for.
for (const name of ["Korrugert slange", "Inflator", "Inflatorknapp", "Tømmeknapp", "Munnstykke", "Lavtrykksslange"])
  warp(unit.get(name), v => { v.y += .037 * smooth(.1, .235, -v.y); });
warp(unit.get("Vektlommer"), v => { v.x -= Math.sign(v.x) * .026; });
warp(unit.get("Vekthåndtak"), v => { v.x -= Math.sign(v.x) * .026; });

export const C = {
  suit: colour("#3b586c", .05, .82), panel: colour("#23323d", .05, .8), seam: colour("#7b95a6", .05, .75),
  black: colour("#161d22", .05, .6), pad: colour("#141c22", .05, .65), pocket: colour("#24343f", .05, .8),
  tooth: colour("#aeb9c0", .6, .35), webbing: colour("#4b5e69", .05, .85), metal: colour("#aeb9c0", .6, .35),
  hood: colour("#161f26", .05, .72), hoodSeam: colour("#40525f", .05, .7), skin: colour("#b98d74", 0, .65),
  lip: colour("#9a615a", 0, .55), white: colour("#aeb0ab", 0, .35), iris: colour("#2a2320", 0, .3),
  orange: colour("#ff9f43", .05, .45), glass: colour("#a8d8e8", .3, .2, .3), glove: colour("#171d22", .05, .7),
  wing: colour("#243743", .05, .8), steel: colour("#8fa9b9", .55, .38), rubber: colour("#1f272d", .1, .55),
  computer: colour("#2c363d", .3, .45), screen: colour("#7fd8e8", .2, .25), valve: colour("#8796a0", .5, .4),
  fin: colour("#ff9f43", .05, .5)
};

const still = (name, material, bone, geometry, children = []) => ({name, material, bone, geometry, children});
const skin = (name, material, pieces, children = []) => ({name, material, pieces: pieces.map(([group, geometry]) => ({group, geometry})), children});
const auto = (name, material, geometry, children) => skin(name, material, [["auto", geometry]], children);

/* ---------- harness ---------- */
const laid = list => list.map(([x, y, z]) => [x, -z, y]);
function harness() {
  const shoulder = s => ribbon(harnessBed, laid([[s * .052, .44, .006], [s * .078, .51, .006], [s * .1, .565, .03], [s * .122, .575, .12], [s * .122, .54, .19],
    [s * .115, .45, .22], [s * .112, .34, .22], [s * .122, .22, .2], [s * .16, .12, .13], [s * .15, .07, .04], [s * .105, .065, .006]]), .046, .0062, {lift: .0052});
  const belt = ribbon(harnessBed, [...Array(16).keys()].map(i => { const q = i / 16 * Math.PI * 2; return [.17 * Math.sin(q), -.115 - .11 * Math.cos(q), .06]; }), .048, .0062, {closed: true, lift: .003});
  const crotch = ribbon(harnessBed, laid([[0, .06, .006], [0, -.04, .006], [0, -.12, .05], [0, -.14, .115], [0, -.11, .19], [0, -.04, .22], [0, .06, .23]]), .044, .006, {lift: .002});
  const [front, n] = hit(harnessBed, V(0, -.115, .06), V(0, -1, 0));
  const buckle = warp(from("Hoftespenne").clone(), v => { v.y += front.y - .0095 + .232; });
  const ringAt = (p, down, lift = .0125) => {
    const [q, normal] = project(harnessBed, V(...p), 0);
    return dRing(q.addScaledVector(normal, lift), V(...down).addScaledVector(normal, -normal.dot(V(...down))), normal);
  };
  const rings = [ringAt([.112, -.2, .41], [.05, 0, -1]), ringAt([-.112, -.2, .41], [-.05, 0, -1]), ringAt([.11, -.21, .055], [0, -.1, -1], .011), ringAt([0, -.05, -.14], [0, -.2, -1])];
  return {
    shoulders: merge([shoulder(1), shoulder(-1)]), belt, crotch, metal: merge([buckle, rings]),
    pockets: from("Vektlommer"), handles: from("Vekthåndtak")
  };
}

/* ---------- suit valves, computer, lamp ---------- */
export const chestAt = hit(body, V(0, -.115, .355), V(0, -1, 0));
const chestValve = () => {
  const [p, n] = chestAt, at = k => p.clone().addScaledVector(n, k);
  return merge([puck(.034, .02, at(.006), n, .008), puck(.022, .02, at(.017), n, .007), puck(.008, .022, at(.008).add(V(-.03, 0, .004)), V(-1, 0, 0))]);
};
const armAt = hit(body, S.clone().lerp(E, .5), V(.72, .68, .04));
const armValve = () => {
  const [p, n] = armAt, at = k => p.clone().addScaledVector(n, k);
  return merge([puck(.03, .018, at(.005), n, .007), puck(.021, .02, at(.015), n, .007), puck(.035, .007, at(.0015), n, .003)]);
};
function computer() {
  const axis = E.clone().lerp(W, .66), up = V(0, 1, 0).addScaledVector(foreDir, -foreDir.y).normalize(), side = up.clone().cross(foreDir);
  const [top] = hit(GROUPS.armV, axis, up);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, foreDir));
  const place = (g, lift) => g.applyQuaternion(q).translate(...top.clone().addScaledVector(up, lift).toArray());
  const band = k => ribbon(GROUPS.armV, ring(GROUPS.armV, E.clone().lerp(W, .66 + k), foreDir.toArray(), .045), .013, .0045, {closed: true, step: .007, relax: 2});
  const caseBody = place(box(.064, .024, .072, [0, 0, 0], [0, 0, 0], .01), .013);
  const bezel = place(box(.056, .006, .062, [0, 0, 0], [0, 0, 0], .0028), .025);
  const buttons = [-1, 1].map(s => place(puck(.006, .012, [0, 0, 0], [1, 0, 0]), .012).translate(...side.clone().multiplyScalar(s * .034).toArray()));
  return {body: merge([caseBody, bezel, buttons]), screen: place(box(.044, .004, .048, [0, 0, 0], [0, 0, 0], .0018), .0276), band: merge([band(-.06), band(.06)])};
}

/** A lamp on the back of the right hand, with its handle through the fist. Still model only. */
export function lamp(turn) {
  // In hand space: u towards the thumb, v out of the palm, w along the fingers.
  const P = (u, v, w) => [u, v, w];
  const parts = [
    lathe([[0, 0], [.022, .002], [.026, .012], [.026, .09], [.03, .104], [.039, .12], [.041, .128], [.041, .15], [.036, .156], [.03, .156], [.027, .146], [0, .146]], P(0, -.052, .07), [0, 0, 1], 40),
    puck(.029, .008, P(0, -.052, .218), [0, 0, 1]),
    tube([P(.052, .038, .078), P(-.052, .038, .078)], .0085, {segments: 8, radial: 12}),
    ...[-1, 1].map(s => tube([P(s * .05, .038, .078), P(s * .056, .0, .09), P(s * .044, -.03, .098), P(s * .012, -.04, .1)], .0055, {segments: 24, radial: 8}))
  ];
  return merge(parts).applyMatrix4(turn);
}

export function parts() {
  const suit = drysuit(), straps = harness(), hd = hood(), fc = face(), mk = mask(), dc = computer();
  const sides = [["V", 1], ["H", -1]];
  return [
    auto("Drakt", C.suit, suit.suit, [auto("Stovler", C.black, suit.boots), auto("Glidelasband", C.black, suit.zipTape), auto("Glidelas", C.tooth, suit.zipTeeth)]),
    auto("Draktpanel", C.panel, suit.panels, [auto("Somkant", C.seam, suit.seams), auto("Knebeskyttere", C.pad, suit.pads), auto("Larlommer", C.pocket, suit.pockets)]),
    skin("Stropper", C.webbing, [["auto", straps.shoulders], ["auto", straps.belt], ["torso", straps.crotch]],
      [skin("Spenner", C.metal, [["auto", straps.metal]]), skin("Vektlommer", C.pocket, [["torso", straps.pockets]]), skin("Vekthandtak", C.orange, [["torso", straps.handles]])]),
    still("Hette", C.hood, "Hode", hd.shell, [still("Hettesom", C.hoodSeam, "Hode", hd.seams)]),
    still("Ansikt", C.skin, "Hode", fc.skin, [still("Lepper", C.lip, "Hode", fc.lips), still("Oyne", C.white, "Hode", fc.eyes), still("Iris", C.iris, "Hode", fc.irises)]),
    still("Maske", C.orange, "Hode", mk.frame, [still("Maskeskjort", C.black, "Hode", mk.skirt), still("Maskespenner", C.metal, "Hode", mk.buckles)]),
    still("Maskeglass", C.glass, "Hode", mk.glass),
    still("Vinge", C.wing, "Bryst", from("Vinge", "Vingesøm", "Skulderventil", "Bunnventil")),
    still("Ryggplate", C.metal, "Bryst", from("Ryggplate")),
    still("Flaske", C.steel, "Bryst", from("Flaske", "Flaskekran")),
    still("Flaskeband", C.black, "Bryst", from("Flaskebånd")),
    still("Forstetrinn", C.metal, "Bryst", from("Førstetrinn")),
    still("Inflator", C.rubber, "Bryst", from("Korrugert slange", "Inflator", "Munnstykke"),
      [still("Inflatorknapp", C.orange, "Bryst", from("Inflatorknapp", "Tømmeknapp")), still("Inflatorslange", C.black, "Bryst", from("Lavtrykksslange"))]),
    still("Computer", C.computer, "UnderarmV", dc.body, [still("Computerskjerm", C.screen, "UnderarmV", dc.screen), still("Computerreim", C.black, "UnderarmV", dc.band)]),
    still("Innventil", C.valve, "Bryst", chestValve()),
    still("Utventil", C.valve, "OverarmV", armValve()),
    ...sides.map(([n, s]) => {
      const f = fin(s);
      return {...skin("Finne" + n, C.fin, [["fin" + n, f.blade]], [skin("Finnelist" + n, C.black, [["fin" + n, f.trim]]), skin("Finnestropp" + n, C.metal, [["fin" + n, f.spring]])]), mesh: "Finne " + n};
    })
  ];
}
export const ANCHORS = [
  ["Feste slange H", "Bryst", [-.04, .085, .645]], ["Feste slange V", "Bryst", [.04, .085, .645]],
  ["Feste munn", "Hode", head(0, -.049, .1).toArray()], ["Feste reserve", "Bryst", hit(body, V(0, -.105, .53), V(0, -1, .1))[0].add(V(0, -.035, 0)).toArray()],
  ["Feste nese", "Hode", head(0, -.012, .125).toArray()], ["Feste maske topp", "Hode", head(0, .056, .11).toArray()]
];
