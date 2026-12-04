// Siving-Mon – trenere, bosser, rival og ville monstre.
// team: [[artsnavn, level, kallenavn?]]. '@rival' = rivalens starterlinje (velger riktig utviklingstrinn selv).
// before/after: replikker før og etter kamp. medal/place: fagprøve. money/reward: valgfri belønning.
// Navnet vises som «<name> utfordrer deg til kamp!» – skriv det som en rolle, ikke et personnavn.

// Felter: name, team [[art, level, kallenavn?]], boss, medal/place (fagprøve), reward {gjenstand: antall}, money,
// tutorial (tap gir ikke blackout), dlg (dialog-ID i dialogue.js hvis ulik trener-ID),
// talk (hendelse når man snakker med en slått trener), optional (kampen kan avslås).
const TRAINERS = {
  // ---------- Rival (dialog: rival_*) ----------
  rival_prolog:   { name: '@rival', team: [['@rival', 5]], tutorial: true, money: 200 },
  rival_hc:       { name: '@rival', team: [['Krillo', 18], ['Humlebobl', 19], ['@rival', 22]], tutorial: true },
  rival_berg:     { name: '@rival', team: [['Krillmaster', 38], ['Bryggmester', 38], ['Bjørkis', 39], ['@rival', 42]], tutorial: true },
  rival_nabla:    { name: '@rival', team: [['Krillmaster', 47], ['Bryggmester', 47], ['Bjørkemor', 48], ['Litiumion', 48], ['@rival', 51]], tutorial: true },
  rival_stripa:   { name: '@rival', team: [['Krillmaster', 62], ['Bryggmester', 62], ['Bjørkemor', 63], ['Litiumion', 64], ['Kvantekatt', 64], ['@rival', 67]] },
  rival_postgame: { name: '@rival', team: [['Krillmaster', 82], ['Bryggmester', 82], ['Bjørkemor', 83], ['Litiumion', 84], ['Kvantekatt', 84], ['@rival', 88]], tutorial: true },

  // ---------- Mannhullet / Tyholt ----------
  man_first:     { name: 'Nybarslet Mannhullitt', team: [['Krillo', 4]] },
  man_third:     { name: 'Sliten tredjeklassing', team: [['Torsko', 5], ['Hybelrotte', 5]] },
  man_taakelur:  { name: 'Mannhullitt fra Tåkeluren', team: [['Luris', 5], ['Garnøgle', 5]] },
  man_offshore:  { name: 'Offshoreentusiast', team: [['Torsko', 7], ['Ankris', 7]] },
  man_model:     { name: 'Modellbygger', team: [['Krabbeklo', 6], ['Tanghest', 6]] },
  man_dive:      { name: 'Mannhullitt på vei til Låven', team: [['Krillo', 7], ['Taresprett', 7]] },
  man_aegir:     { name: 'Ægir-student langs kystruta', team: [['Torsko', 8], ['Brennmanet', 8]] },
  man_stability: { name: 'Stabilitetsentusiast', team: [['Tanghest', 8], ['Krabbeklo', 9]] },
  agent_man:     { name: 'Mystisk trener', team: [['Kaffeskygge', 9], ['Hybelrotte', 10]], boss: true },

  // ---------- Moholt ----------
  moholt_kollektiv: { name: 'Student i kollektiv', team: [['Hybelrotte', 9], ['Duekompis', 9]] },
  moholt_vask:      { name: 'Nablist med vaskeliste', team: [['Nablaling', 9], ['Bitling', 10]] },
  moholt_deadline:  { name: 'Student med innlevering 23.59', team: [['Ekornis', 10], ['Kaffeskygge', 11]] },

  // ---------- HC ----------
  hc_glass:    { name: 'Chemicker med kost og brett', team: [['Syrling', 11], ['Bakterion', 11]] },
  hc_finland:  { name: 'Chemickeren fra Finland', team: [['Humlebobl', 12], ['Glødis', 12]] },
  hc_process:  { name: 'Prosessstudent', team: [['Molekylo', 13], ['Reagentus', 13]] },
  hc_bio:      { name: 'Bioteknolog', team: [['Soppolin', 14], ['Bakterion', 14]] },
  hc_material: { name: 'Materialstudent', team: [['Sveisbit', 14], ['Molekylo', 15]] },
  hc_hms:      { name: 'Labassistent', team: [['Reagentus', 15], ['Syrling', 15]] },
  hc_thermo:   { name: 'Termostudent', team: [['Bunsius', 15], ['Glødis', 16]] },
  hc_racer:    { name: 'Chemie Grand Prix-entusiast', team: [['Smellbong', 16], ['Batterus', 16]] },
  agent_hc1:   { name: 'Team Dragvoll-agent', team: [['Kaffeskygge', 15], ['Bakterion', 15]] },
  agent_hc2:   { name: 'Team Dragvoll-agent', team: [['Protestkråke', 16], ['Syrling', 16]] },

  // ---------- Smørekoppen ----------
  sm_bjoerk:   { name: 'Bjørklangen-entusiast', team: [['Smøris', 17], ['Boltix', 17]] },
  sm_cad:      { name: 'CAD-entusiast', team: [['Robotarmen', 18], ['Klikkus', 18]] },
  sm_gear:     { name: 'Girkassestudent', team: [['Boltix', 19], ['Stempelmus', 19]] },
  sm_workshop: { name: 'Verkstedstudent', team: [['Dreibenkus', 20], ['Smøris', 20]] },
  sm_sim:      { name: 'FEM-entusiast', team: [['Kondensatus', 21], ['Dreibenkus', 21]] },
  sm_racing:   { name: 'Studentprosjektmekaniker', team: [['Stempelmus', 22], ['Litiumion', 22]] },
  sm_thermal:  { name: 'Motorstudent', team: [['Lavaling', 22], ['Stempelmus', 23]] },
  sm_machine:  { name: 'Ukontrollert produksjonsmonster', team: [['Girkassen', 22], ['Robotarmen', 23]], boss: true },

  // ---------- Omega ----------
  omega_kyb:     { name: 'Kybernetiker', team: [['Robotarmen', 24], ['Kondensatus', 24]] },
  omega_circuit: { name: 'Elektrostudent', team: [['Diodix', 25], ['Ampæl', 25]] },
  omega_robot:   { name: 'Robotbygger', team: [['Robotarmen', 26], ['Batterus', 26]] },
  omega_power:   { name: 'Kraftsystemstudent', team: [['Transformon', 28], ['Litiumion', 27]] },
  omega_sign:    { name: 'Student med fortegnsfeil', team: [['Spolex', 27], ['Diodix', 27]] },
  omega_scope:   { name: 'Oscilloskopentusiast', team: [['Loddeling', 28], ['Pikselus', 28]] },
  admin_omega:   { name: 'Team Dragvoll-administrator', team: [['Segfaulter', 30], ['Kvantekatt', 30], ['Kontinuasjonsgast', 31], ['Spolex', 32]], boss: true },

  // ---------- Berg ----------
  berg_pockets: { name: 'Bergmann med fulle lommer', team: [['Malmus', 31], ['Kobberkis', 31]] },
  berg_granite: { name: 'Geologistudent', team: [['Kvartsix', 32], ['Geodus', 32]] },
  berg_fossil:  { name: 'Fossiljeger', team: [['Ammonitus', 33], ['Trilobor', 33]] },
  berg_geo:     { name: 'Geoteknikkstudent', team: [['Mosegrodd', 34], ['Malmus', 34]] },
  berg_field:   { name: 'Feltarbeider', team: [['Lavaling', 34], ['Kobberkis', 35]] },
  berg_hammer:  { name: 'Mineraljeger', team: [['Kvartsix', 35], ['Varmevekslus', 35], ['Geodus', 36]] },
  agent_berg1:  { name: 'Team Dragvoll-agent', team: [['Deadlinedemon', 34], ['Malmus', 34]] },
  agent_berg2:  { name: 'Team Dragvoll-agent', team: [['Kaffeskygge', 35], ['Kvartsix', 35], ['Hybelrotte', 35]] },
  admin_berg:   { name: 'Team Dragvoll-administrator', team: [['Eksistensio', 38], ['Gruvgolem', 38], ['Segfaulter', 39]], boss: true },

  // ---------- Aarhønen ----------
  aar_beam:       { name: 'Bjelkestudent', team: [['Spirling', 38], ['Konglis', 38]] },
  aar_concrete:   { name: 'Betongentusiast', team: [['Malmus', 39], ['Mosegrodd', 39]] },
  aar_wood:       { name: 'Trekonstruktør', team: [['Grantroll', 40], ['Bjørkis', 40]] },
  aar_env:        { name: 'Miljøstudent', team: [['Mykorrhiza', 41], ['Taresprett', 41]] },
  aar_bridge_npc: { name: 'Broingeniør', team: [['Limtreant', 41], ['Ankris', 42]] },
  aar_group:      { name: 'Gruppeprosjektstudent', team: [['Ekornsjef', 42], ['Bjørkis', 42], ['Konglis', 42]] },
  agent_aar:      { name: 'Team Dragvoll-agent', team: [['Masterdemon', 43], ['Selbugran', 42], ['Skyggefilosof', 42]], boss: true },

  // ---------- Nabla ----------
  nabla_proof: { name: 'Nablist', team: [['Nablaling', 45], ['Pendelus', 45]] },
  nabla_math:  { name: 'Matematiker', team: [['Integralus', 46], ['Gradientus', 46]] },
  nabla_phys:  { name: 'Fysiker', team: [['Pendelus', 46], ['Fotonix', 46]] },
  nabla_quant: { name: 'Kvantestudent', team: [['Kvantekatt', 47], ['Fotonix', 47]] },
  nabla_num:   { name: 'Numeriker', team: [['Integralus', 48], ['Cachemus', 48]] },
  nabla_units: { name: 'Dimensjonsanalytiker', team: [['Oscillon', 48], ['Diodix', 48]] },
  nabla_rel:   { name: 'Relativitetsentusiast', team: [['Fourierus', 49], ['Laplacius', 49]] },

  // ---------- Abakus ----------
  abak_local:   { name: 'Abakul med produksjonsfeil', team: [['Bitling', 52], ['Bugsy', 52]] },
  abak_git:     { name: 'Git-entusiast', team: [['Klikkus', 52], ['Cachemus', 53]] },
  abak_lan:     { name: 'LAN-entusiast', team: [['Pikselus', 53], ['Mekklakk', 53]] },
  abak_algo:    { name: 'Algoritmestudent', team: [['Cachemus', 54], ['Kompilox', 54]] },
  abak_ai:      { name: 'AI-entusiast', team: [['Abakulus', 55], ['Kvantekatt', 55]] },
  abak_front:   { name: 'Frontendutvikler', team: [['Pikselus', 55], ['Robotarmen', 55]] },
  abak_backend: { name: 'Backendutvikler', team: [['Segfaulter', 56], ['Klikkus', 56]] },
  agent_ab:     { name: 'Team Dragvoll-agent', team: [['Segfaulter', 56], ['Eksistensio', 56], ['Deadlinedemon', 56]], boss: true },
  agent_ab2:    { name: 'Team Dragvoll-agent', team: [['Kaffeskygge', 54], ['Bugsy', 55]] },

  // ---------- Dragvoll ytre ----------
  drag_protest:   { name: 'Protesterende Dragvolling', team: [['Protestkråke', 14], ['Skyggefilosof', 15]] },
  drag_debate:    { name: 'Overivrig debattant', team: [['Skyggefilosof', 16], ['Protestkråke', 16]] },
  drag_socio:     { name: 'Sosiologistudent', team: [['Kaffeskygge', 16], ['Pensumspøkelse', 16]] },
  drag_phil:      { name: 'Filosofistudent', team: [['Skyggefilosof', 17], ['Kvantekatt', 17]] },
  drag_source:    { name: 'Kildekritisk Dragvolling', team: [['Pensumspøkelse', 17], ['Duekompis', 17]] },
  drag_master:    { name: 'Masterstudent med mange utkast', team: [['Deadlinedemon', 18], ['Kaffeskygge', 18]] },
  drag_political: { name: 'Politisk engasjert Dragvolling', team: [['Protestkråke', 18], ['Hybelrotte', 18]] },
  drag_library:   { name: 'Bibliotekstudent', team: [['Pensumspøkelse', 19], ['Skyggefilosof', 19]] },

  // ---------- Dragvolls hovedbase ----------
  base_agent:  { name: 'Team Dragvoll-agent', team: [['Pensumspøkelse', 54], ['Kollektivrotte', 54]] },
  base_phil:   { name: 'Filosof i kjelleren', team: [['Eksistensio', 56], ['Kaffeskygge', 55]] },
  base_master: { name: 'Evig masterstudent', team: [['Kontinuasjonsgast', 57], ['Deadlinedemon', 57]] },
  base_lab:    { name: 'Team Dragvoll-agent', team: [['Segfaulter', 58], ['Masterdemon', 57]] },
  admin_base:  { name: 'Team Dragvoll-administrator', team: [['Eksamensgast', 59], ['Segfaulter', 60], ['Oscillon', 60], ['Kontinuasjonsgast', 61]], boss: true },
  dragvoll_boss: { name: 'Den evige masterstudenten', team: [['Eksamensgast', 59], ['Kontinuasjonsgast', 60], ['Oscillon', 61], ['Segfaulter', 62], ['Masterdemon', 64]], boss: true, reward: { masterkapsel: 1 } },

  // ---------- Stripa ----------
  str_merch:    { name: 'Student med full merch-pose', team: [['Kantinemåke', 58], ['Ekornsjef', 59]], reward: { espresso: 3 } },
  str_project:  { name: 'Studentprosjektmedlem', team: [['Litiumion', 59], ['Turbinox', 59], ['Kompilox', 60]] },
  str_bedpres:  { name: 'Bedriftspresentasjonstrener', team: [['Robotarmen', 60], ['Litiumion', 60]] },
  str_sommer:   { name: 'Sommerjobbsøker', team: [['Kollektivrotte', 60], ['Bjørkemor', 61]] },
  str_nito:     { name: 'NITO-student', team: [['Transformon', 61], ['Gruvgolem', 61]] },
  str_tekna:    { name: 'Tekna-student', team: [['Superkondis', 61], ['Abakulus', 62], ['Transformon', 62]] },
  str_dnv:      { name: 'DNV-inspirert standtrener', team: [['Azipodon', 62], ['Ankris', 62]] },
  str_offshore: { name: 'Offshorebedriftens trener', team: [['Kongekrabbe', 62], ['Blåhvalen', 63]] },
  str_consult:  { name: 'Konsulent', team: [['Kvantorius', 63], ['Laplacius', 63], ['Eksistensio', 64]] },
  str_med:      { name: 'Søt medisinstudent', team: [['Garnøgle', 62], ['Kolonius', 63], ['Mykorrhiza', 63]] },
  str_ntnui:    { name: 'NTNUI-entusiast', team: [['Ekornsjef', 63], ['Tåkelurven', 64]] },

  // ---------- Fagprøver (dialog: <by>_trial) ----------
  gym1: { name: 'Marinprofessoren', medal: 'Havmedaljen', place: 'Havbassengprøven i Mannhullet', boss: true, dlg: 'man_trial',
          team: [['Torsko', 9], ['Krabbeklo', 10], ['Brennmanet', 12]] },
  gym2: { name: 'Reaktormesteren', medal: 'Reaktormedaljen', place: 'Prosesskontroll i HC', boss: true, dlg: 'hc_trial',
          team: [['Syrling', 16], ['Glødis', 17], ['Katalyx', 20]] },
  gym3: { name: 'Verkstedmesteren', medal: 'Tannhjulsmedaljen', place: 'Maskinmesterprøven i Smørekoppen', boss: true, dlg: 'sm_trial',
          team: [['Boltix', 23], ['Smøris', 24], ['Girkassen', 25], ['Robotarmen', 27]] },
  gym4: { name: 'Kraftmesteren', medal: 'Spenningsmedaljen', place: 'Kraftprøven i Omega', boss: true, dlg: 'omega_trial',
          team: [['Ampæl', 30], ['Pikselus', 31], ['Litiumion', 32], ['Megaamp', 34]] },
  gym5: { name: 'Bergmesteren', medal: 'Mineralmedaljen', place: 'Bergmannsprøven i Berg', boss: true, dlg: 'berg_trial',
          team: [['Malmus', 36], ['Kobberkis', 38], ['Geodus', 39], ['Gruvgolem', 41]] },
  gym6: { name: 'Byggmesteren', medal: 'Konstruksjonsmedaljen', place: 'Konstruksjonsprøven i Aarhønen', boss: true, dlg: 'aar_trial',
          team: [['Bjørkemor', 42], ['Ankris', 44], ['Selbugran', 45], ['Limtreant', 47]] },
  gym7: { name: 'Teorimesteren', medal: 'Nablamedaljen', place: 'Det teoretiske problemet i Nabla', boss: true, dlg: 'nabla_trial',
          team: [['Pendelus', 49], ['Kvantekatt', 50], ['Fourierus', 52], ['Gradientus', 53], ['Oscillon', 54]] },
  gym8: { name: 'Algoritmemesteren', medal: 'Algoritmemedaljen', place: 'Debugging i Abakus', boss: true, dlg: 'abak_trial',
          team: [['Cachemus', 56], ['Segfaulter', 58], ['Abakulus', 58], ['Mekklakk', 59], ['Kompilox', 61]] },

  // ---------- Siving-ligaen ----------
  elite_math:      { name: 'Matematikkprofessoren', boss: true, team: [['Laplacius', 65], ['Fourierus', 66], ['Kvantorius', 66], ['Oscillon', 67], ['Kompilox', 68]] },
  elite_physics:   { name: 'Fysikkprofessoren', boss: true, team: [['Megaamp', 67], ['Teslakraken', 68], ['Blåhvalen', 68], ['Smelteovnus', 69], ['Fotonix', 70]] },
  elite_mechanics: { name: 'Mekanikkprofessoren', boss: true, team: [['CNC-kolossen', 69], ['Girkassen', 70], ['Gruvgolem', 71], ['Massivtrus', 71], ['Rørosaurus', 72]] },
  elite_thermo:    { name: 'Termodynamikkprofessoren', boss: true, team: [['Vulkanor', 71], ['Brennerion', 72], ['Polymerion', 72], ['Abyssalux', 73], ['Kolonius', 74]] },
  rektor:          { name: 'Rektor', boss: true, dlg: 'rector_final', team: [['Turbinox', 73], ['Transformon', 74], ['Gruvgolem', 74], ['Pyroklast', 75], ['Azipodon', 76], ['NTH-Titan', 78]] },

  // ---------- Sluppen ----------
  sluppen_vakt:    { name: 'Eksamensvakten', team: [['Eksamensgast', 82], ['Kontinuasjonsgast', 82]] },
  sluppen_math:    { name: 'Mattemarerittet', boss: true, team: [['Laplacius', 82], ['Kvantorius', 85], ['Fourierus', 87]] },
  sluppen_mech:    { name: 'Frittlegemediagrammet', boss: true, team: [['CNC-kolossen', 85], ['Rørosaurus', 87], ['Kongekrabbe', 90]] },
  sluppen_thermo:  { name: 'Entropien', boss: true, team: [['Vulkanor', 88], ['Polymerion', 90], ['Pyroklast', 93]] },
  sluppen_electro: { name: 'Kortslutningen', boss: true, team: [['Teslakraken', 90], ['Megaamp', 92], ['Blåhvalen', 95]] },
  eksamen:         { name: 'Eksamen', boss: true, dlg: 'sluppen_final',
                     team: [['Fourierus', 94, 'Integralmareritt'], ['Segfaulter', 95, 'Følgefeilen'], ['Rørosaurus', 96, 'Bjelkebruddet'], ['Pyroklast', 97, 'Entropikjempen'], ['Megaamp', 98, 'Tidsnøden'], ['Eksistensio', 100, 'Kontemon']] },

  // ---------- Sideoppdrag og sideområder ----------
  med_student:  { name: 'Søt medisinstudent', team: [['Garnøgle', 20], ['Kolonius', 22], ['Mykorrhiza', 22]] },
  oya_placebo:  { name: 'Placebo-inspirert trener', team: [['Molekylo', 18], ['Bakterion', 18]] },
  oya_turnus:   { name: 'Turnusinteressert student', team: [['Kolonius', 24], ['Ekornsjef', 24]] },
  ntnui1: { name: 'NTNUI-orienteringsløper', team: [['Ekornsjef', 24], ['Konglis', 24]] },
  ntnui2: { name: 'NTNUI-roer', team: [['Tanghest', 26], ['Skreiko', 26]] },
  ntnui3: { name: 'NTNUI-klatrer', team: [['Kvartsix', 28], ['Malmus', 28]] },
  ntnui4: { name: 'Idrettstrener', team: [['Tåkelurven', 30], ['Ekornsjef', 30], ['Kollektivrotte', 31]], reward: { energidrikk: 5 } },
  laven_dykker1: { name: 'Dykkerstudent', team: [['Krabbeklo', 18], ['Taresprett', 18]] },
  laven_dykker2: { name: 'Dykkeinstruktør', team: [['Skreiko', 22], ['Brennmanet', 21], ['Tanghest', 22]] },
  samf1: { name: 'Turneringsdeltaker', team: [['Krillmaster', 35], ['Kollektivrotte', 35]] },
  samf2: { name: 'Turneringsfavoritt', team: [['Litiumion', 37], ['Bryggmester', 37]] },
  samf3: { name: 'Fjorårets vinner', team: [['Megaamp', 39], ['Selbugran', 39], ['Kvantekatt', 40]], reward: { semesterferie: 1 } },
  uka:   { name: 'UKA-frivillig', team: [['Grillfyr', 30], ['Kantinemåke', 30]] },
  sol_trener: { name: 'Student med fersk lønn', team: [['Kantinemåke', 12], ['Torsko', 13]] },
  dnv:   { name: 'DNV-representant på stand', team: [['Ankris', 20], ['Krabbeklo', 21]], reward: { havkapsel: 3 } },
  intern1: { name: 'Rederiets rekrutterer', team: [['Skreiko', 26], ['Propelljet', 26]] },
  intern2: { name: 'Kraftselskapets rekrutterer', team: [['Transformon', 34], ['Litiumion', 34]] },
  intern3: { name: 'Konsulenthusets rekrutterer', team: [['Mekklakk', 56], ['Kompilox', 56], ['Robotarmen', 57]] },
  tarn_topp: { name: 'Utsiktsjegeren på toppen', team: [['Fotonix', 52], ['Krystallion', 53], ['Megaamp', 54]], reward: { kretskort: 1 } },
  munk_boss: { name: 'Festningsvokteren på Munkholmen', boss: true, team: [['Kongekrabbe', 70], ['Gruvgolem', 72], ['Blåhvalen', 74]], reward: { konteeksamen: 2 } },
  krypt_boss: { name: 'Resonansvokteren i krypten', boss: true, team: [['Krystallion', 68], ['Eksistensio', 70], ['Laplacius', 72]], reward: { fl_kvante: 1 } },
  dragvoll_retur1: { name: 'Team Dragvoll-agent (tilbake)', team: [['Masterdemon', 75], ['Eksamensgast', 75]] },
  protest_debatt: { name: 'Protesterende Dragvolling', team: [['Protestkråke', 10], ['Duekompis', 10]] },
};

// Kontinuasjonssesongen: rematch mot fagprøvebossene etter ligaen, level 75–90.
const REMATCH_LEVEL = { gym1: 75, gym2: 77, gym3: 79, gym4: 81, gym5: 83, gym6: 85, gym7: 87, gym8: 90 };
// Bedriftsligaen (postgame): level 85–100
const BEDRIFTSLIGA = [
  { name: 'Klasseselskapets inspektør', team: [['Azipodon', 85], ['Kongekrabbe', 86], ['Ankris', 86], ['Blåhvalen', 88], ['Teslakraken', 88]] },
  { name: 'Verftets prosjektleder', team: [['CNC-kolossen', 88], ['Turbinox', 89], ['Girkassen', 89], ['Dieselmus', 90], ['Robotarmen', 91]] },
  { name: 'Energiselskapets direktør', team: [['Transformon', 91], ['Superkondis', 92], ['Vulkanor', 92], ['Smelteovnus', 93], ['Litiumion', 94]] },
  { name: 'Konsulenthusets partner', team: [['Laplacius', 94], ['Eksistensio', 95], ['Teslakraken', 96], ['Kvantorius', 97], ['Polymerion', 98], ['Masterdemon', 100]] },
];

// Sideoppdrag/hendelser når man snakker med en trener man har slått
Object.assign(TRAINERS.man_taakelur, { talk: 'side_tisk_calendar' });
Object.assign(TRAINERS.man_offshore, { talk: 'off_med' });
Object.assign(TRAINERS.hc_finland, { talk: 'side_blue_suit' });
Object.assign(TRAINERS.sm_bjoerk, { talk: 'side_bjoerk' });
Object.assign(TRAINERS.berg_fossil, { talk: 'side_fossil_label' });
Object.assign(TRAINERS.str_bedpres, { reward: { cv_mal: 1 } });
for (const id of ['med_student', 'sol_trener', 'uka', 'ntnui1', 'ntnui2', 'ntnui3', 'ntnui4', 'laven_dykker1', 'laven_dykker2', 'samf1', 'samf2', 'samf3',
  'dnv', 'intern1', 'intern2', 'intern3', 'rival_postgame', 'protest_debatt', 'dragvoll_retur1']) TRAINERS[id].optional = true;

// ---------- Ville monstre ----------
// [art, min, maks, vekt]. Vektene i hver sone følger habitatet (f.eks. kystruta: Hav 60 %, Normal 20 %, Plante 10 %, Stål 7 %, sjeldne 3 %).
const ENCOUNTERS = {
  tyholt:        [['Hybelrotte', 2, 5, 25], ['Ekornis', 2, 5, 20], ['Duekompis', 2, 5, 20], ['Luris', 3, 6, 15], ['Spirling', 3, 5, 12], ['Garnøgle', 4, 6, 8]],
  havna:         [['Krillo', 2, 6, 35], ['Torsko', 3, 7, 25], ['Tanghest', 3, 7, 15], ['Krabbeklo', 4, 8, 15], ['Taresprett', 4, 7, 7], ['Bardehvalp', 6, 8, 3]],
  kystruta:      [['Torsko', 6, 10, 20], ['Krillo', 6, 10, 15], ['Brennmanet', 7, 10, 10], ['Tanghest', 6, 10, 15], ['Kantinemåke', 6, 10, 20], ['Taresprett', 6, 10, 10], ['Ankris', 7, 10, 7], ['Bardehvalp', 8, 10, 3]],
  moholt:        [['Hybelrotte', 5, 10, 25], ['Duekompis', 5, 10, 20], ['Ekornis', 5, 10, 15], ['Kantinemåke', 6, 11, 15], ['Luris', 6, 10, 10], ['Kaffeskygge', 8, 12, 10], ['Garnøgle', 7, 10, 5]],
  dragvoll_ytre: [['Protestkråke', 10, 18, 20], ['Skyggefilosof', 10, 18, 20], ['Kaffeskygge', 10, 18, 20], ['Hybelrotte', 10, 16, 20], ['Pensumspøkelse', 12, 20, 15], ['Kvantekatt', 15, 20, 5]],
  hc:            [['Humlebobl', 9, 14, 20], ['Reagentus', 9, 14, 15], ['Syrling', 10, 15, 15], ['Bakterion', 10, 15, 15], ['Molekylo', 11, 16, 10], ['Glødis', 11, 17, 10], ['Bunsius', 12, 17, 10], ['Soppolin', 12, 16, 5]],
  smorekoppen:   [['Boltix', 16, 21, 20], ['Smøris', 16, 21, 20], ['Dreibenkus', 17, 23, 15], ['Stempelmus', 17, 23, 15], ['Sveisbit', 18, 24, 10], ['Klikkus', 18, 24, 10], ['Lavaling', 18, 24, 10]],
  omega:         [['Ampæl', 23, 28, 20], ['Spolex', 23, 28, 15], ['Kondensatus', 24, 29, 15], ['Diodix', 24, 30, 10], ['Loddeling', 23, 28, 15], ['Batterus', 24, 30, 15], ['Pikselus', 25, 31, 10]],
  berg:          [['Malmus', 30, 35, 25], ['Kobberkis', 30, 36, 20], ['Kvartsix', 31, 37, 15], ['Geodus', 32, 38, 10], ['Lavaling', 30, 36, 15], ['Varmevekslus', 32, 38, 10], ['Vulkanor', 36, 38, 5]],
  aarhonen:      [['Spirling', 37, 41, 15], ['Bjørkis', 37, 42, 15], ['Grantroll', 38, 42, 15], ['Soppolin', 38, 43, 15], ['Mosegrodd', 38, 44, 10], ['Konglis', 37, 42, 10], ['Ekornsjef', 39, 44, 10], ['Taresprett', 38, 43, 10]],
  nabla:         [['Nablaling', 44, 48, 15], ['Pendelus', 44, 49, 15], ['Integralus', 45, 50, 15], ['Fotonix', 45, 51, 10], ['Kvantekatt', 46, 51, 10], ['Diodix', 44, 49, 10], ['Oscillon', 47, 51, 10], ['Kvartsix', 44, 48, 15]],
  abakus:        [['Bitling', 51, 55, 15], ['Bugsy', 51, 56, 15], ['Pikselus', 51, 56, 15], ['Cachemus', 52, 57, 15], ['Klikkus', 52, 57, 15], ['Abakulus', 53, 58, 10], ['Robotarmen', 53, 58, 10], ['Kompilox', 55, 58, 5]],
  base:          [['Pensumspøkelse', 53, 57, 15], ['Skyggefilosof', 53, 58, 15], ['Kollektivrotte', 53, 58, 15], ['Deadlinedemon', 54, 59, 15], ['Kontinuasjonsgast', 55, 60, 15], ['Segfaulter', 55, 60, 10], ['Eksamensgast', 56, 60, 10], ['Protestkråke', 53, 57, 5]],
  sluppen:       [['Masterdemon', 82, 90, 15], ['Eksistensio', 82, 90, 15], ['Laplacius', 83, 92, 15], ['CNC-kolossen', 84, 92, 15], ['Polymerion', 84, 93, 15], ['Teslakraken', 85, 95, 15], ['Kvantorius', 86, 95, 10]],
  solsiden:      [['Kantinemåke', 8, 16, 25], ['Duekompis', 8, 16, 20], ['Torsko', 9, 18, 20], ['Krillo', 8, 16, 15], ['Hybelrotte', 8, 14, 15], ['Krabbeklo', 12, 20, 5]],
  bakklandet:    [['Duekompis', 15, 24, 20], ['Ekornis', 15, 24, 20], ['Bjørkis', 16, 26, 20], ['Kantinemåke', 15, 25, 15], ['Konglis', 18, 28, 15], ['Luris', 18, 30, 10]],
  bakklandet_skjult: [['Ekornsjef', 35, 42, 30], ['Bjørkemor', 36, 44, 25], ['Mykorrhiza', 38, 45, 25], ['Tåkelurven', 38, 45, 20]],
  nidelva:       [['Torsko', 10, 20, 25], ['Tanghest', 10, 20, 20], ['Taresprett', 12, 24, 20], ['Krillo', 10, 18, 15], ['Skreiko', 22, 30, 15], ['Krillmaster', 25, 30, 5]],
  nidelva_sor:   [['Skreiko', 30, 40, 25], ['Krillmaster', 30, 40, 25], ['Taresprett', 30, 42, 20], ['Mosegrodd', 32, 45, 15], ['Abyssalux', 38, 45, 10], ['Bardehvalp', 35, 45, 5]],
  tarnet_nedre:  [['Kantinemåke', 15, 22, 25], ['Duekompis', 15, 22, 25], ['Spolex', 16, 24, 20], ['Loddeling', 16, 24, 15], ['Diodix', 18, 25, 10], ['Fotonix', 20, 25, 5]],
  tarnet_ovre:   [['Fotonix', 45, 52, 25], ['Megaamp', 46, 53, 20], ['Superkondis', 46, 54, 20], ['Kantinemåke', 45, 50, 20], ['Krystallion', 50, 55, 10], ['Teslakraken', 52, 55, 5]],
  munkholmen:    [['Kongekrabbe', 30, 40, 20], ['Skreiko', 25, 38, 20], ['Ankris', 28, 40, 20], ['Malmus', 25, 38, 15], ['Krillmaster', 30, 42, 15], ['Bardehvalp', 35, 45, 10]],
  munkholmen_indre: [['Kongekrabbe', 60, 70, 25], ['Abyssalux', 60, 72, 25], ['Gruvgolem', 62, 72, 20], ['Rørosaurus', 62, 74, 20], ['Blåhvalen', 66, 75, 10]],
  krypt:         [['Krystallion', 60, 70, 20], ['Eksistensio', 60, 72, 20], ['Laplacius', 60, 72, 20], ['Kontinuasjonsgast', 62, 74, 20], ['Geodus', 60, 70, 15], ['Eksamensgast', 70, 80, 5]],
  dykk:          [['Krillo', 15, 22, 20], ['Torsko', 15, 24, 20], ['Tanghest', 15, 25, 15], ['Brennmanet', 16, 26, 15], ['Taresprett', 15, 25, 15], ['Krabbeklo', 18, 30, 15]],
  dypet:         [['Abyssalux', 50, 62, 25], ['Blåhvalen', 55, 70, 15], ['Kongekrabbe', 52, 65, 20], ['Krillmaster', 50, 60, 20], ['Skreiko', 50, 60, 20]],
  dypgruve:      [['Gruvgolem', 60, 70, 25], ['Rørosaurus', 60, 72, 25], ['Krystallion', 62, 74, 20], ['Vulkanor', 62, 75, 20], ['Geodus', 60, 70, 10]],
  akselerator:   [['Fotonix', 60, 70, 25], ['Laplacius', 62, 72, 25], ['Superkondis', 60, 70, 25], ['Kvantorius', 64, 75, 25]],
  kjerne:        [['Kvantorius', 60, 72, 25], ['Segfaulter', 60, 72, 25], ['Mekklakk', 60, 70, 25], ['Kompilox', 60, 72, 25]],
};
