/* The "electronics" loop of a Try it scene: sensors in, remembered values, outputs out, 100 times a second. */
import {evaluate} from "./formula.js?v=8207e43554bb527000049acebd1a1178796884ad";

const STEP = 0.01;

/** `read` gives the sensors' present values by name, such as {pin: 3.2, "pin.x": 1}. */
export function createLoop(loop, read, lookup) {
  const values = Object.fromEntries(Object.keys(loop).map(k => [k, 0])), memory = new Map();
  let time = 0, rest = 0, call = 0, sensors = {}, name = "";
  const remember = first => { const key = `${name}#${call++}`; if (!memory.has(key)) memory.set(key, first); return key; };
  const functions = {
    not: a => Number(!(a > 0)), is: (a, b) => Number(Math.abs(a - b) < 1e-9), clamp: (a, lo, hi) => Math.min(hi, Math.max(lo, a)),
    rose: a => { const k = remember(0), was = memory.get(k); memory.set(k, a > 0 ? 1 : 0); return Number(a > 0 && !was); },
    held: a => { const k = remember(0); memory.set(k, a > 0 ? memory.get(k) + STEP : 0); return memory.get(k); },
    since: a => { const k = remember(1e9); memory.set(k, a > 0 ? 0 : memory.get(k) + STEP); return memory.get(k); },
    rate: a => { const k = remember(a), was = memory.get(k); memory.set(k, a); return (a - was) / STEP; },
    smooth: (a, s) => { const k = remember(a), was = memory.get(k); memory.set(k, was + (a - was) * Math.min(1, STEP / Math.max(s, STEP))); return memory.get(k); }
  };
  const get = n => (n === "time" ? time : n === "dt" ? STEP : n === "random" ? Math.random() : Object.hasOwn(values, n) ? values[n] : Object.hasOwn(sensors, n) ? sensors[n] : lookup(n));
  return {
    values, get,
    /** An output's formula, with the same functions as the loop has. */
    read(formula, id) { name = `output ${id}`; call = 0; return evaluate(formula, get, functions); },
    run(dt) {
      rest = Math.min(rest + dt, 0.1); sensors = read();
      while (rest >= STEP) {
        rest -= STEP; time += STEP;
        for (name of Object.keys(loop)) { call = 0; const v = evaluate(loop[name], get, functions); values[name] = Number.isFinite(v) ? v : 0; }
      }
    }
  };
}
