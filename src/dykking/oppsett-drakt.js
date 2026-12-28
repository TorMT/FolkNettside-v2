// "Passer tørrdrakten": a check on land, one point at a time, answered with fits or does not fit.
// There is never a combined verdict.
export const INTRO="Gå gjennom punktene på land, med det tykkeste underullet du skal dykke i. Svar på hvert punkt og les hva svaret betyr.";
export const DONE="Prøv drakten i grunt vann sammen med en instruktør før du bruker den.";
export const POINTS=[
  {id:"ta-pa",name:"Ta på riktig",gjor:"Ta på underullet, åpne glidelåsen helt og få beina i først. Spil mansjettene ut med flate fingre, ikke neglene, over hender og hode. La selene holde skrittet oppe.",
    sjekk:"Mansjettene ligger flatt mot huden, uten brett eller underull imellom.",passer:"Alt ligger på plass. Gå videre.",ikke:"Ta av og på igjen. Vrir det seg fortsatt, kan størrelsen være feil.",feil:"En negl river hull i mansjetten."},
  {id:"huk",bruk:"drakt-huk",name:"Sett deg på huk",gjor:"Gå helt ned på huk og reis deg igjen, noen ganger.",hvorfor:"Du må kunne bevege knær og hofter for å sparke og komme deg ut og inn av vannet.",
    sjekk:"Kjenn etter stramming i skritt, lår og rygg.",passer:"Du kommer helt ned uten motstand.",ikke:"Drakten er for kort eller trang, eller selene er feil stilt.",feil:"Du tester uten underull."},
  {id:"armer",bruk:"drakt-arme-opp",name:"Armene over hodet",gjor:"Strekk begge armene rett opp.",hvorfor:"Du må kunne nå opp og bak i vannet.",
    sjekk:"Håndmansjettene blir sittende, og hælene løftes ikke i støvlene.",passer:"Armene går helt opp.",ikke:"For kort i overkropp eller armer. Mansjettene kan gli og lekke.",feil:"Du løfter bare halvveis."},
  {id:"kryss",bruk:"drakt-kryss",name:"Kryss armene",gjor:"Legg armene i kryss og ta på motsatt skulder.",hvorfor:"Du skal nå ventilene og D-ringene.",
    sjekk:"Kjenn om det strammer over ryggen.",passer:"Du når begge skuldre.",ikke:"Drakten er for trang over rygg eller bryst.",feil:"Du tester uten genseren under."},
  {id:"kraner",bruk:"drakt-ventil",name:"Nå bak til kranene",gjor:"Løft albuen og strekk hånden ned bak nakken, én arm om gangen.",hvorfor:"Med flaske på ryggen må du nå håndhjulet.",
    sjekk:"Fingrene kommer ned mellom skulderbladene.",passer:"Du når der kranen vil sitte.",ikke:"Trangt i skulder eller erme. Prøv også med sele på, for den tar av bevegelsen.",feil:"Du tester bare uten sele."},
  {id:"boy",bruk:"drakt-boy",name:"Ta på tærne",gjor:"Bøy deg framover med strake eller lett bøyde knær.",hvorfor:"Du må få på finnene.",
    sjekk:"Det drar ikke hardt fra nakken til skrittet.",passer:"Du når føttene.",ikke:"Drakten er for kort i overkroppen.",feil:"Selene er så stramme at de stopper deg."},
  {id:"fotter",poster:"./assets/scenes/dykking-drakt-lekk.webp",name:"Skritt og føtter",gjor:"Stå rett, se hvor skrittet henger og kjenn hvor tærne er i støvelen.",hvorfor:"Lange bein gir rom for luft i føttene, og støvlene kan gli av.",
    sjekk:"Skrittet ligger nær kroppen uten å stramme, og hælen står bakerst i støvelen med plass til tykke sokker.",passer:"Du går uten at foten glipper.",ikke:"For lange bein gir luft i føttene og støvler som kan komme av. Trange støvler gir kalde føtter.",feil:"Selene brukes ikke, og skrittet henger mot knærne."},
  {id:"hals",poster:"./assets/scenes/dykking-passer-hals.webp",name:"Halsmansjetten",gjor:"Glatt mansjetten så den ligger flatt, vri på hodet og svelg. Kjenn etter trykk eller svimmelhet, og ta drakten av straks hvis du blir svimmel.",hvorfor:"En for trang mansjett kan hemme blodet til hodet, og en for løs lekker.",
    sjekk:"Ingen glipe mot huden og ingen trykkfølelse.",passer:"Tett og behagelig.",ikke:"For trang: ikke dykk med den, og la en forhandler vise hvordan den trimmes. For løs: mansjetten må byttes.",feil:"Du klipper for mye eller ujevnt. Latex trimmes bare 1 til 2 mm om gangen. Neopren med strikkesnor skal ikke klippes."},
  {id:"hender",poster:"./assets/scenes/dykking-passer-hender.webp",name:"Håndmansjettene",gjor:"Skyv mansjetten opp forbi håndroten, og bøy og vri håndleddet.",hvorfor:"Sener ved håndleddet kan lage en kanal der vann renner inn.",
    sjekk:"Tett hele veien rundt, uten nummenhet i fingrene.",passer:"Tett uten å klemme.",ikke:"Trang: trimmes forsiktig eller strekkes over en flaske over natten hvis den er av latex. Løs: byttes.",feil:"Underullet ligger under mansjetten."},
  {id:"hette",bruk:"hette",name:"Hetten",gjor:"Ta på hetten uten å brette halsmansjetten.",hvorfor:"En løs hette slipper inn kaldt vann, en stram kan trykke på halsen.",
    sjekk:"Kanten ligger tett rundt ansiktet, og du kan snu hodet.",passer:"Tett og uten trykk på halsen.",ikke:"Bytt størrelse.",feil:"Hetten skyves inn under halsmansjetten og gir lekkasje."},
  {id:"ventiler",bruk:"torrdrakt",name:"Ventiler og slange",gjor:"Koble slangen til brystventilen, trykk kort og slipp. Åpne tømmeventilen på venstre arm helt, løft albuen og sett deg på huk.",hvorfor:"En ventil som henger kan gi en oppstigning du ikke styrer.",
    sjekk:"Gass kommer bare mens knappen er inne, og luft slipper ut av armventilen.",passer:"Du når begge ventiler med hansker, og slangen er lang nok.",ikke:"En ventil som henger eller ikke slipper ut, skal til service. Blir ikke tømmeventilen høyest når du løfter albuen, passer drakten dårlig.",feil:"Slangen glemmes eller går under en reim."},
  {id:"glidelas",poster:"./assets/scenes/dykking-passer-glidelas.webp",name:"Glidelåsen",gjor:"Trekk lukkeren helt til endestopp. Støtt låsen med den andre hånden, og fjern det som er i veien i stedet for å dra hardt.",hvorfor:"En liten glipe gir våt drakt, og glidelåsen er dyr å bytte.",
    sjekk:"Kjenn med fingeren at lukkeren står helt i enden.",passer:"Låsen går igjen uten makt.",ikke:"Må den tvinges, er drakten for trang.",feil:"Feil smøremiddel. Bruk det produsenten oppgir, ikke olje eller sprayfett."},
  {id:"tett",poster:"./assets/scenes/dykking-passer-tett.webp",name:"Lekkasjetest",gjor:"Er du i tvil, tett mansjettene, fyll drakten slik produsenten sier, og merk hvor det kommer ut.",hvorfor:"Da finner du hullet før et kaldt dykk.",
    sjekk:"Ingen våte flekker eller bobler.",passer:"Drakten er tett.",ikke:"Merk stedet, tørk helt og reparer etter anvisningen eller lever den inn.",feil:"Lim på våt drakt holder ikke."}
];
export const BIG=["Ekstra luft flytter seg rundt og gjør det vanskelig å holde dybden.","Luft til føttene, og støvler som kan gli av.","Mansjetter som lekker.","Mer bly for å komme ned."];
export const SMALL="For liten drakt gir dårlig bevegelse, kan hemme blodet og gir lite plass til varmt underull.";
export const CARE="Skyll utsiden i ferskvann etter dykket, med glidelåsen lukket, og skyll ventilene. Heng drakten opp ned i skyggen, og vreng den om den er våt inni. Smør glidelåsen når den er ren og tørr, og ikke brett den skarpt.";
