// Siving-Mon – gjenstander, butikker, feltangrep, helbredelsessentre og rangtitler.

// kind: ball (fangst; mult, bonusTypes, guaranteed), heal (hp), cure (status), revive (ratio), pp (fyller PP),
//       levelup, fossil, manual (feltmanual, gjenbrukbar), key (nøkkelgjenstand), quest
// Pakkens regler: angrep læres bare fra artens læringsliste og feltmanualer (ingen formelark-TM-er, ingen utviklingssteiner).
// price: kioskpris; unlock: antall medaljer før kiosken selger den (mangler = selges ikke i kiosk)
const ITEMS = {
  monkapsel:    { name: 'Mon-kapsel',       kind: 'ball', mult: 1,   price: 200,  unlock: 0, info: 'Standard fangstkapsel.' },
  prokapsel:    { name: 'Pro-kapsel',       kind: 'ball', mult: 1.5, price: 600,  unlock: 2, info: 'Forbedret fangstsannsynlighet.' },
  industri:     { name: 'Industrikapsel',   kind: 'ball', mult: 2.2, price: 1200, unlock: 4, info: 'For sterke og sjeldne monstre.' },
  havkapsel:    { name: 'Havkapsel',        kind: 'ball', mult: 1,   bonusTypes: ['HAV'], bonus: 3, price: 800, unlock: 1, info: 'Ekstra effektiv mot Hav-monstre.' },
  feltkapsel:   { name: 'Feltkapsel',       kind: 'ball', mult: 1,   bonusTypes: ['TRE', 'BERG'], bonus: 3, price: 800, unlock: 5, info: 'Ekstra effektiv mot Tre- og Berg-monstre.' },
  masterkapsel: { name: 'Masterkapsel',     kind: 'ball', guaranteed: true, info: 'Garantert fangst. Belønning fra et viktig oppdrag.' },
  kaffe:        { name: 'Kaffe',            kind: 'heal', hp: 20,   price: 100,  unlock: 0, info: 'Gjenoppretter 20 HP.' },
  espresso:     { name: 'Dobbel espresso',  kind: 'heal', hp: 60,   price: 350,  unlock: 1, info: 'Gjenoppretter 60 HP.' },
  energidrikk:  { name: 'Energidrikk',      kind: 'heal', hp: 120,  price: 600,  unlock: 3, info: 'Gjenoppretter 120 HP.' },
  middag:       { name: 'Middag på Sit',    kind: 'heal', hp: 9999, price: 1000, unlock: 5, info: 'Gjenoppretter all HP.' },
  statuskur:    { name: 'Statuskur',        kind: 'cure', price: 250, unlock: 1, info: 'Fjerner negative statuseffekter.' },
  // V8 B1 (V7 items_extra): utviklingsgjenstand for Tannhjulet → brukes først når utviklingen faktisk skjer
  v7_gear_component: { name: 'Presisjonsgir', kind: 'evolution', price: 2500, info: 'En presisjonskomponent som gir et nytt drivverk. Brukes på et monster som kan utvikle seg med den.' },
  powernap:     { name: 'Powernap',         kind: 'revive', ratio: 0.5, price: 1000, unlock: 2, info: 'Gjenoppliver med 50 % HP.' },
  semesterferie:{ name: 'Semesterferie',    kind: 'revive', ratio: 1, pp: true, price: 2500, unlock: 6, info: 'Gjenoppliver med full HP og full PP.' },
  formelark:    { name: 'Formelark',        kind: 'pp', price: 900, unlock: 2, info: 'Fyller opp PP på alle angrepene til ett monster.' },
  konteeksamen: { name: 'Kontinuasjonseksamen', kind: 'levelup', info: 'Øker monsterets level med én. Sjelden.' },
  ammonitt:     { name: 'Ammonittfossil',   kind: 'fossil', species: 'Kobberkis', info: 'Kan gjenopplives på laboratoriet i HC.' },
  trilobitt:    { name: 'Trilobittfossil',  kind: 'fossil', species: 'Grusling', info: 'Kan gjenopplives på laboratoriet i HC.' },
  // Nøkkel- og oppdragsgjenstander
  adgangskort:  { name: 'Ukjent adgangskort', kind: 'key', info: 'Mistet av en mystisk trener. Et symbol du ikke kjenner igjen.' },
  modellskip:   { name: 'Modellskipet',     kind: 'quest', info: 'Modellen til det viktige forsøket i Havbassenget.' },
  fiskestang:   { name: 'Fiskestang',       kind: 'key', use: 'fish', info: 'Fra fiskeren fra Molde. Stå vendt mot vann og trykk E (eller Enter / A) for å fiske. Du møter de samme monstrene som ute på sjøen.' },
  sykkel:       { name: 'Sykkel',           kind: 'key', use: 'bike', info: 'Bygget av en maskinstudent. Mye raskere enn å gå. Trykk Bruk eller C for å sette deg på eller gå av.' },
  fender:       { name: 'Fender',           kind: 'quest', info: 'En av seilforeningens fendere. Stormen tok den.' },
  reagens:      { name: 'Reagens',          kind: 'quest', info: 'Trengs for å stabilisere reaktoren i HC.' },
  reservedel:   { name: 'Reservedel',       kind: 'quest', info: 'Trengs for å stanse produksjonslinjen i Smørekoppen.' },
  bjelke:       { name: 'Limtrebjelke',     kind: 'quest', info: 'Byggemateriale.' },
  mineral:      { name: 'Sjeldent mineral', kind: 'quest', info: 'Glitrer svakt.' },
  tannhjul:     { name: 'Tannhjul',         kind: 'quest', info: 'Til drivverket i Stål-prøven.' },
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

// Kiosk-utvalg per by (i tillegg til basisvarene). Alle kiosker selger varer med unlock ≤ antall medaljer.
const BASE_STOCK = ['monkapsel', 'prokapsel', 'industri', 'kaffe', 'espresso', 'energidrikk', 'middag', 'statuskur', 'powernap', 'semesterferie'];
const SHOPS = {
  mannhullet: [...BASE_STOCK, 'havkapsel'],
  hc: [...BASE_STOCK, 'havkapsel'],
  smorekoppen: [...BASE_STOCK, 'formelark', 'v7_gear_component'],
  omega: [...BASE_STOCK, 'formelark'],
  berg: [...BASE_STOCK, 'feltkapsel'],
  aarhonen: [...BASE_STOCK, 'feltkapsel'],
  nabla: [...BASE_STOCK, 'formelark'],
  abakus: [...BASE_STOCK, 'formelark'],
  stolavs: ['kaffe', 'espresso', 'energidrikk', 'middag', 'statuskur', 'powernap', 'semesterferie', 'formelark'],
  glos: [...BASE_STOCK, 'havkapsel', 'feltkapsel', 'formelark'],
};

// Feltangrep (pakkens V3-regler, HM-prinsippet): prøven gir medalje + en gjenbrukbar feltmanual.
// Manualen læres til en kompatibel art (FIELD[key].compatibleSpecies) og må ligge blant de fire aktive angrepene
// på et monster i laget for å åpne hinderet. Feltbruk koster ikke PP og virker også om monsteret har besvimt.
const FIELD_MOVES = Object.fromEntries(Object.entries(FIELD).map(([key, f]) => [key, {
  name: f.name, medal: f.badge, types: [f.type], info: f.description, moveId: f.moveId, manualId: f.manualId, compatible: f.compatibleSpecies,
}]));
for (const [key, f] of Object.entries(FIELD_MOVES)) ITEMS[f.manualId] = { name: `Feltmanual: ${f.name}`, kind: 'manual', field: key, info: `${f.info} Gjenbrukbar. Lær den til en kompatibel art via Lag-menyen.` };

// RAPIDO er helbredelsessenteret overalt (gratis helbredelse, status, lagringsboks, respawnpunkt).
// Sit-kiosken er butikken. DNV og andre bedrifter er sponsorer og stands, ikke helbredelsessentre.
const RAPIDO = { name: 'RAPIDO', staff: 'RAPIDO-verten' };

// Spillerrang fra studiepoeng (7,5 per prøve)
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
