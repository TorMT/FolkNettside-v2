// The text of the Mares Abyss 22 Navy II second stage, in own words from Mares Lab's service manual
// (2015, revised 2021). Page ranges are the manual's own S pages. Only what the manual says is given as
// numbers; where it says nothing, the page says so.
export const SOURCES={
  ABY:["Mares Lab, Abyss 22 Navy II, service manual 2015, rev. 2021 (lagt ut av en tredjepart)","https://lowwall.eu5.org/2-abyssnavyii_2021.pdf"]
};
const TAKE="[ABY] s. S2–S3.",PUT="[ABY] s. S6–S9.",TEST="[ABY] s. S10.";
const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});
const EFFORT="3,3–3,5 cm vannsøyle (1,3–1,4 tommer). Brukt som reserve (octopus): 3,5–4,1 cm";
const OTHERS="Tallene gjelder Abyss 22 Navy II. Andre Abyss-utgaver har andre mellomtrykk og andre verdier.";

export const TEXT={
  B3:step("Åpningsmotstand","Mål hvor stort sug som skal til før luften kommer. Les av i det øyeblikket mellomtrykket begynner å falle.",
    `${EFFORT} (manualen for Abyss 22 Navy II).`,"Gjette med munnen og kalle det en måling.",TEST,OTHERS),
  F3:step("Åpningsmotstand og pust","Mål åpningsmotstanden slik som før, og pust så rolig og så dypt.",
    `${EFFORT}. Jevn luft, ingen susing, og dusjen stopper når du slipper.`,"Bare trykke på dusjen.",TEST),

  Virker:step("Slik virker et ubalansert 2. trinn","Fjæra skyver stammen mot slangesiden, så gummiputa tetter mot setet. Mellomtrykket fra slangen skyver den andre veien og prøver å åpne. Fjæra er litt sterkere, så ventilen er lukket. Når du puster inn, går membranen inn og trykker armen ned. Armen drar stammen bort fra setet, og luften går gjennom bypassrøret til munnstykket.",
    "Fjæra lukker. Lufttrykket åpner. Armen trenger bare å dra den lille forskjellen.",
    "Tro at den virker som et balansert trinn. Her er det ikke noe kammer bak ventilen, så mellomtrykket virker rett inn i hvor tungt den puster.",
    "[ABY] s. S5 (delene). Forklaringen av virkemåten er allment kjent teori.",
    "Ingen justerratt for dykkeren. Tegningen er skåret gjennom og bevegelsen er overdrevet."),

  Deler:step("Delene i Abyss 22 Navy II","Legg delene i den rekkefølgen de kommer ut. De røde byttes: de er merket i manualen og følger med settet. Setet er ikke blant dem.",
    "Alle delene ligger der, og de små ligger i egne rom.","Blande gamle og nye O-ringer.","[ABY] s. S5."),

  D1:step("Strips, munnstykke og eksosdeksel","Klipp stripsen, ta av munnstykket og så eksosdekselet.",
    "Munnstykket: bitt og rifter. Stripsen kastes.","Skjære i gummien når stripsen klippes.",TAKE),
  D2:step("Slangebeskytteren","Skyv beskytteren bakover på slangen. Manualen viser verktøyet S-1.",
    "Pinnen på dekselet er hel.","Bryte pinnen på dekselet.",TAKE),
  D3:step("Slangen av","Hold koblingen med én 17 mm fastnøkkel og skru slangen av med en annen, mot klokka. Ta O-ringene 2025 og 106.",
    "Gjengene og sporene til O-ringene er hele.","Bruke bare én nøkkel, så koblingen vrir seg i huset.",TAKE),
  D4:step("Koblingen","Skru koblingen ut av huset med 17 mm nøkkel, mot klokka, og ta av O-ringen 2050.",
    "Gjengene og tetteflaten i huset.","Ta koblingen med tang.",TAKE,"Setet sitter fortsatt inni koblingen."),
  D5:step("Setet","Skru setet ut av koblingen med 5 mm unbrako, fra slangesiden. Ta av O-ringen 2025.",
    "Kanten som gummiputa tetter mot, er hel og rund.","Pirke i tettekanten med spiss metall.",TAKE),
  D6:step("Klemring, deksel og membran","Skru ut skruen i klemringen, sprik ringen og ta den av. Løft av dekselet og membranen.",
    "Membranen: hull, rifter og stiv gummi.","Dra i dekselet mens ringen fortsatt klemmer.",TAKE),
  D7:step("Mutter, skive og arm","Sett verktøyet B-36 inn fra innløpet så fjæra holdes. Skru av låsemutteren med 5,5 mm, mot klokka sett fra mutteren. Ta av skiven og armen, og slipp fjæra sakte ut.",
    "Armen er ikke bøyd.","Skru av mutteren uten å holde imot, så delene spretter.",TAKE),
  D8:step("Stamme, fjær, pute og eksosventil","Ta stammen med fjæra og gummiputa ut gjennom innløpet, og puta ut av stammen. Ta så ut eksosventilen.",
    "Fjæra er rett og uten rust. Setet til eksosventilen er helt.","Ripe opp eksossetet.",TAKE),
  D9:step("Pluggen","Skru ut pluggen på motsatt side med 4 mm unbrako, og ta av O-ringen 106.",
    "Gjengene er hele.","Slitt unbrako som runder hullet.",TAKE),

  D10:step("Fett på O-ringene","Vask delene først (se «Vask og O2-rens»). Ha en tynn hinne silikonfett på de nye O-ringene.",
    "Blank, tynn hinne uten klumper og lo.","Tykt lag fett. Det samler smuss.",PUT),
  D11:step("Ny eksosventil","Dra den nye eksosventilen på plass, og klipp stammen til omtrent halv lengde.",
    "Ventilen ligger tett hele veien rundt.","Klippe for nær ventilen.",PUT),
  D12:step("Pute og fjær på stammen","Sett den nye gummiputa i stammen. Sett stammen med fjæra på verktøyet B-36.",
    "Puta ligger rett og helt inne.","Bruke den gamle puta om igjen.",PUT),
  D13:step("Stammen i huset","Før stammen med fjæra inn i huset. Vri huset litt til stammen finner plassen sin.",
    "Gjengen på stammen kommer ut inne i huset.","Presse hardt når stammen ikke har funnet hullet.",PUT),
  D14:step("Arm, skive og låsemutter","Legg armen i sporet, sett på skiven og skru på den nye mutteren 5–6 hele omdreininger med 5,5 mm, med klokka.",
    "Armen går fritt opp og ned.","Stramme mutteren for hardt.",PUT,"Manualen for Abyss oppgir ikke retningen; dette er en vanlig gjenge."),
  D15:step("O-ring på koblingen","Sett den nye O-ringen 2050 på koblingen.","O-ringen ligger i sporet uten å være vridd.","Rulle den over gjengen uten fett.",PUT),
  D16:step("Setet: til stopp og 4 1/2 ut","Sett O-ringen 2025 på setet. Skru det for hånd inn i koblingen til det stopper, og skru så 4 1/2 omdreininger UT (ca. 2,5 mm).",
    "Tell omdreiningene. Setet er ikke i bunn.","Stramme setet til med kraft, eller glemme å skru det tilbake.",PUT),
  D17:step("Koblingen i huset","Skru koblingen i huset, med klokka, ca. 8 Nm.","Koblingen ligger an og O-ringen er ikke klemt.","Trekke til uten momentnøkkel.",PUT),
  D18:step("Slangen på","Sett O-ringene på slangen. Skru slangen på koblingen med to 17 mm nøkler, ca. 4–4,5 Nm, og skyv beskytteren tilbake.",
    "Koblingen har ikke vridd seg.","Bytte om momentene: koblingen 8 Nm, slangen 4–4,5 Nm.",PUT),
  D19:step("Til 1. trinn","Skru slangen i DFC-porten på 1. trinn. Manualen setter som betingelse at 1. trinn gir 8,7–9,4 bar (127–136 psi) før armen stilles.",
    "Mellomtrykket står stille på manometeret.","Stille armen med et annet mellomtrykk enn manualen bruker.","[ABY] s. S8.",OTHERS),
  D20:step("Membranen","Legg membranen i huset med metallskiven mot armen.","Membranen ligger helt flatt.","Legge membranen feil vei.",PUT),
  D21:step("Deksel og klemring","Sett på dekselet, og klemringen med skruen opp. Skru til.",
    "Dekselet sitter jevnt, og ringen griper hele veien.","Klemme membranen skjevt under dekselet.",PUT),
  D22:step("Armhøyden","Sett 5,5 mm gjennom hullet til pluggen og vri på låsemutteren til luften kommer når dusjknappen er trykket ca. 2 mm inn, og det høres en lett tikking når du rister på regulatoren.",
    "Ca. 2 mm slark på knappen og lett tikking.","Bøye på armen i stedet for å stille mutteren.",PUT),
  D23:step("Pluggen i","Sett ny O-ring 106 på pluggen og skru den i.","Pluggen ligger an.","Trekke pluggen hardt til.",PUT,"Manualen oppgir ikke noe moment."),
  D24:step("Eksosdeksel, munnstykke og varmt vann","Sett på eksosdekselet og legg det i varmt vann i ca. 1 minutt. Sett på munnstykket med ny strips.",
    "Dekselet og munnstykket sitter fast.","Glemme den nye stripsen.",PUT),
  D25:step("Åpningsmotstanden",`Mål: ${EFFORT}. Les av i det øyeblikket mellomtrykket begynner å falle.`,
    "Samme verdi etter at dusjen er brukt noen ganger.","Lese av etter at luften har fått full fart.",TEST),
  D26:step("Juster og prøv tett","Ligger verdien utenfor, stiller du armen en gang til. Steng så kranen, tøm med dusjen og sug på munnstykket.",
    "Det kommer ikke luft inn noe sted.","Godkjenne en regulator som slipper inn luft.",TEST)
};

export const TOOLS=["To fastnøkler 17 mm (B-17): slange og kobling.","Unbrako 5 mm (B-4): setet.","5,5 mm til låsemutteren (B-12): nøkkel, og pipe gjennom plugghullet.",
  "Verktøy som holder fjæra fra innløpet (B-36).","Unbrako 4 mm: pluggen.","Verktøy til slangebeskytteren (S-1).","Skrutrekker til klemringen.","Sidekutter til stripsen.",
  "Momentnøkkel (8 Nm og 4–4,5 Nm).","Silikonfett, mellomtrykksmanometer og måler for åpningsmotstand."];
export const KIT="Servicesett for Abyss 22 Navy II: 46200912.";

export const FAULTS=[
  ["Blåser av seg selv","Gummiputa, setet, mellomtrykket, armhøyden eller fjæra som ligger feil","Kontroller mellomtrykket og armhøyden, se over pute og sete","[ABY] s. S11–S12"],
  ["For lett å puste fra","Mellomtrykket, fjæra, armen eller setet","Mål mellomtrykket. Kontroller at setet står 4 1/2 omdreininger (2,5 mm) ut fra stopp","[ABY] s. S11–S12"],
  ["Tung å puste fra","Armen, flaskekranen, fjæra eller tett filter","Åpne kranen helt, kontroller filteret i 1. trinn, så armhøyden og fjæra","[ABY] s. S11–S12"],
  ["Vibrerer","Membranen, armen eller fjæra","Se over de tre, og at de ligger riktig","[ABY] s. S11–S12"],
  ["Vann inn","Klemringen, eksosventilen eller setet til eksosventilen","Se at ringen klemmer hele veien, og at eksosventilen ligger tett","[ABY] s. S11–S12"]
];
export const STOP=[
  "Skader i tettekanten på setet eller på eksossetet. [ABY] s. S2–S3.",
  "Du mangler verktøyet B-36, momentnøkkel eller måleren for åpningsmotstand. [ABY] s. S2–S10.",
  "Åpningsmotstanden kommer ikke innenfor etter ny justering, eller den suger inn luft. [ABY] s. S10."
];
export const UNKNOWN=[
  "Settet har også en O-ring 2043 som er merket for bytte. Hvor den sitter, er ikke lest ut av tegningen.",
  "Andre Abyss-utgaver har andre mellomtrykk og verdier enn Abyss 22 Navy II.",
  "Manualen er lagt ut av en tredjepart (2015, revidert 2021). Det kan finnes en nyere.",
  "Det er ikke oppgitt noe moment for pluggen eller klemskruen, og ikke hvilken type skrutrekker ringen trenger.",
  "Det er ikke sagt når pluggen settes i igjen. Her står det rett etter at armen er stilt.",
  "Vi har ikke søkt opp butikker som selger servicesettet. Spør en Mares-forhandler.",
  "Tegningene i 3D er egne og forenklet. Huset, dekselet, armen og verktøyene ser annerledes ut i virkeligheten."
];
export const PARTS={
  title:"Deler i Abyss 22 Navy II: byttes og beholdes",
  intro:"De røde rutene i manualens tegning er delene i sett 46200912 (s. S5). Full overhaling hvert år eller etter 100 timer (s. S1), av autoriserte Mares-teknikere.",
  lists:[["byttes","Byttes (i sett 46200912)",["To O-ringer 2025 (setet og slangen)","O-ring 2043","O-ring 2050 (koblingen)","O-ring 106","Gummiputa (47)","Låsemutteren (33)","Eksosventilen (40)","Plaststripsen (43)"]],
    ["beholdes","Beholdes når kontrollen er god",["Setet (21), ikke merket for bytte","Kobling (28), stamme (30) og fjær (31)","Arm (35) og skive (34)","Hus (32) og plugg (20)","Membran (36), deksel (39), klemring (37) og skrue (38)","Eksosdeksel (41), munnstykke (44) og slangebeskytter (46)"]]],
  note:"Er et beholdt delnummer skadet, byttes det i tillegg. Tallene i parentes er delnummer på s. S5."
};
