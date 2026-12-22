/* Formulas used by Claude's 3D Builds tabs ("{lid.thick as length}", "h + 2 cm").
 * Arithmetic only, parsed by hand: imported text never reaches eval().
 * Base units: mm, g, s, N, deg, °C, V, mA, and products of them. */
const D2R = Math.PI / 180;
const UNITS = {
  mm: 1, cm: 10, m: 1000, um: 0.001, "µm": 0.001, in: 25.4, inch: 25.4, inches: 25.4, ft: 304.8, km: 1e6,
  mm2: 1, cm2: 100, mm3: 1, cm3: 1000, ml: 1000, mL: 1000, L: 1e6, l: 1e6,
  g: 1, kg: 1000, lb: 453.59237, oz: 28.349523, s: 1, ms: 0.001, min: 60, h: 3600,
  N: 1, kN: 1000, lbf: 4.4482216, deg: 1, "°": 1, rad: 1 / D2R, rev: 360, turn: 360, rpm: 6, Hz: 1,
  Pa: 1e-6, kPa: 1e-3, MPa: 1, GPa: 1000, bar: 0.1, psi: 0.00689476,
  V: 1, mV: 0.001, mA: 1, A: 1000, "Ω": 0.001, "kΩ": 1, mW: 1, W: 1000, "°C": 1, "%": 0.01
};
const FUN = {
  abs: Math.abs, min: Math.min, max: Math.max, sqrt: Math.sqrt, round: Math.round, ceil: Math.ceil, floor: Math.floor,
  mod: (a, b) => ((a % b) + b) % b, exp: Math.exp, ln: Math.log, log10: Math.log10, tanh: Math.tanh,
  sin: a => Math.sin(a * D2R), cos: a => Math.cos(a * D2R), tan: a => Math.tan(a * D2R),
  asin: a => Math.asin(a) / D2R, acos: a => Math.acos(a) / D2R, atan: a => Math.atan(a) / D2R, atan2: (a, b) => Math.atan2(a, b) / D2R,
  if: (t, a, b) => (t ? a : b)
};
const CONST = {pi: Math.PI, newtons_per_gram: 0.00980665, for_dynamics: 1e-6};
const TOKEN = /\s*(?:(\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+)|([A-Za-z_µΩ°%][\w°ΩµC]*(?:\[\d+\])?(?:\.[A-Za-z_]\w*(?:\[\d+\])?)*)|(<=|>=|[-+*/^(),<>·]))/y;

function tokenize(text) {
  const out = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.length) {
    if (!text.slice(TOKEN.lastIndex).trim()) break;
    const at = TOKEN.lastIndex, m = TOKEN.exec(text);
    if (!m) throw new SyntaxError(`Ukjent tegn i formelen «${text}» ved ${at}`);
    out.push(m[1] !== undefined ? {n: Number(m[1])} : m[2] !== undefined ? {id: m[2]} : {op: m[3]});
  }
  return out;
}

/** Evaluate a number or formula. `lookup(name)` returns a number, or undefined for an unknown name.
 * `extra` adds functions, such as rose() and held() in an electronics loop. */
export function evaluate(source, lookup = () => undefined, extra = null) {
  if (typeof source === "number") return source;
  if (typeof source !== "string" || source.length > 1000) throw new SyntaxError("Ugyldig formel");
  const t = tokenize(source);
  let i = 0;
  const op = (...s) => t[i]?.op && s.includes(t[i].op) ? t[i++].op : null;
  const need = s => { if (!op(s)) throw new SyntaxError(`Mangler «${s}» i formelen «${source}»`); };
  const unit = () => {
    if (!t[i]?.id || !Object.hasOwn(UNITS, t[i].id)) return null;
    const read = () => {
      let u = UNITS[t[i++].id];
      if (t[i]?.op === "^" && t[i + 1]?.n !== undefined) { u **= t[i + 1].n; i += 2; }
      return u;
    };
    let u = read();
    while ((t[i]?.op === "/" || t[i]?.op === "·") && t[i + 1]?.id && Object.hasOwn(UNITS, t[i + 1].id) && lookup(t[i + 1].id) === undefined) {
      const divide = t[i++].op === "/", next = read();
      u = divide ? u / next : u * next;
    }
    return u;
  };
  const atom = () => {
    const k = t[i++];
    if (!k) throw new SyntaxError(`Uventet slutt i formelen «${source}»`);
    if (k.n !== undefined) { const u = unit(); return u === null ? k.n : k.n * u; }
    if (k.op === "(") { const v = compare(); as(); need(")"); return v; }
    if (k.id) {
      if (t[i]?.op === "(") {
        const fun = extra && Object.hasOwn(extra, k.id) ? extra[k.id] : Object.hasOwn(FUN, k.id) ? FUN[k.id] : null;
        if (!fun) throw new ReferenceError(`Ukjent funksjon «${k.id}»`);
        i++;
        const args = [compare()];
        while (op(",")) args.push(compare());
        need(")");
        return fun(...args);
      }
      const v = lookup(k.id);
      if (v !== undefined && v !== null) return Number(v);
      if (Object.hasOwn(CONST, k.id)) return CONST[k.id];
      throw new ReferenceError(`Ukjent navn «${k.id}»`);
    }
    throw new SyntaxError(`Uventet «${k.op}» i formelen «${source}»`);
  };
  const power = () => { const a = atom(); return op("^") ? a ** signed() : a; };
  const signed = () => (op("-") ? -signed() : op("+") ? signed() : power());
  const product = () => { let v = signed(), o; while ((o = op("*", "/", "·"))) v = o === "/" ? v / signed() : v * signed(); return v; };
  const sum = () => { let v = product(), o; while ((o = op("+", "-"))) v = o === "+" ? v + product() : v - product(); return v; };
  const compare = () => {
    const v = sum(), o = op("<", ">", "<=", ">=");
    if (!o) return v;
    const w = sum();
    return Number(o === "<" ? v < w : o === ">" ? v > w : o === "<=" ? v <= w : v >= w);
  };
  const as = () => { if (t[i]?.id === "as") { i++; if (!t[i]?.id) throw new SyntaxError("Mangler type etter «as»"); i++; } };
  const v = compare();
  as();
  if (i < t.length) throw new SyntaxError(`Kunne ikke lese hele formelen «${source}»`);
  return v;
}

const SHOWN = {
  length: "mm", distance: "mm", area: "mm2", volume: "cm3", angle: "deg", mass: "g", force: "N", pressure: "MPa", stress: "MPa",
  spin: "rpm", time: "s", voltage: "V", current: "mA", temperature: "°C", power: "W"
};
const PRETTY = {mm2: "mm²", mm3: "mm³", cm3: "cm³", deg: "°"};

/** Show a value in the kind the tab asked for: format(12.5, "length (cm)") → "1,25 cm". */
export function format(value, kind, digits) {
  const m = /^\s*(\w+)?\s*(?:\(([^)]+)\))?/.exec(kind || "") || [];
  const unit = m[2]?.trim() || SHOWN[m[1]] || "";
  let v = value;
  if (unit) { try { v = value / evaluate(`1 ${unit}`); } catch { /* unknown unit: show the base value */ } }
  const text = new Intl.NumberFormat("nb-NO", digits === undefined
    ? {maximumSignificantDigits: 3} : {minimumFractionDigits: digits, maximumFractionDigits: digits}).format(v);
  return unit ? `${text}${unit === "deg" || unit === "°" ? "" : " "}${PRETTY[unit] || unit}` : text;
}

/** Replace every {formula}, {formula:2} and {formula as kind (unit):2} in a text. */
export function fillText(text, lookup) {
  return String(text ?? "").replace(/\{([^{}]+)\}/g, (_, inner) => {
    const d = /^(.*?)(?::(\d))?$/s.exec(inner), k = /^(.*?)\s+as\s+(\w+(?:\s*\([^)]+\))?)\s*$/s.exec(d[1]);
    return format(evaluate(k ? k[1] : d[1], lookup), k?.[2], d[2] === undefined ? undefined : Number(d[2]));
  });
}
