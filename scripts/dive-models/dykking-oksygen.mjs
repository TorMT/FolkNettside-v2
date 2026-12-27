// The oxygen kit of the first aid page: node scripts/dive-models/dykking-oksygen.mjs
// The cylinder with its valve and regulator stands at the origin, facing +Z. The masks and the small
// case are modelled round their own origin, and the page puts them where they belong: a mask has its
// face edge at y=0, rises along +Y, and the bridge of the nose toward +X.
import * as D from "./deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,curve,LOOK}=D;
const PI=Math.PI;

const white={color:"#f1f5f6",roughness:.35,metalness:.15},brass={color:"#b9a36a",metalness:.6,roughness:.35};
const green={color:"#3f8f6a",roughness:.5},mint={color:"#7fe0a8",roughness:.55},clear={color:"#cfeaf6",roughness:.25};
const face={color:"#20272c",roughness:.4},shellStyle={color:"#2f6b50",roughness:.6};

/* 2 litre cylinder, white all over */
const body=lathe([[0,0],[.048,0],[.056,.012],[.056,.29],[.052,.325],[.036,.35],[.018,.36],[.018,.385],[0,.385]],{seg:40,round:.006});
const valveBody=join(at(cyl(.016,.05),{p:[0,.41,0]}),at(cyl(.011,.03),{p:[0,.444,0]}),aim(cyl(.012,.03),[0,0,1],[0,.42,.022]));
/* The hand wheel, round its own axis so the page can turn it. */
const knob=join(lathe([[0,0],[.028,0],[.032,.008],[.032,.022],[.026,.03],[0,.03]],{seg:28,round:.004}),
  [0,1,2,3,4,5,6,7].map(i=>at(cyl(.005,.022),{p:[Math.sin(i*PI/4)*.031,.015,Math.cos(i*PI/4)*.031]})));
const regulator=join(
  at(rbox(.085,.06,.05,.012),{p:[0,.42,.058]}),
  aim(cyl(.008,.03),[0,-1,0],[0,.378,.06]),           // barbed outlet, constant flow
  aim(cyl(.011,.022),[1,-.4,.2],[.048,.398,.062]));   // quick coupling for the demand valve
const gauge=join(aim(cyl(.03,.022,{seg:28}),[0,0,1],[-.05,.445,.085]),aim(torus(.028,.004),[0,1,0],[-.05,.445,.097]));
const dial=aim(cyl(.025,.003,{seg:28}),[0,0,1],[-.05,.445,.097]);
const needle=join(at(rbox(.004,.02,.002,.0008),{p:[0,.008,0]}),aim(cyl(.0045,.004),[0,0,1]));
const flow=join(aim(cyl(.022,.022,{seg:28}),[0,0,1]),[0,1,2,3,4,5].map(i=>aim(cyl(.0045,.022),[0,0,1],[Math.sin(i*PI/3)*.022,Math.cos(i*PI/3)*.022,0])));
const flowMark=at(rbox(.004,.014,.003,.001),{p:[0,.01,.012]});

/* a coil of oxygen hose */
const coil=[];
for(let i=0;i<=54;i++){const a=i/54*2*PI*3,r=.062+i/54*.006;coil.push([Math.cos(a)*r,.007+i/54*.022,Math.sin(a)*r])}
const hoseCoil=tube(coil,.0065,{seg:200,side:8});

/* an oronasal cup: rounded triangle, narrow at the nose (+X) */
function cup(scale,height,{steps=40,rings=8}={}){
  const positions=[],index=[];
  for(let j=0;j<=rings;j++){
    const t=j/rings,shrink=Math.cos(t*PI*.43),y=height*Math.sin(t*PI/2);
    for(let i=0;i<steps;i++){
      const a=i/steps*2*PI,c=Math.cos(a),s=Math.sin(a);
      const width=.043*(1-.38*Math.max(0,c));
      positions.push((c*.058*shrink+.004*t)*scale,y*scale,s*width*shrink*scale);
    }
  }
  for(let j=0;j<rings;j++)for(let i=0;i<steps;i++){
    const a=j*steps+i,b=j*steps+(i+1)%steps,c=a+steps,d=b+steps;
    index.push(a,c,b,b,c,d);
  }
  const top=positions.length/3;positions.push(.004*scale,height*1.02*scale,0);
  for(let i=0;i<steps;i++)index.push(rings*steps+i,top,rings*steps+(i+1)%steps);
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));g.setIndex(index);
  return g;
}
const rim=(scale,thick)=>{
  const points=[];
  for(let i=0;i<32;i++){const a=i/32*2*PI,c=Math.cos(a);points.push([c*.058*scale,.003,Math.sin(a)*.043*(1-.38*Math.max(0,c))*scale])}
  return tube(points,thick,{closed:true,seg:64,side:8});
};
/* reservoir mask: cup, soft edge, inlet below the chin with its one way valve */
const reservoir=join(cup(1,.058),aim(cyl(.014,.032),[-1,.25,0],[-.055,.026,0]));
const reservoirEdge=join(rim(1,.005),[-1,1].map(s=>at(cyl(.011,.006),{p:[-.004,.038,s*.03],r:[s*.9,0,0]})));
/* the bag hangs from the origin toward -X and lies on its back */
const bag=at(lathe([[0,0],[.014,.002],[.02,.02],[.052,.06],[.056,.13],[.04,.165],[0,.17]],{seg:28,round:.012}),{r:[0,0,PI/2],s:[1,1,.5]});

const demandCup=join(cup(1,.05),rim(1,.006));
const demandValve=join(lathe([[0,0],[.018,0],[.018,.015],[.038,.022],[.038,.05],[.024,.062],[0,.064]],{seg:32,round:.006}),aim(cyl(.01,.03),[-1,0,0],[-.048,.036,0]));
const button=at(cyl(.017,.01),{p:[0,.067,0]});

const pocket=join(cup(1.02,.045),rim(1.02,.007),aim(cyl(.01,.018),[-.5,.8,0],[-.04,.035,0]));
const pocketValve=join(at(cyl(.016,.03),{p:[.004,.06,0]}),aim(cyl(.012,.035),[1,.3,0],[.022,.078,0]));

/* open case base that the small parts lie in */
const caseBase=join(at(rbox(.46,.012,.3,.005),{p:[0,.006,0]}),
  [-1,1].map(s=>at(rbox(.46,.05,.012,.005),{p:[0,.028,s*.147]})),[-1,1].map(s=>at(rbox(.012,.05,.3,.005),{p:[s*.227,.028,0]})));
const handle=tube([[-.06,.035,.155],[-.05,.035,.185],[.05,.035,.185],[.06,.035,.155]],.008,{seg:32});

await D.write(new URL("../../assets/models/dykking-oksygen.glb",import.meta.url).pathname,[
  ["Flaske",body,white],
  ["Ventil",valveBody,LOOK.chrome],
  ["Kran",knob,green],
  ["Regulator",regulator,brass],
  ["Manometer",gauge,LOOK.chrome],
  ["Skive",dial,white],
  ["Viser",needle,LOOK.accent],
  ["Flowvelger",flow,face],
  ["Flowmerke",flowMark,white],
  ["Slange",hoseCoil,mint],
  ["Reservoarmaske",reservoir,clear],
  ["Maskekant",reservoirEdge,mint],
  ["Pose",bag,{color:"#bfe9d6",roughness:.5}],
  ["Demandmaske",demandCup,clear],
  ["Demandventil",demandValve,face],
  ["Demandknapp",button,LOOK.accent],
  ["Lommemaske",pocket,clear],
  ["Enveisventil",pocketValve,{color:"#3b7ea6",roughness:.5}],
  ["Koffert",caseBase,shellStyle],
  ["Koffertgrep",handle,face]
]);
