// The printable tools that belong to one second stage each, made on the shapes of service-verktoy-former.js.
// `second` is the stage in service-modeller.js; `use` is the step where the 3D shows the tool, the steel tool it
// replaces there, the numbers that fit the drawn regulator, and where the tool's origin goes.
import {extrude,loft,circle,rect,arc,fillet} from "./service-verktoy-mesh.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {measure,choice,stamp,face,facePiece,pinSize,plateTrays,trayPiece} from "./service-verktoy-former.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const DEG=Math.PI/180;

/* ---------- gauge: a bridge that rests on the rim of the case, its middle a known height above it ---------- */
export const gaugeSize=(p,c)=>({long:p.d+10,foot:Math.min(10,p.rim+5),high:p.lift,back:12});
function bridge(long,s){
  return [[-long/2,0],[-long/2+s.foot,0],[-long/2+s.foot,s.high],[long/2-s.foot,s.high],[long/2-s.foot,0],[long/2,0],[long/2,s.high+s.back],[-long/2,s.high+s.back]];
}
const gauge=(p,c,mark)=>{const s=gaugeSize(p,c);return extrude({outline:bridge(s.long,s),z1:8,bevel:.3,features:stamp(mark,0,s.high+s.back/2,8,0,.45)})};
const gaugePiece=(p,c)=>{const s=gaugeSize(p,c);return extrude({outline:bridge(s.foot*2+8,s),z1:4,bevel:.3})};

/* ---------- a round post on a foot: the valve stands on it while the spring is held together ---------- */
export const postSize=(p,c)=>({d:Math.max(2.5,p.bore-2*c),foot:8,top:8+p.reach});
const post=(p,c,mark)=>{
  const s=postSize(p,c);
  return extrude({outline:rect(0,0,p.base,p.base,6),z1:s.foot,bevel:1,features:[{outline:circle(0,0,s.d/2),z:s.top,bevel:Math.min(.6,s.d/6)},...stamp(mark,0,-p.base/2+6,s.foot,0,.36)]});
};
const postPiece=(p,c)=>{const s=postSize(p,c);return extrude({outline:rect(0,0,s.d+8,s.d+8,3),z1:2,bevel:.4,features:[{outline:circle(0,0,s.d/2),z:12,bevel:Math.min(.6,s.d/6)}]})};

/* ---------- pusher: a pin with a flat end ---------- */
const pushSections=(p,c)=>{const {d}=pinSize(p,c),R=p.reach;return [{x:0,w:d-1,h:d-1},{x:.5,w:d,h:d},{x:R,w:d,h:d},{x:R+5,w:14,h:13},{x:R+8,w:14,h:13,r:.8},{x:R+58,w:14,h:13,r:.8},{x:R+62,w:9,h:8}]};
const push=(p,c)=>loft(pushSections(p,c));
const pushPiece=(p,c)=>loft([...pushSections(p,c).slice(0,2),{x:8,w:pinSize(p,c).d,h:pinSize(p,c).d}]);

/* ---------- press cup: an even push on a snap ring, clear of the button in the middle ---------- */
export const cupSize=(p,c)=>({ro:p.d/2-c,ri:p.d/2-c-Math.max(1.6,p.wall),floor:6,top:6+p.deep});
const cup=(p,c,mark)=>{
  const s=cupSize(p,c);
  return extrude({outline:circle(0,0,s.ro+6,160),z1:s.floor,bevel:1.5,features:[
    {outline:circle(0,0,s.ro,160),z:s.top,bevel:.3,features:[{outline:circle(0,0,s.ri,160),z:s.floor,features:stamp(mark,0,0,s.floor,0,Math.min(.42,(2*s.ri-8)/96))}]}]});
};
const cupPiece=(p,c)=>{const s=cupSize(p,c);return extrude({outline:circle(0,0,s.ro,160),holes:[circle(0,0,s.ri,160)],z1:2,bevel:.3})};

/* ---------- split block: the vise closes it round the valve housing ---------- */
export const clampSize=(p,c)=>({r:p.d/2+c,half:p.d/2+c+9,slit:3});
function split(p,c){
  const s=clampSize(p,c),a=Math.asin(s.slit/2/s.r)/DEG,h=s.half;
  return fillet([[-h,-h],[h,-h],[h,h],[s.slit/2,h],...arc(0,0,s.r,90-a,-270+a,96),[-s.slit/2,h],[-h,h]],2,([x,y])=>Math.abs(x)<h-1&&y>0);
}
const block=(p,c,mark)=>extrude({outline:split(p,c),z1:p.wide,bevel:.6,features:stamp(mark,0,-clampSize(p,c).r-4.8,p.wide,0,Math.min(.36,(2*clampSize(p,c).half-6)/90))});
const blockPiece=(p,c)=>extrude({outline:split(p,c),z1:2.4,bevel:.3});

const pegs=p=>({hole:0,...p,len:p.width,round:true});
const faceFields=(what,part,bcd,width,height,hole,n,round)=>[
  measure("bcd",`Diameter midt mellom ${what}`,bcd[0],bcd[1],bcd[2],"Fra midten av ett til midten av det motsatte. Står de ikke rett overfor hverandre: mål sirkelen de ligger på."),
  measure("width",round?"Diameter på hullet":"Bredde på hakket, inn mot midten",width[0],width[1],width[2],round?"Innvendige kjever i ett av hullene.":"Hakkets mål fra ytterkant mot midten."),
  ...round?[]:[measure("len","Lengde på hakket, langs kanten",10,3,20,"Hakkets mål rundt langs sirkelen.")],
  measure("height",round?"Dybde på hullet":"Dybde på hakket",height,1.2,7,"Dybdepinnen, fra overflaten til bunnen."),
  ...hole?[measure("hole","Diameter på det som stikker opp i midten",hole,0,70,"Utvendige kjever. 0 gir verktøy uten hull.")]:[],
  choice("count",round?"Antall tapper":"Antall knaster",n,2,8,`Tell på ${part}. Velg et tall som går opp i antallet.`),
  choice("length","Lengde på håndtaket",round&&n===2?55:75,45,130,"Kort er nok. Delen skal gå for hånd.")
];
const FACE={material:"PETG. PLA går til lett bruk.",settings:"0,2 mm lag, 5 vegger, 60 % fyll",lie:"Flatt, med tappene opp.",support:"Ingen."};
const front=tip=>[[0,0,1],[0,1,0],[-1,0,0],()=>[.0072,0,0],tip];

export const SECOND_TOOLS=[
  {id:"xl4ring",mark:"V13",name:"Tappnøkkel til låseringen",second:"xl4",maker:"RG911161",
    does:"Tre tapper som går ned i låseringen over membranen. Produsentens verktøy heter RG911161.",
    steps:[["D6","demonter2"],["D31","sammen"]],
    fields:faceFields("tappehullene","låseringen",[70,40,100],[4,2,8],3,0,3,true),
    build:(p,c,m)=>face(pegs(p),c,m),piece:(p,c)=>facePiece(pegs(p),c),print:FACE,
    strength:"Til en ring som er skrudd til for hånd. Tappene ryker før ringen skades.",
    real:"Ringen sitter fast, eller tappene bøyer seg.",
    use:{step:"D6",tab:"demonter2",old:"Ringverktøy",fit:{bcd:72,width:4,height:2.5,count:3,length:60},frame:front()},
    where:{bcd:{part:"Låsering",mid:[0,0,.0222],u:[1,0,0],v:[0,0,1],span:72}},
    label:(p)=>[[`Sirkel ${p.bcd} mm`,[p.bcd*.43,-p.bcd*.25,7]]]},
  {id:"lxring",mark:"V14",name:"Verktøy til membranringen",second:"legend2",maker:"129001",
    does:"Ring med knaster som griper i hakkene på membranringen. Produsentens verktøy heter 129001.",
    steps:[["D3","demonter2"],["D34","sammen"]],
    fields:faceFields("hakkene","membranringen",[72,40,100],[5,2,10],3,46,4,false),
    build:face,piece:facePiece,print:{...FACE,lie:"Flatt, med knastene opp."},
    strength:"Nok til å løsne en ring som er trukket til med hånden og en kvart omdreining. Ikke mer.",
    real:"Ringen sitter hardt eller knastene glipper. Gjengen i huset er av plast og går lett i stykker.",
    use:{step:"D3",tab:"demonter2",old:"Ringverktøy",fit:{bcd:74,width:5,len:9,height:3,hole:50,count:4,length:60},frame:front()},
    where:{bcd:{part:"Membranring",mid:[0,0,.0255],u:[1,0,0],v:[0,0,1],span:74}},
    label:p=>[[`Sirkel ${p.bcd} mm`,[p.bcd*.43,-p.bcd*.25,7]]]},
  {id:"b44",mark:"V15",name:"Nøkkel til frontringen",second:"prestige",maker:"B-44",
    does:"Ring med knaster til den gjengede frontringen. Produsentens verktøy heter B-44.",
    steps:[["D7","demonter2"],["D31","sammen"]],
    fields:faceFields("hakkene","frontringen",[74,40,100],[5,2,10],3,46,4,false),
    build:face,piece:facePiece,print:{...FACE,lie:"Flatt, med knastene opp."},
    strength:"Til en ring som går for hånd. Husk at låsepinnen skal ut først.",
    real:"Ringen sitter fast eller knastene glipper.",
    use:{step:"D7",tab:"demonter2",old:"Ringnøkkel",fit:{bcd:74,width:5,len:9,height:3,hole:50,count:4,length:60},frame:front()},
    label:p=>[[`Sirkel ${p.bcd} mm`,[p.bcd*.43,-p.bcd*.25,7]]]},
  {id:"afc",mark:"V16",name:"Nøkkel til AFC-dekselet",second:"atomic",
    does:"Liten nøkkel med to tapper til dekselet over AFC-membranen.",
    steps:[["D5","demonter2"]],
    fields:faceFields("hullene","AFC-dekselet",[17,12,40],[2.5,1.8,4],2,0,2,true),
    build:(p,c,m)=>face(pegs(p),c,m),piece:(p,c)=>facePiece(pegs(p),c),print:{...FACE,settings:"0,12 mm lag, 5 vegger, 100 % fyll"},
    strength:"Lite. Tappene er tynne og tåler bare et deksel som går lett.",
    real:"Dekselet sitter fast. Bruk Atomics egen nøkkel.",
    use:{step:"D5",tab:"demonter2",old:"AFC-nøkkel",fit:{bcd:16,width:2.6,height:2.2,count:2,length:45},frame:front()},
    label:p=>[[`Avstand ${p.bcd} mm`,[0,p.bcd/2,7]]]},
  {id:"armmaler",mark:"V17",name:"Armmåler",second:"calypso",maker:"125727",
    does:"Bro som hviler på kanten av huset. Undersiden midt på er i den høyden armen skal ha: 2,5 mm over kanten på Calypso.",
    steps:[["D29","sammen"]],
    fields:[measure("d","Ytre diameter på huset ved kanten",80,50,110,"Utvendige kjever tvers over åpningen der membranen lå."),
      measure("rim","Bredde på kanten",3,1,5,"Så brede føtter at de hviler støtt."),
      choice("lift","Høyde over kanten",2.5,1,6,"Calypso: 2,5 mm. Endre den bare hvis manualen for din modell sier et annet tall.",.1)],
    build:gauge,piece:gaugePiece,
    print:{material:"PLA. Den holder målet best.",settings:"0,12 mm lag, 4 vegger, 40 % fyll",lie:"På siden, slik filen ligger. Da blir høyden nøyaktig.",support:"Ingen."},
    strength:"Bare et mål. Kontroller høyden med skyvelære før du bruker den: 0,2 mm feil er nok til at regulatoren blir feil stilt.",
    real:"Skyvelæret viser et annet tall enn du skrev inn. Bruk da produsentens kile, eller mål armen med dybdepinnen.",
    use:{step:"D29",tab:"sammen",old:"Armkile",fit:{d:78,rim:3,lift:2.5},frame:[[0,1,0],[0,0,1],[1,0,0],()=>[-.004,0,-.0025]]},
    where:{d:{part:"Hus",mid:[0,0,.0168],u:[0,1,0],v:[0,0,1],span:80}},
    label:p=>[[`${String(p.lift).replace(".",",")} mm over kanten`,[0,p.lift,8]]]},
  {id:"xl4skyv",mark:"V18",name:"Skyver til spindelhuset",second:"xl4",maker:"RG911227",
    does:"Rund pinne med flat ende som skyver spindelhuset inn i huset og ut. Den må være smalere enn åpningen, men bredere enn hullet i spindelhuset.",
    steps:[["D12","demonter2"]],
    fields:[measure("bore","Diameter på åpningen i huset",18,8,24,"Innvendige kjever i hullet der mansjetten satt."),
      measure("reach","Så langt den må nå inn",30,15,60,"Dybdepinnen inn til spindelhuset er helt ute.",1)],
    build:push,piece:pushPiece,
    print:{material:"PETG eller PLA.",settings:"0,2 mm lag, 4 vegger, 40 % fyll",lie:"Liggende, med brem.",support:"Ingen. Tykke pinner kan trenge støtte langs siden."},
    strength:"Jevnt trykk med hånden. Skyv aldri på armen.",
    real:"Huset sitter fast. Se etter en del som ikke er tatt ut, før du bruker mer kraft.",
    use:{step:"D12",tab:"demonter2",old:"Spindelverktøy",fit:{bore:18,reach:30},frame:[[1,0,0],[0,0,-1],[0,1,0],()=>[0,-.0088,0]]},
    label:p=>[[`Diameter ${String(p.bore).replace(".",",")} mm åpning`,[p.reach/2,0,p.bore]]]},
  {id:"b6",mark:"V19",name:"Fjærholder på fot",second:"prestige",others:["abyss"],maker:"B-6",
    does:"Stolpe på en fot. Ventilen og fjæra står på den mens du trykker innsatsen ned og setter på arm, skive og mutter. Passer også til Abyss, der verktøyet heter B-36.",
    steps:[["D11","demonter2"],["D20","sammen"]],
    fields:[measure("bore","Diameter inne i innsatsen, på innløpssiden",10,4,18,"Innvendige kjever. Stolpen skal inn uten å klemme."),
      measure("reach","Så høy stolpen må være",30,10,60,"Dybdepinnen fra enden av innsatsen og inn til ventilen, pluss det fjæra skal trykkes sammen.",1),
      choice("base","Bredde på foten",50,36,80,"Bredere fot står støere.")],
    build:post,piece:postPiece,
    print:{material:"PETG.",settings:"0,2 mm lag, 5 vegger, 80 % fyll",lie:"Stående på foten, slik filen ligger.",support:"Ingen."},
    strength:"Trykk rett ned. Sideveis knekker stolpen mellom lagene.",
    real:"Stolpen vakler eller er under 5 mm tykk. Ha hånden over fjæra og briller på: den spretter.",
    use:{step:"D11",tab:"demonter2",old:"Fjærverktøy",fit:{bore:9.6,reach:34,base:44},frame:[[0,0,1],[0,1,0],[-1,0,0],s=>[s/1000,0,0]]},
    label:p=>[[`Høyde ${p.reach} mm`,[0,0,8+p.reach]]]},
  {id:"cyklondor",mark:"V20",name:"Dor i kloss",second:"cyklon",
    does:"Dor som står i en kloss. Stempelet står på den mens huset trykkes ned, så fjæra blir klemt sammen.",
    steps:[["D18","sammen"]],
    fields:[measure("bore","Diameter på hullet doren skal inn i",8.4,4,18,"Innvendige kjever i enden av ventilhuset."),
      measure("reach","Så høy doren må være",30,10,60,"Fra enden av huset og inn til stempelet, pluss 5 mm.",1),
      choice("base","Bredde på klossen",50,36,80,"Bredere kloss står støere.")],
    build:post,piece:postPiece,
    print:{material:"PETG.",settings:"0,2 mm lag, 5 vegger, 80 % fyll",lie:"Stående på klossen, slik filen ligger.",support:"Ingen."},
    strength:"Trykk rett ned med hånden. Sideveis knekker doren mellom lagene.",
    real:"Doren bøyer seg eller lager merker. En rund messingbit i en trekloss er sterkere.",
    use:{step:"D18",tab:"sammen",old:"Dorkloss",also:["Dor"],fit:{bore:8.4,reach:29,base:40},frame:[[0,0,1],[0,1,0],[-1,0,0],s=>[s/1000,0,0]]},
    label:p=>[[`Høyde ${p.reach} mm`,[0,0,8+p.reach]]]},
  {id:"cyklonpress",mark:"V21",name:"Pressekopp til låseringen",second:"cyklon",
    does:"Kopp som trykker jevnt rundt hele den store låseringen, til den klikker på plass. Dusjknappen får plass inni.",
    steps:[["D26","sammen"]],
    fields:[measure("d","Ytre diameter på låseringen",69,40,100,"Utvendige kjever over ringen."),
      measure("wall","Bredde på ringen",2.4,1.6,6,"Fra ytterkant til innerkant."),
      choice("deep","Dybde i koppen",18,8,30,"Må være dypere enn det som stikker opp foran ringen.")],
    build:cup,piece:cupPiece,
    print:{material:"PETG eller PLA.",settings:"0,2 mm lag, 4 vegger, 40 % fyll",lie:"Flatt, med åpningen opp.",support:"Ingen."},
    strength:"Jevnt trykk med begge hender mot et mykt underlag.",
    real:"Ringen går skjevt eller vil ikke klikke. Ta den ut og se etter i sporet.",
    use:{step:"D26",tab:"sammen",old:"Presseverktøy",fit:{d:69,wall:2.6,deep:18},frame:[[0,0,1],[0,1,0],[-1,0,0],s=>[s/1000,0,0]]},
    where:{d:{part:"Låsering stor",mid:[.0665,0,0],u:[0,0,1],v:[0,1,0],span:69.8}},
    label:p=>[[`Diameter ${String(p.d).replace(".",",")} mm`,[p.d/2,0,6+p.deep]]]},
  {id:"jetholder",mark:"V22",name:"Delt holder til ventilhuset",second:"jetstream",
    does:"Kloss med slisse. Ventilhuset står i hullet, og skrustikka klemmer klossen lett sammen mens mutteren løsnes.",
    steps:[["D11","demonter2"],["D16","sammen"]],
    fields:[measure("d","Diameter på ventilhuset der det skal holdes",21,10,40,"Utvendige kjever på en glatt, rund del. Ikke på gjengen."),
      choice("wide","Bredde på klossen",10,6,25,"Må ikke dekke hull eller tetningsflater.")],
    build:block,piece:blockPiece,
    print:{material:"PETG. TPU hvis du har det.",settings:"0,2 mm lag, 5 vegger, 60 % fyll",lie:"Flatt, slik filen ligger.",support:"Ingen."},
    strength:"Klem bare så huset ikke snurrer. Hardere kan gjøre huset ovalt.",
    real:"Mutteren sitter fast. Bruk Poseidons holder eller lever inn.",
    use:{step:"D11",tab:"demonter2",old:"Holder",fit:{d:21,wide:10},frame:[[0,0,1],[0,-1,0],[1,0,0],()=>[0,0,0]]},
    where:{d:{part:"Ventilhus",mid:[-.045,-.004,0],u:[0,0,1],v:[0,1,0],span:21}},
    label:p=>[[`Hull ${String(p.d).replace(".",",")} mm`,[p.d/2,0,p.wide]]]}
];
/** A tray with step numbers only, for every second stage without a tray of its own. */
export const STEP_TRAY={id:"brett3",mark:"V23",name:"Delebrett med stegnummer",
  does:"Tre brett med rom merket D1 til D18, som stegene under «Demontere 2. trinn». Passer til alle regulatorene. Store deler legges på matten ved siden av.",
  steps:[["A3","start"]],
  fields:[measure("pw","Bredde på rommet",60,35,66,"Mål den største smådelen, og legg til noen millimeter.",1),
    measure("pd","Dybde på rommet",58,35,66,"Samme mål den andre veien.",1),
    choice("ph","Høyde på kanten",10,6,20,"Dypere rom velter ikke så lett ut.")],
  build:plateTrays(Array.from({length:18},(_,i)=>`D${i+1}`)),piece:trayPiece,
  print:{material:"PLA.",settings:"0,2 mm lag, 2 vegger, 10 % fyll",lie:"Flatt.",support:"Ingen."},
  strength:"Oppbevaring. Vaskes i lunkent vann, ikke i oppvaskmaskin.",
  real:"Deler til oksygen legges ikke rett i plastbrettet. Bruk rene poser eller rustfri skål.",
  label:p=>[[`Rom ${p.pw} × ${p.pd} mm`,[0,0,p.ph]]]};
