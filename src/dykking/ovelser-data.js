// The eight sessions for P1, written in our own words. The course slides are only linked, never copied.
// Depths for sessions 3 to 8 are our choice where the source gave none; docs/DYKKING_PLAN.md says to check facts.
import {SESSIONS_P2} from "./ovelser-p2.js";
import {SESSIONS_P3} from "./ovelser-p3.js";

export const SOURCE={
  url:"https://slides.com/norgesdykkeforbund/niva-1-8fd1b1/fullscreen",
  title:"Øktplaner fra Norges Dykkeforbund"
};

export const SAFETY="Øktene er repetisjon. De gjør deg ikke klar til å dykke, og de erstatter ikke kurs eller instruktør. Gjør alltid øktene med makker, og avbryt hvis noe kjennes feil.";

export const SESSIONS=[
  {id:"pust",title:"Pust og ventiler",depth:"6 til 10 m",drills:["pust"],
    goal:"Holde en jevn høyde i vannet med pusten og med luften i vesten.",
    before:"Riktig mengde bly, slik at du er nær nøytral med halvfulle lunger og nesten tom vest.",
    place:"Stille vann med en fast referanse på bunnen, 6 til 10 m. Sikten må være god nok til å se makkeren hele tiden.",
    warmup:"Ta noen rolige pust med hodet over vann. Kjenn at brystkassen beveger seg. Sjekk at ventilene er der du regner med at de er.",
    picture:"Dykkeren stiger litt på innpust og synker litt på utpust. Oransje bobler viser luft som slippes ut av vesten.",
    steps:[
      "Gå ned til referansen på bunnen og hold en hånd på den.",
      "Hold deg rolig. Stig litt når du puster inn, og synk litt når du puster ut. Bruk pusten til å styre høyden.",
      "Slipp luft fra vesten med tømmeknappen til du synker sakte. Fyll så like mye luft tilbake. Gjør dette to ganger.",
      "Fyll litt luft i tørrdrakten og slipp den ut med ventilen som ligger høyest. Gjør det i tre stillinger: armer ned, armer foran og armer over hodet."
    ],
    mistakes:[
      {feil:"Du holder pusten og stiger eller synker.",gjor:"Pust sakte og jevnt. Tell til fire på innpust og til fem på utpust."},
      {feil:"Du fyller vesten for mye og stiger fort.",gjor:"Slipp luft med tømmeknappen med en gang. Fyll bare så mye at du stanser."},
      {feil:"Du glemmer at tørrdrakten også gir oppdrift.",gjor:"Kjenn etter luft i tørrdrakten etter hver endring, og slipp den ut der den samler seg."}
    ],
    questions:[
      "Hvor lang tid tok det før du var nøytral, og hva gjorde du for å få det til?",
      "Hvilken stilling samlet mest luft i tørrdrakten?",
      "Hva gjør du for å holde høyden når makkeren beveger seg?"
    ]},

  {id:"opp-ned",title:"Opp og ned i fritt vann",depth:"9 til 6 m",drills:["linje","smb"],
    goal:"Bevege deg trygt mellom 9 og 6 m, og bli nøytral på 6 m.",
    before:"Økt 1. Du må kunne holde høyden med pusten og slippe luft fra vesten.",
    place:"Fritt vann med line eller tau fra overflaten ned til 9 m. Linen må være festet og ryddig.",
    warmup:"Sjekk linen, lodd og kontakten med makkeren. Bli enige om tegn for stopp og for opp før dere går.",
    picture:"Dykkeren går ned til 9 m og opp til 6 m. På 6 m ligger dykkeren i ro, med en hånd på linen.",
    steps:[
      "Hold linen med én hånd. Gå ned til 9 m sakte, og stopp ved hvert par meter.",
      "Gå opp til 6 m og bli der. Kjenn at du er nøytral. Hvis du synker eller stiger, rett opp med pusten og vesten.",
      "Gjør det samme igjen, men mens du gjør en kjent oppgave, for eksempel tømmer masken.",
      "Stig sakte til 6 m med pusten, ikke med vesten. Bli der til du er nøytral. Gå så opp, høyst 9 meter i minuttet, og stopp på 5 meter i 3 minutter."
    ],
    mistakes:[
      {feil:"Du utjevner ikke trykket i ørene.",gjor:"Utjevn tidlig og ofte, før det gjør vondt. Stopp nedstigningen hvis det ikke går."},
      {feil:"Du stiger fra 6 m fordi du har for mye luft i vesten.",gjor:"Slipp luft med tømmeknappen før du stiger. Fyll bare litt hvis du synker."},
      {feil:"Du mister linen og mister makkeren av syne.",gjor:"Hold linen hele tiden, og hold øyekontakt med makkeren."}
    ],
    questions:[
      "Hvor stor forskjell i høyde merket du mellom 9 og 6 m?",
      "Hva endret seg da du gjorde en oppgave samtidig?",
      "Hva gjør dere hvis en av dere mister linen?"
    ]},

  {id:"balanse",title:"Balanse sidelengs",depth:"Grunt vann",drills:["stjerne"],
    goal:"Ligge stille på siden i vannet med små bevegelser, og holde balansen.",
    before:"Økt 1 og 2. Du må være nøytral og kunne holde høyden.",
    place:"Stille, grunt vann, der du ser bunnen godt. Hold god avstand til sjøgress og line.",
    warmup:"Gjør noen rolige pust på 3 m. Kjenn at du ligger jevnt i vannet før du prøver stillingene.",
    picture:"Dykkeren går fra en bred stilling med armer og bein ut til en smal stilling med armer og bein samlet, og tilbake.",
    steps:[
      "Legg deg på siden. Før armer og bein sakte ut, som en sjøstjerne, og hold stillingen i 15 til 30 sekunder.",
      "Samle armer og bein langs kroppen, som en spiker. Hold stillingen i 15 til 30 sekunder.",
      "Bytt mellom de to stillingene med små bevegelser. Legg merke til hvordan hoften vipper.",
      "Gjør det samme på den andre siden, og gjør det rolig."
    ],
    mistakes:[
      {feil:"Du gjør store bevegelser og mister balansen.",gjor:"Beveg deg lite og sakte. Flytt én ting av gangen."},
      {feil:"Du holder pusten og stiger eller synker.",gjor:"Pust rolig, og bruk pusten til å holde høyden."},
      {feil:"Armene svinger ut og tar tak i noe.",gjor:"Hold armene nær kroppen eller i en rolig bue. Stopp hvis de tar fatt i noe."}
    ],
    questions:[
      "Hvilken stilling holdt du lengst, og hvilken var lettest?",
      "Hvor stor var bevegelsen før du mistet balansen?",
      "Hva gjør du hvis armene eller beina tar fatt i sjøgress eller line?"
    ]},

  {id:"trim",title:"Trim",depth:"Grunt vann",drills:["trim"],
    goal:"Ligge vannrett og finne ut hva som vipper kroppen.",
    before:"Økt 3. Du må kunne holde ro i en stilling og bytte mellom to uten å miste kontrollen.",
    place:"Stille, grunt vann. Makkeren bør kunne se hode og føtter dine fra siden.",
    warmup:"Ligg flatt i vannet med armene fram. Kjenn hvor hodet vil vippe, og hvor hoften vil synke.",
    picture:"Dykkeren ligger flatt. Armer, bein og hode beveger seg hver for seg. En hvit prikk viser tyngdepunktet og en oransje prikk viser oppdriften.",
    steps:[
      "Ligg flatt med armene fram, hodet oppe og hoften stram. Hold stillingen i ti sekunder.",
      "Flytt armene én om gangen. Løft dem litt, legg dem tilbake, og legg merke til hva som vipper kroppen.",
      "Gjør det samme med beina: løft ett bein litt, sett det ned, og bytt. Gjør så det samme med hodet.",
      "Finn den bevegelsen som vipper deg mest. Den skal du øve mest på."
    ],
    mistakes:[
      {feil:"Hoften synker og beina henger ned.",gjor:"Stram magen og hoften. Hold hodet litt høyere og armene litt lenger fram."},
      {feil:"Du flytter flere ting samtidig.",gjor:"Flytt én ting, hold den, og gå tilbake til utgangsstillingen før du flytter den neste."},
      {feil:"Hodet kommer for langt ned og kroppen vipper.",gjor:"Se fram og litt ned mot bunnen. Løft hodet hvis du synker i front."}
    ],
    questions:[
      "Hvilken bevegelse av armer, bein eller hode vippet deg mest?",
      "Hva endret seg når hoften var stram, og når den var løs?",
      "Hvor vil du bruke dette neste gang du svømmer langs bunnen?"
    ]},

  {id:"flutter",title:"Flutterspark",depth:"0,5 m over bunnen, 20 m bortover",drills:["flutter"],
    goal:"Svømme langs bunnen med flutterspark uten å virvle opp sand.",
    before:"Økt 4. Du må kunne holde en vannrett stilling og stoppe uten å miste høyden.",
    place:"Fritt vann, en halv meter over bunnen, 20 m langs bunnen. Makkeren svømmer ved siden av deg.",
    warmup:"Ligg flatt i en rolig trim. Gjør noen spark på stedet med løse ankler, og legg merke til at bevegelsen kommer fra kneet.",
    picture:"Dykkeren sparker i en jevn sløyfe, fram og tilbake langs bunnen. Grå skyer viser sand som virvles opp.",
    steps:[
      "Hold deg en halv meter over bunnen og svøm 20 m i et rolig tempo.",
      "Spark fra kneet med stiv hofte og løse ankler. Beina skal gå som en pisk, ikke som en sving fra hoften.",
      "Stans, og se bakover etter virvlet sand. Hvis det virvles mye, gå høyere.",
      "Gå nærmere bunnen når sikten holder seg. Gjør strekket to ganger til."
    ],
    mistakes:[
      {feil:"Du sparker fra hoften og bøyer ryggen.",gjor:"Hold hoften stiv og spark fra kneet. Hold ryggen rett."},
      {feil:"Ankelen er stiv og gir mye vann bak deg.",gjor:"Hold ankelen løs og la foten følge bevegelsen."},
      {feil:"Du virvler opp bunnen og mister sikten.",gjor:"Gå høyere og spark mindre kraftig. Stans til sikten er tilbake før du går videre."}
    ],
    questions:[
      "Hvor mye sand virvlet opp, og hva gjorde du for å få mindre?",
      "Hva skjer med stillingen din når hoften ikke er stiv?",
      "Hva gjør dere hvis sikten forsvinner helt?"
    ]},

  {id:"frosk",title:"Froskespark",depth:"0,5 m over bunnen, 20 m bortover",drills:["frosk"],
    goal:"Gli framover med froskespark, med lite bevegelse i lårene og sålene mot hverandre.",
    before:"Økt 5. Du må kunne holde høyden og svømme rett langs bunnen.",
    place:"Samme sted som økt 5: fritt vann, en halv meter over bunnen, 20 m. Gjør det først på 3 m hvis du er usikker.",
    warmup:"Gjør froskebevegelsen på stedet. Bøy knærne, og kjenn at sålene møtes når du vrir føttene.",
    picture:"Dykkeren ligger flatt og sparker med bøyde ben. Lårene er nesten stille, og føttene vrir seg slik at sålene møtes.",
    steps:[
      "Ligg flatt. Bøy knærne, og hold lårene nesten stille.",
      "Vri føttene utover, og spark sammen i en bue, slik at sålene møtes til slutt.",
      "Gli etter hvert spark. Tell til tre eller fire før neste spark.",
      "Svøm 20 m langs bunnen. Stans og se bakover etter virvlet sand, som i økt 5."
    ],
    mistakes:[
      {feil:"Du sparker med store bevegelser i låret.",gjor:"Hold lårene nesten stille. Bruk leggen og foten, og hold bevegelsen liten."},
      {feil:"Sålene peker bort fra hverandre.",gjor:"Vri føttene før sparket, slik at sålene møtes i slutten av bevegelsen."},
      {feil:"Du sparker for ofte og får ikke glidet.",gjor:"Gli etter hvert spark, og tell først til tre eller fire."}
    ],
    questions:[
      "Hvor lang tid gled du mellom sparkene, og hva merket du?",
      "Hva er forskjellen på flutterspark og froskespark når det gjelder sand som virvles opp?",
      "Hva gjør du hvis du går for fort og ikke kontrollerer farten?"
    ]},

  {id:"grunnferdigheter",title:"Fem grunnferdigheter",depth:"Grunt vann",drills:["ventil","maske","gassdeling","fristrom","vestfyll"],
    goal:"Mestre fem grunnferdigheter med utstyret, og holde høyden hele tiden.",
    before:"Økt 1 til 3. Du må være nøytral og kunne holde ro. Du må kjenne utstyret og vite hvor ventilene sitter.",
    place:"Gjør de fem øvelsene tørt først, på land. Gjør dem så i grunt vann, med makkeren tett ved.",
    warmup:"Gjør alle fem tørt, med utstyret på, mens du sitter på kanten eller står. Gjør dem langsomt til du kan dem uten å se på.",
    picture:"Dykkeren står over bunnen og gjør fem øvelser etter hverandre: pusteventil, reserve, ventil til makkeren, maske og masketømming.",
    steps:[
      "Ta pusteventilen ut av munnen og sett den inn igjen. Hold stillingen over bunnen hele tiden.",
      "Bytt til reserveventilen og tilbake. Gjør det langsomt, og legg merke til hvordan du puster.",
      "Gi bort ventilen til makkeren, og ta den tilbake.",
      "Tøm en halvfull maske ved å puste ut gjennom nesen med masken presset mot ansiktet. Ta så masken av og på igjen. Hvis du mister høyden, rett opp med pusten."
    ],
    mistakes:[
      {feil:"Du slipper bunnen og stiger hele tiden.",gjor:"Stopp, pust rolig, og gjør øvelsen igjen med høyden som mål."},
      {feil:"Du drar ventilen ut for fort og mister den.",gjor:"Gjør alt langsomt. Hold ventilen i hånden til den er på plass."},
      {feil:"Masken lekker, og du blir redd.",gjor:"Pust ut gjennom nesen litt kraftigere. Hvis det ikke holder, ta av masken og sett den på igjen."}
    ],
    questions:[
      "Hvilken av de fem øvelsene tok lengst tid, og hvorfor?",
      "Hva gjør du hvis du mister pusteventilen i vannet?",
      "Hvordan holdt du høyden da du tømte masken?"
    ]},

  {id:"gass",title:"Gassdeling og signaler",depth:"Grunt vann",drills:["gassdeling","ventil"],
    goal:"Dele gass med makkeren trygt, og bytte til reserve selv, med håndsignaler for trykk og tid.",
    before:"Økt 7. Du må kunne alle fem grunnferdighetene uten å miste høyden, og kunne vise hva du gjør før du gjør det.",
    place:"Stille, grunt vann, nær bunnen. Makkeren er tett ved og kan se deg hele tiden.",
    warmup:"Gå gjennom signalene på land først: trykk, tid, ok og stopp. Bli enige om hvem som gir fra seg ventilen før dere går i vannet.",
    picture:"Den ene dykkeren gir ventilen til den andre over en slange. Ventilen flyttes fram og tilbake, mens begge holder høyden.",
    steps:[
      "Makkeren gir signal om at gassen er tom. Gi fra deg ventilen du puster fra. Med lang slange holder du den rolig, slik at makkeren kan puste fra den.",
      "Med reserven: hold den rolig og gi den til makkeren med én hånd, mens du puster rolig.",
      "Bytt selv til reserven, og rett opp høyden med pusten før du puster fra den.",
      "Vis trykk og tid med håndsignaler mens dere svømmer. Makkeren svarer med samme signal."
    ],
    mistakes:[
      {feil:"Du gir fra deg ventilen og mister bunnen.",gjor:"Hold stillingen over bunnen. Gi ventilen med én hånd og hold deg i ro med den andre."},
      {feil:"Dere forstår signalene ulikt.",gjor:"Gå gjennom signalene på land før dere dykker, og bruk de samme signalene hver gang."},
      {feil:"Du drar i makkeren eller i slangen.",gjor:"Hold et rolig grep. Slipp hvis makkeren ikke svarer."}
    ],
    questions:[
      "Hva gjorde dere for å være sikre på at signalene var forstått?",
      "Hvordan holdt du høyden mens du byttet til reserven?",
      "Hva skal dere gjøre hvis en av dere ikke får luft?"
    ]}
];

const OWN="Øktene er laget av oss og er ikke NDFs øktplaner.";
const INSTRUCTED="Redning, dykk dypere enn 20 m og øvelser med simulert dekompresjon gjøres bare med instruktør.";
/** The three levels, in order. course is what NDF says about the course; our own sessions are not their plan. */
export const LEVELS=[
  {id:"p1",name:"P1",short:"Grunnlag",sessions:SESSIONS},
  {id:"p2",name:"P2",short:"30 meter",sessions:SESSIONS_P2,own:`${OWN} ${INSTRUCTED}`,
    course:{gives:"Dykking til 30 m. Kurset har 6 dykk i skjermet vann og 6 sjødykk.",
      needs:"Du må være minst 15 år og ha minst 20 loggførte dykk, eller sertifikat fra et annet system.",
      url:"https://ndf.no/utdanning/sportsdykking/cmas-p2"}},
  {id:"p3",name:"P3",short:"Lede dykk",sessions:SESSIONS_P3,own:`${OWN} ${INSTRUCTED}`,
    course:{gives:"Dykking til 40 m, dykkeledelse og dypdykk med simulert dekompresjon. Kurset har 12 dykk.",
      needs:"Du må være minst 18 år og ha minst 60 loggførte dykk, der 40 er etter P2.",
      url:"https://ndf.no/utdanning/sportsdykking/cmas-p3"}}
];
export const ALL_SESSIONS=LEVELS.flatMap(level=>level.sessions);
export const levelOf=id=>LEVELS.find(level=>level.sessions.some(item=>item.id===id));

// The pictures at the sessions, assets/scenes/ovelse-<id>.webp. Until one is made, the picture of `near`
// (a P1 session) is shown. drill and step (counted from 0) say which still of which drill it should be.
// The steps of the drills loft, buddysjekk, slep, kompass, sok, beredskap and lag are guesses until they are built.
export const SHOTS={
  "p2-buddysjekk":{near:"grunnferdigheter",drill:"buddysjekk",step:1},
  "p2-problem":{near:"grunnferdigheter",drill:"ventil",step:3},
  "p2-rigg":{near:"trim",drill:"vestfyll",step:2},
  "p2-gassdeling":{near:"gass",drill:"gassdeling",step:6},
  "p2-smb":{near:"opp-ned",drill:"smb",step:4},
  "p2-navigasjon":{near:"frosk",drill:"kompass",step:1},
  "p2-heving":{near:"gass",drill:"loft",step:2},
  "p2-tau":{near:"balanse",drill:"slep",step:1},
  "p2-dyp":{near:"opp-ned",drill:"linje",step:2},
  "p3-team":{near:"gass",drill:"lag",step:0},
  "p3-plan":{near:"grunnferdigheter",drill:"beredskap",step:0},
  "p3-overflate":{near:"balanse",drill:"beredskap",step:2},
  "p3-navigasjon":{near:"frosk",drill:"kompass",step:3},
  "p3-sok":{near:"flutter",drill:"sok",step:1},
  "p3-savnet":{near:"flutter",drill:"sok",step:2},
  "p3-dyp-heving":{near:"opp-ned",drill:"loft",step:3},
  "p3-deko":{near:"opp-ned",drill:"smb",step:5},
  "p3-leddyk":{near:"trim",drill:"lag",step:2}
};
