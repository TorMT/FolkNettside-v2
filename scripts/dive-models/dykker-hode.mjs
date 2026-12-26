// Head, hood and mask. Built in head space (s to the diver's left, u up, f forwards) and then turned
// into the diver's rest pose.
import {THREE, V, merge, sweep, tube, puck, box, ball} from "./body-lib.mjs";
import {cone, ellipsoid, smin, smax, solid, cut} from "./sdf.mjs";
import {ribbon, loftRings, hit} from "./dykker-kropp.mjs";

const {Shape, Path, ExtrudeGeometry, Quaternion, Matrix4} = THREE;

export const HEAD = V(0, -.028, .748);
export const F = V(0, -.14, 1).normalize(), U = V(0, 1, .14).normalize(), Sx = V(1, 0, 0);
export const head = (s, u, f) => HEAD.clone().addScaledVector(Sx, s).addScaledVector(U, u).addScaledVector(F, f);
export const facing = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(Sx, U, F));
export const onHead = g => g.applyQuaternion(facing).translate(HEAD.x, HEAD.y, HEAD.z);

/* ---------- head shape ---------- */
const skull = ellipsoid([0, .008, -.004], [.079, .098, .094]);
const jaw = ellipsoid([0, -.036, .022], [.064, .055, .07]);
const chin = ellipsoid([0, -.07, .06], [.027, .022, .024]);
const neck = cone([0, -.02, -.02], [0, -.062, -.125], .057, .06);
const plain = (x, y, z) => smin(smin(smin(skull(x, y, z), jaw(x, y, z), .025), chin(x, y, z), .018), neck(x, y, z), .025);
const nose = cone([0, .018, .082], [0, -.016, .103], .007, .011);
const both = f => (x, y, z) => f(Math.abs(x), y, z);
const nostril = both(ellipsoid([.01, -.018, .093], [.009, .007, .009]));
const brow = both(ellipsoid([.03, .033, .077], [.027, .009, .013]));
const cheek = both(ellipsoid([.038, -.016, .062], [.022, .019, .022]));
const socket = both(ellipsoid([.031, .015, .094], [.021, .0125, .017]));
function faceField(x, y, z) {
  let d = plain(x, y, z);
  d = smin(d, brow(x, y, z), .01);
  d = smin(d, cheek(x, y, z), .02);
  d = smax(d, -socket(x, y, z), .008);
  d = smin(d, nose(x, y, z), .006);
  return smin(d, nostril(x, y, z), .005);
}
const bib = cone([0, -.03, -.045], [0, -.075, -.15], .071, .077);
const hoodField = (x, y, z) => smin(plain(x, y, z) - .0075, bib(x, y, z), .02);
const inOval = (x, y, s = 1) => 1 - ((x / (.06 * s)) ** 2 + ((y + .008) / (.084 * s)) ** 2);

export function hood() {
  const whole = solid(hoodField, [-.11, -.17, -.19], [.11, .125, .125], .0038, .00045);
  // Open for the face, and cut off where it goes into the collar.
  const [shell] = cut(whole, (x, y, z) => Math.max(Math.min(inOval(x, y) * .05, z - .025), -.137 - z));
  const rim = piping(shell, .0042);
  const seam = points => ribbon(hoodField, points, .0085, .0018, {lift: .0004, relax: 3});
  const seams = [seam([[0, .08, .065], [0, .11, .01], [0, .09, -.07], [0, .02, -.1], [0, -.04, -.11]]),
    ...[1, -1].map(s => seam([[s * .058, .058, .045], [s * .07, .07, -.03], [s * .072, .02, -.072], [s * .068, -.05, -.07], [s * .07, -.085, -.1]]))];
  return {shell: onHead(shell), seams: onHead(merge([rim, ...seams]))};
}
function piping(geometry, radius) {
  const index = geometry.index.array, pos = geometry.getAttribute("position"), edges = new Map();
  for (let i = 0; i < index.length; i += 3) for (let k = 0; k < 3; k++) {
    const a = index[i + k], b = index[i + (k + 1) % 3], key = Math.min(a, b) + "," + Math.max(a, b);
    edges.has(key) ? edges.delete(key) : edges.set(key, [a, b]);
  }
  const next = new Map([...edges.values()]), used = new Set(), out = [];
  for (const start of next.keys()) {
    let pts = [];
    for (let v = start; v !== undefined && !used.has(v); v = next.get(v)) { used.add(v); pts.push(V(0, 0, 0).fromBufferAttribute(pos, v)); }
    if (pts.length < 10) continue;
    for (let k = 0; k < 8; k++) pts = pts.map((p, i) => p.clone().multiplyScalar(2).add(pts[(i + pts.length - 1) % pts.length]).add(pts[(i + 1) % pts.length]).multiplyScalar(.25));
    const line = new THREE.CatmullRomCurve3(pts, true, "centripetal");
    out.push(new THREE.TubeGeometry(line, Math.round(line.getLength() / .007), radius, 7, true));
  }
  return merge(out);
}

export function face() {
  const whole = solid(faceField, [-.09, -.11, -.02], [.09, .11, .13], .0028, .00035);
  const [, skin] = cut(whole, (x, y, z) => Math.min(inOval(x, y, 1.16) * .05, z - .02));
  const lip = (y, w, r) => tube([[-w, y - .002, .089], [-w * .5, y, .095], [0, y - .0008, .0965], [w * .5, y, .095], [w, y - .002, .089]], r, {radial: 10, segments: 24});
  const eyes = [1, -1].map(s => ball(.0112, [s * .031, .0135, .0708]));
  const irises = [1, -1].map(s => ball(.0058, [s * .03, .0135, .0803], [1, .95, .5]));
  // Brows.
  const brows = [1, -1].map(s => tube([[s * .012, .029, .0905], [s * .03, .034, .09], [s * .048, .029, .079]], .0022, {radial: 6, segments: 14}));
  return {skin: onHead(skin), lips: onHead(merge([lip(-.04, .022, .0046), lip(-.0535, .02, .0052)])), eyes: onHead(merge(eyes)), irises: onHead(merge([irises, brows]))};
}

/* ---------- mask ---------- */
const MY = .014;
function outline(path, grow) {
  const k = 1 + grow / .07, p = (x, y) => [x * k, y * (1 + grow / .035)];
  path.moveTo(...p(0, .033));
  path.bezierCurveTo(...p(.02, .038), ...p(.052, .04), ...p(.066, .028));
  path.bezierCurveTo(...p(.078, .017), ...p(.077, -.012), ...p(.066, -.026));
  path.bezierCurveTo(...p(.052, -.042), ...p(.028, -.042), ...p(.019, -.032));
  path.bezierCurveTo(...p(.012, -.022), ...p(.008, -.016), ...p(0, -.016));
  path.bezierCurveTo(...p(-.008, -.016), ...p(-.012, -.022), ...p(-.019, -.032));
  path.bezierCurveTo(...p(-.028, -.042), ...p(-.052, -.042), ...p(-.066, -.026));
  path.bezierCurveTo(...p(-.077, -.012), ...p(-.078, .017), ...p(-.066, .028));
  path.bezierCurveTo(...p(-.052, .04), ...p(-.02, .038), ...p(0, .033));
  return path;
}
function lens(path, side, grow = 0) {
  const cx = .035, cy = .0005, k = 1 + grow / .026, p = (x, y) => [side * (cx + (x - cx) * k), cy + (y - cy) * k];
  path.moveTo(...p(.012, .02));
  path.bezierCurveTo(...p(.022, .029), ...p(.048, .029), ...p(.057, .021));
  path.bezierCurveTo(...p(.066, .012), ...p(.066, -.01), ...p(.056, -.022));
  path.bezierCurveTo(...p(.047, -.031), ...p(.031, -.03), ...p(.024, -.022));
  path.bezierCurveTo(...p(.016, -.012), ...p(.008, -.004), ...p(.008, .008));
  path.bezierCurveTo(...p(.008, .014), ...p(.009, .017), ...p(.012, .02));
  return path;
}
export function mask() {
  const shape = outline(new Shape(), 0);
  shape.holes.push(lens(new Path(), 1), lens(new Path(), -1));
  const curved = g => {
    // The frame follows the face a little: the sides sit further back.
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - 2.0 * p.getX(i) ** 2);
    return g.translate(0, MY, 0);
  };
  const frame = curved(new ExtrudeGeometry(shape, {depth: .012, bevelEnabled: true, bevelSize: .0028, bevelThickness: .004, bevelSegments: 3, curveSegments: 20}).translate(0, 0, .103));
  const rims = merge([1, -1].map(s => {
    const pts = lens(new Path(), s, .001).getPoints(14).slice(0, -1).map(p => V(p.x, p.y + MY, .119 - 2 * p.x * p.x));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 90, .0022, 8, true);
  }));
  const glass = merge([1, -1].map(s => curved(new ExtrudeGeometry(lens(new Shape(), s, .002), {depth: .003, bevelEnabled: false, curveSegments: 20}).translate(0, 0, .11))));
  // Skirt: from the back of the frame to the face, with a soft bulge.
  const edge = outline(new Path(), -.003).getSpacedPoints(64).slice(0, -1);
  const rings = edge.map(p => {
    const u = p.y + MY, back = .104 - 2 * p.x * p.x;
    const [q] = hit((x, y, z) => -faceField(x, y, z) + .0015, V(p.x * .98, u * .98, .2), V(0, 0, -1));
    const face = Math.min(back - .008, Math.max(.035, q.z));
    const at = (k, z, shrink = 0) => V(p.x * (k - shrink), MY + p.y * (k - shrink), z);
    return [at(1, back), at(1.045, (back + face) / 2), at(1.02, face - .002), at(1.02, face - .002, .09), at(1.045, (back + face) / 2, .07), at(1, back, .06)];
  });
  const skirt = loftRings(rings, true);
  const pocket = sweep([[0, .018, .098], [0, -.002, .106], [0, -.02, .108], [0, -.028, .098]], {rx: [.009, .017, .021, .013], ry: [.01, .016, .016, .007], up: [0, 0, 1], segments: 20, radial: 24, cap: .7});
  const strap = ribbon(hoodField, [[.076, .016, .07], [.09, .018, .02], [.078, .032, -.065], [0, .045, -.11], [-.078, .032, -.065], [-.09, .018, .02], [-.076, .016, .07]], .024, .0035, {lift: .002, relax: 4});
  const split = [ribbon(hoodField, [[.078, .025, -.065], [0, .072, -.095], [-.078, .025, -.065]], .011, .003, {lift: .0022})];
  const buckles = merge([1, -1].map(s => [box(.01, .03, .026, [s * .083, MY + .003, .07], [0, s * .28, 0], .004), box(.012, .016, .02, [s * .076, MY + .003, .09], [0, s * .65, 0], .004)]));
  return {frame: onHead(merge([frame, rims])), glass: onHead(glass), skirt: onHead(merge([skirt, pocket, strap, split])), buckles: onHead(buckles)};
}
