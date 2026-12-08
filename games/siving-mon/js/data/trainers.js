// Siving-Mon – trenere, bosser, rival og ville monstre.
// team: [[artsnavn, level, kallenavn?]]. '@rival' = rivalens starterlinje (velger riktig utviklingstrinn selv).
// before/after: replikker før og etter kamp. medal/place: prøve (gym). money/reward: valgfri belønning.
// Navnet vises som «<name> utfordrer deg til kamp!» – skriv det som en rolle, ikke et personnavn.

// Felter: name, team [[art, level, kallenavn?]], boss, medal/place (prøve), reward {gjenstand: antall}, money,
// tutorial (tap gir ikke blackout), dlg (dialog-ID i dialogue.js hvis ulik trener-ID),
// talk (hendelse når man snakker med en slått trener), optional (kampen kan avslås).
const TRAINERS = {
  // ---------- Rival (dialog: rival_*) ----------
  rival_prolog:   { name: '@rival', team: [['@rival', 6]], money: 200 },   // ekte kamp utenfor Mørchs hus: tap = RAPIDO
  rival_hc:       { name: '@rival', team: [['Krillo', 18], ['Humlebobl', 19], ['@rival', 22]], tutorial: true },
  rival_berg:     { name: '@rival', team: [['Krillmaster', 38], ['Bryggmester', 38], ['Bjørkis', 39], ['@rival', 42]], tutorial: true },
  rival_nabla:    { name: '@rival', team: [['Krillmaster', 47], ['Bryggmester', 47], ['Bjørkemor', 48], ['Superkondis', 48], ['@rival', 51]], tutorial: true },
  rival_stripa:   { name: '@rival', team: [['Krillmaster', 62], ['Bryggmester', 62], ['Bjørkemor', 63], ['Superkondis', 64], ['Fotonova', 64], ['@rival', 67]] },
  rival_postgame: { name: '@rival', team: [['Krillmaster', 82], ['Bryggmester', 82], ['Bjørkemor', 83], ['Superkondis', 84], ['Fotonova', 84], ['@rival', 88]], tutorial: true },

  // ---------- Mannhullet / Tyholt ----------
  man_first:     { name: 'Nybarslet Mannhullitt', team: [['Krillo', 3]] },
  man_third:     { name: 'Sliten tredjeklassing', team: [['Torsko', 4], ['Hybelrotte', 4]] },
  man_taakelur:  { name: 'Mannhullitt fra Tåkeluren', team: [['Luris', 4], ['Garnøgle', 5]] },
  man_offshore:  { name: 'Offshoreentusiast', team: [['Torsko', 6], ['Ankris', 7]] },
  man_model:     { name: 'Modellbygger', team: [['Tanghest', 6]] },
  tyholt_jogger: { name: 'Joggende student', team: [['Luris', 4], ['Kantinemåke', 4]] },
  tyholt_piknik: { name: 'Studenter på piknik', team: [['Fadderling', 5]] },
  man_dive:      { name: 'Mannhullitt på vei til Låven', team: [['Krillo', 6], ['Taresprett', 7]] },
  man_aegir:     { name: 'Ægir-student langs kystruta', team: [['Torsko', 7], ['Brennmanet', 8]] },
  man_stability: { name: 'Stabilitetsentusiast', team: [['Tanghest', 8], ['Krillo', 9]] },
  agent_man:     { name: 'Mystisk trener', team: [['Kaffeskygge', 9], ['Hybelrotte', 10]], boss: true },

  // ---------- Moholt ----------
  moholt_kollektiv: { name: 'Student i kollektiv', team: [['Hybelrotte', 9], ['Kantinemåke', 9]] },
  moholt_vask:      { name: 'Nablist med vaskeliste', team: [['Nabling', 9], ['Bitling', 10]] },
  moholt_deadline:  { name: 'Student med innlevering 23.59', team: [['Fadderling', 10], ['Kaffeskygge', 11]] },

  // ---------- HC ----------
  hc_glass:    { name: 'Chemicker med kost og brett', team: [['Syrling', 11], ['Pipettus', 11]] },
  hc_finland:  { name: 'Chemickeren fra Finland', team: [['Humlebobl', 12], ['Bunsius', 12]] },
  hc_process:  { name: 'Prosessstudent', team: [['Molekylo', 13], ['Reagentus', 13]] },
  hc_bio:      { name: 'Bioteknolog', team: [['Soppolin', 14], ['Pipettus', 14]] },
  hc_material: { name: 'Materialstudent', team: [['Sveisbit', 14], ['Molekylo', 15]] },
  hc_hms:      { name: 'Labassistent', team: [['Reagentus', 15], ['Syrling', 15]] },
  hc_thermo:   { name: 'Termostudent', team: [['Bunsius', 15], ['Bunsius', 16]] },
  hc_racer:    { name: 'Chemie Grand Prix-entusiast', team: [['Smellbong', 16], ['Kortslutt', 16]] },
  agent_hc1:   { name: 'Team Dragvoll-agent', team: [['Kaffeskygge', 15], ['Pipettus', 15]] },
  agent_hc2:   { name: 'Team Dragvoll-agent', team: [['Protestkråke', 16], ['Syrling', 16]] },

  // ---------- Smørekoppen ----------
  sm_bjoerk:   { name: 'Bjørklangen-entusiast', team: [['Smøris', 17], ['Boltix', 17]] },
  sm_cad:      { name: 'CAD-entusiast', team: [['Mekklakk', 18], ['Klikkus', 18]] },
  sm_gear:     { name: 'Girkassestudent', team: [['Boltix', 19], ['Sveisbit', 19]] },
  sm_workshop: { name: 'Verkstedstudent', team: [['Dreibenkus', 20], ['Smøris', 20]] },
  sm_sim:      { name: 'FEM-entusiast', team: [['Kondensatus', 21], ['Dreibenkus', 21]] },
  sm_racing:   { name: 'Studentprosjektmekaniker', team: [['Sveisbit', 22], ['Superkondis', 22]] },
  sm_thermal:  { name: 'Motorstudent', team: [['Sprengladd', 22], ['Sveisbit', 23]] },
  sm_machine:  { name: 'Ukontrollert produksjonsmonster', team: [['Girkassen', 22], ['Mekklakk', 23]], boss: true },

  // ---------- Omega ----------
  omega_kyb:     { name: 'Kybernetiker', team: [['Mekklakk', 24], ['Kondensatus', 24]] },
  omega_circuit: { name: 'Elektrostudent', team: [['Diodix', 25], ['Ampæl', 25]] },
  omega_robot:   { name: 'Robotbygger', team: [['Mekklakk', 26], ['Kortslutt', 26]] },
  omega_power:   { name: 'Kraftsystemstudent', team: [['Transformon', 28], ['Superkondis', 27]] },
  omega_sign:    { name: 'Student med fortegnsfeil', team: [['Spolex', 27], ['Diodix', 27]] },
  omega_scope:   { name: 'Oscilloskopentusiast', team: [['Loddeling', 28], ['Pikselus', 28]] },
  admin_omega:   { name: 'Team Dragvoll-administrator', team: [['Segfaulter', 30], ['Fotonova', 30], ['Kontinuasjonsgast', 31], ['Spolex', 32]], boss: true },

  // ---------- Berg ----------
  berg_pockets: { name: 'Bergmann med fulle lommer', team: [['Malmus', 31], ['Kobberkis', 31]] },
  berg_granite: { name: 'Geologistudent', team: [['Kvartsix', 32], ['Geodus', 32]] },
  berg_fossil:  { name: 'Fossiljeger', team: [['Kobberkis', 33], ['Grusling', 33]] },
  berg_geo:     { name: 'Geoteknikkstudent', team: [['Mosegrodd', 34], ['Malmus', 34]] },
  berg_field:   { name: 'Feltarbeider', team: [['Sprengladd', 34], ['Kobberkis', 35]] },
  berg_hammer:  { name: 'Mineraljeger', team: [['Kvartsix', 35], ['Kondensatus', 35], ['Geodus', 36]] },
  agent_berg1:  { name: 'Team Dragvoll-agent', team: [['Deadlinedemon', 34], ['Malmus', 34]] },
  agent_berg2:  { name: 'Team Dragvoll-agent', team: [['Kaffeskygge', 35], ['Kvartsix', 35], ['Hybelrotte', 35]] },
  admin_berg:   { name: 'Team Dragvoll-administrator', team: [['Eksistensio', 38], ['Gruvgolem', 38], ['Segfaulter', 39]], boss: true },

  // ---------- Aarhønen ----------
  aar_beam:       { name: 'Bjelkestudent', team: [['Spirling', 38], ['Konglis', 38]] },
  aar_concrete:   { name: 'Betongentusiast', team: [['Malmus', 39], ['Mosegrodd', 39]] },
  aar_wood:       { name: 'Trekonstruktør', team: [['Grantroll', 40], ['Bjørkis', 40]] },
  aar_env:        { name: 'Miljøstudent', team: [['Mykorrhiza', 41], ['Taresprett', 41]] },
  aar_bridge_npc: { name: 'Broingeniør', team: [['Limtreant', 41], ['Ankris', 42]] },
  aar_group:      { name: 'Gruppeprosjektstudent', team: [['Faddermor', 42], ['Bjørkis', 42], ['Konglis', 42]] },
  agent_aar:      { name: 'Team Dragvoll-agent', team: [['Masterdemon', 43], ['Selbugran', 42], ['Skyggefilosof', 42]], boss: true },

  // ---------- Nabla ----------
  nabla_proof: { name: 'Nablist', team: [['Nabling', 45], ['Gravitas', 45]] },
  nabla_math:  { name: 'Matematiker', team: [['Integralis', 46], ['Gradientor', 46]] },
  nabla_phys:  { name: 'Fysiker', team: [['Gravitas', 46], ['Fotonis', 46]] },
  nabla_quant: { name: 'Kvantestudent', team: [['Fotonova', 47], ['Fotonis', 47]] },
  nabla_num:   { name: 'Numeriker', team: [['Integralis', 48], ['Cachemus', 48]] },
  nabla_units: { name: 'Dimensjonsanalytiker', team: [['Gravitonix', 48], ['Diodix', 48]] },
  nabla_rel:   { name: 'Relativitetsentusiast', team: [['Integralion', 49], ['Egenvektor', 49]] },

  // ---------- Abakus ----------
  abak_local:   { name: 'Abakul med produksjonsfeil', team: [['Bitling', 52], ['Bugsy', 52]] },
  abak_git:     { name: 'Git-entusiast', team: [['Klikkus', 52], ['Cachemus', 53]] },
  abak_lan:     { name: 'LAN-entusiast', team: [['Pikselus', 53], ['Mekklakk', 53]] },
  abak_algo:    { name: 'Algoritmestudent', team: [['Cachemus', 54], ['Kompilox', 54]] },
  abak_ai:      { name: 'AI-entusiast', team: [['Abakulus', 55], ['Fotonova', 55]] },
  abak_front:   { name: 'Frontendutvikler', team: [['Pikselus', 55], ['Mekklakk', 55]] },
  abak_backend: { name: 'Backendutvikler', team: [['Segfaulter', 56], ['Klikkus', 56]] },
  agent_ab:     { name: 'Team Dragvoll-agent', team: [['Segfaulter', 56], ['Eksistensio', 56], ['Deadlinedemon', 56]], boss: true },
  agent_ab2:    { name: 'Team Dragvoll-agent', team: [['Kaffeskygge', 54], ['Bugsy', 55]] },

  // ---------- Dragvoll ytre ----------
  drag_protest:   { name: 'Protesterende Dragvolling', team: [['Protestkråke', 14], ['Skyggefilosof', 15]] },
  drag_debate:    { name: 'Overivrig debattant', team: [['Skyggefilosof', 16], ['Protestkråke', 16]] },
  drag_socio:     { name: 'Sosiologistudent', team: [['Kaffeskygge', 16], ['Pensumspøkelse', 16]] },
  drag_phil:      { name: 'Filosofistudent', team: [['Skyggefilosof', 17], ['Fotonova', 17]] },
  drag_source:    { name: 'Kildekritisk Dragvolling', team: [['Pensumspøkelse', 17], ['Kantinemåke', 17]] },
  drag_master:    { name: 'Masterstudent med mange utkast', team: [['Deadlinedemon', 18], ['Kaffeskygge', 18]] },
  drag_political: { name: 'Politisk engasjert Dragvolling', team: [['Protestkråke', 18], ['Hybelrotte', 18]] },
  drag_library:   { name: 'Bibliotekstudent', team: [['Pensumspøkelse', 19], ['Skyggefilosof', 19]] },

  // ---------- Dragvolls hovedbase ----------
  base_agent:  { name: 'Team Dragvoll-agent', team: [['Pensumspøkelse', 54], ['Kollektivrotte', 54]] },
  base_phil:   { name: 'Filosof i kjelleren', team: [['Eksistensio', 56], ['Kaffeskygge', 55]] },
  base_master: { name: 'Evig masterstudent', team: [['Kontinuasjonsgast', 57], ['Deadlinedemon', 57]] },
  base_lab:    { name: 'Team Dragvoll-agent', team: [['Segfaulter', 58], ['Masterdemon', 57]] },
  admin_base:  { name: 'Team Dragvoll-administrator', team: [['Eksamensgast', 59], ['Segfaulter', 60], ['Gravitonix', 60], ['Kontinuasjonsgast', 61]], boss: true },
  dragvoll_boss: { name: 'Den evige masterstudenten', team: [['Kontinuasjonsgast', 59, null, ["sig_906", "tac_mork_3", "isbryter", "pause"]], ['Eksistensio', 60, null, ["sig_904", "tac_mork_3", "psy_bolge", "tac_read"]], ['Eksamensgast', 61, null, ["sig_902", "tac_mork_3", "psy_bolge", "tac_read"]], ['Segfaulter', 62, null, ["sig_705", "tac_data_3", "dekonstr", "sig_704"]], ['Masterdemon', 64, null, ["sig_911", "tac_mork_3", "psy_bolge", "tac_read"]]], boss: true, reward: { masterkapsel: 1 } },

  // ---------- Stripa ----------
  str_merch:    { name: 'Student med full merch-pose', team: [['Kantinemåke', 58], ['Faddermor', 59]], reward: { espresso: 3 } },
  str_project:  { name: 'Studentprosjektmedlem', team: [['Superkondis', 59], ['Turbinox', 59], ['Kompilox', 60]] },
  str_bedpres:  { name: 'Bedriftspresentasjonstrener', team: [['Mekklakk', 60], ['Superkondis', 60]] },
  str_sommer:   { name: 'Sommerjobbsøker', team: [['Kollektivrotte', 60], ['Bjørkemor', 61]] },
  str_nito:     { name: 'NITO-student', team: [['Transformon', 61], ['Gruvgolem', 61]] },
  str_tekna:    { name: 'Tekna-student', team: [['Superkondis', 61], ['Abakulus', 62], ['Transformon', 62]] },
  str_dnv:      { name: 'DNV-inspirert standtrener', team: [['Azipodon', 62], ['Ankris', 62]] },
  str_offshore: { name: 'Offshorebedriftens trener', team: [['Krillmaster', 62], ['Blåhvalen', 63]] },
  str_consult:  { name: 'Konsulent', team: [['Kvantorius', 63], ['Egenvektor', 63], ['Eksistensio', 64]] },
  str_med:      { name: 'Søt medisinstudent', team: [['Garnøgle', 62], ['Smellbong', 63], ['Mykorrhiza', 63]] },
  str_ntnui:    { name: 'NTNUI-entusiast', team: [['Faddermor', 63], ['Tåkelurven', 64]] },

  // ---------- Prøver (gymmer, dialog: <by>_trial) ----------
  gym1: { name: 'Marinprofessoren', medal: 'Havmedaljen', place: 'Hav-prøven i Mannhullet', boss: true, dlg: 'man_trial',
          team: [['Torsko', 12, null, ["sprut", "propell", "fokus", "bitt"]], ['Tanghest', 12, null, ["sprut", "grus", "aksel", "tac_stagger"]], ['Dypglo', 12, null, ["sig_109", "sprut", "skygge", "forstyr"]]] },
  gym2: { name: 'Reaktormesteren', medal: 'Reaktormedaljen', place: 'Kjemi-prøven i HC', boss: true, dlg: 'hc_trial',
          team: [['Humlebobl', 17], ['Syrling', 18, null, ["sig_206", "gjaering", "spire", "aksel"]], ['Reagentus', 19, null, ["sig_203", "gjaering", "psy_felt", "tac_read"]], ['Katalyx', 20, null, ["sig_204", "gjaering", "psy_felt", "lyn"]]] },
  gym3: { name: 'Verkstedmesteren', medal: 'Tannhjulsmedaljen', place: 'Stål-prøven i Smørekoppen', boss: true, dlg: 'sm_trial',
          team: [['Dreibenkus', 21], ['Smøremester', 24, null, ["sig_306", "tac_stal_1", "geohammer", "aksel"]], ['Boltix', 26, null, ["sig_308", "tac_stal_1", "lyn", "fokus"]], ['Girkassen', 27, null, ["sig_304", "tac_stal_1", "geohammer", "skjerm"]]] },
  gym4: { name: 'Kraftmesteren', medal: 'Spenningsmedaljen', place: 'Strøm-prøven på Omega', boss: true, dlg: 'omega_trial',
          team: [['Glimmanet', 31], ['Kondensatus', 32, null, ["sig_409", "hoyspent", "bolge", "tac_read"]], ['Megaamp', 33, null, ["sig_405", "hoyspent", "bolge", "sig_404"]], ['Teslamanet', 34, null, ["sig_403", "hoyspent", "bolge", "tac_read"]]] },
  gym5: { name: 'Bergmesteren', medal: 'Mineralmedaljen', place: 'Berg-prøven i Berg', boss: true, dlg: 'berg_trial',
          team: [['Geodus', 38], ['Krystallion', 39, null, ["sig_508", "salve", "lyn", "hurtig"]], ['Rørosaurus', 41, null, ["sig_504", "salve", "lyn", "press"]], ['Gruvgolem', 41, null, ["sig_502", "ras", "lyn", "rot"]]] },
  gym6: { name: 'Byggmesteren', medal: 'Konstruksjonsmedaljen', place: 'Tre-prøven i Aarhønen', boss: true, dlg: 'aar_trial',
          team: [['Bjørkemor', 40, null, ["sig_606", "rot", "salve", "fokus"]], ['Massivtrus', 44, null, ["sig_603", "tannhjul", "geohammer", "press"]], ['Selbugran', 47, null, ["sig_609", "stormfall", "bolge", "press"]]] },
  gym7: { name: 'Teorimesteren', medal: 'Nablamedaljen', place: 'Fysikk-prøven i Nabla', boss: true, dlg: 'nabla_trial',
          team: [['Egenvektor', 47, null, ["sig_1207", "psy_singular", "cfd", "tac_read"]], ['Gradientor', 48, null, ["sig_1202", "psy_singular", "protest", "tac_read"]], ['Integralion', 52, null, ["sig_1204", "psy_singular", "salve", "pause"]], ['Gravitonix', 54, null, ["sig_1209", "psy_singular", "salve", "tac_read"]]] },
  gym8: { name: 'Algoritmemesteren', medal: 'Algoritmemedaljen', place: 'Data-prøven i Abakus', boss: true, dlg: 'abak_trial',
          team: [['Segfaulter', 55, null, ["sig_705", "overflow", "dekonstr", "sig_704"]], ['Mekklakk', 57, null, ["sig_710", "tac_data_3", "tannhjul", "tac_read"]], ['Kompilox', 59, null, ["sig_702", "tac_data_3", "rente", "tac_read"]], ['Kvantorius', 61, null, ["sig_703", "tac_data_3", "psy_bolge", "tac_read"]]] },

  // ---------- Siving-ligaen ----------
  elite_math:      { name: 'Matematikkprofessoren', boss: true, team: [['Gradientor', 65, null, ["sig_1202", "tac_psykisk_3", "protest", "tac_read"]], ['Integralion', 65, null, ["sig_1204", "tac_psykisk_3", "salve", "pause"]], ['Kvantorius', 66, null, ["sig_703", "tac_data_3", "psy_bolge", "tac_read"]], ['Egenvektor', 67, null, ["sig_1207", "tac_psykisk_3", "cfd", "tac_read"]], ['Gravitonix', 68, null, ["sig_1209", "tac_psykisk_3", "salve", "tac_read"]]] },
  elite_physics:   { name: 'Fysikkprofessoren', boss: true, team: [['Teslamanet', 67, null, ["sig_403", "tac_strom_3", "bolge", "tac_read"]], ['Transformon', 68, null, ["sig_407", "tac_strom_3", "tannhjul", "pause"]], ['Fotonova', 68, null, ["sig_1206", "tac_psykisk_3", "hoyspent", "sig_1205"]], ['Tsunamox', 69, null, ["sig_103", "tac_hav_3", "kavitasjon", "fokus"]], ['Magmatix', 70, null, ["sig_511", "tac_berg_3", "katalyse", "forstyr"]]] },
  elite_mechanics: { name: 'Mekanikkprofessoren', boss: true, team: [['CNC-kolossen', 69, null, ["sig_310", "tac_stal_3", "cfd", "press"]], ['Massivtrus', 70, null, ["sig_603", "tac_tre_3", "tannhjul", "foto"]], ['Gruvgolem', 70, null, ["sig_502", "tac_berg_3", "lyn", "pause"]], ['Isbryterus', 71, null, ["sig_1005", "tac_is_3", "tannhjul", "tac_read"]], ['Azipodon', 72, null, ["sig_303", "tac_stal_3", "geohammer", "fokus"]]] },
  elite_thermo:    { name: 'Termodynamikkprofessoren', boss: true, team: [['Polymerion', 71, null, ["sig_205", "tac_kjemi_3", "psy_bolge", "tac_read"]], ['Pyroklast', 72, null, ["sig_210", "tac_kjemi_3", "salve", "tac_read"]], ['Brennmanet', 72, null, ["sig_111", "tac_hav_3", "katalyse", "forstyr"]], ['Katalyx', 73, null, ["sig_204", "tac_kjemi_3", "psy_bolge", "tac_read"]], ['Blåhvalen', 74, null, ["sig_114", "tac_hav_3", "isbryter", "pause"]]] },
  rektor:          { name: 'Rektor', boss: true, dlg: 'rector_final', team: [['Azipodon', 73, null, ["sig_303", "tac_stal_3", "geohammer", "fokus"]], ['Teslamanet', 74, null, ["sig_403", "tac_strom_3", "bolge", "tac_read"]], ['Gruvgolem', 74, null, ["sig_502", "tac_berg_3", "lyn", "pause"]], ['Polymerion', 75, null, ["sig_205", "tac_kjemi_3", "psy_bolge", "tac_read"]], ['Blåhvalen', 76, null, ["sig_114", "tac_hav_3", "isbryter", "pause"]], ['Mannhullmonsteret', 78, null, ["sig_115", "tac_hav_3", "dekonstr", "press"]]] },

  // ---------- Sluppen ----------
  sluppen_vakt:    { name: 'Eksamensvakten', team: [['Eksamensgast', 82], ['Kontinuasjonsgast', 82]] },
  sluppen_math:    { name: 'Mattemarerittet', boss: true, team: [['Egenvektor', 82], ['Kvantorius', 85], ['Integralion', 87]] },
  sluppen_mech:    { name: 'Frittlegemediagrammet', boss: true, team: [['CNC-kolossen', 85], ['Rørosaurus', 87], ['Krillmaster', 90]] },
  sluppen_thermo:  { name: 'Entropien', boss: true, team: [['Magmatix', 88], ['Polymerion', 90], ['Pyroklast', 93]] },
  sluppen_electro: { name: 'Kortslutningen', boss: true, team: [['Teslamanet', 90], ['Megaamp', 92], ['Blåhvalen', 95]] },
  eksamen:         { name: 'Eksamen', boss: true, dlg: 'sluppen_final',
                     team: [['Eksamensgast', 94, "Integralmareritt", ["sig_902", "tac_mork_3", "psy_bolge", "tac_read"]], ['Kontinuasjonsgast', 95, "Følgefeilen", ["sig_906", "tac_mork_3", "isbryter", "pause"]], ['Integralion', 96, "Bjelkebruddet", ["sig_1204", "tac_psykisk_3", "salve", "pause"]], ['Kvantorius', 97, "Entropikjempen", ["sig_703", "tac_data_3", "psy_bolge", "tac_read"]], ['Masterdemon', 99, "Tidsnøden", ["sig_911", "tac_mork_3", "psy_bolge", "tac_read"]], ['Singulariteten', 100, "Kontemon", ["sig_1210", "tac_psykisk_3", "dekonstr", "tac_read"]]] },

  // ---------- Sideoppdrag og sideområder ----------
  med_student:  { name: 'Søt medisinstudent', team: [['Garnøgle', 20], ['Smellbong', 22], ['Mykorrhiza', 22]] },
  oya_placebo:  { name: 'Placebo-inspirert trener', team: [['Molekylo', 18], ['Pipettus', 18]] },
  oya_turnus:   { name: 'Turnusinteressert student', team: [['Smellbong', 24], ['Faddermor', 24]] },
  ntnui1: { name: 'NTNUI-orienteringsløper', team: [['Faddermor', 24], ['Konglis', 24]] },
  ntnui2: { name: 'NTNUI-roer', team: [['Tanghest', 26], ['Skreiko', 26]] },
  ntnui3: { name: 'NTNUI-klatrer', team: [['Kvartsix', 28], ['Malmus', 28]] },
  ntnui4: { name: 'Idrettstrener', team: [['Tåkelurven', 30], ['Faddermor', 30], ['Kollektivrotte', 31]], reward: { energidrikk: 5 } },
  laven_dykker1: { name: 'Dykkerstudent', team: [['Krillo', 18], ['Taresprett', 18]] },
  laven_dykker2: { name: 'Dykkeinstruktør', team: [['Skreiko', 22], ['Brennmanet', 21], ['Tanghest', 22]] },
  samf1: { name: 'Turneringsdeltaker', team: [['Krillmaster', 35], ['Kollektivrotte', 35]] },
  samf2: { name: 'Turneringsfavoritt', team: [['Superkondis', 37], ['Bryggmester', 37]] },
  samf3: { name: 'Fjorårets vinner', team: [['Megaamp', 39], ['Selbugran', 39], ['Fotonova', 40]], reward: { semesterferie: 1 } },
  uka:   { name: 'UKA-frivillig', team: [['Kantinemåke', 30], ['Kantinemåke', 30]] },
  sol_trener: { name: 'Student med fersk lønn', team: [['Kantinemåke', 12], ['Torsko', 13]] },
  dnv:   { name: 'DNV-representant på stand', team: [['Ankris', 20], ['Krillo', 21]], reward: { havkapsel: 3 } },
  intern1: { name: 'Rederiets rekrutterer', team: [['Skreiko', 26], ['Slammerok', 26]] },
  intern2: { name: 'Kraftselskapets rekrutterer', team: [['Transformon', 34], ['Superkondis', 34]] },
  intern3: { name: 'Konsulenthusets rekrutterer', team: [['Mekklakk', 56], ['Kompilox', 56], ['Mekklakk', 57]] },
  tarn_topp: { name: 'Utsiktsjegeren på toppen', team: [['Fotonis', 52], ['Krystallion', 53], ['Megaamp', 54]], reward: { formelark: 2 } },
  munk_boss: { name: 'Festningsvokteren på Munkholmen', boss: true, team: [['Krillmaster', 70], ['Gruvgolem', 72], ['Blåhvalen', 74]], reward: { konteeksamen: 2 } },
  krypt_boss: { name: 'Resonansvokteren i krypten', boss: true, team: [['Krystallion', 68], ['Eksistensio', 70], ['Egenvektor', 72]], reward: { formelark: 3 } },
  dragvoll_retur1: { name: 'Team Dragvoll-agent (tilbake)', team: [['Masterdemon', 75], ['Eksamensgast', 75]] },
  protest_debatt: { name: 'Protesterende Dragvolling', team: [['Protestkråke', 10], ['Kantinemåke', 10]] },
};

// Kontinuasjonssesongen: rematch mot prøvebossene etter ligaen, level 75–90.
const REMATCH_LEVEL = { gym1: 75, gym2: 77, gym3: 79, gym4: 81, gym5: 83, gym6: 85, gym7: 87, gym8: 90 };
// Bedriftsligaen (postgame): level 85–100
const BEDRIFTSLIGA = [
  { name: 'Klasseselskapets inspektør', team: [['Azipodon', 85], ['Krillmaster', 86], ['Ankris', 86], ['Blåhvalen', 88], ['Teslamanet', 88]] },
  { name: 'Verftets prosjektleder', team: [['CNC-kolossen', 88], ['Turbinox', 89], ['Girkassen', 89], ['Ankris', 90], ['Mekklakk', 91]] },
  { name: 'Energiselskapets direktør', team: [['Transformon', 91], ['Superkondis', 92], ['Magmatix', 92], ['Pyroklast', 93], ['Superkondis', 94]] },
  { name: 'Konsulenthusets partner', team: [['Egenvektor', 94], ['Eksistensio', 95], ['Teslamanet', 96], ['Kvantorius', 97], ['Polymerion', 98], ['Masterdemon', 100]] },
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
// [art, min, maks, vekt]. Artene og vektene er pakkens forslag (encounters_suggestion.json) per område; nivåene følger kartets progresjon.
const ENCOUNTERS = {
  tyholt: [['Luris', 2, 6, 10], ['Garnøgle', 2, 6, 11], ['Fadderling', 2, 6, 12], ['Lesesalus', 2, 6, 10], ['Kantinemåke', 2, 6, 11], ['Bysykkelen', 2, 6, 12], ['Teaterlus', 2, 6, 10], ['Golfballen', 2, 6, 11], ['Bølgis', 2, 6, 10], ['Krillo', 2, 6, 11], ['Torsko', 2, 6, 12], ['Tanghest', 2, 6, 10], ['Dypglo', 2, 6, 11], ['Brennmanet', 2, 6, 12], ['Sjøpølsus', 2, 6, 10], ['Bardehvalp', 2, 6, 2]],
  havna: [['Bølgis', 2, 6, 10], ['Krillo', 2, 6, 11], ['Torsko', 2, 6, 12], ['Tanghest', 2, 6, 10], ['Dypglo', 2, 6, 11], ['Brennmanet', 2, 6, 12], ['Sjøpølsus', 2, 6, 10], ['Bardehvalp', 2, 6, 2]],
  kystruta: [['Bølgis', 6, 10, 10], ['Krillo', 6, 10, 11], ['Torsko', 6, 10, 12], ['Tanghest', 6, 10, 10], ['Dypglo', 6, 10, 11], ['Brennmanet', 6, 10, 12], ['Sjøpølsus', 6, 10, 10], ['Bardehvalp', 6, 10, 2]],
  moholt: [['Luris', 5, 10, 10], ['Garnøgle', 5, 10, 11], ['Fadderling', 5, 10, 12], ['Lesesalus', 5, 10, 10], ['Kantinemåke', 5, 10, 11], ['Bysykkelen', 5, 10, 12], ['Teaterlus', 5, 10, 10], ['Golfballen', 5, 10, 11]],
  dragvoll_ytre: [['Pensumspøkelse', 10, 20, 10], ['Skyggefilosof', 10, 20, 11], ['Kaffeskygge', 10, 20, 12], ['Kontinuasjonsgast', 10, 20, 10], ['Hybelrotte', 10, 20, 11], ['Protestkråke', 10, 20, 12], ['Deadlinedemon', 10, 20, 10]],
  hc: [['Humlebobl', 9, 14, 10], ['Reagentus', 9, 14, 11], ['Syrling', 9, 14, 12], ['Pipettus', 9, 14, 10], ['Smellbong', 9, 14, 11], ['Molekylo', 9, 14, 12], ['Bunsius', 9, 14, 10]],
  smorekoppen: [['Propello', 16, 24, 10], ['Tannhjulio', 16, 24, 11], ['Smøris', 16, 24, 12], ['Boltix', 16, 24, 10], ['Dreibenkus', 16, 24, 11], ['Sveisbit', 16, 24, 12], ['Ankris', 16, 24, 10]],
  omega: [['Glimmanet', 23, 28, 10], ['Ampæl', 23, 28, 11], ['Spolex', 23, 28, 12], ['Diodix', 23, 28, 10], ['Kondensatus', 23, 28, 11], ['Loddeling', 23, 28, 12], ['Kortslutt', 23, 28, 10]],
  berg: [['Malmus', 30, 38, 10], ['Kobberkis', 30, 38, 11], ['Grusling', 30, 38, 12], ['Geodus', 30, 38, 10], ['Kvartsix', 30, 38, 11], ['Sprengladd', 30, 38, 12], ['Magmatix', 30, 38, 10], ['Solskinnsgnom', 30, 38, 2]],
  aarhonen: [['Spirling', 37, 41, 10], ['Mosegrodd', 37, 41, 11], ['Bjørkis', 37, 41, 12], ['Konglis', 37, 41, 10], ['Grantroll', 37, 41, 11], ['Taresprett', 37, 41, 12], ['Soppolin', 37, 41, 10]],
  nabla: [['Nabling', 44, 51, 10], ['Integralis', 44, 51, 11], ['Fotonis', 44, 51, 12], ['Egenvektor', 44, 51, 10], ['Gravitas', 44, 51, 11]],
  abakus: [['Bitling', 51, 55, 10], ['Bugsy', 51, 55, 11], ['Pikselus', 51, 55, 12], ['Cachemus', 51, 55, 10], ['Rekursilla', 51, 55, 11], ['Klikkus', 51, 55, 12], ['Stackoverflox', 51, 55, 10], ['Abakulus', 51, 55, 11]],
  base: [['Pensumspøkelse', 53, 60, 10], ['Skyggefilosof', 53, 60, 11], ['Kaffeskygge', 53, 60, 12], ['Kontinuasjonsgast', 53, 60, 10], ['Hybelrotte', 53, 60, 11], ['Protestkråke', 53, 60, 12], ['Deadlinedemon', 53, 60, 10]],
  sluppen: [['Kvantorius', 82, 90, 10], ['Segfaulter', 82, 90, 10], ['Pikselus', 82, 90, 10], ['Cachemus', 82, 90, 10], ['Rekursilla', 82, 90, 10], ['Mekklakk', 82, 90, 10], ['Stackoverflox', 82, 90, 10], ['Abakulus', 82, 90, 10], ['Eksamensgast', 82, 90, 10], ['Eksistensio', 82, 90, 10], ['Kaffeskygge', 82, 90, 10], ['Kontinuasjonsgast', 82, 90, 10], ['Kollektivrotte', 82, 90, 10], ['Protestkråke', 82, 90, 10], ['Masterdemon', 82, 90, 10], ['Gradientor', 82, 90, 10], ['Integralion', 82, 90, 10], ['Fotonova', 82, 90, 10], ['Egenvektor', 82, 90, 10], ['Gravitonix', 82, 90, 10]],
  solsiden: [['Bølgis', 8, 20, 10], ['Krillo', 8, 20, 11], ['Torsko', 8, 20, 12], ['Tanghest', 8, 20, 10], ['Dypglo', 8, 20, 11], ['Brennmanet', 8, 20, 12], ['Sjøpølsus', 8, 20, 10], ['Bardehvalp', 8, 20, 2], ['Luris', 8, 20, 10], ['Garnøgle', 8, 20, 11], ['Fadderling', 8, 20, 12], ['Lesesalus', 8, 20, 10], ['Kantinemåke', 8, 20, 11], ['Bysykkelen', 8, 20, 12], ['Teaterlus', 8, 20, 10], ['Golfballen', 8, 20, 11]],
  bakklandet: [['Spirling', 15, 24, 10], ['Mosegrodd', 15, 24, 10], ['Bjørkis', 15, 24, 10], ['Konglis', 15, 24, 10], ['Grantroll', 15, 24, 10], ['Taresprett', 15, 24, 10], ['Soppolin', 15, 24, 10], ['Luris', 15, 24, 10], ['Garnøgle', 15, 24, 10], ['Fadderling', 15, 24, 10], ['Lesesalus', 15, 24, 10], ['Kantinemåke', 15, 24, 10], ['Bysykkelen', 15, 24, 10], ['Teaterlus', 15, 24, 10], ['Golfballen', 15, 24, 10]],
  bakklandet_skjult: [['Kronekrabbe', 35, 45, 10], ['Excelfant', 35, 45, 11], ['Børsløven', 35, 45, 12], ['Kaffekonsulent', 35, 45, 10], ['Startupling', 35, 45, 2], ['Bindelius', 35, 45, 12], ['Dressur', 35, 45, 10]],
  nidelva: [['Bølgis', 10, 20, 10], ['Krillo', 10, 20, 10], ['Torsko', 10, 20, 10], ['Tanghest', 10, 20, 10], ['Dypglo', 10, 20, 10], ['Brennmanet', 10, 20, 10], ['Sjøpølsus', 10, 20, 10], ['Bardehvalp', 10, 20, 2], ['Spirling', 10, 20, 10], ['Mosegrodd', 10, 20, 10], ['Bjørkis', 10, 20, 10], ['Konglis', 10, 20, 10], ['Grantroll', 10, 20, 10], ['Taresprett', 10, 20, 10], ['Soppolin', 10, 20, 10]],
  nidelva_sor: [['Bølgis', 30, 45, 10], ['Krillo', 30, 45, 10], ['Torsko', 30, 45, 10], ['Tanghest', 30, 45, 10], ['Dypglo', 30, 45, 10], ['Brennmanet', 30, 45, 10], ['Sjøpølsus', 30, 45, 10], ['Bardehvalp', 30, 45, 2], ['Spirling', 30, 45, 10], ['Mosegrodd', 30, 45, 10], ['Bjørkis', 30, 45, 10], ['Konglis', 30, 45, 10], ['Grantroll', 30, 45, 10], ['Taresprett', 30, 45, 10], ['Soppolin', 30, 45, 10]],
  tarnet_nedre: [['Glimmanet', 15, 22, 10], ['Ampæl', 15, 22, 10], ['Spolex', 15, 22, 10], ['Diodix', 15, 22, 10], ['Kondensatus', 15, 22, 10], ['Loddeling', 15, 22, 10], ['Kortslutt', 15, 22, 10], ['Luris', 15, 22, 10], ['Garnøgle', 15, 22, 10], ['Fadderling', 15, 22, 10], ['Lesesalus', 15, 22, 10], ['Kantinemåke', 15, 22, 10], ['Bysykkelen', 15, 22, 10], ['Teaterlus', 15, 22, 10], ['Golfballen', 15, 22, 10]],
  tarnet_ovre: [['Glimmanet', 45, 55, 10], ['Ampæl', 45, 55, 10], ['Spolex', 45, 55, 10], ['Diodix', 45, 55, 10], ['Kondensatus', 45, 55, 10], ['Loddeling', 45, 55, 10], ['Kortslutt', 45, 55, 10], ['Luris', 45, 55, 10], ['Garnøgle', 45, 55, 10], ['Fadderling', 45, 55, 10], ['Lesesalus', 45, 55, 10], ['Kantinemåke', 45, 55, 10], ['Bysykkelen', 45, 55, 10], ['Teaterlus', 45, 55, 10], ['Golfballen', 45, 55, 10]],
  munkholmen: [['Tsunamox', 30, 40, 10], ['Krillmaster', 30, 40, 10], ['Skreiko', 30, 40, 10], ['Tanghest', 30, 40, 10], ['Abyssalux', 30, 40, 10], ['Brennmanet', 30, 40, 10], ['Sjøpølsus', 30, 40, 10], ['Blåhvalen', 30, 40, 2], ['Isbjørnis', 30, 40, 10], ['Rimfrostling', 30, 40, 10], ['Isbryterus', 30, 40, 10], ['Lomvis', 30, 40, 10], ['Trondheimsglatt', 30, 40, 10], ['Snøfreser', 30, 40, 10]],
  munkholmen_indre: [['Tsunamox', 60, 75, 10], ['Krillmaster', 60, 75, 10], ['Skreiko', 60, 75, 10], ['Tanghest', 60, 75, 10], ['Abyssalux', 60, 75, 10], ['Brennmanet', 60, 75, 10], ['Sjøpølsus', 60, 75, 10], ['Blåhvalen', 60, 75, 2], ['Isbjørnis', 60, 75, 10], ['Rimfrostling', 60, 75, 10], ['Isbryterus', 60, 75, 10], ['Lomvis', 60, 75, 10], ['Trondheimsglatt', 60, 75, 10], ['Snøfreser', 60, 75, 10]],
  krypt: [['Eksamensgast', 60, 70, 10], ['Eksistensio', 60, 70, 10], ['Kaffeskygge', 60, 70, 10], ['Kontinuasjonsgast', 60, 70, 10], ['Kollektivrotte', 60, 70, 10], ['Protestkråke', 60, 70, 10], ['Masterdemon', 60, 70, 10], ['Gradientor', 60, 70, 10], ['Integralion', 60, 70, 10], ['Fotonova', 60, 70, 10], ['Egenvektor', 60, 70, 10], ['Gravitonix', 60, 70, 10]],
  dykk: [['Bølgis', 15, 30, 10], ['Krillo', 15, 30, 11], ['Torsko', 15, 30, 12], ['Tanghest', 15, 30, 10], ['Dypglo', 15, 30, 11], ['Brennmanet', 15, 30, 12], ['Sjøpølsus', 15, 30, 10], ['Bardehvalp', 15, 30, 2]],
  dypet: [['Tsunamox', 50, 62, 10], ['Krillmaster', 50, 62, 10], ['Skreiko', 50, 62, 10], ['Tanghest', 50, 62, 10], ['Abyssalux', 50, 62, 10], ['Brennmanet', 50, 62, 10], ['Sjøpølsus', 50, 62, 10], ['Blåhvalen', 50, 62, 2], ['Isbjørnis', 50, 62, 10], ['Rimfrostling', 50, 62, 10], ['Isbryterus', 50, 62, 10], ['Lomvis', 50, 62, 10], ['Trondheimsglatt', 50, 62, 10], ['Snøfreser', 50, 62, 10]],
  dypgruve: [['Malmus', 60, 75, 10], ['Kobberkis', 60, 75, 11], ['Grusling', 60, 75, 12], ['Geodus', 60, 75, 10], ['Kvartsix', 60, 75, 11], ['Sprengladd', 60, 75, 12], ['Magmatix', 60, 75, 10], ['Solskinnsgnom', 60, 75, 2]],
  akselerator: [['Nabling', 60, 70, 10], ['Integralis', 60, 70, 11], ['Fotonis', 60, 70, 12], ['Egenvektor', 60, 70, 10], ['Gravitas', 60, 70, 11]],
  kjerne: [['Bitling', 60, 72, 10], ['Bugsy', 60, 72, 11], ['Pikselus', 60, 72, 12], ['Cachemus', 60, 72, 10], ['Rekursilla', 60, 72, 11], ['Klikkus', 60, 72, 12], ['Stackoverflox', 60, 72, 10], ['Abakulus', 60, 72, 11]],
  gloshaugen: [['Azipodon', 56, 64, 10], ['Girkassen', 56, 64, 10], ['Smøremester', 56, 64, 10], ['Boltix', 56, 64, 10], ['CNC-kolossen', 56, 64, 10], ['Sveisbit', 56, 64, 10], ['Ankris', 56, 64, 10], ['Utbyttus', 56, 64, 10], ['Pivotfant', 56, 64, 10], ['Børsløven', 56, 64, 10], ['Partneron', 56, 64, 10], ['Enhjørningen', 56, 64, 2], ['Bindelius', 56, 64, 10], ['Dressur', 56, 64, 10], ['Tåkelurven', 56, 64, 10], ['Pinnarax', 56, 64, 10], ['Faddermor', 56, 64, 10], ['Lesesalus', 56, 64, 10], ['Kantinemåke', 56, 64, 10], ['Bysykkelen', 56, 64, 10], ['Primadonna', 56, 64, 10], ['Golfballen', 56, 64, 10]],
};

