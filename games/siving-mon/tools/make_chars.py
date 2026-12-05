#!/usr/bin/env python3
"""Tegner alle gåfigurene i Siving-Mon i én felles pikselstil (24×32 per bilde, 3 bilder × 4 retninger).

Bruk:  python3 -I games/siving-mon/tools/make_chars.py

Skriver assets/chars/<klasse>_0N.png (samme navn som pakkens assets/overworld/) og assets/chars/skin_<id>.png
(garderoben). Rader: ned, venstre, høyre, opp. Kolonner: står, venstre fot frem, høyre fot frem.
Figurene bygges av samme mal (hode, kropp, armer, bein) med klær og tilbehør per linjeforening, og får
automatisk skygge, lys kant og mørk kontur, så alt henger sammen.
"""
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'chars'
W, H = 24, 32

SKIN = ['#f6cfa8', '#e9b68a', '#c98d62', '#9c6644', '#6e4630']
HAIR = ['#3b2a20', '#6b4423', '#a8723c', '#d9b25f', '#1f1b1a', '#8a3b22', '#c9c4bd', '#4a4a52']


def hx(c):
    c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def shade(rgb, f):
    r, g, b, a = rgb
    if f < 1: return (int(r * f), int(g * f), int(b * f), a)
    return (min(255, int(r + (255 - r) * (f - 1))), min(255, int(g + (255 - g) * (f - 1))), min(255, int(b + (255 - b) * (f - 1))), a)


class Frame:
    def __init__(self):
        self.px = {}  # (x, y) -> (rgba, material)

    def rect(self, x0, y0, x1, y1, color, mat):
        c = hx(color) if isinstance(color, str) else color
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if 0 <= x < W and 0 <= y < H: self.px[(x, y)] = (c, mat)

    def dot(self, x, y, color, mat='detail'):
        self.rect(x, y, x, y, color, mat)

    def clear(self, x, y):
        self.px.pop((x, y), None)

    def render(self, flip=False):
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        out = {}
        for (x, y), (c, mat) in self.px.items():
            if mat in ('detail', 'eye', 'outline'): out[(x, y)] = c; continue
            same = lambda dx, dy: self.px.get((x + dx, y + dy), (None, None))[1] == mat
            f = 1.0
            if not same(1, 0) or not same(0, 1): f = 0.80          # skygge på høyre side og under
            if not same(-1, 0) and not same(0, -1): f = 1.12       # lys kant oppe til venstre
            elif not same(0, -1) and mat in ('hair', 'hat'): f = 1.15
            out[(x, y)] = shade(c, f)
        for (x, y), c in out.items(): im.putpixel((W - 1 - x if flip else x, y), c)
        # Kontur: mørk utgave av nabofargen rundt hele figuren
        src = im.copy()
        for y in range(H):
            for x in range(W):
                if src.getpixel((x, y))[3]: continue
                nb = [src.getpixel((x + dx, y + dy)) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + dx < W and 0 <= y + dy < H]
                nb = [n for n in nb if n[3]]
                if nb:
                    r = sum(n[0] for n in nb) // len(nb); g = sum(n[1] for n in nb) // len(nb); b = sum(n[2] for n in nb) // len(nb)
                    im.putpixel((x, y), (int(r * 0.32), int(g * 0.30), int(b * 0.36), 255))
        return im


# ---------- Figurmalen ----------
def figure(o, view, step):
    """view: 'down' | 'up' | 'side' (venstre; høyre speiles). step: 0 står, 1/2 skritt."""
    f = Frame()
    skin, hair = o['skin'], o['hair']
    top, bottom, shoes = o['top'], o['bottom'], o.get('shoes', '#3a3330')
    bob = 1 if step else 0                     # kroppen hever seg litt i skrittet
    y0 = 2 - bob
    side = view == 'side'
    # Bein og sko
    if side:
        if step == 0:
            f.rect(10, 24, 14, 28, bottom, 'bottom'); f.rect(9, 29, 14, 30, shoes, 'shoes')
        else:
            # Skritt: framfoten langt fram, bakfoten bak og løftet
            front, back = (7, 13) if step == 1 else (8, 12)
            f.rect(back, 24 - bob, back + 2, 27, shade(hx(bottom), 0.8), 'bottomb'); f.rect(back, 28, back + 3, 29, shade(hx(shoes), 0.85), 'shoesb')
            f.rect(front + 1, 24 - bob, front + 3, 28, bottom, 'bottom'); f.rect(front, 29, front + 3, 30, shoes, 'shoes')
            f.rect(10, 24 - bob, 13, 25 - bob, bottom, 'bottom')
    else:
        lift_l, lift_r = (1, 0) if step == 1 else (0, 1) if step == 2 else (0, 0)
        f.rect(8, 24 - bob, 11, 28 - lift_l, bottom, 'bottom'); f.rect(12, 24 - bob, 15, 28 - lift_r, bottom, 'bottom')
        f.rect(8, 29 - lift_l, 11, 30 - lift_l, shoes, 'shoes'); f.rect(12, 29 - lift_r, 15, 30 - lift_r, shoes, 'shoes')
    # Overkropp
    if o.get('robe'):
        f.rect(6 if not side else 8, 16 - bob, 17 if not side else 15, 28, o['robe'], 'robe')
    if side:
        f.rect(8, 16 - bob, 15, 25 - bob, top, 'top')
    else:
        f.rect(7, 16 - bob, 16, 25 - bob, top, 'top'); f.rect(6, 17 - bob, 17, 18 - bob, top, 'top')
    if o.get('coat'):                          # frakk/jakke utenpå (åpen foran)
        c = o['coat']
        if side: f.rect(9, 16 - bob, 15, 27 - bob, c, 'coat'); f.rect(8, 17 - bob, 8, 24 - bob, top, 'top')
        elif view == 'down': f.rect(6, 16 - bob, 9, 27 - bob, c, 'coat'); f.rect(14, 16 - bob, 17, 27 - bob, c, 'coat')
        else: f.rect(6, 16 - bob, 17, 27 - bob, c, 'coat')
    if o.get('vest'):
        v = o['vest']
        if view == 'down': f.rect(7, 18 - bob, 9, 24 - bob, v, 'vest'); f.rect(14, 18 - bob, 16, 24 - bob, v, 'vest'); f.rect(7, 22 - bob, 16, 22 - bob, '#e5e7eb', 'detail')
        elif view == 'up': f.rect(7, 17 - bob, 16, 24 - bob, v, 'vest'); f.rect(7, 22 - bob, 16, 22 - bob, '#e5e7eb', 'detail')
        else: f.rect(9, 17 - bob, 14, 24 - bob, v, 'vest'); f.rect(9, 22 - bob, 14, 22 - bob, '#e5e7eb', 'detail')
    if o.get('stripe') and view != 'up':
        f.rect(7 if not side else 8, 20 - bob, 16 if not side else 15, 20 - bob, o['stripe'], 'detail')
    if o.get('tie') and view == 'down':
        f.rect(11, 16 - bob, 12, 17 - bob, '#f8fafc', 'detail'); f.rect(11, 18 - bob, 12, 22 - bob, o['tie'], 'detail')
    if o.get('cross') and view == 'down':
        f.rect(11, 19 - bob, 12, 22 - bob, '#dc2626', 'detail'); f.rect(10, 20 - bob, 13, 21 - bob, '#dc2626', 'detail')
    if o.get('logo') and view == 'down':
        f.rect(10, 19 - bob, 13, 21 - bob, o['logo'], 'detail')
    if o.get('backpack'):
        bp = o['backpack']
        if view == 'up': f.rect(8, 17 - bob, 15, 24 - bob, bp, 'pack'); f.rect(8, 23 - bob, 15, 23 - bob, shade(hx(bp), 0.7), 'detail')
        elif side: f.rect(14, 17 - bob, 16, 23 - bob, bp, 'pack')
        else: f.rect(8, 16 - bob, 8, 22 - bob, shade(hx(bp), 0.75), 'detail'); f.rect(15, 16 - bob, 15, 22 - bob, shade(hx(bp), 0.75), 'detail')
    # Armer (svinger motsatt av beina)
    sleeve = o.get('coat') or top
    if side:
        swing = -2 if step == 1 else 2 if step == 2 else 0
        ax = 11 + swing // 2
        f.rect(ax, 17 - bob, ax + 2, 22 - bob, sleeve, 'arm'); f.rect(ax, 23 - bob, ax + 2, 24 - bob, skin, 'skin')
    else:
        la, ra = (1, -1) if step == 1 else (-1, 1) if step == 2 else (0, 0)
        f.rect(4, 17 - bob + la, 5, 22 - bob + la, sleeve, 'arm'); f.rect(4, 23 - bob + la, 5, 24 - bob + la, skin, 'skin')
        f.rect(18, 17 - bob + ra, 19, 22 - bob + ra, sleeve, 'arm'); f.rect(18, 23 - bob + ra, 19, 24 - bob + ra, skin, 'skin')
    if o.get('prop') == 'sign':                # protestskilt
        px = 19 if not side else 5
        f.rect(px, 8 - bob, px, 22 - bob, '#8b5e34', 'detail'); f.rect(px - 3, 5 - bob, px + 3, 10 - bob, '#f5f0e1', 'sign'); f.rect(px - 2, 7 - bob, px + 2, 7 - bob, '#b91c1c', 'detail')
    if o.get('prop') == 'rod':                 # fiskestang med snøre og dupp
        px = 20 if not side else 4
        f.rect(px, 1 - bob, px, 24 - bob, '#78350f', 'detail'); f.dot(px, 25 - bob, '#1f2937', 'detail')
        tip = px + (2 if not side else -2)
        f.dot(tip, 0 - bob if bob else 0, '#78350f', 'detail'); f.rect(tip, 1, tip, 6, '#e5e7eb', 'detail'); f.dot(tip, 7, '#dc2626', 'detail')
    if o.get('prop') == 'paddle':              # kajakkpadle over skulderen
        px = 20 if not side else 4
        f.rect(px, 3 - bob, px, 26 - bob, '#a16207', 'detail'); f.rect(px - 1, 1 - bob, px + 1, 5 - bob, '#16a34a', 'board'); f.rect(px - 1, 24 - bob, px + 1, 28 - bob, '#16a34a', 'board')
    if o.get('scribble') and view == 'down':    # hvit t-skjorte med tusjstreker
        for x, y in [(8, 18), (9, 19), (10, 18), (14, 20), (15, 21), (13, 22), (9, 23), (10, 22), (15, 18)]: f.dot(x, y - bob, '#6b7280', 'detail')
    if o.get('prop') == 'clipboard' and view == 'down':
        f.rect(17, 19 - bob, 20, 24 - bob, '#a16207', 'board'); f.rect(18, 20 - bob, 19, 23 - bob, '#f8fafc', 'detail')
    # Hode
    hy = y0
    if side:
        f.rect(7, hy + 2, 16, hy + 12, skin, 'skin'); f.rect(8, hy + 1, 15, hy + 1, skin, 'skin'); f.rect(8, hy + 13, 14, hy + 13, skin, 'skin')
        f.dot(6, hy + 9, skin, 'skin')          # nese
    else:
        f.rect(6, hy + 2, 17, hy + 12, skin, 'skin'); f.rect(7, hy + 1, 16, hy + 1, skin, 'skin'); f.rect(7, hy + 13, 16, hy + 13, skin, 'skin')
    f.rect(10, hy + 13, 13, 16 - bob, skin, 'skin')   # hals
    # Hår
    style = o.get('style', 'short')
    if view == 'up':
        f.rect(6, hy, 17, hy + 12, hair, 'hair'); f.rect(7, hy - 1, 16, hy - 1, hair, 'hair')
        if style == 'long': f.rect(7, hy + 12, 16, hy + 15, hair, 'hair')
        if style == 'bun': f.rect(10, hy - 3, 13, hy - 1, hair, 'hair')
        if style == 'pony': f.rect(10, hy + 12, 13, hy + 17, hair, 'hair')
    elif side:
        f.rect(8, hy - 1, 16, hy + 4, hair, 'hair'); f.rect(11, hy + 4, 16, hy + 9, hair, 'hair'); f.rect(7, hy, 7, hy + 3, hair, 'hair')
        if style == 'long': f.rect(13, hy + 9, 16, hy + 14, hair, 'hair')
        if style == 'pony': f.rect(16, hy + 4, 18, hy + 11, hair, 'hair')
        if style == 'bun': f.rect(15, hy - 2, 17, hy + 1, hair, 'hair')
        if style == 'spiky': [f.rect(x, hy - 3 + (x % 3), x, hy - 1, hair, 'hair') for x in range(9, 17, 2)]
        f.dot(9, hy + 7, '#1f2937', 'eye'); f.dot(9, hy + 8, '#1f2937', 'eye')
        if o.get('glasses'): f.rect(8, hy + 7, 10, hy + 7, '#111827', 'detail')
    else:
        f.rect(6, hy - 1, 17, hy + 3, hair, 'hair'); f.rect(6, hy + 4, 6, hy + 9, hair, 'hair'); f.rect(17, hy + 4, 17, hy + 9, hair, 'hair')
        for x in range(8, 16, 3): f.dot(x, hy + 4, hair, 'hair')   # pannelugg
        if style == 'long': f.rect(5, hy + 4, 6, hy + 13, hair, 'hair'); f.rect(17, hy + 4, 18, hy + 13, hair, 'hair')
        if style == 'bun': f.rect(10, hy - 3, 13, hy - 1, hair, 'hair')
        if style == 'pony': f.rect(17, hy + 3, 18, hy + 10, hair, 'hair')
        if style == 'spiky': [f.rect(x, hy - 3 + (x % 3), x, hy - 1, hair, 'hair') for x in range(7, 17, 2)]
        if view == 'down':
            for ex in (9, 14):
                f.dot(ex, hy + 7, '#1f2937', 'eye'); f.dot(ex, hy + 8, '#1f2937', 'eye')
            f.dot(8, hy + 10, '#f4a3a3'); f.dot(15, hy + 10, '#f4a3a3')
            if o.get('glasses'): f.rect(8, hy + 7, 10, hy + 7, '#111827', 'detail'); f.rect(13, hy + 7, 15, hy + 7, '#111827', 'detail'); f.dot(11, hy + 7, '#111827'); f.dot(12, hy + 7, '#111827')
            if o.get('beard'): f.rect(8, hy + 11, 15, hy + 13, hair, 'hair')
            if o.get('mustache'): f.rect(9, hy + 10, 14, hy + 10, o['mustache'], 'detail'); f.dot(9, hy + 11, o['mustache'], 'detail'); f.dot(14, hy + 11, o['mustache'], 'detail')
            if o.get('goatee'): f.rect(10, hy + 10, 13, hy + 10, hair, 'detail'); f.rect(11, hy + 12, 12, hy + 13, hair, 'detail')
            if o.get('midpart'): f.rect(10, hy + 3, 13, hy + 4, skin, 'skin'); f.dot(11, hy + 2, skin, 'skin'); f.dot(12, hy + 2, skin, 'skin')
    # Hodeplagg
    hat = o.get('hat')
    if hat:
        kind, col = hat
        if kind == 'cap':
            f.rect(6, hy - 2, 17, hy + 2, col, 'hat')
            if view == 'down': f.rect(6, hy + 3, 17, hy + 3, shade(hx(col), 0.7), 'detail'); f.rect(10, hy - 1, 13, hy, '#f8fafc', 'detail')
            elif side: f.rect(4, hy + 2, 8, hy + 3, shade(hx(col), 0.8), 'hat')
        elif kind == 'beanie':   # strikkelue med dusk
            f.rect(6, hy - 1, 17, hy + 3, col, 'hat'); f.rect(6, hy + 3, 17, hy + 3, '#f8fafc', 'detail'); f.rect(10, hy - 3, 13, hy - 2, '#f8fafc', 'detail')
        elif kind == 'helmet':
            f.rect(5, hy - 2, 18 if not side else 17, hy + 3, col, 'hat'); f.rect(4 if not side else 5, hy + 3, 19 if not side else 17, hy + 3, shade(hx(col), 0.8), 'hat')
        elif kind == 'sailor':
            f.rect(6, hy - 2, 17, hy + 2, '#f8fafc', 'hat'); f.rect(6, hy + 1, 17, hy + 2, col, 'hat')
            if view == 'down': f.rect(10, hy - 1, 13, hy - 1, '#d4a017', 'detail')
        elif kind == 'beanie':
            f.rect(6, hy - 3, 17, hy + 2, col, 'hat'); f.rect(6, hy + 2, 17, hy + 2, shade(hx(col), 0.75), 'detail'); f.rect(11, hy - 4, 12, hy - 4, '#f8fafc', 'detail')
        elif kind == 'beret':
            f.rect(5, hy - 2, 16, hy + 1, col, 'hat'); f.dot(12, hy - 1, '#dc2626') if view == 'down' else None
        elif kind == 'mortar':
            f.rect(6, hy - 1, 17, hy + 1, col, 'hat'); f.rect(4, hy - 3, 19, hy - 2, col, 'hat'); f.dot(19, hy - 1, '#facc15'); f.dot(19, hy, '#facc15')
        elif kind == 'goggles':
            f.rect(6, hy + 1, 17, hy + 2, '#334155', 'detail')
            if view != 'up': f.rect(8, hy, 10, hy + 2, col, 'detail'); f.rect(13, hy, 15, hy + 2, col, 'detail')
        elif kind == 'hood':
            f.rect(5, hy - 2, 18, hy + 3, col, 'hat'); f.rect(5, hy + 3, 6, hy + 12, col, 'hat'); f.rect(17, hy + 3, 18, hy + 12, col, 'hat')
            if view == 'up': f.rect(5, hy - 2, 18, hy + 13, col, 'hat')
    if o.get('censor') and view != 'up':
        f.rect(8 if not side else 9, 25 - bob, 15 if not side else 14, 27 - bob, '#111111', 'detail')
    return f


def sheet(o):
    im = Image.new('RGBA', (W * 3, H * 4), (0, 0, 0, 0))
    for row, view in enumerate(['down', 'side', 'side', 'up']):
        for col in range(3):
            fr = figure(o, view, col).render(flip=(row == 2))
            im.paste(fr, (col * W, row * H), fr)
    return im


# ---------- Klær per gruppe ----------
def outfit(cls, i):
    sk, hr = SKIN[(i * 2 + len(cls)) % len(SKIN)], HAIR[(i * 3 + len(cls)) % 6]
    style = ['short', 'long', 'pony', 'short', 'bun', 'spiky'][i % 6]
    base = dict(skin=sk, hair=hr, style=style, shoes='#3a3330')
    C = {
        'spiller': dict(top='#0f766e', bottom='#1e3a8a', hat=('cap', '#dc2626'), backpack='#f59e0b', style='short', hair='#4a2c1d', skin=SKIN[0]),
        'mannhullet': dict(top='#1e3a8a', bottom='#1e293b', hat=('sailor', '#1e3a8a'), stripe='#f8fafc'),
        'hc': dict(top='#15803d', bottom='#374151', coat='#f1f5f9', hat=('goggles', '#7dd3fc')),
        'smorekoppen': dict(top='#ea580c', bottom='#ea580c', hat=('cap', '#475569'), stripe='#facc15'),
        'omega': dict(top='#334155', bottom='#1f2937', vest='#facc15', hat=('helmet', '#f8fafc') if i % 2 else None),
        'berg': dict(top='#7c4a24', bottom='#44403c', hat=('helmet', '#facc15')),
        'aarhonen': dict(top='#3f6212', bottom='#57534e', hat=('helmet', '#f8fafc') if i % 3 == 0 else None, vest='#f97316' if i % 2 else None),
        'nabla': dict(top='#7e22ce', bottom='#1f2937', glasses=True),
        'abakus': dict(top='#b91c1c', bottom='#1f2937', hat=('hood', '#991b1b') if i % 2 else None),
        'janus': dict(top='#1e293b', bottom='#1e293b', tie='#b91c1c', shoes='#111827'),
        'dragvoll': dict(top='#6b7280', bottom='#1f2937', hat=('beanie', '#7c2d12'), prop='sign', coat='#9a3412' if i % 2 else None),
        'team_dragvoll': dict(top='#111827', bottom='#111827', hat=('beret', '#1f2937'), stripe='#7c3aed'),
        'samfundet': dict(top='#b91c1c', bottom='#1e293b', logo='#f8fafc'),
        'sit': dict(top='#166534', bottom='#1f2937', coat='#e5e7eb' if i % 2 else None, hat=('cap', '#166534')),
        'rapido': dict(top='#f8fafc', bottom='#e5e7eb', cross=True, hat=('cap', '#f8fafc'), shoes='#e5e7eb'),
        'stripa': dict(top='#e5e7eb', bottom='#1f2937', coat='#334155', tie='#0ea5e9' if i % 2 else None),
        'medisin': dict(top='#7dd3fc', bottom='#7dd3fc', shoes='#f8fafc'),
        'offshore': dict(top='#ea580c', bottom='#ea580c', hat=('helmet', '#f8fafc'), stripe='#e5e7eb'),
        'aegir': dict(top='#0f172a', bottom='#0f172a', stripe='#14b8a6', hat=('goggles', '#22d3ee')),
        'eksamensvakt': dict(top='#6b7280', bottom='#374151', glasses=True, hair=HAIR[6], prop='clipboard'),
        'professor': dict(top='#e5e7eb', bottom='#3f3f46', coat='#78350f', glasses=True, hair=HAIR[6], beard=i % 2 == 0),
        'rival': dict(top='#dc2626', bottom='#111827', style='spiky', hair=['#1f1b1a', '#8a3b22', '#3b2a20'][i % 3], coat='#7f1d1d'),
        'rektor': dict(top='#111827', bottom='#111827', robe='#111827', stripe='#d4a017', hat=('mortar', '#111827'), hair=HAIR[6], glasses=True),
    }[cls]
    base.update({k: v for k, v in C.items() if v is not None})
    if base.get('hat') is None: base.pop('hat', None)
    return base


SKINS = {
    'standard': {}, 'tisk': dict(top=None, bottom=None, censor=True), 'tisk_badekape': dict(top='#f8fafc', bottom='#f8fafc', robe='#f1f5f9', hat=None),
    'mannhullet': dict(top='#1e3a8a', bottom='#1e293b', hat=('sailor', '#1e3a8a'), stripe='#f8fafc'),
    'offshore': dict(top='#ea580c', bottom='#ea580c', hat=('helmet', '#f8fafc'), stripe='#e5e7eb', backpack=None),
    'hc': dict(top='#1d4ed8', bottom='#1d4ed8', stripe='#facc15', hat=None), 'smorekoppen': dict(top='#ea580c', bottom='#ea580c', hat=('cap', '#475569')),
    'omega': dict(top='#334155', bottom='#1f2937', vest='#facc15', hat=('helmet', '#f8fafc')), 'berg': dict(top='#7c4a24', bottom='#44403c', hat=('helmet', '#facc15')),
    'aarhonen': dict(top='#3f6212', bottom='#57534e', vest='#f97316', hat=('helmet', '#f8fafc')), 'nabla': dict(top='#7e22ce', bottom='#1f2937', coat='#f1f5f9', hat=None),
    'abakus': dict(top='#b91c1c', bottom='#1f2937', hat=('hood', '#991b1b')), 'janus': dict(top='#1e293b', bottom='#1e293b', tie='#b91c1c', hat=None, backpack=None),
    'dragvoll': dict(top='#9a3412', bottom='#1f2937', hat=('beanie', '#7c2d12')), 'medisin': dict(top='#7dd3fc', bottom='#7dd3fc', hat=None),
    'rektor': dict(top='#111827', bottom='#111827', robe='#111827', stripe='#d4a017', hat=('mortar', '#111827'), backpack=None),
    'sluppen': dict(top='#f8fafc', bottom='#1f2937', coat='#065f46', hat=None), 'vinter': dict(top='#0e7490', bottom='#1f2937', coat='#155e75', hat=('beanie', '#e11d48')),
    'samfundet': dict(top='#b91c1c', bottom='#1e293b', logo='#f8fafc', hat=None), 'tale': dict(top='#1e3a8a', bottom='#1e3a8a', stripe='#facc15', hat=('cap', '#1e3a8a')),
    'tekna': dict(top='#0369a1', bottom='#1f2937', logo='#f8fafc', hat=None), 'regn': dict(top='#facc15', bottom='#1f2937', coat='#eab308', hat=('hood', '#eab308')),
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    classes = ['spiller', 'mannhullet', 'hc', 'smorekoppen', 'omega', 'berg', 'aarhonen', 'nabla', 'abakus', 'janus', 'dragvoll', 'team_dragvoll',
               'samfundet', 'sit', 'rapido', 'stripa', 'medisin', 'offshore', 'aegir', 'eksamensvakt', 'professor', 'rival']
    n = 0
    for cls in classes:
        for i in range(6):
            sheet(outfit(cls, i)).save(OUT / f'{cls}_0{i + 1}.png'); n += 1
    sheet(outfit('rektor', 0)).save(OUT / 'rektor_01.png'); n += 1
    # Egne figurer: LIIS (leder av Anti-HC og sjef i NTNUI Padling) – langt brunt hår med midtskill, bukkeskjegg, hvit t-skjorte og padle
    liis = dict(skin=SKIN[1], hair='#5b3b24', style='long', goatee=True, midpart=True, top='#f1f5f9', bottom='#1f2937', shoes='#e5e7eb', scribble=True, prop='paddle')
    sheet(liis).save(OUT / 'liis.png'); n += 1
    # Fiskeren fra Molde: går Marin, kort svart hår, svart bart, marineblå jakke og fiskestang
    molde = dict(skin=SKIN[1], hair='#151515', style='short', mustache='#151515', top='#1e3a8a', bottom='#374151', shoes='#111827', prop='rod')
    sheet(molde).save(OUT / 'molde_fisker.png'); n += 1
    # Campervertene Mars og Lille (Tyholt-jordet) og den mystiske TISK-rekruttereren ved Tyholttårnet.
    # Nøytrale rollefigurer i samme stil som resten; ikke portretter.
    mars = dict(skin=SKIN[1], hair='#4a3426', style='short', beard=True, top='#3f6f5a', bottom='#3b3f4a', shoes='#5b4636')
    sheet(mars).save(OUT / 'camper_mars.png'); n += 1
    lille = dict(skin=SKIN[0], hair='#7a4e2d', style='pony', top='#b7793f', bottom='#2f3a4a', shoes='#e5e7eb')
    sheet(lille).save(OUT / 'camper_lille.png'); n += 1
    tisk = dict(skin=SKIN[0], hair='#e8c766', style='spiky', top='#1e3a8a', bottom='#0f172a', shoes='#f8fafc', hat=('beanie', '#dc2626'))
    sheet(tisk).save(OUT / 'tisk_rekrutterer.png'); n += 1
    player = outfit('spiller', 0)
    for sid, o in SKINS.items():
        p = dict(player); p.update(o)
        if o.get('censor'): p['top'] = p['skin']; p['bottom'] = p['skin']; p['shoes'] = p['skin']; p.pop('hat', None); p.pop('backpack', None)
        for k in [k for k, v in list(p.items()) if v is None]: p.pop(k)
        sheet(p).save(OUT / f'skin_{sid}.png'); n += 1
    print(f'{n} figurark i {OUT}')


if __name__ == '__main__':
    main()
