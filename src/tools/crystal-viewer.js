import {pageHead} from "../shell/page-parts.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {getThreeRuntime} from "../model/three-runtime.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {crystalEditorPanelHTML} from "./crystal-editor-panel.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {
  atomsPerCell,cellEdges,crystalPreset,crystalType,distance3,idealHoleCenters,
  listCrystalPresets,listCrystalTypes,replicateCrystal
} from "./crystal-structures-core.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {analyzeCrystal,applyCrystalEdits,bondPairs,closePackedPlaneSpecs,contactTriangles,coordinationPolyhedron,interstitialVoidPolyhedron,millerPlane,periodicImageSites,planeBoxPolygon,planeContactNetwork,polyhedronEdges,sitesNearPlane} from "./crystal-analysis.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

// Data colours, chosen to stay apart on the dark 3D background.
const SPECIES_COLORS={
  A:0xffb27a,B:0x6fb6e8,O:0xe06a5a,
  Fe:0xff9a5c,C:0x8b97a3,Cr:0x8fa6e0,Ni:0x77c8a0,Cu:0xd9844a,
  Al:0xc3d0da,Si:0xd9c07a,Na:0xa98be8,Mg:0x9fd06a,X:0xe58ad8
};
const TETRA_COLOR=0xb694f6,OCTA_COLOR=0x4fd0b0;

const STRUCTURE_NAMES={
  sc:["Enkel kubisk","SC","Åtte hjørneatomer i en kubisk enhetscelle."],
  bcc:["Romsentrert kubisk","BCC","Åtte hjørneatomer og ett atom i midten av kuben."],
  fcc:["Flatesentrert kubisk","FCC","Åtte hjørneatomer og seks atomer midt på flatene."],
  diamond:["Diamantstruktur","Diamant","FCC-gitter med atomer i halvparten av tetraederhullene."],
  hcp:["Tettpakket heksagonal","HCP","Heksagonalt prisme, med ideelt c/a-forhold hvis du ikke velger noe annet."],
  nacl:["Steinsalt","NaCl","To FCC-gitre skjøvet inn i hverandre."],
  cscl:["Cesiumklorid","CsCl","Enkelt kubisk gitter av A, med B i midten."],
  zns:["Sinkblende","ZnS","FCC-gitter av A, med B i halvparten av tetraederhullene."],
  caf2:["Fluoritt","CaF₂","FCC-gitter av A, med B i alle åtte tetraederhull."],
  spinel:["Spinell (forenklet)","Spinell","Forenklet modell for undervisning, ikke en full krystallografisk spinellcelle."]
};

function option(value,label,current){
  return `<option value="${value}" ${String(value)===String(current)?"selected":""}>${label}</option>`;
}

// Share of the cell filled by equal spheres that touch.
const PACKING={sc:52,bcc:68,fcc:74,hcp:74,diamond:34};

function perCellText(crystal,preset){
  if(!crystal.equivalentAtoms)return "—";
  const names=crystalPreset(preset)?.species||{};
  const parts=Object.entries(atomsPerCell(crystal.id));
  return parts.length>1
    ?`${crystal.equivalentAtoms} (${parts.map(([name,count])=>`${count} ${names[name]||name}`).join(" + ")})`
    :String(crystal.equivalentAtoms);
}

export function crystalToolHTML(state={}){
  const type=state.type||"bcc";
  const crystal=crystalType(type)||crystalType("bcc");
  const preset=state.preset||"";
  const nx=Number(state.nx)||1,ny=Number(state.ny)||1,nz=Number(state.nz)||1;
  const [,short,description]=STRUCTURE_NAMES[crystal.id];
  const toggle=(id,label,on,missing=false)=>`<button class="cx-toggle" id="${id}" aria-pressed="${Boolean(on)&&!missing}"${missing?' disabled title="Strukturen har ingen slike hull"':""}>${label}</button>`;
  const holes=idealHoleCenters(crystal.id);
  const cellInput=(axis,value)=>`<input id="crystal-n${axis}" aria-label="Antall celler langs ${axis.toUpperCase()}" type="number" min="1" max="8" step="1" value="${value}">`;

  return `<main class="section tool-page crystal-page" id="main" tabindex="-1">
    ${pageHead({crumb:{route:"/tools",label:"Verktøy"},title:"Krystallstrukturer",lead:"Velg en struktur og drei på den. Du kan vise hull og plan, måle avstander og lage feil i gitteret."})}

    <section class="crystal-tool-layout">
      <div class="cx-main">
        <div class="cx-toolbar" role="group" aria-label="Visning">
          ${toggle("crystal-tetra","Tetraederhull",state.showTetra,!holes.tetra.length)}
          ${toggle("crystal-octa","Oktaederhull",state.showOcta,!holes.octa.length)}
          ${toggle("crystal-bonds","Bindinger",state.showBonds)}
          ${toggle("crystal-measure","Mål avstand",state.measure)}
          <button class="cx-toggle" id="crystal-reset-view">Nullstill visning</button>
        </div>
        <div id="crystal-stage" class="crystal-stage"></div>
        <ul class="cx-legend" id="crystal-legend" aria-label="Fargeforklaring"></ul>
        <div class="cx-measure" ${state.measure?"":"hidden"}>
          <div id="crystal-measurements" class="crystal-measurements" aria-live="polite">Trykk på to atomer for å måle avstanden.</div>
          <button class="btn" id="crystal-undo-measure">Angre måling</button>
          <button class="btn" id="crystal-clear-measure">Fjern målinger</button>
        </div>
      </div>

      <aside class="crystal-controls">
        <label class="field"><span>Struktur</span>
          <select id="crystal-type">${listCrystalTypes().map(item=>option(item.id,item.id==="spinel"?STRUCTURE_NAMES[item.id][0]:`${STRUCTURE_NAMES[item.id][0]} (${STRUCTURE_NAMES[item.id][1]})`,crystal.id)).join("")}</select>
        </label>
        <label class="field"><span>Materiale</span>
          <select id="crystal-preset">
            <option value="">Generelt (A, B)</option>
            ${listCrystalPresets().map(item=>option(item.id,`${item.label} (${item.structure==="spinel"?"spinell":STRUCTURE_NAMES[item.structure][1]})`,preset)).join("")}
          </select>
        </label>
        <div class="field"><span>Antall celler (x, y, z)</span><div class="cx-three">${cellInput("x",nx)}${cellInput("y",ny)}${cellInput("z",nz)}</div></div>
        <div class="cx-two">
          <label class="field"><span>Gitterparameter a</span><input id="crystal-a" type="number" min="0.01" step="0.1" value="${Number(state.a)||1}"></label>
          ${crystal.cell==="hexagonal"?`<label class="field"><span>Høyde c</span><input id="crystal-c" type="number" min="0.01" step="0.1" value="${state.c||""}" placeholder="ideell"></label>`:""}
        </div>
        <p class="cx-note">Lengdene er relative, uten enhet.</p>
        <label class="field"><span>Vis</span>
          <select id="crystal-visibility">
            ${option("both","Atomer og hull",state.visibility||"both")}${option("atoms","Bare atomer",state.visibility||"both")}${option("holes","Bare hull",state.visibility||"both")}
          </select>
        </label>

        <p class="cx-about"><strong>${short}.</strong> ${description}</p>
        <dl class="cx-facts">
          <div><dt>Atomer per celle</dt><dd>${perCellText(crystal,preset)}</dd></div>
          <div><dt>Koordinasjonstall</dt><dd>${crystal.id==="caf2"?"8 og 4":crystal.coordinationNumber??"—"}${crystal.cell==="hexagonal"&&state.c?" (ved ideelt c/a)":""}</dd></div>
          ${PACKING[crystal.id]&&!(crystal.cell==="hexagonal"&&state.c)?`<div><dt>Pakningsgrad</dt><dd>${PACKING[crystal.id]} %</dd></div>`:""}
          ${crystal.idealCA?`<div><dt>Ideelt c/a</dt><dd>${crystal.idealCA.toFixed(4).replace(".",",")}</dd></div>`:""}
          <div><dt>Atomer i figuren</dt><dd id="crystal-atom-count">—</dd></div>
        </dl>

        ${crystalEditorPanelHTML(state)}
      </aside>
    </section>
  </main>`;
}

function esc(value){
  return String(value??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
}

function addLine(THREE,scene,a,b,material){
  const geometry=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]);
  const line=new THREE.Line(geometry,material);
  scene.add(line);
  return line;
}

function coordinationText(analysis){
  const list=Object.entries(analysis.lattice.bySpecies);
  if(!list.length)return "—";
  return list.every(([,count])=>count===list[0][1])
    ?String(list[0][1])
    :list.map(([name,count])=>`${esc(name)}: ${count}`).join(", ");
}

function speciesColor(species,index){
  if(SPECIES_COLORS[species]!==undefined)return SPECIES_COLORS[species];
  const palette=[0xffb27a,0x6fb6e8,0x9fd06a,0xa98be8,0xd9c07a,0xe58ad8];
  return palette[index%palette.length];
}

function disposeObject3D(object){
  object?.traverse?.(node=>{
    node.geometry?.dispose?.();
    if(Array.isArray(node.material)){
      for(const material of node.material)material?.dispose?.();
    }else{
      node.material?.dispose?.();
    }
  });
}

export async function mountCrystalViewer(container,state={}){
  const type=state.type||"bcc";
  const a=Number(state.a)||1;
  const c=state.c?Number(state.c):null;
  const nx=Math.max(1,Math.min(8,Number(state.nx)||1));
  const ny=Math.max(1,Math.min(8,Number(state.ny)||1));
  const nz=Math.max(1,Math.min(8,Number(state.nz)||1));
  const preset=state.preset||null;
  const crystal=crystalType(type);
  const {THREE,OrbitControls}=await getThreeRuntime();

  const canvas=document.createElement("canvas");
  canvas.className="three-canvas";
  container.replaceChildren(canvas);

  const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
  renderer.outputColorSpace=THREE.SRGBColorSpace;

  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x07090c);
  const camera=new THREE.PerspectiveCamera(42,1,.01,1000);
  // Lattice z is the c axis, so show it upright.
  camera.up.set(0,0,1);
  scene.add(new THREE.HemisphereLight(0xd8edf5,0x24313a,2.4));
  const key=new THREE.DirectionalLight(0xffffff,2.2);
  key.position.set(4,-3,6);
  scene.add(key);

  const group=new THREE.Group();
  scene.add(group);

  const baseSites=replicateCrystal(type,{nx,ny,nz,a,c,preset});
  const edited=applyCrystalEdits(baseSites,state.edits||[]);
  const atomSites=edited.sites.filter(site=>site.active!==false);

  // Interstitial geometry is defined by the host packing lattice. For the
  // FCC-derived compounds, use the FCC framework so occupied tetra/octa
  // sites do not accidentally become vertices of their own hole polyhedra.
  const fccHost=["fcc","diamond","nacl","zns","caf2","spinel"].includes(type);
  const holeHostType=fccHost?"fcc":type;
  const holeHostSites=replicateCrystal(holeHostType,{nx,ny,nz,a,c,preset:fccHost?null:preset});
  const cScale=c||a*(crystal?.idealCA||1);
  const periodicVectors=crystal?.cell==="hexagonal"
    ?[
      [1.5*nx*a,(nx%2)*Math.sqrt(3)*a/2,0],
      [0,ny*Math.sqrt(3)*a,0],
      [0,0,nz*cScale]
    ]
    :[[nx*a,0,0],[0,ny*a,0],[0,0,nz*a]];
  const holeNeighbourSites=periodicImageSites(holeHostSites,periodicVectors,{range:1});

  const atomGeometry=new THREE.SphereGeometry(.11*Math.max(.55,Math.min(1.4,a)),24,16);
  const materialCache=new Map();

  function materialForSite(site,index){
    const key=String(site.color||site.species||"A");
    if(!materialCache.has(key)){
      materialCache.set(key,new THREE.MeshStandardMaterial({
        color:site.color||speciesColor(site.species,index),
        roughness:.5,
        metalness:.12
      }));
    }
    return materialCache.get(key);
  }

  const atoms=[];
  const visibility=state.visibility||"both";
  for(const [index,site] of atomSites.entries()){
    const atom=new THREE.Mesh(atomGeometry,materialForSite(site,index));
    const defaultRadius=.11*Math.max(.55,Math.min(1.4,a));
    const radius=Number(site.radius)||defaultRadius;
    atom.scale.setScalar(radius/defaultRadius);
    atom.position.set(...site.pos);
    atom.userData.site=site;
    atom.visible=visibility!=="holes";
    group.add(atom);
    atoms.push(atom);
  }

  const markerObjects=[];
  for(const marker of edited.markers){
    const geometry=new THREE.SphereGeometry(.075*Math.max(.55,Math.min(1.4,a)),16,12);
    const material=new THREE.MeshStandardMaterial({
      color:marker.color||0x4b88c6,
      emissive:marker.color||0x4b88c6,
      emissiveIntensity:.5,
      transparent:true,
      opacity:.92
    });
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(...marker.pos);
    mesh.userData.marker=marker;
    group.add(mesh);
    markerObjects.push(mesh);
  }

  const edgeMaterial=new THREE.LineBasicMaterial({color:0x7995a5,transparent:true,opacity:.8});
  const lines=[];
  const baseEdges=cellEdges(type);
  if(crystal?.cell==="cubic"){
    for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++)for(let iz=0;iz<nz;iz++){
      for(const [p,q] of baseEdges){
        lines.push(addLine(THREE,group,
          [(ix+p[0])*a,(iy+p[1])*a,(iz+p[2])*a],
          [(ix+q[0])*a,(iy+q[1])*a,(iz+q[2])*a],
          edgeMaterial
        ));
      }
    }
  }else{
    const cScale=c||a*(crystal?.idealCA||1);
    for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++)for(let iz=0;iz<nz;iz++){
      const offset=[ix*1.5*a,iy*Math.sqrt(3)*a+(ix%2)*(Math.sqrt(3)*a/2),iz*cScale];
      for(const [p,q] of baseEdges){
        lines.push(addLine(THREE,group,
          [p[0]*a+offset[0],p[1]*a+offset[1],p[2]*cScale+offset[2]],
          [q[0]*a+offset[0],q[1]*a+offset[1],q[2]*cScale+offset[2]],
          edgeMaterial
        ));
      }
    }
  }

  const holeObjects=[];
  const holes=idealHoleCenters(type);

  function polyhedronGeometry(polyhedron){
    const positions=[];
    for(const face of polyhedron.faces){
      for(const index of face)positions.push(...polyhedron.points[index]);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    geometry.computeVertexNormals();
    return geometry;
  }

  const addHole=(position,kind)=>{
    const neighbourCount=kind==="tetra"?4:6;
    const polyhedron=coordinationPolyhedron(holeNeighbourSites,position,neighbourCount,{distanceTolerance:.07});

    if(polyhedron.valid){
      const voidPolyhedron=interstitialVoidPolyhedron(polyhedron);
      if(voidPolyhedron.valid){
        const geometry=polyhedronGeometry(voidPolyhedron);
        const material=new THREE.MeshStandardMaterial({
          color:kind==="tetra"?TETRA_COLOR:OCTA_COLOR,
          emissive:kind==="tetra"?0x24143f:0x0a2f27,
          emissiveIntensity:.22,
          transparent:true,opacity:.62,wireframe:false,roughness:.38,metalness:.02,
          side:THREE.DoubleSide,depthWrite:false
        });
        const mesh=new THREE.Mesh(geometry,material);
        mesh.visible=visibility!=="atoms";
        mesh.userData.holeKind=kind;
        mesh.userData.coordination=polyhedron.sourceIndices;
        mesh.userData.shellDistance=polyhedron.distances[0]??null;
        mesh.userData.hostRadius=voidPolyhedron.hostRadius;
        mesh.userData.holeRadius=voidPolyhedron.holeRadius;
        mesh.userData.radiusRatio=voidPolyhedron.radiusRatio;
        group.add(mesh);
        holeObjects.push(mesh);

        const edgeMaterial=new THREE.LineBasicMaterial({
          color:kind==="tetra"?0xd8c4ff:0x9ff0da,
          transparent:true,opacity:.98
        });
        for(const [left,right] of polyhedronEdges(voidPolyhedron.faces)){
          const line=addLine(THREE,group,voidPolyhedron.points[left],voidPolyhedron.points[right],edgeMaterial);
          line.visible=visibility!=="atoms";
          line.userData.sharedHoleEdgeMaterial=edgeMaterial;
          holeObjects.push(line);
        }
      }
    }

    // Keep the legacy center cue even when a legacy "hole" label does not
    // have the requested tetra/octa coordination (for example SC body centre).
    const centerGeometry=new THREE.SphereGeometry(.028*Math.max(.55,Math.min(1.4,a)),12,8);
    const centerMaterial=new THREE.MeshBasicMaterial({
      color:kind==="tetra"?0xe2d4ff:0xc4f7e8,
      transparent:true,opacity:polyhedron.valid?.72:.35
    });
    const centerMarker=new THREE.Mesh(centerGeometry,centerMaterial);
    centerMarker.position.set(...position);
    centerMarker.visible=visibility!=="atoms";
    centerMarker.userData.holeKind=kind;
    centerMarker.userData.coordinationValid=polyhedron.valid;
    centerMarker.userData.shellSize=polyhedron.shellSize;
    group.add(centerMarker);
    holeObjects.push(centerMarker);
  };
  if(crystal?.cell==="cubic"){
    for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++)for(let iz=0;iz<nz;iz++){
      if(state.showTetra)for(const p of holes.tetra)addHole([(ix+p[0])*a,(iy+p[1])*a,(iz+p[2])*a],"tetra");
      if(state.showOcta)for(const p of holes.octa)addHole([(ix+p[0])*a,(iy+p[1])*a,(iz+p[2])*a],"octa");
    }
  }else if(crystal?.cell==="hexagonal"){
    const cScale=c||a*(crystal.idealCA||1);
    for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++)for(let iz=0;iz<nz;iz++){
      const offset=[ix*1.5*a,iy*Math.sqrt(3)*a+(ix%2)*(Math.sqrt(3)*a/2),iz*cScale];
      const transform=p=>[p[0]*a+offset[0],p[1]*a+offset[1],p[2]*cScale+offset[2]];
      if(state.showTetra)for(const p of holes.tetra)addHole(transform(p),"tetra");
      if(state.showOcta)for(const p of holes.octa)addHole(transform(p),"octa");
    }
  }

  const bondObjects=[];
  // Bonds join nearest neighbours in the lattice.
  let nearest=Infinity;
  baseSites.forEach((site,i)=>baseSites.slice(i+1).forEach(other=>{nearest=Math.min(nearest,distance3(site.pos,other.pos))}));
  const bonds=state.showBonds?bondPairs(edited.sites,Number(state.bondThreshold)||nearest*1.1):[];
  if(state.showBonds){
    const bondMaterial=new THREE.LineBasicMaterial({color:0x8fb1c2,transparent:true,opacity:.45});
    for(const bond of bonds){
      const left=edited.sites[bond.a],right=edited.sites[bond.b];
      if(!left||!right||left.active===false||right.active===false)continue;
      const line=addLine(THREE,group,left.pos,right.pos,bondMaterial);
      line.userData.sharedBondMaterial=bondMaterial;
      bondObjects.push(line);
    }
  }

  const planeObjects=[];
  const planeMetrics=[];

  function crystalBounds(){
    if(!atomSites.length)return {min:[0,0,0],max:[a,a,a]};
    const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
    for(const site of atomSites){
      for(let axis=0;axis<3;axis++){
        min[axis]=Math.min(min[axis],site.pos[axis]);
        max[axis]=Math.max(max[axis],site.pos[axis]);
      }
    }
    const pad=.08*a;
    return {min:min.map(v=>v-pad),max:max.map(v=>v+pad)};
  }

  const visibleBounds=crystalBounds();

  function addPlane(spec,index){
    const basePoint=spec.point||[.5,.5,.5];
    const cellZ=crystal?.cell==="hexagonal"?(c||a*(crystal?.idealCA||1)):a;
    const point=[basePoint[0]*a,basePoint[1]*a,basePoint[2]*cellZ];
    const polygon=planeBoxPolygon(spec.normal,point,visibleBounds);
    if(polygon.length<3)return;

    const center=polygon.reduce((sum,p)=>[
      sum[0]+p[0],sum[1]+p[1],sum[2]+p[2]
    ],[0,0,0]).map(v=>v/polygon.length);

    const positions=[];
    for(let i=0;i<polygon.length;i++){
      const p0=polygon[i],p1=polygon[(i+1)%polygon.length];
      positions.push(...center,...p0,...p1);
    }

    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    geometry.computeVertexNormals();
    const material=new THREE.MeshBasicMaterial({
      color:index%2?0x2f7fa4:0xd97a3f,
      transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false
    });
    const mesh=new THREE.Mesh(geometry,material);
    mesh.userData.planeLabel=spec.label;
    mesh.userData.planePolygon=polygon;
    group.add(mesh);
    planeObjects.push(mesh);

    const outlineMaterial=new THREE.LineBasicMaterial({
      color:index%2?0x69b6d9:0xffb27a,transparent:true,opacity:.8
    });
    const outlineGeometry=new THREE.BufferGeometry().setFromPoints(
      [...polygon,polygon[0]].map(p=>new THREE.Vector3(...p))
    );
    const outline=new THREE.Line(outlineGeometry,outlineMaterial);
    group.add(outline);
    planeObjects.push(outline);

    const n=new THREE.Vector3(...spec.normal).normalize();
    const span=Math.max(
      visibleBounds.max[0]-visibleBounds.min[0],
      visibleBounds.max[1]-visibleBounds.min[1],
      visibleBounds.max[2]-visibleBounds.min[2],
      a
    );
    const arrow=new THREE.ArrowHelper(
      n,
      new THREE.Vector3(...center),
      span*.22,
      index%2?0x69b6d9:0xffb27a,
      span*.07,
      span*.035
    );
    arrow.userData.planeLabel=spec.label;
    group.add(arrow);
    planeObjects.push(arrow);

    const tolerance=Math.max(.04*a,span*.015);
    const planeForSites={normal:spec.normal,point};
    const layerSites=state.planeFamily==="close"?holeHostSites:atomSites;
    const near=sitesNearPlane(layerSites,planeForSites,tolerance);
    const network=planeContactNetwork(layerSites,planeForSites,tolerance,{distanceTolerance:.10});
    planeMetrics.push({
      label:spec.label,
      atoms:network.siteIndices.length,
      contacts:network.contacts.length,
      nearestDistance:network.nearestDistance
    });

    const diskRadius=state.planeFamily==="close"&&network.nearestDistance
      ?network.nearestDistance*.49
      :.135*a;
    for(const item of near){
      const site=layerSites[item.index];
      if(!site)continue;
      const diskGeometry=new THREE.CircleGeometry(diskRadius,32);
      const diskMaterial=new THREE.MeshBasicMaterial({
        color:index%2?0x69b6d9:0xffb27a,
        transparent:true,
        opacity:state.planeFamily==="close"?.25:.12,
        side:THREE.DoubleSide,
        depthWrite:false
      });
      const disk=new THREE.Mesh(diskGeometry,diskMaterial);
      disk.position.set(...site.pos);
      disk.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n);
      disk.renderOrder=18;
      disk.userData.planeAtom=true;
      group.add(disk);
      planeObjects.push(disk);

      const ringGeometry=new THREE.RingGeometry(diskRadius*.92,diskRadius,32);
      const ringMaterial=new THREE.MeshBasicMaterial({
        color:index%2?0x69b6d9:0xffb27a,
        transparent:true,opacity:.92,
        side:THREE.DoubleSide,
        depthTest:false
      });
      const ring=new THREE.Mesh(ringGeometry,ringMaterial);
      ring.position.set(...site.pos);
      ring.quaternion.copy(disk.quaternion);
      ring.renderOrder=20;
      ring.userData.planeAtom=true;
      group.add(ring);
      planeObjects.push(ring);
    }

    if(state.planeFamily==="close"&&network.contacts.length){
      const contactMaterial=new THREE.LineBasicMaterial({
        color:index%2?0xa9e2fa:0xffd2b0,
        transparent:true,opacity:.95,
        depthTest:false
      });
      for(const contact of network.contacts){
        const left=layerSites[contact.a],right=layerSites[contact.b];
        if(!left||!right)continue;
        const line=addLine(THREE,group,left.pos,right.pos,contactMaterial);
        line.renderOrder=19;
        line.userData.planeContact=true;
        line.userData.planeLabel=spec.label;
        planeObjects.push(line);
      }

      const triangles=contactTriangles(network);
      if(triangles.length){
        const trianglePositions=[];
        for(const tri of triangles){
          const p0=layerSites[tri[0]]?.pos,p1=layerSites[tri[1]]?.pos,p2=layerSites[tri[2]]?.pos;
          if(!p0||!p1||!p2)continue;
          trianglePositions.push(...p0,...p1,...p2);
        }
        if(trianglePositions.length){
          const triangleGeometry=new THREE.BufferGeometry();
          triangleGeometry.setAttribute("position",new THREE.Float32BufferAttribute(trianglePositions,3));
          const triangleMaterial=new THREE.MeshBasicMaterial({
            color:index%2?0x69b6d9:0xffb27a,
            transparent:true,opacity:.12,
            side:THREE.DoubleSide,depthWrite:false,depthTest:false
          });
          const triangleMesh=new THREE.Mesh(triangleGeometry,triangleMaterial);
          triangleMesh.renderOrder=17;
          triangleMesh.userData.closePackedTessellation=true;
          triangleMesh.userData.planeLabel=spec.label;
          group.add(triangleMesh);
          planeObjects.push(triangleMesh);
        }
      }
    }
  }
  let planeSpecs=[];
  if(state.planeFamily==="close")planeSpecs=closePackedPlaneSpecs(type);
  else if(state.planeFamily==="miller"){
    try{planeSpecs=[millerPlane(state.h,state.k,state.l)]}catch{}
  }
  planeSpecs.forEach(addPlane);

  const measurementGroup=new THREE.Group();
  group.add(measurementGroup);
  const measurements=[];
  let firstSite=null;

  const box=new THREE.Box3().setFromObject(group);
  const center=box.getCenter(new THREE.Vector3());
  const size=box.getSize(new THREE.Vector3());
  const radius=Math.max(size.length()/2,.5);
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=false;
  const canonicalDirection=new THREE.Vector3(1.9,-2.2,1.6).normalize();
  function resetView(){
    controls.target.copy(center);
    // Narrow views need more distance to fit the width.
    const distance=radius*2.9/Math.min(1,(canvas.clientWidth||1)/(canvas.clientHeight||1));
    camera.position.copy(center).add(canonicalDirection.clone().multiplyScalar(distance));
    controls.update();
    draw();
  }
  resetView();

  function draw(){renderer.render(scene,camera)}
  function resize(){
    const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight);
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    draw();
  }

  function addMeasurement(aSite,bSite){
    const start=aSite.pos,end=bSite.pos;
    const distance=distance3(start,end);
    const material=new THREE.LineBasicMaterial({color:0xf2b84b});
    const line=addLine(THREE,measurementGroup,start,end,material);
    measurements.push({distance,start:[...start],end:[...end],line,material});
    updateMeasurementUI();
  }

  const root=container.closest(".crystal-tool-layout");
  const count=root?.querySelector("#crystal-atom-count");
  if(count)count.textContent=String(atomSites.length);
  const measurementList=root?.querySelector("#crystal-measurements");
  const analysisTarget=root?.querySelector("#crystal-analysis");
  const analysis=analyzeCrystal({structureId:type,preset,baseSites,edits:state.edits||[],latticeVectors:periodicVectors});
  if(analysisTarget){
    const words={vacancy:"vakans",vacancies:"vakanser",dopant:"doping",dopants:"doping",interstitial:"interstitielle",interstitials:"interstitielle",manual:"egne atomer",electron:"elektroner",electrons:"elektroner",hole:"elektronhull",holes:"elektronhull"};
    const composition=Object.entries(analysis.composition).map(([name,value])=>esc(name)+": "+value).join(", ")||"—";
    const defects=Object.entries(analysis.defects).filter(([,value])=>value>0).map(([name,value])=>(words[name]||esc(name))+": "+value).join(", ")||"ingen";
    const identification=analysis.identification||{};
    const found=String(identification.type||analysis.structureName);
    const alloys={
      "Iron carbide / cementite-like Fe3C":"Jernkarbid (ligner sementitt, Fe₃C)","Nearly pure iron":"Nesten rent jern",
      "Carbon steel-like Fe-C":"Ligner karbonstål (Fe-C)","High-carbon / cast-iron-like Fe-C":"Ligner støpejern (mye karbon)",
      "Stainless-steel-like Fe-Cr-Ni":"Ligner rustfritt stål (Fe-Cr-Ni)","Stainless-steel-like Fe-Cr":"Ligner rustfritt stål (Fe-Cr)",Unknown:"Ukjent"
    };
    // The analysis names start with the short form, e.g. "FCC (Face-Centered Cubic)".
    const first=found.split(/[ -]/)[0].toLowerCase();
    const named=STRUCTURE_NAMES[first];
    const row=(label,value)=>"<div><dt>"+label+"</dt><dd>"+value+"</dd></div>";
    analysisTarget.innerHTML='<dl class="cx-facts">'+
      row("Gjenkjent som",alloys[found]||(named?named[0]:esc(found)))+
      row("Sikkerhet",(identification.confidence??0)+" %")+
      row("Koordinasjon",coordinationText(analysis))+
      analysis.lattice.added.map(item=>row("Naboer til innsatt "+esc(item.species),item.neighbours)).join("")+
      row("Atomer i figuren",composition)+
      row("Aktive atomer",analysis.activeAtoms)+
      row("Feil",defects)+
      row("Bindinger",bonds.length)+
      row("Plan",state.planeFamily==="miller"&&!planeSpecs.length?"h, k og l kan ikke alle være 0":planeSpecs.length)+
      (planeMetrics.length?row("Atomer i planene",planeMetrics.reduce((sum,item)=>sum+item.atoms,0)):"")+
      (state.planeFamily==="close"&&planeMetrics.length?row("Kontakter i planene",planeMetrics.reduce((sum,item)=>sum+item.contacts,0)):"")+
      "</dl>";
  }

  // Legend for what is actually drawn.
  const legend=root?.querySelector("#crystal-legend");
  if(legend){
    const items=new Map();
    for(const mesh of atoms)if(mesh.visible)items.set(mesh.userData.site.species,mesh.material.color.getHexString());
    if(visibility!=="atoms")for(const object of holeObjects){
      const kind=object.userData.holeKind;
      if(kind)items.set(kind==="tetra"?"Tetraederhull":"Oktaederhull",(kind==="tetra"?TETRA_COLOR:OCTA_COLOR).toString(16).padStart(6,"0"));
    }
    legend.innerHTML=[...items].map(([name,color])=>`<li><i style="background:#${color}"></i>${esc(name)}</li>`).join("");
  }

  function updateMeasurementUI(){
    if(!measurementList)return;
    if(!measurements.length){
      measurementList.textContent=firstSite?"Trykk på atom nummer to.":"Trykk på to atomer for å måle avstanden.";
      return;
    }
    measurementList.innerHTML=measurements.map((item,index)=>
      `<div><span>Måling ${index+1}</span> <strong>${item.distance.toFixed(4).replace(".",",")}</strong></div>`
    ).join("");
  }

  function undoMeasurement(){
    firstSite=null;
    const item=measurements.pop();
    if(item){
      measurementGroup.remove(item.line);
      item.line.geometry.dispose();
      item.material.dispose();
    }
    updateMeasurementUI();
    draw();
  }

  function clearMeasurements(){
    firstSite=null;
    for(const item of measurements){
      measurementGroup.remove(item.line);
      item.line.geometry.dispose();
      item.material.dispose();
    }
    measurements.length=0;
    updateMeasurementUI();
    draw();
  }

  const raycaster=new THREE.Raycaster();
  const pointer=new THREE.Vector2();
  function onPointerDown(event){
    if(!state.measure&&!["vacancy","dopant"].includes(state.editMode))return;
    const rect=canvas.getBoundingClientRect();
    pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
    pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
    raycaster.setFromCamera(pointer,camera);
    const hit=raycaster.intersectObjects(atoms,false)[0]?.object;
    if(!hit)return;
    const site=hit.userData.site;

    if(["vacancy","dopant"].includes(state.editMode)){
      container.dispatchEvent(new CustomEvent("crystal-site-edit",{
        bubbles:true,
        detail:{baseIndex:site.baseIndex,pos:[...site.pos]}
      }));
      return;
    }

    if(!firstSite){
      firstSite=site;
      updateMeasurementUI();
    }else{
      addMeasurement(firstSite,site);
      firstSite=null;
    }
  }
  canvas.addEventListener("pointerdown",onPointerDown);

  root?.querySelector("#crystal-undo-measure")?.addEventListener("click",undoMeasurement);
  root?.querySelector("#crystal-clear-measure")?.addEventListener("click",clearMeasurements);
  root?.querySelector("#crystal-reset-view")?.addEventListener("click",resetView);

  controls.addEventListener("change",draw);
  const observer=new ResizeObserver(resize);
  observer.observe(container);
  resize();

  return {
    measurements,
    analysis,
    resetView,
    undoMeasurement,
    clearMeasurements,
    cleanup(){
      observer.disconnect();
      controls.dispose();
      canvas.removeEventListener("pointerdown",onPointerDown);
      clearMeasurements();
      atomGeometry.dispose();
      for(const material of materialCache.values())material.dispose();
      edgeMaterial.dispose();
      for(const line of lines)line.geometry.dispose();
      for(const line of bondObjects){
        line.geometry.dispose();
        line.userData.sharedBondMaterial?.dispose?.();
      }
      for(const object of holeObjects)disposeObject3D(object);
      for(const mesh of markerObjects)disposeObject3D(mesh);
      for(const object of planeObjects)disposeObject3D(object);
      renderer.dispose();
    }
  };
}
