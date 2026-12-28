// The 3D of the FSR: the steps of service-fsr-tekst.js on the bench of service-rega.js.
import * as own from "./service-fsr-tekst.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {scene,tool,thread,left,right,down,front} from "./service-scener.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {bench,layMat,gauge,greased,dry,fromBelow,ULTRA,BUBBLES,TUB} from "./service-rega.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

/* Which parts are new at a service (AP5825 s. 18). */
export const RED=["Membran","Hydrostatisk membran","Ventil","Ventilflate","O-ring sete","O-ring plugg","O-ring i plugg","O-ring plugger","O-ring DIN","O-ring kobling","Filter"];
const PARTS=["Hus","Plugger","O-ring plugger","Høytrykksluft","Mellomtrykksluft","Endekappe","Hydrostatisk membran","Overføringsstykke","Justeringsskrue","Hovedfjær",
  "Membranklemme","Fjærholder","Membran","Løftepinne","HP-sete","O-ring sete","Ventil","Ventilflate","Ventilfjær","Balanseplugg","O-ring plugg","O-ring i plugg",
  "DIN-kobling","DIN-ratt","O-ring DIN","O-ring kobling","Filter"];
const CUTS=["Hus","Membranklemme","Endekappe","Balanseplugg","DIN-kobling","DIN-ratt"];
export function scenes(){
  const mat=layMat([
    [["Plugger",.016,.016],["O-ring plugger",.014,.012],["Balanseplugg",.012,.012],["O-ring plugg",.003,.012],["O-ring i plugg",.002,.006],["Ventilfjær",.004,.006],["Ventil",.012,.005],["HP-sete",.004,.008],["O-ring sete",.002,.008],["Endekappe",.011,.027],["Hydrostatisk membran",.003,.0225],["Overføringsstykke",.016,.01]],
    [["Membranklemme",.02,.024],["Justeringsskrue",.004,.015],["Hovedfjær",.01,.012],["Fjærholder",.003,.014],["Membran",.002,.022],["Løftepinne",.012,.007],["DIN-kobling",.012,.02],["DIN-ratt",.022,.011],["O-ring kobling",.01,.002],["O-ring DIN",.012,.002],["Filter",.008,.007]]
  ]);
  mat["Hus"]=[.01,-.099,0];
  mat["Ventilflate"]=[mat["Ventil"][0]-.012,mat["Ventil"][1],mat["Ventil"][2]];
  const plug=thread("Plugger",front,[.01,0,.037],{radius:.02,turns:3,tools:[tool("Unbrako",[.01,0,.035],front,{roll:180})]});
  const groups={
    plugs:[{turn:plug},{parts:["Plugger","O-ring plugger"],along:[0,0,.05]}],
    balance:[{turn:thread("Balanseplugg",right,[.058,0,0],{radius:.022,turns:3,tools:[tool("Unbrako stor",[.0495,0,0],right,{roll:180})]}),parts:["Balanseplugg","O-ring plugg","O-ring i plugg"],along:[.05,0,0]},
      {parts:"Ventilfjær",along:[.05,.022,0]},{parts:["Ventil","Ventilflate"],along:[.058,.036,0]}],
    cap:[{turn:thread("Endekappe",left,[-.05,0,0],{radius:.042,tools:[tool("C-nøkkel",[-.048,0,0],left)]}),parts:["Endekappe","Hydrostatisk membran"],along:[-.045,0,0]},
      {parts:"Overføringsstykke",along:[-.03,0,0]}],
    clamp:[{turn:thread("Membranklemme",left,[-.012,0,0],{radius:.036,tools:[tool("C-nøkkel liten",[-.016,0,0],left,{roll:70})]}),parts:["Membranklemme","Justeringsskrue","Hovedfjær"],along:[-.055,0,0]}],
    membrane:[{parts:"Fjærholder",along:[-.04,.025,0]},{parts:"Membran",along:[-.05,0,0]}],
    lifter:[{parts:"Løftepinne",along:[-.05,.025,0]}],
    din:[{turn:thread("DIN-kobling",down,[.018,-.07,0],{radius:.034,tools:[tool("Unbrako stor",[.018,-.061,0],down)]}),parts:["DIN-kobling","DIN-ratt","O-ring DIN","O-ring kobling"],along:[0,-.04,0]},
      {parts:"Filter",along:[0,-.055,.022]}],
    seat:[{parts:["HP-sete","O-ring sete"],along:[.05,0,0]}]
  };
  const B=bench({id:"fsr",parts:PARTS,cuts:CUTS,mat,groups}),{first,back,gaugeOn,inWater,wash,tools,mats,gone,spec}=B;
  /* The seat tool goes in through the narrow hole and the body is off the handle, resting on a soft block. */
  const loose={...spec,parts:[...PARTS,"Klosse"]};
  const soft={"Klosse":[.02,.036,0]};
  const seatOut=scene(loose,{place:B.laid([...gone("seat"),"seat"]),off:soft,items:groups.seat,cut:["Hus"],
    tools:[tool(["Seteverktøy","Seteverktøy spiss"],[.0135,0,0],left,{pull:[.05,0,0],during:[0,.5],show:[0,.55]})],cam:{az:8,el:16},
    tag:[{part:"HP-sete",text:"Setet går ut på pluggsiden"},{part:"Klosse",text:"Mykt underlag"},{part:"Seteverktøy",text:"Inn gjennom det lille hullet",show:[0,.4]}]});
  seatOut.calm=.22; // the still picture shows the tool on its way in
  const after=["plugs","balance","cap","clamp","membrane","lifter","din"];
  const seatIn=scene(loose,{place:B.laid([...after,"seat"]),off:soft,way:-1,items:groups.seat,cut:["Hus"],green:["O-ring sete"],
    tools:[tool(["Seteverktøy","Seteverktøy spiss"],[.0706,0,0],right,{pull:[-.05,0,0],during:[.5,1],show:[.4,1]})],cam:{az:8,el:16},
    tag:[greased("Fett: tynn hinne","O-ring sete"),{part:"Flate setekant",text:"Setekanten mot verktøyet"}]});
  seatIn.red=["Flate setekant"];seatIn.have=[...seatIn.have,"Flate setekant"];
  seatIn.in.push({part:"Flate setekant",put:[.05,0,0],at:seatIn.in[0].at});seatIn.place["Flate setekant"]=mat["HP-sete"];

  const plugsOff=["plugs","balance","cap","clamp","membrane","lifter","din","seat"];
  const out={
    A0:first({gone:["plugs"],cam:{az:0,el:4,box:[[-.065,-.075,-.02],[.065,.045,.02]]},tag:[{part:"a",text:"Høytrykk inn",pos:[.019,-.022,0]},{part:"b",text:"Mellomtrykk ut",pos:[.02,.019,0]},{part:"Membran",text:"Membran og fjær styrer"},{part:"Ventil",text:"Ventil mot sete"}]}),
    A1:first({cut:false,cam:{az:28,el:18,box:[[-.075,-.075,-.05],[.075,.05,.06]]}}),
    A2:tools([{name:"Arbeidshåndtak",parts:["Arbeidshåndtak"]},{name:"C-nøkkel",parts:["C-nøkkel"],yaw:90},{name:"Seteverktøy",parts:["Seteverktøy","Seteverktøy spiss"]},
      {name:"Unbrako 5 og 6 mm",short:"Unbrako",parts:["Unbrako","Unbrako stor"]},{name:"Fastnøkler",parts:["Fastnøkkel","Nøkkel liten"],yaw:90},
      {name:"O-ringverktøy",parts:["Pirke"]},{name:"Trepinne",parts:["Trepinne"]},{name:"Manometer",parts:["Manometer kobling","Manometer slange","Manometer hus","Manometer skive","Manometer streker","Manometer nål"]}]),
    Deler:mats(RED,[{part:"Membran",text:"Rødt: byttes"},{part:"Hus",text:"Huset beholdes"},{part:"HP-sete",text:"Sete: om slitt"}]),

    C1:first({doing:["plugs"],cam:{az:30,el:24}}),
    C2:first({gone:gone("balance"),doing:["balance"],cam:{az:16,el:18},tag:[{part:"O-ring plugg",text:"Tre O-ringer"}]}),
    C3:first({gone:gone("cap"),doing:["cap"],cam:{az:-34}}),
    C4:first({gone:gone("clamp"),doing:["clamp"],cam:{az:-34}}),
    C5:first({gone:gone("membrane"),doing:["membrane"],tools:[tool("Pirke",[-.005,.019,0],[-.75,.66,0])],red:["Flate membrankant"],cam:{az:-42,el:18},tag:[{part:"Flate membrankant",text:"Ikke merk anleggsflaten"}]}),
    C6:first({gone:gone("lifter"),doing:["lifter"],cam:{az:-42,el:18},tag:[{part:"Løftepinne",text:"Løftepinnen"}]}),
    C7:fromBelow(first({gone:gone("din"),doing:["din"],cam:{az:26,el:17},tag:[{part:"Filter",text:"Se på filteret"}]})),
    C8:seatOut,

    E1:wash({"Balanseplugg":[-.04,-.099,.048],"Membranklemme":[.028,-.089,.074],"Endekappe":[-.018,-.088,.078],"Justeringsskrue":[.02,-.1,.04]},{keep:ULTRA,ghost:["UL front"],fx:BUBBLES,...TUB,tag:[{part:"UL tall",text:"Ca. 6 minutter"}]}),
    E2:wash({"Balanseplugg":[.11,-.099,.04],"Endekappe":[.135,-.088,.065],"Justeringsskrue":[.16,-.1,.04]},{keep:["Skyllebolle","Skyllevann"],box:[[.075,-.125,0],[.195,-.04,.11]],tag:[{part:"Skyllebolle",text:"Lunkent ferskvann"}]}),
    E3:wash({"O-ring sete":[-.05,-.112,.07],"O-ring plugg":[-.02,-.11,.07],"O-ring kobling":[.02,-.12,.07],"O-ring DIN":[.055,-.12,.07],"Fettube":[.115,-.11,.07]},{green:["O-ring sete","O-ring plugg","O-ring kobling","O-ring DIN"],box:[[-.08,-.125,.03],[.15,-.085,.11]],el:40,tag:[greased("Svært tynn hinne","O-ring plugg")]}),
    E4:wash({"Balanseplugg":[-.07,-.108,.055],"Membranklemme":[-.01,-.096,.055],"Endekappe":[.06,-.092,.055],"Fettube":[.11,-.11,.055]},{tag:[{part:"Endekappe",text:"Bare autorisert sett og gass"}]}),

    M1:seatIn,
    M2:fromBelow(back(["plugs","balance","cap","clamp","membrane","lifter"],["din"],{green:["O-ring DIN","O-ring kobling"],cam:{az:26,el:17},
      tag:[greased("Ny smurt O-ring","O-ring kobling"),dry("Nytt filter gjennom O-ringen","Filter"),{part:"DIN-kobling",text:"20 Nm (AP5825)"}]})),
    M3:back(["plugs","balance","cap","clamp"],["membrane","lifter"],{red:["Flate membrankant"],cam:{az:-34},tag:[dry("Ny membran, ikke fett","Membran")]}),
    M4:back(["plugs","balance","cap"],["clamp"],{cam:{az:-34},tag:[{part:"Membranklemme",text:"Metall mot metall"}]}),
    M5:back(["plugs","cap"],["balance"],{green:["O-ring plugg","O-ring i plugg"],cam:{az:30},tag:[greased("Fett på O-ringene","O-ring plugg"),{part:"Balanseplugg",text:"8 Nm (AP5825)"}]}),

    J1:first({gone:["plugs"],cut:false,cam:{az:20,el:14,box:[[-.11,-.07,-.02],[.11,.12,.05]]},tag:[{part:"a",text:"Luft ut av åpne porter",pos:[.021,.06,0]}],extra:{fx:{type:"luft",pos:[.021,.026,0],dir:[0,1,0],length:.09,spread:.02,size:.35,n:30}}}),
    J2:back(["cap"],["plugs"],{tools:[gauge],green:["O-ring plugger"],cam:{az:30,el:20,box:[[-.11,-.07,-.02],[.11,.14,.05]]},tag:[greased("Nye O-ringer","O-ring plugger")]}),
    J3:scene(spec,{place:B.laid(["cap"]),way:-1,items:[{turn:thread("Justeringsskrue",left,[-.04,0,0],{radius:.027,turns:.125,tools:[tool("Unbrako stor",[-.035,0,0],left)]})}],
      cut:CUTS.filter(name=>name!=="Endekappe"),tools:[gauge,tool("Arbeidshåndtak",[.021,-.011,-.031],[0,-.35,-.94])],cam:{az:-30,box:[[-.12,-.08,-.02],[.09,.14,.05]]},tag:[{part:"Manometer skive",text:"Med klokka (inn): trykket opp"}]}),
    J4:first({gone:["cap"],tools:[gauge],cut:CUTS.filter(name=>name!=="Endekappe"),cam:{az:-24,el:12,box:[[-.11,-.07,-.02],[.11,.14,.05]]},tag:[{part:"Manometer skive",text:"9–10 bar, nålen står"}]}),
    J5:back([],["cap"],{tools:[gauge],cam:{az:-30,box:[[-.15,-.1,-.02],[.1,.14,.14]]},tag:[{part:"Hydrostatisk membran",text:"Ny membran i kappen"}]}),

    F1:inWater([{part:"b",text:"Jevne bobler er lekkasje",pos:[.047,.008,0]}]),
    F2:gaugeOn([{part:"Manometer skive",text:"Høyst 0,25 bar kryp"}],{el:8}),
    F3:first({cut:false,cam:{az:-28,el:20,box:[[-.09,-.09,-.03],[.09,.06,.05]]}})
  };
  out.J3.tag[0].text="Inn: med klokka";
  return out;
}

/** The entry in the model picker, and what guidesOf needs. */
export const MODEL={name:"FSR",manual:"Apeks AP5825 utg. 4, 2005 (FSR og FST)",checked:"Tall og rekkefølge er lest i manualen.",
  lead:"Apeks FSR: ta 1. trinnet fra hverandre, vaske, sette sammen og prøve.",
  own:{id:"fsr",name:"FSR",scenes,text:own.TEXT,faults:own.FAULTS,stop:own.STOP,unknown:own.UNKNOWN,replaced:own.REPLACED,sources:own.SOURCES,
    tabs:{
      start:{title:"Før du begynner",intro:"Etter Apeks AP5825 utg. 4 (2005). Bruk manualen for din modell og årgang. Alt skal ligge klart før noe åpnes.",ids:["A0","A1","A2"]},
      demonter1:{title:"Demontere 1. trinn (FSR)",intro:"Tall i parentes er delnummer i AP5825 utg. 4. FSR har uttakbart høytrykkssete.",ids:["C1","C2","C3","C4","C5","C6","C7","C8"],after:"Vask delene før du setter noe sammen igjen."},
      vask:{title:"Vask og oksygenrens",intro:"Etter AP5825 utg. 4, s. 13–14.",ids:["E1","E2","E3","E4"]},
      sammen:{title:"Sette sammen, stille og prøve",intro:"Etter AP5825 utg. 4 (2005). Bruk nye deler fra servicesettet.",ids:["M1","M2","M3","M4","M5","J1","J2","J3","J4","J5","F1","F2","F3"],sections:{M1:"Montering",J1:"Justering",F1:"Sluttprøve"}}
    }}};
