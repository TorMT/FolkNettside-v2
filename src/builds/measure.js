/** PART.xmin, PART.zsize, PART.count and PART.param, as the formulas in a tab use them. */
export function measure(bodies, params) {
  return name => {
    const dotAt = name.lastIndexOf(".");
    if (dotAt < 1) return undefined;
    const part = name.slice(0, dotAt), key = name.slice(dotAt + 1);
    const hit = bodies.filter(b => part === "all" || b.name === part || b.name.startsWith(`${part}[`) || b.name.startsWith(`${part}.`));
    const set = hit.length ? hit : bodies.filter(b => b.file === part), m = /^([xyz])(min|max|size)$/.exec(key);
    const own = params[set[0]?.file ?? part]?.[key] ?? params[part]?.[key];
    if (own !== undefined) return own;
    if (!set.length) return undefined;
    if (key === "count") return set.length;
    if (!m) return undefined;
    const k = "xyz".indexOf(m[1]), lo = Math.min(...set.map(b => b.bounds[k])), hi = Math.max(...set.map(b => b.bounds[k + 3]));
    return m[2] === "min" ? lo : m[2] === "max" ? hi : hi - lo;
  };
}
