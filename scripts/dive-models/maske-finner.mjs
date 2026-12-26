// A twin-lens mask next to a pair of open-heel fins with spring straps. The diver looks towards +Z.
// node scripts/dive-models/maske-finner.mjs
import {THREE,V,join,at,aim,clean,lathe,cyl,torus,ball,rbox,tube,sweep,section,slab,warp,curve,follow,look,write,arrange} from "./lib.mjs";

const TAU=Math.PI*2,PI=Math.PI;
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
function grid(rows,cols,point,wrap=true){
  const position=[],index=[],n=wrap?cols:cols+1;
  for(let i=0;i<=rows;i++)for(let j=0;j<n;j++){const p=point(i/rows,j/cols);position.push(p.x,p.y,p.z)}
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;
    index.push(a,b,c,b,d,c);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);
  return clean(g);
}

/* ---------- mask, built around its own origin ---------- */
const wrap=x=>-x*x*4.2;
const lens=side=>new THREE.CatmullRomCurve3([[.009,.026],[.034,.033],[.064,.031],[.075,.016],[.072,-.010],[.057,-.029],[.036,-.031],[.023,-.020],[.013,-.002],[.008,.012]]
  .map(([x,y])=>V(side*x,y,wrap(x))),true,"centripetal");
const frame=join(
  [-1,1].map(s=>sweep(lens(s),section(.014,.0115,.0045),()=>V(0,0,1),{seg:96,closed:true})),
  tube([[-.012,.022,.000],[0,.025,.002],[.012,.022,.000]],.0062,{seg:16,side:12}),
  // Side arms that carry the buckles.
  [-1,1].map(s=>sweep(curve([[s*.073,.006,wrap(.073)-.002],[s*.083,.004,-.034],[s*.087,.002,-.040]]),section(.022,.0065),()=>V(0,1,0),{seg:12}))
);
const glass=join([-1,1].map(s=>{
  const points=lens(s).getSpacedPoints(64).slice(0,64),shape=new THREE.Shape(points.map(p=>new THREE.Vector2(p.x,p.y)));
  // A fan of rings, so the pane can follow the curve of the frame.
  const c=points.reduce((sum,p)=>sum.add(p),V()).divideScalar(64);
  return grid(6,64,(u,v)=>{
    const p=points[Math.round(v*64)%64],q=V(mix(c.x,p.x,u*.95+.001),mix(c.y,p.y,u*.95+.001),0);
    q.z=wrap(q.x)+.0012*(1-u*u);return q;
  });
}));
const outline=new THREE.CatmullRomCurve3([[0,.036],[.030,.042],[.064,.040],[.081,.022],[.079,-.012],[.063,-.036],[.038,-.043],[.020,-.052],[0,-.056],[-.020,-.052],[-.038,-.043],[-.063,-.036],[-.079,-.012],[-.081,.022],[-.064,.040],[-.030,.042]]
  .map(([x,y])=>V(x,y,0)),true,"centripetal").getSpacedPoints(96);
/** Soft seal from behind the frame to the face. u = 0 at the frame, 1 at the face. */
const seal=(u,v)=>{
  const p=outline[Math.round(v*96)%96],roll=Math.sin(PI*Math.min(1,u*1.25))*.05;
  const grow=mix(.965,.99,u)+roll;
  const front=wrap(p.x)-.004,back=-.052-p.x*p.x*3.4+.006*Math.cos(p.y*60);
  return V(p.x*grow,p.y*grow,mix(front,back,u));
};
// Nose pocket: a soft wedge that stands out under the bridge.
const nose=warp(ball(1,40),p=>{
  const y=p.y,taper=mix(1,.34,smooth(-.3,1,y));
  p.set(p.x*.024*taper,-.028+y*.033,-.022+p.z*(p.z>0?.040*mix(1,.35,smooth(-.45,1,y)):.018));
});
const skirt=join(
  grid(20,96,seal),
  tube(Array.from({length:64},(_,i)=>seal(.04,i/64)),.0028,{seg:128,side:8,closed:true}),
  nose
);
/** The inner lip of the double seal, folding in from the edge. */
const lip=(u,v)=>{const p=seal(1,v);return V(p.x*mix(1,.84,u),p.y*mix(1,.82,u),p.z+.008*Math.sin(u*PI*.75))};
const skirtEdge=join(
  grid(8,96,lip),
  tube(Array.from({length:64},(_,i)=>lip(1,i/64)),.0017,{seg:128,side:8,closed:true}),
  tube(Array.from({length:64},(_,i)=>seal(1,i/64)),.0041,{seg:128,side:10,closed:true})
);
const screws=join([-1,1].map(s=>[
  [.079,.004],[0,.024]
].map(([x,y],i)=>i?(s>0?at(ball(.0026,10),{p:[0,.0245,.0075],s:[1.4,1,.6]}):[]):at(ball(.0038,12),{p:[s*.079,y,wrap(.079)+.0048],s:[1,1,.55]}))));
const strapPath=curve([[-.093,.002,-.046],[-.096,.004,-.095],[-.078,.008,-.150],[-.040,.010,-.180],[0,.010,-.188],[.040,.010,-.180],[.078,.008,-.150],[.096,.004,-.095],[.093,.002,-.046]]);
const strap=join(
  sweep(strapPath,t=>section(.016+.026*smooth(.22,.5,t)*smooth(.22,.5,1-t),.0042),()=>V(0,1,0),{seg:96}),
  [-.007,.007].map(dy=>sweep(curve(strapPath.getSpacedPoints(20).slice(6,15).map(p=>p.clone().add(V(p.x*.03,dy,(p.z+.09)*.03)))),section(.0022,.0022),()=>V(0,1,0),{seg:48}))
);
const buckles=join([-1,1].map(s=>[
  at(rbox(.011,.031,.022,.004),{p:[s*.092,.002,-.044],r:[0,-s*.22,0]}),
  at(rbox(.007,.017,.011,.003),{p:[s*.0985,.002,-.043],r:[0,-s*.22,0]})
]));
const M={s:[1.5,1.5,1.5],p:[.235,.285,.090],r:[.05,-.42,0]};
const mask=g=>at(g,M);

/* ---------- fins, standing with the blade up ---------- */
const fins=[{x:-.215,turn:.085,yaw:.20},{x:.000,turn:-.035,yaw:-.12}];
const pair=shape=>join(fins.map(f=>at(shape,{p:[f.x,0,0],r:[0,f.yaw,f.turn]})));
/** Half width and bend of the blade from the foot (t = 0) to the tip (t = 1). */
const Y0=.19,Y1=.62;
const halfWidth=t=>mix(.060,.108,smooth(0,.95,t));
const bend=y=>-.55*Math.max(0,y-.22)**2;
const bladePoint=(t,x,lift=0)=>{
  // The tip is swallow tailed: shorter in the middle than at the corners.
  const k=x/halfWidth(1),y=mix(Y0,Y1-.035*(1-k*k),t),across=x/halfWidth(t);
  // Two channels along the blade lead the water straight back.
  const channel=-.011*Math.exp(-(((Math.abs(across)-.5)/.2)**2))*smooth(.2,.45,t)*(1-.6*smooth(.75,1,t));
  return V(x,y,bend(y)+channel+lift);
};
function sheet(rows,cols,point,thick,open=()=>false){
  const face=side=>{
    const g=grid(rows,cols,(u,v)=>point(u,v*2-1,side?thick/2:-thick/2),false),index=g.index.array,kept=[];
    for(let i=0;i<index.length;i+=6){
      const cell=i/6,row=Math.floor(cell/cols),col=cell%cols;
      if(!open((row+.5)/rows,(col+.5)/cols*2-1))kept.push(...index.slice(i,i+6));
    }
    g.setIndex(kept);return g;
  };
  return join(
    face(0),face(1),
    [-1,1].map(e=>grid(rows,4,(u,v)=>point(u,e,(v-.5)*thick),false)),
    [0,1].map(e=>grid(cols,4,(u,v)=>point(e,u*2-1,(v-.5)*thick),false))
  );
}
const VENTS=[-.5,0,.5],V0=13/48,V1=19/48,VW=5/32;
const vent=(t,k)=>t>V0&&t<V1&&VENTS.some(c=>Math.abs(k-c)<VW);
const rimOf=c=>{
  const at_=(t,k)=>bladePoint(t,k*halfWidth(t));
  return tube([[V0,-.6],[V0,.6],[V0+.02,1],[(V0+V1)/2,1],[V1-.02,1],[V1,.6],[V1,-.6],[V1-.02,-1],[(V0+V1)/2,-1],[V0+.02,-1]].map(([t,k])=>at_(t,c+k*VW)),.0038,{seg:64,side:10,closed:true});
};
const blade=join(
  sheet(48,32,(t,k,z)=>bladePoint(t,k*halfWidth(t),z),.0075,vent),
  VENTS.map(rimOf),
  tube(Array.from({length:21},(_,i)=>bladePoint(1,(i/10-1)*halfWidth(1))),.0052,{seg:48,side:10})
);
/* a soft bead outside each side rail */
const beads=join([-1,1].map(s=>tube(Array.from({length:16},(_,i)=>bladePoint(i/15,s*(halfWidth(i/15)+.0095))),.0042,{seg:64,side:8})));
const rails=join(
  [-1,1].map(s=>tube(Array.from({length:16},(_,i)=>bladePoint(i/15,s*halfWidth(i/15))),.0095,{seg:64,side:14})),
  [-1,1].map(s=>tube(Array.from({length:12},(_,i)=>bladePoint(.22+i/11*.68,s*(.016+.020*i/11),.0042)),.0036,{seg:40,side:10}))
);
/* foot pocket: an open sleeve from the instep, closed over the toes */
const P0=.105,P1=.285;
const pocketRing=(u,angle,inner=0)=>{
  const c=Math.cos(angle),s=Math.sin(angle),top=Math.max(0,s);
  // The instep edge is cut away in a deep curve, and the toe end is rounded off.
  const start=P0+.062*top*top,y=mix(start,P1,u),round=Math.sqrt(Math.max(0,1-smooth(.62,1,u)**2*.93));
  const w=mix(.056,.068,smooth(0,.6,u))*mix(.12,1,round)-inner,h=mix(.050,.030,smooth(0,.85,u))*mix(.2,1,round)-inner;
  return V(Math.sign(c)*Math.abs(c)**.72*w,y,bend(y)+(s>0?Math.abs(s)**.75*h:Math.sign(s)*Math.abs(s)**.6*.012));
};
const pocket=join(
  grid(40,48,(u,v)=>pocketRing(u,v*TAU)),
  grid(24,48,(u,v)=>pocketRing(u*.75,-v*TAU,.008)),
  tube(Array.from({length:48},(_,i)=>pocketRing(0,i/48*TAU,.003)),.0068,{seg:120,side:12,closed:true}),
  at(ball(.014),{p:[0,P1-.002,bend(P1)],s:[1.6,.45,.7]}),
  // Raised ribs over the instep.
  [-1,0,1].map(k=>tube([.30,.45,.62,.76].map(u=>pocketRing(u,PI/2+k*(.50-.10*u),-.0012)),.0034,{seg:32,side:8})),
  // The sole reaches back under the heel.
  [-1,1].map(s=>tube([[s*.050,.095,-.006],[s*.060,.19,.000],[s*.057,.26,.000]],.009,{seg:32,side:10}))
);
/* spring strap round the heel */
const heel=curve([[-.056,.150,-.004],[-.066,.095,-.020],[-.048,.040,-.045],[0,.022,-.056],[.048,.040,-.045],[.066,.095,-.020],[.056,.150,-.004]]);
function coil(path,radius,wire,turns){
  const frames=path.computeFrenetFrames(400,false),points=[];
  for(let i=0;i<=turns*12;i++){
    const t=i/(turns*12),j=Math.round(t*400),a=t*turns*TAU;
    points.push(path.getPointAt(t).addScaledVector(frames.normals[j],Math.cos(a)*radius).addScaledVector(frames.binormals[j],Math.sin(a)*radius));
  }
  return tube(points,wire,{seg:turns*16,side:6});
}
const springs=join(
  coil(heel,.0098,.0019,32),
  [0,1].map(t=>{const p=heel.getPointAt(t);return [at(cyl(.011,.016,{seg:20}),{p:[p.x*1.04,p.y,p.z],r:[0,0,PI/2]}),at(rbox(.012,.030,.012,.004),{p:[p.x*1.02,p.y+.012,p.z]})]})
);
const grip=join(
  sweep(curve(heel.getSpacedPoints(40).slice(15,26)),section(.030,.021,.009),()=>V(0,1,0),{seg:32}),
  tube([[-.020,.020,-.064],[-.014,-.012,-.076],[0,-.022,-.079],[.014,-.012,-.076],[.020,.020,-.064]],.0052,{seg:32,side:10})
);

const release=join([-1,1].map(s=>[
  at(rbox(.009,.026,.017,.0035),{p:[s*.0665,.150,-.004]}),
  [-.007,0,.007].map(y=>at(rbox(.004,.0032,.018,.0012),{p:[s*.0712,.150+y,-.004]}))
]));
const bladeAll=pair(blade);
const parts=[
  ["Ramme",mask(frame),{color:"#6f93a5",metalness:.35,roughness:.4}],
  ["Glass",mask(glass),{...look.glass,opacity:.3}],
  ["Skjørt",mask(skirt),{color:"#24313a",roughness:.6}],
  ["Reim",mask(strap),{color:"#33454f",roughness:.85}],
  ["Spenner",mask(buckles),look.accent],
  ["Finneblad",bladeAll,{color:"#2f4a5a",roughness:.5}],
  ["Sidelister",follow(pair(rails),bladeAll),{color:"#62808f",roughness:.55}],
  ["Fotlomme",pair(pocket),{color:"#34444f",roughness:.7}],
  ["Fjærstropp",pair(springs),look.metal],
  ["Helgrep",pair(grip),look.accent],
  ["Skjørtekant",follow(mask(skirtEdge),mask(skirt)),{color:"#4e6674",roughness:.55}],
  ["Kantlist",follow(pair(beads),bladeAll),{color:"#1b252c",roughness:.7}],
  ["Skruer",follow(mask(screws),mask(frame)),look.metal],
  ["Hurtigfeste",follow(pair(release),pair(springs)),{color:"#1f282e",roughness:.55}]
];
await write(new URL("../../assets/models/dykking-maske-finner.glb",import.meta.url).pathname,
  arrange(parts,{"Skjørtekant":"Skjørt",Sidelister:"Finneblad",Kantlist:"Finneblad",Skruer:"Ramme",Hurtigfeste:"Fjærstropp"}));
