#!/usr/bin/env python3
"""Komponerer musikken i Siving-Mon: ett chiptune-spor per by, rutetema, kamptype og noen spesielle steder.

Bruk:  python3 -I games/siving-mon/tools/make_music.py

Hvert spor er en sømløs loop (16 takter) bygget av en akkordrekke, en melodi laget av et motiv som gjentas og varieres,
bass, arpeggio og trommer. Stemningen styres av toneart, skala, tempo og instrumentering per spor (SONGS nederst).
Skriver assets/music/<navn>.mp3 (ffmpeg). Ingen eksisterende musikk er brukt; alt er generert her.
"""
import random
import sys
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'music'
SR = 22050
SCALES = {
    'major': [0, 2, 4, 5, 7, 9, 11], 'minor': [0, 2, 3, 5, 7, 8, 10], 'dorian': [0, 2, 3, 5, 7, 9, 10],
    'mixo': [0, 2, 4, 5, 7, 9, 10], 'lydian': [0, 2, 4, 6, 7, 9, 11], 'phrygian': [0, 1, 3, 5, 7, 8, 10], 'harm': [0, 2, 3, 5, 7, 8, 11],
}


def freq(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def osc(kind, f, n, duty=0.5):
    t = np.arange(n) / SR
    ph = (t * f) % 1.0
    if kind == 'square': return np.where(ph < duty, 1.0, -1.0)
    if kind == 'tri': return 4 * np.abs(ph - 0.5) - 1
    if kind == 'saw': return 2 * ph - 1
    if kind == 'sine': return np.sin(2 * np.pi * ph)
    if kind == 'accordion':   # trekkspill: to sagtenner litt ustemt mot hverandre + firkant
        ph2 = (t * f * 1.006) % 1.0
        return 0.45 * (2 * ph - 1) + 0.35 * (2 * ph2 - 1) + 0.2 * np.where(ph < 0.5, 1.0, -1.0)
    if kind == 'bell':
        return np.sin(2 * np.pi * ph) * 0.7 + np.sin(2 * np.pi * ((t * f * 2.76) % 1.0)) * 0.3 * np.exp(-t * 6)
    raise ValueError(kind)


def env(n, a=0.005, d=0.08, s=0.6, r=0.05):
    e = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = min(na, n); e[:na] = np.linspace(0, 1, na) if na else e[:na]
    nd = min(nd, n - na); e[na:na + nd] = np.linspace(1, s, nd) if nd else e[na:na + nd]
    if nr and n > nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


def note(buf, start, length, midi, kind, vol, duty=0.5, adsr=(0.005, 0.08, 0.6, 0.05), vib=0.0):
    n = int(length * SR); s = int(start * SR)
    if s >= len(buf) or n <= 0: return
    n = min(n, len(buf) - s)
    f = freq(midi)
    if vib:
        t = np.arange(n) / SR
        ph = np.cumsum(f * (1 + vib * np.sin(2 * np.pi * 5.5 * t) * np.clip(t * 3, 0, 1)) / SR) % 1.0
        w = np.where(ph < duty, 1.0, -1.0) if kind == 'square' else 4 * np.abs(ph - 0.5) - 1
        if kind in ('accordion', 'bell'): w = osc(kind, f, n)
    else:
        w = osc(kind, f, n, duty)
    buf[s:s + n] += w * env(n, *adsr) * vol


def drum(buf, start, kind, vol):
    s = int(start * SR)
    if kind == 'kick':
        n = int(0.16 * SR); t = np.arange(n) / SR
        w = np.sin(2 * np.pi * np.cumsum(150 * np.exp(-t * 30) + 45) / SR) * np.exp(-t * 18)
    elif kind == 'snare':
        n = int(0.14 * SR); t = np.arange(n) / SR
        w = (np.random.uniform(-1, 1, n) * 0.8 + np.sin(2 * np.pi * 190 * t) * 0.3) * np.exp(-t * 26)
    else:  # hihat
        n = int(0.04 * SR); t = np.arange(n) / SR
        w = np.random.uniform(-1, 1, n) * np.exp(-t * 90)
        w = np.diff(np.concatenate([[0], w]))  # lysere
    n = min(len(w), len(buf) - s)
    if n > 0: buf[s:s + n] += w[:n] * vol


def put(buf, start, w, vol):
    s = int(start * SR); n = min(len(w), len(buf) - s)
    if n > 0 and s >= 0: buf[s:s + n] += w[:n] * vol


def sound(kind, rnd):
    """Korte lydsignaturer som gir hvert sted sin egen klang."""
    if kind == 'bubble':   # boblende kolber (HC): små sinus-glidninger oppover
        n = int(0.09 * SR); t = np.arange(n) / SR; f0 = rnd.uniform(500, 900)
        return np.sin(2 * np.pi * np.cumsum(f0 * (1 + t * 9)) / SR) * np.exp(-t * 30)
    if kind == 'anvil':    # metallklang (Smørekoppen): uharmoniske deltoner
        n = int(0.5 * SR); t = np.arange(n) / SR
        return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(523, 0.5), (1371, 0.3), (2219, 0.2), (3010, 0.12)]) * np.exp(-t * 9)
    if kind == 'steam':    # damp
        n = int(0.35 * SR); t = np.arange(n) / SR; w = np.random.uniform(-1, 1, n)
        return np.convolve(w, np.ones(6) / 6, 'same') * np.sin(np.pi * t / t[-1]) * 0.6
    if kind == 'zap':      # elektrisk summing (Omega): sagtann som faller i tone
        n = int(0.18 * SR); t = np.arange(n) / SR
        return (2 * ((np.cumsum(1800 * np.exp(-t * 14) + 60) / SR) % 1) - 1) * np.exp(-t * 12) * 0.7
    if kind == 'pick':     # hakke mot stein (Berg)
        n = int(0.12 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 2600 * t) * 0.6 + np.random.uniform(-1, 1, n) * 0.4) * np.exp(-t * 45)
    if kind == 'hammer':   # hammer i treverk (Aarhønen)
        n = int(0.1 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 330 * t) + np.random.uniform(-1, 1, n) * 0.5) * np.exp(-t * 55)
    if kind == 'star':     # stjerneglitter (Nabla): høye klokketoner
        n = int(0.8 * SR); t = np.arange(n) / SR; f = freq(rnd.choice([84, 86, 88, 91, 93, 96]))
        return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 5)
    if kind == 'bleep':    # data (Abakus): korte firkantpip
        n = int(0.05 * SR); f = freq(rnd.choice([84, 88, 91, 96, 100]))
        return osc('square', f, n, 0.25) * np.exp(-np.arange(n) / SR * 40)
    if kind == 'buoy':     # bøyeklokke (Mannhullet)
        n = int(1.4 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 392 * t) + 0.5 * np.sin(2 * np.pi * 392 * 2.4 * t)) * np.exp(-t * 2.5)
    if kind == 'gull':     # måke
        n = int(0.35 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * np.cumsum(1500 - 900 * t / t[-1] + 120 * np.sin(t * 60)) / SR) * np.sin(np.pi * t / t[-1]) * 0.5
    if kind == 'wave':     # bølger
        n = int(2.0 * SR); t = np.arange(n) / SR; w = np.random.uniform(-1, 1, n)
        return np.convolve(w, np.ones(40) / 40, 'same') * np.sin(np.pi * t / t[-1]) ** 2 * 2.5
    if kind == 'wind':     # vind i fjellet
        n = int(3.0 * SR); t = np.arange(n) / SR; w = np.random.uniform(-1, 1, n)
        return np.convolve(w, np.ones(80) / 80, 'same') * np.sin(np.pi * t / t[-1]) * 4
    if kind == 'bird':     # fuglekvitter
        n = int(0.22 * SR); t = np.arange(n) / SR; f0 = rnd.uniform(2400, 3600)
        return np.sin(2 * np.pi * np.cumsum(f0 + 700 * np.sin(t * 70)) / SR) * np.sin(np.pi * t / t[-1]) * 0.5
    if kind == 'frog':     # frosk i myra
        n = int(0.18 * SR); t = np.arange(n) / SR
        return osc('square', 110, n, 0.3) * np.sin(np.pi * t / t[-1]) * (0.6 + 0.4 * np.sin(t * 2 * np.pi * 30))
    raise ValueError(kind)


# Når og hvor ofte signaturen spilles: (lyd, takt-posisjoner i åttedeler eller 'rnd', volum)
FLAVOR = {
    'mannhullet': [('buoy', [0], 0.16, 4), ('gull', 'rnd', 0.10, 3), ('wave', [0], 0.10, 2)],
    'hc': [('bubble', 'rnd8', 0.10, 1)],
    'smorekoppen': [('anvil', [2, 6], 0.13, 1), ('steam', [7], 0.10, 2)],
    'omega': [('zap', [3, 7], 0.08, 1), ('zap', 'rnd', 0.06, 2)],
    'berg': [('pick', [0, 3], 0.12, 1)],
    'aarhonen': [('hammer', [0, 1, 2], 0.12, 2), ('hammer', [4, 5], 0.10, 2)],
    'nabla': [('star', 'rnd', 0.10, 1)],
    'abakus': [('bleep', 'rnd8', 0.07, 1)],
    'rute_kyst': [('wave', [0], 0.12, 2), ('gull', 'rnd', 0.08, 4)],
    'rute_fjell': [('wind', [0], 0.10, 4)],
    'rute_park': [('bird', 'rnd', 0.07, 2)], 'rute_lov': [('bird', 'rnd', 0.07, 2)],
    'rute_myr': [('frog', 'rnd', 0.09, 2)], 'rute_industri': [('anvil', [6], 0.08, 2)],
    'dragvoll': [('wind', [0], 0.09, 4)], 'tittel': [('star', 'rnd', 0.06, 2)],
}


def compose(name, root, scale, bpm, prog, style, seed):
    rnd = random.Random(seed); np.random.seed(seed)
    sc = SCALES[scale]
    beat = 60 / bpm; bar = beat * 4; bars = 16
    total = bar * bars
    mel, bass, arp, drums = (np.zeros(int(total * SR) + SR) for _ in range(4))
    deg = lambda d, octave=0: root + 12 * octave + sc[d % 7] + 12 * (d // 7)
    chords = [prog[(b // 2) % len(prog)] for b in range(bars)]
    # Motiv: rytme (i åttedeler) og tonetrinn relativt til akkorden, laget én gang og variert
    rhythms = [[2, 1, 1, 2, 2], [1, 1, 2, 1, 1, 2], [3, 1, 2, 2], [2, 2, 1, 1, 2], [1, 1, 1, 1, 2, 2]]
    motif_r = rnd.choice(rhythms) + rnd.choice(rhythms)
    motif_s = [rnd.choice([0, 2, 4, 2, 1, 3, 4, 5, 7]) for _ in motif_r]
    lead, duty = style.get('lead', ('square', 0.5))
    for b in range(0, bars, 2):
        c = chords[b]
        part = (b // 2) % 4
        steps = list(motif_s)
        if part == 1: steps = [s + rnd.choice([0, 1, -1]) for s in steps]
        if part == 3: steps[-1] = 0; steps[-2] = rnd.choice([1, 2])   # kadens tilbake til grunntonen
        t = b * bar
        if style.get('sparse') and part % 2 == 1:  # roligere: annenhver frase er hvile med en lang tone
            note(mel, t, bar * 2 * 0.9, deg(c + 4, 1), lead, 0.16, duty, (0.05, 0.3, 0.5, 0.3), 0.004); continue
        for r, s_ in zip(motif_r, steps):
            ln = r * beat / 2
            note(mel, t, ln * 0.92, deg(c + s_, 1), lead, 0.18, duty, (0.004, 0.06, 0.55, 0.04), style.get('vib', 0.003))
            t += ln
    # Bass og arpeggio etter akkorden
    bass_pat = style.get('bass', [0, 0, 4, 0])
    for b in range(bars):
        c, t0 = chords[b], b * bar
        for i, d in enumerate(bass_pat):
            note(bass, t0 + i * beat, beat * 0.85, deg(c + d, -1), 'tri', 0.32, adsr=(0.003, 0.05, 0.8, 0.03))
        if style.get('arp', True):
            rate = style.get('arp_rate', 4)
            for i in range(4 * rate // 2):
                d = [0, 2, 4, 7][i % 4]
                note(arp, t0 + i * beat * 2 / rate, beat * 2 / rate * 0.8, deg(c + d, style.get('arp_oct', 1)), 'square', 0.06, 0.125, (0.002, 0.04, 0.4, 0.02))
        if style.get('pad'):
            for d in (0, 2, 4):
                note(arp, t0, bar * 0.98, deg(c + d, 0), 'tri', 0.05, adsr=(0.15, 0.2, 0.8, 0.2))
    # Trommer
    dp = style.get('drums', 'pop')
    for b in range(bars):
        t0 = b * bar
        for i in range(8):
            t = t0 + i * beat / 2
            if dp == 'none': break
            if dp in ('pop', 'drive', 'battle'):
                if i in (0, 4) or (dp in ('drive', 'battle') and i == 6): drum(drums, t, 'kick', 0.5)
                if i in (2, 6): drum(drums, t, 'snare', 0.25)
                drum(drums, t, 'hat', 0.08 if i % 2 else 0.12)
                if dp == 'battle': drum(drums, t + beat / 4, 'hat', 0.06)
            elif dp == 'soft':
                if i == 0: drum(drums, t, 'kick', 0.35)
                if i == 4: drum(drums, t, 'snare', 0.12)
                if i % 2 == 0: drum(drums, t, 'hat', 0.05)
            elif dp == 'march':
                if i % 2 == 0: drum(drums, t, 'kick' if i % 4 == 0 else 'snare', 0.3)
            elif dp == 'shanty':
                if i in (0, 3, 6): drum(drums, t, 'kick', 0.4)
                if i in (2, 5): drum(drums, t, 'snare', 0.18)
    fx = np.zeros_like(mel)
    for kind, when, vol, every in FLAVOR.get(name, []):
        for b in range(0, bars, every):
            if when == 'rnd': hits = [rnd.randrange(8)] if rnd.random() < 0.8 else []
            elif when == 'rnd8': hits = rnd.sample(range(8), 3)
            else: hits = when
            for h in hits: put(fx, b * bar + h * beat / 2, sound(kind, rnd), vol)
    mix = mel + bass + arp + drums * style.get('drum_vol', 1.0) + fx
    n = int(total * SR)
    tail = mix[n:]; mix = mix[:n]; mix[:len(tail)] += tail     # hale tilbake til starten: sømløs loop
    mix = mix / max(1e-6, np.max(np.abs(mix))) * 0.85
    return mix


# Kampmusikk (egen komponist): 32 takter med intro-riff, A-del, B-del et trinn opp, oppbygging med tammer og A igjen
# med terts-stemme. Pumpende sekstendels-bass, synkopert melodi, trommefill hver fjerde takt og crash ved nye deler.
def drum_extra(buf, start, kind, vol):
    s = int(start * SR)
    if kind == 'tom':
        n = int(0.22 * SR); t = np.arange(n) / SR
        w = np.sin(2 * np.pi * np.cumsum(220 * np.exp(-t * 12) + 90) / SR) * np.exp(-t * 11)
    else:  # crash
        n = int(0.9 * SR); t = np.arange(n) / SR
        w = np.diff(np.concatenate([[0], np.random.uniform(-1, 1, n)])) * np.exp(-t * 4.5)
    n = min(len(w), len(buf) - s)
    if n > 0: buf[s:s + n] += w[:n] * vol


def compose_battle(name, root, scale, bpm, prog, style, seed):
    rnd = random.Random(seed); np.random.seed(seed)
    sc = SCALES[scale]
    beat = 60 / bpm; bar = beat * 4; bars = 32
    total = bar * bars
    mel, harm, bass, arp, drums = (np.zeros(int(total * SR) + SR) for _ in range(5))
    deg = lambda d, octave=0, up=0: root + up + 12 * octave + sc[d % 7] + 12 * (d // 7)
    # Form: 0–1 intro, 2–9 A, 10–17 B (et trinn opp), 18–21 oppbygging, 22–29 A' med stemme, 30–31 overgang til starten
    section = lambda b: 'intro' if b < 2 else 'A' if b < 10 else 'B' if b < 18 else 'build' if b < 22 else 'A2' if b < 30 else 'turn'
    up = lambda b: 2 if section(b) == 'B' else 0
    chord = lambda b: prog[(b // 2) % len(prog)] if section(b) != 'build' else [prog[-1], prog[-1], 4, 4][b - 18]
    lead, duty = style.get('lead', ('square', 0.25))
    # Melodimotiv i sekstendeler: synkopert, gjentas og varieres
    pat = [(0, 3, 0), (3, 1, 2), (4, 2, 4), (6, 2, 2), (8, 3, 5), (11, 1, 4), (12, 2, 2), (14, 2, 1)]
    pat2 = [(0, 2, 7), (2, 2, 6), (4, 2, 4), (6, 2, 5), (8, 4, 4), (12, 2, 2), (14, 2, 0)]
    for b in range(bars):
        sec, c, t0, s16 = section(b), chord(b), b * bar, beat / 4
        if sec in ('A', 'B', 'A2'):
            p = pat if (b // 2) % 2 == 0 else pat2
            for st, ln, d in p:
                dd = d + (rnd.choice([0, 0, 1, -1]) if b % 4 == 3 else 0)
                note(mel, t0 + st * s16, ln * s16 * 0.9, deg(c + dd, 1, up(b)), lead[0] if isinstance(lead, tuple) else lead, 0.17, duty, (0.003, 0.05, 0.6, 0.03), 0.004)
                if sec == 'A2': note(harm, t0 + st * s16, ln * s16 * 0.9, deg(c + dd + 2, 1, up(b)), 'square', 0.08, 0.125, (0.003, 0.05, 0.5, 0.03))
        elif sec in ('intro', 'turn'):   # riff i oktaver
            for i, d in enumerate([0, 0, 7, 0, 6, 0, 4, 2] * 2):
                note(mel, t0 + i * s16 * 2, s16 * 1.7, deg(d, 0), 'saw', 0.14, 0.5, (0.002, 0.04, 0.5, 0.02))
        else:                            # oppbygging: stigende linje
            for i in range(8):
                note(mel, t0 + i * beat / 2, beat / 2 * 0.85, deg(c + i, 1), lead[0] if isinstance(lead, tuple) else lead, 0.15, duty, (0.003, 0.04, 0.6, 0.02))
        # Pumpende bass i sekstendeler (grunntone/oktav)
        for i in range(16):
            d = c if i % 8 != 6 else c + 4
            note(bass, t0 + i * s16, s16 * 0.8, deg(d, -1 + (i % 2), up(b)), 'tri', 0.3 if i % 2 == 0 else 0.2, adsr=(0.002, 0.03, 0.7, 0.02))
        # Arpeggio
        for i in range(8):
            note(arp, t0 + i * beat / 2, beat / 2 * 0.7, deg(c + [0, 2, 4, 2, 4, 6, 4, 2][i], 1, up(b)), 'square', 0.05, 0.125, (0.002, 0.03, 0.4, 0.02))
        # Trommer: drive med ekstra hihat, fill hver 4. takt, crash ved nye deler
        if b in (0, 2, 10, 18, 22, 30): drum_extra(drums, t0, 'crash', 0.18)
        for i in range(16):
            t = t0 + i * s16
            fill = b % 4 == 3 and i >= 12 or section(b) == 'build' and b == 21 and i >= 8
            if fill: drum_extra(drums, t, 'tom', 0.32 - (i % 4) * 0.03); continue
            if i in (0, 6, 8, 11) or (section(b) == 'build' and i % 4 == 0): drum(drums, t, 'kick', 0.5)
            if i in (4, 12): drum(drums, t, 'snare', 0.3)
            drum(drums, t, 'hat', 0.1 if i % 2 == 0 else 0.05)
    mix = mel + harm + bass + arp + drums * style.get('drum_vol', 1.0)
    n = int(total * SR)
    tail = mix[n:]; mix = mix[:n]; mix[:len(tail)] += tail
    return mix / max(1e-6, np.max(np.abs(mix))) * 0.85


def save(name, data):
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f: tmp = f.name
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((data * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '48k', str(OUT / f'{name}.mp3')], check=True)
    Path(tmp).unlink()


# navn: (grunntone, skala, tempo, akkordrekke som skalatrinn, stil)
SONGS = {
    'tittel':      (60, 'major', 100, [0, 5, 3, 4], dict(pad=True, drums='soft')),
    'mannhullet':  (62, 'dorian', 108, [0, 6, 0, 4], dict(drums='shanty', bass=[0, 4, 0, 4], lead=('accordion', 0.5), vib=0.008)),
    'hc':          (62, 'dorian', 116, [0, 3, 0, 4], dict(drums='pop', arp_rate=8, lead=('square', 0.25))),
    'smorekoppen': (57, 'mixo', 122, [0, 6, 3, 0], dict(drums='drive', bass=[0, 0, 0, 4], lead=('saw', 0.5))),
    'omega':       (57, 'minor', 132, [0, 5, 6, 4], dict(drums='drive', arp_rate=8, arp_oct=2, lead=('square', 0.125))),
    'berg':        (52, 'minor', 90, [0, 3, 5, 4], dict(drums='march', bass=[0, 0, 7, 4], lead=('accordion', 0.5), drum_vol=1.2, vib=0.005)),
    'aarhonen':    (60, 'major', 102, [0, 3, 4, 0], dict(drums='soft', bass=[0, 4, 2, 4], lead=('square', 0.5), vib=0.006)),
    'nabla':       (65, 'lydian', 84, [0, 1, 0, 4], dict(drums='soft', pad=True, sparse=True, arp_rate=6, lead=('bell', 0.5))),
    'abakus':      (57, 'dorian', 128, [0, 5, 3, 4], dict(drums='drive', arp_rate=16, arp_oct=1, pad=True, lead=('square', 0.25))),
    'samfundet':   (60, 'major', 124, [0, 4, 5, 3], dict(drums='pop', bass=[0, 4, 7, 4], lead=('square', 0.5))),
    'stolavs':     (64, 'major', 88, [0, 3, 4, 3], dict(drums='soft', pad=True, sparse=True, arp=False, lead=('tri', 0.5))),
    'moholt':      (62, 'mixo', 96, [0, 6, 3, 0], dict(drums='soft', lead=('square', 0.25))),
    'bakklandet':  (62, 'major', 104, [0, 5, 1, 4], dict(drums='soft', bass=[0, 4, 2, 4], lead=('square', 0.5), vib=0.006)),
    'dragvoll':    (55, 'phrygian', 76, [0, 1, 0, 6], dict(drums='none', pad=True, sparse=True, arp_rate=2, lead=('tri', 0.5))),
    'liga':        (60, 'major', 124, [0, 3, 4, 0], dict(drums='march', pad=True, lead=('saw', 0.5))),
    'sluppen':     (57, 'harm', 140, [0, 3, 4, 4], dict(drums='drive', arp_rate=8, lead=('square', 0.125))),
    'rute_park':   (60, 'major', 108, [0, 3, 4, 0], dict(drums='pop', lead=('square', 0.5))),
    'rute_kyst':   (62, 'major', 104, [0, 4, 3, 4], dict(drums='shanty', lead=('square', 0.25), vib=0.006)),
    'rute_fjell':  (57, 'minor', 114, [0, 5, 6, 4], dict(drums='march', lead=('saw', 0.5))),
    'rute_lov':    (62, 'dorian', 100, [0, 3, 0, 6], dict(drums='soft', lead=('tri', 0.5), vib=0.006)),
    'rute_myr':    (55, 'minor', 88, [0, 5, 3, 4], dict(drums='soft', pad=True, sparse=True, lead=('tri', 0.5))),
    'rute_industri': (57, 'minor', 120, [0, 0, 5, 6], dict(drums='drive', bass=[0, 0, 0, 0], arp_rate=8, lead=('square', 0.125))),
    'kamp_vill':   (57, 'minor', 150, [0, 5, 6, 4], dict(drums='battle', arp_rate=8, lead=('square', 0.25))),
    'kamp_trener': (55, 'minor', 156, [0, 6, 5, 4], dict(drums='battle', arp_rate=8, bass=[0, 0, 7, 0], lead=('saw', 0.5))),
    'kamp_sjef':   (53, 'harm', 164, [0, 5, 3, 4], dict(drums='battle', arp_rate=16, pad=True, lead=('square', 0.125))),
    'kamp_pvp':    (58, 'dorian', 158, [0, 3, 6, 4], dict(drums='battle', arp_rate=8, lead=('square', 0.25))),
    'rapido':      (65, 'major', 92, [0, 3, 4, 0], dict(drums='none', pad=True, arp_rate=4, lead=('tri', 0.5))),
}


def main():
    only = set(sys.argv[1:])        # f.eks. «python3 tools/make_music.py kamp_vill kamp_sjef» lager bare de sporene
    for i, (name, (root, scale, bpm, prog, style)) in enumerate(SONGS.items()):
        if only and name not in only: continue
        fn = compose_battle if name.startswith('kamp_') else compose
        save(name, fn(name, root, scale, bpm, prog, style, seed=1000 + i * 17))
    print(f'{len(SONGS)} spor i {OUT}')


if __name__ == '__main__':
    main()
