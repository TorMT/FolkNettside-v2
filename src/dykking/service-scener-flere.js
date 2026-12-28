// The 3D of the TEK3 and the DS4: the steps of service-tek-tekst.js with the moves of service-scener.js.
// Both have the balance plug straight in the body, so one set of scenes serves them; `tek` marks what
// only the TEK3 has (ports on one face, the moulded ring and the 34 mm spanner, the pair on a twinset).
import {SCENES,KIT,MANOMETER,scene,tool,thread,add,names,up,down,left,right,front} from "./service-scener.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";

const BENCH={"Matte":[.005,-.127,.02]},BOX=[[-.15,-.118,0],[.16,.042,.14]];
const VISE=["Skrustikke","Skrustikke skrue"];
/* Where each part lies, in the order of AP5317: the back row from the left, then the front row. */
const MAT={"Plugger":[-.138,-.09,.05],"O-ring plugger":[-.115,-.106,.062],"Balanseplugg":[-.087,-.108,.062],"O-ring balanseplugg":[-.063,-.106,.062],
  "Ventilfjær":[-.043,-.117,.062],"Høytrykkssete":[-.027,-.117,.062],"Ventil":[-.013,-.117,.062],"O-ring ventil":[.004,-.117,.062],
  "Endekappe":[.04,-.094,.062],"Miljømembran":[.077,-.096,.062],"Dekal":[.104,-.1,.062],"Overføringsstykke":[.132,-.11,.062],
  "Støpt ring":[-.125,-.094,.128],"Membranklemme":[-.068,-.098,.128],"Justeringsskrue":[-.036,-.107,.128],"Hovedfjær":[-.016,-.11,.128],
  "Fjærholder":[.004,-.108,.128],"Membran":[.032,-.1,.128],"Løftepinne":[.056,-.116,.128],
  "DIN-kobling":[.082,-.092,.128],"DIN-ratt":[.082,-.107,.128],"O-ring DIN":[.116,-.092,.128],"Filter":[.144,-.115,.128]};
const CLOSE=[[-.09,-.09,-.03],[.09,.06,.05]];
const greased=(text,part)=>({part,text,kind:"fett"});
const dry=(text,part)=>({part,text,kind:"torr"});
const BELOW={"Løsner mot klokka":"Mot klokka, sett nedenfra","Strammes med klokka":"Med klokka, sett nedenfra"};
const fromBelow=made=>{made.tag[0]={...made.tag[0],text:BELOW[made.tag[0].text]};return made};

/** Gives the parts of a DST scene the names they have here. */
const renamed=(value,map,model)=>{
  if(typeof value==="string")return value==="dykking-service-forstetrinn"?model:value.startsWith("dykking-service-forstetrinn+")?model+value.slice(27):map[value]||value;
  if(Array.isArray(value))return value.map(item=>renamed(item,map,model));
  if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([key,item])=>[map[key]||key,renamed(item,map,model)]));
  return value;
};

/** Which parts AP5317 marks to be replaced at every service. */
export const REPLACED={
  tek3:["Membran","Ventil","Høytrykkssete","O-ring ventil","O-ring balanseplugg","O-ring plugger","O-ring DIN","Filter"],
  ds4:["Miljømembran","Membran","Ventil","Høytrykkssete","O-ring ventil","O-ring balanseplugg","O-ring plugger","O-ring DIN","Filter"]
};

export function tekScenes(model){
  const tek=model==="tek3",glb=`dykking-service-${model}`,MODEL=glb+KIT;
  const parts=["Hus","Plugger","O-ring plugger","Endekappe","Miljømembran",...tek?[]:["Dekal"],"Overføringsstykke","Justeringsskrue","Hovedfjær",...tek?["Støpt ring"]:[],
    "Membranklemme","Fjærholder","Membran","Løftepinne","Høytrykkssete","Ventil","O-ring ventil","Ventilfjær","Balanseplugg","O-ring balanseplugg","Filter","DIN-kobling","DIN-ratt","O-ring DIN"];
  const cuts=["Hus","Membranklemme","Endekappe","Balanseplugg","DIN-kobling","DIN-ratt",...tek?["Støpt ring"]:[]];
  const spec={model:MODEL,parts:[...parts,...VISE],cuts,bench:BENCH,box:BOX};
  const HANDLE=tool("Arbeidshåndtak",[.021,-.011,-.031],[0,-.35,-.94]);

  const G={
    plugs:tek?[{turn:thread("Plugger",front,[.0045,.0098,.042],{radius:.02,turns:3,tools:[tool("Unbrako",[.0045,.0098,.035],front,{roll:180})]})},{parts:["Plugger","O-ring plugger"],along:[0,0,.05]}]
      :[{turn:thread("Plugger",up,[.008,.042,0],{radius:.02,turns:3,tools:[tool("Unbrako",[.008,.035,0],up)]})},{parts:["Plugger","O-ring plugger"],along:[0,.045,0]}],
    balance:[{turn:thread("Balanseplugg",right,[.056,0,0],{radius:.022,turns:3,tools:[tool("Unbrako stor",[.047,0,0],right,{roll:180})]}),parts:["Balanseplugg","O-ring balanseplugg"],along:[.05,0,0]},
      {parts:"Ventilfjær",along:[.05,.022,0]},{parts:["Ventil","Høytrykkssete","O-ring ventil"],along:[.058,.036,0]}],
    cap:[{turn:thread("Endekappe",left,[-.05,0,0],{radius:.042,tools:[tool("C-nøkkel",[-.048,0,0],left)]}),parts:["Endekappe","Miljømembran",...tek?[]:["Dekal"]],along:[-.045,0,0]},
      {parts:"Overføringsstykke",along:[-.028,0,0]}],
    clamp:[...tek?[{parts:"Støpt ring",along:[-.055,0,0]}]:[],
      {turn:thread("Membranklemme",left,[-.012,0,0],{radius:.036,tools:[tek?tool("Nøkkel 34",[-.0085,0,0],left,{roll:25}):tool("C-nøkkel liten",[-.016,0,0],left,{roll:70})]}),parts:["Membranklemme","Justeringsskrue","Hovedfjær"],along:[-.055,0,0]}],
    membrane:[{parts:"Fjærholder",along:[-.04,.025,0]},{parts:"Membran",along:[-.05,0,0]}],
    lifter:[{parts:"Løftepinne",along:[-.05,.025,0]}],
    din:[{turn:thread("DIN-kobling",down,[.018,-.07,0],{radius:.034,tools:[tool("Unbrako stor",[.018,-.061,0],down)]}),parts:["DIN-kobling","DIN-ratt","O-ring DIN"],along:[0,-.04,0]},
      {parts:"Filter",along:[0,-.055,.022]}]
  };
  const ORDER=["plugs","balance","cap","clamp","membrane","lifter","din"];
  const laid=keys=>Object.fromEntries(keys.flatMap(key=>G[key].flatMap(item=>[item.parts||[]].flat())).map(name=>[name,MAT[name]]));
  /* The plugs stand out of the front face, so the body is only cut open when they are off. */
  const made=(options,lying)=>({cut:lying.includes("plugs")?true:cuts.filter(name=>name!=="Hus"&&!laid(lying)[name]),...options});
  const held=(tools=[])=>[...tools,HANDLE];
  const first=({gone=[],doing=[],tools,cut,...options}={})=>scene(spec,{place:laid([...gone,...doing]),items:doing.flatMap(key=>G[key]),tools:held(tools),...made(cut===undefined?{}:{cut},gone),...options});
  const back=(left,doing,{tools,...options}={})=>scene(spec,{place:laid([...left,...doing]),items:doing.flatMap(key=>[...G[key]].reverse()),way:-1,tools:held(tools),...made({},left),...options});
  const gone=key=>ORDER.slice(0,ORDER.indexOf(key));
  const gaugeOn=(tag,cam={})=>({cut:false,tools:[tool(MANOMETER,[.021,.04,0],up)],cam:{el:10,box:[[-.11,-.07,-.02],[.11,.16,.05]],...cam},tag});
  const gauge=[tool(MANOMETER,[.021,.04,0],up)];
  const all={...Object.fromEntries(parts.filter(name=>MAT[name]).map(name=>[name,MAT[name]])),"Hus":[.01,-.099,0]};

  const out={
    A1:first({cut:false,cam:{az:28,el:18,box:[[-.075,-.075,-.05],[.075,.05,.06]]}}),
    A2:first({cut:false,cam:{az:-24,el:16,box:CLOSE},tag:[{part:"Hus",text:tek?"Venstre/høyre hus":"Fast hus, ingen krone"}]}),
    A3:first({gone:ORDER,cut:false,cam:{el:52,box:BOX}}),
    A4:{model:MODEL,have:[],studio:true,layout:[
      {name:"Arbeidshåndtak",parts:["Arbeidshåndtak"]},...tek?[{name:"34 mm fastnøkkel",short:"34 mm nøkkel",parts:["Nøkkel 34"],yaw:90}]:[],{name:"C-nøkkel",parts:["C-nøkkel"],yaw:90},
      {name:"Unbrako 5 og 6 mm",short:"Unbrako",parts:["Unbrako","Unbrako stor"]},{name:"Fastnøkler",parts:["Fastnøkkel","Nøkkel liten"],yaw:90},
      {name:"O-ringverktøy av plast",short:"O-ringverktøy",parts:["Pirke"]},{name:"Trepinne",parts:["Trepinne"]},{name:"Manometer",parts:MANOMETER}],cam:{az:0,el:6,pad:1.05}},
    A5:first({gone:["plugs"],...gaugeOn([{part:"mp",text:"MP-port",pos:[.021,.04,0]}],{el:14})}),
    A6:first({cam:{az:-18,el:20,box:[[-.07,-.06,-.02],[.07,.05,.05]]},cut:cuts,red:["Flate kant i huset"],tag:[{part:"Flate kant i huset",text:"Se med lupe"}]}),
    A7:first(gaugeOn([{part:"Manometer skive",text:"Null"}])),
    B1:first(gaugeOn([{part:"Manometer skive",text:"Les av"}])),
    B2:first(gaugeOn([{part:"Manometer skive",text:"Følg nålen"}],{el:6,box:[[-.11,0,-.02],[.09,.15,.03]]})),
    B4:scene({...spec,parts,model:`${glb}+dykking-service-vask${KIT}`,bench:{}},{cut:false,keep:["Balje","Balje vann"],cam:{el:12,box:[[-.11,-.124,-.02],[.11,.095,.05]],pad:1.02},
      tag:[{part:"b",text:"Jevne bobler er lekkasje",pos:[.047,.008,0]}],extra:{fx:{type:"bobler",pos:[.044,.014,0],length:.05,spread:.006,size:.3,n:30}}}),

    /* Every part on the mat, the ones that are replaced lit red. */
    Deler:scene({...spec,parts},{place:all,cut:false,red:REPLACED[model],cam:{el:58,box:[[-.155,-.127,-.02],[.165,-.08,.15]],pad:1.02},
      tag:[{part:"Membran",text:"Rødt: byttes hver service"},{part:"Hus",text:"Huset og metallet beholdes"}]}),

    C1:first({doing:["plugs"],cam:{az:30,el:24}}),
    C2:first({gone:gone("balance"),doing:["balance"],cam:{az:16,el:18},tag:[{part:"O-ring balanseplugg",text:"Tre O-ringer"}]}),
    C3:first({gone:gone("cap"),doing:["cap"],cam:{az:-34}}),
    C4:first({gone:gone("clamp"),doing:["clamp"],cam:{az:-34}}),
    C5:first({gone:gone("membrane"),doing:["membrane"],tools:[tool("Pirke",[-.005,.019,0],[-.75,.66,0])],red:["Flate membrankant"],cam:{az:-42,el:18},tag:[{part:"Flate membrankant",text:"Ikke ripe"}]}),
    C6:first({gone:gone("lifter"),doing:["lifter"],red:["Flate kant i huset"],cam:{az:-42,el:18},tag:[{part:"Flate kant i huset",text:"Ikke rør"}]}),
    C7:fromBelow(first({gone:gone("din"),doing:["din"],cam:{az:26,el:17},tag:[{part:"Filter",text:"Se på fargen på filteret"}]})),

    C8:fromBelow(back(["plugs","balance","cap","clamp","membrane","lifter"],["din"],{green:["O-ring DIN"],cam:{az:26,el:17},
      tag:[greased("Fett på O-ringene","O-ring DIN"),dry("Ikke fett på filteret","Filter"),{part:"DIN-kobling",text:"20 Nm (AP5317 utg. 1)"}]})),
    C9:back(["plugs","balance","cap"],["lifter","membrane","clamp"],{red:["Flate membrankant"],cam:{az:-34},tag:[dry("Ikke fett på membranen","Membran")]}),
    C10:back(["plugs","cap"],["balance"],{green:["O-ring balanseplugg","O-ring ventil"],cam:{az:30},
      tag:[greased("Fett på O-ringene","O-ring balanseplugg"),{part:"Balanseplugg",text:"8 Nm (AP5317 utg. 1)"}]}),
    C11:back(["cap"],["plugs"],{green:["O-ring plugger"],cam:{az:30,el:24},tag:[greased("Fett på O-ringene","O-ring plugger")]}),
    C12:scene(spec,{place:laid(["cap"]),way:-1,items:[{turn:thread("Justeringsskrue",left,[-.04,0,0],{radius:.027,turns:.125,tools:[tool("Unbrako stor",[-.035,0,0],left)]})}],
      cut:cuts.filter(name=>name!=="Hus"&&name!=="Endekappe"),tools:[...gauge,HANDLE],cam:{az:-30,box:[[-.13,-.08,-.02],[.09,.16,.05]]},tag:[{part:"Manometer skive",text:"Med klokka: trykket opp"}]}),
    C13:back([],["cap"],{tools:gauge,cam:{az:-30,box:[[-.15,-.1,-.02],[.1,.16,.14]]},tag:[dry("Ikke fett på membranen","Miljømembran")]}),

    F1:first(gaugeOn([{part:"Manometer skive",text:"Nålen står stille"}],{el:8})),
    F4:first(gaugeOn([{part:"Manometer skive",text:"Mål igjen neste dag"}],{el:8})),
    F5:first({cut:false,cam:{az:28,el:16,box:CLOSE}}),
    F6:first({cut:false,cam:{az:-28,el:20,box:CLOSE}})
  };
  out.F2={...out.B4,tag:[{part:"Balanseplugg",text:"Se ved plugg og endekappe"}],glow:["Balanseplugg","Endekappe"],fx:undefined};

  // Washing uses the same baths as the DST, with parts of this stage in them.
  const map={"Krone":"Justeringsskrue","Kronebolt":"Balanseplugg","O-ring bolt":"O-ring balanseplugg","O-ring endekappe":"O-ring DIN"};
  for(const id of ["E1","E2","E3","E4","E6","E7","E8","E9","E10","E12","E13"])out[id]=renamed(SCENES[id],map,glb);
  out.E5={...SCENES.E5,model:MODEL,have:[...parts,"Kranventil","Kranratt"],cut:[...cuts,"Plugger","O-ring plugger","Kranventil","Filter"]};

  if(tek){
    const set=["flasker","manifold","ratt",...["venstre","høyre"].flatMap(side=>[`trinn ${side}`,`din ${side}`,`ring ${side}`,`slanger ${side}`])].map(name=>`Sett ${name}`);
    out.A8={model:`${glb}-dobbel`,have:set,studio:true,subject:set,cam:{az:0,el:12,pad:1.02,box:[[-.22,-.29,0],[.22,.13,.11]]},hold:3,
      tag:[{part:"Sett trinn venstre",text:"Venstre hus",side:[0,-1]},{part:"Sett trinn høyre",text:"Høyre hus",side:[0,-1]},
        {part:"a",text:"Slangene ned",pos:[0,-.2,.1]}]};
  }
  return out;
}
