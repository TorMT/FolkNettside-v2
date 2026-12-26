// Writes assets/models/dykking-vest.glb: a backplate and wing with a single cylinder.
//   DIVE_MODULES=<folder with node_modules> node scripts/dive-models/vest.mjs
import {join} from "node:path";
import {THREE, REPO, V, merge, strapFrame, colour, writeGlb} from "./body-lib.mjs";
import {rig, STRAPS} from "./rig.mjs";

/** A raised woven edge along both sides of each strap, with a line of stitches inside it. */
function trim(straps) {
  return straps.flatMap(({path, width, thick}) => {
    const frame = strapFrame(path), length = frame(0).length;
    const at = (u, across, out) => { const f = frame(u); return f.p.addScaledVector(f.side, across).addScaledVector(f.over, out); };
    const edges = [-1, 1].map(s => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(90).keys()].map(i => at(i / 89, s * (width / 2 - .0012), 0))),
      Math.round(length * 150), thick / 2 + .0006, 6, false));
    const thread = [-1, 1].flatMap(s => [...Array(Math.floor(length / .0105)).keys()].map(i => {
      const u = (i + .5) * .0105 / length, f = frame(u);
      const g = new THREE.BoxGeometry(.0056, .0016, .0014);
      g.applyMatrix4(new THREE.Matrix4().makeBasis(f.t, f.side, f.over));
      const p = at(u, s * (width / 2 - .0085), thick / 2 + .0003);
      return g.translate(p.x, p.y, p.z);
    }));
    return [...edges, ...thread];
  });
}
/** Two hidden triangles give a piece the bounding box of its host, so both move alike when pulled apart. */
function follow(geometry, host) {
  geometry.computeBoundingBox(); host.computeBoundingBox();
  const box = geometry.boundingBox.clone().union(host.boundingBox);
  const ends = [box.min, box.max].map(p => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([...p.toArray(), ...p.toArray(), ...p.toArray()], 3));
    g.setIndex([0, 1, 2]);
    return g;
  });
  return merge([geometry, ...ends]);
}

const parts = rig({fine: true}), by = new Map(parts.map(part => [part.name, part]));
const thread = colour("#607787", .05, .78);
const companions = [["Skulderkant", "Skulderstropper", STRAPS.shoulder], ["Beltekant", "Hofteband", STRAPS.belt], ["Skrittkant", "Skrittstropp", STRAPS.crotch]]
  .map(([name, host, straps]) => ({name, host, material: thread, geometry: follow(merge(trim(straps())), by.get(host).geometry)}));
companions.push({name: "Lommekant", host: "Vektlommer", material: by.get("Lommekant").material, geometry: follow(by.get("Lommekant").geometry, by.get("Vektlommer").geometry)});

// The viewer's extra spread depends on the place in the list, five apart moving alike: keep each edge with its strap.
const free = parts.filter(part => part.name !== "Lommekant"), order = [], waiting = [...companions];
while (free.length || waiting.length) {
  const slot = order.length % 5;
  const i = waiting.findIndex(item => { const host = order.findIndex(part => part.name === item.host); return host >= 0 && (host % 5 === slot || !free.length); });
  order.push(i >= 0 ? waiting.splice(i, 1)[0] : free.length ? free.shift() : waiting.shift());
}
await writeGlb(join(REPO, "assets/models/dykking-vest.glb"), order, {normals: false});
