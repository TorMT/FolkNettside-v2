// Parts shared by the three assembly models (enkel, dobbel, sidemount): cylinder, valve, first and
// second stage, backplate, harness, wing, hose, gauge and bolt snap, the body they lie against, and
// the writer. Metres, Y up, the diver looks towards +Z, origin between the shoulders on the
// backplate, the diver's right is -X.
import {THREE,V,join,at,aim,clean,torus as torus_,ball,rbox as rbox_,tube as tube_,sweep,section,slab,warp,curve,fillet} from "./lib.mjs";
import {toCreasedNormals,mergeVertices,mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {BODY,trunk,outside,POWER} from "./kropp.mjs";
import {Document,NodeIO} from "@gltf-transform/core";
import {EXTMeshoptCompression,KHRMeshQuantization} from "@gltf-transform/extensions";
import {MeshoptEncoder} from "meshoptimizer";

export {THREE,V,join,at,aim,clean,lathe,cyl,torus,ball,rbox,tube,sweep,section,slab,warp,curve};
const TAU=Math.PI*2,PI=Math.PI;
/* Lighter than the kit's: these models hold many parts in one file. */
const lathe=(points,{round=.0015,seg=22}={})=>clean(new THREE.LatheGeometry(fillet(points,round,1),seg));
function cyl(radius,height,{round=.0015,seg=20,top=radius}={}){
  return lathe([[0,-height/2],[radius,-height/2],[top,height/2],[0,height/2]],{round,seg});
}
const torus=(radius,tube,{seg=24,side=7}={})=>torus_(radius,tube,{seg,side});
const rbox=(w,h,d,r,segments=2)=>rbox_(w,h,d,r,segments);
const tube=(points,radius,{seg=20,side=7,closed=false}={})=>tube_(points,radius,{seg,side,closed});

export const HOLE={dy:.279,top:-.012,radius:.0055};
export const HOLES=[HOLE.top,HOLE.top-HOLE.dy];
export const TANK_R=.0855,TANK_L=.6;

export {BODY,trunk,outside};
/** A point on the front (side 1) or back (-1) of the trunk, lifted off it. */
export function skin(x,y,side=1,lift=.004){
  const [a,b]=trunk(y),u=Math.min(.995,Math.abs(x/a));
  return V(x,y,BODY.z+side*(b*(1-u**POWER)**(1/POWER)+lift));
}

/** A tank that lies along +Y: the hoses and straps may not go into it. */
export const tankBody=(x,z,top)=>({x,z,y:[top-TANK_L,top],r:TANK_R});
function push(p,gap,tanks){
  for(let k=0;k<4;k++){
    const d=outside(p);
    if(d<gap){
      const e=.002,n=V(outside(p.clone().add(V(e,0,0)))-outside(p.clone().add(V(-e,0,0))),
        outside(p.clone().add(V(0,e,0)))-outside(p.clone().add(V(0,-e,0))),
        outside(p.clone().add(V(0,0,e)))-outside(p.clone().add(V(0,0,-e))));
      if(n.lengthSq()<1e-12)n.set(0,0,p.z<BODY.z?-1:1);
      p.addScaledVector(n.normalize(),gap-d);
    }
    for(const t of tanks){
      if(p.y<t.y[0]||p.y>t.y[1])continue;
      const dx=p.x-t.x,dz=p.z-t.z,r=Math.hypot(dx,dz)||1e-6,min=t.r+gap;
      if(r<min){p.x=t.x+dx/r*min;p.z=t.z+dz/r*min}
    }
  }
  return p;
}
/** A smooth line through the waypoints that stays outside the body and the tanks. */
export function route(points,{gap=.009,tanks=[],hold=.035}={}){
  const path=curve(points),length=path.getLength(),n=Math.max(24,Math.round(length/.012));
  const list=Array.from({length:n+1},(_,i)=>path.getPointAt(i/n));
  const free=i=>Math.min(i,n-i)*length/n>hold;
  for(let pass=0;pass<30;pass++){
    for(let i=1;i<n;i++)if(free(i)){
      list[i].lerp(list[i-1].clone().add(list[i+1]).multiplyScalar(.5),.45);
      push(list[i],gap,tanks);
    }
  }
  return new THREE.CatmullRomCurve3(list,false,"centripetal");
}

/* ---------- hoses ---------- */
/** A crimped end fitting that lies on the line, share u along it. */
function sleeve(path,u,back,radius){
  const dir=path.getTangentAt(u).multiplyScalar(back?-1:1),h=radius+.0026;
  return aim(lathe([[0,-.002],[h-.001,-.002],[h,0],[h,.006],[h-.0012,.0074],[h,.0088],[h,.024],[radius+.0004,.029],[0,.029]],{seg:12,round:.0005}),
    dir.toArray(),path.getPointAt(u).toArray());
}
/** A hose from the first stage (uv.x 0) to its end (uv.x 1). The triangles are in that order, so
 *  the engine can grow it with drawRange. */
export function hose(path,radius=.0068,{sleeves=true}={}){
  const seg=Math.max(40,Math.round(path.getLength()/.012));
  const pipe=new THREE.TubeGeometry(path,seg,radius,9,false);
  const flat=(g,u)=>{const out=clean(g);out.computeVertexNormals();
    out.setAttribute("uv",new THREE.Float32BufferAttribute(new Float32Array(out.getAttribute("position").count*2).map((_,i)=>i%2?0:u),2));return out};
  const list=[pipe];
  if(sleeves){list.unshift(flat(sleeve(path,0,false,radius),0));list.push(flat(sleeve(path,1,true,radius),1))}
  const g=mergeGeometries(list,false);
  g.userData={hose:true,ends:[path.getPointAt(0).toArray(),path.getPointAt(1).toArray()],length:path.getLength()};
  return g;
}
/** The ribbed wide hose of the wing. */
export function ribbed(path,radius=.017){
  const length=path.getLength(),ribs=Math.round(length/.011),seg=ribs*3;
  const loop=t=>{const r=radius*(1+.13*Math.cos(t*ribs*TAU));
    return Array.from({length:12},(_,i)=>[Math.cos(i/12*TAU)*r,Math.sin(i/12*TAU)*r])};
  return sweep(path,loop,(t,tangent)=>Math.abs(tangent.x)<.9?V(1,0,0):V(0,0,1),{seg});
}

/* ---------- small things ---------- */
export function knurled(radius,height,teeth,depth){
  const shape=new THREE.Shape();
  for(let i=0;i<=teeth*4;i++){
    const a=i/(teeth*4)*TAU,r=radius+depth*.5*Math.max(-1,Math.min(1,Math.cos(a*teeth)*1.25));
    shape[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r);
  }
  return at(slab(shape,height,Math.min(.0022,height*.3),{seg:4,steps:1}),{r:[PI/2,0,0]});
}
export const hex=(radius,height)=>{
  const shape=new THREE.Shape();
  for(let i=0;i<=6;i++){const a=i/6*TAU;shape[i?"lineTo":"moveTo"](Math.cos(a)*radius,Math.sin(a)*radius)}
  return at(slab(shape,height,.0012,{seg:2,steps:2}),{r:[PI/2,0,0]});
};
const Z=[0,0,1];
/** Lathe whose axis is +Z. */
const latheZ=(points,options)=>at(lathe(points,options),{r:[PI/2,0,0]});

/** A bolt snap: the eye at `from`, the hook with its gate towards `to`. */
export function snap(from,to){
  const a=V(...from),d=V(...to).sub(a),length=d.length();
  const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize());
  const g=join(
    torus(.0085,.0028,{seg:20,side:8}),
    at(cyl(.0048,.012,{seg:12}),{p:[0,.013,0]}),
    at(rbox(.012,.026,.0095,.004),{p:[0,.030,0]}),
    tube([[-.004,.040,0],[-.0135,.052,0],[-.013,.068,0],[-.002,.076,0],[.010,.068,0],[.009,.054,0]],.0036,{seg:28,side:8}),
    at(cyl(.0024,.022,{seg:8}),{p:[.0075,.052,0]}),
    at(ball(.0042,10),{p:[.0085,.036,0]})
  );
  const out=at(g,{s:[1,Math.max(.6,length/.08),1]});
  out.applyQuaternion(q);out.translate(a.x,a.y,a.z);
  return out;
}
/** A D-ring lying flat on the body, the straight bar at `p` and the bow hanging along -Y. */
export function dring(p,normal=[0,0,1]){
  const g=join(
    tube([[-.026,0,0],[.026,0,0]],.0036,{seg:6,side:8}),
    tube([[.026,0,0],[.027,-.018,0],[.017,-.034,0],[0,-.038,0],[-.017,-.034,0],[-.027,-.018,0],[-.026,0,0]],.0036,{seg:32,side:8})
  );
  const n=V(...normal).normalize(),up=V(0,1,0).addScaledVector(n,-n.y).normalize();
  g.applyMatrix4(new THREE.Matrix4().makeBasis(V().crossVectors(up,n),up,n).setPosition(...p));
  return g;
}
/** A flat strap through the points, its width across `across`. */
export function webbing(points,{width=.048,thick=.0052,across=[1,0,0],closed=false,seg}={}){
  const path=points instanceof THREE.Curve?points:curve(points,closed);
  return sweep(path,section(width,thick,thick*.45,2),()=>V(...across),{seg:seg??Math.max(24,Math.round(path.getLength()/.022)),closed});
}
/** A metal cam or belt buckle, flat in the XY plane, thickness along Z. */
export function buckle(width=.064,height=.056){
  const s=new THREE.Shape(),w=width/2,h=height/2,r=.008;
  s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);
  s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);
  return join(slab(s,.009,.0025,{seg:8}),at(rbox(width*.72,height*.5,.008,.003),{p:[0,0,.0065]}),
    at(cyl(.0042,width*.9,{seg:10}),{p:[0,height*.28,.009],r:[0,0,PI/2]}));
}

/* ---------- cylinder and valve ---------- */
/** A 12 litre cylinder whose neck ends at y = top. */
export function cylinder(x,z,top){
  const R=TANK_R,y=top-TANK_L;
  return at(lathe([[0,.018],[.045,.012],[.068,0],[.080,.006],[R,.028],[R,.512],[.0825,.540],[.070,.564],[.050,.581],[.029,.590],[.021,.592],[.021,.600],[0,.600]],{seg:40,round:.007}),{p:[x,y,z]});
}
/** How far the outlet face lies from the middle of the valve. */
export const OUTLET=.047;
/** Valve on a neck that ends at y = top. The outlet looks along +Z at height top + .034; the wheel
 *  sticks out along x = knob. */
export function valve(x,z,top,knob){
  const y=top+.034;
  const body=join(
    at(lathe([[0,-.006],[.019,-.006],[.019,.008],[.024,.012],[.024,.046],[.019,.055],[.009,.059],[0,.060]],{seg:32,round:.003}),{p:[x,top,z]}),
    at(hex(.027,.011),{p:[x,top+.008,z]}),
    // Outlet with an open bore for the DIN thread.
    aim(lathe([[.0128,.010],[.019,.010],[.019,OUTLET],[.0138,OUTLET],[.0128,OUTLET-.002],[.0128,.014],[0,.014],[0,.012],[.0128,.010]],{seg:32,round:.001}),Z,[x,y,z]),
    aim(lathe([[0,0],[.014,0],[.014,.022],[.009,.025],[.009,.040],[0,.040]],{seg:24}),[knob,0,0],[x+knob*.016,y,z])
  );
  const wheel=join(
    aim(knurled(.029,.028,20,.0034),[knob,0,0],[x+knob*.066,y,z]),
    [-.010,.010].map(d=>aim(torus(.0298,.0015,{seg:40,side:7}).rotateX(PI/2),[knob,0,0],[x+knob*(.066+d),y,z])),
    aim(lathe([[0,0],[.013,0],[.010,.006],[0,.007]],{seg:24}),[knob,0,0],[x+knob*.079,y,z])
  );
  return {body,wheel,face:V(x,y,z+OUTLET)};
}

/* ---------- first stage (DIN, turning crown, 4 LP and 2 HP ports) ---------- */
/** Placed against the outlet face; the DIN thread goes back into the valve. crown -1 hangs it below
 *  the body, 1 puts it on top. Returns the parts and where each port ends. */
export function firstStage(face,crown=-1){
  const move=g=>at(g,{p:face.toArray()});
  const CY=crown*.036,CZ=.047;
  const stud=join(
    latheZ([[0,-.020],[.0093,-.020],[.0122,-.017],[.0122,.004],[0,.004]],{seg:24,round:.0008}),
    [0,1,2,3].map(i=>at(torus(.0122,.0006,{seg:28,side:7}),{p:[0,0,-.0135+i*.0034]})),
    at(knurled(.0265,.017,16,.0036),{p:[0,0,.0095],r:[PI/2,0,0]})
  );
  const oring=at(torus(.0093,.0018,{seg:32,side:8}),{p:[0,0,-.0185]});
  const directions={
    LPh1:[-.88,.30*crown,.36],LPh2:[-.82,.30*crown,-.49],LPv1:[.88,.30*crown,.36],LPv2:[.82,.30*crown,-.49],
    HPh:[-1,0,0],HPv:[1,0,0]
  };
  const ports={},bosses=[];
  for(const [name,list] of Object.entries(directions)){
    const d=V(...list).normalize(),high=name[0]==="H";
    const centre=high?V(0,-crown*.006,.036):V(0,CY,CZ);
    const reach=high?.028:.0235;
    bosses.push(aim(hex(high?.0098:.0088,.007),d.toArray(),centre.clone().addScaledVector(d,reach).toArray()),
      aim(cyl(high?.006:.0052,.005,{seg:12}),d.toArray(),centre.clone().addScaledVector(d,reach+.0055).toArray()));
    ports[name]={p:centre.clone().addScaledVector(d,reach+.007).add(face),d};
  }
  const body=join(
    latheZ([[0,.018],[.020,.018],[.0272,.023],[.0272,.060],[.0235,.063],[.0235,.069],[.019,.073],[0,.074]],{seg:40,round:.0028}),
    at(torus(.0212,.0017,{seg:40,side:7}),{p:[0,0,.0715]}),
    // Neck and turning crown.
    at(cyl(.0135,.022,{seg:20}),{p:[0,crown*.021,CZ]}),
    at(lathe([[0,-.011],[.020,-.011],[.025,-.007],[.025,.007],[.020,.011],[0,.011]],{seg:32,round:.0025}),{p:[0,CY,CZ]}),
    at(hex(.010,.007),{p:[0,CY+crown*.0135,CZ]}),
    bosses
  );
  return {body:move(body),din:move(stud),oring:move(oring),ports};
}
/** Dust cap on a cord from the first stage. */
export function dustcap(from,to){
  const a=V(...from),b=V(...to);
  return join(
    at(lathe([[0,0],[.016,0],[.0175,.003],[.016,.005],[.0162,.017],[.012,.020],[0,.020]],{seg:28,round:.002}),{p:[b.x,b.y-.022,b.z]}),
    tube([a,a.clone().lerp(b,.5).add(V(.016,-.008,0)),b],.0018,{seg:28,side:7})
  );
}

/* ---------- second stage ---------- */
/** Where the hose meets it, seen from the middle of the second stage. */
export const INLET=[-.064,0,-.010];
/** Middle at p: front towards +Z, mouthpiece towards the diver, hose from the diver's right. */
export function secondStage(p){
  const circle=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n*TAU));
  const body=join(
    latheZ([[0,-.034],[.022,-.034],[.038,-.028],[.045,-.017],[.046,.001],[.044,.006],[.030,.006],[0,.006]],{seg:20,round:.003}),
    aim(lathe([[0,0],[.0125,0],[.0125,.012],[.0105,.015],[.0105,.020],[0,.020]],{seg:20}),[-1,0,0],[-.040,0,-.010]),
    aim(hex(.0112,.009),[1,0,0],[-.0595,0,-.010]),
    latheZ([[0,-.048],[.015,-.048],[.016,-.045],[.0145,-.043],[.015,-.032],[0,-.032]],{seg:18}),
    at(torus(.0462,.0016,{seg:20,side:7}),{p:[0,0,-.006]})
  );
  // Big front cover: a dome, a ring of slots and the purge button.
  const cover=join(
    latheZ([[0,.012],[.0495,.012],[.0495,.017],[.045,.025],[.036,.030],[.024,.032],[.0235,.029],[0,.029]],{seg:20,round:.002}),
    at(torus(.048,.0026,{seg:24,side:7}),{p:[0,0,.011]}),
    circle(10,a=>tube([.029,.035,.041].map((r,i)=>[Math.cos(a+i*.2)*r,Math.sin(a+i*.2)*r,[.0326,.0314,.0282][i]]),.0019,{seg:4,side:7})),
    at(torus(.0232,.002,{seg:24,side:7}),{p:[0,0,.0325]}),
    latheZ([[0,.028],[.0205,.028],[.0215,.032],[.019,.038],[.012,.0415],[0,.0425]],{seg:20,round:.003}),
    [-.007,0,.007].map(y=>tube([[-.0095,y,.041],[0,y,.0432],[.0095,y,.041]],.0012,{seg:5,side:7}))
  );
  // Breathing resistance knob on the side.
  const knob=join(
    aim(knurled(.0142,.013,12,.0022),[1,0,0],[.0565,0,-.008]),
    aim(cyl(.0065,.024,{seg:16}),[1,0,0],[.042,0,-.009]),
    aim(lathe([[0,0],[.0095,0],[.008,.0035],[0,.0042]],{seg:20}),[1,0,0],[.0625,0,-.008])
  );
  // Venturi lever on top.
  const lever=join(tube([[-.006,.044,.004],[-.010,.052,.012],[-.012,.055,.022]],.0036,{seg:8,side:7}),at(ball(.0052,8),{p:[-.012,.055,.022]}));
  const path=curve([[-.058,-.028,-.014],[-.037,-.043,-.014],[0,-.050,-.015],[.037,-.043,-.014],[.058,-.028,-.014]]);
  const oval=(w,h)=>Array.from({length:12},(_,i)=>{const a=i/12*TAU,c=Math.cos(a),n=Math.sin(a);
    return [Math.sign(c)*Math.abs(c)**.7*w/2,Math.sign(n)*Math.abs(n)**.7*h/2]});
  const exhaust=join(
    sweep(path,oval(.032,.015),()=>V(0,0,1),{seg:18}),
    [0,1].map(t=>{
      const q=path.getPointAt(t),dir=path.getTangentAt(t).multiplyScalar(t?1:-1),side=V().crossVectors(dir,V(0,0,1)).normalize();
      return tube(oval(.036,.019).map(([a,b])=>q.clone().add(V(0,0,a)).addScaledVector(side,b).addScaledVector(dir,.001)),.0022,{seg:18,side:7,closed:true});
    })
  );
  const lips=new THREE.Shape();lips.absellipse(0,0,.031,.019,0,TAU);
  const gap=new THREE.Path();gap.absellipse(0,0,.0125,.0075,0,TAU,true);lips.holes.push(gap);
  const mouth=join(
    sweep(curve([[0,0,-.044],[0,0,-.052],[0,0,-.060]]),t=>{const w=.031-.004*t,h=.030-.011*t;
      return Array.from({length:12},(_,i)=>{const a=i/12*TAU;return [Math.cos(a)*w/2,Math.sin(a)*h/2]})},()=>V(1,0,0),{seg:6}),
    warp(at(slab(lips,.0042,.0018,{seg:10,steps:1}),{p:[0,0,-.061]}),q=>{q.z+=q.x*q.x*7}),
    [-1,1].map(x=>[
      tube([[x*.0105,0,-.061],[x*.0125,0,-.069],[x*.0155,0,-.077]],.0028,{seg:6,side:7}),
      at(rbox(.0105,.0042,.015,.0018),{p:[x*.0145,0,-.072],r:[0,-x*.3,0]})
    ])
  );
  return at(join(body,cover,knob,lever,exhaust,mouth),{p});
}
export const inletOf=p=>V(...p).add(V(...INLET));

/* ---------- pressure gauge ---------- */
/** Glass along `normal`, the hose comes in from `up`. Returns the geometry and the hose end. */
export function gauge(p,normal=[0,0,1],up=[0,1,0],size=1){
  const g=join(
    latheZ([[0,-.015],[.027,-.015],[.034,-.008],[.034,.010],[.031,.015],[.028,.011],[0,.011]],{seg:24,round:.003}),
    lathe([[0,.028],[.0085,.028],[.0085,.048],[.0068,.052],[0,.052]],{seg:16}),
    lathe([[0,.024],[.014,.024],[.0125,.033],[.0095,.038],[0,.038]],{seg:20,round:.003}),
    // Scale marks and needle stand proud of the dial.
    Array.from({length:11},(_,i)=>{const a=PI*1.25-i/10*PI*1.5;return at(rbox(.0058,.0013,.0012,.0004,1),{p:[Math.cos(a)*.0215,Math.sin(a)*.0215,.0115],r:[0,0,a]})}),
    tube([[-.004,-.002,.0125],[.015,.012,.0125]],.001,{seg:4,side:7}),
    at(cyl(.0034,.003,{seg:12}),{p:[0,0,.012],r:[PI/2,0,0]})
  );
  const n=V(...normal).normalize(),y=V(...up).addScaledVector(n,-V(...up).dot(n)).normalize();
  g.applyMatrix4(new THREE.Matrix4().makeBasis(V().crossVectors(y,n),y,n).scale(V(size,size,size)).setPosition(...p));
  return {geometry:g,end:V(...p).addScaledVector(y,.052*size)};
}

/* ---------- backplate ---------- */
/** How far the plate has bent forwards at x: flat in the middle, 20 degrees outwards. */
export const bend=x=>{const k=Math.abs(x)-.035;return k<=0?0:(k<.02?k*k/.04:k-.01)*Math.tan(20*PI/180)};
/** Splits long edges until none is longer than max, so that a flat piece can be bent. */
export function refine(geometry,max=.016){
  let g=clean(geometry);
  for(let round=0;round<8;round++){
    const p=[...g.getAttribute("position").array],index=g.index.array,out=[],mid=new Map();
    const point=i=>V(p[i*3],p[i*3+1],p[i*3+2]);
    const split=(a,b)=>{
      const key=a<b?a+"_"+b:b+"_"+a;
      if(!mid.has(key)){
        const m=point(a).add(point(b)).multiplyScalar(.5);
        if(point(a).distanceTo(point(b))>max){mid.set(key,p.length/3);p.push(m.x,m.y,m.z)}else mid.set(key,-1);
      }
      return mid.get(key);
    };
    for(let i=0;i<index.length;i+=3){
      const t=[index[i],index[i+1],index[i+2]],m=[split(t[0],t[1]),split(t[1],t[2]),split(t[2],t[0])];
      const marked=m.filter(x=>x>=0).length;
      if(!marked){out.push(...t);continue}
      // Turn the triangle so that the unsplit edges come last.
      let r=0;
      if(marked===1)r=m.findIndex(x=>x>=0);
      if(marked===2)r=(m.findIndex(x=>x<0)+1)%3;
      const [a,b,c]=[t[r],t[(r+1)%3],t[(r+2)%3]],[ab,bc,ca]=[m[r],m[(r+1)%3],m[(r+2)%3]];
      if(marked===1)out.push(a,ab,c,ab,b,c);
      else if(marked===2)out.push(a,ab,c,ab,bc,c,ab,b,bc);
      else out.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca);
    }
    const next=new THREE.BufferGeometry();
    next.setAttribute("position",new THREE.Float32BufferAttribute(p,3));next.setIndex(out);
    const done=out.length===index.length;
    g=next;
    if(done)break;
  }
  return g;
}
const slot=(x,y,w,h,turn=0)=>{
  const r=Math.min(w,h)/2,hole=new THREE.Path(),c=Math.cos(turn),s=Math.sin(turn);
  const q=(a,b)=>[x+a*c-b*s,y+a*s+b*c],long=w>h,half=(long?w:h)/2-r;
  const points=[];
  for(let end=0;end<2;end++)for(let k=0;k<=4;k++){
    const a=(long?-PI/2:0)+end*PI+k/4*PI,o=end?-half:half;
    points.push(q((long?o:0)+Math.cos(a)*r,(long?0:o)+Math.sin(a)*r));
  }
  points.forEach(([px,py],i)=>hole[i?"lineTo":"moveTo"](px,py));
  return hole;
};
export const CAM_Y=[-.08,-.23];
export const BELT_Y=-.315;
/** Steel backplate 270 x 400 with the two 11 mm holes 279 mm apart. */
export function backplate(){
  const s=new THREE.Shape(),outline=[[-.075,.05],[.075,.05],[.11,.02],[.135,-.04],[.135,-.32],[.115,-.35],[-.115,-.35],[-.135,-.32],[-.135,-.04],[-.11,.02]];
  outline.forEach((q,i)=>{
    const a=V(...outline.at(i-1),0),b=V(...q,0),c=V(...outline[(i+1)%outline.length],0),d=.016;
    const from=b.clone().addScaledVector(a.sub(b).normalize(),d),to=b.clone().addScaledVector(c.sub(b).normalize(),d);
    s[i?"lineTo":"moveTo"](from.x,from.y);s.quadraticCurveTo(b.x,b.y,to.x,to.y);
  });
  for(const y of HOLES){const h=new THREE.Path();h.absarc(0,y,HOLE.radius,0,TAU,true);s.holes.push(h)}
  for(const k of [-1,1]){
    s.holes.push(slot(k*.07,.012,.056,.009,-k*.42));
    for(const x of [.087,.116])s.holes.push(slot(k*x,BELT_Y,.008,.054));
    for(const y of CAM_Y)s.holes.push(slot(k*.052,y,.010,.056));
  }
  s.holes.push(slot(0,-.332,.052,.008));
  return warp(refine(at(slab(s,.0032,.0009,{seg:4,steps:1}),{p:[0,0,-.0022]}),.055),p=>{p.z+=bend(p.x)});
}

/* ---------- harness on a backplate: one webbing, rings, crotch strap and buckle ---------- */
export function harness(){
  const shoulder=k=>[
    V(k*.035,-.035,.0015),V(k*.07,.012,.004+bend(.07)),V(k*.095,.052,.018),V(k*.115,.078,.075),V(k*.118,.076,.14),
    skin(k*.115,.048,1,.006),skin(k*.112,0,1,.005),skin(k*.105,-.09,1,.005),skin(k*.105,-.19,1,.005),skin(k*.115,-.27,1,.005),skin(k*.125,BELT_Y,1,.005)
  ];
  const belt=[];
  for(let i=0;i<=8;i++){const x=.087-i*.02175;belt.push(V(x,BELT_Y,.0025+bend(x)))}
  const side=k=>[V(-k*.116,BELT_Y,.004+bend(.116)),V(-k*.152,BELT_Y,.055),V(-k*.161,BELT_Y,.12),V(-k*.152,BELT_Y,.175),skin(-k*.11,BELT_Y,1,.006)];
  const waist=[...side(-1).reverse(),...belt,...side(1),skin(0,BELT_Y,1,.008)];
  return join(webbing(shoulder(1)),webbing(shoulder(-1)),webbing(waist,{across:[0,1,0],closed:true}),
    // Sliders that keep the rings in place.
    [-1,1].map(k=>at(rbox(.056,.014,.011,.003),{p:skin(k*.108,-.052,1,.006).toArray()})),
    at(rbox(.014,.056,.011,.003),{p:[.158,BELT_Y,.085],r:[0,.2,0]}));
}
export function harnessRings(){
  return {
    "D-ring H":dring(skin(-.108,-.058,1,.011).toArray(),[-.2,.1,1]),
    "D-ring V":dring(skin(.108,-.058,1,.011).toArray(),[.2,.1,1]),
    "D-ring hofte":dring([.166,BELT_Y+.012,.10],[1,0,.15])
  };
}
export const crotch=()=>webbing([V(0,-.30,.003),V(0,-.36,.006),V(0,-.46,.008),V(0,-.55,.035),V(0,-.595,.12),V(0,-.545,.21),skin(0,-.45,1,.008),skin(0,BELT_Y,1,.016)],{width:.046});
export const beltBuckle=()=>at(buckle(),{p:skin(0,BELT_Y,1,.017).toArray()});

/* ---------- suit inlet valve on the chest ---------- */
/** Returns the valve and where the connector of the hose ends. */
export function suitValve(){
  const v=skin(.035,-.20,1,.012),end=v.clone().add(V(.040,0,.004));
  const g=join(
    at(lathe([[0,-.012],[.036,-.012],[.040,-.006],[.038,.002],[.028,.008],[0,.008]],{round:.003}),{p:v.toArray(),r:[PI/2,0,0]}),
    at(lathe([[0,0],[.018,0],[.017,.009],[.012,.011],[0,.0115]],{seg:20}),{p:[v.x,v.y,v.z+.006],r:[PI/2,0,0]}),
    aim(lathe([[0,0],[.0085,0],[.0085,.010],[.011,.012],[.011,.028],[.008,.030],[0,.030]],{seg:16,round:.001}),[1,0,.1],[v.x+.012,v.y,v.z])
  );
  return {geometry:g,end};
}

/* ---------- wing ---------- */
/** A bladder along a closed loop in the XY plane: `loop` are [x,y,half width,half depth,z]. */
export function bladder(loop,{seg=64}={}){
  const path=curve(loop.map(q=>[q[0],q[1],q[4]]),true);
  const at_=t=>{const i=Math.floor(t*loop.length)%loop.length,k=t*loop.length%1,a=loop[i],b=loop[(i+1)%loop.length];
    return [a[2]+(b[2]-a[2])*k,a[3]+(b[3]-a[3])*k]};
  const parameter=t=>path.getUtoTmapping(t%1);
  const section_=t=>{const [w,h]=at_(parameter(t));return Array.from({length:12},(_,i)=>{const a=i/12*TAU,c=Math.cos(a),n=Math.sin(a);
    return [Math.sign(c)*Math.abs(c)**.8*w,Math.sign(n)*Math.abs(n)**.8*h]})};
  const mirrorless=(t,tangent)=>V().crossVectors(V(0,0,1),tangent).normalize();
  const bag=sweep(path,section_,mirrorless,{seg,closed:true});
  const welt=tube(Array.from({length:80},(_,i)=>{
    const t=i/80,p=path.getPointAt(t),u=mirrorless(t,path.getTangentAt(t)),[w]=at_(parameter(t));
    const out=u.dot(V(p.x,p.y+.22,0))>0?1:-1;
    return p.addScaledVector(u,out*w);
  }),.0045,{seg:72,side:7,closed:true});
  return join(bag,welt);
}
/** The flat sheet in the middle of the wing, with the same holes as the plate. */
export function web(width,top,bottom,z=-.0075,bent=bend){
  const s=new THREE.Shape(),w=width/2,r=.03;
  s.moveTo(-w+r,bottom);s.lineTo(w-r,bottom);s.quadraticCurveTo(w,bottom,w,bottom+r);s.lineTo(w,top-r);s.quadraticCurveTo(w,top,w-r,top);
  s.lineTo(-w+r,top);s.quadraticCurveTo(-w,top,-w,top-r);s.lineTo(-w,bottom+r);s.quadraticCurveTo(-w,bottom,-w+r,bottom);
  for(const y of HOLES){const h=new THREE.Path();h.absarc(0,y,HOLE.radius+.001,0,TAU,true);s.holes.push(h)}
  for(const k of [-1,1])for(const y of CAM_Y)s.holes.push(slot(k*.052,y,.012,.058));
  return warp(refine(at(slab(s,.004,.0012,{seg:4,steps:1}),{p:[0,0,z]}),.06),p=>{p.z+=bent(p.x)});
}
/** Inflator head: `top` takes the ribbed hose, the LP hose comes in from below. */
export function inflator(top,down=[0,-1,0]){
  const d=V(...down).normalize(),a=V(...top);
  const q=new THREE.Quaternion().setFromUnitVectors(V(0,-1,0),d);
  const g=join(
    lathe([[0,-.096],[.014,-.096],[.019,-.090],[.022,-.070],[.020,-.030],[.022,-.010],[.020,0],[0,0]],{seg:28,round:.003}),
    // Inflate button on the end of the head, deflate button on the front, mouthpiece below.
    at(lathe([[0,0],[.009,0],[.009,.008],[.006,.011],[0,.0115]],{seg:16}),{p:[0,-.040,.019],r:[PI/2,0,0]}),
    at(rbox(.014,.024,.012,.005),{p:[0,-.066,.022]}),
    aim(lathe([[0,0],[.011,0],[.009,.018],[0,.019]],{seg:16}),[0,-1,0],[0,-.095,0]),
    aim(cyl(.0062,.022,{seg:12}),[1,-.6,0],[.020,-.084,0])
  );
  g.applyQuaternion(q);g.translate(a.x,a.y,a.z);
  return {geometry:g,barb:V(.028,-.089,0).applyQuaternion(q).add(a)};
}

/* ---------- look ---------- */
export const LOOK={
  tank:{color:"#93a7b3",metalness:.5,roughness:.4},metal:{color:"#aeb9c0",metalness:.6,roughness:.35},
  steel:{color:"#8c99a2",metalness:.6,roughness:.42},chrome:{color:"#c3ccd2",metalness:.65,roughness:.3},
  stage:{color:"#a3adb4",metalness:.6,roughness:.36},wheel:{color:"#2a343b",roughness:.55},
  plastic:{color:"#343f47",roughness:.5},reserve:{color:"#e9c53f",roughness:.5},
  wing:{color:"#2e4655",roughness:.85},strap:{color:"#47606f",roughness:.85},band:{color:"#5b6e7a",roughness:.8},
  rubber:{color:"#28333b",roughness:.75},hose:{color:"#161d22",roughness:.65},hoseWing:{color:"#35566b",roughness:.65},
  hoseSuit:{color:"#6b7d88",roughness:.65},hoseHP:{color:"#232b31",roughness:.55},accent:{color:"#ff9f43",roughness:.5},
  ring:{color:"#d5dde2",metalness:.6,roughness:.3}
};

/* ---------- writer ---------- */
function sorted(g){
  const index=Uint32Array.from(g.index.array),[remap,unique]=MeshoptEncoder.reorderMesh(index,true,true);
  const out=new THREE.BufferGeometry();
  for(const name of ["position","normal"]){
    const from=g.getAttribute(name).array,to=new Float32Array(unique*3);
    for(let i=0;i<remap.length;i++)if(remap[i]!==0xffffffff)to.set(from.subarray(i*3,i*3+3),remap[i]*3);
    out.setAttribute(name,new THREE.BufferAttribute(to,3));
  }
  out.setIndex(new THREE.BufferAttribute(index,1));
  return out;
}
/** parts: [[name, geometry or list, look, extras],…]. Positions are normalized 16 bit (0.03 mm), so
 *  no node needs a transform; vertex order is kept, so hoses can grow. */
export async function write(path,parts){
  await MeshoptEncoder.ready;
  const doc=new Document(),buffer=doc.createBuffer(),scene=doc.createScene("modell"),materials=new Map(),names=new Set();
  const accessor=(array,type,normalized=false)=>doc.createAccessor().setType(type).setArray(array).setNormalized(normalized).setBuffer(buffer);
  let triangles=0;
  for(const [name,geometry,style,extras={}] of parts){
    if(names.has(name))throw new Error(`To deler heter ${name}`);
    names.add(name);
    let g=Array.isArray(geometry)?join(geometry):geometry;
    const isHose=g.userData?.hose;
    const meta={body:name,...extras};
    if(isHose){meta.ender=g.userData.ends;meta.lengde=Math.round(g.userData.length*1000)/1000}
    else g=mergeVertices(toCreasedNormals(clean(g),PI/3.3),1e-6);
    // Hoses keep their order; the rest is sorted so that it packs well.
    if(!isHose)g=sorted(g);
    const id=JSON.stringify(style);
    if(!materials.has(id)){
      const c=new THREE.Color(style.color);
      materials.set(id,doc.createMaterial().setBaseColorFactor([c.r,c.g,c.b,1]).setMetallicFactor(style.metalness??0)
        .setRoughnessFactor(style.roughness??.5).setDoubleSided(true));
      // Water and other see-through things.
      if(style.opacity<1)materials.get(id).setBaseColorFactor([c.r,c.g,c.b,style.opacity]).setAlphaMode("BLEND");
    }
    const count=g.getAttribute("position").count,Index=count>65535?Uint32Array:Uint16Array;
    const normal=g.getAttribute("normal").array,N=new Int8Array(normal.length);
    for(let i=0;i<normal.length;i++)N[i]=Math.round(Math.max(-1,Math.min(1,normal[i]))*127);
    triangles+=g.index.count/3;
    const primitive=doc.createPrimitive().setMaterial(materials.get(id))
      .setAttribute("POSITION",accessor(Int16Array.from(g.getAttribute("position").array,v=>{
        if(Math.abs(v)>1)throw new Error(`${name} går utenfor en meter`);return Math.round(v*32767)}),"VEC3",true))
      .setAttribute("NORMAL",accessor(N,"VEC3",true))
      .setIndices(accessor(new Index(g.index.array),"SCALAR"));
    if(isHose)primitive.setAttribute("TEXCOORD_0",accessor(new Float32Array(g.getAttribute("uv").array),"VEC2"));
    scene.addChild(doc.createNode(name).setExtras(meta).setMesh(doc.createMesh(name).addPrimitive(primitive)));
  }
  doc.createExtension(KHRMeshQuantization).setRequired(true);
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
  const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({"meshopt.encoder":MeshoptEncoder});
  await io.write(path,doc);
  const {statSync}=await import("node:fs");
  console.log(path.split("/").pop(),(statSync(path).size/1024).toFixed(0)+" kB",triangles+" trekanter",parts.length+" deler");
}
export const portsOf=ports=>({porter:Object.fromEntries(Object.entries(ports).map(([k,v])=>[k,v.p.toArray().map(n=>Math.round(n*1e4)/1e4)]))});
