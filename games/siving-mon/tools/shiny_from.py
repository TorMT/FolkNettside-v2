"""Lager shiny-sprites (assets/v6/shiny) for nye monsterbilder ved å gjenbruke fargerotasjonen arten hadde før.

Bruk: python3 tools/shiny_from.py <id> ...   (leser de gamle spritene fra git HEAD for å måle rotasjonen)
"""
import colorsys, io, subprocess, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent

def hue_shift(old, shiny):
    a, b = Image.open(old).convert("RGBA"), Image.open(shiny).convert("RGBA")
    num = den = 0.0
    import math
    sx = sy = 0.0
    for p, q in zip(list(a.getdata()), list(b.getdata())):
        if p[3] < 128 or q[3] < 128: continue
        h1, l1, s1 = colorsys.rgb_to_hls(*[c / 255 for c in p[:3]])
        h2, l2, s2 = colorsys.rgb_to_hls(*[c / 255 for c in q[:3]])
        if s1 < 0.12: continue
        d = (h2 - h1) * 2 * math.pi; sx += math.cos(d) * s1; sy += math.sin(d) * s1
    return (math.atan2(sy, sx) / (2 * math.pi)) % 1.0

def rotate(img, dh):
    out = img.copy(); px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if not a: continue
            h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            r2, g2, b2 = colorsys.hls_to_rgb((h + dh) % 1.0, l, s)
            px[x, y] = (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)
    return out

for mon in sys.argv[1:]:
    for view in ("front", "back"):
        old = io.BytesIO(subprocess.check_output(["git", "show", f"HEAD:games/siving-mon/assets/monsters/{view}/{mon}.png"]))
        shiny = ROOT / "assets/v6/shiny" / view / f"{mon}.png"
        dh = hue_shift(old, shiny)
        rotate(Image.open(ROOT / "assets/monsters" / view / f"{mon}.png").convert("RGBA"), dh).save(shiny, optimize=True)
        print(mon, view, round(dh * 360))
