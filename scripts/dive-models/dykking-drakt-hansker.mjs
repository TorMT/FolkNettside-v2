// The wrist with dry glove rings: sleeve, rings, latex cuff, glove, liner and the hand inside.
// The arm points towards +X. node scripts/dive-models/dykking-drakt-hansker.mjs
import * as K from "./dykking-drakt-lib.mjs";
import {hand} from "./hender.mjs";
const {THREE,V,join,at,aim,clean,lathe,cyl,torus,ball,rbox,tube,sleeve,turned,MAT,PI,TAU,lerp,smooth}=K;

const fold=(x,a)=>smooth(-.07,-.12,x)*(.006*Math.sin((x+.014*Math.sin(a*2))*120)**2*(.55+.45*Math.sin(a*3+x*30))+.0018*Math.sin(a*5+x*80));
const sleeveR=(x,a)=>lerp(.0545,.074,smooth(-.02,-.3,x))+fold(x,a);
const arm=sleeve(-.3,-.022,sleeveR,.0028,{nu:84,nv:64});
const ring=(profile,nu=36)=>turned(profile,.0014,{nu,nv:64});
const hoop=(x,r,t)=>torus(r,t,{seg:72,side:8}).rotateY(PI/2).translate(x,0,0);
const soft=ring([[-.03,.053],[-.03,.059],[-.022,.063],[-.008,.0615],[-.008,.055],[-.016,.0535],[-.03,.053]]);
const stiff=join(ring([[-.006,.05],[-.006,.058],[0,.0605],[.018,.06],[.022,.056],[.022,.05],[-.006,.05]]),
  Array.from({length:16},(_,i)=>{const a=i/16*TAU;return at(rbox(.018,.006,.008,.0022),{p:[.007,Math.cos(a)*.0608,Math.sin(a)*.0608],r:[a,0,0]})}));
const cuff=turned([[.0,.0495],[.012,.05],[.03,.042],[.055,.0335],[.075,.031],[.086,.0302]],.0012,{nu:40,nv:64});
const gloveRing=join(ring([[.03,.053],[.03,.062],[.036,.065],[.05,.0645],[.056,.059],[.056,.053],[.03,.053]]),hoop(.043,.066,.0034));
const oring=hoop(.026,.0552,.0036);
const clamp=ring([[.078,.056],[.08,.0625],[.09,.0625],[.092,.056],[.078,.056]],20);

/* The hands: wrist at x=.062, back of the hand up, the thumb towards +Z. */
const W=.062,basis=new THREE.Matrix4().makeBasis(V(0,0,1),V(0,-1,0),V(1,0,0)).setPosition(W,0,0);
const lay=(shape,opt)=>clean(hand(shape,{cuff:false,...opt})).applyMatrix4(basis);
const skin=lay("apen",{grow:-.0012,res:.0032}),liner=lay("apen",{grow:.0016,res:.0032}),shell=lay("apen",{grow:.0052,res:.003});
/* The gauntlet of the glove: round at the ring, flat towards the hand. */
const flatten=(g,from=.03,to=.08,k=.7)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*lerp(1,k,smooth(from,to,p.getX(i))));g.computeVertexNormals();return g};
const gauntlet=()=>flatten(turned([[.05,.0545],[.062,.05],[.074,.044],[.088,.0405]],.0022,{nu:24,nv:56}));
const glove=join(gauntlet(),shell);
const knit=join(flatten(turned([[.03,.034],[.05,.0345],[.07,.035]],.002,{nu:12,nv:48})),...[.034,.042,.05].map(x=>hoop(x,.0352,.0009)));
const eq=tube([V(-.17,.047,.022),V(-.06,.044,.019),V(-.005,.043,.017),V(.03,.037,.015),V(.075,.03,.014),V(.112,.027,.016)],.0036,{seg:64,side:10});
const airArrow=x=>join(tube([V(x-.012,.066,.022),V(x+.002,.066,.022)],.0022,{seg:2,side:8}),aim(lathe([[0,0],[.0058,0],[0,.01]],{seg:16,round:.001}),[1,0,0],[x+.002,.066,.022]));
const air=join([-.13,-.075,-.02,.035].map(airArrow));
/* Where the middle finger's back is highest, for the hole. */
const topAt=(g,x,z)=>{const p=g.attributes.position;let y=0;for(let i=0;i<p.count;i++)if(Math.hypot(p.getX(i)-x,p.getZ(i)-z)<.006)y=Math.max(y,p.getY(i));return y};
const HX=.19,HZ=.006,HY=topAt(shell,HX,HZ);
const hole=torus(.0085,.0022,{seg:32,side:8}).rotateX(PI/2).translate(HX,HY+.001,HZ);
const bubbles=join([[0,.022,.0,.008],[.01,.044,-.003,.005],[-.006,.062,.008,.01],[.008,.086,.0,.007],[-.002,.106,.004,.011]].map(([x,y,z,r])=>ball(r,20).translate(HX+x,HY+y,HZ+z)));
const jet=tube([V(HX,HY,HZ),V(HX+.018,HY+.034,HZ+.01),V(HX+.052,HY+.045,HZ+.022),V(HX+.082,HY+.022,HZ+.032),V(HX+.1,HY-.02,HZ+.038)],.0022,{seg:48,side:8});
const drop=(x,y,z,s)=>lathe([[0,-.006],[.0046,-.004],[.0058,0],[.0028,.0055],[0,.012]],{seg:20,round:.002}).scale(s,s,s).translate(x,y,z);
const grains=K.foam([[.026,.059,.004]],{n:9,spread:.006,size:.0022,seed:61});
const spare=join(gauntlet(),shell.clone()).translate(0,-.17,0);

await K.write(K.out("hansker"),[
  ["Erme",arm,MAT.fabric],["Håndledd",turned([[-.19,.001],[-.185,.029],[-.02,.028],[.05,.0255],[.075,.027],[.085,.001]],.001,{nu:36,nv:40}),{color:"#b98a72",roughness:.62}],
  ["Hånd",skin,{color:"#b98a72",roughness:.62}],
  ["Myk ring",soft,MAT.latex],["Stiv ring",stiff,MAT.plasticLight],["Mansjett",cuff,MAT.latexNew],
  ["O-ring",oring,MAT.orange],["Hanskering",gloveRing,MAT.tape],["Spennring",clamp,MAT.red],
  ["Hanske",glove,{color:"#1d8a84",roughness:.36}],["Underhanske",join(knit,liner),MAT.cloth],
  ["Utjevningsslange",eq,{color:"#cfeeff",roughness:.25}],["Luft",air,MAT.orange],
  ["Hull",hole,MAT.red],["Bobler",bubbles,MAT.soap],["Stråle",jet,MAT.blue],
  ["Sandkorn",grains,MAT.wood],["Vanndråpe",join(drop(.014,.056,.014,1),drop(-.008,.052,.018,.8)),MAT.water],
  ["Reservehanske",spare,{color:"#1d8a84",roughness:.36}],
  ["Lås merke",join(at(rbox(.009,.006,.006,.002),{p:[.012,.068,0]}),at(rbox(.009,.006,.006,.002),{p:[.044,.07,0]})),MAT.green]
]);
