// The 3D of the Atomic second stage, one scene for each step of service-atomic-tekst.js, on the model of
// scripts/dive-models/service-andre-balansert.mjs: the valve along x with the hose towards -X, the front
// towards +Z and the mouthpiece -Z. Lastly the pack the service page is given.
import {HOSE,FACE,greased,track,there,maker,specOf,works,apart,tool,thread,names,left,right,front,progress} from "./service-mares-felles.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {TEXT,SOURCES,TOOLS,KIT,FAULTS,STOP,UNKNOWN,PARTS as OVERVIEW} from "./service-atomic-tekst.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const GLB="dykking-service-atomic",TOOLSET="dykking-service-balansert-verktoy";
const SEATPART=["Poppetsete","Poppet","O-ring poppet"],ORIFICE=["Dyse","O-ring dyse","Bølgeskive","Dysehylse"],BACK=["Balansekammer","Fjær"],
  KNOB=["Justerratt","Rattstamme","Rattholder","Fjærpute"],ARM=["Arm","Armhylse"],CORE=["Innløpsrør",...ORIFICE,...SEATPART,...BACK,...ARM],
  AFC=["AFC membran","Stempel"],RINGS=["Pyntering"],COVER=["Frontdeksel"],HOLD=["Holdering"],FACEPARTS=["Trykkskive",...FACE],MOUTH=["Strips","Munnstykke"],TEE=["Eksosdeksel"],JAM=["Kontramutter"];
const PARTS=["Hus",...CORE,...KNOB,...JAM,...HOSE,"AFC deksel",...AFC,...FACEPARTS,...HOLD,...COVER,...RINGS,"Eksosventil",...TEE,...MOUTH];
const CUT=["Hus","Innløpsrør","Kontramutter","Dyse","Dysehylse","Balansekammer","Rattholder","Justerratt","AFC deksel","Slange","Slangebeskytter"];

/* Where each part lies on the mat: [x, half its height, z]. */
const LIE={
  "Hus":[-.122,.047,-.018],"Pyntering":[-.028,.045,-.018],"Frontdeksel":[.062,.042,-.018],"Slange":[.152,.036,-.018],
  "Holdering":[-.128,.04,.068],"Membran":[-.045,.04,.068],"Trykkskive":[.037,.04,.068],"Munnstykke":[.113,.018,.068],"Mutter 1. trinn":[.174,.009,.068],
  "Eksosdeksel":[-.128,.0196,.135],"Slangebeskytter":[.1,.013,.232],"Strips":[-.05,.019,.135],"Innløpsrør":[.028,.01,.135],"AFC deksel":[.101,.011,.135],"Justerratt":[.133,.014,.135],"Arm":[.168,.011,.135],
  "Kontramutter":[-.15,.012,.19],"Dysehylse":[-.122,.005,.19],"Bølgeskive":[-.106,.005,.19],"Dyse":[-.088,.004,.19],"Poppetsete":[-.07,.005,.19],"Poppet":[-.035,.008,.19],"Fjær":[.002,.006,.19],"Balansekammer":[.032,.008,.19],"Fjærpute":[.064,.007,.19],"Rattstamme":[.11,.005,.19],"Rattholder":[.162,.01,.19],
  "O-ring slange":[-.155,.005,.232],"O-ring dyse":[-.128,.005,.232],"O-ring poppet":[-.102,.004,.232],"Armhylse":[-.07,.0102,.232],"AFC membran":[-.038,.008,.232],"Stempel":[-.008,.004,.232],"Eksosventil":[.05,.006,.232]
};
const follow=(name,host,off)=>{LIE[name]=[LIE[host][0]+off[0],LIE[host][1]+off[1],LIE[host][2]+off[2]]};
follow("Membranskive","Membran",[0,0,-.0032]);

const made=maker(specOf(GLB,PARTS,CUT,{tools:TOOLSET,deep:.245}),LIE);
/* Where a part just taken off is laid so that the case does not stand in front of it. */
const near=(x,name,z)=>[x,-.101+LIE[name][1],z];
/* The knob comes off and goes back in one piece. */
const knobAt=(()=>{const [x,h,z]=LIE.Justerratt,y=-.101+h;return {"Justerratt":[x,y,z],"Rattholder":[x-.013,y,z],"Rattstamme":[x-.02,y,z],"Fjærpute":[x-.048,y,z]}})();
const without=(list,...groups)=>list.filter(name=>!groups.flat().includes(name));
const only=list=>without(PARTS,list);
const held=(list,by)=>Object.fromEntries(list.map(name=>[name,by]));
/* where the inlet tube is worked on, outside the case; where loose parts wait */
const OUT=[.016,.05,.082],BENCHED=[.01,-.02,.1];
const at=(point,off)=>point.map((v,i)=>v+off[i]);
const HOSENUT=[-.0737,0,0],JAMAT=[-.0505,0,0],PENCIL=[-.0497,0,0],ORIFICEAT=[-.072,0,0],PADAT=[.0085,0,0],RINGAT=[0,0,.0222],AFCAT=[.0275,0,-.0232],back=[0,0,-1];

const hoseNut=thread("Slange",left,HOSENUT,{radius:.017,tools:[tool("Nøkkel 11/16",HOSENUT,left,{roll:30}),tool("Nøkkel 13/16",JAMAT,left,{still:true,roll:-40})]});
const jamTurn=thread("Kontramutter",left,JAMAT,{radius:.018,turns:3,tools:[tool("Nøkkel 13/16",JAMAT,left)]});
const holdTurn=thread("Holdering",front,RINGAT,{radius:.048,turns:1,tools:[tool("Frontklemme",RINGAT,right)]});
const afcTurn=thread("AFC deksel",back,AFCAT,{radius:.017,turns:2,tools:[tool("AFC-nøkkel",AFCAT,back)]});

/* The arm turns on its sleeve at the bottom of the inlet tube. */
const PIVOT=[-.0288,0,-.0104],ARMAT=[-.0093,0,.0025];
const tilt=(a,shift=[0,0,0])=>u=>{const t=a*u,x=ARMAT[0]-PIVOT[0],z=ARMAT[2]-PIVOT[2];
  return at(shift,[PIVOT[0]+x*Math.cos(t)+z*Math.sin(t)-ARMAT[0],0,PIVOT[2]-x*Math.sin(t)+z*Math.cos(t)-ARMAT[2]])};
const flick=u=>progress(u,[.2,.45])-progress(u,[.62,.85]);

const gaugeNodes=["Sugemåler rør","Sugemåler vann","Sugemåler skala"];
const effortAt=(tag,extra={})=>{
  const s=made({},{cut:false,keep:gaugeNodes,without:["Matte",...MOUTH],cam:{az:42,el:16,box:[[-.11,-.085,-.11],[.08,.055,.04]]},tag,...extra});
  return {...s,keys:[]};
};

/* A path says by itself where its part is, from where it is mounted; `off` beside it would move the part twice. */
const single=scene=>scene.path?{...scene,off:Object.fromEntries(Object.entries(scene.off||{}).filter(([name])=>!scene.path.some(item=>item.part===name)))}:scene;

export function scenes(){
  const NORING=[...RINGS],NOCOVER=[...NORING,...COVER],NOHOLD=[...NOCOVER,...HOLD],NOFACE=[...NOHOLD,...FACEPARTS],NOAFCC=[...NOFACE,"AFC deksel"],NOAFC=[...NOAFCC,...AFC],
    NOHOSE=[...NOAFC,...HOSE,...JAM],NOTEE=[...NOHOSE,...TEE,...MOUTH],NOKNOB=[...NOTEE,...KNOB];
  /* The inlet tube held beside the case and cut open, with its parts drawn out along the axis. `moves` gives the
     parts that move, how far, and when; way -1 is putting them back in. */
  const explode=(parts,moves,{box,way=1,tools,tag,calm=.5})=>{
    const s=made({},{without:only(parts).concat("Matte"),cut:["Innløpsrør","Dyse","Dysehylse","Balansekammer"],cam:{az:8,el:24,min:.1,box:box.map(point=>at(point,OUT))}});
    const moved=moves.flatMap(([names_,shift,span])=>names_.map(name=>track(name,u=>at(OUT,shift.map(v=>v*(way>0?progress(u,span):1-progress(u,span)))))));
    return {...s,have:names([...s.have,...parts]),keys:[],off:held(parts,OUT),path:moved,slice:[0,0,-1,OUT[2]],...tools&&{tools},tag:tag||[],hold:6,calm};
  };
  const loose=(kept,options)=>made({},{without:[...only(kept),"Matte"],cut:false,cam:{az:0,el:26,min:.1,box:[[-.085,-.04,.085],[.045,0,.115]]},...options});
  const insideView=(extra={})=>{
    const s=made({laid:[...NOFACE]},{cut:["Hus","Innløpsrør","Dyse","Dysehylse","Balansekammer"],cam:{az:-20,el:40,box:[[-.085,-.045,-.035],[.07,.045,.035]]},...extra});
    return {...s,keys:[]};
  };
  const exhaust={az:30,el:8};
  const orificeTurn=(dirs)=>ORIFICE.flatMap(name=>dirs.flatMap(([dir,angle,span])=>there(name,left,dir*angle,span)));

  const out={
    Virker:works({model:`${GLB}+${TOOLSET}`,have:["Hus","Innløpsrør","Kontramutter","Dyse","O-ring dyse","Bølgeskive","Dysehylse",...SEATPART,"Balansekammer",...ARM,...KNOB,"AFC deksel",...AFC,...FACE,"Slange","Mutter 1. trinn","O-ring slange"],
      cut:["Hus","Innløpsrør","Kontramutter","Dyse","O-ring dyse","Bølgeskive","Dysehylse",...SEATPART,"Balansekammer","Fjærpute","Rattholder","Justerratt","AFC deksel","Slange","O-ring slange","Membran","Membranskive"],
      air:["Trykkluft","Balanseluft"],moving:SEATPART,arm:ARMAT,hinge:PIVOT,fx:{pos:[-.04,0,-.009],dir:[.3,0,-1],length:.024},
      arrows:[{size:.45,from:[-.07,0,0],to:[-.0515,0,0],show:[0,.23]},{size:.35,from:[-.002,0,0],to:[-.012,0,0],show:[0,.23]},{size:.4,from:[-.014,0,.0075],to:[-.025,0,.0075],show:[0,.23]},
        {size:.45,from:[-.012,0,.027],to:[-.012,0,.016],show:[.2,.45]},{size:.45,from:[-.038,0,-.007],to:[-.022,0,-.007],show:[.4,.66]}],
      tags:[{part:"Trykkluft",text:"Trykk foran",pos:[-.066,0,.001],show:[0,.23]},{part:"Balanseluft",text:"Trykk bak",pos:[-.008,0,-.002],show:[0,.23]},
        {part:"Fjær",text:"Svak fjær",pos:[-.019,0,-.0055],show:[0,.23]},{part:"Trykkluft",text:"Mellomtrykk inn",pos:[-.072,0,0],show:[.24,1]},
        {part:"Poppetsete",text:"Mykt sete",pos:[-.047,0,.0046],side:[-.8,-.7]},{part:"Dyse",text:"Dyse",pos:[-.056,0,-.0038],side:[0,1]},
        {part:"Membran",text:"Pust inn: membranen går inn",pos:[-.02,0,.018],show:[.2,.66]},{part:"Membran",text:"Membran",pos:[.022,0,.02],show:[.67,1]},
        {part:"Arm",text:"Armen drar poppeten",pos:[-.028,0,.002],show:[.4,.66]},{part:"Arm",text:"Arm",pos:[-.006,0,.0145],show:[0,.39]}]}),

    D1:made({inside:{"Pyntering":near(.035,"Pyntering",.1)}},{items:[{parts:RINGS,along:[0,0,.06]}],cut:false,cam:{az:-18,el:30}}),
    D2:made({laid:NORING,inside:{"Pyntering":near(-.075,"Pyntering",.105),"Frontdeksel":near(.05,"Frontdeksel",.1)}},{items:[{parts:COVER,along:[0,0,.06]}],cut:false,cam:{az:-18,el:30}}),
    D3:made({laid:NOCOVER},{items:[{turn:holdTurn,parts:HOLD,along:[0,0,.05]}],cut:false,cam:{az:-20,el:36}}),
    D4:made({laid:NOHOLD},{items:[{parts:FACEPARTS,along:[0,0,.05]}],cut:["Hus"],cam:{az:-20,el:36}}),
    D5:made({laid:NOFACE},{items:[{turn:afcTurn,parts:"AFC deksel",along:[0,0,-.055]}],cut:["Hus"],cam:{az:152,el:28},tag:[{part:"AFC deksel",text:"AFC"}]}),
    D6:apart(made,PARTS,["Hus",...AFC],{moves:[[["AFC membran"],[0,0,-.028]],[["Stempel"],[0,0,-.046]]],cut:["Hus"],
      cam:{az:128,el:26},box:[[-.04,-.04,-.075],[.055,.04,.01]],tag:[{part:"Stempel",text:"Ett stykke"}]}),
    D7:made({laid:NOAFC},{items:[{turn:hoseNut,parts:HOSE,along:[-.055,0,0]},{turn:jamTurn,parts:JAM,along:[-.03,0,0]}],cut:false,cam:{az:8,el:28}}),
    D8:made({},{without:NOHOSE,items:[{parts:"Strips",along:[0,0,-.075]},{parts:"Munnstykke",along:[0,0,-.06]},{parts:TEE,along:[0,-.04,0]}],cut:false,cam:{az:128,el:14}}),
    D9:(()=>{
      const s=made({laid:[...NOTEE],inside:knobAt},{cut:["Hus"],items:[{parts:KNOB,along:[.045,0,0]}],cam:{az:-14,el:30}});
      return {...s,arrow:[{size:.5,from:[-.09,0,0],to:[-.074,0,0],show:[0,.3]}],tag:[{part:"Justerratt",text:"Hele rattet av"}]};
    })(),
    D10:(()=>{
      const s=made({laid:[...NOKNOB]},{cut:["Hus"],cam:{az:-22,el:40,box:[[-.085,-.03,-.035],[.09,.05,.12]]}});
      const press=u=>progress(u,[.08,.24])*(1-progress(u,[.8,.92])),way=u=>{const a=progress(u,[.3,.52]),b=progress(u,[.56,.9]);return [.06*a*(1-b)+OUT[0]*b,OUT[1]*b,OUT[2]*b]};
      return {...s,keys:[],path:[...without(CORE,ARM).map(name=>track(name,way)),...ARM.map(name=>track(name,u=>at(way(u),name==="Arm"?tilt(.2)(press(u)):[0,0,0])))],
        spin:there("Arm",[0,1,0],.2,[.08,.24],[.8,.92]),tag:[{part:"Arm",text:"Trykk armen",show:[0,.3]},{part:"Innløpsrør",text:"Ut mot rattsiden",show:[.6,1]}],hold:7,calm:.95};
    })(),
    D11:explode([...BACK,...SEATPART,...ARM,"Innløpsrør",...ORIFICE],[[SEATPART,[.088,0,0],[.5,.82]],[["Fjær"],[.11,0,0],[.3,.62]],[["Balansekammer"],[.125,0,0],[.1,.42]]],
      {box:[[-.07,-.02,-.02],[.145,.03,.02]],tag:[{part:"Arm",text:"Sprik litt på beina"}],calm:.95}),
    D12:explode(["Innløpsrør",...ARM,...ORIFICE],[[["Dyse","O-ring dyse"],[-.04,0,0],[.25,.7]],[["Bølgeskive"],[-.048,0,0],[.25,.7]],[["Dysehylse"],[-.058,0,0],[.25,.7]]],
      {box:[[-.135,-.02,-.02],[.09,.03,.02]],tools:[tool("Blyant",at(PENCIL,OUT),right,{pull:[.06,0,0],during:[.1,.6]})],tag:[{part:"Blyant",text:"Bare tre"}],calm:.95}),
    D13:(()=>{
      const s=loose([...KNOB,"Poppet","Poppetsete"],{cam:{az:0,el:22,min:.1,box:[[-.07,-.018,.09],[.055,.012,.11]]}}),NEAR=at(BENCHED,[-.025,0,0]);
      return {...s,have:names([...s.have,...KNOB,"Poppet","Poppetsete"]),keys:[],off:{...held(KNOB,NEAR),...held(["Poppet","Poppetsete"],BENCHED)},
        path:[track("Fjærpute",u=>at(NEAR,[-.012*progress(u,[.1,.45]),0,0])),track("Poppetsete",u=>at(BENCHED,[-.018*progress(u,[.5,.85]),0,0]))],
        tag:[{part:"Poppetsete",text:"Setet av",show:[.6,1]},{part:"Fjærpute",text:"Fjærpute, 1/8\""}],hold:6,calm:.95};
    })(),
    D14:(()=>{
      const kept=["Poppet","O-ring poppet","Dyse","O-ring dyse","O-ring slange",...without(HOSE,["O-ring slange"])];
      const s=made({},{without:[...only(kept),"Matte"],red:["O-ring poppet","O-ring dyse","O-ring slange"],cut:["Slange","Slangebeskytter"],cam:{az:0,el:24,min:.1,box:[[-.17,-.06,-.015],[.005,.022,.015]]}});
      const off=held(["Dyse","O-ring dyse"],[0,0,.03]);
      const up=u=>[0,.016*progress(u,[.2,.6]),0];
      return {...s,have:names([...s.have,...kept]),keys:[],off,path:["O-ring poppet","O-ring slange"].map(name=>track(name,up)).concat(track("O-ring dyse",u=>at(up(u),[0,0,.03]))),hold:5,calm:.95};
    })(),

    /* ---------- putting together ---------- */
    D15:{...made({},{way:-1,without:PARTS.filter(name=>!["Hus","Eksosventil",...TEE,...MOUTH].includes(name)),items:[{parts:"Eksosventil",along:[0,-.03,0]},{parts:TEE,along:[0,-.04,0]},{parts:"Munnstykke",along:[0,0,-.06]},{parts:"Strips",along:[0,0,-.075]}],cut:false,cam:{az:128,el:14}}),calm:.3},
    D16:explode(["Innløpsrør",...ARM],[[ARM,[0,0,.04],[.15,.75]]],{way:-1,box:[[-.085,-.02,-.02],[.045,.02,.06]],tag:[{part:"Arm",text:"Armen først"}],calm:.3}),
    D17:(()=>{const s=loose(["Poppet","Poppetsete"],{way:-1,items:[{parts:"Poppetsete",start:BENCHED,along:[-.022,0,0]}],tag:[{part:"Poppetsete",text:"Uten fett"}]});
      return {...s,have:names([...s.have,"Poppet"]),keys:[],off:held(["Poppet"],BENCHED),calm:.45}})(),
    D18:(()=>{const s=loose(["Poppet","Poppetsete","O-ring poppet"],{way:-1,items:[{parts:"O-ring poppet",start:BENCHED,along:[0,.02,0]}],green:["O-ring poppet"],tag:[greased("Christolube","O-ring poppet")]});
      return {...s,have:names([...s.have,"Poppet","Poppetsete"]),keys:[],off:held(["Poppet","Poppetsete"],BENCHED),calm:.45}})(),
    D19:explode(["Innløpsrør",...ARM,...SEATPART],[[SEATPART,[.075,0,0],[.2,.8]]],{way:-1,box:[[-.07,-.025,-.02],[.15,.035,.02]],
      tools:[tool("T-verktøy",at([-.0125,0,0],OUT),right,{pull:[.075,0,0],during:[.2,.8]})],tag:[{part:"T-verktøy",text:"Bare én vei"}],calm:.3}),
    D20:explode(["Innløpsrør",...ARM,...SEATPART,...BACK],[[["Fjær"],[.065,0,0],[.1,.5]],[["Balansekammer"],[.09,0,0],[.3,.75]]],
      {way:-1,box:[[-.07,-.02,-.02],[.11,.03,.02]],tag:[{part:"Arm",text:"Armen skal følge"}],calm:.25}),
    D21:{...explode(["Dyse","O-ring dyse"],[[["O-ring dyse"],[0,.014,0],[.2,.8]]],{way:-1,box:[[-.07,-.012,-.012],[-.04,.024,.012]],tag:[greased("Christolube","O-ring dyse")],calm:.45}),green:["O-ring dyse"]},
    D22:(()=>{
      const s=explode(["Innløpsrør",...ARM,...SEATPART,...BACK,...ORIFICE],[],{box:[[-.135,-.02,-.02],[.04,.03,.02]]});
      const move=u=>at(OUT,[-.04*(1-progress(u,[.08,.45])),0,0]);
      return {...s,keys:[],path:ORIFICE.map(name=>track(name,move)),spin:orificeTurn([[-1,Math.PI*4,[.08,.45]],[1,Math.PI*1.5,[.6,.88]]]),
        arrow:[{around:"Dysehylse",axis:left,dir:-1,at:at(ORIFICEAT,OUT),radius:.012,show:[.08,.45]},{around:"Dysehylse",axis:left,dir:1,at:at(ORIFICEAT,OUT),radius:.012,show:[.6,.88]}],
        tag:[{part:"Dysehylse",text:"Inn",show:[0,.5]},{part:"Dysehylse",text:"3/4 omdreining tilbake",show:[.55,1]}],hold:8,calm:.72};
    })(),
    D23:(()=>{
      const s=made({laid:[...NOKNOB]},{cut:["Hus"],cam:{az:-22,el:40,box:[[-.085,-.03,-.035],[.09,.05,.12]]}});
      const way=u=>{const a=progress(u,[.08,.55]),b=progress(u,[.62,.92]);return [OUT[0]*(1-a)+.06*a*(1-b),OUT[1]*(1-a),OUT[2]*(1-a)]};
      return {...s,keys:[],path:CORE.map(name=>track(name,way)),tag:[{part:"Innløpsrør",text:"Firkanten rett",show:[.9,1]}],hold:7,calm:.95};
    })(),
    D24:made({laid:[...NOTEE],inside:knobAt},{way:-1,cut:["Hus"],items:[{parts:KNOB,along:[.045,0,0]}],cam:{az:-14,el:30},tag:[{part:"Justerratt",text:"Ribbene i sporene"}]}),
    D25:made({laid:[...HOSE,...JAM]},{way:-1,items:[{parts:AFC,along:[0,0,-.05]},{turn:{...afcTurn,tools:[]},parts:"AFC deksel",along:[0,0,-.07]}],cut:["Hus"],cam:{az:152,el:30}}),
    D26:made({laid:[...NOFACE]},{way:-1,items:[{turn:jamTurn,parts:JAM,along:[-.03,0,0]},{turn:hoseNut,parts:HOSE,along:[-.055,0,0]}],cut:false,cam:{az:8,el:28}}),
    D27:(()=>{
      const s=insideView();
      return {...s,spin:orificeTurn([[-1,Math.PI*2,[.1,.4]],[1,Math.PI*1.5,[.55,.85]]]),arrow:[{around:"Dysehylse",axis:left,dir:-1,at:ORIFICEAT,radius:.016,show:[.1,.4]},{around:"Dysehylse",axis:left,dir:1,at:ORIFICEAT,radius:.016,show:[.55,.85]}],
        tag:[{part:"Dysehylse",text:"Helt inn",show:[0,.45]},{part:"Dysehylse",text:"3/4 ut",show:[.5,1]},{part:"Justerratt",text:"Helt ut"}],hold:7,calm:.7};
    })(),
    D28:(()=>{
      const s=insideView();
      return {...s,path:[track("Arm",u=>tilt(-.08)(progress(u,[.15,.55])))],spin:[...orificeTurn([[1,Math.PI,[.15,.55]],[-1,Math.PI/3,[.65,.85]]]),...there("Arm",[0,1,0],-.08,[.15,.55])],
        arrow:[{around:"Dysehylse",axis:left,dir:1,at:ORIFICEAT,radius:.016,show:[.15,.55]},{around:"Dysehylse",axis:left,dir:-1,at:ORIFICEAT,radius:.016,show:[.65,.85]}],
        tag:[{part:"Arm",text:"Høyest, uten lekkasje",show:[0,.6]},{part:"Arm",text:"0,8 mm slakk",show:[.62,1]},{part:"Slange",text:"8,6–10 bar",pos:[-.11,0,.012]}],hold:8,calm:.7};
    })(),
    D29:(()=>{
      const s=made({laid:[...NOFACE,...KNOB.filter(name=>name!=="Fjærpute")]},{cut:["Hus","Innløpsrør","Balansekammer"],cam:{az:-16,el:40,box:[[-.085,-.045,-.035],[.1,.045,.035]]}});
      return {...s,keys:[],tools:[tool("Unbrako 1/8",PADAT,right,{turns:.4,during:[.2,.75]})],spin:there("Fjærpute",right,Math.PI*.8,[.2,.75]),
        tag:[{part:"Fjærpute",text:"1,1–1,4 tommer"}],hold:6,calm:.4};
    })(),
    D30:made({laid:[]},{way:-1,items:[{parts:FACEPARTS,along:[0,0,.05]},{turn:{...holdTurn,tools:[]},parts:HOLD,along:[0,0,.075]}],without:["Matte",...COVER,...RINGS],cut:["Hus"],cam:{az:-20,el:36}}),
    D31:made({},{way:-1,items:[{parts:COVER,along:[0,0,.05]},{parts:RINGS,along:[0,0,.075]}],without:["Matte"],cut:false,cam:{az:-18,el:30}}),
    D32:{...made({},{cut:false,without:["Matte",...HOSE],cam:{az:146,el:14,pad:1.3,box:[[-.085,-.065,-.07],[.06,.045,.035]]},
      tag:[{part:"Eksosdeksel",text:"Opp"},{part:"Munnstykke",text:"Tett",pos:[0,0,-.066]}]}),keys:[],hold:3,calm:.5},
    D33:(()=>{const s=made({},{cut:false,without:["Matte"],cam:{az:-14,el:28,box:[[-.09,-.05,-.04],[.08,.05,.04]]}});
      return {...s,keys:[],spin:KNOB.filter(name=>name==="Justerratt"||name==="Rattstamme").flatMap(name=>there(name,right,-Math.PI*2,[.15,.4],[.6,.85])),
        arrow:[{around:"Justerratt",axis:right,dir:-1,at:[.072,0,0],radius:.018,show:[.15,.4]},{around:"Justerratt",axis:right,dir:1,at:[.072,0,0],radius:.018,show:[.6,.85]}],
        tag:[{part:"Justerratt",text:"Inn: tyngre",show:[0,.5]},{part:"Justerratt",text:"Ut igjen",show:[.55,1]}],hold:7,calm:.25}})(),
    D34:{...made({},{cut:false,without:["Matte"],cam:{az:-24,el:22,box:[[-.17,-.085,-.03],[.07,.045,.035]]}}),keys:[],tag:[{part:"Slange",text:"8,6–10 bar",pos:[-.12,-.008,0]},{part:"Frontdeksel",text:"Ingen lekkasje",side:[-.8,.7]}],hold:3,calm:.5},
    B3:effortAt([{part:"Sugemåler skala",text:"Les av når luften kommer"}]),
    F3:effortAt([{part:"Sugemåler skala",text:"1,1–1,4 tommer"},{part:"Frontdeksel",text:"Pust rolig, så dypt"}])
  };
  /* Every part on the mat. */
  out.Deler=made({laid:PARTS},{cut:false,extra:{keys:[]},cam:{az:0,el:64,pad:1.02,box:[[-.175,-.101,-.04],[.19,-.06,.24]]},
    red:["O-ring slange","O-ring dyse","O-ring poppet","Poppetsete"],
    tag:[{part:"Innløpsrør",text:"Innløpsrør",side:[0,-1]},{part:"Arm",text:"Arm",side:[0,-1]},{part:"Poppet",text:"Poppet",side:[0,-1]},{part:"Poppetsete",text:"Sete",side:[0,-1]}]});
  return Object.fromEntries(Object.entries(out).map(([id,scene])=>[id,single(scene)]));
}

const run=(from,to)=>Array.from({length:to-from+1},(_,i)=>`D${from+i}`);
export const ATOMIC={
  id:"atomic",brand:"Atomic",name:"B2, T2, Z2 m.fl.",manual:"Atomic Aquatics technical service procedures, 9/2005",edition:"9/2005",code:"ATO",
  checked:"Rekkefølge og tall er hentet fra dokumentet.",
  model:GLB,toolModel:TOOLSET,sources:SOURCES,text:()=>TEXT,scenes,
  steps:{demonter2:["Virker","Deler",...run(1,14)],montere:run(15,34)},
  sections:{D1:"Fronten",D5:"AFC, slange og eksos",D9:"Ratt og innløpsrør",D15:"2. trinn (Atomic)",D27:"Innstilling",D30:"Lukk og prøv"},
  title:"Demontere 2. trinn (B2, T2, Z2 m.fl.)",
  intro:"Etter Atomic Aquatics' serviceprosedyre av 9/2005 for B1, T1, M1, Z1, B2, T2 og Z2.",
  after:"Vask delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens».",
  together:"Bytt alle seter og O-ringer fra settet. Bruk bare Christolube MCG 111 eller 129. Dysa og fjærputa stilles etterpå.",
  kit:KIT,tools:TOOLS,toolsSource:"[ATO] s. ca. 3–7",
  says:{navn:"Det Atomic-dokumentet sier om vask",gjor:"Vask delene i ultralyd eller varmt såpevann. Messing kan få hvit eddik blandet halvt med vann. Bruk aldri saltsyre.",
    se:"Delene er rene og uten belegg. Spør Atomic-forhandleren om oksygengrensen og få svaret skriftlig.",feil:"Regne 2. trinnet som godkjent for oksygen fordi det er vasket.",kilde:"[ATO] s. ca. 3–7."},
  layout:[{name:"Klemmeverktøy til holderingen",short:"Klemme",parts:["Frontklemme"]},{name:"AFC-nøkkel",parts:["AFC-nøkkel"]},{name:"Fastnøkkel",parts:["Nøkkel 11/16"],yaw:90},{name:"Fastnøkkel til kontramutteren",short:"Fastnøkkel",parts:["Nøkkel 13/16"],yaw:90},
    {name:"Blyant av tre",short:"Blyant",parts:["Blyant"]},{name:"T-verktøy",parts:["T-verktøy"]},{name:"Unbrako 1/8\"",parts:["Unbrako 1/8"]},{name:"Sidekutter",parts:["Sidekutter"]}],
  faults:()=>FAULTS,stop:()=>STOP,unknown:()=>UNKNOWN,parts:OVERVIEW
};
