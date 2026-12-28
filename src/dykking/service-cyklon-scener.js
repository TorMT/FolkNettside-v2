// The 3D of the Poseidon Cyklon, one scene for each step of service-cyklon-tekst.js, on the model of
// scripts/dive-models/dykking-service-cyklon.mjs: the tube along x, the hose and the valve towards -X, the
// diaphragm house towards +X, the mouthpiece towards -Z. Lastly the pack the service page is given.
import {MANOMETER,tool,thread,up,down,left,right,front} from "./service-scener.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {liggFlatt,ALONG_X} from "./service-ligg.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {TOOLS_OF,bench,track,ramp,there,swing,unmarked,note,add,names,run} from "./service-andre-felles.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {TEXT,SOURCES,SAYS,TOOLS,KIT,FAULTS,STOP,UNKNOWN,PARTS as OVERVIEW} from "./service-cyklon-tekst.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const GLB="dykking-service-cyklon",TOOLSET=`${GLB}-verktoy`,MODEL=TOOLS_OF(GLB);

const HOSE=["Slange","Slangemutter","O-ring slange"],MOUTH=["Munnstykke","Strips"],
  HOUSE=["Membranhus","Membran","Frontdeksel","Dusjknapp","Låsering stor","Eksosdeksel","Eksosmembran","Låsering liten"],
  PISTON=["Gummiplate","Stempel","Stempelstang","Fjær"],SEAT=["Ventilsete","Setekant","O-ring sete"],ROD=["Stang","Låsepinne"],
  VALVE=["Ventilhus","Ejektorhylse",...SEAT,...PISTON,...ROD];
const PARTS=["Rør","O-ring rør inn","O-ring rør ut","Koblingsring",...HOSE,...MOUTH,...HOUSE,...VALVE,"Trykkluft"];
const CUT=["Rør","Koblingsring","Ventilhus","Ejektorhylse","Ventilsete","Setekant","Membranhus","Membran","Frontdeksel","Dusjknapp","Låsering stor","Eksosdeksel","Eksosmembran","Låsering liten",
  "Slange","Slangemutter","O-ring slange","O-ring rør inn","O-ring rør ut","O-ring sete","Munnstykke","Strips"];
const TOP=-.066;
/* Where each part lies when it is off: [x, half its height, z]. */
const LIE={
  "Slange":[-.12,.036,-.022],"Slangemutter":[-.0884,.0622,-.022],"Munnstykke":[.13,.0165,.01],"Strips":[.17,.0155,.005],"Koblingsring":[-.145,.0078,.135],
  "Frontdeksel":[-.128,.0062,.062],"Dusjknapp":[-.085,.0088,.04],"Membran":[-.05,.0126,.062],"Eksosdeksel":[.03,.0072,.062],"Eksosmembran":[.104,.0007,.062],
  "Låsering liten":[.15,.001,.055],"Låsering stor":[.152,.001,.075],"Membranhus":[.158,.0366,.135],"Rør":[.02,.015,.035],"O-ring rør ut":[.09,.001,.14],"O-ring rør inn":[.128,.001,.14],
  "O-ring slange":[-.172,.001,.02],"O-ring sete":[-.135,.0008,.232],"Ventilsete":[-.105,.0063,.232],"Setekant":[-.0921,.0041,.232],"Gummiplate":[-.078,.0046,.232],
  "Stempel":[-.06,.0058,.232],"Stempelstang":[-.04,.0032,.232],"Fjær":[-.018,.0049,.232],"Ventilhus":[.022,.0143,.232],"Ejektorhylse":[.072,.0116,.232],"Låsepinne":[.098,.0029,.232],"Stang":[.14,.0114,.232]
};
/* The house and the valve are worked on at their own places on the mat. */
/* The discs lie down on the mat. */
const TIPS=Object.fromEntries(["Frontdeksel","Membran","Eksosdeksel","Eksosmembran","Låsering liten","Låsering stor","Koblingsring","Dusjknapp",
  "O-ring rør inn","O-ring rør ut","O-ring sete","O-ring slange"].map(name=>[name,ALONG_X]));
/* The table of parts: square to the camera, in rows, each row in the order of the axis. */
const TABLE={
  "Slange":[-.128,.036,-.012],"Slangemutter":[-.0964,.0622,-.012],"O-ring slange":[-.046,.001,-.012],"Koblingsring":[-.02,.0078,-.012],"Ventilsete":[.018,.0063,-.012],"Setekant":[.042,.0041,-.012],
  "O-ring sete":[.06,.0008,-.012],"Gummiplate":[.074,.0046,-.012],"Stempel":[.092,.0058,-.012],"Stempelstang":[.113,.0032,-.012],"Fjær":[.134,.0049,-.012],
  "Ventilhus":[-.138,.0143,.05],"Ejektorhylse":[-.09,.0116,.05],"Låsepinne":[-.062,.0029,.05],"Stang":[-.016,.0114,.05],
  "O-ring rør inn":[.035,.001,.05],"Rør":[.092,.015,.05],"O-ring rør ut":[.155,.001,.05],"Munnstykke":[-.13,.0165,.135],"Strips":[-.082,.0155,.115],
  "Låsering liten":[-.04,.001,.115],"Eksosdeksel":[.02,.0072,.115],"Eksosmembran":[.093,.0007,.115],"Membranhus":[-.11,.0366,.195],
  "Membran":[-.028,.0126,.195],"Frontdeksel":[.05,.0062,.195],"Låsering stor":[.128,.001,.195],"Dusjknapp":[.128,.0088,.195]
};
const HOUSE_AT=[-.012,-.026,.135],VALVE_AT=[-.035,-.047,.135];
const CUT_AT={slice:[0,0,-1,.135]};
const made=bench({model:MODEL,parts:PARTS,cuts:CUT,lie:LIE,top:TOP,groups:{house:{parts:HOUSE,at:HOUSE_AT},valve:{parts:VALVE,at:VALVE_AT}}});

/* The middles of the parts as modelled, for the moves that swing them. */
const MID={"Gummiplate":[-.03735,0,0],"Stempel":[-.0326,0,0],"Stempelstang":[-.0241,0,0],"Fjær":[-.0304,0,0],"Låsepinne":[-.02,.002,.0007],"Stang":[.0118,.0047,.0004]};
const EDGE=[-.0385,-.004,0],BALL=[-.0303,0,0],TILT=-.14;
const along=(a,s)=>a.map(v=>v*s);
const shift=(name,at)=>add(LIE[name]?[LIE[name][0],TOP+LIE[name][1],LIE[name][2]]:[0,0,0],along(at,-1));
/** How far a part that lies on the mat is from where it is mounted, given its middle. */
const onMat=(name,middle)=>shift(name,middle);

/* ---------- how it works ---------- */
const ASSEMBLED=[...PARTS];
/** The membrane goes first, the rod only when the clearance is taken up, and with it the piston tilts. */
function motion(open=[.16,.3],close=[.66,.8]){
  const lag=([a,b])=>[a+.07,b+.06],first=[open,close],second=[lag(open),[close[0]-.05,close[1]-.05]];
  const dia=u=>ramp(u,first[0])-ramp(u,first[1]),lift=u=>ramp(u,second[0])-ramp(u,second[1]);
  const tilt=name=>track(name,u=>swing(MID[name],EDGE,TILT*lift(u)));
  return {
    path:[...PISTON,"Låsepinne"].map(tilt).concat(
      track("Stang",u=>[-.0008*lift(u),-.0013*lift(u),0]),
      track("Membran",u=>[-.0032*dia(u),0,0])),
    spin:[...[...PISTON,"Låsepinne"].flatMap(name=>there(name,front,TILT,...second)),...there("Stang",front,.039,...second)]
  };
}
function works(){
  return {model:MODEL,have:ASSEMBLED,studio:true,keys:[],subject:["Rør"],cut:CUT,
    cam:{az:0,el:3,pad:1,min:.1,box:[[-.076,-.04,-.004],[.084,.038,.004]]},narrow:{box:[[-.062,-.038,-.004],[.076,.036,.004]]},
    ...motion(),
    fx:{type:"luft",pos:[-.0375,.0046,.001],dir:[1,.02,0],length:.062,spread:.004,size:.14,n:46,speed:.8,from:.34,to:.68},
    tag:[{part:"Trykkluft",text:"Mellomtrykk inn",pos:[-.069,0,0]},{part:"Ventilsete",text:"Sete",pos:[-.043,-.006,0],side:[1,1]},{part:"Stempel",text:"Stempelet vipper",pos:[-.033,-.005,0],show:[.34,.7]},
      {part:"Stempel",text:"Stempel",pos:[-.033,-.005,0],show:[0,.339]},{part:"Stang",text:"Stang",pos:[-.0004,.0052,0]},{part:"Membran",text:"Pust inn: membranen går inn",pos:[.064,.022,0],show:[.14,.68]},
      {part:"Membran",text:"Innåndingsmembran",pos:[.064,.022,0],show:[0,.139]},note("Utpust",[.049,-.026,0],{show:[.78,1]}),note("Ca. 1 mm klaring",[-.019,.001,0],{show:[0,.24]})],
    glow:[],red:["Setekant"],green:[],arrow:[],tools:[],in:[],place:{},off:{},hold:9,calm:.5};
}

export function scenes(){
  const HOSED=HOSE,OPENED=[...HOSE],nut=thread("Slangemutter",left,[-.0715,0,0],{radius:.018,tools:[tool("Fastnøkkel 17",[-.0715,0,0],left)]});
  const ringTurn=(turns=2)=>thread("Koblingsring",left,[-.048,0,0],{radius:.026,turns});
  const seatAt=add([-.0655,0,0],VALVE_AT);
  const seatTurn=thread("Ventilsete",left,seatAt,{radius:.013,turns:4,tools:[tool("Skrutrekker 8,5",seatAt,left)]});
  const slid=(parts,move,start,extra={})=>[parts].flat().map(part=>({parts:part,start,along:move,...extra}));
  const atHouse=p=>add(p,HOUSE_AT),atValve=p=>add(p,VALVE_AT);
  const HOUSESIDE={"Låsering liten":[-.028,.018,0],"Eksosdeksel":[-.045,0,0],"Eksosmembran":[-.062,0,0]};
  const out={Virker:works()};

  /* ---------- taking apart ---------- */
  out.D1=unmarked(made({},{items:[{turn:nut,parts:HOSE,along:[-.045,0,0]}],cut:false,cam:{az:16,el:22}}),"Slangemutter");
  out.D2=made({laid:HOSED},{carry:["house"],items:[{parts:HOUSE,along:[.06,0,0]}],cut:false,cam:{az:24,el:24}});
  out.D3=made({laid:HOSED,held:["house"]},{items:[...slid("Låsering liten",[-.02,.028,0],HOUSE_AT),...slid("Eksosdeksel",HOUSESIDE["Eksosdeksel"],HOUSE_AT),...slid("Eksosmembran",HOUSESIDE["Eksosmembran"],HOUSE_AT)],
    tools:[tool("Skrutrekker liten",atHouse([.0418,.0185,0]),[-.5,.87,0],{show:[0,.3]})],cut:false,cam:{az:-58,el:26}});
  const INNERHOUSE=["Låsering liten","Eksosdeksel","Eksosmembran"];
  out.D4=made({laid:[...HOSED,...INNERHOUSE],held:["house"]},{items:slid("Låsering stor",[.04,.022,0],HOUSE_AT),
    tools:[tool("Syl",atHouse([.0668,.0338,0]),[.45,.89,0],{show:[0,.45]})],red:[],cut:false,cam:{az:56,el:26}});
  out.D5=made({laid:[...HOSED,...INNERHOUSE,"Låsering stor"],held:["house"]},{items:[...slid(["Frontdeksel","Dusjknapp"],[.05,0,0],HOUSE_AT),...slid("Membran",[.04,0,0],HOUSE_AT)],
    cut:["Membranhus"],extra:CUT_AT,cam:{az:42,el:28},tag:[{part:"Dusjknapp",text:"Knappen blir sittende"}]});
  const OPENHOUSE=[...HOSED,...HOUSE];
  out.D6=unmarked(made({laid:OPENHOUSE},{carry:["valve"],items:[{turn:ringTurn(),parts:"Koblingsring",along:[-.04,0,0]},{parts:VALVE,along:[-.092,0,0]}],
    cut:["Rør"],cam:{az:-8,el:22},tag:[{part:"Stang",text:"Stangen følger etter"}]}),"Koblingsring");
  const APART=[...OPENHOUSE,"Koblingsring"];
  out.D7=made({laid:APART,held:["valve"]},{items:[{parts:"Strips",along:[0,0,-.035]},{parts:"Munnstykke",along:[0,0,-.055]},{parts:"O-ring rør ut",along:[.03,0,0]}],
    tools:[tool("Avbiter",[.0145,0,-.0265],[.8,.3,-.5],{show:[0,.18]})],cut:false,cam:{az:128,el:28}});
  const BARE=[...APART,...MOUTH,"O-ring rør ut"];
  const pinOut=made({laid:BARE,held:["valve"]},{items:[...slid("Låsepinne",[0,.02,.02],VALVE_AT),...slid("Stang",[.035,.012,0],VALVE_AT),{parts:"O-ring rør inn",along:[-.03,0,0]}],
    cut:["Rør"],cam:{az:14,el:30}});
  out.D8={...pinOut,spin:[...pinOut.spin,{part:"Låsepinne",axis:front,turns:.25,at:[0,.12]}],tag:[{part:"Låsepinne",text:"Vri 90° og trekk ut"}]};
  const FREE=[...BARE,...ROD,"O-ring rør inn"];
  out.D9=made({laid:FREE,held:["valve"]},{items:[{turn:seatTurn},...slid(SEAT,[-.035,0,0],VALVE_AT)],red:["Setekant"],cut:["Ventilhus"],extra:CUT_AT,cam:{az:-22,el:30},tag:[{part:"Setekant",text:"Legg kanten opp"}]});
  out.D10=made({laid:[...FREE,...SEAT],held:["valve"]},{items:slid(PISTON,[-.045,0,0],VALVE_AT),cut:["Ventilhus","Ejektorhylse"],extra:CUT_AT,cam:{az:-14,el:30},tag:[{part:"Gummiplate",text:"Gummiplaten blir på"}]});
  const EMPTY=[...FREE,...SEAT,...PISTON];
  const twist=made({laid:[...EMPTY.filter(name=>name!=="O-ring sete")],held:["valve"]},{apart:[],items:[{parts:"O-ring sete",start:onMat("Ventilsete",[-.0529,0,0]),along:[0,.022,0]}],cut:false,cam:{az:-10,el:40,box:[[-.16,TOP,.12],[.04,TOP+.04,.245]]}});
  out.D11={...twist,keys:[],spin:there("Ejektorhylse",right,.6,[.45,.65],[.75,.95]),tag:[{part:"Ejektorhylse",text:"Kan vris, går ikke fritt"},{part:"O-ring sete",text:"O-ringen av"}]};

  /* ---------- putting together ---------- */
  const LOOSE=[...HOSE,...MOUTH,...HOUSE,"Koblingsring","O-ring rør inn","O-ring rør ut"];
  const valveLaid=[...SEAT,...PISTON,...ROD];
  out.D12=made({laid:[...LOOSE,...valveLaid],held:["valve"]},{way:-1,items:slid("Ejektorhylse",[.04,0,0],VALVE_AT),cut:["Ejektorhylse"],extra:CUT_AT,cam:{az:16,el:28},tag:[{part:"Ejektorhylse",text:"Spaltene svært små",side:[0,-1]}]});
  out.D13=made({laid:[...LOOSE,...valveLaid.filter(name=>name!=="O-ring sete")],held:["valve"]},{way:-1,items:[{parts:"O-ring sete",start:onMat("Ventilsete",[-.0529,0,0]),along:[0,.022,0]}],
    green:["O-ring sete"],cut:false,cam:{az:4,el:34,min:.1,box:[[-.155,TOP,.215],[-.085,TOP+.03,.245]]},extra:{keys:[]},tag:[{part:"O-ring sete",text:"Ny O-ring"}]});
  /* The piston on the mat, tilted on its ball joint. */
  const oiled=made({laid:[...LOOSE,...valveLaid],held:["valve"]},{cut:false,green:["Stempel"],cam:{az:0,el:12,min:.09,box:[[-.075,TOP,.22],[-.03,TOP+.014,.245]]},extra:{keys:[]},tag:[{part:"Stempel",text:"Olje på kuleleddet",kind:"fett"}]});
  // Held a little clear of the mat, so the tilt does not take it into it.
  out.D14={...oiled,path:[track("Stempel",u=>add(swing(MID.Stempel,BALL,.35*Math.sin(u*Math.PI*4)),[0,.0022,0]))],
    spin:[...there("Stempel",front,.35,[0,.12],[.13,.25]),...there("Stempel",front,-.35,[.26,.37],[.38,.5]),...there("Stempel",front,.35,[.5,.62],[.63,.75]),...there("Stempel",front,-.35,[.76,.87],[.88,1])],hold:6,calm:.12};
  const plate=onMat("Stempel",MID.Stempel);
  out.D15=made({laid:[...LOOSE,...valveLaid],held:["valve"]},{way:-1,items:[{parts:"Gummiplate",start:plate,along:[-.022,0,0]}],
    tools:[tool("Syl",add([-.0381,.0035,0],plate),[-.75,.66,0],{show:[0,.4]})],cut:false,green:["Gummiplate"],cam:{az:-20,el:26,min:.09,box:[[-.1,TOP,.22],[-.035,TOP+.03,.245]]},extra:{keys:[]},
    tag:[{part:"Gummiplate",text:"Gammel av, ny på"}]});
  out.D16=made({laid:[...LOOSE,...SEAT,...ROD],apart:["Gummiplate"],held:["valve"]},{way:-1,items:[{parts:"Fjær",start:plate,along:[.035,0,0]}],
    off:{"Gummiplate":plate,"Stempel":plate,"Stempelstang":plate},cut:false,cam:{az:0,el:28,min:.09,box:[[-.085,TOP,.22],[.005,TOP+.02,.245]]},extra:{keys:[]},tag:[{part:"Fjær",text:"Litt olje",kind:"fett"}]});
  out.D17=made({laid:[...LOOSE,...SEAT,...ROD],held:["valve"]},{way:-1,items:slid(PISTON,[-.045,0,0],VALVE_AT),cut:["Ventilhus","Ejektorhylse"],extra:CUT_AT,cam:{az:-14,el:28},tag:[{part:"Stempelstang",text:"Flat side av stammen opp",side:[0,-1]}]});
  /* On the drift the housing is pushed down over the piston, twice. */
  const pressed=u=>ramp(u,[.1,.28])-ramp(u,[.34,.46])+ramp(u,[.52,.66]);
  const drift=made({laid:[...LOOSE,...SEAT,...ROD],held:["valve"]},{cut:["Ventilhus","Ejektorhylse"],cam:{az:-4,el:20,min:.1,box:[[-.13,-.08,.11],[-.04,-.02,.16]]},
    tools:[tool("Dor",atValve([-.0383,0,0]),left),tool("Dorkloss",atValve([-.0383,0,0]),left),tool("O-ringkrok",atValve([-.02,0,.001]),front,{show:[.7,1],pull:[0,0,.03],during:[.7,.85]})],extra:{keys:[],...CUT_AT}});
  out.D18={...drift,path:["Ventilhus","Ejektorhylse"].map(name=>track(name,u=>[.007*(1-pressed(u)),0,0])),hold:8,calm:1,
    tag:[{part:"Ventilhus",text:"Trykk huset ned mot doren"},{part:"Dor",text:"Dor i kloss"},{part:"O-ringkrok",text:"Hold gjennom hullet",show:[.72,1]}]};
  out.D19=made({laid:[...LOOSE,...ROD],held:["valve"]},{way:-1,items:[{turn:seatTurn},...slid(SEAT,[-.035,0,0],VALVE_AT)],red:["Setekant"],green:["O-ring sete"],cut:["Ventilhus"],extra:CUT_AT,
    tools:[tool("O-ringkrok",atValve([-.02,0,.001]),front,{show:[0,.75]})],cam:{az:-22,el:30},tag:[{part:"O-ring sete",text:"Fett O-ring og gjenger",kind:"fett"}]});
  const pinIn=made({laid:[...LOOSE],held:["valve"]},{way:-1,items:[...slid("Stang",[.035,.012,0],VALVE_AT),...slid("Låsepinne",[0,.02,.02],VALVE_AT)],cut:["Ventilhus","Ejektorhylse"],extra:CUT_AT,cam:{az:14,el:30}});
  out.D20={...pinIn,spin:[...pinIn.spin,{part:"Låsepinne",axis:front,turns:-.25,at:[.78,1]}],tag:[{part:"Låsepinne",text:"Vri 90°: låst"}]};
  out.D21=made({laid:[...HOSE,...HOUSE,"Koblingsring","O-ring rør inn"],held:["valve"]},{way:-1,items:[{parts:"O-ring rør ut",along:[.03,0,0]},{parts:"Munnstykke",along:[0,0,-.055]},{parts:"Strips",along:[0,0,-.035]}],
    green:["O-ring rør ut"],cut:false,cam:{az:128,el:28},tag:[{part:"O-ring rør ut",text:"O-ring og olje",kind:"fett"}]});
  out.D22=unmarked(made({laid:[...HOSE,...HOUSE]},{way:-1,carry:["valve"],items:[{parts:"O-ring rør inn",along:[-.03,0,0]},{parts:VALVE,along:[-.092,0,0]},{turn:ringTurn(),parts:"Koblingsring",along:[-.04,0,0]}],
    green:["O-ring rør inn"],cut:["Rør"],cam:{az:-8,el:22},tag:[{part:"Rør",text:"Hakket mot kilen"}]}),"Koblingsring");

  /* Held upright, the diaphragm end up: everything is swung a quarter turn about the middle of the tube. */
  const upright=PARTS.filter(name=>![...HOSE,...HOUSE,"Trykkluft"].includes(name));
  const middles={"Rør":[0,0,-.0075],"Koblingsring":[-.0478,0,0],"Ventilhus":[-.0455,0,0],"Ejektorhylse":[-.0235,0,0],"Ventilsete":[-.053,0,0],"Setekant":[-.039,0,0],"O-ring sete":[-.0435,0,0],...MID,
    "O-ring rør inn":[-.0428,0,0],"O-ring rør ut":[.0428,0,0],"Munnstykke":[0,0,-.038],"Strips":[.0007,0,-.0265]};
  const stand=Object.fromEntries(upright.map(name=>[name,swing(middles[name],[0,0,0],Math.PI/2)]));
  const seatUp=[0,-.066,0];
  out.D23={model:MODEL,have:upright,studio:true,keys:[],subject:["Rør"],off:stand,place:{},in:[],arrow:[],red:["Setekant"],green:[],glow:[],
    cut:["Rør","Koblingsring","Ventilhus","Ejektorhylse","Ventilsete","Munnstykke","Strips"],
    spin:[...upright.map(name=>({part:name,axis:front,turns:-.25,at:[2,3]})),{part:"Ventilsete",axis:down,turns:2,at:[.1,.85]},{part:"Setekant",axis:down,turns:2,at:[.1,.85]}],
    tools:[tool("Skrutrekker 8,5",seatUp,down,{turns:.16,during:[.1,.85]})],
    cam:{az:0,el:6,box:[[-.04,-.13,-.01],[.04,.06,.01]]},tag:[note("Stangtoppen i flukt med rørenden",[0,.046,0],{side:[-1,0]}),{part:"Ventilsete",text:"Skru setet"}],hold:6,calm:1};

  out.D24=made({laid:[...HOSE,...HOUSE.filter(name=>name!=="Dusjknapp")]},{way:-1,items:[{parts:"Dusjknapp",start:add([-.128,TOP+.034,.062],[-.0701,0,0]),along:[.035,0,0]}],
    spots:{"Frontdeksel":[-.128,.034,.062]},
    tipped:false,cut:false,cam:{az:66,el:22,min:.12,box:[[-.16,TOP,.025],[-.095,TOP+.07,.1]]},extra:{keys:[]},tag:[{part:"Dusjknapp",text:"Knappen i dekselet"}]});
  out.D25=made({laid:[...HOSE,"Låsering stor",...INNERHOUSE],held:["house"]},{way:-1,items:[...slid("Membran",[.045,0,0],HOUSE_AT),...slid(["Frontdeksel","Dusjknapp"],[.055,0,0],HOUSE_AT)],
    cut:["Membranhus"],extra:CUT_AT,cam:{az:42,el:28},tag:[{part:"Membranhus",text:"Sporet: rent og uten fett",kind:"torr",side:[0,1]}]});
  out.D26=made({laid:[...HOSE,...INNERHOUSE],held:["house"]},{way:-1,items:slid("Låsering stor",[.028,0,0],HOUSE_AT),
    tools:[tool("Presseverktøy",atHouse([.0672,0,0]),right,{pull:[-.001,0,0],during:[0,.9]})],cut:false,cam:{az:50,el:22},tag:[{part:"Låsering stor",text:"Til det klikker"}]});
  out.D27=made({laid:[...HOSE],held:["house"]},{way:-1,items:[...slid("Eksosmembran",HOUSESIDE["Eksosmembran"],HOUSE_AT),...slid("Eksosdeksel",HOUSESIDE["Eksosdeksel"],HOUSE_AT),...slid("Låsering liten",[-.02,.028,0],HOUSE_AT)],
    cut:false,cam:{az:-58,el:26}});
  out.D28=made({laid:[...HOSE]},{way:-1,carry:["house"],items:[{parts:HOUSE,along:[.06,0,0]}],cut:["Rør","Membranhus","Membran","Frontdeksel","Eksosdeksel","Eksosmembran"],cam:{az:14,el:20},tag:[{part:"Stang",text:"Stangen inn i styringen",pos:[.045,0,0]}]});
  out.D29=made({laid:[...HOSE]},{cut:false,cam:{az:-34,el:20},tag:[note("Tommelen her",[-.066,0,0]),{part:"Munnstykke",text:"Sug lett: holder i 5 s"}]});
  out.D30=unmarked(made({},{way:-1,items:[{turn:nut,parts:HOSE,along:[-.045,0,0]}],green:["O-ring slange"],cut:false,cam:{az:16,el:22},tag:[{part:"O-ring slange",text:"Fett",kind:"fett"}]}),"Slangemutter");

  /* ---------- adjusting ---------- */
  const gauge=tool(MANOMETER,[-.137,-.056,0],left,{roll:180});
  const onBench=text=>({...made({},{cut:false,without:["Matte"],tools:[gauge],cam:{az:6,el:8,box:[[-.245,-.165,-.04],[.085,.04,.04]]},tag:[{part:"Manometer skive",text}]}),keys:[]});
  out.D31=onBench("5000: 11,5–12,0 bar. 300: 12–12,5");
  /* Cut open with the hose off: the seat goes in and out, and with it the play at the rod. */
  const turns=[[.12,.38],[.6,.86]],nudge=u=>ramp(u,turns[0])-2*ramp(u,turns[1]);
  const clear=made({laid:[...HOSE]},{cut:CUT,without:["Matte"],cam:{az:0,el:5,min:.1,box:[[-.096,-.022,-.004],[.012,.022,.004]]},tools:[tool("Skrutrekker 8,5",[-.0662,0,0],left)],extra:{keys:[]}});
  const seatSpin=name=>[{part:name,axis:left,turns:-.4,at:turns[0]},{part:name,axis:left,turns:.8,at:turns[1]},{part:name,axis:left,turns:-.4,at:[1,1]}];
  out.D32={...clear,keys:[],path:["Ventilsete","Setekant","O-ring sete",...PISTON,"Låsepinne"].map(name=>track(name,u=>[.0009*nudge(u),0,0])),
    spin:["Ventilsete","Setekant"].flatMap(seatSpin),
    arrow:[{around:"Ventilsete",axis:left,dir:-1,at:[-.075,0,0],radius:.016,show:turns[0]},{around:"Ventilsete",axis:left,dir:1,at:[-.075,0,0],radius:.016,show:turns[1]}],
    tag:[note("Ca. 1 mm klaring",[-.019,.001,0]),note("For liten: med klokka",[-.078,.02,0],{show:[0,.5]}),note("For stor: mot klokka",[-.078,.02,0],{show:[.55,1]})],hold:8,calm:.25};
  out.D33=onBench("5000: ca. 10 bar. 300: 10–12,5");
  const eject=made({laid:[...MOUTH]},{cut:false,without:["Matte"],cam:{az:158,el:16,min:.1,box:[[-.05,-.03,-.03],[.04,.03,.01]]},tools:[tool("Skrutrekker 3,5",[-.012,.0098,-.0062],[.42,-.12,-.9],{turns:.12,during:[.35,.6]})],extra:{keys:[],ghost:["Rør"]}});
  out.D34={...eject,keys:[],spin:there("Ejektorhylse",right,.5,[.35,.6],[.75,.95]),path:[track("Dusjknapp",u=>[-.003*(ramp(u,[.05,.14])-ramp(u,[.2,.3])),0,0])],
    tag:[{part:"Ejektorhylse",text:"Vinduet høyest mulig",side:[-1,1]},{part:"Dusjknapp",text:"Trykk og slipp",show:[0,.32]},note("Skrutrekker gjennom siden",[.012,-.014,-.04],{show:[.3,1]})],hold:7,calm:.5};
  const done=made({},{items:[{turn:ringTurn(.25),parts:[]}],cut:false,cam:{az:-24,el:22}});
  out.D35=unmarked({...done,keys:[],cam:{az:-24,el:22,box:[[-.08,-.04,-.04],[.085,.04,.02]]},tools:[],tag:[{part:"Koblingsring",text:"Stram moderat"},{part:"Dusjknapp",text:"Tøm med dusjen",side:[0,-1]}]},"Koblingsring");

  const table=made({laid:PARTS.filter(name=>name!=="Trykkluft")},{spots:TABLE,red:["O-ring slange","O-ring sete","O-ring rør inn","O-ring rør ut","Gummiplate"],cut:false,extra:{keys:[]},cam:{az:0,el:66,pad:1.02,box:[[-.17,TOP,-.035],[.185,TOP+.02,.23]]},
    tag:[{part:"Stang",text:"Stang"},{part:"Stempel",text:"Stempel"},{part:"Ventilsete",text:"Sete"},{part:"Membran",text:"Innåndingsmembran"}]});
  // The membrane lies flat too in the table, and the house stays as it is, seen from above.
  out.Deler=table;

  out.B3={...made({},{cut:false,without:["Matte"],keep:["Sugemåler rør","Sugemåler vann","Sugemåler skala"],cam:{az:56,el:14,box:[[-.12,-.07,-.11],[.085,.05,.04]]},tag:[{part:"Sugemåler skala",text:"Les av når luften kommer"}]}),keys:[]};
  out.F3={...out.B3,tag:[{part:"Dusjknapp",text:"Pust rolig, så dypt"}]};
  // The air drawn in the hose is only there to show how the valve works.
  for(const [id,made] of Object.entries(out))if(id!=="Virker")made.have=made.have.filter(name=>name!=="Trykkluft");
  // In D24 the cover stands on its edge to take the button.
  return liggFlatt(out,TIPS,{D24:["Frontdeksel"]});
}

const VALVESTEPS=run(12,35);
export const CYKLON={
  id:"cyklon",brand:"Poseidon",name:"Cyklon 5000 / 300",manual:"Poseidon servicemanual 1999 (Cyklon 5000 og 300)",edition:"1999",code:"POS",
  checked:"Rekkefølge, klaring, prøvetrykk og verktøymål er hentet fra manualen. Den er gammel: verkstedets gjeldende rutine går foran.",
  rule:"Poseidons manual er skrevet for Poseidon-verksteder.",
  warn:["Cyklon hører til Poseidons eget 1. trinn.","Ikke bland med et annet 1. trinn uten at et Poseidon-verksted har kontrollert kombinasjonen (manualen fra 1999, s. 46)."],
  model:GLB,toolModel:TOOLSET,sources:SOURCES,text:()=>TEXT,scenes,says:SAYS,dealers:["cyklon"],toolsSource:"[POS] s. 48–56.",
  steps:{demonter2:["Virker","Deler",...run(1,11)],montere:VALVESTEPS},
  sections:{D1:"Slangen og membranhuset",D6:"Ventilen ut av røret",D9:"Delene i ventilen",D12:"2. trinn (Cyklon): ventilen",D21:"Røret",D24:"Membranhuset",D29:"Tetthetsprøve og slange",D31:"Innstilling"},
  title:"Demontere 2. trinn (Cyklon 5000 / 300)",
  intro:"Etter Poseidons servicemanual fra 1999, for Cyklon 5000 og Cyklon 300. De er like i oppbygning. Prøvetrykkene er forskjellige, og står ved hvert tall. Høyre og venstre er dykkerens.",
  after:"Vask delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens».",
  together:"Alle O-ringer og gummiplaten byttes (sett 3551). 2. trinnet prøves tett og stilles inn til slutt.",
  kit:KIT,tools:TOOLS,
  layout:[{name:"17 mm fastnøkkel",parts:["Fastnøkkel 17"],yaw:90},{name:"Liten skrutrekker",short:"Skrutrekker",parts:["Skrutrekker liten"]},{name:"Skrutrekker 8,5 mm",short:"8,5 mm",parts:["Skrutrekker 8,5"]},
    {name:"Skrutrekker 3,5 mm",short:"3,5 mm",parts:["Skrutrekker 3,5"]},{name:"Syl",parts:["Syl"]},{name:"O-ringkrok",parts:["O-ringkrok"]},{name:"Dor i kloss",short:"Dor",parts:["Dor","Dorkloss"]},{name:"Presseverktøy",parts:["Presseverktøy"],yaw:90}],
  faults:()=>FAULTS,stop:()=>STOP,unknown:()=>UNKNOWN,parts:OVERVIEW
};
