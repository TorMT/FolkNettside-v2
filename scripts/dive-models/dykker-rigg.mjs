// Writes assets/models/dykking-dykker-rigg.glb: the diver with a skeleton, for poses and animation.
// All bones have zero rotation in the rest pose (horizontal trim). Origin in the middle of the hips.
//   DIVE_MODULES=<folder with node_modules> node scripts/dive-models/dykker-rigg.mjs
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {writeFileSync} from "node:fs";
import {THREE, V, REPO, colour, clean, mergeVertices, mergeGeometries} from "./body-lib.mjs";
import {parts, JOINTS, GROUPS, ANCHORS, FOREARM, C} from "./dykker-deler.mjs";
import {hand, HAND_SHAPES, PALM} from "./hender.mjs";
import {secondStage} from "./ventil.mjs";

const load = path => import(pathToFileURL(join(process.env.DIVE_MODULES || REPO, "node_modules", path)).href);
const {Document, NodeIO} = await load("@gltf-transform/core/dist/index.js");
const {ALL_EXTENSIONS, EXTMeshoptCompression, KHRMeshQuantization} = await load("@gltf-transform/extensions/dist/index.js");
const {dedup, reorder, prune} = await load("@gltf-transform/functions/dist/index.js");
const {MeshoptEncoder} = await load("meshoptimizer/index.js");
await MeshoptEncoder.ready;

const HIP = V(0, -.115, 0);
const at = p => V(...p).sub(HIP);
const flipX = p => [-p[0], p[1], p[2]];

/* ---------- skeleton ---------- */
const BONES = [["Hofte", null, JOINTS.Hofte], ["Bryst", "Hofte", JOINTS.Bryst], ["Hals", "Bryst", JOINTS.Hals], ["Hode", "Hals", JOINTS.Hode]];
for (const [n, s] of [["V", 1], ["H", -1]]) {
  const p = key => s > 0 ? JOINTS[key] : flipX(JOINTS[key]);
  BONES.push(["Overarm" + n, "Bryst", p("Overarm")], ["Underarm" + n, "Overarm" + n, p("Underarm")], ["Hand" + n, "Underarm" + n, p("Hand")]);
  BONES.push(["Lar" + n, "Hofte", p("Lar")], ["Legg" + n, "Lar" + n, p("Legg")], ["Fot" + n, "Legg" + n, p("Fot")], ["Finne" + n, "Fot" + n, p("Finne")]);
}
const bone = name => BONES.findIndex(b => b[0] === name);

/* ---------- weights ---------- */
const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const J = key => V(...JOINTS[key]);
const along = (a, b) => J(b).sub(J(a)).normalize();
const joint = (key, before, after, width, shift = 0) => ({at: J(key), axis: along(before, key).add(along(key, after)).normalize(), width, shift});
const CHAINS = {
  torso: [["Hofte", "Bryst", "Hals", "Hode"], [{at: J("Bryst"), axis: V(0, 0, 1), width: .13, shift: -.02}, {at: V(0, -.1, .6), axis: V(0, .3, 1).normalize(), width: .04, shift: 0}, {at: J("Hode"), axis: V(0, .35, 1).normalize(), width: .04, shift: 0}]],
  arm: [["Bryst", "Overarm", "Underarm", "Hand"], [{at: J("Overarm"), axis: along("Overarm", "Underarm"), width: .06, shift: .025}, joint("Underarm", "Overarm", "Hand", .065), {at: J("Hand"), axis: along("Underarm", "Hand"), width: .022, shift: -.012}]],
  leg: [["Hofte", "Lar", "Legg", "Fot"], [{at: J("Lar"), axis: along("Lar", "Legg"), width: .085, shift: .035}, joint("Legg", "Lar", "Fot", .085), joint("Fot", "Legg", "Finne", .04)]],
  fin: [["Fot", "Finne"], [{at: J("Finne"), axis: along("Finne", "Tupp"), width: .11, shift: 0}]]
};
/** Weights of a chain at a point given in the diver's left half. */
function chain(kind, p, side) {
  const [names, joints] = CHAINS[kind];
  const out = [];
  let rest = 1;
  names.forEach((name, i) => {
    const j = joints[i];
    const t = j ? smooth(j.shift - j.width, j.shift + j.width, p.clone().sub(j.at).dot(j.axis)) : 0;
    const full = ["Hofte", "Bryst", "Hals", "Hode"].includes(name) ? name : name + side;
    if (rest * (1 - t) > .001) out.push([bone(full), rest * (1 - t)]);
    rest *= t;
  });
  return out;
}
function weights(group, p) {
  if (group === "auto") return blend(p);
  const side = group.at(-1) === "H" ? "H" : "V", kind = group === "torso" ? "torso" : group.slice(0, -1);
  return chain(kind, V(group === "torso" ? p.x : Math.abs(p.x), p.y, p.z), side);
}

const memo = new Map();
/** Weights read from the body: the nearer a limb is, the more it decides. */
function blend(p) {
  const key = p.x.toFixed(4) + p.y.toFixed(4) + p.z.toFixed(4);
  if (memo.has(key)) return memo.get(key).map(x => [...x]);
  const found = Object.entries(GROUPS).map(([group, f]) => [group, f(p.x, p.y, p.z)]);
  const near = Math.min(...found.map(x => x[1])), sum = new Map();
  let total = 0;
  for (const [group, d] of found) {
    const g = Math.exp(-(d - near) / .011);
    if (g < .02) continue;
    total += g;
    for (const [b, v] of weights(group, p)) sum.set(b, (sum.get(b) || 0) + v * g);
  }
  const out = [...sum].map(([b, v]) => [b, v / total]);
  memo.set(key, out);
  return out.map(x => [...x]);
}

/* ---------- writer ---------- */
const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene("modell");
const accessor = (array, type, normalized = false) => doc.createAccessor().setType(type).setArray(array).setNormalized(normalized).setBuffer(buffer);
const materials = new Map();
function material(m) {
  const id = JSON.stringify(m);
  if (!materials.has(id)) {
    const c = new THREE.Color(m.color);
    const out = doc.createMaterial(m.color).setBaseColorFactor([c.r, c.g, c.b, m.opacity]).setMetallicFactor(m.metalness).setRoughnessFactor(m.roughness);
    if (m.opacity < 1) out.setAlphaMode("BLEND");
    materials.set(id, out);
  }
  return materials.get(id);
}
const node = (name, translation = [0, 0, 0]) => doc.createNode(name).setExtras({body: name}).setTranslation(translation);
/** Rounds away the last mantissa bits: invisible (below 0.05 mm) and compresses far better. */
function trim(values, bits = 9) {
  const f = new Float32Array(values), u = new Uint32Array(f.buffer), half = 1 << (bits - 1), mask = ~((1 << bits) - 1);
  for (let i = 0; i < u.length; i++) u[i] = Math.abs(f[i]) < 1e-5 ? 0 : (u[i] + half) & mask;
  return f;
}
let triangles = 0;
/** A primitive from a geometry, moved by `shift`; `skin` is a function from the unmoved point to weights. */
function primitive(geometry, mat, shift, skin) {
  const pos = geometry.getAttribute("position"), nor = geometry.getAttribute("normal"), index = geometry.index.array, p = V(0, 0, 0);
  const P = new Float32Array(pos.count * 3), N = new Int8Array(pos.count * 3), J4 = new Uint8Array(pos.count * 4), W4 = new Uint8Array(pos.count * 4);
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (skin) {
      const list = skin(p.clone(), i).sort((a, b) => b[1] - a[1]).slice(0, 4), total = list.reduce((s, x) => s + x[1], 0);
      const w = list.map(x => Math.round(x[1] / total * 255));
      w[0] += 255 - w.reduce((s, x) => s + x, 0);
      list.forEach((x, k) => { J4[i * 4 + k] = w[k] ? x[0] : 0; W4[i * 4 + k] = w[k]; });
    }
    p.add(shift).toArray(P, i * 3);
    for (let k = 0; k < 3; k++) N[i * 3 + k] = Math.round(Math.max(-1, Math.min(1, nor.array[i * 3 + k])) * 127);
  }
  triangles += index.length / 3;
  const prim = doc.createPrimitive().setMaterial(material(mat)).setAttribute("POSITION", accessor(trim(P), "VEC3")).setAttribute("NORMAL", accessor(N, "VEC3", true))
    .setIndices(accessor(pos.count > 65535 ? new Uint32Array(index) : new Uint16Array(index), "SCALAR"));
  if (skin) prim.setAttribute("JOINTS_0", accessor(J4, "VEC4")).setAttribute("WEIGHTS_0", accessor(W4, "VEC4", true));
  return prim;
}
/** Geometry with normals: those it brings, or smooth ones computed here. */
function ready(geometry) {
  if (geometry.getAttribute("normal") && geometry.index) return geometry;
  const g = mergeVertices(clean(geometry), 2e-4), index = g.index.array, kept = [];
  for (let i = 0; i < index.length; i += 3) if (index[i] !== index[i + 1] && index[i + 1] !== index[i + 2] && index[i] !== index[i + 2]) kept.push(index[i], index[i + 1], index[i + 2]);
  g.setIndex(kept); g.computeVertexNormals();
  return g;
}

const boneNodes = BONES.map(([name, parent, p]) => node(name, at(p).sub(parent ? at(BONES[bone(parent)][2]) : V(0, 0, 0)).toArray()));
BONES.forEach(([, parent], i) => parent ? boneNodes[bone(parent)].addChild(boneNodes[i]) : scene.addChild(boneNodes[i]));
const inverse = new Float32Array(BONES.length * 16);
BONES.forEach(([, , p], i) => new THREE.Matrix4().makeTranslation(...at(p).negate().toArray()).toArray(inverse, i * 16));
const skin = doc.createSkin("skjelett").setSkeleton(boneNodes[0]).setInverseBindMatrices(accessor(inverse, "MAT4"));
boneNodes.forEach(n => skin.addJoint(n));

function skinned({name, material: mat, pieces, mesh}) {
  // One primitive per mesh, so three gets one SkinnedMesh with the part's name.
  const geometries = pieces.map(piece => ({g: ready(piece.geometry), group: piece.group}));
  const merged = mergeGeometries(geometries.map(x => withNormals(x.g)));
  let start = 0;
  const ranges = geometries.map(x => [start, start += x.g.getAttribute("position").count, x.group]);
  const prim = primitive(merged, mat, HIP.clone().negate(), (p, i) => weights(ranges.find(r => i >= r[0] && i < r[1])[2], p));
  return node(mesh || name).setExtras({body: name}).setMesh(doc.createMesh(mesh || name).addPrimitive(prim)).setSkin(skin);
}
/** Only position, normal and index, so that pieces can be merged. */
function withNormals(g) {
  const out = clean(g);
  out.setAttribute("normal", g.getAttribute("normal").clone());
  return out;
}

/** A stiff mesh in the coordinates of its bone. */
function fixed({name, material: mat, bone: boneName, geometry}) {
  const i = bone(boneName), prim = primitive(ready(geometry), mat, V(...BONES[i][2]).negate());
  return node(name).setMesh(doc.createMesh(name).addPrimitive(prim));
}
/** A part with its details as child meshes, in the scene (skinned) or on its bone. */
function add(part) {
  const build = p => p.bone ? fixed(p) : skinned(p);
  const main = build(part);
  for (const child of part.children || []) main.addChild(build(child));
  part.bone ? boneNodes[bone(part.bone)].addChild(main) : scene.addChild(main);
}
function anchor(name, boneName, p) {
  const i = bone(boneName);
  boneNodes[i].addChild(node(name, V(...p).sub(V(...BONES[i][2])).toArray()));
}

for (const part of parts()) add(part);
for (const [name, boneName, p] of ANCHORS) anchor(name, boneName, p);

/* ---------- hands ---------- */
const w = V(...FOREARM), v = V(0, -1, 0).addScaledVector(w, w.y).normalize(), u = v.clone().cross(w);
const turn = new THREE.Matrix4().makeBasis(u, v, w).setPosition(V(...JOINTS.Hand));
for (const shape of HAND_SHAPES) {
  const left = hand(shape).applyMatrix4(turn), right = left.clone().scale(-1, 1, 1);
  const index = right.index.array;
  for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
  add({name: `Hand ${shape} V`, material: C.glove, bone: "HandV", geometry: left});
  add({name: `Hand ${shape} H`, material: C.glove, bone: "HandH", geometry: right});
}
const palm = V(...PALM).applyMatrix4(turn).toArray();
anchor("Feste handflate V", "HandV", palm);
anchor("Feste handflate H", "HandH", flipX(palm));

/* ---------- loose second stages ---------- */
const stage = secondStage();
for (const [name, mat] of [["Hovedventil", colour("#8796a0", .5, .4)], ["Reserve", colour("#ff9f43", .05, .45)]]) {
  // Two meshes under one node: the reserve is orange all over its cover, the primary is metal.
  const group = node(name);
  const bodyMat = colour(name === "Reserve" ? "#20272c" : "#3a454d", .15, .5);
  group.setMesh(doc.createMesh(name).addPrimitive(primitive(ready(stage.body), bodyMat, V(0, 0, 0))).addPrimitive(primitive(ready(stage.cover), mat, V(0, 0, 0))));
  group.addChild(node(`Feste ${name.toLowerCase()} slange`, stage.hose));
  scene.addChild(group);
}

doc.createExtension(KHRMeshQuantization).setRequired(true);
await doc.transform(reorder({encoder: MeshoptEncoder, target: "size"}));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method: EXTMeshoptCompression.EncoderMethod.QUANTIZE});
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({"meshopt.encoder": MeshoptEncoder});
const bytes = await io.writeBinary(doc);
const file = join(REPO, "assets/models/dykking-dykker-rigg.glb");
writeFileSync(file, bytes);
console.log(file, (bytes.length / 1024).toFixed(0) + " kB", triangles, "trekanter");
