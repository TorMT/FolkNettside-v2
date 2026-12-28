// Two things that can go wrong with the gear: a free flowing second stage and a wing that fills itself.
// The drawings are simple still pictures of each step; the movement is shown in 3D.
import {rig,breathe,breath,line,circle,label,lerp,PARK,placed,grip} from "./driller-core.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const num=v=>v.toFixed(1).replace(".",",");
const REST=[170,50],FAR=[180,38],HELD=[150,64];

/** A pressure gauge in a corner of the picture. */
function gauge(x,y,bar){
  const at=(v,r)=>{const a=Math.PI*(.75+1.5*v/300);return [x+Math.cos(a)*r,y+Math.sin(a)*r]};
  const [nx,ny]=at(bar,42),[rx,ry]=at(0,48),[sx,sy]=at(50,48);
  return circle([x,y],62,"#08324a",'stroke="#e8f4fa" stroke-width="5"')+
    line(`M${rx} ${ry}A48 48 0 0 1 ${sx} ${sy}`,"#ffb35c",8)+
    [0,100,200,300].map(v=>line(`M${at(v,50)}L${at(v,58)}`,"#e8f4fa",3)).join("")+
    line(`M${x} ${y}L${nx} ${ny}`,"#ffffff",6)+label(x,y+46,`${Math.round(bar)} bar`,22,"middle");
}
const burst=([x,y],id)=>[{id,x,y:y-4,rate:46,size:11}];

export const fristrom={
  id:"fristrom",title:"Fri strøm",floor:2000,
  base:{bar:150,near:0,signal:0,give:0,up:0,flow:1},
  steps:[
    {name:"Fri strøm",gjor:"Hold munnstykket løst i leppene og pust av strømmen. Øv dette sammen med instruktør.",
      skjer:"Ventilen blåser uavbrutt, og det du ikke trenger går ut ved siden av. Trykket på manometeret faller fort.",
      keys:[{bar:135}],move:1.6},
    {name:"Si fra",gjor:"Gi makkeren tegnet for at noe er galt, og pek på ventilen.",
      skjer:"Gassen går fort, så du sier fra med en gang.",keys:[{signal:1,near:.4,bar:120}],move:1.4},
    {name:"Bytt gass",gjor:"Ta imot ventilen makkeren rekker fram. Har du reserven på et eget førstetrinn, kan du gå til den.",
      skjer:"En reserve på samme førstetrinn tar gass fra den samme flaska, så den stopper ikke tapet.",
      keys:[{signal:0,near:1},{give:1,bar:100}],move:1.5},
    {name:"Stig sammen",gjor:"Hold fast i hverandre og stig rolig mens begge puster jevnt.",
      skjer:"Følg computeren og slipp luft fra vesten etter hvert.",keys:[{up:1,bar:75}],move:2.4},
    {name:"Avslutt dykket",gjor:"Få positiv oppdrift i overflata og avslutt dykket.",
      skjer:"Ventilen må på service før den brukes igjen.",keys:[{up:2,bar:60}],move:2},
  ],
  draw(s,{clock,narrow}){
    const bob=breath(clock)*3,y=bob-s.up*45;
    const a=rig({place:{x:-190,y},air:1.5,main:s.give>.5?HELD:undefined,
      hands:[s.give>.5?[HELD[0]+3,HELD[1]+10]:REST,s.signal>.5?[176,-8]:FAR],holds:[s.give>.5,false]});
    // The buddy comes in from the right and ends up face to face.
    const place={x:lerp(470,250,s.near),y,mirror:true};
    const probe=rig({place});
    const b=rig({place,tone:1,main:s.give>.5?probe.local(a.mouth):undefined,backup:s.give>.5?[anchorX(probe),anchorY(probe)]:PARK,
      backupFront:s.give>.5,hands:[s.give>.5?probe.local([a.mouth[0]+26,a.mouth[1]+14]):REST,FAR],holds:[s.give>.5,false]});
    const cam=narrow?{x:-300,y:-270,w:720}:{x:-380,y:-270,w:920};
    const flowing=s.give>.5?a.main:a.mouth;
    const emit=[...breathe(b,clock,"b"),...burst(flowing,"flow")];
    if(s.give>.5)emit.push({id:"a",x:a.mouth[0],y:a.mouth[1],rate:7,size:3.6});
    const svg=b.svg+a.svg+gauge(cam.x+(narrow?80:100),cam.y+90,s.bar);
    const mouth=a.mouth.concat(52),mid=[(a.mouth[0]+b.mouth[0])/2,y,120];
    return {svg,cam,emit,divers:[a,b],held:[],focus:[mouth,mid,mouth,mid,mid],hud:""};
  },
};
const anchorX=r=>r.local(r.mouth)[0],anchorY=r=>r.local(r.mouth)[1];

export const vestfyll={
  id:"vestfyll",title:"Vesten fyller seg selv",floor:2000,
  base:{depth:12,air:1,dump:0,cut:0,spread:0},
  steps:[
    {name:"Vesten vokser",gjor:"Kjenn etter når du begynner å stige uten å ha rørt inflatoren. Øv dette sammen med instruktør.",
      skjer:"Vingen fylles av seg selv, og du får mer oppdrift for hver meter.",keys:[{air:3},{depth:11}],move:1.5},
    {name:"Tøm",gjor:"Hold inflatorslangen høyt og hold tømmeknappen inne.",
      skjer:"Luft går ut øverst, men det kommer stadig mer inn.",keys:[{dump:1},{depth:10.2}],move:1.4},
    {name:"Koble fra",gjor:"Koble lavtrykksslangen fra inflatoren.",
      skjer:"Da stopper tilførselen. Vesten kan fortsatt fylles med munnen.",keys:[{dump:0},{cut:1,depth:9.6}],move:1.5},
    {name:"Slipp ut mer",gjor:"Slipp ut mer luft med inflatorslangen høyt, eller med en dumpventil som ligger øverst.",
      skjer:"Vesten blir mindre, og oppdriften går ned igjen.",keys:[{dump:1},{air:1.2,depth:9}],move:1.6},
    {name:"Brems og pust ut",gjor:"Pust ut sakte så lenge du er på vei opp, og bre ut armer og bein til du har stanset.",
      skjer:"En flat og bred kropp bremser mot vannet. Hold aldri pusten.",keys:[{dump:0,spread:1},{depth:8.7}],move:1.8},
    {name:"Avslutt dykket",gjor:"Stig kontrollert sammen med makkeren og avslutt dykket.",
      skjer:"Inflatoren må repareres før neste dykk.",keys:[{spread:0},{depth:5}],move:2},
  ],
  draw(s,{clock,narrow}){
    const y=(s.depth-12)*30+breath(clock)*3;
    const up=[168,-66],far=[lerp(FAR[0],up[0],s.dump),lerp(FAR[1],up[1],s.dump)];
    const d=rig({place:{x:0,y},air:s.air*9,hands:[s.cut>0&&s.cut<1?[150,20]:REST,far]});
    let svg=d.svg;
    if(s.dump>.05)svg+=placed({x:0,y},line(`M100 -30C130 -36 ${far[0]-30} ${far[1]-22} ${far[0]} ${far[1]}`,"#c4d9e3",8)+grip(far));
    // The low pressure hose, on the inflator or hanging free.
    svg+=placed({x:0,y},line(`M122 -44C150 ${lerp(-60,-20,s.cut)} ${lerp(150,130,s.cut)} ${lerp(-20,40,s.cut)} ${lerp(far[0],118,s.cut)} ${lerp(far[1],60,s.cut)}`,"#5f7f8f",6)+
      circle([lerp(far[0],118,s.cut),lerp(far[1],60,s.cut)],6,"#ffb35c"));
    const cam=narrow?{x:-170,y:y-230,w:480}:{x:-310,y:y-270,w:700};
    const emit=breathe(d,clock,"v");
    if(s.dump>.8)emit.push({id:"dump",x:d.hands[1][0]+10,y:d.hands[1][1]-14,rate:22,size:8});
    const body=[55,y-35,82],hand=d.hands[1].concat(54);
    return {svg,cam,emit,divers:[d],held:[],focus:[body,hand,hand,body,[20,y,160],body],hud:`${num(s.depth)} m`};
  },
};
