// The text of the Poseidon Jetstream second stage, in own words from Poseidon's service manual of 1999
// (read page by page, 28.12.2026). Page numbers are those of the manual's list of contents.
import {step} from "./service-andre-felles.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {SOURCES} from "./service-cyklon-tekst.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
export {SOURCES};

const PARTS_="[POS] s. 8–14.",OFF="[POS] s. 9–10.",CHECK="[POS] s. 11.",ON="[POS] s. 12–14.",TEST="[POS] s. 41.",DATA="[POS] s. 6.";
/* Said in every step where the hose is in question. */
const HOSE="Bare den originale slangen med innebygd sikkerhetsventil (åpner ved ca. 17 bar, manualen fra 1999), på et 1. trinn med uttak merket R.";

export const TEXT={
  B3:step("Åpningsmotstand","Mål hvor stort sug som skal til før luften kommer, med en måler for pustemotstand, før du åpner noe.",
    "Nålen stiger og snur. Manualen fra 1999 oppgir 35–40 mm vannsøyle i vendepunktet, og høyst 40 mm.","Gjette med munnen og kalle det en måling.","[POS] s. 6, 41."),
  F3:step("Pustemotstand og pust","Mål innpust og utpust, og pust så rolig og så dypt.",
    "Manualen fra 1999: innpust høyst 40 mm vannsøyle, utpust høyst 20 mm. Jevn luft og ingen susing.","Bare trykke på dusjen.",DATA),

  Virker:step("Slik virker Jetstream","Luften fra slangen ligger rundt en liten gummihylse i ventilinnsatsen og holder den tett. Litt av luften går gjennom det lange ventilrøret til en liten servoventil med en nål under membranen. Når du puster inn, går membranen inn og vipper nålen. Trykket i røret faller, hylsen gir etter, og hovedluften strømmer gjennom hullene rundt innsatsen til munnstykket.",
    "Følg rekkefølgen: membran, nål, trykket i røret faller, hylsen går unna, luften kommer. Slutter du å puste inn, lukker nålen, og trykket bygger seg opp igjen.",
    "Tro at høyere trykk bare åpner ventilen. Det gjør det ikke.","[POS] s. 41. Forklaringen bygger på snittfiguren og delene og allment kjent teori.",
    `Ventilen er OPPSTRØMS: blir trykket for høyt, åpner den ikke. ${HOSE} Tegningen er skåret gjennom, forenklet og med overdreven bevegelse.`),
  Deler:step("Delene i Jetstream","Legg delene i den rekkefølgen de kommer ut: slangen, ventilen, lokket og så ventilen i småbiter.",
    "Alle delene ligger der, og de små ligger i egne rom. O-ringene (merket) byttes.","Blande gamle og nye O-ringer.",PARTS_,"Settet har nummer 3424. Ventilinnsatsen og servoventilen byttes ved feil."),

  D1:step("Slangen av","Skru den store ringmutteren på slangen av ventilhuset, og ta O-ringen i enden med.","Skader i gjengene og sprekker i slangen.","Bruke tang på mutteren.",OFF,
    "Faktagrunnlaget oppgir ikke verktøy for ringmutteren."),
  D2:step("Lavtrykksventilen ut","Stikk en skrutrekker inn bak flensen og lirk hele lavtrykksventilen ut av huset. Hold i den.",
    "Servonålen i enden er rett etter at ventilen er ute.","Bøye servonålen mot kanten på huset.",OFF),
  D3:step("Strips og munnstykke","Klipp stripsen og ta av munnstykket.","Munnstykket: bitt og rifter.","Skjære i halsen på huset.",OFF),
  D4:step("Fire skruer","Skru ut de fire skruene i lokket med en 3,5 mm skrutrekker.","Skruer og gjenger er hele.","Bruke en for stor skrutrekker.",OFF),
  D5:step("Lokk og membran","Ta av det ribbede lokket og så membranen.","Membranen er jevn, uten hull, og skiva sitter fast.","Dra i membranen med spisst verktøy.",OFF),
  D6:step("Dusjknappen","Ta dusjknappen av lokket, med fjæra.","Knappen er ikke bøyd og fjæra er hel.","Miste fjæra.",OFF),
  D7:step("Bryteren","La bryteren +/- bli sittende hvis den er hel. Den må skjæres for å komme av: ta ut kammen, skjær ved låseskiva og ta av O-ringen.",
    "Bryteren går med litt motstand.","Ta den av uten grunn. Da må det ny til.",OFF),
  D8:step("Servoventilen","Skru servoventilen av enden på ventilrøret.","Nålen er rett.","Holde i nålen.",OFF),
  D9:step("Stoppskrue, ventilrør og O-ringer","Skru ut stoppskruen, trekk ut ventilrøret og ta O-ringene av det.","Røret er rett og åpent.","Bøye det tynne røret.",OFF),
  D10:step("Gummiskiva","Ta ut den lille gummiskiva under stoppskruen.","At den ikke blir liggende igjen i hullet.","Glemme den.",OFF),
  D11:step("Mutteren","Sett ventilhuset i holderen og skru av mutteren med spesialnøkkelen.","Ingen merker på tetningsflatene.","Spenne ventilhuset rett i skrustikka.",OFF),
  D12:step("O-ring og ventilinnsats","Ta O-ringen av innsatsen, og trekk ventilinnsatsen ut av huset.","Hylsen og filteret: sprekker og tilstopping.","Ripe tetningsflatene.",OFF),
  D13:step("O-ringene på ventilhuset","Ta av den store O-ringen og O-ringen i enden.","Sporene er hele og rene.","Merke flatene med metallverktøy.",OFF),

  D14:step("O-ringene på ventilhuset","Sett nye O-ringer på ventilhuset, med O-ringverktøyet.","O-ringene ligger uvridd i sporene.","Dra dem over gjengene med spiss.",ON),
  D15:step("Ventilinnsatsen inn","Sett ventilinnsatsen inn i ventilhuset.","Innsatsen går i bunn uten å klemme hylsen.","Trykke på hylsen.",ON),
  D16:step("O-ring og mutter","Legg O-ringen i sporet på innsatsen, fett gjengen, og skru mutteren på. Stram i holderen.",
    "O-ringen ligger i sporet, og mutteren er i bunn.","Stramme med makt. Momentet er ikke oppgitt.",ON),
  D17:step("O-ringer på ventilrøret","Sett de to O-ringene på ventilrøret, og fett gjengen og ringene.","O-ringene ligger i sporene.","Trekke dem tvers over gjengen uten fett.",ON),
  D18:step("Røret inn: ca. 2 mm","Skru ventilrøret inn til det er ca. 2 mm mellom det riflede partiet og mutteren.",
    "Ca. 2 mm glipe. Den endelige stillingen stilles på pust senere.","Skru røret helt i bunn.",ON),
  D19:step("Gummiskive og stoppskrue","Legg gummiskiva i hullet og skru i stoppskruen. IKKE stram den.","Skruen sitter løst, så røret fortsatt kan vris.","Stramme stoppskruen nå.",ON),
  D20:step("Servoventilen på","Skru servoventilen på enden av røret og stram.","Nålen er like rett som før.","Holde eller støtte i nålen.",ON),
  D21:step("Tetthet av ventilen","Sett ventilen på slangen, i prøvefestet. Trykk forsiktig på nålen og blås ut noen ganger, og hold den så under vann.",
    "Helt tett: ingen bobler.","Sette i huset en ventil som bobler.",TEST,`VIKTIG: ${HOSE}`),
  D22:step("Bryteren","Har du tatt av bryteren: fett O-ringen, pek den smale siden mot minus, press på skiva til bryteren går med motstand, og sett kammen på langsomt ved minus.",
    "Manualen fra 1999: 2 mm fra toppen av kammen til huset, med silikonmembran.","Sette kammen på skjevt, så den bøyes.",ON),
  D23:step("Ventilen i huset og slangen på","Fett gjengen, sett ventilen rett inn i huset så nålen ikke tar borti, og skru på slangen.",
    "Ventilen går helt inn, og nålen er urørt.","Skyve ventilen skjevt inn.","[POS] s. 41.",`VIKTIG: ${HOSE}`),
  D24:step("Dusjknappen i lokket","Sett dusjknappen med hel fjær på lokket.","Knappen går lett og fjærer tilbake.","Bruke en bøyd knapp.",ON),
  D25:step("Membranen: skiva ned","Legg membranen i med skiva NED (innover), og hullet i skiva slik figuren viser over nålen.",
    "Membranen ligger plant rundt hele, og skiva møter nålen.","Legge den opp ned.",ON),
  D26:step("Lokk og skruer","Sett på lokket, fett skruene og skru dem i.","Lokket ligger jevnt.","Skru én skrue helt fast før de andre er i.",ON),
  D27:step("Munnstykke og strips","Sett på munnstykket og ny strips.","Munnstykket sitter fast og står riktig vei.","La stripsen stå løs.",ON),
  D28:step("Tetthetsprøve","Hold tommelen over den løse slangeenden og sug lett i munnstykket.","Undertrykket holder i 5 sekunder.","Koble til trykk før prøven er godkjent.",ON),
  D29:step("Slangen på 1. trinnet","Se etter sprekker i slangen, fett O-ringen i enden, og skru slangen i uttaket merket R med 13 mm fastnøkkel.",
    "8 Nm (manualen fra 1999).","Bruke en annen slange eller et annet uttak.","[POS] s. 6, 14.",`VIKTIG: ${HOSE}`),

  D30:step("Trykket fra 1. trinnet","Mål mellomtrykket før du stiller pusten.",
    "Manualen fra 1999 prøver med 8,5–9 bar fra Poseidons 1. trinn ved 200/300 bar på flaska. 1. trinnet skal ikke gi over 10 bar.","Stille pusten ved et annet trykk.","[POS] s. 6, 41."),
  D31:step("Innpusten: 35–40 mm","Sug langsomt gjennom måleren til luften kommer. Les av der nålen snur.",
    "35–40 mm vannsøyle i vendepunktet. Det er verdien.","Lese av mens luften strømmer for fullt.",TEST),
  D32:step("Still med ventilrøret","Ta ventilen ut av huset. For LAV motstand: skru ventilrøret BORT fra membranen. For HØY: skru det MOT membranen. Sett inn og mål på nytt. Stram stoppskruen til slutt.",
    "Verdien ligger på 35–40 mm, og røret står fast etter at stoppskruen er strammet.","Stille med trykk på og nålen utsatt, eller glemme stoppskruen.",TEST,"Faktagrunnlaget sier ikke hvilken dreieretning som går mot membranen. Tegningen viser derfor bare bort og mot."),
  D33:step("Prøv dusjen","Trykk på dusjen, først åpent og så med hånden over munnstykket.","Sterk luftstrøm åpent. Mindre luft med munnstykket dekket.","Gjøre seg ferdig uten å prøve.",TEST)
};

export const TOOLS=["Flat skrutrekker: ta ut ventilen.","Skrutrekker 3,5 mm: lokkskruene og stoppskruen.","O-ringverktøy.","Holder til ventilhuset og spesialnøkkel til mutteren.","13 mm fastnøkkel: slangen på 1. trinnet.",
  "Prøvefeste for ventilen og et kar med vann.","Mellomtrykksmanometer og måler for pustemotstand.","Fett slik verkstedet har godkjent."];
export const KIT="Servicesettet for Jetstream 2. trinn er Poseidon 3424 (manualen fra 1999). Bekreft nummeret hos forhandleren.";

export const FAULTS=[
  ["2. trinn blåser fritt","Servoventilen, hylsen i innsatsen, tett filter i innsatsen, ventilrøret feil stilt eller bøyd dusjknapp","Prøv ventilen under vann, bytt innsats eller servoventil, og still på nytt","[POS] s. 3–5"],
  ["Tung pust","Bøyd servonål, membranen eller ventilrøret feil stilt","Se etter skade og still røret","[POS] s. 3–5"],
  ["Ingen luft på dusjen","Ventilrøret eller fjæra i knappen","Kontroller røret og fjæra","[POS] s. 3–5"],
  ["Tungt å puste ut","Membranen henger","Rengjør eller bytt","[POS] s. 3–5"],
  ["Lite luft","Filteret i 1. trinnet eller lavt mellomtrykk","Kontroller 1. trinnet","[POS] s. 3–5"],
  ["Vann i munnstykket","Bryteren eller O-ringen under den, membranen eller munnstykket","Se etter sprekker og bytt","[POS] s. 3–5"],
  ["Bryteren virker ikke","Kammen er bøyd eller satt feil på","Ny kam, satt på etter anvisningen","[POS] s. 3–5"]
];
export const STOP=[
  "Du har en annen slange enn den originale med sikkerhetsventil, eller et 1. trinn uten uttaket R. Ventilen åpner ikke ved for høyt trykk. [POS] s. 6–8, 14.",
  "Servonålen er bøyd, eller ventilen bobler etter at den er satt sammen. [POS] s. 41.",
  "Tetningsflatene i ventilhuset eller innsatsen har merker. [POS] s. 10.",
  "Du har ikke settet 3424, holderen, spesialnøkkelen eller måleutstyr."
];
export const UNKNOWN=[
  "Manualen som er lest, er fra 1999. Verkstedets gjeldende Poseidon-rutine og dokumentasjon går foran.",
  "Momenter er ikke oppgitt, bortsett fra 8 Nm for slangen. Dreieretningene og fettypen er heller ikke i faktagrunnlaget.",
  "Faktagrunnlaget sier ikke hvor på slangen sikkerhetsventilen sitter. Tegningen plasserer den midt på slangen.",
  "Tegningene i 3D er egne og forenklet. Innsiden av servoventilen og luftveiene ser annerledes ut i virkeligheten."
];
export const PARTS={
  title:"Deler i Jetstream: hva som byttes",
  intro:"Manualen fra 1999 (s. 11): alle O-ringer byttes, også den i slangen. Servicesettet er 3424.",
  lists:[["byttes","Byttes hver service",["O-ring i slangen (1)","O-ringer på ventilhuset (3, 5)","O-ring på innsatsen (7)","O-ringer på ventilrøret (11, 13)"]],
    ["beholdes","Beholdes når kontrollen er god",["Ventilhus (4) og mutter (8)","Ventilinnsats med hylse og filter (6): byttes ved feil","Servoventil med nål (14): byttes ved feil","Ventilrør (12), stoppskrue (9) og gummiskive (10)","Hus (20), lokk (25), skruer (26) og dusjknapp (27)","Membran med skive (24)","Bryter med skive og kam (18, 19, 21, 22)","Munnstykke (16) og strips (17)"]]],
  note:"Stripsen klippes og må erstattes av en ny. Deler med merker, rifter eller bøyer byttes i tillegg til settet."
};
export const SAYS=step("Det Poseidon skriver om vask av Jetstream","Manualen fra 1999: metalldelene i konsentrert Hempocid (et rensemiddel med fosforsyre) eller 15 % saltsyre i ca. 10 minutter, så god skylling og blåsing tørt. Plast og gummi bare i rent ferskvann, uten løsemidler.",
  "Dette er en manual fra 1999. Syre krever opplæring og verneutstyr, og verkstedets gjeldende rutine bestemmer. Ikke prøv dette hjemme.","Legge plast eller gummi i syre, eller lage egen blanding.",CHECK);
