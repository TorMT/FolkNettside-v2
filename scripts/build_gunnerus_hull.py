#!/usr/bin/env python3
"""Build the closed calculation hull of R/V Gunnerus from the published lines plan.

Source: polarkonsult/Lines Plan Rev0.dxf in the Gunnerus Open Data Set
(https://github.com/shiplab/gunnerus, CC BY-NC 4.0). Standard library only.

    python3 scripts/build_gunnerus_hull.py <gunnerus clone> [output.glb]

The body plan gives a station at every 0.5 m. The hull is the outer shell with both
skegs, a flat transom at frame -2 and a closed flat deck at the 1-deck (4.287 m).
Forecastle, superstructure, bar keel thickness and appendages are not included.

Axes of the output (glTF, Y up): X forward from AP, Y up from baseline, Z = -port.
"""
import bisect, hashlib, json, math, struct, sys
from pathlib import Path

DECK = 4.287                      # depth to 1-deck, main particulars on the lines plan
BL, FRAME0, BODY_CL, PLAN_CL = 25121.5, 15343.7, 58434.0, 16646.5   # drawing origins, mm


# ---------------------------------------------------------------- DXF reading
def entities(path):
    lines = path.read_text(encoding="utf-8", errors="replace").split("\n")
    section, previous, current, poly, out = None, None, None, None, []
    for i in range(0, len(lines) - 1, 2):
        try:
            code = int(lines[i])
        except ValueError:
            continue
        value = lines[i + 1].strip()
        if code == 2 and previous == (0, "SECTION"):
            section = value
        previous = (code, value)
        if section != "ENTITIES":
            continue
        if code == 0:
            if current:
                kind, codes = current
                if kind == "POLYLINE":
                    poly = {"type": kind, "codes": codes, "pts": []}
                elif kind == "VERTEX" and poly:
                    d = dict(codes)
                    poly["pts"].append((float(d[10]), float(d[20])))
                else:
                    out.append({"type": kind, "codes": codes})
            if value == "SEQEND" and poly:
                out.append(poly)
                poly = None
            current = (value, [])
        elif current:
            current[1].append((code, value))
    return out


def points(e):
    codes, kind = e["codes"], e["type"]
    if kind == "POLYLINE":
        return e["pts"]
    d = dict(codes)
    if kind == "LINE":
        return [(float(d[10]), float(d[20])), (float(d[11]), float(d[21]))]
    if kind != "SPLINE":
        return []
    knots = [float(v) for k, v in codes if k == 40]
    xs = [float(v) for k, v in codes if k == 10]
    ys = [float(v) for k, v in codes if k == 20]
    ws = [float(v) for k, v in codes if k == 41] or [1.0] * len(xs)
    degree, n = int(d[71]), len(xs)

    def de_boor(t):
        k = degree
        while k < n - 1 and t >= knots[k + 1]:
            k += 1
        p = [[xs[j] * ws[j], ys[j] * ws[j], ws[j]] for j in range(k - degree, k + 1)]
        for r in range(1, degree + 1):
            for j in range(degree, r - 1, -1):
                i = j + k - degree
                span = knots[i + degree - r + 1] - knots[i]
                a = 0 if span == 0 else (t - knots[i]) / span
                p[j] = [(1 - a) * p[j - 1][q] + a * p[j][q] for q in range(3)]
        return (p[degree][0] / p[degree][2], p[degree][1] / p[degree][2])

    spans = sorted(set(knots[degree:n + 1]))
    out = [de_boor(a + (b - a) * s / 16) for a, b in zip(spans, spans[1:]) for s in range(16)]
    out.append(de_boor(spans[-1] - 1e-9))
    return out


# ---------------------------------------------------------------- helpers
def dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def crossings(line, value, axis):
    """Other coordinate where a polyline crosses coordinate `axis` == value."""
    out = []
    for a, b in zip(line, line[1:]):
        if a[axis] != b[axis] and (a[axis] - value) * (b[axis] - value) <= 0:
            t = (value - a[axis]) / (b[axis] - a[axis])
            out.append(a[1 - axis] + t * (b[1 - axis] - a[1 - axis]))
    return sorted(out)


def chain(pieces, start_test, stop=None):
    """Join curve pieces end to end, starting at the piece accepted by start_test."""
    for index, piece in enumerate(pieces):
        for q in (piece, piece[::-1]):
            if start_test(q):
                line, used = list(q), {index}
                while True:
                    end, found = line[-1], []
                    if stop and len(line) > 2 and stop(end):
                        return line
                    for j, other in enumerate(pieces):
                        if j in used:
                            continue
                        for r in (other, other[::-1]):
                            if dist(r[0], end) < 0.012 and dist(r[-1], end) > 0.012:
                                # widest piece first: skips the small keel details
                                found.append((-max(a for a, _ in r), j, r))
                    if not found:
                        return line
                    _, j, r = min(found, key=lambda f: f[:2])
                    used.add(j)
                    line += r[1:]
    raise SystemExit("no station curve found")


def rejoin(line, pieces):
    """Where the side is drawn as a curve overlapping the bottom (x = 8 m), switch to it."""
    for i, point in enumerate(line):
        for piece in pieces:
            for q in (piece, piece[::-1]):
                if q[-1][0] > 4.79 and dist(q[0], point) < 0.012:
                    return line[:i] + q
    raise SystemExit("station curve does not reach the side")


def clip_top(line, top):
    out = [line[0]]
    for a, b in zip(line, line[1:]):
        if b[1] > top:
            t = (top - a[1]) / (b[1] - a[1])
            out.append((a[0] + t * (b[0] - a[0]), top))
            return out
        out.append(b)
    out.append((out[-1][0], top))       # vertical side up to the deck
    return out


def arc(line):
    s = [0.0]
    for a, b in zip(line, line[1:]):
        s.append(s[-1] + dist(a, b))
    return s


def at_arc(line, s, v):
    i = min(max(bisect.bisect_left(s, v), 1), len(line) - 1)
    span = s[i] - s[i - 1]
    t = 0 if span == 0 else (v - s[i - 1]) / span
    return tuple(line[i - 1][k] + t * (line[i][k] - line[i - 1][k]) for k in (0, 1))


def pchip(xs, ys, x):
    """Monotone cubic interpolation (no overshoot between data points)."""
    n = len(xs)
    h = [xs[i + 1] - xs[i] for i in range(n - 1)]
    d = [(ys[i + 1] - ys[i]) / h[i] for i in range(n - 1)]
    m = [d[0]] + [0.0] * (n - 2) + [d[-1]]
    for i in range(1, n - 1):
        if d[i - 1] * d[i] > 0:
            w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]
            m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    i = min(max(bisect.bisect_right(xs, x) - 1, 0), n - 2)
    t = (x - xs[i]) / h[i]
    return ((2 * t**3 - 3 * t**2 + 1) * ys[i] + (t**3 - 2 * t**2 + t) * h[i] * m[i]
            + (-2 * t**3 + 3 * t**2) * ys[i + 1] + (t**3 - t**2) * h[i] * m[i + 1])


# ---------------------------------------------------------------- lines plan
def read_lines_plan(repo):
    path = repo / "polarkonsult" / "Lines Plan Rev0.dxf"
    body, plan, outline = [], [], []
    for e in entities(path):
        d = dict(e["codes"])
        layer = d.get(8) or ""
        p = points(e) if layer.startswith("03_Lines") else []
        if len(p) < 2:
            continue
        if layer == "03_Lines_Frames1" and min(q[0] for q in p) > 52000:
            body.append([((a - BODY_CL) / 1000, (b - BL) / 1000) for a, b in p])
        elif layer == "03_Lines_Buttocks" and e["type"] == "SPLINE" and max(q[0] for q in p) < 52000:
            line = [((a - FRAME0) / 1000, (b - BL) / 1000) for a, b in p]
            if not outline or max(a for a, _ in line) - min(a for a, _ in line) > \
                    max(a for a, _ in outline) - min(a for a, _ in outline):
                outline = line          # the centreline profile is the longest one
        elif layer == "03_Lines_Waterlines" and max(q[1] for q in p) < 23000:
            plan.append([((a - FRAME0) / 1000, (b - PLAN_CL) / 1000) for a, b in p])
    return path, body, plan, outline


def knuckle_line(plan, first):
    """Knuckle of the skeg in the half breadth plan, from its aft tip forward."""
    line = list(first)
    while line[-1][0] < 13.7:
        end = line[-1]
        for piece in plan:
            for q in (piece, piece[::-1]):
                if dist(q[0], end) < 0.012 and q[-1][0] > end[0] + 0.5:
                    line += q[1:]
                    break
            else:
                continue
            break
        else:
            break
    return line


def build(repo):
    path, body, plan, outline = read_lines_plan(repo)

    def keel(x):
        return crossings(outline, x, 0)[0]

    def stem(z):
        return crossings(outline, z, 1)[-1]

    def segment(a, b):
        for piece in plan:
            for q in (piece, piece[::-1]):
                if dist(q[0], a) < 0.02 and dist(q[-1], b) < 0.02:
                    return q
        raise SystemExit(f"knuckle curve {a} - {b} not found")

    knuckles = [
        knuckle_line(plan, segment((1.25, 2.7), (3.0, 2.147))),
        knuckle_line(plan, segment((1.56, 2.7), (3.0, 2.6))),
        knuckle_line(plan, segment((1.56, 2.7), (3.0, 2.8))),
        knuckle_line(plan, segment((1.25, 2.7), (3.0, 3.29))),
    ]
    aft = [[(-a, z) for a, z in p] for p in body if max(a for a, _ in p) <= 0.0005]
    fore = [p for p in body if min(a for a, _ in p) >= -0.0005]

    def starts_at(x):
        z = keel(x)
        return lambda q: abs(q[0][0]) < 0.06 and abs(q[0][1] - z) < 0.0045 and max(a for a, _ in q) > 0.01

    stations = [k * 0.5 for k in range(-2, 65)]          # -1.0 ... 32.0
    sections = {}
    for x in stations:
        pieces = aft if x <= 16.5 else fore
        stop = (lambda e: e[0] > 4.79) if x <= 16.5 else (lambda e: e[1] > DECK)
        if x == 32.0:
            # The station starts 30 mm clear of the stem bar, so it is picked by that point.
            curve = next(p for p in fore if dist(p[0], (0.079, 0.586)) < 0.01 and len(p) > 2)
            sections[x] = clip_top([(0.0, keel(x))] + curve, DECK)
            continue
        line = chain(pieces, starts_at(x), stop)
        if x <= 16.5 and line[-1][0] < 4.79:
            line = rejoin(line, pieces)
        sections[x] = clip_top(line, DECK)

    # Common parametrisation: the same number of points between the same knuckles.
    counts = [10, 16, 3, 16, 34]
    aft_of_skeg = [2.55, 2.66, 2.74, 2.85]      # all close to the skeg tip at y = 2.7
    forward_of_skeg = [1.875, 2.65, 2.75, 3.525]

    def breaks(x):
        line = sections[x]
        s = arc(line)
        hs = aft_of_skeg if x < 2.0 else forward_of_skeg if x > 13.5 else \
            [crossings(k, x, 0)[-1] for k in knuckles]
        out = [0.0]
        for h in hs:
            for i in range(1, len(line)):
                if line[i][0] >= h and s[i] >= out[-1]:
                    a, b = line[i - 1], line[i]
                    t = 0 if b[0] == a[0] else max(0, min(1, (h - a[0]) / (b[0] - a[0])))
                    out.append(max(out[-1], s[i - 1] + t * (s[i] - s[i - 1])))
                    break
            else:
                out.append(out[-1])
        return [v / s[-1] for v in out] + [1.0]

    held = breaks(14.0)
    rings = {}
    for x in stations:
        line, s = sections[x], arc(sections[x])
        fractions = breaks(x) if x < 14 else held
        ring = []
        for (a, b), n in zip(zip(fractions, fractions[1:]), counts):
            ring += [at_arc(line, s, (a + (b - a) * i / n) * s[-1]) for i in range(n)]
        ring.append(line[-1])
        rings[x] = [(0.0 if i == 0 else h, z) for i, (h, z) in enumerate(ring)]

    # Bulb and stem forward of the last station, as y(x) along each waterline.
    bow_x = 32.0
    bulbs = {}
    for x in (32.5, 33.0, 33.5, 34.0):
        bulbs[x] = chain(fore, starts_at(x), lambda e: abs(e[0] - 0.05) < 0.002 or e[1] > DECK)
    upper = next(p if p[0][1] < p[-1][1] else p[::-1] for p in fore
                 if len(p) > 2 and abs(min(z for _, z in p) - 3.913) < 0.01)

    def half_breadth(x, z):
        line = bulbs[x]
        hit = crossings(line, z, 1)
        if hit and z <= max(b for _, b in line):
            return max(hit)
        if x == 32.5 and z >= upper[0][1]:
            return crossings(upper, z, 1)[-1]
        return None

    columns = 16
    grid = []
    for h0, z in rings[bow_x]:
        xf = max(bow_x, stem(z))
        xs, ys = [bow_x], [h0 * h0]
        for x in (32.5, 33.0, 33.5, 34.0):
            h = half_breadth(x, z)
            if x < xf - 0.05 and h is not None:
                xs.append(x)
                ys.append(h * h)
        row = []
        if xf - bow_x < 1e-3:
            row = [(bow_x, h0 if i < columns else 0.0, z) for i in range(columns + 1)]
        else:
            xs.append(xf)
            ys.append(0.0)
            for i in range(columns + 1):
                x = bow_x + (xf - bow_x) * math.sin(math.pi / 2 * i / columns)
                row.append((x, h0 if i == 0 else 0.0 if i == columns else math.sqrt(max(0, pchip(xs, ys, x))), z))
        grid.append(row)

    # ---- mesh: (x, y to port, z)
    index, vertices, faces = {}, [], []

    def vertex(p):
        key = tuple(round(c, 4) + 0.0 for c in p)
        if key not in index:
            index[key] = len(vertices)
            vertices.append(key)
        return index[key]

    def triangle(a, b, c):
        t = (vertex(a), vertex(b), vertex(c))
        if len(set(t)) == 3:
            faces.append(t)

    def mirror(p):
        return (p[0], -p[1], p[2])

    def side(a, b, c, d):
        """Quad on the port side, mirrored to starboard. a-b aft, d-c forward."""
        triangle(a, b, c)
        triangle(a, c, d)
        triangle(mirror(a), mirror(c), mirror(b))
        triangle(mirror(a), mirror(d), mirror(c))

    full = [[(x, h, z) for h, z in rings[x]] for x in stations]
    for a, b in zip(full, full[1:]):
        for j in range(len(a) - 1):
            side(a[j], a[j + 1], b[j + 1], b[j])
    for j in range(len(grid) - 1):
        for i in range(columns):
            side(grid[j][i], grid[j + 1][i], grid[j + 1][i + 1], grid[j][i + 1])

    ring = full[0]                                     # transom, facing aft
    for a, b in zip(ring, ring[1:]):
        triangle(a, mirror(b), b)
        triangle(a, mirror(a), mirror(b))
    edge = [r[-1] for r in full] + grid[-1][1:]        # deck, facing up
    for a, b in zip(edge, edge[1:]):
        triangle(a, mirror(a), mirror(b))
        triangle(a, mirror(b), b)
    return path, vertices, faces


def check_closed(vertices, faces):
    edges = {}
    for f in faces:
        for a, b in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0])):
            edges[(a, b)] = edges.get((a, b), 0) + 1
    bad = [e for e, n in edges.items() if n != 1 or edges.get((e[1], e[0])) != 1]
    volume = 0.0
    for f in faces:
        (ax, ay, az), (bx, by, bz), (cx, cy, cz) = (vertices[i] for i in f)
        volume += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6
    return bad, volume


def write_glb(path, vertices, faces, extras):
    pos = [(x, z, -y) for x, y, z in vertices]        # glTF: Y up
    vbin = b"".join(struct.pack("<3f", *p) for p in pos)
    ibin = b"".join(struct.pack("<3H", *f) for f in faces)
    ibin += b"\0" * (-len(ibin) % 4)
    doc = {
        "asset": {"version": "2.0", "generator": "build_gunnerus_hull.py", "extras": extras},
        "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": "calculation-hull"}],
        "meshes": [{"name": "calculation-hull", "primitives": [{"attributes": {"POSITION": 0}, "indices": 1}]}],
        "buffers": [{"byteLength": len(vbin) + len(ibin)}],
        "bufferViews": [{"buffer": 0, "byteOffset": 0, "byteLength": len(vbin), "target": 34962},
                        {"buffer": 0, "byteOffset": len(vbin), "byteLength": len(faces) * 6, "target": 34963}],
        "accessors": [
            {"bufferView": 0, "componentType": 5126, "count": len(pos), "type": "VEC3",
             "min": [min(p[i] for p in pos) for i in range(3)], "max": [max(p[i] for p in pos) for i in range(3)]},
            {"bufferView": 1, "componentType": 5123, "count": len(faces) * 3, "type": "SCALAR"}],
    }
    jbin = json.dumps(doc, separators=(",", ":")).encode()
    jbin += b" " * (-len(jbin) % 4)
    data = vbin + ibin
    total = 12 + 8 + len(jbin) + 8 + len(data)
    path.write_bytes(struct.pack("<4sII", b"glTF", 2, total) + struct.pack("<I4s", len(jbin), b"JSON") + jbin
                     + struct.pack("<I4s", len(data), b"BIN\0") + data)


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    repo = Path(sys.argv[1])
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else \
        Path(__file__).resolve().parents[1] / "data" / "engineering" / "gunnerus-hull.glb"
    source, vertices, faces = build(repo)
    bad, volume = check_closed(vertices, faces)
    if bad or volume <= 0 or len(vertices) > 65535:
        raise SystemExit(f"hull is not closed: {len(bad)} bad edges, volume {volume:.1f}: "
                         + str([(vertices[a], vertices[b]) for a, b in bad[:6]]))
    write_glb(out, vertices, faces, {
        "source": "shiplab/gunnerus polarkonsult/Lines Plan Rev0.dxf",
        "sourceSha256": hashlib.sha256(source.read_bytes()).hexdigest(),
        "license": "CC BY-NC 4.0",
        "attribution": "Gunnerus Open Data Set (NTNU), drawings courtesy of polarkonsult. Changed: closed calculation hull lofted from the body plan.",
    })
    print(f"{out}: {len(vertices)} vertices, {len(faces)} triangles, {out.stat().st_size} bytes, volume {volume:.1f} m3")


if __name__ == "__main__":
    main()
