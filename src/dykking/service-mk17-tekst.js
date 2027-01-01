// The text for the Scubapro MK17 first stage, in own words from Scubapro-Uwatec's "Maintenance procedure
// MK17", revision May 2005. Page numbers are that manual's own. The MK17 EVO may differ.
import {step} from "./service-rega.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

const K=page=>`[MK17] s. ${page}`;
export const TEXT={
  A0:step("Slik virker trinnet","Flaskelufta kommer inn gjennom DIN-koblingen (oransje) og struper i dysen. Membranen og fjæra styrer mellomtrykket (blått). Fjæra står i et tørt kammer, og en silikonmembran med overføringsstykke fører vanntrykket inn til den. Balansekammeret gjør at flasketrykket ikke skyver ventilen ut av stilling.",
    "Du kan peke på silikonmembran, fjær, membran, dyse og balansekammer.","","Generell virkemåte for balanserte membrantrinn og delenavnene i manualen.","Snittet er forenklet."),
  A1:step("Manual, kurs og deler","Bruk manualen for din modell og årgang. Her er det Scubapro-Uwatec, revisjon mai 2005, bare for oppnevnte teknikere med fullt kurs. MK17 EVO kan være annerledes. Ha årsdelene eller MK17-settet klare.",
    "At trinnet er en MK17, ikke en EVO.","Bruke denne på en EVO uten å sammenligne.",`${K(1)}, s. 4.`),
  A2:step("Verktøy","Samle alt først.","Universalverktøy, piper, håndtak til HP-porten (7/16\"), O-ringpirker, balansekammerverktøy, dyseverktøy (MK16), momentnøkkel, nøkkel til tørrkammeret, blåsepistol, unbrako 4 og 6 mm, lite skrujern, 32 mm fastnøkkel, skrustikke og et stort, nøyaktig mellomtrykksmanometer.",
    "Stole på det lille manometeret på justeringsverktøyet.",`${K(1)}, s. 2.`),

  C1:step("Slanger og plugger","Skru av slangene og pluggene med 4 mm unbrako (mot klokka), og ta av O-ringene.","Gjenger og tetningsflater i portene.","Rive opp O-ringsporene.",K(2)),
  C2:step("Hette, støtfangere og håndtak","Ta av beskyttelseshetten på inntaket. Vipp av de to støtfangerne med et lite skrujern. Skru håndtaket i en HP-port og fest det i skrustikka.","Krympede eller sprukne støtfangere.","Lirke mot en tetningsflate.",K(2)),
  C3:step("DIN: filter og kobling","Ta av flaske-O-ringen. Skru ut filterholderen med 4 mm unbrako, og ta ut fjæra og filteret. Skru ut koblingen som holder rattet med 6 mm unbrako, og ta av O-ringen og rattet.","Farge og belegg på filteret.","Skru med 6 mm før filteret er ute.",K(2),"Bøyle har filterklips i stedet. Tegningen viser DIN."),
  C4:step("Silikonmembran og overføringsstykke","Skru ut låseringen med universalverktøyet. Ta ut skiven, silikonmembranen og overføringsstykket.","Hull eller rifter i silikonmembranen.","Skrujern i låseringen.",`${K(2)}, s. 3.`),
  C5:step("Justeringsskrue og fjær","Skru ut justeringsskruen med 6 mm unbrako, og ta ut nylonskiven og fjæra. Membranskiven kommer ikke ut gjennom hullet.","Rust på fjæra.","Prøve å få skiven ut gjennom skruehullet.",K(3)),
  C6:step("Tørrkammer","Skru av tørrkammeret med 32 mm nøkkel. Ta ut membranskiven og de to underlagsskivene.","Fukt eller rust inne i kammeret.","Rørtang på kammeret.",K(3)),
  C7:step("Membran, skive, innlegg og stift","Ta ut membranen, trykkskiven, metallinnlegget og stiften, forsiktig med O-ringpirkeren.","Anleggsflaten i huset uten merker. Stiften rett.","Sette merke i anleggsflaten.",K(3)),
  C8:step("Balansekammer","Skru ut balansekammeret med 6 mm unbrako, mot klokka. Ta av de to ytre O-ringene, og ta ut fjæra, sentreringsskiven, den indre O-ringen og bøssingen. Ta avstandsringen og føringen av HP-ventilen.",
    "Rekkefølgen delene lå i. Riper inne i kammeret.","Stål inne i kammeret.",K(3)),
  C9:step("Dyse","Hold verktøyet lett mot dysen mens du blåser luft fra membransiden. Da går dysen ut i verktøyet. Ta av O-ringen, og skru ut håndtaket.","Kanten på dysen: hakk eller riper betyr ny dyse.","Blåse uten å holde imot, så dysen skytes ut.",K(3),"Vernebriller."),

  E1:step("Vask","Manualen som ligger til grunn sier ikke hvordan delene skal vaskes. Følg Scubapros rutine, særlig for oksygen. Hold metalldelene for seg og gummidelene for seg.","Ingen belegg, og ingen deler borte.","Gjette på væske og tid.","Manualen for MK17 (mai 2005) har ingen vaskeoppskrift."),

  M1:step("DIN-kobling og filter","Ny O-ring, tynt fett. Sett rattet og salen på og stram koblingen med 6 mm unbrako til 30 Nm (MK17-manualen 2005), aldri mer. Sett inn filteret med spissen mot flaskekranen, så fjæra og holderen, 4 Nm med 4 mm unbrako. Legg i flaske-O-ringen.",
    "Spissen på filteret peker ut mot flasken.","Gå over 30 Nm.",K(4)),
  M2:step("Dyse i huset","Sett O-ringen på dysen, før den inn med verktøyet og trykk lett helt ned.","Dysekanten vender ut mot balansekammeret.","Trykke hardt eller skjevt.",K(4)),
  M3:step("Balansekammeret","Smør bøssingen og legg inn bøssing, O-ring og sentreringsskive. Sett to smurte O-ringer utenpå.","Riktig rekkefølge: bøssing innerst.","Glemme bøssingen.",K(4)),
  M4:step("HP-ventil og fjær","Sett avstandsringen og føringen på HP-ventilen, tynt fett på skaftet, og fjæra på. Før ventilen inn i kammeret.","Ventilen glir uten å henge.","Fett på ventilflaten.",K(4)),
  M5:step("Kammeret inn i huset","Skru hele enheten inn i huset og trekk forsiktig til med 6 mm unbrako. Manualen oppgir ikke moment her.","Kammeret sitter i bunn.","Overstramme.",K(4)),
  M6:step("Stift, innlegg og skive","Sett stiften ned i ventilen, så metallinnlegget og trykkskiven.","Skiven ligger flatt.","Stiften ved siden av ventilen.",K(4)),
  M7:step("Plugger","Sett i HP-pluggene med 4–5 Nm, ikke mer (MK17-manualen 2005). Det samme gjelder MP-plugger og slanger senere. 2. trinn og reserve skal på HI FLOW-portene.","O-ringer hele.","Overstramme.",`${K(4)}, s. 6.`),
  M8:step("Tetthetsprøve før membranen","Sett trinnet på en fylt flaske og åpne forsiktig: ingenting skal lekke. Trykk lett med tommelen på skiven, da skal luft slippe gjennom. Gjør det noen ganger. Tøm før du tar trinnet av.",
    "Tett i ro, luft bare når du trykker.","Legge i membranen før prøven.",K(5),"Vernebriller. Hold ansiktet unna."),
  M9:step("Membran og skiver, tørt","Legg membranen i uten fett, så de to underlagsskivene, og sentrer membranskiven oppå.","Membranen ligger flatt hele veien.","Fett på membranen.",K(5)),
  M10:step("Tørrkammer, godt strammet","Tynt fett på gjengene. Skru på for hånd og stram godt med 32 mm nøkkel. Manualen oppgir ikke moment.","Membranen er klemt fast hele veien.","En løs membran kan gå ut av sporet og gi en stor lekkasje. Det er livsfarlig.",K(5)),
  M11:step("Skive, fjær og justeringsskrue","Tynt fett på gjengene til skruen. Legg i nylonskiven og fjæra ned på membranskiven, og skru justeringsskruen 2–3 omdreininger inn.","Fjæra står midt i.","Skjev fjær.",K(5)),

  J1:step("Sett under trykk","Sett et stort, nøyaktig manometer på en MP-port. Bruk det flasketrykket du dykker med: 200, 230 eller 300 bar (MK17-manualen 2005). Åpne sakte.","Nålen går jevnt opp og stopper tvert.","Åpne brått.",K(7)),
  J2:step("Still mellomtrykket","Trykk dusjen omtrent 10 ganger. Under 9 bar: vri med klokka. Over 10: mot klokka. 1/4 omdreining om gangen, og 10 trykk etter hver justering.",
    "9–10 bar (MK17-manualen 2005). Blir det ikke stabilt etter flere forsøk, bytt membranen; en vridd membran er en vanlig årsak.","Justere videre på en vridd membran.",K(7)),
  J3:step("Hvorfor med trykk på","Settes silikonmembranen på uten trykk, blir det stengt luft inne i det tørre kammeret. Det gir et lite overtrykk der inne, og mellomtrykket blir ustabilt.","Trykket står på før du fortsetter.","Lukke kammeret på benken uten trykk.",K(8)),
  J4:step("Lukk med trykk på","Med trykk på og ferdig stilt: før overføringsstykket inn gjennom justeringsskruen, legg på silikonmembranen og skiven. Tynt fett på gjengene til låseringen, og skru til med universalverktøyet.","Mellomtrykket er fortsatt 9–10 bar (MK17-manualen 2005).","Vri membranen skjev.",K(8)),
  J5:step("Gjør ferdig","Steng kranen, tøm og ta trinnet av flasken. Sett på støtfangerne og beskyttelseshetten.","Hetten er tørr og sitter.","Våt hette på inntaket.",K(8)),
  F1:step("Serviceskjema","Skriv ned modell, serienummer, dato, tekniker, sett, målingene, momentene, manualutgaven og tetthetsprøven.","Ingen tomme felt.","Muntlig overlevering.","Verkstedråd, ikke fra manualen.")
};
export const FAULTS=[
  ["Mellomtrykket blir ikke stabilt","Vridd membran","Bytt membranen","[MK17] s. 7"],
  ["Ustabilt mellomtrykk etter at kammeret er lukket","Silikonmembranen satt på uten trykk, luft stengt inne i kammeret","Ta av låseringen og sett membranen på igjen med trykk på","[MK17] s. 8"],
  ["Stor lekkasje","Membranen ikke klemt fast og gått ut av sporet","Steng og tøm. Bytt membranen og stram tørrkammeret godt","[MK17] s. 5"]
];
export const STOP=[
  "Skade på anleggsflaten for membranen, eller sprekk i huset.",
  "Trinnet består ikke tetthetsprøven før membranen legges i.",
  "Du mangler kurs, manual, deler, verktøy eller et nøyaktig manometer.",
  "Du er i tvil."
];
export const UNKNOWN=[
  "Manualen er fra mai 2005, lest hos en tredjepart. MK17 EVO kan være annerledes.",
  "Manualen har ingen feiltabell. Radene over er det den sier om membranen.",
  "Manualen oppgir ikke moment for balansekammeret eller tørrkammeret, og ingen vaskeoppskrift.",
  "Tegningene er forenklet. Husets form, portene og verktøyene er ikke i målestokk."
];
export const REPLACED={
  byttes:["Filter (bøyle: også filterklips)","HP-sete (ventilen)","O-ringen som balanserer ventilen","O-ring på balansekammeret"],
  beholdes:["Alt annet, når kontrollen er god: membran, silikonmembran, fjærer, stift, skiver","Dyse","Balansekammer, bøssing, sentreringsskive","Tørrkammer og hus"],
  tekst:"Manualen lister disse som årlige deler (s. 4), eller MK17-settet. Resten kontrolleres og byttes ved behov.",
  kilde:"[MK17] s. 4."
};
export const SOURCES={MK17:["Scubapro-Uwatec, Maintenance procedure MK17, revisjon mai 2005 (ligger hos en tredjepart)","https://www.manualslib.com/manual/1897448/Scubapro-Uwatec-Mk17.html"]};
