// Regulator set: DIN first stage, hoses, pressure gauge and a second stage that pulls apart.
// node scripts/dive-models/pusteventil.mjs
import {THREE,V,join,at,aim,clean,lathe,cyl,torus,ball,rbox,tube,spring,sweep,section,slab,warp,curve,follow,look,write,fillet} from "./lib.mjs";

const TAU=Math.PI*2,PI=Math.PI;
const circle=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n*TAU,i));
/** Lathe along +Z: the outline's second number becomes z. */
const latheZ=(points,options)=>at(lathe(points,options),{r:[PI/2,0,0]});
/** Knurled wheel around +Y. */
function knurled(radius,height,teeth,depth){
  const shape=new THREE.Shape();
  for(let i=0;i<=teeth*8;i++){
    const a=i/(teeth*8)*TAU,r=radius+depth*.5*Math.max(-1,Math.min(1,Math.cos(a*teeth)*1.25));
    shape[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r);
  }
  return at(slab(shape,height,Math.min(.0022,height*.3),{seg:4}),{r:[PI/2,0,0]});
}
const hex=(radius,height)=>{
  const shape=new THREE.Shape();
  for(let i=0;i<=6;i++){const a=i/6*TAU;shape[i?"lineTo":"moveTo"](Math.cos(a)*radius,Math.sin(a)*radius)}
  return at(slab(shape,height,.0012,{seg:2,steps:2}),{r:[PI/2,0,0]});
};

/* ---------- second stage, axis along Z, built around its own origin ---------- */
const S=[.092,-.052,.012];
const s=g=>at(g,{p:S});

// Housing: deep cup open towards the diaphragm, inlet on the diver's right, spigot for the mouthpiece.
const body=join(
  latheZ([[0,-.036],[.022,-.036],[.038,-.030],[.046,-.018],[.047,.001],[.0455,.004],[.0425,.003],[.042,-.016],[.033,-.027],[.018,-.031],[0,-.031]],{seg:72,round:.003}),
  aim(lathe([[0,0],[.0125,0],[.0125,.012],[.0105,.015],[.0105,.022],[0,.022]],{seg:32}),[-1,0,0],[-.041,0,-.010]),
  aim(lathe([[.009,0],[.0135,0],[.0135,.008],[.009,.008],[.009,0]],{seg:32}),[1,0,0],[.042,0,-.008]),
  latheZ([[.0115,-.049],[.015,-.049],[.016,-.046],[.0145,-.044],[.015,-.034],[.0115,-.034],[.0115,-.049]],{seg:40}),
  at(torus(.0468,.0016,{seg:72,side:8}),{p:[0,0,-.006]})
);

// Front cover: a domed ring with curved slots that let the water reach the diaphragm.
const domeAt=r=>{
  const P=[[.0225,.031],[.028,.0322],[.036,.031],[.043,.0265],[.048,.019],[.0498,.011],[.0494,.007]];
  let i=0;while(i<P.length-2&&r>P[i+1][0])i++;
  const t=Math.max(0,Math.min(1,(r-P[i][0])/(P[i+1][0]-P[i][0])));
  return P[i][1]+(P[i+1][1]-P[i][1])*t;
};
const SLOTS=10,SLOT=[.028,.0415],twist=r=>(r-.028)*19;
const onDome=(r,a,lift=0)=>V(Math.cos(a+twist(r))*r,Math.sin(a+twist(r))*r,domeAt(r)+lift);
function dome(){
  const radii=[.0225,.0255,.028,.0314,.0348,.0382,.0415,.0445,.047,.0488,.0497,.0494],COLS=SLOTS*12,position=[],index=[];
  const n=radii.length;
  for(const lift of [0,-.0022])for(let i=0;i<n;i++)for(let j=0;j<COLS;j++){
    const r=radii[i],p=onDome(r,j/COLS*TAU,i>n-3?0:lift);
    if(i>=n-2&&lift){p.x*=.955;p.y*=.955}
    position.push(p.x,p.y,p.z);
  }
  for(const layer of [0,1])for(let i=0;i<n-1;i++)for(let j=0;j<COLS;j++){
    if(radii[i]>=SLOT[0]-1e-6&&radii[i+1]<=SLOT[1]+1e-6&&j%12>=3&&j%12<9)continue;
    const at0=layer*n*COLS+i*COLS,a=at0+j,b=at0+(j+1)%COLS,c=a+COLS,d=b+COLS;
    index.push(a,c,b,b,c,d);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);
  return clean(g);
}
const slotRim=a=>{
  const a0=a+3/12*TAU/SLOTS,a1=a+9/12*TAU/SLOTS,steps=[0,.25,.5,.75,1],mix=(x,y,t)=>x+(y-x)*t;
  return tube([...steps.map(t=>onDome(mix(SLOT[0],SLOT[1],t),a0,-.0008)),onDome(SLOT[1]+.0012,(a0+a1)/2,-.0008),
    ...steps.map(t=>onDome(mix(SLOT[1],SLOT[0],t),a1,-.0008)),onDome(SLOT[0]-.0012,(a0+a1)/2,-.0008)],.0015,{seg:60,side:8,closed:true});
};
const cover=at(join(
  dome(),circle(SLOTS,a=>slotRim(a)),
  at(torus(.0232,.0019,{seg:64,side:10}),{p:[0,0,.031]}),
  at(torus(.0492,.0014,{seg:80,side:8}),{p:[0,0,.0078]})
),{p:[0,0,.004]});
const bezel=at(torus(.048,.0027,{seg:80,side:12}),{p:[0,0,.0065]});
const purge=at(join(
  latheZ([[0,.027],[.0205,.027],[.0215,.031],[.020,.037],[.013,.0407],[0,.0417]],{seg:56,round:.003}),
  [-.007,0,.007].map(y=>tube([[-.0095,y,.040],[0,y,.0423],[.0095,y,.040]],.0013,{seg:16,side:8}))
),{p:[0,0,.005]});
// Diaphragm: corrugated silicone disc with a stiff centre plate.
const diaphragm=at(latheZ([[0,.0062],[.018,.0062],[.020,.0048],[.028,.0046],[.033,.0078],[.037,.0046],[.0435,.0042],[.0445,.0066],[.042,.0068],[.037,.0070],[.033,.0100],[.028,.0070],[.020,.0072],[.017,.0088],[0,.0088]],{seg:72,round:.001}),{p:[0,0,.005]});

// The stiff metal plate the lever rests against.
const plate=at(join(
  latheZ([[0,.0088],[.0158,.0088],[.0165,.0096],[.0158,.0106],[.0125,.0108],[.0112,.0122],[.0092,.0108],[.0048,.0108],[.003,.0126],[0,.0128]],{seg:56,round:.0005}),
  circle(5,a=>at(ball(.0017,12),{p:[Math.cos(a)*.0128,Math.sin(a)*.0128,.0108],s:[1,1,.55]}))
),{p:[0,0,.005]});
// Valve train along X, tucked behind the diaphragm.
const lever=join(
  [-.0068,.0068].map(y=>tube([[-.022,y,-.008],[-.016,y,-.001],[-.004,y*1.1,.0015],[.012,y*.9,.002],[.019,y*.4,.0018]],.0019,{seg:28,side:10})),
  at(rbox(.0105,.0125,.0035,.0015),{p:[.0205,0,.0018]}),
  at(cyl(.0028,.022,{seg:14}),{p:[-.022,0,-.008]}),
  [-1,1].map(k=>at(torus(.0034,.0013,{seg:20,side:8}),{p:[-.022,k*.0098,-.008],r:[PI/2,0,0]}))
);
const seat=join(
  aim(lathe([[.0025,0],[.0072,0],[.0072,.006],[.0055,.0075],[.0055,.022],[.0082,.023],[.0082,.028],[.0045,.030],[.0025,.030],[.0025,0]],{seg:32,round:.0009}),[1,0,0],[-.043,0,-.010]),
  at(hex(.0088,.006),{p:[-.0245,0,-.010],r:[0,0,PI/2]})
);
const coil=aim(spring(.0072,.00125,.023,6,{side:10}),[1,0,0],[.02,0,-.010]);
const piston=join(
  aim(lathe([[0,0],[.0032,0],[.0034,.002],[.008,.0065],[.0084,.009],[.0084,.0105],[0,.0105]],{seg:32,round:.0006}),[1,0,0],[-.002,0,-.010]),
  aim(cyl(.0022,.041,{seg:14}),[1,0,0],[.0185,0,-.010]),
  aim(cyl(.0052,.004,{seg:24}),[1,0,0],[.0345,0,-.010]),
  [.006,.0075].map(x=>at(torus(.0082,.0007,{seg:32,side:6}),{p:[x,0,-.010],r:[0,PI/2,0]}))
);
const knob=join(
  aim(knurled(.0145,.013,14,.0022),[1,0,0],[.0565,0,-.008]),
  aim(cyl(.0065,.028,{seg:24}),[1,0,0],[.038,0,-.009]),
  aim(lathe([[0,0],[.0095,0],[.008,.0035],[0,.0042]],{seg:32}),[1,0,0],[.0625,0,-.008])
);
// Exhaust valve: thin mushroom flap under the housing.
const exhaust=join(
  at(lathe([[0,0],[.0155,0],[.0165,.0014],[.012,.0026],[.004,.003],[0,.003]],{seg:40,round:.0008}),{p:[0,-.0455,-.015]}),
  at(cyl(.0022,.009,{seg:12}),{p:[0,-.0405,-.015]}),
  at(torus(.0158,.0013,{seg:48,side:8}),{p:[0,-.0428,-.015],r:[PI/2,0,0]}),
  [0,1,2].map(i=>at(rbox(.030,.0014,.002,.0006),{p:[0,-.0425,-.015],r:[0,i*PI/3,0]}))
);
// Bubble deflector: a wide duct under the housing, opening out to both sides.
const deflectorPath=curve([[-.056,-.029,-.014],[-.036,-.043,-.014],[0,-.050,-.015],[.036,-.043,-.014],[.056,-.029,-.014]]);
const oval=(w,h)=>Array.from({length:28},(_,i)=>{const a=i/28*TAU,c=Math.cos(a),n=Math.sin(a);
  return [Math.sign(c)*Math.abs(c)**.7*w/2,Math.sign(n)*Math.abs(n)**.7*h/2]});
const deflector=join(
  sweep(deflectorPath,t=>{const k=Math.abs(t-.5)*2;return oval(.030+.004*k,.014+.001*k)},()=>V(0,0,1),{seg:56}),
  [0,1].map(t=>{
    const p=deflectorPath.getPointAt(t),dir=deflectorPath.getTangentAt(t);
    dir.multiplyScalar(t?1:-1);
    const rim=oval(.034,.017).map(([a,b])=>p.clone().add(V(0,0,1).multiplyScalar(a)).add(V().crossVectors(dir,V(0,0,1)).normalize().multiplyScalar(b)).addScaledVector(dir,.001));
    return [tube(rim,.0022,{seg:48,side:8,closed:true}),tube([rim[0].clone(),rim[14].clone()],.0016,{seg:4,side:8})];
  })
);
// Mouthpiece: collar, curved lip shield and two bite blocks.
const lips=new THREE.Shape();lips.absellipse(0,0,.031,.019,0,TAU);
const gap=new THREE.Path();gap.absellipse(0,0,.0125,.0075,0,TAU,true);lips.holes.push(gap);
const mouth=join(
  at(sweep(curve([[0,0,-.044],[0,0,-.052],[0,0,-.060]]),t=>{
    const w=.031-.004*t,h=.030-.011*t,loop=[];
    for(let i=0;i<32;i++){const a=i/32*TAU;loop.push([Math.cos(a)*w/2,Math.sin(a)*h/2])}
    return loop;
  },()=>V(1,0,0),{seg:8}),{}),
  warp(at(slab(lips,.0042,.0018,{seg:32}),{p:[0,0,-.061]}),p=>{p.z+=p.x*p.x*7}),
  // Two bite pads, each with a stop at the end to hold between the teeth.
  [-1,1].map(x=>[
    tube([[x*.0105,0,-.061],[x*.0125,0,-.069],[x*.0155,0,-.077]],.0028,{seg:16,side:10}),
    at(rbox(.0105,.0042,.015,.0018),{p:[x*.0145,0,-.072],r:[0,-x*.3,0]}),
    at(rbox(.0085,.0115,.0055,.0024),{p:[x*.0168,0,-.0785],r:[0,-x*.3,0]})
  ]),
  at(torus(.0155,.0019,{seg:40,side:8}),{p:[0,0,-.047],s:[1,.93,1]})
);

/* ---------- first stage, axis along Y ---------- */
const F=[-.085,.062,-.012];
const f=g=>at(g,{p:F});
const stage=join(
  lathe([[0,-.040],[.020,-.040],[.023,-.036],[.023,-.022],[.0185,-.020],[.0185,-.016],[.029,-.013],[.0305,-.006],[.0305,.018],[.026,.025],[.017,.027],[.017,.033],[0,.033]],{seg:64,round:.0028}),
  at(torus(.0232,.0017,{seg:56,side:8}),{p:[0,-.029,0],r:[PI/2,0,0]}),
  at(hex(.019,.006),{p:[0,-.043,0]})
);
const din=join(
  at(knurled(.0275,.017,11,.0048),{p:[0,.044,0]}),
  lathe([[0,.031],[.0145,.031],[.0145,.056],[.0128,.058],[0,.058]],{seg:40}),
  [0,1,2,3,4,5].map(i=>at(torus(.0128,.0012,{seg:40,side:6}),{p:[0,.0595+i*.0028,0],r:[PI/2,0,0]})),
  lathe([[0,.056],[.0122,.056],[.0122,.076],[.009,.0785],[.0045,.0785],[0,.075]],{seg:40,round:.001})
);
const cap=join(
  at(lathe([[0,0],[.0175,0],[.018,.003],[.016,.005],[.0165,.019],[.013,.022],[0,.022]],{seg:40,round:.002}),{p:[-.052,.031,.004],r:[0,0,.28]}),
  tube([[-.0145,.033,0],[-.032,.022,.008],[-.047,.022,.008],[-.0535,.033,.004]],.0022,{seg:40,side:8}),
  at(torus(.0158,.0022,{seg:40,side:8}),{p:[0,.033,0],r:[PI/2,0,0]})
);
/** A port boss on the side of the body: hex head pointing outwards at angle a. */
const port=(a,y,radius,length)=>{
  const dir=[Math.cos(a),0,Math.sin(a)];
  return join(
    aim(hex(radius,.006),dir,[dir[0]*.0318,y,dir[2]*.0318]),
    aim(cyl(radius*.55,length,{seg:20}),dir,[dir[0]*(.033+length/2),y,dir[2]*(.033+length/2)])
  );
};
// Low pressure ports: one carries the hose, the others are plugged.
const lowPorts=join(
  port(0,-.001,.0095,.014),
  [PI*.42,PI*.72,-PI*.42].map(a=>port(a,.004,.0078,.002)),
  aim(lathe([[0,0],[.0085,0],[.0085,.018],[.0068,.021],[0,.021]],{seg:24}),[1,0,0],[.042,-.001,0])
);
const highPorts=join(
  port(PI*1.13,.008,.0095,.010),port(PI*.95,-.008,.007,.002),
  aim(lathe([[0,0],[.0085,0],[.0085,.016],[.0068,.019],[0,.019]],{seg:24}),[Math.cos(PI*1.13),-.0,Math.sin(PI*1.13)],[Math.cos(PI*1.13)*.040,.008,Math.sin(PI*1.13)*.040])
);

/* ---------- hoses and gauge ---------- */
const inlet=[S[0]-.063,S[1],S[2]-.010];
const lpStart=[F[0]+.058,F[1]-.001,F[2]];
const hosePoints=[lpStart,[F[0]+.085,F[1]-.004,F[2]],[.030,.050,-.004],[.034,.000,.004],[.006,-.046,.004],[inlet[0]-.012,inlet[1]-.001,inlet[2]],inlet];
const hose=tube(hosePoints,.0062,{seg:140,side:16});
const hoseNut=join(
  aim(lathe([[0,0],[.0082,0],[.0082,.014],[.0072,.015],[0,.015]],{seg:24}),[1,0,0],[inlet[0]-.012,inlet[1],inlet[2]]),
  aim(hex(.0112,.0085),[1,0,0],[inlet[0]+.0015,inlet[1],inlet[2]])
);
/** A crimped metal sleeve on a hose, share u along it. */
function ferrule(points,radius,from,flip){
  const path=curve(points),u=flip?1-from/path.getLength():from/path.getLength();
  const dir=path.getTangentAt(u).multiplyScalar(flip?-1:1),h=radius+.0022;
  return aim(lathe([[0,-.012],[radius+.001,-.012],[h,-.0095],[h,-.005],[h-.0011,-.0038],[h,-.0026],[h,.0014],[h-.0011,.0026],[h,.0038],[h,.0085],[radius+.0003,.012],[0,.012]],{seg:24,round:.0005}),dir.toArray(),path.getPointAt(u).toArray());
}
const G=[-.092,-.098,.006];
const g=x=>at(x,{p:G});
const hpDir=[Math.cos(PI*1.13),0,Math.sin(PI*1.13)];
const hpStart=[F[0]+hpDir[0]*.056,F[1]+.008,F[2]+hpDir[2]*.056];
const hpPoints=[hpStart,[F[0]+hpDir[0]*.074,F[1]+.006,F[2]+hpDir[2]*.074],[-.182,.026,-.022],[-.160,-.030,-.008],[-.108,-.030,.004],[G[0],G[1]+.052,G[2]],[G[0],G[1]+.036,G[2]]];
const hpHose=tube(hpPoints,.0058,{seg:140,side:16});
const lpSleeves=join(ferrule(hosePoints,.0062,.022,false),ferrule(hosePoints,.0062,.026,true));
const hpSleeves=join(ferrule(hpPoints,.0058,.022,false),ferrule(hpPoints,.0058,.016,true));
const gaugeBody=join(
  latheZ([[0,-.016],[.026,-.016],[.031,-.011],[.031,.008],[.0325,.009],[.0325,.013],[.0285,.014],[.028,.010],[0,.010]],{seg:64,round:.0015}),
  lathe([[0,.028],[.0085,.028],[.0085,.050],[.0068,.053],[0,.053]],{seg:24})
);
const boot=join(
  latheZ([[0,-.020],[.028,-.020],[.0355,-.013],[.036,.007],[.0338,.0095],[.0315,.007],[.031,-.012],[.026,-.0165],[0,-.0165]],{seg:64,round:.0025}),
  lathe([[0,.027],[.014,.027],[.0125,.034],[.0095,.042],[0,.042]],{seg:32,round:.003})
);
const dial=latheZ([[0,.0096],[.0282,.0096],[.0282,.0106],[0,.0106]],{seg:64,round:.0003});
const angle=t=>PI*1.25-t*PI*1.5;
const marks=join(
  Array.from({length:31},(_,i)=>{
    const a=angle(i/30),big=i%5===0,r=big?.0215:.023;
    return at(rbox(big?.0058:.0032,big?.0012:.0007,.0006,.0002,1),{p:[Math.cos(a)*r,Math.sin(a)*r,.0109],r:[0,0,a]});
  }),
  tube([[-.0042*Math.cos(angle(.57)),-.0042*Math.sin(angle(.57)),.0117],[.020*Math.cos(angle(.57)),.020*Math.sin(angle(.57)),.0117]],.0009,{seg:4,side:8}),
  at(cyl(.0032,.0022,{seg:20}),{p:[0,0,.0117],r:[PI/2,0,0]})
);
// Scale numbers from strokes, as on a seven segment display.
const SEG={a:[0,1,1,1],b:[1,1,1,.5],c:[1,.5,1,0],d:[0,0,1,0],e:[0,.5,0,0],f:[0,1,0,.5],g:[0,.5,1,.5]};
const DIGIT={0:"abcdef",1:"bc",2:"abged",3:"abgcd"};
const numeral=(text,x,y,w=.0024,h=.0042)=>[...text].map((c,i)=>{
  const left=x-(text.length*(w+.0013)-.0013)/2+i*(w+.0013);
  return [...DIGIT[c]].map(k=>{const [x0,y0,x1,y1]=SEG[k];return tube([[left+x0*w,y-h/2+y0*h,.0111],[left+x1*w,y-h/2+y1*h,.0111]],.00045,{seg:2,side:6})});
});
const numbers=join(["0","100","200","300"].map((text,i)=>{const a=angle(i/3*.98);return numeral(text,Math.cos(a)*.0136,Math.sin(a)*.0136)}));
const reserve=at(clean(new THREE.RingGeometry(.0183,.0262,24,1,angle(5/30),angle(0)-angle(5/30))),{p:[0,0,.01075]});
const lens=latheZ([[0,.0145],[.015,.0141],[.0245,.013],[.0285,.0118]],{seg:64,round:.002});

const oring=at(torus(.0088,.0019,{seg:40,side:10}),{p:[0,.0788,0],r:[PI/2,0,0]});

/** Invisible points that move the middle of a part, so it comes further out when the viewer pulls the model apart. */
function nudge(geometry,[x,y,z]){
  const g=clean(geometry);g.computeBoundingBox();
  const {min,max}=g.boundingBox,d=[x,y,z],corner=d.map((v,i)=>{const lo=min.toArray()[i],hi=max.toArray()[i];return v>0?hi+2*v:v<0?lo+2*v:(lo+hi)/2});
  return anchor(g,corner);
}
function anchor(geometry,...points){
  return join(geometry,points.map(p=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute([...p,...p,...p],3));g.setIndex([0,1,2]);
    return g;
  }));
}
// The housing reaches as far back as the purge button reaches forward, so the turning point stays put.
const housing=(()=>{const g=s(body);g.computeBoundingBox();const c=g.boundingBox.getCenter(V());return anchor(g,[c.x,c.y,c.z-.15],[c.x,c.y,c.z+.15])})();
const front=nudge(s(diaphragm),[0,0,.03]),lpHose=hose,hp=hpHose;

// The order decides the small spread the viewer adds when it pulls the parts apart.
const parts=[
  ["Hus",housing,look.shell],
  ["Frontdeksel",nudge(s(cover),[0,0,.045]),look.plastic],
  ["Mellomtrykksslange",lpHose,look.rubber],
  ["Luftedusj",nudge(s(purge),[0,0,.055]),look.accent],
  ["Membran",front,{color:"#4f8296",roughness:.7,opacity:.72}],
  ["Bobleavleder",s(deflector),look.plastic],
  ["Hevarm",nudge(s(lever),[0,.055,.022]),look.metal],
  ["Slangekobling",hoseNut,look.metal],
  ["Ventilfjær",nudge(s(coil),[0,.11,0]),{color:"#dfe6ea",metalness:.6,roughness:.35}],
  ["Munnstykke",s(mouth),{color:"#4a616d",roughness:.8}],
  ["Justeringsskrue",nudge(s(knob),[.012,0,0]),look.dark],
  ["Ventilsete",nudge(s(seat),[-.022,.11,-.034]),look.brass],
  ["Frontring",nudge(s(bezel),[0,0,.038]),look.metal],
  ["Utåndingsventil",nudge(s(exhaust),[0,-.02,0]),{color:"#7ba0af",roughness:.7}],
  ["Førstetrinn",f(stage),look.metal],
  ["DIN-kobling",f(din),look.dark],
  ["Støvhette",f(cap),{color:"#2c3942",roughness:.7}],
  ["Lavtrykksport",f(lowPorts),look.brass],
  ["Høytrykksport",f(highPorts),look.dark],
  ["Manometerslange",hp,look.rubber],
  ["Manometer",g(gaugeBody),look.metal],
  ["Gummibeskytter",g(boot),{color:"#2b3a44",roughness:.85}],
  ["Urskive",g(dial),look.white],
  ["Manometerglass",g(lens),{...look.glass,opacity:.18}]
];
const sleeve={color:"#c3ccd2",metalness:.6,roughness:.35};
parts.push(["O-ring",nudge(f(oring),[0,-.014,0]),{color:"#141a1f",roughness:.6}]);
parts.push(["Stempel",nudge(s(piston),[.022,.11,.034]),look.dark]);
// The viewer's extra spread depends on the place in the list, five apart moving alike: keep each companion with its host.
const waiting=[
  ["Urskive",["Viser",follow(g(marks),g(dial)),{color:"#141a1f",roughness:.6}]],
  ["Urskive",["Reservefelt",follow(g(reserve),g(dial)),{color:"#e0553d",roughness:.6}]],
  ["Urskive",["Skalatall",follow(g(numbers),g(dial)),{color:"#141a1f",roughness:.6}]],
  ["Membran",["Membranplate",nudge(s(plate),[0,0,.03]),look.metal]],
  ["Mellomtrykksslange",["Slangehylser",follow(lpSleeves,lpHose),sleeve]],
  ["Manometerslange",["Høytrykkshylser",follow(hpSleeves,hp),sleeve]]
];
const order=[];
while(parts.length||waiting.length){
  const i=waiting.findIndex(([host])=>{const h=order.findIndex(part=>part[0]===host);return h>=0&&(h%5===order.length%5||!parts.length)});
  order.push(i>=0?waiting.splice(i,1)[0][1]:parts.length?parts.shift():waiting.shift()[1]);
}
await write(new URL("../../assets/models/dykking-pusteventil.glb",import.meta.url).pathname,order);
