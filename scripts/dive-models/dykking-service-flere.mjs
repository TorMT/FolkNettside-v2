// The other first stages of the service guide, one node per part, assembled: the TEK3 (angular fixed body,
// four ports on one face, moulded ring) and the DS4 (round fixed body). Both have the balance plug straight
// in the body (AP5317). Same axis and same part names as the DST where the part does the same job.
// node scripts/dive-models/dykking-service-flere.mjs
import * as D from "./deler.mjs";
import {PI,TAU,chrome,steel,black,rubber,brass,turn,oring,disc,thread,red,bumps,out,spanner,diaphragmCore} from "./service-deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,rbox,tube,slab}=D;

const Z=[0,0,1];
const ringZ=(p,r,t)=>torus(r,t,{seg:32,side:8}).translate(...p);
/** The balance plug: a hex socket head outside the body, two grooves for O-rings, the thread. */
const balance=()=>join(turn([[0,.030],[.0062,.030],[.0062,.0338],[.0078,.034],[.0078,.040],[.012,.0402],[.012,.047],[.0105,.0488],[.005,.0488],[.005,.044],[0,.044]],[0,0,0],40,.0003),
  thread(.031,.039,.0064,.0015,.0005));
const balanceRings=()=>join(oring(.0355,.0079,.0012),oring(.0404,.0105,.0012));
const plug=(dir,p,big)=>aim(lathe(big?[[0,0],[.0048,0],[.0048,.008],[.0074,.008],[.0074,.012],[0,.013]]:[[0,0],[.0042,0],[.0042,.008],[.0064,.008],[.0064,.012],[0,.013]],{seg:20,round:.0008}),dir,p);

/** What the two have in common: the core, the DIN end, the faces that must not be scratched. */
function common(){
  const core=diaphragmCore(),{ringY}=core;
  return {...core,
    seatRed:join(oring(.0148,.0029,.00055),turn([[.0022,.0144],[.0036,.012],[.0042,.012],[.0031,.0148],[.0022,.0144]],[0,0,0],32,.0001)),
    rim:join(oring(-.0036,.0203,.0009),oring(-.0044,.0188,.0006)),
    grooves:join(oring(.0355,.0082,.0005),oring(.0404,.0108,.0005),ringY(-.0338,.0085,.0005),ringY(-.0302,.0085,.0005)),
    dinRings:join(ringY(-.032,.0092,.0012),ringY(-.0585,.0102,.0016))};
}
const nodes=(c,own)=>[
  ["Endekappe",c.cap,chrome],["Miljømembran",c.hydro,rubber],["Overføringsstykke",c.transmitter,black],["Justeringsskrue",c.adjuster,steel],
  ["Hovedfjær",c.mainSpring,steel],["Fjærholder",c.carrier,brass],["Membranklemme",own.clamp,chrome],["Membran",c.membrane,rubber],["Løftepinne",c.lifter,steel],
  ["Hus",own.body,chrome],["Høytrykkssete",c.seatFace,rubber],["Ventil",c.seat,brass],["Ventilfjær",c.valveSpring,steel],
  ["Balanseplugg",balance(),chrome],["Plugger",own.plugs,chrome],["Filter",c.filter,brass],["DIN-kobling",c.connector,chrome],["DIN-ratt",c.wheel,black],
  ["O-ring ventil",oring(.028,.0038,.0012),black],["O-ring balanseplugg",balanceRings(),black],["O-ring plugger",own.plugRings,black],["O-ring DIN",c.dinRings,black],
  ["Flate membrankant",c.rim,red],["Flate kant i huset",c.seatRed,red],["Flate o-ringspor",c.grooves,red]
];

/* ================= TEK3 ================= */
/** A slice of the angular body from x0 to x1, an octagon in section with the bore through it. */
function slice(x0,x1,half,cut,bore){
  const s=new THREE.Shape([[-half+cut,-half],[half-cut,-half],[half,-half+cut],[half,half-cut],[half-cut,half],[-half+cut,half],[-half,half-cut],[-half,-half+cut]].map(([a,b])=>new THREE.Vector2(a,b)));
  const hole=new THREE.Path();hole.absarc(0,0,bore,0,TAU,true);s.holes.push(hole);
  return slab(s,x1-x0,.0012,{seg:32}).rotateY(PI/2).translate((x0+x1)/2,0,0);
}
/* The four ports on the front face: three medium pressure and one high pressure. */
const PORTS=[[.0045,.0098],[.0245,.0098],[.0045,-.0098],[.0245,-.0098,true]],FACE=.022;
{
  const c=common();
  const body=join(slice(-.003,.014,.022,.008,.0042),slice(.012,.034,.022,.008,.0079),
    turn([[.0079,.033],[.017,.033],[.017,.038],[.015,.040],[.0079,.040],[.0079,.033]]),
    PORTS.map(([x,y,big])=>ringZ([x,y,FACE+.0002],big?.0082:.0072,.0009)),
    at(cyl(.0105,.014,{seg:32,round:.001}),{p:[.018,-.025,0]}));
  const plugs=join(PORTS.map(([x,y,big])=>plug(Z,[x,y,FACE-.008],big)));
  const plugRings=join(PORTS.map(([x,y,big])=>ringZ([x,y,FACE+.0006],big?.0052:.0046,.0011)));
  /* the clamp has flats for the 34 mm spanner at the end against the body */
  const hex=(()=>{const s=new THREE.Shape(Array.from({length:6},(_,i)=>{const a=i/6*TAU;return new THREE.Vector2(Math.cos(a)*.0266,Math.sin(a)*.0266)}));
    const hole=new THREE.Path();hole.absarc(0,0,.0214,0,TAU,true);s.holes.push(hole);return slab(s,.0085,.001,{seg:32}).rotateY(PI/2).translate(-.0085,0,0)})();
  const clamp=join(turn([[.0165,-.040],[.0212,-.040],[.0212,-.028],[.0222,-.026],[.0222,-.004],[.0215,-.004],[.0215,-.008],[.0165,-.012],[.0165,-.040]]),
    hex,thread(-.0395,-.030,.0216),thread(-.0115,-.0045,.0214));
  const ring=join(turn([[.0224,-.028],[.0268,-.028],[.0288,-.0245],[.0288,-.0175],[.0268,-.014],[.0224,-.014],[.0224,-.028]]),bumps(-.021,.0286,6,.008,.0022,.013));
  const ringLook={color:"#2a5f9e",roughness:.5};
  const wrench=spanner(.0236,.038,.0055,.105);

  /* ---- both on a twinset, seen from behind the diver: the left body and its mirror image on the right ---- */
  const tank=x=>at(lathe([[0,-.30],[.083,-.30],[.085,-.29],[.085,-.085],[.078,-.05],[.055,-.025],[.022,-.014],[.022,0],[0,0]],{seg:56,round:.006}),{p:[x,0,0]});
  const valve=(x,side)=>({
    body:join(at(cyl(.021,.05,{seg:32,round:.004}),{p:[x,.022,0]}),aim(cyl(.015,.022,{seg:28,round:.002}),Z,[x,.022,.024])),
    knob:join(aim(cyl(.026,.022,{seg:40,round:.004}),[1,0,0],[x+side*.049,.022,0]),
      Array.from({length:12},(_,i)=>{const a=i/12*TAU;return at(rbox(.02,.006,.006,.002),{p:[x+side*.049,.022+Math.cos(a)*.027,Math.sin(a)*.027],r:[a,0,0]})}))
  });
  const manifold=join(tube([V(-.1,.022,-.006),V(.1,.022,-.006)],.0105,{seg:8,side:20}),at(cyl(.017,.04,{seg:32,round:.003}),{p:[0,.022,-.006]}));
  const middle=at(cyl(.021,.02,{seg:40,round:.004}),{p:[0,.052,-.006]});
  /* The stage is turned so that the DIN end goes into the valve and the ports look down. */
  const mounted=(x,mirror,g)=>at(at(at(g,{r:[PI/2,0,0]}),{s:[mirror,1,1]}),{p:[x-.018*mirror,.022,.078]});
  /* A lighter copy: the threads and the inside are not seen on the twinset. */
  const whole=join(turn([[0,-.056],[.026,-.056],[.027,-.052],[.027,-.036],[.022,-.036],[.022,-.004],[0,-.004]],[0,0,0],40),bumps(-.047,.027,14,.012,.003,.005),hex,body,
    turn([[0,.04],[.012,.04],[.012,.047],[0,.049]],[0,0,0],32));
  const wheel=join(at(lathe([[0,-.062],[.0112,-.062],[.0112,-.0285],[0,-.0285]],{seg:32,round:.0008}),{p:[.018,0,0]}),c.wheel);
  const hoses=(x,mirror)=>join(PORTS.map(([px,py],i)=>{
    const start=V(x+mirror*(px-.018),.022-FACE,.078+py),drift=[-.055,.02,-.02,.05][i]*mirror;
    return join(tube([start,start.clone().add(V(0,-.045,.004)),start.clone().add(V(drift*.5,-.14,.02)),start.clone().add(V(drift,-.27,.012))],.0062,{seg:48,side:10}),
      at(cyl(.0085,.018,{seg:20,round:.001}),{p:[start.x,start.y-.012,start.z]}));
  }));
  const L=-.125,R=.125,vl=valve(L,-1),vr=valve(R,1);
  const tankLook={color:"#93a7b3",metalness:.5,roughness:.4},hose={color:"#161d22",roughness:.65};
  const set=[["Sett flasker",join(tank(L),tank(R)),tankLook],["Sett manifold",join(manifold,vl.body,vr.body),chrome],["Sett ratt",join(vl.knob,vr.knob,middle),black],
    ...[["venstre",L,1],["høyre",R,-1]].flatMap(([side,x,m])=>[[`Sett trinn ${side}`,mounted(x,m,whole),chrome],[`Sett din ${side}`,mounted(x,m,wheel),black],
      [`Sett ring ${side}`,mounted(x,m,ring),ringLook],[`Sett slanger ${side}`,hoses(x,m),hose]])];
  await D.write(out("tek3"),[...nodes(c,{body,clamp,plugs,plugRings}),["Støpt ring",ring,ringLook],["Nøkkel 34",wrench,{color:"#7f8c95",metalness:.7,roughness:.4}]]);
  // The twinset is a file of its own, loaded only by the step that shows it.
  await D.write(out("tek3-dobbel"),set);
}

/* ================= DS4 ================= */
{
  const c=common();
  const dirs=[[0,1,0],[0,0,1],[0,0,-1],[0,.72,.69],[0,.72,-.69]].map((d,i)=>({d,x:[.008,.014,.014,.028,.028][i],big:i===0}));
  const R=.022,along=(k,{d,x})=>[x,d[1]*k,d[2]*k];
  const body=join(turn([[.0042,-.003],[.0215,-.003],[.022,.002],[.022,.031],[.019,.035],[.016,.040],[.0079,.040],[.0079,.014],[.0042,.012],[.0042,-.003]]),
    at(cyl(.0105,.014,{seg:32,round:.001}),{p:[.018,-.025,0]}),
    dirs.map(p=>aim(torus(p.big?.0082:.0072,.0012,{seg:32,side:8}).rotateX(PI/2),p.d,along(R+.0004,p))));
  const plugs=join(dirs.map(p=>plug(p.d,along(R-.0072,p),p.big)));
  const plugRings=join(dirs.map(p=>aim(torus(p.big?.0052:.0046,.0011,{seg:24,side:8}).rotateX(PI/2),p.d,along(R+.0012,p))));
  const clamp=join(turn([[.0165,-.040],[.0212,-.040],[.0212,-.028],[.0235,-.026],[.0235,-.004],[.0215,-.004],[.0215,-.008],[.0165,-.012],[.0165,-.040]]),
    bumps(-.016,.0235,6,.008,.0016,.006),thread(-.0395,-.030,.0216),thread(-.0115,-.0045,.0214));
  const decal=join(disc(-.0468,-.0462,.0138),at(rbox(.0008,.004,.018,.0003),{p:[-.0474,0,0]}));
  await D.write(out("ds4"),[...nodes(c,{body,clamp,plugs,plugRings}),["Dekal",decal,{color:"#d5dde2",roughness:.5}]]);
}
