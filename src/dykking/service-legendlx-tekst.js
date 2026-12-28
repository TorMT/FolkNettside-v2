// The text of the Aqualung Legend LX (second stage), in own words from Aqua Lung America's technical
// maintenance manual for the Legend LX and LX Supreme second stage, rev. 7/2002. Page ranges are the
// manual's own.
export const SOURCES={
  LEG2:["Aqua Lung America, Legend LX og LX Supreme 2. trinn, technical maintenance manual, rev. 7/2002 (lagt ut av en tredjepart)","https://sagc-plongee.fr/wp-content/uploads/2014/08/legendsecond.pdf"]
};
const TAKE="[LEG2] s. 4–6.",PUT="[LEG2] s. 7–10.",TEST="[LEG2] s. 10–11, 16.";
const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});
const OPENING="LX: 2,0–3,5 mbar (0,8–1,4 tommer vannsøyle). LX Supreme: 2,7–4,2 mbar (1,1–1,7). Begge med 135 ±5 psi (9,3 ±0,3 bar) fra 1. trinn, etter Aqualung-manualen.";

export const TEXT={
  B3:step("Åpningsmotstand","Mål hvor stort sug som skal til før luften kommer, med en måler for åpningsmotstand.",
    OPENING,"Gjette med munnen og kalle det en måling.",TEST),
  F3:step("Åpningsmotstand og pust","Mål åpningsmotstanden. Pust så rolig og så dypt, og la den stå i vann ett minutt.",
    OPENING+" Ved 425 l/min høyst ca. 15 mbar (6 tommer). Ingen bobler på ett minutt.","Bare trykke på dusjen.",TEST),

  Virker:step("Slik virker et balansert 2. trinn","Luft fra 1. trinn går gjennom kronen og presser mot setet på ventilen. Når du puster inn, går membranen inn og trykker armen ned. Armen drar ventilen bort fra kronen, og luften strømmer ut. Slipper du, skyver fjæra ventilen tilbake.",
    "Kanalen gjennom ventilen: det samme trykket kommer inn i balansekammeret bak den. Da skyver det omtrent like mye begge veier, og fjæra kan være lett.",
    "Tro at fjæra alene holder mot mellomtrykket.","[LEG2] s. 17 (delene). Forklaringen av balanseringen er allment kjent teori.","Tegningen er skåret gjennom og bevegelsen er overdrevet."),
  Deler:step("Delene i Legend LX","Legg delene i den rekkefølgen de kommer ut. Setet og O-ringene byttes. Resten vaskes, kontrolleres og brukes igjen.",
    "Settet 900012 ligger klart, en ny del for hver som kastes.","Blande gamle og nye O-ringer.","[LEG2] s. 4–10, 17.","LX Supreme har en leppeskjerm ved munnstykket. Nyere Legend og Leg3nd er annerledes."),

  D1:step("Slangen av","Hold imot på låsemutteren med en 11/16\"-nøkkel, og skru slangekoblingen av mot klokka. Ta O-ringene (38, 42) av slangen.",
    "Krympingen i begge ender, under beskytterne.","Vri huset i stedet for å holde imot.",TAKE),
  D2:step("Ringene og dusjdekselet","Skru av låseringen (1) for hånd. Løft av mellomringen (2) og det myke dusjdekselet (4).",
    "Rifter i gummien.","Bruke tang på ringen.",TAKE),
  D3:step("Membranringen og membranen","Skru ut membranringen (5) med verktøyet 129001. Løft ut den hvite trykkskiven (6) og membranen (7).",
    "Membranen: hull, rifter og stiv gummi.","Lirke under membranen med metall.",TAKE),
  D4:step("Låsemutter og varmeveksler","Skru av låsemutteren (15) med 11/16\"-nøkkelen, mot klokka, og ta av varmeveksleren (16).",
    "Gjengen på røret.","Ta med tang på ribbene.",TAKE),
  D5:step("Ventilrøret ut","Skru justerrattet mot klokka til stopp. Trykk armen inn mot røret og dra det ut av huset.",
    "O-ringen (17) kan bli sittende igjen: finn den.","Dra hardt mens armen står opp. Da bøyes den.",TAKE),
  D6:step("Venturispaken","Ta ut venturispaken (19) og O-ringen (18).",
    "Hvilken vei spaken sto.","Miste O-ringen inni huset.",TAKE),
  D7:step("Fjærpinnen","Skru justerrattet ÉN omdreining med klokka, så pinnen (24) faller ut. Sitter den fast, skyv den med en tynn pinne.",
    "Pinnen er liten. Legg den i eget rom.","Slå pinnen ut med makt.",TAKE),
  D8:step("Justerrattet","Skru av rattet, mot klokka. Justerpinnen (31) inni faller ut: ta imot den.",
    "Justerpinnen er ikke mistet.","Skru av rattet over gulvet.",TAKE),
  D9:step("O-ring, plugg og hylse","Ta av O-ringen (32). Ta ut pluggen (37) med verktøyet manualen viser, og dra av den myke hylsen (34).",
    "Gjengene i pluggen.","Bryte ut pluggen.",TAKE,"Tegningen viser et flatt verktøy i pluggen."),
  D10:step("Justerskruen","Skru ut justerskruen (36) med 4 mm unbrako, og ta av O-ringen (35).",
    "Hakket i skruen er helt.","Bruke en for liten unbrako.",TAKE),
  D11:step("O-ringen på røret","Ta av O-ringen (22).","Sporet er uten riper.","Rive den av med stål.",TAKE),
  D12:step("Ventilen ut","Skyv ventilen ut med en trepinne fra gjengesiden. Trekk delene fra hverandre: ventil, fjær og balansekammer.",
    "Boringen i kammeret er uten riper. Fjæra uten rust.","Metallpinne gjennom røret.",TAKE,"Manualen sier gjengesiden. Tegningen viser pinnen gjennom kronen, fra slangegjengen."),
  D13:step("Sete og O-ring","Plukk av setet (26) og O-ringen (28) med neglen.",
    "Dybden på sporet i setet.","Nål eller stålkrok i setet.",TAKE),
  D14:step("Kronen","Skru kronen 6–7 omdreininger mot klokka med en middels flat skrutrekker. Trekk den ut med verktøy 109436, og ta av O-ringen (20).",
    "Den skarpe kanten mot setet er hel og rund.","Berøre kanten med metall.",TAKE),
  D15:step("Eksosdekselet","Legg i varmt vann, ca. 52 °C (125 °F), i 2–3 minutter. Dra så av eksosdekselet etter én vinge. Ta ut eksosventilen bare hvis den er slitt.",
    "Eksosventilen ligger tett og er myk.","Dra av dekselet kaldt.",TAKE),
  D16:step("Munnstykket","Åpne kammen på klemmen (10) og ta av munnstykket.",
    "Bitt og rifter.","Skarpt verktøy mot gummien.",TAKE,"LX Supreme har en leppeskjerm som tas av her."),

  D17:step("Eksosventil og deksel","Er ventilen tatt ut: trekk en ny på plass og klipp stilken til ca. 5 mm. Sett på eksosdekselet varmt.",
    "Ventilen ligger flatt hele veien rundt.","Stilken ikke trukket helt gjennom.",PUT),
  D18:step("Nytt sete og ny O-ring","Sett ny O-ring (28) på ventilen og et nytt sete i enden.",
    "Setet ligger helt inne og rett.","Fett eller skitne fingre på setets flate.",PUT),
  D19:step("Fjær og balansekammer","Legg fjæra på balansekammeret og tre stilken på ventilen gjennom.",
    "Fjæra står rett.","Klemme O-ringen skjevt inn.",PUT),
  D20:step("Armen på røret","Sett armen på ventilrøret, eller kontroller den hvis den sitter.","Armen er hel og rett, mot membranen.","Bøye armen for å justere høyden.",PUT),
  D21:step("Ventilen inn i røret","Hold armen opp. Skyv ventilen inn med føttene bort fra armen.",
    "Armen griper og følger ventilen.","Vri ventilen på vei inn.",PUT),
  D22:step("O-ringene på rattenden","Sett ny O-ring (22) på røret og ny O-ring (32) på rattet.","Ikke vridd.","Bruke de gamle.",PUT),
  D23:step("Justerskruen","Sett ny O-ring (35) på skruen. Skru den inn til den stopper, og så ut: LX 2 hele omdreininger, LX Supreme 1 1/4, mot klokka.",
    "Riktig antall for din utgave.","Bruke tallet for den andre utgaven.",PUT),
  D24:step("Hylse og plugg","Sett på hylsen. Skru i pluggen: vri den først mot klokka til gjengen finner seg.",
    "Pluggen går lett i gjengen.","Skru pluggen skjevt.",PUT),
  D25:step("Rattet og pinnen","Legg justerpinnen i rattet. Skru rattet inn til pinnehullene står overens, sett i fjærpinnen jevnt, og skru rattet litt ut så den holdes.",
    "Pinnen kan ikke falle ut.","Glemme justerpinnen eller fjærpinnen.",PUT),
  D26:step("Venturispaken i huset","Sett ny O-ring (18) på venturispaken og sett den i huset med spaken opp.","Spaken går lett.","Vri O-ringen på vei inn.",PUT),
  D27:step("Røret gjennom spaken","Trykk armen ned og skyv ventilrøret inn. Flatene og føttene skal stå i sporene.",
    "Armen står midt under membranen.","Skyve med makt når flatene står skjevt.",PUT),
  D28:step("Varmeveksler og låsemutter","Sett ny O-ring (17) på røret og varmeveksleren på med den store enden først. Skru på låsemutteren og trekk til 45 ±2 in-lb (ca. 5,1 Nm).",
    "O-ringen er ikke klemt ut.","Sette varmeveksleren feil vei.",PUT),
  D29:step("Kronen inn","Sett ny O-ring (20) på kronen og trykk den inn i røret fra slangesiden.","Sporet i kronen vender ut.","Slå kronen inn.",PUT),
  D30:step("Armhøyden uten trykk","Skru kronen inn, med klokka, til armen ligger ca. 4 mm under kanten på huset. Skru så ut, mot klokka, til den er i flukt.",
    "Armen i flukt med kanten.","Lese høyden på skrå.",PUT),
  D31:step("O-ringer på slangen","Sett nye O-ringer på slangen.","Riktig størrelse fra settet, ikke vridd.","Bruke de gamle.",PUT),
  D32:step("Setet settes under trykk","Sett justeringsverktøyet 100190 mellom slangen og 2. trinnet. Manualen prøver med 135 ±5 psi (9,3 ±0,3 bar) fra 1. trinn. Skru kronen inn til armen synker ca. 6 mm, og så ut til den er i flukt igjen.",
    "1. trinnet holder: kryp høyst 5 psi (ca. 0,3 bar) på 5–15 sekunder.","Sette trykk på med et 1. trinn som kryper.",PUT),
  D33:step("Membran og trykkskive","Steng og tøm. Legg membranen flatt i huset og den hvite skiven flatt oppå.","Ingen fold.","Fett på membranen.",PUT),
  D34:step("Membranringen","Skru inn membranringen med den flate siden mot membranen, for hånd. Stram så ca. 1/4 omdreining med verktøyet. Dra lett i membrankanten.",
    "Membranen sitter fast i kanten.","Stramme til membranen vrir seg.",PUT),
  D35:step("Dusjdeksel og ringer","Legg på dusjdekselet og mellomringen, og skru på låseringen.","Dekselet ligger jevnt hele veien.","Skru ringen skjevt.",PUT),
  D36:step("Prøv venturien","Sett spaken på + og trykk dusjen: luften skal strømme fritt. Sett den på -: den skal stoppe med en gang. Gjør den ikke det, skru kronen 1/8 omdreining med klokka.",
    "Stopper straks på -.","Godta en regulator som fortsetter å blåse.",PUT),
  D37:step("Verktøyet ut","Steng kranen og tøm med dusjen. Trekk hjulet på justeringsverktøyet tilbake før du skrur det av.",
    "Kronen har ikke flyttet seg.","Skru av verktøyet med bladet i sporet.",PUT),
  D38:step("Slangen på","Skru slangen på og trekk til 40 ±2 in-lb (ca. 4,5 Nm) mens du holder imot på låsemutteren.","Ingen bobler fra koblingen.","Stramme uten å holde imot.",PUT),
  D39:step("Munnstykke og klemme","Sett på munnstykket og lukk kammen på klemmen.","Munnstykket kan ikke dras av.","Kammen stående ut mot kinnet.",PUT)
};

export const TOOLS=["Ringverktøy 129001 til membranringen.","To nøkler 11/16\": slange og låsemutter.","Unbrako 4 mm til justerskruen.","Middels flat skrutrekker til kronen.",
  "Verktøy 109436 til å trekke ut kronen.","Justeringsverktøy 100190 (mellom slange og 2. trinn).","Momentnøkkel.","Måler for åpningsmotstand.","Trepinne og en tynn pinne.","Christo-Lube MCG-111."];
export const KIT="For Legend LX og LX Supreme er det servicesettet 900012.";
export const FAULTS=[
  ["Susing eller fri strøm fra 2. trinn","Mellomtrykk, sete (26), for høy arm (kronen 21), bøyd arm (25), fjær (29)","Mål mellomtrykket først, så sete, krone og arm","[LEG2] s. 12"],
  ["Tung pust","Lavt mellomtrykk, for lav arm, tett slange (40), bøyd arm","Mål trykket, se på slangen, still armen","[LEG2] s. 12"],
  ["Vann i pusten","Munnstykke (12), membran (7), eksosventil (13) eller flaten under den, O-ringene i inntak og rør","Sugeprøve, så demonter","[LEG2] s. 12"]
];
export const STOP=[
  "Hakk i kanten på kronen, og du har ingen ny. [LEG2] s. 12.",
  "Armen er bøyd og du har ingen ny. [LEG2] s. 12.",
  "Du mangler verktøyet 129001, justeringsverktøyet eller en momentnøkkel. [LEG2] s. 4–10."
];
export const UNKNOWN=[
  "Manualen er den amerikanske utgaven, rev. 7/2002, lagt ut av en tredjepart. Momentene er oppgitt i in-lb og trykk i psi; Nm og bar er regnet om. Senere Legend og Leg3nd er annerledes.",
  "For luftmengden med dusjknappen sier teksten og tabellen i manualen ulike tall. Tallet er derfor ikke tatt med.",
  "Manualen oppgir ikke en vaskeoppskrift eller en oksygengrense i det som er lest.",
  "Tegningene i 3D er egne og forenklet. Ringene, klemmen og verktøyene ser annerledes ut i virkeligheten."
];
export const PARTS={
  title:"Deler i Legend LX: hva som byttes",
  intro:"Settet 900012 har delene som er merket i sprengskissen (s. 17), og stegene setter inn nye O-ringer i tillegg.",
  lists:[["byttes","Byttes hver service",["Sete (26)","O-ring på ventilrøret (17, 22)","O-ring på venturispaken (18)","O-ring på kronen (20)","O-ring på ventilen (28)","O-ringer på rattet og skruen (32, 35)","O-ringene på slangen (38, 42)"]],
    ["beholdes","Beholdes når kontrollen er god",["Låsering (1), mellomring (2) og dusjdeksel (4)","Membranring (5), trykkskive (6) og membran (7)","Hus (9), klemme (10) og munnstykke (12)","Eksosventil (13) og eksosdeksel (14)","Låsemutter (15) og varmeveksler (16)","Venturispak (19), krone (21) og ventilrør (23)","Fjærpinne (24) og arm (25)","Ventil (27), fjær (29) og balansekammer (30)","Justerpinne (31), ratt (33), hylse (34), skrue (36) og plugg (37)"]]],
  note:"Eksosventilen byttes bare når den er slitt. Membranen skiftes når den har skader."
};
