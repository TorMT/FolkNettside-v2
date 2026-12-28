import test from "node:test";
import assert from "node:assert/strict";
import {useThree,inspect,stl,zip,threeMF} from "../src/dykking/service-verktoy-mesh.js";
import {TOOLS,toolOf} from "../src/dykking/service-verktoy-liste.js";
import {solids,defaults,valid,hookSize,faceSize,cradleSize,jawSize,pinSize,seatSize,pocketAt,plates,TRAY1} from "../src/dykking/service-verktoy-former.js";
import {html,endHTML,viewHTML,readme,bundle,NOTICE} from "../src/dykking/service-verktoy.js";
import {gaugeSize,postSize,cupSize,clampSize} from "../src/dykking/service-verktoy-andre.js";
import {SECONDS} from "../src/dykking/service-modeller.js";
import {GUIDES,guidesFor} from "../src/dykking/service.js";
import {TEXT} from "../src/dykking/service-tekst.js";

useThree(await import("../src/vendor/three/three-full.min.js"));
const made=(id,values={},clearance=.2,part="hel")=>solids(toolOf(id),values,clearance,part)[0][1];
const near=(a,b,what)=>assert.ok(Math.abs(a-b)<=.05,`${what}: ${a.toFixed(3)} skal være ${b}`);
let seed=3;const random=()=>(seed=(seed*48271)%2147483647)/2147483647;

/** Rays straight down through the solid: it is entered and left in turn, never twice over (no overlap, nothing inside out). */
function simple({v,f},rays=60){
  const {min,max}=inspect({v,f});
  for(let n=0;n<rays;n++){
    const x=min[0]+random()*(max[0]-min[0]),y=min[1]+random()*(max[1]-min[1]),hits=[];
    for(const t of f){
      const [a,b,c]=t.map(i=>v[i]),d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
      if(Math.abs(d)<1e-12)continue;
      const s=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d,u=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d;
      if(s>=0&&u>=0&&s+u<=1)hits.push([a[2]+s*(b[2]-a[2])+u*(c[2]-a[2]),Math.sign(d)]);
    }
    hits.sort((p,q)=>q[0]-p[0]);
    let inside=0;
    for(const [,way] of hits){inside+=way;assert.ok(inside===0||inside===1,`overlapp ved ${x.toFixed(2)}, ${y.toFixed(2)}`)}
    assert.equal(inside,0);
  }
}
const closed=(mesh,what)=>{
  const r=inspect(mesh);
  assert.equal(r.open,0,`${what}: åpne kanter`);assert.equal(r.flat,0,`${what}: nullflater`);assert.ok(r.volume>0,`${what}: volum`);
};

test("every tool and test piece is closed, the right way out and without overlap, also at the limits",()=>{
  for(const tool of TOOLS){
    const sets=[[defaults(tool),.2],[Object.fromEntries(tool.fields.map(f=>[f.key,f.min])),0],[Object.fromEntries(tool.fields.map(f=>[f.key,f.max])),.6]];
    for(let i=0;i<6;i++)sets.push([Object.fromEntries(tool.fields.map(f=>[f.key,random()<.5?(random()<.5?f.min:f.max):f.min+random()*(f.max-f.min)])),random()*.6]);
    for(const [values,clearance] of sets)for(const part of ["hel","prove"])for(const [,mesh] of solids(tool,values,clearance,part)){
      closed(mesh,`${tool.id} ${part} ${JSON.stringify(values)}`);simple(mesh,25);
    }
  }
});

const points=(mesh,keep)=>mesh.v.filter(keep);
const lo=(list,d)=>Math.min(...list.map(p=>p[d])),hi=(list,d)=>Math.max(...list.map(p=>p[d]));
const at=(z,h)=>Math.abs(z-h)<1e-6;

test("the fitting surfaces match the numbers within 0,05 mm",()=>{
  for(const [id,p,c] of [["kappe",{d:54,hole:4,depth:3},.2],["klemme",{d:47.3,hole:5.1,depth:2.6},.3]]){
    const tool=toolOf(id),v=valid(tool,p),s=hookSize(v,c),mesh=made(id,p,c),level=Math.min(.8,s.pin/4);
    const floor=points(mesh,q=>at(q[2],level));
    near(Math.min(...floor.filter(q=>q[0]>s.ri*.7).map(q=>Math.hypot(q[0],q[1]))),v.d/2+c,`${id} innvendig radius`);
    const tip=floor.filter(q=>q[1]>0&&at(q[1],s.ri-s.reach));
    near(hi(tip,0)-lo(tip,0),v.hole-2*c,`${id} tapp`);near(s.ri-lo(tip,1),v.depth-.3,`${id} tappens lengde`);
  }
  {
    const p={bcd:72,width:5,len:10,height:3,count:4},s=faceSize(valid(toolOf("front"),p),.2),mesh=made("front",p);
    // The grip straight up: its foot lies on the plate.
    const foot=points(mesh,q=>at(q[2],s.plate)&&Math.abs(q[0])<=s.l/2+.1&&Math.abs(q[1]-36)<=s.w/2+.1);
    near(hi(foot,0)-lo(foot,0),10-.4,"knast lengde");near(hi(foot,1)-lo(foot,1),5-.4,"knast bredde");
    near((hi(foot,1)+lo(foot,1))/2,36,"knast sirkel");near(inspect(mesh).max[2]-s.plate,3,"knast høyde");
  }
  {
    const s=cradleSize({d:96},.2),ring=points(made("vugge",{d:96}),q=>at(q[2],5)||at(q[2],4+16-1));
    near(Math.min(...ring.map(q=>Math.hypot(q[0],q[1]))),48.2,"vugge");near(s.ri,48.2,"vugge");
  }
  {
    const p={width:100,height:30,groove:18},s=jawSize(p,.2),mesh=made("bakker",p),one=points(mesh,q=>q[0]<s.thick+1);
    near(inspect(mesh).size[2],100,"bakke bredde");
    const groove=one.filter(q=>Math.abs(q[2]-.7)<1e-6&&Math.abs(q[1]-s.vc)<s.half-1.5&&q[0]>1);
    for(const q of groove)near(Math.hypot(q[0]-(s.thick+s.r-s.deep),q[1]-s.vc),18/2+.2,"spor");
    assert.ok(groove.length>10);
  }
  near(hi(points(made("pirk",{cord:2}),q=>at(q[0],1.4)),1)*2,3,"pirk spiss");
  near(inspect(made("pirk",{length:130})).size[0],130,"pirk lengde");
  {
    const mesh=made("pinne",{bore:5,reach:45}),shaft=points(mesh,q=>at(q[0],45));
    near(hi(shaft,1)-lo(shaft,1),4.6,"pinne diameter");near(hi(shaft,2)-lo(shaft,2),4.6,"pinne høyde");near(pinSize({bore:5},.2).d,4.6,"pinne");
  }
  {
    const blade=points(made("sete",{slot:1.6,slotLength:5,bore:8}),q=>at(q[0],0)),s=seatSize({slot:1.6,slotLength:5,bore:8},.2);
    near(hi(blade,1)-lo(blade,1),5,"blad bredde");near(hi(blade,2)-lo(blade,2),1.2,"blad tykkelse");near(s.bladeT,1.2,"blad");
  }
  {
    const p={pw:50,pd:44,ph:12},mesh=made("brett1",p),[x,y]=pocketAt(p,plates(TRAY1)[0].names,0);
    const pocket=points(mesh,q=>at(q[2],1.6)&&Math.abs(q[0]-x)<=25.1&&Math.abs(q[1]-y)<=22.1);
    near(hi(pocket,0)-lo(pocket,0),50,"rom bredde");near(hi(pocket,1)-lo(pocket,1),44,"rom dybde");near(inspect(mesh).max[2],13.6,"brett høyde");
  }
  near(inspect(made("stativ",{peg:8,tall:45},.2,"prove")).max[2],18,"prøvepigg");
  const tag=inspect(made("etiketter",{width:48,height:16},.2,"prove"));near(tag.size[0],48,"etikett");near(tag.size[1],16,"etikett");
});

test("round parts have at least 64 segments",()=>{
  const ring=points(made("stativ",{},.2,"prove"),q=>at(q[2],2)&&Math.abs(Math.hypot(q[0],q[1])-4)<1e-3);
  assert.ok(ring.length>=64,String(ring.length));
  const pin=points(made("pinne"),q=>at(q[0],45));
  assert.ok(pin.length>=64,String(pin.length));
});

test("numbers are kept inside their limits",()=>{
  const tool=toolOf("kappe"),p=valid(tool,{d:"999",hole:"3,5",depth:"abc",length:""});
  assert.deepEqual([p.d,p.hole,p.depth,p.length],[80,3.5,3,120]);
});

test("test pieces are small, and the default trays and tools fit a 220 mm printer",()=>{
  for(const tool of TOOLS){
    for(const [,mesh] of solids(tool,{},.2,"prove"))assert.ok(inspect(mesh).volume<6000,`${tool.id} prøvebit`);
    for(const [,mesh] of solids(tool,{},.2))assert.ok(Math.max(...inspect(mesh).size)<=220,`${tool.id} er for stor`);
  }
});

test("the download holds STL, 3MF and a readme with the notice",()=>{
  const tool=toolOf("kappe"),{name,data}=bundle(tool,{},.2,"hel"),text=new TextDecoder("latin1").decode(data);
  assert.equal(name,"V1-kappe.zip");
  for(const file of ["LESMEG.txt","V1-kappe.stl","V1-kappe.3mf"])assert.ok(text.includes(file),file);
  const note=readme(tool,{},.2,"hel");
  for(const line of NOTICE)assert.ok(note.includes(line));
  assert.ok(note.includes("eksempel, ikke målt"));assert.ok(!readme(tool,{d:58},.2,"hel").includes("diameter på endekappen: 58  (eksempel"));
  const mesh=made("pirk"),bytes=stl(mesh);
  assert.equal(bytes.length,84+50*mesh.f.length);
  assert.equal(new DataView(bytes.buffer).getUint32(80,true),mesh.f.length);
  assert.equal(new DataView(threeMF(mesh).buffer).getUint32(0,true),0x04034b50);
  assert.equal(zip([["a","b"]]).length,30+1+1+46+1+22);
});

test("the tab is part of the guide, every step it points to exists, and it renders without holes",()=>{
  assert.ok(GUIDES.some(guide=>guide.id==="utskrift"));
  for(const tool of TOOLS)for(const [step,tab] of tool.steps){
    assert.ok(tool.second||TEXT[step],`${tool.id}: ${step}`);
    assert.ok((tool.second?guidesFor("dst",tool.second):GUIDES).find(guide=>guide.id===tab)?.steps.some(item=>item.id===step),`${tool.id}: ${step} i ${tab}`);
  }
  for(const out of [html(),endHTML(),viewHTML()])assert.doesNotMatch(out,/undefined|NaN|\[object/);
  assert.match(html(),/eksempel, mål selv/);assert.match(endHTML(),/Skal ikke skrives ut/);
});

test("the tools of the other second stages match the numbers within 0,05 mm",()=>{
  const p={d:80,rim:3,lift:2.5},bridge=made("armmaler",p),s=gaugeSize(p,.2);
  const under=points(bridge,q=>q[2]>.29&&q[2]<7.71).filter(q=>Math.abs(q[0])<s.long/2-s.foot+.01&&q[1]<6);
  near(hi(under,1)-inspect(bridge).min[1],2.5,"høyde over kanten");
  near(postSize({bore:10,reach:30},.2).d,9.6,"stolpe");near(inspect(made("b6",{reach:30})).max[2],38,"stolpe høyde");
  const cup=points(made("cyklonpress",{d:69,wall:2.4,deep:18}),q=>q[2]>10),c=cupSize({d:69,wall:2.4,deep:18},.2);
  near(Math.max(...cup.map(q=>Math.hypot(q[0],q[1]))),34.3,"kopp ute");near(Math.min(...cup.map(q=>Math.hypot(q[0],q[1]))),c.ri,"kopp inne");
  const hole=points(made("jetholder",{d:21}),q=>q[2]>.55&&q[2]<9.45&&Math.hypot(q[0],q[1])<12);
  near(Math.min(...hole.map(q=>Math.hypot(q[0],q[1]))),clampSize({d:21},.2).r,"holder");
  const ring=points(made("xl4ring",{bcd:70,width:4,height:3,count:3}),q=>q[2]>7.2&&q[1]>25);
  near((hi(ring,1)+lo(ring,1))/2,35,"tapp sirkel");near(hi(ring,0)-lo(ring,0),3.6,"tapp diameter");
});

test("a tool of one second stage takes the place of the steel tool in that stage's step",()=>{
  for(const tool of TOOLS.filter(item=>item.second)){
    const scene=SECONDS[tool.second].pack.scenes()[tool.use.step];
    assert.ok(scene?.tools?.some(item=>item.parts.includes(tool.use.old)),tool.id);
    assert.ok(tool.steps.some(([step])=>step===tool.use.step),tool.id);
    assert.deepEqual(Object.keys(valid(tool,tool.use.fit)).filter(key=>tool.use.fit[key]!==undefined&&valid(tool,tool.use.fit)[key]!==tool.use.fit[key]),[],`${tool.id}: målene er utenfor grensene`);
  }
});
