// What the workshop does with a regulator, explained so it can be understood, never done at home.
import {pressureArt,serviceArt,secondStageArt} from "./vedlikehold-art.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

const CUT=["Hus","Slangeuttak","Filter","Sete","Ventil","Membran","Fjær","O-ringer","Høytrykk","Mellomtrykk"];
const front={az:0,el:6,pad:1.08};
const only=(part,text)=>({part,text});

export const WARNING="NB. Dette er forklart så du skal forstå hva verkstedet gjør. Gjør det aldri selv. En regulator som er åpnet av en uten opplæring, kan svikte under vann.";
export const STEPS=[
  {id:"s1",name:"Trykket går ned i to trinn",short:"Mellomtrykk",art:pressureArt(false),
    gjor:"Førstetrinnet senker det høye flasketrykket til et jevnt mellomtrykk i slangene. Andretrinnet senker det videre til trykket rundt deg når du puster inn.",hvorfor:"Andretrinnet er laget for å holde igjen akkurat mellomtrykket."},
  {id:"s2",name:"Når mellomtrykket kryper",short:"Kryp",art:pressureArt(true),
    gjor:"Tetter ikke setet i førstetrinnet helt, fortsetter trykket i slangen å stige etter innpust. Til slutt klarer ikke andretrinnet å holde igjen, og det begynner å suse eller fossblåse.",hvorfor:"Derfor måler verkstedet mellomtrykket og ser om det står stille.",feil:"Stramme eller justere andretrinnet for å stoppe susingen."},
  {id:"s3",name:"Hva verkstedet gjør",short:"Verkstedet",art:serviceArt(),
    list:["Måler","Tar fra hverandre","Renser","Bytter slitedeler","Setter sammen","Stiller inn og tester"],
    gjor:"Verkstedet går gjennom disse stegene.",hvorfor:"O-ringer byttes vanligvis selv om de ser hele ut.",feil:"Tro at lite bruk betyr at den ikke trenger service."},
  {id:"s4",name:"Filteret",section:"Slitedelene i førstetrinnet",have:[...CUT],glow:["Filter"],cam:{...front},tag:[only("Filter","Filter"),only("Høytrykk","Fra flaska")],
    gjor:"Filteret stopper smuss fra flaska.",hvorfor:"Det kan bli tett eller vise tegn på fukt."},
  {id:"s4b",name:"Et filter med belegg",short:"Belegg",have:[...CUT,"Belegg"],in:[{part:"Belegg",from:[0,-.05,.02],at:[.1,.8]}],cam:{az:0,el:6,d:.66,to:[0,-.1,0]},tag:[only("Belegg","Grønt eller brunt: fukt har vært inne")],
    gjor:"Ser du grønt eller brunt belegg i inntaket, skal regulatoren til verkstedet.",feil:"Fortsette å bruke den."},
  {id:"s4c",name:"Setet",have:[...CUT],glow:["Sete","Ventil"],cam:{...front},tag:[only("Sete","Setet"),only("Ventil","Ventilen")],
    gjor:"Setet stenger for høytrykket hver gang du slutter å puste inn.",hvorfor:"Det slites av hvert eneste pust."},
  {id:"s4d",name:"Et slitt sete",short:"Slitt sete",have:[...CUT,"Hakk"],glow:["Hakk"],in:[{part:"Hakk",from:[0,0,0],at:[.2,.3]}],cam:{az:0,el:6,d:.62,to:[0,-.035,0]},fx:{type:"luft",pos:[.018,-.03,.025],dir:[0,1,0],length:.07,spread:.012},tag:[only("Hakk","Hakk: trykket siver forbi")],
    gjor:"Med et hakk i setet stenger det ikke helt, og mellomtrykket kryper."},
  {id:"s4e",name:"Membran eller stempel",short:"Membran",have:[...CUT],glow:["Membran","Fjær"],cam:{...front},tag:[only("Membran","Membran"),only("Fjær","Fjær"),only("Mellomtrykk","Til slangene")],
    gjor:"Membranen eller stempelet styrer ventilen etter trykket, sammen med fjæra.",hvorfor:"Da holder mellomtrykket seg jevnt.",note:"Noen regulatorer har membran, andre stempel. Tegningen viser prinsippet."},
  {id:"s4f",name:"O-ringene",short:"O-ringer",have:[...CUT],glow:["O-ringer"],cam:{...front},tag:[only("O-ringer","O-ringer i skjøtene")],
    gjor:"O-ringene tetter skjøtene.",hvorfor:"De eldes, også når regulatoren ligger."},
  {id:"s5",name:"Andretrinnet: innpust",short:"Innpust",section:"Slitedelene i andretrinnet",art:secondStageArt("in"),
    gjor:"Membranen merker at du puster inn og trykker på en arm som åpner ventilen. Setet tetter igjen etterpå."},
  {id:"s5b",name:"Utpust",art:secondStageArt("out"),gjor:"Utåndingsventilen slipper luften ut uten å slippe vann inn."},
  {id:"s5c",name:"Hull i membranen",short:"Hull",art:secondStageArt("hole"),gjor:"Hull i membranen eller en dårlig utåndingsventil gir vann i pusten.",feil:"Fortsette å dykke med den."},
  {id:"s5d",name:"Slitt sete i andretrinnet",short:"Susing",art:secondStageArt("seat"),gjor:"Et slitt sete gir susing. Lever den inn.",feil:"Skylle med sand i huset, eller trykke på dusjen uten trykk."}
];
