"""Gir de flate, prosedyretegnede monstrene volum og levende øyne.

Bruk: python3 tools/shade_sprites.py [--forhand <mappe>]   (kjør fra games/siving-mon, på urørte filer)

For hver fargeflate: lys kant mot øvre venstre, skygge mot nedre høyre (med dithering i overgangen), og kontur i en
mørk utgave av fargen ved siden av. Firkantøynene byttes med runde øyne med glimt. Detaljerte sprites (SpriteCook,
mange farger) røres ikke. Filene merkes i PNG-metadata, så et nytt kjør ikke skyggelegger to ganger.
"""
import colorsys
import json
import sys
from pathlib import Path
from PIL import Image, PngImagePlugin

ROOT = Path(__file__).resolve().parent.parent
MARK = "shaded"
MAX_COLORS = 24
SKIP = {k for k in json.loads((ROOT / "tools/spritecook-assets.json").read_text()) if k.isdigit()}


def tone(c, v, sat, toward, k):
    """Lysere/mørkere utgave med beholdt metning; skygger vris mot blått, lys mot gult."""
    h, s, val = colorsys.rgb_to_hsv(*(i / 255 for i in c[:3]))
    d = ((toward - h + 0.5) % 1) - 0.5
    h = (h + max(-k, min(k, d))) % 1
    r, g, b = colorsys.hsv_to_rgb(h, min(1, s * sat), min(1, val * v))
    return (round(r * 255), round(g * 255), round(b * 255), 255)


def lum(c):
    return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]


def mix(c, d, k):
    return tuple(round(c[i] * (1 - k) + d[i] * k) for i in range(3)) + (255,)


def shade_cell(im, eyes=True):
    w, h = im.size
    src = im.load()
    out = im.copy()
    px = out.load()

    def at(x, y):
        return src[x, y] if 0 <= x < w and 0 <= y < h else (0, 0, 0, 0)

    solid = lambda c: c[3] > 127
    ink = lambda c: solid(c) and lum(c) < 62
    eye_px = set()

    # ---------- Øyne: mørk firkant med lys strek inni ----------
    if eyes:
        seen, found = set(), []

        def draw_eye(cx, cy, rx, ry):
            for yy in range(int(cy - ry - 1), int(cy + ry + 2)):
                for xx in range(int(cx - rx - 1), int(cx + rx + 2)):
                    if not (0 <= xx < w and 0 <= yy < h) or not solid(at(xx, yy)):
                        continue
                    d = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
                    if d > 1.35:
                        continue
                    if d > 0.85:
                        col = (30, 34, 48, 255)                       # kant rundt øyet
                    elif ((xx - cx - 0.5) / (rx * 0.62)) ** 2 + ((yy - cy - 0.3) / (ry * 0.72)) ** 2 <= 1:
                        col = (28, 30, 52, 255) if yy <= cy + ry * 0.25 else (62, 84, 140, 255)   # iris
                    else:
                        col = (250, 250, 255, 255)
                    px[xx, yy] = col
                    eye_px.add((xx, yy))
            gx, gy = int(cx), int(cy - ry * 0.45)
            for xx, yy in ((gx, gy), (gx + 1, gy), (gx, gy + 1)):
                if (xx, yy) in eye_px:
                    px[xx, yy] = (255, 255, 255, 255)

        for y in range(h):
            for x in range(w):
                c = at(x, y)
                if (x, y) in seen or not (solid(c) and lum(c) > 190) or not (ink(at(x - 1, y)) and ink(at(x + 1, y))):
                    continue
                n = 1
                while solid(at(x, y + n)) and lum(at(x, y + n)) > 190 and n < 7:
                    n += 1
                if not (2 <= n <= 6 and ink(at(x, y - 1)) and ink(at(x, y + n))):
                    continue
                x0 = x1 = x
                while ink(at(x0 - 1, y + 1)) and x - x0 < 3:
                    x0 -= 1
                while ink(at(x1 + 1, y + 1)) and x1 - x < 4:
                    x1 += 1
                if x1 - x0 < 2:
                    continue
                for i in range(n):
                    seen.add((x, y + i))
                cx, cy = (x0 + x1) / 2, y + (n - 1) / 2
                rx, ry = max(2.4, (x1 - x0 + 1) / 2 + 0.4), max(2.8, n / 2 + 1.2)
                draw_eye(cx, cy, rx, ry)
                found.append((int(cx), int(y), n, cx, cy, rx, ry))

        for ex, ey, n, cx, cy, rx, ry in found[:]:
            if any(abs(f[1] - ey) <= 2 and f[0] != ex and abs(f[0] - ex) <= 18 for f in found):
                continue
            for dx in [d for k in range(5, 17) for d in (-k, k)]:
                x, my = ex + dx, int(cy)
                block = all(ink(at(x + i, my + j)) for i in (-1, 0, 1) for j in (-1, 0, 1))
                around = sum(not ink(at(x + i, my + j)) and solid(at(x + i, my + j)) for i, j in ((-4, 0), (4, 0), (0, -5), (0, 5)))
                if block and around >= 3:
                    x0 = x1 = x
                    while ink(at(x0 - 1, my)) and x - x0 < 3:
                        x0 -= 1
                    while ink(at(x1 + 1, my)) and x1 - x < 3:
                        x1 += 1
                    draw_eye((x0 + x1) / 2, cy, rx, ry)
                    found.append(((x0 + x1) // 2, ey, n, (x0 + x1) / 2, cy, rx, ry))
                    break

    # ---------- Volum i fargeflatene ----------
    done = set()
    for y in range(h):
        for x in range(w):
            c = at(x, y)
            if (x, y) in done or not solid(c) or ink(c):
                continue
            region, stack = [], [(x, y)]
            done.add((x, y))
            while stack:
                p = stack.pop()
                region.append(p)
                for q in ((p[0] + 1, p[1]), (p[0] - 1, p[1]), (p[0], p[1] + 1), (p[0], p[1] - 1)):
                    if q not in done and at(*q) == c:
                        done.add(q)
                        stack.append(q)
            if len(region) < 14:
                continue
            inside = set(region)
            size = max(p[1] for p in region) - min(p[1] for p in region) + 1
            depth = 2 if size < 14 else 3 if size < 26 else 4

            def reach(p, dx, dy, limit):
                for i in range(1, limit + 1):
                    if (p[0] + dx * i, p[1] + dy * i) not in inside:
                        return i
                return limit + 1

            for p in region:
                if p in eye_px:
                    continue
                low = min(reach(p, 0, 1, depth + 1), reach(p, 1, 1, depth), reach(p, 1, 0, depth))
                high = min(reach(p, 0, -1, depth), reach(p, -1, -1, depth), reach(p, -1, 0, depth))
                if low <= depth - 1:
                    px[p] = tone(c, 0.76, 1.14, 0.66, 0.018)
                elif low <= depth + 1:
                    px[p] = tone(c, 0.9, 1.07, 0.66, 0.008)
                elif high == 1:
                    px[p] = mix(tone(c, 1.16, 1.0, 0.14, 0.03), (255, 255, 255), 0.3)
                elif high == 2:
                    px[p] = tone(c, 1.1, 0.96, 0.14, 0.02)

    # ---------- Kontur i mørk utgave av fargen ved siden av ----------
    for y in range(h):
        for x in range(w):
            if (x, y) in eye_px or not ink(at(x, y)):
                continue
            edge = any(not solid(at(x + dx, y + dy)) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            near = [at(x + dx, y + dy) for dx, dy in ((1, 0), (0, 1), (-1, 0), (0, -1))]
            near = [n for n in near if solid(n) and not ink(n)]
            if not (edge and near):
                continue
            lit = not solid(at(x, y - 1)) or not solid(at(x - 1, y))
            px[x, y] = mix(max(near, key=lum), (20, 16, 44), 0.55 if lit else 0.74)
    return out


def process(path, cell, eyes, preview=None, skip_boxes=()):
    im = Image.open(path)
    if im.info.get(MARK) or path.stem.split("_")[0] in SKIP:
        return 0
    im = im.convert("RGBA")
    cw, ch = cell or im.size
    out = im.copy()
    changed = 0
    for y in range(0, im.height, ch):
        for x in range(0, im.width, cw):
            if any(bx <= x < bx + bw and by <= y < by + bh for bx, by, bw, bh in skip_boxes):
                continue
            part = im.crop((x, y, x + cw, y + ch))
            colors = part.getcolors(4096)
            if colors is None or len([c for _, c in colors if c[3] > 127]) > MAX_COLORS:
                continue
            out.paste(shade_cell(part, eyes), (x, y))
            changed += 1
    if not changed:
        return 0
    info = PngImagePlugin.PngInfo()
    info.add_text(MARK, "1")
    out.save((preview / path.name) if preview else path, pnginfo=info, optimize=True)
    return 1


def main():
    preview = Path(sys.argv[sys.argv.index("--forhand") + 1]) if "--forhand" in sys.argv else None
    total = 0
    if preview:
        preview.mkdir(parents=True, exist_ok=True)
        for f in sorted((ROOT / "assets/monsters/front").glob("*.png")):
            process(f, None, True, preview)
        return
    for d in ("monsters/front", "monsters/back", "v6/shiny/front", "v6/shiny/back"):
        for f in sorted((ROOT / "assets" / d).glob("*.png")):
            total += process(f, None, not d.endswith("back"))
    for f in sorted((ROOT / "assets/animations/monsters").glob("*.png")):
        total += process(f, (80, 80), not f.stem.endswith("back"))
    data = (ROOT / "js/data/v7.js").read_text()
    species = json.loads(data[data.index("const FOLLOWERS = ") + 18:data.index("\n", data.index("const FOLLOWERS = "))].rstrip("; "))["species"]
    boxes = [(r["x"], r["y"], r["w"] * r["frames"], r["h"] * len(r["dirs"])) for k, r in species.items() if k in SKIP]
    for n in ("followers.png", "followers_shiny.png"):
        total += process(ROOT / "assets/v7" / n, (32, 32), False, None, boxes)
    print(f"{total} filer skyggelagt")


if __name__ == "__main__":
    main()
