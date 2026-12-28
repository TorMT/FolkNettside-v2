// The 3D of the Aqualung Calypso / Titan, one scene for each step of service-calypso-tekst.js, on the
// model of scripts/dive-models/service-andre-mares.mjs (the valve is built like the Mares ones): the valve
// along x with the hose towards -X, the front towards +Z and the mouthpiece -Z. Lastly the pack the
// service page is given.
import {MANOMETER} from "./service-scener.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {TOOLSET,LEVER,SEAT,HOSE,greased,track,there,maker,specOf,inSeat,works,WORK_TAGS,effort,apart,
  tool,thread,names,left,right,front,progress} from "./service-mares-felles.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {TEXT,SOURCES,TOOLS,KIT,FAULTS,STOP,UNKNOWN,PARTS as OVERVIEW} from "./service-calypso-tekst.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const GLB="dykking-service-calypso";
const POPPET=["Stamme","Gummipute","Fjær"],CORE=["Innsats",...POPPET,...LEVER],HOLDER=["Kobling","O-ring kobling",...SEAT],
  KNOB=["Venturiknott","O-ring knott","Klips"],COVER=["Deksel","Dusjknapp"],FACE=["Membranring","Membran","Membranskive"],MOUTH=["Klemme","Munnstykke"];
const PARTS=["Hus",...CORE,...HOLDER,...KNOB,...COVER,...FACE,"Eksosventil","Eksosdeksel",...HOSE,...MOUTH];
const CUT=["Hus","Innsats","Kobling","Deksel","Dusjknapp","Slange","Slangebeskytter","Venturiknott","O-ring knott"];

/* Where each part lies on the mat: [x, half its height, z]. */
const LIE={
  "Hus":[-.11,.047,-.018],"Deksel":[-.018,.044,-.018],"Membran":[.066,.04,-.018],"Slange":[.152,.036,-.018],
  "Membranring":[-.12,.041,.068],"Eksosdeksel":[-.02,.0196,.068],"Munnstykke":[.068,.018,.068],"Klemme":[.119,.02,.068],"Slangebeskytter":[.152,.013,.068],"Mutter 1. trinn":[.178,.009,.068],
  "Kobling":[-.142,.012,.135],"Sete":[-.11,.006,.135],"Innsats":[-.072,.011,.135],"Fjær":[-.036,.005,.135],"Stamme":[0,.006,.135],"Arm":[.055,.018,.135],"Venturiknott":[.105,.012,.135],
  "O-ring slange":[-.155,.005,.19],"O-ring kobling":[-.133,.009,.19],"O-ring sete":[-.112,.006,.19],"O-ring knott":[-.09,.006,.19],"Gummipute":[-.068,.006,.19],
  "Skive":[-.045,.005,.19],"Låsemutter":[-.024,.003,.19],"Klips":[.004,.009,.19],"Eksosventil":[.052,.006,.19]
};
const follow=(name,host,off)=>{LIE[name]=[LIE[host][0]+off[0],LIE[host][1]+off[1],LIE[host][2]+off[2]]};
follow("Setekant","Sete",[.0082,0,0]);follow("Membranskive","Membran",[0,0,-.0032]);follow("Dusjknapp","Deksel",[0,0,.006]);

const made=maker(specOf(GLB,PARTS,CUT),LIE);
/* Where a part just taken off is laid so that the case does not stand in front of it. */
const near=(x,name,z)=>[x,-.101+LIE[name][1],z];
const without=(list,...groups)=>list.filter(name=>!groups.flat().includes(name));
const held=(list,by)=>Object.fromEntries(list.map(name=>[name,by]));
/* where the insert is worked on, outside the case; where the holder waits; where loose valve parts wait */
const OUT=[.016,.05,.082],HELD=[-.05,0,0],BENCHED=[.01,-.02,.1];
const at=(point,off)=>point.map((v,i)=>v+off[i]);
const WRENCH=[-.0611,0,0],HOSENUT=[-.0737,0,0],NUT=[-.0129,0,0],PAD=[-.0497,0,0],CROWN=[-.0505,0,0],KNOBAT=[.052,0,0];

const hoseNut=thread("Slange",left,HOSENUT,{radius:.017,tools:[tool("Nøkkel 11/16",HOSENUT,left,{roll:30}),tool("Nøkkel 19",WRENCH,left,{still:true,roll:-40})]});
const holderTurn=(off=[0,0,0])=>thread("Kobling",left,at(WRENCH,off),{radius:.018,turns:3,tools:[tool("Nøkkel 19",at(WRENCH,off),left)]});
const nut=(turns,off=[0,0,0])=>thread("Låsemutter",right,at(NUT,off),{radius:.012,turns,tools:[tool("Pipe 5,5",at([-.0104,0,0],off),right)]});
const crown=(off,turns)=>thread("Sete",right,at(CROWN,off),{radius:.012,turns,tools:[tool("Seteverktøy",at(CROWN,off),right)]});

/* An isolated look at the exhaust valve in the bottom of the case. */
const exhaust=(tag,extra={})=>{
  const s=made({},{without:PARTS.filter(name=>!["Hus","Eksosventil"].includes(name)).concat("Matte"),cut:["Hus"],
    cam:{az:-10,el:6,min:.1,box:[[-.055,-.08,-.02],[.065,-.012,.01]]},extra:{slice:[0,0,-1,-.002]},tag:[{part:"Eksosventil",text:tag}],...extra});
  return {...s,keys:[]};
};

/* The lever height: the wedge over the rim, and the nut turned through the hole for the knob. */
const lever=()=>{
  const out=[.1,.4],back=[.55,.85],end=[.058,0,0];
  const base=made({},{cut:["Hus","Innsats"],keep:MANOMETER,without:["Matte",...KNOB,...COVER,...FACE,...MOUTH,"Eksosdeksel","Eksosventil"],
    cam:{az:38,el:24,box:[[-.16,-.075,-.035],[.11,.065,.045]]}});
  return {...base,keys:[],tools:[tool("Armkile",[.004,0,.0193],right),tool("Pipe 5,5",[-.0104,0,0],right,{turns:.12,during:out}),tool(MANOMETER,[-.1575,-.0768,0],left,{roll:180})],
    spin:there("Låsemutter",right,Math.PI/2,out,back),
    arrow:[{around:"Låsemutter",axis:right,dir:1,at:end,radius:.012,show:out},{around:"Låsemutter",axis:right,dir:-1,at:end,radius:.012,show:back}],
    tag:[{part:"Armkile",text:"2,5 mm over kanten"},{part:"Pipe 5,5",text:"Stram: rører ikke",pos:[.075,0,0],show:[0,.47]},{part:"Pipe 5,5",text:"Løsne: lekker",pos:[.075,0,0],show:[.48,1]}],hold:8,calm:.3};
};

/* The crown half a turn either way in the holder. */
const trim=()=>{
  const inn=[.12,.34],out=[.58,.82],end=[-.048,0,0];
  const base=made({laid:without(PARTS,HOLDER)},{off:held(["Kobling","O-ring kobling"],HELD),cut:["Kobling","Sete","Setekant"],cam:{az:-14,el:24,min:.1,box:[[-.165,-.03,-.025],[-.01,.025,.025]]}});
  return {...base,have:names([...base.have,...SEAT]),keys:[],off:held(HOLDER,HELD),tools:[tool("Seteverktøy",at(CROWN,HELD),right)],
    spin:SEAT.flatMap(name=>[...there(name,right,-Math.PI,inn),...there(name,right,Math.PI,out)]),
    arrow:[{around:"Sete",axis:right,dir:-1,at:at(end,HELD),radius:.015,show:inn},{around:"Sete",axis:right,dir:1,at:at(end,HELD),radius:.015,show:out}],
    tag:[{part:"Sete",text:"1/2 inn: tyngre",pos:[-.104,.017,0],show:[0,.45]},{part:"Sete",text:"1/2 ut: lettere",pos:[-.104,.017,0],show:[.5,1]}],hold:8,calm:.25};
};

export function scenes(){
  const NOHOSE=[...HOSE],NOMOUTH=[...NOHOSE,...MOUTH],NOCOVER=[...NOMOUTH,...COVER],NOFACE=[...NOCOVER,...FACE],
    NOTEE=[...NOFACE,"Eksosdeksel"],NOKNOB=[...NOTEE,...KNOB],CASEONLY=[...NOKNOB,...HOLDER,...CORE];
  const BENCH=without(PARTS,CORE,HOLDER),loose=list=>without(PARTS,list);
  /* a step with the insert held beside the case */
  const insert=(laid,options,group=CORE)=>made({laid},{off:held(group,OUT),without:["Hus"],cut:false,...options});
  const look={az:8,el:34,box:[[-.085,.02,.06],[.07,.075,.11]]};
  const UP=.005;
  const out={
    Virker:works({model:`${GLB}+${TOOLSET}`,have:["Hus","Innsats","Stamme","Gummipute","Kobling","O-ring kobling",...SEAT,...LEVER,...KNOB,...FACE,"Slange","Mutter 1. trinn","O-ring slange"],
      cut:["Hus","Innsats","Kobling","O-ring kobling","Sete","O-ring sete","Stamme","Skive","Låsemutter","Slange","O-ring slange","Membran","Membranskive","Membranring","Venturiknott","O-ring knott"],
      air:["Trykkluft"],moving:["Stamme","Gummipute","Skive","Låsemutter"],arm:[-.0024,0,.0044],up:UP,fx:{pos:[-.031,-.001,-.006],dir:[.3,0,-1],length:.024},
      tags:[...WORK_TAGS.map(tag=>tag.part==="Arm"?{...tag,pos:[tag.pos[0],tag.pos[1],tag.pos[2]+UP]}:tag.part==="Sete"?{...tag,text:"Krone"}:tag.part==="Gummipute"?{...tag,text:"Gummisete"}:
        tag.part==="Membran"?{...tag,pos:[tag.pos[0]-(tag.show[0]<.5?.02:0),tag.pos[1],tag.pos[2]+.001]}:tag),
        {part:"Venturiknott",text:"Venturiknott",pos:[.05,0,-.011]},{part:"Innsats",text:"Luft til munnstykket",pos:[-.031,0,-.014],show:[.25,1]}]}),
    D1:made({},{items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:8,el:28},tag:[{part:"Slange",text:"11/16\"",pos:[-.0737,-.012,0]},{part:"Kobling",text:"Hold med 19 mm",pos:[-.0611,.012,0]}]}),
    D2:{...made({},{cut:false,cam:{az:14,el:24,box:[[-.15,-.04,-.04],[.04,.04,.04]]}}),keys:[],
      path:[track("Slangebeskytter",u=>[-.024*progress(u,[.15,.75]),0,0])],arrow:[{from:[-.085,.028,0],to:[-.118,.028,0]}],hold:4,calm:.9,
      tag:[{part:"Slangebeskytter",text:"Skyv bakover"}]},
    D3:made({laid:NOHOSE},{without:HOSE,items:[{parts:"Klemme",along:[0,0,-.045]},{parts:"Munnstykke",along:[0,0,-.06]}],cut:false,cam:{az:128,el:14},tag:[{part:"Munnstykke",text:"Klemmen vippes opp"}]}),
    D4:made({laid:NOMOUTH,inside:{"Deksel":near(.055,"Deksel",.092),"Dusjknapp":near(.055,"Dusjknapp",.098)}},{items:[{parts:COVER,along:[0,0,.06]}],cut:false,cam:{az:-20,el:34},tag:[{part:"Deksel",text:"Start ved knotten",pos:[.036,0,.028],side:[-.8,-.7]}]}),
    D5:made({laid:NOCOVER,inside:{"Membranring":near(-.075,"Membranring",.1),"Membran":near(.045,"Membran",.1),"Membranskive":[.045,-.101+LIE["Membran"][1],.0968]}},{items:[{parts:FACE,along:[0,0,.05]}],cut:["Hus"],cam:{az:-24,el:30}}),
    D6:made({laid:NOFACE},{items:[{parts:"Eksosdeksel",along:[0,-.04,0]}],cut:false,cam:{az:30,el:8},tag:[{part:"Eksosdeksel",text:"Løft tungen"}]}),
    D7:made({laid:NOTEE},{items:[{parts:"Klips",along:[0,.022,0]},{parts:["Venturiknott","O-ring knott"],along:[.035,0,0]}],cut:false,cam:{az:34,el:28},tag:[{part:"Klips",text:"Klips",show:[0,.4]}]}),
    D8:(()=>{
      const s=made({laid:NOKNOB},{cut:["Hus"],cam:{az:-22,el:40,box:[[-.085,-.03,-.035],[.06,.05,.12]]}});
      const turned=[.08,.34],way=u=>{const a=progress(u,[.36,.5]),b=progress(u,[.54,.92]);return [-.018*a*(1-b)+OUT[0]*b,OUT[1]*b,OUT[2]*b]};
      return {...s,keys:[],tools:[tool("Nøkkel 19",WRENCH,left,{show:[0,.34],turns:-.4,during:turned})],
        spin:HOLDER.flatMap(name=>there(name,left,Math.PI*4,turned)),arrow:[{around:"Kobling",axis:left,dir:1,at:[-.07,0,0],radius:.018,show:turned}],
        path:[...HOLDER,...CORE].map(name=>track(name,way)),tag:[{part:"Innsats",text:"Ut med innsatsen",show:[.6,1]}],hold:7,calm:.95};
    })(),
    D9:exhaust("Bare ut hvis slitt"),
    D10:insert(BENCH,{items:[{turn:nut(4,OUT),parts:"Låsemutter",start:OUT,along:[.03,0,.02]}],cam:look},[...CORE,...HOLDER]),
    D11:apart(made,PARTS,[...without(CORE,["Låsemutter"]),...HOLDER],{at:OUT,moves:[[HOLDER,[-.032,0,0]],[["Skive"],[.022,0,.008]],[["Arm"],[0,0,.028]]],
      cam:{az:8,el:34},box:[[-.11,-.018,-.015],[.022,.018,.04]]}),
    D12:apart(made,PARTS,["Innsats",...POPPET],{at:OUT,moves:[[POPPET,[-.05,0,0]]],cam:{az:8,el:30},box:[[-.11,-.015,-.015],[-.005,.015,.015]]}),
    D13:(()=>{
      const s=made({laid:loose(["Stamme","Gummipute"])},{without:["Hus"],cut:false,cam:{az:0,el:26,min:.1,box:[[-.085,-.045,.085],[.035,0,.115]]}});
      return {...s,have:names([...s.have,"Stamme","Gummipute"]),keys:[],off:held(["Stamme"],BENCHED),
        path:[track("Gummipute",u=>at(BENCHED,[-.024*progress(u,[.15,.75]),0,0]))],tag:[{part:"Gummipute",text:"Gummisetet ut"}],hold:5,calm:.95};
    })(),
    D14:made({laid:loose(HOLDER)},{off:held(["Kobling","O-ring kobling"],HELD),without:["Hus"],cut:["Kobling"],
      items:[{turn:crown(HELD,4),parts:SEAT,start:HELD,along:[.04,0,0]},{parts:"O-ring kobling",start:HELD,along:[.022,0,0]}],
      cam:{az:14,el:24},tag:[{part:"Sete",text:"Krone (21)"}]}),

    /* ---------- putting together ---------- */
    D15:exhaust("Ny: klipp halen til ca. 5 mm",{way:-1,items:[{parts:"Eksosventil",along:[0,-.028,0]}],tools:[tool("Sidekutter",[0,-.0352,-.002],[.85,-.15,.5],{show:[.62,1]})]}),
    D16:made({laid:PARTS},{cut:false,extra:{keys:[]},green:["O-ring slange","O-ring kobling","O-ring sete","O-ring knott"],
      cam:{az:0,el:44,min:.1,box:[[-.165,-.101,.17],[-.075,-.085,.205]]},tag:[greased("Christo-Lube MCG111","O-ring kobling")]}),
    D17:(()=>{
      const s=made({laid:loose(SEAT)},{way:-1,off:held(["Sete","Setekant"],BENCHED),without:["Hus"],cut:false,
        items:[{parts:"O-ring sete",start:BENCHED,along:[-.022,0,0]}],green:["O-ring sete"],cam:{az:8,el:24,min:.08,box:[[-.075,-.035,.085],[-.015,-.005,.115]]},tag:[greased("O-ring 20","O-ring sete")]});
      return {...s,keys:[]};
    })(),
    D18:made({laid:loose(HOLDER)},{way:-1,off:held(["Kobling","O-ring kobling"],HELD),without:["Hus"],cut:["Kobling"],
      items:[{turn:crown(HELD,5),parts:SEAT,start:HELD,along:[.04,0,0]}],cam:{az:14,el:24},tag:[{part:"Sete",text:"Helt i bunn"}]}),
    D19:(()=>{
      const s=made({laid:loose(["Stamme","Gummipute"])},{way:-1,off:held(["Stamme"],BENCHED),without:["Hus"],cut:false,
        items:[{parts:"Gummipute",start:BENCHED,along:[-.024,0,0]}],cam:{az:0,el:26,min:.1,box:[[-.085,-.045,.085],[.035,0,.115]]},tag:[{part:"Gummipute",text:"Nytt sete"}]});
      return {...s,keys:[]};
    })(),
    D20:{...insert([...BENCH,...HOLDER,...LEVER],{way:-1,items:[{parts:POPPET,start:OUT,along:[-.06,0,0]}],cam:look}),calm:.7},
    D21:insert([...BENCH,...LEVER],{way:-1,items:[{parts:HOLDER,start:OUT,along:[-.04,0,0]}],cam:look}),
    D22:insert([...BENCH,"Skive","Låsemutter"],{way:-1,items:[{parts:"Arm",start:OUT,along:[0,0,.045]}],cam:look,tag:[{part:"Innsats",text:"Hullet ned, armen opp"}]},[...CORE,...HOLDER]),
    D23:insert(BENCH,{way:-1,items:[{parts:"Skive",start:OUT,along:[.03,0,.02]},{turn:nut(5,OUT),parts:"Låsemutter",start:OUT,along:[.03,0,.02]}],cam:look,tag:[{part:"Låsemutter",text:"1–2 gjenger vises"}]},[...CORE,...HOLDER]),
    D24:apart(made,PARTS,[...CORE,...HOLDER],{at:OUT,moves:[[HOLDER,[-.04,0,0]]],cam:{az:8,el:34},box:[[-.12,-.018,-.015],[.015,.018,.035]]}),
    D25:(()=>{
      const s=made({laid:[...NOKNOB,...HOLDER]},{cut:["Hus"],cam:{az:-22,el:40,box:[[-.085,-.03,-.035],[.06,.05,.12]]}});
      const way=u=>{const a=progress(u,[.08,.62]),b=progress(u,[.68,.92]);return [OUT[0]*(1-a)+.016*a*(1-b),OUT[1]*(1-a),OUT[2]*(1-a)]};
      return {...s,keys:[],path:CORE.map(name=>track(name,way)),tag:[{part:"Innsats",text:"Innsatsen i huset"}],hold:7,calm:.95};
    })(),
    D26:made({laid:NOKNOB,inside:inSeat(LIE)},{way:-1,items:[{turn:{...holderTurn(),tools:[]},parts:HOLDER,along:[-.055,0,0]}],cut:["Hus"],cam:{az:-12,el:30}}),
    D27:{...made({laid:NOKNOB},{cut:["Hus"],cam:{az:-12,el:20,box:[[-.11,-.045,-.04],[.05,.03,.062]]}}),keys:[],tools:[tool("Nøkkel 19",WRENCH,left,{turns:.08,during:[.2,.8]})],
      spin:there("Kobling",left,-Math.PI/8,[.2,.8]),arrow:[{around:"Kobling",axis:left,dir:-1,at:[-.07,0,0],radius:.018,show:[.2,.8]}],tag:[{part:"Kobling",text:"Ca. 10 Nm"}],hold:5,calm:.5},
    D28:made({laid:[...NOKNOB]},{way:-1,items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:["Hus"],cam:{az:-8,el:36}}),
    D29:lever(),
    D30:made({laid:without(NOKNOB,HOSE)},{items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:["Hus"],cam:{az:-8,el:36},tag:[{part:"Slange",text:"Uten trykk",show:[0,.4]}]}),
    D31:made({laid:NOTEE},{way:-1,items:[{parts:["Venturiknott","O-ring knott"],along:[.035,0,0]},{parts:"Klips",along:[0,.022,0]}],cut:false,cam:{az:34,el:28},tag:[{part:"Klips",text:"Klikk",show:[.6,1]}]}),
    D32:made({laid:NOFACE},{way:-1,items:[{parts:"Eksosdeksel",along:[0,-.04,0]}],cut:false,cam:{az:30,el:8},tag:[{part:"Eksosdeksel",text:"Til tungen klikker"}]}),
    D33:made({laid:NOCOVER},{way:-1,items:[{parts:FACE,along:[0,0,.05]}],cut:["Hus"],cam:{az:-24,el:30}}),
    D34:made({laid:NOMOUTH},{way:-1,items:[{parts:COVER,along:[0,0,.06]}],cut:false,cam:{az:-20,el:34},tag:[{part:"Deksel",text:"Start ved slangen",pos:[-.036,0,.028]}]}),
    D35:made({laid:NOHOSE},{way:-1,items:[{parts:"Munnstykke",along:[0,0,-.06]},{parts:"Klemme",along:[0,0,-.075]}],cut:false,cam:{az:128,el:14},tag:[{part:"Klemme",text:"Lukk klemmen"}]}),
    D36:made({},{way:-1,items:[{turn:hoseNut,parts:HOSE,along:[-.05,0,0]}],cut:false,cam:{az:8,el:28}}),
    D37:effort(made,"Calypso: 2,5–4 mbar",[{part:"Deksel",text:"Les av idet mellomtrykket faller"}]),
    D38:trim(),
    D39:{...made({},{cut:false,without:["Matte"],cam:{az:146,el:14,pad:1.3,box:[[-.11,-.065,-.07],[.06,.045,.035]]},tag:[{part:"Munnstykke",text:"1 minutt i ferskvann",pos:[0,0,-.066]},{part:"Deksel",text:"Ingen bobler"}]}),keys:[],hold:3,calm:.5},
    B3:effort(made,"Les av når luften kommer"),
    F3:effort(made,"Calypso: 2,5–4 mbar",[{part:"Dusjknapp",text:"Pust rolig, så dypt"}])
  };
  /* Every part on the mat. */
  out.Deler=made({laid:PARTS},{cut:false,extra:{keys:[]},cam:{az:0,el:62,pad:1.02,box:[[-.17,-.101,-.04],[.19,-.06,.2]]},
    red:["O-ring slange","O-ring kobling","O-ring sete","O-ring knott","Gummipute"],
    tag:[{part:"Sete",text:"Krone",side:[0,-1]},{part:"Innsats",text:"Innsats",side:[0,-1]},{part:"Arm",text:"Arm",side:[0,-1]},{part:"Membran",text:"Membran",side:[0,-1]},{part:"Gummipute",text:"Gummisete",side:[0,-1]}]});
  return out;
}

const run=(from,to)=>Array.from({length:to-from+1},(_,i)=>`D${from+i}`);
export const CALYPSO={
  id:"calypso",brand:"Aqualung",name:"Calypso / Titan",manual:"Aqua Lung France, Calypso / Titan (2004, rev. 10/06)",edition:"2004, rev. 10/06",code:"CAL",
  checked:"Rekkefølge og tall er hentet fra manualen.",
  rule:"Aqualung setter service av Calypso og Titan til autoriserte forhandlere.",
  model:GLB,toolModel:TOOLSET,sources:SOURCES,text:()=>TEXT,scenes,
  steps:{demonter2:["Virker","Deler",...run(1,14)],montere:run(15,39)},
  sections:{D1:"Utvendig",D4:"Fronten og siden",D8:"Innsatsen",D15:"2. trinn (Calypso / Titan)",D29:"Innstilling"},
  title:"Demontere 2. trinn (Calypso / Titan)",
  intro:"Etter Aqua Lung Frances servicemanual for Calypso og Titan (2004, rev. 10/06). Den amerikanske utgaven og XLC er annerledes. Service hvert år, hver sjette måned i klorvann.",
  after:"Vask delene før du setter noe sammen igjen. Metall avfettes og går i ultralyd med oppvaskmiddel. Se fanen «Vask og O2-rens».",
  together:"Fett nye O-ringer med Christo-Lube MCG111, ikke silikondeler. Krona skrus helt i bunn, armhøyden stilles med kilen, og krona finjusteres til slutt.",
  kit:KIT,tools:TOOLS,toolsSource:"[CAL] s. 4–8",
  says:{navn:"Det Aqualung sier om Calypso og Titan",gjor:"Metall avfettes og går i ultralyd med oppvaskmiddel. O-ringer fettes med Christo-Lube MCG111, men ikke deler av silikon.",
    se:"Denne oppskriften sier ikke hvor mye oksygen regulatoren tåler. Spør Aqualung-forhandleren og få svaret skriftlig.",feil:"Regne 2. trinnet som godkjent for oksygen fordi det er vasket.",kilde:"[CAL] s. 11–12."},
  layout:[{name:"Fastnøkkel 19 mm",short:"19 mm",parts:["Nøkkel 19"],yaw:90},{name:"Fastnøkkel 11/16\"",short:"11/16\"",parts:["Nøkkel 11/16"],yaw:90},
    {name:"Krone-verktøy (125727)",short:"125727",parts:["Seteverktøy"]},{name:"Armkile (125727)",short:"Armkile",parts:["Armkile"]},{name:"Utskyver (116236)",short:"116236",parts:["Utskyver"]},
    {name:"Pipe til låsemutteren",short:"Pipe",parts:["Pipe 5,5"]},{name:"Sidekutter",parts:["Sidekutter"]}],
  faults:()=>FAULTS,stop:()=>STOP,unknown:()=>UNKNOWN,parts:OVERVIEW
};
