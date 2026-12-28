// The one scene of the first aid page. A frame says what to show; the numbers of the pose glide from where
// they are to where the frame wants them. Metres, Y up, the floor is the top of a quay at y=0.
import {createDiver,loadThree} from "./dykker3d.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";
import {createManikin,createQuay,legsFor,showGear,DEPTH} from "./driller3d-redning-scene.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";

const MODEL=new URL("../../assets/models/dykking-oksygen.glb",import.meta.url).href;
const HELPER={suit:"#31617a",panel:"#24475a",fins:"#222222"},PATIENT={suit:"#9a5440",panel:"#6d3b2e",fins:"#222222"};
const GEAR=/^(Vinge|Ryggplate|Flaske|Flaskeband|Forstetrinn|Inflator|Inflatorknapp|Inflatorslange|Computer|Computerskjerm|Computerreim|Innventil|Utventil|Stropper|Spenner|Vektlommer|Vekthandtak|Maske|Maskeskjort|Maskespenner|Maskeglass|Finne.*|Finnelist.*|Finnestropp.*|Hovedventil.*|Reserve.*)$/;

/* ---------- the poses of the resuscitation, the helper kneeling on the manikin's right side ---------- */
const CHEST=[.1,.232,0];
const onChest={R:[.1,.232,0],Rf:[-.9,-.1,.45],Rp:[0,-1,0],L:[.1,.268,0],Lf:[.9,-.1,.45],Lp:[0,-1,0],elbow:.2};
const kneel=(pos,pitch,cam,more={})=>({pos,pitch,cam,aim:0,head:[.45,.4,-.05],look:[.45,.2,0],tilt:0,press:0,grip:0,breathe:0,shake:0,pads:0,phone:0,...onChest,...more});
const HLR_POSES={
  svar:kneel([.3,.5,-.5],45,{az:24,el:24,d:2.5,to:[.2,.3,-.15]},{R:[.16,.215,-.15],Rf:[0,-.2,1],L:[.16,.215,.15],Lf:[.2,-.2,1],Lp:[0,-1,0],shake:1}),
  ring:kneel([.36,.5,-.55],68,{az:28,el:26,d:2.6,to:[.3,.35,-.2]},{R:[.56,.06,-.27],Rf:[.2,-.5,1],L:[.18,.215,-.1],Lf:[0,-.2,1],phone:1}),
  luftvei:kneel([.46,.5,-.52],30,{az:20,el:24,d:1.85,to:[.42,.24,-.1]},{tilt:1,R:[.4,.215,-.02],Rf:[.1,-.1,1],Rp:[0,-1,0],L:[.51,.205,-.02],Lf:[-.1,-.1,1],Lp:[0,-1,0],elbow:-.1}),
  pust:kneel([.46,.5,-.62],-12,{az:52,el:12,d:1.8,to:[.32,.3,-.15]},{tilt:1,aim:1,head:[.44,.34,-.07],look:[-.3,.2,0],R:[.4,.215,-.02],Rf:[.1,-.1,1],L:[.52,.205,-.02],Lf:[-.1,-.1,1],elbow:-.1}),
  blas:kneel([.46,.5,-.62],-16,{az:48,el:14,d:1.6,to:[.36,.28,-.1]},{tilt:1,aim:1,head:[.445,.31,-.02],look:[.445,.19,.03],breathe:1,R:[.4,.21,-.02],Rf:[.1,-.1,1],L:[.51,.2,-.01],Lf:[-.1,-.1,1],elbow:-.1}),
  trykk:kneel([.1,.488,-.24],66,{az:60,el:16,d:2.15,to:[.14,.57,-.06]},{press:1,grip:1,look:[.12,.2,.42]}),
  // Nobody touches the person while the defibrillator works: so the helper is out of the picture.
  starter:kneel([.1,.47,-.46],62,{az:18,el:46,d:2.1,to:[.14,.2,0]},{pads:1,look:[.1,.2,.1]})
};

const mixNumber=(a,b,k)=>Math.abs(b-a)<1e-4?b:a+(b-a)*k;
/** Moves every number of `now` toward `want`; returns true while something is still far off. */
function glide(now,want,k){
  let moving=false;
  for(const [key,to] of Object.entries(want)){
    if(typeof to==="number"){now[key]=mixNumber(now[key]??to,to,k);moving||=now[key]!==to}
    else if(Array.isArray(to)){
      const from=now[key]||=[...to];
      to.forEach((v,i)=>{from[i]=mixNumber(from[i],v,k);moving||=from[i]!==v});
    }else if(to&&typeof to==="object"){moving=glide(now[key]||={},to,k)||moving}
    else now[key]=to;
  }
  return moving;
}

export async function createScene(canvas,{labels,names=[]}={}){
  const T=await loadThree(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),arr=a=>V(a[0],a[1],a[2]);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,globalThis.devicePixelRatio||1));
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.05,40);
  scene.add(new T.HemisphereLight("#dff3ff","#40505a",1.5));
  const sun=new T.DirectionalLight("#fff4e6",1.8);sun.position.set(1.2,2.4,1.8);scene.add(sun);
  const back=new T.DirectionalLight("#9fd8ff",.8);back.position.set(-1.5,1,-2);scene.add(back);

  const loader=new T.GLTFLoader();loader.setMeshoptDecoder(T.MeshoptDecoder);
  const fetched=await fetch(MODEL).then(r=>{if(!r.ok)throw new Error(`Fant ikke modellen (${r.status})`);return r.arrayBuffer()});
  const [gltf,helper,patient]=await Promise.all([loader.parseAsync(fetched,""),createDiver({T,...HELPER}),createDiver({T,...PATIENT})]);
  const part={};
  gltf.scene.traverse(o=>{if(o.isMesh){const name=o.userData?.body||o.parent?.userData?.body||o.name;part[name]=o}});

  const sea={patch:material=>material};
  const quay=createQuay(T,sea,{x0:-1.7,x1:1.9,top:0,z0:-1.3,z1:1.1});
  const doll=createManikin(T,sea);
  scene.add(quay.group,doll.group,helper.group,patient.group);
  await doll.ready;
  for(const diver of [helper,patient])showGear(diver,false,GEAR);

  const own=[],make=(geometry,colour,more={})=>{
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:colour,roughness:.55,...more}));own.push(geometry,mesh.material);return mesh;
  };
  // A phone on the floor, and the defibrillator with its two pads.
  const phone=new T.Group();
  const screen=make(new T.BoxGeometry(.075,.004,.14),"#7fe0a8");screen.position.y=.014;
  phone.add(make(new T.BoxGeometry(.09,.022,.17),"#161d22"),screen);phone.position.set(.56,.012,-.27);phone.rotation.y=.4;
  const starter=new T.Group();
  const box=make(new T.BoxGeometry(.24,.09,.2),"#1f7a4d");box.position.set(.55,.047,.36);
  const lid=make(new T.BoxGeometry(.18,.012,.14),"#eef2f3");lid.position.set(.55,.098,.36);
  starter.add(box,lid);
  const padAt=[[V(.21,.198,-.09),V(0,1,-.4)],[V(.04,.12,.19),V(0,.45,1)]];
  for(const [p,n] of padAt){
    const pad=make(new T.BoxGeometry(.09,.012,.12),"#f1f5f6");pad.position.copy(p);
    pad.quaternion.setFromUnitVectors(V(0,1,0),n.clone().normalize());starter.add(pad);
    const wire=new T.CatmullRomCurve3([p.clone(),p.clone().add(V(.16,.12,.02)),V(.5,.22,.26),V(.55,.1,.34)]);
    starter.add(make(new T.TubeGeometry(wire,32,.006,6),"#ff9f43"));
  }
  scene.add(phone,starter);

  /* ---------- the oxygen kit: groups that can be put where they are needed ---------- */
  // The model holds one piece per colour, named "Group:n". Clear plastic is drawn after what is behind it.
  for(const [name,mesh] of Object.entries(part)){
    if(!mesh.material.transparent)continue;
    mesh.material.depthWrite=false;mesh.material.side=T.DoubleSide;mesh.renderOrder=name.startsWith("Demand")||name.startsWith("Lomme")?3:2;
  }
  const meshes=name=>Object.entries(part).filter(([key])=>key.startsWith(`${name}:`)).map(([,mesh])=>mesh);
  const group=(...list)=>{const g=new T.Group();for(const name of list)g.add(...meshes(name));scene.add(g);return g};
  const bottle=group("Flaske");
  const small=(parent,name,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);g.add(...meshes(name));parent.add(g);return g};
  const kran=small(bottle,"Kran",0,.462,0),needle=small(bottle,"Viser",-.062,.447,.0995),flowKnob=small(bottle,"Flow",.034,.424,.093);
  const reservoir=group("Reservoar"),demand=group("Demand"),knap=small(demand,"Knapp",0,0,0),
    pocket=group("Lomme"),kitCase=group("Koffert","Lokk");
  const [cuffSource]=meshes("Kobling");
  const cuffs=[0,1].map(()=>{const mesh=cuffSource.clone();scene.add(mesh);return mesh});

  const hoseMaterial=new T.MeshStandardMaterial({color:"#7fe0a8",roughness:.3,transparent:true,opacity:.72,depthWrite:false});
  const hose=new T.Mesh(new T.BufferGeometry(),hoseMaterial);hose.frustumCulled=false;hose.renderOrder=1;scene.add(hose);
  // The same tubing rolled up, as it lies in the case.
  const coil=make(new T.TubeGeometry(new T.CatmullRomCurve3([...Array(73)].map((_,i)=>{
    const a=i/72*Math.PI*8,r=.052+.012*(i/72)+.003*Math.sin(i*.7);
    return V(Math.cos(a)*r,.004+i/72*.018+.002*Math.sin(i*1.3),Math.sin(a)*r);
  })),360,.0058,10),"#7fe0a8",{roughness:.3});
  scene.add(coil);
  const dot=new T.SphereGeometry(.0042,10,8),dotMaterial=new T.MeshBasicMaterial({color:"#ffffff"});
  const dots=[...Array(9)].map(()=>{const m=new T.Mesh(dot,dotMaterial);scene.add(m);return m});

  /* The elastic of the mask, laid round the hood once the patient lies still. */
  const strap=make(new T.BufferGeometry(),"#dcefe6",{roughness:.6});strap.frustumCulled=false;scene.add(strap);
  let strapAt="";
  function layStrap(mask){
    const key=mask.position.toArray().map(v=>v.toFixed(3)).join();
    if(key===strapAt)return;
    strapAt=key;
    const hood=[];
    patient.group.traverse(o=>{if(o.isMesh&&/^(Hette|Ansikt)$/.test(String(o.userData?.body||o.name)))hood.push(o)});
    patient.group.updateMatrixWorld(true);
    const world=(x,y,z)=>V(x,y,z).applyQuaternion(mask.quaternion).add(mask.position),centre=world(.014,-.085,0);
    const ray=new T.Raycaster(),round=[];
    for(let i=-6;i<=6;i++){
      const a=i/7.6*Math.PI,dir=world(.014,-.085+Math.cos(a),Math.sin(a)).sub(centre).normalize();
      ray.set(centre.clone().addScaledVector(dir,.3),dir.clone().negate());
      const hit=ray.intersectObjects(hood,false)[0];
      // Where the head rests on the floor the band runs between the two.
      const p=hit?hit.point.addScaledVector(dir,.004):centre.clone().addScaledVector(dir,.1);
      p.y=Math.max(.006,p.y);
      if(i<0&&i>-2||i===0||i===1)continue;
      round.push({a,p});
    }
    const side=s=>round.filter(r=>Math.sign(r.a)===s).sort((a,b)=>Math.abs(a.a)-Math.abs(b.a)).map(r=>r.p);
    const line=[world(.006,.022,.047),...side(1),...side(-1).reverse(),world(.006,.022,-.047)];
    strap.geometry.dispose();
    strap.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(line,false,"centripetal"),96,.0032,8);
  }

  /* The reservoir bag: a soft pillow from the neck toward -X that thins and creases as it empties. */
  const BAG_U=30,BAG_V=16,bag=new T.Group();
  const bagShape=(u,v)=>{
    const wide=u<.3?.011+.047*Math.sin(u/.3*Math.PI/2):u<.8?.058-.006*(u-.3):.055*Math.sqrt(Math.max(0,1-((u-.8)/.215)**2));
    return {x:-u*.172,z:v*wide,t:Math.sin(Math.PI*Math.min(.985,u*.92+.03))**.7*Math.max(0,1-v*v)**.6};
  };
  const grid=(rows,cols)=>{const index=[];for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+1,c=a+cols+1,d=c+1;index.push(a,c,b,b,c,d)}return index};
  const sheet=(rows,cols)=>{
    const geometry=new T.BufferGeometry();geometry.setAttribute("position",new T.BufferAttribute(new Float32Array((rows+1)*(cols+1)*3),3));
    geometry.setIndex(grid(rows,cols));return geometry;
  };
  const filmStyle={transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.14};
  const film=[1,-1].map(()=>make(sheet(BAG_U,BAG_V),"#d3f2e4",{...filmStyle,opacity:.42}));
  const seam=make(sheet(BAG_U*2+1,1),"#eafff6",{...filmStyle,opacity:.85});
  for(const mesh of [...film,seam]){mesh.frustumCulled=false;mesh.renderOrder=2;bag.add(mesh)}
  scene.add(bag);
  function shapeBag(fill,droop){
    const sag=u=>-droop*u*u,crease=(u,v)=>(.0016+.0065*(1-fill))*Math.sin(u*21+v*3)*Math.sin(Math.PI*u)*(1-v*v);
    film.forEach((mesh,face)=>{
      const p=mesh.geometry.attributes.position,way=face?-1:1;
      for(let i=0;i<=BAG_U;i++)for(let j=0;j<=BAG_V;j++){
        const u=i/BAG_U,v=j/BAG_V*2-1,{x,z,t}=bagShape(u,v);
        p.setXYZ(i*(BAG_V+1)+j,x,sag(u)+way*(.001+.027*fill*t)+crease(u,v),z);
      }
      p.needsUpdate=true;mesh.geometry.computeVertexNormals();
    });
    const p=seam.geometry.attributes.position,rows=BAG_U*2+1;
    for(let i=0;i<=rows;i++){
      const low=i<=BAG_U,u=low?i/BAG_U:(rows-i)/BAG_U,{x,z}=bagShape(u,low?-1:1),out=low?-.0045:.0045;
      p.setXYZ(i*2,x,sag(u),z);p.setXYZ(i*2+1,x-.0045*Math.max(0,u-.85)/.15,sag(u),z+out);
    }
    p.needsUpdate=true;seam.geometry.computeVertexNormals();
  }

  const tags=new Map();
  function tag(key,text,position,on){
    let element=tags.get(key);
    if(!element){element=document.createElement("span");labels.append(element);tags.set(key,element)}
    if(element.textContent!==text)element.textContent=text;
    element.classList.toggle("is-on",Boolean(on));
    element.used=true;
    const p=position.clone().project(camera),w=canvas.clientWidth,h=canvas.clientHeight;
    element.style.display=p.z<1&&Math.abs(p.x)<1.05&&Math.abs(p.y)<1.05?"":"none";
    element.style.transform=`translate(${((p.x+1)/2*w).toFixed(1)}px,${((1-p.y)/2*h).toFixed(1)}px) translate(-50%,-50%)`;
  }

  /* ---------- state ---------- */
  let frame=null,want=null,now={},turnAz=0,turnEl=0,clock=0,last=0,request=0,visible=true,still=false,moving=true,disposed=false;

  const unit=a=>arr(a).normalize();
  function helperPose(s,legs,look){
    const state={position:s.pos,yaw:0,pitch:s.pitch,clock,kick:0,legs:legsFor(s.pitch,legs),look};
    helper.body(state);
    return state;
  }
  function hand(side,p,f,n,elbow,shape){
    const x=side==="V"?1:-1;
    helper.arm(side,{p,q:helper.handQuat(side,f,n),shape,elbow:V(x,elbow,-.2).applyQuaternion(helper.q)});
  }

  function hlr(s){
    const t=clock,press=s.press*(still?0:Math.max(0,Math.sin(t*Math.PI*2*110/60))),puff=s.breathe*(still?.6:Math.max(0,Math.sin(t*Math.PI*2/3)));
    doll.set(press,puff,s.tilt);
    phone.visible=s.phone>.5;starter.visible=s.pads>.5;
    const look=arr(s.look),state=helperPose(s,1,look);
    if(s.aim>.01){
      // Bring the head of the helper to the face of the manikin.
      const gap=arr(s.head).sub(helper.from("Hode",0,.04,.82)).multiplyScalar(s.aim);
      gap.y=Math.max(-.07,Math.min(.07,gap.y));
      helper.body({...state,position:[s.pos[0]+gap.x,s.pos[1]+gap.y,s.pos[2]+gap.z]});
    }
    const shake=s.shake*(still?0:Math.sin(t*9)*.014),dip=V(0,-press*DEPTH+shake,0);
    doll.grip.visible=s.grip>.5;
    if(doll.grip.visible){
      // Kneeling upright, the head has to bend further than the diver's look goes, to watch the chest.
      const nod=new T.Quaternion().setFromAxisAngle(V(1,0,0),.42);
      helper.bones.Hals.quaternion.multiply(nod);helper.bones.Hode.quaternion.multiply(nod);
      // The hands are part of the grip: each arm is led straight down into its cuff.
      for(const side of ["H","V"]){
        const wrist=arr(doll.wrists[side]).add(doll.grip.position),q=helper.handQuat(side,V(side==="V"?-.3:.3,-1,.12).normalize(),V(0,0,1));
        helper.arm(side,{p:helper.palm[side].clone().applyQuaternion(q).add(wrist),q,shape:"ingen",elbow:V(side==="V"?1:-1,0,-.2).applyQuaternion(helper.q)});
      }
    }else{
      hand("H",arr(s.R).add(dip),unit(s.Rf),unit(s.Rp),s.elbow,"grep");
      hand("V",arr(s.L).add(dip),unit(s.Lf),unit(s.Lp),s.elbow,"grep");
    }
    tags.forEach(e=>{e.used=false});
    if(s.phone>.5)tag("ring","113",phone.position.clone().add(V(0,.12,0)),true);
    if(s.pads>.5)padAt.forEach(([p],i)=>tag(`pad${i}`,String(i+1),p.clone().add(V(0,.07,0)),true));
  }

  /* A person on the ground, head toward +X. side: arm, cheek, knee, roll and head, each 0 to 1. */
  const straight=s=>[s*.09,0,-.46,s*.1,0,-.88,0,-.7,-.7,0,.7,-.7,0];
  const BENT=[.09,-.37,-.25,.09,.02,-.43,0,-.3,-1,0,1,-.3,0],OVER=[-.09,-.38,-.21,-.12,-.26,-.6,0,-.2,-1,1,0,0,0];
  const blend=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  function lie(s){
    const position=[0,.14+.06*s.roll,0],front=V(0,1,0).lerp(V(0,0,-1),s.roll).normalize();
    const state={position,yaw:90,pitch:0,roll:180-90*s.roll,clock,breath:still?0:Math.sin(clock*1.6)*.35,kick:0,
      legs:[blend(blend(straight(1),BENT,s.knee),OVER,s.roll),straight(-1)]};
    patient.body(state);
    const eyes=patient.from("Hode",0,.05,.8);
    patient.body({...state,look:eyes.clone().addScaledVector(front,1).add(V(.45+.9*s.head,-.25*s.roll,0))});
    const put=(side,p,fingers,palm)=>patient.arm(side,{p,q:patient.handQuat(side,fingers.normalize(),palm.normalize()),shape:"apen",elbow:V(side==="V"?1:-1,-.2,0).applyQuaternion(patient.q)});
    // The right arm, nearest the helper, is laid out on the floor.
    put("H",V(-.02,.05,-.3).lerp(V(.42,.04,-.72),s.arm),V(-1,0,0).lerp(V(.1,0,-1),s.arm),V(0,-1,0).lerp(V(0,1,0),s.arm));
    const cheek=patient.from("Hode",-.11,.02,.78),out=cheek.clone().sub(patient.from("Hode",0,.04,.78)).normalize();
    const palm=cheek.clone().addScaledVector(out,.02);palm.y=Math.max(.025,palm.y);
    const rest=V(-.02,.05,.3);
    put("V",rest.lerp(palm,s.cheek),V(-1,0,0).lerp(V(.7,0,-.7),s.cheek),V(0,-1,0).lerp(out,s.cheek));
    return {eyes};
  }

  function side(s){
    const {eyes}=lie(s);
    helperPose({pos:[.18,.5,-.66],pitch:48},1,eyes);
    const knee=patient.from("LeggV",.09,-.005,-.46),shoulder=patient.from("Bryst",.17,0,.42);
    // One hand follows the head, the other the knee once it is up.
    const toHead=eyes.clone().add(V(-.03,.1,-.08)),toKnee=knee.clone().add(V(0,.07,-.03));
    const low=V(-.15,.4,-.36);
    hand("V",s.roll>.02||s.knee>.5?toHead:s.cheek>.3?patient.from("HandV",.135,-.09,.95):toHead.lerp(shoulder,.5),V(.3,-.3,1).normalize(),V(0,-1,0),-.2,"grep");
    hand("H",low.lerp(toKnee,s.knee),V(-.2,-.3,1).normalize(),V(0,-1,0),-.2,"grep");
    tags.forEach(e=>{e.used=false});
  }

  /* ---------- oxygen ---------- */
  const BOTTLE=V(.98,0,-.34),Y=V(0,1,0),turnY=angle=>new T.Quaternion().setFromAxisAngle(Y,angle);
  function place(g,position,quaternion=turnY(0)){g.position.copy(position);g.quaternion.copy(quaternion)}
  const bagFrom=(mask,fill,droop=0)=>{
    place(bag,V(-.076,.025,0).applyQuaternion(mask.quaternion).add(mask.position),mask.quaternion);
    shapeBag(fill,droop);
  };
  /** The tubing from one fitting to another, each end with its connector. ends: [point, way out of it]. */
  function setHose([a,da],[b,db],mid,thick){
    hose.geometry.dispose();
    const out=(p,d,k)=>p.clone().addScaledVector(d,k);
    const curve=new T.CatmullRomCurve3([out(a,da,.026),out(a,da,.08),mid,out(b,db,.07),out(b,db,.026)],false,"centripetal");
    hose.geometry=new T.TubeGeometry(curve,96,thick,12);
    [[a,da],[b,db]].forEach(([p,d],i)=>{cuffs[i].position.copy(p);cuffs[i].quaternion.setFromUnitVectors(Y,d);cuffs[i].visible=true});
    return curve;
  }
  const KIT_AT={Flaske:[-.26,.21,.06],Kran:[-.26,.465,-.02],Regulator:[-.285,.352,.08],Manometer:[-.345,.44,.09],Flowvelger:[-.175,.425,.1],
    Slange:[-.045,.07,.09],Reservoarmaske:[.075,.085,.11],Demandventil:[.215,.12,-.03],Lommemaske:[.33,.13,.07]};
  function kit(s){
    place(bottle,V(-.26,0,-.02));place(kitCase,V(.14,0,0));
    place(coil,V(-.045,.024,.015));
    place(reservoir,V(.075,.026,.08),turnY(-Math.PI/2));bagFrom(reservoir,.75);
    place(demand,V(.215,.026,-.035),turnY(-Math.PI/2+.5));
    place(pocket,V(.33,.026,.06),turnY(-1.1));
    knap.position.y=0;
    kran.rotation.y=0;needle.rotation.z=-1.4;flowKnob.rotation.z=0;
    tags.forEach(e=>{e.used=false});
    names.forEach((item,i)=>tag(`kit${i}`,String(i+1),arr(KIT_AT[item.id]).add(V(0,.035,0)),frame.look?.includes(item.id)));
  }

  function oxygen(s){
    lie({arm:0,cheek:0,knee:0,roll:0,head:.15});
    const inhale=still?1:Math.max(0,Math.sin(clock*Math.PI*2/3.2)),demanding=s.demand>.5,breathing=s.breathe>.5;
    place(bottle,BOTTLE);
    kran.rotation.y=s.open*4;needle.rotation.z=2.2-s.open*3.6;flowKnob.rotation.z=-s.flow*2.4;
    // The mask goes from the floor beside the head to the face.
    const mouth=patient.from("Hode",0,.025,.845),nose=patient.from("Hode",0,.06,.875);
    const normal=V(0,0,1).applyQuaternion(patient.quat("Hode")).normalize(),up=nose.clone().sub(mouth);
    up.addScaledVector(normal,-up.dot(normal)).normalize();
    const onFace=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(up,normal,up.clone().cross(normal)));
    const worn=mouth.clone().add(nose).multiplyScalar(.5).addScaledVector(normal,-.012);
    const mask=demanding?demand:reservoir,spot=V(.95,.012,.06),lift=Math.sin(s.on*Math.PI)*.16;
    place(mask,spot.clone().lerp(worn,s.on).add(V(0,lift,0)),turnY(-Math.PI/2).slerp(onFace,s.on));
    reservoir.visible=bag.visible=!demanding;demand.visible=demanding;strap.visible=!demanding&&s.on>.97;
    if(strap.visible)layStrap(mask);
    if(!demanding)bagFrom(reservoir,(.15+.85*s.bag)*(breathing?1-.38*inhale:1),.05*s.on);
    // The oxygen goes in on the nipple of the reservoir mask, or on the side of the demand valve.
    const outlet=(demanding?V(.075,.3905,.065):V(0,.3715,.06)).add(BOTTLE),away=unit(demanding?[1,-.4,.2]:[0,-1,0]);
    const inlet=V(...(demanding?[-.057,.074,0]:[-.0574,.0343,-.0258])).applyQuaternion(mask.quaternion).add(mask.position);
    const into=unit(demanding?[-1,0,0]:[-.22,.39,-.89]).applyQuaternion(mask.quaternion);
    hose.visible=s.hose>.5;coil.visible=!hose.visible&&!demanding;
    place(coil,BOTTLE.clone().add(V(-.15,0,.14)));
    hoseMaterial.color.set(demanding?"#2c3a40":"#7fe0a8");
    hoseMaterial.opacity=demanding?1:.72;hoseMaterial.depthWrite=demanding;
    let line=null;
    if(hose.visible){
      const low=outlet.clone().lerp(inlet,.5);low.y=.022;low.z-=.12;
      line=setHose([outlet,away],[inlet,into],low,demanding?.0092:.0064);
    }
    const flows=hose.visible&&s.open>.6&&(demanding?breathing&&inhale>.25:s.flow>.6);
    dots.forEach((mesh,i)=>{
      mesh.visible=Boolean(flows&&line&&!demanding);
      if(mesh.visible)line.getPointAt(still?(i+.5)/dots.length:(clock*.45+i/dots.length)%1,mesh.position);
    });
    // The button on the valve sinks as it opens.
    knap.position.y=demanding&&breathing?-.004*inhale:0;
    tags.forEach(e=>{e.used=false});
    const where={Flaske:BOTTLE.clone().add(V(0,.2,.07)),Kran:BOTTLE.clone().add(V(0,.52,0)),Manometer:BOTTLE.clone().add(V(-.13,.48,.1)),
      Flowvelger:BOTTLE.clone().add(V(.11,.42,.1)),Slange:outlet.clone().add(V(0,-.08,.04)),
      Reservoarmaske:reservoir.position.clone().addScaledVector(Y,.13),Demandventil:demand.position.clone().addScaledVector(Y,.14)};
    for(const id of frame.look||[]){
      const item=names.find(n=>n.id===id);
      if(item&&where[id])tag(`o2${id}`,item.name,where[id],true);
    }
    if(breathing&&demanding)tag("sus",inhale>.25?"Innpust: oksygen strømmer":"Utpust: stengt",worn.clone().add(V(-.12,.22,0)),false);
  }

  /* Where the camera should be for a frame. */
  function view(){
    if(frame.kind==="hlr")return HLR_POSES[frame.pose].cam;
    if(frame.kind==="side")return frame.head?{az:78,el:38,d:2.3,to:[.45,.22,-.2]}:frame.roll?{az:52,el:46,d:2.6,to:[.2,.2,-.2]}:{az:16,el:44,d:2.7,to:[.2,.2,-.2]};
    if(frame.kind==="kit")return {az:5,el:33,d:1.36,to:[.02,.18,-.02]};
    const look=frame.look||[],masked=look.some(id=>id==="Reservoarmaske"||id==="Demandventil");
    if(masked&&frame.on)return frame.demand?{az:30,el:40,d:1.32,to:[.8,.22,-.08]}:{az:34,el:38,d:1.08,to:[.71,.22,-.06]};
    if(masked)return {az:10,el:36,d:1.1,to:[.93,.08,.02]};
    if(look.includes("Slange"))return {az:2,el:14,d:1.1,to:[.98,.38,-.3]};
    if(look.includes("Kran")||look.includes("Flowvelger")||(look.includes("Manometer")&&!frame.breathe))return {az:-4,el:12,d:.68,to:[.97,.425,-.3]};
    return {az:14,el:26,d:2.5,to:[.55,.22,-.18]};
  }
  const target=()=>{
    const pose=frame.kind==="hlr"?HLR_POSES[frame.pose]:frame.kind==="side"?{arm:0,cheek:0,knee:0,roll:0,head:0,...pick(["arm","cheek","knee","roll","head"])}
      :frame.kind==="o2"?{open:0,flow:0,hose:0,bag:0,on:0,breathe:0,demand:0,...pick(["open","flow","hose","bag","on","breathe","demand"])}:{};
    return {...pose,cam:view()};
  };
  const pick=keys=>Object.fromEntries(keys.filter(k=>frame[k]!==undefined).map(k=>[k,frame[k]]));

  function draw(dt){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    moving=glide(now,want,still?1:1-Math.exp(-dt*5));
    const kind=frame.kind,s=now,cam=s.cam;
    doll.group.visible=kind==="hlr";
    helper.group.visible=(kind==="hlr"&&!HLR_POSES[frame.pose]?.pads)||kind==="side";
    patient.group.visible=kind==="side"||kind==="o2";
    phone.visible=starter.visible=false;
    for(const g of [bottle,coil,reservoir,bag,demand,pocket,kitCase])g.visible=kind==="kit"||kind==="o2";
    strap.visible=false;
    cuffs.forEach(c=>{c.visible=false});
    if(kind==="o2")pocket.visible=kitCase.visible=false;
    hose.visible=false;dots.forEach(d=>{d.visible=false});
    // A narrow picture needs the camera further back.
    const aspect=width/height,d=cam.d*Math.max(1,1.15/aspect),az=(cam.az+turnAz)*Math.PI/180,el=Math.max(2,Math.min(80,cam.el+turnEl))*Math.PI/180;
    camera.aspect=aspect;camera.updateProjectionMatrix();
    camera.position.set(cam.to[0]+d*Math.sin(az)*Math.cos(el),cam.to[1]+d*Math.sin(el),cam.to[2]+d*Math.cos(az)*Math.cos(el));
    camera.lookAt(arr(cam.to));camera.updateMatrixWorld();
    if(kind==="hlr")hlr(s);else if(kind==="side")side(s);else if(kind==="kit"){tags.forEach(e=>{e.used=false});kit(s)}else oxygen(s);
    tags.forEach((element,key)=>{if(!element.used){element.remove();tags.delete(key)}});
    renderer.render(scene,camera);
  }
  const lively=()=>!still&&(frame.kind==="hlr"?Boolean(want.press||want.breathe||want.shake):frame.kind!=="kit");
  function tick(time){
    request=0;
    if(disposed||!frame)return;
    const dt=Math.min(.05,last?(time-last)/1000:.016);last=time;clock+=dt;
    draw(dt);
    if(visible&&(moving||lively()))wake();else last=0;
  }
  const wake=()=>{if(!request&&!disposed&&!document.hidden)request=requestAnimationFrame(tick)};
  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(width&&height){renderer.setSize(width,height,false);if(frame)draw(0)}
    wake();
  }
  const watcher=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake()});
  watcher.observe(canvas);
  const sized=new ResizeObserver(resize);sized.observe(canvas);
  const shown=()=>{if(!document.hidden)wake()};
  document.addEventListener("visibilitychange",shown);

  return {
    show(next,{instant=false}={}){
      const first=!frame,changed=first||frame.kind!==next.kind;
      frame=next;still=instant;turnAz=turnEl=0;
      want=target();
      // Going to another kind of picture starts from its own pose.
      if(changed||instant)now={};
      if(first)renderer.setSize(canvas.clientWidth||1,canvas.clientHeight||1,false);
      draw(0);
      wake();
    },
    turn(dx,dy){turnAz-=dx*.35;turnEl=Math.max(-60,Math.min(60,turnEl+dy*.25));if(frame&&still)draw(0);else wake();moving=true},
    resize,
    dispose(){
      disposed=true;cancelAnimationFrame(request);watcher.disconnect();sized.disconnect();document.removeEventListener("visibilitychange",shown);
      helper.dispose();patient.dispose();doll.dispose();quay.dispose();
      for(const mesh of Object.values(part)){mesh.geometry.dispose();mesh.material.dispose()}
      for(const mesh of film.concat(seam,coil,strap))mesh.geometry.dispose();
      own.forEach(o=>o.dispose());hose.geometry.dispose();hoseMaterial.dispose();dot.dispose();dotMaterial.dispose();
      tags.forEach(e=>e.remove());tags.clear();renderer.dispose();
    }
  };
}
