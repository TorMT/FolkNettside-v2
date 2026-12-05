// Siving-Mon – verden v2: ruter mellom byene og et pyntet bybilde.
// Oververdenen bygges i maps.js i et kompakt rutenett og strekkes deretter ut (world.js stretchMap). Denne fila
//  1) flytter områdene (OW_REGIONS) til de nye koordinatene,
//  2) gjør skogbeltene som ble strukket ut til ruter med gress, ville monstre, trenere, skilt, gjenstander og pynt,
//  3) gjør de grå byflatene om til plener med brostein mellom dørene, og setter ut trær, benker, lykter og blomsterbed.
// All pynt som sperrer, står med fri plass rundt seg, så ingen vei kan bli stengt (reachability-testen sjekker det).

(() => {
  const def = MAP_DEFS[OW];
  for (const r of OW_REGIONS) {
    const [x, y] = stretchPoint(def, r[1], r[2]), [x2, y2] = stretchPoint(def, r[1] + r[3] - 1, r[2] + r[4] - 1);
    r[1] = x; r[2] = y; r[3] = x2 - x + 1; r[4] = y2 - y + 1;
  }
})();

const REGION_NAMES = {
  mannhullet: 'Mannhullet · Tyholt', solsiden: 'Solsiden', stolavs: 'Øya · St. Olavs', samfundet: 'Samfundet', hc: 'HC · Kjemi',
  moholt: 'Moholt studentby', smorekoppen: 'Smørekoppen', omega: 'Omega', berg: 'Berg', aarhonen: 'Aarhønen', nabla: 'Nabla',
  abakus: 'Abakus', glos: 'Gløshaugen', bakklandet: 'Bakklandet', dragvoll: 'Dragvoll', liga: 'Hovedbygningen', nidaros: 'Nidarosdomen', laven: 'Låven',
  sluppen: 'Sluppen', tyholt: 'Tyholttårnet',
};
const ROUTES = [];

// ---------- Ekstra trenere fra Kreativt tillegg ----------
// Valgfrie: de står langs rutene og i byene og ber om kamp når du snakker med dem.
const CREATIVE_TRAINERS = [
  ['creative_fadder_vakt', 'mannhullet', 'Fadder med altfor mange grupper', [['Luris', 5], ['Fadderling', 5]],
    'Jeg har ansvar for 18 førstiser. Har sett 11. Kamp?', '19 med deg. Jeg må telle på nytt.', 'RAPIDO først. Så finner vi resten.', 'Nei, du trenger ikke melde deg inn i enda en gruppe.'],
  ['creative_basin_assistant', 'mannhullet', 'Bassengassistent', [['Torsko', 12], ['Tanghest', 12]],
    'Bølgene er kalibrert. Monstrene dine er det kanskje ikke.', 'Kalibreringen var feil. Min, altså.', 'Vannet vant. Det gjør det ofte.', 'Jeg måler bølgehøyde. Igjen.'],
  ['creative_hc_oppvask', 'hc', 'Student på oppvasken', [['Pipettus', 15], ['Syrling', 16]],
    'Tretti kolber igjen. En kamp er en pause.', 'Pausen er over. Kolbene venter.', 'Skyll laget ditt og prøv igjen.', 'Tjueni kolber.'],
  ['creative_hc_fadder', 'hc', 'Kjemifadder', [['Humlebobl', 17], ['Smellbong', 17]],
    'Første regel i labben: ingen kamp uten vernebriller. Har du?', 'Du hadde vernebriller. Respekt.', 'Neste gang: vernebriller.', 'Sikkerhet først. Kamp etterpå.'],
  ['creative_maskin_lyd', 'smorekoppen', 'Maskinstudent med hørselvern', [['Smøris', 22], ['Girkassen', 23]],
    'HVA? KAMP? JA!', 'HVA SA DU? VANT DU?', 'JEG HØRTE DET IKKE, MEN JEG VANT.', 'Fortsatt for mye støy her.'],
  ['creative_maskin_cad', 'smorekoppen', 'CAD-entusiast', [['Boltix', 21], ['Dreibenkus', 23]],
    'Modellen min har 4000 deler. Laget mitt har to.', 'Ingen tegning tålte den kampen.', 'Toleransen din var for slakk.', 'Jeg skal bare lagre. Igjen.'],
  ['creative_omega_bench', 'omega', 'Elektrostudent ved målebenken', [['Spolex', 29], ['Diodix', 30]],
    'Multimeteret sier at du er klar. Er du?', 'Kortslutning. Hos meg.', 'Strømmen gikk riktig vei denne gangen.', 'Jeg kalibrerer.'],
  ['creative_omega_control', 'omega', 'Reguleringsteknikker', [['Superkondis', 30], ['Volturion', 31]],
    'Systemet mitt er stabilt. Vil du forstyrre det?', 'Svingninger. Store svingninger.', 'Tilbakekoblingen tok deg.', 'Jeg justerer forsterkningen.'],
  ['creative_berg_kompass', 'berg', 'Feltgeolog med kompass', [['Kvartsix', 35], ['Moreneklump', 36]],
    'Kompasset peker mot deg. Det betyr kamp.', 'Kompasset peker mot kafeen nå.', 'Steinharde fakta.', 'Strøk og fall. Igjen.'],
  ['creative_bygg_inspektor', 'aarhonen', 'Byggeplassinspektør', [['Limtreant', 40], ['Bjørkemor', 41]],
    'Hjelm på? Bra. Da kan vi kjempe.', 'Konstruksjonen holdt ikke.', 'Godkjent. Av meg, for meg.', 'Jeg skriver avviksrapport.'],
  ['creative_nabla_null', 'nabla', 'Student som deler på null', [['Rekursilla', 45], ['Diodix', 46]],
    'Hva er en kamp delt på null?', 'Udefinert. Som tapet mitt.', 'Grenseverdien gikk min vei.', 'Jeg sjekker beviset.'],
  ['creative_abak_natt', 'abakus', 'Nattkoder', [['Segfaulter', 52], ['Kvantorius', 54]],
    'Klokka er tre. Jeg har ikke testet noe. Kamp?', 'Segmentation fault (core dumped).', 'Det kompilerte! Jeg vant!', 'Én bug til, så legger jeg meg.'],
  ['creative_drag_ukjent', 'dragvoll', 'Ukjent Dragvolling', [['Protestkråke', 54], ['Skyggefilosof', 55]],
    'Hvem er du til å gå her? Og hvem er jeg?', 'Vi er begge forvirret nå.', 'Spørsmålet var viktigere enn svaret.', 'Jeg skriver et innlegg om dette.'],
  ['creative_drag_kritikk', 'dragvoll', 'Kritisk teoretiker', [['Pensumspøkelse', 55], ['Eksistensio', 56]],
    'Kampen er en sosial konstruksjon. Men la oss ta den.', 'Konstruksjonen raste.', 'Diskursen vant.', 'Vi må problematisere dette.'],
  ['creative_med_anatomi', 'stolavs', 'Medisinstudent med anatomiatlas', [['Faddermor', 24], ['Pipettus', 25]],
    'Jeg kan alle knoklene i hånden. Kan du kjempe?', 'Det var en ryggmargsrefleks.', 'Diagnose: tap.', 'Scaphoideum. Lunatum. Triquetrum ...'],
  ['creative_samfundet_host', 'samfundet', 'Vert på Samfundet', [['Teaterlus', 12], ['Kantinemåke', 13]],
    'Velkommen! Før du går inn: en liten kamp.', 'Du er herved innenfor.', 'Prøv igjen etter garderoben.', 'Huset er rødt. Det har vært rødt lenge.'],
];
const CREATIVE_LEVEL_TOWN = Object.fromEntries(CREATIVE_TRAINERS.map(t => [t[0], t[1]]));
for (const [id, , name, team, pre, win, loss, repeat] of CREATIVE_TRAINERS) {
  TRAINERS[id] = { name, team, optional: true, dlg: id };
  D[id] = { pre_battle: [[name, pre]], win: [[name, win]], loss: [[name, loss]], repeat: [[name, repeat]] };
}

// ---------- Hjelpere ----------
const hash2 = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const regionRect = name => OW_REGIONS.find(r => r[0] === name);
function regionNear(m, x, y, dx, dy) {
  for (let k = 0; k < 14; k++) {
    const r = OW_REGIONS.find(([, rx, ry, w, h]) => x >= rx && x < rx + w && y >= ry && y < ry + h);
    if (r) return r[0];
    x += dx; y += dy;
  }
  return null;
}
function townTable(m, region) {
  const r = regionRect(region); if (!r) return null;
  const z = m.zones.find(z => z.x < r[1] + r[3] && z.x + z.w > r[1] && z.y < r[2] + r[4] && z.y + z.h > r[2] && ENCOUNTERS[z.table]);
  return z ? z.table : null;
}

// ---------- 2) Ruter ----------
addAfterStretch(OW, m => {
  const st = MAP_DEFS[OW].stretch;
  const bands = [
    ...st.x.map(([at, n]) => ({ axis: 'x', a: stretchPoint(MAP_DEFS[OW], at, 0)[0] + 1, n })),
    ...st.y.map(([at, n]) => ({ axis: 'y', a: stretchPoint(MAP_DEFS[OW], 0, at)[1] + 1, n })),
  ].map(b => ({ ...b, b: b.a + b.n - 1 }));
  const inBand = (bd, x, y) => (bd.axis === 'x' ? x >= bd.a && x <= bd.b : y >= bd.a && y <= bd.b) && x >= 0 && y >= 0 && x < m.w && y < m.h;
  const ground = ch => ch !== 'T' && ch !== 'w';
  const used = new Set(), carved = new Set(), K = (x, y) => x + ',' + y;
  let n = 0;
  for (const bd of bands) {
    const seen = new Set();
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (!inBand(bd, x, y) || seen.has(K(x, y)) || !ground(m.tiles[y][x])) continue;
      const comp = [], q = [[x, y]]; seen.add(K(x, y));
      while (q.length) {
        const [cx, cy] = q.pop(); comp.push([cx, cy]);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (inBand(bd, nx, ny) && !seen.has(K(nx, ny)) && ground(m.tiles[ny][nx])) { seen.add(K(nx, ny)); q.push([nx, ny]); }
        }
      }
      // Bare vanlige stier blir ruter: ikke vann, ikke hindre (da kunne man gått rundt dem), og ikke kryss med andre bånd.
      const chars = new Set(comp.map(([cx, cy]) => m.tiles[cy][cx]));
      if (comp.length < bd.n * 2 || [...chars].some(c => !['.', ':', '='].includes(c))) continue;
      if (comp.some(([cx, cy]) => bands.some(o => o !== bd && inBand(o, cx, cy)))) continue;
      // Retning: x-bånd krysses vannrett, så rutens sider er opp/ned. y-bånd: sider er venstre/høyre.
      const perp = bd.axis === 'x' ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]];
      const along = bd.axis === 'x' ? [1, 0] : [0, 1];
      const lo = comp.reduce((a, c) => (bd.axis === 'x' ? c[0] < a[0] : c[1] < a[1]) ? c : a), hi = comp.reduce((a, c) => (bd.axis === 'x' ? c[0] > a[0] : c[1] > a[1]) ? c : a);
      const A = regionNear(m, lo[0] - along[0], lo[1] - along[1], -along[0], -along[1]), B = regionNear(m, hi[0] + along[0], hi[1] + along[1], along[0], along[1]);
      n++;
      const id = 'rute_' + n, name = `Rute ${n}`;
      const compSet = new Set(comp.map(([a, b]) => K(a, b)));
      // Rydd en lysning langs stien (2–4 ruter), med gress (ville monstre) i den ene halvdelen og plen i den andre.
      const grassCells = [], lawnCells = [];
      for (const [cx, cy] of comp) {
        const t = bd.axis === 'x' ? cx - bd.a : cy - bd.a, edge = t < 1 || t > bd.n - 2;
        for (const [px, py] of perp) {
          const depth = 3 + (hash2(cx, cy, 1) % 3);
          for (let d = 1; d <= depth; d++) {
            const nx = cx + px * d, ny = cy + py * d;
            if (!inBand(bd, nx, ny) || m.tiles[ny][nx] !== 'T' || compSet.has(K(nx, ny))) break;
            // Ikke kom nær andre stier eller hindre (ingen nye snarveier)
            let near = false;
            for (let j = -2; j <= 2 && !near; j++) for (let i = -2; i <= 2 && !near; i++) {
              const ch = m.tiles[ny + j]?.[nx + i];
              if (ch && ground(ch) && !compSet.has(K(nx + i, ny + j)) && !carved.has(K(nx + i, ny + j))) near = true;
            }
            if (near || edge && d > 1) break;
            // Høyt gress i flekker (ville monstre), plen rundt
            const grassy = t >= 1 && t <= bd.n - 2 && (hash2(Math.floor(nx / 3), Math.floor(ny / 3), 11) % 3 !== 0);
            m.tiles[ny][nx] = grassy ? ',' : 'g'; carved.add(K(nx, ny));
            (grassy ? grassCells : lawnCells).push([nx, ny]);
          }
        }
      }
      // Brede stier (3+ ruter) får gresskanter, så selve stien blir smalere og mer naturlig
      for (const [cx, cy] of comp) {
        if (m.tiles[cy][cx] !== '.') continue;
        const side = perp.filter(([px, py]) => { const ch = m.tiles[cy + py]?.[cx + px]; return ch === 'T' || carved.has(K(cx + px, cy + py)); });
        const width = [-1, 1].reduce((w, s2) => { let k = 1; while (compSet.has(K(cx + perp[1][0] * k * s2, cy + perp[1][1] * k * s2))) k++; return w + k - 1; }, 1);
        if (side.length && width >= 3) m.tiles[cy][cx] = 'g';
      }
      const cells = [...comp, ...grassCells, ...lawnCells];
      const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]);
      const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1];
      OW_REGIONS.push([id, ...box]);
      REGION_NAMES[id] = [name, [REGION_NAMES[A], REGION_NAMES[B]].filter(Boolean).join(' – ')].filter(Boolean).join(' · ');
      const table = townTable(m, B) || townTable(m, A);
      if (table && grassCells.length) m.zone(...box, table);
      ROUTES.push({ id, name, from: A, to: B, table, grass: grassCells.length });
      // Skilt ved inngangen, trener midt på, gjenstander i lysningen
      const free = c => !m.objects[K(c[0], c[1])] && !used.has(K(c[0], c[1]));
      const side = lawnCells.concat(grassCells).filter(free);
      const along1 = c => (bd.axis === 'x' ? c[0] : c[1]);
      const entrance = side.filter(c => comp.some(p => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) === 1)).sort((a, b) => along1(a) - along1(b))[0];
      if (entrance) { m.sign(entrance[0], entrance[1], `${name.toUpperCase()} – ${REGION_NAMES[A] || ''} ↔ ${REGION_NAMES[B] || ''}${table ? '. Ville Siving-Mon i gresset.' : ''}`); used.add(K(...entrance)); }
      const trainer = CREATIVE_TRAINERS.find(t => !used.has(t[0]) && (t[1] === A || t[1] === B));
      const mid = side.filter(free).sort((a, b) => Math.abs((bd.axis === 'x' ? a[0] : a[1]) - (bd.a + bd.n / 2)) - Math.abs((bd.axis === 'x' ? b[0] : b[1]) - (bd.a + bd.n / 2)))
        .find(c => comp.some(p => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) === 1));
      if (trainer && mid) {
        const onPath = comp.find(p => Math.abs(p[0] - mid[0]) + Math.abs(p[1] - mid[1]) === 1);
        const dir = onPath[0] > mid[0] ? 'right' : onPath[0] < mid[0] ? 'left' : onPath[1] > mid[1] ? 'down' : 'up';
        m.npc(mid[0], mid[1], { trainer: trainer[0], dir, sight: false, optional: true, color: '#0f766e' });
        used.add(trainer[0]); used.add(K(...mid));
      }
      const loot = ['kaffe', 'monkapsel', 'espresso', 'prokapsel', 'statuskur', 'formelark', 'middag', 'energidrikk'];
      side.filter(free).filter((c, i) => hash2(c[0], c[1], 7) % 19 === 0).slice(0, 2).forEach((c, i) => {
        m.item(c[0], c[1], { item: loot[(n + i) % loot.length], qty: 1 + (hash2(c[0], c[1]) % 2), flag: `item_${id}_${i}` }); used.add(K(...c));
      });
      // Trær og busker i lysningen, med fri plass rundt
      for (const [cx, cy] of lawnCells.concat(grassCells)) {
        if (m.objects[K(cx, cy)] || hash2(cx, cy, 21) % 6) continue;
        let ok = true;
        for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1 && ok; i++) { const k = K(cx + i, cy + j); if (!carved.has(k) || m.objects[k]) ok = false; }
        if (ok) m.objects[K(cx, cy)] = { x: cx, y: cy, type: 'deco', img: ['oak', 'birch', 'bush', 'stump', 'flowerbed'][hash2(cx, cy, 22) % 5] };
      }
    }
  }
  // Trenere som ikke fikk plass langs en rute, står i byen sin
  for (const t of CREATIVE_TRAINERS) if (!used.has(t[0])) {
    const r = regionRect(t[1]); if (!r) continue;
    for (let k = 0; k < 400; k++) {
      const x = r[1] + 1 + hash2(k, 3, 9) % Math.max(1, r[3] - 2), y = r[2] + 1 + hash2(k, 5, 9) % Math.max(1, r[4] - 2);
      if (m.tiles[y]?.[x] === ':' && !m.objects[K(x, y)] && [[0, 1], [0, -1], [1, 0], [-1, 0]].every(([dx, dy]) => m.tiles[y + dy]?.[x + dx] === ':' && !m.objects[K(x + dx, y + dy)])) {
        m.npc(x, y, { trainer: t[0], dir: 'down', sight: false, optional: true, color: '#0f766e' }); used.add(t[0]); break;
      }
    }
  }
});

// ---------- 3) Bybildet ----------
// Brostein (q) mellom alt man skal fram til, plen (g) resten, og pynt med fri plass rundt.
addAfterStretch(OW, m => {
  const K = (x, y) => x + ',' + y;
  for (const [region, rx, ry, rw, rh] of OW_REGIONS) {
    if (region.startsWith('rute_') || region === 'dragvoll') continue;
    const inside = (x, y) => x >= rx && y >= ry && x < rx + rw && y < ry + rh;
    const isGround = (x, y) => inside(x, y) && (m.tiles[y]?.[x] === ':' || m.tiles[y]?.[x] === '.');
    // Mål: feltet foran dører, ved siden av personer/skilt/ting/gjenstander, og innganger fra utsiden
    const goals = [];
    for (const o of Object.values(m.objects)) {
      if (!inside(o.x, o.y)) continue;
      if (o.type === 'warp' && o.door) goals.push([o.x, o.y + 1]);
      else for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (isGround(o.x + dx, o.y + dy)) { goals.push([o.x + dx, o.y + dy]); break; }
    }
    for (let y = ry; y < ry + rh; y++) for (let x = rx; x < rx + rw; x++) {
      if (!isGround(x, y) && !(inside(x, y) && TILES[m.tiles[y][x]]?.walk)) continue;
      if ([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => !inside(x + dx, y + dy) && TILES[m.tiles[y + dy]?.[x + dx]]?.walk)) goals.push([x, y]);
    }
    const goalSet = goals.filter(([x, y]) => inside(x, y) && TILES[m.tiles[y]?.[x]]?.walk);
    if (!goalSet.length) continue;
    // Koble alle målene: legg korteste vei fra hvert mål til nettet som allerede finnes (BFS over gåbare felt i byen)
    const net = new Set([K(...goalSet[0])]);
    const walk = (x, y) => inside(x, y) && TILES[m.tiles[y][x]]?.walk && !(m.objects[K(x, y)] && objSolidStatic(m.objects[K(x, y)]));
    for (const g of goalSet.slice(1)) {
      if (net.has(K(...g))) continue;
      const prev = new Map([[K(...g), null]]), q = [g];
      let hit = null;
      while (q.length && !hit) {
        const [x, y] = q.shift();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy, k = K(nx, ny);
          if (prev.has(k) || !walk(nx, ny)) continue;
          prev.set(k, K(x, y));
          if (net.has(k)) { hit = k; break; }
          q.push([nx, ny]);
        }
      }
      for (let k = hit && prev.get(hit); k; k = prev.get(k)) net.add(k);
    }
    // Brostein: nettet gjort to felt bredt, pluss en liten plass foran hver dør
    const path = new Set();
    for (const k of net) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (isGround(x + dx, y + dy)) path.add(K(x + dx, y + dy)); }
    for (const o of Object.values(m.objects)) if (o.type === 'warp' && o.door && inside(o.x, o.y)) for (let dx = -1; dx <= 1; dx++) for (let dy = 1; dy <= 2; dy++) if (isGround(o.x + dx, o.y + dy)) path.add(K(o.x + dx, o.y + dy));
    for (let y = ry; y < ry + rh; y++) for (let x = rx; x < rx + rw; x++) if (isGround(x, y)) {
      const below = m.objects[K(x, y)];
      if (below && below.type === 'warp' && below.door) continue; // dørfeltet beholdes
      m.tiles[y][x] = path.has(K(x, y)) ? 'q' : 'g';
    }
    // Pynt på plenen: bare der alle åtte naboer er plen og ingen person eller ting står ved siden av
    let placed = [];
    const props = ['oak', 'birch', 'bush', 'flowerbed', 'bench', 'lamp', 'oak', 'flowerbed', 'small_tree'];
    for (let y = ry + 1; y < ry + rh - 1; y++) for (let x = rx + 1; x < rx + rw - 1; x++) {
      if (m.tiles[y][x] !== 'g' || m.objects[K(x, y)] || hash2(x, y, 3) % 5) continue;
      let ok = true;
      for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1 && ok; i++) if (m.tiles[y + j][x + i] !== 'g' || m.objects[K(x + i, y + j)]) ok = false;
      for (let j = -2; j <= 2 && ok; j++) for (let i = -2; i <= 2 && ok; i++) { const o = m.objects[K(x + i, y + j)]; if (o && o.type !== 'deco') ok = false; }
      if (!ok || placed.some(([px, py]) => Math.abs(px - x) < 3 && Math.abs(py - y) < 3)) continue;
      m.objects[K(x, y)] = { x, y, type: 'deco', img: props[hash2(x, y, 4) % props.length] };
      placed.push([x, y]);
    }
  }
});
// Brede stier utenfor byene (også de opprinnelige skogkorridorene) får gresskanter mot skogen.
addAfterStretch(OW, m => {
  const inTown = (x, y) => OW_REGIONS.some(([n, rx, ry, w, h]) => !n.startsWith('rute_') && x >= rx && y >= ry && x < rx + w && y < ry + h);
  const run = (x, y, dx, dy) => { let k = 0; while (m.tiles[y + dy * (k + 1)]?.[x + dx * (k + 1)] === '.') k++; return k; };
  const edits = [];
  for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
    if (m.tiles[y][x] !== '.' || inTown(x, y) || m.objects[x + ',' + y]) continue;
    const vert = run(x, y, 0, -1) + run(x, y, 0, 1) + 1, hor = run(x, y, -1, 0) + run(x, y, 1, 0) + 1;
    const T = (dx, dy) => m.tiles[y + dy][x + dx] === 'T';
    if ((vert >= 3 && (T(0, -1) || T(0, 1)) && hor >= 3) || (hor >= 3 && (T(-1, 0) || T(1, 0)) && vert >= 3)) edits.push([x, y]);
  }
  for (const [x, y] of edits) m.tiles[y][x] = 'g';
});
// Statisk variant av objSolid for kartbyggingen (uten spilltilstand)
function objSolidStatic(o) { return ['npc', 'sign', 'switch', 'node', 'thing', 'deco'].includes(o.type); }
