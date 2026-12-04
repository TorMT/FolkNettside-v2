// Siving-Mon – gjenstander, butikker, feltangrep, helbredelsessentre og rangtitler.

// kind: ball (fangst; mult, bonusTypes, guaranteed), heal (hp), cure (status), revive (ratio),
//       levelup, tm (lærer move), evo (utviklingsgjenstand), fossil, key (nøkkelgjenstand), quest
// price: kioskpris; unlock: antall medaljer før kiosken selger den (mangler = selges ikke i kiosk)
const ITEMS = {
  monkapsel:    { name: 'Mon-kapsel',       kind: 'ball', mult: 1,   price: 200,  unlock: 0, info: 'Standard fangstkapsel.' },
  prokapsel:    { name: 'Pro-kapsel',       kind: 'ball', mult: 1.5, price: 600,  unlock: 2, info: 'Forbedret fangstsannsynlighet.' },
  industri:     { name: 'Industrikapsel',   kind: 'ball', mult: 2.2, price: 1200, unlock: 4, info: 'For sterke og sjeldne monstre.' },
  havkapsel:    { name: 'Havkapsel',        kind: 'ball', mult: 1,   bonusTypes: ['HAV'], bonus: 3, price: 800, unlock: 1, info: 'Ekstra effektiv mot Hav-monstre.' },
  feltkapsel:   { name: 'Feltkapsel',       kind: 'ball', mult: 1,   bonusTypes: ['PLANTE', 'STEIN'], bonus: 3, price: 800, unlock: 5, info: 'Ekstra effektiv mot Plante- og Stein-monstre.' },
  masterkapsel: { name: 'Masterkapsel',     kind: 'ball', guaranteed: true, info: 'Garantert fangst. Belønning fra et viktig oppdrag.' },
  kaffe:        { name: 'Kaffe',            kind: 'heal', hp: 20,   price: 100,  unlock: 0, info: 'Gjenoppretter 20 HP.' },
  espresso:     { name: 'Dobbel espresso',  kind: 'heal', hp: 60,   price: 350,  unlock: 1, info: 'Gjenoppretter 60 HP.' },
  energidrikk:  { name: 'Energidrikk',      kind: 'heal', hp: 120,  price: 600,  unlock: 3, info: 'Gjenoppretter 120 HP.' },
  middag:       { name: 'Middag på Sit',    kind: 'heal', hp: 9999, price: 1000, unlock: 5, info: 'Gjenoppretter all HP.' },
  statuskur:    { name: 'Statuskur',        kind: 'cure', price: 250, unlock: 1, info: 'Fjerner negative statuseffekter.' },
  powernap:     { name: 'Powernap',         kind: 'revive', ratio: 0.5, price: 1000, unlock: 2, info: 'Gjenoppliver med 50 % HP.' },
  semesterferie:{ name: 'Semesterferie',    kind: 'revive', ratio: 1, price: 2500, unlock: 6, info: 'Gjenoppliver med full HP.' },
  konteeksamen: { name: 'Kontinuasjonseksamen', kind: 'levelup', info: 'Øker monsterets level med én. Sjelden.' },
  girsett:      { name: 'Girsett',          kind: 'evo', price: 2000, unlock: 3, info: 'Mekanisk komponent. Får enkelte Stål-monstre til å utvikle seg.' },
  kretskort:    { name: 'Kretskort',        kind: 'evo', price: 2500, unlock: 4, info: 'Får enkelte Strøm-, Stål- og Digital-monstre til å utvikle seg.' },
  krystall:     { name: 'Energikrystall',   kind: 'evo', info: 'Mineral fra gruva i Berg. Får Kvartsix til å utvikle seg.' },
  ammonitt:     { name: 'Ammonittfossil',   kind: 'fossil', species: 'Ammonitus', info: 'Kan gjenopplives på laboratoriet i HC.' },
  trilobitt:    { name: 'Trilobittfossil',  kind: 'fossil', species: 'Trilobor', info: 'Kan gjenopplives på laboratoriet i HC.' },
  // Nøkkel- og oppdragsgjenstander
  adgangskort:  { name: 'Ukjent adgangskort', kind: 'key', info: 'Mistet av en mystisk trener. Et symbol du ikke kjenner igjen.' },
  modellskip:   { name: 'Modellskipet',     kind: 'quest', info: 'Modellen til det viktige forsøket i Havbassenget.' },
  reagens:      { name: 'Reagens',          kind: 'quest', info: 'Trengs for å stabilisere reaktoren i HC.' },
  reservedel:   { name: 'Reservedel',       kind: 'quest', info: 'Trengs for å stanse produksjonslinjen i Smørekoppen.' },
  bjelke:       { name: 'Limtrebjelke',     kind: 'quest', info: 'Byggemateriale.' },
  mineral:      { name: 'Sjeldent mineral', kind: 'quest', info: 'Glitrer svakt. Bergkongen skal elske disse.' },
  tannhjul:     { name: 'Tannhjul',         kind: 'quest', info: 'Til drivverket i Maskinmesterprøven.' },
  kalender:     { name: 'TISK-kalender',    kind: 'quest', info: 'Tåkelurstudentens kalender. Tre møter samtidig.' },
  programark:   { name: 'Programark',       kind: 'quest', info: 'Programmet til Bjørklangen-arrangementet.' },
  blaadress:    { name: 'Ren blådress',     kind: 'quest', info: 'Fremdeles blå.' },
  etikett:      { name: 'Fossiletikett',    kind: 'quest', info: 'Lokalitet og dato for en fossilprøve.' },
  nokkelbrikke: { name: 'Nøkkelbrikke',     kind: 'quest', info: 'Fra fellesrommet på Moholt. Fiktiv.' },
  cv_mal:       { name: 'CV-mal',           kind: 'quest', info: 'Fra en bedriftsstand på Stripa.' },
  studentbevis: { name: 'Studentbevis',     kind: 'key', info: 'Viser navn, linje og studiepoeng. Fiktivt.' },
  eksamensbevis:{ name: 'Eksamensbevis',    kind: 'key', info: 'TVERR0001 – Samlet kompetanseprøve. Oppmøtested: Sluppen.' },
  dykkeutstyr:  { name: 'Dykkeutstyr',      kind: 'key', info: 'Fra Låven. Lar deg dykke på dykkeplassene.' },
};

// Formelark (lærer et bestemt angrep). Kan læres av monstre med angrepets type, eller Normal-angrep for alle.
const TMS = {
  fl_tsunami: 'tsunami', fl_hoyspent: 'hoyspent', fl_katalyse: 'katalyse', fl_salve: 'salve', fl_limtre: 'limtre',
  fl_ransomware: 'ransomware', fl_kvante: 'kvantetunnel', fl_dekonstr: 'dekonstr', fl_termitt: 'termitt',
  fl_tannhjul: 'tannhjul', fl_fadder: 'fadderknuff', fl_takebrol: 'takebrol',
};
for (const [id, mv] of Object.entries(TMS)) ITEMS[id] = { name: `Formelark: ${MOVES[mv].name}`, kind: 'tm', move: mv, price: 3000, info: `Lærer ${MOVES[mv].name} (${TYPES[MOVES[mv].type].name}).` };

// Kiosk-utvalg per by (i tillegg til basisvarene). Alle kiosker selger varer med unlock ≤ antall medaljer.
const BASE_STOCK = ['monkapsel', 'prokapsel', 'industri', 'kaffe', 'espresso', 'energidrikk', 'middag', 'statuskur', 'powernap', 'semesterferie'];
const SHOPS = {
  mannhullet: [...BASE_STOCK, 'havkapsel'],
  hc: [...BASE_STOCK, 'havkapsel', 'fl_katalyse'],
  smorekoppen: [...BASE_STOCK, 'girsett', 'fl_tannhjul'],
  omega: [...BASE_STOCK, 'kretskort', 'fl_hoyspent'],
  berg: [...BASE_STOCK, 'feltkapsel', 'fl_salve'],
  aarhonen: [...BASE_STOCK, 'feltkapsel', 'fl_limtre'],
  nabla: [...BASE_STOCK, 'fl_kvante'],
  abakus: [...BASE_STOCK, 'kretskort', 'fl_ransomware'],
  stolavs: ['kaffe', 'espresso', 'energidrikk', 'middag', 'statuskur', 'powernap', 'semesterferie'],
  glos: [...BASE_STOCK, 'havkapsel', 'feltkapsel', 'fl_tsunami', 'fl_dekonstr', 'fl_termitt', 'fl_fadder'],
};

// Feltangrep: krever riktig linjemedalje og et kompatibelt monster (type) i laget. Tar ingen angrepsplass.
const FIELD_MOVES = {
  fremdrift:    { name: 'Fremdrift',    medal: 'gym1', types: ['HAV'],     info: 'Krysse vann og nå øyer.' },
  etsing:       { name: 'Etsing',       medal: 'gym2', types: ['GIFT'],    info: 'Fjerne kjemiske avleiringer og spesielle barrierer.' },
  moment:       { name: 'Moment',       medal: 'gym3', types: ['STAL'],    info: 'Flytte tunge steinblokker og mekaniske objekter.' },
  induksjon:    { name: 'Induksjon',    medal: 'gym4', types: ['STROM'],   info: 'Aktivere elektriske maskiner, dører og heiser.' },
  boring:       { name: 'Boring',       medal: 'gym5', types: ['STEIN'],   info: 'Åpne fjellvegger og skjulte grotter.' },
  konstruksjon: { name: 'Konstruksjon', medal: 'gym6', types: ['PLANTE'],  info: 'Bygge broer og reparere gangveier.' },
  gravitasjon:  { name: 'Gravitasjon',  medal: 'gym7', types: ['PSYKISK'], info: 'Aktivere svevende plattformer og portaler.' },
  overstyring:  { name: 'Overstyring',  medal: 'gym8', types: ['DIGITAL'], info: 'Åpne digitale låser og sikkerhetssystemer.' },
};

// RAPIDO er helbredelsessenteret overalt (gratis helbredelse, status, lagringsboks, respawnpunkt).
// Sit-kiosken er butikken. DNV og andre bedrifter er sponsorer og stands, ikke helbredelsessentre.
const RAPIDO = { name: 'RAPIDO', staff: 'RAPIDO-verten' };

// Spillerrang fra studiepoeng (7,5 per fagprøve)
const RANKS = [[0, 'Førstis'], [7.5, 'Ny Mannhullitt'], [15, 'Ingeniørstudent'], [30, 'Viderekommen student'], [45, 'Seniorstudent'], [60, 'Ligakvalifisert']];
function rankTitle(save) {
  if (save.flags && save.flags.sluppen_cleared) return 'Overlevde Sluppen';
  if (save.flags && save.flags.league_cleared) return 'Sivilingeniørmester';
  let title = RANKS[0][1];
  for (const [sp, t] of RANKS) if ((save.studiepoeng || 0) >= sp) title = t;
  return title;
}
// Studentnivå fra spiller-XP (kamper, fangst, utforskning, oppdrag)
function studentLevel(xp) { return Math.floor(Math.sqrt((xp || 0) / 8)) + 1; }

const START_BAG = { monkapsel: 5, kaffe: 3 };
const START_MONEY = 1000;
