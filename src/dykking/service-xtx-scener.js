// The 3D of the Apeks XTX200/XTX100 and XTX40/XTX20: the XTX50's scenes, with the parts that look different
// swapped for those of scripts/dive-models/dykking-service-xtx.mjs, and the two O-rings the XTX50's model
// does not hold following the part they sit on. Lastly the two packs the service page is given.
import {SCENES,MODEL,PARTS2,scene,tool,add,right} from "./service-scener.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {works} from "./service-andre-scener.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {SECOND_SAYS} from "./service-vask.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {TEXT200,TEXT40,FAULT_ROWS,STOP_ROWS,KIT,TOOLS200,TOOLS40,UNKNOWN200,UNKNOWN40} from "./service-xtx-tekst.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

const XTX50="dykking-service-andretrinn",TOOLMODEL="dykking-service-verktoy+dykking-service-smaadeler";
const RINGS={"Krone":[["O-ring krone XTX",[-.0025,0,0]]],"Ventil":[["O-ring ventil XTX",[.0165,0,0]]]};
const DARK={"Venturispak":"Venturispak mørk"};

/** One scene of the XTX50 as a scene of another XTX: `rename` swaps parts, `drop` takes them away, and
 *  `follow` {part:[[name, from its middle]]} are parts that go wherever that part goes. */
function remap(made,{glb,rename,drop=[],follow}){
  const one=name=>rename[name]||name,kept=list=>list.filter(name=>!drop.includes(name));
  const list=all=>kept(all).flatMap(name=>[one(name),...(follow[one(name)]||[]).map(([other])=>other)]);
  const keyed=(map,moved)=>Object.fromEntries(Object.entries(map).filter(([name])=>!drop.includes(name))
    .flatMap(([name,value])=>[[one(name),value],...(follow[one(name)]||[]).map(([other,from])=>[other,moved?add(value,from):value])]));
  const rows=all=>all.filter(row=>!drop.includes(row.part)).flatMap(row=>{const part=one(row.part);return [{...row,part},...(follow[part]||[]).map(([other])=>({...row,part:other}))]});
  const out={...made,model:made.model.replace(XTX50,`${XTX50}+${glb}`),have:list(made.have),place:keyed(made.place,true),off:keyed(made.off,false),in:rows(made.in),spin:rows(made.spin)};
  for(const key of ["subject","cut","red","green","glow"])if(made[key])out[key]=list(made[key]);
  if(made.path)out.path=rows(made.path);
  out.arrow=made.arrow.filter(arrow=>!drop.includes(arrow.around)).map(arrow=>arrow.around?{...arrow,around:one(arrow.around)}:arrow);
  out.tag=made.tag.filter(tag=>!drop.includes(tag.part)).map(tag=>({...tag,part:one(tag.part)}));
  if(made.keys)out.keys=made.keys.map(key=>({...key,...Object.fromEntries(["home","laid","extra"].filter(k=>key[k]).map(k=>[k,list(key[k])]))}));
  return out;
}

/* ---------- every part on the mat: [x, y, z] of its middle ---------- */
const LIE={
  "Hus":[.07,-.047,-.012],
  "Strips":[-.155,-.092,.055],"Munnstykke":[-.11,-.082,.06],"Eksosdeksel":[0,-.085,.05],"Frontdeksel":[.11,-.045,.06],"Dusjknapp":[.172,-.072,.055],
  "Andretrinnslange":[-.15,-.094,.135],"Slangemutter":[-.11,-.087,.135],"Eksosventil":[-.076,-.094,.135],"Ventilrør":[-.022,-.091,.135],"Arm":[.038,-.095,.135],
  "Krage":[.064,-.089,.135],"Varmeveksler":[.095,-.077,.135],"Justerratt":[.13,-.084,.135],"Membran":[.172,-.05,.14],
  "O-ring slange":[-.155,-.091,.19],"O-ring krone XTX":[-.11,-.091,.19],"Krone":[-.085,-.092,.19],"Lavtrykkssete":[-.06,-.094,.19],"Ventil":[-.03,-.093,.19],
  "O-ring ventil XTX":[-.006,-.095,.19],"Fjær":[.012,-.095,.19],"Motvektssylinder":[.036,-.092,.19],"Fjærjustering":[.059,-.094,.19],"Blindstykke":[.08,-.090,.19],
  "Venturispak":[.106,-.085,.19],"Fjærpinne":[.135,-.099,.19],"O-ring ratt":[.165,-.092,.19],"O-ring ventilrør":[-.02,-.09,.225]
};
const laidOut=scene({model:MODEL.andre,parts:PARTS2,cuts:[],bench:{"Matte":[.005,-.105,.12]},box:[[-.17,-.1,-.04],[.19,-.06,.24]]},
  {place:LIE,cut:false,extra:{keys:[]},cam:{az:0,el:62,pad:1.02,min:.1,box:[[-.175,-.101,-.03],[.19,-.06,.235]]}});

const BREATHE=["Membran","Ventilrør","Ventil","Sete","O-ring ventil","Fjær","Motvektssylinder","Krone","O-ring krone","Arm","O-ring ratt","O-ring rør ratt","O-ring rør slange","Varmeveksler","Slange","O-ring slange","Trykkluft","Trykkluft ventil"];
const SECTION=["Ventilrør","Krone","O-ring krone","Ventil","Motvektssylinder","O-ring rør ratt","O-ring rør slange","Varmeveksler","Slange","O-ring slange","Membran"];
/** The breath, cut open: the parts of the valve that all the XTX and the ATX have in common. */
const breath=(glb,knob)=>works({MODEL:`dykking-service-atx+${glb}`},{have:[...BREATHE,...knob],cut:[...SECTION,...knob]});

/** The scenes of one model, from the XTX50's. */
function scenesOf(how,{reds,knob,extra=made=>made}){
  const steps=["B3","F3",...Array.from({length:17},(_,i)=>`D${i+1}`)];
  const out=Object.fromEntries(steps.map(id=>[id,extra(remap(SCENES[id],how),id)]));
  // The screw and its pin lie on the mat: look at them, not at the whole row.
  for(const id of ["D5","D11"])out[id]={...out[id],keys:[],cam:{...out[id].cam,el:40,min:.1,box:[[-.06,-.1,.115],[.14,-.065,.165]]}};
  return {...out,Virker:breath(how.glb,knob),Deler:{...remap(laidOut,how),red:reds,
    tag:[{part:how.rename.Ventilrør||"Ventilrør",text:"Ventilrør"},{part:"Arm",text:"Arm"},{part:"Lavtrykkssete",text:"Rødt: byttes"}]}};
}

/* ---------- XTX200 / XTX100: the insert on the front cover and a bright heat exchanger ---------- */
const HOW200={glb:"dykking-service-xtx200",rename:{...DARK,"Varmeveksler":"Varmeveksler blank"},follow:{...RINGS,"Frontdeksel":[["Dekselinnlegg",[0,0,.007]]]}};
const scenes200=scenesOf(HOW200,{reds:["Lavtrykkssete","O-ring krone XTX","O-ring ventil XTX","O-ring ventilrør","O-ring ratt","O-ring slange"],
  knob:["Justerratt","Fjærjustering","O-ring justering"]});

/* ---------- XTX40 / XTX20: no knob, no spring adjuster, small exhaust tees ---------- */
const HOW40={glb:"dykking-service-xtx40",rename:{...DARK,"Justerratt":"Justerskrue","O-ring ratt":"O-ring skrue","Eksosdeksel":"Eksosdeksel liten"},drop:["Fjærjustering"],follow:RINGS};
/* The screw ends further in than the knob did, and every turn of it is with the hex key. */
const keyed=(made,id)=>{
  const at=list=>list.map(one=>one.parts.includes("Unbrako")?{...one,at:add(one.at,[.006,0,0])}:one);
  const out={...made,tools:at(made.tools)};
  if(id==="D16")return {...out,tools:[tool("Unbrako",[.062,0,0],right,{roll:180})],glow:["Justerskrue"],tag:[{part:"Justerskrue",text:"Mot klokka: lettere"}]};
  return out;
};
const scenes40=scenesOf(HOW40,{reds:["Lavtrykkssete","O-ring krone XTX","O-ring ventil XTX","O-ring ventilrør","O-ring skrue"],
  knob:["Justerskrue snitt"],extra:keyed});

/* ---------- the packs ---------- */
const run=(from,to)=>Array.from({length:to-from+1},(_,i)=>`D${from+i}`);
const LAYOUT=[{name:"XTX-verktøy (AT20)",short:"AT20",parts:["XTX-verktøy"],yaw:90},{name:"Seteverktøy (AT51)",short:"AT51",parts:["Seteverktøy"]},{name:"Avbiter",parts:["Avbiter"]}];
const AFTER="Vask delene før du setter noe sammen igjen. Gummideler skal ikke i ultralyd eller syre.";
function pack(id,name,texts,scenes,tools,unknown,{intro,note,byttes,beholdes}){
  return {
    id,brand:"Apeks",name,manual:"Apeks AP6209 utg. 4, 2006",edition:"AP6209 utg. 4",code:"XTX",
    checked:"Rekkefølge, dreieretninger, moment og trykk er hentet fra manualen.",
    model:`dykking-service-${id}`,toolModel:TOOLMODEL,sources:{},text:()=>texts,scenes:()=>scenes,kits:["apeks2","verktoy2"],says:SECOND_SAYS.xtx50,
    steps:{demonter2:["Virker","Deler",...run(1,8)],montere:run(9,17)},
    sections:{D1:"Slange og front",D4:"Ventilrøret ut",D5:"Delene i røret",D9:`2. trinn (${name})`,D13:"Innstilling",D14:"Lukk og prøv"},
    title:`Demontere 2. trinn (${name})`,intro:`${intro} Tall i parentes er delnummer på sprengskissen. Høyre og venstre er dykkerens.`,
    after:AFTER,together:"Smør O-ringene tynt, aldri setet eller silikondeler. 2. trinn settes sammen og stilles inn til slutt.",
    kit:KIT,tools,layout:LAYOUT,
    parts:{title:`Deler i ${name}: byttes og beholdes`,intro:note,lists:[["byttes","Byttes hver service",byttes],["beholdes","Beholdes når kontrollen er god",beholdes]],
      note:"Servicesettet for 2. trinn er AP0219. Er hus, sete eller annet metall skadet, kommer det i tillegg."},
    faults:()=>FAULT_ROWS,stop:()=>STOP_ROWS,unknown:()=>unknown
  };
}
const KEPT=["Ventilrør (20)","Metallsete (18)","Ventil (30)","Fjær (32)","Motvektssylinder (33)","Arm (23)","Fjærpinne (22)","Hus og frontdeksel"];
export const XTX200=pack("xtx200","XTX200 / XTX100",TEXT200,scenes200,TOOLS200,UNKNOWN200,{
  intro:"Etter AP6209 utg. 4, som også gjelder XTX50. XTX200 og XTX100 har metallinnlegg i frontdekselet. XTX200 er blank, XTX100 sateng.",
  note:"Delene manualen merker med stjerne (s. 22).",
  byttes:["Gummisete (29)","O-ringer (9)","O-ringer (11)","O-ring på setet (19)","O-ring på ventilen (31)","O-ring på justerskruen (34)","O-ringer på fjærjusteringen (36, 37)","Strips til munnstykket (14)"],
  beholdes:[...KEPT,"Justerratt (35) og fjærjustering (38)","Varmeveksler"]});
export const XTX40=pack("xtx40","XTX40 / XTX20",TEXT40,scenes40,TOOLS40,UNKNOWN40,{
  intro:"Etter AP6209 utg. 4. XTX40 og XTX20 har små T-stykker på eksosen, justerskrue med unbrako i stedet for ratt, og ingen egen fjærjustering.",
  note:"Delene manualen merker med stjerne (s. 24).",
  byttes:["Gummisete (29)","O-ring (9)","O-ring (11)","O-ring på setet (19)","O-ring på ventilen (31)","O-ring på justerskruen (34)"],
  beholdes:[...KEPT,"Justerskrue (35)","Varmeveksler (XTX40) eller avstandsring (XTX20)"]});
