// The 3D of the MK17: the steps of service-mk17-tekst.js on the bench of service-rega.js.
import {scene,tool,thread,left,right,down,front} from "./service-scener.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {bench,layMat,gauge,greased,dry,fromBelow,HANDLE} from "./service-rega.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import * as own from "./service-mk17-tekst.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

/* The yearly parts (s. 4). */
export const RED=["Filter","HP-ventil","Ventilflate","O-ring balanse","O-ring kammer"];
const PARTS=["Hus","Plugger","O-ring plugger","Høytrykksluft","Mellomtrykksluft","Beskyttelseshette","Støtfanger membranside","Støtfanger pluggside",
  "Låsering","Skive","Silikonmembran","Overføringsstykke","Justeringsskrue","Nylonskive","Hovedfjær","Tørrkammer","Membranskive","Underlagsskiver","Membran","Trykkskive","Innlegg","Stift",
  "Dyse","O-ring dyse","HP-ventil","Ventilflate","Føring","Avstandsring","Ventilfjær","Sentreringsskive","O-ring balanse","Bøssing","Balansekammer","O-ring kammer",
  "Filterholder","Filterfjær","Filter","DIN-kobling","DIN-ratt","Sal","O-ring DIN","O-ring kobling"];
const CUTS=["Hus","Plugger","O-ring plugger","Støtfanger membranside","Støtfanger pluggside","Låsering","Skive","Justeringsskrue","Tørrkammer","Balansekammer","DIN-kobling","DIN-ratt","Sal","Beskyttelseshette"];
/* The parts of the balance chamber, shown by themselves. */
const INSIDE=["Balansekammer","Bøssing","O-ring balanse","Sentreringsskive","O-ring kammer","HP-ventil","Ventilflate","Føring","Avstandsring","Ventilfjær"];
const DIAL=["Manometer kobling","Manometer slange","Manometer hus","Manometer skive","Manometer streker","Manometer nål"];
const DRIFT=["Dyseverktøy","Dyseverktøy spiss"];
const HEX=x=>tool("Unbrako",[x,0,0],left);
export function scenes(){
  const mat=layMat([
    [["Støtfanger membranside",.004,.028],["Låsering",.002,.022],["Skive",.001,.022],["Silikonmembran",.002,.022],["Overføringsstykke",.007,.009],["Justeringsskrue",.004,.012],["Nylonskive",.001,.011],["Hovedfjær",.008,.01],["Tørrkammer",.022,.025]],
    [["Membranskive",.004,.012],["Underlagsskiver",.001,.022],["Membran",.002,.022],["Trykkskive",.001,.013],["Innlegg",.001,.006],["Stift",.011,.002],["Dyse",.004,.008],["O-ring dyse",.001,.008],["Ventilflate",.001,.005],["HP-ventil",.012,.005],["Føring",.001,.008],["Avstandsring",.001,.006]],
    [["Ventilfjær",.004,.006],["Sentreringsskive",.001,.005],["O-ring balanse",.001,.005],["Bøssing",.002,.005],["Balansekammer",.012,.012],["O-ring kammer",.004,.012],["Filterholder",.007,.003],["Filterfjær",.006,.005],["Filter",.007,.007],["DIN-kobling",.012,.02],["DIN-ratt",.022,.011]]
  ]);
  Object.assign(mat,{"Hus":[.01,-.099,-.045],"Støtfanger pluggside":[.075,-.097,-.045],"Plugger":[-.065,-.1,-.045],"O-ring plugger":[-.11,-.105,-.045],"Beskyttelseshette":[.115,-.115,-.045],
    "Sal":[.14,-.12,-.045],"O-ring DIN":[-.14,-.12,-.045],"O-ring kobling":[-.14,-.12,-.012]});
  const spanner=tool("Nøkkel 32",[-.024,0,0],left,{roll:25});
  const groups={
    plugs:[{turn:thread("Plugger",front,[.01,0,.037],{radius:.02,turns:3,tools:[tool("Unbrako",[.01,0,.035],front,{roll:180})]})},{parts:["Plugger","O-ring plugger"],along:[0,0,.05]}],
    covers:[{parts:"Beskyttelseshette",along:[0,-.035,.02]},{parts:"Støtfanger membranside",along:[-.075,0,0]},{parts:"Støtfanger pluggside",along:[.055,0,0]}],
    din:[{parts:"O-ring DIN",along:[0,-.03,.02]},{turn:thread("Filterholder",down,[.018,-.066,0],{radius:.022,turns:3,tools:[tool("Unbrako",[.018,-.058,0],down)]}),parts:"Filterholder",along:[0,-.04,0]},
      {parts:"Filterfjær",along:[0,-.045,.015]},{parts:"Filter",along:[0,-.05,.03]},
      {turn:thread("DIN-kobling",down,[.018,-.07,0],{radius:.034,tools:[tool("Unbrako stor",[.018,-.061,0],down)]}),parts:["DIN-kobling","DIN-ratt","Sal","O-ring kobling"],along:[0,-.04,0]}],
    silicone:[{turn:thread("Låsering",left,[-.052,0,0],{radius:.03,tools:[tool("Universalverktøy",[-.048,0,0],left)]}),parts:"Låsering",along:[-.05,0,0]},
      {parts:"Skive",along:[-.042,.025,0]},{parts:"Silikonmembran",along:[-.042,.045,0]},{parts:"Overføringsstykke",along:[-.04,0,0]}],
    screw:[{turn:thread("Justeringsskrue",left,[-.045,0,0],{radius:.024,tools:[HEX(-.035)]}),parts:"Justeringsskrue",along:[-.04,0,0]},{parts:"Nylonskive",along:[-.04,.028,0]},{parts:"Hovedfjær",along:[-.035,.045,0]}],
    chamber:[{turn:thread("Tørrkammer",left,[-.012,0,0],{radius:.035,tools:[spanner]}),parts:"Tørrkammer",along:[-.058,0,0]},{parts:"Membranskive",along:[-.04,.03,0]},{parts:"Underlagsskiver",along:[-.04,0,0]}],
    membrane:[{parts:"Membran",along:[-.045,0,0]},{parts:"Trykkskive",along:[-.035,.026,0]},{parts:"Innlegg",along:[-.04,.038,0]},{parts:"Stift",along:[-.055,.048,0]}],
    balance:[{turn:thread("Balansekammer",right,[.06,0,0],{radius:.022,turns:3,tools:[tool("Unbrako stor",[.0495,0,0],right,{roll:180})]}),
        parts:["Balansekammer","O-ring kammer","O-ring balanse","Bøssing","Sentreringsskive"],along:[.052,0,0]},
      {parts:"Ventilfjær",along:[.052,.022,0]},{parts:["HP-ventil","Ventilflate","Føring","Avstandsring"],along:[.06,.038,0]}],
    orifice:[{parts:["Dyse","O-ring dyse"],along:[.05,0,0]}]
  };
  const B=bench({id:"mk17",parts:PARTS,cuts:CUTS,mat,groups,open:true}),{first,back,tools,mats,gone,spec,laid}=B;
  const all=Object.keys(groups),without=(...keys)=>all.filter(key=>!keys.includes(key));
  const orificeOut=scene(spec,{place:laid([...gone("orifice"),"orifice"]),items:groups.orifice,cut:CUTS,
    tools:[tool(DRIFT,[.0207,0,0],right,{pull:[.05,0,0],during:[0,.5],show:[0,.55]}),HANDLE],cam:{az:8,el:16},
    tag:[{part:"Dyseverktøy",text:"Hold lett imot",show:[0,.4]},{part:"a",text:"Blås herfra",pos:[-.02,0,0]}],extra:{fx:{type:"luft",pos:[-.035,0,0],dir:[1,0,0],length:.045,spread:.004,size:.28,n:14}}});
  orificeOut.calm=.2;
  const orificeIn=scene(spec,{place:laid([...without("din"),"orifice"].filter((key,i,list)=>list.indexOf(key)===i)),way:-1,items:groups.orifice,cut:CUTS,green:["O-ring dyse"],
    tools:[tool(DRIFT,[.0706,0,0],right,{pull:[-.05,0,0],during:[.5,1],show:[.4,1]}),HANDLE],cam:{az:8,el:16},tag:[greased("O-ring på dysen","O-ring dyse"),{part:"Flate dysekant",text:"Kanten utover"}]});
  orificeIn.red=["Flate dysekant"];orificeIn.have=[...orificeIn.have,"Flate dysekant"];
  orificeIn.in.push({part:"Flate dysekant",put:[.05,0,0],at:orificeIn.in[0].at});orificeIn.place["Flate dysekant"]=mat["Dyse"];
  /* The balance chamber cut in two, with its parts drawn out in a row in the order they sit. */
  const alone={...spec,parts:INSIDE,bench:{}},cutInside=["Balansekammer","Bøssing","O-ring balanse","Sentreringsskive","O-ring kammer"];
  const row=(off,tag,extra={})=>scene(alone,{cut:cutInside,off,tag,cam:{az:0,el:0,pad:1.06,min:.08,box:[[-.014,-.016,-.004],[.058,.016,.004]]},...extra});
  const hidden=list=>INSIDE.filter(name=>!list.includes(name));
  const inside=row({"Sentreringsskive":[-.036,0,0],"O-ring balanse":[-.025,0,0],"Bøssing":[-.015,0,0]},
    [{part:"a",text:"Bøssing",pos:[.0285,.0045,0]},{part:"b",text:"O-ring",pos:[.0155,-.0041,0]},{part:"c",text:"Sentreringsskive",pos:[.0026,.0045,0]},{part:"d",text:"Balansekammer",pos:[.043,.01,0]}],
    {without:hidden(cutInside),green:["O-ring balanse","O-ring kammer"]});
  const valve=row({"HP-ventil":[-.026,0,0],"Ventilflate":[-.026,0,0],"Føring":[-.029,0,0],"Avstandsring":[-.027,0,0],"Ventilfjær":[-.024,0,0]},
    [{part:"a",text:"Føring",pos:[-.0054,.0065,0]},{part:"b",text:"Avstandsring",pos:[-.001,-.0055,0]},{part:"c",text:"Fjær",pos:[.006,.0055,0]},{part:"d",text:"Tynt fett på skaftet",pos:[.015,-.0028,0]}]);
  const bottle=["Kranventil","Kranratt"];
  /* The test before the diaphragm goes in: on a cylinder, the disc lying loose on the pin. */
  const seal=scene({...spec,parts:[...PARTS,...bottle]},{place:laid(["covers","silicone","screw","chamber"]),without:["Membran","Membranskive","Underlagsskiver"],cut:[...CUTS,"Kranventil","Filter"],tools:[HANDLE],
    cam:{az:-24,el:14,box:[[-.08,-.1,-.02],[.08,.05,.04]]},tag:[{part:"Trykkskive",text:"Trykk lett: luft slipper gjennom"}],
    extra:{arrow:[{from:[-.04,0,0],to:[-.009,0,0]}],fx:{type:"luft",pos:[.021,.026,0],dir:[0,1,0],length:.07,spread:.012,size:.3,n:20}}});
  /* Put together without pressure: the air is caught in the chamber. */
  const trapped=first({gone:[],cut:CUTS,red:["Silikonmembran"],cam:{az:-8,el:8,box:[[-.06,-.04,-.01],[.02,.04,.02]]},tag:[{part:"Hovedfjær",text:"Luft stengt inne"},{part:"Silikonmembran",text:"Satt på uten trykk"}],
    extra:{fx:{type:"luft",within:[[-.034,-.008,-.002],[-.014,.008,.006]],top:.009,size:.42,n:44,speed:.3}}});

  const out={
    A0:first({cam:{az:0,el:4,box:[[-.065,-.075,-.02],[.065,.045,.02]]},tag:[{part:"a",text:"Høytrykk inn",pos:[.019,-.022,0]},{part:"b",text:"Mellomtrykk ut",pos:[.02,.019,0]},{part:"Silikonmembran",text:"Vannet trykker her"},{part:"Hovedfjær",text:"Tørt kammer"},{part:"Balansekammer",text:"Balansekammer"}]}),
    A1:first({cut:false,cam:{az:28,el:18,box:[[-.075,-.075,-.05],[.075,.05,.06]]}}),
    A2:tools([{name:"Håndtak",parts:["Arbeidshåndtak"]},{name:"Universalverktøy",short:"Universal",parts:["Universalverktøy"],yaw:90},{name:"Dyseverktøy",parts:DRIFT},{name:"32 mm nøkkel",parts:["Nøkkel 32"],yaw:90},
      {name:"Unbrako 4 og 6 mm",short:"Unbrako",parts:["Unbrako","Unbrako stor"]},{name:"O-ringverktøy",parts:["Pirke"]},{name:"Manometer",parts:DIAL}]),
    Deler:mats(RED,[{part:"HP-ventil",text:"Rødt: byttes"},{part:"Hus",text:"Huset beholdes"}]),

    C1:first({doing:["plugs"],cam:{az:30,el:24}}),
    C2:first({gone:gone("covers"),doing:["covers"],tools:[tool("Pirke",[-.012,.028,0],[-.5,.86,0])],cam:{az:-24,el:18},tag:[{part:"Støtfanger membranside",text:"Vippes av"}]}),
    C3:fromBelow(first({gone:gone("din"),doing:["din"],cam:{az:26,el:17},tag:[{part:"Filter",text:"Se på filteret"}]})),
    C4:first({gone:gone("silicone"),doing:["silicone"],cam:{az:-34}}),
    C5:first({gone:gone("screw"),doing:["screw"],cam:{az:-30},tag:[{part:"Membranskive",text:"Blir liggende"}]}),
    C6:first({gone:gone("chamber"),doing:["chamber"],cam:{az:-34}}),
    C7:first({gone:gone("membrane"),doing:["membrane"],tools:[tool("Pirke",[-.005,.019,0],[-.75,.66,0])],red:["Flate membrankant"],cam:{az:-42,el:18},tag:[{part:"Flate membrankant",text:"Ikke merk anleggsflaten"}]}),
    C8:first({gone:gone("balance"),doing:["balance"],cam:{az:16,el:18}}),
    C9:orificeOut,

    E1:mats([],[{part:"Balansekammer",text:"Metall"},{part:"Silikonmembran",text:"Gummi",kind:"torr"}]),

    M1:fromBelow(back(without("din"),["din"],{green:["O-ring DIN","O-ring kobling"],cam:{az:26,el:17},tag:[dry("Spissen mot flasken","Filter"),{part:"DIN-kobling",text:"30 Nm, aldri mer"}]})),
    M2:orificeIn,
    M3:inside,
    M4:valve,
    M5:back(["plugs","covers","silicone","screw","chamber","membrane"],["balance"],{green:["O-ring kammer"],cam:{az:30},tag:[{part:"Balansekammer",text:"Forsiktig til"}]}),
    M6:scene(spec,{place:{...laid(["plugs","covers","silicone","screw","chamber"]),"Membran":mat["Membran"],"Trykkskive":mat["Trykkskive"],"Innlegg":mat["Innlegg"],"Stift":mat["Stift"]},way:-1,
      items:[{parts:"Stift",along:[-.055,.048,0]},{parts:"Innlegg",along:[-.04,.038,0]},{parts:"Trykkskive",along:[-.035,.026,0]}],tools:[HANDLE],cut:CUTS,cam:{az:-42,el:18}}),
    M7:back(["covers","silicone","screw","chamber"],["plugs"],{green:["O-ring plugger"],without:["Membran","Membranskive","Underlagsskiver"],cam:{az:30,el:24},tag:[{part:"Plugger",text:"4–5 Nm"}]}),
    M8:seal,
    M9:scene(spec,{place:{...laid(["covers","silicone","screw","chamber"])},off:{},way:-1,
      items:[{parts:"Membran",along:[-.045,0,0]},{parts:"Underlagsskiver",along:[-.04,0,0]},{parts:"Membranskive",along:[-.04,.03,0]}],tools:[HANDLE],cut:CUTS,red:["Flate membrankant"],cam:{az:-34},tag:[dry("Tørt, ikke fett","Membran")]}),
    M10:back(["covers","silicone","screw"],["chamber"],{red:["Flate membrankant"],cam:{az:-34},tag:[{part:"Tørrkammer",text:"Stram godt"}]}),
    M11:back(["covers","silicone"],["screw"],{cam:{az:-30},tag:[{part:"Justeringsskrue",text:"2–3 omdreininger"}]}),

    J1:first({gone:["silicone"],tools:[gauge],cut:CUTS,cam:{az:-24,el:12,box:[[-.11,-.07,-.02],[.11,.14,.05]]},tag:[{part:"Manometer skive",text:"Åpne sakte"}]}),
    J2:scene(spec,{place:laid(["silicone"]),way:-1,items:[{turn:thread("Justeringsskrue",left,[-.045,0,0],{radius:.024,turns:.25,tools:[HEX(-.035)]})}],
      cut:CUTS,tools:[gauge,HANDLE],cam:{az:-30,box:[[-.12,-.08,-.02],[.09,.14,.05]]},tag:[{part:"Manometer skive",text:"9–10 bar"}]}),
    J3:trapped,
    J4:back([],["silicone"],{tools:[gauge],cam:{az:-30,box:[[-.15,-.1,-.02],[.1,.14,.14]]},tag:[{part:"Manometer skive",text:"Trykket står på"}]}),
    J5:first({cut:false,cam:{az:28,el:16,box:[[-.09,-.09,-.03],[.09,.06,.05]]}}),
    F1:first({cut:false,cam:{az:-28,el:20,box:[[-.09,-.09,-.03],[.09,.06,.05]]}})
  };
  out.J2.tag[0].text="Under 9 bar: med klokka";
  return out;
}
/** The entry in the model picker, and what guidesOf needs. */
export const MODEL={name:"MK17",manual:"Scubapro-Uwatec, MK17, revisjon mai 2005",checked:"Tall og rekkefølge er lest i manualen.",
  lead:"Scubapro MK17: ta 1. trinnet fra hverandre, sette sammen og prøve.",
  notes:["For oppnevnte teknikere med fullt kurs, sammen med servicemanualen og settet til din modell og årgang.","Regulatoren holder deg i live: er du i tvil, stopp.",
    "Uautorisert service er unntatt fra garantien.","Feil kan gi fri strøm, luftstans under vann eller brann i oksygen.","«Mot klokka» betyr sett fra den siden verktøyet står på."],
  own:{id:"mk17",name:"MK17",scenes,text:own.TEXT,faults:own.FAULTS,stop:own.STOP,unknown:own.UNKNOWN,replaced:own.REPLACED,sources:own.SOURCES,
    tabs:{
      start:{title:"Før du begynner",intro:"Etter Scubapro-Uwatecs manual for MK17, revisjon mai 2005. Bruk manualen for din modell og årgang. Alt skal ligge klart før noe åpnes.",ids:["A0","A1","A2"]},
      demonter1:{title:"Demontere 1. trinn (MK17)",intro:"Etter MK17-manualen (2005). MK17 EVO kan være annerledes.",ids:["C1","C2","C3","C4","C5","C6","C7","C8","C9"],after:"Vask delene før du setter noe sammen igjen."},
      vask:{title:"Vask",intro:"MK17-manualen (2005) har ingen vaskeoppskrift.",ids:["E1"]},
      sammen:{title:"Sette sammen, stille og prøve",intro:"Etter MK17-manualen (2005). Bruk nye deler fra servicesettet.",ids:["M1","M2","M3","M4","M5","M6","M7","M8","M9","M10","M11","J1","J2","J3","J4","J5","F1"],sections:{M1:"Montering",J1:"Justering",F1:"Skjema"}}
    }}};
