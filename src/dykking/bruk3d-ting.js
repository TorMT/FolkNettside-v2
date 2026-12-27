// What the equipment scenes build themselves: lamps and their beams, lights, readouts in the corner,
// and pieces of the other equipment models shown close.
import {createLabel,createCord,createDashes} from "./driller3d-effekt.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

export const AMBER="#ffb35c";
const font=(size,weight=650)=>`${weight} ${size}px system-ui,sans-serif`;

/** Meshes, materials and labels of one scene, all kept in one group so they can be thrown away. */
export function builder(T,patch){
  const group=new T.Group(),own=[];
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const mat=(color,{rough=.55,metal=.05,light=.3,...more}={})=>patch(new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,...more}),light,false);
  const flat=(color,more={})=>new T.MeshBasicMaterial({color,toneMapped:false,...more});
  const mesh=(geometry,material,at=[0,0,0],parent=group)=>{const m=new T.Mesh(geometry,material);m.position.set(...at);parent.add(m);return m};
  const sub=(at=[0,0,0],parent=group)=>{const g=new T.Group();g.position.set(...at);parent.add(g);return g};
  const label=(text,height,at=[0,0,0],parent=group,style)=>{const l=createLabel(T,text,{height,...style});l.sprite.position.set(...at);parent.add(l.sprite);own.push(l);return l.sprite};
  const cord=({color,...options},parent=group)=>{const c=createCord(T,{colour:color,...options});parent.add(c.mesh);return c};
  const dashes=(options)=>{const d=createDashes(T,options);group.add(d.mesh);return d};
  /** A tube along fixed points. */
  const tube=(points,radius,material,parent=group)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),48,radius,12),material,[0,0,0],parent);
  const box=(w,h,d,material,at,parent=group,round=.012)=>{
    // A box with rounded edges, pushed out from its rounded middle.
    const g=new T.BoxGeometry(w,h,d,6,6,6),p=g.getAttribute("position"),v=V(),inner=V(),r=Math.min(round,w/2,h/2,d/2);
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      inner.set(Math.max(-w/2+r,Math.min(w/2-r,v.x)),Math.max(-h/2+r,Math.min(h/2-r,v.y)),Math.max(-d/2+r,Math.min(d/2-r,v.z)));
      v.sub(inner);if(v.lengthSq()>1e-12)v.setLength(r).add(inner);else v.add(inner);
      p.setXYZ(i,v.x,v.y,v.z);
    }
    g.computeVertexNormals();
    return mesh(g,material,at,parent);
  };
  return {T,V,group,mat,flat,mesh,sub,label,cord,dashes,tube,box,keep:x=>{own.push(x);return x},dispose(){own.forEach(o=>o.dispose())}};
}

const nameOf=o=>String(o.userData?.body||o.userData?.name||o.name).replace(/_/g," ");

/** The named meshes of a loaded equipment model, centred, `size` metres across at the most. */
export function partsOf(T,model,pattern,{size,patch}){
  const copy=model.clone(true),drop=[];
  copy.updateMatrixWorld(true);
  const box=new T.Box3(),one=new T.Box3();
  copy.traverse(o=>{
    if(!o.isMesh)return;
    let named=o;
    while(named.parent&&named.parent!==copy&&/^(mesh|primitive)?[ _]?\d*$/i.test(nameOf(named)))named=named.parent;
    if(pattern&&!pattern.test(nameOf(named))){drop.push(o);return}
    // Its own geometry and material, so two scenes never free the same one.
    o.geometry=o.geometry.clone();o.material=o.material.clone();
    if(o.material.transparent){o.material.opacity=Math.min(o.material.opacity,.3);o.material.depthWrite=false;o.renderOrder=2}
    patch(o.material,.35,false);
    box.union(one.setFromObject(o));
  });
  drop.forEach(o=>o.removeFromParent());
  const centre=box.getCenter(new T.Vector3()),span=box.getSize(new T.Vector3());
  const group=new T.Group(),inner=new T.Group();
  const scale=size?size/Math.max(span.x,span.y,span.z):1;
  inner.scale.setScalar(scale);inner.position.copy(centre).multiplyScalar(-scale);
  inner.add(copy);group.add(inner);
  group.userData={span:span.multiplyScalar(scale),centre,scale};
  return group;
}

/** A soft round light, for lamps seen head on. */
export function glowSprite(T,color,size){
  const canvas=document.createElement("canvas");canvas.width=canvas.height=128;
  const draw=canvas.getContext("2d"),g=draw.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,"#ffffff");g.addColorStop(.16,color);g.addColorStop(.4,`${color}44`);g.addColorStop(1,`${color}00`);
  draw.fillStyle=g;draw.fillRect(0,0,128,128);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
  sprite.scale.setScalar(size);sprite.renderOrder=6;
  return sprite;
}

/**
 * A lamp beam: a real light on what it hits, the cone it makes in the water and the specks drifting
 * in it. `aim(from,to,{half,power,colour})`; half is half the beam angle in degrees.
 */
export function createBeam(T,{color="#eaf6ff",length=3.4,shadowless=true}={}){
  const group=new T.Group();
  const light=new T.SpotLight(color,0,14,.2,.55,1.1),target=new T.Object3D();
  light.target=target;group.add(light,target);
  const cone=new T.CylinderGeometry(1,.02,1,40,24,true).rotateX(Math.PI/2).translate(0,0,.5);
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{tint:{value:new T.Color(color)},power:{value:1}},
    vertexShader:`varying float vU;varying vec3 vN,vV;void main(){vU=position.z;vec4 w=modelViewMatrix*vec4(position,1.);
      vN=normalize(normalMatrix*normal);vV=-w.xyz;gl_Position=projectionMatrix*w;}`,
    fragmentShader:`uniform vec3 tint;uniform float power;varying float vU;varying vec3 vN,vV;void main(){
      float edge=pow(abs(dot(normalize(vN),normalize(vV))),1.7);
      gl_FragColor=vec4(tint,power*edge*pow(1.-vU,1.3)*.3*smoothstep(0.,.03,vU));}`});
  const mesh=new T.Mesh(cone,material);mesh.frustumCulled=false;mesh.renderOrder=4;group.add(mesh);
  const COUNT=260,at=new Float32Array(COUNT*3),seeds=[];
  let s=5;const random=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<COUNT;i++)seeds.push([Math.sqrt(random()),random()*6.283,.06+random()*.94,random()]);
  const dust=new T.BufferGeometry();dust.setAttribute("position",new T.BufferAttribute(at,3));
  const specks=new T.Points(dust,new T.PointsMaterial({color,size:.012,transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending}));
  specks.frustumCulled=false;group.add(specks);
  const way=new T.Vector3(),z=new T.Vector3(0,0,1),side=new T.Vector3(),up=new T.Vector3(),p=new T.Vector3();
  return {group,
    aim(from,to,{half=7,power=1,clock=0,reach=length}={}){
      group.visible=power>.01;
      way.subVectors(to,from);
      const far=Math.min(reach,way.length()+.35);way.normalize();
      const tan=Math.tan(half*Math.PI/180),r=far*tan;
      mesh.position.copy(from);mesh.quaternion.setFromUnitVectors(z,way);mesh.scale.set(r,r,far);
      material.uniforms.power.value=power*Math.min(1.4,Math.sqrt(9/half));
      // The same light spread wider is weaker on every spot.
      light.position.copy(from);target.position.copy(from).add(way);
      light.angle=Math.min(1.3,half*Math.PI/180*1.25);light.intensity=power*Math.min(42,330/half);
      side.set(0,1,0).cross(way).normalize();up.crossVectors(way,side);
      seeds.forEach(([radius,a,u,phase],i)=>{
        const along=((u+clock*.012*(1+phase))%1)*far,k=radius*tan*along;
        p.copy(from).addScaledVector(way,along).addScaledVector(side,Math.cos(a)*k).addScaledVector(up,Math.sin(a)*k+Math.sin(clock+phase*9)*.006);
        at.set([p.x,p.y,p.z],i*3);
      });
      dust.attributes.position.needsUpdate=true;specks.material.opacity=.7*Math.min(1,power);
    },
    dispose(){cone.dispose();material.dispose();dust.dispose();specks.material.dispose()},
  };
}

/**
 * A picture drawn on a canvas that stays in a corner of the view, the same size at every distance.
 * `tall` is the share of the view's height; `corner` is [-1 or 1, -1 or 1] for left or right, bottom or top.
 */
export function createPanel(T,width,height,paint){
  const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
  const draw=canvas.getContext("2d"),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const material=new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
  const sprite=new T.Sprite(material);sprite.renderOrder=9;
  let shown=null;
  return {group:sprite,
    place(camera,{corner=[1,1],tall=.4}={}){
      const far=1,half=Math.tan(camera.fov*Math.PI/360)*far;
      let h=half*2*tall,w=h*width/height;
      const most=half*camera.aspect*2*.62;
      if(w>most){h*=most/w;w=most}
      sprite.position.set(corner[0]*(half*camera.aspect-w/2-half*.07),corner[1]*(half-h/2-half*.07),-far).applyMatrix4(camera.matrixWorld);
      sprite.scale.set(w,h,1);
    },
    update(key,...args){
      if(key===shown)return;
      shown=key;draw.clearRect(0,0,width,height);paint(draw,...args);map.needsUpdate=true;
    },
    dispose(){map.dispose();material.dispose()},
  };
}
export const rounded=(draw,x,y,w,h,r,fill,stroke,line=6)=>{
  draw.beginPath();draw.roundRect(x,y,w,h,r);
  if(fill){draw.fillStyle=fill;draw.fill()}
  if(stroke){draw.strokeStyle=stroke;draw.lineWidth=line;draw.stroke()}
};
export const words=(draw,text,x,y,size,color="#ffffff",align="center",weight)=>{
  draw.font=font(size,weight);draw.fillStyle=color;draw.textAlign=align;draw.textBaseline="middle";draw.fillText(text,x,y);
};

/** A surface marker buoy standing on its foot: orange with two reflecting bands. */
export function buoy(b,{height=1,radius=.075,color="#ff5a1f",parent=b.group}={}){
  const {T}=b,g=b.sub([0,0,0],parent),cloth=b.mat(color,{rough:.6,emissive:"#3a0c02"}),band=b.mat("#e9f4f6",{rough:.3});
  const points=[[0,0],[radius*.45,.001],[radius*.6,height*.05],[radius,height*.22],[radius,height*.9],[radius*.82,height*.965],[radius*.4,height*.995],[0,height]];
  b.mesh(new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),28),cloth,[0,0,0],g);
  for(const y of [.3,.84])b.mesh(new T.CylinderGeometry(radius*1.02,radius*1.02,height*.05,28,1,true),band,[0,height*y,0],g);
  return g;
}

/** A diving cylinder with a rounded shoulder, a neck and a valve with its knob to one side. */
export function cylinder(b,{radius=.086,height=.58,color="#c9d3d8",parent=b.group,at=[0,0,0]}={}){
  const {T}=b,g=b.sub(at,parent),steel=b.mat(color,{rough:.35,metal:.5}),brass=b.mat("#d7e2e8",{rough:.3,metal:.8}),rubber=b.mat("#14181c",{rough:.6});
  const r=radius,h=height;
  const points=[[0,0],[r*.82,0],[r,h*.04],[r,h-r*.9],[r*.93,h-r*.5],[r*.68,h-r*.14],[r*.3,h],[.022,h+.012],[0,h+.012]];
  b.mesh(new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),40),steel,[0,0,0],g);
  b.mesh(new T.CylinderGeometry(r*1.015,r*1.015,.05,40),rubber,[0,.03,0],g);
  b.mesh(new T.CylinderGeometry(.022,.024,.075,20),brass,[0,h+.045,0],g);
  b.mesh(new T.CylinderGeometry(.018,.018,.05,18).rotateZ(Math.PI/2),brass,[.035,h+.06,0],g);
  b.mesh(new T.CylinderGeometry(.03,.03,.028,24).rotateZ(Math.PI/2),rubber,[.07,h+.06,0],g);
  return g;
}

/** Signal flag A: white by the staff, blue outward with a notch in the far end. */
export function flagA(b,{width=.36,height=.3,parent=b.group,at=[0,0,0]}={}){
  const {T}=b,g=b.sub(at,parent),shapes=[
    [[0,0],[width/2,0],[width/2,height],[0,height]],
    [[width/2,0],[width,0],[width*.78,height/2],[width,height],[width/2,height]]];
  shapes.forEach((points,i)=>b.mesh(new T.ShapeGeometry(new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))),b.flat(i?"#1668c9":"#f4f8fa",{side:T.DoubleSide}),[0,0,0],g));
  b.mesh(new T.CylinderGeometry(.008,.008,height*2.2,8),b.mat("#d7e2e8",{metal:.6}),[-.006,0,0],g);
  return g;
}
