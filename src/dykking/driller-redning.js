// Buddy check, the lift of an unconscious diver, and the tow with first aid. The texts of all three are here;
// the drawings are simple still pictures of each step, and the movement is shown in 3D.
import {rig,breathe,breath,line,circle,label,lerp} from "./driller-core.js?v=2de50623495ccb059754474b55a24fd868197ddf";
import {capsule} from "./teknikk-dykker.js?v=2de50623495ccb059754474b55a24fd868197ddf";

const num=v=>v.toFixed(1).replace(".",",");
const ring=(x,y,r=30)=>[x,y,r];

// ---- Buddy check ----
const PARTS=["Vest","Vekter","Spenner","Gass","Reserve","Klare"];
/** Where on a standing diver (drawing coordinates, facing right) each part sits. */
const SPOT=[[30,-130],[22,-20],[30,-85],[62,-35],[35,-140],[0,-150]];
export const buddysjekk={
  id:"buddysjekk",title:"Buddysjekk",floor:2000,
  base:{part:0,near:0},
  steps:[
    {name:"Vest",gjor:"Fyll og tøm vesten til makkeren, og finn dumpventilene.",
      skjer:"Dere vet at vesten fylles, holder på luften og kan tømmes. Lær sjekken av en instruktør først.",keys:[{part:0}],move:1.2},
    {name:"Vekter",gjor:"Vis hverandre hvor vektene sitter og hvordan de løses.",
      skjer:"Da kan makkeren løse dem hvis du ikke får det til selv.",keys:[{part:1}],move:1.2},
    {name:"Spenner",gjor:"Ta på hver spenne og stropp, ovenfra og ned.",
      skjer:"En åpen spenne eller vridd stropp rettes på land, ikke i vannet.",keys:[{part:2}],move:1.2},
    {name:"Gass",gjor:"Åpne flaska helt, pust av ventilen og les av trykket høyt.",
      skjer:"Trykket skal stå stille mens du puster. Faller det, er flaska ikke ordentlig åpen.",keys:[{part:3}],move:1.2},
    {name:"Reserve",gjor:"Vis hvor reserven sitter, og pust av den også.",
      skjer:"Makkeren vet hvor gassen hentes hvis dere må dele.",keys:[{part:4}],move:1.2},
    {name:"Klare",gjor:"Avtal dybde, tid og snugass, og gi hverandre OK.",
      skjer:"Begge kan planen før dere går under. Sjekken gjøres i samme rekkefølge hver gang.",keys:[{part:5}],move:1.2},
  ],
  draw(s,{clock,narrow}){
    const y=breath(clock)*2,i=Math.round(s.part);
    // Two divers upright on the quay, facing each other.
    const a=rig({place:{x:-105,y,rotate:-88},air:2,hands:[[108,i===5?20:58],[100,66]]});
    const b=rig({place:{x:105,y,rotate:88,mirror:true},tone:1,air:2,hands:[[108,i===5?20:58],[100,66]]});
    const [px,py]=SPOT[i],marks=i===5?"":circle([105-px,y+py],19,"none",'stroke="#ffb35c" stroke-width="5"');
    const quay=`<path d="M-520 ${118}H520V150H-520Z" fill="#8a6a48"/>`+line("M-520 118H520","#d9b98c",6)+
      [-360,-120,120,360].map(x=>line(`M${x} 150V420`,"#5d4630",18)).join("");
    const cam=narrow?{x:-230,y:-250,w:460}:{x:-360,y:-250,w:720};
    const svg=quay+b.svg+a.svg+marks+label(0,-205,PARTS[i],34,"middle");
    return {svg,cam,emit:[...breathe(a,clock,"a"),...breathe(b,clock,"b")],divers:[a,b],held:[],
      // The ring on the left diver is the step ring; the right one is drawn here.
      focus:SPOT.map(([sx,sy],n)=>n===5?ring(0,sy,40):ring(sx-105,sy,19)),hud:""};
  },
};

// ---- Lifting an unconscious diver ----
const PER_M=62;
export const loft={
  id:"loft",title:"Løft av bevisstløs",floor:400,surface:-40,open:true,
  base:{depth:6,fart:0,near:0,hold:0,air:1,dump:0,shout:0},
  steps:[
    {name:"Nærm deg",gjor:"Stopp, se og sjekk deg selv. Gå så inn mot offeret bakfra.",
      skjer:"Øv dette bare med instruktør. Den som spiller offer er våken, puster normalt og kan avbryte.",keys:[{near:.6}],move:1.8},
    {name:"Sjekk svar",gjor:"Klem på skulderen og se etter et tegn til svar.",
      skjer:"Kommer det ikke noe svar, må offeret opp.",keys:[{near:1}],move:1.4},
    {name:"Ta grepet",gjor:"Hold fast bakfra. Er ventilen i munnen, holder du den på plass.",
      skjer:"Er ventilen ute, bruker du ikke tid på å sette den inn igjen.",keys:[{hold:1}],move:1.5},
    {name:"Start opp",gjor:"Gi litt luft i offerets vest og start oppstigningen.",
      skjer:"Offerets oppdrift løfter dere begge. Pust rolig hele veien og hold aldri pusten.",keys:[{air:1.5},{depth:5,fart:6}],move:1.6},
    {name:"Tøm din vest",gjor:"Slipp ut luften i din egen vest mens dere stiger.",
      skjer:"Da styrer du bare én vest, og farten er lettere å holde.",keys:[{dump:1},{depth:4,fart:6}],move:1.6},
    {name:"Hold farten",gjor:"Se på dybde og fart. Tøm litt av offerets vest i tide, høyst 9 m i minuttet.",
      skjer:"Luften utvider seg på vei opp, så vesten løfter mer jo grunnere dere kommer.",keys:[{dump:0,air:1.8},{air:1.3,depth:2,fart:8},{depth:1,fart:6}],move:1.7},
    {name:"I overflata",gjor:"Fyll begge vestene, rop om hjelp og få noen til å ringe 113.",
      skjer:"Offeret flyter med ansiktet over vann. Nå starter tauingen.",keys:[{depth:0,fart:0},{air:2,shout:1}],move:1.8},
  ],
  draw(s,{clock,narrow}){
    const y=s.depth*PER_M+breath(clock)*3,up=rot=>({rotate:-rot});
    const victim=rig({place:{x:60,y,...up(lerp(8,75,s.hold))},tone:1,air:s.air*5,hands:[[150,95],[130,105]]});
    const at=victim.mouth;
    const probe=rig({place:{x:lerp(-290,-42,s.near),y:y-lerp(70,22,s.hold),...up(lerp(5,72,s.hold))}});
    const reach=probe.local(s.hold>.5?[at[0]+4,at[1]+8]:victim.world([95,-30]));
    const rescuer=rig({place:{x:lerp(-290,-42,s.near),y:y-lerp(70,22,s.hold),...up(lerp(5,72,s.hold))},air:lerp(5,1,s.dump),
      hands:[s.near>.9?reach:[170,50],s.shout>.5?[60,-90]:s.dump>.5?[150,-70]:[180,38]],holds:[s.hold>.5,false]});
    let svg=victim.svg+rescuer.svg;
    if(s.fart>.5)svg+=line(`M${-190} ${y+20}v-90m-16 22l16-22 16 22`,"#ffb35c",7);
    if(s.shout>.5)svg+=label(rescuer.mouth[0]-30,rescuer.mouth[1]-55,"Hjelp!",36,"middle");
    svg+=[1,2,3,4,5,6].map(m=>label(230,m*PER_M,`${m} m`,20)).join("");
    const cam=narrow?{x:-240,y:y-250,w:520}:{x:-360,y:y-250,w:720};
    const emit=[...breathe(victim,clock,"v"),...breathe(rescuer,clock,"r")];
    if(s.dump>.6)emit.push({id:"dump",x:rescuer.hands[1][0],y:rescuer.hands[1][1]-12,rate:20,size:8});
    const mid=[(victim.mouth[0]+rescuer.mouth[0])/2,y-30];
    const spots=[[...mid,130],[...victim.valve,44],[...victim.mouth,40],[...victim.valve,60],[...rescuer.hands[1],40],[...mid,120],[...victim.mouth,70]];
    return {svg,cam,emit,divers:[rescuer,victim],held:[],focus:spots,
      hud:`Dybde ${num(s.depth)} m${s.fart>.5?`, ${Math.round(s.fart)} m i minuttet`:""}`};
  },
};

// ---- Tow, landing, resuscitation on a manikin and oxygen ----
/** A practice manikin lying on the quay: head and trunk only, pale plastic. */
function manikin(x,y,push){
  return `<g transform="translate(${x} ${y})"><path d="M-95 0C-95 ${-30+push} -60 ${-48+push} -20 ${-46+push}C20 ${-44+push} 45 -34 52 -20L62 -18L62 -6L48 0Z" fill="#e7cfae" stroke="#8a6f52" stroke-width="3"/>
    <path d="M60 -20C60 -48 112 -52 114 -20C114 -6 100 0 84 0C68 0 60 -6 60 -20Z" fill="#e7cfae" stroke="#8a6f52" stroke-width="3"/></g>`;
}
/** Someone kneeling on the quay without diving gear, from hip, shoulder and hand. */
function kneeling([hx,hy],[sx,sy],[px,py],deck){
  const knee=[hx+14,deck-12],foot=[hx-62,deck-10],head=[sx+(px>sx?22:-4),sy-30];
  const part=(d,fill)=>`<path d="${d}" fill="${fill}" stroke="#e8f4fa" stroke-width="3" stroke-linejoin="round"/>`;
  const elbow=[(sx+px)/2+4,(sy+py)/2];
  return part(capsule(knee,foot,13,9),"#0e3348")+part(capsule([hx,hy],knee,19,14),"#174862")+part(capsule([hx,hy],[sx,sy],21,25),"#174862")+
    circle(head,22,"#e7c3a0",'stroke="#e8f4fa" stroke-width="3"')+part(capsule([sx,sy],elbow,13,10),"#2b6885")+part(capsule(elbow,[px,py],10,8),"#2b6885");
}
export const slep={
  id:"slep",title:"Taue og gi førstehjelp",floor:2000,surface:0,open:true,
  base:{x:-260,air:0,call:0,mask:1,land:0,breaths:0,press:0,o2:0},
  steps:[
    {name:"Flyt",gjor:"Fyll begge vestene så dere flyter godt, med offeret på rygg.",
      skjer:"Ansiktet holdes over vann. Øv dette bare med instruktør.",keys:[{air:1}],move:1.2},
    {name:"Varsle",gjor:"Rop, vink og få noen til å ringe 113.",
      skjer:"Jo tidligere noen ringer, jo tidligere kommer hjelpen.",keys:[{call:1}],move:1.2},
    {name:"Luftvei",gjor:"Ta av masken og løft haken, så hodet bøyes litt bakover.",
      skjer:"Luftveien blir friere. Under øving markerer du bare innblåsningene.",keys:[{call:0,mask:0}],move:1.4},
    {name:"Tau",gjor:"Tau mot brygga med jevne spark, og se på offeret og kursen.",
      skjer:"Et jevnt tempo sparer krefter til du er framme.",keys:[{x:-20}],move:3},
    {name:"Opp på land",gjor:"Få hjelp til å løsne utstyret og løfte offeret opp.",
      skjer:"Flere hender gjør det raskere og tryggere for ryggen din.",keys:[{x:60}],move:1.4},
    {name:"5 innblåsninger",gjor:"Ved drukning starter du HLR med 5 innblåsninger.",
      skjer:"Luft mangler først. HLR øves på dukke, aldri på et menneske.",keys:[{land:1},{breaths:1}],move:1.6,hold:5},
    {name:"30 og 2",gjor:"Gi 30 kompresjoner og så 2 innblåsninger, i takt 100 til 120 i minuttet.",
      skjer:"Trykk midt på brystet, 5 til 6 cm ned, og slipp helt opp mellom trykkene.",keys:[{breaths:0,press:1}],move:1.4,hold:8},
    {name:"Oksygen",gjor:"Koble til oksygen slik du har lært, og fortsett til hjelpen tar over.",
      skjer:"Noter tidspunktene og fortell dem til helsepersonellet.",keys:[{o2:1}],move:1.4,hold:8},
  ],
  draw(s,{clock,narrow}){
    const quay=`<path d="M170 -46H720V-20H170Z" fill="#8a6a48"/>`+line("M170 -46H720","#d9b98c",6)+[200,360,520,680].map(x=>line(`M${x} -20V420`,"#5d4630",18)).join("");
    const cam=s.land>.5?{x:narrow?190:110,y:-290,w:narrow?420:620}:{x:narrow?s.x-230:s.x-330,y:-260,w:narrow?520:760};
    const at=cam.x+cam.w/2;
    if(s.land>.5){
      const push=s.press>.5?Math.max(0,Math.sin(clock*Math.PI*2*110/60))*9:0;
      // Breaths at the head, pressing over the middle of the chest.
      const [hip,shoulder,palm]=s.breaths>.5?[[380,-105],[455,-135],[505,-102]]
        :s.o2>.5?[[400,-108],[450,-180],[505,-104]]:[[345,-108],[405,-192+push],[408,-100+push]];
      let svg=quay+manikin(430,-46,push)+kneeling(hip,shoulder,palm,-46)+label(330,-2,"Øvingsdukke",20,"middle");
      if(s.o2>.5)svg+=`<path d="M585 -120q14 -14 28 0v66q-14 10 -28 0Z" fill="#7fe0a8" stroke="#2c6b4a" stroke-width="3"/>`+
        line("M599 -124C590 -170 540 -150 520 -82","#7fe0a8",5)+label(599,-135,"O₂",26,"middle");
      const text=s.o2>.5?"Oksygen":s.press>.5?"30 og 2":s.breaths>.5?"5 innblåsninger":"";
      svg+=label(at,cam.y+50,text,30,"middle");
      return {svg,cam,emit:[],divers:[],held:[],focus:[0,1,2,3,4].map(()=>[500,-80,60]).concat([[505,-92,55],[408,-92,55],[505,-92,55]]),hud:""};
    }
    const y=breath(clock)*3;
    // The victim lies on their back with the head toward the quay; the helper is behind the head.
    const victim=rig({place:{x:s.x,y:y-6,mirror:false,scale:1},tone:1,air:3+s.air*4,head:10,mask:s.mask>.5,hands:[[30,20],[20,30]]});
    const helper=rig({place:{x:s.x+262,y:y+40,rotate:35,mirror:true},air:3+s.air*4,mask:true,
      hands:s.call>.5?[[175,35],[40,-130]]:[[150,30],[160,40]]});
    let svg=quay+victim.svg+helper.svg;
    if(s.call>.5)svg+=label(s.x+180,y-150,"Ring 113",36,"middle");
    const emit=[victim,helper].flatMap((r,i)=>breathe(r,clock,`s${i}`));
    const head=[s.x+130,y-20,60];
    return {svg,cam,emit,divers:[victim,helper],held:[],focus:[head,head,head,head,head,head,head,head],hud:""};
  },
};
export const REDNING=[buddysjekk,loft,slep];
