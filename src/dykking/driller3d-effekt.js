// Things in the water that only some 3D drills have. Everything here is drawn from the pose and the
// clock alone, so a still picture has it too.

/** A tube along points that may move every frame. */
export function createCord(T,{colour="#f2f6f8",radius=.006,points=24,sides=6,material}={}){
  const geometry=new T.BufferGeometry(),count=(points+1)*(sides+1);
  const position=new T.BufferAttribute(new Float32Array(count*3),3),index=[];
  for(let i=0;i<points;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;index.push(a,a+1,b,b,a+1,b+1)}
  geometry.setAttribute("position",position);geometry.setIndex(index);
  const mesh=new T.Mesh(geometry,material||new T.MeshBasicMaterial({color:colour}));mesh.frustumCulled=false;
  const curve=new T.CatmullRomCurve3([new T.Vector3(),new T.Vector3(0,1,0)],false,"centripetal");
  const p=new T.Vector3(),t=new T.Vector3(),n=new T.Vector3(),b=new T.Vector3();
  return {mesh,
    update(route){
      curve.points=route;
      for(let i=0;i<=points;i++){
        curve.getPoint(i/points,p);curve.getTangent(i/points,t);
        n.set(t.z,t.x,t.y).cross(t).normalize();b.crossVectors(t,n);
        for(let j=0;j<=sides;j++){
          const a=j/sides*Math.PI*2,c=Math.cos(a)*radius,s=Math.sin(a)*radius;
          position.setXYZ(i*(sides+1)+j,p.x+n.x*c+b.x*s,p.y+n.y*c+b.y*s,p.z+n.z*c+b.z*s);
        }
      }
      position.needsUpdate=true;
    },
    dispose(){geometry.dispose();mesh.material.dispose()},
  };
}

/** A few words standing in the water, always facing the camera. `height` is in metres. */
export function createLabel(T,text,{height=.12,colour="#ffffff",back="rgba(5,28,44,.78)"}={}){
  const canvas=document.createElement("canvas"),draw=canvas.getContext("2d"),font="650 44px system-ui,sans-serif";
  draw.font=font;
  canvas.width=Math.ceil(draw.measureText(text).width)+40;canvas.height=68;
  draw.font=font;draw.textAlign="center";draw.textBaseline="middle";
  if(back){draw.fillStyle=back;draw.beginPath();draw.roundRect(0,0,canvas.width,68,34);draw.fill()}
  draw.fillStyle=colour;draw.fillText(text,canvas.width/2,36);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const material=new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
  const sprite=new T.Sprite(material);sprite.scale.set(height*canvas.width/68,height,1);sprite.renderOrder=8;
  return {sprite,dispose(){map.dispose();material.dispose()}};
}

/** A thin dashed line between two points, drawn over everything. */
export function createDashes(T,{colour="#dff3fb",opacity=.7,radius=.005,count=24,over=false}={}){
  const geometry=new T.CylinderGeometry(radius,radius,1,6).rotateX(Math.PI/2);
  const material=new T.MeshBasicMaterial({color:colour,transparent:true,opacity,depthWrite:false,depthTest:!over,toneMapped:false});
  const mesh=new T.InstancedMesh(geometry,material,count),dummy=new T.Object3D();
  mesh.frustumCulled=false;mesh.renderOrder=over?7:2;
  return {mesh,
    update(from,to){
      const length=from.distanceTo(to),n=Math.max(1,Math.min(count,Math.round(length/.09)));
      mesh.count=length<.02?0:n;
      for(let i=0;i<mesh.count;i++){
        dummy.position.lerpVectors(from,to,(i+.5)/n);dummy.lookAt(to);dummy.scale.set(1,1,length/n*.55);
        dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    },
    dispose(){geometry.dispose();material.dispose();mesh.dispose()},
  };
}

/** Depth marks beside a line: a short dashed stroke and the depth, at each height given. */
export function createMarks(T,list){
  const group=new T.Group(),own=[],signs=[];
  for(const {text,y,x=0,z=0,dx=.55,dz=0} of list){
    const dashes=createDashes(T,{count:8,radius:.007}),label=createLabel(T,text,{height:.16});
    dashes.update(new T.Vector3(x,y,z),new T.Vector3(x+dx,y,z+dz));
    label.sprite.position.set(x+dx*1.45,y,z+dz*1.45);
    group.add(dashes.mesh,label.sprite);own.push(dashes,label);
    signs.push({sprite:label.sprite,home:label.sprite.position.clone()});
  }
  const point=new T.Vector3(),right=new T.Vector3();
  return {group,
    /** On a narrow screen a number that would be cut by the edge moves in along its line. */
    keepIn(camera){
      camera.updateMatrixWorld();right.setFromMatrixColumn(camera.matrixWorld,0);
      const widen=camera.projectionMatrix.elements[0];
      for(const {sprite,home} of signs){
        sprite.position.copy(home);
        const far=-point.copy(home).applyMatrix4(camera.matrixWorldInverse).z;
        if(far<.1)continue;
        const at=point.copy(home).project(camera).x,half=(sprite.scale.x/2)*widen/far+.03;
        const over=Math.abs(at)+half-1;
        if(over>0)sprite.position.addScaledVector(right,-Math.sign(at)*Math.min(over*far/widen,.8));
      }
    },
    dispose(){own.forEach(o=>o.dispose())}};
}

/**
 * The water a kick throws backward: a soft curl behind each fin, made of thin tapering ribbons that
 * wind outward as they go. `from` is between the fins, `back` the way the water goes.
 */
export function createWash(T){
  const STRANDS=16,SEG=28,count=STRANDS*(SEG+1)*2;
  const geometry=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array(count*3),3),colour=new T.BufferAttribute(new Float32Array(count*4),4),index=[];
  for(let s=0;s<STRANDS;s++)for(let i=0;i<SEG;i++){const a=(s*(SEG+1)+i)*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}
  geometry.setAttribute("position",position);geometry.setAttribute("color",colour);geometry.setIndex(index);
  const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=4;
  const side=new T.Vector3(),up=new T.Vector3(),centre=new T.Vector3(),p=new T.Vector3(),radial=new T.Vector3();
  return {mesh,
    update({from,back,jet,drift=0},clock){
      mesh.visible=jet>.02;
      if(!mesh.visible)return;
      side.set(0,1,0).cross(back).normalize();up.crossVectors(back,side).normalize();
      for(let s=0;s<STRANDS;s++){
        const hand=s%2?1:-1,u=(clock*.55+s/STRANDS)%1,fade=Math.sin(Math.PI*u)*Math.min(1,jet);
        for(let i=0;i<=SEG;i++){
          const k=i/SEG,v=Math.max(0,u-.3+k*.3);
          // The curl turns the other way on the other side, like the two halves of a ring.
          const a=hand*(v*9+s*2.1)+(hand<0?Math.PI:0),r=.05+v*.2+(s%3)*.018;
          centre.copy(from).addScaledVector(back,v*1.15+drift).addScaledVector(side,hand*(.17+v*.1));
          radial.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a));
          p.copy(centre).addScaledVector(radial,r);
          const width=.085*Math.sin(Math.PI*Math.min(1,k*.92+.04))*(.6+v),alpha=Math.min(1,fade*(.25+k)*1.1);
          for(let j=0;j<2;j++){
            const n=(s*(SEG+1)+i)*2+j,w=(j?1:-1)*width/2;
            position.setXYZ(n,p.x+radial.x*w,p.y+radial.y*w,p.z+radial.z*w);
            // Bright along one edge and thin along the other, so it reads as moving water.
            colour.setXYZW(n,j?.93:.45,j?.99:.82,1,j?alpha:alpha*.35);
          }
        }
      }
      position.needsUpdate=colour.needsUpdate=true;
    },
    dispose(){geometry.dispose();material.dispose()},
  };
}

/** Clouds of silt over the bottom. `amount` 0 is clear water, 1 a thick cloud. */
export function createSilt(T,floor){
  const canvas=document.createElement("canvas");canvas.width=canvas.height=128;
  const draw=canvas.getContext("2d");
  // A lumpy soft blot, so that the clouds do not look like balls.
  for(let i=0;i<26;i++){
    const a=i*2.4,r=34*Math.sqrt(i/26),x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,g=draw.createRadialGradient(x,y,0,x,y,28);
    g.addColorStop(0,"rgba(255,255,255,.2)");g.addColorStop(1,"rgba(255,255,255,0)");
    draw.fillStyle=g;draw.fillRect(0,0,128,128);
  }
  const map=new T.CanvasTexture(canvas),group=new T.Group();
  let seed=5;const random=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const puffs=[...Array(70)].map((_,i)=>{
    const material=new T.SpriteMaterial({map,color:["#b7a57e","#9d8f6f","#c6b58d"][i%3],transparent:true,depthWrite:false,rotation:random()*6});
    const sprite=new T.Sprite(material);sprite.renderOrder=5;group.add(sprite);
    return {sprite,u:random(),side:random()-.5,high:random(),phase:random()*6};
  });
  return {group,
    update({x,z,amount},clock){
      group.visible=amount>.02;
      for(const {sprite,u,side,high,phase} of puffs){
        const along=z-u*1.7*Math.min(1.2,.4+amount)+.2,across=x+side*(.5+u*.9);
        const lift=(high**1.5)*(.25+amount*.75)*(.4+u*.6);
        sprite.position.set(across+Math.sin(clock*.5+phase)*.05,floor(across,along)+.17+lift+Math.sin(clock*.7+phase)*.025,along);
        sprite.scale.setScalar((.28+high*.3+u*.2)*(.5+Math.min(1,amount)*.6));
        sprite.material.opacity=Math.min(.9,amount)*(1-high*.4);
      }
    },
    dispose(){map.dispose();puffs.forEach(p=>p.sprite.material.dispose())},
  };
}

/** A straight arrow between two points, drawn over everything. */
export function createArrow(T,colour,{radius=.011,head=.07}={}){
  const material=new T.MeshBasicMaterial({color:colour,depthTest:false,depthWrite:false,transparent:true,toneMapped:false});
  const shaft=new T.Mesh(new T.CylinderGeometry(radius,radius,1,10).translate(0,.5,0),material);
  const tip=new T.Mesh(new T.ConeGeometry(head*.45,head,18).translate(0,-head/2,0),material);
  const group=new T.Group();group.add(shaft,tip);shaft.renderOrder=tip.renderOrder=7;
  const up=new T.Vector3(0,1,0),way=new T.Vector3();
  return {group,material,
    update(from,to){
      way.subVectors(to,from);const length=way.length();
      group.visible=length>head*.6;
      if(!group.visible)return;
      group.position.copy(from);group.quaternion.setFromUnitVectors(up,way.normalize());
      shaft.scale.y=Math.max(.001,length-head*.8);tip.position.y=length;
    },
    dispose(){shaft.geometry.dispose();tip.geometry.dispose();material.dispose()},
  };
}
/** A bent arrow: round `centre` in the plane of `a` and `b`, from angle `from` to angle `to`. */
export function createBend(T,colour,{radius=.011,head=.08}={}){
  const arrow=createArrow(T,colour,{radius,head});
  const material=arrow.material,cord=createCord(T,{radius,points:24,material});
  cord.mesh.renderOrder=7;
  const group=new T.Group();group.add(cord.mesh,arrow.group);
  return {group,material,
    update(centre,a,b,size,from,to){
      group.visible=Math.abs(to-from)>.12;
      if(!group.visible)return;
      const at=t=>centre.clone().addScaledVector(a,Math.cos(t)*size).addScaledVector(b,Math.sin(t)*size);
      cord.update([...Array(9)].map((_,i)=>at(from+(to-from)*i/8*.92)));
      arrow.update(at(from+(to-from)*.9),at(to));
    },
    dispose(){cord.mesh.geometry.dispose();arrow.dispose()},
  };
}
/** Air inside a body, seen through it: a soft glowing egg, brightest at the edge. */
export function createGlow(T,colour="#ffb35c"){
  const geometry=new T.SphereGeometry(1,32,20);
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{tint:{value:new T.Color(colour)}},
    vertexShader:`varying vec3 vN,vV;void main(){vec4 w=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=-w.xyz;gl_Position=projectionMatrix*w;}`,
    fragmentShader:`uniform vec3 tint;varying vec3 vN,vV;void main(){float rim=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.6);
      gl_FragColor=linearToOutputTexel(vec4(tint,.42+rim*.55));}`});
  const mesh=new T.Mesh(geometry,material);mesh.renderOrder=6;
  return {mesh,dispose(){geometry.dispose();material.dispose()}};
}
