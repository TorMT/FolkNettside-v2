"""Flytter fiendens plattform i kampbakgrunnene ned på bakken (den var tegnet oppå husrekka og så ut til å sveve).

Fjerner den gamle ellipse-omrisset (byttes med fargen rundt) og tegner en fylt plattform i samme stil som spillerens.
Bruk: python3 tools/fix_platforms.py assets/backgrounds/*.png
"""
import sys
from collections import Counter
from PIL import Image, ImageDraw

OLD = (234.5, 73.5, 32.5, 10.5)     # den gamle, svevende ellipsen: sentrum og halvakser (320x180-bildet)
NEW = (234, 104, 31, 8)             # ny plattform: sentrum x, y, halvakser

for path in sys.argv[1:]:
    im = Image.open(path).convert("RGBA"); px = im.load()
    fill = px[86, 139]                                          # spillerens plattform: fyll
    rim = next(px[86, y] for y in range(110, 139) if px[86, y] != px[86, y - 1] and px[86, y] != fill and y > 118)
    # 1) fjern omrisset: bare kantfargede piksler som ligger på selve ellipsekurven, ellers ville husenes kanter forsvinne
    ox, oy, orx, ory = OLD
    def on_curve(x, y):
        best = min(abs(((x + fx - ox) / orx) ** 2 + ((y + fy - oy) / ory) ** 2 - 1) for fx in (0, .5, 1) for fy in (0, .5, 1))
        return best < 0.11
    ring = [(x, y) for y in range(int(oy - ory - 2), int(oy + ory + 3)) for x in range(int(ox - orx - 2), int(ox + orx + 3)) if px[x, y] == rim and on_curve(x, y)]
    ringset = set(ring)
    for x, y in ring:
        c = Counter(px[x + dx, y + dy] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and (x + dx, y + dy) not in ringset)
        if c: px[x, y] = c.most_common(1)[0][0]
    # 2) ny plattform på bakken
    d = ImageDraw.Draw(im); cx, cy, rx, ry = NEW
    d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=fill, outline=rim)
    im.save(path, optimize=True)
    print(path, len(ring), "kantpiksler fjernet")
