// The 3D of the Legend: the steps of service-legend-tekst.js on the bench of service-rega.js.
import {scene,tool,thread,left,right,down} from "./service-scener.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {bench,layMat,gauge,greased,dry,fromBelow,ULTRA,BUBBLES,TUB} from "./service-rega.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import * as own from "./service-legend-tekst.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

/* The parts in the service kit (bold in the drawing, s. 17) and the DIN head O-ring. */
export const RED=["Membran","Underlagsskive","Sekundærmembran","O-ring sete","HP-sete","Blå flate","Stoppskive","O-ring i plugg","O-ring plugg","O-ring plugger","O-ring DIN","O-ring kobling","Filter"];
const PARTS=["Hus","Plugger","O-ring plugger","Gummihus","Høytrykksluft","Mellomtrykksluft","Hette","Ribbeskive","Sekundærmembran","Stempel","Avstandsring","Justeringsskrue","Fjærskive","Hovedfjær",
  "Tørrkammer","Fjærpute","Underlagsskive","Membran","Pinnestøtte","Stift","Sete","O-ring sete","HP-sete","Blå flate","Ventilfjær","Plugg","Stoppskive","O-ring i plugg","O-ring plugg",
  "DIN-kobling","DIN-ratt","O-ring DIN","O-ring kobling","Filter"];
const CUTS=["Hus","Plugger","O-ring plugger","Gummihus","Hette","Ribbeskive","Avstandsring","Justeringsskrue","Tørrkammer","Plugg","DIN-kobling","DIN-ratt"];
const KEY=name=>tool("Unbrako stor",[name,0,0],left);
export function scenes(){
  const mat=layMat([
    [["Hette",.02,.026],["Ribbeskive",.002,.021],["Sekundærmembran",.004,.022],["Stempel",.009,.01],["Avstandsring",.01,.021],["Justeringsskrue",.006,.011],["Fjærskive",.002,.01],["Hovedfjær",.009,.01],["Tørrkammer",.019,.023],["Fjærpute",.004,.012]],
    [["Underlagsskive",.002,.022],["Membran",.002,.022],["Pinnestøtte",.002,.006],["Stift",.012,.002],["Plugg",.012,.012],["Ventilfjær",.005,.006],["HP-sete",.012,.005],["O-ring plugg",.002,.009],["O-ring i plugg",.002,.005],["Stoppskive",.003,.005],["Sete",.004,.008],["O-ring sete",.002,.008]],
    [["DIN-kobling",.012,.02],["DIN-ratt",.022,.011],["O-ring kobling",.01,.002],["O-ring DIN",.012,.002],["Filter",.008,.007]]
  ]);
  Object.assign(mat,{"Blå flate":[mat["HP-sete"][0]-.012,mat["HP-sete"][1],mat["HP-sete"][2]],"Hus":[.01,-.099,-.045],"Gummihus":[.075,-.098,-.045],"Plugger":[-.07,-.1,-.045],"O-ring plugger":[-.115,-.105,-.045]});
  const spanner=tool("Nøkkel 32",[-.031,0,0],left,{roll:25});
  const groups={
    cap:[{turn:thread("Hette",left,[-.058,0,0],{radius:.034,tools:[KEY(-.0515)]}),parts:["Hette"],along:[-.05,0,0]},{parts:"Ribbeskive",along:[-.04,.03,0]}],
    outer:[{parts:"Sekundærmembran",along:[-.045,0,0]},{parts:"Stempel",along:[-.04,.022,0]},{parts:"Avstandsring",along:[-.04,0,0]}],
    screw:[{turn:thread("Justeringsskrue",left,[-.047,0,0],{radius:.024,tools:[KEY(-.038)]}),parts:"Justeringsskrue",along:[-.035,0,0]},{parts:"Fjærskive",along:[-.035,.03,0]},{parts:"Hovedfjær",along:[-.035,.045,0]}],
    chamber:[{turn:thread("Tørrkammer",left,[-.012,0,0],{radius:.035,tools:[spanner]}),parts:"Tørrkammer",along:[-.055,0,0]},{parts:"Fjærpute",along:[-.04,.03,0]},{parts:"Underlagsskive",along:[-.04,0,0]}],
    membrane:[{parts:"Membran",along:[-.045,0,0]},{parts:"Pinnestøtte",along:[-.035,.025,0]},{parts:"Stift",along:[-.05,.04,0]}],
    plug:[{turn:thread("Plugg",right,[.06,0,0],{radius:.022,turns:3,tools:[tool("Unbrako stor",[.0495,0,0],right,{roll:180})]}),parts:["Plugg","O-ring plugg","O-ring i plugg","Stoppskive"],along:[.05,0,0]},
      {parts:"Ventilfjær",along:[.05,.022,0]},{parts:["HP-sete","Blå flate"],along:[.058,.036,0]}],
    rings:[{parts:"O-ring plugg",along:[-.02,.02,0]},{parts:"O-ring i plugg",along:[-.04,0,0]},{parts:"Stoppskive",along:[-.055,0,0]}],
    seat:[{parts:["Sete","O-ring sete"],along:[.05,0,0]}],
    din:[{turn:thread("DIN-kobling",down,[.018,-.07,0],{radius:.034,tools:[tool("Unbrako stor",[.018,-.061,0],down)]}),parts:["DIN-kobling","DIN-ratt","O-ring DIN","O-ring kobling"],along:[0,-.04,0]},
      {parts:"Filter",along:[0,-.055,.022]}],
    ports:[{parts:["Plugger","O-ring plugger"],along:[0,.05,.03]},{parts:"Gummihus",along:[.045,0,0]}]
  };
  const B=bench({id:"legend",parts:PARTS,cuts:CUTS,mat,groups,open:true}),{first,back,inWater,wash,tools,mats,gone,spec}=B;
  /* Lying on a soft block, with the plug side and the diaphragm side both open. */
  const loose={...spec,parts:[...PARTS,"Klosse"]},soft={"Klosse":[.02,.036,0]},onDin={"Klosse":[.02,.004,0]},SEATTOOL=["Seteverktøy","Seteverktøy spiss"];
  const seatOut=scene(loose,{place:B.laid([...gone("seat"),"seat"]),off:onDin,items:groups.seat,cut:["Hus","Plugger","O-ring plugger","Gummihus","DIN-kobling","DIN-ratt"],
    tools:[tool(SEATTOOL,[.0135,0,0],[-1,.06,0],{pull:[.05,0,0],during:[0,.5],show:[0,.55]})],cam:{az:8,el:16},
    tag:[{part:"Sete",text:"Setet går ut på pluggsiden"},{part:"Seteverktøy",text:"Fra membransiden, litt på skrå",show:[0,.4]},{part:"Klosse",text:"Mykt underlag"}]});
  seatOut.calm=.22;
  const before=["cap","outer","screw","chamber","membrane","plug","rings","din"];
  const seatIn=scene(loose,{place:B.laid([...before,"seat"]),off:soft,way:-1,items:groups.seat,cut:["Hus","Plugger","O-ring plugger","Gummihus"],green:["O-ring sete"],
    tools:[tool(SEATTOOL,[.0706,0,0],right,{pull:[-.05,0,0],during:[.5,1],show:[.4,1]})],cam:{az:8,el:16},
    tag:[greased("Fett: tynn hinne","O-ring sete"),{part:"Flate setekant",text:"Kronen mot plastenden"}]});
  seatIn.red=["Flate setekant"];seatIn.have=[...seatIn.have,"Flate setekant"];
  seatIn.in.push({part:"Flate setekant",put:[.05,0,0],at:seatIn.in[0].at});seatIn.place["Flate setekant"]=mat["Sete"];
  /* The plug alone, cut in two, the washer and the O-ring drawn out of it. */
  const washer=scene({...spec,parts:["Plugg","Stoppskive","O-ring i plugg","O-ring plugg"],bench:{}},{cut:["Plugg","Stoppskive","O-ring i plugg","O-ring plugg"],
    off:{"Stoppskive":[-.017,0,0],"O-ring i plugg":[-.023,0,0]},green:["O-ring i plugg"],cam:{az:0,el:0,pad:1.08,min:.08,box:[[.006,-.014,-.004],[.058,.016,.004]]},
    tag:[{part:"a",text:"Hul side mot O-ringen",pos:[.0236,.0045,0]},{part:"b",text:"O-ring (22)",pos:[.0175,-.0041,0]},{part:"c",text:"Plugg (20)",pos:[.048,.01,0]}]});

  const out={
    A0:first({cam:{az:0,el:4,box:[[-.065,-.075,-.02],[.065,.045,.02]]},tag:[{part:"a",text:"Høytrykk inn",pos:[.019,-.022,0]},{part:"b",text:"Mellomtrykk ut",pos:[.02,.019,0]},{part:"Sekundærmembran",text:"Vannet trykker her"},{part:"Hovedfjær",text:"Tørt kammer"},{part:"Sete",text:"Sete"}]}),
    A1:first({cut:false,cam:{az:28,el:18,box:[[-.075,-.075,-.05],[.075,.05,.06]]}}),
    A2:tools([{name:"Holdeverktøy",parts:["Arbeidshåndtak"]},{name:"Seteverktøy",parts:SEATTOOL},{name:"32 mm fastnøkkel",short:"32 mm nøkkel",parts:["Nøkkel 32"],yaw:90},
      {name:"Unbrako",parts:["Unbrako","Unbrako stor"]},{name:"O-ringverktøy",parts:["Pirke"]},{name:"3 mm stang",parts:["Trepinne"]},{name:"Manometer",parts:["Manometer kobling","Manometer slange","Manometer hus","Manometer skive","Manometer streker","Manometer nål"]}]),
    Deler:mats(RED,[{part:"Membran",text:"Rødt: byttes"},{part:"Hus",text:"Huset beholdes"},{part:"Sete",text:"Sete: om skadet"}]),

    C1:first({cut:false,cam:{az:30,el:22},tag:[{part:"b",text:"MP-port ledig",pos:[.021,.025,0]}]}),
    C2:first({gone:gone("cap"),doing:["cap"],cam:{az:-34}}),
    C3:first({gone:gone("outer"),doing:["outer"],cam:{az:-34},tag:[{part:"Stempel",text:"Stempelet faller ut"}]}),
    C4:first({gone:gone("screw"),doing:["screw"],cam:{az:-30}}),
    C5:first({gone:gone("chamber"),doing:["chamber"],cam:{az:-34},tag:[{part:"Underlagsskive",text:"Skiven lirkes ut"}]}),
    C6:first({gone:gone("membrane"),doing:["membrane"],red:["Flate membrankant"],cam:{az:-30,el:18},tag:[{part:"a",text:"Litt luft i MP-porten",pos:[.021,.05,0]}],extra:{fx:{type:"luft",pos:[.021,.066,0],dir:[0,-1,0],length:.042,spread:.004,size:.3,n:14}}}),
    C7:first({gone:gone("plug"),doing:["plug"],cam:{az:16,el:18}}),
    C8:{...washer,off:{"O-ring plugg":[-.002,.02,0],"O-ring i plugg":[-.026,0,0],"Stoppskive":[-.017,0,0]},green:[],
      cam:{...washer.cam,box:[[.006,-.014,-.004],[.058,.033,.004]]},tag:[{part:"O-ring plugg",text:"O-ring (23)"},{part:"a",text:"O-ring (22)",pos:[.0145,-.0041,0]},{part:"b",text:"Stoppskive (21)",pos:[.0255,.0045,0]},{part:"c",text:"Plugg (20)",pos:[.048,.01,0]}]},
    C9:seatOut,
    C10:fromBelow(first({gone:gone("din"),doing:["din"],cam:{az:26,el:17},tag:[{part:"Filter",text:"Se på filteret"}]})),
    C11:first({gone:gone("ports"),doing:["ports"],cam:{az:30,el:24}}),

    E1:wash({"Plugg":[-.04,-.099,.048],"Tørrkammer":[.028,-.089,.074],"Hette":[-.022,-.088,.08],"Justeringsskrue":[.02,-.1,.04]},{keep:ULTRA.filter(name=>name!=="UL tall"),ghost:["UL front"],fx:BUBBLES,...TUB,tag:[{part:"UL panel",text:"Varmt vann med oppvaskmiddel"}]}),
    E2:wash({"Plugg":[.11,-.099,.04],"Hette":[.135,-.088,.065],"Justeringsskrue":[.16,-.1,.04]},{keep:["Skyllebolle","Skyllevann"],box:[[.075,-.125,0],[.195,-.04,.11]],tag:[{part:"Skyllebolle",text:"10 minutter"}]}),
    E3:wash({"O-ring sete":[-.05,-.112,.07],"O-ring plugg":[-.02,-.11,.07],"O-ring kobling":[.02,-.12,.07],"O-ring DIN":[.055,-.12,.07],"Fettube":[.115,-.11,.07]},{green:["O-ring sete","O-ring plugg","O-ring kobling","O-ring DIN"],box:[[-.08,-.125,.03],[.15,-.085,.11]],el:40,tag:[greased("Tynn hinne","O-ring plugg")]}),
    E4:wash({"Plugg":[-.07,-.108,.055],"Tørrkammer":[-.01,-.096,.055],"Hette":[.06,-.092,.055],"Fettube":[.11,-.11,.055]},{tag:[{part:"Tørrkammer",text:"Egen framgangsmåte"}]}),

    M1:back(["cap","outer","screw","chamber","membrane","plug","seat","din"],["ports"],{green:["O-ring plugger"],cam:{az:30,el:24},tag:[greased("Nye smurte O-ringer","O-ring plugger")]}),
    M2:seatIn,
    M3:washer,
    M4:back(["cap","outer","screw","chamber","membrane"],["plug"],{green:["O-ring plugg","O-ring i plugg"],cam:{az:30},tag:[{part:"Blå flate",text:"Blå side innover",show:[0,.6]},{part:"Plugg",text:"0,5 m.kg, ca. 5 Nm"}]}),
    M7:back(["cap","outer","screw"],["chamber"],{cam:{az:-34},tag:[{part:"Tørrkammer",text:"2,5 m.kg, ca. 25 Nm"}]}),
    M8:back(["cap","outer"],["screw"],{cam:{az:-30},tag:[{part:"Justeringsskrue",text:"2–3 gjenger synlige"}]}),
    M9:fromBelow(back(["cap","outer"],["din"],{green:["O-ring DIN","O-ring kobling"],cam:{az:26,el:17},tag:[dry("Konisk del innover","Filter"),{part:"DIN-kobling",text:"2,5 m.kg, ca. 25 Nm"}]})),

    J1:first({gone:["cap","outer"],tools:[gauge],cut:CUTS,cam:{az:-24,el:12,box:[[-.11,-.07,-.02],[.11,.14,.05]]},tag:[{part:"Manometer skive",text:"Åpne sakte"}]}),
    J2:scene(spec,{place:B.laid(["cap","outer"]),way:-1,items:[{turn:thread("Justeringsskrue",left,[-.047,0,0],{radius:.024,turns:.125,tools:[KEY(-.038)]})}],
      cut:CUTS,tools:[gauge,tool("Arbeidshåndtak",[.021,-.011,-.031],[0,-.35,-.94])],cam:{az:-30,box:[[-.12,-.08,-.02],[.09,.14,.05]]},tag:[{part:"Manometer skive",text:"9,5 bar (8,5 Supreme)"}]}),
    J3:back([],["cap","outer"],{tools:[gauge],cam:{az:-30,box:[[-.15,-.1,-.02],[.1,.14,.14]]},tag:[{part:"Hette",text:"0,4 m.kg, ca. 4 Nm"}]}),

    F1:inWater([{part:"b",text:"Jevne bobler er lekkasje",pos:[.047,.008,0]}]),
    F2:first({cut:false,cam:{az:-28,el:20,box:[[-.09,-.09,-.03],[.09,.06,.05]]}})
  };
  /* Pin and support go in from the diaphragm side, pressed a few times; then the diaphragm with washer and pad. */
  const onChamber=["cap","outer","screw","chamber"];
  const pinOnly={pin:[{parts:"Pinnestøtte",along:[-.035,.025,0]},{parts:"Stift",along:[-.05,.04,0]}]},topOnly=[{parts:"Fjærpute",along:[-.04,.03,0]},{parts:"Underlagsskive",along:[-.04,0,0]},{parts:"Membran",along:[-.045,0,0]}];
  out.M5=scene(spec,{place:B.laid(onChamber.concat("membrane")),way:-1,items:[...pinOnly.pin].reverse(),tools:[tool("Arbeidshåndtak",[.021,-.011,-.031],[0,-.35,-.94])],cut:CUTS,cam:{az:-42,el:18},tag:[{part:"Stift",text:"Skal fjære"}]});
  out.M6=scene(spec,{place:{...B.laid(onChamber),"Membran":mat["Membran"],"Fjærpute":mat["Fjærpute"],"Underlagsskive":mat["Underlagsskive"]},way:-1,items:[...topOnly].reverse(),
    tools:[tool("Arbeidshåndtak",[.021,-.011,-.031],[0,-.35,-.94])],cut:CUTS.filter(name=>name!=="Tørrkammer"),red:["Flate membrankant"],cam:{az:-34},tag:[dry("Ny membran, ikke fett","Membran")]});
  out.J2.tag[0].text="Inn: med klokka";
  return out;
}
/** The entry in the model picker, and what guidesOf needs. */
export const MODEL={name:"Legend",manual:"Aqualung France, Legend 1. trinn, rev. 02/2005",checked:"Tall og rekkefølge er lest i manualen.",
  lead:"Aqualung Legend og Legend LX: ta 1. trinnet fra hverandre, vaske, sette sammen og prøve.",
  notes:["For deg med opplæring fra Aqualung, sammen med servicemanualen og servicesettet til din modell og årgang.","Regulatoren holder deg i live: er du i tvil, stopp.",
    "Uautorisert service er unntatt fra garantien.","Feil kan gi fri strøm, luftstans under vann eller brann i oksygen.","«Mot klokka» betyr sett fra den siden verktøyet står på."],
  own:{id:"legend",name:"Legend",scenes,text:own.TEXT,faults:own.FAULTS,stop:own.STOP,unknown:own.UNKNOWN,replaced:own.REPLACED,sources:own.SOURCES,
    tabs:{
      start:{title:"Før du begynner",intro:"Etter Aqualungs franske servicemanual, rev. 02/2005. Bruk manualen for din modell og årgang. Alt skal ligge klart før noe åpnes.",ids:["A0","A1","A2"]},
      demonter1:{title:"Demontere 1. trinn (Legend)",intro:"Tall i parentes er delnummer i den franske manualen (2005).",ids:["C1","C2","C3","C4","C5","C6","C7","C8","C9","C10","C11"],after:"Vask delene før du setter noe sammen igjen."},
      vask:{title:"Vask og oksygenrens",intro:"Etter den franske manualen (2005), s. 14.",ids:["E1","E2","E3","E4"]},
      sammen:{title:"Sette sammen, stille og prøve",intro:"Etter den franske manualen (2005). Bruk nye deler fra servicesettet.",ids:["M1","M2","M3","M4","M5","M6","M7","M8","M9","J1","J2","J3","F1","F2"],sections:{M1:"Montering",J1:"Justering",F1:"Sluttprøve"}}
    }}};
