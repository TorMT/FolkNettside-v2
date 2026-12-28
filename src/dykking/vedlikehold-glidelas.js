// A damaged zipper: how to see it, what you can do, and what the workshop does.
import {stagesArt} from "./vedlikehold-glidelas-art.js?v=2de50623495ccb059754474b55a24fd868197ddf";

const ZIP=["Stoff","Bånd","Endestopp","Glider"],SUIT=["Drakt","Sko","Halsmansjett","Mansjett H","Mansjett V","Lås bånd","Lås tenner","Glider","Ventil bryst","Ventil arm"];
const flat={az:-12,el:50,pad:1.02,fit:["Stoff"]};
const only=(part,text)=>({part,text});

export const WARNING="Dette er normalt en verkstedjobb. Glidelåsen er en av de dyreste delene av drakta, skjøten må være helt tett, og feil kan gi stor lekkasje, kulde og tap av oppdrift under vann. En skjevt limt lås kan også gjøre drakta vanskeligere å reparere etterpå.";
export const STEPS=[
  {id:"bz1",name:"Se om glidelåsen er ferdig",short:"Se etter skade",have:["Stoff","Bånd","Endestopp","Glider","Skadde tenner","Bøyd","Mangler","Rift","Salt","Lupe"],in:[{part:"Lupe",from:[-.18,0,0],at:[0,.8]}],hold:4,cam:{...flat},
    tag:[only("Bøyd","Bøyd tann"),only("Mangler","Tenner mangler"),only("Rift","Sprukket og frynset bånd")],
    gjor:"Dra den ut og se tann for tann og langs båndet. Skjeve eller manglende tenner, sprekker, frynser, knekk og en glider som hugger, er varsler. Salt og sand kan skylles bort, skader kan ikke.",hvorfor:"En skadet lås tetter ikke, og den kan gå fra litt fukt til åpen lekkasje.",feil:"Tvinge en glider som står fast."},
  {id:"bz2",name:"Bekreft lekkasjen",short:"Såpetest",have:[...ZIP,"Tenner","Skum","Lekkbobler"],in:[{part:"Skum",from:[0,.05,0],at:[0,.3]},{part:"Lekkbobler",from:[0,-.04,0],at:[.4,1]}],hold:3.6,cam:{...flat,el:36},
    tag:[only("Lekkbobler","Her lekker det")],
    gjor:"Lukk låsen, sett lett luft på drakta og stryk såpevann over låsen. Bobler viser hvor den lekker.",hvorfor:"Vått på brystet kan også komme fra en ventil eller en mansjett.",feil:"Anta at det er låsen."},
  {id:"bz3",name:"Bare skitt: rens, smør og test",short:"Skitt",have:[...ZIP,"Tenner","Voks","Hake"],in:[{part:"Voks",from:[-.27,0,0],at:[0,.6]},{part:"Hake",from:[0,.05,0],at:[.7,1]}],hold:3.4,cam:{...flat},
    gjor:"Er det bare skitt eller manglende voks, rengjør og smør som under Tørrdrakt, og test igjen.",hvorfor:"Ofte er det nok."},
  {id:"bz3b",name:"Skadet: ikke dykk med den",short:"Skadet",have:[...ZIP,"Skadde tenner","Rift","Teip","Kryss"],in:[{part:"Teip",from:[0,.08,0],at:[0,.5]},{part:"Kryss",from:[0,.05,0],at:[.6,1]}],hold:3,cam:{...flat},
    tag:[only("Kryss","Ikke teip, lim eller tettemasse")],
    gjor:"Er tenner eller bånd skadet, dykker du ikke i drakta før den er reparert.",hvorfor:"Det finnes ingen trygg nødreparasjon av en tett glidelås.",feil:"Teip, lim eller tettemasse over en skadet lås."},
  {id:"bz4",name:"Slik gjør verkstedet det",short:"Verkstedet",art:stagesArt(),
    list:["Varmer og tar ut","Sliper og renser","Merker midten","Limer i tynne lag","Legger ny lås fra midten","Ruller og teiper inni"],
    gjor:"Det gamle limet løsnes med varme, eventuelle sømmer sprettes, og den nye låsen limes inn uten spenninger.",
    hvorfor:"Skjøten må sitte på millimeteren og ha jevnt trykk hele veien, mest i endene.",feil:"Legge flatene sammen før de er siktet inn. Kontaktlim kan knapt flyttes etterpå."},
  {id:"bz5",name:"Test før du stoler på den",short:"Test",model:"dykking-vedlikehold-drakt",have:[...SUIT],glow:["Lås tenner","Lås bånd"],cam:{az:0,el:6,pad:1.05,fit:SUIT},tag:[only("Lås tenner","Ny lås")],
    gjor:"Be om trykktest før du henter drakta, og prøv selv på grunt vann før et vanlig dykk.",hvorfor:"Feil viser seg ofte i endene.",feil:"Første prøve på et dypt eller kaldt dykk."}
];
export const BLOCKS=[
  {title:"Kan du gjøre det selv?",text:"Britiske dykkere har en veiledning som regner det som noe som kan læres. Da må du ha limt mansjetter med godt resultat, ha en form å jobbe over, riktig lim og god lufting, og tåle at drakta må til verksted hvis det ikke går. Gjør det ikke på en drakt med garanti, på en tynn pustende drakt uten erfaring, eller på en plastlås med egen monteringsmåte. Denne siden er ingen oppskrift."}
];
