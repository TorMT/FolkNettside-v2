// Shared helpers for the dive models: geometry building blocks and the GLB writer.
// Run with DIVE_MODULES=<folder holding node_modules with three, @gltf-transform/* and meshoptimizer>.
import {join, resolve, dirname} from "node:path";
import {pathToFileURL, fileURLToPath} from "node:url";

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const MODULES = join(process.env.DIVE_MODULES || REPO, "node_modules");
const load = path => import(pathToFileURL(join(MODULES, path)).href);

export const THREE = await load("three/build/three.module.js");
export const {mergeGeometries, mergeVertices} = await load("three/examples/jsm/utils/BufferGeometryUtils.js");
export const {RoundedBoxGeometry} = await load("three/examples/jsm/geometries/RoundedBoxGeometry.js");
const {Document, NodeIO} = await load("@gltf-transform/core/dist/index.js");
const {ALL_EXTENSIONS} = await load("@gltf-transform/extensions/dist/index.js");
const {dedup, weld, meshopt} = await load("@gltf-transform/functions/dist/index.js");
const {MeshoptEncoder} = await load("meshoptimizer/index.js");

const {Vector3, CatmullRomCurve3, BufferGeometry, Float32BufferAttribute, LatheGeometry, Vector2, Matrix4, Quaternion} = THREE;
export const V = (x, y, z) => new Vector3(x, y, z);
const vec = p => p.isVector3 ? p.clone() : V(...p);

/** Keeps only positions and an index, so every geometry can be merged with every other one. */
export function clean(geometry) {
  const out = new BufferGeometry();
  out.setAttribute("position", geometry.getAttribute("position").clone());
  if (geometry.index) out.setIndex(Array.from(geometry.index.array));
  else out.setIndex([...Array(out.getAttribute("position").count).keys()]);
  return out;
}
export const merge = list => mergeGeometries(list.flat(Infinity).map(clean));

export function indexed(positions, index) {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(positions, 3));
  g.setIndex(index);
  return g;
}

export const curve = points => new CatmullRomCurve3(points.map(vec), false, "centripetal");

/** Value at u (0..1) of a list of numbers or arrays spread evenly, smoothly interpolated. */
export function ramp(list, u) {
  if (typeof list === "function") return list(u);
  if (!Array.isArray(list)) return list;
  const x = Math.min(list.length - 1, Math.max(0, u * (list.length - 1))), i = Math.min(list.length - 2, Math.floor(x));
  if (list.length === 1) return list[0];
  const t = x - i, p = k => list[Math.min(list.length - 1, Math.max(0, k))];
  const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2);
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
}

/**
 * A surface swept along a smooth line. Each cross section is a superellipse (power 1 = ellipse,
 * smaller = squarer) with half width rx (sideways) and half height ry (towards `up`). Ends are domed.
 */
export function sweep(points, {rx, ry = rx, up = [0, 1, 0], power = 1, segments = 48, radial = 16, cap = .8, capSteps = 4} = {}) {
  const line = Array.isArray(points) ? curve(points) : points;
  const ups = Array.isArray(up[0]) || up[0]?.isVector3 ? up.map(vec) : [vec(up)];
  const upAt = u => {
    if (ups.length === 1) return ups[0].clone();
    const x = u * (ups.length - 1), i = Math.min(ups.length - 2, Math.floor(x));
    return ups[i].clone().normalize().lerp(ups[i + 1].clone().normalize(), x - i);
  };
  const rings = [];
  let last = null;
  const frame = u => {
    const centre = line.getPointAt(u), t = line.getTangentAt(u).normalize();
    // "up" is given per control point, so look it up by curve parameter, not by length.
    let side = upAt(line.getUtoTmapping(u)).cross(t);
    if (side.lengthSq() < 1e-4) side = last ? last.clone().addScaledVector(t, -last.dot(t)) : V(1, 0, 0).cross(t);
    side.normalize(); last = side;
    return {centre, t, side, over: t.clone().cross(side).normalize(), a: ramp(rx, u), b: ramp(ry, u)};
  };
  const frames = [...Array(segments + 1).keys()].map(i => frame(i / segments));
  const dome = (f, sign) => [...Array(capSteps).keys()].map(k => {
    const q = (k + 1) / capSteps * Math.PI / 2, c = Math.max(.02, Math.cos(q)), h = Math.min(f.a, f.b) * cap * Math.sin(q);
    return {...f, centre: f.centre.clone().addScaledVector(f.t, sign * h), a: f.a * c, b: f.b * c};
  });
  rings.push(...dome(frames[0], -1).reverse(), ...frames, ...dome(frames.at(-1), 1));
  const pos = [], index = [], bend = v => Math.sign(v) * Math.abs(v) ** power;
  for (const f of rings) for (let j = 0; j < radial; j++) {
    const q = j / radial * Math.PI * 2;
    const p = f.centre.clone().addScaledVector(f.side, f.a * bend(Math.cos(q))).addScaledVector(f.over, f.b * bend(Math.sin(q)));
    pos.push(p.x, p.y, p.z);
  }
  const n = rings.length;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < radial; j++) {
    const a = i * radial + j, b = i * radial + (j + 1) % radial, c = a + radial, d = b + radial;
    index.push(a, b, c, b, d, c);
  }
  for (const [ring, flip] of [[0, true], [n - 1, false]]) {
    const centre = pos.length / 3;
    pos.push(...rings[ring].centre.toArray());
    for (let j = 0; j < radial; j++) {
      const a = ring * radial + j, b = ring * radial + (j + 1) % radial;
      if (flip) index.push(centre, b, a); else index.push(centre, a, b);
    }
  }
  return indexed(pos, index);
}

/** A flat webbing strap: points are [position, outward normal]. */
export const strap = (path, width = .05, thick = .0065, extra = {}) =>
  sweep(path.map(p => p[0]), {rx: width / 2, ry: thick / 2, up: path.map(p => p[1]), power: .35, radial: 16, cap: .5, capSteps: 2, segments: 80, ...extra});

export const tube = (points, radius, extra = {}) => sweep(points, {rx: radius, radial: 16, ...extra});

/** Turns a profile of [radius, height] around an axis from `at` in direction `axis`. */
export function lathe(profile, at = [0, 0, 0], axis = [0, 1, 0], segments = 48) {
  const g = new LatheGeometry(profile.map(p => new Vector2(p[0], p[1])), segments);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(V(0, 1, 0), vec(axis).normalize()));
  g.translate(...vec(at).toArray());
  return g;
}
/** A disc or knob with rounded edges, centred on `at`. */
export function puck(radius, height, at, axis, round = Math.min(radius, height) * .25, segments = 32) {
  const h = height / 2, k = round * .29;
  return lathe([[0, -h], [radius - round, -h], [radius - k, -h + k], [radius, -h + round], [radius, h - round], [radius - k, h - k], [radius - round, h], [0, h]], at, axis, segments);
}
/** A rounded box centred on `at`, with its own x, y and z axes turned by an Euler rotation. */
export function box(w, h, d, at, rotation = [0, 0, 0], radius = Math.min(w, h, d) * .35, segments = 3) {
  const g = new RoundedBoxGeometry(w, h, d, segments, radius);
  g.applyMatrix4(new Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation)));
  g.translate(...vec(at).toArray());
  return g;
}
export function ball(radius, at, scale = [1, 1, 1], w = 24, h = 16) {
  const g = new THREE.SphereGeometry(radius, w, h);
  g.scale(...scale); g.translate(...vec(at).toArray());
  return g;
}

/** The frame of a strap at share u of its length, the same frame that sweep() gives it. */
export function strapFrame(path) {
  const line = curve(path.map(p => p[0])), ups = path.map(p => p[1].clone().normalize());
  return u => {
    const x = line.getUtoTmapping(u) * (ups.length - 1), i = Math.min(ups.length - 2, Math.floor(x));
    const t = line.getTangentAt(u).normalize(), side = ups[i].clone().lerp(ups[i + 1], x - i).cross(t).normalize();
    return {p: line.getPointAt(u), t, side, over: t.clone().cross(side).normalize(), length: line.getLength()};
  };
}
/** A wheel or knob with grooves along its axis. */
export function knurled(radius, height, teeth, depth, at, axis) {
  const shape = new THREE.Shape();
  for (let i = 0; i <= teeth * 8; i++) {
    const a = i / (teeth * 8) * Math.PI * 2, r = radius + depth * .5 * Math.max(-1, Math.min(1, Math.cos(a * teeth) * 1.25));
    shape[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  const bevel = Math.min(.0022, height * .25);
  const g = new THREE.ExtrudeGeometry(shape, {depth: height - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 4});
  g.translate(0, 0, -(height - 2 * bevel) / 2);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(V(0, 0, 1), vec(axis).normalize()));
  return g.translate(...vec(at).toArray());
}

export const colour = (color, metalness = 0, roughness = .7, opacity = 1) => ({color, metalness, roughness, opacity});

/** Writes one mesh per part. The body name is also put in the node extras, which keeps spaces intact. */
export async function writeGlb(file, parts, {normals = true} = {}) {
  await MeshoptEncoder.ready;
  const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene("modell");
  const materials = new Map();
  let triangles = 0;
  for (const {name, geometry, material} of parts) {
    let g = mergeVertices(clean(geometry), 2e-4);
    const index = g.index.array, kept = [];
    for (let i = 0; i < index.length; i += 3) if (index[i] !== index[i + 1] && index[i + 1] !== index[i + 2] && index[i] !== index[i + 2]) kept.push(index[i], index[i + 1], index[i + 2]);
    g.setIndex(kept); g.computeVertexNormals();
    triangles += kept.length / 3;
    const id = JSON.stringify(material);
    if (!materials.has(id)) {
      const c = new THREE.Color(material.color);
      const m = doc.createMaterial(material.color).setBaseColorFactor([c.r, c.g, c.b, material.opacity])
        .setMetallicFactor(material.metalness).setRoughnessFactor(material.roughness);
      if (material.opacity < 1) m.setAlphaMode("BLEND");
      materials.set(id, m);
    }
    const accessor = (array, type) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
    const prim = doc.createPrimitive().setMaterial(materials.get(id))
      .setAttribute("POSITION", accessor(new Float32Array(g.getAttribute("position").array), "VEC3"))
      .setIndices(accessor(new Uint32Array(kept), "SCALAR"));
    // The viewer makes its own normals, so a model can leave them out and spend the bytes on detail.
    if (normals) prim.setAttribute("NORMAL", accessor(new Float32Array(g.getAttribute("normal").array), "VEC3"));
    scene.addChild(doc.createNode(name).setExtras({body: name}).setMesh(doc.createMesh(name).addPrimitive(prim)));
  }
  await doc.transform(dedup(), weld(), meshopt({encoder: MeshoptEncoder, level: "high"}));
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({"meshopt.encoder": MeshoptEncoder});
  const bytes = await io.writeBinary(doc);
  const {writeFileSync} = await import("node:fs");
  writeFileSync(file, bytes);
  console.log(file, (bytes.length / 1024).toFixed(0) + " kB", triangles, "trekanter", parts.map(p => p.name).join(", "));
}
