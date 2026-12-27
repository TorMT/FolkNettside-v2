// The two stages of a diaphragm regulator, one node per part, assembled. The page pulls them apart.
// First stage like a DST: its axis lies along x, the end cap to the left and the turret bolt to the right.
// Second stage like an XTX50: the valve lies along x, the mouth is towards -z. node scripts/dive-models/dykking-service.mjs
import * as D from "./deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,slab,warp}=D;
const PI=Math.PI,TAU=PI*2;
const chrome={color:"#dbe3e8",metalness:.85,roughness:.28},steel={color:"#8f9ea8",metalness:.75,roughness:.38},
  black={color:"#20272d",roughness:.6},rubber={color:"#272d32",roughness:.48},brass={color:"#c2a262",metalness:.6,roughness:.38};

const X=[1,0,0];
/** Turned along x: profile is [radius, x]. */
const turn=(profile,p=[0,0,0],seg=72,round=.0008)=>aim(lathe(profile,{seg,round}),X,p);
/** A ring round the x axis. */
const oring=(x,r,thick,y=0,z=0)=>torus(r,thick,{seg:64,side:12}).rotateY(PI/2).translate(x,y,z);
const disc=(x0,x1,r,hole=0)=>turn(hole?[[hole,x0],[r,x0],[r,x1],[hole,x1],[hole,x0]]:[[0,x0],[r,x0],[r,x1],[0,x1]]);
const spring=(x0,x1,r,wire,turns)=>{const pts=[];for(let i=0;i<=turns*24;i++){const k=i/(turns*24),a=k*turns*TAU;pts.push(V(x0+(x1-x0)*k,Math.cos(a)*r,Math.sin(a)*r))}return tube(pts,wire,{seg:turns*26,side:8})};
/** A screw thread round the x axis: a helix with a V profile, sunk a little into the part under it, that
 *  runs out to nothing at both ends. */
const thread=(x0,x1,r,pitch=.0019,depth=.00065,y=0,z=0)=>{
  const turns=Math.abs(x1-x0)/pitch,n=Math.ceil(turns*72),half=Math.sign(x1-x0)*pitch*.46;
  const position=[],index=[];
  for(let i=0;i<=n;i++){
    const k=i/n,a=k*turns*TAU,run=Math.min(1,k*turns*2,(1-k)*turns*2),x=x0+(x1-x0)*k,c=Math.cos(a),s=Math.sin(a);
    for(const [dx,dr] of [[-half,-depth*.6],[-half*.12,depth*run],[half*.12,depth*run],[half,-depth*.6]]){const R=r+dr;position.push(x+dx,y+c*R,z+s*R)}
    if(i)for(let j=0;j<3;j++){const p=(i-1)*4+j,q=i*4+j;index.push(p,q,p+1,q,q+1,p+1)}
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals();
  return g;
};
/* The faces that must not be scratched are nodes of their own, so the guide can light them red. */
const red={color:"#aeb9c0",metalness:.6,roughness:.3};
const bumps=(x,r,n,w,h,d)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU;return at(rbox(w,h,d,Math.min(h,d)*.3),{p:[x,Math.cos(a)*r,Math.sin(a)*r],r:[a,0,0]})});
const out=name=>new URL(`../../assets/models/dykking-service-${name}.glb`,import.meta.url).pathname;

/* ================= first stage ================= */
{
  const cap=join(turn([[.014,-.056],[.026,-.056],[.027,-.052],[.027,-.036],[.0232,-.036],[.0232,-.051],[.014,-.052],[.014,-.056]]),bumps(-.047,.027,14,.012,.003,.005),thread(-.0395,-.0365,.023));
  const hydro=turn([[0,-.049],[.014,-.0495],[.018,-.047],[.0225,-.047],[.0225,-.0445],[.017,-.0445],[.013,-.047],[0,-.0465]]);
  const transmitter=join(disc(-.046,-.043,.010),disc(-.043,-.034,.0042));
  const adjuster=join(disc(-.036,-.029,.0145,.0048),thread(-.0355,-.0295,.0148,.0016,.0005),bumps(-.0362,.0095,4,.0012,.003,.003));
  const mainSpring=spring(-.028,-.011,.0105,.0021,5);
  const carrier=join(disc(-.011,-.0085,.0135),disc(-.0085,-.0055,.0075));
  const clamp=join(turn([[.0165,-.040],[.0212,-.040],[.0212,-.028],[.0235,-.026],[.0235,-.004],[.0215,-.004],[.0215,-.008],[.0165,-.012],[.0165,-.040]]),
    bumps(-.016,.0235,6,.008,.0016,.006),thread(-.0395,-.030,.0216),thread(-.0115,-.0045,.0214));
  const membrane=turn([[0,-.0052],[.013,-.0052],[.016,-.0062],[.019,-.0046],[.022,-.0046],[.022,-.003],[.0188,-.003],[.016,-.0046],[.013,-.0036],[0,-.0036]]);
  const lifter=join(disc(-.0034,-.0012,.006),disc(-.0012,.016,.0017));
  const body=join(turn([[.004,-.003],[.0215,-.003],[.0215,.006],[.019,.008],[.019,.030],[.014,.032],[.014,.040],[.0078,.040],[.0078,.014],[.004,.012],[.004,-.003]]),
    at(cyl(.0105,.012,{seg:32,round:.001}),{p:[.018,-.024,0]}),thread(.033,.039,.0141,.0016,.0005));
  const seat=join(turn([[0,.0165],[.0022,.0165],[.0048,.0185],[.0048,.022],[0,.022]]),disc(.022,.031,.0032));
  const seatFace=disc(.0153,.0167,.0042);
  const valveSpring=spring(.0305,.041,.0042,.0009,5);
  const turret=join(turn([[.0198,.009],[.029,.011],[.030,.016],[.030,.028],[.027,.033],[.0198,.033],[.0198,.009]]),
    [[0,1,0],[0,-.35,.94],[0,-.35,-.94],[0,.8,.6],[0,.8,-.6]].map(([x,y,z])=>aim(lathe([[0,0],[.0068,0],[.0068,.0045],[0,.0045]],{seg:20,round:.0008}),[x,y,z],[.021,y*.028,z*.028])));
  const bolt=join(turn([[0,.030],[.0062,.030],[.0062,.0413],[.0075,.0415],[.0075,.0424],[.0064,.0426],[.0064,.0442],[.0075,.0444],[.0075,.050],[.0115,.050],[.0115,.056],[.009,.058],[.005,.058],[.005,.054],[0,.054]],[0,0,0],40,.0003),
    thread(.031,.039,.0064,.0015,.0005));
  const washer=disc(.0465,.0482,.012,.0078);
  const plugs=[[0,1,0],[0,-.35,.94],[0,-.35,-.94],[0,.8,.6],[0,.8,-.6]].map(([x,y,z])=>aim(join(lathe([[0,0],[.0042,0],[.0042,.008],[.0064,.008],[.0064,.012],[0,.013]],{seg:20,round:.0008})),[x,y,z],[.021,y*.030,z*.030]));
  const plugRings=[[0,1,0],[0,-.35,.94],[0,-.35,-.94],[0,.8,.6],[0,.8,-.6]].map(([x,y,z])=>aim(torus(.0046,.0011,{seg:24,side:8}).rotateX(PI/2),[x,y,z],[.021,y*.0372,z*.0372]));
  /* the DIN end goes downwards from the body */
  const down=(profile,y,seg=48)=>at(lathe(profile,{seg,round:.0008}),{p:[.018,y,0]});
  const ringY=(y,r,t)=>torus(r,t,{seg:40,side:8}).rotateX(PI/2).translate(.018,y,0);
  const filter=join(down([[0,0],[.0062,0],[.0045,.010],[0,.013]],-.040,24),down([[.0062,-.0015],[.0078,-.0015],[.0078,0],[.0062,0]],-.040));
  const groove=(r,y,w=.0017,deep=.0013)=>[[r,y-w],[r-deep,y-w*.8],[r-deep,y+w*.8],[r,y+w]];
  const connector=join(down([[.0066,-.062],[.0092,-.062],...groove(.0108,-.0645+.0045,.0016),[.0112,-.050],[.0095,-.049],...groove(.0095,-.032,.0015,.0011),[.0095,-.0285],[.0066,-.0285],[.0066,-.062]],0),
    thread(-.047,-.034,.0096,.0018,.0006).rotateZ(PI/2).translate(.018,0,0));
  const wheel=join(down([[.0118,-.052],[.021,-.052],[.022,-.048],[.022,-.036],[.019,-.033],[.0118,-.033],[.0118,-.052]],0),
    Array.from({length:18},(_,i)=>{const a=i/18*TAU;return at(rbox(.0035,.014,.003,.001),{p:[.018+Math.sin(a)*.022,-.042,Math.cos(a)*.022],r:[0,a,0]})}));
  await D.write(out("forstetrinn"),[
    ["Endekappe",cap,chrome],["Miljømembran",hydro,rubber],["Overføringsstykke",transmitter,black],["Justeringsskrue",adjuster,steel],
    ["Hovedfjær",mainSpring,steel],["Fjærholder",carrier,brass],["Membranklemme",clamp,chrome],["Membran",membrane,rubber],["Løftepinne",lifter,steel],
    ["Hus",body,chrome],["Høytrykkssete",join(seatFace),rubber],["Ventil",seat,brass],["Ventilfjær",valveSpring,steel],
    ["Krone",turret,chrome],["Trykkskive",washer,brass],["Kronebolt",bolt,chrome],["Plugger",join(plugs),chrome],
    ["Filter",filter,brass],["DIN-kobling",connector,chrome],["DIN-ratt",wheel,black],
    ["O-ring endekappe",oring(-.039,.0222,.0013),black],["O-ring ventil",oring(.028,.0038,.0012),black],["O-ring bolt",join(oring(.0434,.0078,.0012),oring(.0355,.0145,.0012)),black],
    ["O-ring plugger",join(plugRings),black],
    /* the face the membrane seals against, the sharp edge the high pressure seat closes on, and the bore of the bolt */
    ["Flate membrankant",join(oring(-.0036,.0203,.0009),oring(-.0044,.0188,.0006)),red],
    ["Flate kant i huset",join(oring(.0148,.0029,.00055),turn([[.0022,.0144],[.0036,.012],[.0042,.012],[.0031,.0148],[.0022,.0144]],[0,0,0],32,.0001)),red],
    ["Flate o-ringspor",join(oring(.0426,.0068,.0005),oring(.0442,.0068,.0005),ringY(-.0338,.0085,.0005),ringY(-.0302,.0085,.0005)),red],["O-ring DIN",join(ringY(-.032,.0092,.0012),ringY(-.0585,.0102,.0016)),black]
  ]);
}

/* ================= second stage ================= */
{
  const front=(profile,z,seg=64)=>aim(lathe(profile,{seg,round:.0012}),[0,0,1],[0,0,z]);
  const ringZ=(z,r,t)=>torus(r,t,{seg:64,side:8}).translate(0,0,z);
  const caseShell=join(front([[0,-.021],[.020,-.021],[.040,-.012],[.046,.004],[.046,.016],[.043,.016],[.043,.005],[.037,-.010],[.019,-.018],[0,-.018]],0),
    turn([[.0105,.040],[.0135,.040],[.0135,.056],[.0105,.056],[.0105,.040]],[0,0,0]),turn([[.0105,-.056],[.0135,-.056],[.0135,-.040],[.0105,-.040],[.0105,-.056]]));
  const membrane=join(front([[0,0],[.020,0],[.029,.0035],[.036,-.001],[.043,0],[.043,.0022],[.036,.0016],[.029,.006],[.020,.0024],[0,.0024]],.016),front([[0,0],[.012,0],[.012,.0016],[0,.0016]],.0185));
  const cover=join(front([[.026,0],[.047,0],[.048,.006],[.041,.013],[.027,.014],[.026,.010],[.026,0]],.019),[0,1,2,3,4,5].map(i=>{const a=i/6*TAU;return at(rbox(.014,.004,.003,.0012),{p:[Math.cos(a)*.036,Math.sin(a)*.036,.0325],r:[0,0,a+PI/2]})}));
  const button=join(front([[0,0],[.022,0],[.024,.005],[.018,.010],[0,.012]],.024));
  const exchanger=join(turn([[.0138,-.066],[.0165,-.066],[.0165,-.058],[.0138,-.058],[.0138,-.066]]),[-.0648,-.0622,-.0596].map(x=>oring(x,.0178,.0009)));
  const tubeBody=join(turn([[.0082,-.038],[.0102,-.038],[.0102,.038],[.0082,.038],[.0082,-.038]],[0,0,0],40),at(cyl(.005,.012,{seg:20}),{p:[.004,-.010,0]}));
  const crown=join(turn([[.0028,-.040],[.0078,-.040],[.0078,-.052],[.0055,-.052],[.0055,-.043],[.0031,-.0326],[.0024,-.0326],[.0028,-.040]],[0,0,0],48,.0002),thread(-.0505,-.0415,.008,.0014,.0005));
  const softSeat=disc(-.0325,-.0288,.0058);
  const valve=join(turn([[0,-.031],[.0072,-.031],[.0072,-.026],[.0045,-.024],[.0045,.014],[0,.014]]),disc(-.012,-.009,.0076));
  const sp=spring(.012,.031,.0052,.0009,7);
  const balance=turn([[.0026,.020],[.0078,.020],[.0078,.040],[.0026,.040],[.0026,.020]],[0,0,0],32);
  const knob=join(turn([[0,.052],[.011,.052],[.0165,.058],[.0165,.072],[.012,.076],[0,.076]]),bumps(.065,.0165,14,.012,.003,.004),disc(.038,.052,.0065),thread(.039,.0455,.0067,.0015,.0005));
  const lever=join(tube([V(.004,-.009,.004),V(.003,-.006,.010),V(-.006,-.001,.0135),V(-.022,.003,.0145)],.0016,{seg:30,side:8}),at(rbox(.014,.008,.0016,.0006),{p:[-.026,.0035,.0145]}),tube([V(.004,-.009,.004),V(.004,-.012,-.006),V(.004,-.009,-.009)],.0016,{seg:12,side:8}));
  const exhaust=aim(lathe([[0,0],[.015,0],[.0152,.0012],[.008,.002],[.0025,.003],[.0025,.007],[0,.007]],{seg:40,round:.0006}),[0,-1,0],[0,-.0415,-.004]);
  const tee=join(at(rbox(.11,.020,.026,.009),{p:[0,-.055,-.006]}),[-1,1].map(s=>at(rbox(.022,.026,.030,.01),{p:[s*.055,-.055,-.006]})));
  const mouth=join(front([[.0105,0],[.014,0],[.0135,.020],[.0105,.020],[.0105,0]],-.042,40).scale(1.35,.82,1),
    warp(at(slab((()=>{const s=new THREE.Shape();s.absellipse(0,0,.030,.0175,0,TAU);const h=new THREE.Path();h.absellipse(0,0,.0145,.0085,0,TAU,true);s.holes.push(h);return s})(),.003,.001,{seg:24}),{p:[0,0,-.043]}),p=>{p.z+=p.x*p.x*6}),
    [-1,1].map(s=>at(rbox(.008,.004,.012,.0018),{p:[s*.017,0,-.049]})));
  const tie=join(torus(.0165,.0017,{seg:48,side:8}).scale(1.18,.72,1).translate(0,0,-.026),at(rbox(.006,.006,.006,.001),{p:[.022,0,-.026]}));
  /* two seats seen face on, far to the side of the rest */
  const face=(x,cut)=>{
    const rim=at(cyl(.02,.008,{seg:56,round:.0015}),{r:[PI/2,0,0],p:[x,-.13,0]});
    const mark=cut?torus(.0095,.0022,{seg:56,side:8}).translate(x,-.13,.0042):torus(.0095,.0002,{seg:56,side:6}).translate(x,-.13,.004);
    return {rim,mark};
  };
  const fresh=face(-.028,false),worn=face(.028,true);
  const nick=join(at(ball(.0028,10),{p:[.028+.0095*.7,-.13+.0095*.7,.0052]}),at(ball(.0016,8),{p:[.028+.0095*.45,-.13+.0095*.93,.005]}));
  await D.write(out("andretrinn"),[
    ["Hus",caseShell,black],["Membran",membrane,rubber],["Frontdeksel",cover,black],["Dusjknapp",button,black],["Varmeveksler",exchanger,brass],
    ["Ventilrør",tubeBody,chrome],["Krone",crown,brass],["Lavtrykkssete",softSeat,rubber],["Ventil",valve,steel],["Fjær",sp,steel],
    ["Motvektssylinder",balance,brass],["Justerratt",knob,black],["Arm",lever,chrome],
    ["Flate kronekant",oring(-.0325,.0029,.00065),red],
    ["Flate inni ventilrøret",join(oring(-.0372,.0081,.0004),oring(.0372,.0081,.0004)),red],
    ["Eksosventil",exhaust,rubber],["Eksosdeksel",tee,black],["Munnstykke",mouth,black],["Strips",tie,black],
    ["O-ring slange",join(oring(-.0505,.0088,.0014),oring(-.043,.0092,.0012)),black],["O-ring ventilrør",join(oring(.0355,.0094,.0012),oring(-.036,.0096,.0012)),black],
    ["O-ring ratt",join(oring(.0465,.008,.0014),oring(.0305,.0052,.0011)),black],
    ["Sete nytt",fresh.rim,rubber],["Sete slitt",worn.rim,rubber],["Sete nytt merke",fresh.mark,steel],["Spor i sete",join(worn.mark,nick),steel]
  ]);
}
