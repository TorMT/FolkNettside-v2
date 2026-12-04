// Siving-Mon – alle 129 arter (Siving-dex), sortert etter hovedtype som i historiebibelen.
//
// Én linje = én utviklingsrekke. Felt:
//   line    navnene i rekkefølge
//   types   typene; [ 'HAV' ] eller [ 'HAV', 'STAL' ]. stageTypes overstyrer per trinn: [null, null, ['HAV','STAL']]
//   evo     hva som utløser hvert steg: et nivå (16) eller en gjenstand ('girsett')
//   profile balanced | tank | fast | strong | special | glass  (fordeler statene)
//   shape/color  plassholder-tegning til sprites finnes (sprite: 'URL' bruker bilde)
//   rare, legendary, fossil, starter
// Dex-nummer = typens plass i TYPE_ORDER × 100 + plass i lista (Hav #101–, Stål #201– ...).
// LEGG BARE TIL NYE LINJER NEDERST I EN TYPE – lagrede spill bruker nummeret.

const DEX = {
  HAV: [
    { line: ['Propellip', 'Propelljet', 'Azipodon'], evo: [16, 36], stageTypes: [null, null, ['HAV', 'STAL']], profile: 'balanced', shape: 'fish', color: '#60a5fa', starter: true },
    { line: ['Krillo', 'Krillmaster'], evo: [18], profile: 'fast', shape: 'fish', color: '#fb923c' },
    { line: ['Torsko', 'Skreiko'], evo: [22], profile: 'balanced', shape: 'fish', color: '#a3e635' },
    { line: ['Tanghest'], profile: 'fast', shape: 'eel', color: '#34d399' },
    { line: ['Dypglo', 'Abyssalux'], evo: [34], stageTypes: [null, ['HAV', 'MORKE']], profile: 'special', shape: 'angler', color: '#4c1d95' },
    { line: ['Brennmanet'], types: ['HAV', 'GIFT'], profile: 'glass', shape: 'jelly', color: '#f87171' },
    { line: ['Bardehvalp', 'Blåhvalen'], evo: [40], profile: 'tank', shape: 'blob', color: '#1e3a8a', rare: true },
    { line: ['Krabbeklo', 'Kongekrabbe'], evo: [30], stageTypes: [null, ['HAV', 'STAL']], profile: 'strong', shape: 'crab', color: '#dc2626' },
    { line: ['Havkolossen'], types: ['HAV', 'STAL'], profile: 'tank', shape: 'angler', color: '#0f172a', legendary: true },
  ],
  STAL: [
    { line: ['Tannhjuling', 'Girkassen', 'Turbinox'], evo: [16, 36], stageTypes: [null, null, ['STAL', 'ILD']], profile: 'strong', shape: 'gear', color: '#94a3b8', starter: true },
    { line: ['Boltix', 'Boltmaster'], evo: ['girsett'], profile: 'tank', shape: 'gear', color: '#71717a' },
    { line: ['Smøris', 'Smøremester'], evo: ['girsett'], profile: 'fast', shape: 'drop', color: '#d4d4d8' },
    { line: ['Dreibenkus', 'CNC-kolossen'], evo: ['kretskort'], profile: 'strong', shape: 'block', color: '#52525b' },
    { line: ['Robotarmen'], types: ['STAL', 'DIGITAL'], profile: 'balanced', shape: 'block', color: '#64748b' },
    { line: ['Ankris'], types: ['STAL', 'HAV'], profile: 'tank', shape: 'horn', color: '#334155' },
    { line: ['Sveisbit'], types: ['STAL', 'ILD'], profile: 'glass', shape: 'star', color: '#e2e8f0' },
    { line: ['Stempelmus', 'Dieselmus'], evo: [30], stageTypes: [null, ['STAL', 'ILD']], profile: 'fast', shape: 'blob', color: '#78716c' },
    { line: ['NTH-Titan'], types: ['STAL', 'PSYKISK'], profile: 'balanced', shape: 'gear', color: '#c2a14a', legendary: true },
  ],
  STROM: [
    { line: ['Amperepus', 'Ampertopus', 'Teslakraken'], evo: [16, 36], stageTypes: [null, null, ['STROM', 'HAV']], profile: 'special', shape: 'octo', color: '#fde047', starter: true },
    { line: ['Ampæl', 'Megaamp'], evo: [28], profile: 'fast', shape: 'eel', color: '#ca8a04' },
    { line: ['Spolex', 'Transformon'], evo: [30], profile: 'tank', shape: 'coil', color: '#f59e0b' },
    { line: ['Kondensatus', 'Superkondis'], evo: ['kretskort'], profile: 'special', shape: 'coil', color: '#eab308' },
    { line: ['Diodix'], profile: 'glass', shape: 'star', color: '#fef08a' },
    { line: ['Loddeling'], profile: 'fast', shape: 'drop', color: '#a16207' },
    { line: ['Batterus', 'Litiumion'], evo: [26], profile: 'balanced', shape: 'block', color: '#16a34a' },
  ],
  GIFT: [
    { line: ['Humlebobl', 'Bryggmester'], evo: [26], profile: 'balanced', shape: 'blob', color: '#fcd34d', extra: [[12, 'skal']] },
    { line: ['Reagentus', 'Katalyx', 'Polymerion'], evo: [18, 38], profile: 'special', shape: 'flask', color: '#84cc16' },
    { line: ['Syrling', 'Ætsiform'], evo: [24], profile: 'fast', shape: 'drop', color: '#bef264' },
    { line: ['Bakterion', 'Kolonius'], evo: [22], profile: 'tank', shape: 'bug', color: '#c084fc' },
    { line: ['Molekylo'], profile: 'balanced', shape: 'star', color: '#7e22ce' },
    { line: ['Smellbong', 'Pyroklast'], evo: [30], stageTypes: [null, ['GIFT', 'ILD']], profile: 'strong', shape: 'star', color: '#f97316' },
  ],
  STEIN: [
    { line: ['Malmus', 'Gruvgolem'], evo: [32], profile: 'tank', shape: 'rock', color: '#92400e' },
    { line: ['Kobberkis', 'Rørosaurus'], evo: [34], profile: 'strong', shape: 'rock', color: '#c2410c' },
    { line: ['Kvartsix', 'Krystallion'], evo: ['krystall'], stageTypes: [null, ['STEIN', 'PSYKISK']], profile: 'special', shape: 'star', color: '#e9d5ff' },
    { line: ['Geodus'], profile: 'glass', shape: 'star', color: '#a855f7' },
    { line: ['Ammonitus', 'Ammokraken'], evo: [40], types: ['STEIN', 'HAV'], profile: 'tank', shape: 'shell', color: '#d6a16b', fossil: 'ammonitt' },
    { line: ['Trilobor', 'Trilokong'], evo: [40], types: ['STEIN', 'GIFT'], profile: 'strong', shape: 'bug', color: '#78716c', fossil: 'trilobitt' },
    { line: ['Bergkongen'], types: ['STEIN'], profile: 'tank', shape: 'rock', color: '#44403c', legendary: true },
  ],
  PLANTE: [
    { line: ['Spirling', 'Limtreant', 'Massivtrus'], evo: [22, 42], profile: 'tank', shape: 'tree', color: '#4ade80' },
    { line: ['Mosegrodd'], profile: 'tank', shape: 'blob', color: '#65a30d' },
    { line: ['Bjørkis', 'Bjørkemor'], evo: [28], profile: 'balanced', shape: 'tree', color: '#f5f5f4' },
    { line: ['Grantroll', 'Selbugran'], evo: [32], profile: 'strong', shape: 'tree', color: '#14532d' },
    { line: ['Soppolin', 'Mykorrhiza'], evo: [30], stageTypes: [null, ['PLANTE', 'GIFT']], profile: 'special', shape: 'mush', color: '#b45309' },
    { line: ['Konglis'], profile: 'fast', shape: 'rock', color: '#78350f' },
    { line: ['Taresprett'], types: ['PLANTE', 'HAV'], profile: 'fast', shape: 'eel', color: '#3f6212' },
  ],
  DIGITAL: [
    { line: ['Bitling', 'Kompilox', 'Kvantorius'], evo: [20, 42], stageTypes: [null, null, ['DIGITAL', 'PSYKISK']], profile: 'special', shape: 'block', color: '#38bdf8' },
    { line: ['Bugsy', 'Segfaulter'], evo: [32], stageTypes: [null, ['DIGITAL', 'MORKE']], profile: 'fast', shape: 'bug', color: '#22d3ee' },
    { line: ['Pikselus'], profile: 'fast', shape: 'block', color: '#f472b6' },
    { line: ['Cachemus'], profile: 'balanced', shape: 'blob', color: '#7dd3fc' },
    { line: ['Klikkus', 'Mekklakk'], evo: ['kretskort'], profile: 'strong', shape: 'block', color: '#334155' },
    { line: ['Abakulus'], profile: 'balanced', shape: 'gear', color: '#ef4444' },
    { line: ['Kjerne-0'], types: ['DIGITAL', 'STROM'], profile: 'special', shape: 'star', color: '#0ea5e9', legendary: true },
  ],
  PSYKISK: [
    { line: ['Nablaling', 'Gradientus', 'Laplacius'], evo: [24, 44], profile: 'special', shape: 'tri', color: '#f9a8d4' },
    { line: ['Kvantekatt'], types: ['PSYKISK', 'MORKE'], profile: 'glass', shape: 'blob', color: '#9d174d' },
    { line: ['Pendelus', 'Oscillon'], evo: [30], profile: 'balanced', shape: 'drop', color: '#f472b6' },
    { line: ['Fotonix'], types: ['PSYKISK', 'STROM'], profile: 'fast', shape: 'star', color: '#fef3c7' },
    { line: ['Integralus', 'Fourierus'], evo: [34], profile: 'special', shape: 'eel', color: '#db2777' },
    { line: ['Singulariteten'], types: ['PSYKISK', 'STROM'], profile: 'special', shape: 'star', color: '#111827', legendary: true },
  ],
  MORKE: [
    { line: ['Pensumspøkelse', 'Eksamensgast'], evo: [38], profile: 'glass', shape: 'ghost', color: '#7c3aed' },
    { line: ['Skyggefilosof', 'Eksistensio'], evo: [40], stageTypes: [null, ['MORKE', 'PSYKISK']], profile: 'special', shape: 'blob', color: '#581c87' },
    { line: ['Kaffeskygge'], profile: 'fast', shape: 'drop', color: '#292524' },
    { line: ['Kontinuasjonsgast'], profile: 'tank', shape: 'ghost', color: '#3b0764' },
    { line: ['Protestkråke'], profile: 'glass', shape: 'bird', color: '#111827' },
    { line: ['Deadlinedemon', 'Masterdemon'], evo: [42], profile: 'strong', shape: 'horn', color: '#4c0519' },
    { line: ['Eksistensia'], types: ['MORKE', 'PSYKISK'], profile: 'special', shape: 'ghost', color: '#1e1b4b', legendary: true },
  ],
  ILD: [
    { line: ['Glødis', 'Smelteovnus'], evo: [28], profile: 'special', shape: 'blob', color: '#fb923c' },
    { line: ['Bunsius', 'Brennerion'], evo: [30], profile: 'glass', shape: 'flask', color: '#2563eb' },
    { line: ['Varmevekslus'], profile: 'tank', shape: 'coil', color: '#ea580c' },
    { line: ['Lavaling', 'Vulkanor'], evo: [36], stageTypes: [null, ['ILD', 'STEIN']], profile: 'strong', shape: 'rock', color: '#dc2626' },
    { line: ['Termikus'], profile: 'balanced', shape: 'drop', color: '#f59e0b' },
    { line: ['Grillfyr'], profile: 'fast', shape: 'star', color: '#b91c1c' },
  ],
  NORMAL: [
    { line: ['Kantinemåke'], profile: 'fast', shape: 'bird', color: '#f1f5f9' },
    { line: ['Duekompis'], profile: 'balanced', shape: 'bird', color: '#9ca3af' },
    { line: ['Hybelrotte', 'Kollektivrotte'], evo: [26], profile: 'fast', shape: 'blob', color: '#57534e' },
    { line: ['Ekornis', 'Ekornsjef'], evo: [24], profile: 'fast', shape: 'blob', color: '#c2410c' },
    { line: ['Luris', 'Tåkelurven'], evo: [24], profile: 'strong', shape: 'horn', color: '#fdba74' },   // Tåkeluren
    { line: ['Garnøgle'], profile: 'tank', shape: 'yarn', color: '#f0abfc', extra: [[18, 'skal']] },    // Marine Pinnar
  ],
};

// Stat-profiler: [hp, angrep, forsvar, spesial, fart]
const PROFILES = {
  balanced: [1, 1, 1, 1, 1], tank: [1.3, 0.9, 1.3, 0.9, 0.6], fast: [0.85, 1.05, 0.75, 1.0, 1.35],
  strong: [1.1, 1.35, 0.95, 0.7, 0.9], special: [0.9, 0.7, 0.85, 1.4, 1.15], glass: [0.8, 1.25, 0.7, 1.25, 1.2],
};

// Bygger SPECIES (id → art) og ID (navn → id).
const SPECIES = {}, ID = {};
for (const [ti, primary] of TYPE_ORDER.entries()) {
  let n = 1;
  for (const def of DEX[primary] || []) {
    const ids = def.line.map(() => (ti + 1) * 100 + n++);
    def.line.forEach((name, stage) => {
      const stages = def.line.length;
      const types = (def.stageTypes && def.stageTypes[stage]) || def.types || [primary];
      let total = stages === 1 ? 440 : stages === 2 ? [330, 490][stage] : [310, 405, 525][stage];
      if (def.rare) total += 40;
      if (def.legendary) total = 600;
      const w = PROFILES[def.profile] || PROFILES.balanced, ws = w.reduce((a, b) => a + b, 0);
      const learn = [...MOVE_POOL.NORMAL];
      for (const t of types) if (t !== 'NORMAL') learn.push(...MOVE_POOL[t].map(([lv, m]) => [t === primary ? lv : lv + 6, m]));
      learn.push(...(def.extra || []));
      learn.sort((a, b) => a[0] - b[0]);
      const trigger = def.evo && stage < stages - 1 ? def.evo[stage] : null;
      SPECIES[ids[stage]] = {
        name, types, shape: def.shape, color: def.color, sprite: def.sprite,
        base: w.map(x => Math.round(total * x / ws)),
        catchRate: def.legendary ? 0.05 : def.rare ? 0.2 : def.fossil ? 0.45 : stages === 1 ? 0.4 : [0.75, 0.4, 0.2][stage],
        xp: Math.round(total * 0.22),
        learn: learn.filter((e, i) => learn.findIndex(f => f[1] === e[1]) === i),
        evo: trigger == null ? null : typeof trigger === 'number' ? { level: trigger, to: ids[stage + 1] } : { item: trigger, to: ids[stage + 1] },
        legendary: !!def.legendary, fossil: stage === 0 ? def.fossil : undefined, starter: !!def.starter && stage === 0,
      };
      ID[name] = ids[stage];
    });
  }
}
const STARTERS = ['Propellip', 'Tannhjuling', 'Amperepus'];
// Rivalen velger starteren med typefordel: Strøm > Hav, Hav > Stål, Stål > Strøm.
const RIVAL_COUNTER = { Propellip: 'Amperepus', Tannhjuling: 'Propellip', Amperepus: 'Tannhjuling' };
const LEGENDARIES = Object.keys(SPECIES).filter(id => SPECIES[id].legendary).map(Number);
