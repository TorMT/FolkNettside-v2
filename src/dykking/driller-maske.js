// Clearing a half full mask. The body shows the posture; a round window shows the face, where the water
// stays level while the head tips, and leaves under the lower edge.
import {rig,breathe,breath,inset,line,circle,n1} from "./driller-core.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {anchors} from "./teknikk-dykker.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";

// Where the fingers meet the top of the mask, in the diver's own frame, for a head lifted `head` degrees.
const topOfMask=head=>{const [x,y]=anchors({head}).mask,t=-head*Math.PI/180;return [x+9*Math.cos(t)+2*Math.sin(t),y+9*Math.sin(t)-2*Math.cos(t)]};
const REST=[170,54];
const base={head:18,hand:REST,water:0,press:0,out:0,grip:0};

export const maske={
  id:"maske",title:"Tømme masken",floor:235,base,
  steps:[
    {name:"Vann i masken",gjor:"Løft litt på nedre kant og slipp inn vann til masken er halvfull.",
      skjer:"Pust rolig inn og ut gjennom munnen. Vannet i masken stopper ikke ventilen.",
      keys:[{water:.5}],move:2,hold:3},
    {name:"Trykk øverst",gjor:"Trykk fingrene mot den øvre kanten av masken.",
      skjer:"Toppen holdes tett mot pannen, så luft du blåser inn, ikke slipper ut oppe.",
      keys:[{hand:topOfMask(18),press:1}],move:1.5},
    {name:"Se opp",gjor:"Løft haka og se skrått opp mens du holder trykket.",
      skjer:"Nå er nedre kant lavest, og vannet samler seg der.",
      keys:[{head:56,hand:topOfMask(56)}],move:1.6},
    {name:"Blås ut",gjor:"Trekk pusten gjennom munnen og pust jevnt ut gjennom nesa.",
      skjer:"Lufta fyller masken ovenfra og presser vannet ut under nedre kant.",
      keys:[{out:1,water:.5},{water:.2},{water:0}],move:1.5,hold:2},
    {name:"Ferdig",gjor:"Se ned igjen, slipp masken og pust rolig videre.",
      skjer:"Er det vann igjen, gjør du det en gang til. Bruk heller to rolige utpust enn ett kraftig.",
      keys:[{out:0,head:18,hand:topOfMask(18)},{press:0,hand:REST}],move:1.3,hold:3},
  ],
  draw(s,{clock,narrow,uid}){
    const bob=breath(clock)*4;
    const legs=[{f:6,a:14,k:92,r:6,p:40,o:25},{f:-4,a:14,k:100,r:6,p:40,o:25}];
    const place={x:0,y:bob,rotate:-52};
    const diver=rig({place,head:s.head,legs,air:3,hands:[s.hand,[150,62]],holds:[s.press>.5,false]});
    const cam=narrow?{x:-210,y:-350,w:600}:{x:-230,y:-250,w:820};
    // The face window is placed by fractions of the picture.
    const win=narrow?[.76,.23,.215]:[.73,.47,.4];
    const h=cam.w*(narrow?1:.625);
    const centre=[cam.x+win[0]*cam.w,cam.y+win[1]*h],radius=win[2]*h;
    const face=faceSVG(s,clock);
    let svg=diver.svg+line(`M${n1(diver.mask[0]+22)} ${n1(diver.mask[1]-8)}L${n1(centre[0]-radius*.86)} ${n1(centre[1]+radius*(narrow?.5:-.2))}`,"#e8f4fa",2,'stroke-dasharray="4 8"')+
      circle(diver.mask,24,"none",'stroke="#e8f4fa" stroke-width="2"');
    svg+=inset({...cam,h},uid,win,face.svg);
    // Where the eye should go in each step: the water, the top edge, then the lower edge.
    const focus=[["mid",.42],["top",.24],["low",.3],["low",.26],["mid",.48]].map(([part,size])=>{
      const [px,py]=face.at[part];return [centre[0]+px*radius/100,centre[1]+py*radius/100,radius*size];
    });
    return {svg,cam,focus,divers:[diver],hud:s.water>.01?`Vann i masken: ${s.water>.4?"halvfull":"på vei ut"}`:"Masken er tom",
      emit:breathe(diver,clock,"d"),held:s.press>.99?[[diver.hands[0],diver.world(topOfMask(s.head)),"mask"]]:[],face};
  },
};

// The inside of the mask, seen from the side with the face to the right (head level at tilt 0).
const INSIDE=[[20,-46],[54,-46],[62,-36],[62,16],[52,28],[24,30],[26,20],[44,9],[36,-10],[18,-28]];
/** The part of a shape below the line y = level. */
function below(points,level){
  const out=[];
  points.forEach((a,i)=>{const b=points[(i+1)%points.length];
    if(a[1]>=level)out.push(a);
    if((a[1]>=level)!==(b[1]>=level))out.push([a[0]+(b[0]-a[0])*(level-a[1])/(b[1]-a[1]),level]);});
  return out;
}
const path=points=>`M${points.map(p=>p.map(n1).join(" ")).join("L")}Z`;
export function faceSVG(s,clock){
  // Looking up turns the whole face; the water does not turn with it.
  const tilt=-(s.head-18)*.92,t=tilt*Math.PI/180,turn=([x,y])=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];
  const inside=INSIDE.map(turn),ys=inside.map(p=>p[1]),low=Math.max(...ys),high=Math.min(...ys);
  const level=low-(low-high)*s.water;
  const group=(inner)=>`<g transform="rotate(${n1(tilt)})">${inner}</g>`;
  // Hood, face and the mouthpiece.
  let o=group(`<path d="M-120 130V-20C-120 -90 -60 -96 -10 -88C16 -82 24 -66 22 -52L-14 -20L-20 40C-12 62 2 66 14 72L10 130Z" fill="#174862" stroke="#e8f4fa" stroke-width="3"/>
    <path d="M-14 -44C-2 -62 14 -66 22 -56C26 -48 18 -36 20 -28C24 -18 38 -6 46 8C46 16 36 16 28 17C24 22 29 27 27 32C22 36 29 40 26 45C20 50 29 58 20 66C12 74 -4 66 -14 52C-24 34 -24 -22 -14 -44Z" fill="#d7e6ee" stroke="#8fb0c0" stroke-width="2"/>
    <path d="M-2 -30q8 -5 15 -1" fill="none" stroke="#3f6a7e" stroke-width="3" stroke-linecap="round"/><circle cx="7" cy="-22" r="2.6" fill="#3f6a7e"/>
    <path d="M24 33h18q10 -9 22 -4v24q-14 6 -22 -3h-18Z" fill="#5d7886" stroke="#e8f4fa" stroke-width="3" stroke-linejoin="round"/>
    <path d="M18 -40C-20 -42 -50 -36 -100 -36" fill="none" stroke="#0a2636" stroke-width="9"/>`);
  if(s.water>.005)o+=`<path d="${path(below(inside,level))}" fill="#3fb4e6" fill-opacity=".85"/>`+
    line(`M${n1(Math.min(...below(inside,level).map(p=>p[0])))} ${n1(level)}H${n1(Math.max(...below(inside,level).map(p=>p[0])))}`,"#e8f8ff",2.5);
  o+=group(`<path d="${path(INSIDE)}" fill="#8fdcf5" fill-opacity=".16" stroke="#e8f4fa" stroke-width="2"/>
    <path d="M20 -48H54Q66 -44 66 -34V16Q62 30 50 31H24" fill="none" stroke="#0a2636" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M22 -52H56Q70 -48 70 -34V18Q66 34 52 35H26" fill="none" stroke="#e8f4fa" stroke-width="2" stroke-linejoin="round"/>`);
  const top=turn([40,-52]),lowest=inside.reduce((a,b)=>b[1]>a[1]?b:a);
  // Air from the nose rises inside the mask, and the water is pushed out under the lower edge.
  if(s.out>.3){
    const nose=turn([42,8]);
    for(let i=0;i<6;i++){const u=(clock*1.3+i/6)%1;o+=circle([nose[0]+Math.sin(i*5+u*6)*5,nose[1]-u*34],2.4+u*3,"#eaf9ff",'fill-opacity=".5" stroke="#ffffff" stroke-width="1.4"')}
    if(s.water>.01)for(let i=0;i<9;i++){const u=(clock*1.6+i/9)%1;
      o+=circle([lowest[0]+u*(14+i*2.5),lowest[1]+4+u*u*46],4.2-u*2.6,"#6fd0f5",'stroke="#e8f8ff" stroke-width="1"')}
  }
  if(s.press>.02){
    const away=(1-s.press)*44,glove="#0c2c40",p=turn([42+away*.4,-53-away]);
    o+=`<g transform="translate(${n1(p[0])} ${n1(p[1])}) rotate(${n1(tilt)})"><path d="M60 -44L18 -22C10 -18 4 -10 -6 -6C-12 -3 -11 5 -3 4L12 1L6 5C1 9 6 14 12 11L30 2C40 -4 52 -10 70 -18Z" fill="${glove}" stroke="#e8f4fa" stroke-width="3" stroke-linejoin="round"/></g>`;
    if(s.press>.8&&s.out<.5){const a=turn([30,-78]),b=turn([30,-60]);o+=line(`M${a.map(n1)}L${b.map(n1)}M${n1(b[0]-5)} ${n1(b[1]-8)}L${b.map(n1)}L${n1(b[0]+6)} ${n1(b[1]-7)}`,"#ffffff",3)}
  }
  return {svg:`<g transform="translate(-14 8) scale(1.12)">${o}</g>`,level,lowest,low,high,tilt,
    at:{mid:(([px,py])=>[px*1.12-14,py*1.12+8])(turn([46,-4])),top:[top[0]*1.12-14,top[1]*1.12+8],low:[lowest[0]*1.12-14,lowest[1]*1.12+8]}};
}
