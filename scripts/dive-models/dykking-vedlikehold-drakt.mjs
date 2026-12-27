// The maintenance models of the soft gear: the dry suit, a cuff on its sleeve and the zipper close up.
// node scripts/dive-models/dykking-vedlikehold-drakt.mjs
import * as D from "./deler.mjs";
import * as H from "./vedlikehold-deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,sweep,section,slab,warp,curve}=D;
const {MAT,salt,drop,drops}=H;
const PI=Math.PI,TAU=PI*2;
const SUIT={color:"#2f5568",roughness:.85},TRIM={color:"#16252f",roughness:.8},LATEX={color:"#2a2d31",roughness:.55},
  SILICONE={color:"#9fd4e4",roughness:.3,opacity:.45},UNDER={color:"#8c8f99",roughness:.95};

/** A rounded tapered piece from a to b. */
function limb(a,b,r0,r1,seg=24){
  const A=V(...a),d=V(...b).sub(A),long=d.length();
  return aim(lathe([[0,-r0*.55],[r0*.8,-r0*.4],[r0,0],[r1,long],[r1*.8,long+r1*.4],[0,long+r1*.55]],{seg,round:.012}),d.toArray(),a);
}

/* ================= dry suit ================= */
{
  // Half widths of the trunk by height; it is .64 as deep as it is wide.
  const PROFILE=[[-.66,.11],[-.56,.152],[-.44,.135],[-.30,.165],[-.14,.19],[-.04,.175],[.03,.11],[.055,.075]];
  const DEEP=.64;
  const radius=y=>{for(let i=1;i<PROFILE.length;i++){const [y1,r1]=PROFILE[i],[y0,r0]=PROFILE[i-1];if(y<=y1)return r0+(r1-r0)*(y-y0)/(y1-y0)}return .075};
  const front=(x,y,lift=.004)=>{const r=radius(y),u=Math.min(.98,Math.abs(x/r));return V(x,y,DEEP*r*Math.sqrt(1-u*u)+lift)};
  const trunk=at(lathe([[0,-.68],...PROFILE.map(([y,r])=>[r,y]),[0,.06]],{seg:48,round:.02}),{s:[1,1,DEEP]});
  const sides=[1,-1];
  const arms=join(sides.map(s=>join(limb([s*.15,-.07,0],[s*.27,-.30,0],.072,.052),limb([s*.27,-.30,0],[s*.345,-.56,.03],.052,.038))));
  const legs=join(sides.map(s=>join(limb([s*.07,-.62,0],[s*.105,-.96,0],.09,.062),limb([s*.105,-.96,0],[s*.12,-1.27,0],.062,.045))));
  const boots=join(sides.map(s=>join(limb([s*.12,-1.27,0],[s*.122,-1.36,0],.05,.052),at(rbox(.105,.07,.20,.032),{p:[s*.123,-1.385,.045]}))));
  const neck=lathe([[.062,.04],[.078,.045],[.064,.085],[.054,.125],[.048,.125],[.056,.085],[.06,.05],[.062,.04]],{seg:36,round:.003});
  const wrists=sides.map(s=>{const a=V(s*.345,-.56,.03),d=V(s*.075,-.26,.03).normalize();
    return aim(lathe([[.030,.012],[.044,.012],[.036,.05],[.028,.085],[.024,.085],[.030,.05],[.030,.012]],{seg:28,round:.002}),d.toArray(),a.toArray())});
  /* zipper from the left shoulder down to the right hip */
  const path=[];for(let i=0;i<=26;i++){const k=i/26;path.push([.13-.235*k,-.075-.34*k])}
  const onZip=(lift)=>path.map(([x,y])=>front(x,y,lift));
  const tape=tube(onZip(.001),.009,{seg:90,side:8});
  const teeth=[];
  const zipCurve=curve(onZip(.0095));
  for(let i=0;i<=62;i++){const p=zipCurve.getPointAt(i/62),t=zipCurve.getTangentAt(i/62);
    teeth.push(at(rbox(.0045,.016,.0055,.0012),{p:p.toArray(),r:[0,0,Math.atan2(t.y,t.x)]}))}
  const slider=join(at(rbox(.022,.024,.014,.004),{p:front(.13,-.072,.014).toArray(),r:[0,0,.6]}),torus(.011,.0028).translate(.147,-.058,DEEP*radius(-.058)*.55+.02));
  const valveAt=(p,d,r=.032)=>join(aim(lathe([[0,-.008],[r,-.008],[r*1.02,.006],[r*.75,.014],[0,.016]],{seg:28,round:.003}),d,p),aim(cyl(r*.42,.012,{seg:20}),d,[p[0]+d[0]*.019,p[1]+d[1]*.019,p[2]+d[2]*.019]));
  const chest=front(-.028,-.135,.008).toArray(),upper=[.243,-.20,.052];
  const along=onZip(.018);
  /* seen on a hanger */
  const hanger=join(tube([V(-.2,.015,0),V(-.1,.09,0),V(0,.105,0),V(.1,.09,0),V(.2,.015,0)],.013,{seg:40,side:10}),tube([V(0,.10,-.0),V(0,.19,0),V(.025,.22,0),V(.05,.195,0)],.007,{seg:24,side:8}),at(H.shape(.14,.05,.012,.016),{p:[.03,.245,-.02]}));
  /* the undersuit on its own hanger, beside the suit */
  const X=.66;
  const under=join(at(lathe([[0,-.6],[.115,-.58],[.10,-.40],[.14,-.16],[.13,-.04],[.05,.03],[0,.035]],{seg:36,round:.02}),{p:[X,0,0],s:[1,1,.55]}),
    sides.map(s=>join(limb([X+s*.11,-.07,0],[X+s*.215,-.52,0],.048,.03),limb([X+s*.055,-.55,0],[X+s*.085,-1.15,0],.065,.035))),
    tube([V(X-.15,.0,0),V(X,.09,0),V(X+.15,.0,0)],.01,{seg:30,side:8}),tube([V(X,.09,0),V(X,.18,0),V(X+.04,.19,0)],.006,{seg:20,side:8}));
  const patch=warp(D.refine(at(H.shape(.085,.105,.038,.002),{r:[PI/2,0,0]}),.012),p=>{const f=front(p.x+.062,p.y-.305,.0065);p.set(f.x,f.y,f.z)});
  const ring=warp(D.refine(torus(.065,.006,{seg:44,side:8}),.012),p=>{const f=front(p.x+.062,p.y-.305,.012);p.set(f.x,f.y,f.z)});
  // Lifted so that everything stays within a metre of the middle.
  await D.write(H.out("drakt"),[
    ["Drakt",join(trunk,arms,legs),SUIT],
    ["Sko",boots,TRIM],
    ["Halsmansjett",neck,LATEX],
    ["Mansjett H",wrists[1],LATEX],["Mansjett V",wrists[0],LATEX],
    ["Lås bånd",tape,TRIM],["Lås tenner",join(teeth),MAT.brass],["Glider",slider,MAT.brass],
    ["Ventil bryst",valveAt(chest,[0,0,1]),MAT.metal],["Ventil arm",valveAt(upper,[.62,0,.78],.028),MAT.metal],
    ["Salt glidelås",salt(along.filter((_,i)=>i%2===0),{n:5,spread:.014,size:.0055,seed:21}),MAT.salt],
    ["Salt ventil",join(salt([[chest[0],chest[1]+.034,chest[2]+.016],[chest[0]-.03,chest[1]-.02,chest[2]+.016],[chest[0]+.03,chest[1]-.02,chest[2]+.016],[upper[0]+.01,upper[1]+.03,upper[2]+.02],[upper[0]+.02,upper[1]-.025,upper[2]+.02]],{n:9,spread:.01,size:.0055,seed:22})),MAT.salt],
    ["Salt mansjett",salt(sides.flatMap(s=>[[s*.36,-.60,.07],[s*.345,-.565,.075]]),{n:10,spread:.02,size:.0055,seed:23}),MAT.salt],
    ["Henger",hanger,MAT.wood],
    ["Underdress",under,UNDER],
    ["Vann i drakta",at(lathe([[0,-.64],[.096,-.57],[.118,-.44],[.09,-.38],[0,-.375]],{seg:36,round:.01}),{s:[1,1,DEEP]}),{color:"#4fa9d8",roughness:.2,opacity:.8}],
    ["Fuktflekk",patch,{color:"#0c2c42",roughness:.3}],
    ["Merke",ring,MAT.orange],
    ["Drypp",drops([[-.36,-.70,.07],[.36,-.70,.07],[-.12,-1.46,.1],[.13,-1.47,.1],[-.37,-.78,.07]],.014),MAT.drop],
    ["Dusj",H.shower([.30,.16,.28],[-.55,-.6,-.55]),MAT.chrome]
  ].map(([name,geometry,style])=>[name,geometry.clone().translate(0,.55,0),style]));
}

/* ================= a wrist seal on its sleeve, lying on the bench; the arm points towards +x ================= */
const X=[1,0,0];
const along=(profile,x=0,seg=56,round=.002)=>aim(lathe(profile,{seg,round}),X,[x,0,0]);
const hoop=(x,r,thick=.003,seg=64)=>torus(r,thick,{seg,side:8}).rotateY(PI/2).translate(x,0,0);
{
  // Radius of the sleeve and of the seal by distance along the arm (seal from 0, its free end at .15).
  const sleeve=along([[.066,-.30],[.075,-.30],[.062,-.04],[.047,.012],[.042,.012],[.055,-.04],[.066,-.30]]);
  const seal=(from,r0=.048,r1=.031,long=.14)=>along([[r0,0],[r0+.0022,0],[.041,.035],[r1+.0025,.09],[r1+.0022,long],[r1,long],[r1,.09],[.039,.035],[r0,0]],from,56,.001);
  const ribs=(from)=>join([.105,.118,.131].map(k=>hoop(from+k,.0335,.0011)));
  const old=join(seal(0),ribs(0));
  const cone=along([[0,-.16],[.040,-.155],[.050,.0],[.037,.04],[.027,.17],[0,.175]],0,44,.006);
  const tapeOn=join(along([[.0505,-.015],[.0515,-.015],[.042,.035],[.041,.035],[.0505,-.015]],0,44,.0005));
  const stub=along([[.048,0],[.0505,0],[.0465,.018],[.044,.018],[.048,0]],0,56,.0005);
  const cut=[];for(let i=0;i<40;i+=2){const a=i/40*TAU;cut.push(at(rbox(.004,.004,.011,.001),{p:[.021,Math.sin(a)*.048,Math.cos(a)*.048],r:[-a,0,0]}))}
  const overlap=along([[.0512,-.004],[.0518,-.004],[.0466,.022],[.046,.022],[.0512,-.004]],0,56,.0002);
  const glue=(x0,x1,r0,r1,k=.0008)=>along([[r0,x0],[r0+k,x0],[r1+k,x1],[r1,x1],[r0,x0]],0,48,.0002);
  const scissors=(()=>{const bl=s=>join(tube([V(.022,.052+s*.002,.012),V(.045,.085+s*.012,.02),V(.07,.115+s*.024,.026)],.0038,{seg:16,side:8}),torus(.017,.0045).translate(.078,.128+s*.028,.026));return join(bl(1),bl(-1),at(ball(.006,10),{p:[.045,.085,.02]}))})();
  const paper=warp(D.refine(at(rbox(.04,.006,.055,.002),{p:[-.005,.057,.008]}),.008),p=>{p.y-=(p.z-.008)**2*6});
  const roller=join(aim(cyl(.02,.05,{seg:28,round:.005}),[0,0,1],[.02,.07,0]),tube([V(.02,.07,.028),V(.02,.085,.045),V(.06,.13,.055),V(.10,.165,.05)],.005,{seg:24,side:8}),aim(cyl(.011,.06,{seg:16,round:.004}),[.6,.55,-.08],[.12,.183,.047]),tube([V(.02,.07,-.028),V(.02,.07,.028)],.004,{seg:4,side:8}));
  const brush=join(tube([V(.008,.056,.01),V(.05,.11,.04),V(.10,.16,.06)],.007,{seg:20,side:10}),aim(lathe([[0,0],[.012,.004],[.009,.026],[0,.028]],{seg:16}),[.55,.75,.3],[-.008,.044,0]));
  const clock=H.clock([-.12,.15,0],.04);
  const stains=join([[.04,1.0,.6],[.07,.3,1],[.095,1.7,.7],[.055,2.2,.8],[.12,.8,.5]].map(([x,a,s])=>{const r=x<.09?.043-(x-.035)*.17:.0342;
    return at(ball(.009*s,10),{p:[x,Math.cos(a)*r,Math.sin(a)*r],r:[a,0,0],s:[1.5,.18,1]})}));
  const talc=salt(Array.from({length:16},(_,i)=>{const x=.035+(i%8)*.014,a=(i*2.4)%2.6-1.3,r=(x<.09?.044-(x-.035)*.17:.035)+.002;return [x,Math.cos(a)*r,Math.sin(a)*r]}),{n:14,spread:.008,size:.0016,seed:31});
  const jar=join(at(lathe([[0,0],[.028,.002],[.030,.07],[.020,.082],[.020,.095],[0,.096]],{seg:28,round:.006}),{p:[.10,.10,-.02],r:[0,0,2.35]}));
  const crack=join(tube([V(.085,.036,.012),V(.096,.035,.008),V(.102,.033,.015),V(.115,.033,.010)],.0016,{seg:30,side:6}),tube([V(.102,.033,.015),V(.108,.030,.021)],.0012,{seg:8,side:6}));
  const fold=tube([V(-.012,.051,.004),V(.004,.050,.012),V(.022,.044,.018),V(.036,.038,.022)],.0036,{seg:30,side:8});
  const bubbles=join([[.0,.055,.018,.006],[.012,.059,.008,.009],[-.008,.064,.022,.004],[.02,.056,.026,.005]].map(([x,y,z,r])=>at(ball(r,12),{p:[x,y,z]})));
  const hands=join(tube([V(.06,.035,0),V(.10,.085,.02),V(.14,.12,.05)],.006,{seg:16,side:8}),torus(.012,.0035).translate(.148,.128,.056));
  await D.write(H.out("mansjett"),[
    ["Erme",sleeve,SUIT],
    ["Mansjett",old,LATEX],
    ["Silikon",seal(0),SILICONE],
    ["Ny mansjett",join(seal(0,.0512,.0325),ribs(0)),{color:"#3c4a55",roughness:.5}],
    ["Gammel rest",stub,LATEX],
    ["Klipp",join(cut),MAT.red],
    ["Saks",scissors,MAT.metal],
    ["Kon",cone,MAT.wood],
    ["Kon teip",tapeOn,MAT.white],
    ["Overlapp",overlap,MAT.drop],
    ["Pussefelt",glue(-.004,.022,.0498,.0455,.0004),{color:"#9aa0a4",roughness:1}],
    ["Sandpapir",paper,MAT.rust],
    ["Lim",glue(-.004,.022,.0503,.046,.0012),{color:"#e0a84a",roughness:.2}],
    ["Pensel",brush,MAT.wood],
    ["Rull",roller,MAT.metal],
    ["Tettemasse",hoop(-.0035,.0532,.0024),MAT.orange],
    ["Fold",fold,MAT.red],
    ["Bobler",bubbles,SILICONE],
    ["Klokke",clock.face,MAT.white],["Viser",clock.hand,MAT.black],
    ["Flekker",stains,{color:"#c2b25a",roughness:.3}],
    ["Talkum",talc,MAT.salt],
    ["Talkumboks",jar,MAT.white],
    ["Sprekk",crack,MAT.red],
    ["Dra",hands,MAT.orange],
    ["Ringer",join(hoop(.107,.0335,.0016),hoop(.121,.0335,.0016)),MAT.orange],
    ["Dusj",H.shower([.13,.17,.06],[-.45,-1,-.25]),MAT.chrome]
  ]);
}

/* ================= the zipper, close up: it lies flat, running along x ================= */
{
  const cloth=warp(D.refine(at(H.shape(.62,.30,.03,.012),{p:[0,-.006,0]}),.02),p=>{p.y+=Math.sin(p.x*23)*.002*Math.min(1,Math.abs(p.z)*12)});
  const tapes=join([-1,1].map(s=>at(rbox(.54,.008,.032,.003),{p:[0,.002,s*.026]})));
  const teeth=(skip=[],bent=-1)=>{const list=[];
    for(let i=0;i<50;i++){const x=-.245+i*.01,s=i%2?1:-1;
      if(skip.includes(i))continue;
      list.push(at(rbox(.008,.012,.026,.0026),{p:[x,.010,s*(i===bent?.02:.006)],r:[0,i===bent?.55:0,i===bent?.25:0]}))}
    return join(list)};
  const good=teeth(),hurt=teeth([33,35],18);
  const stops=join([-.262,.262].map(x=>at(rbox(.024,.018,.046,.006),{p:[x,.011,0]})));
  const slider=join(at(rbox(.036,.022,.05,.008),{p:[.235,.022,0]}),torus(.017,.0042).rotateX(PI/2).translate(.268,.028,0));
  const stick=join(aim(cyl(.017,.085,{seg:24,round:.008}),[.35,1,.35],[.01,.066,.02]),aim(cyl(.019,.04,{seg:24,round:.004}),[.35,1,.35],[.025,.108,.035]));
  const wax=join([-1,1].map(s=>at(rbox(.27,.002,.009,.001),{p:[-.115,.0172,s*.008]})));
  const lumps=join(Array.from({length:16},(_,i)=>at(ball(.008+(i%3)*.002,10),{p:[-.16+i*.021,.019,((i*7)%5-2)*.008],s:[1.4,.55,1]})));
  const sand=salt(Array.from({length:16},(_,i)=>[-.16+i*.021,.027,((i*3)%5-2)*.006]),{n:5,spread:.008,size:.0028,seed:41});
  const white=salt(Array.from({length:14},(_,i)=>[-.19+i*.029,.020,((i*3)%5-2)*.004]),{n:8,spread:.009,size:.0034,seed:42});
  const brushHead=join(at(rbox(.07,.018,.024,.006),{p:[0,.056,0]}),Array.from({length:21},(_,i)=>at(cyl(.0016,.03,{seg:6}),{p:[-.03+(i%7)*.01,.033,((i/7|0)-1)*.007]})),tube([V(.03,.058,0),V(.09,.085,.03),V(.14,.12,.05)],.008,{seg:16,side:10}));
  const dropper=join(drop(V(-.262,.038,0),.01),aim(lathe([[0,0],[.004,.004],[.009,.03],[.016,.04],[.016,.09],[0,.095]],{seg:20,round:.004}),[-.35,1,.2],[-.268,.058,.004]));
  const glass=join(torus(.052,.007,{seg:40,side:8}).rotateX(PI/2).translate(-.06,.075,0),tube([V(-.02,.075,.036),V(.05,.07,.10)],.009,{seg:8,side:10}));
  const tear=join(tube([V(.035,.0068,.026),V(.052,.0068,.034),V(.048,.0068,.042),V(.066,.0068,.05)],.0022,{seg:30,side:6}),[0,1,2,3,4].map(i=>tube([V(.09+i*.006,.006,.041),V(.092+i*.008,.012,.056+(i%2)*.006)],.0008,{seg:6,side:5})));
  const foam=join(Array.from({length:44},(_,i)=>at(ball(.005+(i%4)*.0022,8),{p:[-.25+((i*37)%50)*.01,.022+(i%3)*.003,((i*13)%7-3)*.006]})));
  const big=join([[-.262,.05,.0,.015],[-.243,.075,.012,.022],[-.275,.092,-.012,.012],[-.25,.11,.004,.017]].map(([x,y,z,r])=>at(ball(r,14),{p:[x,y,z]})));
  const ringOn=x=>torus(.032,.0042,{seg:36,side:8}).rotateX(PI/2).translate(x,.02,0);
  await D.write(H.out("glidelas"),[
    ["Stoff",cloth,SUIT],["Bånd",tapes,TRIM],
    ["Tenner",good,MAT.brass],["Skadde tenner",hurt,MAT.brass],
    ["Plasttenner",join([-1,1].map(s=>at(rbox(.50,.012,.012,.005),{p:[0,.012,s*.0075]}))),{color:"#1c1f23",roughness:.35}],
    ["Endestopp",stops,MAT.brass],["Glider",slider,MAT.brass],
    ["Voks",stick,MAT.orange],["Voksstripe",wax,{color:"#f2e2b8",roughness:.25}],
    ["Voksklumper",lumps,{color:"#e8d8ac",roughness:.6}],["Sand",sand,MAT.rust],
    ["Salt",white,MAT.salt],
    ["Børste",brushHead,MAT.wood],
    ["Smøring",dropper,MAT.drop],
    ["Lupe",glass,MAT.wheel],
    ["Bøyd",ringOn(-.065),MAT.red],["Mangler",ringOn(.095),MAT.red],
    ["Rift",tear,MAT.red],
    ["Skum",foam,{color:"#eef7fb",roughness:.4,opacity:.75}],
    ["Lekkbobler",big,{color:"#cfeeff",roughness:.1,opacity:.6}],
    ["Teip",at(rbox(.17,.007,.075,.002),{p:[.01,.022,0],r:[0,.12,0]}),{color:"#9ba3a8",roughness:.5}],
    ["Kryss",H.cross([.01,.09,.0],.03),MAT.red],
    ["Hake",H.tick([.0,.11,0],.045),MAT.green]
  ]);
}
