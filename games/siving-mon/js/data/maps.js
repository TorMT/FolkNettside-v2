// Siving-Mon – alle kart: Trondheim (oververden) og interiører.
// Oververdenen bygges med kode; interiørene tegnes som ASCII. Dører peker på navngitte ankre (key/at),
// så en bygning kan flyttes uten at døra tilbake må endres.
//
// ASCII-tegn som alltid betyr det samme (se TILES i world.js): # vegg, . gulv, ~ vann, , gress, ; tett gress,
// c grottegulv, E avleiring (Etsing), O steinblokk (Moment), M maskin (Induksjon), R fjellvegg (Boring),
// U ødelagt bro (Konstruksjon), p sveveplattform (Gravitasjon), v tomrom, X digital lås (Overstyring), k inventar, K stand.

const OW = 'trondheim';
const has = f => S => S.flag(f);
const medals = n => () => game.save.medals.length >= n;

function rapidoDoor(m, x, y, region) { return m.building(x, y, 4, 3, 'RAPIDO', { key: 'rapido_' + region, event: 'rapido' }, '#fecaca'); }
// Platå med fjellvegg rundt og trapper (S) i veggen. Bare trappene fører opp og ned.
function plateau(m, x, y, w, h, stairs) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m.set(x + i, y + j, i === 0 || j === 0 || i === w - 1 || j === h - 1 ? '|' : 'h');
  for (const [sx, sy] of stairs) m.set(sx, sy, 'S');
}
function kioskDoor(m, x, y, shop) { return m.building(x, y, 4, 3, 'Sit-kiosk', { key: 'kiosk_' + shop, event: 'shop', shop }, '#fde68a'); }

// Interiør fra ASCII. legend(m) gir tegn → flis eller funksjon. 'D' er utgangen (til opts.exit på opts.to, standard Trondheim).
function interior(id, name, region, lines, legend, opts = {}) {
  defineMap(id, {
    name, region, w: Math.max(...lines.map(l => l.length)), h: lines.length, base: '#', noWild: !opts.zone, dark: !!opts.dark, onEnter: opts.onEnter,
    build(m) {
      const L = Object.assign({ '.': 'f', ' ': '#' }, legend ? legend(m) : {});
      if (opts.exit && !L.D) L.D = (x, y) => { m.warp(x, y, { to: opts.to || OW, at: opts.exit }); m.anchor('entry', x, y - 1); return 'f'; };
      m.ascii(0, 0, lines, L);
      if (opts.zone) m.zone(0, 0, m.w, m.h, opts.zone, { all: !opts.zoneTilesOnly });
      if (opts.build) opts.build(m);
    },
  });
}

// =====================================================================
// TRONDHEIM (oververden, 124 × 100)
// =====================================================================
defineMap(OW, {
  name: 'Trondheim', w: 124, h: 100, base: 'T', region: 'trondheim',
  // Byene ligger i et rutenett; skogbeltene mellom dem strekkes ut til ruter (se world.js stretchMap og rutene nederst).
  // Søm som går gjennom byene (merket 'by') gjør byene større; de andre blir ruter mellom byene (world-dress.js).
  stretch: { x: [[19, 8, 'by'], [20, 8], [41, 8, 'by'], [44, 10], [46, 6, 'by'], [66, 6, 'by'], [87, 8, 'by'], [89, 10]], y: [[31, 8], [51, 8, 'by'], [52, 10], [71, 8, 'by'], [74, 10], [94, 8, 'by']] },
  build(m) {
    // ---- Fjorden og Munkholmen ----
    m.fill(0, 0, 124, 2, 'w'); m.fill(0, 2, 124, 9, '~');
    m.fill(68, 7, 12, 4, '*'); m.zone(68, 7, 12, 4, 'havna');                 // grunna i havna (tidlig fangst)
    m.zone(0, 2, 124, 9, 'kystruta');
    m.fill(55, 3, 10, 6, 's');
    m.building(57, 3, 6, 3, 'Munkholmen', { key: 'munkholmen', to: 'munkholmen', at: 'entry' });
    m.thing(10, 6, { talk: 'dykkeplass', color: '#0369a1', glyph: '◎' });
    m.thing(20, 8, { talk: 'dykkeplass', color: '#0369a1', glyph: '◎' });

    // ---- Låven (bare sjøveien) ----
    m.fill(2, 11, 16, 1, 's'); m.fill(2, 12, 16, 16, '.');
    m.building(5, 14, 8, 4, 'Låven', { key: 'laven', to: 'laven', at: 'entry' });
    m.sign(10, 20, 'LÅVEN – dykkeklubbens base. Dykkeplassene ligger ute i fjorden.');

    // ---- Nidarosdomen ----
    m.fill(22, 11, 20, 1, 's'); m.fill(22, 12, 20, 17, ':');
    m.fill(26, 13, 12, 7, 'B'); m.label(26, 13, 12, 'NIDAROSDOMEN', '#e9d5ff');
    m.sign(31, 21, 'Nidarosdomen. Et historisk monument – vis respekt. Under bakken skal det finnes gamle, ukjente ganger.');
    m.fill(37, 23, 3, 3, '#'); m.set(38, 23, 'R');                          // markert stein (Boring) foran en oppdiktet sidepassasje
    m.set(38, 24, 'c'); m.warp(38, 24, { to: 'krypt', at: 'entry' }); m.anchor('krypt', 38, 22);
    m.fill(30, 29, 4, 5, '.');                                                  // sti ned til Samfundet

    // ---- Solsiden ----
    m.fill(46, 11, 16, 1, 's'); m.fill(46, 12, 16, 17, ':');
    rapidoDoor(m, 47, 13, 'solsiden'); kioskDoor(m, 52, 13, 'mannhullet');
    m.building(57, 13, 5, 3, 'Rederiet', { key: 'rederiet', event: 'intern1' });
    m.fill(48, 23, 10, 5, ','); m.zone(48, 23, 10, 5, 'solsiden');
    m.npc(55, 19, { trainer: 'dnv', dir: 'down', color: '#0ea5e9' });
    m.sign(50, 19, 'SOLSIDEN – havn, kaffebarer og bedriftsstands. DNV har stand her i dag.');
    m.fill(52, 29, 4, 5, '.');                                                  // sti ned til Bakklandet

    // ---- Nidelva ----
    m.fill(62, 11, 2, 41, '~');
    m.zone(62, 11, 2, 20, 'nidelva'); m.zone(62, 31, 2, 21, 'nidelva_sor');

    // ---- Mannhullet (Tyholt): havneby ved fjorden ----
    // Kai langs fjorden med brygger, et fyr ytterst, sjøbuer på begge sider av havnegata og strand ned mot Kystruta.
    m.fill(66, 11, 22, 18, ':');
    m.fill(66, 11, 22, 2, '=');                                                  // kaia
    m.fill(70, 6, 2, 5, '='); m.fill(76, 7, 2, 4, '='); m.fill(84, 4, 2, 7, '='); // brygger ut i fjorden
    m.fill(83, 2, 4, 2, 'B'); m.facade(83, 2, 4, 2, 'buildings/fyr.png');         // fyret ytterst på moloen
    m.fill(66, 26, 22, 3, 's');                                                  // stranda
    m.building(67, 14, 5, 3, 'Skipslogen', { key: 'skipslogen', to: 'skipslogen', at: 'entry' });
    m.building(73, 14, 8, 3, 'Marinteknisk senter', { key: 'mts', to: 'mts', at: 'entry' });
    rapidoDoor(m, 83, 14, 'mannhullet');
    m.building(67, 20, 5, 3, 'Studenthybel', { key: 'hybel', to: 'hybel', at: 'entry' });
    kioskDoor(m, 73, 20, 'mannhullet');
    m.building(79, 20, 7, 4, 'Havbassenget', { col: 5, key: 'havbasseng', to: 'havbasseng', at: 'entry', cond: has('mh_quest_done'), locked: 'Havbassenget er stengt til modellskipet er funnet.' });
    m.label(72, 24, 10, 'MANNHULLET');
    m.sign(66, 13, 'TYHOLT HAVN – Mannhullet, linjeforeningen for marin teknikk. Barslingsplassen er rett utenfor hybelen.');
    m.npc(80, 18, { trainer: 'man_first', dir: 'left', color: '#1d4ed8' });
    m.npc(85, 27, { trainer: 'man_third', dir: 'up', color: '#1e3a8a' });
    m.npc(71, 24, { trainer: 'man_taakelur', dir: 'right', color: '#0369a1' });
    m.npc(81, 25, { talk: 'mh_fadder', dir: 'up', color: '#f59e0b', cond: has('starter_chosen') });
    m.npc(76, 25, { talk: 'mh_assistent', dir: 'up', color: '#0ea5e9', cond: S => S.flag('starter_chosen') && !S.flag('mh_quest_done') });
    // Sjøfolk på bryggene
    m.npc(70, 6, { talk: ['Sjømann: «Vinden står rett inn fjorden i dag. Monstrene i grunna liker det.»'], dir: 'down', walker: 'mannhullet_03' });
    m.npc(77, 7, { talk: 'mh_spor_fisker', dir: 'left', walker: 'offshore_02' });
    m.npc(85, 5, { talk: 'mh_spor_fyr', dir: 'down', walker: 'mannhullet_05' });
    m.npc(87, 17, { talk: 'mh_spor_matros', dir: 'left', walker: 'mannhullet_01' });
    // Havneliv: tønner, kasser og båter
    for (const [x, y, img] of [[67, 11, 'barrel'], [68, 11, 'crate'], [74, 11, 'barrel'], [80, 11, 'crate'], [81, 11, 'barrel'], [87, 11, 'crate'],
      [73, 8, 'boat'], [79, 9, 'boat'], [82, 6, 'boat'], [68, 4, 'buoy'], [74, 3, 'buoy'], [80, 4, 'buoy']]) m.deco(x, y, img);
    // Barslingen (første gang man går ut av hybelen)
    for (const [x, y] of [[69, 24], [68, 23], [70, 23]]) m.event(x, y, { id: 'barsling', once: true });
    // Ingen vei ut før starteren er valgt
    for (let y = 17; y <= 20; y++) m.gate(88, y, { open: has('starter_chosen'), text: 'En fadder stopper deg: «Først må du hente et Siving-Mon på Marinteknisk senter!»', color: '#f59e0b' });
    for (let x = 66; x < 88; x++) m.gate(x, 12, { open: has('starter_chosen'), text: 'Fadderen: «Ikke ut på kaia uten et eget Siving-Mon!»', color: '#f59e0b' });

    // ---- Tyholttårnet og båthuset ----
    m.fill(88, 17, 4, 4, '.');
    m.fill(92, 11, 12, 1, 's'); m.fill(92, 12, 12, 17, '.');
    m.building(93, 13, 5, 4, 'Tyholttårnet', { key: 'tarnet', to: 'tarnet', at: 'entry' });
    m.building(99, 13, 4, 3, 'Båthuset', { key: 'bathus', to: 'bathus', at: 'entry', cond: has('mh_quest_started'), locked: 'Båthuset er låst. Hvorfor skulle du dit, egentlig?' });
    m.fill(93, 21, 10, 7, ','); m.zone(93, 21, 10, 7, 'tyholt');
    m.npc(97, 19, { trainer: 'man_model', dir: 'down', color: '#0ea5e9' });
    m.npc(101, 24, { trainer: 'man_offshore', dir: 'left', color: '#334155' });
    m.event(95, 20, { id: 'fangsttutorial', once: true, cond: has('starter_chosen') });
    m.fill(96, 29, 4, 5, '.');                                                  // sti ned til Moholt

    // ---- Kystruta (Mannhullet → HC, krever Fremdrift) ----
    m.fill(64, 29, 26, 4, '~'); m.zone(64, 29, 26, 4, 'kystruta');
    m.fill(76, 30, 2, 1, 's'); m.npc(76, 30, { trainer: 'man_aegir', dir: 'right', color: '#0e7490' });
    m.npc(84, 31, { trainer: 'man_dive', dir: 'left', color: '#155e75' }); m.set(84, 31, 's');

    // ---- St. Olavs / Øya ----
    m.fill(2, 34, 16, 18, ':');
    m.building(5, 35, 8, 4, 'St. Olavs', { key: 'stolavs', to: 'stolavs', at: 'entry' });
    rapidoDoor(m, 3, 42, 'stolavs'); kioskDoor(m, 12, 42, 'stolavs');
    m.npc(9, 47, { trainer: 'oya_placebo', dir: 'up', color: '#e11d48' });
    m.npc(15, 38, { trainer: 'med_student', dir: 'left', color: '#f472b6' });
    m.fill(18, 40, 4, 4, '.');

    // ---- Studentersamfundet ----
    m.fill(22, 34, 20, 18, ':');
    m.fill(27, 36, 10, 6, 'B'); m.set(32, 41, ':'); m.warp(32, 41, { door: true, key: 'samfundet', to: 'samfundet', at: 'entry' }); m.anchor('samfundet', 32, 42);
    m.label(27, 36, 10, 'STUDENTERSAMFUNDET', '#fecaca');
    rapidoDoor(m, 23, 45, 'samfundet'); kioskDoor(m, 36, 45, 'hc');
    m.sign(30, 47, 'Studentersamfundet – trading, PvP-arena, turneringer og UKA. Bussen går herfra.');
    m.fill(42, 40, 4, 4, '.');

    // ---- Bakklandet og Gamle Bybro ----
    m.fill(46, 34, 16, 18, '.');
    m.fill(47, 35, 6, 4, ';'); m.zone(47, 35, 6, 4, 'bakklandet_skjult'); m.fill(46, 39, 8, 1, 'T'); m.set(49, 39, 'U');
    m.building(55, 35, 6, 3, 'Broderskabet', { key: 'broderskabet', to: 'broderskabet', at: 'entry' });
    m.fill(48, 44, 9, 5, ','); m.zone(48, 44, 9, 5, 'bakklandet');
    m.fill(62, 44, 2, 2, '='); m.fill(64, 44, 2, 2, '.'); m.label(60, 42, 6, 'Gamle Bybro');
    m.sign(58, 41, 'BAKKLANDET – trehus, kaféer og Gamle Bybro over Nidelva.');
    m.fill(52, 52, 4, 4, '.');                                                  // sti ned til Gløshaugen

    // ---- HC (Kjemiblokkene): kjemiby ved kaia ----
    // Kai og tankanlegg i nord, laboratoriene i vest, rørgater som går over gatene (du går under dem).
    m.fill(66, 33, 20, 1, '='); m.fill(66, 34, 20, 18, ':');
    m.building(67, 34, 8, 4, 'Hovedlaboratoriet', { key: 'hc_lab', to: 'hc_lab', at: 'entry', cond: has('hc_quest_done'), locked: 'Hovedlaboratoriet er stengt etter et manipulert forsøk.' });
    m.struct(76, 34, 3, 3, 'tank'); m.struct(80, 34, 3, 3, 'tank');
    for (let x = 76; x <= 83; x++) if (x !== 79) m.deco(x, 37, 'fence');
    m.mark(75, 38, 9, 1, 'hazard');
    kioskDoor(m, 67, 39, 'hc');
    m.building(81, 39, 4, 3, 'Kjelleren', { key: 'hc_kjeller', to: 'hc_kjeller', at: 'entry', cond: S => S.flag('hc_reagens_3'), locked: 'Kjelleren er låst. Finn reagensene først.' });
    m.deco(78, 39, 'footing'); m.deco(78, 46, 'footing'); m.overhead(78, 39, 1, 8, 'pipes_v');      // rørgate over hovedgata
    rapidoDoor(m, 67, 46, 'hc');
    m.deco(72, 48, 'footing'); m.deco(77, 48, 'footing'); m.overhead(72, 48, 6, 1, 'pipes_h');      // rørgate over avenyen
    m.building(79, 47, 6, 3, 'Fossillaben', { key: 'fossillab', to: 'fossillab', at: 'entry' });
    m.mark(73, 45, 4, 7, 'grate');
    for (const [x, y, img] of [[75, 34, 'valve'], [85, 34, 'small_tank'], [68, 33, 'barrel'], [73, 33, 'barrel'], [85, 33, 'crate'], [66, 50, 'small_tank'], [85, 45, 'valve'], [71, 42, 'valve']]) m.deco(x, y, img);
    m.label(70, 50, 10, 'HC');
    m.npc(73, 41, { trainer: 'hc_glass', dir: 'right', color: '#7e22ce' });
    m.npc(85, 42, { trainer: 'hc_finland', dir: 'left', color: '#f5f5f4' });
    m.npc(77, 50, { trainer: 'hc_process', dir: 'left', color: '#a855f7' });
    m.npc(72, 39, { talk: 'hc_labsjef', dir: 'down', color: '#4c1d95' });
    m.npc(75, 46, { talk: ['Prosessingeniør: «Ikke bli stående under rørgata når det drypper. Det er bare kondens. Sannsynligvis.»'], dir: 'down', walker: 'hc_02' });
    m.npc(79, 33, { talk: ['Laborant på kaia: «Tankene er fulle av destillert vann. Det står i hvert fall det på lappen.»'], dir: 'up', walker: 'hc_05' });
    m.item(67, 50, { item: 'reagens', flag: 'hc_r1', cond: has('hc_quest_started') });
    m.item(84, 35, { item: 'reagens', flag: 'hc_r2', cond: has('hc_quest_started') });
    m.item(75, 50, { item: 'reagens', flag: 'hc_r3', cond: has('hc_quest_started') });
    m.zone(66, 34, 0, 0, 'hc');
    // ---- Moholt ----
    m.fill(92, 34, 22, 18, '.');
    rapidoDoor(m, 93, 35, 'moholt'); kioskDoor(m, 98, 35, 'mannhullet');
    m.building(104, 35, 8, 4, 'NTNUI-hallen', { key: 'ntnui', to: 'ntnui', at: 'entry' });
    m.building(104, 42, 6, 3, 'Hybelblokka', { key: 'moholt_hybel', to: 'moholt_hybel', at: 'entry' });
    m.fill(94, 44, 9, 6, ','); m.zone(94, 44, 9, 6, 'moholt');
    m.npc(100, 41, { trainer: 'moholt_kollektiv', dir: 'left', color: '#78716c' });
    m.npc(110, 48, { trainer: 'moholt_deadline', dir: 'up', color: '#1e293b' });
    m.npc(96, 41, { trainer: 'moholt_vask', dir: 'right', color: '#16a34a' });
    m.label(96, 50, 8, 'MOHOLT STUDENTBY');
    m.fill(100, 52, 4, 4, '.');                                                 // sti ned til Dragvoll

    // ---- HC → Smørekoppen (Etsing) ----
    m.fill(72, 52, 6, 4, '.'); m.fill(72, 53, 6, 1, 'E'); m.fill(73, 54, 4, 2, ','); m.zone(72, 52, 6, 4, 'hc');

    // ---- Smørekoppen: industriområde ----
    // To rekker med haller rundt et betonggårdsrom, en tårnkran over gården, lager, containere og et sidespor.
    m.fill(70, 56, 18, 18, ':');
    rapidoDoor(m, 79, 56, 'smorekoppen'); kioskDoor(m, 83, 56, 'smorekoppen');
    m.building(70, 59, 6, 4, 'Verkstedhallen', { key: 'verksted', to: 'verksted', at: 'entry' });
    m.building(80, 60, 7, 4, 'Maskinhallen', { key: 'smor_gym', to: 'smor_gym', at: 'entry', cond: has('sm_quest_done'), locked: 'Maskinhallen er stengt mens produksjonslinjen går amok.' });
    m.mark(70, 64, 18, 4, 'slab');
    m.deco(71, 67, 'footing'); m.overhead(71, 67, 8, 1, 'crane');
    m.struct(73, 68, 5, 3, 'lager');
    m.mark(70, 72, 11, 1, 'rail'); m.deco(71, 72, 'cart');
    m.fill(82, 68, 5, 5, ';'); m.zone(82, 68, 5, 5, 'smorekoppen');
    for (const [x, y, img] of [[70, 69, 'container'], [70, 70, 'container_b'], [71, 69, 'container_b'], [72, 71, 'forklift'], [87, 60, 'gear_machine'], [87, 62, 'pipe'], [76, 66, 'spool'], [79, 68, 'traffic_cone'], [86, 58, 'crate']]) m.deco(x, y, img);
    m.npc(78, 61, { trainer: 'sm_bjoerk', dir: 'left', color: '#475569' });
    m.npc(78, 70, { trainer: 'sm_cad', dir: 'right', color: '#334155' });
    m.npc(87, 65, { trainer: 'sm_gear', dir: 'left', color: '#64748b' });
    m.npc(81, 66, { talk: ['Kranfører: «Fra førerhuset ser jeg hele Smørekoppen. Mest ser jeg folk som har glemt vernebriller.»'], dir: 'up', walker: 'smorekoppen_03' });
    m.label(72, 73, 10, 'SMØREKOPPEN');
    // ---- Smørekoppen → Omega (Moment) ----
    m.fill(76, 74, 6, 4, '.'); m.fill(76, 75, 6, 1, 'O'); m.npc(80, 77, { trainer: 'sm_workshop', dir: 'up', color: '#64748b' });

    // ---- Omega: byen rundt trafostasjonen ----
    // Inngjerdet trafostasjon midt i byen (de tre transformatorene i oppdraget står inne), høyspentmaster med ledninger over byen.
    m.fill(70, 78, 18, 18, ':');
    m.building(70, 79, 6, 4, 'Gamle Elektro', { key: 'omega_gym', to: 'omega_gym', at: 'entry', cond: has('om_quest_done'), locked: 'Strømmen er borte. Døra til Gamle Elektro er elektronisk og vil ikke åpne seg.' });
    rapidoDoor(m, 82, 79, 'omega'); kioskDoor(m, 70, 90, 'omega');
    for (let x = 76; x <= 85; x++) { if (x !== 80 && x !== 81) m.deco(x, 87, 'fence'); m.deco(x, 92, 'fence'); }
    for (let y = 88; y <= 91; y++) { m.deco(76, y, 'fence'); m.deco(85, y, 'fence'); }
    m.mark(77, 88, 8, 4, 'grate'); m.mark(80, 86, 2, 1, 'hazard');
    m.struct(77, 88, 2, 2, 'trafo'); m.struct(83, 88, 2, 2, 'trafo');
    m.thing(79, 89, { talk: 'trafo1', color: '#ca8a04', glyph: '⚡' });
    m.thing(82, 89, { talk: 'trafo2', color: '#ca8a04', glyph: '⚡' });
    m.thing(80, 91, { talk: 'trafo3', color: '#ca8a04', glyph: '⚡' });
    for (const [x, y] of [[70, 88], [87, 80], [87, 94]]) { m.deco(x, y, 'footing'); m.overhead(x, y, 1, 1, 'pylon'); }
    m.overhead(70, 80, 18, 9, 'wires_up'); m.overhead(87, 80, 1, 15, 'wires');
    m.deco(86, 87, 'hv_sign'); m.deco(75, 86, 'power_box'); m.deco(86, 83, 'spool');
    m.npc(79, 85, { talk: 'om_kontroll', dir: 'down', color: '#a16207' });
    m.npc(74, 84, { trainer: 'omega_kyb', dir: 'right', color: '#eab308' });
    m.npc(86, 84, { trainer: 'omega_circuit', dir: 'left', color: '#ca8a04' });
    m.npc(80, 94, { trainer: 'omega_robot', dir: 'up', color: '#a16207' });
    m.npc(78, 86, { trainer: 'admin_omega', dir: 'down', color: '#4c1d95', cond: S => S.flag('om_trafo_3') && !S.flag('om_quest_done') });
    m.npc(74, 92, { talk: 'intern2', dir: 'left', color: '#0f766e' });
    m.fill(75, 93, 11, 2, ';'); m.zone(75, 93, 11, 2, 'omega');
    m.label(74, 94, 8, 'OMEGA');
    // ---- Omega → Berg (Induksjon) ----
    m.fill(66, 84, 4, 4, '.'); m.fill(67, 84, 1, 4, 'M'); m.npc(68, 87, { trainer: 'omega_power', dir: 'left', color: '#facc15' });

    // ---- Berg: gruveby i fjellsiden ----
    // Gruva ligger på en terrasse oppe i fjellet (trapper opp), med heisetårn og skinner med malmvogner. Byen ligger nedenfor.
    m.fill(46, 78, 20, 18, ':');
    plateau(m, 47, 78, 17, 5, [[54, 82], [61, 82]]);
    m.building(55, 78, 6, 3, 'Gruva', { key: 'gruve', to: 'gruve1', at: 'entry' }); m.set(58, 80, 'h');
    m.deco(51, 79, 'footing'); m.deco(52, 79, 'footing'); m.overhead(51, 79, 2, 1, 'headframe');
    m.mark(49, 81, 9, 1, 'rail'); m.mark(47, 88, 9, 1, 'rail');
    for (const [x, y, img] of [[49, 81, 'cart_ore'], [48, 79, 'ore_pile'], [62, 80, 'lantern'], [47, 88, 'cart_ore'], [53, 90, 'ore_pile'], [52, 89, 'lantern'], [65, 83, 'cart']]) m.deco(x, y, img);
    rapidoDoor(m, 47, 89, 'berg'); kioskDoor(m, 55, 89, 'berg');
    m.building(60, 89, 6, 4, 'Bergbygget', { key: 'berg_gym', to: 'berg_gym', at: 'entry', cond: has('be_quest_done'), locked: 'Bergmannsmesteren er nede i gruva og leter etter de savnede. Kom tilbake senere.' });
    m.fill(51, 93, 8, 3, ';'); m.zone(51, 93, 8, 3, 'berg');
    m.npc(56, 85, { trainer: 'berg_pockets', dir: 'left', color: '#78350f' });
    m.npc(63, 86, { trainer: 'berg_granite', dir: 'down', color: '#92400e' });
    m.npc(60, 81, { talk: ['Gruvearbeider: «Vognene ruller av seg selv nedover. Oppover må vi bare tro på dem.»'], dir: 'left', walker: 'berg_03' });
    m.label(46, 94, 6, 'BERG');
    // ---- Berg → Aarhønen (Boring) ----
    m.fill(42, 84, 4, 4, '.'); m.fill(43, 84, 1, 4, 'R');

    // ---- Aarhønen: byen er en byggeplass ----
    // Byggegrop midt i byen med tårnkran over, et bygg i stillas, brakkerigg og materiallager.
    m.fill(24, 78, 18, 18, '.');
    m.building(24, 79, 6, 4, 'Trebyggeriet', { key: 'aar_gym', to: 'aar_gym', at: 'entry', cond: has('aar_bridge'), locked: 'Byggelederen er ute ved den ødelagte broen. Prøven venter til broen er reparert.' });
    rapidoDoor(m, 36, 79, 'aarhonen'); kioskDoor(m, 31, 91, 'aarhonen');
    m.fill(30, 86, 6, 4, '#'); m.mark(30, 86, 6, 4, 'pit');
    m.mark(29, 85, 8, 1, 'hazard'); m.mark(29, 90, 8, 1, 'hazard'); m.mark(29, 86, 1, 4, 'hazard'); m.mark(36, 86, 1, 4, 'hazard');
    m.deco(29, 87, 'footing'); m.overhead(29, 87, 8, 1, 'crane');
    m.struct(24, 89, 5, 3, 'stillas'); m.struct(36, 91, 4, 2, 'brakke');
    m.fill(24, 93, 6, 3, ';'); m.zone(24, 93, 6, 3, 'aarhonen'); m.fill(36, 93, 6, 3, ';'); m.zone(36, 93, 6, 3, 'aarhonen');
    for (const [x, y, img] of [[24, 87, 'lumber'], [25, 87, 'lumber'], [38, 88, 'mixer'], [40, 89, 'spool'], [35, 84, 'traffic_cone'], [29, 84, 'traffic_cone'], [41, 90, 'crate']]) m.deco(x, y, img);
    m.npc(33, 85, { trainer: 'aar_beam', dir: 'down', color: '#16a34a' });
    m.npc(26, 86, { trainer: 'aar_concrete', dir: 'right', color: '#a16207' });
    m.npc(40, 86, { talk: 'aar_bygg', dir: 'left', color: '#facc15' });
    m.npc(32, 82, { talk: ['Anleggsarbeider: «Gropa skal bli et nytt studentbygg. Eller et basseng. Tegningene var litt våte.»'], dir: 'down', walker: 'aarhonen_04' });
    m.item(28, 84, { item: 'bjelke', flag: 'aar_m1', cond: has('aar_quest_started') });
    m.item(40, 94, { item: 'bjelke', flag: 'aar_m2', cond: has('aar_quest_started') });
    m.item(44, 86, { item: 'bjelke', flag: 'aar_m3', cond: has('aar_quest_started') });
    m.label(28, 94, 8, 'AARHØNEN');
    // Broen mot Gløshaugen/Samfundet (repareres i oppdraget)
    m.fill(42, 76, 4, 6, '.'); m.fill(42, 74, 8, 2, '.'); m.fill(45, 78, 1, 4, 'T');   // broen går ned i Aarhønen, ikke inn i Berg
    for (let x = 42; x <= 45; x++) { m.set(x, 77, 'U'); m.gate(x, 77, { open: has('aar_bridge'), text: 'Broen har kollapset. Byggearbeiderne trenger materialer.', color: '#1c1917' }); }

    // ---- Aarhønen → Nabla (Konstruksjon) ----
    m.fill(30, 74, 6, 4, '.'); m.fill(30, 75, 6, 1, 'U'); m.npc(34, 77, { trainer: 'aar_group', dir: 'up', color: '#14532d' });

    // ---- Nabla: campus ----
    // Realfagbygget i nord, en stjerneplass med kompassrose midt på campus og observatoriet oppe på en høyde (trapp opp).
    m.fill(24, 56, 18, 18, ':');
    rapidoDoor(m, 24, 56, 'nabla'); kioskDoor(m, 37, 56, 'nabla');
    m.building(29, 56, 8, 4, 'Realfagbygget', { key: 'nabla_gym', to: 'nabla_gym', at: 'entry', cond: has('na_quest_done'), locked: 'Teoriprofessoren er opptatt med anomalien. Undersøk laboratoriene først.' });
    plateau(m, 34, 61, 7, 7, [[37, 67]]);
    m.building(35, 62, 5, 3, 'Observatoriet', { key: 'lab1', event: 'nabla_lab1' }); m.set(37, 64, 'h');
    m.mark(28, 61, 6, 6, 'star'); m.mark(30, 63, 1, 1, 'starc');
    m.building(24, 67, 5, 3, 'Bølgelaben', { key: 'lab2', event: 'nabla_lab2' });
    m.building(29, 68, 5, 3, 'Akseleratoren', { key: 'akselerator', event: 'nabla_lab3' });
    m.fill(29, 72, 6, 2, ';'); m.zone(29, 72, 6, 2, 'nabla');
    for (const [x, y, img] of [[41, 61, 'oak'], [41, 66, 'oak'], [39, 65, 'telescope'], [27, 61, 'lamp'], [27, 66, 'lamp'], [36, 72, 'chalkboard'], [24, 72, 'bench'], [38, 69, 'sundial']]) m.deco(x, y, img);
    m.npc(33, 61, { trainer: 'nabla_math', dir: 'down', color: '#ec4899' });
    m.npc(41, 69, { talk: 'gruppeprosjekt', dir: 'left', color: '#be185d' });
    m.npc(36, 65, { talk: ['Astronom: «Stjerneplassen er lagt slik at stjernene står riktig klokka tre om natta i januar. Ingen har sjekket.»'], dir: 'right', walker: 'nabla_05' });
    m.label(28, 73, 8, 'NABLA');
    // ---- Nabla → Abakus (Gravitasjon) ----
    m.fill(20, 61, 4, 5, 'v'); m.fill(20, 63, 4, 1, 'p');

    // ---- Abakus: høyteknologisk by ----
    // Asfalt med lysende ledninger, glasstårn, en fontene med lys og en «kabelhage» med digitalt gress.
    m.fill(2, 56, 18, 18, ':');
    rapidoDoor(m, 3, 57, 'abakus'); kioskDoor(m, 8, 57, 'abakus');
    m.building(13, 57, 6, 4, 'Datasalen', { key: 'abakus_gym', to: 'abakus_gym', at: 'entry', cond: has('ab_quest_done'), locked: 'Datasalen er låst. «Systemfeil: ukjent bruker.»' });
    m.building(3, 64, 6, 3, 'Serverrommet', { key: 'serverrom', to: 'serverrom', at: 'entry' });
    m.building(13, 64, 5, 3, 'Kjernen', { key: 'kjerne', to: 'kjerne', at: 'entry', cond: has('league_cleared'), locked: 'Abakulene: «Kjernen er et separat serverprosjekt. Kom tilbake etter ligaen.»' });
    m.fill(10, 64, 2, 2, '~');                                                    // lysfontene midt i byen
    m.fill(4, 69, 9, 4, ';'); m.zone(4, 69, 9, 4, 'abakus');                      // kabelhagen
    m.fill(14, 68, 4, 3, 'B'); m.facade(14, 68, 4, 3, 'buildings/glasstarn.png');   // glasstårn (kontorer)
    m.fill(2, 68, 1, 3, 'B'); m.facade(2, 68, 1, 3, 'buildings/glasstarn.png');
    m.npc(10, 62, { trainer: 'abak_local', dir: 'down', color: '#ef4444' });
    m.npc(17, 68, { talk: 'intern3', dir: 'left', color: '#0f766e' });
    m.npc(12, 66, { talk: ['Utvikler: «Fontena er koblet til serverne. Når den blinker rødt, er det deploy.»'], dir: 'left', walker: 'abakus_04' });
    m.npc(18, 63, { talk: ['Abakule: «Velkommen til Abakus. Wi-Fi-passordet står på veggen. Veggen er digital.»'], dir: 'left', walker: 'abakus_02' });
    for (const [x, y, img] of [[2, 61, 'server_rack'], [2, 63, 'computer'], [12, 60, 'power_box'], [9, 67, 'lamp'], [12, 68, 'lamp'], [2, 67, 'server_rack']]) m.deco(x, y, img);
    m.label(5, 73, 8, 'ABAKUS');

    // ---- Gløshaugen (ytre) ----
    m.fill(46, 56, 20, 18, ':');
    rapidoDoor(m, 47, 57, 'glos'); kioskDoor(m, 47, 66, 'glos');
    m.fill(52, 57, 12, 6, 'B'); m.label(52, 57, 12, 'HOVEDBYGNINGEN', '#fde68a');
    m.set(58, 62, ':'); m.warp(58, 62, { door: true, event: 'hovedbygning_stengt' });
    m.sign(54, 65, 'GLØSHAUGEN. Siving-ligaen avholdes i Hovedbygningen under Bedriftsdagen. Inngang for kvalifiserte via Stripa.');
    m.fill(58, 69, 1, 4, '_');
    m.warp(58, 72, { to: 'stripa', at: 'entry', cond: S => game.save.medals.length >= 8 && S.flag('dragvoll_cleared'),
      locked: 'Vakten ved Stripa: «Bare studenter med åtte linjemedaljer som har stanset Team Dragvoll, slipper inn.»' });
    m.anchor('stripa', 58, 71); m.label(55, 73, 7, 'STRIPA →');
    m.npc(62, 68, { talk: 'glos_info', dir: 'left', color: '#78716c' });

    // ---- Dragvoll ----
    m.fill(92, 56, 30, 40, 'x');
    m.fill(94, 61, 10, 8, 'm'); m.fill(108, 62, 11, 8, 'm'); m.fill(96, 80, 8, 6, 'm');
    m.zone(92, 56, 30, 40, 'dragvoll_ytre');
    rapidoDoor(m, 94, 57, 'dragvoll');
    m.label(100, 58, 8, 'DRAGVOLL', '#c4b5fd');
    m.building(104, 72, 10, 6, 'Biblioteket', { key: 'base', to: 'base1', at: 'entry', cond: () => game.save.medals.length >= 8 && game.save.flags.ab_quest_done,
      locked: 'En bibliotekar: «Kjelleren er stengt. Noen sier det foregår noe merkelig der nede... men du trenger åtte medaljer for å få komme inn.»' });
    m.set(109, 78, 'X');
    m.building(95, 88, 6, 4, 'Det gamle biblioteket', { key: 'bibkrypt', to: 'bibkrypt', at: 'entry', cond: has('league_cleared'), locked: 'Det gamle biblioteket er stengt for oppussing. Kom tilbake etter ligaen.' });
    m.npc(100, 66, { trainer: 'drag_protest', dir: 'right', color: '#7e22ce' });
    m.npc(114, 70, { trainer: 'drag_debate', dir: 'down', color: '#581c87' });
    m.npc(106, 84, { trainer: 'drag_phil', dir: 'left', color: '#3b0764' });
    m.npc(112, 60, { talk: 'dragvoll_hjelper', dir: 'down', color: '#a78bfa' });
    m.npc(118, 88, { trainer: 'dragvoll_retur1', dir: 'left', color: '#4c0519', cond: has('league_cleared') });
    // Veien fra Moholt: Team Dragvoll har stengt den med en digital bom. Først med Overstyring (etter Abakus) kommer man inn.
    for (let x = 100; x <= 103; x++) m.set(x, 55, 'X');
    m.sign(99, 51, 'DRAGVOLL ↓  Team Dragvoll har stengt veien med en digital bom. Bare et Data-monster med Overstyring kan åpne den. (Den siste prøven er i Abakus.)');

    // ---- Sluppen (bare med buss etter ligaen) ----
    m.fill(2, 78, 18, 18, ':');
    m.fill(5, 80, 12, 7, 'B'); m.label(5, 80, 12, 'EKSAMENSHUSET', '#94a3b8');
    m.sign(11, 89, 'SLUPPEN. Eksamenshuset er stengt. Ingen eksamen er meldt opp... ennå.');
    m.anchor('sluppen', 11, 90);
  },
});

// Bussholdeplasser (ved hver RAPIDO). Kun steder spilleren har besøkt.
const BUS_STOPS = {
  mannhullet: { name: 'Mannhullet (Tyholt)', map: OW, at: 'rapido_mannhullet' },
  solsiden: { name: 'Solsiden', map: OW, at: 'rapido_solsiden' },
  stolavs: { name: 'St. Olavs / Øya', map: OW, at: 'rapido_stolavs' },
  samfundet: { name: 'Studentersamfundet', map: OW, at: 'rapido_samfundet' },
  hc: { name: 'HC', map: OW, at: 'rapido_hc' },
  moholt: { name: 'Moholt', map: OW, at: 'rapido_moholt' },
  smorekoppen: { name: 'Smørekoppen', map: OW, at: 'rapido_smorekoppen' },
  omega: { name: 'Omega', map: OW, at: 'rapido_omega' },
  berg: { name: 'Berg', map: OW, at: 'rapido_berg' },
  aarhonen: { name: 'Aarhønen', map: OW, at: 'rapido_aarhonen' },
  nabla: { name: 'Nabla', map: OW, at: 'rapido_nabla' },
  abakus: { name: 'Abakus', map: OW, at: 'rapido_abakus' },
  glos: { name: 'Gløshaugen', map: OW, at: 'rapido_glos' },
  dragvoll: { name: 'Dragvoll', map: OW, at: 'rapido_dragvoll' },
  sluppen: { name: 'Sluppen', map: 'sluppen', at: 'entry', cond: s => s.flags.sluppen_unlocked },
};
// Hvilket område (region) et punkt i Trondheim hører til – brukes for bussen («besøkt»).
const OW_REGIONS = [
  ['mannhullet', 66, 11, 22, 18], ['solsiden', 46, 11, 16, 18], ['stolavs', 2, 34, 16, 18], ['samfundet', 22, 34, 20, 18],
  ['hc', 66, 33, 20, 19], ['moholt', 92, 34, 22, 18], ['smorekoppen', 70, 56, 18, 18], ['omega', 70, 78, 18, 18],
  ['berg', 46, 78, 20, 18], ['aarhonen', 24, 78, 18, 18], ['nabla', 24, 56, 18, 18], ['abakus', 2, 56, 18, 18],
  ['glos', 46, 56, 20, 18], ['dragvoll', 92, 56, 30, 40],
  ['nidaros', 22, 11, 20, 18], ['laven', 2, 11, 16, 17], ['sluppen', 2, 78, 16, 18], ['tyholt', 92, 11, 22, 18],
  ['bakklandet', 46, 33, 16, 19],
];

// =====================================================================
// INTERIØRER
// =====================================================================

// ---- Prolog ----
interior('hybel', 'Studenthybelen', 'mannhullet', [
  '#########',
  '#kk..b..#',
  '#.......#',
  '#..c....#',
  '#.......#',
  '####D####',
], m => ({
  k: (x, y) => { if (x === 1) m.thing(x, y, { talk: 'hybel_pc', color: '#1e3a8a', glyph: '▣' }); return 'k'; },
  b: (x, y) => { m.thing(x, y, { talk: 'hybel_seng', color: '#7c3aed', glyph: '≡' }); },
  c: (x, y) => { m.thing(x, y, { talk: 'hybel_kalender', color: '#fbbf24', glyph: '▦' }); },
}), { exit: 'hybel', onEnter: null });

interior('mts', 'Marinteknisk senter', 'mannhullet', [
  '###############',
  '#~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~#',
  '#=============#',
  '#.....P.......#',
  '#.k.k.....k.k.#',
  '#.............#',
  '#######D#######',
], m => ({
  P: (x, y) => { m.npc(x, y, { talk: 'professor', dir: 'down', color: '#f8fafc' }); },
  '~': 'w',
}), { exit: 'mts', build: m => { m.event(7, 5, { id: 'havbasseng_hendelse', once: true }); m.event(6, 5, { id: 'havbasseng_hendelse', once: true }); m.event(8, 5, { id: 'havbasseng_hendelse', once: true }); } });

// ---- Mannhullet ----
interior('skipslogen', 'Skipslogen', 'mannhullet', [
  // V8 D: Skipslogen er også klubbhuset til undergruppene i Mannhullet (Tåkeluren, Marine Pinnar, Sekstanten, MIT, lauget).
  '###################',
  '#k.k.k.k..#.......#',
  '#.........#.......#',
  '#..S...N..........#',
  '#.................#',
  '#.........#.......#',
  '#.........#.......#',
  '#.........#.......#',
  '#########D#########',
], m => ({
  S: (x, y) => { m.npc(x, y, { talk: 'skipslogen_frivillig', dir: 'down', color: '#1d4ed8' }); },
  N: (x, y) => { m.npc(x, y, { trainer: 'man_stability', dir: 'left', color: '#1e3a8a' }); },
}), { exit: 'skipslogen' });

interior('bathus', 'Båthuset', 'mannhullet', [
  '############',
  '#~~~~~~~~~~#',
  '#~~====~~~~#',
  '#..........#',
  '#.k......Q.#',
  '#....T.....#',
  '######D#####',
], m => ({
  '~': 'w',
  Q: (x, y) => { m.npc(x, y, { trainer: 'agent_man', dir: 'left', color: '#312e81', cond: S => !S.flag('beaten_agent_man') }); },
  // Modellen står på et stativ og forsvinner fra rommet når du har tatt den med deg
  T: (x, y) => { m.thing(x, y, { talk: 'modellskip', img: 'modellskip', cond: S => !S.flag('ship_found') }); },
}), { exit: 'bathus' });

// Hav-prøven: sluser. Spaken ved hver sluse tømmer den (vannet blir gangbart), men fyller den neste.
interior('havbasseng', 'Havbassenget', 'mannhullet', [
  // Hav-prøven: tre sluser i serie mellom hallen og prøvelederen. Slusene har ulik størrelse (3, 2 og 4 enheter) og starter
  // med 3, 2 og 1 enhet vann. Spak n slipper så mye vann fra sluse n videre til neste som det er plass til (sluse 3 renner
  // ut i fjorden). En port åpner seg bare når slusa er helt tom, så rekkefølgen må planlegges. Logikk: js/data/gym-puzzles.js.
  '###############',
  '#.....#.#.#..B#',
  '#.....1.2.3...#',
  '#.....#.#.#...#',
  '#a.b.c#.#.#...#',
  '#.....#.#.#...#',
  '#.H..R#.#.#...#',
  '###D###########',
], m => ({
  a: (x, y) => { m.thing(x, y, { talk: 'basseng_spak', n: 1, gymLever: 'basseng', glyph: '1' }); },
  b: (x, y) => { m.thing(x, y, { talk: 'basseng_spak', n: 2, gymLever: 'basseng', glyph: '2' }); },
  c: (x, y) => { m.thing(x, y, { talk: 'basseng_spak', n: 3, gymLever: 'basseng', glyph: '3' }); },
  R: (x, y) => { m.thing(x, y, { talk: 'basseng_fyll', color: '#0e7490', glyph: '↺' }); },
  H: (x, y) => { m.sign(x, y, 'Hav-prøven: Tøm slusene så modellskipet kommer fram. Hver spak slipper vann videre til neste sluse, men bare så mye som det er plass til der. Sluse 3 renner ut i fjorden. Hjulet fyller alt på nytt.'); },
  1: (x, y) => { m.gate(x, y, { lock: 1, open: S => S.lvl(1) === 0, text: 'Sluse 1 har fortsatt vann i seg.' }); },
  2: (x, y) => { m.gate(x, y, { lock: 2, open: S => S.lvl(2) === 0, text: 'Sluse 2 har fortsatt vann i seg.' }); },
  3: (x, y) => { m.gate(x, y, { lock: 3, open: S => S.lvl(3) === 0, text: 'Sluse 3 har fortsatt vann i seg.' }); },
  B: (x, y) => { m.npc(x, y, { trainer: 'gym1', dir: 'left', color: '#0ea5e9' }); },
}), { exit: 'havbasseng' });

// ---- Tyholttårnet ----
interior('tarnet', 'Tyholttårnet', 'mannhullet', [
  '###########',
  '#,,,,,,,,,#',
  '#,,.....,,#',
  '#,,..M..,,#',
  '#,,.....,,#',
  '#,,,,,,,,,#',
  '#####D#####',
], m => ({
  M: (x, y) => { m.set(x, y - 1, 'f'); m.warp(x, y - 1, { to: 'tarnet_topp', at: 'entry', cond: () => WORLD_STATE.abilities.has('induksjon'), locked: 'Heisen er strømløs. Med Induksjon kunne du startet den.' }); return 'M'; },
}), { exit: 'tarnet', zone: 'tarnet_nedre', zoneTilesOnly: true });
interior('tarnet_topp', 'Toppen av Tyholttårnet', 'mannhullet', [
  '#############',
  '#..T........#',
  '#vvvvvpvvvvv#',
  '#vvvvvpvvvvv#',
  '#,,,,,.,,,,,#',
  '#,,,,,.,,,i,#',
  '######D######',
], m => ({
  T: (x, y) => { m.npc(x, y, { trainer: 'tarn_topp', dir: 'down', color: '#0ea5e9' }); },
  i: (x, y) => { m.item(x, y, { item: 'mineral', flag: 'min_tarn' }); },
  D: (x, y) => { m.warp(x, y, { to: 'tarnet', at: 'lift' }); m.anchor('entry', x, y - 1); },
}), { zone: 'tarnet_ovre', zoneTilesOnly: true, build: m => {} });
// heisankeret nede
MAP_DEFS.tarnet.build = (orig => m => { orig(m); m.anchor('lift', 5, 4); })(MAP_DEFS.tarnet.build);

// ---- Låven, dykking og Havkolossen ----
interior('laven', 'Låven', 'mannhullet', [
  '############',
  '#k.k.k..k..#',
  '#..........#',
  '#.A....B...#',
  '#..I.......#',
  '#####D######',
], m => ({
  A: (x, y) => { m.npc(x, y, { trainer: 'laven_dykker1', dir: 'right', color: '#0369a1' }); },
  B: (x, y) => { m.npc(x, y, { trainer: 'laven_dykker2', dir: 'left', color: '#075985' }); },
  I: (x, y) => { m.npc(x, y, { talk: 'laven_leder', dir: 'up', color: '#0c4a6e' }); },
}), { exit: 'laven' });
interior('dykk', 'Under fjorden', 'mannhullet', [
  '################',
  '#**************#',
  '#**##******##**#',
  '#**#M#*****#***#',
  '#**************#',
  '#*****####*****#',
  '#**************#',
  '#######D########',
], m => ({
  M: (x, y) => { m.warp(x, y + 1, { to: 'dypet', at: 'entry', cond: () => WORLD_STATE.abilities.has('induksjon'), locked: 'Bekmørkt. Uten lys (Induksjon) er det for farlig å dykke dypere.' }); return '#'; },
  D: (x, y) => { m.event(x, y, { id: 'dykk_opp' }); m.anchor('entry', x, y - 1); return '*'; },
}), { zone: 'dykk' });
interior('dypet', 'Dypet', 'mannhullet', [
  '##############',
  '#c**********c#',
  '#*****RRR****#',
  '#*****RHR****#',
  '#************#',
  '#******D*****#',
  '##############',
], m => ({
  H: (x, y) => { m.thing(x, y, { talk: 'havkolossen', color: '#0f172a', glyph: '◉' }); return 'c'; },
  D: (x, y) => { m.warp(x, y, { to: 'dykk', at: 'dypet' }); m.anchor('entry', x, y - 1); return '*'; },
}), { zone: 'dypet', build: m => {} });
MAP_DEFS.dykk.build = (orig => m => { orig(m); m.anchor('dypet', 4, 4); })(MAP_DEFS.dykk.build);

// ---- Munkholmen ----
interior('munkholmen', 'Munkholmen', 'trondheim', [
  '################',
  '#cccccccRRccccc#',
  '#ccccccc..cc,,c#',
  '#c,,,ccccccc,,c#',
  '#c,,,cccc,,cccc#',
  '#ccicccc,,ccccc#',
  '#######D########',
], m => ({
  i: (x, y) => { m.item(x, y, { item: 'mineral', flag: 'min_munk' }); return 'c'; },
}), { exit: 'munkholmen', zone: 'munkholmen', build: m => { m.warp(8, 2, { to: 'munkholmen_indre', at: 'entry' }); m.set(8, 2, 'c'); m.warp(9, 2, { to: 'munkholmen_indre', at: 'entry' }); m.set(9, 2, 'c'); m.anchor('indre', 8, 3); } });
interior('munkholmen_indre', 'Festningens indre', 'trondheim', [
  '##############',
  '#cccccBcccccc#',
  '#cccccccccccc#',
  '#cc,,,cc,,,cc#',
  '#cccccDcccccc#',
  '##############',
], m => ({
  B: (x, y) => { m.npc(x, y, { trainer: 'munk_boss', dir: 'down', color: '#57534e' }); return 'c'; },
  D: (x, y) => { m.warp(x, y + 0, { to: 'munkholmen', at: 'indre' }); m.anchor('entry', x, y - 1); return 'c'; },
}), { zone: 'munkholmen_indre' });

// ---- Nidarosdomen: krypt ----
interior('krypt', 'Krypten under domen', 'samfundet', [
  '################',
  '#cccccUcccccccc#',
  '#cc##cUc##ccicc#',
  '#cc##ccc##cccc##',
  '#vvvvppvvvvvvvv#',
  '#cccccccccccccc#',
  '#######D########',
], m => ({
  i: (x, y) => { m.item(x, y, { item: 'mineral', flag: 'min_krypt' }); return 'c'; },
}), { exit: 'krypt', zone: 'krypt', build: m => { m.item(2, 1, { item: 'formelark', qty: 3, flag: 'krypt_tm' }); } });

// ---- Studentersamfundet (hub) ----
interior('samfundet', 'Studentersamfundet', 'samfundet', [
  '##################',
  '#kkk..kkkk..kkkk.#',
  '#.T..P..L..R...U.#',
  '#................#',
  '#..1....2....3...#',
  '#................#',
  '#.B..........V...#',
  '########D#########',
], m => ({
  T: (x, y) => { m.npc(x, y, { talk: 'samf_trade', dir: 'down', color: '#dc2626' }); },
  P: (x, y) => { m.npc(x, y, { talk: 'samf_pvp', dir: 'down', color: '#b91c1c' }); },
  L: (x, y) => { m.thing(x, y, { talk: 'samf_leaderboard', color: '#991b1b', glyph: '★' }); },
  R: (x, y) => { m.npc(x, y, { talk: 'samf_turnering', dir: 'down', color: '#7f1d1d' }); },
  U: (x, y) => { m.npc(x, y, { talk: 'samf_uka', dir: 'down', color: '#f59e0b' }); },
  1: (x, y) => { m.npc(x, y, { talk: 'samf_cup', dir: 'down', color: '#ef4444' }); },
  2: (x, y) => { m.npc(x, y, { talk: 'samf_venner', dir: 'down', color: '#fca5a5' }); },
  3: (x, y) => { m.sign(x, y, 'Utveksling: Ålesund, Gjøvik, Stavanger og Bergen. Avganger kommer i en senere oppdatering.'); },
  B: (x, y) => { m.npc(x, y, { talk: 'samf_buss', dir: 'down', color: '#16a34a' }); },
  V: (x, y) => { m.npc(x, y, { talk: 'samf_vakt', dir: 'down', color: '#475569' }); },
}), { exit: 'samfundet' });

interior('stolavs', 'St. Olavs hospital', 'stolavs', [
  '#############',
  '#k.k.k...k.k#',
  '#...........#',
  '#.L......T..#',
  '#...........#',
  '######D######',
], m => ({
  L: (x, y) => { m.npc(x, y, { talk: 'stolavs_lege', dir: 'down', color: '#f8fafc' }); },
  T: (x, y) => { m.npc(x, y, { trainer: 'oya_turnus', dir: 'left', color: '#e11d48' }); },
}), { exit: 'stolavs' });

// Broderskabet: arkitekturoppgave – aktiver søylene i rekkefølgen fra det gylne snitt (1, 1, 2, 3, 5 → plassene 1–5)
interior('broderskabet', 'Broderskabet', 'samfundet', [
  '#############',
  '#..a..b..c..#',
  '#...........#',
  '#..d..S..e..#',
  '#...........#',
  '#........R..#',
  '######D######',
], m => {
  const node = (n, label) => (x, y) => { m.node(x, y, { group: 'gs', n, label }); };
  return {
    a: node(2, 'Φ3'), b: node(0, 'Φ1'), c: node(4, 'Φ5'), d: node(1, 'Φ2'), e: node(3, 'Φ4'),
    S: (x, y) => { m.sign(x, y, 'Arkitektenes oppgave: Aktiver søylene i stigende rekkefølge etter det gylne snitt (Φ1, Φ2, Φ3 ...).'); },
    R: (x, y) => { m.npc(x, y, { talk: 'broderskabet_leder', dir: 'up', color: '#9333ea' }); },
  };
}, { exit: 'broderskabet' });

// ---- HC ----
// Kjemi-prøven (prosesskontroll): tre ventiler må stå i riktig kombinasjon (hint på tavla).
interior('hc_lab', 'Hovedlaboratoriet', 'hc', [
  // Kjemi-prøven: fire ventiler med regler for rekkefølgen. Lufting (D) før syre (A), base (C) bare når syra står på,
  // og kjølevannet (B) stengt når nøytraliseringen starter. Brytes en regel, går reaktoren i nødstopp og alt stenges.
  '###############',
  '#....#B#......#',
  '#....#g#......#',
  '#.............#',
  '#..0.3.1...2..#',
  '#.............#',
  '#.H...........#',
  '#######D#######',
], m => ({
  0: (x, y) => { m.thing(x, y, { talk: 'hc_ventil', group: 'v0', gymLever: 'hc', label: 'A (syre)', glyph: 'A' }); },
  1: (x, y) => { m.thing(x, y, { talk: 'hc_ventil', group: 'v1', gymLever: 'hc', label: 'B (kjølevann)', glyph: 'B' }); },
  2: (x, y) => { m.thing(x, y, { talk: 'hc_ventil', group: 'v2', gymLever: 'hc', label: 'C (base)', glyph: 'C' }); },
  3: (x, y) => { m.thing(x, y, { talk: 'hc_ventil', group: 'v3', gymLever: 'hc', label: 'D (lufting)', glyph: 'D' }); },
  g: (x, y) => { m.gate(x, y, { lamps: ['v0', 'v1', 'v2', 'v3'], reactor: true, open: S => S.sw('v0') && !S.sw('v1') && S.sw('v2') && S.sw('v3'), text: 'Reaktordøra er låst. Lampene over døra viser hvilke ventiler som står åpne.', color: '#7e22ce' }); },
  H: (x, y) => { m.sign(x, y, 'Prosessinstruks: 1) Lufting (D) må være åpen før syre (A). 2) Base (C) tilsettes bare i syre. 3) Kjølevann (B) skal være stengt når nøytraliseringen starter. Feil gir nødstopp.'); },
  B: (x, y) => { m.npc(x, y, { trainer: 'gym2', dir: 'down', color: '#7e22ce' }); },
}), { exit: 'hc_lab' });
interior('hc_kjeller', 'Kjelleren i Kjemiblokka', 'hc', [
  '##############',
  '#k.k..A..k.k.#',
  '#............#',
  '#..k.....B...#',
  '#............#',
  '#....T.......#',
  '######D#######',
], m => ({
  A: (x, y) => { m.npc(x, y, { trainer: 'agent_hc1', dir: 'down', color: '#312e81' }); },
  B: (x, y) => { m.npc(x, y, { trainer: 'agent_hc2', dir: 'left', color: '#312e81' }); },
  T: (x, y) => { m.thing(x, y, { talk: 'hc_forsterker', color: '#a855f7', glyph: '⚗' }); },
}), { exit: 'hc_kjeller' });
interior('fossillab', 'Fossillaben', 'hc', [
  '###########',
  '#k.k.k.k..#',
  '#.F.....G.#',
  '#.........#',
  '#####D#####',
], m => ({
  F: (x, y) => { m.npc(x, y, { talk: 'fossilforsker', dir: 'down', color: '#d6a16b' }); },
  G: (x, y) => { m.npc(x, y, { talk: 'chemie_gp', dir: 'down', color: '#a855f7' }); },
}), { exit: 'fossillab' });

// ---- Smørekoppen ----
interior('verksted', 'Verkstedhallen', 'smorekoppen', [
  '################',
  '#kk.r....#ggg..#',
  '#........#.T...#',
  '#..R.......L...#',
  '#............A.#',
  '#,,,,,,..,,,,,,#',
  '#,,,,,,..,,,,i,#',
  '#######D########',
], m => ({
  r: (x, y) => { m.item(x, y, { item: 'reservedel', flag: 'sm_del1' }); },
  i: (x, y) => { m.item(x, y, { item: 'reservedel', flag: 'sm_del2' }); return ','; },
  R: (x, y) => { m.thing(x, y, { talk: 'regulator', color: '#334155', glyph: '⚙' }); },
  A: (x, y) => { m.npc(x, y, { trainer: 'sm_machine', dir: 'left', color: '#64748b', sight: false }); },
  L: (x, y) => { m.gate(x, y, { open: S => S.flag('sm_regulator'), text: 'Det låste tegnerommet. Skiltet sier «Konstruksjon – kun ansatte».', color: '#334155' }); },
  g: '#',
  T: (x, y) => { m.thing(x, y, { talk: 'tegninger', color: '#e2e8f0', glyph: '▤' }); },
}), { exit: 'verksted', zone: 'smorekoppen', zoneTilesOnly: true });
// Stål-prøven: sett inn tre tannhjul i drivverket
interior('smor_gym', 'Maskinhallen', 'smorekoppen', [
  // Stål-prøven: et drivverk med tre aksler. Fire tannhjul (12, 24, 36 og 48 tenner) ligger i hallen. Utgående aksel skal gå
  // fire ganger saktere enn motoren, så utvekslingen (siste / første) må bli 4:1. Det midterste hjulet endrer ikke utvekslingen.
  '###############',
  '#.....#B#.....#',
  '#.....#g#.....#',
  '#.t...123...t.#',
  '#.............#',
  '#.S.t.....t...#',
  '#######D#######',
], m => {
  let n = 0;
  const teeth = [36, 12, 48, 24];
  return {
    t: (x, y) => { m.thing(x, y, { talk: 'smor_hjul', teeth: teeth[n++], gearPickup: true }); },
    1: (x, y) => { m.thing(x, y, { talk: 'smor_aksel', axle: 0, gearSlot: true }); return 'f'; },
    2: (x, y) => { m.thing(x, y, { talk: 'smor_aksel', axle: 1, gearSlot: true }); return 'f'; },
    3: (x, y) => { m.thing(x, y, { talk: 'smor_aksel', axle: 2, gearSlot: true }); return 'f'; },
    g: (x, y) => { m.gate(x, y, { open: S => S.gearsOk(), text: 'Porten drives av drivverket. Utgående aksel må gå fire ganger saktere enn motoren.', color: '#475569' }); },
    S: (x, y) => { m.sign(x, y, 'Stål-prøven: Motoren driver aksel 1, porten henger på aksel 3. Porten må gå fire ganger saktere enn motoren. Finn tannhjulene i hallen.'); },
    B: (x, y) => { m.npc(x, y, { trainer: 'gym3', dir: 'down', color: '#475569' }); },
  };
}, { exit: 'smor_gym' });

// ---- Omega ----
// Strøm-prøven: lampe 1 = A OG B (serie), lampe 2 = C ELLER D (parallell). E er en kortslutning som må være av.
interior('omega_gym', 'Gamle Elektro', 'omega', [
  // Strøm-prøven: strømskinner. Går du inn på en skinne, blir du ført med i pilens retning til skinna tar slutt eller
  // noe står i veien. Bryter A snur alle skinnene i krets A (^ v < >), bryter B alle i krets B (n u { }).
  // Kartet er laget med en løser: minst 19 handlinger, og begge bryterne må brukes.
  '###############',
  '#H....#K#.....#',
  '#..v<^<.>..>.^#',
  '#v##}{v>n>.^}}#',
  '#..u.uu.<^}n}n#',
  '#<^^>}.{><n#}^#',
  '#.a.........b.#',
  '#######D#######',
], m => {
  const belt = (group, dir) => (x, y) => { m.objects[x + ',' + y] = { x, y, type: 'belt', group, dir }; return 'f'; };
  return {
    '^': belt('A', 'up'), v: belt('A', 'down'), '<': belt('A', 'left'), '>': belt('A', 'right'),
    n: belt('B', 'up'), u: belt('B', 'down'), '{': belt('B', 'left'), '}': belt('B', 'right'),
    a: (x, y) => { m.thing(x, y, { talk: 'omega_krets', group: 'A', gymLever: 'omega', glyph: 'A' }); },
    b: (x, y) => { m.thing(x, y, { talk: 'omega_krets', group: 'B', gymLever: 'omega', glyph: 'B' }); },
    H: (x, y) => { m.sign(x, y, 'Strøm-prøven: Strømskinnene fører deg med seg. Bryter A snur skinnene i krets A, bryter B dem i krets B. Finn veien til Kraftmesteren.'); },
    K: (x, y) => { m.npc(x, y, { trainer: 'gym4', dir: 'down', sight: false, color: '#ca8a04' }); },
  };
}, { exit: 'omega_gym' });

// ---- Berg: gruva (oppdrag) ----
interior('gruve1', 'Gruva – nivå 1', 'berg', [
  '################',
  '#cccccc#ccccccc#',
  '#cA,,cc#cc,,,cc#',
  '#cc,,cccccc,,cc#',
  '#cccccc#ccccc>c#',
  '#ccciccccccB,cc#',
  '#######D########',
], m => ({
  A: (x, y) => { m.npc(x, y, { trainer: 'agent_berg1', dir: 'down', color: '#312e81' }); return 'c'; },
  B: (x, y) => { m.npc(x, y, { talk: 'savnet1', dir: 'up', color: '#92400e' }); return 'c'; },
  i: (x, y) => { m.item(x, y, { item: 'ammonitt', flag: 'fossil1' }); return 'c'; },
  '>': (x, y) => { m.warp(x, y, { to: 'gruve2', at: 'entry' }); m.anchor('ned', x - 1, y); return 'c'; },
}), { exit: 'gruve', zone: 'berg', zoneTilesOnly: true });
interior('gruve2', 'Gruva – nivå 2', 'berg', [
  '################',
  '#<cccccc#cccccc#',
  '#cc,,,cccc,,Acc#',
  '#cc,,,cc#cccccc#',
  '#ccccccc#cc,,,c#',
  '#cBccicc#ccc>cc#',
  '################',
], m => ({
  '<': (x, y) => { m.warp(x, y, { to: 'gruve1', at: 'ned' }); m.anchor('entry', x + 1, y); return 'c'; },
  A: (x, y) => { m.npc(x, y, { trainer: 'agent_berg2', dir: 'left', color: '#312e81' }); return 'c'; },
  B: (x, y) => { m.npc(x, y, { talk: 'savnet2', dir: 'right', color: '#92400e' }); return 'c'; },
  i: (x, y) => { m.item(x, y, { item: 'trilobitt', flag: 'fossil2' }); return 'c'; },
  '>': (x, y) => { m.warp(x, y, { to: 'gruve3', at: 'entry' }); m.anchor('ned', x - 1, y); return 'c'; },
}), { zone: 'berg', zoneTilesOnly: true });
interior('gruve3', 'Utgravingsbasen', 'berg', [
  '################',
  '#<ccccccccccccc#',
  '#ccc,,ccccc,,cc#',
  '#cccccAccccccic#',
  '#ccckkkkkccccRc#',
  '#cccccBcccccc>c#',
  '################',
], m => ({
  '<': (x, y) => { m.warp(x, y, { to: 'gruve2', at: 'ned' }); m.anchor('entry', x + 1, y); return 'c'; },
  A: (x, y) => { m.npc(x, y, { trainer: 'admin_berg', dir: 'down', color: '#4c1d95' }); return 'c'; },
  B: (x, y) => { m.npc(x, y, { talk: 'savnet3', dir: 'up', color: '#92400e' }); return 'c'; },
  i: (x, y) => { m.item(x, y, { item: 'industri', qty: 2, flag: 'krystall1' }); return 'c'; },
  '>': (x, y) => { m.warp(x, y, { to: 'dypgruve', at: 'entry', cond: has('league_cleared'), locked: 'Et dypt sjakt. Bergmennene sier det er for farlig før du har vunnet ligaen.' }); m.anchor('ned', x - 1, y); return 'c'; },
}), { zone: 'berg', zoneTilesOnly: true });
interior('dypgruve', 'Den dype gruva', 'berg', [
  '##############',
  '#cccccKcccccc#',
  '#cc,,cccc,,cc#',
  '#cccccc<ccccc#',
  '##############',
], m => ({
  K: (x, y) => { m.thing(x, y, { talk: 'bergkongen', color: '#44403c', glyph: '♛' }); return 'c'; },
  '<': (x, y) => { m.warp(x, y, { to: 'gruve3', at: 'ned' }); m.anchor('entry', x, y - 1); return 'c'; },
}), { zone: 'dypgruve', zoneTilesOnly: true });

// Berg-prøven: dytt kassene (malmvogner) inn på sporsløyfene for å åpne porten. Mørkt.
interior('berg_gym', 'Bergbygget', 'berg', [
  // Berg-prøven: tre malmvogner skal dyttes opp på tre sporsløyfer (minst 18 dytt; sjekket med en løser).
  // Spaken ved veggen setter vognene tilbake hvis en havner i et hjørne.
  '###############',
  '#cc#ccc#B#cc#c#',
  '#ccccPc#g#cPcc#',
  '#c#cOcccccOc#c#',
  '#cccc#c#cc#ccc#',
  '#cOcccc#ccccPc#',
  '#ccSccccccccXc#',
  '#######D#######',
], m => ({
  P: (x, y) => { m.plate(x, y, { group: 'malm' }); return 'c'; },
  O: (x, y) => { m.crate(x, y); return 'c'; },
  g: (x, y) => { m.gate(x, y, { open: S => S.platesDone('malm'), text: 'Porten åpnes når alle tre malmvognene står på sporsløyfene.', color: '#57534e' }); return 'c'; },
  S: (x, y) => { m.sign(x, y, 'Berg-prøven: Dytt de tre malmvognene opp på de gule sporsløyfene. Vogner kan bare dyttes. Spaken ved østveggen setter dem tilbake.'); return 'c'; },
  X: (x, y) => { m.thing(x, y, { talk: 'berg_reset', color: '#57534e', glyph: '↺' }); return 'c'; },
  B: (x, y) => { m.npc(x, y, { trainer: 'gym5', dir: 'down', color: '#78350f' }); return 'c'; },
  D: (x, y) => { m.warp(x, y, { to: OW, at: 'berg_gym' }); m.anchor('entry', x, y - 1); return 'c'; },
}), { dark: true });

// ---- Aarhønen ----
// Tre-prøven: hent bjelker og legg dem over gapene for å bygge en bro.
interior('aar_gym', 'Trebyggeriet', 'aarhonen', [
  // Tre-prøven: legg fem limtrebjelker over kløfta, og vend diagonalene så de danner trekanter (/\/\/ eller \/\/\).
  // Lastvogna ved brohodet tester broa; porten på andre siden åpner seg først når testen går gjennom.
  '###############',
  '#j..jvvvvv..B.#',
  '#.jT.vvvvv....#',
  '#.j..12345g...#',
  '#j...vvvvv....#',
  '#..S.vvvvv....#',
  '##D############',
], m => {
  let n = 0;
  const gap = (x, y) => { m.slot(x, y, { item: 'bjelke', group: 'bro', truss: true, hint: 'Et gap i broen. Her trengs en limtrebjelke.', done: 'Bjelken ligger på plass. Trykk på den igjen for å vende diagonalen.' }); return 'f'; };
  return {
    j: (x, y) => { m.item(x, y, { item: 'bjelke', flag: 'gymbjelke_' + (n++) }); },
    1: gap, 2: gap, 3: gap, 4: gap, 5: gap,
    T: (x, y) => { m.thing(x, y, { talk: 'aar_lasttest', color: '#a16207', glyph: '⛟' }); },
    g: (x, y) => { m.gate(x, y, { open: S => S.trussOk(), text: 'Bommen åpnes når lastvogna har kjørt trygt over broa.', color: '#65a30d' }); },
    S: (x, y) => { m.sign(x, y, 'Tre-prøven: Legg fem bjelker over kløfta. Vend diagonalene så de danner trekanter, og kjør lastvogna over for å teste broa.'); },
    B: (x, y) => { m.npc(x, y, { trainer: 'gym6', dir: 'down', color: '#16a34a' }); },
  };
}, { exit: 'aar_gym' });

// ---- Nabla ----
// Fysikk-prøven (det teoretiske problemet): portaler og en tyngdekraftsspak som snur hvilke vegger som er «gulv».
interior('nabla_gym', 'Realfagbygget', 'nabla', [
  // Fysikk-prøven: tyngdekraften styres av spakene (L og M). Vegg b er gulv ved normal tyngde, vegg c ved snudd tyngde,
  // kraftfeltet h slipper deg bare gjennom ved normal tyngde. Portalen (a ↔ f) får bare strøm når tyngden er snudd.
  // Løsningen krever to vendinger (sjekket med en løser i testene); uten spakene kommer du ikke fram.
  '#################',
  '#...#....#...#B.#',
  '#.a.#....#.f.#..#',
  '#...b....c...h..#',
  '#.L.#....#.M.#..#',
  '#...#....#...#..#',
  '#.S.#....#...#..#',
  '########D########',
], m => ({
  a: (x, y) => { m.portal(x, y, { pair: 'A', powered: S => S.sw('grav') }); }, f: (x, y) => { m.portal(x, y, { pair: 'A', powered: S => S.sw('grav') }); },
  L: (x, y) => { m.thing(x, y, { talk: 'nabla_grav', gymLever: 'nabla', toggle: 'grav', glyph: 'g' }); },
  M: (x, y) => { m.thing(x, y, { talk: 'nabla_grav', gymLever: 'nabla', toggle: 'grav', glyph: 'g' }); },
  b: (x, y) => { m.gate(x, y, { field: 'N', open: S => !S.sw('grav'), text: 'En vegg som bare er gulv når tyngdekraften er normal.', color: '#9d174d' }); },
  c: (x, y) => { m.gate(x, y, { field: 'F', open: S => S.sw('grav'), text: 'En vegg som bare er gulv når tyngdekraften er snudd.', color: '#9d174d' }); },
  h: (x, y) => { m.gate(x, y, { field: 'N', open: S => !S.sw('grav'), text: 'Kraftfeltet slipper deg bare gjennom ved normal tyngde.', color: '#9d174d' }); },
  S: (x, y) => { m.sign(x, y, 'Fysikk-prøven: Spakene snur tyngdekraften i hele rommet. Noen vegger er gulv bare i én retning, og portalen får strøm bare når tyngden er snudd.'); },
  B: (x, y) => { m.npc(x, y, { trainer: 'gym7', dir: 'down', color: '#ec4899' }); },
}), { exit: 'nabla_gym' });
interior('akselerator', 'Partikkelakseleratoren', 'nabla', [
  '##############',
  '#vvvvvvvvvvvv#',
  '#vpppppppppSv#',
  '#vpvvvvvvvvpv#',
  '#,pppppppppp,#',
  '#,,,,,,D,,,,,#',
  '##############',
], m => ({
  S: (x, y) => { m.thing(x, y, { talk: 'singulariteten', color: '#111827', glyph: '●' }); return 'p'; },
}), { exit: 'akselerator', zone: 'akselerator', zoneTilesOnly: true });

// ---- Abakus ----
interior('serverrom', 'Serverrommet', 'abakus', [
  '################',
  '#kkkk.kkkk.kkkk#',
  '#..............#',
  '#.A...1...2..B.#',
  '#..............#',
  '#kkkk.kkkk.3kkk#',
  '#.......S......#',
  '#######D########',
], m => ({
  A: (x, y) => { m.npc(x, y, { trainer: 'agent_ab', dir: 'right', color: '#312e81' }); },
  B: (x, y) => { m.npc(x, y, { trainer: 'agent_ab2', dir: 'left', color: '#312e81' }); },
  1: (x, y) => { m.node(x, y, { group: 'srv', n: 0, label: 'DB' }); },
  2: (x, y) => { m.node(x, y, { group: 'srv', n: 1, label: 'API' }); },
  3: (x, y) => { m.node(x, y, { group: 'srv', n: 2, label: 'WEB' }); return 'k'; },
  S: (x, y) => { m.thing(x, y, { talk: 'serverlogg', color: '#0e7490', glyph: '▤' }); },
}), { exit: 'serverrom' });
// Data-prøven (debugging): start tjenestene i riktig avhengighetsrekkefølge (hint på skjermen)
interior('abakus_gym', 'Datasalen', 'abakus', [
  // Data-prøven: pakkeflyt. Gulvet i serverhallen er glatt som en datapakke på nettet: du glir til du treffer en ruter (k)
  // eller en vegg. Ruten til Algoritmemesteren krever 14 trekk (laget med en løser). Feil vei? Gå tilbake til startflisene.
  '###############',
  '#kiiii#B#iiiii#',
  '#iiiiiiiiiiiki#',
  '#iiiiiiiikikii#',
  '#iikiikiiiiiik#',
  '#iiiikikiikiii#',
  '#iiiiiS..kiiii#',
  '#######D#######',
], m => ({
  i: (x, y) => { m.objects[x + ',' + y] = { x, y, type: 'ice' }; return 'f'; },
  k: (x, y) => { m.thing(x, y, { talk: 'abakus_ruter', router: true }); return 'f'; },
  S: (x, y) => { m.thing(x, y, { talk: 'debug_hint', color: '#0e7490', glyph: '▤' }); },
  B: (x, y) => { m.npc(x, y, { trainer: 'gym8', dir: 'down', sight: false, color: '#0ea5e9' }); },
}), { exit: 'abakus_gym' });
interior('kjerne', 'Kjernen', 'abakus', [
  '############',
  '#kkkkKkkkkk#',
  '#..........#',
  '#,,,,..,,,,#',
  '#####D######',
], m => ({
  K: (x, y) => { m.thing(x, y, { talk: 'kjerne0', color: '#0ea5e9', glyph: '◆' }); },
}), { exit: 'kjerne', zone: 'kjerne', zoneTilesOnly: true });

// ---- Moholt ----
interior('ntnui', 'NTNUI-hallen', 'moholt', [
  '##############',
  '#.....4......#',
  '#............#',
  '#..1.....3...#',
  '#.....2......#',
  '#............#',
  '######D#######',
], m => ({
  1: (x, y) => { m.npc(x, y, { trainer: 'ntnui1', dir: 'down', sight: false, color: '#16a34a' }); },
  2: (x, y) => { m.npc(x, y, { trainer: 'ntnui2', dir: 'down', sight: false, color: '#0ea5e9', cond: has('beaten_ntnui1') }); },
  3: (x, y) => { m.npc(x, y, { trainer: 'ntnui3', dir: 'down', sight: false, color: '#a16207', cond: has('beaten_ntnui2') }); },
  4: (x, y) => { m.npc(x, y, { trainer: 'ntnui4', dir: 'down', sight: false, color: '#dc2626', cond: has('beaten_ntnui3') }); },
}), { exit: 'ntnui' });
interior('moholt_hybel', 'Hybelblokka på Moholt', 'moholt', [
  '###########',
  '#k.k...k.k#',
  '#..H....R.#',
  '#.........#',
  '#####D#####',
], m => ({
  H: (x, y) => { m.npc(x, y, { talk: 'moholt_hybelnabo', dir: 'down', color: '#78716c' }); },
  R: (x, y) => { m.npc(x, y, { talk: 'rival_moholt', dir: 'left', color: '#dc2626' }); },
}), { exit: 'moholt_hybel' });

// ---- Dragvolls hovedbase ----
interior('base1', 'Biblioteket – inngang', 'dragvoll', [
  '################',
  '#kk.kk.kk.kk.>.#',
  '#..............#',
  '#.A......k..B..#',
  '#..............#',
  '#mmmmm....mmmmm#',
  '#######D########',
], m => ({
  A: (x, y) => { m.npc(x, y, { trainer: 'base_agent', dir: 'right', color: '#312e81' }); },
  B: (x, y) => { m.npc(x, y, { talk: 'base_hjelper', dir: 'left', color: '#a78bfa' }); },
  '>': (x, y) => { m.warp(x, y, { to: 'base2', at: 'entry' }); m.anchor('ned', x, y + 1); },
}), { exit: 'base', zone: 'base', zoneTilesOnly: true, dark: true });
interior('base2', 'Kjelleren', 'dragvoll', [
  '################',
  '#<..#.....#....#',
  '#...#..A..#..M>#',
  '#...O.....O....#',
  '#...#.....#....#',
  '#mmm#mmmmm#mmmm#',
  '################',
], m => ({
  '<': (x, y) => { m.warp(x, y, { to: 'base1', at: 'ned' }); m.anchor('entry', x + 1, y); },
  A: (x, y) => { m.npc(x, y, { trainer: 'base_phil', dir: 'down', color: '#581c87' }); },
  '>': (x, y) => { m.warp(x, y, { to: 'base3', at: 'entry' }); m.anchor('ned', x, y + 1); },
}), { zone: 'base', zoneTilesOnly: true, dark: true });
interior('base3', 'Laboratoriet', 'dragvoll', [
  '################',
  '#<....#E#......#',
  '#.....#.#..A...#',
  '#..k..#U#......#',
  '#.....#.#..k...#',
  '#.....R....T..>#',
  '################',
], m => ({
  '<': (x, y) => { m.warp(x, y, { to: 'base2', at: 'ned' }); m.anchor('entry', x + 1, y); },
  A: (x, y) => { m.npc(x, y, { trainer: 'base_lab', dir: 'down', color: '#3b0764' }); },
  T: (x, y) => { m.thing(x, y, { talk: 'base_energikilde', color: '#facc15', glyph: '✦' }); },
  '>': (x, y) => { m.warp(x, y, { to: 'base4', at: 'entry' }); m.anchor('ned', x - 1, y); },
}), { zone: 'base', zoneTilesOnly: true, dark: true });
interior('base4', 'Serverrommet', 'dragvoll', [
  '################',
  '#<..kk..kk..kk.#',
  '#..............#',
  '#..B......A....#',
  '#..............#',
  '#kkkk.kkkk.X..>#',
  '################',
], m => ({
  '<': (x, y) => { m.warp(x, y, { to: 'base3', at: 'ned' }); m.anchor('entry', x + 1, y); },
  A: (x, y) => { m.npc(x, y, { trainer: 'admin_base', dir: 'down', color: '#4c1d95' }); },
  B: (x, y) => { m.npc(x, y, { trainer: 'base_master', dir: 'right', color: '#312e81' }); },
  '>': (x, y) => { m.warp(x, y, { to: 'base5', at: 'entry', cond: S => S.flag('beaten_admin_base'), locked: 'Administratoren sperrer veien til kontrollrommet.' }); m.anchor('ned', x - 1, y); },
}), { dark: true });
interior('base5', 'Kontrollrommet', 'dragvoll', [
  '##############',
  '#kk..EXM..kkk#',
  '#.....L......#',
  '#............#',
  '#<...........#',
  '##############',
], m => ({
  '<': (x, y) => { m.warp(x, y, { to: 'base4', at: 'ned' }); m.anchor('entry', x + 1, y); },
  E: 'k', X: 'k', M: 'k',
  L: (x, y) => { m.npc(x, y, { talk: 'leder', dir: 'down', color: '#1e1b4b', cond: S => !S.flag('dragvoll_cleared') }); m.sign(x, y + 2, 'Exmatrikulatoren er slått av. Kontrollrommet er tomt.'); },
}), { dark: true });
interior('bibkrypt', 'Under det gamle biblioteket', 'dragvoll', [
  '##############',
  '#mmmmmEmmmmmm#',
  '#mmm,,,,,,mmm#',
  '#xxxxxxxxxxxx#',
  '######D#######',
], m => ({
  E: (x, y) => { m.thing(x, y, { talk: 'eksistensia', color: '#1e1b4b', glyph: '◐' }); return 'm'; },
}), { exit: 'bibkrypt', zone: 'base', zoneTilesOnly: true, dark: true });

// ---- Stripa (Victory Road): rett strekning med stands og trenere, ender i Hovedbygningen ----
defineMap('stripa', {
  name: 'Stripa', w: 64, h: 8, base: 'T', region: 'glos', noWild: true,
  build(m) {
    m.fill(0, 2, 64, 4, '_');
    m.warp(0, 3, { to: OW, at: 'stripa' }); m.warp(0, 4, { to: OW, at: 'stripa' }); m.anchor('entry', 1, 3);
    const stands = [['str_merch', 'Merch'], ['str_project', 'Prosjekt'], ['str_bedpres', 'Bedpres'], ['str_sommer', 'Sommerjobb'],
      ['str_nito', 'NITO'], ['str_tekna', 'Tekna'], ['str_offshore', 'Offshore'], ['str_consult', 'Konsulent'], ['str_med', 'Øya'], ['str_dnv', 'DNV']];
    stands.forEach(([tr, text], i) => {
      const x = 4 + i * 5, top = i % 2 === 0;
      m.fill(x, top ? 1 : 6, 4, 1, 'K'); m.label(x, top ? 1 : 6, 4, text);
      m.npc(x + 2, top ? 2 : 5, { trainer: tr, dir: top ? 'down' : 'up', color: '#be185d' });
    });
    m.building(58, 0, 4, 2, 'RAPIDO', { key: 'rapido_stripa', event: 'rapido' }, '#fecaca');
    m.npc(55, 4, { trainer: 'str_ntnui', dir: 'left', color: '#16a34a' });
    m.npc(59, 4, { trainer: 'rival_stripa', dir: 'left', color: '#dc2626', sight: true });
    const toLeague = { to: 'hovedbygningen', at: 'entry', cond: S => S.flag('beaten_rival_stripa'), locked: 'Rivalen din står i veien: «Ikke så fort! Én kamp til før Hovedbygningen.»' };
    m.warp(63, 3, toLeague); m.warp(63, 4, toLeague);
    m.anchor('slutt', 62, 3);
  },
});

// ---- Hovedbygningen: Siving-ligaen ----
// Rommene åpnes etter hverandre i én kampserie. Taper du, sendes du tilbake til RAPIDO i lobbyen og serien starter på nytt.
interior('hovedbygningen', 'Hovedbygningen', 'glos', [
  '#########################',
  '#....#....#....#....#..H#',
  '#.1..#.2..#.3..#.4..#.R.#',
  '#....#....#....#....#...#',
  '#....a....b....c....d...#',
  '#....#....#....#....#...#',
  '#.Q..#....#....#....#.Z.#',
  '#...W#....#....#....#...#',
  '##D######################',
], m => ({
  1: (x, y) => { m.npc(x, y, { talk: 'liga_e1', dir: 'down', color: '#ec4899' }); },
  2: (x, y) => { m.npc(x, y, { talk: 'liga_e2', dir: 'down', color: '#facc15' }); },
  3: (x, y) => { m.npc(x, y, { talk: 'liga_e3', dir: 'down', color: '#94a3b8' }); },
  4: (x, y) => { m.npc(x, y, { talk: 'liga_e4', dir: 'down', color: '#f97316' }); },
  R: (x, y) => { m.npc(x, y, { talk: 'liga_rektor', dir: 'down', color: '#fde68a' }); },
  H: (x, y) => { m.thing(x, y, { talk: 'hall_of_fame', color: '#c2a14a', glyph: '★' }); },
  Z: (x, y) => { m.npc(x, y, { talk: 'postgame_hoved', dir: 'up', color: '#c2a14a', cond: has('league_cleared') }); },
  Q: (x, y) => { m.building(x, y, 1, 1, '', { key: 'rapido_liga', event: 'rapido' }); m.label(x - 1, y, 3, 'RAPIDO'); },
  W: (x, y) => { m.sign(x, y, 'Siving-ligaen under Bedriftsdagen. Fire eliteprofessorer og Rektor, uten pause mellom rommene. RAPIDO-disken er her i lobbyen.'); },
  a: (x, y) => { m.gate(x, y, { open: S => S.flag('liga_1'), text: 'Matematikkprofessoren må slås først.', color: '#be185d' }); },
  b: (x, y) => { m.gate(x, y, { open: S => S.flag('liga_2'), text: 'Fysikkprofessoren må slås først.', color: '#a16207' }); },
  c: (x, y) => { m.gate(x, y, { open: S => S.flag('liga_3'), text: 'Mekanikkprofessoren må slås først.', color: '#475569' }); },
  d: (x, y) => { m.gate(x, y, { open: S => S.flag('liga_4'), text: 'Termodynamikkprofessoren må slås først.', color: '#c2410c' }); },
  D: (x, y) => { m.warp(x, y, { to: 'stripa', at: 'slutt' }); m.anchor('entry', x, y - 1); },
}));

// ---- Sluppen: Eksamenshuset (skjult endgame) ----
interior('sluppen', 'Eksamenshuset på Sluppen', 'sluppen', [
  '##############################',
  '#..........#....a....#..b....#',
  '#.R..K.....#..p.p.p..#.O.P.O.#',
  '#..........#vvpvvvp..#.......#',
  '#....V.....1..pvpvp..2..P....#',
  '#..........#..p.....A#.....B.#',
  '#####3######################4#',
  '#.......C...#....D......E....#',
  '#..x.y.z....#..q.r.s.t.......#',
  '#...........5..............6.#',
  '#.......S...#.......L...F....#',
  '##############################',
], m => ({
  R: (x, y) => { m.building(x, y, 1, 1, '', { key: 'rapido_sluppen', event: 'rapido' }); m.label(x - 1, y - 1, 3, 'RAPIDO'); },
  K: (x, y) => { m.building(x, y, 1, 1, '', { key: 'kiosk_sluppen', event: 'shop', shop: 'glos' }); m.label(x - 1, y - 1, 3, 'Kiosk'); },
  V: (x, y) => { m.npc(x, y, { trainer: 'sluppen_vakt', dir: 'right', color: '#475569' }); },
  S: (x, y) => { m.npc(x, y, { talk: 'sluppen_ut', dir: 'up', color: '#16a34a' }); },
  // Del A: matematikk – sveveplattformer (Gravitasjon) og mønsteret
  a: (x, y) => { m.sign(x, y, 'Del A: Matematikk. Følg mønsteret over tomrommet. Sveveplattformene krever Gravitasjon.'); },
  A: (x, y) => { m.npc(x, y, { trainer: 'sluppen_math', dir: 'up', color: '#ec4899' }); },
  1: (x, y) => { m.gate(x, y, { open: S => S.flag('beaten_sluppen_vakt'), text: 'Eksamensvakten må sjekke eksamensbeviset ditt først.', color: '#475569' }); },
  // Del B: mekanikk – dytt blokkene på plass
  b: (x, y) => { m.sign(x, y, 'Del B: Mekanikk. Summen av kreftene skal være null: dytt blokkene opp på de gule feltene.'); },
  O: (x, y) => { m.crate(x, y); },
  P: (x, y) => { m.plate(x, y, { group: 'statikk' }); },
  B: (x, y) => { m.npc(x, y, { trainer: 'sluppen_mech', dir: 'left', color: '#94a3b8' }); },
  2: (x, y) => { m.gate(x, y, { open: S => S.flag('beaten_sluppen_math'), text: 'Del A må være besvart først.', color: '#be185d' }); },
  4: (x, y) => { m.gate(x, y, { open: S => S.platesDone('statikk') && S.flag('beaten_sluppen_mech'), text: 'Del B er ikke ferdig. Blokkene må på plass og oppgaven besvares.', color: '#475569' }); },
  // Del C: termo og kjemi – ventilkombinasjon
  C: (x, y) => { m.sign(x, y, 'Del C: Termo og kjemi. Varmeveksleren trenger varm inn (X) og kald inn (Z), men bypass (Y) må være stengt.'); },
  x: (x, y) => { m.lever(x, y, { group: 'tX', text: on => `Ventil X ${on ? 'åpen' : 'lukket'}.` }); },
  y: (x, y) => { m.lever(x, y, { group: 'tY', text: on => `Ventil Y ${on ? 'åpen' : 'lukket'}.` }); },
  z: (x, y) => { m.lever(x, y, { group: 'tZ', text: on => `Ventil Z ${on ? 'åpen' : 'lukket'}.` }); },
  3: (x, y) => { m.gate(x, y, { open: S => S.flag('beaten_sluppen_thermo'), text: '...', color: '#c2410c' }); return '#'; },
  5: (x, y) => { m.gate(x, y, { open: S => S.sw('tX') && !S.sw('tY') && S.sw('tZ') && S.flag('beaten_sluppen_thermo'), text: 'Del C er ikke ferdig. Riktig ventilkombinasjon og besvart oppgave trengs.', color: '#c2410c' }); },
  // Del D: fysikk og elektro – nodene i riktig rekkefølge (spenningskilde → bryter → last → jord)
  D: (x, y) => { m.sign(x, y, 'Del D: Fysikk og elektro. Følg strømmen: kilde, bryter, last, jord.'); },
  q: (x, y) => { m.node(x, y, { group: 'krets', n: 2, label: 'L' }); },
  r: (x, y) => { m.node(x, y, { group: 'krets', n: 0, label: 'V' }); },
  s: (x, y) => { m.node(x, y, { group: 'krets', n: 3, label: '⏚' }); },
  t: (x, y) => { m.node(x, y, { group: 'krets', n: 1, label: 'S' }); },
  6: (x, y) => { m.gate(x, y, { open: S => S.seqDone('krets') && S.flag('beaten_sluppen_electro'), text: 'Del D er ikke ferdig. Kretsen må lukkes og oppgaven besvares.', color: '#a16207' }); },
  L: (x, y) => { m.npc(x, y, { trainer: 'sluppen_electro', dir: 'up', color: '#facc15' }); },
  E: (x, y) => { m.npc(x, y, { trainer: 'sluppen_thermo', dir: 'down', color: '#f97316' }); },
  F: (x, y) => { m.npc(x, y, { talk: 'eksamen', dir: 'up', color: '#111827' }); },
}), { zone: 'sluppen', zoneTilesOnly: true, build: m => { m.anchor('entry', 3, 4); } });

// =====================================================================
// Dialogbibelens ekstra trenere, NPC-er og sideoppdrag (lagt oppå kartene over)
// =====================================================================
const addToMap = (id, fn) => { MAP_DEFS[id].build = (orig => m => { orig(m); fn(m); })(MAP_DEFS[id].build); };
// Innhold i kartets endelige (strakte) koordinater, f.eks. rutene mellom byene
const addAfterStretch = (id, fn) => { (MAP_DEFS[id].after ||= []).push(fn); };

// ---------- Større byer ----------
// Bysømmene (merket 'by' i stretch) gir hver by en ny stripe på 6–8 ruter langs én side og én tvers gjennom. Her ryddes
// kopiert høyt gress bort og stripene får innhold: boliger, parker, en testbane, solcellepark, steinbrudd og folk å prate med.
addAfterStretch(OW, m => {
  const def = MAP_DEFS[OW], P = (x, y) => stretchPoint(def, x, y);
  const col = x => P(x, 0)[0] + 1, row = y => P(0, y)[1] + 1;          // første kopi av en søm
  const R = n => OW_REGIONS.find(r => r[0] === n);
  // 1) Kopiert høyt gress i bystripene blir vanlig grunn (byene skal ikke bli store gressfelt)
  for (const r of OW_REGIONS) {
    if (r[0].startsWith('rute_')) continue;
    for (const [at, n, by] of def.stretch.x) if (by) { const a = col(at); for (let x = a; x < a + n; x++) for (let y = r[2]; y < r[2] + r[4]; y++) if (x >= r[1] && x < r[1] + r[3] && ';,'.includes(m.tiles[y][x])) m.tiles[y][x] = ':'; }
    for (const [at, n, by] of def.stretch.y) if (by) { const a = row(at); for (let y = a; y < a + n; y++) for (let x = r[1]; x < r[1] + r[3]; x++) if (y >= r[2] && y < r[2] + r[4] && ';,'.includes(m.tiles[y]?.[x])) m.tiles[y][x] = ':'; }
  }
  const D = list => { for (const [x, y, img] of list) m.deco(x, y, img); };
  const S = (x, y, w, h, kind) => m.struct(x, y, w, h, kind);
  const N = (x, y, text, walker, dir = 'down') => m.npc(x, y, { talk: Array.isArray(text) ? text : [text], dir, walker });
  const I = (x, y, item, id) => m.item(x, y, { item, qty: 1, flag: 'item_by_' + id });
  const keepGrass = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m.tiles[y + j][x + i] = ';'; };

  // HC: kjemihybler langs vestsiden, Kjemiparken i sør – og LIIS med kajakkene sine i hjørnet
  { const [, x0, y0, w, h] = R('hc'), a = col(66), b = row(51);
    S(a + 1, y0 + 2, 4, 3, 'student_hybel'); S(a + 1, y0 + 6, 4, 3, 'house_blue'); S(a + 1, y0 + 14, 4, 3, 'house_yellow');
    D([[a + 5, y0 + 5, 'bicycle'], [a, y0 + 9, 'bicycle'], [a + 5, y0 + 13, 'flowerbed']]);
    N(a + 2, y0 + 9, 'Hybelboer: «Fra vinduet ser jeg rett inn i Hovedlaboratoriet. Jeg har lært mer kjemi av det enn av forelesningene.»', 'hc_03');
    m.fill(a + 3, b + 2, 4, 2, '~');                                              // dam i Kjemiparken
    D([[a + 2, b + 1, 'oak'], [a + 8, b + 1, 'oak'], [a + 8, b + 4, 'bench'], [a + 9, b + 4, 'bench'], [a + 10, b + 2, 'flowerbed']]);
    S(x0 + w - 6, b + 1, 5, 3, 'hc_fossil');                                     // drivhuset
    D([[x0 + w - 7, b + 5, 'small_tank'], [x0 + w - 2, b + 5, 'potted_plant']]);
    N(a + 11, b + 3, 'Kjemistudent: «Dammen er helt ren. Vi har titrert den.»', 'hc_04', 'left');
    I(x0 + w - 3, b + 6, 'espresso', 'hc_1');
    // LIIS: leder av Anti-HC og sjef i NTNUI Padling. Kjemistudent, men ikke så mye linjeforening.
    const lx = x0, ly = y0 + h - 2;
    D([[lx, ly + 1, 'kayak'], [lx + 1, ly + 1, 'kayak_b'], [lx + 2, ly + 1, 'kayak']]);
    m.npc(lx, ly, { walker: 'liis', dir: 'right', talk: [
      'LIIS: «Heisann! Så koselig at du tok turen helt bort i hjørnet. Jeg er LIIS – leder for Anti-HC og sjef i NTNUI Padling.»',
      'LIIS: «Jada, jeg går kjemi. Men linjeforeningsgreiene er ikke helt meg. Noen må jo holde balansen her, så da ble det Anti-HC.»',
      'LIIS: «Har du lyst å bli med og padle en gang? Kajakkene står klare, og vi padler ut fra kaia på torsdager. Alle er velkomne – også HC-folk.»'] });
  }
  // Mannhullet – startbyen og havnebyen: fiskemarked og naust i vest, seilforeningen i øst, og hele sørsiden er havn
  // med kai, brygger ut i sundet, fiskebåter, et skip ved kai og en havnekran. Bryggene stopper i god avstand fra HC.
  { const [, x0, y0, w, h] = R('mannhullet'), a = col(66), e = col(87), q = y0 + 15;
    D([[a + 1, y0 + 3, 'stand'], [a + 3, y0 + 3, 'stand'], [a + 5, y0 + 3, 'stand'], [a + 1, y0 + 6, 'barrel'], [a + 5, y0 + 6, 'crate']]);
    N(a + 3, y0 + 5, ['Fiskehandler: «Dagens fangst: torsk, sei og en sko. Skoen er dyrest, den er fra Prada.»'], 'mannhullet_03', 'down');
    S(a + 1, y0 + 9, 4, 3, 'house_red');                                         // naust
    N(a + 5, y0 + 12, 'Gammel los: «Jeg har lost skip inn til Trondheim i førti år. GPS-en har jeg aldri skrudd på. Den har aldri spurt.»', 'mannhullet_05', 'left');
    S(e + 1, y0 + 3, 5, 3, 'mannhullet_club');                                   // seilforeningen
    D([[e + 6, y0 + 4, 'lamp'], [e + 6, y0 + 13, 'barrel']]);
    m.npc(e + 3, y0 + 11, { talk: 'seil_fendere', dir: 'down', walker: 'mannhullet_02' });
    m.item(a + 6, y0 + 7, { item: 'fender', flag: 'fender_1', cond: has('fender_started') });           // ved fiskemarkedet
    m.item(P(76, 11)[0], P(76, 11)[1], { item: 'fender', flag: 'fender_2', cond: has('fender_started') });  // ytterst på kaia i nord
    I(e + 7, y0 + 13, 'semesterferie', 'mh_1');
    // Havna: kai langs hele sørsiden, vann innenfor, brygger som går ut i sundet
    for (let x = x0 + 1; x < x0 + w - 1; x++) { m.tiles[q][x] = '='; m.tiles[q + 1][x] = '~'; m.tiles[q + 2][x] = '~'; }
    const piers = [x0 + 5, x0 + 13, x0 + 21, x0 + 29];
    for (const px of piers) for (let y = q + 1; y <= q + 5; y++) m.tiles[y][px] = '=';
    for (const px of piers) m.tiles[q + 5][px + 1] = '=';                      // T-ende på bryggene
    const third = Object.values(m.objects).find(o => o.trainer === 'man_third');
    if (third) { delete m.objects[third.x + ',' + third.y]; third.x = piers[2]; third.y = q + 4; third.dir = 'down'; m.objects[third.x + ',' + third.y] = third; }
    S(x0 + 6, q + 3, 6, 2, 'skip');                                             // skipet ved kai
    D([[x0 + 3, q + 2, 'boat'], [x0 + 14, q + 3, 'boat'], [x0 + 18, q + 2, 'boat'], [x0 + 22, q + 2, 'boat'], [x0 + 28, q + 3, 'boat'], [x0 + 30, q + 2, 'boat'], [x0 + 26, q + 5, 'buoy'], [x0 + 3, q + 5, 'buoy'],
       [x0 + 8, q, 'crate'], [x0 + 9, q, 'barrel'], [x0 + 17, q, 'barrel'], [x0 + 25, q, 'crate'], [x0 + 33, q, 'barrel']]);
    m.deco(x0 + 2, q, 'footing'); m.overhead(x0 + 2, q, 5, 1, 'crane');           // havnekran
    m.npc(piers[0], q + 5, { talk: 'molde_fisker', dir: 'down', walker: 'molde_fisker' });             // fiskeren fra Molde (fiskestang)
    m.npc(x0 + 27, q - 1, { talk: 'mbk_leder', dir: 'down', walker: 'mannhullet_04', cond: has('starter_chosen') });     // MBK ved havna
    { const [vx, vy] = P(78, 31); m.thing(vx, vy, { talk: 'mbk_vrak', img: 'bubbles' }); }                              // vraket ute i sundet
    N(piers[3] + 1, q + 4, 'Matros fra skipet: «Vi går til Kristiansund i kveld. Eller i morgen. Det kommer an på kapteinens kaffe.»', 'mannhullet_06', 'left');
  }
  // Smørekoppen: Revolve-testbanen i øst, lagerplass med containere tvers gjennom byen
  { const [, x0, y0, w, h] = R('smorekoppen'), a = col(87), b = row(71);
    S(a + 2, y0 + 1, 5, 3, 'smorekoppen_verksted');
    for (let x = a + 1; x <= a + 6; x++) { m.mark(x, y0 + 4, 1, 1, 'road'); m.mark(x, y0 + 14, 1, 1, 'road'); }
    for (let y = y0 + 4; y <= y0 + 14; y++) { m.mark(a + 1, y, 1, 1, 'road'); m.mark(a + 6, y, 1, 1, 'road'); }
    D([[a + 1, y0 + 8, 'racecar'], [a + 3, y0 + 7, 'tire'], [a + 4, y0 + 11, 'tire'], [a + 7, y0 + 4, 'traffic_cone'], [a, y0 + 14, 'traffic_cone']]);
    N(a + 3, y0 + 15, ['Revolve-ingeniør: «Bilen går fra null til hundre på under tre sekunder.»', 'Revolve-ingeniør: «Fra hundre til null går den på ett sekund. Det kalles en vegg.»'], 'smorekoppen_05', 'up');
    m.npc(a + 5, y0 + 15, { talk: 'maskin_sykkel', dir: 'up', walker: 'smorekoppen_04' });            // maskinstudenten med syklene
    D([[a + 6, y0 + 15, 'bicycle'], [a + 7, y0 + 15, 'bicycle']]);
    D([[x0 + 1, b + 1, 'container'], [x0 + 2, b + 1, 'container_b'], [x0 + 4, b + 1, 'container'], [x0 + 5, b + 1, 'container_b'],
       [x0 + 1, b + 5, 'container_b'], [x0 + 2, b + 5, 'container'], [x0 + 4, b + 5, 'container_b'], [x0 + 6, b + 3, 'forklift']]);
    S(x0 + 12, b + 1, 5, 3, 'lager');
    N(x0 + 10, b + 5, 'Lagerarbeider: «Containerne er sortert etter farge. Innholdet har vi ikke sjekket.»', 'smorekoppen_02', 'left');
    I(x0 + 15, b + 6, 'prokapsel', 'smor_1');
  }
  // Omega: solcellepark og vindturbin i øst, kabelverksted i sør
  { const [, x0, y0, w, h] = R('omega'), a = col(87), b = row(94);
    for (let yy = y0 + 2; yy <= y0 + 10; yy += 2) for (let x = a + 1; x <= a + 6; x++) m.deco(x, yy, 'solar');
    m.deco(a + 4, y0 + 14, 'footing'); m.overhead(a + 4, y0 + 14, 1, 1, 'turbine');
    N(a + 1, y0 + 12, 'Energistudent: «Solcellene gir strøm til trafostasjonen når sola skinner. I Trondheim er det et teoretisk scenario.»', 'omega_04', 'right');
    const g = b + 4; keepGrass(x0 + 5, b, 11, 4);                                 // de øverste radene av stripa forblir høyt gress
    S(x0 + 2, g, 4, 2, 'brakke'); D([[x0 + 7, g + 1, 'spool'], [x0 + 9, g + 1, 'spool'], [x0 + 8, g + 3, 'power_box']]);
    N(x0 + 12, g + 2, 'Kabelmontør: «Rull ut, kobl til, rull inn igjen. Det er hele faget.»', 'omega_02');
    I(x0 + 15, g + 1, 'statuskur', 'om_1');
  }
  // Berg: gruvearbeiderboliger i vest, steinbrudd i sør
  { const [, x0, y0, w, h] = R('berg'), a = col(46), b = row(94);
    S(a, y0 + 1, 4, 3, 'house_red'); S(a, y0 + 11, 4, 3, 'house_yellow');
    D([[a + 4, y0 + 2, 'lantern'], [a + 4, y0 + 12, 'lantern'], [a + 1, y0 + 15, 'cart']]);
    N(a + 2, y0 + 16, 'Gruvekone: «Mannen min sier han jobber i gruva. Jeg har aldri sett ham uten kaffekopp.»', 'berg_05');
    const g = b + 4; keepGrass(x0 + 11, b, 8, 4);
    S(x0 + w - 7, g, 5, 3, 'berg_feltstasjon');
    D([[x0 + 2, g + 1, 'ore_pile'], [x0 + 5, g + 2, 'ore_pile'], [x0 + 8, g + 1, 'stone'], [x0 + 3, g + 3, 'stone'], [x0 + 10, g + 3, 'ore_pile']]);
    N(x0 + 13, g + 2, 'Geolog: «Denne steinen er 400 millioner år gammel. Han ved siden av er fra i fjor, han kom med lastebilen.»', 'berg_02', 'left');
    I(x0 + w - 3, g + 3, 'formelark', 'berg_1');
  }
  // Aarhønen: ferdige hus i øst, nytt boligfelt under bygging i sør
  { const [, x0, y0, w, h] = R('aarhonen'), a = col(41), b = row(94);
    S(a, y0 + 10, 3, 3, 'house_blue'); S(a + 4, y0 + 10, 4, 3, 'house_red');
    D([[a + 6, y0 + 5, 'lumber'], [a + 1, y0 + 14, 'flowerbed'], [a + 5, y0 + 14, 'small_tree']]);
    N(a + 3, y0 + 14, 'Nyinnflyttet: «Huset ble ferdig i går. Stillaset ble ferdig i forgårs, så det står fortsatt.»', 'aarhonen_02');
    const g = b + 1;
    S(x0 + 2, g, 5, 3, 'stillas'); S(x0 + 14, g, 4, 3, 'house_yellow'); S(x0 + 19, g + 1, 4, 3, 'student_hybel');
    D([[x0 + 9, g + 4, 'mixer'], [x0 + 3, g + 5, 'lumber'], [x0 + 4, g + 5, 'lumber'], [x0 + 11, g + 1, 'traffic_cone']]);
    N(x0 + 10, g + 2, 'Snekker: «Mål to ganger, sag én gang. Eller mål én gang og kjøp nye planker. Begge deler funker.»', 'aarhonen_05');
    I(x0 + w - 3, g + 6, 'middag', 'aar_1');
  }
  // Nabla: botanisk hage med drivhus i øst, Fysikkhuset og matteparken i sør
  { const [, x0, y0, w, h] = R('nabla'), a = col(41), b = row(71);
    S(a + 1, y0 + 2, 5, 3, 'nabla_lab'); m.fill(a + 3, y0 + 10, 3, 2, '~');
    D([[a + 1, y0 + 8, 'flowerbed'], [a + 6, y0 + 8, 'flowerbed'], [a + 1, y0 + 13, 'oak'], [a + 6, y0 + 13, 'birch'], [a + 2, y0 + 15, 'bench'], [a + 5, y0 + 15, 'potted_plant']]);
    N(a + 4, y0 + 7, 'Biologistudent på utveksling hos Nabla: «Plantene her vokser eksponentielt. Det sier i hvert fall matematikerne.»', 'nabla_02');
    S(x0 + 4, b + 2, 5, 3, 'nabla_akselerator');
    D([[x0 + 12, b + 2, 'chalkboard'], [x0 + 14, b + 2, 'chalkboard'], [x0 + 13, b + 5, 'statue']]);
    N(x0 + 16, b + 4, 'Matematiker: «Statuen er av ingen. Den er et bevis på at noe kan eksistere uten å være konstruert.»', 'nabla_04', 'left');
    I(x0 + 1, b + 6, 'formelark', 'nab_1');
  }
  // Abakus: startup-gata i øst, hackerspace i sør
  { const [, x0, y0, w, h] = R('abakus'), a = col(19), b = row(71);
    S(a + 1, y0 + 1, 5, 3, 'abakus_kontor'); S(a + 1, y0 + 13, 3, 3, 'glasstarn'); S(a + 5, y0 + 13, 3, 3, 'glasstarn');
    D([[a + 3, y0 + 18, 'foodtruck'], [a + 6, y0 + 5, 'computer'], [a, y0 + 18, 'bench']]);
    N(a + 3, y0 + 20, 'Taco-gründer: «Vi er en plattform for tacoer. Investorer liker ordet plattform.»', 'abakus_06', 'up');
    N(a + 6, y0 + 10, 'Startup-gründer: «Vi har tre ansatte og en app som foreslår hvilken app du bør bruke.»', 'abakus_03', 'left');
    S(x0 + 2, b + 1, 6, 3, 'abakus_serverhall');
    D([[x0 + 10, b + 2, 'computer'], [x0 + 11, b + 2, 'computer'], [x0 + 10, b + 5, 'server_rack']]);
    N(x0 + 13, b + 3, 'Hacker: «Hackerspacet er åpent hele døgnet. Lyset er også på hele døgnet. Det er derfor vi ikke vet hva klokka er.»', 'abakus_05', 'left');
    I(x0 + 16, b + 6, 'espresso', 'ab_1');
  }
  // Tyholt-jordet: et åpent jorde øst for Tyholttårnet – første sted å fange monstre, med to lette trenere og ting å finne
  { const [, x0, y0, w, h] = R('tyholt'), e = x0 + 13;
    for (let y = y0 + 1; y < y0 + h - 1; y++) for (let x = e - 1; x < x0 + w - 1; x++) if (m.tiles[y][x] === 'T') m.tiles[y][x] = ':';
    keepGrass(e + 1, y0 + 2, 4, 4); m.zone(e + 1, y0 + 2, 4, 4, 'tyholt');
    keepGrass(e + 3, y0 + 10, 5, 5); m.zone(e + 3, y0 + 10, 5, 5, 'tyholt');
    m.fill(e + 6, y0 + 5, 2, 2, '~');
    D([[e, y0 + 7, 'oak'], [e + 7, y0 + 1, 'birch'], [e + 2, y0 + 15, 'oak'], [e + 7, y0 + 15, 'birch'], [e + 1, y0 + 8, 'flowerbed'], [e + 4, y0 + 7, 'bench']]);
    m.sign(e, y0 + 1, 'TYHOLT-JORDET. Høyt gress = ville Siving-Mon. Ta med Mon-kapsler!');
    m.npc(e + 5, y0 + 7, { trainer: 'tyholt_jogger', dir: 'left', color: '#16a34a' });
    m.npc(e + 1, y0 + 13, { trainer: 'tyholt_piknik', dir: 'right', color: '#db2777' });
    I(e + 7, y0 + 3, 'kaffe', 'ty_1'); I(e, y0 + 16, 'monkapsel', 'ty_2');
    m.item(e + 7, y0 + 16, { item: 'fender', flag: 'fender_3', cond: has('fender_started') });
    // V8: en liten campingplass i skogkanten øst for jordet – Mars og Lille i campervanen (pensjonat og magisk god middag)
    { const cx = x0 + w - 1, cy = y0 + 4;                          // lysning 8 × 7 ruter, inngang fra jordet
      for (let y = cy; y < cy + 7; y++) for (let x = cx; x < cx + 8; x++) if (x < m.w) m.tiles[y][x] = 'g';
      for (let y = cy + 3; y < cy + 6; y++) m.tiles[y][cx - 1] = 'g';
      m.deco(cx + 1, cy + 3, 'v8_campervan');                      // bilen er 6 × 4 ruter; de to nederste radene er solide
      for (let i = 0; i < 6; i++) for (let j = 2; j < 4; j++) if (i || j !== 3) m.deco(cx + 1 + i, cy + j, 'none');
      m.thing(cx + 3, cy + 5, { talk: 'camper', img: 'v8_dinner' });
      m.npc(cx + 2, cy + 5, { talk: 'camper', dir: 'down', walker: 'camper_mars', color: '#3f6f5a' });
      m.npc(cx + 4, cy + 5, { talk: 'camper', dir: 'down', walker: 'camper_lille', color: '#b7793f' });
      D([[cx + 7, cy + 6, 'birch'], [cx, cy + 6, 'flowerbed']]);
      m.sign(cx, cy + 2, 'CAMPINGPLASS. Magisk god middag hver dag. Monsterpass: spør i vognen.');
    }
  }
  // V8: den mystiske TISK-rekruttereren står like ved Tyholttårnet, utenfor ringen rundt tårnet
  { const [, x0, y0] = R('tyholt');
    m.npc(x0 + 8, y0 + 7, { talk: 'tisk_rekrutterer', dir: 'left', walker: 'tisk_rekrutterer', color: '#1e3a8a' });
  }
  // Gløshaugen: campuspark i vest, plenen ved Stripa
  { const [, x0, y0, w, h] = R('glos'), a = col(46), b = row(71);
    D([[a + 1, y0 + 4, 'oak'], [a + 4, y0 + 4, 'oak'], [a + 1, y0 + 10, 'birch'], [a + 4, y0 + 10, 'oak'], [a + 2, y0 + 7, 'bench'], [a + 3, y0 + 7, 'bench']]);
    N(a + 2, y0 + 13, 'Student i hengekøye-modus: «Jeg leser til eksamen. Med øynene igjen. Det heter passiv læring.»', 'samfundet_03');
    D([[x0 + 4, b + 2, 'statue'], [x0 + 8, b + 4, 'flowerbed'], [x0 + 2, b + 5, 'flowerbed'], [x0 + 12, b + 2, 'bench']]);
    N(x0 + 10, b + 3, 'Guide: «Statuen er av en professor som fant opp kaffepausen. Han står fortsatt og venter på at den skal slutte.»', 'professor_03', 'left');
    I(x0 + 6, b + 6, 'prokapsel', 'glos_1');
  }
  // Fremmede i byene gir hint om hvor du bør gå videre (to per by)
  for (const r of OW_REGIONS) {
    if (r[0].startsWith('rute_')) continue;
    Object.values(m.objects).filter(o => o.type === 'npc' && !o.trainer && Array.isArray(o.talk) && o.walker !== 'liis' && o.x >= r[1] && o.x < r[1] + r[3] && o.y >= r[2] && o.y < r[2] + r[4])
      .sort((p, q) => p.x - q.x || p.y - q.y).slice(0, 2).forEach(o => { o.hint = true; });
  }
  // Prøvene (gymmene) får en tydelig etikett på bygget
  const GYMS = { Havbassenget: 'Hav', Hovedlaboratoriet: 'Kjemi', Maskinhallen: 'Stål', 'Gamle Elektro': 'Strøm', Bergbygget: 'Berg', Trebyggeriet: 'Tre', Realfagbygget: 'Fysikk', Datasalen: 'Data' };
  for (const l of m.labels) if (GYMS[l.text]) { l.text += ' · ' + GYMS[l.text] + '-prøven'; l.color = '#fde68a'; }
  // Bygg som er tegnet med dør, men ikke har noe innhold: døra blir en hendelse (du banker på, noen svarer), så
  // alle dører i byen reagerer når du går inn i dem.
  const KNOCK = {
    house: ['Du banker på. En student åpner: «Vi har innlevering i morgen. Og i overmorgen. Kom tilbake i juni.»', 'Du banker på. Inne roper noen «MUTE DEG!» til et Teams-møte.',
      'Du banker på. «Hei! Vi har vors på fredag. Ta med eget Siving-Mon.»', 'En lapp på døra: «Kollektivmøte kl. 20. Oppvasken er TEMA.»'],
    lab: ['Døra krever adgangskort. Gjennom glasset ser du noen som stirrer intenst på en graf.', 'Skilt på døra: «Forsøk pågår. Ikke åpne døra. Ikke tenk på døra.»'],
    work: ['Det dundrer av maskiner der inne. Noen roper «Stengt for i dag!»', 'Døra er låst. Gjennom vinduet ser du verktøy hengt opp i perfekt rekkefølge.'],
  };
  const GROUP = { house: 'house', club: 'house', lab: 'lab', office: 'lab', server: 'lab', campus: 'lab', core: 'lab', tower: 'lab', observatory: 'lab', hospital: 'lab', library: 'lab',
    workshop: 'work', station: 'work', brakke: 'work', bunker: 'work', wood: 'work', power: 'work', mine: 'work', hall: 'work', lighthouse: 'work' };
  for (const f of m.facades) {
    const dx = f.x + Math.floor(f.w / 2), dy = f.y + f.h - 1, o = m.objects[dx + ',' + dy];
    if (o) continue;
    const name = f.src.replace(/^buildings\//, '').replace(/\.png$/, ''), group = GROUP[(typeof BUILD_KIND !== 'undefined' && BUILD_KIND[name]) || 'house'];
    if (!group || f.src.startsWith('landmarks/')) continue;
    const list = KNOCK[group], text = list[(dx * 7 + dy * 3) % list.length], id = 'banke_' + dx + '_' + dy;
    EVENTS[id] = G => G.say(text);
    m.tiles[dy][dx] = ':'; m.warp(dx, dy, { door: true, event: id });
  }
});
const badge = n => () => game.save.medals.includes('gym' + n);

addToMap(OW, m => {
  // Ekstra trenere i byene er frivillige: de står ikke og venter på å se deg, men tar gjerne en kamp hvis du snakker med dem.
  // (Før kunne man ikke gå ti ruter i HC uten å bli stoppet.) Rivalen stopper deg fortsatt.
  const T = (x, y, trainer, dir, color, extra = {}) => m.npc(x, y, Object.assign({ trainer, dir, color }, /^rival_/.test(trainer) ? {} : { sight: false, optional: true }, extra));
  const N = (x, y, talk, dir, color, extra = {}) => m.npc(x, y, Object.assign({ talk, dir, color }, extra));
  // Mannhullet / Tyholt / Solsiden / Øya
  N(66, 24, 'man_taakelur_amb', 'right', '#1e3a8a');
  N(86, 18, 'marina', 'left', '#0369a1');
  T(58, 22, 'sol_trener', 'left', '#0f766e', { sight: false, optional: true });
  N(48, 21, 'sol_havn', 'right', '#64748b');
  // HC
  T(71, 50, 'hc_bio', 'right', '#16a34a'); T(85, 46, 'hc_material', 'left', '#94a3b8');
  T(73, 43, 'hc_hms', 'down', '#f5f5f4'); T(80, 44, 'hc_thermo', 'left', '#f97316'); T(85, 50, 'hc_racer', 'left', '#a855f7');
  T(72, 52, 'rival_hc', 'down', '#dc2626', { cond: badge(2) });
  // Smørekoppen
  T(74, 64, 'sm_sim', 'down', '#475569'); T(87, 67, 'sm_racing', 'left', '#334155'); T(77, 58, 'sm_thermal', 'down', '#b45309');
  // Omega
  T(86, 90, 'omega_sign', 'left', '#eab308'); T(74, 88, 'omega_scope', 'right', '#ca8a04');
  // Berg
  T(52, 84, 'berg_fossil', 'down', '#a16207'); T(65, 88, 'berg_geo', 'left', '#78350f');
  T(53, 92, 'berg_field', 'right', '#92400e'); T(60, 84, 'berg_hammer', 'down', '#57534e');
  m.item(50, 83, { item: 'etikett', flag: 'side_etikett', cond: has('side_fossil_label') });
  T(45, 85, 'rival_berg', 'left', '#dc2626', { cond: badge(5) });
  // Aarhønen
  T(31, 84, 'aar_env', 'right', '#16a34a'); T(41, 92, 'aar_wood', 'left', '#65a30d'); T(38, 85, 'aar_bridge_npc', 'left', '#a16207');
  // Nabla
  T(26, 62, 'nabla_proof', 'right', '#ec4899'); T(41, 64, 'nabla_phys', 'left', '#db2777');
  T(36, 70, 'nabla_quant', 'left', '#be185d'); T(40, 68, 'nabla_num', 'left', '#9d174d');
  T(25, 73, 'nabla_units', 'right', '#f472b6'); T(39, 73, 'nabla_rel', 'left', '#f9a8d4');
  N(30, 62, 'nabla_forsker', 'down', '#f8fafc');
  T(25, 63, 'rival_nabla', 'left', '#dc2626', { cond: badge(7) });
  // Abakus
  T(6, 61, 'abak_git', 'down', '#ef4444'); T(16, 62, 'abak_lan', 'left', '#dc2626'); T(4, 68, 'abak_algo', 'right', '#f87171');
  T(11, 67, 'abak_ai', 'down', '#b91c1c'); T(18, 73, 'abak_front', 'left', '#fca5a5'); T(14, 67, 'abak_backend', 'up', '#991b1b');
  N(8, 62, 'abak_nettverk', 'down', '#0e7490');
  // Dragvoll
  T(98, 70, 'drag_socio', 'right', '#7e22ce'); T(118, 66, 'drag_source', 'left', '#6d28d9');
  T(96, 78, 'drag_master', 'down', '#581c87'); T(115, 80, 'drag_political', 'left', '#7c3aed');
  T(103, 93, 'drag_library', 'up', '#4c1d95');
  for (let x = 100; x <= 103; x++) m.event(x, 56, { id: 'drag_outer_intro', once: true });
  // Bakklandet: sikker gangvei (Konstruksjon) og ambient
  N(50, 41, 'bakk_bybro', 'up', '#a16207'); N(57, 47, 'bakk_kafe', 'left', '#92400e'); N(60, 50, 'bakk_fisker', 'right', '#0369a1');
  // Samfundet / Nidaros / Munkholmen (ambient)
  N(25, 50, 'nid_guide', 'up', '#e9d5ff'); N(34, 22, 'nid_guide', 'left', '#e9d5ff');
  // Moholt
  N(108, 48, 'moholt_amb', 'left', '#78716c');
  // Gløshaugen: ligavert ved Stripa
  N(60, 70, 'stripa_vakt', 'left', '#475569');
});

addToMap('skipslogen', m => { m.item(9, 4, { item: 'kalender', flag: 'side_kalender', cond: has('side_tisk_calendar') }); });
addToMap('verksted', m => { m.item(2, 4, { item: 'programark', flag: 'side_programark', cond: has('side_bjoerk') }); });
addToMap('fossillab', m => { m.item(9, 3, { item: 'blaadress', flag: 'side_blaadress', cond: has('side_blue_suit') }); });
addToMap('moholt_hybel', m => { m.item(8, 3, { item: 'nokkelbrikke', flag: 'side_nokkel', cond: has('side_moholt_keys') }); });
addToMap('tarnet_topp', m => { m.thing(10, 1, { talk: 'tarn_maaling', color: '#22d3ee', glyph: '⌁' }); m.npc(2, 5, { talk: 'tarn_gjest', dir: 'right', color: '#f8fafc' }); });
addToMap('tarnet', m => { m.npc(2, 3, { talk: 'tarn_omega', dir: 'right', color: '#eab308' }); m.npc(8, 2, { talk: 'tarn_turist', dir: 'left', color: '#94a3b8' }); });
addToMap('stolavs', m => { m.npc(4, 3, { trainer: 'med_student', dir: 'down', color: '#fde047', sight: false, optional: true }); });
addToMap('laven', m => { m.npc(9, 2, { talk: 'laven_npc', dir: 'down', color: '#0369a1' }); });
addToMap('munkholmen', m => { m.npc(12, 4, { talk: 'munk_baat', dir: 'up', color: '#78350f' }); });
addToMap('krypt', m => { m.npc(13, 5, { talk: 'nid_forsker', dir: 'left', color: '#d6a16b' }); m.npc(3, 5, { trainer: 'krypt_boss', dir: 'up', color: '#44403c', cond: has('league_cleared') }); });
addToMap('ntnui', m => { m.npc(11, 1, { talk: 'ntnui_trener', dir: 'down', color: '#16a34a' }); });
addToMap('samfundet', m => { m.npc(9, 3, { trainer: 'uka', dir: 'down', color: '#f59e0b', sight: false, optional: true, cond: () => game.save.flags.uka_aktiv }); m.npc(5, 6, { talk: 'off_med_4', dir: 'up', color: '#334155', cond: has('league_cleared') }); });
addToMap('sluppen', m => { m.npc(7, 4, { talk: 'sluppen_stud', dir: 'down', color: '#64748b' }); });

// Fasader for landemerkene som er tegnet som B-flater i oververdenen
MAP_DEFS.gruve1.needsLight = true;
MAP_DEFS.dypgruve.needsLight = true;
addToMap(OW, m => {
  m.facade(26, 13, 12, 7, 'landmarks/nidarosdomen.png');
  m.facade(27, 36, 10, 6, 'landmarks/samfundet.png');
  m.facade(52, 57, 12, 6, 'landmarks/hovedbygningen.png');
  m.facade(5, 80, 12, 7, 'landmarks/sluppen.png');
});
