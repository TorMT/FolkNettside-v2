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
  const group=new T.Group(),own=[];
  for(const {text,y,x=0,z=0,dx=.55,dz=0} of list){
    const dashes=createDashes(T,{count:8,radius:.007}),label=createLabel(T,text,{height:.16});
    dashes.update(new T.Vector3(x,y,z),new T.Vector3(x+dx,y,z+dz));
    label.sprite.position.set(x+dx*1.45,y,z+dz*1.45);
    group.add(dashes.mesh,label.sprite);own.push(dashes,label);
  }
  return {group,dispose(){own.forEach(o=>o.dispose())}};
}
