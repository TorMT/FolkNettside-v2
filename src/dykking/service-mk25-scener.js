// The 3D of the Scubapro MK25, a balanced piston first stage, one scene for each step of service-mk25-tekst.js.
// The moves are made with scene() of service-scener.js. The model lies along x: swivel cap to the left, seat
// retainer to the right, and it is modelled at rest, so the piston is open. Positions are metres.
import {SCENES,KIT,MANOMETER,scene,tool,thread,add,names,up,down,left,right} from "./service-scener.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

const GLB="dykking-service-mk25",MODEL=GLB+KIT;
/** How far the piston moves to close, as modelled. */
export const TRAVEL=.003;

const PARTS=["Hus","Kappe","Svivel","O-ring svivel","Skive svivel","Svivelholder","Plugger","Plugg topp","O-ring plugger","HP-plugg",
  "Stempel","O-ring stempel","O-ring fôring","Stammefôring","Hylse","Hovedfjær","Skive","O-ring stamme","Skive med kant","Høytrykkssete","O-ring HP-sete","Setefjær","Avstandsskive",
  "Justeringsskrue","Seteholder","Endedeksel","O-ring hus","Sal","DIN-kobling","DIN-ratt","Filter","Filterfjær","Filterholder","O-ring DIN","Knivegg"];
const CUTS=["Hus","Kappe","Svivel","Svivelholder","Stempel","Stammefôring","Hylse","Hovedfjær","Seteholder","Justeringsskrue","Endedeksel","Sal","DIN-kobling","DIN-ratt",
  "Filterholder","Høytrykkssete","Setefjær","Avstandsskive"];
/* With the piston, spring and small parts whole in the opened housing, each keeps its own colour and can be told apart. */
const HOUSING=["Hus","Kappe","Svivel","Endedeksel","Seteholder","Svivelholder","Sal","DIN-kobling","DIN-ratt","Filterholder"];
const RED=["Knivegg","Flate stempelboring","Flate seteboring"];
/** What the guide marks as replaced every year. */
export const MK25_REPLACED=["O-ring stamme","O-ring stempel","O-ring fôring","Høytrykkssete","O-ring HP-sete","Filter"];

/* ---------- where each part lies on the mat: [width, height] as it lies, then rows from the back ---------- */
const SIZE={"Plugger":[.014,.07],"Plugg topp":[.014,.012],"O-ring plugger":[.012,.064],"HP-plugg":[.014,.014],"Filterholder":[.014,.006],"Filterfjær":[.012,.007],"Filter":[.012,.012],
  "O-ring DIN":[.02,.003],"DIN-kobling":[.023,.04],"DIN-ratt":[.047,.016],"Sal":[.038,.004],"O-ring hus":[.019,.003],"Endedeksel":[.014,.033],
  "Seteholder":[.019,.024],"Justeringsskrue":[.009,.014],"Avstandsskive":[.004,.014],"Setefjær":[.006,.01],"Høytrykkssete":[.007,.013],"O-ring HP-sete":[.003,.013],
  "Kappe":[.057,.046],"Svivel":[.016,.062],"O-ring svivel":[.013,.021],"Skive svivel":[.003,.025],"Svivelholder":[.021,.024],
  "Stempel":[.052,.037],"O-ring stempel":[.004,.038],"O-ring fôring":[.003,.013],"Stammefôring":[.005,.014],"Hylse":[.003,.011],"Hovedfjær":[.03,.025],"Skive":[.003,.013],"O-ring stamme":[.004,.013],"Skive med kant":[.005,.013]};
const ROWS=[[.035,["Plugger","O-ring plugger","Plugg topp","HP-plugg","Filterholder","O-ring DIN","Filterfjær","Filter","DIN-kobling","DIN-ratt","Sal","O-ring hus","Endedeksel"]],
  [.11,["Seteholder","Justeringsskrue","Avstandsskive","O-ring HP-sete","Høytrykkssete","Setefjær","Kappe","Svivel","O-ring svivel","Skive svivel","Svivelholder"]],
  [.18,["Stempel","O-ring stempel","O-ring fôring","Stammefôring","Hylse","Hovedfjær","Skive","O-ring stamme","Skive med kant"]]];
const FLOOR=-.123,GAP=.009;
export const MAT={};
for(const [z,row] of ROWS){
  let x=.004-(row.reduce((sum,name)=>sum+SIZE[name][0],0)+GAP*(row.length-1))/2;
  for(const name of row){MAT[name]=[x+SIZE[name][0]/2,FLOOR+SIZE[name][1]/2,z];x+=SIZE[name][0]+GAP}
}
/* The knife edge is the end of the piston and follows it: how far its middle is from the middle of the piston. */
const EDGE=[.026,0,0];
MAT["Knivegg"]=add(MAT["Stempel"],EDGE);

const BENCH={"Matte":[.005,-.127,.1]},BOX=[[-.165,-.118,0],[.175,-.04,.2]];
const spec={model:MODEL,parts:PARTS,cuts:CUTS,bench:BENCH,box:BOX};
const HPDIR=[0,.5,-.866];
const HANDLE=tool("Arbeidshåndtak",[.027,.0105,-.0182],HPDIR);
const DIN=["DIN-kobling","DIN-ratt"],CAP=["Kappe","Svivel","O-ring svivel","Skive svivel","Svivelholder"],PISTON=["Stempel","O-ring stempel","O-ring fôring","Stammefôring","Hylse","Knivegg"];
const STACK=["Skive med kant","O-ring stamme","Skive"];
/* Where things are held while they are worked on away from the body. */
const SCREWAT=[.02,-.065,0],CAPAT=[-.02,-.075,0],PISTONAT=[0,-.075,0],TOOLAT=[.01,-.07,0];
const capTurn=(turns,tools=[tool("Universalverktøy",[-.022,0,0],left)])=>thread("Kappe",left,[-.062,0,0],{radius:.03,turns,tools});
const retainerTurn=(turns,off=[0,0,0])=>thread("Seteholder",right,add([.066,0,0],off),{radius:.018,turns,tools:[tool("Fastnøkkel",add([.054,0,0],off),right)]});
/* The only thread the guide gives a direction for, and it is the other way round: clockwise takes it out. */
/* Where the screw lies when it is out: just inside the inner end of the retainer. */
const SCREWOUT=[.045,-.065,0];
const screwTurn=(turns,off)=>thread("Justeringsskrue",right,add([.063,0,0],off),{radius:.014,turns,tools:[tool("Unbrako",add([.0535,0,0],off),right,{roll:180})]});
const say=(made,text)=>{if(made.tag[0]?.arrow)made.tag[0]={...made.tag[0],text};return made};
const greased=(text,part)=>({part,text,kind:"fett"});

/* ---------- taking apart, in the order of the guide ---------- */
const G={
  hp:[{turn:thread("HP-plugg",HPDIR,[.027,.018,-.032],{radius:.013,turns:3,tools:[tool("Unbrako",[.027,.0135,-.0234],HPDIR)]}),parts:"HP-plugg",along:[0,.02,-.035]}],
  filter:[{turn:thread("Filterholder",down,[.027,-.075,0],{radius:.015,turns:3,tools:[tool("Unbrako",[.027,-.062,0],down)]}),parts:["Filterholder","O-ring DIN"],along:[0,-.03,0]},
    {parts:"Filterfjær",along:[0,-.04,.018]},{parts:"Filter",along:[0,-.05,.035]}],
  din:[{turn:thread("DIN-kobling",down,[.027,-.072,0],{radius:.022,turns:3,tools:[tool("Unbrako stor",[.027,-.058,0],down)]}),parts:DIN,along:[0,-.035,0]},
    {parts:"Sal",along:[0,-.02,.03]},{parts:"O-ring hus",along:[0,-.012,.04]}],
  endcap:[{parts:"Endedeksel",along:[.03,0,0]}],
  seat:[{turn:retainerTurn(3),parts:["Seteholder","Justeringsskrue"],along:[.05,0,0]},{parts:"Avstandsskive",along:[.03,0,0]},
    {parts:["Høytrykkssete","O-ring HP-sete"],along:[.025,0,0]},{parts:"Setefjær",along:[.016,0,0]}],
  cap:[{turn:capTurn(3),parts:CAP,along:[-.035,0,0]}],
  piston:[{parts:PISTON,along:[-.075,0,0]},{parts:"Hovedfjær",along:[-.045,.035,0]}],
  stack:[{parts:STACK,along:[.055,0,0]}],
  plugs:[{turn:thread("Plugg topp",up,[-.047,.046,0],{radius:.014,turns:3,tools:[tool("Unbrako",[-.047,.0348,0],up)]})},{parts:["Plugger","Plugg topp","O-ring plugger"],along:[0,.035,0]}]
};
const ORDER=["plugs","hp","filter","din","endcap","seat","cap","piston","stack","turret"];
const GROUPPARTS={...Object.fromEntries(Object.entries(G).map(([key,items])=>[key,items.flatMap(item=>[item.parts||[]].flat())])),turret:["Svivel","O-ring svivel","Skive svivel","Svivelholder"]};
const laid=keys=>Object.fromEntries(keys.flatMap(key=>GROUPPARTS[key]).map(name=>[name,MAT[name]]));
const gone=key=>ORDER.slice(0,ORDER.indexOf(key));
/* Once the DIN end is off the handle stays in the HP port; before the plug is out there is nowhere to put it. */
const held=(tools=[],lying=[])=>lying.includes("hp")?[...tools,HANDLE]:tools;
/** Everything that is not on the mat, in the body or held beside it, is cut open. */
const cutOf=lying=>{const away=lying.flatMap(key=>GROUPPARTS[key]);return CUTS.filter(name=>!away.includes(name))};
const step=({gone:lying=[],doing=[],tools,cut,...options}={})=>scene(spec,{place:laid([...lying,...doing]),items:doing.flatMap(key=>G[key]),tools:held(tools,lying),
  cut:cut===undefined?cutOf(lying):cut,...options});
/** A scene written by hand: the parts, what lies where, and one fixed view. */
const still=({gone:lying=[],have=PARTS,off={},place={},keep=[],tools=[],cut,...options}={})=>scene({...spec,parts:have},{place:{...laid(lying),...place},off,
  cut:cut===undefined?cutOf(lying).filter(name=>!off[name]&&!place[name]):cut,keep,tools,...options});
const move=(parts,key,by,at)=>[parts].flat().map(part=>({part,[key]:by,at}));
const offs=(parts,by)=>Object.fromEntries(parts.map(name=>[name,by]));
/* The sections are seen straight from the side. */
const SIDE={az:0,el:5,box:[[-.065,-.07,-.01],[.066,.04,.01]]};
const gauge=[tool(MANOMETER,[-.047,.033,0],up)];
const noPlug={"Plugg topp":MAT["Plugg topp"]};
const gaugeOn=(tag,cam={})=>still({place:noPlug,have:PARTS,tools:gauge,cut:false,cam:{az:14,el:10,box:[[-.13,-.07,-.03],[.07,.15,.04]],...cam},tag});
const whole=(cam,tag=[])=>still({cut:false,cam,tag});

/* ---------- how it works ---------- */
const INSIDE={az:0,el:5,box:[[-.064,-.066,-.01],[.066,.05,.01]]};
const air=(from,to)=>({from:[...from,.004],to:[...to,.004],size:.42});
const CLOSING=["Stempel","O-ring stempel","O-ring fôring","Stammefôring","Hylse","Knivegg"];
const closing=(made,at)=>Object.assign(made,{path:CLOSING.map(part=>({part,points:[[0,0,0],[TRAVEL,0,0]],at})),morph:[{part:"Hovedfjær",from:0,to:1,at}],hold:3.6,calm:1});
const working=({cam=INSIDE,tag,arrow=[],cut=HOUSING})=>{
  const made=still({keep:["Vann",...RED],red:["Knivegg"],cam,tag});
  made.cut=cut.filter(name=>made.have.includes(name));made.arrow=arrow;made.keepArrow=true;
  return made;
};

const out={};
out.V1=working({
  arrow:[air([.027,-.064],[.027,-.026]),air([.022,0],[-.02,0]),air([-.047,.03],[-.047,.06]),air([.006,.048],[.006,.02])],
  tag:[{part:"w",text:"Vann inn til fjæra",pos:[.006,.02,.004]},{part:"Stempel",text:"Stempelet: åpent",pos:[-.017,-.016,.004]},{part:"d",text:"Flaskeluft inn",pos:[.027,-.04,.004]}]});
out.V2=closing(working({tag:[{part:"Stempel",text:"Stempelet glir mot setet",pos:[-.015,.016,.004]},{part:"Hovedfjær",text:"Fjæra presses sammen",pos:[.001,-.012,.004]}]}),[.15,.75]);
out.V3=closing(working({cut:CUTS.filter(name=>!["Høytrykkssete","Setefjær","Justeringsskrue"].includes(name)),cam:{az:-14,el:10,min:.1,box:[[.008,-.018,-.008],[.054,.018,.008]]},
  tag:[{part:"k",text:"Kniveggen",pos:[.0318,.0034,.002]},{part:"Høytrykkssete",text:"HP-setet",pos:[.0362,-.0055,.002]},{part:"O-ring stamme",text:"Stamme-O-ringen",pos:[.017,-.0055,.002]}]}),[.2,.8]);

Object.assign(out,{
  A1:still({cam:{...SIDE,az:22,el:14}}),
  A2:whole({az:-26,el:14,box:[[-.075,-.07,-.03],[.075,.045,.035]]},[{part:"Svivel",text:"Stempeltrinn med svivel"}]),
  A3:still({gone:ORDER,place:{"Hus":[.155,-.096,.11]},cut:false,cam:{el:52,box:[[-.19,-.118,0],[.2,-.07,.21]]}}),
  A4:{model:MODEL,have:[],studio:true,layout:[
    {name:"Arbeidshåndtak",parts:["Arbeidshåndtak"]},{name:"Universalverktøy 43.040.000",short:"Universalverktøy",parts:["Universalverktøy"],yaw:90},
    {name:"Monteringsverktøy for stamme-O-ringen",short:"Monteringsverktøy",parts:["Monteringsverktøy"]},{name:"O-ringpirker av messing",short:"Messingpirker",parts:["Messingpirk"]},
    {name:"Unbrakonøkler",short:"Unbrako",parts:["Unbrako","Unbrako stor"]},{name:"Skiftenøkkel og fastnøkkel",short:"Fastnøkkel",parts:["Fastnøkkel"],yaw:90},
    {name:"Manometer",parts:MANOMETER},{name:"Christo-Lube",parts:["Fettube"]}],cam:{az:0,el:6,pad:1.05}},
  A5:gaugeOn([{part:"mp",text:"LP-port",pos:[-.047,.033,0]}]),
  A6:still({keep:RED,red:RED,cam:{...SIDE,az:-14,el:18},tag:[{part:"Knivegg",text:"Se med lupe"}]}),
  A7:gaugeOn([{part:"Manometer skive",text:"Null"}]),
  B1:gaugeOn([{part:"Manometer skive",text:"Les av"}]),
  B2:gaugeOn([{part:"Manometer skive",text:"Følg nålen"}],{box:[[-.15,0,-.03],[.04,.155,.03]]}),
  B4:scene({...spec,parts:PARTS,model:`${GLB}+dykking-service-vask${KIT}`,bench:{}},{cut:false,keep:["Balje","Balje vann"],cam:{el:12,box:[[-.11,-.124,-.02],[.11,.095,.05]],pad:1.02},
    tag:[{part:"b",text:"Jevne bobler er lekkasje",pos:[-.047,.04,0]}],extra:{fx:{type:"bobler",pos:[-.047,.036,0],length:.035,spread:.006,size:.3,n:30}}}),

  Deler:scene({...spec,parts:PARTS},{place:{...laid(ORDER),"Hus":[.155,-.096,.11]},cut:false,red:MK25_REPLACED,
    cam:{el:60,box:[[-.19,-.127,0],[.2,-.07,.21]],pad:1.12},tag:[{part:"Høytrykkssete",text:"Rødt: byttes hvert år"},{part:"Hus",text:"Huset beholdes"}]}),

  C1:(()=>{
    const made=step({doing:["plugs","hp"],cam:{az:-18,el:22}});
    made.tools=[...made.tools,{...HANDLE,show:[.86,1]}];made.tag.push({part:"Arbeidshåndtak",text:"Håndtaket i HP-porten",show:[.86,1]});
    return made;
  })(),
  C2:say(step({gone:gone("filter"),doing:["filter"],cam:{az:20,el:14},tag:[{part:"Filter",text:"Se på fargen på filteret"}]}),"Løsnes nedenfra"),
  C3:say(step({gone:gone("din"),doing:["din","endcap"],cam:{az:20,el:16}}),"Løsnes nedenfra"),
  C4:step({gone:gone("seat"),tools:[],items:[{turn:retainerTurn(.25)}],cam:{az:34,el:14},tag:[{part:"Seteholder",text:"Bare løsne her"}]}),
  C5:step({gone:gone("seat"),doing:["seat"],red:["Flate seteboring"],cam:{az:24,el:18},tag:[{part:"Høytrykkssete",text:"Sete og fjær følger med"}]}),
  C6:(()=>{
    const lying=gone("cap").filter(key=>key!=="seat"),off=offs(["Seteholder","Justeringsskrue"],SCREWAT);
    const place={...laid(lying),"Avstandsskive":MAT["Avstandsskive"],"Setefjær":MAT["Setefjær"],"Høytrykkssete":MAT["Høytrykkssete"],"O-ring HP-sete":MAT["O-ring HP-sete"],"Justeringsskrue":SCREWOUT};
    const made=scene({...spec,parts:PARTS},{place,off,items:[{turn:screwTurn(-4,SCREWAT),parts:"Justeringsskrue",start:SCREWAT,along:[-.028,0,0]}],
      cut:["Seteholder"],cam:{az:8,el:14,box:[[.03,-.085,-.02],[.105,-.04,.02]]}});
    return say(made,"Med klokka: skruen går ut");
  })(),
  C7:step({gone:gone("cap"),doing:["cap"],cam:{az:-24,el:16}}),
  C8:step({gone:gone("piston"),doing:["piston"],red:["Knivegg"],cam:{az:-20,el:18},tag:[{part:"Knivegg",text:"Må ikke røre noe"}]}),
  C9:step({gone:gone("stack"),doing:["stack"],tools:[tool("Messingpirk",[.0135,.0036,0],left,{pull:[.032,0,0],during:[0,.55],show:[0,.6]})],cam:{az:0,el:8},
    tag:[{part:"O-ring stamme",text:"Ut mot setesiden"}]}),
  C10:(()=>{
    const off=offs(CAP,CAPAT),lying=gone("turret").filter(key=>key!=="cap"),loose=CAP.slice(1);
    return scene({...spec,parts:PARTS},{place:{...laid(lying),...Object.fromEntries(loose.map(name=>[name,MAT[name]]))},off,items:[
      {turn:thread("Svivelholder",left,add([-.068,0,0],CAPAT),{radius:.018,turns:3,tools:[tool("Unbrako stor",add([-.058,0,0],CAPAT),left)]}),parts:["Svivelholder","Skive svivel"],start:CAPAT,along:[-.035,0,0]},
      {parts:["Svivel","O-ring svivel"],start:CAPAT,along:[-.022,0,0]}],
      cut:["Kappe","Svivel","Svivelholder"],cam:{az:-14,el:14,box:[[-.15,-.11,-.02],[.02,-.045,.03]]}});
  })()
});

/* ---------- putting together ---------- */
/* M1: the swivel onto the cap. */
{
  const off=offs(CAP,CAPAT),lying=["plugs","hp","filter","din","endcap","seat","piston","stack"];
  const made=scene({...spec,parts:PARTS},{place:{...laid(lying),...Object.fromEntries(CAP.slice(1).map(name=>[name,MAT[name]]))},off,way:-1,items:[
    {parts:["Svivel","O-ring svivel"],start:CAPAT,along:[-.03,0,0]},
    {turn:thread("Svivelholder",left,add([-.068,0,0],CAPAT),{radius:.018,turns:3,tools:[tool("Unbrako stor",add([-.058,0,0],CAPAT),left)]}),parts:["Svivelholder","Skive svivel"],start:CAPAT,along:[-.035,0,0]}],
    green:["O-ring svivel"],cut:["Kappe","Svivel","Svivelholder"],cam:{az:-14,el:14,box:[[-.15,-.12,-.02],[.02,-.045,.05]]},
    tag:[greased("Fett på O-ringene","O-ring svivel"),{part:"Svivelholder",text:"8 Nm (manualen 2003)"}]});
  out.M1=say(made,"Strammes med klokka");
}
/* M2: the washers and the O-ring onto the tool, the ledged washer first. */
{
  const inBody=["plugs","hp","filter","din","endcap","seat","cap","piston"];
  const loose=["Skive med kant","O-ring stamme","Skive"];
  const made=scene({...spec,parts:[...PARTS,"Monteringsverktøy"]},{place:{...laid(inBody),...Object.fromEntries(loose.map(name=>[name,MAT[name]]))},
    off:{"Monteringsverktøy":TOOLAT},way:-1,items:loose.map(part=>({parts:part,start:TOOLAT,along:[-.028,0,0]})),green:["O-ring stamme"],cut:[],
    cam:{az:16,el:24,box:[[-.03,-.09,-.02],[.1,-.055,.03]]},tag:[{part:"Skive med kant",text:"Leppen mot verktøyets skulder"},greased("Fett: dynamisk tetning","O-ring stamme")]});
  out.M2=made;
  /* M3: into the body from the seat side. */
  const push=still({gone:inBody,have:[...PARTS,"Monteringsverktøy"],cam:{...SIDE,box:[[-.02,-.035,-.01],[.11,.03,.01]]},tag:[{part:"O-ring stamme",text:"Inn fra setesiden"}]});
  push.in=move([...loose,"Monteringsverktøy"],"put",[.06,0,0],[.1,.85]);push.hold=2.8;
  out.M3=push;
  /* M4: out, turned round, in again. */
  const round=still({gone:inBody,have:[...PARTS,"Styreverktøy"],keep:["Monteringsverktøy"],off:{"Monteringsverktøy":[.045,-.055,0]},
    cam:{...SIDE,box:[[-.02,-.07,-.01],[.15,.03,.01]]},tag:[{part:"Styreverktøy",text:"Snudd: styrer stempelet",pos:[.06,.0075,.004],show:[.8,1]}]});
  round.in=[...move("Monteringsverktøy","take",[.065,0,0],[0,.4]),...move("Styreverktøy","put",[.065,0,0],[.5,.95])];
  round.place["Styreverktøy"]=[.11,.035,0];round.hold=3.6;
  out.M4=round;
}
/* M5: what goes on the piston before it goes in. */
{
  const off=offs(["Stempel","Knivegg"],PISTONAT),on=["O-ring stempel","O-ring fôring","Stammefôring","Hylse","Hovedfjær"];
  const made=scene({...spec,parts:PARTS},{place:{...laid(["plugs","hp","filter","din","endcap","seat","cap"]),...Object.fromEntries(on.map(name=>[name,MAT[name]]))},off,way:-1,items:[
    {parts:"O-ring stempel",start:PISTONAT,along:[-.035,0,0]},{parts:"O-ring fôring",start:PISTONAT,along:[.042,0,0]},{parts:"Stammefôring",start:PISTONAT,along:[.05,0,0]},{parts:"Hylse",start:PISTONAT,along:[.057,0,0]},{parts:"Hovedfjær",start:add(PISTONAT,[.024,0,0]),along:[.038,0,0]}],
    green:["O-ring stempel","O-ring fôring"],red:["Knivegg"],cut:[],cam:{az:20,el:22,box:[[-.07,-.1,-.02],[.09,-.05,.03]]},tag:[greased("Fett på O-ringene","O-ring stempel"),{part:"Knivegg",text:"Ikke rør"}]});
  out.M5=made;
}
/* M6: the piston in, over the tool that is held in the body. */
{
  const lying=["plugs","hp","filter","din","endcap","seat","cap"];
  const made=still({gone:lying,have:[...PARTS,"Styreverktøy"],red:["Knivegg"],cam:{...SIDE,box:[[-.1,-.035,-.01],[.11,.035,.01]]},
    tag:[{part:"Styreverktøy",text:"Hold verktøyet på plass",pos:[.066,.0075,.004]},{part:"Knivegg",text:"Over pinnen, rører ikke"}]});
  made.in=move([...PISTON,"Hovedfjær"],"put",[-.075,0,0],[.1,.9]);made.hold=3.2;
  out.M6=made;
}
const BEFORESEAT=["plugs","hp","filter","din","endcap","seat"];
/* M7 and M8: cap and swivel on, then tightened, the tool still in. */
const capScene=(items,options)=>{
  const made=scene({...spec,parts:[...PARTS,"Styreverktøy"]},{place:laid([...BEFORESEAT,...items[0].parts?["cap"]:[]]),way:-1,items,cam:{az:-18,el:14},
    tools:[HANDLE],...options});
  made.cut=CUTS.filter(name=>made.have.includes(name)&&!made.place[name]&&!made.in.some(item=>item.part===name));
  return made;
};
out.M7=say(capScene([{turn:capTurn(3,[]),parts:CAP,along:[-.035,0,0]}],{red:["Knivegg"],tag:[{part:"Styreverktøy",text:"Verktøyet står i ennå"}]}),"Skrus på med klokka");
out.M8=say(capScene([{turn:capTurn(.125)}],{tag:[{part:"Hus",text:"Moment er ikke oppgitt"}]}),"Trekk til med klokka");
/* M9: the tool out, the seat, its spring and the spacer in. */
{
  const seatParts=["Høytrykkssete","O-ring HP-sete","Setefjær","Avstandsskive"],lying=["plugs","hp","filter","din","endcap"];
  const made=scene({...spec,parts:[...PARTS,"Styreverktøy"]},{place:{...laid(lying),...Object.fromEntries(["Seteholder","Justeringsskrue",...seatParts].map(name=>[name,MAT[name]]))},
    off:{"Styreverktøy":[.05,-.06,0]},way:-1,items:[{parts:"Setefjær",along:[.04,0,0]},{parts:["Høytrykkssete","O-ring HP-sete"],along:[.045,0,0]},{parts:"Avstandsskive",along:[.035,0,0]}],
    green:["O-ring HP-sete"],red:["Knivegg","Flate seteboring"],tools:[HANDLE],cam:{az:6,el:12,box:[[-.01,-.05,-.01],[.1,.03,.01]]},tag:[greased("Fett på HP-O-ringen","O-ring HP-sete")]});
  made.cut=CUTS.filter(name=>made.have.includes(name)&&!made.place[name]);
  made.in.push(...move("Styreverktøy","take",[.065,0,0],[0,.14]));
  out.M9=made;
}
/* M10: the screw into the retainer, anticlockwise. */
{
  const lying=["plugs","hp","filter","din","endcap"],off=offs(["Seteholder","Justeringsskrue"],SCREWAT);
  const made=scene({...spec,parts:PARTS},{place:{...laid(lying),"Justeringsskrue":SCREWOUT},off,way:-1,
    items:[{turn:screwTurn(-3,SCREWAT),parts:"Justeringsskrue",start:SCREWAT,along:[-.028,0,0]}],
    cut:["Seteholder"],cam:{az:8,el:14,box:[[.02,-.085,-.02],[.105,-.04,.02]]}});
  out.M10=say(made,"Mot klokka: strammes");
}
out.M11=say(scene({...spec,parts:PARTS},{place:{...laid(["plugs","hp","filter","din","endcap"]),"Seteholder":MAT["Seteholder"],"Justeringsskrue":MAT["Justeringsskrue"]},way:-1,
  items:[{turn:retainerTurn(3),parts:["Seteholder","Justeringsskrue"],along:[.05,0,0]}],cut:cutOf(["plugs","hp","filter","din","endcap"]),tools:[HANDLE],cam:{az:24,el:16},
  tag:[{part:"Seteholder",text:"15 Nm (manualen 2003)"}]}),"Strammes med klokka");
out.M12=say(scene({...spec,parts:PARTS},{place:laid(["plugs","hp","filter","din","endcap"]),way:-1,items:[{parts:"O-ring hus",along:[0,-.012,.04]},{parts:"Sal",along:[0,-.02,.03]},
  G.din[0]],green:["O-ring hus"],cut:cutOf(["plugs","hp","filter","endcap"]),tools:[HANDLE],cam:{az:20,el:14},
  tag:[greased("Fett på O-ringen","O-ring hus"),{part:"DIN-kobling",text:"30 Nm (manualen 2003)"}]}),"Strammes nedenfra");
out.M13=say(scene({...spec,parts:PARTS},{place:laid(["plugs","hp","filter","endcap"]),way:-1,items:[...G.filter].reverse(),green:["O-ring DIN"],cut:cutOf(["plugs","hp","endcap"]),tools:[HANDLE],cam:{az:20,el:14},
  tag:[{part:"Filter",text:"Nytt filter"},{part:"Filterholder",text:"4 Nm (manualen 2003)"}]}),"Strammes nedenfra");
out.M14=gaugeOn([{part:"Manometer skive",text:"Les av"}]);
out.M15=still({place:{...noPlug,"Endedeksel":MAT["Endedeksel"]},tools:[...gauge,tool("Unbrako",[.0535,0,0],right,{roll:180})],cut:["Seteholder","Justeringsskrue","Hus"],
  cam:{az:28,el:12,box:[[-.11,-.07,-.03],[.11,.15,.04]]},tag:[{part:"Justeringsskrue",text:"Steng og tøm før du vrir",pos:[.066,0,0]}]});
{
  const made=scene({...spec,parts:PARTS},{place:laid(["endcap","plugs"]),way:-1,items:[{parts:"Endedeksel",along:[.035,0,0]},{parts:["Plugger","Plugg topp","O-ring plugger"],along:[0,.035,0]}],
    green:["O-ring plugger"],cut:false,cam:{az:24,el:18},tag:[{part:"Endedeksel",text:"Dekselet på igjen"}]});
  out.M16=made;
}
Object.assign(out,{
  F1:gaugeOn([{part:"Manometer skive",text:"Nålen står stille"}]),
  F2:{...out.B4,tag:[{part:"b",text:"Se ved alle skjøter",pos:[-.047,.04,0]}],fx:undefined},
  F4:gaugeOn([{part:"Manometer skive",text:"Mål igjen neste dag"}]),
  F5:whole({az:28,el:16,box:[[-.08,-.075,-.03],[.08,.05,.04]]}),
  F6:whole({az:-28,el:20,box:[[-.08,-.075,-.03],[.08,.05,.04]]})
});

/* ---------- washing: the same baths, with parts of this stage in them ---------- */
const WASH={"Krone":"Seteholder","Kronebolt":"Svivelholder","Membranklemme":"Kappe","Endekappe":"Svivel","Membran":"Høytrykkssete","Miljømembran":"Endedeksel",
  "O-ring bolt":"O-ring stempel","O-ring endekappe":"O-ring hus"};
/* Half the height of each part it takes the place of, so that the new one rests on the same floor. */
const WAS={"Krone":.031,"Kronebolt":.0115,"Membranklemme":.0243,"Endekappe":.0285,"Membran":.022,"Miljømembran":.0225,"O-ring bolt":.0157,"O-ring endekappe":.0235,"Hus":.0258};
const renamed=value=>{
  if(typeof value==="string")return value.startsWith("dykking-service-forstetrinn")?GLB+value.slice(27):WASH[value]||value;
  if(Array.isArray(value))return value.map(renamed);
  if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([key,item])=>[WASH[key]||key,renamed(item)]));
  return value;
};
for(const id of ["E1","E2","E3","E4","E6","E7","E8","E9","E10","E12","E13","E15","E16"]){
  const made=renamed(SCENES[id]);
  for(const [name,was] of Object.entries(WAS)){
    const now=WASH[name]||name,at=SCENES[id].place?.[name];
    const height=name==="Hus"?.0538:SIZE[now]?.[1];
    if(at&&height)made.place[now]=[at[0],at[1]-was+height/2,at[2]];
  }
  // The guide gives no cleaning time, so the tank shows none.
  if(id==="E3"||id==="E7"){made.have=made.have.filter(name=>name!=="UL tall");if(id==="E3")made.tag=[{part:"UL skjerm",text:"Tid fra databladet"}]}
  out[id]=made;
}
out.E5=still({keep:RED,red:["Knivegg","Flate seteboring"],cam:{az:0,el:6,box:[[.0,-.04,-.01],[.056,.02,.01]]},tag:[{part:"Høytrykkssete",text:"Her varmes oksygenet opp"}]});

/* Without motion, show the pick at work, not the empty body. */
out.C9.calm=.3;
/* The section is cut at the axis, so a part that goes to or from the mat is shown whole; cut, it would vanish. */
for(const made of Object.values(out))if(made.cut&&made.place)made.cut=made.cut.filter(name=>!made.place[name]);
/* These parts are small: the camera may come much closer than it does for the other stages. */
for(const made of Object.values(out))if(made.cam&&!made.layout)made.cam={...made.cam,min:made.cam.min??.17};
export const MK25_SCENES=out;
