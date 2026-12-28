// The 3D of the Aqualung Legend LX second stage, one scene for each step of service-legendlx-tekst.js, on the
// model of scripts/dive-models/dykking-service-legendlx.mjs. Lastly the pack the service page is given.
import {TOOLSET,at,gone,greased,dry,track,ramp,there,dipped,DIP,INNER,SHUTTLE,CROWN,ADJUST,GAUGE,bench,works,slide,hoseOff,tool,thread,names,add,up,left,right} from "./service-andre-scener.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {TEXT,SOURCES,TOOLS,KIT,FAULTS,STOP,UNKNOWN,PARTS as OVERVIEW} from "./service-legendlx-tekst.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

const GLB="dykking-service-legendlx",front=[0,0,1];

const KNOB=["Justerratt","Ratthylse","O-ring ratt","Plugg"],ADJUSTPIN=["Justerpinne"],SCREW=["Justerskrue","O-ring skrue"],PIN=["Fjærpinne"],LEVER=["Arm"],
  VENTURI=["Venturispak","O-ring venturi"],EXCH=["Låsemutter","Varmeveksler","O-ring rør slange"],HOSE=["Slange","O-ring slange"],MOUTH=["Munnstykke","Klemme"],
  RINGS=["Låsering","Mellomring","Dusjdeksel"],DIAPHRAGM=["Membranring","Trykkskive","Membran"],EXHAUST=["Eksosventil","Eksosdeksel"];
const KNOBALL=[...KNOB,...ADJUSTPIN,...SCREW];
/* What lies beside the case when the exhaust and the mouthpiece are worked on. */
const ASIDE=[...RINGS,...DIAPHRAGM,...HOSE,...VENTURI,...EXCH,...CROWN,...INNER,...PIN,...KNOBALL,"O-ring rør ratt"];
const BUNDLE=["Ventilrør",...INNER,...CROWN,...LEVER,...PIN,...KNOBALL,"O-ring rør ratt"];
const PARTS=["Hus",...BUNDLE,...VENTURI,...EXCH,...HOSE,...MOUTH,...RINGS,...DIAPHRAGM,...EXHAUST];
const CUT=["Hus","Låsering","Mellomring","Dusjdeksel","Membranring","Trykkskive","Ventilrør","Varmeveksler","Låsemutter","Justerratt","Ratthylse","Justerskrue","Plugg","Motvektssylinder","Venturispak","Slange"];

/* Where each part lies when it is off: [x, half its height, z]. The mat's top is at y = -.101. */
const LIE={
  "Låsering":[-.12,.059,.045],"Membran":[.122,.044,.035],"Trykkskive":[.14,.044,.07],"Mellomring":[-.098,.053,.088],"Dusjdeksel":[.006,.05,.082],"Membranring":[.096,.045,.095],
  "Slange":[-.128,.04,.135],"Eksosdeksel":[.135,.016,.142],
  "Munnstykke":[-.14,.018,.19],"Klemme":[-.094,.019,.19],"Låsemutter":[-.06,.013,.19],"Varmeveksler":[-.033,.019,.19],"Justerratt":[.002,.013,.19],"Ratthylse":[.04,.02,.19],
  "Krone":[.07,.008,.19],"Motvektssylinder":[.096,.008,.19],"Arm":[.128,.007,.19],"Venturispak":[.158,.024,.19],
  "O-ring slange":[-.158,.008,.232],"O-ring rør slange":[-.134,.012,.232],"O-ring venturi":[-.104,.014,.232],"O-ring rør ratt":[-.074,.012,.232],
  "O-ring ratt":[-.05,.009,.232],"O-ring skrue":[-.032,.006,.232],"Justerskrue":[-.015,.006,.232],"Plugg":[.008,.009,.232],"Justerpinne":[.024,.004,.232],"Fjærpinne":[.05,.013,.232],
  "Ventil":[.075,.007,.232],"Sete":[.098,.005,.232],"O-ring ventil":[.112,.005,.232],"Fjær":[.132,.007,.232],"O-ring krone":[.155,.008,.232],"Eksosventil":[.175,.009,.215]
};
const {MODEL,made}=bench({glb:GLB,parts:PARTS,cuts:CUT,lie:LIE,bundle:BUNDLE,exhaustCover:"Eksosdeksel",lift:.026});
const TUBEBOX=[[-.08,-.101,.11],[.08,-.055,.17]],KNOBBOX=[[.075,-.1,.12],[.195,-.062,.162]];
/* The knob held clear of the valve body, to work on what is in it. */
const HELD=at(.055),held=list=>Object.fromEntries(list.map(name=>[name,HELD]));
const ROW={"Motvektssylinder":at(.085),"Fjær":at(.072),...Object.fromEntries(SHUTTLE.map(name=>[name,at(.052)]))};
const CROWNOUT=Object.fromEntries(CROWN.map(name=>[name,at(-.065)]));
const HV=[.07,-.07,.2],shuttleUp=Object.fromEntries(SHUTTLE.map(name=>[name,HV]));
const SHUTTLEBOX={az:-10,el:22,box:[[.048,-.088,.19],[.09,-.055,.21]]};

const nutTool=tool("Nøkkel 11/16",[-.069,0,0],left),counter=tool("Holdenøkkel",[-.057,0,0],left,{roll:55,still:true});
const hoseNut=thread("Slange",left,[-.07,0,0],{radius:.022,tools:[nutTool,counter]});
const lockNut=thread("Låsemutter",left,[-.064,0,0],{radius:.022,tools:[tool("Nøkkel 11/16",[-.057,0,0],left)]});
const lockRing=thread("Låsering",front,[0,0,.032],{radius:.072,turns:1});
const retainer=(turns=1.5)=>thread("Membranring",front,[0,0,.036],{radius:.054,turns,tools:[tool("Ringverktøy",[0,0,.026],front)]});
const crownTool=tool("Flat skrutrekker",at(-.031),left,{roll:90});
/* The plug and the screw are turned from the end of the knob, which is held at HELD. */
const plugTool=tool("Flat skrutrekker",at(.127),right);
const hexTool=tool("Unbrako 4",at(.115),right,{roll:180});

const out={};

/* ---------- taking apart ---------- */
const AFTER1=gone(HOSE),AFTER2=gone(AFTER1,RINGS),AFTER3=gone(AFTER2,DIAPHRAGM),AFTER4=gone(AFTER3,EXCH);
out.Virker=works({MODEL},{have:["Membran","Ventilrør",...INNER,...CROWN,"Arm",...KNOBALL,"O-ring rør ratt",...EXCH,...HOSE,"Trykkluft","Trykkluft ventil"],
  cut:["Ventilrør",...CROWN,"Ventil","Motvektssylinder","Justerratt","Ratthylse","Justerskrue","Plugg","O-ring ratt","O-ring skrue","O-ring rør ratt",...EXCH,...HOSE,"Membran"]});
out.D1=made({},{items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:16,el:20}});
out.D2=made({laid:AFTER1},{items:[{turn:lockRing,parts:"Låsering",along:[0,0,.055]},{parts:"Mellomring",along:[0,0,.045]},{parts:"Dusjdeksel",along:[0,0,.065]}],cam:{az:-24,el:20}});
out.D3=made({laid:AFTER2},{items:[{turn:retainer(),parts:"Membranring",along:[0,0,.065]},{parts:"Trykkskive",along:[0,0,.055]},{parts:"Membran",along:[0,0,.045]}],cam:{az:-24,el:22}});
out.D4=made({laid:AFTER3},{items:[{turn:lockNut,parts:"Låsemutter",along:[-.05,0,0]},{parts:["Varmeveksler","O-ring rør slange"],along:[-.038,0,0]}],cut:["Hus"],cam:{az:-22,el:26}});
{
  const scene=made({laid:AFTER4},{cut:["Hus"],cam:{az:14,el:36,pad:.8,box:[[-.07,-.095,-.045],[.175,.05,.16]]}});
  const moves=slide(BUNDLE,true);
  out.D5={...scene,have:names([...scene.have,...BUNDLE]),keys:[],path:moves.path,
    spin:[...moves.spin,...there("Justerratt",left,Math.PI*.9,[0,.07]),...there("Ratthylse",left,Math.PI*.9,[0,.07])],
    arrow:[{around:"Justerratt",axis:right,dir:1,at:[.055,0,0],radius:.025,show:[0,.08]},...moves.arrow],
    tag:[{part:"Justerratt",text:"1: rattet til stopp",show:[0,.09]},{part:"Arm",text:"2: trykk armen inn",show:[.09,.3]},{part:"Justerratt",text:"3: dra ut",show:[.31,1]}],hold:9,calm:.62};
}
const loose=gone(AFTER4,VENTURI);
out.D6=made({laid:AFTER4,open:true},{items:[{parts:VENTURI,along:[.05,0,0]}],cut:["Hus"],cam:{az:28,el:34,box:[[-.08,-.095,-.05],[.12,.045,.16]]}});
out.D7=made({laid:loose,open:true},{items:[{turn:thread("Justerratt",right,at(.058),{radius:.025,turns:-1}),start:at(0)},{parts:PIN,start:at(0),along:[0,.038,0]}],
  cam:{az:12,el:46,box:[[-.01,-.1,.12],[.085,-.055,.16]]},tag:[{part:"Fjærpinne",text:"Liten pinne"}]});
out.D8=made({laid:gone(loose,PIN),open:true},{off:held(KNOBALL),held:KNOB.concat(SCREW),items:[
    {turn:thread("Justerratt",right,at(.052),{radius:.025,turns:5}),parts:[...KNOB,...SCREW],start:at(0),along:[.055,0,0]},{parts:ADJUSTPIN,start:at(0),along:[0,.03,0]}],
  cam:{az:16,el:32,box:[[-.01,-.1,.12],[.135,-.06,.165]]},tag:[{part:"Justerpinne",text:"Ta imot pinnen"}]});
const NOKNOB=gone(loose,PIN,ADJUSTPIN);
out.D9=made({laid:NOKNOB,open:true},{off:held([...KNOB,...SCREW]),held:["Justerratt",...SCREW],items:[{parts:"O-ring ratt",start:HELD,along:[0,.035,0]},
    {turn:thread("Plugg",right,at(.135),{radius:.015,turns:3,tools:[plugTool]}),parts:"Plugg",start:HELD,along:[.05,0,0]},{parts:"Ratthylse",start:HELD,along:[.045,0,0]}],
  cam:{az:16,el:30,box:KNOBBOX}});
out.D10=made({laid:gone(NOKNOB,["O-ring ratt","Plugg","Ratthylse"]),open:true},{off:held(["Justerratt",...SCREW]),held:["Justerratt"],
  items:[{turn:thread("Justerskrue",right,at(.135),{radius:.013,turns:4,tools:[hexTool]}),parts:SCREW,start:HELD,along:[.055,0,0]}],cam:{az:16,el:30,box:KNOBBOX},tag:[{part:"Justerskrue",text:"4 mm unbrako"}]});
const EMPTYKNOB=gone(loose,PIN,KNOBALL);
out.D11=made({laid:EMPTYKNOB,open:true},{items:[{parts:"O-ring rør ratt",start:at(0),along:[0,.035,0]}],cam:{az:14,el:30,box:TUBEBOX}});
const BARE=gone(EMPTYKNOB,["O-ring rør ratt"]);
out.D12=made({laid:BARE,open:true},{off:ROW,held:Object.keys(ROW),items:["Motvektssylinder","Fjær",SHUTTLE].map(part=>({parts:part,start:at(0),along:[part==="Motvektssylinder"?.085:part==="Fjær"?.072:.052,0,0]})),
  tools:[tool("Pinne av tre",at(-.0096),left,{pull:[.03,0,0],during:[0,.3],show:[0,.36]})],
  cam:{az:12,el:34,box:[[-.035,-.1,.12],[.12,-.066,.16]]},tag:[{part:"Ventil",text:"Skyv fra slangegjengen"}]});
out.D13=made({laid:gone(BARE,["Motvektssylinder","Fjær"]),open:true},{off:{...shuttleUp,"Sete":add(HV,[-.016,0,0]),"O-ring ventil":add(HV,[0,.016,0])},held:SHUTTLE,items:[{parts:"Sete",start:HV,along:[-.016,0,0]},{parts:"O-ring ventil",start:HV,along:[0,.016,0]}],
  cut:false,cam:SHUTTLEBOX,tag:[{part:"Sete",text:"Se dybden på sporet"}]});
out.D14=made({laid:gone(BARE,INNER),open:true},{items:[{turn:thread("Krone",left,at(-.072),{radius:.018,turns:6,tools:[crownTool]})},{parts:CROWN,start:at(0),along:[-.065,0,0]}],off:CROWNOUT,held:CROWN,
  tools:[tool("Uttrekker",at(-.028),left,{pull:[-.065,0,0],during:[.55,.78],show:[.52,.8],roll:90})],
  cam:{az:-14,el:32,box:[[-.11,-.1,.12],[.015,-.06,.165]]},tag:[{part:"Krone",text:"Ikke rør kanten"}]});
const EMPTY=gone(BARE,INNER,CROWN);
/* The wide tee is pulled off under the case, warm, and the mouthpiece off the back. */
const PULLED={"Eksosdeksel":[0,-.045,0],"Eksosventil":[0,-.022,0]},OFFMOUTH={"Munnstykke":[0,0,-.05],"Klemme":[0,0,-.085]};
out.D15=made({laid:EMPTY,apart:["Ventilrør","Arm"],open:true},{off:PULLED,held:EXHAUST,items:Object.entries(PULLED).map(([part,along])=>({parts:part,along})),
  cut:false,without:["Matte","Klosse",...ASIDE],cam:{az:44,el:6,box:[[-.07,-.11,-.04],[.07,.02,.03]]},tag:[{part:"Eksosdeksel",text:"Varmt vann, ca. 52 °C"},{part:"Eksosventil",text:"Ventilen bare hvis den er slitt"}]});
out.D16=made({laid:gone(EMPTY,EXHAUST),apart:["Ventilrør","Arm"],open:true},{off:OFFMOUTH,held:MOUTH,items:Object.entries(OFFMOUTH).reverse().map(([part,along])=>({parts:part,along})),
  cut:false,without:["Matte","Klosse",...ASIDE],cam:{az:112,el:14,box:[[-.055,-.055,-.125],[.055,.055,.02]]},tag:[{part:"Klemme",text:"Åpne kammen"}]});

/* ---------- putting together ---------- */
const OFFCASE=gone(HOSE,RINGS,DIAPHRAGM,EXCH,VENTURI,MOUTH);
const all=gone(OFFCASE,["O-ring rør ratt"],INNER,CROWN,PIN,KNOBALL);
const bare=list=>gone(OFFCASE,list);
out.D17=made({laid:all,apart:["Ventilrør","Arm"],open:true},{way:-1,off:PULLED,held:EXHAUST,items:[{parts:"Eksosventil",along:[0,-.022,0]},{parts:"Eksosdeksel",along:[0,-.045,0]}],
  cut:false,without:["Matte","Klosse",...ASIDE],cam:{az:44,el:6,box:[[-.07,-.09,-.04],[.07,.03,.03]]}});
out.D18=made({laid:bare(["O-ring rør ratt",...CROWN,...PIN,...KNOBALL,"Fjær","Motvektssylinder"]),apart:["Fjær","Motvektssylinder",...CROWN,...PIN,...KNOBALL,"O-ring rør ratt"],open:true},
  {way:-1,off:shuttleUp,held:["Ventil"],items:[{parts:"O-ring ventil",start:HV,along:[0,.016,0]},{parts:"Sete",start:HV,along:[-.016,0,0]}],cut:false,green:["O-ring ventil","Sete"],
    cam:SHUTTLEBOX,tag:[greased("Tynt fett","O-ring ventil"),dry("Tørt sete","Sete")]});
const INSIDE=bare(["O-ring rør ratt",...CROWN,...PIN,...KNOBALL]);
out.D19=made({laid:INSIDE,apart:["Arm"],open:true},{way:-1,off:{...shuttleUp,"Arm":at(0),"Fjær":HV,"Motvektssylinder":HV},held:[...SHUTTLE,"Fjær","Motvektssylinder"],
  items:[{parts:"Fjær",start:HV,along:[.035,0,0]},{parts:"Motvektssylinder",start:HV,along:[.05,0,0]}],cam:{az:0,el:24,min:.1,box:[[.045,-.101,.175],[.14,-.045,.235]]}});
out.D20=made({laid:INSIDE,apart:INNER,open:true},{way:-1,items:[{parts:"Arm",start:at(0),along:[0,.012,.035]}],cam:{az:-20,el:28,box:TUBEBOX}});
out.D21=made({laid:INSIDE,open:true},{way:-1,items:[...SHUTTLE,"Fjær","Motvektssylinder"].map(part=>({parts:part,start:at(0),along:[.07,0,0]})),
  cut:["Ventilrør","Motvektssylinder"],cam:{az:0,el:40,box:TUBEBOX},extra:{slice:[0,0,-1,.14]},tag:[{part:"Arm",text:"Arm opp"},{part:"Ventil",text:"Føttene bort fra armen"}]});
out.D22=made({laid:bare([...CROWN,...PIN,...SCREW,...ADJUSTPIN,"Plugg","Ratthylse"]),open:true},{way:-1,off:held(["Justerratt"]),held:["Justerratt"],
  items:[{parts:"O-ring rør ratt",start:at(0),along:[0,.035,0]},{parts:"O-ring ratt",start:HELD,along:[0,.035,0]}],green:["O-ring rør ratt","O-ring ratt"],
  cam:{az:14,el:30,box:[[-.05,-.101,.11],[.14,-.05,.19]]},tag:[greased("Tynt fett","O-ring ratt")]});
out.D23=made({laid:bare([...CROWN,...PIN,...ADJUSTPIN,"Plugg","Ratthylse"]),open:true},{way:-1,off:held(["Justerratt","O-ring ratt"]),held:["Justerratt","O-ring ratt"],
  items:[{parts:SCREW,start:HELD,along:[.055,0,0],turn:thread("Justerskrue",right,at(.135),{radius:.013,turns:4,tools:[hexTool]})}],
  green:["O-ring skrue"],cam:{az:16,el:30,box:KNOBBOX},tag:[{part:"Justerskrue",text:"LX: 2 ut. Supreme: 1 1/4 ut"}]});
out.D24=made({laid:bare([...CROWN,...PIN,...ADJUSTPIN]),open:true},{way:-1,off:held(["Justerratt","O-ring ratt",...SCREW]),held:["Justerratt","O-ring ratt",...SCREW],
  items:[{parts:"Ratthylse",start:HELD,along:[.045,0,0]},{parts:"Plugg",start:HELD,along:[.05,0,0],turn:thread("Plugg",right,at(.135),{radius:.015,turns:3,tools:[plugTool]})}],cam:{az:16,el:30,box:KNOBBOX}});
out.D25=made({laid:bare([...CROWN]),open:true},{way:-1,items:[{parts:ADJUSTPIN,start:at(0),along:[0,.03,0]},
    {turn:thread("Justerratt",right,at(.062),{radius:.025,turns:5}),parts:[...KNOB,...SCREW],start:at(0),along:[.055,0,0]},
    {parts:PIN,start:at(0),along:[0,.038,0]},{turn:thread("Justerratt",right,at(.052),{radius:.025,turns:-.5}),start:at(0)}],
  cam:{az:16,el:36,box:[[-.075,-.101,.11],[.135,-.05,.17]]},tag:[{part:"Fjærpinne",text:"Pinnen i, rattet litt ut"}]});
const READY=gone(HOSE,RINGS,DIAPHRAGM,EXCH,MOUTH,CROWN);
out.D26=made({laid:READY,open:true},{way:-1,items:[{parts:VENTURI,along:[.05,0,0]}],cut:["Hus"],green:["O-ring venturi"],cam:{az:28,el:34,box:[[-.05,-.06,-.04],[.11,.045,.04]]},
  tag:[greased("Tynt fett","O-ring venturi")]});
{
  const moving=BUNDLE.filter(name=>!CROWN.includes(name));
  const scene=made({laid:READY},{cut:["Hus"],cam:{az:14,el:36,pad:.8,box:[[-.07,-.095,-.045],[.175,.05,.16]]}});
  const moves=slide(moving,false);
  out.D27={...scene,have:names([...scene.have,...moving]),keys:[],path:moves.path,spin:moves.spin,arrow:moves.arrow,
    tag:[{part:"Arm",text:"Armen ned på vei inn",show:[0,.75]},{part:"Venturispak",text:"Gjennom spaken",show:[.2,1]}],hold:8,calm:.45};
}
out.D28=made({laid:gone(HOSE,RINGS,DIAPHRAGM,MOUTH,CROWN)},{way:-1,items:[{parts:["O-ring rør slange","Varmeveksler"],along:[-.038,0,0]},{turn:lockNut,parts:"Låsemutter",along:[-.05,0,0]}],
  cut:["Hus"],green:["O-ring rør slange"],cam:{az:-22,el:26},tag:[{part:"Låsemutter",text:"45 in-lb (ca. 5,1 Nm)"}]});
out.D29=made({laid:gone(HOSE,RINGS,DIAPHRAGM,MOUTH)},{way:-1,items:[{parts:CROWN,along:[-.065,0,0]}],cut:["Hus","Ventilrør","Varmeveksler","Låsemutter"],green:["O-ring krone"],
  cam:{az:-14,el:40,box:[[-.115,-.05,-.04],[.06,.04,.04]]},tag:[greased("Tynt fett","O-ring krone")]});
/* Cut along the valve body and seen from below, so the lever stands up against the rim of the case. */
{
  const scene=made({},{items:[],without:["Matte","Klosse",...MOUTH,...EXHAUST,...DIAPHRAGM,...RINGS,...VENTURI,...HOSE],cut:["Hus","Ventilrør","Varmeveksler","Låsemutter"],
    tools:[tool("Flat skrutrekker",[-.031,0,0],left)],cam:{az:-12,el:-80,box:[[-.11,-.03,-.03],[.085,.01,.045]]},
    extra:{slice:[0,1,0,.002],props:[{name:"Linje",shape:"line",size:[.0007],points:[[-.048,-.004,.019],[.048,-.004,.019]],color:0x7fe0a8}]}});
  out.D30={...scene,keys:[],path:[track("Arm",u=>dipped(DIP*1.2*(ramp(u,[.1,.45])-ramp(u,[.6,.9]))-DIP*.18))],
    spin:[...there("Arm",up,-DIP*1.2,[.1,.45],[.6,.9]),...there("Krone",left,-Math.PI*3,[.1,.45],[.6,.9])],
    arrow:[{around:"Krone",axis:left,dir:-1,at:[-.068,0,0],radius:.015,show:[.1,.45]},{around:"Krone",axis:left,dir:1,at:[-.068,0,0],radius:.015,show:[.6,.9]}],
    tag:[{part:"rand",text:"Kanten på huset",pos:[.03,0,.019]},{part:"a",text:"1: inn, armen 4 mm ned",pos:[-.025,0,.012],show:[0,.52]},{part:"b",text:"2: ut til flukt",pos:[-.025,0,.019],show:[.53,1]}],hold:8,calm:.9};
}
out.D31=made({laid:gone(RINGS,DIAPHRAGM,MOUTH)},{off:{"Slange":[-.07,0,0],"O-ring slange":[-.042,0,0]},cut:false,extra:{keys:[]},green:["O-ring slange"],
  without:["Matte","Klosse"],cam:{az:10,el:18,box:[[-.2,-.07,-.03],[-.05,.03,.03]]},tag:[greased("Nye O-ringer, tynt fett","O-ring slange")]});
/* The inline tool between the hose and the valve body. */
const adjusting=(extra={})=>{const {keep=[],cam={},without=[],...rest}=extra;
  return made({},{cut:false,keep:[...ADJUST,...keep],off:hoseOff,without:["Matte","Klosse",...RINGS,...DIAPHRAGM,...MOUTH,...without],cam:{az:14,el:18,box:[[-.15,-.075,-.05],[.075,.055,.045]],...cam},...rest})};
const INLINE=["Justeringsring","Justeringsblad","Krone","O-ring krone"];
{
  const scene=adjusting({cut:["Hus","Ventilrør","Varmeveksler","Låsemutter","Slange","Justeringsverktøy","Justeringsring"],cam:{az:0,el:58}});
  out.D32={...scene,keys:[],path:[track("Arm",u=>dipped(DIP*1.5*(ramp(u,[.12,.4])-ramp(u,[.6,.85]))))],
    spin:[...there("Arm",up,-DIP*1.5,[.12,.4],[.6,.85]),...INLINE.flatMap(part=>there(part,left,-Math.PI*1.5,[.12,.4],[.6,.85]))],
    arrow:[{around:"Justeringsring",axis:left,dir:-1,at:[-.085,0,0],radius:.023,show:[.12,.4]},{around:"Justeringsring",axis:left,dir:1,at:[-.085,0,0],radius:.023,show:[.6,.85]}],
    tag:[{part:"a",text:"1: inn, armen 6 mm ned",pos:[-.085,.022,0],show:[0,.5]},{part:"b",text:"2: ut til flukt",pos:[-.085,.022,0],show:[.5,1]},{part:"Arm",text:"Arm"}],hold:8,calm:.9};
}
out.D33=made({laid:gone(RINGS,MOUTH,["Membranring"])},{way:-1,items:[{parts:"Membran",along:[0,0,.045]},{parts:"Trykkskive",along:[0,0,.055]}],cam:{az:-24,el:24},tag:[dry("Ikke fett","Membran")]});
out.D34=made({laid:gone(RINGS,MOUTH)},{way:-1,items:[{parts:"Membranring",along:[0,0,.065],turn:retainer(1.25)}],cam:{az:-20,el:20},tag:[{part:"Membranring",text:"Håndtett, så 1/4 omdreining"}]});
out.D35=made({laid:MOUTH},{way:-1,items:[{parts:"Dusjdeksel",along:[0,0,.065]},{parts:"Mellomring",along:[0,0,.045]},{parts:"Låsering",along:[0,0,.055],turn:lockRing}],cam:{az:-24,el:20}});
{
  const scene=adjusting({cam:{az:22,el:20}});
  out.D36={...scene,keys:[],have:names([...scene.have,...RINGS,...DIAPHRAGM]),
    path:[track("Dusjdeksel",u=>[0,0,-.004*(ramp(u,[.08,.18])-ramp(u,[.36,.44])+ramp(u,[.6,.68])-ramp(u,[.8,.88]))])],
    fx:{type:"luft",pos:[0,0,-.045],dir:[0,0,-1],length:.07,spread:.012,size:.2,n:40,speed:1.4,from:.12,to:.72},
    tag:[{part:"Venturispak",text:"+ : blåser fritt",show:[0,.5]},{part:"Venturispak",text:"- : stopper straks",show:[.5,1]}],
    spin:[{part:"Venturispak",axis:right,turns:.1,at:[.45,.55]}],hold:8,calm:.3};
}
{
  const scene=adjusting({cam:{az:14}});
  out.D37={...scene,keys:[],have:names([...scene.have,...RINGS,...DIAPHRAGM]),path:[track("Justeringsblad",u=>[-.006*ramp(u,[.2,.6]),0,0])],
    arrow:[{from:[-.085,.03,0],to:[-.11,.03,0]}],tag:[{part:"Justeringsring",text:"Hjulet tilbake, så skru av"}],hold:5,calm:.8};
}
out.D38=made({laid:MOUTH},{way:-1,items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:16,el:20},tag:[{part:"Slange",text:"40 in-lb (ca. 4,5 Nm)"}]});
out.D39=made({},{way:-1,items:[{parts:"Munnstykke",along:[0,0,-.065]},{parts:"Klemme",along:[0,0,-.05]}],cut:false,without:["Matte","Klosse",...ASIDE],
  cam:{az:146,el:26,box:[[-.05,-.05,-.075],[.05,.04,.01]]},extra:{keys:[]}});

/* Every part on the mat. */
out.Deler=made({laid:PARTS.filter(name=>name!=="Hus")},{cut:false,without:["Klosse"],extra:{keys:[]},
  red:["Sete","O-ring ventil","O-ring rør slange","O-ring rør ratt","O-ring venturi","O-ring ratt","O-ring skrue","O-ring krone","O-ring slange"],
  cam:{az:0,el:62,pad:1.02,box:[[-.18,-.101,.04],[.2,-.055,.25]]},tag:[{part:"Membran",text:"Membran"},{part:"Arm",text:"Arm"},{part:"Sete",text:"Rødt: byttes"}]});

/* ---------- the two general steps that are about this stage ---------- */
out.B3=made({},{cut:false,keep:GAUGE,without:["Matte","Klosse",...MOUTH],cam:{az:42,el:16,box:[[-.11,-.085,-.11],[.085,.06,.05]]},tag:[{part:"Sugemåler skala",text:"Les av når luften kommer"}]});
out.F3={...out.B3,tag:[{part:"Dusjdeksel",text:"Pust rolig, så dypt"}]};

const run=(from,to)=>Array.from({length:to-from+1},(_,i)=>`D${from+i}`);
export const LEGENDLX={
  id:"legend2",brand:"Aqualung",name:"Legend LX",manual:"Aqua Lung America, Legend LX og LX Supreme 2. trinn (rev. 7/2002)",edition:"rev. 7/2002",code:"LEG2",
  checked:"Rekkefølge, dreieretninger, moment og trykk er hentet fra manualen.",
  model:GLB,toolModel:TOOLSET,sources:SOURCES,text:()=>TEXT,scenes:()=>out,kits:["legend2"],
  steps:{demonter2:["Virker","Deler",...run(1,16)],montere:run(17,39)},
  sections:{D1:"Slange og front",D4:"Ventilrøret ut",D7:"Delene i røret og rattet",D15:"Eksos og munnstykke",D17:"2. trinn (Legend LX)",D30:"Innstilling",D33:"Lukk og prøv"},
  title:"Demontere 2. trinn (Legend LX)",
  intro:"Etter Aqua Lungs manual for Legend LX og LX Supreme, rev. 7/2002. Tall i parentes er delnummer på sprengskissen (s. 17). Høyre og venstre er dykkerens.",
  after:"Vask delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens».",
  together:"Smør O-ringene tynt med Christo-Lube MCG-111, aldri setet eller silikondeler. 2. trinn settes sammen og stilles inn til slutt.",
  kit:KIT,tools:TOOLS,toolsSource:"[LEG2] s. 4–10.",
  says:{navn:"Det produsenten sier om Legend LX",gjor:"Den delen av manualen som er lest, har ingen vaskeoppskrift og ingen oksygengrense. Følg den generelle vasken over.",
    se:"Spør Aqualung-forhandleren om oksygengrensen, og få svaret skriftlig.",feil:"Regne 2. trinnet som godkjent for oksygen fordi det er vasket.",kilde:"[LEG2] s. 4–12."},
  layout:[{name:"Ringverktøy 129001",short:"129001",parts:["Ringverktøy"],yaw:90},{name:"Nøkler 11/16\"",short:"11/16",parts:["Nøkkel 11/16"],yaw:90},
    {name:"Unbrako 4 mm",parts:["Unbrako 4"]},{name:"Flat skrutrekker",short:"Skrutrekker",parts:["Flat skrutrekker"]},
    {name:"Uttrekker 109436",short:"Uttrekker",parts:["Uttrekker"]},{name:"Justeringsverktøy 100190",short:"Justering",parts:ADJUST}],
  faults:()=>FAULTS,stop:()=>STOP,unknown:()=>UNKNOWN,parts:OVERVIEW
};
