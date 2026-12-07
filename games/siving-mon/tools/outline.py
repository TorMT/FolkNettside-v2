"""Gir gamle monstersprites en 1 px mørk kontur der kanten mangler en, i samme stil som de nye spritene.

Bruk: python3 tools/outline.py [--skip id,id] fil.png ...   (fungerer for 64x64-sprites og 6x6-animasjonsark)
Konturfargen er nabopikselens farge gjort mye mørkere, så den følger fargen på monsteret.
"""
import sys
from PIL import Image

def outline(path):
    im = Image.open(path).convert("RGBA"); W, H = im.size; px = im.load(); src = im.copy().load()
    cell = 80 if W == 480 else W   # animasjonsark: hold konturen inne i hver rute
    add = 0
    for y in range(H):
        for x in range(W):
            if src[x, y][3] >= 128: continue
            best = None
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                X, Y = x + dx, y + dy
                if not (0 <= X < W and 0 <= Y < H) or X // cell != x // cell or Y // cell != y // cell: continue
                r, g, b, a = src[X, Y]
                if a >= 128: best = (r, g, b, a); break
            if not best: continue
            r, g, b, a = best
            if 0.3 * r + 0.59 * g + 0.11 * b < 70: continue          # kanten er alt mørk: ingen ny kontur
            px[x, y] = (int(r * .22) + 8, int(g * .22) + 10, int(b * .22) + 18, a)
            add += 1
    im.save(path, optimize=True)
    return add

if __name__ == "__main__":
    args = sys.argv[1:]; skip = set()
    if args and args[0] == "--skip": skip = set(args[1].split(",")); args = args[2:]
    n = 0
    for p in args:
        if p.rsplit("/", 1)[-1].split("_")[0].split(".")[0] in skip: continue
        outline(p); n += 1
    print("kontur på", n, "filer")
