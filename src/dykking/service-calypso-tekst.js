// The text of the Aqualung Calypso / Titan second stage, in own words from Aqua Lung France's service
// manual (2004, rev. 10/06). Page numbers are the manual's own. Only what the manual says is given as
// numbers; where it says nothing, the page says so.
export const SOURCES={
  CAL:["Aqua Lung France, Calypso / Titan, service manual 2004, rev. 10/06 (lagt ut av en tredjepart)","https://www.manualslib.com/manual/2136866/Aqua-Lung-Calypso.html"]
};
const TAKE="[CAL] s. 4–5.",PUT="[CAL] s. 6–8.",SET="[CAL] s. 8 og 13.";
const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});
const EFFORT="Calypso 2,5–4 mbar, brukt som reserve (octopus) 2,8–4,3 mbar";
const OTHERS="Tallene gjelder den franske utgaven. Den amerikanske utgaven og den eldre XLC-utgaven er annerledes.";

export const TEXT={
  B3:step("Åpningsmotstand","Sett på 200 ± 10 bar og mål hvor stort sug som skal til før luften kommer. Les av i det øyeblikket mellomtrykket begynner å falle.",
    `${EFFORT}.`,"Gjette med munnen og kalle det en måling.",SET,OTHERS),
  F3:step("Åpningsmotstand og pust","Mål åpningsmotstanden slik som før, og pust så rolig og så dypt.",
    `${EFFORT}. På testbenk: høyst 15 mbar ved 400 liter i minuttet.`,"Bare trykke på dusjen.",SET),

  Virker:step("Slik virker et ubalansert 2. trinn","Fjæra skyver ventilen mot slangesiden, så gummisetet tetter mot krona. Mellomtrykket fra slangen skyver den andre veien og prøver å åpne. Fjæra er litt sterkere, så ventilen er lukket. Når du puster inn, går membranen inn og trykker armen ned. Armen drar ventilen bort fra krona, og luften går ut gjennom hullet i innsatsen.",
    "Fjæra lukker. Lufttrykket åpner. Armen trenger bare å dra den lille forskjellen.",
    "Tro at venturiknotten gjør ventilen lettere. Den styrer bare luftstrømmen inne i huset.",
    "[CAL] s. 4–8 (delene og rekkefølgen). Forklaringen av virkemåten er allment kjent teori.",
    "Her er det gummien som sitter på den bevegelige ventilen, og krona av metall står stille. Tegningen er skåret gjennom og bevegelsen er overdrevet."),

  Deler:step("Delene i Calypso / Titan","Legg delene i den rekkefølgen de kommer ut. De røde er delene manualen bytter ved montering.",
    "Alle delene ligger der, og de små ligger i egne rom.","Blande gamle og nye O-ringer.","[CAL] s. 4–8."),

  D1:step("Slangen av","Hold krone-holderen med 19 mm nøkkel og skru av slangen med 11/16\" nøkkel, mot klokka. Ta av O-ringene på slangen.",
    "Gjengene og sporene til O-ringene er hele.","Bruke bare én nøkkel, så holderen vrir seg i huset.",TAKE),
  D2:step("Slangebeskytteren","Trekk beskytteren bakover og se over pressingene i endene av slangen.","Ingen sprekker, buler eller rust.","La beskytteren skjule en skadet slange.",TAKE),
  D3:step("Klemmen og munnstykket","Vipp opp klemmen rundt munnstykket og ta av munnstykket.","Munnstykket: bitt og rifter.","Dra i munnstykket før klemmen er åpen.",TAKE),
  D4:step("Frontdekselet","Ta av dekselet med dusjknappen. Begynn på siden der venturiknotten sitter.","Dekselet er uten sprekker.","Brekke løs fra slangesiden.",TAKE),
  D5:step("Membranen","Løft ut membranen med skiven.","Membranen: hull, rifter og stiv gummi.","Stikke i membranen med noe spisst.",TAKE),
  D6:step("Eksosdekselet","Løft tungen midt på eksosdekselet og ta det av.","Tungen er hel.","Vri av dekselet uten å løfte tungen.",TAKE),
  D7:step("Venturiknotten","Ta av klipsen og trekk ut venturiknotten med O-ringen.","Klipsen er hel og ikke utvidet.","Miste klipsen.",TAKE),
  D8:step("Krone-holderen og innsatsen","Skru ut krone-holderen med 19 mm nøkkel, mot klokka, og ta ut innsatsen.","Huset og gjengen er hele.","Ta holderen med tang.",TAKE),
  D9:step("Eksosventilen","Se over eksosventilen. Ta den bare ut hvis den er slitt.","Ventilen ligger tett og er myk.","Dra ut en god ventil.",TAKE),
  D10:step("Låsemutteren","Skru av låsemutteren på stammen, mot klokka sett fra mutteren.","Stammen og gjengen er hele.","Vri stammen i stedet for mutteren.",TAKE),
  D11:step("Holderen, skiven og armen","Ta av krone-holderen, skiven og armen. Manualen nevner fjæra i samme omgang, den kommer ut sammen med ventilen.",
    "Armen er ikke bøyd.","La ventil og fjær sprette ut.",TAKE),
  D12:step("Ventilen ut","Skyv den firkantede ventilen ut av innsatsen, med fjæra.","Fjæra er rett og uten rust. Innsatsen er uten sprekker.","Slå ventilen ut.",TAKE),
  D13:step("Gummisetet","Ta gummisetet ut av ventilen.","Sporet i ventilen er helt.","Ripe opp sporet med spiss metall.",TAKE),
  D14:step("Krona av metall","Skru krona (21) ut av holderen, skyv ut underlaget for den med verktøy 116236 og ta av de to O-ringene.",
    "Kanten gummien tetter mot, er hel og rund.","Pirke i tettekanten.",TAKE),

  D15:step("Eksosventilen","Er den byttet: sett den nye i fra utsiden med hakket innover, og klipp den nye halen til omtrent 5 mm.",
    "Ventilen ligger tett hele veien rundt.","Klippe for nær ventilen.",PUT),
  D16:step("Nye O-ringer","Sett ny O-ring på venturiknotten og på krone-holderen. Fett dem med Christo-Lube MCG111.",
    "Tynn, blank hinne uten lo.","Bruke fett på silikondeler.","[CAL] s. 6 og 11."),
  D17:step("O-ring på krona","Sett ny O-ring (20) på krona.","O-ringen ligger i sporet uten å være vridd.","Rulle den over gjengen uten fett.",PUT),
  D18:step("Krona i holderen","Skru krona HELT i bunn mot holderen med verktøy 125727.","Krona ligger an.","La den stå litt ute. Herfra stilles den senere.",PUT),
  D19:step("Nytt gummisete","Sett nytt gummisete i ventilen.","Setet ligger flatt og helt inne.","Bruke det gamle om igjen.",PUT),
  D20:step("Fjæra og ventilen","Legg fjæra i innsatsen og sett i ventilen.","Gjengen på stammen kommer ut inne i innsatsen.","Sette fjæra på skjevt.",PUT),
  D21:step("Holderen på innsatsen","Sett krone-holderen på innsatsen. Den beskytter det nye gummisetet mens du monterer armen.",
    "Ventilen står rett mot krona.","Stramme mutteren uten holderen på.",PUT),
  D22:step("Armen","Sett armen på motsatt side av innblåsningshullet.","Armen går fritt.","Sette armen samme vei som hullet.",PUT),
  D23:step("Skive og låsemutter","Sett på skiven og skru på mutteren, med klokka, til 1–2 gjenger vises.","1–2 gjenger utenfor mutteren.","Skru mutteren helt inn.",PUT),
  D24:step("Holderen av igjen","Ta krone-holderen av igjen.","Armen og ventilen sitter på plass.","Sette innsatsen i huset med holderen på.",PUT),
  D25:step("Innsatsen i huset","Sett innsatsen i huset.","Innsatsen står på plass med armen mot membransiden.","Tvinge den inn skjevt.",PUT),
  D26:step("Holderen i huset","Trykk på armen og skru krone-holderen helt inn, med klokka.","Holderen går lett på gjengen.","Skru skjevt i gjengen.",PUT),
  D27:step("Momentet","Trekk holderen til med 19 mm momentnøkkel: ca. 10 Nm (1 m·kg).","Holderen ligger an.","Trekke til på slump.","[CAL] s. 8 og 13."),
  D28:step("Slangen på for prøven","Sett nye, fettede O-ringer på slangen og skru den på holderen. Koble til et 1. trinn.",
    "Ingen O-ringer i klem.","Bruke de gamle O-ringene.",PUT),
  D29:step("Armhøyden","Sett på mellomtrykket, 9,5 ± 0,5 bar. Legg kilen på verktøy 125727 over kanten på huset. Armen skal røre kilen uten at det lekker, med enden 2,5 mm over kanten. Lekker det under kilen: LØSNE mutteren. Rører armen ikke kilen: STRAM.",
    "Armen rører kilen, og det er stille.","Bøye armen i stedet for å stille mutteren.","[CAL] s. 7.",OTHERS),
  D30:step("Luften av","Steng lufta, trykk på dusjen til trykket er borte, og skru av slangen.","Ikke trykk igjen i slangen.","Skru opp med trykk på.",PUT),
  D31:step("Venturiknotten på","Sett i knotten med O-ringen og sett på klipsen til den klikker.","Knotten går rundt og sitter fast.","Glemme klipsen.",PUT),
  D32:step("Eksosdekselet på","Sett de to tappene i og trykk til tungen klikker.","Dekselet sitter fast.","Montere uten at tungen klikker.",PUT),
  D33:step("Membranen i","Legg skiven på membranen og sett dem i huset.","Membranen ligger helt flatt.","Klemme membranen skjevt.",PUT),
  D34:step("Frontdekselet på","Sett på dekselet, begynn på slangesiden.","Dekselet klikker på plass hele veien.","Klemme membranen under dekselet.",PUT),
  D35:step("Munnstykket","Sett på munnstykket og lukk klemmen.","Munnstykket sitter fast.","La klemmen stå åpen.",PUT),
  D36:step("Slangen på","Skru på slangen med 11/16\" nøkkel og hold imot med 19 mm.","Koblingen har ikke vridd seg.","Bruke bare én nøkkel.",PUT),
  D37:step("Åpningsmotstanden",`Sett på 200 ± 10 bar og mål: ${EFFORT}. Les av i det øyeblikket mellomtrykket begynner å falle.`,
    "Samme verdi etter at dusjen er brukt noen ganger.","Lese av etter at luften har fått full fart.",SET,OTHERS),
  D38:step("Juster på krona","For lav motstand: åpne igjen og skru krona 1/2 omdreining INN. For høy: 1/2 UT. Aldri mer enn en halv omdreining fra innstillingen med verktøyet. Still armhøyden på nytt etterpå.",
    "Verdien ligger innenfor.","Skru mer enn en halv omdreining.",SET),
  D39:step("Prøv tett","Hold regulatoren under ferskvann med trykk på i 1 minutt.","Ingen bobler.","Godkjenne en regulator som bobler.",SET)
};

export const TOOLS=["Fastnøkkel 19 mm: krone-holderen.","Fastnøkkel 11/16\": slangen.","Verktøy 125727: skrur krona i holderen, og kilen til armhøyden.","Verktøy 116236 til å skyve ut underlaget for krona.",
  "Pipe til låsemutteren (størrelsen er ikke lest ut av manualen).","Momentnøkkel 19 mm (ca. 10 Nm).","Sidekutter til eksosventilen.","Christo-Lube MCG111, mellomtrykksmanometer og måler for åpningsmotstand."];
export const KIT="Servicesett for 2. trinn i Calypso: 128004.";

export const FAULTS=[
  ["Lekker under armkilen","Armen står for høyt","Løsne låsemutteren litt og prøv på nytt","[CAL] s. 7"],
  ["Armen rører ikke kilen","Armen står for lavt","Stram låsemutteren litt og prøv på nytt","[CAL] s. 7"],
  ["For lett å puste fra","Krona står for langt ut","Skru krona 1/2 omdreining inn, og still armhøyden igjen","[CAL] s. 8"],
  ["Tung å puste fra","Krona står for langt inn","Skru krona 1/2 omdreining ut, og still armhøyden igjen","[CAL] s. 8"]
];
export const STOP=[
  "Skader i tettekanten på krona. [CAL] s. 4–5.",
  "Du mangler verktøy 125727, momentnøkkel eller måleren for åpningsmotstand. [CAL] s. 6–8.",
  "Motstanden kommer ikke innenfor en halv omdreining fra innstillingen, eller den bobler under vann. [CAL] s. 8 og 13."
];
export const UNKNOWN=[
  "Den amerikanske utgaven og den eldre XLC-utgaven er annerledes. Tallene gjelder ikke dem.",
  "Innholdet i servicesettet 128004 er ikke lest. Nummeret er sett i en innholdsliste, ikke i manualen.",
  "Manualen nevner fjæra sammen med holderen, skiven og armen. I tegningen her kommer den ut sammen med ventilen.",
  "Størrelsen på pipa til låsemutteren er ikke lest ut.",
  "Manualen kaller membranen både del 9 og del 11.",
  "Vi har ikke søkt opp butikker som selger servicesettet. Spør en Aqualung-forhandler.",
  "Tegningene i 3D er egne og forenklet. Huset, dekselet, armen og verktøyene ser annerledes ut i virkeligheten."
];
export const PARTS={
  title:"Deler i Calypso / Titan: byttes og beholdes",
  intro:"De røde er delene manualen sier skal være nye ved montering (s. 6–8). Service hvert år, hver sjette måned i klorvann.",
  lists:[["byttes","Byttes ved montering",["O-ringene på slangen","O-ringen på krone-holderen","O-ringen på krona (20)","O-ringen på venturiknotten","Gummisetet i ventilen"]],
    ["beholdes","Beholdes når kontrollen er god",["Eksosventilen (4), byttes bare hvis den er slitt","Krone-holder (22) og krone (21)","Ventil (16), fjær (17) og innsats (15)","Arm (14), skive (13) og låsemutter (12)","Hus (1), venturiknott (6) og klips (8)","Membran, skive (10) og frontdeksel","Eksosdeksel (5), munnstykke (3) og klemme (2)"]]],
  note:"Er et beholdt delnummer skadet, byttes det i tillegg. Tallene i parentes er delnummer i manualen."
};
