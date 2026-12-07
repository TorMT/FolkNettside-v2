// Mesterhallene (gym 1–8): etter de tre gåteblokkene kommer en stor hall i tre trinn som kombinerer mekanikker
// (glatt gulv, strømmer/belter med to brytergrupper, porter som veksler med bryterne, kasser på trykkplater).
// Hvert trinn er laget av tools-generatoren (ikke i repoet) og løst av en BFS-løser med spillmotorens regler;
// løsningslengden står i GYM_MASTER_SOL. Hallen ender i prøvelederens rom med to vakter.
// Tegn i trinnene: . gulv  # vegg  i glatt  ^ v ( ) belte A  n u [ ] belte B  a/b bryter  1/2 port (A på/av)
//   3/4 port (B på/av)  C kasse  P plate  G plateport  < inngang  > utgang
const GYM_MASTER = {"havbasseng": [["#############", "#n#..1...#..#", "#n...#...#..#", "#n.b.#]]]#.##", "#...)#)))...#", "<..]]#]]]...>", "#..#.#.#n#..#", "#...#2..^...#", "#...[#[[[.#.#", "#..a.##.^(((#", "#############"], ["#############", "#ii.#i#..i..#", "#.i.#.#.i..i#", "#ii#ii#i.ii.#", "#.#.ii#i..i.#", "<..i.i1.i#..>", "#.###i#ii.i.#", "#ii#ia#.#.ii#", "#..#..2ii##i#", "#i.i..#i#ii##", "#############"], ["#############", "#...........#", "#..#...C....#", "#..#.P..#...#", "#....#.#....#", "<..........G>", "#...........#", "#..##.....C.#", "#.P.........#", "#.....#.....#", "#############"]], "hc_lab": [["#############", "#iiii..2.i#i#", "##iiii.#i#ii#", "#..#.#i##.ii#", "#.#iiia#.ii.#", "<..#.###ii..>", "#..i.i.#.i..#", "#ii#...#i..i#", "#i#i.ii1.i.i#", "#.ii.i##...i#", "#############"], ["#############", "#...........#", "#.#.....PP..#", "#.#.....##..#", "#....#......#", "<..#.....#.G>", "#......C#...#", "#..C#.#.....#", "#.......#...#", "#...###.#...#", "#############"], ["#############", "#.....###n..#", "#(^#((1..nb.#", "#.^..##..n..#", "#.^...#..n#.#", "<...###.#n..>", "#.^##.#..n..#", "#.^...2a#...#", "#.#...#.....#", "#...(###((..#", "#############"]], "smor_gym": [["#############", "#n#...1..#.##", "#n^)#)2#....#", "###.]##.....#", "#.^...#.....#", "<....##.....>", "#.^...#.))).#", "#.....#..#((#", "#..b..#..#..#", "#..a..#.....#", "#############"], ["#############", "#.#..#......#", "#...P.......#", "#......#....#", "#...#..C.C..#", "<..#.......G>", "#...........#", "#.#.P#..#...#", "#.C..P......#", "#....#......#", "#############"], ["#############", "#......1....#", "#...#..###..#", "#]]]#((#((..#", "#...]]]#....#", "<......#....>", "#...#..2#.#.#", "#.[[[.)#)).^#", "#..#.#.#....#", "#..a...#.#.b#", "#############"]], "omega_gym": [["#############", "#......1...##", "#.u.((##((..#", "#.u^.#.#....#", "#.#^...#....#", "<..#.#.#....>", "#.#^#[[#....#", "##b.#.#2.n#.#", "#......#.n..#", "#....#a#.n#.#", "#############"], ["#############", "#.^...1.....#", "#.^...##....#", "##^.n.#.##.u#", "#.^.n.2#....#", "<...#.#.....>", "#..#n.##....#", "###..##^...u#", "#v...b#^...u#", "#v.a..##....#", "#############"], ["#############", "##.i##i..ii##", "#i..i1ii.iii#", "#..i.#.ii#..#", "#.iii##i#.i.#", "<....##.ii..>", "#..ii#.ii#i.#", "#.i.##i.....#", "#iiii##.ii.i#", "#ii#.2a...ii#", "#############"]], "berg_gym": [["#############", "#.....#.....#", "#...##.C....#", "#.#.........#", "#..#..P..C..#", "<..#.......G>", "#.....#.##..#", "#....P...C..#", "#.P.#.......#", "#......#....#", "#############"], ["#############", "#i.iiiii.#i.#", "#ii..i.i#i..#", "#..#i#..#.ii#", "#...#i...i..#", "<...#i.i.i..>", "#.i..#.#ii..#", "##i.i.###..##", "#...i..i#i..#", "#iii..#..ii.#", "#############"], ["#############", "#.....##....#", "#....#.#.P..#", "#...C.......#", "#.....#.##..#", "<...#.#..C.G>", "#.P..#......#", "#.P...#..#..#", "#........C..#", "#...........#", "#############"]], "aar_gym": [["#############", "#..###......#", "#...P...P#..#", "#...........#", "#.#.....#...#", "<...#.....CG>", "#...........#", "#.........C.#", "#....#......#", "#...........#", "#############"], ["#############", "#.#....#...u#", "#.....##...u#", "##.....#[#[u#", "#......##...#", "<..))))1....>", "#.(((((##.v.#", "#..[[[.#..vu#", "#......#.#[##", "#....b.2a.v.#", "#############"], ["#############", "#.#.#i...#ii#", "#i..1ii#.ii##", "#..#2.#....i#", "#..##ii.i...#", "<...#i#i#i..>", "#...#.##ii..#", "#...#...i.i.#", "#.###i#i..i.#", "#a.i#..i.ii.#", "#############"]], "nabla_gym": [["#############", "#.i##.i...ii#", "#i.i#iii..i.#", "#i#a#i.i..i.#", "#.i#2#i..i..#", "<..i#..#.#..>", "#.i.#...i...#", "#..##..i.i#.#", "##..1i#i#.i.#", "#i..#i.ii.#i#", "#############"], ["#############", "##.#..a.#.n##", "###..#)[#[[[#", "#.....##2.n.#", "#...v...#.n.#", "<...v^#.#...>", "#.#((#(.#.b.#", "#...v^..1u..#", "#...n^..#u.##", "#..#n#..#u..#", "#############"], ["#############", "#..#....#...#", "#.C.........#", "#...#.#.P...#", "#.C###.###..#", "<..........G>", "#..C........#", "#......P....#", "#...P#......#", "#.#.........#", "#############"]], "abakus_gym": [["#############", "#i..ii.#i.i.#", "#iii#.i.i..i#", "#i#.#ii.#.i.#", "#.i#ii.#ii#.#", "<...#iii#i..>", "#.i.i#i..#..#", "#..i.iiiii###", "#iii.iii.ii.#", "#i..ii.i.i#.#", "#############"], ["#############", "#...a#......#", "#.#..##..#..#", "#..((#(#....#", "#.v[[#.#..#.#", "<..#.#...#..>", "#.#..#......#", "#nv..#b#...##", "##)))1......#", "#n..#2#.....#", "#############"], ["#############", "#.......##..#", "#.#...#..#C.#", "#......C....#", "#........C..#", "<....P.....G>", "#..P.###....#", "#.#P#....#..#", "#....#......#", "#...........#", "#############"]]};
// Optimal løsning: trekk (belter/glatt gulv/porter) eller dytt (kasser). Typer: {"havbasseng": ["belt+gate", "ice+gate", "crate"], "hc_lab": ["ice+gate", "crate", "belt+gate"], "smor_gym": ["belt+gate", "crate", "belt+gate"], "omega_gym": ["belt+gate", "belt+gate", "ice+gate"], "berg_gym": ["crate", "ice", "crate"], "aar_gym": ["crate", "belt+gate", "ice+gate"], "nabla_gym": ["ice+gate", "belt+gate", "crate"], "abakus_gym": ["ice", "belt+gate", "crate"]}
const GYM_MASTER_SOL = {"havbasseng": [26, 26, 12], "hc_lab": [27, 16, 30], "smor_gym": [30, 16, 28], "omega_gym": [36, 34, 23], "berg_gym": [18, 17, 18], "aar_gym": [18, 27, 25], "nabla_gym": [26, 29, 20], "abakus_gym": [18, 30, 24]};
const GYM_MASTER_THEME = {
  havbasseng: { belt: 'Havstrøm', ice: 'Våt flis', crate: 'Fender', sw: 'Slusehjul', A: ['#0c4a6e', '#38bdf8'], B: ['#134e4a', '#5eead4'] },
  hc_lab: { belt: 'Rørpost', ice: 'Sølt glyserol', crate: 'Kjemikaliefat', sw: 'Ventilratt', A: ['#4c1d95', '#c4b5fd'], B: ['#365314', '#bef264'] },
  smor_gym: { belt: 'Transportbånd', ice: 'Oljesøl', crate: 'Motorblokk', sw: 'Girspak', A: ['#374151', '#d1d5db'], B: ['#78350f', '#fbbf24'] },
  omega_gym: { belt: 'Strømskinne', ice: 'Statisk gulv', crate: 'Transformator', sw: 'Bryter', A: ['#1e3a8a', '#60a5fa'], B: ['#713f12', '#facc15'] },
  berg_gym: { belt: 'Gruvebane', ice: 'Isfelt', crate: 'Malmvogn', sw: 'Sporveksel', A: ['#44403c', '#d6d3d1'], B: ['#7c2d12', '#fdba74'] },
  aar_gym: { belt: 'Rullebane', ice: 'Sagflis på glatt gulv', crate: 'Limtrebjelke', sw: 'Kran', A: ['#3f6212', '#bef264'], B: ['#78350f', '#fde68a'] },
  nabla_gym: { belt: 'Gravitasjonsbrønn', ice: 'Friksjonsfritt gulv', crate: 'Massekloss', sw: 'Feltspak', A: ['#831843', '#f9a8d4'], B: ['#312e81', '#a5b4fc'] },
  abakus_gym: { belt: 'Datastrøm', ice: 'Glatt serverhall', crate: 'Serverskap', sw: 'Ruter', A: ['#064e3b', '#6ee7b7'], B: ['#1e1b4b', '#a5b4fc'] },
};
const GYM_MASTER_BELT = { '^': ['A', 'up'], v: ['A', 'down'], '(': ['A', 'left'], ')': ['A', 'right'], n: ['B', 'up'], u: ['B', 'down'], '[': ['B', 'left'], ']': ['B', 'right'] };
const GYM_LEADER_HALL = ['###########', '#....B....#', '#.........#', '#.U.......#', '#.........#', 'O.........#', '#.......V.#', '#.........#', '#.........#', '#.........#', '###########'];
// Bygg mesterhallen og prøvelederens rom inn i kartet m fra x0, y0. Returnerer bredden.
function gymMasterBuild(m, id, x0, y0, common) {
  const uniq = typeof GYM_UNIQUE !== 'undefined' && GYM_UNIQUE[id];
  const stages = uniq ? GYM_UNIQUE[id].map(d => d.rows) : GYM_MASTER[id], th = GYM_MASTER_THEME[id], floor = GYM_INFO[id].floor || 'f';
  if (uniq) UQ[id] = [];
  let x = x0;
  stages.forEach((rows, s) => {
    const g = 'm' + s, xs = x;
    const leg = {
      '.': floor, '<': floor, '>': floor,
      i: (px, py) => { m.objects[px + ',' + py] = { x: px, y: py, type: 'ice', theme: id }; return floor; },
      C: (px, py) => { m.crate(px, py); Object.assign(m.crates[m.crates.length - 1], { blk: 10 + s, theme: id }); return floor; },
      P: (px, py) => { m.plate(px, py, { group: 'mp' + s }); return floor; },
      G: (px, py) => { m.gate(px, py, { open: S => S.platesDone('mp' + s), text: `Porten åpnes når alle platene i dette trinnet er dekket (${th.crate.toLowerCase()} på hver plate).`, color: '#57534e', mgate: 'P' }); return floor; },
      a: (px, py) => { m.thing(px, py, { talk: 'gym_master_bryter', mapId: id, group: g + 'A', toggle: g + 'A', label: 'A', glyph: 'A', gymLever: 'omega' }); return floor; },
      b: (px, py) => { m.thing(px, py, { talk: 'gym_master_bryter', mapId: id, group: g + 'B', toggle: g + 'B', label: 'B', glyph: 'B', gymLever: 'omega' }); return floor; },
      1: (px, py) => { m.gate(px, py, { open: S => S.sw(g + 'A'), text: `Porten står åpen bare når ${th.sw.toLowerCase()} A er slått om.`, color: th.A[0], mgate: 'A' }); return floor; },
      2: (px, py) => { m.gate(px, py, { open: S => !S.sw(g + 'A'), text: `Porten står åpen bare når ${th.sw.toLowerCase()} A står i grunnstilling.`, color: th.A[0], mgate: 'A' }); return floor; },
      3: (px, py) => { m.gate(px, py, { open: S => S.sw(g + 'B'), text: `Porten står åpen bare når ${th.sw.toLowerCase()} B er slått om.`, color: th.B[0], mgate: 'B' }); return floor; },
      4: (px, py) => { m.gate(px, py, { open: S => !S.sw(g + 'B'), text: `Porten står åpen bare når ${th.sw.toLowerCase()} B står i grunnstilling.`, color: th.B[0], mgate: 'B' }); return floor; },
    };
    for (const [ch, [grp, dir]] of Object.entries(GYM_MASTER_BELT)) leg[ch] = (px, py) => { m.objects[px + ',' + py] = { x: px, y: py, type: 'belt', group: g + grp, dir, theme: id }; return floor; };
    if (uniq) Object.assign(leg, gymUniqueLegend(m, id, s, s > 0 ? xs - 1 : xs, y0, floor));
    // Trinn etter det første deler veggkolonne med forrige trinn
    m.ascii(xs, y0, rows.map((r, i) => (s > 0 ? r.slice(1) : r)), leg);
    if (s > 0) { const ey = rows.findIndex(r => r[0] === '<'); m.tiles[y0 + ey][xs - 1] = floor; }
    // Tilbakestilling: en spak i veggen over inngangen
    const ey = rows.findIndex(r => r[0] === '<');
    m.thing(s > 0 ? xs - 1 : xs, y0 + ey - 1, { talk: 'gym_master_reset', mapId: id, stage: s, color: '#334155', glyph: '↺' });
    if (s === 0 && uniq) m.sign(xs, y0 + ey + 1, [`${GYM_INFO[id].name}: ${GYM_UNIQUE_INFO[id].title}. Tre trinn står mellom deg og prøvelederen.`, ...GYM_UNIQUE_INFO[id].sign,
      'Står du fast, setter spaken ↺ ved inngangen trinnet tilbake.']);
    else if (s === 0) m.sign(xs, y0 + ey + 1, [`${GYM_INFO[id].name}: Mesterhallen. Tre trinn står mellom deg og prøvelederen.`,
      `${th.ice} får deg til å gli til noe stopper deg. ${th.belt} fører deg med seg, og ${th.sw.toLowerCase()} A og B snur ${th.belt.toLowerCase()} og portene med samme bokstav (lampen viser om porten er åpen).`,
      `Dytt ${th.crate.toLowerCase()} over på alle de oransje platene for å åpne plateporten. Står du fast, setter spaken ↺ ved inngangen trinnet tilbake.`]);
    x = xs + rows[0].length - (s > 0 ? 1 : 0);
  });
  // Prøvelederens rom, inngang rett ut av siste trinn
  const last = stages[stages.length - 1], ly = y0 + last.findIndex(r => r[r.length - 1] === '>') - 5;
  m.ascii(x, ly, GYM_LEADER_HALL.map(r => r.slice(1)), common);
  m.tiles[ly + 5][x - 1] = floor;
  return x + GYM_LEADER_HALL[0].length - 1 - x0;
}

// Lagringer fra før mesterhallene: står du i den gamle hallen (eller i Realfagbygget, som ble flyttet tre rader ned),
// flyttes du til inngangen. Gåtetilstand er lagret per bryter/sluse/ID og følger med.
function gymMasterRelocate(save) {
  if (!save || (save.flags && save.flags.gym_master_v1)) return false;
  save.flags = save.flags || {}; save.flags.gym_master_v1 = true;   // én gang per lagring, også når du står et annet sted
  if (!GYM_MASTER[save.map]) return false;
  const m = getMap(save.map), wb = GYM_LAYOUT[save.map].slice(0, -1).reduce((a, b) => a + b[0].length, 0);
  const moved = save.map === 'nabla_gym' || save.x >= wb || !walkable(m, save.x, save.y);
  if (moved) { const a = m.anchors.entry; save.x = a.x; save.y = a.y; save.lvl = 0; }
  return moved;
}
