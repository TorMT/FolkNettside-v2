// Store prøverom (gym 1–8): hver prøve er tre gåteblokker etter hverandre (lett, middels, vanskelig) og en hall med
// prøvelederen. Hver blokk har en trener som utfordrer deg når du gjør en feil i gåten, og to trenere vokter hallen.
// Blokkene er laget av tools/gym-gen (ikke i repoet) med løsere: glatt gulv og strømskinner med sikre løsninger,
// malmvognene med 9/14/23 dytt, slusene med 3/7/9 trekk. Logikk og tegning: js/data/gym-puzzles.js.
const GYM_LAYOUT = {"havbasseng":[["#############","#.....#.#.#T#","#.....#.#.#.#","#.....#.#.#.#","#.....1.2...O","#.....#.#.#.#","#.H.R.#.#.#.#","#a.b..#.#.#.#","######D######"],["#############","#.....#.#.#.#","#.....1.2.3.O","#.....#.#.#.#","O.....#.#.#.#","#.....#.#.#.#","#.H.R.#.#.#.#","#a.b.c#.#.#T#","#############"],["#############","#.....#.#.#T#","O.....#.#.#.#","#.....#.#.#.#","#.....#.#.#.#","#.H.R.#.#.#.#","#.....1.2.3.O","#a.b.c#.#.#.#","#############"],["###########","#....B....#","#.........#","#.U.......#","#.........#","#.......V.#","O.........#","#.........#","###########"]],"hc_lab":[["#############","#H..........#","#...........#","#...........#","#...........g","#...........#","#.3.0.......#","#.........T.#","######D######"],["#############","#H..........#","#...........g","#...........#","O...........#","#...........#","#.3.0.2.....#","#.........T.#","#############"],["#############","#.........T.#","O.3.0.2.1...#","#...........#","#...........#","#...........#","#...........g","#H..........#","#############"],["###########","#....B....#","#.........#","#.U.......#","#.........#","#.......V.#","O.........#","#.........#","###########"]],"smor_gym":[["#############","#.t.....###T#","#.......###.#","#.......###.#","#.......xyz.g","#.......###.#","#.t.....###.#","#H...t..###.#","######D######"],["#############","#.t.....###.#","#.....t.xyz.g","#.......###.#","O.......###.#","#.......###.#","#.t.....###.#","#H...t..###T#","#############"],["#############","#Ht.....###T#","O.....t.###.#","#.......###.#","#.......###.#","#.......###.#","#.t.....xyz.g","#....t..###.#","#############"],["###########","#....B....#","#.........#","#.U.......#","#.........#","#.......V.#","O.........#","#.........#","###########"]],"aar_gym":[["############","#j...vvv..T#","#.j..vvv...#","#j..Lvvv...#","#....___g..O","#....vvv...#","#....vvv...#","#H...vvv...#","##D#########"],["#############","#j..Lvvvv...#","#....____g..O","#.j..vvvv...#","O....vvvv...#","#j...vvvv...#","#.j..vvvv...#","#H...vvvv..T#","#############"],["##############","#j...vvvvv..T#","O....vvvvv...#","#.j..vvvvv...#","#j...vvvvv...#","#.j.Lvvvvv...#","#...._____g..O","#j...vvvvv...#","##############"],["###########","#....B....#","#.........#","#.U.......#","#.........#","#.......V.#","O.........#","#.........#","###########"]],"omega_gym":[["#############","#.^^...><.>.#","#.<.vvv^^v..#","#.<.<^..#v^.#","#.<^..vvv.^.O","#...#.^>vvv.#","#..>^..>.v..#","#...........#","######D######"],["#############","#.v.<.v^..v.#","#....>.v.vv.O","#..^>.<#v^<.#","O.v<>v^.><v.#","#.>.^^>..^..#","#.v#^<.v.v^.#","#.S.........#","#############"],["#############","#..n<u{^..n.#","O.{{.}u.nuu.#","#.n>.u..u...#","#.vv#><^n.}.#","#.<^.n<^.^<.#","#..^vu#}vu..O","#.S.......S.#","#############"],["###########","#....B....#","#.........#","#.U.......#","#.........#","#.......V.#","O.........#","#.........#","###########"]],"abakus_gym":[["#############","#kiiiiiiiiii#","#kiiiikiiiik#","#iiiiiiiikii#","#iiiiiiiiii.O","#iiikiiiiiii#","#iiiiiiiiiik#","#iiiii.ikiii#","######D######"],["#############","#iiiiiiikiii#","#iiikiiiiki.O","#iiiikiiiiii#","O.kiiiiiikii#","#iiikkiiiiik#","#iiiiiiiiiii#","#iikiikiikii#","#############"],["#############","#iiiiikikiik#","O.iikiiikiii#","#iiiiiikikii#","#ikiiikiiiii#","#iiiiiiikiik#","#iiiiikiiki.O","#iikkiiikiii#","#############"],["###########","#....B....#","#.........#","#.U.......#","#.........#","#.......V.#","O.........#","#.........#","###########"]],"berg_gym":[["#############","#...........#","#.C#.....P..#","#...........#","#.#.#.......g","#...........#","#..#........#","#..........X#","######D######"],["#############","#...........#","#..C........g","#..#........#","O.#..#..#...#","#.C.........#","#...#.P.P#..#","#..........X#","#############"],["#############","#...........#","O.......#.P.#","#.P.........#","#.......##C.#","#.##..#.....#","#.#.P.#.C.C.g","#..........X#","#############"],["###########","#....B....#","#.........#","#.U.......#","#.........#","#.......V.#","O.........#","#.........#","###########"]],"nabla_gym":[["#############","#.......#..T#","#.......#...#","#.......#...#","#.......#...#","#.......c...O","#..L....#...#","#H......#...#","######D######"],["#################","#...#....#...#..#","#.a.#....#.f.#..O","#...b....c...h..#","#.L.#....#.M.#..#","O...#....#...#..#","#...#....#...#..#","#...#....#..T#..#","#################"],["###########","#....B....#","O.........#","#.U.......#","#.........#","#.......V.#","#.........#","#.........#","###########"]]};
const GYM_INFO = {
  havbasseng: { name: 'Havbassenget', region: 'mannhullet', gym: 'gym1', type: 'HAV', roles: ['Slusevakt', 'Matros', 'Havbassengassistent', 'Skipsingeniør', 'Marinstudent'] },
  hc_lab: { name: 'Hovedlaboratoriet', region: 'hc', gym: 'gym2', type: 'KJEMI', roles: ['Labassistent', 'Prosesstudent', 'HMS-ansvarlig', 'Reaktortekniker', 'Kjemistudent'] },
  smor_gym: { name: 'Maskinhallen', region: 'smorekoppen', gym: 'gym3', type: 'STAL', roles: ['Verkstedlærling', 'Girkasseentusiast', 'Sveiser', 'Dreier', 'Maskinstudent'] },
  omega_gym: { name: 'Gamle Elektro', region: 'omega', gym: 'gym4', type: 'STROM', roles: ['Elektrolærling', 'Kretsdesigner', 'Høyspentvakt', 'Kraftingeniør', 'Elektrostudent'] },
  berg_gym: { name: 'Bergbygget', region: 'berg', gym: 'gym5', type: 'BERG', roles: ['Gruvearbeider', 'Sprengmester', 'Geolog', 'Vognfører', 'Bergstudent'], floor: 'c', dark: true },
  aar_gym: { name: 'Trebyggeriet', region: 'aarhonen', gym: 'gym6', type: 'TRE', roles: ['Snekkerlærling', 'Stillasbygger', 'Statiker', 'Limtrespesialist', 'Byggstudent'] },
  nabla_gym: { name: 'Realfagbygget', region: 'nabla', gym: 'gym7', type: 'PSYKISK', roles: ['Teorifysiker', 'Relativist', 'Kvantestudent', 'Feltteoretiker', 'Fysikkstudent'] },
  abakus_gym: { name: 'Datasalen', region: 'abakus', gym: 'gym8', type: 'DATA', roles: ['Systemadministrator', 'Nettverksstudent', 'Pakkesniffer', 'Rutertekniker', 'Datastudent'] },
};
const GYM_LOCKS = [{ cap: [2, 2], start: [2, 1] }, { cap: [3, 2, 4], start: [3, 2, 1] }, { cap: [3, 1, 3], start: [3, 1, 2] }];
const GYM_GEARS = [{ teeth: [12, 24, 36], ratio: 2 }, { teeth: [12, 24, 36, 48], ratio: 3 }, { teeth: [12, 24, 36, 48], ratio: 4 }];
const gymTrainerId = (id, k) => `${id}_t${k}`;
(() => {
  const gymBlockX = id => { let x = 0; return GYM_LAYOUT[id].map(b => { const x0 = x; x += b[0].length; return x0; }); };
  // Trenerne i prøverommene: lag av prøvens type, litt under prøvelederens nivå
  for (const [id, info] of Object.entries(GYM_INFO)) {
    const lead = TRAINERS[info.gym], top = Math.min(...lead.team.map(t => t[1]));
    const pool = Object.values(SPECIES).filter(sp => sp.types.includes(info.type)).sort((a, b) => a.id - b.id);
    info.roles.forEach((role, k) => {
      const lvl = top - 4 + k, pick = j => pool[(k * 3 + j * 5) % pool.length].name;
      TRAINERS[gymTrainerId(id, k)] = { name: role, optional: k < 3, team: k < 3 ? [[pick(0), lvl], [pick(1), lvl]] : [[pick(0), lvl], [pick(1), lvl + 1], [pick(2), lvl + 1]],
        before: k < 3 ? ['Den der gikk visst ikke helt etter planen. Vis meg at du kan mer enn å trykke på spaker!'] : ['Ingen kommer til prøvelederen uten å gå forbi meg.'],
        after: ['Godt kjempet. Gåten venter fortsatt på deg.'], money: lvl * 40 };
    });
  }
  const LINES = {"havbasseng": [["Sluse full? Da får du heller ta en kamp med meg mens den renner.", "Jeg skal sjekke vannstanden igjen.", "Tall over spakene. Les dem."], ["Sjøbein har du kanskje, men slusebein?", "Du holder kursen bedre enn modellen.", "Tre sluser og én matros. Klassisk."], ["Jeg passer på at ingen tømmer bassenget ut i Mannhullet.", "Godt. Bassenget er fortsatt fullt.", "Vannet går alltid dit det er plass."], ["Ingen slipper til professoren uten å ha regnet på oppdriften.", "Du flyter. Det er en god start.", "Professoren venter innerst."], ["Siste vakt før professoren. Har du fremdrift nok?", "Fremdrift nok, ja.", "Lykke til med prøven."]], "hc_lab": [["Nødstopp igjen? Da tar vi en kamp mens reaktoren kjøler seg ned.", "Greit, du kan kjemi og kamp.", "Lufting først. Alltid."], ["Prosessen stoppet. Det skjer de beste. Kamp?", "Utbyttet var bedre enn jeg trodde.", "Base i syre, ikke omvendt."], ["HMS-rapport nummer tre i dag. Den neste blir om deg.", "Rapporten blir kort: du vant.", "Kjølevann er fint, bare ikke midt i nøytraliseringen."], ["Reaktoren er min. Ingen går forbi uten vernebriller og et lag.", "Briller på, lag slått.", "Reaktormesteren venter."], ["Massebalansen sier at du ikke kommer forbi meg.", "Massebalansen tok feil.", "Ta en titrering for meg."]], "smor_gym": [["Feil utveksling! Porten gikk alt for fort. Kamp?", "Riktig moment på deg, i hvert fall.", "Siste delt på første. Ikke glem det."], ["Mellomhjulet endrer bare retningen. Det vet alle. Kamp?", "Du hadde rett utveksling i laget.", "Tre aksler, mange muligheter."], ["Jeg sveiser tannhjul når de faller av. Det skjer ofte.", "Den skjøten holdt ikke.", "Sveis aldri på et roterende hjul."], ["Dreiebenken står stille. Det gjør ikke jeg.", "Du snurret meg rundt.", "Verkstedmesteren er rett bortenfor."], ["Siste kontroll før verkstedmesteren. Har du smurt laget?", "Godt smurt.", "Gå på, du."]], "omega_gym": [["Skinna sendte deg rett til meg. Kamp!", "Strømmen gikk din vei.", "Bryterne snur hele kretsen."], ["Kretsdesign er å vite hvor strømmen går. Vet du?", "Du vet.", "Tenk baklengs fra målet."], ["Høyspent! Hold avstand. Eller ta en kamp.", "Isolasjonen holdt ikke.", "Ikke ta på skinnene."], ["Kraftmesteren trenger ikke flere besøkende. Snu!", "Du hadde mer spenning enn meg.", "Kraftmesteren er der inne."], ["Siste motstand før Kraftmesteren.", "Lav motstand, høy strøm. Du.", "Lykke til."]], "berg_gym": [["Vogna i hjørnet? Da kommer den ikke ut igjen. Det gjør ikke du heller, før vi har kjempet.", "Du har armer som en sprengmester.", "Dytt, aldri trekk."], ["Jeg sprenger meg gjennom. Du får prøve å dytte.", "Du fant en stabil vei.", "Én vogn av gangen."], ["Steinen her er minst 400 millioner år gammel. Laget mitt er litt yngre.", "Du var hardere enn granitt.", "Se etter hjørnene før du dytter."], ["Vognene mine går på skinner. Gjør laget ditt det?", "Avsporing. Min.", "Bergmesteren venter."], ["Ingen kommer til Bergmesteren uten å ha svettet litt.", "Du svettet nok.", "Gå på."]], "aar_gym": [["Broa vred seg! Mens vogna ruller tilbake, tar vi en kamp.", "Lastveien din holder.", "Trekanter. Alltid trekanter."], ["Stillaset står. Det gjør ikke du.", "Du sto støtt.", "Diagonalene skal veksle."], ["Jeg har regnet på denne broa tre ganger. Hver gang ble den lengre.", "Regnestykket gikk opp for deg.", "Test før du går over."], ["Limtre er sterkere enn du tror. Laget mitt også.", "Du var sterkere enn limtre.", "Byggmesteren venter."], ["Siste bjelke før Byggmesteren.", "Du bar lasten fint.", "Gå på."]], "nabla_gym": [["Tyngdekraften snudde, og du havnet her. Kamp!", "Det var en elegant løsning.", "Velg referansesystem."], ["Alt er relativt. Bortsett fra at jeg vinner.", "Relativt sett vant du.", "Spaken gjelder bare denne delen."], ["Du er både her og der til noen observerer deg. Jeg observerer.", "Bølgefunksjonen kollapset i din favør.", "Portalene trenger strøm."], ["Feltlinjene peker mot meg. Følg dem.", "Du fulgte dem helt.", "Teorimesteren venter."], ["Siste likning før Teorimesteren.", "Løst.", "Gå på."]], "abakus_gym": [["Pakketap! Du gled rett forbi ruteren. Kamp?", "Pakken kom fram likevel.", "Du glir til noe stopper deg."], ["Nettverket er tregt i dag. Det er ikke jeg.", "Latensen min var for høy.", "Tenk baklengs."], ["Jeg sniffer pakker. Din lukter nederlag.", "Feil diagnose.", "Ruterne er stoppunktene dine."], ["Ruteren min sender deg tilbake til start.", "Du fant en annen rute.", "Algoritmemesteren venter."], ["Siste brannmur før Algoritmemesteren.", "Brannmuren falt.", "Gå på."]]};
  for (const [id, list] of Object.entries(LINES)) list.forEach(([pre, win, repeat], k) => { D[gymTrainerId(id, k)] = { pre_battle: [pre], win: [win], repeat: [repeat] }; });
  const door = (m, id) => (x, y) => { m.warp(x, y, { to: OW, at: id }); m.anchor('entry', x, y - 1); return GYM_INFO[id].floor || 'f'; };
  const trainerAt = (m, id, k, dir, sight) => (x, y) => { m.npc(x, y, { trainer: gymTrainerId(id, k), dir, sight, optional: !sight, gymBlock: k, color: '#475569' }); };
  const common = (m, id, b) => ({ D: door(m, id), T: trainerAt(m, id, b, 'down', false), U: trainerAt(m, id, 3, 'right', true), V: trainerAt(m, id, 4, 'left', true),
    B: (x, y) => { m.npc(x, y, { trainer: GYM_INFO[id].gym, dir: 'down', sight: false, color: '#0ea5e9' }); }, O: GYM_INFO[id].floor || 'f', '.': GYM_INFO[id].floor || 'f' });
  const LEG = {
    havbasseng: (m, b) => ({
      a: (x, y) => { m.thing(x, y, { talk: 'basseng_spak', sys: b, n: 1, gymLever: 'basseng', glyph: '1' }); },
      b: (x, y) => { m.thing(x, y, { talk: 'basseng_spak', sys: b, n: 2, gymLever: 'basseng', glyph: '2' }); },
      c: (x, y) => { m.thing(x, y, { talk: 'basseng_spak', sys: b, n: 3, gymLever: 'basseng', glyph: '3' }); },
      1: (x, y) => { m.gate(x, y, { lock: 1, sys: b, open: S => S.lvl2(b, 1) === 0, text: 'Sluse 1 har fortsatt vann i seg.' }); },
      2: (x, y) => { m.gate(x, y, { lock: 2, sys: b, open: S => S.lvl2(b, 2) === 0, text: 'Sluse 2 har fortsatt vann i seg.' }); },
      3: (x, y) => { m.gate(x, y, { lock: 3, sys: b, open: S => S.lvl2(b, 3) === 0, text: 'Sluse 3 har fortsatt vann i seg.' }); },
      R: (x, y) => { m.thing(x, y, { talk: 'basseng_fyll', sys: b, color: '#0e7490', glyph: '↺' }); },
      H: (x, y) => { m.sign(x, y, ['Hav-prøven: Hver spak slipper vann videre til neste sluse, men bare så mye som det er plass til. Den siste slusa renner ut i fjorden.', 'Slusene her er av ulik størrelse. Tenk før du slipper!', 'Siste slusesystem. Tallene over spakene viser vann og plass.'][b]); },
    }),
    hc_lab: (m, b) => {
      const v = (g, label, glyph) => (x, y) => { m.thing(x, y, { talk: 'hc_ventil', blk: b, group: g, gymLever: 'hc', label, glyph }); };
      const groups = [['v3', 'v0'], ['v3', 'v0', 'v2'], ['v3', 'v0', 'v2', 'v1']][b];
      return { 0: v('v0', 'A (syre)', 'A'), 1: v('v1', 'B (kjølevann)', 'B'), 2: v('v2', 'C (base)', 'C'), 3: v('v3', 'D (lufting)', 'D'),
        g: (x, y) => { m.gate(x, y, { lamps: groups.map(g => 'b' + b + g), reactor: b, open: S => hcDone(b, k => S.sw('b' + b + k)), text: 'Reaktordøra er låst. Lampene viser hvilke ventiler som står åpne.', color: '#7e22ce' }); },
        H: (x, y) => { m.sign(x, y, ['Prosessinstruks 1: Lufting (D) må være åpen før syre (A).', 'Prosessinstruks 2: Lufting før syre. Base (C) tilsettes bare i syre.', 'Prosessinstruks 3: Lufting før syre, base bare i syre, og kjølevann (B) stengt når nøytraliseringen starter.'][b]); } };
    },
    smor_gym: (m, b) => {
      let n = 0;
      const ax = k => (x, y) => { m.thing(x, y, { talk: 'smor_aksel', blk: b, axle: k, gearSlot: true }); return 'f'; };
      return { t: (x, y) => { m.thing(x, y, { talk: 'smor_hjul', blk: b, teeth: GYM_GEARS[b].teeth[n++], gearPickup: true }); }, x: ax(0), y: ax(1), z: ax(2),
        g: (x, y) => { m.gate(x, y, { open: S => S.gearsOk2(b), text: `Porten drives av drivverket. Utgående aksel må gå ${GYM_GEARS[b].ratio} ganger saktere enn motoren.`, color: '#475569' }); },
        H: (x, y) => { m.sign(x, y, `Stål-prøven ${b + 1}/3: Motoren driver aksel 1, porten henger på aksel 3. Utvekslingen skal være ${GYM_GEARS[b].ratio}:1.`); } };
    },
    aar_gym: (m, b) => {
      let n = 0;
      const xs = [];
      return { j: (x, y) => { m.item(x, y, { item: 'bjelke', flag: `gymbjelke_${b}_${n++}` }); },
        _: (x, y) => { xs.push(x); m.slot(x, y, { item: 'bjelke', group: 'bro' + b, truss: true, blk: b, hint: 'Et gap i broen. Her trengs en limtrebjelke.', done: 'Bjelken ligger på plass. Trykk på den igjen for å vende diagonalen.' }); return 'f'; },
        v: 'v',
        L: (x, y) => { m.thing(x, y, { talk: 'aar_lasttest', blk: b, xs, color: '#a16207', glyph: '⛟' }); },
        g: (x, y) => { m.gate(x, y, { open: S => S.trussOk2(b), text: 'Bommen åpnes når lastvogna har kjørt trygt over broa.', color: '#65a30d' }); },
        H: (x, y) => { m.sign(x, y, 'Tre-prøven: Legg bjelker over kløfta og vend diagonalene så de danner trekanter. Kjør lastvogna over for å teste broa.'); } };
    },
    omega_gym: (m, b) => {
      const belt = (group, dir) => (x, y) => { m.objects[x + ',' + y] = { x, y, type: 'belt', group: b + group, dir }; return 'f'; };
      return { '^': belt('A', 'up'), v: belt('A', 'down'), '<': belt('A', 'left'), '>': belt('A', 'right'),
        n: belt('B', 'up'), u: belt('B', 'down'), '{': belt('B', 'left'), '}': belt('B', 'right'),
        S: (x, y) => { const g = x - gymBlockX('omega_gym')[b] < 6 ? 'A' : 'B'; m.thing(x, y, { talk: 'omega_krets', group: b + g, label: g, gymLever: 'omega', glyph: g }); } };
    },
    abakus_gym: (m, b) => ({ i: (x, y) => { m.objects[x + ',' + y] = { x, y, type: 'ice' }; return 'f'; }, k: (x, y) => { m.thing(x, y, { talk: 'abakus_ruter', router: true }); return 'f'; } }),
    berg_gym: (m, b) => ({
      C: (x, y) => { m.crate(x, y); m.crates[m.crates.length - 1].blk = b; return 'c'; },
      P: (x, y) => { m.plate(x, y, { group: 'malm' + b }); return 'c'; },
      g: (x, y) => { m.gate(x, y, { open: S => S.platesDone('malm' + b), text: 'Porten åpnes når malmvognene står på sporsløyfene.', color: '#57534e' }); return 'c'; },
      X: (x, y) => { m.thing(x, y, { talk: 'berg_reset', blk: b, color: '#57534e', glyph: '↺' }); return 'c'; },
    }),
    nabla_gym: (m, b) => {
      const g = 'grav' + b;
      return { L: (x, y) => { m.thing(x, y, { talk: 'nabla_grav', gymLever: 'nabla', toggle: g, glyph: 'g' }); }, M: (x, y) => { m.thing(x, y, { talk: 'nabla_grav', gymLever: 'nabla', toggle: g, glyph: 'g' }); },
        a: (x, y) => { m.portal(x, y, { pair: 'P' + b, powered: S => S.sw(g) }); }, f: (x, y) => { m.portal(x, y, { pair: 'P' + b, powered: S => S.sw(g) }); },
        b: (x, y) => { m.gate(x, y, { open: S => !S.sw(g), text: 'En vegg som bare er gulv når tyngdekraften er normal.', color: '#9d174d' }); },
        c: (x, y) => { m.gate(x, y, { open: S => S.sw(g), text: 'En vegg som bare er gulv når tyngdekraften er snudd.', color: '#9d174d' }); },
        h: (x, y) => { m.gate(x, y, { open: S => !S.sw(g), text: 'Kraftfeltet slipper deg bare gjennom ved normal tyngde.', color: '#9d174d' }); },
        H: (x, y) => { m.sign(x, y, 'Fysikk-prøven: Spakene snur tyngdekraften i denne delen av rommet. Noen vegger er gulv bare i én retning, og portalene får strøm bare når tyngden er snudd.'); } };
    },
  };
  // Kartet: de tre gåteblokkene (uten den gamle hallen), så mesterhallen (js/data/gym-master.js) og prøvelederens rom.
  for (const [id, info] of Object.entries(GYM_INFO)) {
    const blocks = GYM_LAYOUT[id].slice(0, -1), wb = blocks.reduce((s, b) => s + b[0].length, 0);
    const last = blocks[blocks.length - 1], r2 = last.findIndex(r => r[r.length - 1] !== '#');
    const stages = GYM_MASTER[id], ey = stages[0].findIndex(r => r[0] === '<');
    const yb = Math.max(0, ey - r2), y0 = r2 + yb - ey, hs = stages[0].length;
    const wm = stages.reduce((s, r, i) => s + r[0].length - (i ? 1 : 0), 0) + GYM_LEADER_HALL[0].length - 1;
    defineMap(id, { name: info.name, region: info.region, w: wb + wm, h: Math.max(9 + yb, y0 + hs), base: '#', noWild: true, dark: !!info.dark,
      build(m) {
        const xs = gymBlockX(id);
        blocks.forEach((rows, b) => m.ascii(xs[b], yb, rows, Object.assign(common(m, id, b), LEG[id](m, b))));
        gymMasterBuild(m, id, wb, y0, common(m, id, 3));
      } });
  }
})();
