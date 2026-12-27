// Drills for leading a dive: compass course, search patterns, the dive leader's standby and team work.
// The texts and the geometry are here and shared with 3D. The drawings are plain maps and side views.
import {circle,line,label,lerp,ease,rig,breathe,breath,n1} from "./driller-core.js";

// ---- Routes on the bottom ----
// Points are [x,z] in metres; north is -z. A leg marked in `back` is a return that leaves no track.
export function route(points,back=[]){
  const legs=points.slice(1).map((b,i)=>{const a=points[i];return {a,b,length:Math.hypot(b[0]-a[0],b[1]-a[1]),back:back.includes(i)}});
  const total=legs.reduce((s,l)=>s+l.length,0);
  const at=go=>{
    let rest=Math.min(total,Math.max(0,go));
    for(const l of legs){
      if(rest<=l.length)return [lerp(l.a[0],l.b[0],rest/l.length),lerp(l.a[1],l.b[1],rest/l.length)];
      rest-=l.length;
    }
    return legs.at(-1).b;
  };
  /** The track laid down so far, sampled every `gap` metres. */
  const track=(go,gap=.2)=>{
    const out=[];let start=0;
    for(const l of legs){
      if(!l.back)for(let d=gap/2;d<l.length&&start+d<=go;d+=gap)out.push([lerp(l.a[0],l.b[0],d/l.length),lerp(l.a[1],l.b[1],d/l.length),l.a,l.b]);
      start+=l.length;
    }
    return out;
  };
  return {points,legs,total,at,track};
}
export const heading=yaw=>((180-yaw)%360+360)%360;
export const degrees=h=>`${String(Math.round(h)%360).padStart(3,"0")}°`;

// ---- Compass ----
export const COURSE=route([[0,3],[0,-3],[0,3],[0,-1],[4,-1],[4,3],[0,3]]);
/** Current toward +x, 0.34 of the swimming speed: straight at the goal misses, 20 degrees into it hits. */
const DRIFT=Math.tan(20*Math.PI/180);
export const START=[0,3],GOAL=[0,-3],MISSED=[6*DRIFT,-3];
export const CURRENT=route([START,MISSED,START,GOAL],[1]);
const MISS=CURRENT.legs[0].length,HOME=CURRENT.legs[1].length;

const course=[
  {name:"Sett kursen",gjor:"Hold kompasset vannrett midt foran deg, se over det og les kursen før du svømmer.",
    skjer:"Nåla peker mot nord. Tallet rett forut er kursen din, her 000. Øv etter instruktørens plan.",keys:[{}],move:1},
  {name:"Rett kurs",gjor:"Svøm rett fram på kursen og tell beintak.",
    skjer:"Kompasset viser 000 hele veien, og sporet blir rett.",keys:[{go:6}],move:4},
  {name:"Snu 180 grader",gjor:"Legg til 180 på kursen, snu til kompasset viser 180 og svøm like mange beintak tilbake.",
    skjer:"Du kommer tilbake til der du startet.",keys:[{yaw:0},{go:12}],move:3.6},
  {name:"Firkant",gjor:"Svøm fire like lange sider og øk kursen med 90 grader ved hvert hjørne.",
    skjer:"Kursene blir 000, 090, 180 og 270. Like mange beintak på hver side lukker firkanten.",
    keys:[{yaw:180},{go:16},{yaw:90},{go:20},{yaw:0},{go:24},{yaw:-90},{go:28}],move:2.4},
  {name:"Tilbake",gjor:"Sjekk hvor du endte, og snakk om det med makkeren etter dykket.",
    skjer:"Det du bommet med, forteller hva du skal øve på.",keys:[{yaw:-180}],move:1.6},
];
const drift=[
  {name:"Strøm fra siden",gjor:"Målet ligger rett nord, og strømmen går mot øst. Se hva som skjer om du ser bort fra den.",
    skjer:"Kompasset viser hvor du peker, ikke hvor du flytter deg. Øv etter instruktørens plan.",keys:[{}],move:1},
  {name:"Rett på målet",gjor:"Du holder kurs 000 hele veien.",
    skjer:"Strømmen flytter deg sidelengs, og du kommer opp et godt stykke øst for målet.",keys:[{go:MISS}],move:4},
  {name:"Tilbake til start",gjor:"Gå tilbake til start og prøv på nytt.",
    skjer:"Sporet fra første forsøk blir liggende.",keys:[{yaw:341},{go:MISS+HOME},{yaw:200}],move:3.6},
  {name:"Sikt mot strømmen",gjor:"Pek litt opp mot strømmen, her kurs 340, og hold den kursen.",
    skjer:"Kroppen peker til venstre for målet, men sporet går rett på. Hvor mye du må sikte, avhenger av strømmen og farten din.",
    keys:[{go:CURRENT.total}],move:4.4},
];

// ---- Search ----
/** Circle search: the radius of each round. The third is let out too far and the fourth takes the gap. */
export const RINGS=[1,1.9,3.3,2.6],SIGHT=.5;
export const ringRadius=turns=>{
  const t=Math.min(3.999,Math.max(0,turns)),i=Math.floor(t);
  return i?lerp(RINGS[i-1],RINGS[i],ease((t-i)/.2)):RINGS[0];
};
export const circleAt=turns=>{const a=turns*Math.PI*2,r=ringRadius(turns);return [Math.cos(a)*r,Math.sin(a)*r]};
const FOUND_TURN=3.62;
export const circleObject=circleAt(FOUND_TURN);
/** Line search: lanes across, moved along. The third move is too long and a lane is left out. */
export const LANES=route([[-3,2],[3,2],[3,1],[-3,1],[-3,-1],[3,-1],[3,0],[-3,0]]);
export const lineObject=[1.1,0];
const FOUND_LANE=LANES.total-6+(3-lineObject[0])-.15;

const circles=[
  {name:"Anker og line",gjor:"Sett et lodd der gjenstanden sist ble sett. Den ene holder midten, den andre tar tak i linen.",
    skjer:"Linen gir en fast avstand fra midten. Avtal linesignaler før dykket, og øv etter instruktørens plan.",keys:[{}],move:1},
  {name:"Første runde",gjor:"Svøm en hel runde med stram line og se ned på begge sider.",
    skjer:"Det opplyste feltet viser bunnen du har sett. Bredden følger sikten.",keys:[{go:1}],move:6},
  {name:"Gi ut line",gjor:"Når runden er ferdig, gi ut omtrent en sikt til og ta en runde til.",
    skjer:"Feltene overlapper litt, så ingenting faller mellom dem.",keys:[{go:2}],move:8},
  {name:"For mye line",gjor:"Legg merke til hva som skjer når linen gis ut for mye.",
    skjer:"Det blir stående en mørk ring som ingen har sett. Gjenstanden kan ligge der.",keys:[{go:3}],move:11},
  {name:"Ta hullet",gjor:"Ta inn linen til hullet og gå en runde til.",
    skjer:"Der ligger gjenstanden. Merk stedet før dere tenker på heving.",keys:[{go:FOUND_TURN}],move:7},
];
const lanes=[
  {name:"Legg ut linen",gjor:"Strekk en line mellom to lodd i den ene enden av området.",
    skjer:"Linen viser banen dere skal følge. Øv etter instruktørens plan.",keys:[{}],move:1},
  {name:"To baner",gjor:"Svøm langs linen. Flytt den omtrent en sikt, og svøm tilbake.",
    skjer:"Banene overlapper litt, og bunnen blir dekket uten hull.",keys:[{go:LANES.legs[0].length+1+6}],move:6},
  {name:"For langt flytt",gjor:"Se hva som skjer når linen flyttes for langt.",
    skjer:"En mørk stripe blir liggende mellom to baner.",keys:[{go:LANES.total-7}],move:5},
  {name:"Ta hullet",gjor:"Flytt linen tilbake til stripen og søk den.",
    skjer:"Der ligger gjenstanden. Merk stedet før dere tenker på heving.",keys:[{go:FOUND_LANE}],move:5},
];

// ---- Dive leader on shore ----
export const beredskapSteps=[
  {name:"Paret er sent",gjor:"Du er dykkeleder. Par 1 skulle vært oppe 11:40. Velg hva du gjør først.",
    skjer:"Par 2 er fortsatt i vannet, og beredskapsdykkeren står klar. Øv etter instruktørens plan og klubbens alarmplan.",keys:[{}],move:1},
  {name:"Sjekk tid og bobler",gjor:"Se på klokka og tavla, og se etter bobler, bøye og lys der paret skulle være.",
    skjer:"Tiden er gått ut, og du ser bobler ett sted. Merk deg stedet og klokkeslettet.",keys:[{look:1,kl:41}],move:1.4},
  {name:"Varsle 113",gjor:"Pek ut én person som ringer 113, og be om å få beskjed når det er gjort.",
    skjer:"Oppgi hva som har skjedd, hvor dere er og hvor hjelpen kan møte.",keys:[{call:1,kl:42}],move:1.4},
  {name:"Send beredskapsdykker",gjor:"Send beredskapsdykkeren ut med line, og la én person bare passe linen.",
    skjer:"Søket begynner ved boblene. Linen viser hvor dykkeren er og kan gi signaler.",keys:[{send:.2,kl:43},{send:1,kl:44}],move:2.6},
  {name:"Gjør klar oksygen",gjor:"Få oksygenkofferten fram, åpne den og kontroller at den virker.",
    skjer:"Den skal stå klar der paret kan komme i land.",keys:[{o2:1,kl:45}],move:1.4},
  {name:"Hold oversikt",gjor:"Kall inn par 2, tell alle og skriv ned tidene.",
    skjer:"Par 2 er oppe 11:46. Du blir på land og har oversikten til nødetatene tar over.",keys:[{home:1,kl:46}],move:2.4},
];
/** The buttons: the five right ones in order, and three that are never right. */
export const CHOICES=[
  {id:"o2",step:4,name:"Gjør klar oksygen",early:"Det skal gjøres, men noe annet haster mer akkurat nå."},
  {id:"vent",name:"Vent ti minutter til",early:"Alarmen går når et par ikke er oppe til avtalt tid. Venting tar tid fra dem."},
  {id:"sjekk",step:1,name:"Sjekk tid og bobler"},
  {id:"selv",name:"Hopp uti og let selv",early:"Da har ingen på land oversikt. Bli der du er og send beredskapsdykkeren."},
  {id:"oversikt",step:5,name:"Hold oversikt og skriv tider",early:"Det skal gjøres hele veien, men noe annet haster mer akkurat nå."},
  {id:"113",step:2,name:"Varsle 113",early:"Se først på klokka og vannet, så du vet hva du skal melde. Det tar få sekunder."},
  {id:"par",name:"Send par 2 ned for å lete",early:"De har allerede dykket og har lite gass. De skal opp og telles."},
  {id:"dykker",step:3,name:"Send beredskapsdykker med line",early:"Få bekreftet situasjonen og varsle først, så hjelpen er på vei når dykkeren går ut."},
];
const RIGHT=CHOICES.filter(c=>c.step).length;
/** What a choice does when `index` right ones are done. */
export function judge(index,id){
  const choice=CHOICES.find(c=>c.id===id);
  return choice.step===index+1?{step:index+1,text:""}:{step:index,text:choice.early};
}
function choose(player,api){
  player.querySelector(".dy-driller-steps").remove();
  player.querySelector(".dy-driller-controls").remove();
  const text=player.querySelector(".dy-driller-text");
  text.setAttribute("aria-live","polite");
  text.insertAdjacentHTML("afterend",`<div class="dy-driller-valg" role="group" aria-label="Hva gjør du nå">${CHOICES.map(c=>`<button type="button" data-dr-valg="${c.id}">${c.name}</button>`).join("")}</div>
    <p class="dy-driller-svar" role="status"></p><button type="button" data-dr-valg="om" hidden>Start på nytt</button>`);
  const reply=player.querySelector(".dy-driller-svar"),buttons=[...player.querySelectorAll(".dy-driller-valg button")],again=player.querySelector('[data-dr-valg="om"]');
  let done=0;
  player.querySelector(".dy-driller-valg").parentElement.addEventListener("click",function click(event){
    // The player is filled anew for another drill; this listener then has nothing of its own left.
    if(!text.isConnected){this.removeEventListener("click",click);return}
    const id=event.target.closest?.("[data-dr-valg]")?.dataset.drValg;
    if(id===undefined)return;
    if(id==="om"){
      done=0;api.go(0);reply.textContent="";again.hidden=true;
      for(const b of buttons){b.hidden=false}
      buttons[0].focus();return;
    }
    const result=judge(done,id);
    reply.textContent=result.text;
    if(result.step===done)return;
    done=result.step;api.go(done);
    const button=buttons.find(b=>b.dataset.drValg===id);button.hidden=true;
    if(done===RIGHT){
      for(const b of buttons)b.hidden=true;
      reply.textContent="Rekkefølgen er gjennomført. I virkeligheten gir du oppgaver til flere, så ting går samtidig.";
      again.hidden=false;again.focus();
    }else buttons.find(b=>!b.hidden)?.focus();
  });
}

// ---- Team ----
export const ROLES=["Gjør oppgaven","Assisterer","Dybde og retning"];
const team=[
  {name:"Formasjon",gjor:"Ligg på linje med god trim, så alle tre ser hverandre.",
    skjer:"Avtal plasser, signaler og rekkefølge før dere går uti. Øv etter instruktørens plan.",
    keys:[{}],move:1},
  {name:"Ventil",gjor:"Dykker 1 øver på å nå ventilen. Dykker 2 holder seg klar til å hjelpe, og dykker 3 passer dybde og retning.",
    skjer:"Laget blir liggende samlet, så den som øver slipper å tenke på hvor de andre er.",keys:[{r1:0,r2:1,r3:2,valve:1},{valve:0}],move:1.8},
  {name:"Maske",gjor:"Rollene går videre. Dykker 3 tømmer masken, dykker 1 holder seg tett ved, og dykker 2 passer dybde og retning.",
    skjer:"Den som assisterer ser på den som øver, klar til å gripe inn.",keys:[{r1:1,r2:2,r3:0,mask:1},{mask:0}],move:1.8},
  {name:"Gassdeling",gjor:"Dykker 2 gir tegn for tom for gass. Dykker 1 gir hovedventilen og går over til reserven, og dykker 3 passer på.",
    skjer:"Når oppgaven er gassdeling, har giveren og mottakeren hendene fulle. Den tredje holder oversikten.",keys:[{r1:1,r2:0,r3:2,share:.45},{share:1}],move:2.2},
  {name:"Debrief",gjor:"Gå tilbake i formasjon. Etter dykket sier hver én ting som virket og én som skal øves.",
    skjer:"Når alle har hatt alle rollene, vet hver enkelt hva de andre har å gjøre.",keys:[{share:0,r1:-1,r2:-1,r3:-1}],move:2},
];

// ---- Drawings ----
const frame=narrow=>narrow?{x:-260,y:-260,w:520}:{x:-400,y:-250,w:800};
const pts=list=>list.map(([x,y],i)=>`${i?"L":"M"}${n1(x)} ${n1(y)}`).join("");
/** The diver seen from above: an arrowhead that points the way the diver does. */
const marker=([x,y],yaw)=>`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(180-yaw)})"><path d="M0 -24C7 -14 14 2 17 18Q8 11 0 11T-17 18C-14 2 -7 -14 0 -24Z" fill="#ffb35c" stroke="#e8f4fa" stroke-width="3" stroke-linejoin="round"/></g>`;
function compass(x,y,h){
  const at=(a,r)=>[x+Math.sin(a*Math.PI/180)*r,y-Math.cos(a*Math.PI/180)*r];
  return circle([x,y],62,"#08324a",'stroke="#e8f4fa" stroke-width="4"')+
    [0,90,180,270].map((a,i)=>{const [tx,ty]=at(a-h,44);return label(tx,ty+7,"NØSV"[i],20,"middle")}).join("")+
    line(pts([at(-h,30),at(180-h,30)]),"#8fc3d8",5)+line(pts([[x,y],at(-h,30)]),"#ff6a3d",7)+
    line(`M${x} ${y-72}v14`,"#ffb35c",7)+label(x,y+92,degrees(h),24,"middle");
}
const map=([x,z])=>[x*62,z*62];

export const kompass={
  id:"kompass",title:"Kompasskurs",floor:2000,
  variants:[
    {id:"riktig",name:"Uten strøm",base:{go:0,yaw:180,flow:0},steps:course},
    {id:"strom",name:"I strøm",base:{go:0,yaw:180,flow:1},steps:drift},
  ],
  draw(s,{clock,narrow}){
    const way=s.flow?CURRENT:COURSE,cam=frame(narrow),shift=s.flow?[-70,0]:[-120,-40];
    const on=p=>{const [x,y]=map(p);return [x+shift[0],y+shift[1]]};
    const done=way.track(s.go,.22).map(([x,z])=>circle(on([x,z]),4,"#ffb35c")).join("");
    const flag=(p,text)=>{const [x,y]=on(p);return circle([x,y],11,"none",'stroke="#e8f4fa" stroke-width="3"')+label(x-18,y+7,text,20,"end")};
    let water="";
    if(s.flow)for(let i=0;i<10;i++){
      const x=-240+((clock*34+i*97)%480),y=-190+(i%5)*92;
      water+=line(`M${n1(x)} ${y}h34m-11 -8l11 8l-11 8`,"#8fc3d8",3,'opacity=".6"');
    }
    const svg=water+flag(START,"Start")+(s.flow?flag(GOAL,"Mål"):"")+done+marker(on(way.at(s.go)),s.yaw)+
      compass(cam.x+cam.w-84,cam.y+92,heading(s.yaw));
    const here=on(way.at(s.go)).concat(40),corner=[cam.x+cam.w-84,cam.y+92,76];
    return {svg,cam,emit:[],divers:[],held:[],focus:s.flow?[corner,here,here,here]:[corner,here,here,here,here],hud:`Kurs ${degrees(heading(s.yaw))}`};
  },
};

export const sok={
  id:"sok",title:"Søkemønster",floor:2000,
  variants:[
    {id:"riktig",name:"Sirkelsøk",base:{go:0,lanes:0},steps:circles},
    {id:"linje",name:"Linjesøk",base:{go:0,lanes:1},steps:lanes},
  ],
  draw(s,{narrow}){
    const k=narrow?62:70,on=([x,z])=>[x*k,z*k],cam=frame(narrow);
    const samples=[];
    const end=Math.max(.001,s.go),step=s.lanes?.15:.01;
    for(let g=0;g<end;g+=step)samples.push(on(s.lanes?LANES.at(g):circleAt(g)));
    samples.push(on(s.lanes?LANES.at(end):circleAt(end)));
    const here=samples.at(-1),object=s.lanes?lineObject:circleObject,found=s.go>=(s.lanes?FOUND_LANE:FOUND_TURN)-.02;
    const rope=s.lanes?line(`M${-3*k} ${n1(here[1])}H${3*k}`,"#e8f4fa",2)+circle([-3*k,here[1]],8,"#5f7f8f")+circle([3*k,here[1]],8,"#5f7f8f")
      :line(pts([[0,0],here]),"#e8f4fa",2)+circle([0,0],11,"#5f7f8f",'stroke="#e8f4fa" stroke-width="3"');
    const svg=`<rect x="${-3.7*k}" y="${-3.6*k}" width="${7.4*k}" height="${7.2*k}" rx="24" fill="#0a3040"/>`+
      line(pts(samples),"#e9a75a",SIGHT*2*k,'opacity=".5"')+rope+
      (found?circle(on(object),12,"#ffffff",'stroke="#ffb35c" stroke-width="5"')+label(on(object)[0],on(object)[1]-22,"Funnet",22,"middle"):"")+
      circle(here,11,"#ffb35c",'stroke="#e8f4fa" stroke-width="3"');
    const at=here.concat(44),middle=[0,0,3*k];
    return {svg,cam,emit:[],divers:[],held:[],focus:s.lanes?[middle,at,at,on(object).concat(40)]:[[0,0,40],at,at,middle,on(object).concat(40)],hud:""};
  },
};

const clockFace=(x,y,minute)=>{
  const hand=(a,r,w)=>line(`M${x} ${y}L${n1(x+Math.sin(a)*r)} ${n1(y-Math.cos(a)*r)}`,"#ffffff",w);
  return circle([x,y],46,"#08324a",'stroke="#e8f4fa" stroke-width="4"')+hand((11+minute/60)*Math.PI/6,22,6)+hand(minute*Math.PI/30,36,4)+
    label(x,y+78,`11:${String(Math.round(minute)).padStart(2,"0")}`,24,"middle");
};
export const beredskap={
  id:"beredskap",title:"Dykkeleder: et par er sent",floor:2000,extend:choose,
  base:{kl:40,look:0,call:0,send:0,o2:0,home:0},
  steps:beredskapSteps.map(s=>({...s,hold:Infinity})),
  draw(s,{clock,narrow}){
    const cam=frame(narrow),bob=Math.sin(clock*2)*3;
    const water=`<path d="M-600 40Q-500 30 -400 40T-200 40T0 40T200 40T400 40T600 40V500H-600Z" fill="#0b4764" stroke="#e8f4fa" stroke-width="4"/>`;
    const sky=`<rect x="-600" y="-500" width="1200" height="540" fill="#16506c"/>`;
    const quay=`<path d="M-600 20H-50L-70 80V500H-600Z" fill="#3a4a52" stroke="#e8f4fa" stroke-width="3"/>`;
    const flag=line("M-232 20V-190","#e8f4fa",5)+`<path d="M-230 -190h34v52h-34Z" fill="#fff"/><path d="M-196 -190h44l-20 26l20 26h-44Z" fill="#1f6fd0"/>`;
    const head=(x,y,tone="#d9741f")=>circle([x,y],17,"#0c2c40",`stroke="${tone}" stroke-width="7"`);
    const bubbles=[0,1,2,3,4,5].map(i=>{const u=(clock*.6+i/6)%1;return circle([170+Math.sin(i*5)*26,200-u*160],4+u*7,"none",'stroke="#eaf9ff" stroke-width="2"')}).join("");
    const o2=`<g transform="translate(-160 -16)"><rect x="-34" y="-8" width="68" height="44" rx="9" fill="#1f7a55" stroke="#e8f4fa" stroke-width="3"/><path d="M-34 -8l6 ${n1(-4-26*s.o2)}h56l6 ${n1(4+26*s.o2)}" fill="#279366" stroke="#e8f4fa" stroke-width="3"/>${label(0,22,"O₂",22,"middle")}</g>`;
    const sx=lerp(-85,120,s.send),sy=lerp(-6,42,s.send)+bob*s.send;
    const svg=sky+water+bubbles+quay+flag+o2+(s.send>0?line(`M-58 18Q${n1((sx-58)/2)} ${n1(sy+34)} ${n1(sx-14)} ${n1(sy+6)}`,"#f4f7f8",3):"")+head(sx,sy,"#ffb35c")+
      head(lerp(250,40,s.home),42-bob,"#9aa3ab")+head(lerp(290,80,s.home),42+bob,"#9aa3ab")+
      clockFace(cam.x+cam.w-76,cam.y+76,s.kl)+(s.call>.5?label(-160,-80,"Ringer 113",24,"middle"):"")+(s.look>.5?label(170,4,"Bobler",22,"middle"):"");
    const corner=[cam.x+cam.w-76,cam.y+76,60];
    return {svg,cam,emit:[],divers:[],held:[],focus:[corner,[170,60,62],[-160,-80,70],[sx,sy,44],[-160,-6,56],[120,40,110]],hud:""};
  },
};

export const lag={
  id:"lag",title:"Tre dykkere i lag",floor:2000,
  base:{r1:-1,r2:-1,r3:-1,valve:0,mask:0,share:0},steps:team,
  draw(s,{clock,narrow}){
    const cam=frame(narrow),emit=[];let svg="";
    // Three in a column, so that each has room for a name on a narrow screen too.
    const places=[{x:-70,y:-150},{x:-70,y:10},{x:-70,y:170}],tasks=[s.valve,s.share*.7,s.mask];
    places.forEach((place,i)=>{
      const d=rig({place:{x:place.x,y:place.y+breath(clock+i)*3,scale:.72},tone:i===1?1:0,
        hands:i===0&&s.valve>.5?[[120,-44],[180,38]]:i===2&&s.mask>.5?[[190,-30],[180,38]]:undefined});
      const role=[s.r1,s.r2,s.r3][i];
      svg+=d.svg+label(place.x-40,place.y-48,`Dykker ${i+1}${role>-.5?`: ${ROLES[Math.round(role)].toLowerCase()}`:""}`,22,"middle");
      emit.push(...breathe(d,clock+i,`t${i}`));
    });
    const who=i=>[places[i].x+60,places[i].y,86];
    return {svg,cam,emit,divers:[],held:[],focus:[[0,10,230],who(0),who(2),who(1),[0,10,230]],hud:""};
  },
};
export const LEDELSE=[kompass,sok,beredskap,lag];
