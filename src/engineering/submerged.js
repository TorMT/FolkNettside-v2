// A vessel that is wholly under water: displaced volume, centre of buoyancy and the trim weight that
// makes it neutral. The sealed housing displaces all it encloses; flooded parts only their material.
const nb=(value,digits)=>Number(value).toLocaleString("nb-NO",{minimumFractionDigits:digits,maximumFractionDigits:digits});
const esc=value=>String(value??"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
export const WATER={sea:{label:"Sjøvann",density:1025},fresh:{label:"Ferskvann",density:1000}};

/** World triangles in metres, x along the vehicle and z up. */
function triangles(component,scale){
  const p=component.geometry.positions,idx=component.geometry.indices,out=[];
  const m=component.transform||[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
  const at=i=>{const x=p[3*i],y=p[3*i+1],z=p[3*i+2];return [0,1,2].map(d=>(m[d]*x+m[4+d]*y+m[8+d]*z+m[12+d])*scale)};
  for(let t=0;t<idx.length;t+=3)out.push([at(idx[t]),at(idx[t+1]),at(idx[t+2])]);
  return out;
}
/** Volume and first moments of a closed mesh, only the part with x on the chosen side of `plane`. */
export function volumeMoments(list,{plane=null,above=true}={}){
  const origin=[plane??list[0][0][0],list[0][0][1],list[0][0][2]];
  let volume=0;const moment=[0,0,0];
  const add=(a,b,c)=>{
    const u=a.map((v,d)=>v-origin[d]),v=b.map((x,d)=>x-origin[d]),w=c.map((x,d)=>x-origin[d]);
    const tet=(u[0]*(v[1]*w[2]-v[2]*w[1])+u[1]*(v[2]*w[0]-v[0]*w[2])+u[2]*(v[0]*w[1]-v[1]*w[0]))/6;
    volume+=tet;
    for(let d=0;d<3;d++)moment[d]+=tet*(origin[d]+(u[d]+v[d]+w[d])/4);
  };
  for(const triangle of list){
    let polygon=triangle;
    if(plane!==null){
      const side=p=>(above?1:-1)*(p[0]-plane);
      polygon=[];
      for(let i=0;i<3;i++){
        const a=triangle[i],b=triangle[(i+1)%3],sa=side(a),sb=side(b);
        if(sa>=0)polygon.push(a);
        if((sa>=0)!==(sb>=0))polygon.push(a.map((v,d)=>v+(b[d]-v)*sa/(sa-sb)));
      }
    }
    for(let i=1;i+1<polygon.length;i++)add(polygon[0],polygon[i],polygon[i+1]);
  }
  return {volume,moment};
}
function extent(list){
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const t of list)for(const p of t)for(let d=0;d<3;d++){min[d]=Math.min(min[d],p[d]);max[d]=Math.max(max[d],p[d])}
  return {min,max};
}

/**
 * @param {object} documentModel components with `sourceObjectId` naming the body
 * @param {{pipe:string,plugs:string[],ballast:string}} housing
 * @returns displaced volume without the trim weight, its centre, and the trim weight's own numbers
 */
export function submergedParts(documentModel,housing){
  const scale=documentModel.unitScaleToMeters??1;
  const bodies=documentModel.components.filter(c=>c.geometry).map(c=>({id:c.sourceObjectId,list:triangles(c,scale)}));
  const find=id=>{const body=bodies.find(b=>b.id===id);if(!body)throw new Error("Modellen mangler delen "+id);return body};
  const pipe=extent(find(housing.pipe).list);
  const radius=Math.max(pipe.max[1]-pipe.min[1],pipe.max[2]-pipe.min[2])/2;
  const axis=[(pipe.min[1]+pipe.max[1])/2,(pipe.min[2]+pipe.max[2])/2];
  const from=pipe.min[0],to=pipe.max[0];
  let volume=Math.PI*radius**2*(to-from);
  const moment=[volume*(from+to)/2,volume*axis[0],volume*axis[1]];
  const envelope=volume;
  const add=part=>{volume+=part.volume;for(let d=0;d<3;d++)moment[d]+=part.moment[d]};
  let flooded=0,inside=0,ballast=null,start=Infinity;
  const take=part=>{flooded+=part.volume;add(part)};
  for(const body of bodies){
    const box=extent(body.list);start=Math.min(start,box.min[0]);
    if(body.id===housing.pipe)continue;
    if(body.id===housing.ballast){ballast=volumeMoments(body.list);continue}
    const reach=Math.max(...body.list.flatMap(t=>t.map(p=>Math.hypot(p[1]-axis[0],p[2]-axis[1]))));
    const within=reach<=radius+1e-4;
    if(within&&box.min[0]>=from-1e-4&&box.max[0]<=to+1e-4){inside++;continue}
    if(within){ // only what sticks out past the ends of the pipe is in the water
      if(box.min[0]<from)take(volumeMoments(body.list,{plane:from,above:false}));
      if(box.max[0]>to)take(volumeMoments(body.list,{plane:to,above:true}));
    }else take(volumeMoments(body.list));
  }
  return {volume,centre:moment.map(v=>v/volume),axis,envelope,flooded,inside,nose:start,
    ballast:ballast&&{volume:ballast.volume,centre:ballast.moment.map(v=>v/ballast.volume)}};
}

/**
 * Trim weight for neutral buoyancy. Positions are measured aft from the nose tip, in metres.
 * @param {{mass:number,cgX:number|null,density:number,ballastDensity:number}} input
 */
export function neutralTrim(parts,{mass,cgX=null,density=1025,ballastDensity=11340}){
  const m=Number(mass);
  if(!(m>0))throw new Error("Skriv inn massen uten trimlodd");
  const trim=(density*parts.volume-m)/(1-density/ballastDensity);
  const used=Math.max(0,trim),ballastVolume=used/ballastDensity;
  const xb0=parts.centre[0]-parts.nose,xt=parts.ballast.centre[0]-parts.nose;
  const volume=parts.volume+ballastVolume;
  const xb=(parts.volume*xb0+ballastVolume*xt)/volume;
  const total=m+used;
  const net=density*volume-total;
  let xg=null,couple=null,wantedCgX=null;
  // Where the centre of gravity without trim weight must lie for the vehicle to float level.
  wantedCgX=(total*xb-used*xt)/m;
  if(cgX!==null&&cgX!==""&&Number.isFinite(Number(cgX))){
    xg=(m*Number(cgX)+used*xt)/total;
    couple=total*9.80665*(xb-xg); // positive: the nose is pushed down
  }
  return {trim,used,volume,total,net,xb,xg,couple,wantedCgX,ballastX:xt};
}

export function submergedPanelHTML(parts,config,{water="sea",mass,cgX=""}){
  const {density,label}=WATER[water]||WATER.sea;
  let trim=null,error="";
  try{trim=neutralTrim(parts,{mass,cgX:cgX===""?null:Number(cgX)/1000,density})}catch(e){error=e.message}
  const litres=v=>nb(v*1000,2)+" L",mm=v=>nb(v*1000,0)+" mm";
  const reference=config.reference,referenceVolume=(reference.mass+reference.net)/1025;
  const full=parts.volume+parts.ballast.volume;
  const difference=(full/referenceVolume-1)*100;
  const verdict=trim&&(trim.trim<0
    ?`Scooteren synker selv uten lodd: den er ${nb(-trim.trim*(1-density/11340),2)} kg for tung.`
    :`Legg ${nb(trim.used,2)} kg bly i trimboksen for nøytral oppdrift.`);
  return {
    inspector:`<h3>Helt under vann</h3>
      <label class="field"><span>Vann</span><select id="submerged-water">${Object.entries(WATER).map(([id,w])=>`<option value="${id}" ${id===water?"selected":""}>${w.label}</option>`).join("")}</select></label>
      <label class="field"><span>Masse uten trimlodd (kg)</span><input id="submerged-mass" type="number" min="0.1" step="0.01" value="${esc(mass)}"></label>
      <label class="field"><span>Tyngdepunkt uten lodd, mm bak nesetuppen</span><input id="submerged-cg" type="number" step="1" value="${esc(cgX)}" placeholder="Vei og balanser"></label>
      <p class="muted hydro-note">${esc(config.massNote)}</p>
      <p class="muted hydro-note">Det tette huset (røret og pluggene) fortrenger alt det omslutter. Deler utenfor tar inn vann og fortrenger bare sitt eget materiale.</p>`,
    summary:`<strong>Resultat</strong>
      <div class="readout"><span>Fortrengt volum uten lodd</span><strong>${litres(parts.volume)}</strong></div>
      <div class="readout"><span>Oppdrift</span><strong>${nb(density*parts.volume,2)} kg</strong></div>
      ${trim?`<div class="readout"><span>Trimlodd</span><strong>${nb(trim.used,2)} kg</strong></div>
      <div class="readout"><span>Netto med loddet</span><strong>${trim.net>0.005?"+":""}${nb(Math.abs(trim.net)<.005?0:trim.net,2)} kg</strong></div>`:""}`,
    results:`<div class="hydro-results-wrap submerged-results">
      ${error?`<p class="hydro-solve-error">${esc(error)}</p>`:`<p class="submerged-verdict">${verdict}</p>`}
      <div class="hydro-grid">
        <div><span class="muted">Oppdriftssenter bak nesetuppen</span><strong>${mm(trim?trim.xb:parts.centre[0]-parts.nose)}</strong></div>
        <div><span class="muted">Oppdriftssenter over røraksen</span><strong>${nb((parts.centre[2]-parts.axis[1])*1000,1)} mm</strong></div>
        <div><span class="muted">Tett hus / våte deler</span><strong>${litres(parts.envelope)} / ${litres(parts.flooded)}</strong></div>
        ${trim?`<div><span class="muted">Loddet ligger bak nesetuppen</span><strong>${mm(trim.ballastX)}</strong></div>
        <div><span class="muted">Tyngdepunktet uten lodd bør ligge</span><strong>${mm(trim.wantedCgX)}</strong></div>`:""}
        ${trim&&trim.xg!==null?`<div><span class="muted">Tyngdepunkt med lodd</span><strong>${mm(trim.xg)}</strong></div>
        <div><span class="muted">Trimmoment</span><strong>${nb(Math.abs(trim.couple),2)} Nm, ${Math.abs(trim.couple)<.005?"ligger vannrett":trim.couple>0?"nesen ned":"nesen opp"}</strong></div>`:""}
      </div>
      <div class="resistance-warning"><strong>Mot prosjektets egne tall:</strong> ${esc(reference.text)} Det svarer til ${litres(referenceVolume)} fortrengt med loddet. Modellen her gir ${litres(full)}, ${nb(Math.abs(difference),1)} % ${difference<0?"mindre":"mer"}.</div>
      <p class="muted">Regnet fra 3D-modellen, ikke målt. Luftlommer, porer i utskriftene, vann i trange rom og kabler er ikke med. Prototypen er ikke bygget eller testet.</p>
    </div>`,
    trim
  };
}
