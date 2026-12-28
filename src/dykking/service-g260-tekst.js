// The text of the Scubapro G260 (second stage), in own words from Scubapro's "Maintenance procedure G260",
// revision 03, April 2013 (read page by page, 28.12.2026). Page ranges are the manual's own. The table of
// yearly parts is empty in that copy, so only what the steps themselves say is replaced is named.
export const SOURCES={
  G260:["Scubapro, Maintenance procedure G260, rev. 03, 2013-04 (lagt ut av en tredjepart)","https://angelofarina.it/Public/Scubapro/Maintenance%20procedure%20G260.pdf"]
};
const TAKE="[G260] s. 4–7.",PUT="[G260] s. 8–10.",SET="[G260] s. 11–12.";
const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});

export const TEXT={
  B3:step("Åpningsmotstand","Mål hvor stort sug som skal til før luften kommer, med en måler for åpningsmotstand.",
    "2,5–3,0 mbar (1,0–1,2 tommer vannsøyle, G260-manualen).","Gjette med munnen og kalle det en måling.",SET),
  F3:step("Åpningsmotstand og pust","Mål åpningsmotstanden, og pust så rolig og så dypt.",
    "2,5–3,0 mbar (G260-manualen), jevn luft og ingen susing. Dusjen virker og stopper når du slipper.","Bare trykke på dusjen.",SET),

  Deler:step("Delene i G260","Legg delene i den rekkefølgen de kommer ut, så ingenting blir igjen når regulatoren settes sammen.",
    "Alle delene ligger der, og de små ligger i egne rom.","Blande gamle og nye O-ringer.","[G260] s. 3.","Tabellen over deler som byttes hvert år er tom i denne utgaven av prosedyren."),

  Virker:step("Slik virker et balansert 2. trinn","Luft fra 1. trinn står i innløpsrøret og presser mot setet i ventilen, som dysa stenger. Når du puster inn, går membranen inn og trykker armen ned. Armen drar ventilen bort fra dysa, og luften strømmer ut til deg. Slipper du, skyver fjæra ventilen tilbake.",
    "Kanalen gjennom ventilen: samme lufttrykk kommer inn i balansekammeret bak den. Trykket skyver da omtrent like mye begge veier, så fjæra kan være lett og armen lett å trekke.",
    "Tro at fjæra alene holder mot mellomtrykket. Står dysa eller fjæra feil, lekker det eller puster tungt.","[G260] s. 3 (delene). Forklaringen av balanseringen er allment kjent teori.","Tegningen er skåret gjennom og bevegelsen er overdrevet."),

  D1:step("Slangen av","Skru slangen av innløpsrøret, mot klokka, og ta de to O-ringene av slangen.",
    "Skader i gjengene og i sporene til O-ringene.","Rive i O-ringene med stål og lage riper.",TAKE),
  D2:step("Munnstykket","Ta av munnstykket.","Bitt og rifter.","Verktøy med skarp kant mot gummien.",TAKE),
  D3:step("Pinne, deksel, ring og membran","Ta pinnen ut av huset. Skru av frontdekselet med dekselverktøyet, ta av ringen og løft ut membranen.",
    "Membranen: hull, rifter og stiv gummi.","Skru før pinnen er ute, eller bruke tang på dekselet.",TAKE),
  D4:step("Dusjknapp og fjær","Løsne dusjknappen ved å trykke inn to av de fire tappene, og ta ut knappen og fjæra.",
    "At alle fire tapper er hele.","Bryte knappen ut uten å trykke inn tappene.",TAKE),
  D5:step("O-ring og mutter","Ta O-ringen av gjengen på innløpsrøret. Skru av mutteren med universalverktøyet (43.040.000), mot klokka.",
    "Gjengen på røret er hel.","Ta mutteren med tang.",TAKE),
  D6:step("Innløpsrøret ut","Skyv innløpsrøret ca. 2 cm gjennom huset. Vri det ca. 45 grader med klokka. Vri det så tilbake mens du holder armen nede, og ta røret ut.",
    "Røret går uten motstand når armen er senket.","Dra hardt mens armen står opp. Da bøyes armen.",TAKE,
    "Prosedyren sier ikke hvilken side vridningen er sett fra. Tegningen viser den sett fra slangesiden."),
  D7:step("O-ringer på røret og adapteren","Ta de to O-ringene av innløpsrøret. Ta adapteren og O-ringen dens ut av huset.",
    "Hvilken side adapteren satt på: samme side som slangen.","Blande gamle og nye O-ringer.",TAKE),
  D8:step("Låsepinne og justerratt","Skru justerrattet en halv omdreining INN, så låsepinnen går løs. Ta ut pinnen. Skru så ut rattet og ta av O-ringen.",
    "Pinnen er liten. Legg den i eget rom.","Skru rattet ut med pinnen i.",TAKE),
  D9:step("Plugg og finjusteringsskrue","Ta pluggen ut av rattet. Skru ut finjusteringsskruen med 4 mm unbrako og ta av O-ringen.",
    "Rust og slitte hakk i unbrakohullet.","Bruke en for liten unbrako.",TAKE),
  D10:step("Ventil, fjær og balansekammer","Stikk en liten flat skrutrekker forsiktig gjennom dysa og skyv, så ventilen, fjæra og balansekammeret kommer ut i andre enden. Ta setet og de to O-ringene av ventilen.",
    "Setet: et dypt eller skjevt spor etter dysa. Riper i balansekammeret.","Skyve hardt, eller vri skrutrekkeren mot kanten på dysa.",TAKE),
  D11:step("Dysa","Skru ut dysa med universalverktøyet. Skyv den ut av røret med en pinne av tre eller myk plast, og ta av O-ringen.",
    "Den skarpe kanten mot setet skal være hel og rund.","Bruke metall mot dysa. Et hakk i kanten gir lekkasje.",TAKE),
  D12:step("Arm og hylse","La armen bli sittende med mindre du må av med den. Må den av: sprik bena og løsne én tapp om gangen, og ta av hylsen.",
    "Bena på armen er ikke bøyd.","Ta av armen uten grunn, eller dra begge sider samtidig.",TAKE),
  D13:step("Strømningsbryter og vinge","Ta av strømningsbryteren, ellers får du ikke rengjort innløpsrøret. Strømningsvingen i munnstykkestussen tas bare ut hvis den skal byttes.",
    "Hullet i bryteren og i røret er åpent.","La bryteren sitte under vask.",TAKE),
  D14:step("Eksosdeksel og eksosventil","Ta ut pinnen i eksosdekselet og ta av dekselet. Ta ut eksosventilen bare hvis den skal byttes.",
    "Ventilen ligger tett hele veien og er myk.","Dra i en hel ventil for å se på den.",TAKE),

  D15:step("Eksosventil, deksel og vinge","Er eksosventilen tatt ut, settes en ny i: dra den på plass fra innsiden, med skulderen utenfor holderen og leppen an hele veien. Sett på dekselet og pinnen. Er vingen tatt ut, settes en ny i med ny O-ring, med pilen synlig og pekende mot huset.",
    "O-ringen til vingen skal IKKE smøres.","Sette vingen så pilen peker ut mot munnstykket.",PUT),
  D16:step("Dysa i røret","Sett O-ringen på dysa. Smør gjengen og O-ringen tynt. Skru dysa 3–4 omdreininger inn.",
    "Gjengen tar lett fra start.","Skru dysa i bunn. Den stilles inn til slutt.",PUT),
  D17:step("O-ringer, adapter, hylse og arm","Sett to O-ringer på røret og O-ringen på adapteren. Er hylsen tatt av, brukes en ny. Legg armen på et bord: alle fire ben skal ligge flatt. Gjør de ikke det, byttes armen.",
    "Armen vipper ikke på bordet.","Bøye til en arm som ikke ligger flatt.",PUT),
  D18:step("Strømningsbryter, og slange fra høyre eller venstre","Sett på strømningsbryteren med den trekantede spissen mot rattsiden. Slangen kan komme over høyre skulder (standard) eller venstre. Snu bryteren så innsprøytingshullet vender mot deg når gjengeenden peker til den siden slangen skal komme fra. Adapteren settes på samme side.",
    "Hull, spiss og adapter stemmer med slangesiden du har valgt.","Bytte slangeside og glemme å snu bryteren.",PUT,"Tegningen viser slangen fra høyre."),
  D19:step("O-ringer og sete på ventilen","Sett to O-ringer på ventilen. Legg setet med flat side ned på et rent bord og press ventilen ned på det. Smør O-ringene og mellom dem.",
    "Setet ligger helt inne og rett.","Ta på setets flate med fett eller skitne fingre.",PUT),
  D20:step("Ventil, fjær og balansekammer i røret","Sett fjæra og balansekammeret på ventilen. Hold røret med armen opp, og skyv det hele inn med tappene på ventilen ned, uten å vri. Armen griper ventilen. Kontroller med pinnen på balansekammeret og armen.",
    "Armen følger når du skyver på balansekammeret, og ventilen følger når du trekker i armen.","Vri ventilen på vei inn, så armen ikke griper.",PUT),
  D21:step("Finjusteringsskrue i rattet","Skru finjusteringsskruen inn i justerrattet til ca. 2 mm viser på den andre siden. Sett O-ringen på rattet og smør den.",
    "Ca. 2 mm av skruen synlig.","Skru skruen helt inn. Da er fjæra spent for hardt fra start.",PUT),
  D22:step("Rattet og låsepinnen","Skru rattet ca. 6 omdreininger inn i røret, til låsepinnen går i. Sett i pinnen og skru rattet ut igjen til det holder pinnen fast.",
    "Pinnen kan ikke falle ut, og rattet går lett.","Glemme pinnen. Da kan rattet skrus helt av.",PUT),
  D23:step("Røret i huset","Sett innløpsrøret i huset med armen mot membransiden og innsprøytingshullet mot munnstykket. Sett i adapteren, skru på mutteren moderat stramt og sett O-ringen over gjengen.",
    "Armen står midt under membranen.","Stramme mutteren hardt. Prosedyren oppgir ikke noe moment.",PUT,"Vridningen fra demonteringen er ikke beskrevet for montering."),
  D24:step("Membran, fjær og dusjknapp","Legg membranen flatt i huset. Sett i fjæra og dusjknappen. Skal regulatoren lagres: trykk knappen lett inn og vri den 1/8 omdreining mot klokka. Da løftes setet fra dysa og får ikke dypere spor.",
    "Membranen ligger helt flatt.","Klemme en fold i membranen.",PUT),
  D25:step("Ring, deksel og pinne","Sett ringen på dekselet. Skru på dekselet med dekselverktøyet, still hullene mot hverandre og sett i pinnen.",
    "Ringen går fritt rundt, og pinnen sitter.","Glemme pinnen som låser dekselet.",PUT),
  D26:step("Munnstykke og slange","Sett på munnstykket og slangen.","Slangen på den siden du har bygget regulatoren for.","Stramme slangen med makt.",PUT),

  D27:step("Før innstillingen","1. trinn skal gi 9,3–9,7 bar, og flasken skal ha minst 180 bar (G260-manualen). Skru justerrattet helt ut og sett vingen på maks. Monter justeringsverktøyet mellom slangen og røret. Blås gjennom røret før trykk settes på: går luften gjennom, skru dysa én omdreining med klokka. Åpne så kranen sakte.",
    "Ingen susing når kranen er åpen.","Åpne kranen brått med en dyse som står for langt fra setet.",SET),
  D28:step("Still inn dysa","Finn sporet i dysa med verktøyet. Skru mot klokka til det lekker litt, og så med klokka akkurat til lekkasjen stopper. Trykk på dusjen minst 10 ganger og still på nytt.",
    "Helt stille etter at dusjen er brukt.","Skru videre inn etter at lekkasjen har stoppet. Det gir tung pust.",SET),
  D29:step("Åpningsmotstanden","Mål: 2,5–3,0 mbar (1,0–1,2 tommer vannsøyle, G260-manualen). For høy: skru finjusteringsskruen 1/4 omdreining ut. For lav: 1/4 omdreining inn. Hold rattet stille mens du vrir skruen, og still dysa på nytt hver gang.",
    "Verdien holder seg etter at dusjen er brukt.","La rattet følge med når skruen vris.",SET,"Prosedyren sier ikke når pluggen i rattet settes i igjen. Tegningen viser den ute her."),
  D30:step("Sluttkontroll og verktøyet ut","Dusjknappen skal kunne trykkes 2 mm inn uten at det lekker. Steng kranen og tøm med dusjen. Dra justeringsverktøyet ut av sporet FØR du skrur det av.",
    "Ingen lekkasje, og dysa har ikke flyttet seg.","Skru av verktøyet mens bladet står i sporet. Da vris dysa ut av innstilling.",SET)
};

/** The tools that are special to this second stage, added to the list of the first stage. */
export const TOOLS=["Justeringsverktøy for 2. trinn (41.043.010).","Universalverktøy (43.040.000): mutteren på innløpsrøret og dysa.","Dekselverktøy (43.300.020C): frontdekselet.",
  "Slangeverktøy (43.300.235).","Unbrako 4 mm og 3/32\" kuleende.","Uttrekkere for O-ringer og strømningsvinge.","Måler for åpningsmotstand.",
  "Pinne av tre eller myk plast, og en liten flat skrutrekker.","Christo-Lube MCG111."];
export const KIT="For G260 oppgir prosedyren ikke noe nummer på servicesettet. Butikkene selger 11.261.045 for G250V og G260: kontroller det mot delelisten for din regulator.";

export const FAULTS=[
  ["2. trinn lekker når det trykksettes","Dysa står for langt fra setet","Blås gjennom røret før trykket settes på. Går luften gjennom: dysa én omdreining med klokka","[G260] s. 11"],
  ["Åpningsmotstanden er utenfor 2,5–3,0 mbar","Finjusteringsskruen står feil","For høy: skruen 1/4 ut. For lav: 1/4 inn. Still dysa på nytt etter hver gang","[G260] s. 11–12"]
];
export const STOP=[
  "Du har ikke delelisten for akkurat din regulator, eller mangler verktøyet. [G260] s. 3–4.",
  "Armen ligger ikke flatt på fire ben og du har ingen ny. [G260] s. 8–10.",
  "Dysa har hakk i kanten mot setet, og du har ingen ny."
];
export const UNKNOWN=[
  "Tabellen over årlige servicedeler i G260-prosedyren er tom (s. 8). Settnummeret på siden (11.261.045) er fra butikkene, ikke fra prosedyren.",
  "Utgaven er rev. 03 fra 2013 og er lagt ut av en tredjepart. Det kan finnes en nyere.",
  "Det er ikke oppgitt noe moment for mutteren på innløpsrøret, bare moderat stramt.",
  "Prosedyren som er lest, har ingen oppskrift for vask eller oksygenrens av G260. Vaskefanen bygger på de andre kildene.",
  "Tegningene i 3D er egne og forenklet. Armen, hylsen, strømningsbryteren og justeringsverktøyet ser annerledes ut i virkeligheten."
];
export const PARTS={
  title:"Deler i G260: hva som byttes",
  intro:"Tabellen over deler som byttes hvert år er tom i denne utgaven av prosedyren (s. 8). Se delelisten for akkurat din regulator før du bestiller.",
  lists:[["byttes","Stegene nevner nye deler her",["Eksosventil, når den er tatt ut","Strømningsvinge med ny O-ring, når den er tatt ut","Hylse, når den er tatt av","Arm, når bena ikke ligger flatt"]],
    ["beholdes","Delene prosedyren nevner (s. 3)",["Dusjknapp, deksel og membran","Arm","Innløpsrør og justerbar dyse","Ventil med sete, fjær og balansekammer","Strømningsbryter","Justerratt med finjusteringsskrue og låsepinne","Adapter (høyre eller venstre)","Strømningsvinge","Eksosventil med deksel","Munnstykke"]]],
  note:"O-ringer og andre pakninger er ikke listet her, fordi tabellen mangler."
};
