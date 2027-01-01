// The 3D of the Apeks XL4 / XL4+, one scene for each step of service-xl4-tekst.js, on the model of
// scripts/dive-models/service-andre-balansert.mjs: the valve along x with the hose towards -X, the front
// towards +Z and the mouthpiece -Z. Lastly the pack the service page is given.
import {HOSE,FACE,greased,track,there,maker,specOf,works,apart,tool,thread,names,left,right,front,progress} from "./service-mares-felles.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {TEXT,SOURCES,TOOLS,KIT,FAULTS,STOP,UNKNOWN,PARTS as OVERVIEW} from "./service-xl4-tekst.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

const GLB="dykking-service-xl4",TOOLSET="dykking-service-balansert-verktoy";
const VALVE=["Skyttel","MP-sete","O-ring skyttel","Fjær","Fjærholder","Justerhylse","Mikroskrue"],CORE=["Spindelhus",...VALVE,"Arm"],
  SEAT=["Sete","Setekant","O-ring sete"],FITTING=["Kobling","O-ring kobling"],INLET=[...FITTING,"Mansjett",...SEAT],VENTURI=["Venturiarm","O-ring venturi"],
  CLAMP=["Klemring","Dusjknapp","Dusjfjær"],RING=["Låsering"],DIAPHRAGM=["Friksjonsring",...FACE],MOUTH=["Klips","Munnstykke"],TEE=["Eksosdeksel"];
const PARTS=["Hus",...CORE,...INLET,...VENTURI,...CLAMP,...RING,...DIAPHRAGM,"Eksosventil",...TEE,...HOSE,...MOUTH];
const CUT=["Hus","Spindelhus","Kobling","Mansjett","Klemring","Dusjknapp","Slange","Slangebeskytter"];

/* Where each part lies on the mat: [x, half its height, z]. */
const LIE={
  "Hus":[-.115,.047,-.018],"Klemring":[-.022,.047,-.018],"Membran":[.066,.04,-.018],"Slange":[.152,.036,-.018],
  "Dusjknapp":[-.13,.03,.068],"Låsering":[-.062,.04,.068],"Friksjonsring":[.026,.04,.068],"Munnstykke":[.096,.018,.068],"Slangebeskytter":[.142,.013,.068],"Mutter 1. trinn":[.177,.009,.068],
  "Dusjfjær":[-.141,.031,.135],"Venturiarm":[-.087,.014,.135],"Arm":[-.048,.011,.135],"Spindelhus":[.006,.012,.135],"Eksosdeksel":[.096,.0196,.135],"Klips":[.175,.019,.135],
  "Kobling":[-.15,.01,.19],"Mansjett":[-.116,.015,.19],"Sete":[-.086,.006,.19],"Skyttel":[-.055,.008,.19],"Fjær":[-.022,.005,.19],"Fjærholder":[.012,.006,.19],"Justerhylse":[.044,.008,.19],"Mikroskrue":[.068,.004,.19],"Eksosventil":[.152,.006,.19],
  "O-ring slange":[-.155,.005,.232],"O-ring kobling":[-.13,.01,.232],"O-ring sete":[-.106,.006,.232],"O-ring skyttel":[-.085,.004,.232],"O-ring venturi":[-.064,.007,.232],"MP-sete":[-.042,.006,.232]
};
const follow=(name,host,off)=>{LIE[name]=[LIE[host][0]+off[0],LIE[host][1]+off[1],LIE[host][2]+off[2]]};
follow("Setekant","Sete",[.0065,0,0]);follow("Membranskive","Membran",[0,0,-.0032]);

const made=maker(specOf(GLB,PARTS,CUT,{tools:TOOLSET,deep:.245}),LIE);
const without=(list,...groups)=>list.filter(name=>!groups.flat().includes(name));
const only=list=>without(PARTS,list);
const held=(list,by)=>Object.fromEntries(list.map(name=>[name,by]));
/* where the spindle body is worked on, outside the case; where the inlet waits; where loose valve parts wait */
const OUT=[.016,.05,.082],HELD=[-.05,0,0],BENCHED=[.01,-.02,.1];
const at=(point,off)=>point.map((v,i)=>v+off[i]);
const HOSENUT=[-.0737,0,0],SHROUD=[-.0536,0,0],HEX=[-.0635,0,0],PUSH=[-.0505,0,0],FACEAT=[-.0497,0,0],SCREWAT=[.0058,0,0],LOCKAT=[0,0,.0222],VENTAT=[.037,0,.006],WHEEL=[-.117,0,0];

/* Where the inlet's parts are when they lie on the mat in one piece. */
const inletAt=(()=>{const [x,h,z]=LIE.Kobling,y=-.101+h;return {"Sete":[x+.004,y,z],"Setekant":[x+.0105,y,z],"O-ring sete":[x+.0072,y,z],"Mansjett":[x+.011,y,z],"O-ring kobling":[x+.0088,y,z]}})();

const hoseNut=thread("Slange",left,HOSENUT,{radius:.017,tools:[tool("Nøkkel 11/16",HOSENUT,left,{roll:30}),tool("Nøkkel 13/16",SHROUD,left,{still:true,roll:-40})]});
const shroudTurn=thread("Mansjett",left,SHROUD,{radius:.02,turns:3,tools:[tool("Nøkkel 13/16",SHROUD,left)]});
const clamp=thread("Klemring",front,[0,0,.034],{radius:.052,turns:.15});
const lockring=thread("Låsering",front,LOCKAT,{radius:.048,turns:1,tools:[tool("Ringverktøy",LOCKAT,front)]});

/* A step with the seat turned in the inlet: it moves along x while the key turns. dir 1 anticlockwise, seen from the hose. */
const seatTurn=(made_,{dir,from,to,turns,shift=[0,0,0],label,key="Unbrako 5",at_=HEX})=>{
  const span=[.18,.72],tip=at([-.07,0,0],shift);
  return {...made_,have:names([...made_.have,...SEAT]),keys:[],tools:key?[tool(key,at(at_,shift),left)]:made_.tools,
    off:{...made_.off,...held(SEAT,shift)},path:SEAT.map(name=>track(name,u=>at(shift,[from+(to-from)*progress(u,span),0,0]))),
    spin:SEAT.flatMap(name=>there(name,left,dir*Math.PI*2*turns,span)),
    arrow:[{around:"Sete",axis:left,dir,at:tip,radius:.015,show:span}],tag:[{part:"Sete",text:label,pos:at([-.056,0,.014],shift)}],hold:7,calm:.6};
};
/* An isolated look at the exhaust valve in the bottom of the case. */
const exhaust=(tag,extra={})=>{
  const s=made({},{without:only(["Hus","Eksosventil"]).concat("Matte"),cut:["Hus"],
    cam:{az:-10,el:6,min:.1,box:[[-.055,-.08,-.02],[.065,-.012,.01]]},extra:{slice:[0,0,-1,-.002]},tag:[{part:"Eksosventil",text:tag}],...extra});
  return {...s,keys:[]};
};
/* The lever tool across the rim, and the seat turned a sixteenth until it is right. */
const gauge=(dir,label,tag)=>{
  const span=[.3,.7];
  const s=made({},{cut:["Hus","Kobling","Mansjett","Spindelhus"],without:["Matte",...CLAMP,...RING,...DIAPHRAGM,...MOUTH,...TEE,...VENTURI,...HOSE,"Eksosventil"],
    cam:{az:-16,el:32,box:[[-.155,-.06,-.035],[.055,.065,.035]]}});
  return {...s,keys:[],tools:[tool("Armmåler",[-.01,0,.0168],right),tool("Sekskant i linje",HEX,left)],
    spin:SEAT.flatMap(name=>there(name,left,dir*Math.PI/8,span)),arrow:[{around:"Sete",axis:left,dir,at:WHEEL,radius:.022,show:span}],
    tag:[{part:"Armmåler",text:label},{part:"Sete",text:tag,pos:[-.117,0,-.022]}],hold:6,calm:.5};
};
const gaugeNodes=["Sugemåler rør","Sugemåler vann","Sugemåler skala"];
const effortAt=(tag,extra={})=>{
  const s=made({},{cut:false,keep:gaugeNodes,without:["Matte",...MOUTH],cam:{az:42,el:16,box:[[-.11,-.085,-.11],[.08,.055,.04]]},tag,...extra});
  return {...s,keys:[]};
};

/* A path says by itself where its part is, from where it is mounted; `off` beside it would move the part twice. */
const single=scene=>scene.path?{...scene,off:Object.fromEntries(Object.entries(scene.off||{}).filter(([name])=>!scene.path.some(item=>item.part===name)))}:scene;

export function scenes(){
  const NOHOSE=[...HOSE],NOMOUTH=[...NOHOSE,...TEE,...MOUTH],NOCLAMP=[...NOMOUTH,...CLAMP],NOFACE=[...NOCLAMP,...RING,...DIAPHRAGM],
    NOVENT=[...NOFACE,...VENTURI],CASEONLY=[...NOVENT,...INLET,...CORE],BARE=[...CASEONLY,"Eksosventil"];
  const BENCH=without(PARTS,CORE);
  const work=(laid,options,group=CORE)=>made({laid},{off:held(group,OUT),without:["Hus"],cut:["Spindelhus"],extra:{slice:[0,0,-1,OUT[2]]},...options});
  const look={az:8,el:30,box:[[-.065,.02,.06],[.07,.075,.11]]};
  /* a bench view of loose valve parts: `kept` are not on the mat */
  const loose=(kept,options)=>{const s=made({},{without:[...only(kept),"Matte"],cut:false,
    cam:{az:0,el:26,min:.1,box:[[-.085,-.04,.085],[.045,0,.115]]},...options});return s};
  const flick=u=>progress(u,[.15,.35])-progress(u,[.6,.8]);
  const ARM=[-.0093,0,.0025],HINGE=[-.0296,0,-.0095];
  const tilt=(a,shift=[0,0,0])=>u=>{const t=a*u,x=ARM[0]-HINGE[0],z=ARM[2]-HINGE[2];
    return at(shift,[HINGE[0]+x*Math.cos(t)+z*Math.sin(t)-ARM[0],0,HINGE[2]-x*Math.sin(t)+z*Math.cos(t)-ARM[2]])};

  const out={
    Virker:works({model:`${GLB}+${TOOLSET}`,have:["Hus","Spindelhus","Skyttel","MP-sete","O-ring skyttel","Fjærholder","Justerhylse","Mikroskrue","Arm",...INLET,...VENTURI,...FACE,"Slange","Mutter 1. trinn","O-ring slange"],
      cut:["Hus","Spindelhus","Skyttel","Justerhylse","Kobling","O-ring kobling","Mansjett","Sete","O-ring sete","Slange","O-ring slange","Membran","Membranskive","Venturiarm","O-ring venturi"],
      air:["Trykkluft","Balanseluft"],moving:["Skyttel","MP-sete"],arm:ARM,hinge:HINGE,fx:{pos:[-.048,0,-.006],dir:[.3,0,-1],length:.024},
      arrows:[{size:.45,from:[-.07,0,0],to:[-.0512,0,0],show:[0,.23]},{size:.35,from:[-.0366,0,0],to:[-.0446,0,0],show:[0,.23]},{size:.45,from:[-.012,0,0],to:[-.025,0,0],show:[0,.23]},
        {size:.45,from:[-.012,0,.027],to:[-.012,0,.016],show:[.2,.45]},{size:.45,from:[-.042,0,-.009],to:[-.024,0,-.009],show:[.4,.66]}],
      tags:[{part:"Trykkluft",text:"Trykk foran",pos:[-.066,0,.001],show:[0,.23]},{part:"Balanseluft",text:"Trykk bak",pos:[-.039,0,-.002],show:[0,.23]},
        {part:"Fjær",text:"Svak fjær",pos:[-.017,0,-.0048],show:[0,.23]},{part:"Trykkluft",text:"Mellomtrykk inn",pos:[-.072,0,0],show:[.24,1]},
        {part:"MP-sete",text:"Gummisete",pos:[-.0485,0,.0046],side:[-.8,-.7]},{part:"Sete",text:"Metallsete",pos:[-.056,0,-.0042],side:[0,1]},
        {part:"Membran",text:"Pust inn: membranen går inn",pos:[-.02,0,.023],show:[.2,.66]},{part:"Membran",text:"Membran",pos:[.022,0,.02],show:[.67,1]},
        {part:"Arm",text:"Armen drar skyttelen",pos:[-.0285,0,.002],show:[.4,.66]},{part:"Arm",text:"Arm",pos:[-.006,0,.0145],show:[0,.39]},
        {part:"Venturiarm",text:"Venturiarm",pos:[.047,0,-.012]}]}),
    D1:made({},{items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:8,el:28},tag:[{part:"Mansjett",text:"Hold med 13/16\"",pos:[-.0536,0,.015]}]}),
    D2:{...made({},{cut:false,cam:{az:8,el:22,box:[[-.17,-.075,-.02],[-.055,.02,.02]]}}),keys:[],
      path:[track("Slangebeskytter",u=>[-.024*progress(u,[.15,.75]),0,0])],tag:[{part:"Slange",text:"Se over pressingen",pos:[-.085,0,.01]}],hold:4,calm:.9},
    D3:made({laid:NOHOSE},{items:[{parts:TEE,along:[0,-.04,0]}],cut:false,cam:{az:30,el:8},tag:[{part:"Eksosdeksel",text:"Klem sammen"}]}),
    D4:made({laid:[...NOHOSE,...TEE]},{without:HOSE,items:[{parts:"Klips",along:[0,0,-.045]},{parts:"Munnstykke",along:[0,0,-.06]}],cut:false,cam:{az:128,el:14}}),
    D5:made({laid:NOMOUTH},{items:[{turn:clamp,parts:CLAMP,along:[0,0,.06]}],cut:false,cam:{az:-18,el:30}}),
    D6:made({laid:NOCLAMP},{items:[{turn:lockring,parts:RING,along:[0,0,.05]},{parts:DIAPHRAGM,along:[0,0,.05]}],cut:["Hus"],cam:{az:-20,el:36},tag:[{part:"Låsering",text:"RG911161"}]}),
    D7:{...apart(made,PARTS,["Hus",...CORE,...INLET,...VENTURI],{moves:[[VENTURI,[.03,0,0]]],tools:[tool("Venturiverktøy",VENTAT,[0,0,1],{show:[0,.45]})],
      cut:["Hus","Spindelhus"],cam:{az:24,el:34},box:[[-.055,-.035,-.03],[.085,.035,.03]],tag:[{part:"Venturiarm",text:"Tappen inn, armen ut"}]})},
    D8:made({laid:NOVENT,inside:inletAt},{items:[{turn:shroudTurn,parts:INLET,along:[-.05,0,0]}],cut:["Hus"],cam:{az:-14,el:28}}),
    D9:(()=>{const s=made({},{off:held(INLET,HELD),without:[...only(INLET),"Matte"],cut:["Mansjett"],cam:{az:-14,el:24,min:.1,box:[[-.17,-.018,-.018],[-.064,.018,.018]]}});
      return {...s,keys:[],path:[...FITTING,...SEAT].map(name=>track(name,u=>at(HELD,[-.034*progress(u,[.15,.75]),0,0]))),tag:[{part:"Mansjett",text:"Mansjetten",show:[.6,1]},{part:"Kobling",text:"Koblingen ut",show:[.6,1]}],hold:5,calm:.95}})(),
    D10:(()=>{const s=made({},{off:held(FITTING,HELD),without:[...only([...FITTING,...SEAT]),"Matte"],cut:["Kobling"],cam:{az:-14,el:24,min:.1,box:[[-.155,-.05,-.022],[-.05,.022,.022]]}});
      return seatTurn(s,{dir:-1,from:0,to:.034,turns:4,shift:HELD,label:"Med klokka, ut bak"})})(),
    D11:(()=>{const BACK=at(HELD,[.034,0,0]),s=apart(made,PARTS,["Kobling","Sete","Setekant","O-ring sete","O-ring kobling"],{at:HELD,
      moves:[[["O-ring kobling"],[0,.018,0]]],cut:["Kobling"],cam:{az:14,el:24},box:[[-.09,-.015,-.015],[.0,.028,.015]],tag:[{part:"Sete",text:"Se over tettekanten",pos:at([-.052,0,0],BACK)}]});
      return {...s,off:{...held(["Kobling"],HELD),...held(["Sete","Setekant"],BACK)},path:[...s.path,track("O-ring sete",u=>at(BACK,[0,.016*progress(u,[.15,.75]),0]))]};})(),
    D12:(()=>{
      const s=made({laid:[...NOVENT,...INLET]},{cut:["Hus"],cam:{az:-22,el:40,box:[[-.075,-.03,-.035],[.06,.05,.12]]}});
      const way=u=>{const a=progress(u,[.1,.32]),b=progress(u,[.38,.9]);return [.016*a*(1-b)+OUT[0]*b,OUT[1]*b,OUT[2]*b]};
      return {...s,keys:[],tools:[tool("Spindelverktøy",PUSH,left,{show:[0,.3]})],path:CORE.map(name=>track(name,way)),
        arrow:[{size:.6,from:[-.08,0,.012],to:[-.055,0,.012],show:[0,.3]}],tag:[{part:"Spindelhus",text:"Inn, så ut"}],hold:7,calm:.95};
    })(),
    D13:apart(made,PARTS,CORE,{at:OUT,moves:[[["Arm"],[0,0,.035]],[VALVE,[.055,0,0]]],cut:["Spindelhus"],extra:{slice:[0,0,-1,OUT[2]]},
      cam:{az:8,el:30},box:[[-.06,-.015,-.015],[.085,.015,.045]]}),
    D14:(()=>{const s=loose(["Skyttel","MP-sete"],{});
      return {...s,have:names([...s.have,"Skyttel","MP-sete"]),keys:[],off:held(["Skyttel"],BENCHED),path:[track("MP-sete",u=>at(BENCHED,[-.02*progress(u,[.15,.75]),0,0]))],
        tag:[{part:"MP-sete",text:"Gummisetet ut"}],hold:5,calm:.95}})(),
    D15:(()=>{const s=loose(["Fjærholder","O-ring skyttel"],{});
      return {...s,have:names([...s.have,"Fjærholder","O-ring skyttel"]),keys:[],off:held(["Fjærholder"],BENCHED),path:[track("O-ring skyttel",u=>at(BENCHED,[-.016*progress(u,[.15,.5]),.012*progress(u,[.5,.75]),0]))],
        tag:[{part:"O-ring skyttel",text:"O-ring 19"}],hold:5,calm:.95}})(),
    D16:exhaust("Bare ut hvis slitt"),

    /* ---------- putting together ---------- */
    D17:exhaust("Ny: klipp til ca. 5 mm",{way:-1,items:[{parts:"Eksosventil",along:[0,-.028,0]}],tools:[tool("Sidekutter",[0,-.0352,-.002],[.85,-.15,.5],{show:[.62,1]})]}),
    D18:(()=>{const s=loose(["Fjærholder","O-ring skyttel"],{way:-1,items:[{parts:"O-ring skyttel",start:BENCHED,along:[-.022,0,0]}],green:["O-ring skyttel"],tag:[greased("O-ring 19","O-ring skyttel")]});
      return {...s,have:names([...s.have,"Fjærholder"]),keys:[],off:held(["Fjærholder"],BENCHED)}})(),
    D19:(()=>{const s=made({},{way:-1,off:held(["Fjærholder","O-ring skyttel"],BENCHED),without:[...only(["Skyttel","Fjær","Fjærholder","O-ring skyttel"]),"Matte"],cut:["Skyttel"],
      items:[{parts:"Fjær",start:BENCHED,along:[-.035,0,0]},{parts:"Skyttel",start:BENCHED,along:[-.055,0,0]}],cam:{az:0,el:26,min:.1,box:[[-.1,-.04,.085],[.035,0,.115]]}});
      return {...s,keys:[]}})(),
    D20:work([...BENCH,"Arm"],{way:-1,items:[{parts:VALVE,start:OUT,along:[.06,0,0]}],cam:look,tag:[{part:"Spindelhus",text:"Beina i sporene"}]}),
    D21:work(BENCH,{way:-1,items:[{parts:"Arm",start:OUT,along:[0,0,.045]}],cam:look,tag:[{part:"Arm",text:"Ett bein om gangen"}]}),
    D22:{...work(BENCH,{cam:look}),keys:[],path:[track("Arm",u=>tilt(.2,OUT)(flick(u)))],spin:there("Arm",[0,1,0],.2,[.15,.35],[.6,.8]),
      tag:[{part:"Spindelhus",text:"Finnen ned",pos:at([-.02,0,-.012],OUT)},{part:"Arm",text:"Går fritt"}],hold:5,calm:.5},
    D23:(()=>{const s=loose(["Skyttel","MP-sete"],{way:-1,items:[{parts:"MP-sete",start:BENCHED,along:[-.022,0,0]}],tag:[{part:"MP-sete",text:"Helt plant"}]});
      return {...s,have:names([...s.have,"Skyttel"]),keys:[],off:held(["Skyttel"],BENCHED),calm:.45}})(),
    D24:(()=>{
      const s=made({laid:[...NOVENT,...INLET]},{cut:["Hus"],cam:{az:-22,el:40,box:[[-.075,-.03,-.035],[.06,.05,.12]]}});
      const way=u=>{const a=progress(u,[.08,.62]),b=progress(u,[.68,.92]);return [OUT[0]*(1-a)+.016*a*(1-b),OUT[1]*(1-a),OUT[2]*(1-a)]};
      return {...s,keys:[],path:CORE.map(name=>track(name,way)),tag:[{part:"Spindelhus",text:"Uten glipe",show:[.9,1]}],hold:7,calm:.95};
    })(),
    D25:(()=>{const BACK=at(HELD,[.034,0,0]),s=made({},{way:-1,off:{...held(["Kobling"],HELD),...held(["Sete","Setekant"],BACK)},without:[...only([...FITTING,...SEAT]),"Matte"],cut:["Kobling"],
      items:[{parts:"O-ring sete",start:BACK,along:[0,.02,0]},{parts:"O-ring kobling",start:HELD,along:[0,.02,0]}],green:["O-ring sete","O-ring kobling"],cam:{az:14,el:24,min:.1,box:[[-.14,-.02,-.02],[-.05,.03,.025]]},
      tag:[greased("O-ring 13","O-ring sete"),greased("O-ring 11","O-ring kobling")]});return {...s,keys:[]}})(),
    D26:(()=>{const s=made({},{off:held(FITTING,HELD),without:[...only([...FITTING,...SEAT]),"Matte"],cut:["Kobling"],cam:{az:-14,el:24,min:.1,box:[[-.17,-.05,-.022],[-.065,.022,.022]]}});
      return seatTurn(s,{dir:1,from:.034,to:0,turns:4,shift:HELD,label:"Mot klokka til bunn"})})(),
    D27:made({laid:only(INLET)},{way:-1,off:held([...FITTING,...SEAT],HELD),without:["Hus"],cut:["Mansjett"],items:[{parts:"Mansjett",start:HELD,along:[.045,0,0]}],
      cam:{az:-14,el:24},tag:[{part:"Mansjett",text:"Sekskanten først"}]}),
    D28:made({laid:NOVENT,inside:inletAt},{way:-1,items:[{turn:shroudTurn,parts:INLET,along:[-.05,0,0]}],cut:["Hus"],cam:{az:-14,el:28},tag:[{part:"Mansjett",text:"3 Nm"}]}),
    D29:(()=>{
      const s=made({laid:[...NOMOUTH,...CLAMP,...RING,...DIAPHRAGM,...VENTURI]},{cut:["Hus","Spindelhus","Kobling","Mansjett"],cam:{az:-20,el:30,box:[[-.11,-.045,-.035],[.05,.045,.035]]}});
      const turned=seatTurn(s,{dir:-1,from:-.0012,to:0,turns:1.5,label:"Med klokka"});
      return {...turned,path:[...turned.path,track("Arm",u=>tilt(.07)(progress(u,[.5,.72])))],spin:[...turned.spin,...there("Arm",[0,1,0],.07,[.5,.72])],
        tag:[...turned.tag,{part:"Arm",text:"Synker under kanten",show:[.72,1]}],calm:.66};
    })(),
    D30:made({laid:[...NOMOUTH,...CLAMP,...RING,...VENTURI]},{way:-1,items:[{parts:DIAPHRAGM,along:[0,0,.05]}],cut:["Hus"],cam:{az:-20,el:34}}),
    D31:made({laid:[...NOMOUTH,...CLAMP,...VENTURI]},{way:-1,items:[{turn:lockring,parts:RING,along:[0,0,.05]}],cut:false,cam:{az:-20,el:36},tag:[{part:"Låsering",text:"For hånd"}]}),
    D32:(()=>{const s=made({laid:only([...HOSE])},{way:-1,off:held(without(HOSE,["O-ring slange"]),HELD),without:["Hus"],cut:["Slange","Slangebeskytter"],
      items:[{parts:"O-ring slange",start:HELD,along:[.035,0,0]}],green:["O-ring slange"],cam:{az:-8,el:24,box:[[-.15,-.03,-.02],[-.08,.02,.02]]},tag:[greased("O-ring i slangen","O-ring slange")]});return {...s,keys:[]}})(),
    D33:(()=>{const s=made({},{cut:["Hus","Kobling","Mansjett","Spindelhus"],without:["Matte",...CLAMP,...MOUTH,...TEE,...VENTURI,...HOSE],cam:{az:-14,el:24,box:[[-.135,-.055,-.035],[.045,.04,.035]]}});
      return {...s,keys:[],tools:[tool("Sekskant i linje",HEX,left)],tag:[{part:"Sekskant i linje",text:"RA911123, 207 bar inn",pos:[-.1,0,.012]},{part:"Sete",text:"Mellomtrykk 9–10 bar",pos:[-.056,0,-.012]}]}})(),
    D34:gauge(1,"GAS FLOW: jevn luft","Ingen luft: mot klokka"),
    D35:gauge(-1,"NO GAS FLOW: stille","Luft: med klokka"),
    D36:(()=>{const s=made({},{cut:["Hus","Kobling","Mansjett","Spindelhus"],without:["Matte",...CLAMP,...MOUTH,...TEE,...VENTURI,...HOSE],cam:{az:-14,el:24,box:[[-.17,-.055,-.035],[.045,.04,.035]]}});
      return {...s,keys:[],tools:[tool("Sekskant i linje",HEX,left,{pull:[-.035,0,0],during:[.35,.75]})],arrow:[{from:[-.12,0,.026],to:[-.15,0,.026],show:[.15,.8]}],
        tag:[{part:"Sekskant i linje",text:"Hjulet bak først",pos:[-.117,0,.016],show:[0,.3]}],hold:6,calm:.9}})(),
    D37:made({laid:[...MOUTH,...TEE,...CLAMP,...VENTURI]},{way:-1,items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:8,el:28},tag:[{part:"Slange",text:"5 Nm"}]}),
    D38:(()=>{const s=effortAt([{part:"Sugemåler skala",text:"1,4–1,6 tommer"},{part:"Spindelverktøy",text:"Mot: lavere. Med: høyere",pos:[.075,0,0]}],{without:["Matte",...MOUTH,...CLAMP,...VENTURI]});
      const lower=[.15,.45],higher=[.55,.85];
      return {...s,tools:[tool("Spindelverktøy",SCREWAT,right,{turns:.2,during:lower})],spin:there("Mikroskrue",right,Math.PI/2,lower,higher),
        arrow:[{around:"Mikroskrue",axis:right,dir:1,at:[.075,0,0],radius:.016,show:lower},{around:"Mikroskrue",axis:right,dir:-1,at:[.075,0,0],radius:.016,show:higher}],hold:7,calm:.3}})(),
    D39:made({laid:[...MOUTH,...TEE,...VENTURI]},{way:-1,items:[{parts:["Dusjfjær","Dusjknapp"],along:[0,0,.075]},{turn:clamp,parts:"Klemring",along:[0,0,.05]}],cut:false,cam:{az:-18,el:30},
      tag:[{part:"Klemring",text:"Fra klokka 11"}]}),
    D40:made({laid:[...MOUTH,...TEE]},{way:-1,items:[{parts:VENTURI,along:[.04,0,0]}],cut:false,cam:{az:28,el:28},tag:[{part:"Venturiarm",text:"Armen rett opp"}]}),
    D41:made({},{way:-1,items:[{parts:TEE,along:[0,-.04,0]},{parts:"Munnstykke",along:[0,0,-.06]},{parts:"Klips",along:[0,0,-.075]}],cut:false,cam:{az:128,el:14}}),
    D42:{...made({},{cut:false,without:["Matte",...HOSE],cam:{az:146,el:14,pad:1.3,box:[[-.085,-.065,-.07],[.06,.045,.035]]},
      tag:[{part:"Mansjett",text:"Tommelen her",pos:[-.078,0,0]},{part:"Munnstykke",text:"Sug og hold",pos:[0,0,-.066]}]}),keys:[],hold:3,calm:.5},
    D43:{...made({},{cut:false,without:["Matte"],cam:{az:-24,el:22,box:[[-.17,-.085,-.03],[.06,.045,.035]]}}),keys:[],tag:[{part:"Slange",text:"172–207 bar",pos:[-.12,-.008,0]},{part:"Dusjknapp",text:"Ingen lekkasje"}],hold:3,calm:.5},
    B3:effortAt([{part:"Sugemåler skala",text:"Les av når luften kommer"}]),
    F3:effortAt([{part:"Sugemåler skala",text:"1,4–1,6 tommer"},{part:"Dusjknapp",text:"Pust rolig, så dypt"}])
  };
  /* Every part on the mat. */
  out.Deler=made({laid:PARTS},{cut:false,extra:{keys:[]},cam:{az:0,el:64,pad:1.02,box:[[-.175,-.101,-.04],[.19,-.06,.24]]},
    red:["O-ring slange","O-ring kobling","O-ring sete","O-ring skyttel","O-ring venturi","MP-sete"],
    tag:[{part:"Sete",text:"Sete",side:[0,-1]},{part:"Spindelhus",text:"Spindelhus",side:[0,-1]},{part:"Arm",text:"Arm",side:[0,-1]},{part:"Skyttel",text:"Skyttel",side:[0,-1]},{part:"MP-sete",text:"Gummisete",side:[0,-1]}]});
  return Object.fromEntries(Object.entries(out).map(([id,scene])=>[id,single(scene)]));
}

const run=(from,to)=>Array.from({length:to-from+1},(_,i)=>`D${from+i}`);
export const XL4={
  id:"xl4",brand:"Apeks",name:"XL4 / XL4+",manual:"Apeks XL4 / XL4+ technical maintenance manual (utgave uten årstall lest)",edition:"utgave uten årstall lest",code:"XL4",
  checked:"Rekkefølge og tall er hentet fra manualen.",
  model:GLB,toolModel:TOOLSET,sources:SOURCES,text:()=>TEXT,scenes,
  steps:{demonter2:["Virker","Deler",...run(1,16)],montere:run(17,43)},
  sections:{D1:"Utvendig",D5:"Fronten",D8:"Innløpet og spindelhuset",D17:"2. trinn (XL4 / XL4+)",D33:"Innstilling",D39:"Lukk og prøv"},
  title:"Demontere 2. trinn (XL4 / XL4+)",
  intro:"Etter Apeks' tekniske manual for XL4 og XL4+ (utgaven vi har lest, har ikke årstall).",
  after:"Vask delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens».",
  together:"Bytt O-ringene og gummisetet fra settet. Setet skrus helt tilbake i koblingen, og stilles fram etterpå med armen som måler.",
  kit:KIT,tools:TOOLS,toolsSource:"[XL4] s. 5–12",
  says:{navn:"Det Apeks-manualen for XL4 sier",gjor:"Sidene vi har lest om demontering og montering, gir ingen egen vaskeoppskrift for XL4.",
    se:"Manualen sier ikke her hvor mye oksygen regulatoren tåler. Spør Apeks-forhandleren og få svaret skriftlig.",feil:"Regne 2. trinnet som godkjent for oksygen fordi det er vasket.",kilde:"[XL4] s. 5–10."},
  layout:[{name:"Fastnøkkel 13/16\"",short:"13/16\"",parts:["Nøkkel 13/16"],yaw:90},{name:"Fastnøkkel 11/16\"",short:"11/16\"",parts:["Nøkkel 11/16"],yaw:90},
    {name:"Låseringverktøy (RG911161)",short:"RG911161",parts:["Ringverktøy"]},{name:"Venturiverktøy (RG911232)",short:"RG911232",parts:["Venturiverktøy"]},{name:"Spindelverktøy (RG911227)",short:"RG911227",parts:["Spindelverktøy"]},
    {name:"Unbrako 5 mm",parts:["Unbrako 5"]},{name:"Unbrako 2,5 mm",parts:["Unbrako 2,5"]},{name:"Justerverktøy (RA911123)",short:"RA911123",parts:["Sekskant i linje"]},
    {name:"Armverktøy (RA911116)",short:"RA911116",parts:["Armmåler"]},{name:"Sidekutter",parts:["Sidekutter"]}],
  faults:()=>FAULTS,stop:()=>STOP,unknown:()=>UNKNOWN,parts:OVERVIEW
};
