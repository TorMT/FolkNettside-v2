// The text for the Aqualung Legend and Legend LX first stage, in own words from Aqualung France's service
// manual, rev. 02/2005. Page numbers are that manual's own; its part numbers stand in brackets.
// The American edition differs; its numbers are not shown.
import {step} from "./service-rega.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const K=page=>`[LEG] s. ${page}`;
export const TEXT={
  A0:step("Slik virker trinnet","Flaskelufta kommer inn gjennom DIN-koblingen (oransje) og struper mot setet (15). Membranen (3) og fjæra (7) styrer mellomtrykket (blått). Fjæra står i et tørt kammer (6). Vannet trykker på en ytre membran (13), og stempelet (12) fører trykket inn til fjæra.",
    "Du kan peke på ytre membran, stempel, fjær, membran og sete.","","Generell virkemåte og delelisten i manualen.","Trinnet er overbalansert: mellomtrykket øker litt mer enn vanntrykket. Snittet er forenklet."),
  A1:step("Manual, sett og intervall","Bruk manualen for din modell og årgang. Her er det den franske, rev. 02/2005. Bare for teknikere med opplæring fra Aqualung. Service hvert år uansett antall dykk, hver sjette måned i klorert eller aggressivt vann.",
    "Riktig servicesett: 129009 (fransk nummer), 900014 (amerikansk), for bøyle og DIN.","Blande tall fra den franske og den amerikanske utgaven.",`${K(3)}.`),
  A2:step("Verktøy","Samle alt først. Huset skal aldri i skrustikka: bruk holdeverktøyet (116230) i en HP-port.","Holdeverktøy, seteverktøy (116236), unbrako 8, 6 og 4 mm, 32 mm flat fastnøkkel, 3 mm stang, O-ringpirker, momentnøkkel, manometer 0–25 bar (fransk manual 2005) og Christo-Lube MCG111.",
    "Klemme huset i skrustikka.",`${K(4)}, s. 9, 14.`),

  C1:step("Slanger av","Skru av slangene (mot klokka). La pluggene sitte, men la en HP-port og en MP-port være ledige.","HP-porten til holdeverktøyet og en MP-port til luft er frie.","Skru ut alle pluggene nå.",K(4)),
  C2:step("Hette og ribbeskive","Skru ut hetten (14) med 8 mm unbrako, mot klokka, og ta ut ribbeskiven (11).","Salt eller belegg under hetten.","Bruke tang på krom.",K(4)),
  C3:step("Ytre membran, stempel og avstandsring","Ta membranen (13) av for hånd. Snu trinnet så stempelet (12) faller ut. Skyv av avstandsringen (10).","Hull eller folder i membranen. Stempelet glir lett.","Miste stempelet.",K(4)),
  C4:step("Justeringsskrue og fjær","Skru ut justeringsskruen (9) med 8 mm unbrako, og ta ut skiven (8) og fjæra (7). Skiven kan bli sittende i skruen.","Rust på fjæra.","Glemme skiven inne i skruen.",K(4)),
  C5:step("Tørrkammer","Sett holdeverktøyet i HP-porten og fest det i skrustikka. Skru av tørrkammeret (6) med 32 mm flat fastnøkkel. Ta ut fjærputen (5), og lirk ut skiven (4) med O-ringpirkeren.",
    "Fukt i kammeret betyr at den ytre membranen har lekket.","Rørtang på kammeret.",`${K(4)}, s. 5.`),
  C6:step("Membran og stift","Hold en finger over membranen (3) og gi litt luft i MP-porten, så løsner den. Ta ut pinnestøtten (2), snu huset og la stiften (17) falle ut.",
    "Membranen kastes. Stiften er rett.","Lirke i anleggsflaten, eller gi mye luft.",`${K(5)}, s. 6.`),
  C7:step("Plugg, fjær og HP-sete","Skru ut pluggen (20) med 8 mm unbrako. Ta imot fjæra (19) og HP-setet (18) i hånda.","Sporet i den blå flaten.","La delene falle på benken.",K(5)),
  C8:step("O-ringer og stoppskive","Ta av O-ringen (23). Ta så ut O-ringen (22) og stoppskiven (21) innenfra pluggen.","Riper inne i pluggen.","Stålverktøy inne i pluggen.",`${K(5)}, s. 6.`),
  C9:step("Ta ut setet i huset","Jobb over mykt underlag. Før verktøyet (116236) inn i midthullet fra membransiden, hold det litt på skrå og trykk, så setet (15) går ut. Ta av O-ringen (16).",
    "Kanten på setet: uten hakk kan det brukes igjen.","Trykke med noe annet enn verktøyet.",K(6),"Setet byttes bare om det er skadet."),
  C10:step("DIN-kobling og filter","Skru ut koblingen med 6 mm unbrako og ta av rattet. Skyv ut filteret (26) med en 3 mm stang. Ta ut O-ringen (25) og O-ringen i koblingens front.","Farge og belegg på filteret.","Stikke hull i filteret når det skal brukes til vurdering.",K(6),"Tegningen viser DIN."),
  C11:step("Plugger og gummihus","Skru ut portpluggene med 4 mm unbrako og skyv av gummihuset (24).","Gjenger og tetningsflater i portene.","Blande plugger og O-ringer.",K(6)),

  E1:step("Vask","Bløtlegg metalldelene, og vask i ultralyd med oppvaskmiddel og varmt vann. Fastsittende belegg: hvit eddik.","Belegget er borte.","Eddik på plast, gummi, silikon eller anodisert aluminium.",K(14)),
  E2:step("Skyll og tørk","Skyll 10 minutter i ferskvann eller avionisert vann. Tørk med filtrert luft på lavt trykk og en lofri klut.","Ikke vann i hull og gjenger.","Verkstedluft med olje.",K(14)),
  E3:step("Fett","Smør med Christo-Lube MCG111 i en tynn hinne.","Ingen klumper.","Annet fett.",K(14)),
  E4:step("Nitrox og oksygen","Oksygenrens har en egen framgangsmåte i manualen, med Promoclean TP108 i 5 % blanding. Følg hele den, ikke bare vaskemiddelet.","Rensen er loggført.","Tro at vanlig vask holder.",K(14)),

  M1:step("Gummihus og plugger","Skyv på gummihuset så hullene treffer portene. Sett nye smurte O-ringer (32) på pluggene og skru dem i med 4 mm unbrako. La en HP-port være åpen.","Alle porter går klar av huset.","Sette inn holdeporten full.",K(7)),
  M2:step("Setet i huset","Sett ny smurt O-ring (16) på setet (15). Legg setet med kronen mot plastenden på verktøyet (116236), og trykk det inn i huset.","Kronen vender ut mot HP-setet og er hel.","Sette setet med metall mot kronen.",K(7)),
  M3:step("Stoppskiven i pluggen","Legg stoppskiven (21) i pluggen med den hule siden ut, mot O-ringen. Sett ny smurt O-ring (22) inntil den, og ny O-ring (23) på pluggen.",
    "I snitt: O-ringen ligger i hulningen på skiven.","Snu skiven. Da får O-ringen ingen støtte.",K(7),"Tegningen viser pluggen delt, med delene trukket ut så formen synes."),
  M4:step("HP-sete, fjær og plugg","Sett nytt HP-sete (18) med den blå flaten innover, så det står oppreist. Sett på fjæra (19). Trykk og skru inn pluggen (20) med 8 mm unbrako til 0,5 m.kg, ca. 5 Nm (fransk manual 2005).","Den blå flaten ligger mot kronen.","Overstramme.",K(7)),
  M5:step("Stift og pinnestøtte","Snu trinnet. Sett stiften (17) i midthullet og pinnestøtten (2) oppå. Trykk noen ganger.","Det fjærer som en knapp.","Gå videre om det henger.",K(8)),
  M6:step("Membran, skive og fjærpute","Legg i ny membran (3) og kjenn rundt kanten med en finger. Legg på ny skive (4) og fjærputen (5) med flat side ned.","Membranen ligger jevnt.","Bruke gammel membran eller skive.",`${K(8)}, s. 9.`),
  M7:step("Tørrkammeret først","Skru på tørrkammeret (6) for hånd og stram med 32 mm nøkkel til 2,5 m.kg, ca. 25 Nm (fransk manual 2005). Fjæra settes i etterpå.","Kammeret er strammet før fjæra går inn.","Følge rekkefølgen i den amerikanske utgaven med de franske tallene.",K(8)),
  M8:step("Fjær, skive og justeringsskrue","Sett i fjæra (7) og skiven (8). Skru inn justeringsskruen (9) til 2–3 gjenger fortsatt synes.","To til tre gjenger synlige.","Skru skruen i bunn.",K(8)),
  M9:step("Filter og DIN-kobling","Ny O-ring i fronten av koblingen. Sett filteret (26) inn med den koniske delen innover, og ny O-ring (25). Skru inn med inntaket ned og stram med 6 mm unbrako til 2,5 m.kg, ca. 25 Nm (fransk manual 2005).","O-ringen er ikke klemt.","Filteret feil vei.",`${K(8)}, s. 9.`),

  J1:step("Sett under trykk","Sett manometer 0–25 bar på en MP-port og et 2. trinn som avlastning. Bruk en 200 bar flaske og åpne sakte.","Går trykket raskt over 9,5 bar (fransk manual 2005), er det høytrykkslekkasje: steng og tøm.","Åpne brått.",K(9)),
  J2:step("Still mellomtrykket","Justeringsskruen inn gir høyere trykk, ut lavere. Vri 1/8 omdreining og tøm flere ganger etter hver gang, omtrent 10 trykk på dusjen.",
    "9,5 bar for Legend og LX, 8,5 bar for Legend Supreme og LX Supreme, pluss eller minus 0,5 (fransk manual 2005, ved 160–200 bar). Trykket står i flere minutter; mer enn 0,3 bar stigning er lekkasje.","Godkjenne uten å vente.",`${K(9)}, s. 15.`),
  J3:step("Lukk med trykk på","Sett avstandsringen (10) på med flatene mot flatene, og ribbeskiven (11). Med trykk på: sett i stempelet (12), legg ny ytre membran (13) i sporet og skru inn hetten (14) til 0,4 m.kg, ca. 4 Nm (fransk manual 2005).","Kontroller mellomtrykket en gang til.","Lukke uten trykk på.",K(10)),

  F1:step("Bobletest","Med trykk på, senk trinnet i ferskvann.","Ingen jevn strøm av bobler.","Telle med innestengt luft.",K(10)),
  F2:step("Serviceskjema","Skriv ned modell, serienummer, dato, tekniker, sett, målingene, momentene, manualutgaven og bobletesten.","Ingen tomme felt.","Muntlig overlevering.","Verkstedråd, ikke fra manualen.")
};
const row=(a,b,c)=>[a,b,c,"[LEGUS] s. 11"];
export const FAULTS=[
  row("Mellomtrykket kryper","HP-sete, kronen i setet, O-ring (22), veggen i pluggen, O-ring (16), huset","Tøm, åpne og kontroller. Bytt det som er skadet"),
  row("Ekstern lekkasje eller bulende ytre membran","O-ringer på plugger, membranene, anleggsflaten, løst tørrkammer, O-ring ved inntaket, O-ring på pluggen","Finn hvor det bobler før du åpner"),
  row("Lite luft","Kranen, filteret","Sjekk kran og filter")
];
export const STOP=[
  "Skade på anleggsflaten for membranen eller sprekk i huset.",
  "Kryp eller lekkasje som fortsatt er der etter ny montering.",
  "Du mangler Aqualungs opplæring, manualen, settet eller verktøyet.",
  "Du er i tvil."
];
export const UNKNOWN=[
  "Manualen er fra 2005. Spør forhandler om det finnes en nyere utgave.",
  "Den amerikanske utgaven (rev. 7/2002) har andre momenter og serviceintervall, og sier to ulike ting om tørrkammeret (18–20 ft-lb i teksten s. 8, 25 ± 2 ft-lb i tabellen s. 15). Utgaven for din egen regulator avgjør.",
  "Feiltabellen er hentet fra den amerikanske utgaven, med samme virkemåte.",
  "Tegningene er forenklet. Husets form, portene, hetten og plasseringen av O-ring (23) er ikke i målestokk eller kontrollert mot sprengskissen."
];
export const REPLACED={
  byttes:["Membran (3)","Skive (4)","Ytre membran (13)","O-ring i setet (16)","HP-sete (18)","Stoppskive (21)","O-ringer i og på pluggen (22, 23)","O-ring ved filteret (25)","Filter (26)","O-ringer på portplugger (32)","O-ring i DIN-enden (31)"],
  beholdes:["Sete med krone (15), om det er uskadet","Fjærer (7, 19)","Stift (17) og pinnestøtte (2)","Fjærpute (5) og tørrkammer (6)","Justeringsskrue (9)","Stempel (12), avstandsring (10), ribbeskive (11)","Hette (14), plugg (20)","Hus og gummihus"],
  tekst:"Delene i uthevet skrift i sprengskissen (s. 17) ligger i servicesettet og byttes. O-ringen i DIN-enden (31) byttes også (s. 9).",
  kilde:"[LEG] s. 9, 17."
};
export const SOURCES={
  LEG:["Aqualung France, Service manual Legend first stage, rev. 02/2005 (ligger hos en tredjepart)","https://nanura.wordpress.com/wp-content/uploads/2014/08/aqualung-fs-legend.pdf"],
  LEGUS:["Aqua Lung America, Legend first stage, rev. 7/2002 (ligger hos en tredjepart)","https://sagc-plongee.fr/wp-content/uploads/2014/08/legendfirst.pdf"]
};
