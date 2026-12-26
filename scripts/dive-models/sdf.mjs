// Organic shapes for the diver: signed distance fields, a surface-nets mesher, simplification and
// helpers that lay webbing and patches exactly on a surface.
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {THREE, V, indexed, REPO} from "./body-lib.mjs";

const {MeshoptSimplifier} = await import(pathToFileURL(join(process.env.DIVE_MODULES || REPO, "node_modules/meshoptimizer/index.js")).href);
await MeshoptSimplifier.ready;

export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
export const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

/** A capsule from a to b whose radius goes from ra to rb. */
export function cone(a, b, ra, rb = ra) {
  const [ax, ay, az] = a, dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, l2 = dx * dx + dy * dy + dz * dz;
  return (x, y, z) => {
    const px = x - ax, py = y - ay, pz = z - az, t = clamp((px * dx + py * dy + pz * dz) / l2);
    return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t);
  };
}
export function ellipsoid(c, r, turn) {
  const q = turn ? new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)).invert() : null, v = new THREE.Vector3();
  return (x, y, z) => {
    let px = x - c[0], py = y - c[1], pz = z - c[2];
    if (q) { v.set(px, py, pz).applyQuaternion(q); px = v.x; py = v.y; pz = v.z; }
    const k0 = Math.hypot(px / r[0], py / r[1], pz / r[2]), k1 = Math.hypot(px / r[0] ** 2, py / r[1] ** 2, pz / r[2] ** 2);
    return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1;
  };
}
/**
 * A tube of elliptical cross sections. Each station is [x, y, z, a, b]: a across (the side axis),
 * b towards `up`. Stations are smoothly subdivided.
 */
export function loft(stations, up = [0, 1, 0], {split = 4, power = 2} = {}) {
  const at = k => stations[Math.max(0, Math.min(stations.length - 1, k))];
  const pts = [];
  for (let i = 0; i < stations.length - 1; i++) for (let s = 0; s < split; s++) {
    const t = s / split, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    pts.push(b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
  }
  pts.push(stations.at(-1));
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1], d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]), len = d.length();
    d.normalize();
    const side = V(...up).cross(d).normalize(), over = d.clone().cross(side);
    segs.push({p, q, d, side, over, len});
  }
  return (x, y, z) => {
    let best = 1e9;
    for (const {p, q, d, side, over, len} of segs) {
      const rx = x - p[0], ry = y - p[1], rz = z - p[2];
      const along = rx * d.x + ry * d.y + rz * d.z, t = clamp(along / len);
      const lx = rx - d.x * t * len, ly = ry - d.y * t * len, lz = rz - d.z * t * len;
      const a = p[3] + (q[3] - p[3]) * t, b = p[4] + (q[4] - p[4]) * t, m = a < b ? a : b;
      const u = lx * side.x + ly * side.y + lz * side.z, w = lx * over.x + ly * over.y + lz * over.z, e = lx * d.x + ly * d.y + lz * d.z;
      let n = Math.abs(u / a), o = Math.abs(w / b);
      n = power === 2 ? n * n : n ** power; o = power === 2 ? o * o : o ** power;
      const r = power === 2 ? Math.sqrt(n + o + (e / m) ** 2) : (n + o + Math.abs(e / m) ** power) ** (1 / power);
      const dist = (r - 1) * m;
      if (dist < best) best = dist;
    }
    return best;
  };
}
export const union = (k, ...list) => (x, y, z) => { let d = list[0](x, y, z); for (let i = 1; i < list.length; i++) d = smin(d, list[i](x, y, z), k); return d; };

export function gradient(f, p, e = 6e-4) {
  return V(f(p.x + e, p.y, p.z) - f(p.x - e, p.y, p.z), f(p.x, p.y + e, p.z) - f(p.x, p.y - e, p.z), f(p.x, p.y, p.z + e) - f(p.x, p.y, p.z - e)).normalize();
}
/** The closest point of the surface f = offset, with its normal. */
export function project(f, p, offset = 0, steps = 10) {
  const q = p.clone();
  let n = gradient(f, q);
  for (let i = 0; i < steps; i++) {
    const d = f(q.x, q.y, q.z) - offset;
    q.addScaledVector(n, -d * .85);
    n = gradient(f, q);
    if (Math.abs(d) < 1e-4) break;
  }
  return [q, n];
}

/** Surface nets over the box [min, max] with cells of size h. */
export function mesh(f, min, max, h) {
  const n = [0, 1, 2].map(i => Math.ceil((max[i] - min[i]) / h) + 2), [nx, ny, nz] = n;
  const grid = new Float32Array(nx * ny * nz), B = 6, id = (i, j, k) => i + nx * (j + ny * k);
  for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
    const centre = f(min[0] + (bi + B / 2) * h, min[1] + (bj + B / 2) * h, min[2] + (bk + B / 2) * h);
    const far = Math.abs(centre) > B * h * 1.7;
    for (let k = bk; k < Math.min(nz, bk + B); k++) for (let j = bj; j < Math.min(ny, bj + B); j++) for (let i = bi; i < Math.min(nx, bi + B); i++)
      grid[id(i, j, k)] = far ? centre : f(min[0] + i * h, min[1] + j * h, min[2] + k * h);
  }
  const vert = new Int32Array(nx * ny * nz).fill(-1), pos = [];
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(c => [c & 1, c >> 1 & 1, c >> 2 & 1]);
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = corners.map(c => grid[id(i + c[0], j + c[1], k + c[2])]);
    const inside = v.filter(x => x < 0).length;
    if (!inside || inside === 8) continue;
    let sx = 0, sy = 0, sz = 0, count = 0;
    for (const [a, b] of edges) if ((v[a] < 0) !== (v[b] < 0)) {
      const t = v[a] / (v[a] - v[b]);
      sx += mix(corners[a][0], corners[b][0], t); sy += mix(corners[a][1], corners[b][1], t); sz += mix(corners[a][2], corners[b][2], t); count++;
    }
    vert[id(i, j, k)] = pos.length / 3;
    pos.push(min[0] + (i + sx / count) * h, min[1] + (j + sy / count) * h, min[2] + (k + sz / count) * h);
  }
  const index = [], step = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = id(i, j, k);
    for (let axis = 0; axis < 3; axis++) {
      const a = grid[o] < 0, b = grid[o + step[axis]] < 0;
      if (a === b) continue;
      const u = step[(axis + 1) % 3], w = step[(axis + 2) % 3];
      const q = [vert[o - u - w], vert[o - w], vert[o], vert[o - u]];
      if (q.some(x => x < 0)) continue;
      if (!a) q.reverse();
      index.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
  }
  return indexed(pos, index);
}

/** Fewer triangles; `error` is the largest distance in metres the surface may move. */
export function simplify(geometry, error, target = 0) {
  const pos = new Float32Array(geometry.getAttribute("position").array), index = new Uint32Array(geometry.index.array);
  const [out] = MeshoptSimplifier.simplify(index, pos, 3, Math.floor(target) * 3, error, ["ErrorAbsolute"]);
  const map = new Map(), p = [], i = [];
  for (const v of out) {
    if (!map.has(v)) { map.set(v, p.length / 3); p.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); }
    i.push(map.get(v));
  }
  return indexed(p, i);
}
/** Normals taken from the field, so the shading stays smooth after simplification. */
export function fieldNormals(geometry, f) {
  const pos = geometry.getAttribute("position"), normals = new Float32Array(pos.count * 3), p = V(0, 0, 0);
  for (let i = 0; i < pos.count; i++) gradient(f, p.fromBufferAttribute(pos, i), 1.2e-3).toArray(normals, i * 3);
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return geometry;
}
export function solid(f, min, max, h, error, target) {
  const g = simplify(mesh(f, min, max, h), error, target);
  const pos = g.getAttribute("position"), p = V(0, 0, 0);
  for (let i = 0; i < pos.count; i++) { const [q] = project(f, p.fromBufferAttribute(pos, i), 0, 3); pos.setXYZ(i, q.x, q.y, q.z); }
  return fieldNormals(g, f);
}
/**
 * Cuts a mesh along the zero line of `where` and returns [outside (where <= 0), inside (where > 0)],
 * so a coloured panel has a clean edge and follows the surface exactly.
 */
export function cut(geometry, where) {
  const pos = geometry.getAttribute("position"), nor = geometry.getAttribute("normal"), index = geometry.index.array;
  const P = [], N = [];
  for (let i = 0; i < pos.count; i++) { P.push([pos.getX(i), pos.getY(i), pos.getZ(i)]); N.push([nor.getX(i), nor.getY(i), nor.getZ(i)]); }
  const value = P.map(p => where(...p) || -1e-9), crossings = new Map(), sides = [[], []];
  const cross = (a, b) => {
    const key = a < b ? a + "," + b : b + "," + a;
    if (!crossings.has(key)) {
      // Bisection, because the region is not linear along the edge.
      let lo = 0, hi = 1;
      for (let k = 0; k < 12; k++) { const t = (lo + hi) / 2, v = where(...P[a].map((x, i) => mix(x, P[b][i], t))); (v > 0) === (value[a] > 0) ? lo = t : hi = t; }
      const t = clamp((lo + hi) / 2, .04, .96);
      crossings.set(key, P.length);
      P.push(P[a].map((x, i) => mix(x, P[b][i], t)));
      const n = N[a].map((x, i) => mix(x, N[b][i], t)), l = Math.hypot(...n);
      N.push(n.map(x => x / l));
    }
    return crossings.get(key);
  };
  for (let i = 0; i < index.length; i += 3) {
    const t = [index[i], index[i + 1], index[i + 2]], s = t.map(v => value[v] > 0);
    if (s[0] === s[1] && s[1] === s[2]) { sides[+s[0]].push(...t); continue; }
    const k = s[0] !== s[1] && s[0] !== s[2] ? 0 : s[1] !== s[0] && s[1] !== s[2] ? 1 : 2;
    const [a, b, c] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]], ab = cross(a, b), ac = cross(a, c);
    sides[+s[k]].push(a, ab, ac);
    sides[1 - +s[k]].push(ab, b, c, ab, c, ac);
  }
  return sides.map(list => {
    const map = new Map(), p = [], n = [], out = [];
    for (const v of list) {
      if (!map.has(v)) { map.set(v, p.length / 3); p.push(...P[v]); n.push(...N[v]); }
      out.push(map.get(v));
    }
    const g = indexed(p, out);
    g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
    return g;
  });
}
export {indexed};
