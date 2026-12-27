// Tools, the bench mat and the washing things of the service guide. A tool has its working end in the
// origin, its shaft along +X and its handle towards -Y, so the page can put it on any part.
// node scripts/dive-models/dykking-serviceguide.mjs
import * as D from "./deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,slab}=D;
const PI=Math.PI,TAU=PI*2;
const tool={color:"#7f8c95",metalness:.7,roughness:.4},dark={color:"#2b343b",roughness:.6},orange={color:"#ff9f43",roughness:.5},
  chrome={color:"#dbe3e8",metalness:.8,roughness:.3},mat={color:"#18242c",roughness:.62},white={color:"#e8edf0",roughness:.5},
  steel={color:"#aab6be",metalness:.65,roughness:.38},water={color:"#4aa8e0",roughness:.15,opacity:.28},glass={color:"#dff3ff",roughness:.1,opacity:.22},
  cloth={color:"#8fa7b5",roughness:.95},lampGlow={color:"#9a6bff",roughness:.3},oil={color:"#c6ff5e",roughness:.3},black={color:"#141a1e",roughness:.7};
const out=name=>new URL(`../../assets/models/dykking-service-${name}.glb`,import.meta.url).pathname;

/* ---------- tools ---------- */
const hexKey=(r,short,long)=>tube([V(0,0,0),V(short*.5,0,0),V(short-r*3,0,0),V(short,-r*3,0),V(short,-long*.5,0),V(short,-long,0)],r,{seg:60,side:6});
/** A jaw round the x axis, open towards +Y, and a handle down. */
const spanner=(inner,outer,thick,long)=>{
  const s=new THREE.Shape(),open=.85;
  s.absarc(0,0,outer,PI/2+open*.7,PI/2-open*.7+TAU,false);
  s.lineTo(inner*.72,inner*.72);s.absarc(0,0,inner,PI/2-open+TAU,PI/2+open,true);s.closePath();
  const jaw=slab(s,thick,thick*.2,{seg:24}).rotateY(PI/2);
  return join(jaw,at(rbox(thick*.85,long,outer*.62,thick*.35),{p:[0,-outer*.8-long/2,0]}));
};
/** A hook of a ring with two pins that go into the holes of a cap. */
const pinWrench=(r,long)=>join(
  tube(Array.from({length:25},(_,i)=>{const a=-PI/2-1.9+i/24*3.8;return V(0,Math.sin(a)*r,Math.cos(a)*r)}),.0032,{seg:48,side:8}),
  [-1,1].map(k=>{const a=-PI/2+k*1.9;return at(cyl(.0022,.008,{seg:12}),{p:[-.003,Math.sin(a)*r*.9,Math.cos(a)*r*.9],r:[0,0,PI/2]})}),
  at(rbox(.006,long,.011,.0025),{p:[0,-r-long/2,0]}),
  at(rbox(.009,long*.45,.015,.004),{p:[0,-r-long*.78,0]}));
const pick=join(
  tube([V(0,.0045,0),V(.001,.001,0),V(.006,0,0),V(.02,0,0),V(.03,0,0)],.0011,{seg:40,side:8}),
  aim(lathe([[0,0],[.0012,0],[.0042,.012],[.0048,.016],[.0048,.075],[.0035,.08],[0,.081]],{seg:20,round:.001}),[1,0,0],[.028,0,0]));
const peg=join(
  aim(lathe([[0,0],[.0022,0],[.0048,.007],[.0048,.045],[0,.046]],{seg:24,round:.0008}),[1,0,0],[0,0,0]),
  aim(lathe([[0,0],[.009,0],[.009,.03],[.007,.034],[0,.035]],{seg:24,round:.002}),[1,0,0],[.045,0,0]));
/* an intermediate pressure gauge on a quick coupler */
const coupler=join(aim(lathe([[.0035,0],[.0072,0],[.0072,.014],[.0088,.016],[.0088,.024],[.006,.027],[0,.027]],{seg:28,round:.0008}),[1,0,0],[0,0,0]));
const hose=tube([V(.025,0,0),V(.05,0,0),V(.066,.008,.004),V(.07,.028,.008),V(.07,.045,.01)],.0042,{seg:48,side:10});
const dialAt=[.07,.075,.01];
const gaugeCase=at(lathe([[0,-.01],[.024,-.01],[.03,-.004],[.03,.007],[.027,.01],[.025,.007],[0,.007]],{seg:48,round:.002}),{r:[PI/2,0,0],p:dialAt});
const dial=at(cyl(.0245,.001,{seg:48}),{r:[PI/2,0,0],p:[dialAt[0],dialAt[1],dialAt[2]+.008]});
const scale=join(Array.from({length:11},(_,i)=>{const a=PI*1.25-i/10*PI*1.5;return at(rbox(.005,.0011,.0008,.0003),{p:[dialAt[0]+Math.cos(a)*.019,dialAt[1]+Math.sin(a)*.019,dialAt[2]+.0092],r:[0,0,a]})}));
const needle=join(tube([V(dialAt[0],dialAt[1],dialAt[2]+.0098),V(dialAt[0]+.011,dialAt[1]+.012,dialAt[2]+.0098)],.0009,{seg:4,side:6}),at(ball(.0026,12),{p:[dialAt[0],dialAt[1],dialAt[2]+.0095]}));
/* a tube of the grease that stands for itself: no name on it */
const grease=join(aim(lathe([[0,0],[.011,0],[.012,.004],[.012,.05],[.002,.066],[0,.066]],{seg:28,round:.002}),[1,0,0],[0,0,0]),
  aim(cyl(.0042,.012,{seg:16}),[1,0,0],[-.004,0,0]));
const bench=at(rbox(.36,.008,.30,.0038),{p:[.01,-.125,.055]});

/* A small bench vise that holds the working handle, so the first stage does not hang in the air. The grip of
   the handle lies at (.021,-.033,-.089); the mat top is at y = -.123. */
const viseBlue={color:"#46677f",metalness:.55,roughness:.44},viseSteel={color:"#9aa8b0",metalness:.75,roughness:.36};
const vise=join(at(rbox(.07,.012,.05,.003),{p:[.021,-.117,-.089]}),
  at(lathe([[0,0],[.018,0],[.0145,.006],[.011,.012],[.011,.054],[0,.054]],{seg:48,round:.0015}),{p:[.021,-.112,-.089]}),
  at(rbox(.062,.014,.03,.003),{p:[.021,-.055,-.089]}),
  at(rbox(.012,.03,.028,.002),{p:[.0055,-.036,-.089]}),at(rbox(.012,.03,.028,.002),{p:[.0365,-.036,-.089]}));
const viseScrew=join(aim(cyl(.0042,.05,{seg:24}),[1,0,0],[.066,-.053,-.089]),aim(cyl(.0075,.01,{seg:32,round:.001}),[1,0,0],[.092,-.053,-.089]),
  tube([V(.092,-.031,-.089),V(.092,-.075,-.089)],.0022,{seg:4,side:12}),at(ball(.0038,16),{p:[.092,-.031,-.089]}),at(ball(.0038,16),{p:[.092,-.075,-.089]}),
  [-1,1].map(k=>at(rbox(.003,.028,.024,.001),{p:[.021+k*.0092,-.035,-.089]})));
/* A soft block under the second stage, its top just under the exhaust cover. It reaches down through the mat,
   so the page can lift it up to the housing when the cover is off. */
const block=join(at(rbox(.062,.07,.03,.008),{p:[0,-.1035,-.005]}));

/* The oxygen fire: the valve of the cylinder under the DIN connector, cut open with the stage, and its wheel. */
const valveBody=lathe([[.0044,-.104],[.0125,-.104],[.0135,-.1],[.0135,-.067],[.0115,-.0635],[.0044,-.0635],[.0044,-.104]],{seg:64,round:.001}).translate(.018,0,0);
const valveWheel=join(aim(cyl(.0042,.016,{seg:20}),[1,0,0],[.038,-.086,0]),aim(lathe([[0,0],[.016,0],[.018,.003],[.018,.012],[.016,.015],[0,.015]],{seg:48,round:.0015}),[1,0,0],[.045,-.086,0]),
  Array.from({length:12},(_,i)=>{const a=i/12*TAU;return at(rbox(.012,.0042,.0042,.0015),{p:[.0525,-.086+Math.cos(a)*.018,Math.sin(a)*.018],r:[a,0,0]})}));

await D.write(out("verktoy"),[
  ["Unbrako",hexKey(.0031,.034,.07),tool],["Unbrako stor",hexKey(.0058,.05,.09),tool],
  ["Fastnøkkel",spanner(.0118,.022,.005,.085),tool],["Nøkkel liten",spanner(.0072,.014,.004,.07),tool],
  ["C-nøkkel",pinWrench(.0295,.075),tool],["Pirke",pick,orange],["Arbeidshåndtak",peg,dark],
  ["Manometer kobling",coupler,chrome],["Manometer slange",hose,dark],["Manometer hus",gaugeCase,chrome],
  ["Manometer skive",dial,white],["Manometer streker",scale,black],["Manometer nål",needle,orange],
  ["Fettube",grease,white],["Matte",bench,mat],
  ["Skrustikke",vise,viseBlue],["Skrustikke skrue",viseScrew,viseSteel],["Klosse",block,{color:"#3f5563",roughness:.64}],
  ["Kranventil",valveBody,chrome],["Kranratt",valveWheel,black]
]);

/* More tools, the few inner parts of the second stage that the exploded view does not hold, and the two
   high pressure seats seen face on. All in the coordinates of the stage they belong to. */
const oringX=(x,r,t,y=0,z=0)=>torus(r,t,{seg:48,side:10}).rotateY(PI/2).translate(x,y,z);
const alongX=(profile,p=[0,0,0])=>aim(lathe(profile,{seg:40,round:.0006}),[1,0,0],p);
const cutter=join([-1,1].map(k=>join(tube([V(0,0,0),V(.012,k*.004,0),V(.022,0,0),V(.042,-k*.009,0),V(.085,-k*.013,0)],.0028,{seg:30,side:8}))),at(ball(.0048,14),{p:[.022,0,0]}));
const driver=join(at(rbox(.014,.0014,.0042,.0005),{p:[.006,0,0]}),alongX([[0,.012],[.0026,.012],[.0026,.05],[.008,.052],[.008,.09],[0,.092]]));
const brush=join(at(rbox(.09,.008,.014,.0035),{p:[.055,.012,0]}),Array.from({length:14},(_,i)=>at(cyl(.0009,.012,{seg:8}),{p:[.014+i*.0028,.003,(i%2)*.004-.002]})));
const nut=join(at(D.hex(.0125,.012),{r:[0,PI/2,0],p:[-.0725,0,0]}),alongX([[0,-.092],[.007,-.092],[.0085,-.079],[0,-.079]]));
const hose2=tube([V(-.09,0,0),V(-.11,0,0),V(-.135,-.012,0),V(-.15,-.04,0)],.0062,{seg:40,side:12});
const collar=oringX(.0,.0114,.0016);
const blank=alongX([[.0072,.041],[.0103,.041],[.0103,.05],[.0072,.05],[.0072,.041]]);
const venturi=join(tube([V(.046,.012,0),V(.046,.024,0),V(.043,.031,.006),V(.034,.033,.012)],.0022,{seg:20,side:8}),at(ball(.0036,12),{p:[.034,.033,.012]}));
const pin=tube([V(.047,-.012,.001),V(.047,.012,.001)],.001,{seg:8,side:8});
const springSet=join(alongX([[.0016,.041],[.0054,.041],[.0054,.05],[.0016,.05],[.0016,.041]]),[0,1,2,3].map(i=>oringX(.0425+i*.002,.0055,.0004)));
/* A seat seen face on: a brass holder with a chamfer and the soft insert standing in it. The new one is
   smooth; the worn one has the thin ring the edge has pressed into it, and a small cut across that ring. */
const faceZ=(profile,x,seg=96)=>aim(lathe(profile,{seg,round:.0004}),[0,0,1],[x,-.3,0]);
const holder=x=>faceZ([[0,-.006],[.0172,-.006],[.019,-.0042],[.019,.0022],[.0168,.0042],[.0136,.0042],[.0136,.0026],[0,.0026]],x);
const insert=(x,worn)=>faceZ(worn?[[0,.0026],[.0134,.0026],[.0134,.0052],[.0128,.0058],[.0082,.0058],[.0075,.0046],[.0064,.0046],[.0057,.0058],[0,.0058]]:
  [[0,.0026],[.0134,.0026],[.0134,.0052],[.0128,.0058],[0,.0058]],x);
const imprint=x=>torus(.00695,.0007,{seg:96,side:8}).translate(x,-.3,.00462);
const nick=x=>tube([V(x+.0042,-.3+.0042,.0058),V(x+.0052,-.3+.0051,.0061),V(x+.0067,-.3+.0069,.0058)],.00042,{seg:12,side:6});
const holderLook={color:"#c2a262",metalness:.85,roughness:.32},soft={color:"#d9d4c4",roughness:.45},worn={color:"#a7452f",roughness:.5};
await D.write(out("smaadeler"),[
  ["C-nøkkel liten",pinWrench(.0256,.07),tool],["XTX-verktøy",pinWrench(.05,.055),orange],["Fastnøkkel stor",spanner(.0182,.03,.0048,.09),tool],
  ["Avbiter",cutter,tool],["Seteverktøy",driver,tool],["Trepinne",tube([V(0,0,0),V(.09,0,0)],.0022,{seg:8,side:10}),{color:"#c9a26b",roughness:.8}],
  ["Børste",brush,white],
  ["Slangemutter",nut,chrome],["Andretrinnslange",hose2,dark],["Krage",collar,dark],["Blindstykke",blank,dark],["Venturispak",venturi,orange],
  ["Fjærpinne",pin,chrome],["Fjærjustering",springSet,{color:"#c2a262",metalness:.6,roughness:.38}],
  ["HPsete nytt",holder(-.023),holderLook],["HPsete slitt",holder(.023),holderLook],
  ["HPsete merke",insert(-.023,false),soft],["HPsete spor",[insert(.023,true)],{...soft,color:"#cfc9b8"}],["HPsete hakk",join(imprint(.023),nick(.023)),worn]
]);

/* ---------- washing: a tub, a rinsing bowl, a cloth, a lamp and a bag, side by side on the mat ---------- */
/** An open box with rounded corners. */
const tray=(w,h,d,wall,x,y,z)=>{
  const outline=(hw,hd,r,path)=>{path.moveTo(-hw+r,-hd);path.lineTo(hw-r,-hd);path.quadraticCurveTo(hw,-hd,hw,-hd+r);path.lineTo(hw,hd-r);path.quadraticCurveTo(hw,hd,hw-r,hd);
    path.lineTo(-hw+r,hd);path.quadraticCurveTo(-hw,hd,-hw,hd-r);path.lineTo(-hw,-hd+r);path.quadraticCurveTo(-hw,-hd,-hw+r,-hd);return path};
  const rim=outline(w/2,d/2,.012,new THREE.Shape());rim.holes.push(outline(w/2-wall,d/2-wall,.009,new THREE.Path()));
  return join(slab(rim,h,.0018,{seg:10}).rotateX(-PI/2).translate(x,y+h/2,z),at(rbox(w-wall,wall,d-wall,wall*.4),{p:[x,y+wall/2,z]}));
};
const fill=(w,h,d,x,y,z)=>at(rbox(w,h,d,.006),{p:[x,y+h/2,z]});
const bowl=tray(.1,.045,.09,.004,.135,-.121,.055);
const towel=join(at(rbox(.085,.006,.1,.0028),{p:[0,-.118,.055]}),at(rbox(.075,.004,.092,.0018),{p:[.003,-.113,.053],r:[0,.05,0]}));
const lamp=join(aim(lathe([[0,0],[.009,0],[.009,.045],[.016,.058],[.017,.07],[.013,.07],[.012,.064],[0,.064]],{seg:32,round:.001}),[.35,-1,0],[-.045,.075,.06]));
const lens=aim(lathe([[0,0],[.0118,0],[.0118,.002],[0,.0025]],{seg:32,round:.0005}),[.35,-1,0],[-.0232,.0128,.06]);
const bag=join(at(rbox(.085,.085,.03,.014),{p:[0,-.075,.055]}));
const zip=at(rbox(.085,.004,.006,.0018),{p:[0,-.036,.055]});
/* little smears of oil, placed where the part is held under the lamp */
const smears=join([[-.011,.006,.008,.0042],[.009,-.004,.012,.0032],[.002,.013,.009,.0024],[-.004,-.009,.011,.002]].map(([x,y,z,r])=>at(ball(r,10),{p:[x,-.075+y,.055+z],s:[1,1,.35]})));
/* The ultrasonic tank: a thin steel tank with a rim, a wire basket, water with a surface and a small display.
   The front wall is its own node, so the page can see through it. */
const inox={color:"#c4ced4",metalness:.85,roughness:.3},wire={color:"#dfe6ea",metalness:.85,roughness:.26};
const W=.146,H=.064,DP=.108,Y0=-.121,CZ=.058,WT=.0018;
const shell=join(at(rbox(W,.004,DP,.0015),{p:[0,Y0+.002,CZ]}),at(rbox(W,H,WT,WT*.4),{p:[0,Y0+H/2,CZ-DP/2]}),
  [-1,1].map(k=>at(rbox(WT,H,DP,WT*.4),{p:[k*W/2,Y0+H/2,CZ]})),
  tube([V(-W/2,Y0+H,CZ-DP/2),V(W/2,Y0+H,CZ-DP/2)],.0022,{seg:4,side:12}),[-1,1].map(k=>tube([V(k*W/2,Y0+H,CZ-DP/2),V(k*W/2,Y0+H,CZ+DP/2)],.0022,{seg:4,side:12})));
const frontWall=at(rbox(W,H,WT,WT*.4),{p:[0,Y0+H/2,CZ+DP/2]});
const frontRim=tube([V(-W/2,Y0+H,CZ+DP/2),V(W/2,Y0+H,CZ+DP/2)],.0022,{seg:4,side:12});
const rod=(a,b)=>tube([V(...a),V(...b)],.0008,{seg:2,side:8});
const bx=.062,bz=.042,floor=-.1115,top=-.056;
const basket=join(
  Array.from({length:12},(_,i)=>{const x=-bx+i*bx*2/11;return rod([x,floor,CZ-bz],[x,floor,CZ+bz])}),[-1,0,1].map(k=>rod([-bx,floor,CZ+k*bz],[bx,floor,CZ+k*bz])),
  [floor,top].flatMap(y=>[rod([-bx,y,CZ-bz],[bx,y,CZ-bz]),rod([-bx,y,CZ+bz],[bx,y,CZ+bz]),rod([-bx,y,CZ-bz],[-bx,y,CZ+bz]),rod([bx,y,CZ-bz],[bx,y,CZ+bz])]),
  [-1,1].flatMap(kx=>[-1,1].map(kz=>rod([kx*bx,floor,CZ+kz*bz],[kx*bx,top,CZ+kz*bz]))),
  [-1,1].map(k=>tube([V(k*bx,top,CZ-.018),V(k*(bx+.012),top+.018,CZ-.012),V(k*(bx+.012),top+.018,CZ+.012),V(k*bx,top,CZ+.018)],.0012,{seg:30,side:8})));
const bath=at(rbox(W-.005,.052,DP-.005,.003),{p:[0,Y0+.029,CZ]}),surface=at(rbox(W-.005,.0006,DP-.005,.0002),{p:[0,-.0658,CZ]});
const PZ=CZ+DP/2+.012;
const panel=join(at(rbox(W,.024,.022,.004),{p:[0,Y0+.012,PZ]}),[.032,.046,.06].map(x=>aim(cyl(.0048,.004,{seg:28,round:.001}),[0,0,1],[x,Y0+.012,PZ+.012])));
const screen=at(rbox(.056,.017,.002,.001),{p:[-.028,Y0+.012,PZ+.0114]});
const SEG={0:"abcdef",6:"acdefg"};
const digit=(n,x)=>{const y=Y0+.012,z=PZ+.0127,w=.0054,h=.0054,t=.0012,
  S={a:[0,h,w,t],g:[0,0,w,t],d:[0,-h,w,t],b:[w/2,h/2,t,h],c:[w/2,-h/2,t,h],f:[-w/2,h/2,t,h],e:[-w/2,-h/2,t,h]};
  return [...SEG[n]].map(k=>at(rbox(S[k][2],S[k][3],.0006,.0002),{p:[x+S[k][0],y+S[k][1],z]}))};
const digits=join(digit(0,-.046),digit(6,-.036),digit(0,-.02),digit(0,-.01),[-.003,.003].map(dy=>at(ball(.0009,10),{p:[-.028,Y0+.012+dy,PZ+.0127]})));
/* a clear bowl deep enough to hold the whole first stage under water, for the bubble test */
const clear=join(tray(.19,.208,.11,.0022,0,-.121,.008));
const clearWater=fill(.183,.19,.103,0,-.1185,.008);

/* The two couplings of a regulator, at the same scale: G 5/8 (22.9 mm) and the M26 thread. */
const threadY=(y0,y1,r,pitch,depth)=>{const turns=(y1-y0)/pitch,n=Math.ceil(turns*96),half=pitch*.46,position=[],index=[];
  for(let i=0;i<=n;i++){const k=i/n,a=k*turns*TAU,run=Math.min(1,k*turns*2,(1-k)*turns*2),y=y0+(y1-y0)*k,c=Math.cos(a),s=Math.sin(a);
    for(const [dy,dr] of [[-half,-depth*.3],[-half*.14,depth*run],[half*.14,depth*run],[half,-depth*.3]]){const R=r+dr;position.push(c*R,y+dy,s*R)}
    if(i)for(let j=0;j<3;j++){const p=(i-1)*4+j,q=i*4+j;index.push(p,p+1,q,q,p+1,q+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals();return g};
const coupling=(x,r,pitch)=>{const d=pitch*.5,move=g=>g.translate(x,0,.055);return {
  thread:join(move(lathe([[.0048,-.098],[r-d,-.098],[r-d,-.078],[r-d-.0012,-.076],[.0062,-.076],[.0048,-.079],[.0048,-.098]],{seg:96,round:.0004})),move(threadY(-.0965,-.0795,r-d,pitch,d)),
    move(lathe([[.0048,-.108],[.0165,-.108],[.0165,-.099],[.015,-.0975],[.0048,-.0975],[.0048,-.108]],{seg:6,round:.0012}))),
  wheel:join(move(lathe([[0,-.121],[.021,-.121],[.023,-.119],[.023,-.11],[.021,-.108],[0,-.108]],{seg:64,round:.0012})),
    Array.from({length:24},(_,i)=>{const a=i/24*TAU;return at(rbox(.0032,.011,.0032,.001),{p:[x+Math.sin(a)*.023,-.1145,.055+Math.cos(a)*.023],r:[0,a,0]})})),
  ring:torus(.0078,.0011,{seg:64,side:10}).rotateX(PI/2).translate(x,-.076,.055)}};
const g58=coupling(-.03,.01145,.00181),m26=coupling(.03,.013,.002);

await D.write(out("vask"),[
  ["UL kar",shell,inox],["UL front",frontWall,inox],["UL kant",frontRim,inox],["UL kurv",basket,wire],
  ["UL vann",bath,{...water,opacity:.2}],["UL overflate",surface,{color:"#bfe4fa",roughness:.08,opacity:.3}],
  ["UL panel",panel,{color:"#313b42",roughness:.5}],["UL skjerm",screen,{color:"#06131a",roughness:.15}],["UL tall",digits,{color:"#8dffc4",roughness:.4}],
  ["Balje",clear,glass],["Balje vann",clearWater,{...water,opacity:.17}],
  ["G58 gjenge",g58.thread,chrome],["G58 ratt",g58.wheel,black],["G58 oring",g58.ring,black],["M26 gjenge",m26.thread,chrome],["M26 ratt",m26.wheel,black],["M26 oring",m26.ring,black],
  ["Skyllebolle",bowl,white],["Skyllevann",fill(.09,.03,.08,.135,-.117,.055),water],
  ["Klut",towel,cloth],["UV-lampe",lamp,dark],["UV-linse",lens,lampGlow],
  ["Pose",bag,glass],["Pose lås",zip,orange],["Oljesøl",smears,oil]
]);
