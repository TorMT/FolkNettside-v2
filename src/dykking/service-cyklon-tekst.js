// The text of the Poseidon Cyklon 5000 / 300 second stage, in own words from Poseidon's service manual of
// 1999 (read page by page, 28.12.2026). Page numbers are those of the manual's list of contents.
import {step} from "./service-andre-felles.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

export const SOURCES={
  POS:["Poseidon, servicemanual 1999 (lagt ut av en tredjepart)","https://blutimescubahistory.com/web/sites/default/files/Istruzioni_Tecniche/Poseidon%20manual_0.pdf"]
};
const PARTS_="[POS] s. 47–54.",OFF="[POS] s. 48–50.",WASH="[POS] s. 51.",ON="[POS] s. 52–56.",SET="[POS] s. 93–94.",DATA="[POS] s. 46.";

export const TEXT={
  B3:step("Åpningsmotstand","Mål hvor stort sug som skal til før luften kommer, med en måler for pustemotstand, før du åpner noe.",
    "Manualen fra 1999 oppgir høyst 40 mm vannsøyle på innpust ved 115 liter i minuttet for Cyklon 5000.","Gjette med munnen og kalle det en måling.",DATA),
  F3:step("Pustemotstand og pust","Mål innpust og utpust, og pust så rolig og så dypt.",
    "Manualen fra 1999 (Cyklon 5000): innpust høyst 40 mm vannsøyle ved 115 l/min, utpust høyst 20 mm. Jevn luft og ingen susing.","Bare trykke på dusjen.",DATA),

  Virker:step("Slik virker Cyklon","Slangen kommer inn i den ene enden av et rett rør, membranene sitter i den andre. Når du puster inn, går innåndingsmembranen inn. Styringen midt på den flytter en bøyd stang som går gjennom hele røret. Stangen vipper stempelet, så gummiplaten slipper setet på den ene siden. Luften går gjennom setet, forbi stempelet og ut i røret til munnstykket.",
    "Følg bevegelsen: membran, stang, stempel, luft. Mellom stangen og ventilen er det ca. 1 mm klaring, så membranen går litt før noe skjer.",
    "Tro at den virker som andre 2. trinn med en arm under membranen. Her er det en lang stang og et stempel som vipper.","[POS] s. 46–54, 93–94. Forklaringen bygger på delene og figurene i manualen og allment kjent teori.",
    "Ventilen åpner nedstrøms: blir mellomtrykket for høyt (ca. 14 bar, manualen fra 1999), åpner den selv og slipper ut luft. Tegningen er skåret gjennom, bevegelsen er overdrevet, og hvordan stangen ligger an mot stempelet er forenklet."),
  Deler:step("Delene i Cyklon","Legg delene i den rekkefølgen de kommer ut: slangen, membranhuset, ventilen og røret.",
    "Alle delene ligger der, og de små ligger i egne rom.","Blande gamle og nye O-ringer.",PARTS_,"Hver service byttes alle O-ringer, også den i slangen, og gummiplaten på stempelet. Settet har nummer 3551."),

  D1:step("Slangen av","Skru slangen av med en 17 mm fastnøkkel og ta O-ringen ut av slangeenden.","Skader i gjengene og i sporet til O-ringen.","Bruke tang på mutteren.",OFF),
  D2:step("Membranhuset av røret","Ta hele membranhuset av enden på røret. Stangen blir stående igjen i røret.","At stangen ikke henger igjen i styringen på membranen.","Dra skjevt og bøye stangen.",OFF),
  D3:step("Liten låsering, eksosdeksel og eksosmembran","Lirk ut den lille låseringen med en liten skrutrekker. Ta av det slissede eksosdekselet og den flate eksosmembranen.",
    "Membranen: hull, sprekker og ujevnheter.","Stikke skrutrekkeren inn i membranen.",OFF),
  D4:step("Stor låsering","Støtt huset på en kant og lirk ut den store låseringen med en syl.","At flaten der eksosmembranen ligger, er uten merker.","La flaten for eksosmembranen ligge mot noe som riper.",OFF),
  D5:step("Frontdeksel og innåndingsmembran","Ta ut dekselet og så innåndingsmembranen. Dusjknappen blir sittende hvis den er hel.",
    "Membranen er jevn og uten sprekker, og styringen midt på er hel.","Dra i membranen med spisst verktøy.",OFF),
  D6:step("Lavtrykksventilen ut","Skru av koblingsringen. Ta lavtrykksventilen ut av røret, og la stangen følge forsiktig etter.",
    "Stangen går fri gjennom røret.","Rykke ventilen ut, så stangen bøyes.",OFF),
  D7:step("Strips, munnstykke og O-ring","Klipp stripsen, ta av munnstykket og ta O-ringen av den ene enden av røret.","Munnstykket: bitt og rifter.","Skjære i røret eller i munnstykket.",OFF),
  D8:step("Låsepinne, stang og O-ring","Vri den lille bøylen (låsepinnen) og trekk den ut. Ta av stangen. Ta O-ringen av den andre enden av røret.",
    "Leddet på stangen går lett. En bøyd tapp på stangen betyr ny stang.","Rette ut en bøyd stang eller tapp.",OFF),
  D9:step("Ventilsetet","Skru ut setet med en 8,5 mm bred skrutrekker. Legg det fra deg med tetningskanten OPP.",
    "Tetningskanten er skjør: ingen hakk eller riper.","Legge setet på kanten, eller bruke en smal skrutrekker som sklir.",OFF),
  D10:step("Stempel og fjær","Ta ut stempelet og fjæra. La den gamle gummiplaten sitte på til den nye skal på, så flaten den ligger mot, er beskyttet.",
    "Kuleleddet på stempelet vipper og dreier.","Pirke av gummiplaten nå.",OFF),
  D11:step("O-ringen på setet, og ejektorhylsen","Ta O-ringen av setet. Ejektorhylsen blir sittende hvis den kan vris til enhver stilling uten å gå fritt.",
    "Hylsen holder seg der du setter den.","Ta av en hylse som er god.",OFF),

  D12:step("Ejektorhylsen på","Er hylsen tatt av, trykkes den på ventilhuset slik at spaltene blir svært små.","Hylsen går stramt nok til å stå, men kan vris.","Trykke den skjevt på, så spaltene åpner seg.",ON),
  D13:step("O-ring på setet","Sett den nye O-ringen på ventilsetet.","O-ringen ligger uvridd i sporet.","Trekke den over tetningskanten.",ON),
  D14:step("Olje på kuleleddet","Ha olje på kuleleddet i stempelet og vipp det fram og tilbake.","Stempelhodet vipper lett i alle retninger.","La leddet gå tørt.",ON),
  D15:step("Ny gummiplate","Pirk av den gamle gummiplaten med en syl, gjør flaten ren og sett på den nye.","Flaten er ren, og platen ligger plant.","Ripe flaten under platen.",ON),
  D16:step("Fjæra på stempelet","Træ fjæra på stempelet og ha på litt olje.","Fjæra ligger rett an mot hodet.","Glemme fjæra eller sette den skjevt.",ON),
  D17:step("Stempelet i ventilhuset","Sett stempelet inn i huset med den flate siden av stammen opp.","Stammen går gjennom hullet i enden av huset.","Tvinge inn hodet skjevt.",ON),
  D18:step("På dor: press sammen og hold","Sett stempelet på en dor i en kloss. Trykk ventilhuset ned så fjæra spennes, med flaten på stammen parallelt med sporet i enden. Beveg opp og ned noen ganger. Hold stempelet med en O-ringkrok gjennom hullet.",
    "Stempelet glir lett, og flaten står riktig.","Slippe fjæra før kroken holder.",ON),
  D19:step("Setet inn","Fett O-ringen og gjengen på setet, og skru det inn med 8,5 mm skrutrekker til kroken løsner.","Gjengen tar lett fra start.","Skru setet hardt i bunn. Det stilles inn senere.",ON,
    "Manualen oppgir ikke fettype i faktagrunnlaget som er brukt her."),
  D20:step("Stangen og låsepinnen","Sett stangen på plass, stikk låsepinnen gjennom og vri den 90 grader, så den låses.","Pinnen står låst, og stangen går lett.","Glemme å vri pinnen.",ON),
  D21:step("O-ring, munnstykke og strips","Sett O-ring på røret, ha olje på leddene, og sett på munnstykket og ny strips.","Munnstykket sitter fast og står riktig vei.","La stripsen stå løs.",ON),
  D22:step("Ventilen inn i røret","Sett O-ring på den andre enden av røret og fett begge gjengene. Sett ventilen inn med hakket mot kilen i røret, og skru på koblingsringen.",
    "Hakket ligger i kilen, så ventilen ikke kan vri seg.","Skru på ringen med ventilen vridd.",ON,"Ringen strammes først etter tetthetsprøven."),
  D23:step("Grovstill stanga","Hold regulatoren loddrett. Skru setet til det høyeste punktet på stangen står i flukt med åpningen på røret.",
    "Stangtoppen i flukt med rørenden (manualen fra 1999, s. 54).","Sette på membranhuset med en stang som stikker langt ut.","[POS] s. 54."),
  D24:step("Dusjknappen i dekselet","Skru dusjknappen inn i frontdekselet.","Knappen går lett inn og ut.","Sette dekselet i uten knappen.",ON),
  D25:step("Innåndingsmembran og deksel","Legg innåndingsmembranen i, og få leppen ned i sporet med et butt verktøy. Sett på dekselet.",
    "Leppen ligger i sporet hele veien rundt. Sporet er rent og UTEN fett.","Fette sporet, eller bruke spisst verktøy.",ON),
  D26:step("Stor låsering med presseverktøy","Press den store låseringen ned til det klikker, og kontroller at den er helt inne.","Ringen ligger i sporet hele veien.","Stole på klikket uten å se etter.",ON),
  D27:step("Eksosmembran, deksel og liten ring","Legg eksosmembranen flatt, sett på eksosdekselet og den lille låseringen.","Membranen ligger plant rundt hele.","Klemme en brett i membranen.",ON),
  D28:step("Membranhuset på røret","Sett membranhuset på røret og før stangen inn i styringen midt på membranen.","Stangen står i styringen. Trykk på dusjen og kjenn at luftveien virker.","Sette huset på med stangen ved siden av styringen.",ON),
  D29:step("Tetthetsprøve","Hold tommelen over slangeenden på ventilen og sug lett i munnstykket.","Undertrykket holder i minst 5 sekunder.","Sette på slangen før prøven er godkjent.",ON),
  D30:step("Slangen på","Fett O-ringen til slangen, sett den i slangeenden og skru på slangen. Stram koblingsringen etter prøven.",
    "Slangekoblinger: 8 Nm (manualen fra 1999, Cyklon 5000).","Stramme på gefühl med lang nøkkel.","[POS] s. 46, 52–56."),

  D31:step("Tett på prøvebenken","Koble til lavtrykksventilen på prøvebenken. Ventilen skal være helt tett.",
    "Cyklon 5000: prøves ved 11,5–12,0 bar. Cyklon 300: ved 12–12,5 bar (manualen fra 1999). Dette er prøvetrykk, ikke innstillingen av 1. trinn.","Prøve med lavere trykk og tro at det holder.",SET),
  D32:step("Klaring ca. 1 mm","Kontroller klaringen mellom stangen og ventilen, målt på toppen av bøyen. For liten: ventilen tetter ikke. For stor: mindre luft og tyngre pust. Tøm, ta av slangen og vri setet med 8,5 mm skrutrekker: MED klokka (inn) hvis klaringen er for liten, MOT klokka hvis den er for stor.",
    "Ca. 1 mm. Setet er svært følsomt: vri lite om gangen.","Vri setet med trykk på, eller mye om gangen.",SET),
  D33:step("Kontroller på nytt","Sett på slangen og prøv igjen ved arbeidstrykk.",
    "Ca. 10 bar for Cyklon 5000, 10–12,5 bar for Cyklon 300. Manualen fra 1999 regner 9–10 bar (5000) og 8,5–11,5 bar (300) fra 1. trinn i bruk.","Gjøre seg ferdig uten å prøve igjen etter justering.",SET),
  D34:step("Ejektorhylsen","Sett på trykk. Stikk en 3,5 mm skrutrekker inn fra siden gjennom røret. Kanten på vinduet skal utgangsvis stå overfor spalten. Hold 2. trinnet oppreist, trykk på dusjen og slipp. Fortsetter det å blåse, stopper du det med hånden og vrir hylsen den veien pilen på den viser.",
    "Best stilling: vinduet så høyt opp som mulig, rett før den blåser av seg selv.","Vri hylsen til den blåser fritt og la den stå slik.",SET,"Faktagrunnlaget sier ikke hvilken vei pilen på hylsen peker. Tegningen viser derfor ingen dreieretning."),
  D35:step("Steng, tøm og stram","Lukk kranen, tøm regulatoren med dusjen, og stram mutteren moderat.","Ingen susing før du stenger, og slangen er tom etterpå.","Stramme hardt. Moderat er nok.",SET)
};

export const TOOLS=["17 mm fastnøkkel: slangen.","Liten flat skrutrekker og syl: låseringene og gummiplaten.","Skrutrekker 8,5 mm bred: ventilsetet.","Skrutrekker 3,5 mm: ejektorhylsen.",
  "O-ringverktøy, dor i en kloss og presseverktøy for den store låseringen.","Prøvebenk eller mellomtrykksmanometer, og måler for pustemotstand.","Fett og olje slik verkstedet har godkjent."];
export const KIT="Servicesettet for Cyklon 300/5000 2. trinn er Poseidon 3551 (manualen fra 1999). Bekreft nummeret hos forhandleren.";

export const FAULTS=[
  ["2. trinn lekker eller blåser fritt","For liten klaring, hakk i setekanten, slitt gummiplate eller ejektorhylsen står feil","Kontroller klaringen (ca. 1 mm), sete og plate. Still hylsen","[POS] s. 51, 93–94"],
  ["Tung pust og lite luft","For stor klaring","Skru setet litt mot klokka og prøv igjen","[POS] s. 93–94"],
  ["Vann i munnstykket","Membran, O-ring eller munnstykke","Se etter sprekker og ujevnheter, og bytt","[POS] s. 51"]
];
export const STOP=[
  "Stangen eller tappen på den er bøyd og du har ingen ny. Den skal ikke rettes. [POS] s. 51.",
  "Setet har hakk eller riper i tetningskanten. [POS] s. 49–51.",
  "1. trinnet er ikke Poseidons eget, og ingen Poseidon-verksted har kontrollert kombinasjonen. [POS] s. 46.",
  "Du har ikke settet 3551 eller mangler 8,5 mm verktøyet og prøveutstyret."
];
export const UNKNOWN=[
  "Manualen som er lest, er fra 1999. Verkstedets gjeldende Poseidon-rutine og dokumentasjon går foran.",
  "Momenter er ikke oppgitt, bortsett fra 8 Nm for slangekoblinger (Cyklon 5000). Faktagrunnlaget oppgir ikke fettype eller oljetype.",
  "Dreieretningen for gjenger er bare oppgitt for ventilsetet. Ellers viser tegningen vanlig høyregjenge uten pil.",
  "Tegningene i 3D er egne og forenklet. Stangens nøyaktige form, inngrepet mot stempelet og ejektorhylsen ser annerledes ut i virkeligheten."
];
export const PARTS={
  title:"Deler i Cyklon: hva som byttes",
  intro:"Manualen fra 1999 (s. 51): alle O-ringer, også den i slangen, og gummiplaten på stempelet byttes. Servicesettet er 3551.",
  lists:[["byttes","Byttes hver service",["O-ring i slangen (2)","O-ring på setet (6)","O-ringer i begge ender av røret (12)","Gummiplaten på stempelet (7)"]],
    ["beholdes","Beholdes når kontrollen er god",["Koblingsring (4) og ventilsete (5)","Stempel med kuleledd (8) og fjær (9)","Ventilhus (10), låsepinne (11) og ejektorhylse (13)","Stang (14)","Rør (18), munnstykke (16) og strips (17)","Låseringer (19, 25), deksler (20, 24) og dusjknapp (26)","Eksos- og innåndingsmembran (21, 23): byttes ved sprekker eller ujevnheter","Membranhus (22)"]]],
  note:"Stripsen klippes og må erstattes av en ny. Metall som har hakk, riper eller er bøyd, byttes i tillegg til settet."
};
export const SAYS=step("Det Poseidon skriver om vask av Cyklon","Manualen fra 1999: metalldelene i konsentrert Hempocid (et rensemiddel med fosforsyre) eller 15 % saltsyre i ca. 10 minutter, så god skylling og blåsing tørt. Plast og gummi bare i rent ferskvann, uten løsemidler. Sjekk etterpå at sporet for innåndingsmembranen er rent og uten fett.",
  "Dette er en manual fra 1999. Syre krever opplæring og verneutstyr, og verkstedets gjeldende rutine bestemmer. Ikke prøv dette hjemme. Manualen sier ikke hvor mye oksygen 2. trinnet tåler.","Legge plast eller gummi i syre, eller lage egen blanding.",WASH);
