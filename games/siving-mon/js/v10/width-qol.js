// Siving-Mon V10.1 – breddekrav på hovedgatene (docs/TERRAIN_AND_WIDTH.md i V10-pakken).
// Første trinn etter pakken: flytt dekor og statiske NPC-er ut av gangflaten til lommer i samme region,
// og utvid lokalt der en by ikke får plass. Hver flytting er eksplisitt: kilden må ha akkurat det objektet,
// og målet må være en ledig, gåbar rute utenfor gangflaten. Ved konflikt feiler den høylytt og lar kartet være.
// Lastes etter alle moduler som legger objekter på Trondheim-kartet, før første getMap().
const V10_WIDTH = (() => {
  // [fra, til, hva som skal stå der (deko-bilde, NPC-snakk/trener eller V8D-ID), ny retning]
  const MOVES = [
    // St. Olavs: midtgata mellom poliklinikkene (x 7–11) holdes fri
    [[8, 53], [13, 53], 'v8d:med_student@oya'],
    [[11, 54], [14, 55], 'v10_stolavs_01'],
    [[9, 55], [4, 56], 'oya_placebo', 'right'],
    [[10, 57], [13, 56], 'v8d:offshore@oya'],
    [[9, 59], [5, 61], 'lamp'],
    [[9, 62], [13, 62], 'potted_plant'],
    // Samfundet: fra plassen sørover (x 46–50) og langs sørkvartalet (y 61–65)
    [[50, 54], [57, 53], '*npc'],
    [[50, 57], [59, 58], '*npc'],
    [[46, 60], [40, 62], '*'],
    [[49, 62], [44, 66], '*'],
    [[53, 63], [62, 61], '*'],
    [[57, 63], [63, 66], '*'],
    [[48, 65], [42, 66], '*'],
    // Nidaros: fra domkirka langs sørsiden av plassen
    [[48, 24], [44, 22], 'v10_nidaros_02'],
    [[57, 27], [64, 27], 'lamp'],
    // Laven: fra klubbdøra sørover (x 7–11)
    [[12, 19], [14, 19], 'v8d:dykkerguide@laven'],
    [[10, 20], [13, 20], 'sign'],
    [[8, 21], [4, 21], 'v8d:guild_dykkergruppa@laven'],
    [[11, 21], [14, 21], 'v10_laven_03'],
    // Solsiden: promenaden fra bryggehusene ned mot plassen (x 84–90)
    [[85, 17], [80, 18], 'birch'],
    [[85, 21], [80, 22], 'bench'],
    [[88, 21], [92, 18], 'sol_havn'],
    [[90, 19], [93, 20], 'sign'],
    // Bakklandet: langs kvartalet mot elva (y 57–61)
    [[85, 60], [81, 62], 'v10_bakklandet_02'],
    [[87, 59], [82, 66], 'bicycle'],
    [[90, 61], [90, 65], 'bench'],
    [[93, 60], [95, 64], 'oak'],
    [[96, 61], [97, 66], 'birch'],
    // Moholt: fra terrassen ned til gangveien mot Dragvoll
    [[170, 66], [175, 66], 'bicycle'],
  ];
  // Lokal utvidelse: én rad gress sør for Nidaros-plassen (rad 29 var trevegg), så plassen får fire rader rundt monumentet.
  // Moholt: skogkanten mellom terrassen og gangveien mot Dragvoll var to ruter høy. Tre trær på to rader blir gress,
  // så overgangen blir fire ruter. Gangveien sør for dette er fortsatt omgitt av trær (ingen ny vei rundt bommen).
  const WIDEN = [{ y: 29, x0: 44, x1: 62, from: 'T', to: 'g' }, { y: 68, x0: 168, x1: 170, from: 'T', to: 'g' }, { y: 69, x0: 168, x1: 170, from: 'T', to: 'g' },
    // Dragvoll: biblioteksdøra (160,85) hadde bare én rad foran seg før skyggekrattet. Forplass 3×2 etter kravet.
    { y: 87, x0: 159, x1: 161, from: 'm', to: 'x' }];
  const done = [], issues = [];
  const key = (x, y) => x + ',' + y;
  const what = o => o.v8dAnchor ? 'v8d:' + o.v8dAnchor : o.talk || o.trainer || o.img || o.type;
  function freeAt(m, x, y) {
    const ch = m.tiles[y]?.[x];
    return !!ch && !!TILES[ch]?.walk && !m.objects[key(x, y)] && !m.crates.some(c => c.x === x && c.y === y)
      && !Object.values(m.anchors).some(a => a.x === x && a.y === y);
  }
  function apply(m) {
    for (const w of WIDEN) for (let x = w.x0; x <= w.x1; x++) {
      const row = m.tiles[w.y], ch = row[x];
      if (ch === w.to || (ch !== w.from && TILES[ch]?.walk)) continue;   // veien som allerede går der
      if (ch !== w.from || m.objects[key(x, w.y)]) { issues.push(`utvidelse ${x},${w.y}: fant ${ch}`); continue; }
      row[x] = w.to;
    }
    for (const [[x, y], [nx, ny], expect, dir] of MOVES) {
      const o = m.objects[key(x, y)];
      const ok = o && (expect === '*' ? o.type === 'deco' : expect === '*npc' ? o.type === 'npc' && !o.trainer : expect === 'sign' ? o.type === 'sign' : what(o) === expect);
      if (!ok) { issues.push(`${x},${y}: forventet ${expect}, fant ${o ? what(o) : 'ingenting'}`); continue; }
      if (!freeAt(m, nx, ny)) { issues.push(`${x},${y} → ${nx},${ny}: målet er ikke ledig`); continue; }
      delete m.objects[key(x, y)];
      o.x = nx; o.y = ny; if (dir) o.dir = dir;
      m.objects[key(nx, ny)] = o;
      if (o.v8dAnchor && typeof V8D_PLACES !== 'undefined' && V8D_PLACES[o.v8dAnchor]) V8D_PLACES[o.v8dAnchor] = ['trondheim', nx, ny];
      done.push(what(o));
    }
    if (issues.length) console.warn('V10 bredde:', issues);
  }
  if (MAP_CACHE.trondheim) throw new Error('V10 bredde må registreres før getMap(trondheim)');
  (MAP_DEFS.trondheim.after ||= []).push(apply);
  // Breddeaudit for rutene i V10.1. Endepunktene i pakken er kandidater: tre av Dragvoll-rutene starter eller slutter
  // ved en dør eller en digital bom, som er smalere av design. De måles derfor også med søkeradius 6 (gata foran).
  function audit(m = getMap('trondheim')) {
    const C = V10_CONTENT.terrain_revision;
    return C.routes.map(r => {
      const W = C.widths[r.kind], rad = r.endpointSearchRadius || 3, best = R => { let b = 0; for (let w = 1; w <= 6; w++) if (V10_TERRAIN.widthPath(m, r.start, r.end, w, R)) b = w; return b; };
      const strict = best(rad), street = best(6);
      return { id: r.id, kind: r.kind, target: W.target, minimum: W.minimum, width: strict, streetWidth: street,
        pass: strict >= W.minimum ? 'PASS' : street >= W.minimum ? 'PASS (endepunkt ved dør/bom)' : 'FAIL' };
    });
  }
  return { MOVES, WIDEN, done, issues, audit };
})();
