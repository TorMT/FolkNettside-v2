// Siving-Mon – spilldata. Alt innhold ligger her: typer, angrep, arter, ville monstre, trenere, gjenstander.
// Hver by er en linjeforening med sin egen type. Se README.md for reglene når du legger til noe.

// ---------- Typer ----------
const TYPES = {
  HAV:     { name: 'Hav',     color: '#3b82f6', town: 'Mannhullet (marin teknikk)' },
  KJEMI:   { name: 'Kjemi',   color: '#a3e635', town: 'HC (industriell kjemi)' },
  STAL:    { name: 'Stål',    color: '#94a3b8', town: 'Smørekoppen (maskin)' },
  STROM:   { name: 'Strøm',   color: '#facc15', town: 'Omega (elektro)' },
  BERG:    { name: 'Berg',    color: '#a16207', town: 'Berg (geologi og petroleum)' },
  TRE:     { name: 'Tre',     color: '#16a34a', town: 'Aarhønen (bygg)' },
  DATA:    { name: 'Data',    color: '#0ea5e9', town: 'Abakus (datateknologi)' },
  KAPITAL: { name: 'Kapital', color: '#d4a017', town: 'Janus (Indøk)' },
  MORK:    { name: 'Mørk',    color: '#6d28d9', town: 'Dragvoll' },
  IS:      { name: 'Is',      color: '#67e8f9', town: 'sjelden' },
  VANLIG:  { name: 'Vanlig',  color: '#a8a29e', town: 'overalt' },
};
const TYPE_ORDER = ['HAV', 'KJEMI', 'STAL', 'STROM', 'BERG', 'TRE', 'DATA', 'KAPITAL', 'MORK', 'IS', 'VANLIG'];

// TYPE_CHART[angriper][forsvarer] = multiplikator (mangler = 1). Begrunnelse i kommentaren.
const TYPE_CHART = {
  HAV:     { STAL: 2, BERG: 2, KJEMI: 2, HAV: 0.5, TRE: 0.5, IS: 0.5 },          // rust, erosjon, fortynning | trær suger opp vann, frys
  KJEMI:   { STAL: 2, TRE: 2, IS: 2, HAV: 0.5, BERG: 0.5, KJEMI: 0.5 },          // korrosjon, ugressmiddel, veisalt | fortynnet, kalk nøytraliserer
  STAL:    { BERG: 2, IS: 2, TRE: 2, STROM: 2, HAV: 0.5, KJEMI: 0.5, STAL: 0.5 }, // fjellboring, isbryter, motorsag, Faraday-bur
  STROM:   { HAV: 2, DATA: 2, MORK: 2, BERG: 0.5, TRE: 0.5, STAL: 0.5, STROM: 0.5 }, // saltvann leder, overspenning, lyset på | jording, tre isolerer
  BERG:    { STROM: 2, KJEMI: 2, IS: 2, STAL: 0.5, TRE: 0.5 },                    // jording, kalk, steinras | boret, røtter sprenger fjell
  TRE:     { HAV: 2, BERG: 2, TRE: 0.5, KJEMI: 0.5, STAL: 0.5 },                  // suger opp vann, røtter
  DATA:    { STAL: 2, KAPITAL: 2, HAV: 2, STROM: 0.5, DATA: 0.5 },                 // FEM-analyse, algoritmehandel, CFD | overspenning
  KAPITAL: { TRE: 2, BERG: 2, VANLIG: 2, DATA: 0.5, MORK: 0.5, KAPITAL: 0.5 },     // hogger skogen, kjøper gruva, lokker med jobb
  MORK:    { VANLIG: 2, KAPITAL: 2, DATA: 2, STROM: 0.5, MORK: 0.5 },              // skremmer, protest, teknologikritikk | lyset slås på
  IS:      { HAV: 2, TRE: 2, STAL: 0.5, KJEMI: 0.5, IS: 0.5 },                    // fryser, frost
  VANLIG:  {},
};
function typeMult(atk, def) { return (TYPE_CHART[atk] || {})[def] ?? 1; }

// ---------- Angrep ----------
// heal: andel av maks-HP brukeren får tilbake (power 0)
const MOVES = {
  dask:       { name: 'Dask',               type: 'VANLIG', power: 35, acc: 100 },
  bitt:       { name: 'Bitt',               type: 'VANLIG', power: 50, acc: 95 },
  takebrol:   { name: 'Tåkebrøl',           type: 'VANLIG', power: 70, acc: 90 },   // Tåkeluren
  rapport:    { name: 'Rapportstrikk',      type: 'VANLIG', power: 80, acc: 90 },   // Marine Pinnar
  skal:       { name: 'Skål!',              type: 'VANLIG', power: 0,  acc: 100, heal: 0.4 }, // Ølbryggerlauget
  sprut:      { name: 'Sprut',              type: 'HAV',    power: 40, acc: 100 },
  bolge:      { name: 'Bølgeslag',          type: 'HAV',    power: 65, acc: 95 },
  slamming:   { name: 'Slamming',           type: 'HAV',    power: 85, acc: 85 },
  tsunami:    { name: 'Tsunami',            type: 'HAV',    power: 100, acc: 75 },
  syre:       { name: 'Syresprut',          type: 'KJEMI',  power: 40, acc: 100 },
  gjaering:   { name: 'Gjæring',            type: 'KJEMI',  power: 65, acc: 95 },
  katalyse:   { name: 'Katalyse',           type: 'KJEMI',  power: 85, acc: 85 },
  pyro:       { name: 'Pyroshow',           type: 'KJEMI',  power: 100, acc: 75 },  // Pyrogruppen
  propell:    { name: 'Propellslag',        type: 'STAL',   power: 40, acc: 100 },
  kavitasjon: { name: 'Kavitasjon',         type: 'STAL',   power: 65, acc: 95 },
  tannhjul:   { name: 'Tannhjulkvern',      type: 'STAL',   power: 85, acc: 85 },
  sveis:      { name: 'Sveiseflamme',       type: 'STAL',   power: 100, acc: 75 },
  stot:       { name: 'Støt',               type: 'STROM',  power: 40, acc: 100 },
  lyn:        { name: 'Lynpuls',            type: 'STROM',  power: 65, acc: 95 },
  hoyspent:   { name: 'Høyspent',           type: 'STROM',  power: 85, acc: 85 },
  tesla:      { name: 'Teslaspole',         type: 'STROM',  power: 100, acc: 75 },
  grus:       { name: 'Grus',               type: 'BERG',   power: 40, acc: 100 },
  geohammer:  { name: 'Geologhammer',       type: 'BERG',   power: 65, acc: 95 },
  salve:      { name: 'Sprengsalve',        type: 'BERG',   power: 85, acc: 85 },
  ras:        { name: 'Steinras',           type: 'BERG',   power: 100, acc: 75 },
  spire:      { name: 'Spire',              type: 'TRE',    power: 40, acc: 100 },
  rot:        { name: 'Rotfeste',           type: 'TRE',    power: 65, acc: 95 },
  limtre:     { name: 'Limtrebjelke',       type: 'TRE',    power: 85, acc: 85 },
  stormfall:  { name: 'Stormfall',          type: 'TRE',    power: 100, acc: 75 },
  foto:       { name: 'Fotosyntese',        type: 'TRE',    power: 0,  acc: 100, heal: 0.4 },
  debug:      { name: 'Debug',              type: 'DATA',   power: 40, acc: 100 },
  lokke:      { name: 'Uendelig løkke',     type: 'DATA',   power: 65, acc: 95 },
  cfd:        { name: 'CFD-simulering',     type: 'DATA',   power: 85, acc: 85 },
  overflow:   { name: 'Stack overflow',     type: 'DATA',   power: 100, acc: 75 },
  utbytte:    { name: 'Utbytte',            type: 'KAPITAL', power: 40, acc: 100 },
  rente:      { name: 'Rentes rente',       type: 'KAPITAL', power: 65, acc: 95 },
  oppkjop:    { name: 'Fiendtlig oppkjøp',  type: 'KAPITAL', power: 85, acc: 85 },
  krakk:      { name: 'Børskrakk',          type: 'KAPITAL', power: 100, acc: 75 },
  skygge:     { name: 'Skyggeslag',         type: 'MORK',   power: 40, acc: 100 },
  protest:    { name: 'Protestmarsj',       type: 'MORK',   power: 65, acc: 95 },
  dekonstr:   { name: 'Dekonstruksjon',     type: 'MORK',   power: 85, acc: 85 },
  krise:      { name: 'Eksistensiell krise', type: 'MORK',  power: 100, acc: 75 },
  rim:        { name: 'Rimfrost',           type: 'IS',     power: 40, acc: 100 },
  hagl:       { name: 'Haglbyge',           type: 'IS',     power: 65, acc: 95 },
  isbryter:   { name: 'Isbryter',           type: 'IS',     power: 85, acc: 85 },
  polarnatt:  { name: 'Polarnatt',          type: 'IS',     power: 100, acc: 75 },
};

// Angrep hver type lærer, og på hvilket nivå. Alle arter lærer også VANLIG-angrepene.
const MOVE_POOL = {
  VANLIG: [[1, 'dask'], [7, 'bitt'], [21, 'takebrol']],
  HAV:     [[1, 'sprut'],   [14, 'bolge'],      [28, 'slamming'],  [40, 'tsunami']],
  KJEMI:   [[1, 'syre'],    [14, 'gjaering'],   [28, 'katalyse'],  [40, 'pyro']],
  STAL:    [[1, 'propell'], [14, 'kavitasjon'], [28, 'tannhjul'],  [40, 'sveis']],
  STROM:   [[1, 'stot'],    [14, 'lyn'],        [28, 'hoyspent'],  [40, 'tesla']],
  BERG:    [[1, 'grus'],    [14, 'geohammer'],  [28, 'salve'],     [40, 'ras']],
  TRE:     [[1, 'spire'],   [14, 'rot'],        [28, 'limtre'],    [40, 'stormfall']],
  DATA:    [[1, 'debug'],   [14, 'lokke'],      [28, 'cfd'],       [40, 'overflow']],
  KAPITAL: [[1, 'utbytte'], [14, 'rente'],      [28, 'oppkjop'],   [40, 'krakk']],
  MORK:    [[1, 'skygge'],  [14, 'protest'],    [28, 'dekonstr'],  [40, 'krise']],
  IS:      [[1, 'rim'],     [14, 'hagl'],       [28, 'isbryter'],  [40, 'polarnatt']],
};

// ---------- Arter (Siving-dex) ----------
// Én linje = en utviklingsrekke. evo = nivåene der den utvikler seg (ett tall per steg).
// profile: balanced | tank | fast | strong | glass. shape/color: plassholder-tegning til sprites finnes.
// extra: ekstra angrep [[nivå, angrep]]. rare: sjeldnere og vanskeligere å fange.
// Dex-nummer: typens plass i TYPE_ORDER × 100 + rekkefølge i lista (Hav #101–, Kjemi #201– ...).
// LEGG BARE TIL NYE LINJER NEDERST I EN TYPE – da endres ingen nummer i lagrede spill.
const DEX = {
  HAV: [
    { line: ['Bølgis', 'Slammerok', 'Tsunamox'], evo: [16, 34], profile: 'balanced', shape: 'blob', color: '#60a5fa' },
    { line: ['Krillo', 'Krillmaster'], evo: [18], profile: 'fast', shape: 'fish', color: '#fb923c' },
    { line: ['Torsko', 'Skreiko'], evo: [20], profile: 'balanced', shape: 'fish', color: '#a3e635' },
    { line: ['Tanghest'], profile: 'fast', shape: 'eel', color: '#34d399' },
    { line: ['Dypglo', 'Abyssalux'], evo: [30], profile: 'glass', shape: 'angler', color: '#4c1d95' },
    { line: ['Brennmanet'], profile: 'glass', shape: 'jelly', color: '#f87171' },
    { line: ['Sjøpølsus'], profile: 'tank', shape: 'blob', color: '#7c2d12' },
    { line: ['Bardehvalp', 'Blåhvalen'], evo: [36], profile: 'tank', shape: 'blob', color: '#1e3a8a', rare: true },
    { line: ['Mannhullmonsteret'], profile: 'strong', shape: 'angler', color: '#0f172a', rare: true, legendary: true },
  ],
  KJEMI: [
    { line: ['Humlebobl', 'Bryggmester'], evo: [26], profile: 'balanced', shape: 'blob', color: '#fcd34d', extra: [[10, 'skal']] },
    { line: ['Reagentus', 'Katalyx', 'Polymerion'], evo: [18, 36], profile: 'glass', shape: 'flask', color: '#84cc16' },
    { line: ['Syrling', 'Ætsiform'], evo: [24], profile: 'fast', shape: 'drop', color: '#bef264' },
    { line: ['Pipettus'], profile: 'fast', shape: 'flask', color: '#d9f99d' },
    { line: ['Smellbong', 'Pyroklast'], evo: [28], profile: 'strong', shape: 'star', color: '#f97316' },
    { line: ['Molekylo'], profile: 'balanced', shape: 'star', color: '#4d7c0f' },
    { line: ['Bunsius'], profile: 'glass', shape: 'flask', color: '#2563eb' },
  ],
  STAL: [
    { line: ['Propello', 'Turbinox', 'Azipodon'], evo: [16, 34], profile: 'balanced', shape: 'prop', color: '#94a3b8' },
    { line: ['Tannhjulio', 'Girkassen'], evo: [28], profile: 'tank', shape: 'gear', color: '#9ca3af' },
    { line: ['Smøris', 'Smøremester'], evo: [26], profile: 'fast', shape: 'drop', color: '#d4d4d8' },
    { line: ['Boltix'], profile: 'balanced', shape: 'gear', color: '#71717a' },
    { line: ['Dreibenkus', 'CNC-kolossen'], evo: [32], profile: 'strong', shape: 'block', color: '#52525b' },
    { line: ['Sveisbit'], profile: 'glass', shape: 'star', color: '#e2e8f0' },
    { line: ['Ankris'], profile: 'tank', shape: 'horn', color: '#334155' },
  ],
  STROM: [
    { line: ['Glimmanet', 'Volturion', 'Teslamanet'], evo: [16, 34], profile: 'balanced', shape: 'jelly', color: '#fde047' },
    { line: ['Ampæl', 'Megaamp'], evo: [28], profile: 'fast', shape: 'eel', color: '#ca8a04' },
    { line: ['Spolex', 'Transformon'], evo: [30], profile: 'tank', shape: 'coil', color: '#f59e0b' },
    { line: ['Diodix'], profile: 'glass', shape: 'star', color: '#fef08a' },
    { line: ['Kondensatus', 'Superkondis'], evo: [26], profile: 'balanced', shape: 'coil', color: '#eab308' },
    { line: ['Loddeling'], profile: 'fast', shape: 'drop', color: '#a16207' },   // Omega verksted
    { line: ['Kortslutt'], profile: 'strong', shape: 'star', color: '#facc15' },
  ],
  BERG: [
    { line: ['Malmus', 'Gruvgolem'], evo: [30], profile: 'tank', shape: 'rock', color: '#92400e' },
    { line: ['Kobberkis', 'Rørosaurus'], evo: [32], profile: 'strong', shape: 'rock', color: '#c2410c' },   // Røros-hytta
    { line: ['Grusling', 'Moreneklump'], evo: [24], profile: 'balanced', shape: 'rock', color: '#a8a29e' },
    { line: ['Geodus'], profile: 'glass', shape: 'star', color: '#a855f7' },
    { line: ['Kvartsix', 'Krystallion'], evo: [30], profile: 'fast', shape: 'star', color: '#e9d5ff' },
    { line: ['Sprengladd'], profile: 'strong', shape: 'block', color: '#7f1d1d' },
    { line: ['Magmatix'], profile: 'glass', shape: 'rock', color: '#dc2626' },
    { line: ['Solskinnsgnom'], profile: 'balanced', shape: 'blob', color: '#fde68a', rare: true },        // Solskinnshytta
  ],
  TRE: [
    { line: ['Spirling', 'Limtreant', 'Massivtrus'], evo: [22, 40], profile: 'tank', shape: 'tree', color: '#4ade80', extra: [[18, 'foto']] },
    { line: ['Mosegrodd'], profile: 'tank', shape: 'blob', color: '#65a30d' },
    { line: ['Bjørkis', 'Bjørkemor'], evo: [28], profile: 'balanced', shape: 'tree', color: '#f5f5f4' },
    { line: ['Konglis'], profile: 'fast', shape: 'rock', color: '#78350f' },
    { line: ['Grantroll', 'Selbugran'], evo: [32], profile: 'strong', shape: 'tree', color: '#14532d' },  // Aarhønehytta i Selbu
    { line: ['Taresprett'], profile: 'fast', shape: 'eel', color: '#3f6212' },
    { line: ['Soppolin', 'Mykorrhiza'], evo: [30], profile: 'glass', shape: 'mush', color: '#b45309', extra: [[16, 'foto']] },
  ],
  DATA: [
    { line: ['Bitling', 'Kompilox', 'Kvantorius'], evo: [20, 38], profile: 'glass', shape: 'block', color: '#38bdf8' },
    { line: ['Bugsy', 'Segfaulter'], evo: [30], profile: 'fast', shape: 'bug', color: '#22d3ee' },
    { line: ['Pikselus'], profile: 'fast', shape: 'block', color: '#f472b6' },
    { line: ['Cachemus'], profile: 'balanced', shape: 'blob', color: '#7dd3fc' },
    { line: ['Rekursilla'], profile: 'glass', shape: 'coil', color: '#0284c7' },
    { line: ['Klikkus', 'Mekklakk'], evo: [28], profile: 'strong', shape: 'block', color: '#334155' },
    { line: ['Stackoverflox'], profile: 'strong', shape: 'star', color: '#f97316' },
    { line: ['Abakulus'], profile: 'balanced', shape: 'gear', color: '#ef4444' },
  ],
  KAPITAL: [
    { line: ['Kronekrabbe', 'Utbyttus'], evo: [34], profile: 'balanced', shape: 'crab', color: '#d4a017' },
    { line: ['Excelfant', 'Pivotfant'], evo: [32], profile: 'tank', shape: 'blob', color: '#16a34a' },
    { line: ['Børsløven'], profile: 'strong', shape: 'horn', color: '#b45309' },
    { line: ['Kaffekonsulent', 'Partneron'], evo: [34], profile: 'fast', shape: 'drop', color: '#1e293b' },
    { line: ['Startupling', 'Enhjørningen'], evo: [36], profile: 'glass', shape: 'horn', color: '#f0abfc', rare: true },
    { line: ['Bindelius'], profile: 'balanced', shape: 'coil', color: '#0f766e' },   // Bindeleddet
    { line: ['Dressur'], profile: 'tank', shape: 'block', color: '#1e3a8a' },
  ],
  MORK: [
    { line: ['Pensumspøkelse', 'Eksamensgast'], evo: [38], profile: 'glass', shape: 'ghost', color: '#7c3aed' },
    { line: ['Skyggefilosof', 'Eksistensio'], evo: [38], profile: 'balanced', shape: 'blob', color: '#581c87' },
    { line: ['Kaffeskygge'], profile: 'fast', shape: 'drop', color: '#292524' },
    { line: ['Kontinuasjonsgast'], profile: 'tank', shape: 'ghost', color: '#3b0764' },
    { line: ['Hybelrotte', 'Kollektivrotte'], evo: [32], profile: 'fast', shape: 'blob', color: '#57534e' },
    { line: ['Protestkråke'], profile: 'glass', shape: 'bird', color: '#111827' },
    { line: ['Deadlinedemon', 'Masterdemon'], evo: [40], profile: 'strong', shape: 'horn', color: '#4c0519' },
  ],
  IS: [
    { line: ['Kobbis', 'Isbjørnis'], evo: [34], profile: 'tank', shape: 'blob', color: '#e0f2fe' },
    { line: ['Rimfrostling'], profile: 'glass', shape: 'star', color: '#bae6fd' },
    { line: ['Isflak', 'Isbryterus'], evo: [30], profile: 'strong', shape: 'block', color: '#7dd3fc' },
    { line: ['Lomvis'], profile: 'fast', shape: 'bird', color: '#0c4a6e' },
    { line: ['Trondheimsglatt'], profile: 'fast', shape: 'drop', color: '#cffafe' },
    { line: ['Snøfreser'], profile: 'strong', shape: 'gear', color: '#f97316' },
  ],
  VANLIG: [
    { line: ['Luris', 'Tåkelurven'], evo: [24], profile: 'strong', shape: 'horn', color: '#fdba74' },      // Tåkeluren
    { line: ['Garnøgle', 'Pinnarax'], evo: [22], profile: 'tank', shape: 'yarn', color: '#f0abfc', extra: [[16, 'rapport']] }, // Marine Pinnar
    { line: ['Fadderling', 'Faddermor'], evo: [20], profile: 'balanced', shape: 'blob', color: '#fda4af' },
    { line: ['Lesesalus'], profile: 'tank', shape: 'block', color: '#d6d3d1' },
    { line: ['Kantinemåke'], profile: 'fast', shape: 'bird', color: '#f1f5f9' },
    { line: ['Bysykkelen'], profile: 'fast', shape: 'gear', color: '#16a34a' },
    { line: ['Teaterlus', 'Primadonna'], evo: [26], profile: 'glass', shape: 'mask', color: '#fca5a5' },    // MIT
    { line: ['Golfballen'], profile: 'balanced', shape: 'yarn', color: '#ffffff' },                         // MGK
  ],
};

const PROFILES = { balanced: [1, 1, 1, 1], tank: [1.3, 0.9, 1.3, 0.5], fast: [0.85, 1.05, 0.75, 1.35], strong: [1.1, 1.35, 0.9, 0.65], glass: [0.8, 1.3, 0.7, 1.2] };

// Bygger SPECIES (id -> art) og ID (navn -> id) fra DEX.
const SPECIES = {}, ID = {};
for (const [ti, type] of TYPE_ORDER.entries()) {
  let n = 1;
  for (const def of DEX[type] || []) {
    const ids = def.line.map(() => (ti + 1) * 100 + n++);
    def.line.forEach((name, stage) => {
      const stages = def.line.length;
      // Totalstat (hp+ang+fors+fart): stiger med utviklingstrinn; arter uten utvikling ligger midt imellom.
      let total = stages === 1 ? 270 : stages === 2 ? [215, 315][stage] : [200, 265, 335][stage];
      if (def.rare) total += 25;
      if (def.legendary) total = 380;
      const w = PROFILES[def.profile] || PROFILES.balanced, ws = w.reduce((a, b) => a + b, 0);
      const learn = [...MOVE_POOL.VANLIG, ...(MOVE_POOL[type] || []), ...(def.extra || [])].sort((a, b) => a[0] - b[0]);
      SPECIES[ids[stage]] = {
        name, type, shape: def.shape, color: def.color, sprite: def.sprite,
        base: w.map(x => Math.round(total * x / ws)),
        catchRate: def.legendary ? 0.03 : Math.max(0.08, (def.rare ? 0.35 : 0.75) - stage * 0.25),
        xp: Math.round(total * 0.25),
        learn,
        evo: def.evo && stage < stages - 1 ? [def.evo[stage], ids[stage + 1]] : null,
      };
      ID[name] = ids[stage];
    });
  }
}

const STARTERS = ['Bølgis', 'Propello', 'Glimmanet'];

// ---------- Ville monstre ----------
// Soner (plassert i world.js) → [navn, minNivå, maksNivå, vekt]. Nivåene stiger utover i spillet.
const ENCOUNTERS = {
  dyprenna:    [['Krillo', 2, 4, 35], ['Torsko', 3, 5, 25], ['Tanghest', 3, 5, 15], ['Sjøpølsus', 3, 5, 10], ['Dypglo', 4, 6, 10], ['Kobbis', 4, 5, 5]],
  rute1:       [['Torsko', 4, 7, 20], ['Luris', 4, 7, 20], ['Garnøgle', 4, 7, 20], ['Humlebobl', 5, 8, 15], ['Fadderling', 4, 7, 15], ['Kantinemåke', 5, 8, 10]],
  rute2:       [['Humlebobl', 9, 12, 20], ['Reagentus', 9, 12, 20], ['Syrling', 9, 12, 15], ['Smøris', 10, 13, 15], ['Pipettus', 10, 13, 15], ['Golfballen', 9, 12, 15]],
  rute3:       [['Tannhjulio', 13, 17, 20], ['Smøris', 13, 16, 15], ['Boltix', 13, 16, 15], ['Ampæl', 14, 17, 20], ['Kondensatus', 14, 17, 15], ['Lesesalus', 13, 16, 15]],
  rute4:       [['Spolex', 17, 21, 20], ['Ampæl', 17, 21, 15], ['Diodix', 18, 21, 15], ['Grusling', 17, 21, 20], ['Malmus', 18, 22, 15], ['Isflak', 18, 21, 10], ['Bysykkelen', 17, 21, 5]],
  rute5:       [['Malmus', 21, 25, 20], ['Kobberkis', 21, 25, 15], ['Kvartsix', 22, 25, 15], ['Spirling', 21, 25, 20], ['Bjørkis', 22, 25, 15], ['Mosegrodd', 22, 26, 10], ['Solskinnsgnom', 23, 25, 5]],
  rute6:       [['Spirling', 25, 29, 15], ['Grantroll', 25, 29, 15], ['Soppolin', 26, 29, 15], ['Bitling', 25, 29, 20], ['Bugsy', 26, 29, 20], ['Cachemus', 25, 29, 15]],
  rute7:       [['Bitling', 29, 33, 15], ['Klikkus', 29, 33, 15], ['Rekursilla', 30, 33, 10], ['Kronekrabbe', 29, 33, 20], ['Excelfant', 30, 34, 20], ['Kaffekonsulent', 30, 33, 15], ['Startupling', 31, 33, 5]],
  havet:       [['Krillmaster', 18, 24, 25], ['Brennmanet', 18, 24, 25], ['Skreiko', 20, 25, 20], ['Abyssalux', 22, 26, 15], ['Lomvis', 20, 24, 10], ['Bardehvalp', 20, 24, 5]],
  dragvoll:    [['Pensumspøkelse', 32, 36, 25], ['Skyggefilosof', 32, 36, 20], ['Kaffeskygge', 32, 35, 20], ['Hybelrotte', 32, 35, 15], ['Protestkråke', 33, 36, 10], ['Deadlinedemon', 34, 37, 7], ['Kontinuasjonsgast', 35, 38, 3]],
  hovedplenen: [['Isbjørnis', 38, 42, 10], ['Megaamp', 38, 42, 12], ['Gruvgolem', 38, 42, 12], ['Bjørkemor', 38, 42, 12], ['Segfaulter', 38, 42, 12], ['Utbyttus', 38, 42, 12], ['Smøremester', 38, 42, 12], ['Primadonna', 38, 42, 12], ['Blåhvalen', 40, 43, 4], ['Mannhullmonsteret', 45, 45, 2]],
};

// ---------- Gjenstander ----------
// kind: ball (fangst, mult = fangstbonus), heal (hp), revive (andel av maks-HP).
// price i kroner i SiT-kiosken; unlock = antall merker før kiosken selger den.
const ITEMS = {
  nett:    { name: 'Planktonnett',   kind: 'ball',   mult: 1,   price: 200, unlock: 0, info: 'Fanger ville Siving-Mon' },
  tral:    { name: 'Trålnett',       kind: 'ball',   mult: 1.5, price: 600, unlock: 2, info: 'Bedre fangst' },
  snurpe:  { name: 'Snurpenot',      kind: 'ball',   mult: 2.2, price: 1200, unlock: 5, info: 'Nesten ingen slipper unna' },
  kaffe:   { name: 'Kontorkaffe',    kind: 'heal',   hp: 25,    price: 150, unlock: 0, info: 'Gir 25 HP' },
  energi:  { name: 'Energidrikk',    kind: 'heal',   hp: 70,    price: 400, unlock: 2, info: 'Gir 70 HP' },
  middag:  { name: 'Kantinemiddag',  kind: 'heal',   hp: 9999,  price: 900, unlock: 5, info: 'Full HP' },
  fadder:  { name: 'Fadderhjelp',    kind: 'revive', ratio: 0.5, price: 1000, unlock: 3, info: 'Vekker en besvimt Siving-Mon med halv HP' },
};
const START_BAG = { nett: 5, kaffe: 3 };
const START_MONEY = 1000;

// ---------- Trenere ----------
// team: [[navn, nivå]]. Navnet vises som «X utfordrer deg til kamp!». Bruk det folk kaller seg selv.
// money: kroner etter seier (standard = høyeste nivå × 25). Trenere som står og ser i en retning
// utfordrer deg når du går inn i synsfeltet deres (inntil 4 ruter).
const TRAINERS = {
  // Tyholt – manhulitter fra Mannhullets undergrupper
  luren:    { name: 'Manhulitt fra Tåkeluren', team: [['Luris', 4]], intro: 'BÆÆÆÆ! Hørte du ikke tåkeluren?', lose: 'Ok, du hørte den.' },
  pinnar:   { name: 'Manhulitt fra Marine Pinnar', team: [['Garnøgle', 5]], intro: 'Jeg har akkurat lagt opp masker. Klar?', lose: 'Nå mistet jeg en maske...' },
  mit:      { name: 'Manhulitt fra MIT', team: [['Teaterlus', 5], ['Luris', 5]], intro: 'Mannhullets interne Teater presenterer: din undergang!', lose: 'Teppefall.' },
  sekstant: { name: 'Manhulitt fra Sekstanten', team: [['Krillo', 6], ['Torsko', 6]], intro: 'Jeg kodet nettsiden. Jeg kan kode deg ut av kampen også.', lose: '404: seier ikke funnet.' },
  dapt:     { name: 'Nydøpt manhulitt', team: [['Krillo', 5], ['Tanghest', 5]], intro: 'Jeg ble nettopp døpt i fiskeslo i Ravnkloa. Ingenting skremmer meg nå!', lose: 'Jeg lukter fortsatt fisk...' },
  // Rute 1 – Mannhullet-folk og Ægir
  lauget:   { name: 'Manhulitt fra Ølbryggerlauget', team: [['Humlebobl', 6], ['Torsko', 6]], intro: 'Lauget tester årets brygg på deg!', lose: 'Skål for en god kamp.' },
  mgk:      { name: 'Manhulitt fra MGK', team: [['Golfballen', 7], ['Torsko', 7]], intro: 'Fore! Marin Golfklubb tar ingen fanger.', lose: 'Rett i vannhinderet.' },
  aegir1:   { name: 'Havbruker fra Ægir', team: [['Torsko', 7], ['Dypglo', 7]], intro: 'Dere marinere bygger båtene, vi fyller merdene!', lose: 'Laksen min rømte...' },
  aegir2:   { name: 'Ægir-student med vaders', team: [['Krillo', 7], ['Sjøpølsus', 8]], intro: 'Jeg skal bare sjekke lusetallet først. Ok, kamp!', lose: 'Tilbake til merdkanten.' },
  // HC – chemikere
  chem1:    { name: 'Chemiker på vei til Kjellern', team: [['Humlebobl', 9], ['Reagentus', 9]], intro: 'Kjellern åpner snart, så dette går fort!', lose: 'Jeg trenger en på Kjellern etter dette.' },
  chem2:    { name: 'Chemiker i labfrakk', team: [['Pipettus', 10], ['Syrling', 10]], intro: 'Vernebriller på! Denne reaksjonen er eksoterm.', lose: 'Utbyttet ble 3 %.' },
  chem3:    { name: 'Chemiker som planlegger Vinterblotet', team: [['Molekylo', 11], ['Humlebobl', 11]], intro: 'Jubileumsuka trenger frivillige. Taper du, melder du deg!', lose: 'Ok, jeg finner noen andre.' },
  pyro:     { name: 'Chemiker fra Pyrogruppen', team: [['Smellbong', 11], ['Bunsius', 12]], intro: 'Smell, lys og flammer – la oss se hva du tåler!', lose: 'Det var en blindgjenger.' },
  medisin:  { name: 'Søt medisinstudent', team: [['Fadderling', 11], ['Pipettus', 12]], intro: 'Jeg har vakt om en time, så dette blir kjapt.', lose: 'Jeg skriver ut en resept på mer trening.' },
  // Smørekoppen
  smor1:    { name: 'Smørekopp i kjeledress', team: [['Smøris', 14], ['Boltix', 14]], intro: 'Har du riktig toleranse på lagrene dine?', lose: 'H7/g6, du passet perfekt.' },
  smor2:    { name: 'Smørekopp med skyvelære', team: [['Tannhjulio', 15], ['Dreibenkus', 15]], intro: 'Jeg måler deg til hundredels millimeter.', lose: 'Utenfor toleransen. Min.' },
  smor3:    { name: 'Smørekopp fra Hypatia', team: [['Sveisbit', 16], ['Ankris', 16]], intro: 'Verkstedet er mitt. Klar for en runde?', lose: 'Godt sveiset, det der.' },
  // Rute 3 og Omega
  omega1:   { name: 'Omega-broder med loddebolt', team: [['Loddeling', 18], ['Ampæl', 18]], intro: 'Sct. Omega Broderskab hilser – med 350 grader.', lose: 'Kald lodding. Typisk.' },
  omega2:   { name: 'Omega-broder som mistet en kondensator', team: [['Kondensatus', 19], ['Diodix', 19]], intro: 'Har du sett en 100 µF elektrolytt? Nei? Kamp!', lose: 'Den sto feil vei uansett.' },
  omega3:   { name: 'Omega-broder fra Elektro-bygget', team: [['Spolex', 20], ['Kortslutt', 20]], intro: 'Vi kaller det ikke strøm, vi kaller det livsstil.', lose: 'Sikringen gikk.' },
  // Rute 4 – lang vei sørover
  r4a:      { name: 'Ingeniørgeolog med kompass', team: [['Grusling', 19], ['Malmus', 20]], intro: 'Strøk og fall! Vet du hva det betyr?', lose: 'Jeg gikk meg bort i kartet.' },
  r4b:      { name: 'Bergmann på vei til Røros-hytta', team: [['Kobberkis', 21], ['Kvartsix', 21]], intro: 'Solskinnshytta venter, men først deg.', lose: 'Ses på Røros!' },
  r4c:      { name: 'Fysmat-student', team: [['Diodix', 21], ['Rekursilla', 21]], intro: 'Jeg har allerede regnet ut at jeg vinner.', lose: 'Fortegnsfeil.' },
  // Berg
  berg1:    { name: 'Bergmann med geologhammer', team: [['Geodus', 23], ['Malmus', 24]], intro: 'Alt er stein hvis du slår hardt nok.', lose: 'Feil bergart.' },
  berg2:    { name: 'Bergmann i kjeledress', team: [['Sprengladd', 24], ['Grusling', 24]], intro: 'Fyr i hullet!', lose: 'Forsager.' },
  // Rute 5 og Aarhønen
  aar1:     { name: 'Aarhøne på vei til Aarhønekroa', team: [['Bjørkis', 26], ['Spirling', 26]], intro: 'Kroa åpner snart. En rask kamp først?', lose: 'Jeg tar en ekstra på kroa nå.' },
  aar2:     { name: 'Aarhøne fra hytta i Selbu', team: [['Grantroll', 27], ['Mosegrodd', 27]], intro: 'Selbu-gran slår alt.', lose: 'Rotråte.' },
  aar3:     { name: 'Byggstudent med hjelm', team: [['Konglis', 28], ['Limtreant', 28]], intro: 'Betongen må herde i 28 døgn. Jeg trenger bare én kamp.', lose: 'Riss i forskalingen...' },
  // Rute 6 og Abakus
  abakus1:  { name: 'Abakule uten søvn', team: [['Bitling', 29], ['Bugsy', 29]], intro: 'Det funker på min maskin!', lose: 'Segmentation fault (core dumped).' },
  abakus2:  { name: 'Abakule med mekanisk tastatur', team: [['Klikkus', 30], ['Pikselus', 30]], intro: 'KLIKK KLAKK KLIKK. Kamp!', lose: 'Feil bryter.' },
  abakus3:  { name: 'Abakule på vei til revyen', team: [['Cachemus', 31], ['Kompilox', 31]], intro: 'Jeg øver på revynummeret mitt – på deg!', lose: 'Ingen latter i salen.' },
  // Rute 7 og Janus
  janus1:   { name: 'Januser med dress', team: [['Kronekrabbe', 32], ['Dressur', 32]], intro: 'La oss se på dette som en business case.', lose: 'Jeg tar det med i LinkedIn-innlegget.' },
  janus2:   { name: 'Januser fra Bindeleddet', team: [['Bindelius', 33], ['Kaffekonsulent', 33]], intro: 'Vi kobler studenter og næringsliv. Og deg med nederlag.', lose: 'Nettverket mitt svikter meg.' },
  janus3:   { name: 'Januser på vei til KarriereDagene', team: [['Excelfant', 34], ['Børsløven', 34]], intro: 'Jeg har tre intervjuer i morgen. Dette er oppvarming.', lose: 'Jeg nevner deg ikke i intervjuet.' },
  // Dragvoll
  dragv1:   { name: 'Protesterende Dragvolling', team: [['Protestkråke', 33], ['Skyggefilosof', 34]], intro: 'Ned med Gløshaugen-hegemoniet!', lose: 'Dette skal jeg skrive en kronikk om.' },
  dragv2:   { name: 'Filosofistudent i skyggen', team: [['Pensumspøkelse', 35], ['Skyggefilosof', 35]], intro: 'Men hva ER egentlig en kamp?', lose: 'Kanskje tapet aldri fant sted.' },
  dragv3:   { name: 'Mastergrad i 9. år', team: [['Kaffeskygge', 36], ['Kontinuasjonsgast', 36], ['Hybelrotte', 37]], intro: 'Jeg har vært her lenger enn bygningen.', lose: 'Kanskje jeg leverer neste semester.' },
  dragv4:   { name: 'Psykologistudent', team: [['Deadlinedemon', 37], ['Kaffeskygge', 37]], intro: 'Hvordan føles det å tape? Fortell.', lose: 'Interessant. Veldig interessant.' },

  // Stripa – standene på Gløshaugen
  s_tekna:   { name: 'TEKNA-student på stand', team: [['Dressur', 38], ['Bindelius', 38]], intro: 'Har du meldt deg inn i TEKNA? Nei? Da tar vi en kamp.', lose: 'Gratis studentmedlemskap, bare så du vet.' },
  s_samf:    { name: 'Samfundet-verver', team: [['Teaterlus', 38], ['Kantinemåke', 39]], intro: 'Bli frivillig på Samfundet! Etter at jeg har slått deg.', lose: 'Vi ses på Edgar.' },
  s_uka:     { name: 'UKA-frivillig', team: [['Primadonna', 39], ['Tåkelurven', 39]], intro: 'Billettene til UKA går fort. Det gjør du også.', lose: 'Kom på konsert likevel!' },
  s_isfit:   { name: 'ISFiT-frivillig', team: [['Lomvis', 39], ['Bjørkemor', 39]], intro: 'Verdens største studentfestival med tema – deg.', lose: 'Fred og fordragelighet.' },
  s_ntnui:   { name: 'NTNUI-verver', team: [['Bysykkelen', 39], ['Faddermor', 40]], intro: 'Hu og hei! Én kamp, og så melder du deg på orientering.', lose: 'Du trenger kondis.' },
  s_revolve: { name: 'Revolve-medlem', team: [['Turbinox', 40], ['Megaamp', 40]], intro: 'Vi bygger racerbil. Du er bare en fartsdump.', lose: 'Vi taper sjelden på Formula Student.' },
  s_orbit:   { name: 'Orbit-medlem', team: [['Kompilox', 40], ['Superkondis', 40]], intro: 'Satellitten vår går i bane. Du går i bakken.', lose: 'Signal tapt.' },
  s_dusken:  { name: 'Journalist fra Under Dusken', team: [['Pikselus', 40], ['Eksistensio', 41]], intro: 'Kan jeg få en kommentar etter at du har tapt?', lose: 'Ingen kommentar.' },
  s_kantine: { name: 'Student som skal rekke forelesning', team: [['Kantinemåke', 41], ['Kaffeskygge', 41]], intro: 'Jeg har fire minutter til S2. Fort!', lose: 'Kommer for sent uansett.' },

  // Gymmer – én prøve per linjeforening, knyttet til faget
  gym1: { name: 'Bassengsjefen i Havbassenget', gym: 1, badge: 'Bølgemerket', place: 'Havbassenget på Tyholt',
          team: [['Torsko', 10], ['Tanghest', 11], ['Dypglo', 12]], intro: 'Ingen består marin uten å ha kjørt modellforsøk. Vis meg hva laget ditt tåler i bølgene!', lose: 'Modellen kantret ikke. Bølgemerket er ditt!' },
  gym2: { name: 'Labveilederen i organisk', gym: 2, badge: 'Erlenmeyermerket', place: 'Laboratoriet i Kjemiblokkene',
          team: [['Syrling', 14], ['Reagentus', 15], ['Katalyx', 17]], intro: 'Labeksamen! Ett feil trinn i syntesen, og alt eksploderer.', lose: 'Rent produkt. Du har fortjent Erlenmeyermerket.' },
  gym3: { name: 'Verkstedmesteren', gym: 3, badge: 'Tannhjulmerket', place: 'Verkstedhallen',
          team: [['Smøris', 18], ['Boltix', 19], ['Tannhjulio', 21]], intro: 'Verkstedkurset er ikke bestått før du har dreid din egen aksel.', lose: 'Innenfor toleransen. Tannhjulmerket er ditt!' },
  gym4: { name: 'Labingeniøren på høyspentlaben', gym: 4, badge: 'Lynmerket', place: 'Høyspenningslaben i Elektro-bygget',
          team: [['Kondensatus', 22], ['Ampæl', 23], ['Volturion', 25]], intro: 'Hold avstand til buen. Klarer du spenningen?', lose: 'Ingen overslag. Lynmerket er ditt!' },
  gym5: { name: 'Feltkurslederen', gym: 5, badge: 'Geologhammermerket', place: 'Feltkurset',
          team: [['Kvartsix', 26], ['Kobberkis', 27], ['Gruvgolem', 29]], intro: 'Feltkurs i regn og sludd. Bare de seigeste overlever.', lose: 'Du kartla hele fjellet. Geologhammermerket er ditt!' },
  gym6: { name: 'Byggelederen i trebyggerverkstedet', gym: 6, badge: 'Limtremerket', place: 'Trebyggerverkstedet',
          team: [['Bjørkis', 30], ['Grantroll', 31], ['Limtreant', 33]], intro: 'Vi bygger i massivtre. Bæreevnen din testes nå.', lose: 'Konstruksjonen står. Limtremerket er ditt!' },
  gym7: { name: 'Dommeren på hackathonet', gym: 7, badge: 'Kompilertmerket', place: 'Hackathon hos Abakus',
          team: [['Bugsy', 34], ['Rekursilla', 35], ['Kompilox', 37]], intro: '24 timer, null søvn. Koden din må kompilere.', lose: '0 errors, 0 warnings. Kompilertmerket er ditt!' },
  gym8: { name: 'Dommeren i casekonkurransen', gym: 8, badge: 'Businesscasemerket', place: 'Casekonkurranse hos Janus',
          team: [['Kaffekonsulent', 37], ['Excelfant', 38], ['Utbyttus', 40]], intro: 'Du har 30 minutter på å presentere caset. Klokka går.', lose: 'Vinnercase! Businesscasemerket er ditt!' },

  // Gløshaugen (ligaen) – Hovedbygningen, med Rektor som siste boss
  league1:  { name: 'Studieveilederen', league: 1, team: [['Tsunamox', 44], ['Pinnarax', 43], ['Selbugran', 44]], intro: 'Velkommen til Hovedbygningen! Har du riktig antall studiepoeng?', lose: 'Alt ser i orden. Gå videre.' },
  league2:  { name: 'Eksamenskontoret', league: 2, team: [['Polymerion', 45], ['Krystallion', 45], ['Eksamensgast', 46]], intro: 'Kandidatnummeret ditt, takk. Og ingen hjelpemidler.', lose: 'Bestått. Neste rom.' },
  league3:  { name: 'Dekanen', league: 3, team: [['CNC-kolossen', 46], ['Transformon', 46], ['Kvantorius', 47], ['Rørosaurus', 47]], intro: 'Fakultetet har fulgt med på deg.', lose: 'Rektor venter i Festsalen.' },
  champion: { name: 'Rektor', league: 4, team: [['Azipodon', 50], ['Teslamanet', 50], ['Massivtrus', 50], ['Enhjørningen', 49], ['Masterdemon', 50], ['Blåhvalen', 51]],
              intro: 'Så du har kommet deg helt til Festsalen. Vis meg at du fortjener vitnemålet.', lose: 'Gratulerer, sivilingeniør! Du har vunnet Siving-Mon!' },
};
const LEAGUE = ['league1', 'league2', 'league3', 'champion'];
const GYM_COUNT = 8;

// ---------- Feltangrep (som HM-er) ----------
// Låses opp av et merke og krever en Siving-Mon av riktig type på laget. Brukes utenfor kamp for å komme forbi hindre.
const FIELD_MOVES = {
  seile:    { name: 'Seile',    type: 'HAV',   badge: 'gym1', info: 'Kryss vann.',
              blocked: 'Vannet er for dypt å vade i. Med Bølgemerket og en Hav-type på laget kan du seile over.' },
  motorsag: { name: 'Motorsag', type: 'STAL',  badge: 'gym3', info: 'Kapp småtrær som sperrer veien.',
              blocked: 'Et lite tre sperrer veien. Med Tannhjulmerket og en Stål-type på laget kunne du kappet det.' },
  lys:      { name: 'Lys',      type: 'STROM', badge: 'gym4', info: 'Lys opp Dragvoll.',
              blocked: 'Det er bekmørkt. Med Lynmerket og en Strøm-type på laget kunne du lyst opp.' },
  sprenge:  { name: 'Sprenge',  type: 'BERG',  badge: 'gym5', info: 'Sprenge steinblokker.',
              blocked: 'En diger steinblokk sperrer veien. Med Geologhammermerket og en Berg-type på laget kunne du sprengt den.' },
};

// ---------- Spillernivå (studiepoeng) ----------
// Spilleren får studiepoeng for seire og fangster. Nivået vises i menyen og på leaderboarden.
function playerLevel(sp) { return Math.floor(Math.sqrt((sp || 0) / 6)) + 1; }
