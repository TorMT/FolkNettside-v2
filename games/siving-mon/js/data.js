// Siving-Mon – spilldata. Legg til typer, angrep, arter og trenere her.
// Hver by er en linjeforening med sin egen type. Mannhullet (Hav) er startbyen.

const TYPES = {
  VANLIG: { name: 'Vanlig', color: '#a8a29e' },
  HAV:    { name: 'Hav',    color: '#3b82f6' },  // Mannhullet – marin teknikk
  KJEMI:  { name: 'Kjemi',  color: '#a3e635' },  // Høiskolens Chemikerforening (HC)
  STAL:   { name: 'Stål',   color: '#94a3b8' },  // Smørekoppen – maskin
  STROM:  { name: 'Strøm',  color: '#facc15' },  // Gamle Elektro – elektro
  STEIN:  { name: 'Stein',  color: '#a16207' },  // Bergstuderendes Forening (BSF)
  BETONG: { name: 'Betong', color: '#78716c' },  // Hennes Majestet Aarhønen – bygg
  IS:     { name: 'Is',     color: '#67e8f9' },  // arktisk teknologi, sjeldne ville
  MORK:   { name: 'Mørk',   color: '#4c1d95' },  // Dragvoll – den mørke og skumle delen av kartet
};

// TYPE_CHART[angriper][forsvarer] = multiplikator (mangler = 1). Begrunnelse i kommentaren.
const TYPE_CHART = {
  HAV:    { STAL: 2, STEIN: 2, KJEMI: 2, HAV: 0.5, BETONG: 0.5, IS: 0.5 }, // rust, erosjon, fortynning | molo, frys
  KJEMI:  { STAL: 2, BETONG: 2, IS: 2, HAV: 0.5, STEIN: 0.5, KJEMI: 0.5 }, // korrosjon, sulfatangrep, salt smelter is | fortynnet, kalk nøytraliserer
  STAL:   { STROM: 2, STEIN: 2, IS: 2, HAV: 0.5, KJEMI: 0.5, STAL: 0.5 },  // Faraday-bur, boring, isbryter
  STROM:  { HAV: 2, MORK: 2, STEIN: 0.5, BETONG: 0.5, STAL: 0.5, STROM: 0.5 },      // saltvann leder | jording, isolasjon, Faraday-bur
  STEIN:  { STROM: 2, KJEMI: 2, STAL: 0.5 },                               // jording, kalk nøytraliserer syre | boret i stykker
  BETONG: { HAV: 2, STROM: 2, STEIN: 0.5 },                                // molo, isolasjon
  IS:     { BETONG: 2, HAV: 2, STAL: 0.5, IS: 0.5 },                       // frostsprengning, frys
  MORK:   { VANLIG: 2, KJEMI: 2, STROM: 0.5, MORK: 0.5 },                  // skremmer vanlige folk, slukker labben | lyset slås på
};
function typeMult(atk, def) { return (TYPE_CHART[atk] || {})[def] ?? 1; }

// heal: andel av maks-HP brukeren får tilbake (power 0)
const MOVES = {
  dask:       { name: 'Dask',            type: 'VANLIG', power: 35, acc: 100 },
  bitt:       { name: 'Bitt',            type: 'VANLIG', power: 50, acc: 95 },
  takebrol:   { name: 'Tåkebrøl',        type: 'VANLIG', power: 70, acc: 90 },   // Tåkeluren
  rapport:    { name: 'Rapportstrikk',   type: 'VANLIG', power: 60, acc: 95 },   // Marine Pinnar
  skal:       { name: 'Skål!',           type: 'VANLIG', power: 0,  acc: 100, heal: 0.4 }, // Ølbryggerlauget
  sprut:      { name: 'Sprut',           type: 'HAV',    power: 40, acc: 100 },
  bolge:      { name: 'Bølgeslag',       type: 'HAV',    power: 70, acc: 90 },
  slamming:   { name: 'Slamming',        type: 'HAV',    power: 90, acc: 80 },
  syre:       { name: 'Syresprut',       type: 'KJEMI',  power: 40, acc: 100 },
  gjaering:   { name: 'Gjæring',         type: 'KJEMI',  power: 60, acc: 95 },
  katalyse:   { name: 'Katalyse',        type: 'KJEMI',  power: 80, acc: 85 },
  pyro:       { name: 'Pyroshow',        type: 'KJEMI',  power: 95, acc: 75 },
  propell:    { name: 'Propellslag',     type: 'STAL',   power: 40, acc: 100 },
  kavitasjon: { name: 'Kavitasjon',      type: 'STAL',   power: 75, acc: 90 },
  tannhjul:   { name: 'Tannhjulkvern',   type: 'STAL',   power: 85, acc: 85 },
  stot:       { name: 'Støt',            type: 'STROM',  power: 40, acc: 100 },
  lyn:        { name: 'Lynpuls',         type: 'STROM',  power: 75, acc: 90 },
  hoyspent:   { name: 'Høyspent',        type: 'STROM',  power: 90, acc: 80 },
  grus:       { name: 'Grus',            type: 'STEIN',  power: 40, acc: 100 },
  salve:      { name: 'Sprengsalve',     type: 'STEIN',  power: 80, acc: 85 },
  ras:        { name: 'Steinras',        type: 'STEIN',  power: 95, acc: 75 },
  stop:       { name: 'Støp',            type: 'BETONG', power: 40, acc: 100 },
  armering:   { name: 'Armering',        type: 'BETONG', power: 75, acc: 90 },
  bjelke:     { name: 'Bjelkeslag',      type: 'BETONG', power: 90, acc: 80 },
  rim:        { name: 'Rimfrost',        type: 'IS',     power: 45, acc: 100 },
  isbryter:   { name: 'Isbryter',        type: 'IS',     power: 80, acc: 85 },
  skygge:     { name: 'Skyggeslag',      type: 'MORK',   power: 45, acc: 100 },
  dekonstr:   { name: 'Dekonstruksjon',  type: 'MORK',   power: 75, acc: 90 },
  krise:      { name: 'Eksistensiell krise', type: 'MORK', power: 95, acc: 75 },
  protest:    { name: 'Protestmarsj',    type: 'MORK',   power: 65, acc: 95 },
};

// base: [hp, atk, def, spd]. learn: [nivå, angrep]. evo: [nivå, ny art].
// shape/color brukes av plassholder-tegneren til dere har sprites (legg til sprite: 'assets/navn.png').
const SPECIES = {
  // Startere (Hav > Stål > Strøm > Hav)
  1:  { name: 'Bølgis',      type: 'HAV',    base: [50, 50, 50, 50], catchRate: 0.4, xp: 64,  shape: 'blob',  color: '#60a5fa',
        learn: [[1,'dask'],[1,'sprut'],[8,'bitt'],[14,'bolge'],[28,'slamming']], evo: [16, 2] },
  2:  { name: 'Slammerok',   type: 'HAV',    base: [80, 80, 74, 70], catchRate: 0.1, xp: 170, shape: 'blob',  color: '#2563eb', learn: [] },
  3:  { name: 'Propello',    type: 'STAL',   base: [46, 54, 56, 46], catchRate: 0.4, xp: 64,  shape: 'prop',  color: '#94a3b8',
        learn: [[1,'dask'],[1,'propell'],[8,'sprut'],[14,'kavitasjon'],[28,'tannhjul']], evo: [16, 4] },
  4:  { name: 'Turbinox',    type: 'STAL',   base: [74, 84, 84, 66], catchRate: 0.1, xp: 170, shape: 'prop',  color: '#64748b', learn: [] },
  5:  { name: 'Glimmanet',   type: 'STROM',  base: [42, 56, 42, 62], catchRate: 0.4, xp: 64,  shape: 'jelly', color: '#fde047',
        learn: [[1,'dask'],[1,'stot'],[8,'sprut'],[14,'lyn'],[28,'hoyspent']], evo: [16, 6] },
  6:  { name: 'Volturion',   type: 'STROM',  base: [66, 90, 62, 92], catchRate: 0.1, xp: 170, shape: 'jelly', color: '#eab308', learn: [] },

  // Tyholt / Mannhullet og første rute
  7:  { name: 'Krillo',      type: 'HAV',    base: [30, 35, 30, 55], catchRate: 0.9, xp: 30,  shape: 'fish',  color: '#fb923c',
        learn: [[1,'dask'],[3,'sprut'],[12,'bolge']] },
  8:  { name: 'Torsko',      type: 'HAV',    base: [50, 50, 45, 45], catchRate: 0.7, xp: 50,  shape: 'fish',  color: '#a3e635',
        learn: [[1,'dask'],[1,'sprut'],[9,'bitt'],[15,'bolge']] },
  9:  { name: 'Luris',       type: 'VANLIG', base: [45, 55, 40, 55], catchRate: 0.6, xp: 55,  shape: 'horn',  color: '#fdba74',
        learn: [[1,'dask'],[1,'bitt'],[12,'takebrol']] },
  10: { name: 'Garnøgle',    type: 'VANLIG', base: [42, 40, 60, 50], catchRate: 0.7, xp: 50,  shape: 'yarn',  color: '#f0abfc',
        learn: [[1,'dask'],[10,'rapport']], evo: [22, 11] },
  11: { name: 'Pinnarax',    type: 'VANLIG', base: [72, 72, 88, 60], catchRate: 0.2, xp: 150, shape: 'yarn',  color: '#c026d3', learn: [] },
  12: { name: 'Dypglo',      type: 'HAV',    base: [52, 64, 48, 45], catchRate: 0.45, xp: 70, shape: 'angler', color: '#4c1d95',
        learn: [[1,'bitt'],[1,'sprut'],[16,'bolge'],[26,'slamming']] },

  // HC – kjemi
  13: { name: 'Humlebobl',   type: 'KJEMI',  base: [48, 45, 45, 50], catchRate: 0.7, xp: 50,  shape: 'blob',  color: '#fcd34d',
        learn: [[1,'dask'],[1,'gjaering'],[10,'skal'],[18,'katalyse']], evo: [24, 14] },
  14: { name: 'Bryggmester', type: 'KJEMI',  base: [80, 75, 72, 55], catchRate: 0.2, xp: 150, shape: 'blob',  color: '#b45309', learn: [] },
  15: { name: 'Reagentus',   type: 'KJEMI',  base: [44, 60, 40, 60], catchRate: 0.6, xp: 60,  shape: 'flask', color: '#84cc16',
        learn: [[1,'syre'],[1,'dask'],[16,'katalyse'],[26,'pyro']] },

  // Smørekoppen – maskin
  16: { name: 'Tannhjulio',  type: 'STAL',   base: [50, 55, 65, 35], catchRate: 0.6, xp: 65,  shape: 'gear',  color: '#9ca3af',
        learn: [[1,'dask'],[1,'propell'],[18,'tannhjul']], evo: [28, 17] },
  17: { name: 'Girkassen',   type: 'STAL',   base: [80, 85, 95, 40], catchRate: 0.15, xp: 160, shape: 'gear', color: '#4b5563', learn: [] },
  18: { name: 'Smøris',      type: 'STAL',   base: [55, 50, 50, 65], catchRate: 0.6, xp: 60,  shape: 'drop',  color: '#d4d4d8',
        learn: [[1,'dask'],[1,'propell'],[17,'kavitasjon']] },

  // Gamle Elektro
  19: { name: 'Ampæl',       type: 'STROM',  base: [45, 62, 38, 70], catchRate: 0.6, xp: 60,  shape: 'eel',   color: '#ca8a04',
        learn: [[1,'bitt'],[1,'stot'],[20,'lyn']] },
  20: { name: 'Spolex',      type: 'STROM',  base: [55, 55, 60, 50], catchRate: 0.5, xp: 70,  shape: 'coil',  color: '#f59e0b',
        learn: [[1,'stot'],[1,'dask'],[22,'lyn'],[30,'hoyspent']] },

  // Bergstuderendes Forening
  21: { name: 'Malmus',      type: 'STEIN',  base: [55, 60, 70, 25], catchRate: 0.6, xp: 65,  shape: 'rock',  color: '#92400e',
        learn: [[1,'dask'],[1,'grus'],[22,'salve']], evo: [32, 23] },
  22: { name: 'Kobberkis',   type: 'STEIN',  base: [50, 58, 62, 45], catchRate: 0.55, xp: 70, shape: 'rock',  color: '#c2410c',
        learn: [[1,'grus'],[1,'stot'],[24,'salve']] },
  23: { name: 'Gruvgolem',   type: 'STEIN',  base: [90, 95, 100, 30], catchRate: 0.1, xp: 180, shape: 'rock', color: '#57534e', learn: [[34,'ras']] },

  // Hennes Majestet Aarhønen – bygg
  24: { name: 'Armeringa',   type: 'BETONG', base: [60, 55, 70, 35], catchRate: 0.55, xp: 70, shape: 'block', color: '#a8a29e',
        learn: [[1,'stop'],[1,'dask'],[24,'armering']], evo: [34, 25] },
  25: { name: 'Molokoss',    type: 'BETONG', base: [95, 85, 105, 30], catchRate: 0.1, xp: 180, shape: 'block', color: '#57534e', learn: [[36,'bjelke']] },
  26: { name: 'Formsluk',    type: 'BETONG', base: [58, 65, 60, 45], catchRate: 0.5, xp: 75,  shape: 'block', color: '#d6d3d1',
        learn: [[1,'stop'],[1,'bitt'],[26,'armering']] },

  // Sjeldne
  27: { name: 'Kobbis',      type: 'IS',     base: [62, 50, 55, 40], catchRate: 0.5, xp: 70,  shape: 'blob',  color: '#e0f2fe',
        learn: [[1,'dask'],[1,'rim'],[20,'isbryter']] },

  // Dragvoll (Mørk)
  28: { name: 'Pensumspøkelse', type: 'MORK', base: [55, 65, 50, 60], catchRate: 0.5, xp: 75, shape: 'ghost', color: '#6d28d9',
        learn: [[1,'skygge'],[1,'bitt'],[28,'dekonstr']], evo: [36, 29] },
  29: { name: 'Eksamensgast',   type: 'MORK', base: [80, 95, 70, 85], catchRate: 0.1, xp: 180, shape: 'ghost', color: '#3b0764', learn: [[38,'krise']] },
  30: { name: 'Skyggefilosof',  type: 'MORK', base: [60, 70, 55, 50], catchRate: 0.45, xp: 80, shape: 'blob', color: '#581c87',
        learn: [[1,'skygge'],[1,'protest'],[30,'dekonstr'],[36,'krise']] },
  31: { name: 'Kaffeskygge',    type: 'MORK', base: [50, 60, 45, 75], catchRate: 0.55, xp: 70, shape: 'drop', color: '#292524',
        learn: [[1,'skygge'],[1,'dask'],[29,'protest']] },
};

const STARTERS = [1, 3, 5];

// Ville monstre per sone (sonene står i world.js): [art, minNivå, maksNivå, vekt]
const ENCOUNTERS = {
  dyprenna: [[7, 2, 4, 40], [8, 3, 5, 35], [12, 4, 6, 10], [27, 4, 5, 5], [9, 3, 5, 10]],
  rute1:    [[8, 4, 7, 25], [9, 4, 7, 25], [10, 4, 7, 25], [13, 5, 7, 25]],
  rute2:    [[13, 9, 12, 30], [15, 9, 12, 30], [18, 10, 12, 20], [10, 9, 11, 20]],
  rute3:    [[16, 14, 17, 25], [18, 14, 17, 25], [19, 15, 18, 30], [27, 15, 17, 20]],
  rute4:    [[20, 19, 22, 30], [19, 19, 22, 20], [21, 19, 22, 30], [22, 20, 22, 20]],
  rute5:    [[22, 23, 26, 30], [21, 23, 26, 20], [24, 23, 26, 30], [26, 24, 27, 20]],
  dragvoll: [[28, 30, 34, 35], [30, 31, 35, 25], [31, 30, 33, 35], [29, 36, 38, 5]],
  rute6:    [[26, 28, 32, 30], [23, 30, 32, 15], [25, 30, 32, 15], [12, 28, 31, 20], [17, 29, 31, 20]],
};

const START_BAG = { nett: 5, kaffe: 3 };
const ITEMS = {
  nett:  { name: 'Planktonnett', info: 'Fanger ville Siving-Mon' },
  kaffe: { name: 'Kontorkaffe',  info: 'Gir 30 HP tilbake' },
};

// ---------- Trenere ----------
// id må være unik (lagres i save.beaten). team: [art, nivå].
// gym: nummeret på søknaden (gir et tilbud/badge). league: rekkefølge i Hovedbygningen på Gløshaugen.
const TRAINERS = {
  // Tyholt – manhulitter fra Mannhullets undergrupper
  luren:    { name: 'Manhulitt fra Tåkeluren', team: [[9, 4]],            reward: { nett: 1 },
              intro: 'BÆÆÆÆ! Hørte du ikke tåkeluren?', lose: 'Ok, du hørte den.' },
  pinnar:   { name: 'Manhulitt fra Marine Pinnar', team: [[10, 5]],       reward: { nett: 1 },
              intro: 'Jeg har akkurat lagt opp masker. Klar?', lose: 'Nå mistet jeg en maske...' },
  mit:      { name: 'Manhulitt fra MIT',       team: [[9, 5], [10, 5]],   reward: { kaffe: 1 },
              intro: 'Mannhullets interne Teater presenterer: din undergang!', lose: 'Teppefall.' },
  sekstant: { name: 'Manhulitt fra Sekstanten', team: [[7, 6], [8, 6]],   reward: { nett: 1 },
              intro: 'Jeg kodet nettsiden. Jeg kan kode deg ut av kampen også.', lose: '404: seier ikke funnet.' },
  dapt:     { name: 'Nydøpt manhulitt',        team: [[7, 5], [7, 6]],    reward: { kaffe: 1 },
              intro: 'Jeg ble nettopp døpt i fiskeslo i Ravnkloa. Ingenting kan skremme meg nå!', lose: 'Jeg lukter fortsatt fisk...' },
  // Rute 1 – Mannhullet-folk og Ægir-studenter
  lauget:   { name: 'Manhulitt fra Ølbryggerlauget', team: [[13, 6], [7, 6]], reward: { kaffe: 1 },
              intro: 'Lauget tester årets brygg på deg!', lose: 'Skål for en god kamp.' },
  mgk:      { name: 'Manhulitt fra MGK',       team: [[8, 7], [13, 7]],   reward: { nett: 2 },
              intro: 'Fore! Marin Golfklubb tar ingen fanger.', lose: 'Rett i vannhinderet.' },
  aegir1:   { name: 'Havbruker fra Ægir',      team: [[8, 7], [12, 7]],   reward: { nett: 2 },
              intro: 'Dere marinere bygger båtene, vi fyller merdene!', lose: 'Laksen min ble rømt...' },
  aegir2:   { name: 'Ægir-student med vaders', team: [[7, 7], [8, 8]],    reward: { kaffe: 1 },
              intro: 'Jeg skal bare sjekke lusetallet først. Ok, kamp!', lose: 'Tilbake til merdkanten.' },
  // Kjemiblokkene – chemikere fra HC
  chem1:    { name: 'Chemiker på vei til Kjellern', team: [[13, 9], [15, 9]], reward: { kaffe: 1 },
              intro: 'Kjellern åpner snart, så dette går fort!', lose: 'Jeg trenger en på Kjellern etter dette.' },
  chem2:    { name: 'Chemiker i labfrakk',     team: [[15, 10]],          reward: { nett: 1 },
              intro: 'Vernebriller på! Denne reaksjonen er eksoterm.', lose: 'Utbyttet ble 3 %.' },
  chem3:    { name: 'Chemiker som planlegger Vinterblotet', team: [[13, 10], [14, 11]], reward: { kaffe: 2 },
              intro: 'Jubileumsuka trenger frivillige. Taper du, melder du deg!', lose: 'Ok, jeg finner noen andre.' },
  // Rute 2–6
  pyro:     { name: 'Chemiker fra Pyrogruppen', team: [[15, 11], [13, 12]], reward: { nett: 2 },
              intro: 'Smell, lys og flammer – la oss se hva du tåler!', lose: 'Det var en blindgjenger.' },
  verksted: { name: 'Smørekopp-student i verkstedet',        team: [[16, 15], [18, 16]], reward: { kaffe: 2 },
              intro: 'Har du riktig toleranse på lagrene dine?', lose: 'H7/g6, du passet perfekt.' },
  hoyspent: { name: 'Høyspentlab-assistent', team: [[19, 20], [20, 21]], reward: { nett: 2 },
              intro: 'Ikke rør det gule kabinettet. Rør heller meg!', lose: 'Kortslutning.' },
  roros:    { name: 'Bergstudent på vei til Røros-hytta',  team: [[21, 24], [22, 25]], reward: { kaffe: 2 },
              intro: 'Vi er på vei til hytta. Du står i veien.', lose: 'Ses på hytta!' },
  bygger:   { name: 'Byggstudent med hjelm', team: [[24, 29], [26, 30]], reward: { nett: 3 },
              intro: 'Betongen må herde i 28 døgn. Jeg trenger bare én kamp.', lose: 'Riss i forskalingen...' },

  // Studenter fra andre linjer (navnet vises som "X utfordrer deg til kamp!")
  medisin:  { name: 'Søt medisinstudent',    team: [[13, 8], [9, 8]],    reward: { kaffe: 2 },
              intro: 'Jeg har vakt om en time, så dette blir kjapt.', lose: 'Jeg skriver ut en resept på mer trening til deg... nei vent.' },
  indoker:  { name: 'Indøker med dress',      team: [[15, 16], [18, 16]], reward: { nett: 2 },
              intro: 'La oss se på dette som en business case.', lose: 'Jeg tar det med i LinkedIn-innlegget mitt.' },
  datatek:  { name: 'Datateknolog uten søvn', team: [[20, 24], [19, 24]], reward: { kaffe: 2 },
              intro: 'Det funker på min maskin!', lose: 'Segmentation fault (core dumped).' },
  dragv1:   { name: 'Protesterende Dragvolling', team: [[31, 31], [30, 32]], reward: { nett: 2 },
              intro: 'Ned med Gløshaugen-hegemoniet!', lose: 'Dette skal jeg skrive en kronikk om.' },
  dragv2:   { name: 'Filosofistudent i skyggen', team: [[28, 33], [30, 33]], reward: { kaffe: 2 },
              intro: 'Men hva ER egentlig en kamp?', lose: 'Kanskje tapet aldri fant sted.' },
  dragv3:   { name: 'Mastergrad i 9. år',     team: [[31, 34], [28, 35], [30, 35]], reward: { nett: 3, kaffe: 2 },
              intro: 'Jeg har vært her lenger enn bygningen.', lose: 'Kanskje jeg leverer neste semester.' },

  // Gymmer: internshipsøknader via bedriftskontaktene
  gym1: { name: 'Bedriftskontakt Marin', gym: 1, badge: 'Sommerjobb: Kavitasjon AS', team: [[8, 9], [12, 10], [7, 11]], reward: { nett: 3, kaffe: 2 },
          intro: 'Søknaden din til Kavitasjon AS er mottatt. Case-intervju: vis hva laget ditt kan!', lose: 'Gratulerer – du har fått sommerjobb!' },
  gym2: { name: 'HC sin bedriftskontakt', gym: 2, badge: 'Internship: Katalysator ASA', team: [[15, 13], [13, 14], [15, 15]], reward: { nett: 3, kaffe: 2 },
          intro: 'Katalysator ASA ser etter folk som reagerer raskt.', lose: 'Reaksjonen gikk til fullføring. Du er ansatt!' },
  gym3: { name: 'Smørekoppens bedriftskontakt', gym: 3, badge: 'Internship: Tannhjul & Sønn', team: [[18, 18], [16, 19], [17, 20]], reward: { nett: 3, kaffe: 3 },
          intro: 'Tannhjul & Sønn: vi tester utmattingsstyrken din.', lose: 'Ingen brudd etter 10⁷ sykler. Velkommen!' },
  gym4: { name: 'Elektros bedriftskontakt', gym: 4, badge: 'Internship: Høyspent Kraft', team: [[19, 22], [20, 23], [6, 24]], reward: { nett: 4, kaffe: 3 },
          intro: 'Høyspent Kraft. Klarer du spenningen?', lose: 'Du holdt spenningen. Kontrakten er din!' },
  gym5: { name: 'BSF sin bedriftskontakt', gym: 5, badge: 'Trainee: Dypgruva AS', team: [[22, 26], [21, 27], [23, 28]], reward: { nett: 4, kaffe: 3 },
          intro: 'Dypgruva AS borer dypt. Har du det som skal til?', lose: 'Du fant malmen! Trainee-plassen er din.' },
  gym6: { name: 'Aarhønens bedriftskontakt', gym: 6, badge: 'Trainee: Armert Betong AS', team: [[26, 30], [24, 31], [25, 33]], reward: { nett: 5, kaffe: 4 },
          intro: 'Armert Betong AS: siste søknad. Bæreevnen din testes nå.', lose: 'Bruddgrensetilstanden holdt. Gratulerer!' },

  // Gløshaugen (ligaen) – Hovedbygningen, med Rektor som siste boss
  league1:  { name: 'Studieveilederen',       league: 1, team: [[4, 34], [12, 33], [25, 34]], reward: {},
              intro: 'Velkommen til Hovedbygningen! Har du riktig antall studiepoeng?', lose: 'Alt ser i orden. Gå videre.' },
  league2:  { name: 'Eksamenskontoret',       league: 2, team: [[14, 35], [20, 35], [2, 36]], reward: {},
              intro: 'Kandidatnummeret ditt, takk. Og ingen hjelpemidler.', lose: 'Bestått. Neste rom.' },
  league3:  { name: 'Dekanen',                league: 3, team: [[23, 36], [6, 36], [29, 36]], reward: {},
              intro: 'Fakultetet har fulgt med på deg.', lose: 'Rektor venter i Festsalen.' },
  champion: { name: 'Rektor',                 league: 4, team: [[2, 40], [4, 40], [6, 40], [25, 39], [29, 40], [11, 38]], reward: {},
              intro: 'Så du har kommet deg helt til Festsalen. Vis meg at du fortjener vitnemålet.', lose: 'Gratulerer, sivilingeniør! Du har vunnet Siving-Mon!' },
};
const LEAGUE = ['league1', 'league2', 'league3', 'champion'];
const GYM_COUNT = 6;
