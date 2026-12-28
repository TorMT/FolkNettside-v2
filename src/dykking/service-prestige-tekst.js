// The text of the Mares Prestige second stage, in own words from Mares Lab's service manual (2018,
// revised 2020). Page ranges are the manual's own S pages. Only what the manual says is given as
// numbers; where it says nothing, or says two things, the page says so.
export const SOURCES={
  PRE:["Mares Lab, Prestige, service manual 2018, rev. 2020 (lagt ut av en tredjepart)","https://lowwall.eu5.org/2-prestige_2020.pdf"]
};
const TAKE="[PRE] s. S2–S4.",PUT="[PRE] s. S6–S11.",SET="[PRE] s. S12–S13.";
const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});
const EFFORT="2,8–3,5 cm vannsøyle (1,1–1,4 tommer). Brukt som reserve (octopus): 3–3,8 cm";
const PRESSURE="9,8–10,2 bar (142–148 psi), med kaldtvannssettet 8,7–9,4 bar";
const OTHERS="Tallene gjelder Prestige. Rover er bygget likt, men har sin egen manual.";

export const TEXT={
  B3:step("Åpningsmotstand","Mål hvor stort sug som skal til før luften kommer. Les av i det øyeblikket mellomtrykket begynner å falle.",
    `${EFFORT} (manualen for Prestige).`,"Gjette med munnen og kalle det en måling.",SET,OTHERS),
  F3:step("Åpningsmotstand og pust","Mål åpningsmotstanden slik som før, og pust så rolig og så dypt.",
    `${EFFORT}. Jevn luft, ingen susing, og dusjen stopper når du slipper.`,"Bare trykke på dusjen.",SET),

  Virker:step("Slik virker et ubalansert 2. trinn","Fjæra skyver ventilkoppen mot slangesiden, så gummiputa tetter mot setet. Mellomtrykket fra slangen skyver den andre veien og prøver å åpne. Fjæra er litt sterkere, så ventilen er lukket. Når du puster inn, går membranen inn og trykker armen ned. Armen drar stammen bort fra setet, og avstandsringen leder luften mot munnstykket.",
    "Fjæra lukker. Lufttrykket åpner. Armen trenger bare å dra den lille forskjellen.",
    "Tro at den virker som et balansert trinn. Her er det ikke noe kammer bak ventilen, så mellomtrykket virker rett inn i hvor tungt den puster.",
    "[PRE] s. S5 (delene). Forklaringen av virkemåten er allment kjent teori.",
    "Ingen justerratt for dykkeren. Tegningen er skåret gjennom og bevegelsen er overdrevet."),

  Deler:step("Delene i Prestige","Legg delene i den rekkefølgen de kommer ut. De røde byttes: de er merket i manualen og følger med settet. Setet er ikke blant dem.",
    "Alle delene ligger der, og de små ligger i egne rom.","Blande gamle og nye O-ringer.","[PRE] s. S5."),

  D1:step("Slangen fra 1. trinn","Skru slangen ut av 1. trinn med 14 mm nøkkel, mot klokka.",
    "Gjengene og O-ringen er hele.","Vri i selve slangen.",TAKE),
  D2:step("Strips og munnstykke","Klipp stripsen og ta av munnstykket.","Munnstykket: bitt og rifter. Stripsen kastes.","Skjære i gummien når stripsen klippes.",TAKE),
  D3:step("Luken under","Skyv ut pinnen (174) og ta av inspeksjonsluken (41).","Pinnen er rett, og luken er hel.","Bruke makt på plastluken.",TAKE),
  D4:step("Slangebeskytteren","Skyv beskytteren bakover på slangen.","Beskytteren er uten sprekker.","Trekke i slangen.",TAKE),
  D5:step("Slangen av","Hold koblingen med én 17 mm fastnøkkel og skru slangen av med en annen, mot klokka. Ta O-ringene 2025 og 106.",
    "Gjengene og sporene til O-ringene er hele.","Bruke bare én nøkkel, så koblingen vrir seg i huset.",TAKE),
  D6:step("Dekselet over pinnen","Ta av det lille dekselet (63) foran på regulatoren.","Det kastes og byttes.","Ripe opp frontringen under.",TAKE),
  D7:step("Frontringen","Skru av den gjengede ringen (101) med knappen (103) med nøkkel B-44, mot klokka.",
    "Gjengene i huset og på ringen er hele.","Vri med tang rundt plasten.",TAKE),
  D8:step("Membranen","Løft ut den hvite ringen (78) og membranen.","Membranen: hull, rifter og stiv gummi.","Stikke i membranen med noe spisst.",TAKE),
  D9:step("Koblingen","Skru koblingen ut av huset med 17 mm nøkkel, mot klokka, og ta ut avstandsringen (96).",
    "Gjengene og tetteflatene er hele.","Ta koblingen med tang.",TAKE,"Setet sitter fortsatt inni koblingen."),
  D10:step("Innsatsen","Trykk innsatsen inn i huset og ta den ut. Ta av O-ringen 2068.",
    "Innsatsen er uten sprekker.","Dra i armen for å få den ut.",TAKE),
  D11:step("Mutter, skive og arm","Sett innsatsen på verktøyet B-6 og trykk på den så fjæra avlastes. Skru av låsemutteren med 5,5 mm, mot klokka sett fra mutteren. Ta av skiven og armen.",
    "Armen er ikke bøyd.","Skru av mutteren med fjæra spent.",TAKE),
  D12:step("Ventilen og fjæra","Hold en hånd over, og løft innsatsen av. Ventilkoppen med stammen og fjæra spretter opp.",
    "Fjæra er rett og uten rust.","Miste fjæra eller stammen.",TAKE),
  D13:step("Eksosventilen","Ta ut eksosventilen.","Setet til eksosventilen er helt og glatt.","Ripe opp eksossetet.",TAKE),
  D14:step("Puta og ventilkoppen","Trykk koppen (92) mot stammen så gummiputa (47) kommer ut. Ta så koppen av stammen.",
    "Koppen er hel.","Pirke ut puta med spiss metall.",TAKE),
  D15:step("Setet","Skru setet fem omdreininger ut med 5 mm unbrako, og skyv det ut med et plastverktøy. Ta av O-ringene 2050 og 2025.",
    "Kanten som gummiputa tetter mot, er hel og rund.","Bruke spisst verktøy på setet.",TAKE),
  D16:step("Justerpluggen","Skru ut pluggen (64) på motsatt side med 6 mm unbrako, og ta av O-ringen 2068.",
    "Gjengene er hele.","Slitt unbrako som runder hullet.",TAKE),

  D17:step("Fett på O-ringene","Vask delene først (se «Vask og O2-rens»). Ha en tynn hinne fett på de nye O-ringene: Christo-Lube MCG 111 eller tilsvarende.",
    "Blank, tynn hinne uten klumper og lo.","Tykt lag fett. Det samler smuss.",PUT),
  D18:step("Ny eksosventil","Dra den nye eksosventilen forsiktig på plass, og klipp stammen til omtrent halv lengde.",
    "Ventilen ligger tett hele veien rundt.","Klippe for nær ventilen.",PUT),
  D19:step("Kopp og pute på stammen","Sett ventilkoppen på stammen og den nye gummiputa i koppen.",
    "Puta ligger rett og helt inne.","Bruke den gamle puta om igjen.",PUT),
  D20:step("Ventilen på verktøyet","Sett ventilkoppen og fjæra på verktøyet B-6.","Fjæra ligger rett rundt stammen.","Sette fjæra på skjevt.",PUT),
  D21:step("Innsatsen over","Trykk innsatsen ned over ventilen, og vri litt til stammen finner hullet.",
    "Gjengen på stammen kommer ut i innsatsen.","Presse hardt når stammen ikke har funnet hullet.",PUT),
  D22:step("Armen","Legg armen i sporet.","Armen går fritt.","Bøye armen for å få den på plass.",PUT),
  D23:step("Skive og låsemutter","Sett på skiven og skru på den nye mutteren 7–8 hele omdreininger med 5,5 mm, med klokka. Nøkkelhodet kan være høyst 8,2 mm.",
    "Armen går fritt opp og ned.","Stramme mutteren for hardt. Da blåser regulatoren av seg selv.",PUT),
  D24:step("O-ringer på sete og kobling","Sett ny O-ring 2025 på setet og ny 2050 på koblingen.","O-ringene ligger i sporene uten å være vridd.","Rulle dem over gjengen uten fett.",PUT),
  D25:step("Setet: til stopp og 5 ut","Skru setet for hånd inn i koblingen til det stopper, og skru så 5 omdreininger UT. På reserve (octopus): 4 1/2.",
    "Tell omdreiningene. Setet er ikke i bunn.","Stramme setet til med kraft, eller glemme å skru det tilbake.",PUT,"Feiltabellen i samme manual oppgir 4 3/4 omdreininger."),
  D26:step("Innsatsen i huset","Sett innsatsen inn i huset og sett på ny O-ring 2068.","Innsatsen står på plass og O-ringen ligger i sporet.","Klemme O-ringen.",PUT),
  D27:step("Avstandsringen og koblingen","Sett på avstandsringen, og skru koblingen i huset med 17 mm, med klokka, 8 Nm.",
    "Koblingen ligger an og O-ringen er ikke klemt.","Trekke til uten momentnøkkel.",PUT),
  D28:step("Slangen på","Sett O-ringene på slangen. Skru slangen på koblingen med to 17 mm nøkler.",
    "Koblingen har ikke vridd seg.","Bruke bare én nøkkel.",PUT),
  D29:step("Til 1. trinn",`Skru slangen i DFC-porten på 1. trinn, 4–4,5 Nm. Manualen setter som betingelse at mellomtrykket er ${PRESSURE}.`,
    "Mellomtrykket står stille på manometeret.","Stille armen med et annet mellomtrykk enn manualen bruker.","[PRE] s. S9 og S12.",OTHERS),
  D30:step("Membranen","Sett membranen i med ringen (78): metallskiven mot armen og tennene opp.","Membranen ligger helt flatt.","Legge membranen feil vei.",PUT),
  D31:step("Frontringen","Sett på ringen med knappen og skru med B-44, med klokka, til sporet står ved hullet til pinnen.",
    "Ringen sitter jevnt, og sporet står rett.","Skru skjevt i gjengen.",PUT),
  D32:step("Nytt deksel over pinnen","Trykk det nye dekselet (63) på plass.","Det sitter helt inne.","Bruke det gamle om igjen.",PUT),
  D33:step("Armhøyden","Sett 5,5 mm gjennom hullet til pluggen og vri på låsemutteren til luften kommer når dusjknappen er trykket ca. 2 mm inn, og det høres en lett tikking når du rister på regulatoren.",
    "Ca. 2 mm slark på knappen og lett tikking.","Bøye på armen i stedet for å stille mutteren.",PUT),
  D34:step("Pluggen i","Trykk dusjen noen ganger. Sett ny O-ring 2068 på pluggen og skru den i med 6 mm unbrako.","Pluggen ligger an.","Trekke pluggen hardt til.",PUT,"Manualen oppgir ikke noe moment."),
  D35:step("Åpningsmotstanden",`Mål: ${EFFORT}. Les av i det øyeblikket mellomtrykket begynner å falle.`,
    "Samme verdi etter at dusjen er brukt noen ganger.","Lese av etter at luften har fått full fart.",SET),
  D36:step("Juster på setet","For lav motstand: skru setet 1/4 omdreining INN. For høy: 1/4 UT. Ta av slangen med to 17 mm hver gang, og kontroller armhøyden igjen etterpå.",
    "Verdien ligger innenfor, og dusjen har fortsatt litt slark.","Vri mer enn en kvart omdreining av gangen.",SET),
  D37:step("Prøv tett","Steng kranen, tøm med dusjen og sug på munnstykket.","Det kommer ikke luft inn noe sted.","Godkjenne en regulator som slipper inn luft.",SET),
  D38:step("Luke og munnstykke","Sett på inspeksjonsluken med pinnen, og munnstykket med ny strips.","Luken og munnstykket sitter fast.","Glemme den nye stripsen.","[PRE] s. S14.")
};

export const TOOLS=["Fastnøkkel 14 mm: slangen i 1. trinn.","To fastnøkler 17 mm: slange og kobling.","Nøkkel B-44: frontringen.","Verktøy B-6 som holder ventilen og fjæra.",
  "5,5 mm til låsemutteren: nøkkel (hodet høyst 8,2 mm) og pipe gjennom plugghullet.","Unbrako 5 mm: setet.","Unbrako 6 mm: pluggen.","Plastverktøy til å skyve ut setet.","Sidekutter til stripsen.",
  "Momentnøkkel (8 Nm og 4–4,5 Nm).","Christo-Lube MCG 111, mellomtrykksmanometer og måler for åpningsmotstand."];
export const KIT="Servicesett for Prestige: 46200296, i Viton 46200297.";

const S="[PRE] s. S14–S15";
export const FAULTS=[
  ["Blåser av seg selv","Gummiputa, setet, mellomtrykket, låsemutteren som er strammet for hardt, eller fjæra","Kontroller mellomtrykket og armhøyden, se over pute og sete",S],
  ["For lett å puste fra","Mellomtrykket, fjæra, armen eller setet","Mål mellomtrykket, og kontroller hvor langt setet står ut fra stopp",S],
  ["Tung å puste fra","Armen, flaskekranen, fjæra eller tett filter","Åpne kranen helt, kontroller filteret i 1. trinn, så armhøyden og fjæra",S],
  ["Vibrerer","Membranen, armen eller fjæra","Se over de tre, og at de ligger riktig",S],
  ["Vann inn","Frontringen, eksosventilen eller setet til eksosventilen","Se at ringen sitter hele veien, og at eksosventilen ligger tett",S]
];
export const STOP=[
  "Skader i tettekanten på setet eller på eksossetet. [PRE] s. S2–S4.",
  "Du mangler B-6, B-44, momentnøkkel eller måleren for åpningsmotstand. [PRE] s. S2–S13.",
  "Åpningsmotstanden kommer ikke innenfor etter ny justering, eller den suger inn luft. [PRE] s. S12–S13."
];
export const UNKNOWN=[
  "Manualen sier to ting om setet: 5 omdreininger ut i monteringen, 4 3/4 omdreininger (2,2–2,5 mm) i feiltabellen.",
  "Rover er bygget likt, men har sin egen manual. Tallene her gjelder Prestige.",
  "Hvordan avstandsringen leder luften, er ikke beskrevet nærmere.",
  "Manualen er lagt ut av en tredjepart (2018, revidert 2020). Det kan finnes en nyere.",
  "Det er ikke oppgitt noe moment for frontringen eller pluggen.",
  "Vi har ikke søkt opp butikker som selger servicesettet. Spør en Mares-forhandler.",
  "Tegningene i 3D er egne og forenklet. Huset, ringene, armen og verktøyene ser annerledes ut i virkeligheten."
];
export const PARTS={
  title:"Deler i Prestige: byttes og beholdes",
  intro:"De røde delene i manualens tegning er delene i sett 46200296 (s. S5). Kontroll hvert år eller etter 100 dykk, full overhaling annethvert år, av autoriserte teknikere.",
  lists:[["byttes","Byttes (i sett 46200296)",["To O-ringer 2025 (setet og slangen)","O-ring 2050 (koblingen)","To O-ringer 2068 (innsatsen og pluggen)","O-ring 106","Gummiputa (47)","Låsemutteren (33)","Eksosventilen (40)","Plaststripsen (43)","Dekselet over pinnen (63)"]],
    ["beholdes","Beholdes når kontrollen er god",["Setet (21), ikke merket for bytte","Kobling (28), avstandsring (96), stamme (30), ventilkopp (92) og fjær (31)","Innsats (91), arm (35) og skive (34)","Hus (32), plugg (64), luke (41) og pinne (174)","Membran (36), hvit ring (78), knapp (103) og frontring (101)","Munnstykke (44) og slangebeskytter (46)"]]],
  note:"Er et beholdt delnummer skadet, byttes det i tillegg. Tallene i parentes er delnummer på s. S5."
};
