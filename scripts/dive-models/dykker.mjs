// Writes assets/models/dykking-dykker.glb: the diver at rest in horizontal trim, with the second
// stages, hoses and lamp drawn in. Same geometry as the rigged model, one mesh and colour per name.
// Y up, head and arms towards +Z, the diver's left is +X.
//   DIVE_MODULES=<folder with node_modules> node scripts/dive-models/dykker.mjs
import {join} from "node:path";
import {THREE, REPO, V, merge, tube, puck, colour, writeGlb} from "./body-lib.mjs";
import {parts, lamp, chestAt, head, F, U, FOREARM, JOINTS, ANCHORS, C} from "./dykker-deler.mjs";
import {hand} from "./hender.mjs";
import {secondStage} from "./ventil.mjs";

const all = new Map(), child = [];
const take = p => { all.set(p.name, p.geometry || merge(p.pieces.map(x => x.geometry))); (p.children || []).forEach(take); };
parts().forEach(take);
const from = (...names) => merge(names.map(name => all.get(name)));

/* ---------- hands and lamp ---------- */
const w = V(...FOREARM), v = V(0, -1, 0).addScaledVector(w, w.y).normalize(), u = v.clone().cross(w);
const turn = new THREE.Matrix4().makeBasis(u, v, w).setPosition(V(...JOINTS.Hand));
function mirrored(g) {
  g = merge([g]).scale(-1, 1, 1);
  const index = g.index.array;
  for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
  return g;
}
const hands = [hand("apen").applyMatrix4(turn), mirrored(hand("grep").applyMatrix4(turn))];

/* ---------- second stages and hoses ---------- */
const stage = secondStage(), stagePieces = () => merge([stage.body, stage.cover]);
const facing = new THREE.Matrix4().makeBasis(V(1, 0, 0), U, F);
const bite = V(...ANCHORS.find(a => a[0] === "Feste munn")[2]), chest = V(...ANCHORS.find(a => a[0] === "Feste reserve")[2]);
const inMouth = g => g.applyMatrix4(facing).translate(bite.x, bite.y, bite.z);
const onChest = g => g.rotateX(Math.PI / 2).translate(chest.x, chest.y, chest.z);
const mouthPort = V(...stage.hose).applyMatrix4(facing).add(bite);
const chestPort = V(...stage.hose).applyAxisAngle(V(1, 0, 0), Math.PI / 2).add(chest);
const [valveAt, valveOut] = chestAt;
const suitPort = valveAt.clone().addScaledVector(valveOut, .008).add(V(-.045, 0, .004));
const hose = (points, radius) => merge([
  tube(points, radius, {segments: 80, radial: 10}),
  puck(radius * 1.45, .028, points.at(-1), V(...points.at(-1)).sub(V(...points.at(-2))).normalize())
]);
const hoses = merge([
  hose([[-.045, .106, .646], [-.12, .11, .7], [-.175, .06, .775], [-.165, -.045, .85], [-.115, -.075, .89], mouthPort.toArray()], .0095),
  hose([[-.035, .1, .645], [-.13, .08, .66], [-.172, -.04, .665], [-.145, -.165, .635], chestPort.clone().add(V(-.03, 0, .028)).toArray(), chestPort.toArray()], .0085),
  hose([[-.022, .082, .642], [-.1, .075, .57], [-.195, .02, .38], [-.205, -.1, .315], [-.135, -.228, .318], [-.065, -.252, .358], suitPort.toArray()], .008)
]);

const part = (name, material, ...geometry) => ({name, material, geometry: merge(geometry)});
await writeGlb(join(REPO, "assets/models/dykking-dykker.glb"), [
  part("Drakt", C.suit, from("Drakt")),
  part("Draktpanel", C.panel, from("Draktpanel"), from("Somkant", "Knebeskyttere", "Larlommer", "Stovler", "Glidelasband", "Glidelas")),
  part("Hette", C.hood, from("Hette"), from("Hettesom", "Maskeskjort", "Maskespenner", "Iris")),
  part("Ansikt", C.skin, from("Ansikt", "Lepper", "Oyne")),
  part("Maske", C.orange, from("Maske")),
  part("Maskeglass", colour("#9fd4e6", .3, .35, .45), from("Maskeglass")),
  part("Pusteventil", C.valve, inMouth(stagePieces()), onChest(stagePieces())),
  part("Slanger", C.black, hoses, from("Inflatorslange")),
  part("Vinge", C.wing, from("Vinge")),
  part("Stropper", C.webbing, from("Stropper", "Vektlommer", "Vekthandtak")),
  part("Ryggplate", C.metal, from("Ryggplate", "Spenner")),
  part("Flaske", C.steel, from("Flaske")),
  part("Flaskebånd", C.black, from("Flaskeband")),
  part("Førstetrinn", C.metal, from("Forstetrinn")),
  part("Inflator", C.rubber, from("Inflator", "Inflatorknapp")),
  part("Hansker", C.glove, hands),
  part("Finner", C.fin, from("FinneV", "FinnelistV", "FinnestroppV", "FinneH", "FinnelistH", "FinnestroppH")),
  part("Lykt", colour("#aeb9c0", .6, .3), mirrored(lamp(turn))),
  part("Computer", colour("#c3ccd2", .5, .4), from("Computer", "Computerskjerm", "Computerreim")),
  part("Innventil", C.valve, from("Innventil")),
  part("Utventil", C.valve, from("Utventil"))
]);
