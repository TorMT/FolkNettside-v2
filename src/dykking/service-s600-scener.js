// The 3D of the Scubapro S600, one scene for each step of service-s600-tekst.js, on the model of
// scripts/dive-models/dykking-service-s600.mjs: the air barrel along x, the hose towards -X, the knob
// towards +X, the cover towards +Z. Lastly the pack the service page is given.
import {MANOMETER,tool,thread,add,up,down,left,right,front} from "./service-scener.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {liggFlatt,ALONG_X,FACING} from "./service-ligg.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {TOOLS_OF,bench,track,ramp,there,swing,unmarked,note,names,run} from "./service-andre-felles.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {TEXT,SOURCES,SAYS,TOOLS,KIT,FAULTS,STOP,UNKNOWN,PARTS as OVERVIEW} from "./service-s600-tekst.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

const GLB="dykking-service-s600",TOOLSET=`${GLB}-verktoy`,MODEL=TOOLS_OF(GLB);
const TOP=-.072;
const along=(a,s)=>a.map(v=>v*s);

const HOSE=["Slange","O-ring slange"],NUT=["Motmutter","O-ring mutter"],
  COVER=["Deksel ytre","Deksel midtfelt"],FACE=[...COVER,"Glideskiver","Membran"],
  STAYS=["Hus","Eksosventil","Eksosdeksel","Midtstykke","Eksospinne","Vinge","Munnstykke"],
  ORIFICE=["Dyse","O-ring dyse"],INNER=["Sete","Ventil","O-ring ventil","Fjær","Balansekammer","O-ring kammer"],
  UNIT=["Endestykke","Balanseskrue","Pustratt","Dekkskrue","O-ring skrue"],
  TUBERINGS=["O-ring rør","O-ring rør 2"],
  BARREL=["Luftrør",...ORIFICE,...INNER,"Arm",...UNIT,...TUBERINGS];
const AIRS=["Trykkluft","Trykkluft ventil"];
const PARTS=[...STAYS,...FACE,"Dekselpinne","Stoppklips",...BARREL,...NUT,...HOSE,...AIRS];
const CUT=["Hus","Deksel ytre","Deksel midtfelt","Glideskiver","Membran","Luftrør","Endestykke","Pustratt","Balansekammer","Motmutter","Slange"];
const RED=["Sete","O-ring ventil","O-ring dyse","O-ring kammer",...TUBERINGS,"O-ring skrue","O-ring mutter","O-ring slange"];
/* The middles of the parts as modelled. */
const MID={
  "Hus":[0,0,-.0021],"Membran":[0,0,.0182],"Glideskiver":[0,0,.0193],"Deksel ytre":[0,0,.0272],"Deksel midtfelt":[0,0,.0305],"Dekselpinne":[0,.0488,.021],
  "Luftrør":[-.0108,0,0],"Dyse":[-.0205,0,0],"O-ring dyse":[-.0178,0,0],"Sete":[-.0087,0,0],"Ventil":[.0056,0,0],"O-ring ventil":[.0168,0,0],"Fjær":[.0064,0,0],"Balansekammer":[.0179,0,0],"O-ring kammer":[.0118,0,0],
  "Arm":[-.0137,0,.0051],"Endestykke":[.0425,0,0],"Balanseskrue":[.0358,0,0],"Pustratt":[.0537,0,0],"Dekkskrue":[.0597,0,0],"O-ring skrue":[.0602,0,0],"Stoppklips":[.0378,0,0],"O-ring rør":[-.037,0,0],"O-ring rør 2":[.031,0,0],
  "Motmutter":[-.0477,0,0],"O-ring mutter":[-.0436,0,0],"Slange":[-.0965,-.027,0],"O-ring slange":[-.0552,0,0]
};
/* Parts that are disc or ring on edge lie down on the mat. */
const TIPS=Object.fromEntries([
  ...["O-ring dyse","O-ring ventil","O-ring kammer","O-ring skrue",...TUBERINGS,"O-ring mutter","O-ring slange","Stoppklips"].map(name=>[name,ALONG_X]),
  ...["Deksel ytre","Deksel midtfelt","Glideskiver","Membran"].map(name=>[name,FACING])]);
/* Where each part lies when it is off: [x, half its height, z]. */
const LIE={
  "Deksel ytre":[-.115,.0085,.055],"Deksel midtfelt":[-.04,.0093,.055],"Glideskiver":[.04,.0015,.055],"Membran":[.125,.003,.055],"Dekselpinne":[.175,.002,.1],"Stoppklips":[-.168,.001,.11],
  "Slange":[-.11,.04,.012],"Motmutter":[-.155,.0118,.175],"O-ring mutter":[-.165,.001,.215],"O-ring slange":[-.145,.0009,.215],
  "Dyse":[-.118,.0068,.215],"O-ring dyse":[-.092,.0008,.215],"Sete":[-.072,.0048,.215],"Ventil":[-.044,.0066,.215],"O-ring ventil":[-.018,.0008,.215],"Fjær":[0,.0042,.215],
  "Balansekammer":[.025,.0065,.215],"O-ring kammer":[.048,.0007,.215],"Endestykke":[.082,.0105,.215],"Balanseskrue":[.09,.0046,.24],"Pustratt":[.125,.0199,.215],"Dekkskrue":[.163,.0052,.215],"O-ring skrue":[.178,.0008,.215],
  "O-ring rør":[.068,.001,.175],"O-ring rør 2":[.096,.001,.175]
};
/* The table of parts: square to the camera, in rows, each row in the order of the axis. */
const TABLE={
  "Slange":[-.115,.04,-.025],"O-ring slange":[-.055,.0009,-.02],"Motmutter":[-.03,.0118,-.02],"O-ring mutter":[0,.001,-.02],"Dyse":[.033,.0068,-.02],"O-ring dyse":[.06,.0008,-.02],"Sete":[.08,.0048,-.02],
  "Ventil":[.108,.0066,-.02],"O-ring ventil":[.137,.0008,-.02],"Fjær":[.16,.0042,-.02],
  "Luftrør":[-.11,.0097,.035],"O-ring rør":[-.045,.001,.08],"O-ring rør 2":[-.02,.001,.08],"Arm":[-.004,.0097,.035],"Balansekammer":[.03,.0065,.035],"O-ring kammer":[.055,.0007,.035],"Balanseskrue":[.08,.0046,.035],"Endestykke":[.11,.0105,.035],"Pustratt":[.15,.0199,.035],
  "Dekkskrue":[-.155,.0052,.08],"O-ring skrue":[-.135,.0008,.08],"Stoppklips":[-.105,.001,.08],"Dekselpinne":[-.075,.002,.08],
  "Deksel ytre":[-.115,.0085,.15],"Deksel midtfelt":[-.035,.0093,.15],"Glideskiver":[.04,.0015,.15],"Membran":[.128,.003,.15]
};
const BARREL_AT=[.005,TOP+.02,.14];
const CUT_AT={slice:[0,0,-1,.14]};
const made=bench({model:MODEL,parts:PARTS,cuts:CUT,lie:LIE,top:TOP,groups:{barrel:{parts:BARREL,at:BARREL_AT}}});
/** How far a part that lies on the mat is from where it is mounted. */
const onMat=name=>add([LIE[name][0],TOP+LIE[name][1],LIE[name][2]],along(MID[name],-1));

/* ---------- how it works ---------- */
const HINGE=[.0038,0,.0108],DIP=.13;
function works(){
  const open=[.2,.36],close=[.66,.82],lift=u=>ramp(u,open)-ramp(u,close);
  const have=["Membran",...BARREL,...NUT,...HOSE,...AIRS];
  return {model:MODEL,have,studio:true,keys:[],subject:["Luftrør"],
    cut:["Membran","Luftrør",...ORIFICE,"Sete","Ventil","Balansekammer",...UNIT,...TUBERINGS,"O-ring kammer","O-ring ventil",...NUT,...HOSE],
    // Cut lengthwise and seen from above, with the membrane at the top and the hose from the right.
    slice:[0,-1,0,0],cam:{az:180,el:86,pad:1,min:.1,box:[[-.042,-.002,-.016],[.054,.002,.022]]},narrow:{box:[[-.036,-.002,-.016],[.046,.002,.022]]},
    path:[...["Sete","Ventil","O-ring ventil","Trykkluft ventil"].map(name=>track(name,u=>[.002*lift(u),0,0])),
      track("Membran",u=>[0,0,-.0036*lift(u)]),
      track("Arm",u=>swing(MID.Arm,HINGE,-DIP*lift(u),1))],
    spin:there("Arm",up,-DIP,open,close),
    fx:{type:"luft",pos:[-.009,-.001,-.0055],dir:[.25,0,-1],length:.026,spread:.004,size:.09,n:40,speed:.9,from:.3,to:.74},
    tag:[note("Mellomtrykk inn",[-.03,0,0]),{part:"Dyse",text:"Dyse",pos:[-.018,0,-.006]},{part:"Arm",text:"Arm",pos:[-.022,0,.014]},{part:"Sete",text:"Sete",pos:[-.0087,0,-.0046]},
      {part:"Membran",text:"Pust inn: membranen går inn",show:[.2,.66]},{part:"Membran",text:"Membran",show:[0,.199]},{part:"Membran",text:"Membran",show:[.661,1]},
      {part:"Balansekammer",text:"Balansekammer",pos:[.019,0,-.0065]},{part:"Balanseskrue",text:"Balanseskrue",pos:[.042,0,-.004]}],
    glow:[],red:[],green:[],arrow:[],tools:[],in:[],place:{},off:{},hold:8,calm:.5};
}

export function scenes(){
  const atBarrel=p=>add(p,BARREL_AT);
  const slid=(parts,move,extra={})=>[parts].flat().map(part=>({parts:part,start:BARREL_AT,along:move,...extra}));
  const held=laid=>({laid,held:["barrel"]});
  const hoseNut=thread("Slange",left,[-.062,0,0],{radius:.022,tools:[tool("Fastnøkkel",[-.062,0,0],left)]});
  const jam=thread("Motmutter",left,[-.0477,0,0],{radius:.022,tools:[tool("Mutternøkkel",[-.0477,0,0],left)]});
  const out={Virker:works()};

  /* ---------- taking apart ---------- */
  out.D1=unmarked(made({},{items:[{turn:hoseNut,parts:HOSE,along:[-.055,0,0]},{turn:jam,parts:NUT,along:[-.035,0,0]}],cut:false,cam:{az:14,el:20}}),"Slange","Motmutter");
  const A=[...HOSE,...NUT];
  out.D2=made({laid:A},{items:[{parts:"Dekselpinne",along:[0,.03,0]}],tools:[tool("Pirke",[0,.0466,.0122],down,{show:[0,.6]})],cut:false,cam:{az:-34,el:16,box:[[-.06,.0,-.02],[.06,.09,.05]]},extra:{keys:[],ghost:["Hus","Deksel ytre"]},
    tag:[{part:"Dekselpinne",text:"Ut innenfra"}]});
  out.D2={...out.D2,calm:.3};
  const B=[...A,"Dekselpinne"];
  out.D3=made({laid:B},{items:[{parts:COVER,along:[0,0,.075]},{parts:"Glideskiver",along:[0,0,.05]},{parts:"Membran",along:[0,0,.035]}],cam:{az:-22,el:22},cut:["Hus"]});
  const C=[...B,...FACE];
  out.D4=made({laid:C},{items:[{parts:"Stoppklips",along:[0,0,.045]}],cut:false,cam:{az:26,el:36},tag:[{part:"Stoppklips",text:"Klipsen"}]});
  const E=[...C,"Stoppklips"];
  const pull=made({laid:E},{carry:["barrel"],items:[{parts:BARREL,along:[.11,0,0]}],cut:["Hus"],cam:{az:-10,el:30},tag:[{part:"Arm",text:"Trykk armen ned først"}]});
  out.D5={...pull,spin:[...pull.spin,...there("Arm",up,-DIP,[0,.2])]};
  const F=[...E,...STAYS];
  out.D6=unmarked(made(held(F),{items:[{turn:thread("Endestykke",right,atBarrel([.05,0,0]),{radius:.025}),parts:UNIT,start:BARREL_AT,along:[.055,0,0]}],cut:false,cam:{az:12,el:30}}),"Endestykke");
  const G=[...F,...UNIT];
  const screwAt=add([.0642,0,0],onMat("Pustratt"));
  const unitOn=extra=>names(["Endestykke","Balanseskrue","Pustratt",...extra]);
  /* The unit on the mat: everything as it sat, round the place of the knob. */
  const assembled=Object.fromEntries(UNIT.map(name=>[name,onMat("Pustratt")]));
  const unitCam={az:18,el:28,min:.1,box:[[.07,TOP,.185],[.2,TOP+.05,.245]]};
  const rest=G.filter(name=>!UNIT.includes(name));
  out.D7=unmarked(made(held(rest),{items:["Dekkskrue","O-ring skrue"].map(part=>({parts:part,start:onMat("Pustratt"),along:[.028,0,0]})),off:assembled,tipped:false,
    tools:[tool("Stjerneskrutrekker",screwAt,right,{show:[0,.4]})],cut:false,cam:unitCam,extra:{keys:[]},tag:[{part:"Dekkskrue",text:"Dekkskrue med O-ring"}]}),"Dekkskrue");
  out.D8=made(held([...F,...UNIT]),{items:slid(INNER,[.062,0,0]),cut:["Luftrør"],extra:CUT_AT,cam:{az:-8,el:34},tag:[{part:"Balansekammer",text:"Balansekammer"},{part:"Fjær",text:"Fjær"}]});
  const H=[...F,...INNER];
  /* The knob turns clockwise off, then the screwdriver takes the balance screw clockwise out. */
  const free=made(held([...H,"Dekkskrue","O-ring skrue"]),{off:{"Endestykke":onMat("Pustratt")},items:[
    {parts:"Pustratt",start:onMat("Pustratt"),along:[.035,0,0]},{parts:"Balanseskrue",start:onMat("Pustratt"),along:[-.034,0,0]}],
    tipped:false,cut:["Endestykke"],extra:{keys:[],slice:[0,0,-1,.215]},cam:{...unitCam,az:4,el:22,box:[[.06,TOP,.2],[.2,TOP+.05,.245]]}});
  out.D9={...free,spin:[...there("Pustratt",right,-Math.PI*2,[0,.45]),...there("Balanseskrue",right,-Math.PI*2,[.5,.9])],
    tools:[tool("Skrutrekker 3 mm",add([.0468,0,0],onMat("Pustratt")),right,{turns:-.16,during:[.5,.9],show:[.45,1]})],
    arrow:[{around:"Pustratt",axis:right,dir:-1,at:screwAt,radius:.026,show:[0,.45]}],tag:[{part:"Pustratt",text:"Med klokka, av"},{part:"Balanseskrue",text:"Med klokka, ut",show:[.5,1]}]};
  const loose=[...F,...UNIT];
  const rings=(part,move,start=part)=>({parts:part,start:onMat(start),along:move});
  const poppetOff={"Ventil":onMat("Ventil"),"Balansekammer":onMat("Balansekammer")};
  out.D10=made(held([...loose,"Fjær"]),{off:poppetOff,items:[rings("Sete",[-.02,0,0],"Ventil"),rings("O-ring ventil",[0,.022,0],"Ventil"),rings("O-ring kammer",[0,.022,0],"Balansekammer")],
    cut:false,cam:{az:0,el:34,min:.1,box:[[-.095,TOP,.19],[.06,TOP+.035,.235]]},extra:{keys:[]},tag:[{part:"Sete",text:"Sete"},{part:"Ventil",text:"Ventil"}]});
  const I=[...loose,...INNER];
  out.D11=unmarked(made(held(I),{items:[{turn:thread("Dyse",left,atBarrel([-.031,0,0]),{radius:.012,tools:[tool("Universalverktøy",atBarrel([-.0307,0,0]),left)]}),parts:ORIFICE,start:BARREL_AT,along:[-.05,0,0]}],
    cut:["Luftrør"],extra:CUT_AT,cam:{az:14,el:30},tag:[{part:"Dyse",text:"Kanten mot setet: ingen hakk"}]}),"Dyse");
  out.D12=made(held([...I,...ORIFICE]),{items:slid(TUBERINGS,[0,.035,0]),red:TUBERINGS,cut:false,cam:{az:8,el:30},tag:[{part:"Luftrør",text:"Rene spor"}]});

  /* ---------- putting together ---------- */
  const OFFCASE=[...HOSE,...NUT,...FACE,"Dekselpinne","Stoppklips"];
  const vane={model:MODEL,have:STAYS,studio:true,keys:[],subject:["Hus"],off:{},place:{},in:[],arrow:[],tools:[],cut:[],red:[],green:[],glow:[],
    cam:{az:24,el:22,box:[[-.06,-.072,-.055],[.06,.046,.02]]},hold:6,calm:.5};
  out.D13={...vane,spin:there("Vinge",front,.7,[.2,.45],[.6,.85]),ghost:["Hus"],tag:[{part:"Vinge",text:"Hakket mot membranen: mest virkning"},{part:"Eksosventil",text:"Eksosventil"},{part:"Eksospinne",text:"Pinnen",side:[-1,0]}]};
  const balanceIn=made(held([...OFFCASE,...STAYS,...INNER,...ORIFICE,"Dekkskrue","O-ring skrue","Luftrør","Arm",...TUBERINGS]),{way:-1,off:{"Endestykke":onMat("Pustratt")},items:[
    {parts:"Balanseskrue",start:onMat("Pustratt"),along:[-.034,0,0]},{parts:"Pustratt",start:onMat("Pustratt"),along:[.035,0,0]}],
    tipped:false,cut:["Endestykke","Pustratt"],extra:{keys:[],slice:[0,0,-1,.215]},cam:{...unitCam,az:4,el:22,box:[[.04,TOP,.2],[.2,TOP+.05,.245]]}});
  out.D14={...balanceIn,spin:there("Balanseskrue",right,Math.PI*2,[0,.45]),tools:[tool("Skrutrekker 3 mm",add([.0468,0,0],onMat("Pustratt")),right,{turns:.16,during:[.05,.45],show:[0,.5]})],
    tag:[{part:"Balanseskrue",text:"Mot klokka, inn"}],calm:1};
  const LOOSE=[...OFFCASE,...STAYS];
  const nose=made(held([...LOOSE,...INNER,...UNIT,...TUBERINGS]),{way:-1,items:slid(ORIFICE,[-.045,0,0]),green:["O-ring dyse"],cut:["Luftrør"],
    tools:[tool("Universalverktøy",atBarrel([-.0307,0,0]),left,{turns:.16,during:[.65,.95],show:[.6,1]})],extra:CUT_AT,cam:{az:14,el:30},tag:[{part:"Dyse",text:"Skyv inn, så én omdreining",kind:"fett"}]});
  out.D15={...nose,spin:[...nose.spin,{part:"Dyse",axis:left,turns:1,at:[.65,.95]}],calm:1};
  out.D16=made(held([...LOOSE,...UNIT,...ORIFICE,"Fjær",...TUBERINGS]),{way:-1,off:poppetOff,items:[rings("Sete",[-.02,0,0],"Ventil"),rings("O-ring ventil",[0,.022,0],"Ventil"),rings("O-ring kammer",[0,.022,0],"Balansekammer")],
    green:["Sete","O-ring ventil","O-ring kammer"],cut:false,cam:{az:0,el:34,min:.1,box:[[-.095,TOP,.19],[.06,TOP+.035,.235]]},extra:{keys:[]},tag:[{part:"Ventil",text:"Nytt sete og fettede O-ringer",kind:"fett"}]});
  out.D17=made(held([...LOOSE,...UNIT]),{way:-1,items:slid(INNER,[.062,0,0]),cut:["Luftrør"],extra:CUT_AT,cam:{az:-8,el:34},tag:[{part:"Arm",text:"Føttene på armen"}]});
  out.D18=made(held(LOOSE),{way:-1,items:slid(UNIT,[.055,0,0]),cut:false,cam:{az:12,el:30}});
  const inCase=made({laid:[...HOSE,...FACE,"Dekselpinne","Stoppklips"]},{way:-1,carry:["barrel"],items:[{parts:BARREL,along:[.11,0,0]},{turn:jam,parts:NUT,along:[-.035,0,0]}],cut:["Hus"],cam:{az:-10,el:30}});
  out.D19=unmarked(inCase,"Motmutter");
  out.D20=made({laid:[...HOSE,...FACE,"Dekselpinne"]},{way:-1,items:[{parts:"Stoppklips",along:[0,0,.045]}],cut:false,cam:{az:26,el:36},tag:[{part:"Stoppklips",text:"Trykk inn"}]});
  out.D21=made({laid:HOSE},{way:-1,items:[{parts:"Membran",along:[0,0,.035]},{parts:"Glideskiver",along:[0,0,.05]},{parts:COVER,along:[0,0,.075]},{parts:"Dekselpinne",along:[0,.03,0]}],cut:["Hus"],cam:{az:-22,el:22}});
  out.D22=unmarked(made({},{way:-1,items:[{turn:hoseNut,parts:HOSE,along:[-.055,0,0]}],green:["O-ring slange"],cut:false,cam:{az:14,el:20}}),"Slange");

  /* ---------- adjusting ---------- */
  const ADJUST=["Justeringsverktøy","Justeringsring","Justeringsblad"];
  const hoseOff={"Slange":[-.033,0,0],"O-ring slange":[-.033,0,0]};
  const adjust=(extra={})=>({...made({},{cut:false,without:["Matte"],off:hoseOff,keep:ADJUST,cam:{az:14,el:16,box:[[-.135,-.075,-.05],[.075,.055,.045]]},...extra}),keys:[]});
  const quiet=adjust();
  out.D23={...quiet,spin:["Justeringsring","Justeringsblad","Dyse"].flatMap(part=>there(part,left,1.6,[.2,.7])),tag:[{part:"Justeringsring",text:"Vri til det slutter å blåse"}],hold:7,calm:.9};
  const trim=adjust({without:["Matte","Dekkskrue","O-ring skrue"],cam:{az:40,el:20,box:[[-.02,-.035,-.03],[.14,.035,.03]]},tools:[tool("Skrutrekker 3 mm",[.0468,0,0],right,{turns:.2,during:[.15,.4]})]});
  out.D24={...trim,spin:there("Balanseskrue",right,1,[.15,.4],[.6,.85]),
    arrow:[{around:"Pustratt",axis:right,dir:1,at:[.072,0,0],radius:.015,show:[.12,.42]},{around:"Pustratt",axis:right,dir:-1,at:[.072,0,0],radius:.015,show:[.58,.88]}],
    tag:[note("Mot klokka: lettere",[.072,.026,0],{show:[0,.5]}),note("Med klokka: tyngre",[.072,.026,0],{show:[.55,1]})],hold:8,calm:.3};
  out.D25=made({},{way:-1,items:[{parts:["Dekkskrue","O-ring skrue"],along:[.035,0,0]}],tools:[tool("Stjerneskrutrekker",[.0642,0,0],right,{turns:.16,during:[.6,.95],show:[.55,1]})],cut:false,cam:{az:40,el:20}});
  const column=["Sugemåler rør","Sugemåler vann","Sugemåler skala"];
  const measure=text=>({...made({},{cut:false,without:["Matte"],keep:column,cam:{az:52,el:18,box:[[-.11,-.085,-.11],[.085,.055,.04]]},tag:[{part:"Sugemåler skala",text}]}),keys:[]});
  out.D26=measure("2,5–3,5 mbar");
  out.B3=measure("Les av når luften kommer");
  out.F3={...out.B3,tag:[{part:"Deksel midtfelt",text:"Pust rolig, så dypt"}]};

  out.Deler=made({laid:PARTS.filter(name=>!AIRS.includes(name)&&!STAYS.includes(name))},{spots:TABLE,red:RED,without:STAYS,cut:false,extra:{keys:[]},
    cam:{az:0,el:66,pad:1.02,box:[[-.17,TOP,-.045],[.185,TOP+.02,.2]]},tag:[{part:"Ventil",text:"Ventil"},{part:"Balansekammer",text:"Balansekammer"},{part:"Luftrør",text:"Luftrør"},{part:"Membran",text:"Membran"}]});
  /* The air is only drawn to show how the valve works. */
  for(const [id,scene] of Object.entries(out))if(id!=="Virker")scene.have=scene.have.filter(name=>!AIRS.includes(name));
  return liggFlatt(out,TIPS);
}

export const S600={
  id:"s600",brand:"Scubapro",name:"S600",manual:"Scubapro reparasjonsguide 2003 (S600)",edition:"2003",code:"S600",
  checked:"Rekkefølge, dreieretninger, verktøy og åpningsmotstand er hentet fra guiden. Den er gammel: verkstedets gjeldende rutine går foran.",
  rule:"Scubapros guide er skrevet for Scubapro-verksteder.",
  model:GLB,toolModel:TOOLSET,sources:SOURCES,text:()=>TEXT,scenes,says:SAYS,dealers:[],toolsSource:"[S600] s. 2.",
  steps:{demonter2:["Virker","Deler",...run(1,12)],montere:run(13,26)},
  sections:{D1:"Slange og deksel",D5:"Luftrøret ut",D7:"Delene i røret",D13:"2. trinn (S600): kontroll og deler",D19:"Huset",D23:"Innstilling"},
  title:"Demontere 2. trinn (S600)",
  intro:"Etter Scubapros reparasjonsguide fra 2003, for S600 med løst balansekammer bak fjæra. S600 med kammer i rattet og S550 med plugg er litt annerledes. Høyre og venstre er dykkerens.",
  after:"Rengjør og tørk delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens».",
  together:"Sete, O-ring på ventil og dyse og de bevegelige O-ringene byttes. Dysa og balanseskruen stilles til slutt.",
  kit:KIT,tools:TOOLS,
  layout:[{name:"O-ringkrok",parts:["O-ringkrok"]},{name:"Universalverktøy",short:"Universal",parts:["Universalverktøy"]},{name:"Mutternøkkel",parts:["Mutternøkkel"],yaw:90},{name:"Skrutrekker 3 mm",short:"3 mm",parts:["Skrutrekker 3 mm"]},
    {name:"Stjerneskrutrekker",short:"Stjerne",parts:["Stjerneskrutrekker"]},{name:"Justeringsverktøy",short:"Justering",parts:["Justeringsverktøy","Justeringsring","Justeringsblad"]}],
  faults:()=>FAULTS,stop:()=>STOP,unknown:()=>UNKNOWN,parts:OVERVIEW
};
