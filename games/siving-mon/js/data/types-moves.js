// Siving-Mon – typer, typekart, angrep og statuseffekter.
// Typene følger historiebibelen: én hovedtype per linjeforening, pluss Ild og Normal.

const TYPES = {
  HAV:     { name: 'Hav',     color: '#3b82f6', home: 'Mannhullet (marin teknikk)' },
  GIFT:    { name: 'Gift',    color: '#a855f7', home: 'HC (kjemi og bioteknologi)' },
  STAL:    { name: 'Stål',    color: '#94a3b8', home: 'Smørekoppen (maskin)' },
  STROM:   { name: 'Strøm',   color: '#facc15', home: 'Omega (elektronikk og kybernetikk)' },
  STEIN:   { name: 'Stein',   color: '#a16207', home: 'Berg (geologi og geoteknologi)' },
  PLANTE:  { name: 'Plante',  color: '#22c55e', home: 'Aarhønen (bygg)' },
  PSYKISK: { name: 'Psykisk', color: '#ec4899', home: 'Nabla (fysikk og matematikk)' },
  DIGITAL: { name: 'Digital', color: '#06b6d4', home: 'Abakus (data)' },
  MORKE:   { name: 'Mørke',   color: '#4c1d95', home: 'Dragvoll' },
  ILD:     { name: 'Ild',     color: '#f97316', home: 'sekundærtype' },
  NORMAL:  { name: 'Normal',  color: '#a8a29e', home: 'overalt' },
};
const TYPE_ORDER = ['HAV', 'STAL', 'STROM', 'GIFT', 'STEIN', 'PLANTE', 'DIGITAL', 'PSYKISK', 'MORKE', 'ILD', 'NORMAL'];

// TYPE_CHART[angriper][forsvarer] (mangler = 1). Begrunnelsen står i kommentarene.
const TYPE_CHART = {
  HAV:     { ILD: 2, STEIN: 2, STAL: 2, HAV: 0.5, PLANTE: 0.5 },                // slukker, eroderer, ruster | trær drikker vann
  GIFT:    { PLANTE: 2, HAV: 2, GIFT: 0.5, STEIN: 0.5, STAL: 0.5 },             // ugressmiddel, forurensning | kalk og rustfritt
  STAL:    { STEIN: 2, PLANTE: 2, STROM: 2, HAV: 0.5, ILD: 0.5, STAL: 0.5 },    // fjellboring, motorsag, Faraday-bur
  STROM:   { HAV: 2, DIGITAL: 2, STAL: 0.5, STEIN: 0.5, PLANTE: 0.5, STROM: 0.5 }, // saltvann leder, overspenning | jording, tre isolerer
  STEIN:   { ILD: 2, STROM: 2, GIFT: 2, STAL: 0.5, STEIN: 0.5 },                // kveler ild, jording, kalk nøytraliserer
  PLANTE:  { HAV: 2, STEIN: 2, ILD: 0.5, GIFT: 0.5, STAL: 0.5, PLANTE: 0.5 },   // drikker vann, røtter sprenger fjell
  DIGITAL: { PSYKISK: 2, STAL: 2, STROM: 0.5, DIGITAL: 0.5 },                   // regner ut teorien, FEM-analyse | overspenning
  PSYKISK: { GIFT: 2, STROM: 2, PSYKISK: 0.5, MORKE: 0.5, STAL: 0.5 },          // feltteori, Maxwell | eksistensiell tvil
  MORKE:   { PSYKISK: 2, DIGITAL: 2, NORMAL: 2, MORKE: 0.5 },                   // eksistensiell tvil, teknologikritikk, skremmer folk
  ILD:     { PLANTE: 2, STAL: 2, MORKE: 2, HAV: 0.5, STEIN: 0.5, ILD: 0.5 },    // brenner, smelter, lyser opp
  NORMAL:  { STEIN: 0.5, STAL: 0.5 },
};
function typeMult(atkType, defTypes) {
  return defTypes.reduce((m, t) => m * ((TYPE_CHART[atkType] || {})[t] ?? 1), 1);
}

// Statuseffekter. Varer etter kampen (unntatt forvirret) til de kureres med Paracet eller på et helbredelsessenter.
const STATUS = {
  gift:      { name: 'forgiftet', short: 'GFT', color: '#a855f7' },
  brann:     { name: 'brent',     short: 'BRN', color: '#f97316' },
  lammet:    { name: 'lammet',    short: 'LAM', color: '#facc15' },
  sovn:      { name: 'sover',     short: 'SOV', color: '#94a3b8' },
  forvirret: { name: 'forvirret', short: 'FOR', color: '#ec4899' },
};
const STAT_NAMES = { atk: 'angrep', def: 'forsvar', spes: 'spesial', fart: 'fart' };

// cat: fys (angrep mot forsvar) eller spes (spesial mot spesial).
// effect: { status, chance } | { stat, stages, target: 'self'|'foe', chance } | { heal } | { copy } | { field, turns }
const MOVES = {
  // Normal
  dask:        { name: 'Dask',               type: 'NORMAL',  cat: 'fys',  power: 35,  acc: 100 },
  bitt:        { name: 'Bitt',               type: 'NORMAL',  cat: 'fys',  power: 55,  acc: 95 },
  takebrol:    { name: 'Tåkebrøl',           type: 'NORMAL',  cat: 'spes', power: 75,  acc: 90 },
  fadderknuff: { name: 'Fadderknuff',        type: 'NORMAL',  cat: 'fys',  power: 90,  acc: 90 },
  skal:        { name: 'Skål!',              type: 'NORMAL',  cat: 'status', power: 0, acc: 100, effect: { heal: 0.5 } },
  pensumpress: { name: 'Pensumpress',        type: 'NORMAL',  cat: 'status', power: 0, acc: 95,  effect: { stat: 'def', stages: -1, target: 'foe' } },
  // Hav
  sprut:       { name: 'Sprut',              type: 'HAV',     cat: 'spes', power: 40,  acc: 100 },
  bolge:       { name: 'Bølgeslag',          type: 'HAV',     cat: 'spes', power: 65,  acc: 95 },
  slamming:    { name: 'Slamming',           type: 'HAV',     cat: 'fys',  power: 85,  acc: 90 },
  tsunami:     { name: 'Tsunami',            type: 'HAV',     cat: 'spes', power: 105, acc: 75 },
  sjosyke:     { name: 'Sjøsyke',            type: 'HAV',     cat: 'status', power: 0, acc: 85,  effect: { status: 'forvirret' } },
  tidevann:    { name: 'Tidevann',           type: 'HAV',     cat: 'status', power: 0, acc: 100, effect: { stat: 'spes', stages: 2, target: 'self' } },
  // Stål
  propell:     { name: 'Propellslag',        type: 'STAL',    cat: 'fys',  power: 40,  acc: 100 },
  kavitasjon:  { name: 'Kavitasjon',         type: 'STAL',    cat: 'fys',  power: 65,  acc: 95 },
  tannhjul:    { name: 'Tannhjulkvern',      type: 'STAL',    cat: 'fys',  power: 85,  acc: 90 },
  presse:      { name: 'Hydraulisk presse',  type: 'STAL',    cat: 'fys',  power: 105, acc: 75 },
  herding:     { name: 'Herding',            type: 'STAL',    cat: 'status', power: 0, acc: 100, effect: { stat: 'def', stages: 2, target: 'self' } },
  momentslag:  { name: 'Momentslag',         type: 'STAL',    cat: 'fys',  power: 75,  acc: 95, effect: { stat: 'fart', stages: -1, target: 'foe', chance: 0.3 } },
  // Strøm
  stot:        { name: 'Støt',               type: 'STROM',   cat: 'spes', power: 40,  acc: 100, effect: { status: 'lammet', chance: 0.1 } },
  lyn:         { name: 'Lynpuls',            type: 'STROM',   cat: 'spes', power: 65,  acc: 95,  effect: { status: 'lammet', chance: 0.2 } },
  hoyspent:    { name: 'Høyspent',           type: 'STROM',   cat: 'spes', power: 90,  acc: 90 },
  tesla:       { name: 'Teslaspole',         type: 'STROM',   cat: 'spes', power: 110, acc: 70 },
  kortslutning:{ name: 'Kortslutning',       type: 'STROM',   cat: 'status', power: 0, acc: 90,  effect: { status: 'lammet' } },
  opplading:   { name: 'Opplading',          type: 'STROM',   cat: 'status', power: 0, acc: 100, effect: { stat: 'spes', stages: 2, target: 'self' } },
  // Gift
  syre:        { name: 'Syresprut',          type: 'GIFT',    cat: 'spes', power: 40,  acc: 100, effect: { status: 'gift', chance: 0.3 } },
  etsing:      { name: 'Etsende sprut',      type: 'GIFT',    cat: 'spes', power: 65,  acc: 95,  effect: { stat: 'def', stages: -1, target: 'foe', chance: 0.3 } },
  katalyse:    { name: 'Katalyse',           type: 'GIFT',    cat: 'spes', power: 85,  acc: 90 },
  kjedereaksjon:{ name: 'Kjedereaksjon',     type: 'GIFT',    cat: 'spes', power: 105, acc: 75, effect: { status: 'gift', chance: 0.2 } },
  giftsky:     { name: 'Giftsky',            type: 'GIFT',    cat: 'status', power: 0, acc: 90,  effect: { status: 'gift' } },
  bakterie:    { name: 'Bakteriekultur',     type: 'GIFT',    cat: 'fys',  power: 60,  acc: 100, effect: { status: 'gift', chance: 0.3 } },
  // Stein
  grus:        { name: 'Grus',               type: 'STEIN',   cat: 'fys',  power: 40,  acc: 100 },
  geohammer:   { name: 'Geologhammer',       type: 'STEIN',   cat: 'fys',  power: 65,  acc: 95 },
  salve:       { name: 'Sprengsalve',        type: 'STEIN',   cat: 'fys',  power: 85,  acc: 90 },
  ras:         { name: 'Steinras',           type: 'STEIN',   cat: 'fys',  power: 105, acc: 75 },
  mineralskjold:{ name: 'Mineralskjold',     type: 'STEIN',   cat: 'status', power: 0, acc: 100, effect: { stat: 'def', stages: 2, target: 'self' } },
  stovsky:     { name: 'Gruvestøv',          type: 'STEIN',   cat: 'status', power: 0, acc: 100, effect: { field: 'STEIN', turns: 5 } },
  // Plante
  spire:       { name: 'Spire',              type: 'PLANTE',  cat: 'spes', power: 40,  acc: 100 },
  rot:         { name: 'Rotfeste',           type: 'PLANTE',  cat: 'fys',  power: 65,  acc: 95 },
  limtre:      { name: 'Limtrebjelke',       type: 'PLANTE',  cat: 'fys',  power: 85,  acc: 90 },
  stormfall:   { name: 'Stormfall',          type: 'PLANTE',  cat: 'fys',  power: 100, acc: 80 },
  foto:        { name: 'Fotosyntese',        type: 'PLANTE',  cat: 'status', power: 0, acc: 100, effect: { heal: 0.5 } },
  pollen:      { name: 'Pollensky',          type: 'PLANTE',  cat: 'status', power: 0, acc: 75,  effect: { status: 'sovn' } },
  // Digital
  debug:       { name: 'Debug',              type: 'DIGITAL', cat: 'spes', power: 40,  acc: 100 },
  lokke:       { name: 'Uendelig løkke',     type: 'DIGITAL', cat: 'spes', power: 65,  acc: 95 },
  ransomware:  { name: 'Ransomware',         type: 'DIGITAL', cat: 'spes', power: 85,  acc: 90 },
  overflow:    { name: 'Stack overflow',     type: 'DIGITAL', cat: 'spes', power: 105, acc: 75 },
  copypaste:   { name: 'Copy-paste',         type: 'DIGITAL', cat: 'status', power: 0, acc: 100, effect: { copy: true } },
  statmanip:   { name: 'Statistikkmanipulering', type: 'DIGITAL', cat: 'status', power: 0, acc: 95, effect: { stat: 'atk', stages: -1, target: 'foe', also: 'spes' } },
  overklokk:   { name: 'Overklokking',       type: 'DIGITAL', cat: 'status', power: 0, acc: 100, effect: { stat: 'fart', stages: 2, target: 'self' } },
  serverkjol:  { name: 'Serverkjøling',      type: 'DIGITAL', cat: 'status', power: 0, acc: 100, effect: { field: 'DIGITAL', turns: 5 } },
  // Psykisk
  bolgefunk:   { name: 'Bølgefunksjon',      type: 'PSYKISK', cat: 'spes', power: 50,  acc: 100 },
  gravbronn:   { name: 'Gravitasjonsbrønn',  type: 'PSYKISK', cat: 'spes', power: 70,  acc: 95,  effect: { status: 'forvirret', chance: 0.2 } },
  kvantetunnel:{ name: 'Kvantetunnel',       type: 'PSYKISK', cat: 'spes', power: 90,  acc: 90 },
  singularitet:{ name: 'Singularitet',       type: 'PSYKISK', cat: 'spes', power: 110, acc: 70 },
  forelesning: { name: 'Forelesning i matte', type: 'PSYKISK', cat: 'status', power: 0, acc: 75, effect: { status: 'sovn' } },
  konsentrasjon:{ name: 'Konsentrasjon',     type: 'PSYKISK', cat: 'status', power: 0, acc: 100, effect: { stat: 'spes', stages: 2, target: 'self' } },
  // Mørke
  skygge:      { name: 'Skyggeslag',         type: 'MORKE',   cat: 'fys',  power: 40,  acc: 100 },
  protest:     { name: 'Protestmarsj',       type: 'MORKE',   cat: 'fys',  power: 65,  acc: 95 },
  dekonstr:    { name: 'Dekonstruksjon',     type: 'MORKE',   cat: 'spes', power: 85,  acc: 90 },
  krise:       { name: 'Eksistensiell krise', type: 'MORKE',  cat: 'spes', power: 105, acc: 75, effect: { status: 'forvirret', chance: 0.2 } },
  skremsel:    { name: 'Skremsel',           type: 'MORKE',   cat: 'status', power: 0, acc: 100, effect: { stat: 'atk', stages: -1, target: 'foe' } },
  deadline:    { name: 'Deadline',           type: 'MORKE',   cat: 'status', power: 0, acc: 85,  effect: { status: 'forvirret' } },
  // Ild
  glo:         { name: 'Glo',                type: 'ILD',     cat: 'spes', power: 40,  acc: 100, effect: { status: 'brann', chance: 0.1 } },
  bunsen:      { name: 'Bunsenflamme',       type: 'ILD',     cat: 'spes', power: 65,  acc: 95,  effect: { status: 'brann', chance: 0.2 } },
  termitt:     { name: 'Termitt',            type: 'ILD',     cat: 'fys',  power: 90,  acc: 90 },
  forbrenning: { name: 'Forbrenning',        type: 'ILD',     cat: 'spes', power: 105, acc: 75,  effect: { status: 'brann', chance: 0.3 } },
  smelteovn:   { name: 'Smelteovn',          type: 'ILD',     cat: 'status', power: 0, acc: 100, effect: { field: 'ILD', turns: 5 } },
  varmeveksler:{ name: 'Varmeveksler',       type: 'ILD',     cat: 'status', power: 0, acc: 100, effect: { heal: 0.5 } },
};

// Angrep hver type lærer, og på hvilket nivå. Alle arter lærer også Normal-angrepene.
// Doble typer lærer fra begge typene.
const MOVE_POOL = {
  NORMAL:  [[1, 'dask'], [10, 'bitt'], [22, 'pensumpress'], [30, 'takebrol'], [52, 'fadderknuff']],
  HAV:     [[1, 'sprut'], [8, 'sjosyke'], [16, 'bolge'], [26, 'tidevann'], [34, 'slamming'], [48, 'tsunami']],
  STAL:    [[1, 'propell'], [8, 'herding'], [16, 'kavitasjon'], [26, 'momentslag'], [34, 'tannhjul'], [48, 'presse']],
  STROM:   [[1, 'stot'], [8, 'kortslutning'], [16, 'lyn'], [26, 'opplading'], [34, 'hoyspent'], [48, 'tesla']],
  GIFT:    [[1, 'syre'], [8, 'giftsky'], [14, 'bakterie'], [20, 'etsing'], [34, 'katalyse'], [48, 'kjedereaksjon']],
  STEIN:   [[1, 'grus'], [8, 'mineralskjold'], [16, 'geohammer'], [26, 'stovsky'], [34, 'salve'], [48, 'ras']],
  PLANTE:  [[1, 'spire'], [8, 'pollen'], [16, 'rot'], [24, 'foto'], [34, 'limtre'], [48, 'stormfall']],
  DIGITAL: [[1, 'debug'], [8, 'overklokk'], [16, 'lokke'], [22, 'statmanip'], [28, 'copypaste'], [34, 'ransomware'], [40, 'serverkjol'], [50, 'overflow']],
  PSYKISK: [[1, 'bolgefunk'], [8, 'forelesning'], [18, 'gravbronn'], [26, 'konsentrasjon'], [36, 'kvantetunnel'], [50, 'singularitet']],
  MORKE:   [[1, 'skygge'], [8, 'skremsel'], [16, 'protest'], [26, 'deadline'], [36, 'dekonstr'], [50, 'krise']],
  ILD:     [[1, 'glo'], [10, 'bunsen'], [20, 'varmeveksler'], [28, 'smelteovn'], [36, 'termitt'], [50, 'forbrenning']],
};
