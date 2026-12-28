// The 3D of the Poseidon Jetstream, one scene for each step of service-jetstream-tekst.js, on the model of
// scripts/dive-models/dykking-service-jetstream.mjs: the neck and the low pressure valve along x with the hose
// towards -X, the diaphragm chamber leaning at the +X end with its lid up, the mouthpiece towards -Z. Lastly
// the pack the service page is given.
import {MANOMETER,tool,thread,up,down,left,right,front} from "./service-scener.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {liggFlatt,ALONG_X} from "./service-ligg.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {TOOLS_OF,bench,track,ramp,there,swing,unmarked,note,add,names,run} from "./service-andre-felles.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {TEXT,SOURCES,SAYS,TOOLS,KIT,FAULTS,STOP,UNKNOWN,PARTS as OVERVIEW} from "./service-jetstream-tekst.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

const GLB="dykking-service-jetstream",TOOLSET=`${GLB}-verktoy`,MODEL=TOOLS_OF(GLB);
const AXIS=-.004,TOP=-.092;
/* The way the lid comes off: the chamber leans 14 degrees. */
const D=[.242,.97,0];
const along=(a,s)=>a.map(v=>v*s);

const HOSE=["Slange","Slangemutter","O-ring slange","Sikkerhetsventil"],MOUTH=["Munnstykke","Strips"],
  SWITCH=["Bryter","Låseskive","O-ring bryter","Kam"],CASE=["Hus",...SWITCH],
  LID=["Ribbedeksel","Dusjknapp","Dusjfjær"],
  INSERT=["Filter","Ventilinnsats","Gummihylse"],SERVO=["Servoventil","Servonål"],TUBE=["Ventilrør","O-ring rør indre","O-ring rør ytre"],
  VALVE=["Ventilhus","O-ring stor","O-ring slangeende",...INSERT,"O-ring innsats","Mutter","Stoppskrue","Gummiskive",...TUBE,...SERVO];
const AIRS=["Gummihylse åpen","Luft inn","Trykk i røret","Trykk borte"];
const PARTS=[...CASE,...MOUTH,"Membran","Skruer",...LID,...VALVE,...HOSE,...AIRS];
const CUT=["Hus","Bryter","Låseskive","O-ring bryter","Kam","Membran","Ribbedeksel","Dusjknapp","Munnstykke","Strips","Ventilhus","O-ring stor","O-ring slangeende",
  "Filter","Ventilinnsats","Gummihylse","Gummihylse åpen","O-ring innsats","Mutter","Ventilrør","Servoventil","Slange","Slangemutter","O-ring slange"];
/* The middles of the parts as modelled. */
const MID={
  "Hus":[.016,-.0071,0],"Bryter":[-.0098,.005,.0136],"Låseskive":[-.006,.005,.0098],"O-ring bryter":[-.006,.005,.0125],"Kam":[.0017,.0072,.0078],
  "Munnstykke":[-.018,-.004,-.0384],"Strips":[-.0173,-.004,-.0262],"Ribbedeksel":[.0368,.0168,0],"Membran":[.0361,.0124,0],"Skruer":[.0377,.0165,0],"Dusjknapp":[.0394,.0254,0],"Dusjfjær":[.0392,.0241,0],
  "Ventilhus":[-.042,AXIS,0],"O-ring stor":[-.037,AXIS,0],"O-ring slangeende":[-.0563,AXIS,0],"Filter":[-.048,AXIS,0],"Ventilinnsats":[-.0368,AXIS,0],"Gummihylse":[-.0374,AXIS,0],
  "O-ring innsats":[-.0296,AXIS,0],"Mutter":[-.0232,AXIS,0],"Stoppskrue":[-.0222,.0014,0],"Gummiskive":[-.0222,-.0016,0],"Ventilrør":[.001,AXIS,0],"O-ring rør indre":[-.0194,AXIS,0],
  "O-ring rør ytre":[.0292,AXIS,0],"Servoventil":[.0346,-.0029,0],"Servonål":[.0353,.0058,0],
  "Slange":[-.0977,-.0428,0],"Slangemutter":[-.056,AXIS,0],"O-ring slange":[-.1364,-.084,0],"Sikkerhetsventil":[-.1189,-.0239,0]
};
/** Where the others of a group lie when the first of them lies at [x, half its height, z]. */
const together=([first,...rest],[x,h,z])=>Object.fromEntries([[first,[x,h,z]],...rest.map(name=>[name,[x+MID[name][0]-MID[first][0],h+MID[name][1]-MID[first][1],z+MID[name][2]-MID[first][2]]])]);
/* The rings stand on edge on the regulator and lie down on the mat. */
const TIPS=Object.fromEntries(["O-ring slangeende","O-ring stor","O-ring innsats","O-ring rør indre","O-ring rør ytre"].map(name=>[name,ALONG_X]));
/* Where each part lies when it is off: [x, half its height, z]. */
const LIE={
  ...together(["Slange","Sikkerhetsventil","Slangemutter"],[-.092,.046,-.022]),"O-ring slange":[-.168,.001,.05],
  ...together(CASE,[.135,.028,.13]),"Munnstykke":[.125,.0165,.01],"Strips":[.17,.0155,.012],
  "Ribbedeksel":[-.112,.0123,.068],"Membran":[-.036,.009,.066],"Skruer":[.034,.0125,.064],...together(["Dusjknapp"],[.1,.0127,.064]),"Dusjfjær":[.152,.0045,.064],
  "O-ring slangeende":[-.145,.0009,.205],"Ventilhus":[-.116,.016,.205],"O-ring stor":[-.084,.0011,.205],...together(["Ventilinnsats","Filter","Gummihylse"],[-.045,.0091,.205]),
  "O-ring innsats":[-.016,.0007,.205],"Mutter":[.01,.0108,.205],"Gummiskive":[-.012,.0006,.175],"Stoppskrue":[.048,.0024,.205],
  "Ventilrør":[.09,.004,.205],"O-ring rør indre":[.132,.0007,.2],"O-ring rør ytre":[.147,.0007,.2],...together(SERVO,[.17,.0047,.215])
};
/* The table of parts: square to the camera, in rows, each row in the order of the axis. */
const TABLE={
  ...together(["Slange","Sikkerhetsventil","Slangemutter"],[-.114,.046,-.02]),"O-ring slange":[-.03,.001,-.012],"O-ring slangeende":[-.008,.0009,-.012],
  "Ventilhus":[.026,.016,-.012],"O-ring stor":[.06,.0011,-.012],...together(["Ventilinnsats","Filter","Gummihylse"],[.096,.0091,-.012]),"O-ring innsats":[.132,.0007,-.012],
  "Mutter":[-.14,.0108,.052],"Gummiskive":[-.11,.0006,.052],"Stoppskrue":[-.09,.0024,.052],"Ventilrør":[-.04,.004,.052],"O-ring rør indre":[.01,.0007,.052],"O-ring rør ytre":[.03,.0007,.052],
  ...together(SERVO,[.065,.0047,.052]),...together(CASE,[-.09,.028,.125]),"Munnstykke":[.02,.0165,.135],"Strips":[.075,.0155,.12],"Dusjfjær":[.13,.0045,.12],
  "Ribbedeksel":[-.115,.0123,.198],"Membran":[-.036,.009,.198],"Skruer":[.036,.0125,.198],...together(["Dusjknapp"],[.115,.0127,.198])
};
const VALVE_AT=[.01,-.072,.135];
const CUT_AT={slice:[0,0,-1,.135]};
const made=bench({model:MODEL,parts:PARTS,cuts:CUT,lie:LIE,top:TOP,groups:{valve:{parts:VALVE,at:VALVE_AT}}});
/** How far a part that lies on the mat is from where it is mounted. */
const onMat=name=>add([LIE[name][0],TOP+LIE[name][1],LIE[name][2]],along(MID[name],-1));

/* ---------- how it works ---------- */
/** The diaphragm goes in, tips the needle, the pressure in the tube falls, and the sleeve gives way. */
function works(){
  const inn=u=>ramp(u,[.14,.26])-ramp(u,[.66,.78]),tipped=u=>ramp(u,[.2,.3])-ramp(u,[.68,.8]),open=u=>ramp(u,[.36,.46])-ramp(u,[.76,.86]);
  const hidden=seen=>u=>[0,seen(u)?0:10,0];
  const pivot=[.0345,-.0028,0];
  return {model:MODEL,have:PARTS,studio:true,keys:[],subject:["Hus"],cut:CUT,off:{},place:{},in:[],arrow:[],tools:[],
    cam:{az:0,el:3,pad:1,min:.1,box:[[-.07,-.026,-.004],[.074,.036,.004]]},narrow:{box:[[-.062,-.026,-.004],[.068,.034,.004]]},
    path:[track("Membran",u=>along(D,-.0032*inn(u))),track("Servonål",u=>swing(MID["Servonål"],pivot,.3*tipped(u))),
      track("Gummihylse",hidden(u=>open(u)<.5)),track("Gummihylse åpen",hidden(u=>open(u)>=.5)),
      track("Trykk i røret",hidden(u=>tipped(u)<.6)),track("Trykk borte",hidden(u=>tipped(u)>=.6))],
    spin:there("Servonål",front,.3,[.2,.3],[.68,.8]),
    fx:{type:"luft",pos:[-.03,.003,-.001],dir:[.45,0,-.9],length:.05,spread:.006,size:.14,n:46,speed:.8,from:.44,to:.8},
    tag:[note("Mellomtrykk inn",[-.062,AXIS,0]),{part:"Gummihylse",text:"Hylsen tett",pos:[-.037,-.011,0],show:[0,.4]},{part:"Gummihylse",text:"Hylsen går unna",pos:[-.037,-.011,0],show:[.41,.8]},
      {part:"Ventilrør",text:"Ventilrør",pos:[.008,-.006,0],show:[0,.3]},{part:"Ventilrør",text:"Trykket i røret faller",pos:[.008,-.006,0],show:[.31,.8]},
      {part:"Servonål",text:"Nål",pos:[.0356,.01,0],show:[0,.19]},{part:"Servonål",text:"Nålen vipper",pos:[.0356,.01,0],show:[.2,.8]},
      {part:"Membran",text:"Pust inn: membranen går inn",pos:[.052,.011,0],side:[1,-1],show:[.14,.8]},{part:"Membran",text:"Membran",pos:[.052,.011,0],show:[0,.139]},note("Hovedluften ut",[-.016,-.019,0],{show:[.46,.82]})],
    glow:[],red:[],green:[],hold:10,calm:.55};
}

export function scenes(){
  /* The nut of the hose and of the valve turn, but the manual gives no direction: no arrow. */
  const hoseNut=thread("Slangemutter",left,[-.056,AXIS,0],{radius:.022});
  const atValve=p=>add(p,VALVE_AT);
  const slid=(parts,move,extra={})=>[parts].flat().map(part=>({parts:part,start:VALVE_AT,along:move,...extra}));
  const held=(parts)=>({laid:parts,held:["valve"]});
  const out={Virker:works()};

  /* ---------- taking apart ---------- */
  out.D1=unmarked(made({},{items:[{turn:hoseNut,parts:HOSE,along:[-.045,0,0]}],cut:false,cam:{az:16,el:22}}),"Slangemutter");
  out.D2=made({laid:HOSE},{carry:["valve"],items:[{parts:VALVE,along:[-.075,0,0]}],tools:[tool("Skrutrekker flat",[-.0445,.0125,0],[-.5,.87,0],{show:[0,.3]})],cut:["Hus"],
    cam:{az:-8,el:20},tag:[{part:"Servonål",text:"Nålen: ikke bøy den"}]});
  out.D3=made(held(HOSE),{items:[{parts:"Strips",along:[0,0,-.035]},{parts:"Munnstykke",along:[0,0,-.055]}],cut:false,cam:{az:128,el:28}});
  const SCREWHEAD=[.0599,.0174,.0219];
  out.D4=made(held([...HOSE,...MOUTH]),{items:[{parts:"Skruer",along:along(D,.035)}],tools:[tool("Skrutrekker 3,5",SCREWHEAD,D,{turns:.16,during:[0,.3],show:[0,.3]})],cut:false,cam:{az:24,el:36}});
  out.D5=made(held([...HOSE,...MOUTH,"Skruer"]),{items:[{parts:LID,along:along(D,.055)},{parts:"Membran",along:along(D,.03)}],cut:false,cam:{az:20,el:30}});
  const CASEOPEN=[...HOSE,...MOUTH,"Skruer","Membran"];
  out.D6=made(held([...CASEOPEN,"Ribbedeksel"]),{items:[{parts:["Dusjknapp","Dusjfjær"],start:onMat("Ribbedeksel"),along:[0,.035,0]}],cut:false,cam:{az:14,el:30,min:.12,box:[[-.16,TOP,.035],[.13,TOP+.07,.1]]},extra:{keys:[]}});
  const OFFLID=[...CASEOPEN,...LID];
  const look=made(held(OFFLID),{cut:false,cam:{az:6,el:16,min:.1,box:[[-.045,-.025,0],[.045,.025,.025]]},extra:{keys:[],ghost:["Hus"]}});
  out.D7={...look,tag:[{part:"Bryter",text:"Blir sittende hvis den er hel"},{part:"Kam",text:"Kam",show:[0,1]}],red:[]};
  out.D8=unmarked(made(held(OFFLID),{items:[{turn:thread("Servoventil",right,atValve([.036,AXIS,0]),{radius:.012}),parts:SERVO,start:VALVE_AT,along:[.03,0,0]}],cut:false,cam:{az:-14,el:28},tag:[{part:"Servoventil",text:"Hold i kroppen, ikke i nålen"}]}),"Servoventil");
  const A=[...OFFLID,...SERVO];
  out.D9=made(held(A),{items:[...slid("Stoppskrue",[0,.03,0]),...slid(TUBE,[.065,0,0])],tools:[tool("Skrutrekker 3,5",atValve([-.0222,AXIS+.0078,0]),up,{turns:.16,during:[0,.3],show:[0,.3]})],
    cut:["Mutter","Ventilhus","Ventilinnsats","Gummihylse","Filter"],extra:CUT_AT,cam:{az:-12,el:28}});
  const B=[...A,"Stoppskrue",...TUBE];
  out.D10=made(held(B),{items:slid("Gummiskive",[0,.03,0]),cut:["Mutter"],extra:{keys:[],...CUT_AT},cam:{az:-10,el:40,min:.1,box:[[-.07,-.092,.125],[.045,-.06,.19]]},tag:[{part:"Gummiskive",text:"Gummiskiva"}]});
  const C=[...B,"Gummiskive"];
  out.D11=unmarked(made(held(C),{items:[{turn:thread("Mutter",right,atValve([-.022,AXIS,0]),{radius:.018,tools:[tool("Spesialnøkkel",atValve([-.018,AXIS,0]),right)]}),parts:"Mutter",start:VALVE_AT,along:[.045,0,0]}],
    tools:[tool("Holder",atValve([-.05,AXIS,0]),right)],cut:false,cam:{az:-28,el:28},tag:[{part:"Holder",text:"Holderen"}]}),"Mutter");
  const E=[...C,"Mutter"];
  out.D12=made(held(E),{items:[...slid("O-ring innsats",[0,.03,0]),...slid(INSERT,[.05,0,0])],cut:["Ventilhus"],extra:CUT_AT,cam:{az:-12,el:30},tag:[{part:"Ventilinnsats",text:"Innsats med hylse og filter",side:[-1,0]}]});
  const F=[...E,"O-ring innsats",...INSERT];
  out.D13=made(held(F),{items:[...slid("O-ring stor",[0,.035,0]),...slid("O-ring slangeende",[-.025,0,0])],cut:false,cam:{az:-24,el:30},tag:[{part:"Ventilhus",text:"Ikke merk tetningsflatene"}]});

  /* ---------- putting together ---------- */
  const LOOSE=[...HOSE,...MOUTH,...CASE,"Membran","Skruer",...LID];
  const on=(parts,extra={})=>made({laid:[...LOOSE,...parts.laid],held:["valve"]},{way:-1,...extra,items:parts.items||[],tools:extra.tools||[]});
  const REST=["O-ring innsats",...INSERT,"Mutter","Stoppskrue","Gummiskive",...TUBE,...SERVO];
  const without=(...gone)=>REST.filter(name=>!gone.includes(name));
  out.D14=on({laid:REST,items:[...slid("O-ring stor",[0,.035,0]),...slid("O-ring slangeende",[-.025,0,0])]},{green:["O-ring stor","O-ring slangeende"],cut:false,cam:{az:-24,el:30}});
  out.D15=on({laid:without(...INSERT),items:slid(INSERT,[.05,0,0])},{cut:["Ventilhus"],extra:CUT_AT,cam:{az:-12,el:30},tag:[{part:"Gummihylse",text:"Ikke klem hylsen"}]});
  out.D16=unmarked(on({laid:without(...INSERT,"O-ring innsats","Mutter"),items:[...slid("O-ring innsats",[0,.03,0]),{turn:thread("Mutter",right,atValve([-.022,AXIS,0]),{radius:.018,tools:[tool("Spesialnøkkel",atValve([-.018,AXIS,0]),right)]}),parts:"Mutter",start:VALVE_AT,along:[.045,0,0]}]},
    {tools:[tool("Holder",atValve([-.05,AXIS,0]),right)],green:["O-ring innsats"],cut:false,cam:{az:-28,el:28},tag:[{part:"O-ring innsats",text:"O-ring og fett på gjengen",kind:"fett"}]}),"Mutter");
  const rings=made({laid:[...LOOSE,"Stoppskrue","Gummiskive","Ventilrør",...SERVO],held:["valve"]},{way:-1,items:["O-ring rør indre","O-ring rør ytre"].map(part=>({parts:part,start:onMat("Ventilrør"),along:[0,.02,0]})),
    green:["O-ring rør indre","O-ring rør ytre"],cut:false,cam:{az:6,el:36,min:.1,box:[[.045,TOP,.185],[.155,TOP+.03,.225]]},extra:{keys:[]},tag:[{part:"Ventilrør",text:"Fett på ringer og gjenge",kind:"fett"}]});
  out.D17=rings;
  out.D18=on({laid:["Stoppskrue","Gummiskive",...SERVO],items:slid(TUBE,[.065,0,0])},{cut:["Mutter","Ventilhus","Ventilinnsats","Gummihylse","Filter"],extra:CUT_AT,cam:{az:-6,el:24},tag:[{part:"Mutter",text:"Ca. 2 mm glipe"}]});
  out.D19=on({laid:SERVO,items:[...slid("Gummiskive",[0,.03,0]),...slid("Stoppskrue",[0,.03,0])]},{tools:[tool("Skrutrekker 3,5",atValve([-.0222,AXIS+.0078,0]),up,{turns:.08,during:[.7,.9],show:[.65,1]})],cut:["Mutter"],extra:CUT_AT,cam:{az:-18,el:38},tag:[{part:"Stoppskrue",text:"Ikke stram ennå"}]});
  out.D20=unmarked(on({laid:[],items:[{turn:thread("Servoventil",right,atValve([.036,AXIS,0]),{radius:.012}),parts:SERVO,start:VALVE_AT,along:[.03,0,0]}]},{cut:false,cam:{az:-14,el:28},tag:[{part:"Servonål",text:"Ikke bøy nålen"}]}),"Servoventil");
  /* On its own hose in the fixture, the rest of the regulator out of the picture. */
  const outside=[...VALVE,...HOSE];
  const alone=extra=>({model:MODEL,have:[...outside,...extra],studio:true,keys:[],subject:["Ventilhus"],off:{},place:{},in:[],arrow:[],tools:[],cut:[],red:[],green:[],glow:[],spin:[],hold:6,calm:.5});
  out.D21={...alone([]),path:[track("Servonål",u=>swing(MID["Servonål"],[.0345,-.0028,0],.25*(ramp(u,[.15,.25])-ramp(u,[.35,.45])+ramp(u,[.55,.65])-ramp(u,[.75,.85]))))],
    tools:[tool("Prøvefeste",[-.047,AXIS,0],right)],cam:{az:8,el:14,box:[[-.135,-.09,-.02],[.045,.025,.02]]},
    tag:[{part:"Sikkerhetsventil",text:"Original slange med sikkerhetsventil"},{part:"Servonål",text:"Trykk forsiktig, hold under vann"}]};
  out.D22={...look,path:[track("Bryter",u=>[0,0,.02*(1-ramp(u,[.1,.4]))]),track("Kam",u=>[0,0,.02*(1-ramp(u,[.5,.85]))])],
    tag:[{part:"Bryter",text:"Fett O-ringen",kind:"fett"},{part:"Kam",text:"Kammen: langsomt på, ved minus"}],calm:1,hold:5};
  out.D23=unmarked(made({laid:[...MOUTH,"Membran","Skruer",...LID,...HOSE]},{way:-1,carry:["valve"],items:[{parts:VALVE,along:[-.075,0,0]},{turn:hoseNut,parts:HOSE,along:[-.045,0,0]}],cut:["Hus"],
    cam:{az:-8,el:20},tag:[{part:"Servonål",text:"Rett inn"}]}),"Slangemutter");
  out.D24=made({laid:[...MOUTH,"Membran","Skruer","Ribbedeksel"]},{way:-1,items:[{parts:["Dusjfjær","Dusjknapp"],start:onMat("Ribbedeksel"),along:[0,.035,0]}],cut:false,cam:{az:14,el:30,min:.12,box:[[-.16,TOP,.035],[-.065,TOP+.07,.1]]},extra:{keys:[]},tag:[{part:"Dusjknapp",text:"Hel fjær under knappen"}]});
  out.D25=made({laid:[...MOUTH,"Skruer",...LID]},{way:-1,items:[{parts:"Membran",along:along(D,.035)}],cut:false,cam:{az:14,el:42},tag:[{part:"Membran",text:"Skiva NED"}]});
  out.D26=made({laid:[...MOUTH]},{way:-1,items:[{parts:LID,along:along(D,.05)},{parts:"Skruer",along:along(D,.03)}],tools:[tool("Skrutrekker 3,5",SCREWHEAD,D,{turns:.16,during:[.7,1],show:[.65,1]})],cut:false,cam:{az:24,el:34},tag:[{part:"Skruer",text:"Fett på skruene",kind:"fett"}]});
  out.D27=made({},{way:-1,items:[{parts:"Munnstykke",along:[0,0,-.055]},{parts:"Strips",along:[0,0,-.035]}],cut:false,cam:{az:128,el:28}});
  out.D28=made({},{cut:false,without:["Matte"],cam:{az:152,el:18,box:[[-.155,-.095,-.05],[.075,.04,.03]]},tag:[note("Tommelen over enden",[-.1385,-.0965,0]),{part:"Munnstykke",text:"Sug lett: holder i 5 s"}]});
  const fitting=[-.135,-.0675,0],wrench=tool("Fastnøkkel 13",fitting,[.12,.99,0],{turns:.14,during:[.2,.8]});
  out.D29={...made({},{cut:false,without:["Matte"],tools:[wrench],cam:{az:30,el:14,box:[[-.2,-.11,-.04],[.075,.04,.03]]},tag:[note("Uttaket merket R, 8 Nm",[-.136,-.084,0])]}),keys:[]};

  /* ---------- testing and adjusting ---------- */
  const gauge=tool(MANOMETER,[-.137,-.088,0],left,{roll:180});
  out.D30={...made({},{cut:false,without:["Matte"],tools:[gauge],cam:{az:6,el:8,box:[[-.245,-.195,-.04],[.075,.04,.04]]},tag:[{part:"Manometer skive",text:"8,5–9 bar. Aldri over 10"}]}),keys:[]};
  const column=["Sugemåler rør","Sugemåler vann","Sugemåler skala"];
  const measure=text=>({...made({},{cut:false,without:["Matte"],keep:column,cam:{az:56,el:14,box:[[-.11,-.075,-.11],[.07,.045,.035]]},tag:[{part:"Sugemåler skala",text}]}),keys:[]});
  out.D31=measure("35–40 mm der nålen snur");
  /* The tube is screwed away from the diaphragm and towards it, drawn as towards the needle's end. */
  const nudge=u=>ramp(u,[.12,.3])-2*ramp(u,[.45,.65])+ramp(u,[.8,.92]);
  const adjust=made(held([...LOOSE]),{cut:["Mutter","Ventilhus","Ventilinnsats","Gummihylse","Filter"],extra:{keys:[],...CUT_AT},
    tools:[tool("Skrutrekker 3,5",atValve([-.0222,AXIS+.0078,0]),up,{turns:.1,during:[.9,1],show:[.88,1]})],cam:{az:0,el:14,min:.1,box:[[-.06,-.09,.13],[.06,-.055,.14]]}});
  out.D32={...adjust,keys:[],path:[...TUBE,...SERVO].map(name=>track(name,u=>[-.0035*nudge(u),0,0])),
    arrow:[{from:atValve([.03,.022,0]),to:atValve([.008,.022,0]),show:[.1,.35],size:.5},{from:atValve([.014,.022,0]),to:atValve([.036,.022,0]),show:[.43,.7],size:.5}],
    tag:[note("For lav: bort fra membranen",atValve([.0,.03,0]),{show:[0,.42]}),note("For høy: mot membranen",atValve([.03,.03,0]),{show:[.43,.85]}),{part:"Stoppskrue",text:"Stram til slutt",show:[.86,1]}],hold:9,calm:.25};
  const purge=made({},{cut:false,cam:{az:150,el:30}});
  out.D33={...purge,keys:[],path:LID.slice(1,2).map(name=>track(name,u=>along(D,-.004*(ramp(u,[.1,.22])-ramp(u,[.34,.46])+ramp(u,[.56,.68])-ramp(u,[.8,.92]))))),
    cam:{az:150,el:30,box:[[-.085,-.04,-.055],[.075,.045,.035]]},tag:[{part:"Dusjknapp",text:"Åpent: sterk strøm"},{part:"Munnstykke",text:"Dekket: mindre luft"}],hold:6};
  out.B3=measure("Les av når luften kommer");
  out.F3={...out.B3,tag:[{part:"Dusjknapp",text:"Pust rolig, så dypt"}]};

  const table=made({laid:PARTS.filter(name=>!AIRS.includes(name))},{spots:TABLE,red:["O-ring slange","O-ring slangeende","O-ring stor","O-ring innsats","O-ring rør indre","O-ring rør ytre"],cut:false,extra:{keys:[]},
    cam:{az:0,el:66,pad:1.02,box:[[-.17,TOP,-.035],[.185,TOP+.02,.23]]},tag:[{part:"Ventilhus",text:"Ventilhus"},{part:"Ventilrør",text:"Ventilrør",side:[-.8,.7]},{part:"Servoventil",text:"Servoventil"},{part:"Membran",text:"Membran"}]});
  out.Deler=table;
  /* The air is only drawn to show how the valve works. */
  for(const [id,scene] of Object.entries(out))if(id!=="Virker")scene.have=scene.have.filter(name=>!AIRS.includes(name));
  return liggFlatt(out,TIPS);
}

export const JETSTREAM={
  id:"jetstream",brand:"Poseidon",name:"Jetstream",manual:"Poseidon servicemanual 1999 (Jetstream)",edition:"1999",code:"POS",
  checked:"Rekkefølge, verktøymål og prøveverdier er hentet fra manualen. Den er gammel: verkstedets gjeldende rutine går foran.",
  rule:"Poseidons manual er skrevet for Poseidon-verksteder.",
  warn:["VIKTIG: Jetstream har oppstrøms ventil. For høyt trykk åpner den ikke.","Bruk bare slangen med innebygd sikkerhetsventil (ca. 17 bar), i uttaket merket R. Aldri en annen slange, og aldri et 1. trinn uten denne avlastningen (manualen fra 1999, s. 6–8 og 14)."],
  model:GLB,toolModel:TOOLSET,sources:SOURCES,text:()=>TEXT,scenes,says:SAYS,dealers:["jetstream"],toolsSource:"[POS] s. 9–14, 41.",
  steps:{demonter2:["Virker","Deler",...run(1,13)],montere:run(14,33)},
  sections:{D1:"Slangen og ventilen ut",D3:"Huset og lokket",D8:"Ventilen i deler",D14:"2. trinn (Jetstream): ventilen",D23:"Huset og lokket",D28:"Prøve og slange",D30:"Innstilling"},
  title:"Demontere 2. trinn (Jetstream)",
  intro:"Etter Poseidons servicemanual fra 1999. Jetstream har en servoventil og oppstrøms hovedventil. Bruk bare den originale slangen med sikkerhetsventil. Høyre og venstre er dykkerens.",
  after:"Vask delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens».",
  together:"Alle O-ringer byttes (sett 3424). Ventilen prøves tett under vann før den settes i huset, og pusten stilles til slutt.",
  kit:KIT,tools:TOOLS,
  layout:[{name:"Flat skrutrekker",short:"Flat",parts:["Skrutrekker flat"]},{name:"Skrutrekker 3,5 mm",short:"3,5 mm",parts:["Skrutrekker 3,5"]},{name:"O-ringkrok",parts:["O-ringkrok"]},{name:"Holder",parts:["Holder"]},
    {name:"Spesialnøkkel",parts:["Spesialnøkkel"]},{name:"13 mm fastnøkkel",parts:["Fastnøkkel 13"],yaw:90},{name:"Prøvefeste",parts:["Prøvefeste"]}],
  faults:()=>FAULTS,stop:()=>STOP,unknown:()=>UNKNOWN,parts:OVERVIEW
};
