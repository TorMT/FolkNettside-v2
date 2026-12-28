// The text for the TEK3 and the DS4, from Apeks' manual AP5317 utg. 1 (read page by page, 28.12.2026).
// Page numbers are the manual's own. Only what differs from model to model is chosen with `tek`.
const K=page=>`[DSTEK] s. ${page}`;
const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});

export function tekText(model){
  const tek=model==="tek3",name=tek?"TEK3":"DS4";
  const clampTool=tek?"34 mm fastnøkkelen (høyst 11 mm tykk)":"C-nøkkelen";
  return {
    A1:step("Opplæring",`Ha gjennomført Apeks' service- og reparasjonskurs, eller gjør jobben sammen med en som har det. Manualen for ${name} sier at bare personer med fabrikkgodkjent opplæring skal gjøre den.`,
      "At den som skal godkjenne regulatoren etterpå er navngitt.","Å lære av video og teste på dykk.",`${K(4)}; oksygenrens i tillegg: [DAN].`),
    A2:step("Riktig manual og servicesett",`Les hele AP5317 utg. 1 før du åpner noe, og bruk originaldeler i servicesettet for 1. trinn (AP0241 i manualen).${tek?" Se om huset er venstre (AP5104) eller høyre (AP5105).":""} Bekreft settnummeret hos forhandler.`,
      "At modellen din faktisk står i manualen, og at det ikke finnes en nyere utgave.","Bruke tall fra DST-manualen fordi trinnene ligner.",`${K(4)}, s. 17–20.`),
    A3:step("Reint arbeidssted",`Dekk et eget bord med godt lys, fritt for olje, fett, støv og lo. Legg delene som skal brukes igjen for seg, og delene som skal kastes for seg.${tek?" Ett brett for hvert av de to trinnene, så deler ikke blandes.":""}`,
      "Rene hender og avfettet verktøy. Ømtålige tetningsflater ligger beskyttet.","Blande deler fra to regulatorer.",`${K(4)}; [EIGA] C3 og D2.`),
    A4:step("Verktøy","Samle alt før du åpner noe.",["Arbeidshåndtak (AT48): skrus i huset og holdes i skrustikke.",
      tek?"34 mm fastnøkkel (AT47): membranklemmen. C-nøkkel (AT30): endekappen.":"C-nøkkel (AT30): endekappe og membranklemme.",
      "Unbrako 5 mm (AT37): plugger. Unbrako 6 mm (AT38): balanseplugg, DIN-kobling og justeringsskrue.","11/16\" nøkkel (AT34): slanger.",
      "Momentnøkkel med 6 mm unbrako: balanseplugg og DIN-kobling.","O-ringverktøy (AT54), og mellomtrykksmanometer (AP0430).","Full flaske, 232 eller 300 bar.",
      ...tek?[]:["3/4\" ringnøkkel (AT33): bare for bøylekobling."]],"Skrujern, syl eller stålkrok under en O-ring.",K(13)),
    A5:step("Manometer for mellomtrykk","Bruk et mellomtrykksmanometer (0–20 bar, AP5317 utg. 1) på en MP-port. Har det ikke egen avlastningsventil, skal et innstilt 2. trinn stå på når du trykksetter.",
      "At det finnes en vei ut for trykket. Stiger nålen raskt over 11 bar (AP5317 utg. 1): steng kranen og tøm.","Trykksette med bare tette plugger og manometer uten avlastning.",K(10)),
    A6:step("Lys, lupe og bilder","Ha sterkt lys og lupe. Ta bilde før hvert steg og av hver del når den er ute, med retningen synlig.","Hvilken vei hver del lå.","Stole på hukommelsen.","Verkstedråd, uten kilde."),
    A7:step("Trykkløst utstyr","Steng kranen, tøm regulatoren til manometeret viser null, og ta den av flasken. Ta bort beskyttelseshetten.","Ingen lyd når du trykker på dusjen.","Løsne en slange eller plugg med trykk på.",`${K(5)}; [BRUK].`),
    ...tek?{A8:step("Venstre og høyre på dobbeltsett","TEK3 finnes som to speilvendte hus, ett for hver kran. Mange setter venstre hus på venstre kran og høyre hus på høyre kran, sett fra dykkeren, med slangene rett ned.",
      "Slangene går ned langs flaskene uten knekk, og ventilrattene er frie. Merk trinnene før du tar dem av.","Bytte om side når de settes på igjen, så slangene peker opp.",`${K(20)} (to hus). Plasseringen er vanlig praksis, ikke fra manualen.`,"Tegningen er skjematisk.")}:{},
    B1:step("Mellomtrykk","Sett manometer på en MP-port, ha et 2. trinn tilkoblet, åpne kranen sakte, trykk dusjen noen ganger og les av. Noter også flasketrykket.",
      "9–10 bar (AP5317 utg. 1). Utenfor betyr feil innstilling eller feil inne i trinnet.","Lese av før trinnet har fått arbeide.",`${K(10)}, s. 16.`),
    B2:step("Kryp","Trykk dusjen, slipp, og følg nålen.","Mer enn 0,25 bar stigning på 15 sekunder er for mye (AP5317 utg. 1). Stiger den raskt over 11 bar: steng og tøm.","Godta «bare litt» kryp.",`${K(10)}, s. 16.`),
    B4:step("Lekkasje i vann","Med trykk på, senk hele trinnet i ferskvann.","Jevn strøm av bobler er lekkasje, merk hvor. Innestengt luft som slipper ut teller ikke.","Senke en trykkløs regulator uten tett hette, så vann kommer inn.",K(11)),

    C1:step("Slanger og plugger av","Skru av slangene (mot klokka) og ta O-ringene ut i begge ender. Skru ut alle MP- og HP-plugger (18, 20) med 5 mm unbrako, ta av O-ringene, og fest arbeidshåndtaket i skrustikke.",
      "Krympingen under slangebeskytteren. Skadet betyr ny slange. Ikke rip O-ringsporene.","Spenne selve huset i skrustikka.",K(5)),
    C2:step("Balanseplugg, fjær og høytrykksventil","Skru ut balansepluggen (17) med 6 mm unbrako, mot klokka. Fjæra (13) og HP-ventilen (12) følger med. Trekk delene fra hverandre og ta av tre O-ringer: to utenpå pluggen, en inni enden.",
      "Spor i setet på ventilen. Riper inne i pluggen og i O-ringsporene.","Lirke ut O-ringer med stål.",K(6),"Pluggen sitter rett i huset. Det er ingen krone eller kronebolt."),
    C3:step("Endekappe og overføringsstykke",`Skru av endekappen (1) med C-nøkkelen, mot klokka, og ta ut overføringsstykket (4).${tek?" Miljømembranen (2) blir sittende i kappen til neste steg.":""}`,
      "Salt, vann eller belegg innenfor. Det betyr at miljøtetningen har lekket.","Bruke tang på kappen.",K(6)),
    C4:step(tek?"Støpt ring, membranklemme og fjær":"Membranklemme og fjær",
      `${tek?"Ta av den støpte ringen (34). ":""}Skru ut membranklemmen (7) med ${clampTool}, mot klokka. Justeringsskruen (5) og fjæra (6) følger med.${tek?" Ta miljømembranen (2) ut av kappen og legg den til side.":" Ta miljømembranen (2) og dekalen (3) ut av kappen."}`,
      `Rust eller groper på fjæra.${tek?" Miljømembranen skal være hel, den kan brukes igjen.":" Miljømembranen kastes."}`,tek?"C-nøkkel på klemmen. TEK3 har flater for 34 mm nøkkel.":"Rørtang på klemmen.",K(6)),
    C5:step("Fjærholder og membran","Ta ut fjærholderen (8). Lirk forsiktig ut membranen (9) med O-ringverktøy.","Anleggsflaten for membranen i huset: ingen hakk eller riper. Husk hvilken side av holderen som lå mot membranen (den flate).",
      "Metall mot anleggsflaten. Skade der kan ikke smøres bort.",K(7)),
    C6:step("Løftepinne","Ta ut løftepinnen (10).","Pinnen skal være rett og glatt. Kanten i huset som HP-ventilen stenger mot skal være hel.","Miste pinnen, eller pirke på kanten i huset.",K(7)),
    C7:step(tek?"DIN-kobling og filter":"DIN eller bøyle, og filter",
      `DIN: skru ut koblingen (32) med 6 mm unbrako. Ta rattet (31), det koniske filteret (30) og O-ringene (19, 26) av.${tek?"":" Bøyle: ta av beskyttelseshetten og bøyleskruen, skru ut koblingen (23) med 3/4\" nøkkel og skyv ut skivefilteret (24) med en trepinne."}`,
      "Farge og belegg på filteret: grønt eller rust tyder på vann eller rust fra flaska.","Stikke metall gjennom filteret for å få det ut.",K(7),"Vask delene før montering."),

    C8:step("Filter og DIN-kobling",`Ny O-ring (26) i fronten av koblingen og ny smurt O-ring (19) i den andre enden. Sett nytt filter (30) inn gjennom O-ringen. Tre koblingen gjennom rattet, hold huset med inntaket ned og skru inn for hånd. Stram til 20 Nm (AP5317 utg. 1) med momentnøkkel og 6 mm unbrako.${tek?"":" Bøyle: nytt skivefilter (24) og ny O-ring, se manualen."}`,
      "At O-ringen blir sittende når filteret og koblingen går inn.","Snu huset så O-ringen faller ut av stillingen.",`${K(8)}, s. 9, 16.`),
    C9:step("Løftepinne, membran, fjærholder, fjær og klemme",`Slipp løftepinnen (10) ned i midthullet. Press ny membran (9) på plass og kjenn rundt kanten med fingeren. Legg fjærholderen (8) med flat side ned midt på, og fjæra (6) oppå. Skru på klemmen (7) for hånd uten at fjæra flytter seg, og stram til metall mot metall med ${clampTool}.${tek?" Sett på den støpte ringen (34).":""}`,
      "Membranen ligger jevnt hele veien rundt.","Skjev fjær eller membran som klemmes. Fett på membranen.",K(9)),
    C10:step("Ventil, fjær og balanseplugg","Sett nye smurte O-ringer (15, 16) utenpå balansepluggen og (14) inni enden. Sett fjæra (13) på pluggen, og ny HP-ventil (12) forsiktig inn i huset så den glir på løftepinnen. Skru inn balansepluggen (17) og stram til 8 Nm (AP5317 utg. 1).",
      "O-ringene ligger i sporene og er ikke vridd.","Trekke til uten momentnøkkel.",`${K(9)}, s. 10, 16.`),
    C11:step("Blås rent og sett i pluggene","Bruk vernebriller og hørselsvern. Uten plugger, på full flaske, med portene vendt bort: åpne kranen sakte så rusk blåses ut. Steng. Sett nye smurte O-ringer på pluggene og skru dem i.",
      "Ingen i veien for luftstrålen.","Åpne kranen brått.",K(10)),
    C12:step("Still mellomtrykket","Sett manometer i en MP-port. Åpne kranen sakte. Steng og tøm før du vrir på justeringsskruen (5): inn øker, ut senker, 1/8 omdreining om gangen. Tøm flere ganger etter hver justering. Mål 9–10 bar (AP5317 utg. 1).",
      "Trykk dusjen 10–15 ganger: nålen skal stanse på samme sted. La trinnet stå noen minutter. Mer enn 0,25 bar kryp er lekkasje (AP5317 utg. 1).",
      "Vri på skruen med trykk på. Stiger det raskt over 11 bar (AP5317 utg. 1), er det HP-lekkasje: steng og tøm.",K(10),"Steng, tøm og sett på trykk igjen: mellomtrykket skal fortsatt være innenfor."),
    C13:step("Lukk det tørre kammeret",`Med trykk på: sett overføringsstykket (4) i, legg ${tek?"miljømembranen (2)":"ny miljømembran (2) og dekalen (3)"} i endekappen (1), skru på for hånd og stram med C-nøkkelen til metall mot metall. Mål mellomtrykket på nytt. Tøm, og sett på slangene: MP i MP-porter, HP i HP-porter.`,
      "Mellomtrykket er fortsatt innenfor, og membranen er ikke brettet.","Montere kappen før trykket er stilt.",K(11),"7/16\"-porten er høytrykk."),

    E1:step("Sorter","Kast delene som er merket med stjerne i sprengskissen. Skill metall fra gummi og plast.","Bare messing, forkrommet messing og rustfritt stål går i kjemisk bad.","Gummi, plast eller silikon i ultralyd eller syre.",`${K(14)}, s. ${tek?20:17}.`),
    E2:step("Grovvask","Vask i lunkent vann med litt oppvaskmiddel. Det løser fett på metall og kan brukes på plast og gummi.","Salt og fett er borte fra spor og gjenger.","Stålbørste.",K(14)),
    E3:step("Ultralyd eller syrebad","Ultralyd med et egnet middel, for eksempel Biox, i ca. 6 minutter, lenger ved behov. Manualen oppgir også hvit eddik som syrebad for messing og rustfritt stål.",
      "Belegget er borte og kromen hel.","Saltsyre. Den skader kromen og kan etterlate rester som skader O-ringer, også sterkt fortynnet.",K("14–15"),"Manualen oppgir ikke tid for eddikbadet. Ikke bruk tider fra andre manualer."),
    E4:step("Skyll og tørk","Skyll godt i lunkent ferskvann med en gang, og blås tørt med filtrert luft eller la lufttørke.","Ikke vann i blindhull og filtergjenger.","La rensemiddelet tørke inn. Blåse med verkstedluft med olje i.",`${K(15)}; [EIGA] 7.1.`),
    E12:step("O-ringer og fett","Bruk nye O-ringer fra servicesettet og Christo-Lube MCG-111 i en veldig tynn hinne. Stryk O-ringen mellom to fingre så det som synes blir borte. Ha egen ren boks til oksygen.",
      "Silikondeler (membraner, eksosventiler) har ikke fett.","Mye fett: det samler korn som skader O-ringen.",`${K(14)}, s. 15; [DGX].`),
    E14:step("Hva som ødelegger renheten","Vask på nytt hvis regulatoren har vært brukt med vanlig pusteluft, åpnet, fått feil fett eller du er i tvil.",
      "Apeks krever «hyperfiltrert» gass for 100 % (hydrokarboner under 0,1 mg/m³). Vanlig pusteluft holder ikke det.","Fylle med vanlig kompressorluft og så bruke rent oksygen.",`${K(15)}; [DAN].`),
    E15:step("Hva produsenten sier","Manualen sier at standard Apeks-regulator slik den leveres tåler gass med opptil 40 % oksygen, og opptil 100 % når den er riktig renset, smurt og montert med godkjent servicesett og bare får hyperfiltrert gass. Den ber deg sjekke reglene i ditt land.",
      "I Europa sier brukerhåndboken at over 21 % krever Nitrox/O2-utgaven (EN 144-3). Regn en standard DIN-regulator som en luftregulator til forhandler har bekreftet noe annet skriftlig.","Tro at oksygenvask gjør en luftregulator godkjent for oksygen.",`${K(15)}; [BRUK].`),
    E17:step("Ikke rent oksygen selv om den er vasket","La være hvis den ikke er merket og godkjent for det, hvis gassen ikke er hyperfiltrert, hvis den har vært brukt på luft siden rensen, hvis rensen ikke er loggført, eller hvis en kontroll feilet. Åpne alltid kranen sakte.",
      "Logg, merking og kobling stemmer.","Dele regulator mellom luft og dekogass.",`[BRUK]; ${K(15)}; [WIL]; [BSEE].`),

    F1:step("Mellomtrykk som står","Trykksett, trykk dusjen 10–15 ganger, les av og følg nålen.","9–10 bar, høyst 0,25 bar kryp på 15 sekunder (AP5317 utg. 1), med inntakstrykk 150–232 bar.","Godkjenne uten å sykle trinnet.",K(16)),
    F2:step("Bobletest","Dykk trinnet helt ned i ferskvann med trykk på.","Ingen jevn boblestrøm noe sted.",tek?"Overse bobler ved balansepluggen eller endekappen.":"Overse bobler ved balanseplugg, plugger eller endekappe.",K(11)),
    F6:step("Serviceskjema",`Fyll ut: eier, modell (${name}${tek?", venstre eller høyre":""}), serienummer, dato, tekniker, kontrollør, settnummer, flasketrykk, målingene før og etter, moment og manualutgave, bobletest, pusteprøve, oksygenrens og neste service.`,
      "Ingen tomme felt.","Muntlig overlevering.",`${K(4)}: kontroll hvert år, full service hvert annet år. [BRUK] sier service hvert år; følg den strengeste.`)
  };
}

export function tekFaults(){
  return [
    ["Mellomtrykket kryper","HP-ventil, justeringsskrue for langt inn, setekanten i huset, innvendig vegg i balansepluggen, O-ring i eller på pluggen","Tøm, åpne og se på delene. Skadet sete betyr nytt hus, skadet vegg ny plugg","[DSTEK] s. 12"],
    ["Luft ut eller bulende miljømembran","O-ringer på plugger, membran, anleggsflaten for membranen, O-ring i koblingen, løs klemme, O-ring på balansepluggen","Finn hvor det bobler, åpne, bytt. Skadet anleggsflate betyr nytt hus","[DSTEK] s. 12"],
    ["Lite luft","Kran ikke helt åpen, tett filter, for lavt mellomtrykk","Sjekk i den rekkefølgen","[DSTEK] s. 12"]
  ];
}
export const tekStop=()=>[
  "Riper eller hakk i setekanten eller anleggsflaten for membranen i huset. [DSTEK] s. 12.",
  "Sprekk i hus, skadde gjenger, dyp korrosjon eller flassende krom.",
  "En del sitter fast og krever makt eller slag.",
  "Kryp eller lekkasje som er der etter ny montering.",
  "Manglende manual, riktig sett, verktøy eller måleutstyr. [DSTEK] s. 4.",
  "Spor etter brann, sot eller misfarging i en regulator brukt med oksygen. Ingen kilde; bruk den ikke.",
  "Du er i tvil. Kontakt Apeks. [DSTEK] s. 4."
];
export const tekUnknown=model=>[
  "AP5317 utg. 1 er gammel. Det kan finnes en nyere utgave og endrede deler; spør forhandler.",
  "Tegningene i 3D er forenklet. Portenes plass og husets form er ikke i målestokk.",
  model==="tek3"?"Manualen sier ikke hvilket av de to husene som hører til hvilken kran.":"DS4 finnes også som Tungsten, med støpt ring, 34 mm nøkkel og miljømembran som ikke må byttes. Ett-ports huset er ikke tegnet.",
  "Oksygenvasken bygger på EIGA og CGA, ikke på Apeks. [CGA] er utgaven fra 1985."
];
