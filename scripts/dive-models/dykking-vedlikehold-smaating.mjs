// The small things: in the basin, the torch seal, fins, boots, the wetsuit.
// node scripts/dive-models/dykking-vedlikehold-smaating.mjs
import * as D from "./deler.mjs";
import * as H from "./vedlikehold-deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,sweep,section,slab,warp,curve}=D;
const {MAT,salt,drop,drops}=H;
const PI=Math.PI,TAU=PI*2;
const NEOPRENE={color:"#2b3942",roughness:.95},BLADE={color:"#c9d3d9",metalness:.7,roughness:.3},FIN={color:"#2f7f8f",roughness:.55};
const Y=-.06;

/* things lying in the basin, flat */
const computer=(()=>{const c=[-.17,Y,-.08];return {c,
  body:join(at(rbox(.07,.028,.082,.014),{p:c}),at(rbox(.05,.004,.056,.002),{p:[c[0],c[1]+.015,c[2]]}),[-1,1].map(s=>at(cyl(.007,.012,{seg:12}),{p:[c[0]+.04,c[1],c[2]+s*.022],r:[0,0,PI/2]}))),
  strap:join([-1,1].map(s=>tube([V(c[0],c[1],c[2]+s*.04),V(c[0]+.006*s,c[1]-.006,c[2]+s*.075),V(c[0]+.022*s,c[1]-.008,c[2]+s*.105)],.015,{seg:20,side:8}))),
  screen:at(rbox(.043,.003,.048,.001),{p:[c[0],c[1]+.0175,c[2]]})}})();
const mask=(()=>{const c=[.10,Y,-.10];
  const frame=join([-1,1].map(s=>torus(.042,.011,{seg:36,side:10}).rotateX(PI/2).scale(1.1,1,.9).translate(c[0]+s*.05,c[1]+.012,c[2])));
  const skirt=join([-1,1].map(s=>torus(.046,.013,{seg:36,side:10}).rotateX(PI/2).scale(1.1,1,.9).translate(c[0]+s*.05,c[1]-.008,c[2])));
  const glass=join([-1,1].map(s=>at(cyl(.042,.004,{seg:32}),{p:[c[0]+s*.05,c[1]+.012,c[2]],s:[1.1,1,.9]})));
  const strap=tube([V(c[0]-.098,c[1],c[2]),V(c[0]-.11,c[1],c[2]-.07),V(c[0],c[1],c[2]-.10),V(c[0]+.11,c[1],c[2]-.07),V(c[0]+.098,c[1],c[2])],.006,{seg:40,side:6});
  return {c,frame,skirt,glass,strap}})();
const torch=(()=>{const c=[-.09,Y,.085];return {c,
  body:join(aim(lathe([[0,0],[.020,.002],[.021,.11],[.029,.13],[.030,.165],[0,.166]],{seg:28,round:.004}),[1,0,0],[c[0]-.08,c[1],c[2]]),at(rbox(.018,.01,.012,.003),{p:[c[0]-.03,c[1]+.023,c[2]]})),
  lens:aim(cyl(.024,.004,{seg:28}),[1,0,0],[c[0]+.088,c[1],c[2]])}})();
const knife=(()=>{const c=[.15,Y,.05];
  const blade=join(slab((()=>{const s=new THREE.Shape();s.moveTo(0,-.014);s.lineTo(.085,-.014);s.quadraticCurveTo(.11,-.008,.118,.004);s.lineTo(.10,.014);s.lineTo(0,.012);s.closePath();return s})(),.004,.0012,{seg:8}).rotateX(-PI/2)).translate(c[0],c[1],c[2]);
  const grip=join(aim(lathe([[0,0],[.012,.002],[.014,.04],[.011,.085],[.013,.09],[0,.092]],{seg:20,round:.003}),[-1,0,0],[c[0],c[1],c[2]]),at(rbox(.006,.012,.04,.002),{p:[c[0],c[1],c[2]]}));
  const sheath=at(rbox(.13,.024,.046,.011),{p:[c[0]+.062,c[1],c[2]]});
  return {c,blade,grip,sheath}})();
const spool=(()=>{const c=[-.17,Y,.10];const at0=[-.19,Y,.14];
  return {c:at0,reel:join(at(cyl(.042,.008,{seg:32,round:.003}),{p:[at0[0],at0[1]+.018,at0[2]]}),at(cyl(.042,.008,{seg:32,round:.003}),{p:[at0[0],at0[1]-.012,at0[2]]}),at(cyl(.014,.035,{seg:16}),{p:[at0[0],at0[1]+.003,at0[2]]})),
  wound:at(cyl(.030,.022,{seg:28,round:.006}),{p:[at0[0],at0[1]+.003,at0[2]]}),
  line:tube([V(at0[0]+.03,at0[1],at0[2]),V(-.11,Y-.02,.155),V(-.06,Y-.02,.12),V(-.01,Y-.02,.17),V(.04,Y-.02,.135),V(.09,Y-.02,.165)],.003,{seg:80,side:6})}})();
const smb=(()=>{const c=[.06,Y,.12];return {c,
  tube:join(aim(lathe([[0,0],[.022,.004],[.030,.03],[.030,.21],[.018,.235],[0,.238]],{seg:28,round:.008}),[1,0,0],[c[0]-.10,c[1],c[2]]),aim(cyl(.011,.02,{seg:16}),[0,1,0],[c[0]-.04,c[1]+.035,c[2]])),
  rolled:join(aim(cyl(.034,.08,{seg:28,round:.01}),[1,0,0],[c[0],c[1],c[2]]),torus(.036,.004).rotateY(PI/2).translate(c[0],c[1],c[2]))}})();
const spots=[[computer.c[0],Y+.03,computer.c[2]],[computer.c[0]+.04,Y+.008,computer.c[2]+.022],[mask.c[0]-.05,Y+.03,mask.c[2]+.03],[mask.c[0]+.05,Y+.03,mask.c[2]-.02],
  [torch.c[0]-.03,Y+.033,torch.c[2]],[torch.c[0]+.07,Y+.032,torch.c[2]],[knife.c[0]+.03,Y+.012,knife.c[2]],[spool.c[0],Y+.028,spool.c[2]],[smb.c[0]+.06,Y+.035,smb.c[2]]];

/* the torch opened: its head off, the seal in its groove */
const body2=join(aim(lathe([[0,0],[.028,.003],[.030,.17],[.036,.174],[.036,.18],[.031,.182],[.031,.19],[.036,.192],[.036,.198],[.027,.20],[.027,.228],[.022,.232],[0,.232]],{seg:40,round:.0015}),[1,0,0],[-.16,0,0]));
const oring=torus(.0325,.0038,{seg:56,side:10}).rotateY(PI/2).translate(.026,0,0);
const head=aim(lathe([[.028,0],[.040,.002],[.046,.03],[.046,.065],[.040,.07],[.034,.07],[.034,.05],[.028,.045],[.028,0]],{seg:40,round:.002}),[1,0,0],[.14,0,0]);
const hair=tube([V(.022,.05,.01),V(.026,.036,.012),V(.028,.0365,.0),V(.033,.04,-.016),V(.045,.046,-.022)],.0009,{seg:24,side:5});

/* one fin, seen from above, pointing away */
const fin=x=>{const s=new THREE.Shape();s.moveTo(-.045,-.10);s.lineTo(.045,-.10);s.quadraticCurveTo(.085,.12,.10,.30);s.quadraticCurveTo(0,.34,-.10,.30);s.quadraticCurveTo(-.085,.12,-.045,-.10);
  return {blade:join(at(slab(s,.012,.004,{seg:14}),{r:[-PI/2,0,0]}),[-1,0,1].map(k=>tube([V(k*.03,.008,.06),V(k*.075,.008,-.26)],.006,{seg:4,side:8}))).translate(x,0,0),
    pocket:join(at(lathe([[.05,0],[.056,.004],[.05,.14],[.044,.142],[.043,.06],[.048,.006]],{seg:28,round:.004}),{r:[PI/2,0,0],p:[x,.022,.06]}),tube([V(x-.045,.025,.19),V(x-.035,.03,.245),V(x,.032,.26),V(x+.035,.03,.245),V(x+.045,.025,.19)],.008,{seg:24,side:8}),[-1,1].map(k=>at(rbox(.018,.022,.03,.005),{p:[x+k*.05,.028,.19]})))}};
const fins=[fin(-.13),fin(.13)];

/* boots on a rack, upside down */
const boot=x=>join(at(lathe([[0,0],[.048,.003],[.056,.02],[.058,.16],[.05,.165],[.048,.02],[0,.018]],{seg:28,round:.006}),{p:[x,.0,0],r:[PI,0,0]}),at(rbox(.11,.045,.23,.022),{p:[x,.02,.055]}),at(rbox(.112,.012,.235,.005),{p:[x,.047,.055]}));
const rack=join([-.09,.09].map(x=>tube([V(x,-.36,0),V(x,-.05,0)],.011,{seg:4,side:8})),at(rbox(.34,.02,.10,.006),{p:[0,-.37,0]}));

/* wetsuit, inside out on a broad hanger */
const limb=(a,b,r0,r1)=>{const A=V(...a),d=V(...b).sub(A);return aim(lathe([[0,-r0*.4],[r0,0],[r1,d.length()],[0,d.length()+r1*.4]],{seg:24,round:.012}),d.toArray(),a)};
const wet=join(at(lathe([[0,-.55],[.12,-.52],[.10,-.38],[.14,-.14],[.13,-.03],[.045,.02],[0,.025]],{seg:36,round:.02}),{s:[1,1,.55]}),
  [-1,1].map(s=>join(limb([s*.11,-.07,0],[s*.23,-.50,0],.05,.03),limb([s*.055,-.5,0],[s*.10,-1.05,0],.07,.036))));
const hanger=join(tube([V(-.17,.0,0),V(-.08,.075,0),V(0,.09,0),V(.08,.075,0),V(.17,.0,0)],.015,{seg:40,side:10}),tube([V(0,.09,0),V(0,.18,0),V(.04,.195,0)],.007,{seg:20,side:8}));

const all=[
  ["Balje",H.tub(.56,.42,.09,-.11),MAT.tub],
  ["Vann",at(H.shape(.53,.39,.065,.05),{p:[0,-.072,0]}),MAT.water],
  ["Computer",join(computer.body,computer.strap),MAT.black],["Skjerm",computer.screen,MAT.water],
  ["Maske",join(mask.frame,mask.skirt,mask.strap),MAT.black],["Maskeglass",mask.glass,MAT.glass],
  ["Lykt",torch.body,MAT.metal],["Lyktglass",torch.lens,MAT.drop],
  ["Kniv",knife.blade,BLADE],["Knivskaft",knife.grip,MAT.black],["Slire",knife.sheath,{color:"#3a4750",roughness:.8}],
  ["Spole",spool.reel,MAT.black],["Line rullet",spool.wound,MAT.white],["Line",spool.line,MAT.white],
  ["SMB",smb.tube,MAT.orange],["SMB rullet",smb.rolled,MAT.orange],
  ["Salt",salt(spots,{n:11,spread:.014,seed:51}),MAT.salt],
  ["Kontaktbelegg",salt([[computer.c[0]+.046,Y+.006,computer.c[2]-.022]],{n:18,spread:.006,size:.004,seed:52}),MAT.green],
  ["Maskeboks",H.tub(.26,.16,.075,-.115,mask.c[0],mask.c[2]-.02),MAT.white],
  ["Lykt hus",body2,MAT.metal],["Lykthode",head,MAT.black],["O-ring",oring,MAT.orange],["Hår",hair,MAT.white],
  ["Sand",salt([[.02,.037,0]],{n:6,spread:.007,size:.0028,seed:53}),MAT.rust],
  ["Vanndråpe",drops([[.022,.028,.022],[.014,.012,.034]],.007),MAT.drop],
  ["Finner",join(fins.map(f=>f.blade)),FIN],["Fotlommer",join(fins.map(f=>f.pocket)),MAT.black],
  ["Finnesand",salt([[-.15,.035,.20],[-.08,.035,.19],[.11,.035,.19],[.18,.035,.20]],{n:14,spread:.016,seed:54}),MAT.rust],
  ["Sko",join(boot(-.09),boot(.09)),NEOPRENE],["Stativ",rack,MAT.wood],
  ["Skosand",drops([[-.09,-.22,.0],[.09,-.25,0],[-.09,-.30,0],[.09,-.31,0]],.012),MAT.drop],
  ["Våtdrakt",wet,NEOPRENE],["Bred henger",hanger,MAT.wood],
  ["Våtdrypp",drops([[-.23,-.60,0],[.23,-.60,0],[-.10,-1.14,0],[.10,-1.13,0]],.014),MAT.drop],
  ["Dusj",H.shower([.22,.16,.12],[-.6,-1,-.25]),MAT.chrome]
];
// The wetsuit hangs low; lift it into the box the writer can hold.
await D.write(H.out("smaating"),all.map(([name,g,style])=>[name,["Våtdrakt","Bred henger","Våtdrypp"].includes(name)?g.clone().translate(0,.4,0):g,style]));
