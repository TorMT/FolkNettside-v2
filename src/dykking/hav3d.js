// The sea around the 3D drills: water that darkens downward, the surface seen from below, shafts of light,
// a sand bottom with stones and weed, drifting specks and bubbles. The net of light is water-light.js.
import {underWater} from "./water-light.js?v=71310071537ab16ed64798d79eac7598647afd19";

export const FLOOR=-2.6,SURFACE=4.6;
// Written straight to the screen (no colour conversion), so these are the colours that are seen.
const GLSL=`
vec3 seaColour(vec3 d){
  vec3 deep=vec3(.020,.110,.173),mid=vec3(.040,.250,.350),top=vec3(.059,.388,.510);
  vec3 c=mix(deep,mid,smoothstep(-.55,.02,d.y));
  c=mix(c,top,smoothstep(.0,.55,d.y));
  return c+vec3(.16,.34,.38)*pow(max(d.y,0.),6.);
}`;

export function createSea(T,{seed=7,surface=SURFACE}={}){
  const group=new T.Group(),time={value:0},own=[],level={value:surface};
  const keep=x=>{own.push(x);return x};
  let s=seed;const random=()=>(s=(s*16807)%2147483647)/2147483647;
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const fog={value:.085};

  /** Cloth, light and water haze for one standard material. */
  function patch(material,light=.55,cloth=true){
    if(material.userData.dySea)return material;
    material.userData.dySea=true;
    underWater(material,{unit:1,light,cloth});
    const before=material.onBeforeCompile;
    material.onBeforeCompile=shader=>{
      before(shader);
      shader.uniforms.dyFog=fog;
      shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vSea;")
        .replace("#include <fog_vertex>","#include <fog_vertex>\nvSea=(modelMatrix*vec4(transformed,1.)).xyz-cameraPosition;");
      shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vSea;uniform float dyFog;\n"+GLSL)
        .replace("#include <fog_fragment>",`{float far=max(length(vSea)-1.4,0.);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,seaColour(normalize(vSea)),1.-exp(-far*far*dyFog*dyFog-far*dyFog*.35));}`);
    };
    material.customProgramCacheKey=()=>"dy-water-sea";
    return material;
  }
  const shader=(vertex,fragment,more={})=>keep(new T.ShaderMaterial({uniforms:{time,level},vertexShader:vertex,fragmentShader:`uniform float time,level;\n${GLSL}\n${fragment}`,...more}));
  const add=(geometry,material)=>{const mesh=new T.Mesh(keep(geometry),material);mesh.frustumCulled=false;group.add(mesh);return mesh};
  const vertex=`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;

  // Open water all round.
  const sky=add(new T.SphereGeometry(40,32,20),shader(vertex,`varying vec3 vP;void main(){vec3 d=normalize(vP-cameraPosition);
    vec3 c=seaColour(d);
    // Seen from over the surface there is sky above the horizon.
    if(cameraPosition.y>level)c=d.y>0.?mix(vec3(.72,.85,.9),vec3(.3,.55,.78),smoothstep(0.,.45,d.y)):mix(vec3(.55,.74,.8),vec3(.03,.23,.34),smoothstep(0.,.12,-d.y));
    float h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
    gl_FragColor=vec4(c+(h-.5)/255.,1.);}`,{side:T.BackSide,depthWrite:false}));
  sky.renderOrder=-2;

  // The underside of the waves: Snell's window. Straight up the sky comes through, as a soft bright disc
  // whose edge the waves stir; outside it the surface is a mirror of the dark water.
  const top=add(new T.PlaneGeometry(70,70).rotateX(Math.PI/2),shader(vertex,`varying vec3 vP;
    // Long soft swells that move across each other, so the light never stands still or forms spots.
    vec2 slope(vec2 p){
      vec2 s=vec2(0.);
      s+=vec2(1.,.35)*cos(dot(p,vec2(1.,.35))*1.3+time*1.1)*.5;
      s+=vec2(-.4,1.)*cos(dot(p,vec2(-.4,1.))*1.9-time*.9+sin(p.x*.6))*.35;
      s+=vec2(.7,-.8)*cos(dot(p,vec2(.7,-.8))*3.3+time*1.6+sin(p.y*.9))*.18;
      return s;
    }
    void main(){vec3 d=normalize(vP-cameraPosition);float l=length(vP.xz-cameraPosition.xz);
      vec2 n=slope(vP.xz)*smoothstep(26.,4.,l);
      vec3 c;float alpha=1.;
      if(cameraPosition.y>level){
        float glint=smoothstep(.45,1.1,n.x+n.y)*exp(-l*.05);
        c=mix(mix(vec3(.035,.24,.34),vec3(.55,.74,.8),smoothstep(5.,30.,l)),vec3(.78,.91,.94),glint*.7);alpha=.86;
      }else{
        // How far from straight up the eye looks, pushed about by the slope of the water.
        float up=d.y+(n.x*d.x+n.y*d.z)*.11+(n.x+n.y)*.025;
        float window=smoothstep(.55,.82,up);
        float shimmer=.5+.5*sin(n.x*3.1+n.y*2.3+time*.4);
        c=seaColour(d)*(1.+.22*(shimmer-.5));
        vec3 sky=mix(vec3(.25,.6,.72),vec3(.66,.88,.93),smoothstep(.75,1.,up));
        c=mix(c,sky+vec3(.07)*(shimmer-.5),window*exp(-l*.045));
        // A brighter rim where the window ends.
        c+=vec3(.1,.2,.22)*exp(-pow((up-.68)*11.,2.))*(.4+shimmer)*exp(-l*.07);
      }
      gl_FragColor=vec4(c,alpha);}`,{side:T.DoubleSide,transparent:true}));
  top.position.y=surface;top.renderOrder=1;

  // Shafts of light: flat sheets that turn toward the camera and sway.
  const rayMaterial=shader(`varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec2 vU;varying vec3 vP;void main(){
      float across=pow(sin(vU.x*3.14159),2.),down=smoothstep(0.,.75,vU.y);
      float flicker=.65+.35*sin(time*.55+vP.x*2.3)*sin(time*.31+vP.z*1.7);
      float near=smoothstep(.8,3.,length(vP-cameraPosition));
      gl_FragColor=vec4(.55,.86,.95,across*down*flicker*near*.085);}`,
    {transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
  const rays=[...Array(9)].map((_,i)=>{
    const wide=.35+random()*.8,mesh=add(new T.PlaneGeometry(wide,9),rayMaterial);
    mesh.userData={x:(i-4)*1.5+random(),z:-2.5-random()*4.5,phase:random()*6};
    mesh.position.set(mesh.userData.x,surface-4.4,mesh.userData.z);
    return mesh;
  });

  // Sand with low ripples; the narrow furrows are drawn by the shader, so they cost no triangles.
  const height=(x,z)=>FLOOR+Math.sin(x*.55+1)*Math.sin(z*.47)*.16+Math.sin(x*5.2+Math.sin(z*1.3)*2)*.018+Math.sin(z*.21+x*.13)*.2;
  const sand=new T.PlaneGeometry(40,40,140,140).rotateX(-Math.PI/2);
  {
    const p=sand.getAttribute("position"),colours=new Float32Array(p.count*3),a=new T.Color("#918c6d"),b=new T.Color("#646f59"),c=new T.Color();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);p.setY(i,height(x,z));
      c.copy(a).lerp(b,Math.min(1,Math.max(0,.45+Math.sin(x*1.9)*Math.sin(z*2.3)*.45+(random()-.5)*.5)));
      colours.set([c.r,c.g,c.b],i*3);
    }
    sand.setAttribute("color",new T.BufferAttribute(colours,3));sand.computeVertexNormals();
  }
  const sandMaterial=keep(patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0}),.5));
  {
    const before=sandMaterial.onBeforeCompile;
    sandMaterial.onBeforeCompile=code=>{
      before(code);
      code.vertexShader=code.vertexShader.replace("#include <common>","#include <common>\nvarying vec2 vSand;")
        .replace("#include <begin_vertex>","#include <begin_vertex>\nvSand=position.xz;");
      code.fragmentShader=code.fragmentShader.replace("#include <common>","#include <common>\nvarying vec2 vSand;")
        .replace("#include <color_fragment>",`#include <color_fragment>
        {float r=vSand.y*34.+sin(vSand.x*2.3+sin(vSand.y*1.7)*1.5)*2.4+sin(vSand.x*7.1)*.5;
          // Fades out before the furrows get finer than the pixels.
          diffuseColor.rgb*=1.+(sin(r)+.35*sin(r*2.+1.))*.13*smoothstep(2.6,.7,fwidth(r));}`);
    };
    sandMaterial.customProgramCacheKey=()=>"dy-sand";
  }
  add(sand,sandMaterial);

  // Stones, in clumps: rounded lumps with growth on the upper side.
  const dummy=new T.Object3D(),tone=new T.Color();
  const stone=new T.SphereGeometry(1,18,12);
  {
    const p=stone.getAttribute("position"),v=V(0,0,0),colours=new Float32Array(p.count*3);
    const rock=new T.Color("#566a6c"),moss=new T.Color("#4f7a4a"),crust=new T.Color("#9a7d86"),c=new T.Color();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      const k=1+Math.sin(v.x*2.6+v.y*1.7)*.14+Math.sin(v.z*3.1-v.x*2.2)*.11+Math.sin(v.y*5+v.z*4)*.035;
      const patchy=Math.sin(v.x*5.3+v.z*2.1)*Math.sin(v.z*4.7-v.x*1.9)+Math.sin(v.y*7.3+v.x*3)*.4;
      c.copy(rock).lerp(moss,Math.max(0,Math.min(1,(v.y+.1)*1.3+patchy*.7))*.9).lerp(crust,Math.max(0,Math.sin(v.x*7+v.y*5)*Math.sin(v.z*6.3)-.55)*1.6);
      c.multiplyScalar(.9+Math.sin(v.x*23+v.y*31+v.z*17)*.1);
      colours.set([c.r,c.g,c.b],i*3);
      p.setXYZ(i,v.x*k,v.y*k*.62,v.z*k);
    }
    stone.setAttribute("color",new T.BufferAttribute(colours,3));stone.computeVertexNormals();
  }
  const clumps=[[-2.6,-1.8],[2.9,-2.4],[.4,-4.6],[-4.6,-4],[5.2,-5],[-1.4,1.9],[3.6,1.2],[-6,.5],[1.8,-7.5],[-3.2,-7]];
  const stones=new T.InstancedMesh(keep(stone),keep(patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0}),.6)),clumps.length*6);
  clumps.forEach(([cx,cz],i)=>{for(let j=0;j<6;j++){
    const r=j?.07+random()*.2:.32+random()*.26,x=cx+(j?(random()-.5)*1.8:0),z=cz+(j?(random()-.5)*1.4:0);
    dummy.position.set(x,height(x,z)+r*.12,z);dummy.rotation.set(random()*.3,random()*6,random()*.3);dummy.scale.set(r*(1+random()*.5),r,r);
    dummy.updateMatrix();stones.setMatrixAt(i*6+j,dummy.matrix);
  }});
  group.add(stones);

  // Small things on the sand, thickest along the way the divers swim, so that movement is seen against them.
  const scatter=(geometry,count,colours,size,lift)=>{
    const material=keep(patch(new T.MeshStandardMaterial({roughness:.8,metalness:0,side:T.DoubleSide}),.5));
    const mesh=new T.InstancedMesh(keep(geometry),material,count);
    for(let i=0;i<count;i++){
      const x=(random()-.5)*(i%2?5:14),z=(random()-.5)*(i%2?9:15),k=size*(.65+random()*.7);
      dummy.position.set(x,height(x,z)+k*lift,z);dummy.rotation.set((random()-.5)*.25,random()*6.3,(random()-.5)*.25);dummy.scale.setScalar(k);
      dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tone.set(colours[i%colours.length]));
    }
    mesh.frustumCulled=false;group.add(mesh);return mesh;
  };
  // A scallop: a ribbed fan that bulges a little.
  const shell=new T.CircleGeometry(1,24,0,Math.PI).rotateX(-Math.PI/2);
  {
    const p=shell.getAttribute("position");
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),a=Math.atan2(-z,x),rib=Math.abs(Math.sin(a*11));
      p.setY(i,.3*Math.sin(Math.PI*Math.min(1,r*.8))+rib*r*.12);p.setXYZ(i,x*(1+rib*r*.07),p.getY(i),z*(1+rib*r*.07));
    }
    shell.computeVertexNormals();
  }
  // A starfish: five soft arms raised along the middle.
  const star=new T.RingGeometry(.001,1,40,3).rotateX(-Math.PI/2);
  {
    const p=star.getAttribute("position");
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),arm=Math.pow(.5+.5*Math.cos(Math.atan2(z,x)*5),2.2),reach=.34+.66*arm;
      p.setXYZ(i,x*reach,(1-r)*.24+.02,z*reach);
    }
    star.computeVertexNormals();
  }
  const things=[stones,scatter(shell,70,["#d8c9ae","#b99c86","#e6ddcc","#a7897c"],.055,.05),scatter(star,14,["#d2693f","#b8503f","#c9813f"],.13,.08),
    scatter(new T.SphereGeometry(1,8,6).scale(1,.55,1),130,["#77766a","#5b6a67","#8a8676"],.035,.2)];

  // Weed: broad blades with a waving edge, all leaning with the same current.
  const blade=new T.PlaneGeometry(1,1,4,16).translate(0,.5,0);
  {
    const p=blade.getAttribute("position"),colours=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const y=p.getY(i),x=p.getX(i);
      p.setX(i,x*(.02+Math.pow(Math.sin(Math.PI*(.04+y*.92)),.6)*(.2+Math.sin(y*19)*.022)));
      p.setZ(i,x*x*Math.sin(y*26)*.16+Math.sin(y*9)*.018-(Math.abs(x)<.1?.014:0));
      // A darker foot and a lighter midrib.
      const k=(.65+y*.35)*(Math.abs(x)<.1?1.3:1);colours.set([k,k,k],i*3);
    }
    blade.setAttribute("color",new T.BufferAttribute(colours,3));blade.computeVertexNormals();
  }
  const weedMaterial=keep(new T.MeshStandardMaterial({color:"#ffffff",vertexColors:true,roughness:.6,metalness:0,side:T.DoubleSide}));
  patch(weedMaterial,.35);
  {
    const before=weedMaterial.onBeforeCompile;
    weedMaterial.onBeforeCompile=shaderCode=>{
      before(shaderCode);shaderCode.uniforms.weedTime=time;
      shaderCode.vertexShader=shaderCode.vertexShader.replace("#include <common>","#include <common>\nuniform float weedTime;")
        .replace("#include <begin_vertex>",`#include <begin_vertex>
          // Each blade is turned its own way, so the current is taken into the blade's own frame.
          float at=instanceMatrix[3].x*.9+instanceMatrix[3].z*.6,up=position.y*position.y;
          float push=.3+sin(weedTime*.8+at+position.y*2.)*.17+sin(weedTime*1.9+at*2.+position.y*5.)*.04;
          vec3 side=normalize(instanceMatrix[0].xyz),face=normalize(instanceMatrix[2].xyz);
          transformed.x+=side.x*push*up/length(instanceMatrix[0].xyz);
          transformed.z+=face.x*push*up;`);
    };
    weedMaterial.customProgramCacheKey=()=>"dy-weed";
  }
  const weed=new T.InstancedMesh(keep(blade),weedMaterial,110);
  for(let i=0;i<110;i++){
    const [cx,cz]=clumps[i%clumps.length],x=cx+.55+(random()-.5)*1.1,z=cz-.3+(random()-.5)*.9;
    // Kept low beside the divers, so it never stands between them and the camera.
    const tall=(.35+random()*random()*1.5)*(Math.abs(x)<4&&Math.abs(z)<3.8?(x<0?.38:.6):1),wide=.55+random()*.5;
    dummy.position.set(x,height(x,z)-.03,z);dummy.rotation.set(0,(random()-.5)*2.4,0);dummy.scale.set(wide,tall,1);
    dummy.updateMatrix();weed.setMatrixAt(i,dummy.matrix);
    weed.setColorAt(i,tone.set(["#35794f","#4c8a46","#73803a","#256b58"][i%4]));
  }
  weed.frustumCulled=false;group.add(weed);

  // Specks that drift, in a box that repeats round the camera.
  const COUNT=900,specks=new Float32Array(COUNT*3);
  for(let i=0;i<COUNT*3;i++)specks[i]=random()*8;
  const dust=keep(new T.BufferGeometry());dust.setAttribute("position",new T.BufferAttribute(specks,3));
  const points=new T.Points(dust,shader(`uniform float time,size;varying float vA;
    void main(){vec3 drift=vec3(time*.035,-time*.012+sin(time*.4+position.x*3.)*.05,sin(time*.23+position.y*2.)*.07);
      vec3 p=mod(position+drift-cameraPosition+4.,8.)-4.+cameraPosition;
      vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float d=-v.z;
      vA=smoothstep(.25,.9,d)*smoothstep(4.5,2.,d)*(.35+.65*fract(position.x*7.3));
      gl_PointSize=min(7.,size*(.6+fract(position.y*3.7))/max(d,.2));}`,
    `varying float vA;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.78,.92,.95,smoothstep(.5,.1,r)*vA*.5);}`,
    {transparent:true,depthWrite:false}));
  points.material.uniforms.size={value:9};points.frustumCulled=false;group.add(points);

  // Light on everything that is not drawn by a shader of its own.
  const hemi=new T.HemisphereLight("#cdf0fb","#1c4658",2.4);
  const sun=new T.DirectionalLight("#e8faff",2.9);sun.position.set(1.2,4,1.6);
  const fill=new T.DirectionalLight("#b5dcee",1);fill.position.set(-2,.6,3);
  const warm=new T.DirectionalLight("#ffb35c",1.4);warm.position.set(-3,.4,-3);
  group.add(hemi,sun,fill,warm);

  return {group,patch,fog,time,floor:height,
    update(clock,camera){
      time.value=clock;sky.position.copy(camera.position);
      for(const ray of rays){
        const d=ray.userData;
        ray.position.x=d.x+Math.sin(clock*.13+d.phase)*.45;
        ray.rotation.set(0,Math.atan2(camera.position.x-ray.position.x,camera.position.z-ray.position.z),.2+Math.sin(clock*.17+d.phase)*.04,"YXZ");
      }
    },
    dispose(){things.forEach(o=>o.dispose());weed.dispose();for(const x of own)x.dispose?.()},
  };
}

// ---- Bubbles ----
/** Where each bubble is, without any drawing. They grow as they rise and wobble on the way. */
export function createBubbleModel(limit=420,surface=SURFACE){
  let list=[],seed=11;const owed=new Map();
  const random=()=>(seed=(seed*16807)%2147483647)/2147483647;
  return {
    get list(){return list},
    step(delta,emitters){
      for(const e of emitters){
        let n=(owed.get(e.id)||0)+e.rate*delta;
        for(;n>=1;n--){
          const spread=e.spread??.012;
          list.push({x:e.p.x+(random()-.5)*spread*2,y:e.p.y+(random()-.5)*spread,z:e.p.z+(random()-.5)*spread*2,
            r:e.size*(.35+random()*random()*1.1),age:0,life:e.life??6,phase:random()*6.28,rise:.8+random()*.4});
        }
        owed.set(e.id,n);
      }
      for(const b of list){
        b.age+=delta;
        const speed=Math.min(.55,.12+b.r*11)*b.rise*Math.min(1,.35+b.age*1.6);
        b.y+=speed*delta;
        const wobble=Math.min(1,b.r*60)*.09;
        b.x+=Math.sin(b.age*7+b.phase)*wobble*delta*(1+b.age*.3);
        b.z+=Math.cos(b.age*6.1+b.phase)*wobble*delta*(1+b.age*.3);
        b.r*=1+delta*.09;
      }
      list=list.filter(b=>b.age<b.life&&b.y<surface).slice(-limit);
    },
    clear(){list=[];owed.clear()},
  };
}
export function createBubbleMesh(T,limit=420){
  const geometry=new T.IcosahedronGeometry(1,3);
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`varying vec3 vN,vV;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
      vN=normalize(mat3(modelMatrix*instanceMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying vec3 vN,vV;void main(){vec3 n=normalize(vN),v=normalize(vV);
      float rim=pow(1.-abs(dot(n,v)),2.2);
      float spot=pow(max(dot(reflect(-v,n),normalize(vec3(.25,.9,.35))),0.),28.);
      float low=pow(max(dot(reflect(-v,n),vec3(0,-1,0)),0.),10.);
      vec3 c=mix(vec3(.45,.75,.86),vec3(.95,1.,1.),min(1.,rim+spot));
      gl_FragColor=vec4(c,min(.95,.07+rim*.8+spot*.9+low*.22));}`});
  const mesh=new T.InstancedMesh(geometry,material,limit),dummy=new T.Object3D();
  mesh.frustumCulled=false;mesh.count=0;mesh.renderOrder=3;
  return {mesh,
    draw(list){
      mesh.count=Math.min(limit,list.length);
      for(let i=0;i<mesh.count;i++){
        const b=list[i],squash=1+Math.sin(b.age*11+b.phase)*Math.min(.22,b.r*14),fade=Math.min(1,(b.life-b.age)*3);
        dummy.position.set(b.x,b.y,b.z);dummy.scale.set(b.r*squash*fade,b.r/squash*fade,b.r*squash*fade);
        dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    },
    dispose(){geometry.dispose();material.dispose();mesh.dispose()},
  };
}
