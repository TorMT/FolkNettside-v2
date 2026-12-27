// Ring systems (dry glove, neck seal) and the first stage cut through, to show what is serviced.
// node scripts/dive-models/dykking-vedlikehold-ringer.mjs
import * as D from "./deler.mjs";
import * as H from "./vedlikehold-deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,sweep,section,slab,warp,curve}=D;
const {MAT,salt,drop,drops}=H;
const PI=Math.PI,TAU=PI*2;
const SUIT={color:"#2f5568",roughness:.85},LATEX={color:"#2a2d31",roughness:.55},SKIN={color:"#c89b80",roughness:.8},
  GLOVE={color:"#1d6b63",roughness:.55},LINER={color:"#9a9da6",roughness:.95},RING={color:"#aab6bd",metalness:.5,roughness:.4},
  SEAT={color:"#d98d4a",roughness:.45},PRESS={color:"#ffb35c",roughness:.5,opacity:.85},MID={color:"#ffb35c",roughness:.5,opacity:.38};
const X=[1,0,0];
const along=(profile,x=0,seg=56,round=.002)=>aim(lathe(profile,{seg,round}),X,[x,0,0]);
const hoop=(x,r,thick,seg=64)=>torus(r,thick,{seg,side:10}).rotateY(PI/2).translate(x,0,0);
const collar=(x0,x1,outer,inner)=>along([[inner,x0],[outer,x0],[outer,x1],[inner,x1],[inner,x0]],0,56,.003);

/* ================= wrist: sleeve, rings, glove; the arm points towards +x ================= */
{
  const hand=(grow,x0=.055)=>{
    const palm=warp(D.refine(at(rbox(.095+grow,.036+grow,.082+grow,.017+grow/2),{p:[x0+.075,0,0]}),.01),p=>{const k=Math.min(1,Math.max(0,(p.x-x0-.03)/.05));p.z*=.82+.18*k});
    const fingers=[-.029,-.0095,.0095,.029].map((z,i)=>{const long=[.055,.072,.076,.064][i],r=.0095+grow/2;
      return tube([V(x0+.11,0,z),V(x0+.11+long*.55,-.002,z*1.05),V(x0+.11+long,-.006,z*1.1)],r,{seg:16,side:12})});
    const tips=[-.029,-.0095,.0095,.029].map((z,i)=>at(ball(.0095+grow/2,12),{p:[x0+.11+[.055,.072,.076,.064][i],-.006,z*1.1]}));
    const thumb=join(tube([V(x0+.06,0,.03),V(x0+.095,-.004,.062),V(x0+.125,-.008,.072)],.012+grow/2,{seg:16,side:12}),at(ball(.012+grow/2,12),{p:[x0+.125,-.008,.072]}));
    return join(palm,fingers,tips,thumb);
  };
  const wrist=r=>along([[0,-.19],[r,-.19],[r*.72,.02],[r*.66,.07],[0,.075]]);
  const sleeve=along([[.072,-.30],[.078,-.30],[.064,-.055],[.056,-.025],[.051,-.025],[.059,-.055],[.072,-.30]]);
  const soft=collar(-.03,-.008,.062,.052);
  const stiff=join(collar(-.006,.022,.060,.049),Array.from({length:14},(_,i)=>{const a=i/14*TAU;return at(rbox(.02,.006,.008,.002),{p:[.008,Math.cos(a)*.061,Math.sin(a)*.061],r:[a,0,0]})}));
  const cuff=along([[.049,.0],[.052,.0],[.046,.022],[.033,.06],[.031,.085],[.029,.085],[.031,.06],[.044,.022],[.049,.0]],0,56,.001);
  const gloveRing=join(collar(.03,.056,.064,.052),hoop(.043,.066,.0035));
  const oring=hoop(.026,.055,.0035);
  const clamp=collar(.078,.092,.062,.0555);
  const glove=join(along([[.0525,.056],[.056,.056],[.046,.095],[.043,.125],[.04,.14],[.0385,.14],[.0405,.095],[.0525,.056]],0,56,.001),hand(.014,.06));
  const liner=join(along([[0,.03],[.033,.035],[.033,.09],[0,.095]]),hand(.002,.06));
  const tubeEq=tube([V(-.16,.052,.02),V(-.06,.047,.018),V(-.005,.047,.016),V(.03,.040,.014),V(.075,.028,.014),V(.115,.022,.016)],.0042,{seg:48,side:10});
  const air=join([0,1,2,3,4,5].map(i=>at(ball(.0055,10),{p:[[-.19,-.14,-.085,-.03,.035,.09][i],[.072,.068,.064,.063,.056,.044][i],.02]})));
  const hole=torus(.011,.0032,{seg:24,side:8}).rotateX(PI/2).translate(.225,.014,.0095);
  const leak=join([[.228,.04,.012,.009],[.238,.064,.006,.006],[.22,.082,.016,.012],[.236,.105,.01,.008]].map(([x,y,z,r])=>at(ball(r,12),{p:[x,y,z]})));
  const jet=tube([V(.225,.012,.01),V(.245,.045,.02),V(.28,.055,.03),V(.31,.03,.04),V(.33,-.01,.045)],.0028,{seg:30,side:6});
  await D.write(H.out("hanske"),[
    ["Erme",sleeve,SUIT],["Håndledd",wrist(.03),SKIN],["Hånd",hand(-.004,.06),SKIN],
    ["Myk ring",soft,LATEX],["Stiv ring",stiff,RING],["Mansjett",cuff,LATEX],
    ["O-ring",oring,MAT.orange],["Hanskering",gloveRing,MAT.black],["Spennring",clamp,MAT.red],
    ["Hanske",glove,GLOVE],["Underhanske",liner,LINER],
    ["Utjevningsslange",tubeEq,MAT.drop],["Luft",air,MAT.orange],
    ["Hull",hole,MAT.red],["Bobler",leak,{color:"#cfeeff",roughness:.1,opacity:.65}],["Stråle",jet,MAT.drop],
    ["Sandkorn",salt([[.026,.058,.004]],{n:7,spread:.005,size:.0034,seed:61}),MAT.rust],
    ["Vanndråpe",drops([[.012,.052,.012],[-.008,.048,.016]],.007),MAT.drop],
    ["Reservehanske",join(along([[.04,.056],[.046,.056],[.042,.12],[.038,.12],[.04,.056]]),hand(.01,.06)).translate(0,-.17,0),GLOVE],
    ["Lås merke",join(at(rbox(.006,.006,.014,.002),{p:[.012,.068,0]}),at(rbox(.006,.006,.014,.002),{p:[.043,.072,0]})),MAT.green]
  ]);
}

/* ================= neck: shoulders, the ring in the suit, the seal and the lock ring ================= */
{
  const shoulders=join(at(lathe([[0,-.22],[.17,-.20],[.19,-.12],[.155,-.055],[.092,-.018],[.074,-.012],[.068,-.03],[.06,-.06],[0,-.065]],{seg:56,round:.02}),{s:[1.35,1,.8]}));
  const collarY=(y0,y1,outer,inner,seg=64)=>lathe([[inner,y0],[outer,y0],[outer,y1],[inner,y1],[inner,y0]],{seg,round:.003});
  const neckRing=join(collarY(-.02,.012,.092,.074),torus(.092,.0035,{seg:72,side:8}).rotateX(PI/2).translate(0,.002,0));
  const groove=torus(.083,.0028,{seg:72,side:8}).rotateX(PI/2).translate(0,.014,0);
  const seal=lathe([[.082,.012],[.087,.012],[.078,.04],[.062,.085],[.055,.14],[.052,.14],[.059,.085],[.074,.04],[.082,.012]],{seg:56,round:.001});
  const fold=torus(.0855,.0045,{seg:72,side:10}).rotateX(PI/2).translate(0,.02,0);
  const lock=torus(.083,.0055,{seg:72,side:12}).rotateX(PI/2).translate(0,.03,0);
  const tool=join(tube([V(.083,.04,0),V(.10,.085,0),V(.14,.12,0)],.01,{seg:20,side:10}),at(rbox(.026,.01,.022,.004),{p:[.084,.04,0]}));
  const plate=join(cyl(.09,.008,{seg:64,round:.002}).translate(0,.004,0));
  const marks=join([0,1,2,3].map(i=>{const a=i*PI/2;return at(rbox(.008,.01,.028,.002),{p:[Math.sin(a)*.092,.016,Math.cos(a)*.092],r:[0,a,0]})}));
  const skin=lathe([[0,-.06],[.048,-.05],[.046,.14],[.05,.17],[0,.20]],{seg:36,round:.012});
  await D.write(H.out("hals"),[
    ["Skuldre",shoulders,SUIT],["Halsring",neckRing,RING],["Spor",groove,MAT.black],
    ["Halsmansjett",seal,LATEX],["Brett",fold,LATEX],["Låsering",lock,MAT.orange],["Verktøy",tool,MAT.metal],
    ["Plate",plate,MAT.wood],["Klokkemerker",marks,MAT.green],["Hals",skin,SKIN],
    ["Står opp",torus(.02,.004,{seg:24,side:8}).translate(-.083,.032,0),MAT.red],
    ["Sporet lukket",torus(.0845,.003,{seg:72,side:8}).rotateX(PI/2).translate(0,.033,0),MAT.green]
  ]);
}

/* ================= first stage, cut through; everything faces the reader ================= */
{
  const plate=(points,thick=.03,z=0)=>{const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return slab(s,thick,.003,{seg:4,steps:1}).translate(0,0,z)};
  const box=(x0,y0,x1,y1,thick=.03,z=0)=>plate([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],thick,z);
  // Walls of the body: a high pressure chamber below, the middle pressure chamber above the seat.
  const body=join(
    box(-.14,-.13,-.11,.11),box(.11,-.13,.14,.02),box(.11,.055,.14,.11),
    box(-.11,.085,.11,.11),
    box(-.11,-.03,-.022,.0),box(.022,-.03,.11,.0),
    box(-.11,-.13,-.045,-.10),box(.045,-.13,.11,-.10));
  const filter=join(Array.from({length:9},(_,i)=>box(-.044+i*.011-.0028,-.135,-.044+i*.011+.0028,-.112,.034)),box(-.048,-.137,.048,-.131,.036));
  const dirt=salt(Array.from({length:12},(_,i)=>[-.042+(i%6)*.017,-.138+(i>5?.012:0),.022]),{n:5,spread:.006,size:.0042,seed:71});
  const seat=join(box(-.028,-.045,-.014,-.028,.034),box(.014,-.045,.028,-.028,.034));
  const notch=join(at(ball(.0065,10),{p:[.017,-.038,.02]}),at(ball(.0045,10),{p:[.022,-.03,.02]}));
  const pin=join(plate([[-.020,-.062],[.020,-.062],[.011,-.038],[-.011,-.038]],.026),box(-.005,-.04,.005,.045,.012));
  const membrane=join(box(-.09,.045,.09,.055,.036),box(-.11,.04,-.09,.062,.038),box(.09,.04,.11,.062,.038));
  const spring=(()=>{const pts=[];for(let i=0;i<=160;i++){const a=i/160*TAU*5.5;pts.push(V(Math.cos(a)*.022,-.098+i/160*.034,Math.sin(a)*.022))}return tube(pts,.0038,{seg:220,side:8})})();
  const topSpring=(()=>{const pts=[];for(let i=0;i<=120;i++){const a=i/120*TAU*3.5;pts.push(V(Math.cos(a)*.03,.056+i/120*.028,Math.sin(a)*.03))}return tube(pts,.0038,{seg:160,side:8})})();
  const rings=join([[-.11,-.015],[.11,-.015],[-.047,-.115],[.047,-.115],[.11,.02]].map(([x,y])=>at(ball(.0085,14),{p:[x,y,.018]})));
  const high=box(-.108,-.098,.108,-.032,.006,-.014);
  const mid=join(box(-.108,.002,.108,.043,.006,-.014),box(.108,.022,.19,.052,.006,-.014));
  const hoseOut=join(box(.14,.012,.20,.022),box(.14,.052,.20,.062));
  await D.write(H.out("service"),[
    ["Hus",body,{color:"#8d9aa3",metalness:.55,roughness:.45}],["Slangeuttak",hoseOut,MAT.black],
    ["Filter",filter,MAT.brass],["Belegg",dirt,MAT.green],
    ["Sete",seat,SEAT],["Hakk",notch,MAT.red],
    ["Ventil",pin,MAT.chrome],["Membran",membrane,MAT.black],
    ["Fjær",join(spring,topSpring),MAT.metal],["O-ringer",rings,MAT.orange],
    ["Høytrykk",high,PRESS],["Mellomtrykk",mid,MID]
  ]);
}
