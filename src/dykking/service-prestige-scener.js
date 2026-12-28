// The 3D of the Mares Prestige, one scene for each step of service-prestige-tekst.js, on the model of
// scripts/dive-models/service-andre-mares.mjs: the valve along x with the hose towards -X, the front
// towards +Z and the mouthpiece -Z. Lastly the pack the service page is given.
import {MANOMETER} from "./service-scener.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {TOOLSET,LEVER,SEAT,HOSE,FACE,greased,track,there,maker,specOf,inSeat,works,WORK_TAGS,seating,effort,
  tool,thread,names,left,right,front,progress} from "./service-mares-felles.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {TEXT,SOURCES,TOOLS,KIT,FAULTS,STOP,UNKNOWN,PARTS as OVERVIEW} from "./service-prestige-tekst.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const GLB="dykking-service-prestige";
const POPPET=["Stamme","Ventilkopp","Gummipute","Fjær"],CORE=["Innsats",...POPPET,...LEVER],CONNECTOR=["Kobling","O-ring kobling"],SPACER=["Avstandsring","O-ring ring"],
  PLUG=["Plugg","O-ring plugg"],MOUTH=["Strips","Munnstykke"],FLAP=["Lukepinne","Luke"],RING=["Gjengering","Dusjknapp"],FRONT=["Pinnedeksel",...RING,"Membranring",...FACE];
const PARTS=["Hus",...CORE,...CONNECTOR,...SEAT,...SPACER,...PLUG,...FRONT,"Eksosventil",...FLAP,...HOSE,...MOUTH];
const CUT=["Hus","Innsats","Kobling","Avstandsring","Gjengering","Dusjknapp","Slange","Slangebeskytter","Plugg","O-ring plugg"];

/* Where each part lies on the mat: [x, half its height, z]. */
const LIE={
  "Hus":[-.115,.047,-.018],"Gjengering":[-.021,.044,-.018],"Membran":[.066,.04,-.018],"Slange":[.152,.036,-.018],
  "Membranring":[-.12,.041,.068],"Dusjknapp":[-.047,.03,.068],"Munnstykke":[.02,.018,.068],"Luke":[.08,.004,.068],"Slangebeskytter":[.13,.013,.068],"Mutter 1. trinn":[.172,.009,.068],
  "Kobling":[-.142,.01,.135],"Sete":[-.11,.006,.135],"Innsats":[-.072,.011,.135],"Fjær":[-.036,.005,.135],"Stamme":[0,.004,.135],"Ventilkopp":[.028,.006,.135],"Arm":[.06,.013,.135],
  "Avstandsring":[.098,.014,.135],"Plugg":[.133,.009,.135],"Strips":[.172,.019,.135],
  "O-ring slange":[-.155,.005,.19],"O-ring kobling":[-.133,.009,.19],"O-ring sete":[-.112,.006,.19],"O-ring ring":[-.088,.01,.19],"O-ring plugg":[-.063,.007,.19],"Gummipute":[-.042,.004,.19],
  "Skive":[-.022,.005,.19],"Låsemutter":[-.003,.003,.19],"Pinnedeksel":[.018,.004,.19],"Lukepinne":[.064,.004,.19],"Eksosventil":[.125,.006,.19]
};
/* The lip stays on its seat and the disc on the diaphragm. */
const follow=(name,host,off)=>{LIE[name]=[LIE[host][0]+off[0],LIE[host][1]+off[1],LIE[host][2]+off[2]]};
follow("Setekant","Sete",[.0082,0,0]);follow("Membranskive","Membran",[0,0,-.0032]);

const made=maker(specOf(GLB,PARTS,CUT),LIE);
const without=(list,...groups)=>list.filter(name=>!groups.flat().includes(name));
const HELD=[-.05,0,0],held=(list,by=HELD)=>Object.fromEntries(list.map(name=>[name,by]));
/* where the insert is worked on, outside the case, and where its loose valve parts wait */
const OUT=[.016,.05,.082],BENCHED=[.01,-.02,.1];
const at=(point,off)=>point.map((v,i)=>v+off[i]);
const WRENCH=[-.0611,0,0],HOSENUT=[-.0737,0,0],NUT=[-.0129,0,0],END=[-.1532,-.0628,0],ALONG=[.31,.95,0],PAD=[-.0497,0,0],RINGAT=[0,0,.0255];

const endNut=thread("Mutter 1. trinn",ALONG,END,{radius:.015,tools:[tool("Nøkkel 14",END,ALONG,{roll:180})]});
const hoseNut=thread("Slange",left,HOSENUT,{radius:.017,tools:[tool("Nøkkel 17",HOSENUT,left,{roll:30}),tool("Nøkkel 17 til",WRENCH,left,{still:true,roll:-40})]});
const connector=thread("Kobling",left,WRENCH,{radius:.017,turns:3,tools:[tool("Nøkkel 17",WRENCH,left)]});
const nut=(turns,off=[0,0,0])=>thread("Låsemutter",right,at(NUT,off),{radius:.012,turns,tools:[tool("Nøkkel 5,5",at(NUT,off),right,{roll:-90})]});
const ring=thread("Gjengering",front,RINGAT,{radius:.052,turns:1,tools:[tool("Ringnøkkel",RINGAT,front)]});
const plug=thread("Plugg",right,[.047,0,0],{radius:.015,turns:3,tools:[tool("Unbrako 6",[.0455,0,0],right,{roll:180})]});
const holder=(off=[0,0,0],extra={})=>tool("Fjærverktøy",at(PAD,off),left,extra);

/* The socket through the plug hole, turning the locknut a little either way, with the button pressed. */
const lever=(laid,tag)=>{
  const out=[.08,.4],back=[.55,.85],end=[.058,0,0];
  const base=made({laid},{cut:["Hus","Innsats","Gjengering","Dusjknapp","Membranring","Membran","Membranskive","Pinnedeksel"],cam:{az:0,el:52,box:[[-.06,-.012,-.035],[.1,.02,.035]]}});
  return {...base,keys:[],tools:[tool("Pipe 5,5",[-.0104,0,0],right,{turns:.12,during:out})],
    spin:there("Låsemutter",right,Math.PI/2,out,back),
    arrow:[{around:"Låsemutter",axis:right,dir:1,at:end,radius:.012,show:out},{around:"Låsemutter",axis:right,dir:-1,at:end,radius:.012,show:back}],
    path:["Dusjknapp","Membran","Membranskive"].map(name=>track(name,u=>[0,0,-.002*(progress(u,out)-progress(u,back))])),tag,hold:7,calm:.3};
};

/* The seat is turned a quarter either way in the connector, and the lever height checked again. */
const trim=()=>{
  const inn=[.12,.34],out=[.58,.82],end=[-.116,0,0];
  const base=made({},{without:[...without(PARTS,CONNECTOR,SEAT),"Matte"],off:held(CONNECTOR),cut:["Kobling","Sete","Setekant"],
    cam:{az:-14,el:24,min:.1,box:[[-.18,-.05,-.025],[-.08,.025,.025]]}});
  return {...base,have:names([...base.have,...SEAT]),keys:[],tools:[tool("Unbrako 5",[-.1158,0,0],left)],
    off:held([...CONNECTOR,...SEAT]),spin:SEAT.flatMap(name=>[...there(name,left,-Math.PI/2,inn),...there(name,left,Math.PI/2,out)]),
    arrow:[{around:"Sete",axis:left,dir:-1,at:end,radius:.015,show:inn},{around:"Sete",axis:left,dir:1,at:end,radius:.015,show:out}],
    tag:[{part:"Sete",text:"1/4 inn: tyngre",pos:[-.118,.017,0],show:[0,.45]},{part:"Sete",text:"1/4 ut: lettere",pos:[-.118,.017,0],show:[.5,1]}],hold:8,calm:.25};
};

export function scenes(){
  const START=[...MOUTH,...FLAP],NOHOSE=[...START,...HOSE],
    NOFRONT=[...NOHOSE,...FRONT],NOCONNECTOR=[...NOFRONT,...CONNECTOR,...SEAT,...SPACER],CASEONLY=[...NOCONNECTOR,...CORE],
    BARE=[...CASEONLY,"Eksosventil"],ALL=[...BARE,...PLUG];
  /* the case with nothing in it but what a step needs */
  const BENCH=without(PARTS,CORE),CLEAR=PARTS.filter(name=>!CORE.includes(name));
  const insert=(laid,options)=>made({laid},{off:held(CORE,OUT),...options});
  const out={
    Virker:works({model:`${GLB}+${TOOLSET}`,have:["Hus","Innsats","Stamme","Ventilkopp","Gummipute",...CONNECTOR,...SEAT,...LEVER,...SPACER,...PLUG,...FACE,"Slange","Mutter 1. trinn","O-ring slange"],
      cut:["Hus","Innsats","Kobling","O-ring kobling","Sete","O-ring sete","Avstandsring","O-ring ring","Stamme","Skive","Låsemutter","Slange","O-ring slange","Membran","Membranskive","Plugg","O-ring plugg"],
      air:["Trykkluft"],moving:["Stamme","Ventilkopp","Gummipute","Skive","Låsemutter"],fx:{pos:[-.031,-.001,-.006],dir:[.3,0,-1],length:.024},
      tags:[...WORK_TAGS,{part:"Avstandsring",text:"Avstandsring",pos:[-.053,0,-.0125]},{part:"Innsats",text:"Luft til munnstykket",pos:[-.031,0,-.014],show:[.25,1]}]}),
    D1:made({},{items:[{turn:endNut,parts:"Mutter 1. trinn",along:[.011,.034,0]}],cut:false,cam:{az:8,el:18,box:[[-.19,-.1,-.035],[-.06,.035,.035]]},
      tag:[{part:"Mutter 1. trinn",text:"14 mm"}]}),
    D2:made({},{items:[{parts:"Strips",along:[0,0,-.045]},{parts:"Munnstykke",along:[0,0,-.06]}],
      tools:[tool("Sidekutter",[0,.019,-.0385],[0,.6,-.8],{show:[0,.18]})],cut:false,cam:{az:128,el:14},tag:[{part:"Strips",text:"Klipp stripsen",show:[0,.3]}]}),
    D3:made({laid:MOUTH},{items:[{parts:"Lukepinne",along:[-.05,0,0]},{parts:"Luke",along:[0,-.035,0]}],cut:false,cam:{az:-20,el:-4,pad:1.3},tag:[{part:"Luke",text:"Pinnen ut først"}]}),
    D4:{...made({laid:START},{cut:false,cam:{az:14,el:24,box:[[-.15,-.04,-.04],[.04,.04,.04]]}}),keys:[],
      path:[track("Slangebeskytter",u=>[-.024*progress(u,[.15,.75]),0,0])],arrow:[{from:[-.085,.028,0],to:[-.118,.028,0]}],hold:4,calm:.9,
      tag:[{part:"Slangebeskytter",text:"Skyv bakover"}]},
    D5:made({laid:START},{items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:8,el:28}}),
    D6:made({laid:NOHOSE},{items:[{parts:"Pinnedeksel",along:[0,.02,.035]}],cut:false,cam:{az:-20,el:40},tag:[{part:"Pinnedeksel",text:"Byttes"}]}),
    D7:made({laid:[...NOHOSE,"Pinnedeksel"]},{items:[{turn:ring,parts:RING,along:[0,0,.06]}],cut:false,cam:{az:-18,el:30},tag:[{part:"Gjengering",text:"B-44"}]}),
    D8:made({laid:[...NOHOSE,"Pinnedeksel",...RING]},{items:[{parts:["Membranring",...FACE],along:[0,0,.055]}],cut:["Hus"],cam:{az:-24,el:30}}),
    D9:made({laid:NOFRONT,inside:inSeat(LIE)},{items:[{turn:connector,parts:[...CONNECTOR,...SEAT],along:[-.055,0,0]},{parts:SPACER,along:[-.03,0,0]}],
      cam:{az:-10,el:30}}),
    D10:(()=>{
      const s=made({laid:NOCONNECTOR},{cut:["Hus"],cam:{az:-22,el:40,box:[[-.07,-.03,-.035],[.06,.05,.13]]}});
      /* first further into the case, then out of its open front */
      const way=u=>{const a=progress(u,[.08,.3]),b=progress(u,[.36,.9]);return [.016*a*(1-b)+OUT[0]*b,OUT[1]*b,OUT[2]*b]};
      return {...s,keys:[],path:CORE.map(name=>track(name,way)),arrow:[{size:.6,from:[-.075,0,0],to:[-.05,0,0],show:[0,.3]}],
        tag:[{part:"Innsats",text:"Trykk inn og ta ut"}],hold:7,calm:.95};
    })(),
    D11:insert(BENCH,{items:[{turn:nut(4,OUT),parts:"Låsemutter",start:OUT,along:[.02,0,.03]},{parts:"Skive",start:OUT,along:[.02,0,.026]},{parts:"Arm",start:OUT,along:[0,0,.045]}],
      tools:[holder(OUT)],without:["Hus"],cut:false,cam:{az:8,el:40,pad:1.25,box:[[-.075,.02,.06],[.06,.075,.14]]},tag:[{part:"Fjærverktøy",text:"B-6",pos:at([-.085,0,0],OUT)}]}),
    D12:insert([...CLEAR,...LEVER],{items:[{parts:"Innsats",start:OUT,along:[.05,0,0]}],tools:[holder(OUT)],without:["Hus"],cut:false,
      cam:{az:0,el:30,box:[[-.075,.02,.06],[.085,.075,.11]]},tag:[{part:"Fjær",text:"Hold en hånd over"}]}),
    D13:(()=>{const s=made({},{items:[{parts:"Eksosventil",along:[0,-.028,0]}],without:PARTS.filter(name=>!["Hus","Eksosventil"].includes(name)).concat("Matte"),
      cut:["Hus"],cam:{az:-10,el:6,min:.1,box:[[-.055,-.08,-.02],[.065,-.012,.01]]},extra:{slice:[0,0,-1,-.002]},tag:[{part:"Eksosventil",text:"Trekk den ut"}]});delete s.place.Eksosventil;return {...s,keys:[]}})(),
    D14:(()=>{
      const s=made({laid:without(PARTS,"Stamme","Ventilkopp","Gummipute")},{without:["Hus"],cut:false,
        cam:{az:0,el:26,min:.1,box:[[-.085,-.045,.085],[.05,0,.115]]}});
      const beside=(x,span)=>u=>at(BENCHED,[x*progress(u,span),0,0]);
      return {...s,have:names([...s.have,"Stamme","Ventilkopp","Gummipute"]),keys:[],off:held(["Stamme"],BENCHED),
        path:[track("Gummipute",beside(-.024,[.1,.45])),track("Ventilkopp",beside(.034,[.55,.9]))],
        tag:[{part:"Gummipute",text:"Puta ut først"},{part:"Ventilkopp",text:"Så koppen",show:[.55,1]}],hold:6,calm:.95};
    })(),
    D15:(()=>{
      const s=made({laid:without(PARTS,CONNECTOR,SEAT)},{off:held(CONNECTOR),
        items:[{turn:thread("Sete",left,[-.117,0,0],{radius:.014,turns:5,tools:[tool("Unbrako 5",[-.1158,0,0],left)]}),parts:SEAT,start:HELD,along:[-.04,0,0]}],
        without:["Hus"],cut:["Kobling"],cam:{az:-12,el:24},tag:[{part:"Sete",text:"Fem omdreininger ut"}]});
      return s;
    })(),
    D16:made({laid:without(BARE,PLUG)},{items:[{turn:plug,parts:PLUG,along:[.04,0,0]}],cut:false,cam:{az:42,el:24},tag:[{part:"Plugg",text:"6 mm unbrako"}]}),

    /* ---------- putting together ---------- */
    D17:made({laid:ALL},{cut:false,extra:{keys:[]},green:["O-ring slange","O-ring kobling","O-ring sete","O-ring ring","O-ring plugg"],
      cam:{az:0,el:44,min:.1,box:[[-.165,-.101,.17],[-.05,-.085,.205]]},tag:[greased("Christo-Lube MCG 111","O-ring sete")]}),
    D18:{...made({},{way:-1,items:[{parts:"Eksosventil",along:[0,-.028,0]}],without:PARTS.filter(name=>!["Hus","Eksosventil"].includes(name)).concat("Matte"),
      tools:[tool("Sidekutter",[0,-.0352,-.002],[.85,-.15,.5],{show:[.62,1]})],cut:["Hus"],cam:{az:-10,el:6,min:.1,box:[[-.055,-.08,-.02],[.065,-.012,.01]]},
      extra:{slice:[0,0,-1,-.002]},tag:[{part:"Eksosventil",text:"Klipp stammen til halv lengde"}]}),keys:[]},
    D19:(()=>{
      const rest=without(PARTS,"Stamme","Ventilkopp","Gummipute");
      const s=made({laid:rest},{way:-1,off:held(["Stamme"],BENCHED),without:["Hus"],cut:false,
        items:[{parts:"Ventilkopp",start:BENCHED,along:[.034,0,0]},{parts:"Gummipute",start:BENCHED,along:[-.024,0,0]}],
        cam:{az:0,el:26,min:.1,box:[[-.085,-.045,.085],[.05,0,.115]]},tag:[{part:"Gummipute",text:"Ny pute"}]});
      return {...s,keys:[]};
    })(),
    D20:(()=>{
      const s=made({laid:without(PARTS,POPPET)},{way:-1,without:["Hus"],cut:false,
        items:[{parts:POPPET,start:BENCHED,along:[.04,0,0]}],tools:[holder(BENCHED)],
        cam:{az:0,el:26,min:.1,box:[[-.085,-.045,.085],[.085,0,.115]]}});
      return {...s,keys:[]};
    })(),
    D21:insert([...BENCH,...LEVER],{way:-1,items:[{parts:"Innsats",start:OUT,along:[.05,0,0]}],tools:[holder(OUT)],without:["Hus"],cut:false,
      cam:{az:0,el:30,box:[[-.075,.02,.06],[.085,.075,.11]]}}),
    D22:insert([...BENCH,"Skive","Låsemutter"],{way:-1,items:[{parts:"Arm",start:OUT,along:[0,0,.045]}],tools:[holder(OUT)],without:["Hus"],cut:false,
      cam:{az:8,el:40,box:[[-.075,.02,.06],[.06,.075,.14]]}}),
    D23:{...insert(BENCH,{way:-1,items:[{parts:"Skive",start:OUT,along:[.02,0,.026]},{turn:nut(7.5,OUT),parts:"Låsemutter",start:OUT,along:[.02,0,.03]}],
      tools:[holder(OUT)],without:["Hus"],cut:false,cam:{az:8,el:40,pad:1.25,box:[[-.075,.02,.06],[.06,.075,.14]]},tag:[{part:"Låsemutter",text:"7–8 omdreininger"}]}),keys:[]},
    D24:(()=>{
      const OUT_=[HELD[0]-.035,0,0],s=made({},{way:-1,off:{...held(["Kobling"]),...held(["Sete","Setekant"],OUT_)},without:[...without(PARTS,CONNECTOR,SEAT),"Matte"],cut:false,
        items:[{parts:"O-ring sete",start:OUT_,along:[-.018,0,0]},{parts:"O-ring kobling",start:HELD,along:[.022,0,0]}],green:["O-ring sete","O-ring kobling"],
        cam:{az:14,el:22,min:.1,box:[[-.2,-.025,-.025],[-.065,.025,.025]]},tag:[greased("O-ring 2050","O-ring kobling"),greased("O-ring 2025","O-ring sete")]});
      return {...s,keys:[]};
    })(),
    D25:(()=>{
      const s=seating(made,without(PARTS,CONNECTOR,SEAT,"Hus"),5,.0025,"2: 5 omdreininger ut");
      return {...s,have:without(s.have,["Hus"]),tools:[tool("Unbrako 5",[-.1158,0,0],left,{show:[.5,1]})]};
    })(),
    D26:(()=>{
      const s=made({laid:[...NOCONNECTOR]},{cut:["Hus"],cam:{az:-22,el:40,box:[[-.07,-.03,-.035],[.06,.05,.13]]}});
      const way=u=>{const a=progress(u,[.08,.62]),b=progress(u,[.7,.92]);return [OUT[0]*(1-a)+.016*a*(1-b),OUT[1]*(1-a),OUT[2]*(1-a)]};
      return {...s,keys:[],path:CORE.map(name=>track(name,way)),tag:[{part:"Innsats",text:"Ny O-ring 2068"}],hold:7,calm:.95};
    })(),
    D27:{...made({laid:NOFRONT,inside:inSeat(LIE)},{way:-1,items:[{parts:SPACER,along:[-.03,0,0]},{turn:connector,parts:[...CONNECTOR,...SEAT],along:[-.055,0,0]}],
      cam:{az:-10,el:16,box:[[-.11,-.045,-.04],[.05,.06,.062]]},tag:[{part:"Kobling",text:"8 Nm"}]}),keys:[]},
    D28:made({laid:[...START,...FRONT,...PLUG]},{way:-1,items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:8,el:28}}),
    D29:{...made({laid:START},{cut:false,keep:MANOMETER,without:["Matte",...FRONT,...PLUG],tools:[tool(MANOMETER,[-.1575,-.0768,0],left,{roll:180})],
      cam:{az:10,el:10,box:[[-.25,-.165,-.03],[.04,.065,.03]]},tag:[{part:"Manometer hus",text:"9,8–10,2 bar"},{part:"Slange",text:"DFC-porten: 4–4,5 Nm",pos:[-.14,-.03,0]}]}),keys:[]},
    D30:made({laid:[...START,"Pinnedeksel",...RING,...PLUG]},{way:-1,items:[{parts:["Membranring",...FACE],along:[0,0,.055]}],cut:["Hus"],cam:{az:-24,el:30},
      tag:[{part:"Membranskive",text:"Metallskiven mot armen"}]}),
    D31:made({laid:[...START,"Pinnedeksel",...PLUG]},{way:-1,items:[{turn:ring,parts:RING,along:[0,0,.06]}],cut:false,cam:{az:-18,el:30},tag:[{part:"Gjengering",text:"B-44"}]}),
    D32:made({laid:[...START,...PLUG]},{way:-1,items:[{parts:"Pinnedeksel",along:[0,.02,.035]}],cut:false,cam:{az:-20,el:40,pad:1.35},tag:[{part:"Pinnedeksel",text:"Nytt",side:[-.8,-.7]}]}),
    D33:lever([...START,...PLUG],[{part:"Pipe 5,5",text:"5,5 mm gjennom plugghullet",pos:[.075,0,0]},{part:"Dusjknapp",text:"Luft ved ca. 2 mm"}]),
    D34:{...made({laid:START},{way:-1,items:[{turn:plug,parts:PLUG,along:[.04,0,0]}],cut:false,cam:{az:42,el:24,box:[[-.1,-.07,-.05],[.11,.075,.05]]},tag:[{part:"Plugg",text:"Ny O-ring 2068"}]}),keys:[]},
    D35:effort(made,"2,8–3,5 cm vannsøyle",[{part:"Dusjknapp",text:"Les av idet mellomtrykket faller"}]),
    D36:trim(),
    D37:{...made({laid:FLAP},{cut:false,without:["Matte"],cam:{az:146,el:14,pad:1.3,box:[[-.11,-.065,-.07],[.06,.045,.035]]},
      tag:[{part:"Munnstykke",text:"Sug: ingen luft inn",pos:[0,0,-.066]},{part:"Dusjknapp",text:"Tømt med dusjen"}]}),keys:[],hold:3,calm:.5},
    D38:made({},{way:-1,items:[{parts:"Luke",along:[0,-.035,0]},{parts:"Lukepinne",along:[-.05,0,0]},{parts:"Munnstykke",along:[0,0,-.06]},{parts:"Strips",along:[0,0,-.075]}],
      cut:false,cam:{az:-20,el:-2},tag:[{part:"Strips",text:"Ny strips",show:[.7,1]}]}),
    B3:effort(made,"Les av når luften kommer"),
    F3:effort(made,"2,8–3,5 cm vannsøyle",[{part:"Dusjknapp",text:"Pust rolig, så dypt"}])
  };
  /* Every part on the mat. */
  out.Deler=made({laid:PARTS},{cut:false,extra:{keys:[]},cam:{az:0,el:62,pad:1.02,box:[[-.17,-.101,-.04],[.19,-.06,.2]]},
    red:["Pinnedeksel","Gummipute","Låsemutter","O-ring slange","O-ring kobling","O-ring sete","O-ring ring","O-ring plugg","Strips","Eksosventil"],
    tag:[{part:"Sete",text:"Sete",side:[0,-1]},{part:"Innsats",text:"Innsats",side:[0,-1]},{part:"Arm",text:"Arm",side:[0,-1]},{part:"Membran",text:"Membran",side:[0,-1]},{part:"Gummipute",text:"Gummipute",side:[0,-1]}]});
  return out;
}

const run=(from,to)=>Array.from({length:to-from+1},(_,i)=>`D${from+i}`);
export const PRESTIGE={
  id:"prestige",brand:"Mares",name:"Prestige",manual:"Mares Lab, Prestige (2018, revidert 2020)",edition:"2018, rev. 2020",code:"PRE",
  checked:"Rekkefølge og tall er hentet fra manualen.",
  rule:"Mares setter service av Prestige til autoriserte teknikere.",
  model:GLB,toolModel:TOOLSET,sources:SOURCES,text:()=>TEXT,scenes,
  steps:{demonter2:["Virker","Deler",...run(1,16)],montere:run(17,38)},
  sections:{D1:"Utvendig",D6:"Fronten",D10:"Innsatsen",D17:"2. trinn (Prestige)",D29:"Innstilling"},
  title:"Demontere 2. trinn (Prestige)",
  intro:"Etter Mares Labs servicemanual for Prestige (2018, revidert 2020). Kontroll hvert år eller etter 100 dykk, full overhaling annethvert år. Rover er bygget likt, men har sin egen manual.",
  after:"Vask delene før du setter noe sammen igjen. Metall kan i ultralyd med avkalker eller tynnet hvit eddik, gummi og plast vaskes i varmt vann med mild såpe. Se fanen «Vask og O2-rens».",
  together:"Smør de nye O-ringene tynt med fett. Setet skrus til stopp og 5 omdreininger ut, armen stilles, og til slutt finjusteres setet.",
  kit:KIT,tools:TOOLS,toolsSource:"[PRE] s. S2–S11",
  says:{navn:"Det Mares sier om Prestige",gjor:"Gummi og plast vaskes i varmt vann med mild såpe. Metall går i ultralyd med avkalker eller tynnet hvit eddik og børstes med nylonbørste. Fettet på O-ringene er Christo-Lube MCG 111 eller tilsvarende.",
    se:"Manualens vaskeoppskrift sier ikke hvor mye oksygen regulatoren tåler. Spør Mares-forhandleren og få svaret skriftlig.",feil:"Regne 2. trinnet som godkjent for oksygen fordi det er vasket.",kilde:"[PRE] s. S5–S11."},
  layout:[{name:"Fastnøkkel 14 mm",short:"14 mm",parts:["Nøkkel 14"],yaw:90},{name:"Fastnøkkel 17 mm",short:"17 mm",parts:["Nøkkel 17"],yaw:90},{name:"Fastnøkkel 17 mm",short:"17 mm",parts:["Nøkkel 17 til"],yaw:90},
    {name:"Nøkkel til frontringen (B-44)",short:"B-44",parts:["Ringnøkkel"]},{name:"Verktøy som holder fjæra (B-6)",short:"B-6",parts:["Fjærverktøy"]},
    {name:"Nøkkel 5,5 mm",short:"5,5 mm",parts:["Nøkkel 5,5"],yaw:90},{name:"Pipe 5,5 mm",parts:["Pipe 5,5"]},{name:"Unbrako 5 mm",parts:["Unbrako 5"]},
    {name:"Unbrako 6 mm",parts:["Unbrako 6"]},{name:"Plastverktøy",parts:["Plastverktøy"]},{name:"Sidekutter",parts:["Sidekutter"]}],
  faults:()=>FAULTS,stop:()=>STOP,unknown:()=>UNKNOWN,parts:OVERVIEW
};
