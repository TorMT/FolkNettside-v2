// The Scubapro MK25 (and MK20) in the service guide: text, tabs, faults and sources. Numbers, order and the
// direction of the adjusting screw are from Scubapro's repair guide of 2003 (read page by page, 28.12.2026);
// the page numbers are the guide's own. What the guide does not say is said not to be in it.
import {esc} from "./dive-part.js";
import {SCENES} from "./service-scener.js";
import {TEXT,FAULTS} from "./service-tekst.js";
import * as skjema from "./service-skjema.js";
import {MK25_SCENES,MK25_REPLACED} from "./service-mk25-scener.js";

const K=page=>`[MK25] s. ${page}`;
const APART=K("3–6"),EDITION="manualen 2003";
const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});
const NOT_IN="ikke fra Scubapros veiledning";
const HOW="Virkemåten er generell kunnskap om balanserte stempeltrinn, ikke fra veiledningen. Delene:";

export const MK25_TEXT={
  V1:step("Stempeltrinn i ro","Dette er et balansert stempeltrinn. Stempelet har et stort hode oppe i kappen og en hul stamme som går ned gjennom huset og ender i en skarp egg, kniveggen. Uten trykk holder fjæra stempelet åpent: det er et gap mellom eggen og høytrykkssetet.",
    "Pilene følger lufta: inn fra flasken, gjennom gapet, opp i den hule stammen til kammeret over hodet og ut i lavtrykksportene. Kammeret rundt fjæra er åpent mot vannet.",
    "Tro at vann i fjærkammeret er en lekkasje. Det skal stå vann der.",`${HOW} ${K(2)}.`,"3D-tegningen er forenklet, og gapet er tegnet større enn det er."),
  V2:step("Trykket lukker","Når kranen åpnes, bygger mellomtrykket seg opp over stempelhodet og skyver hele stempelet mot setet. Fjæra presses sammen, og kniveggen stenger. Puster dykkeren inn, faller trykket, og fjæra og vanntrykket åpner igjen.",
    "Det er selve stempelet som flytter seg. Vannet trykker på samme side som fjæra, så mellomtrykket følger dybden.","Forveksle det med et membrantrinn, der en membran skyver en egen ventil.",`${HOW} ${K(2)}.`),
  V3:step("Eggen mot setet","Kniveggen er ventilen. Den trykkes inn i det myke HP-setet. Stamme-O-ringen mellom to skiver skiller høytrykket fra vannet, og glir mot stammen hver gang stempelet beveger seg.",
    "Kniveggen er merket rødt. Den må aldri berøre verktøy, benk eller metall.","Et hakk du knapt ser i eggen eller i setet gir kryp.",`${HOW} ${K("7–9")}.`),
  V4:step("Stempel og membran","Til venstre stempeltrinnet: ett stempel går helt ned til setet, og vann slipper inn til fjæra. Til høyre membrantrinnet (som Apeks DST): vannet trykker på en membran, og en løftepinne skyver ventilen. Høytrykkssiden og mekanismen er skilt fra vannet av membranen.",
    "Deler, verktøy og rekkefølge for de to typene har lite til felles.","Bruke framgangsmåten for et membrantrinn på et stempeltrinn.",`${HOW} ${K(2)}. Apeks DST er beskrevet i fanene for den.`),

  A1:step("Opplæring","Scubapros veiledning er skrevet for teknikere ved autoriserte verksteder og sier selv at den ikke er et fullt kurs. Gjør jobben bare med opplæring, eller sammen med en som har den.",
    "At den som skal godkjenne regulatoren etterpå er navngitt.","Å lære av video og teste på dykk.",`${K(1)}; oksygenrens i tillegg: [DAN].`),
  A2:step("Riktig veiledning og deler","Veiledningen bak denne siden er fra 2003 og gjelder MK25 og MK20. MK25 EVO og nyere utgaver kan ha andre deler og tall. Finn veiledningen og delesettet for din modell og årgang, og bruk originaldeler.",
    "At modellen din faktisk er dekket. Er du i tvil, spør Scubapro-forhandleren.","Bruke tall fra 2003 på en nyere MK25 uten å sjekke.",K(1)),
  A3:step("Reint arbeidssted","Dekk et eget bord med en matte, godt lys, fritt for olje, fett, støv og lo. Legg delene i rekkefølgen de kommer ut, med stempelet for seg selv på mykt underlag.",
    "Rene hender og avfettet verktøy. Kniveggen har ingenting å støte mot.","La stempelet trille på benken.",`${K(2)} (matte); [EIGA] C3 og D2.`),
  A4:step("Verktøy","Samle alt før du åpner noe.",["Håndtak til 1. trinn: skrus i en HP-port.","Universalverktøy 43.040.000: skrur kappen av huset.","Monteringsverktøy for stamme-O-ringen.",
    "O-ringpirkere av messing.","Unbrakonøkler: 5/32\", 6 mm og 7/32\". Tidlige MK20 bruker også 3/8\".","Skiftenøkkel til seteholderen.","Momentnøkkel og skralle, og 1\" pipe til bøylemutteren.",
    "Mellomtrykksmanometer og justeringsverktøy.","Blåsepistol, matte og Christo-Lube."],"Stålpirk, skrujern eller syl i O-ringsporene.",K(2)),
  A5:step("Manometer for mellomtrykk","Sett et mellomtrykksmanometer på en LP-port. Har det ikke egen avlastningsventil, skal et innstilt 2. trinn stå på når du trykksetter.",
    "At det finnes en vei ut for trykket, og at alle andre porter er plugget. Stiger nålen videre forbi området: steng kranen og tøm.","Trykksette med bare tette plugger og manometer uten avlastning.",`Vanlig verkstedpraksis, ${NOT_IN}.`),
  A6:step("Lys, lupe og bilder","Ha sterkt lys og lupe. Ta bilde før hvert steg og av hver del når den er ute, med retningen synlig. Skivene rundt stamme-O-ringen er ikke like.",
    "Kniveggen, boringen hodet glider i og boringen til setet: ingen hakk eller riper. De er røde i 3D.","Stole på hukommelsen.",`${K(2)} (se over og bytt ved behov).`),
  A7:step("Trykkløst utstyr","Steng kranen, tøm regulatoren til manometeret viser null, og ta den av flasken.","Ingen lyd når du trykker på dusjen.","Løsne en slange eller plugg med trykk på.",K("3")),
  B1:step("Mellomtrykk",`Sett manometer på en LP-port, ha et 2. trinn tilkoblet, åpne kranen sakte, trykk dusjen noen ganger og les av. Noter også flasketrykket.`,
    `8,6–10 bar (125–145 psi), både med ca. 207 bar og ca. 21 bar på inntaket (${EDITION}).`,"Lese av før trinnet har fått arbeide.",K("7–13")),
  B2:step("Kryp","Trykk dusjen, slipp, og følg nålen.","Nålen skal stanse og bli stående. Veiledningen oppgir ingen grense for kryp.","Godta «bare litt» kryp.",`Vanlig verkstedpraksis, ${NOT_IN}.`),
  B4:step("Lekkasje i vann","Med trykk på, senk regulatoren i ferskvann. Fjærkammeret fylles med vann, det er slik det skal være.","Jevn strøm av bobler er lekkasje, merk hvor. Innestengt luft i fjærkammeret som slipper ut en gang teller ikke.",
    "Ta luften fra fjærkammeret for en lekkasje, eller overse jevne bobler derfra: det peker på stamme-O-ringen eller stempel-O-ringen.",`Vanlig verkstedpraksis, ${NOT_IN}.`),
  Deler:step("Byttes og beholdes","Legg delene i rekkefølgen de kommer ut. De røde er merket for årlig bytte i veiledningen. Resten vaskes, ses over og brukes igjen når de er uten skader.",
    "Nye deler ligger klare, en for hver som kastes.","Blande brukte og nye O-ringer.",K("2, 7–11")),

  C1:step("Slanger og plugger av, håndtak på","Skru av slangene og LP-pluggene (5/32\" unbrako). Ta ut en HP-plugg og skru håndtaket i HP-porten.","Ta vare på hvilken port hver slange sto i.","Spenne selve huset i skrustikka.",APART),
  C2:step("Filterholder, fjær og filter","På DIN: løsne filterholderen med 5/32\" unbrako og ta ut holderen, fjæra, filteret og O-ringen.","Farge og belegg på filteret tyder på vann eller rust fra flasken.","Stikke metall gjennom filteret for å få det ut.",APART,"På bøyle er det 1\" pipe på mutteren, så stjerneskive, filter og O-ring. Bøylen er ikke tegnet."),
  C3:step("DIN-kobling og endedeksel","Skru ut DIN-koblingen med 6 mm unbrako, ta av rattet, salen og O-ringen mot huset. Ta så av det svarte endedekselet.","O-ringsporet i huset er uten riper.","Miste salen eller O-ringen uten å se hvor de satt.",APART),
  C4:step("Løsne seteholderen","Hold i håndtaket og løsne seteholderen med skiftenøkkelen.","Nøkkelen har godt tak på flatene.","Bruke tang og skade holderen.",APART,"Tidlige MK20 har i stedet 3/8\" unbrako."),
  C5:step("Seteholder, sete og fjær ut","Skru ut seteholderen. HP-setet med O-ring, fjæra og skivene kommer ut.","Se på avtrykket etter eggen i setet. Boringen setet sitter i skal være uten riper.","Miste en skive, eller lirke i boringen med stål.",APART),
  C6:step("Justeringsskruen ut: med klokka","Justeringsskruen sitter inni seteholderen. Med 5/32\" unbrako skrus den MED klokka for å komme ut. Det er motsatt av det du er vant til.",
    "Skruen går lett. Gjør den ikke det, stopp og se hvilken vei du vrir.","Vri mot klokka med makt, slik du ville løsnet en vanlig skrue.",APART,"3D viser skruen som går ut på innsiden av holderen. Veiledningen oppgir bare dreieretningen."),
  C7:step("Kappen av","Hold i håndtaket og skru kappen med svivelen av huset med universalverktøyet. Trekk dem fra hverandre for hånd.","Ikke vri skjevt: stempelet står ennå inni.","Rørtang på svivelen.",APART,"Universalverktøyet er tegnet forenklet."),
  C8:step("Stempel og fjær ut","Ta stempelet og fjæra forsiktig ut. Stammeforingen følger stempelet.","Kniveggen må ikke røre noe på vei ut. Legg stempelet rett på mykt underlag. Se over boringen hodet glir i.","Legge stempelet med eggen ned, eller holde det i eggen.",APART),
  C9:step("Stamme-O-ringen ut","Med den butte enden av messingpirkeren skyver du O-ringpakken (skive, O-ring, skive med leppe) ut av huset, mot setesiden.","Alle tre delene er ute, og boringen er uten riper.","Bruke spiss ende eller stål, eller skyve feil vei.",APART),
  C10:step("Svivelholderen","Skru svivelholderen ut av kappen med 7/32\" unbrako, og ta av svivelen, skiven og O-ringene.","O-ringsporene på tappen og inni svivelen er hele.","Miste skiven.",APART),

  M1:step("Svivel på kappen","Etter rengjøring: se over og smør O-ringene og skiven. Sett svivelen på kappen og trekk svivelholderen til 8 Nm (manualen 2003; 70 in-lb) med 7/32\" unbrako.",
    "Svivelen går lett rundt. O-ringene her er dynamiske og skal ha riktig smøring.","Tørre O-ringer i svivelen.",K("7")),
  M2:step("O-ringpakken på verktøyet","Smør O-ringen som en dynamisk tetning. Træ pakken på monteringsverktøyet: skiven med leppe først, inn mot verktøyets skulder, så O-ringen, så den flate skiven.",
    "Leppen ligger som på figuren i veiledningen. O-ringen er merket for årlig bytte.","Snu skiven med leppe.",K(7),"Veiledningen merker én del i pakken for bytte; her er det tegnet som O-ringen. Kontroller mot figuren."),
  M3:step("Inn i huset","Skyv pakken på plass i huset med verktøyet.","Skivene og O-ringen sitter rett i bunnen, ingen ting er klemt.","Trykke skjevt så O-ringen skjæres.",K(7),"3D setter den inn fra setesiden, samme vei som den tas ut. Se figuren."),
  M4:step("Snu verktøyet","Vri verktøyet lett, trekk det ut, snu det og sett det inn igjen. Nå styrer det stempelet gjennom stamme-O-ringen.","O-ringpakken ble liggende da verktøyet kom ut.","Sette stempelet inn uten verktøyet. Da kan eggen skjære opp O-ringen og selv bli skadet.",K(7),"Verktøyets form er tegnet forenklet."),
  M5:step("Gjør klar stempelet","Sett nye, smurte O-ringer på stempelet (to stykker, se figuren). Træ på stammeforingen og så hovedfjæra.","O-ringene ligger i sporene uten vridning. Eggen er hel, se med lupe.","Rulle O-ringen over eggen uten å passe på, eller bruke de gamle.",K(8),"3D viser begge O-ringene på hodet. Plassen til den andre er usikker."),
  M6:step("Stempelet inn","Skyv stempelet med fjæra inn i huset mens monteringsverktøyet holdes på plass.","Det går lett og uten hakk. Kniveggen har ikke truffet kanter.","Ta ut verktøyet for tidlig, eller presse stempelet skjevt.",K(8)),
  M7:step("Kappen på","Skru kappen med svivelen på huset mens verktøyet fortsatt står i.","Gjengene tar lett for hånd.","Kryssgjenge, eller å ha tatt ut verktøyet først.",K("7–13")),
  M8:step("Trekk til kappen","Hold i håndtaket og trekk huset mot kappen med universalverktøyet.","Kappen ligger helt inn mot huset. Veiledningen oppgir ikke noe moment.","Finne på et tall, eller slå på verktøyet.",K("7–13")),
  M9:step("Sete, fjær og skive inn","Ta ut monteringsverktøyet. Legg inn nytt HP-sete med ny, smurt HP-O-ring, så fjæra og skiven.","Setet og O-ringen byttes hvert år. Setets myke flate vender mot kniveggen.","Snu setet, eller sette inn det gamle.",K(9),"Kontroller rekkefølgen på fjær og skiver mot figuren. Når verktøyet skal ut, står ikke med ord. Tidlige MK20 har andre skiver."),
  M10:step("Justeringsskruen inn: mot klokka","Sett justeringsskruen i seteholderen med 5/32\" unbrako. Den strammes MOT klokka.","Skruen går lett inn.","Vri med klokka og tro at den sitter.",K(9),"Motsatt av vanlige skruer."),
  M11:step("Seteholderen i huset","Skru i seteholderen og trekk til 15 Nm (manualen 2003; 130 in-lb).","Holderen går på for hånd før du bruker moment.","Skjev gjenge eller for hardt trukket.",K("7–13")),
  M12:step("DIN-koblingen","Sett smurt O-ring mot huset, så salen, rattet og koblingen. Trekk til 30 Nm (manualen 2003; 266 in-lb) med 6 mm unbrako.","O-ringen ligger i sporet. På bøyle skal mutteren også ha 30 Nm.","Trekke uten momentnøkkel.",K("7–13")),
  M13:step("Nytt filter","Sett inn nytt filter, fjæra og filterholderen med O-ringen. Trekk til 4 Nm (manualen 2003; 35 in-lb) med 5/32\" unbrako.","Filteret sitter samme vei som det gamle. Se bildet du tok.","Bruke det gamle filteret.",K("10–11")),
  M14:step("Mellomtrykket","Sett i pluggene i de andre portene, koble til manometer og 2. trinn og åpne kranen sakte. Trykk dusjen flere ganger og les av ved høyt og ved lavt flasketrykk.",
    "8,6–10 bar (125–145 psi) både med ca. 207 bar (3000 psi) og ca. 21 bar (300 psi) på inntaket (manualen 2003).","Måle bare på full flaske.",K("7–13")),
  M15:step("Juster","Steng lufta og tøm regulatoren før HVER justering. Vri så litt på skruen i seteholderen med 5/32\" unbrako, sett på trykk og mål igjen.",
    "Du har stengt og tømt før du vrir. Veiledningen sier ikke hvilken vei som øker trykket, så mål etter hver liten endring.","Vri på skruen med trykk på.",K("7–13"),"Tidlige MK20 justeres med skiver i stedet, ca. 0,35–0,7 bar (5–10 psi) per skive (manualen 2003)."),
  M16:step("Lukk","Sett endedekselet på igjen, og sett i plugger og slanger: lavtrykk i LP-porter, høytrykk i HP-porter.","Mål mellomtrykket en gang til når alt står på.","Bytte om på HP- og LP-port.",K("7–13")),

  E1:step("Sorter","Kast delene som byttes. Skill metall fra gummi og plast. Stempelet legges for seg, så eggen ikke slår mot andre deler.","Bare metall går i kjemisk bad.","Gummi, plast eller silikon i ultralyd eller syre.",`[EIGA]; vanlig verkstedpraksis. Scubapros veiledning har ingen vaskeoppskrift.`),
  E2:step("Grovvask","Vask i lunkent vann med mild såpe og myk børste. Børst ikke eggen.","Fett og salt borte fra spor, gjenger og hullene inn til fjærkammeret.","Stålbørste.",`Vanlig verkstedpraksis, ${NOT_IN}.`),
  E3:step("Ultralyd eller bad","Bruk et middel som tåler forkrommet messing og stål, med konsentrasjon, temperatur og tid fra databladet. Heng eller legg stempelet så ingenting treffer eggen.",
    "Belegget er borte og kromen hel.","Saltsyre, for lang tid i syre, eller stempelet løst i kurven.",`Vanlig verkstedpraksis, ${NOT_IN}.`),
  E4:step("Skyll og tørk","Skyll godt i lunkent ferskvann med en gang, og blås tørt med ren, filtrert luft på lavt trykk eller la lufttørke.","Ikke vann i den hule stammen, blindhull og gjenger.","La rensemiddelet tørke inn.",`[EIGA] 7.1.`),
  E7:{...TEXT.E7,merk:undefined},
  E12:step("O-ringer og fett","Bruk nye O-ringer fra delesettet og Christo-Lube, i en veldig tynn hinne. Egen ren boks til oksygen.","Settet passer din modell og årgang.","Silikonfett eller petroleumsprodukter. Velge O-ring etter farge.",`${K(2)}; [DGX].`),
  E14:step("Hva som ødelegger renheten","Vask på nytt hvis regulatoren har vært brukt med vanlig pusteluft, åpnet, fått feil fett eller du er i tvil.","Gassen den får må være så ren som produsenten krever.","Fylle med vanlig kompressorluft og så bruke rent oksygen.","[DAN]."),
  E15:step("Hvor mye oksygen","Scubapros veiledning fra 2003 sier ikke hvor mye oksygen MK25 tåler. Spør Scubapro-forhandleren, og få svaret skriftlig. Følg reglene der du dykker.",
    "I Europa gjelder egen kobling (M26, EN 144-3) over 22 % oksygen. Regn en standard DIN-regulator som en luftregulator til noe annet er bekreftet.","Tro at oksygenvask gjør en luftregulator godkjent for oksygen.","[EN]; [DIVERNET]."),
  E17:{...TEXT.E17,kilde:"[WIL]; [BSEE]."},

  F1:step("Mellomtrykk som står","Trykksett, trykk dusjen 10–15 ganger, les av og følg nålen.","8,6–10 bar (manualen 2003) og stille nål.","Godkjenne uten å sykle trinnet.",K("7–13")),
  F2:step("Bobletest","Dykk regulatoren i ferskvann med trykk på.","Ingen jevn boblestrøm: se ved svivelen, fjærkammeret, seteholderen og koblingene.","Overse bobler fra hullene inn til fjærkammeret.",`Vanlig verkstedpraksis, ${NOT_IN}.`),
  F4:step("Ny måling senere","La den stå trykksatt noen timer, eller mål igjen neste dag.","Samme mellomtrykk og ingen susing. Et nytt sete kan endre seg litt.","Levere den ut rett etter montering.","Forsiktighetsråd, uten kilde."),
  F6:step("Serviceskjema","Fyll ut: eier, modell (MK25 og årgang), serienummer, dato, tekniker, kontrollør, delesett, flasketrykk, målingene før og etter, moment og utgave av veiledningen, bobletest, pusteprøve, oksygenrens og neste service.",
    "Ingen tomme felt.","Muntlig overlevering.",`${K(2)} (årlig bytte av merkede deler).`)
};

/* ---------- the two types of first stage side by side ---------- */
/* One half: water over the spring or the membrane, the air path in orange, the moving part in white. */
const panel=(x,name,body)=>`<g transform="translate(${x} 0)">${body}<text x="90" y="292" text-anchor="middle">${name}</text></g>`;
const zig=(x,y0,y1,w)=>`M${x} ${y0}`+Array.from({length:6},(_,i)=>`L${x+(i%2?-w:w)} ${y0+(y1-y0)*(i+.5)/6}`).join("")+`L${x} ${y1}`;
export const COMPARE=`<svg class="dy-service-art" viewBox="0 0 400 300" role="img" aria-label="To førstetrinn side om side. I stempeltrinnet beveger hele stempelet seg og kniveggen stenger mot setet, med vann rundt fjæra. I membrantrinnet bøyer en membran seg og en løftepinne skyver ventilen.">
  <style>.dy-mk-move{animation:dy-mk 4s ease-in-out infinite}.dy-mk-flex{animation:dy-mk-flex 4s ease-in-out infinite}.dy-mk-pin{animation:dy-mk 4s ease-in-out infinite}
  @keyframes dy-mk{0%,20%{transform:translateY(0)}55%,80%{transform:translateY(12px)}}@keyframes dy-mk-flex{0%,20%{d:path("M32 118Q90 100 148 118")}55%,80%{d:path("M32 118Q90 136 148 118")}}
  @media(prefers-reduced-motion:reduce){.dy-mk-move,.dy-mk-pin{transform:translateY(12px)}}</style>
  ${panel(10,"Stempel",`<path class="water" d="M46 72h88v78H46Z"/><path class="metal" d="M34 72h12v78h36v60H34ZM146 72h-12v78H98v60h48Z"/>
    <path fill="none" stroke="#aeb9c0" stroke-width="3" d="${zig(64,80,148,9)}${zig(116,80,148,9)}"/>
    <path fill="none" stroke="#ff9f43" stroke-width="3" d="M164 236H92V56"/><path class="bad" style="stroke-width:3" d="M80 224h24"/><rect class="metal" x="76" y="226" width="32" height="16" rx="3"/>
    <g class="dy-mk-move"><path fill="#e8eef0" d="M46 56h88v18H98v138l-6 -6 -6 6V74H46Z"/><path stroke="#ff9f43" stroke-width="4" d="M92 60v140"/><path stroke="#ff8a7a" stroke-width="3" d="M85 212h14"/></g>
    <text class="small" x="90" y="38" text-anchor="middle">stempel</text><text class="small" x="58" y="168" text-anchor="middle">vann</text><text class="small" x="90" y="264" text-anchor="middle">sete</text>`)}
  <path stroke="#5b6872" stroke-width="2" d="M200 30v240"/>
  ${panel(210,"Membran",`<path class="water" d="M46 48h88v66H46Z"/><path class="metal" d="M20 48h14v72h48v90H20ZM160 48h-14v72H98v90h62Z"/>
    <path class="dy-mk-flex" fill="none" stroke="#e8eef0" stroke-width="7" d="M32 118Q90 100 148 118"/>
    <path fill="none" stroke="#aeb9c0" stroke-width="3" d="${zig(90,54,100,14)}"/>
    <path fill="none" stroke="#ff9f43" stroke-width="3" d="M164 236H90v-90h56"/>
    <g class="dy-mk-pin"><path stroke="#e8eef0" stroke-width="7" d="M90 112v96"/><path fill="#c2a262" d="M76 206h28v14H76Z"/></g>
    <text class="small" x="90" y="34" text-anchor="middle">vann</text><text class="small" x="132" y="166" text-anchor="middle">membran</text><text class="small" x="90" y="264" text-anchor="middle">ventil</text>`)}
</svg>`;
const art=`${COMPARE}<button type="button" class="dy-button dy-service-pause" data-pause aria-pressed="false">Pause</button>`;

/* ---------- which parts are replaced ---------- */
const NAMES={byttes:["O-ringen i stamme-pakningen (s. 7)","To O-ringer til stempelet (s. 8)","HP-sete og HP-O-ring (s. 9)","Filter (s. 10–11)","Stjerneskive på bøyle (s. 10)"],
  smores:["O-ringen i svivelen er merket som dynamisk: smøres riktig, byttes ved skade"],
  beholdes:["Stempel","Fjærer","Hus","Kappe","Svivel- og seteholder"]};
export const partsHTML=()=>`<section class="dy-oppsett-end dy-service-parts"><h3>Deler i MK25: byttes og beholdes</h3><p>Slik veiledningen fra 2003 merker dem (s. 2 og 7–11). Deler merket med lupe ses over og byttes ved behov. MK25 EVO og nyere kan ha andre deler.</p>
    <div>${[["byttes","Byttes hvert år"],["beholdes","Beholdes når kontrollen er god"]].map(([cat,title])=>`<div class="is-${cat}"><h4>${title}</h4><ul>${NAMES[cat].map(name=>`<li>${esc(name)}</li>`).join("")}</ul></div>`).join("")}</div>
    <p>${esc(NAMES.smores[0])}. Vi har ikke søkt opp butikk for delesett til MK25: spør en Scubapro-forhandler.</p></section>`;

const SOURCES={MK25:["Scubapro Repair Guide MK 25/MK 20 First Stages, 2003 (ligger på en tredjeparts nettside)","https://www.angelofarina.it/Public/Scubapro/Scubapro%20MK20-MK25%20Repair%20Guide.pdf"]};
const UNKNOWN=[
  "Veiledningen er fra 2003. MK25 EVO og nyere utgaver kan ha andre deler, tall og verktøy.",
  "Scubapros veiledning har ingen feiltabell og ingen vaskeoppskrift.",
  "Den oppgir ikke moment for kappen mot huset, grense for kryp, eller hvilken vei justeringsskruen øker trykket.",
  "Den oppgir dreieretning bare for justeringsskruen. Pilene på de andre gjengene i 3D viser vanlig høyregjenge.",
  "3D-tegningene er forenklet og ikke i målestokk. Verktøyene, plassen til den andre stempel-O-ringen og skivene bak setet må kontrolleres mot figurene.",
  "Oksygenvasken bygger på EIGA og CGA, ikke på Scubapro. [CGA] er utgaven fra 1985."
];
const STOP_ROWS=[
  "Hakk eller riper i kniveggen, i boringen stempelhodet glir i, eller i boringen til setet. [MK25] s. 2.",
  "Sprekk i hus eller kappe, skadde gjenger, dyp korrosjon eller flassende krom.",
  "En del sitter fast og krever makt eller slag.",
  "Kryp eller lekkasje som er der etter ny montering.",
  "Manglende veiledning, riktig delesett, verktøy eller måleutstyr.",
  "Spor etter brann, sot eller misfarging i en regulator brukt med oksygen.",
  "Du er i tvil. Kontakt en Scubapro-forhandler."
];
const NOTES=[
  "For deg med opplæring, sammen med Scubapros veiledning og delesettet til akkurat din modell og årgang.",
  "Bygger på veiledningen fra 2003. MK25 EVO og nyere utgaver kan være annerledes.",
  "Regulatoren holder deg i live: er du i tvil, stopp.",
  "Veiledningen er for teknikere ved autoriserte verksteder. Gjør du det selv, kan garantien ryke.",
  "Feil kan gi fri strøm, luftstans under vann eller brann i oksygen.",
  "Veiledningen oppgir dreieretning bare for justeringsskruen. Ellers viser pilene vanlig høyregjenge.",
  "«Mot klokka» betyr sett fra den siden verktøyet står på."
];
const CLEAN_LINK=`<section class="dy-oppsett-end"><h3>Vask og feil</h3><p>Scubapros veiledning har verken feiltabell eller vaskeoppskrift. Vasken på siden er den generelle.</p>
  <p><a class="dy-link" href="#/dykking/service?del=vask">Åpne fanen «Vask og O2-rens»</a></p></section>`;

/* ---------- the tabs ---------- */
const run=(prefix,from,to)=>Array.from({length:to-from+1},(_,i)=>`${prefix}${from+i}`);
const GLB="dykking-service-mk25";
const DRAWN={V4:art};
function stepOf(id,section){
  const text=MK25_TEXT[id]||TEXT[id],base={id,name:text.navn,short:`${id} ${text.navn}`,section,text};
  if(DRAWN[id])return {...base,art:DRAWN[id]};
  const scene=MK25_SCENES[id]||(id==="E14"?{...MK25_SCENES.E13,tag:[]}:SCENES[id]);
  return {...base,...scene};
}

function guidesOf(guides){
  const own=Object.fromEntries(guides.map(guide=>[guide.id,guide]));
  /* The second stage is the XTX50: those steps and scenes are the ones of the other models. */
  const second=own.sammen.steps.filter(one=>/^D\d/.test(one.id)).map((one,i)=>({...one,section:i?undefined:"2. trinn (XTX50)",
    ...one.id==="D16"?{text:{...TEXT.D16,merk:"MK25 kan etter sin veiledning stå på 8,6–10 bar. XTX50 vil ha 9,5 ±0,5 bar: still MK25 innenfor begge."}}:{}}));
  const F3=own.sammen.steps.find(one=>one.id==="F3");
  const common={sources:SOURCES,codes:["MK25","XTX","DAN","BRUK"],faultRows:FAULTS.filter(row=>!/DST|TX40/.test(row[3])),stopRows:STOP_ROWS,unknown:UNKNOWN,
    faultsNote:"MK25: Scubapros veiledning har ingen feiltabell. Radene under gjelder 2. trinn (XTX50).",model:GLB,poster:GLB};
  const tabs={
    start:{steps:[...run("V",1,4),...run("A",1,7),...run("B",1,4)].map(id=>id==="B3"?own.start.steps.find(one=>one.id==="B3"):stepOf(id,{V1:"Slik virker det",A1:"Klargjør",B1:"Mål før du åpner"}[id]))},
    demonter1:{title:"Demontere 1. trinn (MK25)",intro:"Stempeltrinn, DIN-utgaven. Veiledningen s. 3–6. Stempelets knivegg må aldri røre noe.",
      steps:["Deler",...run("C",1,10)].map(id=>stepOf(id)),parts:"mk25",after:"Vask delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens».",extra:CLEAN_LINK,dealers:[]},
    demonter2:{},
    vask:{title:"Vask og oksygenrens",intro:"Scubapros veiledning har ingen vaskeoppskrift. Dette er den generelle vasken, uten tall fra en bestemt produsent. Oksygenvasken er strengere og kommer etterpå.",
      steps:run("E",1,17).map(id=>({...stepOf(id,{E1:"Vanlig servicevask",E5:"Oksygenvask",E15:"Grenser for oksygen"}[id]),
        ...id==="E11"||id==="E17"?{art:own.vask.steps.find(one=>one.id===id).art}:{}}))},
    sammen:{intro:"Tynn hinne Christo-Lube på nye O-ringer, tørk av det som synes. Momentene i 1. trinn er fra Scubapros veiledning fra 2003.",
      steps:[...run("M",1,16).map(id=>stepOf(id,{M1:"1. trinn (MK25)"}[id])),...second,stepOf("F1","Sluttprøve"),stepOf("F2"),F3,stepOf("F4"),stepOf("F5"),stepOf("F6")],extra:CLEAN_LINK,dealers:["apeks2","o2fett"]},
    skjema:{custom:{...skjema,viewHTML:()=>`<div class="dy-oppsett-stage"><div class="dy-oppsett-art">${COMPARE}</div></div>`}}
  };
  /* The printable tools are made for the Apeks regulators, so that tab is not here. */
  return guides.filter(guide=>tabs[guide.id]).map(guide=>({...guide,...common,...tabs[guide.id]}));
}

/** The entry for MODELS in service-modeller.js. */
export const MK25={name:"MK25",manual:"Scubapro Repair Guide MK 25/MK 20 (2003)",edition:"manualen 2003",code:"MK25",
  checked:"Stempeltrinn. MK25 EVO og nyere utgaver kan være annerledes.",lead:"Scubapro MK25 og Apeks XTX50: ta fra hverandre, vaske, sette sammen og prøve.",
  notes:NOTES,guides:guidesOf,partsHTML,replaced:MK25_REPLACED};
