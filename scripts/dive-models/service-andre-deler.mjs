// Shapes the second-stage models added after the G260 share: a tube with real openings, a pierced
// plate, hand tools and the air colours. Working end of a tool in the origin, shaft along +X.
import * as D from "./deler.mjs";
import {PI,TAU} from "./service-deler.mjs";
const {THREE,V,join,at,aim,lathe,torus,ball,rbox,tube,slab}=D;
export const tool={color:"#7f8c95",metalness:.7,roughness:.4},orange={color:"#ff9f43",roughness:.5},dark={color:"#2b343b",roughness:.6},
  air={color:"#ffb35c",roughness:.55},low={color:"#4aa8e0",roughness:.5},plastic={color:"#46525b",roughness:.55},shell={color:"#313d46",roughness:.5},
  glass={color:"#dff3ff",roughness:.1,opacity:.22},water={color:"#4aa8e0",roughness:.2,opacity:.7};

/** A tube along x with openings that go through its wall. A hole is {a,x,w,h}: a round or, with `square`,
 *  a rectangular opening at angle a (0 is +Y, -PI/2 is -Z), w long along the tube and h round it. */
export function holeTube(x0,x1,R,r,holes=[],{nx=64,na=96}={}){
  const open=(x,a)=>holes.some(hole=>{
    let d=a-hole.a;d=Math.atan2(Math.sin(d),Math.cos(d));
    const u=(x-hole.x)/(hole.w/2),v=d*R/(hole.h/2);
    return hole.square?Math.abs(u)<1&&Math.abs(v)<1:u*u+v*v<1;
  });
  const gone=(i,j)=>open(x0+(i+.5)/nx*(x1-x0),(j+.5)/na*TAU);
  const position=[],index=[];
  const point=(i,j,rad)=>{const a=j/na*TAU;position.push(x0+i/nx*(x1-x0),Math.cos(a)*rad,Math.sin(a)*rad);return position.length/3-1};
  const quad=(a,b,c,d)=>{const p=point(...a),q=point(...b),s=point(...c),t=point(...d);index.push(p,s,q,p,t,s)};
  for(let i=0;i<nx;i++)for(let j=0;j<na;j++){
    if(gone(i,j))continue;
    quad([i,j,R],[i+1,j,R],[i+1,j+1,R],[i,j+1,R]);
    quad([i,j,r],[i,j+1,r],[i+1,j+1,r],[i+1,j,r]);
    // Walls where the wall of the tube ends: at the two ends and round every opening.
    if(i===0||gone(i-1,j))quad([i,j,R],[i,j+1,R],[i,j+1,r],[i,j,r]);
    if(i===nx-1||gone(i+1,j))quad([i+1,j,R],[i+1,j,r],[i+1,j+1,r],[i+1,j+1,R]);
    if(gone(i,(j+na-1)%na))quad([i,j,R],[i,j,r],[i+1,j,r],[i+1,j,R]);
    if(gone(i,(j+1)%na))quad([i,j+1,R],[i+1,j+1,R],[i+1,j+1,r],[i,j+1,r]);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals();
  return g;
}
/** A round plate across the x axis from x0 to x1, with a hole in the middle and more holes in a ring or
 *  wherever `more` draws them (shape coordinates are [z,y] turned about). */
export function plate(x0,x1,R,hole=0,{ring=0,count=0,size=0,turn=0,more=[]}={}){
  const s=new THREE.Shape();s.absarc(0,0,R,0,TAU,false);
  const cut=(x,y,r)=>{const h=new THREE.Path();h.absarc(x,y,r,0,TAU,true);s.holes.push(h)};
  if(hole)cut(0,0,hole);
  for(let i=0;i<count;i++){const a=turn+i/count*TAU;cut(Math.cos(a)*ring,Math.sin(a)*ring,size)}
  s.holes.push(...more);
  return slab(s,x1-x0,Math.min(.0006,(x1-x0)/3),{seg:32,steps:2}).rotateY(PI/2).translate((x0+x1)/2,0,0);
}
/** A curved slot in a plate, at radius r from angle a to b. */
export function slot(r,a,b,width){
  const h=new THREE.Path(),n=12,at_=(q,t)=>[Math.cos(t)*q,Math.sin(t)*q];
  const points=[...Array.from({length:n+1},(_,i)=>at_(r+width/2,a+(b-a)*i/n)),...Array.from({length:n+1},(_,i)=>at_(r-width/2,b+(a-b)*i/n))];
  points.forEach(([x,y],i)=>h[i?"lineTo":"moveTo"](x,y));
  return h;
}
/** A thin shell of revolution round x with openings: `profile` is its middle line as [radius, x] points,
 *  from the inside out, and `open(radius, angle)` says where it is cut away. */
export function shellOfRevolution(profile,thick,open=()=>false,{na=96,per=6}={}){
  const line=[];
  for(let i=0;i<profile.length-1;i++)for(let k=0;k<per;k++){const f=k/per;line.push([0,1].map(j=>profile[i][j]+(profile[i+1][j]-profile[i][j])*f))}
  line.push(profile.at(-1));
  const normal=i=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],r=b[0]-a[0],x=b[1]-a[1],n=Math.hypot(r,x)||1;return [-x/n,r/n]};
  const nr=line.length-1,position=[],index=[];
  const gone=(i,j)=>i<0||i>=nr||open((line[i][0]+line[i+1][0])/2,((j+na)%na+.5)/na*TAU);
  const point=(i,j,side)=>{const a=j/na*TAU,[dr,dx]=normal(i),r=line[i][0]+dr*side*thick/2,x=line[i][1]+dx*side*thick/2;position.push(x,Math.cos(a)*r,Math.sin(a)*r);return position.length/3-1};
  /* Each face is turned so that it looks away from the middle of the wall. */
  const quad=(corners,inside)=>{
    const p=corners.map(c=>point(...c)),at_=k=>V(...position.slice(p[k]*3,p[k]*3+3));
    const n=at_(1).sub(at_(0)).cross(at_(2).sub(at_(0))),away=at_(0).add(at_(2)).multiplyScalar(.5).sub(inside);
    index.push(...n.dot(away)>=0?[p[0],p[1],p[2],p[0],p[2],p[3]]:[p[0],p[2],p[1],p[0],p[3],p[2]]);
  };
  for(let i=0;i<nr;i++)for(let j=0;j<na;j++){
    if(gone(i,j))continue;
    const a=(j+.5)/na*TAU,r=(line[i][0]+line[i+1][0])/2,middle=V((line[i][1]+line[i+1][1])/2,Math.cos(a)*r,Math.sin(a)*r);
    for(const side of [1,-1])quad([[i,j,side],[i+1,j,side],[i+1,j+1,side],[i,j+1,side]],middle);
    if(gone(i-1,j))quad([[i,j,1],[i,j+1,1],[i,j+1,-1],[i,j,-1]],middle);
    if(gone(i+1,j))quad([[i+1,j,1],[i+1,j+1,1],[i+1,j+1,-1],[i+1,j,-1]],middle);
    if(gone(i,j-1))quad([[i,j,1],[i+1,j,1],[i+1,j,-1],[i,j,-1]],middle);
    if(gone(i,j+1))quad([[i,j+1,1],[i+1,j+1,1],[i+1,j+1,-1],[i,j+1,-1]],middle);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals();
  return g;
}
/** Says if the angle lies in one of `count` slots, each `arc` long, the first starting at `from`. */
export const slotted=(count,arc,from=0)=>angle=>((angle-from)%(TAU/count)+TAU/count)%(TAU/count)<arc;
/** A wire ring round x with an opening, like a locking ring. */
export const clip=(x,r,thick,gap=.5,turn=0)=>torus(r,thick,{seg:64,side:8,arc:TAU-gap}).rotateZ(turn+gap/2).rotateY(PI/2).translate(x,0,0);

/* ---------- hand tools ---------- */
export const xx=(profile,seg=32)=>aim(lathe(profile,{seg,round:.0006}),[1,0,0],[0,0,0]);
const grip=(from,r=.0068,long=.036)=>xx([[0,from],[r*.6,from],[r,from+.004],[r*.88,from+long*.45],[r,from+long-.004],[r*.7,from+long],[0,from+long+.001]]);
/** A flat screwdriver with a blade `width` wide. */
export const driver=(width,long=.055)=>join(at(rbox(.012,width,.0011,.0004),{p:[.006,0,0]}),xx([[0,.01],[Math.min(.0028,width/2.4),.012],[.0024,long],[0,long]],20),grip(long-.001));
export const cross=(long=.05)=>join([0,1].map(k=>at(rbox(.007,.0032,.0008,.0003),{p:[.0035,0,0],r:[k*PI/2,0,0]})),xx([[0,.006],[.0022,.007],[.0022,long],[0,long]],16),grip(long-.001));
export const awl=(long=.05)=>join(xx([[0,0],[.0004,.001],[.0016,.016],[.0016,long],[0,long]],14),grip(long-.001,.0075,.028));
/** A hooked O-ring tool of plastic or brass. */
export const pick=()=>join(tube([V(0,.0042,0),V(.0006,.001,0),V(.006,0,0),V(.05,0,0)],.0011,{seg:30,side:8}),grip(.048,.0052,.05));
export {grip};
/** A water column that shows how hard you must suck before air comes, at the mouthpiece face z. */
export function column(z,x0=0,y0=0){
  const at_=(x,y,d=.03)=>V(x0+x,y0+y,z-d),path=[at_(0,0,0),at_(0,-.004,.022),at_(.012,-.02),at_(.022,-.044),at_(.034,-.056),at_(.046,-.044),at_(.046,.005),at_(.046,.03)];
  const inside=tube([at_(.021,-.040),at_(.026,-.050),at_(.034,-.056),at_(.043,-.050),at_(.046,-.040),at_(.046,-.016)],.0031,{seg:36,side:10});
  const scale=join(at(rbox(.018,.075,.003,.001),{p:[x0+.062,y0-.02,z-.032]}),Array.from({length:8},(_,i)=>at(rbox(i%2?.006:.01,.0009,.001,.0003),{p:[x0+.058,y0-.051+i*.0088,z-.03]})));
  return [["Sugemåler rør",tube(path,.0042,{seg:80,side:12}),glass],["Sugemåler vann",inside,water],["Sugemåler skala",scale,plastic]];
}
