import {norwegianMessage} from "../engineering/messages.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {mountModelScene} from "../model/model-scene.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {mountWaveControls} from "../model/model-wave-controls.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {mountAssemblyInspector} from "./assembly-inspector.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {connectSpaceMouse} from "../model/spacemouse-webhid.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {spaceMouseMovement} from "../model/spacemouse-motion.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {readSpaceMouseSettings,writeSpaceMouseSettings} from "../model/spacemouse-settings.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

export async function renderModelWorkbench(container,model,{showSidebar=false,mobileCompact=false}={}){
  container.innerHTML=`<div class="model-viewer-workbench ${mobileCompact?"model-viewer-mobile-compact":""}">
    <div class="model-viewer-stage" data-model-stage></div>
    ${mobileCompact?'<button class="btn model-viewer-mobile-toggle" type="button" data-model-mobile-toggle aria-expanded="false" aria-controls="cad-mobile-inspector">Vis verktøy og deler <span aria-hidden="true">▾</span></button>':""}
    <aside class="model-viewer-inspector" ${mobileCompact?'id="cad-mobile-inspector"':""}>
      <details class="model-viewer-section model-viewer-group" open>
        <summary>Visning</summary>
        <div class="model-viewer-actions">
          <button type="button" data-model-fit>Tilpass</button>
          <button type="button" data-model-iso>Iso</button>
          <button type="button" data-model-top>Topp</button>
          <button type="button" data-model-side="front">Forfra</button>
          <button type="button" data-model-side="rear">Bakfra</button>
          <button type="button" data-model-side="port">Babord</button>
          <button type="button" data-model-side="starboard">Styrbord</button>
          <button type="button" data-model-png>Lagre bilde</button>
        </div>
        <label class="model-viewer-label">Kamera
          <select data-model-view>
            <option value="iso">Isometrisk</option><option value="front">Forfra</option>
            <option value="rear">Bakfra</option><option value="port">Babord</option>
            <option value="starboard">Styrbord</option><option value="top">Ovenfra</option>
          </select>
        </label>
        <div class="model-viewer-actions">
          <button type="button" data-model-auto>Rett opp modellen</button>
          <button type="button" data-model-align-reset>Tilbake til filens retning</button>
        </div>
        <details class="model-viewer-help"><summary>Mus og tastatur</summary>
          <p class="model-cad-shortcuts">Venstre museknapp roterer, midtknappen flytter, Shift + midtknappen roterer og rullehjulet zoomer.
          Med 3D-visningen i fokus: F tilpass · I isometrisk · T ovenfra · 1–5 standardvisninger · piltaster flytter · Shift + piltaster roterer · +/− zoom · X trekk fra hverandre · Esc nullstill.</p></details>
      </details>
      <details class="model-viewer-section model-viewer-group">
        <summary>Utseende</summary>
        <label class="model-viewer-label">Flater
          <select data-model-appearance>
            <option value="solid">Heldekkende</option>
            <option value="wireframe">Trådmodell</option>
          </select>
        </label>
        <label class="model-viewer-label">Gjennomsiktighet
          <input data-model-opacity type="range" min=".1" max="1" step=".05" value="1">
        </label>
        <label class="model-viewer-label">Skyggelegging
          <select data-model-shading><option value="smooth">Jevn</option><option value="flat">Fasettert</option></select>
        </label>
        <div class="model-viewer-checkbox"><label><input data-model-axes type="checkbox"> Akser</label>
          <label><input data-model-bbox type="checkbox"> Omrissboks</label>
          <label><input data-model-edges type="checkbox"> Kanter</label></div>
        <label class="model-viewer-label">Trekk delene fra hverandre (bare visning)
          <input data-model-explode type="range" min="0" max="2" step=".05" value="0">
        </label>
      </details>
      <details class="model-viewer-section model-viewer-group">
        <summary>Mål og snitt</summary>
        <div class="model-viewer-actions">
          <button type="button" data-model-measure>Måling: av</button>
          <button type="button" data-model-undo>Angre mål</button>
          <button type="button" data-model-clear>Fjern mål</button>
        </div>
        <label class="model-viewer-label">Fest til
          <select data-model-snap><option value="none">Ingenting</option>
            <option value="vertex">Hjørner</option><option value="edge">Kanter</option><option value="both">Hjørner og kanter</option>
          </select>
        </label>
        <label class="model-viewer-label">Festeavstand (m)
          <input data-model-snap-tol type="number" min="0" step=".001" value=".01">
        </label>
        <div class="model-viewer-measurements" aria-live="polite">Trykk på to punkter på modellen for å måle.</div>
        <label class="model-viewer-checkbox"><input data-model-clip type="checkbox"> Skjær modellen</label>
        <label class="model-viewer-label">Snittakse
          <select data-model-clip-axis><option value="x">X</option><option value="y">Y</option><option value="z">Z</option></select>
        </label>
        <label class="model-viewer-label">Snittets plassering (m)<input data-model-clip-offset type="number" step=".1" value="0"></label>
      </details>
      <details class="model-viewer-section model-viewer-group">
        <summary>Krengning og trim</summary>
        <div class="model-wave-fields">
          <label>Krengning X (°)<input data-model-roll type="number" step="1" value="0"></label>
          <label>Trim Y (°)<input data-model-trim type="number" step="1" value="0"></label>
          <label>Gir Z (°)<input data-model-yaw type="number" step="1" value="0"></label>
        </div>
        <div class="model-viewer-actions" data-model-attitude-actions>
          <button type="button" data-model-tilt="roll:-5">Krengning −5°</button>
          <button type="button" data-model-tilt="roll:5">Krengning +5°</button>
          <button type="button" data-model-tilt="trim:-5">Trim −5°</button>
          <button type="button" data-model-tilt="trim:5">Trim +5°</button>
        </div>
        <div class="model-viewer-actions"><button type="button" data-model-reset-rotation>Nullstill</button></div>
      </details>
      <details class="model-viewer-section model-viewer-group">
        <summary>Vannlinje</summary>
        <label class="model-viewer-label">Høyde Z (m), stille vann
          <input data-model-water-z type="number" step=".1" value="0">
        </label>
        <label class="model-viewer-checkbox">
          <input data-model-water-show type="checkbox" checked> Vis vannflaten og snittet gjennom skroget
        </label>
        <p data-model-water-report role="status">Regner ut snittet …</p>
      </details>
      <details class="model-viewer-section model-viewer-group">
        <summary>Romlig mus (SpaceMouse)</summary>
        <div class="model-viewer-actions">
          <button type="button" data-model-spacemouse>Koble til</button>
          <button type="button" data-model-spacemouse-stop disabled>Koble fra</button>
        </div>
        <p class="muted" data-model-spacemouse-status role="status">SpaceMouse er valgfritt. Virker i Chrome og Edge på PC over HTTPS, og du må gi tillatelse.</p>
        <div class="model-spacemouse-settings"><label>Følsomhet <input type="range" data-model-spacemouse-gain min=".2" max="2" step=".1" value=".6"></label><output data-model-spacemouse-gain-value>0.6×</output><label><input type="checkbox" data-model-spacemouse-invert> Snu zoom</label><a href="#/settings/engineering" data-spacemouse-settings-link>Alle innstillinger for romlig mus</a></div>
      </details>
      <div data-model-assembly></div>
      <div data-model-waves></div>
    </aside>
  </div>`;
  const mobileToggle=container.querySelector("[data-model-mobile-toggle]");
  const mobileInspector=container.querySelector(".model-viewer-inspector");
  const mobileLayout=window.matchMedia("(max-width: 900px)");
  const shell=container.querySelector(".model-viewer-workbench");
  let mobileOpen=false;
  // Closed panels must not remain in the tab order or accessibility tree.
  const syncMobileInspector=()=>{
    if(!mobileToggle||!mobileInspector)return;
    const visible=!mobileLayout.matches||mobileOpen;
    const expanded=mobileLayout.matches&&mobileOpen;
    mobileInspector.inert=!visible;
    if(visible)mobileInspector.removeAttribute("aria-hidden");
    else mobileInspector.setAttribute("aria-hidden","true");
    mobileToggle.setAttribute("aria-expanded",String(expanded));
    shell?.classList.toggle("model-viewer-mobile-open",expanded);
    mobileToggle.innerHTML=expanded
      ?'Skjul verktøy <span aria-hidden="true">▴</span>'
      :'Vis verktøy og deler <span aria-hidden="true">▾</span>';
  };
  const toggleMobileInspector=()=>{
    if(!mobileLayout.matches)return;
    mobileOpen=!mobileOpen;
    if(!mobileOpen&&mobileInspector?.contains(document.activeElement)){
      mobileToggle.focus({preventScroll:true});
    }
    syncMobileInspector();
    if(mobileOpen){
      mobileInspector?.querySelector("button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href]")
        ?.focus({preventScroll:true});
    }
  };
  const escapeMobileInspector=event=>{
    if(event.key!=="Escape"||!mobileLayout.matches||!mobileOpen||
      !mobileInspector?.contains(event.target))return;
    event.preventDefault();
    mobileOpen=false;
    mobileToggle.focus({preventScroll:true});
    syncMobileInspector();
  };
  const resetOnWidthChange=()=>{
    // Re-entering mobile should not unexpectedly expose a previously open panel.
    mobileOpen=false;
    if(mobileInspector?.contains(document.activeElement)&&mobileLayout.matches)
      mobileToggle?.focus({preventScroll:true});
    syncMobileInspector();
  };
  mobileToggle?.addEventListener("click",toggleMobileInspector);
  mobileInspector?.addEventListener("keydown",escapeMobileInspector);
  mobileLayout.addEventListener("change",resetOnWidthChange);
  if(mobileToggle)syncMobileInspector();
  const stage=container.querySelector("[data-model-stage]");
  const report=container.querySelector("[data-model-water-report]");
  const measurementList=container.querySelector(".model-viewer-measurements");
  const scene=await mountModelScene(stage,model,{showSidebar,onMeasurements:measurements=>{
    measurementList.textContent=measurements.length?
      measurements.map((item,i)=>`#${i+1}: ${item.distance.toFixed(4)} m`).join(" · "):
      "Trykk på to punkter på modellen for å måle.";
  }});
  const $=selector=>container.querySelector(selector);
  const bounds=scene.actions.getBounds();
  const waterInput=$("[data-model-water-z]");
  waterInput.value=String(bounds.min[2]+bounds.size[2]/2);
  function updateWaterline(){
    try{
      const result=scene.actions.setWaterline({
        visible:$("[data-model-water-show]").checked,z:Number(waterInput.value)
      });
      const count=result.loops?.length;
      report.textContent=model.visualPreviewOnly?
        "GLB- og OBJ-filer er bare for visning: vannflaten vises, men ingen snittkurve.":
        result.status==="ok"?
        `${count} ${count===1?"lukket snittkurve":"lukkede snittkurver"} i vannlinjen`:
        result.reason||"Vannlinjen er skjult.";
    }catch(error){report.textContent=norwegianMessage(error)}
  }
  waterInput.addEventListener("change",updateWaterline);
  $("[data-model-water-show]").addEventListener("change",updateWaterline);
  for(const [selector,action] of [
    ["[data-model-fit]","fit"],["[data-model-iso]","resetZoom"],
    ["[data-model-top]","top"],["[data-model-auto]","autoAlign"],
    ["[data-model-align-reset]","resetAlignment"],["[data-model-png]","screenshot"],
    ["[data-model-undo]","undoMeasurement"],["[data-model-clear]","clearMeasurements"]
  ]){
    $(selector).addEventListener("click",()=>{
      if(action==="top")scene.actions.setView("top");
      else if(action==="screenshot")scene.actions.screenshot("model-view.png");
      else scene.actions[action]?.();
      if(action==="autoAlign"||action==="resetAlignment")updateWaterline();
    });
  }
  for(const side of container.querySelectorAll("[data-model-side]")){
    side.addEventListener("click",()=>{
      scene.actions.setView(side.dataset.modelSide);
      $("[data-model-view]").value=side.dataset.modelSide;
    });
  }
  const appearance=()=>{
    scene.actions.setAppearance({wireframe:$("[data-model-appearance]").value==="wireframe",
      opacity:Number($("[data-model-opacity]").value)});
  };
  $("[data-model-appearance]").addEventListener("change",appearance);
  $("[data-model-opacity]").addEventListener("input",appearance);
  $("[data-model-view]").addEventListener("change",event=>
    scene.actions.setView(event.currentTarget.value));
  $("[data-model-shading]").addEventListener("change",event=>
    scene.actions.setShading(event.currentTarget.value));
  for(const [selector,action] of [
    ["[data-model-axes]","setAxes"],["[data-model-bbox]","setBoundingBox"],
    ["[data-model-edges]","setEdges"]
  ])$(selector).addEventListener("change",event=>
    scene.actions[action](event.currentTarget.checked));
  $("[data-model-explode]").addEventListener("input",event=>{
    scene.actions.setExplode(Number(event.currentTarget.value));
    updateWaterline();
  });
  const applyRotation=()=>{
    scene.actions.setRotation({
      x:Number($("[data-model-roll]").value),
      y:Number($("[data-model-trim]").value),
      z:Number($("[data-model-yaw]").value)
    });updateWaterline();
  };
  for(const selector of ["[data-model-roll]","[data-model-trim]","[data-model-yaw]"])
    $(selector).addEventListener("input",applyRotation);
  for(const button of container.querySelectorAll("[data-model-tilt]"))
    button.addEventListener("click",()=>{
      const [axis,stepText]=button.dataset.modelTilt.split(":");
      const field=axis==="roll"?$("[data-model-roll]"):$("[data-model-trim]");
      const previous=Number(field.value);
      field.value=String(Math.max(-89,Math.min(89,(Number.isFinite(previous)?previous:0)+Number(stepText))));
      applyRotation();
    });
  $("[data-model-reset-rotation]").addEventListener("click",()=>{
    for(const selector of ["[data-model-roll]","[data-model-trim]","[data-model-yaw]"])
      $(selector).value="0";
    scene.actions.resetAttitude();updateWaterline();
  });
  const setSnap=()=>scene.actions.setMeasurementSnap({
    mode:$("[data-model-snap]").value,tolerance:Number($("[data-model-snap-tol]").value)});
  $("[data-model-snap]").addEventListener("change",setSnap);
  $("[data-model-snap-tol]").addEventListener("change",setSnap);
  const clip=()=>scene.actions.setClipping({
    enabled:$("[data-model-clip]").checked,
    axis:$("[data-model-clip-axis]").value,
    offset:Number($("[data-model-clip-offset]").value)
  });
  for(const selector of ["[data-model-clip]","[data-model-clip-axis]","[data-model-clip-offset]"])
    $(selector).addEventListener("change",clip);
  let measureEnabled=false;
  $("[data-model-measure]").addEventListener("click",event=>{
    measureEnabled=!measureEnabled;
    scene.actions.setMeasurement(measureEnabled);
    event.currentTarget.textContent=measureEnabled?"Måling: på":"Måling: av";
  });
  updateWaterline();
  const assembly=mountAssemblyInspector($("[data-model-assembly]"),model,scene,{updateWaterline});
  const connectButton=$("[data-model-spacemouse]");
  const disconnectButton=$("[data-model-spacemouse-stop]");
  const connectionStatus=$("[data-model-spacemouse-status]");
  let session=null,connecting=false,disposed=false;
  const gain=$("[data-model-spacemouse-gain]");
  const inverted=$("[data-model-spacemouse-invert]");
  const sync3DSettings=()=>{
    const config=readSpaceMouseSettings();
    gain.value=String(config.sensitivity);inverted.checked=config.invertZoom;
    $("[data-model-spacemouse-gain-value]").textContent=gain.value+"×";
  };
  sync3DSettings();
  const onGlobal3DSettings=()=>sync3DSettings();
  window.addEventListener("folk:spacemouse-settings",onGlobal3DSettings);
  gain.addEventListener("input",()=>writeSpaceMouseSettings({sensitivity:Number(gain.value)}));
  inverted.addEventListener("change",()=>writeSpaceMouseSettings({invertZoom:inverted.checked}));
  if(!globalThis.navigator?.hid){
    connectButton.disabled=true;
    connectionStatus.textContent="SpaceMouse (WebHID) virker bare i Chrome eller Edge på PC over HTTPS. Vanlig mus og berøring virker som før.";
  }
  const setConnectionStatus=message=>{if(!disposed)connectionStatus.textContent=message};
  const disconnect=async()=>{
    if(session){const existing=session;session=null;await existing.disconnect()}
    disconnectButton.disabled=true;connectButton.disabled=!globalThis.navigator?.hid;
  };
  connectButton.addEventListener("click",async()=>{
    if(session||connecting)return;
    connecting=true;connectButton.disabled=true;
    try{
      // requestDevice is invoked by the button gesture. No prompting on load.
      const selected=await connectSpaceMouse({
        isActive:()=>{
          const active=document.activeElement;
          return !disposed&&document.hasFocus()&&container.contains(active)&&
            !["INPUT","TEXTAREA","SELECT"].includes(active?.tagName);
        },
        onStatus:setConnectionStatus,
        onVector:sample=>{
          const motion=spaceMouseMovement(sample,readSpaceMouseSettings());
          if(motion)scene.actions.navigate3D(motion);
        }
      });
      if(disposed){await selected.disconnect();return}
      session=selected;disconnectButton.disabled=false;
      stage.querySelector("canvas")?.focus({preventScroll:true});
    }catch(error){setConnectionStatus(String(error?.message||error))}
    finally{connecting=false;if(!disposed&&!session)connectButton.disabled=!globalThis.navigator?.hid}
  });
  disconnectButton.addEventListener("click",()=>disconnect());
  const waveControls=mountWaveControls($("[data-model-waves]"),scene);
  return {...scene,info:scene.info+" · 3D med vannlinje og bølger",
    cleanup(){
      mobileToggle?.removeEventListener("click",toggleMobileInspector);
      mobileInspector?.removeEventListener("keydown",escapeMobileInspector);
      mobileLayout.removeEventListener("change",resetOnWidthChange);
      if(mobileInspector){mobileInspector.inert=false;mobileInspector.removeAttribute("aria-hidden")}
      disposed=true;window.removeEventListener("folk:spacemouse-settings",onGlobal3DSettings);
      assembly.dispose();waveControls.dispose();
      void disconnect();scene.cleanup();
    }};
}
