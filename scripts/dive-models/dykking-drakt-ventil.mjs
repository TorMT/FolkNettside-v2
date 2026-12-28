// Inlet and exhaust valve: cut in half to show how they work, and whole for taking off and putting on.
// node scripts/dive-models/dykking-drakt-ventil.mjs
import * as K from "./dykking-drakt-lib.mjs";
const {THREE,V,join,at,aim,clean,cyl,torus,ball,rbox,tube,lathe,MAT,PI,TAU,lerp}=K;

/* Valve axis +Y, outside of the suit upwards, the fabric at y=0. A profile is a closed polygon
   [radius, height], counterclockwise; `half` keeps what lies behind z=0 and closes the cut. */
const revolve=(poly,start,length,seg)=>poly.map((a,i)=>{const b=poly[(i+1)%poly.length];
  return clean(new THREE.LatheGeometry([new THREE.Vector2(...a),new THREE.Vector2(...b)],seg,start,length))});
const face=(poly,side)=>clean(new THREE.ShapeGeometry(new THREE.Shape(poly.map(([r,y])=>new THREE.Vector2(side*r,y)))));
const half=poly=>join(revolve(poly,PI/2,PI,32),face(poly,1),face(poly,-1));
const whole=poly=>join(revolve(poly,0,TAU,64));
const rect=(r0,r1,y0,y1)=>[[r0,y0],[r1,y0],[r1,y1],[r0,y1]];

const cloth=rect(.022,.098,-.0015,.0015);
const washer=rect(.022,.043,-.0045,-.0018);
const nut=[[.019,-.016],[.038,-.016],[.043,-.012],[.043,-.0048],[.019,-.0048]];
/* Inlet: a stem through the suit, a flange, the chamber with a seat, and the button. */
const inBody=[[.0125,-.018],[.0185,-.018],[.0185,.0018],[.046,.0018],[.046,.008],[.043,.011],[.031,.012],[.031,.04],[.027,.043],[.0215,.043],[.0215,.0165],[.007,.0165],[.007,.013],[.0125,.011]];
const button=[[0,.049],[.0205,.049],[.0205,.054],[.016,.058],[0,.059]];
const rod=rect(0,.0042,.008,.049);
const disc=rect(0,.0115,.0075,.0118);
const seatRing=(y,r,t)=>torus(r,t,{seg:64}).rotateX(PI/2).translate(0,y,0);
const halfRing=(y,r,t)=>join(clean(new THREE.TorusGeometry(r,t,8,40,PI)).rotateX(-PI/2).translate(0,y,0),
  [1,-1].map(s=>clean(new THREE.CircleGeometry(t,14)).translate(s*r,y,0)));
const spring=(y0,y1,r,turns,full=false)=>tube(Array.from({length:turns*24+1},(_,i)=>{const u=i/(turns*24),a=(full?u*turns*TAU:PI+((u*turns)%1)*PI);return V(Math.cos(a)*r,lerp(y0,y1,u),Math.sin(a)*r*(full?1:1))}),.0012,{seg:turns*40,side:6});
const coil=(y0,y1,r,turns)=>tube(Array.from({length:turns*20+1},(_,i)=>{const u=i/(turns*20),a=u*turns*TAU;return V(Math.cos(a)*r,lerp(y0,y1,u),Math.sin(a)*r)}),.0012,{seg:turns*32,side:6});
/* The nipple of the hose, pointing to the left. */
const nippleAlong=[[0,.0072],[.006,.0072],[.006,.0095],[.014,.0095],[.014,.0072],[.036,.0072],[.036,.0042],[0,.0042]];
const nipple=poly=>g=>g;
const sideways=g=>g.rotateZ(PI/2).translate(-.03,.029,0);
const nippleHalf=sideways(half(nippleAlong.map(([y,r])=>[r,y])));
const nippleWhole=sideways(whole([[.0042,0],[.0072,0],[.0072,.006],[.0095,.006],[.0095,.014],[.0072,.014],[.0072,.036],[.0042,.036]]));
const hoseBit=sideways(whole([[.0075,.034],[.0105,.034],[.0105,.085],[.0075,.085]]));

/* Exhaust: a base with holes, the membrane, a spring, and the cap that is turned. */
const outBase=[[.012,-.018],[.018,-.018],[.018,.0018],[.048,.0018],[.048,.009],[.044,.012],[.04,.02],[.035,.02],[.035,.0085],[.012,.0085]];
const hub=rect(0,.004,-.004,.0085),spoke=rect(.004,.012,.0035,.006);
const dome=(hs,extra={})=>K.turned([[hs[0],.0006],[hs[1],.009],[hs[2],.018],[hs[3],.027]],.0019,{nu:24,nv:32,...extra}).rotateZ(PI/2);
const FLAT=[.0112,.0106,.0099,.0098],UP=[.019,.0178,.0145,.0098];
const plate=rect(0,.022,.0125,.0155);
const cap=[[.012,.036],[.02,.036],[.02,.04],[.035,.04],[.035,.022],[.04,.022],[.043,.028],[.043,.042],[.038,.047],[.012,.047]];
const capWhole=join(whole(cap),Array.from({length:28},(_,i)=>{const a=i/28*TAU;return at(rbox(.0042,.017,.0042,.0014),{p:[Math.cos(a)*.0432,.0335,Math.sin(a)*.0432],r:[0,-a,0]})}),
  [0,1,2].map(i=>at(rbox(.02,.0022,.0045,.001),{p:[Math.cos(i*TAU/3)*.022,.0476,Math.sin(i*TAU/3)*.022],r:[0,-i*TAU/3,0]})));
const capMark=at(rbox(.004,.002,.012,.0008),{p:[0,.0482,.031]});

const arrow=pts=>{const last=V(...pts.at(-1)),dir=last.clone().sub(V(...pts.at(-2))).normalize();
  return join(tube(pts.map((p,i)=>i===pts.length-1?last.clone().addScaledVector(dir,-.007):V(...p)),.0019,{seg:40,side:8}),
    aim(lathe([[0,0],[.0052,0],[0,.009]],{seg:16,round:.001}),dir.toArray(),last.clone().addScaledVector(dir,-.0085).toArray()))};
const gas=join(arrow([[-.105,.029,.004],[-.06,.029,.004],[-.024,.029,.004]]),arrow([[-.012,.026,.004],[-.0095,.012,.004],[-.0095,-.008,.004],[-.012,-.034,.004]]),arrow([[.012,.026,.004],[.0095,.012,.004],[.0095,-.008,.004],[.012,-.034,.004]]));
const airOut=join([-1,1].map(s=>arrow([[s*.008,-.038,.004],[s*.009,-.008,.004],[s*.019,.0065,.004],[s*.031,.014,.004],[s*.0235,.03,.004],[s*.009,.043,.004],[s*.012,.07,.004]])));
const water=join([-.035,0,.035].map(x=>arrow([[x,.115,.02],[x,.075,.02]])));
const bubbles=K.foam([[-.012,.062,.012],[.02,.075,.004],[0,.095,.01]],{n:12,spread:.012,size:.006,seed:7});
const sand=K.foam([[.012,.0125,.0],[-.018,.012,.002]],{n:8,spread:.006,size:.0015,seed:3});

const m=K.mat(.42,.3,-.075,0,0),gt=K.glueTube();
const ORANGE=MAT.orange,BODY={color:"#2e3a45",roughness:.38},BODYLIGHT={color:"#5c6e7d",roughness:.4};
await K.write(K.out("ventil"),[
  ["Matte",m.base,MAT.mat],["Rutenett",m.lines,MAT.matLine],
  ["Stoff snitt",half(cloth),MAT.fabric],["Stoff",whole(cloth),MAT.fabric],
  ["Skive snitt",half(washer),MAT.white],["Mutter snitt",half(nut),BODYLIGHT],
  ["Skive",whole(washer),MAT.white],["Mutter",join(whole(nut),Array.from({length:10},(_,i)=>at(rbox(.006,.0095,.006,.002),{p:[Math.cos(i/10*TAU)*.0425,-.0105,Math.sin(i/10*TAU)*.0425],r:[0,-i/10*TAU,0]}))),BODYLIGHT],
  ["Innhus snitt",half(inBody),BODY],["Sete",halfRing(.0128,.0093,.0016),ORANGE],["Stempel",join(half(rod),half(disc)),MAT.steel],["Knapp snitt",half(button),ORANGE],
  ["Fjær inn",coil(.019,.048,.012,6),MAT.steel,[coil(.019,.041,.012,6)]],["O-ring snitt",halfRing(.0405,.0246,.0022),MAT.seal],["Nippel snitt",nippleHalf,MAT.brass],
  ["Innhus",whole(inBody),BODY],["Knapp",join(whole(button),whole(rect(0,.018,.04,.05))),ORANGE],["Nippel",nippleWhole,MAT.brass],["Slange",hoseBit,MAT.plastic],["O-ring",seatRing(-.02,.0195,.0024),MAT.seal],
  ["Uthus snitt",half(outBase),BODY],["Nav",join(half(hub),half(spoke)),BODYLIGHT],["Membran snitt",dome(FLAT,{from:0,to:.5}),ORANGE,[dome(UP,{from:0,to:.5})]],["Plate",half(plate),MAT.steel],
  ["Fjær ut",coil(.0158,.036,.0155,4),MAT.steel,[coil(.0205,.036,.0155,4)]],["Lokk snitt",half(cap),BODYLIGHT],
  ["Uthus",whole(outBase),BODY],["Membran",dome(FLAT),ORANGE],["Lokk",capWhole,BODYLIGHT],["Lokkmerke",capMark,ORANGE],
  ["Gass",gas,MAT.green],["Luft ut",airOut,MAT.white],["Vann",water,MAT.blue],["Bobler",bubbles,MAT.soap],["Sand",sand,MAT.chalk]
]);
