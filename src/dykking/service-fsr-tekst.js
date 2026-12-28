// The text for the Apeks FSR, in own words from Apeks' manual AP5825 issue 4 (FSR and FST), 2005.
// Page numbers are the manual's own. Numbers in brackets in the text are the manual's part numbers.
import {step} from "./service-rega.js";

const K=page=>`[FSR] s. ${page}`;
export const TEXT={
  A0:step("Slik virker trinnet","Flaskelufta kommer inn gjennom DIN-koblingen (oransje). Ventilen (14) står mot et sete i huset og slipper gjennom bare nok til å holde mellomtrykket (blått). Membranen (9) og fjæra (7) styrer hvor mye. På FSR kan setet (13) tas ut og byttes.",
    "Du kan peke på sete, ventil, membran og fjær før du åpner noe.","","Generell virkemåte for membrantrinn, ikke fra manualen.","Snittet er forenklet. Portene og husets form er ikke i målestokk."),
  A1:step("Manual og servicesett","Bruk manualen for din modell og årgang. Her er det AP5825 utg. 4 fra 2005, for FSR og FST. Bare FSR har uttakbart høytrykkssete; på FST er setet en del av huset.",
    "At trinnet er en FSR, og at det ikke finnes en nyere utgave av manualen.","Bruke tall fra en annen Apeks-manual.",`${K(4)}.`),
  A2:step("Verktøy","Samle alt før du åpner noe. Løsne er alltid mot klokka, stramme med klokka.","Arbeidshåndtak (AT48), C-nøkkel (AT30), seteverktøy (AT53), O-ringpirker (AT54), unbrako 5 og 6 mm, momentnøkkel med 6 mm bits, 11/16\" slangenøkler og manometer (AP0430). 34 mm nøkkel (AT47) trengs bare på Black Pearl, Tungsten og XTX, og 3/4\" bare til bøyle.",
    "Stålverktøy mot O-ringer og tetningsflater.",`${K(4)}, s. 12.`),

  C1:step("Slanger og plugger","Skru av slangene og ta ut O-ringene. Skru ut blindpluggene i MP- og HP-portene med 5 mm unbrako og ta av O-ringene. Skru arbeidshåndtaket i huset og spenn håndtaket i skrustikke.",
    "Krympingene på slangene.","Spenne selve huset i skrustikka.",K(4)),
  C2:step("Balanseplugg og ventil","Skru ut balansepluggen (18) med 6 mm unbrako, mot klokka. Trekk fra hverandre ventil (14), fjær (15) og plugg, og ta tre O-ringer av pluggen.",
    "Spor og riper på ventilen og inne i pluggen.","Lirke O-ringer med stål.",`${K(4)}, s. 5.`),
  C3:step("Endekappe og overføringsstykke","Skru av miljøkappen (1) med C-nøkkelen, mot klokka, og ta ut overføringsstykket (3, 4).",
    "Vann, salt eller belegg innenfor.","Bruke tang på kappen.",K(5)),
  C4:step("Membranklemme, fjær og miljømembran","Skru av membranklemmen (6) med den samme C-nøkkelen. Justeringsskruen og fjæra (7) følger med. Ta den hydrostatiske membranen (2) ut av kappen. På Black Pearl, Tungsten og XTX tas den støpte ringen (5) av først, og klemmen løsnes med 34 mm fastnøkkel, høyst 11 mm tykk.",
    "Rust og groper på fjæra.","Rørtang på klemmen.",K(5)),
  C5:step("Fjærholder og membran","Ta ut fjærholderen (8). Lirk membranen (9) forsiktig ut med O-ringpirkeren.","Anleggsflaten i huset er uten merker.","Sette merke i anleggsflaten.",K(5)),
  C6:step("Løftepinne","Ta ut løftepinnen (10).","Pinnen er rett og glatt.","Miste pinnen.",K(6)),
  C7:step("DIN-kobling og filter","Skru ut koblingen (33) med 6 mm unbrako, og ta av rattet, det koniske filteret (35) og O-ringen. Bøyle: bruk 3/4\" nøkkel og skyv skivefilteret ut med en trepinne.",
    "Farge og belegg på filteret.","Stikke metall gjennom filteret.",K(6),"Tegningen viser DIN."),
  C8:step("Ta ut høytrykkssetet","Jobb over et mykt underlag. Skru huset av arbeidshåndtaket. Før seteverktøyet (AT53) inn gjennom det lille hullet og skyv forsiktig, så setet (13) går ut av bunnen av huset, på samme side som balansepluggen satt. Ta O-ringen av setet.",
    "Setekanten: hakk, riper eller dype spor betyr nytt sete.","Skyve med noe annet enn seteverktøyet, eller miste setet på benken.",K(6),"Setet kan brukes igjen når det er helt. Slitt sete byttes."),

  E1:step("Ultralyd","Vask metalldelene i ultralyd i 6 minutter med en egnet væske, for eksempel Biox.","Belegget er borte.","Saltsyre. Manualen forbyr den.",`${K(13)}, s. 14.`),
  E2:step("Skyll og tørk","Skyll i lunkent ferskvann. Blås tørt med ren luft eller la lufttørke.","Ikke vann i hull og gjenger.","La væsken tørke inn.",`${K(13)}, s. 14.`),
  E3:step("Fett","Smør O-ringene med Christo-Lube MCG-111 i en svært tynn hinne.","Ingen klumper.","Fett på silikongummi.",`${K(13)}, s. 14.`),
  E4:step("Nitrox og oksygen","Fra fabrikken er trinnet for opptil 40 % oksygen. Er det renset, smurt og montert med autorisert sett, godkjenner Apeks opptil 100 %, men bare med hyperfiltrert gass (hydrokarboner under 0,1 mg/m³). Vanlig luft i trinnet opphever det.",
    "Sjekk reglene i ditt land, og at rensen er loggført.","Tro at en vanlig vask er nok for oksygen.",K(14)),

  M1:step("Sett inn høytrykkssetet","Sett ny smurt O-ring (12) på setet (13). Legg setet på seteverktøyet med setekanten mot verktøyet, og trykk det bestemt helt ned i bunnen av boringen. Skru arbeidshåndtaket i huset igjen etterpå.",
    "Setekanten vender ut mot ventilen, og setet ligger helt nede.","Snu setet. Da virker ikke regulatoren.",K(7)),
  M2:step("Filter og DIN-kobling","Sett ny O-ring (23) i fronten av koblingen og ny smurt O-ring (12) i den andre enden. Sett filteret (35) inn gjennom O-ringen. Hold huset med inntaket ned, skru inn for hånd og stram med 6 mm unbrako til 20 Nm (AP5825 utg. 4).",
    "O-ringen ble sittende da filteret gikk inn.","Snu huset så O-ringen faller ut av stillingen.",K(7)),
  M3:step("Løftepinne og membran","Slipp løftepinnen (10) ned i midthullet. Legg i ny membran (9) og kjenn rundt kanten med en finger.","Membranen ligger jevnt hele veien.","Bruke den gamle membranen.",`${K(7)}, s. 8.`),
  M4:step("Fjærholder, fjær og klemme","Legg fjærholderen (8) med flat side ned og fjæra (7) oppå. Skru på klemmen (6) for hånd, og stram med C-nøkkelen til metall mot metall. Black Pearl, Tungsten og XTX: 34 mm nøkkel.",
    "Ingen glipe mellom klemme og hus.","Skjev fjær.",`${K(8)}, s. 9.`),
  M5:step("Ventil og balanseplugg","Sett nye smurte O-ringer (12, 17) utenpå pluggen og (16) inni enden. Sett fjæra (15) på pluggen. Legg ny ventil (14) inn i huset, ned på skaftet til løftepinnen. Skru inn pluggen og stram til 8 Nm (AP5825 utg. 4) med 6 mm unbrako.",
    "O-ringene ligger i sporene og er ikke vridd.","Trekke til uten momentnøkkel.",`${K(9)}, s. 10, 15.`),

  J1:step("Blås gjennom","Bruk vernebriller og hørselsvern. Uten plugger, på en 232 eller 300 bar flaske (AP5825 utg. 4): åpne kranen sakte så rusk blåses ut. Steng.","Ingen står foran portene.","Åpne kranen brått.",K(9)),
  J2:step("Sett under trykk","Sett nye O-ringer på pluggene og skru dem i. Sett et manometer for 0–20 bar på en MP-port, sammen med en avlastningsventil eller et innstilt 2. trinn. Åpne sakte.",
    "Går nålen raskt over 11 bar (AP5825 utg. 4), er det høytrykkslekkasje: steng og tøm.","Trykksette uten avlastning.",K(9)),
  J3:step("Still mellomtrykket","Steng og tøm før du vrir. Justeringsskruen inn gir høyere trykk, ut lavere. Vri 1/8 omdreining om gangen, sett på trykk og trykk dusjen flere ganger etter hver justering.",
    "Målet er 9–10 bar (AP5825 utg. 4).","Vri på skruen med trykk på.",K(9)),
  J4:step("Kontroller at det står","Trykk dusjen 10–15 ganger og la trinnet stå noen minutter. Steng, tøm og sett på trykk igjen.",
    "Fortsatt 9–10 bar. Stiger det mer enn 0,25 bar, er det lekkasje (AP5825 utg. 4).","Godkjenne etter ett blikk på manometeret.",`${K(9)}, s. 10.`),
  J5:step("Lukk det tørre kammeret","Med trykk på: sett overføringsstykket i, legg ny hydrostatisk membran (2) i kappen, skru på for hånd og stram med C-nøkkelen til metall mot metall. Black Pearl, Tungsten og XTX har ikke ny membran her.",
    "Mellomtrykket er fortsatt 9–10 bar (AP5825 utg. 4).","Sette på kappen før trykket er stilt.",K(10)),

  F1:step("Bobletest","Med trykk på, senk trinnet helt i ferskvann.","En jevn strøm av bobler er lekkasje.","Telle med innestengt luft som slipper ut én gang.",K(10)),
  F2:step("Sluttprøve","Med inntakstrykk 150–232 bar: ingen lekkasjer, mellomtrykk 9–10 bar, og høyst 0,25 bar kryp i løpet av 15 sekunder etter tømming (AP5825 utg. 4).",
    "Alle tre holder.","Hoppe over ventetiden.",K(15)),
  F3:step("Serviceskjema","Skriv ned modell, serienummer, dato, tekniker, sett, målingene, momentene, manualutgaven og bobletesten.","Ingen tomme felt.","Muntlig overlevering.","Verkstedråd, ikke fra manualen.")
};
const row=(a,b,c)=>[a,b,c,"[FSR] s. 11"];
export const FAULTS=[
  row("Mellomtrykket kryper, eller 2. trinnet blåser","Ventil (14), sete (13), O-ringen (12) på setet, veggen i balansepluggen, O-ring (16) i pluggen eller (12) på pluggen","Tøm, åpne og kontroller delene. Bytt det som er skadet"),
  row("Ekstern lekkasje eller bulende miljømembran","O-ringer på pluggen, membran (9), anleggsflaten, O-ring (12) i koblingen, løs klemme, O-ring (17)","Finn hvor det bobler. Skadet anleggsflate betyr nytt hus"),
  row("Lite luft","Kranen på flasken, filter (35 eller 21), svært lavt mellomtrykk","Sjekk kran, filter og mellomtrykk")
];
export const STOP=[
  "Skadet anleggsflate for membranen. Huset må byttes. [FSR] s. 11.",
  "Kryp eller lekkasje som fortsatt er der etter ny montering.",
  "Du mangler riktig manual, sett, verktøy eller måleutstyr.",
  "Du er i tvil."
];
export const UNKNOWN=[
  "AP5825 utg. 4 er fra 2005. Det kan finnes nyere utgaver og endrede deler; spør forhandler.",
  "Delelisten med stjerne (s. 18) er fra Tungsten-utgaven. Kontroller den mot settet for din FSR.",
  "Tegningene er forenklet. Portenes plass, husets form og verktøyene er ikke i målestokk.",
  "Trinnet for 2. trinn er ikke med her. Velg en av Apeks-modellene for XTX50."
];
export const REPLACED={
  byttes:["Membran (9)","Hydrostatisk membran (2)","HP-ventil (14)","O-ringer (12, 16, 17, 23, 28, 29)","Konisk filter (35)","Skivefilter (21)"],
  beholdes:["Uttakbart HP-sete (13), byttes om det er slitt","Fjærer (7, 15)","Løftepinne (10)","Fjærholder (8)","Membranklemme (6) og justeringsskrue","Overføringsstykke (3, 4)","Balanseplugg (18)","Hus"],
  tekst:"Stjernemerkede deler i sprengskissen (AP5825 s. 18, Tungsten) byttes. Den hydrostatiske membranen byttes også på vanlig FSR (s. 10).",
  kilde:"[FSR] s. 10, 18."
};
export const SOURCES={FSR:["Apeks, FSR & FST First Stage, vedlikeholdsmanual AP5825 utg. 4, 2005","https://www.commercialdivingservices.co.uk/images/man/REG-APEKS-DS4-Manual.pdf"]};
