#!/usr/bin/env node
/* Import a Claude 3D Builds design (Build it + Try it) into assets/builds/<slug>/.
 *
 *   node scripts/import_3d_build.mjs --root <folder with project/ and artifact-type/> --slug dykkelykt
 *
 * The folder is a copy of the artifact's own files plus its type's cli.mjs and kernel. The full recipe is in
 * docs/CLAUDE_3D_BUILDS.md. Nothing from artifact-type/ is written to this repository.
 * Optional: `npm install --no-save meshoptimizer` makes the model file several times smaller. */
import {execFile} from "node:child_process";
import {createHash} from "node:crypto";
import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {promisify} from "node:util";
import {gunzipSync} from "node:zlib";
import {evaluate, fillText} from "../src/builds/formula.js";
import {measure} from "../src/builds/measure.js";

const run = promisify(execFile);
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/* ---------- geometry ---------- */
export function readStl(buffer) {
  const n = buffer.readUInt32LE(80);
  if (buffer.length !== 84 + n * 50) throw new Error("STL-filen er ikke binær eller er skadet");
  const v = new Float64Array(n * 9);
  for (let t = 0, o = 84; t < n; t++, o += 50) for (let k = 0; k < 9; k++) v[t * 9 + k] = buffer.readFloatLE(o + 12 + k * 4);
  return v;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const at = (v, i) => [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]];

/** The rigid motion (3×3 rows + translation) that takes the points `a` to the same points `b`. */
export function rigidBetween(a, b) {
  const n = a.length / 3, p0 = at(a, 0);
  let i1 = 0, best = -1;
  for (let i = 0; i < n; i++) { const d = Math.hypot(...sub(at(a, i), p0)); if (d > best) { best = d; i1 = i; } }
  let i2 = 0; best = -1;
  const e = unit(sub(at(a, i1), p0));
  for (let i = 0; i < n; i++) { const d = Math.hypot(...cross(e, sub(at(a, i), p0))); if (d > best) { best = d; i2 = i; } }
  const frame = v => { const x = unit(sub(at(v, i1), at(v, 0))), z = unit(cross(x, sub(at(v, i2), at(v, 0)))); return [x, cross(z, x), z]; };
  const A = frame(a), B = frame(b);
  const R = [0, 1, 2].map(r => [0, 1, 2].map(c => A.reduce((s, _, k) => s + B[k][r] * A[k][c], 0)));
  const t = [0, 1, 2].map(r => b[r] - dot(R[r], p0));
  let error = 0;
  for (let i = 0; i < n; i++) { const p = at(a, i); for (let r = 0; r < 3; r++) error = Math.max(error, Math.abs(dot(R[r], p) + t[r] - b[i * 3 + r])); }
  return {R, t, error};
}

/** Turn a rigid motion into a screw: an axis, a point on it, an angle in degrees and a slide in mm. */
export function screwOf({R, t}) {
  const cos = Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2)), angle = Math.acos(cos);
  if (angle < 1e-4) { const slide = Math.hypot(...t); return slide < 1e-3 ? null : {axis: unit(t), point: [0, 0, 0], angle: 0, slide}; }
  const axis = unit([R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]]);
  const slide = dot(axis, t), flat = t.map((x, i) => x - axis[i] * slide), c = cross(axis, flat), k = 1 / Math.tan(angle / 2);
  return {axis, point: flat.map((x, i) => (x + c[i] * k) / 2), angle: angle * 180 / Math.PI, slide};
}

const bounds = v => {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < v.length; i++) { const k = i % 3; if (v[i] < lo[k]) lo[k] = v[i]; if (v[i] > hi[k]) hi[k] = v[i]; }
  return [...lo, ...hi];
};

export function weld(v) {
  const seen = new Map(), points = [], index = [];
  for (let i = 0; i < v.length; i += 3) {
    const key = `${Math.round(v[i] * 1e4)},${Math.round(v[i + 1] * 1e4)},${Math.round(v[i + 2] * 1e4)}`;
    let id = seen.get(key);
    if (id === undefined) { id = points.length / 3; seen.set(key, id); points.push(v[i], v[i + 1], v[i + 2]); }
    index.push(id);
  }
  const clean = [];
  for (let i = 0; i < index.length; i += 3) if (index[i] !== index[i + 1] && index[i + 1] !== index[i + 2] && index[i] !== index[i + 2]) clean.push(index[i], index[i + 1], index[i + 2]);
  return {points, index: clean};
}

/** GLB with one mesh per part, 16-bit positions, and one named node per body. */
export function writeGlb(meshes, bodies) {
  const chunks = [], views = [], accessors = [];
  let size = 0;
  const put = (buf, extra) => { const pad = Buffer.alloc((4 - buf.length % 4) % 4); views.push({buffer: 0, byteOffset: size, byteLength: buf.length, ...extra}); chunks.push(buf, pad); size += buf.length + pad.length; return views.length - 1; };
  const scales = meshes.map(m => {
    const b = bounds(m.points), step = Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2], 1e-3) / 65534, mid = [0, 1, 2].map(k => (b[k] + b[k + 3]) / 2);
    const n = m.points.length / 3, pos = Buffer.alloc(n * 8), lo = [32767, 32767, 32767], hi = [-32767, -32767, -32767];
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const q = Math.round((m.points[i * 3 + k] - mid[k]) / step); pos.writeInt16LE(q, i * 8 + k * 2); lo[k] = Math.min(lo[k], q); hi[k] = Math.max(hi[k], q); }
    const wide = n > 65535, idx = Buffer.alloc(m.index.length * (wide ? 4 : 2));
    m.index.forEach((x, i) => (wide ? idx.writeUInt32LE(x, i * 4) : idx.writeUInt16LE(x, i * 2)));
    accessors.push({bufferView: put(pos, {byteStride: 8, target: 34962}), componentType: 5122, count: n, type: "VEC3", min: lo, max: hi});
    accessors.push({bufferView: put(idx, {target: 34963}), componentType: wide ? 5125 : 5123, count: m.index.length, type: "SCALAR"});
    return {step, mid};
  });
  const nodes = [], roots = [];
  bodies.forEach(b => {
    const s = scales[b.mesh], {R, t} = b.place;
    roots.push(nodes.length);
    nodes.push({name: b.name, extras: {body: b.name}, children: [nodes.length + 1], matrix: [R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, ...t, 1]});
    nodes.push({mesh: b.mesh, translation: s.mid, scale: [s.step, s.step, s.step]});
  });
  const json = Buffer.from(JSON.stringify({
    asset: {version: "2.0", generator: "FolkNettside import_3d_build"}, extensionsUsed: ["KHR_mesh_quantization"], extensionsRequired: ["KHR_mesh_quantization"],
    scene: 0, scenes: [{nodes: roots}], nodes, meshes: meshes.map((_, i) => ({primitives: [{attributes: {POSITION: i * 2}, indices: i * 2 + 1}]})),
    accessors, bufferViews: views, buffers: [{byteLength: size}]
  }));
  const js = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 0x20)]), bin = Buffer.concat(chunks), head = Buffer.alloc(20), mid = Buffer.alloc(8);
  head.write("glTF", 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + js.length + bin.length, 8); head.writeUInt32LE(js.length, 12); head.write("JSON", 16);
  mid.writeUInt32LE(bin.length, 0); mid.write("BIN\0", 4);
  return Buffer.concat([head, js, mid, bin]);
}

/* ---------- design text ---------- */
const uncomment = s => s.replace(/\/\/.*$/gm, "");

export function parsePart(text) {
  const src = uncomment(text), made = /^\s*made by\s+(.+?)\s*$/m.exec(src);
  const env = {}, list = [...src.matchAll(/^\s*(?:param|let)\s+(\w+)(?:\s*:\s*\w+)?\s*=\s*(.+?)(?:\s+in\s+[^"\n]+)?(?:\s*"[^"\n]*")?\s*$/gm)];
  for (const [, name, expr] of list) { try { env[name] = evaluate(expr, n => env[n]); } catch { /* lists and geometry are not numbers */ } }
  return {
    label: /^\s*(?:part|assembly)\s+"([^"]+)"/m.exec(src)?.[1] || null,
    material: /^\s*material\s+"([^"]+)"/m.exec(src)?.[1] || null,
    color: /^\s*color\s+"(#[0-9a-fA-F]{6})"/m.exec(src)?.[1] || null,
    designation: /^\s*designation\s+"([^"]*)"/m.exec(src)?.[1] ?? null,
    made: made ? made[1].replace(/\(.*?\)/g, "").replaceAll('"', "").trim() : null,
    bought: /^\s*bought\b/m.test(src), params: env
  };
}

export function parseUses(asm) {
  return new Map([...uncomment(asm).matchAll(/^\s*use\s+(\w+)\s*=\s*part\(\s*"([\w]+)\.part"\s*([^)]*)\)/gm)].map(m => [m[1], {file: m[2], args: m[3]}]));
}

/** Bodies' colours from the design's preview, for STEP files that have no part text. */
export function previewColors(text, listed) {
  const shapes = JSON.parse(gunzipSync(Buffer.from(text.replace(/^data:[^,]*,/, ""), "base64")).toString("utf8")), found = [];
  for (const {points, copies} of shapes) for (const {color, matrix: m} of copies || []) {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], p = [0, 0, 0];
    for (let i = 0; i < points.length; i += 3) for (let k = 0; k < 3; k++) {
      if (k === 0) for (let a = 0; a < 3; a++) p[a] += points[i + a];
      const w = m[k] * p[0] + m[k + 4] * p[1] + m[k + 8] * p[2] + m[k + 12];
      lo[k] = Math.min(lo[k], w); hi[k] = Math.max(hi[k], w);
    }
    found.push({color: `#${(color & 0xffffff).toString(16).padStart(6, "0")}`, box: [...lo, ...hi]});
  }
  if (!found.length) return new Map();
  const span = (list, k) => [Math.min(...list.map(b => b[k])), Math.max(...list.map(b => b[k + 3]))], a = [0, 1, 2].map(k => span(found.map(f => f.box), k)), b = [0, 1, 2].map(k => span(listed.map(l => l.box), k));
  const boxes = found.map(f => ({...f, box: f.box.map((v, i) => { const k = i % 3; return b[k][0] + (v - a[k][0]) * (b[k][1] - b[k][0]) / (a[k][1] - a[k][0] || 1); })}));
  return new Map(listed.flatMap(l => {
    const [best] = boxes.map(f => ({f, off: Math.max(...f.box.map((v, i) => Math.abs(v - l.box[i])))})).sort((x, y) => x.off - y.off);
    return best.off < 4 ? [[l.name, best.f.color]] : [];
  }));
}
export const parseJoints = asm => [...uncomment(asm).matchAll(/^\s*joint\s+(\w+)\s*=\s*(revolute|prismatic|cylindrical)\((.*)\)\s*$/gm)]
  .filter(m => !/\bfollows\s*:/.test(m[3]) && (m[2] !== "cylindrical" || /\bpitch\s*:/.test(m[3])))
  .map(m => {
    const range = /\blimit:\s*(-?[\d.]+)\s*(?:deg|mm)?\s*\.\.\s*(-?[\d.]+)/.exec(m[3]), start = /\bat:\s*(-?[\d.]+)/.exec(m[3]);
    return {name: m[1], kind: m[2] === "prismatic" ? "prismatic" : "revolute", range: range ? [Number(range[1]), Number(range[2])] : null, start: start ? Number(start[1]) : 0};
  });

/** Every part and joint of a design whose main assembly may use other assemblies, under its full name, such as "left.lid". */
export function readAssemblies(read, file = "main", prefix = "", depth = 0, scope = "") {
  if (depth > 8) throw new Error("Modellen har for mange nivåer av undermodeller");
  const asm = read(file), uses = new Map(), joints = parseJoints(asm).map(j => ({...j, name: prefix + j.name}));
  const params = {[prefix ? prefix.slice(0, -1) : "main"]: parsePart(asm).params};
  /* A name in the arguments can mean another size in another assembly. Two uses of one assembly with the same sizes share a key. */
  for (const [name, u] of parseUses(asm)) uses.set(prefix + name, {file: u.file, args: prefix && /:\s*[A-Za-z_]/.test(u.args) ? `${u.args} @${scope}` : u.args});
  for (const [, name, inner, args] of uncomment(asm).matchAll(/^\s*use\s+(\w+)\s*=\s*assembly\(\s*"(\w+)\.asm"\s*([^)]*)\)/gm)) {
    const sub = readAssemblies(read, inner, `${prefix}${name}.`, depth + 1, `${inner}(${args})${scope}`);
    for (const [k, u] of sub.uses) uses.set(k, u);
    joints.push(...sub.joints); Object.assign(params, sub.params);
  }
  return {uses, joints, params};
}

/** The bodies that a name in a tab stands for: itself, its copies, a sub-assembly's bodies, or every use of a file. */
export function resolveNames(names, bodies, uses) {
  return [...new Set((Array.isArray(names) ? names : [names]).flatMap(full => {
    const name = String(full).replace(/^main\.asm#/, ""); // how a tab writes a body of an imported STEP file
    if (name === "all") return bodies;
    const direct = bodies.filter(b => b === name || b.startsWith(`${name}[`) || b.startsWith(`${name}.`));
    if (direct.length) return direct;
    const file = String(name).replace(/\.part$/, ""), through = bodies.filter(b => uses.get(b.replace(/\[\d+\]$/, ""))?.file === file);
    if (!through.length) throw new Error(`Fanen bruker «${name}», som ikke finnes i modellen`);
    return through;
  }))];
}

/* ---------- tabs ---------- */
const pick = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]));

export function convertBuild(tab, bodies, uses, parts, lookup) {
  const text = s => fillText(s, lookup), names = n => resolveNames(n, bodies, uses);
  const base = s => ({title: text(s.title), ...(s.note ? {note: text(s.note)} : {})});
  const item = x => (typeof x === "string" ? {name: text(x)} : {...pick(x, ["count"]), name: text(x.name), ...(x.note ? {note: text(x.note)} : {})});
  const making = (tab.making || []).map(m => ({
    bodies: [...new Set(m.parts.map(p => names(p)[0]))],
    steps: m.steps.map(s => ({...base(s), ...pick(s, ["by", "with", "from", "color"])}))
  }));
  const planned = new Set((tab.making || []).flatMap(m => m.parts.map(p => String(p).replace(/\.part$/, "")))), printed = [], seen = new Set();
  for (const b of bodies) {
    const file = uses.get(b.replace(/\[\d+\]$/, ""))?.file;
    if (file && !seen.has(file) && !planned.has(file) && /^print/.test(parts.get(file)?.made || "")) { seen.add(file); printed.push(b); }
  }
  if (printed.length) making.push({bodies: printed, steps: [{title: "3D-print delene", note: `${printed.length} ulike deler. Materialet står under Deler.`, by: "print"}]});
  return {
    title: text(tab.title), about: text(tab.about || ""), before: (tab.before || []).map(base), making,
    steps: (tab.steps || []).map(s => ({
      ...base(s), ...(s.show ? {show: names(s.show)} : {}),
      moves: (s.moves || []).map(m => ({...pick(m, ["from", "by", "up", "glue", "slide"]), ...(m.add ? {add: names(m.add)} : {}), ...(m.on ? {on: names(m.on)} : {})}))
    })),
    buy: (tab.buy || []).map(item), tools: (tab.tools || []).map(item)
  };
}

/** Newer tabs write every amount with its unit ("30 mm", "0.7 s"). Plain amounts become numbers in the player's base units; formulas and texts stay. */
const PLAIN_AMOUNT = /^\s*[-+]?\d+(?:\.\d+)?\s*[A-Za-z°%µ][\w°%/^]*\s*$/, TEXT_KEYS = new Set(["title", "about", "name", "note", "button", "label", "color", "unit", "shownAs", "drive", "change", "set", "push", "carry", "on", "expect", "inputs", "jointNames"]);
export function plainAmounts(value, key = "") {
  if (Array.isArray(value)) return TEXT_KEYS.has(key) ? value : value.map(x => plainAmounts(x));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, plainAmounts(v, k)]));
  if (typeof value !== "string" || TEXT_KEYS.has(key) || !PLAIN_AMOUNT.test(value)) return value;
  try { return Number(evaluate(value.replace(/\s*(?:lm|K)\s*$/, "")).toPrecision(12)); } catch { return value; }
}

const SHAPES = ["box", "cylinder", "ball", "tube", "lathe", "prism"];
export function convertTry(tab, bodies, uses) {
  const omitted = new Set(), known = n => { try { return resolveNames(n, bodies, uses); } catch { return null; } };
  const props = list => Object.fromEntries(Object.entries(list || {}).flatMap(([name, p]) => {
    if (p === null) return [[name, null]];
    if (p.grams !== undefined) omitted.add("fysikk (fall og kontakt)");
    if (p.model) { omitted.add(`gjenstanden «${name}»`); return []; }
    const shapes = (p.shapes || []).filter(s => SHAPES.some(k => s[k] !== undefined));
    /* Copies of a prop that only differ in place become shapes of the same prop, so one step still changes them all. */
    const spots = (p.copies || [null]).map(c => c?.at || null), apart = (a, b) => (a && b ? a.map((x, i) => (x === 0 ? b[i] : b[i] === 0 ? x : `(${x}) + (${b[i]})`)) : a || b);
    return [[name, {...pick(p, ["on", "at", "turn", "opacity", "scale"]), shapes: spots.flatMap(spot => shapes.map(s => { const at = apart(spot, s.at); return {...pick(s, [...SHAPES, "width", "d", "turn", "color", "finish", "flow"]), ...(at ? {at} : {})}; }))}]];
  }));
  const steps = list => (list || []).flatMap(s => {
    const b = pick(s, ["t", "button", "restarts", "camera"]), d = s.for ?? 0;
    for (const [key, label] of [["actor", "personer og dyr"], ["sound", "lyd"], ["throw", "fysikk (fall og kontakt)"]]) if (s[key]) omitted.add(label);
    if (s.change) { const target = known(s.change); return [{...b, for: d, change: s.change, ...(target ? {bodies: target} : {}), ...pick(s, ["opacity", "scale", "shift", "color", "glow"])}]; }
    if (s.drive) return [{...b, for: d, drive: s.drive, to: s.to}];
    if (s.set) return [{...b, for: d, set: s.set, to: s.to}];
    if (s.light) return [{...b, for: d, light: s.light, lm: s.lm}];
    if (s.push) {
      const name = typeof s.push === "string" ? s.push : s.push[0], target = known(name);
      if (!target) { omitted.add("fysikk (fall og kontakt)"); return s.button ? [{...b, for: d}] : []; }
      return [{...b, for: d, push: name, bodies: target, force: s.force, ...(s.hand === false ? {hand: false} : {})}];
    }
    if (s.carry) { const target = s.carry === "design" ? bodies : known(s.carry); return [{...b, for: d, carry: s.carry, ...(target ? {bodies: target} : {}), ...pick(s, ["to", "lift"])}]; }
    return s.camera || s.button ? [{...b, for: d}] : [];
  });
  for (const key of ["actors", "water", "wind", "ropes"]) if (tab[key] || (tab.scenes || []).some(s => s[key])) omitted.add({actors: "personer og dyr", ropes: "tau", wind: "luftstrøm"}[key] || "væske");
  if (tab.readouts?.length || (tab.scenes || []).some(s => s.readouts?.length)) omitted.add("måleravlesninger");
  /* Lamps with a direction become drawn beams. Room lights, and props that only hold them, stay behind. */
  const hidden = new Set(), lights = list => Object.fromEntries(Object.entries(list || {}).flatMap(([n, l]) => {
    if (!l?.toward) { if (l && !known(l.on)) hidden.add(l.on); return []; }
    return [[n, {...pick(l, ["on", "lm", "kelvin", "color", "toward", "beam"])}]];
  }));
  const allLights = lights(tab.lights), electronics = e => {
    if (!e) return null;
    const ok = Object.values(e.sensors || {}).every(x => x.touch || x.track || x.joint);
    if (!ok) { omitted.add("elektronikk"); return null; }
    const outputs = (e.outputs || []).filter(o => o.light || o.change || (o.motor && o.to !== undefined));
    return {sensors: e.sensors || {}, loop: e.loop || {}, outputs: outputs.map(o => (o.change ? {...o, bodies: known(o.change) || undefined} : o))};
  };
  const starts = Object.entries(tab.joints || {}).filter(([, j]) => typeof j?.start === "number").map(([n, j]) => [n, j.start]);
  const taps = list => Object.fromEntries(Object.entries(list || {}).map(([n, t]) => [n, pick(t, ["at", "toward", "d", "rate", "color"])]));
  const jointRules = list => Object.fromEntries(Object.entries(list || {}).map(([n, j]) => [n, pick(j, ["spring", "rest", "start"])]).filter(([, j]) => Object.keys(j).length));
  const shown = list => Object.fromEntries(Object.entries(props(list)).filter(([n]) => !hidden.has(n)));
  return {
    title: tab.title, about: tab.about || "", result: tab.result || "simulated", ...pick(tab, ["camera", "dark"]), ...(tab.jointNames ? {jointNames: Object.fromEntries(tab.jointNames)} : {}), let: tab.let || {}, lights: allLights, taps: taps(tab.taps), joints: jointRules(tab.joints), design: pick(tab.design || {}, ["at", "turn"]), floor: tab.floor?.z ?? 0, electronics: electronics(tab.electronics), props: shown(tab.props), sliders: (tab.sliders || []).map(slider),
    scenes: (tab.scenes || []).map(s => ({title: s.title, ...pick(s, ["camera"]), let: s.let || {}, lights: lights(s.lights), taps: taps(s.taps), joints: jointRules(s.joints), electronics: electronics(s.electronics), props: shown(s.props), sliders: (s.sliders || []).map(slider), steps: steps(s.steps)})),
    ...(starts.length ? {starts: Object.fromEntries(starts)} : {}), omitted: [...omitted]
  };
}
const slider = s => pick(s, ["name", "id", "range", "value", "step", "shownAs", "unit"]);

/* ---------- main ---------- */
async function main(argv) {
  const opt = {out: join(REPO, "assets/builds"), "max-triangles": "5000"};
  for (let i = 0; i < argv.length; i += 2) {
    if (!/^--(root|slug|title|out|project|max-triangles|source-version)$/.test(argv[i]) || argv[i + 1] === undefined) throw new Error(`Ukjent valg: ${argv[i]}`);
    opt[argv[i].slice(2)] = argv[i + 1];
  }
  if (opt.project !== undefined && !/^[a-z0-9][a-z0-9-]{0,60}$/.test(opt.project)) throw new Error("--project må være et prosjektnavn fra data/projects.json");
  if (!opt.root || !/^[a-z0-9][a-z0-9-]{0,60}$/.test(opt.slug || "")) throw new Error("Bruk: --root MAPPE --slug navn-med-sma-bokstaver");
  const root = resolve(opt.root), source = join(root, "project"), cli = join(root, "artifact-type/cli.mjs");
  for (const p of [source, cli]) if (!existsSync(p)) throw new Error(`Mangler ${p}. Se docs/CLAUDE_3D_BUILDS.md`);
  const tmp = mkdtempSync(join(tmpdir(), "import3d-")), project = join(tmp, "project");
  cpSync(source, project, {recursive: true});
  /* A tab saved beside the import (assets/builds/<slug>/build_it.tab.txt) stands in while the design has none of that kind.
   * One with "web": true replaces the design's own, for scenes that need the physics this page lacks. */
  const beside = join(resolve(opt.out), opt.slug), kinds = dir => (existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith(".tab.txt")) : []).map(f => { const t = JSON.parse(readFileSync(join(dir, f), "utf8")); return {f, show: t.show, web: t.web === true}; });
  const webNames = {}, has = new Set(kinds(source).map(k => k.show));
  for (const k of kinds(beside).filter(k => k.web)) {
    for (const own of kinds(project).filter(o => o.show === k.show)) rmSync(join(project, own.f));
    /* The tool refuses keys that only this page knows, so they are kept aside. */
    const {web, jointNames, ...tab} = JSON.parse(readFileSync(join(beside, k.f), "utf8"));
    if (jointNames) webNames[k.show] = jointNames;
    writeFileSync(join(project, k.f), JSON.stringify(tab)); console.log(`Bruker nettutgaven ${k.f}`);
  }
  for (const k of kinds(beside)) if (!k.web && !has.has(k.show)) { cpSync(join(beside, k.f), join(project, k.f)); console.log(`Bruker ${k.f} fra nettsiden, siden designet mangler den`); }
  const cad = async (...args) => (await run(process.execPath, [cli, project, ...args], {maxBuffer: 64e6, cwd: tmp})).stdout;
  const stl = async (name, ...args) => {
    const f = join(tmp, name);
    let log = "";
    for (let tries = 0; tries < 3; tries++) {
      rmSync(f, {force: true}); // a failed export must never leave the previous part's file behind
      try { log = await cad("--stl", f, ...args); } catch (e) { log = `${e.stdout || ""}${e.stderr || e.message}`; }
      if (existsSync(f)) return {log, v: readStl(readFileSync(f))};
    }
    const reasons = log.split("\n").filter(l => /^(ERROR|PROBLEM)/.test(l));
    throw new Error(`Klarte ikke å eksportere ${args.join(" ") || "modellen"}:\n${reasons.join("\n") || log.slice(-1500)}`);
  };
  try {
    const whole = await stl("all.stl", "--picture", join(tmp, "look.png"));
    const problems = whole.log.split("\n").filter(l => /^(PROBLEM|ERROR)/.test(l));
    if (problems.length) throw new Error(`Rett dette i Claude-designet først:\n${problems.join("\n")}`);
    const more = /^All \d+ are in (.+)$/m.exec(whole.log), listing = more ? readFileSync(more[1].trim(), "utf8") : whole.log;
    const spots = new Map([...listing.matchAll(/^"([^"]+)": about x (-?[\d.]+)\.\.(-?[\d.]+), y (-?[\d.]+)\.\.(-?[\d.]+), z (-?[\d.]+)\.\.(-?[\d.]+)/gm)].map(m => [m[1], [m[2], m[4], m[6], m[3], m[5], m[7]].map(Number)]));
    const listed = [...spots.keys()];
    if (!listed.length) throw new Error("Fant ingen deler i modellen");
    const read = n => readFileSync(join(project, n), "utf8"), files = readdirSync(project);
    const tree = readAssemblies(n => (files.includes(`${n}.asm.txt`) ? read(`${n}.asm.txt`) : "")), {uses} = tree;
    const parts = new Map(files.filter(f => f.endsWith(".part.txt")).map(f => [f.slice(0, -9), parsePart(read(f))]));

    /* Each part once in its own axes; the whole model holds the same triangles, body by body. */
    const keyOf = b => { const u = uses.get(b.replace(/\[\d+\]$/, "")); return u ? `${u.file}|${u.args.replace(/,?\s*copies:\s*\d+/, "")}` : `body|${b}`; };
    const names = listed;
    const first = new Map(); names.forEach(b => first.has(keyOf(b)) || first.set(keyOf(b), b));
    const queue = [...first], own = new Map();
    await Promise.all([0, 1].map(async w => { while (queue.length) { const [key, b] = queue.shift(); own.set(key, (await stl(`own${w}.stl`, "--body", b)).v); } }));
    /* The export has its own order, so find each body by its triangle count and its place in the listing. */
    let offset = 0;
    const left = new Set(names), bodies = [];
    while (left.size) {
      let hit = null;
      for (const name of left) {
        const mine = own.get(keyOf(name)), world = whole.v.subarray(offset, offset + mine.length);
        if (world.length !== mine.length) continue;
        const b = bounds(world);
        const off = Math.max(...b.map((v, i) => Math.abs(v - spots.get(name)[i]))); // the listing rounds thin tubes more coarsely
        if (off > 2 || (hit && off >= hit.off)) continue;
        const place = rigidBetween(mine, world);
        if (place.error < 0.05) hit = {name, key: keyOf(name), place, world, bounds: b, off};
      }
      if (!hit) throw new Error(`Fant ikke igjen delene i eksporten. ${left.size} gjenstår: ${[...left].slice(0, 5).join(", ")}`);
      bodies.push(hit); left.delete(hit.name); offset += hit.world.length;
    }
    if (offset !== whole.v.length) throw new Error("Delene stemmer ikke med hele modellen");

    /* Joints: move each one a little and measure what that does to every body. */
    const joints = [], withUnits = /^\s*partdown\s+(\d+)/m.exec(files.includes("main.asm.txt") ? read("main.asm.txt") : "")?.[1] >= 3; // from partdown 3 on, the tool wants a unit
    for (const j of tree.joints) {
      const d = j.kind === "revolute" ? 10 : 1, hi = j.range?.[1] ?? Infinity, q = j.start + d <= hi ? j.start + d : j.start - d;
      const moved = (await stl("pose.stl", "--pose", `${j.name}=${q}${withUnits ? (j.kind === "revolute" ? "deg" : "mm") : ""}`)).v;
      let o = 0;
      const screws = {};
      for (const b of bodies) {
        const s = screwOf(rigidBetween(b.world, moved.subarray(o, o += b.world.length)));
        if (s) screws[b.name] = {axis: s.axis.map(round5), point: s.point.map(round5), turn: round5(s.angle / (q - j.start)), slide: round5(s.slide / (q - j.start))};
      }
      joints.push({...j, screws});
    }
    joints.sort((a, b) => Object.keys(b.screws).length - Object.keys(a.screws).length);

    let simplifier = null;
    try { simplifier = (await import("meshoptimizer")).MeshoptSimplifier; await simplifier.ready; } catch { console.warn("MERK: meshoptimizer mangler, så modellfilen blir større enn nødvendig"); }
    const keys = [...own.keys()], limit = Number(opt["max-triangles"]) * 3;
    const meshes = keys.map(k => {
      const m = weld(own.get(k));
      if (!simplifier || m.index.length <= 600) return m;
      const b = bounds(m.points), size = Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]), pts = new Float32Array(m.points);
      let [index] = simplifier.simplify(new Uint32Array(m.index), pts, 3, 300, Math.min(0.05 / size, 0.01), ["LockBorder"]);
      if (index.length > limit) [index] = simplifier.simplify(index, pts, 3, Math.floor(limit / 3) * 3, 0.02);
      const map = new Map(), points = [], out = [];
      for (const i of index) { if (!map.has(i)) { map.set(i, points.length / 3); points.push(...m.points.slice(i * 3, i * 3 + 3)); } out.push(map.get(i)); }
      return {points, index: out};
    });

    const bare = join(project, "preview.mesh.txt"), colors = existsSync(bare) ? previewColors(readFileSync(bare, "utf8"), bodies.map(b => ({name: b.name, box: b.bounds}))) : new Map();
    /* A STEP file's bodies have no part file. The tab says how they are made, and names.json beside the import what they are called. */
    const nameFile = join(beside, "names.json"), called = existsSync(nameFile) ? JSON.parse(readFileSync(nameFile, "utf8")) : {};
    const tabMade = Object.assign({}, ...files.filter(f => f.endsWith(".tab.txt")).map(f => JSON.parse(read(f))).filter(t => t.show === "build" && !t.outdated).map(t => t.made || {}));
    const bodyInfo = bodies.map(b => {
      const u = uses.get(b.name.replace(/\[\d+\]$/, "")), p = u && parts.get(u.file), own = called[b.name.replace(/\[\d+\]$/, "")] || {}, way = u ? null : tabMade[`main.asm#${b.name}`];
      if (own.label || way) return {name: b.name, file: null, label: own.label || b.name, color: colors.get(b.name) || "#8a939c", material: own.material || null, made: way && way !== "buy" ? (typeof way === "string" ? way : way.as || [way.by].flat().join(", ")) : null, bought: way === "buy", bounds: b.bounds.map(round3)};
      return {name: b.name, file: u?.file || null, label: p?.label || b.name.replace(/^.*\./, "").replace(/\[\d+\]$/, ""), color: p?.color || colors.get(b.name) || "#8a939c", material: p?.material || null, made: p?.made || null, bought: Boolean(p?.bought), ...(p?.designation != null && !p.designation.includes("{") ? {designation: p.designation} : {}), bounds: b.bounds.map(round3)};
    });
    const params = Object.fromEntries([...Object.entries(tree.params), ...[...parts].map(([f, p]) => [f, p.params])].filter(([, p]) => Object.keys(p).length));
    const lookup = measure(bodyInfo, params);
    const load = kind => files.filter(f => f.endsWith(".tab.txt")).map(f => JSON.parse(read(f))).filter(t => t.show === kind && !t.outdated);
    const [buildTab] = load("build"), [tryTab] = load("world");
    if (!buildTab && !tryTab) throw new Error("Designet har verken Build it eller Try it. Be Claude lage dem i 3D Builds først.");
    const meta = files.includes("design.json") ? JSON.parse(read("design.json")) : {};
    const glb = writeGlb(meshes, bodies.map(b => ({name: b.name, mesh: keys.indexOf(b.key), place: b.place})));
    const data = {
      v: 1, slug: opt.slug, ...(opt.project ? {project: opt.project} : {}), title: opt.title || meta.title || opt.slug, imported: new Date().toISOString().slice(0, 10), ...(opt["source-version"] ? {sourceVersion: opt["source-version"]} : {}),
      up: meta.up === "y" ? "y" : "z", model: `model.glb?v=${createHash("sha256").update(glb).digest("hex").slice(0, 10)}`, bodies: bodyInfo, params, joints,
      build: buildTab ? convertBuild(buildTab, names, uses, parts, lookup) : null, try: tryTab ? convertTry(plainAmounts({...tryTab, ...(webNames.world ? {jointNames: webNames.world} : {})}), names, uses) : null
    };
    const out = join(resolve(opt.out), opt.slug);
    mkdirSync(out, {recursive: true});
    writeFileSync(join(out, "model.glb"), glb);
    writeFileSync(join(out, "build.json"), `${JSON.stringify(data, null, 1)}\n`);
    console.log(`Importert «${data.title}»: ${names.length} deler, ${meshes.reduce((s, m) => s + m.index.length / 3, 0)} trekanter, ${(glb.length / 1024).toFixed(0)} kB`);
    console.log(`Build it: ${data.build ? `${data.build.steps.length} monteringssteg` : "finnes ikke"}. Try it: ${data.try ? `${data.try.scenes.length} scener` : "finnes ikke"}. Ledd: ${joints.length}.`);
    if (data.try?.omitted.length) console.log(`Ikke overført fra Try it: ${data.try.omitted.join(", ")}`);
    console.log(`Side: assets/builds/index.html?modell=${opt.slug}`);
    /* The plan of how the model comes apart on the project page. */
    if (resolve(opt.out) === join(REPO, "assets/builds")) await (await import("./plan_explode.mjs")).writePlans({only: [opt.slug], force: true});
  } finally { rmSync(tmp, {recursive: true, force: true}); }
}
const round3 = x => Math.round(x * 1e3) / 1e3, round5 = x => Math.round(x * 1e5) / 1e5;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(e => { console.error(`FEIL: ${e.message}`); process.exitCode = 1; });
}
