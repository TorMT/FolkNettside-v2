#!/usr/bin/env python3
"""Eksporter det levende Siving-Mon-kartet slik spillet faktisk bygger det (alle moduler lastet i nettleseren).

Bruk (fra repo-roten, med Playwright installert):
    python3 games/siving-mon/tools/export_live.py /sti/til/ny-mappe

Lager i den nye mappen (som ikke kan finnes fra før, og må ligge utenfor spillkilden):
  world-live.json   alle kart med fliser, ankre, objekter (typer, posisjoner, ID-er), soner og valideringsfeil
  map-data.js       data for map-viewer.html (samme format som portable/map-viewer.html i masterpakken)
  map-viewer.html   kartleseren (kopieres hvis den finnes i masterpakken som andre argument, ellers en enkel leser)
Ingen kildefiler endres. Funksjoner (betingelser) eksporteres bare som navn, aldri som kode.
"""
import json, sys, subprocess, socket, time, hashlib, pathlib, contextlib

REPO = pathlib.Path(__file__).resolve().parents[3]
GAME = REPO / "games" / "siving-mon"

JS = r"""(() => {
  const maps = {}, errors = [];
  const plain = o => { const r = {}; for (const [k, v] of Object.entries(o)) { if (typeof v === 'function') r[k] = '[betingelse]'; else if (v === null || ['string', 'number', 'boolean'].includes(typeof v)) r[k] = v; else if (Array.isArray(v) && v.every(x => typeof x !== 'object' || x === null)) r[k] = v; } return r; };
  for (const id of Object.keys(MAP_DEFS)) {
    let m; try { m = getMap(id); } catch (e) { errors.push('bygg ' + id + ': ' + e.message); continue; }
    maps[id] = { id, name: m.name, region: m.region || null, w: m.w, h: m.h, tiles: m.tiles.map(r => r.join('')), anchors: m.anchors,
      objects: Object.values(m.objects).map(plain), crates: m.crates, zones: m.zones,
      facades: (m.facades || []).map(f => [f.x, f.y, f.w, f.h]) };
  }
  for (const [id, m] of Object.entries(maps)) {
    if (m.tiles.length !== m.h || m.tiles.some(r => r.length !== m.w)) errors.push('form ' + id);
    for (const [k, a] of Object.entries(m.anchors)) if (a.x < 0 || a.y < 0 || a.x >= m.w || a.y >= m.h) errors.push('anker ' + id + '.' + k);
    for (const o of m.objects) if (o.to && (!maps[o.to] || (o.at && !maps[o.to].anchors[o.at]))) errors.push('warp ' + id + ' -> ' + o.to + '.' + o.at);
  }
  const C9 = typeof V9_CONTENT !== 'undefined' ? V9_CONTENT : null;
  const viewer = { sourceCommit: null, scope: 'Levende geometri fra nettleseren etter at alle moduler er lastet (V8D, V9, V10, V12, V14, breddeflyttinger).',
    maps: Object.fromEntries(Object.entries(maps).map(([id, m]) => [id, { id, name: m.name, region: m.region, tiles: m.tiles, anchors: m.anchors, v9: !!(C9 && C9.areas.some(a => a.id === id)) }])),
    facadeBounds: maps.trondheim ? maps.trondheim.facades : [],
    v9Areas: C9 ? C9.areas.map(a => ({ ...a, tiles: maps[a.id] ? maps[a.id].tiles : [] })) : [],
    v9Trainers: C9 ? C9.trainers.map(t => ({ id: t.id, area: t.area, pos: t.pos })) : [],
    v9Collectibles: C9 ? C9.collectibles.map(c => ({ id: c.id, area: c.area, pos: c.pos, kind: c.kind })) : [],
    v9Hints: C9 && C9.hints ? C9.hints.map(h => ({ id: h.id, pos: h.pos })) : [] };
  return JSON.stringify({ maps, errors, viewer, counts: { maps: Object.keys(maps).length,
    v10Sites: typeof V10_CONTENT !== 'undefined' ? V10_CONTENT.world_sites.length : 0,
    v9Quests: C9 ? C9.quests.length : 0, v10Upgrades: typeof V10_CONTENT !== 'undefined' ? V10_CONTENT.quest_upgrades.length : 0,
    widthMoves: typeof V10_WIDTH !== 'undefined' && V10_WIDTH ? V10_WIDTH.done.length : 0 } });
})()"""

SIMPLE_VIEWER = """<!doctype html><html lang="no"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Siving-Mon · levende kart</title>
<style>body{margin:0;font:14px system-ui;background:#0f172a;color:#e2e8f0}header{padding:12px 16px}select,input{font:inherit}#s{overflow:auto;max-height:82vh}canvas{image-rendering:pixelated}</style>
<header><b>Siving-Mon · levende kart</b> <select id="m"></select> skala <input id="k" type="range" min="2" max="24" value="5"> <span id="c"></span></header><div id="s"><canvas id="cv"></canvas></div>
<script src="map-data.js"></script><script>
const d=window.SIVING_MAP_DATA,col={'#':'#545c67','B':'#9e8368',':':'#b6ad96',',':'#579354','m':'#6e547c','g':'#8ebc72','T':'#306c4b','~':'#5e9dc0','w':'#6bacca','=':'#af8c5f','q':'#c8c6b8','.':'#d7c29d','x':'#81705f','|':'#746e65','X':'#9f80b9'};
const sel=document.getElementById('m');for(const [id,m] of Object.entries(d.maps)){const o=document.createElement('option');o.value=id;o.textContent=(m.name||id)+' ('+id+')';sel.append(o)}
function draw(){const m=d.maps[sel.value],k=+document.getElementById('k').value,cv=document.getElementById('cv'),g=cv.getContext('2d');cv.width=m.tiles[0].length*k;cv.height=m.tiles.length*k;
m.tiles.forEach((r,y)=>[...r].forEach((c,x)=>{g.fillStyle=col[c]||'#aebbaa';g.fillRect(x*k,y*k,k,k)}));g.fillStyle='#f5c842';for(const a of Object.values(m.anchors))g.fillRect(a.x*k,a.y*k,k,k)}
sel.onchange=draw;document.getElementById('k').oninput=draw;cv.onclick=e=>{const r=e.target.getBoundingClientRect(),k=+document.getElementById('k').value;document.getElementById('c').textContent=sel.value+' x='+Math.floor((e.clientX-r.left)/k)+' y='+Math.floor((e.clientY-r.top)/k)};draw();
</script></html>"""


def free_port():
    with contextlib.closing(socket.socket()) as s:
        s.bind(("127.0.0.1", 0)); return s.getsockname()[1]


def main():
    if len(sys.argv) < 2: sys.exit("Oppgi en ny mappe for eksporten")
    out = pathlib.Path(sys.argv[1]).resolve()
    if out.exists(): sys.exit("Mappen finnes allerede; velg en ny")
    if out == GAME or GAME in out.parents: sys.exit("Eksporten må ligge utenfor spillkilden")
    viewer_src = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
    from playwright.sync_api import sync_playwright
    port = free_port()
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=REPO, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(0.8)
        with sync_playwright() as p:
            b = p.chromium.launch(); pg = b.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(f"http://127.0.0.1:{port}/games/siving-mon/index.html"); pg.wait_for_timeout(1200)
            data = json.loads(pg.evaluate(JS)); b.close()
    finally:
        srv.terminate()
    commit = subprocess.run(["git", "-C", str(REPO), "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip() or None
    data["viewer"]["sourceCommit"] = commit
    out.mkdir(parents=True)
    (out / "world-live.json").write_text(json.dumps({"commit": commit, "counts": data["counts"], "validationErrors": data["errors"], "pageErrors": errs, "maps": data["maps"]}, ensure_ascii=False, indent=1))
    (out / "map-data.js").write_text("window.SIVING_MAP_DATA = " + json.dumps(data["viewer"], ensure_ascii=False) + ";\n")
    html = viewer_src.read_text() if viewer_src and viewer_src.exists() else SIMPLE_VIEWER
    html = html.replace("45 eksisterende kart + 44 V9-kart", f"{data['counts']['maps']} kart fra levende spill (commit {(commit or '?')[:7]})")
    (out / "map-viewer.html").write_text(html)
    digest = hashlib.sha256((out / "world-live.json").read_bytes()).hexdigest()[:16]
    print(f"Eksporterte {data['counts']['maps']} kart (V10-steder {data['counts']['v10Sites']}, V9-oppdrag {data['counts']['v9Quests']}, "
          f"oppgraderte {data['counts']['v10Upgrades']}, breddeflyttinger {data['counts']['widthMoves']}); valideringsfeil: {len(data['errors'])}; sidefeil: {len(errs)}; sha256 {digest}")
    for e in data["errors"][:20] + errs[:5]: print("  ", e)
    if data["errors"] or errs: sys.exit(1)


if __name__ == "__main__":
    main()
