// Siving-Mon – dialoglag (fra «Siving-Mon_Dialogbibel.md» v1.0). Ingen spillogikk her, bare tekst.
//
// Tokens: {player} {starter} {rival} {mon} {badges} {credits} {price} {grade} {trainer} {fieldMove}
// Scenelinjer: ['Taler', 'tekst'] eller bare 'tekst' (systemtekst / beskrivelse).
// Trenerdialog: pre_battle, win (spilleren vant), loss (spilleren tapte), repeat (gjenbesøk). Flere varianter: arrays av arrays.

const D = {}; // trener- og NPC-dialog per ID
const SCENES = {}; // historiescener per ID

// ===================== Prolog =====================
SCENES.prolog_room = {
  kalender: 'Barsling i dag. Oppmøte: Tyholt. Ta med deg selv. Resten finner du ut underveis.',
  seng: 'Her tilbringes mesteparten av studietiden. I hvert fall den delen du skulle brukt på matte.',
  pc: 'Siving-dex: Konto klar. Registrerte monstre: 0. Et imponerende utgangspunkt.',
  kjoleskap: 'En halv ost og tre bokser energidrikk. Lånekassen kommer snart.',
  dor: 'Første dag. Det kan umulig bli så ille som folk sier.',
};
SCENES.prolog_barsling = [
  ['Barslingsfadder', 'Der er du, {player}! Velkommen til Mannhullet.'],
  ['Fadder', 'Du kommer til å lære om skip, hav og hvorfor alt tar dobbelt så lang tid som planlagt.'],
  ['{rival}', 'Jeg har allerede lest halve pensumlista.'],
  ['Fadder', 'Bra. Du kan begynne med å finne oppmøtestedet.'],
  ['{rival}', 'Det var den andre halvdelen.'],
  ['Fadder', 'Da var Barsling gjennomført. Nå er du Mannhullitt. Studentbeviset er ditt.'],
  ['Fadder', 'Neste stopp er Professor Mørchs hus. Gå opp den store spiraltrappen. Sverre Steen venter på toppen.'],
];
SCENES.prolog_basin = [
  ['Sverre Steen', 'Velkommen til fjerde etasje! Trappen er det alle tar bilde av, men det er her oppe det skjer.'],
  ['Sverre Steen', 'Jeg er Sverre Steen. Vi undersøker hvordan Hav-, Stål- og Strøm-monstre oppfører seg i bølger.'],
  ['Labassistent', 'Sverre, den målte responsen er tre ganger større enn beregnet.'],
  ['Sverre Steen', 'Interessant. Har du sjekket enhetene?'],
  ['Labassistent', 'Monsteret er ute av modelltanken.'],
  ['Sverre Steen', 'Da er det ikke en enhetsfeil. {player}, velg en av de tre kapslene!'],
];
SCENES.prolog_starter = {
  Bølgis: 'Godt valg for en Mannhullitt. Du har både bølger og sjøegenskaper å tenke på.',
  Propello: 'Et mekanisk vidunder. Bare ikke få fingrene inn i propellen.',
  Glimmanet: 'Flink på energi. Ikke la den lade i havbassenget.',
};
SCENES.prolog_tutorial = [['Sverre Steen', 'Velg et angrep. Les hva det gjør, og prøv å holde monsteret ditt på beina.']];
SCENES.prolog_tutorial_retry = [['Sverre Steen', 'Det var et dyrt forsøk. Heldigvis er det gratis å prøve igjen her.']];
SCENES.prolog_after = [
  ['Sverre Steen', 'Fint! Forsøket var ikke helt som planlagt, men resultatet ble brukbart.'],
  ['Sverre Steen', '{starter} ser ut til å like deg. Behold den.'],
  ['Labassistent', 'Skal vi skrive dette i rapporten?'],
  ['Sverre Steen', 'Skriv at vi observerte en ikke-lineær respons.'],
];
SCENES.morch_modell = [
  ['Sverre Steen', 'En ting til før du går. Modellskipet vi skulle bruke i slepeforsøket i havbassenget, er borte.'],
  ['Sverre Steen', 'Spør folk på havna i Mannhullet. Fyrvokteren, fiskerne og matrosen ved Havnegata ser alt som skjer der.'],
  ['Sverre Steen', 'Finner du det, lever du det til assistenten ved havbassenget. Da får du adgangskortet til Hav-prøven.'],
];
SCENES.prolog_rival = [
  ['{rival}', 'Du fikk {starter}? Da tar jeg en som har typefordel. Det kalles optimalisering.'],
  ['{rival}', 'Vi finner vel ut hvem som har skjønt kampsystemet først.'],
];
D.rival_prolog = {
  win: [['{rival}', 'Jeg tapte med vilje for å samle data. Ganske gode data, faktisk.']],
  loss: [['{rival}', 'Jeg skal ikke bli høy på meg selv. Bare føre det opp på CV-en.']],
  after: [['{rival}', 'Vi ses på neste prøve. Ikke bli hengende etter!']],
};
SCENES.prolog_services = [
  ['Fadder', 'RAPIDO fikser hele laget gratis. Sit-kiosken fikser lommeboka motsatt vei.'],
  ['RAPIDO-medarbeider', 'Legg kapslene på disken. Vi fyller opp HP og PP og fjerner statusproblemer.'],
  ['Sit-medarbeider', 'Mon-kapsler, kaffe og middag. Priser står på menyen. Vi tar ikke studiepoeng som betaling.'],
  ['Fadder', 'Gå østover mot Tyholttårnet. I gresset der lærer du å fange.'],
];
SCENES.prolog_catch = [['Fadder ved gresset', 'Svekk det ville monsteret før du kaster en kapsel. Ikke slå det helt ut – da kan du ikke fange det.']];
SCENES.prolog_caught = [['Fadder', 'Der ja! Nå har du et lag. Husk at forskjellige typer kan hjelpe deg utenfor kamp også.']];
D.mh_fadder = { repeat: [[['Fadder', 'Husk å møte på forelesning en gang iblant. Det er visst derfor vi har fått dette bygget.']], [['Fadder', 'Førsteklassingene kjenner alle. Femteklassingene kjenner bare innleveringsfristen.']]] };

// ===================== Mannhullet =====================
SCENES.man_missing_ship = {
  start: [['Havbassengassistent', 'Vi skulle kjøre slepeforsøk, men modellskipet er borte. Det lå ikke i budsjettet.'], ['Assistent', 'Se i båthuset og langs kaia. Vi trenger både skipet og fremdriftsmodulen.'], ['Assistent', 'Spør folk på havna først. Fyrvokteren, fiskerne og matrosen ved Havnegata ser alt som skjer her.']],
  active: [['Assistent', 'Båthuset ligger ved Tyholttårnet, øst for byen. Jeg har låst det opp for deg.']],
  vakt: [['Båthusvakt', 'Noen trillet en modell forbi her. De sa det var et tverrfaglig prosjekt. Jeg burde ha bedt om prosjektnummer.']],
  skip: ['Skroget er intakt, men fremdriftsmodulen mangler. Det ligger ferske merker etter demontering.'],
  agent_pre: [['Mystisk trener', 'Vi har lånt litt ingeniørkompetanse. Dere har jo nok av den.'], ['Mystisk trener', 'Skal du ha skipet tilbake, må du slå meg først.']],
  agent_win: [['Mystisk trener', 'Modulen er allerede på vei. Lykke til med å finne ut hvor.'], 'Du fant et adgangskort med et ukjent symbol.'],
  retur: [['Assistent', 'Skipet er tilbake! Vi får finne en erstatning for modulen. Det kortet burde du beholde.']],
  senere: [['Assistent', 'Nå har vi merket absolutt alt med prosjektnummer. Til og med kaffetrakteren.']],
};
D.man_trial = {
  intro: [['Marinprofessoren', 'Et skip må flyte, kunne styres og ha tilstrekkelig fremdrift. I den rekkefølgen.'], ['Professoren', 'Juster vannstanden og åpne slusene så modellen når mål. Se på nivåmerkene.']],
  wrong: [['Professoren', 'Se på vannstanden. Slusa kan ikke løse alle problemer med større motorkraft.']],
  pre_battle: [['Professoren', 'Modellen er gjennom. Nå tester vi hvor godt du behersker Hav-monstre.']],
  win: [['Professoren', 'Bestått! Havmedaljen, 7,5 studiepoeng og Fremdrift. Lær Fremdrift til et kompatibelt monster, og ha det blant de fire aktive angrepene.']],
  loss: [['Professoren', 'En modelltest er billigere enn et fullskalaforsøk. Helbred laget og forsøk igjen.']],
  repeat: [['Professoren', 'Har du sjekket om du har nok stabilitet før du legger på mer utstyr?']],
};
D.man_first = { pre_battle: ['Jeg har kjøpt blådress. Det faglige tar vi i morgen.'], win: ['Trodde den skulle gi litt mer forsvar.'], repeat: ['Har fått første øving. Skjønner nå hvorfor folk sa i morgen.'] };
D.man_third = { pre_battle: ['Jeg har tre innleveringer, to labber og én kaffekopp. Kamp?'], win: ['Det var i hvert fall en oppgave jeg ble ferdig med.'], repeat: ['Den ene øvingen har fått barn. Nå er det fire.'] };
D.man_taakelur = { pre_battle: ['Jeg drakk meg altfor dritings med Tåkeluren. Våknet som medlem i TISK.', 'Du får utfordre meg mens jeg finner kalenderen.'], win: ['Det gikk omtrent som medlemskapsavgjørelsen.'], repeat: ['Jeg har lært å ikke signere ting før jeg har sovet.'], loss: ['Godt forsøk. RAPIDO ligger borti gata.'] };
D.man_offshore = { pre_battle: ['Subsea, 2–4-rotasjon og en blond medisinstudent. Har hele livet planlagt. Se laget mitt!'], win: ['Jeg må visst optimalisere både laget og CV-en.'], repeat: ['Har du vært på Øya? Bare faglig interesse, selvfølgelig.'] };
D.tyholt_jogger = { pre_battle: ['Jeg jogger for å slippe å tenke på eksamen. Men jeg kan godt slåss litt først.'], win: ['Puh. Nå må jeg jogge en runde til for å komme over dette.'], repeat: ['Tyholt-jordet er perfekt for løping. Og for monstre som løper fra deg.'] };
D.tyholt_piknik = { pre_battle: ['Du tråkket på piknikteppet vårt! Det betyr kamp.'], win: ['Greit, du kan få en vaffel. Den er litt tråkket på.'], repeat: ['Ta gjerne en vaffel. Vi har laget tretti. Ingen har sagt hvorfor.'] };
D.man_model = { pre_battle: ['CAD-modellen var perfekt. Så oppdaget vi vann.'], win: ['Fullskalaversjonen får litt større sikkerhetsmargin.'], repeat: ['Forsøksresultatene er i hvert fall symmetriske. Nesten.'] };
D.man_dive = { pre_battle: ['Jeg skulle bare hente utstyr. Nå er det blitt et tre timers prosjekt.'], win: ['Får ta en utstyrssjekk før neste kamp.'], repeat: ['Ta med Fremdrift hvis du vil ut på vannet.'] };
D.man_aegir = { pre_battle: ['Dere regner på havet. Vi er også glade i å være på det. Skal vi se hvem som har best lag?'], win: ['Greit, den sjøtesten vant du.'], repeat: ['På vannet er forholdene viktigere enn selvtilliten.'] };
D.man_stability = { pre_battle: ['Lavt tyngdepunkt, god stabilitet. Mitt lag velter ikke.'], win: ['Det var tydeligvis ikke stabilitet alene som avgjorde.'], repeat: ['Positiv GM hjelper ikke når du står med null HP.'] };
D.agent_man = { pre_battle: SCENES.man_missing_ship.agent_pre.map(l => l[1]), win: ['Modulen er allerede på vei. Lykke til med å finne ut hvor.'], repeat: ['...'] };
D.skipslogen = { repeat: [['Skipslogen-NPC', 'Vi har satt av plass til én ny student. Det kom sju. Dette er et logistikkproblem.']] };
D.marina = { repeat: [['Marina-NPC', 'Steinbiten og Havfruen trenger tilsyn. Det er ikke nok å tegne dem i CAD.']] };
D.taakelur_amb = { repeat: [['Tåkelur-NPC', 'Han der meldte seg inn i noe nytt i går. Spør ikke meg hva.']] };
SCENES.side_tisk_calendar = {
  start: [['Tåkelurstudenten', 'Jeg har tre møter på samme tid, og jeg husker bare å ha meldt meg inn i to ting.'], ['Tåkelurstudenten', 'Har du sett kalenderen min? Den lå sist i studentlokalet.']],
  active: [['Tåkelurstudenten', 'Kalenderen er i studentlokalet. Tror jeg. Det var i hvert fall der jeg våknet.']],
  done: [['Tåkelurstudenten', 'Takk! Nå har jeg funnet ut hvilket møte jeg skulle på. Det var i går.']],
  repeat: [['Tåkelurstudenten', 'Jeg bruker kalender nå. Problemet er at de andre også gjør det.']],
};

// ===================== HC =====================
SCENES.hc_reactor = {
  start: [['Labassistent', 'Ikke gå inn ennå. Reaktoren er ustabil, og det er faktisk ikke Chemickernes skyld denne gangen.'], ['Chemicker med kost', 'Det glasset på gulvet var der før jeg kom.'], ['Assistent', 'Du holder resten av det i hånda.'], ['Assistent', 'Systemet er sikret. Hent de tre merkede reagensbrikkene, så kan vi gjenopprette simuleringen.']],
  active: [['Assistent', 'Tre reagensbrikker: én ved innløpet, én ved veksthuset og én i et skap. Følg symbolene.']],
  brikkeA: [['Prosessstudent', 'Se etter innløpet. Det er forskjell på masse som går inn og det vi ønsker skal komme ut.']],
  brikkeB: [['Bioteknolog', 'Biologien er tålmodig. Studentene er det ikke.']],
  brikkeC: [['Finland-Chemicker', 'Jeg la den i skapet. Blådressen min kan ikke brukes som oppbevaring lenger.']],
  alle: [['Assistent', 'Bra. Følg symbolene på rørskjemaet. Kjelleren er åpen nå – noen har vært der nede.']],
  agent: [['Agent i kjeller', 'Vi trengte bare et stoff som øker energiresponsen. Dere har jo så mange flasker.'], ['Chemicker', 'En flaske er ikke et stoff. Hva er det dere driver med?']],
  agent_win: [['Agent', 'Forsterkeren er sendt videre. Vi har allerede det vi trenger her.']],
  done: [['Assistent', 'Først fremdriftsmodulen og nå dette? Det er ikke tilfeldige uhell. Ta med loggen til Smørekoppen.'], ['Assistent', 'Hovedlaboratoriet er åpent igjen. Reaktormesteren venter.']],
};
D.hc_trial = {
  intro: [['Reaktormesteren', 'Vi må skille mellom tilførsel, reaksjon og produkt. Se på pilene og indikatorene.']],
  wrong: [['Reaktormesteren', 'Massebalansen stemmer ikke. Prøv en annen kobling.']],
  pre_battle: [['Reaktormesteren', 'Riktig strømning. Nå ser vi om laget ditt kan håndtere Kjemi-monstre.']],
  win: [['Reaktormesteren', 'Bestått. Reaktormedaljen, 7,5 studiepoeng og Etsing. Bare bruk det på de markerte hindringene.']],
  loss: [['Reaktormesteren', 'Et forsøk som ikke går som forventet, er også data. RAPIDO er rundt hjørnet.']],
  repeat: [['Reaktormesteren', 'Vi fører avvik nå. Det er blitt en ganske tykk perm.']],
};
D.hc_glass = { pre_battle: ['Jeg knuste to begerglass før lunsj. Nå tar jeg en kamp med noe som tåler støt.'], win: ['Ikke før det inn som et tredje glass.'], repeat: ['Jeg har fått plastbegre. Dette kan bli mitt beste semester.'] };
D.hc_finland = { pre_battle: ['Blådressen var blå da vi dro til Finland. Det er omtrent alt jeg vet sikkert.'], win: ['Det gikk bedre enn med blådressen.'], repeat: [['Nei, jeg tror ikke det går bort i vask. Vi har prøvd.'], ['Var det kaffe? Jeg sa aldri det var kaffe.'], ['Det var minst tre land involvert i den vasken.'], ['Jeg vil helst at saken skal forbli en lukket massebalanse.']] };
D.hc_process = { pre_battle: ['Jeg har optimalisert utbyttet. Du er den siste usikkerheten i systemet.'], win: ['Ny prosessmodell må til.'], repeat: ['Det er alltid en ventil til.'] };
D.hc_bio = { pre_battle: ['Jeg har brukt en uke på å få disse skapningene til å vokse.'], win: ['Det var lettere å styre veksten enn kampen.'], repeat: ['Biologi har ikke angreknapp.'] };
D.hc_material = { pre_battle: ['Jeg kan forklare akkurat hvorfor materialet ditt kommer til å ryke.'], win: ['Tilsynelatende undervurderte jeg bruddseigheten.'], repeat: ['Mikrostruktur først. Selvtillit etterpå.'] };
D.hc_hms = { pre_battle: ['Briller på, frakk på, kapsler klare. Nå kan vi slåss på treningsområdet.'], win: ['Fin kamp. Null avvik. Det er en ny opplevelse.'], repeat: ['Sikkerhet er faktisk obligatorisk, selv for folk med høy level.'] };
D.hc_thermo = { pre_battle: ['Alt jeg gjør øker entropien. Dette blir neppe et unntak.'], win: ['Termodynamikkens andre lov står fortsatt.'], repeat: ['Jeg har mistet ordenen i notatene mine også.'] };
D.hc_racer = { pre_battle: ['Vi har et kjøretøy. Det er fortsatt uklart hvor fort og hvor lenge.'], win: ['Fin test. Mindre vellykket resultat.'], repeat: ['Neste iterasjon får bedre hjul.'] };
D.agent_hc1 = { pre_battle: ['Vi trengte bare et stoff som øker energiresponsen. Dere har jo så mange flasker.'], win: ['Det gjør ingenting. Vi har allerede kopiert stoffet.'], repeat: ['...'] };
D.agent_hc2 = { pre_battle: ['Kjelleren er stengt. For deg.'], win: ['Forsterkeren er sendt videre. Vi har allerede det vi trenger her.'], repeat: ['...'] };
SCENES.side_blue_suit = {
  start: [['Finland-Chemicker', 'Finn den ekstra dressposen min. Den blådressen i skapet kan ikke reddes.']],
  rykte: [['Student i korridor', 'Jeg hørte det var en eller annen hendelse i Finland. Han påstår det var fargen som var dårlig.']],
  funnet: ['En ren blådress. Fremdeles blå.'],
  done: [['Finland-Chemicker', 'Endelig. Hvis noen spør: Dette er samme dress.']],
};
SCENES.fossillab = {
  for_berg: [['Fossilforsker', 'Vi kan rekonstruere sjeldne monstre fra spesielle fossiler. Kom tilbake med en prøve fra Berg.']],
  med_fossil: [['Fossilforsker', 'God prøve! Vi registrerer den før vi gjør noe mer.']],
  etter: [['Fossilforsker', 'Se der. En skapning eldre enn både linjeforeningen og labutstyret vårt.']],
  ingen: [['Fossilforsker', 'Har du flere fossiler, tar vi gjerne imot dem.']],
};

// ===================== Smørekoppen =====================
SCENES.sm_factory = {
  start: [['Verkstedassistent', 'Produksjonslinja lager ett mekanisk monster i minuttet. Ingen har bestilt dem.'], ['CAD-student', 'Maskinen fungerer helt fint i modellen.'], ['Assistent', 'Modellen har ikke stått her og ristet i to timer.'], ['Assistent', 'Finn reservedelene i lageret. Kontrollpanelet må repareres før vi kan stoppe den.']],
  active: [['Assistent', 'To reservedeler. Lageret er i bakre del av hallen.']],
  bjoerk: [['Bjørklangen-entusiast', 'Jeg foreslo Bjørklangen for å heve moralen. Maskinen gikk ikke noe saktere.']],
  panel: ['Regulatoren har ukjente innstillinger. Du finner en merket reservekomponent.'],
  mangler: ['Regulatoren går amok. Du trenger to reservedeler for å reparere den.'],
  stoppet: [['Assistent', 'Der stoppet den! Se i det låste tegnerommet. Vi må finne ut hvem som endret oppsettet.']],
  tegninger: ['En maskin med komponenter fra Tyholt og HC. Tegningen har det samme merket som adgangskortet.'],
  done: [['Assistent', 'Drivverket vårt er borte. Dette er for stort for et vanlig studentprosjekt. Ta tegningene med til Omega.'], ['Assistent', 'Maskinhallen er åpen. Verkstedmesteren venter.']],
};
D.sm_machine = { pre_battle: ['*Produksjonslinja hoster opp et ukontrollert mekanisk monster!*'], win: ['*Monsteret skrangler sammen. Linja stopper.*'], repeat: ['*Stille. Endelig.*'] };
D.sm_trial = {
  intro: [['Verkstedmesteren', 'Motoren skal drive utgående aksel. Plasser tannhjulene så kraften overføres riktig.'], ['Hint', 'To tannhjul i inngrep roterer motsatt vei. Utveksling påvirker både moment og hastighet.']],
  wrong: [['Verkstedmesteren', 'Den akselen henger i løse lufta. Se etter lager og støttepunkter.']],
  pre_battle: [['Verkstedmesteren', 'Drivlinja går rundt uten å kollidere. Godt nok til at vi kan snakke om kamp.']],
  win: [['Verkstedmesteren', 'Tannhjulsmedaljen, 7,5 studiepoeng og to manualer: Moment flytter tunge blokker, Motorsag kapper småtrær.']],
  loss: [['Verkstedmesteren', 'Kontroller lasttilfellet. Og monsterets HP.']],
  repeat: [['Verkstedmesteren', 'Har du toleransesatt tegninga? Ingen andre vet hva du tenkte.']],
};
D.sm_bjoerk = { pre_battle: ['Vet du hva denne kampen mangler? Bjørklangen. Det er svaret på det meste.'], win: ['Vi hadde vunnet med litt bedre musikalsk oppfølging.'], repeat: ['Har du hørt Bjørklangen? Javel. Vil du høre igjen?'] };
D.sm_cad = { pre_battle: ['Jeg har optimalisert modellen for vekt. Sikkerhetsfaktoren er ... interessant.'], win: ['Får lage revisjon B.'], repeat: ['Revisjon G. Nå nærmer vi oss første utkast.'] };
D.sm_gear = { pre_battle: ['Moment inn, moment ut. Så kommer tapene og ødelegger festen.'], win: ['Det var høyere tap enn forventet.'], repeat: ['Jeg har begynt å ta med virkningsgrad i modellen.'] };
D.sm_workshop = { pre_battle: ['Du kan ikke løse alt med en hammer. Men vi kan prøve.'], win: ['Det trengtes tydeligvis noe annet enn en hammer.'], repeat: ['Vi har momentnøkkel nå.'] };
D.sm_sim = { pre_battle: ['Jeg fikk spenningskonsentrasjon i et hjørne. Modellen er fin ellers.'], win: ['Jeg burde raffinert nettet.'], repeat: ['Har raffinert nettet. Nå tar simuleringen til jul.'] };
D.sm_racing = { pre_battle: ['Vi skal være ferdig før konkurransen. Årstall er ikke spesifisert.'], win: ['Da har vi i hvert fall testet én komponent.'], repeat: ['Ikke spør hva som skjedde med budsjettet.'] };
D.sm_thermal = { pre_battle: ['Mer effekt. Det er den enkle delen. Å bli kvitt varmen er verre.'], win: ['Nå ble det mye varme og lite effekt.'], repeat: ['Kjølesystemet har fått sin egen prosjektgruppe.'] };
SCENES.side_bjoerk = {
  start: [['Bjørklangen-entusiast', 'Alle står i verkstedet. Ingen har husket arrangementet. Kan du hente programarket?']],
  done: [['Bjørklangen-entusiast', 'Flott! Nå må jeg bare få dem til å slutte å snakke om girutveksling.']],
};

// ===================== Omega =====================
SCENES.omega_blackout = {
  start: [['Elektrostudent ved inngangen', 'Velkommen til Omega. Det pleier å være lys her.'], ['Kybernetiker', 'Jeg har satt opp en regulator for problemet.'], ['Elektrostudent', 'Har du strøm til den?'], ['Kybernetiker', 'Det er et godt spørsmål.'], ['Kontrollromsvakt', 'Tre transformatorstasjoner er ute. Følg markeringene på panelet; du skal ikke røre noe annet.']],
  st1: 'En åpen forbindelse. Fullfør kretsen i panelet.',
  st2: 'To laster. Begge må få forsyning. Se på serie- og parallellsymbolene.',
  st3: 'Tilbakemeldingen er feil. Velg den koblingen som gir stabil indikator.',
  ok: 'Stasjonen kobles inn igjen. Indikatoren lyser grønt.',
  feil: 'Indikatoren blinker rødt. Det var ikke riktig kobling.',
  admin: [['Administrator', 'Styringsprototypen vår er klar. Nå trenger vi bare nok energi.'], ['Administrator', 'Dere ingeniører lager utstyret. Vi bestemmer hva det skal brukes til.']],
  admin_win: [['Administrator', 'Prototypen er allerede sendt videre. Vi ses når systemet er ferdig.']],
  done: [['Kontrollromsvakt', 'Strømmen er tilbake. Loggen viser et mål i Berg. De leter etter en energikilde.'], ['Kybernetiker', 'Jeg tar gjerne æren for en stabil respons.'], ['Elektrostudent', 'Du kan få æren for å ha holdt lommelykta.']],
};
D.omega_trial = {
  intro: [['Kraftmesteren', 'Alle lastene må ha en lukket strømvei. Følg koblingsskjemaet.']],
  wrong: [['Kraftmesteren', 'Åpen krets. Den lampen ser like fornøyd ut som før.']],
  pre_battle: [['Kraftmesteren', 'Riktig. Nå kan vi ta en kamp uten at hele bygget mister strøm.']],
  win: [['Kraftmesteren', 'Spenningsmedaljen, 7,5 studiepoeng og to manualer: Induksjon starter maskiner, Lys lyser opp mørke gruver.']],
  loss: [['Kraftmesteren', 'Det er forskjell på maksimal effekt og maksimal innsats. Kom tilbake etter en pause.']],
  repeat: [['Kraftmesteren', 'Husk at kortslutning ikke er en snarvei.']],
};
D.omega_kyb = { pre_battle: ['Jeg prøver å regulere kaffekøen. Den oscillerer litt, men det var forventet.'], win: ['Jeg trenger mindre oversving.'], repeat: ['Nå er køen stabil. Ingen får kaffe.'] };
D.omega_circuit = { pre_battle: ['Jeg fant en Thévenin-ekvivalent for problemet. Nå gjenstår bare deg.'], win: ['Ekvivalenten var visst litt for enkel.'], repeat: ['Du kan ikke addere fasorer som om de bare var størrelser.'] };
D.omega_robot = { pre_battle: ['Den er autonom. Bortsett fra når jeg går ved siden av med fjernkontrollen.'], win: ['Vi kaller det menneske i loopen.'], repeat: ['Nå svinger den venstre. Av og til.'] };
D.omega_power = { pre_battle: ['Frekvensen er stabil, og laget er klart.'], win: ['Det der var et lastbortfall.'], repeat: ['Vi har reservekapasitet til neste forsøk.'] };
D.omega_sign = { pre_battle: ['Hvis du taper, var strømretningen riktig. Hvis jeg taper, tegnet jeg den motsatt.'], win: ['Det var en referanseretning, ikke en feil.'], repeat: ['Jeg har satt på piler. På alle ledningene.'] };
D.omega_scope = { pre_battle: ['Jeg kan måle alt. Forstå kurven er en annen sak.'], win: ['Bra transient. Dårlig steady state.'], repeat: ['Nå står proben faktisk i riktig inngang.'] };
D.admin_omega = { pre_battle: SCENES.omega_blackout.admin.map(l => l[1]), win: ['Prototypen er allerede sendt videre. Vi ses når systemet er ferdig.'], repeat: ['...'] };

// ===================== Berg =====================
SCENES.berg_mine = {
  start: [['Bergmann', 'Se på denne prøven. Den reagerer når et Siving-Mon angriper i nærheten. Har aldri sett noe lignende.'], ['Bergmann', 'To av våre folk er fortsatt nede i gruva. Hent dem før du undersøker hovedforekomsten.']],
  savnet1: [['Feltstudent', 'Takk. Jeg fulgte kartet, men kartet var tegnet før noen flyttet en vegg.']],
  savnet2: [['Feltstudent', 'Agentene har fraktet ut flere krystaller. Prøvene deres har samme symbol som kortet ditt.']],
  agent: [['Agent', 'Endelig en energikilde som ikke er avhengig av budsjettet til en linjeforening.'], ['Bergmann', 'Energikilde? Det der er en prøve. Dere vet jo ikke hva den gjør.']],
  agent_win: [['Agent', 'Vi har nok. Resten av maskinen venter bare på feltmodulen.']],
  done: [['Bergmann', 'En maskin som styrer monstre? Det forklarer utgravingen. Nabla kan kanskje forstå den.'], ['Feltstudent', 'Broen videre er stengt. Du må gjennom Aarhønen først.'], ['Bergmann', 'Bergmesteren er tilbake i Bergbygget. Prøven din venter.']],
};
D.berg_trial = {
  intro: [['Bergmesteren', 'Ikke alle steiner er like. Få malmvognene på plass, og finn en stabil vei gjennom gruva.'], ['Hint', 'Vognene kan bare dyttes, ikke trekkes. Tenk før du dytter dem inn i et hjørne – da kan du gå ut og inn igjen for å starte på nytt.']],
  wrong: [['Bergmesteren', 'Den ruten er markert som ustabil. Bruk kartet.']],
  pre_battle: [['Bergmesteren', 'Godt feltarbeid. Nå skal du få møte noe med litt høyere trykkfasthet.']],
  win: [['Bergmesteren', 'Mineralmedaljen, 7,5 studiepoeng og Boring. Den åpner markerte fjellvegger.']],
  loss: [['Bergmesteren', 'Selv berg kan sprekke. RAPIDO ligger over bakken.']],
  repeat: [['Bergmesteren', 'Ser du den der? Ikke granitt. Bare så vi har det klart.']],
};
D.berg_pockets = { pre_battle: ['Jeg fant en stein på vei hit. Og en til. Det er derfor jeg er litt sen.'], win: ['Du kan få en stein som premie. Jeg har mange.'], repeat: ['Jeg har kjøpt større lommer.'] };
D.berg_granite = { pre_battle: ['Før vi begynner: Det der er ikke granitt.'], win: ['Riktig mineral, feil kampstrategi.'], repeat: ['Nei. Den heller ikke.'] };
D.berg_fossil = { pre_battle: ['Mine monstre har hatt millioner av år på å utvikle seg.'], win: ['Kunne kanskje brukt noen minutter på moderne kampstrategi.'], repeat: ['HC kan rekonstruere visse fossiler.'] };
D.berg_geo = { pre_battle: ['Grunnforholdene er gode. Så lenge vi ikke spør for nøye.'], win: ['Vi må nok utføre flere undersøkelser.'], repeat: ['Fjell på kartet betyr ikke nødvendigvis fjell rett under deg.'] };
D.berg_field = { pre_battle: ['Jeg har vært ute i regnet i seks timer. Dette er den tørre delen av øvingen.'], win: ['Jeg får ta med en ekstra ullgenser neste gang.'], repeat: ['Feltarbeid er 20 prosent stein, 80 prosent vær.'] };
D.berg_hammer = { pre_battle: ['Det er ikke samling hvis du bare har én stein.'], win: ['Da mangler jeg visst en type i samlingen.'], repeat: ['Jeg har prøvd å sortere dem. Det ble flere esker.'] };
D.agent_berg1 = { pre_battle: ['Endelig en energikilde som ikke er avhengig av budsjettet til en linjeforening.'], win: ['Den savnede bergmannen? Han er lenger inne.'], repeat: ['...'] };
D.agent_berg2 = { pre_battle: ['Utgravingsbasen er stengt for besøkende.'], win: ['Energikilden er allerede sendt.'], repeat: ['...'] };
D.admin_berg = { pre_battle: ['Med dette mineralet kan maskinen kontrollere alle Siving-Mon.'], win: ['Vi har nok. Resten av maskinen venter bare på feltmodulen.'], repeat: ['...'] };
SCENES.side_fossil_label = {
  start: [['Bergmann', 'Jeg har mistet etiketten til en fossilprøve. Uten den er det bare en pen stein.'], ['Bergmann', 'Den ligger kanskje igjen i feltstasjonen – ved RAPIDO her i Berg.']],
  done: [['Bergmann', 'Takk. Uten lokaliteten er det bare en pen stein. Med lokaliteten er det en rapport.']],
};

// ===================== Aarhønen =====================
SCENES.aar_bridge = {
  start: [['Byggstudent', 'Broen er borte. Det er en setning jeg håpet å slippe å si i arbeidslivet.'], ['Konstruktør', 'Vi har stengt området. Først må vi finne ut hva som mangler i konstruksjonen.'], ['Byggstudent', 'Hent tre merkede materialpakker. Vi trenger bjelke, støtte og avstivning.'], ['Miljøstudent', 'Tre er et godt materiale når det brukes riktig. Det er ikke magi.']],
  active: [['Byggstudent', 'Tre materialpakker. Se rundt i Aarhønen og ved broen mot Berg.']],
  fundament: ['Tegningsmappa mangler. På en kasse er det risset inn det samme symbolet som i gruva.'],
  agent: [['Agent', 'Vi trengte fundamenttegningene. Broen var bare en distraksjon.']],
  agent_win: [['Agent', 'Dere kan jo bygge den opp igjen. Dere er byggstudenter.'], ['Byggstudent', 'Det var planen. Men du kunne spart oss ganske mange timer.'], ['Konstruktør', 'Nå har vi materialene. Sett delene på plass i modellen.']],
  done: [['Byggstudent', 'Broen er åpen. Dokumentasjonen er ikke ferdig, så teknisk sett har vi litt igjen.'], ['Byggstudent', 'Snarveien mot Gløshaugen og Samfundet er åpen. Byggmesteren venter i Trebyggeriet.']],
};
D.aar_trial = {
  intro: [['Byggmesteren', 'Vis hvordan lasten føres fra brudekket til fundamentet. Legg bjelkene over gapene.'], ['Hint', 'Uten støttepunkt må bjelken bære mer selv. Trekantene gjør ramma stivere.']],
  wrong: [['Byggmesteren', 'Lastveien stopper midt i lufta. Det pleier ikke å være et godt tegn.']],
  pre_battle: [['Byggmesteren', 'Stabil modell. Nå tester vi laget ditt mot en litt tyngre konstruksjon.']],
  win: [['Byggmesteren', 'Konstruksjonsmedaljen, 7,5 studiepoeng og Konstruksjon. Nå kan du reparere markerte broer og gangveier.']],
  loss: [['Byggmesteren', 'Ta en ny lastkombinasjon. Eller et sterkere lag.']],
  repeat: [['Byggmesteren', 'Du har vel ikke fjernet en bærende vegg siden sist?']],
};
D.aar_beam = { pre_battle: ['Jeg har regnet momentdiagrammet. Det ser skummelt ut akkurat der du står.'], win: ['Får øke tverrsnittet.'], repeat: ['Det største bøyemomentet opptrer ikke nødvendigvis der skjærkraften er størst.'] };
D.aar_concrete = { pre_battle: ['Alt kan løses med mer betong. Bortsett fra egenvekta.'], win: ['Det var egenvekta.'], repeat: ['Vi har redusert volumet. Nå mangler vi bare godkjenning.'] };
D.aar_wood = { pre_battle: ['Tre er lett, sterkt og pent. Hva mer trenger man?'], win: ['Tilsynelatende litt bedre typebalanse.'], repeat: ['Fiberretningen betyr faktisk noe.'] };
D.aar_env = { pre_battle: ['Jeg har regnet livsløpsutslipp for hele laget. Hvordan ligger du an?'], win: ['Det er bra vi kan gjenbruke laget mitt.'], repeat: ['En miljøberegning må ha et definert system.'] };
D.aar_bridge_npc = { pre_battle: ['Jeg kan ikke gå over en bro uten å se etter lager og fuger.'], win: ['God lastfordeling på laget ditt.'], repeat: ['Det er bevegelse i alle konstruksjoner. Spørsmålet er hvor mye.'] };
D.aar_group = { pre_battle: ['Vi er fire i gruppa. Jeg har møtt to.'], win: ['Da ble det meg og laget mitt igjen.'], repeat: ['Nå har vi opprettet en gruppechat. Fremgang.'] };
D.agent_aar = { pre_battle: ['Vi trengte fundamenttegningene. Broen var bare en distraksjon.'], win: ['Dere kan jo bygge den opp igjen. Dere er byggstudenter.'], repeat: ['...'] };
SCENES.side_bakk_bridge = {
  start: [['Byggstudent ved Bybroa', 'Sidegangveien ved Nidelva er råtten. Med Konstruksjon og en avstivningspakke kan vi lage en snarvei.']],
  done: [['Byggstudent ved Bybroa', 'Nå kommer vi oss over uten å late som plankene er en konstruksjon.']],
};

// ===================== Nabla =====================
SCENES.nabla_anomaly = {
  start: [['Forsker', 'To målinger gir samme resultat. Teorien gir et helt annet. Enten er naturen feil, eller så er noe galt med forsøket.'], ['Nablisten', 'Jeg har en tredje forklaring.'], ['Forsker', 'Den har tolv sider. Vi tar den etterpå.'], ['Forsker', 'Mål anomalien i bølgelabben, observatoriet og feltrommet i akseleratoren. Sammenlign symbolene.']],
  lab2: [['Bølgelab', 'Responsen har en tydelig frekvens. Kilden ligger utenfor byen.']],
  lab1: [['Observatorium', 'Forstyrrelsen gjentar seg med samme periode.']],
  lab3: [['Feltrom', 'Feltet ser ut til å påvirke registrerte Siving-Mon sterkere enn ville monstre.']],
  done: [['Forsker', 'Det er ikke bare energi. Noen prøver å bruke forbindelsen mellom trener og monster.'], ['Nablisten', 'Jeg kan vise det analytisk.'], ['Forsker', 'Du kan vise det til Abakus. De må stenge nettverket før maskinen er ferdig.'], ['Forsker', 'Teorimesteren har åpnet Realfagbygget for deg.']],
};
D.nabla_trial = {
  intro: [['Teorimesteren', 'Endre tyngderetningen i dette rommet. Velg referansesystem og følg pilene.'], ['Hint', 'Retningen på tyngden endres, men veggene flytter seg ikke. Portaler med samme farge henger sammen.']],
  wrong: [['Teorimesteren', 'Det var en løsning i et annet referansesystem.']],
  pre_battle: [['Teorimesteren', 'Du har både modell og løsning. Nå gjenstår verifikasjon.']],
  win: [['Teorimesteren', 'Nablamedaljen, 7,5 studiepoeng og Gravitasjon. Aktiver markerte sveveplattformer.']],
  loss: [['Teorimesteren', 'En nødvendig betingelse er ikke alltid tilstrekkelig. Du trenger også litt HP.']],
  repeat: [['Teorimesteren', 'Øvingen var lett. Forutsatt at du kjente resultatet på forhånd.']],
};
D.nabla_proof = { pre_battle: ['Det er trivielt å vinne denne kampen. Jeg kan vise det ved induksjon.'], win: ['Induksjonstrinnet holder ikke.'], repeat: ['Jeg har bevist at jeg har en kampstrategi. Ikke at den virker.'] };
D.nabla_math = { pre_battle: ['La oss anta at jeg vinner. Da følger resten ganske greit.'], win: ['Antakelsen var for sterk.'], repeat: ['Det er forskjell på nødvendig og tilstrekkelig.'] };
D.nabla_phys = { pre_battle: ['Vi neglisjerer friksjon, luftmotstand og alle ubehagelige effekter.'], win: ['Det var en av de ubehagelige effektene som vant.'], repeat: ['Jeg har lagt inn en empirisk korreksjon.'] };
D.nabla_quant = { pre_battle: ['Laget mitt er i en superposisjon av seier og tap.'], win: ['Nå har vi målt utfallet.'], repeat: ['Jeg foretrekker tilstanden før målingen.'] };
D.nabla_num = { pre_battle: ['Analytisk løsning finnes sikkert. Jeg har valgt å bli ferdig i dag.'], win: ['Konvergerte mot feil resultat.'], repeat: ['Halverte tidssteget. Doblet tidsbruken.'] };
D.nabla_units = { pre_battle: ['Jeg trenger bare enhetene for å se om det kan stemme.'], win: ['HP har dessverre blitt null i alle enheter.'], repeat: ['Dimensjonsriktig betyr ikke nødvendigvis riktig.'] };
D.nabla_rel = { pre_battle: ['I mitt referansesystem har du allerede tapt.'], win: ['Da bytter vi referansesystem.'], repeat: ['Føles som om tiden går saktere på forelesning.'] };
SCENES.side_tower_signal = {
  start: [['Forsker', 'Vi får en periodisk måling fra Tyholttårnet. Sjekk antennemodellen på toppen etter at du har Gravitasjon.']],
  maaling: ['Du aktiverer målepunktet på toppen av tårnet.'],
  done: [['Forsker', 'Det roterer. Selvfølgelig. Da var det ikke en ny naturkonstant denne gangen.']],
};

// ===================== Abakus =====================
SCENES.abak_system = {
  start: [['Abakul', 'Brukerne sier at monstrene er borte. Jeg har testet på min maskin, og her fungerer alt.'], ['Nettverksstudent', 'Du har testet lokalt. Det er den sentrale tjenesten som er rammet.'], ['Abakul', 'Det forklarer hvorfor ingen andre kan se testresultatet mitt.'], ['Nettverksstudent', 'Følg loggterminalene i serverrommet. Ikke stol på meldingene som ber deg oppgi passord.']],
  termA: 'Ukjent tilkobling registrert før strømbruddet på Omega.',
  termB: 'Samme symbol som modulene fra Tyholt, HC og Berg.',
  termC: 'Kontrollkommando: forsøk på å endre eierskapskobling for registrerte monstre.',
  agent: [['Agent', 'Vi har allerede fått tilgang. Snart trenger ingen å velge lag selv.']],
  done: [['Nettverksstudent', 'Vi har stoppet de aktive kommandoene. Hovedbasen ligger på Dragvoll.'], ['Abakul', 'Jeg har lagt inn en test som feiler hvis det skjer igjen. Den er rød akkurat nå.'], ['Nettverksstudent', 'Det betyr at testen virker. Vi må fikse feilen, ikke testen.'], ['Nettverksstudent', 'Datasalen er åpen. Algoritmemesteren venter.']],
};
D.abak_trial = {
  intro: [['Algoritmemesteren', 'Fem tjenester, én riktig oppstartsrekkefølge. Finn en gyldig sti fra start til mål.'], ['Hint', 'Følg avhengighetene: En tjeneste kan ikke starte før tjenestene den trenger, kjører.']],
  wrong: [['Algoritmemesteren', 'Uendelig løkke. Det er lov å prøve igjen.']],
  pre_battle: [['Algoritmemesteren', 'Alle testene er grønne. Nå må det også fungere i praksis.']],
  win: [['Algoritmemesteren', 'Algoritmemedaljen, 7,5 studiepoeng og Overstyring. Du har {badges} medaljer og {credits} studiepoeng.'], ['Algoritmemesteren', 'Hovedbasen er låst digitalt. Bruk Overstyring på den markerte porten ved biblioteket på Dragvoll.']],
  loss: [['Algoritmemesteren', 'Det er ingen grunn til å omskrive hele prosjektet. Rett feilen og forsøk igjen.']],
  repeat: [['Algoritmemesteren', 'Vi har dokumentert det nå. Det er foreløpig én TODO i README.']],
};
D.abak_local = { pre_battle: ['Det fungerer på min maskin. La oss teste på din.'], win: ['Kan du sende meg stegene for å gjenskape feilen?'], repeat: ['Feilen var visst i min kode. Det står ikke i changelogen.'] };
D.abak_git = { pre_battle: ['Jeg har tre branches, og ingen vet hvilken som er main.'], win: ['Jeg reverterer den kampen.'], repeat: ['Merge conflict. Selvfølgelig.'] };
D.abak_lan = { pre_battle: ['Jeg har ikke vært ute siden siste oppdatering. Men jeg har godt nett.'], win: ['Det var i hvert fall lav ping.'], repeat: ['Sollys er en valgfri grafikkinnstilling.'] };
D.abak_algo = { pre_battle: ['Jeg kan beseire deg i O(log n).'], win: ['Worst case ble litt verre.'], repeat: ['Konstantfaktoren er også viktig, har jeg hørt.'] };
D.abak_ai = { pre_battle: ['Jeg har fått en modell til å lage kampstrategien min. Den virker veldig sikker.'], win: ['Den fant opp et angrep som ikke finnes.'], repeat: ['Jeg har begynt å sjekke hva modellen faktisk svarer.'] };
D.abak_front = { pre_battle: ['Jeg har gjort laget responsivt. Det tilpasser seg alle skjermstørrelser.'], win: ['Det var funksjonaliteten vi manglet.'], repeat: ['Nå virker det på mobil også. Tror jeg.'] };
D.abak_backend = { pre_battle: ['Jeg har endelig fått API-et til å returnere 200.'], win: ['Det returnerte feil data, men statuskoden var 200.'], repeat: ['Tester faktisk responsen nå.'] };
D.agent_ab2 = { pre_battle: ['Serverrommet er stengt for vedlikehold. Permanent.'], win: ['Jeg skulle bare holde vakt. Ingen sa noe om kamp.'], repeat: ['...'] };
D.agent_ab = { pre_battle: ['Vi har allerede fått tilgang. Snart trenger ingen å velge lag selv.'], win: ['Hovedbasen er på Dragvoll. Men du kommer aldri inn.'], repeat: ['...'] };

// ===================== Rival =====================
D.rival_hc = { pre_battle: ['Jeg fikk to medaljer. Skulle fått tre, men jeg brukte en ettermiddag på en gruppetime.'], win: ['Greit. Jeg får trene mer, ikke bare lage plan.'], loss: ['Ikke stress. Det er tidlig i semesteret.'] };
D.rival_berg = { pre_battle: ['Jeg trodde dette bare var en konkurranse. Nå driver noen og stjeler monstre. Vi burde finne ut av det.'], win: ['Du tar ledelsen. Jeg undersøker ruten videre.'], loss: ['Jeg hjelper deg med å finne riktig vei. Vi er på samme side her.'] };
D.rival_nabla = { pre_battle: ['Jeg velger ikke lenger monstre bare fordi de har høy angrepsstatistikk. Laget må jo fungere sammen.'], win: ['Da har du skjønt det enda bedre enn meg.'], loss: ['Prøv å bruke litt mer av bredden i laget ditt.'] };
D.rival_stripa = { pre_battle: ['Vi startet med ett monster på Tyholt. Nå har vi faktisk kommet hit. Skal vi ta en skikkelig kamp?'], win: ['Du fortjener å møte Rektor. Jeg heier på deg.'], loss: ['RAPIDO er åpen. Vi tar en ny kamp når du er klar.'] };
D.rival_postgame = { pre_battle: ['Sivilingeniørmester, ja? Har du sjekket Studentweb?'], win: ['Du er fortsatt best. Men Sluppen har ikke sett karakterene dine.'], loss: ['Du har vunnet ligaen. Én treningskamp endrer ikke det.'] };

// ===================== Dragvoll =====================
SCENES.drag_outer_intro = [
  ['Vanlig Dragvolling', 'Velkommen. Det er ikke egentlig så mørkt her. Det er bare den delen av kartet dere ingeniører har tegnet.'],
  ['Protesterende Dragvolling', 'Ned med det!'], ['{rival}', 'Med hva?'], ['Protesterende Dragvolling', 'Vi møtes om det på torsdag.'],
  ['Dragvoll-student med kildekritikk', 'Hvis du leter etter Team Dragvoll, er de ikke representative for oss. Vi har forsøkt å finne ut hva de holder på med.'],
];
D.drag_protest = { pre_battle: ['Jeg protesterer! Jeg må bare sjekke hvilket arrangement jeg er på.'], win: ['Resultatet er omstridt. Vi setter ned en arbeidsgruppe.'], repeat: ['Vi protesterer på at møtet om protesten ble flyttet.'], postgame: ['Vi protesterer mot Exmatrikulatoren. Denne gangen har jeg faktisk lest rapporten.'] };
D.drag_debate = { pre_battle: ['Jeg har mange sterke meninger. Du får velge hvilket tema du vil tape på.'], win: ['Jeg er uenig i premissene for kampen.'], repeat: ['Vi har byttet tema siden sist. Samme argumenter.'] };
D.drag_socio = { pre_battle: ['Vil du delta i en anonym undersøkelse om kamper? Kampen er del av undersøkelsen.'], win: ['Utvalget er lite, men resultatet er tydelig.'], repeat: ['Jeg trenger flere svar før jeg generaliserer.'] };
D.drag_phil = { pre_battle: ['Hvis du vinner, hva betyr det egentlig å vinne?'], win: ['Interessant. Det føles ganske konkret å tape.'], repeat: ['Jeg har et motargument, men ikke HP.'], postgame: ['Er det en seier hvis alle har fått mer frihet? Jeg vil si det.'] };
D.drag_source = { pre_battle: ['Kan du dokumentere den påstanden? Hvis ikke kan vi i det minste ta en kamp.'], win: ['Det resultatet kan vi etterprøve.'], repeat: ['Kildekritikk gjelder våre egne slagord også.'] };
D.drag_master = { pre_battle: ['Veilederen vil ha en tydelig problemstilling. Jeg har elleve.'], win: ['Jeg får avgrense til hvorfor jeg tapte.'], repeat: ['Innledningen er nå lengre enn oppgaven.'] };
D.drag_political = { pre_battle: ['Jeg har delt fire innlegg om saken. Jeg skal lese den opprinnelige teksten etter kampen.'], win: ['Kanskje jeg burde undersøke tallene først.'], repeat: ['Det var mer nyansert enn innlegget ga inntrykk av.'] };
D.drag_library = { pre_battle: ['Jeg har lest 300 sider om makt. Skal vi teste den i praksis?'], win: ['Maktforholdet var asymmetrisk.'], repeat: ['Men det betyr ikke at sterkeste lag alltid har rett.'], postgame: ['Kjelleren er stengt for reparasjon. Nå kan vi endelig lese i fred.'] };
D.dragvoll_hjelper = {
  pre: [['Kildekritisk student', 'Hvis du leter etter Team Dragvoll, er de ikke representative for oss. Vi prøver å finne ut hva de holder på med.']],
  ready: [['Kildekritisk student', 'Jeg har sammenlignet møteinnkallingene med de stjålne delene. Alt peker mot bibliotekskjelleren.'], ['Kildekritisk student', 'Du trenger alle åtte medaljene og Overstyring for den digitale porten.']],
  postgame: [['Kildekritisk student', 'Takk. Du hørte på oss, selv om vi ikke studerer det samme. Det var viktig.']],
};
SCENES.drag_base_entry = {
  tidlig: 'Det digitale panelet godtar ikke studentbeviset ditt. Kom tilbake når du har bestått Data-prøven i Abakus.',
  ok: 'Overstyring aktivert. Døren åpnes.',
};
D.base_agent = { pre_battle: ['Adgang bare for medlemmer av arbeidsgruppen!'], win: ['Det er typisk at dere bare løser problemet i stedet for å drøfte det.'], repeat: ['...'] };
D.base_phil = { pre_battle: ['Er en kjeller egentlig en kjeller hvis ingen har definert den?'], win: ['Den føltes ganske definert nå.'], repeat: ['Jeg drøfter fortsatt.'] };
D.base_master = { pre_battle: ['Maskinen har stått her midlertidig i tre semestre. Akkurat som meg.'], win: ['Kanskje neste semester.'], repeat: ['Jeg leverer snart. Snart.'] };
D.base_lab = { pre_battle: ['Laboratoriet er hjertet i maskinen!'], win: ['Delsystemet... er nede.'], repeat: ['...'] };
SCENES.drag_basement = {
  blokk: ['Moment kan flytte denne. Det står «midlertidig» på blokka.'],
  energi: ['Prøven fra Berg er koblet til en ukjent feltmodul.'],
  skjema: ['Marin, HC, Maskin, Omega, Berg, Bygg, Nabla og Abakus. De har samlet alt.', ['Kildekritisk student (melding)', 'Jeg fant protokollen. Maskinen heter Exmatrikulatoren. Den er ikke godkjent av noen av fagmiljøene.']],
};
SCENES.drag_server = {
  admin: [['Administrator', 'Alle vil ha rettferdighet. Vi har bare gjort det umulig for noen å velge forskjellig.'], ['Kildekritisk student', 'Å fjerne valgfrihet er ikke det samme som å gjøre konkurransen rettferdig.'], ['Administrator', 'Du får ta det opp med lederen.']],
  fri: ['Kontrollforbindelsene er brutt. Fangede Siving-Mon er frigjort.', ['Kildekritisk student', 'Dette er bevisene vi trengte. Jeg blir her og hjelper monstrene. Du må stoppe hovedmaskinen.']],
};
D.admin_base = { pre_battle: ['Alle vil ha rettferdighet. Vi har bare gjort det umulig for noen å velge forskjellig.'], win: ['Du får ta det opp med lederen.'], repeat: ['...'] };
SCENES.drag_final = {
  pre: [['Leder', 'Vet du hvor lenge jeg har jobbet med dette prosjektet? Ingen vil gi meg et klart svar på det heller.'], ['Leder', 'Gløshaugen hadde ligaen, medaljene og all oppmerksomheten. Vi ville ha vår egen konkurranse.'], ['Leder', 'Så fant jeg ut at vi kunne fjerne forskjellene mellom lagene. Ett system. Én kontroll.'], ['Leder', 'Du mener dette er galt? Da får du demonstrere at laget ditt fungerer bedre uten at noen styrer alt.']],
  loss: [['Leder', 'Selv du trenger en bedre metode. Du kan komme tilbake.']],
  win: [['Leder', 'Hvordan kan du ha slått et system som bruker kompetansen fra alle fagretningene?'], ['Kildekritisk student', 'Kompetanse er ikke det samme som kontroll. Du glemte at monstrene samarbeider med trenerne sine.'], ['Leder', 'Da får jeg vel endre problemstillingen. Igjen.'], 'Exmatrikulatoren slås av. Lederen forsvinner gjennom en bakdør.', ['Kildekritisk student', 'Vi har dokumentert alt. Vanlige studenter skal få vite hva som skjedde.'], ['{rival}', 'Åtte medaljer og en ødelagt maskin. Skal vi se om Rektor er like vanskelig?']],
};
D.dragvoll_boss = { pre_battle: [], win: [], repeat: [['Kontrollrommet er tomt. Exmatrikulatoren er slått av.']] };

// ===================== Tilfeldige hendelser (8 %, med nedkjøling) =====================
const RANDOM_EVENTS = [
  { id: 'evt_protest_sign', regions: ['samfundet'], lines: [['Protesterende Dragvolling', 'Stans dette umiddelbart!'], ['{player}', 'Hva da?'], ['Protesterende Dragvolling', 'Vent litt, plakaten er opp ned.']] },
  { id: 'evt_protest_coffee', regions: ['mannhullet', 'hc', 'smorekoppen', 'omega', 'berg', 'aarhonen', 'nabla', 'abakus'], lines: [['Protesterende Dragvolling', 'Vi krever lavere kaffepriser!'], ['Sit-medarbeider', 'Det gjør jeg også.']], battle: true },
  { id: 'evt_protest_math', regions: ['nabla'], lines: [['Protesterende Dragvolling', 'Vi protesterer mot bruken av tall uten kontekst!'], ['Nablist', 'Hvilke tall?'], ['Protesterende Dragvolling', 'Det må vi undersøke.']] },
  { id: 'evt_protest_bridge', regions: ['aarhonen'], requires: 'aar_bridge', lines: [['Protesterende Dragvolling', 'Stopp byggeprosjektet!'], ['Byggstudent', 'Den broen er gangveien deres hjem.'], ['Protesterende Dragvolling', 'Da støtter vi en midlertidig løsning.']] },
  { id: 'evt_protest_offshore', regions: ['mannhullet'], lines: [['Protesterende Dragvolling', 'Vi vil diskutere energipolitikken!'], ['Offshoreentusiast', 'Fint! Jeg har en presentasjon.'], ['Protesterende Dragvolling', 'Vi har bare satt av ti minutter.']], battle: true },
  { id: 'evt_protest_agenda', regions: ['dragvoll'], lines: [['Protesterende Dragvolling', 'Vi protesterer mot dagsordenen for møtet om dagsordenen.']] },
  { id: 'evt_protest_source', regions: ['samfundet', 'solsiden'], lines: ['En student deler en tvilsom statistikk. En annen spør etter utvalg og kilde.', ['Student', 'Jeg har visst lest overskriften.']] },
  { id: 'evt_protest_sensible', regions: ['samfundet'], lines: [['Protesterende Dragvolling', 'Vi ber om flere leseplasser. Her er en oversikt over belegget.'], ['Ingeniørstudent', 'Det er faktisk en god idé.']] },
  { id: 'evt_glass', regions: ['hc'], lines: ['Du hører glass knuse bak deg.', ['Chemicker', 'Det var ikke meg.'], 'Pause.', ['Chemicker', 'Denne gangen.']] },
  { id: 'evt_suit', regions: ['hc', 'samfundet'], lines: [['Chemicker', 'Er det den blådressen fra Finland?'], ['Annen Chemicker', 'Nei.'], ['Chemicker', 'Den har navnet ditt inni.'], ['Annen Chemicker', 'Interessant.']] },
  { id: 'evt_tisk', regions: ['mannhullet', 'samfundet'], lines: [['Tåkelurstudent', 'Jeg har meldt meg av ett verv.'], ['Fadder', 'Du meldte deg på et annet samtidig.'], ['Tåkelurstudent', 'Å.']] },
  { id: 'evt_bjoerk', regions: ['smorekoppen'], lines: [['Maskinstudent', 'Vi kunne hatt Bjørklangen nå.'], ['Annen student', 'Vi har opprop.'], ['Maskinstudent', 'Perfekt publikum.']] },
  { id: 'evt_cad_rev', regions: ['smorekoppen'], lines: ['«Final.step» ligger ved siden av «Final_final.step», «Final_final_v2.step» og «Denne_bruker_vi.step».'] },
  { id: 'evt_omega_queue', regions: ['omega'], lines: [['Kybernetiker', 'Jeg har optimalisert køen.'], ['Sit-ansatt', 'Du kan bare stille deg bakerst.']] },
  { id: 'evt_berg_bag', regions: ['moholt', 'berg'], lines: [['Bergmann', 'Det er ikke tung bagasje. Det er prøvemateriale.']] },
  { id: 'evt_beam', regions: ['solsiden', 'aarhonen'], lines: [['Byggstudent', 'Jeg kan regne den bjelka.'], ['Venn', 'Vi skulle spise.'], ['Byggstudent', 'Tar fem minutter.']] },
  { id: 'evt_nabla_lunch', regions: ['nabla'], lines: [['Nablist', 'Det finnes en optimal rute gjennom matdisken.'], ['Annen student', 'Du kan bare ta det du vil ha.']] },
  { id: 'evt_abak_wifi', regions: ['abakus', 'samfundet'], lines: [['Abakul', 'Jeg skal bare fikse nettet.'], 'Nettet er nå borte.'] },
  { id: 'evt_gruppetime', regions: ['mannhullet', 'hc', 'smorekoppen', 'omega', 'berg', 'aarhonen', 'nabla', 'abakus'], lines: [['Student', 'Jeg har gjort hele oppgaven. Jeg trenger bare å skjønne hva jeg gjorde.']] },
  { id: 'evt_deadline', regions: ['moholt'], lines: [['Student', 'Innlevering klokka 23.59. Det er jo nesten en hel dag.'], 'Klokka er 23.42.'] },
  { id: 'evt_coffee', regions: ['mannhullet', 'hc', 'smorekoppen', 'omega', 'berg', 'aarhonen', 'nabla', 'abakus', 'glos'], lines: [['Student', 'Jeg har fått to kaffekopper i hånda og ingen har fortalt meg hvorfor jeg gikk hit.']] },
  { id: 'evt_offshore_med', regions: ['stolavs'], lines: [['Offshorestudent', 'Jeg har laget en risikoanalyse for første date.'], ['Medisinstudent', 'Start med å spørre om kaffe.']] },
  { id: 'evt_moholt_vask', regions: ['moholt'], lines: [['Nablist', 'Jeg har laget en optimal vaskeliste.'], ['Abakul', 'Jeg har laget en app til den.'], ['Byggstudent', 'Jeg vasket kjøkkenet.'], ['Alle', 'Å.']] },
];

// ===================== Offshore og medisin =====================
SCENES.off_med_1 = [['Offshoreentusiast', 'Jeg har funnet ut at 2–4-rotasjon gir ganske mye fritid. Det er jo ideelt hvis man skulle møte en blond medisinstudent.'], ['Mannhullitt', 'Har du søkt noen jobb?'], ['Offshoreentusiast', 'Nei, men jeg har tegnet et Gantt-diagram.']];
SCENES.off_med_2 = {
  pre: [['Blond medisinstudent', 'Hei! Skal du trene? Jeg holder på med et lag som kombinerer støtte og helbredelse.'], ['Medisinstudent', 'En kamp kan være en fin test av restitusjon. Vil du prøve?']],
  senere: [['Offshoreentusiast', 'Har du hørt om dynamisk posisjonering? Jeg holder meg nemlig ganske stabilt i nærheten av deg.'], ['Medisinstudent', 'Du sto i kø til kaffe. Det er ikke dynamisk posisjonering.'], ['Offshoreentusiast', 'Jeg jobber med formuleringen.']],
};
D.med_student = { win: ['Bra jobbet! Jeg undervurderte angrepsstyrken din.'], loss: ['Ikke gi opp. RAPIDO ligger like i nærheten.'], repeat: [['Støtteangrep er ikke bortkastet. Noen må holde resten av laget i live.'], ['Du kommer vel ikke hit for å få RAPIDO-reparasjon på deg selv?']] };
SCENES.off_med_3 = {
  start: [['Offshoreentusiast', 'Jeg har endelig skrevet CV. Det står litt mye om offshore og veldig lite om hva jeg kan.'], ['Offshoreentusiast', 'Kan du hente en CV-mal hos en av standene?']],
  done: [['Medisinstudent', 'Første tips: skriv hva du faktisk har gjort. Ikke hva du har sett på YouTube.'], ['Offshoreentusiast', 'Jeg har tross alt vunnet én kamp mot en Ægir-student.'], ['Medisinstudent', 'Da er du på vei.']],
};
SCENES.off_med_4 = [['Offshoreentusiast', 'Jeg fikk sommerjobb! Måtte faktisk sende søknad.'], ['Medisinstudent', 'Gratulerer. Skal vi ta en treningskamp?'], ['Offshoreentusiast', 'Sammen?'], ['Medisinstudent', 'Mot hverandre. Du får begynne med det.'], ['Offshoreentusiast', 'Det er likevel en veldig positiv utvikling.']];

// ===================== Stripa =====================
SCENES.stripa_gate = {
  ok: [['Vakt', 'Åtte medaljer? Og Dragvoll-saken er ferdig? Da er du kvalifisert.'], ['Vakt', 'Stripa er full av stands. Du må ikke gi fra deg e-postadressen for å komme videre.']],
  laast: [['Vakt', 'Du har {badges} av åtte medaljer. Ligaen venter til alle prøvene og Dragvoll-oppdraget er fullført.']],
};
D.str_merch = { pre_battle: ['Jeg skulle på én forelesning. Nå eier jeg 14 penner og en flaske.'], win: ['Du kan få en penn. Jeg har flere.'], repeat: ['Jeg har meldt meg på to nyhetsbrev.'] };
D.str_project = { pre_battle: ['Vil du bli med på et spennende prosjekt? Det tar bare noen timer i uka.'], win: ['Noen timer, ja. Vi glemte visst å si per dag.'], repeat: ['Vi trenger fortsatt en som kan dokumentasjon.'] };
D.str_bedpres = { pre_battle: ['Vi tilbyr spennende muligheter i et dynamisk miljø. Også pizza.'], win: ['Pizzaen kommer etterpå.'], repeat: ['Vi har faktisk en konkret oppgavebeskrivelse nå.'] };
D.str_sommer = { pre_battle: ['Jeg har sendt 37 søknader. Én bedrift svarte. Det var et automatisk svar.'], win: ['Får føre kampen på CV-en som erfaring med motgang.'], repeat: ['Nå har jeg skreddersydd søknaden.'] };
D.str_nito = { pre_battle: ['Vil du høre om studentmedlemskap? Eller bare ta en kamp?'], win: ['Du er god. Husk å lese kontrakten før du signerer.'], repeat: ['Lønn og vilkår er mer enn gratis merch.'] };
D.str_tekna = { pre_battle: ['Jeg har en penn, en drikkeflaske og nyttige karrieretips. Kamp først?'], win: ['Fint. Husk å forhandle på et informert grunnlag.'], repeat: ['Du kan fortsatt få en penn.'] };
D.str_dnv = { pre_battle: ['Har du dokumentert at laget oppfyller kravene? Da kan vi ta en verifikasjonskamp.'], win: ['Resultatet kan godkjennes.'], repeat: ['Kontroll av antakelser er halve jobben.'] };
D.str_offshore = { pre_battle: ['Hvem har tenkt på systemintegrasjonen? Vi søker studenter som gjør det.'], win: ['Godt sammensatt lag. Det er faktisk relevant.'], repeat: ['Kom gjerne innom for en prat om CV og søknad.'] };
D.str_consult = { pre_battle: ['Jeg foreslår et innledende møte for å diskutere hvordan vi skal planlegge kampen.'], win: ['Vi kan lage en rapport om dette.'], repeat: ['Det ble 48 slides.'] };
D.str_med = { pre_battle: ['Hei igjen! Har laget ditt kommet seg etter sist? Skal vi teste det?'], win: ['Godt trent. Du har tenkt på utholdenhet denne gangen.'], repeat: ['Lykke til i Hovedbygningen.'] };
D.str_ntnui = { pre_battle: ['Du trenger ikke lesesal i dag. Du trenger å bli med på trening.'], win: ['Bra økt. Husk restitusjon.'], repeat: ['Neste trening passer sikkert med timeplanen. Nesten.'] };
SCENES.stripa_end = [['RAPIDO-medarbeider', 'Dette er siste gratis helbredelsespunkt før ligaen. Du kan fortsatt gå tilbake og handle. Ikke start bare fordi du føler du må.']];

// ===================== Ligaen =====================
SCENES.league_entry = [['Ligavert', 'Velkommen til Siving-ligaen under Bedriftsdagen. Fire eliteprofessorer og til slutt Rektor.'], ['Vert', 'Du kan bruke det du har lært fra alle fagbyene. Ingen er best på alt alene.'], ['Vert', 'Mellom kampene kan du bruke gjenstander og bytte rekkefølge på laget, men ikke gå til RAPIDO. Taper du, starter serien på nytt.']];
D.elite_math = { pre_battle: ['Vi antar at alle spillerens trekk er rasjonelle. Vi får se om antakelsen holder.', 'Jeg vurderer ikke bare svaret. Jeg vil se metoden.'], win: ['Godt. Du valgte en kort løsning og kom fram til riktig resultat.'], loss: ['Ikke en dårlig start. Sjekk forutsetningene og forsøk igjen.'] };
D.elite_physics = { pre_battle: ['Alt handler om energi, krefter og hva som skjer når antakelsene bryter sammen.', 'Laget mitt har høy energi. Spørsmålet er om det kan utnytte den.'], win: ['Utmerket. Du klarte å håndtere både bølger og energiutveksling.'], loss: ['Energi er bevart, men HP er ikke det.'] };
D.elite_mechanics = { pre_battle: ['Jeg vil gjerne se et frittlegemediagram før vi begynner.', 'Spøk til side. Vurder forsvar, belastning og når du bør skifte monster.'], win: ['Du har forstått lastveiene. Det var en solid kamp.'], loss: ['Du hadde et ugunstig lasttilfelle. Prøv en ny strategi.'] };
D.elite_thermo = { pre_battle: ['Ingen prosess har hundre prosent virkningsgrad. Ikke forvent at laget går gjennom uten tap.', 'Bruk ressursene effektivt.'], win: ['God energistyring. Rektor venter på deg.'], loss: ['Tapene ble større enn nyttig arbeid denne gangen.'] };
D.rector_final = {
  pre_battle: ['Velkommen, {player}. Jeg har hørt om hva du gjorde på Dragvoll.', 'Du begynte med ett monster på Tyholt. Siden har du lært av åtte forskjellige fagmiljøer.', 'En god ingeniør trenger ikke kunne alt, men må forstå når andre kan noe bedre.', 'La oss se om laget ditt representerer det.'],
  win: ['Gratulerer, {player}. Du er årets Sivilingeniørmester.', 'Vi registrerer laget ditt i Hall of Fame. Du har gjort både Mannhullet og de andre fagmiljøene stolte.'],
  loss: ['Du har kommet langt. Det forsvinner ikke fordi du taper én kamp. Forsøk igjen når du er klar.'],
};
SCENES.after_credits = [['{rival}', 'Du har slått Rektor! Det betyr vel at du er ferdig nå?'], ['Marinprofessoren', 'Det betyr at du har vunnet ligaen.'], ['Professoren', 'Det er for øvrig kommet en ny melding i Studentweb.']];

// ===================== Sluppen =====================
SCENES.sluppen_message = ['Ny vurdering registrert: TVERR0001 — Samlet kompetanseprøve. Oppmøtested: Sluppen.', 'Status: Oppmeldt.', ['Kalenderen', 'Det sto ikke i kalenderen i går.'], ['{rival} (melding)', 'Du fikk den også? Jeg trodde vi nettopp hadde vunnet hele spillet.'], ['Marinprofessoren', 'Ligaen var en konkurranse. Eksamen er noe annet.'], 'Du fikk et eksamensbevis. Bussen til Sluppen går fra Studentersamfundet.'];
SCENES.sluppen_bus = [['Bussjåfør', 'Sluppen? Da er det vel eksamen. Det er en stille buss i dag.'], ['Forsinket student', 'Jeg sto opp tre timer tidligere enn vanlig og er fortsatt redd for å komme for sent.'], ['Student med formelark', 'Jeg har skrevet 14 sider med formler. Tillatt hjelpemiddel er to.'], ['Student med kaffe', 'Jeg tok kaffe for å våkne. Nå kjenner jeg hjertet litt for godt.'], ['{rival}', 'Har du med studentbeviset? Sjekk én gang til. Bare for sikkerhets skyld.']];
SCENES.sluppen_checkin = [['Eksamensvakt', 'Studentbevis og kandidatnummer, takk.'], ['Vakt', 'RAPIDO og Sit-kiosken er åpne før du går inn. Du kan fortsatt dra hjem.'], ['Student', 'Jeg har lest hele pensum.'], ['Annen student', 'Har vi hatt det der i pensum?'], ['Første student', 'Nei. Ikke begynn.'], ['Sensor', 'Velkommen. Del A til D må fullføres før siste innlevering. Ta den tiden du trenger.']];
D.sluppen_vakt = { pre_battle: ['Studentbevis og kandidatnummer, takk.'], win: ['Alt i orden. Lykke til.'], repeat: ['Dere får ikke fem minutter ekstra før eksamen har begynt.'] };
D.sluppen_math = { pre_battle: ['Vis framgangsmåte. Svaret alene gir ikke nødvendigvis full uttelling.', 'Det er ikke vanskelig. Det er bare fem sider med utregning.'], win: ['Del A levert. Du har fremdeles følelsen av å ha glemt et minustegn.'], repeat: ['Del A er levert.'] };
D.sluppen_mech = { pre_battle: ['Velg positiv retning, identifiser krefter og moment, og plasser støttene.', 'Du har tegnet en pil i feil retning. Nå blir det en kamp om fortegnet.'], win: ['Del B levert. Du har begynt å lure på om du brukte grader eller radianer.'], repeat: ['Del B er levert.'] };
D.sluppen_thermo = { pre_battle: ['Definer systemgrensen. Følg energistrømmen og koble symbolene riktig.', 'Det begynte med et ryddig formelark. Se på deg nå.'], win: ['Del C levert. Ingen prosess er helt reversibel. Heller ikke denne eksamenen.'], repeat: ['Del C er levert.'] };
D.sluppen_electro = { pre_battle: ['Velg riktig strømvei og aktiver siste kontrollpanel.', 'Har du sjekket referanseretningen? Sikker?'], win: ['Del D levert. Nå gjenstår bare den siste oppgaven.'], repeat: ['Del D er levert.'] };
SCENES.sluppen_final = {
  pre: [['Sensor', 'Før du leverer, har vi lagt inn én liten oppgave som tester helhetsforståelsen.'], ['{rival} (utenfor salen)', 'Én liten oppgave. Det er aldri én liten oppgave.'], 'Lysrørene flimrer. Klokka stopper. En enorm skygge reiser seg fra eksamensoppgavene.', ['Eksamen', 'Du har slått åtte fagmestere, Team Dragvoll og Rektor.'], ['Eksamen', 'Men har du lest pensum?']],
  loss: ['Resultat: Ikke bestått. Du er meldt opp til kontinuasjonseksamen.'],
  retry: [['Sensor', 'Velkommen tilbake. Oppgavesettet er kjent, men du må fremdeles løse det.']],
  win: ['Innlevering mottatt. Resultat: {grade}.', ['Sensor', 'Bestått. Godt arbeid.'], ['{rival}', 'Det var alt? Ikke engang en begrunnelse?'], 'Du har nå beseiret både Rektor og den felles frykten som har fulgt generasjoner av studenter.', ['Marinprofessoren', 'Nå kan du faktisk ta ferie.'], ['{rival}', 'Vent. Har du meldt deg opp til neste semester?']],
};
const EKSAMEN_TRIGGERS = {
  Integralmareritt: 'En liten substitusjon er alt som skal til.',
  Følgefeilen: 'Svaret ditt fra del A brukes videre i del B, C og D.',
  Bjelkebruddet: 'Regn med egenvekta. Det sto i oppgaveteksten.',
  Entropikjempen: 'Tegn prosessen i et passende diagram.',
  Tidsnøden: 'Husk å disponere tiden.',
  Kontemon: 'Alle deloppgaver teller. Ingen hjelpemidler utover de oppgitte.',
};

// ===================== Sideområder =====================
D.samf_vert = { repeat: [['Samfundet-vert', 'Velkommen til det røde, runde huset. Her møtes alle linjene. Vi har trading, turneringer og folk som har glemt hva de studerer.']] };
D.samf_uka = { repeat: [[['UKA-student', 'Det tar bare noen timer i uka å ha verv under UKA.'], ['Annen UKA-student', 'Han har ikke vært på hybelen siden august.']]] };
D.tarn_turist = { repeat: [['Turist', 'Man ser hele Trondheim herfra. Jeg ser bare etter riktig retning til bussholdeplassen.']] };
D.tarn_omega = { repeat: [['Omega-student ved heisen', 'Heisen mangler strøm. Bruk Induksjon på panelet.']] };
D.tarn_gjest = { repeat: [['Restaurantgjest', 'Jeg har sittet her så lenge at utsikten min har vært hele veien rundt.']] };
D.tarn_topp = { pre_battle: ['Her oppe har jeg i hvert fall høyere potensiell energi enn vennene mine nede på bakken.'], win: ['Potensiell energi var visst ikke nok.'], repeat: [['Nablist på toppen', 'Plattformen roterer. Prøv å definere et referansesystem før du blir svimmel.']] };
D.nid_guide = { repeat: [[['Guide', 'Nidarosdomen er et viktig historisk bygg. Du kan utforske plassen og lære om arkitekturen.']], [['Byggstudent', 'Se på hvordan steinbuer leder last ned til fundamentet. Det er mer imponerende enn min øving.']], [['Broderskabet-inspirert NPC', 'Et bygg skal ikke bare stå. Det skal også være et godt sted å være.']]] };
D.nid_forsker = { repeat: [['Arkeologisk forsker', 'De gamle skapningene her nede reagerer på form og resonans. Gå varsomt fram.']], postgame: [['Arkeologisk forsker', 'Du har løst gåten. Ta med artefakten til meg, ikke fjern noe fra selve monumentet.']] };
D.krypt_boss = { pre_battle: ['Hummm. Resonansen din er ... interessant.'], win: ['Du har løst gåten.'], repeat: ['Krypten er stille igjen.'] };
D.bakk_kafe = { repeat: [[['Kafé-NPC', 'Vi har god kaffe. Prisene er en del av opplevelsen.']], [['Byggstudent', 'Jeg kan forklare hvert eneste hus langs denne gata, men vi burde kanskje gå videre.']], [['Sykkelstudent', 'Den bakken virket kortere på kartet.']]] };
D.bakk_fisker = { repeat: [['Fisker ved elva', 'Ville Hav-monstre dukker opp her. Du kan få mer enn en fisk på kroken.'], ['Fisker', 'Du trenger Fremdrift for å nå den andre bredden.']] };
D.munk_baat = { repeat: [[['Båt-NPC', 'Du kan nå øyruta med Fremdrift. De dypere grottene krever Boring.']], [['Bergmann', 'Fint sted. Mye stein.'], ['Mannhullitt', 'Fint sted. Mye hav.'], ['Turist', 'Dere ser litt forskjellige ting i det samme landskapet.']]] };
D.munk_boss = { pre_battle: ['Du kjenner vibrasjoner i fjellet. Noe stort holder til her.'], win: ['Den har trukket seg tilbake. Øya er rolig igjen.'], repeat: ['Øya er rolig igjen.'] };
D.sol_havn = { repeat: [[['Havne-NPC', 'Her er det mest folk og måker. Kantinemåkene er særlig interessert i maten din.']], [['Mannhullitt', 'Jeg skulle bare kjøpe en kaffe. Det ble en middag og en kraftig reduksjon i budsjettet.']], [['Fisker', 'De sjeldne skapningene holder seg litt utenfor kaia. Kom tilbake med Fremdrift.']]] };
D.sol_trener = { pre_battle: ['Jeg har akkurat fått lønn. Jeg kan trene med et litt bedre lag denne uka.'], win: ['Neste investering blir Mon-kapsler.'], repeat: ['Lønna er allerede brukt opp.'] };
D.moholt_kollektiv = { pre_battle: ['Det er fellesvask i dag. Vi har hatt tre avstemninger om hvem som skal gjøre det.'], win: ['Fjerde avstemning, da.'], repeat: ['Jeg har en stekepanne, men ikke noe lokk. Romkameraten min har tre lokk og ingen stekepanne.'] };
D.moholt_vask = { pre_battle: ['Jeg har laget en optimal vaskeliste. Du står på den.'], win: ['Listen var optimal. Gjennomføringen var det ikke.'], repeat: ['Abakulen har laget en app til den. Ingen bruker den.'] };
D.moholt_deadline = { pre_battle: ['Innlevering klokka 23.59. Det er jo nesten en hel dag.'], win: ['Klokka er 23.42. Jeg må gå.'], repeat: ['Levert 23.59.58. Akkurat som planlagt.'] };
D.laven_npc = { repeat: [[['Mannhullitt ved Låven', 'Det begynte med at jeg ville se noen fisk. Nå har jeg mer utstyr enn klær.']], [['Dykkerstudent', 'De dypere områdene får du besøke når du har riktig utstyr og de nødvendige feltangrepene.']]] };
D.laven_dykker1 = { pre_battle: ['Vi har planlagt en tur i den grunne undervannssonen. Vis at laget ditt holder.'], win: ['Bra lag. Du holdt kontroll på ressursene hele veien.'], repeat: ['Alt er sjekket. Til og med den ene tingen vi pleier å glemme.'] };
D.laven_dykker2 = { pre_battle: ['Siste test før du får låne utstyr.'], win: ['Utstyret er ditt. Meld fra til dykkelederen før du drar til fjorden.'], repeat: ['Husk å puste.'] };
D.oya_placebo = { pre_battle: ['Anatomi er pensum. Lagoppstilling er hobby.'], win: ['Hobbyen trenger mer pensum.'], repeat: ['Alle tror vi bare leser. De har rett ganske ofte.'] };
D.oya_turnus = { pre_battle: ['Alle tror vi bare leser. De har rett ganske ofte.'], win: ['Kaffe, takk.'], repeat: ['Jeg har sovet fire timer. Det holder.'] };
D.ntnui_trener = { repeat: [['Idrettstrener', 'Laget ditt trenger trening. Og du trenger kanskje å gå en tur.']] };
D.ntnui1 = { pre_battle: ['Hu og hei! Postene venter.'], win: ['Jeg bommet på post 3.'], repeat: ['Neste løp er i morgen tidlig.'] };
D.ntnui2 = { pre_battle: ['Vi ror på Nidelva hver morgen klokka seks.'], win: ['Kald morgen i morgen.'], repeat: ['Ror du med?'] };
D.ntnui3 = { pre_battle: ['Jeg har gått en 7a. Skal vi se hvordan laget ditt takler litt motstand?'], win: ['Jeg falt.'], repeat: ['Noen som har sett krittposen min?'] };
D.ntnui4 = { pre_battle: ['Klar for idrettslagets siste test?'], win: ['Velkommen som æresmedlem! Her er litt påfyll.'], repeat: ['Bra økt. Husk restitusjon.'] };
D.samf1 = { pre_battle: ['Samfundet-cupen, runde 1!'], win: ['Videre til runde 2!'], repeat: ['Lykke til i finalen.'] };
D.samf2 = { pre_battle: ['Runde 2. Jeg vant i fjor.'], win: ['Ikke i år, altså.'], repeat: ['Neste år.'] };
D.samf3 = { pre_battle: ['Finalen! Ingen slår meg i Storsalen.'], win: ['Du vant Samfundet-cupen!'], repeat: ['Gratulerer igjen.'] };
D.uka = { pre_battle: ['UKA er i gang! Billettene går fort, og det gjør du også.'], win: ['Ta med deg denne til festen.'], repeat: ['Vi ses på konsert!'] };
D.dnv = { pre_battle: ['Har du dokumentert at laget oppfyller kravene? Da kan vi ta en verifikasjonskamp.'], win: ['Godkjent med anmerkninger. Kom på bedriftspresentasjon!'], repeat: ['Kontroll av antakelser er halve jobben.'] };
D.intern1 = { pre_battle: ['Sommerjobb i rederiet? Vis hva du kan.'], win: ['Du får jobben! Vi ses i juni.'], repeat: ['Husk vernesko.'] };
D.intern2 = { pre_battle: ['Internship i kraftselskapet krever stå-på-vilje.'], win: ['Velkommen om bord i sommer!'], repeat: ['Frekvensen er stabil. Det er du også.'] };
D.intern3 = { pre_battle: ['Case-intervju: Vis hvordan du løser et uventet problem. Klar for en kamp?'], win: ['Godt løst! Du får jobben.'], repeat: ['Vi har lagt 48 slides i innboksen din.'] };
D.dragvoll_retur1 = { pre_battle: ['Vi er tilbake! Liksom.'], win: ['Lederen kommer. En gang.'], repeat: ['Vi har satt ned en komité for å finne ut hva vi gjør videre.'] };
D.protest_debatt = { pre_battle: ['Ti minutter. Argumentene mine er klare.'], win: ['Greit, vi tar resten på torsdag.'], repeat: ['Torsdag. Ikke glem.'] };

// ===================== RAPIDO, Sit og system =====================
const RAPIDO_LINES = {
  hei: 'Velkommen til RAPIDO! Skal vi sette laget ditt tilbake i topp stand?',
  ferdig: 'HP og PP er fylt opp, og alle statusproblemer er fjernet. Lykke til videre.',
  fullt: 'Alt ser bra ut. Det er lov å gå videre uten service også.',
  respawn: 'Du er tilbake på RAPIDO. Laget er trygt. Prøv igjen når du er klar.',
  boks: 'Her kan du flytte monstre mellom aktivt lag og lagringsboksen.',
  sisteMon: 'Du trenger minst ett monster i aktivt lag.',
  variant: {
    mannhullet: 'Vi har sett verre skader etter et slepeforsøk.', hc: 'Nei, den repareres ikke med mer reagens.',
    smorekoppen: 'Alle boltene er der de skal. Tror vi. Ja, vi har sjekket.', omega: 'Ladet, kalibrert og klar.',
    berg: 'Selv et Berg-monster trenger vedlikehold.', aarhonen: 'Ingen synlige brudd. Godkjent for videre bruk.',
    nabla: 'Tilstanden er gjenopprettet. Vi trenger ikke en ny utledning.', abakus: 'Service fullført. Nei, vi slettet ikke dataene dine.',
    sluppen: 'Vi kan reparere laget. Eksamensnervene må du dessverre ta med deg.',
  },
};
const SIT_LINES = {
  hei: 'Velkommen! Mon-kapsler til høyre, kaffe til venstre.',
  forLite: 'Du har ikke nok penger. RAPIDO helbreder gratis.',
  nytt: 'Flere medaljer, større utvalg. Nye kapsler er kommet inn.',
  sluppen: 'Kaffe og energidrikk. Det har gått en del av det i dag.',
  middag: 'Middag på Sit. Nå kan laget ditt få litt ordentlig mat.',
};
const SYS = {
  wild: 'Et vilt Siving-Mon dukket opp: {mon}!', spotted: '{trainer} utfordrer deg til kamp!',
  superEff: 'Det var svært effektivt!', notEff: 'Det var ikke særlig effektivt.',
  caught: '{mon} ble registrert i Siving-dex!', broke: 'Kapselen åpnet seg. Monsteret brøt seg fri.',
  evolve: 'Vent litt. {mon} er i ferd med å utvikle seg!',
  noMedal: 'Du har ikke bestått prøven som kreves her.', noMon: 'Du trenger et kompatibelt monster i laget for å bruke {fieldMove}.',
  genericLoss: 'Godt forsøk. RAPIDO kan hjelpe deg med laget.', alreadyRewarded: 'Du har allerede fått belønningen. Godt jobbet!',
  field: { seile: '{mon} setter kursen over vannet.', etsing: '{mon} fjerner den markerte barrieren.', moment: '{mon} flytter blokka.', motorsag: '{mon} kapper treet.', lys: '{mon} lyser opp mørket.', induksjon: 'Panelet våkner til liv.', sprenge: 'En skjult passasje åpner seg.', konstruksjon: 'Gangveien er reparert.', gravitasjon: 'Plattformen endrer retning.', overstyring: 'Den digitale låsen åpnes.' },
};

// ===================== Postgame =====================
SCENES.post_master = [['Marinprofessoren', 'Du har vunnet ligaen. Jeg har en liten masteroppgave til deg.'], ['Professoren', 'Liten i faglig forstand. Omfanget tar vi i et eget møte.'], ['Professoren', 'Undersøk de sjeldne monstrene ved fjorden, i Berg og i Nabla. Vi trenger registrerte observasjoner.']];
const LEGEND_TEXT = {
  legend_hav: ['Sonaren viser en skapning større enn modellen vår. Mye større.', 'Vi må endre målestokken på rapporten.'],
  legend_berg: ['Det er en formasjon som ikke lå der på forrige kart.', 'Da har vi en levende geologisk observasjon.'],
  legend_nabla: ['Feltet er stabilt. Det er alt utenfor feltet vi ikke forstår.', 'Dette blir en artikkel. Kanskje flere.'],
  legend_drag: ['Det er en skapning som har blitt til av alle de ubesvarte spørsmålene i biblioteket.', 'Vi fikk i hvert fall svar på ett av dem.'],
  legend_nth: ['Du har vist kompetanse fra alle fagmiljøene. Nå kan du møte Titanens egen prøve.', 'Den anerkjenner laget ditt.'],
  legend_core: ['Den utviklet seg utenfor testmiljøet. Vi har endelig funnet en stabil kopi av signalet.', 'Nå dokumenterer vi det før neste oppdatering.'],
  post_retake: ['Du besto sist. Denne gangen har vi endret oppgavesettet.', 'Bestått igjen, med høyere vanskelighetsgrad.'],
  post_industry: ['Ingeniørfaget slutter ikke med eksamen. Nå skal du teste laget mot bransjene.', 'Du har gjort mer enn å skrive at du er god på samarbeid.'],
};
SCENES.post_alt = [['{rival}', 'Alle arter, åtte medaljer, Rektor og Sluppen. Hva har du igjen å gjøre?'], ['Professoren', 'Dokumentasjon.']];
