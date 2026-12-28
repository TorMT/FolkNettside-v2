// The 3D of the Scubapro G260, one scene for each step of service-g260-tekst.js, on the model of
// scripts/dive-models/dykking-service-g260.mjs: the inlet tube along x, the hose towards -X, the knob
// towards +X, the cover towards +Z. Lastly the pack the service page is given.
import {KIT as KITS,MANOMETER,scene,tool,thread,add,names,up,down,left,right,front} from "./service-scener.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {progress} from "./montering.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {TEXT,SOURCES,TOOLS,KIT,FAULTS,STOP,UNKNOWN,PARTS as OVERVIEW} from "./service-g260-tekst.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

const GLB="dykking-service-g260",TOOLSET="dykking-service-g260-verktoy",MODEL=`${GLB}+${TOOLSET}${KITS}`;

const INNER=["Ventil","Sete","O-ring ventil","Fjær","Balansekammer"],ORIFICE=["Dyse","O-ring dyse"],LEVER=["Arm","Hylse"],
  KNOB=["Låsepinne","Justerratt","O-ring ratt"],SCREW=["Plugg","Finskrue","O-ring finskrue"],
  HOSE=["Slange","O-ring slange"],MOUTH=["Munnstykke"],FACE=["Dekselpinne","Frontdeksel","Dekselring","Membran"],BUTTON=["Dusjknapp","Dusjfjær"],
  NUT=["O-ring gjenge","Mutter"],ADAPTER=["Adapter","O-ring adapter"],FLOW=["Strømbryter"],VANE=["Strømningsvinge","O-ring vinge"],EXHAUST=["Eksospinne","Eksosdeksel","Eksosventil"];
/** Everything that slides in and out of the case with the inlet tube. */
export const BUNDLE=["Innløpsrør",...INNER,...ORIFICE,...LEVER,...FLOW,...KNOB,...SCREW,"O-ring rør"];
const PARTS=["Hus",...BUNDLE,...HOSE,...MOUTH,...FACE,...BUTTON,...NUT,...ADAPTER,...VANE,...EXHAUST,"Klosse"];
const CUT=["Hus","Frontdeksel","Innløpsrør","Justerratt","Balansekammer","Mutter","Adapter","Slange"];
/* Where the tube lies on the mat when it is out of the case. */
const OUT=[0,-.083,.14];
const at=(x,y=0,z=0)=>add([x,y,z],OUT);

/* Where each part lies when it is off: [x, half its height, z]. The mat's top is at y = -.101. */
const LIE={
  "Frontdeksel":[-.11,.048,.08],"Dekselring":[.005,.052,.08],"Membran":[.105,.043,.08],"Dusjknapp":[.172,.025,.085],"Dekselpinne":[-.163,.002,.09],
  "Slange":[-.125,.04,.14],"Eksosdeksel":[.122,.013,.14],"Eksosventil":[.085,.004,.168],"Eksospinne":[.15,.003,.168],
  "Munnstykke":[-.128,.018,.195],"Mutter":[-.082,.013,.19],"Adapter":[-.052,.014,.19],"Justerratt":[-.012,.018,.19],"Dyse":[.033,.008,.19],
  "Balansekammer":[.066,.008,.19],"Arm":[.103,.007,.19],"Strømbryter":[.14,.012,.19],"Hylse":[.168,.011,.19],
  "O-ring slange":[-.155,.008,.228],"O-ring gjenge":[-.138,.012,.228],"O-ring rør":[-.083,.012,.228],"O-ring adapter":[-.03,.014,.228],"O-ring ratt":[-.008,.009,.228],
  "Finskrue":[.012,.005,.228],"O-ring finskrue":[.03,.005,.228],"Plugg":[.045,.007,.228],"Låsepinne":[.062,.013,.228],"Ventil":[.084,.007,.228],
  "Sete":[.104,.005,.228],"O-ring ventil":[.116,.005,.228],"Fjær":[.132,.007,.228],"O-ring dyse":[.152,.008,.228],
  "Dusjfjær":[.19,.012,.12],"Strømningsvinge":[.175,.006,.215],"O-ring vinge":[.18,.012,.19]
};
const lay=list=>Object.fromEntries(list.filter(name=>LIE[name]).map(name=>[name,[LIE[name][0],-.101+LIE[name][1],LIE[name][2]]]));
const SPEC={model:MODEL,parts:PARTS,cuts:CUT,bench:{"Matte":[.005,-.105,.1]},box:[[-.17,-.1,.02],[.19,-.01,.25]]};
const NEAR=[[-.105,-.075,-.055],[.075,.055,.045]],TUBEBOX=[[-.08,-.101,.11],[.08,-.055,.17]];

/** `laid` lies on the mat, `apart` has been taken out of the tube; with `open` the tube is on the mat too. */
const made=({laid=[],apart=[],open=false}={},{items=[],off={},...options}={})=>{
  const moving=items.flatMap(item=>[item.parts||[]].flat());
  const bundle=open?BUNDLE.filter(name=>!apart.includes(name)&&!moving.includes(name)&&!laid.includes(name)):[];
  // With the exhaust cover off, the block comes up to the case.
  const lifted=laid.includes("Eksosdeksel")?{"Klosse":[0,.0195,0]}:{};
  return scene(SPEC,{place:lay([...laid,...apart,...moving]),off:{...Object.fromEntries(bundle.map(name=>[name,OUT])),...lifted,...off},items,...options});
};
const greased=(text,part)=>({part,text,kind:"fett"});
const dry=(text,part)=>({part,text,kind:"torr"});

/* ---------- moves the engine has no name for ----------
   A move is given as a function of the time and written out as points along the way, which the engine
   walks with the same easing as `progress`. Turning is a spin for each turn there and back. */
const eased=e=>e<.5?Math.cbrt(e/4):1-Math.cbrt(2*(1-e))/2;
const track=(part,fn,n=121)=>({part,at:[0,1],points:Array.from({length:n},(_,i)=>fn(eased(i/(n-1))))});
const ramp=(u,span)=>progress(u,span);
/** Turns by `angle` about `axis` over `out`, and back over `back`. */
const there=(part,axis,angle,out,back)=>[{part,axis,turns:angle/(Math.PI*2),at:out},...back?[{part,axis,turns:-angle/(Math.PI*2),at:back}]:[]];
const turnY=(p,h,a)=>{const x=p[0]-h[0],z=p[2]-h[2];return [h[0]+x*Math.cos(a)+z*Math.sin(a),p[1],h[2]-x*Math.sin(a)+z*Math.cos(a)]};
const turnX=(p,a)=>[p[0],p[1]*Math.cos(a)-p[2]*Math.sin(a),p[1]*Math.sin(a)+p[2]*Math.cos(a)];
/* The lever and its hinge, as modelled. */
const ARM=[-.012,0,.0059],HINGE=[.0042,0,.0112],DIP=.13;

/* ---------- how it works ---------- */
function works(){
  const open=[.2,.36],close=[.66,.82],lift=u=>ramp(u,open)-ramp(u,close);
  const have=["Membran","Innløpsrør",...INNER,...ORIFICE,"Arm","Hylse",...KNOB,...SCREW,"O-ring rør",...ADAPTER,"Mutter","Slange","O-ring slange","Trykkluft","Trykkluft ventil"];
  const slide=name=>track(name,u=>[.002*lift(u),0,0]);
  return {model:MODEL,have,studio:true,keys:[],subject:["Innløpsrør"],
    cut:["Innløpsrør",...ORIFICE,"Ventil","Balansekammer","Hylse",...KNOB,...SCREW,"O-ring rør",...ADAPTER,"Mutter","Slange","O-ring slange","Membran"],
    // Cut lengthwise and seen from above, with the membrane at the top and the hose from the right.
    slice:[0,-1,0,0],cam:{az:180,el:86,pad:1,min:.1,box:[[-.04,-.002,-.014],[.034,.002,.022]]},narrow:{box:[[-.033,-.002,-.014],[.029,.002,.022]]},
    path:[...["Ventil","Sete","O-ring ventil","Trykkluft ventil"].map(slide),
      track("Membran",u=>[0,0,-.0036*lift(u)]),
      track("Arm",u=>{const p=turnY(ARM,HINGE,-DIP*lift(u));return [p[0]-ARM[0],0,p[2]-ARM[2]]})],
    spin:there("Arm",up,-DIP,open,close),
    fx:{type:"luft",pos:[-.0085,-.001,-.006],dir:[.25,0,-1],length:.026,spread:.004,size:.09,n:40,speed:.9,from:.3,to:.74},
    tag:[{part:"Trykkluft",text:"Mellomtrykk inn",pos:[-.029,0,0]},{part:"Dyse",text:"Dyse",pos:[-.018,0,-.0062]},{part:"Arm",text:"Arm",pos:[-.022,0,.0146]},{part:"Sete",text:"Sete",pos:[-.008,0,-.005]},
      {part:"Membran",text:"Pust inn: membranen går inn",show:[.2,.66]},{part:"Membran",text:"Membran",show:[0,.199]},{part:"Membran",text:"Membran",show:[.661,1]},
      {part:"Balansekammer",text:"Balansekammer",pos:[.025,0,-.007]}],
    glow:[],red:[],green:[],arrow:[],tools:[],in:[],place:{},off:{},hold:8,calm:.5};
}

/* ---------- the inlet tube out: push, turn, turn back with the lever down, out ---------- */
function tubeOut(){
  const push=[.06,.26],cw=[.32,.48],ccw=[.56,.72],clear=[.76,.87],away=[.87,1],ANGLE=Math.PI/4;
  const travel=u=>{
    const a=.02*ramp(u,push)+.095*ramp(u,clear),b=ramp(u,away);
    return [a+(OUT[0]-.115)*b,OUT[1]*b,OUT[2]*b];
  };
  const roll=u=>ANGLE*(ramp(u,cw)-ramp(u,ccw)),dip=u=>DIP*(ramp(u,ccw)-ramp(u,away));
  const laid=[...HOSE,...MOUTH,...FACE,...BUTTON,...NUT];
  const scene=made({laid},{cut:["Hus","Adapter"],cam:{az:-18,el:34,pad:.8,box:[[-.075,-.095,-.045],[.14,.045,.16]]}});
  const have=names([...scene.have,...BUNDLE]);
  return {...scene,have,keys:[],
    path:BUNDLE.map(name=>track(name,u=>{
      const t=travel(u);
      if(name!=="Arm"&&name!=="Strømbryter"&&name!=="Låsepinne")return t;
      // These lie off the axis: their middle goes round it, and the lever also about its hinge.
      const c=name==="Arm"?ARM:name==="Strømbryter"?[.0225,0,-.002]:[.0365,.0022,.0073];
      const p=turnX(name==="Arm"?turnY(c,HINGE,-dip(u)):c,roll(u));
      return [p[0]-c[0]+t[0],p[1]-c[1]+t[1],p[2]-c[2]+t[2]];
    })),
    spin:[...BUNDLE.flatMap(name=>there(name,left,-ANGLE,cw,ccw)),...there("Arm",up,-DIP,ccw,away)],
    arrow:[{from:[-.105,0,.012],to:[-.07,0,.012],show:[0,.3]},
      {around:"Innløpsrør",axis:left,dir:-1,at:[-.038,0,0],radius:.022,show:cw},
      {around:"Innløpsrør",axis:left,dir:1,at:[-.038,0,0],radius:.022,show:ccw}],
    tag:[{part:"inn",text:"1: skyv ca. 2 cm",pos:[-.075,.006,.012],show:[0,.31]},{part:"med",text:"2: 45° med klokka",pos:[-.035,.026,0],show:[.32,.55]},
      {part:"mot",text:"3: tilbake, arm ned",pos:[-.035,.026,0],show:[.56,.75]},{part:"Justerratt",text:"4: ta røret ut",show:[.76,1]}],
    hold:10,calm:.64};
}

/* ---------- the adjusting: the tool sits between the hose and the tube ---------- */
const ADJUST=["Justeringsverktøy","Justeringsring","Justeringsblad"];
const hoseOff={"Slange":[-.03,0,0],"O-ring slange":[-.03,0,0]};
const adjusting=(extra={})=>{
  const {tools=[],keep=[],cam={},...rest}=extra;
  return made({},{cut:false,keep:[...ADJUST,...keep],off:hoseOff,without:["Matte","Klosse"],tools,
    cam:{az:14,el:16,box:[[-.14,-.075,-.05],[.075,.055,.045]],...cam},...rest});
};
const turning=(angle,parts,span,back)=>({spin:parts.flatMap(part=>there(part,left,angle,span,back)),
  arrow:[{around:"Justeringsring",axis:left,dir:1,at:[-.078,0,0],radius:.023,show:span},{around:"Justeringsring",axis:left,dir:-1,at:[-.078,0,0],radius:.023,show:back}]});

export function scenes(){
  const gone=(...groups)=>groups.flat();
  const START=gone(HOSE,MOUTH),OPEN=gone(START,FACE,BUTTON),STRIPPED=gone(OPEN,NUT),BARE=gone(STRIPPED,["O-ring rør"],ADAPTER);
  const hoseNut=thread("Slange",left,[-.066,0,0],{radius:.022,tools:[tool("Fastnøkkel",[-.066,0,0],left)]});
  const nut=thread("Mutter",left,[-.05,0,0],{radius:.022,tools:[tool("Universalverktøy",[-.0498,0,0],left)]});
  const cover=thread("Frontdeksel",front,[0,0,.043],{radius:.062,turns:1,tools:[tool("Dekselverktøy",[0,0,.0325],front)]});
  /* out along the tube towards the knob end, then to the mat */
  const fromTube=(parts,along,extra={})=>[parts].flat().map(part=>({parts:part,start:OUT,along,...extra}));
  const orificeKey=tool("Dysenøkkel",at(-.031),left);
  const out={
    Virker:works(),
    D1:made({},{items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:14,el:20}}),
    D2:made({laid:HOSE},{items:[{parts:"Munnstykke",along:[0,0,-.06]}],cut:false,cam:{az:66,el:20}}),
    D3:made({laid:START},{items:[{parts:"Dekselpinne",along:[0,.035,0]},{turn:cover,parts:"Frontdeksel",along:[0,0,.06]},{parts:"Dekselring",along:[0,0,.085]},{parts:"Membran",along:[0,0,.04]}],cam:{az:-16,el:22}}),
    D4:made({laid:gone(START,FACE)},{items:[{parts:"Dusjknapp",along:[0,0,.08]},{parts:"Dusjfjær",along:[0,0,.05]}],cut:["Hus"],cam:{az:-28,el:30},tag:[{part:"Dusjknapp",text:"Trykk to tapper inn"}]}),
    D5:made({laid:OPEN},{items:[{parts:"O-ring gjenge",along:[-.04,0,0]},{turn:nut,parts:"Mutter",along:[-.05,0,0]}],cut:["Hus"],cam:{az:-22,el:26}}),
    D6:tubeOut(),
    D7:made({laid:STRIPPED,open:true},{items:[...fromTube("O-ring rør",[0,.03,0]),{parts:ADAPTER,along:[-.05,0,0]}],cut:["Hus"],cam:{az:-10,el:40,box:[[-.11,-.095,-.02],[.08,.02,.2]]},tag:[{part:"Adapter",text:"Samme side som slangen"}]}),
    D8:made({laid:BARE,open:true},{items:[
        {turn:thread("Justerratt",right,at(.05),{radius:.024,turns:-.5}),start:OUT},
        {parts:"Låsepinne",start:OUT,along:[0,.035,0]},
        {turn:thread("Justerratt",right,at(.062),{radius:.024,turns:6}),parts:["Justerratt","O-ring ratt","Plugg","Finskrue","O-ring finskrue"],along:[.05,0,0],start:OUT}],
      cam:{az:18,el:30},tag:[{part:"Låsepinne",text:"Liten pinne"}]}),
    D9:made({laid:BARE,apart:KNOB,open:true},{items:[{parts:"Plugg",start:OUT,along:[.035,0,0]},
        {turn:thread("Finskrue",right,at(.075),{radius:.016,turns:4,tools:[tool("Unbrako 4",at(.047),right,{roll:180})]}),parts:["Finskrue","O-ring finskrue"],start:OUT,along:[.045,0,0]}],
      cam:{az:30,el:28},tag:[{part:"Finskrue",text:"4 mm unbrako"}]}),
    D10:made({laid:BARE,apart:gone(KNOB,SCREW),open:true},{items:[...["Balansekammer","Fjær","Ventil"].map((part,i)=>({parts:part,start:OUT,along:[.07-i*.012,.022,0]})),
        ...fromTube(["Sete","O-ring ventil"],[.05,.012,0])],
      tools:[tool("Skrutrekker liten",at(-.0096),left,{pull:[.012,0,0],during:[0,.2],show:[0,.24]})],
      cam:{az:16,el:30},tag:[{part:"Sete",text:"Se sporet i setet"}]}),
    D11:made({laid:BARE,apart:gone(KNOB,SCREW,INNER),open:true},{items:[
        {turn:thread("Dyse",left,at(-.072),{radius:.018,turns:4,tools:[orificeKey]})},
        {parts:ORIFICE,start:OUT,along:[-.06,0,0]}],
      tools:[tool("Trepinne",at(-.0096),right,{pull:[-.022,0,0],during:[.45,.75],show:[.44,.8]})],
      red:[],cam:{az:-20,el:30},tag:[{part:"Dyse",text:"Skarp kant: bare tre eller myk plast"}]}),
    D12:made({laid:BARE,apart:gone(KNOB,SCREW,INNER,ORIFICE),open:true},{items:[{parts:"Arm",start:OUT,along:[0,.01,.035]},{parts:"Hylse",start:OUT,along:[.06,0,0]}],
      cam:{az:-24,el:30},tag:[{part:"Arm",text:"Bare hvis nødvendig"}]}),
    D13:made({laid:BARE,apart:gone(KNOB,SCREW,INNER,ORIFICE,LEVER),open:true},{items:[{parts:"Strømbryter",start:OUT,along:[.055,0,0]},
        {parts:VANE,along:[0,0,-.045]}],cut:["Hus"],cam:{az:36,el:30},tag:[{part:"Strømningsvinge",text:"Bare hvis den byttes"}]}),
    D14:made({laid:gone(BARE,VANE),apart:gone(KNOB,SCREW,INNER,ORIFICE,LEVER,FLOW),open:true},{items:[{parts:"Eksospinne",along:[.05,0,0]},{parts:"Eksosdeksel",along:[0,-.035,0]},{parts:"Eksosventil",along:[0,-.02,0]}],
      cam:{az:30,el:8,box:[[-.085,-.09,-.05],[.09,.055,.05]]},tag:[{part:"Eksosventil",text:"Bare hvis den byttes"}]})
  };

  /* ---------- putting together: what lies on the mat goes back, in the order of the manual ---------- */
  const AWAY=gone(HOSE,MOUTH,FACE,BUTTON,NUT,ADAPTER,["O-ring rør"]);
  const loose=gone(INNER,ORIFICE,LEVER,FLOW,KNOB,SCREW);
  Object.assign(out,{
    D15:made({laid:AWAY,apart:loose,open:true},{way:-1,items:[{parts:"Eksosventil",along:[0,-.02,0]},{parts:"Eksosdeksel",along:[0,-.035,0]},{parts:"Eksospinne",along:[.05,0,0]},
        {parts:["O-ring vinge","Strømningsvinge"],along:[0,0,-.045]}],cut:false,without:["Matte","Klosse"],cam:{az:142,el:14,box:[[-.075,-.075,-.05],[.075,.04,.02]]},extra:{keys:[]},
      tag:[dry("Ikke fett","O-ring vinge"),{part:"Strømningsvinge",text:"Pilen mot huset"}]}),
    D16:made({laid:AWAY,apart:gone(INNER,LEVER,FLOW,KNOB,SCREW),open:true},{way:-1,items:[{turn:thread("Dyse",left,at(-.072),{radius:.018,turns:3.5,tools:[orificeKey]}),parts:ORIFICE,start:OUT,along:[-.05,0,0]}],
      green:["O-ring dyse"],cam:{az:-20,el:30,box:TUBEBOX},tag:[greased("Tynt fett","O-ring dyse"),{part:"Dyse",text:"3–4 omdreininger"}]}),
    D17:made({laid:gone(HOSE,MOUTH,FACE,BUTTON,NUT),apart:gone(INNER,FLOW,KNOB,SCREW),open:true},{way:-1,items:[{parts:"O-ring rør",start:OUT,along:[0,.03,0]},{parts:ADAPTER,along:[-.05,0,0]},
        {parts:"Hylse",start:OUT,along:[.06,0,0]},{parts:"Arm",start:OUT,along:[0,.01,.035]}],green:["O-ring rør","O-ring adapter"],cut:["Hus"],
      cam:{az:-14,el:36},tag:[{part:"Arm",text:"Fire ben flatt"}]}),
    D18:made({laid:gone(HOSE,MOUTH,FACE,BUTTON,NUT),apart:gone(INNER,KNOB,SCREW),open:true},{way:-1,items:[{parts:"Strømbryter",start:OUT,along:[.055,0,0]}],
      without:["Slange","O-ring slange","Dekselring","Frontdeksel","Membran","Dusjknapp","Dusjfjær","Munnstykke"],cam:{az:180,el:52,box:TUBEBOX},tag:[{part:"Strømbryter",text:"Spissen mot rattet"},{part:"inn",text:"Slange fra høyre",pos:at(-.064)}],extra:{hold:4,keys:[]}}),
    D19:made({laid:AWAY,apart:gone(KNOB,SCREW,["Fjær","Balansekammer"]),open:true},{off:Object.fromEntries(["Ventil","Sete","O-ring ventil"].map(name=>[name,[.075,-.075,.205]])),
      without:["Hus","Klosse","Balansekammer","Låsepinne","Fjær"],cut:false,extra:{keys:[]},green:["O-ring ventil"],cam:{az:0,el:30,min:.1,box:[[.055,-.101,.19],[.115,-.065,.22]]},
      tag:[greased("Fett på og mellom O-ringene","O-ring ventil"),dry("Flat side ned mot bordet","Sete")]}),
    D20:made({laid:AWAY,apart:gone(KNOB,SCREW),open:true},{way:-1,items:[
        ...["Ventil","Sete","O-ring ventil"].map(part=>({parts:part,start:OUT,along:[.075,0,0]})),
        {parts:"Fjær",start:OUT,along:[.065,0,0]},{parts:"Balansekammer",start:OUT,along:[.06,0,0]}],
      cut:["Innløpsrør","Balansekammer"],cam:{az:0,el:40,box:TUBEBOX},extra:{slice:[0,0,-1,.14]},tag:[{part:"Arm",text:"Arm opp"},{part:"Ventil",text:"Tappene ned, ikke vri"}]}),
    D21:made({laid:AWAY,apart:["Justerratt","O-ring ratt","Finskrue","Låsepinne","Plugg"],open:true},{way:-1,items:[],
      off:{"Finskrue":[.06,-.075,.19],"O-ring finskrue":[.06,-.075,.19],"Justerratt":[.06,-.075,.19],"O-ring ratt":[.06,-.075,.19]},without:["Hus","Klosse"],
      cut:["Justerratt"],extra:{slice:[0,0,-1,.19],keys:[]},green:["O-ring ratt"],cam:{az:0,el:26,min:.1,box:[[.085,-.095,.175],[.135,-.055,.205]]},tag:[greased("Fett på O-ringen","O-ring ratt"),{part:"f",text:"Ca. 2 mm ut",pos:[.0895,-.075,.19]}]}),
    D22:made({laid:AWAY,apart:["Plugg"],open:true},{way:-1,items:[
        {turn:thread("Justerratt",right,at(.062),{radius:.024,turns:6}),parts:["Justerratt","O-ring ratt","Finskrue","O-ring finskrue"],start:OUT,along:[.05,0,0]},
        {parts:"Låsepinne",start:OUT,along:[0,.035,0]},
        {turn:thread("Justerratt",right,at(.05),{radius:.024,turns:-.5}),start:OUT}],
      cam:{az:18,el:30},tag:[{part:"Låsepinne",text:"Pinnen i, rattet litt ut"}]}),
    D23:made({laid:gone(HOSE,MOUTH,FACE,BUTTON),apart:["Plugg"]},{way:-1,items:[
        ...BUNDLE.filter(name=>name!=="Plugg").map(part=>({parts:part,along:[.11,0,0]})),
        {parts:ADAPTER,along:[-.05,0,0]},{turn:nut,parts:"Mutter",along:[-.05,0,0]},{parts:"O-ring gjenge",along:[-.04,0,0]}],
      off:Object.fromEntries(BUNDLE.filter(name=>name!=="Plugg").map(name=>[name,OUT])),cut:["Hus"],cam:{az:-16,el:40},tag:[{part:"Arm",text:"Armen mot membranen"},{part:"Mutter",text:"Moderat stramt"}]}),
    D24:made({laid:gone(HOSE,MOUTH,["Dekselpinne","Frontdeksel","Dekselring"]),apart:["Plugg"]},{way:-1,items:[{parts:"Membran",along:[0,0,.04]},{parts:"Dusjfjær",along:[0,0,.05]},{parts:"Dusjknapp",along:[0,0,.08]}],
      cut:["Hus"],cam:{az:-28,el:30}}),
    D25:made({laid:gone(HOSE,MOUTH),apart:["Plugg"]},{way:-1,items:[{parts:"Dekselring",along:[0,0,.085]},{turn:cover,parts:"Frontdeksel",along:[0,0,.06]},{parts:"Dekselpinne",along:[0,.035,0]}],
      cam:{az:-16,el:22}}),
    D26:made({apart:["Plugg"]},{way:-1,items:[{parts:"Munnstykke",along:[0,0,-.06]},{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:40,el:20}}),
    D27:{...adjusting({green:[],glow:ADJUST,cam:{az:14}}),
      tag:[{part:"Justeringsverktøy",text:"Verktøyet mellom slange og rør"},{part:"Justerratt",text:"Rattet helt ut"}]}
  });
  out.D27.have=out.D27.have.filter(name=>name!=="Plugg");

  // The knob and the screw are held up side by side here, not laid out.
  for(const name of ["Justerratt","O-ring ratt","Finskrue"])delete out.D21.place[name];

  /* The dial of the first stage's gauge is not here: the leak is what is listened for. */
  const d28=adjusting({cut:["Hus","Innløpsrør","Slange","Mutter","Adapter","Justeringsverktøy","Justeringsring"],cam:{az:0,el:18,box:[[-.155,-.075,-.05],[.075,.055,.045]]}});
  out.D28={...d28,keys:[],...turning(Math.PI*.75,["Justeringsring","Justeringsblad","Dyse","O-ring dyse"],[.12,.4],[.6,.84]),
    tag:[{part:"a",text:"1: mot klokka til det lekker",pos:[-.078,.02,0],show:[0,.5]},{part:"b",text:"2: med klokka til det stopper",pos:[-.078,.02,0],show:[.5,1]},{part:"Dyse",text:"Bladet står i sporet"}],
    hold:7,calm:.27};
  const d29=adjusting({keep:["Sugemåler rør","Sugemåler vann","Sugemåler skala"],cam:{az:52,el:18,box:[[-.11,-.085,-.11],[.095,.055,.05]]}});
  out.D29={...d29,have:d29.have.filter(name=>name!=="Munnstykke"&&name!=="Plugg"),keys:[],
    tools:[tool("Unbrako 4",[.047,0,0],right,{roll:180,turns:.25,during:[.2,.6]})],
    arrow:[{around:"Finskrue",axis:right,dir:1,at:[.068,0,0],radius:.018}],spin:there("Finskrue",right,Math.PI/2,[.2,.6]),
    tag:[{part:"Sugemåler skala",text:"2,5–3,0 mbar"},{part:"Justerratt",text:"Hold rattet"},{part:"Finskrue",text:"For høy: 1/4 ut",pos:[.085,0,0]}],hold:4,calm:.5};
  const d30=adjusting({cam:{az:14}});
  out.D30={...d30,keys:[],off:{...d30.off},
    path:[track("Justeringsblad",u=>[-.006*ramp(u,[.45,.75]),0,0])],
    arrow:[{from:[0,0,.075],to:[0,0,.044],show:[0,.4]},{from:[-.066,.03,0],to:[-.09,.03,0],show:[.45,1]}],
    tag:[{part:"Dusjknapp",text:"2 mm uten lekkasje",show:[0,.42]},{part:"Justeringsring",text:"Bladet ut av sporet først",show:[.43,1]}],hold:6,calm:.8};

  /* Every part on the mat. */
  out.Deler=made({laid:[...PARTS.filter(name=>name!=="Hus"&&name!=="Klosse")]},{cut:false,without:["Klosse"],extra:{keys:[]},
    cam:{az:0,el:62,pad:1.02,box:[[-.175,-.101,.05],[.2,-.06,.235]]},tag:[{part:"Membran",text:"Membran"},{part:"Arm",text:"Arm"},{part:"Ventil",text:"Ventil og sete"}]});

  /* ---------- the two general steps that are about this stage ---------- */
  out.B3={...made({},{cut:false,keep:["Sugemåler rør","Sugemåler vann","Sugemåler skala"],without:["Matte","Klosse","Munnstykke"],cam:{az:42,el:16,box:[[-.11,-.085,-.11],[.08,.055,.045]]},
    tag:[{part:"Sugemåler skala",text:"Les av når luften kommer"}]})};
  out.F3={...out.B3,tag:[{part:"Dusjknapp",text:"Pust rolig, så dypt"}]};
  return out;
}

const run=(from,to)=>Array.from({length:to-from+1},(_,i)=>`D${from+i}`);
export const G260={
  id:"g260",brand:"Scubapro",name:"G260",manual:"Scubapro Maintenance procedure G260, rev. 03 (april 2013)",edition:"rev. 03, 2013",code:"G260",
  checked:"Rekkefølge, dreieretninger og tall er hentet fra prosedyren.",
  rule:"Scubapros prosedyre for G260 er skrevet for utpekte teknikere med fullt kurs.",
  model:GLB,toolModel:TOOLSET,sources:SOURCES,text:()=>TEXT,scenes,
  steps:{demonter2:["Virker","Deler",...run(1,14)],montere:run(15,30)},
  sections:{D1:"Slange, munnstykke og deksel",D5:"Innløpsrøret ut",D8:"Delene i røret",D14:"Eksosventilen",D15:"2. trinn (G260)",D27:"Innstilling"},
  title:"Demontere 2. trinn (G260)",
  intro:"Etter Scubapros vedlikeholdsprosedyre for G260, rev. 03 (2013). Delelisten for akkurat din regulator avgjør hvilke deler den har. Høyre og venstre er dykkerens.",
  after:"Vask delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens».",
  together:"Smør O-ringene tynt med Christo-Lube MCG111. O-ringen til strømningsvingen skal ikke smøres. 2. trinn settes sammen og stilles inn til slutt.",
  kit:KIT,tools:TOOLS,
  layout:[{name:"Justeringsverktøy for 2. trinn",short:"Justering",parts:["Justeringsverktøy","Justeringsring","Justeringsblad"]},{name:"Dekselverktøy",parts:["Dekselverktøy"],yaw:90},
    {name:"Universalverktøy",parts:["Universalverktøy"],yaw:90},{name:"Unbrako 4 mm",parts:["Unbrako 4"]},{name:"Liten flat skrutrekker",short:"Skrutrekker",parts:["Skrutrekker liten"]}],
  faults:()=>FAULTS,stop:()=>STOP,unknown:()=>UNKNOWN,parts:OVERVIEW
};
