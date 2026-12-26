// Regulator set: DIN first stage, hoses, pressure gauge and a second stage that pulls apart.
// node scripts/dive-models/pusteventil.mjs
import {THREE,V,join,at,aim,clean,lathe,cyl,torus,ball,rbox,tube,spring,sweep,section,slab,warp,curve,look,write,fillet} from "./lib.mjs";

const TAU=Math.PI*2,PI=Math.PI;
const circle=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n*TAU,i));
/** Lathe along +Z: the outline's second number becomes z. */
const latheZ=(points,options)=>at(lathe(points,options),{r:[PI/2,0,0]});
/** Knurled wheel around +Y. */
function knurled(radius,height,teeth,depth){
  const shape=new THREE.Shape();
  for(let i=0;i<=teeth*8;i++){
    const a=i/(teeth*8)*TAU,r=radius+depth*(Math.cos(a*teeth)*.5);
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

// Front cover: ring shaped dome with radial vanes around the purge button.
const cover=at(join(
  latheZ([[.0225,.027],[.027,.031],[.038,.029],[.047,.021],[.0495,.012],[.049,.007],[.045,.007],[.044,.014],[.036,.023],[.0225,.027]],{seg:80,round:.002}),
  circle(10,a=>tube([[Math.cos(a)*.027,Math.sin(a)*.027,.0312],[Math.cos(a+.14)*.035,Math.sin(a+.14)*.035,.0296],[Math.cos(a+.24)*.0435,Math.sin(a+.24)*.0435,.0244]],.0017,{seg:12,side:8})),
  at(torus(.0232,.0016,{seg:56,side:10}),{p:[0,0,.031]})
),{p:[0,0,.004]});
const bezel=at(torus(.048,.0027,{seg:80,side:12}),{p:[0,0,.0065]});
const purge=at(join(
  latheZ([[0,.027],[.0205,.027],[.0215,.031],[.020,.037],[.013,.0407],[0,.0417]],{seg:56,round:.003}),
  [-.007,0,.007].map(y=>tube([[-.0095,y,.040],[0,y,.0423],[.0095,y,.040]],.0013,{seg:16,side:8}))
),{p:[0,0,.005]});
// Diaphragm: corrugated silicone disc with a stiff centre plate.
const diaphragm=at(latheZ([[0,.0062],[.018,.0062],[.020,.0048],[.028,.0046],[.033,.0078],[.037,.0046],[.0435,.0042],[.0445,.0066],[.042,.0068],[.037,.0070],[.033,.0100],[.028,.0070],[.020,.0072],[.017,.0088],[0,.0088]],{seg:72,round:.001}),{p:[0,0,.005]});

// Valve train along X, tucked behind the diaphragm.
const lever=join(
  [-.0065,.0065].map(y=>tube([[-.022,y,-.008],[-.016,y,-.001],[-.004,y*1.1,.0015],[.012,y*.9,.002],[.019,y*.35,.0018]],.0015,{seg:28,side:8})),
  at(ball(.0038),{p:[.020,0,.0018],s:[1,1.5,.7]}),
  at(cyl(.0022,.018,{seg:12}),{p:[-.022,0,-.008]})
);
const seat=join(
  aim(lathe([[.0025,0],[.0072,0],[.0072,.006],[.0055,.0075],[.0055,.022],[.0082,.023],[.0082,.028],[.0045,.030],[.0025,.030],[.0025,0]],{seg:32,round:.0009}),[1,0,0],[-.043,0,-.010]),
  at(hex(.0088,.006),{p:[-.0245,0,-.010],r:[0,0,PI/2]})
);
const poppet=join(
  aim(spring(.0058,.0011,.022,6),[1,0,0],[.019,0,-.010]),
  aim(lathe([[0,0],[.003,0],[.0068,.004],[.0068,.007],[0,.007]],{seg:24}),[1,0,0],[-.001,0,-.010]),
  aim(cyl(.0019,.038,{seg:12}),[1,0,0],[.017,0,-.010])
);
const knob=join(
  aim(knurled(.0145,.013,14,.0022),[1,0,0],[.0565,0,-.008]),
  aim(cyl(.0065,.028,{seg:24}),[1,0,0],[.038,0,-.009]),
  aim(lathe([[0,0],[.0095,0],[.008,.0035],[0,.0042]],{seg:32}),[1,0,0],[.0625,0,-.008])
);
// Exhaust valve: thin mushroom flap under the housing.
const exhaust=join(
  at(lathe([[0,0],[.0155,0],[.0165,.0014],[.012,.0026],[.004,.003],[0,.003]],{seg:40,round:.0008}),{p:[0,-.0455,-.015]}),
  at(cyl(.0022,.009,{seg:12}),{p:[0,-.0405,-.015]})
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
  [-1,1].map(x=>[
    tube([[x*.0115,0,-.061],[x*.0135,0,-.070],[x*.0165,0,-.077]],.0033,{seg:16,side:10}),
    at(rbox(.0085,.0095,.0075,.0028),{p:[x*.0168,0,-.0775],r:[0,x*.35,0]})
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
const hose=tube([lpStart,[F[0]+.085,F[1]-.004,F[2]],[.030,.050,-.004],[.034,.000,.004],[.006,-.046,.004],[inlet[0]-.012,inlet[1]-.001,inlet[2]],inlet],.0062,{seg:120,side:16});
const hoseNut=join(
  aim(lathe([[0,0],[.0082,0],[.0082,.014],[.0072,.015],[0,.015]],{seg:24}),[1,0,0],[inlet[0]-.012,inlet[1],inlet[2]]),
  aim(hex(.0112,.0085),[1,0,0],[inlet[0]+.0015,inlet[1],inlet[2]])
);
const G=[-.092,-.098,.006];
const g=x=>at(x,{p:G});
const hpDir=[Math.cos(PI*1.13),0,Math.sin(PI*1.13)];
const hpStart=[F[0]+hpDir[0]*.056,F[1]+.008,F[2]+hpDir[2]*.056];
const hpHose=tube([hpStart,[F[0]+hpDir[0]*.074,F[1]+.006,F[2]+hpDir[2]*.074],[-.182,.026,-.022],[-.160,-.030,-.008],[-.108,-.030,.004],[G[0],G[1]+.052,G[2]],[G[0],G[1]+.036,G[2]]],.0058,{seg:120,side:16});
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
  tube([[-.0042*Math.cos(angle(.68)),-.0042*Math.sin(angle(.68)),.0117],[.020*Math.cos(angle(.68)),.020*Math.sin(angle(.68)),.0117]],.0009,{seg:4,side:8}),
  at(cyl(.0032,.0022,{seg:20}),{p:[0,0,.0117],r:[PI/2,0,0]})
);
const reserve=at(clean(new THREE.RingGeometry(.0183,.0262,24,1,angle(5/30),angle(0)-angle(5/30))),{p:[0,0,.01075]});
const lens=latheZ([[0,.0145],[.015,.0141],[.0245,.013],[.0285,.0118]],{seg:64,round:.002});

// The order decides the small spread the viewer adds when it pulls the parts apart.
await write(new URL("../../assets/models/dykking-pusteventil.glb",import.meta.url).pathname,[
  ["Hus",s(body),look.shell],
  ["Frontdeksel",s(cover),look.plastic],
  ["Mellomtrykksslange",hose,look.rubber],
  ["Luftedusj",s(purge),look.accent],
  ["Membran",s(diaphragm),{color:"#4f8296",roughness:.7,opacity:.6}],
  ["Bobleavleder",s(deflector),look.plastic],
  ["Hevarm",s(lever),look.metal],
  ["Slangekobling",hoseNut,look.metal],
  ["Ventilfjær",s(poppet),look.metal],
  ["Munnstykke",s(mouth),{color:"#4a616d",roughness:.8}],
  ["Justeringsskrue",s(knob),look.dark],
  ["Ventilsete",s(seat),look.brass],
  ["Frontring",s(bezel),look.metal],
  ["Utåndingsventil",s(exhaust),{color:"#7ba0af",roughness:.7}],
  ["Førstetrinn",f(stage),look.metal],
  ["DIN-kobling",f(din),look.dark],
  ["Støvhette",f(cap),{color:"#2c3942",roughness:.7}],
  ["Lavtrykksport",f(lowPorts),look.brass],
  ["Høytrykksport",f(highPorts),look.dark],
  ["Manometerslange",hpHose,look.rubber],
  ["Manometer",g(gaugeBody),look.metal],
  ["Gummibeskytter",g(boot),{color:"#2b3a44",roughness:.85}],
  ["Urskive",g(dial),look.white],
  ["Viser",g(marks),{color:"#141a1f",roughness:.6}],
  ["Reservefelt",g(reserve),{color:"#e0553d",roughness:.6}],
  ["Manometerglass",g(lens),{...look.glass,opacity:.18}]
]);
