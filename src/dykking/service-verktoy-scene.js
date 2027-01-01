// What the 3D shows for a printable tool: where the caliper goes, the tool with the reader's numbers on the
// mat, its test piece, and a tool that fits the drawn regulator doing its step. Same bench, engine and
// camera work as the rest of the service guide. Scene positions are metres; the solids are millimetres.
import {SECONDS} from "./service-modeller.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {SCENES,MODEL,PARTS1,PARTS2} from "./service-scener.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {extrude,loft,merge,arc,rect,circle} from "./service-verktoy-mesh.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {solids,valid,hookSize,faceSize,cradleSize,jawSize,pinSize,seatSize,standSize,pegAt,pocketAt,plates,TRAY1,TRAY2,TAGS} from "./service-verktoy-former.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

const TOP=-.121,MID=[.01,.055];   // the face and the middle of the mat
const PLA={color:0xe07a1c,metalness:0,roughness:.62};
const STEEL={color:0xaab6be,metalness:.75,roughness:.35},DARK={color:0x2b343b,roughness:.6},BLACK={color:0x07090a,roughness:.9};
const MAT="Matte",NAME="Utskrift";
const nb=(v,d=1)=>Number(v).toLocaleString("nb-NO",{maximumFractionDigits:d});

function geometry(T,{v,f},matrix){
  const flat=new Float32Array(f.length*9);
  let at=0;
  for(const face of f)for(const i of face){flat.set(v[i],at);at+=3}
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.BufferAttribute(flat,3));
  g.computeVertexNormals();
  if(matrix)g.applyMatrix4(matrix);
  return g;
}
/** Matrix from millimetres to metres: the images of the print axes x, y, z, and where the origin goes. */
const place=(T,x,y,z,origin=[0,0,0])=>new T.Matrix4().makeBasis(...[x,y,z].map(a=>new T.Vector3(...a).multiplyScalar(.001))).setPosition(...origin);
/** Lying on the mat as it is printed: print z up. */
const lying=(T,cx=0,cy=0,lift=0)=>place(T,[1,0,0],[0,0,-1],[0,1,0],[MID[0]-cx*.001,TOP+lift,MID[1]+cy*.001]);

const bounds=meshes=>{
  const min=[1e9,1e9,1e9],max=[-1e9,-1e9,-1e9];
  for(const m of meshes)for(const p of m.v)for(let d=0;d<3;d++){min[d]=Math.min(min[d],p[d]);max[d]=Math.max(max[d],p[d])}
  return {min,max,size:max.map((v,d)=>v-min[d]),mid:max.map((v,d)=>(v+min[d])/2)};
};

/* The numbers written beside the tool on the mat: [text, [x,y,z] in print millimetres]. */
const LABELS={
  kappe:(p,c)=>{const s=hookSize(p,c);return [[`Innvendig ${nb(2*s.ri)} mm`,[-s.ri*.2,-s.ri*.98,s.pin]],[`Tapp ${nb(s.pin)} mm`,[s.pin/2,s.ri-s.reach,s.pin]]]},
  front:(p,c)=>{const s=faceSize(p,c);return [[`Sirkel ${nb(p.bcd)} mm`,[s.bcd*.87,-s.bcd*.5,s.plate]],[`Knast ${nb(s.w)} × ${nb(s.l)} × ${nb(p.height)} mm`,[0,s.bcd,s.plate+p.height]]]},
  vugge:(p,c)=>[[`Innvendig ${nb(2*cradleSize(p,c).ri)} mm`,[-cradleSize(p,c).ri,0,4+p.wall]]],
  bakker:(p,c)=>{const s=jawSize(p,c);return [[`Bredde ${nb(p.width,0)} mm`,[s.thick,0,p.width/2]],[`Spor ${nb(2*s.r)} mm`,[s.thick-s.deep,s.vc,p.width]]]},
  pirk:p=>[[`Spiss ${nb(Math.min(7,Math.max(2,p.cord*1.5)))} mm`,[0,0,1]]],
  pinne:(p,c)=>[[`Diameter ${nb(pinSize(p,c).d)} mm`,[p.reach/2,0,pinSize(p,c).d]]],
  sete:(p,c)=>{const s=seatSize(p,c);return [[`Blad ${nb(s.bladeW)} × ${nb(s.bladeT)} mm`,[0,0,s.bladeT]]]},
  brett1:p=>[[`Rom ${nb(p.pw,0)} × ${nb(p.pd,0)} mm`,[0,0,p.ph]]],
  brett2:p=>[[`Rom ${nb(p.pw,0)} × ${nb(p.pd,0)} mm`,[0,0,p.ph]]],
  stativ:p=>[[`Pigg ${nb(p.peg)} mm`,[...pegAt(p,0),5+p.tall]]],
  etiketter:p=>[[`${nb(p.width,0)} × ${nb(p.height,0)} mm`,[p.width/2+2,1.5*(p.height+4),2]]]
};

LABELS.klemme=LABELS.kappe;
/** Several plates stand in a row from the back of the mat to the front. */
const spread=(list)=>{
  if(list.length<2)return list.map(([,m])=>({mesh:m,dy:0}));
  const sizes=list.map(([,m])=>bounds([m]));
  const total=sizes.reduce((sum,b)=>sum+b.size[1]+10,-10);
  let at=total/2;
  return list.map(([,m],i)=>{const b=sizes[i],dy=at-b.max[1];at-=b.size[1]+10;return {mesh:m,dy}});
};
function solo(T,engine,tool,values,clearance,part){
  const list=solids(tool,values,clearance,part),p=valid(tool,values);
  const laid=spread(list),all=laid.map(({mesh,dy})=>({v:mesh.v.map(([x,y,z])=>[x,y+dy,z]),f:mesh.f}));
  const whole=merge(all),b=bounds([whole]);
  // The tool lies in the middle of the mat, turned so that a long one runs across the picture.
  const turned=b.size[1]>b.size[0]*1.3&&list.length===1;
  const m=turned?place(T,[0,0,1],[1,0,0],[0,1,0],[MID[0]-b.mid[1]*.001,TOP,MID[1]-b.mid[0]*.001]):lying(T,b.mid[0],b.mid[1]);
  engine.add(NAME,[{geometry:geometry(T,whole,m),...PLA}]);
  const at=xyz=>new T.Vector3(...xyz).applyMatrix4(m).toArray();
  const w=(turned?b.size[1]:b.size[0])*.001,d=(turned?b.size[0]:b.size[1])*.001,h=b.size[2]*.001;
  const room=Math.max(.012,Math.max(w,d)*.06);
  return {studio:true,have:[MAT,NAME],hold:.01,
    cam:{az:part==="prove"?-18:0,el:46,pad:1.08,min:.09,box:[[MID[0]-w/2-room,TOP,MID[1]-d/2-room],[MID[0]+w/2+room,TOP+h,MID[1]+d/2+room]]},
    tag:part==="prove"?[{part:NAME,text:"Prøvebit: sjekk passformen før du skriver ut hele"}]:(tool.label||LABELS[tool.id])(p,clearance).map(([text,xyz],i)=>({part:`l${i}`,text,pos:at(xyz)}))};
}

/* ---------- where to measure ---------- */
/** A caliper: its faces meet `span` mm apart along x, the jaws point down (-y) to y=0, the beam at `high`. */
function caliper(span,high,inside){
  const L=span,t=inside?Math.min(3,Math.max(.5,span*.42)):3,H=high,bar=inside?-1:1;
  const jaw=side=>{
    const x0=side*L/2,x1=x0+side*bar*t;
    // A blade that narrows towards the tip, so that the point of contact is easy to see.
    const out=[[x0,-2],[x0+side*bar*.9,-2],[x1,6],[x1,H+4],[x0,H+4]];
    return extrude({outline:out,z0:-1.5,z1:1.5,bevel:.35});
  };
  const beam=extrude({outline:rect((L/2+30-L/2-6)/2,H+1,L+36,6,1.5),z0:-3.4,z1:-1.6,bevel:.4});
  const head=extrude({outline:rect(L/2+t+11,H+1,12,13,3),z0:-4,z1:2,bevel:1});
  const marks=Array.from({length:Math.floor((L+30)/4)},(_,i)=>extrude({outline:rect(-L/2+i*4,H+2.6,.5,i%5?1.8:3),z0:-1.6,z1:-1.3}));
  return {steel:merge(beam,jaw(-1),jaw(1)),head,marks:merge(marks)};
}
/** A depth rod reaching `deep` mm down to y=0, with the end of the beam resting on the face above. */
function depthGauge(deep){
  const rod=extrude({outline:rect(0,deep/2+4,Math.min(1.6,Math.max(.6,deep*.15)),deep+8,.2),z0:-.5,z1:.5,bevel:.2});
  const beam=extrude({outline:rect(0,deep+24,9,48,2),z0:-1.6,z1:1.6,bevel:.6});
  return {steel:merge(beam,rod),head:extrude({outline:rect(0,deep+30,15,13,3),z0:-2.5,z1:2.5,bevel:1})};
}
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],NX=[-1,0,0];
/* Per tool and field: the part, the point measured (metres, as mounted), the direction between the jaws (u),
   the way out to the beam (v), the size on the drawn regulator (mm), and what marks a hole or a slot. */
const WHERE={
  kappe:{d:{part:"Endekappe",mid:[-.047,0,0],u:Z,v:Y,span:57},
    hole:{part:"Endekappe",mid:[-.047,.0283,0],u:Z,v:Y,span:4,inside:true,hole:4},
    depth:{part:"Endekappe",mid:[-.047,.0255,0],u:Z,v:Y,span:3,deep:true,hole:4}},
  klemme:{d:{part:"Membranklemme",mid:[-.02,0,0],u:Z,v:Y,span:47},
    hole:{part:"Membranklemme",mid:[-.02,.0237,0],u:Z,v:Y,span:4,inside:true,hole:4},
    depth:{part:"Membranklemme",mid:[-.02,.0207,0],u:Z,v:Y,span:3,deep:true,hole:4}},
  front:{bcd:{part:"Frontdeksel",mid:[0,0,.0338],u:X,v:Z,span:72,notch:[[.036,0],[-.036,0]]},
    width:{part:"Frontdeksel",mid:[.036,0,.0338],u:X,v:Z,span:5,inside:true,notch:[[.036,0]]},
    len:{part:"Frontdeksel",mid:[.036,0,.0338],u:Y,v:Z,span:9,inside:true,notch:[[.036,0]]},
    height:{part:"Frontdeksel",mid:[.036,0,.0305],u:X,v:Z,span:3.5,deep:true,notch:[[.036,0]]},
    hole:{part:"Dusjknapp",mid:[0,0,.031],u:X,v:Z,span:48,also:["Frontdeksel"]}},
  vugge:{d:{part:"Frontdeksel",mid:[0,0,.022],u:X,v:Z,span:96}},
  bakker:{width:{part:"Skrustikke",mid:[.021,-.026,-.089],u:Z,v:Y,span:28,also:["Skrustikke skrue"]},
    height:{part:"Skrustikke",mid:[.005,-.036,-.075],u:Y,v:NX,span:30,also:["Skrustikke skrue"]},
    groove:{part:"Arbeidshåndtak",mid:[.064,0,0],u:Z,v:Y,span:18}},
  pirk:{cord:{part:"O-ring endekappe",mid:[-.039,.0222,0],u:X,v:Y,span:2.6}},
  pinne:{bore:{part:"Ventilrør",mid:[-.038,0,0],u:Y,v:NX,span:16,inside:true},
    reach:{part:"Ventilrør",mid:[-.007,0,0],u:Y,v:NX,span:31,deep:true}},
  sete:{slot:{part:"Krone",mid:[-.0522,0,0],u:Z,v:NX,span:1.6,inside:true,slot:[1.6,6]},
    slotLength:{part:"Krone",mid:[-.0522,0,0],u:Y,v:NX,span:6,inside:true,slot:[1.6,6]},
    slotDepth:{part:"Krone",mid:[-.0505,0,0],u:Z,v:NX,span:1.6,deep:true,slot:[1.6,6]},
    bore:{part:"Ventilrør",mid:[-.038,0,0],u:Y,v:NX,span:16,inside:true}},
  brett1:{pw:{part:"Endekappe",mid:[-.046,0,0],u:Z,v:Y,span:57},pd:{part:"Endekappe",mid:[-.046,0,0],u:Y,v:Z,span:57}},
  brett2:{pw:{part:"Dusjknapp",mid:[0,0,.03],u:X,v:Z,span:48},pd:{part:"Dusjknapp",mid:[0,0,.03],u:Y,v:Z,span:48}}
};
const whereOf=(tool,key)=>(tool.where||WHERE[tool.id])?.[key];
export const measured=(tool,key)=>Boolean(whereOf(tool,key));
export const usable=tool=>Boolean(tool.use||USE[tool.id]);
/** The step of the guide where a tool of one second stage is used. */
const stepScene=tool=>SECONDS[tool.second].pack.scenes()[tool.use.step];

function measureAt(T,engine,tool,values,key){
  const spot=whereOf(tool,key),field=tool.fields.find(item=>item.key===key),value=valid(tool,values)[key];
  const V=a=>new T.Vector3(...a);
  const u=V(spot.u),v=V(spot.v),w=u.clone().cross(v);
  const shown=[spot.part,...spot.also||[]];
  // The part rests on the mat, the caliper with it.
  const low=Math.min(...shown.map(name=>engine.box(name)?.min.y??0)),off=[0,TOP-low,0],mid=V(spot.mid).add(V(off));
  const frame=new T.Matrix4().makeBasis(u,v,w).scale(V([.001,.001,.001])).setPosition(mid);
  // The beam stands clear of the part.
  const box=engine.box(spot.part).clone();box.translate(V(off));
  let reach=0;
  for(let i=0;i<8;i++)reach=Math.max(reach,V([i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z]).sub(mid).dot(v));
  const high=reach*1000+Math.max(9,Math.min(18,70/Math.sqrt(spot.span)));
  const made=spot.deep?depthGauge(spot.span):caliper(spot.span,high,spot.inside);
  engine.add("Skyvelære",[{geometry:geometry(T,made.steel,frame),...STEEL}]);
  engine.add("Skyvelære hode",[{geometry:geometry(T,made.head,frame),...DARK}]);
  if(made.marks)engine.add("Skyvelære streker",[{geometry:geometry(T,made.marks,frame),...BLACK}]);
  const marks=[];
  if(spot.hole)marks.push(geometry(T,extrude({outline:circle(0,0,spot.hole/2,40),z0:-.25,z1:.25}),
    new T.Matrix4().makeBasis(u,w.clone().negate(),v).scale(V([.001,.001,.001])).setPosition(V(spot.mid).add(V(off)).add(v.clone().multiplyScalar(spot.deep?.0032:.0002)))));
  for(const [x,y] of spot.notch||[])marks.push(geometry(T,extrude({outline:rect(0,0,5,9,1.5),z0:-.2,z1:.2}),
    new T.Matrix4().makeScale(.001,.001,.001).setPosition(x+off[0],y+off[1],.0344+off[2])));
  if(spot.slot)marks.push(geometry(T,extrude({outline:rect(0,0,spot.slot[0],spot.slot[1],.3),z0:-.3,z1:.3}),
    new T.Matrix4().makeBasis(w.clone().set(0,0,1),w.clone().set(0,1,0),w.clone().set(-1,0,0)).scale(V([.001,.001,.001])).setPosition(-.0523+off[0],off[1],off[2])));
  if(marks.length)engine.add("Merke",marks.map(g=>({geometry:g,...BLACK})));else engine.remove("Merke");

  const size=spot.span*.001,around=Math.max(.014,size*.75);
  const beam=mid.clone().add(v.clone().multiplyScalar(high*.001));
  const frameBox=new T.Box3().setFromCenterAndSize(mid,V([around*1.6,around*1.6,around*1.6]));
  frameBox.expandByPoint(beam.clone().add(u.clone().multiplyScalar(size/2+.014))).expandByPoint(beam.clone().sub(u.clone().multiplyScalar(size/2+.01)));
  if(size>.02)frameBox.union(box);
  // A depth rod is shown in its whole length, with the end of the caliper it comes out of.
  if(spot.deep){frameBox.makeEmpty().expandByPoint(mid).expandByPoint(mid.clone().add(v.clone().multiplyScalar((spot.span+34)*.001)));frameBox.expandByScalar(.006)}
  // Look across the jaws, a little from the side and from above.
  const look=w.clone().multiplyScalar(Math.sign(w.z+w.x*.5+w.y*.5)||1).add(v.clone().multiplyScalar(.35)).add(V([.12,.3,.25])).normalize();
  const az=Math.atan2(look.x,look.z)*180/Math.PI,el=Math.min(64,Math.max(10,Math.asin(look.y)*180/Math.PI));
  return {studio:true,have:[MAT,...shown,"Skyvelære","Skyvelære hode",...made.marks?["Skyvelære streker"]:[],...marks.length?["Merke"]:[]],
    off:Object.fromEntries(shown.map(name=>[name,off])),green:["Skyvelære"],ghost:spot.deep?[spot.part]:[],hold:.01,
    cam:{az,el,pad:1.16,min:.07,box:[frameBox.min.toArray(),frameBox.max.toArray()]},
    tag:[{part:"m",text:`${field.label}: ${nb(value)} mm`,pos:mid.clone().add(v.clone().multiplyScalar(spot.deep?(spot.span+12)*.001:high*.001+.006)).toArray()}]};
}

/* ---------- the tool in use, sized for the drawn regulator ---------- */
const FIT={kappe:{d:57,hole:4,depth:3,length:90},klemme:{d:49,hole:4,depth:3,length:90},front:{bcd:72,width:5,len:9,height:3.5,hole:50,count:3,length:70},
  vugge:{d:96,wall:18,gap:32},bakker:{width:28,height:30,groove:18},pirk:{cord:2,length:110},pinne:{bore:4.8,reach:45},
  sete:{slot:1.6,slotLength:5,slotDepth:1.5,bore:6,reach:40},brett1:{pw:62,pd:62,ph:10},brett2:{pw:56,pd:56,ph:10},
  stativ:{peg:8,tall:45,count:4},etiketter:{width:44,height:16}};
/** Puts the tool where the steel tool of a scene was: same place, same movement. */
function swap(T,engine,id,old,matrix){
  const [[,mesh]]=solids(TOOL,FIT[id],.2);
  engine.add(NAME,[{geometry:geometry(T,mesh,matrix),...PLA}]);
  const scene=SCENES[id];
  // Without movement the still picture is taken while this tool turns or pushes.
  const own=scene.tools.find(item=>item.parts.includes(old)),during=own?.during||own?.show;
  return {...scene,calm:during?(during[0]+during[1])/2:scene.calm,tools:scene.tools.map(item=>item===own?{...item,parts:[NAME]}:item)};
}
let TOOL=null;
/** A tool of one second stage, in the step of that stage's own guide. */
function useOwn(T,engine,tool){
  const {old,also=[],fit,frame:[x,y,z,origin]}=tool.use,scene=stepScene(tool),[[,mesh]]=solids(tool,fit,.2);
  const high=mesh.v.reduce((top,p)=>Math.max(top,p[2]),0);
  engine.add(NAME,[{geometry:geometry(T,mesh,place(T,x,y,z,origin(high))),...PLA}]);
  const own=scene.tools.find(item=>item.parts.includes(old)),during=own.during||own.show;
  return {...scene,calm:during?(during[0]+during[1])/2:scene.calm,tag:(scene.tag||[]).filter(item=>item.part!==old&&!also.includes(item.part)),
    tools:scene.tools.filter(item=>!item.parts.some(part=>also.includes(part))).map(item=>item===own?{...item,parts:[NAME]}:item)};
}
const ground=(T,engine,names)=>names.filter(name=>engine.has(name));
const away=(part,from,at)=>({part,from,at});

const USE={
  kappe:(T,e)=>{const s=hookSize({...valid(TOOL,FIT.kappe)},.2);return swap(T,e,"C4","C-nøkkel",place(T,[0,0,1],[0,1,0],[1,0,0],[-s.pin/2000,0,0]))},
  klemme:(T,e)=>{const s=hookSize(valid(TOOL,FIT.klemme),.2);return swap(T,e,"C5","C-nøkkel liten",place(T,[0,0,1],[0,1,0],[1,0,0],[-s.pin/2000,0,0]))},
  front:(T,e)=>swap(T,e,"D3","XTX-verktøy",place(T,[0,0,1],[0,1,0],[-1,0,0],[.0072,0,0])),
  pirk:(T,e)=>swap(T,e,"C6","Pirke",place(T,[1,0,0],[0,0,-1],[0,1,0],[0,-.001,0])),
  pinne:(T,e)=>({...swap(T,e,"D6","Trepinne",place(T,[1,0,0],[0,0,-1],[0,1,0],[0,-.0023,0])),tag:[{part:NAME,text:"Skyver ventilen ut fra den andre enden"}]}),
  sete:(T,e)=>swap(T,e,"D7","Seteverktøy",place(T,[1,0,0],[0,0,-1],[0,1,0],[0,-.0017,0])),
  vugge(T,e){
    const [[,mesh]]=solids(TOOL,FIT.vugge,.2);
    e.add(NAME,[{geometry:geometry(T,mesh,lying(T)),...PLA}]);
    // Face down: the front of the second stage becomes the underside.
    const turn=new T.Matrix4().makeRotationX(Math.PI/2);
    const parts=ground(T,e,PARTS2.filter(name=>!["Krone","Lavtrykkssete","Fjær","Ventil","Motvektssylinder","Arm","Slangemutter","Andretrinnslange","O-ring slange","Venturispak","Blindstykke"].includes(name)));
    const floor=Math.max(...parts.map(name=>e.box(name).max.z));
    turn.setPosition(MID[0],TOP+.004+floor,MID[1]);
    for(const name of parts)e.copy(name,`V ${name}`,turn);
    const laid=parts.map(name=>`V ${name}`);
    return {have:[MAT,NAME,...laid],in:laid.map(part=>away(part,[0,.09,0],[0,.7])),hold:2.4,cam:{az:24,el:26,pad:1.05,box:[[-.075,TOP,-.015],[.095,TOP+.085,.125]]},
      tag:[{part:NAME,text:"Forsiden ned, ligger i ro"}]};
  },
  bakker(T,e){
    const p=valid(TOOL,FIT.bakker),s=jawSize(p,.2),[[,pair]]=solids(TOOL,FIT.bakker,.2);
    const half=pair.f.length/2,one=(from,to)=>{const used=pair.f.slice(from,to);return {v:pair.v,f:used}};
    const shift=s.thick+s.lip+6,first=one(0,half),second={v:pair.v.map(([x,y,z])=>[x-shift,y,z]),f:pair.f.slice(half)};
    const back=(s.thick+s.r-s.deep)/1000,y=-.051,z=-.089;
    e.add(NAME,[{geometry:geometry(T,first,place(T,[1,0,0],[0,1,0],[0,0,1],[.021-back,y,z-p.width/2000])),...PLA}]);
    e.add(`${NAME} 2`,[{geometry:geometry(T,second,place(T,[-1,0,0],[0,1,0],[0,0,-1],[.021+back,y,z+p.width/2000])),...PLA}]);
    const base=SCENES.C1;
    return {have:[MAT,"Skrustikke","Skrustikke skrue",...ground(T,e,PARTS1),NAME,`${NAME} 2`],tools:base.tools.filter(item=>item.parts.includes("Arbeidshåndtak")),
      in:[away(NAME,[-.045,.02,0],[0,.55]),away(`${NAME} 2`,[.045,.02,0],[.3,.85])],hold:2.6,
      cam:{az:142,el:30,pad:1,box:[[-.035,-.075,-.125],[.07,.01,-.05]]},tag:[{part:NAME,text:"Sporet holder håndtaket"}]};
  },
  brett1:(T,e)=>inTray(T,e,"brett1",TRAY1,[["Plugger","O-ring plugger"],["Kronebolt"],["Ventilfjær"],["Ventil","Høytrykkssete"],["Krone","Trykkskive"],["Endekappe"],["Miljømembran"],
    ["Justeringsskrue"],["Hovedfjær"],["Fjærholder"],["Membranklemme"],["Membran"],["Løftepinne"],["Filter"],["O-ring endekappe","O-ring bolt","O-ring ventil","O-ring DIN"]]),
  brett2:(T,e)=>inTray(T,e,"brett2",TRAY2,[["Strips"],["Slangemutter"],["Dusjknapp"],["Blindstykke"],["Venturispak"],["Justerratt"],["Fjærpinne"],["Fjærjustering"],["Ventil","Fjær"],["Motvektssylinder"],["Lavtrykkssete"],["Krone"]]),
  stativ(T,e){
    const p=valid(TOOL,FIT.stativ),[[,mesh]]=solids(TOOL,FIT.stativ,.2),m=lying(T);
    e.add(NAME,[{geometry:geometry(T,mesh,m),...PLA}]);
    // Rings and membranes over the pegs, lying flat.
    const hung=[["O-ring endekappe",0,.004],["O-ring DIN",1,.016],["Membran",2,p.tall/1000+.001],["O-ring endekappe",3,.004],["Miljømembran",0,p.tall/1000+.001],["O-ring DIN",5,.016]].filter(([name])=>e.has(name));
    const laid=hung.map(([name,peg,up],i)=>{
      const box=e.box(name),centre=box.getCenter(new T.Vector3()),[x,y]=pegAt(p,peg);
      // Rings round the x axis are laid down; those round y lie flat already.
      const size=box.getSize(new T.Vector3()),turn=new T.Matrix4().makeRotationZ(size.x<size.y*.75?Math.PI/2:0).multiply(new T.Matrix4().makeTranslation(-centre.x,-centre.y,-centre.z));
      e.copy(name,`S ${i}`,new T.Matrix4().makeTranslation(MID[0]+x/1000,TOP+.005+up,MID[1]-y/1000).multiply(turn));
      return `S ${i}`;
    });
    const size=standSize(p);
    return {have:[MAT,NAME,...laid],in:laid.map((part,i)=>away(part,[0,.07,0],[i*.1,i*.1+.45])),hold:3.2,
      cam:{az:20,el:40,pad:1.05,box:[[MID[0]-size.width/2000,TOP,MID[1]-.06],[MID[0]+size.width/2000,TOP+.07,MID[1]+.06]]}};
  },
  etiketter(T,e){
    const [[,mesh]]=solids(TOOL,FIT.etiketter,.2);
    e.add(NAME,[{geometry:geometry(T,mesh,lying(T)),...PLA}]);
    return {have:[MAT,NAME],in:[away(NAME,[0,.05,0],[0,.6])],hold:2,cam:{az:0,el:62,pad:1.04,box:[[MID[0]-.058,TOP,MID[1]-.045],[MID[0]+.058,TOP+.003,MID[1]+.045]]},
      tag:[{part:"t",text:`${TAGS.length} lapper i én utskrift`,pos:[MID[0],TOP,MID[1]+.048]}]};
  }
};
/** The trays in a row on a longer mat, with the parts going down into their pockets in step order. */
function inTray(T,e,id,names,groups){
  const p=valid(TOOL,FIT[id]),list=solids(TOOL,FIT[id],.2),all=plates(names);
  const across=bounds([list[0][1]]).size[0]+8,side=i=>(i-(list.length-1)/2)*across;
  const depth=bounds([list[0][1]]);
  e.add(NAME,[{geometry:merge3(T,list.map(([,mesh],i)=>{const b=bounds([mesh]);return geometry(T,mesh,lying(T,-side(i),b.max[1]-depth.size[1]/2))})),...PLA}]);
  const wide=across*list.length/1000,deep=depth.size[1]/1000;
  e.copy(MAT,"Matte lang",new T.Matrix4().makeTranslation(MID[0],0,MID[1]).multiply(new T.Matrix4().makeScale((wide+.05)/.36,1,(deep+.06)/.3)).multiply(new T.Matrix4().makeTranslation(-MID[0],0,-MID[1])));
  const laid=[],moves=[];
  groups.forEach((group,i)=>{
    const plate=all.findIndex(one=>i>=one.from&&i<one.from+one.names.length),mesh=list[plate][1],b=bounds([mesh]);
    const [px,py]=pocketAt(p,all[plate].names,i-all[plate].from);
    const x=MID[0]+(px+side(plate))/1000,z=MID[1]-(py+depth.size[1]/2-b.max[1])/1000;
    const present=group.filter(name=>e.has(name));
    present.forEach((name,k)=>{
      const box=e.box(name),centre=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
      // Discs and rings lie flat.
      const flat=size.x<Math.max(size.y,size.z)*.75,half=(flat?size.x:size.y)/2;
      const turn=flat?new T.Matrix4().makeRotationZ(Math.PI/2):new T.Matrix4();
      turn.multiply(new T.Matrix4().makeTranslation(-centre.x,-centre.y,-centre.z));
      // Several things in one pocket lie side by side.
      const n=present.length,cols=Math.ceil(Math.sqrt(n)),step=p.pw/1000/cols*.9;
      const dx=(k%cols-(cols-1)/2)*step,dz=(Math.floor(k/cols)-(Math.ceil(n/cols)-1)/2)*step;
      const made=`B ${i} ${k}`;
      e.copy(name,made,new T.Matrix4().makeTranslation(x+dx,TOP+.0017+half,z+dz).multiply(turn));
      laid.push(made);moves.push(away(made,[0,.1,0],[i/groups.length*.75,i/groups.length*.75+.25]));
    });
  });
  return {have:["Matte lang",NAME,...laid],in:moves,hold:8,cam:{az:0,el:56,pad:1,box:[[MID[0]-wide/2,TOP,MID[1]-deep/2],[MID[0]+wide/2,TOP+.02,MID[1]+deep/2]]}};
}
function merge3(T,list){
  const total=list.reduce((sum,g)=>sum+g.attributes.position.count,0),position=new Float32Array(total*3),normal=new Float32Array(total*3);
  let at=0;
  for(const g of list){position.set(g.attributes.position.array,at);normal.set(g.attributes.normal.array,at);at+=g.attributes.position.array.length;g.dispose()}
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.BufferAttribute(position,3));g.setAttribute("normal",new T.BufferAttribute(normal,3));
  return g;
}

/* ---------- which model each view stands on ---------- */
const BENCH="+dykking-service-verktoy+dykking-service-smaadeler";
const SECOND=new Set(["front","vugge","pinne","sete","brett2"]);
/** The GLB files a view needs. The two stages share part names, so never both at once. */
export function modelFor(tool,view,key){
  if(tool.second&&(view==="mal"||view==="bruk"))return stepScene(tool).model;
  if(view==="mal"){
    const part=WHERE[tool.id][key].part;
    // Endekappe, the vise and the handle are in the first stage's set; covers and tube in the second's.
    return ["Frontdeksel","Dusjknapp","Ventilrør","Krone"].includes(part)&&(SECOND.has(tool.id))?MODEL.andre:MODEL.forste;
  }
  if(view==="bruk")return SECOND.has(tool.id)?MODEL.andre:MODEL.forste;
  return "dykking-service-verktoy";
}
/** Builds the parts a view needs and returns its scene. `view`: "mal", "solo", "prove" or "bruk". */
export function sceneFor(T,engine,{tool,view,values,clearance,key}){
  TOOL=tool;
  if(view==="mal")return measureAt(T,engine,tool,values,key);
  if(view==="bruk"){
    const made=tool.use?useOwn(T,engine,tool):USE[tool.id](T,engine);
    // Parts that are set in place here keep their own colour; the guide's scenes keep their mark.
    return {studio:true,...made.arrow?.length?{}:{plain:true},...made};
  }
  return solo(T,engine,tool,values,clearance,view==="prove"?"prove":"hel");
}
