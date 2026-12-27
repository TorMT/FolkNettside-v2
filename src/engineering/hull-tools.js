// Tools that work from the hull surface itself: a load case with mass and centre of gravity, friction
// resistance from the wetted area, and the thrust from Munin's four T200 thrusters.
import {analyzeHydroAsync,attitudeHydroAsync,integrateHullPressureAsync,solveHydroDraftAsync} from "../hydro/hydro-client.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {createHydroInclude} from "../hydro/hydro-selection.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {hydrostaticParticulars} from "../hydro/stability.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {actuatorDisk} from "../propulsion/actuator-disk.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";

const nb=(value,digits)=>Number(value).toLocaleString("nb-NO",{minimumFractionDigits:digits,maximumFractionDigits:digits});
const esc=value=>String(value??"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));

/** Hull triangles in world metres, one list per selected part. */
function hullTriangles(documentModel){
  const include=createHydroInclude(documentModel),scale=documentModel.unitScaleToMeters??1;
  return documentModel.components.filter(c=>c.geometry&&include(c)).map(component=>{
    const p=component.geometry.positions,idx=component.geometry.indices,out=[];
    const m=component.transform||[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
    const count=idx?.length?idx.length:p.length/3;
    for(let t=0;t<count;t+=3)out.push([0,1,2].map(k=>{
      const i=idx?.length?idx[t+k]:t+k,x=p[3*i],y=p[3*i+1],z=p[3*i+2];
      return [0,1,2].map(d=>(m[d]*x+m[4+d]*y+m[8+d]*z+m[12+d])*scale);
    }));
    return out;
  });
}
export function hullBounds(documentModel){
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const list of hullTriangles(documentModel))for(const t of list)for(const p of t)
    for(let d=0;d<3;d++){min[d]=Math.min(min[d],p[d]);max[d]=Math.max(max[d],p[d])}
  return {min,max};
}
/** Length along x of the wetted part of the longest hull at this waterline. */
export function waterlineLength(documentModel,waterline){
  let longest=0;
  for(const list of hullTriangles(documentModel)){
    let low=Infinity,high=-Infinity;
    for(const t of list)for(let i=0;i<3;i++){
      const a=t[i],b=t[(i+1)%3];
      const take=x=>{if(x<low)low=x;if(x>high)high=x};
      if(a[2]<=waterline)take(a[0]);
      if((a[2]<waterline)!==(b[2]<waterline))take(a[0]+(b[0]-a[0])*(waterline-a[2])/(b[2]-a[2]));
    }
    if(high>low)longest=Math.max(longest,high-low);
  }
  return longest;
}

/* ---------- friction resistance from the hull ---------- */
export async function hullResistanceCase(documentModel,{draft,density=1025,speedKnots,note=""}){
  const pressure=await integrateHullPressureAsync(documentModel,{waterline:draft,densityKgM3:density,sections:2,maxTriangles:400000});
  const length=waterlineLength(documentModel,draft),wettedSurface=pressure.wetAreaM2;
  if(!(wettedSurface>0&&length>0))throw new Error("Skroget er ikke i vannet ved denne dypgangen. Velg dypgang under Hydrostatikk.");
  const hulls=hullTriangles(documentModel).length;
  return {
    length:Number(length.toFixed(3)),wettedSurface:Number(wettedSurface.toFixed(wettedSurface<10?3:1)),
    density,kinematicViscosity:1.19e-6,speedKnots,
    maxSpeedKnots:Math.max(speedKnots*2,length<3?5:15),
    notes:(note?note+" ":"")+"Våt flate "+(hulls>1?"for "+hulls+" skrogdeler ":"")+"og lengde i vannlinjen er regnet fra modellen ved dypgang "+
      nb(draft,3)+" m. Endre dypgangen under Hydrostatikk. X må gå langs skipet. Bare friksjon; formfaktor, bølger, luft og samspill mellom skrog er ikke med."
  };
}

/* ---------- load case ---------- */
/**
 * @param {{mass:number,lcg:number,tcg:number,vcg:number}} input mass in kg, centre of gravity in mm:
 *   forward of the middle of the hulls, to the side (+y) and above the bottom
 */
export async function solveLoadCase(documentModel,input,{density=1025,maxDraft}){
  const mass=Number(input.mass);
  if(!(mass>0))throw new Error("Skriv inn massen");
  if(input.vcg===""||input.vcg===null||!Number.isFinite(Number(input.vcg)))throw new Error("Skriv inn høyden til tyngdepunktet");
  const box=hullBounds(documentModel);
  const centre=[(box.min[0]+box.max[0])/2+(Number(input.lcg)||0)/1000,
    (box.min[1]+box.max[1])/2+(Number(input.tcg)||0)/1000,box.min[2]+Number(input.vcg)/1000];
  const volume=mass/density;
  const full=await analyzeHydroAsync(documentModel,maxDraft);
  if(volume>full.volume*.999)throw new Error("For tungt: skrogene bærer høyst "+nb(full.volume*density,1)+" kg før de er helt under vann");
  const common={targetVolume:volume,centerOfGravity:centre,density,tolerance:1e-9,maxIterations:60,angleTolerance:1e-4,leverTolerance:1e-6};
  const upright=await solveHydroDraftAsync(documentModel,volume,{minWaterline:box.min[2],maxWaterline:maxDraft,tolerance:1e-9,maxIterations:80});
  const hydro=await analyzeHydroAsync(documentModel,upright.waterline);
  const particulars=hydrostaticParticulars(hydro,{density,kg:centre[2]});
  let heel=0,trim=0,state=null,failed="";
  // A waterline cannot always be traced exactly (it can graze an edge of the mesh), so a failed
  // angle is nudged a few thousandths of a degree before it counts as a failure.
  const evaluate=async(axis,angle,fixed)=>{
    let problem;
    for(const nudge of [0,.004,-.004,.013,-.013,.05,-.05]){
      const a=angle+nudge;
      try{
        const state=await attitudeHydroAsync(documentModel,{...common,...fixed,[axis+"Deg"]:a});
        return {angle:a,lever:axis==="heel"?state.rollLever:state.pitchLever,state};
      }catch(error){problem=error}
    }
    throw problem;
  };
  // Step outwards from the last answer until the lever changes sign, then close in (Illinois method).
  const search=async(axis,from,limit,fixed)=>{
    const start=await evaluate(axis,from,fixed);
    if(Math.abs(start.lever)<=common.leverTolerance)return start;
    let low=start,high=null;
    for(const step of [1,3,8,20,limit]){
      for(const side of [1,-1]){
        const next=await evaluate(axis,from+side*step,fixed);
        if(Math.sign(next.lever)!==Math.sign(start.lever)){high=next;break}
      }
      if(high)break;
    }
    if(!high)throw new Error("No equilibrium");
    let lowLever=low.lever,highLever=high.lever,last=0,best=high;
    for(let i=0;i<common.maxIterations;i++){
      best=await evaluate(axis,(low.angle*highLever-high.angle*lowLever)/(highLever-lowLever),fixed);
      if(Math.abs(best.lever)<=common.leverTolerance||Math.abs(high.angle-low.angle)<=common.angleTolerance)break;
      if(Math.sign(best.lever)===Math.sign(lowLever)){low=best;lowLever=best.lever;if(last===1)highLever/=2;last=1}
      else{high=best;highLever=best.lever;if(last===-1)lowLever/=2;last=-1}
    }
    return best;
  };
  try{
    for(let round=0;round<3;round++){
      const pitched=await search("trim",trim,35,{heelDeg:heel});
      trim=pitched.angle;
      const heeled=await search("heel",heel,45,{trimDeg:trim});
      heel=heeled.angle;state=heeled.state;
    }
  }catch{failed="Fant ingen likevekt. Båten velter eller ligger svært skjevt."}
  return {mass,centre,volume,draft:upright.waterline,freeboard:box.max[2]-upright.waterline,
    depth:upright.waterline-box.min[2],gmTransverse:particulars.gmTransverse,gmLongitudinal:particulars.gmLongitudinal,
    heel:failed?null:heel,trim:failed?null:trim,state:failed?null:state,failed};
}
export function loadCaseHTML(config,input,result,error=""){
  const field=(id,label,value,step)=>`<label class="field"><span>${label}</span><input id="loadcase-${id}" type="number" step="${step}" value="${esc(value)}"></label>`;
  return `<section class="load-case" aria-label="Lastetilfelle">
    <h3>Lastetilfelle</h3>
    <p class="muted">${esc(config.note)}</p>
    ${field("mass","Masse (kg)",input.mass,"0.1")}
    ${field("vcg","Tyngdepunkt over bunnen (mm)",input.vcg,"1")}
    ${field("lcg","Tyngdepunkt foran midten (mm)",input.lcg,"1")}
    ${field("tcg","Tyngdepunkt til siden, +y (mm)",input.tcg,"1")}
    <button type="button" class="btn primary" id="loadcase-run">Finn flytestillingen</button>
    <button type="button" class="btn" id="loadcase-example">Fyll inn eksempeltall</button>
    ${error?`<p class="hydro-solve-error">${esc(error)}</p>`:""}
    ${result?`<div class="load-case-result" role="status">
      <div class="readout"><span>Dypgang fra bunnen</span><strong>${nb(result.depth*1000,0)} mm</strong></div>
      <div class="readout"><span>Fribord til toppen av skroget</span><strong>${nb(result.freeboard*1000,0)} mm</strong></div>
      ${result.failed?`<p class="hydro-solve-error">${esc(result.failed)}</p>`:`
      <div class="readout"><span>Krengning</span><strong>${nb(result.heel,2)}°</strong></div>
      <div class="readout"><span>Trim</span><strong>${nb(result.trim,2)}°</strong></div>`}
      <div class="readout"><span>GM tverrskips</span><strong>${nb(result.gmTransverse,3)} m</strong></div>
      <div class="readout"><span>GM langskips</span><strong>${nb(result.gmLongitudinal,3)} m</strong></div>
    </div>`:""}
  </section>`;
}

/* ---------- T200 thrusters ---------- */
export const T200={diameter:.076,
  // Blue Robotics' published full throttle thrust (kgf) and power for the T200.
  volts:{16:{forward:5.25*9.80665,reverse:4.1*9.80665,power:390},12:{forward:3.71*9.80665,reverse:2.92*9.80665,power:205}}};
/** Where the four thrusters sit, read from the model's parts, angled 45 degrees as drawn there. */
export function t200Layout(documentModel){
  const scale=documentModel.unitScaleToMeters??1,groups=new Map();
  const parts=documentModel.components.filter(c=>c.geometry&&/Thrustere \/ T200/.test(c.metadata?.viewerGroup||""));
  for(const part of parts){
    const p=part.geometry.positions,m=part.transform||[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
    const sum=[0,0,0];let count=0;
    for(let i=0;i<p.length;i+=3,count++)for(let d=0;d<3;d++)sum[d]+=(m[d]*p[i]+m[4+d]*p[i+1]+m[8+d]*p[i+2]+m[12+d])*scale;
    const c=sum.map(v=>v/count),key=(c[0]<0?"aft":"fore")+(c[1]<0?"-":"+");
    const group=groups.get(key)||{sum:[0,0,0],weight:0,top:-Infinity};
    for(let d=0;d<3;d++)group.sum[d]+=c[d]*count;
    group.weight+=count;
    for(let i=2;i<p.length;i+=3)group.top=Math.max(group.top,p[i]*scale+(m[14]||0)*scale);
    groups.set(key,group);
  }
  const list=[...groups].map(([key,g])=>({key,position:g.sum.map(v=>v/g.weight),top:g.top}));
  const middle=list.reduce((s,t)=>s+t.position[0],0)/(list.length||1);
  const s=Math.SQRT1_2;
  return list.map(t=>({...t,axis:[s,(t.position[0]<middle?-1:1)*Math.sign(t.position[1])*s,0],
    arm:[t.position[0]-middle,t.position[1],0]}));
}
/** Forces on the hull for one way of driving the four thrusters. */
export function t200Forces(layout,{thrust,reverse,mode="forward",inflow=0,density=1025}){
  const signs=layout.map(t=>mode==="side"?Math.sign(t.axis[1]):1);
  // Sideways uses forward and reverse at once: the weaker reverse sets the pace for all four.
  const each=signs.some(s=>s<0)?Math.min(thrust,reverse):thrust;
  let fx=0,fy=0,mz=0;
  layout.forEach((t,i)=>{
    const x=signs[i]*each*t.axis[0],y=signs[i]*each*t.axis[1];
    fx+=x;fy+=y;mz+=t.arm[0]*y-t.arm[1]*x;
  });
  const disk=actuatorDisk({thrust:each,diameter:T200.diameter,inflowSpeed:inflow,density});
  return {fx,fy,mz,each,signs,idealPower:disk.idealPower*layout.length,powerEach:disk.idealPower};
}
export function t200PanelHTML(layout,input,{draft}){
  const spec=T200.volts[input.volts]||T200.volts[16];
  const thrust=input.thrust===""?spec.forward:Math.max(0,Number(input.thrust)||0);
  const result=t200Forces(layout,{thrust,reverse:spec.reverse,mode:input.mode,inflow:Number(input.inflow)||0});
  const dry=layout.filter(t=>t.top>draft).length;
  const option=(value,label,chosen)=>`<option value="${value}" ${String(chosen)===String(value)?"selected":""}>${label}</option>`;
  return {
    inspector:`<h3>Fire T200-thrustere</h3>
      <label class="field"><span>Spenning</span><select id="t200-volts">${option(16,"16 V",input.volts)}${option(12,"12 V",input.volts)}</select></label>
      <label class="field"><span>Skyvekraft per thruster (N)</span><input id="t200-thrust" type="number" min="0" step="0.5" value="${Number(thrust.toFixed(1))}"></label>
      <label class="field"><span>Kjører</span><select id="t200-mode">${option("forward","Rett frem (+x)",input.mode)}${option("side","Sidelengs (+y)",input.mode)}</select></label>
      <label class="field"><span>Fart gjennom vannet (m/s)</span><input id="t200-inflow" type="number" min="0" step="0.1" value="${esc(input.inflow)}"></label>
      <p class="muted hydro-note">Standardverdiene er Blue Robotics sine tall ved full gass, ${nb(spec.forward,1)} N forover og ${nb(spec.reverse,1)} N bakover, og propelldiameter 76 mm. De er ikke målt på Munin. Plasseringen er lest fra 3D-modellen, med thrusterne 45° ut fra lengderetningen.</p>`,
    summary:`<strong>Resultat</strong>
      <div class="readout"><span>Kraft forover</span><strong>${nb(result.fx,1)} N</strong></div>
      <div class="readout"><span>Kraft sidelengs</span><strong>${nb(result.fy,1)} N</strong></div>
      <div class="readout"><span>Dreiemoment</span><strong>${nb(result.mz,2)} Nm</strong></div>`,
    results:`<div class="propulsion-results"><div class="hydro-grid">
        <div><span class="muted">Skyvekraft brukt per thruster</span><strong>${nb(result.each,1)} N</strong></div>
        <div><span class="muted">Ideell effekt per thruster</span><strong>${nb(result.powerEach,0)} W</strong></div>
        <div><span class="muted">Ideell effekt, alle fire</span><strong>${nb(result.idealPower,0)} W</strong></div>
        <div><span class="muted">Oppgitt effekt ved full gass</span><strong>${spec.power} W hver</strong></div>
      </div>
      ${dry?`<p class="hydro-solve-error">Ved dypgangen på Hydrostatikk (z = ${nb(draft,3)} m) stikker ${dry} av ${layout.length} thrustere opp av vannet. Da gir de ikke denne kraften. Velg et tyngre lastetilfelle.</p>`:""}
      <p class="muted">Slik thrusterne står i modellen, går skyvet nesten gjennom midten. De kan derfor knapt dreie båten, og det er ikke tatt med.</p>
      <div class="resistance-warning"><strong>Merk:</strong> dette er en kraftbalanse med ideell propellskive. Tap i dysen, spenningsfall og strømmen rundt skrogene er ikke med.</div>
    </div>`,
    result,thrust
  };
}
