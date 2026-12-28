// The 3D of the service guide, one scene for each step of the text. One thing moves at a time: the tool
// comes onto the part, turns it (anticlockwise loosens, seen from the end the tool is at), and the part is
// drawn out along its axis and laid on the mat. Putting together runs the same moves backwards.
// Positions are metres in the coordinates of the service models.
const FIRST="dykking-service-forstetrinn",SECOND="dykking-service-andretrinn";
export const KIT="+dykking-service-verktoy+dykking-service-smaadeler";
export const MODEL={forste:FIRST+KIT,andre:SECOND+KIT,vaskDeler:FIRST+"+dykking-service-vask"+KIT};

export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const names=list=>[...new Set(list)];
export const up=[0,1,0],down=[0,-1,0],left=[-1,0,0],right=[1,0,0],front=[0,0,1];
export const MANOMETER=["Manometer kobling","Manometer slange","Manometer hus","Manometer skive","Manometer streker","Manometer nål"];
export const tool=(parts,at,axis,extra={})=>({parts:[parts].flat(),at,axis,...extra});
/** A threaded part: the tool that turns it, where the arrow goes, how many turns are shown. */
export const thread=(part,out,at,{radius=.03,turns=2,tools=[]}={})=>({part,out,at,radius,turns,tools});

/** Puts the items in a row in time. `way` 1 takes apart, -1 puts together (items are then in mounting order).
 *  An item is {parts, along, turn?, start?, then?} or {turn} alone. */
function timeline(items,way){
  const TURN=1.5,MOVE=1.5,BACK=1,gaps=way>0?items.filter((item,i)=>i&&item.turn&&items[i-1].parts).length:0;
  const total=items.reduce((sum,item)=>sum+(item.turn?TURN:0)+(item.parts?MOVE:0),0)+gaps*BACK||2.6;
  const out={in:[],spin:[],arrow:[],tools:[],words:null,hold:total,calm:1,keys:[]};
  const moved=[];let turned=false;
  /* A point on the camera's way: close (the regulator and the tool) or wide (also where the parts lie). */
  const key=(u,wide,item,tools=[])=>out.keys.push({u,wide,big:item.turn?.radius>.045,moved:[...moved],now:[item.parts||item.turn.part].flat(),start:item.start,tools});
  let now=0;
  const span=length=>{const from=now/total;now+=length;return [from,Math.min(1,now/total)]};
  items.forEach((item,index)=>{
    const move=()=>{
      if(!item.parts)return;
      const at=span(MOVE);
      for(const part of [item.parts].flat())out.in.push({part,[way>0?"take":"put"]:item.along,start:item.start,at});
      if(way>0){
        if(!item.turn)key(at[0],turned,item);
        moved.push(...[item.parts].flat());key(at[1],true,item);turned=true;
      }else{
        key(at[0],true,item);moved.push(...[item.parts].flat());key(at[1],false,item);
      }
    };
    const turn=()=>{
      const t=item.turn;
      if(!t)return;
      if(way>0&&turned){now+=BACK;turned=false}
      const at=span(TURN),dir=way*Math.sign(t.turns); // 1 is anticlockwise, seen from the tool
      key(at[0],false,item,t.tools);key(at[1],false,item,t.tools);
      out.arrow.push({around:t.part,axis:t.out,dir,at:t.at,radius:t.radius,show:at});
      out.spin.push({part:t.part,axis:t.out,turns:way*t.turns,at});
      for(const one of t.tools)out.tools.push({...one,turns:one.still?0:dir*Math.min(.16,Math.abs(t.turns)),during:at,show:way>0?at:[at[0],1]});
      // The still picture for reduced motion shows the tool on the part, halfway through the turn.
      if(!out.words){out.words={part:t.part,pos:t.at,arrow:true,text:dir>0?"Løsner mot klokka":way>0?"Først med klokka, så løsner pinnen":"Strammes med klokka"};out.calm=way>0?(at[0]+at[1])/2:1}
    };
    if(way>0){turn();move()}else{move();turn()}
  });
  return out;
}

/** One scene: the parts that are mounted or lie on the mat, with what the step does to them. */
export function scene({model,parts,cuts,bench,box},{place={},off={},items=[],way=1,tools=[],cut=true,red=[],green=[],glow=[],tag=[],cam={},keep=[],extra={},without=[]}={}){
  const line=timeline(items,way),moving=line.in.map(item=>item.part);
  const have=names([...parts,...Object.keys(bench),...red,...keep]).filter(name=>!without.includes(name));
  /* What the camera frames. Parts that lie together (the valve tube on the mat) are looked at together. */
  const still=["Matte","Skrustikke","Skrustikke skrue","Klosse","Balje","Balje vann"];
  const laid={...bench,...place},groupOf=name=>off[name]||[0,0,0];
  const held=tools.filter(t=>!t.parts.includes("Arbeidshåndtak")&&!t.parts.includes("Avbiter"));
  const bodyOf=(group,gone)=>have.filter(name=>!still.includes(name)&&!laid[name]&&!gone.includes(name)&&groupOf(name).join()===group.join()&&!extraParts.includes(name));
  const extraParts=Object.keys(off).filter(name=>name.startsWith("HPsete"));
  let keys=line.keys.map(k=>{
    const group=k.start||groupOf(k.now[0]),coming=k.now.filter(name=>!k.moved.includes(name));
    // Parts that are still on their way, or waiting on the mat to go on, are not yet on the regulator.
    const home=names([...bodyOf(group,k.moved),...(way>0?coming:k.moved.filter(name=>k.now.includes(name)))]).filter(name=>!still.includes(name));
    return {u:k.u,home,at:group,big:k.big,laid:k.wide?names([...k.moved,...k.now]):[],tools:[...k.wide?[]:k.tools,...held],extra:extraParts,pad:k.wide?1.06:k.big?1.32:1.14};
  });
  const subject=keys.length?names(keys.flatMap(k=>k.home)):bodyOf([0,0,0],[]);
  if(!keys.length&&!cam.box&&!extra.layout)keys=[{u:0,home:subject,at:[0,0,0],tools:held}];
  const section=cut===true?cuts.filter(name=>!place[name]&&!off[name]&&!moving.includes(name)):cut||[];
  return {model,have,keys,subject,place:{...bench,...place},off,in:line.in,spin:line.spin,arrow:line.arrow,tools:[...line.tools,...tools],cut:section,red,green,glow,
    tag:[...line.words?[line.words]:[],...tag],cam:{az:0,el:24,pad:.96,box,...cam},hold:line.hold,calm:line.calm,studio:true,...extra};
}

/* ================= first stage ================= */
export const PARTS1=["Hus","Plugger","O-ring plugger","Endekappe","O-ring endekappe","Miljømembran","Overføringsstykke","Justeringsskrue","Hovedfjær","Fjærholder",
  "Membranklemme","Membran","Løftepinne","Høytrykkssete","Ventil","O-ring ventil","Ventilfjær","Krone","Trykkskive","O-ring bolt","Kronebolt","Filter","DIN-kobling","DIN-ratt","O-ring DIN"];
const CUT1=["Hus","Krone","Membranklemme","Endekappe","Kronebolt","DIN-kobling","DIN-ratt"];
/* Where each part lies: in the order they come out (AP5824), from the left in the back row and on in the front row. */
const MAT1={"Plugger":[-.142,-0.076,.062],"O-ring plugger":[-.12,-0.090,.062],"Kronebolt":[-.09,-0.110,.062],"O-ring bolt":[-.066,-0.106,.062],"Ventilfjær":[-.048,-0.117,.062],
  "Høytrykkssete":[-.031,-0.117,.062],"Ventil":[-.017,-0.117,.062],"O-ring ventil":[0,-0.117,.062],"Krone":[.028,-0.093,.062],"Trykkskive":[.058,-0.110,.062],
  "Endekappe":[.085,-0.094,.062],"O-ring endekappe":[.11,-0.096,.062],"Miljømembran":[.128,-0.096,.062],"Overføringsstykke":[.147,-0.110,.062],
  "Justeringsskrue":[-.14,-0.107,.128],"Hovedfjær":[-.118,-0.110,.128],"Fjærholder":[-.096,-0.108,.128],"Membranklemme":[-.062,-0.098,.128],"Membran":[-.026,-0.100,.128],"Løftepinne":[0,-0.116,.128],
  "DIN-kobling":[.05,-0.092,.128],"DIN-ratt":[.05,-0.107,.128],"O-ring DIN":[.084,-0.092,.128],"Filter":[.11,-0.115,.128]};
const BENCH={"Matte":[.005,-.127,.02]};
const BOX1=[[-.15,-.118,0],[.155,.042,.14]];
const VISE=["Skrustikke","Skrustikke skrue"];
const FIRSTSTAGE={model:MODEL.forste,parts:[...PARTS1,...VISE],cuts:CUT1,bench:BENCH,box:BOX1};
const HANDLE=tool("Arbeidshåndtak",[.021,-.011,-.031],[0,-.35,-.94]);

/* What comes out, in order. Each group is one step of the text. */
const G1={
  plugs:[{turn:thread("Plugger",up,[.021,.05,0],{radius:.03,turns:3})},{parts:["Plugger","O-ring plugger"],along:[0,.045,0]}],
  cap:[{turn:thread("Endekappe",left,[-.05,0,0],{radius:.042,tools:[tool("C-nøkkel",[-.048,0,0],left)]}),parts:["Endekappe","O-ring endekappe"],along:[-.045,0,0]},
    {parts:"Miljømembran",along:[-.035,0,0]},{parts:"Overføringsstykke",along:[-.028,0,0]}],
  spring:[{turn:thread("Justeringsskrue",left,[-.04,0,0],{radius:.027,tools:[tool("Unbrako",[-.035,0,0],left)]}),parts:"Justeringsskrue",along:[-.045,0,0]},
    {parts:"Hovedfjær",along:[-.04,.035,0]},{parts:"Fjærholder",along:[-.035,.05,0]},
    {turn:thread("Membranklemme",left,[-.014,0,0],{radius:.036,tools:[tool("C-nøkkel liten",[-.016,0,0],left,{roll:70})]}),parts:"Membranklemme",along:[-.05,0,0]}],
  membrane:[{parts:"Membran",along:[-.05,0,0]},{parts:"Løftepinne",along:[-.05,.025,0]}],
  bolt:[{turn:thread("Kronebolt",right,[.062,0,0],{radius:.028,turns:3,tools:[tool("Unbrako stor",[.055,0,0],right,{roll:180})]}),parts:["Kronebolt","O-ring bolt"],along:[.05,0,0]},
    {parts:"Ventilfjær",along:[.05,.022,0]},{parts:["Ventil","Høytrykkssete","O-ring ventil"],along:[.058,.036,0]}],
  turret:[{parts:"Krone",along:[.05,0,0]},{parts:"Trykkskive",along:[.062,.016,0]}],
  din:[{turn:thread("DIN-kobling",down,[.018,-.07,0],{radius:.034,tools:[tool("Unbrako stor",[.018,-.061,0],down)]}),parts:["DIN-kobling","DIN-ratt","O-ring DIN"],along:[0,-.04,0]},
    {parts:"Filter",along:[0,-.055,.022]}]
};
const ORDER1=["plugs","bolt","turret","cap","spring","membrane","din"];
const laid1=keys=>Object.fromEntries(keys.flatMap(key=>G1[key].flatMap(item=>[item.parts||[]].flat())).map(name=>[name,MAT1[name]]));
/** `gone` groups already lie on the mat, `doing` moves now. */
const held=(tools=[])=>tools.includes(HANDLE)?tools:[...tools,HANDLE];
const first=({gone=[],doing=[],tools,...options}={})=>scene(FIRSTSTAGE,{place:laid1([...gone,...doing]),items:doing.flatMap(key=>G1[key]),tools:held(tools),...options});
/** Putting together: `left` groups still lie on the mat, `doing` goes back on, in reverse order. */
const back=(left,doing,{tools,...options}={})=>scene(FIRSTSTAGE,{place:laid1([...left,...doing]),items:doing.flatMap(key=>[...G1[key]].reverse()),way:-1,tools:held(tools),...options});
const gone=key=>ORDER1.slice(0,ORDER1.indexOf(key));
const seats=y=>Object.fromEntries(["nytt","merke","slitt","spor","hakk"].map(name=>[`HPsete ${name}`,[0,y,0]]));
const gaugeOn=(tag,cam={})=>({cut:false,tools:[tool(MANOMETER,[.021,.04,0],up)],cam:{el:10,box:[[-.11,-.07,-.02],[.11,.16,.05]],...cam},tag});
/* A clear bowl stands round the regulator, the water over all of it. */
const inWater={model:MODEL.vaskDeler};
const CLOSE=[[-.09,-.09,-.03],[.09,.06,.05]];

const greased=(text,part)=>({part,text,kind:"fett"});
const dry=(text,part)=>({part,text,kind:"torr"});
const BELOW={"Løsner mot klokka":"Mot klokka, sett nedenfra","Strammes med klokka":"Med klokka, sett nedenfra"};
/* The DIN end is turned from underneath, so its direction is said as seen from there. */
const fromBelow=made=>{made.tag[0]={...made.tag[0],text:BELOW[made.tag[0].text]};return made};

export const SCENES={
  A1:first({cut:CUT1,cam:{az:24,el:18,box:[[-.075,-.075,-.05],[.075,.05,.05]]}}),
  A2:first({cut:false,cam:{az:-24,el:14,box:CLOSE}}),
  A3:first({gone:ORDER1,cut:false,cam:{el:52,box:BOX1}}),
  A4:{model:MODEL.forste,have:[],studio:true,layout:[
    {name:"Arbeidshåndtak",parts:["Arbeidshåndtak"]},{name:"C-nøkkel",parts:["C-nøkkel"],yaw:90},{name:"Unbrako 5 og 6 mm",short:"Unbrako",parts:["Unbrako","Unbrako stor"]},
    {name:"Fastnøkler",parts:["Fastnøkkel","Nøkkel liten"],yaw:90},{name:"XTX-verktøy",parts:["XTX-verktøy"],yaw:90},{name:"Seteverktøy",parts:["Seteverktøy"]},
    {name:"O-ringverktøy av plast",short:"O-ringverktøy",parts:["Pirke"]},{name:"Trepinne",parts:["Trepinne"]},{name:"Avbiter",parts:["Avbiter"]},
    {name:"Manometer",parts:MANOMETER}],cam:{az:0,el:6,pad:1.05}},
  A5:first({gone:["plugs"],...gaugeOn([{part:"mp",text:"MP-port",pos:[.021,.04,0]}],{el:14})}),
  A6:first({cam:{az:-18,el:20,box:[[-.07,-.06,-.02],[.07,.05,.05]]},red:["Flate kant i huset"],tag:[{part:"Flate kant i huset",text:"Se med lupe"}]}),
  A7:first(gaugeOn([{part:"Manometer skive",text:"Null"}])),
  B1:first(gaugeOn([{part:"Manometer skive",text:"Les av"}])),
  B2:first(gaugeOn([{part:"Manometer skive",text:"Følg nålen"}],{el:6,box:[[-.11,0,-.02],[.09,.15,.03]]})),
  B4:scene({...FIRSTSTAGE,parts:PARTS1,model:MODEL.vaskDeler,bench:{}},{cut:false,keep:["Balje","Balje vann"],cam:{el:12,box:[[-.11,-.124,-.02],[.11,.095,.05]],pad:1.02},
    tag:[{part:"b",text:"Jevne bobler er lekkasje",pos:[.026,.064,0]}],extra:{fx:{type:"bobler",pos:[.021,.038,0],length:.03,spread:.006,size:.3,n:30}}}),

  C1:first({doing:["plugs"],cam:{el:28}}),
  C2:first({gone:gone("bolt"),doing:["bolt"],red:["Flate o-ringspor"],keep:Object.keys(seats(0)),off:seats(.375),
    tag:[{part:"n",text:"Nytt",pos:[-.032,.094,.006]},{part:"s",text:"Slitt: spor og hakk",pos:[.042,.094,.006]}],cam:{az:16,el:16,box:[[-.15,-.07,0],[.155,.09,.14]]}}),
  C3:first({gone:gone("turret"),doing:["turret"],red:["Flate kant i huset"],cam:{az:36},tag:[{part:"Flate kant i huset",text:"Ikke rør"}]}),
  C4:first({gone:gone("cap"),doing:["cap"],cam:{az:-34}}),
  C5:first({gone:gone("spring"),doing:["spring"],cam:{az:-34},tag:[{part:"Fjærholder",text:"Flat side mot membranen"}]}),
  C6:first({gone:gone("membrane"),doing:["membrane"],tools:[tool("Pirke",[-.005,.019,0],[-.75,.66,0])],red:["Flate membrankant"],cam:{az:-42,el:18},tag:[{part:"Flate membrankant",text:"Ikke ripe"}]}),
  C7:fromBelow(first({gone:gone("din"),doing:["din"],cam:{az:26,el:17},tag:[{part:"Filter",text:"Se på fargen på filteret"}]})),

  C8:fromBelow(back(["cap","spring","membrane","bolt","turret"],["din"],{green:["O-ring DIN"],cam:{az:26,el:17},
    tag:[greased("Fett på O-ringene","O-ring DIN"),dry("Ikke fett på filteret","Filter")]})),
  C9:back(["bolt","turret"],["membrane","spring"],{red:["Flate membrankant"],cam:{az:-34},tag:[dry("Ikke fett på membranen","Membran")]}),
  C10:back(["cap"],["turret","bolt"],{green:["O-ring bolt","O-ring ventil"],cam:{az:30},tag:[greased("Fett på O-ringene","O-ring bolt"),dry("Ikke fett på setet","Ventil")]}),
  C11:scene(FIRSTSTAGE,{place:laid1(["cap"]),way:-1,items:[{turn:thread("Justeringsskrue",left,[-.04,0,0],{radius:.027,turns:.125,tools:[tool("Unbrako",[-.035,0,0],left)]})}],
    tools:[tool(MANOMETER,[.021,.04,0],up),HANDLE],cam:{az:-30,box:[[-.13,-.08,-.02],[.09,.16,.05]]},tag:[{part:"Manometer skive",text:"Med klokka: trykket opp"}]}),
  C12:back([],["cap"],{tools:[tool(MANOMETER,[.021,.04,0],up)],green:["O-ring endekappe"],cam:{az:-30,box:[[-.15,-.1,-.02],[.1,.16,.14]]},
    tag:[greased("Fett på O-ringen","O-ring endekappe"),dry("Ikke fett på membranen","Miljømembran")]}),
  C13:back([],["plugs"],{green:["O-ring plugger"],cam:{el:28},tag:[greased("Fett på O-ringene","O-ring plugger")]}),

  F1:first(gaugeOn([{part:"Manometer skive",text:"Nålen står stille"}],{el:8})),
  F5:first({cut:false,cam:{az:28,el:16,box:CLOSE}}),
  F6:first({cut:false,cam:{az:-28,el:20,box:CLOSE}})
};
/* Every part on the mat, the ones that are replaced lit red. */
SCENES.Deler=scene({...FIRSTSTAGE,parts:PARTS1},{place:{...laid1(ORDER1),"Hus":[.01,-.097,0]},cut:false,red:["O-ring endekappe","Miljømembran","Membran","Høytrykkssete","Ventil","O-ring ventil","O-ring bolt","O-ring plugger","Filter","O-ring DIN"],
  cam:{el:58,box:[[-.155,-.127,-.02],[.165,-.08,.15]],pad:1.02},tag:[{part:"Membran",text:"Rødt: byttes hver service"},{part:"Hus",text:"Huset og metallet beholdes"}]});
SCENES.F2={...SCENES.B4,tag:[{part:"Krone",text:"Se på krone og endekappe"}],glow:["Krone","Endekappe"],fx:undefined};
SCENES.F4={...SCENES.F1,tag:[{part:"Manometer skive",text:"Mål igjen neste dag"}]};

/* ================= second stage ================= */
export const PARTS2=["Hus","Strips","Munnstykke","Eksosdeksel","Eksosventil","Slangemutter","Andretrinnslange","O-ring slange","Frontdeksel","Dusjknapp","Membran",
  "Varmeveksler","Blindstykke","Venturispak","Ventilrør","O-ring ventilrør","Krage","Arm","Justerratt","O-ring ratt","Fjærjustering","Fjærpinne","Ventil","Fjær","Motvektssylinder","Lavtrykkssete","Krone"];
const CUT2=["Hus","Ventilrør","Varmeveksler","Frontdeksel","Justerratt","Blindstykke","Motvektssylinder"];
/* Everything that slides in and out of the housing as one, and how far from mounted it lies on the mat. */
const TUBE=["Ventilrør","O-ring ventilrør","Krage","Arm","Justerratt","O-ring ratt","Fjærjustering","Fjærpinne","Ventil","Fjær","Motvektssylinder","Lavtrykkssete","Krone"];
const OUT=[-.035,-.083,.135];
const MAT2={"Strips":[-.155,-0.092,.055],"Munnstykke":[-.11,-0.082,.06],"Eksosdeksel":[-.005,-0.085,.052],"Frontdeksel":[.11,-0.092,.06],"Dusjknapp":[.172,-0.094,.055],
  "Membran":[.165,-0.097,.14],"Varmeveksler":[.1,-0.082,.135],"Slangemutter":[-.155,-0.087,.135],"Andretrinnslange":[-.15,-0.077,.0],"O-ring slange":[-.115,-0.088,.135],
  "Blindstykke":[.075,-0.090,.19],"Venturispak":[.105,-0.085,.19]};
/* The small things that come out of the tube, in the front row. */
const LOOSE={"Krone":[-.082,-0.092,.19],"Lavtrykkssete":[-.056,-0.094,.19],"Ventil":[-.03,-0.093,.19],"Fjær":[0,-0.095,.19],"Motvektssylinder":[.025,-0.092,.19],
  "Fjærjustering":[.048,-0.094,.19],"Fjærpinne":[.135,-0.099,.19],"Justerratt":[.14,-0.084,.135],"O-ring ratt":[.165,-0.092,.19]};
const SECONDSTAGE={model:MODEL.andre,parts:[...PARTS2,"Klosse"],cuts:CUT2,bench:{"Matte":[.005,-.105,.12]},box:[[-.17,-.1,-.02],[.19,.05,.21]]};
/* The mounted second stage is looked at closer than the mat. */
const NEAR=[[-.14,-.08,-.07],[.09,.06,.05]];
const lay=list=>Object.fromEntries(list.map(name=>[name,LOOSE[name]||MAT2[name]]));
const inBundle=list=>Object.fromEntries(list.map(name=>[name,OUT]));
const MOUTH=["Strips","Munnstykke","Eksosdeksel"],HOSE=["Slangemutter","Andretrinnslange","O-ring slange"],FACE=["Frontdeksel","Dusjknapp","Membran"];
const BEFORETUBE=[...MOUTH,...HOSE,...FACE],SIDE=["Varmeveksler","Blindstykke","Venturispak"],AFTERTUBE=[...BEFORETUBE,...SIDE];
const KNOB=["Justerratt","O-ring ratt","Fjærjustering","Fjærpinne"],INNER=["Ventil","Fjær","Motvektssylinder","Lavtrykkssete"];
/** `laid` lies on the mat; `apart` has been taken out of the bundle; with `open` the bundle is on the mat too. */
const second=({laid=[],apart=[],open=false}={},{items=[],off={},...options}={})=>{
  const moving=items.flatMap(item=>[item.parts||[]].flat());
  const bundle=open?TUBE.filter(name=>!apart.includes(name)&&!moving.includes(name)):[];
  // With the exhaust cover off, the block comes up to the housing itself.
  const lifted=laid.includes("Eksosdeksel")?{"Klosse":[0,.021,0]}:{};
  return scene(SECONDSTAGE,{place:lay([...laid,...apart,...moving]),off:{...inBundle(bundle),...lifted,...off},items,...options});
};
const at=(x,y=0,z=0)=>add([x,y,z],OUT);
const nutTurn=thread("Slangemutter",left,[-.095,0,0],{radius:.03,tools:[tool("Fastnøkkel",[-.0725,0,0],left),tool("Fastnøkkel stor",[-.062,0,0],left,{roll:55,still:true})]});
const coverTurn=thread("Frontdeksel",front,[0,0,.045],{radius:.062,turns:1,tools:[tool("XTX-verktøy",[0,0,.033],front)]});
const exchangerTurn=thread("Varmeveksler",left,[-.078,0,0],{radius:.032,tools:[tool("Fastnøkkel stor",[-.062,0,0],left)]});
const inner=along=>INNER.map((part,i)=>({parts:part,start:OUT,along:along||[.07-i*.004,.02,0]}));
const knobItems=[{turn:thread("Justerratt",right,at(.085),{radius:.028,turns:1}),parts:["Justerratt","O-ring ratt"],start:OUT,along:[.045,0,0]},{parts:"Fjærjustering",start:OUT,along:[.035,.02,0]}];
/** The whole tube with what is inside it slides out on the side of the knob and is laid down, or back in. */
const slide=(made,key,parts,when)=>{
  made.in.push(...parts.map(part=>({part,[key]:[.085,0,0],at:when})));
  for(const part of parts){delete made.place[part];made.off[part]=OUT}
  return made;
};

Object.assign(SCENES,{
  B3:second({},{cut:false,cam:{az:152,el:16,box:NEAR},tag:[{part:"Munnstykke",text:"Måleren kobles her"}]}),
  D1:second({},{items:[{parts:"Strips",along:[0,0,-.05]},{parts:"Munnstykke",along:[0,0,-.06]},{parts:"Eksosdeksel",along:[0,-.04,0]}],
    tools:[tool("Avbiter",[.022,0,-.026],right,{roll:-60,show:[0,.3]})],cam:{az:30,el:20},tag:[{part:"Strips",text:"Klipp her"}]}),
  D2:second({laid:MOUTH},{items:[{turn:nutTurn,parts:HOSE,along:[-.05,0,0]}],cam:{az:-38,el:20},tag:[{part:"Varmeveksler",text:"Hold imot her"}]}),
  D3:second({laid:[...MOUTH,...HOSE]},{items:[{turn:coverTurn,parts:"Frontdeksel",along:[0,0,.07]},{parts:"Dusjknapp",along:[0,0,.1]},{parts:"Membran",along:[0,0,.05]}],cam:{az:8,el:20}}),
  D4:slide(second({laid:BEFORETUBE},{items:[{turn:exchangerTurn,parts:"Varmeveksler",along:[-.04,0,0]},{parts:"Blindstykke",along:[-.03,.03,0]},{parts:"Venturispak",along:[.03,.02,0]}],
    cut:["Hus"],tag:[{part:"Arm",text:"Hold armen inn"}],cam:{az:-24,el:30},extra:{hold:5.5}}),"take",TUBE,[.66,1]),
  D5:second({laid:AFTERTUBE,open:true},{items:[{turn:thread("Justerratt",right,at(.085),{radius:.028,turns:-1,tools:[tool("Unbrako",at(.056),right,{roll:180})]})},
      {parts:"Fjærpinne",start:OUT,along:[0,.035,0]},...knobItems],cam:{az:30,el:28,box:[[-.12,-.17,.08],[.15,-.1,.2]]},tag:[{part:"Fjærpinne",text:"Pinnen er liten"}]}),
  D6:second({laid:AFTERTUBE,apart:KNOB,open:true},{items:inner(),tools:[tool("Trepinne",at(-.053),left,{pull:[.035,0,0],during:[0,.25],show:[0,.3]})],
    red:["Flate inni ventilrøret"],off:inBundle(["Flate inni ventilrøret"]),cam:{az:20,el:26},tag:[{part:"Lavtrykkssete",text:"Se dybden på sporet"},{part:"Flate inni ventilrøret",text:"Ikke ripe"}]}),
  D7:second({laid:AFTERTUBE,apart:[...KNOB,...INNER],open:true},{items:[{turn:thread("Krone",left,at(-.075),{radius:.022,turns:6,tools:[tool("Seteverktøy",at(-.052),left)]}),parts:"Krone",start:OUT,along:[-.045,0,0]}],
    red:["Flate kronekant"],off:inBundle(["Flate kronekant"]),cam:{az:-28,el:30},tag:[{part:"Krone",text:"Ikke rør kanten"}]}),
  D8:(()=>{
    const made=second({laid:AFTERTUBE,apart:[...KNOB,...INNER,"Krone"],open:true},{glow:["Arm","Eksosventil"],cam:{az:-10,el:22},
      tag:[{part:"Arm",text:"Bena parallelle",show:[0,.5]},{part:"Eksosventil",text:"Brett kanten og se",show:[.5,1]}],extra:{hold:7,calm:.2}});
    const arm={home:["Arm","Ventilrør"],at:OUT},valve={home:["Hus","Eksosventil"],at:[0,0,0]};
    made.keys=[{u:0,...arm},{u:.45,...arm},{u:.62,...valve},{u:1,...valve}];
    return made;
  })(),

  D9:second({laid:[...HOSE,...FACE,...SIDE,"Strips","Munnstykke"],apart:[...KNOB,...INNER,"Krone"],open:true},{way:-1,items:[{parts:"Eksosdeksel",along:[0,-.04,0]}],
    cam:{az:24,el:8,box:[[-.085,-.09,-.05],[.075,.055,.06]]},tag:[{part:"Eksosventil",text:"Ikke fett",kind:"torr"}]}),
  D10:second({laid:[...HOSE,...FACE,...SIDE,"Strips","Munnstykke"],apart:["Krone",...KNOB],open:true},{way:-1,items:inner().reverse(),cam:{az:18,el:28,box:[[-.13,-.17,.09],[.07,-.11,.2]]},glow:["Krage"],
    tag:[{part:"Krage",text:"Pilen mot armen"},{part:"Arm",text:"Arm opp, føtter ned"}]}),
  D11:second({laid:[...HOSE,...FACE,...SIDE,"Strips","Munnstykke"],apart:["Krone"],open:true},{way:-1,items:[{parts:"Fjærjustering",start:OUT,along:[.035,.02,0]},
      {parts:["Justerratt","O-ring ratt"],start:OUT,along:[.045,0,0],turn:thread("Justerratt",right,at(.085),{radius:.028,turns:6,tools:[tool("Unbrako",at(.056),right,{roll:180})]})},
      {parts:"Fjærpinne",start:OUT,along:[0,.035,0]}],green:["O-ring ratt"],cam:{az:30,el:28,box:[[-.12,-.17,.08],[.15,-.1,.2]]},tag:[{part:"O-ring ratt",text:"Fett: tynn hinne",kind:"fett"}]}),
  D12:(()=>{
    const made=second({laid:[...HOSE,...FACE,"Strips","Munnstykke"]},{way:-1,items:[{parts:"Blindstykke",along:[-.03,.03,0]},{parts:"Venturispak",along:[.03,.02,0]},
      {turn:exchangerTurn,parts:"Varmeveksler",along:[-.04,0,0]}],cut:["Hus"],green:["O-ring ventilrør"],tag:[{part:"Varmeveksler",text:"5 Nm (AP6209 utg. 4)"}],cam:{az:-24,el:30},extra:{hold:5.5}});
    // Venturi and blanking piece first, then the tube, then the heat exchanger is screwed on.
    slide(made,"put",TUBE.filter(part=>part!=="Krone"),[.3,.55]);
    for(const item of made.in)if(item.part==="Varmeveksler")item.at=[.55,.75];
    for(const list of [made.spin,made.arrow,made.tools])for(const item of list){
      if(item.at&&list===made.spin)item.at=[.75,1];
      if(item.show)item.show=item.during?[.75,1]:[.75,1];
      if(item.during)item.during=[.75,1];
    }
    made.off["Krone"]=[LOOSE["Krone"][0]+.046,LOOSE["Krone"][1],LOOSE["Krone"][2]];delete made.place["Krone"];
    return made;
  })(),
  /* Cut along the tube and seen from below, so the arm stands up against the rim of the housing. */
  D13:second({},{way:-1,items:[{turn:thread("Krone",left,[-.075,0,0],{radius:.018,turns:4,tools:[tool("Seteverktøy",[-.052,0,0],left)]}),parts:"Krone",along:[-.05,0,0]}],
    without:["Matte","Klosse","Strips","Munnstykke","Eksosdeksel","Eksosventil","Membran","Frontdeksel","Dusjknapp","Slangemutter","Andretrinnslange","O-ring slange","Venturispak"],
    cut:["Hus","Ventilrør","Varmeveksler"],red:["Flate kronekant"],cam:{az:-12,el:-80,box:[[-.11,-.03,-.03],[.085,.01,.045]]},
    tag:[{part:"rand",text:"Armen i flukt med kanten",pos:[-.018,0,.026]}],
    extra:{slice:[0,1,0,.002],props:[{name:"Linje",shape:"line",size:[.0007],points:[[-.047,-.004,.016],[.047,-.004,.016]],color:0x7fe0a8}]}}),
  D14:second({laid:[...HOSE,"Strips","Munnstykke"]},{way:-1,items:[{parts:"Membran",along:[0,0,.05]},{parts:"Dusjknapp",along:[0,0,.1]},{turn:coverTurn,parts:"Frontdeksel",along:[0,0,.07]}],
    cam:{az:8,el:20,box:[[-.1,-.08,-.05],[.09,.065,.09]]},tag:[{part:"Membran",text:"Ikke fett",kind:"torr"}]}),
  D15:second({laid:["Strips","Munnstykke"]},{way:-1,items:[{turn:nutTurn,parts:HOSE,along:[-.05,0,0]}],green:["O-ring slange"],cam:{az:-38,el:20},
    tag:[{part:"O-ring slange",text:"Fett: tynn hinne",kind:"fett"},{part:"Slangemutter",text:"5 Nm (AP6209 utg. 4)"}]}),
  D16:second({laid:["Strips","Munnstykke"]},{glow:["Justerratt"],cut:false,cam:{az:34,el:18,box:NEAR},tag:[{part:"Justerratt",text:"Mot klokka: lettere"}]}),
  D17:second({},{way:-1,items:[{parts:"Munnstykke",along:[0,0,-.06]},{parts:"Strips",along:[0,0,-.05]}],cut:false,cam:{az:30,el:14,box:NEAR},tag:[{part:"Strips",text:"Spennen mot slangesiden"}]})
});
SCENES.F3={...SCENES.B3,tag:[{part:"Dusjknapp",text:"Pust rolig, så dypt"}],cam:{...SCENES.B3.cam,az:138}};

/* ================= washing, on the same mat ================= */
const wash=(where,{keep=[],tag=[],fx,uv,ghost,green=[],extra,box=[[-.12,-.13,-.01],[.19,-.02,.13]],cam={},off}={})=>({
  model:MODEL.vaskDeler,have:names([...Object.keys(where),...keep,"Matte"]),place:{"Matte":[.01,-.125,.075],...where},off,tag,fx,uv,ghost,green,studio:true,...extra,
  cam:{az:0,el:30,pad:1.02,min:.2,box,...cam}});
/** The metal parts inside the tub or the bowl, x being the middle of it. */
const soak=x=>({"Krone":[x-.024,-.092,.048],"Kronebolt":[x+.014,-.099,.036],"Membranklemme":[x+.028,-.089,.074],"Endekappe":[x-.018,-.088,.078]});
const ULTRA=["UL kar","UL front","UL kant","UL kurv","UL vann","UL overflate","UL panel","UL skjerm","UL tall"];
const SPREAD={"Krone":[-.09,-.091,.055],"Kronebolt":[-.045,-.108,.055],"Membranklemme":[0,-.096,.055],"Endekappe":[.045,-.092,.055]};
Object.assign(SCENES,{
  E1:wash({"Krone":[-.14,-.091,.055],"Kronebolt":[-.105,-.108,.055],"Membranklemme":[-.14,-.096,.12],"Endekappe":[-.075,-.092,.11],
      "Membran":[.065,-.098,.075],"Miljømembran":[.115,-.094,.075],"O-ring bolt":[.075,-.104,.125],"O-ring endekappe":[.13,-.094,.125]},
    {box:[[-.17,-.13,0],[.17,-.02,.15]],tag:[{part:"Membranklemme",text:"Metall"},{part:"Miljømembran",text:"Gummi og plast",kind:"torr"}]}),
  E2:{...wash(SPREAD,{keep:["Børste"],off:{"Børste":[-.055,-.078,.072]},tag:[{part:"Børste",text:"Myk nylonbørste"}]}),in:[{part:"Børste",from:[.07,.012,0],at:[0,1]}],hold:3},
  E3:wash(soak(0),{keep:ULTRA,ghost:["UL front"],fx:{type:"bobler",within:[[-.056,-.109,.022],[.056,-.092,.094]],top:-.067,size:.22,n:170,speed:.5},
    box:[[-.08,-.121,0],[.08,-.05,.135]],cam:{el:30},tag:[{part:"UL tall",text:"Ca. 6 minutter"}]}),
  E4:wash(soak(.135),{keep:["Skyllebolle","Skyllevann"],box:[[.075,-.125,0],[.195,-.04,.11]],tag:[{part:"Skyllebolle",text:"Lunkent ferskvann"}]}),
  E6:wash({"Klut":[.09,-.118,.055],"Krone":[.09,-.085,.055],"Hus":[-.085,-.09,.055],"Kronebolt":[-.04,-.108,.08]},{box:[[-.14,-.13,0],[.15,-.04,.12]],
    tag:[{part:"Hus",text:"Urenset",kind:"torr"},{part:"Klut",text:"Renset",kind:"fett"}]}),
  E7:wash({...soak(0),"Hus":[.135,-.09,.055]},{keep:[...ULTRA,"Skyllebolle","Skyllevann"],ghost:["UL front"],box:[[-.075,-.122,0],[.188,-.05,.125]],cam:{el:30},
    tag:[{part:"UL skjerm",text:"1: oksygenrensemiddel"},{part:"Skyllebolle",text:"2: rent ferskvann"}]}),
  E8:wash({"Klut":[0,-.118,.055],"Membranklemme":[0,-.092,.055]},{extra:{props:[-1,0,1].map(k=>({name:`Luft ${k}`,shape:"line",size:[.0005],color:0xd9f4ff,points:[[-.058,-.066+k*.011,.075],[-.04,-.076+k*.006,.07],[-.012,-.088+k*.002,.062]]}))},box:[[-.07,-.125,0],[.07,-.04,.11]],
    tag:[{part:"Membranklemme",text:"Oljefri luft eller nitrogen"}]}),
  E9:wash({"Membranklemme":[0,-.078,.067]},{keep:["UV-lampe","Klut"],off:{"UV-lampe":[0,-.03,0]},box:[[-.075,-.125,0],[.05,.045,.1]],tag:[{part:"UV-lampe",text:"Sterkt hvitt lys"}]}),
  E10:wash({"Membranklemme":[0,-.078,.064]},{keep:["UV-lampe","UV-linse","Oljesøl","Klut"],uv:true,off:{"UV-lampe":[0,-.03,0],"UV-linse":[0,-.03,0],"Oljesøl":[0,.012,.022]},box:[[-.075,-.125,0],[.05,.045,.1]],tag:[{part:"o",text:"Lyser: olje eller fett",pos:[.03,-.062,.095]}]}),
  E12:wash({"Klut":[0,-.118,.055],"O-ring bolt":[-.022,-.104,.055],"O-ring endekappe":[.012,-.094,.055],"Fettube":[.04,-.106,.05]},{green:["O-ring bolt","O-ring endekappe"],
    box:[[-.06,-.125,0],[.11,-.05,.11]],cam:{el:42},tag:[{part:"Fettube",text:"Christo-Lube MCG-111, egen boks",kind:"fett"}]}),
  E13:wash({"Membranklemme":[-.014,-.082,.055],"Kronebolt":[.018,-.09,.055]},{keep:["Pose","Pose lås"],box:[[-.08,-.125,0],[.08,-.01,.11]],cam:{el:14},
    tag:[{part:"Pose lås",text:"Rengjort for oksygen",kind:"fett"}]})
});

/* ================= the oxygen fire and the two threads ================= */
const GASPATH=[[.018,-.101,-.001],[.018,-.062,-.001],[.018,-.04,-.001],[.018,-.016,-.001],[.019,-.0035,-.001]],SPECK=[.0188,-.0042,.0015];
SCENES.E5={model:MODEL.forste,have:[...PARTS1,"Kranventil","Kranratt"],cut:[...CUT1,"Kranventil","Filter"],studio:true,subject:["Hus","DIN-kobling","Kranventil"],
  fx:{type:"gass",path:GASPATH,speck:SPECK},spin:[{part:"Kranratt",axis:[1,0,0],turns:.6,at:[.04,.1]},{part:"Kranratt",axis:[1,0,0],turns:.6,at:[.55,.95]}],
  tag:[{part:"Kranratt",text:"Krana åpnes brått",show:[0,.2]},{part:"g",text:"Gassen presses mot setet og blir glovarm. Et fettkorn tar fyr",pos:SPECK,show:[.2,.5]},
    {part:"Kranratt",text:"Krana åpnes sakte",show:[.52,.8]},{part:"g",text:"Varmen rekker å gå bort. Ingenting skjer",pos:SPECK,show:[.8,1]}],
  cam:{az:0,el:4,pad:1.04,box:[[-.03,-.108,-.01],[.075,.026,.012]]},hold:12,calm:.36};
const COUPLINGS=["G58 gjenge","G58 ratt","G58 oring","M26 gjenge","M26 ratt","M26 oring"];
SCENES.E15=wash({},{keep:COUPLINGS,box:[[-.054,-.121,.04],[.054,-.06,.07]],cam:{el:20,pad:1.02},
  tag:[{part:"G58 gjenge",text:"G5/8: luft",side:[0,-1]},{part:"M26 gjenge",text:"M26-gjenge: nitrox og oksygen",side:[0,-1]}]});
SCENES.E16={...SCENES.E15,cam:{...SCENES.E15.cam,el:34},tag:[{part:"G58 gjenge",text:"G5/8",side:[0,-1]},{part:"M26 gjenge",text:"M26-gjenge, grovere og videre",side:[0,-1]}]};
