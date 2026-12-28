// The text of the Scubapro S600 second stage, in own words from Scubapro's repair guide of 2003 (read
// 28.12.2026) and Scubapro's fault sheet for the S600. Page numbers are the guide's.
import {step} from "./service-andre-felles.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

export const SOURCES={
  S600:["Scubapro, reparasjonsguide 2003 (lagt ut av en tredjepart)","https://www.manualslib.com/manual/1276197/Uwatec-S600-Configuration-A.html"],
  S600F:["Scubapro, feilsøkingsark for S600 (lagt ut av en tredjepart)","https://www.manualslib.com/manual/1393589/Uwatec-S600.html"]
};
const TOOL="[S600] s. 2.",OFF="[S600] s. 3–9.",CHECK="[S600] s. 10–11.",ON="[S600] s. 11–16.",SET="[S600] s. 17–19.";
const NOTORQUE="Guiden oppgir verken moment eller mellomtrykk.";

export const TEXT={
  B3:step("Åpningsmotstand","Mål hvor stort sug som skal til før luften kommer, med en måler for pustemotstand, før du åpner noe.",
    "Scubapro oppgir 1,0–1,4 tommer vannsøyle (2,5–3,5 mbar) for S600.","Gjette med munnen og kalle det en måling.",SET),
  F3:step("Pustemotstand og pust","Mål åpningsmotstanden, og pust så rolig og så dypt.",
    "2,5–3,5 mbar (guiden fra 2003). Jevn luft og ingen susing.","Bare trykke på dekselet.",SET),

  Virker:step("Slik virker S600","Luften kommer gjennom slangen til dysa. Setet på ventilen ligger mot dysa og holder igjen. Når du puster inn, går membranen inn og trykker på armen. Armen drar ventilen bort fra dysa, og luften strømmer til munnstykket. Litt luft går gjennom ventilen til balansekammeret bak og tar det meste av kraften, så fjæra kan være svak.",
    "Følg bevegelsen: membran, arm, ventil, luft.","Tro at dysa bare er en stuss. Den og balanseskruen bestemmer hvor tungt trinnet er.","[S600] s. 2–19. Forklaringen bygger på delene i guiden og allment kjent teori.",
    "Ventilen er balansert og åpner nedstrøms. Tegningen er skåret gjennom, forenklet og med overdreven bevegelse."),
  Deler:step("Delene i S600","Legg delene i den rekkefølgen de kommer ut: slangen, dekselet, membranen, luftrøret og så delene inne i røret.",
    "Alle delene ligger der. O-ringene og setet (merket) byttes.","Blande gamle og nye O-ringer.",OFF,
    "Tegningen viser S600 med løst balansekammer bak fjæra. En annen utførelse har kammeret skrudd inn i rattet, og S550 har en plugg i stedet for rattet."),

  D1:step("Slangen og motmutteren","Skru av slangen, og så motmutteren der slangen satt.","Gjenger og tetningsflater uten merker.","Bruke tang på mutteren.",OFF,NOTORQUE),
  D2:step("Pinnen i dekselet","Skyv dekselpinnen ut INNENFRA med et spisst verktøy.","Pinnen kommer ut uten at dekselet får merker.","Dra i pinnen utenfra.",OFF),
  D3:step("Deksel og membran","Ta av dekselet i to deler, glideskivene og membranen.","Membranen er hel og uten sprekker.","Miste glideskivene.",OFF),
  D4:step("Stoppklipsen","Ta stoppklipsen av rattet.","Klipsen er rett og hel.","Bøye den ut av form.",OFF,"Har trinnet balansekammeret i rattet, skrus rattet noen omdreininger inn først."),
  D5:step("Luftrøret ut","Trykk armen ned og ta luftrøret ut av huset.","Røret glir ut uten motstand.","Dra hardt med armen oppe.",OFF),
  D6:step("Rattet av røret","Ta rattet av enden på luftrøret. La pustrattet bli sittende inntil videre.","Gjengen er hel.","Ta av pustrattet nå.",OFF,
    "Faktagrunnlaget er knapt om hvordan rattet og balanseskruen henger sammen. Tegningen viser dem i et endestykke på røret."),
  D7:step("Dekkskruen i rattet","Skru ut dekkskruen i rattet med en stjerneskrutrekker, og ta O-ringen.","Sporet og gjengen er hele.","Bruke feil skrutrekker så sporet ødelegges.",OFF),
  D8:step("Ventil, fjær og balansekammer","Ta ventilen, fjæra og balansekammeret ut av røret.","Stammen og kammeret uten riper.","Pirke i tetningsflater med metall.",OFF),
  D9:step("Pustratt og balanseskrue","Skru pustrattet MED klokka til det er fritt, og ta det av. Skru så balanseskruen MED klokka ut med en 3 mm urmakerskrutrekker.",
    "Begge går jevnt.","Skru pustrattet mot klokka med makt.",OFF),
  D10:step("Setet og O-ringene","Ta setet og O-ringen av ventilen, og O-ringen av balansekammeret. La armen sitte hvis den ikke må av.","Ingen merker på ventilen.","Ripe sporene.",OFF),
  D11:step("Dysa","Skru ut dysa med universalverktøyet og skyv den ut med en trepinne. Ta av O-ringen.","Kanten mot setet er skarp og hel: ingen hakk.","Skyve den ut med metall.",OFF),
  D12:step("O-ringen på røret","Ta O-ringene av luftrøret.","Sporene er rene og hele.","Skjære i sporet.",OFF),

  D13:step("Kontroll før montering","Se over faste O-ringer og fett dem. Se over eksosventilen, midtstykket i eksosdekselet og pinnen. Vingen i munnstykket kan vris.",
    "Hakket i vingen mot baksiden av membranen gir mest virkning.","Montere en skadet eksosventil.",CHECK),
  D14:step("Balanseskruen inn","Skru balanseskruen inn MOT klokka med 3 mm skrutrekker, og sett pustrattet på.","Gjengen tar lett fra start.","Skru den skjevt inn.",ON),
  D15:step("Dysa inn","Sett ny, fettet O-ring på dysa, skyv den inn, og skru ÉN omdreining med universalverktøyet.","Én omdreining. Resten stilles på prøving.","Skru dysa helt inn.",ON),
  D16:step("Nytt sete og nye O-ringer","Sett nytt sete og ny O-ring på ventilen og ny O-ring på balansekammeret. Fett O-ringene.","O-ringene ligger uvridd i sporene.","Bruke gamle O-ringer eller gammelt sete.",ON,"Christo-Lube 41.047.000 (guiden fra 2003)."),
  D17:step("Ventil, fjær og kammer inn","Sett ventilen inn så føttene ligger på armen, så fjæra og balansekammeret.","Armen står opp og fjærer lett.","Sette ventilen inn vridd, så føttene ikke treffer armen.",ON),
  D18:step("Rattet på røret","Sett rattet på enden av luftrøret.","Det sitter helt inne.","Klemme O-ringer i gjengen.",ON),
  D19:step("Røret i huset","Sett luftrøret i huset, med O-ringene på, og skru på motmutteren.","Røret ligger helt på plass.","Tvinge røret inn skjevt.",ON,NOTORQUE),
  D20:step("Stoppklipsen","Trykk stoppklipsen inn.","Rattet sitter fast og går rundt.","Glemme klipsen.",ON),
  D21:step("Membran, deksel og pinne","Se over membranen og legg den i, så glideskivene, dekselet og pinnen.","Membranen ligger plant, og pinnen er helt inne.","Klemme membranen skjevt.",ON),
  D22:step("Slangen på","Skru på slangen med O-ringen.","Slangen er uten sprekker, og O-ringen ny.","Stramme hardt.","[S600] s. 17.",NOTORQUE),

  D23:step("Stopp susingen med dysa","Sett justeringsverktøyet mellom slangen og røret, sett på trykk og skru dysa til det slutter å blåse.","Helt stille.","Skru langt forbi der det blir stille.",SET),
  D24:step("Still balanseskruen","Bruk 3 mm skrutrekkeren gjennom rattet. MOT klokka gir lettere pust, MED klokka tyngre.",
    "Åpningsmotstanden nærmer seg 1,0–1,4 tommer vannsøyle.","Skru mye om gangen.",SET),
  D25:step("Dekkskruen på","Sett dekkskruen med O-ring i rattet.","Skruen ligger helt inne.","Glemme O-ringen.","[S600] s. 3–9, 17–19."),
  D26:step("Kontroller pustemotstanden","Mål åpningsmotstanden en gang til.","1,0–1,4 tommer vannsøyle (2,5–3,5 mbar). Ingen susing.","Godkjenne uten å måle.",SET)
};

export const TOOLS=["O-ringkroker av messing.","Universalverktøy 43.040.000.","3 mm urmakerskrutrekker og stjerneskrutrekker.","Spisst verktøy til pinnen og en trepinne til dysa.",
  "Pneumatisk justeringsverktøy.","Blåsepistol, matte og Christo-Lube 41.047.000.","Måler for pustemotstand."];
export const KIT="Faktagrunnlaget oppgir ikke nummer på servicesettet for S600. Spør en Scubapro-forhandler og oppgi modell og utførelse.";

export const FAULTS=[
  ["Lekker sakte","Dysa eller balansekammeret, ventilen, en O-ring, setet, fjæra eller for høyt mellomtrykk","Kontroller mellomtrykket, så dyse og sete","[S600F] s. 1–3"],
  ["For lett, blåser lett av","Balansekammeret","Still balanseskruen, se over O-ringen","[S600F] s. 1–3"],
  ["Tung å puste i","Rattet skrudd inn, lavt tilførselstrykk (under ca. 100 bar), dysa eller balansekammeret","Sjekk ratt og tilførsel før du åpner","[S600F] s. 1–3"],
  ["Kraftig, ujevn strøm","Ventilen, setet, fjæra, dysa eller rattet","Se over delene og still på nytt","[S600F] s. 1–3"]
];
export const STOP=[
  "Du har ikke nytt sete og nye O-ringer til akkurat denne utførelsen.",
  "Dysa har hakk eller riper i kanten mot setet. [S600] s. 10–11.",
  "Du mangler justeringsverktøyet eller måleren for pustemotstand. [S600] s. 2, 17–19.",
  "Trinnet er en annen utførelse enn guiden du leser."
];
export const UNKNOWN=[
  "Guiden som er lest, er fra 2003. Verkstedets gjeldende Scubapro-rutine går foran.",
  "Momenter og mellomtrykk er ikke oppgitt i guiden. Settnummer er ikke i faktagrunnlaget.",
  "Dreieretning er bare oppgitt for pustrattet og balanseskruen. Ellers viser tegningen ingen retning.",
  "Hvordan rattet, balanseskruen og røret henger sammen er forenklet. Tegningene i 3D er egne og ikke i mål."
];
export const PARTS={
  title:"Deler i S600: hva som byttes",
  intro:"Guiden fra 2003: ventilsetet, O-ringen på ventilen, O-ringen på dysa og de bevegelige O-ringene byttes.",
  lists:[["byttes","Byttes hver service",["Sete","O-ring på ventilen","O-ring på dysa","O-ring på balansekammeret og andre bevegelige O-ringer"]],
    ["beholdes","Beholdes når kontrollen er god",["Luftrør, dyse, ventil, fjær og balansekammer","Arm","Rattet med balanseskrue, pustratt og dekkskrue","Stoppklips, motmutter og slange","Deksel, glideskiver, membran og pinne","Hus, eksosventil, eksosdeksel, vinge og munnstykke","Faste O-ringer: se over og fett"]]],
  note:"Deler med hakk, riper eller sprekker byttes i tillegg."
};
export const SAYS=step("Vask av S600","Faktagrunnlaget fra guiden har ikke en egen vaskeoppskrift for dette trinnet. Bruk verkstedets rutine for Scubapro, og tørk delene før montering.",
  "Spør en Scubapro-forhandler om rensemiddel og O2-krav.","Gjette på syre eller løsemidler.",TOOL);
