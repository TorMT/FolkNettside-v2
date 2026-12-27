// The oxygen kit of the first aid page: node scripts/dive-models/dykking-oksygen.mjs
// The cylinder with its valve and regulator stands at the origin, facing +Z; the page turns the knobs and the
// needle round the points noted below. Masks and case are modelled round their own origin: a mask has its
// face edge near y=0, rises along +Y, and the bridge of the nose toward +X. The bag and the hoses move,
// so the page builds those itself.
import * as D from "./deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,warp}=D;
const PI=Math.PI,TAU=PI*2;

const white={color:"#eef2f3",roughness:.3,metalness:.15},brass={color:"#c2a766",metalness:.55,roughness:.32};
const chrome={color:"#c3ccd2",metalness:.55,roughness:.28},green={color:"#2f8f66",roughness:.45},mint={color:"#7fe0a8",roughness:.5};
const black={color:"#1b2227",roughness:.45},ink={color:"#141a1e",roughness:.7},paint={color:"#f4f7f8",roughness:.6},red={color:"#d4433b",roughness:.5};
const clear={color:"#d6eef8",roughness:.08,opacity:.34},soft={color:"#c4e6f4",roughness:.25,opacity:.62};
const plug={color:"#e6f1ee",roughness:.4},blue={color:"#3b86b8",roughness:.45},orange={color:"#ff9f43",roughness:.45};
const shell={color:"#2b7354",roughness:.5},foam={color:"#22292e",roughness:.95},metal={color:"#9aa6ad",metalness:.6,roughness:.35};

/* ---------- lettering: strokes in the plane, facing +Z, centred ---------- */
const GLYPHS={
  "0":[[0,0,1,0,1,2,0,2,0,0]],"1":[[.15,1.55,.6,2,.6,0]],"2":[[0,2,1,2,1,1,0,1,0,0,1,0]],"3":[[0,2,1,2,1,0,0,0],[.2,1,1,1]],"4":[[0,2,0,.8,1,.8],[.75,2,.75,0]],
  "5":[[1,2,0,2,0,1.1,1,1.1,1,0,0,0]],"6":[[1,2,0,2,0,0,1,0,1,1,0,1]],"8":[[0,0,1,0,1,2,0,2,0,0],[0,1,1,1]]
};
function text(word,height,stroke){
  const unit=height/2,step=unit*1.55,out=[],width=step*(word.length-1)+unit;
  [...word].forEach((ch,i)=>{
    for(const line of GLYPHS[ch])for(let k=0;k+3<line.length;k+=2){
      const x0=i*step+line[k]*unit-width/2,y0=line[k+1]*unit-height/2,x1=i*step+line[k+2]*unit-width/2,y1=line[k+3]*unit-height/2;
      out.push(at(rbox(Math.hypot(x1-x0,y1-y0)+stroke,stroke,.0008,.00035,1),{p:[(x0+x1)/2,(y0+y1)/2,0],r:[0,0,Math.atan2(y1-y0,x1-x0)]}));
    }
  });
  return join(out);
}
/** A flat ring piece facing +Z, angles counted from the top toward the left. */
const arc=(inner,outer,from,to,seg=24)=>{const g=new THREE.RingGeometry(inner,outer,seg,1,PI/2+Math.min(from,to),Math.abs(to-from));return D.clean(g)};

/** "O₂": a round letter and a small low figure, so that it is not read as a number. */
const o2=(h)=>join(at(torus(h*.4,h*.095,{seg:40,side:8}),{p:[-h*.24,0,0],s:[1,1.12,.12]}),at(text("2",h*.56,h*.12),{p:[h*.5,-h*.3,0]}));

/* ---------- 2 litre cylinder, white, with its label ---------- */
const body=join(lathe([[0,0],[.047,0],[.056,.014],[.056,.285],[.053,.318],[.04,.345],[.022,.36],[0,.362]],{seg:48,round:.012}),
  lathe([[.0575,.006],[.0575,.02],[.055,.024]],{seg:48}));
/** Wraps something flat on the XY plane round the cylinder at radius r. */
const wrap=(g,r,y)=>warp(g,p=>{const a=p.x/r,d=r+p.z;p.set(Math.sin(a)*d,p.y+y,Math.cos(a)*d)});
const plate=(w,h)=>D.clean(new THREE.PlaneGeometry(w,h,24,1));
const label=wrap(plate(.084,.064),.0565,.17);
const labelInk=join(wrap(o2(.038),.0578,.178),wrap(plate(.062,.004),.0572,.147));
const cross=[plate(.084,.008)];
const band=wrap(join(cross),.0568,.211);

/* ---------- valve, yoke and regulator ---------- */
const neck=join(at(cyl(.019,.026,{round:.003}),{p:[0,.372,0]}),at(rbox(.036,.064,.036,.008),{p:[0,.414,0]}),at(cyl(.009,.02),{p:[0,.452,0]}));
/* The hand wheel turns round (0,.462,0). */
const knob=join(lathe([[0,0],[.014,0],[.03,.006],[.031,.022],[.024,.03],[.008,.031],[0,.031]],{seg:40,round:.004}),
  [...Array(12).keys()].map(i=>at(rbox(.008,.022,.008,.0035),{p:[Math.sin(i*TAU/12)*.03,.014,Math.cos(i*TAU/12)*.03],r:[0,i*TAU/12,0]})));
const hub=join(at(cyl(.008,.006),{p:[0,.495,0]}));
/* The clamp round the valve, with its tommy screw at the back. */
const yoke=join([-1,1].map(s=>at(rbox(.009,.024,.072,.004),{p:[s*.024,.418,.004]})),at(rbox(.058,.024,.01,.004),{p:[0,.418,-.03]}),
  aim(cyl(.006,.03),[0,0,1],[0,.418,-.047]));
const tommy=join(aim(cyl(.0045,.058),[1,0,0],[0,.418,-.062]),[-1,1].map(s=>at(ball(.0065,14),{p:[s*.029,.418,-.062]})));
const regulator=join(
  aim(lathe([[0,0],[.028,0],[.031,.006],[.031,.084],[.028,.09],[0,.09]],{seg:40,round:.003}),[1,0,0],[-.045,.42,.052]),
  at(rbox(.04,.036,.03,.008),{p:[0,.42,.028]}),
  at(rbox(.05,.02,.02,.005),{p:[-.038,.43,.07]}),                  // to the gauge
  aim(cyl(.009,.016),[0,-1,0],[0,.386,.06]),
  [0,1,2].map(i=>at(lathe([[0,0],[.0075-i*.0006,0],[.0052-i*.0006,.0075],[0,.0075]],{seg:20,round:.0006}),{p:[0,.371+i*.0065,.06]})), // barbed outlet
  aim(cyl(.012,.02,{round:.002}),[1,-.4,.2],[.05,.4,.06]));       // seat of the quick coupling
const rings=join([-.03,.028].map(x=>aim(torus(.0315,.0028,{seg:40,side:10}),[1,0,0],[x,.42,.052])));
const coupling=join(aim(cyl(.0095,.022),[1,-.4,.2],[.064,.3945,.0628]),[0,.006].map(d=>aim(torus(.0095,.0018),[1,-.4,.2],[.066+d*.9,.394-d*.36,.063+d*.18])));
/* Gauge at (-.062,.447,.09): 0 at 2.2 rad from the top and 200 bar at -1.4, the way the needle turns. */
const GA=V(-.062,.447,.09),angle=bar=>2.2-bar*.018;
const gauge=join(aim(cyl(.034,.022,{seg:40,round:.004}),[0,0,1],[GA.x,GA.y,GA.z-.004]),at(torus(.0325,.0036,{seg:48,side:10}),{p:[GA.x,GA.y,GA.z+.008]}));
const dial=aim(cyl(.031,.002,{seg:48}),[0,0,1],[GA.x,GA.y,GA.z+.007]);
const onDial=(g,r,a,z=.0086)=>at(g,{p:[GA.x-Math.sin(a)*r,GA.y+Math.cos(a)*r,GA.z+z]});
const scale=join(
  [...Array(13).keys()].map(i=>{const a=angle(i*25);return at(rbox(.001,i%4?.0032:.0058,.0007,.0003,1),{p:[GA.x-Math.sin(a)*(i%4?.0276:.0264),GA.y+Math.cos(a)*(i%4?.0276:.0264),GA.z+.0084],r:[0,0,a]})}),
  [0,100,200,300].map(bar=>onDial(text(String(bar),.0058,.0011),bar?.0185:.019,angle(bar))));
const low=onDial(arc(.0228,.0262,angle(0),angle(50)),0,0,.0084);
const needle=join(at(rbox(.0022,.027,.0012,.0005,1),{p:[0,.0095,0]}),aim(cyl(.0042,.004),[0,0,1]));
/* The flow knob turns round (.034,.424,.093); 15 comes to the top after -2.4 rad. */
const FLOW=[0,2,4,6,10,15,25];
const flow=join(aim(cyl(.033,.014,{seg:48,round:.003}),[0,0,1]),
  [...Array(36).keys()].map(i=>aim(cyl(.0022,.013,{seg:8}),[0,0,1],[Math.sin(i*TAU/36)*.033,Math.cos(i*TAU/36)*.033,-.001])));
const flowDigits=join(FLOW.map((n,i)=>{const a=i*.48;return at(text(String(n),.0064,.0012),{p:[-Math.sin(a)*.0238,Math.cos(a)*.0238,.0076],r:[0,0,a]})}));
const flowCap=aim(cyl(.012,.012,{seg:32,round:.003}),[0,0,1],[0,0,.01]);
const pointer=at(lathe([[0,0],[.0062,.012],[0,.013]],{seg:3,round:.0008}),{p:[.034,.4585,.1]});

/* ---------- connector for the end of a hose, along +Y from the origin ---------- */
const cuff=lathe([[0,-.004],[.0088,-.004],[.0105,.002],[.0098,.012],[.0115,.013],[.0115,.018],[.0092,.03],[.0082,.034],[0,.034]],{seg:28,round:.0012});

/* ---------- clear oronasal cup: broad at the chin, narrow at the nose (+X) ---------- */
function outline(a,shrink=1,scale=1){
  const c=Math.cos(a),s=Math.sin(a);
  return [c*(c>0?.064:.05)*shrink*scale,s*.047*(1-.5*Math.max(0,c)**1.6)*shrink*scale];
}
const edgeY=(a)=>.009*Math.max(0,Math.cos(a))**3-.007*Math.sin(a)**2+.008;
function cup(scale,height,{steps=56,rings=14}={}){
  const positions=[],index=[];
  for(let j=0;j<=rings;j++){
    const t=j/rings,shrink=Math.cos(t*PI/2)**.62,lift=Math.sin(t*PI/2)**.95;
    for(let i=0;i<steps;i++){
      const a=i/steps*TAU,[x,z]=outline(a,shrink,scale),px=x+.004*t*scale;
      const ridge=.012*Math.exp(-((z/.011)**2))*Math.max(0,Math.cos(a))*Math.sin(t*PI)*scale;
      positions.push(px,edgeY(a)*(1-t)+height*lift+ridge,z);
    }
  }
  for(let j=0;j<rings;j++)for(let i=0;i<steps;i++){
    const a=j*steps+i,b=j*steps+(i+1)%steps,c=a+steps,d=b+steps;
    index.push(a,c,b,b,c,d);
  }
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));g.setIndex(index);
  return D.clean(g);
}
/** The soft rolled cushion against the face, and the hard lip where the shell starts. */
const cushion=(scale,thick)=>{
  const line=(shrink,dy)=>[...Array(48).keys()].map(i=>{const a=i/48*TAU,[x,z]=outline(a,shrink,scale);return [x,edgeY(a)+dy,z]});
  return join(tube(line(1.02,-.002),thick,{closed:true,seg:96,side:12}),tube(line(.93,.008),thick*.34,{closed:true,seg:96,side:8}));
};

/* reservoir mask */
const reservoir=cup(1,.05);
const reservoirEdge=cushion(1,.0064);
const clip=join(tube([[.036,.05,-.02],[.041,.056,-.009],[.042,.058,0],[.041,.056,.009],[.036,.05,.02]],.0032,{seg:40,side:10}));
/* side ports: a ring with holes and the flap under it */
const PORT=[[-.006,.042,-.031],[-.006,.042,.031]];
const ports=join(PORT.map(p=>{const n=V(0,.75,Math.sign(p[2])*.66).normalize(),q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),n);
  const lay=g=>{g.applyQuaternion(q);g.translate(...p);return g};
  return join(lay(torus(.0125,.0022,{seg:32,side:8})),lay(torus(.0055,.0014,{seg:20,side:6})),[0,1,2].map(i=>lay(at(rbox(.024,.0018,.0016,.0006,1),{r:[0,0,i*PI/3]}))))}));
const flaps=join(PORT.map(p=>aim(cyl(.0115,.0016,{seg:28}),[0,.75,Math.sign(p[2])*.66],[p[0],p[1]-.002,p[2]*.95])));
/* the neck under the chin: a green collar, the oxygen nipple on top, the bag below */
const collar=join(aim(cyl(.0145,.022,{round:.003}),[-1,.12,0],[-.052,.022,0]),aim(torus(.0145,.0022),[-1,.12,0],[-.062,.0235,0]),
  aim(cyl(.006,.022),[-.22,.39,-.89],[-.055,.03,-.016]),aim(torus(.0062,.0016),[-.22,.39,-.89],[-.0574,.0343,-.0258]));
const bagNeck=aim(cyl(.011,.016,{round:.002}),[-1,.12,0],[-.069,.0238,0]);
/* Where the elastic is fixed; the page lays the band itself round the head it is put on. */
const tabs=join([-1,1].map(s=>at(rbox(.012,.007,.009,.003),{p:[.006,.022,s*.047]})));

/* demand valve on its mask: round housing with a big purge button, hose fitting toward -X */
const demandCup=cup(1,.046),demandEdge=cushion(1,.0064);
const stem=join(at(cyl(.014,.02,{round:.003}),{p:[.003,.052,0]}),at(cyl(.019,.008,{round:.002}),{p:[.003,.046,0]}));
const housing=at(lathe([[0,0],[.02,0],[.035,.008],[.038,.02],[.036,.032],[.028,.038],[0,.038]],{seg:48,round:.005}),{p:[.003,.058,0]});
const trim=join(at(torus(.0378,.0032,{seg:48,side:10}),{p:[.003,.077,0],r:[PI/2,0,0]}),aim(cyl(.0095,.03,{round:.002}),[-1,0,0],[-.043,.074,0]),
  aim(torus(.0095,.002),[1,0,0],[-.049,.074,0]),[0,1,2,3,4].map(i=>at(rbox(.012,.0028,.0022,.001,1),{p:[.004+Math.cos((i-2)*.5)*.029,.0955,Math.sin((i-2)*.5)*.029],r:[0,-(i-2)*.5,0]})));
const button=at(lathe([[0,0],[.017,0],[.017,.005],[.013,.009],[0,.01]],{seg:40,round:.003}),{p:[.003,.095,0]});

/* pocket mask: the same shape, a one way valve with filter, a mouthpiece to the side */
const pocket=cup(1.04,.042),pocketEdge=cushion(1.04,.0072);
const port=join(at(cyl(.019,.012,{round:.003}),{p:[.004,.046,0]}),at(cyl(.0155,.018,{round:.003}),{p:[.004,.059,0]}));
const oneway=join(at(cyl(.018,.016,{round:.004}),{p:[.004,.074,0]}),tube([[.004,.08,0],[.004,.098,0],[.012,.108,0],[.036,.112,0]],.0095,{seg:32,side:14}),
  aim(torus(.0105,.0022),[1,0,0],[.036,.112,0]));
const filter=at(torus(.018,.0024,{seg:40}),{p:[.004,.074,0],r:[PI/2,0,0]});
const inlet=join(aim(cyl(.0062,.02),[-.6,.8,0],[-.034,.042,0]),aim(cyl(.0085,.008,{round:.002}),[-.6,.8,0],[-.041,.0515,0]));

/* ---------- the open case: shell with ribs, foam, latches and a lid leaning back ---------- */
const W=.54,H=.34,T=.31;   // the lid is as deep as the case, so that it closes over it
const trough=join(at(rbox(W,.016,H,.007),{p:[0,.008,0]}),[-1,1].map(s=>at(rbox(W,.058,.018,.008),{p:[0,.031,s*(H/2-.009)]})),
  [-1,1].map(s=>at(rbox(.018,.058,H,.008),{p:[s*(W/2-.009),.031,0]})),
  [-.2,-.1,0,.1,.2].map(x=>at(rbox(.012,.044,.008,.0035),{p:[x,.03,H/2+.002]})));
/* the lid stands on its hinge along the back edge, leaning 12 degrees out */
const lean=g=>at(g,{p:[0,.058,-H/2],r:[-.21,0,0]});
const lid=lean(join(at(rbox(W,T,.012,.0055),{p:[0,T/2,-.012]}),[-1,1].map(s=>at(rbox(.018,T,.036,.008),{p:[s*(W/2-.009),T/2,0]})),
  at(rbox(W,.018,.036,.008),{p:[0,T-.004,0]}),at(rbox(W,.018,.03,.008),{p:[0,.01,-.002]})));
const pad=join(at(rbox(W-.04,.008,H-.04,.0035),{p:[0,.019,0]}),
  [[-.185,.015,.074],[-.065,.085,.056],[.075,-.035,.058],[.19,.06,.058]].map(([x,z,r])=>at(torus(r,.006,{seg:40,side:8}),{p:[x,.024,z],r:[PI/2,0,0]})));
const lidPad=lean(at(rbox(W-.05,T-.04,.008,.0035),{p:[0,T/2,-.004]}));
const sign=lean(at(rbox(.14,.14,.004,.0018),{p:[0,T/2,.001]}));
const signInk=lean(at(o2(.074),{p:[0,T/2,.0036]}));
/* On top of the shut case. */
const topSign=lean(at(rbox(.14,.14,.004,.0018),{p:[0,T/2,-.019],r:[PI,0,0]})),topInk=lean(at(o2(.074),{p:[0,T/2,-.022],r:[PI,0,0]}));
const hinges=join([-.16,.16].map(x=>aim(cyl(.008,.07),[1,0,0],[x,.058,-H/2-.004])),[-.17,.17].map(x=>at(rbox(.05,.028,.012,.004),{p:[x,.046,H/2+.006]})));
const handle=tube([[-.07,.034,H/2+.004],[-.058,.034,H/2+.036],[.058,.034,H/2+.036],[.07,.034,H/2+.004]],.0095,{seg:40,side:14});

/* What never moves apart is one piece per colour: [name of the group, [geometry, style], …]. */
const groups=[
  ["Flaske",[body,white],[label,green],[join(labelInk,band),paint],[neck,chrome],[hub,chrome],[yoke,chrome],[tommy,metal],[regulator,brass],[rings,green],
    [coupling,chrome],[gauge,chrome],[dial,paint],[scale,ink],[low,red],[pointer,orange]],
  ["Kran",[knob,green]],["Viser",[needle,orange]],
  ["Flow",[flow,black],[flowDigits,paint],[flowCap,green]],
  ["Kobling",[cuff,plug]],
  ["Reservoar",[reservoir,clear],[join(reservoirEdge,flaps),soft],[clip,metal],[join(ports,bagNeck),plug],[join(collar,tabs),green]],
  ["Demand",[demandCup,clear],[demandEdge,soft],[stem,plug],[housing,black],[trim,chrome]],
  ["Knapp",[button,orange]],
  ["Lomme",[pocket,clear],[pocketEdge,soft],[port,plug],[oneway,blue],[filter,paint],[inlet,green]],
  ["Koffert",[trough,shell],[join(pad,handle),foam],[hinges,metal]],
  ["Lokk",[lid,shell],[lidPad,foam],[join(sign,topSign),green],[join(signInk,topInk),paint]]
];
await D.write(new URL("../../assets/models/dykking-oksygen.glb",import.meta.url).pathname,groups.flatMap(([name,...list])=>{
  const byStyle=new Map();
  for(const [geometry,style] of list){const key=JSON.stringify(style);if(!byStyle.has(key))byStyle.set(key,[style,[]]);byStyle.get(key)[1].push(geometry)}
  return [...byStyle.values()].map(([style,pieces],i)=>[`${name}:${i}`,join(pieces),style]);
}));
