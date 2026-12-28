// The text of the Atomic Aquatics second stage (B1, T1, M1, Z1, B2, T2, Z2), in own words from Atomic
// Aquatics' technical service procedures of 9/2005, read as a text extraction: page numbers are
// approximate. Only what the document says is given as numbers; what is general knowledge is said to be so.
export const SOURCES={
  ATO:["Atomic Aquatics, technical service procedures, 9/2005 (B1, T1, M1, Z1, B2, T2, Z2)","https://www.huishoutdoors.com/wp-content/uploads/2017/12/AtomicAquaticsTechServProc-1.pdf"]
};
const DOC="[ATO] s. ca. 3–7.";
const step=(navn,gjor,se,feil,merk,kilde=DOC)=>({navn,gjor,se,feil,kilde,merk});
const EFFORT="1,1–1,4 tommer vannsøyle (2,7–3,5 mbar)";
const PRESSURE="8,6–10 bar (125–145 psi)";

export const TEXT={
  B3:step("Åpningsmotstand","Mål hvor stort sug som skal til før luften kommer.",`${EFFORT}.`,"Gjette med munnen og kalle det en måling."),
  F3:step("Åpningsmotstand og pust","Mål åpningsmotstanden slik som før, og pust så rolig og så dypt.",`${EFFORT}. Aldri under 1,1 tommer.`,"Bare trykke på dusjen."),

  Virker:step("Slik virker Atomics balanserte 2. trinn","Mellomtrykket kommer inn gjennom dysa og skyver på det myke setet. Poppeten er hul, så luften også når balansekammeret bak den og skyver andre veien. Fjæra trenger derfor bare å være svak. Når du puster inn, går membranen inn og armen drar poppeten bort fra dysa. Rattet og fjærputa styrer hvor hardt fjæra presser.",
    "Luft foran og bak poppeten, og en fjær som holder setet mot dysa.",
    "Blande det med et ubalansert trinn: der virker hele mellomtrykket mot fjæra.",
    "Dysa ligger på en bølgeskive. Allment kjent er at den da trekkes bort fra setet uten trykk, så setet ikke får merke på lager. Dokumentet nevner skiva og hylsen, men forklarer dem ikke. AFC er en liten membran med et stempel ved munnstykket: helt ute på overflaten, helt inne på ca. 18 m.",
    "[ATO] s. ca. 3–7. Forklaringen av balanseringen er allment kjent teori."),
  Deler:step("Delene i 2. trinn","Legg delene i den rekkefølgen de kommer ut. De røde byttes: alle seter og O-ringer i settet.",
    "Alle delene ligger der, og de små ligger i egne rom.","Blande gamle og nye O-ringer.","Service hvert 2. år eller etter 300 dykk, Z1 hvert år. Kontroll hvert år."),

  D1:step("Pynteringen","Ta av pynteringen foran.","Ringen er uten sprekker.","Bryte med spiss metall."),
  D2:step("Frontdekselet","Ta av frontdekselet.","Dekselet og dusjflaten er hele.","Vri det løs med makt."),
  D3:step("Holderingen","Skru ut holderingen for membranen. Sitter den fast, bruker du klemmeverktøyet.","Gjengene er hele.","Slå på ringen."),
  D4:step("Skiven og membranen","Ta ut trykkskiven og membranen.","Membranen: hull, rifter og stiv gummi.","Dra i membranen med spiss tang."),
  D5:step("AFC-dekselet","Snu trinnet og skru av AFC-dekselet med nøkkelen som hører til.","Gjengene er hele.","Bruke tang på dekselet."),
  D6:step("AFC-membranen og stempelet","Ta ut AFC-membranen og stempelet. De går ut som ett stykke.","Membranen er hel, og stempelet er rent og glatt.","Dra dem fra hverandre."),
  D7:step("Slangen og kontramutteren","Skru av slangen, og så kontramutteren.","Gjengene er hele.","Skru på slangen i stedet for i nøkkelflaten.","Med dreibar slange (comfort swivel) er det ingen kontramutter."),
  D8:step("Munnstykket og eksosdekselet","Ta av stripsen, munnstykket og eksosdekselet. Se over eksosventilen.","Ventilen ligger tett og er myk.","Dra i en ventil som er god.","Dokumentet vi har lest, beskriver ikke dette steget nærmere."),
  D9:step("Rattet av","Skyv innløpsrøret mot rattsiden, og skru av hele rattet med stamme og holder.","Rattet kommer av i ett stykke.","Vri på røret i stedet for rattet."),
  D10:step("Røret ut","Trykk på armen og ta innløpsrøret ut av huset.","Røret glir ut uten motstand.","Slå eller lirke røret ut."),
  D11:step("Kammeret, fjæra og poppeten","Ta balansekammeret, fjæra og poppeten ut fra rattsiden. Sprik litt på beina på armen, så poppeten faller fri.",
    "Armen er ikke bøyd etterpå.","Bøye beina langt ut."),
  D12:step("Dysa og bølgeskiven","Skyv ut dysa og bølgeskiven med en blyant av tre, spissen først, fra rattsiden.","Dysekanten er hel og uten riper.","Bruke metall. Det skader dysa.",
    "Hvordan hylsen kommer ut, går ikke fram av uttrekket vi har lest. Her kommer de ut samlet."),
  D13:step("Rattet, setet og armhylsen","Skill rattet, stammen, fjærputa og holderen etter behov med 1/8\" unbrako. Ta poppetsetet ut når det skal byttes.",
    "Gjengene er hele.","Ta av armhylsen uten grunn.","Armhylsen tas bare av hvis den er skadet."),
  D14:step("O-ringene","Ta O-ringene av poppeten, dysa og slangen.","Sporene er hele.","Bruke spiss metall i sporene."),

  D15:step("Eksosventil, deksel og munnstykke","Sett eksosventilen, eksosdekselet og munnstykket på plass, med ny strips.","Ventilen ligger tett hele veien rundt.","Glemme stripsen.","Dokumentet vi har lest, beskriver ikke dette steget nærmere."),
  D16:step("Armen først","Sett armen på innløpsrøret først, med armhylsen.","Armen går fritt.","Sette poppeten inn før armen."),
  D17:step("Nytt sete","Sett nytt sete i poppeten. Ikke fett på setet.","Setet ligger plant.","Smøre setet."),
  D18:step("O-ring på poppeten","Legg rikelig Christolube på O-ringen og sett den på poppeten.","O-ringen ligger i sporet uten å være vridd.","Bruke annet fett."),
  D19:step("Poppeten inn","Sett poppeten inn fra rattsiden med T-verktøyet. Den går bare én vei.","Den ligger bak beina på armen.","Tvinge den inn."),
  D20:step("Fjæra og kammeret","Sett inn fjæra og balansekammeret. Trykk på kammeret: armen skal følge med.","Armen beveger seg når du trykker.","Gå videre hvis armen står stille."),
  D21:step("O-ring på dysa","Sett ny, smurt O-ring på dysa.","O-ringen ligger i sporet.","Rulle den over kanten."),
  D22:step("Dysa, skiven og hylsen","Sett dysa, bølgeskiven og hylsen inn sammen. Skru inn, og så 3/4 omdreining tilbake.","Hylsen går lett i gjengen.","La dysa stå skrudd helt inn."),
  D23:step("Røret i huset","Skyv innløpsrøret inn i huset med firkanten rett i forhold til hullet.","Firkanten går på plass.","Vri røret mens du skyver."),
  D24:step("Rattet på","Sett på hele rattet med ribbene i sporene, og trykk det i bunn.","Rattet ligger helt inn mot huset.","Skyve det skjevt på."),
  D25:step("AFC tilbake","Sett inn AFC-membranen og stempelet, og skru på dekselet.","Membranen ligger uten brett.","Klemme membranen i gjengen."),
  D26:step("Kontramutteren og slangen","Skru på kontramutteren og slangen med ny O-ring.","Slangen sitter fast.","Trekke hardt. Dokumentet oppgir ikke moment."),
  D27:step("Dysa til utgangspunktet","Skru dysa helt inn, og så 3/4 omdreining UT. Rattet helt ut, fjærputa helt tilbake.",
    "Alle tre står i utgangsstilling.","Begynne å stille fra en ukjent stilling.","Uttrekket sier ikke hvilket verktøy som vrir dysa."),
  D28:step("Dysa og armen",`Sett på 1. trinn med ${PRESSURE} under trykk. Skru dysa ut til armen står høyest uten at det lekker. Skru så inn til det er ca. 0,8 mm (1/32") fri arm igjen før det lekker.`,
    "Ca. 0,8 mm slakk i armen, og ingen lekkasje.","Stille før 1. trinn er ferdig."),
  D29:step("Fjærputa",`Skru fjærputa med 1/8" unbrako til åpningsmotstanden er ${EFFORT}.`,"Verdien ligger innenfor.","Gå under 1,1 tommer. Da kan det lekke med hodet ned i vannet.",
    "Uttrekket sier ikke om rattet må av for å nå fjærputa. Tegningen viser den med rattet av."),
  D30:step("Membranen og holderingen","Legg i membranen og trykkskiven, og skru i holderingen.","Membranen ligger flatt.","Klemme membranen i en brett."),
  D31:step("Deksel og pyntering","Sett på frontdekselet og pynteringen.","Dusjen går lett.","Presse dekselet skjevt på."),
  D32:step("Prøv uten måler","Har du ikke måler: tett munnstykket, hold eksosventilen opp i vann, og still til det ikke kommer ut luft.",
    "Ingen bobler.","Regne dette som en måling av åpningsmotstanden."),
  D33:step("Rattet","Skru rattet helt inn. Det gir ca. 1 tomme høyere motstand. Skru det ut igjen.","Rattet går jevnt. Er det stivt, smøres O-ringen.","Bruke makt på rattet."),
  D34:step("Lekkasjeprøven",`Sett på luft med ${PRESSURE} og se etter lekkasje.`,"Ingen lekkasje.","Godkjenne en regulator som bobler.")
};

export const TOOLS=["Klemmeverktøy til holderingen, hvis den sitter fast.","Nøkkel til AFC-dekselet.","Fastnøkler til slangen og kontramutteren (størrelsen står ikke i det vi har lest).",
  "Blyant av tre: dysa og bølgeskiven.","T-verktøy til poppeten.","Unbrako 1/8\": fjærputa og rattet.","Sidekutter til stripsen.","Manometer og måler for åpningsmotstand."];
export const KIT="Servicesett og varenummer står ikke i dokumentet vi har lest. Fett: Christolube MCG 111 eller 129, ikke noe annet.";

export const FAULTS=[
  ["Lekker","1. trinn gir feil trykk, åpningsmotstanden eller setet","Mål mellomtrykket først, så motstanden, og se på setet","[ATO] s. ca. 3–7"],
  ["Vann i munnstykket","Membranen eller eksosventilen","Se over begge og bytt ved skade","[ATO] s. ca. 3–7"],
  ["Tung å puste fra","Åpningsmotstanden","Still fjærputa","[ATO] s. ca. 3–7"],
  ["AFC-stempelet henger","Smuss, eller revnet AFC-membran","Rengjør, bytt membranen hvis den er revnet","[ATO] s. ca. 3–7"],
  ["Stivt ratt","O-ringen er tørr","Smør O-ringen","[ATO] s. ca. 3–7"]
];
export const STOP=[
  "Skader på dysekanten. Delen byttes. [ATO] s. ca. 3–7.",
  "Du får ikke åpningsmotstanden til minst 1,1 tommer uten lekkasje. [ATO] s. ca. 3–7.",
  "Du mangler manometer for mellomtrykket. [ATO] s. ca. 3–7."
];
export const UNKNOWN=[
  "Dokumentet er fra 9/2005. ST1, Z3, T3 og andre nyere modeller er ikke dekket.",
  "Dokumentet er lest som uttrekk av tekst, så sidetallene er omtrentlige.",
  "Varenummeret på servicesettet og momentene står ikke i det vi har lest.",
  "Hvordan hylsen kommer ut, hvilket verktøy som vrir dysa og hvordan fjærputa nås under innstilling, går ikke fram.",
  "Hva bølgeskiven gjør, er forklart med allment kjent teori.",
  "Tegningene i 3D er egne og forenklet. Huset, ringene, armen og verktøyene ser annerledes ut i virkeligheten."
];
export const PARTS={
  title:"Deler i Atomic 2. trinn: byttes og beholdes",
  intro:"Alle seter og O-ringer i servicesettet byttes. Følg listen i settet.",
  lists:[["byttes","Byttes (følg listen i settet)",["Poppetsetet","O-ringen på poppeten","O-ringen på dysa","O-ringen i slangen"]],
    ["beholdes","Beholdes når kontrollen er god",["Dyse, bølgeskive og dysehylse","Poppet, fjær og balansekammer","Innløpsrør, arm og armhylse","Ratt, stamme, fjærpute og holder","AFC-deksel, AFC-membran og stempel","Membran, trykkskive, holdering, frontdeksel og pyntering","Hus, eksosventil, eksosdeksel og munnstykke"]]],
  note:"Er en beholdt del skadet, byttes den i tillegg."
};
