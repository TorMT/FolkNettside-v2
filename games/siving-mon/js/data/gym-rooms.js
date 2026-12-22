// Håndlagde prøverom (V18): ett rom per gym med én tydelig gimmick, trenere underveis og prøvelederen til slutt
// (Pokémon-stil), i stedet for tre gåteblokker og en generert mesterhall. Rommene erstatter byggefunksjonen til
// kartet som gym-maps.js definerte (onEnter, after-kroker osv. beholdes). Gåtene er kontrollert med en BFS-løser
// som følger motorens regler (tools, ikke i repoet); sol = antall trekk i korteste løsning (0 = ikke en glideåte).
// Tegning og effekter: js/data/gym-rooms-draw.js.
//
// Felles tegn: # vegg  . gulv  T trener (i lesereking, se trainers)  G vakt  B prøveleder  D dør  S/Z skilt
const GYM_ROOMS = {
  havbasseng: {
    title: 'Isbassenget', sol: 13, gimmick: 'Is: du glir til en pullert, en øy eller kanten stopper deg.',
    rows: [
      '#####################',
      '#bbbbbbb..B..bbbbbbb#',
      '#...................#',
      '#......G............#',
      '#########...#########',
      '#iiiioiiiiiiiiioiiii#',
      '#iioiiiiiiiiiiiiioii#',
      '#iiiiiiiiiiiiiiiiiii#',
      '#iiiiiiiiiiiiiiiiiii#',
      '#iiT.iiiiiiiiiii.Tii#',
      '#iiiioiiiiiiiiioiiii#',
      '#iiiiiiii.T.iiiiiiii#',
      '#iiioiiiioioiiiioiii#',
      '#iiiiiiiiiiiiiiiiiii#',
      '#iiiiiiiioioiiiiiiii#',
      '########....S########',
      '##########D##########',
    ],
    trainers: [['right', 0], ['left', 1], ['down', 2]], guard: 'right',
    triggers: { '10,4': 'snow' },
    sign: ['Isbassenget: Marinprofessoren har frosset bassenget. På isen glir du til noe stopper deg – en pullert, en øy eller bassengkanten.',
      'Prøvelederen venter bak åpningen i rekkverket øverst. Står du fast, går du ut på kanten nederst og prøver en annen vei.'],
  },
  hc_lab: {
    title: 'Quizlaben', sol: 0, gimmick: 'Quizdører: svar riktig, ellers må du slå labassistenten ved døra.',
    rows: [
      '#####################',
      '#HHHHHHH..B..HHHHHHH#',
      '#...................#',
      '#.LL.LL.......LL.LL.#',
      '####Q################',
      '#.....T.........XX..#',
      '#.LLLLL...LLLLL.....#',
      '#...................#',
      '################Q####',
      '#.XX.........T......#',
      '#.....LLLLL...LLLLL.#',
      '#...................#',
      '####Q################',
      '#.....T.............#',
      '#.XX...LLLLLLL...XX.#',
      '#...........S.......#',
      '##########D##########',
    ],
    // dører i lesereking (øverst først): dør 1 øverst hører til treneren under den (k2) osv.
    trainers: [['left', 2], ['right', 1], ['left', 0]], guard: 'down', doorTrainer: [2, 1, 0],
    sign: ['Quizlaben: Reaktormesteren slipper bare inn kjemikere som kan faget sitt.',
      'Gå bort til en låst dør og trykk A for å få et spørsmål. Riktig svar åpner døra. Feil svar, og labassistenten ved døra utfordrer deg.'],
  },
  smor_gym: {
    title: 'Båndhallen', sol: 25, gimmick: 'Transportbånd som tar deg med; den store spaken snur alle båndene.',
    rows: [
      '#####################',
      '#MMMMMMM..B..MMMMMMM#',
      '#...................#',
      '#.......G...........#',
      '#########...#########',
      '#))))))))^v)))))))))#',
      '#Rv.....T.......vM..#',
      '#))))))v.)))))))))))#',
      '#.............v.^..M#',
      '#)))))))))))))))))))#',
      '#M........MM.T.^.T..#',
      '#((((((((((((..(((((#',
      '#..M...v......M.....#',
      '#)v)))))))))))))))))#',
      '#.R.......^...M.M...#',
      '########....S########',
      '##########D##########',
    ],
    trainers: [['right', 0], ['left', 1], ['left', 2]], guard: 'right',
    triggers: { '10,4': 'steam' },
    sign: ['Båndhallen: Transportbåndene tar deg med til noe stopper deg, og du kommer ikke opp et bånd som går mot deg.',
      'De røde spakene snur ALLE båndene i hallen på en gang.'],
  },
  omega_gym: {
    title: 'Strømnettet', sol: 0, gimmick: 'Mørkt rom: drei strømboksene så strømmen når sperra. Lyset følger strømmen.',
    rows: [
      '#####################',
      '#XXXXXXX..B..XXXXXXX#',
      '#...................#',
      '#.......G...........#',
      '#EEEEEEEEEEEEEEEEEEE#',
      '#...................#',
      '#..K...K...K...K..T.#',
      '#...................#',
      '#T..................#',
      '#..K...K...K...K....#',
      '#.................T.#',
      '#...................#',
      '#..K...K...K...K....#',
      '#...................#',
      '#.X...............X.#',
      '#...........S.......#',
      '##########D##########',
    ],
    trainers: [['left', 0], ['right', 1], ['left', 2]], guard: 'right',
    sign: ['Strømnettet: Trykk A ved en strømboks for å dreie den. Kabelen lyser så langt strømmen kommer.',
      'Strømmen kommer inn nederst til venstre. Få den ut av boksen øverst til høyre, så faller strømsperra.'],
  },
  berg_gym: {
    title: 'Gruvesjakta', sol: 0, gimmick: 'Malmvogner mellom plattformer i mørket; sporvekslerne bestemmer hvor du havner.',
    rows: [
      '#####################',
      '#ppppppl.....lpppppp#',
      '#ppppppp..B..ppppppp#',
      '#ppppppp.G...ppppppp#',
      '#ppppppppppppppppppp#',
      '#.T...pppppppppp...T#',
      '#.W...pppppppppp....#',
      '#.....pppppppppp....#',
      '#.....pppppppppp....#',
      '#ppppppppppppppppppp#',
      '#ppppppppppppppppppp#',
      '#ppppppppppppppppppp#',
      '#ppppppl.T.....lpppp#',
      '#ppppppp....W.pppppp#',
      '#ppppppp.......ppppp#',
      '#pppppppl..Z..lppppp#',
      '##########D##########',
    ],
    trainers: [['right', 0], ['left', 1], ['right', 2]], guard: 'right', signChar: 'Z',
    // Sporvekslere og vogner. Rutene er hjørnepunkter langs sporet; exit = plattformfeltet du går av på.
    switches: { '12,13': { key: 'S', name: 'Sporveksel S', on: 'mot østplattformen', off: 'tilbake til inngangen' },
      '2,6': { key: 'T', name: 'Sporveksel T', on: 'opp til Bergmesteren', off: 'tilbake til vestplattformen' } },
    carts: [
      { at: [7, 13], routes: [{ pts: [[7, 13], [3, 13], [3, 9]], exit: [3, 8] }] },
      { at: [6, 6], sw: 'S', routes: [{ pts: [[6, 6], [6, 11], [8, 11]], exit: [8, 12] }, { pts: [[6, 6], [15, 6]], exit: [16, 6] }] },
      { at: [15, 8], sw: 'T', routes: [{ pts: [[15, 8], [6, 8]], exit: [5, 8] }, { pts: [[15, 8], [15, 4], [13, 4], [13, 3]], exit: [12, 3] }] },
      { at: [13, 2], routes: [{ pts: [[13, 2], [14, 2], [14, 11], [12, 11]], exit: [12, 12] }] },
    ],
    sign: ['Gruvesjakta: Plattformene henger sammen bare med malmvogner. Trykk A ved en vogn for å kjøre.',
      'Sporvekslerne bestemmer hvor vognene fra vest- og østplattformen kjører. Sporveksel S står her nede, sporveksel T står på vestplattformen.'],
  },
  aar_gym: {
    title: 'Elvebyggeriet', sol: 28, gimmick: 'Dytt tømmerstokker ut i elva til du har en bro.',
    rows: [
      '#####################',
      '#ZZZZZZZ..B..ZZZZZZZ#',
      '#...................#',
      '#.......G...........#',
      '#########...#########',
      '#...................#',
      '#wwwwwwwwwwwwwwwwwww#',
      '#wwwwwwwwwwwwwwwwwww#',
      '#...................#',
      '#..Y.......Y.....Y..#',
      '#.T..Y..C.....Y..T..#',
      '#....Y.....C.Y......#',
      '#..Y......Y.........#',
      '#......Y.......Y....#',
      '#.......U...S.......#',
      '##########D##########',
      '#####################',
    ],
    trainers: [['right', 0], ['left', 1]], guard: 'right',
    sign: ['Elvebyggeriet: Elva er for dyp og strid å vasse over. Dytt tømmerstokker ut i den – to stokker i samme spor blir en bro.',
      'Stokkene kan bare dyttes, ikke dras. Står de fast, setter spaken ↺ alt tilbake.'],
  },
  nabla_gym: {
    title: 'Teleportlabyrinten', sol: 17, gimmick: 'Teleportplater som sender deg mellom tolv små kamre.',
    rows: [
      '#####################',
      '#...l.#.B.....#..f.T#',
      '#.....#g....G.#.....#',
      '#...k.#.......#...g.#',
      '#####################',
      '#..T..#.......#.....#',
      '#.c.d.#.h...i.#.e.f.#',
      '#.....#.......#.....#',
      '#####################',
      '#.....#...T...#.....#',
      '#.a.c.#.d...e.#.j.l.#',
      '#.....#.......#.....#',
      '#####################',
      '#.....#...k...#.....#',
      '#.i.j.#.a...b.#.b.h.#',
      '#.....#.....Z.#.....#',
      '##########D##########',
    ],
    trainers: [['down', 2], ['down', 0], ['down', 1]], guard: 'left', signChar: 'Z',
    sign: ['Teleportlabyrinten: Hver plate har en tvilling med samme farge et annet sted i laben.',
      'Gå på en plate, så blir du sendt til tvillingen. Gå av og på igjen for å reise tilbake.'],
  },
  abakus_gym: {
    title: 'Datastrømmen', sol: 11, gimmick: 'Glatt datagulv med pilfelt som sender deg videre.',
    rows: [
      '#####################',
      '#KKKKKKK..B..KKKKKKK#',
      '#...................#',
      '#.......G...........#',
      '##########.##########',
      '#iiiiiiiiiiiiiiiiiii#',
      '#i##ii##iiiii##ii##i#',
      '#iiiiiiiiiSiiiiiiiii#',
      '#iiiWiEiiiiiiiWiEiii#',
      '#i##ii##iiiii##ii##i#',
      '#iiiiiiiiiiiiiiiiiii#',
      '#iiiiiiiiiiiiiiiiiii#',
      '#i##ii##ii#ii##ii##i#',
      '#iT.iiiiWiiiEiiii.Ti#',
      '#iiiSiiiiiiiiiiiSiii#',
      '########....Z########',
      '##########D##########',
    ],
    trainers: [['right', 0], ['left', 1]], guard: 'right', signChar: 'Z',
    triggers: { '10,4': 'rain' },
    sign: ['Datastrømmen: Gulvet er glatt som et nyvasket serverrom. Du glir til noe stopper deg.',
      'Pilene sender deg videre i sin retning. Bare plattformen øverst slipper deg inn til Algoritmemesteren.'],
  },
};

// Quiz (Kjemi): første svaralternativ er riktig; rekkefølgen stokkes når spørsmålet stilles.
const GYM_QUIZ = [
  ['Hva er pH i rent vann ved 25 °C?', ['7', '0', '14', '1']],
  ['Hvilket grunnstoff har symbolet Na?', ['Natrium', 'Nitrogen', 'Neon', 'Nikkel']],
  ['Hva står HC for på NTNU?', ['Høiskolens Chemikerforening', 'Hovedkontoret for Chemi', 'Hydrokarbon-Clubben', 'Høyskolens Cellistforening']],
  ['Hvor mange partikler er det i ett mol?', ['6,022 · 10²³', '3,14 · 10²³', '1,602 · 10⁻¹⁹', '9,81 · 10²³']],
  ['Hva får du når en syre nøytraliseres av en base?', ['Salt og vann', 'Bare hydrogengass', 'Oksygen og karbon', 'Ingenting, de opphever hverandre']],
  ['Hvilken gass er det mest av i lufta?', ['Nitrogen', 'Oksygen', 'Argon', 'Karbondioksid']],
  ['Hvilken farge får blått lakmuspapir i syre?', ['Rødt', 'Blått', 'Grønt', 'Gult']],
  ['Hva gjør en katalysator?', ['Øker reaksjonsfarten uten å brukes opp', 'Gjør reaksjonen eksoterm', 'Flytter likevekten mot produktene', 'Gir over 100 % utbytte']],
  ['Hva er den kjemiske formelen for hydrogenperoksid?', ['H₂O₂', 'H₂O', 'HO', 'H₃O⁺']],
];

// ---------- Bygging ----------
const ROOM_RT = {};   // per kart: registre som fylles når kartet bygges (spor, dører, skap …)
const ROOM_RIDE = { on: false };
const rOff = (a, b) => a + ',' + b;
const rExpand = pts => { const out = []; for (let i = 0; i < pts.length - 1; i++) { let [x, y] = pts[i]; const [tx, ty] = pts[i + 1]; while (x !== tx || y !== ty) { out.push([x, y]); x += Math.sign(tx - x); y += Math.sign(ty - y); } } out.push(pts[pts.length - 1]); return out; };
const ROOM_DECO = { b: 'bench', M: 'machine', K: 'rack', H: 'hood', L: 'labbench', X: 'reactor', Z: 'tree', Y: 'stump', l: 'lantern' };

(() => {
  for (const [id, R] of Object.entries(GYM_ROOMS)) {
    const def = MAP_DEFS[id]; if (!def) continue;
    Object.assign(def, { w: R.rows[0].length, h: R.rows.length, room: true, build(m) {
      const floor = GYM_INFO[id].floor || 'f', T = [...R.trainers], rt = ROOM_RT[id] = { rails: new Set(), doors: [], cabinets: [] };
      const signCh = R.signChar || 'S', obj = (x, y, o) => (m.objects[rOff(x, y)] = Object.assign({ x, y }, o));
      const deco = kind => (x, y) => { m.thing(x, y, { talk: 'gr_deco', uniq: kind, deco: true, mapId: id }); return floor; };
      const leg = {
        '#': (x, y) => { obj(x, y, { type: 'uwall', uniq: 'wall', deco: true }); return '#'; },
        '.': (x, y) => { obj(x, y, { type: 'ufloor', uniq: 'deck' }); return floor; },
        T: (x, y) => { const [dir, k] = T.shift(); m.npc(x, y, { trainer: gymTrainerId(id, k), dir, sight: true, gymBlock: k, color: '#334155' }); return floor; },
        G: (x, y) => { m.npc(x, y, { trainer: gymTrainerId(id, 3), dir: R.guard || 'right', sight: true, color: '#1f2937' }); return floor; },
        B: (x, y) => { m.npc(x, y, { trainer: GYM_INFO[id].gym, dir: 'down', sight: false, color: '#0ea5e9' }); return floor; },
        D: (x, y) => { m.warp(x, y, { to: OW, at: id }); m.anchor('entry', x, y - 1); return floor; },
        [signCh]: (x, y) => { m.sign(x, y, R.sign); return floor; },
      };
      for (const [ch, kind] of Object.entries(ROOM_DECO)) if (R.rows.some(r => r.includes(ch)) && !(ch in leg)) leg[ch] = deco(kind);
      if (id === 'havbasseng') {
        leg.i = (x, y) => { obj(x, y, { type: 'ice', theme: id, uniq: 'hice' }); return floor; };
        leg.o = (x, y) => { m.thing(x, y, { talk: 'gr_pullert', uniq: 'bollard', deco: true }); return floor; };
      } else if (id === 'smor_gym') {
        for (const [ch, dir] of [['^', 'up'], ['v', 'down'], ['(', 'left'], [')', 'right']]) leg[ch] = (x, y) => { obj(x, y, { type: 'belt', group: 'rev', dir, theme: id, uniq: 'conveyor' }); return floor; };
        leg.R = (x, y) => { m.thing(x, y, { talk: 'gr_revers', uniq: 'revers', roomLever: true, mapId: id }); return floor; };
      } else if (id === 'abakus_gym') {
        leg.i = (x, y) => { obj(x, y, { type: 'ice', theme: id, uniq: 'dfloor' }); return floor; };
        for (const [ch, dir] of [['N', 'up'], ['S', 'down'], ['W', 'left'], ['E', 'right']]) leg[ch] = (x, y) => { obj(x, y, { type: 'belt', group: 'fast', dir, theme: id, uniq: 'arrow' }); return floor; };
      } else if (id === 'hc_lab') {
        leg.Q = (x, y) => { const n = rt.doors.length + 1; rt.doors.push([x, y]);
          m.thing(x, y, { talk: 'gr_quiz', uniq: 'quiz', n, mapId: id, roomLever: true, cond: () => !mapState(id).seq['q' + n] }); return floor; };
      } else if (id === 'omega_gym') {
        leg.K = (x, y) => { const idx = rt.cabinets.length; rt.cabinets.push([x, y]); m.thing(x, y, { talk: 'gr_skap', uniq: 'cabinet', idx, mapId: id, roomLever: true }); return floor; };
        leg.E = (x, y) => { m.gate(x, y, { uniq: 'barrier', mapId: id, open: () => (mapState(id).seq.fuses || 0) >= 2, text: 'Strømsperra knitrer. Den slipper deg ikke gjennom før kretsen er sluttet.' }); return floor; };
      } else if (id === 'aar_gym') {
        leg.w = (x, y) => { m.gate(x, y, { uniq: 'river', mapId: id, open: () => !!mapState(id).seq['f' + x + '_' + y], text: 'Elva er for dyp og strid. Dytt en tømmerstokk ut i den.' }); return floor; };
        leg.C = (x, y) => { m.crate(x, y); Object.assign(m.crates[m.crates.length - 1], { log: true, theme: id }); return floor; };
        leg.U = (x, y) => { m.thing(x, y, { talk: 'gr_reset', uniq: 'reset', mapId: id, roomLever: true }); return floor; };
      } else if (id === 'nabla_gym') {
        for (const ch of 'abcdefghijkl') leg[ch] = (x, y) => { obj(x, y, { type: 'tpad', pair: ch, uniq: 'tpad', mapId: id }); return floor; };
      } else if (id === 'berg_gym') {
        for (const c of R.carts) for (const r of c.routes) for (const [x, y] of rExpand(r.pts)) rt.rails.add(rOff(x, y));
        leg.p = (x, y) => { m.gate(x, y, { uniq: 'pit', mapId: id, open: () => false, text: 'En dyp gruvesjakt. Her kommer du bare over med malmvogn.' }); return floor; };
        leg.W = (x, y) => { const sw = R.switches[rOff(x, y)]; m.thing(x, y, { talk: 'gr_veksel', uniq: 'switch', key: sw.key, mapId: id, roomLever: true }); return floor; };
      }
      m.ascii(0, 0, R.rows, leg);
      if (id === 'berg_gym') R.carts.forEach((c, i) => m.thing(c.at[0], c.at[1], { talk: 'gr_vogn', uniq: 'cart', cart: i, mapId: id, roomLever: true }));
    } });
  }
})();

// ---------- Hendelser ----------
const rSleep = ms => new Promise(r => setTimeout(r, typeof prefersReducedMotion === 'function' && prefersReducedMotion() ? 0 : ms));
const rSfx = id => { if (typeof Sound !== 'undefined') Sound.sfx(id); };
const rSave = () => { if (typeof game !== 'undefined' && game.autosave) game.autosave(); };
const rFx = (...a) => { if (typeof roomFx === 'function') roomFx(...a); };
E.gr_deco = (G, o) => G.say({ bench: 'Tilskuerne heier: «Ikke glem bremsene!»', machine: 'En dreiebenk som går for full maskin. Hold fingrene unna.', rack: 'Serverskapet blinker og durer.',
  hood: 'Et avtrekksskap. Noe grønt bobler bak glasset.', labbench: 'Labbenk med kolber, pipetter og en halvspist matpakke.', reactor: 'En reaktor som bobler fornøyd.',
  tree: 'Et høyt grantre. Det lukter skog.', stump: 'En stubbe. Stokkene kan ikke dyttes gjennom den.', lantern: 'En gruvelampe. Den lyser opp et lite stykke av sjakta.',
  bollard: 'En fortøyningspullert. Glir du mot den, stopper du rett foran.' }[o.uniq] || '...');
E.gr_pullert = E.gr_deco;

E.gr_revers = async (G, o) => {
  const ms = mapState(o.mapId); ms.sw.rev = !ms.sw.rev;
  rFx('gear', { at: [o.x, o.y], dur: 1600 }); rFx('shake', { amp: 6, dur: 700 }); rFx('flash', { color: '255,200,60', a: .45, dur: 500 });
  rFx('banner', { text: 'REVERS!', color: '#facc15', dur: 1400 }); rSfx('critical');
  await rSleep(500);
  await G.say(`Det smeller i girkassa. Alle båndene i hallen går nå ${ms.sw.rev ? 'motsatt vei' : 'som normalt'}.`); rSave();
};
E.gr_quiz = async (G, o) => {
  const ms = mapState(o.mapId), n = o.n, tries = ms.seq['qt' + n] || 0, [q, alts] = GYM_QUIZ[(n * 3 + tries) % GYM_QUIZ.length];
  const order = alts.map((a, i) => [a, i]).sort(() => Math.random() - .5);
  const pick = await G.choose(`Låst labdør: ${q}`, order.map(([a]) => a));
  if (pick < 0) return;
  const open = async why => { ms.seq['q' + n] = 1; rFx('acid', { at: [o.x, o.y], dur: 1800 }); rFx('banner', { text: why, color: '#4ade80', dur: 1300 }); rSfx('confirm'); await rSleep(700); rSave(); };
  if (order[pick][1] === 0) { await open('RIKTIG!'); return G.say('Riktig! Låsen løser seg opp i en sky av grønn damp.'); }
  ms.seq['qt' + n] = tries + 1;
  rFx('flash', { color: '239,68,68', a: .35, dur: 400 }); rFx('shake', { amp: 4, dur: 350 }); rFx('banner', { text: 'FEIL!', color: '#f87171', dur: 1000 }); rSfx('cancel');
  const trId = gymTrainerId(o.mapId, GYM_ROOMS[o.mapId].doorTrainer[n - 1]);
  if (game.save.beaten.includes(trId)) return G.say(`Feil – riktig svar var «${alts[0]}». Døra spør om noe nytt neste gang.`);
  await G.say(`Feil – riktig svar var «${alts[0]}». ${TRAINERS[trId].name}: «Da får du vise hva du kan i kamp!»`);
  const r = await G.battle(trId);
  if (r === 'win') { await open('DØRA ÅPNES'); await G.say(`${TRAINERS[trId].name} låser opp døra for deg.`); }
};
// ---------- Strømnettet (omega_gym): 4×3 strømbokser som dreies. Retning 0=nord, 1=øst, 2=sør, 3=vest. ----------
const OMEGA_GRID = {
  kind: ['L', 'I', 'L', 'L', 'L', 'L', 'I', 'I', 'I', 'L', 'L', 'L'],
  start: [2, 1, 3, 1, 3, 0, 1, 0, 1, 2, 1, 0],
  source: 8, sink: 3,   // strømmen kommer inn i boks 8 fra sør og skal ut av boks 3 mot nord
};
const omegaEnds = (i, rot) => (OMEGA_GRID.kind[i] === 'I' ? [0, 2] : [0, 1]).map(d => (d + rot) % 4);
const omegaRot = ms => ms.rot || (ms.rot = [...OMEGA_GRID.start]);
// Følger strømmen fra kilden: chain = boksene den går gjennom, done = den når helt til sperra.
function omegaPower(ms) {
  const rot = omegaRot(ms), chain = [];
  let i = OMEGA_GRID.source, from = 2;
  while (i >= 0 && !chain.includes(i)) {
    const ends = omegaEnds(i, rot[i]);
    if (!ends.includes(from)) break;
    chain.push(i);
    const out = ends[0] === from ? ends[1] : ends[0];
    if (i === OMEGA_GRID.sink && out === 0) return { chain, done: true };
    const c = i % 4 + [0, 1, 0, -1][out], r = Math.floor(i / 4) + [-1, 0, 1, 0][out];
    i = c >= 0 && c < 4 && r >= 0 && r < 3 ? r * 4 + c : -1;
    from = (out + 2) % 4;
  }
  return { chain, done: false };
}
E.gr_skap = async (G, o) => {
  const ms = mapState(o.mapId).seq;
  if (ms.fuses >= 2) return G.say('Boksen summer fornøyd. Nettet har strøm.');
  const rot = omegaRot(ms), before = omegaPower(ms).chain.length;
  rot[o.idx] = (rot[o.idx] + 1) % 4; (ms.spin ||= {})[o.idx] = Date.now();
  const now = omegaPower(ms);
  rSfx(now.chain.length > before ? 'confirm' : 'select');
  if (now.chain.length > before) rFx('sparks', { at: [o.x, o.y], dur: 600 });
  if (!now.done) { rSave(); return; }
  ms.fuses = 2; rSave();
  const bar = Object.values(getMap(o.mapId).objects).filter(q => q.uniq === 'barrier'), cab = ROOM_RT[o.mapId].cabinets[OMEGA_GRID.sink];
  for (let k = 0; k < 6; k++) { const b = bar[Math.floor(Math.random() * bar.length)]; rFx('bolt', { from: cab, to: [b.x, b.y], dur: 1000 + k * 130 }); }
  rFx('flash', { color: '255,255,255', a: .8, dur: 700 }); rFx('shake', { amp: 8, dur: 900 }); rFx('banner', { text: 'STRØM PÅ!', color: '#facc15', dur: 1600 }); rSfx('critical');
  await rSleep(900);
  return G.say('Kretsen er sluttet! Lyset kommer tilbake og strømsperra slukker.');
};
E.gr_reset = async (G, o) => {
  const m = getMap(o.mapId), ms = mapState(o.mapId);
  if (!await G.yes('Sette stokkene og elva tilbake til start?')) return;
  for (const c of m.crates) delete ms.crates[c.id];
  for (const k of Object.keys(ms.seq)) if (/^f\d+_\d+$/.test(k)) delete ms.seq[k];
  rFx('shake', { amp: 3, dur: 400 }); rSfx('cancel'); rSave();
  return G.say('Stokkene ruller tilbake, og elva renner fri igjen.');
};
E.gr_veksel = async (G, o) => {
  const ms = mapState(o.mapId).sw, sw = GYM_ROOMS[o.mapId].switches[rOff(o.x, o.y)]; ms[o.key] = !ms[o.key];
  rFx('sparks', { at: [o.x, o.y], dur: 700 }); rFx('shake', { amp: 3, dur: 300 }); rSfx('menu'); rSave();
  return G.say(`${sw.name} går med et klonk. Vognene kjører nå ${ms[o.key] ? sw.on : sw.off}.`);
};
E.gr_vogn = async (G, o) => {
  const R = GYM_ROOMS[o.mapId], c = R.carts[o.cart], ms = mapState(o.mapId).sw, route = c.routes[c.sw ? (ms[c.sw] ? 1 : 0) : 0];
  const s = game.save, cells = [...rExpand(route.pts), route.exit];
  rFx('banner', { text: 'HOLD DEG FAST!', color: '#fdba74', dur: 900 }); rSfx('door');
  ROOM_RIDE.on = true;
  try {
    for (let i = 0; i < cells.length; i++) {
      const [x, y] = cells[i], dx = x - s.x, dy = y - s.y;
      if (dx || dy) s.dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
      game.anim = { dx, dy, t0: performance.now(), dur: 95 }; s.x = x; s.y = y;
      if (i === cells.length - 1) ROOM_RIDE.on = false;
      else if (i > 0) { rFx('shake', { amp: 2, dur: 120 }); if (i % 3 === 0) rFx('sparks', { at: [x, y], dur: 400 }); }
      await rSleep(95);
    }
  } finally { ROOM_RIDE.on = false; }
  if (typeof followerReset === 'function') followerReset();
  rFx('shake', { amp: 6, dur: 400 }); rFx('dust', { dur: 900 }); rSfx('hit'); rSave();
};

// ---------- Kroker fra motoren ----------
// Teleportplater (Nabla): kalles fra gymForce når du kommer inn på et felt. undefined = ikke et teleportfelt.
function gymRoomForce(m, x, y, dir) {
  const o = m.objects[rOff(x, y)];
  if (!o || o.type !== 'tpad') return undefined;
  const p = Object.values(m.objects).find(q => q.type === 'tpad' && q.pair === o.pair && q !== o);
  if (!p) return null;
  const s = game.save; s.x = p.x; s.y = p.y; game.anim = { dx: 0, dy: 0, t0: performance.now(), dur: typeof STEP_MS !== 'undefined' ? STEP_MS : 150 };
  rFx('warp', { at: [o.x, o.y], dur: 700 }); rFx('warp', { at: [p.x, p.y], dur: 900 }); rFx('flash', { color: '168,85,247', a: .35, dur: 450 }); rSfx('menu');
  if (typeof followerReset === 'function') followerReset();
  return null;
}
// Tømmerstokk ut i elva (Årsmøtet): kalles før vanlig kassedytting. true = steget er håndtert.
function gymRoomBeforeStep(m, dir) {
  if (!GYM_ROOMS[m.id]) return false;
  const s = game.save, [dx, dy] = DIRV[dir], nx = s.x + dx, ny = s.y + dy, c = crateAt(m, nx, ny);
  // Båndhallen: du kommer ikke opp et bånd som går rett mot deg (verken til fots eller fra et annet bånd)
  const belt = m.objects[rOff(nx, ny)];
  if (belt && belt.uniq === 'conveyor' && typeof beltDir === 'function' && beltDir(mapState(m.id), belt) === BELT_FLIP[dir]) { s.dir = dir; game.forceN = 0; return true; }
  if (!c || !c.log) return false;
  const bx = nx + dx, by = ny + dy, g = objAt(m, bx, by);
  if (!g || g.uniq !== 'river' || g.open()) return false;
  const ms = mapState(m.id); ms.crates[c.id] = '-99,-99'; ms.seq['f' + bx + '_' + by] = 1;
  s.dir = dir; s.x = nx; s.y = ny; game.anim = { dx, dy, t0: performance.now(), dur: typeof STEP_MS !== 'undefined' ? STEP_MS : 150 };
  rFx('splash', { at: [bx, by], dur: 1100 }); rFx('shake', { amp: 5, dur: 400 }); rSfx('hit'); rSave();
  return true;
}
// Etter hvert steg: feiring ved åpningen inn til prøvelederen (én gang per besøk)
function gymRoomAfterMove(m, from, nx, ny) {
  const R = GYM_ROOMS[m.id]; if (!R) return false;
  const ms = mapState(m.id).seq, kind = R.triggers && R.triggers[rOff(nx, ny)];
  if (!kind) { if (ny > 6) delete ms.trig; return false; }
  if (ms.trig === kind) return false;
  ms.trig = kind;
  rFx(kind, { dur: 2200 }); rFx('banner', { text: { snow: 'ISEN ER KNEKT', steam: 'GJENNOM HALLEN', rain: 'TILGANG GITT' }[kind], color: kind === 'rain' ? '#4ade80' : '#e0f2fe', dur: 1600 }); rSfx('confirm');
  return false;
}

// Gamle lagringer: står du i et prøverom som er bygget om, flyttes du til døra. Én gang per lagring.
function gymRoomsRelocate(save) {
  if (!save || (save.flags && save.flags.gym_rooms_v1)) return false;
  save.flags = save.flags || {}; save.flags.gym_rooms_v1 = true;
  if (!GYM_ROOMS[save.map]) return false;
  const a = getMap(save.map).anchors.entry; save.x = a.x; save.y = a.y; save.lvl = 0;
  return true;
}
