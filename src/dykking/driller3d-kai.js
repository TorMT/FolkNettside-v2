// The quay of the dive leader drill: planks, posts and ropes, the ladder, flag A, the telephone and the oxygen
// case (the same model as on the first aid page). Metres, Y up, the water at y=0, the sea toward -Z.
const O2_URL=new URL("../../assets/models/dykking-oksygen.glb",import.meta.url).href;
export const EDGE=.4,END=1.75;
/** Where the lid of the case in the model turns, and how far from leaning open to shut. */
const HINGE=[0,.058,-.17],SHUT=1.78;

/** Several shapes as one, so that the quay costs a handful of draw calls. */
function merge(T,list){
  const position=[],normal=[];
  for(const piece of list){
    const g=piece.index?piece.toNonIndexed():piece;
    position.push(...g.getAttribute("position").array);normal.push(...g.getAttribute("normal").array);
    if(g!==piece)g.dispose();
    piece.dispose();
  }
  const out=new T.BufferGeometry();
  out.setAttribute("position",new T.Float32BufferAttribute(position,3));out.setAttribute("normal",new T.Float32BufferAttribute(normal,3));
  return out;
}
/** A box with rounded edges, its middle at x, y, z. */
function block(T,w,h,d,x,y,z,round=.012){
  const a=w/2-round,b=h/2-round,shape=new T.Shape([new T.Vector2(-a,-b),new T.Vector2(a,-b),new T.Vector2(a,b),new T.Vector2(-a,b)]);
  const g=new T.ExtrudeGeometry(shape,{depth:d-2*round,bevelThickness:round,bevelSize:round,bevelSegments:2});
  return g.translate(x,y,z-d/2+round);
}
const post=(T,top,bottom,x,y,z,height,seg=18)=>new T.CylinderGeometry(top,bottom,height,seg).translate(x,y,z);
const rope=(T,points,radius=.018,seg=48)=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,"centripetal"),seg,radius,8);

export function createKai(T,{sea,deck}){
  const group=new T.Group(),own=[];
  const solid=(colour,more={})=>{const m=sea.patch(new T.MeshStandardMaterial({color:colour,roughness:.8,metalness:0,...more}),.12);own.push(m);return m};
  const add=(geometry,material,parent=group)=>{own.push(geometry);const mesh=new T.Mesh(geometry,material);parent.add(mesh);return mesh};

  /* Planks run out toward the water, no two quite alike. */
  const planks=[[],[],[]],nails=[];
  for(let i=0,x=-4.8;x<END-.05;i++){
    const wide=Math.min(END-x,.27+((i*7)%5)*.012),mid=x+wide/2,end=EDGE+.06+((i*3)%4)*.012;
    planks[(i*5)%3].push(block(T,wide-.016,.07,3.4-end,mid,deck-.035-((i*11)%3)*.002,(end+3.4)/2));
    for(const z of [end+.11,end+.95])for(const dx of [-.25,.25])nails.push(post(T,.011,.011,mid+dx*wide,deck,z,.006,8));
    x+=wide;
  }
  ["#94724f","#836243","#a07e58"].forEach((colour,i)=>add(merge(T,planks[i]),solid(colour)));
  add(merge(T,nails),solid("#4a4038",{roughness:.5,metalness:.4}));
  // The timber along the edge and the end, with its bolts.
  const beams=[block(T,END+4.9,.17,.15,(END-4.9)/2,deck-.155,EDGE+.12,.02),block(T,.15,.17,2.9,END-.08,deck-.155,EDGE+1.6,.02)];
  const bolts=[];
  for(let x=-4.4;x<END;x+=.55)bolts.push(post(T,.022,.022,0,0,0,.02,10).rotateX(Math.PI/2).translate(x,deck-.155,EDGE+.045));
  add(merge(T,beams),solid("#62482f"));add(merge(T,bolts),solid("#59636a",{roughness:.45,metalness:.6}));
  // Posts that go down into the water, two of them standing up with a cap.
  const piles=[],caps=[],green=[];
  for(const [x,tall] of [[-4.3,0],[-2.55,1],[-.55,0],[1.66,1]]){
    const top=deck+(tall?.34:-.2);
    piles.push(post(T,.1,.115,x,(top-3)/2,EDGE+.03,top+3));
    green.push(post(T,.113,.118,x,-.06,EDGE+.03,.3));
    if(tall)caps.push(post(T,.075,.108,x,top+.025,EDGE+.03,.05),post(T,.114,.114,x,top-.08,EDGE+.03,.03));
  }
  add(merge(T,piles),solid("#5a432d"));add(merge(T,green),solid("#3d5040",{roughness:.65}));add(merge(T,caps),solid("#474f55",{roughness:.45,metalness:.6}));
  // A mooring line: turns round the left post, a slack run along the face of the quay.
  const lines=[0,1,2].map(i=>new T.TorusGeometry(.118,.017,8,32).rotateX(Math.PI/2).translate(-2.55,deck+.1+i*.035,EDGE+.03));
  lines.push(rope(T,[[-2.55,deck+.13,EDGE-.09],[-3,deck-.12,EDGE-.14],[-3.55,deck-.27,EDGE-.08],[-4.1,deck-.1,EDGE-.06],[-4.6,deck+.02,EDGE+.02]]));
  add(merge(T,lines),solid("#d8c9a3",{roughness:.95}));

  /* The ladder: two rails that bend in over the deck, rungs down into the water. */
  const rails=[],ladderX=-1.72;
  for(const s of [-1,1]){
    const x=ladderX+s*.23;
    rails.push(rope(T,[[x,-1.3,EDGE-.1],[x,0,EDGE-.1],[x,deck+.35,EDGE-.09],[x,deck+.55,EDGE-.02],[x,deck+.56,EDGE+.12],[x,deck+.4,EDGE+.2],[x,deck,EDGE+.2]],.022,64));
  }
  for(let y=deck-.12;y>-1.3;y-=.25)rails.push(new T.CylinderGeometry(.018,.018,.46,10).rotateZ(Math.PI/2).translate(ladderX,y,EDGE-.1));
  add(merge(T,rails),solid("#c9d4da",{roughness:.3,metalness:.55}));

  /* A wooden crate for the standby diver to sit on, and one for the telephone. */
  const slats=[],frame=[];
  const crate=(x,z,w,h,d,turn)=>{
    const at=g=>g.rotateY(turn).translate(x,deck,z);
    slats.push(at(block(T,w-.03,h-.03,d-.03,0,h/2,0,.006)));
    for(const sx of [-1,1])for(const sz of [-1,1])frame.push(at(block(T,.05,h,.05,sx*(w/2-.025),h/2,sz*(d/2-.025))));
    for(const y of [.028,h-.025]){
      for(const sz of [-1,1])frame.push(at(block(T,w,.05,.022,0,y,sz*(d/2-.008),.006)));
      for(const sx of [-1,1])frame.push(at(block(T,.022,.05,d,sx*(w/2-.008),y,0,.006)));
    }
  };
  const seat=(x,z,turn)=>crate(x,z,.4,.38,.3,turn);
  crate(-.5,1.4,.42,.36,.4,.2);

  /* Two fins laid on the planks, ready to be put on. */
  const blade=new T.Shape();
  blade.moveTo(-.055,0);blade.quadraticCurveTo(-.075,.25,-.105,.5);blade.quadraticCurveTo(0,.455,.105,.5);blade.quadraticCurveTo(.075,.25,.055,0);blade.quadraticCurveTo(0,-.03,-.055,0);
  const fins=[],pockets=[];
  for(const [x,z,turn] of [[1.2,1.55,-.35],[1.43,1.6,-.15]]){
    const at=g=>g.rotateY(turn).translate(x,deck+.012,z);
    fins.push(at(new T.ExtrudeGeometry(blade,{depth:.012,bevelThickness:.006,bevelSize:.008,bevelSegments:2}).rotateX(-Math.PI/2)));
    for(const s of [-1,1])fins.push(at(rope(T,[[s*.05,.014,0],[s*.07,.018,-.22],[s*.095,.012,-.45]],.011,16)));
    pockets.push(at(new T.SphereGeometry(.07,20,12,0,Math.PI*2,0,Math.PI/2).scale(.95,.75,1.35).translate(0,.008,.03)));
    pockets.push(at(rope(T,[[-.05,.02,.07],[-.035,.035,.15],[0,.04,.17],[.035,.035,.15],[.05,.02,.07]],.008,24)));
  }
  add(merge(T,fins),solid("#e8913a",{roughness:.45}));add(merge(T,pockets),solid("#1b2329",{roughness:.6}));

  /* The line for the standby diver, coiled ready on the planks. */
  const coil=[];
  for(let i=0;i<=150;i++){const a=i/150*Math.PI*10,r=.17+.02*Math.sin(i*.6);coil.push([.1+Math.cos(a)*r,deck+.012+i/150*.04,.78+Math.sin(a)*r*.8])}
  add(rope(T,coil,.011,300),solid("#f0a14a",{roughness:.7}));

  /* Flag A on its pole: white at the pole, blue with a swallow tail. */
  const pole=new T.Group();pole.position.set(1.62,deck,EDGE+.5);group.add(pole);
  add(merge(T,[post(T,.022,.028,0,.8,0,1.6,12),post(T,.09,.11,0,.03,0,.06),new T.SphereGeometry(.04,16,12).translate(0,1.62,0)]),solid("#dfe7ec",{roughness:.3,metalness:.4}),pole);
  const HALF=.3,flags=[[0,.4,"#f4f6f7"],[.4,.86,"#1f6fd0"]].map(([from,to,colour])=>{
    const geometry=new T.PlaneGeometry(1,1,18,12),p=geometry.getAttribute("position"),base=[];
    for(let i=0;i<p.count;i++){
      const v=p.getY(i)*2,far=to>.5?to-.22*(1-Math.abs(v)):to;
      base.push([from+(p.getX(i)+.5)*(far-from),v*HALF]);
    }
    const material=solid(colour,{side:T.DoubleSide,roughness:.9,emissive:colour,emissiveIntensity:.22});
    add(geometry,material,pole).frustumCulled=false;
    return {geometry,base};
  });
  function wave(clock){
    for(const {geometry,base} of flags){
      const p=geometry.getAttribute("position");
      base.forEach(([x,y],i)=>{
        const phase=x*8.5-clock*4.2+y*2.2,swell=Math.sin(phase)*.075*x;
        p.setXYZ(i,.03+x*(1-.04*x),1.27+y-.09*x*x+.02*x*Math.sin(phase*.7),swell);
      });
      p.needsUpdate=true;geometry.computeVertexNormals();
    }
  }
  wave(0);

  /* The telephone, leaning on the crate toward the reader. */
  const screen=document.createElement("canvas");screen.width=240;screen.height=480;
  const draw=screen.getContext("2d"),map=new T.CanvasTexture(screen);map.colorSpace=T.SRGBColorSpace;own.push(map);
  let shown=null;
  function ring(on){
    if(on===shown)return;
    shown=on;
    draw.fillStyle=on?"#0d3b2a":"#14212b";draw.fillRect(0,0,240,480);
    draw.textAlign="center";draw.textBaseline="middle";draw.fillStyle="#ffffff";
    if(!on)return void(map.needsUpdate=true);
    draw.font="700 92px system-ui,sans-serif";draw.fillText("113",120,120);
    draw.font="500 34px system-ui,sans-serif";draw.fillText("Ringer …",120,200);
    draw.fillStyle="#e5484d";draw.beginPath();draw.arc(120,390,46,0,Math.PI*2);draw.fill();
    draw.strokeStyle="#ffffff";draw.lineWidth=15;draw.lineCap="round";draw.beginPath();draw.moveTo(97,398);draw.quadraticCurveTo(120,378,143,398);draw.stroke();
    map.needsUpdate=true;
  }
  const phone=new T.Group();phone.position.set(-.5,deck+.56,1.46);phone.rotation.set(-.22,.2,0);group.add(phone);
  add(block(T,.2,.39,.032,0,0,0,.014),solid("#11181d",{roughness:.35,metalness:.3}),phone);
  const glass=new T.MeshBasicMaterial({map,toneMapped:false});own.push(glass);
  add(new T.PlaneGeometry(.17,.355),glass,phone).position.z=.0165;

  /* The oxygen: the case and the cylinder of the first aid page. It comes when the file has been read. */
  const o2=new T.Group();o2.position.set(-1.02,deck,1.12);o2.rotation.y=.3;o2.scale.setScalar(1.15);group.add(o2);
  const lid=new T.Group(),inside=new T.Group();
  lid.position.set(...HINGE);o2.add(lid,inside);
  let gone=false;
  const loader=new T.GLTFLoader();loader.setMeshoptDecoder(T.MeshoptDecoder);
  const ready=loader.loadAsync(O2_URL).then(gltf=>{
    // Nothing here turns but the lid, so what has the same colour under the same parent is drawn as one.
    const lots=new Map(),v=new T.Vector3();
    const put=(mesh,parent,move)=>{
      mesh.updateMatrix();
      const matrix=new T.Matrix4().makeTranslation(...move).multiply(mesh.matrix),from=mesh.geometry.getAttribute("position"),index=mesh.geometry.index;
      const m=mesh.material,key=`${parent.uuid} ${m.color.getHexString()} ${m.opacity} ${m.metalness}`;
      if(!lots.has(key))lots.set(key,{parent,material:m,position:[]});
      for(let i=0;i<index.count;i++)v.fromBufferAttribute(from,index.getX(i)).applyMatrix4(matrix).toArray(lots.get(key).position,lots.get(key).position.length);
    };
    const bottleAt=[-.43,0,.02],plus=(a,b)=>a.map((n,i)=>n+b[i]);
    gltf.scene.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const [of]=String(mesh.userData?.body||mesh.parent?.userData?.body||mesh.name).split(":");
      if(of==="Flaske")put(mesh,o2,bottleAt);
      else if(of==="Kran")put(mesh,o2,plus(bottleAt,[0,.462,0]));
      else if(of==="Flow")put(mesh,o2,plus(bottleAt,[.034,.424,.093]));
      // Full: the needle of the gauge points at 200 bar.
      else if(of==="Viser"){mesh.rotation.z=-1.4;put(mesh,o2,plus(bottleAt,[-.062,.447,.0995]))}
      else if(of==="Koffert")put(mesh,o2,[0,0,0]);
      else if(of==="Lokk")put(mesh,lid,HINGE.map(n=>-n));
      else if(of==="Demand"||of==="Knapp")put(mesh,inside,[-.02,.026,.02]);
      else if(of==="Lomme")put(mesh,inside,[.15,.026,.02]);
    });
    gltf.scene.traverse(mesh=>{if(mesh.isMesh){mesh.geometry.dispose();mesh.material.dispose()}});
    if(gone)return;
    for(const {parent,material,position} of lots.values()){
      const geometry=new T.BufferGeometry();geometry.setAttribute("position",new T.Float32BufferAttribute(position,3));geometry.computeVertexNormals();
      const copy=sea.patch(material.clone(),.1);own.push(copy);
      if(copy.transparent)copy.depthWrite=false;
      add(geometry,copy,parent);
    }
  }).catch(error=>console.warn("oxygen kit unavailable",error));

  return {group,seat,ready,
    /** Call after the last `seat`: the crates become two meshes. */
    built(){add(merge(T,slats),solid("#6f5236"));add(merge(T,frame),solid("#a27c50"))},
    /** open: 0 the case shut, 1 the lid up. call: the telephone is ringing. */
    update(clock,{open,call}){wave(clock);ring(call);lid.rotation.x=SHUT*(1-open);inside.visible=open>.25},
    o2,phone,
    dispose(){gone=true;own.forEach(o=>o.dispose())}};
}
