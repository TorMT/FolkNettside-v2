/* Pure assembly logic for Build it: which bodies are joined, shown and moving in each step. No three.js here. */
const AXES = {"+x": [1, 0, 0], "-x": [-1, 0, 0], "+y": [0, 1, 0], "-y": [0, -1, 0], "+z": [0, 0, 1], "-z": [0, 0, -1]};

export function direction(value) {
  if (Array.isArray(value) && value.length === 3 && value.every(Number.isFinite)) {
    const l = Math.hypot(...value);
    if (l > 0) return value.map(v => v / l);
  }
  const key = /^[xyz]$/.test(value) ? `+${value}` : value;
  return AXES[key] || AXES["+z"];
}

/** The page's steps, in playing order. */
export function flattenSteps(build) {
  if (!build) return [];
  return [
    ...(build.before || []).map(s => ({...s, phase: "before"})),
    ...(build.making || []).flatMap(m => m.steps.map((s, i) => ({...s, phase: "making", bodies: m.bodies, first: i === 0, bare: m.steps.some((x, k) => k >= i && x.by === "coat")}))),
    ...(build.steps || []).map(s => ({...s, phase: "steps"}))
  ];
}

/** What each step shows and moves. Bodies that a part is already joined to come along with it. */
export function planSteps(steps, allBodies) {
  const parent = new Map(allBodies.map(b => [b, b]));
  const find = b => { let r = b; while (parent.get(r) !== r) r = parent.get(r); return r; };
  const group = b => { const r = find(b); return allBodies.filter(x => find(x) === r); };
  let up = "+z", before = [];
  let lastAssembly = -1;
  steps.forEach((s, i) => { if (s.phase === "steps") lastAssembly = i; });
  return steps.map((step, index) => {
    if (step.phase === "before") return {step, up, moves: [], shown: [...allBodies]};
    if (step.phase === "making") return {step, up, moves: [], shown: step.bodies || []};
    const upBefore = up, touched = new Set(step.show || []), moves = [];
    for (const m of step.moves || []) {
      if (m.up) up = m.up;
      for (const b of m.on || []) touched.add(b);
      if (!m.add?.length) { if (m.up) moves.push({turn: m.up}); continue; }
      const anchor = m.on?.[0], coming = new Set();
      for (const b of m.add) {
        const joined = anchor && find(b) === find(anchor);
        for (const x of joined ? [b] : group(b)) coming.add(x);
        touched.add(b);
      }
      moves.push({bodies: [...coming], from: direction(m.from), by: m.by || "place", glue: Boolean(m.glue), turn: m.up || null});
      if (anchor) for (const b of m.add) parent.set(find(b), find(anchor));
    }
    const shown = new Set(index === lastAssembly ? allBodies : []);
    for (const b of touched) for (const x of group(b)) shown.add(x);
    if (!shown.size) for (const b of before.length ? before : allBodies) shown.add(b); // wiring, tests and other steps with nothing to move
    before = [...shown];
    return {step, up, upBefore, moves, shown: before};
  });
}

/** Try it steps up to the next button belong to that button; the ones before the first button play on opening. */
export function buttonGroups(steps = []) {
  const groups = [];
  let current = {button: null, steps: []};
  for (const s of [...steps].sort((a, b) => a.t - b.t)) {
    if (s.button) { if (current.steps.length) groups.push(current); current = {button: s.button, restarts: Boolean(s.restarts), steps: []}; }
    current.steps.push(s);
  }
  if (current.steps.length) groups.push(current);
  return groups.map(g => {
    const start = g.button ? g.steps[0].t : 0;
    return {...g, steps: g.steps.map(s => ({...s, at: s.t - start}))};
  });
}
