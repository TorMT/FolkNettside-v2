// The printable service tools: what each does, what is measured, and how its solid is made from the numbers.
// Millimetres, z up as printed. All shapes are drawn here; none is copied from a maker's drawing.
import {extrude,loft,merge,move,arc,circle,rect,fillet,engrave,textWidth} from "./service-verktoy-mesh.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

/** A measurement is taken on the regulator; a choice is just how you want the tool. */
export const measure=(key,label,value,min,max,how,step=.1)=>({key,label,value,min,max,step,how,measured:true});
export const choice=(key,label,value,min,max,how,step=1)=>({key,label,value,min,max,step,how});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const DEG=Math.PI/180;
/** Short text on a tool: its number, and that it is used at your own risk. */
export const stamp=(mark,x,y,top,angle=90,px=.5)=>engrave(`${mark} EGET ANSVAR`,{x,y,top,angle,px});

/* ---------- C-nøkkel: a hook round a cap with one pin that goes into a hole in its side ---------- */
export function hookSize(p,c){
  const ri=p.d/2+c,pin=Math.max(1.4,p.hole-2*c),reach=Math.max(.8,p.depth-.3);
  return {ri,ro:ri+10,pin,reach,thick:Math.max(p.thick,pin+3)};
}
/** `k` pulls every side in, for the thicker upper layer. */
function hookOutline(p,c,k,withPin,from=-118){
  const s=hookSize(p,c),ri=s.ri+k,ro=s.ro-k,at=(r,a)=>[Math.cos(a*DEG)*r,Math.sin(a*DEG)*r];
  const half=8-k,grip=10-k,low=-s.ro-p.length+k,neck=Math.asin(half/ro)/DEG;
  const x=withPin?0:k,end=withPin?
    [[0,Math.sqrt(ro*ro)],[0,s.ri-s.reach],[s.pin,s.ri-s.reach],[s.pin,Math.sqrt(ri*ri-s.pin*s.pin)]]:
    [[x,Math.sqrt(ro*ro-x*x)],[x,Math.sqrt(ri*ri-x*x)]];
  const stop=Math.acos((withPin?s.pin:x)/ri)/DEG,cap=(ro-ri)/2,mid=at((ro+ri)/2,from);
  return fillet([...arc(0,0,ro,from,-90-neck),[-half,-s.ro-p.length+46],[-grip,-s.ro-p.length+36],[-grip,low],[grip,low],[grip,-s.ro-p.length+36],[half,-s.ro-p.length+46],
    ...arc(0,0,ro,-90+neck,Math.acos(x/ro)/DEG),...end.slice(1),...arc(0,0,ri,stop,from).slice(1),...arc(mid[0],mid[1],cap,from+180,from+360).slice(1,-1)],2.2,([px,py])=>withPin&&py>0&&px<=s.pin+.01&&px>=-.01);
}
function hook(p,c,mark){
  const s=hookSize(p,c),b=Math.min(.8,s.pin/4);
  return extrude({outline:hookOutline(p,c,0,true),z1:s.pin,bevel:b,features:[
    {outline:hookOutline(p,c,1.3,false),z:s.thick,bevel:Math.min(1,(s.thick-s.pin)/1.4),features:stamp(mark,0,-s.ro-p.length/2+2,s.thick)}]});
}
/** The end with the pin only, as thick as the pin. */
function hookPiece(p,c){
  const s=hookSize(p,c),ri=s.ri,ro=ri+5,a=Math.acos(s.pin/ri)/DEG;
  const outline=fillet([...arc(0,0,ro,45,90),[0,ri-s.reach],[s.pin,ri-s.reach],[s.pin,Math.sqrt(ri*ri-s.pin*s.pin)],...arc(0,0,ri,a,45).slice(1)],1.2,([px,py])=>py>0&&px<=s.pin+.01&&px>=-.01);
  return extrude({outline,z1:s.pin,bevel:Math.min(.8,s.pin/4)});
}

/* ---------- front cover: a ring with raised grips that go into the notches of the cover ---------- */
export function faceSize(p,c){
  // Grips may not run into each other round the circle.
  const bcd=p.bcd/2,w=Math.max(1.5,p.width-2*c),l=Math.max(1.5,Math.min(p.len-2*c,2*Math.PI*(bcd-w/2)/p.count-1.6)),outer=bcd+w/2+5;
  return {bcd,w,l,outer,hole:p.hole?Math.min(p.hole/2+c,bcd-w/2-3):0,plate:7};
}
const lugAngles=n=>Array.from({length:n},(_,i)=>90+i*360/n);
function lug(s,a,z,round){
  if(round)return {outline:circle(Math.cos(a*DEG)*s.bcd,Math.sin(a*DEG)*s.bcd,s.w/2,64),z,bevel:Math.min(.6,s.w/5)};
  const c=Math.cos(a*DEG),sn=Math.sin(a*DEG);
  return {outline:rect(0,0,s.w,s.l,Math.min(s.w,s.l)*.3).map(([x,y])=>[(s.bcd+x)*c-y*sn,(s.bcd+x)*sn+y*c]),z,bevel:Math.min(.7,Math.min(s.w,s.l)/5)};
}
export function face(p,c,mark){
  const s=faceSize(p,c),half=10,neck=Math.asin(half/s.outer)/DEG,low=-s.outer-p.length;
  const outline=fillet([...arc(0,0,s.outer,-90+neck,270-neck,160),[-half,low],[half,low]],3);
  return extrude({outline,holes:s.hole?[circle(0,0,s.hole)]:[],z1:s.plate,bevel:1.5,features:[
    ...lugAngles(p.count).map(a=>lug(s,a,s.plate+p.height,p.round)),...stamp(mark,0,-s.outer-p.length/2+2,s.plate)]});
}
export function facePiece(p,c){
  const s=faceSize(p,c);
  return extrude({outline:circle(0,0,s.bcd+s.w/2+2,128),holes:[circle(0,0,s.bcd-s.w/2-2,128)],z1:1.6,bevel:.3,
    features:lugAngles(p.count).map(a=>lug(s,a,1.6+p.height,p.round))});
}

/* ---------- cradle for the second stage, lying face down ---------- */
export const cradleSize=(p,c)=>({ri:p.d/2+c,ro:p.d/2+c+6});
function cWall(p,c){
  const s=cradleSize(p,c),ri=s.ri,ro=ri+4.4,mid=(ri+ro)/2,cap=(ro-ri)/2,open=Math.asin(Math.min(.9,p.gap/2/ri))/DEG,a=-90+open,b=270-open;
  const end=(at,from)=>arc(Math.cos(at*DEG)*mid,Math.sin(at*DEG)*mid,cap,from,from+180,24).slice(1,-1);
  return [...arc(0,0,ro,a,b,180),...end(b,b),...arc(0,0,ri,b,a,180),...end(a,a+180)];
}
function cradle(p,c,mark){
  const s=cradleSize(p,c);
  return extrude({outline:circle(0,0,s.ro,160),z1:4,bevel:1.2,features:[
    {outline:cWall(p,c),z:4+p.wall,bevel:1},...stamp(mark,0,0,4,0,.6)]});
}
const cradlePiece=(p,c)=>extrude({outline:cWall(p,c),z1:3,bevel:.4});

/* ---------- soft jaws: a plate with a lip over the top of the vise jaw and a groove for round things ---------- */
export function jawSize(p,c){
  const r=p.groove/2+c,deep=r*.6,thick=deep+3,vc=p.height*.58,half=Math.sqrt(r*r-(r-deep)**2);
  return {r,deep,thick,vc,half,lip:12,cap:4};
}
function jawProfile(p,c){
  const s=jawSize(p,c),beta=Math.asin(Math.min(1,s.half/s.r))/DEG;
  const groove=s.vc-s.half>2&&s.vc+s.half<p.height+1?arc(s.thick+s.r-s.deep,s.vc,s.r,180+beta,180-beta,48):[];
  return fillet([[0,0],[s.thick,0],...groove,[s.thick,p.height+s.cap],[-s.lip,p.height+s.cap],[-s.lip,p.height],[0,p.height]],2);
}
function jaw(p,c,wide,mark){
  const s=jawSize(p,c);
  const number=mark&&wide>=14&&s.thick>=7&&s.vc-s.half>15?engrave(mark,{x:s.thick/2,y:8,angle:90,px:.5,top:wide}):[];
  return extrude({outline:jawProfile(p,c),z1:wide,bevel:.7,features:number});
}
/** Two jaws, the lips pointing away from each other as they print. */
const jawPair=(p,c,mark)=>{const s=jawSize(p,c);return merge(jaw(p,c,p.width,mark),move(jaw(p,c,p.width,mark),s.thick+s.lip+6))};

/* ---------- picks and pins, lofted so they print lying down ---------- */
function pickSections(p){
  const w=clamp(p.cord*1.5,2,7),t=clamp(p.cord*.45,.8,2.2),L=p.length;
  return [{x:0,w:w*.6,h:t*.5},{x:.4,w:w*.85,h:t*.75},{x:1.4,w,h:t},{x:8,w:w*.85,h:t*1.4},{x:24,w:4,h:3.6},{x:45,w:5,h:5},
    {x:54,w:10,h:8},{x:58,w:12,h:9,r:.8},{x:L-6,w:12,h:9,r:.8},{x:L-2,w:11,h:8},{x:L,w:6,h:5}];
}
const pick=p=>loft(pickSections(p));
const pickPiece=(p)=>{const all=pickSections(p);return loft([...all.slice(0,5),{x:30,w:4.2,h:3.8},{x:31,w:3,h:2.6}])};
export const pinSize=(p,c)=>({d:Math.max(1.6,p.bore-2*c)});
function pinSections(p,c){
  const {d}=pinSize(p,c),R=p.reach;
  return [{x:0,w:d*.55,h:d*.55},{x:Math.min(1,d*.2),w:d*.88,h:d*.88},{x:d*.45,w:d,h:d},{x:R,w:d,h:d},{x:R+5,w:11,h:11},{x:R+8,w:12,h:11,r:.8},{x:R+58,w:12,h:11,r:.8},{x:R+62,w:8,h:7}];
}
export const pin=(p,c)=>loft(pinSections(p,c));
export const pinPiece=(p,c)=>{const {d}=pinSize(p,c),all=pinSections(p,c);return loft([...all.slice(0,3),{x:18,w:d,h:d},{x:19,w:d*.7,h:d*.7}])};

/* ---------- seat tool: a flat blade for the slot in the soft seat or the crown ---------- */
export function seatSize(p,c){
  const bladeW=Math.min(p.slotLength,p.bore-2*c),bladeT=Math.max(.6,p.slot-2*c),shaft=Math.max(bladeT+.4,(p.bore-2*c)*.72);
  return {bladeW,bladeT,shaft};
}
function seatSections(p,c){
  const s=seatSize(p,c),k=p.slotDepth,R=Math.max(p.reach,k+14);
  return [{x:0,w:s.bladeW,h:s.bladeT,r:.25},{x:k+.3,w:s.bladeW,h:s.bladeT,r:.25},{x:k+5,w:s.shaft,h:s.shaft,r:.7},{x:R,w:s.shaft,h:s.shaft,r:.7},
    {x:R+5,w:13,h:10},{x:R+8,w:14,h:10,r:.8},{x:R+58,w:14,h:10,r:.8},{x:R+62,w:9,h:7}];
}
const seat=(p,c)=>loft(seatSections(p,c));
const seatPiece=(p,c)=>loft([...seatSections(p,c).slice(0,3),{x:p.slotDepth+14,...(({shaft})=>({w:shaft,h:shaft,r:.7}))(seatSize(p,c))}]);

/* ---------- parts trays, one pocket for each step, named ---------- */
export const TRAY1=["PLUGGER","KRONEBOLT","VENTILFJÆR","HP-VENTIL","KRONE+SKIVE","ENDEKAPPE","YTRE MEMBR.","JUSTERSKRUE","HOVEDFJÆR","FJÆRHOLDER","KLEMME","MEMBRAN","LØFTEPINNE","DIN+FILTER","O-RINGER"];
export const TRAY2=["STRIPS","SLANGEMUTTER","DUSJKNAPP","BLINDSTYKKE","VENTURISPAK","JUSTERRATT","FJÆRPINNE","FJÆRJUSTER.","VENTIL+FJÆR","MOTVEKT","LP-SETE","KRONE"];
const GAP=4,STRIP=7,COLS=3,ROWS=2;
export function traySize(p,names){
  const rows=Math.ceil(names.length/COLS),cellW=p.pw+GAP,cellD=p.pd+GAP+STRIP;
  return {rows,cellW,cellD,width:COLS*cellW+GAP,depth:rows*cellD+GAP};
}
/** Where pocket i has its middle, in one plate that holds all of them. */
export const pocketAt=(p,names,i)=>{
  const s=traySize(p,names);
  return [(i%COLS-(COLS-1)/2)*s.cellW,((s.rows-1)/2-Math.floor(i/COLS))*s.cellD+STRIP/2];
};
function trayPlate(p,names,from,count,mark,plain){
  const part=names.slice(from,from+count),s=traySize(p,part),top=p.ph+1.6;
  const features=part.flatMap((name,i)=>{
    const [x,y]=pocketAt(p,part,i),label=plain?name:`${from+i+1} ${name}`,px=Math.min(.55,(p.pw+1)/textWidth(label,1));
    return [{outline:rect(x,y,p.pw,p.pd,6),z:1.6},...engrave(label,{x,y:y-p.pd/2-STRIP/2-.3,px,top})];
  });
  if(mark)features.push(...engrave(mark,{x:s.width/2-2.4,y:0,px:.4,angle:90,top,depth:.4}));
  return extrude({outline:rect(0,0,s.width,s.depth,7),z1:top,bevel:.6,features});
}
/** Plates of two rows, so that each fits a printer with a bed of 220 mm. */
export const plates=names=>Array.from({length:Math.ceil(names.length/(COLS*ROWS))},(_,i)=>({from:i*COLS*ROWS,names:names.slice(i*COLS*ROWS,(i+1)*COLS*ROWS)}));
const trays=(names,plain=false)=>(p,c,mark)=>plates(names).map((plate,i)=>["abc"[i],trayPlate(p,names,plate.from,plate.names.length,mark,plain)]);
/** Trays whose names are written as they are, without a number in front. */
export const plateTrays=names=>trays(names,true);
export const trayPiece=p=>extrude({outline:rect(0,0,p.pw+2.4,p.pd+2.4,7),z1:3.6,bevel:.3,features:[{outline:rect(0,0,p.pw,p.pd,6),z:.6}]});

/* ---------- drying stand: pegs for hoses and rings, slots for the water ---------- */
export const standSize=p=>({width:Math.max(150,p.count*(p.peg+34)+16),depth:104});
export const pegAt=(p,i)=>{const s=standSize(p),n=p.count;return [((i%n)-(n-1)/2)*(s.width-24)/n,i<n?22:-26]};
function stand(p,c,mark){
  const s=standSize(p),n=p.count,step=(s.width-24)/n;
  const slots=Array.from({length:n},(_,i)=>rect((i-(n-1)/2)*step,-2,step*.62,7,3.4));
  return extrude({outline:rect(0,0,s.width,s.depth,10),holes:slots,z1:5,bevel:1.5,features:[
    ...Array.from({length:n*2},(_,i)=>{const [x,y]=pegAt(p,i);return {outline:circle(x,y,p.peg/2,64),z:5+(i<n?p.tall:p.tall*.55),bevel:p.peg*.4}}),
    ...stamp(mark,0,-s.depth/2+7,5,0,.6)]});
}
const standPiece=p=>extrude({outline:rect(0,0,p.peg+12,p.peg+12,3),z1:2,bevel:.5,features:[{outline:circle(0,0,p.peg/2,64),z:2+Math.min(16,p.tall),bevel:p.peg*.4}]});

/* ---------- bag labels ---------- */
export const TAGS=["1. TRINN","2. TRINN","NYE O-RINGER","GAMLE DELER","METALL","GUMMI","SLANGER","EIER:"];
function tag(p,text){
  const w=p.width,h=p.height,px=Math.min(.7,(w-14)/textWidth(text,1),(h-5)/7);
  return extrude({outline:rect(0,0,w,h,4),holes:[circle(-w/2+5,0,2.2,64)],z1:2,bevel:.4,features:engrave(text,{x:4,y:0,px,top:2})});
}
const tags=p=>merge(TAGS.map((text,i)=>move(tag(p,text),(i%2?1:-1)*(p.width/2+2),(1.5-Math.floor(i/2))*(p.height+4))));

/* ---------- the list ---------- */
const SOLID="0,2 mm lag, 4 vegger, 60 % fyll";
const LIGHT="0,2 mm lag, 3 vegger, 20 % fyll";
const hookTool=(id,mark,name,part,steps,d,dMin,dMax)=>({
  id,mark,name,
  does:`Krok rundt ${part} med én tapp som går inn i et av hullene i siden. Du drar i håndtaket. Én tapp gjør at den passer uansett hvor langt det er mellom hullene.`,
  steps,
  fields:[measure("d",`Ytre diameter på ${part}`,d,dMin,dMax,"Utvendige kjever tvers over, der hullene sitter."),
    measure("hole","Diameter på hullet",4,2,7,"Innvendige kjever i ett av hullene."),
    measure("depth","Dybden på hullet",3,1.2,6,"Dybdepinnen i enden av skyvelæret, rett ned i hullet."),
    choice("length","Lengde på håndtaket",120,80,170,"Kortere håndtak gir mindre kraft. Det er en fordel i plast."),
    choice("thick","Tykkelse",9,7,14,"Tykkere tåler mer.")],
  build:hook,piece:hookPiece,
  print:{material:"PETG. PLA går, men blir mykt i varm bil.",settings:"0,2 mm lag, 5 vegger, 60 % fyll",lie:"Flatt, med tappen mot plata (slik filen ligger).",support:"Ingen."},
  strength:"Tåler å løsne en kappe som er trukket til for hånd og går lett. Tappen er det svake punktet og ryker før kappen skades.",
  real:"Kappen sitter fast, har saltbelegg eller tappen bøyer seg. Bruk C-nøkkel i stål eller lever inn."
});

export const COMMON_TOOLS=[
  hookTool("kappe","V1","C-nøkkel til endekappen","endekappen",[["C4","demonter1"],["C12","sammen"]],54,30,80),
  hookTool("klemme","V2","C-nøkkel til membranklemmen","membranklemmen",[["C5","demonter1"],["C9","sammen"]],46,25,70),
  {id:"front",mark:"V3",name:"Verktøy til frontdekselet",
    does:"Ring med knaster som griper i hakkene på dekselet på 2. trinn. Åpningen i midten går klar av dusjknappen.",
    steps:[["D3","demonter2"],["D14","sammen"]],
    fits:"Passer også til dekslene på ATX og G260 når du måler på dem.",
    fields:[measure("bcd","Diameter midt mellom hakkene",72,40,100,"Fra midten av ett hakk til midten av det motsatte. Står de ikke rett overfor hverandre: mål sirkelen de ligger på."),
      measure("width","Bredde på hakket, inn mot midten",5,2,10,"Hakkets mål fra ytterkant mot midten av dekselet."),
      measure("len","Lengde på hakket, langs kanten",10,3,20,"Hakkets mål rundt langs sirkelen."),
      measure("height","Dybde på hakket",3,1.2,7,"Dybdepinnen, fra overflaten til bunnen av hakket."),
      measure("hole","Diameter på dusjknappen",48,0,70,"Utvendige kjever over knappen. 0 gir ring uten hull."),
      choice("count","Antall knaster",3,2,8,"Tell hakkene. Velg et tall som går opp i antallet."),
      choice("length","Lengde på håndtaket",80,50,130,"Kort er nok. Dekselet skal ikke stå hardt.")],
    build:face,piece:facePiece,
    print:{material:"PETG eller PLA.",settings:SOLID,lie:"Flatt, med knastene opp.",support:"Ingen."},
    strength:"Til et deksel som går for hånd med lett motstand. Knastene skjæres av hvis du tvinger.",
    real:"Dekselet står fast eller knastene glipper. Bruk XTX-verktøyet, så hakkene i dekselet ikke ødelegges."},
  {id:"vugge",mark:"V4",name:"Vugge til 2. trinn",
    does:"Holder 2. trinn med forsiden ned, så det ligger i ro når munnstykket og ventilrøret tas ut eller settes i.",
    steps:[["D4","demonter2"],["D12","sammen"]],
    fields:[measure("d","Diameter på frontdekselet",96,60,115,"Utvendige kjever tvers over den bredeste delen av dekselet."),
      choice("wall","Høyde på kanten",16,8,30,"Høyden på veggen rundt."),
      choice("gap","Bredde på åpningen",32,15,60,"Plass til fingeren når du løfter.")],
    build:cradle,piece:cradlePiece,
    print:{material:"PLA holder. Klaring 0,4 mm hvis du vil ha den løs.",settings:LIGHT,lie:"Flatt, slik filen ligger.",support:"Ingen."},
    strength:"Bærer regulatoren trykkløs. Den er ikke en skrustikke og tar ikke imot moment.",
    real:"Når du skal holde imot mens noe skrus fast: hold i delen manualen sier, med riktig nøkkel."},
  {id:"bakker",mark:"V5",name:"Myke bakker til skrustikka",
    does:"To bakker som henger over kjevene i skrustikka. Sporet holder arbeidshåndtaket uten å merke det.",
    steps:[["C1","demonter1"],["C10","sammen"]],
    fields:[measure("width","Bredde på skrustikkekjeven",100,25,150,"Utvendige kjever over hele kjeven.",1),
      measure("height","Høyde på kjeven",30,18,60,"Fra toppen av kjeven og ned til der stålet slutter.",1),
      measure("groove","Diameter på det som skal holdes",18,6,35,"Arbeidshåndtaket der det spennes fast.")],
    build:jawPair,piece:(p,c)=>jaw(p,c,8),
    print:{material:"PETG. TPU hvis du har det.",settings:SOLID,lie:"På siden, slik filen ligger.",support:"Ingen."},
    strength:"Spenn bare så håndtaket ikke snurrer. Aldri rundt huset på 1. trinn: det kan klemmes skjevt også gjennom plast.",
    real:"Bakker i aluminium eller messing når du skal bruke momentnøkkel og plasten gir etter."},
  {id:"pirk",mark:"V6",name:"O-ringpirker",
    does:"Flat, avrundet spiss til å lirke ut O-ringer uten å lage riper i sporet. Plast er mykere enn messing og krom.",
    steps:[["C6","demonter1"],["D2","demonter2"]],
    fields:[measure("cord","Tykkelsen på O-ringen",2,1.2,5,"Utvendige kjever lett over snoren på en O-ring som er ute. Ikke klem."),
      choice("length","Lengde",130,95,160,"Hele verktøyet.")],
    build:pick,piece:pickPiece,
    print:{material:"PETG. PLA-spisser brekker lettere.",settings:"0,12 mm lag, 4 vegger, 100 % fyll",lie:"Flatt på undersiden, med brem.",support:"Ingen."},
    strength:"Bare for å løfte ringen. Spissen bøyer seg før den skader noe. Puss bort grader før bruk.",
    real:"Ringen sitter dypt eller er hard. Et O-ringsett i messing eller herdet plast er billig. Aldri stål."},
  {id:"pinne",mark:"V7",name:"Pinne til ventil og filter",
    does:"Rund pinne med avrundet ende til å skyve ut ventilen i 2. trinn og filteret i 1. trinn.",
    steps:[["D6","demonter2"],["C7","demonter1"]],
    fields:[measure("bore","Diameter på hullet pinnen skal inn i",5,2.5,12,"Innvendige kjever i åpningen. Mål den trangeste veien."),
      measure("reach","Så langt den må nå inn",45,20,90,"Dybdepinnen ned til det som skal skyves.",1)],
    build:pin,piece:pinPiece,
    print:{material:"PETG.",settings:"0,12 mm lag, 5 vegger, 100 % fyll",lie:"Liggende, med brem.",support:"Ingen. Tynne pinner kan trenge støtte under tuppen."},
    strength:"Lett skyv med fingrene. Under 3 mm knekker den lett.",
    real:"Det som skal ut står fast. En trepinne virker like godt. Aldri hammer."},
  {id:"sete",mark:"V8",name:"Seteverktøy med spor",
    does:"Flatt blad til sporet i kronen i 2. trinn. Bare til lett dreiing.",
    steps:[["D7","demonter2"],["D13","sammen"]],
    fields:[measure("slot","Bredde på sporet",1.6,1,3,"Innvendige kjever, eller prøv med bladsøker."),
      measure("slotLength","Lengde på sporet",6,3,12,"Fra ende til ende."),
      measure("slotDepth","Dybde på sporet",1.5,.6,4,"Dybdepinnen ned i sporet."),
      measure("bore","Diameter på hullet verktøyet går inn i",8,4,16,"Innvendige kjever i enden av ventilrøret."),
      choice("reach","Lengde på skaftet",40,25,70,"Så det når inn til sporet.")],
    build:seat,piece:seatPiece,
    print:{material:"PETG.",settings:"0,12 mm lag, 5 vegger, 100 % fyll",lie:"Flatt på undersiden, med brem.",support:"Ingen."},
    strength:"Svært lite. Et blad på rundt 1 mm i plast tåler bare å skru inn en del som allerede går lett. Det brekker heller enn å løsne noe.",
    real:"Alltid når kronen sitter, og til slutt når den stilles. Kanten på kronen tåler ikke et skjevt verktøy."},
  {id:"brett1",mark:"V9",name:"Delebrett til 1. trinn",
    does:"Tre små brett med ett rom for hvert steg, nummerert i den rekkefølgen delene kommer ut.",
    steps:[["A3","start"],["C1","demonter1"]],
    fields:[measure("pw","Bredde på rommet",60,35,66,"Mål den største delen som skal oppi (ofte endekappen), og legg til noen millimeter.",1),
      measure("pd","Dybde på rommet",58,35,66,"Samme mål den andre veien.",1),
      choice("ph","Høyde på kanten",10,6,20,"Dypere rom velter ikke så lett ut.")],
    build:trays(TRAY1),piece:trayPiece,
    print:{material:"PLA.",settings:"0,2 mm lag, 2 vegger, 10 % fyll",lie:"Flatt.",support:"Ingen."},
    strength:"Oppbevaring. Vaskes i lunkent vann, ikke i oppvaskmaskin.",
    real:"Deler til oksygen legges ikke rett i plastbrettet. Bruk rene poser eller rustfri skål."},
  {id:"brett2",mark:"V10",name:"Delebrett til 2. trinn",
    does:"To brett for de små delene i 2. trinn, i rekkefølge. Dekslene, membranen og ventilrøret legges på matten ved siden av.",
    steps:[["A3","start"],["D1","demonter2"]],
    fields:[measure("pw","Bredde på rommet",60,35,66,"Mål den største smådelen (ofte dusjknappen), og legg til noen millimeter.",1),
      measure("pd","Dybde på rommet",58,35,66,"Samme mål den andre veien.",1),
      choice("ph","Høyde på kanten",10,6,20,"Dypere rom velter ikke så lett ut.")],
    build:trays(TRAY2),piece:trayPiece,
    print:{material:"PLA.",settings:"0,2 mm lag, 2 vegger, 10 % fyll",lie:"Flatt.",support:"Ingen."},
    strength:"Oppbevaring. Vaskes i lunkent vann, ikke i oppvaskmaskin.",
    real:"Deler til oksygen legges ikke rett i plastbrettet. Bruk rene poser eller rustfri skål."},
  {id:"stativ",mark:"V11",name:"Stativ til tørking",
    does:"Pigger å henge ringer, membraner og slanger på, og slisser så vannet renner unna.",
    steps:[["E4","vask"]],
    fields:[choice("peg","Diameter på piggene",8,4,14,"Må være klart mindre enn hullet i ringene."),
      choice("tall","Høyde på de bakre piggene",45,20,80,"De fremre blir litt over halvparten."),
      choice("count","Pigger i hver rad",4,2,5,"To rader.")],
    build:stand,piece:standPiece,
    print:{material:"PETG tåler varmen bedre enn PLA.",settings:LIGHT,lie:"Flatt, piggene opp.",support:"Ingen."},
    strength:"Bærer våte smådeler. Ikke hele regulatoren.",
    real:"Deler til oksygen tørkes med filtrert luft eller nitrogen på rent, lofritt underlag, ikke på skrevet plast."},
  {id:"etiketter",mark:"V12",name:"Etiketter til poser",
    does:"Åtte merkelapper med hull til strips eller snor. De henges utenpå posen.",
    steps:[["A3","start"],["E13","vask"]],
    fields:[choice("width","Bredde",48,36,70,"Hver lapp."),choice("height","Høyde",16,12,24,"Hver lapp.")],
    build:p=>tags(p),piece:p=>tag(p,"1. TRINN"),
    print:{material:"PLA.",settings:"0,2 mm lag, 2 vegger, 15 % fyll",lie:"Flatt.",support:"Ingen."},
    strength:"Bare merking. Bytt filamentfarge i sporene, eller tegn i dem med tusj, så teksten synes.",
    real:"Posen med oksygenrene deler merkes med dato og navn på selve posen, slik guiden beskriver."}
];
export const defaults=tool=>Object.fromEntries(tool.fields.map(field=>[field.key,field.value]));
/** The numbers as they are used: inside the limits, whole where the field counts in whole. */
export const valid=(tool,values={})=>Object.fromEntries(tool.fields.map(field=>{
  const n=Number(String(values[field.key]??"").replace(",","."));
  const v=values[field.key]===undefined||values[field.key]===""||!Number.isFinite(n)?field.value:clamp(n,field.min,field.max);
  return [field.key,field.step>=1?Math.round(v):v];
}));
/** Named solids to print: the whole tool, or its test piece. */
export function solids(tool,values,clearance,part="hel"){
  const p=valid(tool,values);
  if(part==="prove")return [["prove",tool.piece(p,clearance)]];
  const made=tool.build(p,clearance,tool.mark);
  return Array.isArray(made)?made:[["",made]];
}
