// Guide 2: two cylinders with a manifold on a backplate. H is the diver's right (-X in the model).
import {from,PLATE,STEPS as ENKEL} from "./oppsett-enkel.js?v=26aac752a8980b550002c8b2546956192624adba";

const FLASKS=["Flaske H","Flaske V"],VALVES=["Kran H","Kran V"],MANIFOLD=["Manifold","Isolasjonskran"];
const BANDS=["Bånd oppe","Bånd nede"],BOLTS=["Bolt oppe","Bolt nede"],NUTS=["Vingemutter oppe","Vingemutter nede"];
const WING=["Vinge","Vingeslange","Inflator"],RIG=[...FLASKS,...VALVES,...MANIFOLD,...BANDS,...BOLTS];
const RIGHT=["Førstetrinn H","DIN-skrue H","O-ring H"],LEFT=["Førstetrinn V","DIN-skrue V","O-ring V"];
const HOSES=["Slange lang","Slange kort","Slange HP","Slange vinge","Slange drakt"];
const ON_RIGHT=["Slange lang","Andretrinn","Slange vinge","Inflator"],ON_LEFT=["Slange kort","Reserve","Strikk","Slange HP","Manometer","Slange drakt","Draktkobling"];
// Where the three hand wheels sit, for the arrows.
const wheel=(side,dir)=>({around:`Kran ${side}`,at:[side==="H"?-.196:.196,.09,-.1],axis:[1,0,0],radius:.05,dir});
const midWheel=dir=>({around:"Isolasjonskran",at:[0,.168,-.108],axis:[0,1,0],radius:.05,dir});
const flows=(list,at)=>list.map(part=>({part,at}));

export const PARTS=[
  {name:"To like flasker",short:"Flasker",looks:"Samme volum, materiale og trykk.",parts:FLASKS},
  {name:"Manifold med isolasjonskran",short:"Manifold",looks:"Røret mellom flaskene, med en kran på hver side og en tredje i midten.",parts:[...VALVES,...MANIFOLD]},
  {name:"To flaskebånd",short:"Bånd",looks:"Stålbånd rundt begge flaskene, med en bolt midt på.",parts:[...BANDS,...BOLTS]},
  {name:"Bakplate i stål",short:"Bakplate",looks:"Flat plate med to hull midt etter ryggen.",parts:["Bakplate"]},
  {name:"Sele",looks:"Ett langt reim med spenne, D-ringer og skrittreim.",parts:PLATE.filter(name=>name!=="Bakplate")},
  {name:"Vinge for dobbeltsett",short:"Vinge",looks:"Bredere luftpose mellom plate og flasker.",parts:WING},
  {name:"To vingemuttere",short:"Muttere",looks:"Holder plate og vinge fast på båndboltene.",parts:NUTS},
  {name:"To førstetrinn (Apeks DST)",short:"Førstetrinn",looks:"Ett til hver side.",parts:[...RIGHT,...LEFT]},
  {name:"Hovedregulator på lang slange",short:"Lang slange",looks:"XTX50 på en slange på omtrent 2,1 meter.",parts:["Slange lang","Andretrinn"]},
  {name:"Reserve på kort slange",short:"Reserve",looks:"XTX50 på en slange på rundt 56 cm, med strikk rundt halsen.",parts:["Slange kort","Reserve","Strikk"]},
  {name:"Manometer",looks:"Rund trykkmåler på en slange på rundt 60 cm.",parts:["Slange HP","Manometer"]},
  {name:"Slange til vingen og til tørrdrakten",short:"Slanger",looks:"Tynne lavtrykksslanger. Draktslangen trengs bare med tørrdrakt.",parts:["Slange vinge","Slange drakt","Draktkobling"]},
  {name:"Karabiner",looks:"Klips til lang slange og manometer.",parts:["Karabin manometer","Karabin lang"]}
];

const harness={...ENKEL.find(step=>step.id==="sele"),id:"sele",aside:true};
export const STEPS=[
  {id:"deler",name:"Dette trenger du",gjor:"Legg alt utover og se at ingenting mangler. Tallene i bildet er de samme som i listen.",
    have:[],aside:true,layout:PARTS,cam:{az:0,el:0,pad:1.06},hold:1},
  {id:"tom",name:"Tøm flaskene og gjør klart",gjor:"Tøm begge flaskene helt før noe skrus. Ta av føttene og ta bort løse merker der båndene skal ligge. Mange lar verkstedet gjøre steg 1 til 4.",
    hvorfor:"Du skrur aldri på kraner eller manifold mot trykk.",sjekk:"Ingen lyd når kranene åpnes.",feil:"Det er trykk igjen, og en del kan skytes ut.",
    have:[],in:[...from(["Flaske H","Kran H"],[-.12,0,0],[0,.6]),...from(["Flaske V","Kran V"],[.12,0,0],[0,.6])],tag:[{part:"Flaske H",text:"Høyre flaske"},{part:"Flaske V",text:"Venstre flaske"}],cam:{az:0,el:8}},
  {id:"manifold",name:"Skru sammen manifolden",gjor:"Legg flaskene ved siden av hverandre og skru midtrøret inn i begge kranene for hånd, like langt på begge sider.",
    hvorfor:"Skjeve gjenger gir lekkasje og ødelagte deler.",sjekk:"Like mye gjenge synes på hver side, og ingenting er tvunget.",feil:"Én side tvinges. Skru ut og begynn på nytt.",
    have:["prev"],in:from(MANIFOLD,[0,.24,0],[0,.75]),arrow:{from:[0,.34,-.11],to:[0,.21,-.11]},glow:["Manifold"],
    tag:[{part:"Isolasjonskran",text:"Isolasjonskran"},{part:"Kran H",text:"Høyre kran"},{part:"Kran V",text:"Venstre kran"}],cam:{az:0,el:14,fit:[...VALVES,...MANIFOLD],pad:1.35}},
  {id:"band",name:"Sett på båndene",gjor:"Træ det øvre båndet rundt flaskene ved skulderen og det nedre slik at boltene får 279 mm mellom seg. Stram godt uten at båndet bøyer seg.",
    hvorfor:"Avstanden må passe de to hullene i bakplaten.",sjekk:"Mål 279 mm mellom boltene. Flaskene står parallelt og like høyt på gulvet.",feil:"Platen passer ikke, eller skjeve flasker spenner manifolden.",
    have:["prev"],in:[...from(["Bånd nede","Bolt nede"],[0,.55,0],[0,.65]),...from(["Bånd oppe","Bolt oppe"],[0,.4,0],[.2,.85])],
    props:[{shape:"box",size:[.006,.279,.006],pos:[.045,-.151,.02],color:0xffb35c,name:"mål"}],tag:[{part:"mål",text:"279 mm"}],cam:{az:22,el:6,fit:[...FLASKS,...VALVES],pad:1.05}},
  {id:"test",name:"Lekkasjetest etter fylling",gjor:"La verkstedet fylle. Spray såpevann på flaskehalser, midtrør og kraner.",
    hvorfor:"En ny montering kan lekke i hver overgang.",sjekk:"Ingen bobler noe sted.",feil:"Du strammer en lekkende del under trykk. Tøm, og la verkstedet rette det.",
    have:["prev"],glow:["Manifold"],fx:{type:"bobler",pos:[-.1,.11,-.1],length:.16},tag:[{part:"x",pos:[-.1,.11,-.1],text:"Slik ser en lekkasje ut"}],cam:{az:8,el:22,fit:[...VALVES,...MANIFOLD],pad:1.3}},
  {...harness},
  {id:"plate",name:"Legg vinge og plate på flaskene",gjor:"Reis settet. Træ vingen på de to boltene med den rillede slangen øverst til venstre, så bakplaten, og skru på mutrene.",
    hvorfor:"Vingen holdes klemt mellom flaskene og platen.",sjekk:"Plate og vinge sitter uten slark.",feil:"Vingen snus opp ned, så slangen kommer nederst.",
    have:[...RIG],in:[...from(WING,[0,0,.3],[0,.4]),...from(PLATE,[0,0,.55],[.3,.7]),...from(NUTS,[0,0,.75],[.65,1])],
    tag:[{part:"Vinge",text:"Vinge"},{part:"Bakplate",text:"Bakplate"},{part:"Vingemutter oppe",text:"Muttere"}],cam:{az:68,el:14,pad:1}},
  {id:"trinn-h",name:"Sett førstetrinn på høyre side",gjor:"Lang slange og slangen til vingen skal sitte på kronen av dette trinnet. Skru det inn i høyre kran for hånd, med kronen ned. Begge høytrykksporter har plugg.",
    hvorfor:"Regulatoren du puster i og vingen får gass fra samme side. Verkstedet eller instruktøren skrur slangene på første gang.",sjekk:"Trinnet sitter fast, og begge slanger går ned uten knekk.",feil:"Trinnene byttes om, og da stemmer ikke øvelsene med kranene.",
    have:["prev"],in:from(RIGHT,[0,.02,.2],[0,.35]),grow:[{part:"Slange lang",carry:"Andretrinn",at:[.35,.95]},{part:"Slange vinge",at:[.45,.85]}],
    tag:[{part:"Førstetrinn H",text:"Høyre førstetrinn"},{part:"Andretrinn",text:"Lang slange"},{part:"Slange vinge",end:1,text:"Til vingen"}],hold:3.4,cam:{az:152,el:26,pad:1}},
  {id:"trinn-v",name:"Sett førstetrinn på venstre side",gjor:"Dette trinnet har kort reserveslange, manometer på en port merket HP og eventuelt draktslange. Skru det inn i venstre kran.",
    hvorfor:"Må høyre side stenges, har du fortsatt en regulator.",sjekk:"Manometerslangen går ned langs venstre side, og reserven fram over høyre skulder.",feil:"Høytrykksslangen prøves i en lavtrykksport. Portene er merket, og ingenting skal tvinges.",
    have:["prev"],in:from(LEFT,[0,.02,.2],[0,.3]),grow:[{part:"Slange kort",carry:"Reserve",at:[.3,.7]},{part:"Slange HP",carry:"Manometer",at:[.45,.85]},{part:"Slange drakt",carry:"Draktkobling",at:[.6,1]}],
    tag:[{part:"Førstetrinn V",text:"Venstre førstetrinn"},{part:"Reserve",text:"Reserve"},{part:"Manometer",text:"Manometer"}],hold:3.4,cam:{az:208,el:26,pad:1}},
  {id:"lang",name:"Før den lange slangen",gjor:"Fra høyre trinn går slangen ned langs høyre side, inn under lykta eller midjereimet, skrått opp over brystet til venstre skulder, bak nakken og til munnen fra høyre. Klips den på høyre skulder-D-ring når den ikke er i bruk.",
    hvorfor:"Hele slangen skal kunne dras fri til makkeren.",sjekk:"Løft den over hodet. Hele lengden kommer fri uten å henge i noe.",feil:"Slangen ligger under skulderreimet eller under inflatoren og sitter fast når den skal gis bort.",
    have:["prev"],body:true,flow:[{part:"Slange lang",at:[0,1]}],tag:[{part:"Slange lang",end:0,text:"Start: høyre trinn"},{part:"Andretrinn",text:"Slutt: munnen"}],hold:4,cam:{az:-18,el:10,pad:1}},
  {id:"reserve",name:"Reserve i strikk og manometer",gjor:"Den korte slangen går over høyre skulder, med reserven i strikken rett under haka. Klips manometeret på venstre hofte, og la inflatoren ligge ved venstre skulder.",
    hvorfor:"Du når reserven med munnen selv om hendene er opptatt.",sjekk:"Bøy haka ned og treff munnstykket.",feil:"Strikken er for stram eller for lang, så reserven er vanskelig å få ut eller henger lavt.",
    have:["prev"],in:from(["Karabin manometer","Karabin lang"],[0,0,.18],[.4,1]),body:true,glow:["Reserve","Strikk","Manometer"],flow:[{part:"Slange kort",at:[0,.6]}],
    tag:[{part:"Reserve",text:"Reserve under haka"},{part:"Manometer",text:"Manometer på hofta"},{part:"Inflator",text:"Inflator"}],cam:{az:12,el:8,pad:1}},
  {id:"apne",name:"Åpne alle tre kraner",gjor:"Stå ved siden av settet. Åpne isolasjonskranen i midten, så høyre og venstre kran, sakte, med manometeret vendt bort.",
    hvorfor:"Alle tre skal stå åpne under vanlig dykking.",sjekk:"Manometeret viser trykket du venter, og begge regulatorer gir luft.",feil:"Isolasjonskranen står lukket. Da viser manometeret bare venstre flaske, og det kan være mye mindre i den andre enn du tror.",
    have:["prev"],arrow:[midWheel(1),wheel("H",-1),wheel("V",1)],flow:flows(HOSES,[.2,1]),tag:[{part:"Isolasjonskran",text:"1. Midten"},{part:"Kran H",text:"2. Høyre"},{part:"Kran V",text:"3. Venstre"}],hold:4,cam:{az:180,el:24,pad:1}},
  {id:"steng-h",name:"Hva høyre kran stenger",short:"Høyre kran stengt",gjor:"Stenger du høyre kran, mister den lange regulatoren og inflatoren til vingen gassen. Reserve, manometer og drakt virker. Manometeret viser trykket i begge flasker.",
    hvorfor:"Ved lekkasje må du stenge riktig kran uten å gjette. Øv med en kran om gangen, og åpne helt igjen før neste.",
    have:["prev"],arrow:wheel("H",1),ghost:ON_RIGHT,flow:flows(["Slange kort","Slange HP","Slange drakt"],[0,.5]),tag:[{part:"Kran H",text:"Stengt"},{part:"Reserve",text:"Virker"},{part:"Andretrinn",text:"Tom"}],cam:{az:180,el:50,pad:1}},
  {id:"steng-v",name:"Hva venstre kran stenger",short:"Venstre kran stengt",gjor:"Stenger du venstre kran, mister reserve, manometer og drakt gassen. Lang slange og inflator virker. Manometeret faller mot null når slangen tømmes, selv om flaskene har gass.",
    sjekk:"Åpne helt igjen før du går videre.",
    have:["prev"],arrow:wheel("V",-1),ghost:ON_LEFT,flow:flows(["Slange lang","Slange vinge"],[0,.5]),tag:[{part:"Kran V",text:"Stengt"},{part:"Andretrinn",text:"Virker"},{part:"Manometer",text:"Går mot null"}],cam:{az:180,el:50,pad:1}},
  {id:"steng-m",name:"Hva isolasjonskranen stenger",short:"Isolasjonskran stengt",gjor:"Stenger du kranen i midten, er flaskene skilt. Begge førstetrinn virker, hvert fra sin flaske. Manometeret viser bare venstre flaske.",
    sjekk:"Til slutt står alle tre kraner åpne, og begge regulatorer puster.",feil:"En kran blir stående stengt.",
    have:["prev"],arrow:midWheel(-1),ghost:["Manifold"],flow:flows(HOSES,[0,.5]),tag:[{part:"Isolasjonskran",text:"Stengt"},{part:"Flaske H",text:"Bare høyre trinn"},{part:"Flaske V",text:"Venstre trinn og manometer"}],cam:{az:180,el:42,pad:1}},
  {id:"drill",name:"Ventildrill",gjor:"I vannet øver du på å nå hver kran bak hodet, stenge og åpne den, i rekkefølgen kurset lærer, mens du holder dybden.",
    hvorfor:"Du må klare det uten å se og uten å synke eller stige.",sjekk:"Makkeren ser at alle kraner er åpne igjen.",feil:"Selen er for stram, eller du mister dybden.",
    have:["prev"],body:true,glow:["Kran H","Kran V","Isolasjonskran"],arrow:[wheel("H",1),wheel("V",-1)],tag:[{part:"Kran H",text:"Bak høyre øre"},{part:"Kran V",text:"Bak venstre øre"}],cam:{az:132,el:20,pad:1}},
  {id:"sdrill",name:"Gi luft til makkeren",gjor:"Ta den lange regulatoren ut av munnen, rekk den til makkeren med munnstykket riktig vei, ta reserven fra halsen og løsne hele slangen.",
    hvorfor:"Du gir fra deg en regulator du vet virker.",sjekk:"Makkeren puster rolig, du puster på reserven, og slangen er fri i full lengde.",feil:"Slangen henger fast under lykt eller reim.",
    have:["prev"],body:true,glow:["Slange lang","Andretrinn"],arrow:{from:[0,.17,.36],to:[0,.17,.62]},tag:[{part:"Andretrinn",text:"Til makkeren"},{part:"Reserve",text:"Din"}],cam:{az:58,el:10,fit:["Slange lang","Andretrinn","Reserve","Bakplate"],pad:1.2}},
  {id:"bobler",name:"Boblesjekk",gjor:"Rett under overflaten ser makkeren på flaskehalser, kraner, førstetrinn og midtrør bak ryggen din. Du gjør det samme for makkeren.",
    hvorfor:"Du ser ikke dine egne kraner.",sjekk:"Ingen jevne boblestrømmer, bare bobler fra utpusten.",feil:"Dere ser bare på slangene og glemmer midtrør og flaskehalser.",
    have:["prev"],glow:["Manifold","Kran H","Kran V","Førstetrinn H","Førstetrinn V"],fx:{type:"bobler",pos:[-.115,.1,-.07],length:.25},tag:[{part:"x",pos:[-.115,.1,-.07],text:"Her lekker det"}],cam:{az:165,el:28,fit:[...VALVES,...MANIFOLD,"Flaske H","Flaske V"],pad:1}}
];

export const CHECKS=["Båndene sitter, og plate og vinge har ingen slark.","Alle tre kraner er åpne.","Lang slange kommer fri, reserven sitter i strikken, og begge gir luft.",
  "Manometeret viser trykket du venter.","Vinge og drakt får gass og kan tømmes.","Settet står aldri uten tilsyn. Det er tungt og kan velte."];
export const AFTER=["Steng høyre og venstre kran med klokka.","Tøm begge regulatorer og koble fra inflatorslangene.","Skru av førstetrinnene og sett hetter på trinn og kraner.",
  "Skyll regulatorer, plate, sele og vinge i ferskvann. Bånd og manifold kan bli sittende. Se etter rust under båndene av og til."];
