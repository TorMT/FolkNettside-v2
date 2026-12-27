// The maintenance models of the hard gear: regulator on the cylinder, regulator in the tub, cylinder,
// wing, small things and the cut first stage. node scripts/dive-models/dykking-vedlikehold-utstyr.mjs
import * as D from "./deler.mjs";
import * as H from "./vedlikehold-deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,sweep,section,slab,warp,curve,hose}=D;
const {MAT,salt,drop,drops}=H;
const PI=Math.PI,TAU=PI*2;
const line=points=>curve(points);

/* ================= regulator on the cylinder ================= */
{
  const TOP=-.1,valve=D.valve(0,0,TOP,-1),stage=D.firstStage(valve.face),P=stage.ports,face=valve.face;
  const MAIN=[-.25,-.22,.15],OCTO=[.27,-.24,.14],G=[.17,-.42,.12];
  const from=port=>[port.p,port.p.clone().addScaledVector(port.d,.045),port.p.clone().addScaledVector(port.d,.08)];
  const into=(p,back=.05)=>{const end=D.inletOf(p);return [end.clone().add(V(-back,0,0)),end]};
  const long=hose(line([...from(P.LPh1),V(-.22,-.01,.08),V(-.36,-.09,.10),V(-.37,-.20,.135),...into(MAIN)]));
  const short=hose(line([...from(P.LPv1),V(.21,.02,.08),V(.24,-.06,.11),V(.15,-.13,.14),V(.15,-.23,.135),...into(OCTO,.04)]));
  const clock=D.gauge(G,[.1,.1,1]);
  const hp=hose(line([...from(P.HPv),V(.14,.0,-.02),V(.19,-.14,.02),V(.19,-.28,.08),clock.end.clone().add(V(0,.04,0)),clock.end]),.0058);
  /* hose protector at the first stage end of the long hose */
  const d=P.LPh1.d,a=P.LPh1.p;
  const protector=aim(lathe([[.0085,0],[.0125,0],[.0118,.012],[.0105,.02],[.0105,.05],[.0092,.064],[.0085,.064],[.0085,0]],{seg:24,round:.001}),d.toArray(),a.clone().addScaledVector(d,.012).toArray());
  const onValve=[[0,TOP+.095,0],[-.035,TOP+.055,.02],[.02,TOP+.01,.025],[-.07,TOP+.065,0]];
  const cap=join(
    aim(lathe([[.0135,-.001],[.0165,-.001],[.017,.020],[.0165,.026],[.010,.029],[0,.029],[0,.024],[.0135,.022],[.0135,-.001]],{seg:28,round:.0015}),[0,0,-1],[face.x,face.y,face.z]),
    tube([V(face.x,face.y-.016,face.z-.020),V(face.x+.01,face.y-.06,face.z-.02),V(face.x+.012,face.y-.045,face.z+.030)],.0018,{seg:24,side:6}));
  const cloth=warp(D.refine(at(rbox(.075,.009,.07,.004),{p:[face.x,face.y+.002,face.z-.055]}),.012),p=>{p.y+=Math.sin(p.x*95)*.006+Math.cos((p.z-face.z)*80)*.006});
  await D.write(H.out("regulator"),[
    ["Flaske",D.cylinder(0,0,TOP),MAT.tank],
    ["Kran",valve.body,MAT.chrome],
    ["Kranratt",valve.wheel,MAT.wheel],
    ["Førstetrinn",stage.body,MAT.stage],
    ["DIN-skrue",stage.din,MAT.chrome],
    ["O-ring",stage.oring,MAT.accent],
    ["Filter",aim(cyl(.0075,.0022,{seg:20}),[0,0,1],[face.x,face.y,face.z-.0212]),MAT.brass],
    ["Slange lang",long,MAT.hose],
    ["Andretrinn",D.secondStage(MAIN),MAT.plastic],
    ["Slange kort",short,MAT.hoseWing],
    ["Reserve",D.secondStage(OCTO),MAT.reserve],
    ["Slange HP",hp,MAT.hoseHP],
    ["Manometer",clock.geometry,MAT.chrome],
    ["Beskytter",protector,MAT.wheel],
    ["Salt trinn",salt([[face.x,face.y+.03,face.z+.04],[face.x,face.y+.03,face.z+.06],[face.x-.02,face.y-.036,face.z+.072],[face.x+.028,face.y,face.z+.045]],{n:16,seed:2}),MAT.salt],
    ["Salt kran",salt(onValve,{n:12,spread:.014,seed:3}),MAT.salt],
    ["Salt munnstykke",salt([[MAIN[0],MAIN[1]+.02,MAIN[2]+.045],[MAIN[0]+.03,MAIN[1]-.015,MAIN[2]+.04],[OCTO[0],OCTO[1]+.02,OCTO[2]+.045],[OCTO[0]-.028,OCTO[1]-.015,OCTO[2]+.04]],{n:16,spread:.014,seed:4}),MAT.salt],
    ["Salt manometer",salt([[G[0],G[1]+.022,G[2]+.018],[G[0]-.022,G[1]-.012,G[2]+.016]],{n:14,seed:5}),MAT.salt],
    ["Salt slange",salt([a.clone().addScaledVector(d,.022).add(V(0,.008,.004)),a.clone().addScaledVector(d,.04).add(V(0,.008,.004)),a.clone().addScaledVector(d,.055).add(V(0,.007,.005))],{n:16,spread:.006,size:.0036,seed:6}),MAT.salt],
    ["Støvhette",cap,MAT.wheel],
    ["Klut",cloth,MAT.cloth],
    ["Dråpe",drops([[face.x+.004,face.y+.006,face.z-.052],[face.x-.012,face.y-.012,face.z-.036]],.0065),MAT.drop],
    ["Kryss",H.cross([face.x-.075,face.y,face.z-.03],.018),MAT.red],
    ["Dusj",H.shower([.10,.20,.14],[-.35,-1,-.35]),MAT.chrome]
  ]);
}

/* ================= regulator in the tub, hung up and in its box ================= */
{
  const flat=(p,turn=0)=>({geometry:at(D.secondStage([0,0,0]),{p,r:[-PI/2,0,turn]}),inlet:V(-.064*Math.cos(turn),-.01,.064*Math.sin(turn)).add(V(...p))});
  const lay=(p,turn=0)=>{const s=D.firstStage(V(0,0,0));const move=g=>at(at(g,{p:[0,0,-.047]}),{r:[0,turn,0],p});
    const port=name=>({p:s.ports[name].p.clone().sub(V(0,0,.047)).applyAxisAngle(V(0,1,0),turn).add(V(...p)),d:s.ports[name].d.clone().applyAxisAngle(V(0,1,0),turn)});
    return {body:move(join(s.body,s.din,s.oring)),port,cap:move(aim(lathe([[0,0],[.0165,0],[.017,.022],[.010,.027],[0,.027]],{seg:24,round:.002}),[0,0,-1],[0,0,0]))}};
  const Y=-.055;
  const stage=lay([0,Y,-.09]);
  const a=flat([-.14,Y,.055]),b=flat([.13,Y,.06],.15);
  const from=port=>[port.p,port.p.clone().addScaledVector(port.d,.03)];
  const h1=hose(line([...from(stage.port("LPh1")),V(-.17,Y,-.11),V(-.235,Y-.02,-.03),V(-.235,Y-.02,.05),a.inlet.clone().add(V(-.022,0,.002)),a.inlet]));
  const h2=hose(line([...from(stage.port("LPv1")),V(.10,Y-.02,-.035),V(.03,Y-.02,0),V(.015,Y-.015,.055),b.inlet.clone().add(V(-.03,0,.004)),b.inlet]));
  const g=D.gauge([.15,Y-.005,-.075],[0,1,.1],[-1,0,0]);
  const h3=hose(line([...from(stage.port("HPv")),V(.07,Y,-.135),g.end.clone().add(V(-.03,0,0)),g.end]),.0058);
  const clock=H.clock([.22,.13,-.14]);
  /* hung by the first stage */
  const top=[0,.30,0];
  const hung=(p)=>({geometry:at(D.secondStage([0,0,0]),{p,r:[-PI/2,0,0]}),inlet:V(-.064,-.01,0).add(V(...p))});
  const hs=D.firstStage(V(0,0,0));
  const hmove=g=>at(at(g,{p:[0,0,-.047]}),{p:top});
  const hport=name=>({p:hs.ports[name].p.clone().add(V(0,.30,-.047)),d:hs.ports[name].d});
  const c=hung([-.11,-.14,.02]),e=hung([.15,-.06,.02]);
  const g2=D.gauge([.04,-.12,-.02],[0,0,1]);
  const k1=hose(line([...from(hport("LPh1")),V(-.19,.20,0),V(-.215,.02,.01),V(-.21,-.11,.015),c.inlet.clone().add(V(-.035,-.004,0)),c.inlet]));
  const k2=hose(line([...from(hport("LPv1")),V(.13,.22,.01),V(.075,.10,.02),V(.045,-.02,.02),e.inlet.clone().add(V(-.04,0,0)),e.inlet]));
  const k3=hose(line([...from(hport("HPh")),V(-.08,.24,-.03),V(.0,.13,-.04),g2.end.clone().add(V(-.01,.06,0)),g2.end]),.0058);
  const hook=join(tube([V(0,.46,-.06),V(0,.42,0),V(0,.372,0),V(.012,.352,0),V(.02,.37,0)],.007,{seg:40,side:8}),at(H.shape(.20,.06,.02,.02),{p:[0,.47,-.06]}),torus(.027,.0035).translate(0,.328,0));
  /* box for storing: hoses in wide loops */
  const bx=lay([0,Y,-.075]);
  const s1=flat([-.11,Y,.09]),s2=flat([.12,Y,.09]);
  const wide=(k,end)=>[V(k*.16,Y,-.09),V(k*.225,Y,-.01),V(k*.215,Y-.01,.085),end];
  const b1=hose(line([...from(bx.port("LPh1")),...wide(-1,s1.inlet.clone().add(V(-.028,0,0))),s1.inlet]));
  const b2=hose(line([...from(bx.port("LPv1")),V(.12,Y,-.07),V(.135,Y-.01,.0),V(.02,Y-.01,.035),V(0,Y,.09),s2.inlet]));
  const bad=lay([0,Y,-.075]);
  const kink=hose(line([...from(bad.port("LPh1")),V(-.13,Y,-.07),V(-.135,Y+.004,-.068),V(-.06,Y+.015,.0),V(-.052,Y+.015,.008),V(-.19,Y,.03),s1.inlet.clone().add(V(-.028,0,0)),s1.inlet]));
  const knock=join(torus(.04,.0045).rotateX(PI/2).translate(-.14,Y+.015,-.07),torus(.04,.0045).rotateX(PI/2).translate(-.05,Y+.025,.006));
  await D.write(H.out("balje"),[
    ["Balje",H.tub(.62,.44,.11,-.11),MAT.tub],
    ["Vann",at(H.shape(.59,.41,.065,.07),{p:[0,-.062,0]}),MAT.water],
    ["Bad førstetrinn",stage.body,MAT.stage],["Bad støvhette",stage.cap,MAT.wheel],
    ["Bad slange lang",h1,MAT.hose],["Bad andretrinn",a.geometry,MAT.plastic],
    ["Bad slange kort",h2,MAT.hoseWing],["Bad reserve",b.geometry,MAT.reserve],
    ["Bad slange HP",h3,MAT.hoseHP],["Bad manometer",g.geometry,MAT.chrome],
    ["Bad salt",salt([[-.14,Y+.045,.055],[.13,Y+.045,.06],[0,Y+.03,-.05],[-.17,Y+.012,-.11],[.15,Y+.012,-.075]],{n:18,spread:.022,seed:7}),MAT.salt],
    ["Klokke",clock.face,MAT.white],["Viser",clock.hand,MAT.black],
  ]);
  await D.write(H.out("tork"),[
    ["Krok",hook,MAT.metal],
    ["Heng førstetrinn",join(hmove(hs.body),hmove(hs.din)),MAT.stage],
    ["Heng slange lang",k1,MAT.hose],["Heng andretrinn",c.geometry,MAT.plastic],
    ["Heng slange kort",k2,MAT.hoseWing],["Heng reserve",e.geometry,MAT.reserve],
    ["Heng slange HP",k3,MAT.hoseHP],["Heng manometer",g2.geometry,MAT.chrome],
    ["Drypp",drops([[-.11,-.25,.02],[.15,-.17,.02],[-.11,-.32,.02],[.15,-.25,.02]],.009),MAT.drop],
    ["Eske",H.tub(.56,.36,.07,-.10),MAT.black],
    ["Eske førstetrinn",bx.body,MAT.stage],["Eske støvhette",bx.cap,MAT.wheel],
    ["Eske slange lang",b1,MAT.hose],["Eske andretrinn",s1.geometry,MAT.plastic],
    ["Eske slange kort",b2,MAT.hoseWing],["Eske reserve",s2.geometry,MAT.reserve],
    ["Knekk slange",kink,MAT.hose],["Knekk merke",knock,MAT.red],
    ["Hake",H.tick([.2,.09,0],.04),MAT.green]
  ]);
}

/* ================= cylinder ================= */
{
  const TOP=.25,BOTTOM=TOP-D.TANK_L,R=D.TANK_R,valve=D.valve(0,0,TOP,-1);
  const boot=lathe([[0,-.008],[.052,-.010],[.075,-.014],[.092,-.006],[R+.008,.02],[R+.008,.11],[R+.0035,.118],[R+.0012,.11],[R+.0012,.03],[.075,.004],[0,.012]],{seg:44,round:.005});
  const sock=join(at(boot,{p:[0,BOTTOM,0]}),Array.from({length:8},(_,i)=>{const a=i/8*TAU;return at(rbox(.02,.028,.006,.003),{p:[Math.sin(a)*(R+.0095),BOTTOM+.062,Math.cos(a)*(R+.0095)],r:[0,a,0]})}));
  const ringAt=(y,n,radius)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU;return V(Math.sin(a)*radius,y+Math.sin(i*2.7)*.012,Math.cos(a)*radius)});
  const rust=join([[0.15,.035,1],[.55,.06,.7],[-.35,.025,.8],[-.1,.075,.45],[2.6,.04,.8]].map(([a,h,s])=>
    at(ball(.02*s,12),{p:[Math.sin(a)*(R-.001),BOTTOM+h,Math.cos(a)*(R-.001)],r:[0,a,0],s:[1.3,.9,.18]})));
  /* a stamp on the shoulder: small raised strokes */
  const stamp=[];
  const shoulder=y=>y<TOP-.06?.0838:y<TOP-.036?.0825-(y-TOP+.06)/.024*.0125:.070-(y-TOP+.036)/.017*.02;
  const on=(x,y)=>{const k=shoulder(y)+.0022,a=x/k;return {p:[Math.sin(a)*k,y,Math.cos(a)*k],r:[-.5,a,0,"YXZ"]}};
  [-.03,-.018,-.006,.012,.024,.036].forEach((x,i)=>stamp.push(at(rbox(.008,.014-(i%2)*.002,.003,.0012),on(x,TOP-.048))));
  [-.024,-.012,0].forEach(x=>stamp.push(at(rbox(.007,.003,.003,.001),on(x,TOP-.031))));
  const glass=join(torus(.055,.007,{seg:40,side:8}).translate(0,TOP-.045,.125),tube([V(.040,TOP-.085,.125),V(.09,TOP-.15,.135)],.009,{seg:8,side:10}));
  const wall=at(slab((()=>{const s=new THREE.Shape();s.moveTo(-.26,-.36);s.lineTo(.26,-.36);s.lineTo(.26,.34);s.lineTo(-.26,.34);s.closePath();return s})(),.02,.004,{steps:1}),{p:[0,0,-R-.03]});
  const around=[];
  for(let i=0;i<=20;i++){const a=-2.4+i/20*4.8;around.push(V(Math.sin(a)*(R+.004),.02,Math.cos(a)*(R+.004)))}
  const strap=join(D.webbing([V(-.17,.02,-R-.018),...around,V(.17,.02,-R-.018)],{width:.04,across:[0,1,0]}),
    [-.17,.17].map(x=>at(D.hex(.012,.008),{p:[x,.02,-R-.012],r:[0,0,0]})));
  const moist=drops([[-.03,BOTTOM+.06,.02],[.035,BOTTOM+.045,-.01],[0,BOTTOM+.075,.04],[-.045,BOTTOM+.035,-.02],[.02,BOTTOM+.03,.035]],.012);
  await D.write(H.out("flaske"),[
    ["Flaske",D.cylinder(0,0,TOP),MAT.tank],
    ["Kran",valve.body,MAT.chrome],["Kranratt",valve.wheel,MAT.wheel],
    ["Sokk",sock,MAT.wheel],
    ["Salt sokk",join(salt(ringAt(BOTTOM+.035,14,R+.002),{n:9,spread:.012,seed:8}),salt(ringAt(BOTTOM+.075,9,R+.002),{n:5,spread:.01,seed:9})),MAT.salt],
    ["Salt kran",salt([[0,TOP+.095,0],[-.04,TOP+.03,.02],[0,TOP+.05,.05],[.02,TOP+.002,.02]],{n:11,spread:.015,seed:10}),MAT.salt],
    ["Rust",rust,MAT.rust],
    ["Stempel",join(stamp),MAT.black],
    ["Lupe",glass,MAT.wheel],["Lupeglass",aim(cyl(.052,.003,{seg:40,round:.001}),[0,0,1],[0,TOP-.045,.125]),MAT.glass],
    ["Vegg",wall,MAT.wall],["Stropp",strap,MAT.orange],
    ["Trykk inne",at(lathe([[0,.03],[.07,.035],[.074,.06],[.074,.50],[.055,.545],[0,.565]],{seg:32,round:.01}),{p:[0,BOTTOM,0]}),MAT.gasAir],
    ["Fukt",moist,MAT.drop],
    ["Rust inni",salt([[0,BOTTOM+.022,0],[.03,BOTTOM+.022,.02],[-.03,BOTTOM+.022,-.015]],{n:22,spread:.028,size:.006,seed:11}),MAT.rust],
    ["Dusj",H.shower([.14,.42,.10],[-.55,-1,-.3]),MAT.chrome]
  ]);
}

/* ================= wing ================= */
{
  const loop=[[0,.20,.030,.022,0],[.085,.182,.042,.030,0],[.135,.115,.042,.032,0],[.150,-.02,.048,.036,0],[.142,-.17,.050,.038,0],[.105,-.27,.048,.034,0],
    [0,-.305,.042,.030,0],[-.105,-.27,.048,.034,0],[-.142,-.17,.050,.038,0],[-.150,-.02,.048,.036,0],[-.135,.115,.042,.032,0],[-.085,.182,.042,.030,0]];
  const bag=D.bladder(loop,{seg:72});
  const centre=(()=>{const s=new THREE.Shape();s.absellipse(0,-.05,.11,.22,0,TAU);for(const y of [.02,-.12]){for(const x of [-.05,.05]){const h=new THREE.Path();h.absellipse(x,y,.008,.03,0,TAU,true);s.holes.push(h)}}return slab(s,.006,.002,{seg:20,steps:1})})();
  const elbow=aim(lathe([[0,0],[.024,0],[.022,.014],[.019,.018],[.019,.032],[0,.032]],{seg:24}),[.3,.8,.35],[.068,.200,.01]);
  const rib=line([V(.076,.222,.019),V(.12,.29,.05),V(.19,.27,.07),V(.215,.17,.08),V(.215,.04,.08)]);
  const head=D.inflator([.215,.05,.08],[0,-1,0]);
  const valveAt=(p,d)=>join(aim(lathe([[0,-.006],[.032,-.006],[.033,.006],[.024,.012],[0,.014]],{seg:28,round:.003}),d,p),aim(cyl(.012,.008,{seg:16}),d,[p[0]+d[0]*.015,p[1]+d[1]*.015,p[2]+d[2]*.015]));
  const water=[];
  {const pts=[];for(let i=0;i<=24;i++){const a=PI*1.12+i/24*PI*.76;pts.push(V(Math.cos(a)*.142,-.075+Math.sin(a)*.218,0))}water.push(tube(pts,.026,{seg:48,side:12}))}
  await D.write(H.out("vinge"),[
    ["Vinge",join(bag,elbow),MAT.wing],["Midtfelt",centre,MAT.strap],
    ["Vingeslange",D.ribbed(rib),MAT.rubber],["Inflator",head.geometry,MAT.plastic],
    ["Ventil skulder",valveAt([-.085,.17,.034],[0,0,1]),MAT.plastic],
    ["Ventil nede",valveAt([-.10,-.255,.036],[0,0,1]),MAT.plastic],
    ["Vann inni",join(water),{color:"#4fa9d8",roughness:.2,opacity:.75}],
    ["Salt inni",salt([[-.09,-.255,.0],[-.03,-.29,0],[.04,-.29,0],[.10,-.255,0],[.135,-.18,0],[-.14,-.18,0]],{n:12,spread:.022,size:.006,seed:12}),MAT.salt],
    ["Salt utenpå",salt([[-.085,.17,.052],[-.10,-.255,.055],[.215,-.01,.105],[.14,.12,.034],[-.15,-.05,.038]],{n:14,spread:.016,seed:13}),MAT.salt],
    ["Luft inni",tube([V(-.135,.10,0),V(-.09,.175,0),V(0,.197,0),V(.09,.175,0),V(.135,.10,0)],.024,{seg:40,side:10}),MAT.gasAir],
    ["Dusj",H.shower([.04,.34,.20],[-.1,-1,-.55]),MAT.chrome]
  ]);
}
