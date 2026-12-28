// The 3D of the Mares Abyss 22 Navy II, one scene for each step of service-abyss-tekst.js, on the model of
// scripts/dive-models/service-andre-mares.mjs: the valve along x with the hose towards -X, the cover
// towards +Z and the mouthpiece -Z. Lastly the pack the service page is given.
import {MANOMETER} from "./service-scener.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {TOOLSET,LEVER,POPPET,SEAT,HOSE,FACE,greased,track,there,maker,specOf,inSeat,works,WORK_TAGS,seating,effort,
  tool,thread,names,left,right,front,progress} from "./service-mares-felles.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {TEXT,SOURCES,TOOLS,KIT,FAULTS,STOP,UNKNOWN,PARTS as OVERVIEW} from "./service-abyss-tekst.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const GLB="dykking-service-abyss";
const CASE=["Hus","Bypassrør"],CONNECTOR=["Kobling","O-ring kobling"],COVER=["Deksel","Dusjknapp"],PLUG=["Plugg","O-ring plugg"],MOUTH=["Strips","Munnstykke"];
const PARTS=[...CASE,...POPPET,...CONNECTOR,...SEAT,...LEVER,...PLUG,...COVER,"Klemring","Klemskrue","Eksosventil","Eksosdeksel",...HOSE,...MOUTH,...FACE];
const CUT=["Hus","Bypassrør","Kobling","Deksel","Dusjknapp","Slange","Slangebeskytter","Plugg","O-ring plugg"];

/* Where each part lies on the mat: [x, half its height, z]. */
const LIE={
  "Hus":[-.103,.042,-.018],"Deksel":[.008,.042,-.018],"Eksosdeksel":[.122,.0196,-.018],
  "Klemring":[-.115,.047,.068],"Membran":[-.018,.04,.068],"Munnstykke":[.056,.018,.068],"Slange":[.135,.036,.068],
  "Kobling":[-.14,.01,.135],"Sete":[-.107,.006,.135],"Fjær":[-.078,.005,.135],"Stamme":[-.042,.006,.135],"Arm":[0,.013,.135],"Plugg":[.036,.009,.135],
  "Slangebeskytter":[.085,.013,.135],"Mutter 1. trinn":[.176,.009,.135],"Strips":[.14,.019,.135],
  "O-ring slange":[-.155,.005,.19],"O-ring kobling":[-.133,.009,.19],"O-ring sete":[-.112,.006,.19],"O-ring plugg":[-.09,.007,.19],"Gummipute":[-.068,.004,.19],
  "Skive":[-.047,.005,.19],"Låsemutter":[-.026,.003,.19],"Klemskrue":[.008,.004,.19],"Eksosventil":[.052,.006,.19]
};
/* The lip stays on its seat, the disc on the diaphragm and the button in the cover. */
const follow=(name,host,off)=>{LIE[name]=[LIE[host][0]+off[0],LIE[host][1]+off[1],LIE[host][2]+off[2]]};
follow("Setekant","Sete",[.0082,0,0]);follow("Membranskive","Membran",[0,0,-.0032]);follow("Dusjknapp","Deksel",[.0079,0,.005]);
/* The bypass tube is brazed to the case. */
follow("Bypassrør","Hus",[-.0182,0,-.012]);

const made=maker(specOf(GLB,PARTS,CUT),LIE);
const gone=(...groups)=>groups.flat();
const without=(list,...groups)=>list.filter(name=>!groups.flat().includes(name));
const HELD=[-.05,0,0],held=list=>Object.fromEntries(list.map(name=>[name,HELD]));
const WRENCH=[-.0611,0,0],HOSENUT=[-.0737,0,0],NUT=[-.0129,0,0],SCREW=[-.0128,.046,.0186];

const hoseNut=thread("Slange",left,HOSENUT,{radius:.017,tools:[tool("Nøkkel 17",HOSENUT,left,{roll:30}),tool("Nøkkel 17 til",WRENCH,left,{still:true,roll:-40})]});
const connector=thread("Kobling",left,WRENCH,{radius:.017,turns:3,tools:[tool("Nøkkel 17",WRENCH,left)]});
const nut=turns=>thread("Låsemutter",right,NUT,{radius:.012,turns,tools:[tool("Nøkkel 5,5",NUT,right,{roll:-90})]});
const screw=thread("Klemskrue",left,SCREW,{radius:.009,turns:4,tools:[tool("Skrutrekker liten",SCREW,left)]});
const plug=thread("Plugg",right,[.047,0,0],{radius:.015,turns:3,tools:[tool("Unbrako 4 mm",[.0455,0,0],right,{roll:180})]});
const holder=(extra={})=>tool("Fjærverktøy",[-.0497,0,0],left,extra);

/* The socket through the plug hole, turning the locknut a little either way, with the button pressed. */
const lever=(laid,tag)=>{
  const out=[.08,.4],back=[.55,.85],at=[.058,0,0];
  const base=made({laid},{cut:["Hus","Bypassrør","Deksel","Dusjknapp","Membran","Membranskive","Klemring","Klemskrue"],cam:{az:0,el:52,box:[[-.06,-.012,-.035],[.1,.02,.035]]}});
  return {...base,keys:[],tools:[tool("Pipe 5,5",[-.0104,0,0],right,{turns:.12,during:out})],
    spin:there("Låsemutter",right,Math.PI/2,out,back),
    arrow:[{around:"Låsemutter",axis:right,dir:1,at,radius:.012,show:out},{around:"Låsemutter",axis:right,dir:-1,at,radius:.012,show:back}],
    path:["Dusjknapp","Membran","Membranskive"].map(name=>track(name,u=>[0,0,-.002*(progress(u,out)-progress(u,back))])),tag,hold:7,calm:.3};
};

export function scenes(){
  const RING=["Klemskrue","Klemring"],FRONT=gone(RING,COVER,FACE);
  const START=gone(MOUTH,["Eksosdeksel"]),NOHOSE=gone(START,HOSE),NOCONNECTOR=gone(NOHOSE,CONNECTOR,SEAT),OPEN=gone(NOCONNECTOR,FRONT),
    NOLEVER=gone(OPEN,LEVER),BARE=gone(NOLEVER,POPPET,["Eksosventil"]),ALL=gone(BARE,PLUG);
  const out={
    Virker:works({model:`${GLB}+${TOOLSET}`,have:["Hus","Bypassrør","Stamme","Gummipute",...CONNECTOR,...SEAT,...LEVER,...PLUG,...FACE,"Slange","Mutter 1. trinn","O-ring slange"],
      cut:["Hus","Bypassrør","Kobling","O-ring kobling","Sete","O-ring sete","Stamme","Skive","Låsemutter","Slange","O-ring slange","Membran","Membranskive","Plugg","O-ring plugg"],
      air:["Trykkluft","Luft bypass"],fx:{pos:[-.031,-.001,-.012],dir:[.42,0,-1],length:.022},
      tags:[...WORK_TAGS,{part:"Bypassrør",text:"Bypassrør til munnstykket",pos:[-.022,0,-.033]}]}),
    D1:made({},{items:[{parts:"Strips",along:[0,0,-.045]},{parts:"Munnstykke",along:[0,0,-.06]},{parts:"Eksosdeksel",along:[0,-.04,0]}],
      tools:[tool("Sidekutter",[0,.019,-.0385],[0,.6,-.8],{show:[0,.18]})],cut:false,cam:{az:128,el:14},tag:[{part:"Strips",text:"Klipp stripsen",show:[0,.3]}]}),
    D2:{...made({laid:START},{cut:false,cam:{az:14,el:24,box:[[-.15,-.04,-.04],[.04,.04,.04]]}}),keys:[],
      path:[track("Slangebeskytter",u=>[-.024*progress(u,[.15,.75]),0,0])],arrow:[{from:[-.085,.028,0],to:[-.118,.028,0]}],hold:4,calm:.9,
      tag:[{part:"Slangebeskytter",text:"Skyv bakover"},{part:"Deksel",text:"Ikke knekk pinnen",pos:[-.0525,0,.023]}]},
    D3:made({laid:START},{items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:8,el:28}}),
    D4:made({laid:NOHOSE,inside:inSeat(LIE)},{items:[{turn:connector,parts:gone(CONNECTOR,SEAT),along:[-.05,0,0]}],cam:{az:-18,el:28}}),
    D5:made({laid:NOHOSE},{off:held(CONNECTOR),items:[{turn:thread("Sete",left,[-.117,0,0],{radius:.014,turns:4,tools:[tool("Unbrako 5",[-.1158,0,0],left)]}),parts:SEAT,start:HELD,along:[-.04,0,0]}],
      cut:["Kobling"],cam:{az:-12,el:24},tag:[{part:"Sete",text:"5 mm unbrako"}]}),
    D6:made({laid:NOCONNECTOR},{items:[{turn:screw,parts:"Klemskrue",along:[-.03,.012,0]},{parts:"Klemring",along:[0,.022,.05]},{parts:COVER,along:[0,0,.065]},{parts:FACE,along:[0,0,.048]}],
      cut:false,cam:{az:-24,el:24}}),
    D7:made({laid:OPEN},{items:[{turn:nut(4),parts:"Låsemutter",along:[.006,0,.05]},{parts:"Skive",along:[.006,0,.046]},{parts:"Arm",along:[0,0,.05]}],
      tools:[holder()],cut:["Hus","Bypassrør"],cam:{az:8,el:46},tag:[{part:"Fjærverktøy",text:"Holder fjæra",pos:[-.085,0,0]}]}),
    D8:made({laid:NOLEVER},{items:[{parts:POPPET,along:[-.062,0,0]},{parts:"Eksosventil",along:[0,-.038,0]}],
      tools:[holder({pull:[-.062,0,0],during:[0,.25],show:[0,.27]})],cut:["Hus","Bypassrør"],cam:{az:-10,el:34},tag:[{part:"Gummipute",text:"Puta ut av stammen"}]}),
    D9:made({laid:BARE},{items:[{turn:plug,parts:PLUG,along:[.04,0,0]}],cut:false,cam:{az:42,el:24},tag:[{part:"Plugg",text:"4 mm unbrako"}]}),

    /* ---------- putting together ---------- */
    D10:made({laid:ALL},{cut:false,extra:{keys:[]},green:["O-ring slange","O-ring kobling","O-ring sete","O-ring plugg"],
      cam:{az:0,el:44,min:.1,box:[[-.165,-.101,.17],[-.08,-.085,.205]]},tag:[greased("Tynt silikonfett","O-ring kobling")]}),
    D11:{...made({},{way:-1,items:[{parts:"Eksosventil",along:[0,-.028,0]}],without:PARTS.filter(name=>![...CASE,"Eksosventil"].includes(name)).concat("Matte"),
      tools:[tool("Sidekutter",[0,-.0352,-.002],[.85,-.15,.5],{show:[.62,1]})],cut:CASE,cam:{az:-10,el:6,min:.1,box:[[-.055,-.08,-.02],[.065,-.012,.01]]},
      extra:{slice:[0,0,-1,-.002]},tag:[{part:"Eksosventil",text:"Klipp stammen til halv lengde"}]}),keys:[]},
    D12:(()=>{
      const H=[.01,-.02,.1];
      const s=made({laid:without(ALL,POPPET,["Eksosventil"])},{way:-1,off:{"Stamme":H},
        items:[{parts:"Gummipute",start:H,along:[-.022,0,0]},{parts:"Fjær",start:H,along:[.042,0,0]}],
        tools:[tool("Fjærverktøy",[-.0497+H[0],H[1],H[2]],left,{show:[.7,1]})],cut:false,without:["Hus","Bypassrør"],cam:{az:0,el:26,min:.1,box:[[-.085,-.04,.085],[.035,0,.115]]},
        tag:[{part:"Gummipute",text:"Ny pute"}]});
      return {...s,keys:[]};
    })(),
    D13:made({laid:without(ALL,POPPET,["Eksosventil"])},{way:-1,items:[{parts:POPPET,along:[-.062,0,0]}],
      tools:[holder({show:[.93,1]})],cut:["Hus","Bypassrør"],cam:{az:-10,el:30}}),
    D14:made({laid:gone(NOCONNECTOR,FRONT,PLUG)},{way:-1,items:[{parts:"Arm",along:[0,0,.05]},{parts:"Skive",along:[.006,0,.046]},{turn:nut(5.5),parts:"Låsemutter",along:[.006,0,.05]}],
      tools:[holder()],cut:["Hus","Bypassrør"],cam:{az:8,el:46},tag:[{part:"Låsemutter",text:"5–6 omdreininger"}]}),
    D15:made({laid:gone(NOHOSE,FRONT,PLUG)},{way:-1,
      off:held(["Kobling"]),items:[{parts:"O-ring kobling",start:HELD,along:[.022,0,0]}],cut:false,green:["O-ring kobling"],
      cam:{az:14,el:22,box:[[-.14,-.025,-.025],[-.08,.025,.025]]},tag:[greased("O-ring 2050","O-ring kobling")]}),
    D16:(()=>{
      const s=seating(made,gone(NOHOSE,FRONT,PLUG),4.5,.0025,"2: 4 1/2 omdreininger ut");
      return {...s,tools:[tool("Unbrako 5",[-.1158,0,0],left,{show:[.5,1]})]};
    })(),
    D17:made({laid:gone(NOHOSE,FRONT,PLUG),inside:inSeat(LIE)},{way:-1,items:[{turn:connector,parts:gone(CONNECTOR,SEAT),along:[-.05,0,0]}],
      cam:{az:-18,el:28},tag:[{part:"Kobling",text:"Ca. 8 Nm"}]}),
    D18:made({laid:gone(START,FRONT,PLUG)},{way:-1,items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:8,el:28},tag:[{part:"Slange",text:"Ca. 4–4,5 Nm"}]}),
    D19:{...made({laid:START},{cut:false,keep:MANOMETER,without:["Matte",...FRONT,...PLUG],tools:[tool(MANOMETER,[-.1575,-.0768,0],left,{roll:180})],
      cam:{az:10,el:10,box:[[-.25,-.165,-.03],[.04,.065,.03]]},tag:[{part:"Manometer hus",text:"8,7–9,4 bar"},{part:"Slange",text:"DFC-porten på 1. trinn",pos:[-.14,-.03,0]}]}),keys:[]},
    D20:made({laid:gone(START,RING,COVER,PLUG)},{way:-1,items:[{parts:FACE,along:[0,0,.048]}],cut:["Hus","Bypassrør"],cam:{az:-24,el:26},tag:[{part:"Membranskive",text:"Metallskiven ned mot armen"}]}),
    D21:made({laid:gone(START,PLUG)},{way:-1,items:[{parts:COVER,along:[0,0,.065]},{parts:"Klemring",along:[0,.022,.05]},{turn:screw,parts:"Klemskrue",along:[-.03,.012,0]}],
      cut:false,cam:{az:-24,el:24},tag:[{part:"Klemskrue",text:"Skruen opp"}]}),
    D22:lever(gone(START,PLUG),[{part:"Pipe 5,5",text:"5,5 mm gjennom plugghullet",pos:[.075,0,0]},{part:"Dusjknapp",text:"Luft ved ca. 2 mm"}]),
    D23:made({laid:START},{way:-1,items:[{turn:plug,parts:PLUG,along:[.04,0,0]}],cut:false,cam:{az:42,el:24},tag:[{part:"Plugg",text:"Ny O-ring 106"}]}),
    D24:made({},{way:-1,items:[{parts:"Eksosdeksel",along:[0,-.04,0]},{parts:"Munnstykke",along:[0,0,-.06]},{parts:"Strips",along:[0,0,-.075]}],cut:false,cam:{az:128,el:14},
      tag:[{part:"Eksosdeksel",text:"Varmt vann ca. 1 minutt",show:[0,.4]},{part:"Strips",text:"Ny strips",show:[.6,1]}]}),
    D25:effort(made,"3,3–3,5 cm vannsøyle",[{part:"Deksel",text:"Les av idet mellomtrykket faller"}]),
    D26:{...made({},{cut:false,without:["Matte"],cam:{az:146,el:14,pad:1.3,box:[[-.11,-.065,-.07],[.06,.045,.035]]},
      tag:[{part:"Munnstykke",text:"Sug: ingen luft inn",pos:[0,0,-.066]},{part:"Dusjknapp",text:"Tømt med dusjen"}]}),keys:[],hold:3,calm:.5},
    B3:effort(made,"Les av når luften kommer"),
    F3:effort(made,"3,3–3,5 cm vannsøyle",[{part:"Dusjknapp",text:"Pust rolig, så dypt"}])
  };
  /* Every part on the mat. */
  out.Deler=made({laid:PARTS},{cut:false,extra:{keys:[]},cam:{az:0,el:62,pad:1.02,box:[[-.165,-.101,-.04],[.185,-.06,.2]]},
    red:["O-ring slange","O-ring kobling","O-ring sete","O-ring plugg","Gummipute","Låsemutter","Eksosventil","Strips"],
    tag:[{part:"Sete",text:"Sete",side:[0,-1]},{part:"Arm",text:"Arm",side:[0,-1]},{part:"Membran",text:"Membran",side:[0,-1]},{part:"Gummipute",text:"Gummipute",side:[0,-1]}]});
  return out;
}

const run=(from,to)=>Array.from({length:to-from+1},(_,i)=>`D${from+i}`);
export const ABYSS={
  id:"abyss",brand:"Mares",name:"Abyss 22 Navy II",manual:"Mares Lab, Abyss 22 Navy II (2015, revidert 2021)",edition:"2015, rev. 2021",code:"ABY",
  checked:"Rekkefølge og tall er hentet fra manualen.",
  rule:"Mares setter service av Abyss til autoriserte Mares-teknikere.",
  model:GLB,toolModel:TOOLSET,sources:SOURCES,text:()=>TEXT,scenes,
  steps:{demonter2:["Virker","Deler",...run(1,9)],montere:run(10,26)},
  sections:{D1:"Utvendig",D6:"Fronten og ventilen",D10:"2. trinn (Abyss 22 Navy II)",D19:"Innstilling"},
  title:"Demontere 2. trinn (Abyss 22 Navy II)",
  intro:"Etter Mares Labs servicemanual for Abyss 22 Navy II (2015, revidert 2021). Andre Abyss-utgaver har andre mellomtrykk og verdier. Full overhaling hvert år eller etter 100 timer.",
  after:"Vask delene før du setter noe sammen igjen. Metall kan i ultralyd med avkalker eller tynnet hvit eddik, gummi og plast vaskes i varmt vann med mild såpe. Se fanen «Vask og O2-rens».",
  together:"Smør de nye O-ringene tynt med silikonfett. Setet skrus til stopp og 4 1/2 omdreininger ut, og armen stilles til slutt.",
  kit:KIT,tools:TOOLS,toolsSource:"[ABY] s. S2–S10",
  says:{navn:"Det Mares sier om Abyss 22 Navy II",gjor:"Gummi og plast vaskes i varmt vann med mild såpe. Metall går i ultralyd med avkalker eller tynnet hvit eddik, skylles og tørkes. Mørke, belagte deler skal aldri skures med slipende svamp. Børst dekselet, og bytt det hvis dusjen henger.",
    se:"Manualens vaskeoppskrift sier ikke hvor mye oksygen regulatoren tåler. Spør Mares-forhandleren og få svaret skriftlig.",feil:"Regne 2. trinnet som godkjent for oksygen fordi det er vasket.",kilde:"[ABY] s. S4–S5."},
  layout:[{name:"Fastnøkkel 17 mm",short:"17 mm",parts:["Nøkkel 17"],yaw:90},{name:"Fastnøkkel 17 mm",short:"17 mm",parts:["Nøkkel 17 til"],yaw:90},{name:"Unbrako 5 mm",parts:["Unbrako 5"]},
    {name:"Nøkkel 5,5 mm",short:"5,5 mm",parts:["Nøkkel 5,5"],yaw:90},{name:"Pipe 5,5 mm",parts:["Pipe 5,5"]},{name:"Verktøy som holder fjæra (B-36)",short:"B-36",parts:["Fjærverktøy"]},
    {name:"Unbrako 4 mm",parts:["Unbrako 4 mm"]},{name:"Skrutrekker",parts:["Skrutrekker liten"]},{name:"Sidekutter",parts:["Sidekutter"]}],
  faults:()=>FAULTS,stop:()=>STOP,unknown:()=>UNKNOWN,parts:OVERVIEW
};
