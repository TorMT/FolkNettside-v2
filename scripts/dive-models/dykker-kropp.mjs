// The drysuit: the body as one signed distance field with anatomy and fabric folds, the panels cut
// out of it, and webbing, pads and pockets laid on its surface. Rest pose: horizontal trim.
// Y up (the back), head towards +Z, the diver's left is +X, the hips at y = -.115.
import {THREE, V, merge, indexed, sweep, lathe} from "./body-lib.mjs";
import {clamp, smooth, mix, smin, smax, cone, ellipsoid, loft, project, gradient, solid, cut} from "./sdf.mjs";

export const JOINTS = {
  Hofte: [0, -.115, 0], Bryst: [0, -.115, .2], Hals: [0, -.1, .56], Hode: [0, -.05, .69],
  Overarm: [.16, -.11, .465], Underarm: [.265, -.195, .695], Hand: [.135, -.172, .925],
  Lar: [.08, -.12, -.03], Legg: [.15, -.155, -.49], Fot: [.15, .165, -.512], Finne: [.15, .285, -.86],
  Tupp: [.15, .31, -1.12]
};
const J = key => V(...JOINTS[key]);
const S = J("Overarm"), E = J("Underarm"), W = J("Hand"), K = J("Legg");
const upperDir = E.clone().sub(S).normalize(), foreDir = W.clone().sub(E).normalize();
const along = (a, b, t) => a.clone().lerp(b, t);

/* ---------- torso ---------- */
const trunk = loft([
  [0, -.118, -.105, .055, .045], [0, -.112, -.07, .13, .09], [0, -.107, -.025, .162, .108], [0, -.11, .045, .155, .102],
  [0, -.117, .13, .136, .089], [0, -.118, .21, .143, .094], [0, -.118, .3, .162, .108], [0, -.116, .39, .178, .113],
  [0, -.108, .46, .172, .098], [0, -.102, .515, .13, .08], [0, -.1, .555, .07, .062]
], [0, 1, 0], {power: 2.35, split: 3});
const glutes = [1, -1].map(s => ellipsoid([s * .07, -.072, -.045], [.078, .066, .092]));
const pecs = [1, -1].map(s => ellipsoid([s * .075, -.18, .385], [.085, .044, .07]));
const blades = [1, -1].map(s => ellipsoid([s * .085, -.05, .4], [.065, .042, .085]));
const traps = [1, -1].map(s => cone([0, -.088, .575], [s * .135, -.098, .485], .048, .045));
const neckF = cone([0, -.105, .5], [0, -.062, .665], .064, .054);
/** The back is flat where the plate lies, so it never shows through. */
const underPlate = (x, y, z) => y - (-.01 - Math.max(0, Math.abs(x) - .045) * .34) - (z < -.02 ? (-.02 - z) * 1.2 : z > .5 ? (z - .5) * 1.2 : 0);
function torso(x, y, z) {
  let d = trunk(x, y, z);
  for (const g of glutes) d = smin(d, g(x, y, z), .035);
  for (const g of pecs) d = smin(d, g(x, y, z), .04);
  for (const g of blades) d = smin(d, g(x, y, z), .04);
  for (const g of traps) d = smin(d, g(x, y, z), .045);
  d = smax(d, underPlate(x, y, z), .018);
  return smin(d, neckF(x, y, z), .025);
}

/* ---------- one arm (the left one; mirrored with |x|) ---------- */
const station = (p, a, b = a) => [p.x, p.y, p.z, a, b];
const upper = loft([
  station(along(S, E, 0), .066), station(along(S, E, .2), .061, .063), station(along(S, E, .48), .057, .062),
  station(along(S, E, .78), .05, .053), station(E, .05)
], [0, 1, 0]);
const fore = loft([
  station(E, .049), station(along(E, W, .2), .054, .051), station(along(E, W, .42), .05, .045),
  station(along(E, W, .68), .04, .035), station(along(E, W, .86), .034, .029), station(W, .032, .027)
], [0, 1, 0]);
const deltoid = ellipsoid([S.x + .004, S.y, S.z], [.07, .068, .08]);
const elbowBall = ellipsoid(E.toArray(), [.051, .051, .051]);
function armOnly(x, y, z) {
  return smin(smin(smin(deltoid(x, y, z), upper(x, y, z), .03), fore(x, y, z), .016), elbowBall(x, y, z), .012);
}

/* ---------- one leg ---------- */
const thigh = loft([
  [.078, -.118, -.02, .09, .09], [.093, -.127, -.1, .09, .093], [.115, -.142, -.21, .08, .085], [.132, -.153, -.33, .069, .072],
  [.145, -.158, -.43, .061, .062], [.15, -.155, -.49, .063, .063]
], [0, 1, 0]);
const shank = loft([
  [.15, -.155, -.49, .062, .062], [.15, -.095, -.507, .056, .06], [.15, -.04, -.498, .06, .07], [.15, .03, -.5, .054, .061],
  [.15, .1, -.51, .043, .046], [.15, .17, -.512, .044, .046]
], [0, 0, 1]);
const kneeBall = ellipsoid([K.x, K.y - .004, K.z - .004], [.068, .068, .068]);
function legOnly(x, y, z) {
  return smin(smin(thigh(x, y, z), shank(x, y, z), .02), kneeBall(x, y, z), .018);
}
const boot = loft([
  [.15, .13, -.512, .052, .052], [.15, .195, -.512, .048, .052], [.15, .248, -.525, .052, .052],
  [.15, .267, -.57, .05, .042], [.15, .275, -.63, .048, .032], [.15, .277, -.672, .04, .026]
], [0, 0, 1]);

/* ---------- folds and loose fabric ---------- */
function joint(at, a, b) {
  const u = a.clone().sub(at).normalize(), v = b.clone().sub(at).normalize();
  return {at, inner: u.clone().add(v).normalize(), axis: v.clone().sub(u).normalize()};
}
const ELBOW = joint(E, S, W), KNEE = joint(K, J("Lar"), J("Fot"));
/** Rings of folds round a joint, deepest on the side that closes. */
function creases(j, x, y, z, reach, wave, depth) {
  const rx = x - j.at.x, ry = y - j.at.y, rz = z - j.at.z, r = Math.hypot(rx, ry, rz);
  if (r > reach * 2.2) return 0;
  const s = rx * j.axis.x + ry * j.axis.y + rz * j.axis.z;
  const inner = (rx * j.inner.x + ry * j.inner.y + rz * j.inner.z) / (r || 1);
  const side = .16 + .84 * smooth(-.25, .75, inner);
  return depth * Math.exp(-((s / reach) ** 2)) * side * Math.sin(s * 2 * Math.PI / wave + 2.1 * Math.sin((rx * 41 + ry * 23 - rz * 17)));
}
/** Folds in one patch of the body: waves along `dir`, fading out from `at`. */
function patchFolds(at, dir, radius, wave, depth, x, y, z) {
  const rx = x - at[0], ry = y - at[1], rz = z - at[2], r2 = (rx * rx + ry * ry + rz * rz) / (radius * radius);
  if (r2 > 4) return 0;
  const l = Math.hypot(...dir), s = (rx * dir[0] + ry * dir[1] + rz * dir[2]) / l;
  return depth * Math.exp(-r2 * 1.4) * Math.sin(s * 2 * Math.PI / wave + 1.6 * Math.sin(rx * 37 - ry * 29 + rz * 19));
}
function folds(x, y, z) {
  const a = Math.abs(x);
  let d = creases(ELBOW, a, y, z, .058, .027, .0042) + creases(KNEE, a, y, z, .075, .033, .0045);
  d += patchFolds([.14, -.14, .41], [1, 0, 1.1], .065, .03, .0042, a, y, z);            // armpit
  d += patchFolds([.075, -.185, -.035], [.55, 0, 1], .07, .031, .0038, a, y, z);        // groin
  d += patchFolds([.13, -.13, .15], [.15, 0, 1], .075, .032, .0038, a, y, z);           // waist
  d += patchFolds([.06, -.05, -.085], [.35, .3, 1], .065, .03, .0032, a, y, z);         // under the seat
  d += patchFolds([K.x, .11, -.51], [0, 1, .18], .058, .026, .0038, a, y, z);           // above the boot
  const w = along(E, W, .8);
  d += patchFolds([w.x, w.y, w.z], foreDir.toArray(), .045, .019, .0024, a, y, z);      // wrist
  // Fabric with a little to spare.
  d += .0014 * Math.sin(a * 43 + z * 31) * Math.sin(y * 39 - z * 23) * Math.sin(z * 17 + a * 29 + y * 11);
  return d;
}
const legLoose = (x, y, z) => .004 * Math.exp(-(((z + .24) / .13) ** 2));
const armLoose = (x, y, z) => .0035 * Math.exp(-(((x - .2) ** 2 + (y + .15) ** 2 + (z - .57) ** 2) / .006));

export const GROUPS = {
  torso,
  armV: (x, y, z) => armOnly(x, y, z), armH: (x, y, z) => armOnly(-x, y, z),
  legV: (x, y, z) => smin(legOnly(x, y, z), boot(x, y, z), .012), legH: (x, y, z) => smin(legOnly(-x, y, z), boot(-x, y, z), .012)
};
/** The trunk with hips, thighs and shoulders: what the harness lies on. */
export function base(x, y, z) {
  const a = Math.abs(x);
  let d = torso(x, y, z);
  if (z < .08) d = smin(d, legOnly(a, y, z), .03);
  if (z > .34) d = smin(d, deltoid(a, y, z), .04);
  return d;
}
export const body = (x, y, z) => smoothBody(x, y, z) + folds(x, y, z);
/** The outside of the suit without its creases, and the harness's own bed: what webbing lies on. */
export const harnessBed = (x, y, z) => Math.min(base(x, y, z), smoothBody(x, y, z) + .4 * folds(x, y, z));
function smoothBody(x, y, z) {
  const a = Math.abs(x);
  let d = torso(x, y, z);
  // Legs join each other only at the crotch.
  let legs = legOnly(a, y, z) - legLoose(a, y, z);
  legs = smin(legs, boot(a, y, z), .012);
  d = smin(d, legs, .034);
  d = smin(d, armOnly(a, y, z) - armLoose(a, y, z), .034);
  return d;
}

/* ---------- panels ---------- */
const segment = (p, a, b) => {
  const d = b.clone().sub(a), t = clamp(p.clone().sub(a).dot(d) / d.lengthSq());
  return [p.distanceTo(a.clone().addScaledVector(d, t)), t];
};
/** Positive inside the panel colour: yoke and shoulders, the sides, forearms and seat. */
function panel(x, y, z) {
  const p = V(Math.abs(x), y, z), a = p.x;
  const [du, tu] = segment(p, S, E), [df, tf] = segment(p, E, W);
  const onArm = Math.min(du, df) < .082 && a > .13;
  // Shoulders: a yoke that dips towards the breastbone and runs down the top of the upper arm.
  const yoke = onArm && tu > .06 ? (.55 - tu) * .2 : Math.min(z - (.452 - .5 * Math.max(0, a - .03) * .45), .56 - z);
  const forearm = df < .085 && a > .1 && tu >= .99 ? Math.min((tf - .14) * .26, (.88 - tf) * .26) : -1;
  const sides = a < .215 ? Math.min(a - (.118 - .1 * (z - .2) ** 2 - (z < .06 ? .02 : 0)), z - .0, .42 - z) : -1;
  const seat = Math.min(-.015 - z, z + .115, y + .1 + .2 * a, .12 - a);
  return Math.max(yoke, forearm, sides, seat);
}
const bootsAt = (x, y, z) => Math.min(y - .128, -.4 - z);

/** The forearm ends inside the glove, so it can never show through it. */
const insideGloves = (x, y, z) => {
  const [d, t] = segment(V(Math.abs(x), y, z), E, W);
  return d < .075 && z > .78 ? t - .855 : -1;
};

/* ---------- surface tools ---------- */
/** Webbing or tape lying on the surface f, following it across its width. */
export function ribbon(f, points, width, thick, {lift = .0012, closed = false, step = .008, relax = 6} = {}) {
  const line = new THREE.CatmullRomCurve3(points.map(p => V(...p)), closed, "centripetal");
  const count = Math.max(8, Math.round(line.getLength() / step));
  let path = [...Array(closed ? count : count + 1).keys()].map(i => project(f, line.getPointAt(i / count), 0)[0]);
  const at = i => closed ? path[(i + path.length) % path.length] : path[Math.max(0, Math.min(path.length - 1, i))];
  for (let k = 0; k < relax; k++) path = path.map((p, i) => closed || (i && i < path.length - 1) ? project(f, p.clone().multiplyScalar(2).add(at(i - 1)).add(at(i + 1)).multiplyScalar(.25), 0, 6)[0] : p);
  const section = [[-1, -.1], [-1, .7], [-.8, 1], [-.35, 1.06], [.35, 1.06], [.8, 1], [1, .7], [1, -.1]];
  const rings = path.map((p, i) => {
    const n = gradient(f, p), t = at(i + 1).clone().sub(at(i - 1)).normalize(), side = n.clone().cross(t).normalize();
    const across = new Map();
    return section.map(([k, h]) => {
      if (!across.has(k)) across.set(k, project(f, p.clone().addScaledVector(side, k * width / 2), 0, 6));
      const [q, nq] = across.get(k);
      return q.clone().addScaledVector(nq, lift + h * thick);
    });
  });
  return loftRings(rings, closed);
}
/** A closed skin over a list of rings with the same number of points. */
export function loftRings(rings, closed = false, caps = true) {
  const n = rings[0].length, pos = rings.flat().flatMap(p => p.toArray()), index = [];
  for (let i = 0; i < rings.length - (closed ? 0 : 1); i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, b = i * n + (j + 1) % n, c = ((i + 1) % rings.length) * n + j, d = ((i + 1) % rings.length) * n + (j + 1) % n;
    index.push(a, b, c, b, d, c);
  }
  if (!closed && caps) for (const [ring, flip] of [[0, true], [rings.length - 1, false]]) for (let j = 1; j < n - 1; j++) {
    const a = ring * n, b = ring * n + j, c = b + 1;
    flip ? index.push(a, c, b) : index.push(a, b, c);
  }
  const g = indexed(pos, index);
  // Point the faces outwards, whichever way round the rings were given.
  let volume = 0;
  const p = g.getAttribute("position"), u = V(0, 0, 0), v = V(0, 0, 0), w = V(0, 0, 0), o = rings[0][0];
  for (let i = 0; i < index.length; i += 3) volume += u.fromBufferAttribute(p, index[i]).sub(o).dot(v.fromBufferAttribute(p, index[i + 1]).sub(o).cross(w.fromBufferAttribute(p, index[i + 2]).sub(o)));
  if (volume < 0) for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
  g.setIndex(index);
  return g;
}
/** The first point of the surface f met going out from `from` along `dir`, with its normal. */
export function hit(f, from, dir) {
  const d = dir.clone().normalize(), p = V(0, 0, 0);
  let lo = 0, hi = .004;
  while (hi < .4 && f(...p.copy(from).addScaledVector(d, hi).toArray()) < 0) { lo = hi; hi += .004; }
  for (let i = 0; i < 12; i++) { const t = (lo + hi) / 2; f(...p.copy(from).addScaledVector(d, t).toArray()) < 0 ? lo = t : hi = t; }
  p.copy(from).addScaledVector(d, hi);
  return [p.clone(), gradient(f, p)];
}
/**
 * A padded patch on the surface: ray(u, v) gives [from, direction] for u, v in -1..1. It is
 * `thick` high in the middle and rounds off into the surface at the edge.
 */
export function patch(f, ray, thick, {rings = 9, around = 40, power = 3.2, edge = 6, rib} = {}) {
  const out = [];
  for (let i = 1; i <= rings + 1; i++) {
    const r = i > rings ? 1.04 : Math.sin(i / rings * Math.PI / 2);
    out.push([...Array(around).keys()].map(j => {
      const q = j / around * Math.PI * 2, c = Math.cos(q), s = Math.sin(q);
      const u = r * Math.sign(c) * Math.abs(c) ** (2 / power), v = r * Math.sign(s) * Math.abs(s) ** (2 / power);
      const [from, dir] = ray(u, v), [p, n] = hit(f, from, dir);
      const h = i > rings ? -.004 : thick * (1 - Math.min(1, r) ** edge) ** .6 + .0008 + (rib ? rib(u, v) * (1 - r ** 4) : 0);
      return p.addScaledVector(n, h);
    }));
  }
  return loftRings(out);
}

/* ---------- details ---------- */
function ring(f, centre, axis, radius, count = 24) {
  const a = V(...axis).normalize(), u = (Math.abs(a.y) > .9 ? V(1, 0, 0) : V(0, 1, 0)).cross(a).normalize(), v = a.clone().cross(u);
  return [...Array(count).keys()].map(i => { const q = i / count * Math.PI * 2; return centre.clone().addScaledVector(u, Math.cos(q) * radius).addScaledVector(v, Math.sin(q) * radius).toArray(); });
}
function trim() {
  const list = [];
  for (const s of [1, -1]) {
    const g = s > 0 ? GROUPS.armV : GROUPS.armH, flip = p => V(p.x * s, p.y, p.z), fore = V(foreDir.x * s, foreDir.y, foreDir.z);
    // Wrist seals and their clamping rings.
    list.push(ribbon(g, ring(g, flip(along(E, W, .83)), fore.toArray(), .035), .03, .0035, {closed: true, step: .007, relax: 2}));
    list.push(ribbon(g, ring(g, flip(along(E, W, .755)), fore.toArray(), .038), .007, .005, {closed: true, step: .007, relax: 2}));
    const leg = s > 0 ? GROUPS.legV : GROUPS.legH;
    list.push(ribbon(leg, ring(leg, V(s * .15, .13, -.512), [0, 1, 0], .048), .022, .0045, {closed: true, step: .008, relax: 2}));
    // Ankle strap of the boot.
    list.push(ribbon(leg, ring(leg, V(s * .15, .197, -.514), [0, 1, -.15], .05), .014, .0035, {closed: true, step: .008, relax: 2}));
  }
  // Neck collar.
  list.push(ribbon(torso, ring(torso, V(0, -.083, .6), [0, .35, 1], .062), .032, .0075, {closed: true, step: .008, relax: 2}));
  return list;
}
const ZIP = [[-.115, -.2, .455], [-.075, -.23, .415], [-.02, -.23, .34], [.045, -.22, .25], [.1, -.2, .165], [.125, -.18, .12]];
function zipper() {
  const tape = ribbon(body, ZIP, .032, .0035, {lift: .0006, relax: 3});
  const teeth = ribbon(body, ZIP, .007, .0028, {lift: .0038, relax: 3});
  const [p, n] = project(body, V(...ZIP[0]), 0);
  const pull = sweep([p.clone().addScaledVector(n, .01).toArray(), p.clone().addScaledVector(n, .012).add(V(.012, 0, -.032)).toArray()], {rx: [.005, .008], ry: [.003, .002], up: n.toArray(), segments: 6, radial: 8});
  return {tape, teeth: merge([teeth, pull])};
}
/** Thin piping along the open edges of a cut panel. */
function piping(geometry, radius = .0019) {
  const index = geometry.index.array, pos = geometry.getAttribute("position"), nor = geometry.getAttribute("normal"), edges = new Map();
  for (let i = 0; i < index.length; i += 3) for (let k = 0; k < 3; k++) {
    const a = index[i + k], b = index[i + (k + 1) % 3], key = Math.min(a, b) + "," + Math.max(a, b);
    edges.has(key) ? edges.delete(key) : edges.set(key, [a, b]);
  }
  const next = new Map([...edges.values()]), lines = [], used = new Set();
  for (const start of next.keys()) {
    if (used.has(start)) continue;
    const line = [];
    for (let v = start; v !== undefined && !used.has(v); v = next.get(v)) { used.add(v); line.push(v); }
    if (line.length > 4) lines.push(line);
  }
  return merge(lines.map(line => {
    let pts = line.map(v => V(0, 0, 0).fromBufferAttribute(pos, v).addScaledVector(V(0, 0, 0).fromBufferAttribute(nor, v), .0006));
    for (let k = 0; k < 6; k++) pts = pts.map((p, i) => p.clone().multiplyScalar(2).add(pts[(i + pts.length - 1) % pts.length]).add(pts[(i + 1) % pts.length]).multiplyScalar(.25));
    const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal");
    return new THREE.TubeGeometry(curve, Math.max(8, Math.round(curve.getLength() / .012)), radius, 5, true);
  }));
}
function kneePads() {
  const front = KNEE.inner.clone().negate(), tall = KNEE.axis.clone(), wide = V(1, 0, 0);
  return [1, -1].map(s => {
    const f = s > 0 ? GROUPS.legV : GROUPS.legH, centre = V(s * K.x, K.y + .008, K.z + .008);
    const ray = (u, v) => [centre, front.clone().addScaledVector(wide, u * .85).addScaledVector(tall, v * 1.2)];
    return patch(f, ray, .0095, {rings: 11, around: 44, rib: (u, v) => Math.abs(u) < .62 && Math.abs(v) < .8 ? .0032 * Math.max(0, Math.cos(v * 9.5)) ** 2 : 0});
  });
}
function pockets() {
  return [1, -1].flatMap(s => {
    const f = s > 0 ? GROUPS.legV : GROUPS.legH;
    // Out and a little back on the thigh.
    const out = V(s, -.12, 0).normalize(), tall = V(0, 0, 1), deep = V(0, 1, 0);
    const ray = (cz, hz, spread) => (u, v) => [V(s * (.115 - (cz + v * hz + .22) * .2), -.14, cz + v * hz), out.clone().addScaledVector(deep, u * spread)];
    return [patch(f, ray(-.255, .078, .85), .019, {power: 5, edge: 10}), patch(f, ray(-.196, .032, .94), .025, {power: 6, edge: 12, rings: 8})];
  });
}

/** All the fabric parts: {suit, panels, seams, black, teeth, pads, pockets}. */
export function drysuit() {
  const whole = solid(body, [-.36, -.31, -.75], [.36, .36, .96], .0046, .00055);
  const [notBoots, boots] = cut(whole, bootsAt);
  const [inSight] = cut(notBoots, insideGloves);
  const [suit, panels] = cut(inSight, panel);
  const zip = zipper();
  return {
    suit, panels, seams: piping(panels), boots: merge([boots, ...trim()]), zipTape: zip.tape, zipTeeth: zip.teeth,
    pads: merge(kneePads()), pockets: merge(pockets())
  };
}
export {S, E, W, K, foreDir, upperDir, torso, ring};
