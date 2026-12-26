// The four kicks as leg angles over one cycle (u from 0 to 1). Angles as in teknikk-dykker.js.

const KEYS=["f","a","k","r","p","o"];
const leg=(f,a,k,r,p,o)=>({f,a,k,r,p,o});

/** Smooth loop through [time, value] keys. A key that is a top, a bottom or a hold gets no slope,
 *  so the curve never swings past what the keys say. */
export function loop(keys,u){
  const list=keys.map(([t,v])=>[t,v]),count=list.length,x=((u%1)+1)%1;
  let i=count-1;while(i>0&&list[i][0]>x)i--;
  const at=j=>{const turn=Math.floor(j/count),[t,v]=list[j-turn*count];return [t+turn,v]};
  if(x<list[0][0])i=-1;
  const slope=j=>{const [t0,a]=at(j-1),[,b]=at(j),[t2,c]=at(j+1);return (b-a)*(c-b)<=0?0:(c-a)/(t2-t0)};
  const [t1,v1]=at(i),[t2,v2]=at(i+1),h=t2-t1,s=(x-t1)/h,s2=s*s,s3=s2*s;
  return (2*s3-3*s2+1)*v1+(s3-2*s2+s)*h*slope(i)+(-2*s3+3*s2)*v2+(s3-s2)*h*slope(i+1);
}
const fromPoses=poses=>u=>{
  const out={};
  for(const key of KEYS)out[key]=loop(poses.map(([t,value])=>[t,value[key]]),u);
  return [out,out];
};

const straight=leg(0,3,8,0,75,0),folded=leg(0,7,90,0,70,0);
const flutterLeg=u=>{
  const turn=2*Math.PI*u;
  // The knee gives first and straightens as the leg goes down.
  return leg(14*Math.sin(turn),3,22+18*Math.cos(turn+2*Math.PI*.15),0,68,0);
};

export const KICKS=[
  {id:"froskespark",name:"Froskespark",view:"top",seconds:4.2,direction:1,silt:"Lite. Vannet går mest bakover, men pass på nær bunnen.",
    lead:"Et stort spark med hele beinet og lang glid etterpå. Bra når du skal et stykke og har god plass.",
    legs:fromPoses([[0,straight],[.22,leg(6,21,104,4,15,0)],[.36,leg(5,20,100,42,0,52)],[.48,leg(2,22,55,30,5,48)],[.6,leg(0,4,10,0,35,12)],[.72,straight]]),
    phases:[{at:0,name:"Gjør klar",text:"Trekk hælene rolig inn mot setet med knærne litt fra hverandre. Vri så føttene ut."},
      {at:.36,name:"Spark",text:"Før føttene utover og bakover i en bue, og samle beina. Bladene skyver vannet bakover."},
      {at:.62,name:"Gli",text:"Strekk tærne, hold beina samlet og vent til farten nesten er borte."}],
    thrust:[[0,0],[.36,0],[.48,1],[.58,.7],[.66,0]],push:[-1,0],glide:[[0,.15],[.4,0],[.62,1],[.82,.55]]},
  {id:"modifisert",name:"Modifisert froskespark",view:"side",seconds:3.4,direction:1,silt:"Nei. Føttene blir over kroppen og vannet går rett bakover.",
    lead:"Knærne holdes bøyd og lårene nesten stille. Lite og rolig spark for trange steder og myk bunn.",
    legs:fromPoses([[0,folded],[.26,leg(0,13,98,8,8,45)],[.44,leg(0,14,80,38,0,50)],[.6,leg(0,8,78,6,35,20)],[.72,folded]]),
    phases:[{at:0,name:"Gjør klar",text:"La knærne gli litt fra hverandre og vri føttene ut. Lårene blir liggende i ro."},
      {at:.3,name:"Spark",text:"Før føttene ut, bak og sammen i en liten sirkel. Kraften kommer fra anklene og leggene."},
      {at:.6,name:"Gli",text:"Samle føttene med bladene flatt og ligg stille."}],
    thrust:[[0,0],[.3,0],[.46,.7],[.62,0]],push:[-1,0],glide:[[0,.1],[.32,0],[.6,.7],[.82,.4]]},
  {id:"flutter",name:"Flutterspark",view:"side",seconds:1.8,direction:1,silt:"Ja, ofte. Annethvert spark sender vann rett ned.",
    lead:"Beina går vekselvis opp og ned fra hofta. Mye kraft, for eksempel i strøm og ved overflaten.",
    legs:u=>[flutterLeg(u),flutterLeg(u+.5)],
    phases:[{at:.75,name:"Høyre ned",text:"Høyre bein sparker ned fra hofta mens venstre går opp. Kneet er bare litt bøyd."},
      {at:.25,name:"Venstre ned",text:"Så bytter de. Her er det ingen glid: farten holdes jevn."}],
    thrust:[[0,.6],[.25,.4],[.5,.6],[.75,.4]],push:[-1,.55],glide:[[0,1]]},
  {id:"baklengs",name:"Baklengsspark",view:"top",seconds:4.4,direction:-1,silt:"Lite, når føttene holdes oppe.",
    lead:"Skyver vann framover så du rygger. Brukes for å holde avstand og stå stille på rett sted.",
    legs:fromPoses([[0,straight],[.2,leg(0,8,14,0,0,75)],[.5,leg(3,24,98,38,0,70)],[.62,leg(2,11,82,8,45,25)],[.76,leg(0,4,52,0,75,0)],[.94,straight]]),
    phases:[{at:0,name:"Gjør klar",text:"Start med strake, samlede bein. Vri føttene ut og trekk tærne mot leggen."},
      {at:.2,name:"Spark",text:"Trekk føttene mot kroppen med knærne ut. Bladene tar tak og skyver vannet framover."},
      {at:.55,name:"Gli",text:"Samle føttene, strekk tærne og før beina rolig bak igjen mens du glir."}],
    thrust:[[0,0],[.2,0],[.36,1],[.5,.5],[.6,0]],push:[1,0],glide:[[0,.1],[.2,0],[.5,.8],[.8,.4]]}
];

/** The phase that is running at u. Phases may start anywhere in the loop. */
export function phaseAt(kick,u){
  const x=((u%1)+1)%1,sorted=kick.phases.map((phase,i)=>({...phase,i})).sort((a,b)=>a.at-b.at);
  return (sorted.filter(phase=>phase.at<=x).at(-1)||sorted.at(-1)).i;
}
/** The middle of a phase, where stills and jumps land. */
export function phaseMiddle(kick,i){
  const start=kick.phases[i].at;let end=kick.phases[(i+1)%kick.phases.length].at;
  if(end<=start)end+=1;
  return (start+(end-start)*(kick.id==="flutter"?.5:kick.phases[i].name==="Gjør klar"?.75:.45))%1;
}
export const anglesAt=(kick,u)=>({legs:kick.legs(u),arm:20,elbow:24,head:40});
