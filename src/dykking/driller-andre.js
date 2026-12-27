// The other drills: breathing and buoyancy, up and down a line, star and nail, trim, the two kicks
// and taking the regulator out, changing to the backup and back.
import {rig,breathe,breath,exhaling,line,circle,label,inset,n1,lerp,PARK,placed,grip} from "./driller-core.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {anchors,diverSVG,pose,project,toWorld} from "./teknikk-dykker.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {volumeAt,pressureAt} from "./dive-physics.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";

const MOUTH=anchors({head:38}).mouth;
const REST=[170,50],FAR=[180,38];
const num=v=>v.toFixed(1).replace(".",",");
const level=(narrow,wide=[-330,-280,660],tight=[-190,-170,420])=>{const [x,y,w]=narrow?tight:wide;return {x,y,w}};
const lungs=(place,size)=>placed(place,`<ellipse cx="70" cy="-2" rx="${n1(24+size*16)}" ry="${n1(8+size*13)}" fill="#ffb35c" fill-opacity=".82" stroke="#ffffff" stroke-width="2.5"/>`+
  line("M96 -4Q116 -4 134 8","#ffb35c",5));

export const pust={
  id:"pust",title:"Pust og oppdrift",floor:190,
  base:{y:0,lung:.5,rhythm:0},
  steps:[
    {name:"Klar",gjor:"Ligg vannrett og i ro med nesten tom vest og halvfulle lunger.",
      skjer:"Du verken stiger eller synker. Det kalles å være nøytral.",keys:[{}]},
    {name:"Pust inn",gjor:"Trekk pusten sakte og dypt.",
      skjer:"Lungene fortrenger mer vann, og etter et par sekunder begynner du å stige.",
      keys:[{lung:1},{y:-55}],move:1.4},
    {name:"Pust ut",gjor:"Slipp pusten sakte ut.",
      skjer:"Lungene blir mindre, og du synker igjen. Endringen kommer litt etter pusten.",
      keys:[{lung:0},{y:30}],move:1.6},
    {name:"Rolig rytme",gjor:"Pust jevnt uten å holde pusten, og snu pusten før du har flyttet deg langt.",
      skjer:"Du gynger litt rundt samme høyde. Vil du opp eller ned, lar du innpustet eller utpustet vare litt lenger.",
      keys:[{lung:.5,y:0,rhythm:1}],move:1.4,hold:10},
  ],
  draw(s,{clock,narrow}){
    const wave=breath(clock),late=breath(clock-1.2);
    const lung=lerp(s.lung,.5+.5*wave,s.rhythm),y=s.y+lerp(breath(clock)*2,-late*24,s.rhythm);
    const place={x:-10,y};
    const d=rig({place,air:.5,hands:[REST,FAR]});
    const ref=lx=>line(`M${lx} -150V150`,"#9fbccb",3,'stroke-dasharray="2 14"')+line(`M${lx-14} 0h28`,"#e8f4fa",4);
    const svg=ref(narrow?-182:-300)+d.svg+lungs(place,lung);
    const cam=level(narrow,[-330,-235,660],[-210,-195,440]);
    const emit=s.rhythm>.5?breathe(d,clock,"p"):s.lung<.35?[{id:"p",x:d.mouth[0],y:d.mouth[1],rate:14,size:7}]:[];
    return {svg,cam,emit,divers:[d],held:[],lung,
      focus:[[60,y,70],[60,y,62],[60,y,54],[60,y,70]],
      hud:lung>.66?"Fulle lunger: litt positiv":lung<.34?"Tomme lunger: litt negativ":"Halvfulle lunger: nøytral"};
  },
};

// Up and down between 9 and 6 m. The same gas takes more room higher up.
const PER_METRE=115,depthY=d=>(d-9)*PER_METRE,NEUTRAL=6;
export const gasFor=(litres,depth)=>litres*pressureAt(depth);
export const linje={
  id:"linje",title:"Opp og ned langs line",floor:420,
  base:{depth:9,gas:gasFor(NEUTRAL,9),dump:0},
  steps:[
    {name:"Klar på 9 m",gjor:"Hold linen lett med én hånd og bli nøytral.",
      skjer:"Lufta i vesten tar akkurat så mye plass som du trenger.",keys:[{}]},
    {name:"Start opp",gjor:"Se opp, pust litt dypere og la deg stige sakte langs linen.",
      skjer:"Trykket faller, så lufta i vesten utvider seg og løfter mer.",
      keys:[{depth:7.8}],move:2.6},
    {name:"Slipp luft",gjor:"Stopp. Hold inflatorslangen høyt og trykk på tømmeknappen.",
      skjer:"Lufta går ut øverst. Du slipper bare det som har utvidet seg.",
      keys:[{dump:1},{gas:gasFor(NEUTRAL,7.8)},{dump:0}],move:1.1,hold:2.4},
    {name:"Videre til 6 m",gjor:"Stig rolig videre og pust jevnt hele veien.",
      skjer:"Lufta utvider seg igjen. Jo grunnere du er, desto fortere må du følge med.",
      keys:[{depth:6}],move:2.6},
    {name:"Nøytral på 6 m",gjor:"Slipp litt luft til og bli liggende i ro ved linen.",
      skjer:"Når du står stille uten å dra i linen, er du nøytral.",
      keys:[{dump:1},{gas:gasFor(NEUTRAL,6)},{dump:0}],move:1.1,hold:4},
  ],
  draw(s,{clock,narrow}){
    const litres=volumeAt(s.gas,s.depth),y=depthY(s.depth)+breath(clock)*3;
    const LX=205,up=[168,-66];
    const far=[lerp(FAR[0],up[0],s.dump),lerp(FAR[1],up[1],s.dump)];
    // The wing is drawn with more change than the litres, so that it can be seen.
    const d=rig({place:{x:0,y},air:Math.max(0,(litres-5)*9),hands:[[LX,32],far],holds:[true,false]});
    let svg=line(`M${LX} ${depthY(9)-800}V600`,"#e8f4fa",5);
    for(const m of [5,6,7,8,9,10])svg+=line(`M${LX-16} ${depthY(m)+32}h32`,"#e8f4fa",5)+label(LX+28,depthY(m)+43,`${m} m`,narrow?27:30);
    svg+=d.svg;
    let tip=null;
    if(s.dump>.05){
      tip=d.hands[1];
      svg+=placed({x:0,y},line(`M100 -30C130 -36 ${n1(far[0]-30)} ${n1(far[1]-22)} ${n1(far[0])} ${n1(far[1])}`,"#c4d9e3",8)+line(`M${n1(far[0])} ${n1(far[1])}l10 -10`,"#e8f4fa",11)+grip(far));
    }
    const cam=narrow?{x:-150,y:y-215,w:450}:{x:-310,y:y-260,w:700};
    const emit=breathe(d,clock,"l");
    if(s.dump>.8)emit.push({id:"dump",x:tip[0]+10,y:tip[1]-14,rate:22,size:8});
    return {svg,cam,emit,divers:[d],held:[[d.hands[0],[LX,y+32],"line"]],litres,
      focus:[[LX,y+32,48],[55,y-35,82],d.hands[1].concat(54),[55,y-35,82],[LX,y+32,56]],
      hud:`${num(s.depth)} m, ${num(litres)} liter luft i vesten`};
  },
};

// Star and nail, seen from above with the diver lying on one side.
const leg=(f,a,k,r,p,o)=>({f,a,k,r,p,o});
const starLegs=[leg(34,2,8,0,70,0),leg(-34,2,8,0,70,0)],nailLegs=[leg(1,1,2,0,82,0),leg(-1,1,2,0,82,0)];
const star={arms:[{arm:82,elbow:8},{arm:-78,elbow:8}],legs:starLegs,head:14};
const nail={arms:[{arm:176,elbow:4},{arm:182,elbow:4}],legs:nailLegs,head:14};
/** Seen from the head end: the chest faces right, the tank sits on the back and drags the roll. */
function fromHead(s){
  const out=s.spread,arm=24+out*50;
  return `<g transform="rotate(${n1(-s.roll)})">${line(`M0 -30V${n1(-30-arm)}M0 30V${n1(30+arm)}`,"#e8f4fa",15)}${line(`M0 -30V${n1(-30-arm)}M0 30V${n1(30+arm)}`,"#174862",10)}
    <ellipse rx="21" ry="34" fill="#174862" stroke="#e8f4fa" stroke-width="3"/><circle cx="-31" r="14" fill="#8fb0c0" stroke="#e8f4fa" stroke-width="3"/>
    <circle cx="5" r="16" fill="#0e3348" stroke="#e8f4fa" stroke-width="3"/><path d="M14 -8q8 8 0 16" fill="none" stroke="#8fdcf5" stroke-width="5" stroke-linecap="round"/></g>`+
    line("M-60 34v26m-7 -8l7 8l7 -8","#e8f4fa",3);
}
export const stjerne={
  id:"stjerne",title:"Sjøstjerne og spiker",floor:2000,above:true,
  base:{...star,arms:[{arm:40,elbow:60},{arm:30,elbow:60}],legs:[leg(8,3,30,0,72,0),leg(-4,3,30,0,72,0)],roll:0,spread:.4,sweep:0},
  steps:[
    {name:"Legg deg på siden",gjor:"Vri deg rolig over på den ene siden og bli nøytral.",
      skjer:"Her ser du dykkeren ovenfra. Det lille vinduet viser den samme dykkeren fra hodet.",keys:[{}]},
    {name:"Sjøstjerne",gjor:"Før armer og bein sakte ut til hver sin side.",
      skjer:"Store flater langt fra kroppen bremser rullingen, så det er lett å ligge.",keys:[{...star,spread:1}],move:2},
    {name:"Spiker",gjor:"Samle armene langs kroppen og legg beina inntil hverandre.",
      skjer:"Nå er det lite som bremser, og du merker fort hva som vil vippe deg.",keys:[{...nail,spread:0}],move:2,hold:2},
    {name:"Rullen kommer",gjor:"Hold deg strak og kjenn etter uten å rette opp med en gang.",
      skjer:"Flaska på ryggen trekker nedover, og du ruller sakte mot ryggen.",keys:[{roll:68}],move:3.4,hold:1.6},
    {name:"Åpne igjen",gjor:"Før en arm og et bein ut og vri deg rolig tilbake på siden.",
      skjer:"Rullen stopper. Små bevegelser er nok når de starter tidlig.",keys:[{...star,spread:1},{roll:0}],move:1.8},
  ],
  draw(s,{clock,narrow,uid}){
    const drift=breath(clock)*4,squash=Math.cos(s.roll*.75*Math.PI/180);
    const d=diverSVG({head:s.head,arms:s.arms,legs:s.legs},{air:1,regulator:true});
    const cam=narrow?{x:-250,y:-250,w:500}:{x:-350,y:-215,w:700};
    let svg="";
    for(let i=0;i<34;i++){const x=((i*347)%1100)-550,y=((i*211)%760)-380,r=7+(i*13)%22;
      svg+=`<ellipse cx="${x}" cy="${y}" rx="${r*1.4}" ry="${r}" fill="#0f4c60" opacity=".55"/>`}
    svg+=`<g transform="translate(0 ${n1(drift)}) scale(1 ${n1(squash*100)/100})">${d}</g>`;
    const h=cam.w*(narrow?1:.625),win=narrow?[.8,.17,.16]:[.86,.23,.2];
    svg+=inset({...cam,h},uid,win,fromHead(s),"Sett fra hodet");
    const centre=[cam.x+win[0]*cam.w,cam.y+win[1]*h,win[2]*h*1.08];
    return {svg,cam,emit:[{id:"s",x:150,y:10+drift,rate:exhaling(clock)?10:0,size:5}],divers:[],held:[],
      focus:[centre,[0,drift,215],[0,drift,120],centre,centre],
      hud:s.roll>8?"Du ruller mot ryggen":s.spread>.7?"Bred: stabil":s.spread<.2?"Smal: lett å velte":"På siden"};
  },
};

// Trim: what tips a level diver. A positive tilt lifts the head.
const flat={arm:30,elbow:36};
const bent=[leg(0,4,82,0,70,0),leg(0,4,82,0,70,0)],long=[leg(2,3,6,0,78,0),leg(-2,3,6,0,78,0)];
export const trim={
  id:"trim",title:"Trim",floor:150,
  base:{...flat,head:42,legs:bent,tip:0,part:0},
  steps:[
    {name:"Flatt",gjor:"Ligg vannrett med bøyde knær, stram hofte og hendene foran deg.",
      skjer:"Tyngde og oppdrift står rett over hverandre, så du blir liggende.",keys:[{}]},
    {name:"Armene fram",gjor:"Strekk armene langt fram.",
      skjer:"Mer vekt kommer framover, og hodet synker litt.",keys:[{arm:2,elbow:4},{tip:-9}],move:1.3},
    {name:"Armene bak",gjor:"Legg armene langs siden.",
      skjer:"Vekten flyttes bakover, og beina begynner å synke.",keys:[{arm:178,elbow:4},{tip:11}],move:1.5},
    {name:"Strake bein",gjor:"Strekk beina rett bak deg.",
      skjer:"Føttene kommer langt fra midten og drar beina enda mer ned.",keys:[{legs:long},{tip:21}],move:1.4},
    {name:"Tilbake",gjor:"Bøy knærne og før hendene fram igjen.",
      skjer:"Du ligger flatt igjen. Flytt én ting om gangen, så du merker hva som virker.",keys:[{...flat,legs:bent},{tip:0}],move:1.4},
  ],
  draw(s,{clock,narrow}){
    const y=breath(clock)*3,place={x:0,y,rotate:-s.tip};
    const svg=line("M-270 0H250","#e8f4fa",2,'stroke-dasharray="3 12" opacity=".7"')+diverSVG({head:s.head,arm:s.arm,elbow:s.elbow,legs:s.legs},{air:1,...place});
    const a=anchors({head:s.head,arm:s.arm,elbow:s.elbow}),mouth=a.mouth,c=Math.cos(-s.tip*Math.PI/180),n=Math.sin(-s.tip*Math.PI/180),w=([px,py])=>[px*c-py*n,y+px*n+py*c];
    const hand=w(a.hands[0]);
    const cam=level(narrow,[-310,-215,600],[-285,-260,540]);
    return {svg,cam,emit:exhaling(clock)?[{id:"t",x:w(mouth)[0],y:w(mouth)[1],rate:12,size:6}]:[],divers:[],held:[],
      focus:[[0,y,60],hand.concat(44),hand.concat(44),w([-190,0]).concat(95),[0,y,60]],
      hud:Math.abs(s.tip)<3?"Vannrett":s.tip>0?"Beina synker":"Hodet synker"};
  },
};

// Kicks over the bottom. `walk` is how far the diver has swum, so the bottom can slide past.
function silt(d,clock,on){
  if(!on)return [];
  const [x,y]=d.world([-215,60]);
  return [{id:"silt",x:x+Math.sin(clock*7)*30,y:Math.max(y,150),rate:16*on,size:18,kind:"silt"}];
}
const jets=(x,y,clock,power)=>power<.05?"":[0,1,2].map(i=>{const u=(clock*.9+i/3)%1;
  return line(`M${n1(x-u*90)} ${n1(y+(i-1)*24)}h-34`,"#bfe6f5",4,`opacity="${n1((1-u)*power)}"`)}).join("");
export function flutterLegs(clock,amp,hip,full=false){
  const turn=clock*Math.PI*2/1.6;
  return [0,Math.PI].map(shift=>full
    ?leg(17*Math.sin(turn+shift)*amp,3,7+9*(1-Math.cos(turn+shift))*amp,0,75,0)
    :hip
    ?leg(12+30*Math.sin(turn+shift)*amp,3,18,0,35,0)
    :leg(12*Math.sin(turn+shift)*amp,3,30+18*Math.cos(turn+shift+1)*amp,0,70,0));
}
function flutterVariant(kind){
  if(kind==="full")return [
    {name:"Ligg flatt",gjor:"Ligg vannrett med strake, samlede bein.",skjer:"Kroppen er en rett linje fra hodet til finnene.",keys:[{amp:0,look:0}]},
    {name:"Spark fra hofta",gjor:"La sparket starte i hofta, med nesten strake bein.",skjer:"Beina går hver sin vei, omtrent en halv meter fra hverandre ved finnetuppene.",keys:[{amp:1}],hold:4},
    {name:"Løse ankler",gjor:"La anklene være myke og følge etter, med strake tær.",skjer:"Bladene bøyer seg mot bevegelsen og skyver vannet bakover.",keys:[{amp:1}],hold:4},
    {name:"Se hvor strålen går",gjor:"Se bak deg, og husk at vannet også går nedover.",skjer:"Nær bunnen bytter du til korte spark eller froskespark.",keys:[{look:1,amp:.3}],hold:4},
  ];
  const steps=kind==="wrong"?[
    {name:"Beina henger",gjor:"Du ligger med hodet høyt og beina lavt.",skjer:"Finnene peker ned mot bunnen før du har begynt.",keys:[{tip:11,y:0,amp:0}]},
    {name:"Stort spark lavt",gjor:"Du pumper hele beinet opp og ned med beina lavt.",skjer:"Vannet går rett ned og løfter slammet.",keys:[{amp:1,silt:1}],hold:3.6},
    {name:"Stiv ankel",gjor:"Foten står i vinkel mot leggen.",skjer:"Bladet slår ned i stedet for å skyve bakover, og skyene vokser.",keys:[{silt:1}],hold:3.2},
    {name:"Se bak",gjor:"Du snur deg for å se hvor du kom fra.",skjer:"Sikten er borte bak deg, også for makkeren.",keys:[{look:1}],hold:4},
  ]:[
    {name:"Ligg flatt",gjor:"Ligg vannrett en halv meter over bunnen.",skjer:"Finnene er på høyde med kroppen eller over.",keys:[{amp:0}]},
    {name:"Spark fra kneet",gjor:"Hold hofta strak og la små spark komme fra knærne.",skjer:"Vannet skyves bakover, ikke ned.",keys:[{amp:1}],hold:3.6},
    {name:"Løse ankler",gjor:"La anklene være myke med strake tær.",skjer:"Bladene bøyer seg etter vannet og gir jevn fart med lite krefter.",keys:[{amp:.8}],hold:3.2},
    {name:"Se bak",gjor:"Stopp og se hvor du kom fra.",skjer:"Bunnen ligger klar bak deg.",keys:[{look:1,amp:.25}],hold:4},
  ];
  return steps;
}
function kickDraw(s,{clock,narrow},legs,power,focusOf){
  const y=s.y+breath(clock)*3,place={x:0,y,rotate:-s.tip};
  const d=rig({place,legs,air:1.5,hands:[[186,42],[196,32]]});
  const x=(narrow?-310:-380)-s.look*130;
  const cam={x,y:narrow?-290:-232,w:narrow?540:720};
  const svg=jets(d.world([-250,20])[0],y+10,clock,power*(1-s.silt))+d.svg;
  return {svg,cam,d,emit:[...breathe(d,clock,"k"),...silt(d,clock,s.silt)],divers:[d],held:[],focus:focusOf(d,y)};
}
export const flutter={
  id:"flutter",title:"Flutterspark",floor:185,speed:70,
  variants:[
    {id:"bunn",name:"Nær bunnen",base:{y:0,tip:0,amp:0,hip:0,full:0,silt:0,look:0},steps:flutterVariant("low")},
    {id:"riktig",name:"Fra hofta",base:{y:0,tip:0,amp:0,hip:0,full:1,silt:0,look:0},steps:flutterVariant("full")},
    {id:"feil",name:"Vanlig feil",base:{y:0,tip:11,amp:0,hip:1,full:0,silt:0,look:0},steps:flutterVariant("wrong")},
  ],
  draw(s,env){
    const legs=flutterLegs(env.clock,s.amp,s.hip>.5,s.full>.5);
    const out=kickDraw(s,env,legs,s.amp,(d,y)=>{
      // Rings on the near leg's own knee and ankle, wherever the kick has taken them.
      const near=pose({legs}).legs[0],at=joint=>toWorld(project("side",near[joint]),{y,rotate:-s.tip}).concat(48);
      return [[10,y,120],at("knee"),at("ankle"),[-330,y+50,130]];
    });
    return {...out,hud:s.silt>.5?"Slam virvles opp":"Klar bunn"};
  },
};
const glide=leg(0,4,10,0,80,0),tuck=leg(0,16,104,30,30,0),turned=leg(0,18,96,55,8,62),swept=leg(0,20,44,40,15,45),joined=leg(0,2,8,0,45,8);
const kickLegs=l=>[l,l],hipped=l=>({...l,f:l.f+(l.k>30?40:8)});
function froskSteps(wrong){
  const at=l=>kickLegs(wrong?hipped(l):l);
  return [
    {name:"Glid",gjor:wrong?"Du ligger med beina lavt og strake.":"Ligg vannrett med strake, samlede bein.",
      skjer:wrong?"Finnene er allerede nærmere bunnen enn resten av deg.":"Du glir uten å bruke krefter.",keys:[{legs:at(glide),silt:0}]},
    {name:"Trekk opp",gjor:wrong?"Du trekker knærne inn under magen.":"Bøy knærne rolig og hent hælene opp mot setet.",
      skjer:wrong?"Lårene går ned, og finnene følger etter mot bunnen.":"Lårene ligger nesten stille, så lite vann flyttes.",keys:[{legs:at(tuck)}],move:1.8,hold:1.6},
    {name:"Vri ut",gjor:wrong?"Du vrir føttene mens de henger lavt.":"Vri føttene utover og trekk tærne opp.",
      skjer:"Bladene står klare til å skyve mot vannet.",keys:[{legs:at(turned)}],move:1.1,hold:1.4},
    {name:"Spark sammen",gjor:wrong?"Du sparker hardt ned og bakover.":"Før føttene ut og bak i en bue til sålene møtes.",
      skjer:wrong?"Vannet treffer bunnen og slammet løfter seg.":"Vannet går rett bakover og skyver deg fram.",
      keys:[{legs:at(swept),silt:wrong?1:0},{legs:at(joined)}],move:.9,hold:.8},
    {name:"Glid lenge",gjor:wrong?"Du sparker igjen før farten er brukt.":"Strekk tærne og vent til farten nesten er borte.",
      skjer:wrong?"Skyen blir liggende og vokser for hvert spark.":"Ett rolig spark tar deg langt.",keys:[{legs:at(glide),silt:wrong?.6:0}],move:1.2,hold:3},
  ];
}
export const frosk={
  id:"frosk",title:"Froskespark",floor:185,speed:45,
  variants:[
    {id:"riktig",name:"Riktig",base:{y:0,tip:0,legs:kickLegs(glide),silt:0,look:0},steps:froskSteps(false)},
    {id:"feil",name:"Vanlig feil",base:{y:0,tip:10,legs:kickLegs(hipped(glide)),silt:0,look:0},steps:froskSteps(true)},
  ],
  draw(s,env){
    const out=kickDraw(s,env,s.legs,s.legs[0].o/62,(d,y)=>{const feet=d.world([-175,-15]).concat(100);return [[10,y,120],feet,feet,feet,feet]});
    // Seen from above, where the outward turn of the feet shows.
    const {cam}=out,h=cam.w*(env.narrow?1:.625),win=env.narrow?[.22,.2,.19]:[.18,.24,.21];
    const top=diverSVG({legs:s.legs,arm:20,elbow:24},{view:"top",air:1});
    out.svg+=inset({...cam,h},env.uid,win,`<g transform="translate(64 6) scale(.6)">${top}</g>`,"Sett ovenfra");
    return {...out,hud:s.silt>.3?"Slam virvles opp":"Klar bunn"};
  },
};

// Out, in, over to the backup, clear it, and back.
const gripAt=p=>[p[0]+3,p[1]+10];
const AWAY=[214,4],DOWN=[158,64];
export const ventil={
  id:"ventil",title:"Ventil ut, inn og reserve",floor:108,
  base:{hand:REST,main:MOUTH,back:PARK,on:0,front:0,purge:0},
  steps:[
    {name:"Klar",gjor:"Ligg stille og nøytral, og ta tak i ventilen du puster fra.",
      skjer:"Du vet hvor den er hele tiden fordi hånden er på den.",keys:[{hand:gripAt(MOUTH)},{on:1}],move:1.1,hold:2},
    {name:"Ta den ut",gjor:"Ta ventilen ut og hold den foran deg med munnstykket ned.",
      skjer:"Slipp små bobler hele tiden. Hold aldri pusten.",keys:[{main:AWAY,hand:gripAt(AWAY)}],move:1.5,hold:3.4},
    {name:"Sett den inn",gjor:"Sett ventilen i munnen igjen, blås ut og pust rolig inn.",
      skjer:"Utpustet tømmer ventilen for vann. Smak forsiktig på det første innpustet.",keys:[{main:MOUTH,hand:gripAt(MOUTH)}],move:1.5},
    {name:"Finn reserven",gjor:"Legg fra deg ventilen og ta reserven under haken.",
      skjer:"Du blåser små bobler mens du bytter.",
      keys:[{main:DOWN,hand:gripAt(DOWN)},{on:0},{hand:gripAt(PARK)},{on:1,front:1},{back:[182,30],hand:gripAt([182,30])}],move:.8,hold:2},
    {name:"Tøm den",gjor:"Sett reserven i munnen og blås kraftig ut, eller trykk på rensknappen.",
      skjer:"Vannet går ut gjennom utblåsningen, og ventilen er klar.",keys:[{back:MOUTH,hand:gripAt(MOUTH)},{purge:1}],move:1.1,hold:2},
    {name:"Pust",gjor:"Pust rolig fra reserven og kontroller at du ligger like høyt.",
      skjer:"Gassen kommer fra den samme flaska, gjennom den andre ventilen.",keys:[{purge:0}],hold:4},
    {name:"Bytt tilbake",gjor:"Hent hovedventilen, bytt med små bobler, og sett reserven på plass.",
      skjer:"Du avslutter der du startet, med reserven lett å finne.",
      keys:[{on:0},{hand:gripAt(DOWN)},{on:1},{main:AWAY,back:MOUTH,hand:gripAt(AWAY)},{back:[150,52]},{main:MOUTH,hand:gripAt(MOUTH)},{back:PARK,front:0},{on:0},{hand:REST}],move:.7,hold:2},
  ],
  draw(s,{clock,narrow}){
    const y=breath(clock)*3;
    const d=rig({place:{x:0,y},air:1.5,main:s.main,backup:s.back,backupFront:s.front>.5,hands:[s.hand,FAR],holds:[s.on>.5,false]});
    const cam=narrow?{x:-5,y:-150,w:300}:{x:-125,y:-150,w:430};
    const emit=breathe(d,clock,"v");
    if(s.purge>.5)emit.push({id:"purge",x:d.backup[0],y:d.backup[1]+4,rate:34,size:8});
    // Which second stage the hand has: the one it is closest to.
    const near=p=>Math.hypot(d.hands[0][0]-p[0],d.hands[0][1]-p[1]),holding=near(d.main)<near(d.backup)?d.main:d.backup;
    const hand=d.hands[0].concat(40),mouth=d.mouth.concat(44);
    return {svg:d.svg,cam,emit,divers:[d],held:s.on>.99?[[d.hands[0],holding,"regulator"]]:[],
      focus:[hand,hand,mouth,[d.backup[0],d.backup[1],42],mouth,mouth,hand],
      hud:d.breathing?"Ventil i munnen: pust rolig":"Ventil ute: små bobler"};
  },
};
