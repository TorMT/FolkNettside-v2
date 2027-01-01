// The jointed diver (assets/models/dykking-dykker-rigg.glb) and the code that moves it. No renderer here,
// so the tests can pose every frame in Node. All positions given to and from a diver are world positions.
export const RIG_URL=new URL("../../assets/models/dykking-dykker-rigg.glb",import.meta.url).href;

let three=null,bytes=null;
export const loadThree=()=>three||=import("../vendor/three/three-full.min.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d").catch(error=>{three=null;throw error});
const loadBytes=()=>bytes||=fetch(RIG_URL).then(r=>{if(!r.ok)throw new Error(`Fant ikke modellen (${r.status})`);return r.arrayBuffer()}).catch(error=>{bytes=null;throw error});

export const SHAPES=["apen","grep","flat","ok","peker"];
/** Radians between forearm and fingers. */
const WRIST=.75;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};

/** One diver: {group, valves, pose(state)}. `data` is the GLB as an ArrayBuffer (tests). */
export async function createDiver({suit,panel,fins,data,T}={}){
  T||=await loadThree();
  data||=await loadBytes();
  const loader=new T.GLTFLoader();
  loader.setMeshoptDecoder(T.MeshoptDecoder);
  // Parsed once for each diver: a skinned model cannot simply be cloned.
  const gltf=await loader.parseAsync(data.slice(0),"");
  return new Diver(T,gltf.scene,{suit,panel,fins});
}

const nameOf=o=>String(o.userData?.body||o.userData?.name||o.name).replace(/_/g," ");

class Diver{
  constructor(T,scene,{suit,panel,fins}){
    this.T=T;this.group=new T.Group();this.group.add(scene);
    const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
    this.V=V;this.Q=Q;
    scene.updateMatrixWorld(true);
    const bones={},nodes={},meshes={};
    scene.traverse(o=>{
      const name=nameOf(o);
      if(o.isBone)bones[name]=o;
      else if(o.isMesh)(meshes[name]||=[]).push(o);
      nodes[name]||=o;
    });
    this.bones=bones;this.nodes=nodes;this.meshes=meshes;
    // Rest positions in the model's own frame; every bone starts with no rotation.
    this.rest={};
    for(const [name,o] of Object.entries(nodes))this.rest[name]=o.getWorldPosition(V());
    for(const [name,o] of Object.entries(bones))this.rest[name]=o.getWorldPosition(V());
    // The loose second stages are taken out of the model; the scene places them itself.
    this.valves=["Hovedventil","Reserve"].map(name=>{
      const node=nodes[name],holder=new T.Group();
      if(node){node.position.set(0,0,0);node.quaternion.identity();holder.add(node)}
      return holder;
    });
    for(const [name,list] of Object.entries(meshes)){
      const colour=name==="Drakt"?suit:name==="Draktpanel"?panel:name.startsWith("Finne")?fins:null;
      for(const mesh of list){
        mesh.frustumCulled=false;
        if(colour){mesh.material=mesh.material.clone();mesh.material.color.set(colour)}
      }
    }
    this.shape={V:"",H:""};
    this.setShape("V","apen");this.setShape("H","apen");
    this.handFrame={};this.palm={};this.tip={};
    for(const s of ["V","H"]){
      const hand=this.rest[`Hand${s}`],palm=this.rest[`Feste handflate ${s}`];
      const fingers=hand.clone().sub(this.rest[`Underarm${s}`]).normalize();
      const offset=palm.clone().sub(hand);
      const out=offset.clone().addScaledVector(fingers,-offset.dot(fingers));
      if(out.length()<.008)out.set(0,-1,0).addScaledVector(fingers,fingers.y);
      this.palm[s]=offset;this.handFrame[s]=this.basis(fingers,out.normalize());
      // The middle of the outermost centimetre of the flat hand: where the fingertips are, from the wrist.
      const ends=[];
      for(const mesh of meshes[`Hand flat ${s}`]||[]){
        const p=mesh.geometry.attributes.position;
        for(let i=0;i<p.count;i++)ends.push(V().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).sub(hand));
      }
      const far=ends.reduce((m,v)=>Math.max(m,v.dot(fingers)),0),outer=ends.filter(v=>v.dot(fingers)>far-.012);
      this.tip[s]=outer.reduce((sum,v)=>sum.add(v),V()).multiplyScalar(1/(outer.length||1));
    }
    this.chest=Q();
  }
  /** Rotation taking the x axis to `x` and the y axis as near `y` as it can go. */
  basis(x,y){
    const {T}=this,a=x.clone().normalize(),b=y.clone().addScaledVector(a,-y.dot(a));
    if(b.lengthSq()<1e-8)b.set(0,1,0).addScaledVector(a,-a.y);
    b.normalize();
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(a,b,a.clone().cross(b)));
  }
  /** World rotation of a hand whose fingers point along `fingers` with the palm facing `palm`. */
  handQuat(side,fingers,palm){return this.basis(fingers,palm).multiply(this.handFrame[side].clone().invert())}
  setShape(side,shape){
    if(this.shape[side]===shape)return;
    this.shape[side]=shape;
    for(const s of SHAPES)for(const mesh of this.meshes[`Hand ${s} ${side}`]||[])mesh.visible=s===shape;
  }

  /**
   * Draws the diver in a few pieces instead of one for every part: all that follows a bone becomes one skin, with the
   * colours in the corners. For scenes with several divers. The hands, the loose second stages and the glass stay on
   * their own. Parts matching `apart` become a skin of their own, found under their names in `meshes`, so they can still
   * be shown and hidden. Call before the materials are changed and the diver is posed.
   */
  join(apart=/$^/){
    const {T,V}=this,model=this.meshes.Drakt[0],{skeleton,bindMatrix}=model,bones=skeleton.bones;
    this.group.updateMatrixWorld(true);
    // Corner in the skin's own frame from corner in the frame of bone i, both at rest.
    const back=bones.map((_,i)=>skeleton.boneInverses[i].clone().multiply(bindMatrix).invert());
    const loose=new Set(this.valves.flatMap(holder=>{const list=[];holder.traverse(o=>list.push(o));return list}));
    // The metal, the soft and the hard, and the face, which is not woven.
    const looks={metall:[.37,.56],myk:[.79,.05],hard:[.56,.06],ansikt:[.6,0]},lots={},sets={};
    for(const [name,list] of Object.entries(this.meshes))for(const mesh of list){
      const {material:m,geometry:g}=mesh;
      if(loose.has(mesh)||m.transparent||name.startsWith("Hand "))continue;
      let up=mesh,face=false;
      while(up&&!up.isBone){face||=/^Ansikt/.test(nameOf(up));up=up.parent}
      const own=mesh.isSkinnedMesh,at=own?0:bones.indexOf(up);
      if(at<0)continue;
      const look=(apart.test(name)?"for seg ":"")+(face?"ansikt":m.metalness>=.2?"metall":m.roughness>=.65?"myk":"hard");
      (sets[look]||=new Set()).add(name);
      const lot=lots[look]||={position:[],normal:[],color:[],skinIndex:[],skinWeight:[],index:[]};
      const move=own?back[0].clone().multiply(mesh.skeleton.boneInverses[mesh.skeleton.bones.indexOf(bones[0])]).multiply(mesh.bindMatrix)
        :back[at].clone().multiply(up.matrixWorld.clone().invert()).multiply(mesh.matrixWorld);
      const turn=new T.Matrix3().getNormalMatrix(move),v=V(),first=lot.position.length/3,{position:p,normal:n,skinIndex:si,skinWeight:sw}=g.attributes;
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(move);lot.position.push(v.x,v.y,v.z);
        v.fromBufferAttribute(n,i).applyMatrix3(turn).normalize();lot.normal.push(v.x,v.y,v.z);
        lot.color.push(m.color.r,m.color.g,m.color.b);
        if(own)for(const part of ["getX","getY","getZ","getW"]){
          lot.skinIndex.push(bones.indexOf(mesh.skeleton.bones[si[part](i)]));lot.skinWeight.push(sw[part](i));
        }else{lot.skinIndex.push(at,0,0,0);lot.skinWeight.push(1,0,0,0)}
      }
      for(let i=0;i<g.index.count;i++)lot.index.push(first+g.index.getX(i));
      // The node stays, since places are measured from it; only its picture is gone.
      mesh.layers.disableAll();
    }
    this.joined=Object.entries(lots).map(([look,lot])=>{
      const geometry=new T.BufferGeometry();
      for(const name of ["position","normal","color"])geometry.setAttribute(name,new T.Float32BufferAttribute(lot[name],3));
      geometry.setAttribute("skinIndex",new T.Uint16BufferAttribute(lot.skinIndex,4));
      geometry.setAttribute("skinWeight",new T.Float32BufferAttribute(lot.skinWeight,4));
      geometry.setIndex(lot.index);
      const [roughness,metalness]=looks[look.split(" ").at(-1)],skin=new T.SkinnedMesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}));
      skin.name=look.endsWith("ansikt")?"Ansikt samlet":`Samlet ${look}`;skin.frustumCulled=false;
      model.parent.add(skin);skin.position.copy(model.position);skin.quaternion.copy(model.quaternion);skin.scale.copy(model.scale);
      skin.updateMatrixWorld(true);skin.bind(skeleton,bindMatrix);
      if(look.startsWith("for seg "))for(const name of sets[look])this.meshes[name].push(skin);
      return skin;
    });
    return this;
  }

  /** Position in the water, breathing, legs and head. Call before asking for anchors. */
  body({position=[0,0,0],yaw=0,pitch=0,roll=0,clock=0,breath=0,kick=1,look=null,twist=0,phase=0,legs=null}={}){
    const {T,group,bones,rest,V,Q}=this,DEG=Math.PI/180;
    group.position.set(position[0],position[1]+breath*.014,position[2]);
    group.rotation.set(-(pitch+breath*.8)*DEG,yaw*DEG,roll*DEG,"YXZ");
    group.updateMatrixWorld(true);
    this.inverse=group.matrixWorld.clone().invert();
    this.q=group.quaternion.clone();
    const spin=(axis,angle)=>Q().setFromAxisAngle(axis,angle);
    const X=V(1,0,0),Y=V(0,1,0);
    // The chest turns a little with a reaching arm and lifts with the breath.
    const chest=spin(Y,twist*DEG).multiply(spin(X,-(1.2+breath*1.1)*DEG));
    bones.Bryst.quaternion.copy(chest);
    this.chest=chest;
    // Neck and head share the turn toward the point the diver looks at.
    bones.Hals.quaternion.identity();bones.Hode.quaternion.identity();
    let yawTo=0,pitchTo=0;
    group.updateMatrixWorld(true);
    if(look){
      const eye=rest["Feste nese"]||rest.Hode;
      const from=this.from("Hode",eye.x,eye.y,eye.z).applyMatrix4(this.inverse);
      const to=look.clone().applyMatrix4(this.inverse).sub(from).applyQuaternion(chest.clone().invert());
      yawTo=clamp(Math.atan2(to.x,to.z),-1,1);
      pitchTo=clamp(Math.atan2(to.y,Math.hypot(to.x,to.z)),-1.1,1.25);
    }
    const share=k=>spin(Y,yawTo*k).multiply(spin(X,-pitchTo*k));
    bones.Hals.quaternion.copy(share(.45));bones.Hode.quaternion.copy(share(.55));
    group.updateMatrixWorld(true);
    // A slow, small frog kick holds the diver in place; the fin blades lag behind the feet.
    for(const [i,s] of ["V","H"].entries()){
      if(legs){this.leg(s,legs[i]);continue}
      const side=i?-1:1,t=clock*1.5+phase+i*.5;
      const hip=rest[`Lar${s}`],knee=rest[`Legg${s}`],ankle=rest[`Fot${s}`];
      const target=ankle.clone().add(V(side*Math.sin(t*.5)*.022*kick,Math.sin(t)*.035*kick,Math.cos(t)*.03*kick));
      const pole=knee.clone().sub(hip.clone().add(ankle).multiplyScalar(.5));
      if(pole.lengthSq()<1e-6)pole.set(0,-1,0);
      const [,lower]=this.limb(`Lar${s}`,`Legg${s}`,`Fot${s}`,hip,target,pole,Q(),false);
      bones[`Fot${s}`].quaternion.copy(lower.invert().multiply(spin(X,Math.sin(t-.6)*.2*kick)));
      bones[`Finne${s}`]?.quaternion.copy(spin(X,Math.sin(t-1.5)*.28*kick));
    }
    group.updateMatrixWorld(true);
    return this;
  }
  /**
   * One leg as asked for: [knee, ankle, where the fin points, where the sole faces, bend of the blade],
   * thirteen numbers in the model frame, so a timeline can blend any two.
   */
  leg(s,[kx,ky,kz,ax,ay,az,tx,ty,tz,sx,sy,sz,flex=0]){
    const {bones,rest,V,Q}=this,hip=rest[`Lar${s}`],ankle=V(ax,ay,az);
    const pole=V(kx,ky,kz).sub(hip.clone().add(ankle).multiplyScalar(.5));
    const [,lower]=this.limb(`Lar${s}`,`Legg${s}`,`Fot${s}`,hip,ankle,pole,Q(),false);
    // At rest the fin points back and a little up, with the sole upward.
    const toe=rest[`Finne${s}`].clone().sub(rest[`Fot${s}`]).normalize(),sole=V(0,1,0).addScaledVector(toe,-toe.y).normalize();
    const turn=this.basis(V(tx,ty,tz),V(sx,sy,sz)).multiply(this.basis(toe,sole).invert());
    bones[`Fot${s}`].quaternion.copy(lower.invert().multiply(turn));
    bones[`Finne${s}`]?.quaternion.setFromAxisAngle(toe.clone().cross(sole).normalize(),flex);
  }
  /** Two bone chain in the model frame. Returns the model-frame rotations of both bones. */
  limb(a,b,c,root,target,hint,parent,follow){
    const {bones,rest,V}=this;
    const s0=rest[a],e0=rest[b],w0=rest[c],l1=s0.distanceTo(e0),l2=e0.distanceTo(w0);
    const start=root.clone();
    let line=target.clone().sub(start);
    if(follow){
      // The shoulder comes along when the hand reaches far.
      const lift=smooth((l1+l2)*.82,(l1+l2)*1.12,line.length())*.07;
      start.addScaledVector(line.clone().normalize(),lift);
      line=target.clone().sub(start);
    }
    const d=clamp(line.length(),Math.abs(l1-l2)+.002,l1+l2-.0005),dir=line.normalize();
    const pole=hint.clone().addScaledVector(dir,-hint.dot(dir));
    if(pole.lengthSq()<1e-8)pole.set(0,-1,0).addScaledVector(dir,dir.y);
    pole.normalize();
    const cos=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1);
    const elbow=start.clone().addScaledVector(dir,l1*cos).addScaledVector(pole,l1*Math.sqrt(1-cos*cos));
    const end=start.clone().addScaledVector(dir,d);
    const restDir=w0.clone().sub(s0).normalize(),mid=e0.clone().sub(s0);
    let restPole=mid.addScaledVector(restDir,-mid.dot(restDir));
    if(restPole.lengthSq()<1e-6)restPole=V(0,-1,0).addScaledVector(restDir,restDir.y);
    restPole.normalize();
    const n0=restPole.clone().cross(restDir),n=pole.clone().cross(dir);
    const turn=(from,to)=>this.basis(to,n).multiply(this.basis(from,n0).invert());
    const upper=turn(e0.clone().sub(s0),elbow.clone().sub(start)),lower=turn(w0.clone().sub(e0),end.clone().sub(elbow));
    const bone=bones[a];
    bone.quaternion.copy(parent.clone().invert().multiply(upper));
    // Moving the joint itself keeps the hand exactly where it was asked to be.
    if(follow){
      bone.parent.updateWorldMatrix(true,false);
      bone.position.copy(bone.parent.worldToLocal(start.clone().applyMatrix4(this.group.matrixWorld)));
    }
    bones[b].quaternion.copy(upper.clone().invert().multiply(lower));
    return [upper,lower];
  }
  /** Puts the palm of one hand (or, as `tip` goes to 1, its fingertips) at `p` with world rotation `q`. `elbow` points where the elbow should go. */
  arm(side,{p,q,shape="apen",elbow,tip=0}){
    const {bones,rest,V}=this,sign=side==="V"?1:-1;
    const model=this.q.clone().invert().multiply(q);
    const palm=p.clone().applyMatrix4(this.inverse);
    const held=this.palm[side].clone().lerp(this.tip[side],tip);
    const bone=bones[`Overarm${side}`];
    bone.position.copy(rest[`Overarm${side}`]).sub(rest.Bryst);
    this.group.updateMatrixWorld(true);
    const shoulder=bone.getWorldPosition(V()).applyMatrix4(this.inverse);
    const hint=elbow?elbow.clone().applyQuaternion(this.q.clone().invert()):V(sign*.8,-.75,-.25);
    const along=rest[`Hand${side}`].clone().sub(rest[`Underarm${side}`]).normalize();
    let lower;
    // A wrist only bends so far: past that the hand turns toward the forearm, with the palm still in place.
    for(let pass=0;pass<4;pass++){
      const wrist=palm.clone().sub(held.clone().applyQuaternion(model));
      bone.position.copy(rest[`Overarm${side}`]).sub(rest.Bryst);
      [,lower]=this.limb(`Overarm${side}`,`Underarm${side}`,`Hand${side}`,shoulder,wrist,hint,this.chest,true);
      if(pass===3)break;
      const hand=along.clone().applyQuaternion(model),arm=along.clone().applyQuaternion(lower),bend=hand.angleTo(arm);
      if(bend<=WRIST)continue;
      const turn=new this.T.Quaternion().setFromUnitVectors(hand,arm);
      model.premultiply(this.Q().slerp(turn,(bend-WRIST)/bend));
    }
    bones[`Hand${side}`].quaternion.copy(lower.invert().multiply(model));
    this.setShape(side,shape);
    bone.updateMatrixWorld(true);
  }
  /** World position of a named node or bone. */
  at(name){return (this.bones[name]||this.nodes[name]).getWorldPosition(this.V())}
  quat(name){return (this.bones[name]||this.nodes[name]).getWorldQuaternion(this.Q())}
  /** A point given in the frame of a bone as it was at rest (model coordinates), in the world. */
  from(bone,x,y,z){
    const b=this.bones[bone],r=this.rest[bone];
    return this.V(x-r.x,y-r.y,z-r.z).applyMatrix4(b.matrixWorld);
  }
  /** Whole pose in one go: body first, then {hands:{V,H}}. */
  pose(state){
    this.body(state);
    for(const [side,hand] of Object.entries(state.hands||{}))this.arm(side,hand);
    return this;
  }
  dispose(){
    for(const root of [this.group,...this.valves])root.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();o.skeleton?.dispose()});
  }
}
