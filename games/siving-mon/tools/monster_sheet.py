"""Lager kampsprites for et monster fra ett 128x64-bilde med forfra (venstre) og bakfra (høyre).

Bruk: python3 tools/monster_sheet.py <id> <ark.png>

Skriver assets/monsters/{front,back}/<id>.png (64x64) og assets/animations/monsters/<id>_{front,back}.png
(6x6 ruter à 80x80: idle, enter, attack, hit, faint, victory) i samme geometri som de gamle arkene, så
SIVING_ANIMATIONS (js/data/anim-data.js) kan stå uendret. Hver halvdel beskjæres, sentreres og settes med
føttene på samme linje (y=61) som de gamle spritene.
"""
import sys
from pathlib import Path
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
FOOT, OFFSET = 61, (8, 6)           # føttene i 64-spriten, spriten i 80-ruten (anker 40,67)


def clean(half: Image.Image) -> Image.Image:
    half = half.convert("RGBA")
    px = half.load()
    for y in range(half.height):          # halvgjennomsiktige kantpiksler blir enten helt synlige eller borte
        for x in range(half.width):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, 255 if a >= 128 else 0)
    box = half.getbbox()
    if not box:
        raise SystemExit("tom halvdel")
    body = half.crop(box)
    if body.width > 62 or body.height > 60:   # for stor: krymp med nærmeste nabo til den passer
        k = min(62 / body.width, 60 / body.height)
        body = body.resize((max(1, round(body.width * k)), max(1, round(body.height * k))), Image.NEAREST)
    out = Image.new("RGBA", (64, 64))
    out.alpha_composite(body, ((64 - body.width) // 2, FOOT - body.height))
    return out


def tint(img, k, col=(255, 255, 255)):
    mixed = Image.blend(img, Image.new("RGBA", img.size, col + (255,)), k)
    mixed.putalpha(img.getchannel("A"))
    return mixed if k else img


def fade(img, a):
    out = img.copy(); out.putalpha(img.getchannel("A").point(lambda v: int(v * a)))
    return out


def frame(sprite, dx=0, dy=0, scale=1.0):
    f = Image.new("RGBA", (80, 80))
    if scale == 1.0:
        f.alpha_composite(sprite, (OFFSET[0] + dx, OFFSET[1] + dy))
        return f
    w = max(1, round(64 * scale))          # innglidning: vokser fra føttene (anker 40,67)
    f.alpha_composite(sprite.resize((w, w), Image.NEAREST), (40 - w // 2 + dx, 67 - round(FOOT * scale) + dy))
    return f


def sheet(sprite, back):
    d = 1 if back else -1                     # forfra går angrepet mot venstre (mot spilleren), bakfra mot høyre
    rows = [
        [frame(sprite, 0, y) for y in (0, -1, -2, -1, 0, 0)],
        [frame(sprite, scale=k) for k in (0.1, 0.25, 0.5, 0.8, 1.06, 1.0)],
        [frame(sprite, d * x, y) for x, y in ((0, 0), (-3, -1), (3, -3), (8, -2), (4, -1), (0, 0))],
        [frame(tint(sprite, k), x) for x, k in ((0, 0), (4, .7), (-2, 0), (3, .7), (-1, 0), (0, 0))],
        [frame(fade(ImageEnhance.Brightness(sprite).enhance(b), a), 0, y) for y, a, b in ((0, 1, 1), (2, .8, .85), (3, .6, .7), (5, .4, .55), (6, .2, .4), (6, 0, .3))],
        [frame(sprite, 0, y) for y in (0, -5, -8, -4, 0, -2)],
    ]
    out = Image.new("RGBA", (480, 480))
    for r, row in enumerate(rows):
        for c, f in enumerate(row):
            out.alpha_composite(f, (c * 80, r * 80))
    return out


def main(mon_id, path):
    src = Image.open(path).convert("RGBA")
    if src.size != (128, 64):
        raise SystemExit(f"forventet 128x64, fikk {src.size}")
    for view, half in (("front", src.crop((0, 0, 64, 64))), ("back", src.crop((64, 0, 128, 64)))):
        sprite = clean(half)
        sprite.save(ROOT / "assets/monsters" / view / f"{mon_id}.png", optimize=True)
        sheet(sprite, view == "back").save(ROOT / "assets/animations/monsters" / f"{mon_id}_{view}.png", optimize=True)
    print("ok", mon_id)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
