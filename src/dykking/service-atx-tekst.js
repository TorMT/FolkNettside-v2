// The text of the Apeks ATX200 / ATX50 (second stage), in own words from the Aqua Lung America service
// manual "ATX200 & ATX50 second stage", US edition 2002. Page ranges are the manual's own.
export const SOURCES={
  ATX:["Aqua Lung America, Apeks ATX200 & ATX50 Second Stage, service manual, 2002 (lagt ut av en tredjepart)","https://delfiroda.wordpress.com/wp-content/uploads/2014/04/atx200-2nd-stage.pdf"]
};
const TAKE="[ATX] s. 4–6.",PUT="[ATX] s. 7–10.",SET="[ATX] s. 9–10.";
const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});

export const TEXT={
  B3:step("Åpningsmotstand","Mål hvor stort sug som skal til før luften kommer, med en måler for åpningsmotstand.",
    "2,0–3,5 mbar (0,8–1,4 tommer vannsøyle) med ca. 207 bar (3000 psi) i flasken, ATX-manualen.","Gjette med munnen og kalle det en måling.","[ATX] s. 10, 15."),
  F3:step("Åpningsmotstand og pust","Mål åpningsmotstanden. Pust så rolig og så dypt, og la den stå i vann ett minutt.",
    "2,0–3,5 mbar (ATX-manualen), ingen flagring, ingen bobler på ett minutt.","Bare trykke på dusjen.","[ATX] s. 10, 15."),

  Virker:step("Slik virker et balansert 2. trinn","Luft fra 1. trinn går gjennom kronen og presser mot gummisetet på ventilen. Når du puster inn, går membranen inn og trykker armen ned. Armen drar ventilen bort fra kronen, og luften strømmer ut. Slipper du, skyver fjæra ventilen tilbake.",
    "Kanalen gjennom ventilen: det samme trykket kommer inn i balansekammeret bak den. Da skyver det omtrent like mye begge veier, og fjæra kan være lett.",
    "Tro at fjæra alene holder mot mellomtrykket.","[ATX] s. 16 (delene). Forklaringen av balanseringen er allment kjent teori.","Tegningen er skåret gjennom og bevegelsen er overdrevet."),
  Deler:step("Delene i ATX200 og ATX50","Legg delene i den rekkefølgen de kommer ut. Gummisetet og O-ringene byttes. Resten vaskes, kontrolleres og brukes igjen.",
    "Settet AP0219/AA ligger klart, en ny del for hver som kastes.","Blande gamle og nye O-ringer.","[ATX] s. 4–10, 16.","Deflektoren blir stående i huset. Stegene tar den ikke ut."),

  D1:step("Slangen av","Hold imot på varmeveksleren med en 11/16\"-nøkkel, og skru slangekoblingen av med en annen, mot klokka. Ta O-ringene av slangen.",
    "Krympingen i begge ender, under beskytterne. Sprekk, rust eller bule betyr ny slange.","Vri huset i stedet for å holde imot.",TAKE),
  D2:step("Frontdekselet","Skru av frontdekselet med verktøyet AT31, der den ene tappen er tatt ut. Mot klokka.",
    "Gjengene i dekselet og på huset.","Bruke tang på dekselet.",TAKE,"Tegningen viser dekselverktøyet forenklet."),
  D3:step("Dusjknapp og fjær","Klem sammen de to tappene på dusjknappen, og ta ut knappen og fjæra.",
    "Begge tappene er hele.","Bryte knappen ut uten å klemme tappene.",TAKE),
  D4:step("Membrandeksel og membran","Løft ut membrandekselet og membranen.",
    "Membranen: hull, rifter, stiv eller klebrig gummi.","Lirke under membranen med metall.",TAKE),
  D5:step("Varmeveksleren","Skru av varmeveksleren med 11/16\"-nøkkelen, mot klokka.",
    "Gjengen på røret og O-ringen (12) under.","Ta med tang på ribbene.",TAKE),
  D6:step("Ventilrøret ut","Skru justerrattet helt ut, mot klokka. Trykk armen ned og dra hele ventilrøret ut av huset, mot rattsiden.",
    "Armen går klar av huset. O-ringen (12) kan bli sittende igjen: finn den.","Dra hardt mens armen står opp. Da bøyes den.",TAKE),
  D7:step("Venturispaken","Ta venturispaken med O-ringen (13) ut av huset.",
    "Hvilken vei spaken sto.","Miste O-ringen inni huset.",TAKE),
  D8:step("Fjærpinnen","Skru justerrattet én omdreining INN, så fjærpinnen går løs og faller ut. Sitter den fast, skyv den med en tynn pinne og ta den med en tang.",
    "Pinnen er liten. Legg den i eget rom.","Slå pinnen ut med makt.",TAKE),
  D9:step("Justerrattet","Skru rattet av røret, mot klokka. Fjærjusteringen følger med.",
    "O-ringen (19) på rattet.","Vri i røret med tang.",TAKE),
  D10:step("Fjærjusteringen","Skru fjærjusteringen ut av rattet med verktøyet AT45. Ta O-ringene 19, 16 og 17 av, og O-ringen (12) av røret.",
    "Hakket i hodet er helt.","Bruke et skrujern som ikke passer i hakket.",TAKE),
  D11:step("Ventilen ut","Skyv ventilen ut med en trepinne fra gjengesiden. Trekk delene fra hverandre: ventil, fjær og motvektssylinder.",
    "Boringen i motvektssylinderen er uten riper. Fjæra uten rust.","Metallpinne gjennom røret.",TAKE,"Manualen sier gjengesiden. Tegningen viser pinnen gjennom kronen, fra slangegjengen."),
  D12:step("Gummisete og O-ring","Plukk av gummisetet og O-ringen (22) med neglen.",
    "Dybden på sporet i setet.","Nål eller stålkrok i setet.",TAKE),
  D13:step("Kronen","Skru kronen 6–7 omdreininger mot klokka med en middels flat skrutrekker. Trekk den ut med verktøy 109436, og ta av O-ringen (26).",
    "Den skarpe kanten mot setet er hel og rund.","Berøre kanten med metall eller legge kronen så den slår mot andre deler.",TAKE),
  D14:step("Eksos og munnstykke","Klipp klemmen til munnstykket og ta av munnstykket. Ta av eksosdekselet. Eksosventilen tas ut bare hvis den er slitt.",
    "Eksosventilen ligger tett hele veien og er myk.","Dra i en hel ventil for å se på den.",TAKE),

  D15:step("Eksosventil og deksel","Er ventilen tatt ut: trekk en ny på plass og klipp stilken til ca. 5 mm. Trykk eksosdekselet på til det sitter.",
    "Ventilen ligger flatt hele veien rundt.","Stilken ikke trukket helt gjennom.",PUT),
  D16:step("O-ring på røret","Sett en ny O-ring (12) på ventilrøret.","O-ringen ligger i sporet, ikke vridd.","Bruke den gamle om igjen.",PUT),
  D17:step("Nytt sete og ny O-ring","Sett ny O-ring (22) på ventilen og et nytt gummisete i enden.",
    "Setet ligger helt inne og rett.","Fett eller skitne fingre på setets flate.",PUT),
  D18:step("Fjær og motvektssylinder","Legg fjæra på motvektssylinderen og tre stilken på ventilen gjennom.",
    "Fjæra står rett, og ventilen går lett i sylinderen.","Klemme O-ringen skjevt inn.",PUT),
  D19:step("Armen på røret","Armen skal sitte på motsatt side av hullene til pinnen.",
    "Armen peker mot membranen, hullene bort fra den.","Sette armen på samme side som pinnehullene.",PUT,"Manualen viser armen montert før ventilen. Er den ikke tatt av, kontrolleres den her."),
  D20:step("Ventilen inn i røret","Hold armen opp. Skyv ventilen inn med føttene ned, til den er helt hjemme.",
    "Armen griper føttene og følger ventilen.","Vri ventilen på vei inn.",PUT),
  D21:step("Fjærjusteringen i rattet","Sett nye O-ringer 19, 16 og 17. Skru fjærjusteringen inn til den er i flukt, og så én omdreining til.",
    "Hodet i flukt, deretter én omdreining.","Skru den i bunn.",PUT),
  D22:step("Rattet og pinnen","Skru rattet inn til pinnehullene er frie. Sett i pinnen så den ligger jevnt, og skru rattet ut igjen til det holder pinnen.",
    "Pinnen kan ikke falle ut.","Glemme pinnen. Da kan rattet skrus av.",PUT),
  D23:step("Venturispaken i huset","Sett ny O-ring (13) på venturispaken og sett den i huset.",
    "Spaken går lett.","Vri O-ringen på vei inn.",PUT),
  D24:step("Røret gjennom spaken","Trykk armen ned og skyv ventilrøret inn gjennom venturispaken. Flatene og tappene skal stå overens.",
    "Armen står midt under membranen.","Skyve med makt når flatene står skjevt.",PUT),
  D25:step("O-ring og varmeveksler","Sett ny O-ring (12) på røret, og skru varmeveksleren på for hånd. Trekk til 45 ±2 in-lb (ca. 5,1 Nm).",
    "O-ringen er ikke klemt ut.","Trekke til på følelsen.",PUT),
  D26:step("Kronen inn","Sett ny O-ring (26) på kronen og trykk den inn i røret fra slangesiden.",
    "Sporet i kronen vender ut, så skrutrekkeren når det.","Slå kronen inn.",PUT),
  D27:step("Armhøyden uten trykk","Skru kronen inn, med klokka, til armen har sunket ca. 4 mm under kanten på huset. Skru så ut til armen er i flukt med kanten.",
    "Armen i flukt med kanten.","Lese høyden på skrå.",PUT+" Steg 15, s. 9."),
  D28:step("O-ringer på slangen","Sett nye O-ringer på slangen.","Riktig størrelse fra settet, ikke vridd.","Bruke de gamle.",PUT),
  D29:step("Setet settes under trykk","Sett justeringsverktøyet 100190 mellom slangen og 2. trinnet. Manualen prøver med 135 ±5 psi (9,3 ±0,3 bar) fra 1. trinn. Skru kronen inn til armen synker ca. 6 mm, så setet setter seg. Skru så ut til armen er i flukt igjen.",
    "1. trinnet holder: kryp høyst 5 psi (ca. 0,3 bar) på 5–15 sekunder. Ingen susing.","Sette trykk på med et 1. trinn som kryper.",SET+" Steg 17, s. 9."),
  D30:step("Membran og membrandeksel","Steng og tøm. Legg membranen flatt i huset, og membrandekselet oppå.",
    "Ingen fold i membranen.","Fett på membranen.",PUT),
  D31:step("Dusjknapp og fjær","Sett fjæra og dusjknappen i frontdekselet til tappene griper.",
    "Knappen går lett og fjærer tilbake.","Knekke en tapp.",PUT),
  D32:step("Frontdekselet på","Skru frontdekselet på til stopp. Kommer det luft, skru kronen så armen går ned.",
    "Ingen susing med trykk på.","Skru dekselet skjevt.",PUT),
  D33:step("Vandringen i dusjknappen","Trykk rolig på dusjknappen og se hvor langt den går før luften kommer.",
    "Høyst 2 mm.","Godta en lang og slapp vandring.","[ATX] s. 10, steg 21."),
  D34:step("Slangen på","Ta av justeringsverktøyet og skru slangen på. Trekk til 40 ±2 in-lb (ca. 4,5 Nm) mens du holder imot på varmeveksleren.",
    "Ingen bobler fra koblingen.","Stramme uten å holde imot.",PUT),
  D35:step("Munnstykke og klemme","Sett på munnstykket og en ny klemme.","Munnstykket kan ikke dras av.","Skarp klemmeende mot leppen.",PUT)
};

export const TOOLS=["Dekselverktøy AT31 med én tapp tatt ut.","To nøkler 11/16\": slange og varmeveksler.","Verktøy til fjærjusteringen (AT45).","Middels flat skrutrekker til kronen.",
  "Verktøy 109436 til å trekke ut kronen.","Justeringsverktøy 100190 (mellom slange og 2. trinn).","Momentnøkkel.","Måler for åpningsmotstand.","Trepinne og en tynn pinne.","Christo-Lube MCG-111."];
export const KIT="For ATX200 og ATX50 er det servicesettet AP0219/AA.";
export const FAULTS=[
  ["Susing eller fri strøm fra 2. trinn","Mellomtrykk, gummisete, for høy arm (kronen), bøyd arm, kant på kronen, fjær","Mål mellomtrykket først, så sete, krone og arm","[ATX] s. 11"],
  ["Tung pust","Lavt mellomtrykk, for lav arm, tett slange, bøyd arm","Mål trykket, se på slangen, still armen","[ATX] s. 11"],
  ["Vann i pusten","Munnstykke, membran eller membran som ligger feil, eksosventil eller flaten under den, O-ring på venturispak, O-ring på inntak og rør","Sugeprøve, så demonter","[ATX] s. 11"]
];
export const STOP=[
  "Kant eller hakk i kronen, og du har ingen ny. [ATX] s. 11.",
  "Armen er bøyd og du har ingen ny. [ATX] s. 11.",
  "Du mangler AT31, AT45 eller justeringsverktøyet, eller en momentnøkkel. [ATX] s. 4–10."
];
export const UNKNOWN=[
  "Manualen som er lest, er den amerikanske utgaven fra 2002, lagt ut av en tredjepart. Momentene er oppgitt i in-lb og trykk i psi, og tallene i Nm og bar er regnet om.",
  "Stegene for ATX tar ikke ut deflektoren.",
  "Manualen oppgir ingen oksygengrense i det som er lest.",
  "Tegningene i 3D er egne og forenklet. Verktøyene ser annerledes ut i virkeligheten."
];
export const PARTS={
  title:"Deler i ATX200 og ATX50: hva som byttes",
  intro:"Stegene i manualen (s. 4–10) setter inn nye deler av disse. Servicesettet er AP0219/AA. Delene ligger på sprengskissen s. 16.",
  lists:[["byttes","Byttes hver service",["Gummisete (24)","O-ring på ventilrøret, to stk. (12)","O-ring på venturispaken (13)","O-ringer på fjærjusteringen (16, 17)","O-ring på rattet (19)","O-ring på ventilen (22)","O-ring på kronen (26)","O-ringene på slangen"]],
    ["beholdes","Beholdes når kontrollen er god",["Dusjknapp (2) og fjær (3)","Frontdeksel (4) og membrandeksel (5)","Membran (6)","Deflektor (10)","Varmeveksler (11)","Venturispak (14)","Fjærjustering (15) og justerratt (18)","Motvektssylinder (20) og fjær (21)","Ventil (23) og ventilrør (25)","Krone (27), arm (28) og fjærpinne (29)","Eksosventil (30) og eksosdeksel (31)","Munnstykke"]]],
  note:"Eksosventilen byttes bare når den er slitt. Membranen skiftes når den har skader."
};
