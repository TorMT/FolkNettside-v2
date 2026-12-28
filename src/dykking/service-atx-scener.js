// The 3D of the Apeks ATX200 / ATX50, one scene for each step of service-atx-tekst.js, on the model of
// scripts/dive-models/dykking-service-atx.mjs. Lastly the pack the service page is given.
import {TOOLSET,OUT,at,gone,greased,dry,track,ramp,there,dipped,DIP,INNER,SHUTTLE,CROWN,ADJUST,GAUGE,bench,works,slide,hoseOff,tool,thread,add,names,up,left,right} from "./service-andre-scener.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {TEXT,SOURCES,TOOLS,KIT,FAULTS,STOP,UNKNOWN,PARTS as OVERVIEW} from "./service-atx-tekst.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const GLB="dykking-service-atx",front=[0,0,1];

const KNOB=["Justerratt","O-ring ratt"],ADJUSTER=["Fjærjustering","O-ring justering"],PIN=["Fjærpinne"],LEVER=["Arm"],
  VENTURI=["Venturispak","O-ring venturi"],EXCH=["Varmeveksler","O-ring rør slange"],HOSE=["Slange","O-ring slange"],MOUTH=["Munnstykke","Strips"],
  COVER=["Frontdeksel","Dusjknapp","Dusjfjær"],DIAPHRAGM=["Membrandeksel","Membran"],EXHAUST=["Eksosventil","Eksosdeksel"];
/** Everything that goes through the case with the valve body, the crown still in it. */
/* What lies beside the case when the exhaust and the mouthpiece are worked on. */
const ASIDE=[...COVER,...DIAPHRAGM,...HOSE,...VENTURI,...EXCH,...CROWN,...INNER,...PIN,...KNOB,...ADJUSTER,"O-ring rør ratt"];
const BUNDLE=["Ventilrør",...INNER,...CROWN,...LEVER,...PIN,...KNOB,...ADJUSTER,"O-ring rør ratt"];
const PARTS=["Hus","Deflektor",...BUNDLE,...VENTURI,...EXCH,...HOSE,...MOUTH,...COVER,...DIAPHRAGM,...EXHAUST];
const CUT=["Hus","Frontdeksel","Membrandeksel","Ventilrør","Varmeveksler","Justerratt","Motvektssylinder","Venturispak","Slange"];

/* Where each part lies when it is off: [x, half its height, z]. The mat's top is at y = -.101. */
const LIE={
  "Frontdeksel":[-.115,.048,.075],"Membrandeksel":[-.012,.044,.075],"Membran":[.08,.044,.075],"Dusjknapp":[.145,.026,.08],"Dusjfjær":[.178,.014,.08],
  "Slange":[-.128,.04,.135],"Eksosdeksel":[.128,.014,.14],
  "Munnstykke":[-.135,.018,.19],"Strips":[-.088,.019,.19],"Varmeveksler":[-.05,.018,.19],"Justerratt":[-.012,.019,.19],"Krone":[.025,.008,.19],
  "Motvektssylinder":[.055,.008,.19],"Arm":[.09,.007,.19],"Venturispak":[.122,.022,.19],"Eksosventil":[.158,.009,.188],
  "O-ring slange":[-.155,.008,.232],"O-ring rør slange":[-.128,.012,.232],"O-ring venturi":[-.098,.014,.232],"O-ring rør ratt":[-.068,.012,.232],
  "O-ring ratt":[-.044,.009,.232],"O-ring justering":[-.024,.005,.232],"Fjærjustering":[.008,.004,.232],"Fjærpinne":[.038,.013,.232],
  "Ventil":[.064,.007,.232],"Sete":[.089,.005,.232],"O-ring ventil":[.104,.005,.232],"Fjær":[.124,.007,.232],"O-ring krone":[.148,.008,.232]
};
const {MODEL,made,lay}=bench({glb:GLB,parts:PARTS,cuts:CUT,lie:LIE,bundle:BUNDLE,exhaustCover:"Eksosdeksel",lift:.022});
const TUBEBOX=[[-.08,-.101,.11],[.08,-.055,.17]];
/* The knob held clear of the valve body, to work on the adjuster in it. */
const HELD=at(.055),held=names=>Object.fromEntries(names.map(name=>[name,HELD]));
/* The shuttle held up over the mat, to take the seat off. */
const ROW={"Motvektssylinder":at(.085),"Fjær":at(.072),...Object.fromEntries(SHUTTLE.map(name=>[name,at(.052)]))};
const CROWNOUT=Object.fromEntries(CROWN.map(name=>[name,at(-.065)]));
const HV=[.07,-.07,.2],shuttleUp=Object.fromEntries(SHUTTLE.map(name=>[name,HV]));

const nutTool=tool("Nøkkel 11/16",[-.069,0,0],left),counter=tool("Holdenøkkel",[-.055,0,0],left,{roll:55,still:true});
const hoseNut=thread("Slange",left,[-.07,0,0],{radius:.022,tools:[nutTool,counter]});
const cover=thread("Frontdeksel",front,[0,0,.043],{radius:.062,turns:1,tools:[tool("Tappnøkkel",[0,0,.0325],front)]});
const exchangerTurn=thread("Varmeveksler",left,[-.064,0,0],{radius:.026,tools:[tool("Nøkkel 11/16",[-.0555,0,0],left)]});
const crownTool=tool("Flat skrutrekker",at(-.031),left,{roll:90});
const adjusterTool=x=>tool("Fjærjusteringsverktøy",at(x),right);

const out={};

/* ---------- taking apart ---------- */
const AFTER1=gone(HOSE),AFTER3=gone(AFTER1,COVER),AFTER4=gone(AFTER3,DIAPHRAGM),AFTER5=gone(AFTER4,EXCH);
out.Virker=works({MODEL},{have:["Membran","Ventilrør",...INNER,...CROWN,"Arm",...KNOB,...ADJUSTER,"O-ring rør ratt","O-ring rør slange","Varmeveksler","Slange","O-ring slange","Trykkluft","Trykkluft ventil"],
  cut:["Ventilrør",...CROWN,"Ventil","Motvektssylinder",...KNOB,...ADJUSTER,"O-ring rør ratt","O-ring rør slange","Varmeveksler","Slange","O-ring slange","Membran"]});
out.D1=made({},{items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:16,el:20}});
out.D2=made({laid:AFTER1},{items:[{turn:cover,parts:COVER,along:[0,0,.075]}],cam:{az:-18,el:20}});
out.D3=made({laid:AFTER1},{off:{"Frontdeksel":[0,0,.1],"Dusjknapp":[0,0,.165],"Dusjfjær":[0,0,.135]},held:COVER,items:[{parts:"Dusjknapp",start:[0,0,.1],along:[0,0,.065]},{parts:"Dusjfjær",start:[0,0,.1],along:[0,0,.035]}],
  cut:["Hus"],cam:{az:-66,el:20,box:[[-.05,-.07,0],[.05,.06,.21]]},tag:[{part:"Dusjknapp",text:"Klem to tapper"}]});
out.D4=made({laid:AFTER3},{items:[{parts:"Membrandeksel",along:[0,0,.07]},{parts:"Membran",along:[0,0,.045]}],cam:{az:-24,el:24}});
out.D5=made({laid:AFTER4},{items:[{turn:exchangerTurn,parts:EXCH,along:[-.045,0,0]}],cut:["Hus"],cam:{az:-22,el:26}});
{
  const scene=made({laid:AFTER5},{cut:["Hus"],cam:{az:14,el:36,pad:.8,box:[[-.07,-.095,-.045],[.17,.05,.16]]}});
  const moves=slide(BUNDLE,true);
  out.D6={...scene,have:names([...scene.have,...BUNDLE]),keys:[],path:moves.path,
    spin:[...moves.spin,...there("Justerratt",left,Math.PI*.9,[0,.07])],
    arrow:[{around:"Justerratt",axis:right,dir:1,at:[.055,0,0],radius:.024,show:[0,.08]},...moves.arrow],
    tag:[{part:"Justerratt",text:"1: rattet helt ut",show:[0,.09]},{part:"Arm",text:"2: trykk armen ned",show:[.09,.3]},{part:"Justerratt",text:"3: dra ut mot rattsiden",show:[.31,1]}],
    hold:9,calm:.62};
}
const loose=gone(BUNDLE,VENTURI);
out.D7=made({laid:AFTER5,open:true},{items:[{parts:VENTURI,along:[.05,0,0]}],cut:["Hus"],cam:{az:28,el:34,box:[[-.08,-.095,-.05],[.12,.045,.16]]}});
const stripped=gone(AFTER5,VENTURI);
out.D8=made({laid:stripped,open:true},{items:[{turn:thread("Justerratt",right,at(.056),{radius:.024,turns:-1}),start:OUT},{parts:PIN,start:OUT,along:[0,.038,0]}],
  cam:{az:12,el:46,box:[[-.01,-.1,.12],[.085,-.055,.16]]},tag:[{part:"Fjærpinne",text:"Liten pinne"}]});
out.D9=made({laid:gone(stripped,PIN),open:true},{off:held([...KNOB,...ADJUSTER]),held:[...KNOB,...ADJUSTER],
  items:[{turn:thread("Justerratt",right,at(.05),{radius:.024,turns:5}),parts:[...KNOB,...ADJUSTER],start:OUT,along:[.055,0,0]}],cam:{az:16,el:32,box:[[-.01,-.1,.12],[.13,-.06,.16]]}});
out.D10=made({laid:gone(stripped,PIN),open:true},{off:held(KNOB),held:KNOB,items:[
    {turn:thread("Fjærjustering",right,at(.14),{radius:.012,turns:4,tools:[adjusterTool(.117)]}),parts:ADJUSTER,start:HELD,along:[.05,0,0]},
    {parts:"Justerratt",start:HELD,along:[0,.035,0]},{parts:"O-ring ratt",start:HELD,along:[0,.035,0]},{parts:"O-ring rør ratt",start:OUT,along:[0,.035,0]}],
  cam:{az:10,el:30,box:[[.07,-.1,.12],[.19,-.065,.16]]}});
const BARE=gone(stripped,PIN,KNOB,ADJUSTER,["O-ring rør ratt"]);
out.D11=made({laid:BARE,open:true},{off:ROW,held:Object.keys(ROW),items:["Motvektssylinder","Fjær",SHUTTLE].map(part=>({parts:part,start:at(0),along:[part==="Motvektssylinder"?.085:part==="Fjær"?.072:.052,0,0]})),
  tools:[tool("Pinne av tre",at(-.0096),left,{pull:[.03,0,0],during:[0,.3],show:[0,.36]})],
  cam:{az:12,el:34,box:[[-.035,-.1,.12],[.12,-.066,.16]]},tag:[{part:"Ventil",text:"Skyv fra slangegjengen"}]});
const BARE11=gone(BARE,["Motvektssylinder","Fjær"]);
out.D12=made({laid:BARE11,open:true},{off:{...shuttleUp,"Sete":add(HV,[-.016,0,0]),"O-ring ventil":add(HV,[0,.016,0])},held:SHUTTLE,items:[{parts:"Sete",start:HV,along:[-.016,0,0]},{parts:"O-ring ventil",start:HV,along:[0,.016,0]}],
  cut:false,cam:{az:-10,el:22,box:[[.048,-.088,.19],[.09,-.055,.21]]},tag:[{part:"Sete",text:"Se dybden på sporet"}]});
const BARE12=gone(BARE,INNER);
out.D13=made({laid:BARE12,open:true},{items:[{turn:thread("Krone",left,at(-.072),{radius:.018,turns:6,tools:[crownTool]})},{parts:CROWN,start:OUT,along:[-.065,0,0]}],off:CROWNOUT,held:CROWN,
  tools:[tool("Uttrekker",at(-.028),left,{pull:[-.065,0,0],during:[.55,.78],show:[.52,.8],roll:90})],
  cam:{az:-14,el:32,box:[[-.11,-.1,.12],[.015,-.06,.165]]},tag:[{part:"Krone",text:"Ikke rør kanten"}]});
const EMPTY=gone(BARE,INNER,CROWN);
const PULLED={"Strips":[0,0,-.085],"Munnstykke":[0,0,-.05],"Eksosdeksel":[0,-.045,0],"Eksosventil":[0,-.022,0]};
out.D14=made({laid:EMPTY,apart:["Ventilrør","Arm"],open:true},{off:PULLED,held:Object.keys(PULLED),items:Object.entries(PULLED).map(([part,along])=>({parts:part,along})),
  cut:false,without:["Matte","Klosse",...ASIDE],tools:[tool("Sidebiter",[.022,0,-.027],right,{roll:-60,show:[0,.2]})],cam:{az:112,el:10,box:[[-.05,-.135,-.12],[.05,.04,.03]]},
  tag:[{part:"Strips",text:"Klipp klemmen"},{part:"Eksosdeksel",text:"Eksosdeksel"},{part:"Eksosventil",text:"Ventilen bare hvis den er slitt"}]});

/* ---------- putting together: what lies on the mat goes back ---------- */
const OFFCASE=gone(HOSE,COVER,DIAPHRAGM,EXCH,VENTURI,MOUTH);
const all=gone(OFFCASE,["O-ring rør ratt"],INNER,CROWN,PIN,KNOB,ADJUSTER);
const bare=list=>gone(OFFCASE,list);
out.D15=made({laid:all,apart:["Ventilrør","Arm"],open:true},{way:-1,off:{"Eksosdeksel":[0,-.045,0],"Eksosventil":[0,-.022,0]},held:EXHAUST,items:[{parts:"Eksosventil",along:[0,-.022,0]},{parts:"Eksosdeksel",along:[0,-.045,0]}],
  cut:false,without:["Matte","Klosse",...ASIDE],cam:{az:112,el:8,box:[[-.05,-.09,-.06],[.05,.04,.04]]}});
out.D16=made({laid:all,open:true},{way:-1,items:[{parts:"O-ring rør ratt",start:OUT,along:[0,.035,0]}],green:["O-ring rør ratt"],cam:{az:14,el:30,box:TUBEBOX},tag:[greased("Tynt fett","O-ring rør ratt")]});
out.D17=made({laid:bare(["O-ring rør ratt",...CROWN,...PIN,...KNOB,...ADJUSTER,"Fjær","Motvektssylinder"]).filter(name=>name!=="O-ring rør ratt"),apart:["Fjær","Motvektssylinder",...CROWN,...PIN,...KNOB,...ADJUSTER],open:true},
  {way:-1,off:shuttleUp,held:["Ventil"],items:[{parts:"O-ring ventil",start:HV,along:[0,.016,0]},{parts:"Sete",start:HV,along:[-.016,0,0]}],cut:false,green:["O-ring ventil","Sete"],
    cam:{az:-12,el:24,min:.1,box:[[.045,-.101,.175],[.11,-.045,.235]]},tag:[greased("Tynt fett","O-ring ventil"),dry("Tørt sete","Sete")]});
/* The spring and the chamber go on the shuttle where it is held. */
out.D18=made({laid:bare([...CROWN,...PIN,...KNOB,...ADJUSTER]),apart:["Arm"],open:true},{way:-1,off:{...shuttleUp,"Arm":OUT},held:SHUTTLE,items:[
    {parts:"Fjær",start:HV,along:[.035,0,0]},{parts:"Motvektssylinder",start:HV,along:[.05,0,0]}],
  cam:{az:0,el:24,min:.1,box:[[.045,-.101,.175],[.14,-.045,.235]]}});
for(const item of out.D18.in)out.D18.off[item.part]=HV;
for(const name of ["Fjær","Motvektssylinder"])delete out.D18.place[name];
out.D19=made({laid:bare([...CROWN,...PIN,...KNOB,...ADJUSTER]),apart:INNER,open:true},{way:-1,items:[{parts:"Arm",start:OUT,along:[0,.012,.035]}],
  cam:{az:-20,el:28,box:TUBEBOX},tag:[{part:"Arm",text:"Motsatt side av pinnehullene"}]});
out.D20=made({laid:bare([...CROWN,...PIN,...KNOB,...ADJUSTER]),open:true},{way:-1,items:[...SHUTTLE,"Fjær","Motvektssylinder"].map(part=>({parts:part,start:OUT,along:[.07,0,0]})),
  cut:["Ventilrør","Motvektssylinder"],cam:{az:0,el:40,box:TUBEBOX},extra:{slice:[0,0,-1,.14]},tag:[{part:"Arm",text:"Arm opp"},{part:"Ventil",text:"Føttene ned"}]});
out.D21=made({laid:bare([...CROWN,...PIN]),open:true},{way:-1,off:held(KNOB),held:KNOB,items:[{parts:"O-ring ratt",start:HELD,along:[0,.03,0]},
    {parts:ADJUSTER,start:HELD,along:[.05,0,0],turn:thread("Fjærjustering",right,at(.14),{radius:.012,turns:4,tools:[adjusterTool(.117)]})}],
  green:["O-ring ratt","O-ring justering"],cam:{az:14,el:30,box:[[.04,-.101,.11],[.2,-.05,.19]]},tag:[{part:"Fjærjustering",text:"Flukt, så én omdreining til"}]});
out.D22=made({laid:bare([...CROWN]),open:true},{way:-1,items:[
    {turn:thread("Justerratt",right,at(.062),{radius:.024,turns:5}),parts:[...KNOB,...ADJUSTER],start:OUT,along:[.055,0,0]},
    {parts:PIN,start:OUT,along:[0,.038,0]},{turn:thread("Justerratt",right,at(.05),{radius:.024,turns:-.5}),start:OUT}],
  cam:{az:16,el:36,box:[[-.075,-.101,.11],[.13,-.05,.17]]},tag:[{part:"Fjærpinne",text:"Pinnen i, rattet litt ut"}]});
const READY=gone(HOSE,COVER,DIAPHRAGM,EXCH,MOUTH,CROWN);
out.D23=made({laid:READY,open:true},{way:-1,items:[{parts:VENTURI,along:[.05,0,0]}],cut:["Hus"],green:["O-ring venturi"],cam:{az:28,el:34,box:[[-.05,-.06,-.04],[.11,.045,.04]]},
  tag:[greased("Tynt fett","O-ring venturi")]});
{
  const moving=BUNDLE.filter(name=>!CROWN.includes(name));
  const scene=made({laid:READY},{cut:["Hus"],cam:{az:14,el:36,pad:.8,box:[[-.07,-.095,-.045],[.17,.05,.16]]}});
  const moves=slide(moving,false);
  out.D24={...scene,have:names([...scene.have,...moving]),keys:[],path:moves.path,spin:moves.spin,arrow:moves.arrow,
    tag:[{part:"Arm",text:"Armen ned på vei inn",show:[0,.75]},{part:"Venturispak",text:"Gjennom spaken",show:[.2,1]}],hold:8,calm:.45};
}
out.D25=made({laid:gone(HOSE,COVER,DIAPHRAGM,MOUTH,CROWN)},{way:-1,items:[{turn:exchangerTurn,parts:EXCH,along:[-.045,0,0]}],cut:["Hus"],green:["O-ring rør slange"],
  cam:{az:-22,el:26},tag:[{part:"Varmeveksler",text:"45 in-lb (ca. 5,1 Nm)"}]});
out.D26=made({laid:gone(HOSE,COVER,DIAPHRAGM,MOUTH)},{way:-1,items:[{parts:CROWN,along:[-.06,0,0]}],cut:["Hus","Ventilrør","Varmeveksler"],green:["O-ring krone"],
  cam:{az:-14,el:40,box:[[-.11,-.05,-.04],[.06,.04,.04]]},tag:[greased("Tynt fett","O-ring krone")]});
/* Cut along the valve body and seen from below, so the lever stands up against the rim of the case. */
const SEEN_BELOW=["Matte","Klosse",...MOUTH,...EXHAUST,...DIAPHRAGM,...COVER,"Deflektor",...VENTURI];
const rim={slice:[0,1,0,.002],props:[{name:"Linje",shape:"line",size:[.0007],points:[[-.047,-.004,.016],[.047,-.004,.016]],color:0x7fe0a8}]};
{
  const scene=made({},{items:[],without:SEEN_BELOW,cut:["Hus","Ventilrør","Varmeveksler"],tools:[tool("Flat skrutrekker",[-.031,0,0],left)],
    cam:{az:-12,el:-80,box:[[-.11,-.03,-.03],[.085,.01,.045]]},extra:rim});
  out.D27={...scene,have:scene.have.filter(name=>!HOSE.includes(name)),keys:[],
    path:[track("Arm",u=>dipped(DIP*1.05*(ramp(u,[.1,.45])-ramp(u,[.6,.9]))))],
    spin:[...there("Arm",up,-DIP*1.05,[.1,.45],[.6,.9]),...there("Krone",left,-Math.PI*3,[.1,.45],[.6,.9])],
    arrow:[{around:"Krone",axis:left,dir:-1,at:[-.068,0,0],radius:.015,show:[.1,.45]},{around:"Krone",axis:left,dir:1,at:[-.068,0,0],radius:.015,show:[.6,.9]}],
    tag:[{part:"rand",text:"Kanten på huset",pos:[.03,0,.016]},{part:"a",text:"1: inn, armen 4 mm ned",pos:[-.025,0,.011],show:[0,.52]},{part:"b",text:"2: ut til flukt",pos:[-.025,0,.016],show:[.53,1]}],hold:8,calm:.9};
}
out.D28=made({laid:gone(COVER,DIAPHRAGM,MOUTH,HOSE)},{way:-1,items:[],off:{"Slange":[-.07,0,0],"O-ring slange":[-.042,0,0]},cut:false,extra:{keys:[]},green:["O-ring slange"],
  without:["Matte","Klosse"],cam:{az:10,el:18,box:[[-.2,-.07,-.03],[-.05,.03,.03]]},tag:[greased("Nye O-ringer, tynt fett","O-ring slange")]});
for(const name of ["Slange"])delete out.D28.place[name];
out.D28.have=names([...out.D28.have,...HOSE]);delete out.D28.place["O-ring slange"];
/* The inline tool between the hose and the valve body. */
const adjusting=(extra={})=>{const {keep=[],cam={},...rest}=extra;
  return made({},{cut:false,keep:[...ADJUST,...keep],off:hoseOff,without:["Matte","Klosse",...COVER,...DIAPHRAGM,...MOUTH],cam:{az:14,el:18,box:[[-.15,-.075,-.05],[.075,.055,.045]],...cam},...rest})};
{
  const scene=adjusting({cut:["Hus","Ventilrør","Varmeveksler","Slange","Justeringsverktøy","Justeringsring"],cam:{az:0,el:58}});
  out.D29={...scene,keys:[],
    path:[track("Arm",u=>dipped(DIP*1.5*(ramp(u,[.12,.4])-ramp(u,[.6,.85]))))],
    spin:[...there("Arm",up,-DIP*1.5,[.12,.4],[.6,.85]),...["Justeringsring","Justeringsblad","Krone","O-ring krone"].flatMap(part=>there(part,left,-Math.PI*1.5,[.12,.4],[.6,.85]))],
    arrow:[{around:"Justeringsring",axis:left,dir:-1,at:[-.085,0,0],radius:.023,show:[.12,.4]},{around:"Justeringsring",axis:left,dir:1,at:[-.085,0,0],radius:.023,show:[.6,.85]}],
    tag:[{part:"a",text:"1: inn, armen 6 mm ned",pos:[-.085,.022,0],show:[0,.5]},{part:"b",text:"2: ut til flukt",pos:[-.085,.022,0],show:[.5,1]},{part:"Arm",text:"Arm"}],hold:8,calm:.9};
}
out.D30=made({laid:gone(COVER,MOUTH)},{way:-1,items:[{parts:"Membran",along:[0,0,.045]},{parts:"Membrandeksel",along:[0,0,.07]}],cam:{az:-24,el:24},tag:[dry("Ikke fett","Membran")]});
out.D31=made({laid:gone(MOUTH)},{off:Object.fromEntries(COVER.map(name=>[name,[0,0,.1]])),held:["Frontdeksel"],way:-1,
  items:[{parts:"Dusjfjær",start:[0,0,.1],along:[0,0,.048]},{parts:"Dusjknapp",start:[0,0,.1],along:[0,0,.08]}],cut:["Hus"],cam:{az:-66,el:20,box:[[-.05,-.07,0],[.05,.06,.2]]},tag:[{part:"Dusjknapp",text:"Tappene griper"}]});
for(const item of out.D31.in)out.D31.off[item.part]=[0,0,.1];
out.D32=made({laid:MOUTH},{way:-1,items:[{turn:cover,parts:COVER,along:[0,0,.075]}],cam:{az:-18,el:20}});
{
  const scene=made({laid:MOUTH},{cut:["Hus","Frontdeksel","Membrandeksel","Membran","Dusjknapp","Dusjfjær","Eksosdeksel","Eksosventil","Deflektor"],
    without:["Matte","Klosse",...BUNDLE,...VENTURI,...EXCH,...HOSE],extra:{keys:[],slice:[-1,0,0,0]},cam:{az:90,el:4,box:[[-.01,-.05,-.025],[.01,.05,.05]]}});
  out.D33={...scene,path:["Dusjknapp"].map(name=>track(name,u=>[0,0,-.002*(ramp(u,[.2,.45])-ramp(u,[.65,.9]))])),
    arrow:[{from:[0,0,.056],to:[0,0,.043],size:.6}],tag:[{part:"Dusjknapp",text:"Høyst 2 mm"}],hold:4,calm:.55};
}
out.D34=made({laid:MOUTH},{way:-1,items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:16,el:20},tag:[{part:"Slange",text:"40 in-lb (ca. 4,5 Nm)"}]});
out.D35=made({},{way:-1,items:[{parts:"Munnstykke",along:[0,0,-.06]},{parts:"Strips",along:[0,0,-.05]}],cut:false,cam:{az:146,el:26,box:[[-.05,-.05,-.075],[.05,.04,.01]]},extra:{keys:[]},without:["Matte","Klosse",...ASIDE]});

/* Every part on the mat. */
out.Deler=made({laid:PARTS.filter(name=>name!=="Hus"&&name!=="Deflektor")},{cut:false,without:["Klosse"],extra:{keys:[]},
  red:["Sete","O-ring ventil","O-ring rør slange","O-ring rør ratt","O-ring venturi","O-ring justering","O-ring ratt","O-ring krone","O-ring slange"],
  cam:{az:0,el:62,pad:1.02,box:[[-.175,-.101,.05],[.2,-.06,.245]]},tag:[{part:"Membran",text:"Membran"},{part:"Arm",text:"Arm"},{part:"Sete",text:"Rødt: byttes"}]});

/* ---------- the two general steps that are about this stage ---------- */
out.B3=made({},{cut:false,keep:GAUGE,without:["Matte","Klosse",...MOUTH],cam:{az:42,el:16,box:[[-.11,-.085,-.11],[.08,.055,.045]]},tag:[{part:"Sugemåler skala",text:"Les av når luften kommer"}]});
out.F3={...out.B3,tag:[{part:"Dusjknapp",text:"Pust rolig, så dypt"}]};

const run=(from,to)=>Array.from({length:to-from+1},(_,i)=>`D${from+i}`);
export const ATX={
  id:"atx",brand:"Apeks",name:"ATX200 / ATX50",manual:"Aqua Lung America, ATX200 & ATX50 second stage (2002)",edition:"US-utg. 2002",code:"ATX",
  checked:"Rekkefølge, dreieretninger, moment og trykk er hentet fra manualen.",
  model:GLB,toolModel:TOOLSET,sources:SOURCES,text:()=>TEXT,scenes:()=>out,kits:["apeks2"],
  steps:{demonter2:["Virker","Deler",...run(1,14)],montere:run(15,35)},
  sections:{D1:"Slange og front",D5:"Ventilrøret ut",D8:"Delene i røret",D14:"Eksos og munnstykke",D15:"2. trinn (ATX200 / ATX50)",D27:"Innstilling",D30:"Lukk og prøv"},
  title:"Demontere 2. trinn (ATX200 / ATX50)",
  intro:"Etter Aqua Lungs manual for ATX200 og ATX50, amerikansk utgave fra 2002. Tall i parentes er delnummer på sprengskissen (s. 16). Høyre og venstre er dykkerens.",
  after:"Vask delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens».",
  together:"Smør O-ringene tynt med Christo-Lube MCG-111, aldri setet eller silikondeler. 2. trinn settes sammen og stilles inn til slutt.",
  kit:KIT,tools:TOOLS,toolsSource:"[ATX] s. 4–10.",
  says:{navn:"Det produsenten sier om ATX",gjor:"Vask i såpevann. Messing og rustfritt stål kan gå i ultralyd, og bare de tåler eddik. Plast, gummi og anodiserte deler får bare såpevann. Blås tørt med filtrert luft på 25 psi (ca. 1,7 bar). Smør tynt med Christo-Lube MCG-111, aldri på silikon.",
    se:"Delene er sortert etter materiale før de går i bad.",feil:"Gummi, plast eller anodiserte deler i ultralyd eller eddik.",kilde:"[ATX] s. 13–14."},
  layout:[{name:"Dekselverktøy AT31",short:"AT31",parts:["Tappnøkkel"],yaw:90},{name:"Nøkler 11/16\"",short:"11/16",parts:["Nøkkel 11/16"],yaw:90},
    {name:"Verktøy til fjærjusteringen (AT45)",short:"AT45",parts:["Fjærjusteringsverktøy"]},{name:"Flat skrutrekker",short:"Skrutrekker",parts:["Flat skrutrekker"]},
    {name:"Uttrekker 109436",short:"Uttrekker",parts:["Uttrekker"]},{name:"Justeringsverktøy 100190",short:"Justering",parts:ADJUST},
    {name:"Sidebiter",parts:["Sidebiter"]}],
  faults:()=>FAULTS,stop:()=>STOP,unknown:()=>UNKNOWN,parts:OVERVIEW
};
