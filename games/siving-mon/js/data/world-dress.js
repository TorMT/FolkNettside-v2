// Siving-Mon – verden v2: ruter mellom byene og et pyntet bybilde.
// Oververdenen bygges i maps.js i et kompakt rutenett og strekkes deretter ut (world.js stretchMap). Denne fila
//  1) flytter områdene (OW_REGIONS) til de nye koordinatene,
//  2) gjør skogbeltene som ble strukket ut til ruter med gress, ville monstre, trenere, skilt, gjenstander og pynt,
//  3) gjør de grå byflatene om til plener med brostein mellom dørene, og setter ut trær, benker, lykter og blomsterbed.
// All pynt som sperrer, står med fri plass rundt seg, så ingen vei kan bli stengt (reachability-testen sjekker det).

(() => {
  const def = MAP_DEFS[OW];
  for (const r of OW_REGIONS) {
    const ex = r[1] + r[3] - 1, ey = r[2] + r[4] - 1;
    const [x, y] = stretchPoint(def, r[1], r[2]), [x2, y2] = stretchPoint(def, ex, ey);
    // En bysøm i områdets siste kolonne/rad: kopiene hører til området (byen blir større mot øst/sør)
    const extra = (seams, v) => (seams.find(z => z[2] && z[0] === v) || [0, 0])[1];
    r[1] = x; r[2] = y; r[3] = x2 - x + 1 + extra(def.stretch.x, ex); r[4] = y2 - y + 1 + extra(def.stretch.y, ey);
  }
})();

const REGION_NAMES = {
  mannhullet: 'Mannhullet · Tyholt', solsiden: 'Solsiden', stolavs: 'Øya · St. Olavs', samfundet: 'Samfundet', hc: 'HC · Kjemi',
  moholt: 'Moholt studentby', smorekoppen: 'Smørekoppen', omega: 'Omega', berg: 'Berg', aarhonen: 'Aarhønen', nabla: 'Nabla',
  abakus: 'Abakus', glos: 'Gløshaugen', bakklandet: 'Bakklandet', dragvoll: 'Dragvoll', liga: 'Hovedbygningen', nidaros: 'Nidarosdomen', laven: 'Låven',
  sluppen: 'Sluppen', tyholt: 'Tyholttårnet',
};
const ROUTES = [];

// ---------- Temaer: hver rute og hver by har sitt eget preg ----------
// Farger (gress, skog, stein), trær og pynt per tema. terrain.js leser temaet per felt (m.theme), så bakken skifter preg.
const THEMES = {
  park:     { name: 'Parkvei', grass: '#86cc62', dark: '#6fb44f', light: '#a3dd7c', forest: '#6aaa50', trees: ['oak', 'oak', 'birch'], props: ['flowerbed', 'bench', 'lamp', 'flowerbed', 'bush'], flowers: 9 },
  kyst:     { name: 'Kyststi', grass: '#a3c76d', dark: '#8bb05a', light: '#bad88d', forest: '#7aa95a', trees: ['pine', 'pine', 'oak'], props: ['stump', 'stone', 'bush', 'stone'], sand: true },
  fjell:    { name: 'Fjellsti', grass: '#74ad5c', dark: '#5b9349', light: '#8ec274', forest: '#4f7c42', trees: ['pine', 'pine', 'pine', 'birch'], props: ['stone', 'stone', 'stump', 'bush'], overpass: true },
  lov:      { name: 'Løvskog', grass: '#aab45a', dark: '#929d49', light: '#c2c873', forest: '#87893f', trees: ['oak', 'birch', 'oak'], tint: 'rgba(214,112,32,0.55)', props: ['mushroom', 'stump', 'bush', 'mushroom'] },
  myr:      { name: 'Myr', grass: '#6f9e5a', dark: '#557f48', light: '#86b06e', forest: '#4c7342', trees: ['birch', 'pine', 'birch'], props: ['mushroom', 'stump', 'bush'], pond: true },
  industri: { name: 'Industriområde', grass: '#8fb562', dark: '#7aa052', light: '#a5c67a', forest: '#6b8f4d', trees: ['pine', 'oak'], props: ['barrel', 'traffic_cone', 'crate', 'barrel', 'pipe'], overpass: true, gravel: true },
};
// Byene: farge på brosteinen og hvilken pynt som hører hjemme der
const TOWN_STYLE = {
  mannhullet: { stone: '#c6cfdb', lawn: '#86c46a', props: ['bench', 'lamp', 'barrel', 'flowerbed'] }, tyholt: { stone: '#c6cfdb', lawn: '#86c46a', props: ['bench', 'lamp', 'flowerbed'] },
  solsiden: { stone: '#d9d2c3', lawn: '#8fcb69', props: ['bench', 'barrel', 'lamp', 'bicycle'] }, laven: { stone: '#d6cfc2', lawn: '#9cbf68', props: ['barrel', 'stump', 'crate'] },
  hc: { stone: '#d4d9cc', lawn: '#7fc78a', props: ['test_tube_rack', 'barrel', 'potted_plant', 'flowerbed'] }, smorekoppen: { stone: '#c4beb4', lawn: '#97ad62', props: ['gear_machine', 'pipe', 'barrel', 'crate', 'traffic_cone'] },
  omega: { stone: '#d2ccb6', lawn: '#9fbe5c', props: ['transformer', 'power_box', 'lamp', 'traffic_cone'] }, berg: { stone: '#c9b8a2', lawn: '#a3a865', props: ['ore', 'stone', 'barrel', 'stump'] },
  aarhonen: { stone: '#d3c3a4', lawn: '#8bb453', props: ['stump', 'crate', 'birch', 'small_tree'] }, nabla: { stone: '#cdc8de', lawn: '#86bf8a', props: ['chalkboard', 'lamp', 'bench', 'potted_plant'] },
  abakus: { paved: true, neon: '#22d3ee', stone: '#3c4454', lawn: '#6fa767', props: ['server_rack', 'lamp', 'bicycle', 'computer'] }, samfundet: { stone: '#d2a894', lawn: '#7fc35e', props: ['bench', 'lamp', 'flowerbed', 'bicycle'] },
  stolavs: { stone: '#dde1e6', lawn: '#8ccf7a', props: ['bench', 'potted_plant', 'flowerbed', 'lamp'] }, bakklandet: { stone: '#d7bf9e', lawn: '#93c564', props: ['flowerbed', 'bench', 'bicycle', 'potted_plant'] },
  moholt: { stone: '#cbcbcb', lawn: '#88b66a', props: ['bicycle', 'trash', 'bench'] }, glos: { stone: '#d4d4d8', lawn: '#84c862', props: ['bench', 'lamp', 'flowerbed'] },
  nidaros: { stone: '#cfc9bf', lawn: '#80bd66', props: ['bench', 'lamp', 'flowerbed'] }, sluppen: { stone: '#c7c7cc', lawn: '#8aa784', props: ['lamp', 'bench', 'trash'] },
};
function routeTheme(A, B) {
  const has = (...r) => r.includes(A) || r.includes(B);
  if (has('berg', 'omega')) return 'fjell';
  if (has('aarhonen', 'nabla')) return 'lov';
  if (has('moholt', 'dragvoll')) return 'myr';
  if (has('hc', 'smorekoppen')) return 'industri';
  if (has('mannhullet', 'tyholt', 'solsiden', 'laven')) return 'kyst';
  return 'park';
}
const THEME_KEYS = Object.keys(THEMES), TOWN_KEYS = Object.keys(TOWN_STYLE);
// Temanummer per felt: 1.. = rutetema, 100.. = bystil
function setTheme(m, x, y, w, h, code) {
  m.theme ||= new Uint8Array(m.w * m.h);
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < m.w && j < m.h) m.theme[j * m.w + i] = code;
}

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
    ...st.x.filter(z => !z[2]).map(([at, n]) => ({ axis: 'x', a: stretchPoint(MAP_DEFS[OW], at, 0)[0] + 1, n })),
    ...st.y.filter(z => !z[2]).map(([at, n]) => ({ axis: 'y', a: stretchPoint(MAP_DEFS[OW], 0, at)[1] + 1, n })),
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
      // Naturlig sperre på tvers av ruten (vann for Fremdrift, småtrær for Motorsag) når ruten fører til en by som
      // først nås etter at feltangrepet er tilgjengelig. Ellers: høydedrag med bro over stien.
      const themeKey = routeTheme(A, B), theme = THEMES[themeKey];
      const belt = beltKind(A, B, n);
      if (belt && !BELT_SKIP.has(id) && placeBelt(m, bd, comp, belt)) ROUTE_BELTS.push([id, belt]);
      else if (theme.overpass) placeOverpass(m, bd, comp, compSet, n);
      // Rydd en lysning langs stien (2–4 ruter), med gress (ville monstre) i den ene halvdelen og plen i den andre.
      const grassCells = [], lawnCells = [];
      for (const [cx, cy] of comp) {
        if (m.noCarve?.has(K(cx, cy))) continue;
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
      ROUTES.push({ id, name, from: A, to: B, table, grass: grassCells.length, theme: themeKey });
      // Skilt ved inngangen, trener midt på, gjenstander i lysningen
      const free = c => !m.objects[K(c[0], c[1])] && !used.has(K(c[0], c[1]));
      const side = lawnCells.concat(grassCells).filter(free);
      const along1 = c => (bd.axis === 'x' ? c[0] : c[1]);
      const entrance = side.filter(c => comp.some(p => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) === 1)).sort((a, b) => along1(a) - along1(b))[0]
        || comp.filter(c => m.tiles[c[1]][c[0]] === 'g' && !m.decks.has(K(...c)) && free(c)).sort((a, b) => along1(a) - along1(b))[0]   // gresskanten av en bred sti
        || side.filter(free)[0]
        || plateauSignSpot(m, bd, comp);   // ellers oppe på platået
      if (entrance) {
        const r = OW_REGIONS[OW_REGIONS.length - 1], [ex, ey] = entrance;   // ta med skiltet i ruteområdet
        const x2 = Math.max(r[1] + r[3] - 1, ex), y2 = Math.max(r[2] + r[4] - 1, ey); r[1] = Math.min(r[1], ex); r[2] = Math.min(r[2], ey); r[3] = x2 - r[1] + 1; r[4] = y2 - r[2] + 1;
      }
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
      // Naturlig sperret lomme ved ruten: småtrær (Motorsag), vann (Fremdrift), steinblokk (Moment) eller fjell (Boring)
      placePocket(m, bd, [...grassCells, ...lawnCells], n, table, 0);
      placePocket(m, bd, [...grassCells, ...lawnCells], n, table, 1);
      const loot = ['kaffe', 'monkapsel', 'espresso', 'prokapsel', 'statuskur', 'formelark', 'middag', 'energidrikk'];
      side.filter(free).filter((c, i) => hash2(c[0], c[1], 7) % 19 === 0).slice(0, 2).forEach((c, i) => {
        m.item(c[0], c[1], { item: loot[(n + i) % loot.length], qty: 1 + (hash2(c[0], c[1]) % 2), flag: `item_${id}_${i}` }); used.add(K(...c));
      });
      // Trær og busker i lysningen, med fri plass rundt
      for (const [cx, cy] of lawnCells.concat(grassCells)) {
        if (m.objects[K(cx, cy)] || hash2(cx, cy, 21) % 6) continue;
        let ok = true;
        for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1 && ok; i++) { const k = K(cx + i, cy + j); if (!carved.has(k) || m.objects[k]) ok = false; }
        if (ok) m.objects[K(cx, cy)] = { x: cx, y: cy, type: 'deco', auto: true, img: theme.props[hash2(cx, cy, 22) % theme.props.length] };
      }
      // Temaets særpreg i lysningen: sandflekker ved kysten, grus i industriområdet, en dam i myra
      for (const [cx, cy] of lawnCells) {
        if (m.objects[K(cx, cy)]) continue;
        const blob = hash2(Math.floor(cx / 2), Math.floor(cy / 2), 41) % 4 === 0;
        if (theme.sand && blob) m.tiles[cy][cx] = 's';
        if (theme.gravel && blob) m.tiles[cy][cx] = '.';
      }
      if (theme.pond) {
        const pondCells = lawnCells.filter(([cx, cy]) => !m.objects[K(cx, cy)] && hash2(Math.floor(cx / 3), Math.floor(cy / 3), 43) % 3 === 0
          && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => !compSet.has(K(cx + dx, cy + dy))));
        for (const [cx, cy] of pondCells) m.tiles[cy][cx] = '~';
      }
      const rb = OW_REGIONS[OW_REGIONS.length - 1];
      setTheme(m, rb[1] - 3, rb[2] - 3, rb[3] + 6, rb[4] + 6, THEME_KEYS.indexOf(themeKey) + 1);
      REGION_NAMES[id] = REGION_NAMES[id].replace(name, `${name} (${theme.name})`);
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

// Hvilken by kommer i hvilken rekkefølge (medaljen der gir feltangrepet). Byer uten midtveis teller 0.
const TOWN_GYM = { mannhullet: 1, tyholt: 1, hc: 2, smorekoppen: 3, omega: 4, berg: 5, aarhonen: 6, nabla: 7, abakus: 8 };
const ROUTE_BELTS = [];
// Ruter der en sperre ville stengt noe historien trenger tidligere (funnet med reachability-testen)
const BELT_SKIP = new Set();
function beltKind(A, B, n) {
  const later = Math.max(TOWN_GYM[A] || 0, TOWN_GYM[B] || 0), earlier = Math.min(TOWN_GYM[A] || 9, TOWN_GYM[B] || 9);
  if (later >= 4 && earlier >= 3) return n % 2 ? 'Y' : '~';   // etter Smørekoppen: Motorsag eller Fremdrift
  if (later >= 2) return '~';                                   // etter Mannhullet: Fremdrift
  return null;
}
// Sperre over hele stien midt i beltet: to rader vann eller én rad småtrær. Lysningen ryddes ikke rundt den (ingen omvei).
function placeBelt(m, bd, comp, kind) {
  const X = bd.axis === 'x', mid = bd.a + Math.floor(bd.n / 2);
  const rows = kind === '~' ? [mid - 1, mid] : [mid];
  const cells = comp.filter(([x, y]) => rows.includes(X ? x : y));
  if (!cells.length) return false;
  for (const [x, y] of cells) { m.tiles[y][x] = kind; m.noCarve ||= new Set(); }
  for (const [x, y] of comp) if (Math.abs((X ? x : y) - mid) <= 3) (m.noCarve ||= new Set()).add(x + ',' + y);
  return true;
}

// En lomme bak et naturlig hinder: 3×3 felt i skogen ved siden av lysningen, med én inngang. Lommen er omringet av skog,
// så den kan ikke bli en snarvei; bak hinderet ligger høyt gress og en gjenstand (eller en øy med gjenstand i en dam).
const POCKET_KINDS = ['Y', '~', 'O', 'R'];
const POCKET_LOOT = ['industri', 'formelark', 'prokapsel', 'semesterferie', 'espresso', 'statuskur'];
function placePocket(m, bd, clearing, n, table, k = 0) {
  const K = (x, y) => x + ',' + y, kind = POCKET_KINDS[(n + k * 2) % POCKET_KINDS.length];
  const perps = bd.axis === 'x' ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]];
  const inBand = (x, y) => (bd.axis === 'x' ? x >= bd.a && x <= bd.b : y >= bd.a && y <= bd.b);
  for (const [cx, cy] of clearing.slice().sort((p, q) => hash2(p[0], p[1], 31) - hash2(q[0], q[1], 31))) {
    if (m.objects[K(cx, cy)]) continue;
    for (const [px, py] of perps) {
      const ex = cx + px, ey = cy + py;
      if (m.tiles[ey]?.[ex] !== 'T') continue;
      // Lommen: 3 felt langs, 3 felt ut, sentrert på inngangen; skog rundt hele (unntatt inngangen fra lysningen)
      const cells = [];
      let ok = true;
      for (let a = -1; a <= 1 && ok; a++) for (let d = 1; d <= 3 && ok; d++) {
        const x = ex + (px ? px * d : a), y = ey + (py ? py * d : a);
        cells.push([x, y]);
      }
      for (const [x, y] of [...cells, [ex, ey]]) for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1 && ok; i++) {
        const nx = x + i, ny = y + j;
        if (nx === cx && ny === cy) continue;
        if (!inBand(nx, ny) || m.tiles[ny]?.[nx] !== 'T' && !cells.some(c => c[0] === nx && c[1] === ny) && !(nx === ex && ny === ey)) ok = false;
        if (m.objects[K(nx, ny)]) ok = false;
      }
      if (!ok) continue;
      const mid = cells[4];   // midten av 3×3
      if (kind === '~') { for (const [x, y] of cells) m.tiles[y][x] = '~'; m.tiles[ey][ex] = '~'; m.tiles[mid[1]][mid[0]] = 's'; }
      else { for (const [x, y] of cells) m.tiles[y][x] = ','; m.tiles[ey][ex] = kind; }
      m.item(mid[0], mid[1], { item: POCKET_LOOT[(n + k) % POCKET_LOOT.length], qty: kind === '~' ? 1 : 2, flag: `item_lomme_${n}_${k}` });
      if (table && kind !== '~') m.zone(Math.min(...cells.map(c => c[0])), Math.min(...cells.map(c => c[1])), 3, 3, table);
      return true;
    }
  }
  return false;
}

// Et ledig felt midt inne på et av platåene ved ruten (ikke ved trapp eller brokar)
function plateauSignSpot(m, bd, comp) {
  for (const [cx, cy] of comp) for (let d = -6; d <= 6; d++) {
    const [x, y] = bd.axis === 'x' ? [cx, cy + d] : [cx + d, cy];
    if (m.tiles[y]?.[x] !== 'h' || m.objects[x + ',' + y]) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => m.tiles[y + dy]?.[x + dx] === 'h' && !m.objects[(x + dx) + ',' + (y + dy)])) return [x, y];
  }
  return null;
}
// Platå–bro–platå over en sti. u = langs stien, v = på tvers. Platåene omringes av fjellvegg ('|'), og eneste veier
// opp er trappene ('S') fra stien og broen. Bygges bare i ren skog innenfor beltet, så ingenting annet sperres.
function placeOverpass(m, bd, comp, compSet, n) {
  const X = bd.axis === 'x', at = (u, v) => (X ? [u, v] : [v, u]), K = (x, y) => x + ',' + y;
  const uc = bd.a + Math.floor(bd.n / 2) - 1, vs = comp.filter(([x, y]) => (X ? x : y) === uc).map(([x, y]) => (X ? y : x));
  if (!vs.length || bd.n < 8) return;
  const v1 = Math.min(...vs), v2 = Math.max(...vs);
  if (v2 - v1 > 3 || vs.length !== v2 - v1 + 1) return;
  const u0 = bd.a, u1 = bd.b;                                     // platåene fyller beltets bredde
  const sides = [[v1 - 6, v1 - 1, -1], [v2 + 6, v2 + 1, 1]];      // [ytterst, innerst (mot stien), retning]
  // Alt må være skog i dag (og ikke inntil noe annet enn stien vår)
  for (const [va, vb] of sides.map(([o, i]) => [Math.min(o, i), Math.max(o, i)])) for (let v = va - 1; v <= vb + 1; v++) for (let u = u0; u <= u1; u++) {
    const [x, y] = at(u, v), ch = m.tiles[y]?.[x];
    const edge = v === va - 1 || v === vb + 1;
    if (ch === undefined || (!edge && ch !== 'T') || (edge && ch !== 'T' && !compSet.has(K(x, y)))) return;
    if (m.objects[K(x, y)]) return;
  }
  const set = (u, v, ch) => { const [x, y] = at(u, v); m.tiles[y][x] = ch; };
  for (const [outer, inner, dir] of sides) {
    const vlo = Math.min(outer, inner), vhi = Math.max(outer, inner);
    for (let v = vlo; v <= vhi; v++) for (let u = u0; u <= u1; u++) {
      const ring = v === vlo || v === vhi || u === u0 || u === u1;
      set(u, v, ring ? '|' : 'h');
    }
    // Trapp fra stien opp gjennom kanten mot stien, i hver sin ende av broen
    set(dir < 0 ? u0 + 1 : u1 - 1, inner, 'S');
    // Brokar: kanten der broen lander er platå
    set(uc, inner, 'h'); set(uc + 1, inner, 'h');
    // En gjenstand på platået
    const [ix, iy] = at(dir < 0 ? u1 - 1 : u0 + 1, (outer + inner) >> 1);
    m.item(ix, iy, { item: ['prokapsel', 'espresso', 'statuskur', 'formelark', 'middag'][(n + (dir > 0 ? 1 : 0)) % 5], qty: 1, flag: `item_platå_${n}_${dir > 0 ? 's' : 'n'}` });
  }
  // Broen over stien (to ruter bred): på nivå 1 går den på tvers av stien
  for (let v = v1; v <= v2; v++) for (const u of [uc, uc + 1]) { const [x, y] = at(u, v); m.decks.set(K(x, y), X ? 'v' : 'h'); }
}

// ---------- 3) Bybildet ----------
// Brostein (q) mellom alt man skal fram til, plen (g) resten, og pynt med fri plass rundt.
addAfterStretch(OW, m => {
  const K = (x, y) => x + ',' + y;
  for (const [region, rx, ry, rw, rh] of OW_REGIONS) {
    if (region.startsWith('rute_') || region === 'dragvoll') continue;
    const inside = (x, y) => x >= rx && y >= ry && x < rx + rw && y < ry + rh;
    const style = TOWN_STYLE[region];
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
      m.tiles[y][x] = path.has(K(x, y)) || style?.paved ? 'q' : 'g';
    }
    // Pynt på plenen: bare der alle åtte naboer er plen og ingen person eller ting står ved siden av
    let placed = [];
    const props = style ? [...style.props, 'oak', 'birch'] : ['oak', 'birch', 'bush', 'flowerbed', 'bench', 'lamp', 'oak', 'flowerbed', 'small_tree'];
    if (style) setTheme(m, rx, ry, rw, rh, 100 + TOWN_KEYS.indexOf(region));
    for (let y = ry + 1; y < ry + rh - 1; y++) for (let x = rx + 1; x < rx + rw - 1; x++) {
      if (m.tiles[y][x] !== 'g' || m.objects[K(x, y)] || m.marks.has(K(x, y)) || hash2(x, y, 3) % 5) continue;
      let ok = true;
      for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1 && ok; i++) if (m.tiles[y + j][x + i] !== 'g' || m.objects[K(x + i, y + j)] || m.marks.has(K(x + i, y + j))) ok = false;
      for (let j = -2; j <= 2 && ok; j++) for (let i = -2; i <= 2 && ok; i++) { const o = m.objects[K(x + i, y + j)]; if (o && o.type !== 'deco') ok = false; }
      if (!ok || placed.some(([px, py]) => Math.abs(px - x) < 3 && Math.abs(py - y) < 3)) continue;
      m.objects[K(x, y)] = { x, y, type: 'deco', auto: true, img: props[hash2(x, y, 4) % props.length] };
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
