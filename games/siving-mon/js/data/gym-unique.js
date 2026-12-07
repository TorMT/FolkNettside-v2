// Unike mesterhaller (V17): hver gym har sin egen signaturmekanikk i de tre trinnene i mesterhallen.
//   havbasseng  Sluser: vannstand 0/1/2, flytebrygger er tørre bare på sin vannstand (▲ hever, ▼ senker)
//   hc_lab      Damprør: ristene brenner når damp går gjennom dem; ventiler stenger og åpner rørnettet
//   smor_gym    Girkasser: spak A/B dreier alle transportbånd med samme bokstav en kvart omdreining med klokka
//   omega_gym   Kretsporter: åpne når et oddetall (eller partall) av bryterne deres står på
//   berg_gym    Gruvesløyfer i mørket: malmvogner ruller ett felt for hvert steg du tar; påkjørt = tilbake til inngangen
//   aar_gym     Kløfta: dytt limtrebjelker ned i kløfta så den blir bro
//   nabla_gym   Friksjonsfritt gulv med portalpar som bevarer fart og retning
//   abakus_gym  Glatt serverhall med rutere som bøyer av og vipper hver gang noe passerer
// Trinnene er laget av en generator (tools, ikke i repoet) og løst av en BFS-løser som følger reglene her nøyaktig;
// løsningslengden (antall tastetrykk og spakbruk) står i GYM_UNIQUE_SOL. Tilstand: mapState(id).seq/sw med nøkkel u<trinn>_…
const GYM_UNIQUE = /*DATA*/{"havbasseng":[{"rows":["#############","##.c.a..ba..#","#..bVa.#ac..#","#..b#c..ac..#","#W..#a.#aa..#","<.#a.c##cc..>","#..c.a#.ac..#","#..V.b..ca..#","#.#c.b.#cb###","#.#a#a..bb..#","#############"]},{"rows":["#############","#...c.b.#b..#","##..b.a..c.##","#..#c.c..b.##","#...b.c..caV#","<...b.c..V..>","#.#.c.c.#a#.#","##..c.b#.W..#","#..#c.b..W.##","#...a.c#.a..#","#############"]},{"rows":["#############","#.Vcc.a..W..#","#..ba.a.ab..#","#..ab.a..c..#","#..ca.b.#b..#","<.#ab.a#.a#.>","#..ba#a.#a.##","#..b.W...b..#","#..ca.c.#b..#","#..bc.b..b.##","#############"]}],"hc_lab":[{"rows":["#############","#=...=.#.S..#","#==.#==.O=..#","#=V=.==#=#=##","#..#=#O==#.=#","<...#=..==#.>","##==..=#=V..#","#V=#S=#=.##=#","##...=...##=#","#.=.====...=#","#############"]},{"rows":["#############","#....=.=.=#=#","#..V=..===#=#","##=.#..#=#=.#","#...S.=S##.=#","<..=O=.=##..>","#.#..OO===.##","#=#.#.=..O==#","#.#.#.##==#.#","#..=..##==..#","#############"]},{"rows":["#############","#===#==.=..##","#.#=#==..#.S#","#.#..#.###O=#","#.##===#..=.#","<.=#V.OS..#.>","#..=.V...=###","#===.=O#===.#","#====..=##V=#","#....==.....#","#############"]}],"smor_gym":[{"rows":["#############","#][^.^#(n[)v#","#nn^)(vuu]][#","##n]^(v]a[^[#","#(#^([[)v(nb#","<.#)]^u))nv.>","#[.##^(([vv[#","#.([u#^.]nu]#","#.]n[n^.^vv.#","##n])nnu[][)#","#############"]},{"rows":["#############","#^uu[..[([v.#","#n[vv#[bn[[)#","#(nu#[)u...[#","#.v#].^#(.^[#","<.av#nnvv.u.>","##[))u^u.(^)#","#nn(u]v(.u#n#","#.u]^].[^)][#","##.(#^nn.(^v#","#############"]},{"rows":["#############","#.u)[n[n.n)(#","##(]^.)unnu)#","##[.^.)vu#.b#","#)..nv[nv[[##","<.^^n(().]u.>","#.)]a]n#((u.#","#]nvun[vn^[u#","#vu(#v].v]^[#","#)u).uu[)(].#","#############"]}],"omega_gym":[{"rows":["#############","#.3#..#..r..#","#.##..z..##.#","#..#..#..#..#","#..Y..Q.##.##","<.#W..Y..#..>","#..#2.#..#..#","##.#.##..#..#","#..p..#..#..#","#..#..#..1..#","#############"]},{"rows":["#############","#.##.#..P#..#","#..#3R.#.2..#","#..q.#..#...#","#.####..#.#.#","<..W.#..#.#.>","#1##.P#.#.#.#","#..R.#..#.#.#","##.#.#..r..##","#..#.P..#...#","#############"]},{"rows":["#############","#..p.P..w#..#","##.#.Q..#...#","#..#.#..#...#","#..#.#..P.#.#","<..#.##.##..>","#.##.##3#...#","#.1#.W..#...#","#.##.#.##...#","#..x.#.2z...#","#############"]}],"berg_gym":[{"rows":["#############","#........#..#","#.......ttt.#","#..#.#..t.t.#","#.......t#t.#","<..tttttt.t.>","#.#t...tt#t##","#..t..#tt.t.#","#..t.#.tttt.#","##.ttttt....#","#############"],"extra":{"loops":[{"cells":[[3,5],[4,5],[5,5],[6,5],[7,5],[7,6],[7,7],[7,8],[7,9],[6,9],[5,9],[4,9],[3,9],[3,8],[3,7],[3,6]],"carts":[14]},{"cells":[[8,2],[9,2],[10,2],[10,3],[10,4],[10,5],[10,6],[10,7],[10,8],[9,8],[8,8],[8,7],[8,6],[8,5],[8,4],[8,3]],"carts":[8,10]}]}},{"rows":["#############","##...tttt##.#","#....t..t...#","##...t.#t...#","#....t..t.###","<.tttt..t#..>","#.t.tt..t...#","#.t.ttttt...#","#.t#t......##","#.ttt##..#..#","#############"],"extra":{"loops":[{"cells":[[2,5],[3,5],[4,5],[4,6],[4,7],[4,8],[4,9],[3,9],[2,9],[2,8],[2,7],[2,6]],"carts":[11]},{"cells":[[5,2],[5,3],[5,4],[5,5],[5,6],[5,7],[6,7],[7,7],[8,7],[8,6],[8,5],[8,4],[8,3],[8,2],[8,1],[7,1],[6,1],[5,1]],"carts":[14]}]}},{"rows":["#############","#......##...#","#.........#.#","#....tttttt.#","#..#.t.tt.t##","<....t.tt.t.>","#...#tttt.t.#","#......#t.t##","#.#.....t.t.#","#.#..##.ttt.#","#############"],"extra":{"loops":[{"cells":[[5,3],[6,3],[7,3],[7,4],[7,5],[7,6],[6,6],[5,6],[5,5],[5,4]],"carts":[4]},{"cells":[[8,4],[8,5],[8,6],[8,7],[8,8],[8,9],[9,9],[10,9],[10,8],[10,7],[10,6],[10,5],[10,4],[10,3],[9,3],[8,3]],"carts":[8,12]}]}}],"aar_gym":[{"rows":["#############","#..###..O...#","##..C...O.#.#","#......#OO..#","#.......O.OO#","<.#..##.OO..>","#.......O.###","#..##...O..O#","##..CC#.O..##","#..#....O...#","#############"]},{"rows":["#############","##..##.O#O..#","##.....O.#..#","#....#.O..#.#","#.#..#.O#.O.#","<.#....O.#..>","#.C.#..OO#..#","###..##O...O#","#...C..O#.O.#","##.....O#...#","#############"]},{"rows":["#############","##....#O.O..#","#.#.#C.OOOOO#","#.#.C..O..O.#","#.C.###O.OO##","<....#.O.O..>","#.#....O#..##","##....#O#..O#","#..#.#.O....#","#......OO...#","#############"]}],"nabla_gym":[{"rows":["#############","#iiiiiiiii#Y#","##iiiiiiiiii#","#i#i.iiiiiii#","###x..iiiiiX#","<.iiiiiiii#.>","#iiii.#i#i#i#","#.#i#iii.i.##","#i#i#i#iii.y#","#iii.iiiiiii#","#############"]},{"rows":["#############","#ii#iYiiiiii#","#iiiiiiiiii##","#iii.iii#iii#","#iiiii#i#iii#","<.yiii.iiii.>","##.i.iii#iii#","#iiiiii.#iii#","#iii.iii#iiX#","#x#.ii##i#ii#","#############"]},{"rows":["#############","#ii..iiiiiii#","#iiixi.ii#X.#","#iiii.#iii#i#","#iiiii#i#.iz#","<.ii#iii#ii.>","#ii#iiii#iii#","#.#i.#iiii###","#ii#ii.iiiZi#","###iiyiiii.Y#","#############"]}],"abakus_gym":[{"rows":["#############","#iiiii.iiii##","##iiiiiiii/##","#i..iiii#iii#","#iiiiii#.iii#","<.\\iii#.#ii.>","##ii.#iiiiii#","#i#ii\\#iii.##","#iiii//i/iii#","#ii.iiiiii#i#","#############"]},{"rows":["#############","#i#iiii#iiii#","#ii#ii.#iii.#","#ii#..i#iiii#","#i\\\\i#i.iiii#","<.#ii.#iiii.>","#/#i#ii#ii..#","#i/#iiiiiiii#","##i##iiiii#/#","#iii\\ii##iii#","#############"]},{"rows":["#############","#iiiiiiiii.i#","#iiiiiiiiiii#","#iiiii.ii.#i#","#iiii..i.i.##","<.iii#ii#ii.>","#ii.ii#iii/\\#","#iiii\\#i#i/i#","#iiiiii/#iii#","#i#ii#.i.i#.#","#############"]}]};
const GYM_UNIQUE_SOL = /*SOL*/{"havbasseng": [35, 53, 46], "hc_lab": [59, 65, 111], "smor_gym": [23, 18, 15], "omega_gym": [72, 87, 86], "berg_gym": [18, 20, 20], "aar_gym": [83, 109, 109], "nabla_gym": [17, 18, 19], "abakus_gym": [19, 23, 25]};
const UQ = {};   // UQ[kart][trinn] = { ox, oy, … } fylles når kartet bygges
const UQ_GY = 5, UQ_W = 13;
const uqK = (s, k) => `u${s}_${k}`;
const uqMs = mid => mapState(mid);
const UQ_DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const UQ_CW = { up: 'right', right: 'down', down: 'left', left: 'up' };
const UQ_REF = { '/': { right: 'up', up: 'right', left: 'down', down: 'left' }, '\\': { right: 'down', down: 'right', left: 'up', up: 'left' } };
const UQ_PORTAL = { x: '#ec4899', y: '#22d3ee', z: '#a3e635' };

const GYM_UNIQUE_INFO = {
  havbasseng: { title: 'Slusehallen', sign: [
    'Vannstanden i slusehallen har tre trinn: 0, 1 og 2. Flytebryggene er merket med et tall og er bare tørre når vannstanden står på det tallet.',
    'Slusehjulet ▲ hever vannet ett trinn (fra 2 går det rundt til 0), og ▼ senker det. Du kan ikke flytte vannet mens du står på en brygge som da ville gått under.'] },
  hc_lab: { title: 'Damprørene', sign: [
    'Ristene ligger over damprør. Strømmer det damp gjennom røret, er rista for varm å gå på.',
    'Dampen går fra kjelene ♨ gjennom rør og åpne ventiler (grønt ratt). Steng en ventil for å kjøle ned rørene bak den. Du kan ikke slippe damp inn under deg selv.'] },
  smor_gym: { title: 'Girhallen', sign: [
    'Transportbåndene drives av to girkasser. Girspak A dreier alle bånd merket A en kvart omdreining med klokka, og spak B gjør det samme med B-båndene.',
    'Båndene fører deg med seg til noe stopper deg. To bånd som peker mot hverandre, stopper deg også.'] },
  omega_gym: { title: 'Kretshallen', sign: [
    'Hver kretsport er koblet til noen av bryterne 1, 2 og 3. Tallene på porten viser hvilke.',
    'Porter merket «odde» åpner når et oddetall av bryterne deres står på. Porter merket «par» åpner når et partall (også null) står på. Lampen er grønn når porten er åpen.'] },
  berg_gym: { title: 'Gruvesløyfene', sign: [
    'Malmvognene går i ring og ruller ett felt hver gang du tar et steg her inne. De stopper aldri.',
    'Står du i sporet når en vogn kommer, blir du dyttet tilbake til inngangen av trinnet. Følg med på lanternene og finn luka.'] },
  aar_gym: { title: 'Kløfta', sign: [
    'Kløfta er for bred å hoppe over. Dytt limtrebjelkene ned i den: hver bjelke som faller ned, blir et brofelt du kan gå på.',
    'En bjelke kan ikke trekkes, bare dyttes. Står du fast, setter spaken ↺ ved inngangen trinnet tilbake.'] },
  nabla_gym: { title: 'Portalhallen', sign: [
    'Gulvet er friksjonsfritt: du glir til noe stopper deg.',
    'Portaler med samme farge henger sammen. Går eller glir du inn i den ene, kommer du ut av den andre i samme retning og glir videre.'] },
  abakus_gym: { title: 'Ruterhallen', sign: [
    'Serverhallen er glatt, så du glir til noe stopper deg. Rutere bøyer av alt som kommer inn i dem, slik skråstreken viser.',
    'Hver gang noe har passert en ruter, vipper den til motsatt skråstrek.'] },
};

// ---------- Tilstand og hjelpere ----------
const uqStageAt = (mid, x, y) => (UQ[mid] || []).findIndex(st => st && x >= st.ox && x <= st.ox + UQ_W - 2 && y > st.oy && y < st.oy + 10);
const uqLvl = (mid, s) => uqMs(mid).seq[uqK(s, 'lvl')] || 0;
function uqValveOpen(mid, s, i) { const v = UQ[mid][s].valves[i]; return !!uqMs(mid).sw[uqK(s, 'v' + i)] !== v.init; }
function uqSteamed(mid, s, override) {
  const st = UQ[mid][s], open = new Set(st.valves.filter((v, i) => (override && i === override.i ? override.open : uqValveOpen(mid, s, i))).map(v => v.x + ',' + v.y));
  const seen = new Set(st.src.map(p => p.x + ',' + p.y)), q = st.src.map(p => [p.x, p.y]);
  for (let k = 0; k < q.length; k++) {
    const [x, y] = q[k];
    for (const [dx, dy] of Object.values(UQ_DIRV)) {
      const key = (x + dx) + ',' + (y + dy);
      if (seen.has(key)) continue;
      if (st.pipes.has(key) || st.srcSet.has(key) || open.has(key)) { seen.add(key); q.push([x + dx, y + dy]); }
    }
  }
  return seen;
}
const uqTime = (mid, s) => uqMs(mid).seq[uqK(s, 't')] || 0;
function uqCarts(mid, s, t = uqTime(mid, s)) {
  const out = new Map();
  for (const l of UQ[mid][s].loops) for (const i of l.carts) { const c = l.cells[(i + t) % l.cells.length]; out.set(c[0] + ',' + c[1], l); }
  return out;
}
const uqParity = (mid, s, set) => set.reduce((a, n) => a + (uqMs(mid).sw[uqK(s, 'k' + n)] ? 1 : 0), 0) % 2 === 1;
const uqRot = (d, n) => { for (let i = 0; i < n; i++) d = UQ_CW[d]; return d; };
const uqBeltDir = (mid, o) => uqRot(o.dir, uqMs(mid).seq[uqK(o.stage, 'r' + o.grp)] || 0);
const uqRouter = (mid, o) => (!!uqMs(mid).sw[uqK(o.stage, 'r' + o.idx)] !== o.base ? '\\' : '/');

// ---------- Kartbygging: tegnforklaring per gym (kalles fra gymMasterBuild) ----------
function gymUniqueLegend(m, id, s, ox, oy, floor) {
  const st = UQ[id][s] = { ox, oy, valves: [], src: [], srcSet: new Set(), pipes: new Set(), loops: [], routers: 0 };
  const def = GYM_UNIQUE[id][s], obj = (px, py) => m.objects[px + ',' + py];
  const dyn = (px, py, f) => Object.defineProperty(obj(px, py), 'text', { get: f, enumerable: true, configurable: true });
  const lever = (px, py, o) => m.thing(px, py, Object.assign({ mapId: id, stage: s, uniq: o.uniq, uqLever: true }, o));
  const leg = {};
  if (id === 'havbasseng') {
    for (const [ch, k] of [['a', 0], ['b', 1], ['c', 2]]) leg[ch] = (px, py) => {
      m.gate(px, py, { uniq: 'jetty', k, mapId: id, stage: s, open: () => uqLvl(id, s) === k });
      dyn(px, py, () => `Flytebrygga er bare tørr når vannstanden står på ${k}. Nå står den på ${uqLvl(id, s)}.`); return floor; };
    leg.W = (px, py) => { lever(px, py, { talk: 'gu_sluse', delta: 1, uniq: 'sluse', glyph: '▲' }); return floor; };
    leg.V = (px, py) => { lever(px, py, { talk: 'gu_sluse', delta: -1, uniq: 'sluse', glyph: '▼' }); return floor; };
  } else if (id === 'hc_lab') {
    leg['='] = (px, py) => { st.pipes.add(px + ',' + py); m.gate(px, py, { uniq: 'pipe', mapId: id, stage: s, open: () => !uqSteamed(id, s).has(px + ',' + py), text: 'Det strømmer damp gjennom røret under rista. Den er for varm å gå på.' }); return floor; };
    leg.S = (px, py) => { st.src.push({ x: px, y: py }); st.srcSet.add(px + ',' + py); m.thing(px, py, { talk: 'gu_kjele', uniq: 'boiler', mapId: id, stage: s }); return floor; };
    for (const ch of ['V', 'O']) leg[ch] = (px, py) => { const i = st.valves.length; st.valves.push({ x: px, y: py, init: ch === 'O' }); lever(px, py, { talk: 'gu_ventil', uniq: 'valve', idx: i }); return floor; };
  } else if (id === 'smor_gym') {
    const B = { '^': ['A', 'up'], v: ['A', 'down'], '(': ['A', 'left'], ')': ['A', 'right'], n: ['B', 'up'], u: ['B', 'down'], '[': ['B', 'left'], ']': ['B', 'right'] };
    for (const [ch, [grp, dir]] of Object.entries(B)) leg[ch] = (px, py) => { m.objects[px + ',' + py] = { x: px, y: py, type: 'rbelt', grp, dir, stage: s, mapId: id, theme: id, uniq: 'rbelt' }; return floor; };
    leg.a = (px, py) => { lever(px, py, { talk: 'gu_gir', grp: 'A', uniq: 'gir' }); return floor; };
    leg.b = (px, py) => { lever(px, py, { talk: 'gu_gir', grp: 'B', uniq: 'gir' }); return floor; };
  } else if (id === 'omega_gym') {
    const SETS = { x: [1, 2], y: [2, 3], z: [1, 3], w: [1, 2, 3], p: [1], q: [2], r: [3] };
    for (const [c, set] of Object.entries(SETS)) for (const ch of [c, c.toUpperCase()]) leg[ch] = (px, py) => {
      const odd = ch === c;
      m.gate(px, py, { uniq: 'krets', set, odd, mapId: id, stage: s, open: () => uqParity(id, s, set) === odd,
        text: `Kretsporten er koblet til bryter ${set.join(', ')} og åpner når ${odd ? 'et oddetall' : 'et partall'} av dem står på.` });
      return floor; };
    for (const n of [1, 2, 3]) leg[String(n)] = (px, py) => { lever(px, py, { talk: 'gu_krets', n, uniq: 'kbryter', gymLever: 'omega', group: uqK(s, 'k' + n), glyph: String(n) }); return floor; };
  } else if (id === 'berg_gym') {
    st.loops = def.extra.loops.map(l => ({ cells: l.cells.map(([x, y]) => [ox + x, oy + y]), carts: l.carts.slice() }));
    st.period = st.loops.reduce((a, l) => { const g = (p, q) => (q ? g(q, p % q) : p); return a * l.cells.length / g(a, l.cells.length); }, 1);
    const onTrack = new Set(st.loops.flatMap(l => l.cells.map(c => c[0] + ',' + c[1])));
    leg.t = (px, py) => {
      if (!onTrack.has(px + ',' + py)) return floor;
      m.gate(px, py, { uniq: 'track', mapId: id, stage: s, open: () => !uqCarts(id, s).has(px + ',' + py), text: 'En malmvogn står i sporet.' });
      return floor; };
  } else if (id === 'aar_gym') {
    leg.O = (px, py) => {
      m.gate(px, py, { uniq: 'chasm', mapId: id, stage: s, open: () => !!uqMs(id).seq[uqK(s, 'f' + px + '_' + py)], text: 'Kløfta er for bred å hoppe over. Dytt en bjelke ned i den.' });
      return floor; };
    leg.C = (px, py) => { m.crate(px, py); Object.assign(m.crates[m.crates.length - 1], { blk: 10 + s, theme: id, beam: true }); return floor; };
  } else if (id === 'nabla_gym') {
    leg.i = (px, py) => { m.objects[px + ',' + py] = { x: px, y: py, type: 'ice', theme: id }; return floor; };
    for (const ch of 'xXyYzZ') leg[ch] = (px, py) => { m.objects[px + ',' + py] = { x: px, y: py, type: 'uportal', pair: ch.toLowerCase(), end: ch, stage: s, mapId: id, uniq: 'portal' }; return floor; };
  } else if (id === 'abakus_gym') {
    leg.i = (px, py) => { m.objects[px + ',' + py] = { x: px, y: py, type: 'ice', theme: id }; return floor; };
    for (const ch of ['/', '\\']) leg[ch] = (px, py) => { m.objects[px + ',' + py] = { x: px, y: py, type: 'urouter', base: ch === '\\', idx: st.routers++, stage: s, mapId: id, uniq: 'router' }; return floor; };
  }
  return leg;
}

// ---------- Spaker og ventiler ----------
const uqSay = (G, t) => G.say(t);
E.gu_sluse = async (G, o) => {
  const mid = o.mapId, ms = uqMs(mid), s = o.stage, cur = uqLvl(mid, s), next = (cur + o.delta + 3) % 3;
  const here = objAt(getMap(mid), game.save.x, game.save.y);
  if (here && here.uniq === 'jetty' && here.k !== next) { gymSfx('cancel'); return uqSay(G, `Du står på en flytebrygge som ville gått under på vannstand ${next}. Gå over på kaia først.`); }
  ms.seq[uqK(s, 'lvl')] = next; gymSfx('menu'); gymFx(mid, o.x, o.y, 'pull', 500);
  for (const b of Object.values(getMap(mid).objects)) if (b.uniq === 'jetty' && b.stage === s) gymFx(mid, b.x, b.y, 'splash', 700);
  await uqSay(G, `Slusehjulet går rundt. Vannstanden ${o.delta > 0 ? 'stiger' : 'synker'} til ${next}${o.delta > 0 && next === 0 ? ' (luka åpner og vannet renner ut)' : o.delta < 0 && next === 2 ? ' (sluseporten slipper inn fjorden)' : ''}.`);
  gymSave();
};
E.gu_ventil = async (G, o) => {
  const mid = o.mapId, s = o.stage, ms = uqMs(mid), open = uqValveOpen(mid, s, o.idx);
  if (uqSteamed(mid, s, { i: o.idx, open: !open }).has(game.save.x + ',' + game.save.y)) { gymSfx('cancel'); return uqSay(G, 'Da ville dampen strømmet rett under deg. Gå av rista først.'); }
  ms.sw[uqK(s, 'v' + o.idx)] = !ms.sw[uqK(s, 'v' + o.idx)]; gymSfx('menu'); gymFx(mid, o.x, o.y, open ? 'steam' : 'spark', 800);
  await uqSay(G, `Ventilen er nå ${open ? 'stengt' : 'åpen'}.`); gymSave();
};
E.gu_kjele = G => G.say('En dampkjele. Dampen går ut i alle rør som henger sammen med den, så langt ventilene slipper den.');
E.gu_gir = async (G, o) => {
  const mid = o.mapId, s = o.stage, ms = uqMs(mid), k = uqK(s, 'r' + o.grp); ms.seq[k] = ((ms.seq[k] || 0) + 1) % 4;
  gymSfx('menu'); gymFx(mid, o.x, o.y, 'spark', 600);
  for (const b of Object.values(getMap(mid).objects)) if (b.type === 'rbelt' && b.stage === s && b.grp === o.grp) gymFx(mid, b.x, b.y, 'flash', 500);
  await uqSay(G, `Girkasse ${o.grp} klikker en kvart omdreining. Alle ${o.grp}-bånd peker nå en kvart omdreining lenger med klokka.`); gymSave();
};
E.gu_krets = async (G, o) => {
  const mid = o.mapId, s = o.stage, ms = uqMs(mid), k = uqK(s, 'k' + o.n), m = getMap(mid), here = objAt(m, game.save.x, game.save.y);
  ms.sw[k] = !ms.sw[k];
  if (here && here.uniq === 'krets' && !here.open()) { ms.sw[k] = !ms.sw[k]; gymSfx('cancel'); return uqSay(G, 'Du står i en kretsport som da ville lukket seg. Gå ut av den først.'); }
  gymSfx('menu'); gymFx(mid, o.x, o.y, 'spark', 700);
  for (const b of Object.values(m.objects)) if (b.uniq === 'krets' && b.stage === s && b.set.includes(o.n)) gymFx(mid, b.x, b.y, 'flash', 500);
  await uqSay(G, `Bryter ${o.n} står nå ${ms.sw[k] ? 'på' : 'av'}.`); gymSave();
};

// ---------- Bevegelse: kalles fra gymForce (tvungen bevegelse), game.step (bjelker) og etter hvert steg (vogner) ----------
// Returnerer undefined når feltet ikke hører til en unik mesterhall.
function gymUniqueForce(m, x, y, dir) {
  const o = m.objects[x + ',' + y];
  if (!o || !o.uniq) return undefined;
  const next = d => walkable(m, x + UQ_DIRV[d][0], y + UQ_DIRV[d][1]) ? d : null;
  if (o.type === 'rbelt') return next(uqBeltDir(m.id, o));
  if (o.type === 'urouter') {
    const d = UQ_REF[uqRouter(m.id, o)][dir], ms = uqMs(m.id), k = uqK(o.stage, 'r' + o.idx);
    ms.sw[k] = !ms.sw[k]; gymFx(m.id, x, y, 'flash', 300);
    return next(d);
  }
  if (o.type === 'uportal') {
    const p = Object.values(m.objects).find(q => q.type === 'uportal' && q.stage === o.stage && q.pair === o.pair && q !== o);
    if (!p) return null;
    const s = game.save; s.x = p.x; s.y = p.y; game.anim = { dx: 0, dy: 0, t0: performance.now(), dur: typeof STEP_MS !== 'undefined' ? STEP_MS : 150 };
    gymFx(m.id, o.x, o.y, 'swirl', 600); gymFx(m.id, p.x, p.y, 'swirl', 600); gymSfx('menu');
    const [dx, dy] = UQ_DIRV[dir];
    return walkable(m, p.x + dx, p.y + dy) ? dir : null;
  }
  return null;
}
// Bjelke ned i kløfta (før vanlig kassedytting). Returnerer true når steget er håndtert.
function gymUniqueBeforeStep(m, dir) {
  if (m.id !== 'aar_gym' || !GYM_UNIQUE.aar_gym) return false;
  const s = game.save, [dx, dy] = UQ_DIRV[dir], nx = s.x + dx, ny = s.y + dy, c = crateAt(m, nx, ny);
  if (!c || !c.beam) return false;
  const bx = nx + dx, by = ny + dy, g = objAt(m, bx, by);
  if (!g || g.uniq !== 'chasm' || g.open()) return false;
  const ms = uqMs(m.id); ms.crates[c.id] = '-99,-99'; ms.seq[uqK(g.stage, 'f' + bx + '_' + by)] = 1;
  s.dir = dir; s.x = nx; s.y = ny; game.anim = { dx, dy, t0: performance.now(), dur: typeof STEP_MS !== 'undefined' ? STEP_MS : 150 };
  gymSfx('hit'); gymFx(m.id, bx, by, 'dust', 900); game.autosave();
  return true;
}
// Gruvesløyfene: vognene går ett felt per steg i trinnet. Returnerer true hvis du ble påkjørt (dyttet til inngangen).
function gymUniqueAfterMove(m, from, nx, ny) {
  if (m.id !== 'berg_gym' || !GYM_UNIQUE.berg_gym || !UQ.berg_gym) return false;
  const s = uqStageAt(m.id, nx, ny); if (s < 0) return false;
  const st = UQ.berg_gym[s], ms = uqMs(m.id), k = uqK(s, 't');
  if (uqStageAt(m.id, from[0], from[1]) !== s) { ms.seq[k] = 0; return false; }   // inn i trinnet: vognene starter fra begynnelsen
  ms.seq[k] = (uqTime(m.id, s) + 1) % st.period;
  if (!uqCarts(m.id, s).has(nx + ',' + ny)) return false;
  const p = game.save; p.x = st.ox; p.y = st.oy + UQ_GY; game.anim = null;
  gymSfx('hit'); gymFx(m.id, nx, ny, 'shake', 700);
  if (typeof toast === 'function') toast('En malmvogn dyttet deg tilbake til inngangen!');
  return true;
}
// Tilbakestilling av et trinn (spaken ↺)
function gymUniqueReset(mid, s) {
  const ms = uqMs(mid), pre = uqK(s, '');
  let changed = false;
  for (const box of [ms.seq, ms.sw]) for (const k of Object.keys(box)) if (k.startsWith(pre)) { delete box[k]; changed = true; }
  return changed;
}

// ---------- Tegning (kalles fra drawObject i gym-puzzles.js) ----------
function drawUnique(ctx, m, o, px, py, ms, now) {
  const mid = m.id, s = o.stage;
  switch (o.uniq) {
    case 'jetty': {
      const lvl = uqLvl(mid, s), dry = lvl === o.k;
      ctx.fillStyle = '#0c4a6e'; ctx.fillRect(px, py, 32, 32);
      ctx.fillStyle = `rgba(56,189,248,${0.25 + 0.12 * lvl})`; ctx.fillRect(px, py + 18 - lvl * 7, 32, 14 + lvl * 7);
      ctx.fillStyle = dry ? '#a16207' : 'rgba(120,53,15,.45)'; ctx.fillRect(px + 3, py + (dry ? 7 : 11), 26, 15);
      ctx.strokeStyle = dry ? '#fde68a' : 'rgba(253,230,138,.3)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(px + 3, py + (dry ? 12 : 16) + i * 4); ctx.lineTo(px + 29, py + (dry ? 12 : 16) + i * 4); ctx.stroke(); }
      if (!dry) { ctx.strokeStyle = 'rgba(191,219,254,.8)'; ctx.beginPath(); for (let x = 0; x <= 32; x += 2) { const yy = py + 9 + Math.sin(now / 260 + x / 3 + o.x) * 1.5; x ? ctx.lineTo(px + x, yy) : ctx.moveTo(px, yy); } ctx.stroke(); }
      ctx.fillStyle = dry ? '#fff' : '#bae6fd'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(o.k), px + 16, py + 21);
      return true;
    }
    case 'sluse': {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(px + 3, py + 3, 26, 26);
      ctx.save(); ctx.translate(px + 16, py + 16); ctx.rotate(uqLvl(mid, s) * 2.1 + (o.delta > 0 ? 0 : 0.5));
      ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.stroke();
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 1.57) * 9, Math.sin(i * 1.57) * 9); ctx.stroke(); }
      ctx.restore(); ctx.lineWidth = 1;
      ctx.fillStyle = '#fef08a'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText(o.glyph, px + 16, py + 12);
      ctx.fillStyle = '#e0f2fe'; ctx.font = 'bold 8px system-ui'; ctx.fillText('nivå ' + uqLvl(mid, s), px + 16, py + 30);
      return true;
    }
    case 'pipe': {
      const hot = uqSteamed(mid, s).has(o.x + ',' + o.y);
      ctx.fillStyle = hot ? '#7c2d12' : '#334155'; ctx.fillRect(px, py, 32, 32);
      ctx.strokeStyle = hot ? '#fb923c' : '#64748b'; ctx.lineWidth = 2;
      for (let i = 4; i < 32; i += 6) { ctx.beginPath(); ctx.moveTo(px + i, py + 2); ctx.lineTo(px + i, py + 30); ctx.stroke(); }
      ctx.lineWidth = 1;
      if (hot) for (let i = 0; i < 3; i++) { const k = ((now / 1100) + i / 3 + (o.x * 3 + o.y) / 10) % 1; ctx.fillStyle = `rgba(241,245,249,${0.5 * (1 - k)})`; ctx.beginPath(); ctx.arc(px + 8 + i * 8, py + 26 - k * 22, 2 + k * 4, 0, 7); ctx.fill(); }
      return true;
    }
    case 'boiler': {
      ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.roundRect(px + 4, py + 6, 24, 24, 6); ctx.fill();
      ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.fillText('♨', px + 16, py + 24);
      return true;
    }
    case 'valve': {
      const open = uqValveOpen(mid, s, o.idx), hot = uqSteamed(mid, s).has(o.x + ',' + o.y);
      ctx.fillStyle = hot ? '#7c2d12' : '#334155'; ctx.fillRect(px + 2, py + 12, 28, 8);
      ctx.save(); ctx.translate(px + 16, py + 16); ctx.rotate(open ? 0 : Math.PI / 4);
      ctx.strokeStyle = open ? '#4ade80' : '#f87171'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.moveTo(0, -9); ctx.lineTo(0, 9); ctx.stroke();
      ctx.restore(); ctx.lineWidth = 1;
      return true;
    }
    case 'rbelt': {
      if (typeof drawBelt !== 'function') return false;
      drawBelt(ctx, { theme: o.theme, group: 'x' + o.grp, dir: uqBeltDir(mid, o) }, px, py, { sw: {} }, now);
      return true;
    }
    case 'gir': {
      const n = uqMs(mid).seq[uqK(s, 'r' + o.grp)] || 0, col = o.grp === 'A' ? GYM_MASTER_THEME[mid].A : GYM_MASTER_THEME[mid].B;
      ctx.fillStyle = '#111827'; ctx.fillRect(px + 2, py + 2, 28, 28);
      if (typeof drawGear === 'function') drawGear(ctx, px + 16, py + 16, 30, n * Math.PI / 2 + Math.PI / 8, col[1]);
      ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(px + 16, py + 16, 6, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText(o.grp, px + 16, py + 19);
      ctx.strokeStyle = col[1]; ctx.lineWidth = 2; const [ax, ay] = UQ_DIRV[uqRot('up', n)];
      ctx.beginPath(); ctx.moveTo(px + 16 + ax * 6, py + 16 + ay * 6); ctx.lineTo(px + 16 + ax * 13, py + 16 + ay * 13); ctx.stroke(); ctx.lineWidth = 1;
      return true;
    }
    case 'krets': {
      const open = o.open();
      ctx.fillStyle = open ? 'rgba(30,58,138,.35)' : '#1e3a8a'; ctx.fillRect(px + 1, py + 1, 30, 30);
      if (!open) { ctx.strokeStyle = '#93c5fd'; for (let i = 6; i < 30; i += 6) { ctx.beginPath(); ctx.moveTo(px + i, py + 3); ctx.lineTo(px + i, py + 29); ctx.stroke(); } }
      ctx.fillStyle = 'rgba(15,23,42,.85)'; ctx.fillRect(px + 2, py + 2, 28, 12);
      ctx.fillStyle = open ? '#4ade80' : '#f87171'; ctx.fillRect(px + 4, py + 4, 3, 8);
      ctx.fillStyle = '#facc15'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'left'; ctx.fillText(o.set.join(''), px + 9, py + 12);
      ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 8px system-ui'; ctx.textAlign = 'center'; ctx.fillText(o.odd ? 'odde' : 'par', px + 16, py + 27);
      return true;
    }
    case 'track': {
      const tr = (dx, dy) => { const q = m.objects[(o.x + dx) + ',' + (o.y + dy)]; return q && q.uniq === 'track'; };
      const hz = tr(-1, 0) || tr(1, 0), vt = tr(0, -1) || tr(0, 1);
      ctx.strokeStyle = '#57534e'; ctx.lineWidth = 2;
      for (let i = 3; i < 32; i += 7) { ctx.beginPath(); if (vt || !hz) { ctx.moveTo(px + 5, py + i); ctx.lineTo(px + 27, py + i); } if (hz) { ctx.moveTo(px + i, py + 5); ctx.lineTo(px + i, py + 27); } ctx.stroke(); }
      ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 3; ctx.beginPath();
      if (vt || !hz) { ctx.moveTo(px + 9, py); ctx.lineTo(px + 9, py + 32); ctx.moveTo(px + 23, py); ctx.lineTo(px + 23, py + 32); }
      if (hz) { ctx.moveTo(px, py + 9); ctx.lineTo(px + 32, py + 9); ctx.moveTo(px, py + 23); ctx.lineTo(px + 32, py + 23); }
      ctx.stroke(); ctx.lineWidth = 1;
      if (uqCarts(mid, s).has(o.x + ',' + o.y)) {
        ctx.fillStyle = '#a16207'; ctx.fillRect(px + 5, py + 8, 22, 14); ctx.fillStyle = '#57534e'; ctx.fillRect(px + 7, py + 4, 18, 5);
        ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(px + 10, py + 24, 3, 0, 7); ctx.arc(px + 22, py + 24, 3, 0, 7); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(px + 16, py + 6, 3, 0, 7); ctx.fill();
      }
      return true;
    }
    case 'chasm': {
      const filled = o.open();
      ctx.fillStyle = '#0c0a09'; ctx.fillRect(px, py, 32, 32);
      ctx.fillStyle = '#292524'; ctx.fillRect(px, py, 32, 5);
      if (filled) { ctx.fillStyle = '#b45309'; ctx.fillRect(px + 1, py + 6, 30, 22); ctx.fillStyle = '#fbbf24'; ctx.fillRect(px + 1, py + 10, 30, 2); ctx.fillRect(px + 1, py + 22, 30, 2); }
      return true;
    }
    case 'portal': {
      const col = UQ_PORTAL[o.pair] || '#fff';
      ctx.save(); ctx.translate(px + 16, py + 16);
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = col; ctx.globalAlpha = 0.9 - i * 0.25; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 12 - i * 3, 13 - i * 3, now / (500 + i * 200) * (o.end === o.pair ? 1 : -1), 0, 5.2); ctx.stroke(); }
      ctx.restore(); ctx.globalAlpha = 1; ctx.lineWidth = 1;
      return true;
    }
    case 'router': {
      if (typeof drawRouter === 'function') drawRouter(ctx, px, py, now);
      const k = uqRouter(mid, o);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3; ctx.beginPath();
      if (k === '/') { ctx.moveTo(px + 4, py + 28); ctx.lineTo(px + 28, py + 4); } else { ctx.moveTo(px + 4, py + 4); ctx.lineTo(px + 28, py + 28); }
      ctx.stroke(); ctx.lineWidth = 1;
      return true;
    }
  }
  return false;
}

// Lagringer fra før de unike hallene: står du midt i en mesterhall som har fått nytt oppsett, flyttes du til inngangen
// av hallen (prøvelederens rom er uendret). Én gang per lagring.
function gymUniqueRelocate(save) {
  if (!save || (save.flags && save.flags.gym_unique_v1)) return false;
  save.flags = save.flags || {}; save.flags.gym_unique_v1 = true;
  if (!GYM_UNIQUE[save.map]) return false;
  const m = getMap(save.map), st = UQ[save.map], last = st[st.length - 1];
  if (save.x < st[0].ox || save.x > last.ox + UQ_W - 1) return false;
  save.x = st[0].ox; save.y = st[0].oy + UQ_GY; save.lvl = 0;
  return true;
}
