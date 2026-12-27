// A back mounted rebreather with see-through loop: node scripts/dive-models/dykking-rebreather.mjs
// (lib.mjs needs three and @gltf-transform where Node can find them.)
import {THREE,V,join,at,lathe,cyl,torus,ball,rbox,tube,curve,write,look} from "./lib.mjs";
import {MOUTH,CANISTER,LUNG,TANK,PATHS,SENSORS,VENT} from "../../src/dykking/rebreather-model.js";

const glass={color:"#bfe6f2",roughness:.25,opacity:.17};
const hoseSkin={color:"#8fb4c6",roughness:.45,opacity:.24};
const bag={color:"#6f97ad",roughness:.6,opacity:.28};
const green={color:"#3fae7a",roughness:.4,metalness:.2},orange={color:"#e8923c",roughness:.4,metalness:.2};

/** A hose with soft rings, open at both ends. */
function ribbed(points,radius,{rings=22,side=20}={}){
  const path=curve(points.map(p=>V(...p))),length=path.getLength(),n=Math.round(length*rings*8),g=new THREE.TubeGeometry(path,n,radius,side,false);
  const p=g.getAttribute("position"),centre=V(),v=V();
  for(let i=0;i<=n;i++){
    path.getPointAt(i/n,centre);
    const k=1+.13*Math.cos(i/n*length*rings*Math.PI*2);
    for(let j=0;j<=side;j++){const at_=i*(side+1)+j;v.fromBufferAttribute(p,at_).sub(centre).multiplyScalar(k).add(centre);p.setXYZ(at_,v.x,v.y,v.z)}
  }
  g.computeVertexNormals();
  return g;
}
const line=(points,radius)=>tube(points.map(p=>V(...p)),radius,{seg:48,side:12});
const collar=(p,towards,radius)=>{
  const g=cyl(radius,.022,{round:.004});
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(...towards).sub(V(...p)).normalize()));
  return at(g,{p});
};
const ends=(name,radius)=>{const list=PATHS[name];return [collar(list[0],list[1],radius),collar(list.at(-1),list.at(-2),radius)]};

/* mouthpiece: a see-through T with a one-way valve on each side and a rubber bite behind */
const [mx,my,mz]=MOUTH;
const barrel=at(cyl(.032,.1,{round:.008,seg:40}),{p:MOUTH,r:[0,0,Math.PI/2]});
const flap=x=>[at(torus(.023,.0028),{p:[mx+x,my,mz],r:[0,Math.PI/2,0]}),at(ball(.021),{p:[mx+x-.004,my,mz],s:[.14,1,1]})];
const bite=join(at(cyl(.019,.035,{round:.004}),{p:[mx,my,mz-.042],r:[Math.PI/2,0,0]}),at(rbox(.056,.026,.012,.005),{p:[mx,my,mz-.062]}));
const knob=join(at(cyl(.013,.02,{round:.004}),{p:[mx,my+.038,mz]}),at(rbox(.012,.012,.042,.004),{p:[mx,my+.05,mz]}));

/* counterlungs: soft flat bags with a webbed edge */
function lung(x){
  const [a,b]=LUNG.r,h=LUNG.y[1]-LUNG.y[0],mid=(LUNG.y[0]+LUNG.y[1])/2;
  const profile=[[0,-h/2],[a*.55,-h/2+.004],[a,-h/2+.045],[a*1.04,0],[a,h/2-.045],[a*.55,h/2-.004],[0,h/2]];
  return at(lathe(profile,{round:.02,seg:48}),{p:[x,mid,LUNG.z],s:[1,1,b/a]});
}
const lungSeam=x=>{
  const [a]=LUNG.r,[y0,y1]=LUNG.y;
  return tube([[-.6,y0+.008],[-1,y0+.05],[-1.02,(y0+y1)/2],[-1,y1-.05],[-.6,y1-.008],[.6,y1-.008],[1,y1-.05],[1.02,(y0+y1)/2],[1,y0+.05],[.6,y0+.008]].map(([k,y])=>V(x+k*a,y,LUNG.z)),.0045,{closed:true,seg:96,side:8});
};

/* canister, lime and head */
const {r,z}=CANISTER,[cy0,cy1]=CANISTER.y;
const shell=at(lathe([[r*.5,cy0],[r*.96,cy0+.006],[r,cy0+.03],[r,cy1-.012],[r*.96,cy1]],{round:.012,seg:64}),{p:[0,0,z]});
const rims=join([cy0+.028,cy0+.055,cy1-.03].map(y=>at(torus(r+.001,.0055,{seg:64}),{p:[0,y,z],r:[Math.PI/2,0,0]})));
const granules=[];
let seed=11;const random=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(let y=cy0+.052;y<cy1-.038;y+=.017)for(let ring=0;ring<4;ring++){
  const radius=.018+ring*.021,count=Math.max(1,Math.floor(radius*2*Math.PI/.022));
  for(let i=0;i<count;i++){
    const a=(i+random()*.5)/count*Math.PI*2,g=new THREE.IcosahedronGeometry(.0072+random()*.0018,0);
    granules.push(at(g,{p:[Math.sin(a)*radius,y+random()*.006,z+Math.cos(a)*radius],r:[random()*3,random()*3,0]}));
  }
}
const screens=join([cy0+.04,cy1-.028].map(y=>[at(torus(r-.008,.003,{seg:48}),{p:[0,y,z],r:[Math.PI/2,0,0]}),
  [-.05,0,.05].map(x=>at(cyl(.0016,Math.sqrt((r-.008)**2-x*x)*2,{seg:8}),{p:[x,y,z],r:[Math.PI/2,0,0]}))]));
const head=at(lathe([[r*1.03,cy1],[r*1.04,cy1+.012],[r*.98,cy1+.052],[r*.7,cy1+.072],[0,cy1+.076]],{round:.014,seg:64}),{p:[0,0,z]});
const headRing=at(torus(r*1.035,.008,{seg:64}),{p:[0,cy1+.004,z],r:[Math.PI/2,0,0]});
const sensors=join(SENSORS.map(p=>[at(cyl(.0145,.034,{round:.004}),{p}),at(cyl(.007,.012),{p:[p[0],p[1]+.022,p[2]]})]));
const faces=join(SENSORS.map(p=>at(cyl(.0105,.004),{p:[p[0],p[1]-.019,p[2]]})));

/* cylinders */
function tank(x){
  const {r,z}=TANK,[y0,y1]=TANK.y;
  return at(lathe([[0,y0],[r*.92,y0+.004],[r,y0+.03],[r,y1-.075],[r*.82,y1-.035],[.018,y1-.014],[.016,y1],[0,y1]],{round:.022,seg:48}),{p:[x,0,z]});
}
const valve=(x,side)=>join(
  at(rbox(.04,.034,.034,.009),{p:[x,TANK.y[1]+.014,TANK.z]}),
  at(cyl(.017,.022,{round:.004}),{p:[x+side*.033,TANK.y[1]+.014,TANK.z],r:[0,0,Math.PI/2]}));
const solenoid=join(at(rbox(.04,.032,.032,.008),{p:[-.1,.01,-.13]}),at(cyl(.009,.024),{p:[-.1,.034,-.13]}));

/* plate behind it all, and the two straps over the shoulders */
const plate=join(at(rbox(.25,.4,.012,.006),{p:[0,-.19,-.232]}),[-.33,-.07].map(y=>at(torus(r+.007,.006,{seg:64}),{p:[0,y,z],r:[Math.PI/2,0,0],s:[1,1,1]})));

/* open circuit: a second stage in the mouth */
const second=join(at(lathe([[0,-.03],[.034,-.028],[.043,-.012],[.043,.012],[.034,.028],[0,.03]],{round:.01,seg:40}),{p:[mx,my,mz+.012],r:[Math.PI/2,0,0]}),
  at(cyl(.012,.03),{p:[mx+.045,my,mz+.008],r:[0,0,Math.PI/2]}));

await write(new URL("../../assets/models/dykking-rebreather.glb",import.meta.url).pathname,[
  ["Munnstykke",barrel,glass],["Bittestykke",bite,look.rubber],["Vrider",knob,look.accent],
  ["Ventil ut",flap(-.031),look.white],["Ventil inn",flap(.031),look.white],
  ["Utpustslange",ribbed(PATHS.exhale,.022),hoseSkin],["Utpustkoblinger",ends("exhale",.027),look.dark],
  ["Innpustslange",ribbed(PATHS.inhale,.022),hoseSkin],["Innpustkoblinger",ends("inhale",.027),look.dark],
  ["Utpustlunge",lung(-LUNG.x),bag],["Utpustsøm",lungSeam(-LUNG.x),look.shell],
  ["Innpustlunge",lung(LUNG.x),bag],["Innpustsøm",lungSeam(LUNG.x),look.shell],
  ["Overtrykksventil",join(at(cyl(.024,.02,{round:.006}),{p:VENT,r:[0,0,Math.PI/2]}),at(cyl(.011,.014),{p:[VENT[0]-.015,VENT[1],VENT[2]],r:[0,0,Math.PI/2]})),look.metal],
  ["Slange til kalken",ribbed(PATHS.toCanister,.019),hoseSkin],["Slange fra kalken",ribbed(PATHS.fromCanister,.019),hoseSkin],
  ["Kalkbeholder",shell,glass],["Beholderringer",rims,look.metal],["Rister",screens,look.dark],
  ["Kalk",granules,{color:"#e9e2d2",roughness:.9,opacity:.22}],
  ["Lokk",head,glass],["Lokkring",headRing,look.metal],["Sensorer",sensors,look.brass],["Sensorflater",faces,look.accent],
  ["Oksygenflaske",tank(-TANK.x),green],["Oksygenventil",valve(-TANK.x,-1),look.metal],["Oksygenslange",line(PATHS.oxygen,.007),{color:"#2f9467",roughness:.5}],
  ["Magnetventil",solenoid,look.metal],
  ["Fortynnerflaske",tank(TANK.x),orange],["Fortynnerventil",valve(TANK.x,1),look.metal],["Fortynnerslange",line(PATHS.diluent,.007),{color:"#b9742f",roughness:.5}],
  ["Bakplate",plate,look.plastic],
  ["Andretrinn",second,look.plastic],["Pusteslange",line(PATHS.open,.009),{color:"#4d6170",roughness:.6,opacity:.55}]
]);
