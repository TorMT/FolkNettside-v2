import {norwegianMessage} from "./messages.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {hydrostaticCurveRows,hydrostaticParticulars} from "../hydro/stability.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {gzMetrics} from "../hydro/gz.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {estimateSmallAngleRollPeriod} from "../hydro/roll-period.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {auditHydroCurve,auditSmallAngleGz} from "../hydro/numerical-audit.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {hydroForcesHTML} from "./hydro-force-diagram.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";

function esc(value){
  return String(value??"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
}

export function hydroPreflightHTML(validation){
  if(!validation)return "";
  const heading=validation.passed?"Skroget er lukket og klart":"Skroget må repareres før hydrostatikken kan regnes";
  const entries=(validation.components||[]).map(item=>{
    const m=item.metrics;
    const counts=m?`<span>${m.triangleCount} trekanter · ${m.boundaryEdges} åpne kanter · ${m.nonManifoldEdges} kanter med mer enn to flater · ${m.windingConflicts} kanter der flatene vender hver sin vei${m.selfIntersections!==null&&m.selfIntersections!==undefined?` · ${m.selfIntersections} trekanter som krysser hverandre`:""}${m.edgeConnectedShells!==null&&m.edgeConnectedShells!==undefined?` · ${m.edgeConnectedShells} sammenhengende skall`:""}</span>`:"";
    return `<li><strong>${esc(item.name||item.componentId)}</strong>
      ${counts}
      ${item.errors.length?`<ul>${item.errors.map(error=>`<li>${esc(norwegianMessage(error))}</li>`).join("")}</ul>`:""}</li>`;
  }).join("");
  return `<section class="hydro-preflight ${validation.passed?"hydro-preflight-pass":"hydro-preflight-fail"}" aria-label="Kontroll av skroget">
    <strong>${heading}</strong>
    <p>${validation.passed?"Flatene er lukket og vender riktig vei. Kontrollen sier ikke om modellen stemmer med det virkelige skroget.":"Volum, stabilitet, trim og krengning regnes først når skroget er reparert."}</p>
    ${entries?`<details ${validation.passed?"":"open"}><summary>Detaljer for ${validation.components.length} skrogdel${validation.components.length===1?"":"er"}</summary><ul>${entries}</ul></details>`:""}
    ${validation.errors.length&&!entries?`<ul>${validation.errors.map(error=>`<li>${esc(norwegianMessage(error))}</li>`).join("")}</ul>`:""}
    ${(validation.advisories||[]).map(note=>`<p class="hydro-preflight-advisory" role="note"><strong>Sjekk enheten:</strong> ${esc(norwegianMessage(note))}</p>`).join("")}
  </section>`;
}

function clamp(value,min,max){return Math.max(min,Math.min(max,Number(value)||0))}
function fmt(value,digits=3){
  const n=Number(value);
  if(!Number.isFinite(n))return "—";
  // Four figures are enough in large numbers, and a rounded zero has no sign.
  const size=Math.abs(n),places=Math.min(digits,size>=1000?0:size>=100?1:size>=10?2:digits);
  const text=n.toFixed(places);
  return (Number(text)===0?text.replace("-",""):text.replace("-","−")).replace(".",",");
}

const massDigits=value=>Math.abs(Number(value))<1?4:2;

function hydroCurveSVG(rows,key,title,unit,{digits=2}={}){
  const values=(rows||[]).map(row=>({x:Number(row.draft),y:Number(row[key])}))
    .filter(point=>Number.isFinite(point.x)&&Number.isFinite(point.y));
  if(values.length<2)return "";
  const width=320,height=116,pad={l:34,r:10,t:18,b:24};
  const minX=Math.min(...values.map(p=>p.x)),maxX=Math.max(...values.map(p=>p.x));
  let minY=Math.min(...values.map(p=>p.y)),maxY=Math.max(...values.map(p=>p.y));
  if(Math.abs(maxY-minY)<1e-12){const d=Math.max(1,Math.abs(maxY)*.1);minY-=d;maxY+=d}
  const yPad=(maxY-minY)*.08;minY-=yPad;maxY+=yPad;
  const sx=x=>pad.l+(x-minX)/Math.max(maxX-minX,1e-9)*(width-pad.l-pad.r);
  const sy=y=>height-pad.b-(y-minY)/Math.max(maxY-minY,1e-9)*(height-pad.t-pad.b);
  const points=values.map(p=>`${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ");
  const mid=(minY+maxY)/2;
  return `<div class="hydro-curve hydro-particular-curve">
    <div class="hydro-curve-head"><span>${title}</span><span class="muted">${unit}</span></div>
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)} mot dypgang">
      <path d="M${pad.l} ${height-pad.b}H${width-pad.r}M${pad.l} ${pad.t}V${height-pad.b}" stroke="var(--line-strong)" fill="none"/>
      <path d="M${pad.l} ${sy(mid)}H${width-pad.r}" stroke="var(--line)" fill="none"/>
      <polyline points="${points}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
      <text x="${pad.l-5}" y="${sy(maxY)+4}" text-anchor="end" fill="var(--ink-3)" font-size="8">${fmt(maxY,digits)}</text>
      <text x="${pad.l-5}" y="${sy(minY)+4}" text-anchor="end" fill="var(--ink-3)" font-size="8">${fmt(minY,digits)}</text>
      <text x="${pad.l}" y="${height-6}" fill="var(--ink-3)" font-size="8">${fmt(minX,2)} m</text>
      <text x="${width-pad.r}" y="${height-6}" text-anchor="end" fill="var(--ink-3)" font-size="8">${fmt(maxX,2)} m</text>
    </svg>
  </div>`;
}

function hydrostaticCurvesHTML(rows,{hasKg=false}={}){
  if(!rows?.length)return "";
  return `<div class="hydro-particular-curves">
    ${hydroCurveSVG(rows,"displacementTonnes","Deplasement","t",{digits:Math.max(...rows.map(row=>massDigits(row.displacementTonnes)))})}
    ${hydroCurveSVG(rows,"waterplaneArea","Vannlinjeareal","m²",{digits:1})}
    ${hydroCurveSVG(rows,"kb","KB","m",{digits:2})}
    ${hydroCurveSVG(rows,hasKg?"gmTransverse":"kmTransverse",hasKg?"GM tverrskips":"KM tverrskips","m",{digits:2})}
    ${hydroCurveSVG(rows,hasKg?"gmLongitudinal":"kmLongitudinal",hasKg?"GM langskips":"KM langskips","m",{digits:2})}
  </div>`;
}

function hydrostaticTableHTML(rows,{hasKg=false}={}){
  if(!rows?.length)return "";
  const selected=rows.filter((_,index)=>index===0||index===rows.length-1||index%Math.max(1,Math.floor(rows.length/6))===0);
  return `<div class="hydro-table-wrap">
    <div class="hydro-curve-head"><span>Hydrostatisk tabell</span><span class="muted">${rows.length} dypganger</span></div>
    <table class="hydro-table">
      <thead><tr>
        <th>Dypgang m</th><th>Depl. t</th><th>Aw m²</th><th>LCB m</th><th>KB m</th><th>LCF m</th><th>TPC t/cm</th><th>${hasKg?"GMt":"KMt"} m</th><th>${hasKg?"GMl":"KMl"} m</th>
      </tr></thead>
      <tbody>${selected.map(row=>`<tr>
        <td>${fmt(row.draft,2)}</td><td>${fmt(row.displacementTonnes,massDigits(row.displacementTonnes))}</td><td>${fmt(row.waterplaneArea,2)}</td>
        <td>${fmt(row.lcb,2)}</td><td>${fmt(row.kb,2)}</td><td>${fmt(row.lcf,2)}</td>
        <td>${fmt(row.tonnesPerCm,3)}</td><td>${fmt(hasKg?row.gmTransverse:row.kmTransverse,2)}</td><td>${fmt(hasKg?row.gmLongitudinal:row.kmLongitudinal,2)}</td>
      </tr>`).join("")}</tbody>
    </table>
  </div>`;
}

function gzSVG(curve){
  if(!curve?.length)return "";
  const width=420,height=170,pad=28;
  const xs=curve.map(point=>point.heelDeg);
  const ys=curve.map(point=>point.gz);
  const minX=Math.min(...xs),maxX=Math.max(...xs);
  const maxAbs=Math.max(...ys.map(value=>Math.abs(value)),.01);
  const sx=x=>pad+(x-minX)/Math.max(maxX-minX,1e-9)*(width-pad*2);
  const sy=y=>height/2-y/maxAbs*(height/2-pad);
  const points=curve.map(point=>`${sx(point.heelDeg).toFixed(1)},${sy(point.gz).toFixed(1)}`).join(" ");
  return `<div class="gz-curve">
    <div class="hydro-curve-head"><span>GZ, rettende arm</span><span class="muted">${curve.length} vinkler, samme deplasement</span></div>
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="GZ-kurve, rettende arm mot krengning">
      <path d="M${pad} ${height/2}H${width-pad}M${sx(0)} ${pad}V${height-pad}" stroke="var(--line-strong)" fill="none"/>
      <polyline points="${points}" fill="none" stroke="var(--accent)" stroke-width="3"/>
    </svg>
    <div class="gz-curve-meta"><span>${minX}°</span><span>0°</span><span>${maxX}°</span></div>
  </div>`;
}

export function hydroPanelHTML({
  modelDocument,
  result,
  curve,
  solved=null,
  solveError=null,
  draft,
  targetDisplacementTonnes="",
  pointWeightsText="",
  areaLoadsText="",
  hullMassText="",
  pointWeightSummary=null,
  pointWeightError=null,
  loadedGM=null,
  rollRadiusM="",
  kg="",
  lcg="",
  tcg="",
  heel=0,
  trim=0,
  gz=null,
  gzError=null,
  attitude=null,
  attitudeError=null,
  attitudeAction="",
  geometryWarnings=[],
  hydroValidation=null,
  config={}
}){
  const density=Number(config.density)||1025;
  const minDraft=Number.isFinite(Number(config.minDraft))?Number(config.minDraft):0;
  const maxDraft=Number.isFinite(Number(config.maxDraft))?Number(config.maxDraft):10;
  const clamped=clamp(draft,minDraft,maxDraft);
  const cb=result.centerOfBuoyancy;
  // KB and KM are heights above the bottom of the hull, also when z = 0 lies elsewhere in the model.
  const keelZ=Number(config.keelZ)||0;
  const fromKeel=rows=>keelZ?rows?.map(row=>({...row,kb:row.kb-keelZ,kmTransverse:row.kmTransverse-keelZ,kmLongitudinal:row.kmLongitudinal-keelZ})):rows;
  const span=Math.max(maxDraft-minDraft,1e-9);
  const solvedText=solved?`${fmt(solved.waterline,4)} m (avvik i volum ${Number(solved.volumeResidual||0).toExponential(1)} m³)`:null;
  const hasKg=kg!==""&&Number.isFinite(Number(kg));
  const particulars=hydrostaticParticulars(result,{density,kg:hasKg?Number(kg):null});
  const curveRows=hydrostaticCurveRows(curve,{density,kg:hasKg?Number(kg):null});
  const gzSummary=gzMetrics(gz);
  // The user must enter the unloaded hull's longitudinal roll radius.
  // No mesh-derived mass inertia is invented here. The loading summary
  // supplies the combined CG, while loadedGM comes from the re-solved draft.
  let rollPeriod=null,rollPeriodError=null;
  if(String(rollRadiusM).trim()!==""){
    const activeGm=pointWeightSummary?loadedGM?.gmTransverse:particulars.gmTransverse;
    if(activeGm===null||activeGm===undefined){
      rollPeriodError="Finn dypgangen med last før perioden kan regnes.";
    }else{
      try{
        rollPeriod=estimateSmallAngleRollPeriod({
          gmTransverse:activeGm,
          hullRollRadiusM:rollRadiusM,
          baselineMassTonnes:particulars.displacementTonnes,
          baselineCG:[Number(lcg)||0,Number(tcg)||0,Number(kg)],
          loading:pointWeightSummary
        });
      }catch(error){
        rollPeriodError=String(error?.message||error);
      }
    }
  }
  const qualityAudit=auditHydroCurve(curve);
  const sameUprightVolume=Array.isArray(gz)&&gz.length&&
    Math.abs(Number(gz[0].volume)-Number(result.volume))<=
      Math.max(1e-6,Number(result.volume)*1e-6);
  const canCompareGm=hasKg&&Math.abs(Number(tcg)||0)<1e-9&&
    Math.abs(Number(lcg)||0)<1e-9&&sameUprightVolume;
  const gmCrossCheck=canCompareGm?
    auditSmallAngleGz(gz,particulars.gmTransverse):null;
  const numericalSummary=`<section class="hydro-numerical-audit ${qualityAudit.status==="pass"?"":"needs-review"}" aria-label="Kontroll av beregningen">
    <strong>Kontroll av beregningen: ${qualityAudit.status==="pass"?"stemmer":"bør sjekkes"}</strong>
    <span>Volumet øker med dypgangen: ${qualityAudit.passed?"ja":"NEI"}.
      Endring i volum mot vannlinjeareal: ${qualityAudit.warnings.length?
        qualityAudit.warnings.length+" intervall bør sjekkes":"innenfor toleransen"}
    </span>
    ${qualityAudit.errors.length?`<p>${esc(norwegianMessage(qualityAudit.errors[0]))}</p>`:""}
    ${qualityAudit.warnings.length?`<p>${esc(norwegianMessage(qualityAudit.warnings[0]))}</p>`:""}
    ${gmCrossCheck?`<span>GZ mot GM ved små vinkler: ${gmCrossCheck.status==="pass"?"stemmer":"bør sjekkes"}
      ${gmCrossCheck.angleDeg!==undefined?
        `ved ${fmt(gmCrossCheck.angleDeg,2)}°, GM ble ${fmt(gmCrossCheck.estimatedGm,3)} m`:""}
    </span>`:""}
    <small>Dette er en kontroll av regningen, ikke av skipet, og ikke et stabilitetsbevis.</small>
  </section>`;

  return {
    inspector:`
      <h3>Hydrostatikk</h3>
      ${hydroValidation?.passed?"":hydroPreflightHTML(hydroValidation)}
      ${config.note?`<p class="muted hydro-note" data-hydro-model-note>${esc(config.note)}</p>`:""}
      <label class="field"><span>Dypgang</span><div><input id="hydro-draft" type="number" min="${minDraft}" max="${maxDraft}" step="any" value="${clamped}"><span> m</span></div></label>
      <div class="readout"><span>Vannets tetthet</span><strong>${density} kg/m³</strong></div>
      <div class="readout"><span>Modell</span><strong>${esc(modelDocument.name)}</strong></div>
      <div class="readout"><span>Skrogdeler</span><strong>${result.components.length} skrogdel${result.components.length===1?"":"er"}</strong></div>
      <div class="hydro-solver">
        <div class="hydro-section-label">Last</div>
        <label class="field"><span>Ønsket deplasement</span><div><input id="hydro-target" type="number" min="0" step="${span<1?0.001:0.1}" value="${esc(targetDisplacementTonnes)}"><span> t</span></div></label>
        <button class="btn" id="hydro-solve">Finn dypgangen</button>
        ${solvedText?`<p class="hydro-solve-result">Dypgang: <strong>${solvedText}</strong></p>`:""}
        ${solveError?`<p class="hydro-solve-error">${esc(solveError)}</p>`:""}

        <div class="hydro-section-label">Tyngdepunkt</div>
        <div class="hydro-cg-grid">
          <label><span>LCG · x</span><input id="hydro-lcg" type="number" step="0.01" value="${esc(lcg)}" placeholder="0"></label>
          <label><span>TCG · y</span><input id="hydro-tcg" type="number" step="0.01" value="${esc(tcg)}" placeholder="0"></label>
          <label><span>KG · z</span><input id="hydro-kg" type="number" step="0.01" value="${esc(kg)}" placeholder="må fylles inn"></label>
        </div>

        <section class="hydro-point-weights" aria-label="Skrogmasse og laster">
          <div class="hydro-section-label">Skrogmasse og laster</div>
          <label class="field"><span>Skrogmasse uten last (t)</span>
            <input id="hydro-hull-mass" type="number" min="0.001" step="0.1"
              value="${esc(hullMassText)}" placeholder="Tomt: bruk deplasementet">
          </label>
          <small>Fyll inn masse og tyngdepunkt for skroget. Uten masse brukes deplasementet ved dypgangen over.</small>
          <div class="hydro-section-label">Punktlaster (minus fjerner masse)</div>
          <label class="field"><span>Masse (t), X, Y, Z (m), én last per linje</span>
            <textarea id="hydro-point-weights" rows="3" placeholder="1, 2, 1, 2" spellcheck="false">${esc(pointWeightsText)}</textarea>
          </label>
          <label class="field"><span>Jevn dekkslast: t/m², x0, x1, y0, y1, z</span>
            <textarea id="hydro-area-loads" rows="3" spellcheck="false"
              placeholder="0.25, -2, 2, -1, 1, 2">${esc(areaLoadsText)}</textarea>
          </label>
          <details class="load-sketch-panel"><summary>Tegn lastene på dekket</summary><div id="hydro-load-sketch"></div></details>
          <button type="button" class="btn" id="hydro-point-apply" ${kg===""?"disabled":""}>Bruk lastene</button>
          <button type="button" class="btn" id="hydro-point-reset" ${pointWeightSummary?"":"disabled"}>Fjern lastene</button>
          ${pointWeightError?`<p class="hydro-solve-error">${esc(pointWeightError)}</p>`:""}
          ${pointWeightSummary?`<div class="hydro-point-summary">
            <strong>Med last, lagt til ${fmt(pointWeightSummary.addedMassTonnes,3)} t</strong>
            <span>Punktlaster ${fmt(pointWeightSummary.pointMassTonnes??pointWeightSummary.addedMassTonnes,3)} t, dekkslaster ${fmt(pointWeightSummary.areaMassTonnes??0,3)} t</span>
            <span>Nytt deplasement ${fmt(pointWeightSummary.totalMassTonnes,3)} t</span>
            <span>Tyngdepunkt: (${pointWeightSummary.centerOfGravity.map(x=>fmt(x,3)).join("; ")}) m</span>
            ${loadedGM?`<span>Ny dypgang ${fmt(loadedGM.draft,4)} m</span>
              <span>GM tverrskips ${fmt(loadedGM.gmTransverse,4)} m, GM langskips ${fmt(loadedGM.gmLongitudinal,4)} m</span>`:
              `<span>GM med last vises når dypgangen er funnet.</span>`}
          </div>`:""}
          <p class="muted hydro-note">Lastene endrer dypgang og stabilitet. Spenninger regnes under Styrke.</p>
        </section>
        <section class="hydro-point-weights" aria-label="Rulleperiode ved små vinkler">
          <div class="hydro-section-label">Rulleperiode, grovt anslag</div>
          <label class="field"><span>Rulleradius kₓ for tomt skrog (m)</span>
            <input id="hydro-roll-radius" type="number" min="0" step="any"
              value="${esc(rollRadiusM)}" placeholder="Målt eller antatt kₓ">
          </label>
          <small>Rulleradien kan ikke leses ut av modellen. GM må være positiv. Medsvingende vann, demping og fri væskeoverflate er ikke med.</small>
          ${rollPeriod?`<div class="hydro-point-summary">
            <strong>${pointWeightSummary?"Med last":"Uten last"}, periode: ${rollPeriod.stable?fmt(rollPeriod.periodSeconds,3)+" s":"ingen stabil svingning (GM ≤ 0)"}</strong>
            <span>GMₜ ${fmt(rollPeriod.gmTransverse,4)} m , kₓ med last ${fmt(rollPeriod.effectiveRollRadiusM,4)} m</span>
            <span>Iₓₓ ${fmt(rollPeriod.rollInertiaTonnesM2,4)} t·m², masse ${fmt(rollPeriod.massTonnes,3)} t</span>
          </div>`:""}
          ${rollPeriodError?`<p class="hydro-solve-error">${esc(norwegianMessage(rollPeriodError))}</p>`:""}
        </section>
        <div class="hydro-section-label">Krengning og trim</div>
        <div class="hydro-attitude-grid">
          <label><span>Krengning</span><div><input id="hydro-heel" type="number" step="0.5" value="${esc(heel)}"><span>°</span></div></label>
          <label><span>Trim</span><div><input id="hydro-trim" type="number" step="0.25" value="${esc(trim)}"><span>°</span></div></label>
        </div>
        <div class="hydro-action-grid">
          <button class="btn" id="hydro-attitude" ${kg===""?"disabled":""}>Regn ut stillingen</button>
          <button class="btn" id="hydro-gz" ${kg===""?"disabled":""}>GZ-kurve</button>
          <button class="btn" id="hydro-equilibrium-heel" ${kg===""?"disabled":""}>Finn krengningen</button>
          <button class="btn" id="hydro-equilibrium-trim" ${kg===""?"disabled":""}>Finn trimmen</button>
        </div>
        ${gzError?`<p class="hydro-solve-error">${esc(gzError)}</p>`:""}
        ${attitudeError?`<p class="hydro-solve-error">${esc(attitudeError)}</p>`:""}
        ${attitude?`<div class="hydro-attitude-result">
          <strong>${attitudeAction==="heelEq"?"Likevekt i krengning":attitudeAction==="trimEq"?"Likevekt i trim":"Stilling"}</strong>
          <span>krengning ${fmt(attitude.heelDeg,3)}°, trim ${fmt(attitude.trimDeg,3)}°</span>
          <span>dypgang ${fmt(attitude.waterline,4)} m · CB (${attitude.centerOfBuoyancy.map(v=>fmt(v,3)).join("; ")}) m</span>
          <span>arm i rull ${fmt(attitude.rollLever,5)} m, arm i stamp ${fmt(attitude.pitchLever,5)} m</span>
          ${Number.isFinite(Number(attitude.equilibriumAngle))?`<span>likevekt ${fmt(attitude.equilibriumAngle,4)}°, avvik ${Number(attitude.residual).toExponential(2)} m</span>`:""}
        </div>`:""}
      </div>
      ${geometryWarnings.length?`<div class="geometry-warning"><strong>Åpent skrog</strong><span>${geometryWarnings.length} del(er) har åpninger. Resultatet kan være galt.</span></div>`:""}
      ${hydroValidation?.passed?hydroPreflightHTML(hydroValidation):""}
      <p class="muted hydro-note">Alt regnes i nettleseren din.</p>
    `,
    summary:`
      <strong>Resultat</strong>
      <div class="readout"><span>Volum</span><strong>${fmt(particulars.volume,3)} m³</strong></div>
      <div class="readout"><span>Deplasement</span><strong>${fmt(particulars.displacementTonnes,massDigits(particulars.displacementTonnes))} t</strong></div>
      <div class="readout"><span>KB</span><strong>${fmt(particulars.kb-keelZ,3)} m</strong></div>
      <div class="readout"><span>TPC</span><strong>${fmt(particulars.tonnesPerCm,3)} t/cm</strong></div>
    `,
    results:`
      <div class="hydro-results-wrap">
        ${numericalSummary}
        ${hydroForcesHTML({modelDocument,result,densityKgM3:density,draft:clamped,
          pointWeightSummary,hullMassText,kg,lcg,tcg})}
        <section class="hydro-pressure-workspace" aria-label="Trykk på våt flate">
          <h3>Trykk på våt flate</h3>
          <p class="muted">Trykket p = ρg(T − z) summeres over flatene under vann. Kraft og moment sammenlignes med volumet og oppdriftssenteret.</p>
          <button type="button" class="btn" id="hydro-pressure-run">Regn ut trykket</button>
          <div id="hydro-pressure-result" role="status" aria-live="polite"></div>
        </section>
        ${pointWeightSummary&&loadedGM?`<section class="hydro-loaded-gm" aria-label="Tilstand med last">
          <strong>Med lastene</strong>
          <div class="hydro-loaded-gm-grid">
            <div><span>Deplasement med last</span><strong>${fmt(loadedGM.displacementTonnes,3)} t</strong></div>
            <div><span>Dypgang med last</span><strong>${fmt(loadedGM.draft,4)} m</strong></div>
            <div><span>GM tverrskips med last</span><strong>${fmt(loadedGM.gmTransverse,4)} m</strong></div>
            <div><span>GM langskips med last</span><strong>${fmt(loadedGM.gmLongitudinal,4)} m</strong></div>
          </div>
          <small>Tallene under gjelder dypgangen uten last.</small>
        </section>`:""}
        <div class="hydro-grid hydro-particular-grid">
          <div><span class="muted">Oppdriftssenter x, y, z</span><strong>(${cb.map(v=>fmt(v,3)).join("; ")}) m</strong></div>
          <div><span class="muted">Vannlinjeareal</span><strong>${fmt(particulars.waterplaneArea,3)} m²</strong></div>
          <div><span class="muted">LCF</span><strong>${fmt(particulars.lcf,3)} m</strong></div>
          <div><span class="muted">TCF</span><strong>${fmt(particulars.tcf,3)} m</strong></div>
          <div><span class="muted">TPC</span><strong>${fmt(particulars.tonnesPerCm,3)} t/cm</strong></div>
          <div><span class="muted">Ixx</span><strong>${fmt(particulars.ixx,3)} m⁴</strong></div>
          <div><span class="muted">Iyy</span><strong>${fmt(particulars.iyy,3)} m⁴</strong></div>
          <div><span class="muted">Ixy</span><strong>${fmt(particulars.ixy,3)} m⁴</strong></div>
          <div><span class="muted">Hovedtreghetsmoment, størst / minst</span><strong>${fmt(particulars.principalMomentMajor,3)} / ${fmt(particulars.principalMomentMinor,3)} m⁴</strong></div>
          <div><span class="muted">Hovedakse</span><strong>${fmt(particulars.principalAxisDeg,2)}° fra +x</strong></div>
          <div><span class="muted">Hoved-BM, størst / minst</span><strong>${fmt(particulars.principalBmMajor,3)} / ${fmt(particulars.principalBmMinor,3)} m</strong></div>
          ${particulars.valid?`
            <div><span class="muted">BM tverrskips</span><strong>${fmt(particulars.bmTransverse,3)} m</strong></div>
            <div><span class="muted">BM langskips</span><strong>${fmt(particulars.bmLongitudinal,3)} m</strong></div>
            <div><span class="muted">KM tverrskips</span><strong>${fmt(particulars.kmTransverse-keelZ,3)} m</strong></div>
            <div><span class="muted">KM langskips</span><strong>${fmt(particulars.kmLongitudinal-keelZ,3)} m</strong></div>
            ${particulars.gmTransverse===null?"":`<div><span class="muted">GM tverrskips</span><strong>${fmt(particulars.gmTransverse,3)} m</strong></div>`}
            ${particulars.gmLongitudinal===null?"":`<div><span class="muted">GM langskips</span><strong>${fmt(particulars.gmLongitudinal,3)} m</strong></div>`}
          `:""}
        </div>
        <div class="hydro-curves-column">
          <p class="muted hydro-stability-note">LCF og TCF er tyngdepunktet i vannlinjearealet. TPC er tonn per centimeter dypgang. BM, KM og GM gjelder små vinkler. GZ finner en ny vannlinje for hver vinkel, med samme deplasement.</p>
          ${gzSummary.valid?`<div class="gz-metrics">
            <div><span>Største GZ</span><strong>${fmt(gzSummary.maxGz,3)} m</strong></div>
            <div><span>Vinkel ved største GZ</span><strong>${fmt(gzSummary.angleAtMaxGz,1)}°</strong></div>
            <div><span>Areal ved positiv krengning</span><strong>${fmt(gzSummary.areaPositiveMrad,3)} m·rad</strong></div>
            <div><span>GM fra første GZ-punkt</span><strong>${gzSummary.initialGmEstimate===null?"—":fmt(gzSummary.initialGmEstimate,3)+" m"}</strong></div>
          </div>`:""}
          ${gzSVG(gz)}
          ${hydrostaticCurvesHTML(fromKeel(curveRows),{hasKg})}
          ${hydrostaticTableHTML(fromKeel(curveRows),{hasKg})}
          <div class="hydro-export-row">
            <button class="btn" id="hydro-export-table" ${curveRows.length?"":"disabled"}>Last ned tabellen (CSV)</button>
            <button class="btn" id="hydro-export-gz" ${gz?.length?"":"disabled"}>Last ned GZ (CSV)</button>
          </div>
        </div>
      </div>
    `,
    particulars,
    curveRows,
    gzSummary,
    qualityAudit,
    gmCrossCheck,
    rollPeriod,
    rollPeriodError,
    draft:clamped,
    density,
    waterlinePercent:((clamped-minDraft)/span)*100
  };
}
