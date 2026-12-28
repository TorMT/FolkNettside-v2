import {norwegianMessage} from "../engineering/messages.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {normaliseWaveCase,waveObservationsCSV} from "./wave-core.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {parseMotionRAOCSV} from "./motion-rao.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {legacyAddedWaveResistance,legacyMorisonWaveForce} from "./wave-concept-estimates.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {appendWaveRecord,importWaveCSV,readWaveCollection,
  sampleWaveRecord,writeWaveCollection,importWaveCollectionJSON} from "./wave-collection.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";

export function waveTraceSVG(points){
  if(!Array.isArray(points)||!points.length)return "<span>Ingen målinger</span>";
  const end=points.length-1,subset=points.filter((_,i)=>i%Math.max(1,Math.ceil(points.length/700))===0||i===end);
  const minT=points[0].timeS,maxT=points[end].timeS,spanT=Math.max(1e-9,maxT-minT);
  let lower=Infinity,upper=-Infinity;
  for(const p of points){lower=Math.min(lower,p.elevationM);upper=Math.max(upper,p.elevationM)}
  const spanY=Math.max(1e-9,upper-lower),coords=subset.map(p=>
    (12+(p.timeS-minT)/spanT*316).toFixed(2)+","+
    (104-(p.elevationM-lower)/spanY*88).toFixed(2)).join(" ");
  return `<svg class="wave-trace" viewBox="0 0 340 118" role="img" aria-label="Vannhøyde over tid, ${points.length} punkter">
    <rect x="8" y="8" width="324" height="100" rx="5" fill="none" stroke="currentColor" opacity=".2"/>
    <polyline fill="none" stroke="#19b1d9" stroke-width="2" stroke-linejoin="round" points="${coords}"/>
    <text x="12" y="115" font-size="10" fill="currentColor">${minT.toFixed(1)} s</text>
    <text x="276" y="115" font-size="10" fill="currentColor">${maxT.toFixed(1)} s</text>
  </svg>`;
}
function downloadText(text,name,mime){
  const url=URL.createObjectURL(new Blob([text],{type:mime}));
  const anchor=document.createElement("a");anchor.href=url;anchor.download=name;
  anchor.click();setTimeout(()=>URL.revokeObjectURL(url),8000);
}
export function mountWaveControls(host,scene,{open=false}={}){
  let records=readWaveCollection(),disposed=false,animate=true,active=false,raoTable=null;
  const root=document.createElement("details");
  root.className="model-wave-controls";root.open=open;
  root.innerHTML=`<summary>Bølger <span>vises i 3D</span></summary>
    <div class="model-wave-fields">
      <label>Bølgehøyde H (m)<input data-wave-height type="number" min="0" max="100" step=".1" value="1"></label>
      <label>Periode T (s)<input data-wave-period type="number" min=".01" step=".1" value="6"></label>
      <label>Retning (°)<input data-wave-heading type="number" step="5" value="0"></label>
      <label>Vanndyp (m)<input data-wave-depth type="number" min=".01" step="1" placeholder="Dypt vann"></label>
      <label>Målepunkt X (m)<input data-wave-x type="number" step=".5" value="0"></label>
      <label>Målepunkt Y (m)<input data-wave-y type="number" step=".5" value="0"></label>
    </div>
    <div class="model-wave-actions wave-heading-presets" aria-label="Retninger">
      <button type="button" data-wave-heading-preset="180">Mot bølgene</button>
      <button type="button" data-wave-heading-preset="0">Med bølgene</button>
      <button type="button" data-wave-heading-preset="90">Bølger fra babord</button>
      <button type="button" data-wave-heading-preset="270">Bølger fra styrbord</button>
    </div>
    <div class="model-wave-actions">
      <button type="button" data-wave-show>Vis bølger</button>
      <button type="button" data-wave-play>Pause</button>
      <label class="wave-motion-select">Skipets bevegelse
        <select data-wave-motion aria-label="Skipets bevegelse">
          <option value="anchored" selected>Skipet står stille</option>
          <option value="follow">Følg bølgene opp og ned</option>
          <option value="follow-slope">Følg bølgeflaten</option>
          <option value="rao" disabled>Fra RAO-fil i 6 frihetsgrader</option>
        </select>
      </label>
      <button type="button" data-wave-capture>Lagre måleserien</button>
      <label class="wave-phase-scrub">Fase <input data-wave-phase type="range" min="0" max="360" step="5" value="0" aria-label="Fase i grader">
        <output data-wave-phase-value>0°</output>
      </label>
    </div>
    <div class="model-wave-rao" data-wave-rao-panel>
      <div class="model-wave-actions">
        <strong>RAO-fil fra et sjøgangsprogram</strong>
        <label class="model-wave-import">Åpne RAO (CSV)
          <input data-wave-rao-import type="file" accept=".csv,.txt" hidden>
        </label>
        <a data-wave-rao-example href="${new URL("../../examples/rao/synthetic_six_dof_rao.csv",import.meta.url).href}" download="synthetic_six_dof_rao.csv">Last ned eksempel</a>
        <button type="button" data-wave-rao-remove disabled>Fjern RAO</button>
      </div>
      <p data-wave-rao-status role="status">Ingen RAO er åpnet. Kolonner i filen:
        <code>heading_deg,omega_rad_s,dof,amplitude,phase_deg</code>.
        Én linje for hver av de seks bevegelsene ved hver retning og frekvens.
        Forskyvning i m/m og rotasjon i rad/m bølge <strong>amplitude</strong>.
        Positiv fase er foran bølgen, med exp(−iωt). Retningen er dit bølgen går.
        Referansepunktet må være midten av skipet.
      </p>
      <p class="model-wave-note">Bare retningene i filen kan brukes. Mellom frekvensene interpoleres det, men aldri utenfor dem. Filen blir i denne fanen. Eksempelfilen er laget for demonstrasjon og er ikke målte eller kontrollerte data.</p>
    </div>
    <p class="model-wave-status" role="status">Bølgene er bare til å se på. Hydrostatikken regnes i stille vann.</p>
    <p class="model-wave-note"><a data-wave-tool href="#/tools/waves">Regn mer på bølgen i Bølger og svingninger</a></p>
    <div class="model-wave-library">
      <div class="model-wave-library-head"><strong>Lagrede måleserier</strong>
        <label class="model-wave-import">Åpne CSV<input data-wave-import type="file" accept=".csv,.tsv,.txt" hidden></label>
        <label class="model-wave-import">Åpne JSON<input data-wave-json type="file" accept=".json" hidden></label>
        <button type="button" data-wave-export>Last ned JSON</button>
      </div>
      <div class="model-wave-entries"></div>
    </div>
    <details class="model-wave-estimates">
      <summary>Grovt anslag for bølgelaster</summary>
      <div class="model-wave-fields">
        <label>Lengde i vannlinjen (m)<input data-wave-lwl type="number" min="0.01" step=".1" placeholder="Må fylles inn"></label>
        <label>Bredde i vannlinjen (m)<input data-wave-bwl type="number" min="0.01" step=".1" placeholder="Må fylles inn"></label>
        <label>Fart (m/s)<input data-wave-speed type="number" min="0" step=".1" placeholder="Må fylles inn"></label>
        <label>Projisert areal (m²)<input data-wave-area type="number" min="0.01" step=".1" placeholder="Må fylles inn"></label>
        <label>Deplasert volum (m³)<input data-wave-volume type="number" min="0.01" step=".1" placeholder="Må fylles inn"></label>
      </div>
      <button type="button" data-wave-estimate>Regn ut anslaget</button>
      <pre data-wave-estimate-output role="status">Ikke regnet ut ennå.</pre>
    </details>
    <p class="model-wave-note">Retningen er dit bølgen går. 0° er medsjø, 180° motsjø, 90° fra babord og 270° fra styrbord, med baugen mot +X og babord mot +Y.</p>
    <p class="model-wave-note">Bevegelsen er om modellens geometriske midtpunkt. «Følg bølgene» og «Følg bølgeflaten» (høyst ±12°) er bare illustrasjoner, ikke en beregning av skipets respons. Med RAO-fil vises den lineære responsen i seks frihetsgrader slik filen oppgir den, uten ekstra skalering eller demping, så nøyaktigheten avhenger helt av filen. Hydrostatikken regnes fortsatt i stille vann.</p>
    <p class="model-wave-note">Kolonner i CSV: time_s,eta_m. Seriene blir i denne nettleseren til du laster dem ned eller sletter dem.</p>`;
  host.append(root);
  const $=query=>root.querySelector(query);
  const status=$(".model-wave-status");
  const val=key=>Number(root.querySelector("[data-wave-"+key+"]")?.value);
  const options=()=>{
    const depth=$("[data-wave-depth]").value.trim();
    return normaliseWaveCase({
      heightM:val("height"),periodS:val("period"),headingDeg:val("heading"),
      waterDepthM:depth?Number(depth):Infinity
    });
  };
  function persist(){try{writeWaveCollection(records)}catch(e){status.textContent=norwegianMessage(e)}}
  function renderRecords(){
    const listing=$(".model-wave-entries");listing.replaceChildren();
    if(!records.length){listing.textContent="Ingen måleserier ennå.";return}
    for(const entry of records.slice().reverse()){
      const article=document.createElement("article");
      article.className="model-wave-entry";
      const title=document.createElement("strong");title.textContent=entry.name;
      const note=document.createElement("span");
      note.textContent=(entry.source==="imported"?"Åpnet CSV":"Laget bølge")+
        " · "+entry.points.length+" målepunkter";
      article.append(title,note);
      const graph=document.createElement("div");graph.innerHTML=waveTraceSVG(entry.points);article.append(graph);
      const actions=document.createElement("div");actions.className="model-wave-actions";
      const csv=document.createElement("button");csv.textContent="CSV";csv.type="button";
      csv.addEventListener("click",()=>downloadText(waveObservationsCSV(entry.points),
        entry.id+".csv","text/csv;charset=utf-8"));
      const remove=document.createElement("button");remove.type="button";remove.textContent="Slett";
      remove.addEventListener("click",()=>{records=records.filter(x=>x.id!==entry.id);persist();renderRecords()});
      if(entry.source==="synthetic"&&entry.wave){
        const show=document.createElement("button");show.type="button";
        show.textContent="Vis bølgen i 3D";
        show.addEventListener("click",()=>{
          try{
            const wave=normaliseWaveCase({
              ...entry.wave,
              waterDepthM:entry.wave.waterDepthM==null?Infinity:entry.wave.waterDepthM
            });
            active=true;
            $("[data-wave-height]").value=String(wave.heightM);
            $("[data-wave-period]").value=String(wave.periodS);
            $("[data-wave-heading]").value=String(wave.headingDeg);
            $("[data-wave-depth]").value=Number.isFinite(wave.waterDepthM)?
              String(wave.waterDepthM):"";
            $("[data-wave-show]").textContent="Skjul bølgene";
            updateWave();
          }catch(error){status.textContent=norwegianMessage(error)}
        });
        actions.prepend(show);
      }
      actions.append(csv,remove);article.append(actions);listing.append(article);
    }
  }
  const phaseInput=$("[data-wave-phase]");
  const phaseValue=$("[data-wave-phase-value]");
  const phaseTime=wave=>wave.periodS*Number(phaseInput.value)/360;
  function updateWave(){
    try{
      const wave=options();
      $("[data-wave-tool]").href="#/tools/waves?tab=bolger&x="+wave.periodS+"&H="+wave.heightM+"&d="+(Number.isFinite(wave.waterDepthM)?wave.waterDepthM:"");
      const motionMode=$("[data-wave-motion]").value;
      const result=scene.actions.setWave({enabled:active,...wave,animate,motionMode,
        timeS:phaseTime(wave),raoTable});
      const motionLabel=motionMode==="anchored"?"skipet står stille":
        motionMode==="follow"?"skipet følger bølgene opp og ned":
        motionMode==="follow-slope"?"skipet følger bølgeflaten, høyst 12°":
        "bevegelse fra RAO ("+result?.raoSource+")";
      status.textContent=active?`Airy-bølge: λ=${wave.wavelengthM.toFixed(2)} m, c=${wave.phaseSpeedMs.toFixed(2)} m/s · ${motionLabel}.`:
        "Bølgene er skjult. Hydrostatikken er den samme.";
    }catch(error){
      active=false;scene.actions.setWave({enabled:false});
      $("[data-wave-show]").textContent="Vis bølger";
      status.textContent="Ingen bølgebevegelse: "+norwegianMessage(error);
    }
  }
  const raoStatus=$("[data-wave-rao-status]");
  const raoModeOption=$('[data-wave-motion] option[value="rao"]');
  const raoRemove=$("[data-wave-rao-remove]");
  $("[data-wave-rao-import]").addEventListener("change",async event=>{
    const file=event.target.files?.[0];
    if(!file)return;
    try{
      if(file.size>1600000)throw Error("RAO-filen er større enn 1,6 MB");
      const parsed=parseMotionRAOCSV(await file.text(),{name:file.name});
      if(disposed)return;
      raoTable=parsed;raoModeOption.disabled=false;raoRemove.disabled=false;
      // Keep the user's selected wave period and heading when the imported
      // RAO covers them. Sort order of the RAO table must not silently change
      // the current sea from T=6 s to T=10 s.
      const requestedHeading=((val("heading")%360)+360)%360;
      const heading=parsed.headings.includes(requestedHeading)?
        requestedHeading:parsed.headings[0];
      const frequencies=parsed.rows.filter(r=>r.headingDeg===heading)
        .map(r=>r.omegaRadS);
      const requestedOmega=2*Math.PI/val("period");
      const nearestOmega=Math.min(Math.max(requestedOmega,
        Math.min(...frequencies)),Math.max(...frequencies));
      $("[data-wave-heading]").value=String(heading);
      $("[data-wave-period]").value=String(2*Math.PI/nearestOmega);
      $("[data-wave-motion]").value="rao";
      raoStatus.textContent="Åpnet "+file.name+" · "+parsed.rows.length+
        " målinger i seks frihetsgrader, retninger "+
        parsed.headings.join(", ")+"°. Verdier utenfor filen brukes ikke.";
      active=true;$("[data-wave-show]").textContent="Skjul bølgene";
      updateWave();
    }catch(error){
      if(!disposed)raoStatus.textContent="Kunne ikke åpne RAO-filen: "+norwegianMessage(error);
    }
    event.target.value="";
  });
  raoRemove.addEventListener("click",()=>{
    raoTable=null;raoModeOption.disabled=true;raoRemove.disabled=true;
    if($("[data-wave-motion]").value==="rao"){
      $("[data-wave-motion]").value="anchored";active=false;
      $("[data-wave-show]").textContent="Vis bølger";
      updateWave();
    }
    raoStatus.textContent="RAO er fjernet. Åpne en fil eller bruk eksempelet.";
  });
  $("[data-wave-show]").addEventListener("click",event=>{
    active=!active;event.currentTarget.textContent=active?"Skjul bølgene":"Vis bølger";updateWave();
  });
  // Selecting a motion or sea direction should be immediately visible even
  // when the water surface was previously hidden.
  const showWave=()=>{
    if(!active){
      active=true;
      $("[data-wave-show]").textContent="Skjul bølgene";
    }
    updateWave();
  };
  $("[data-wave-motion]").addEventListener("change",showWave);
  for(const preset of root.querySelectorAll("[data-wave-heading-preset]")){
    preset.addEventListener("click",()=>{
      $("[data-wave-heading]").value=preset.dataset.waveHeadingPreset;
      showWave();
    });
  }
  $("[data-wave-play]").addEventListener("click",event=>{
    if(animate&&active){
      const state=scene.actions.getWaveMotionPose?.();
      const T=options().periodS;
      if(state&&Number.isFinite(state.timeS))
        phaseInput.value=String(Math.round((state.timeS%T)/T*360));
    }
    animate=!animate;event.currentTarget.textContent=animate?"Pause":"Spill av";
    phaseValue.textContent=phaseInput.value+"°";
    updateWave();
  });
  phaseInput.addEventListener("input",()=>{
    if(animate){
      animate=false;
      $("[data-wave-play]").textContent="Spill av";
    }
    phaseValue.textContent=phaseInput.value+"°";
    showWave();
  });
  $("[data-wave-capture]").addEventListener("click",()=>{
    try{
      const record=sampleWaveRecord(options(),{x:val("x"),y:val("y")});
      records=appendWaveRecord(records,record);persist();renderRecords();
      status.textContent="Lagret måleserien ("+record.points.length+" punkter). Den er laget her, ikke målt til sjøs.";
    }catch(error){status.textContent=norwegianMessage(error)}
  });
  $("[data-wave-import]").addEventListener("change",async event=>{
    const file=event.target.files?.[0];if(!file)return;
    try{
      if(file.size>3000000)throw new Error("CSV-filen må være mindre enn 3 MB");
      const record=importWaveCSV(await file.text(),{filename:file.name});
      if(disposed)return;
      records=appendWaveRecord(records,record);persist();renderRecords();
      status.textContent="Åpnet "+record.points.length+" målinger fra "+file.name;
    }catch(error){status.textContent=norwegianMessage(error)}
    event.target.value="";
  });
  $("[data-wave-estimate]").addEventListener("click",()=>{
    const output=$("[data-wave-estimate-output]");
    try{
      const wave=options();
      const added=legacyAddedWaveResistance({
        lwlM:$("[data-wave-lwl]").value,bwlM:$("[data-wave-bwl]").value,
        shipSpeedMs:$("[data-wave-speed]").value,
        waveHeightM:wave.heightM,waveHeadingDeg:wave.headingDeg
      });
      const morison=legacyMorisonWaveForce({
        waveHeightM:wave.heightM,wavePeriodS:wave.periodS,headingDeg:wave.headingDeg,
        projectedAreaM2:$("[data-wave-area]").value,volumeM3:$("[data-wave-volume]").value
      });
      output.textContent="Tillegg i motstand: "+added.addedResistanceN.toFixed(1)+
        " N\nStørste Morison-kraft: "+morison.forcePeakN.toFixed(1)+
        " N\nEt grovt anslag, uten skipsbevegelser og diffraksjon.";
    }catch(error){output.textContent="Ingen resultat: "+norwegianMessage(error)}
  });
  $("[data-wave-json]").addEventListener("change",async event=>{
    const file=event.target.files?.[0];if(!file)return;
    try{
      if(file.size>2500000)throw new Error("JSON-filen er større enn 2,5 MB");
      const incoming=importWaveCollectionJSON(await file.text());
      if(disposed)return;
      for(const entry of incoming)records=appendWaveRecord(records,entry);
      persist();renderRecords();
      status.textContent="Hentet "+incoming.length+(incoming.length===1?" måleserie":" måleserier");
    }catch(error){status.textContent=norwegianMessage(error)}
    event.target.value="";
  });
  $("[data-wave-export]").addEventListener("click",()=>downloadText(
    JSON.stringify({schemaVersion:1,kind:"wave-collection",records},null,2),
    "folknet-wave-collection.json","application/json"));
  for(const input of root.querySelectorAll("input[type=number]"))
    input.addEventListener("change",()=>{
      if(active){updateWave();return}
      if(!input.closest(".model-wave-fields")||input.closest(".model-wave-estimates"))return;
      try{options();showWave()}catch(error){status.textContent="Ingen bølgebevegelse: "+norwegianMessage(error)}
    });
  renderRecords();
  return {dispose(){disposed=true;root.remove();scene.actions.setWave({enabled:false})}};
}
