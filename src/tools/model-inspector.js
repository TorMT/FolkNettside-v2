import {pageHead} from "../shell/page-parts.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {norwegianMessage} from "../engineering/messages.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {mountModelScene} from "../model/model-scene.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {mountWaveControls} from "../model/model-wave-controls.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {validateHydroModel} from "../model/hull-surface-validator.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {hydroPreflightHTML} from "../engineering/hydro-panel.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {modelHydroSummaryAtAttitude,parseModelBuffer} from "./model-inspector-core.js?v=71310071537ab16ed64798d79eac7598647afd19";

function fmt(value,digits=4){
  const n=Number(value);
  return Number.isFinite(n)?n.toFixed(digits):"—";
}

function resultCard(label,value,unit=""){
  return '<div class="tool-result-card"><span>'+label+'</span><strong>'+value+'</strong><small>'+unit+'</small></div>';
}

export function modelInspectorHTML(){
  const group=(title,body,open="")=>'<details class="crystal-subpanel mi-group"'+open+'><summary>'+title+'</summary>'+body+'</details>';
  const check=(id,text,checked="")=>'<label class="mi-check"><input id="'+id+'" type="checkbox"'+checked+'> '+text+'</label>';
  const field=(text,control)=>'<label class="field"><span>'+text+'</span>'+control+'</label>';
  const button=(attributes,text)=>'<button class="btn" type="button" '+attributes+'>'+text+'</button>';
  return '<main class="section tool-page model-inspector-page" id="main" tabindex="-1">'+
    pageHead({crumb:{route:"/tools",label:"Verktøy"},title:"Modellinspektør",lead:"Se, rett opp og mål STL- og 3MF-modeller, og sjekk vannlinjen. Filen blir i nettleseren."})+
    '<div class="mi-open">'+
      '<input id="model-inspector-file" aria-label="Velg en STL- eller 3MF-fil" type="file" accept=".stl,.3mf" hidden>'+
      '<button class="btn primary" id="model-load-file">Åpne STL eller 3MF</button><button class="btn" id="model-load-example">Vis et eksempel</button>'+
      '<div id="model-inspector-status" class="coolprop-engine-status" role="status" aria-live="polite">Ingen modell er åpnet</div>'+
    '</div>'+
    '<section class="model-inspector-layout">'+
      '<section class="model-inspector-main"><div id="model-inspector-stage" class="model-inspector-stage" aria-label="3D-visning av modellen med liste over deler"></div>'+
        '<p id="model-inspector-keyboard-help" class="model-inspector-keyboard-help">Klikk i modellen: F tilpasser, I gir isometrisk visning, piltastene flytter, Shift + piltaster roterer og +/− zoomer.</p>'+
        '<section id="model-inspector-results" class="model-inspector-results" aria-label="Hydrostatiske resultater" tabindex="-1"></section></section>'+
      '<aside class="tool-inputs model-inspector-controls" aria-label="Verktøy for modellen">'+
        group("Visning",'<div class="crystal-toggle-grid">'+button('data-model-action="fit"',"Tilpass")+button('data-model-action="reset"',"Nullstill zoom")+button('data-model-action="zoomIn"',"Zoom inn")+button('data-model-action="zoomOut"',"Zoom ut")+'</div>'+
          field("Retning",'<select id="model-view"><option value="iso">Isometrisk</option><option value="front">Forfra</option><option value="rear">Bakfra</option><option value="port">Babord</option><option value="starboard">Styrbord</option><option value="top">Ovenfra</option></select>'),' open')+
        group("Vannlinje og hydrostatikk",field("Vannlinje Z (m)",'<input id="model-waterline" type="number" step="0.05" value="0">')+check("model-waterline-visible","Vis vannlinjen"," checked")+'<button class="btn primary" id="model-hydro-run">Kontroller skroget og regn ut</button>',' open')+
        group("Mål og snitt",'<div class="crystal-toggle-grid">'+button('id="model-measure" aria-pressed="false"',"Mål")+button('id="model-measure-undo"',"Angre")+button('id="model-measure-clear"',"Fjern mål")+'</div>'+
          field("Fest til",'<select id="model-snap-mode"><option value="none">Ingenting</option><option value="vertex">Hjørner</option><option value="edge">Kanter</option><option value="both">Hjørner og kanter</option></select>')+
          field("Festeavstand (m)",'<input id="model-snap-tolerance" type="number" min="0" step="0.001" value="0.01">')+
          '<div id="model-measure-list" class="muted">Ingen mål ennå. Trykk Mål og velg to punkter.</div>'+
          check("model-clip-enabled","Skjær modellen")+field("Snittakse",'<select id="model-clip-axis"><option value="x">X</option><option value="y">Y</option><option value="z">Z</option></select>')+
          field("Snittets plassering (m)",'<input id="model-clip-offset" type="number" step="0.05" value="0">')+check("model-clip-invert","Vis den andre siden"))+
        group("Retning på modellen",'<div class="crystal-toggle-grid">'+button('data-model-action="autoAlign"',"Rett opp båten")+button('data-model-action="alignReset"',"Filens retning")+button('data-model-swap="yz"',"Bytt Y og Z")+button('data-model-swap="xz"',"Bytt X og Z")+button('data-model-swap="xy"',"Bytt X og Y")+'</div>')+
        group("Krengning og trim",'<div class="crystal-coordinate-grid"><label><span>Krengning X°</span><input id="model-rot-x" type="number" step="1" value="0"></label><label><span>Trim Y°</span><input id="model-rot-y" type="number" step="1" value="0"></label><label><span>Gir Z°</span><input id="model-rot-z" type="number" step="1" value="0"></label></div>'+button('id="model-rotation-reset"',"Nullstill")+'<p class="muted hydro-note">Hydrostatikken bruker de samme vinklene som 3D-visningen.</p>')+
        group("Utseende",field("Gjennomsiktighet",'<input id="model-opacity" type="range" min="0.1" max="1" step="0.05" value="1">')+field("Modellfarge",'<input id="model-color" type="color" value="#8aa7b5">')+field("Bakgrunn",'<input id="model-background" type="color" value="#07090c">')+check("model-wireframe","Trådmodell"))+
        '<div id="model-inspector-wave-host"></div>'+
        '<div class="crystal-toggle-grid mi-foot">'+button('id="model-png"',"Lagre bilde")+button('id="model-help"',"Hjelp")+'</div>'+
      '</aside>'+
    '</section>'+
    '<dialog id="model-help-dialog" class="chem-tips"><form method="dialog"><h3>Modellinspektør</h3><p><b>Rett opp båten</b> legger den lengste utstrekningen langs X, den nest lengste langs Y og den korteste langs Z. Bytte av akser og rotasjon endrer bare visningen. <b>Mål</b> bruker to trykk på overflaten. Hydrostatikken regnes på den opprinnelige geometrien og den valgte horisontale vannlinjen.</p><p>For full stabilitetsberegning, bruk <a href="#/engineering/hydro">Hydrostatikk</a>.</p><button class="btn primary">Lukk</button></form></dialog>'+
  '</main>';
}

export async function bindModelInspector(root){
  const stage=root.querySelector("#model-inspector-stage");
  const status=root.querySelector("#model-inspector-status");
  const results=root.querySelector("#model-inspector-results");
  const fileInput=root.querySelector("#model-inspector-file");
  const measureList=root.querySelector("#model-measure-list");
  let documentModel=null;
  let sceneHandle=null;
  let waveControls=null;
  let measureEnabled=false;
  let disposed=false;

  function setStatus(value){if(status)status.textContent=value}
  function renderMeasurements(items){
    if(!measureList)return;
    measureList.replaceChildren();
    if(!items.length){measureList.textContent="Ingen mål ennå. Trykk Mål og velg to punkter.";return}
    items.forEach((item,index)=>{
      const row=document.createElement("div");
      row.textContent="#"+(index+1)+" · "+fmt(item.distance,4)+" m";
      measureList.append(row);
    });
  }
  function renderHydro(){
    if(!documentModel)return;
    const waterline=Number(root.querySelector("#model-waterline")?.value)||0;
    const gate=validateHydroModel(documentModel);
    if(!gate.passed){
      results.innerHTML=hydroPreflightHTML(gate);
      setStatus(documentModel.name+" · geometrien har feil, ingen hydrostatikk");
      return;
    }
    try{
      const summary=modelHydroSummaryAtAttitude(documentModel,waterline,1025,{
        heel:Number(root.querySelector("#model-rot-x")?.value)||0,
        trim:Number(root.querySelector("#model-rot-y")?.value)||0,
        yaw:Number(root.querySelector("#model-rot-z")?.value)||0
      });
      const cb=summary.centerOfBuoyancy;
      const cg=summary.solidCentroid;
      results.innerHTML=hydroPreflightHTML(summary.geometryValidation)+'<div class="tool-result-grid">'+
        resultCard("Geometri",summary.diagnostics.watertight?"Vanntett":"Må sjekkes",summary.diagnostics.triangles+" trekanter")+
        resultCard("Totalt volum",fmt(summary.solidVolume,4),"m³")+
        resultCard("Geometrisk tyngdepunkt",cg.map(v=>fmt(v,3)).join(", "),"x, y, z m")+
        resultCard("Neddykket volum",fmt(summary.volume,4),"m³")+
        resultCard("Deplasement",fmt(summary.displacementKg/1000,3),"tonn ved 1025 kg/m³")+
        resultCard("Oppdriftssenter",cb.map(v=>fmt(v,3)).join(", "),"x, y, z m")+
        resultCard("Vannlinjeareal",fmt(summary.waterplane.area,4),"m²")+
        resultCard("Størrelse",summary.diagnostics.bounds.size.map(v=>fmt(v,3)).join(" × "),"m")+
        '</div>';
      setStatus(documentModel.name+" · "+documentModel.format);
    }catch(error){
      results.replaceChildren();
      const warning=document.createElement("div");warning.className="geometry-warning";
      const heading=document.createElement("strong");heading.textContent="Kunne ikke regne ut hydrostatikken";
      const message=document.createElement("span");message.textContent=norwegianMessage(error);
      warning.append(heading,message);results.append(warning);
    }
  }

  async function mount(model){
    waveControls?.dispose?.();waveControls=null;
    sceneHandle?.cleanup?.();
    sceneHandle=null;
    documentModel=model;
    sceneHandle=await mountModelScene(stage,model,{showSidebar:true,onMeasurements:renderMeasurements});
    stage.querySelector(".three-canvas")?.setAttribute("aria-describedby","model-inspector-keyboard-help");
    if(disposed){sceneHandle.cleanup();return}
    const bounds=sceneHandle.actions.getBounds();
    const wl=root.querySelector("#model-waterline");
    if(wl)wl.value=String(bounds.min[2]+bounds.size[2]*.5);
    sceneHandle.actions.setWaterline({visible:true,z:Number(wl?.value)||0});
    waveControls=mountWaveControls(root.querySelector("#model-inspector-wave-host"),sceneHandle);
    renderHydro();
  }

  async function loadExample(){
    setStatus("Laster eksempelet …");
    const response=await fetch("./examples/models/wedge.stl");
    if(!response.ok)throw new Error("Kunne ikke laste eksempelet");
    await mount(await parseModelBuffer(await response.arrayBuffer(),"wedge.stl"));
  }

  root.querySelector("#model-load-file")?.addEventListener("click",()=>fileInput.click());
  root.querySelector("#model-load-example")?.addEventListener("click",()=>loadExample().catch(error=>setStatus(norwegianMessage(error))));
  fileInput.addEventListener("change",async()=>{
    const file=fileInput.files?.[0];
    if(!file)return;
    try{setStatus("Leser "+file.name+" …");await mount(await parseModelBuffer(await file.arrayBuffer(),file.name))}catch(error){setStatus(norwegianMessage(error))}
    fileInput.value="";
  });

  root.querySelectorAll("[data-model-action]").forEach(button=>button.addEventListener("click",()=>{
    const actions=sceneHandle?.actions;if(!actions)return;
    const name=button.dataset.modelAction;
    if(name==="fit")actions.fit();else if(name==="reset")actions.resetZoom();else if(name==="zoomIn")actions.zoomIn();else if(name==="zoomOut")actions.zoomOut();else if(name==="autoAlign")actions.autoAlign();else if(name==="alignReset")actions.resetAlignment();
  }));
  root.querySelectorAll("[data-model-swap]").forEach(button=>button.addEventListener("click",()=>sceneHandle?.actions.swapAxes(button.dataset.modelSwap)));
  root.querySelector("#model-view")?.addEventListener("change",event=>sceneHandle?.actions.setView(event.target.value));

  const applyRotation=()=>{
    sceneHandle?.actions.setRotation({
      x:Number(root.querySelector("#model-rot-x")?.value)||0,
      y:Number(root.querySelector("#model-rot-y")?.value)||0,
      z:Number(root.querySelector("#model-rot-z")?.value)||0
    });
    renderHydro();
  };
  for(const id of ["#model-rot-x","#model-rot-y","#model-rot-z"])root.querySelector(id)?.addEventListener("change",applyRotation);
  root.querySelector("#model-rotation-reset")?.addEventListener("click",()=>{
    for(const id of ["#model-rot-x","#model-rot-y","#model-rot-z"]){const input=root.querySelector(id);if(input)input.value="0"}
    sceneHandle?.actions.resetAttitude();
    renderHydro();
  });

  const applyAppearance=()=>sceneHandle?.actions.setAppearance({
    wireframe:root.querySelector("#model-wireframe")?.checked||false,
    opacity:Number(root.querySelector("#model-opacity")?.value)||1,
    modelColor:root.querySelector("#model-color")?.value||"#8aa7b5",
    background:root.querySelector("#model-background")?.value||"#07090c"
  });
  for(const id of ["#model-wireframe","#model-opacity","#model-color","#model-background"])root.querySelector(id)?.addEventListener("input",applyAppearance);

  root.querySelector("#model-measure")?.addEventListener("click",event=>{
    measureEnabled=!measureEnabled;
    sceneHandle?.actions.setMeasurement(measureEnabled);
    event.currentTarget.classList.toggle("primary",measureEnabled);
    event.currentTarget.setAttribute("aria-pressed",String(measureEnabled));
  });
  root.querySelector("#model-measure-undo")?.addEventListener("click",()=>sceneHandle?.actions.undoMeasurement());
  root.querySelector("#model-measure-clear")?.addEventListener("click",()=>sceneHandle?.actions.clearMeasurements());
  const updateSnap=()=>sceneHandle?.actions.setMeasurementSnap({
    mode:root.querySelector("#model-snap-mode")?.value||"none",
    tolerance:Number(root.querySelector("#model-snap-tolerance")?.value)||0
  });
  root.querySelector("#model-snap-mode")?.addEventListener("change",updateSnap);
  root.querySelector("#model-snap-tolerance")?.addEventListener("change",updateSnap);

  const updateClip=()=>sceneHandle?.actions.setClipping({
    enabled:root.querySelector("#model-clip-enabled")?.checked||false,
    axis:root.querySelector("#model-clip-axis")?.value||"x",
    offset:Number(root.querySelector("#model-clip-offset")?.value)||0,
    invert:root.querySelector("#model-clip-invert")?.checked||false
  });
  for(const id of ["#model-clip-enabled","#model-clip-axis","#model-clip-offset","#model-clip-invert"]){
    root.querySelector(id)?.addEventListener("change",updateClip);
  }

  const updateWaterline=()=>sceneHandle?.actions.setWaterline({visible:root.querySelector("#model-waterline-visible")?.checked!==false,z:Number(root.querySelector("#model-waterline")?.value)||0});
  root.querySelector("#model-waterline")?.addEventListener("change",updateWaterline);
  root.querySelector("#model-waterline-visible")?.addEventListener("change",updateWaterline);
  root.querySelector("#model-hydro-run")?.addEventListener("click",()=>{updateWaterline();renderHydro()});
  root.querySelector("#model-png")?.addEventListener("click",()=>sceneHandle?.actions.screenshot("model-inspector.png"));
  root.querySelector("#model-help")?.addEventListener("click",()=>root.querySelector("#model-help-dialog")?.showModal?.());

  loadExample().catch(error=>setStatus(norwegianMessage(error)));

  return {cleanup(){disposed=true;waveControls?.dispose?.();sceneHandle?.cleanup?.();sceneHandle=null}};
}