// The text of the Apeks XL4 / XL4+ second stage, in own words from Apeks' technical maintenance manual
// (the edition read states no year). Page numbers are the manual's own. Only what the manual says is
// given as numbers; where it says nothing, the page says so.
export const SOURCES={
  XL4:["Apeks, XL4 / XL4+ technical maintenance manual, utgave uten årstall lest (lagt ut av en tredjepart)","https://www.manualslib.com/manual/2463576/Apeks-Xl4-Second-Stage.html"]
};
const TAKE="[XL4] s. 5–7.",PUT="[XL4] s. 8–10.",SET="[XL4] s. 10–12.",END="[XL4] s. 12.";
const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});
const EFFORT="1,4–1,6 tommer vannsøyle (3,5–4,0 mbar)";
const PRESSURE="9–10 bar (130–145 psi)";

export const TEXT={
  B3:step("Åpningsmotstand","Mål hvor stort sug som skal til før luften kommer.",`${EFFORT} (manualen for XL4).`,"Gjette med munnen og kalle det en måling.",SET),
  F3:step("Åpningsmotstand og pust","Mål åpningsmotstanden slik som før, og pust så rolig og så dypt.",`${EFFORT}. Jevn luft og ingen susing.`,"Bare trykke på dusjen.",SET),

  Virker:step("Slik virker et balansert 2. trinn","Mellomtrykket kommer inn gjennom metallsetet og skyver på gummisetet. Skyttelen har et hull, så luften også når kammeret bak den og skyver andre veien. De to kreftene tar nesten ut hverandre, og fjæra trenger bare å være svak. Når du puster inn, går membranen inn, armen drar skyttelen bort fra setet, og luften går ut under spindelhuset.",
    "Luft foran og bak skyttelen, og en fjær som holder den mot setet.",
    "Blande den med et ubalansert trinn: der virker hele mellomtrykket mot fjæra.",
    "[XL4] s. 20 (delene). Forklaringen av balanseringen er allment kjent teori.",
    "Ingen justerratt for dykkeren. Mikroskruen bak venturiarmen er for teknikeren. Tegningen er skåret gjennom og bevegelsen er overdrevet."),
  Deler:step("Delene i XL4","Legg delene i den rekkefølgen de kommer ut. De røde er de stegene i manualen bytter eller tar av.",
    "Alle delene ligger der, og de små ligger i egne rom.","Blande gamle og nye O-ringer.","[XL4] s. 5–10 og 20.","Hvilke deler settet bytter, står i listen i settet. Følg den."),

  D1:step("Slangen av","Hold mansjetten med 13/16\" nøkkel og skru av slangen med 11/16\" nøkkel, mot klokka.","Gjengene er hele.","Vri på mansjetten i stedet for slangen.",TAKE),
  D2:step("Se over slangen","Se over slangen og pressingene i endene.","Ingen sprekker, buler eller rust.","Bruke om igjen en skadet slange.",TAKE),
  D3:step("Eksosdekselet","Klem sammen eksosdekselet og ta det av.","Dekselet er uten rifter.","Lirke det av med spiss metall.",TAKE),
  D4:step("Klips og munnstykke","Ta av klipsen og munnstykket.","Munnstykket: bitt og rifter.","Skjære i gummien.",TAKE),
  D5:step("Klemringen og dusjknappen","Vri klemringen mot klokka og ta den av med dusjknappen og dusjfjæra.","Fjæra og ringen er hele.","Vri med tang rundt plasten.",TAKE),
  D6:step("Låseringen og membranen","Skru ut låseringen med verktøy RG911161, mot klokka. Ta ut friksjonsringen og membranen.",
    "Membranen: hull, rifter og stiv gummi.","Bruke en skrutrekker i sporene.",TAKE),
  D7:step("Venturiarmen","Still venturiarmen rett opp. Trykk inn tappen med verktøy RG911232, dra armen ut og ta av O-ringen (11).",
    "Tappen er hel.","Trykke tappen for langt inn.",TAKE),
  D8:step("Mansjetten","Skru ut mansjetten med 13/16\" nøkkel, mot klokka.","Gjengene er hele.","Bruke tang på mansjetten.",TAKE),
  D9:step("Koblingen ut","Ta koblingen ut av mansjetten og ta av O-ringen.","Tetteflatene er uten riper.","Miste O-ringen inni mansjetten.",TAKE),
  D10:step("Setet","Stikk 5 mm unbrako inn fra slangesiden og skru setet MED klokka, til det kommer ut i den andre enden.",
    "Tettekanten er hel og rund.","Skru feil vei, eller ripe opp tettekanten.",TAKE),
  D11:step("O-ringene","Ta O-ringene (11 og 13) av setet og koblingen. Et skadet sete kastes.","Sporene er hele.","Bruke spiss metall i sporene.",TAKE),
  D12:step("Spindelhuset ut","Trykk spindelhuset inn i huset med verktøy RG911227 og ta det ut.","Huset er uten sprekker.","Dra i armen.",TAKE),
  D13:step("Armen og skyttelen","Trykk på enden så fjæra gir etter. Ta ut ett bein av armen om gangen, og så skyttelen med fjæra og holderen.",
    "Armen er ikke bøyd.","Ta ut begge beina samtidig.",TAKE),
  D14:step("Gummisetet","Ta gummisetet (17) ut av skyttelen med en negl.","Sporet er helt.","Bruke metall og ripe opp.",TAKE),
  D15:step("O-ringen på holderen","Ta O-ringen (19) av fjærholderen. Den kan sitte igjen i skyttelen. Mikroskruen blir sittende i hylsen.",
    "O-ringen er funnet.","Glemme den igjen i skyttelen.",TAKE),
  D16:step("Eksosventilen","Se over eksosventilen. Ta den bare ut hvis den er slitt.","Ventilen ligger tett og er myk.","Dra ut en god ventil.",TAKE,
    "Kontroll før montering: dusjfjæra ligger an hele veien, tappen på venturiarmen er plan, og hullene og gjengen i spindelhuset er hele (s. 7)."),

  D17:step("Ny eksosventil","Er den byttet: sett den nye i og klipp stammen til omtrent 5 mm.","Ventilen ligger tett hele veien rundt.","Klippe for nær ventilen.",PUT),
  D18:step("O-ring på holderen","Sett ny O-ring (19) på fjærholderen.","O-ringen ligger i sporet uten å være vridd.","Dra den skjevt over kanten.",PUT),
  D19:step("Fjæra og skyttelen","Sett holderen inn i fjæra, og skyttelen i den andre enden.","Fjæra ligger rett.","Sette fjæra skjevt.",PUT),
  D20:step("Hylsen og spindelhuset","Sett hylsen (22) på holderen, og før beina inn i sporene i spindelhuset.","Beina går i sporene.","Presse når beina ikke treffer.",PUT),
  D21:step("Armen i","Trykk pakken inn til den er forbi det trekantede hullet, og sett i ett bein av armen om gangen.","Begge beina sitter.","Bøye armen.",PUT),
  D22:step("Kontroller","Den store finnen på spindelhuset skal peke NED. Armen skal stå rett og gå hele veien, og fjæra skal synes gjennom hullet.",
    "Armen går fritt og kommer tilbake.","Gå videre med en skjev arm.",PUT),
  D23:step("Gummisetet i","Sett gummisetet i skyttelen, helt plant.","Setet ligger i flukt med kanten.","Sette det skjevt.",PUT),
  D24:step("Spindelhuset i huset","Skyv spindelhuset inn i huset fra venturisiden med verktøyet, uten glipe.","Ingen glipe mot huset.","Skyve på armen.",PUT),
  D25:step("O-ringer","Sett ny O-ring (13) på setet og ny (11) på koblingen.","Ringene ligger i sporene.","Rulle dem over gjengen.",PUT),
  D26:step("Setet i koblingen","Sett setet inn i koblingen med gjengen først, og skru med 5 mm unbrako MOT klokka til det bunner. Da er det trukket tilbake.",
    "Setet er helt tilbake.","La setet stå framme. Da trykker det mot gummisetet når koblingen skrus i.",PUT),
  D27:step("Mansjetten over","Tre mansjetten over koblingen med sekskanten først.","Koblingen ligger riktig vei i mansjetten.","Tre den på bakvendt.",PUT),
  D28:step("Skru i huset","Skru mansjetten inn i spindelhuset og trekk til 3 Nm (27 in-lb) med 13/16\" kråkefot på momentnøkkelen.",
    "Mansjetten ligger an.","Trekke til på slump.",PUT),
  D29:step("Setet fram","Skru setet MED klokka til armen synker så vidt under kanten på huset. Knips på armen: den skal sprette tilbake.",
    "Armen ligger rett under kanten.","Skru videre etter at armen har sunket.",PUT),
  D30:step("Membranen","Legg i membranen og friksjonsringen uten bretter.","Membranen ligger helt flatt.","Klemme membranen i en brett.",PUT),
  D31:step("Låseringen","Skru låseringen i for hånd med verktøyet, med klokka, med den flate siden som i manualen. Dra til slutt i puta på membranen.",
    "Membranen går fritt.","Skru skjevt i gjengen.",PUT),
  D32:step("O-ring i slangen","Sett O-ringen i slangen.","O-ringen ligger på plass.","Koble til uten O-ring.",PUT),

  D33:step("Klart for innstilling",`Gjør 1. trinn ferdig først. Mellomtrykket skal være ${PRESSURE}, med 207 bar inn. Sett justerverktøyet RA911123 mellom slangen og koblingen, så sekskanten går inn i setet.`,
    "Mellomtrykket står stille.","Stille 2. trinn før 1. trinn er ferdig.",SET),
  D34:step("Siden GAS FLOW","Trykk armverktøyet RA911116 mot huset med siden GAS FLOW. Det skal gi jevn luft. Gjør det ikke det: skru setet MOT klokka, 1/16 omdreining om gangen, med armen opp.",
    "Jevn luft.","Skru langt om gangen.",SET),
  D35:step("Siden NO GAS FLOW","Snu verktøyet til NO GAS FLOW. Nå skal det ikke komme luft. Gjør det det: skru setet MED klokka, 1/16 om gangen, med armen ned.",
    "Stille.","Godta en svak susing.",SET),
  D36:step("Luften av","Steng lufta og tøm. Dra hjulet på verktøyet tilbake FØR du tar det av.","Hjulet er trukket tilbake.","Ta av verktøyet med sekskanten i setet.",SET),
  D37:step("Slangen på","Skru slangen på koblingen, hold imot på mansjetten, 5 Nm (45 in-lb).","Mansjetten har ikke vridd seg.","Trekke uten å holde imot.",SET),
  D38:step("Åpningsmotstanden",`Mål: ${EFFORT}. Juster med mikroskruen bak venturiarmen (RG911227 eller 2,5 mm unbrako): MOT klokka gir lavere, MED klokka høyere.`,
    "Verdien ligger innenfor.","Stille på setet for å endre motstanden.",SET),
  D39:step("Dusjknappen på","Sett dusjknappen i klemringen med de tre tappene. Sett ringen på klokka 11 og vri med klokka til den låser.",
    "Ringen er låst og knappen går lett.","Sette ringen på uten å låse den.",END),
  D40:step("Venturiarmen i","Sett O-ringen (11) på venturiarmen og trykk den inn med armen rett opp.","Den går fritt rundt.","Tvinge den inn skjevt.",END),
  D41:step("Eksosdeksel og munnstykke","Sett på eksosdekselet, munnstykket og klipsen.","Alt sitter fast.","Glemme klipsen.",PUT,"Manualsidene vi har lest, beskriver ikke dette steget nærmere."),
  D42:step("Sug og hold","Sett tommelen på innløpet, sug på munnstykket og hold.","Det holder tett.","Godkjenne en som slipper inn luft.",END),
  D43:step("Lekkasjeprøven","Sett på 172–207 bar og se etter lekkasje.","Ingen lekkasje.","Godkjenne en regulator som bobler.",END)
};

export const TOOLS=["Fastnøkkel 13/16\": mansjetten (og kråkefot til momentnøkkelen).","Fastnøkkel 11/16\": slangen.","RG911161: verktøy med tre tapper til låseringen.",
  "RG911232: trykker inn tappen på venturiarmen.","RG911227: skyver spindelhuset og stiller mikroskruen.","Unbrako 5 mm: setet.","Unbrako 2,5 mm: mikroskruen.",
  "RA911123: justerverktøy i linje med sekskant.","RA911116: armverktøy (GAS FLOW / NO GAS FLOW).","Momentnøkkel (3 Nm og 5 Nm), manometer og måler for åpningsmotstand."];
export const KIT="Servicesett: Apeks RS135111 (universalsett for 2. trinn).";

export const FAULTS=[
  ["Ingen luft med GAS FLOW","Setet står for langt fram mot skyttelen","Skru setet mot klokka, 1/16 om gangen","[XL4] s. 11"],
  ["Luft med NO GAS FLOW","Setet står for langt tilbake","Skru setet med klokka, 1/16 om gangen","[XL4] s. 11"],
  ["For lett å puste fra","Mikroskruen","Skru mikroskruen med klokka","[XL4] s. 12"],
  ["Tung å puste fra","Mikroskruen","Skru mikroskruen mot klokka","[XL4] s. 12"]
];
export const STOP=[
  "Skader i tettekanten på setet. Det kastes. [XL4] s. 5–7.",
  "Du mangler RA911123, RA911116, momentnøkkel eller måleren for åpningsmotstand. [XL4] s. 10–12.",
  "Den lekker ved 172–207 bar, eller holder ikke når du suger. [XL4] s. 12."
];
export const UNKNOWN=[
  "Utgaven av manualen vi har lest, har ikke årstall. Det kan finnes en nyere.",
  "Hvilke deler i settet RS135111 som byttes, var ikke leselig. Rødt viser O-ringene og gummisetet som stegene håndterer. Følg listen i settet.",
  "Hvilken side av låseringen som skal ned, står bare i figuren. Legg den slik manualen viser.",
  "Påsetting av eksosdekselet og munnstykket er ikke beskrevet i sidene vi har lest.",
  "Tegningene i 3D er egne og forenklet. Huset, ringene, armen og verktøyene ser annerledes ut i virkeligheten."
];
export const PARTS={
  title:"Deler i XL4: byttes og beholdes",
  intro:"De røde er delene stegene i manualen håndterer. Følg listen i settet RS135111.",
  lists:[["byttes","Byttes (følg listen i settet)",["O-ringen i slangen (29)","O-ringene 11 (koblingen og venturiarmen)","O-ring 13 (setet)","O-ring 19 (fjærholderen)","Gummisetet (17)"]],
    ["beholdes","Beholdes når kontrollen er god",["Metallsetet (14), kastes hvis det er skadet","Eksosventilen (25), byttes bare hvis den er slitt","Kobling (10), mansjett (12) og spindelhus (16)","Skyttel (18), fjær (20), fjærholder (21), hylse (22) og mikroskrue (23)","Arm (15) og venturiarm (24)","Membran (6), friksjonsring (5), låsering (4), dusjfjær (3), dusjknapp (2) og klemring (1)","Hus (7), eksosdeksel (26), munnstykke (9) og klips (8)"]]],
  note:"Er et beholdt delnummer skadet, byttes det i tillegg. Tallene i parentes er delnummer på s. 20."
};
